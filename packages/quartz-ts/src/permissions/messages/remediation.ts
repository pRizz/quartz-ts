import type { PermissionDomain, PermissionStatus } from "../types.js";
import {
  getSystemSettingsNavigation,
  type SystemSettingsNavigation,
} from "./system-settings.js";

export interface PermissionRemediationGuide {
  permission: PermissionDomain;
  status: PermissionStatus;
  likely: string[];
  checklist: string[];
  next: string[];
  systemSettings: SystemSettingsNavigation;
}

function statusLikely(permission: PermissionDomain, status: PermissionStatus): string[] {
  switch (status) {
    case "granted":
      return ["Permission is currently granted."];
    case "denied":
      return [
        "The permission prompt was denied or access was previously turned off.",
        `The app is missing manual approval for ${permission} in System Settings.`,
      ];
    case "not_determined":
      return [
        "macOS has not recorded a user decision for this permission yet.",
        "A request may be required before System Settings shows this entry.",
      ];
    case "restricted":
      return [
        "This permission appears restricted by device policy, profile, or parental controls.",
        "Local prompts cannot override restriction-managed states.",
      ];
    case "unavailable":
      return [
        "Permission API was unavailable in the current runtime session.",
        "This usually indicates unsupported OS/runtime conditions or a probe failure.",
      ];
    default:
      return ["Permission status requires manual review."];
  }
}

function statusChecklist(
  permission: PermissionDomain,
  status: PermissionStatus,
  navigation: SystemSettingsNavigation,
): string[] {
  if (status === "granted") {
    return [
      "No remediation required.",
      "Run `quartz-ts permissions check` to re-verify before automation runs.",
    ];
  }

  const base = [
    `Open ${navigation.navigationPath}.`,
    `Enable your tool (Terminal, iTerm, or app) for ${navigation.title}.`,
    "Quit and relaunch the tool after changing permission toggles.",
    "Run `quartz-ts permissions check` again to confirm final status.",
  ];

  if (status === "not_determined") {
    return [
      "Run `quartz-ts permissions request` to attempt macOS prompts first.",
      ...base,
    ];
  }

  if (status === "restricted") {
    return [
      "Review device management restrictions with an administrator.",
      ...base,
    ];
  }

  if (status === "unavailable") {
    return [
      "Run `quartz-ts doctor --verbose` to validate runtime/build prerequisites.",
      "Confirm the process is running in an interactive macOS GUI session.",
      ...base,
    ];
  }

  if (permission === "event-post") {
    return [
      ...base,
      "Also verify Input Monitoring when event posting remains blocked.",
    ];
  }

  return base;
}

function statusNext(status: PermissionStatus): string[] {
  if (status === "granted") {
    return ["quartz-ts permissions check"];
  }

  return [
    "quartz-ts permissions request",
    "quartz-ts permissions diagnose",
    "quartz-ts doctor --verbose",
  ];
}

export function buildPermissionRemediationGuide(
  permission: PermissionDomain,
  status: PermissionStatus,
): PermissionRemediationGuide {
  const systemSettings = getSystemSettingsNavigation(permission);

  return {
    permission,
    status,
    likely: statusLikely(permission, status),
    checklist: statusChecklist(permission, status, systemSettings),
    next: statusNext(status),
    systemSettings,
  };
}
