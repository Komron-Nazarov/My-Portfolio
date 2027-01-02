"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { openEmail } from "@/src/email";
import type { Lang } from "@/src/hooks/useLang";
import ContactIcon from "./ContactIcon";
import BrandLoader from "./BrandLoader";

const copy = {
  en: {
    title: "Contacts", form: "Write a message", to: "To", name: "Name", email: "Your email",
    message: "Message", send: "Send message", sending: "Sending…", sent: "Message sent.",
    failed: "The message was not sent. Your text is still in the form.", many: "Too many messages from this address. Try again in an hour.", alternative: "Send it by email", consent: "I agree to the processing of my name, email and message so I can get a reply.", privacy: "More",
  },
  ru: {
    title: "Контакты", form: "Написать через сайт", to: "Кому", name: "Имя", email: "Ваша почта",
    message: "Сообщение", send: "Отправить сообщение", sending: "Отправляется…", sent: "Сообщение отправлено.",
    failed: "Сообщение не отправилось. Текст остался в форме.", many: "Слишком много сообщений подряд. Попробуйте через час.", alternative: "Отправить письмом", consent: "Согласен на обработку имени, почты и сообщения для ответа.", privacy: "Подробнее",
  },
  tj: {
    title: "Тамос", form: "Навиштан аз сомона", to: "Ба кӣ", name: "Ном", email: "Почтаи шумо",
    message: "Паём", send: "Фиристодани паём", sending: "Паём фиристода мешавад…", sent: "Паём фиристода шуд.",
    failed: "Паём фиристода нашуд. Матн дар шакл боқӣ монд.", many: "Паёмҳо аз ҳад зиёданд. Баъд аз як соат кӯшиш кунед.", alternative: "Фиристодан бо нома", consent: "Ба коркарди ном, почта ва паёмам барои гирифтани ҷавоб розӣ ҳастам.", privacy: "Муфассал",
  },
};
const messageLimit = 3000;

// Loaded by WriteDialog when it opens for the first time. The dialog keeps it mounted after closing,
// so a text that was started is still there.
export default function WriteForm({ lang, recipient, onSent, onLeave }: { lang: Lang; recipient: string; onSent: () => void; onLeave: () => void }) {
  const t = copy[lang];
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed" | "many">("idle");
  const [length, setLength] = useState(0);
  const sending = useRef(false);
  const first = useRef<HTMLInputElement>(null);

  // On a phone the keyboard would cover the form before it is read.
  useEffect(() => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) first.current?.focus();
  }, []);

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
      if (!response.ok) {
        setStatus(response.status === 429 ? "many" : "failed");
        return;
      }
      form.reset();
      setLength(0);
      setStatus("sent");
      onSent();
    } catch {
      setStatus("failed");
    } finally {
      sending.current = false;
    }
  }

  return (
    <form className="kn-contact-form contact-form-panel" method="post" action="/api/contact" onSubmit={submit} aria-labelledby="write-title">
      <h2 id="write-title">{t.form}</h2>
      <p className="write-to">
        <span className="write-to-photo"><Image src="/images/komron-nazarov.webp" alt="" width={128} height={128} quality={90} /></span>
        <span><small>{t.to}</small> {recipient}</span>
      </p>
      <fieldset className="contact-form-fields" disabled={status === "sending"}>
        <input className="contact-honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <label>{t.name}<input ref={first} name="name" autoComplete="name" required maxLength={100} /></label>
        <label>{t.email}<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
        <label className="contact-message-field">
          <span>{t.message}</span>
          <textarea name="message" required maxLength={messageLimit} rows={6} onChange={(event) => setLength(event.target.value.length)} />
          <span className="contact-message-count" aria-hidden="true">{length} / {messageLimit}</span>
        </label>
        <div className="contact-consent">
          <input id="contact-consent" name="consent" type="checkbox" value="yes" required />
          <p><label htmlFor="contact-consent">{t.consent}</label> <Link href="/privacy" onClick={onLeave}>{t.privacy}</Link></p>
        </div>
      </fieldset>
      <div className="contact-form-actions">
        <button type="submit" className="contact-send" disabled={status === "sending"}>
          {status === "sending" ? <BrandLoader compact /> : <ContactIcon kind="email" />}
          {status === "sending" ? t.sending : t.send}
        </button>
        <p className="kn-form-status" role="status" data-state={status === "many" ? "failed" : status}>
          {status === "sending" && <span className="sr-only">{t.sending}</span>}
          {status === "sent" || status === "failed" || status === "many" ? t[status] : ""}
        </p>
        {(status === "failed" || status === "many") && <button type="button" className="contact-form-alternative" onClick={(event) => {
          const draft = new FormData(event.currentTarget.form!);
          const text = ["message", "name"].map((key) => String(draft.get(key) ?? "").trim()).filter(Boolean).join("\n\n");
          openEmail(t.title, text);
        }}>{t.alternative}</button>}
      </div>
    </form>
  );
}
