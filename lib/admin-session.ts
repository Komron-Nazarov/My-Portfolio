import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export const adminEmail = "komron7nazarov@gmail.com";

export async function getAdminSession() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return { status: 503 as const, error: "Supabase is not configured." };
  const jar = await cookies();
  const db = createServerClient(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (items) => items.forEach(({ name, value, options }) => jar.set(name, value, options)),
    },
  });
  const { data, error } = await db.auth.getClaims();
  if (error || !data?.claims.sub) return { status: 401 as const, error: "Sign in to continue." };
  if (String(data.claims.email).toLowerCase() !== adminEmail) return { status: 403 as const, error: "Administrator access required." };
  const { data: account, error: roleError } = await db.from("profiles").select("role").eq("id", data.claims.sub).maybeSingle();
  if (roleError || account?.role !== "admin") return { status: 403 as const, error: "Administrator access required." };
  return { status: 200 as const, db };
}
