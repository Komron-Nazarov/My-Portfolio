"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang, type Lang } from "@/src/hooks/useLang";
import type { SiteContent } from "../data/site-content";

const copy = {
  en: { work: "Projects", contact: "Contact", profile: "Professional profile", privacy: "Privacy", terms: "Terms", site: "Site", elsewhere: "Elsewhere", channel: "Telegram channel", line: "iOS developer in Dushanbe working on financial products and the systems behind them.", build: "Build", local: "Local build", nav: "Footer" },
  ru: { work: "Проекты", contact: "Контакты", profile: "Профессиональный профиль", privacy: "Конфиденциальность", terms: "Условия", site: "Сайт", elsewhere: "Ссылки", channel: "Канал в Telegram", line: "iOS-разработчик из Душанбе. Работаю над финансовыми продуктами и системами, которые за ними стоят.", build: "Сборка", local: "Локальная сборка", nav: "Нижняя навигация" },
  tj: { work: "Лоиҳаҳо", contact: "Тамос", profile: "Маълумоти касбӣ", privacy: "Махфият", terms: "Шартҳо", site: "Сомона", elsewhere: "Пайвандҳо", channel: "Канали Telegram", line: "Таҳиягари iOS аз Душанбе. Дар маҳсулоти молиявӣ ва системаҳои пушти онҳо кор мекунам.", build: "Сохт", local: "Сохти маҳаллӣ", nav: "Паймоиши поёнӣ" },
};

export default function Footer({ names, contacts, build }: { names: Record<Lang, string>; contacts: SiteContent["contacts"]; build?: string }) {
  const pathname = usePathname();
  const { lang } = useLang();
  if (pathname === "/login" || pathname === "/reset-password" || pathname.startsWith("/admin")) return null;
  const t = copy[lang];
  const elsewhere = [
    ["GitHub", contacts.github],
    ["LinkedIn", contacts.linkedin],
    ["Telegram", contacts.telegram],
    ["Instagram", contacts.instagram],
    [t.channel, "https://t.me/KNazarovLife"],
  ].filter(([, href]) => href);

  return (
    <footer className="lg-footer">
      <div className="lg-container lg-footer-grid">
        <div className="lg-footer-brand">
          <strong style={{ color: "var(--lg-ink)" }}>{names[lang]}</strong>
          <p>{t.line}</p>
        </div>
        <nav aria-label={t.nav}>
          <h2>{t.site}</h2>
          <ul>
            <li><Link href="/projects">{t.work}</Link></li>
            <li><Link href="/profile">{t.profile}</Link></li>
            <li><Link href="/cv">CV</Link></li>
            <li><Link href="/contact">{t.contact}</Link></li>
          </ul>
        </nav>
        <div>
          <h2>{t.elsewhere}</h2>
          <ul>{elsewhere.map(([label, href]) => <li key={label}><a href={href} rel="me noopener">{label} <span aria-hidden="true">↗</span></a></li>)}</ul>
        </div>
      </div>
      <div className="lg-container lg-footer-bar">
        <span>© {new Date().getFullYear()} {names[lang]}</span>
        <span style={{ display: "flex", gap: 16 }}>
          <Link href="/privacy">{t.privacy}</Link>
          <Link href="/terms">{t.terms}</Link>
          <span>{build ? `${t.build} ${build}` : t.local}</span>
        </span>
      </div>
    </footer>
  );
}
