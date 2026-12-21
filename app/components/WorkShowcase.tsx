import Link from "next/link";
import type { Lang } from "@/src/hooks/useLang";
import { categoryLabels, projectCategories, projectStatus, projectSummary } from "../data/project-explorer";
import type { Project } from "../types/project";
import ProjectCover from "./ProjectCover";

const copy = {
  en: { index: "01", heading: "Selected work", intro: "Commercial iOS work in financial services, plus public products I designed and built end to end.", browse: "All projects", open: "Read case study", empty: "Browse the project catalog." },
  ru: { index: "01", heading: "Избранные работы", intro: "Коммерческая iOS-разработка в финансовой сфере и открытые продукты, которые я спроектировал и сделал от начала до конца.", browse: "Все проекты", open: "Читать кейс", empty: "Откройте каталог проектов." },
  tj: { index: "01", heading: "Корҳои баргузида", intro: "Таҳияи тиҷоратии iOS дар соҳаи молия ва маҳсулоти кушодае, ки аз аввал то охир тарҳрезӣ ва сохтаам.", browse: "Ҳамаи лоиҳаҳо", open: "Хондани шарҳ", empty: "Феҳристи лоиҳаҳоро бинед." },
};

export function categoryLine(project: Project, lang: Lang) {
  return projectCategories(project).map((key) => categoryLabels[lang][key]).join(" / ") || project.kind;
}

export function ProjectCard({ project, lang, feature = false, headingLevel = 3 }: { project: Project; lang: Lang; feature?: boolean; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className={`lg-card ${feature ? "lg-card-feature" : ""}`}>
      <div className="lg-card-cover">
        <ProjectCover project={project} category={categoryLine(project, lang)} sizes={feature ? "(max-width: 1024px) 100vw, 66vw" : "(max-width: 680px) 100vw, (max-width: 1024px) 50vw, 33vw"} />
      </div>
      <div className="lg-card-body">
        <p className="lg-card-meta">
          <span>{categoryLine(project, lang)}</span>
          {project.year && <span>{project.year}</span>}
          {project.status === "private" && <span className="lg-badge lg-badge-accent">NDA</span>}
        </p>
        <Heading><Link href={`/projects/${project.slug}`}>{project.title}</Link></Heading>
        <p>{projectSummary(project, lang)}</p>
        <ul className="lg-tags">{project.stack.map((item) => <li key={item}>{item}</li>)}</ul>
        <div className="lg-card-foot">
          <span>{project.status ? projectStatus[lang][project.status] : project.kind}</span>
          <span aria-hidden="true">{copy[lang].open} →</span>
        </div>
      </div>
    </article>
  );
}

export default function WorkShowcase({ projects, lang }: { projects: Project[]; lang: Lang }) {
  const t = copy[lang];
  const ordered = [...projects].sort((a, b) => Number(b.slug === "ios-fintech") - Number(a.slug === "ios-fintech"));
  return (
    <section id="work" className="lg-section" aria-labelledby="home-work">
      <div className="lg-container">
        <header className="lg-section-head">
          <div>
            <p className="lg-eyebrow">{t.index} / {t.heading}</p>
            <h2 id="home-work">{t.heading}</h2>
            <p className="lg-body">{t.intro}</p>
          </div>
          <Link href="/projects" className="lg-btn">{t.browse} <span className="lg-arrow" aria-hidden="true">→</span></Link>
        </header>
        {ordered.length > 0 ? (
          <div className="lg-work-grid">
            {ordered.map((project, index) => <ProjectCard key={project.slug} project={project} lang={lang} feature={index === 0} />)}
          </div>
        ) : <p>{t.empty}</p>}
      </div>
    </section>
  );
}
