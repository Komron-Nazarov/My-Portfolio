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
    heroIntro: "I build iOS apps and interfaces for financial services, from screens and flows to the connection with the server.",
    about: "My main work is iOS development in financial services. I build screens and flows and connect them to the backend. On my own I made three iPhone apps: KNFinance shows how a mobile bank works, TezRoute helps run a delivery day, and Bino shows construction and a flat in 3D. I also write servers in Go and Python and build web interfaces.\n\nI am also studying at the Academy of Public Administration under the President of the Republic of Tajikistan to become a manager-economist. I am interested in how teams work: who makes the decision, who gets the task next, and where software can make it easier. Before development I spent a year in a state service working with information systems and databases.\n\nI have trained in Kyokushin karate, Muay Thai, K-1 kickboxing, judo, and grappling. I competed in regional and national events as well as international tournaments, including the Central Asian Open Championship in Kyokushin-kan karate. I hold the Candidate for Master of Sports rank in Kyokushin karate and have officiated in the discipline.",
    cvSummary: "iOS developer in financial services with experience in Swift, SwiftUI, UIKit and REST API integration.",
    contactIntro: "Get in touch about iOS development and FinTech.",
    expertise: [
      { title: "iOS apps", label: "Main focus", detail: "I build native apps with SwiftUI and UIKit, from the first screen and animations to the App Store release.", tools: ["Swift", "SwiftUI", "UIKit", "App Store"] },
      { title: "FinTech and security", label: "Main focus", detail: "I build flows for financial services and connect them to an API. In my KNFinance demo I made Face ID sign-in and protected data storage.", tools: ["REST API", "Face ID", "Keychain", "CryptoKit"] },
      { title: "Web and backend", label: "Also work with", detail: "I write servers in Go and Python, design databases and build web interfaces. It helps me see the whole product.", tools: ["Go", "Python", "PostgreSQL", "TypeScript", "React", "Next.js", "Docker"] },
    ],
  },
  ru: {
    tagline: "Swift · SwiftUI · UIKit · REST API",
    heroIntro: "Создаю iOS-приложения и интерфейсы для финансовых сервисов: от экранов и сценариев до связи с сервером.",
    about: "Моя основная работа: iOS-разработка в сфере финансовых услуг. Делаю экраны и сценарии и подключаю их к серверу. Сам сделал три приложения для iPhone: KNFinance показывает, как работает мобильный банк, TezRoute помогает провести день доставки, Bino показывает стройку и квартиру в 3D. Ещё пишу серверы на Go и Python и собираю веб-интерфейсы.\n\nПараллельно учусь в Академии государственного управления при Президенте Республики Таджикистан на менеджера-экономиста. Мне интересно, как устроена работа команд: кто принимает решение, кому передаётся задача и где программа может всё упростить. До разработки год работал в государственной службе с информационными системами и базами данных.\n\nЗанимался карате киокушинкай, муай-тай (тайским боксом), кикбоксингом по правилам К-1, дзюдо и грэпплингом. Выступал на региональных и республиканских соревнованиях, а также на международных турнирах, в том числе на Открытом чемпионате Центральной Азии по киокушин-кан карате. Имею разряд КМС по киокушинкай и опыт судейства в этой дисциплине.",
    cvSummary: "iOS-разработчик в сфере финансовых услуг. Опыт со Swift, SwiftUI, UIKit и интеграцией REST API.",
    contactIntro: "Свяжитесь со мной, чтобы обсудить iOS-разработку и финтех.",
    expertise: [
      { title: "iOS-приложения", label: "Основное", detail: "Создаю нативные приложения на SwiftUI и UIKit: от первого экрана и анимаций до выпуска в App Store.", tools: ["Swift", "SwiftUI", "UIKit", "App Store"] },
      { title: "Финтех и безопасность", label: "Основное", detail: "Разрабатываю сценарии для финансовых сервисов, подключаю API. В своём демо KNFinance сделал вход по Face ID и защищённое хранение данных.", tools: ["REST API", "Face ID", "Keychain", "CryptoKit"] },
      { title: "Веб и серверная часть", label: "Дополнительно", detail: "Пишу серверы на Go и Python, проектирую базы данных и собираю веб-интерфейсы. Это помогает видеть продукт целиком.", tools: ["Go", "Python", "PostgreSQL", "TypeScript", "React", "Next.js", "Docker"] },
    ],
  },
  tj: {
    tagline: "Swift · SwiftUI · UIKit · REST API",
    heroIntro: "Барои хидматҳои молиявӣ барномаҳо ва интерфейсҳои iOS месозам: аз экранҳо ва сенарияҳо то пайвастшавӣ ба сервер.",
    about: "Кори асосии ман таҳияи iOS дар соҳаи хизматрасониҳои молиявӣ аст. Экранҳо ва сенарияҳоро месозам ва ба сервер мепайвандам. Худам се барнома барои iPhone сохтам: KNFinance кори бонки мобилиро нишон медиҳад, TezRoute барои гузаронидани рӯзи таҳвил кӯмак мекунад, Bino сохтмон ва хонаро дар 3D нишон медиҳад. Инчунин бо Go ва Python сервер менависам.\n\nҲамзамон дар Академияи идоракунии давлатии назди Президенти Ҷумҳурии Тоҷикистон аз рӯйи тахассуси менеҷер-иқтисодчӣ таҳсил мекунам. Ба ман ҷолиб аст, ки дар гурӯҳ кӣ қарор қабул мекунад, вазифа ба кӣ мегузарад ва барнома чиро осон карда метавонад. Пеш аз ин як сол дар хадамоти давлатӣ бо системаҳои иттилоотӣ ва пойгоҳҳои додаҳо кор кардам.\n\nБо каратэи киокушинкай, муай-тай (бокси таиландӣ), кикбоксинг аз рӯйи қоидаҳои К-1, дзюдо ва грэпплинг машғул шудаам. Дар мусобиқаҳои минтақавӣ, ҷумҳуриявӣ ва байналмилалӣ, аз ҷумла дар Чемпионати кушоди Осиёи Марказӣ оид ба каратэи киокушин-кан, иштирок кардаам. Номзад ба устоди варзиш дар каратэи киокушинкай ҳастам ва таҷрибаи доварӣ дар ин риштаро дорам.",
    cvSummary: "Таҳиягари iOS дар соҳаи хизматрасониҳои молиявӣ. Таҷриба бо Swift, SwiftUI, UIKit ва ҳамгироии REST API.",
    contactIntro: "Барои суҳбат дар бораи таҳияи iOS ва финтех бо ман дар тамос шавед.",
    expertise: [
      { title: "Барномаҳои iOS", label: "Асосӣ", detail: "Бо SwiftUI ва UIKit барномаҳои нативӣ месозам: аз экрани аввал ва аниматсия то нашр дар App Store.", tools: ["Swift", "SwiftUI", "UIKit", "App Store"] },
      { title: "Финтех ва амният", label: "Асосӣ", detail: "Барои хидматҳои молиявӣ сенарияҳо месозам ва API-ро мепайвандам. Дар намоиши худам KNFinance воридшавӣ бо Face ID ва нигоҳдории ҳифзшудаи маълумотро сохтам.", tools: ["REST API", "Face ID", "Keychain", "CryptoKit"] },
      { title: "Веб ва қисми серверӣ", label: "Иловатан", detail: "Бо Go ва Python сервер менависам, пойгоҳи додаҳоро тарҳрезӣ мекунам ва интерфейсҳои веб месозам. Ин барои дидани тамоми маҳсулот кӯмак мекунад.", tools: ["Go", "Python", "PostgreSQL", "TypeScript", "React", "Next.js", "Docker"] },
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
      return { id: str(entry.id, "milestone ID", 80), kind, period: str(entry.period, "period", 80), title: str(entry.title, "milestone title", 180), organization: str(entry.organization, "organization", 220, false), detail: str(entry.detail, "milestone description", 2400) };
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
