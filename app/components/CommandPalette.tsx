"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Lang } from "@/src/hooks/useLang";

type Command = { id: string; group: "go" | "lang" | "action"; label: string; hint?: string; run: () => void };

const copy = {
  en: {
    title: "Command menu", placeholder: "Type a command or page…", empty: "Nothing found.", go: "Go to", lang: "Language", action: "Actions",
    home: "Home", work: "Selected work", projects: "All projects", journey: "Experience", about: "About", profile: "Professional profile", cv: "Resume",
    contact: "Contact", privacy: "Privacy", demo: "Try the banking demo", copy: "Copy email address", copied: "Email copied", source: "Portfolio source on GitHub",
    navigate: "to navigate", select: "to select", close: "to close",
  },
  ru: {
    title: "Меню команд", placeholder: "Введите команду или страницу…", empty: "Ничего не найдено.", go: "Перейти", lang: "Язык", action: "Действия",
    home: "Главная", work: "Избранные работы", projects: "Все проекты", journey: "Опыт", about: "Обо мне", profile: "Профессиональный профиль", cv: "Резюме",
    contact: "Контакты", privacy: "Конфиденциальность", demo: "Открыть банковское демо", copy: "Скопировать email", copied: "Email скопирован", source: "Исходный код портфолио на GitHub",
    navigate: "выбор", select: "открыть", close: "закрыть",
  },
  tj: {
    title: "Менюи фармонҳо", placeholder: "Фармон ё саҳифаро нависед…", empty: "Чизе ёфт нашуд.", go: "Гузаштан", lang: "Забон", action: "Амалҳо",
    home: "Саҳифаи асосӣ", work: "Корҳои баргузида", projects: "Ҳамаи лоиҳаҳо", journey: "Таҷриба", about: "Дар бораи ман", profile: "Маълумоти касбӣ", cv: "Ҳолнома",
    contact: "Тамос", privacy: "Махфият", demo: "Кушодани намоиши бонкӣ", copy: "Нусхабардории почта", copied: "Почта нусхабардорӣ шуд", source: "Коди манбаи портфолио дар GitHub",
    navigate: "интихоб", select: "кушодан", close: "пӯшидан",
  },
};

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
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [notice, setNotice] = useState("");
  const listId = useId();

  const commands = useMemo<Command[]>(() => {
    const go = (href: string) => () => router.push(href);
    const address = email.replace(/^mailto:/, "");
    return [
      { id: "home", group: "go", label: t.home, hint: "/", run: go("/") },
      { id: "work", group: "go", label: t.work, hint: "/#work", run: go("/#work") },
      { id: "projects", group: "go", label: t.projects, hint: "/projects", run: go("/projects") },
      { id: "journey", group: "go", label: t.journey, hint: "/#journey", run: go("/#journey") },
      { id: "about", group: "go", label: t.about, hint: "/#about", run: go("/#about") },
      { id: "profile", group: "go", label: t.profile, hint: "/profile", run: go("/profile") },
      { id: "cv", group: "go", label: t.cv, hint: "/cv", run: go("/cv") },
      { id: "contact", group: "go", label: t.contact, hint: "/contact", run: go("/contact") },
      { id: "privacy", group: "go", label: t.privacy, hint: "/privacy", run: go("/privacy") },
      { id: "demo", group: "action", label: t.demo, run: go("/#lab") },
      {
        id: "copy", group: "action", label: t.copy, hint: address, run: () => {
          navigator.clipboard?.writeText(address).then(() => setNotice(t.copied), () => undefined);
        },
      },
      { id: "source", group: "action", label: t.source, hint: "github.com", run: () => window.open("https://github.com/Komron-Nazarov/My-Portfolio", "_blank", "noopener") },
      { id: "en", group: "lang", label: "English", hint: "EN", run: () => changeLang("en") },
      { id: "ru", group: "lang", label: "Русский", hint: "RU", run: () => changeLang("ru") },
      { id: "tj", group: "lang", label: "Тоҷикӣ", hint: "TJ", run: () => changeLang("tj") },
    ];
  }, [router, t, email, changeLang]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? commands.filter(({ label, hint }) => `${label} ${hint ?? ""}`.toLowerCase().includes(needle)) : commands;
  }, [commands, query]);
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

  const groups = (["go", "action", "lang"] as const).map((group) => ({ group, items: visible.filter((item) => item.group === group) }));

  return (
    <dialog ref={dialog} className="lg-palette" aria-label={t.title} onClose={() => { reset(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="lg-palette-search">
        <span aria-hidden="true">⌕</span>
        <input ref={input} value={query} placeholder={t.placeholder} role="combobox" aria-expanded="true" aria-controls={listId}
          aria-activedescendant={visible[current] ? `${listId}-${visible[current].id}` : undefined} aria-autocomplete="list"
          onChange={(event) => { setQuery(event.target.value); setActive(0); }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") { event.preventDefault(); setActive((current + 1) % Math.max(1, visible.length)); }
            if (event.key === "ArrowUp") { event.preventDefault(); setActive((current - 1 + visible.length) % Math.max(1, visible.length)); }
            if (event.key === "Enter") { event.preventDefault(); run(visible[current]); }
          }} />
        <kbd>Esc</kbd>
      </div>
      <ul className="lg-palette-list" id={listId} role="listbox" aria-label={t.title}>
        {visible.length === 0 && <li className="lg-palette-empty" role="presentation">{t.empty}</li>}
        {groups.map(({ group, items }) => items.length > 0 && (
          <li key={group} role="presentation">
            <div className="lg-palette-group" aria-hidden="true">{t[group]}</div>
            <ul role="group" aria-label={t[group]} style={{ margin: 0, padding: 0, listStyle: "none" }}>
              {items.map((command) => {
                const index = visible.indexOf(command);
                return (
                  <li key={command.id} id={`${listId}-${command.id}`} role="option" aria-selected={index === current} className="lg-palette-option"
                    onMouseMove={() => setActive(index)} onClick={() => run(command)}>
                    <span>{command.label}</span>{command.hint && <span>{command.hint}</span>}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
      <div className="lg-palette-foot">
        <span><kbd>↑</kbd> <kbd>↓</kbd> {t.navigate}</span>
        <span><kbd>↵</kbd> {t.select}</span>
        <span role="status">{notice}</span>
      </div>
    </dialog>
  );
}
