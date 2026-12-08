import { Lang, contact, legalLinks, profile } from "@/data/content";
import { languageSwitch } from "@/lib/seo";

/*
 * The bottom of every page: how to reach Ivan, the site's sections, and the documents a customer needs before
 * paying. The links are for visitors who scrolled past the header as much as for crawlers: before, the services
 * page and the legal documents were reachable only from the contact block, so they had one internal link each.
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
      <div className="footer-line">
        <span>
          {profile.name[lang]} · {profile.location[lang]}
        </span>
        <nav className="footer-nav" aria-label={ru ? "Разделы сайта" : "Site sections"}>
          {sections.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <a href={other.href} hrefLang={ru ? "en" : "ru"} lang={ru ? "en" : "ru"} className="lang-switch">
          {other.label}
        </a>
      </div>

      <div className="footer-line">
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <a href={profile.phoneHref}>{profile.phone}</a>
        <a href={profile.telegramUrl} target="_blank" rel="noopener noreferrer">
          {profile.telegram} ↗
        </a>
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
        {profile.legalName[lang]}, {profile.taxStatus[lang]} · {ru ? "ИНН" : "INN"} {profile.inn}
      </p>
      <p className="footer-note">{contact.disclaimer[lang]}</p>
    </footer>
  );
}
