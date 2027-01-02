import "server-only";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { defaultSiteContent, parseSiteContent, type LocalContent, type SiteContent } from "@/app/data/site-content";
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
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return defaultSiteContent;
  try {
    const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) } });
    const { data } = await db.from("site_content").select("content").eq("id", 1).abortSignal(AbortSignal.timeout(1800)).maybeSingle();
    return data ? ndaSafe(parseSiteContent(data.content)) : defaultSiteContent;
  } catch {
    return defaultSiteContent;
  }
});

export const getSiteContent = cache(async (includeResume = false) => {
  const content = await readSiteContent();
  if (includeResume) return content;
  function withoutResume(locale: LocalContent) {
    const copy = { ...locale };
    delete copy.resume;
    return copy;
  }
  const { en, ru, tj } = content.locales;
  return { ...content, locales: { en: withoutResume(en), ru: withoutResume(ru), tj: withoutResume(tj) } };
});
