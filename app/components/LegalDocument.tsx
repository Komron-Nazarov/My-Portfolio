"use client";

import Link from "next/link";
import { useLang, type Lang } from "@/src/hooks/useLang";

type LegalCopy = {
  title: string;
  intro: string;
  sections: readonly (readonly [title: string, text: string])[];
};

const shared = {
  en: { updated: "Updated December 21, 2026", contact: "Email Komron Nazarov" },
  ru: { updated: "Обновлено 21 декабря 2026", contact: "Написать Комрону Назарову" },
  tj: { updated: "Навсозӣ 21 декабри 2026", contact: "Ба Комрон Назаров нависед" },
};

export default function LegalDocument({ copy, link }: {
  copy: Record<Lang, LegalCopy>;
  link: { href: string; labels: Record<Lang, string> };
}) {
  const { lang } = useLang();
  const content = copy[lang];
  return (
    <div className="lg-site">
      <article className="lg-container lg-page">
        <div className="lg-legal">
          <header>
            <h1>{content.title}</h1>
            <time dateTime="2026-12-21">{shared[lang].updated}</time>
            <p className="lg-lead">{content.intro}</p>
          </header>
          {content.sections.map(([title, text]) => (
            <section key={title}>
              <h2>{title}</h2>
              <p className="lg-body">{text}</p>
            </section>
          ))}
          <footer>
            <a className="lg-link" href="mailto:komron7nazarov@gmail.com">{shared[lang].contact}</a>
            <Link className="lg-link" href={link.href}>{link.labels[lang]}</Link>
          </footer>
        </div>
      </article>
    </div>
  );
}
