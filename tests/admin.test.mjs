import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash, randomBytes, scryptSync } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import http from "node:http";
import path from "node:path";
import test, { after, before } from "node:test";
import { authenticator } from "./authenticator.mjs";
import { localDatabase } from "./local-database.mjs";

// Runs the built site with values made for this run only, a stand-in for the database and a software device.
// Nothing outside this computer is asked. Needs a finished build: pnpm build.
const root = path.resolve(import.meta.dirname, "..");
const random = (size) => randomBytes(size).toString("base64url");
const secret = { path: random(24), password: random(15), code: random(18), key: random(24) };
const salt = randomBytes(18);
const hash = scryptSync(secret.password, salt, 32, { N: 1024, r: 8, p: 1 });
const { server: database, state } = localDatabase({ key: secret.key });
const port = 20000 + randomBytes(2).readUInt16BE() % 20000;
const origin = `http://localhost:${port}`;
const tables = state.tables;
let site;
let output = "";

// Raw requests: fetch would set some headers by itself and hide others.
const ask = (method, url, headers = {}, body, at = port) => new Promise((resolve, reject) => {
  const request = http.request({ host: "localhost", port: at, method, path: url, headers: { host: `localhost:${port}`, ...headers } }, (response) => {
    let text = "";
    response.setEncoding("utf8");
    response.on("data", (part) => { text += part; });
    response.on("end", () => resolve({ status: response.statusCode, headers: response.headers, raw: response.rawHeaders, text }));
  });
  request.on("error", reject);
  request.end(body);
});

function browser({ address = `10.0.0.${randomBytes(1)[0]}` } = {}) {
  const jar = new Map();
  const send = async (part, action, data = {}, more = {}) => {
    const answer = await ask("POST", `/${secret.path}/${part}`, {
      "content-type": "application/json", origin, "x-forwarded-for": address, "user-agent": "Mac OS X Safari",
      cookie: [...jar].map((pair) => pair.join("=")).join("; "), ...more,
    }, JSON.stringify({ ...data, do: action }));
    for (const line of [answer.headers["set-cookie"] ?? []].flat()) {
      const [pair] = line.split(";");
      const at = pair.indexOf("=");
      if (pair.slice(at + 1)) jar.set(pair.slice(0, at), pair.slice(at + 1)); else jar.delete(pair.slice(0, at));
    }
    try { answer.body = JSON.parse(answer.text); } catch { answer.body = null; }
    return answer;
  };
  return { jar, enter: (action, data, more) => send("enter", action, data, more), api: (action, data, more) => send("api", action, data, more) };
}

const mac = authenticator({ origin });
async function signIn(device = mac, client = browser()) {
  const { body } = await client.enter("begin");
  const answer = await client.enter("finish", { password: secret.password, response: device.sign(body.options) });
  assert.equal(answer.status, 200, answer.text);
  return client;
}
async function confirm(client, device = mac) {
  const { body } = await client.api("confirm.begin");
  return client.api("confirm.finish", { response: device.sign(body.options) });
}
const forget = () => { tables.admin_attempts.length = 0; };

function start(port, change) {
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", ".", "-p", String(port), "-H", "localhost"], { cwd: root, env: {
    PATH: process.env.PATH, HOME: process.env.HOME, NODE_ENV: "production", ADMIN_PATH: secret.path,
    ADMIN_PASSWORD_HASH: `scrypt:1024:8:1:${salt.toString("base64url")}:${hash.toString("base64url")}`,
    ADMIN_SETUP_CODE_HASH: createHash("sha256").update(secret.code).digest("hex"),
    NEXT_PUBLIC_SUPABASE_URL: `http://localhost:${database.address().port}`, SUPABASE_SERVICE_ROLE_KEY: secret.key, ...change,
  } });
  for (const stream of [child.stdout, child.stderr]) stream.on("data", (part) => { output += part; });
  return child;
}
const ready = async (port) => {
  for (let turn = 0; turn < 100; turn += 1) {
    if (await fetch(`http://localhost:${port}/robots.txt`).then(({ ok }) => ok, () => false)) return;
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`The site did not start.\n${output}`);
};

