"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang, type Lang } from "@/src/hooks/useLang";

const copy = {
  en: { work: "Projects", contact: "Contact", profile: "Professional profile", privacy: "Privacy", terms: "Terms", nav: "Footer" },
  ru: { work: "Проекты", contact: "Контакты", profile: "Профессиональный профиль", privacy: "Конфиденциальность", terms: "Условия", nav: "Нижняя навигация" },
  tj: { work: "Лоиҳаҳо", contact: "Тамос", profile: "Маълумоти касбӣ", privacy: "Махфият", terms: "Шартҳо", nav: "Паймоиши поёнӣ" },
};

export default function Footer({ names }: { names: Record<Lang, string> }) {
  const pathname = usePathname();
  const { lang } = useLang();
  if (pathname === "/login" || pathname === "/reset-password" || pathname.startsWith("/admin") || pathname.startsWith("/iphone")) return null;
  const t = copy[lang];
  return (
    <footer className="kn-footer">
      <div className="shell">
        <span>© {new Date().getFullYear()} {names[lang]}</span>
        <nav aria-label={t.nav}>
          <Link href="/projects">{t.work}</Link>
          <Link href="/profile">{t.profile}</Link>
          <Link href="/cv">CV</Link>
          <Link href="/contact">{t.contact}</Link>
          <Link href="/privacy">{t.privacy}</Link>
          <Link href="/terms">{t.terms}</Link>
        </nav>
      </div>
    </footer>
  );
}
