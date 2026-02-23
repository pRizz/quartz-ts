---
status: complete
phase: 02-permissions-and-error-contracts
source:
  - 02-01-SUMMARY.md
  - 02-02-SUMMARY.md
  - 02-03-SUMMARY.md
  - 02-04-SUMMARY.md
started: 2026-02-23T00:34:15Z
updated: 2026-02-23T01:11:14Z
---

## Current Test

[testing complete]

## Tests

### 1. Permissions Command Surface
expected: `quartz-ts permissions --help` exposes `check`, `request`, and `diagnose` subcommands with JSON-capable options.
result: pass

### 2. Permissions Check (Human)
expected: `quartz-ts permissions check` prints aggregate readiness plus per-domain statuses for Accessibility, event-listen, and event-post.
result: pass

### 3. Permissions Check (JSON)
expected: `quartz-ts permissions check --json` returns valid JSON with `schemaVersion`, `operation`, `permissions`, `aggregate`, and `errors`.
result: pass

### 4. Permissions Request Flow
expected: `quartz-ts permissions request` runs without crashing and reports request/prompt attempt metadata per domain.
result: pass

### 5. Diagnose Output (Human)
expected: `quartz-ts permissions diagnose` includes likely causes, checklist steps, exact System Settings navigation, and next commands.
result: pass

### 6. Diagnose Output (JSON)
expected: `quartz-ts permissions diagnose --json` returns deterministic JSON containing per-domain `likely`, `checklist`, `systemSettings`, and summary guidance.
result: pass

### 7. TypeScript Permissions API
expected: A simple TypeScript/Node script using `createPermissionsService().check()` returns a structured report with per-domain data and aggregate readiness.
result: issue
notes: Importing `./packages/quartz-ts/dist/index.js` prints CLI usage/help text before returning API data, indicating side effects during library import.

### 8. Permissions Docs Usability
expected: Docs clearly show `permissions check|request|diagnose` workflow and manual recovery paths (`docs/permissions.md` and `docs/troubleshooting/permissions.md`).
result: pass

## Summary

total: 8
passed: 7
issues: 1
pending: 0
skipped: 0

## Gaps

- [P1] Library import side-effect: package root import currently executes CLI help output (`src/cli/index.ts` runs `runCli()` on module import), polluting API usage and script output.
- Resolution: fixed in `02-05` (explicit CLI entrypoint + `smoke-api-import` pre-commit guard), verified in `.planning/phases/02-permissions-and-error-contracts/02-VERIFICATION.md`.
