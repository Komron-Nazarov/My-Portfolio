"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLang } from "@/src/hooks/useLang";
import { profile } from "../data/profile";
import type { SiteContent } from "../data/site-content";
import type { Project } from "../types/project";
import AboutTabs from "./AboutTabs";
import ContactSection from "./ContactSection";
import EngineeringTimeline from "./EngineeringTimeline";
import BrandMark from "./BrandMark";
import FintechLab from "./FintechLab";
import HeroParticles, { type PortraitShape } from "./HeroParticles";
import RoleTitle from "./RoleTitle";
import WorkShowcase from "./WorkShowcase";

const copy = {
  en: { lab: "Try the phone", explore: "See projects", about: "About me", switch: { logo: "Show the photo", portrait: "Show the particle logo" },
    phone: "A phone that works", phoneIntro: "This is not a picture: you can make a transfer, lock the screen and change the wallpaper. The data is made up, there is no bank behind it.",
    apps: { bank: "Make a transfer", settings: "Change wallpaper" } },
  ru: { lab: "Попробовать телефон", explore: "Смотреть проекты", about: "Обо мне", switch: { logo: "Показать фото", portrait: "Показать логотип из частиц" },
    phone: "Телефон, который работает", phoneIntro: "Это не картинка: можно сделать перевод, заблокировать экран и сменить обои. Данные вымышленные, банка за ними нет.",
    apps: { bank: "Сделать перевод", settings: "Сменить обои" } },
  tj: { lab: "Санҷидани телефон", explore: "Дидани лоиҳаҳо", about: "Дар бораи ман", switch: { logo: "Нишон додани сурат", portrait: "Нишон додани логотип аз зарраҳо" },
    phone: "Телефоне, ки кор мекунад", phoneIntro: "Ин сурат нест: метавонед интиқол кунед, экранро қулф кунед ва тасвири заминаро иваз кунед. Маълумот сохта аст, дар паси он бонк нест.",
    apps: { bank: "Интиқол кардан", settings: "Иваз кардани замина" } },
};

const phoneApps = ["bank", "settings"] as const;

export default function PortfolioExperience({ projectItems, content }: {
  projectItems: Project[];
  content: SiteContent;
}) {
  const { lang } = useLang();
  const startDemo = useRef<() => void>(null);
  const [shape, setShape] = useState<PortraitShape | null>(null);

  // Coming from another page with "/#about", the router scrolls while the loading screen is still
  // shown and the section does not exist yet, so finish the jump once the sections are here.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id && window.scrollY < 4) document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" });
  }, []);

  // Headings and blocks below the first screen come in once, when they are reached.
  const home = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!home.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      (target as HTMLElement).dataset.reveal = "done";
      observer.unobserve(target);
    }), { rootMargin: "0px 0px -8% 0px" });
    home.current.querySelectorAll<HTMLElement>("h2, .modern-lead, .modern-skills > div, .contact-form-panel, .contact-channels").forEach((element) => {
      if (element.closest(".modern-hero, .lab-device") || element.getBoundingClientRect().top < window.innerHeight) return;
      element.dataset.reveal = "waiting";
      observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  const t = copy[lang];
  const labels = profile[lang];
  const p = content.locales[lang];
  const [first, ...surname] = p.name.split(/\s+/);

  return (
    <div className="kn-home studio-home modern-home" ref={home}>
      <div className="studio-progress" aria-hidden="true" />
      <section className="modern-hero" aria-labelledby="hero-title">
        <HeroParticles shape={shape} onShape={setShape} />
        <div className="shell modern-hero-grid">
          <div className="modern-hero-text">
            <h1 id="hero-title" data-owner-name>{first} {surname.length > 0 && <span>{surname.join(" ")}</span>}</h1>
            <p className="modern-kicker modern-place">{p.location}</p>
            <RoleTitle text={p.role} />
            <p className="modern-lead">{p.heroIntro}</p>
            <div className="kn-profile-actions">
              <Link href="#work" className="kn-action kn-primary">{t.explore}</Link>
              <a href="#lab" className="kn-action" onClick={() => startDemo.current?.()}>{t.lab}</a>
            </div>
          </div>
          <figure className="modern-photo" data-shape={shape ?? undefined}>
            <Image src={content.portrait} alt={p.name} fill unoptimized={content.portrait.startsWith("https:")} sizes="(max-width: 900px) 92vw, 44vw" quality={90} preload />
            {shape && (
              <button type="button" className="modern-photo-switch" aria-label={t.switch[shape]} onClick={() => setShape(shape === "logo" ? "portrait" : "logo")}>
                <span title={t.switch[shape]}>{shape === "portrait" ? <BrandMark /> : <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="4" /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" /></svg>}</span>
              </button>
            )}
          </figure>
        </div>
      </section>

      <section id="phone" className="modern-phone" aria-labelledby="home-phone">
        <div className="shell modern-phone-grid">
          <div>
            <h2 id="home-phone">{t.phone}</h2>
            <p className="modern-lead">{t.phoneIntro}</p>
            <div className="modern-chips">
              {phoneApps.map((app) => (
                <button key={app} type="button" onClick={() => window.dispatchEvent(new CustomEvent("kn-phone-open", { detail: app }))}>{t.apps[app]}</button>
              ))}
            </div>
          </div>
          <FintechLab startRef={startDemo} lang={lang} portrait={content.portrait} portraitAlt={p.name} role={p.role} projects={projectItems} contacts={content.contacts} />
        </div>
      </section>

      <WorkShowcase projects={projectItems} lang={lang} />

      <EngineeringTimeline lang={lang} entries={p.entries} />

      <AboutTabs lang={lang} title={t.about} about={p.about} resumeLabel={labels.openCv} />

      <div className="contact-bleed">
        <ContactSection lang={lang} intro={p.contactIntro} place={p.location} contacts={content.contacts} />
      </div>
    </div>
  );
}
