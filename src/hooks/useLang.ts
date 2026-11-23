"use client";

import { useEffect, useSyncExternalStore } from "react";

export type Lang = "en" | "ru" | "tj";

const STORAGE_KEY = "lang";
const LANGUAGE_EVENT = "portfolio-language-change";
let sessionLanguage: Lang = "en";

function isLang(value: string | null): value is Lang {
  return value === "en" || value === "ru" || value === "tj";
}

function getSnapshot(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return isLang(saved) ? saved : sessionLanguage;
  } catch {
    return sessionLanguage;
  }
}

function getServerSnapshot(): Lang {
  return "en";
}

function subscribe(callback: () => void) {
  const handleLanguageChange = () => callback();

  const handleStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      callback();
    }
  };

  window.addEventListener(LANGUAGE_EVENT, handleLanguageChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(LANGUAGE_EVENT, handleLanguageChange);
    window.removeEventListener("storage", handleStorage);
  };
}

export function useLang() {
  const lang = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const changeLang = (nextLang: Lang) => {
    sessionLanguage = nextLang;
    try {
      localStorage.setItem(STORAGE_KEY, nextLang);
    } catch {
      // Keep the language for this session when browser storage is disabled.
    }

    document.documentElement.lang = nextLang === "tj" ? "tg" : nextLang;

    window.dispatchEvent(new Event(LANGUAGE_EVENT));
  };

  useEffect(() => {
    document.documentElement.lang = lang === "tj" ? "tg" : lang;
  }, [lang]);

  return { lang, changeLang };
}
