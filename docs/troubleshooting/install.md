# Install Troubleshooting

Use this guide when install output indicates `quartz-ts` is **not runnable**.

## 1) Run a full diagnostic pass

```bash
quartz-ts doctor --verbose
```

For scripts/automation:

```bash
quartz-ts doctor --json
```

## 2) Common blocking failures

### Unsupported runtime or OS

Symptoms:
- Node version check fails.
- macOS version check fails.

Fix:
- Install Node.js 22+.
- Run on macOS 15+.

Re-check:

```bash
quartz-ts doctor --verbose
```

### Missing build prerequisites

Symptoms:
- `xcode-select -p` fails.
- `clang --version` fails.
- `xcrun --sdk macosx --show-sdk-path` fails.
- `python3 --version` fails.

Fix commands:

```bash
xcode-select --install
```

If Xcode is installed but not active:

```bash
sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer
```

Ensure Python 3 is on `PATH`, then re-run:

```bash
quartz-ts doctor --verbose
```

## 3) If install scripts were skipped

If you installed with `--ignore-scripts`, postinstall checks did not run.

```bash
npm install quartz-ts --ignore-scripts
quartz-ts doctor --verbose
```

## 4) Bypass behavior (advanced)

These controls bypass install-time checks and should be temporary:

```bash
QUARTZ_TS_SKIP_POSTINSTALL_DOCTOR=1 npm install quartz-ts
```

```bash
QUARTZ_TS_SKIP_NATIVE_CHECKS=1 npm install quartz-ts
```

Both bypasses can leave the package not runnable until prerequisites are fixed.

## 5) Non-interactive session warning

In CI/headless shells, interactive-session checks may warn. This is non-blocking. For permission-sensitive flows, run commands in a logged-in macOS desktop session.
