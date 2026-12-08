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

      <main id="main" className="services-main wrap pt-12 md:pt-16">
        <Breadcrumb lang={lang} current={crumb} />

        <h1 className="text-[34px] font-semibold leading-[1.1] tracking-[-0.025em] text-ink sm:text-[44px] md:text-[52px]">
          {services.title[lang]}
        </h1>
        <p className="mt-4 max-w-[640px] text-[18px] leading-[1.55]">{services.lead[lang]}</p>
        <p className="mt-5 flex items-center gap-2 text-[14px] font-medium text-muted">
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

        <div className="mt-10 rounded-xl bg-paper p-5 md:mt-14 md:p-6">
          <p className="label">{services.audienceLabel[lang]}</p>
          <p className="mt-2 max-w-[820px]">{services.audience[lang]}</p>
        </div>

        <p className="mt-8 max-w-[820px]">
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
