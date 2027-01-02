"use client";

import Link from "next/link";
import { useEmail } from "@/src/email";
import { useLang, type Lang } from "@/src/hooks/useLang";
import { profile } from "../data/profile";
import { projectLabel, projectSummary } from "../data/project-explorer";
import { type Resume, type ResumeEntry } from "../data/resume";
import { getResume, type SiteContent } from "../data/site-content";
import type { Project } from "../types/project";
import { readingCopy } from "./LegalDocument";
import ResumeSheet from "./ResumeSheet";

const printHint = {
  en: "The print window opens: choose “Save as PDF” there.",
  ru: "Откроется окно печати: выберите в нём «Сохранить как PDF».",
  tj: "Равзанаи чоп кушода мешавад: дар он «Захира ҳамчун PDF»-ро интихоб кунед.",
};

// A CV saved in the database is shown as it is. The default one gets the home page projects with their source labels.
function withProjects(resume: Resume, projects: Project[], lang: Lang): Resume {
  const apps = projects.map((project): ResumeEntry => ({
    title: project.title,
    organization: [projectLabel(project, lang), project.github?.replace("https://", "")].filter(Boolean).join(" · "),
    period: project.year ?? "",
    detail: projectSummary(project, lang),
  }));
  return { ...resume, projects: [...apps, ...resume.projects] };
}

export default function ResumeDocument({ content, projects }: { content: SiteContent; projects: Project[] }) {
  const { lang } = useLang();
  const email = useEmail();
  const locale = content.locales[lang];
  const saved = getResume(locale, lang);
  const resume = locale.resume ? saved : withProjects(saved, projects, lang);
  const t = profile[lang];

  return (
    <div className="shell kn-page kn-resume studio-resume">
      <nav className="studio-resume-actions kn-print-hidden" aria-label={t.cv}>
        <Link href="/profile" className="kn-action">{t.profile}</Link>
        <button type="button" className="kn-action kn-primary" onClick={() => window.print()}>{t.print}</button>
        <p>{printHint[lang]} <time dateTime="2027-01-02">{readingCopy[lang].updated}.</time></p>
      </nav>
      <ResumeSheet resume={resume} content={{ ...content, contacts: { ...content.contacts, email } }} lang={lang} />
    </div>
  );
}
