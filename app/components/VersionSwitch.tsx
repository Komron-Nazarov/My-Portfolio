"use client";

import Link from "next/link";
import type { Lang } from "@/src/hooks/useLang";

// Links between the regular site (/) and the iPhone mode (/iphone). The language is kept by useLang (localStorage).
export const versionCopy: Record<Lang, { iphone: string; regular: string; iphoneHint: string; regularHint: string }> = {
  en: { iphone: "iPhone mode", regular: "Regular site", iphoneHint: "Open the portfolio in iPhone mode", regularHint: "Back to the regular site" },
  ru: { iphone: "Режим iPhone", regular: "Обычный сайт", iphoneHint: "Открыть портфолио в режиме iPhone", regularHint: "Вернуться к обычному сайту" },
  tj: { iphone: "Реҷаи iPhone", regular: "Сайти муқаррарӣ", iphoneHint: "Кушодани портфолио дар реҷаи iPhone", regularHint: "Бозгашт ба сайти муқаррарӣ" },
};

export function PhoneIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.6" /><path d="M10.5 5h3" /></svg>;
}

export function SiteIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4.5" width="18" height="12" rx="1.8" /><path d="M9 20h6M12 16.5V20" /></svg>;
}

export default function VersionSwitch({ lang, to, className = "", onClick }: { lang: Lang; to: "iphone" | "regular"; className?: string; onClick?: () => void }) {
  const t = versionCopy[lang];
  const label = to === "iphone" ? t.iphone : t.regular;
  const hint = to === "iphone" ? t.iphoneHint : t.regularHint;
  return (
    <Link href={to === "iphone" ? "/iphone" : "/"} className={`kn-version-switch ${className}`} data-to={to} title={hint} aria-label={label} onClick={onClick}>
      {to === "iphone" ? <PhoneIcon /> : <SiteIcon />}
      <span>{label}</span>
    </Link>
  );
}
