---
phase: 02-permissions-and-error-contracts
plan: 05
subsystem: cli-and-dx
tags:
  - gap-closure
  - cli
  - api
  - regression-guard
requires:
  - phase: 02-04
    provides: permissions CLI/library surface validated through UAT
provides:
  - Side-effect-free package root imports for TypeScript/Node API consumers
  - Explicit CLI runtime entrypoint separated from exported CLI construction APIs
  - Regression smoke command gated in pre-commit to prevent CLI-on-import regressions
affects:
  - 03-01
tech-stack:
  added:
    - typescript
  patterns:
    - explicit-cli-entrypoint
    - side-effect-free-library-export-surface
    - commit-gated-import-smoke-check
key-files:
  created:
    - packages/quartz-ts/src/cli/entrypoint.ts
  modified:
    - packages/quartz-ts/src/cli/index.ts
    - packages/quartz-ts/package.json
    - justfile
key-decisions:
  - "CLI execution now happens only via a dedicated entrypoint module, never as an import side effect."
  - "Pre-commit now enforces import cleanliness by asserting no `Usage: quartz-ts` output during API import smoke checks."
patterns-established:
  - "Library root exports remain API-only while CLI startup is isolated behind executable entrypoints."
  - "Runtime behavior checks in justfile include both CLI execution smoke and API import smoke guards."
requirements-completed:
  - PERM-01
  - PERM-02
  - PERM-03
  - PERM-04
  - PERM-06
  - API-04
duration: 3min
completed: 2026-02-23
---

# Phase 2 Plan 05: Permissions and Error Contracts Gap Closure Summary

**Resolved UAT P1 import side-effect by separating CLI runtime entrypoint from library exports and adding regression guardrails**

## Performance

- **Duration:** 3 min
- **Started:** 2026-02-23T01:14:58Z
- **Completed:** 2026-02-23T01:17:13Z
- **Tasks:** 3
- **Files modified:** 4

## Accomplishments
- Refactored CLI module to export `runCli` without auto-executing on import, and added dedicated executable entrypoint file.
- Updated npm binary aliases and dev command wrappers to execute through the dedicated entrypoint.
- Added `smoke-api-import` to `justfile` and made it part of `pre-commit` so import side-effects are blocked in routine checks.

## Task Commits

Each task was committed atomically:

1. **Task 1: Separate CLI execution from CLI module exports** - `e8a8f6d` (fix)
2. **Task 2: Preserve package API surface and CLI behavior** - `7aa5dcd` (fix)
3. **Task 3: Add import-side-effect regression smoke check** - `8c2eb64` (test)

**Plan metadata:** committed with this summary update.

## Files Created/Modified
- `packages/quartz-ts/src/cli/index.ts` - Removed import-time execution and exported `runCli` for explicit invocation.
- `packages/quartz-ts/src/cli/entrypoint.ts` - Added dedicated executable entrypoint that invokes `runCli()`.
- `packages/quartz-ts/package.json` - Repointed `quartz-ts`, `qz`, and `qzts` bin entries to `dist/cli/entrypoint.js`.
- `justfile` - Updated CLI smoke paths and added `smoke-api-import` to `pre-commit` gate.

## Decisions Made
- Kept CLI assembly in `src/cli/index.ts` but moved execution to `src/cli/entrypoint.ts` for explicit runtime boundaries.
- Treated import-side-effect prevention as a first-class regression check in local developer gates.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

- Initial `smoke-api-import` command quoting was corrected to avoid shell parsing issues in `just` recipes.

## User Setup Required

None.

## Next Phase Readiness
- Phase 2 UAT gap is closed and ready for re-verification.
- Phase 3 can proceed without CLI side-effects contaminating library API consumers.

---
*Phase: 02-permissions-and-error-contracts*
*Completed: 2026-02-23*
