import type { PermissionDomain } from "../types.js";

export interface SystemSettingsNavigation {
  permission: PermissionDomain;
  title: string;
  navigationPath: string;
  deepLinkHint?: string;
  notes: string[];
}

const SYSTEM_SETTINGS_NAVIGATION: Record<PermissionDomain, SystemSettingsNavigation> = {
  accessibility: {
    permission: "accessibility",
    title: "Accessibility",
    navigationPath: "System Settings -> Privacy & Security -> Accessibility",
    deepLinkHint: "x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility",
    notes: [
      "Enable your terminal or app under Accessibility.",
      "Relaunch the process after toggling access to ensure TCC changes are picked up.",
    ],
  },
  "event-listen": {
    permission: "event-listen",
    title: "Input Monitoring",
    navigationPath: "System Settings -> Privacy & Security -> Input Monitoring",
    deepLinkHint: "x-apple.systempreferences:com.apple.preference.security?Privacy_ListenEvent",
    notes: [
      "Enable your terminal or app under Input Monitoring.",
      "Input Monitoring approval may require quit/reopen before events are delivered.",
    ],
  },
  "event-post": {
    permission: "event-post",
    title: "Accessibility",
    navigationPath: "System Settings -> Privacy & Security -> Accessibility",
    deepLinkHint: "x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility",
    notes: [
      "Event posting is controlled by Accessibility trust for most CLI/tooling contexts.",
      "If posting still fails, confirm both Accessibility and Input Monitoring are enabled.",
    ],
  },
};

export function getSystemSettingsNavigation(permission: PermissionDomain): SystemSettingsNavigation {
  return SYSTEM_SETTINGS_NAVIGATION[permission];
}

export function getSystemSettingsSummary(permission: PermissionDomain): string {
  const navigation = getSystemSettingsNavigation(permission);
  return `${navigation.title}: ${navigation.navigationPath}`;
}
