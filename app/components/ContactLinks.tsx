"use client";

import { useState } from "react";
import type { Lang } from "@/src/hooks/useLang";
import type { SiteContent } from "../data/site-content";

const labels = {
  en: { email: "Email", chat: "Telegram", copy: "Copy email", copied: "Email copied", failed: "Could not copy email", copyShort: "Copy" },
  ru: { email: "Почта", chat: "Telegram", copy: "Скопировать адрес", copied: "Адрес скопирован", failed: "Не удалось скопировать адрес", copyShort: "Копировать" },
  tj: { email: "Почта", chat: "Telegram", copy: "Нусхабардории нишонӣ", copied: "Нишонӣ нусхабардорӣ шуд", failed: "Нишонӣ нусхабардорӣ нашуд", copyShort: "Нусха" },
};

export default function ContactLinks({ contacts, lang }: { contacts: SiteContent["contacts"]; lang: Lang; cards?: boolean }) {
  const [status, setStatus] = useState<"copied" | "failed" | null>(null);
  const t = labels[lang];
  const email = contacts.email.replace(/^mailto:/, "");
  const handle = (href: string) => href.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "");
  const channels = [
    { name: "Telegram", href: contacts.telegram },
    { name: "LinkedIn", href: contacts.linkedin },
    { name: "GitHub", href: contacts.github },
  ].filter(({ href }) => href);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div>
      <ul className="lg-channels">
        <li>
          <a href={contacts.email}><span><small>{t.email}</small><strong>{email}</strong></span><span className="lg-arrow" aria-hidden="true">↗</span></a>
          <button type="button" className="lg-copy" onClick={copy} aria-label={t.copy}>{status === "copied" ? "✓" : t.copyShort}</button>
        </li>
        {channels.map(({ name, href }) => (
          <li key={name}>
            <a href={href} rel="me"><span><small>{name}</small><strong>{handle(href)}</strong></span><span className="lg-arrow" aria-hidden="true">↗</span></a>
          </li>
        ))}
      </ul>
      <p className="sr-only" role="status">{status ? t[status] : ""}</p>
    </div>
  );
}
