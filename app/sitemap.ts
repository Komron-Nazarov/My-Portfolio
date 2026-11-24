import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/project-data";

export const dynamic = "force-dynamic";

const siteUrl = "https://kn-portfolio-one.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const routes = ["/", "/projects", "/profile", "/cv", "/contact", "/privacy", "/terms", ...projects.map(({ slug }) => `/projects/${slug}`)];
  return routes.map((route) => ({ url: `${siteUrl}${route}` }));
}
