set shell := ["zsh", "-cu"]

default:
	@just --list

help:
	@just --list

install:
	npm install

# Build + globally link this package so `quartz-ts`, `qz`, and `qzts` are on PATH.
global-install:
	npm run build --workspace quartz-ts
	npm link --workspace quartz-ts

# Remove globally linked workspace package (safe if already missing).
global-uninstall:
	npm unlink --global quartz-ts || true

# Refresh global link after local changes.
global-reinstall:
	just global-uninstall
	just global-install

# Show where each CLI alias resolves from.
global-which:
	command -v quartz-ts || true
	command -v qz || true
	command -v qzts || true

build:
	npm run build

typecheck:
	npm run typecheck

check: build typecheck

rebuild:
	just clean
	just build

clean:
	rm -rf packages/quartz-ts/dist

# Run postinstall checks directly (useful for local troubleshooting).
postinstall:
	node packages/quartz-ts/scripts/postinstall.mjs

# Simulate install-time bypass behavior for postinstall diagnostics.
postinstall-skip:
	QUARTZ_TS_SKIP_POSTINSTALL_DOCTOR=1 node packages/quartz-ts/scripts/postinstall.mjs

# Build first, then run CLI from dist to match packaged runtime behavior.
cli *args:
	npm run build --workspace quartz-ts
	node packages/quartz-ts/dist/cli/entrypoint.js {{args}}

# Shortcut wrapper around `quartz-ts doctor`.
doctor *args:
	just cli doctor {{args}}

doctor-verbose:
	just doctor --verbose

doctor-json:
	just doctor --json

doctor-json-verbose:
	just doctor --json --verbose

# Smoke-test packaged CLI entrypoint after build.
smoke-cli:
	node packages/quartz-ts/dist/cli/entrypoint.js --help > /dev/null
	node packages/quartz-ts/dist/cli/entrypoint.js doctor --help > /dev/null

# Ensure library import is side-effect free (no CLI usage output on import).
smoke-api-import:
	OUTPUT="$(node --input-type=module -e 'import { createPermissionsService } from "./packages/quartz-ts/dist/index.js"; const report = createPermissionsService().check(); console.log(JSON.stringify({ operation: report.operation, permissions: Object.keys(report.permissions) }));')" && echo "$OUTPUT" | rg -q '"operation":"check"' && ! echo "$OUTPUT" | rg -q "Usage: quartz-ts"

# Ensure package can be packed with expected files.
pack-check:
	npm pack --dry-run --workspace quartz-ts > /dev/null

# Run postinstall script end-to-end against built artifacts.
smoke-postinstall:
	node packages/quartz-ts/scripts/postinstall.mjs > /dev/null

# Commit gate: compile checks + packaging + runtime smoke checks.
pre-commit: check smoke-cli smoke-api-import pack-check smoke-postinstall
	@echo "quartz-ts: pre-commit checks passed"
