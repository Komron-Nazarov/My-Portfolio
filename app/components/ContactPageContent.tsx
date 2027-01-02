"use client";
import { useLang } from "@/src/hooks/useLang";
import type { SiteContent } from "../data/site-content";
import ContactSection from "./ContactSection";

export default function ContactPageContent({ content }: { content: SiteContent }) {
  const { lang } = useLang();
  return <div className="kn-page studio-contact-page"><ContactSection lang={lang} intro={content.locales[lang].contactIntro} place={content.locales[lang].location} contacts={content.contacts} page /></div>;
}
