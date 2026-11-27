import PortfolioExperience from "./components/PortfolioExperience";
import { getSiteContent } from "@/lib/site-content";
import { getProjects } from "@/lib/project-data";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [projects, content] = await Promise.all([getProjects(), getSiteContent()]);
  return (
    <PortfolioExperience projectItems={projects.filter(({ featured }) => featured)} content={content}
      iosCaseAvailable={projects.some(({ slug }) => slug === "ios-fintech")} />
  );
}
