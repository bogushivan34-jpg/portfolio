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
  path: "/en/",
  lang: "en",
  title: "Ivan Bogush - websites, content and customer acquisition",
  description:
    "Websites, content and acquisition channels as one system for small projects and independent professionals. Cases with numbers: Trouvère (113 paying subscribers, no ads), the ArtЛогос music school, Southern Sky of Tavrida, ProDostoyanie.Crimea. Moscow and remote.",
  bilingual: "home",
  absoluteTitle: true,
});

/* The home page in English: the same sections, built at the same time, in their own HTML. */
export default function HomeEn() {
  return (
    <div className="page-shell">
      <JsonLd data={homeGraph("en")} />
      <Header lang="en" />
      <main id="main">
        <Hero lang="en" />
        <Work lang="en" />
        <p className="work-cta">
          Need a website that brings customers rather than just sitting online?{" "}
          <a href="/en/services/" className="link">
            See what the services include
          </a>{" "}
          - I'll work out the cost and timing for your task.
        </p>
        <Reviews lang="en" />
        <Approach lang="en" />
        <About lang="en" />
        <Contact lang="en" />
      </main>
      <Footer lang="en" />
    </div>
  );
}
