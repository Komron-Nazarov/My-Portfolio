"use client";

import type { Lang } from "@/src/hooks/useLang";
import type { SiteContent } from "../data/site-content";
import ContactLinks from "./ContactLinks";
import NanoLogo from "./NanoLogo";

const copy = {
  en: { title: "Contacts", form: "Form on this site" },
  ru: { title: "Контакты", form: "Форма на сайте" },
  tj: { title: "Тамос", form: "Шакл дар сомона" },
};

// The reference part: where to find me. Writing a message is the button in the header, see WriteDialog.
export default function ContactSection({ lang, intro, place, contacts, page = false }: { lang: Lang; intro: string; place: string; contacts: SiteContent["contacts"]; page?: boolean }) {
  const t = copy[lang];
  const Heading = page ? "h1" : "h2";
  return (
    <section id="contact" className="shell contact-stage contact-stage-home" aria-labelledby="home-contact">
      <div className="contact-ring" aria-hidden="true"><NanoLogo /></div>
      <div className="contact-lead">
        <Heading id="home-contact">{t.title}</Heading>
        <p className="contact-intro-text">{intro}</p>
        <p className="contact-place">{place}</p>
      </div>
      <ContactLinks contacts={contacts} lang={lang} formLabel={t.form} cards />
    </section>
  );
}
