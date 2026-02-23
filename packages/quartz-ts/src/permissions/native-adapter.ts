import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import type {
  NativePermissionProbeOutcome,
  NativePermissionsFailure,
  NativePermissionsResult,
  PermissionDomain,
  PermissionStatus,
} from "./types.js";

interface RunNativePermissionProbeOptions {
  request?: boolean;
  promptUser?: boolean;
}

const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const REPO_ROOT = path.resolve(PACKAGE_ROOT, "..", "..");
const NATIVE_DIR = path.join(REPO_ROOT, "native");
const NATIVE_PROBE_PATH = path.join(NATIVE_DIR, "build", "qz_permissions_probe");

const SKIP_HEADERS = new Set(["qz_permissions_probe"]);

function buildFailure(
  code: string,
  message: string,
  details: Record<string, unknown> = {},
  raw?: unknown,
): NativePermissionsFailure {
  return {
    code,
    message,
    details,
    raw,
  };
}

function parsePermissionDomain(value: string): PermissionDomain | null {
  if (value === "accessibility" || value === "event-listen" || value === "event-post") {
    return value;
  }

  return null;
}

function parsePermissionStatus(value: string): PermissionStatus | null {
  if (
    value === "granted" ||
    value === "denied" ||
    value === "not_determined" ||
    value === "restricted" ||
    value === "unavailable"
  ) {
    return value;
  }

  return null;
}

function parseBoolean(value: string): boolean | null {
  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return null;
}

function parseInteger(value: string): number | null {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) {
    return null;
  }

  return parsed;
}

function parseMainOutcomeLine(
  line: string,
): { ok: true; value: NativePermissionProbeOutcome } | { ok: false; failure: NativePermissionsFailure } {
  const tokenMap = new Map<string, string>();

  for (const token of line.split(/\s+/)) {
    const separator = token.indexOf("=");
    if (separator <= 0) {
      continue;
    }

    const key = token.slice(0, separator);
    const value = token.slice(separator + 1);
    tokenMap.set(key, value);
  }

  const permission = parsePermissionDomain(tokenMap.get("permission") ?? "");
  const status = parsePermissionStatus(tokenMap.get("status") ?? "");
  const requestAttempted = parseBoolean(tokenMap.get("request_attempted") ?? "");
  const promptAttempted = parseBoolean(tokenMap.get("prompt_attempted") ?? "");
  const nativeCode = parseInteger(tokenMap.get("native_code") ?? "");
  const errorCodeToken = tokenMap.get("error") ?? "none";

  if (
    permission === null ||
    status === null ||
    requestAttempted === null ||
    promptAttempted === null ||
    nativeCode === null
  ) {
    return {
      ok: false,
      failure: buildFailure(
        "INTERNAL.NATIVE_PROBE_PARSE_FAILED",
        "Native permissions probe output was malformed.",
        {
          line,
        },
      ),
    };
  }

  return {
    ok: true,
    value: {
      permission,
      status,
      requestAttempted,
      promptAttempted,
      nativeCode,
      errorCode: errorCodeToken === "none" ? undefined : errorCodeToken,
    },
  };
}

function parseProbeOutput(rawOutput: string): NativePermissionsResult {
  const command: NativePermissionsResult["command"] = "check";
  const outcomes: NativePermissionProbeOutcome[] = [];
  const lines = rawOutput.split(/\r?\n/);
  let current: NativePermissionProbeOutcome | null = null;

  const flushCurrent = (): void => {
    if (current !== null) {
      outcomes.push(current);
      current = null;
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed.length === 0 || SKIP_HEADERS.has(trimmed) || /^-+$/.test(trimmed)) {
      continue;
    }

    if (trimmed.startsWith("permission=")) {
      flushCurrent();
      const parsed = parseMainOutcomeLine(trimmed);
      if (!parsed.ok) {
        return {
          ok: false,
          command,
          failure: parsed.failure,
        };
      }

      current = parsed.value;
      continue;
    }

    if (current === null) {
      continue;
    }

    if (trimmed.startsWith("error_message=")) {
      current.errorMessage = trimmed.slice("error_message=".length);
      continue;
    }

    if (trimmed.startsWith("raw=")) {
      current.raw = trimmed.slice("raw=".length);
      continue;
    }
  }

  flushCurrent();

  if (outcomes.length === 0) {
    return {
      ok: false,
      command,
      failure: buildFailure(
        "INTERNAL.NATIVE_PROBE_PARSE_FAILED",
        "Native permissions probe produced no permission records.",
        {
          rawOutput,
        },
      ),
    };
  }

  return {
    ok: true,
    command,
    rawOutput,
    outcomes,
  };
}

function ensureNativeProbeBinary(): NativePermissionsFailure | null {
  if (existsSync(NATIVE_PROBE_PATH)) {
    return null;
  }

  const build = spawnSync("make", ["permissions-probe"], {
    cwd: NATIVE_DIR,
    encoding: "utf8",
  });

  if (build.status !== 0 || build.error) {
    return buildFailure(
      "INTERNAL.NATIVE_PROBE_BUILD_FAILED",
      "Failed to build native permissions probe.",
      {
        cwd: NATIVE_DIR,
        status: build.status,
      },
      {
        stdout: build.stdout,
        stderr: build.stderr,
        error: build.error?.message,
      },
    );
  }

  if (!existsSync(NATIVE_PROBE_PATH)) {
    return buildFailure(
      "INTERNAL.NATIVE_PROBE_NOT_FOUND",
      "Native permissions probe was not found after build.",
      {
        expectedPath: NATIVE_PROBE_PATH,
      },
    );
  }

  return null;
}

export function runNativePermissionProbe(
  options: RunNativePermissionProbeOptions = {},
): NativePermissionsResult {
  const command: NativePermissionsResult["command"] = options.request ? "request" : "check";

  if (process.platform !== "darwin") {
    return {
      ok: false,
      command,
      failure: buildFailure(
        "PLATFORM.UNSUPPORTED_OS",
        "Permission probes are only supported on macOS.",
        {
          platform: process.platform,
          expected: "darwin",
        },
      ),
    };
  }

  const ensureFailure = ensureNativeProbeBinary();
  if (ensureFailure) {
    return {
      ok: false,
      command,
      failure: ensureFailure,
    };
  }

  const args: string[] = [];
  if (command === "request") {
    args.push("--request");
  } else if (options.promptUser) {
    args.push("--prompt");
  }

  const execResult = spawnSync(NATIVE_PROBE_PATH, args, {
    cwd: NATIVE_DIR,
    encoding: "utf8",
  });

  if (execResult.status !== 0 || execResult.error) {
    return {
      ok: false,
      command,
      failure: buildFailure(
        "INTERNAL.NATIVE_PROBE_EXEC_FAILED",
        "Native permissions probe execution failed.",
        {
          args,
          status: execResult.status,
        },
        {
          stdout: execResult.stdout,
          stderr: execResult.stderr,
          error: execResult.error?.message,
        },
      ),
    };
  }

  const parsed = parseProbeOutput(execResult.stdout ?? "");
  if (!parsed.ok) {
    return {
      ok: false,
      command,
      failure: parsed.failure,
    };
  }

  return {
    ...parsed,
    command,
  };
}
