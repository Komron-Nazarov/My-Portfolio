"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLang, type Lang } from "@/src/hooks/useLang";
import { socialLinks } from "../data/profile";
import VersionSwitch from "./VersionSwitch";
import CommandPalette, { paletteCopy } from "./CommandPalette";

const labels = {
  en: { work: "Projects", about: "About", stack: "Expertise", journey: "Experience", contact: "Contact", profile: "Profile", menu: "Menu", close: "Close", nav: "Main navigation", language: "Language", home: "Komron Nazarov, home", skip: "Skip to content" },
  ru: { work: "Проекты", about: "Обо мне", stack: "Специализация", journey: "Опыт", contact: "Контакты", profile: "Профиль", menu: "Меню", close: "Закрыть", nav: "Основная навигация", language: "Язык", home: "Комрон Назаров, главная", skip: "Перейти к содержимому" },
  tj: { work: "Лоиҳаҳо", about: "Дар бораи ман", stack: "Самтҳои кор", journey: "Таҷриба", contact: "Тамос", profile: "Маълумоти касбӣ", menu: "Меню", close: "Пӯшидан", nav: "Паймоиши асосӣ", language: "Забон", home: "Комрон Назаров, саҳифаи асосӣ", skip: "Гузаштан ба муҳтаво" },
};

const languages: { id: Lang; tag: string; name: string }[] = [
  { id: "en", tag: "en", name: "English" },
  { id: "ru", tag: "ru", name: "Русский" },
  { id: "tj", tag: "tg", name: "Тоҷикӣ" },
];

const pagesWithName = new Set(["/", "/profile", "/cv"]);

export default function Navbar({ names }: { names: Record<Lang, string> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isMac, setIsMac] = useState(true);
  const [nameViewport, setNameViewport] = useState<{ pathname: string; visible: boolean } | null>(null);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const nameInView = nameViewport?.pathname === pathname ? nameViewport.visible : pagesWithName.has(pathname);

  useEffect(() => {
    if (open) firstLink.current?.focus();
  }, [open]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- platform is only known in the browser
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    function onKey(event: KeyboardEvent) {
      if (/^\/(admin|login|reset-password)/.test(window.location.pathname)) return;
      const target = event.target as HTMLElement | null;
      const typing = !!target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((value) => !value);
      } else if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!pagesWithName.has(pathname)) return;
    const toolbar = header.current;
    if (!toolbar) return;

    // The page title can arrive after the header (pages stream in behind a loading screen),
    // and can be replaced later, so keep looking for it instead of checking only once.
    let title: Element | null = null;
    let observer: IntersectionObserver | undefined;
    const watch = () => {
      observer?.disconnect();
      observer = undefined;
      if (!title) return;
      observer = new IntersectionObserver(([entry]) => {
        setNameViewport({ pathname, visible: entry.isIntersecting });
      }, { rootMargin: `-${toolbar.offsetHeight}px 0px 0px` });
      observer.observe(title);
    };
    const find = () => {
      const next = document.querySelector("#main-content [data-owner-name]");
      if (next === title) return;
      title = next;
      watch();
    };
    find();

    const resize = new ResizeObserver(watch);
    resize.observe(toolbar);
    const mutations = new MutationObserver(find);
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer?.disconnect();
      resize.disconnect();
      mutations.disconnect();
    };
  }, [pathname]);

  const { lang, changeLang } = useLang();
  const hideChrome = pathname === "/login" || pathname === "/reset-password" || pathname.startsWith("/admin") || pathname.startsWith("/iphone");
  const t = labels[lang];
  const name = names[lang];

  const linkItems = [
    { href: "/projects", label: t.work, active: pathname === "/projects" || pathname.startsWith("/projects/") },
    { href: "/#system", label: t.stack, active: false },
    { href: "/#journey", label: t.journey, active: false },
    { href: "/#about", label: t.about, active: false },
    { href: "/profile", label: t.profile, active: pathname === "/profile" },
    { href: "/cv", label: "CV", active: pathname === "/cv" },
    { href: "/contact", label: t.contact, active: pathname === "/contact" },
  ];

  function closeMenu() {
    setOpen(false);
    if (open) menuButton.current?.focus();
  }

  return (
    <>
      <a className="kn-skip" href="#main-content">{t.skip}</a>
      {hideChrome ? null : (
        <header className="site-header kn-header" ref={header}>
          <nav className="site-nav shell" aria-label={t.nav} onKeyDown={(event) => {
            if (event.key === "Escape" && open) closeMenu();
          }}>
            <Link className="brand-mark" href="/" aria-label={name} aria-current={pathname === "/" ? "page" : undefined} onClick={() => setOpen(false)}>
              <Image src="/logo-kn.jpg" alt="" width={42} height={42} />
              <span className="nav-brand-name" data-visible={!nameInView} aria-hidden="true">{name}</span>
            </Link>
            <div className={`nav-links ${open ? "is-open" : ""}`} id="main-navigation">
              {linkItems.map(({ href, label, active }) => (
                <Link key={href} href={href} ref={href === "/projects" ? firstLink : undefined} className={active ? "kn-current" : ""} aria-current={active ? (href === pathname ? "page" : "location") : undefined} onClick={closeMenu}>{label}</Link>
              ))}
              <VersionSwitch lang={lang} to="iphone" className="kn-menu-only" onClick={() => setOpen(false)} />
            </div>
            <div className="nav-tools">
              <VersionSwitch lang={lang} to="iphone" className="kn-header-switch" />
              <button type="button" className="kn-search-trigger" aria-haspopup="dialog" aria-label={`${paletteCopy[lang].shortcut} (${isMac ? "⌘" : "Ctrl"}+K)`}
                onClick={() => { setOpen(false); setSearchOpen(true); }}>
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>
                <span className="kn-search-label">{paletteCopy[lang].open}</span>
                <kbd aria-hidden="true">{isMac ? "⌘" : "Ctrl"} K</kbd>
              </button>
              <div className="language-switch" role="group" aria-label={t.language}>
                {languages.map(({ id, tag, name }) => (
                  <button key={id} type="button" lang={tag} aria-label={`${id.toUpperCase()} — ${name}`} className={lang === id ? "active" : ""} aria-pressed={lang === id} onClick={() => changeLang(id)}>{id.toUpperCase()}</button>
                ))}
              </div>
              <button ref={menuButton} className="nav-menu" type="button" aria-label={open ? t.close : t.menu} aria-controls="main-navigation" aria-expanded={open} onClick={() => setOpen(!open)}><span className="kn-burger" aria-hidden="true"><i /><i /><i /></span></button>
            </div>
          </nav>
        </header>
      )}
      {!hideChrome && <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} lang={lang} changeLang={changeLang} email={socialLinks.email} />}
    </>
  );
}
