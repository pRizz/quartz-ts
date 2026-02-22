# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-02-21)

**Core value:** Developers can depend on quartz-ts from another TypeScript app or CLI and get an ergonomic, hard-to-misuse API for reliable mouse and keyboard interaction on macOS.
**Current focus:** Phase 2 - Permissions and Error Contracts

## Current Position

Phase: 2 of 9 (Permissions and Error Contracts)
Plan: 0 of 4 in current phase
Status: Ready for discussion
Last activity: 2026-02-22 — completed and verified Phase 1 (DX and Packaging Foundation)

Progress: [█░░░░░░░░░] 11%

## Performance Metrics

**Velocity:**
- Total plans completed: 4
- Average duration: 4.5 min
- Total execution time: 0.3 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1. DX and Packaging Foundation | 4 | 18 min | 4.5 min |

**Recent Trend:**
- Last 5 plans: 2m, 4m, 4m, 8m
- Trend: Stable

*Updated after each plan completion*

## Accumulated Context

### Decisions

Decisions are logged in PROJECT.md Key Decisions table.
Recent decisions affecting current work:

- [Init]: Use single npm package `quartz-ts` for library and CLI binaries (`quartz-ts`, `qz`, `qzts`).
- [Init]: Support macOS 15+ and Node.js 22+ only.
- [Init]: Event taps default to monitor-only; suppression/filtering is explicit opt-in.
- [Phase 1]: Postinstall diagnostics are non-blocking and report “not runnable” when blocking prerequisites fail.
- [Phase 1]: Doctor JSON mode supports both global `--json` and command-local `doctor --json`.
- [Phase 1]: Bypass controls are explicit via `QUARTZ_TS_SKIP_POSTINSTALL_DOCTOR` and `QUARTZ_TS_SKIP_NATIVE_CHECKS`.

### Pending Todos

None.

### Blockers/Concerns

None.

## Session Continuity

**Last session:** 2026-02-22T00:56:40Z
**Stopped at:** Phase 1 completion and verification committed
**Resume file:** .planning/ROADMAP.md
