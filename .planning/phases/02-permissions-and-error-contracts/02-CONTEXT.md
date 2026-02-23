# Phase 2: Permissions and Error Contracts - Context

**Gathered:** 2026-02-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Deliver permission preflight/request/diagnose behavior for Accessibility, event-post, and event-listen flows, plus a unified structured error model exposed consistently through TypeScript and CLI surfaces.

This phase clarifies how permission outcomes and failures are represented and communicated; it does not add new input/tap capability beyond permission and error contracts.

</domain>

<decisions>
## Implementation Decisions

### Permission State Semantics
- Canonical per-permission statuses are: `granted`, `denied`, `not_determined`, `restricted`, and `unavailable`.
- High-level preflight/check flows should attempt permission prompt behavior when status is `not_determined`.
- Probe/runtime failures must be represented as distinct error paths (never collapsed into `denied`).
- Multi-permission responses should include both per-permission status data and aggregate readiness.

### Request Flow UX
- Prompt attempts are allowed during preflight/check pathways (not only explicit request APIs).
- After a prior deny, retry at most once per process/session, with clear guidance.
- If prompt cannot be shown or remains denied, output should include full diagnostics, deep links/paths, and a remediation checklist.
- `request` results should include final status, whether a prompt was attempted, guidance metadata, and raw OS payload data for debugging.

### CLI Permissions Experience
- CLI should expose a `permissions` group with subcommands: `check`, `request`, `diagnose`.
- Default human output should be verbose narrative guidance.
- JSON output should work via both global `--json` and per-command `--json`.
- Exit codes for permissions commands should be non-zero only for internal/probe failures; missing permissions are informative and should not be hard-fail at command level.

### Structured Error Contract Shape
- Use hierarchical string code namespaces (for example: `PERMISSION.ACCESSIBILITY.DENIED`).
- Required structured error fields: `code`, `message`, `category`, `details`, `remediation[]`, with optional `raw` payload.
- Maintain one canonical error model across TypeScript and CLI; CLI renderers derive from the canonical contract.
- Unknown/unmapped native failures require a dedicated fallback code and inclusion of raw/native context.

### Claude's Discretion
- Exact wording and formatting style of human-readable diagnostics/remediation text.
- Exact hierarchical leaf-code naming conventions, as long as taxonomy stability and uniqueness requirements are preserved.
- Exact shape of `details` and `raw` internals, as long as required top-level contract fields remain stable.

</decisions>

<specifics>
## Specific Ideas

- "We should uniquely represent all error paths."
- Include raw OS payload/context for debuggability in structured request/error outputs.
- Keep permission command UX highly actionable, with deep links/paths and clear next-step commands.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>

---

*Phase: 02-permissions-and-error-contracts*
*Context gathered: 2026-02-22*
