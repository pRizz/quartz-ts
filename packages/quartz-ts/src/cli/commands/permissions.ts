import process from "node:process";

import { Command } from "commander";
import type { QuartzTsError } from "../../errors/types.js";
import { buildPermissionDiagnoseReport, type PermissionDiagnoseReport } from "../../permissions/diagnose.js";
import { buildPermissionRemediationGuide } from "../../permissions/messages/remediation.js";
import {
  createPermissionsService,
  permissionReportHasFatalErrors,
} from "../../permissions/service.js";
import {
  PERMISSION_DOMAINS,
  type PermissionDomain,
  type PermissionOperation,
  type PermissionReport,
} from "../../permissions/types.js";
import type { GlobalCliFlags } from "../flags.js";
import { resolveJsonMode } from "../flags.js";

interface PermissionCommandFlags {
  json?: boolean;
  raw?: boolean;
  prompt?: boolean;
}

interface PermissionGroupFlags {
  json?: boolean;
}

interface RenderPermissionsOptions {
  includeRaw?: boolean;
}

const PERMISSION_LABEL: Record<PermissionDomain, string> = {
  accessibility: "Accessibility",
  "event-listen": "Input Monitoring (event listen)",
  "event-post": "Input Posting (event post)",
};

function redactRawFromError(error: QuartzTsError, includeRaw: boolean): QuartzTsError {
  if (includeRaw) {
    return error;
  }

  const { raw: _raw, ...withoutRaw } = error;
  return withoutRaw;
}

function toSerializablePermissionReport(
  report: PermissionReport,
  options: RenderPermissionsOptions = {},
): PermissionReport {
  const includeRaw = Boolean(options.includeRaw);

  return {
    ...report,
    permissions: {
      accessibility: {
        ...report.permissions.accessibility,
        diagnostic: redactRawFromError(report.permissions.accessibility.diagnostic, includeRaw),
      },
      "event-listen": {
        ...report.permissions["event-listen"],
        diagnostic: redactRawFromError(report.permissions["event-listen"].diagnostic, includeRaw),
      },
      "event-post": {
        ...report.permissions["event-post"],
        diagnostic: redactRawFromError(report.permissions["event-post"].diagnostic, includeRaw),
      },
    },
    errors: report.errors.map((error) => redactRawFromError(error, includeRaw)),
  };
}

function renderPermissionReportJson(
  report: PermissionReport,
  options: RenderPermissionsOptions = {},
): string {
  return JSON.stringify(toSerializablePermissionReport(report, options), null, 2);
}

function renderPermissionReportHuman(
  report: PermissionReport,
  options: RenderPermissionsOptions = {},
): string {
  const includeRaw = Boolean(options.includeRaw);
  const lines: string[] = [
    `quartz-ts permissions ${report.operation}`,
    "",
    `Aggregate readiness: ${report.aggregate.ready ? "ready" : "not ready"}`,
    `Granted permissions: ${report.aggregate.grantedCount}/${report.aggregate.total}`,
    `Probe/internal failures: ${report.aggregate.hasProbeFailures ? "yes" : "no"}`,
    "",
    "Permissions:",
  ];

  for (const permission of PERMISSION_DOMAINS) {
    const result = report.permissions[permission];
    const guide = buildPermissionRemediationGuide(permission, result.status);

    lines.push(`  - ${PERMISSION_LABEL[permission]}: ${result.status}`);
    lines.push(`    code: ${result.diagnostic.code}`);
    lines.push(`    System Settings: ${guide.systemSettings.navigationPath}`);
    lines.push(
      `    request_attempted: ${result.requestAttempted ? "true" : "false"}; prompt_attempted: ${result.promptAttempted ? "true" : "false"}`,
    );

    if (guide.likely.length > 0) {
      lines.push("    likely causes:");
      for (const item of guide.likely) {
        lines.push(`      - ${item}`);
      }
    }

    if (result.diagnostic.remediation.length > 0) {
      lines.push("    remediation:");
      for (const step of result.diagnostic.remediation) {
        lines.push(`      - ${step}`);
      }
    }

    if (includeRaw && result.diagnostic.raw !== undefined) {
      lines.push(`    raw: ${JSON.stringify(result.diagnostic.raw)}`);
    }
  }

  if (!report.aggregate.ready) {
    lines.push("");
    lines.push("Next commands:");
    lines.push("  - quartz-ts permissions request");
    lines.push("  - quartz-ts permissions diagnose");
  }

  if (report.aggregate.hasProbeFailures) {
    lines.push("");
    lines.push("Probe failure detected. Run `quartz-ts doctor --verbose` and retry.");
  }

  return lines.join("\n");
}

