"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/src/hooks/useLang";

const copy = {
  en: { name: "Komron Nazarov", profile: "Professional profile", privacy: "Privacy", terms: "Terms", nav: "Footer" },
  ru: { name: "Комрон Назаров", profile: "Профессиональный профиль", privacy: "Конфиденциальность", terms: "Условия", nav: "Нижняя навигация" },
  tj: { name: "Комрон Назаров", profile: "Маълумоти касбӣ", privacy: "Махфият", terms: "Шартҳо", nav: "Паймоиши поёнӣ" },
};

export default function Footer() {
  const pathname = usePathname();
  const { lang } = useLang();
  if (pathname === "/login" || pathname === "/reset-password" || pathname.startsWith("/admin")) return null;
  const t = copy[lang];
  return (
    <footer className="kn-footer">
      <div className="shell">
        <span>© {new Date().getFullYear()} {t.name}</span>
        <nav aria-label={t.nav}>
          <Link href="/profile">{t.profile}</Link>
          <Link href="/privacy">{t.privacy}</Link>
          <Link href="/terms">{t.terms}</Link>
        </nav>
      </div>
    </footer>
  );
}
