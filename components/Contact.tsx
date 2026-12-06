"use client";

import { useEffect, useRef, useState } from "react";
import ContactForm from "@/components/ContactForm";
import { Lang, contact, legalLinks, profile } from "@/data/content";

interface FocusBox {
  x: number;
  y: number;
  w: number;
  h: number;
  fading: boolean;
}

const HOP_FRAMES = 11;
const HOP_MS = 70;
const HOLD_MS = 1500;
const FADE_MS = 450;

export default function Contact({ lang }: { lang: Lang }) {
  const ru = lang === "ru";
  const sectionRef = useRef<HTMLElement>(null);
  const summaryRef = useRef<HTMLElement>(null);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const triggeredRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const [focusBox, setFocusBox] = useState<FocusBox | null>(null);

  const clearTimers = () => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  };

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const summaryEl = summaryRef.current;
    if (!sectionEl || !summaryEl || typeof IntersectionObserver === "undefined") return;

    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      timersRef.current.push(id);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || triggeredRef.current) return;
        triggeredRef.current = true;
        observer.disconnect();

        if (detailsRef.current?.open) return;

        const sRect = sectionEl.getBoundingClientRect();
        const bRect = summaryEl.getBoundingClientRect();
        if (sRect.width === 0 || bRect.width === 0) return;

        const start = {
          l: 0,
          t: 10,
          r: sRect.width,
          b: sRect.height + 8,
        };
        const padX = 10;
        const padY = 7;
        const end = {
          l: Math.max(0, bRect.left - sRect.left - padX),
          t: Math.max(0, bRect.top - sRect.top - padY),
          r: Math.min(sRect.width, bRect.right - sRect.left + padX),
          b: Math.min(sRect.height + 10, bRect.bottom - sRect.top + padY),
        };

        const startFade = (delayAfterFinal: number) => {
          schedule(() => {
            setFocusBox((prev) => (prev ? { ...prev, fading: true } : null));
            schedule(() => setFocusBox(null), FADE_MS);
          }, delayAfterFinal);
        };

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setFocusBox({
            x: end.l,
            y: end.t,
            w: end.r - end.l,
            h: end.b - end.t,
            fading: false,
          });
          startFade(HOLD_MS);
          return;
        }

        for (let i = 0; i < HOP_FRAMES; i += 1) {
          const p = i / (HOP_FRAMES - 1);
          const ease = 1 - Math.pow(1 - p, 1.6);
          const l = Math.round(start.l + (end.l - start.l) * ease);
          const t = Math.round(start.t + (end.t - start.t) * ease);
          const r = Math.round(start.r + (end.r - start.r) * ease);
          const b = Math.round(start.b + (end.b - start.b) * ease);

          schedule(() => {
            setFocusBox({
              x: l,
              y: t,
              w: Math.max(24, r - l),
              h: Math.max(20, b - t),
              fading: false,
            });
          }, i * HOP_MS);
        }

        startFade((HOP_FRAMES - 1) * HOP_MS + HOLD_MS);
      },
      { threshold: 0.85, rootMargin: "0px 0px -24px 0px" },
    );

    observer.observe(summaryEl);

    return () => {
      observer.disconnect();
      clearTimers();
    };
  }, []);

  const handleToggle = () => {
    if (detailsRef.current?.open) {
      clearTimers();
      setFocusBox(null);
    }
  };

  return (
    <section id="contact" ref={sectionRef} className="section-block contact-section">
      {focusBox && (
        <span
          aria-hidden="true"
          className="contact-focus-rect"
          data-fading={focusBox.fading ? "true" : undefined}
          style={{
            transform: `translate3d(${focusBox.x}px, ${focusBox.y}px, 0)`,
            width: `${focusBox.w}px`,
            height: `${focusBox.h}px`,
          }}
        />
      )}

      <header className="section-head">
        <h2>{contact.title[lang]}</h2>
        <span className="section-meta">{contact.orDirect[lang]}</span>
      </header>

      <p className="contact-lead">{contact.lead[lang]}</p>

      <div className="contact-side">
        <dl className="contact-dl">
          <div className="contact-row">
            <dt>{contact.telegramLabel[lang]}</dt>
            <dd>
              <a href={profile.telegramUrl} target="_blank" rel="noopener noreferrer">
                {profile.telegram} ↗
              </a>
            </dd>
          </div>
          <div className="contact-row">
            <dt>{contact.emailLabel[lang]}</dt>
            <dd>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </dd>
          </div>
          <div className="contact-row">
            <dt>{contact.phoneLabel[lang]}</dt>
            <dd>
              <a href={profile.phoneHref}>{profile.phone}</a>
            </dd>
          </div>
          <div className="contact-row">
            <dt>{contact.requisitesLabel[lang]}</dt>
            <dd>
              {profile.legalName[lang]}, {profile.taxStatus[lang]}
              {"\u00a0"}· {ru ? "ИНН" : "INN"}
              {"\u00a0"}
              {profile.inn}
            </dd>
          </div>
          <div className="contact-row">
            <dt>{contact.docsLabel[lang]}</dt>
            <dd className="contact-docs">
              {legalLinks.map((item) => (
                <a key={item.href} href={item.href}>
                  {item.label[lang]}
                </a>
              ))}
              {contact.legalInRussian[lang] && <span>{contact.legalInRussian[lang]}</span>}
            </dd>
          </div>
        </dl>

        <details ref={detailsRef} className="contact-disclosure" onToggle={handleToggle}>
          <summary ref={summaryRef}>{contact.formToggle[lang]}</summary>
          <ContactForm lang={lang} />
        </details>
      </div>
    </section>
  );
}

export function Footer({ lang }: { lang: Lang }) {
  return (
    <footer className="site-footer">
      <span>
        {profile.name[lang]} · {profile.location[lang]}
      </span>
      <span>{contact.disclaimer[lang]}</span>
    </footer>
  );
}
