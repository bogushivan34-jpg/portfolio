import type { Metadata } from "next";
import ServicesPage from "@/components/store/ServicesPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/en/services/",
  lang: "en",
  title: "Services",
  description:
    "A website done for you, a social brand and content plan, Telegram bots, SEO and GEO, online payment and booking. Put together your own set - Ivan works out the cost and timing for it.",
  bilingual: "services",
});

export default function Page() {
  return <ServicesPage lang="en" />;
}
