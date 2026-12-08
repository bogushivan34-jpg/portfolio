#!/usr/bin/env node
/*
 * Cross-platform wrapper for optimize-images.py and make-icons.py (handles Windows where `python3`
 * is the Microsoft Store alias while `python` is the real interpreter).
 */
import { spawnSync } from "node:child_process";

const py = ["python3", "python"].find((cmd) => {
  const probe = spawnSync(cmd, ["-c", "import sys"], { stdio: "ignore" });
  return probe.status === 0;
});

if (!py) {
  console.log("Python is not installed: the optimized pictures and icons in public/ are kept as they are");
  process.exit(0);
}

for (const script of ["scripts/optimize-images.py", "scripts/make-icons.py"]) {
  const res = spawnSync(py, [script], { stdio: "inherit" });
  if (res.status !== 0) process.exit(res.status ?? 1);
}
