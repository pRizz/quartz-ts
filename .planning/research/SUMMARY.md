# Project Research Summary

**Project:** quartz-ts
**Domain:** macOS Quartz/CoreGraphics automation library and CLI
**Researched:** 2026-02-21
**Confidence:** HIGH

## Executive Summary

quartz-ts fits a mature but sensitive domain: global input synthesis and event monitoring on macOS, where permission handling and lifecycle correctness are as important as feature breadth. Official CoreGraphics and ApplicationServices APIs already provide the required primitives for mouse, keyboard, and event taps, including preflight/request permission functions that should become first-class product features.

The recommended approach is a C-first native core with opaque handles and strict lifecycle transitions, a minimal internal Objective-C run loop bridge, and a thin Node-API binding. TypeScript should model lifecycle legality (configured versus running versus stopped sessions) to eliminate common misuse patterns at compile time.

The main risks are permission ambiguity, event-tap callback timeouts, and source-build friction. These are best mitigated by building diagnostics early (`doctor`, typed errors, explicit permission workflows), enforcing callback constant-time behavior with buffered draining, and documenting build prerequisites with concrete remediation steps.

## Key Findings

### Recommended Stack

Use a layered stack centered on CoreGraphics/ApplicationServices in C, with Node-API and TypeScript on top. Keep Objective-C limited to run loop orchestration internals. For tooling, use node-gyp for source builds, Commander for CLI surface, and Vitest for TS invariant and CLI tests.

**Core technologies:**
- C (C17) + CoreGraphics/ApplicationServices: native input/tap/permission primitives
- Node-API (C ABI): stable Node binding boundary
- TypeScript (5.9.3) on Node 22+: ergonomic API and CLI

### Expected Features

**Must have (table stakes):**
- Permission preflight/request/diagnostics
- Mouse + keyboard synthesis APIs and CLI parity
- Event tap listen mode with callback and buffered drain delivery
- Structured errors, lifecycle guards, and actionable diagnostics

**Should have (competitive):**
- Illegal-state-resistant TypeScript session types
- Strong doctor output with concise remediation guidance
- Stable JSON output mode for scripting and stream ingestion

**Defer (v2+):**
- Prebuilt binaries and expanded distribution matrix
- Non-macOS support
- GUI layer and advanced suppression ergonomics

### Architecture Approach

The architecture should be a strict layered model: TS API/CLI -> Node-API thin bridge -> C core modules (`core`, `input`, `tap`, `perms`) -> Apple frameworks. Event taps run on dedicated run loops, normalize events in constant time, then deliver through callback and bounded drain queues.

**Major components:**
1. C handle/state core - ownership, lifecycle, and error contracts
2. Input synthesis module - mouse/keyboard event creation and posting
3. Tap engine - event tap lifecycle, callback dispatch, and buffered drain
4. Permission/doctor module - capability checks, requests, and diagnostics

### Critical Pitfalls

1. **Permission assumptions** - preflight and explicit request flow must be mandatory
2. **Tap timeout disablement** - callback must avoid heavy work and offload fast
3. **Invalid lifecycle transitions** - enforce state machine in C and TS types
4. **Build friction** - map missing prerequisite failures to exact fixes
5. **Multi-display and unicode edge cases** - add targeted integration tests and docs

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Permissions and Diagnostics Foundation
**Rationale:** all core behaviors depend on clear permission/build diagnostics.
**Delivers:** permission preflight/request APIs, typed permission errors, doctor command baseline.
**Addresses:** runtime trust and install failure risk.
**Avoids:** pitfall of opaque failures and support-heavy onboarding.

### Phase 2: C ABI and Lifecycle Core
**Rationale:** correctness boundary must exist before feature breadth.
**Delivers:** opaque handles, status code taxonomy, strict state transitions.
**Uses:** C-first architecture and Node-API thin bridge contracts.
**Implements:** context/tap lifecycle core modules.

### Phase 3: Mouse and Keyboard Synthesis
**Rationale:** core user value requires deterministic input synthesis.
**Delivers:** move/click/drag/scroll, keydown/up/modifiers/unicode type.
**Addresses:** multi-display coordinates and layout-sensitive typing caveats.

### Phase 4: Event Tap Engine (Callback + Buffered Drain)
**Rationale:** highest concurrency/risk area, should build on stable lifecycle core.
**Delivers:** tap create/start/stop, callback mode, buffered drain mode, ordering guarantees.
**Avoids:** timeout/user-input disable regressions via constant-time callback model.

### Phase 5: CLI Surface and Output Contracts
**Rationale:** CLI is first-class deliverable and adoption path.
**Delivers:** `mouse`, `keyboard`, `tap`, `permissions`, `doctor` commands with human and JSON formats.
**Uses:** shared schema and shared error model with library API.

### Phase 6: Production Hardening (Tests + Docs)
**Rationale:** project goal is production-grade release readiness.
**Delivers:** unit/integration coverage, permission-gated test docs, architecture/permissions/troubleshooting docs.
**Implements:** release checklist and stability guarantees for v1.

### Phase Ordering Rationale

- Permission and diagnostics first reduce false debugging and unblock all subsequent work.
- Lifecycle core before taps/input prevents rework from invalid ownership patterns.
- Tap engine follows synthesis modules because it reuses shared normalization and error infrastructure.
- CLI and hardening come after stable internals so output contracts reflect final behavior.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 4:** tap suppression/filtering opt-in semantics and recovery policy details
- **Phase 6:** CI strategy for permission-gated integration coverage on macOS runners

Phases with standard patterns (lower research risk):
- **Phase 1:** doctor/preflight diagnostics are straightforward with official APIs
- **Phase 2:** opaque-handle lifecycle patterns are well-established systems design

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Based on official Apple and Node sources plus current package versions |
| Features | HIGH | Derived from explicit project goals and Quartz API capability |
| Architecture | HIGH | Strong alignment with C ABI and macOS event model constraints |
| Pitfalls | HIGH | Directly tied to API behavior and known runtime/build constraints |

**Overall confidence:** HIGH

### Gaps to Address

- Exact policy for optional suppression/filtering in v1 (scope and guardrails)
- Final JSON event schema contract for long-term compatibility
- CI boundaries for tests requiring user permissions and interactive session context

## Sources

### Primary (HIGH confidence)
- Node-API docs: https://nodejs.org/api/n-api.html
- Node-API source docs: https://github.com/nodejs/node/blob/HEAD/doc/api/n-api.md
- node-gyp installation prerequisites: https://github.com/nodejs/node-gyp#installation
- Apple CoreGraphics and Accessibility APIs:
  - https://developer.apple.com/documentation/coregraphics/cgevent
  - https://developer.apple.com/documentation/coregraphics/cgeventtapcreate
  - https://developer.apple.com/documentation/applicationservices/1462085-axisprocesstrustedwithoptions
- Local SDK header verification (macOS SDK 26.2): `CGEvent.h`, `CGEventTypes.h`, `AXUIElement.h`

### Secondary (MEDIUM confidence)
- npm registry version checks executed on 2026-02-21 for toolchain package recommendations

---
*Research completed: 2026-02-21*
*Ready for roadmap: yes*
