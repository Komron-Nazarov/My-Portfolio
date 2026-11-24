import type { Metadata } from "next";
import ProfessionalProfile from "../components/ProfessionalProfile";
import { getSiteContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Professional Profile",
  description: "Komron Nazarov’s software development experience, iOS and FinTech focus, education and contact information.",
  alternates: { canonical: "/profile" },
  openGraph: { url: "/profile", title: "Professional Profile — Komron Nazarov", description: "Komron Nazarov’s software development experience, iOS and FinTech focus, education and contact information." },
};

export default async function ProfilePage() {
  return <ProfessionalProfile content={await getSiteContent()} />;
}
