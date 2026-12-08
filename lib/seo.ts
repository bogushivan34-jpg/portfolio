/*
 * Every page's metadata in one place: canonical URL, hreflang, Open Graph and Twitter card.
 *
 * The site is a static export served by the Worker in worker/, so all of this is decided at build time and lands
 * in the HTML itself. Two things are worth knowing before editing:
 *  - the English pages are real pages at /en/ and /en/services/ (app/(en)), not a query parameter. A crawler sees
 *    their text without running a script, and each of them points at the other with hreflang;
 *  - pages that exist in one language only (the legal documents, the previews) get a canonical and no hreflang.
 */
import type { Metadata } from "next";
import type { Lang } from "@/data/content";

export const SITE_URL = "https://ivanbogush.ru";

/** The pages that exist in both languages, with the path each language lives at. */
const bilingual = {
  home: { ru: "/", en: "/en/" },
  services: { ru: "/services/", en: "/en/services/" },
} as const;

export type BilingualPage = keyof typeof bilingual;

/** The two addresses of a page that exists in both languages. */
export function alternatePaths(page: BilingualPage) {
  return bilingual[page];
}

/** The path of the same page in the other language, for the switch link in the header and the footer. */
export function languageSwitch(page: BilingualPage, lang: Lang): { label: string; href: string } {
  return lang === "ru"
    ? { label: "EN", href: bilingual[page].en }
    : { label: "RU", href: bilingual[page].ru };
}

const absolute = (path: string) => new URL(path, SITE_URL).toString();

export interface PageMeta {
  /** the path as it appears in the address bar, with the language prefix: "/en/services/" */
  path: string;
  lang: Lang;
  /** the page's own title, without the site name; the layout adds "· Иван Богуш" */
  title: string;
  description: string;
  /** a page that must not be indexed or followed: the previews and the private list */
  noindex?: boolean;
  /** the page that exists in both languages, when it is one */
  bilingual?: BilingualPage;
  image?: { url: string; width: number; height: number; alt: string };
  /** the page's type for Open Graph; "website" unless it is a document */
  kind?: "website" | "article";
  /** the title already names the site (the home page): don't add the suffix from the layout */
  absoluteTitle?: boolean;
}

/**
 * The metadata of one page: title, description, canonical, hreflang, Open Graph and Twitter.
 * `alternates.languages` is what makes the Russian and English versions one page in Google's eyes instead of two
 * copies of the same text.
 */
export function pageMetadata({
  path,
  lang,
  title,
  description,
  noindex,
  bilingual: bilingualPage,
  image,
  kind = "website",
  absoluteTitle,
}: PageMeta): Metadata {
  const url = absolute(path);
  const og = image ?? {
    url: "/images/site_card.jpg",
    width: 1200,
    height: 630,
    alt: lang === "ru" ? "Иван Богуш · сайты, контент и привлечение клиентов" : "Ivan Bogush · websites, content and acquisition",
  };

  const languages: Record<string, string> = {};
  if (bilingualPage) {
    const paths = alternatePaths(bilingualPage);
    languages["ru-RU"] = absolute(paths.ru);
    languages.en = absolute(paths.en);
    // the address for a visitor whose language is neither: the Russian one, the site's own
    languages["x-default"] = absolute(paths.ru);
  }

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url,
      ...(Object.keys(languages).length ? { languages } : {}),
    },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: kind,
      locale: lang === "ru" ? "ru_RU" : "en_GB",
      url,
      siteName: lang === "ru" ? "Иван Богуш" : "Ivan Bogush",
      title,
      description,
      images: [{ url: og.url, width: og.width, height: og.height, alt: og.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: og.url, alt: og.alt }],
    },
  };
}
