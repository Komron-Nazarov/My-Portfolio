"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import type { Lang } from "@/src/hooks/useLang";
import type { SiteContent } from "../data/site-content";
import ContactLinks from "./ContactLinks";
import ContactIcon from "./ContactIcon";
import BrandLoader from "./BrandLoader";

const copy = {
  en: {
    title: "Contact", headline: "Let’s talk", form: "Write a message", name: "Name", email: "Your email",
    message: "Message", send: "Send message", sending: "Sending…", sent: "Message sent.",
    failed: "Couldn’t send your message. Your draft is still here.", alternative: "Open draft in email", privacy: "How your message is handled",
  },
  ru: {
    title: "Контакты", headline: "На связи", form: "Написать через сайт", name: "Имя", email: "Твоя почта",
    message: "Сообщение", send: "Отправить сообщение", sending: "Отправляем…", sent: "Сообщение отправлено.",
    failed: "Сообщение не отправилось. Черновик сохранён в форме.", alternative: "Открыть черновик в почте", privacy: "Как обрабатываются сообщения",
  },
  tj: {
    title: "Тамос", headline: "Дар тамос", form: "Навиштан аз сомона", name: "Ном", email: "Почтаи шумо",
    message: "Паём", send: "Фиристодани паём", sending: "Паём фиристода мешавад…", sent: "Паём фиристода шуд.",
    failed: "Паём фиристода нашуд. Пешнавис дар форма боқӣ монд.", alternative: "Кушодани пешнавис дар почта", privacy: "Паёмҳо чӣ гуна коркард мешаванд",
  },
};
const messageLimit = 3000;

export default function ContactSection({ lang, intro, contacts, page = false }: { lang: Lang; intro: string; contacts: SiteContent["contacts"]; page?: boolean }) {
  const t = copy[lang];
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [length, setLength] = useState(0);
  const sending = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    sending.current = true;
    setStatus("sending");
    const form = event.currentTarget;
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      if (!response.ok) throw new Error("Message delivery failed");
      form.reset();
      setLength(0);
      setStatus("sent");
    } catch {
      setStatus("failed");
    } finally {
      sending.current = false;
    }
  }

  const form = (
    <form className="kn-contact-form contact-form-panel" onSubmit={submit} aria-label={t.form}>
      <h2>{t.form}</h2>
      <fieldset className="contact-form-fields" disabled={status === "sending"}>
        <input className="contact-honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <label>{t.name}<input name="name" autoComplete="name" required maxLength={80} /></label>
        <label>{t.email}<input name="email" type="email" autoComplete="email" required maxLength={120} /></label>
        <label className="contact-message-field">
          <span>{t.message}</span>
          <textarea name="message" required maxLength={messageLimit} rows={6} onChange={(event) => setLength(event.target.value.length)} />
          <span className="contact-message-count" aria-hidden="true">{length} / {messageLimit}</span>
        </label>
      </fieldset>
      <div className="contact-form-actions">
        <button type="submit" className="contact-send" disabled={status === "sending"}>
          {status === "sending" ? <BrandLoader compact /> : <ContactIcon kind="telegram" />}
          {status === "sending" ? t.sending : t.send}
        </button>
        <p className="kn-form-status" role="status" data-state={status}>
          {status === "sending" && <span className="sr-only">{t.sending}</span>}
          {status === "sent" ? t.sent : status === "failed" ? t.failed : ""}
        </p>
        {status === "failed" && <a className="contact-form-alternative" href={contacts.email} onClick={(event) => {
          const currentForm = event.currentTarget.closest("form");
          if (!currentForm) return;
          const draft = new FormData(currentForm);
          const text = String(draft.get("message") ?? "").trim();
          const name = String(draft.get("name") ?? "").trim();
          event.currentTarget.href = `${contacts.email}?subject=${encodeURIComponent(t.title)}&body=${encodeURIComponent([text, name].filter(Boolean).join("\n\n"))}`;
        }}>{t.alternative} <span aria-hidden="true">↗</span></a>}
        <Link className="contact-form-privacy" href="/privacy">{t.privacy}</Link>
      </div>
    </form>
  );

  return (
    <section id="contact" className={`shell contact-stage ${page ? "contact-stage-page" : "contact-stage-home"}`} aria-labelledby="home-contact">
      <div className="contact-intro">
        {page ? (
          <>
            <p className="contact-kicker">{t.title}</p>
            <h1 id="home-contact">{t.headline}<span aria-hidden="true">.</span></h1>
          </>
        ) : <h2 id="home-contact">{t.title}<span aria-hidden="true">.</span></h2>}
        <p className="contact-intro-text">{intro}</p>
        <ContactLinks contacts={contacts} lang={lang} cards />
      </div>
      {form}
    </section>
  );
}
