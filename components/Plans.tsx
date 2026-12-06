"use client";

import { useState } from "react";
import { FeatureText } from "@/components/Hint";
import { Lang, formatPrice, prepayment, prices, quoted, type Tier } from "@/data/content";
import "./plans.css";

const chooseWord: Record<Lang, string> = { ru: "Выбрать", en: "Choose" };
const prepayWord: Record<Lang, string> = { ru: "предоплата", en: "prepayment" };

/*
 * Prepayment breakdown (1/3 of each tier's price) rendered inside the off-axis
 * ledger in PreviewPopup.tsx.
 */
export function Prepayments({ lang }: { lang: Lang }) {
  return (
    <table className="est-prepay-table">
      <tbody>
        {prices.tiers.map((tier) => (
          <tr key={tier.id}>
            <td>{tier.name[lang]}</td>
            <td>{formatPrice(prepayment(tier.price), lang)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/*
 * Architectural estimate ("Смета") for the three tiers in the right-edge preview drawer.
 * Zero SaaS chrome: hairline-separated specification blocks, plain dashes, and direct Telegram CTAs.
 */
export default function Plans({
  lang,
  hrefFor,
}: {
  lang: Lang;
  hrefFor: (tier: Tier) => string;
}) {
  const [picked, setPicked] = useState<string>(prices.tiers[0]?.id ?? "");

  return (
    <ul className="est-tiers">
      {prices.tiers.map((tier) => {
        const base = prices.tiers.find((t) => t.id === tier.extends);
        const isPicked = picked === tier.id;

        return (
          <li
            key={tier.id}
            className={`est-tier${isPicked ? " is-picked" : ""}`}
            onClick={() => setPicked(tier.id)}
          >
            <div className="est-tier-head">
              <h3 className="est-tier-name">{tier.name[lang]}</h3>
              <div className="est-tier-price">
                <strong>{formatPrice(tier.price, lang)}</strong>
                <span>
                  {prepayWord[lang]} {formatPrice(prepayment(tier.price), lang)}
                </span>
              </div>
            </div>

            <ul className="est-features">
              {base && (
                <li className="est-base">
                  <span>
                    {prices.everythingIn[lang]} {quoted(base.name[lang], lang)}, {prices.plus[lang]}:
                  </span>
                </li>
              )}
              {tier.features.map((feature, j) => (
                <li key={j}>
                  <span>
                    <FeatureText feature={feature} lang={lang} />
                    {feature.optional && <span className="est-opt">{prices.optional[lang]}</span>}
                  </span>
                </li>
              ))}
            </ul>

            <div className="est-tier-foot">
              <a
                href={hrefFor(tier)}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
              >
                {chooseWord[lang]} {quoted(tier.name[lang], lang)} ↗
              </a>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
