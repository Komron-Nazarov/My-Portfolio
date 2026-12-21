"use client";

import { useLang } from "@/src/hooks/useLang";

const copy = {
  en: { title: "Something went wrong", retry: "Try again" },
  ru: { title: "Произошла ошибка", retry: "Попробовать ещё раз" },
  tj: { title: "Хатое рух дод", retry: "Бори дигар кӯшиш кунед" },
};

export default function ErrorPage({ unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  const { lang } = useLang();
  const t = copy[lang];
  return (
    <div className="lg-site">
      <div className="lg-container lg-page">
        <header className="lg-page-head">
          <h1>{t.title}</h1>
        </header>
        <button type="button" className="lg-btn lg-btn-primary" onClick={unstable_retry}>{t.retry}</button>
      </div>
    </div>
  );
}
