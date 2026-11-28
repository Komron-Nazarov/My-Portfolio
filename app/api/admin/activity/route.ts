import { getAdminSession } from "@/lib/admin-session";

export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  const session = await getAdminSession();
  if (session.status !== 200) return Response.json({ error: session.error }, { status: session.status, headers });
  const { data, error } = await session.db.from("portfolio_activity")
    .select("id, occurred_at, action, project_title").order("id", { ascending: false }).limit(50);
  if (error) return Response.json({ error: "Activity is unavailable." }, { status: 503, headers });
  return Response.json(data, { headers });
}
