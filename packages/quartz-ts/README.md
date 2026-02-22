# quartz-ts

`quartz-ts` is a TypeScript-first macOS Quartz/CoreGraphics automation library with a bundled CLI.

## Status

Phase 1 foundations are in place:
- Single package exports binaries `quartz-ts`, `qz`, and `qzts`.
- `doctor` checks runtime and build prerequisites.
- Install-time postinstall diagnostics are non-blocking and actionable.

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
quartz-ts doctor --verbose
quartz-ts doctor --json
quartz-ts --json doctor
```

Aliases are symlinked through the same implementation:

```bash
qz doctor
qzts doctor --verbose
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
- First deep diagnostic command: `quartz-ts doctor --verbose`
