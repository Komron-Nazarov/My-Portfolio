import { categories } from "@/app/data/project-explorer";
import type { ProjectEditorial } from "@/app/data/project-editorial";
import { isHttps, isSafeImage } from "@/app/data/site-content";
import type { Lang } from "@/src/hooks/useLang";
import type { CaseStudy, Project, ProjectStatus } from "@/app/types/project";

// What the project editor changes. Checked by the server on save and once more when a page reads it.
export type ProjectForm = {
  slug: string; title: string; image: string; screen: string; stack: string[]; github: string; demo: string;
  featured: boolean; editorial: ProjectEditorial;
};

export const projectStatuses = ["public-source", "private", "personal", "personal-dev"] as const satisfies readonly ProjectStatus[];
export const caseFields = ["problem", "contribution", "implementation", "decision", "privacy", "state", "next"] as const;
const blankCase: CaseStudy = { problem: "", contribution: "", implementation: "", decision: "", privacy: "", state: "", next: "", architecture: [] };

export function projectForm(project?: Project): ProjectForm {
  const empty = { en: blankCase, ru: blankCase, tj: blankCase };
  return {
    slug: project?.slug ?? "", title: project?.title ?? "", image: project?.image ?? "", screen: project?.screen ?? "",
    stack: project?.stack ?? [], github: project?.github ?? "", demo: project?.demo ?? "", featured: project?.featured ?? false,
    editorial: {
      kind: project?.kind ?? "", year: project?.year ?? "", categories: project?.categories ?? [], status: project?.status,
      descriptions: { en: project?.description ?? "", ru: project?.ruDescription ?? "", tj: project?.tjDescription ?? "" },
      cases: project?.cases ?? empty,
    },
  };
}

const record = (value: unknown) => {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Could not save the project.");
  return value as Record<string, unknown>;
};
function text(value: unknown, max = 2048) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string" || value.length > max) throw new Error("One of the texts is too long.");
  return value.trim();
}
function texts(value: unknown, max: number) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > max) throw new Error("One of the lists is too long.");
  return [...new Set(value.map((item) => text(item, 300)).filter(Boolean))];
}

function perLanguage<T>(read: (lang: Lang) => T) {
  return { en: read("en"), ru: read("ru"), tj: read("tj") };
}

export function parseProject(input: unknown): ProjectForm {
  const data = record(input);
  const editorial = record(data.editorial);
  const descriptions = record(editorial.descriptions);
  const cases = record(editorial.cases);
  const form: ProjectForm = {
    slug: text(data.slug, 80), title: text(data.title, 160), image: text(data.image), screen: text(data.screen), stack: texts(data.stack, 40),
    github: text(data.github), demo: text(data.demo), featured: data.featured === true,
    editorial: {
      kind: text(editorial.kind, 120), year: text(editorial.year, 40),
      categories: categories.filter((item) => Array.isArray(editorial.categories) && editorial.categories.includes(item)),
      status: projectStatuses.find((item) => item === editorial.status),
      descriptions: perLanguage((lang) => text(descriptions[lang])),
      cases: perLanguage((lang) => {
        const source = record(cases[lang]);
        const fields = Object.fromEntries(caseFields.map((key) => [key, text(source[key], 6000)]));
        return { ...fields, architecture: texts(source.architecture, 20) } as unknown as CaseStudy;
      }),
    },
  };
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug) || !form.title || !form.editorial.descriptions.en) throw new Error("Title, English description and a lowercase slug are required.");
  if ([form.image, form.screen].some((value) => value && !isSafeImage(value)) || [form.github, form.demo].some((value) => value && !isHttps(value))) {
    throw new Error("Use HTTPS URLs, a local image path or an uploaded raster image.");
  }
  if (form.featured && (!form.screen || form.editorial.status === "private")) throw new Error("The home page needs a phone screen, and a private project cannot be there.");
  return form;
}
