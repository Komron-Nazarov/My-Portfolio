import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { randomInt } from "node:crypto";
import test from "node:test";

const base = new URL(process.env.PORTFOLIO_TEST_URL || "http://127.0.0.1:3100");
if (!["127.0.0.1", "localhost", "[::1]"].includes(base.hostname)) {
  throw new Error("Run portfolio smoke tests against a local server.");
}

// The employer is named only in the experience entry and in the CV.
const employer = "ЗАО МДО «Инновация Капитал»";
const companyName = /innovation\s+capital|(?:инновация|инноватсия)\s+капитал/gi;

const leadSlugs = ["knfinance", "tezroute", "bino"];
const catalogueSlugs = [...leadSlugs, "ios-fintech", "processcanvas", "tg-cargo-bot", "my-portfolio"];

const request = (path, options) => fetch(new URL(path, base), options);

async function page(path) {
  const response = await request(path);
  assert.equal(response.status, 200, path);
  const html = await response.text();
  // The flight payload also contains unfiltered data. Inspect rendered HTML.
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
}

test("home retains its public anchors and timeline", async () => {
  const html = await page("/");
  for (const id of ["phone", "work", "journey", "about", "contact"]) {
    assert.ok(html.includes(`id="${id}"`), id);
  }
  assert.doesNotMatch(html, /#system|Специализация/);
  assert.equal(html.match(/role="tab"/g)?.length, 3);
  // First visits render in Russian on the server.
  assert.match(html, /<html lang="ru"/);
  assert.match(html, /С\s2023\sгода/);
});

test("the lead iOS projects open the catalogue and fill the home page in order", async () => {
  const slugs = (html) => [...new Set([...html.matchAll(/href="\/projects\/([a-z0-9-]+)"/g)].map(([, slug]) => slug))];
  assert.deepEqual(slugs(await page("/projects")), catalogueSlugs);
  const home = await page("/");
  const work = home.slice(home.indexOf('id="work"'), home.indexOf('id="journey"'));
  assert.deepEqual(slugs(work), leadSlugs);
  // The label and the link come together or not at all: both depend on the answer of GitHub.
  assert.equal(work.includes("открытый код"), /href="https:\/\/github\.com\/Komron-Nazarov\//.test(work));
  // The private case must not be tied to the current job.
  assert.doesNotMatch(home, /ios-fintech/);
  assert.doesNotMatch(home, /ProcessCanvas|Discipline|Cargo Bot/);
});

test("the employer is named only in the experience entry", async () => {
  for (const [path, className] of [["/", "path-organization"], ["/profile", "studio-profile-organization"], ["/cv", ""]]) {
    const html = (await page(path)).replaceAll("<!-- -->", "");
    const fields = [...html.matchAll(/<(span|p)\b([^>]*)>([^<]*)<\/\1>/g)].filter(([, , attributes, text]) => text.includes(employer) && attributes.includes(className));
    assert.ok(fields.length >= 1, path);
    for (const [, , , text] of fields) assert.equal(text.trim(), employer, path);
    assert.equal(html.match(companyName).length, 1, path);
  }
  for (const path of ["/projects", "/contact", "/terms", "/privacy", ...catalogueSlugs.map((slug) => `/projects/${slug}`)]) {
    assert.doesNotMatch(await page(path), companyName, path);
  }
  const fintechCase = await page("/projects/ios-fintech");
  assert.match(fintechCase, /Коммерческая iOS-разработка в финтехе\. Детали под NDA\./);
  assert.doesNotMatch(fintechCase, /Таджикистан|App Store|2026/);
});

test("explorer supports direct filter URLs and an empty state", async () => {
  const mobile = await page("/projects?category=mobile");
  for (const slug of [...leadSlugs, "ios-fintech"]) assert.match(mobile, new RegExp(`href="/projects/${slug}"`));
  assert.doesNotMatch(mobile, /href="\/projects\/processcanvas"/);
  const ai = await page("/projects?category=ai");
  assert.match(ai, /В этой категории пока нет опубликованных кейсов/);
  const all = await page("/projects?category=unknown");
  for (const slug of catalogueSlugs) {
    assert.match(all, new RegExp(`href="/projects/${slug}"`));
  }
});

test("case routes render distinct evidence and privacy-safe diagrams", async () => {
  for (const [slug, proof] of [
    ["processcanvas", "Прокси API на Next.js"],
    ["tg-cargo-bot", "Обработчики Python / aiogram"],
    ["ios-fintech", "Финансовые сервисы через REST API"],
    ["knfinance", "настоящих денег в приложении нет"],
    ["tezroute", "OpenStreetMap, Overture Maps"],
    ["bino", "Это личный проект в разработке"],
    ["my-portfolio", "Тексты и проекты хранятся вместе с кодом"],
  ]) {
    const html = await page(`/projects/${slug}`);
    assert.ok(html.includes(proof), slug);
    assert.match(html, /Мой вклад/);
    if (slug === "ios-fintech") {
      assert.match(html, /Коммерческий · закрытый/);
      assert.doesNotMatch(html, /View source code|Open demo|Открыть исходный код|Открыть демо|PostgreSQL/);
      assert.doesNotMatch(html, /подготовке приложения к выпуску|prepare the application for release/);
    }
  }
  assert.equal((await request("/projects/missing-case")).status, 404);
  for (const slug of ["discipline-os", "sport-market"]) {
    const retired = await request(`/projects/${slug}`, { redirect: "manual" });
    assert.equal(retired.status, 307, slug);
    assert.equal(new URL(retired.headers.get("location"), base).pathname, "/projects");
  }
});

test("profile, résumé and sitemap have working direct routes", async () => {
  assert.match(await page("/profile"), /href="\/cv"/);
  assert.match(await page("/cv"), /Скачать PDF/);
  const sitemap = await (await request("/sitemap.xml")).text();
  for (const path of ["/profile", "/cv", ...catalogueSlugs.map((slug) => `/projects/${slug}`)]) {
    assert.ok(sitemap.includes(`https://knazarov.vercel.app${path}</loc>`));
  }
});

test("the closed admin addresses answer like any missing page", async () => {
  // Everything that differs between two requests for the same missing page is left out.
  const answer = async (path, options) => {
    const response = await request(path, { redirect: "manual", ...options });
    const headers = Object.fromEntries([...response.headers].filter(([name]) => name !== "date"));
    const nonce = headers["content-security-policy"]?.match(/'nonce-([^']+)'/)?.[1];
    const clean = (text) => (nonce ? text.replaceAll(nonce, "") : text).replace(/\b(?:admin|login|reset-password|nowhere)\b/g, "PATH");
    const body = clean(await response.text());
    return { status: response.status, headers: clean(JSON.stringify(headers)), body };
  };
  for (const method of ["GET", "POST"]) {
    for (const [closed, missing] of [["/admin", "/nowhere"], ["/login", "/nowhere"], ["/reset-password", "/nowhere"], ["/admin/projects", "/nowhere/projects"], ["/api/admin/content", "/api/nowhere/content"], ["/api/admin/activity", "/api/nowhere/activity"], ["/api/admin/projects/1", "/api/nowhere/projects/1"]]) {
      const [a, b] = [await answer(closed, { method }), await answer(missing, { method })];
      assert.equal(a.status, 404, closed);
      assert.deepEqual(a, b, `${method} ${closed}`);
    }
  }
  const lists = await (await request("/robots.txt")).text() + await (await request("/sitemap.xml")).text();
  assert.doesNotMatch(lists, /admin|login|reset-password/);
  for (const path of ["/", "/projects", "/cv", "/contact", "/privacy"]) assert.doesNotMatch(await (await request(path)).text(), /\/(?:admin|login|reset-password)\b/, path);
});

test("the email address is not in the source of any page", async () => {
  for (const path of ["/", "/profile", "/cv", "/contact", "/privacy", "/terms", "/projects", "/sitemap.xml", ...catalogueSlugs.map((slug) => `/projects/${slug}`)]) {
    assert.doesNotMatch(await (await request(path)).text(), /komron7nazarov|gmail\.com|mailto:/i, path);
  }
});

test("contact checks consent, lengths and the number of messages", async () => {
  const response = await request("/api/contact", {
    method: "POST", headers: { "Content-Type": "application/json", Origin: base.origin }, body: "{}",
  });
  assert.equal(response.status, 400);
  const noConsent = await request("/api/contact", {
    method: "POST", headers: { "Content-Type": "application/json", Origin: base.origin },
    body: JSON.stringify({ name: "Test", email: "test@example.com", message: "Test" }),
  });
  assert.equal(noConsent.status, 400);
  assert.equal((await noConsent.json()).error, "Consent is required.");
  // A new address for every run, so the counter starts from zero.
  const client = `203.0.113.${randomInt(1, 255)}:${randomInt(1e9)}`;
  const good = { name: "Test", email: "test@example.com", message: "Test", consent: "yes" };
  const send = (body, type = "application/json") => request("/api/contact", {
    method: "POST", redirect: "manual", headers: { "Content-Type": type, Origin: base.origin, "X-Forwarded-For": client },
    body: type === "application/json" ? JSON.stringify(body) : new URLSearchParams(body).toString(),
  });
  for (const wrong of [{ name: "n".repeat(101) }, { message: "m".repeat(3001) }, { email: "no address" }, { email: "a@b.cc\r\nBcc: x@y.zz" }, { name: "A\r\nBcc: x@y.zz" }, { consent: "no" }]) {
    assert.equal((await send({ ...good, ...wrong })).status, 400, JSON.stringify(wrong).slice(0, 60));
  }
  assert.equal((await send({ ...good, website: "filled by a bot" })).status, 200);
  // Without mail keys a correct message stops right before sending.
  for (let count = 1; count <= 4; count += 1) assert.equal((await send(good)).status, 503, `message ${count}`);
  const plain = await send({ ...good, message: "ж".repeat(3000) }, "application/x-www-form-urlencoded");
  assert.equal(plain.status, 303);
  assert.equal(plain.headers.get("location"), "/contact?form=failed#write");
  const sixth = await send(good);
  assert.equal(sixth.status, 429);
  assert.equal(sixth.headers.get("retry-after"), "3600");
});

test("contact enforces JSON and a bounded request body", async () => {
  const plain = await request("/api/contact", { method: "POST", body: "message" });
  assert.equal(plain.status, 415);

  const oversized = await request("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "x".repeat(30_000) }),
  });
  assert.equal(oversized.status, 413);
});

