import type {
  ClassifiedDoctorCheck,
  DoctorJsonSchema,
  DoctorRunResult,
} from "../types.js";

function toJsonCheck(check: ClassifiedDoctorCheck): DoctorJsonSchema["checks"][number] {
  return {
    id: check.id,
    title: check.title,
    status: check.status,
    severity: check.severity,
    blocking: check.blocking,
    summary: check.summary,
    observed: check.observed,
    remediation: check.remediation,
    details: check.details,
  };
}

export function renderJsonDoctorReport(result: DoctorRunResult): string {
  const payload: DoctorJsonSchema = {
    schemaVersion: "1.0.0",
    generatedAt: new Date().toISOString(),
    summary: result.summary,
    checks: result.checks.map(toJsonCheck),
  };

  return JSON.stringify(payload, null, 2);
}
