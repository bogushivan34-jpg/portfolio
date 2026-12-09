"use client";

import { useEffect, useRef, useState } from "react";
import Plans, { Prepayments } from "@/components/Plans";
import { Lang, form, formatPrice, legalLinks, preview as t, prices, profile, quoted, type Tier } from "@/data/content";
import type { Work } from "@/data/works";
import { submitForm } from "@/lib/submit";

export type PopupView = "feedback" | "pricing";
type Status = "idle" | "sending" | "sent" | "failed";

const tabLabels: Record<PopupView, Record<Lang, string>> = {
  pricing: { ru: "Стоимость", en: "Pricing" },
  feedback: { ru: "Отзыв по макету", en: "Feedback" },
};

const fieldClass =
  "mt-2 w-full rounded-[10px] border border-[rgba(21,19,16,0.42)] bg-white px-3 py-2.5 text-[15px] text-[#151310] placeholder:text-[#8A857B] focus:border-[#151310] focus:outline-none";

const linkClass =
  "text-[#151310] underline decoration-[rgba(21,19,16,0.42)] decoration-1 underline-offset-[3px] transition-colors hover:decoration-[#151310]";

/*
 * Full-height right-edge architectural drawer for Pricing ("Смета") and Feedback.
 * On desktop the client's site remains visible and scrollable on the left; on narrow screens
 * (< 680px) the sheet anchors from top: 48px with a soft elevation shadow.
 */
export default function PreviewPopup({
  work,
  lang,
  view,
  onSelect,
  onClose,
}: {
  work: Work;
  lang: Lang;
  view: PopupView;
  onSelect: (view: PopupView) => void;
  onClose: () => void;
}) {
  const sheet = useRef<HTMLElement>(null);

  useEffect(() => {
    sheet.current?.focus({ preventScroll: true });
  }, []);

  const title = { feedback: t.feedback.title, pricing: t.pricing.title }[view][lang];

  return (
    <aside
      ref={sheet}
      tabIndex={-1}
      role="dialog"
      aria-modal="false"
      aria-label={title}
      className="pv-sheet-in fixed bottom-0 right-0 top-12 z-40 flex w-screen flex-col bg-white shadow-[0_-8px_32px_rgba(21,19,16,0.12)] outline-none min-[681px]:top-0 min-[681px]:w-[min(460px,100vw)] min-[681px]:shadow-[-12px_0_36px_rgba(21,19,16,0.10),-2px_0_8px_rgba(21,19,16,0.04)]"
    >
      <div className="flex shrink-0 items-baseline justify-between gap-4 px-5 pb-4 pt-5">
        <div className="flex gap-5 text-[15px]" role="tablist">
          <button
            type="button"
            role="tab"
            id="pvTabPricing"
            aria-selected={view === "pricing"}
            onClick={() => onSelect("pricing")}
            className={`border-b-2 pb-1 font-medium transition-colors ${
              view === "pricing"
                ? "border-[#E63B1F] text-[#151310]"
                : "border-transparent text-[#8A857B] hover:text-[#151310]"
            }`}
          >
            {tabLabels.pricing[lang]}
          </button>
          <button
            type="button"
            role="tab"
            id="pvTabFeedback"
            aria-selected={view === "feedback"}
            onClick={() => onSelect("feedback")}
            className={`border-b-2 pb-1 font-medium transition-colors ${
              view === "feedback"
                ? "border-[#E63B1F] text-[#151310]"
                : "border-transparent text-[#8A857B] hover:text-[#151310]"
            }`}
          >
            {tabLabels.feedback[lang]}
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close[lang]}
          title={t.close[lang]}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[17px] leading-none text-[#5C574F] transition-colors hover:bg-[#151310] hover:text-white"
        >
          ×
        </button>
      </div>

      <div
        role="tabpanel"
        aria-labelledby={view === "pricing" ? "pvTabPricing" : "pvTabFeedback"}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-12 pt-2"
      >
        {view === "pricing" ? <PricingInfo work={work} lang={lang} /> : <Feedback work={work} lang={lang} />}
      </div>
    </aside>
  );
}

