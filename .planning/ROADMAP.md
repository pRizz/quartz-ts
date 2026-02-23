# Roadmap: quartz-ts

## Overview

This roadmap takes quartz-ts from project scaffolding to a production-grade macOS 15+ TypeScript library and CLI for Quartz/CoreGraphics input and event taps. The ordering prioritizes hard blockers first (toolchain diagnostics, permissions, lifecycle contracts), then core input capabilities (mouse, keyboard, taps), and finally API ergonomics, CLI parity, and release hardening.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: DX and Packaging Foundation** - Establish doctor diagnostics and package binary scaffolding.
- [x] **Phase 2: Permissions and Error Contracts** - Implement permission checks/requests and structured error taxonomy.
- [ ] **Phase 3: Native ABI and Lifecycle Core** - Build stable C ABI handles/state machine and source-build baseline.
- [ ] **Phase 4: Mouse Input Engine** - Deliver deterministic mouse synthesis primitives.
- [ ] **Phase 5: Keyboard Input Engine** - Deliver deterministic keycode/modifier/unicode typing primitives.
- [ ] **Phase 6: Event Tap Callback Core** - Build tap lifecycle and callback-mode event streaming.
- [ ] **Phase 7: Tap Buffered Drain and Opt-In Filtering** - Add buffered polling and explicit suppression/filtering controls.
- [ ] **Phase 8: TypeScript Ergonomics and CLI Parity** - Expose hard-to-misuse TS API and comprehensive CLI subcommands.
- [ ] **Phase 9: Production Hardening and Release Readiness** - Finalize tests, diagnostics, docs, and troubleshooting quality bar.

## Phase Details

### Phase 1: DX and Packaging Foundation
**Goal**: Provide immediate install/run feedback and binary entrypoint readiness.
**Depends on**: Nothing (first phase)
**Requirements**: [CLI-01, BUILD-03, BUILD-04]
**Success Criteria** (what must be TRUE):
  1. `quartz-ts` package installs and exposes `quartz-ts`, `qz`, and `qzts` binaries.
  2. `doctor` validates Node/macOS/toolchain prerequisites and reports pass/fail with actionable guidance.
  3. Diagnostics support concise default output and verbose mode for deep troubleshooting.
**Plans**: 4 plans

Plans:
- [x] 01-01: Create monorepo/package scaffolding for native + TS layers and CLI entrypoints.
- [x] 01-02: Implement baseline doctor probes (Node/macOS/CLT/clang/SDK/Python).
- [x] 01-03: Add diagnostic formatter for human vs verbose output modes.
- [x] 01-04: Wire npm scripts/install hooks for early prerequisite checks.

### Phase 2: Permissions and Error Contracts
**Goal**: Deliver first-class permission handling and unified structured errors.
**Depends on**: Phase 1
**Requirements**: [PERM-01, PERM-02, PERM-03, PERM-04, PERM-05, PERM-06, API-04]
**Success Criteria** (what must be TRUE):
  1. Library and CLI can preflight Accessibility, event-post, and event-listen permissions.
  2. Request flows attempt prompts where possible and return deterministic guidance when manual steps are required.
  3. Permission and platform errors are emitted as structured, typed contracts in both human and JSON forms.
**Plans**: 5 plans

Plans:
- [x] 02-01: Implement native permission probes and request helpers.
- [x] 02-02: Define canonical error code taxonomy and native status mapping.
- [x] 02-03: Expose permission APIs in TS layer and CLI permissions subcommands.
- [x] 02-04: Add diagnostics/help text for System Settings navigation and recovery actions.
- [x] 02-05: Close UAT gap by removing CLI import side-effects and adding regression smoke guard.

### Phase 3: Native ABI and Lifecycle Core
**Goal**: Establish stable C ABI and strict lifecycle enforcement for native handles.
**Depends on**: Phase 2
**Requirements**: [API-01, API-02, BUILD-01]
**Success Criteria** (what must be TRUE):
  1. Public C headers expose only opaque handles and explicit lifecycle functions.
  2. Invalid transitions are rejected with explicit status codes and never produce undefined behavior.
  3. Native addon builds from source successfully during install on supported environments.
**Plans**: 4 plans

Plans:
- [ ] 03-01: Design and implement `qz_ctx_t`/`qz_tap_t` opaque handle contracts.
- [ ] 03-02: Implement lifecycle state machine and transition guards.
- [ ] 03-03: Build thin Node-API bridge around lifecycle/core operations.
- [ ] 03-04: Validate source-build flow through npm install hooks and smoke tests.

### Phase 4: Mouse Input Engine
**Goal**: Deliver complete v1 mouse automation primitives backed by CoreGraphics.
**Depends on**: Phase 3
**Requirements**: [MOUSE-01, MOUSE-02, MOUSE-03, MOUSE-04, MOUSE-05]
**Success Criteria** (what must be TRUE):
  1. Mouse move/click/drag/scroll operations behave deterministically in global coordinates.
  2. Multi-display and modifier-flag behavior is validated in integration tests/documented caveats.
  3. Native and TS error paths are explicit for unsupported or failed operations.
**Plans**: 4 plans

Plans:
- [ ] 04-01: Implement native mouse event builders and posting helpers.
- [ ] 04-02: Add drag and scroll abstractions with line/pixel unit controls.
- [ ] 04-03: Expose mouse API in TS with typed options.
- [ ] 04-04: Add CLI mouse subcommands with human/JSON output support.

