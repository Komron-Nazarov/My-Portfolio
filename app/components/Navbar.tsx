"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import BrandMark from "./BrandMark";
import { useLang, type Lang } from "@/src/hooks/useLang";
import { socialLinks } from "../data/profile";
import CommandPalette from "./CommandPalette";

const labels = {
  en: { work: "Projects", about: "About", stack: "Expertise", journey: "Experience", contact: "Contact", write: "Message me", place: "Dushanbe · iOS Developer", menu: "Menu", close: "Close", nav: "Main navigation", language: "Language", home: "Komron Nazarov, home", skip: "Skip to content" },
  ru: { work: "Проекты", about: "Обо мне", stack: "Специализация", journey: "Опыт", contact: "Контакты", write: "Написать", place: "Душанбе · iOS-разработчик", menu: "Меню", close: "Закрыть", nav: "Основная навигация", language: "Язык", home: "Комрон Назаров, главная", skip: "Перейти к содержимому" },
  tj: { work: "Лоиҳаҳо", about: "Дар бораи ман", stack: "Самтҳои кор", journey: "Таҷриба", contact: "Тамос", write: "Навиштан", place: "Душанбе · iOS-барномасоз", menu: "Меню", close: "Пӯшидан", nav: "Паймоиши асосӣ", language: "Забон", home: "Комрон Назаров, саҳифаи асосӣ", skip: "Гузаштан ба муҳтаво" },
};

const languages: { id: Lang; tag: string; name: string }[] = [
  { id: "en", tag: "en", name: "English" },
  { id: "ru", tag: "ru", name: "Русский" },
  { id: "tj", tag: "tg", name: "Тоҷикӣ" },
];

const homeSections = ["work", "system", "journey", "about", "contact"];
const pagesWithName = new Set(["/", "/profile", "/cv"]);

type Contacts = { github: string; linkedin: string; instagram: string };

export default function Navbar({ names, contacts }: { names: Record<Lang, string>; contacts: Contacts }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [nameViewport, setNameViewport] = useState<{ pathname: string; visible: boolean } | null>(null);
  const [section, setSection] = useState("");
  const [solid, setSolid] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const openedByKey = useRef(false);
  const nameInView = nameViewport?.pathname === pathname ? nameViewport.visible : pagesWithName.has(pathname);

  useEffect(() => {
    // After a tap the menu itself takes the focus: Safari would draw the focus frame around the first link.
    if (open) (openedByKey.current ? firstLink : menu).current?.focus();
  }, [open]);

  useEffect(() => {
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

  // The header is clear at the top of the page and gets a background once the page moves under it.
  useEffect(() => {
    const update = () => setSolid(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // The home section crossing a line a little above the middle of the screen is the current one.
  useEffect(() => {
    if (pathname !== "/") return;
    const observer = new IntersectionObserver((entries) => {
      const current = entries.find(({ isIntersecting }) => isIntersecting)?.target.id;
      const left = entries.map(({ target }) => target.id);
      setSection((value) => current ?? (left.includes(value) ? "" : value));
    }, { rootMargin: "-40% 0px -59% 0px" });
    const seen = new WeakSet<Element>();
    const find = () => homeSections.forEach((id) => {
      const element = document.getElementById(id);
      if (!element || seen.has(element)) return;
      seen.add(element);
      observer.observe(element);
    });
    find();
    // Sections stream in behind the loading screen, after the header.
    const mutations = new MutationObserver(find);
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [pathname]);

  const { lang, changeLang } = useLang();
  const hideChrome = pathname === "/login" || pathname === "/reset-password" || pathname.startsWith("/admin");
  const t = labels[lang];
  const name = names[lang];
  // Straight to the form: a first message in Telegram costs the sender money.
  const writeHref = pathname === "/" ? "#write" : "/contact#write";
  const socials = [["GitHub", contacts.github], ["LinkedIn", contacts.linkedin], ["Instagram", contacts.instagram]].filter(([, href]) => href);

  const inSection = (id: string) => pathname === "/" && section === id;
  // The full-screen menu is shorter: its "About" opens the profile, which has the skills and the experience too.
  const linkItems = [
    { href: "/projects", label: t.work, active: inSection("work") || pathname === "/projects" || pathname.startsWith("/projects/") },
    { href: "/#system", label: t.stack, active: inSection("system"), only: "nav-wide" },
    { href: "/#journey", label: t.journey, active: inSection("journey"), only: "nav-wide" },
    { href: "/#about", label: t.about, active: inSection("about"), only: "nav-wide" },
    { href: "/profile", label: t.about, active: pathname === "/profile" || ["system", "journey", "about"].some(inSection), only: "nav-compact" },
    { href: "/cv", label: "CV", active: pathname === "/cv" },
    { href: "/contact", label: t.contact, active: inSection("contact") || pathname === "/contact" },
  ];

  function closeMenu() {
    setOpen(false);
    if (open) menuButton.current?.focus();
  }

  return (
    <>
      <a className="kn-skip" href="#main-content">{t.skip}</a>
      {hideChrome ? null : (
        <header className="site-header kn-header" ref={header} data-solid={solid || undefined} onBlur={(event) => {
          // The open menu covers the page, so it closes when focus moves on to what is under it.
          if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}>
          <nav className="site-nav shell" aria-label={t.nav} onKeyDown={(event) => {
            if (event.key === "Escape" && open) closeMenu();
          }}>
            <Link className="brand-mark" href="/" aria-label={name} aria-current={pathname === "/" ? "page" : undefined} onClick={() => setOpen(false)}>
              <BrandMark />
              <span className="nav-brand-name" data-visible={!nameInView} aria-hidden="true">Komron Nazarov</span>
            </Link>
            <div className={`nav-links ${open ? "is-open" : ""}`} id="main-navigation" ref={menu} tabIndex={-1}>
              {linkItems.map(({ href, label, active, only }) => (
                <Link key={href} href={href} ref={href === "/projects" ? firstLink : undefined} className={`nav-item ${only ?? ""} ${active ? "kn-current" : ""}`} aria-current={active ? (href === pathname ? "page" : "location") : undefined} onClick={closeMenu}>{label}</Link>
              ))}
              <div className="nav-menu-foot">
                <Link className="modern-write" href={writeHref} onClick={closeMenu}>{t.write}</Link>
                <div className="nav-menu-meta">
                  <span>{t.place}</span>
                  <span>{socials.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noreferrer">{label}</a>)}</span>
                </div>
              </div>
            </div>
            <div className="nav-tools">
              <div className="language-switch" role="group" aria-label={t.language}>
                {languages.map(({ id, tag, name }) => (
                  <button key={id} type="button" lang={tag} aria-label={`${id.toUpperCase()} — ${name}`} className={lang === id ? "active" : ""} aria-pressed={lang === id} onClick={() => changeLang(id)}>{id.toUpperCase()}</button>
                ))}
              </div>
              <Link className="modern-write" href={writeHref}>{t.write}</Link>
              <button ref={menuButton} className="nav-menu" type="button" aria-label={open ? t.close : t.menu} aria-controls="main-navigation" aria-expanded={open} onClick={(event) => { openedByKey.current = event.detail === 0; setOpen(!open); }}><span className="kn-burger" aria-hidden="true"><i /><i /><i /></span></button>
            </div>
          </nav>
        </header>
      )}
      {!hideChrome && <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} lang={lang} changeLang={changeLang} email={socialLinks.email} />}
    </>
  );
}
