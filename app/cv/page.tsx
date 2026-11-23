import type { Metadata } from "next";
import ProfessionalProfile from "../components/ProfessionalProfile";

export const metadata: Metadata = {
  title: "Résumé",
  description: "Printable résumé for Komron Nazarov, software developer focused on iOS and financial technology.",
  alternates: { canonical: "/cv" },
  openGraph: { url: "/cv", title: "Résumé — Komron Nazarov", description: "Printable résumé for Komron Nazarov, software developer focused on iOS and financial technology." },
};

export default function ResumePage() {
  return <ProfessionalProfile resume />;
}
