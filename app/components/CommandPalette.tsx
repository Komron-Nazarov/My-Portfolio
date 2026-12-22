"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import type { Lang } from "@/src/hooks/useLang";
import { projects } from "../data/projects";
import { versionCopy } from "./VersionSwitch";

type Group = "projects" | "go" | "phone" | "action" | "lang";
type Icon = "home" | "grid" | "user" | "file" | "mail" | "spark" | "phone" | "copy" | "code" | "globe" | "shield" | "path" | "project" | "bank" | "gear" | "scan";
type Command = { id: string; group: Group; label: string; hint?: string; icon: Icon; keywords?: string; run: () => void };

const copy = {
  en: {
    title: "Search", placeholder: "Search pages, projects, actions…", empty: "Nothing found for", projects: "Projects", go: "Pages", lang: "Language", action: "Actions",
    home: "Home", projectsAll: "All projects", journey: "Experience", about: "About me", expertise: "Expertise", profile: "Professional profile", cv: "Resume / CV",
    contact: "Contact", privacy: "Privacy", demo: "Try the banking demo on the phone", copy: "Copy email address", copied: "Email copied", source: "Portfolio source on GitHub",
    navigate: "navigate", select: "open", close: "close", open: "Search", shortcut: "Search the site",
    phone: "Phone", quick: "Quick start", results: (n: number) => `${n} results`,
    phoneBank: "Phone: open Bank", phoneContact: "Phone: open Contact", phoneSettings: "Phone: open Settings", phoneExplorer: "Phone: turn on Explorer",
    tileDemo: "Banking demo", tileProjects: "Projects", tileCv: "Resume", tileContact: "Contact",
  },
  ru: {
    title: "Поиск", placeholder: "Страницы, проекты, действия…", empty: "Ничего не найдено по запросу", projects: "Проекты", go: "Страницы", lang: "Язык", action: "Действия",
    home: "Главная", projectsAll: "Все проекты", journey: "Опыт", about: "Обо мне", expertise: "Специализация", profile: "Профессиональный профиль", cv: "Резюме / CV",
    contact: "Контакты", privacy: "Конфиденциальность", demo: "Открыть банковское демо на телефоне", copy: "Скопировать email", copied: "Email скопирован", source: "Исходный код портфолио на GitHub",
    navigate: "выбор", select: "открыть", close: "закрыть", open: "Поиск", shortcut: "Поиск по сайту",
    phone: "Телефон", quick: "Быстрый старт", results: (n: number) => `Найдено: ${n}`,
    phoneBank: "Телефон: открыть Банк", phoneContact: "Телефон: открыть Контакты", phoneSettings: "Телефон: открыть Настройки", phoneExplorer: "Телефон: включить Исследователь",
    tileDemo: "Банковское демо", tileProjects: "Проекты", tileCv: "Резюме", tileContact: "Контакты",
  },
  tj: {
    title: "Ҷустуҷӯ", placeholder: "Саҳифаҳо, лоиҳаҳо, амалҳо…", empty: "Барои ин дархост чизе ёфт нашуд", projects: "Лоиҳаҳо", go: "Саҳифаҳо", lang: "Забон", action: "Амалҳо",
    home: "Саҳифаи асосӣ", projectsAll: "Ҳамаи лоиҳаҳо", journey: "Таҷриба", about: "Дар бораи ман", expertise: "Самтҳои кор", profile: "Маълумоти касбӣ", cv: "Ҳолнома / CV",
    contact: "Тамос", privacy: "Махфият", demo: "Кушодани намоиши бонкӣ дар телефон", copy: "Нусхабардории почта", copied: "Почта нусхабардорӣ шуд", source: "Коди манбаи портфолио дар GitHub",
    navigate: "интихоб", select: "кушодан", close: "пӯшидан", open: "Ҷустуҷӯ", shortcut: "Ҷустуҷӯ дар сайт",
    phone: "Телефон", quick: "Оғози зуд", results: (n: number) => `Ёфт шуд: ${n}`,
    phoneBank: "Телефон: кушодани Бонк", phoneContact: "Телефон: кушодани Тамос", phoneSettings: "Телефон: кушодани Танзимот", phoneExplorer: "Телефон: фаъол кардани Тадқиқотчӣ",
    tileDemo: "Намоиши бонкӣ", tileProjects: "Лоиҳаҳо", tileCv: "Ҳолнома", tileContact: "Тамос",
  },
};

