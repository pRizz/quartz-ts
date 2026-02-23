# quartz-ts

`quartz-ts` is a TypeScript-first macOS Quartz/CoreGraphics automation library with a bundled CLI.

## Status

Phase 2 foundations are in place:
- Single package exports binaries `quartz-ts`, `qz`, and `qzts`.
- `doctor` checks runtime and build prerequisites.
- `permissions` supports `check`, `request`, and `diagnose` with human and JSON output.

## Platform Requirements

- macOS 15+
- Node.js 22+

## Install

```bash
npm install quartz-ts
```

During install, `quartz-ts` runs a postinstall prerequisite check. If blocking requirements are missing, install still completes, but output marks the package as **not runnable** until issues are fixed.

## CLI Quickstart

```bash
quartz-ts --help
quartz-ts doctor
quartz-ts permissions check
quartz-ts permissions request
quartz-ts permissions diagnose
```

Aliases are symlinked through the same implementation:

```bash
qz permissions check
qzts permissions diagnose
```

## Permissions Workflow

Run in this order when setting up a machine:

1. `quartz-ts permissions check`
2. `quartz-ts permissions request`
3. `quartz-ts permissions diagnose`

`diagnose` output includes:
- likely cause analysis
- System Settings navigation (`System Settings -> Privacy & Security -> ...`)
- remediation checklist
- next command suggestions

JSON output is supported globally and per-command:

```bash
quartz-ts --json permissions check
quartz-ts permissions diagnose --json
```

### TypeScript API example

```ts
import { createPermissionsService } from "quartz-ts";

const permissions = createPermissionsService();
const report = permissions.check();

if (!report.aggregate.ready) {
  const diagnosis = permissions.diagnose();
  console.log(diagnosis.aggregate);
}
```

## Install Controls

### Skip npm lifecycle scripts entirely

```bash
npm install quartz-ts --ignore-scripts
```

Then run diagnostics explicitly:

```bash
quartz-ts doctor --verbose
```

### Bypass postinstall doctor checks via environment

```bash
QUARTZ_TS_SKIP_POSTINSTALL_DOCTOR=1 npm install quartz-ts
```

```bash
QUARTZ_TS_SKIP_NATIVE_CHECKS=1 npm install quartz-ts
```

Bypass variables skip postinstall checks only; they do not fix prerequisites.

## Troubleshooting

- Install and first-run troubleshooting: `docs/troubleshooting/install.md`
- Permissions troubleshooting: `docs/troubleshooting/permissions.md`
- Permission model reference: `docs/permissions.md`
