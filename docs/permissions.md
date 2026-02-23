# Permissions

`quartz-ts` permission handling covers three domains:

- `accessibility`
- `event-listen` (Input Monitoring)
- `event-post` (event posting)

Each domain resolves to one canonical status:

- `granted`
- `denied`
- `not_determined`
- `restricted`
- `unavailable`

## Commands

### `permissions check`

Runs preflight checks for all domains without hard-failing the command for normal missing-permission states.

```bash
quartz-ts permissions check
quartz-ts permissions check --json
```

### `permissions request`

Attempts request/prompt flows where macOS allows them.

```bash
quartz-ts permissions request
quartz-ts permissions request --json
```

### `permissions diagnose`

Builds full guidance for each permission domain including likely cause, checklist, exact System Settings path, and next commands.

```bash
quartz-ts permissions diagnose
quartz-ts permissions diagnose --json
```

## System Settings Navigation

- Accessibility:
  - `System Settings -> Privacy & Security -> Accessibility`
- Input Monitoring:
  - `System Settings -> Privacy & Security -> Input Monitoring`

## Library API

```ts
import { createPermissionsService } from "quartz-ts";

const permissions = createPermissionsService();

const check = permissions.check();
if (!check.aggregate.ready) {
  const diagnosis = permissions.diagnose();
  console.log(diagnosis.permissions["event-listen"]);
}
```

## Exit Code Policy

`permissions` subcommands return non-zero only for probe/internal failures.
Denied or missing permission states remain informational so scripts can decide how to branch.

## Prompt Limits and Recovery

macOS prompt behavior is OS-controlled and may not always show a dialog (for example, after prior denial or policy restriction).
When prompts cannot proceed, use:

1. `quartz-ts permissions diagnose`
2. manual System Settings toggles
3. rerun `quartz-ts permissions check`
