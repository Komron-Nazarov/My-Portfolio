import type { Lang } from "@/src/hooks/useLang";
import { professionalStack, profile, socialLinks } from "./profile";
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
    tagline: "iOS · FinTech · Web · AI & Automation",
    heroIntro: "I build software and connect engineering decisions with product needs and business processes.",
    about: "My main work is iOS development in financial services. I also automate business workflows: I configured Redmine to handle internal requests and built a Telegram bot that helps staff register shipments and customers track them.\n\nI study public administration alongside software development. I'm interested in how responsibilities and handoffs are organized, and how software can make each step easier for the people doing the work.\n\nI have trained in Kyokushin karate, Muay Thai, K-1 kickboxing, judo, and grappling. I competed in regional and national events as well as international tournaments, including the Central Asian Open Championship in Kyokushin-kan karate. I hold the Candidate for Master of Sports rank in Kyokushin karate and have officiated in the discipline.",
    cvSummary: "Software developer with experience in iOS, financial technology, API integration and business process automation.",
    contactIntro: "Get in touch about iOS, FinTech and software projects.",
    expertise: [
      { title: "iOS development", label: "Professional focus", detail: "Build financial interfaces, transaction flows and API integrations.", tools: professionalStack },
      { title: "Web and backend", label: "Project experience", detail: "Connect web interfaces to server logic and data.", tools: ["TypeScript", "React", "Next.js", "Go", "Python", "PostgreSQL", "Docker"] },
      { title: "Automation and AI", label: "Applied practices", detail: "Create tools that make repeatable work easier to complete.", tools: ["Telegram bots", "Workflow integration", "AI-assisted development"] },
    ],
  },
  ru: {
    tagline: "iOS · Финтех · Веб · ИИ и автоматизация",
    heroIntro: "Создаю программное обеспечение и связываю инженерные решения с задачами продукта и рабочими процессами.",
    about: "Моя основная работа — разработка iOS-приложения для финансовых услуг. Есть и опыт автоматизации бизнес-процессов: настраивал Redmine для обработки внутренних заявок, а для логистики разработал Telegram-бота, который помогает сотрудникам регистрировать грузы, а клиентам — отслеживать отправления.\n\nПараллельно изучаю государственное управление. Мне интересно, как устроена работа команд: кто принимает решение, кому передаётся задача и где программное обеспечение может упростить этот процесс.\n\nЗанимался карате киокушинкай, муай-тай (тайским боксом), кикбоксингом по правилам К-1, дзюдо и грэпплингом. Выступал на региональных и республиканских соревнованиях, а также на международных турнирах, в том числе на Открытом чемпионате Центральной Азии по киокушин-кан карате. Имею разряд КМС по киокушинкай и опыт судейства в этой дисциплине.",
    cvSummary: "Разработчик ПО с опытом в iOS, финтехе, интеграции API и автоматизации бизнес-процессов.",
    contactIntro: "Свяжитесь со мной, чтобы обсудить iOS, финтех и разработку ПО.",
    expertise: [
      { title: "Разработка под iOS", label: "Профессиональный фокус", detail: "Разрабатываю финансовые интерфейсы и сценарии транзакций, интегрирую API.", tools: professionalStack },
      { title: "Веб и серверная часть", label: "Проектный опыт", detail: "Связываю веб-интерфейсы с серверной логикой и данными.", tools: ["TypeScript", "React", "Next.js", "Go", "Python", "PostgreSQL", "Docker"] },
      { title: "Автоматизация и ИИ", label: "Прикладные практики", detail: "Создаю инструменты, которые упрощают повторяющиеся операции.", tools: ["Боты Telegram", "Интеграция рабочих процессов", "Разработка с помощью ИИ"] },
    ],
  },
  tj: {
    tagline: "iOS · Финтех · Веб · Зеҳни сунъӣ ва автоматикунонӣ",
    heroIntro: "Нармафзор месозам ва қарорҳои муҳандисиро ба ниёзҳои маҳсулот ва равандҳои корӣ мепайвандам.",
    about: "Самти асосии корам таҳияи барномаи iOS барои хизматрасониҳои молиявӣ аст. Дар автоматикунонии равандҳои корӣ ҳам таҷриба дорам: Redmine-ро барои коркарди дархостҳои дохилӣ танзим кардам ва боти Telegram сохтам, ки ба кормандон дар сабти бор ва ба муштариён дар пайгирии он кумак мекунад.\n\nҲамзамон идоракунии давлатиро меомӯзам. Ба ман ҷолиб аст, ки дар гурӯҳ кӣ қарор қабул мекунад, вазифа ба кӣ супорида мешавад ва нармафзор чӣ гуна ин равандро осон мекунад.\n\nБо каратэи киокушинкай, муай-тай (бокси таиландӣ), кикбоксинг аз рӯйи қоидаҳои К-1, дзюдо ва грэпплинг машғул шудаам. Дар мусобиқаҳои минтақавӣ, ҷумҳуриявӣ ва байналмилалӣ, аз ҷумла дар Чемпионати кушоди Осиёи Марказӣ оид ба каратэи киокушин-кан, иштирок кардаам. Номзад ба устоди варзиш дар каратэи киокушинкай ҳастам ва таҷрибаи доварӣ дар ин риштаро дорам.",
    cvSummary: "Таҳиягари нармафзор бо таҷрибаи iOS, финтех, ҳамгироии API ва автоматикунонии равандҳои корӣ.",
    contactIntro: "Барои суҳбат дар бораи iOS, финтех ва таҳияи нармафзор бо ман дар тамос шавед.",
    expertise: [
      { title: "Таҳияи барнома барои iOS", label: "Самти асосии кор", detail: "Интерфейсҳои молиявӣ ва ҷараёни амалиётро таҳия мекунам ва API-ро пайваст мекунам.", tools: professionalStack },
      { title: "Веб ва қисми серверӣ", label: "Таҷрибаи лоиҳавӣ", detail: "Интерфейси вебро ба мантиқи сервер ва додаҳо мепайвандам.", tools: ["TypeScript", "React", "Next.js", "Go", "Python", "PostgreSQL", "Docker"] },
      { title: "Автоматикунонӣ ва зеҳни сунъӣ", label: "Усулҳои амалӣ", detail: "Барои осон кардани корҳои такрорӣ абзор месозам.", tools: ["Ботҳои Telegram", "Пайвастани равандҳои корӣ", "Таҳия бо ёрии зеҳни сунъӣ"] },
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
  portrait: "/images/KN777.webp",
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
  const portrait = str(data.portrait, "portrait URL", 2048);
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
