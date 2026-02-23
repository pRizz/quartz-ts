import type {
  PermissionAggregate,
  PermissionDomain,
  PermissionDomainResult,
  PermissionStatus,
} from "./types.js";

export function isGrantedPermissionStatus(status: PermissionStatus): boolean {
  return status === "granted";
}

export function buildPermissionAggregate(
  permissionResults: PermissionDomainResult[],
): PermissionAggregate {
  const missing: PermissionDomain[] = [];
  let grantedCount = 0;
  let hasProbeFailures = false;

  for (const result of permissionResults) {
    if (isGrantedPermissionStatus(result.status) && !result.probeFailure) {
      grantedCount += 1;
    } else {
      missing.push(result.permission);
    }

    if (result.probeFailure) {
      hasProbeFailures = true;
    }
  }

  return {
    ready: missing.length === 0 && !hasProbeFailures,
    total: permissionResults.length,
    grantedCount,
    missing,
    hasProbeFailures,
  };
}
