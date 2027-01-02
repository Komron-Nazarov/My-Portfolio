"use client";

import { useState, type PointerEvent } from "react";
import type { Lang } from "@/src/hooks/useLang";
import type { SiteContent } from "../data/site-content";
import ContactIcon from "./ContactIcon";

const labels = {
  en: { channel: "Telegram Channel", email: "Email", copy: "Copy email", copied: "Email copied", failed: "Could not copy email" },
  ru: { channel: "Канал в Telegram", email: "Почта", copy: "Скопировать адрес", copied: "Адрес скопирован", failed: "Не удалось скопировать адрес" },
  tj: { channel: "Канали Telegram", email: "Почта", copy: "Нусхабардории нишонӣ", copied: "Нишонӣ нусхабардорӣ шуд", failed: "Нишонӣ нусхабардорӣ нашуд" },
};

function followPointer(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse") return;
  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();
  card.style.setProperty("--channel-x", `${event.clientX - bounds.left}px`);
  card.style.setProperty("--channel-y", `${event.clientY - bounds.top}px`);
}

export default function ContactLinks({ contacts, lang, cards = false }: { contacts: SiteContent["contacts"]; lang: Lang; cards?: boolean }) {
  const [status, setStatus] = useState<"copied" | "failed" | null>(null);
  const t = labels[lang];
  const email = contacts.email.replace(/^mailto:/, "");
  const profiles = [
    { name: "LinkedIn", kind: "linkedin", href: contacts.linkedin },
    { name: "GitHub", kind: "github", href: contacts.github },
    { name: "Instagram", kind: "instagram", href: contacts.instagram },
  ] as const;
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  }

  if (cards) return (
    <div className="contact-channels">
      <div className="contact-channel contact-channel-email" onPointerMove={followPointer}>
        <a className="contact-channel-link" href={contacts.email}>
          <ContactIcon kind="email" />
          <span className="contact-channel-text">
            <span className="contact-channel-name">{t.email}</span>
            <span className="contact-channel-detail">{email}</span>
          </span>
        </a>
        <button type="button" className="contact-channel-copy" onClick={copy} aria-label={t.copy} title={t.copy}>
          <ContactIcon kind={status === "copied" ? "check" : "copy"} />
        </button>
        <span className="contact-channel-status" role="status">{status ? t[status] : ""}</span>
      </div>
      {contacts.telegram && (
        <div className="contact-channel contact-channel-telegram" onPointerMove={followPointer}>
          <a className="contact-channel-link" href={contacts.telegram} target="_blank" rel="noreferrer">
            <ContactIcon kind="telegram" />
            <span className="contact-channel-text">
              <span className="contact-channel-name">Telegram</span>
              <span className="contact-channel-detail">{contacts.telegram.replace(/^https?:\/\/t\.me\//, "@")}</span>
            </span>
            <span className="contact-channel-arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      )}
      <ul className="contact-socials">
        {profiles.filter(({ href }) => href).map(({ name, href, kind }) => (
          <li key={name}><a href={href}><ContactIcon kind={kind} />{name}<span className="contact-social-arrow" aria-hidden="true">↗</span></a></li>
        ))}
        <li>
          <a href="https://t.me/KNazarovLife">
            <ContactIcon kind="telegram" />{t.channel}<span className="contact-social-arrow" aria-hidden="true">↗</span>
          </a>
        </li>
      </ul>
    </div>
  );

  const links = [[email, contacts.email], ["Telegram", contacts.telegram], ...profiles.map(({ name, href }) => [name, href])];

  return (
    <div className="contact-links-panel">
      <ul className="kn-profile-links">
        {links.filter(([, href]) => href).map(([name, href]) => <li key={name}><a href={href}>{name}</a></li>)}
      </ul>
      <button className="kn-action contact-copy kn-print-hidden" type="button" onClick={copy}>{t.copy}</button>
      <span className="contact-copy-status kn-print-hidden" role="status">{status ? t[status] : ""}</span>
    </div>
  );
}
