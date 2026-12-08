import Picture from "@/components/Picture";
import { Lang, about, profile } from "@/data/content";

export default function About({ lang }: { lang: Lang }) {
  return (
    <section id="about" className="section-block">
      <header className="section-head">
        <h2>{about.title[lang]}</h2>
        <span className="section-meta">{profile.location[lang]}</span>
      </header>

      <figure className="about-media">
        <Picture
          src={profile.portrait}
          alt={profile.name[lang]}
          width={912}
          height={1164}
          sizes="(max-width: 780px) 240px, 380px"
        />
      </figure>

      <div className="about-body">
        <div className="about-bio">
          {about.bio.map((p, idx) => (
            <p key={idx}>{p[lang]}</p>
          ))}
        </div>

        <dl className="facts-dl">
          {about.facts.map((fact, idx) => (
            <div key={idx} className="facts-row">
              <dt>{fact.label[lang]}</dt>
              <dd>{fact.value[lang]}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
