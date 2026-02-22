import { spawnSync } from "node:child_process";

import type { DoctorCheck, DoctorCheckId } from "../types.js";

interface CommandProbeSpec {
  id: DoctorCheckId;
  command: string;
  args: string[];
  summary: string;
  remediation: string[];
}

function runCommandProbe(spec: CommandProbeSpec): DoctorCheck {
  const result = spawnSync(spec.command, spec.args, {
    encoding: "utf8",
  });

  const observed = [result.stdout?.trim(), result.stderr?.trim()]
    .filter(Boolean)
    .join(" | ");

  if (result.status === 0) {
    return {
      id: spec.id,
      status: "pass",
      summary: spec.summary,
      observed,
      remediation: [],
      details: `${spec.command} ${spec.args.join(" ")}`,
    };
  }

  return {
    id: spec.id,
    status: "fail",
    summary: `${spec.summary} check failed`,
    observed,
    remediation: spec.remediation,
    details: `${spec.command} ${spec.args.join(" ")} exited ${result.status ?? "unknown"}`,
  };
}

export function runToolchainProbes(): DoctorCheck[] {
  return [
    runCommandProbe({
      id: "xcode-clt",
      command: "xcode-select",
      args: ["-p"],
      summary: "Xcode Command Line Tools detected",
      remediation: [
        "Install Xcode Command Line Tools: xcode-select --install",
        "Re-run: quartz-ts doctor --verbose",
      ],
    }),
    runCommandProbe({
      id: "clang",
      command: "clang",
      args: ["--version"],
      summary: "clang compiler detected",
      remediation: [
        "Install Xcode Command Line Tools to provide clang.",
        "Re-run: quartz-ts doctor --verbose",
      ],
    }),
    runCommandProbe({
      id: "macos-sdk",
      command: "xcrun",
      args: ["--sdk", "macosx", "--show-sdk-path"],
      summary: "macOS SDK detected via xcrun",
      remediation: [
        "Ensure Xcode Command Line Tools are installed and active.",
        "Try: sudo xcode-select --switch /Applications/Xcode.app/Contents/Developer",
        "Re-run: quartz-ts doctor --verbose",
      ],
    }),
    runCommandProbe({
      id: "python3",
      command: "python3",
      args: ["--version"],
      summary: "Python 3 detected",
      remediation: [
        "Install Python 3 and ensure it is available on PATH.",
        "Re-run: quartz-ts doctor --verbose",
      ],
    }),
  ];
}
