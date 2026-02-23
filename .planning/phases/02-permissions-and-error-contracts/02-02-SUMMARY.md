---
phase: 02-permissions-and-error-contracts
plan: 02
subsystem: typescript
tags:
  - permissions
  - errors
  - taxonomy
  - diagnostics
requires:
  - phase: 02-01
    provides: native permission status and probe/request metadata envelopes
provides:
  - Hierarchical canonical error code taxonomy for permission, platform, internal, and unknown domains
  - Single structured error contract with deterministic human/JSON serialization helpers
  - Native permission outcome mapping with explicit fallback behavior and raw context preservation
affects:
  - 02-03
  - 02-04
tech-stack:
  added:
    - typescript
  patterns:
    - hierarchical-error-code-namespaces
    - canonical-error-payload-contract
    - deterministic-native-to-canonical-mapping
key-files:
  created:
    - packages/quartz-ts/src/errors/codes.ts
    - packages/quartz-ts/src/errors/categories.ts
    - packages/quartz-ts/src/errors/types.ts
    - packages/quartz-ts/src/errors/serialize.ts
    - packages/quartz-ts/src/errors/map-native-permissions.ts
    - packages/quartz-ts/src/errors/fallback.ts
  modified: []
key-decisions:
  - "Unknown or unmapped native outcomes resolve to dedicated fallback codes while retaining raw payloads."
  - "Permission statuses map deterministically to domain-specific hierarchical codes shared across library and CLI surfaces."
patterns-established:
  - "Category inference is code-prefix based for stable cross-surface classification."
  - "Canonical error objects always include code, message, category, details, and remediation with optional raw payloads."
requirements-completed:
  - PERM-06
  - API-04
duration: 3min
completed: 2026-02-23
---

# Phase 2 Plan 02: Permissions and Error Contracts Summary

**Canonical permission/platform error taxonomy and native mapping contract for library and CLI consistency**

## Performance

- **Duration:** 3 min
- **Started:** 2026-02-23T00:15:07Z
- **Completed:** 2026-02-23T00:17:58Z
- **Tasks:** 3
- **Files modified:** 6

## Accomplishments
- Implemented hierarchical error code catalog covering permission states, platform faults, internal errors, and unknown-native fallback.
- Defined canonical structured error payload types plus human/JSON serialization helpers.
- Added native permission outcome mapper with explicit probe-failure handling, per-status remediation, and raw-context fallback guarantees.

## Task Commits

Each task was committed atomically:

1. **Task 1: Create hierarchical permission/platform error code catalog** - `97e570f` (feat)
2. **Task 2: Define canonical structured error payload types** - `95b075f` (feat)
3. **Task 3: Implement native permission outcome mapping and fallback policy** - `3661fb7` (feat)

**Plan metadata:** committed with this summary update.

## Files Created/Modified
- `packages/quartz-ts/src/errors/codes.ts` - Stable hierarchical code namespace and typed code value list.
- `packages/quartz-ts/src/errors/categories.ts` - Deterministic code-to-category inference.
- `packages/quartz-ts/src/errors/types.ts` - Canonical structured error interfaces and constructor helper.
- `packages/quartz-ts/src/errors/serialize.ts` - Shared report serialization for human and JSON consumers.
- `packages/quartz-ts/src/errors/map-native-permissions.ts` - Native permission outcome mapping into canonical errors.
- `packages/quartz-ts/src/errors/fallback.ts` - Dedicated fallback constructors for unknown and mapping-failure paths.

## Decisions Made
- Reserved `UNKNOWN.NATIVE_FAILURE` as the catch-all code for unmapped native statuses while preserving `raw` payloads.
- Kept permission result mapping successful even for non-granted statuses, using remediation guidance instead of implicit throwing.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None.

## Next Phase Readiness
- Phase `02-03` can now build permission service/CLI flows on a stable native-to-canonical error mapping layer.
- Phase `02-04` can reuse the established remediation/error serialization contracts for diagnose UX.

---
*Phase: 02-permissions-and-error-contracts*
*Completed: 2026-02-23*
