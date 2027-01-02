import { Resend } from "resend";
import { readBody } from "@/lib/read-body";
import { isSameOriginRequest } from "@/lib/same-origin";

// The counter lives in the memory of one server. Several servers count separately, and a restart
// clears it; an exact limit needs shared storage.
const requests = new Map<string, { count: number; resetAt: number }>();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_REQUESTS = 5;
const MAX_CLIENTS = 5000;
const MAX_BODY_BYTES = 24_000;
const limits = { name: 100, email: 254, message: 3000 };

function withinRateLimit(client: string, now: number) {
  for (const [key, record] of requests) if (record.resetAt <= now) requests.delete(key);
  const record = requests.get(client);
  if (!record) {
    if (requests.size >= MAX_CLIENTS) return false;
    requests.set(client, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  record.count += 1;
  return record.count <= MAX_REQUESTS;
}

const field = (value: unknown) => typeof value === "string" ? value.trim() : "";

export async function POST(req: Request) {
  const contentType = req.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  const plainForm = contentType === "application/x-www-form-urlencoded";
  const answer = (status: number, error?: string, headers?: Record<string, string>) => plainForm
    // Without JavaScript the browser sends the form itself and has to land on a page.
    ? new Response(null, { status: 303, headers: { Location: `/contact?form=${error ? "failed" : "sent"}#write`, "Cache-Control": "no-store" } })
    : Response.json(error ? { error } : { success: true }, { status, headers: { "Cache-Control": "no-store", ...headers } });

  if (!plainForm && contentType !== "application/json") return answer(415, "Unsupported content type.");
  if (Number(req.headers.get("content-length")) > MAX_BODY_BYTES) return answer(413, "Request is too large.");
  if (!isSameOriginRequest(req)) return answer(403, "Origin is not allowed.");

  let body: Record<string, unknown>;
  try {
    const text = await readBody(req, MAX_BODY_BYTES);
    if (text === null) return answer(413, "Request is too large.");
    const value: unknown = plainForm ? Object.fromEntries(new URLSearchParams(text)) : JSON.parse(text);
    if (!value || typeof value !== "object" || Array.isArray(value)) return answer(400, "Invalid request.");
    body = value as Record<string, unknown>;
  } catch {
    return answer(400, "Invalid request.");
  }

  // The hidden field is filled in by bots only. They get the usual answer, and nothing is sent.
  if (field(body.website)) return answer(200);
  const name = field(body.name);
  const email = field(body.email);
  // A browser form sends every line break as two characters, while the field counts one.
  const message = field(body.message).replace(/\r\n/g, "\n");
  if (!name || !email || !message) return answer(400, "Missing fields.");
  if (body.consent !== "yes") return answer(400, "Consent is required.");
  if (name.length > limits.name || email.length > limits.email || message.length > limits.message) return answer(400, "Field is too long.");
  if (/\p{Cc}/u.test(name)) return answer(400, "Invalid name.");
  if (!/^[^\s@\p{Cc}]+@[^\s@\p{Cc}]+\.[^\s@\p{Cc}]+$/u.test(email)) return answer(400, "Invalid email.");

  const clientAddress = req.headers.get(process.env.VERCEL ? "x-vercel-forwarded-for" : "x-forwarded-for");
  const client = clientAddress?.split(",")[0]?.trim() || "unknown";
  if (!withinRateLimit(client, Date.now())) return answer(429, "Too many requests. Try again later.", { "Retry-After": String(WINDOW_MS / 1000) });

  const apiKey = process.env.RESEND_API_KEY;
  const destination = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !destination) return answer(503, "Email service is not configured.");

  try {
    // Everything the visitor typed stays in the text, never in the headers of the letter.
    const { error } = await new Resend(apiKey).emails.send({
      from: process.env.CONTACT_FROM_EMAIL || "Komron Portfolio <onboarding@resend.dev>",
      to: [destination],
      subject: "Новое сообщение с сайта",
      text: `Имя: ${name}\nПочта для ответа: ${email}\n\n${message}`,
    });
    return error ? answer(502, "Email could not be sent.") : answer(200);
  } catch {
    return answer(502, "Email could not be sent.");
  }
}
