# Phase 1: DX and Packaging Foundation - Research

**Researched:** 2026-02-22
**Domain:** Node.js package/bootstrap ergonomics and prerequisite diagnostics for macOS-native TypeScript CLI
**Confidence:** HIGH

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Hard-fail `doctor` checks for unsupported macOS/Node and missing CLT/clang/SDK/Python.
- Permission diagnostics (Accessibility/Input Monitoring) are warning-level, not hard-fail.
- CI/non-interactive GUI-session constraints are warning-level.
- Remediation should be full expanded guidance (detailed branches, not terse output).
- Install should complete even when prerequisites are missing, with clear “not runnable until fixed” diagnostics.
- Postinstall checks cover build prerequisites and OS/runtime compatibility.
- Support both npm `--ignore-scripts` path and explicit env-var bypass knobs.
- Failure UX should include summary, likely cause, concrete fixes, verbose follow-up command, and docs link.
- `qz` and `qzts` should be aliases/symlinks to `quartz-ts`, not separate implementations.
- Running `quartz-ts` without args should show top-level help.
- CLI shape is hybrid (grouped commands plus selected top-level shortcuts).
- JSON mode should support global and per-command toggles.

### Claude's Discretion
- Exact human-readable formatting details for diagnostics.
- Exact JSON schema naming (if stable/documented).
- Which top-level shortcuts are provided.
- Exact bypass env-var names.

### Deferred Ideas (OUT OF SCOPE)
- None.
</user_constraints>

<research_summary>
## Summary

This phase should build a reliable onboarding boundary around a source-built native package: users must get deterministic environment diagnostics before they hit deep native build logs. The standard pattern is a single installable package that exposes one primary CLI plus alias bins from the same script, with a dedicated doctor subsystem shared by postinstall and interactive command usage.

For prerequisite checks, best results come from explicit probes with machine-readable outcomes (id, severity, status, remediation). Build-critical checks are `error`/non-zero in doctor mode, while permission and headless-session constraints are `warning` with precise next steps. This aligns with macOS-native tooling realities while preserving scripted usability.

Install behavior should favor package install completion with a clear degraded-status notice when prerequisites are missing. This keeps users unblocked for inspection (`doctor`, `--help`) and avoids opaque npm install failures. A strict/verbose diagnostic mode should still be available when users need full troubleshooting depth.

**Primary recommendation:** implement a shared doctor engine with explicit probe contracts, severity policy, and renderer separation (human concise, human verbose, JSON) consumed by both postinstall and CLI commands.
</research_summary>

<standard_stack>
## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Node.js | 22+ | Runtime and script execution | Required project baseline and modern runtime APIs. |
| TypeScript | 5.9.x | CLI + diagnostics implementation | Strong typing for probe contracts and output schemas. |
| Commander | 14.x | CLI command graph | Mature, stable subcommand support for grouped/hybrid command design. |
| Node child process APIs (`spawnSync`) | built-in | Probe shell commands (`xcode-select`, `xcrun`, `clang`, `python3`) | Predictable shell integration without extra dependencies. |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `semver` | latest stable | Compare Node/macOS versions against policy floors | Required for robust version checks. |
| `zod` (optional) | latest stable | Runtime validation for JSON diagnostic output contracts | Useful if strict schema guarantees are desired. |
| `pino` (optional) | 10.x | Structured internal diagnostics logs | Use if internal trace logging becomes noisy/complex. |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Commander | yargs | yargs is strong but less aligned with current project direction already captured in research. |
| Direct install hard-fail | deferred install warning + doctor guidance | Hard-fail is stricter but creates heavier support burden and blocks basic usage/help flows. |

**Installation:**
```bash
npm install quartz-ts
```
</standard_stack>

<architecture_patterns>
## Architecture Patterns

### Recommended Project Structure
```
packages/quartz-ts/src/
├── cli/
│   ├── index.ts
│   ├── commands/
│   └── output/
├── doctor/
│   ├── probes/
│   ├── policy/
│   ├── runner.ts
│   └── formatters/
└── shared/
```

### Pattern 1: Probe Contract + Policy Layer
**What:** Each check returns structured probe result; separate policy maps result to severity/exit behavior.
**When to use:** Any environment/preflight diagnostics.
**Example:**
```typescript
interface ProbeResult {
  id: string;
  status: "pass" | "fail" | "warn";
  observed?: string;
  details: string;
  remediation: string[];
}
```

### Pattern 2: Renderer Separation
**What:** Render diagnostics through independent formatters (human concise, human verbose, JSON).
**When to use:** When same probe engine serves CLI and postinstall flows.
**Example:**
```typescript
renderDoctor(results, { format: "human", verbose: false });
renderDoctor(results, { format: "json", verbose: true });
```

### Anti-Patterns to Avoid
- Mixing probe logic with output formatting.
- Throwing raw toolchain stderr without classification/remediation.
- Implementing alias binaries as separate command implementations.
</architecture_patterns>