test("social preview is served as a PNG", async () => {
  const response = await request("/opengraph-image");
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("content-type"), "image/png");
});

test("profile, CV and contact render distinct public experiences", async () => {
  const professional = await page("/profile");
  assert.match(professional, /studio-profile-hero/);
  assert.doesNotMatch(professional, /studio-resume-sheet/);
  const cv = await page("/cv");
  assert.match(cv, /studio-resume-sheet/);
  assert.match(cv, /Образование/);
  assert.doesNotMatch(cv, /studio-profile-hero/);
  const contact = await page("/contact");
  assert.match(contact, /t\.me\/KomronNazarov/);
  // The form is not part of any page: it opens over the page and is loaded only then.
  for (const html of [contact, professional, cv, await page("/")]) {
    assert.doesNotMatch(html, /kn-contact-form|name="message"/);
    assert.match(html, /<a class="modern-write" href="\/contact#write"/);
  }
  const form = await readFile(new URL("../app/components/WriteForm.tsx", import.meta.url), "utf8");
  assert.match(form, /method="post" action="\/api\/contact"/);
  assert.match(form, /type="checkbox"[^>]+required/);
  assert.doesNotMatch(form, /type="checkbox"[^>]+hecked/);
});

test("public pages use a fresh CSP nonce and serve the legal pages", async () => {
  const nonces = [];
  for (const [path, title] of [["/privacy", "Конфиденциальность"], ["/terms", "Условия использования"], ["/cv", "Скачать PDF"]]) {
    const response = await request(path);
    assert.equal(response.status, 200);
    const policy = response.headers.get("content-security-policy");
    assert.match(policy, /frame-ancestors 'none'/);
    for (const [name, value] of [["x-content-type-options", "nosniff"], ["strict-transport-security", "max-age=63072000; includeSubDomains"], ["referrer-policy", "strict-origin-when-cross-origin"], ["cross-origin-opener-policy", "same-origin"], ["x-powered-by", null]]) assert.equal(response.headers.get(name), value, name);
    const scriptPolicy = policy.match(/script-src[^;]+/)[0];
    assert.doesNotMatch(scriptPolicy, /unsafe-inline|unsafe-eval/);
    const nonce = scriptPolicy.match(/'nonce-([^']+)'/)[1];
    nonces.push(nonce);
    const html = await response.text();
    assert.ok(html.includes(title));
    for (const script of html.matchAll(/<script\b[^>]*>/g)) {
      assert.ok(script[0].includes(`nonce="${nonce}"`), path);
    }
  }
  assert.equal(new Set(nonces).size, nonces.length);
});
