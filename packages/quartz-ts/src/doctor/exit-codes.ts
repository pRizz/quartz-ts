import type { DoctorRunResult } from "./types.js";

export const DOCTOR_EXIT = {
  OK: 0,
  BLOCKING_FAILURE: 1,
} as const;

export function resolveDoctorExitCode(result: DoctorRunResult): number {
  if (result.summary.blockingFailures > 0) {
    return DOCTOR_EXIT.BLOCKING_FAILURE;
  }

  return DOCTOR_EXIT.OK;
}
