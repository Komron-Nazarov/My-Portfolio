import "server-only";
import { notifyAdmin } from "@/lib/admin-notification";
import { same, sha256, type AdminConfig } from "./config";
import { must, serverDatabase } from "./db";
import { logSignIn } from "./journal";
import { mayAsk, startAttempt } from "./limits";
import { passwordMatches } from "./password";
import { askToRegister, askToSign, checkRegistration, checkSignature, countPasskeys } from "./passkeys";
import { refuse, type Answer, type Call } from "./request";
import { knownBrowser, openSession, rememberBrowser } from "./session";

// One answer for a wrong password, a wrong device and a wrong code: it never says which part was right.
const refused = () => refuse("Could not sign in. Check the password and the device.", 401);
const tooMany = (wait: number) => refuse("Too many attempts. Try later.", 429, { wait });

const deviceTitle = (value: unknown) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, 60) : "");
const password = (value: unknown) => (typeof value === "string" && value.length <= 1024 ? value : "");

async function attempt({ config, headers }: Call) {
  // Past this limit nothing is written any more, so nobody can fill the journal.
  if (!await mayAsk(config, headers)) return { wait: 600, succeed: async () => undefined };
  const browser = await knownBrowser(config);
  const started = await startAttempt(config, headers, browser);
  if (started.wait) await logSignIn("too_many", headers);
  return started;
}

async function enter(config: AdminConfig, headers: Headers, passkey: string) {
  const { data } = must(await serverDatabase().from("admin_passkeys").select("name").eq("id", passkey).maybeSingle());
  await openSession(config, passkey);
  await rememberBrowser(config, passkey);
  return String(data?.name ?? "");
}

const actions: Record<string, (call: Call) => Promise<Answer>> = {
  async begin({ config, headers }) {
    if (!await mayAsk(config, headers)) return tooMany(600);
    if (await countPasskeys() === 0) return { body: { first: true } };
    return { body: { options: await askToSign(config, "enter") } };
  },

  async finish(call) {
    const { config, headers, data } = call;
    const started = await attempt(call);
    if (started.wait) return tooMany(started.wait);
    // Both are always checked, so the time of the answer does not show which one failed.
    const [known, passkey] = await Promise.all([passwordMatches(password(data.password), config.passwordHash), checkSignature(config, "enter", data.response)]);
    if (!known || !passkey) {
      await logSignIn("refused", headers, [!known && "password", !passkey && "passkey"].filter(Boolean).join(","));
      return refused();
    }
    await started.succeed();
    await logSignIn("ok", headers, await enter(config, headers, passkey));
    return { body: { ok: true } };
  },

  // The very first device: only while there are none, with the one-time code and the password.
  async "first.begin"(call) {
    const { config, headers, data } = call;
    const started = await attempt(call);
    if (started.wait) return tooMany(started.wait);
    if (!await firstAllowed(call)) {
      await logSignIn("refused", headers, "code");
      return refused();
    }
    await started.succeed();
    return { body: { options: await askToRegister(config, "setup", sha256(String(data.code))) } };
  },

  async "first.finish"(call) {
    const { config, headers, data } = call;
    const started = await attempt(call);
    if (started.wait) return tooMany(started.wait);
    const allowed = await firstAllowed(call);
    const device = await checkRegistration(config, "setup", data.response, deviceTitle(data.name) || "1", sha256(String(data.code)));
    if (!allowed || !device) {
      await logSignIn("refused", headers, "code");
      return refused();
    }
    const db = serverDatabase();
    // The code is unique in the table: of two requests at the same moment only one can use it.
    const used = await db.from("admin_used_codes").insert({ code_hash: config.setupCodeHash, used_at: new Date().toISOString() });
    if (used.error?.code === "23505") return refused();
    must(used);
    must(await db.from("admin_passkeys").insert(device));
    await started.succeed();
    await logSignIn("first_device", headers, await enter(config, headers, device.id));
    notifyAdmin("First device added", "The first device that can open the admin area was added. If it was not you, remove the keys as described in the instruction.");
    return { body: { ok: true } };
  },
};

async function firstAllowed({ config, data }: Call) {
  const known = await passwordMatches(password(data.password), config.passwordHash);
  const code = typeof data.code === "string" && data.code.length <= 200 && !!config.setupCodeHash && same(sha256(data.code.trim()), config.setupCodeHash);
  const [devices, used] = await Promise.all([countPasskeys(), serverDatabase().from("admin_used_codes").select("code_hash").eq("code_hash", config.setupCodeHash ?? "").maybeSingle().then(must)]);
  return known && code && devices === 0 && !used.data;
}

export async function signIn(call: Call) {
  const { do: action } = call.data;
  return typeof action === "string" && Object.hasOwn(actions, action) ? actions[action](call) : refuse("Unknown action.");
}
