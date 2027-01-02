"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useLang } from "@/src/hooks/useLang";
import { categoryLabels, filters, filterProjects, projectCategories, projectFilter, projectLabel, projectSummary, type ProjectFilter } from "../data/project-explorer";
import type { Project } from "../types/project";
import ProjectCover from "./ProjectCover";

const copy = {
  en: { title: "Projects", intro: "See the problems, implementation and engineering decisions behind each project.", filter: "Filter by category", empty: "There are no published cases in this category yet.", reset: "Show all projects", open: "Read case study", count: (count: number) => `Cases shown: ${count}` },
  ru: { title: "Каталог проектов", intro: "Задачи, реализация и инженерные решения в каждом проекте.", filter: "Фильтр по категориям", empty: "В этой категории пока нет опубликованных кейсов.", reset: "Показать все проекты", open: "Читать кейс", count: (count: number) => `Показано кейсов: ${count}` },
  tj: { title: "Феҳристи лоиҳаҳо", intro: "Масъала, татбиқ ва қарорҳои муҳандисии ҳар лоиҳаро омӯзед.", filter: "Полоиш аз рӯи гурӯҳ", empty: "Дар ин гурӯҳ ҳанӯз шарҳи нашршуда нест.", reset: "Ҳамаи лоиҳаҳоро нишон диҳед", open: "Шарҳи лоиҳаро хонед", count: (count: number) => `Шарҳҳои намоён: ${count}` },
};

export default function ProjectIndexClient({ projects }: { projects: Project[] }) {
  const { lang } = useLang();
  const t = copy[lang];
  const labels = categoryLabels[lang];
  const searchParams = useSearchParams();
  const selected = projectFilter(searchParams.get("category"));
  const visibleProjects = filterProjects(projects, selected);

  function select(category: ProjectFilter) {
    if (category === selected) return;
    const url = new URL(window.location.href);
    if (category === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", category);
    window.history.pushState(null, "", url);
  }

  return (
    <div className="shell kn-page">
      <header className="kn-page-header">
        <h1>{t.title}</h1>
        <p>{t.intro}</p>
      </header>
      <div className="explorer-filters" role="group" aria-label={t.filter}>
        {filters.filter((filter) => filter === selected || filterProjects(projects, filter).length > 0).map((filter) => (
          <button type="button" key={filter} aria-pressed={selected === filter} onClick={() => select(filter)}>
            {labels[filter]}
          </button>
        ))}
      </div>
      <p className="explorer-count" role="status">{t.count(visibleProjects.length)}</p>
      {visibleProjects.length === 0 ? (
        <div className="explorer-empty">
          <p>{t.empty}</p>
          <button type="button" className="kn-action" onClick={() => select("all")}>{t.reset}</button>
        </div>
      ) : (
        <div className="explorer-grid">
          {visibleProjects.map((project) => {
            const tags = projectCategories(project).map((category) => labels[category]);
            return (
              <article key={project.slug} className="explorer-card">
                <Link href={`/projects/${project.slug}`} className="explorer-card-link">
                  <ProjectCover project={project} category={tags[0] || project.kind} sizes="(max-width: 680px) 100vw, (max-width: 1020px) 50vw, 33vw" />
                  <div className="explorer-card-body">
                    {tags.length > 0 && <p className="kn-meta">{tags.join(" / ")}</p>}
                    <h2>{project.title}</h2>
                    <p>{projectSummary(project, lang)}</p>
                    <ul className="kn-tags">{project.stack.map((item) => <li key={item}>{item}</li>)}</ul>
                    <div className="explorer-card-footer">
                      {projectLabel(project, lang) && <span>{projectLabel(project, lang)}</span>}
                      <span className="explorer-card-action">{t.open}</span>
                    </div>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
