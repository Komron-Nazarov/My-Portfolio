"use client";

import Image from "next/image";
import Link from "next/link";
import { useLang } from "@/src/hooks/useLang";
import { profile } from "../data/profile";
import type { EditableMilestone, SiteContent } from "../data/site-content";
import ContactLinks from "./ContactLinks";
import ExpertiseGrid from "./ExpertiseGrid";

const labels = {
  en: { projects: "Explore projects" },
  ru: { projects: "Смотреть проекты" },
  tj: { projects: "Дидани лоиҳаҳо" },
};

function ProfileMilestones({ entries }: { entries: EditableMilestone[] }) {
  return (
    <ul className="lg-entries">
      {entries.map(({ id, period, title, organization, detail }) => (
        <li key={id}>
          <p className="lg-period">{period}</p>
          <h3>{title}</h3>
          {organization && <p className="lg-org">{organization}</p>}
          <p>{detail}</p>
        </li>
      ))}
    </ul>
  );
}

export default function ProfessionalProfile({ content }: { content: SiteContent }) {
  const { lang } = useLang();
  const t = profile[lang];
  const p = content.locales[lang];
  const experience = p.entries.filter((entry) => entry.kind === "experience").reverse();
  const education = p.entries.filter((entry) => entry.kind === "education");

  return (
    <div className="lg-site">
      <article className="lg-container lg-page">
        <header className="lg-page-head lg-profile-head">
          <div style={{ display: "grid", gap: 20 }}>
            <p className="lg-eyebrow">{t.profile}</p>
            <h1 data-owner-name>{p.name}</h1>
            <p className="lg-mono" style={{ color: "var(--lg-muted)", fontSize: 14 }}>{p.role} · {p.location}</p>
            <p className="lg-lead">{p.summary}</p>
            <div className="lg-actions">
              <Link href="/cv" className="lg-btn lg-btn-primary">{t.openCv}</Link>
              <a href="#profile-contact" className="lg-btn">{t.contact}</a>
            </div>
          </div>
          <figure>
            <Image src={content.portrait} alt={p.name} fill sizes="(max-width: 860px) 320px, 34vw" unoptimized={content.portrait.startsWith("https:")} />
          </figure>
        </header>

        {p.expertise.length > 0 && (
          <section aria-labelledby="profile-stack-title" style={{ paddingBottom: 64 }}>
            <header className="lg-section-head" style={{ marginBottom: 24 }}>
              <h2 id="profile-stack-title" style={{ fontSize: 32 }}>{t.skills}</h2>
              <Link href="/projects" className="lg-link">{labels[lang].projects} <span aria-hidden="true">→</span></Link>
            </header>
            <ExpertiseGrid items={p.expertise} />
          </section>
        )}

        {(experience.length > 0 || education.length > 0) && (
          <div className="lg-profile-cols" style={{ paddingBottom: 64 }}>
            {experience.length > 0 && (
              <section aria-labelledby="profile-experience-title">
                <h2 id="profile-experience-title" style={{ fontSize: 28, marginBottom: 16 }}>{t.experience}</h2>
                <ProfileMilestones entries={experience} />
              </section>
            )}
            {education.length > 0 && (
              <section aria-labelledby="profile-education-title">
                <h2 id="profile-education-title" style={{ fontSize: 28, marginBottom: 16 }}>{t.education}</h2>
                <ProfileMilestones entries={education} />
              </section>
            )}
          </div>
        )}

        <section id="profile-contact" aria-labelledby="profile-contact-title" style={{ maxWidth: 560 }}>
          <h2 id="profile-contact-title" style={{ fontSize: 28, marginBottom: 16 }}>{t.contact}</h2>
          <ContactLinks contacts={content.contacts} lang={lang} />
        </section>
      </article>
    </div>
  );
}
