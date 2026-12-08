/* What a crawler gets from each built page: title, description, canonical, hreflang, h1, structured data. */
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("out");
const pages = [];
async function walk(dir) {
  for (const name of await readdir(dir)) {
    const p = path.join(dir, name);
    if ((await stat(p)).isDirectory()) {
      if (name === "previews") continue;
      await walk(p);
    } else if (name === "index.html" || name === "404.html") pages.push(p);
  }
}
await walk(root);

const pick = (html, re) => (html.match(re)?.[1] ?? "").replace(/\s+/g, " ").trim();
for (const file of pages.sort()) {
  const html = await readFile(file, "utf8");
  const url = "/" + path.relative(root, path.dirname(file)).replace(/\\/g, "/").replace(/^\/?$/, "") + (file.endsWith("404.html") ? "404.html" : "");
  const title = pick(html, /<title>(.*?)<\/title>/s);
  const desc = pick(html, /<meta name="description" content="([^"]*)"/);
  const canonical = pick(html, /<link rel="canonical" href="([^"]*)"/);
  const hreflang = [...html.matchAll(/hrefLang="([^"]+)"/g)].map((m) => m[1]).join(",");
  const lang = pick(html, /<html lang="([^"]*)"/);
  const h1 = [...html.matchAll(/<h1[^>]*>(.*?)<\/h1>/gs)].map((m) => m[1].replace(/<[^>]+>/g, "")).join(" | ");
  const ld = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  let types = [];
  for (const [, block] of ld) {
    try {
      const d = JSON.parse(block);
      types.push(d["@type"] ?? (d["@graph"] ?? []).map((g) => g["@type"]).join("+"));
    } catch {
      types.push("INVALID");
    }
  }
  const robots = pick(html, /<meta name="robots" content="([^"]*)"/);
  console.log(
    [
      url,
      `title ${title.length}: ${title}`,
      `desc ${desc.length}`,
      `canon ${canonical.replace("https://ivanbogush.ru", "")}`,
      `hreflang ${hreflang || "-"}`,
      `lang ${lang}`,
      `h1 ${h1.length}: ${h1.slice(0, 60)}`,
      `ld ${types.join(",") || "-"}`,
      `robots ${robots || "index"}`,
    ].join("\n   "),
  );
  console.log("");
}