before(async () => {
  await new Promise((resolve) => database.listen(0, "localhost", resolve));
  site = start(port, { ADMIN_LOCAL: "1" });
  await ready(port);
});
after(() => { site?.kill(); database.close(); });

test("addresses of the admin area look exactly like any other missing page", async () => {
  const noise = (text, url) => url.split("/").filter((part) => part && !["api", "enter", "content", "else"].includes(part)).reduce((rest, part) => rest.replaceAll(part, "X"), text).replace(/'nonce-[^']+'|nonce="[^"]+"|nonce\\?":\\?"[^"\\]+/g, "N")
    .replace(/\\?"b\\?":\\?"[^"\\]+/g, "B").replace(/[\w-]{21}(?=[vm]\\?")/g, "K");
  const shape = ({ status, raw, text }, url) => ({ status, text: noise(text, url), headers: raw.map((value, at) => (at % 2 ? (/^(date|etag|content-length)$/i.test(raw[at - 1]) ? "" : noise(value, url)) : value.toLowerCase())) });
  const ways = [["GET", {}], ["HEAD", {}], ["POST", { "content-type": "application/json", origin }, "{}"], ["PUT", {}], ["DELETE", {}], ["OPTIONS", {}], ["GET", { rsc: "1" }], ["GET", { rsc: "1", "next-router-prefetch": "1" }]];
  // The same length, so that the size of the answer can be compared as well.
  const pairs = [["/desk", "/abcd"], ["/desk/api", "/abcd/api"], ["/desk/enter", "/abcd/enter"], ["/desk/api/x.y", "/abcd/api/x.y"], ["/%64esk", "/%61bcd"], ["/desk.rsc", "/abcd.rsc"], ["/admin", "/abcde"],
    ["/login", "/abcde"], ["/api/admin/content", "/api/abcde/content"], [`/${secret.path}/api`, `/${random(24)}/api`], [`/${secret.path}/else`, `/${random(24)}/else`], [`/${secret.path.slice(0, -1)}`, `/${random(24).slice(0, -1)}`]];
  for (const [special, ordinary] of pairs) await Promise.all(ways.map(async ([method, headers, body]) => {
    const [one, two] = await Promise.all([ask(method, special, headers, body), ask(method, ordinary, headers, body)]);
    const [first, second] = [shape(one, special), shape(two, ordinary)];
    const at = [...first.text].findIndex((letter, index) => letter !== second.text[index]);
    assert.equal(first.text.slice(Math.max(0, at - 40), at + 80), second.text.slice(Math.max(0, at - 40), at + 80), method + special.replace(secret.path, ""));
    assert.deepEqual(first, second, `${method} ${special.replace(secret.path, "<secret>")} ${JSON.stringify(headers)}`);
    assert.equal(one.status, 404, special);
  }));
  // A session that does not exist gets the same answer as none.
  const made = browser();
  made.jar.set("local-kn-s", random(32));
  const answer = await made.api("content.read");
  assert.equal(answer.status, 404);
  assert.match(answer.headers["content-type"], /text\/html/);
});

// A production build sends other addresses to the site, any other build has no such page there.
// Either way the secret address gets the same answer as an address that does not exist.
async function looksMissing(headers, at) {
  const [special, other] = [secret.path, random(32)];
  const [real, missing] = await Promise.all([special, other].map((name) => ask("GET", `/${name}`, headers, undefined, at)));
  assert.ok([404, 308].includes(real.status), `${headers.host} ${real.status}`);
  assert.equal(real.status, missing.status, headers.host);
  if (real.status === 308) assert.equal(real.headers.location, `https://knazarov.vercel.app/${special}`);
  assert.equal(real.headers.location?.replace(special, ""), missing.headers.location?.replace(other, ""), headers.host);
}

test("the gate header of the proxy cannot be brought from outside, and other hosts have no admin area", async () => {
  assert.equal((await ask("GET", "/desk", { "x-desk-gate": random(32) })).status, 404);
  await looksMissing({ host: "portfolio-preview.vercel.app" });
  assert.equal((await ask("GET", `/${secret.path}`, { host: `127.0.0.1:${port}` })).status, 404);
});

test("the proxy knows every public address", () => {
  const [, list] = readFileSync(path.join(root, "proxy.ts"), "utf8").match(/const known = \[([^\]]+)\]/);
  const known = [...list.matchAll(/"([^"]*)"/g)].map(([, name]) => name);
  const folders = readdirSync(path.join(root, "app"), { withFileTypes: true }).filter((item) => item.isDirectory()).map(({ name }) => name)
    .filter((name) => readdirSync(path.join(root, "app", name), { recursive: true }).some((file) => /(^|\/)(page|route)\.tsx?$/.test(file)));
  // desk is the admin area itself; pictures have a dot in the address and do not pass the proxy.
  assert.deepEqual(folders.filter((name) => !known.includes(name)), ["desk", "media"]);
});

