import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import ProjectCaseClient from "@/app/components/ProjectCaseClient";
import { closedRepositories } from "@/app/data/projects";
import { getProject } from "@/lib/project-data";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return {};

  const title = `${project.title} — Komron Nazarov`;
  const path = `/projects/${project.slug}`;
  const image = project.image && !project.image.startsWith("data:") && !/\.svg(?:\?|$)/i.test(project.image) ? project.image : "/opengraph-image";
  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: path },
    openGraph: { url: path, title, description: project.description, images: [{ url: image }] },
    twitter: { card: "summary_large_image", title, description: project.description, images: [image] },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project && closedRepositories.includes(slug)) redirect("/projects");
  if (!project) notFound();
  return <ProjectCaseClient project={project} content={project.cases} />;
}
