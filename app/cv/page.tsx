import type { Metadata } from "next";
import ResumeDocument from "../components/ResumeDocument";
import { getHomeProjects } from "@/lib/project-data";
import { getSiteContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "CV",
  description: "CV of Komron Nazarov, iOS developer from Dushanbe. Can be printed or saved as PDF.",
  alternates: { canonical: "/cv" },
  openGraph: { url: "/cv", title: "CV — Komron Nazarov", description: "CV of Komron Nazarov, iOS developer from Dushanbe. Can be printed or saved as PDF." },
};

export default async function ResumePage() {
  return <ResumeDocument content={await getSiteContent(true)} projects={await getHomeProjects()} />;
}
