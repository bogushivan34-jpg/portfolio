"use client";

import { useEffect, useRef } from "react";
import ContactForm from "@/components/ContactForm";
import { Lang, contact, legalLinks, profile } from "@/data/content";

/*
 * The form toggle carries living vermilion ink instead of a button shell (adapted from the
 * "04 / «РТУТЬ» — Living Vermilion Ink Metaballs" study Ivan picked): a red anchor drop sits at
 * the end of the line, three satellite droplets orbit it restlessly, and on hover (or while the
 * form is open) the ink floods leftwards across the words in gooey metaballs — the label turns
 * white over the flood, then settles back when the pointer leaves.
 *
 * Adaptations for this site, so it stays measured and calm:
 * - no pill, no border, no button box: the toggle stays the plain underlined summary line;
 *   the ink lives in a layer behind the text, sized from the real summary box with the anchor
 *   centred on the "+" glyph (measured from the label box), rebuilt on resize/font load. No 460.
 * - the label's colour flips to white only while the flood covers it (flood > 0.55), driven
 *   from the same loop; the "+" is ordinary text and is never animated or orbited.
 * - one rAF loop, only while the toggle is visible; reduced motion gets a resting anchor disc
 *   and no flood. The goo filter is local to this SVG (filter id "vermilion-goo").
 */

const INK_PAD = 12;
const BOX_H = 68;
const ANCHOR_R = 19;
const ORBIT = [
  { r: 9, orbit: 24, speed: 1.3, yAmp: 18, ySpeed: 1.7 },
  { r: 7, orbit: 18, speed: -1.1, yAmp: 20, ySpeed: 1.4 },
  { r: 6, orbit: 30, speed: 0.8, yAmp: 16, ySpeed: -1.2 },
];
const FLOOD_SURGE = [120, 255, 375];
const FLOOD_R = [58, 64, 66];

