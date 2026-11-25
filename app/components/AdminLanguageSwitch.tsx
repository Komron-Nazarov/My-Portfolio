"use client";

import { useLang } from "@/src/hooks/useLang";

const labels = {
  en: { code: "EN", tag: "en", title: "Language", name: "English" },
  ru: { code: "RU", tag: "ru", title: "Язык", name: "Русский" },
  tj: { code: "TJ", tag: "tg", title: "Забон", name: "Тоҷикӣ" },
} as const;

export default function AdminLanguageSwitch() {
  const { lang, changeLang } = useLang();
  return (
    <div className="admin-language-switch" role="group" aria-label={labels[lang].title}>
      {(["en", "ru", "tj"] as const).map((id) => (
        <button type="button" key={id} lang={labels[id].tag} aria-pressed={lang === id}
          aria-label={labels[id].name} onClick={() => changeLang(id)}>{labels[id].code}</button>
      ))}
    </div>
  );
}
