# Phase 1: DX and Packaging Foundation - Context

**Gathered:** 2026-02-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Establish package and CLI bootstrap structure for `quartz-ts`, plus doctor-style prerequisite diagnostics and install-time readiness checks. This phase defines how users get actionable environment feedback and command entrypoint ergonomics, without adding new runtime input/tap capabilities.

</domain>

<decisions>
## Implementation Decisions

### Doctor check policy
- Treat the following as hard-fail checks in `doctor`: unsupported macOS version, unsupported Node version, missing Xcode CLT, missing `clang`, missing macOS SDK visibility, and missing Python prerequisite for native build flows.
- Treat missing Accessibility/Input Monitoring permissions as warning-level diagnostics (not hard-fail), with explicit remediation guidance.
- In CI/non-interactive contexts, missing GUI-session-related conditions should be warning-level diagnostics, not hard-fail.
- Remediation output should be expanded and explicit (detailed guidance, not terse one-liners).

### Install-time behavior
- Default install behavior should prefer successful package install even when prerequisites are missing, while emitting clear “not runnable until fixed” diagnostics.
- Postinstall checks should cover build prerequisites and OS/runtime compatibility.
- Support both npm-script bypass behavior (`--ignore-scripts`) and explicit environment-variable bypass knobs in v1.
- Build/postinstall failure UX should include a structured summary, likely root cause, exact fix commands, a `doctor --verbose` next step, and documentation link.

### Package and CLI bootstrap ergonomics
- `qz` and `qzts` should be alias/symlink entrypoints to the `quartz-ts` CLI (no separate implementations).
- Running `quartz-ts` with no arguments should show top-level help.
- Command surface should use a hybrid structure: grouped core command sets plus selected top-level shortcuts.
- JSON output should support both a global `--json` flag and per-command JSON overrides.

### Claude's Discretion
- Exact wording/formatting style of human-readable doctor output, as long as detail and actionability requirements are preserved.
- Exact JSON field naming for diagnostics/events, provided contracts are stable and documented.
- Which top-level CLI shortcuts to include in the hybrid command model.
- Internal environment variable names for bypass controls, provided they are documented and explicit.

</decisions>

<specifics>
## Specific Ideas

- Keep aliases (`qz`, `qzts`) as symlinks to avoid implementation drift.
- Prioritize actionable install/postinstall guidance over raw toolchain log output.
- Ensure no-args behavior immediately orients users with help output.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 01-dx-and-packaging-foundation*
*Context gathered: 2026-02-22*
