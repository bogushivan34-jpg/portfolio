"use client";

import About from "@/components/About";
import Approach from "@/components/Approach";
import Contact, { Footer } from "@/components/Contact";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Reviews from "@/components/Reviews";
import Work from "@/components/Work";
import { useLang } from "@/lib/useLang";

export default function Home() {
  const [lang, toggleLang] = useLang();

  return (
    <div className="page-shell">
      <Header lang={lang} onToggleLang={toggleLang} />
      <main>
        <Hero lang={lang} />
        <Work lang={lang} />
        <Reviews lang={lang} />
        <Approach lang={lang} />
        <About lang={lang} />
        <Contact lang={lang} />
      </main>
      <Footer lang={lang} />
    </div>
  );
}
