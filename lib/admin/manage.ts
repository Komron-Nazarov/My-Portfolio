import "server-only";
import { defaultSiteContent, parseSiteContent, type SiteContent } from "@/app/data/site-content";
import { notifyAdmin } from "@/lib/admin-notification";
import { savePicture } from "@/lib/media";
import { breaksNda, localeBreaksNda } from "@/lib/nda";
import { catalogue, isClosedRepository, type SavedProject } from "@/lib/project-data";
import { parseProject, projectForm } from "@/lib/project-form";
import { must, serverDatabase } from "./db";
import { deviceName, logSignIn } from "./journal";
import { askToRegister, askToSign, checkRegistration, checkSignature, countPasskeys } from "./passkeys";
import { refuse, type Answer, type Call } from "./request";
import { clearCookie, confirmedAgain, findSession, keepAlive, readCookie, recentlyConfirmed, type Session } from "./session";

type Inside = Call & { session: Session };
type Action = { confirm?: "recent" | "again"; run: (call: Inside) => Promise<Answer> };

const newer = () => refuse("A newer revision exists. Reload before saving.", 409);
const now = () => new Date().toISOString();

async function record(action: string, title?: string) {
  must(await serverDatabase().from("portfolio_activity").insert({ occurred_at: now(), action, project_title: title?.slice(0, 160) ?? null }));
}

// Which sections a save touched, for the journal.
function changedSections(before: SiteContent, after: SiteContent) {
  const different = (a: unknown, b: unknown) => JSON.stringify(a) !== JSON.stringify(b);
  const changed = new Set<string>();
  if (different(before.contacts, after.contacts)) changed.add("contacts.updated");
  if (different(before.portrait, after.portrait)) changed.add("profile.updated");
  for (const lang of ["en", "ru", "tj"] as const) {
    const { resume, entries, expertise, contactIntro, ...rest } = before.locales[lang];
    const { resume: resume2, entries: entries2, expertise: expertise2, contactIntro: contactIntro2, ...rest2 } = after.locales[lang];
    if (different(resume, resume2)) changed.add("resume.updated");
    if (different(entries, entries2)) changed.add("journey.updated");
    if (different(expertise, expertise2)) changed.add("specializations.updated");
    if (different(contactIntro, contactIntro2)) changed.add("contacts.updated");
    if (different(rest, rest2)) changed.add("profile.updated");
  }
  return changed;
}

const revisionOf = (value: unknown) => (Number.isSafeInteger(value) && (value as number) >= 0 && (value as number) < 2147483647 ? (value as number) : null);

async function saveContent({ data }: Inside): Promise<Answer> {
  const revision = revisionOf(data.revision);
  if (revision === null) return refuse("Invalid revision.");
  let content;
  try {
    content = parseSiteContent(data.content);
  } catch (error) {
    return refuse(error instanceof Error ? error.message : "Invalid content.");
  }
  const broken = (["ru", "en", "tj"] as const).filter((lang) => localeBreaksNda(content.locales[lang], lang));
  if (broken.length) return refuse("This text names what must not be published about the job. Nothing was saved.", 422, { languages: broken });

  const db = serverDatabase();
  const previous = must(await db.from("portfolio_content").select("content, revision").eq("id", 1).maybeSingle()).data;
  if ((previous?.revision ?? 0) !== revision) return newer();
  const row = { content, revision: revision + 1, updated_at: now() };
  const saved = await (previous
    ? db.from("portfolio_content").update(row).eq("id", 1).eq("revision", revision)
    : db.from("portfolio_content").insert({ id: 1, ...row })).select("revision").maybeSingle();
  if (saved.error?.code === "23505" || (!saved.error && !saved.data)) return newer();
  must(saved);
  // Both sides through the same check, so only real differences are left.
  let before = parseSiteContent(defaultSiteContent);
  try { if (previous) before = parseSiteContent(previous.content); } catch { /* Anything unreadable counts as changed. */ }
  const changed = changedSections(before, content);
  for (const action of changed) await record(action);
  if (changed.has("contacts.updated")) notifyAdmin("Public contacts changed", "The public contact address or social links were changed.");
  return { body: { revision: revision + 1 } };
}

const projectColumns = "id, slug, source, hidden, revision, content";
const readProjects = async () => must(await serverDatabase().from("portfolio_projects").select(projectColumns).order("id", { ascending: false })).data as SavedProject[];

