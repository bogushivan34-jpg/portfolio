import { Lang, caseItems, hero, profile } from "@/data/content";

export default function Hero({ lang }: { lang: Lang }) {
  return (
    <section className="intro" id="top">
      <div className="intro-main">
        <h1>{hero.title[lang]}</h1>
        <p className="intro-lead">{hero.lead[lang]}</p>
      </div>

      <div className="intro-side">
        <ul className="index-list">
          {caseItems.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`}>{item.title[lang]}</a>
              <span>{item.indexCategory[lang]}</span>
            </li>
          ))}
        </ul>

        <p className="intro-contact">
          <a href={profile.telegramUrl} target="_blank" rel="noopener noreferrer">
            {hero.directLabel[lang]} ↗
          </a>
          <span>
            {profile.telegram} · {hero.directMeta[lang]}
          </span>
        </p>
      </div>
    </section>
  );
}
