"use client";

import { useState } from "react";
import type { Lang } from "@/src/hooks/useLang";
import type { SiteContent } from "../data/site-content";

const labels = {
  en: { copy: "Copy email", copied: "Email copied", failed: "Could not copy email" },
  ru: { copy: "Копировать почту", copied: "Адрес скопирован", failed: "Не удалось скопировать адрес" },
  tj: { copy: "Нусхабардории почта", copied: "Нишонӣ нусхабардорӣ шуд", failed: "Нишонӣ нусхабардорӣ нашуд" },
};

export default function ContactLinks({ contacts, lang }: { contacts: SiteContent["contacts"]; lang: Lang }) {
  const [status, setStatus] = useState("");
  const t = labels[lang];
  const email = contacts.email.replace(/^mailto:/, "");
  const links = [
    [email, contacts.email], ["GitHub", contacts.github], ["LinkedIn", contacts.linkedin],
    ["Telegram", contacts.telegram], ["Instagram", contacts.instagram],
  ];
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus(t.copied);
    } catch {
      setStatus(t.failed);
    }
  }

  return (
    <div className="contact-links-panel">
      <ul className="kn-profile-links">
        {links.filter(([, href]) => href).map(([name, href]) => <li key={name}><a href={href}>{name}</a></li>)}
      </ul>
      <button className="kn-action contact-copy kn-print-hidden" type="button" onClick={copy}>{t.copy}</button>
      <span className="contact-copy-status kn-print-hidden" role="status">{status}</span>
    </div>
  );
}
