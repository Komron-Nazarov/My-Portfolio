"use client";

import Image from "next/image";
import Link from "next/link";
import { useLang } from "@/src/hooks/useLang";
import { categoryLabels, projectCategories, projectSummary } from "../data/project-explorer";
import { profile, professionalStack, socialLinks } from "../data/profile";
import type { Project } from "../types/project";
import ContactSection from "./ContactSection";
import EngineeringTimeline from "./EngineeringTimeline";
import ProjectCover from "./ProjectCover";

const copy = {
  en: {
    headline: "Engineering digital products.",
    specialty: "iOS · FinTech · Web · AI & Automation",
    intro: "I build software and connect engineering decisions with product needs and business processes.",
    explore: "Explore projects", work: "Selected projects", about: "Technology & Management", expertise: "Expertise",
    practice: ["Professional focus", "Project experience", "Applied practices"],
    technology: ["iOS development", "Web and backend", "Automation and AI"],
    automation: ["Telegram bots", "Workflow integration", "AI-assisted development"],
    aboutText: "Studying Management helps me understand how teams use the software I build. I’m interested in making complex operations easier to follow through clear interfaces and reliable workflows.",
    portrait: "Portrait of Komron Nazarov",
  },
  ru: {
    headline: "Разрабатываю цифровые продукты.",
    specialty: "iOS · Финтех · Веб · ИИ и автоматизация",
    intro: "Создаю программное обеспечение и связываю инженерные решения с задачами продукта и рабочими процессами.",
    explore: "Смотреть проекты", work: "Избранные проекты", about: "Технологии и менеджмент", expertise: "Специализация",
    practice: ["Профессиональный фокус", "Проектный опыт", "Прикладные практики"],
    technology: ["Разработка под iOS", "Веб и серверная часть", "Автоматизация и ИИ"],
    automation: ["Боты Telegram", "Интеграция рабочих процессов", "Разработка с помощью ИИ"],
    aboutText: "Изучаю менеджмент, чтобы лучше понимать, как команды используют программное обеспечение. Мне интересно упрощать сложные операции с помощью понятных интерфейсов и надёжных рабочих процессов.",
    portrait: "Портрет Комрона Назарова",
  },
  tj: {
    headline: "Маҳсулоти рақамӣ таҳия мекунам.",
    specialty: "iOS · Финтех · Веб · Зеҳни сунъӣ ва автоматикунонӣ",
    intro: "Нармафзор месозам ва қарорҳои муҳандисиро ба ниёзҳои маҳсулот ва равандҳои корӣ мепайвандам.",
    explore: "Дидани лоиҳаҳо", work: "Лоиҳаҳои баргузида", about: "Технология ва менеҷмент", expertise: "Самтҳои кор",
    practice: ["Самти асосии кор", "Таҷрибаи лоиҳавӣ", "Усулҳои амалӣ"],
    technology: ["Таҳияи барнома барои iOS", "Веб ва қисми серверӣ", "Автоматикунонӣ ва зеҳни сунъӣ"],
    automation: ["Ботҳои Telegram", "Пайвастани равандҳои корӣ", "Таҳия бо ёрии зеҳни сунъӣ"],
    aboutText: "Менеҷментро меомӯзам, то беҳтар фаҳмам, ки гурӯҳҳо нармафзорро чӣ гуна истифода мекунанд. Ба содда кардани амалиёти мураккаб тавассути интерфейсҳои фаҳмо ва равандҳои боэътимод таваҷҷуҳ дорам.",
    portrait: "Акси Комрон Назаров",
  },
};

export default function PortfolioExperience({ projectItems }: { projectItems: Project[] }) {
  const { lang } = useLang();
  const t = copy[lang];
  const p = profile[lang];
  const skills = [professionalStack, ["TypeScript", "React", "Next.js", "Go", "Python", "PostgreSQL", "Docker"], t.automation];

  return (
    <div className="kn-home">
      <section className="shell kn-hero" aria-labelledby="hero-title">
        <div>
          <p className="kn-meta">{p.name} / {p.role}</p>
          <h1 id="hero-title">{t.headline}</h1>
          <p className="kn-hero-specialty">{t.specialty}</p>
          <p className="kn-hero-intro">{t.intro}</p>
          <div className="kn-profile-actions">
            <Link href="/projects" className="kn-action kn-primary">{t.explore}</Link>
            <Link href="/profile" className="kn-action">{p.profile}</Link>
          </div>
          <div className="kn-hero-links">
            <span>{p.location}</span>
            <a href={socialLinks.github}>GitHub</a>
            <a href={socialLinks.linkedin}>LinkedIn</a>
          </div>
        </div>
        <div className="kn-hero-portrait">
          <Image src="/images/KN777.webp" alt={t.portrait} width={1254} height={1254} sizes="(max-width: 680px) 90vw, (max-width: 1120px) 38vw, 460px" preload />
        </div>
      </section>

      <section id="work" className="shell kn-section" aria-labelledby="home-work">
        <header className="kn-section-heading"><h2 id="home-work">{t.work}</h2><Link href="/projects" className="kn-action">{t.explore}</Link></header>
        <div className="explorer-grid" id="evidence">
          {projectItems.slice(0, 3).map((project) => (
            <article key={project.slug} className="explorer-card">
              <Link href={`/projects/${project.slug}`} className="explorer-card-link">
                <ProjectCover project={project} category={projectCategories(project).map((category) => categoryLabels[lang][category])[0] || project.kind} sizes="(max-width: 680px) 100vw, 33vw" />
                <div className="explorer-card-body">
                  <h3>{project.title}</h3>
                  <p>{projectSummary(project, lang)}</p>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section id="about" className="shell kn-section kn-about" aria-labelledby="home-about">
        <h2 id="home-about">{t.about}</h2>
        <div><p>{t.aboutText}</p><Link href="/profile" className="kn-back">{p.profile}</Link></div>
      </section>

      <section id="system" className="shell kn-section" aria-labelledby="home-expertise">
        <header className="kn-section-heading"><h2 id="home-expertise">{t.expertise}</h2></header>
        <div className="kn-expertise-grid">
          {skills.map((items, index) => (
            <article key={t.technology[index]}>
              <p className="kn-meta">{t.practice[index]}</p>
              <h3>{t.technology[index]}</h3>
              <ul className="kn-tags">{items.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
          ))}
        </div>
      </section>

      <EngineeringTimeline lang={lang} />
      <ContactSection lang={lang} />
    </div>
  );
}
