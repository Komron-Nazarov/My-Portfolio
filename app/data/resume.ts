import type { Lang } from "@/src/hooks/useLang";
import type { LocalContent } from "./site-content";
import { profile } from "./profile";

export const resumeBlocks = ["summary", "experience", "skills", "education", "projects", "languages", "photo"] as const;
export type ResumeBlock = typeof resumeBlocks[number];
export const resumeHeaderFields = ["name", "role", "location", "email", "linkedin", "github"] as const;
export const resumeContactFields = ["email", "linkedin", "github"] as const;
export const resumeEntryFields = ["title", "period", "organization", "detail"] as const;
export const resumeAlignments = ["left", "center", "right"] as const;
export type ResumeHeaderField = typeof resumeHeaderFields[number];
export type ResumeContactField = typeof resumeContactFields[number];
export type ResumeEntryField = typeof resumeEntryFields[number];
export type ResumeEntryBlock = "experience" | "education" | "projects";
export type ResumeListBlock = "skills" | "languages";
export const resumeScaleFields = [...resumeBlocks, ...resumeHeaderFields, "summaryText", ...resumeBlocks.map((block) => `heading-${block}` as const)] as const;
export type ResumeScaleField = typeof resumeScaleFields[number];
export type ResumeLineScales = (number | null)[];
export type ResumeEntry = Record<ResumeEntryField, string> & {
  order?: ResumeEntryField[];
  scales?: Partial<Record<ResumeEntryField | "entry", number>>;
  pointScales?: ResumeLineScales;
};
export type ResumeItem =
  | { kind: "block"; block: ResumeBlock }
  | { kind: "heading"; block: ResumeBlock }
  | { kind: "summaryText"; block: "summary" }
  | { kind: "header"; field: ResumeHeaderField }
  | { kind: "entry"; block: ResumeEntryBlock; index: number }
  | { kind: "field"; block: ResumeEntryBlock; index: number; field: ResumeEntryField }
  | { kind: "point"; block: ResumeEntryBlock; index: number; line: number }
  | { kind: "line"; block: ResumeListBlock; line: number };

export type Resume = {
  name: string;
  role: string;
  location: string;
  summary: string;
  experience: ResumeEntry[];
  education: ResumeEntry[];
  projects: ResumeEntry[];
  skills: string;
  languages: string;
  photo: string;
  order: ResumeBlock[];
  hidden: ResumeBlock[];
  headerOrder?: ResumeHeaderField[];
  contactOverrides?: Partial<Record<ResumeContactField, string>>;
  headings?: Partial<Record<ResumeBlock, string>>;
  photoAlign?: typeof resumeAlignments[number];
  photoWidth?: number;
  scales?: Partial<Record<ResumeScaleField, number>>;
  lineScales?: Partial<Record<ResumeListBlock, ResumeLineScales>>;
};

export const resumePhotoMaxLength = 100_000;
export const resumePhotoWidth = { min: 64, max: 180, initial: 88 };

export function clampResumePhotoWidth(value: number) {
  return Math.min(resumePhotoWidth.max, Math.max(resumePhotoWidth.min, Math.round(value)));
}
export function isResumePhotoUpload(value: string) {
  return value.length <= resumePhotoMaxLength && /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(value);
}

export function resumeContactValue(resume: Resume, contacts: Record<ResumeContactField, string>, field: ResumeContactField) {
  return resume.contactOverrides?.[field] ?? contacts[field].replace(/^mailto:/, "");
}

export const resumeLabels = {
  en: { summary: "Summary", experience: "Experience", skills: "Technical skills", education: "Education", projects: "Projects", languages: "Languages", photo: "Photo" },
  ru: { summary: "О себе", experience: "Опыт работы", skills: "Технические навыки", education: "Образование", projects: "Проекты", languages: "Языки", photo: "Фото" },
  tj: { summary: "Дар бораи ман", experience: "Таҷрибаи корӣ", skills: "Малакаҳои техникӣ", education: "Таҳсил", projects: "Лоиҳаҳо", languages: "Забонҳо", photo: "Акс" },
} satisfies Record<Lang, Record<ResumeBlock, string>>;

