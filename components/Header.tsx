import { Lang, hero, nav, profile } from "@/data/content";

export default function Header({
  lang,
  onToggleLang: _onToggleLang,
  page = "home",
}: {
  lang: Lang;
  onToggleLang?: () => void;
  page?: "home" | "services";
}) {
  const ru = lang === "ru";
  const q = ru ? "" : "?lang=en";
  const home = page === "home";
  const hrefFor = (id: string) => (home ? `#${id}` : `/${q}#${id}`);

  return (
    <header className={page === "services" ? "topbar wrap pt-6" : "topbar"}>
      {home ? (
        <span>{hero.brandLine[lang]}</span>
      ) : (
        <a href={`/${q}`} className="topbar-brand">
          {hero.brandLine[lang]}
        </a>
      )}

      <nav aria-label={ru ? "Разделы" : "Sections"}>
        {nav.map((item) => (
          <a key={item.id} href={hrefFor(item.id)}>
            {item.label[lang]}
          </a>
        ))}
        <a href={profile.telegramUrl} target="_blank" rel="noopener noreferrer">
          Telegram ↗
        </a>
      </nav>
    </header>
  );
}
