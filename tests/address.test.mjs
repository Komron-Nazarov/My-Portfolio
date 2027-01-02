import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { get } from "node:http";
import path from "node:path";
import test from "node:test";

const site = "https://knazarov.vercel.app";
const base = new URL(process.env.PORTFOLIO_TEST_URL || "http://localhost:3000");
const manifest = path.resolve(import.meta.dirname, "../.next/routes-manifest.json");
// The rule is part of the build, so it is there only after a build with VERCEL_ENV=production.
const live = existsSync(manifest) && JSON.parse(readFileSync(manifest, "utf8")).redirects.some(({ destination }) => destination.startsWith(site));
const skip = live ? false : "needs a build with VERCEL_ENV=production";

// fetch does not allow another Host, and it would tidy up the path.
const ask = (host, at, headers = {}) => new Promise((resolve, reject) => {
  get({ hostname: base.hostname, port: base.port, path: at, headers: { ...headers, host } }, (response) => {
    response.resume().on("end", () => resolve({ status: response.statusCode, location: response.headers.location }));
  }).on("error", reject);
});

test("any other address leads to the same page of the site", { skip }, async () => {
  const hosts = ["portfolio-git-main.vercel.app", "portfolio-abc123.vercel.app", "www.knazarov.vercel.app", "knazarov.vercel.app.evil.example", "knazarovxvercel.app", "localhost.evil.example"];
  const paths = ["/", "/projects/knfinance?from=cv&x=1", "/cv", "/robots.txt", "/sitemap.xml", "/og.png", "/iphone", "/no-such-page", `/${"a".repeat(40)}`, `/${"a".repeat(40)}/api`, "/desk", "/%D1%82%D0%B5%D1%81%D1%82"];
  for (const host of hosts) for (const at of paths) {
    const { status, location } = await ask(host, at);
    assert.equal(status, 308, `${host}${at}`);
    assert.equal(new URL(location).href, new URL(at, site).href, `${host}${at}`);
  }
});

test("the target cannot be replaced", { skip }, async () => {
  const forged = { "x-forwarded-host": "evil.example", "x-original-host": "evil.example", forwarded: "host=evil.example" };
  for (const at of ["/", "/cv", "//evil.example/x", "/%2F%2Fevil.example", "/\\evil.example", "/@evil.example", "/https://evil.example"]) {
    const { status, location } = await ask("other.vercel.app", at, forged);
    if (status === 308 && location?.startsWith("/")) assert.equal(new URL(location, site).origin, site, at);
    else if (location) assert.equal(new URL(location).origin, site, at);
    else assert.ok(status >= 400, `${at} ${status}`);
  }
});

test("the site itself and a local run are not redirected", { skip }, async () => {
  for (const host of ["knazarov.vercel.app", "KNAZAROV.vercel.app", "localhost:3000", "127.0.0.1:3000"]) {
    assert.equal((await ask(host, "/cv")).status, 200, host);
    assert.equal((await ask(host, "/no-such-page")).status, 404, host);
  }
});

test("pages, the sitemap and robots.txt name one address", async () => {
  const read = async (at) => (await fetch(new URL(at, base))).text();
  for (const at of ["/", "/projects", "/projects/knfinance", "/profile", "/cv", "/contact", "/privacy", "/terms"]) {
    const html = await read(at);
    const named = [...html.matchAll(/<(?:link|meta)[^>]*(?:rel="canonical"|property="og:(?:url|image)"|name="twitter:image")[^>]*>/g)].map(([tag]) => tag.match(/(?:href|content)="([^"]+)"/)[1]);
    assert.ok(named.length >= 2, at);
    assert.ok(html.includes(`<link rel="canonical" href="${at === "/" ? site : site + at}"`), at);
    for (const address of named) assert.equal(new URL(address).origin, site, `${at} ${address}`);
  }
  for (const [, address] of (await read("/sitemap.xml")).matchAll(/<loc>([^<]+)/g)) assert.equal(new URL(address).origin, site);
  assert.match(await read("/robots.txt"), new RegExp(`Sitemap: ${site}/sitemap.xml`));
});
