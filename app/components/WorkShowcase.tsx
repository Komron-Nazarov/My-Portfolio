"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent, type TouchEvent } from "react";
import type { Lang } from "@/src/hooks/useLang";
import { projectLabel, projectSummary } from "../data/project-explorer";
import type { Project } from "../types/project";

const copy = {
  en: { heading: "Projects", intro: "My iPhone apps.", wide: "Their screens are on the right, you can switch between them.", small: "The phone shows their screens, you can switch between them.", browse: "All projects", open: "Read the case", source: "Source code", choose: "Choose a project", map: "Map" },
  ru: { heading: "Проекты", intro: "Мои приложения для iPhone.", wide: "Справа их экраны, можно переключать.", small: "На телефоне их экраны, можно переключать.", browse: "Все проекты", open: "Смотреть кейс", source: "Исходный код", choose: "Выбор проекта", map: "Карта" },
  tj: { heading: "Лоиҳаҳо", intro: "Барномаҳои ман барои iPhone.", wide: "Дар тарафи рост экранҳои онҳо, онҳоро иваз кардан мумкин аст.", small: "Дар телефон экранҳои онҳо, онҳоро иваз кардан мумкин аст.", browse: "Ҳамаи лоиҳаҳо", open: "Дидани лоиҳа", source: "Коди манбаъ", choose: "Интихоби лоиҳа", map: "Харита" },
};

// The same condition as in modern.css.
const pinnedQuery = "(max-width: 680px) and (prefers-reduced-motion: no-preference) and (scripting: enabled)";
// The last project lets go of the page a little sooner.
const lastStep = .7;

// How far the page has gone through the pinned scene, and the length of one project.
function pinnedPlace(track: HTMLElement | null) {
  const scene = track?.nextElementSibling as HTMLElement | null;
  const texts = track?.parentElement?.querySelector<HTMLElement>(".showcase-steps");
  if (!track || !scene || !texts) return null;
  const count = texts.children.length;
  const step = (track.offsetHeight - scene.offsetHeight - texts.offsetHeight) / (count - 1 + lastStep);
  return step > 0 ? { scrolled: parseFloat(getComputedStyle(scene).top) - track.getBoundingClientRect().top, step } : null;
}

