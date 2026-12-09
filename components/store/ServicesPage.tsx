import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Breadcrumb from "@/components/Breadcrumb";
import JsonLd from "@/components/JsonLd";
import Store from "./Store";
import { Lang, services } from "@/data/content";
import { breadcrumb, servicesGraph } from "@/lib/jsonld";

/*
 * /services: the «Услуги» tab. The store, who it's for, and the contact block the cart's enquiry link leads to.
 *
 * A server component with the store as its client child: the page's text is in the HTML, and only the tiles and
 * the cart are interactive. The language comes from the route (/services/ or /en/services/) instead of a script.
 */
export default function ServicesPage({ lang }: { lang: Lang }) {
  const prefix = lang === "ru" ? "" : "/en";
  const crumb = lang === "ru" ? "Услуги" : "Services";

  return (
    <div className="page-shell">
      <JsonLd data={servicesGraph(lang)} />
      <JsonLd data={breadcrumb(lang, [{ name: crumb, path: `${prefix}/services/` }])} />

      <Header lang={lang} page="services" switchPage="services" />

      <main id="main" className="services-main pt-4 md:pt-8">
        <Breadcrumb lang={lang} current={crumb} />

        <h1 className="text-[clamp(38px,5.6vw,76px)] font-[560] leading-[1.04] tracking-[-0.03em] text-ink">
          {services.title[lang]}
        </h1>
        <p className="mt-6 max-w-[640px] text-[19px] leading-[1.55] text-body">{services.lead[lang]}</p>
        <p className="accent-note mt-6 flex items-center gap-2 text-[16.5px]">
          <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0" aria-hidden="true">
            <path
              d="M7 9V4.5a1.5 1.5 0 0 1 3 0V9m0-1.5a1.5 1.5 0 0 1 3 0V9m0-.5a1.5 1.5 0 0 1 3 0v3.5a6 6 0 0 1-6 6h-.6a5 5 0 0 1-3.9-1.9L2.8 13a1.5 1.5 0 0 1 2.3-1.9L7 13"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {services.hint[lang]}
        </p>

        <div className="mt-8 md:mt-10">
          <Store lang={lang} />
        </div>

        <div className="mt-14 max-w-[820px] border-t border-line pt-8 md:mt-20">
          <p className="text-[17px] font-semibold text-ink">{services.audienceLabel[lang]}</p>
          <p className="mt-3 text-[17px] leading-[1.6] text-body">{services.audience[lang]}</p>
        </div>

        <p className="mt-8 max-w-[820px] text-[17px] leading-[1.6] text-body">
          {lang === "ru"
            ? "Цены и сроки зависят от набора: опишите задачу в форме ниже или напишите в Telegram."
            : "Prices and timing depend on the set: describe the task in the form below or write on Telegram."}
        </p>
      </main>

      <Contact lang={lang} />
      <Footer lang={lang} />
    </div>
  );
}
