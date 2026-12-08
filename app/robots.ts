import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/*
 * robots.txt, written at build time. It used to be a file in public/ with no Sitemap line, so a crawler had to
 * guess the address of the list of pages.
 *
 * /previews/ is closed: those are the sites' own builds, opened inside a preview page. The preview page itself
 * (/works/<id>/) stays open, because Telegram unfurls the link Ivan sends to a client, and a closed page arrives
 * with no picture. Search engines keep out of it by its own noindex, not by robots.txt.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/works/", "/previews/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
