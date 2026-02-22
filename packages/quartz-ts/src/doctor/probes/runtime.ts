import { execFileSync } from "node:child_process";
import process from "node:process";

import type { DoctorCheck } from "../types.js";

const MIN_NODE_MAJOR = 22;
const MIN_MACOS_MAJOR = 15;

function parseNodeMajor(version: string): number | null {
  const match = /^v(\d+)\./.exec(version);
  if (!match) {
    return null;
  }

  return Number(match[1]);
}

function parseMacOSMajor(version: string): number | null {
  const match = /^(\d+)\./.exec(version.trim());
  if (!match) {
    return null;
  }

  return Number(match[1]);
}

function getMacOSVersion(): string {
  return execFileSync("sw_vers", ["-productVersion"], {
    encoding: "utf8",
  }).trim();
}

function checkNodeVersion(): DoctorCheck {
  const major = parseNodeMajor(process.version);
  const observed = process.version;

  if (!major || major < MIN_NODE_MAJOR) {
    return {
      id: "node-version",
      status: "fail",
      summary: `Node.js ${MIN_NODE_MAJOR}+ is required`,
      observed,
      remediation: [
        "Install Node.js 22 or newer.",
        "Re-run: quartz-ts doctor --verbose",
      ],
      details: `Detected ${observed}.`,
    };
  }

  return {
    id: "node-version",
    status: "pass",
    summary: "Node.js version is supported",
    observed,
    remediation: [],
    details: `Detected ${observed}.`,
  };
}

function checkMacOSVersion(): DoctorCheck {
  if (process.platform !== "darwin") {
    return {
      id: "macos-version",
      status: "fail",
      summary: "quartz-ts only supports macOS",
      observed: process.platform,
      remediation: [
        "Run quartz-ts only on macOS 15 or newer.",
        "Re-run: quartz-ts doctor --verbose",
      ],
      details: "This environment is not macOS.",
    };
  }

  try {
    const version = getMacOSVersion();
    const major = parseMacOSMajor(version);
    if (!major || major < MIN_MACOS_MAJOR) {
      return {
        id: "macos-version",
        status: "fail",
        summary: `macOS ${MIN_MACOS_MAJOR}+ is required`,
        observed: version,
        remediation: [
          `Upgrade macOS to ${MIN_MACOS_MAJOR} or newer.`,
          "Re-run: quartz-ts doctor --verbose",
        ],
        details: `Detected macOS ${version}.`,
      };
    }

    return {
      id: "macos-version",
      status: "pass",
      summary: "macOS version is supported",
      observed: version,
      remediation: [],
      details: `Detected macOS ${version}.`,
    };
  } catch (error) {
    return {
      id: "macos-version",
      status: "fail",
      summary: "Unable to determine macOS version",
      remediation: [
        "Ensure sw_vers is available in your shell environment.",
        "Re-run: quartz-ts doctor --verbose",
      ],
      details: String(error),
    };
  }
}

function checkInteractiveSession(): DoctorCheck {
  const isCi = process.env.CI === "true" || process.env.GITHUB_ACTIONS === "true";
  const hasTTY = Boolean(process.stdout.isTTY);

  if (isCi || !hasTTY) {
    return {
      id: "interactive-session",
      status: "fail",
      summary: "Interactive GUI session not detected",
      observed: `CI=${isCi} TTY=${hasTTY}`,
      remediation: [
        "This is warning-level for CI/non-interactive environments.",
        "Run UI/permission-sensitive commands in a logged-in macOS user session.",
      ],
      details: "Some runtime permission flows may require an interactive macOS session.",
    };
  }

  return {
    id: "interactive-session",
    status: "pass",
    summary: "Interactive session detected",
    observed: `CI=${isCi} TTY=${hasTTY}`,
    remediation: [],
    details: "Interactive runtime checks are available.",
  };
}

export function runRuntimeProbes(): DoctorCheck[] {
  return [checkNodeVersion(), checkMacOSVersion(), checkInteractiveSession()];
}
