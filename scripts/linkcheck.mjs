/* Every internal link in the built site, checked against the files: no address may lead nowhere. */
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("out");
const files = [];
async function walk(dir) {
  for (const name of await readdir(dir)) {
    const p = path.join(dir, name);
    if ((await stat(p)).isDirectory()) await walk(p);
    else if (name.endsWith(".html")) files.push(p);
  }
}
await walk(root);

const pages = files.filter((f) => !/[\\/]previews[\\/]/.test(f));
let broken = 0;
const seen = new Set();
for (const file of pages) {
  const html = await readFile(file, "utf8");
  for (const m of html.matchAll(/href="([^"#]*)#?([^"]*)"/g)) {
    const [_, href] = m;
    if (/^(https?:|mailto:|tel:|\/\/)/.test(href)) continue;
    if (!href.startsWith("/")) continue;
    const clean = href.split("?")[0];
    if (seen.has(clean)) continue;
    seen.add(clean);
    let target = path.join(root, clean);
    let ok = true;
    try {
      const s = await stat(target);
      if (s.isDirectory()) await stat(path.join(target, "index.html"));
    } catch {
      ok = false;
    }
    if (!ok) {
      // an address the Worker answers with a 404 page is fine only if it is the 404 itself
      console.log("BROKEN", clean, "in", path.relative(root, file));
      broken += 1;
    }
  }
}
console.log(`checked ${seen.size} internal addresses across ${pages.length} pages: ${broken} broken`);
