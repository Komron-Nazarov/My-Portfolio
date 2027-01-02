"use client";

import { useState, type PointerEvent } from "react";
import { openEmail, useEmail } from "@/src/email";
import type { Lang } from "@/src/hooks/useLang";
import type { SiteContent } from "../data/site-content";
import ContactIcon from "./ContactIcon";

const labels = {
  en: { channel: "Telegram channel", email: "Email", write: "Write an email", copy: "Copy", copied: "Address copied", failed: "Could not copy the address" },
  ru: { channel: "Канал в Telegram", email: "Почта", write: "Написать письмо", copy: "Скопировать", copied: "Адрес скопирован", failed: "Не удалось скопировать адрес" },
  tj: { channel: "Канали Telegram", email: "Почта", write: "Навиштани нома", copy: "Нусхабардорӣ", copied: "Нишонӣ нусхабардорӣ шуд", failed: "Нишонӣ нусхабардорӣ нашуд" },
};

function followPointer(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse") return;
  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();
  card.style.setProperty("--channel-x", `${event.clientX - bounds.left}px`);
  card.style.setProperty("--channel-y", `${event.clientY - bounds.top}px`);
}

export default function ContactLinks({ contacts, lang, formLabel, cards = false }: { contacts: SiteContent["contacts"]; lang: Lang; formLabel?: string; cards?: boolean }) {
  const [status, setStatus] = useState<"copied" | "failed" | null>(null);
  const t = labels[lang];
  const email = useEmail();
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
      {email && (
        <div className="contact-channel contact-channel-email" onPointerMove={followPointer}>
          <div className="contact-channel-link">
            <ContactIcon kind="email" />
            <span className="contact-channel-text">
              <span className="contact-channel-name">{t.email}</span>
              <span className="contact-channel-detail">{email}</span>
            </span>
          </div>
          <div className="contact-email-actions">
            <button type="button" onClick={() => openEmail()}>{t.write}</button>
            <button type="button" onClick={copy}>{t.copy}</button>
          </div>
          <span className="contact-channel-status" role="status">{status ? t[status] : ""}</span>
        </div>
      )}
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
        {/* Only on a phone, where the button of the header is inside the menu. */}
        {formLabel && <li className="contact-social-form"><a href="/contact#write"><ContactIcon kind="email" />{formLabel}<span className="contact-social-arrow" aria-hidden="true">↗</span></a></li>}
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

  const links = [["Telegram", contacts.telegram], ...profiles.map(({ name, href }) => [name, href])];

  return (
    <div className="contact-links-panel">
      <ul className="kn-profile-links">
        {links.filter(([, href]) => href).map(([name, href]) => <li key={name}><a href={href}>{name}</a></li>)}
      </ul>
      {email && <button className="kn-action contact-copy" type="button" onClick={() => openEmail()}>{t.write}</button>}
      {email && <button className="kn-action contact-copy" type="button" onClick={copy}>{t.copy}: {email}</button>}
      <span className="contact-copy-status" role="status">{status ? t[status] : ""}</span>
    </div>
  );
}
