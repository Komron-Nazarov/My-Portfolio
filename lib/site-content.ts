import "server-only";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { defaultSiteContent, parseSiteContent } from "@/app/data/site-content";

export const getSiteContent = cache(async () => {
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
