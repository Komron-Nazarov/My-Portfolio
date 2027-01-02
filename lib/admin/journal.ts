import "server-only";
import { must, serverDatabase } from "./db";

export type LoginResult = "ok" | "refused" | "too_many" | "first_device" | "device_added" | "device_removed" | "signed_out_everywhere" | "confirmation_refused";

// "Safari · iPhone" is enough to recognise a device; the full string of the browser is not kept.
export function deviceName(headers: Headers) {
  const agent = headers.get("user-agent") ?? "";
  const browser = [["Edg", "Edge"], ["OPR", "Opera"], ["Firefox", "Firefox"], ["FxiOS", "Firefox"], ["CriOS", "Chrome"], ["Chrome", "Chrome"], ["Safari", "Safari"]].find(([mark]) => agent.includes(mark))?.[1] ?? "?";
  const system = [["iPhone", "iPhone"], ["iPad", "iPad"], ["Android", "Android"], ["Mac OS X", "Mac"], ["Windows", "Windows"], ["Linux", "Linux"]].find(([mark]) => agent.includes(mark))?.[1] ?? "?";
  return `${browser} · ${system}`;
}

// Never the password, the address of the page or the visitor address.
export async function logSignIn(result: LoginResult, headers: Headers, note = "") {
  const db = serverDatabase();
  const now = Date.now();
  must(await db.from("admin_login_events").insert({ at: new Date(now).toISOString(), result, device: deviceName(headers), note: note.slice(0, 80) }));
  must(await db.from("admin_login_events").delete().lt("at", new Date(now - 180 * 24 * 3600_000).toISOString()));
}
