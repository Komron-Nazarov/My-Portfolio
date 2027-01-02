import {
  resumeEntryFields, resumeHeaderFields, type Resume, type ResumeEntry, type ResumeEntryBlock, type ResumeItem,
} from "@/app/data/resume";

export function resumeItemGroup(item: ResumeItem) {
  switch (item.kind) {
    case "block": return "sections";
    case "heading": return `heading-${item.block}`;
    case "summaryText": return "summary-text";
    case "header": return "header";
    case "entry": return `entries-${item.block}`;
    case "field": return `fields-${item.block}-${item.index}`;
    case "point": return `points-${item.block}-${item.index}`;
    case "line": return `lines-${item.block}`;
  }
}

export function resumeItemPosition(resume: Resume, item: ResumeItem) {
  switch (item.kind) {
    case "block": return { index: resume.order.indexOf(item.block), count: resume.order.length };
    case "heading":
    case "summaryText": return { index: 0, count: 1 };
    case "header": {
      const order = resume.headerOrder ?? resumeHeaderFields;
      return { index: order.indexOf(item.field), count: order.length };
    }
    case "entry": return { index: item.index, count: resume[item.block].length };
    case "field": {
      const order = resume[item.block][item.index].order ?? resumeEntryFields;
      return { index: order.indexOf(item.field), count: order.length };
    }
    case "point": return { index: item.line, count: resume[item.block][item.index].detail.split("\n").length };
    case "line": return { index: item.line, count: resume[item.block].split("\n").length };
  }
}

export function resumeItemKey(resume: Resume, item: ResumeItem) {
  return `${resumeItemGroup(item)}-${resumeItemPosition(resume, item).index}`;
}

export function updateResumeEntry(resume: Resume, block: ResumeEntryBlock, index: number, patch: Partial<ResumeEntry>) {
  return { ...resume, [block]: resume[block].map((entry, i) => i === index ? { ...entry, ...patch } : entry) };
}

function move<T>(items: readonly T[], from: number, to: number) {
  const reordered = [...items];
  const [item] = reordered.splice(from, 1);
  reordered.splice(to, 0, item);
  return reordered;
}

function moveScales(scales: (number | null)[] | undefined, from: number, to: number) {
  if (!scales?.length) return scales;
  return move(Array.from({ length: Math.max(scales.length, from + 1, to + 1) }, (_, i) => scales[i] ?? null), from, to);
}

export function reorderResume(resume: Resume, item: ResumeItem, to: number): { resume: Resume; item: ResumeItem } {
  const { index, count } = resumeItemPosition(resume, item);
  if (index === to || to < 0 || to >= count) return { resume, item };
  switch (item.kind) {
    case "heading":
    case "summaryText": return { resume, item };
    case "block": return { resume: { ...resume, order: move(resume.order, index, to) }, item };
    case "header": return { resume: { ...resume, headerOrder: move(resume.headerOrder ?? resumeHeaderFields, index, to) }, item };
    case "entry": return { resume: { ...resume, [item.block]: move(resume[item.block], index, to) }, item: { ...item, index: to } };
    case "field": return {
      resume: updateResumeEntry(resume, item.block, item.index, {
        order: move(resume[item.block][item.index].order ?? resumeEntryFields, index, to),
      }),
      item,
    };
    case "point": return {
      resume: updateResumeEntry(resume, item.block, item.index, {
        detail: move(resume[item.block][item.index].detail.split("\n"), index, to).join("\n"),
        pointScales: moveScales(resume[item.block][item.index].pointScales, index, to),
      }),
      item: { ...item, line: to },
    };
    case "line": return {
      resume: {
        ...resume,
        [item.block]: move(resume[item.block].split("\n"), index, to).join("\n"),
        lineScales: { ...resume.lineScales, [item.block]: moveScales(resume.lineScales?.[item.block], index, to) },
      },
      item: { ...item, line: to },
    };
  }
}
