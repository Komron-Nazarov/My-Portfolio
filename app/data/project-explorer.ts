import type { Lang } from "@/src/hooks/useLang";
import type { Project, ProjectCategory } from "../types/project";

export const categories = ["mobile", "web", "backend", "ai", "automation", "fintech", "tools"] as const;
export const filters = ["all", ...categories] as const;
export type ProjectFilter = typeof filters[number];

export function projectFilter(value: string | null): ProjectFilter {
  return filters.find((filter) => filter === value) ?? "all";
}

export function projectCategories(project: Project): ProjectCategory[] {
  return project.categories ?? [];
}

export function filterProjects(projects: Project[], filter: ProjectFilter) {
  return filter === "all" ? projects : projects.filter((project) => projectCategories(project).includes(filter));
}

export function projectSummary(project: Project, lang: Lang) {
  if (lang === "ru") return project.ruDescription || project.description;
  if (lang === "tj") return project.tjDescription || project.description;
  return project.description;
}

export const categoryLabels: Record<Lang, Record<ProjectFilter, string>> = {
  en: { all: "All", mobile: "Mobile", web: "Web", backend: "Backend", ai: "AI", automation: "Automation", fintech: "FinTech", tools: "Tools" },
  ru: { all: "Все", mobile: "Мобильные", web: "Веб", backend: "Серверные", ai: "ИИ", automation: "Автоматизация", fintech: "Финтех", tools: "Инструменты" },
  tj: { all: "Ҳама", mobile: "Мобилӣ", web: "Веб", backend: "Қисми серверӣ", ai: "Зеҳни сунъӣ", automation: "Автоматикунонӣ", fintech: "Финтех", tools: "Абзорҳо" },
};

// What the author says about a project by hand.
const projectStatus = {
  en: { "public-source": "", private: "Commercial · private", personal: "Personal project", "personal-dev": "Personal project · in development" },
  ru: { "public-source": "", private: "Коммерческий · закрытый", personal: "Личный проект", "personal-dev": "Личный проект · в разработке" },
  tj: { "public-source": "", private: "Тиҷоратӣ · пӯшида", personal: "Лоиҳаи шахсӣ", "personal-dev": "Лоиҳаи шахсӣ · дар таҳия" },
};
const openSource = { en: ["Personal project", "open source"], ru: ["Личный проект", "открытый код"], tj: ["Лоиҳаи шахсӣ", "коди кушода"] };

// "Open source" comes only from the answer of GitHub, never from the manual status.
export function projectLabel({ status, openSource: open }: Pick<Project, "status" | "openSource">, lang: Lang) {
  const [personal, source] = openSource[lang];
  if (open) return status?.startsWith("personal") ? `${personal} · ${source}` : source[0].toUpperCase() + source.slice(1);
  return status ? projectStatus[lang][status] : "";
}
