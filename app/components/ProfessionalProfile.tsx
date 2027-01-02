"use client";

import Image from "next/image";
import Link from "next/link";
import { useLang } from "@/src/hooks/useLang";
import { profile } from "../data/profile";
import type { EditableMilestone, SiteContent } from "../data/site-content";
import ContactLinks from "./ContactLinks";

function ProfileMilestones({ entries }: { entries: EditableMilestone[] }) {
  return (
    <ul className="studio-profile-milestones" role="list">
      {entries.map(({ id, period, title, organization, detail }) => (
        <li key={id}>
          <p className="studio-profile-period">{period}</p>
          <h3>{title}</h3>
          {organization && <p className="studio-profile-organization">{organization}</p>}
          {detail && <p className="studio-profile-detail">{detail}</p>}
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
    <article className="shell kn-page studio-profile-page">
      <header className="kn-page-header studio-profile-hero">
        <div className="studio-profile-intro">
          <p className="kn-meta">{t.profile}</p>
          <h1 data-owner-name>{p.name}</h1>
          <div className="studio-profile-identity">
            <p className="kn-profile-role">{p.role}</p>
            <p>{p.location}</p>
          </div>
          <p className="studio-profile-summary">{p.summary}</p>
          <div className="kn-profile-actions">
            <Link href="/cv" className="kn-action kn-primary">{t.openCv}</Link>
            <a href="#profile-contact" className="kn-action">{t.contact}</a>
          </div>
        </div>
        <figure>
          <Image src={content.portrait} alt={p.name} fill quality={90} sizes="(max-width: 760px) 86vw, (max-width: 1440px) 35vw, 465px" unoptimized={content.portrait.startsWith("https:")} />
        </figure>
      </header>

      {(experience.length > 0 || education.length > 0) && (
        <div className="studio-profile-record">
          {experience.length > 0 && (
            <section className="studio-profile-career" aria-labelledby="profile-experience-title">
              <h2 id="profile-experience-title">{t.experience}</h2>
              <ProfileMilestones entries={experience} />
              <Link href="/#journey" className="kn-back">{t.timelineTitle} <span aria-hidden="true">↗</span></Link>
            </section>
          )}
          {education.length > 0 && (
            <section className="studio-profile-education" aria-labelledby="profile-education-title">
              <h2 id="profile-education-title">{t.education}</h2>
              <ProfileMilestones entries={education} />
            </section>
          )}
        </div>
      )}

      <section id="profile-contact" className="studio-profile-connect" aria-labelledby="profile-contact-title">
        <h2 id="profile-contact-title">{t.contact}</h2>
        <ContactLinks contacts={content.contacts} lang={lang} />
      </section>
    </article>
  );
}
