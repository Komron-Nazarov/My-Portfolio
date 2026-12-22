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
import { getSiteContent } from "@/lib/site-content";
import Navbar from "./components/Navbar";
import { socialLinks } from "./data/profile";
import Footer from "./components/Footer";

import { siteUrl } from "@/lib/site-url";
const plexCondensed = localFont({ src: "../public/IBMPlexSansCondensed-Bold.ttf", weight: "700", variable: "--font-studio-display", display: "swap", preload: false });
const tektur = localFont({ src: "../public/Tektur-variable.ttf", weight: "400 900", variable: "--font-studio-cyrillic", display: "swap", preload: false });
const geologica = localFont({ src: "../public/Geologica-variable.ttf", weight: "100 900", variable: "--font-geologica", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Komron Nazarov — Software Developer · FinTech", template: "%s — Komron Nazarov" },
  description: "Komron Nazarov, software developer in Dushanbe focused on iOS and FinTech. Explore engineering case studies, experience and resume.",
  applicationName: "Komron Nazarov Portfolio",
  authors: [{ name: "Komron Nazarov", url: siteUrl }],
  creator: "Komron Nazarov",
  publisher: "Komron Nazarov",
  other: { "contact:email": "komron7nazarov@gmail.com" },
  keywords: ["Komron Nazarov", "Software Engineer", "Full Stack Developer", "iOS Developer", "Swift Developer", "SwiftUI", "UIKit", "Go Developer", "Next.js Developer", "Product Engineer", "Telegram Bot Developer"],
  icons: { icon: "/icon.jpg", apple: "/icon.jpg" },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Komron Nazarov",
    title: "Komron Nazarov — Software Developer · FinTech",
    description: "Explore iOS, FinTech, web, backend and automation projects by Komron Nazarov.",
    locale: "en_US",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Komron Nazarov — Software Developer · FinTech" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Komron Nazarov — Software Developer · FinTech",
    description: "Explore iOS, FinTech, web, backend and automation projects by Komron Nazarov.",
    images: ["/opengraph-image"],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  category: "technology",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#080808", colorScheme: "dark" };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Komron Nazarov",
  url: siteUrl,
  jobTitle: "Software Developer",
  email: socialLinks.email,
  sameAs: [socialLinks.github, socialLinks.linkedin, socialLinks.telegram, socialLinks.instagram],
  knowsAbout: ["Next.js", "React", "TypeScript", "Swift", "SwiftUI", "UIKit", "Go", "Python", "PostgreSQL", "Product engineering", "Telegram bots"],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const content = await getSiteContent();
  const names = { en: content.locales.en.name, ru: content.locales.ru.name, tj: content.locales.tj.name };
  const contact = content.contacts;
  const person = { ...jsonLd, name: names.en, jobTitle: content.locales.en.role, email: contact.email, sameAs: [contact.github, contact.linkedin, contact.telegram, contact.instagram].filter(Boolean) };
  return (
    <html lang="ru">
      <body className={`${geologica.variable} ${plexCondensed.variable} ${tektur.variable}`}>
        <script nonce={nonce} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
        <Navbar names={names} />
        <main id="main-content" tabIndex={-1}>{children}</main>
        <Footer names={names} />
      </body>
    </html>
  );
}
