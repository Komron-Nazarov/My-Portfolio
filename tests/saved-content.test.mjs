import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";
import ts from "typescript";

// Runs the two content readers with the real Supabase client and a simulated database answer.
const root = path.resolve(import.meta.dirname, "..");
const fromPackages = createRequire(import.meta.url);

function loader(replacements) {
  const loaded = new Map();
  const load = (file) => {
    if (loaded.has(file)) return loaded.get(file).exports;
    const unit = { exports: {} };
    loaded.set(file, unit);
    const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } });
    new Function("require", "module", "exports", outputText)((id) => {
      if (id in replacements) return replacements[id];
      if (!id.startsWith("@/") && !id.startsWith(".")) return fromPackages(id);
      const base = id.startsWith("@/") ? path.join(root, id.slice(2)) : path.resolve(path.dirname(file), id);
      return load([".ts", ".tsx"].map((extension) => base + extension).find(existsSync));
    }, unit, unit.exports);
    return unit.exports;
  };
  return (file) => load(path.join(root, file));
}

const { defaultSiteContent } = loader({})("app/data/site-content.ts");
const savedContent = structuredClone(defaultSiteContent);
savedContent.locales.ru.heroIntro = "Сохранённый текст из базы";
const savedForm = { slug: "saved-project", title: "Saved project", stack: ["Swift"], github: "https://github.com/example/saved-project", editorial: { categories: [], descriptions: { en: "From the database" }, cases: { en: {}, ru: {}, tj: {} } } };
const savedProject = { id: 1, slug: "saved-project", source: null, hidden: false, revision: 1, content: savedForm };

async function readPages(t, replacements = {}) {
  const requests = [];
  t.mock.method(globalThis, "fetch", async (input) => {
    const url = String(input?.url ?? input);
    requests.push(url);
    return Response.json(url.includes("/portfolio_content") ? [{ content: savedContent }] : [savedProject]);
  });
  const names = ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"];
  const before = names.map((name) => process.env[name]);
  process.env[names[0]] = "http://database.test";
  process.env[names[1]] = "test-key";
  try {
    const load = loader({
      "server-only": {},
      react: { cache: (read) => read },
      "@/lib/repositories": { isPublicRepository: async () => true },
      ...replacements,
    });
    const { getSiteContent } = load("lib/site-content.ts");
    const { getHomeProjects, getProject, getProjects } = load("lib/project-data.ts");
    return {
      heroIntro: (await getSiteContent(true)).locales.ru.heroIntro,
      home: (await getHomeProjects()).map(({ slug }) => slug),
      slugs: (await getProjects()).map(({ slug }) => slug),
      saved: await getProject("saved-project"),
      requests,
    };
  } finally {
    names.forEach((name, index) => { if (before[index] === undefined) delete process.env[name]; else process.env[name] = before[index]; });
  }
}

test("saved texts and projects do not reach the public pages and the database is not asked", async (t) => {
  const pages = await readPages(t);
  const { projects } = loader({})("app/data/projects.ts");
  assert.match(pages.heroIntro, /iPhone/);
  assert.equal(pages.heroIntro, defaultSiteContent.locales.ru.heroIntro);
  assert.deepEqual(pages.slugs, projects.map(({ slug }) => slug));
  assert.equal(pages.saved, undefined);
  assert.deepEqual(pages.requests, []);
});

test("the same answer is used where the admin area is set up", async (t) => {
  const pages = await readPages(t, { "@/lib/content-source": { savedContentEnabled: () => true } });
  assert.equal(pages.heroIntro, savedContent.locales.ru.heroIntro);
  assert.ok(pages.slugs.includes("saved-project"));
  assert.equal(pages.saved?.title, "Saved project");
  assert.ok(pages.requests.some((url) => url.includes("/portfolio_content")) && pages.requests.some((url) => url.includes("/portfolio_projects")));
});
