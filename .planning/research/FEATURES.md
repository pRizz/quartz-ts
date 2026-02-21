# Feature Research

**Domain:** macOS-only TypeScript automation library over Quartz/CoreGraphics
**Researched:** 2026-02-21
**Confidence:** HIGH

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these means the library is not credible for automation.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Permission preflight for post/listen/accessibility | Automation users expect immediate diagnostics when permissions block actions | MEDIUM | Use `CGPreflightPostEventAccess`, `CGPreflightListenEventAccess`, `AXIsProcessTrustedWithOptions`. |
| Permission request helpers | Users need a one-command path to trigger prompts where possible | MEDIUM | Use `CGRequest*` and AX prompt option where applicable; document manual steps when prompt is unavailable. |
| Mouse move/click/drag/scroll | Core automation baseline | MEDIUM | Must support left/right/other buttons, click count, scroll units, and multi-display coordinates. |
| Keyboard key down/up + modifiers | Required for deterministic hotkeys and command chains | MEDIUM | Keep explicit control over flags and keycode-based events. |
| Unicode typing API | Users expect `type("text")` semantics | MEDIUM | Implement via `CGEventKeyboardSetUnicodeString` with delay controls. |
| Event tap listen mode | Required for global observability and tooling | HIGH | Tap lifecycle, callback mode, and robust handling of tap-disable events. |
| Buffered drain mode for taps | Needed for polling pipelines and scriptability | HIGH | Bounded queue, ordering guarantees, overflow strategy. |
| CLI parity with library features | CLI is required deliverable | MEDIUM | `mouse`, `keyboard`, `tap`, `permissions`, `doctor` commands with JSON output option. |
| Structured errors with remediation | Users need actionable failures, not generic exceptions | MEDIUM | Distinct codes for permission, lifecycle, timeout, unsupported OS, build failures. |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Illegal states unrepresentable TS API | Strong misuse resistance for started/stopped tap sessions | HIGH | Distinct types for configured vs started sessions; private constructors/factories. |
| Stable minimal C ABI | Enables non-Node integrations and long-term compatibility | HIGH | Opaque handles and explicit lifecycle functions only. |
| Unified diagnostics (`doctor`) | Faster adoption and lower support burden | MEDIUM | Single command for toolchain, OS compatibility, and permission state. |
| Human + JSON output parity | Better scripting and observability | MEDIUM | Event streams and diagnostics must be machine-consumable. |
| Monitor-first safety defaults | Reduces risk in sensitive APIs | LOW | Suppression/filtering requires explicit opt-in. |

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Default event suppression/filtering | “I want full interception by default” | High risk, easy misuse, harder permission/debug story | Monitor-only default with explicit suppress/filter flags and clear warnings |
| Best-effort silent retries on failures | “It should just keep trying” | Masks root causes and permission issues | Fail fast with structured code + remediation guidance |
| Broad mutable global singleton state | “Simple API surface” | Hidden races and invalid lifecycle transitions | Explicit handles + lifecycle methods + typed states |
| Prebuilt binaries in v1 | “Faster install” | Adds signing/notarization/release matrix complexity early | Source-build first with strong doctor/build diagnostics |

## Feature Dependencies

```
Permissions Preflight/Request
    ├──required for──> Mouse/Keyboard Post APIs
    └──required for──> Event Tap Listen APIs

C Handle Lifecycle + State Machine
    ├──required for──> Tap Callback Mode
    ├──required for──> Tap Buffered Drain Mode
    └──required for──> TS Illegal-State Modeling

Normalized Event Schema
    ├──feeds──> Callback Delivery
    ├──feeds──> Buffered Drain API
    └──feeds──> CLI JSON streaming

Doctor + Diagnostics
    ├──unblocks──> Build from source installs
    └──supports──> Permission troubleshooting
```

### Dependency Notes

- **Tap features require lifecycle foundation first:** callback and buffered modes depend on strong state transitions and thread/run loop management.
- **CLI reliability depends on normalized event schema:** both human and JSON modes must share one normalization pipeline.
- **Permission UX is a hard prerequisite:** without clear permission checks and requests, all input features appear flaky.

## MVP Definition

### Launch With (v1)

- [ ] Permission preflight/request/diagnose flows for Accessibility and event post/listen access
- [ ] Mouse move/click/drag/scroll APIs + matching CLI commands
- [ ] Keyboard key down/up/modifiers/type APIs + matching CLI commands
- [ ] Event tap listen with callback and buffered drain modes + tap CLI subcommands
- [ ] Stable C ABI with opaque handles and enforced lifecycle state machine
- [ ] Typed TS API that encodes lifecycle legality in types and constructors
- [ ] `doctor` command for prerequisites, compatibility, and permission diagnostics
- [ ] Structured error model + logging + docs + tests at production baseline

### Add After Validation (v1.x)

- [ ] Expanded keycode mapping utilities per locale/layout edge cases
- [ ] Higher-level macro primitives built on top of low-level deterministic APIs
- [ ] Enhanced event tap filtering DSL (still explicit opt-in)

### Future Consideration (v2+)

- [ ] Prebuilt binaries and signing/notarization pipeline
- [ ] Additional platform support beyond macOS
- [ ] Optional GUI workflow helpers

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Permission diagnostics and request flow | HIGH | MEDIUM | P1 |
| Mouse and keyboard synthesis APIs | HIGH | MEDIUM | P1 |
| Event tap callback mode | HIGH | HIGH | P1 |
| Event tap buffered drain mode | HIGH | HIGH | P1 |
| CLI parity across all domains | HIGH | MEDIUM | P1 |
| Doctor command | HIGH | MEDIUM | P1 |
| Typed illegal-state API modeling | HIGH | HIGH | P1 |
| Advanced suppression/filtering ergonomics | MEDIUM | HIGH | P2 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

## Competitor Feature Analysis

| Feature | Typical Existing Tools | Common Gap | Our Approach |
|---------|------------------------|------------|--------------|
| Input synthesis | Usually basic click/type wrappers | Weak typed lifecycle and weak diagnostics | Strong C-state machine + typed TS API |
| Event observation | Often callback-only | No buffered drain mode or weak backpressure | Provide callback and bounded drain interfaces |
| Permission UX | Usually ad-hoc docs | Poor first-run diagnostics | First-class permission + doctor command surface |
| Install/build | Often opaque native build failures | High support load | Actionable prerequisite checks and targeted fixes |

## Sources

- CoreGraphics event APIs and permissions:
  - https://developer.apple.com/documentation/coregraphics/cgevent
  - https://developer.apple.com/documentation/coregraphics/cgeventtapcreate
- Accessibility trust APIs:
  - https://developer.apple.com/documentation/applicationservices/1462085-axisprocesstrustedwithoptions
- Node-API and build ecosystem:
  - https://nodejs.org/api/n-api.html
  - https://github.com/nodejs/node-gyp#installation

---
*Feature research for: quartz-ts*
*Researched: 2026-02-21*
