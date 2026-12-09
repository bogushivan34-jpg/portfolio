"use client";

import { useEffect, useRef } from "react";
import ContactForm from "@/components/ContactForm";
import { Lang, contact, legalLinks, profile } from "@/data/content";

/*
 * The form toggle carries a plucked string instead of the old hopping rectangle (adapted from the
 * "03 / Plucked String" study Ivan picked): a 1.5px rule under the words with a small node that
 * follows the pointer while hovering, turns accent-red under tension, and springs back with a
 * damped oscillation when released or clicked. Letters near the cursor lift and tint.
 *
 * Two adaptations from the study, for this site:
 * - measured, not fixed: the SVG viewBox is the real summary box (width from the inline-flex
 *   summary, height 60 with the string line at y=30), rebuilt on resize and font load. No 780.
 * - calm by default: no endless idle pings, no mono hint, no blinking diamond. The string rests
 *   as a plain ink rule (the underline's job) and only speaks when touched. The "+" stays a
 *   plain part of the line and is never animated.
 * Reduced motion: no rAF loop at all - the string is a static rule and hover does nothing.
 */

const STRING_H = 60;
const STRING_Y = 30;
const STIFFNESS = 0.24;
const DAMPING = 0.87;
const MAX_PULL = 26;
const PULSE_MS = 2800;

