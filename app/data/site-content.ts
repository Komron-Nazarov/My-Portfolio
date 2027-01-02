import type { Lang } from "@/src/hooks/useLang";
import { profile, socialLinks } from "./profile";
import {
  isResumePhotoUpload, resolveResume, resumeAlignments, resumeBlocks, resumeContactFields, resumeEntryFields,
  resumeHeaderFields, resumePhotoMaxLength, resumePhotoWidth, resumeScaleFields, type Resume, type ResumeEntry,
} from "./resume";
import { keepResumeLineScales, resumeTextSize } from "./resume-size";

export const contentLanguages = ["en", "ru", "tj"] as const;
export const milestoneKinds = ["experience", "education", "practice"] as const;
export type MilestoneKind = typeof milestoneKinds[number];
export type EditableMilestone = { id: string; kind: MilestoneKind; period: string; title: string; organization: string; detail: string };
export type Expertise = { title: string; label: string; detail: string; tools: string[] };
export type LocalContent = {
  name: string; role: string; location: string; tagline: string; heroIntro: string;
  about: string; summary: string; cvSummary: string; contactIntro: string;
  entries: EditableMilestone[]; expertise: Expertise[]; resume?: Resume;
};
export type SiteContent = { portrait: string; contacts: typeof socialLinks; locales: Record<Lang, LocalContent> };

