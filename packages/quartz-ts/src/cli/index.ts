#!/usr/bin/env node

import { Command } from "commander";

export function createCli(): Command {
  const program = new Command();
  program
    .name("quartz-ts")
    .description("macOS Quartz/CoreGraphics automation toolkit")
    .version("0.1.0");

  return program;
}

function runCli(argv = process.argv): void {
  const program = createCli();
  program.parse(argv);
}

runCli();
