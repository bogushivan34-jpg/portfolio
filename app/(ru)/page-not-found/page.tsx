import type { Metadata } from "next";
import NotFoundPage from "@/components/NotFoundPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/page-not-found/",
  lang: "ru",
  title: "Страница не найдена",
  description: "Такой страницы на сайте нет.",
  noindex: true,
});

/*
 * The page the Worker serves when it has nothing for an address (worker/wrangler.jsonc, not_found_handling).
 * Next's own 404.html is its default English one, so scripts/postbuild.mjs replaces it with this page. It lives at
 * /page-not-found/ rather than /404/ because Next reserves that address: a page there is treated as the app's own
 * not-found view and loses its metadata.
 */
export default function Page() {
  return <NotFoundPage />;
}
