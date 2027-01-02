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

export const projectStatus = {
  en: { "public-source": "Public source", private: "Commercial · private", personal: "Personal project · public source", "personal-dev": "Personal project · in development" },
  ru: { "public-source": "Открытый репозиторий", private: "Коммерческий · закрытый", personal: "Личный проект · открытый код", "personal-dev": "Личный проект · в разработке" },
  tj: { "public-source": "Репозиторияи кушода", private: "Тиҷоратӣ · пӯшида", personal: "Лоиҳаи шахсӣ · коди кушода", "personal-dev": "Лоиҳаи шахсӣ · дар таҳия" },
};
