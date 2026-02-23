---
phase: 02-permissions-and-error-contracts
verified: 2026-02-23T01:18:07Z
status: passed
score: 10/10 must-haves verified
---

# Phase 2: Permissions and Error Contracts Verification Report

**Phase Goal:** Deliver first-class permission handling and unified structured errors.
**Verified:** 2026-02-23T01:18:07Z
**Status:** passed

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | Native layer exposes permission preflight/request APIs with canonical status model | ✓ VERIFIED | `native/include/qz_permissions.h:21`, `native/include/qz_permissions.h:60`, `native/include/qz_permissions.h:65` |
| 2 | Native bridge uses Quartz/Accessibility APIs for accessibility, event-listen, and event-post checks/requests | ✓ VERIFIED | `native/src/qz_permissions_bridge.m:57`, `native/src/qz_permissions_bridge.m:97`, `native/src/qz_permissions_bridge.m:119`, `native/src/qz_permissions_bridge.m:143`, `native/src/qz_permissions_bridge.m:165` |
| 3 | Hierarchical error taxonomy covers permission/platform/internal/unknown paths | ✓ VERIFIED | `packages/quartz-ts/src/errors/codes.ts:3`, `packages/quartz-ts/src/errors/codes.ts:25`, `packages/quartz-ts/src/errors/codes.ts:29`, `packages/quartz-ts/src/errors/codes.ts:34` |
| 4 | Canonical structured error payload contract includes required fields and serializes to human/JSON | ✓ VERIFIED | `packages/quartz-ts/src/errors/types.ts:5`, `packages/quartz-ts/src/errors/types.ts:8`, `packages/quartz-ts/src/errors/types.ts:9`, `packages/quartz-ts/src/errors/serialize.ts:30` |
| 5 | Native permission outcomes map deterministically with explicit unknown/probe fallback handling | ✓ VERIFIED | `packages/quartz-ts/src/errors/map-native-permissions.ts:136`, `packages/quartz-ts/src/errors/map-native-permissions.ts:160`, `packages/quartz-ts/src/errors/fallback.ts:5` |
| 6 | TypeScript permissions service exposes `check`, `request`, `diagnose` with aggregate readiness and fatal-error policy helper | ✓ VERIFIED | `packages/quartz-ts/src/permissions/service.ts:163`, `packages/quartz-ts/src/permissions/service.ts:165`, `packages/quartz-ts/src/permissions/service.ts:169`, `packages/quartz-ts/src/permissions/service.ts:175`, `packages/quartz-ts/src/permissions/service.ts:160` |
| 7 | CLI exposes `permissions check|request|diagnose` with global/per-command JSON support | ✓ VERIFIED | `packages/quartz-ts/src/cli/commands/permissions.ts:242`, `packages/quartz-ts/src/cli/commands/permissions.ts:247`, `packages/quartz-ts/src/cli/commands/permissions.ts:257`, `packages/quartz-ts/src/cli/commands/permissions.ts:267`, `packages/quartz-ts/src/cli/commands/permissions.ts:205` |
| 8 | Exit semantics only hard-fail on probe/internal errors | ✓ VERIFIED | `packages/quartz-ts/src/permissions/service.ts:160`, `packages/quartz-ts/src/cli/commands/permissions.ts:237` |
| 9 | Diagnose messaging and docs include likely causes, checklist, and exact System Settings paths | ✓ VERIFIED | `packages/quartz-ts/src/permissions/diagnose.ts:53`, `packages/quartz-ts/src/permissions/messages/system-settings.ts:15`, `packages/quartz-ts/src/permissions/messages/remediation.ts:117`, `docs/permissions.md:39`, `docs/troubleshooting/permissions.md:31` |
| 10 | Library root imports are side-effect free and no longer trigger CLI usage/help output | ✓ VERIFIED | `packages/quartz-ts/src/cli/index.ts:44`, `packages/quartz-ts/src/cli/entrypoint.ts:5`, `justfile:79` (`smoke-api-import`) |

**Score:** 10/10 truths verified

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `packages/quartz-ts/src/permissions/service.ts` | check/request/diagnose service and aggregate readiness | ✓ EXISTS + SUBSTANTIVE | Contains service factory + operation mapping + aggregate/fatal policy |
| `packages/quartz-ts/src/cli/commands/permissions.ts` | permissions command group with check/request/diagnose and JSON support | ✓ EXISTS + SUBSTANTIVE | Command group wired with human/json renderers and exit behavior |
| `packages/quartz-ts/src/permissions/messages/system-settings.ts` | explicit settings navigation | ✓ EXISTS + SUBSTANTIVE | Includes `Privacy & Security -> Accessibility/Input Monitoring` routes |
| `packages/quartz-ts/src/permissions/messages/remediation.ts` | likely cause + checklist remediation catalog | ✓ EXISTS + SUBSTANTIVE | Includes status-aware likely/checklist/next-command guidance |
| `packages/quartz-ts/src/permissions/diagnose.ts` | actionable diagnose report assembly | ✓ EXISTS + SUBSTANTIVE | Produces summary + per-domain diagnostics payload |
| `docs/permissions.md` | permissions command/API reference | ✓ EXISTS + SUBSTANTIVE | Covers statuses, commands, navigation, and exit policy |
| `docs/troubleshooting/permissions.md` | remediation runbook | ✓ EXISTS + SUBSTANTIVE | Covers `not_determined/denied/restricted/unavailable` flows |
| `packages/quartz-ts/src/cli/entrypoint.ts` | explicit runtime invocation boundary | ✓ EXISTS + SUBSTANTIVE | CLI execution moved out of import path |
| `justfile` | import side-effect smoke guard in commit gate | ✓ EXISTS + SUBSTANTIVE | `smoke-api-import` runs in `pre-commit` |

**Artifacts:** 9/9 verified

### Runtime Command Verification

| Command | Result |
|---------|--------|
| `just cli permissions --help` | ✓ command surface lists `check`, `request`, `diagnose` |
| `just cli permissions check --json` | ✓ returns schema payload with per-domain statuses, aggregate readiness, and error array |
| `just cli permissions diagnose --json` | ✓ returns diagnose payload with likely/checklist/next/System Settings sections |
| `just smoke-api-import` | ✓ validates API import output and fails if CLI usage text appears |

## Requirements Coverage

| Requirement | Status | Blocking Issue |
|-------------|--------|----------------|
| PERM-01 | ✓ SATISFIED | - |
| PERM-02 | ✓ SATISFIED | - |
| PERM-03 | ✓ SATISFIED | - |
| PERM-04 | ✓ SATISFIED | - |
| PERM-05 | ✓ SATISFIED | - |
| PERM-06 | ✓ SATISFIED | - |
| API-04 | ✓ SATISFIED | - |

**Coverage:** 7/7 requirements satisfied

## Anti-Patterns Found

None.

## Human Verification Required

None.

## Gaps Summary

**No gaps found.** Phase goal achieved. UAT gap closure validated.

## Verification Metadata

**Verification approach:** Goal-backward verification from ROADMAP Phase 2 success criteria and gap-closure must-haves.
**Automated checks:** static evidence checks (`rg`) plus runtime CLI/import smoke commands.
**Human checks required:** 0.
**Total verification time:** 8 minutes.

---
*Verified: 2026-02-23T01:18:07Z*
*Verifier: Codex (orchestrated execution)*
