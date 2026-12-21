"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLang, type Lang } from "@/src/hooks/useLang";
import CommandPalette from "./CommandPalette";

const labels = {
  en: { work: "Projects", about: "About", journey: "Experience", contact: "Contact", profile: "Profile", menu: "Menu", close: "Close menu", nav: "Main navigation", language: "Language", skip: "Skip to content", search: "Search" },
  ru: { work: "Проекты", about: "Обо мне", journey: "Опыт", contact: "Контакты", profile: "Профиль", menu: "Меню", close: "Закрыть меню", nav: "Основная навигация", language: "Язык", skip: "Перейти к содержимому", search: "Поиск" },
  tj: { work: "Лоиҳаҳо", about: "Дар бораи ман", journey: "Таҷриба", contact: "Тамос", profile: "Профил", menu: "Меню", close: "Пӯшидани меню", nav: "Паймоиши асосӣ", language: "Забон", skip: "Гузаштан ба муҳтаво", search: "Ҷустуҷӯ" },
};

const languages: { id: Lang; tag: string; name: string }[] = [
  { id: "en", tag: "en", name: "English" },
  { id: "ru", tag: "ru", name: "Русский" },
  { id: "tj", tag: "tg", name: "Тоҷикӣ" },
];

const pagesWithName = new Set(["/", "/profile", "/cv"]);
const hiddenOn = (pathname: string) => pathname === "/login" || pathname === "/reset-password" || pathname.startsWith("/admin");

export default function Navbar({ names, email }: { names: Record<Lang, string>; email: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [nameViewport, setNameViewport] = useState<{ pathname: string; visible: boolean } | null>(null);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const nameInView = nameViewport?.pathname === pathname ? nameViewport.visible : pagesWithName.has(pathname);
  const { lang, changeLang } = useLang();
  const t = labels[lang];
  const name = names[lang];

  useEffect(() => {
    if (open) firstLink.current?.focus();
  }, [open]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((value) => !value);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!pagesWithName.has(pathname)) return;
    const title = document.querySelector("#main-content [data-owner-name]");
    const toolbar = header.current;
    if (!title || !toolbar) return;
    let observer: IntersectionObserver | undefined;
    const measure = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(([entry]) => {
        setNameViewport({ pathname, visible: entry.isIntersecting });
      }, { rootMargin: `-${toolbar.offsetHeight}px 0px 0px` });
      observer.observe(title);
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(toolbar);
    return () => {
      observer?.disconnect();
      resize.disconnect();
    };
  }, [pathname]);

  if (hiddenOn(pathname)) return null;

  const linkItems = [
    { href: "/projects", label: t.work, current: pathname === "/projects" || pathname.startsWith("/projects/") },
    { href: "/#journey", label: t.journey, current: false },
    { href: "/#about", label: t.about, current: false },
    { href: "/profile", label: t.profile, current: pathname === "/profile" },
    { href: "/cv", label: "CV", current: pathname === "/cv" },
    { href: "/contact", label: t.contact, current: pathname === "/contact" },
  ];

  function closeMenu() {
    if (open) menuButton.current?.focus();
    setOpen(false);
  }

  return (
    <>
      <a className="lg-skip" href="#main-content">{t.skip}</a>
      <header className="lg-header" ref={header}>
        <nav className="lg-container lg-nav" aria-label={t.nav} onKeyDown={(event) => {
          if (event.key === "Escape" && open) closeMenu();
        }}>
          <Link className="lg-brand" href="/" aria-label={name} aria-current={pathname === "/" ? "page" : undefined} onClick={() => setOpen(false)}>
            <Image src="/logo-kn.jpg" alt="" width={32} height={32} />
            <span className="lg-brand-name" data-visible={!nameInView} aria-hidden="true">{name}</span>
          </Link>
          <div className={`lg-nav-links ${open ? "is-open" : ""}`} id="main-navigation">
            {linkItems.map(({ href, label, current }, index) => (
              <Link key={href} href={href} ref={index === 0 ? firstLink : undefined}
                aria-current={current ? (href === pathname ? "page" : "location") : undefined} onClick={closeMenu}>{label}</Link>
            ))}
          </div>
          <div className="lg-nav-tools">
            <button type="button" className="lg-kbd-button" aria-haspopup="dialog" aria-label={`${t.search} (Ctrl+K)`} onClick={() => setPaletteOpen(true)}>
              <span aria-hidden="true">⌕</span><span className="lg-kbd-label">{t.search}</span><kbd>⌘K</kbd>
            </button>
            <div className="lg-lang" role="group" aria-label={t.language}>
              {languages.map(({ id, tag, name: languageName }) => (
                <button key={id} type="button" lang={tag} aria-label={`${id.toUpperCase()} — ${languageName}`} aria-pressed={lang === id} onClick={() => changeLang(id)}>{id.toUpperCase()}</button>
              ))}
            </div>
            <button ref={menuButton} className="lg-menu-button" type="button" aria-label={open ? t.close : t.menu} aria-controls="main-navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
              <span aria-hidden="true"><i /><i /><i /></span>
            </button>
          </div>
        </nav>
      </header>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} lang={lang} changeLang={changeLang} email={email} />
    </>
  );
}
