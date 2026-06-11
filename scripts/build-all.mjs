import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmdirSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const tempOut = join(tmpdir(), "ocarina-master-dist");
const workCwd = join(tmpdir(), "ocarina-master-buildcwd");
const finalDist = join(projectRoot, "dist");

function safeRmrf(path) {
  if (!existsSync(path)) return;

  const stat = statSync(path);
  if (!stat.isDirectory()) {
    unlinkSync(path);
    return;
  }

  for (const entry of readdirSync(path)) {
    safeRmrf(join(path, entry));
  }
  rmdirSync(path);
}

function isValidBuild(dir) {
  const assets = join(dir, "assets");
  return (
    existsSync(join(dir, "index.html")) &&
    existsSync(assets) &&
    readdirSync(assets).some((file) => file.endsWith(".js")) &&
    readdirSync(assets).some((file) => file.endsWith(".css"))
  );
}

function copyDir(src, dest) {
  mkdirSync(dest, { recursive: true });

  for (const entry of readdirSync(src)) {
    const srcPath = join(src, entry);
    const destPath = join(dest, entry);

    if (statSync(srcPath).isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      writeFileSync(destPath, readFileSync(srcPath));
    }
  }
}

safeRmrf(tempOut);
mkdirSync(workCwd, { recursive: true });

const viteBin = join(projectRoot, "node_modules", "vite", "bin", "vite.js");
const result = spawnSync(process.execPath, [viteBin, "build", projectRoot], {
  cwd: workCwd,
  stdio: "inherit",
});

if (result.error) {
  console.error(`\nBUILD FAILED - could not run Vite: ${result.error.message}`);
  process.exit(1);
}

if (!isValidBuild(tempOut)) {
  console.error(
    `\nBUILD FAILED - no valid artifacts (vite exit=${result.status}): ${tempOut}`,
  );
  process.exit(1);
}

safeRmrf(finalDist);
copyDir(tempOut, finalDist);

if (!isValidBuild(finalDist)) {
  console.error(`\nBUILD FAILED - dist copy invalid: ${finalDist}`);
  process.exit(1);
}

console.log(`\nBUILD OK -> ${finalDist}`);