test("the page opens only at the secret address and tells browsers and robots to keep away", async () => {
  const page = await ask("GET", `/${secret.path}`);
  assert.equal(page.status, 200);
  assert.equal(page.headers["referrer-policy"], "no-referrer");
  assert.match(page.headers["cache-control"], /no-store/);
  assert.match(page.headers["x-robots-tag"], /noindex/);
  assert.match(page.headers["content-security-policy"], /script-src 'self' 'nonce-/);
  assert.match(page.text, /<meta name="robots" content="noindex, nofollow"/);
  assert.doesNotMatch(page.text, /rel="canonical"|og:title/);
});

test("the first device needs the code and the password, and the code works once", async () => {
  const setup = (data, client = browser()) => client.enter("first.begin", data);
  assert.deepEqual((await browser().enter("begin")).body, { first: true });
  assert.equal((await setup({ password: secret.password, code: random(18) })).status, 401);
  assert.equal((await setup({ password: random(15), code: secret.code })).status, 401);
  assert.equal((await setup({ password: secret.password })).status, 401);
  forget();

  const wrongPlace = browser();
  let { body } = await setup({ password: secret.password, code: secret.code }, wrongPlace);
  const finish = (client, response, more = {}) => client.enter("first.finish", { password: secret.password, code: secret.code, name: "Mac", response, ...more });
  assert.equal((await finish(wrongPlace, mac.register(body.options, { origin: "https://evil.example" }))).status, 401);
  for (const change of [{ rpID: "evil.example" }, { flags: 0x41 }, { challenge: random(32) }]) {
    forget();
    ({ body } = await setup({ password: secret.password, code: secret.code }, wrongPlace));
    assert.equal((await finish(wrongPlace, mac.register(body.options, change))).status, 401, JSON.stringify(change));
  }
  assert.equal(tables.admin_passkeys.length, 0);
  forget();

  const owner = browser();
  ({ body } = await setup({ password: secret.password, code: secret.code }, owner));
  const answer = mac.register(body.options);
  assert.equal((await finish(owner, answer, { password: random(15) })).status, 401);
  ({ body } = await setup({ password: secret.password, code: secret.code }, owner));
  assert.equal((await finish(owner, mac.register(body.options))).status, 200);
  assert.equal((await owner.api("devices.read")).body.devices.length, 1);

  // Even with the device gone the used code does not open the door again.
  const [device] = tables.admin_passkeys.splice(0);
  forget();
  assert.equal((await setup({ password: secret.password, code: secret.code })).status, 401);
  tables.admin_passkeys.push(device);
  assert.equal((await setup({ password: secret.password, code: secret.code })).status, 401);
  forget();
});

test("neither the password nor the device is enough alone, and the answer never says which one was wrong", async () => {
  const stranger = authenticator({ origin });
  const cases = { "device only": (options) => ({ response: mac.sign(options), password: random(15) }), "no password": (options) => ({ response: mac.sign(options) }), "password only": () => ({ password: secret.password }), "someone else's device": (options) => ({ password: secret.password, response: stranger.sign(options) }),
    "nothing": () => ({}), "wrong types": () => ({ password: { length: 5 }, response: [1] }) };
  const answers = [];
  for (const [name, make] of Object.entries(cases)) {
    forget();
    const client = browser();
    const { body } = await client.enter("begin");
    const answer = await client.enter("finish", make(body.options));
    assert.equal(answer.status, 401, name);
    assert.ok(!client.jar.has("local-kn-s"), name);
    answers.push(answer.text);
  }
  assert.equal(new Set(answers).size, 1);
  forget();
});

test("a changed, old, borrowed or repeated answer of the device is refused", async () => {
  const changes = { challenge: { challenge: random(32) }, origin: { origin: "https://knazarov.vercel.app.evil.example" }, site: { rpID: "evil.example" }, "no face or finger": { flags: 0x01 }, "counter went back": { counter: 1 } };
  await signIn();
  await signIn();
  for (const [name, change] of Object.entries(changes)) {
    forget();
    const kept = mac.counter;
    const client = browser();
    const { body } = await client.enter("begin");
    assert.equal((await client.enter("finish", { password: secret.password, response: mac.sign(body.options, change) })).status, 401, name);
    mac.counter = kept + 1;
  }
  forget();
  const client = browser();
  let { body } = await client.enter("begin");
  const response = mac.sign(body.options);
  const jar = new Map(client.jar);
  assert.equal((await client.enter("finish", { password: secret.password, response })).status, 200);
  const replay = browser();
  for (const [name, value] of jar) replay.jar.set(name, value);
  assert.equal((await replay.enter("finish", { password: secret.password, response })).status, 401, "repeated");

  const [one, two] = [browser(), browser()];
  ({ body } = await one.enter("begin"));
  await two.enter("begin");
  assert.equal((await two.enter("finish", { password: secret.password, response: mac.sign(body.options) })).status, 401, "another browser");
  ({ body } = await one.enter("begin"));
  tables.admin_challenges.forEach((row) => { row.expires_at = new Date(Date.now() - 1000).toISOString(); });
  assert.equal((await one.enter("finish", { password: secret.password, response: mac.sign(body.options) })).status, 401, "late");
  forget();

  // Twenty answers at the same moment: one sign-in at most.
  const many = browser();
  await signIn(mac, many);
  ({ body } = await many.enter("begin"));
  const same = mac.sign(body.options);
  const copies = Array.from({ length: 20 }, () => { const copy = browser(); for (const [name, value] of many.jar) copy.jar.set(name, value); copy.jar.delete("local-kn-s"); return copy; });
  const results = await Promise.all(copies.map((copy) => copy.enter("finish", { password: secret.password, response: same })));
  assert.ok(results.filter(({ status }) => status === 200).length <= 1);
  forget();
});

test("the session cookie is closed to scripts and other sites, and the database holds only its hash", async () => {
  const client = browser();
  const { body } = await client.enter("begin");
  const answer = await client.enter("finish", { password: secret.password, response: mac.sign(body.options) });
  const cookie = [answer.headers["set-cookie"]].flat().find((line) => line.startsWith("local-kn-s="));
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=strict/i);
  assert.doesNotMatch(cookie, /Domain=/i);
  const token = client.jar.get("local-kn-s");
  const stored = JSON.stringify(tables);
  for (const value of [token, secret.password, secret.code, secret.path]) assert.ok(!stored.includes(value));
  assert.ok(stored.includes(createHash("sha256").update(token).digest("hex")));
  // For the real site the name and the flag make the browser refuse the cookie over plain HTTP.
  const source = readFileSync(path.join(root, "lib/admin/session.ts"), "utf8");
  assert.match(source, /secure \? "__Host-" : "local-"/);
  assert.match(source, /secure: config\.secure/);
});

