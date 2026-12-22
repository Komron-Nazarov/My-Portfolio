import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";

const base = new URL(process.env.PORTFOLIO_TEST_URL || "http://127.0.0.1:3100");
if (!["127.0.0.1", "localhost", "[::1]"].includes(base.hostname)) {
  throw new Error("Run portfolio smoke tests against a local server.");
}

// NDA: the employer's name is checked by hash so this public file does not spell it out.
const protectedNames = new Set(["0db71c036d5e2572", "2aad12c943137a7e", "8b89bf80ca692b32"]);
function namesProtectedTerm(html) {
  const words = html.replace(/<[^>]+>/g, " ").toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
  return words.some((word, index) => index > 0 && protectedNames.has(createHash("sha256").update(`${words[index - 1]} ${word}`).digest("hex").slice(0, 16)));
}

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
  // First visits render in Russian on the server.
  assert.match(html, /<html lang="ru"/);
  assert.match(html, /С 2023 года/);
  assert.match(html, /Компания в сфере финансовых услуг \(NDA\)/);
  // NDA: no employer name and no claim that the case or a banking app was published.
  assert.equal(namesProtectedTerm(html), false);
  assert.doesNotMatch(html, /Published a banking app|Опубликовал банковское|банковского приложения в App Store/i);
});

test("explorer supports direct filter URLs and an empty state", async () => {
  const mobile = await page("/projects?category=mobile");
  assert.match(mobile, /href="\/projects\/ios-fintech"/);
  assert.doesNotMatch(mobile, /href="\/projects\/processcanvas"/);
  const ai = await page("/projects?category=ai");
  assert.match(ai, /В этой категории пока нет опубликованных кейсов/);
  const all = await page("/projects?category=unknown");
  for (const slug of ["ios-fintech", "processcanvas", "discipline-os", "tg-cargo-bot"]) {
    assert.match(all, new RegExp(`href="/projects/${slug}"`));
  }
});

test("case routes render distinct evidence and privacy-safe diagrams", async () => {
  for (const [slug, proof] of [
    ["processcanvas", "Прокси API на Next.js"],
    ["discipline-os", "Локальное хранилище браузера"],
    ["tg-cargo-bot", "Обработчики Python / aiogram"],
    ["ios-fintech", "Финансовые сервисы через REST API"],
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
});

test("profile, résumé and sitemap have working direct routes", async () => {
  assert.match(await page("/profile"), /href="\/cv"/);
  assert.match(await page("/cv"), /Распечатать или сохранить в PDF/);
  const sitemap = await (await request("/sitemap.xml")).text();
  for (const path of ["/profile", "/cv", "/projects/ios-fintech"]) {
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
  assert.equal(namesProtectedTerm(cv), false);
  assert.doesNotMatch(cv, /банковское приложение/);
  assert.doesNotMatch(cv, /studio-profile-hero/);
  const contact = await page("/contact");
  assert.match(contact, /Скопировать адрес/);
  assert.match(contact, /kn-contact-form/);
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
