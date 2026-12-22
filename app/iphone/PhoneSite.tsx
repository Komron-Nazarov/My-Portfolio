"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { Lang } from "@/src/hooks/useLang";
import type { SiteContent } from "../data/site-content";
import type { Project } from "../types/project";
import { categoryLabels, projectCategories, projectStatus, projectSummary } from "../data/project-explorer";
import { profile } from "../data/profile";
import ContactIcon from "../components/ContactIcon";
import BankLab from "./BankLab";
import { sectionIds, v2Copy, type SectionId } from "./v2-copy";

type Props = {
  lang: Lang;
  content: SiteContent;
  projects: Project[];
  navigate: (id: SectionId) => void;
};

// The portfolio as a native-feeling mobile site. The same DOM is shown inside the
// desktop iPhone and, on real phones, directly on the visitor's screen.
export default function PhoneSite({ lang, content, projects, navigate }: Props) {
  const t = v2Copy[lang];
  const p = content.locales[lang];
  const labels = profile[lang];
  const contacts = content.contacts;
  const email = contacts.email.replace(/^mailto:/, "");
  const [sheet, setSheet] = useState<Project | null>(null);
  const [copyState, setCopyState] = useState<"copied" | "copyFailed" | null>(null);
  const experience = p.entries.filter((entry) => entry.kind !== "education");
  const education = p.entries.filter((entry) => entry.kind === "education");

  useEffect(() => {
    if (!sheet) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setSheet(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopyState("copied");
    } catch {
      setCopyState("copyFailed");
    }
  }

  return (
    <div className="v2-site">
      <section id="v2-home" data-v2-section="home" data-explore="Section · home" className="v2-sec v2-sec-home" aria-labelledby="v2-home-title">
        <div className="v2-home-avatar"><Image src={content.portrait} alt="" fill sizes="(max-width: 600px) 40vw, 160px" unoptimized={content.portrait.startsWith("https:")} /></div>
        <p className="v2-eyebrow">{p.role}</p>
        <h2 id="v2-home-title" className="v2-home-name">{p.name}</h2>
        <p className="v2-home-tagline">{p.tagline}</p>
        <p className="v2-lead">{p.heroIntro}</p>
        <div className="v2-actions">
          <Link className="v2-button v2-button-primary" href="/cv">{t.resume}</Link>
          <button type="button" className="v2-button" onClick={() => navigate("contact")}>{t.contact}</button>
        </div>
        <nav className="v2-chips" data-explore="QuickLinks" aria-label={t.progress}>
          {sectionIds.filter((id) => id !== "home").map((id) => (
            <a key={id} href={`#v2-${id}`} onClick={(event) => { event.preventDefault(); navigate(id); }}>{t.sections[id]}</a>
          ))}
        </nav>
        <p className="v2-meta">{p.location}</p>
      </section>

      <section id="v2-about" data-v2-section="about" data-explore="Section · about" className="v2-sec" aria-labelledby="v2-about-title">
        <p className="v2-eyebrow">01</p>
        <h3 id="v2-about-title">{t.sections.about}</h3>
        {p.about.split(/\n\s*\n/).map((paragraph) => <p key={paragraph.slice(0, 24)} className="v2-text">{paragraph}</p>)}
      </section>

      <section id="v2-projects" data-v2-section="projects" data-explore="Section · projects" className="v2-sec" aria-labelledby="v2-projects-title">
        <p className="v2-eyebrow">02</p>
        <h3 id="v2-projects-title">{t.sections.projects}</h3>
        <ul className="v2-projects" role="list">
          {projects.map((project) => {
            const categories = projectCategories(project).map((category) => categoryLabels[lang][category]).join(" · ");
            return (
              <li key={project.slug} data-v2-project={project.slug}>
                <button type="button" className="v2-project" data-explore="ProjectCard" onClick={() => setSheet(project)} aria-haspopup="dialog">
                  {project.image
                    ? <span className="v2-project-media"><Image src={project.image} alt="" fill sizes="(max-width: 600px) 90vw, 360px" /></span>
                    : <span className="v2-project-media v2-project-media-empty" aria-hidden="true"><span>{project.title}</span></span>}
                  <span className="v2-project-meta">{categories || project.kind}</span>
                  <strong>{project.title}</strong>
                  <span className="v2-project-text">{projectSummary(project, lang)}</span>
                  <span className="v2-project-more">{t.details} →</span>
                </button>
              </li>
            );
          })}
        </ul>
        <Link className="v2-link" href="/projects">{categoryLabels[lang].all} →</Link>
      </section>

      <section id="v2-lab" data-v2-section="lab" data-explore="Section · lab" className="v2-sec" aria-labelledby="v2-lab-title">
        <p className="v2-eyebrow">03</p>
        <h3 id="v2-lab-title">{t.sections.lab}</h3>
        <BankLab lang={lang} idPrefix="v2-sec" />
        <p className="v2-note">{t.side.labNote}</p>
      </section>

      <section id="v2-expertise" data-v2-section="expertise" data-explore="Section · expertise" className="v2-sec" aria-labelledby="v2-expertise-title">
        <p className="v2-eyebrow">04</p>
        <h3 id="v2-expertise-title">{t.sections.expertise}</h3>
        <div className="v2-cards">
          {p.expertise.map((item) => (
            <article key={item.title} className="v2-card" data-explore="SkillCard">
              <span className="v2-card-label">{item.label}</span>
              <h4>{item.title}</h4>
              <p>{item.detail}</p>
              <ul className="v2-tags" role="list">{item.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>

      <section id="v2-experience" data-v2-section="experience" data-explore="Section · experience" className="v2-sec" aria-labelledby="v2-experience-title">
        <p className="v2-eyebrow">05</p>
        <h3 id="v2-experience-title">{t.sections.experience}</h3>
        <ol className="v2-timeline" data-explore="Timeline">
          {experience.map((entry) => (
            <li key={entry.id}>
              <span className="v2-timeline-period">{entry.period}</span>
              <strong>{entry.title}</strong>
              {entry.organization && <span className="v2-timeline-org">{entry.organization}</span>}
              <p>{entry.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="v2-education" data-v2-section="education" data-explore="Section · education" className="v2-sec" aria-labelledby="v2-education-title">
        <p className="v2-eyebrow">06</p>
        <h3 id="v2-education-title">{t.sections.education}</h3>
        <ol className="v2-timeline" data-explore="Timeline">
          {education.map((entry) => (
            <li key={entry.id}>
              <span className="v2-timeline-period">{entry.period}</span>
              <strong>{entry.title}</strong>
              {entry.organization && <span className="v2-timeline-org">{entry.organization}</span>}
              <p>{entry.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="v2-contact" data-v2-section="contact" data-explore="Section · contact" className="v2-sec v2-sec-contact" aria-labelledby="v2-contact-title">
        <p className="v2-eyebrow">07</p>
        <h3 id="v2-contact-title">{t.sections.contact}</h3>
        <p className="v2-lead">{p.contactIntro}</p>
        <ul className="v2-channels" role="list" data-explore="ChannelList">
          {contacts.telegram && <li><a href={contacts.telegram}><ContactIcon kind="telegram" /><span>Telegram</span><i aria-hidden="true">↗</i></a></li>}
          <li><a href={contacts.email}><ContactIcon kind="email" /><span>{email}</span><i aria-hidden="true">↗</i></a></li>
          {contacts.linkedin && <li><a href={contacts.linkedin}><ContactIcon kind="linkedin" /><span>LinkedIn</span><i aria-hidden="true">↗</i></a></li>}
          {contacts.github && <li><a href={contacts.github}><ContactIcon kind="github" /><span>GitHub</span><i aria-hidden="true">↗</i></a></li>}
          {contacts.instagram && <li><a href={contacts.instagram}><ContactIcon kind="instagram" /><span>Instagram</span><i aria-hidden="true">↗</i></a></li>}
        </ul>
        <div className="v2-actions">
          <button type="button" className="v2-button" onClick={copyEmail}>{t.copyEmail}</button>
          <Link className="v2-button v2-button-primary" href="/cv">{labels.openCv}</Link>
        </div>
        <p className="v2-status" role="status">{copyState ? t[copyState] : ""}</p>
        <Link className="v2-link" href="/">{t.classic} →</Link>
      </section>

      {sheet && document.getElementById("v2-overlay") && createPortal(
        <div className="v2-sheet" role="dialog" aria-modal="false" aria-labelledby="v2-sheet-title">
          <div className="v2-sheet-card">
            <button type="button" className="v2-sheet-close" autoFocus onClick={() => setSheet(null)} aria-label={t.close}>✕</button>
            <span className="v2-project-meta">{sheet.status ? projectStatus[lang][sheet.status] : sheet.kind}</span>
            <h4 id="v2-sheet-title">{sheet.title}</h4>
            <p>{projectSummary(sheet, lang)}</p>
            <p className="v2-sheet-label">{t.stack}</p>
            <ul className="v2-tags" role="list">{sheet.stack.map((item) => <li key={item}>{item}</li>)}</ul>
            <div className="v2-actions">
              <Link className="v2-button v2-button-primary" href={`/projects/${sheet.slug}`}>{t.openCase}</Link>
              {sheet.github && <a className="v2-button" href={sheet.github}>{t.source}</a>}
            </div>
          </div>
        </div>,
        document.getElementById("v2-overlay")!,
      )}
    </div>
  );
}
