import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import "./globals.css";
import "./kn-portfolio.css";
import "./studio.css";
import "./interactions.css";
import "./lab-phone.css";
import "./contact-stage.css";
import "./search.css";
import "./modern.css";
import { getSiteContent } from "@/lib/site-content";
import { getSourceLink } from "@/lib/project-data";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import { siteUrl } from "@/lib/site-url";
const interTight = localFont({ src: "../public/InterTight-variable.ttf", weight: "100 900", variable: "--font-inter-tight", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Komron Nazarov — iOS Developer · FinTech", template: "%s — Komron Nazarov" },
  description: "Komron Nazarov, iOS developer in financial services, based in Dushanbe. Experience, projects and CV.",
  applicationName: "Komron Nazarov Portfolio",
  authors: [{ name: "Komron Nazarov", url: siteUrl }],
  creator: "Komron Nazarov",
  publisher: "Komron Nazarov",
  keywords: ["Komron Nazarov", "iOS Developer", "Swift Developer", "SwiftUI", "UIKit", "FinTech"],
  icons: { icon: [{ url: "/favicon.ico", sizes: "16x16 24x24 32x32 48x48" }, { url: "/brand/favicon.svg", type: "image/svg+xml" }], apple: "/brand/apple-icon.png" },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Komron Nazarov",
    title: "Komron Nazarov — iOS Developer · FinTech",
    description: "iOS developer in financial services. Experience, projects and CV.",
    locale: "en_US",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Komron Nazarov — iOS Developer · FinTech" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Komron Nazarov — iOS Developer · FinTech",
    description: "iOS developer in financial services. Experience, projects and CV.",
    images: ["/opengraph-image"],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  category: "technology",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#111112", colorScheme: "dark" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Komron Nazarov",
  url: siteUrl,
  jobTitle: "iOS Developer",
  knowsAbout: ["iOS", "Swift", "SwiftUI", "UIKit", "REST API", "FinTech"],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const content = await getSiteContent();
  const names = { en: content.locales.en.name, ru: content.locales.ru.name, tj: content.locales.tj.name };
  const contact = content.contacts;
  const person = { ...jsonLd, name: names.en, jobTitle: "iOS Developer", sameAs: [contact.github, contact.linkedin, contact.telegram, contact.instagram].filter(Boolean) };
  return (
    <html lang="ru">
      <body className={interTight.variable}>
        <script nonce={nonce} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
        <Navbar names={names} contacts={{ github: contact.github, linkedin: contact.linkedin, telegram: contact.telegram, instagram: contact.instagram }} sourceLink={await getSourceLink()} />
        <main id="main-content" tabIndex={-1}>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
