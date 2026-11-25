"use client";

import Link from "next/link";
import { useLang } from "@/src/hooks/useLang";
import { profile } from "../data/profile";
import type { SiteContent } from "../data/site-content";

export default function ResumeDocument({ content }: { content: SiteContent }) {
  const { lang } = useLang();
  const p = content.locales[lang];
  const t = profile[lang];

  return (
    <div className="shell kn-page kn-resume studio-resume">
      <nav className="studio-resume-actions kn-print-hidden" aria-label={t.cv}>
        <Link href="/profile" className="kn-action">{t.profile}</Link>
        <button type="button" className="kn-action kn-primary" onClick={() => window.print()}>{t.print}</button>
      </nav>
      <article className="studio-resume-sheet">
        <header>
          <p>{t.cv}</p>
          <h1 data-owner-name>{p.name}</h1>
          <p><strong>{p.role}</strong> · {p.location}</p>
          <ul className="kn-profile-links">
            <li><a href={content.contacts.email}>{content.contacts.email.replace(/^mailto:/, "")}</a></li>
            {content.contacts.linkedin && <li><a href={content.contacts.linkedin}>LinkedIn</a></li>}
            {content.contacts.github && <li><a href={content.contacts.github}>GitHub</a></li>}
          </ul>
        </header>
        <p className="studio-resume-summary">{p.cvSummary}</p>
        <div className="studio-resume-grid">
          <div>
            <section>
              <h2>{t.experience}</h2>
              {p.entries.filter(({ kind }) => kind === "experience").reverse().map((entry) => <article key={entry.id}>
                <p className="studio-resume-period">{entry.period}</p><h3>{entry.title}</h3>
                <p><strong>{entry.organization}</strong></p><p>{entry.detail}</p>
              </article>)}
            </section>
            <section>
              <h2>{t.education}</h2>
              {p.entries.filter(({ kind }) => kind === "education").map((entry) => <article key={entry.id}>
                <p className="studio-resume-period">{entry.period}</p><h3>{entry.title}</h3>
                <p><strong>{entry.organization}</strong></p><p>{entry.detail}</p>
              </article>)}
            </section>
          </div>
          <section>
            <h2>{t.skills}</h2>
            {p.expertise.map((entry, index) => <article key={index}><h3>{entry.title}</h3><p>{entry.tools.join(" · ")}</p></article>)}
          </section>
        </div>
      </article>
    </div>
  );
}