const writing = {
  en: {
    tagline: "Swift · SwiftUI · UIKit · REST API",
    heroIntro: "I design and build iPhone apps, from the first idea to the last detail.",
    about: "I am an iOS developer from Dushanbe. In IT since 2023: I started with courses and small projects, and now I work at a financial company. In my own projects I try what my work tasks do not have: offline maps, 3D, my own architecture. For some of them I also wrote the server side.\n\nAlongside work I study at the Academy of Public Administration under the President of the Republic of Tajikistan, at the Faculty of Public Administration. After graduation I will be a qualified manager-economist. I am interested in how organisations work: who makes the decision, how a task moves from one person to another, and where software can make it simpler.\n\nI have trained in Kyokushin karate, Muay Thai, K-1 kickboxing, judo, and grappling. I competed in regional and national events as well as international tournaments, including the Central Asian Open Championship in Kyokushin-kan karate. I hold the Candidate for Master of Sports rank in Kyokushin karate and have officiated in the discipline.",
    cvSummary: "iOS developer at a financial company since June 2026. Swift, SwiftUI, UIKit and REST API integration.",
    contactIntro: "Write to me about work, projects or if you want to talk about iOS.",
    expertise: [
      { title: "iOS apps", label: "Main focus", detail: "Native apps with SwiftUI and UIKit.", tools: ["Swift", "SwiftUI", "UIKit", "SwiftData", "RealityKit", "async/await", "Swift Testing"] },
      { title: "FinTech and security", label: "Main focus", detail: "I build flows for financial services and connect them to an API. In my KNFinance demo I made Face ID sign-in and protected data storage.", tools: ["REST API", "Face ID", "Keychain", "CryptoKit"] },
      { title: "Also", label: "Also work with", detail: "I write servers in Go and Python, design databases and build web interfaces. It helps me see the whole product.", tools: ["Go and PostgreSQL (server)", "Python (Telegram bot)", "TypeScript and Next.js (web)", "AI tools in development"] },
    ],
  },
  ru: {
    tagline: "Swift · SwiftUI · UIKit · REST API",
    heroIntro: "Проектирую и разрабатываю приложения для iPhone: от первой идеи до последней детали.",
    about: "Я iOS-разработчик из Душанбе. В IT с 2023 года: начинал с курсов и маленьких проектов, а сейчас работаю в финансовой компании. На своих проектах пробую то, чего нет в рабочих задачах: офлайн-карты, 3D, свою архитектуру. Для некоторых из них сам писал и серверную часть.\n\nВместе с работой учусь в Академии государственного управления при Президенте Республики Таджикистан, на факультете государственного управления. После окончания получу квалификацию «менеджер-экономист». Мне интересно, как устроена работа организаций: кто принимает решение, как задача переходит от одного человека к другому и где программа может всё упростить.\n\nЗанимался карате киокушинкай, муай-тай (тайским боксом), кикбоксингом по правилам К-1, дзюдо и грэпплингом. Выступал на региональных и республиканских соревнованиях, а также на международных турнирах, в том числе на Открытом чемпионате Центральной Азии по киокушин-кан карате. Имею разряд КМС по киокушинкай и опыт судейства в этой дисциплине.",
    cvSummary: "iOS-разработчик в финансовой компании с июня 2026. Swift, SwiftUI, UIKit и интеграция REST API.",
    contactIntro: "Пишите по работе, проектам или если хотите обсудить iOS.",
    expertise: [
      { title: "iOS-приложения", label: "Основное", detail: "Нативные приложения на SwiftUI и UIKit.", tools: ["Swift", "SwiftUI", "UIKit", "SwiftData", "RealityKit", "async/await", "Swift Testing"] },
      { title: "Финтех и безопасность", label: "Основное", detail: "Разрабатываю сценарии для финансовых сервисов, подключаю API. В своём демо KNFinance сделал вход по Face ID и защищённое хранение данных.", tools: ["REST API", "Face ID", "Keychain", "CryptoKit"] },
      { title: "Дополнительно", label: "Дополнительно", detail: "Пишу серверы на Go и Python, проектирую базы данных и собираю веб-интерфейсы. Это помогает видеть продукт целиком.", tools: ["Go и PostgreSQL (сервер)", "Python (Telegram-бот)", "TypeScript и Next.js (веб)", "ИИ-инструменты в разработке"] },
    ],
  },
  tj: {
    tagline: "Swift · SwiftUI · UIKit · REST API",
    heroIntro: "Барномаҳоро барои iPhone тарҳрезӣ ва таҳия мекунам: аз ғояи аввал то ҷузъи охирин.",
    about: "Ман таҳиягари iOS аз Душанбе ҳастам. Аз соли 2023 дар IT: аз курсҳо ва лоиҳаҳои хурд сар кардам, ва ҳоло дар ширкати молиявӣ кор мекунам. Дар лоиҳаҳои худам он чизеро месанҷам, ки дар вазифаҳои корӣ нест: харитаҳои офлайн, 3D, меъмории худам. Барои баъзеи онҳо қисми серверро ҳам худам навиштаам.\n\nДар баробари кор дар Академияи идоракунии давлатии назди Президенти Ҷумҳурии Тоҷикистон, дар факултети идоракунии давлатӣ таҳсил мекунам. Пас аз хатм тахассуси «менеҷер-иқтисодчӣ»-ро мегирам. Ба ман ҷолиб аст, ки кори ташкилотҳо чӣ гуна сохта шудааст: кӣ қарор қабул мекунад, вазифа аз як кас ба дигаре чӣ гуна мегузарад ва барнома чиро осон карда метавонад.\n\nБо каратэи киокушинкай, муай-тай (бокси таиландӣ), кикбоксинг аз рӯйи қоидаҳои К-1, дзюдо ва грэпплинг машғул шудаам. Дар мусобиқаҳои минтақавӣ, ҷумҳуриявӣ ва байналмилалӣ, аз ҷумла дар Чемпионати кушоди Осиёи Марказӣ оид ба каратэи киокушин-кан, иштирок кардаам. Номзад ба устоди варзиш дар каратэи киокушинкай ҳастам ва таҷрибаи доварӣ дар ин риштаро дорам.",
    cvSummary: "Таҳиягари iOS дар ширкати молиявӣ аз июни 2026. Swift, SwiftUI, UIKit ва пайвасткунии REST API.",
    contactIntro: "Дар бораи кор, лоиҳаҳо ё агар хоҳед iOS-ро муҳокима кунед, ба ман нависед.",
    expertise: [
      { title: "Барномаҳои iOS", label: "Асосӣ", detail: "Барномаҳои нативӣ бо SwiftUI ва UIKit.", tools: ["Swift", "SwiftUI", "UIKit", "SwiftData", "RealityKit", "async/await", "Swift Testing"] },
      { title: "Финтех ва амният", label: "Асосӣ", detail: "Барои хидматҳои молиявӣ сенарияҳо месозам ва API-ро мепайвандам. Дар намоиши худам KNFinance воридшавӣ бо Face ID ва нигоҳдории ҳифзшудаи маълумотро сохтам.", tools: ["REST API", "Face ID", "Keychain", "CryptoKit"] },
      { title: "Иловатан", label: "Иловатан", detail: "Бо Go ва Python сервер менависам, пойгоҳи додаҳоро тарҳрезӣ мекунам ва интерфейсҳои веб месозам. Ин барои дидани тамоми маҳсулот кӯмак мекунад.", tools: ["Go ва PostgreSQL (сервер)", "Python (боти Telegram)", "TypeScript ва Next.js (веб)", "абзорҳои зеҳни сунъӣ дар таҳия"] },
    ],
  },
};

