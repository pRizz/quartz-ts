import type { DoctorRunResult } from "../types.js";
import { renderHumanDoctorReport } from "./human.js";
import { renderJsonDoctorReport } from "./json.js";

export type DoctorRenderFormat = "human" | "json";

export interface RenderDoctorOptions {
  format?: DoctorRenderFormat;
  verbose?: boolean;
}

export function renderDoctor(result: DoctorRunResult, options: RenderDoctorOptions = {}): string {
  const format = options.format ?? "human";

  if (format === "json") {
    return renderJsonDoctorReport(result);
  }

  return renderHumanDoctorReport(result, { verbose: options.verbose });
}
