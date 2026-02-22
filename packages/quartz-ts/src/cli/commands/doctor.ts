import type { DoctorRunOptions } from "../../doctor/types.js";
import { resolveDoctorExitCode } from "../../doctor/exit-codes.js";
import { renderDoctor } from "../../doctor/formatters/index.js";
import { runDoctor } from "../../doctor/runner.js";

export function runDoctorCommand(options: DoctorRunOptions = {}): number {
  const result = runDoctor(options);
  const format = options.json ? "json" : "human";
  const rendered = renderDoctor(result, {
    format,
    verbose: options.verbose,
  });

  console.log(rendered);
  return resolveDoctorExitCode(result);
}
