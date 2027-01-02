"use client";

import Image from "next/image";
import BrandMark from "./BrandMark";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import type { Lang } from "@/src/hooks/useLang";

const artwork = ["development", "management", "sport"] as const;
const drawings = { development: "/images/about-development.svg", management: "/images/about-management.svg", sport: "/images/about-sport-figure.webp" };

const copy = {
  en: { topics: ["Development", "Management", "Sport"], navigation: "About me topics" },
  ru: { topics: ["Разработка", "Управление", "Спорт"], navigation: "Темы раздела «Обо мне»" },
  tj: { topics: ["Таҳия", "Идоракунӣ", "Варзиш"], navigation: "Мавзӯъҳои бахши «Дар бораи ман»" },
};

export default function AboutTabs({ lang, title, about, resumeLabel }: {
  lang: Lang;
  title: string;
  about: string;
  resumeLabel: string;
}) {
  const t = copy[lang];
  const paragraphs = about.split(/\r?\n\s*\r?\n/).map((text) => text.trim()).filter(Boolean);
  const panels = [...paragraphs.slice(0, 2), paragraphs.slice(2).join("\n\n")].filter(Boolean);
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = Math.min(selected, Math.max(0, panels.length - 1));
  const hasTabs = panels.length > 1;

  function move(event: KeyboardEvent) {
    const last = panels.length - 1;
    const next = { ArrowRight: active === last ? 0 : active + 1, ArrowLeft: active === 0 ? last : active - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setSelected(next);
    tabs.current[next]?.focus();
  }

  return (
    <section id="about" className="studio-profile" aria-labelledby="home-about">
      <div className="shell studio-about">
        <h2 id="home-about">{title}</h2>
        {hasTabs && (
          <div className="studio-about-topics" role="tablist" aria-label={t.navigation} onKeyDown={move}>
            {panels.map((_, index) => (
              <button key={artwork[index]} ref={(node) => { tabs.current[index] = node; }} type="button" role="tab" id={`about-tab-${artwork[index]}`}
                aria-selected={index === active} aria-controls={`about-${artwork[index]}`} tabIndex={index === active ? 0 : -1}
                onClick={() => setSelected(index)}>
                {t.topics[index]}
              </button>
            ))}
          </div>
        )}
        <div className="studio-about-art" aria-hidden="true">
          <span className="studio-about-kn"><BrandMark variant="letters" /></span>
          <span className="studio-about-figure">
            {panels.map((_, index) => (
              <Image key={artwork[index]} src={drawings[artwork[index]]} alt="" fill loading="eager"
                data-active={index === active} sizes="(max-width: 680px) 230px, 560px" />
            ))}
          </span>
        </div>
        <div className="studio-about-panels">
          {panels.map((text, index) => (
            <div key={artwork[index]} id={`about-${artwork[index]}`} data-active={index === active}
              {...(hasTabs && { role: "tabpanel", "aria-labelledby": `about-tab-${artwork[index]}` })}>
              <p>{text}</p>
            </div>
          ))}
        </div>
        <div className="kn-profile-actions studio-about-links">
          <Link href="/cv" className="kn-action kn-primary">{resumeLabel}</Link>
        </div>
      </div>
    </section>
  );
}
