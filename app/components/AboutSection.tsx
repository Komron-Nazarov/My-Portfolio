import Image from "next/image";
import Link from "next/link";
import type { Lang } from "@/src/hooks/useLang";

const copy = {
  en: { index: "02", title: "About", topics: ["Engineering", "Management", "Discipline"], profile: "Professional profile", resume: "Open resume" },
  ru: { index: "02", title: "Обо мне", topics: ["Разработка", "Управление", "Дисциплина"], profile: "Профессиональный профиль", resume: "Открыть резюме" },
  tj: { index: "02", title: "Дар бораи ман", topics: ["Таҳия", "Идоракунӣ", "Интизом"], profile: "Маълумоти касбӣ", resume: "Кушодани ҳолнома" },
};

export default function AboutSection({ lang, about, portrait, name, location }: { lang: Lang; about: string; portrait: string; name: string; location: string }) {
  const t = copy[lang];
  const paragraphs = about.split(/\r?\n\s*\r?\n/).map((text) => text.trim()).filter(Boolean);
  const panels = [...paragraphs.slice(0, 2), paragraphs.slice(2).join("\n\n")].filter(Boolean);

  return (
    <section id="about" className="lg-section" aria-labelledby="home-about">
      <div className="lg-container lg-about">
        <figure className="lg-portrait">
          <div className="lg-portrait-frame">
            <Image src={portrait} alt={name} fill sizes="(max-width: 860px) 360px, 40vw" unoptimized={portrait.startsWith("https:")} />
          </div>
          <figcaption><span>{name}</span><span>{location}</span></figcaption>
        </figure>
        <div>
          <header className="lg-section-head" style={{ marginBottom: 32 }}>
            <div>
              <p className="lg-eyebrow">{t.index} / {t.title}</p>
              <h2 id="home-about">{t.title}</h2>
            </div>
          </header>
          <ol className="lg-about-list">
            {panels.map((text, index) => (
              <li key={index}>
                <span className="lg-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{t.topics[index] ?? t.topics[t.topics.length - 1]}</h3>
                  {text.split(/\n\n/).map((part, partIndex) => <p className="lg-body" key={partIndex}>{part}</p>)}
                </div>
              </li>
            ))}
          </ol>
          <div className="lg-actions">
            <Link href="/profile" className="lg-btn lg-btn-primary">{t.profile}</Link>
            <Link href="/cv" className="lg-btn">{t.resume}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