test("requests from other sites are refused", async () => {
  const client = await signIn();
  const place = { content: structuredClone((await client.api("content.read")).body.content), revision: 0 };
  for (const headers of [{ origin: "https://evil.example" }, { origin: "null" }, { origin: "" }, { "sec-fetch-site": "cross-site" }, { "sec-fetch-site": "same-site" }]) {
    assert.equal((await client.api("content.save", place, headers)).status, 403, JSON.stringify(headers));
  }
  assert.equal((await client.api("content.save", place, { "content-type": "text/plain" })).status, 415);
  assert.equal(tables.portfolio_content.length, 0);
});

test("a session ends after fifteen quiet minutes, after eight hours and when it is closed", async () => {
  const ago = (minutes) => new Date(Date.now() - minutes * 60_000).toISOString();
  for (const change of [{ seen_at: ago(16) }, { expires_at: ago(1) }]) {
    const client = await signIn();
    assert.equal((await client.api("alive")).status, 200);
    Object.assign(tables.admin_sessions.at(-1), change);
    assert.equal((await client.api("content.read")).status, 404, JSON.stringify(change));
  }
  const quiet = await signIn();
  Object.assign(tables.admin_sessions.at(-1), { seen_at: ago(10) });
  await quiet.api("alive");
  assert.ok(Date.parse(tables.admin_sessions.at(-1).seen_at) > Date.now() - 60_000);

  const client = await signIn();
  const jar = new Map(client.jar);
  await client.api("sign.out");
  for (const [name, value] of jar) client.jar.set(name, value);
  assert.equal((await client.api("content.read")).status, 404);

  const [here, there] = [await signIn(), await signIn()];
  assert.equal((await here.api("sign.out.everywhere")).status, 200);
  assert.equal((await there.api("content.read")).status, 404);
});

