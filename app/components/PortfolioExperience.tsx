"use client";

import Link from "next/link";
import { useRef, type PointerEvent } from "react";
import { useLang } from "@/src/hooks/useLang";
import { profile } from "../data/profile";
import type { SiteContent } from "../data/site-content";
import type { Project } from "../types/project";
import ContactSection from "./ContactSection";
import EngineeringTimeline from "./EngineeringTimeline";
import FintechLab from "./FintechLab";
import WorkShowcase from "./WorkShowcase";

const copy = {
  en: { lab: "Try the lab", explore: "Explore projects", about: "Technology & Public Administration", expertise: "Expertise" },
  ru: { lab: "Попробовать демо", explore: "Смотреть проекты", about: "Технологии и государственное управление", expertise: "Специализация" },
  tj: { lab: "Санҷидани намоиш", explore: "Дидани лоиҳаҳо", about: "Технология ва идоракунии давлатӣ", expertise: "Самтҳои кор" },
};

function lightHero(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse") return;
  const hero = event.currentTarget;
  const rect = hero.getBoundingClientRect();
  const position = (event.clientX - rect.left) / rect.width;
  const intensity = Math.min(1, Math.max(0, (position - .46) * 5));
  hero.style.setProperty("--studio-glow", String(intensity));
}

export default function PortfolioExperience({ projectItems, content, iosCaseAvailable }: {
  projectItems: Project[];
  content: SiteContent;
  iosCaseAvailable: boolean;
}) {
  const { lang } = useLang();
  const startDemo = useRef<() => void>(null);
  const t = copy[lang];
  const labels = profile[lang];
  const p = content.locales[lang];
  const [first, ...surname] = p.name.split(/\s+/);

  return (
    <div className="kn-home studio-home">
      <div className="studio-hero-wrap" onPointerMove={lightHero}
        onPointerLeave={(event) => event.currentTarget.style.removeProperty("--studio-glow")}>
        <section className="shell studio-hero" aria-labelledby="hero-title">
          <div className="studio-intro">
            <p className="kn-meta studio-role">{p.role}</p>
            <h1 id="hero-title" data-owner-name>{first} {surname.length > 0 && <span>{surname.join(" ")}</span>}</h1>
            <p className="studio-specialty">{p.tagline}</p>
            <p className="studio-description">{p.heroIntro}</p>
            <div className="kn-profile-actions">
              <a href="#lab" className="kn-action kn-primary" onClick={() => startDemo.current?.()}>{t.lab}</a>
              <Link href="#work" className="kn-action">{t.explore}</Link>
            </div>
            <div className="kn-hero-links">
              <span>{p.location}</span>
              {content.contacts.github && <a href={content.contacts.github}>GitHub</a>}
              {content.contacts.linkedin && <a href={content.contacts.linkedin}>LinkedIn</a>}
            </div>
          </div>
          <FintechLab startRef={startDemo} lang={lang} portrait={content.portrait} portraitAlt={p.name} role={p.role} projects={projectItems} />
        </section>
      </div>

      <WorkShowcase projects={projectItems.slice(0, 6)} lang={lang} />

      <section id="about" className="studio-profile" aria-labelledby="home-about">
        <div className="shell studio-profile-inner">
          <div className="studio-monogram" aria-hidden="true">KN</div>
          <div className="studio-profile-copy">
            <h2 id="home-about">{t.about}</h2>
            <p>{p.about}</p>
            <div className="kn-profile-actions">
              <Link href="/profile" className="kn-action kn-primary">{labels.profile}</Link>
              <Link href="/cv" className="kn-action">{labels.openCv}</Link>
            </div>
          </div>
        </div>
      </section>

      <section id="system" className="shell kn-section" aria-labelledby="home-expertise">
        <header className="kn-section-heading"><h2 id="home-expertise">{t.expertise}</h2></header>
        <div className="kn-expertise-grid">
          {p.expertise.map((item, index) => (
            <article className="studio-expertise" key={index}>
              <details className="studio-disclosure">
                <summary>
                  {item.label && <span className="kn-meta">{item.label}</span>}
                  <strong>{item.title}</strong>
                </summary>
                <div className="studio-expertise-detail studio-disclosure-body">
                  <p>{item.detail}</p>
                  <ul className="kn-tags">{item.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
                </div>
              </details>
            </article>
          ))}
        </div>
      </section>

      <EngineeringTimeline lang={lang} entries={p.entries} iosCaseAvailable={iosCaseAvailable} />
      <ContactSection lang={lang} intro={p.contactIntro} contacts={content.contacts} />
    </div>
  );
}
