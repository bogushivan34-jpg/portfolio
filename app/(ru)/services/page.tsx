import type { Metadata } from "next";
import ServicesPage from "@/components/store/ServicesPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/services/",
  lang: "ru",
  title: "Услуги",
  description:
    "Сайт под ключ, бренд для соцсетей и контент-план, Telegram-боты, SEO и GEO, онлайн-оплата и запись. Соберите свой набор услуг - стоимость и сроки Иван посчитает под него.",
  bilingual: "services",
});

export default function Page() {
  return <ServicesPage lang="ru" />;
}
