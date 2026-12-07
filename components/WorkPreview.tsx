"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PreviewNote, { END, TOP, buildNotes } from "@/components/PreviewNote";
import PreviewPopup, { type PopupView } from "@/components/PreviewPopup";
import { Lang, preview as t, profile } from "@/data/content";
import type { Work } from "@/data/works";
import { currentAnchor, findAnchor } from "@/lib/siteFrame";
import { markOwnBrowser, trackClick } from "@/lib/track";

/** How long the client stays on a part of the site before its note comes up, so a fast scroll doesn't flash them. */
const SETTLE_MS = 450;
/** The first note waits until the site has been seen for a moment. */
const FIRST_MS = 2500;
/** The closing note waits a little at the end of the site, so the last chapter's note can be read. */
const END_MS = 1500;
/** After the client steps to a note, the site scrolls there: the notes it passes on the way are skipped. */
const STEP_QUIET_MS = 1200;

const dockLabels = {
  notes: { ru: "Заметки", en: "Notes" },
  pricing: { ru: "Стоимость", en: "Pricing" },
  feedback: { ru: "Отзыв", en: "Feedback" },
} satisfies Record<string, Record<Lang, string>>;

/*
 * A client's site concept inside the portfolio. The site fills the whole viewport; what Ivan has to say
 * appears as a crisp margin slip above a bottom-right architectural dock bar, changing as the client scrolls.
 * Clicking Стоимость or Отзыв opens a full-height right-edge drawer while keeping the client's site visible
 * and scrollable on desktop.
 */
