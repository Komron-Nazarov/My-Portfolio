// Asks GitHub, without a token, whether a repository is public. An answer is kept for six hours.
export const keepFor = 6 * 60 * 60 * 1000;
const retryAfter = 10 * 60 * 1000;
export type Answer = { open: boolean; at: number };

export async function askGitHub(name: string, load: typeof fetch = fetch): Promise<Answer> {
  const response = await load(`https://api.github.com/repos/${name}`, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "portfolio-site" },
    cache: "no-store",
    signal: AbortSignal.timeout(2500),
  });
  if (response.status === 200) return { open: (await response.json())?.private === false, at: Date.now() };
  // A clear "no such public repository" is an answer. A limit or an outage is not.
  if ([401, 404, 410, 451].includes(response.status)) return { open: false, at: Date.now() };
  throw new Error(`GitHub answered ${response.status}.`);
}

// "saved" may answer from a store shared by all servers; "fresh" always asks GitHub.
// Without a valid answer the repository counts as not public.
export function repositoryChecker(fresh: (name: string) => Promise<Answer>, saved = fresh, now = Date.now) {
  const answers = new Map<string, Answer>();
  const failures = new Map<string, number>();
  const running = new Map<string, Promise<boolean>>();
  const valid = (answer?: Answer) => !!answer && now() - answer.at < keepFor;

  async function check(name: string) {
    try {
      let answer = await saved(name);
      if (!valid(answer)) answer = await fresh(name);
      answers.set(name, answer);
      return answer.open;
    } catch {
      failures.set(name, now());
      return false;
    }
  }

  return async (name: string) => {
    const known = answers.get(name);
    if (known && valid(known)) return known.open;
    if (now() - (failures.get(name) ?? -Infinity) < retryAfter) return false;
    const request = running.get(name) ?? check(name).finally(() => running.delete(name));
    running.set(name, request);
    return request;
  };
}