export default function WorkShowcase({ projects, lang }: { projects: Project[]; lang: Lang }) {
  const t = copy[lang];
  const router = useRouter();
  const [active, setActive] = useState(0);
  const steps = useRef<(HTMLLIElement | null)[]>([]);
  const bars = useRef<(HTMLAnchorElement | null)[]>([]);
  const track = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const phone = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Wide screens: the text in the middle of the view picks the screen of the phone.
    // Phones: everything shares one place, and the distance scrolled through the section picks the project.
    const pinned = window.matchMedia(pinnedQuery);
    let observer: IntersectionObserver | undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      const place = pinnedPlace(track.current);
      if (!place) return;
      const index = Math.min(projects.length - 1, Math.max(0, Math.floor(place.scrolled / place.step)));
      setActive(index);
      bars.current.forEach((bar, at) => bar?.style.setProperty("--done", String(Math.min(1, Math.max(0, place.scrolled / place.step - at) / (at === projects.length - 1 ? lastStep : 1)))));
    };
    const scroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    const watch = () => {
      observer?.disconnect();
      window.removeEventListener("scroll", scroll);
      if (pinned.matches) {
        window.addEventListener("scroll", scroll, { passive: true });
        update();
        return;
      }
      observer = new IntersectionObserver((entries) => {
        const current = entries.find(({ isIntersecting }) => isIntersecting);
        if (current) setActive(steps.current.indexOf(current.target as HTMLLIElement));
      }, { rootMargin: "-49% 0px -49% 0px" });
      steps.current.forEach((step) => step && observer?.observe(step));
    };
    watch();
    // A direct link to one project: the texts share one place, so its own anchor cannot find it.
    const linked = projects.findIndex(({ slug }) => window.location.hash === `#work-${slug}`);
    let arrival = 0;
    const arrive = () => {
      // After the browser's own jump to the anchor.
      arrival = window.setTimeout(() => {
        const place = pinned.matches && pinnedPlace(track.current);
        if (place) window.scrollBy({ top: (linked + .25) * place.step - place.scrolled, behavior: "instant" });
      }, 120);
    };
    if (linked > 0) {
      if (document.readyState === "complete") arrive();
      else window.addEventListener("load", arrive, { once: true });
    }
    pinned.addEventListener("change", watch);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(arrival);
      window.removeEventListener("load", arrive);
      observer?.disconnect();
      window.removeEventListener("scroll", scroll);
      pinned.removeEventListener("change", watch);
    };
  }, [projects]);

  // A screen clipped to nothing never counts as visible, so lazy loading would leave the phone black.
  // All three load once the phone is a screen or so away; where it is hidden it never asks.
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!phone.current) return;
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNear(true);
      watcher.disconnect();
    }, { rootMargin: "150% 0px" });
    watcher.observe(phone.current);
    return () => watcher.disconnect();
  }, []);

  function jump(index: number) {
    const place = window.matchMedia(pinnedQuery).matches && pinnedPlace(track.current);
    if (!place || index < 0 || index >= projects.length) return false;
    window.scrollBy({ top: (index + (index ? .25 : .02)) * place.step - place.scrolled, behavior: "smooth" });
    return true;
  }

  // A sideways swipe turns to the next project; the edge of the screen stays with the browser's own gesture.
  function swipeStart({ touches }: TouchEvent) {
    const [finger] = Array.from(touches);
    touch.current = touches.length === 1 && finger.clientX > 28 && finger.clientX < window.innerWidth - 28 ? { x: finger.clientX, y: finger.clientY } : null;
  }
  function swipeEnd({ changedTouches }: TouchEvent) {
    if (!touch.current) return;
    const [dx, dy] = [changedTouches[0].clientX - touch.current.x, changedTouches[0].clientY - touch.current.y];
    touch.current = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.8) jump(active + (dx < 0 ? 1 : -1));
  }

  // The phone grows into the cover of the case. Without View Transitions, with reduced motion
  // or with a modifier key it stays an ordinary link.
  function openCase(event: MouseEvent<HTMLAnchorElement>, index: number) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const inline = steps.current[index]?.querySelector<HTMLElement>(".showcase-phone-inline");
    const source = inline?.offsetParent ? inline : phone.current;
    if (!source) return;
    event.preventDefault();
    const href = event.currentTarget.getAttribute("href")!;
    source.style.setProperty("view-transition-name", "case-cover");
    const transition = document.startViewTransition(() => new Promise<void>((done) => {
      const finish = () => { changes.disconnect(); window.clearTimeout(limit); done(); };
      const changes = new MutationObserver(() => { if (document.querySelector(".kn-case-body .project-cover")) finish(); });
      const limit = window.setTimeout(finish, 900);
      changes.observe(document.body, { childList: true, subtree: true });
      router.push(href);
    }));
    transition.ready.catch(() => undefined);
    void transition.finished.catch(() => undefined).then(() => source.style.removeProperty("view-transition-name"));
  }

  const credit = projects[active]?.imageCredit;

  return (
    <section id="work" className="showcase shell kn-section" aria-labelledby="home-work">
      <div className="showcase-grid" id="evidence" onTouchStart={swipeStart} onTouchEnd={swipeEnd}>
        <div className="showcase-text">
      <header className="modern-heading">
        <h2 id="home-work">{t.heading}</h2>
        <p className="modern-lead">{t.intro} <span className="showcase-wide">{t.wide}</span><span className="showcase-small">{t.small}</span></p>
      </header>
        <ol className="showcase-steps" role="list">
          {projects.map((project, index) => (
            <li key={project.slug} id={`work-${project.slug}`} className="showcase-step" data-active={index === active} ref={(node) => { steps.current[index] = node; }}>
              <ul className="kn-tags" role="list">
                <li className="showcase-status">{projectLabel(project, lang)}</li>
                {project.stack.slice(0, 4).map((item) => <li key={item}>{item}</li>)}
              </ul>
              <h3>{project.title}</h3>
              <p>{projectSummary(project, lang)}</p>
              {project.screen && (
                <div className="showcase-phone showcase-phone-inline">
                  <span><Image src={project.screen} alt="" width={600} height={1304} sizes="17rem" /></span>
                  {project.imageCredit && <a className="showcase-credit" href={project.imageCredit.href}>{t.map}: {project.imageCredit.text}</a>}
                </div>
              )}
              <div className="kn-profile-actions">
                <Link href={`/projects/${project.slug}`} className="kn-action kn-primary" aria-label={`${t.open}: ${project.title}`} onClick={(event) => openCase(event, index)}>{t.open}</Link>
                {project.github && <a href={project.github} className="kn-action" aria-label={`${t.source}: ${project.title}`}>{t.source}</a>}
              </div>
            </li>
          ))}
        </ol>
          <Link href="/projects" className="kn-action showcase-all">{t.browse}</Link>
        </div>
        <div className="showcase-track" ref={track} aria-hidden="true" />
        <div className="showcase-stage">
          <div className="showcase-phone" ref={phone}>
            <span>
              {projects.map((project, index) => project.screen && (
                <Image key={project.slug} src={project.screen} alt="" width={600} height={1304} sizes="22rem" loading={near ? "eager" : "lazy"} data-active={index === active} data-passed={index < active} />
              ))}
            </span>
          </div>
          <p className="showcase-map">{credit && <a className="showcase-credit" href={credit.href}>{t.map}: {credit.text}</a>}</p>
          <nav className="showcase-jump" aria-label={t.choose}>
            {projects.map((project, index) => (
              <a key={project.slug} ref={(node) => { bars.current[index] = node; }} href={`#work-${project.slug}`} aria-current={index === active ? "true" : undefined} onClick={(event) => { if (jump(index)) event.preventDefault(); }}><span>{project.title}</span></a>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
