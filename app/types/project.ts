import type { Lang } from "@/src/hooks/useLang";

export type ProjectCategory = "mobile" | "web" | "backend" | "ai" | "automation" | "fintech" | "tools";

export type ProjectStatus = "public-source" | "private" | "personal" | "personal-dev";

export type CaseStudy = {
  problem: string;
  contribution: string;
  implementation: string;
  decision?: string;
  privacy?: string;
  state?: string;
  next?: string;
  architecture?: readonly string[];
};

export type Project = {
  slug: string;
  title: string;
  kind: string;
  description: string;
  ruDescription?: string;
  tjDescription?: string;
  longDescription?: string;
  challenge?: string;
  solution?: string;
  contribution?: string;
  role?: string;
  year?: string;
  image: string;
  screen?: string;
  imageCredit?: { text: string; href: string };
  stack: string[];
  github?: string;
  openSource?: boolean;
  demo?: string;
  preview?: "live" | "image";
  featured: boolean;
  categories?: ProjectCategory[];
  status?: ProjectStatus;
  cases?: Record<Lang, CaseStudy>;
};
