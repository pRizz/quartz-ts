import { inferErrorCategory } from "./categories.js";
import { ERROR_CODE } from "./codes.js";
import { createQuartzTsError, type QuartzTsError } from "./types.js";

export function createUnknownNativeFailure(
  raw: unknown,
  details: Record<string, unknown> = {},
): QuartzTsError {
  return createQuartzTsError({
    code: ERROR_CODE.UNKNOWN_NATIVE_FAILURE,
    message: "Unknown native permission failure",
    category: inferErrorCategory(ERROR_CODE.UNKNOWN_NATIVE_FAILURE),
    details,
    remediation: [
      "Re-run the command with --json to inspect raw payload details.",
      "Verify permission APIs are available for your macOS/runtime context.",
      "File an issue with the raw payload if the failure is reproducible.",
    ],
    raw,
  });
}

export function createMappingFailure(
  code: string,
  raw: unknown,
  details: Record<string, unknown> = {},
): QuartzTsError {
  return createQuartzTsError({
    code,
    message: "Permission mapping failure",
    category: "internal",
    details,
    remediation: [
      "Check native bridge output shape and mapping tables.",
      "Ensure native permission status enums are in sync with TypeScript mappings.",
    ],
    raw,
  });
}