test("attempts are limited, also when they come together, and a stranger cannot lock the owner out", async () => {
  forget();
  const owner = await signIn();
  const guesser = browser({ address: "10.1.1.1" });
  const results = [];
  for (let turn = 0; turn < 7; turn += 1) results.push((await guesser.enter("finish", { password: random(9) })).status);
  assert.deepEqual(results, [401, 401, 401, 401, 429, 429, 429]);
  // The right answer does not help while waiting.
  const { body } = await guesser.enter("begin");
  const late = await guesser.enter("finish", { password: secret.password, response: mac.sign(body.options) });
  assert.equal(late.status, 429);
  assert.ok(late.body.wait > 0 && late.body.wait <= 3600);

  forget();
  const together = await Promise.all(Array.from({ length: 30 }, () => browser({ address: "10.1.1.2" }).enter("finish", { password: random(9) })));
  assert.ok(together.filter(({ status }) => status === 401).length <= 4);

  // Many addresses at once: the common limit closes the door for unknown browsers, the known one still gets in.
  forget();
  const crowd = [];
  for (let turn = 0; turn < 24; turn += 1) crowd.push((await browser({ address: `10.2.0.${turn}` }).enter("finish", { password: random(9) })).status);
  assert.equal(crowd.at(-1), 429);
  await owner.api("sign.out");
  const again = await owner.enter("begin");
  assert.equal((await owner.enter("finish", { password: secret.password, response: mac.sign(again.body.options) })).status, 200);

  forget();
  const asking = browser({ address: "10.3.0.1" });
  let last;
  for (let turn = 0; turn < 42; turn += 1) last = await asking.enter("begin");
  assert.equal(last.status, 429);
  forget();
});

