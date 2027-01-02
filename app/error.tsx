"use client";

import Link from "next/link";
import { useLang } from "@/src/hooks/useLang";

const copy = {
  en: { title: "Something went wrong", text: "The page did not load. Try again in a moment.", home: "Return home", retry: "Try again" },
  ru: { title: "Произошла ошибка", text: "Страница не загрузилась. Попробуйте ещё раз чуть позже.", home: "Вернуться на главную", retry: "Попробовать ещё раз" },
  tj: { title: "Хатое рух дод", text: "Саҳифа бор нашуд. Каме баъдтар бори дигар кӯшиш кунед.", home: "Бозгашт ба саҳифаи асосӣ", retry: "Бори дигар кӯшиш кунед" },
};

export default function ErrorPage({ unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  const { lang } = useLang();
  const t = copy[lang];
  return (
    <div className="shell kn-page">
      <header className="kn-page-header">
        <p className="kn-meta">500</p>
        <h1>{t.title}</h1>
        <p>{t.text}</p>
      </header>
      <div className="kn-profile-actions">
        <button type="button" className="kn-action kn-primary" onClick={unstable_retry}>{t.retry}</button>
        <Link href="/" className="kn-action">{t.home}</Link>
      </div>
    </div>
  );
}
