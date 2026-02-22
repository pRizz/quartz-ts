# Requirements: quartz-ts

**Defined:** 2026-02-21
**Core Value:** Developers can depend on quartz-ts from another TypeScript app or CLI and get an ergonomic, hard-to-misuse API for reliable mouse and keyboard interaction on macOS.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Permissions

- [ ] **PERM-01**: Developer can check event-post permission status from library and CLI.
- [ ] **PERM-02**: Developer can check event-listen permission status from library and CLI.
- [ ] **PERM-03**: Developer can check Accessibility trust status from library and CLI.
- [ ] **PERM-04**: Developer can request event-post and event-listen permissions where macOS supports prompting.
- [ ] **PERM-05**: Developer can trigger Accessibility trust prompt guidance and receive exact manual System Settings path when manual action is required.
- [ ] **PERM-06**: Permission failures return structured diagnostics with actionable next steps (human and JSON).

### Mouse Input

- [ ] **MOUSE-01**: Developer can move mouse to absolute global coordinates across multi-display setups.
- [ ] **MOUSE-02**: Developer can perform left, right, and other-button click actions with configurable click count.
- [ ] **MOUSE-03**: Developer can perform drag operations with explicit press, move path, and release semantics.
- [ ] **MOUSE-04**: Developer can perform scroll operations with vertical/horizontal deltas and line/pixel units.
- [ ] **MOUSE-05**: Developer can apply modifier flags to mouse events when needed.

### Keyboard Input

- [ ] **KEYB-01**: Developer can send key-down events by keycode.
- [ ] **KEYB-02**: Developer can send key-up events by keycode.
- [ ] **KEYB-03**: Developer can send modifier key combinations deterministically.
- [ ] **KEYB-04**: Developer can type Unicode text strings.
- [ ] **KEYB-05**: Developer can configure typing delays for deterministic automation pacing.

### Event Taps

- [ ] **TAP-01**: Developer can create and configure global event taps with explicit event masks.
- [ ] **TAP-02**: Developer can start and stop taps through explicit lifecycle calls with enforced state transitions.
- [ ] **TAP-03**: Developer can consume normalized events through callback mode with ordering guarantees.
- [ ] **TAP-04**: Developer can consume normalized events through buffered drain mode in ordered batches.
- [ ] **TAP-05**: Tap disable conditions (`timeout`, `user input`) are surfaced as structured events/errors with recovery guidance.
- [ ] **TAP-06**: Any filtering/suppression behavior is explicit opt-in and never default behavior.

### API and Error Model

- [ ] **API-01**: Native public headers expose opaque handles only and explicit lifecycle functions (`create/start/stop/destroy`).
- [ ] **API-02**: Invalid lifecycle transitions return explicit typed errors instead of undefined behavior.
- [ ] **API-03**: TypeScript tap/session API makes illegal states unrepresentable (configured vs running vs stopped types).
- [ ] **API-04**: Error taxonomy includes permission denied/not determined, unsupported OS, invalid state transition, tap disabled, and build/doctor failures.

### CLI Surface

- [ ] **CLI-01**: `quartz-ts` package installs binaries `quartz-ts`, `qz`, and `qzts`.
- [ ] **CLI-02**: CLI `mouse` command group covers move, click, drag, and scroll.
- [ ] **CLI-03**: CLI `keyboard` command group covers keydown, keyup, type, and modifiers.
- [ ] **CLI-04**: CLI `tap` command group covers listen/start/stop with optional filters and stream output modes.
- [ ] **CLI-05**: CLI `permissions` command group covers check/request/diagnose.
- [ ] **CLI-06**: CLI supports human-readable default output and stable JSON output for scripting/event streams.

### Build and Doctor

