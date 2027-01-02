import "server-only";
import { cache } from "react";
import { defaultSiteContent, parseSiteContent, type LocalContent, type SiteContent } from "@/app/data/site-content";
import { serverDatabase } from "@/lib/admin/db";
import { savedContentEnabled } from "@/lib/content-source";
import { localeBreaksNda } from "@/lib/nda";

// Text saved in the editor that breaks the NDA rules falls back to the reviewed defaults for that language;
// contacts, portrait and a CV without such text are kept.
function ndaSafe(content: SiteContent): SiteContent {
  const locales = { ...content.locales };
  for (const lang of ["en", "ru", "tj"] as const) {
    if (!localeBreaksNda(locales[lang], lang)) continue;
    const fallback = defaultSiteContent.locales[lang];
    const { resume } = locales[lang];
    locales[lang] = resume && !localeBreaksNda({ ...fallback, resume }, lang) ? { ...fallback, resume } : fallback;
  }
  return { ...content, locales };
}

const readSiteContent = cache(async () => {
  if (!savedContentEnabled()) return defaultSiteContent;
  try {
    const { data } = await serverDatabase().from("portfolio_content").select("content").eq("id", 1).abortSignal(AbortSignal.timeout(1800)).maybeSingle();
    return data ? ndaSafe(parseSiteContent(data.content)) : defaultSiteContent;
  } catch {
    return defaultSiteContent;
  }
});

// What the pages get. The address is left out: the browser puts it together, see src/email.ts.
export const getSiteContent = cache(async (includeResume = false): Promise<SiteContent> => {
  const content = await readSiteContent();
  const prepare = ({ resume, ...locale }: LocalContent): LocalContent => {
    if (!includeResume) return { ...locale, expertise: [] };
    if (!resume) return locale;
    const contactOverrides = { ...resume.contactOverrides };
    delete contactOverrides.email;
    return { ...locale, resume: { ...resume, contactOverrides } };
  };
  const { en, ru, tj } = content.locales;
  return { ...content, contacts: { ...content.contacts, email: "" }, locales: { en: prepare(en), ru: prepare(ru), tj: prepare(tj) } };
});
