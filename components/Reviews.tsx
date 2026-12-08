import Picture from "@/components/Picture";
import { Lang, reviews } from "@/data/content";

export default function Reviews({ lang }: { lang: Lang }) {
  const ru = lang === "ru";

  return (
    <section id="reviews" className="section-block">
      <header className="section-head">
        <h2>{reviews.title[lang]}</h2>
        <span className="section-meta">{reviews.subtitle[lang]}</span>
      </header>

      <div className="reviews-grid">
        {reviews.items.map((item) => (
          <figure key={item.src}>
            <Picture
              src={item.src}
              sizes="(max-width: 780px) 46vw, 210px"
              alt={
                ru
                  ? `Отзыв в Telegram, ${item.name.ru}: «${item.text}»`
                  : `Telegram review from ${item.name.en}, in Russian: “${item.text}”`
              }
              width={item.width}
              height={item.height}
            />
            <figcaption>
              {item.name[lang]} · {item.role[lang].toLowerCase()}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
