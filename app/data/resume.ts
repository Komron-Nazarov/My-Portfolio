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
  en: { summary: "Summary", experience: "Experience", skills: "Technical skills", education: "Education", projects: "Selected projects", languages: "Languages", photo: "Photo" },
  ru: { summary: "О себе", experience: "Опыт работы", skills: "Технические навыки", education: "Образование", projects: "Избранные проекты", languages: "Языки", photo: "Фото" },
  tj: { summary: "Дар бораи ман", experience: "Таҷрибаи корӣ", skills: "Малакаҳои техникӣ", education: "Таҳсил", projects: "Лоиҳаҳои интихобӣ", languages: "Забонҳо", photo: "Акс" },
} satisfies Record<Lang, Record<ResumeBlock, string>>;

const defaults = {
  en: {
    role: "Software Developer | iOS & FinTech",
    summary: "Software developer focused on iOS in financial services. I build transaction flows, integrate REST APIs and have published a banking app on the App Store.",
    fintech: "Published a banking app on the App Store.\nBuild financial interfaces and transaction flows with Swift, SwiftUI and UIKit. Integrate REST APIs and collaborate with backend developers on authentication and session management.\nConfigured and administered Redmine for internal requests before focusing on iOS.",
    systems: "Worked with the agency’s information systems and databases, entered and processed data, and supported daily operations.",
    management: "Faculty and major: Public Administration. Expected qualification: Manager-Economist.",
    space: "Collaborated on an educational meteorite quiz that uses NASA’s open data for the Meteor Madness challenge.",
    languages: "Tajik — Native\nRussian — Fluent\nEnglish — Intermediate (B1)",
  },
  ru: {
    role: "Разработчик ПО | iOS и финтех",
    summary: "Разработчик ПО с фокусом на iOS в финансовых сервисах. Разрабатываю сценарии транзакций, интегрирую REST API. Опубликовал банковское приложение в App Store.",
    fintech: "Опубликовал банковское приложение в App Store.\nРазрабатываю финансовые интерфейсы и сценарии транзакций на Swift, SwiftUI и UIKit. Интегрирую REST API и работаю с серверной командой над входом и сессиями.\nДо перехода на iOS настраивал и администрировал Redmine для внутренних заявок.",
    systems: "Работал с информационными системами и базами данных службы, вводил и обрабатывал данные, поддерживал ежедневные рабочие процессы.",
    management: "Факультет и специальность «Государственное управление». Ожидаемая квалификация — менеджер-экономист.",
    space: "В команде работал над образовательной викториной о метеоритах на открытых данных NASA для задачи Meteor Madness.",
    languages: "Таджикский — родной\nРусский — свободное владение\nАнглийский — средний (B1, Intermediate)",
  },
  tj: {
    role: "Таҳиягари нармафзор | iOS ва финтех",
    summary: "Таҳиягари нармафзор бо тамаркуз ба iOS дар соҳаи хизматрасониҳои молиявӣ. Равандҳои амалиёти молиявиро таҳия мекунам, REST API-ро ҳамгиро мекунам ва барномаи бонкиро дар App Store нашр кардам.",
    fintech: "Барномаи бонкиро дар App Store нашр кардам.\nИнтерфейсҳои молиявӣ ва равандҳои амалиётро бо Swift, SwiftUI ва UIKit таҳия мекунам. REST API-ро ҳамгиро мекунам ва бо гурӯҳи серверӣ дар масъалаҳои воридшавӣ ва ҷаласаҳои корбар ҳамкорӣ мекунам.\nПеш аз гузаштан ба таҳияи iOS, Redmine-ро барои дархостҳои дохилӣ танзим ва идора кардам.",
    systems: "Бо системаҳои иттилоотӣ ва пойгоҳҳои додаҳои хадамот кор кардам, додаҳоро ворид ва коркард кардам ва равандҳои ҳаррӯзаи кориро дастгирӣ намудам.",
    management: "Факултет ва ихтисос — идоракунии давлатӣ. Тахассуси пешбинишуда — менеҷер-иқтисодчӣ.",
    space: "Дар ҳайати даста рӯйи викторинаи омӯзишӣ оид ба метеоритҳо бо додаҳои кушодаи NASA барои масъалаи Meteor Madness кор кардам.",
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
      organization: lang === "en" && id === "fintech" && organization === original?.organization
        ? "CJSC MCDO Innovation Capital"
        : organization,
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
