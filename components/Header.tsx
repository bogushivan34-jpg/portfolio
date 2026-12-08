import { Lang, hero, nav, profile } from "@/data/content";
import { languageSwitch, type BilingualPage } from "@/lib/seo";

/*
 * The line at the top of every page: whose site it is, its sections, and the way out to Telegram and to the other
 * language.
 *
 * It is a server component: it was a client one because it used to carry the language toggle, and the toggle is now
 * a link between two real pages (/ and /en/), so the whole header is plain HTML.
 */
export default function Header({
  lang,
  page = "home",
  switchPage = "home",
}: {
  lang: Lang;
  /** where this header is: on the home page the sections are anchors, elsewhere links back to them */
  page?: "home" | "services" | "legal";
  /** the page the language switch leads to; the legal pages exist in Russian only, so it is the home page */
  switchPage?: BilingualPage;
}) {
  const ru = lang === "ru";
  const prefix = ru ? "" : "/en";
  const home = page === "home";
  const hrefFor = (id: string) => (home ? `#${id}` : `${prefix}/#${id}`);
  const other = languageSwitch(switchPage, lang);

  return (
    <header className={page === "services" ? "topbar wrap pt-6" : "topbar"}>
      {home ? (
        <span>{hero.brandLine[lang]}</span>
      ) : (
        <a href={`${prefix}/`} className="topbar-brand">
          {hero.brandLine[lang]}
        </a>
      )}

      <nav aria-label={ru ? "Разделы" : "Sections"}>
        {nav.map((item) => (
          <a key={item.id} href={hrefFor(item.id)}>
            {item.label[lang]}
          </a>
        ))}
        <a href={`${prefix}/services/`}>{ru ? "Услуги" : "Services"}</a>
        <a href={profile.telegramUrl} target="_blank" rel="noopener noreferrer">
          Telegram ↗
        </a>
        <a href={other.href} hrefLang={ru ? "en" : "ru"} lang={ru ? "en" : "ru"} className="lang-switch">
          {other.label}
        </a>
      </nav>
    </header>
  );
}
