# Phase 2: Permissions and Error Contracts - Research

**Researched:** 2026-02-22
**Domain:** macOS Quartz/Accessibility permission probing, request flows, and cross-surface structured error contracts
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Canonical permission statuses are `granted`, `denied`, `not_determined`, `restricted`, `unavailable`.
- High-level preflight/check flows may attempt prompts when status is `not_determined`.
- All probe/runtime failure paths must be uniquely represented (no collapse to denied).
- Permission outputs include both per-permission statuses and aggregate readiness.
- Prompt retries after deny should occur at most once per process/session, with guidance.
- Guidance for denied/unpromptable cases must be full diagnostics + checklist + exact navigation/deep-link paths.
- Permissions CLI shape is `permissions check|request|diagnose` with verbose narrative default output.
- JSON is supported through both global `--json` and per-command `--json`.
- Exit codes are non-zero only for internal/probe failures; missing permission states are informative.
- Error codes use hierarchical string namespaces.
- Canonical error fields include `code`, `message`, `category`, `details`, `remediation[]`, optional `raw`.
- TypeScript and CLI must share one canonical error model.
- Unknown/unmapped native failures must use dedicated fallback codes with raw/native context.

### Claude's Discretion
- Exact human-readable phrasing and layout of diagnostics output.
- Exact hierarchical leaf code naming and grouping boundaries.
- Exact `details` and `raw` sub-shape, while preserving required contract fields.

### Deferred Ideas (OUT OF SCOPE)
- None.
</user_constraints>

<research_summary>
## Summary

Phase 2 should establish a permission-control plane that is deterministic and composable across native, TypeScript, and CLI surfaces. The durable design is:
- native probe/request primitives with stable status contracts,
- a canonical error taxonomy/mapping layer,
- CLI/library wrappers that render status and remediation without rewriting logic per surface.

Primary API primitives in the macOS SDK directly support this approach:
- Accessibility trust checks via `AXIsProcessTrustedWithOptions` and prompt option key `kAXTrustedCheckOptionPrompt`.
- Event listen/post preflight and request helpers via `CGPreflightListenEventAccess`, `CGRequestListenEventAccess`, `CGPreflightPostEventAccess`, and `CGRequestPostEventAccess`.

These primitives support preflight/request semantics, but prompting is asynchronous/conditional and does not guarantee immediate granted state. The implementation should therefore model prompt attempt metadata and preserve raw native context for diagnosability.

**Primary recommendation:** Build a native permissions module with explicit status + request metadata, then funnel all outcomes through one shared TypeScript error mapper consumed by both library and CLI command paths.
</research_summary>

<standard_stack>
## Standard Stack

### Core
| Library/Surface | Version | Purpose | Why Standard |
|-----------------|---------|---------|--------------|
| macOS SDK APIs (`AX*`, `CG*EventAccess`) | macOS 10.15+ API availability | Permission probe/request primitives | Official OS-level authority for accessibility + event access state. |
| C public headers + C implementation | current project | Stable internal contract for permission results | Keeps ABI boundaries explicit and future N-API integration straightforward. |
| Minimal Objective-C `.m` glue | current project | CFDictionary option wiring and async-safe prompt orchestration | Needed for ergonomic bridging with CoreFoundation constants/options. |
| TypeScript 5.9.x | current project | Canonical error contracts + library/CLI integration | Required for stable typed surface contracts. |
| Commander 14.x | current project | Permissions command graph (`check/request/diagnose`) | Matches existing CLI architecture. |

### Supporting
| Library/Surface | Purpose | When to Use |
|-----------------|---------|-------------|
| `node:test` (built-in) | Contract tests for error mapping and CLI output invariants | Use when phase introduces deterministic mapping/serialization rules. |
| Existing doctor formatter infrastructure | Shared human/json rendering conventions | Reuse to avoid divergent output policy across commands. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Canonical shared error model | Separate CLI and TS error objects | Faster short-term but causes drift and unstable scripting contracts. |
| Permission status collapsed to boolean | Rich status enum + error categories | Boolean is simpler but loses required diagnostic fidelity (`not_determined`, `restricted`, probe failures). |

**Installation:**
```bash
npm install quartz-ts
```
</standard_stack>

<architecture_patterns>
## Architecture Patterns

### Pattern 1: Native Permission Result Envelope
**What:** Native layer returns structured envelope: permission kind, status, prompt-attempt metadata, optional raw/native detail payload.
**When to use:** Every permission preflight/request operation.
**Example:**
```c
typedef struct {
  qz_permission_kind_t kind;
  qz_permission_status_t status;
  bool prompt_attempted;
  qz_native_error_t native_error;
} qz_permission_result_t;
```

### Pattern 2: Two-step Normalization (Native -> Canonical Error)
**What:** Native result/status first normalized to internal status model, then mapped into canonical hierarchical error codes.
**When to use:** When exposing results through library + CLI + JSON.
**Example:**
```ts
const status = normalizeNativePermission(nativeResult);
const issue = mapPermissionOutcomeToError(status, nativeResult.raw);
```

### Pattern 3: Shared Renderer Inputs, Surface-Specific Output
**What:** CLI and library diagnostics share one canonical payload but render human/json formats separately.
**When to use:** `permissions check|request|diagnose` output handling.
**Example:**
```ts
renderPermissionsHuman(report, { verbose: true });
renderPermissionsJson(report);
```

### Anti-Patterns to Avoid
- Collapsing permission outcomes into generic denied/unknown categories.
- Emitting human text that cannot be traced back to canonical error code + details.
- Returning non-zero exit for ordinary missing-permission states (violates locked CLI policy).
</architecture_patterns>