export default function Contact({ lang }: { lang: Lang }) {
  const ru = lang === "ru";
  const summaryRef = useRef<HTMLElement>(null);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const nodeRef = useRef<SVGCircleElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const stateRef = useRef({
    w: 0,
    cx: 0,
    cy: STRING_Y,
    velY: 0,
    dragging: false,
    raf: 0,
    lastPulse: 0,
    running: false,
    visible: false,
  });

  useEffect(() => {
    const summary = summaryRef.current;
    const svg = svgRef.current;
    const path = pathRef.current;
    const node = nodeRef.current;
    if (!summary || !svg || !path || !node) return;
    const s = stateRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const measure = () => {
      const w = Math.round(summary.getBoundingClientRect().width);
      if (!w) return;
      s.w = w;
      s.cx = Math.min(Math.max(s.cx || w / 2, 0), w);
      svg.setAttribute("viewBox", `0 0 ${w} ${STRING_H}`);
      svg.setAttribute("width", String(w));
      svg.setAttribute("height", String(STRING_H));
      path.setAttribute("d", `M 0 ${STRING_Y} Q ${s.cx.toFixed(1)} ${s.cy.toFixed(1)} ${w} ${STRING_Y}`);
      node.setAttribute("cx", s.cx.toFixed(1));
      node.setAttribute("cy", (STRING_Y + (s.cy - STRING_Y) * 0.5).toFixed(1));
    };
    measure();

    let listed: (() => void) | null = null;
    if (document.fonts && document.fonts.ready) {
      listed = () => measure();
      document.fonts.ready.then(listed).catch(() => {});
    }
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(measure, 120);
    };
    window.addEventListener("resize", onResize);

    if (reduce) {
      return () => {
        window.removeEventListener("resize", onResize);
        window.clearTimeout(resizeTimer);
      };
    }

    const start = () => {
      if (s.running) return;
      s.running = true;
      s.raf = requestAnimationFrame(tick);
    };

    const tick = (t: number) => {
      const w = s.w;
      if (!w) {
        s.running = false;
        return;
      }

      // one gentle seismograph ping every PULSE_MS while untouched, at rest, and the form is closed
      const formOpen = detailsRef.current?.open ?? false;
      if (!formOpen && !s.dragging && Math.abs(s.cy - STRING_Y) < 0.2 && Math.abs(s.velY) < 0.2 && t - s.lastPulse > PULSE_MS) {
        s.lastPulse = t;
        s.cx = w * (0.31 + Math.random() * 0.38);
        s.velY = (Math.random() > 0.5 ? 1 : -1) * 5.2;
      }

      if (!s.dragging) {
        const force = (STRING_Y - s.cy) * STIFFNESS;
        s.velY = (s.velY + force) * DAMPING;
        s.cy += s.velY;
        if (Math.abs(s.cy - STRING_Y) < 0.05 && Math.abs(s.velY) < 0.05) {
          s.cy = STRING_Y;
          s.velY = 0;
        }
      }

      const energy = Math.min(1, Math.abs(s.cy - STRING_Y) / 14);
      path.setAttribute("d", `M 0 ${STRING_Y} Q ${s.cx.toFixed(1)} ${s.cy.toFixed(1)} ${w} ${STRING_Y}`);
      // style, not the stroke attribute: var() only resolves through CSSOM
      path.style.stroke = energy > 0.22 ? "var(--accent)" : "var(--ink)";
      node.setAttribute("cx", s.cx.toFixed(1));
      node.setAttribute("cy", (STRING_Y + (s.cy - STRING_Y) * 0.5).toFixed(1));
      node.setAttribute("opacity", energy > 0.05 ? "1" : "0");

      // the loop lives only while the toggle is on screen (see the observer below):
      // off-screen it stops, so an idle page costs no frames
      if (s.visible) {
        s.raf = requestAnimationFrame(tick);
      } else {
        s.running = false;
      }
    };

    const clearLetters = () => {
      const label = labelRef.current;
      if (!label) return;
      label.querySelectorAll<HTMLElement>(".pluck-char").forEach((c) => {
        c.style.transform = "";
        c.style.color = "";
      });
    };

    const onMove = (e: PointerEvent) => {
      const r = summary.getBoundingClientRect();
      if (!r.width) return;
      const nx = ((e.clientX - r.left) / r.width) * s.w;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 44;
      s.cx = Math.max(0, Math.min(s.w, nx));
      s.cy = STRING_Y + Math.max(-MAX_PULL, Math.min(MAX_PULL, ny));
      s.velY = 0;
      s.dragging = true;
      start();

      const label = labelRef.current;
      if (label) {
        label.querySelectorAll<HTMLElement>(".pluck-char").forEach((c) => {
          const cr = c.getBoundingClientRect();
          const dist = Math.abs(e.clientX - (cr.left + cr.width / 2));
          const lift = Math.max(0, 1 - dist / 95);
          c.style.transform = `translateY(${(-lift * 5).toFixed(1)}px) skewX(${(-lift * 10).toFixed(1)}deg)`;
          c.style.color = lift > 0.55 ? "var(--accent)" : "";
        });
      }
    };

    const release = (impulse = 0) => {
      s.dragging = false;
      s.velY += impulse;
      clearLetters();
      start();
    };

    const onLeave = () => release(0);
    const onClick = () => {
      s.cx = s.w * 0.5;
      s.cy = STRING_Y + MAX_PULL;
      release(-12);
    };

    summary.addEventListener("pointermove", onMove);
    summary.addEventListener("pointerleave", onLeave);
    summary.addEventListener("click", onClick);
    start();

    // run the spring only while the toggle is visible; a pulse is due on every entry
    const io = new IntersectionObserver(
      (entries) => {
        s.visible = entries.some((e) => e.isIntersecting);
        if (s.visible) {
          s.lastPulse = performance.now() - PULSE_MS + 300;
          start();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(summary);

    return () => {
      io.disconnect();
      summary.removeEventListener("pointermove", onMove);
      summary.removeEventListener("pointerleave", onLeave);
      summary.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(resizeTimer);
      cancelAnimationFrame(s.raf);
      s.running = false;
      void listed;
    };
  }, []);

  const label = contact.formToggle[lang];
  const chars = label.split("").map((ch, i) => (
    <span key={i} className="pluck-char" aria-hidden="true">
      {ch === " " ? "\u00a0" : ch}
    </span>
  ));

  return (
    <section id="contact" className="section-block contact-section">
      <header className="section-head">
        <h2>{contact.title[lang]}</h2>
        <span className="section-meta">{contact.orDirect[lang]}</span>
      </header>

      <div className="contact-layout">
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

          <details ref={detailsRef} className="contact-disclosure">
            <summary ref={summaryRef} className="pluck-summary">
              <span className="visually-hidden">{label}</span>
              <span className="pluck-label" ref={labelRef} aria-hidden="true">
                {chars}
              </span>
              <svg ref={svgRef} className="pluck-string" aria-hidden="true" focusable="false">
                <path ref={pathRef} className="pluck-path" fill="none" strokeWidth="1.5" />
                <circle ref={nodeRef} className="pluck-node" r="3.5" opacity="0" />
              </svg>
            </summary>
            <ContactForm lang={lang} />
          </details>
        </div>
      </div>
    </section>
  );
}
