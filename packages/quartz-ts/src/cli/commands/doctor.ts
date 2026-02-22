import type { DoctorRunOptions } from "../../doctor/types.js";
import { runDoctor } from "../../doctor/runner.js";

function formatRemediation(remediation: string[]): string {
  if (remediation.length === 0) {
    return "";
  }

  return remediation.map((step) => `  - ${step}`).join("\n");
}

export function runDoctorCommand(options: DoctorRunOptions = {}): number {
  const result = runDoctor(options);

  for (const check of result.checks) {
    const icon = check.status === "pass" ? "✓" : check.severity === "warning" ? "⚠" : "✗";
    // Verbose formatting is expanded in phase 01-03.
    console.log(`${icon} ${check.title}: ${check.summary}`);
    if (check.observed) {
      console.log(`    observed: ${check.observed}`);
    }
    if (options.verbose && check.details) {
      console.log(`    details: ${check.details}`);
    }
    if (check.status === "fail") {
      const remediation = formatRemediation(check.remediation);
      if (remediation) {
        console.log("    remediation:");
        console.log(remediation);
      }
    }
  }

  console.log(
    `doctor summary: ${result.summary.passed}/${result.summary.total} passing, ${result.summary.blockingFailures} blocking`,
  );

  return result.exitCode;
}
