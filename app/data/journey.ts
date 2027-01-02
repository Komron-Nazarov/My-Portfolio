import type { EditableMilestone } from "./site-content";

// Newest first, education last. The "ios" milestone describes skills rather than a period, so it is
// shown in the specialization and profile sections instead.
export function journeyEntries(entries: EditableMilestone[]) {
  const dated = entries.filter(({ id }) => id !== "ios");
  const work = dated.filter(({ kind }) => kind === "experience").reverse();
  const practice = dated.filter(({ kind }) => kind === "practice").reverse();
  const education = dated.filter(({ kind }) => kind === "education");
  return [...work, ...practice, ...education];
}
