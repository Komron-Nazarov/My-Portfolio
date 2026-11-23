"use client";

import Link from "next/link";
import { useLang } from "@/src/hooks/useLang";
import { professionalStack, profile, socialLinks } from "../data/profile";

export default function ProfessionalProfile({ resume = false }: { resume?: boolean }) {
  const { lang } = useLang();
  const t = profile[lang];
  const experience = t.entries.filter((entry) => entry.id === "systems" || entry.id === "fintech").reverse();
  const education = t.entries.find((entry) => entry.id === "management");
  const learning = t.entries.find((entry) => entry.id === "learning");

  return (
    <article className={`shell kn-page kn-profile ${resume ? "kn-resume" : ""}`}>
      <header className="kn-page-header">
        {resume && <Link href="/profile" className="kn-back kn-print-hidden">{t.profile}</Link>}
        <p className="kn-meta">{resume ? t.cv : t.profile}</p>
        <h1>{t.name}</h1>
        <p className="kn-profile-role">{t.role}</p>
        <p>{t.location}</p>
        <p>{t.summary}</p>
        <div className="kn-profile-actions kn-print-hidden">
          {resume ? (
            <button type="button" className="kn-action" onClick={() => window.print()}>{t.print}</button>
          ) : (
            <>
              <Link href="/cv" className="kn-action">{t.openCv}</Link>
              <Link href="/#journey" className="kn-action">{t.timelineTitle}</Link>
            </>
          )}
        </div>
      </header>
      <div className="kn-profile-grid">
        <section>
          <h2>{t.experience}</h2>
          {experience.map((entry) => (
            <div key={entry.id} className="kn-cv-entry">
              <p className="kn-meta">{entry.period}</p>
              <h3>{entry.title}</h3>
              <p><strong>{entry.organization}</strong></p>
              {resume && <p>{entry.detail}</p>}
            </div>
          ))}
          <Link href="/projects/ios-fintech" className="kn-back kn-print-hidden">{t.openCase}</Link>
        </section>
        <div>
          <section>
            <h2>{t.skills}</h2>
            <ul className="kn-tags">{professionalStack.map((technology) => <li key={technology}>{technology}</li>)}</ul>
          </section>
          {education && (
            <section>
              <h2>{t.education}</h2>
              <h3>{education.title}</h3>
              <p>{education.organization}</p>
              <p className="kn-meta">{education.period}</p>
              {resume && learning && <div className="kn-cv-learning"><h3>{learning.title}</h3><p>{learning.period}</p></div>}
            </section>
          )}
          <section>
            <h2>{t.contact}</h2>
            <ul className="kn-profile-links">
              <li><a href={socialLinks.email}>{socialLinks.email.slice("mailto:".length)}</a></li>
              <li><a href={socialLinks.linkedin}>LinkedIn</a></li>
              <li><a href={socialLinks.github}>GitHub</a></li>
              <li><a href={socialLinks.telegram}>Telegram</a></li>
            </ul>
          </section>
        </div>
      </div>
    </article>
  );
}
