---
status: testing
phase: 01-dx-and-packaging-foundation
source:
  - 01-01-SUMMARY.md
  - 01-02-SUMMARY.md
  - 01-03-SUMMARY.md
  - 01-04-SUMMARY.md
started: 2026-02-22T01:04:21Z
updated: 2026-02-22T15:21:41Z
---

## Current Test

number: 2
name: Alias Parity (quartz-ts, qz, qzts)
expected: |
  Help output and command surface are behaviorally equivalent across quartz-ts, qz, and qzts
  (single implementation path, no drift).
  Suggested commands: just cli --help, then qz --help and qzts --help (or quartz-ts/qz/qzts equivalents)
awaiting: user response

## Tests

### 1. CLI No-Args Help
expected: Running the CLI with no arguments shows top-level help text instead of silently exiting or crashing.
result: pass

### 2. Alias Parity (quartz-ts, qz, qzts)
expected: Help output and command surface are behaviorally equivalent across quartz-ts, qz, and qzts (single implementation path, no drift).
result: [pending]

### 3. Doctor Concise Output
expected: `doctor` prints a concise human-readable report with check results, summary counts, likely root cause, and fix guidance.
result: [pending]

### 4. Doctor Verbose Output
expected: `doctor --verbose` includes expanded observed/details output and explicit remediation steps without changing core pass/fail semantics.
result: [pending]

### 5. Doctor JSON Mode (Global + Per-Command)
expected: Both `quartz-ts doctor --json` and `quartz-ts --json doctor` emit valid JSON containing schemaVersion, summary, and checks.
result: [pending]

### 6. Postinstall Degraded Success and Bypass
expected: Postinstall diagnostics are non-blocking (install/check flow exits 0), and bypass env vars skip checks deterministically when set.
result: [pending]

## Summary

total: 6
passed: 1
issues: 0
pending: 5
skipped: 0

## Gaps

None yet.
