"use client";

import { useRef, useState, type FormEvent } from "react";
import type { Lang } from "@/src/hooks/useLang";
import type { SiteContent } from "../data/site-content";
import ContactLinks from "./ContactLinks";

const copy = {
  en: { title: "Contact", name: "Name", email: "Email", message: "Message", send: "Send message", sending: "Sending…", sent: "Message sent.", failed: "The message could not be sent. Try again or contact me directly." },
  ru: { title: "Контакты", name: "Имя", email: "Электронная почта", message: "Сообщение", send: "Отправить сообщение", sending: "Отправка…", sent: "Сообщение отправлено.", failed: "Не удалось отправить сообщение. Повторите попытку или свяжитесь со мной напрямую." },
  tj: { title: "Тамос", name: "Ном", email: "Почтаи электронӣ", message: "Паём", send: "Фиристодани паём", sending: "Ирсол идома дорад…", sent: "Паём фиристода шуд.", failed: "Паём фиристода нашуд. Бори дигар кӯшиш кунед ё мустақиман бо ман тамос гиред." },
};

export default function ContactSection({ lang, intro, contacts, page = false }: { lang: Lang; intro: string; contacts: SiteContent["contacts"]; page?: boolean }) {
  const t = copy[lang];
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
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
      setStatus("sent");
    } catch {
      setStatus("failed");
    } finally {
      sending.current = false;
    }
  }

  return (
    <section id="contact" className="shell kn-section kn-contact" aria-labelledby="home-contact">
      <div>
        {page ? <h1 id="home-contact">{t.title}</h1> : <h2 id="home-contact">{t.title}</h2>}
        <p>{intro}</p>
        <ContactLinks contacts={contacts} lang={lang} />
      </div>
      <form className="kn-contact-form" onSubmit={submit}>
        <input className="contact-honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <label>{t.name}<input name="name" autoComplete="name" required maxLength={80} /></label>
        <label>{t.email}<input name="email" type="email" autoComplete="email" required maxLength={120} /></label>
        <label>{t.message}<textarea name="message" required maxLength={3000} rows={5} /></label>
        <button type="submit" className="kn-action kn-primary" disabled={status === "sending"}>{status === "sending" ? t.sending : t.send}</button>
        <p className="kn-form-status" role="status">{status === "sent" ? t.sent : status === "failed" ? t.failed : ""}</p>
      </form>
    </section>
  );
}
