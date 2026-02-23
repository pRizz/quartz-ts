#!/usr/bin/env node

import process from "node:process";

import { Command } from "commander";
import { runDoctorCommand } from "./commands/doctor.js";
import { registerPermissionsCommand } from "./commands/permissions.js";
import type { DoctorCliFlags, GlobalCliFlags } from "./flags.js";
import { resolveJsonMode } from "./flags.js";

function registerDoctorCommand(program: Command): void {
  program
    .command("doctor")
    .description("check macOS/runtime/toolchain prerequisites")
    .option("-v, --verbose", "show expanded diagnostics")
    .option("--json", "emit JSON output for scripting")
    .action((commandOptions: DoctorCliFlags, command: Command) => {
      const globalOptions = (command.parent?.opts() as GlobalCliFlags | undefined) ?? {};
      const json = resolveJsonMode({
        globalJson: globalOptions.json,
        commandJson: commandOptions.json,
      });

      process.exitCode = runDoctorCommand({
        verbose: Boolean(commandOptions.verbose),
        json,
      });
    });
}

export function createCli(): Command {
  const program = new Command();
  program
    .name("quartz-ts")
    .description("macOS Quartz/CoreGraphics automation toolkit")
    .helpOption("-h, --help", "display help information")
    .option("--json", "emit JSON output for commands that support it")
    .version("0.1.0");

  registerDoctorCommand(program);
  registerPermissionsCommand(program);

  return program;
}

function runCli(argv = process.argv): void {
  const program = createCli();
  if (argv.length <= 2) {
    program.outputHelp();
    return;
  }
  program.parse(argv);
}

runCli();
