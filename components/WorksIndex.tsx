"use client";

import { useEffect, useState } from "react";
import { WORKS_TOKEN_KEY, markOwnBrowser } from "@/lib/track";
import type { Locked } from "@/lib/worksLock";

export interface IndexEntry {
  id: string;
  /** the client's folder in ../Pitches: profi-<id> for Profi leads, else their domain */
  client: string;
  title: string;
  published: string;
  updated: string;
  story: boolean;
  pricing: boolean;
  placeholders: boolean;
}

const STORAGE_KEY = WORKS_TOKEN_KEY;

const bytes = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

async function unlock(locked: Locked, token: string): Promise<IndexEntry[] | null> {
  try {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(token), "PBKDF2", false, ["deriveKey"]);
    const key = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: bytes(locked.salt), iterations: locked.iter, hash: "SHA-256" },
      base,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"],
    );
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(locked.iv) }, key, bytes(locked.data));
    return JSON.parse(new TextDecoder().decode(plain)) as IndexEntry[];
  } catch {
    return null;
  }
}

const readToken = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};
const writeToken = (token: string | null) => {
  try {
    if (token) localStorage.setItem(STORAGE_KEY, token);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* private mode */
  }
};

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });

export default function WorksIndex({ locked }: { locked: Locked | null }) {
  const [state, setState] = useState<"checking" | "locked" | "open">("checking");
  const [entries, setEntries] = useState<IndexEntry[]>([]);
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const open = (list: IndexEntry[]) => {
    setEntries([...list].sort((a, b) => b.updated.localeCompare(a.updated) || b.published.localeCompare(a.published)));
    setState("open");
    markOwnBrowser();
  };

  useEffect(() => {
    if (!locked) return setState("locked");
    const saved = readToken();
    if (!saved) return setState("locked");
    unlock(locked, saved).then((list) => {
      if (list) open(list);
      else {
        writeToken(null);
        setState("locked");
      }
    });
  }, [locked]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!locked) return;
    setBusy(true);
    setWrong(false);
    const value = token.trim();
    const list = await unlock(locked, value);
    setBusy(false);
    if (!list) return setWrong(true);
    writeToken(value);
    setToken("");
    open(list);
  };

  const forget = () => {
    writeToken(null);
    setEntries([]);
    setState("locked");
  };

  const copy = async (id: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/works/${id}/`);
      setCopied(id);
      setTimeout(() => setCopied((c) => (c === id ? null : c)), 1800);
    } catch {
      /* no clipboard access */
    }
  };

  return (
    <div className="page-shell">
      <header className="topbar">
        <a href="/" className="topbar-brand">
          Иван Богуш · сайты, контент, привлечение
        </a>
        <nav aria-label="Навигация">
          <a href="/">На главную</a>
        </nav>
      </header>

      <main className="legal-main">
        <h1>Превью для клиентов</h1>

        {state === "checking" && <p className="mt-6 text-muted">Проверяю доступ…</p>}

        {state === "locked" && !locked && (
          <p className="mt-6">
            Список не собран: при сборке сайта не было токена <code>WORKS_TOKEN</code>. Он задаётся в{" "}
            <code>.env.local</code> и в секретах репозитория (Settings → Secrets and variables → Actions).
          </p>
        )}

        {state === "locked" && locked && (
          <form onSubmit={submit} className="bare-form" style={{ maxWidth: "420px", marginTop: "24px" }}>
            <label className="bare-field-label">
              Токен доступа
              <input
                type="password"
                name="token"
                required
                autoFocus
                autoComplete="current-password"
                spellCheck={false}
                value={token}
                onChange={(e) => {
                  setToken(e.target.value);
                  setWrong(false);
                }}
                aria-invalid={wrong}
                aria-describedby={wrong ? "token-wrong" : undefined}
                className="bare-input"
              />
            </label>
            {wrong && (
              <p id="token-wrong" role="alert" style={{ margin: 0, fontSize: "13px" }}>
                Токен не подошёл.
              </p>
            )}
            <div>
              <button type="submit" disabled={busy} className="bare-submit">
                {busy ? "Проверяю…" : "Открыть список"}
              </button>
            </div>
            <p className="bare-note" style={{ margin: 0 }}>
              Токен сохранится в этом браузере, второй раз вводить не нужно.
            </p>
          </form>
        )}

        {state === "open" && (
          <div style={{ marginTop: "24px" }}>
            <div className="case-head" style={{ marginBottom: "20px" }}>
              <span className="accent-note">{entries.length} превью</span>
              <button type="button" onClick={forget} className="bare-option">
                Забыть токен в этом браузере
              </button>
            </div>

            {entries.length === 0 ? (
              <p>Пока ни одного превью.</p>
            ) : (
              <ul className="works-list">
                {entries.map((e) => (
                  <li key={e.id} className="works-row">
                    <div className="works-main">
                      <a href={`/works/${e.id}/`} target="_blank" rel="noopener" style={{ fontWeight: 500 }}>
                        {e.title}
                      </a>
                      <p style={{ marginTop: "5px", fontSize: "15.5px", color: "var(--ink-2)" }}>
                        {e.client} · /works/{e.id}
                        {" · "}
                        {e.updated !== e.published
                          ? `обновлено ${formatDate(e.updated)}, опубликовано ${formatDate(e.published)}`
                          : `опубликовано ${formatDate(e.published)}`}
                        {e.placeholders ? " · заглушки вместо фото" : ""}
                        {!e.story ? " · без истории" : ""}
                        {e.pricing ? " · своя цена" : ""}
                      </p>
                    </div>
                    <div className="works-actions">
                      <button type="button" onClick={() => copy(e.id)} className="bare-option">
                        {copied === e.id ? "Скопировано" : "Скопировать ссылку"}
                      </button>
                      <a href={`/works/${e.id}/`} target="_blank" rel="noopener">
                        Открыть ↗
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