function Feedback({ work, lang }: { work: Work; lang: Lang }) {
  const f = t.feedback;
  const [status, setStatus] = useState<Status>("idle");
  const [values, setValues] = useState({ message: "", name: "", contact: "", website: "" });
  const [consent, setConsent] = useState(false);
  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  const plainText = [
    `${work.title[lang]} - ivanbogush.ru/works/${work.id}`,
    "",
    values.message,
    ...(values.name ? ["", `${f.name[lang]}: ${values.name}`] : []),
    ...(values.contact ? [`${f.contact[lang]}: ${values.contact}`] : []),
  ]
    .join("\n")
    .trim();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await submitForm({
        kind: "feedback",
        work: { id: work.id, title: work.title.ru },
        ...values,
        consent,
        lang,
      });
      setStatus(res.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  };

  if (status === "sent") {
    return (
      <div role="status">
        <p className="text-[18px] font-semibold text-[#151310]">{f.sentTitle[lang]}</p>
        <p className="mt-3 text-[15px] leading-[1.55] text-[#5C574F]">{f.sentText[lang]}</p>
        <button
          type="button"
          className={`${linkClass} mt-5 text-[15px]`}
          onClick={() => {
            setValues({ message: "", name: values.name, contact: values.contact, website: "" });
            setStatus("idle");
          }}
        >
          {f.another[lang]}
        </button>
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div role="alert">
        <p className="text-[18px] font-semibold text-[#151310]">{f.failTitle[lang]}</p>
        <p className="mt-3 text-[15px] leading-[1.55] text-[#5C574F]">{f.failText[lang]}</p>
        <pre className="mt-4 whitespace-pre-wrap rounded-[10px] border border-[rgba(21,19,16,0.14)] bg-white p-4 font-sans text-[14.5px] leading-[1.55] text-[#151310]">
          {plainText}
        </pre>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-[15px]">
          <a
            href={`${profile.telegramUrl}?text=${encodeURIComponent(plainText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="pv-btn-ink"
          >
            {form.viaTelegram[lang]}
          </a>
          <a
            href={`mailto:${profile.email}?subject=${encodeURIComponent(f.mailSubject[lang])}&body=${encodeURIComponent(plainText)}`}
            className={linkClass}
          >
            {form.viaEmail[lang]}
          </a>
          <button type="button" onClick={() => setStatus("idle")} className="text-[#8A857B] hover:text-[#151310]">
            {form.back[lang]}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-5">
      <p className="m-0 text-[15px] leading-[1.55] text-[#5C574F]">{f.lead[lang]}</p>

      <label className="grid gap-0 text-[15px] font-medium text-[#151310]">
        <span>
          {f.message[lang]} <span aria-hidden="true">*</span>
        </span>
        <textarea
          required
          rows={6}
          maxLength={3000}
          placeholder={f.messageHint[lang]}
          value={values.message}
          onChange={set("message")}
          className={`${fieldClass} resize-y`}
        />
      </label>

      <label className="grid gap-0 text-[15px] font-medium text-[#151310]">
        <span>
          {f.name[lang]} <span className="text-[#8A857B]">· {f.optional[lang]}</span>
        </span>
        <input maxLength={120} autoComplete="name" value={values.name} onChange={set("name")} className={fieldClass} />
      </label>

      <label className="grid gap-0 text-[15px] font-medium text-[#151310]">
        <span>
          {f.contact[lang]} <span className="text-[#8A857B]">· {f.optional[lang]}</span>
        </span>
        <input
          maxLength={120}
          placeholder={f.contactHint[lang]}
          value={values.contact}
          onChange={set("contact")}
          className={fieldClass}
        />
      </label>

      {/* Honeypot: hidden from people, bots fill it in */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={values.website}
        onChange={set("website")}
        className="hidden"
        aria-hidden="true"
      />

      <label className="flex cursor-pointer items-start gap-2.5 text-[14px] leading-[1.5] text-[#5C574F]">
        <input
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-1 h-4 w-4 shrink-0 accent-[#E63B1F]"
        />
        <span>
          {form.consentBefore[lang]}
          <a href="/consent" target="_blank" className={linkClass}>
            {form.consentLink[lang]}
          </a>
          {form.consentMiddle[lang]}
          <a href="/privacy" target="_blank" className={linkClass}>
            {form.privacyLink[lang]}
          </a>
          {form.consentAfter[lang]}
        </span>
      </label>

      <div>
        <button type="submit" disabled={status === "sending"} className="pv-btn-ink">
          {status === "sending" ? f.sending[lang] : f.submit[lang]}
        </button>
      </div>
    </form>
  );
}

function PricingInfo({ work, lang }: { work: Work; lang: Lang }) {
  const p = t.pricing;
  /* a price agreed for this client; without it, the three standard plans */
  const pricing = work.pricing;

  const telegramText = `${p.telegramText[lang]}${work.title[lang]} (ivanbogush.ru/works/${work.id})`;
  const telegram = (text: string) => `${profile.telegramUrl}?text=${encodeURIComponent(text)}`;
  const choose = (tier: Tier) =>
    telegram(`${telegramText}. ${p.chooseText[lang]} ${quoted(tier.name[lang], lang)} - ${formatPrice(tier.price, lang)}.`);

  return (
    <div>
      {pricing ? (
        <div className="est-custom">
          <p className="est-custom-label">{p.priceLabel[lang]}</p>
          {pricing.price ? (
            <p className="est-custom-price">{pricing.price[lang]}</p>
          ) : (
            <p className="est-custom-note">{p.priceOnCall[lang]}</p>
          )}
          {pricing.timeline && (
            <>
              <p className="est-custom-sub">{p.timelineLabel[lang]}</p>
              <p className="m-0 text-[15.5px] leading-[1.5] text-[#151310]">{pricing.timeline[lang]}</p>
            </>
          )}
          <p className="est-custom-sub">{p.includesLabel[lang]}</p>
          <ul className="est-features !mb-0">
            {pricing.includes.map((item, j) => (
              <li key={j}>
                <span>{item[lang]}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          <div className="est-intro">
            <span>{p.optionsLabel[lang]}</span>
            <span>{lang === "ru" ? "Нажмите на вариант или «Выбрать»" : "Click an option or “Choose”"}</span>
          </div>
          <Plans lang={lang} hrefFor={choose} />
        </>
      )}

      {/* Steps, 1/3 prepayment table, official self-employed details, domain note - plain prose now */}
      <div className="est-ledger">
        <p className="est-ledger-title">{p.stepsLabel[lang]}</p>
        <ol className="est-steps">
          {p.steps.map((step, idx) => {
            const list = step.prepayment && !pricing;
            return (
              <li key={idx}>
                {idx + 1}. {step.text[lang]}
                {list && ":"}
                {list && <Prepayments lang={lang} />}
              </li>
            );
          })}
        </ol>

        <div className="est-official">
          <span>
            {p.official.status[lang]} {profile.inn}.{" "}
            <a href={profile.statusCheckUrl} target="_blank" rel="noopener noreferrer">
              {p.official.check[lang]}
            </a>
          </span>
          <span>{p.official.pay[lang]}</span>
          <span>{p.official.receipt[lang]}</span>
          {!pricing && <span>{prices.domainNote[lang]}</span>}
        </div>
      </div>

      <div className="est-contact">
        <a href={telegram(telegramText)} target="_blank" rel="noopener noreferrer" className="pv-btn-ink">
          {p.telegramCta[lang]} ↗
        </a>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <a href={profile.phoneHref} className="whitespace-nowrap">
          {profile.phone}
        </a>
        <a href="/" target="_blank" rel="noopener">
          {t.menu.home[lang]} ↗
        </a>
      </div>

      <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-[rgba(21,19,16,0.14)] pt-4 text-[14.5px] text-[#8A857B]">
        {legalLinks.slice(0, 2).map((item) => (
          <a key={item.href} href={item.href} target="_blank" className={`${linkClass} !text-[#8A857B] hover:!text-[#151310]`}>
            {item.label[lang]}
          </a>
        ))}
      </p>
    </div>
  );
}
