import { classifyDoctorChecks } from "./policy.js";
import { runRuntimeProbes } from "./probes/runtime.js";
import { runToolchainProbes } from "./probes/toolchain.js";
import type { DoctorRunOptions, DoctorRunResult } from "./types.js";

export function runDoctor(_options: DoctorRunOptions = {}): DoctorRunResult {
  const checks = classifyDoctorChecks([...runRuntimeProbes(), ...runToolchainProbes()]);

  const passed = checks.filter((check) => check.status === "pass").length;
  const failed = checks.filter((check) => check.status === "fail").length;
  const warnings = checks.filter(
    (check) => check.status === "fail" && check.severity === "warning",
  ).length;
  const blockingFailures = checks.filter((check) => check.blocking).length;

  return {
    checks,
    exitCode: blockingFailures > 0 ? 1 : 0,
    summary: {
      total: checks.length,
      passed,
      failed,
      warnings,
      blockingFailures,
    },
  };
}
