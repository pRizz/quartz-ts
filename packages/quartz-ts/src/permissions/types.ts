import type {
  NativePermissionStatus,
  PermissionDomain,
} from "../errors/map-native-permissions.js";
import type { QuartzTsError } from "../errors/types.js";

export type PermissionStatus = NativePermissionStatus;
export type { PermissionDomain };

export const PERMISSION_DOMAINS: readonly PermissionDomain[] = [
  "accessibility",
  "event-listen",
  "event-post",
] as const;

export type PermissionOperation = "check" | "request" | "diagnose";

export interface NativePermissionProbeOutcome {
  permission: PermissionDomain;
  status: PermissionStatus;
  requestAttempted: boolean;
  promptAttempted: boolean;
  nativeCode: number;
  errorCode?: string;
  errorMessage?: string;
  raw?: string;
}

export interface NativePermissionsFailure {
  code: string;
  message: string;
  details: Record<string, unknown>;
  raw?: unknown;
}

export type NativePermissionsResult =
  | {
      ok: true;
      command: "check" | "request";
      rawOutput: string;
      outcomes: NativePermissionProbeOutcome[];
    }
  | {
      ok: false;
      command: "check" | "request";
      failure: NativePermissionsFailure;
    };

export interface PermissionDomainResult {
  permission: PermissionDomain;
  status: PermissionStatus;
  requestAttempted: boolean;
  promptAttempted: boolean;
  ready: boolean;
  probeFailure: boolean;
  nativeCode: number;
  nativeErrorCode: string | null;
  diagnostic: QuartzTsError;
}

export interface PermissionAggregate {
  ready: boolean;
  total: number;
  grantedCount: number;
  missing: PermissionDomain[];
  hasProbeFailures: boolean;
}

export interface PermissionReport {
  schemaVersion: string;
  operation: PermissionOperation;
  generatedAt: string;
  permissions: Record<PermissionDomain, PermissionDomainResult>;
  aggregate: PermissionAggregate;
  errors: QuartzTsError[];
}

export interface PermissionCheckOptions {
  promptUser?: boolean;
}

export interface PermissionRequestOptions {
  promptUser?: boolean;
}

export interface PermissionDiagnoseOptions {
  promptUser?: boolean;
}

export interface PermissionsService {
  check(options?: PermissionCheckOptions): PermissionReport;
  request(options?: PermissionRequestOptions): PermissionReport;
  diagnose(options?: PermissionDiagnoseOptions): PermissionReport;
}
