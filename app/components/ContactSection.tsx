"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import type { Lang } from "@/src/hooks/useLang";
import type { SiteContent } from "../data/site-content";
import ContactLinks from "./ContactLinks";

const copy = {
  en: {
    index: "05", title: "Contact", headline: "Let’s talk", form: "Write a message", name: "Name", email: "Your email",
    message: "Message", send: "Send message", sending: "Sending…", sent: "Message sent. Thank you!",
    failed: "Couldn’t send your message. Your draft is still here.", alternative: "Open draft in email",
    consent: "By sending the form you agree that your name, email and message are processed to reply to you, as described in the", privacy: "privacy policy",
  },
  ru: {
    index: "05", title: "Контакты", headline: "На связи", form: "Написать сообщение", name: "Имя", email: "Ваш email",
    message: "Сообщение", send: "Отправить", sending: "Отправляем…", sent: "Сообщение отправлено. Спасибо!",
    failed: "Сообщение не отправилось. Черновик сохранён в форме.", alternative: "Открыть черновик в почте",
    consent: "Отправляя форму, вы соглашаетесь на обработку имени, email и текста сообщения для ответа вам, как описано в", privacy: "политике конфиденциальности",
  },
  tj: {
    index: "05", title: "Тамос", headline: "Дар тамос", form: "Навиштани паём", name: "Ном", email: "Почтаи шумо",
    message: "Паём", send: "Фиристодан", sending: "Фиристода мешавад…", sent: "Паём фиристода шуд. Ташаккур!",
    failed: "Паём фиристода нашуд. Пешнавис дар форма боқӣ монд.", alternative: "Кушодани пешнавис дар почта",
    consent: "Бо фиристодани форма шумо ба коркарди ном, почта ва матни паём барои ҷавоб ба шумо розӣ мешавед, тавре ки дар", privacy: "сиёсати махфият",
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

  const Heading = page ? "h1" : "h2";

  return (
    <section id="contact" className={page ? "lg-page" : "lg-section"} aria-labelledby="home-contact">
      <div className="lg-container lg-contact">
        <div className="lg-contact-intro">
          <p className="lg-eyebrow">{page ? t.title : `${t.index} / ${t.title}`}</p>
          <Heading id="home-contact">{t.headline}</Heading>
          <p className="lg-lead">{intro}</p>
          <ContactLinks contacts={contacts} lang={lang} cards />
        </div>
        <form className="lg-form" onSubmit={submit} aria-label={t.form}>
          <h2>{t.form}</h2>
          <fieldset disabled={status === "sending"}>
            <input className="lg-honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <label>{t.name}<input name="name" autoComplete="name" required maxLength={80} /></label>
            <label>{t.email}<input name="email" type="email" autoComplete="email" required maxLength={120} /></label>
            <label className="lg-wide">
              <span>{t.message}</span>
              <textarea name="message" required maxLength={messageLimit} rows={6} onChange={(event) => setLength(event.target.value.length)} />
              <span className="lg-count" aria-hidden="true">{length} / {messageLimit}</span>
            </label>
          </fieldset>
          <p className="lg-consent">{t.consent} <Link className="lg-link" href="/privacy">{t.privacy}</Link>.</p>
          <div className="lg-form-foot">
            <button type="submit" className="lg-btn lg-btn-primary" disabled={status === "sending"}>{status === "sending" ? t.sending : t.send}</button>
            {status === "failed" && <a className="lg-link" href={contacts.email} onClick={(event) => {
              const currentForm = event.currentTarget.closest("form");
              if (!currentForm) return;
              const draft = new FormData(currentForm);
              const text = String(draft.get("message") ?? "").trim();
              const name = String(draft.get("name") ?? "").trim();
              event.currentTarget.href = `${contacts.email}?subject=${encodeURIComponent(t.title)}&body=${encodeURIComponent([text, name].filter(Boolean).join("\n\n"))}`;
            }}>{t.alternative} <span aria-hidden="true">↗</span></a>}
          </div>
          <p className="lg-form-status" role="status" data-state={status}>
            {status === "sending" && <span className="sr-only">{t.sending}</span>}
            {status === "sent" ? t.sent : status === "failed" ? t.failed : ""}
          </p>
        </form>
      </div>
    </section>
  );
}
