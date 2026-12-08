import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/*
 * sitemap.xml, written at build time from the pages that exist and may be indexed.
 *
 * The Russian and English versions of the home and services pages are listed with hreflang alternates, so a search
 * engine connects them instead of treating them as duplicates. The private previews (/works/) and the consent page
 * are left out: a sitemap is a list of pages to index, and those are not.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Date();

  const bilingual = (ru: string, en: string): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}${ru}`,
    lastModified: updated,
    changeFrequency: "monthly",
    priority: 1,
    alternates: {
      languages: {
        "ru-RU": `${SITE_URL}${ru}`,
        en: `${SITE_URL}${en}`,
        "x-default": `${SITE_URL}${ru}`,
      },
    },
  });

  const document = (path: string): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}${path}`,
    lastModified: updated,
    changeFrequency: "yearly",
    priority: 0.3,
  });

  return [
    bilingual("/", "/en/"),
    { ...bilingual("/services/", "/en/services/"), priority: 0.9 },
    document("/oferta/"),
    document("/payment/"),
    document("/privacy/"),
  ];
}