test("devices are added and removed only after one more confirmation, and the last one stays", async () => {
  const client = await signIn();
  const phone = authenticator({ origin });
  assert.equal((await client.api("device.begin")).body.code, "CONFIRM");
  assert.equal((await confirm(client, phone)).status, 403);
  assert.equal((await client.api("device.begin")).body.code, "CONFIRM");
  assert.equal((await confirm(client)).status, 200);
  const only = tables.admin_passkeys[0].id;
  assert.equal((await client.api("device.remove", { id: only })).status, 409);

  let { body } = await client.api("device.begin");
  const other = await signIn();
  await confirm(other);
  other.jar.set("local-kn-r", client.jar.get("local-kn-r"));
  assert.equal((await other.api("device.finish", { name: "iPhone", response: phone.register(body.options) })).status, 400, "another session");
  ({ body } = await client.api("device.begin"));
  assert.equal((await client.api("device.finish", { name: "iPhone", response: phone.register(body.options) })).status, 200);
  await signIn(phone);
  const { devices } = (await client.api("devices.read")).body;
  assert.deepEqual(devices.map(({ name, current }) => [name, current]), [["Mac", true], ["iPhone", false]]);
  assert.ok(!JSON.stringify(devices).includes("public_key"));

  // Both last devices at the same moment: one of the two removals has to fail.
  const both = await Promise.all(devices.map(({ id }) => client.api("device.remove", { id })));
  assert.ok(both.some(({ status }) => status !== 200));
  assert.ok(tables.admin_passkeys.length >= 1);
  // In the real database the sessions of a device go away together with it.
  tables.admin_passkeys.length = 0;
  tables.admin_sessions.length = 0;
  forget();
  tables.admin_used_codes.length = 0;
  const owner = browser();
  ({ body } = await owner.enter("first.begin", { password: secret.password, code: secret.code }));
  assert.equal((await owner.enter("first.finish", { password: secret.password, code: secret.code, name: "Mac", response: mac.register(body.options) })).status, 200);
  await confirm(owner);
  ({ body } = await owner.api("device.begin"));
  await owner.api("device.finish", { name: "iPhone", response: phone.register(body.options) });
  const later = await signIn(phone);
  const { id } = (await owner.api("devices.read")).body.devices.find(({ name }) => name === "iPhone");
  assert.equal((await owner.api("device.remove", { id })).status, 200);
  assert.equal((await later.api("content.read")).status, 404);
  const removed = browser();
  ({ body } = await removed.enter("begin"));
  assert.equal((await removed.enter("finish", { password: secret.password, response: phone.sign(body.options) })).status, 401);
  forget();
});

test("publishing needs a recent confirmation", async () => {
  const client = await signIn();
  tables.admin_sessions.at(-1).confirmed_at = new Date(Date.now() - 6 * 60_000).toISOString();
  const data = { content: (await client.api("content.read")).body.content, revision: 0 };
  for (const [action, body] of [["content.save", data], ["project.save", {}], ["project.remove", {}], ["picture.save", {}]]) assert.equal((await client.api(action, body)).body.code, "CONFIRM", action);
  assert.equal(tables.portfolio_content.length, 0);
});

const text = async (url) => (await ask("GET", url)).text.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");

test("an edit reaches the pages, a newer one is not overwritten and protected names are refused", async () => {
  // Old tables of the former admin area, even if they are still there, are never asked.
  tables.site_content = [{ id: 1, content: { old: true }, revision: 7 }];
  tables.projects = [{ id: 1, slug: "old-project", title: "Old project" }];
  const client = await signIn();
  const { content, revision } = (await client.api("content.read")).body;
  assert.equal(revision, 0);
  content.locales.ru.heroIntro = "Проверочный текст главной";
  content.locales.ru.contactIntro = "Проверочный текст контактов";
  assert.equal((await client.api("content.save", { content, revision })).status, 200);
  assert.match(await text("/"), /Проверочный текст главной/);
  assert.match(await text("/contact"), /Проверочный текст контактов/);
  assert.equal((await client.api("content.save", { content, revision: 0 })).status, 409);
  assert.equal((await client.api("content.save", { content, revision: 5 })).status, 409);

  const company = ["Innovation", "Capital"].join(" ");
  const bad = structuredClone(content);
  bad.locales.en.about = `I work at ${company}.`;
  const refused = await client.api("content.save", { content: bad, revision: 1 });
  assert.equal(refused.status, 422);
  assert.deepEqual(refused.body.languages, ["en"]);
  // The same text put into the database by hand does not reach the page either.
  tables.portfolio_content[0].content.locales.ru.about = `Я работаю в ${company}.`;
  const home = await text("/");
  assert.doesNotMatch(home, /Проверочный текст главной/);
  assert.equal(home.match(/Innovation Capital/g), null);
  tables.portfolio_content[0].content = { broken: true };
  assert.match(await text("/"), /iPhone/);
  tables.portfolio_content.length = 0;
  assert.doesNotMatch(await text("/projects"), /old-project/);
  const { body: events } = await client.api("activity.read");
  assert.deepEqual(events.map(({ action }) => action).sort(), ["contacts.updated", "profile.updated"]);
  delete tables.site_content;
  delete tables.projects;
});

