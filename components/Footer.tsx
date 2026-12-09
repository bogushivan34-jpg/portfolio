import { Lang, contact, hero, legalLinks, profile } from "@/data/content";
import { languageSwitch } from "@/lib/seo";

/*
 * The bottom of every page: a short human sign-off, then how to reach Ivan, the site's sections,
 * and the documents a customer needs before paying.
 */
export default function Footer({ lang }: { lang: Lang }) {
  const ru = lang === "ru";
  const prefix = ru ? "" : "/en";
  const other = languageSwitch("home", lang);
  const sections = [
    { href: `${prefix}/#work`, label: ru ? "Кейсы" : "Cases" },
    { href: `${prefix}/#reviews`, label: ru ? "Отзывы" : "Reviews" },
    { href: `${prefix}/#about`, label: ru ? "Обо мне" : "About" },
    { href: `${prefix}/#contact`, label: ru ? "Контакты" : "Contact" },
    { href: `${prefix}/services/`, label: ru ? "Услуги" : "Services" },
  ];

  return (
    <footer className="site-footer">
      <p className="footer-big">
        {hero.brandLine[lang]} -{" "}
        <a href={profile.telegramUrl} target="_blank" rel="noopener noreferrer">
          {ru ? "напишите мне" : "say hello"}
        </a>
      </p>

      <div className="footer-line">
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <a href={profile.phoneHref}>{profile.phone}</a>
        <a href={profile.telegramUrl} target="_blank" rel="noopener noreferrer">
          {profile.telegram} ↗
        </a>
        <a href={other.href} hrefLang={ru ? "en" : "ru"} lang={ru ? "en" : "ru"} className="lang-switch">
          {other.label}
        </a>
      </div>

      <div className="footer-line">
        <nav className="footer-nav" aria-label={ru ? "Разделы сайта" : "Site sections"}>
          {sections.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <span className="footer-docs">
          {legalLinks.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label[lang]}
            </a>
          ))}
          <a href="/consent">{ru ? "Согласие на обработку данных" : "Data processing consent"}</a>
        </span>
      </div>

      <p className="footer-note">
        {profile.legalName[lang]}, {profile.taxStatus[lang]} · {ru ? "ИНН" : "INN"} {profile.inn} ·{" "}
        {profile.location[lang]}
      </p>
      <p className="footer-note">{contact.disclaimer[lang]}</p>
    </footer>
  );
}
