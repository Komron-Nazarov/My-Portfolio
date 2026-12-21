import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import "./globals.css";
import "./kn-portfolio.css";
import "./studio.css";
import "./interactions.css";
import "./ledger.css";
import { getSiteContent } from "@/lib/site-content";
import Navbar from "./components/Navbar";
import { socialLinks } from "./data/profile";
import Footer from "./components/Footer";

import { siteUrl } from "@/lib/site-url";
const geologica = localFont({ src: "../public/Geologica-variable.ttf", weight: "100 900", variable: "--font-geologica", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Komron Nazarov — iOS Developer · FinTech", template: "%s — Komron Nazarov" },
  description: "Komron Nazarov, iOS developer in Dushanbe working on financial products. Case studies, an interactive banking demo, experience and resume.",
  applicationName: "Komron Nazarov Portfolio",
  authors: [{ name: "Komron Nazarov", url: siteUrl }],
  creator: "Komron Nazarov",
  publisher: "Komron Nazarov",
  keywords: ["Komron Nazarov", "iOS Developer", "FinTech", "Software Engineer", "Swift Developer", "SwiftUI", "UIKit", "Go Developer", "Next.js Developer", "Product Engineer", "Telegram Bot Developer"],
  icons: { icon: "/icon.jpg", apple: "/icon.jpg" },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Komron Nazarov",
    title: "Komron Nazarov — iOS Developer · FinTech",
    description: "Explore iOS, FinTech, web, backend and automation projects by Komron Nazarov.",
    locale: "en_US",
    alternateLocale: ["ru_RU", "tg_TJ"],
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Komron Nazarov — iOS Developer · FinTech" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Komron Nazarov — iOS Developer · FinTech",
    description: "Explore iOS, FinTech, web, backend and automation projects by Komron Nazarov.",
    images: ["/opengraph-image"],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  category: "technology",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f5f4ef" }, { media: "(prefers-color-scheme: dark)", color: "#0e1013" }], colorScheme: "light dark" };

const jsonLd = {
  "@type": "Person",
  "@id": `${siteUrl}/#person`,
  name: "Komron Nazarov",
  url: siteUrl,
  jobTitle: "Software Developer",
  email: socialLinks.email,
  address: { "@type": "PostalAddress", addressLocality: "Dushanbe", addressCountry: "TJ" },
  sameAs: [socialLinks.github, socialLinks.linkedin, socialLinks.telegram, socialLinks.instagram],
  knowsLanguage: ["tg", "ru", "en"],
  knowsAbout: ["iOS development", "Swift", "SwiftUI", "UIKit", "REST APIs", "FinTech", "Next.js", "React", "TypeScript", "Go", "Python", "PostgreSQL", "Workflow automation"],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const content = await getSiteContent();
  const names = { en: content.locales.en.name, ru: content.locales.ru.name, tj: content.locales.tj.name };
  const contact = content.contacts;
  const person = { ...jsonLd, name: names.en, jobTitle: content.locales.en.role, email: contact.email, sameAs: [contact.github, contact.linkedin, contact.telegram, contact.instagram].filter(Boolean) };
  const structuredData = { "@context": "https://schema.org", "@type": "ProfilePage", url: siteUrl, mainEntity: person };
  const build = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);
  return (
    <html lang="en">
      <body className={geologica.variable}>
        <script nonce={nonce} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
        <Navbar names={names} email={contact.email} />
        <main id="main-content" tabIndex={-1}>{children}</main>
        <Footer names={names} contacts={contact} build={build} />
      </body>
    </html>
  );
}
