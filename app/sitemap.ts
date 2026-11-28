import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/project-data";

export const dynamic = "force-dynamic";

import { siteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const routes = ["/", "/projects", "/profile", "/cv", "/contact", "/privacy", "/terms", ...projects.map(({ slug }) => `/projects/${slug}`)];
  return routes.map((route) => ({ url: `${siteUrl}${route}` }));
}
