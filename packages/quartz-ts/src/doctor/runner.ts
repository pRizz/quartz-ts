import { classifyDoctorChecks } from "./policy.js";
import { resolveDoctorExitCode } from "./exit-codes.js";
import { runRuntimeProbes } from "./probes/runtime.js";
import { runToolchainProbes } from "./probes/toolchain.js";
import type {
  ClassifiedDoctorCheck,
  DoctorRunOptions,
  DoctorRunResult,
} from "./types.js";

function summarizeChecks(checks: ClassifiedDoctorCheck[]): DoctorRunResult["summary"] {
  const passed = checks.filter((check) => check.status === "pass").length;
  const failed = checks.filter((check) => check.status === "fail").length;
  const warnings = checks.filter(
    (check) => check.status === "fail" && check.severity === "warning",
  ).length;
  const blockingFailures = checks.filter((check) => check.blocking).length;

  return {
    total: checks.length,
    passed,
    failed,
    warnings,
    blockingFailures,
  };
}

export function runDoctor(_options: DoctorRunOptions = {}): DoctorRunResult {
  const checks = classifyDoctorChecks([...runRuntimeProbes(), ...runToolchainProbes()]);
  const summary = summarizeChecks(checks);
  const provisional: DoctorRunResult = {
    checks,
    exitCode: 0,
    summary,
  };

  return {
    ...provisional,
    exitCode: resolveDoctorExitCode(provisional),
  };
}
