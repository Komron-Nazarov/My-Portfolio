"use client";

import Link from "next/link";
import { useLang } from "@/src/hooks/useLang";
import type { Localized } from "../data/project-cases";
import { categoryLabels, projectCategories, projectStatus, projectSummary } from "../data/project-explorer";
import type { CaseStudy, Project } from "../types/project";
import ProjectCover from "./ProjectCover";

const copy = {
  en: { back: "All projects", problem: "The problem", contribution: "My contribution", implementation: "Implementation", decision: "Engineering decision", architecture: "Architecture", scope: "Public scope", stack: "Technologies", source: "View source code", demo: "Open demo", status: "Status", year: "Year", role: "Role", category: "Category", printCase: "Print this case" },
  ru: { back: "Все проекты", problem: "Задача", contribution: "Мой вклад", implementation: "Реализация", decision: "Инженерное решение", architecture: "Архитектура", scope: "Публичная информация", stack: "Технологии", source: "Открыть исходный код", demo: "Открыть демо", status: "Статус", year: "Год", role: "Роль", category: "Категория", printCase: "Распечатать кейс" },
  tj: { back: "Ҳамаи лоиҳаҳо", problem: "Масъала", contribution: "Саҳми ман", implementation: "Татбиқ", decision: "Қарори муҳандисӣ", architecture: "Меъморӣ", scope: "Маълумоти оммавӣ", stack: "Технологияҳо", source: "Кушодани коди манбаъ", demo: "Кушодани намоиш", status: "Вазъият", year: "Сол", role: "Нақш", category: "Гурӯҳ", printCase: "Чопи шарҳ" },
};

export default function ProjectCaseClient({ project, content }: { project: Project; content?: Localized<CaseStudy> }) {
  const { lang } = useLang();
  const t = copy[lang];
  const detail = content?.[lang] ?? content?.en;
  const architecture = detail?.architecture?.filter((node) => node.trim());
  const tags = projectCategories(project).map((category) => categoryLabels[lang][category]);
  const sections = [
    [t.problem, detail?.problem || project.challenge],
    [t.contribution, detail?.contribution || project.contribution],
    [t.implementation, detail?.implementation || project.solution || project.longDescription],
    [t.decision, detail?.decision],
  ].filter((section): section is [string, string] => Boolean(section[1]));
  const isPrivate = project.status === "private";

  return (
    <div className="lg-site">
      <article className="lg-container lg-page">
        <header className="lg-page-head">
          <Link href="/projects" className="lg-link lg-print-hidden" style={{ width: "max-content", fontSize: 14 }}><span aria-hidden="true">←</span> {t.back}</Link>
          {tags.length > 0 && <p className="lg-eyebrow">{tags.join(" / ")}</p>}
          <h1>{project.title}</h1>
          <p className="lg-lead">{projectSummary(project, lang)}</p>
        </header>
        <div className="lg-case">
          <div>
            <figure className="lg-case-cover" style={{ margin: "0 0 48px" }}>
              <ProjectCover project={project} category={tags[0] || project.kind} sizes="(max-width: 960px) 100vw, 66vw" />
            </figure>
            {isPrivate && detail?.privacy && <p className="lg-note" style={{ marginBottom: 24 }}><strong>NDA</strong><span>{detail.privacy}</span></p>}
            {sections.map(([title, text], index) => (
              <section className="lg-case-section" key={title}>
                <span className="lg-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <div><h2>{title}</h2><p className="lg-body">{text}</p></div>
              </section>
            ))}
            {!isPrivate && detail?.privacy && (
              <section className="lg-case-section">
                <span className="lg-index" aria-hidden="true">{String(sections.length + 1).padStart(2, "0")}</span>
                <div><h2>{t.scope}</h2><p className="lg-body">{detail.privacy}</p></div>
              </section>
            )}
            {!!architecture?.length && (
              <figure className="lg-case-section" style={{ margin: 0 }}>
                <span className="lg-index" aria-hidden="true">→</span>
                <div>
                  <figcaption><h2>{t.architecture}</h2></figcaption>
                  <ol className="lg-flow">{architecture.map((node, index) => <li key={index}>{node}</li>)}</ol>
                </div>
              </figure>
            )}
          </div>
          <aside className="lg-aside">
            {project.role && <section><h2>{t.role}</h2><p>{project.role}</p></section>}
            {project.status && <section><h2>{t.status}</h2><p>{projectStatus[lang][project.status]}</p></section>}
            {project.year && <section><h2>{t.year}</h2><p className="lg-mono">{project.year}</p></section>}
            {project.stack.length > 0 && <section><h2>{t.stack}</h2><ul className="lg-tags">{project.stack.map((item) => <li key={item}>{item}</li>)}</ul></section>}
            <div className="lg-actions lg-print-hidden">
              {project.demo && <a href={project.demo} className="lg-btn lg-btn-primary">{t.demo} <span aria-hidden="true">↗</span></a>}
              {project.github && <a href={project.github} className="lg-btn">{t.source} <span aria-hidden="true">↗</span></a>}
              <button type="button" className="lg-btn lg-btn-ghost" onClick={() => window.print()}>{t.printCase}</button>
            </div>
          </aside>
        </div>
      </article>
    </div>
  );
}
