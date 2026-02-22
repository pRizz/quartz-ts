#!/usr/bin/env node

import { Command } from "commander";

export function createCli(): Command {
  const program = new Command();
  program
    .name("quartz-ts")
    .description("macOS Quartz/CoreGraphics automation toolkit")
    .helpOption("-h, --help", "display help information")
    .version("0.1.0");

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
