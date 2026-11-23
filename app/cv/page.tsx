import type { Metadata } from "next";
import ProfessionalProfile from "../components/ProfessionalProfile";

export const metadata: Metadata = {
  title: "Résumé",
  description: "Printable résumé for Komron Nazarov, software developer focused on iOS and financial technology.",
  alternates: { canonical: "/cv" },
};

export default function ResumePage() {
  return <ProfessionalProfile resume />;
}
