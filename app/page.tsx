import PortfolioExperience from "./components/PortfolioExperience";
import { getSiteContent } from "@/lib/site-content";
import { getHomeProjects } from "@/lib/project-data";

export const dynamic = "force-dynamic";

// Without a loading screen in between, so the page is also complete without JavaScript.
export default async function Home() {
  return <PortfolioExperience projectItems={await getHomeProjects()} content={await getSiteContent()} />;
}
