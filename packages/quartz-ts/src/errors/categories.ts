import type { QuartzTsErrorCode } from "./codes.js";

export type QuartzTsErrorCategory = "permission" | "platform" | "internal";

export function inferErrorCategory(code: QuartzTsErrorCode | string): QuartzTsErrorCategory {
  if (code.startsWith("PERMISSION.")) {
    return "permission";
  }

  if (code.startsWith("PLATFORM.")) {
    return "platform";
  }

  return "internal";
}
