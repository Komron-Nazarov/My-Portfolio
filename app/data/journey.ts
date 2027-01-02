import type { EditableMilestone } from "./site-content";

// Newest first, education last. Older saved content may still hold an "ios" entry, which describes skills and not a period.
export function journeyEntries(entries: EditableMilestone[]) {
  const dated = entries.filter(({ id }) => id !== "ios");
  const work = dated.filter(({ kind }) => kind === "experience").reverse();
  const practice = dated.filter(({ kind }) => kind === "practice").reverse();
  const education = dated.filter(({ kind }) => kind === "education");
  return [...work, ...practice, ...education];
}
