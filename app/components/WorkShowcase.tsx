"use client";

import { useState } from "react";
import Link from "next/link";
import type { Lang } from "@/src/hooks/useLang";
import { categoryLabels, projectCategories, projectSummary } from "../data/project-explorer";
import type { Project } from "../types/project";
import ProjectCover from "./ProjectCover";

const copy = {
  en: { heading: "Selected work", browse: "All projects", open: "View project", select: "Select a project", empty: "Browse the project catalog." },
  ru: { heading: "Избранные работы", browse: "Все проекты", open: "Открыть проект", select: "Выбор проекта", empty: "Откройте каталог проектов." },
  tj: { heading: "Корҳои баргузида", browse: "Ҳамаи лоиҳаҳо", open: "Кушодани лоиҳа", select: "Интихоби лоиҳа", empty: "Феҳристи лоиҳаҳоро бинед." },
};

function category(project: Project, lang: Lang) {
  return projectCategories(project).map((key) => categoryLabels[lang][key]).join(" / ") || project.kind;
}

export default function WorkShowcase({ projects, lang }: { projects: Project[]; lang: Lang }) {
  const [selected, setSelected] = useState<string>();
  const featured = projects.find(({ slug }) => slug === selected) ?? projects[0];
  const t = copy[lang];

  return (
    <section id="work" className="studio-work shell kn-section" aria-labelledby="home-work">
      <header className="kn-section-heading">
        <h2 id="home-work">{t.heading}</h2>
        <Link href="/projects" className="kn-action">{t.browse}</Link>
      </header>
      {featured ? (
        <div className="studio-showcase" id="evidence">
          <div className="studio-work-index" role="group" aria-label={t.select}>
            {projects.map((project) => (
              <button type="button" key={project.slug} aria-pressed={project.slug === featured.slug} aria-controls="showcase-feature" onClick={() => setSelected(project.slug)}>
                <span>{category(project, lang)}</span>
                <strong>{project.title}</strong>
                <i aria-hidden="true" />
              </button>
            ))}
          </div>
          <article className="studio-feature" id="showcase-feature">
            <div key={featured.slug} className="studio-feature-content">
              <ProjectCover project={featured} category={category(featured, lang)} sizes="(max-width: 780px) 95vw, 64vw" />
              <div className="studio-feature-info">
                <div><p className="kn-meta">{category(featured, lang)}</p><h3>{featured.title}</h3><p>{projectSummary(featured, lang)}</p></div>
                <Link href={`/projects/${featured.slug}`} className="kn-action">{t.open}</Link>
              </div>
            </div>
          </article>
        </div>
      ) : <p>{t.empty}</p>}
    </section>
  );
}
