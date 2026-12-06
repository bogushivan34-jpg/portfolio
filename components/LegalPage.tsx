import type { ReactNode } from "react";
import { hero, legalLinks, profile } from "@/data/content";

export interface LegalSection {
  title: string;
  paragraphs: ReactNode[];
}

/* Who the customer deals with, as the offer and the payment page list it. */
export const requisites: string[] = [
  `${profile.legalName.ru}, ${profile.taxStatus.ru}`,
  `ИНН ${profile.inn}`,
  `Телефон: ${profile.phone}`,
  `E-mail: ${profile.email} · Telegram: ${profile.telegram}`,
  "Сайт: ivanbogush.ru",
];

/* A plain document page: the offer, payment terms, privacy policy and consent text, in Russian only. */
export default function LegalPage({
  title,
  edition,
  intro,
  sections,
}: {
  title: string;
  edition: string;
  intro: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <div className="page-shell">
      <header className="topbar">
        <a href="/" className="topbar-brand">
          {hero.brandLine.ru}
        </a>
        <nav aria-label="Навигация">
          <a href="/">На главную</a>
          <a href={profile.telegramUrl} target="_blank" rel="noopener noreferrer">
            Telegram ↗
          </a>
        </nav>
      </header>

      <main className="legal-main">
        <h1>{title}</h1>
        <p className="legal-edition">{edition}</p>
        <p className="legal-intro">{intro}</p>

        <div>
          {sections.map((s) => (
            <section key={s.title} className="legal-section">
              <h2>{s.title}</h2>
              <div>
                {s.paragraphs.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

      </main>

      <footer className="legal-foot">
        <div className="legal-links">
          {legalLinks.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label.ru}
            </a>
          ))}
          <a href="/consent">Согласие на обработку</a>
        </div>
        <p style={{ margin: 0 }}>
          {profile.legalName.ru}, {profile.taxStatus.ru} · ИНН {profile.inn} ·{" "}
          <a href={profile.phoneHref}>{profile.phone}</a> ·{" "}
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </p>
      </footer>
    </div>
  );
}
