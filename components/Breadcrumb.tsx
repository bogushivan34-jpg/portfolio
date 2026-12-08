import { Lang } from "@/data/content";

/*
 * The trail at the top of an inner page. It is a link back to the home page on every page that has none, and it
 * is also the BreadcrumbList of that page's structured data (lib/jsonld.ts).
 */
export default function Breadcrumb({
  lang,
  current,
  trail = [],
}: {
  lang: Lang;
  /** the page's own name */
  current: string;
  /** the pages between the home page and this one */
  trail?: { name: string; href: string }[];
}) {
  const ru = lang === "ru";
  return (
    <nav className="breadcrumbs" aria-label={ru ? "Хлебные крошки" : "Breadcrumb"}>
      <ol>
        <li>
          <a href={ru ? "/" : "/en/"}>{ru ? "Главная" : "Home"}</a>
        </li>
        {trail.map((step) => (
          <li key={step.href}>
            <a href={step.href}>{step.name}</a>
          </li>
        ))}
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}
