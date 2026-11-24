import type { Metadata } from "next";
import ResumeDocument from "../components/ResumeDocument";
import { getSiteContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Résumé",
  description: "Printable résumé for Komron Nazarov, software developer focused on iOS and financial technology.",
  alternates: { canonical: "/cv" },
  openGraph: { url: "/cv", title: "Résumé — Komron Nazarov", description: "Printable résumé for Komron Nazarov, software developer focused on iOS and financial technology." },
};

export default async function ResumePage() {
  return <ResumeDocument content={await getSiteContent()} />;
}
