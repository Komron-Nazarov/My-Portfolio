"use client";

import Link from "next/link";
import { useLang, type Lang } from "@/src/hooks/useLang";

type LegalCopy = {
  title: string;
  intro: string;
  sections: readonly (readonly [title: string, text: string])[];
};

const shared = {
  en: { updated: "Updated November 28, 2026", contact: "Email Komron Nazarov" },
  ru: { updated: "Обновлено 28 ноября 2026", contact: "Написать Комрону Назарову" },
  tj: { updated: "Навсозӣ 28 ноябри 2026", contact: "Ба Комрон Назаров нависед" },
};

export default function LegalDocument({ copy, link }: {
  copy: Record<Lang, LegalCopy>;
  link: { href: string; labels: Record<Lang, string> };
}) {
  const { lang } = useLang();
  const content = copy[lang];
  return (
    <article className="legal-document">
      <header>
        <h1>{content.title}<span aria-hidden="true">.</span></h1>
        <time dateTime="2026-11-28">{shared[lang].updated}</time>
        <p>{content.intro}</p>
      </header>
      {content.sections.map(([title, text]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{text}</p>
        </section>
      ))}
      <footer>
        <a href="mailto:komron7nazarov@gmail.com">{shared[lang].contact}</a>
        <Link href={link.href}>{link.labels[lang]}</Link>
      </footer>
    </article>
  );
}
