"use client";

import { useSearchParams } from "next/navigation";
import { useLang } from "@/src/hooks/useLang";
import { categoryLabels, filters, filterProjects, projectCategories, projectFilter, type ProjectFilter } from "../data/project-explorer";
import type { Project } from "../types/project";
import { ProjectCard } from "./WorkShowcase";

const copy = {
  en: { eyebrow: "Index", title: "Projects", intro: "The problems, implementation and engineering decisions behind each project. Commercial work is shown with synthetic mockups.", filter: "Filter by category", empty: "There are no published cases in this category yet.", reset: "Show all projects", count: (count: number) => `Cases shown: ${count}` },
  ru: { eyebrow: "Каталог", title: "Проекты", intro: "Задачи, реализация и инженерные решения в каждом проекте. Коммерческие работы показаны на синтетических макетах.", filter: "Фильтр по категориям", empty: "В этой категории пока нет опубликованных кейсов.", reset: "Показать все проекты", count: (count: number) => `Показано кейсов: ${count}` },
  tj: { eyebrow: "Феҳрист", title: "Лоиҳаҳо", intro: "Масъала, татбиқ ва қарорҳои муҳандисии ҳар лоиҳа. Корҳои тиҷоратӣ бо макетҳои синтетикӣ нишон дода шудаанд.", filter: "Полоиш аз рӯи гурӯҳ", empty: "Дар ин гурӯҳ ҳанӯз шарҳи нашршуда нест.", reset: "Ҳамаи лоиҳаҳоро нишон диҳед", count: (count: number) => `Шарҳҳои намоён: ${count}` },
};

export default function ProjectIndexClient({ projects }: { projects: Project[] }) {
  const { lang } = useLang();
  const t = copy[lang];
  const labels = categoryLabels[lang];
  const searchParams = useSearchParams();
  const selected = projectFilter(searchParams.get("category"));
  const visibleProjects = filterProjects(projects, selected);
  const available = filters.filter((filter) => filter === "all" || filter === selected || projects.some((project) => projectCategories(project).includes(filter)));

  function select(category: ProjectFilter) {
    if (category === selected) return;
    const url = new URL(window.location.href);
    if (category === "all") url.searchParams.delete("category");
    else url.searchParams.set("category", category);
    window.history.pushState(null, "", url);
  }

  return (
    <div className="lg-site">
      <div className="lg-container lg-page">
        <header className="lg-page-head">
          <p className="lg-eyebrow">{t.eyebrow}</p>
          <h1>{t.title}</h1>
          <p className="lg-lead">{t.intro}</p>
        </header>
        <div className="lg-filters" role="group" aria-label={t.filter}>
          {available.map((filter) => (
            <button type="button" key={filter} aria-pressed={selected === filter} onClick={() => select(filter)}>{labels[filter]}</button>
          ))}
        </div>
        <p className="lg-count-line" role="status">{t.count(visibleProjects.length)}</p>
        {visibleProjects.length === 0 ? (
          <div className="lg-empty">
            <p>{t.empty}</p>
            <button type="button" className="lg-btn" onClick={() => select("all")}>{t.reset}</button>
          </div>
        ) : (
          <div className="lg-work-grid lg-index-grid">
            {visibleProjects.map((project) => <ProjectCard key={project.slug} project={project} lang={lang} headingLevel={2} />)}
          </div>
        )}
      </div>
    </div>
  );
}