### Phase 5: Keyboard Input Engine
**Goal**: Deliver complete v1 keyboard automation primitives.
**Depends on**: Phase 3
**Requirements**: [KEYB-01, KEYB-02, KEYB-03, KEYB-04, KEYB-05]
**Success Criteria** (what must be TRUE):
  1. Key down/up and modifier combinations execute deterministically by keycode.
  2. Unicode typing and configurable delays are exposed with clear behavior guarantees.
  3. Known keyboard-layout caveats are surfaced in docs and diagnostics.
**Plans**: 4 plans

Plans:
- [ ] 05-01: Implement native keyboard event emitters and unicode typing helpers.
- [ ] 05-02: Add configurable typing pacing and modifier choreography.
- [ ] 05-03: Expose typed keyboard APIs in TS.
- [ ] 05-04: Add CLI keyboard subcommands with consistent output contracts.

### Phase 6: Event Tap Callback Core
**Goal**: Implement robust callback-mode global event tap streaming.
**Depends on**: Phase 3
**Requirements**: [TAP-01, TAP-02, TAP-03, TAP-05]
**Success Criteria** (what must be TRUE):
  1. Taps can be configured/started/stopped with strict lifecycle enforcement.
  2. Callback mode delivers normalized ordered events with explicit threading guarantees.
  3. Tap disabled conditions (`timeout`, `user input`) are surfaced with actionable recovery guidance.
**Plans**: 4 plans

Plans:
- [ ] 06-01: Implement native tap creation and run loop integration with minimal ObjC glue.
- [ ] 06-02: Normalize incoming events into stable internal schema.
- [ ] 06-03: Build callback registration and delivery pipeline with ordering guarantees.
- [ ] 06-04: Handle timeout/user-input disable events and re-enable policy hooks.

### Phase 7: Tap Buffered Drain and Opt-In Filtering
**Goal**: Add polling-oriented tap consumption and explicit suppression/filter controls.
**Depends on**: Phase 6
**Requirements**: [TAP-04, TAP-06]
**Success Criteria** (what must be TRUE):
  1. Buffered drain API returns ordered batches and documents overflow behavior.
  2. Filtering/suppression controls exist only behind explicit opt-in configuration.
  3. Buffer health/overflow conditions are observable via logs and diagnostics.
**Plans**: 3 plans

Plans:
- [ ] 07-01: Implement bounded event queue and drain APIs.
- [ ] 07-02: Add explicit tap options for suppression/filtering semantics.
- [ ] 07-03: Add tests and diagnostics for ordering, overflow, and opt-in safety behavior.

### Phase 8: TypeScript Ergonomics and CLI Parity
**Goal**: Make the API hard to misuse and unify CLI/library feature parity.
**Depends on**: Phases 4, 5, 7
**Requirements**: [API-03, CLI-02, CLI-03, CLI-04, CLI-05, CLI-06]
**Success Criteria** (what must be TRUE):
  1. TS API exposes distinct configured/running/stopped session types that prevent illegal states.
  2. CLI command groups (`mouse`, `keyboard`, `tap`, `permissions`) fully wrap corresponding library capabilities.
  3. Human-readable and JSON output formats are stable and script-friendly across commands.
**Plans**: 4 plans

Plans:
- [ ] 08-01: Implement type-state TS abstractions and private constructors/factories.
- [ ] 08-02: Unify CLI command surface and argument validation across domains.
- [ ] 08-03: Implement shared output serializers for human and JSON formats.
- [ ] 08-04: Add contract tests for API legality and CLI output schema stability.

### Phase 9: Production Hardening and Release Readiness
**Goal**: Satisfy production-grade quality bar for tests, docs, and failure diagnostics.
**Depends on**: Phases 4, 5, 8
**Requirements**: [BUILD-02, QUAL-01, QUAL-02, QUAL-03, QUAL-04]
**Success Criteria** (what must be TRUE):
  1. Build/install failures provide targeted remediation for missing prerequisites.
  2. C and TypeScript test suites cover lifecycle, normalization, integration, and CLI parsing/output invariants.
  3. Architecture, state machine, threading, event schema, permissions, privacy, and troubleshooting docs are complete and accurate.
**Plans**: 4 plans

Plans:
- [ ] 09-01: Build install failure classifier and remediation message catalog.
- [ ] 09-02: Expand C unit and integration test coverage with permission-gated guidance.
- [ ] 09-03: Expand TS tests for invariants, command parsing, and output contracts.
- [ ] 09-04: Author and review architecture/permissions/troubleshooting documentation set.

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7 -> 8 -> 9

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. DX and Packaging Foundation | 4/4 | Complete | 2026-02-22 |
| 2. Permissions and Error Contracts | 5/5 | Complete | 2026-02-23 |
| 3. Native ABI and Lifecycle Core | 0/4 | Not started | - |
| 4. Mouse Input Engine | 0/4 | Not started | - |
| 5. Keyboard Input Engine | 0/4 | Not started | - |
| 6. Event Tap Callback Core | 0/4 | Not started | - |
| 7. Tap Buffered Drain and Opt-In Filtering | 0/3 | Not started | - |
| 8. TypeScript Ergonomics and CLI Parity | 0/4 | Not started | - |
| 9. Production Hardening and Release Readiness | 0/4 | Not started | - |
