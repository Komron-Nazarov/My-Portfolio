import "server-only";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { projects as fallbackProjects } from "@/app/data/projects";
import { findProjectCase } from "@/app/data/project-cases";
import type { ProjectEditorial } from "@/app/data/project-editorial";
import type { Project } from "@/app/types/project";

type DatabaseProject = Partial<Project> & {
  slug: string;
  title: string;
  description: string;
  image: string;
  stack: string[];
  editorial?: ProjectEditorial | null;
};

function mergeProject(row: DatabaseProject): Project {
  const fallback = fallbackProjects.find((item) => item.slug === row.slug);
  const editorial = row.editorial;
  const seed = editorial ? undefined : findProjectCase(row.slug);
  return {
    slug: row.slug,
    title: row.title,
    kind: editorial?.kind || row.kind || fallback?.kind || "Product system",
    description: editorial?.descriptions?.en || row.description,
    ruDescription: editorial ? editorial.descriptions?.ru : row.ruDescription || fallback?.ruDescription,
    tjDescription: editorial ? editorial.descriptions?.tj : row.tjDescription || fallback?.tjDescription,
    longDescription: editorial ? undefined : row.longDescription || fallback?.longDescription,
    challenge: editorial ? undefined : row.challenge || fallback?.challenge,
    solution: editorial ? undefined : row.solution || fallback?.solution,
    contribution: editorial ? undefined : row.contribution || fallback?.contribution,
    role: row.role || fallback?.role,
    year: editorial ? editorial.year : row.year || fallback?.year,
    image: (row.slug === "tg-cargo-bot" && row.image === "/projects/tgb.png" ? "" : row.image) || fallback?.image || "",
    stack: Array.isArray(row.stack) ? row.stack : [],
    github: editorial ? row.github ?? undefined : row.github || fallback?.github,
    demo: editorial ? row.demo ?? undefined : row.demo || fallback?.demo,
    preview: row.preview || fallback?.preview,
    featured: row.featured ?? fallback?.featured ?? false,
    categories: editorial?.categories ?? seed?.categories,
    status: editorial ? editorial.status : seed?.status,
    cases: editorial?.cases ?? seed?.content,
  };
}

function withCaseMetadata(project: Project): Project {
  const entry = findProjectCase(project.slug);
  return entry ? { ...project, categories: entry.categories, status: entry.status, cases: entry.content } : project;
}

function client() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function getProjects(featuredOnly = false): Promise<Project[]> {
  const fallback = fallbackProjects.filter((item) => !featuredOnly || item.featured).map(withCaseMetadata);
  const supabase = client();
  if (!supabase) return fallback;
  try {
    let query = supabase.from("projects").select("*");
    if (featuredOnly) query = query.eq("featured", true);
    const { data, error } = await query
      .order("created_at", { ascending: false })
      .abortSignal(AbortSignal.timeout(2500));
    if (error || !data) throw error || new Error("No projects response");
    return (data as DatabaseProject[]).map(mergeProject);
  } catch {
    return fallback;
  }
}

export const getProject = cache(async (slug: string): Promise<Project | undefined> => {
  const projects = await getProjects(false);
  return projects.find((item) => item.slug === slug);
});
