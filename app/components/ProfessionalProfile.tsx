"use client";

import Image from "next/image";
import Link from "next/link";
import { useLang } from "@/src/hooks/useLang";
import { profile } from "../data/profile";
import type { SiteContent } from "../data/site-content";
import ContactLinks from "./ContactLinks";

export default function ProfessionalProfile({ content }: { content: SiteContent }) {
  const { lang } = useLang();
  const t = profile[lang];
  const p = content.locales[lang];
  const experience = p.entries.filter((entry) => entry.kind === "experience").reverse();

  return (
    <article className="shell kn-page studio-profile-page">
      <header className="kn-page-header studio-profile-hero">
        <div>
          <p className="kn-meta">{t.profile}</p>
          <h1 data-owner-name>{p.name}</h1>
          <p className="kn-profile-role">{p.role} · {p.location}</p>
          <p>{p.summary}</p>
          <div className="kn-profile-actions">
            <Link href="/#journey" className="kn-action kn-primary">{t.timelineTitle}</Link>
            <Link href="/cv" className="kn-action">{t.openCv}</Link>
          </div>
        </div>
        <figure>
          <Image src={content.portrait} alt={p.name} fill sizes="(max-width: 700px) 86vw, 32vw" unoptimized={content.portrait.startsWith("https:")} />
        </figure>
      </header>
      <section className="studio-profile-career">
        <h2>{t.experience}</h2>
        {experience.map((entry) => (
          <article key={entry.id}>
            <p className="kn-meta">{entry.period}</p>
            <h3>{entry.title}</h3>
            <p>{entry.organization}</p>
            <p>{entry.detail}</p>
          </article>
        ))}
      </section>
      <section className="studio-profile-connect">
        <h2>{t.contact}</h2>
        <ContactLinks contacts={content.contacts} lang={lang} />
      </section>
    </article>
  );
}