test("projects are changed, hidden, brought back, added and deleted", async () => {
  const client = await signIn();
  const list = async () => (await client.api("projects.read")).body;
  const find = async (source) => (await list()).find((row) => row.source === source);
  let bino = await find("bino");
  const save = (row, form) => client.api("project.save", { id: row.id, source: row.source, revision: row.revision, form });
  assert.equal((await save(bino, { ...bino.form, title: "Bino Test" })).status, 200);
  assert.match(await text("/"), /Bino Test/);
  assert.match(await text("/projects/bino"), /Bino Test/);
  assert.equal((await save(bino, bino.form)).status, 409, "an older copy");
  bino = await find("bino");
  assert.equal((await client.api("project.remove", { source: "bino", revision: bino.revision })).status, 200);
  assert.equal((await ask("GET", "/projects/bino")).status, 404);
  assert.doesNotMatch(await text("/"), /\/projects\/bino/);
  bino = await find("bino");
  assert.equal(bino.hidden, true);
  assert.equal((await save(bino, bino.form)).status, 200);
  assert.match(await text("/"), /Bino Test/);

  const blank = { ...bino.form, slug: "new-one", title: "New one", github: "", image: "", screen: "", featured: false };
  assert.equal((await save({ source: null, revision: 0 }, { ...blank, slug: "knfinance" })).status, 409);
  assert.equal((await save({ source: null, revision: 0 }, { ...blank, demo: "javascript:alert(1)" })).status, 400);
  assert.equal((await save({ source: null, revision: 0 }, { ...blank, featured: true })).status, 400);
  assert.equal((await save({ source: null, revision: 0 }, { ...blank, github: "https://github.com/Komron-Nazarov/sport-market" })).status, 422);
  assert.equal((await save({ source: null, revision: 0 }, { ...blank, title: ["Innovation", "Capital"].join(" ") })).status, 422);

  const png = Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), Buffer.alloc(40)]);
  const uploaded = await client.api("picture.save", { picture: `data:image/png;base64,${png.toString("base64")}` });
  assert.match(uploaded.body.path, /^\/media\/[0-9a-f-]{36}\.png$/);
  const picture = await ask("GET", uploaded.body.path);
  assert.equal(picture.headers["content-type"], "image/png");
  assert.equal(picture.headers["x-content-type-options"], "nosniff");
  for (const picture of [`data:image/png;base64,${Buffer.from("<svg onload=alert(1)>".repeat(4)).toString("base64")}`, `data:image/svg+xml;base64,${png.toString("base64")}`, `data:image/png;base64,${Buffer.concat([png, Buffer.alloc(3 * 1024 * 1024)]).toString("base64")}`, 5]) {
    assert.equal((await client.api("picture.save", { picture })).status, 400);
  }
  assert.equal((await ask("GET", "/media/../portfolio.png")).status, 404);

  assert.equal((await save({ source: null, revision: 0 }, { ...blank, image: uploaded.body.path })).status, 200);
  assert.match(await text("/projects/new-one"), /New one/);
  const added = (await list()).find((row) => row.form.slug === "new-one");
  assert.equal((await client.api("project.remove", { id: added.id, revision: added.revision })).status, 200);
  assert.equal((await ask("GET", "/projects/new-one")).status, 404);
  tables.portfolio_projects.length = 0;
});

test("without the database nobody gets in and the pages keep their own texts", async () => {
  const client = await signIn();
  const answers = database.listeners("request");
  database.removeAllListeners("request");
  database.on("request", (_request, response) => { response.writeHead(500, { "content-type": "application/json" }); response.end("{}"); });
  try {
    assert.equal((await browser().enter("begin")).status, 503);
    assert.equal((await client.api("content.read")).status, 503);
    assert.equal((await client.api("content.save", {})).status, 503);
    assert.match(await text("/"), /iPhone/);
  } finally {
    database.removeAllListeners("request");
    answers.forEach((listener) => database.on("request", listener));
  }
});

