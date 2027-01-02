import { Suspense } from "react";
import PageLoading from "@/app/components/PageLoading";
import PortfolioExperience from "./components/PortfolioExperience";
import { getSiteContent } from "@/lib/site-content";
import { getHomeProjects } from "@/lib/project-data";

export const dynamic = "force-dynamic";

async function HomeContent() {
  return <PortfolioExperience projectItems={getHomeProjects()} content={await getSiteContent()} />;
}

export default function Home() {
  return <Suspense fallback={<PageLoading />}><HomeContent /></Suspense>;
}
