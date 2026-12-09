import Picture from "@/components/Picture";
import { Lang, about, profile } from "@/data/content";

export default function About({ lang }: { lang: Lang }) {
  return (
    <section id="about" className="section-block">
      <header className="section-head">
        <h2>{about.title[lang]}</h2>
        <span className="section-meta">{profile.location[lang]}</span>
      </header>

      <div className="about-layout">
        <figure className="about-media">
          <Picture
            src={profile.portrait}
            alt={profile.name[lang]}
            width={912}
            height={1164}
            sizes="(max-width: 900px) 260px, 340px"
          />
          <figcaption>
            {profile.name[lang]} · {profile.location[lang]}
          </figcaption>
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
      </div>
    </section>
  );
}
