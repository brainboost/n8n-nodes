#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);

const getArg = (flag) => {
  const index = args.indexOf(flag);
  if (index === -1) return null;
  return args[index + 1];
};

const hasFlag = (flag) => args.includes(flag);

const ensureDir = (dir) => {
  fs.mkdirSync(dir, { recursive: true });
};

const toRegex = (pattern) => {
  const escaped = pattern
    .replace(/[-/\\^$+?.()|[\]{}]/g, "\\$&")
    .replace(/\*/g, ".*");
  return new RegExp(`^${escaped}$`);
};

const resolvePattern = (pattern) => {
  if (!pattern.includes("*")) {
    return [path.resolve(process.cwd(), pattern)];
  }
  const dir = path.resolve(process.cwd(), path.dirname(pattern));
  const matcher = toRegex(path.basename(pattern));
  if (!fs.existsSync(dir)) {
    return [];
  }
  return fs
    .readdirSync(dir)
    .filter((file) => matcher.test(file))
    .map((file) => path.join(dir, file));
};

const normalizeDest = (destination) => path.resolve(process.cwd(), destination);

const ensureList = [];
for (let i = 0; i < args.length; i += 1) {
  if (args[i] === "--ensure" && args[i + 1]) {
    ensureList.push(args[i + 1]);
  }
}

ensureList.forEach((dir) => ensureDir(normalizeDest(dir)));

const src = getArg("--src");
const dest = getArg("--dest");

if (!src && ensureList.length === 0) {
  console.error(
    "No operation specified. Use --src/--dest for copies or --ensure for directories.",
  );
  process.exit(1);
}

if (src && !dest) {
  console.error("--dest is required when using --src");
  process.exit(1);
}

if (src) {
  const destination = normalizeDest(dest);
  ensureDir(destination);
  const files = resolvePattern(src);
  if (files.length === 0) {
    console.warn(`No files matched pattern: ${src}`);
    process.exit(0);
  }
  files.forEach((filePath) => {
    const targetPath = path.join(destination, path.basename(filePath));
    fs.copyFileSync(filePath, targetPath);
  });
}
