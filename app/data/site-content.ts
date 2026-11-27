import type { Lang } from "@/src/hooks/useLang";
import { professionalStack, profile, socialLinks } from "./profile";

export const contentLanguages = ["en", "ru", "tj"] as const;
export const milestoneKinds = ["experience", "education", "practice"] as const;
export type MilestoneKind = typeof milestoneKinds[number];
export type EditableMilestone = { id: string; kind: MilestoneKind; period: string; title: string; organization: string; detail: string };
export type Expertise = { title: string; label: string; detail: string; tools: string[] };
export type LocalContent = {
  name: string; role: string; location: string; tagline: string; heroIntro: string;
  about: string; summary: string; cvSummary: string; contactIntro: string;
  entries: EditableMilestone[]; expertise: Expertise[];
};
export type SiteContent = { portrait: string; contacts: typeof socialLinks; locales: Record<Lang, LocalContent> };

const writing = {
  en: {
    tagline: "iOS · FinTech · Web · AI & Automation",
    heroIntro: "I build software and connect engineering decisions with product needs and business processes.",
    about: "Studying public administration helps me understand how teams use the software I build. I want complex operations to be easier to follow through clear interfaces and reliable workflows.\n\nI have trained in several martial arts, including Kyokushin karate and K-1 kickboxing. I competed at regional, national, and international levels, including at the Central Asian Open Championship in Kyokushin-kan karate. I hold the Candidate for Master of Sports rank in Kyokushin karate and have experience officiating Kyokushin tournaments.",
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
    about: "Изучаю государственное управление, чтобы лучше понимать, как команды используют программное обеспечение. Мне интересно упрощать сложные операции с помощью понятных интерфейсов и надёжных рабочих процессов.\n\nЗанимался разными единоборствами, в том числе карате киокушинкай и кикбоксингом по правилам К-1. Выступал на региональных, республиканских и международных соревнованиях, включая Открытый чемпионат Центральной Азии по киокушин-кан карате. Имею разряд кандидата в мастера спорта по киокушинкай и опыт судейства на соревнованиях по этой дисциплине.",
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
    about: "Идоракунии давлатиро меомӯзам, то беҳтар фаҳмам, ки гурӯҳҳо нармафзорро чӣ гуна истифода мекунанд. Ба содда кардани амалиёти мураккаб тавассути интерфейсҳои фаҳмо ва равандҳои боэътимод таваҷҷуҳ дорам.\n\nБо чанд навъи муҳориба, аз ҷумла каратэи киокушинкай ва кикбоксинг аз рӯйи қоидаҳои К-1, машғул шудаам. Дар мусобиқаҳои минтақавӣ, ҷумҳуриявӣ ва байналмилалӣ, аз ҷумла дар Чемпионати кушоди Осиёи Марказӣ оид ба каратэи киокушин-кан, иштирок кардаам. Номзад ба устоди варзиш дар каратэи киокушинкай ҳастам ва таҷрибаи доварӣ дар мусобиқаҳои ин риштаро дорам.",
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
    };
  }
  return {
    portrait,
    contacts: { email, github: link("github"), linkedin: link("linkedin"), telegram: link("telegram"), instagram: link("instagram") },
    locales: { en: locale("en"), ru: locale("ru"), tj: locale("tj") },
  };
}