<dont_hand_roll>
## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Accessibility prompt simulation | custom prompt heuristics | `AXIsProcessTrustedWithOptions` + prompt option | OS controls prompt behavior; custom heuristics are unreliable. |
| Event access checks via shell scripts | ad-hoc TCC parsing | `CGPreflight*` / `CGRequest*` APIs | Public API is explicit and stable for this use case. |
| Multiple error representations | per-command ad-hoc objects | one canonical typed error contract | Prevents CLI/library drift and broken automation consumers. |
</dont_hand_roll>

<common_pitfalls>
## Common Pitfalls

### Pitfall 1: Assuming request == granted
**What goes wrong:** Request API call is treated as immediate success.
**Why it happens:** Prompt behavior is asynchronous/user-driven.
**How to avoid:** Return prompt-attempt metadata and re-check status explicitly.
**Warning signs:** Immediate success path without follow-up status evaluation.

### Pitfall 2: Losing native failure context
**What goes wrong:** Unknown native failures become generic internal errors with no recovery direction.
**Why it happens:** No raw context propagation in error mapper.
**How to avoid:** Dedicated fallback codes with raw payload pass-through.
**Warning signs:** Repeated "internal error" with no actionable details.

### Pitfall 3: Permissions CLI exits non-zero for expected states
**What goes wrong:** Scripts treat missing permissions as runtime failure instead of guidance state.
**Why it happens:** Exit policy tied to permission status instead of probe health.
**How to avoid:** Non-zero only for probe/internal failures; encode readiness in payload/output.
**Warning signs:** `permissions check` exits 1 on denied/not-determined states.
</common_pitfalls>

<code_examples>
## Code Examples

### Accessibility trust check with prompt option
```c
CFDictionaryRef options = CFDictionaryCreate(
  NULL,
  (const void **)&kAXTrustedCheckOptionPrompt,
  (const void **)&kCFBooleanTrue,
  1,
  &kCFTypeDictionaryKeyCallBacks,
  &kCFTypeDictionaryValueCallBacks
);
Boolean trusted = AXIsProcessTrustedWithOptions(options);
```

### Event access preflight/request primitives
```c
bool listenReady = CGPreflightListenEventAccess();
bool listenAfterRequest = CGRequestListenEventAccess();

bool postReady = CGPreflightPostEventAccess();
bool postAfterRequest = CGRequestPostEventAccess();
```

### Hierarchical error payload contract
```ts
interface QuartzTsError {
  code: "PERMISSION.ACCESSIBILITY.DENIED" | string;
  message: string;
  category: "permission" | "platform" | "internal";
  details: Record<string, unknown>;
  remediation: string[];
  raw?: unknown;
}
```
</code_examples>

<sota_updates>
## State of the Art (2024-2025)

| Old Approach | Current Approach | Impact |
|--------------|------------------|--------|
| Boolean-only permission state (`true/false`) | multi-state permission contracts with explicit not-determined/restricted/unavailable | clearer diagnostics and safer automation behavior |
| Separate CLI/library error representations | canonical typed error model with shared mappers/renderers | stable contracts and lower maintenance drift |

**New patterns to adopt:**
- Treat permission requests as state transitions with metadata, not binary success commands.
- Preserve raw native context in fallback error paths for deterministic debugging.
</sota_updates>

<open_questions>
## Open Questions

1. **Process/session scope for prompt retry accounting**
   - What we know: retry at most once per process/session.
   - What's unclear: exact persistence boundary between process lifetime and command invocation.
   - Recommendation: define explicit in-memory policy first, then optionally persist across CLI invocations later.

2. **Canonical detail envelope naming**
   - What we know: `details` + optional `raw` are required.
   - What's unclear: specific nested key conventions for permission domain metadata.
   - Recommendation: finalize field conventions in Plan 02-02 and freeze JSON fixtures.
</open_questions>

<sources>
## Sources

### Primary (HIGH confidence)
- Local macOS SDK header (Accessibility trust APIs):
  - `/Applications/Xcode.app/Contents/Developer/Platforms/MacOSX.platform/Developer/SDKs/MacOSX26.2.sdk/System/Library/Frameworks/ApplicationServices.framework/Versions/A/Frameworks/HIServices.framework/Headers/AXUIElement.h`
- Local macOS SDK header (Quartz event access APIs):
  - `/Applications/Xcode.app/Contents/Developer/Platforms/MacOSX.platform/Developer/SDKs/MacOSX26.2.sdk/System/Library/Frameworks/CoreGraphics.framework/Headers/CGEvent.h`
- Project artifacts:
  - `.planning/phases/02-permissions-and-error-contracts/02-CONTEXT.md`
  - `.planning/ROADMAP.md`
  - `.planning/REQUIREMENTS.md`

### Secondary (MEDIUM confidence)
- Apple documentation index pages for referenced APIs (for developer-facing docs links):
  - `AXIsProcessTrustedWithOptions`
  - `CGPreflightListenEventAccess`
  - `CGRequestListenEventAccess`
  - `CGPreflightPostEventAccess`
  - `CGRequestPostEventAccess`
</sources>

<metadata>
## Metadata

**Research scope:**
- Native permission probe/request API behavior and constraints
- Canonical error taxonomy design boundaries
- CLI/library contract consistency and exit semantics

**Confidence breakdown:**
- API availability and signatures: HIGH
- Contract architecture: HIGH
- Diagnostics UX patterns: HIGH

**Research date:** 2026-02-22
**Valid until:** 2026-03-24
</metadata>

---

*Phase: 02-permissions-and-error-contracts*
*Research completed: 2026-02-22*
*Ready for planning: yes*
