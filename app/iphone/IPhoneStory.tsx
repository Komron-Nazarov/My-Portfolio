"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useLang, type Lang } from "@/src/hooks/useLang";
import type { SiteContent } from "../data/site-content";
import type { Project } from "../types/project";
import { categoryLabels, projectCategories, projectStatus, projectSummary } from "../data/project-explorer";
import ContactIcon from "../components/ContactIcon";
import PhoneSite from "./PhoneSite";
import StatusBar from "./StatusBar";
import PhoneOS, { appSection, type AppId, type OsView, type Wallpaper } from "./PhoneOS";
import V2Search from "./V2Search";
import VersionSwitch, { versionCopy } from "../components/VersionSwitch";
import { copy as labCopy } from "../components/FintechLab";
import { sectionIds, v2Copy, type SectionId } from "./v2-copy";

type Context = "intro" | SectionId;
type Phase = "lock" | "content" | "final";
type Geometry = {
  storyTop: number; vh: number; zoom: number; hold: number; unlock: number; contentStart: number; contentRange: number;
  finalStart: number; final: number; total: number; s0: number; ty0: number; tx0: number; screenH: number;
  sections: { id: SectionId; top: number }[]; projects: { slug: string; top: number }[];
};

// Must match the stage media query in v2.css.
const STAGE_QUERY = "(scripting: enabled) and (min-width: 700px) and (min-height: 520px) and (prefers-reduced-motion: no-preference)";
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const ease = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const languages: Lang[] = ["en", "ru", "tj"];
function subscribeStage(callback: () => void) {
  const query = window.matchMedia(STAGE_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function offsetWithin(element: HTMLElement, root: HTMLElement) {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node && node !== root) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

export default function IPhoneStory({ projects, content, tv }: { projects: Project[]; content: SiteContent; tv: boolean }) {
  const { lang, changeLang } = useLang();
  const router = useRouter();
  const t = v2Copy[lang];
  const p = content.locales[lang];
  const contacts = content.contacts;
  const email = contacts.email.replace(/^mailto:/, "");
  const [first, ...rest] = p.name.split(/\s+/);
  const last = rest.join(" ");

  const root = useRef<HTMLDivElement>(null);
  const story = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const device = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const geometry = useRef<Geometry | null>(null);
  const live = useRef({ context: "intro" as Context, project: "", phase: "lock" as Phase, sides: false, card: false, progress: 0, tiltReady: false });
  const seen = useRef(new Set<string>());

  // Whether the cinematic stage runs; otherwise the page is a normal document.
  const engine = useSyncExternalStore(subscribeStage, () => window.matchMedia(STAGE_QUERY).matches, () => false);
  const [context, setContext] = useState<Context>("intro");
  const [activeProject, setActiveProject] = useState(projects[0]?.slug ?? "");
  const [phase, setPhase] = useState<Phase>("lock");
  const [sidesOn, setSidesOn] = useState(false);
  const [cardOn, setCardOn] = useState(false);
  const [notice, setNotice] = useState<{ id: number; title: string; body: string } | null>(null);
  const [progress, setProgress] = useState(0);
  const [tiltReady, setTiltReady] = useState(false);
  const [osView, setOsView] = useState<OsView>({ kind: "closed" });
  const [wallpaper, setWallpaper] = useState<Wallpaper>("ember");
  const [explorer, setExplorer] = useState(false);
  const [tilt, setTilt] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [islandOpen, setIslandOpen] = useState(false);

  const spaceApps = p.entries.find((entry) => entry.id === "space-apps-2025");
  const lockNotes = [
    ...(spaceApps ? [{ title: spaceApps.title, body: spaceApps.period }] : []),
    { title: p.location, body: p.role },
  ];
  const project = projects.find(({ slug }) => slug === activeProject) ?? projects[0];
  const experience = p.entries.filter((entry) => entry.kind !== "education");
  const education = p.entries.filter((entry) => entry.kind === "education");

  // ----- scroll engine -------------------------------------------------------------------------------------------
  const update = useCallback(() => {
    const g = geometry.current;
    const el = stage.current;
    if (!g || !el) return;
    const y = window.scrollY - g.storyTop;
    const zoom = clamp01(y / g.zoom);
    const e = ease(zoom);
    const unlock = clamp01((y - g.zoom - g.hold) / g.unlock);
    const cy = Math.min(g.contentRange, Math.max(0, y - g.contentStart));
    const fin = clamp01((y - g.finalStart) / g.final);
    const back = ease(fin);
    // Scale interpolates geometrically so the pull-back feels like a camera moving at a constant speed.
    let scale = Math.pow(g.s0, 1 - e);
    let ty = g.ty0 * (1 - e);
    let tx = g.tx0 * (1 - e);
    if (fin > 0) {
      scale = Math.pow(g.s0 * 1.15, back);
      ty = g.ty0 * back;
      tx = g.tx0 * back;
    }
    const sides = clamp01((zoom - .5) / .4) * (1 - clamp01(fin / .35));
    const card = clamp01((fin - .45) / .4);
    el.style.setProperty("--s", scale.toFixed(4));
    el.style.setProperty("--ty", `${ty.toFixed(1)}px`);
    el.style.setProperty("--tx", `${tx.toFixed(1)}px`);
    el.style.setProperty("--zoom", e.toFixed(4));
    el.style.setProperty("--sides", sides.toFixed(3));
    el.style.setProperty("--unlock", ease(unlock).toFixed(4));
    el.style.setProperty("--cy", cy.toFixed(1));
    el.style.setProperty("--fin", back.toFixed(4));
    el.style.setProperty("--card", card.toFixed(3));
    el.style.setProperty("--tilt", (sides * (1 - unlock * .4)).toFixed(3));

    const state = live.current;
    const nextPhase: Phase = fin > 0 ? "final" : unlock >= 1 ? "content" : "lock";
    let nextContext: Context = "intro";
    if (unlock >= 1) {
      const line = cy + g.screenH * .38;
      nextContext = g.sections.reduce<SectionId>((found, section) => (section.top <= line ? section.id : found), "home");
    }
    if (nextContext === "projects") {
      const line = cy + g.screenH * .5;
      const slug = g.projects.reduce((found, item) => (item.top <= line ? item.slug : found), g.projects[0]?.slug ?? "");
      if (slug && slug !== state.project) { state.project = slug; setActiveProject(slug); }
    }
    const nextProgress = g.contentRange ? Math.round((cy / g.contentRange) * 100) : 0;
    if (nextPhase !== state.phase) { state.phase = nextPhase; setPhase(nextPhase); }
    if (nextContext !== state.context) { state.context = nextContext; setContext(nextContext); }
    if ((sides > .05) !== state.sides) { state.sides = sides > .05; setSidesOn(state.sides); }
    if ((card > .02) !== state.card) { state.card = card > .02; setCardOn(state.card); }
    if (nextProgress !== state.progress) { state.progress = nextProgress; setProgress(nextProgress); }
    // 3D tilt only once the phone is at its real size: scaling a 3D layer up makes it blurry in Safari.
    const ready = zoom >= 1 && fin === 0;
    if (ready !== state.tiltReady) { state.tiltReady = ready; setTiltReady(ready); }
  }, []);

  const logical = useCallback(() => {
    const g = geometry.current;
    if (!g) return null;
    const y = window.scrollY - g.storyTop;
    if (y >= g.contentStart && y <= g.finalStart && g.sections.length) {
      const cy = y - g.contentStart;
      const section = [...g.sections].reverse().find((item) => item.top <= cy + 1) ?? g.sections[0];
      return { kind: "content" as const, id: section.id, within: cy - section.top };
    }
    return { kind: "ratio" as const, ratio: g.total ? y / g.total : 0 };
  }, []);

  const measure = useCallback((keep = true) => {
    const storyEl = story.current;
    const deviceEl = device.current;
    const viewEl = viewport.current;
    const innerEl = inner.current;
    if (!storyEl || !deviceEl || !viewEl || !innerEl) return;
    const before = keep ? logical() : null;
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const ph = deviceEl.offsetHeight;
    const pw = deviceEl.offsetWidth;
    const finalTop = deviceEl.offsetTop;
    // Large enough to fill most of the width, small enough to keep the face in the first view.
    // The chin sits at ~41.5% of the phone height; keep it well above the scroll hint at the bottom.
    // Hero framing: start the phone below the logo/language bar when the two would meet.
    const tools = root.current?.querySelector(".v2-topbar-tools")?.getBoundingClientRect();
    const heroScale = (top: number) => Math.max(1.35, Math.min((vw * .9) / pw, (vh - top - Math.max(130, vh * .16)) / (ph * .415)));
    let heroTop = vh * .03;
    let s0 = heroScale(heroTop);
    if (tools && tools.width && vw / 2 + (pw * s0) / 2 > tools.left - 12) { heroTop = Math.max(heroTop, tools.bottom + 10); s0 = heroScale(heroTop); }
    const screenH = viewEl.clientHeight;
    const contentRange = Math.max(0, innerEl.offsetHeight - screenH);
    const zoom = vh * 1.5;
    const hold = vh * .12;
    const unlock = vh * .9;
    const final = vh * 1.3;
    const contentStart = zoom + hold + unlock;
    const finalStart = contentStart + contentRange;
    const total = finalStart + final;
    storyEl.style.height = `${Math.round(total + vh)}px`;
    const storyTop = storyEl.getBoundingClientRect().top + window.scrollY;
    const sections = [...innerEl.querySelectorAll<HTMLElement>("[data-v2-section]")].map((node) => ({ id: node.dataset.v2Section as SectionId, top: offsetWithin(node, innerEl) }));
    const projectTops = [...innerEl.querySelectorAll<HTMLElement>("[data-v2-project]")].map((node) => ({ slug: node.dataset.v2Project!, top: offsetWithin(node, innerEl) }));
    geometry.current = { storyTop, vh, zoom, hold, unlock, contentStart, contentRange, finalStart, final, total, s0, ty0: heroTop - finalTop, tx0: vw / 2 - (deviceEl.offsetLeft + pw / 2), screenH, sections, projects: projectTops };
    if (before) {
      const g = geometry.current;
      let target: number | null = null;
      if (before.kind === "content") {
        const section = g.sections.find((item) => item.id === before.id);
        if (section) target = g.storyTop + g.contentStart + Math.min(g.contentRange, Math.max(0, section.top + before.within));
      } else if (before.ratio > 0) {
        target = g.storyTop + before.ratio * g.total;
      }
      if (target !== null && Math.abs(target - window.scrollY) > 2) window.scrollTo({ top: target, behavior: "instant" });
    }
    update();
  }, [logical, update]);

  const scrollToContent = useCallback((offset: number, smooth: boolean) => {
    const g = geometry.current;
    if (!g) return;
    const top = g.storyTop + g.contentStart + Math.min(g.contentRange, Math.max(0, offset));
    window.scrollTo({ top, behavior: smooth ? "smooth" : "instant" });
  }, []);

  const navigate = useCallback((id: SectionId) => {
    const g = geometry.current;
    if (engine && g) {
      const section = g.sections.find((item) => item.id === id);
      scrollToContent((section?.top ?? 0) - 4, true);
      return;
    }
    document.getElementById(`v2-${id}`)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [engine, scrollToContent]);

  // Cap the heavier effects (3D tilt) on low-end hardware.
  useLayoutEffect(() => {
    const nav = navigator as Navigator & { deviceMemory?: number };
    const lite = (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || (nav.deviceMemory && nav.deviceMemory <= 4);
    root.current?.setAttribute("data-tier", lite ? "lite" : "full");
  }, []);

  useEffect(() => {
    const rootEl = root.current;
    if (!engine) {
      geometry.current = null;
      if (story.current) story.current.style.height = "";
      rootEl?.removeAttribute("data-engine");
      return;
    }
    rootEl?.setAttribute("data-engine", "on");
    // Hand over from the small pre-hydration script in page.tsx.
    const boot = (window as Window & { __v2Boot?: () => void }).__v2Boot;
    if (boot) window.removeEventListener("scroll", boot);
    // ?at=50 opens the story at that percentage of its scroll: a review aid for screenshots in other browsers.
    const at = Number(new URLSearchParams(window.location.search).get("at"));
    if (at > 0 && at <= 100) window.setTimeout(() => window.scrollTo(0, ((document.documentElement.scrollHeight - window.innerHeight) * at) / 100), 300);
    let frame = 0;
    const schedule = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; update(); }); };
    let resizeFrame = 0;
    const remeasure = () => { cancelAnimationFrame(resizeFrame); resizeFrame = requestAnimationFrame(() => measure(true)); };
    measure(false);
    const hash = window.location.hash.replace("#v2-", "") as SectionId;
    if (sectionIds.includes(hash)) requestAnimationFrame(() => navigate(hash));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", remeasure);
    const observer = new ResizeObserver(remeasure);
    if (inner.current) observer.observe(inner.current);
    if (device.current) observer.observe(device.current);
    // Keyboard focus inside the phone moves the page so the focused element comes into view.
    const innerEl = inner.current;
    const deviceEl = device.current;
    const onFocus = (event: FocusEvent) => {
      const g = geometry.current;
      const target = event.target as HTMLElement;
      if (!g || !innerEl || !target || target === innerEl) return;
      const y = window.scrollY - g.storyTop;
      if (!innerEl.contains(target)) {
        // App bar controls: make sure the phone is unlocked so they are visible.
        if (target.closest(".v2-app") && y < g.contentStart) scrollToContent(0, false);
        return;
      }
      const top = offsetWithin(target, innerEl);
      const cy = Math.min(g.contentRange, Math.max(0, y - g.contentStart));
      const unlocked = y >= g.contentStart;
      const margin = g.screenH * .22;
      if (!unlocked || top < cy + margin || top + target.offsetHeight > cy + g.screenH - margin * .6) scrollToContent(top - g.screenH * .35, false);
    };
    deviceEl?.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", remeasure);
      observer.disconnect();
      deviceEl?.removeEventListener("focusin", onFocus);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(resizeFrame);
    };
  }, [engine, measure, navigate, scrollToContent, update]);

  // Without the stage (phones, reduced motion) the page scrolls natively; track the section in view.
  useEffect(() => {
    if (engine || !inner.current) return;
    const nodes = [...inner.current.querySelectorAll<HTMLElement>("[data-v2-section]")];
    const observer = new IntersectionObserver((entries) => {
      const hit = entries.filter((entry) => entry.isIntersecting).at(-1);
      if (!hit) return;
      const id = (hit.target as HTMLElement).dataset.v2Section as SectionId;
      live.current.context = id;
      setContext(id);
    }, { rootMargin: "-35% 0px -60% 0px" });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [engine]);

  // Mouse-responsive tilt and glass reflection (fine pointers only).
  useEffect(() => {
    if (!engine || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    let mx = 0;
    let my = 0;
    const onMove = (event: PointerEvent) => {
      mx = event.clientX / window.innerWidth * 2 - 1;
      my = event.clientY / window.innerHeight * 2 - 1;
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        stage.current?.style.setProperty("--mx", mx.toFixed(3));
        stage.current?.style.setProperty("--my", my.toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => { window.removeEventListener("pointermove", onMove); cancelAnimationFrame(frame); };
  }, [engine]);

  // Native-looking notifications built only from facts that are already in the content.
  useEffect(() => {
    if (context === "intro" || seen.current.has(context)) return;
    let note: { title: string; body: string } | null = null;
    if (context === "projects") note = { title: t.sections.projects, body: t.projectsCount(projects.length) };
    const space = p.entries.find((entry) => entry.id === "space-apps-2025");
    if (context === "experience" && space) note = { title: space.title, body: space.period };
    if (context === "education" && education[0]) note = { title: education[0].title, body: education[0].period };
    if (!note) return;
    seen.current.add(context);
    const id = Date.now();
    const show = window.setTimeout(() => setNotice({ id, ...note }), 0);
    return () => window.clearTimeout(show);
  }, [context, education, p.entries, projects.length, t]);

  useEffect(() => {
    if (!notice) return;
    const hide = window.setTimeout(() => setNotice((current) => (current?.id === notice.id ? null : current)), 3600);
    return () => window.clearTimeout(hide);
  }, [notice]);

  // ----- phone OS: home screen, apps, island, search ----------------------------------------------------------
  const unlockNow = useCallback(() => {
    const g = geometry.current;
    if (engine && g && window.scrollY - g.storyTop < g.contentStart) scrollToContent(0, false);
  }, [engine, scrollToContent]);

  const closeApp = useCallback((thenHome = true) => {
    setOsView((view) => (view.kind === "app" ? { ...view, closing: true } : view));
    window.setTimeout(() => setOsView((view) => (view.kind === "app" && view.closing ? (thenHome ? { kind: "home" } : { kind: "closed" }) : view)), 260);
  }, []);

  const openApp = useCallback((app: AppId, origin = { x: 50, y: 50 }) => {
    unlockNow();
    setIslandOpen(false);
    setOsView({ kind: "app", app, origin });
    const section = appSection[app];
    // Projects, Profile and Contact launch into their section of the site.
    if (section) window.setTimeout(() => { setOsView({ kind: "closed" }); navigate(section); }, 520);
  }, [navigate, unlockNow]);

  const goHome = () => {
    const g = geometry.current;
    if (engine && g && phase === "lock") return scrollToContent(0, true);
    setIslandOpen(false);
    if (osView.kind === "closed") return setOsView({ kind: "home" });
    if (osView.kind === "home") return setOsView({ kind: "closed" });
    closeApp(true);
  };

  const onIsland = () => {
    if (engine && phase === "lock") return scrollToContent(0, true);
    setIslandOpen((value) => !value);
  };

  const searchSection = useCallback((id: SectionId) => { setOsView({ kind: "closed" }); navigate(id); }, [navigate]);
  const searchAction = useCallback((action: "resume" | "email" | "explorer" | "regular") => {
    if (action === "resume") router.push("/cv");
    if (action === "regular") router.push("/");
    if (action === "email") navigator.clipboard?.writeText(email).then(() => setNotice({ id: Date.now(), title: t.copied, body: email }), () => undefined);
    if (action === "explorer") { unlockNow(); setExplorer((value) => !value); }
  }, [email, router, t.copied, unlockNow]);

  // Scrolling the page while the home screen or an app is open returns to the site at the matching section.
  useEffect(() => {
    if (osView.kind === "closed" && !islandOpen) return;
    const start = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - start) < 48) return;
      setIslandOpen(false);
      setOsView((view) => (view.kind === "app" ? { ...view, closing: true } : { kind: "closed" }));
      window.setTimeout(() => setOsView((view) => (view.kind === "app" && view.closing ? { kind: "closed" } : view)), 260);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (islandOpen) return setIslandOpen(false);
      if (osView.kind === "app") closeApp(true); else setOsView({ kind: "closed" });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("keydown", onKey); };
  }, [osView.kind, islandOpen, closeApp]);

  // ----- side panels ---------------------------------------------------------------------------------------------
  const focusList = p.tagline.split("·").map((item) => item.trim()).filter(Boolean);
  const highlights = experience.filter((entry) => entry.kind === "experience" || entry.id === "space-apps-2025").slice(-3).reverse();
  const socials = (
    <ul className="v2-socials" role="list">
      {contacts.github && <li><a href={contacts.github}><ContactIcon kind="github" />GitHub</a></li>}
      {contacts.linkedin && <li><a href={contacts.linkedin}><ContactIcon kind="linkedin" />LinkedIn</a></li>}
      {contacts.telegram && <li><a href={contacts.telegram}><ContactIcon kind="telegram" />Telegram</a></li>}
    </ul>
  );

  const panels: Record<Context, { left: ReactNode; right: ReactNode }> = {
    intro: {
      left: <>
        <p className="v2-side-eyebrow">{t.side.introTitle}</p>
        <p className="v2-side-name">{first}<br />{last}</p>
        <p className="v2-side-text">{p.heroIntro}</p>
        <p className="v2-side-meta">{p.location}</p>
        <div className="v2-side-actions">
          <Link className="v2-button v2-button-primary" href="/cv">{t.resume}</Link>
          <button type="button" className="v2-button" onClick={() => navigate("contact")}>{t.contact}</button>
        </div>
      </>,
      right: <>
        <p className="v2-side-eyebrow">{t.side.focusTitle}</p>
        <ul className="v2-side-list" role="list">{focusList.map((item) => <li key={item}>{item}</li>)}</ul>
        <p className="v2-side-eyebrow">{t.side.highlightsTitle}</p>
        <ul className="v2-side-facts" role="list">{highlights.map((entry) => <li key={entry.id}><strong>{entry.title}</strong><span>{entry.organization || entry.period}</span></li>)}</ul>
        <p className="v2-side-eyebrow">{t.side.profiles}</p>
        {socials}
      </>,
    },
    home: {
      left: <><p className="v2-side-eyebrow">{t.sections.home}</p><h2 className="v2-side-title">{t.side.homeTitle}</h2><p className="v2-side-text">{t.side.homeLead}</p></>,
      right: <><p className="v2-side-eyebrow">{t.side.focusTitle}</p><ul className="v2-side-list" role="list">{focusList.map((item) => <li key={item}>{item}</li>)}</ul></>,
    },
    about: {
      left: <><p className="v2-side-eyebrow">{t.sections.about}</p><h2 className="v2-side-title">{t.side.aboutTitle}</h2><p className="v2-side-text">{t.side.aboutLead}</p><p className="v2-side-meta">{p.location}</p></>,
      right: <><p className="v2-side-eyebrow">{t.side.interestsTitle}</p><ul className="v2-side-list" role="list">{t.side.interests.map((item) => <li key={item}>{item}</li>)}</ul></>,
    },
    projects: {
      left: project ? <div key={project.slug} className="v2-side-swap">
        <p className="v2-side-eyebrow">{t.side.projectTitle} · {projects.indexOf(project) + 1}/{projects.length}</p>
        <h2 className="v2-side-title">{project.title}</h2>
        <p className="v2-side-meta">{projectCategories(project).map((item) => categoryLabels[lang][item]).join(" · ") || project.kind}</p>
        <p className="v2-side-text">{projectSummary(project, lang)}</p>
      </div> : null,
      right: project ? <div key={project.slug} className="v2-side-swap">
        <p className="v2-side-eyebrow">{t.stack}</p>
        <ul className="v2-side-tags" role="list">{project.stack.map((item) => <li key={item}>{item}</li>)}</ul>
        {project.status && <p className="v2-side-meta">{projectStatus[lang][project.status]}</p>}
        <div className="v2-side-actions">
          <Link className="v2-button v2-button-primary" href={`/projects/${project.slug}`}>{t.openCase}</Link>
          {project.github && <a className="v2-button" href={project.github}>{t.source}</a>}
        </div>
      </div> : null,
    },
    lab: {
      left: <><p className="v2-side-eyebrow">{t.sections.lab}</p><h2 className="v2-side-title">{t.side.labTitle}</h2><ol className="v2-side-steps">{t.side.labSteps.map((step) => <li key={step}>{step}</li>)}</ol></>,
      right: <><p className="v2-side-eyebrow">{t.side.labScreens}</p><ul className="v2-side-list" role="list">{(["overview", "transfer", "activity"] as const).map((key) => <li key={key}>{labCopy[lang][key]}</li>)}</ul><p className="v2-side-text">{t.side.labNote}</p></>,
    },
    expertise: {
      left: <><p className="v2-side-eyebrow">{t.sections.expertise}</p><h2 className="v2-side-title">{t.side.expertiseTitle}</h2><p className="v2-side-text">{p.expertise[0]?.detail}</p></>,
      right: <><p className="v2-side-eyebrow">{t.stack}</p><ul className="v2-side-tags" role="list">{[...new Set(p.expertise.flatMap((item) => item.tools))].map((tool) => <li key={tool}>{tool}</li>)}</ul></>,
    },
    experience: {
      left: <><p className="v2-side-eyebrow">{t.sections.experience}</p><h2 className="v2-side-title">{t.side.experienceTitle}</h2><p className="v2-side-text">{p.summary}</p></>,
      right: <ol className="v2-side-timeline">{experience.map((entry) => <li key={entry.id}><span>{entry.period}</span><strong>{entry.title}</strong></li>)}</ol>,
    },
    education: {
      left: <><p className="v2-side-eyebrow">{t.sections.education}</p><h2 className="v2-side-title">{t.side.educationTitle}</h2>{education[0] && <p className="v2-side-text">{education[0].organization}</p>}</>,
      right: <ol className="v2-side-timeline">{education.map((entry) => <li key={entry.id}><span>{entry.period}</span><strong>{entry.title}</strong></li>)}</ol>,
    },
    contact: {
      left: <><p className="v2-side-eyebrow">{t.sections.contact}</p><h2 className="v2-side-title">{t.side.contactTitle}</h2><p className="v2-side-text">{t.side.contactLead}</p><a className="v2-side-mail" href={contacts.email}>{email}</a></>,
      right: <><p className="v2-side-eyebrow">{t.side.profiles}</p>{socials}</>,
    },
  };
  const ambient = context === "projects" && project ? (projectCategories(project)[0] ?? "web") : context === "lab" ? "fintech" : "default";
  const islandLabel = phase === "lock" ? t.locked : context === "intro" ? t.sections.home : t.sections[context];

  return (
    <div ref={root} className="v2-root" data-tv={tv ? "on" : undefined} data-phase={phase} data-ambient={ambient} data-wallpaper={wallpaper}
      data-explorer={explorer ? "on" : undefined} data-island={islandOpen ? "on" : undefined} data-tilt={tilt && tiltReady ? "on" : undefined} data-os={osView.kind}>
      <a className="v2-skip" href="#v2-home" onClick={(event) => { event.preventDefault(); navigate("home"); }}>{t.skipStory}</a>
      <section ref={story} className="v2-story" aria-label={p.name}>
        <div ref={stage} className="v2-stage">
          <div className="v2-ambient" aria-hidden="true"><span /><span /></div>

          <header className="v2-topbar">
            <Link href="/" className="v2-brand" aria-label={versionCopy[lang].regular}><Image src="/logo-kn.jpg" alt="" width={34} height={34} /></Link>
            <div className="v2-topbar-tools">
              <VersionSwitch lang={lang} to="regular" className="v2-version" />
              <button type="button" className="v2-search-button" onClick={() => setSearchOpen(true)} aria-label={t.os.search} aria-keyshortcuts="Meta+K Control+K">
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>
                <span>{t.os.search}</span><kbd>⌘K</kbd>
              </button>
              <div className="v2-lang" role="group" aria-label={t.language}>
                {languages.map((item) => <button key={item} type="button" aria-pressed={lang === item} onClick={() => changeLang(item)}>{item.toUpperCase()}</button>)}
              </div>
            </div>
          </header>

          <aside className="v2-side v2-side-left" aria-live="polite" inert={engine && !sidesOn}>
            <div key={context} className="v2-side-inner">{panels[context].left}</div>
          </aside>
          <aside className="v2-side v2-side-right" inert={engine && !sidesOn}>
            <div key={context} className="v2-side-inner">{panels[context].right}</div>
          </aside>

          <div ref={device} className="v2-device">
            <span className="v2-btn v2-btn-action" aria-hidden="true" />
            <span className="v2-btn v2-btn-volup" aria-hidden="true" />
            <span className="v2-btn v2-btn-voldown" aria-hidden="true" />
            <span className="v2-btn v2-btn-power" aria-hidden="true" />
            <div className="v2-screen">
              <StatusBar twelveHour={lang === "en"} />
              <div className="v2-island-wrap" data-open={islandOpen ? "on" : undefined}>
                <button type="button" className="v2-island" data-state={phase === "content" ? "expanded" : "compact"} onClick={onIsland}
                  aria-expanded={phase === "lock" ? undefined : islandOpen} aria-label={phase === "lock" ? t.unlock : `${t.progress}: ${islandLabel}`}>
                  <span className="v2-island-camera" aria-hidden="true" />
                  {phase === "content" && <span className="v2-island-label" aria-hidden="true">{islandLabel}</span>}
                  <svg className="v2-island-ring" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="8" /><circle cx="10" cy="10" r="8" style={{ strokeDashoffset: 50.3 - (50.3 * progress) / 100 }} /></svg>
                </button>
                {islandOpen && (
                  <div className="v2-island-panel" data-explore="DynamicIsland">
                    <p><span>{t.progress}</span><strong>{islandLabel}</strong><em>{progress}%</em></p>
                    <ul role="list">
                      {sectionIds.map((id) => (
                        <li key={id}><button type="button" aria-current={context === id ? "step" : undefined} onClick={() => { setIslandOpen(false); navigate(id); }}>{t.sections[id]}</button></li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="v2-lock" data-explore="LockScreen">
                <div className="v2-lock-glow" aria-hidden="true" />
                <p className="v2-lock-top">{p.role}</p>
                <h1 className="v2-lock-name"><span>{first}</span> <span>{last}</span></h1>
                <div className="v2-lock-portrait">
                  <Image src="/images/KN777-cutout.png" alt={p.name} fill priority quality={90} sizes="(max-width: 699px) 104vw, 1254px" />
                </div>
                <div className="v2-lock-bottom">
                  <ul className="v2-lock-notes" role="list">
                    {lockNotes.map((note) => (
                      <li key={note.title}><span className="v2-notice-icon" aria-hidden="true">KN</span><span className="v2-notice-text"><strong>{note.title}</strong><span>{note.body}</span></span></li>
                    ))}
                  </ul>
                  <p className="v2-lock-role">{p.tagline}</p>
                  <p className="v2-lock-hint"><span aria-hidden="true">↑</span> {t.unlock}</p>
                </div>
              </div>

              <div className="v2-app">
                <div className="v2-appbar" data-explore="AppBar">
                  <span className="v2-appbar-mark" aria-hidden="true">KN</span>
                  <span className="v2-appbar-title">{context === "intro" ? t.sections.home : t.sections[context]}</span>
                  <div className="v2-lang v2-lang-small" role="group" aria-label={t.language}>
                    {languages.map((item) => <button key={item} type="button" aria-pressed={lang === item} onClick={() => changeLang(item)}>{item.toUpperCase()}</button>)}
                  </div>
                </div>
                <div ref={viewport} className="v2-viewport">
                  <div ref={inner} className="v2-content">
                    <PhoneSite lang={lang} content={content} projects={projects} navigate={navigate} />
                  </div>
                </div>
              </div>

              <PhoneOS lang={lang} view={osView} wallpaper={wallpaper} explorer={explorer} tilt={tilt}
                onOpen={openApp} onClose={() => (osView.kind === "app" ? closeApp(true) : setOsView({ kind: "closed" }))} onWallpaper={setWallpaper} onExplorer={setExplorer} onTilt={setTilt} onLang={changeLang} />
              <div id="v2-overlay" className="v2-overlay" />
              {notice && (
                <div key={notice.id} className="v2-notice" role="status">
                  <span className="v2-notice-icon" aria-hidden="true">KN</span>
                  <span className="v2-notice-text"><strong>{notice.title}</strong><span>{notice.body}</span></span>
                  <span className="v2-notice-time">{t.now}</span>
                </div>
              )}
              <button type="button" className="v2-home-indicator" onClick={goHome} aria-label={phase === "lock" ? t.unlock : osView.kind === "closed" ? t.os.openHome : t.os.closeApp}><i /></button>
              <span className="v2-glass" aria-hidden="true" />
            </div>
          </div>

          <p className="v2-scroll-hint" aria-hidden="true"><span>{t.scroll}</span><svg viewBox="0 0 12 8"><path d="M1 1.5 6 6.5l5-5" /></svg></p>

          <nav className="v2-progress" aria-label={t.progress}>
            <ol>
              {sectionIds.map((id) => (
                <li key={id}><button type="button" aria-current={context === id ? "step" : undefined} onClick={() => navigate(id)}><span>{t.sections[id]}</span></button></li>
              ))}
            </ol>
          </nav>

          <div className="v2-final" data-on={cardOn ? "on" : "off"} inert={engine && !cardOn}>
            <div className="v2-final-portrait"><Image src="/images/KN777-cutout.png" alt="" fill quality={90} sizes="(max-width: 699px) 100vw, 1254px" /></div>
            <div className="v2-final-card">
              <p className="v2-side-eyebrow">{t.final.eyebrow}</p>
              <p className="v2-final-name">{first}<br />{last}</p>
              <p className="v2-final-title">{t.final.title}</p>
              <ul className="v2-final-links" role="list">
                {contacts.telegram && <li><a href={contacts.telegram}><ContactIcon kind="telegram" />Telegram</a></li>}
                <li><a href={contacts.email}><ContactIcon kind="email" />{email}</a></li>
                {contacts.linkedin && <li><a href={contacts.linkedin}><ContactIcon kind="linkedin" />LinkedIn</a></li>}
                {contacts.github && <li><a href={contacts.github}><ContactIcon kind="github" />GitHub</a></li>}
              </ul>
              <button type="button" className="v2-link-button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>↑ {t.final.again}</button>
            </div>
          </div>
        </div>
      </section>
      {osView.kind === "closed" && (
        <button type="button" className="v2-apps-fab" onClick={() => setOsView({ kind: "home" })} aria-label={t.os.openHome}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6" height="6" rx="1.6" /><rect x="14" y="4" width="6" height="6" rx="1.6" /><rect x="4" y="14" width="6" height="6" rx="1.6" /><rect x="14" y="14" width="6" height="6" rx="1.6" /></svg>
          <span>{t.os.home}</span>
        </button>
      )}
      <V2Search lang={lang} open={searchOpen} onOpenChange={setSearchOpen} onSection={searchSection} onApp={(app) => openApp(app)} onAction={searchAction} />
    </div>
  );
}
