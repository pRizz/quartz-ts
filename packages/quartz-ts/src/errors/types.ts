import type { QuartzTsErrorCategory } from "./categories.js";
import type { QuartzTsErrorCode } from "./codes.js";

export interface QuartzTsError {
  code: QuartzTsErrorCode | string;
  message: string;
  category: QuartzTsErrorCategory;
  details: Record<string, unknown>;
  remediation: string[];
  raw?: unknown;
}

export interface QuartzTsErrorReport {
  schemaVersion: string;
  generatedAt: string;
  error: QuartzTsError;
}

export interface CreateQuartzTsErrorInput {
  code: QuartzTsErrorCode | string;
  message: string;
  category: QuartzTsErrorCategory;
  details?: Record<string, unknown>;
  remediation?: string[];
  raw?: unknown;
}

export function createQuartzTsError(input: CreateQuartzTsErrorInput): QuartzTsError {
  return {
    code: input.code,
    message: input.message,
    category: input.category,
    details: input.details ?? {},
    remediation: input.remediation ?? [],
    raw: input.raw,
  };
}
