import type { Metadata } from "next";
import WorksIndex, { type IndexEntry } from "@/components/WorksIndex";
import { works } from "@/data/works";
import { lock } from "@/lib/worksLock";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/works/",
  lang: "ru",
  title: "Превью — список",
  description: "Список концепций сайтов для клиентов Ивана Богуша. Открывается по токену.",
  // the list is private: never indexed, never followed
  noindex: true,
});

/*
 * ivanbogush.ru/works: every client preview in one list, for Ivan. The list is encrypted with WORKS_TOKEN when the
 * site is built (lib/worksLock.ts) and opens in the browser once the token is entered; the browser keeps the token.
 * WORKS_TOKEN is in .env.local here and in the repo's Actions secrets for the deploy.
 */
export default function WorksPage() {
  const token = process.env.WORKS_TOKEN?.trim();
  const entries: IndexEntry[] = works.map((w) => ({
    id: w.id,
    client: w.client,
    title: w.title.ru,
    published: w.published,
    updated: w.updated,
    story: !!w.story,
    pricing: !!w.pricing,
    placeholders: !!w.placeholders,
  }));
  return <WorksIndex locked={token ? lock(entries, token) : null} />;
}