<dont_hand_roll>
## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| CLI argument graph | custom parser | Commander subcommands/options | Avoid parser bugs and inconsistent help output. |
| Version comparison | string comparisons | `semver`-style range checks | Avoid subtle version ordering mistakes. |
| Alias command duplication | separate `qz`/`qzts` source trees | single entrypoint mapped via package `bin` aliases | Prevent behavior drift and duplicate maintenance. |

**Key insight:** reliability here comes from deterministic contracts and policy mapping, not novel framework code.
</dont_hand_roll>

<common_pitfalls>
## Common Pitfalls

### Pitfall 1: Treating all failures as equal
**What goes wrong:** Permission issues block install flow incorrectly.
**Why it happens:** Missing severity model.
**How to avoid:** Split hard-fail prerequisites vs warning diagnostics.
**Warning signs:** doctor always returns non-zero regardless of failure type.

### Pitfall 2: Postinstall output is too noisy to action
**What goes wrong:** Users see raw compiler output but no fix path.
**Why it happens:** No failure classifier/remediation catalog.
**How to avoid:** Summarize likely cause first, then targeted command-level fixes.
**Warning signs:** repeated support requests with same missing-tool errors.

### Pitfall 3: Alias binaries drift behavior
**What goes wrong:** `qz` and `quartz-ts` produce different behavior/help.
**Why it happens:** multiple entrypoint implementations.
**How to avoid:** single CLI entry module; alias only via package bin mapping.
**Warning signs:** help output differs by binary name.
</common_pitfalls>

<code_examples>
## Code Examples

### Bin alias mapping in package metadata
```json
{
  "bin": {
    "quartz-ts": "./dist/cli/index.js",
    "qz": "./dist/cli/index.js",
    "qzts": "./dist/cli/index.js"
  }
}
```

### Prerequisite probe execution
```typescript
import { spawnSync } from "node:child_process";

const result = spawnSync("xcode-select", ["-p"], { encoding: "utf8" });
const ok = result.status === 0 && result.stdout.trim().length > 0;
```

### Structured doctor exit policy
```typescript
const hardFailures = results.filter((r) => r.policy === "error" && r.status === "fail");
const exitCode = hardFailures.length > 0 ? 1 : 0;
```
</code_examples>

<sota_updates>
## State of the Art (2024-2025)

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| ad-hoc install scripts with opaque output | structured preflight + actionable remediation | became common across native Node tooling | lower onboarding/support friction |
| separate binaries with custom wrappers | single CLI entrypoint mapped to multiple bin names | established npm package practice | consistent behavior across aliases |

**New tools/patterns to consider:**
- Typed diagnostic schemas for stable JSON contracts.
- Unified probe engine reused by CLI command and postinstall script.

**Deprecated/outdated:**
- Silent fallback when prerequisites fail.
- Raw stacktrace-first UX without remediation guidance.
</sota_updates>

<open_questions>
## Open Questions

1. **Exact bypass env var names and semantics**
   - What we know: bypass controls are required.
   - What's unclear: final env var naming contract and precedence.
   - Recommendation: decide in planning and document in README + `--help`.

2. **Top-level shortcut command set**
   - What we know: hybrid command model is required.
   - What's unclear: which shortcuts beyond grouped command structure.
   - Recommendation: choose minimal high-value shortcuts and keep others grouped.
</open_questions>

<sources>
## Sources

### Primary (HIGH confidence)
- Node package `bin` field docs: https://docs.npmjs.com/cli/v11/configuring-npm/package-json#bin
- Node child process docs: https://nodejs.org/api/child_process.html
- Node process/platform/version docs: https://nodejs.org/api/process.html
- node-gyp prerequisites: https://github.com/nodejs/node-gyp#installation
- Project context artifacts:
  - `.planning/phases/01-dx-and-packaging-foundation/01-CONTEXT.md`
  - `.planning/ROADMAP.md`
  - `.planning/REQUIREMENTS.md`

### Secondary (MEDIUM confidence)
- Existing project-wide research summary and stack selections in `.planning/research/SUMMARY.md` and `.planning/research/STACK.md`.
</sources>

<metadata>
## Metadata

**Research scope:**
- Core technology: Node/TypeScript CLI bootstrap and doctor flow
- Ecosystem: npm bin mapping, commander-style command graphs, node-gyp prerequisite diagnostics
- Patterns: probe-policy-render architecture
- Pitfalls: severity misuse, alias drift, noisy remediation

**Confidence breakdown:**
- Standard stack: HIGH
- Architecture: HIGH
- Pitfalls: HIGH
- Code examples: HIGH

**Research date:** 2026-02-22
**Valid until:** 2026-03-24
</metadata>

---

*Phase: 01-dx-and-packaging-foundation*
*Research completed: 2026-02-22*
*Ready for planning: yes*
