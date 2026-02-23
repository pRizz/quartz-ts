# Permissions Troubleshooting

Use this guide when `permissions check` or runtime behavior indicates missing or blocked access.

## Quick Triage

Run these commands in order:

```bash
quartz-ts permissions check
quartz-ts permissions request
quartz-ts permissions diagnose
```

For automation pipelines:

```bash
quartz-ts permissions diagnose --json
```

## Common Scenarios

### 1) `not_determined`

Meaning:
- macOS has no final decision recorded for this domain.

Fix:
1. Run `quartz-ts permissions request`.
2. If no prompt appears, open the correct pane manually:
   - Accessibility: `System Settings -> Privacy & Security -> Accessibility`
   - Input Monitoring: `System Settings -> Privacy & Security -> Input Monitoring`
3. Toggle your terminal/app on.
4. Restart terminal/app.
5. Run `quartz-ts permissions check`.

### 2) `denied`

Meaning:
- Access was explicitly denied or disabled in System Settings.

Fix:
1. Open the corresponding pane in System Settings.
2. Enable your terminal/app.
3. Restart terminal/app.
4. Run `quartz-ts permissions diagnose` to confirm checklist completion.

### 3) `restricted`

Meaning:
- Device policy/profile/parental controls block the permission.

Fix:
1. Confirm MDM or parental control restrictions.
2. Work with an administrator.
3. Re-run `quartz-ts permissions diagnose` after policy changes.

### 4) `unavailable` or probe failure

Meaning:
- Runtime/API/tooling conditions prevented accurate probing.

Fix:
1. Run `quartz-ts doctor --verbose`.
2. Ensure macOS 15+ and Node 22+.
3. Ensure you are in an interactive GUI session.
4. Retry `quartz-ts permissions check`.

## Deep-Link Hints

`permissions diagnose` may include deep-link hints like:
- `x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility`
- `x-apple.systempreferences:com.apple.preference.security?Privacy_ListenEvent`

These hints are best-effort and may vary by macOS release.

## Validation Loop

After any fix:

1. `quartz-ts permissions check`
2. If not ready: `quartz-ts permissions diagnose`
3. Re-apply checklist items
4. Repeat until aggregate readiness is ready