const paths: Record<Icon, ReactNode> = {
  home: <path d="M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4z" />,
  grid: <path d="M5 5h6v6H5zM13 5h6v6h-6zM5 13h6v6H5zM13 13h6v6h-6z" />,
  user: <path d="M12 12a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2ZM5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6" />,
  file: <path d="M7 3.8h7l4 4V20H7zM14 3.8V8h4M9.5 12h5M9.5 15.5h5" />,
  mail: <path d="M4 6.5h16v11H4zM4.5 7l7.5 6 7.5-6" />,
  spark: <path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4M6 6l2.8 2.8M15.2 15.2 18 18M18 6l-2.8 2.8M8.8 15.2 6 18" />,
  phone: <path d="M8 3.5h8a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19V5A1.5 1.5 0 0 1 8 3.5ZM10.5 17.5h3" />,
  copy: <path d="M9 9h10v10H9zM5 15V5h10" />,
  code: <path d="m9 8-4 4 4 4M15 8l4 4-4 4M13.2 5.5l-2.4 13" />,
  globe: <path d="M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM3.5 12h17M12 3.5c2.3 2.3 3.4 5.1 3.4 8.5S14.3 18.2 12 20.5C9.7 18.2 8.6 15.4 8.6 12S9.7 5.8 12 3.5Z" />,
  shield: <path d="M12 3.5 19 6v5.5c0 4.3-2.9 7.5-7 9-4.1-1.5-7-4.7-7-9V6z" />,
  path: <path d="M6 19V9a3 3 0 0 1 3-3h9M14 2.5 18 6l-4 3.5" />,
  project: <path d="M4 7.5h6l1.6 2H20V18H4z" />,
  bank: <path d="M4 7h16v11H4zM4 10.5h16M7 15h4" />,
  gear: <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M18 6l-1.6 1.6M7.6 16.4 6 18" />,
  scan: <path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 12h8" />,
};

