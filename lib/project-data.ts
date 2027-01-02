import "server-only";
import { cache } from "react";
import { closedRepositories, leadProjects, projects as sourceProjects } from "@/app/data/projects";
import { findProjectCase } from "@/app/data/project-cases";
import { repositories } from "@/app/data/repositories";
import { serverDatabase } from "@/lib/admin/db";
import { savedContentEnabled } from "@/lib/content-source";
import { breaksNda } from "@/lib/nda";
import { parseProject, type ProjectForm } from "@/lib/project-form";
import { isPublicRepository } from "@/lib/repositories";
import type { Project } from "@/app/types/project";

// source: the project in app/data that this row changes. Without it the row is a project of its own.
export type SavedProject = { id: number; slug: string; source: string | null; hidden: boolean; revision: number; content: unknown };

export const catalogue = sourceProjects.map((project): Project => {
  const entry = findProjectCase(project.slug);
  const github = Object.hasOwn(repositories, project.slug) ? `https://github.com/${repositories[project.slug]}` : undefined;
  return { ...project, github, ...(entry && { categories: entry.categories, status: entry.status, cases: entry.content }) };
});

function withForm(project: Project | undefined, form: ProjectForm): Project {
  const { editorial } = form;
  return {
    // The notice about the map belongs to the picture that came with the code.
    ...(project && { preview: project.preview, role: project.role, imageCredit: form.screen === project.screen || form.image === project.image ? project.imageCredit : undefined }),
    slug: form.slug, title: form.title, image: form.image, screen: form.screen || undefined, stack: form.stack,
    github: form.github || undefined, demo: form.demo || undefined, featured: form.featured,
    kind: editorial.kind || "Project", year: editorial.year || undefined, categories: editorial.categories, status: editorial.status,
    description: editorial.descriptions.en, ruDescription: editorial.descriptions.ru || undefined, tjDescription: editorial.descriptions.tj || undefined,
    cases: editorial.cases,
  };
}

const repositoryPath = /^https:\/\/github\.com\/([^/?#]+\/([^/?#]+?))(?:\.git)?\/?$/;
export const isClosedRepository = (github = "") => closedRepositories.includes(github.match(repositoryPath)?.[2].toLowerCase() ?? "");

// A project keeps its source link and the "open source" label only while its repository is public.
async function withSource(project: Project): Promise<Project> {
  const path = project.github?.match(repositoryPath)?.[1];
  const openSource = !!path && await isPublicRepository(path);
  return { ...project, openSource, github: openSource ? project.github : undefined };
}

function savedForm({ content }: SavedProject): ProjectForm | null {
  try {
    const form = parseProject(content);
    return breaksNda(JSON.stringify(form)) || isClosedRepository(form.github) ? null : form;
  } catch {
    return null;
  }
}

// The one rule for the catalogue: projects from app/data in their order, changed or hidden by a saved row,
// then the saved ones, newest first. A row that cannot be used leaves the project from app/data as it is.
function merge(rows: SavedProject[]): Project[] {
  const own = catalogue.flatMap((project) => {
    const row = rows.find(({ source }) => source === project.slug);
    if (row?.hidden) return [];
    const form = row && savedForm(row);
    return form ? withForm(project, form) : project;
  });
  const slugs = new Set(own.map(({ slug }) => slug));
  const added = rows.filter(({ source, hidden }) => !source && !hidden).sort((a, b) => b.id - a.id)
    .flatMap((row) => savedForm(row) ?? []).filter(({ slug }) => !slugs.has(slug));
  return [...own, ...added.map((form) => withForm(undefined, form))];
}

const listProjects = cache(async (): Promise<Project[]> => {
  if (!savedContentEnabled()) return catalogue;
  try {
    const { data, error } = await serverDatabase().from("portfolio_projects").select("id, slug, source, hidden, revision, content").abortSignal(AbortSignal.timeout(1800));
    return error || !data ? catalogue : merge(data as SavedProject[]);
  } catch {
    return catalogue;
  }
});

// The home page shows each project on a phone, so a project without a phone screen or a private one stays out.
export async function getHomeProjects(): Promise<Project[]> {
  const projects = await listProjects();
  const place = ({ slug }: Project) => (leadProjects.indexOf(slug) + 1) || leadProjects.length + 1;
  return Promise.all(projects.filter(({ featured, screen, status }) => featured && screen && status !== "private").sort((a, b) => place(a) - place(b)).map(withSource));
}

export async function getProjects(): Promise<Project[]> {
  return Promise.all((await listProjects()).map(withSource));
}

export const getProject = cache(async (slug: string): Promise<Project | undefined> => {
  const project = (await listProjects()).find((item) => item.slug === slug);
  return project && withSource(project);
});

// The public repository of this site, for the search.
export async function getSourceLink() {
  return (await getProject("my-portfolio"))?.github;
}