export default function WorkPreview({ work }: { work: Work }) {
  const [lang, setLang] = useState<Lang>("ru");
  const [open, setOpen] = useState<PopupView | null>(null);
  const [place, setPlace] = useState<{ anchor: string | null; end: boolean }>({ anchor: null, end: false });
  const [shown, setShown] = useState<string | null>(null); // the note in the corner
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set()); // notes the client closed
  // notes folded into one line: the client's choice, kept from note to note; on a phone they start folded
  const [folded, setFolded] = useState(false);

  const frame = useRef<HTMLIFrameElement>(null);
  const pricingBtn = useRef<HTMLButtonElement>(null);
  const feedbackBtn = useRef<HTMLButtonElement>(null);
  const firstNote = useRef(true);
  const quietUntil = useRef(0);
  const clicked = useRef(false);

  const notes = useMemo(() => buildNotes(work, lang), [work, lang]);
  const anchors = useMemo(() => notes.map((n) => n.anchor).filter((a): a is string => !!a), [notes]);
  // a client's concept is built into /previews/<id>/; the sample shows a page of this site, in the same language
  const src = work.site ? `${work.site}${lang === "en" ? "?lang=en" : ""}` : `/previews/${work.id}/index.html`;

  const onFirstClick = useCallback(() => {
    if (clicked.current) return;
    clicked.current = true;
    trackClick({ id: work.id, title: work.title.ru });
  }, [work.id, work.title.ru]);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    // ?me: a link from Ivan's bot. This browser is his, and its clicks are never reported (lib/track.ts)
    if (query.has("me")) markOwnBrowser();
    if (query.get("lang") === "en") setLang("en");
    setFolded(window.matchMedia("(max-width: 680px)").matches);
    // ?open=pricing: the link from the offer and the payment page opens straight on the plans and prices
    if (query.get("open") === "pricing") setOpen("pricing");
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Register any first click on the outer preview page (corner notes, dock, drawer).
  useEffect(() => {
    const handle = () => {
      onFirstClick();
      window.removeEventListener("click", handle, true);
    };
    window.addEventListener("click", handle, { capture: true });
    return () => window.removeEventListener("click", handle, true);
  }, [onFirstClick]);

  const openRef = useRef(open);
  openRef.current = open;

  const close = useCallback(() => {
    const current = openRef.current;
    setOpen(null);
    if (current === "pricing") pricingBtn.current?.focus({ preventScroll: true });
    else if (current === "feedback") feedbackBtn.current?.focus({ preventScroll: true });
  }, []);

  // Esc closes the drawer, wherever the focus is: on this page or inside the site
  const onKey = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && openRef.current) close();
    },
    [close],
  );
  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onKey]);

  // follow the site's scroll and catch any first click inside the previewed site iframe
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    let detach = () => {};
    const attach = () => {
      detach();
      let win: Window, doc: Document;
      try {
        win = el.contentWindow!;
        doc = el.contentDocument!;
        if (!doc?.body || win.location.href === "about:blank") return;
      } catch {
        return; // not our own page: no notes or iframe click capture
      }
      let raf = 0;
      const measure = () => {
        raf = 0;
        const max = doc.documentElement.scrollHeight - win.innerHeight;
        const end = max > 0 && win.scrollY >= max - 4;
        const anchor = anchors.length ? currentAnchor(win, doc, anchors) : null;
        setPlace((p) => (p.end === end && p.anchor === anchor ? p : { anchor, end }));
      };
      const onScroll = () => {
        if (!raf) raf = win.requestAnimationFrame(measure);
      };
      const onFrameClick = () => {
        onFirstClick();
        win.removeEventListener("click", onFrameClick, true);
      };
      win.addEventListener("scroll", onScroll, { passive: true });
      win.addEventListener("resize", onScroll);
      win.addEventListener("click", onFrameClick, { capture: true });
      win.addEventListener("keydown", onKey);
      measure();
      detach = () => {
        win.removeEventListener("scroll", onScroll);
        win.removeEventListener("resize", onScroll);
        win.removeEventListener("click", onFrameClick, true);
        win.removeEventListener("keydown", onKey);
        if (raf) win.cancelAnimationFrame(raf);
      };
    };
    el.addEventListener("load", attach);
    attach();
    return () => {
      el.removeEventListener("load", attach);
      detach();
    };
  }, [anchors, onFirstClick, onKey]);

  // the note the site's position calls for: the closing one at the end, a chapter's in its part, else the lead
  const placed = useMemo(() => {
    if (place.end) return "end";
    const chapter = place.anchor ? notes.find((n) => n.anchor === place.anchor) : undefined;
    if (chapter) return chapter.key;
    return notes[0].key === "lead" ? "lead" : null;
  }, [place, notes]);

  useEffect(() => {
    const wait = firstNote.current ? FIRST_MS : placed === "end" ? END_MS : SETTLE_MS;
    const timer = setTimeout(
      () => {
        if (Date.now() < quietUntil.current) return; // the site is still scrolling to a note the client chose
        firstNote.current = false;
        setShown(placed);
      },
      Math.max(wait, quietUntil.current - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [placed]);

  const scrollSite = useCallback((to: string) => {
    try {
      const win = frame.current?.contentWindow;
      const doc = frame.current?.contentDocument;
      if (!win || !doc) return;
      const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      if (to === TOP) win.scrollTo({ top: 0, behavior });
      else if (to === END) win.scrollTo({ top: doc.documentElement.scrollHeight, behavior });
      else findAnchor(doc, to)?.scrollIntoView({ behavior, block: "start" });
    } catch {
      /* not our own page */
    }
  }, []);

  const step = (index: number) => {
    const note = notes[index];
    if (!note) return;
    quietUntil.current = Date.now() + STEP_QUIET_MS;
    firstNote.current = false;
    setShown(note.key);
    setHidden((h) => {
      if (!h.has(note.key)) return h;
      const rest = new Set(h);
      rest.delete(note.key);
      return rest;
    });
    if (note.to) scrollSite(note.to);
  };

  const hide = (key: string) => setHidden((h) => new Set(h).add(key));

  const showNotes = () => {
    setOpen(null);
    setHidden(new Set());
    setFolded(false);
    firstNote.current = false;
    setShown((s) => s ?? placed ?? notes[0].key);
  };

  const index = shown ? notes.findIndex((n) => n.key === shown) : -1;
  const note = index >= 0 && !hidden.has(notes[index].key) && !open ? notes[index] : null;

  const toggleNotes = () => {
    if (open) {
      showNotes();
      return;
    }
    if (note) {
      hide(note.key);
    } else {
      showNotes();
    }
  };

  const dockButtonClass = (active: boolean) =>
    `flex-1 min-[681px]:flex-none inline-flex items-center justify-center rounded-none border-r border-[rgba(17,17,17,0.14)] px-[11px] last:border-r-0 transition-colors ${
      active
        ? "bg-[#111111] text-white"
        : "bg-white text-[#525252] hover:bg-[#f5f5f5] hover:text-[#111111]"
    }`;

  return (
    <div className="fixed inset-0 overflow-hidden bg-white">
      <iframe
        ref={frame}
        src={src}
        title={`${t.frameTitle[lang]}: ${work.title[lang]}`}
        className="block h-full w-full border-0 bg-white"
      />

      {/* Corner stack: curator's margin slip above the sharp bottom-right dock bar */}
      <div className="pointer-events-none fixed bottom-3 left-3 right-3 z-30 flex max-w-[calc(100vw-24px)] flex-col items-stretch gap-2 min-[681px]:bottom-5 min-[681px]:left-auto min-[681px]:right-5 min-[681px]:items-end">
        {/* stays in place while notes come and go, so a screen reader reads each new one */}
        <div aria-live="polite" className="flex w-full justify-end min-[681px]:w-auto">
          {note && (
            <PreviewNote
              key={note.key}
              note={note}
              index={index}
              count={notes.length}
              lang={lang}
              collapsed={folded}
              onToggle={() => setFolded((f) => !f)}
              onStep={step}
              onHide={() => hide(note.key)}
              onFeedback={() => setOpen("feedback")}
              onPricing={() => setOpen("pricing")}
            />
          )}
        </div>

        <div
          role="toolbar"
          aria-label={t.menu.open[lang]}
          className="pointer-events-auto inline-flex items-stretch justify-between rounded-none bg-white text-[12.5px] leading-none shadow-[0_10px_30px_rgba(17,17,17,0.12),0_1px_3px_rgba(17,17,17,0.06)] min-[681px]:justify-start"
        >
          <div className="inline-flex shrink-0 items-center gap-2 border-r border-[rgba(17,17,17,0.14)] p-1 text-[#111111] min-[681px]:pr-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/ivan_bogush_avatar.jpg"
              alt=""
              width={26}
              height={26}
              className="block h-[26px] w-[26px] shrink-0 rounded-none bg-[#111111] object-cover grayscale contrast-[1.06]"
            />
            <span className="hidden min-[681px]:inline">{profile.name[lang]}</span>
          </div>

          {work.story && (
            <button
              type="button"
              onClick={toggleNotes}
              aria-pressed={Boolean(note)}
              className={dockButtonClass(Boolean(note))}
            >
              {dockLabels.notes[lang]}
            </button>
          )}
          <button
            ref={pricingBtn}
            type="button"
            onClick={() => setOpen((o) => (o === "pricing" ? null : "pricing"))}
            aria-pressed={open === "pricing"}
            className={dockButtonClass(open === "pricing")}
          >
            {dockLabels.pricing[lang]}
          </button>
          <button
            ref={feedbackBtn}
            type="button"
            onClick={() => setOpen((o) => (o === "feedback" ? null : "feedback"))}
            aria-pressed={open === "feedback"}
            className={dockButtonClass(open === "feedback")}
          >
            {dockLabels.feedback[lang]}
          </button>
        </div>
      </div>

      {open && (
        <PreviewPopup
          work={work}
          lang={lang}
          view={open}
          onSelect={setOpen}
          onClose={close}
        />
      )}
    </div>
  );
}
