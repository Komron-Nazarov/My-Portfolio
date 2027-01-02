"use client";

import Link from "next/link";
import { useLang } from "@/src/hooks/useLang";

const copy = {
  en: { title: "Page not found", text: "There is no such page or it has moved.", home: "Return home", projects: "See projects" },
  ru: { title: "Страница не найдена", text: "Такой страницы нет или её адрес изменился.", home: "Вернуться на главную", projects: "Смотреть проекты" },
  tj: { title: "Саҳифа ёфт нашуд", text: "Чунин саҳифа нест ё нишонии он иваз шудааст.", home: "Бозгашт ба саҳифаи асосӣ", projects: "Дидани лоиҳаҳо" },
};

export default function NotFound() {
  const { lang } = useLang();
  const t = copy[lang];
  return (
    <div className="shell kn-page">
      <header className="kn-page-header">
        <p className="kn-meta">404</p>
        <h1>{t.title}</h1>
        <p>{t.text}</p>
      </header>
      <div className="kn-profile-actions">
        <Link href="/" className="kn-action kn-primary">{t.home}</Link>
        <Link href="/projects" className="kn-action">{t.projects}</Link>
      </div>
    </div>
  );
}