export default function Contact({ lang }: { lang: Lang }) {
  const ru = lang === "ru";
  const summaryRef = useRef<HTMLElement>(null);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const anchorRef = useRef<SVGCircleElement>(null);
  const satRefs = [useRef<SVGCircleElement>(null), useRef<SVGCircleElement>(null), useRef<SVGCircleElement>(null)];
  const floodRefs = [useRef<SVGCircleElement>(null), useRef<SVGCircleElement>(null), useRef<SVGCircleElement>(null)];
  const labelRef = useRef<HTMLSpanElement>(null);
  const stateRef = useRef({
    w: 0,
    ax: 0,
    ay: BOX_H / 2,
    mx: 0,
    my: BOX_H / 2,
    cx: 0,
    cy: BOX_H / 2,
    hovered: false,
    flood: 0,
    t: 0,
    raf: 0,
    running: false,
    visible: false,
  });

  useEffect(() => {
    const summary = summaryRef.current;
    const svg = svgRef.current;
    const anchor = anchorRef.current;
    const sats = satRefs.map((r) => r.current);
    const floods = floodRefs.map((r) => r.current);
    if (!summary || !svg || !anchor || sats.some((s) => !s) || floods.some((f) => !f)) return;
    const s = stateRef.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const setCircle = (c: SVGCircleElement | null, x: number, y: number, r: number) => {
      if (!c) return;
      c.setAttribute("cx", x.toFixed(1));
      c.setAttribute("cy", y.toFixed(1));
      c.setAttribute("r", r.toFixed(1));
    };

    const measure = () => {
      const w = Math.round(summary.getBoundingClientRect().width);
      if (!w) return;
      const prevAx = s.ax || w - INK_PAD - ANCHOR_R;
      s.w = w;
      // centre the anchor drop on the "+" glyph itself (its ::after box), not the box edge:
      // the study centres it on the plus, and the plus is inset from the right edge by the gap
      const labelEl = labelRef.current;
      let ax = w - INK_PAD - ANCHOR_R;
      if (labelEl) {
        const sr = summary.getBoundingClientRect();
        const lr = labelEl.getBoundingClientRect();
        const plusW = 16;
        ax = Math.round(lr.right - sr.left) + 10 + plusW / 2;
      }
      s.ax = Math.min(Math.max(ax, ANCHOR_R), w - ANCHOR_R);
      s.ay = BOX_H / 2;
      // keep the cursor drop where it was, proportionally
      if (s.mx) {
        const ratio = prevAx ? s.mx / prevAx : 1;
        s.mx = s.ax * ratio;
      } else {
        s.mx = s.ax;
        s.cx = s.ax;
      }
      svg.setAttribute("viewBox", `0 0 ${w + INK_PAD * 2} ${BOX_H}`);
      svg.setAttribute("width", String(w + INK_PAD * 2));
      svg.setAttribute("height", String(BOX_H));
      svg.style.left = `-${INK_PAD}px`;
      setCircle(anchor, s.ax + INK_PAD, s.ay, ANCHOR_R);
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
      // resting anchor only: no satellites, no flood, no loop
      sats.forEach((c) => c?.setAttribute("r", "0"));
      floods.forEach((c) => c?.setAttribute("r", "0"));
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

    const tick = () => {
      s.t += 0.032;
      const open = detailsRef.current?.open ?? false;
      const target = s.hovered || open ? 1 : 0;
      s.flood += (target - s.flood) * 0.085;
      const flood = s.flood;
      const ax = s.ax + INK_PAD;
      const ay = s.ay;

      // cursor mercury drop, smoothed toward the pointer (parks at the anchor when idle)
      const tx = s.hovered ? s.mx + INK_PAD : ax;
      const ty = s.hovered ? s.my : ay;
      s.cx += (tx - s.cx) * 0.14;
      s.cy += (ty - s.cy) * 0.14;

      ORBIT.forEach((o, i) => {
        const reach = o.orbit + flood * (40 + i * 45);
        const x = ax + Math.cos(s.t * o.speed + i * 2.1) * reach;
        const y = ay + Math.sin(s.t * o.ySpeed + i) * o.yAmp;
        setCircle(sats[i], x, y, o.r + flood * (26 + i * 2));
      });

      setCircle(anchor, ax, ay, ANCHOR_R - 0.5 + Math.sin(s.t * 2.2) * 1.2 + flood * 44);

      FLOOD_SURGE.forEach((surge, i) => {
        const x = ax - flood * surge;
        const y = ay + Math.sin(s.t * (2 - i * 0.25) + i) * 5;
        setCircle(floods[i], x, y, 8 + flood * FLOOD_R[i]);
      });

      // cursor drop: only materialises once the ink is flooding
      const cur = svg.querySelector<SVGCircleElement>(".ink-cursor");
      setCircle(cur, s.hovered ? s.cx : ax, s.hovered ? s.cy : ay, flood * 36);

      // label goes white only when the flood actually covers it
      const label = labelRef.current;
      if (label) label.style.color = flood > 0.55 ? "#ffffff" : "";

      if (s.visible) {
        s.raf = requestAnimationFrame(tick);
      } else {
        s.running = false;
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = summary.getBoundingClientRect();
      if (!r.width) return;
      s.mx = ((e.clientX - r.left) / r.width) * s.w;
      s.my = ((e.clientY - r.top) / r.height) * BOX_H;
      s.hovered = true;
      start();
    };
    const onLeave = () => {
      s.hovered = false;
      start();
    };

    summary.addEventListener("pointermove", onMove);
    summary.addEventListener("pointerleave", onLeave);
    start();

    const io = new IntersectionObserver(
      (entries) => {
        s.visible = entries.some((e) => e.isIntersecting);
        if (s.visible) start();
      },
      { threshold: 0.2 },
    );
    io.observe(summary);

    return () => {
      io.disconnect();
      summary.removeEventListener("pointermove", onMove);
      summary.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
      window.clearTimeout(resizeTimer);
      cancelAnimationFrame(s.raf);
      s.running = false;
      void listed;
    };
    // satRefs/floodRefs are stable refs created above; the effect runs once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const label = contact.formToggle[lang];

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
            <summary ref={summaryRef} className="ink-summary">
              <svg ref={svgRef} className="ink-svg" aria-hidden="true" focusable="false">
                <defs>
                  <filter id="vermilion-goo" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" />
                    <feColorMatrix
                      in="blur"
                      mode="matrix"
                      values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
                      result="goo"
                    />
                    <feComposite in="SourceGraphic" in2="goo" operator="atop" />
                  </filter>
                </defs>
                <g filter="url(#vermilion-goo)" className="ink-group">
                  <circle ref={anchorRef} className="ink-anchor" />
                  <circle ref={satRefs[0]} className="ink-sat" />
                  <circle ref={satRefs[1]} className="ink-sat" />
                  <circle ref={satRefs[2]} className="ink-sat" />
                  <circle ref={floodRefs[0]} className="ink-flood" />
                  <circle ref={floodRefs[1]} className="ink-flood" />
                  <circle ref={floodRefs[2]} className="ink-flood" />
                  <circle className="ink-cursor" r="0" />
                </g>
              </svg>
              <span className="visually-hidden">{label}</span>
              <span className="ink-label" ref={labelRef} aria-hidden="true">
                {label}
              </span>
            </summary>
            <ContactForm lang={lang} />
          </details>
        </div>
      </div>
    </section>
  );
}
