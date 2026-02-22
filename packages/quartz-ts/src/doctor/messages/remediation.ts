import type { ClassifiedDoctorCheck } from "../types.js";

function remediationBlock(lines: string[]): string {
  if (lines.length === 0) {
    return "";
  }

  return lines.map((line) => `      - ${line}`).join("\n");
}

export function findLikelyRootCause(checks: ClassifiedDoctorCheck[]): string {
  const blocking = checks.find((check) => check.blocking);
  if (blocking) {
    return `${blocking.title} failed and blocks native build readiness.`;
  }

  const warning = checks.find((check) => check.status === "fail" && check.severity === "warning");
  if (warning) {
    return `${warning.title} needs attention; this is non-blocking but may affect runtime behavior.`;
  }

  return "No blocking failures detected.";
}

export function buildExpandedFixGuidance(check: ClassifiedDoctorCheck): string[] {
  const heading = `${check.title}: ${check.summary}`;
  const observed = check.observed ? `Observed: ${check.observed}` : "Observed: (not reported)";
  const details = check.details ? `Details: ${check.details}` : "Details: (none)";
  const remediation = remediationBlock(check.remediation);

  const steps = [heading, observed, details, "Fix steps:"];
  if (remediation) {
    steps.push(remediation);
  } else {
    steps.push("      - No additional fix steps required.");
  }

  steps.push("      - Re-run: quartz-ts doctor --verbose");
  return steps;
}