- [ ] **BUILD-01**: Native addon builds from source during install without prebuilt binaries.
- [ ] **BUILD-02**: Build failures report missing prerequisites with direct remediation steps.
- [ ] **BUILD-03**: `doctor` checks toolchain prerequisites (Node version, Xcode CLT/clang, SDK visibility, Python) and reports compatibility status.
- [ ] **BUILD-04**: Build and doctor output support concise default mode and verbose diagnostic mode.

### Quality and Documentation

- [ ] **QUAL-01**: C unit tests cover normalization and lifecycle/state-machine transitions.
- [ ] **QUAL-02**: Integration tests cover input synthesis and event tap streaming with explicit permission-gated execution guidance.
- [ ] **QUAL-03**: TypeScript tests cover API invariants and CLI parsing/output contracts.
- [ ] **QUAL-04**: Documentation includes architecture, threading model, state machines, event schema, permissions, privacy/security, and troubleshooting.

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Distribution and Platform Expansion

- **DIST-01**: Provide prebuilt binaries and release matrix management.
- **DIST-02**: Add notarization/signing automation for distributed native artifacts.
- **DIST-03**: Evaluate support for additional platforms beyond macOS.

### Product Surface Expansion

- **SURF-01**: Provide optional GUI for interactive automation workflows.
- **SURF-02**: Provide advanced suppression/filtering DSL beyond baseline opt-in control.
- **SURF-03**: Add higher-level macro abstractions built on top of low-level deterministic APIs.

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Prebuilt binaries in v1 | Deferred until source-build diagnostics and release engineering are mature |
| Non-macOS support | Project scope is intentionally macOS-only |
| GUI application | Initial product is library + CLI only |
| Advanced suppression/manipulation defaults | v1 prioritizes monitor-first safety and explicit opt-in behavior |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| PERM-01 | Phase 2 | Pending |
| PERM-02 | Phase 2 | Pending |
| PERM-03 | Phase 2 | Pending |
| PERM-04 | Phase 2 | Pending |
| PERM-05 | Phase 2 | Pending |
| PERM-06 | Phase 2 | Pending |
| MOUSE-01 | Phase 4 | Pending |
| MOUSE-02 | Phase 4 | Pending |
| MOUSE-03 | Phase 4 | Pending |
| MOUSE-04 | Phase 4 | Pending |
| MOUSE-05 | Phase 4 | Pending |
| KEYB-01 | Phase 5 | Pending |
| KEYB-02 | Phase 5 | Pending |
| KEYB-03 | Phase 5 | Pending |
| KEYB-04 | Phase 5 | Pending |
| KEYB-05 | Phase 5 | Pending |
| TAP-01 | Phase 6 | Pending |
| TAP-02 | Phase 6 | Pending |
| TAP-03 | Phase 6 | Pending |
| TAP-04 | Phase 7 | Pending |
| TAP-05 | Phase 6 | Pending |
| TAP-06 | Phase 7 | Pending |
| API-01 | Phase 3 | Pending |
| API-02 | Phase 3 | Pending |
| API-03 | Phase 8 | Pending |
| API-04 | Phase 2 | Pending |
| CLI-01 | Phase 1 | Pending |
| CLI-02 | Phase 8 | Pending |
| CLI-03 | Phase 8 | Pending |
| CLI-04 | Phase 8 | Pending |
| CLI-05 | Phase 8 | Pending |
| CLI-06 | Phase 8 | Pending |
| BUILD-01 | Phase 3 | Pending |
| BUILD-02 | Phase 9 | Pending |
| BUILD-03 | Phase 1 | Pending |
| BUILD-04 | Phase 1 | Pending |
| QUAL-01 | Phase 9 | Pending |
| QUAL-02 | Phase 9 | Pending |
| QUAL-03 | Phase 9 | Pending |
| QUAL-04 | Phase 9 | Pending |

**Coverage:**
- v1 requirements: 40 total
- Mapped to phases: 40
- Unmapped: 0

---
*Requirements defined: 2026-02-21*
*Last updated: 2026-02-21 after roadmap traceability mapping*
