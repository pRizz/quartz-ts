---
phase: 02-permissions-and-error-contracts
plan: 04
subsystem: docs-and-diagnostics
tags:
  - permissions
  - diagnose
  - remediation
  - documentation
requires:
  - phase: 02-03
    provides: permissions service and CLI command surface
provides:
  - Reusable System Settings navigation and remediation guidance catalogs per permission domain/status
  - Diagnose output assembly with likely causes, checklists, and next-command guidance in human and JSON modes
  - Complete permissions docs and troubleshooting runbooks aligned with CLI behavior
affects:
  - 03-01
tech-stack:
  added:
    - markdown
  patterns:
    - status-aware-remediation-catalog
    - diagnose-renderer-fed-by-service-report
    - docs-and-command-contract-alignment
key-files:
  created:
    - packages/quartz-ts/src/permissions/messages/system-settings.ts
    - packages/quartz-ts/src/permissions/messages/remediation.ts
    - packages/quartz-ts/src/permissions/diagnose.ts
    - docs/permissions.md
    - docs/troubleshooting/permissions.md
  modified:
    - packages/quartz-ts/src/cli/commands/permissions.ts
    - packages/quartz-ts/README.md
key-decisions:
  - "Diagnose output includes exact System Settings navigation plus likely cause and checklist sections for every permission domain."
  - "Deep-link hints are provided as best-effort guidance and never treated as guaranteed automation behavior."
patterns-established:
  - "Permission diagnostics are assembled from centralized message catalogs to keep CLI and docs in sync."
  - "Human default output remains narrative/actionable while JSON output stays deterministic for scripting."
requirements-completed:
  - PERM-05
  - PERM-06
duration: 3min
completed: 2026-02-23
---

# Phase 2 Plan 04: Permissions and Error Contracts Summary

**Permission diagnostics catalogs and docs for actionable denied/unpromptable recovery flows**

## Performance

- **Duration:** 3 min
- **Started:** 2026-02-23T00:26:23Z
- **Completed:** 2026-02-23T00:28:59Z
- **Tasks:** 3
- **Files modified:** 7

## Accomplishments
- Added reusable catalog modules for System Settings paths, deep-link hints, likely causes, and remediation checklists.
- Added diagnose report assembly and CLI rendering that includes likely causes, checklist steps, and next commands in both human and JSON modes.
- Updated package and project docs with explicit `permissions check|request|diagnose` workflows, prompt limits, and troubleshooting loops.

## Task Commits

Each task was committed atomically:

1. **Task 1: Implement system settings navigation and remediation guidance catalogs** - `2253553` (feat)
2. **Task 2: Wire diagnose rendering for actionable human and JSON outputs** - `0ae96d1` (feat)
3. **Task 3: Document permission flows, prompt limits, and troubleshooting pathways** - `b388c79` (docs)

**Plan metadata:** committed with this summary update.

## Files Created/Modified
- `packages/quartz-ts/src/permissions/messages/system-settings.ts` - Domain-specific settings navigation and deep-link hints.
- `packages/quartz-ts/src/permissions/messages/remediation.ts` - Status-aware likely-cause/checklist/next-command guidance catalog.
- `packages/quartz-ts/src/permissions/diagnose.ts` - Diagnose report builder that combines service results with remediation catalogs.
- `packages/quartz-ts/src/cli/commands/permissions.ts` - Enhanced diagnose output in human/JSON formats with checklist and next-command sections.
- `packages/quartz-ts/README.md` - Updated CLI and library permission usage docs.
- `docs/permissions.md` - Permission model and command contract reference.
- `docs/troubleshooting/permissions.md` - Recovery playbook for denied/not-determined/restricted/unavailable states.

## Decisions Made
- Kept diagnose guidance centralized in reusable message catalogs to minimize command/docs drift.
- Added explicit post-change restart guidance because TCC updates commonly require process relaunch.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None.

## Next Phase Readiness
- Phase 2 now has complete permission/error contracts and operator guidance, unblocking Phase 3 native ABI/lifecycle work.
- No remaining plan artifacts are missing for this phase.

---
*Phase: 02-permissions-and-error-contracts*
*Completed: 2026-02-23*
