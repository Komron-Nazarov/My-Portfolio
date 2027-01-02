import "server-only";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { closedRepositories, leadProjects, projects as sourceProjects } from "@/app/data/projects";
import { findProjectCase } from "@/app/data/project-cases";
import { breaksNda } from "@/lib/nda";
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

function fromDatabase(row: DatabaseProject): Project {
  const { editorial } = row;
  return {
    slug: row.slug,
    title: row.title,
    kind: editorial?.kind || row.kind || "Project",
    description: editorial?.descriptions?.en || row.description,
    ruDescription: editorial ? editorial.descriptions?.ru : row.ruDescription,
    tjDescription: editorial ? editorial.descriptions?.tj : row.tjDescription,
    longDescription: editorial ? undefined : row.longDescription,
    challenge: editorial ? undefined : row.challenge,
    solution: editorial ? undefined : row.solution,
    contribution: editorial ? undefined : row.contribution,
    role: row.role,
    year: editorial ? editorial.year : row.year,
    image: row.image ?? "",
    stack: Array.isArray(row.stack) ? row.stack : [],
    github: row.github ?? undefined,
    demo: row.demo ?? undefined,
    preview: row.preview,
    featured: row.featured ?? false,
    categories: editorial?.categories,
    status: editorial?.status,
    cases: editorial?.cases,
  };
}

const catalogue = sourceProjects.map((project): Project => {
  const entry = findProjectCase(project.slug);
  return entry ? { ...project, categories: entry.categories, status: entry.status, cases: entry.content } : project;
});

function repository({ github }: Project) {
  return github?.match(/^https:\/\/github\.com\/[^/]+\/([^/?#]+?)(?:\.git)?\/?$/)?.[1].toLowerCase();
}

// The one rule for the catalogue: projects in source come first and win over database rows for the same
// project. Any other database row is shown only if it links to a public repository and keeps the NDA rules.
function withSourceProjects(rows: Project[]): Project[] {
  const slugs = new Set(catalogue.map(({ slug }) => slug));
  const known = new Set(catalogue.map(repository));
  return [...catalogue, ...rows.filter((row) => {
    const name = repository(row);
    return name && !closedRepositories.includes(name) && !known.has(name) && !slugs.has(row.slug) && !breaksNda(JSON.stringify(row));
  })];
}

export function getHomeProjects(): Project[] {
  return catalogue.filter(({ slug }) => leadProjects.includes(slug));
}

function client() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function getProjects(): Promise<Project[]> {
  const supabase = client();
  if (!supabase) return catalogue;
  try {
    const { data, error } = await supabase.from("projects").select("*")
      .order("created_at", { ascending: false })
      .abortSignal(AbortSignal.timeout(2500));
    if (error || !data) throw error || new Error("No projects response");
    return withSourceProjects((data as DatabaseProject[]).map(fromDatabase));
  } catch {
    return catalogue;
  }
}

export const getProject = cache(async (slug: string): Promise<Project | undefined> => {
  return catalogue.find((item) => item.slug === slug) ?? (await getProjects()).find((item) => item.slug === slug);
});