function Glyph({ name }: { name: Icon }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function Highlight({ text, needle }: { text: string; needle: string }) {
  if (!needle) return <>{text}</>;
  const at = text.toLowerCase().indexOf(needle);
  if (at < 0) return <>{text}</>;
  return <>{text.slice(0, at)}<mark>{text.slice(at, at + needle.length)}</mark>{text.slice(at + needle.length)}</>;
}

export default function CommandPalette({ open, onClose, lang, changeLang, email }: {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  changeLang: (lang: Lang) => void;
  email: string;
}) {
  const t = copy[lang];
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [notice, setNotice] = useState("");
  const listId = useId();

  const commands = useMemo<Command[]>(() => {
    const go = (href: string) => () => router.push(href);
    const phone = (target: string) => () => {
      try { sessionStorage.setItem("kn-phone-open", target); } catch { /* storage may be off */ }
      if (window.location.pathname !== "/") router.push("/#lab");
      else window.dispatchEvent(new CustomEvent("kn-phone-open", { detail: target }));
    };
    const address = email.replace(/^mailto:/, "");
    return [
      ...projects.filter(({ featured }) => featured).map<Command>((project) => ({
        id: `p-${project.slug}`, group: "projects", label: project.title, hint: project.kind, icon: "project",
        keywords: project.stack.join(" "), run: go(`/projects/${project.slug}`),
      })),
      { id: "home", group: "go", label: t.home, hint: "/", icon: "home", run: go("/") },
      { id: "projects", group: "go", label: t.projectsAll, hint: "/projects", icon: "grid", run: go("/projects") },
      { id: "system", group: "go", label: t.expertise, hint: "/#system", icon: "spark", run: go("/#system") },
      { id: "journey", group: "go", label: t.journey, hint: "/#journey", icon: "path", run: go("/#journey") },
      { id: "about", group: "go", label: t.about, hint: "/#about", icon: "user", run: go("/#about") },
      { id: "profile", group: "go", label: t.profile, hint: "/profile", icon: "user", run: go("/profile") },
      { id: "cv", group: "go", label: t.cv, hint: "/cv", icon: "file", run: go("/cv") },
      { id: "contact", group: "go", label: t.contact, hint: "/contact", icon: "mail", run: go("/contact") },
      { id: "iphone", group: "go", label: versionCopy[lang].iphone, hint: "/iphone", icon: "phone", keywords: "iphone phone телефон айфон режим mode", run: go("/iphone") },
      { id: "privacy", group: "go", label: t.privacy, hint: "/privacy", icon: "shield", run: go("/privacy") },
      { id: "demo", group: "phone", label: t.demo, hint: "/#lab", icon: "phone", keywords: "bank transfer демо банк перевод", run: phone("bank") },
      { id: "phone-contact", group: "phone", label: t.phoneContact, hint: "app", icon: "mail", keywords: "telegram email контакты", run: phone("contact") },
      { id: "phone-settings", group: "phone", label: t.phoneSettings, hint: "app", icon: "gear", keywords: "settings wallpaper обои настройки", run: phone("settings") },
      { id: "phone-explorer", group: "phone", label: t.phoneExplorer, hint: "explorer", icon: "scan", keywords: "inspector инспектор исследователь", run: phone("explorer") },
      {
        id: "copy", group: "action", label: t.copy, hint: address, icon: "copy", run: () => {
          navigator.clipboard?.writeText(address).then(() => setNotice(t.copied), () => undefined);
        },
      },
      { id: "source", group: "action", label: t.source, hint: "github.com", icon: "code", run: () => window.open("https://github.com/Komron-Nazarov/My-Portfolio", "_blank", "noopener") },
      { id: "en", group: "lang", label: "English", hint: "EN", icon: "globe", run: () => changeLang("en") },
      { id: "ru", group: "lang", label: "Русский", hint: "RU", icon: "globe", run: () => changeLang("ru") },
      { id: "tj", group: "lang", label: "Тоҷикӣ", hint: "TJ", icon: "globe", run: () => changeLang("tj") },
    ];
  }, [router, t, email, changeLang, lang]);

  const needle = query.trim().toLowerCase();
  const visible = useMemo(() => {
    if (!needle) return commands;
    const words = needle.split(/\s+/);
    return commands.filter(({ label, hint, keywords }) => {
      const text = `${label} ${hint ?? ""} ${keywords ?? ""}`.toLowerCase();
      return words.every((word) => text.includes(word));
    });
  }, [commands, needle]);
  const tiles = [
    { id: "demo", label: t.tileDemo, icon: "bank" as Icon },
    { id: "projects", label: t.tileProjects, icon: "grid" as Icon },
    { id: "cv", label: t.tileCv, icon: "file" as Icon },
    { id: "contact", label: t.tileContact, icon: "mail" as Icon },
  ];
  const current = Math.min(active, Math.max(0, visible.length - 1));

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      requestAnimationFrame(() => input.current?.focus());
    } else if (!open && element.open) {
      element.close();
    }
  }, [open]);

  useEffect(() => {
    list.current?.querySelector<HTMLElement>("[aria-selected=true]")?.scrollIntoView({ block: "nearest" });
  }, [current, visible]);

  function reset() {
    setQuery("");
    setActive(0);
    setNotice("");
  }

  function run(command: Command | undefined) {
    if (!command) return;
    command.run();
    if (command.id !== "copy") onClose();
  }

  const groups = (["projects", "go", "phone", "action", "lang"] as const).map((group) => ({ group, items: visible.filter((item) => item.group === group) }));

  return (
    <dialog ref={dialog} className="kn-palette" aria-label={t.title} onClose={() => { reset(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="kn-palette-panel">
        <div className="kn-palette-search">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>
          <input ref={input} value={query} placeholder={t.placeholder} role="combobox" aria-expanded="true" aria-controls={listId}
            aria-activedescendant={visible[current] ? `${listId}-${visible[current].id}` : undefined} aria-autocomplete="list" spellCheck={false}
            onChange={(event) => { setQuery(event.target.value); setActive(0); }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") { event.preventDefault(); setActive((current + 1) % Math.max(1, visible.length)); }
              if (event.key === "ArrowUp") { event.preventDefault(); setActive((current - 1 + visible.length) % Math.max(1, visible.length)); }
              if (event.key === "Enter") { event.preventDefault(); run(visible[current]); }
            }} />
          {needle && <span className="kn-palette-count" aria-live="polite">{t.results(visible.length)}</span>}
          <button type="button" className="kn-palette-esc" onClick={onClose} aria-label={t.close}>Esc</button>
        </div>
        {!needle && (
          <div className="kn-palette-quick">
            <p className="kn-palette-group">{t.quick}</p>
            <div className="kn-palette-tiles">
              {tiles.map((tile, index) => (
                <button key={tile.id} type="button" className="kn-palette-tile" style={{ animationDelay: `${index * 40}ms` }}
                  onClick={() => run(commands.find(({ id }) => id === tile.id))}>
                  <span className="kn-palette-icon"><Glyph name={tile.icon} /></span>
                  <span>{tile.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <ul ref={list} className="kn-palette-list" id={listId} role="listbox" aria-label={t.title}>
          {visible.length === 0 && <li className="kn-palette-empty" role="presentation">{t.empty} <strong>«{query.trim()}»</strong></li>}
          {groups.map(({ group, items }) => items.length > 0 && (
            <li key={group} role="presentation">
              <div className="kn-palette-group" aria-hidden="true">{t[group]}</div>
              <ul role="group" aria-label={t[group]}>
                {items.map((command) => {
                  const index = visible.indexOf(command);
                  const selected = index === current;
                  return (
                    <li key={command.id} id={`${listId}-${command.id}`} role="option" aria-selected={selected} style={{ animationDelay: `${Math.min(index, 12) * 18}ms` }}
                      className={`kn-palette-option${command.id === lang ? " is-current" : ""}`}
                      onMouseMove={() => { if (!selected) setActive(index); }} onClick={() => run(command)}>
                      <span className="kn-palette-icon"><Glyph name={command.icon} /></span>
                      <span className="kn-palette-label"><Highlight text={command.label} needle={needle} /></span>
                      {command.hint && <span className="kn-palette-hint">{command.hint}</span>}
                      <span className="kn-palette-enter" aria-hidden="true">↵</span>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ul>
        <div className="kn-palette-foot">
          <span><kbd>↑</kbd><kbd>↓</kbd> {t.navigate}</span>
          <span><kbd>↵</kbd> {t.select}</span>
          <span><kbd>Esc</kbd> {t.close}</span>
          <span className="kn-palette-notice" role="status">{notice}</span>
        </div>
      </div>
    </dialog>
  );
}

export const paletteCopy = copy;
