---
phase: 02-permissions-and-error-contracts
plan: 01
subsystem: native
tags:
  - permissions
  - c-abi
  - objc-bridge
  - diagnostics
requires: []
provides:
  - Native permission ABI for accessibility event-listen and event-post probe/request flows
  - Multi-state permission status mapping with explicit metadata and failure context
  - Native smoke harness and build target for contract inspection
affects:
  - 02-02
  - 02-03
tech-stack:
  added:
    - c11
    - objective-c
  patterns:
    - pure-c-public-header-with-internal-objc-bridge
    - deterministic-permission-result-envelope
key-files:
  created:
    - native/include/qz_permissions.h
    - native/src/qz_permissions_internal.h
    - native/src/qz_permissions.c
    - native/src/qz_permissions_bridge.m
    - native/tools/qz_permissions_probe.c
    - native/Makefile
  modified: []
key-decisions:
  - "Accessibility and Quartz event access checks are bridged through minimal ObjC while C ABI stays pure C."
  - "Permission responses carry status, prompt/request attempt metadata, and raw context for downstream mapping."
patterns-established:
  - "Native status model encodes granted/denied/not_determined/restricted/unavailable as first-class states."
  - "Native harness (`make permissions-probe`) provides local contract verification before TS integration."
requirements-completed:
  - PERM-01
  - PERM-02
  - PERM-03
  - PERM-04
duration: 14min
completed: 2026-02-23
---

# Phase 2 Plan 01: Permissions and Error Contracts Summary

**Native permission contract foundation for Accessibility and Quartz event access with explicit status and metadata envelopes**

## Performance

- **Duration:** 14 min
- **Started:** 2026-02-23T00:07:00Z
- **Completed:** 2026-02-23T00:21:00Z
- **Tasks:** 3
- **Files modified:** 6

## Accomplishments
- Implemented pure-C permission ABI contracts and internal bridge interfaces.
- Added C/ObjC implementations for preflight/request handling across Accessibility, event-listen, and event-post domains.
- Added native smoke harness and `make permissions-probe` target for direct permission contract validation.

## Task Commits

Each task was committed atomically:

1. **Task 1: Define native permission ABI contracts and status enums** - `250ccce` (feat)
2. **Task 2: Implement C/ObjC permission preflight and request helpers** - `1d340ab` (feat)
3. **Task 3: Add native smoke harness for permission probe contract validation** - `30b8033` (feat)

**Plan metadata:** committed with this summary update.

## Files Created/Modified
- `native/include/qz_permissions.h` - Public pure-C permission contract (kinds, statuses, error envelope, APIs).
- `native/src/qz_permissions_internal.h` - Internal bridge contract between C core and ObjC glue.
- `native/src/qz_permissions.c` - Permission orchestration and status/error mapping logic.
- `native/src/qz_permissions_bridge.m` - macOS API bridge (`AX*`, `CG*EventAccess`) with raw diagnostic capture.
- `native/tools/qz_permissions_probe.c` - Local probe executable for preflight/request result inspection.
- `native/Makefile` - Native build target for `permissions-probe` and cleanup.

## Decisions Made
- Kept request/preflight APIs separate while allowing preflight to optionally request on `not_determined`.
- Captured raw/native context in every permission result path for deterministic downstream diagnostics.

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered

None.

## User Setup Required

None.

## Next Phase Readiness
- Phase `02-02` can map native outcomes into canonical hierarchical error contracts.
- Phase `02-03` can consume the new native envelopes in TypeScript service/CLI layers.

---
*Phase: 02-permissions-and-error-contracts*
*Completed: 2026-02-23*
