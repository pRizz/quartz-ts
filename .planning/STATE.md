# Project State

## Project Reference

See: .planning/PROJECT.md (updated 2026-02-21)

**Core value:** Developers can depend on quartz-ts from another TypeScript app or CLI and get an ergonomic, hard-to-misuse API for reliable mouse and keyboard interaction on macOS.
**Current focus:** Phase 3 - Native ABI and Lifecycle Core

## Current Position

Phase: 3 of 9 (Native ABI and Lifecycle Core)
Plan: 0 of 4 in current phase
Status: Ready for discussion/planning
Last activity: 2026-02-23 — completed Phase 2 execution and verification

Progress: [██░░░░░░░░] 22%

## Performance Metrics

**Velocity:**
- Total plans completed: 8
- Average duration: 5.0 min
- Total execution time: 0.7 hours

**By Phase:**

| Phase | Plans | Total | Avg/Plan |
|-------|-------|-------|----------|
| 1. DX and Packaging Foundation | 4 | 18 min | 4.5 min |
| 2. Permissions and Error Contracts | 4 | 22 min | 5.5 min |

**Recent Trend:**
- Last 5 plans: 8m, 14m, 3m, 2m, 3m
- Trend: Improving after one complex native setup plan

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
- [Phase 2]: Permission states are canonicalized as `granted/denied/not_determined/restricted/unavailable`, with both per-permission and aggregate readiness outputs.
- [Phase 2]: CLI permissions UX uses `permissions check|request|diagnose`, verbose human guidance by default, and global/per-command JSON support.
- [Phase 2]: Error contracts use hierarchical codes with a single canonical model shared by TS and CLI, including raw context for unknown native failures.
- [Phase 2]: Diagnose output now includes likely causes, remediation checklists, and exact System Settings navigation for each permission domain.

### Pending Todos

None.

### Blockers/Concerns

None.

## Session Continuity

**Last session:** 2026-02-23T00:29:54Z
**Stopped at:** Phase 2 completed and verified (ready for Phase 3 discussion)
**Resume file:** .planning/ROADMAP.md
