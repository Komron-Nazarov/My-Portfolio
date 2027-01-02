import { NextResponse, type NextRequest } from "next/server";
import { adminConfig, gateHeader, gateValue, same } from "@/lib/admin/config";
import { cookieName, findSession } from "@/lib/admin/session";

// First parts of the addresses that exist. Everything else is sent to one and the same missing page, so nothing
// shows that one of the other addresses is special. tests/admin.test.mjs compares this list with the app folder.
const known = ["", "about", "api", "contact", "cv", "iphone", "opengraph-image", "privacy", "profile", "projects", "terms", "v2"];
const nowhere = "/-";

const decoded = (path: string) => { try { return decodeURIComponent(path); } catch { return path; } };

// Where a request to the secret address goes, or null if it has to look like any other missing page.
async function inside(request: NextRequest, [next, ...rest]: string[]) {
  if (rest.length) return null;
  if (next === undefined) return "/desk";
  if (request.method !== "POST") return null;
  if (next === "enter") return "/desk/enter";
  if (next !== "api") return null;
  const token = request.cookies.get(cookieName(adminConfig(request.headers.get("host"))!, "session"))?.value;
  if (!token) return null;
  // With the database away nobody can be checked. The handler repeats the check and says so.
  return await findSession(token).then(Boolean, () => true) ? "/desk/api" : null;
}

export async function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const development = process.env.NODE_ENV === "development";
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${development ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "frame-src 'none'",
  ].join("; ");

  const headers = new Headers(request.headers);
  headers.delete(gateHeader);
  headers.set("x-nonce", nonce);
  headers.set("Content-Security-Policy", policy);

  const [, first = "", ...rest] = decoded(request.nextUrl.pathname).split("/");
  const admin = adminConfig(request.headers.get("host"));
  const open = admin && same(first, admin.path) ? await inside(request, rest) : null;
  let response;
  if (open || !known.includes(first)) {
    if (open) headers.set(gateHeader, gateValue(admin!));
    const url = request.nextUrl.clone();
    url.pathname = open ?? nowhere;
    url.search = "";
    response = NextResponse.rewrite(url, { request: { headers } });
  } else {
    response = NextResponse.next({ request: { headers } });
  }
  response.headers.set("Content-Security-Policy", policy);
  if (open) {
    response.headers.set("Referrer-Policy", "no-referrer");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "private, no-store");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/|\\.well-known/|sitemap\\.xml|robots\\.txt|opengraph-image|.*\\.[^/]+$).*)"],
};
