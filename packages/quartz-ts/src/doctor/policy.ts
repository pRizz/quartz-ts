import type {
  ClassifiedDoctorCheck,
  DoctorCheck,
  DoctorCheckId,
  DoctorPolicyRule,
} from "./types.js";

const POLICY_RULES: Record<DoctorCheckId, DoctorPolicyRule> = {
  "node-version": {
    severity: "error",
    title: "Node.js version compatibility",
  },
  "macos-version": {
    severity: "error",
    title: "macOS version compatibility",
  },
  "xcode-clt": {
    severity: "error",
    title: "Xcode Command Line Tools",
  },
  clang: {
    severity: "error",
    title: "clang compiler availability",
  },
  "macos-sdk": {
    severity: "error",
    title: "macOS SDK visibility",
  },
  python3: {
    severity: "error",
    title: "Python availability for native build tooling",
  },
  "accessibility-permission": {
    severity: "warning",
    title: "Accessibility permission status",
  },
  "input-monitoring-permission": {
    severity: "warning",
    title: "Input Monitoring permission status",
  },
  "interactive-session": {
    severity: "warning",
    title: "Interactive GUI session availability",
  },
};

export function getDoctorPolicyRule(id: DoctorCheckId): DoctorPolicyRule {
  return POLICY_RULES[id];
}

export function classifyDoctorChecks(checks: DoctorCheck[]): ClassifiedDoctorCheck[] {
  return checks.map((check) => {
    const rule = getDoctorPolicyRule(check.id);
    const blocking = check.status === "fail" && rule.severity === "error";

    return {
      ...check,
      title: rule.title,
      severity: rule.severity,
      blocking,
    };
  });
}