test("secrets stay out of the public files, robots, the map of the site, the log and the journal", async () => {
  const files = readdirSync(path.join(root, ".next/static"), { recursive: true }).map((name) => path.join(root, ".next/static", name)).filter((name) => /\.(js|css|json|map)$/.test(name));
  assert.ok(files.length > 5);
  const bundle = files.map((name) => readFileSync(name, "utf8")).join("\n");
  assert.doesNotMatch(bundle, /ADMIN_PATH|ADMIN_PASSWORD_HASH|ADMIN_SETUP_CODE|SERVICE_ROLE|x-desk-gate|scrypt:/);
  const pages = (await Promise.all(["/", "/projects", "/profile", "/cv", "/contact", "/privacy", "/robots.txt", "/sitemap.xml", "/nothing-here"].map((url) => ask("GET", url)))).map(({ text, raw }) => text + raw.join("\n")).join("\n");
  const journal = JSON.stringify(tables.admin_login_events);
  for (const value of [...Object.values(secret), hash.toString("base64url"), hash.toString("hex")]) {
    for (const [name, place] of Object.entries({ bundle, pages, output, journal })) assert.ok(!place.includes(value), name);
  }
  for (const word of ["admin", "desk", "login"]) assert.ok(!(await ask("GET", "/robots.txt")).text.includes(word) && !(await ask("GET", "/sitemap.xml")).text.includes(word));
  assert.ok(tables.admin_login_events.some(({ result, note }) => result === "refused" && note === "password"));
});

test("on the hosting only the main address opens it, and the cookie works only there over HTTPS", async (t) => {
  forget();
  const host = "knazarov.vercel.app";
  const [live, preview] = [port + 1, port + 2];
  const children = [start(live, { VERCEL: "1", VERCEL_ENV: "production", ADMIN_LOCAL: "1" }), start(preview, { VERCEL: "1", VERCEL_ENV: "preview", ADMIN_LOCAL: "1" })];
  t.after(() => children.forEach((child) => child.kill()));
  await Promise.all([ready(live), ready(preview)]);
  const page = `/${secret.path}`;
  assert.equal((await ask("GET", page, { host }, undefined, live)).status, 200);
  for (const [at, name] of [[live, `localhost:${live}`], [live, "my-portfolio-git-main.vercel.app"], [live, `${host}.evil.example`], [preview, host], [preview, `localhost:${preview}`]]) {
    await looksMissing({ host: name }, at);
  }
  const place = `https://${host}`;
  const key = authenticator({ origin: place, rpID: host });
  const send = (data, cookie = "") => ask("POST", `${page}/enter`, { host, origin: place, "content-type": "application/json", "x-vercel-forwarded-for": "10.9.9.9", cookie }, JSON.stringify(data), live);
  const pair = (answer, name) => [answer.headers["set-cookie"] ?? []].flat().find((line) => line.startsWith(name));
  const [kept, codes] = [tables.admin_passkeys.splice(0), tables.admin_used_codes.splice(0)];
  const first = await send({ do: "first.begin", password: secret.password, code: secret.code });
  const request = pair(first, "__Host-kn-r");
  const local = await send({ do: "first.finish", password: secret.password, code: secret.code, response: key.register(JSON.parse(first.text).options, { origin, rpID: "localhost" }) }, request.split(";")[0]);
  assert.equal(local.status, 401, "an answer made for the local address");
  const second = await send({ do: "first.begin", password: secret.password, code: secret.code });
  const done = await send({ do: "first.finish", password: secret.password, code: secret.code, response: key.register(JSON.parse(second.text).options) }, pair(second, "__Host-kn-r").split(";")[0]);
  assert.equal(done.status, 200, done.text);
  for (const name of ["__Host-kn-s", "__Host-kn-b"]) {
    const line = pair(done, name);
    for (const part of [/; Secure/i, /; HttpOnly/i, /; SameSite=strict/i, /; Path=\/(;|$)/i]) assert.match(line, part, name);
    assert.doesNotMatch(line, /Domain/i);
  }
  tables.admin_passkeys.splice(0, Infinity, ...kept);
  tables.admin_used_codes.splice(0, Infinity, ...codes);
  forget();
});
