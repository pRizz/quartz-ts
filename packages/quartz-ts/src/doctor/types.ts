export type DoctorCheckStatus = "pass" | "fail";
export type DoctorSeverity = "error" | "warning";

export type DoctorCheckId =
  | "node-version"
  | "macos-version"
  | "xcode-clt"
  | "clang"
  | "macos-sdk"
  | "python3"
  | "accessibility-permission"
  | "input-monitoring-permission"
  | "interactive-session";

export interface DoctorCheck {
  id: DoctorCheckId;
  status: DoctorCheckStatus;
  summary: string;
  observed?: string;
  remediation: string[];
  details?: string;
}

export interface DoctorPolicyRule {
  severity: DoctorSeverity;
  title: string;
}

export interface ClassifiedDoctorCheck extends DoctorCheck {
  severity: DoctorSeverity;
  title: string;
  blocking: boolean;
}

export interface DoctorRunOptions {
  verbose?: boolean;
  json?: boolean;
}

export interface DoctorJsonSchema {
  schemaVersion: string;
  generatedAt: string;
  summary: DoctorRunResult["summary"];
  checks: Array<{
    id: DoctorCheckId;
    title: string;
    status: DoctorCheckStatus;
    severity: DoctorSeverity;
    blocking: boolean;
    summary: string;
    observed?: string;
    remediation: string[];
    details?: string;
  }>;
}

export interface DoctorRunResult {
  checks: ClassifiedDoctorCheck[];
  exitCode: number;
  summary: {
    total: number;
    passed: number;
    failed: number;
    warnings: number;
    blockingFailures: number;
  };
}
