import "server-only";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { defaultSiteContent, parseSiteContent, type LocalContent } from "@/app/data/site-content";

const readSiteContent = cache(async () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return defaultSiteContent;
  try {
    const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) } });
    const { data } = await db.from("site_content").select("content").eq("id", 1).abortSignal(AbortSignal.timeout(1800)).maybeSingle();
    return data ? parseSiteContent(data.content) : defaultSiteContent;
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
