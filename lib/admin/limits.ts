import "server-only";
import { addressCode, type AdminConfig } from "./config";
import { must, serverDatabase } from "./db";

// Attempts are counted in the database, so all servers share one count. After a few free tries every next one
// has to wait twice as long. A browser that has signed in before has its own count, so a stranger who keeps
// failing can slow down other strangers, but not the owner.
const minute = 60_000;
type Rule = { free: number; longest: number };
const rules: Record<"browser" | "address" | "everyone", Rule> = {
  browser: { free: 5, longest: 15 * minute },
  address: { free: 4, longest: 60 * minute },
  everyone: { free: 20, longest: 15 * minute },
};

const pause = (failures: number, { free, longest }: Rule) => failures < free ? 0 : Math.min(longest, 30_000 * 2 ** (failures - free));

async function write(key: string, now: number) {
  const { data } = must(await serverDatabase().from("admin_attempts").insert({ key_hash: key, at: new Date(now).toISOString() }).select("id").single());
  return data!.id as number;
}

// The attempt is written first and counted after that: many requests at the same moment cannot all be "the first".
export async function startAttempt(config: AdminConfig, headers: Headers, browserHash: string | null) {
  const db = serverDatabase();
  const now = Date.now();
  const keys: [string, Rule][] = browserHash
    ? [[`browser:${browserHash}`, rules.browser]]
    : [[`address:${addressCode(config, headers)}`, rules.address], ["everyone", rules.everyone]];
  const ids: number[] = [];
  let wait = 0;
  for (const [key, rule] of keys) {
    const id = await write(key, now);
    ids.push(id);
    const { data } = must(await db.from("admin_attempts").select("id, at").eq("key_hash", key).lt("id", id)
      .gt("at", new Date(now - 24 * 60 * minute).toISOString()).order("id", { ascending: false }).limit(40));
    const earlier = data as { at: string }[];
    if (earlier.length) wait = Math.max(wait, new Date(earlier[0].at).getTime() + pause(earlier.length, rule) - now);
  }
  // A refused try is not counted, otherwise the waiting would never end.
  if (wait > 0) must(await db.from("admin_attempts").delete().in("id", ids));
  return {
    wait: Math.max(0, Math.ceil(wait / 1000)),
    async succeed() {
      must(await db.from("admin_attempts").delete().eq("key_hash", keys[0][0]));
      must(await db.from("admin_attempts").delete().in("id", ids));
    },
  };
}

// Asking for a sign-in request costs a database row, so it is limited too.
export async function mayAsk(config: AdminConfig, headers: Headers) {
  const db = serverDatabase();
  const now = Date.now();
  const key = `ask:${addressCode(config, headers)}`;
  must(await db.from("admin_attempts").delete().lt("at", new Date(now - 24 * 60 * minute).toISOString()));
  await write(key, now);
  const { data } = must(await db.from("admin_attempts").select("id").eq("key_hash", key).gt("at", new Date(now - 10 * minute).toISOString()).limit(41));
  return data!.length <= 40;
}
