import CaseItem from "@/components/CaseItem";
import { Lang, caseItems } from "@/data/content";

export default function Work({ lang }: { lang: Lang }) {
  const ru = lang === "ru";

  return (
    <section id="work" aria-label={ru ? "Кейсы" : "Cases"}>
      {caseItems.map((item) => (
        <CaseItem key={item.id} item={item} lang={lang} />
      ))}
    </section>
  );
}
