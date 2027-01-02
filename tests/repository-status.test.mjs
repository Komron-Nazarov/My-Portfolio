import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import ts from "typescript";

// Runs the TypeScript sources directly: no server and no network.
const root = path.resolve(import.meta.dirname, "..");
function load(file) {
  const unit = { exports: {} };
  const { outputText } = ts.transpileModule(readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  new Function("require", "module", "exports", outputText)((id) => {
    const base = id.startsWith("@/") ? path.join(root, id.slice(2)) : path.resolve(path.dirname(file), id);
    return load([".ts", ".tsx"].map((extension) => base + extension).find(existsSync));
  }, unit, unit.exports);
  return unit.exports;
}

const { askGitHub, keepFor, repositoryChecker } = load(path.join(root, "lib/repository-status.ts"));
const { projectLabel } = load(path.join(root, "app/data/project-explorer.ts"));
const answer = (status, body = {}) => async () => Response.json(body, { status });

test("only a clear answer makes a repository public", async () => {
  assert.equal((await askGitHub("a/b", answer(200, { private: false }))).open, true);
  assert.equal((await askGitHub("a/b", answer(200, { private: true }))).open, false);
  assert.equal((await askGitHub("a/b", answer(200, {}))).open, false);
  assert.equal((await askGitHub("a/b", answer(404))).open, false);
  for (const status of [403, 429, 500]) await assert.rejects(askGitHub("a/b", answer(status)), String(status));
});

test("an answer is kept for six hours, also when GitHub stops answering", async () => {
  let time = 0;
  let requests = 0;
  let works = true;
  const isPublic = repositoryChecker(async () => {
    requests += 1;
    if (!works) throw new Error("No answer.");
    return { open: true, at: time };
  }, undefined, () => time);
  assert.deepEqual(await Promise.all([isPublic("a/b"), isPublic("a/b")]), [true, true]);
  assert.equal(requests, 1);
  works = false;
  time = keepFor - 1;
  assert.equal(await isPublic("a/b"), true);
  assert.equal(requests, 1);
  time = keepFor + 1;
  assert.equal(await isPublic("a/b"), false);
  works = true;
  time += 11 * 60 * 1000;
  assert.equal(await isPublic("a/b"), true);
});

test("labels follow the answer in three languages", () => {
  const personal = { status: "personal", openSource: false };
  assert.equal(projectLabel(personal, "ru"), "Личный проект");
  assert.equal(projectLabel({ ...personal, openSource: true }, "ru"), "Личный проект · открытый код");
  assert.equal(projectLabel({ status: "public-source", openSource: false }, "ru"), "");
});
