"use client";

import Link from "next/link";
import { useLang } from "@/src/hooks/useLang";
import type { SiteContent } from "../data/site-content";
import type { Project } from "../types/project";
import AboutSection from "./AboutSection";
import ContactSection from "./ContactSection";
import EngineeringTimeline from "./EngineeringTimeline";
import ExpertiseGrid from "./ExpertiseGrid";
import PhoneLab from "./PhoneLab";
import WorkShowcase from "./WorkShowcase";

const copy = {
  en: {
    status: "Currently: iOS developer in financial services",
    lead: "I build iOS interfaces for financial products and the systems behind them.",
    demo: "Try the banking demo", work: "View work", cv: "Resume",
    focus: "Focus", focusValue: "iOS · Swift · SwiftUI · UIKit", also: "Also", alsoValue: "Web · Go · Python · Automation",
    base: "Based in", languages: "Languages", languagesValue: "TJ · RU · EN",
    expertiseIndex: "03", expertise: "Capabilities", expertiseIntro: "Where I spend my engineering time, and the tools I use there.",
  },
  ru: {
    status: "Сейчас: iOS-разработчик в финансовой сфере",
    lead: "Создаю iOS-интерфейсы для финансовых продуктов и системы, которые за ними стоят.",
    demo: "Открыть банковское демо", work: "Смотреть работы", cv: "Резюме",
    focus: "Фокус", focusValue: "iOS · Swift · SwiftUI · UIKit", also: "Также", alsoValue: "Веб · Go · Python · Автоматизация",
    base: "Город", languages: "Языки", languagesValue: "TJ · RU · EN",
    expertiseIndex: "03", expertise: "Компетенции", expertiseIntro: "На что уходит моё инженерное время и какими инструментами я пользуюсь.",
  },
  tj: {
    status: "Ҳоло: таҳиягари iOS дар соҳаи молия",
    lead: "Интерфейсҳои iOS барои маҳсулоти молиявӣ ва системаҳои пушти онҳоро месозам.",
    demo: "Кушодани намоиши бонкӣ", work: "Дидани корҳо", cv: "Ҳолнома",
    focus: "Самт", focusValue: "iOS · Swift · SwiftUI · UIKit", also: "Инчунин", alsoValue: "Веб · Go · Python · Автоматикунонӣ",
    base: "Шаҳр", languages: "Забонҳо", languagesValue: "TJ · RU · EN",
    expertiseIndex: "03", expertise: "Салоҳиятҳо", expertiseIntro: "Вақти муҳандисии ман ба чӣ сарф мешавад ва бо кадом абзорҳо кор мекунам.",
  },
};

export default function PortfolioExperience({ projectItems, content }: {
  projectItems: Project[];
  content: SiteContent;
  iosCaseAvailable?: boolean;
}) {
  const { lang } = useLang();
  const t = copy[lang];
  const p = content.locales[lang];
  const [first, ...surname] = p.name.split(/\s+/);

  function openDemo() {
    const lab = document.getElementById("lab");
    lab?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    lab?.focus({ preventScroll: true });
  }

  return (
    <div className="lg-site">
      <section className="lg-container lg-hero" aria-labelledby="hero-title">
        <div className="lg-hero-copy">
          <p className="lg-status"><i aria-hidden="true" />{t.status}</p>
          <h1 id="hero-title" data-owner-name>{first} {surname.length > 0 && <span>{surname.join(" ")}</span>}</h1>
          <p className="lg-hero-lead">{t.lead}</p>
          <p className="lg-hero-intro">{p.heroIntro}</p>
          <div className="lg-actions">
            <a href="#lab" className="lg-btn lg-btn-primary" onClick={(event) => { event.preventDefault(); openDemo(); }}>{t.demo}</a>
            <Link href="#work" className="lg-btn">{t.work}</Link>
            <Link href="/cv" className="lg-btn lg-btn-ghost">{t.cv} <span className="lg-arrow" aria-hidden="true">↗</span></Link>
          </div>
          <dl className="lg-facts">
            <div><dt>{t.focus}</dt><dd>{t.focusValue}</dd></div>
            <div><dt>{t.also}</dt><dd>{t.alsoValue}</dd></div>
            <div><dt>{t.base}</dt><dd>{p.location} · UTC+5</dd></div>
            <div><dt>{t.languages}</dt><dd>{t.languagesValue}</dd></div>
          </dl>
          <div className="lg-hero-links">
            {content.contacts.github && <a className="lg-link" href={content.contacts.github} rel="me">GitHub</a>}
            {content.contacts.linkedin && <a className="lg-link" href={content.contacts.linkedin} rel="me">LinkedIn</a>}
            {content.contacts.telegram && <a className="lg-link" href={content.contacts.telegram} rel="me">Telegram</a>}
          </div>
        </div>
        <PhoneLab lang={lang} />
      </section>

      <WorkShowcase projects={projectItems.slice(0, 4)} lang={lang} />

      <AboutSection lang={lang} about={p.about} portrait={content.portrait} name={p.name} location={p.location} />

      <section id="system" className="lg-section" aria-labelledby="home-expertise">
        <div className="lg-container">
          <header className="lg-section-head">
            <div>
              <p className="lg-eyebrow">{t.expertiseIndex} / {t.expertise}</p>
              <h2 id="home-expertise">{t.expertise}</h2>
              <p className="lg-body">{t.expertiseIntro}</p>
            </div>
          </header>
          <ExpertiseGrid items={p.expertise} />
        </div>
      </section>

      <EngineeringTimeline lang={lang} entries={p.entries} />
      <ContactSection lang={lang} intro={p.contactIntro} contacts={content.contacts} />
    </div>
  );
}
