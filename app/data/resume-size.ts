import { resumePhotoWidth, type Resume, type ResumeItem, type ResumeLineScales } from "./resume";

export const resumeTextSize = { min: 60, max: 200, initial: 100 };

export function isPhotoItem(item: ResumeItem) {
  return item.kind === "block" && item.block === "photo";
}

export function resumeItemSize(resume: Resume, item: ResumeItem) {
  switch (item.kind) {
    case "block":
      return item.block === "photo" ? resume.photoWidth ?? resumePhotoWidth.initial : resume.scales?.[item.block];
    case "heading": return resume.scales?.[`heading-${item.block}`];
    case "summaryText": return resume.scales?.summaryText;
    case "header": return resume.scales?.[item.field];
    case "entry": return resume[item.block][item.index]?.scales?.entry;
    case "field": return resume[item.block][item.index]?.scales?.[item.field];
    case "point": return resume[item.block][item.index]?.pointScales?.[item.line] ?? undefined;
    case "line": return resume.lineScales?.[item.block]?.[item.line] ?? undefined;
  }
}

function setKey<K extends string>(source: Partial<Record<K, number>> | undefined, key: K, size: number) {
  const values: Partial<Record<K, number>> = { ...source };
  if (size === resumeTextSize.initial) delete values[key];
  else values[key] = size;
  return values;
}

function setLine(scales: ResumeLineScales | undefined, line: number, size: number) {
  const values = Array.from({ length: Math.max(scales?.length ?? 0, line + 1) }, (_, index) => scales?.[index] ?? null);
  values[line] = size === resumeTextSize.initial ? null : size;
  while (values.length && values.at(-1) === null) values.pop();
  return values;
}

export function resizeResumeItem(resume: Resume, item: ResumeItem, size: number): Resume {
  switch (item.kind) {
    case "block":
      return item.block === "photo" ? { ...resume, photoWidth: size } : { ...resume, scales: setKey(resume.scales, item.block, size) };
    case "heading": return { ...resume, scales: setKey(resume.scales, `heading-${item.block}`, size) };
    case "summaryText": return { ...resume, scales: setKey(resume.scales, "summaryText", size) };
    case "header": return { ...resume, scales: setKey(resume.scales, item.field, size) };
    case "line": return { ...resume, lineScales: { ...resume.lineScales, [item.block]: setLine(resume.lineScales?.[item.block], item.line, size) } };
    default: {
      const entries = resume[item.block].map((entry, index) => {
        if (index !== item.index) return entry;
        if (item.kind === "point") return { ...entry, pointScales: setLine(entry.pointScales, item.line, size) };
        const field = item.kind === "entry" ? "entry" : item.field;
        return { ...entry, scales: setKey(entry.scales, field, size) };
      });
      return { ...resume, [item.block]: entries };
    }
  }
}

export function keepResumeLineScales(before: string, after: string, scales: ResumeLineScales | undefined) {
  if (!scales?.length) return scales;
  const previous = before.split("\n");
  const next = after.split("\n");
  if (previous.length === next.length) return scales;

  const available = new Map<string, ResumeLineScales>();
  previous.forEach((value, index) => {
    const key = value.trim();
    const sizes = available.get(key) ?? [];
    sizes.push(scales[index] ?? null);
    available.set(key, sizes);
  });
  const positions = new Map<string, number>();
  return next.map((value) => {
    const key = value.trim();
    const index = positions.get(key) ?? 0;
    positions.set(key, index + 1);
    return available.get(key)?.[index] ?? null;
  });
}
