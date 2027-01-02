"use client";

import { useRef, useState, type DragEvent } from "react";
import type { Lang } from "@/src/hooks/useLang";
import ResumeSheet from "@/app/components/ResumeSheet";
import {
  resumeContactValue, resumeHeaderFields, resumeLabels, resumePhotoWidth, type Resume, type ResumeHeaderField, type ResumeItem,
} from "@/app/data/resume";
import { isPhotoItem, keepResumeLineScales, resizeResumeItem, resumeItemSize, resumeTextSize } from "@/app/data/resume-size";
import { getResume, type SiteContent } from "@/app/data/site-content";
import { adminText } from "./copy";
import ResumePhotoEditor from "./ResumePhotoEditor";
import { reorderResume, resumeItemGroup, resumeItemKey, resumeItemPosition, updateResumeEntry } from "./resume-order";

const fieldLabels = {
  name: "Full name", role: "Professional title", location: "Location",
  email: "Email address", linkedin: "LinkedIn URL", github: "GitHub URL",
  title: "title", period: "period", organization: "organization", detail: "Bullet points, one per line",
};

export default function ResumeEditor({ content, lang, interfaceLang, onChange, onUploadActivity }: {
  content: SiteContent;
  lang: Lang;
  interfaceLang: Lang;
  onChange: (update: (resume: Resume) => Resume) => void;
  onUploadActivity: (delta: number) => void;
}) {
  const [selected, setSelected] = useState<ResumeItem | null>(null);
  const dragging = useRef<ResumeItem | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [sizeDraft, setSizeDraft] = useState<string | null>(null);
  const resizing = useRef<{ pointer: number; x: number; y: number; initial: number; last: number } | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const resume = getResume(content.locales[lang], lang);
  const labels = resumeLabels[interfaceLang];
  const t = (text: string) => adminText(interfaceLang, text);
  const activeKey = selected && resumeItemKey(resume, selected);

  function patch(values: Partial<Resume>) {
    onChange((old) => ({ ...old, ...values }));
  }

  function select(item: ResumeItem, showPanel = false) {
    if (panel.current?.closest("fieldset:disabled")) return;
    setSelected(item);
    setSizeDraft(null);
    if (showPanel) panel.current?.scrollIntoView({ block: "nearest" });
  }

  function move(item: ResumeItem, to: number) {
    const next = reorderResume(resume, item, to);
    if (next.resume === resume) return;
    onChange(() => next.resume);
    setSelected(next.item);
  }

  function clearDrag() {
    dragging.current = null;
    setTarget(null);
  }

  function dragProps(item: ResumeItem) {
    const key = resumeItemKey(resume, item);
    return {
      "data-resume-item": key,
      "data-drop-target": target === key ? "true" : undefined,
      onDragStart(event: DragEvent<HTMLElement>) {
        event.stopPropagation();
        if (event.currentTarget.closest("fieldset:disabled")) {
          event.preventDefault();
          return;
        }
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", key);
        dragging.current = item;
      },
      onDragOver(event: DragEvent<HTMLElement>) {
        const from = dragging.current;
        if (!from || resumeItemGroup(from) !== resumeItemGroup(item)) return;
        event.stopPropagation();
        if (key === resumeItemKey(resume, from)) {
          setTarget(null);
          return;
        }
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        setTarget(key);
      },
      onDrop(event: DragEvent<HTMLElement>) {
        const from = dragging.current;
        if (!from || resumeItemGroup(from) !== resumeItemGroup(item)) return;
        event.stopPropagation();
        event.preventDefault();
        const { index } = resumeItemPosition(resume, item);
        move(from, index);
        clearDrag();
      },
      onDragEnd(event: DragEvent<HTMLElement>) {
        event.stopPropagation();
        clearDrag();
      },
    };
  }

  function itemLabel(item: ResumeItem) {
    switch (item.kind) {
      case "block": return resume.headings?.[item.block] || labels[item.block];
      case "heading": return t("Section heading");
      case "summaryText": return t("CV summary");
      case "header":
      case "field": return t(fieldLabels[item.field]);
      case "entry": return resume[item.block][item.index].title || t("New entry");
      case "point":
      case "line": return t("Text line");
    }
  }

  function moveButtons(item: ResumeItem) {
    const { index, count } = resumeItemPosition(resume, item);
    const name = itemLabel(item);
    return <>
      <button type="button" aria-label={`${name}: ${t("Move up")}`} disabled={index === 0} onClick={() => move(item, index - 1)}>↑</button>
      <button type="button" aria-label={`${name}: ${t("Move down")}`} disabled={index === count - 1} onClick={() => move(item, index + 1)}>↓</button>
    </>;
  }

  function changeSize(item: ResumeItem, value: number) {
    const { min, max } = isPhotoItem(item) ? resumePhotoWidth : resumeTextSize;
    if (!Number.isFinite(value)) return;
    const size = Math.min(max, Math.max(min, Math.round(value)));
    onChange((old) => resizeResumeItem(old, item, size));
  }

  function sizeControls(item: ResumeItem) {
    if (isPhotoItem(item)) return null;
    const size = resumeItemSize(resume, item) ?? resumeTextSize.initial;
    return <div className="resume-size-controls">
      <label>{t("Size (%)")}
        <input type="number" min={resumeTextSize.min} max={resumeTextSize.max} step={1} inputMode="numeric"
          value={sizeDraft ?? size} onChange={(event) => setSizeDraft(event.target.value)}
          onBlur={() => {
            if (sizeDraft?.trim()) changeSize(item, Number(sizeDraft));
            setSizeDraft(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              event.currentTarget.blur();
            }
          }} />
      </label>
      <button type="button" disabled={size === resumeTextSize.initial} onClick={() => changeSize(item, resumeTextSize.initial)}>{t("Reset size")}</button>
    </div>;
  }

  function resizeHandle(item: ResumeItem) {
    if (activeKey !== resumeItemKey(resume, item)) return null;
    const initial = resumeItemSize(resume, item) ?? resumeTextSize.initial;
    return <button type="button" className="resume-resize-handle" draggable={false}
      aria-label={`${t("Resize")}: ${itemLabel(item)}`} title={t("Drag to resize")}
      onClick={(event) => event.stopPropagation()}
      onDragStart={(event) => { event.preventDefault(); event.stopPropagation(); }}
      onPointerDown={(event) => {
        if (event.button !== 0 || resizing.current) return;
        event.stopPropagation();
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        resizing.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY, initial, last: initial };
      }}
      onPointerMove={(event) => {
        const drag = resizing.current;
        if (!drag || drag.pointer !== event.pointerId) return;
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        const value = drag.initial + Math.round(Math.abs(dx) >= Math.abs(dy) ? dx : dy);
        if (value === drag.last) return;
        drag.last = value;
        changeSize(item, value);
      }}
      onLostPointerCapture={() => { resizing.current = null; }}
      onKeyDown={(event) => {
        const direction = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
        if (!direction) return;
        event.preventDefault();
        event.stopPropagation();
        changeSize(item, initial + direction * (event.shiftKey ? 10 : 1));
      }}>↘</button>;
  }

  function headerInput(field: ResumeHeaderField) {
    const label = t(fieldLabels[field]);
    if (field === "name" || field === "role" || field === "location") {
      return <label key={field}>{label}<input value={resume[field]} onChange={(event) => patch({ [field]: event.target.value })} /></label>;
    }
    return <label key={field}>{label}
      <input type={field === "email" ? "email" : "url"} value={resumeContactValue(resume, content.contacts, field)}
        onChange={(event) => patch({ contactOverrides: { ...resume.contactOverrides, [field]: event.target.value } })} />
    </label>;
  }

  function entryInput(item: Extract<ResumeItem, { kind: "field" }>) {
    const { block, index, field } = item;
    const entry = resume[block][index];
    const label = t(fieldLabels[field]);
    function change(value: string) {
      onChange((old) => updateResumeEntry(old, block, index, {
        [field]: value,
        ...(field === "detail" && { pointScales: keepResumeLineScales(entry.detail, value, entry.pointScales) }),
      }));
    }
    return field === "detail"
      ? <label key={field}>{label}<textarea rows={4} value={entry[field]} onChange={(event) => change(event.target.value)} /></label>
      : <label key={field} className="admin-capitalize">{label}<input value={entry[field]} onChange={(event) => change(event.target.value)} /></label>;
  }

  function lineInput(item: Extract<ResumeItem, { kind: "line" | "point" }>) {
    const text = item.kind === "line" ? resume[item.block] : resume[item.block][item.index].detail;
    const lines = text.split("\n");
    return <label>{t("Text line")}
      <input value={lines[item.line] ?? ""} onChange={(event) => {
        lines[item.line] = event.target.value;
        const value = lines.join("\n");
        if (item.kind === "line") patch({ [item.block]: value });
        else onChange((old) => updateResumeEntry(old, item.block, item.index, { detail: value }));
      }} />
    </label>;
  }

  function renderFields(item: ResumeItem | null) {
    if (!item) return (resume.headerOrder ?? resumeHeaderFields).map(headerInput);
    switch (item.kind) {
      case "heading": return headingInput(item.block);
      case "summaryText": return <label>{t("CV summary")}
        <textarea rows={5} value={resume.summary} onChange={(event) => patch({ summary: event.target.value })} />
      </label>;
      case "header": return headerInput(item.field);
      case "field": return entryInput(item);
      case "point":
      case "line": return lineInput(item);
      case "entry": {
        const { block, index } = item;
        return <>
          {(["title", "organization", "period", "detail"] as const).map((field) => entryInput({ kind: "field", block, index, field }))}
          <button type="button" onClick={() => {
            patch({ [block]: resume[block].filter((_, i) => i !== index) });
            setSelected({ kind: "block", block });
          }}>{t("Remove entry")}</button>
        </>;
      }
      case "block": {
        const { block } = item;
        if (block === "photo") return <ResumePhotoEditor resume={resume} lang={interfaceLang} onUploadActivity={onUploadActivity}
          onChange={(values, showPhoto) => onChange((old) => ({
            ...old, ...values, ...(showPhoto && { hidden: old.hidden.filter((id) => id !== "photo") }),
          }))} />;
        return <>
          {headingInput(block)}
          {block === "summary" || block === "skills" || block === "languages" ? (
            <label>{t(block === "summary" ? "CV summary" : "One item per line")}
              <textarea rows={5} value={resume[block]} onChange={(event) => {
                const value = event.target.value;
                patch({
                  [block]: value,
                  ...(block !== "summary" && { lineScales: {
                    ...resume.lineScales, [block]: keepResumeLineScales(resume[block], value, resume.lineScales?.[block]),
                  } }),
                });
              }} />
            </label>
          ) : (
            <>
              {resume[block].map((entry, index) => {
                const row: ResumeItem = { kind: "entry", block, index };
                return <div className="resume-editor-entry-row" key={index} {...dragProps(row)}>
                  <button type="button" className="resume-editor-block" draggable onClick={() => select(row)}>{entry.title || t("New entry")}</button>
                  {moveButtons(row)}
                </div>;
              })}
              <button type="button" disabled={resume[block].length >= 60} onClick={() => {
                const index = resume[block].length;
                patch({ [block]: [...resume[block], { title: "", organization: "", period: "", detail: "" }] });
                setSelected({ kind: "entry", block, index });
              }}>{t("Add entry")}</button>
            </>
          )}
        </>;
      }
    }
  }

  function headingInput(block: Resume["order"][number]) {
    return <label>{t("Section heading")}
      <input value={resume.headings?.[block] ?? ""} placeholder={resumeLabels[lang][block]}
        onChange={(event) => patch({ headings: { ...resume.headings, [block]: event.target.value } })} />
    </label>;
  }

  return (
    <div className="resume-editor">
      <div className="resume-editor-sidebar">
        <div className="resume-editor-outline">
          <h2>{t("Resume layout")}</h2>
          <p>{t("Click an element to edit it. Drag elements within their group, or use the arrows.")}</p>
          <button type="button" aria-pressed={!selected || selected.kind === "header"} onClick={() => setSelected(null)}>{t("Header")}</button>
          <ol>
            {resume.order.map((block) => {
              const item: ResumeItem = { kind: "block", block };
              const name = itemLabel(item);
              return <li key={block} {...dragProps(item)}>
                <button className="resume-editor-block" type="button" draggable
                  aria-pressed={selected && "block" in selected && selected.block === block ? true : false}
                  onClick={() => select(item)}>
                  <span aria-hidden="true">⠿</span> {name}
                </button>
                {moveButtons(item)}
                <label className="resume-editor-visibility" title={t("Show block")}>
                  <input type="checkbox" aria-label={`${t("Show block")}: ${name}`} checked={!resume.hidden.includes(block)} onChange={(event) => {
                    patch({ hidden: event.target.checked ? resume.hidden.filter((id) => id !== block) : [...resume.hidden, block] });
                  }} />
                </label>
              </li>;
            })}
          </ol>
        </div>
        <div className="resume-editor-fields" ref={panel}>
          <div className="resume-editor-field-heading">
            <h2>{selected ? itemLabel(selected) : t("Header")}</h2>
            {selected && resumeItemPosition(resume, selected).count > 1 && selected.kind !== "block" && moveButtons(selected)}
          </div>
          {selected && sizeControls(selected)}
          {selected && selected.kind !== "block" && <button type="button" onClick={() => {
            if (selected.kind === "field" || selected.kind === "point") {
              setSelected({ kind: "entry", block: selected.block, index: selected.index });
            } else setSelected("block" in selected ? { kind: "block", block: selected.block } : null);
          }}>{t("Edit containing group")}</button>}
          {renderFields(selected)}
        </div>
      </div>

      <section className="resume-editor-preview" aria-label={t("Live preview")}>
        <h2>{t("Live preview")}</h2>
        <ResumeSheet resume={resume} content={content} lang={lang} preview={{
          resizeHandle,
          props: (item) => {
            const isGroup = item.kind === "block" || item.kind === "entry" || (item.kind === "field" && item.field === "detail");
            const sortable = item.kind !== "heading" && item.kind !== "summaryText";
            return {
              ...(sortable ? dragProps(item) : { "data-resume-item": resumeItemKey(resume, item) }),
              draggable: sortable && !isGroup,
              tabIndex: isGroup ? undefined : 0,
              "aria-current": activeKey === resumeItemKey(resume, item) ? "true" : undefined,
              onClick: (event) => {
                event.stopPropagation();
                select(item, true);
              },
              onKeyDown: (event) => {
                if (event.target !== event.currentTarget || (event.key !== "Enter" && event.key !== " ")) return;
                event.preventDefault();
                event.stopPropagation();
                select(item, true);
              },
            };
          },
          handle: (item) => <button className="resume-preview-handle" type="button" draggable
            aria-label={`${t("Select or drag")}: ${itemLabel(item)}`}
            onClick={(event) => {
              event.stopPropagation();
              select(item, true);
            }}>⠿</button>,
        }} />
      </section>
    </div>
  );
}
