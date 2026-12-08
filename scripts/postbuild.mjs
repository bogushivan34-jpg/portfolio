#!/usr/bin/env node
/*
 * After `next build`: puts the site's own 404 page where the Worker looks for it.
 *
 * Next writes a default English 404.html ("This page could not be found") whenever a page is missing, and it does
 * so from a root layout the site doesn't have — the site has two, one per language. So the site's own 404 is built
 * as a real page at /page-not-found/ (app/(ru)/page-not-found/page.tsx; the address /404 itself is reserved by Next
 * and would lose the page's metadata) and copied over that file here. The Worker's `not_found_handling: "404-page"`
 * then serves it for any unknown address, with the site's header, footer and links.
 */
import { copyFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const from = path.join(root, "out", "page-not-found", "index.html");
const to = path.join(root, "out", "404.html");

if (existsSync(from)) {
  copyFileSync(from, to);
  // Next also writes its own page at /404/; a visitor who types that address gets the site's own
  const nested = path.join(root, "out", "404", "index.html");
  if (existsSync(nested)) copyFileSync(from, nested);
  console.log("404: the site's own page replaces Next's default");
} else {
  console.error("404 page not built: out/page-not-found/index.html is missing");
  process.exitCode = 1;
}
