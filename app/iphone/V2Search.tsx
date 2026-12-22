"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "@/src/hooks/useLang";
import { sectionIds, v2Copy, type SectionId } from "./v2-copy";
import { apps, type AppId } from "./PhoneOS";
import { versionCopy } from "../components/VersionSwitch";

type Item = { id: string; group: "sections" | "apps" | "actions"; label: string; run: () => void };
type Props = {
  lang: Lang;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSection: (id: SectionId) => void;
  onApp: (app: AppId) => void;
  onAction: (action: "resume" | "email" | "explorer" | "regular") => void;
};

// Cmd/Ctrl+K palette for /v2: jumps to sections, opens phone apps, runs a few actions.
export default function V2Search({ lang, open, onOpenChange, onSection, onApp, onAction }: Props) {
  const t = v2Copy[lang];
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  const items = useMemo<Item[]>(() => [
    ...sectionIds.map((id) => ({ id: `s-${id}`, group: "sections" as const, label: t.sections[id], run: () => onSection(id) })),
    ...apps.map((app) => ({ id: `a-${app}`, group: "apps" as const, label: t.os.apps[app], run: () => onApp(app) })),
    { id: "x-resume", group: "actions" as const, label: t.os.resumeAction, run: () => onAction("resume") },
    { id: "x-email", group: "actions" as const, label: t.os.copyEmailAction, run: () => onAction("email") },
    { id: "x-explorer", group: "actions" as const, label: t.os.explorerAction, run: () => onAction("explorer") },
    { id: "x-regular", group: "actions" as const, label: versionCopy[lang].regular, run: () => onAction("regular") },
  ], [t, lang, onSection, onApp, onAction]);

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = items.filter((item) => words.every((word) => item.label.toLowerCase().includes(word)));
  const current = Math.min(active, Math.max(0, results.length - 1));

  if (!open) return null;

  const close = () => { onOpenChange(false); setQuery(""); setActive(0); };
  const choose = (item: Item | undefined) => { if (!item) return; close(); item.run(); };

  return (
    <div className="v2-search" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <div className="v2-search-panel" role="dialog" aria-modal="true" aria-label={t.os.search}>
        <input
          ref={input}
          className="v2-search-input"
          value={query}
          placeholder={t.os.searchPlaceholder}
          role="combobox"
          aria-expanded="true"
          aria-controls="v2-search-list"
          aria-activedescendant={results[current] ? `v2-opt-${results[current].id}` : undefined}
          onChange={(event) => { setQuery(event.target.value); setActive(0); }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") { event.preventDefault(); setActive((current + 1) % Math.max(1, results.length)); }
            if (event.key === "ArrowUp") { event.preventDefault(); setActive((current - 1 + results.length) % Math.max(1, results.length)); }
            if (event.key === "Enter") { event.preventDefault(); choose(results[current]); }
            if (event.key === "Escape") { event.preventDefault(); close(); }
          }}
        />
        <ul id="v2-search-list" className="v2-search-list" role="listbox" aria-label={t.os.search}>
          {results.map((item, index) => (
            <li
              key={item.id}
              id={`v2-opt-${item.id}`}
              role="option"
              aria-selected={index === current}
              data-group={item.group}
              onMouseEnter={() => setActive(index)}
              onClick={() => choose(item)}
            >
              <span>{item.label}</span><small>{t.os.groups[item.group]}</small>
            </li>
          ))}
          {!results.length && <li className="v2-search-empty" role="presentation">{t.os.noResults}</li>}
        </ul>
        <p className="v2-search-hint"><kbd>↑</kbd><kbd>↓</kbd> · <kbd>Enter</kbd> · <kbd>Esc</kbd></p>
      </div>
    </div>
  );
}
