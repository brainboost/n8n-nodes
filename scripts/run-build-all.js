#!/usr/bin/env node

const { execSync } = require("child_process");

const run = (command) => {
  execSync(command, { stdio: "inherit", shell: true });
};

const TURBO_CMD =
  process.platform === "win32"
    ? '"node_modules/.bin/turbo.cmd" run build'
    : "node_modules/.bin/turbo run build";

const PNPM_CMD = "pnpm -r run build";

const runTurbo = () => {
  try {
    run(TURBO_CMD);
    return true;
  } catch (error) {
    const message = error?.message || "unknown Turbo error";
    console.warn("\nTurbo build failed:", message);
    console.warn("Falling back to pnpm recursive build...\n");
    return false;
  }
};

if (!runTurbo()) {
  run(PNPM_CMD);
}
