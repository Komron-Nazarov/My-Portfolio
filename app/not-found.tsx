"use client";

import Link from "next/link";
import { useLang } from "@/src/hooks/useLang";

const copy = {
  en: { title: "Page not found", home: "Return home" },
  ru: { title: "Страница не найдена", home: "Вернуться на главную" },
  tj: { title: "Саҳифа ёфт нашуд", home: "Бозгашт ба саҳифаи асосӣ" },
};

export default function NotFound() {
  const { lang } = useLang();
  const t = copy[lang];
  return (
    <div className="shell kn-page">
      <header className="kn-page-header">
        <p className="kn-meta">404</p>
        <h1>{t.title}</h1>
      </header>
      <Link href="/" className="kn-action">{t.home}</Link>
    </div>
  );
}
