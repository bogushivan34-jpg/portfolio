/*
 * Structured data (JSON-LD): who Ivan is, what he does, and the pages' place in the site.
 *
 * Only what the page itself says, in the same words. Nothing here is written for a rich result the page cannot
 * back up: the clients' reviews are screenshots of Telegram messages, so there is no Review or AggregateRating
 * markup (a self-serving rating on a business's own site is against Google's guidelines, and the text isn't on
 * the page to quote). The prices in the offer catalog are the ones published in data/content.ts.
 *
 * Rendered by components/JsonLd.tsx; validated at https://validator.schema.org and in Google's Rich Results Test.
 */
import type { Lang } from "@/data/content";
import { prices, services } from "@/data/content";
import { SITE_URL } from "./seo";

const ID = {
  person: `${SITE_URL}/#person`,
  business: `${SITE_URL}/#business`,
  website: `${SITE_URL}/#website`,
};

const knowsAbout = {
  ru: [
    "Создание сайтов",
    "Контент и соцсети",
    "Привлечение клиентов",
    "SEO",
    "GEO",
    "Telegram-боты",
    "Аналитика",
  ],
  en: [
    "Website development",
    "Content and social media",
    "Customer acquisition",
    "SEO",
    "GEO",
    "Telegram bots",
    "Analytics",
  ],
} as const;

const description = {
  ru: "Делаю сайт, контент и каналы привлечения как одну систему для небольших проектов и частных специалистов: человек узнаёт о вас, понимает, чем вы полезны, и записывается или платит. Работаю в Москве и удалённо.",
  en: "I build the website, content and acquisition channels as one system for small projects and independent professionals: people discover you, see how you help, and book or pay. Based in Moscow, working remotely.",
} as const;

const jobTitle = {
  ru: "Сайты, контент и привлечение клиентов",
  en: "Websites, content and customer acquisition",
} as const;

export function person(lang: Lang) {
  return {
    "@type": "Person",
    "@id": ID.person,
    name: "Иван Богуш",
    alternateName: "Ivan Bogush",
    jobTitle: jobTitle[lang],
    description: description[lang],
    url: `${SITE_URL}/`,
    image: {
      "@type": "ImageObject",
      url: `${SITE_URL}/images/ivan_bogush.jpg`,
      width: 912,
      height: 1164,
    },
    email: "mailto:pr@ivanbogush.ru",
    telephone: "+7 999 809-02-08",
    address: {
      "@type": "PostalAddress",
      addressLocality: lang === "ru" ? "Москва" : "Moscow",
      addressCountry: "RU",
    },
    sameAs: ["https://t.me/ivan_bogush"],
    knowsAbout: [...knowsAbout[lang]],
  };
}

/** The published prices of a site, as the offer catalog of the business. */
function offerCatalog(lang: Lang) {
  return {
    "@type": "OfferCatalog",
    name: lang === "ru" ? "Сайт под ключ" : "A website, done for you",
    itemListElement: prices.tiers.map((tier) => ({
      "@type": "Offer",
      name: tier.name[lang],
      price: tier.price,
      priceCurrency: "RUB",
      url: `${SITE_URL}/services/`,
      availability: "https://schema.org/InStock",
      itemOffered: {
        "@type": "Service",
        name: tier.name[lang],
        serviceType: lang === "ru" ? "Создание сайта" : "Website development",
        provider: { "@id": ID.business },
      },
    })),
  };
}

export function professionalService(lang: Lang) {
  return {
    "@type": "ProfessionalService",
    "@id": ID.business,
    name: "Иван Богуш",
    alternateName: "Ivan Bogush",
    description: description[lang],
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/images/ivan_bogush.jpg`,
    logo: `${SITE_URL}/icon-512.png`,
    telephone: "+7 999 809-02-08",
    email: "pr@ivanbogush.ru",
    priceRange: "₽₽",
    currenciesAccepted: "RUB",
    paymentAccepted: "Bank transfer, Bank card, SBP",
    areaServed: { "@type": "Country", name: lang === "ru" ? "Россия" : "Russia" },
    address: {
      "@type": "PostalAddress",
      addressLocality: lang === "ru" ? "Москва" : "Moscow",
      addressCountry: "RU",
    },
    founder: { "@id": ID.person },
    employee: { "@id": ID.person },
    sameAs: ["https://t.me/ivan_bogush"],
    knowsAbout: [...knowsAbout[lang]],
    hasOfferCatalog: offerCatalog(lang),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: "+7 999 809-02-08",
      email: "pr@ivanbogush.ru",
      availableLanguage: ["Russian", "English"],
    },
  };
}

export function website(lang: Lang) {
  return {
    "@type": "WebSite",
    "@id": ID.website,
    url: `${SITE_URL}/`,
    name: lang === "ru" ? "Иван Богуш" : "Ivan Bogush",
    inLanguage: ["ru", "en"],
    description: description[lang],
    publisher: { "@id": ID.person },
  };
}

/** The home page: the person, the business and the site, as one graph. */
export function homeGraph(lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@graph": [person(lang), professionalService(lang), website(lang)],
  };
}

/** /services: every service the page lists, with the business as its provider. */
export function servicesGraph(lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      professionalService(lang),
      {
        "@type": "ItemList",
        name: lang === "ru" ? "Услуги" : "Services",
        itemListElement: services.items.map((item, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "Service",
            name: item.title[lang],
            description: item.subtitle[lang],
            serviceType: item.title[lang],
            provider: { "@id": ID.business },
            areaServed: { "@type": "Country", name: lang === "ru" ? "Россия" : "Russia" },
            url: `${SITE_URL}/services/`,
          },
        })),
      },
    ],
  };
}

/** The trail at the top of an inner page: Главная → Услуги. */
export function breadcrumb(lang: Lang, trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: lang === "ru" ? "Главная" : "Home",
        item: `${SITE_URL}/`,
      },
      ...trail.map((step, i) => ({
        "@type": "ListItem",
        position: i + 2,
        name: step.name,
        item: new URL(step.path, SITE_URL).toString(),
      })),
    ],
  };
}

/** A document page (the offer, the payment terms, the privacy policy): a web page with its canonical address. */
export function webPage(lang: Lang, path: string, name: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name,
    url: new URL(path, SITE_URL).toString(),
    inLanguage: lang,
    isPartOf: { "@id": ID.website },
    about: { "@id": ID.business },
  };
}