function renderDiagnoseHuman(report: PermissionDiagnoseReport): string {
  const lines: string[] = [
    "quartz-ts permissions diagnose",
    "",
    `Summary: ${report.summary.message}`,
    `Aggregate readiness: ${report.aggregate.ready ? "ready" : "not ready"}`,
    `Granted permissions: ${report.aggregate.grantedCount}/${report.aggregate.total}`,
    `Probe/internal failures: ${report.aggregate.hasProbeFailures ? "yes" : "no"}`,
    "",
    "Diagnostics:",
  ];

  for (const permission of PERMISSION_DOMAINS) {
    const entry = report.permissions[permission];
    lines.push(`  - ${PERMISSION_LABEL[permission]}: ${entry.status}`);
    lines.push(`    code: ${entry.code}`);
    lines.push(`    System Settings: ${entry.systemSettings.navigationPath}`);

    if (entry.systemSettings.deepLinkHint) {
      lines.push(`    deep link hint: ${entry.systemSettings.deepLinkHint}`);
    }

    if (entry.likely.length > 0) {
      lines.push("    likely causes:");
      for (const cause of entry.likely) {
        lines.push(`      - ${cause}`);
      }
    }

    if (entry.checklist.length > 0) {
      lines.push("    checklist:");
      for (const item of entry.checklist) {
        lines.push(`      - ${item}`);
      }
    }

    if (entry.next.length > 0) {
      lines.push("    next commands:");
      for (const command of entry.next) {
        lines.push(`      - ${command}`);
      }
    }
  }

  if (report.summary.next.length > 0) {
    lines.push("");
    lines.push("Overall next commands:");
    for (const command of report.summary.next) {
      lines.push(`  - ${command}`);
    }
  }

  return lines.join("\n");
}

function renderDiagnoseJson(report: PermissionDiagnoseReport): string {
  return JSON.stringify(report, null, 2);
}

function resolvePermissionsJsonMode(options: PermissionCommandFlags, command: Command): boolean {
  const groupOptions = (command.parent?.opts() as PermissionGroupFlags | undefined) ?? {};
  const globalOptions = (command.parent?.parent?.opts() as GlobalCliFlags | undefined) ?? {};

  return resolveJsonMode({
    globalJson: globalOptions.json,
    commandJson: options.json ?? groupOptions.json,
  });
}

function runPermissionCommand(
  operation: PermissionOperation,
  options: PermissionCommandFlags,
  command: Command,
): void {
  const json = resolvePermissionsJsonMode(options, command);
  const includeRaw = Boolean(options.raw);
  const service = createPermissionsService();

  const report =
    operation === "request"
      ? service.request({ promptUser: options.prompt })
      : operation === "diagnose"
        ? service.diagnose({ promptUser: options.prompt })
        : service.check({ promptUser: options.prompt });

  const rendered =
    operation === "diagnose"
      ? json
        ? renderDiagnoseJson(buildPermissionDiagnoseReport(report))
        : renderDiagnoseHuman(buildPermissionDiagnoseReport(report))
      : json
        ? renderPermissionReportJson(report, { includeRaw })
        : renderPermissionReportHuman(report, { includeRaw });

  console.log(rendered);
  process.exitCode = permissionReportHasFatalErrors(report) ? 1 : 0;
}

export function registerPermissionsCommand(program: Command): void {
  const permissions = program
    .command("permissions")
    .description("check, request, and diagnose Quartz-related macOS permissions with verbose guidance")
    .option("--json", "emit JSON output for permissions subcommands");

  permissions
    .command("check")
    .description("preflight accessibility, event-listen, and event-post permissions")
    .option("--prompt", "allow prompt attempts where macOS permits")
    .option("--json", "emit JSON output")
    .option("--raw", "include raw native payloads in output")
    .action((options: PermissionCommandFlags, command: Command) => {
      runPermissionCommand("check", options, command);
    });

  permissions
    .command("request")
    .description("attempt permission requests where macOS supports prompting")
    .option("--no-prompt", "skip prompt attempts when not required")
    .option("--json", "emit JSON output")
    .option("--raw", "include raw native payloads in output")
    .action((options: PermissionCommandFlags, command: Command) => {
      runPermissionCommand("request", options, command);
    });

  permissions
    .command("diagnose")
    .description("render actionable permission diagnostics and next commands")
    .option("--prompt", "allow prompt attempts where macOS permits")
    .option("--json", "emit JSON output")
    .option("--raw", "include raw native payloads in output")
    .action((options: PermissionCommandFlags, command: Command) => {
      runPermissionCommand("diagnose", options, command);
    });
}
