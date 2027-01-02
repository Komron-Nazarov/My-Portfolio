import type { Metadata } from "next";
import { getSiteContent } from "@/lib/site-content";
import ContactPageContent from "../components/ContactPageContent";

export const metadata: Metadata = { title: "Contacts", alternates: { canonical: "/contact" } };
export const dynamic = "force-dynamic";

export default async function ContactPage() {
  return <ContactPageContent content={await getSiteContent()} />;
}
