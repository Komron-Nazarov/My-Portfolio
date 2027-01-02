import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// The server key passes the table rules, so this client must never reach the browser. All tables behind it
// are closed for everybody else.
let client: SupabaseClient | undefined;

export function serverDatabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("The database is not configured.");
  client ??= createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store", signal: init?.signal ?? AbortSignal.timeout(8000) }) },
  });
  return client;
}

// A failed query stops the request: no check may pass because the database did not answer.
export function must<T extends { error: unknown }>(result: T): T {
  if (result.error) throw new StorageError();
  return result;
}

export class StorageError extends Error {}
