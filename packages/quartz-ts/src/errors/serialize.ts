import type { QuartzTsError, QuartzTsErrorReport } from "./types.js";

export interface SerializeQuartzTsErrorOptions {
  includeRaw?: boolean;
}

export function toSerializableQuartzTsError(
  error: QuartzTsError,
  options: SerializeQuartzTsErrorOptions = {},
): QuartzTsError {
  if (options.includeRaw) {
    return error;
  }

  const { raw: _raw, ...withoutRaw } = error;
  return withoutRaw;
}

export function toQuartzTsErrorReport(
  error: QuartzTsError,
  options: SerializeQuartzTsErrorOptions = {},
): QuartzTsErrorReport {
  return {
    schemaVersion: "1.0.0",
    generatedAt: new Date().toISOString(),
    error: toSerializableQuartzTsError(error, options),
  };
}

export function renderQuartzTsErrorJson(
  error: QuartzTsError,
  options: SerializeQuartzTsErrorOptions = {},
): string {
  return JSON.stringify(toQuartzTsErrorReport(error, options), null, 2);
}

export function renderQuartzTsErrorHuman(error: QuartzTsError): string {
  const lines: string[] = [
    `${error.code}: ${error.message}`,
    `category: ${error.category}`,
  ];

  if (Object.keys(error.details).length > 0) {
    lines.push(`details: ${JSON.stringify(error.details)}`);
  }

  if (error.remediation.length > 0) {
    lines.push("remediation:");
    lines.push(...error.remediation.map((step) => `  - ${step}`));
  }

  if (error.raw !== undefined) {
    lines.push(`raw: ${JSON.stringify(error.raw)}`);
  }

  return lines.join("\n");
}
