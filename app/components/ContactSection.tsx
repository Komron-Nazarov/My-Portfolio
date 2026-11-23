"use client";

import { useRef, useState, type FormEvent } from "react";
import type { Lang } from "@/src/hooks/useLang";
import { socialLinks } from "../data/profile";

const copy = {
  en: { title: "Contact", intro: "Get in touch about iOS, FinTech and software projects.", name: "Name", email: "Email", message: "Message", send: "Send message", sending: "Sending…", sent: "Message sent.", failed: "The message could not be sent. Try again or contact me directly." },
  ru: { title: "Контакты", intro: "Свяжитесь со мной, чтобы обсудить iOS, финтех и разработку ПО.", name: "Имя", email: "Электронная почта", message: "Сообщение", send: "Отправить сообщение", sending: "Отправка…", sent: "Сообщение отправлено.", failed: "Не удалось отправить сообщение. Повторите попытку или свяжитесь со мной напрямую." },
  tj: { title: "Тамос", intro: "Барои суҳбат дар бораи iOS, финтех ва таҳияи нармафзор бо ман дар тамос шавед.", name: "Ном", email: "Почтаи электронӣ", message: "Паём", send: "Фиристодани паём", sending: "Ирсол идома дорад…", sent: "Паём фиристода шуд.", failed: "Паём фиристода нашуд. Бори дигар кӯшиш кунед ё мустақиман бо ман тамос гиред." },
};

export default function ContactSection({ lang }: { lang: Lang }) {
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
        <h2 id="home-contact">{t.title}</h2>
        <p>{t.intro}</p>
        <ul className="kn-profile-links">
          <li><a href={socialLinks.email}>{socialLinks.email.slice("mailto:".length)}</a></li>
          <li><a href={socialLinks.github}>GitHub</a></li>
          <li><a href={socialLinks.linkedin}>LinkedIn</a></li>
          <li><a href={socialLinks.telegram}>Telegram</a></li>
          <li><a href={socialLinks.instagram}>Instagram</a></li>
        </ul>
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