// Every project of the site, also those that are so far only in the code.
async function listProjects(): Promise<Answer> {
  const rows = await readProjects();
  const own = catalogue.map((project) => {
    const row = rows.find(({ source }) => source === project.slug);
    return { source: project.slug, revision: row?.revision ?? 0, hidden: row?.hidden ?? false, changed: !!row && !row.hidden, form: read(row) ?? projectForm(project) };
  });
  const added = rows.filter(({ source }) => !source).map((row) => ({ id: row.id, source: null, revision: row.revision, hidden: row.hidden, changed: true, form: read(row) ?? { ...projectForm(), slug: row.slug, title: row.slug } }));
  return { body: [...own, ...added] };
}
function read(row?: SavedProject) {
  try { return row && parseProject(row.content); } catch { return undefined; }
}

async function saveProject({ data }: Inside): Promise<Answer> {
  const revision = revisionOf(data.revision);
  const source = data.source === null || data.source === undefined ? null : catalogue.find(({ slug }) => slug === data.source)?.slug;
  if (revision === null || source === undefined) return refuse("Could not save the project.");
  let form;
  try {
    form = parseProject(data.form);
  } catch (error) {
    return refuse(error instanceof Error ? error.message : "Could not save the project.");
  }
  if (breaksNda(JSON.stringify(form))) return refuse("This text names what must not be published about the job. Nothing was saved.", 422);
  if (isClosedRepository(form.github)) return refuse("This repository is closed. Remove the link.", 422);

  const db = serverDatabase();
  const rows = await readProjects();
  const row = source ? rows.find((item) => item.source === source) : rows.find((item) => !item.source && item.id === data.id);
  if (!source && data.id !== undefined && !row) return newer();
  if ((row?.revision ?? 0) !== revision) return newer();
  const taken = rows.some((item) => item !== row && !item.hidden && item.slug === form.slug)
    || catalogue.some(({ slug }) => slug === form.slug && slug !== source && !rows.some((item) => item.source === slug && !item.hidden && item.slug !== slug));
  if (taken) return refuse("This slug is already in use.", 409);

  const values = { slug: form.slug, source, hidden: false, content: form, revision: revision + 1, updated_at: now() };
  const saved = await (row
    ? db.from("portfolio_projects").update(values).eq("id", row.id).eq("revision", revision)
    : db.from("portfolio_projects").insert(values)).select("id").maybeSingle();
  if (saved.error?.code === "23505") return refuse("This slug is already in use.", 409);
  must(saved);
  if (!saved.data) return newer();
  await record(row || source ? "project.updated" : "project.published", form.title);
  return {};
}

// A project from the code cannot be deleted from here, so it is hidden and can be brought back.
async function removeProject({ data }: Inside): Promise<Answer> {
  const revision = revisionOf(data.revision);
  const db = serverDatabase();
  const project = typeof data.source === "string" ? catalogue.find(({ slug }) => slug === data.source) : undefined;
  let title: string;
  if (project) {
    const { data: row } = must(await db.from("portfolio_projects").select(projectColumns).eq("source", project.slug).maybeSingle());
    if ((row?.revision ?? 0) !== revision) return newer();
    const values = { hidden: true, revision: revision! + 1, updated_at: now() };
    const saved = await (row
      ? db.from("portfolio_projects").update(values).eq("id", row.id).eq("revision", revision)
      : db.from("portfolio_projects").insert({ slug: project.slug, source: project.slug, content: projectForm(project), ...values })).select("id").maybeSingle();
    if (saved.error?.code === "23505") return newer();
    if (!must(saved).data) return newer();
    title = project.title;
  } else {
    if (!Number.isSafeInteger(data.id)) return refuse("Could not delete the project.");
    const { data: row } = must(await db.from("portfolio_projects").delete().eq("id", data.id as number).is("source", null).eq("revision", revision ?? -1).select("content").maybeSingle());
    if (!row) return newer();
    title = String(row.content?.title ?? "");
  }
  await record("project.deleted", title);
  notifyAdmin("Project deleted", `Project removed from the public portfolio: ${title.slice(0, 160)}`);
  return {};
}

