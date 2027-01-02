import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { siteHost } from "@/lib/site-url";

// Everything secret comes from the environment. If anything is missing or malformed, or the request came
// to any other address of the site, there is no admin area.
export type AdminConfig = {
  path: string; passwordHash: string; setupCodeHash: string | null;
  origin: string; rpID: string; secure: boolean;
};

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

// Takes the same time wherever the two values differ, and whatever their lengths are.
export function same(a: string, b: string) {
  return timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
}

function secrets() {
  const { ADMIN_PATH: path = "", ADMIN_PASSWORD_HASH: passwordHash = "", ADMIN_SETUP_CODE_HASH: code = "" } = process.env;
  if (!/^[A-Za-z0-9_-]{32,128}$/.test(path) || !/^scrypt:\d+:\d+:\d+:[A-Za-z0-9_-]{22,}:[A-Za-z0-9_-]{43,}$/.test(passwordHash)) return null;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null;
  return { path, passwordHash, setupCodeHash: /^[a-f0-9]{64}$/.test(code) ? code : null };
}

// Saved texts are used on the public pages only together with the admin area.
export const adminConfigured = () => secrets() !== null;

export function adminConfig(host: string | null): AdminConfig | null {
  const values = secrets();
  if (!values || !host) return null;
  if (process.env.VERCEL) {
    if (process.env.VERCEL_ENV !== "production" || host !== siteHost) return null;
    return { ...values, origin: `https://${siteHost}`, rpID: siteHost, secure: true };
  }
  if (process.env.ADMIN_LOCAL !== "1" || !/^localhost:\d{2,5}$/.test(host)) return null;
  return { ...values, origin: `http://${host}`, rpID: "localhost", secure: false };
}

// The proxy adds this to every request it lets in. Nobody else can: the value depends on the secret address.
export const gateHeader = "x-desk-gate";
export const gateValue = ({ path }: AdminConfig) => createHmac("sha256", path).update("gate").digest("hex");

export function admitted(headers: Headers): AdminConfig | null {
  const config = adminConfig(headers.get("host"));
  return config && same(headers.get(gateHeader) ?? "", gateValue(config)) ? config : null;
}

// A visitor address is never stored, only a code that means nothing without the secrets.
export function addressCode({ path, passwordHash }: AdminConfig, headers: Headers) {
  const address = headers.get(process.env.VERCEL ? "x-vercel-forwarded-for" : "x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  return createHmac("sha256", path + passwordHash).update(`address:${address}`).digest("hex");
}
