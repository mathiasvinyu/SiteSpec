#!/usr/bin/env node
import { createCli } from "../src/cli.js";

const cli = createCli();

cli.parseAsync(process.argv).catch((err) => {
  console.error("Fatal CLI error:", err instanceof Error ? err.message : err);
  process.exit(1);
});

