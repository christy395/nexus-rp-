#!/usr/bin/env node
import { existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const TARGET = resolve(ROOT, "game", "allworld");
const UPSTREAM = "https://github.com/kromate/joinallworld.git";
const PINNED_COMMIT = "aa311b97b84de533efe1b21f7c3a8d134fbc9f8b";

function runGit(args) {
  const result = spawnSync("git", args, {
    cwd: ROOT,
    stdio: "inherit",
    windowsHide: true,
  });

  if (result.error) {
    console.error(`Could not start Git: ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(`Git command failed: git ${args.join(" ")}`);
    process.exit(result.status ?? 1);
  }
}

if (existsSync(TARGET)) {
  console.error("game/allworld already exists. It was left untouched.");
  console.error("To set it up again, move that folder somewhere safe first.");
  process.exit(1);
}

mkdirSync(resolve(ROOT, "game"), { recursive: true });

console.log("Fetching the NEXUS RP-pinned Allworld source revision...");
runGit([
  "clone",
  "--depth=1",
  "--filter=blob:none",
  "--no-checkout",
  UPSTREAM,
  TARGET,
]);
runGit(["-C", TARGET, "fetch", "--depth=1", "origin", PINNED_COMMIT]);
runGit(["-C", TARGET, "checkout", "--detach", PINNED_COMMIT]);

console.log("");
console.log("Allworld source is ready at game/allworld.");
console.log("Next:");
console.log("  cd game/allworld");
console.log("  npm install");
console.log("  npm run dev");
console.log("");
console.log("This is the upstream browser game, not a native Android APK.");
