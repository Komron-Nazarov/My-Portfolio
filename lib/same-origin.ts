export function isSameOriginRequest(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site === "cross-site" || site === "same-site") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    const expected = new URL(request.url);
    const source = new URL(origin);
    const host = request.headers.get("host")?.toLowerCase();
    return source.protocol === expected.protocol
      && (source.host === expected.host || source.host === host);
  } catch {
    return false;
  }
}
