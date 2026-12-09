import { Lang, hero, profile } from "@/data/content";

export default function Hero({ lang }: { lang: Lang }) {
  return (
    <section className="intro" id="top">
      <h1>{hero.title[lang]}</h1>
      <p className="intro-lead">{hero.lead[lang]}</p>
      <p className="intro-foot">
        <a href={profile.telegramUrl} target="_blank" rel="noopener noreferrer" className="intro-direct">
          {hero.directLabel[lang]} ↗
        </a>
        <span>
          {profile.telegram} · {hero.directMeta[lang]}
        </span>
        <span className="accent-note">{profile.location[lang]}</span>
      </p>
    </section>
  );
}
