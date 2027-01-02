"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/src/hooks/useLang";
import BrandMark from "./BrandMark";

const copy = {
  en: { privacy: "Privacy", terms: "Terms", nav: "Footer" },
  ru: { privacy: "Конфиденциальность", terms: "Условия", nav: "Нижняя навигация" },
  tj: { privacy: "Махфият", terms: "Шартҳо", nav: "Паймоиши поёнӣ" },
};

export default function Footer() {
  const pathname = usePathname();
  const { lang } = useLang();
  if (pathname === "/login" || pathname === "/reset-password" || pathname.startsWith("/admin")) return null;
  const t = copy[lang];
  return (
    <footer className="kn-footer">
      <div className="shell">
        <span className="footer-owner"><BrandMark /> by Komron Nazarov</span>
        <span>© {new Date().getFullYear()}</span>
        <nav aria-label={t.nav}>
          <Link href="/cv">CV</Link>
          <Link href="/privacy">{t.privacy}</Link>
          <Link href="/terms">{t.terms}</Link>
        </nav>
      </div>
    </footer>
  );
}
