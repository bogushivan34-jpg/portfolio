import type { ReactNode } from "react";
import Breadcrumb from "@/components/Breadcrumb";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import JsonLd from "@/components/JsonLd";
import { profile } from "@/data/content";
import { breadcrumb, webPage } from "@/lib/jsonld";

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

/*
 * A plain document page: the offer, payment terms, privacy policy and consent text, in Russian only.
 *
 * Every document now sits in the site's own frame: the same header as the other pages, a trail back to the home
 * page, and the footer with the rest of the documents. Before, a reader who opened the offer from a search engine
 * landed on a page whose only way out was the browser's back button.
 */
export default function LegalPage({
  title,
  edition,
  intro,
  sections,
  path,
}: {
  title: string;
  edition: string;
  intro: ReactNode;
  sections: LegalSection[];
  /** the page's address, for its canonical and its structured data */
  path: string;
}) {
  return (
    <div className="page-shell">
      <JsonLd data={webPage("ru", path, title)} />
      <JsonLd data={breadcrumb("ru", [{ name: title, path }])} />

      <Header lang="ru" page="legal" />

      <main id="main" className="legal-main">
        <Breadcrumb lang="ru" current={title} />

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

      <Footer lang="ru" />
    </div>
  );
}
