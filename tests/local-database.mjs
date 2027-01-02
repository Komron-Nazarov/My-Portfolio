// A small stand-in for the database and the picture storage, for tests and for looking at the admin area locally.
// It speaks the part of the protocol that lib/admin uses, so the real client library is exercised. It is not
// PostgreSQL: the rules of the migration itself are not checked here.
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import http from "node:http";

const unique = {
  portfolio_content: ["id"], portfolio_projects: ["slug", "source"], admin_passkeys: ["id", "credential_id"], admin_sessions: ["token_hash"],
  admin_browsers: ["token_hash"], admin_challenges: ["id_hash"], admin_used_codes: ["code_hash"], admin_attempts: [], admin_login_events: [], portfolio_activity: [],
};
const numbered = ["portfolio_projects", "admin_attempts", "admin_login_events", "portfolio_activity"];

export function localDatabase({ key, file } = {}) {
  let state = { tables: {}, files: {}, next: 1 };
  if (file && existsSync(file)) state = JSON.parse(readFileSync(file, "utf8"));
  for (const name of Object.keys(unique)) state.tables[name] ??= [];
  const save = () => { if (file) { writeFileSync(`${file}.new`, JSON.stringify(state), { mode: 0o600 }); renameSync(`${file}.new`, file); } };
  const parse = (value) => (value === "null" ? null : value.replace(/^"|"$/g, ""));
  const same = (a, b) => (a === null || a === undefined ? b === null : b !== null && String(a) === b);
  const order = (a, b) => (typeof a === "number" ? a - Number(b) : /^\d{4}-/.test(a) ? Date.parse(a) - Date.parse(b) : String(a) < b ? -1 : Number(String(a) > b));
  const tests = { eq: same, is: same, lt: (a, b) => a !== null && order(a, b) < 0, gt: (a, b) => a !== null && order(a, b) > 0, in: (a, b) => b.slice(1, -1).split(",").some((item) => same(a, parse(item))) };

  function table(request, response, url, body) {
    const name = url.pathname.slice("/rest/v1/".length);
    const rows = state.tables[name];
    const send = (status, data) => { response.writeHead(status, { "content-type": "application/json" }); response.end(JSON.stringify(data)); };
    if (!rows) return send(404, { code: "PGRST205", message: "No such table" });
    const filters = [...url.searchParams].filter(([column]) => !["select", "order", "limit", "columns", "on_conflict"].includes(column)).map(([column, rule]) => {
      const dot = rule.indexOf(".");
      if (!tests[rule.slice(0, dot)]) throw new Error(`Unknown rule ${rule}`);
      return (row) => tests[rule.slice(0, dot)](row[column] ?? null, parse(rule.slice(dot + 1)));
    });
    let found = rows.filter((row) => filters.every((matches) => matches(row)));
    const clash = (next, self) => unique[name].some((column) => next[column] !== null && next[column] !== undefined && rows.some((row) => row !== self && row[column] === next[column]));
    if (request.method === "POST") {
      found = (Array.isArray(body) ? body : [body]).map((row) => ({ ...(numbered.includes(name) && { id: state.next++ }), ...row }));
      if (found.some((row) => clash(row))) return send(409, { code: "23505", message: "duplicate key" });
      rows.push(...found);
    } else if (request.method === "PATCH") {
      if (found.some((row) => clash({ ...row, ...body }, row))) return send(409, { code: "23505", message: "duplicate key" });
      found.forEach((row) => Object.assign(row, body));
    } else if (request.method === "DELETE") state.tables[name] = rows.filter((row) => !found.includes(row));
    if (request.method !== "GET") save();
    const [sort, direction] = (url.searchParams.get("order") ?? "").split(".");
    if (sort) found = [...found].sort((a, b) => order(a[sort], String(b[sort])) * (direction === "desc" ? -1 : 1));
    if (url.searchParams.has("limit")) found = found.slice(0, Number(url.searchParams.get("limit")));
    if (request.method !== "GET" && !/return=representation/.test(request.headers.prefer ?? "")) { response.writeHead(204); return response.end(); }
    const columns = url.searchParams.get("select")?.split(",") ?? ["*"];
    const shown = found.map((row) => (columns.includes("*") ? row : Object.fromEntries(columns.map((column) => [column, row[column] ?? null]))));
    if (!/vnd\.pgrst\.object/.test(request.headers.accept ?? "")) return send(200, shown);
    return shown.length === 1 ? send(200, shown[0]) : send(406, { code: "PGRST116", message: "Not one row", details: `The result contains ${shown.length} rows` });
  }

  const server = http.createServer(async (request, response) => {
    const url = new URL(request.url, "http://localhost");
    const parts = [];
    for await (const part of request) parts.push(part);
    const body = Buffer.concat(parts);
    if (key && request.headers.apikey !== key) { response.writeHead(401); return response.end("{}"); }
    try {
      if (url.pathname.startsWith("/rest/v1/")) return table(request, response, url, body.length ? JSON.parse(body) : undefined);
      const name = url.pathname.match(/^\/storage\/v1\/object\/(.+)$/)?.[1];
      if (name && request.method === "POST") {
        state.files[name] = body.toString("base64");
        save();
        response.writeHead(200, { "content-type": "application/json" });
        return response.end(JSON.stringify({ Id: "1", Key: name }));
      }
      if (name && state.files[name]) { response.writeHead(200, { "content-type": "application/octet-stream" }); return response.end(Buffer.from(state.files[name], "base64")); }
      response.writeHead(404, { "content-type": "application/json" });
      response.end('{"message":"Not found"}');
    } catch (error) {
      response.writeHead(500, { "content-type": "application/json" });
      response.end(JSON.stringify({ message: String(error) }));
    }
  });
  return { server, state };
}

if (process.argv[1] === import.meta.filename) {
  const { LOCAL_DATABASE_FILE: file, SUPABASE_SERVICE_ROLE_KEY: key, LOCAL_DATABASE_PORT: port = "3015" } = process.env;
  localDatabase({ file, key }).server.listen(Number(port), "localhost", () => console.log(`Local stand-in for the database on port ${port}`));
}
