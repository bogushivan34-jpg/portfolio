import type { Metadata } from "next";
import About from "@/components/About";
import Approach from "@/components/Approach";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import JsonLd from "@/components/JsonLd";
import Reviews from "@/components/Reviews";
import Work from "@/components/Work";
import { homeGraph } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/",
  lang: "ru",
  title: "Иван Богуш - сайты, контент и привлечение клиентов",
  description:
    "Делаю сайт, контент и каналы привлечения как одну систему для небольших проектов и частных специалистов. Кейсы с цифрами: Trouvère (113 платящих подписчиков без рекламы), музыкальная школа ArtЛогос, «Южное небо Тавриды», ПроДостояние.Крым. Москва и удалённо.",
  bilingual: "home",
  absoluteTitle: true,
});

/*
 * The home page is a server component: the text is in the HTML, and only the contact block (its form and the
 * animation on it) is a client component. Before, the whole page was one, so every section was rendered by
 * JavaScript on every visit and the English version existed only after a script swapped the words.
 */
export default function Home() {
  return (
    <div className="page-shell">
      <JsonLd data={homeGraph("ru")} />
      <Header lang="ru" />
      <main id="main">
        <Hero lang="ru" />
        <Work lang="ru" />
        <p className="work-cta">
          Нужен сайт, который приводит клиентов, а не просто висит в интернете?{" "}
          <a href="/services/" className="link">
            Посмотрите, что входит в услуги
          </a>{" "}
          - стоимость и сроки я посчитаю под вашу задачу.
        </p>
        <Reviews lang="ru" />
        <Approach lang="ru" />
        <About lang="ru" />
        <Contact lang="ru" />
      </main>
      <Footer lang="ru" />
    </div>
  );
}
