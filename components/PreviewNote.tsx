"use client";

import { Lang, preview as t } from "@/data/content";
import type { Work } from "@/data/works";

/** Where a note takes the site when the client steps to it: the top, the very end, or a story anchor. */
export const TOP = "@top";
export const END = "@end";

export interface Note {
  key: string;
  title: string;
  /** the one line a phone shows before the note is opened (the lead's `nudge`) */
  teaser?: string;
  text: string[];
  seen?: string;
  sources?: string[];
  /** the part of the site this note is about: it pops up when that part is in view */
  anchor?: string;
  /** where stepping to this note scrolls the site */
  to?: string;
  /** the closing note, which carries the feedback and pricing buttons */
  end?: boolean;
  /** the site still has stand-in pictures: said small on the first note */
  draft?: boolean;
}

/**
 * The story as a row of short notes: the lead, one per chapter, and a closing one with the way to answer.
 * A work without a story still gets the closing note, so the client is asked what they think.
 */
export function buildNotes(work: Work, lang: Lang): Note[] {
  const s = work.story;
  const notes: Note[] = [];
  if (s) {
    notes.push({ key: "lead", title: s.title, teaser: s.nudge, text: s.lead, to: TOP });
    s.chapters.forEach((c, i) =>
      notes.push({ key: `c${i}`, title: c.title, text: c.text, seen: c.seen, anchor: c.anchor, to: c.anchor }),
    );
  }
  notes.push({
    key: "end",
    end: true,
    title: s?.closing?.title ?? t.notes.endTitle[lang],
    text: s?.closing?.text ?? [t.notes.endText[lang]],
    sources: s?.sources,
    to: END,
  });
  if (work.placeholders) notes[0].draft = true;
  return notes;
}

const iconButton =
  "grid h-7 w-7 shrink-0 place-items-center rounded-full text-[14px] leading-none text-[#5C574F] transition-colors hover:bg-[#151310] hover:text-white disabled:cursor-default disabled:opacity-25";

/*
 * Curator's margin slip in the corner of the site above the dock bar: sharp 0px edges,
 * pure #ffffff surface, borderless with a soft drop shadow.
 * Folds into a single hairline strip on demand or on mobile.
 */
export default function PreviewNote({
  note,
  index,
  count,
  lang,
  collapsed,
  onToggle,
  onStep,
  onHide,
  onFeedback,
  onPricing,
}: {
  note: Note;
  index: number;
  count: number;
  lang: Lang;
  /** folded into one line */
  collapsed: boolean;
  onToggle: () => void;
  onStep: (index: number) => void;
  onHide: () => void;
  onFeedback: () => void;
  onPricing: () => void;
}) {
  const n = t.notes;
  const counter = `${index + 1} / ${count}`;
  const ariaCounter = `${index + 1} ${n.of[lang]} ${count}`;

  return (
    <section
      aria-label={`${n.note[lang]} ${ariaCounter}`}
      className="note-in pointer-events-auto w-full max-w-[calc(100vw-24px)] rounded-2xl bg-white shadow-[0_12px_36px_rgba(21,19,16,0.14),0_2px_8px_rgba(21,19,16,0.06)] sm:w-[352px]"
    >
      <div
        className={`flex items-center justify-between gap-2 pl-4 pr-2.5 text-[14px] leading-[1.3] text-[#5C574F] ${
          collapsed ? "py-2" : "border-b border-[rgba(21,19,16,0.14)] py-1.5"
        }`}
      >
        {collapsed ? (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={false}
            title={n.unfold[lang]}
            className="min-w-0 flex-1 truncate text-left text-[14px] text-[#151310]"
          >
            {note.teaser ?? note.title}
          </button>
        ) : (
          <span>{counter}</span>
        )}

        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => onStep(index - 1)}
            disabled={index === 0}
            aria-label={n.prev[lang]}
            title={n.prev[lang]}
            className={iconButton}
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => onStep(index + 1)}
            disabled={index === count - 1}
            aria-label={n.next[lang]}
            title={n.next[lang]}
            className={iconButton}
          >
            →
          </button>
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={!collapsed}
            aria-label={collapsed ? n.unfold[lang] : n.fold[lang]}
            title={collapsed ? n.unfold[lang] : n.fold[lang]}
            className={iconButton}
          >
            {collapsed ? "+" : "−"}
          </button>
          <button
            type="button"
            onClick={onHide}
            aria-label={n.hide[lang]}
            title={n.hide[lang]}
            className={iconButton}
          >
            ×
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="max-h-[min(340px,50vh)] overflow-y-auto overscroll-contain px-4 pb-4 pt-3.5">
          <p className="mb-2 text-[15.5px] font-semibold leading-[1.3] text-[#151310]">{note.title}</p>

          {note.text.map((p, i) => (
            <p key={i} className={`${i > 0 ? "mt-2.5" : ""} text-[14.5px] leading-[1.55] text-[#5C574F]`}>
              {p}
            </p>
          ))}

          {note.seen && (
            <p className="mt-3 border-l-2 border-[rgba(21,19,16,0.42)] pl-3 text-[14px] leading-[1.5] text-[#5C574F]">
              <span className="mb-1 block text-[13.5px] font-medium text-[#8A857B]">{n.seen[lang]}</span>
              {note.seen}
            </p>
          )}

          {note.draft && <p className="mt-3 text-[14px] leading-[1.5] text-[#8A857B]">{t.placeholders[lang]}</p>}

          {note.end && (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2.5 border-t border-[rgba(21,19,16,0.14)] pt-2.5">
              <button
                type="button"
                onClick={onFeedback}
                className="rounded-full bg-[#151310] px-4 py-2 text-[14px] font-medium leading-[1.2] text-white transition-colors hover:bg-[#E63B1F]"
              >
                {n.toFeedback[lang]}
              </button>
              <button
                type="button"
                onClick={onPricing}
                className="text-[14px] font-medium text-[#151310] underline decoration-[rgba(21,19,16,0.42)] decoration-1 underline-offset-[3px] transition-colors hover:decoration-[#E63B1F]"
              >
                {n.toPricing[lang]} →
              </button>
            </div>
          )}

          {note.sources && note.sources.length > 0 && (
            <details className="mt-3 border-t border-[rgba(21,19,16,0.14)] pt-3 text-[13.5px] leading-[1.5] text-[#8A857B]">
              <summary className="cursor-pointer hover:text-[#151310]">{n.sources[lang]}</summary>
              <ul className="mt-1.5 space-y-1">
                {note.sources.map((src, i) => (
                  <li key={i}>{src}</li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
    </section>
  );
}