function initialLocale(lang: Lang): LocalContent {
  const { name, role, location, summary, entries } = profile[lang];
  return {
    name, role, location, summary, ...writing[lang],
    entries: entries.map((entry) => ({
      ...entry,
      kind: entry.id === "management" ? "education" : ["systems", "fintech"].includes(entry.id) ? "experience" : "practice",
      organization: entry.organization ?? "",
    })),
  };
}

export const defaultSiteContent: SiteContent = {
  portrait: "/images/komron-nazarov.webp",
  contacts: socialLinks,
  locales: { en: initialLocale("en"), ru: initialLocale("ru"), tj: initialLocale("tj") },
};

export function getResume(content: LocalContent, lang: Lang) {
  return resolveResume(content, lang, writing[lang].cvSummary);
}

export function isSafeImage(value: string) {
  return /^\/(?![/\\])[^\\\s]+$/.test(value) || isHttps(value);
}

export function isHttps(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch { return false; }
}

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Expected an object.");
  return value as Record<string, unknown>;
}

function str(value: unknown, field: string, max: number, required = true) {
  if (typeof value !== "string" || value.length > max || (required && !value.trim())) throw new Error(`Check ${field}.`);
  return value.trim();
}

function list(value: unknown, max: number) {
  if (!Array.isArray(value) || value.length > max) throw new Error(`Expected a list with at most ${max} items.`);
  return value;
}

function parseResume(input: unknown): Resume {
  const data = object(input);
  const photo = str(data.photo, "CV photo", resumePhotoMaxLength, false);
  if (photo && !(photo.length <= 2048 && isSafeImage(photo)) && !isResumePhotoUpload(photo)) {
    throw new Error("Choose a photo file, local image path or HTTPS URL.");
  }

  function keys<T extends string>(value: unknown, allowed: readonly T[]): T[] {
    return [...new Set(list(value, allowed.length).map((item) => {
      const key = allowed.find((id) => id === item);
      if (!key) throw new Error("Unknown CV element.");
      return key;
    }))];
  }

  function order<T extends string>(value: unknown, allowed: readonly T[]): T[] {
    const ordered = keys(value, allowed);
    return [...ordered, ...allowed.filter((item) => !ordered.includes(item))];
  }

  function overrides<T extends string, V>(value: unknown, allowed: readonly T[], parse: (value: unknown, key: T) => V) {
    const source = object(value);
    const result: Partial<Record<T, V>> = {};
    for (const key of allowed) {
      if (Object.hasOwn(source, key)) result[key] = parse(source[key], key);
    }
    return result;
  }

  function scale(value: unknown) {
    if (typeof value !== "number" || !Number.isInteger(value) || value < resumeTextSize.min || value > resumeTextSize.max) {
      throw new Error("Choose a CV element size between 60% and 200%.");
    }
    return value;
  }

  function lineScales(value: unknown, before: string, after: string) {
    const sizes = list(value, before.split("\n").length).map((size) => size === null ? null : scale(size));
    return keepResumeLineScales(before, after, sizes) ?? [];
  }

  function entries(value: unknown): ResumeEntry[] {
    return list(value, 60).map((item) => {
      const entry = object(item);
      const detail = str(entry.detail, "CV entry details", 2400, false);
      return {
        title: str(entry.title, "CV entry title", 180),
        organization: str(entry.organization, "CV organization", 220, false),
        period: str(entry.period, "CV period", 80, false),
        detail,
        ...(entry.order !== undefined && { order: order(entry.order, resumeEntryFields) }),
        ...(entry.scales !== undefined && { scales: overrides(entry.scales, ["entry", ...resumeEntryFields] as const, scale) }),
        ...(entry.pointScales !== undefined && { pointScales: lineScales(entry.pointScales, String(entry.detail), detail) }),
      };
    });
  }

  const photoAlign = resumeAlignments.find((value) => value === data.photoAlign);
  if (data.photoAlign !== undefined && !photoAlign) throw new Error("Choose a CV photo alignment.");
  const photoWidth = data.photoWidth;
  if (photoWidth !== undefined && (typeof photoWidth !== "number" || !Number.isInteger(photoWidth) || photoWidth < resumePhotoWidth.min || photoWidth > resumePhotoWidth.max)) {
    throw new Error("Choose a CV photo width between 64 and 180 pixels.");
  }
  const skills = str(data.skills, "CV skills", 100000, false);
  const languages = str(data.languages, "CV languages", 1600, false);
  const lines = { skills, languages };
  return {
    name: str(data.name, "CV name", 100),
    role: str(data.role, "CV title", 120),
    location: str(data.location, "CV location", 120, false),
    summary: str(data.summary, "CV summary", 2400, false),
    experience: entries(data.experience),
    education: entries(data.education),
    projects: entries(data.projects),
    skills,
    languages,
    photo,
    order: order(data.order, resumeBlocks),
    hidden: keys(data.hidden, resumeBlocks),
    ...(data.headerOrder !== undefined && { headerOrder: order(data.headerOrder, resumeHeaderFields) }),
    ...(data.headings !== undefined && { headings: overrides(data.headings, resumeBlocks, (value) => str(value, "CV heading", 120, false)) }),
    ...(data.contactOverrides !== undefined && { contactOverrides: overrides(data.contactOverrides, resumeContactFields, (value, key) => {
      const contact = str(value, `CV ${key}`, key === "email" ? 254 : 2048, false);
      if (contact && (key === "email" ? !/^[^@\s]+@[^@\s]+\.[^@\s?]+$/.test(contact) : !isHttps(contact))) {
        throw new Error(key === "email" ? "Enter a valid email address." : "Use HTTPS for CV links.");
      }
      return contact;
    }) }),
    ...(photoAlign && { photoAlign }),
    ...(typeof photoWidth === "number" && { photoWidth }),
    ...(data.scales !== undefined && { scales: overrides(data.scales, resumeScaleFields, scale) }),
    ...(data.lineScales !== undefined && { lineScales: overrides(data.lineScales, ["skills", "languages"] as const,
      (value, key) => lineScales(value, String(data[key]), lines[key])) }),
  };
}

