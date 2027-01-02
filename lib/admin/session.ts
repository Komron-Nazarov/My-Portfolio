import "server-only";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { sha256, type AdminConfig } from "./config";
import { must, serverDatabase } from "./db";

const minute = 60_000;
export const sessionTimes = { idle: 15 * minute, whole: 8 * 60 * minute, confirmed: 5 * minute, browser: 180 * 24 * 60 * minute, request: 5 * minute };

export type Session = { token_hash: string; passkey_id: string; seen_at: string; confirmed_at: string; confirmed_again: boolean; expires_at: string };
type Cookie = "session" | "request" | "browser";

// Only a page opened at the same address sends these cookies, and no script can read them. Safari does not keep
// a Secure cookie on a local address without https, so there, and only there, the name and the flag are plain.
export const cookieName = ({ secure }: AdminConfig, kind: Cookie) => `${secure ? "__Host-" : "local-"}kn-${kind[0]}`;

export async function setCookie(config: AdminConfig, kind: Cookie, value: string, life: number) {
  (await cookies()).set(cookieName(config, kind), value, { httpOnly: true, secure: config.secure, sameSite: "strict", path: "/", maxAge: Math.floor(life / 1000) });
}
export const clearCookie = (config: AdminConfig, kind: Cookie) => setCookie(config, kind, "", 0);
export const readCookie = async (config: AdminConfig, kind: Cookie) => (await cookies()).get(cookieName(config, kind))?.value ?? "";

// The database holds only a hash, so a copy of the database does not let anybody in.
export const newToken = () => randomBytes(32).toString("base64url");

export async function findSession(token: string): Promise<Session | null> {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const db = serverDatabase();
  const now = Date.now();
  const { data } = must(await db.from("admin_sessions").select("token_hash, passkey_id, seen_at, confirmed_at, confirmed_again, expires_at")
    .eq("token_hash", sha256(token)).gt("expires_at", new Date(now).toISOString()).gt("seen_at", new Date(now - sessionTimes.idle).toISOString()).maybeSingle());
  return data as Session | null;
}

export async function keepAlive(session: Session) {
  const now = Date.now();
  if (now - new Date(session.seen_at).getTime() < minute) return;
  must(await serverDatabase().from("admin_sessions").update({ seen_at: new Date(now).toISOString() }).eq("token_hash", session.token_hash));
}

export async function openSession(config: AdminConfig, passkeyId: string) {
  const db = serverDatabase();
  const now = Date.now();
  const at = (shift = 0) => new Date(now + shift).toISOString();
  must(await db.from("admin_sessions").delete().lt("expires_at", at()));
  const token = newToken();
  must(await db.from("admin_sessions").insert({ token_hash: sha256(token), passkey_id: passkeyId, created_at: at(), seen_at: at(), confirmed_at: at(), confirmed_again: false, expires_at: at(sessionTimes.whole) }));
  await setCookie(config, "session", token, sessionTimes.whole);
}

// A mark of a browser that has signed in before. It opens nothing, see limits.ts.
export async function knownBrowser(config: AdminConfig) {
  const token = await readCookie(config, "browser");
  if (!token) return null;
  const { data } = must(await serverDatabase().from("admin_browsers").select("token_hash").eq("token_hash", sha256(token)).gt("expires_at", new Date().toISOString()).maybeSingle());
  return data ? (data.token_hash as string) : null;
}

export async function rememberBrowser(config: AdminConfig, passkeyId: string) {
  const token = newToken();
  const now = Date.now();
  must(await serverDatabase().from("admin_browsers").delete().lt("expires_at", new Date(now).toISOString()));
  must(await serverDatabase().from("admin_browsers").insert({ token_hash: sha256(token), passkey_id: passkeyId, expires_at: new Date(now + sessionTimes.browser).toISOString() }));
  await setCookie(config, "browser", token, sessionTimes.browser);
}

export const recentlyConfirmed = ({ confirmed_at }: Session) => Date.now() - new Date(confirmed_at).getTime() < sessionTimes.confirmed;
// Signing in counts as a confirmation for everyday changes. Adding and removing devices needs a separate one.
export const confirmedAgain = (session: Session) => session.confirmed_again && recentlyConfirmed(session);
