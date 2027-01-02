"use client";

import Link from "next/link";
import { useLang } from "@/src/hooks/useLang";
import type { Localized } from "../data/project-cases";
import { categoryLabels, projectCategories, projectLabel, projectSummary } from "../data/project-explorer";
import type { CaseStudy, Project } from "../types/project";
import ProjectCover from "./ProjectCover";

const copy = {
  en: { back: "All projects", problem: "The problem", contribution: "My contribution", implementation: "Implementation", decision: "Engineering decision", architecture: "Architecture", scope: "Public scope", stack: "Technologies", source: "View source code", demo: "Open demo", status: "Status", next: "What is next", year: "Year", map: "Map" },
  ru: { back: "Все проекты", problem: "Задача", contribution: "Мой вклад", implementation: "Реализация", decision: "Инженерное решение", architecture: "Архитектура", scope: "Публичная информация", stack: "Технологии", source: "Открыть исходный код", demo: "Открыть демо", status: "Статус", next: "Что дальше", year: "Год", map: "Карта" },
  tj: { back: "Ҳамаи лоиҳаҳо", problem: "Масъала", contribution: "Саҳми ман", implementation: "Татбиқ", decision: "Қарори муҳандисӣ", architecture: "Меъморӣ", scope: "Маълумоти оммавӣ", stack: "Технологияҳо", source: "Кушодани коди манбаъ", demo: "Кушодани намоиш", status: "Вазъият", next: "Қадами навбатӣ", year: "Сол", map: "Харита" },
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
    [t.scope, detail?.privacy],
  ] as const;
  const progress = [[t.status, detail?.state], [t.next, detail?.next]] as const;

  return (
    <article className="shell kn-page">
      <header className="kn-page-header">
        <Link href="/projects" className="kn-back">{t.back}</Link>
        {tags.length > 0 && <p className="kn-meta">{tags.join(" / ")}</p>}
        <h1>{project.title}</h1>
        <p>{projectSummary(project, lang)}</p>
      </header>
      <div className="kn-case-layout">
        <div className="kn-case-body">
          <ProjectCover project={project} category={tags[0] || project.kind} sizes="(max-width: 820px) 100vw, 65vw" />
          {project.imageCredit && <p className="kn-cover-credit"><a href={project.imageCredit.href}>{t.map}: {project.imageCredit.text}</a></p>}
          {sections.map(([title, text]) => text && <section key={title}><h2>{title}</h2><p>{text}</p></section>)}
          {!!architecture?.length && (
            <figure className="kn-architecture">
              <figcaption><h2>{t.architecture}</h2></figcaption>
              <ol>
                {architecture.map((node, index) => <li key={index}>{node}</li>)}
              </ol>
            </figure>
          )}
          {progress.map(([title, text]) => text && <section key={title}><h2>{title}</h2><p>{text}</p></section>)}
        </div>
        <aside className="kn-case-facts">
          {project.stack.length > 0 && <section><h2>{t.stack}</h2><ul className="kn-tags">{project.stack.map((item) => <li key={item}>{item}</li>)}</ul></section>}
          {projectLabel(project, lang) && !detail?.state && <section><h2>{t.status}</h2><p>{projectLabel(project, lang)}</p></section>}
          {project.year && <section><h2>{t.year}</h2><p className="project-year">{project.year}</p></section>}
          {project.github && <a href={project.github} className="kn-action">{t.source}</a>}
          {project.demo && <a href={project.demo} className="kn-action">{t.demo}</a>}
        </aside>
      </div>
    </article>
  );
}