export function parseSiteContent(input: unknown): SiteContent {
  const data = object(input);
  // A new photo gets a new file name, or browsers keep showing the old one. Saved content may still hold the old name.
  const saved = str(data.portrait, "portrait URL", 2048);
  const portrait = saved === "/images/KN777.webp" ? defaultSiteContent.portrait : saved;
  if (!isSafeImage(portrait)) throw new Error("Portrait must use a local path or HTTPS URL.");
  const links = object(data.contacts);
  const email = str(links.email, "email", 254);
  if (!/^mailto:[^@\s]+@[^@\s]+\.[^@\s?]+$/i.test(email)) throw new Error("Enter a valid email address.");
  function link(key: string) {
    const value = str(links[key], key, 2048, false);
    if (value && !isHttps(value)) throw new Error(`Use HTTPS for ${key}.`);
    return value;
  }
  const translations = object(data.locales);
  function locale(lang: Lang): LocalContent {
    const row = object(translations[lang]);
    const text = (key: string, max = 2400) => str(row[key], `${lang.toUpperCase()} ${key}`, max);
    const entries = list(row.entries, 60).map((item): EditableMilestone => {
      const entry = object(item);
      const kind = milestoneKinds.find((option) => option === entry.kind);
      if (!kind) throw new Error("Choose a milestone type.");
      return { id: str(entry.id, "milestone ID", 80), kind, period: str(entry.period, "period", 80), title: str(entry.title, "milestone title", 180), organization: str(entry.organization, "organization", 220, false), detail: str(entry.detail, "milestone description", 2400, false) };
    });
    if (new Set(entries.map(({ id }) => id)).size !== entries.length) throw new Error("Milestone IDs must be unique.");
    const expertise = list(row.expertise, 30).map((item): Expertise => {
      const itemData = object(item);
      return { title: str(itemData.title, "specialization title", 160), label: str(itemData.label, "specialization label", 100, false), detail: str(itemData.detail, "specialization description", 1200), tools: [...new Set(list(itemData.tools, 36).map((tool) => str(tool, "tool", 80)))] };
    });
    return {
      name: text("name", 100), role: text("role", 120), location: text("location", 120), tagline: text("tagline", 250),
      heroIntro: text("heroIntro"), about: text("about"), summary: text("summary"), cvSummary: text("cvSummary"),
      contactIntro: text("contactIntro"), entries, expertise,
      ...(row.resume !== undefined && { resume: parseResume(row.resume) }),
    };
  }
  return {
    portrait,
    contacts: { email, github: link("github"), linkedin: link("linkedin"), telegram: link("telegram"), instagram: link("instagram") },
    locales: { en: locale("en"), ru: locale("ru"), tj: locale("tj") },
  };
}
