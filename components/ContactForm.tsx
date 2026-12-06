"use client";

import { useState } from "react";
import { Lang, form as t, profile } from "@/data/content";
import { submitForm } from "@/lib/submit";

type Status = "idle" | "sending" | "sent" | "failed" | "limited";

const empty = { name: "", contact: "", profession: "", message: "", website: "" };

export default function ContactForm({ lang }: { lang: Lang }) {
  const [status, setStatus] = useState<Status>("idle");
  const [values, setValues] = useState(empty);
  const [needs, setNeeds] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);

  const set = (key: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));
  const toggleNeed = (id: string) => setNeeds((n) => (n.includes(id) ? n.filter((x) => x !== id) : [...n, id]));

  const needLabels = t.needs.filter((n) => needs.includes(n.id)).map((n) => n.label[lang]);
  const plainText = [
    `${t.name[lang]}: ${values.name}`,
    `${t.contact[lang]}: ${values.contact}`,
    values.profession && `${t.profession[lang]}: ${values.profession}`,
    needLabels.length > 0 && `${t.needsLabel[lang]}: ${needLabels.join(", ")}`,
    values.message && `${t.message[lang]}: ${values.message}`,
  ]
    .filter(Boolean)
    .join("\n");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await submitForm({ ...values, needs: needLabels, consent, lang });
      setStatus(res.ok ? "sent" : res.status === 429 ? "limited" : "failed");
    } catch {
      setStatus("failed");
    }
  };

  if (status === "sent") {
    return (
      <div className="bare-form" role="status">
        <p style={{ margin: 0, fontWeight: 500 }}>{t.sentTitle[lang]}</p>
        <p className="note">{t.sentText[lang]}</p>
        <div>
          <button
            type="button"
            className="bare-option"
            onClick={() => {
              setValues(empty);
              setNeeds([]);
              setConsent(false);
              setStatus("idle");
            }}
          >
            {t.sendAnother[lang]}
          </button>
        </div>
      </div>
    );
  }

  if (status === "failed" || status === "limited") {
    return (
      <div className="bare-form" role="alert">
        <p style={{ margin: 0, fontWeight: 500 }}>{t.failTitle[lang]}</p>
        <p className="note">{status === "limited" ? t.rateLimited[lang] : t.failText[lang]}</p>
        <pre className="bare-pre">{plainText}</pre>
        <div className="bare-actions">
          <a
            href={`${profile.telegramUrl}?text=${encodeURIComponent(plainText)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.viaTelegram[lang]} ↗
          </a>
          <a
            href={`mailto:${profile.email}?subject=${encodeURIComponent(t.mailSubject[lang])}&body=${encodeURIComponent(plainText)}`}
          >
            {t.viaEmail[lang]}
          </a>
          <button type="button" onClick={() => setStatus("idle")} className="bare-option">
            {t.back[lang]}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="bare-form">
      <div className="bare-form-grid">
        <label className="bare-field-label">
          {t.name[lang]} *
          <input
            required
            maxLength={120}
            autoComplete="name"
            value={values.name}
            onChange={set("name")}
            className="bare-input"
          />
        </label>
        <label className="bare-field-label">
          {t.contact[lang]} *
          <input
            required
            maxLength={120}
            value={values.contact}
            onChange={set("contact")}
            className="bare-input"
          />
        </label>
      </div>

      <label className="bare-field-label">
        {t.profession[lang]}
        <input
          maxLength={120}
          placeholder={t.professionHint[lang]}
          value={values.profession}
          onChange={set("profession")}
          className="bare-input"
        />
      </label>

      <fieldset className="bare-fieldset">
        <legend>{t.needsLabel[lang]}</legend>
        <div className="bare-options">
          {t.needs.map((n) => {
            const on = needs.includes(n.id);
            return (
              <button
                key={n.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggleNeed(n.id)}
                className="bare-option"
              >
                {n.label[lang]}
              </button>
            );
          })}
        </div>
      </fieldset>

      <label className="bare-field-label">
        {t.message[lang]}
        <textarea
          rows={4}
          maxLength={3000}
          placeholder={t.messageHint[lang]}
          value={values.message}
          onChange={set("message")}
          className="bare-input resize-y"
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

      <label className="bare-consent">
        <input
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
        />
        <span>
          {t.consentBefore[lang]}
          <a href="/consent" target="_blank" rel="noopener noreferrer">
            {t.consentLink[lang]}
          </a>
          {t.consentMiddle[lang]}
          <a href="/privacy" target="_blank" rel="noopener noreferrer">
            {t.privacyLink[lang]}
          </a>
          {t.consentAfter[lang]}
        </span>
      </label>

      <div className="bare-actions">
        <button type="submit" disabled={status === "sending"} className="bare-submit">
          {status === "sending" ? t.sending[lang] : t.submit[lang]}
        </button>
        <span className="bare-note">
          {t.replyNote[lang]} · * {t.required[lang]}
        </span>
      </div>
    </form>
  );
}
