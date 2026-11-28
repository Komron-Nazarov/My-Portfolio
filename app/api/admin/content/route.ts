import { defaultSiteContent, parseSiteContent } from "@/app/data/site-content";
import { notifyAdmin } from "@/lib/admin-notification";
import { getAdminSession } from "@/lib/admin-session";
import { readBody } from "@/lib/read-body";
import { isSameOriginRequest } from "@/lib/same-origin";

const maxContentBytes = 524288;

function reply(body: object, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET() {
  const session = await getAdminSession();
  if (session.status !== 200) return reply({ error: session.error }, session.status);
  const { data, error } = await session.db.from("site_content").select("content, revision").eq("id", 1).maybeSingle();
  if (error) {
    const missing = error.code === "PGRST205" || error.code === "42P01";
    return reply({
      error: "Content storage is unavailable. Check the Supabase migration.",
      ...(missing && { code: "CONTENT_SCHEMA_MISSING" }),
    }, 503);
  }
  return reply(data ?? { content: defaultSiteContent, revision: 0 });
}

export async function PUT(request: Request) {
  if (!isSameOriginRequest(request)) return reply({ error: "Origin is not allowed." }, 403);
  if (!request.headers.get("content-type")?.split(";")[0]?.trim().match(/^application\/json$/i)) {
    return reply({ error: "Send JSON." }, 415);
  }
  const session = await getAdminSession();
  if (session.status !== 200) return reply({ error: session.error }, session.status);

  let content;
  let revision: number;
  try {
    if (Number(request.headers.get("content-length")) > maxContentBytes) return reply({ error: "Content is too large." }, 413);
    const body = await readBody(request, maxContentBytes);
    if (body === null) return reply({ error: "Content is too large." }, 413);
    const payload = JSON.parse(body);
    revision = payload.revision;
    if (!Number.isSafeInteger(revision) || revision < 0 || revision >= 2147483647) return reply({ error: "Invalid revision." }, 400);
    content = parseSiteContent(payload.content);
  } catch (error) {
    return reply({ error: error instanceof SyntaxError ? "Invalid JSON." : error instanceof Error ? error.message : "Invalid content." }, 400);
  }

  const previous = revision === 0 ? null : await session.db.from("site_content")
    .select("content").eq("id", 1).eq("revision", revision).maybeSingle();
  if (previous?.error) return reply({ error: "Could not read the current revision." }, 503);
  if (revision > 0 && !previous?.data) return reply({ error: "A newer revision exists. Reload before saving." }, 409);
  const oldContacts = previous?.data?.content?.contacts ?? defaultSiteContent.contacts;
  const contactsChanged = Object.entries(content.contacts).some(([key, value]) => oldContacts[key] !== value);

  const row = { content, revision: revision + 1, updated_at: new Date().toISOString() };
  const query = revision === 0
    ? session.db.from("site_content").insert({ id: 1, ...row })
    : session.db.from("site_content").update(row).eq("id", 1).eq("revision", revision);
  const { data, error } = await query.select("revision").maybeSingle();
  if (error && error.code !== "23505") return reply({ error: "Could not save content. Check the Supabase migration and permissions." }, 503);
  if (!data) return reply({ error: "A newer revision exists. Reload before saving." }, 409);
  if (contactsChanged) notifyAdmin("Public contacts changed", "The public contact address or social links were changed.");
  return reply({ revision: data.revision });
}
