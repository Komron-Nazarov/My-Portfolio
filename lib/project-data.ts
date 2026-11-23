import "server-only";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { projects as fallbackProjects } from "@/app/data/projects";
import { findProjectCase } from "@/app/data/project-cases";
import type { Project } from "@/app/types/project";

type DatabaseProject = Partial<Project> & {
  slug: string;
  title: string;
  description: string;
  image: string;
  stack: string[];
};

function mergeProject(row: DatabaseProject): Project {
  const fallback = fallbackProjects.find((item) => item.slug === row.slug);
  return {
    slug: row.slug,
    title: row.title,
    kind: row.kind || fallback?.kind || "Product system",
    description: row.description,
    ruDescription: row.ruDescription || fallback?.ruDescription,
    tjDescription: row.tjDescription || fallback?.tjDescription,
    longDescription: row.longDescription || fallback?.longDescription,
    challenge: row.challenge || fallback?.challenge,
    solution: row.solution || fallback?.solution,
    contribution: row.contribution || fallback?.contribution,
    role: row.role || fallback?.role,
    year: row.year || fallback?.year,
    image: row.slug === "tg-cargo-bot" && row.image === "/projects/tgb.png" ? "" : row.image || fallback?.image || "",
    stack: Array.isArray(row.stack) ? row.stack : [],
    github: row.github || fallback?.github,
    demo: row.demo || fallback?.demo,
    preview: row.preview || fallback?.preview,
    featured: row.featured ?? fallback?.featured ?? false,
  };
}

function withCaseMetadata(project: Project): Project {
  const entry = findProjectCase(project.slug);
  return entry ? { ...project, categories: entry.categories, status: entry.status } : project;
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
    if (error || !data?.length) throw error || new Error("No projects");
    const projects = (data as DatabaseProject[]).map(mergeProject).map(withCaseMetadata);
    if (featuredOnly) return projects.filter((project) => project.slug !== "ios-fintech");
    const fintech = fallback.find((project) => project.slug === "ios-fintech");
    return fintech ? [fintech, ...projects.filter((project) => project.slug !== fintech.slug)] : projects;
  } catch {
    return fallback;
  }
}

export const getProject = cache(async (slug: string): Promise<Project | undefined> => {
  const projects = await getProjects(false);
  const fallback = fallbackProjects.find((item) => item.slug === slug);
  return projects.find((item) => item.slug === slug) ?? (fallback && withCaseMetadata(fallback));
});