const defaults = {
  en: {
    role: "iOS Developer · FinTech",
    summary: "iOS developer at a financial company since June 2026. Swift, SwiftUI, UIKit and REST API integration.",
    fintech: "iOS interfaces: screens, user flows and the connection to server APIs.\nSwift, SwiftUI, UIKit.",
    systems: "Worked with the information systems and databases of the service: entered and processed data and supported its daily work.",
    management: "Faculty of Public Administration. Qualification after graduation: manager-economist.",
    space: "Front-end developer in a team. We came up with an educational quiz about meteorites based on NASA open data.",
    languages: "Tajik — Native\nRussian — Fluent\nEnglish — Intermediate (B1)",
  },
  ru: {
    role: "iOS-разработчик · Финтех",
    summary: "iOS-разработчик в финансовой компании с июня 2026. Swift, SwiftUI, UIKit и интеграция REST API.",
    fintech: "Интерфейсы для iOS: экраны, пользовательские сценарии и подключение к серверным API.\nSwift, SwiftUI, UIKit.",
    systems: "Работал с информационными системами и базами данных службы: вводил и обрабатывал данные, поддерживал ежедневные рабочие процессы.",
    management: "Факультет государственного управления. Квалификация после окончания: менеджер-экономист.",
    space: "Был фронтенд-разработчиком в команде: придумали учебную викторину о метеоритах на открытых данных NASA.",
    languages: "Таджикский — родной\nРусский — свободное владение\nАнглийский — средний (B1, Intermediate)",
  },
  tj: {
    role: "Таҳиягари iOS · Финтех",
    summary: "Таҳиягари iOS дар ширкати молиявӣ аз июни 2026. Swift, SwiftUI, UIKit ва пайвасткунии REST API.",
    fintech: "Интерфейсҳо барои iOS: экранҳо, сенарияҳои корбар ва пайвастшавӣ ба API-и сервер.\nSwift, SwiftUI, UIKit.",
    systems: "Бо системаҳои иттилоотӣ ва пойгоҳҳои додаҳои хадамот кор мекардам: додаҳоро ворид ва коркард мекардам, равандҳои ҳаррӯзаи кориро дастгирӣ мекардам.",
    management: "Факултети идоракунии давлатӣ. Тахассус пас аз хатм: менеҷер-иқтисодчӣ.",
    space: "Дар даста таҳиягари фронтенд будам: викторинаи омӯзишӣ дар бораи метеоритҳоро бо маълумоти кушодаи NASA пешниҳод кардем.",
    languages: "Тоҷикӣ — забони модарӣ\nРусӣ — озод\nАнглисӣ — миёна (B1, Intermediate)",
  },
};

export function resolveResume(content: LocalContent, lang: Lang, defaultSummary: string): Resume {
  if (content.resume) return content.resume;

  const copy = defaults[lang];
  const conciseDetails: Record<string, string> = { fintech: copy.fintech, systems: copy.systems, management: copy.management, "space-apps-2025": copy.space };
  const entry = ({ id, title, organization, period, detail }: LocalContent["entries"][number]): ResumeEntry => {
    const original = profile[lang].entries.find((item) => item.id === id);
    return {
      title,
      organization,
      period,
      detail: detail === original?.detail ? (conciseDetails[id] ?? detail) : detail,
    };
  };

  return {
    name: content.name,
    role: content.role === profile[lang].role ? copy.role : content.role,
    location: content.location,
    summary: content.cvSummary === defaultSummary ? copy.summary : content.cvSummary,
    experience: content.entries.filter(({ kind }) => kind === "experience").reverse().map(entry),
    education: content.entries.filter(({ kind }) => kind === "education").map(entry),
    projects: content.entries.filter(({ id, kind }) => id === "space-apps-2025" && kind === "practice").map(entry),
    skills: content.expertise.filter(({ tools }) => tools.length).map(({ title, tools }) => `${title}: ${tools.join(", ")}`).join("\n"),
    languages: copy.languages,
    photo: "",
    order: [...resumeBlocks],
    hidden: ["photo"],
  };
}
