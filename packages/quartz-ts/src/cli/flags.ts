export const QUARTZ_TS_SKIP_POSTINSTALL_DOCTOR_ENV = "QUARTZ_TS_SKIP_POSTINSTALL_DOCTOR";
export const QUARTZ_TS_SKIP_NATIVE_CHECKS_ENV = "QUARTZ_TS_SKIP_NATIVE_CHECKS";

export interface GlobalCliFlags {
  json?: boolean;
}

export interface DoctorCliFlags {
  verbose?: boolean;
  json?: boolean;
}

interface JsonModeInput {
  globalJson?: boolean;
  commandJson?: boolean;
}

export function resolveJsonMode(input: JsonModeInput): boolean {
  if (typeof input.commandJson === "boolean") {
    return input.commandJson;
  }

  if (typeof input.globalJson === "boolean") {
    return input.globalJson;
  }

  return false;
}

export function isBypassEnabled(value: string | undefined): boolean {
  return value === "1" || value === "true";
}
