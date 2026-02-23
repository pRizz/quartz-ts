import type { PermissionDomain, PermissionReport, PermissionStatus } from "./types.js";
import { PERMISSION_DOMAINS } from "./types.js";
import { buildPermissionRemediationGuide } from "./messages/remediation.js";

export interface PermissionDiagnoseEntry {
  permission: PermissionDomain;
  status: PermissionStatus;
  ready: boolean;
  probeFailure: boolean;
  code: string;
  likely: string[];
  checklist: string[];
  next: string[];
  systemSettings: {
    title: string;
    navigationPath: string;
    deepLinkHint?: string;
    notes: string[];
  };
}

export interface PermissionDiagnoseSummary {
  ready: boolean;
  message: string;
  next: string[];
}

export interface PermissionDiagnoseReport {
  schemaVersion: string;
  generatedAt: string;
  aggregate: PermissionReport["aggregate"];
  permissions: Record<PermissionDomain, PermissionDiagnoseEntry>;
  summary: PermissionDiagnoseSummary;
}

function buildSummary(report: PermissionReport, entries: PermissionDiagnoseEntry[]): PermissionDiagnoseSummary {
  if (report.aggregate.ready) {
    return {
      ready: true,
      message: "All required permissions are granted.",
      next: ["quartz-ts permissions check"],
    };
  }

  const next = new Set<string>();
  for (const entry of entries) {
    for (const command of entry.next) {
      next.add(command);
    }
  }

  const message = report.aggregate.hasProbeFailures
    ? "Permission probe failures detected. Review checklist and rerun diagnostics."
    : "One or more permissions need manual action in System Settings.";

  return {
    ready: false,
    message,
    next: Array.from(next),
  };
}

export function buildPermissionDiagnoseReport(report: PermissionReport): PermissionDiagnoseReport {
  const entries = new Map<PermissionDomain, PermissionDiagnoseEntry>();

  for (const permission of PERMISSION_DOMAINS) {
    const permissionResult = report.permissions[permission];
    const remediation = buildPermissionRemediationGuide(permission, permissionResult.status);

    entries.set(permission, {
      permission,
      status: permissionResult.status,
      ready: permissionResult.ready,
      probeFailure: permissionResult.probeFailure,
      code: permissionResult.diagnostic.code,
      likely: remediation.likely,
      checklist: remediation.checklist,
      next: remediation.next,
      systemSettings: {
        title: remediation.systemSettings.title,
        navigationPath: remediation.systemSettings.navigationPath,
        deepLinkHint: remediation.systemSettings.deepLinkHint,
        notes: remediation.systemSettings.notes,
      },
    });
  }

  const entryList = PERMISSION_DOMAINS.map((permission) => entries.get(permission)).filter(
    (entry): entry is PermissionDiagnoseEntry => entry !== undefined,
  );
  const entryFor = (permission: PermissionDomain): PermissionDiagnoseEntry => {
    const existing = entries.get(permission);
    if (existing) {
      return existing;
    }

    const permissionResult = report.permissions[permission];
    const remediation = buildPermissionRemediationGuide(permission, permissionResult.status);
    return {
      permission,
      status: permissionResult.status,
      ready: permissionResult.ready,
      probeFailure: permissionResult.probeFailure,
      code: permissionResult.diagnostic.code,
      likely: remediation.likely,
      checklist: remediation.checklist,
      next: remediation.next,
      systemSettings: {
        title: remediation.systemSettings.title,
        navigationPath: remediation.systemSettings.navigationPath,
        deepLinkHint: remediation.systemSettings.deepLinkHint,
        notes: remediation.systemSettings.notes,
      },
    };
  };

  return {
    schemaVersion: "1.0.0",
    generatedAt: new Date().toISOString(),
    aggregate: report.aggregate,
    permissions: {
      accessibility: entryFor("accessibility"),
      "event-listen": entryFor("event-listen"),
      "event-post": entryFor("event-post"),
    },
    summary: buildSummary(report, entryList),
  };
}
