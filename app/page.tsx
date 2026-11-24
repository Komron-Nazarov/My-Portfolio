import PortfolioExperience from "./components/PortfolioExperience";
import { getSiteContent } from "@/lib/site-content";
import { getProjects } from "@/lib/project-data";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [projects, content] = await Promise.all([getProjects(true), getSiteContent()]);
  return <PortfolioExperience projectItems={projects} content={content} />;
}
