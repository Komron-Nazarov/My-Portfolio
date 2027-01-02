import "server-only";
import { readBody } from "@/lib/read-body";
import { admitted, type AdminConfig } from "./config";
import { StorageError } from "./db";

export type Answer = { body?: unknown; status?: number };
export type Call = { config: AdminConfig; headers: Headers; data: Record<string, unknown> };

const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" };
export const refuse = (error: string, status = 400, more = {}): Answer => ({ status, body: { error, ...more } });

// Picture uploads are the largest: 3 MB becomes 4 MB as text.
const maxBytes = 4_300_000;

// Every call is a POST with JSON from the same address. Reads too, so nothing is left in logs and links.
export async function answer(request: Request, run: (call: Call) => Promise<Answer>) {
  const config = admitted(request.headers);
  const reply = ({ body, status = 200 }: Answer) => Response.json(body ?? {}, { status, headers });
  // The proxy already answered everybody else with the ordinary missing page.
  if (!config) return new Response(null, { status: 404 });
  const site = request.headers.get("sec-fetch-site");
  if (request.headers.get("origin") !== config.origin || (site && site !== "same-origin")) return reply(refuse("Origin is not allowed.", 403));
  if (!/^application\/json\b/i.test(request.headers.get("content-type") ?? "")) return reply(refuse("Send JSON.", 415));
  try {
    const text = Number(request.headers.get("content-length")) > maxBytes ? null : await readBody(request, maxBytes);
    if (text === null) return reply(refuse("Content is too large.", 413));
    const data: unknown = JSON.parse(text);
    if (!data || typeof data !== "object" || Array.isArray(data)) return reply(refuse("Invalid JSON."));
    return reply(await run({ config, headers: request.headers, data: data as Record<string, unknown> }));
  } catch (error) {
    if (error instanceof SyntaxError) return reply(refuse("Invalid JSON."));
    // The name only: a message of the database could repeat what was sent.
    console.error("Editor request failed:", error instanceof Error ? error.constructor.name : "unknown");
    return reply(refuse(error instanceof StorageError ? "The database does not answer. Try again." : "Something went wrong. Try again.", 503));
  }
}