const actions: Record<string, Action> = {
  alive: { run: async () => ({}) },
  "content.read": { run: async () => {
    const { data } = must(await serverDatabase().from("portfolio_content").select("content, revision").eq("id", 1).maybeSingle());
    return { body: data ?? { content: defaultSiteContent, revision: 0 } };
  } },
  "content.save": { confirm: "recent", run: saveContent },
  "projects.read": { run: listProjects },
  "project.save": { confirm: "recent", run: saveProject },
  "project.remove": { confirm: "recent", run: removeProject },
  "picture.save": { confirm: "recent", run: async ({ data }) => {
    const path = typeof data.picture === "string" ? await savePicture(data.picture) : null;
    return path ? { body: { path } } : refuse("Choose a JPG, PNG, WebP, AVIF or GIF under 3 MB.");
  } },
  "activity.read": { run: async () => ({ body: must(await serverDatabase().from("portfolio_activity").select("id, occurred_at, action, project_title").order("id", { ascending: false }).limit(50)).data }) },
  "logins.read": { run: async () => ({ body: must(await serverDatabase().from("admin_login_events").select("id, at, result, device, note").order("id", { ascending: false }).limit(100)).data }) },

  "devices.read": { run: async ({ session, headers }) => {
    const { data } = must(await serverDatabase().from("admin_passkeys").select("id, name, created_at, last_used_at").order("created_at", { ascending: true }));
    return { body: { devices: data!.map((item) => ({ ...item, current: item.id === session.passkey_id })), suggestion: deviceName(headers).split(" · ")[1] } };
  } },
  "device.begin": { confirm: "again", run: async ({ config, session }) => ({ body: { options: await askToRegister(config, "add", session.token_hash) } }) },
  "device.finish": { confirm: "again", run: async ({ config, session, headers, data }) => {
    const name = typeof data.name === "string" ? data.name.replace(/\s+/g, " ").trim().slice(0, 60) : "";
    const device = await checkRegistration(config, "add", data.response, name || deviceName(headers), session.token_hash);
    if (!device) return refuse("The device was not added. Try again.");
    const saved = await serverDatabase().from("admin_passkeys").insert(device);
    if (saved.error?.code === "23505") return refuse("This device is already in the list.", 409);
    must(saved);
    await logSignIn("device_added", headers, device.name);
    notifyAdmin("Device added", "One more device can now open the admin area. If it was not you, remove it and sign out everywhere.");
    return {};
  } },
  "device.remove": { confirm: "again", run: async ({ data, headers }) => {
    const db = serverDatabase();
    if (typeof data.id !== "string" || !/^[0-9a-f-]{36}$/.test(data.id)) return refuse("The device was not found.");
    if (await countPasskeys() < 2) return refuse("The last device cannot be removed: nobody could sign in.", 409);
    const { data: device } = must(await db.from("admin_passkeys").delete().eq("id", data.id).select("*").maybeSingle());
    if (!device) return refuse("The device was not found.");
    // Two removals at the same moment could take both last devices, so the result is checked once more.
    if (await countPasskeys() === 0) {
      must(await db.from("admin_passkeys").insert(device));
      return refuse("The last device cannot be removed: nobody could sign in.", 409);
    }
    must(await db.from("admin_sessions").delete().eq("passkey_id", device.id));
    must(await db.from("admin_browsers").delete().eq("passkey_id", device.id));
    await logSignIn("device_removed", headers, device.name);
    notifyAdmin("Device removed", "A device was removed from the admin area. If it was not you, sign out everywhere and check the list.");
    return {};
  } },

  "confirm.begin": { run: async ({ config, session }) => ({ body: { options: await askToSign(config, "confirm", session.token_hash) } }) },
  "confirm.finish": { run: async ({ config, session, headers, data }) => {
    if (!await checkSignature(config, "confirm", data.response, session.token_hash)) {
      await logSignIn("confirmation_refused", headers);
      return refuse("The device did not confirm. Try again.", 403);
    }
    must(await serverDatabase().from("admin_sessions").update({ confirmed_at: now(), confirmed_again: true }).eq("token_hash", session.token_hash));
    return {};
  } },

  "sign.out": { run: async ({ config, session }) => {
    must(await serverDatabase().from("admin_sessions").delete().eq("token_hash", session.token_hash));
    await clearCookie(config, "session");
    return {};
  } },
  "sign.out.everywhere": { run: async ({ config, headers }) => {
    const db = serverDatabase();
    must(await db.from("admin_sessions").delete().gt("expires_at", "2000-01-01T00:00:00Z"));
    must(await db.from("admin_browsers").delete().gt("expires_at", "2000-01-01T00:00:00Z"));
    await clearCookie(config, "session");
    await logSignIn("signed_out_everywhere", headers);
    return {};
  } },
};

export async function manage(call: Call): Promise<Answer> {
  const session = await findSession(await readCookie(call.config, "session"));
  if (!session) return { status: 404 };
  const { do: name } = call.data;
  const action = typeof name === "string" && Object.hasOwn(actions, name) ? actions[name] : null;
  if (!action) return refuse("Unknown action.");
  if ((action.confirm && !recentlyConfirmed(session)) || (action.confirm === "again" && !confirmedAgain(session))) return refuse("Confirm with the device.", 403, { code: "CONFIRM" });
  await keepAlive(session);
  return action.run({ ...call, session });
}
