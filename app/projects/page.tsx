import { Suspense } from "react";
import PageLoading from "@/app/components/PageLoading";
import type { Metadata } from "next";
import { getProjects } from "@/lib/project-data";
import ProjectIndexClient from "../components/ProjectIndexClient";

export const dynamic = "force-dynamic";
const description = "Browse engineering case studies by Komron Nazarov across iOS, web, backend and automation.";

export const metadata: Metadata = {
  title: "Project Explorer",
  description,
  alternates: { canonical: "/projects" },
  openGraph: { url: "/projects", title: "Project Explorer — Komron Nazarov", description },
};

async function ProjectsPageContent() {
  const projects = await getProjects();
  return <ProjectIndexClient projects={projects} />;
}

export default function ProjectsPage() {
  return <Suspense fallback={<PageLoading />}><ProjectsPageContent /></Suspense>;
}
