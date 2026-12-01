import { Suspense } from "react";
import PageLoading from "@/app/components/PageLoading";
import PortfolioExperience from "./components/PortfolioExperience";
import { getSiteContent } from "@/lib/site-content";
import { getProjects } from "@/lib/project-data";

export const dynamic = "force-dynamic";

async function HomeContent() {
  const [projects, content] = await Promise.all([getProjects(), getSiteContent()]);
  return (
    <PortfolioExperience projectItems={projects.filter(({ featured }) => featured)} content={content}
      iosCaseAvailable={projects.some(({ slug }) => slug === "ios-fintech")} />
  );
}

export default function Home() {
  return <Suspense fallback={<PageLoading />}><HomeContent /></Suspense>;
}
