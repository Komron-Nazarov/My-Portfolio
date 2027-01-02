import "server-only";
import { createHash } from "node:crypto";
import { employer } from "@/app/data/profile";
import type { LocalContent } from "@/app/data/site-content";

// Checks text edited in the database against the publishing rules. Names are matched by hash; the employer
// may be named only in the employer field of the current job, and work is described in general terms.
const protectedNames = new Set(["0db71c036d5e2572", "2aad12c943137a7e", "8b89bf80ca692b32"]);
const singleApp = /financial (?:\p{L}+ )?app\b|app for (?:a )?financial|финансов\p{L}* (?:\p{L}+ )?(?:ios-)?приложени|приложени\p{L}* для финансов|барнома\p{L}* молияв|барнома\p{L}* ios барои (?:хизматрасони|ташкилот)/iu;
// The description of the current job stays general.
const namesApp = /\bapps?\b|product|приложени|продукт|барнома(?!соз)|маҳсулот/iu;
const publishedClaim = /published a banking app|опубликовал банковское|публикация банковского|барномаи бонкиро .*нашр|нашри барномаи бонкӣ/i;

export function breaksNda(text: string) {
  if (publishedClaim.test(text)) return true;
  const words = text.toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
  return words.some((word, index) => index > 0 && protectedNames.has(createHash("sha256").update(`${words[index - 1]} ${word}`).digest("hex").slice(0, 16)));
}

// Older saved texts can carry the same employer name, so the job description is checked as well.
export function localeBreaksNda({ entries, resume, ...texts }: LocalContent, lang: keyof typeof employer) {
  const withoutEmployer = <T extends { organization: string }>(items: T[], current: (item: T, index: number) => boolean) =>
    items.map((item, index) => current(item, index) && item.organization === employer[lang] ? { ...item, organization: "" } : item);
  const checked = JSON.stringify({
    ...texts,
    entries: withoutEmployer(entries, ({ id }) => id === "fintech"),
    resume: resume && { ...resume, experience: withoutEmployer(resume.experience, (_, index) => index === 0) },
  });
  const jobDetails = [entries.find(({ id }) => id === "fintech")?.detail, resume?.experience[0]?.detail].join("\n");
  return breaksNda(checked) || singleApp.test(checked) || namesApp.test(jobDetails);
}
