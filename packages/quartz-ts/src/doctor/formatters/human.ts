import type { ClassifiedDoctorCheck, DoctorRunResult } from "../types.js";
import { buildExpandedFixGuidance, findLikelyRootCause } from "../messages/remediation.js";

export interface HumanRenderOptions {
  verbose?: boolean;
}

function renderCheckLine(check: ClassifiedDoctorCheck): string {
  const icon = check.status === "pass" ? "✓" : check.severity === "warning" ? "⚠" : "✗";
  return `${icon} ${check.title}: ${check.summary}`;
}

function renderVerboseDetail(check: ClassifiedDoctorCheck): string[] {
  const lines: string[] = [];
  if (check.observed) {
    lines.push(`    observed: ${check.observed}`);
  }

  if (check.details) {
    lines.push(`    details: ${check.details}`);
  }

  return lines;
}

function renderFixSection(checks: ClassifiedDoctorCheck[], verbose: boolean): string[] {
  const failed = checks.filter((check) => check.status === "fail");
  if (failed.length === 0) {
    return ["Fix guidance: no action required."];
  }

  const lines = ["Fix guidance:"];
  for (const check of failed) {
    if (verbose) {
      lines.push(...buildExpandedFixGuidance(check).map((entry) => `  ${entry}`));
      continue;
    }

    lines.push(`  - ${check.title}: ${check.remediation[0] ?? "See verbose output for fix steps."}`);
  }

  lines.push("  - Run quartz-ts doctor --verbose for expanded diagnostics.");
  return lines;
}

export function renderHumanDoctorReport(
  result: DoctorRunResult,
  options: HumanRenderOptions = {},
): string {
  const verbose = Boolean(options.verbose);
  const lines: string[] = ["quartz-ts doctor", "", "Checks:"];

  for (const check of result.checks) {
    lines.push(`  ${renderCheckLine(check)}`);
    if (verbose) {
      lines.push(...renderVerboseDetail(check));
    }
  }

  lines.push("");
  lines.push(
    `Summary: ${result.summary.passed}/${result.summary.total} passing, ${result.summary.blockingFailures} blocking, ${result.summary.warnings} warning-level failures`,
  );
  lines.push(`Likely root cause: ${findLikelyRootCause(result.checks)}`);
  lines.push(...renderFixSection(result.checks, verbose));

  return lines.join("\n");
}
