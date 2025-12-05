#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const target = process.argv[2];

if (!target) {
  console.error("Usage: node remove-path.js <path>");
  process.exit(1);
}

const resolved = path.resolve(process.cwd(), target);

if (!fs.existsSync(resolved)) {
  process.exit(0);
}

fs.rmSync(resolved, { recursive: true, force: true });
