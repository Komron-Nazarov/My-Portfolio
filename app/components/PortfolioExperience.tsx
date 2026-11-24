"use client";

import Link from "next/link";
import { useLang } from "@/src/hooks/useLang";
import { profile, professionalStack, socialLinks } from "../data/profile";
import type { Project } from "../types/project";
import ContactSection from "./ContactSection";
import EngineeringTimeline from "./EngineeringTimeline";
import FintechLab from "./FintechLab";
import WorkShowcase from "./WorkShowcase";

const copy = {
  en: {
    firstName: "Komron", lastName: "Nazarov", lab: "Try the lab",
    specialty: "iOS · FinTech · Web · AI & Automation",
    intro: "I build software and connect engineering decisions with product needs and business processes.",
    explore: "Explore projects", about: "Technology & Management", expertise: "Expertise",
    practice: ["Professional focus", "Project experience", "Applied practices"],
    technology: ["iOS development", "Web and backend", "Automation and AI"],
    automation: ["Telegram bots", "Workflow integration", "AI-assisted development"],
    aboutText: "Studying Management helps me understand how teams use the software I build. I’m interested in making complex operations easier to follow through clear interfaces and reliable workflows.",
    portrait: "Portrait of Komron Nazarov",
  },
  ru: {
    firstName: "Комрон", lastName: "Назаров", lab: "Попробовать демо",
    specialty: "iOS · Финтех · Веб · ИИ и автоматизация",
    intro: "Создаю программное обеспечение и связываю инженерные решения с задачами продукта и рабочими процессами.",
    explore: "Смотреть проекты", about: "Технологии и менеджмент", expertise: "Специализация",
    practice: ["Профессиональный фокус", "Проектный опыт", "Прикладные практики"],
    technology: ["Разработка под iOS", "Веб и серверная часть", "Автоматизация и ИИ"],
    automation: ["Боты Telegram", "Интеграция рабочих процессов", "Разработка с помощью ИИ"],
    aboutText: "Изучаю менеджмент, чтобы лучше понимать, как команды используют программное обеспечение. Мне интересно упрощать сложные операции с помощью понятных интерфейсов и надёжных рабочих процессов.",
    portrait: "Портрет Комрона Назарова",
  },
  tj: {
    firstName: "Комрон", lastName: "Назаров", lab: "Санҷидани намоиш",
    specialty: "iOS · Финтех · Веб · Зеҳни сунъӣ ва автоматикунонӣ",
    intro: "Нармафзор месозам ва қарорҳои муҳандисиро ба ниёзҳои маҳсулот ва равандҳои корӣ мепайвандам.",
    explore: "Дидани лоиҳаҳо", about: "Технология ва менеҷмент", expertise: "Самтҳои кор",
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
    <div className="kn-home studio-home">
      <div className="studio-hero-wrap">
        <section className="shell studio-hero" aria-labelledby="hero-title">
          <div className="studio-intro">
            <p className="kn-meta studio-role">{p.role}</p>
            <h1 id="hero-title">{t.firstName} <span>{t.lastName}</span></h1>
            <p className="studio-specialty">{t.specialty}</p>
            <p className="studio-description">{t.intro}</p>
            <div className="kn-profile-actions">
              <a href="#lab" className="kn-action kn-primary">{t.lab}</a>
              <Link href="#work" className="kn-action">{t.explore}</Link>
            </div>
            <div className="kn-hero-links">
              <span>{p.location}</span>
              <a href={socialLinks.github}>GitHub</a>
              <a href={socialLinks.linkedin}>LinkedIn</a>
            </div>
          </div>
          <FintechLab lang={lang} portraitAlt={t.portrait} />
        </section>
      </div>

      <WorkShowcase projects={projectItems.slice(0, 6)} lang={lang} />

      <section id="about" className="studio-profile" aria-labelledby="home-about">
        <div className="shell studio-profile-inner">
          <div className="studio-monogram" aria-hidden="true">KN</div>
          <div className="studio-profile-copy">
            <h2 id="home-about">{t.about}</h2>
            <p>{t.aboutText}</p>
            <div className="kn-profile-actions">
              <Link href="/profile" className="kn-action kn-primary">{p.profile}</Link>
              <Link href="/cv" className="kn-action">{p.openCv}</Link>
            </div>
          </div>
        </div>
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
