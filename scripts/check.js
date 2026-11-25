import fs from "node:fs/promises";
import { spawnSync } from "node:child_process";
async function walk(dir) {
  const out = [];
  for (const item of await fs.readdir(dir, { withFileTypes: true })) {
    const file = dir + "/" + item.name;
    if (item.isDirectory()) out.push(...(await walk(file)));
    else if (file.endsWith(".js")) out.push(file);
  }
  return out;
}
const files = (
  await Promise.all(["backend/src", "frontend/assets/js", "scripts"].map(walk))
).flat();
for (const file of files) {
  const r = spawnSync(process.execPath, ["--check", file], {
    encoding: "utf8",
  });
  if (r.status) {
    console.error(r.stderr);
    process.exit(1);
  }
}
console.log(`${files.length} JavaScript files: syntax OK`);
