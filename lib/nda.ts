import "server-only";
import { createHash } from "node:crypto";

// NDA guard for content edited in the database. The employer's name is matched by hash, so the public
// repository does not spell it out; claims that the specific case was published are matched as text.
const protectedNames = new Set(["0db71c036d5e2572", "2aad12c943137a7e", "8b89bf80ca692b32"]);
const publishedClaim = /published a banking app|опубликовал банковское|публикация банковского|барномаи бонкиро .*нашр|нашри барномаи бонкӣ/i;

export function breaksNda(text: string) {
  if (publishedClaim.test(text)) return true;
  const words = text.toLowerCase().split(/[^\p{L}]+/u).filter(Boolean);
  return words.some((word, index) => index > 0 && protectedNames.has(createHash("sha256").update(`${words[index - 1]} ${word}`).digest("hex").slice(0, 16)));
}
