import assert from "node:assert/strict";
import test from "node:test";

const base = new URL(process.env.PORTFOLIO_TEST_URL || "http://127.0.0.1:3100");
if (!["127.0.0.1", "localhost", "[::1]"].includes(base.hostname)) {
  throw new Error("Run portfolio smoke tests against a local server.");
}

// NDA: the company may be named only as the employer of the current job, never near a description of its app.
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
  for (const id of ["work", "about", "system", "journey", "contact"]) {
    assert.ok(html.includes(`id="${id}"`), id);
  }
  assert.equal(html.match(/role="tab"/g)?.length, 3);
  // First visits render in Russian on the server.
  assert.match(html, /<html lang="ru"/);
  assert.match(html, /С 2023 года/);
  // NDA: no claim that the case or a banking app was published.
  assert.doesNotMatch(html, /Published a banking app|Опубликовал банковское|банковского приложения в App Store/i);
});

test("the lead iOS projects open the catalogue and fill the home page in order", async () => {
  const slugs = (html) => [...new Set([...html.matchAll(/href="\/projects\/([a-z0-9-]+)"/g)].map(([, slug]) => slug))];
  assert.deepEqual(slugs(await page("/projects")), catalogueSlugs);
  const home = await page("/");
  const work = home.slice(home.indexOf('id="work"'), home.indexOf('id="system"'));
  assert.deepEqual(slugs(work), leadSlugs);
  for (const repository of ["KNFinance", "RoutePlanner", "Bino"]) assert.ok(work.includes(`href="https://github.com/Komron-Nazarov/${repository}"`), repository);
  // The private case must not be tied to the current job.
  assert.doesNotMatch(home, /ios-fintech/);
  assert.doesNotMatch(home, /ProcessCanvas|Discipline|Cargo Bot/);
});

test("the company is named only as the current employer and never next to its app", async () => {
  for (const [path, className] of [["/", "kn-timeline-organization"], ["/profile", "studio-profile-organization"], ["/cv", ""]]) {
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
    ["my-portfolio", "Каталог проектов хранится вместе с кодом"],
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
  assert.match(await page("/cv"), /Распечатать или сохранить в PDF/);
  const sitemap = await (await request("/sitemap.xml")).text();
  for (const path of ["/profile", "/cv", ...catalogueSlugs.map((slug) => `/projects/${slug}`)]) {
    assert.ok(sitemap.includes(`${process.env.NEXT_PUBLIC_SITE_URL || "https://knazarov.vercel.app"}${path}</loc>`));
  }
});

test("admin remains protected and contact rejects incomplete messages", async () => {
  const admin = await request("/admin", { redirect: "manual" });
  assert.equal(admin.status, 307);
  assert.equal(new URL(admin.headers.get("location"), base).pathname, "/login");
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
});

test("contact enforces JSON and a bounded request body", async () => {
  const plain = await request("/api/contact", { method: "POST", body: "message" });
  assert.equal(plain.status, 415);

  const oversized = await request("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: "x".repeat(12_000) }),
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
  assert.doesNotMatch(cv, /банковское приложение/);
  assert.doesNotMatch(cv, /studio-profile-hero/);
  const contact = await page("/contact");
  assert.match(contact, /Скопировать адрес/);
  assert.match(contact, /kn-contact-form/);
  assert.match(contact, /<input[^>]+type="checkbox"[^>]+required/);
  assert.doesNotMatch(contact, /<input[^>]+type="checkbox"[^>]+checked/);
});

test("the content editor API is private and enforces the request boundary", async () => {
  const anonymous = await request("/api/admin/content");
  assert.ok([401, 503].includes(anonymous.status));
  assert.equal(anonymous.headers.get("cache-control"), "private, no-store");
  const wrongOrigin = await request("/api/admin/content", {
    method: "PUT",
    headers: { Origin: "https://example.com", "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(wrongOrigin.status, 403);
  const wrongType = await request("/api/admin/content", { method: "PUT", body: "content" });
  assert.equal(wrongType.status, 415);
});

test("public pages use a fresh CSP nonce and serve the legal pages", async () => {
  const nonces = [];
  for (const [path, title] of [["/privacy", "Privacy Policy"], ["/terms", "Terms of Use"], ["/login", "Admin access"]]) {
    const response = await request(path);
    assert.equal(response.status, 200);
    const policy = response.headers.get("content-security-policy");
    assert.match(policy, /frame-ancestors 'none'/);
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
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

test("activity and deletion endpoints enforce administrator access", async () => {
  const activity = await request("/api/admin/activity");
  assert.ok([401, 503].includes(activity.status));
  assert.equal(activity.headers.get("cache-control"), "private, no-store");
  const deletion = await request("/api/admin/projects/1", { method: "DELETE" });
  assert.ok([401, 503].includes(deletion.status));
  const foreign = await request("/api/admin/projects/1", {
    method: "DELETE", headers: { Origin: "https://example.com" },
  });
  assert.equal(foreign.status, 403);
});
