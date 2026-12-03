"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/src/hooks/useLang";

const artwork = ["development", "management", "sport"] as const;
const rotationDelay = 10_000;

const copy = {
  en: { topics: ["Development", "Management", "Sport"], navigation: "About me topics", previous: "Previous topic", next: "Next topic", play: "Start auto-rotation", pause: "Pause auto-rotation" },
  ru: { topics: ["Разработка", "Управление", "Спорт"], navigation: "Темы раздела «Обо мне»", previous: "Предыдущая тема", next: "Следующая тема", play: "Включить автопереключение", pause: "Приостановить автопереключение" },
  tj: { topics: ["Таҳия", "Идоракунӣ", "Варзиш"], navigation: "Мавзӯъҳои бахши «Дар бораи ман»", previous: "Мавзӯи пешина", next: "Мавзӯи навбатӣ", play: "Гузариши худкорро фаъол кардан", pause: "Гузариши худкорро боздоштан" },
};

export default function AboutCarousel({ lang, title, about, profileLabel, resumeLabel }: {
  lang: Lang;
  title: string;
  about: string;
  profileLabel: string;
  resumeLabel: string;
}) {
  const t = copy[lang];
  const paragraphs = about.split(/\r?\n\s*\r?\n/).map((text) => text.trim()).filter(Boolean);
  const panels = [...paragraphs.slice(0, 2), paragraphs.slice(2).join("\n\n")].filter(Boolean);
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const section = useRef<HTMLElement>(null);
  const active = selected % Math.max(1, panels.length);
  const canRotate = panels.length > 1;
  const rotating = canRotate && playing && !hovered && !focused && visible;

  useEffect(() => {
    if (!section.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .35), { threshold: .35 });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    function schedule() {
      window.clearTimeout(timer);
      if (!document.hidden && !motion.matches) {
        timer = window.setTimeout(() => setSelected((current) => (current + 1) % panels.length), rotationDelay);
      }
    }
    schedule();
    motion.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      motion.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [rotating, selected, panels.length]);

  return (
    <section id="about" className="studio-profile" ref={section} aria-labelledby="home-about"
      onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
    >
      <div className="shell studio-about">
        <h2 id="home-about">{title}</h2>
        {canRotate && (
          <div className="studio-about-topics" role="group" aria-label={t.navigation}>
            {panels.map((_, index) => (
              <button key={artwork[index]} type="button" aria-pressed={index === active}
                aria-controls={`about-${artwork[index]}`} onClick={() => setSelected(index)}>
                {t.topics[index]}
              </button>
            ))}
          </div>
        )}
        <div className="studio-about-art" aria-hidden="true">
          <span className="studio-about-kn">KN</span>
          {panels.map((_, index) => (
            <Image key={artwork[index]} src={`/images/about-${artwork[index]}.webp`} alt="" width={480} height={480}
              data-active={index === active} sizes="(max-width: 680px) 230px, 430px" />
          ))}
        </div>
        <div className="studio-about-panels" aria-live={rotating ? "off" : "polite"}
          onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
          onPointerLeave={() => setHovered(false)}
        >
          {panels.map((text, index) => (
            <div key={artwork[index]} id={`about-${artwork[index]}`} data-active={index === active} aria-hidden={index !== active}>
              <p>{text}</p>
            </div>
          ))}
        </div>
        {canRotate && (
          <div className="studio-about-controls">
            <button type="button" className="studio-about-arrow" data-direction="previous" aria-label={t.previous}
              onClick={() => setSelected((active + panels.length - 1) % panels.length)} />
            <button type="button" className="studio-about-arrow" data-direction="next" aria-label={t.next}
              onClick={() => setSelected((active + 1) % panels.length)} />
            <button type="button" className="studio-about-play" onClick={() => setPlaying((value) => !value)}>
              <span aria-hidden="true" data-playing={playing} />{playing ? t.pause : t.play}
            </button>
          </div>
        )}
        <div className="kn-profile-actions studio-about-links">
          <Link href="/profile" className="kn-action kn-primary">{profileLabel}</Link>
          <Link href="/cv" className="kn-action">{resumeLabel}</Link>
        </div>
      </div>
    </section>
  );
}
