"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useLang, type Lang } from "@/src/hooks/useLang";

// A text, or a list of texts. Links are written as [label](address).
export type LegalCopy = { title: string; intro: string; sections: readonly { id: string; title: string; body: readonly (string | readonly string[])[] }[] };

export const readingCopy = {
  en: { updated: "Updated: January 2, 2027", contents: "Contents" },
  ru: { updated: "Обновлено: 2 января 2027", contents: "Содержание" },
  tj: { updated: "Навсозӣ: 2 январи 2027", contents: "Мундариҷа" },
};

function withLinks(text: string): ReactNode[] {
  return text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, index) => {
    const [, label, href] = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/) ?? [];
    return href ? <Link key={index} href={href}>{label}</Link> : part;
  });
}

export default function LegalDocument({ copy, link }: {
  copy: Record<Lang, LegalCopy>;
  link: { href: string; labels: Record<Lang, string> };
}) {
  const { lang } = useLang();
  const { title, intro, sections } = copy[lang];
  const t = readingCopy[lang];
  return (
    <article className="reading-page">
      <header>
        <h1>{title}<span aria-hidden="true">.</span></h1>
        <p className="reading-date"><time dateTime="2027-01-02">{t.updated}</time></p>
        <p>{intro}</p>
      </header>
      <nav className="reading-contents" aria-label={t.contents}>
        <h2>{t.contents}</h2>
        <ol>{sections.map(({ id, title }) => <li key={id}><a href={`#${id}`}>{title}</a></li>)}</ol>
      </nav>
      {sections.map(({ id, title, body }) => (
        <section key={id} id={id}>
          <h2>{title}</h2>
          {body.map((block, index) => typeof block === "string"
            ? <p key={index}>{withLinks(block)}</p>
            : <ul key={index}>{block.map((item) => <li key={item}>{withLinks(item)}</li>)}</ul>)}
        </section>
      ))}
      <footer><Link href={link.href}>{link.labels[lang]}</Link></footer>
    </article>
  );
}
