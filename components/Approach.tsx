import { Lang, approach } from "@/data/content";

export default function Approach({ lang }: { lang: Lang }) {
  return (
    <section id="approach" className="section-block">
      <header className="section-head">
        <h2>{approach.title[lang]}</h2>
        <span className="section-meta">{approach.lead[lang]}</span>
      </header>

      <dl className="approach-list">
        {approach.items.map((item, idx) => (
          <div key={idx} className="approach-row">
            <dt>{item.title[lang]}</dt>
            <dd>{item.text[lang]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
