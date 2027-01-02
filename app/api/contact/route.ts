import { Resend } from "resend";
import { readBody } from "@/lib/read-body";
import { isSameOriginRequest } from "@/lib/same-origin";

const requests = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const MAX_CLIENTS = 5000;
const MAX_BODY_BYTES = 12_000;
let nextCleanup = 0;

function withinRateLimit(client: string, now: number) {
  if (now >= nextCleanup) {
    for (const [key, record] of requests) {
      if (record.resetAt <= now) requests.delete(key);
    }
    nextCleanup = now + WINDOW_MS;
  }
  const existing = requests.get(client);
  if (existing && existing.resetAt > now) {
    if (existing.count >= MAX_REQUESTS) return false;
    existing.count += 1;
  } else {
    if (!existing && requests.size >= MAX_CLIENTS) return false;
    requests.set(client, { count: 1, resetAt: now + WINDOW_MS });
  }
  return true;
}

function field(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(req: Request) {
  const contentType = req.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") return Response.json({ error: "Unsupported content type." }, { status: 415 });
  if (Number(req.headers.get("content-length")) > MAX_BODY_BYTES) return Response.json({ error: "Request is too large." }, { status: 413 });
  if (!isSameOriginRequest(req)) return Response.json({ error: "Origin is not allowed." }, { status: 403 });

  const clientAddress = req.headers.get(process.env.VERCEL ? "x-vercel-forwarded-for" : "x-forwarded-for");
  const clientKey = clientAddress?.split(",")[0]?.trim() || "unknown";
  if (!withinRateLimit(clientKey, Date.now())) {
    return Response.json({ error: "Too many requests. Try again later." }, {
      status: 429, headers: { "Retry-After": String(WINDOW_MS / 1000), "Cache-Control": "no-store" },
    });
  }

  let body: Record<string, unknown>;
  try {
    const text = await readBody(req, MAX_BODY_BYTES);
    if (text === null) return Response.json({ error: "Request is too large." }, { status: 413 });
    const value: unknown = JSON.parse(text);
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return Response.json({ error: "Invalid request." }, { status: 400 });
    }
    body = value as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  if (field(body.website)) return Response.json({ success: true });
  const name = field(body.name);
  const email = field(body.email);
  const message = field(body.message);
  if (!name || !email || !message) return Response.json({ error: "Missing fields." }, { status: 400 });
  if (body.consent !== "yes") return Response.json({ error: "Consent is required." }, { status: 400 });
  if (name.length > 80 || email.length > 120 || message.length > 3000) {
    return Response.json({ error: "Field is too long." }, { status: 400 });
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) return Response.json({ error: "Invalid email." }, { status: 400 });

  const apiKey = process.env.RESEND_API_KEY;
  const destination = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !destination) return Response.json({ error: "Email service is not configured." }, { status: 503 });

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: process.env.CONTACT_FROM_EMAIL || "Komron Portfolio <onboarding@resend.dev>",
      to: [destination],
      replyTo: email,
      subject: `Portfolio message from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    });
    if (error) return Response.json({ error: "Email could not be sent." }, { status: 502 });
    return Response.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Email could not be sent." }, { status: 502 });
  }
}
