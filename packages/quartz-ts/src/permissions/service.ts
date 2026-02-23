import { ERROR_CODE } from "../errors/codes.js";
import { createMappingFailure } from "../errors/fallback.js";
import {
  mapNativePermissionOutcome,
  type NativePermissionOutcome,
  type PermissionDomain,
} from "../errors/map-native-permissions.js";
import type { QuartzTsError } from "../errors/types.js";
import { buildPermissionAggregate, isGrantedPermissionStatus } from "./aggregate.js";
import { runNativePermissionProbe } from "./native-adapter.js";
import {
  PERMISSION_DOMAINS,
  type PermissionCheckOptions,
  type PermissionDiagnoseOptions,
  type PermissionDomainResult,
  type PermissionOperation,
  type PermissionReport,
  type PermissionRequestOptions,
  type PermissionsService,
} from "./types.js";

function isNativeProbeFailure(outcome: NativePermissionOutcome): boolean {
  return outcome.nativeCode !== 0 || Boolean(outcome.errorCode);
}

function toDomainResult(outcome: NativePermissionOutcome): PermissionDomainResult {
  const diagnostic = mapNativePermissionOutcome(outcome);
  const probeFailure = isNativeProbeFailure(outcome);

  return {
    permission: outcome.permission,
    status: outcome.status,
    requestAttempted: outcome.requestAttempted,
    promptAttempted: outcome.promptAttempted,
    ready: isGrantedPermissionStatus(outcome.status) && !probeFailure,
    probeFailure,
    nativeCode: outcome.nativeCode,
    nativeErrorCode: outcome.errorCode ?? null,
    diagnostic,
  };
}

function createProbeFailureResult(
  permission: PermissionDomain,
  operation: PermissionOperation,
  failure: {
    code: string;
    message: string;
    details: Record<string, unknown>;
    raw?: unknown;
  },
): PermissionDomainResult {
  const outcome: NativePermissionOutcome = {
    permission,
    status: "unavailable",
    requestAttempted: operation === "request",
    promptAttempted: operation === "request",
    nativeCode: -1,
    errorCode: failure.code,
    errorMessage: failure.message,
    raw: {
      details: failure.details,
      raw: failure.raw,
    },
  };

  return toDomainResult(outcome);
}

function createMissingDomainResult(permission: PermissionDomain): PermissionDomainResult {
  const diagnostic = createMappingFailure(
    ERROR_CODE.INTERNAL_MAPPING_FAILURE,
    {
      permission,
    },
    {
      permission,
      reason: "Native probe response omitted expected permission domain.",
    },
  );

  return {
    permission,
    status: "unavailable",
    requestAttempted: false,
    promptAttempted: false,
    ready: false,
    probeFailure: true,
    nativeCode: -1,
    nativeErrorCode: ERROR_CODE.INTERNAL_MAPPING_FAILURE,
    diagnostic,
  };
}

function orderResultsByDomain(
  results: PermissionDomainResult[],
): Record<PermissionDomain, PermissionDomainResult> {
  const resultMap = new Map<PermissionDomain, PermissionDomainResult>();
  for (const result of results) {
    resultMap.set(result.permission, result);
  }

  return {
    accessibility: resultMap.get("accessibility") ?? createMissingDomainResult("accessibility"),
    "event-listen": resultMap.get("event-listen") ?? createMissingDomainResult("event-listen"),
    "event-post": resultMap.get("event-post") ?? createMissingDomainResult("event-post"),
  };
}

function collectPermissionErrors(results: PermissionDomainResult[]): QuartzTsError[] {
  return results.filter((result) => result.probeFailure).map((result) => result.diagnostic);
}

function runPermissionOperation(
  operation: PermissionOperation,
  options: { promptUser?: boolean } = {},
): PermissionReport {
  const nativeResult = runNativePermissionProbe({
    request: operation === "request",
    promptUser: options.promptUser,
  });

  const permissionResults: PermissionDomainResult[] = [];

  if (!nativeResult.ok) {
    for (const permission of PERMISSION_DOMAINS) {
      permissionResults.push(createProbeFailureResult(permission, operation, nativeResult.failure));
    }
  } else {
    const byDomain = new Map<PermissionDomain, NativePermissionOutcome>();
    for (const outcome of nativeResult.outcomes) {
      byDomain.set(outcome.permission, outcome);
    }

    for (const permission of PERMISSION_DOMAINS) {
      const outcome = byDomain.get(permission);
      if (!outcome) {
        permissionResults.push(createMissingDomainResult(permission));
        continue;
      }

      permissionResults.push(toDomainResult(outcome));
    }
  }

  const aggregate = buildPermissionAggregate(permissionResults);
  const permissions = orderResultsByDomain(permissionResults);

  return {
    schemaVersion: "1.0.0",
    operation,
    generatedAt: new Date().toISOString(),
    permissions,
    aggregate,
    errors: collectPermissionErrors(permissionResults),
  };
}

export function permissionReportHasFatalErrors(report: PermissionReport): boolean {
  return report.aggregate.hasProbeFailures;
}

export function createPermissionsService(): PermissionsService {
  return {
    check(options: PermissionCheckOptions = {}) {
      return runPermissionOperation("check", options);
    },

    request(options: PermissionRequestOptions = {}) {
      return runPermissionOperation("request", {
        promptUser: options.promptUser,
      });
    },

    diagnose(options: PermissionDiagnoseOptions = {}) {
      return runPermissionOperation("diagnose", {
        promptUser: options.promptUser,
      });
    },
  };
}
