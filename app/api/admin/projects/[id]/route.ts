import { notifyAdmin } from "@/lib/admin-notification";
import { getAdminSession } from "@/lib/admin-session";
import { isSameOriginRequest } from "@/lib/same-origin";

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const headers = { "Cache-Control": "private, no-store" };
  if (!isSameOriginRequest(request)) return Response.json({ error: "Origin is not allowed." }, { status: 403, headers });
  const session = await getAdminSession();
  if (session.status !== 200) return Response.json({ error: session.error }, { status: session.status, headers });
  const { id } = await params;
  if (!/^[1-9][0-9]*$/.test(id) || !Number.isSafeInteger(Number(id))) {
    return Response.json({ error: "Invalid project ID." }, { status: 400, headers });
  }
  const { data, error } = await session.db.from("projects").delete().eq("id", id).select("title").maybeSingle();
  if (error) return Response.json({ error: "Could not delete the project." }, { status: 503, headers });
  if (!data) return Response.json({ error: "Project was not found." }, { status: 404, headers });
  notifyAdmin("Project deleted", `Project removed from the public portfolio: ${String(data.title).slice(0, 160)}`);
  return new Response(null, { status: 204, headers });
}
