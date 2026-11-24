import type { Lang } from "@/src/hooks/useLang";
import type { CaseStudy, ProjectCategory, ProjectStatus } from "../types/project";

export type ProjectEditorial = {
  kind: string;
  year: string;
  categories: ProjectCategory[];
  status?: ProjectStatus;
  descriptions: Record<Lang, string>;
  cases: Record<Lang, CaseStudy>;
};
