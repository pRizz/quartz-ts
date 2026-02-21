# quartz-ts

## What This Is

quartz-ts is a macOS-only, TypeScript-first library and CLI that wraps Quartz Event Services / CoreGraphics input and event-tap APIs. It provides ergonomic, high-level TypeScript interfaces for mouse and keyboard automation with event monitoring, backed by a stable, minimal C ABI for native integration. The target users are power users and developers building desktop automation into TypeScript applications, binaries, and scripts.

## Core Value

Developers can depend on quartz-ts from another TypeScript app or CLI and get an ergonomic, hard-to-misuse API for reliable mouse and keyboard interaction on macOS.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Deliver production-grade mouse and keyboard API parity with Quartz Event Services for core input operations.
- [ ] Deliver production-grade event-tap support with callback mode and buffered drain mode, with documented ordering and lifecycle guarantees.
- [ ] Ship a single npm package (`quartz-ts`) exposing both library APIs and installable CLI binaries (`quartz-ts`, `qz`, `qzts`).
- [ ] Enforce explicit native lifecycle and state machine transitions (Created -> Running -> Stopping -> Stopped -> Destroyed) with structured error returns.
- [ ] Build native components on user machines (no prebuilts initially) with actionable prerequisite/build diagnostics and a strong `doctor` experience.
- [ ] Provide robust permission checks/diagnostics (Accessibility and Input Monitoring where applicable), with best-effort prompt triggering and clear next-step guidance.
- [ ] Maintain production-grade quality bars for error handling, logging, tests, and documentation.

### Out of Scope

- Prebuilt binaries for native components — deferred until source-build flow is mature and stable.
- Non-macOS platform support — project is intentionally macOS-only.
- GUI application surface — scope is library + CLI only.
- Advanced/default-first suppression-manipulation semantics for event taps — v1 defaults to monitor-first with explicit opt-in for suppression/filtering.

## Context

The project is intended as an open source bridge between low-level macOS Quartz/CoreGraphics input primitives and modern TypeScript ergonomics. Native implementation should remain mostly in C with minimal Objective-C glue only where async/thread/run-loop orchestration materially reduces complexity. Public native headers must remain pure C and expose opaque handles with explicit lifecycle management. Node bindings should stay thin (N-API preferred), with business logic and state validation centralized in C. The CLI should be comprehensive for mouse, keyboard, event taps, permissions, and doctor/prerequisite diagnostics, and support both human-readable and JSON outputs.

## Constraints

- **Platform**: macOS 15+ only — reduces compatibility complexity and aligns with modern API/runtime behavior.
- **Runtime**: Node.js 22+ — ensures modern N-API/TypeScript tooling baseline.
- **Native API Surface**: Stable, minimal C ABI with opaque handles — preserves long-term compatibility and keeps language boundaries explicit.
- **Implementation Language Boundary**: C-first native core with surgical Objective-C internals only — limits surface complexity while enabling robust run-loop orchestration.
- **Distribution**: Source-build install only (initially) — avoids prebuilt binary pipeline complexity early.
- **Quality**: Production-grade diagnostics, tests, and docs are mandatory for v1 — project targets real dependency use in other tools.
- **Permissions & Privacy**: Explicit permission checks, transparent behavior, and actionable guidance are required — input APIs are security-sensitive.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Use a single npm package (`quartz-ts`) for library + CLI binaries (`quartz-ts`, `qz`, `qzts`) | Simplifies distribution and onboarding; one install gives full surface | — Pending |
| Support macOS 15+ only | Focuses implementation and reduces OS-compatibility burden | — Pending |
| Require Node.js 22+ | Sets a modern runtime baseline for tooling and native bindings | — Pending |
| Default event tap behavior is monitor-only; suppression/filtering is explicit opt-in | Safer default semantics for security-sensitive input interception | — Pending |
| Native core is C-first with minimal internal Objective-C glue | Keeps ABI stable/minimal while using Objective-C only where it reduces orchestration complexity | — Pending |
| Initial distribution excludes prebuilts | Prioritizes correctness and diagnostics before binary distribution pipeline | — Pending |

---
*Last updated: 2026-02-21 after initialization*
