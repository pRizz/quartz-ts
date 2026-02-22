#!/usr/bin/env node

const SKIP_POSTINSTALL_ENV = "QUARTZ_TS_SKIP_POSTINSTALL_DOCTOR";
const SKIP_NATIVE_ENV = "QUARTZ_TS_SKIP_NATIVE_CHECKS";

function isEnabled(value) {
  return value === "1" || value === "true";
}

const shouldSkip =
  isEnabled(process.env[SKIP_POSTINSTALL_ENV]) || isEnabled(process.env[SKIP_NATIVE_ENV]);

if (shouldSkip) {
  console.log(
    `[quartz-ts postinstall] bypass active via env (${SKIP_POSTINSTALL_ENV} or ${SKIP_NATIVE_ENV}); skipping checks.`,
  );
  process.exit(0);
}

async function runPostinstallDoctor() {
  try {
    const [{ runDoctor }, { renderDoctor }] = await Promise.all([
      import("../dist/doctor/runner.js"),
      import("../dist/doctor/formatters/index.js"),
    ]);

    const result = runDoctor({ verbose: false, json: false });
    const report = renderDoctor(result, { format: "human", verbose: false });

    console.log("[quartz-ts postinstall] prerequisite check summary");
    console.log(report);

    if (result.exitCode > 0) {
      console.warn(
        `[quartz-ts postinstall] not runnable until prerequisites are fixed (exitCode=${result.exitCode}).`,
      );
      console.warn("[quartz-ts postinstall] likely root cause is listed above.");
      console.warn("[quartz-ts postinstall] run: quartz-ts doctor --verbose");
      console.warn("[quartz-ts postinstall] docs: docs/troubleshooting/install.md");
    }
  } catch (error) {
    console.warn("[quartz-ts postinstall] unable to run doctor checks at install time.");
    console.warn("[quartz-ts postinstall] package may be not runnable until prerequisites are verified.");
    console.warn("[quartz-ts postinstall] run: quartz-ts doctor --verbose");
    console.warn(`[quartz-ts postinstall] details: ${String(error)}`);
  }
}

await runPostinstallDoctor();
process.exit(0);
