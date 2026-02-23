import { inferErrorCategory } from "./categories.js";
import { ERROR_CODE, type QuartzTsErrorCode } from "./codes.js";
import { createUnknownNativeFailure } from "./fallback.js";
import { createQuartzTsError, type QuartzTsError } from "./types.js";

export type PermissionDomain = "accessibility" | "event-listen" | "event-post";

export type NativePermissionStatus =
  | "granted"
  | "denied"
  | "not_determined"
  | "restricted"
  | "unavailable";

export interface NativePermissionOutcome {
  permission: PermissionDomain;
  status: NativePermissionStatus;
  requestAttempted: boolean;
  promptAttempted: boolean;
  nativeCode: number;
  errorCode?: string;
  errorMessage?: string;
  raw?: unknown;
}

function normalizePermissionLabel(permission: PermissionDomain): string {
  if (permission === "event-listen") {
    return "event listen";
  }

  if (permission === "event-post") {
    return "event post";
  }

  return permission;
}

function resolveStatusCode(
  permission: PermissionDomain,
  status: NativePermissionStatus,
): QuartzTsErrorCode {
  if (permission === "accessibility") {
    switch (status) {
      case "granted":
        return ERROR_CODE.PERMISSION_ACCESSIBILITY_GRANTED;
      case "denied":
        return ERROR_CODE.PERMISSION_ACCESSIBILITY_DENIED;
      case "not_determined":
        return ERROR_CODE.PERMISSION_ACCESSIBILITY_NOT_DETERMINED;
      case "restricted":
        return ERROR_CODE.PERMISSION_ACCESSIBILITY_RESTRICTED;
      case "unavailable":
        return ERROR_CODE.PERMISSION_ACCESSIBILITY_UNAVAILABLE;
      default:
        return ERROR_CODE.UNKNOWN_NATIVE_FAILURE;
    }
  }

  if (permission === "event-listen") {
    switch (status) {
      case "granted":
        return ERROR_CODE.PERMISSION_EVENT_LISTEN_GRANTED;
      case "denied":
        return ERROR_CODE.PERMISSION_EVENT_LISTEN_DENIED;
      case "not_determined":
        return ERROR_CODE.PERMISSION_EVENT_LISTEN_NOT_DETERMINED;
      case "restricted":
        return ERROR_CODE.PERMISSION_EVENT_LISTEN_RESTRICTED;
      case "unavailable":
        return ERROR_CODE.PERMISSION_EVENT_LISTEN_UNAVAILABLE;
      default:
        return ERROR_CODE.UNKNOWN_NATIVE_FAILURE;
    }
  }

  switch (status) {
    case "granted":
      return ERROR_CODE.PERMISSION_EVENT_POST_GRANTED;
    case "denied":
      return ERROR_CODE.PERMISSION_EVENT_POST_DENIED;
    case "not_determined":
      return ERROR_CODE.PERMISSION_EVENT_POST_NOT_DETERMINED;
    case "restricted":
      return ERROR_CODE.PERMISSION_EVENT_POST_RESTRICTED;
    case "unavailable":
      return ERROR_CODE.PERMISSION_EVENT_POST_UNAVAILABLE;
    default:
      return ERROR_CODE.UNKNOWN_NATIVE_FAILURE;
  }
}

function probeFailureCode(permission: PermissionDomain): QuartzTsErrorCode {
  if (permission === "accessibility") {
    return ERROR_CODE.PERMISSION_ACCESSIBILITY_PROBE_FAILED;
  }

  if (permission === "event-listen") {
    return ERROR_CODE.PERMISSION_EVENT_LISTEN_PROBE_FAILED;
  }

  return ERROR_CODE.PERMISSION_EVENT_POST_PROBE_FAILED;
}

function defaultRemediation(status: NativePermissionStatus): string[] {
  if (status === "granted") {
    return [];
  }

  if (status === "not_determined") {
    return [
      "Run permissions request flow to trigger the OS prompt where possible.",
      "If no prompt appears, open System Settings and grant access manually.",
    ];
  }

  if (status === "restricted") {
    return [
      "Permission appears restricted by policy/profile.",
      "Review device management or parental controls configuration.",
    ];
  }

  if (status === "unavailable") {
    return [
      "Permission API is unavailable in the current runtime/OS context.",
      "Confirm you are running on supported macOS and in an interactive user session.",
    ];
  }

  return [
    "Grant permission in System Settings and retry.",
    "Run diagnose output to review exact navigation steps.",
  ];
}

export function mapNativePermissionOutcome(outcome: NativePermissionOutcome): QuartzTsError {
  if (outcome.nativeCode !== 0 || outcome.errorCode) {
    const code = probeFailureCode(outcome.permission);
    return createQuartzTsError({
      code,
      message: outcome.errorMessage ?? "Permission probe failed",
      category: inferErrorCategory(code),
      details: {
        permission: outcome.permission,
        status: outcome.status,
        nativeCode: outcome.nativeCode,
        errorCode: outcome.errorCode ?? null,
        requestAttempted: outcome.requestAttempted,
        promptAttempted: outcome.promptAttempted,
      },
      remediation: [
        "Retry permission check/request and inspect diagnostics.",
        "Validate native bridge and permission APIs are available.",
      ],
      raw: outcome.raw,
    });
  }

  const code = resolveStatusCode(outcome.permission, outcome.status);
  if (code === ERROR_CODE.UNKNOWN_NATIVE_FAILURE) {
    return createUnknownNativeFailure(outcome.raw, {
      permission: outcome.permission,
      status: outcome.status,
      requestAttempted: outcome.requestAttempted,
      promptAttempted: outcome.promptAttempted,
      nativeCode: outcome.nativeCode,
    });
  }

  return createQuartzTsError({
    code,
    message: `${normalizePermissionLabel(outcome.permission)} permission is ${outcome.status}`,
    category: inferErrorCategory(code),
    details: {
      permission: outcome.permission,
      status: outcome.status,
      requestAttempted: outcome.requestAttempted,
      promptAttempted: outcome.promptAttempted,
    },
    remediation: defaultRemediation(outcome.status),
    raw: outcome.raw,
  });
}
