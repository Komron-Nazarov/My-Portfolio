"use client";

import { Fragment, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { contentLanguages } from "@/app/data/site-content";
import { categories, categoryLabels } from "@/app/data/project-explorer";
import type { ProjectEditorial } from "@/app/data/project-editorial";
import { caseFields, parseProject, projectForm, projectStatuses, type ProjectForm } from "@/lib/project-form";
import { call } from "./calls";
import { adminText } from "./copy";
import { useLang, type Lang } from "@/src/hooks/useLang";
import ProjectCover from "@/app/components/ProjectCover";

type Row = { id?: number; source: string | null; revision: number; hidden: boolean; changed: boolean; form: ProjectForm };
// The list of technologies is edited as one line.
type Form = Omit<ProjectForm, "stack"> & { stack: string };

const caseLabels = {
  problem: "Problem", contribution: "Contribution", implementation: "Implementation", decision: "Engineering decision", privacy: "Public scope",
  state: "Current state", next: "Next step", architecture: "Architecture steps, one per line",
} as const;
const statusLabels = { "public-source": "Public source", private: "Private", personal: "Personal project", "personal-dev": "Personal project in development" } as const;
const key = (row: Row) => row.source ?? row.id;

export default function ProjectsEditor() {
  const { lang: interfaceLang } = useLang();
  const t = (text: string) => adminText(interfaceLang, text);
  const [rows, setRows] = useState<Row[]>();
  const [form, setForm] = useState<Form>();
  const [edited, setEdited] = useState<Row>();
  const [lang, setLang] = useState<Lang>("ru");
  const [busy, setBusy] = useState(false);
  const [loadingFile, setLoadingFile] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    try {
      setRows(await call<Row[]>("projects.read"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not load projects.");
    }
  }

  useEffect(() => {
    let active = true;
    void call<Row[]>("projects.read").then((data) => { if (active) setRows(data); }).catch((cause) => {
      if (active) setError(cause instanceof Error ? cause.message : "Could not load projects.");
    });
    return () => { active = false; };
  }, []);

  function edit(row?: Row) {
    setError("");
    setNotice("");
    setEdited(row);
    setLang("ru");
    const form = row?.form ?? projectForm();
    setForm({ ...form, stack: form.stack.join(", ") });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || busy || loadingFile) return;
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const checked = parseProject({ ...form, stack: form.stack.split(",") });
      await call("project.save", { id: edited?.id, source: edited?.source ?? null, revision: edited?.revision ?? 0, form: checked });
      await load();
      setForm(undefined);
      setNotice("Project published.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the project.");
    } finally { setBusy(false); }
  }

  async function remove(row: Row) {
    if (busy || !window.confirm(`${t(row.source ? "Hide this project from the website? It can be brought back." : "Delete this project for good?")} ${row.form.title}`)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await call("project.remove", { id: row.id, source: row.source, revision: row.revision });
      await load();
      setNotice(row.source ? "Project hidden." : "Project deleted.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete the project.");
    } finally { setBusy(false); }
  }

  // Saving the project as it was makes it visible again.
  async function restore(row: Row) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await call("project.save", { id: row.id, source: row.source, revision: row.revision, form: row.form });
      await load();
      setNotice("Project is on the website again.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the project.");
    } finally { setBusy(false); }
  }

  function upload(event: ChangeEvent<HTMLInputElement>, place: "image" | "screen") {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"].includes(file.type) || file.size > 3 * 1024 * 1024) {
      setError("Choose a JPG, PNG, WebP, AVIF or GIF under 3 MB.");
      return;
    }
    setLoadingFile(true);
    const reader = new FileReader();
    reader.onload = () => void call<{ path: string }>("picture.save", { picture: reader.result }).then(({ path }) => {
      setForm((previous) => previous && { ...previous, [place]: path });
    }).catch((cause) => setError(cause instanceof Error ? cause.message : "Could not read the image.")).finally(() => setLoadingFile(false));
    reader.onerror = () => { setError("Could not read the image."); setLoadingFile(false); };
    reader.readAsDataURL(file);
  }

  function setEditorial(next: Partial<ProjectEditorial>) {
    setForm((previous) => previous && { ...previous, editorial: { ...previous.editorial, ...next } });
  }

  return (
    <section className="admin-block admin-content-editor">
      <div className="admin-content-toolbar"><h2>{t("Project catalog")}</h2><button type="button" className="admin-primary" onClick={() => edit()} disabled={busy || loadingFile || !!form}>{t("New project")}</button></div>
      {notice && <p role="status">{t(notice)}</p>}
      {error && <p className="admin-editor-error" role="alert">{t(error)}</p>}
      {form ? (
        <form onSubmit={save}>
          <fieldset disabled={busy}>
            <div className="admin-content-toolbar"><h3>{edited ? t("Edit project") : t("New project")}</h3><button type="button" disabled={loadingFile} onClick={() => { setForm(undefined); setError(""); }}>{t("Close editor")}</button></div>
            {(["title","slug","stack","github","demo"] as const).map((key) => <label key={key} className="admin-capitalize">{t(key)}<input required={key === "title" || key === "slug"} maxLength={2048} value={form[key]} onChange={(event) => {
              const value = event.target.value;
              setForm((previous) => previous && { ...previous, [key]: value });
            }} /></label>)}
            {([["image", "Image URL or local path", "Upload image", "Remove image"], ["screen", "Phone screen for the home page", "Upload phone screen", "Remove phone screen"]] as const).map(([place, label, load, clear]) => <Fragment key={place}>
              <label>{t(label)}<input value={form[place]} placeholder="https://" maxLength={2048} onChange={(event) => { const value = event.target.value; setForm((previous) => previous && { ...previous, [place]: value }); }} /></label>
              <label>{t(load)}<input type="file" disabled={loadingFile} accept="image/png,image/jpeg,image/webp,image/avif,image/gif" onChange={(event) => upload(event, place)} /></label>
              {form[place] && <button type="button" disabled={loadingFile} onClick={() => setForm((previous) => previous && { ...previous, [place]: "" })}>{t(clear)}</button>}
            </Fragment>)}
            {loadingFile && <p role="status">{t("Uploading the image…")}</p>}
            <div className="admin-project-preview"><ProjectCover project={{ image: form.image, title: form.title }} category={form.editorial.kind} sizes="23rem" /></div>
            <label>{t("Project type")}<input value={form.editorial.kind} onChange={(event) => setEditorial({ kind: event.target.value })} /></label>
            <label>{t("Year")}<input value={form.editorial.year} onChange={(event) => setEditorial({ year: event.target.value })} /></label>
            <label>{t("Status")}<select value={form.editorial.status ?? ""} onChange={(event) => {
              setEditorial({ status: projectStatuses.find((item) => item === event.target.value) });
            }}><option value="">{t("Unspecified")}</option>{projectStatuses.map((item) => <option key={item} value={item}>{t(statusLabels[item])}</option>)}</select></label>
            <div className="admin-project-actions" role="group" aria-label={t("Categories")}>
              {categories.map((category) => <label key={category}><input type="checkbox" checked={form.editorial.categories.includes(category)} onChange={(event) => setEditorial({ categories: event.target.checked ? [...form.editorial.categories, category] : form.editorial.categories.filter((value) => value !== category) })} />{categoryLabels[interfaceLang][category]}</label>)}
            </div>
            <label className="admin-checkbox"><input type="checkbox" checked={form.featured} onChange={(event) => { const featured = event.target.checked; setForm((previous) => previous && { ...previous, featured }); }} /> {t("Featured on homepage")}</label>
            <div className="admin-lang" role="group" aria-label={t("Project language")}>
              {contentLanguages.map((item) => <button key={item} type="button" aria-pressed={item === lang} onClick={() => setLang(item)}>{item.toUpperCase()}</button>)}
            </div>
            <label>{t("Description")}<textarea rows={3} value={form.editorial.descriptions[lang]} onChange={(event) => setEditorial({ descriptions: { ...form.editorial.descriptions, [lang]: event.target.value } })} /></label>
            {([...caseFields, "architecture"] as const).map((key) => <label key={key}>{t(caseLabels[key])}<textarea rows={3}
              value={key === "architecture" ? form.editorial.cases[lang].architecture?.join("\n") ?? "" : form.editorial.cases[lang][key] ?? ""}
              onChange={(event) => setEditorial({ cases: { ...form.editorial.cases, [lang]: { ...form.editorial.cases[lang], [key]: key === "architecture" ? event.target.value.split("\n") : event.target.value } } })}
            /></label>)}
            <button type="submit" className="admin-primary" disabled={loadingFile}>{busy ? t("Saving…") : t("Publish project")}</button>
          </fieldset>
        </form>
      ) : rows ? (
        <ul className="admin-project-list">{rows.map((row) => <li className="admin-editable-item" key={key(row)}>
          <strong>{row.form.title}</strong><span>/{row.form.slug}{row.hidden ? ` · ${t("Hidden")}` : row.form.featured ? ` · ${t("Featured")}` : ""}{row.source && row.changed ? ` · ${t("Changed here")}` : ""}</span>
          <div className="admin-project-actions">{row.hidden
            ? <button type="button" disabled={busy} onClick={() => void restore(row)}>{t("Show again")}</button>
            : <><button type="button" disabled={busy} onClick={() => edit(row)}>{t("Edit")}</button><button type="button" disabled={busy} onClick={() => void remove(row)}>{t(row.source ? "Hide" : "Delete")}</button></>}</div>
        </li>)}</ul>
      ) : !error ? <p role="status">{t("Loading projects…")}</p> : <button type="button" onClick={() => { setError(""); void load(); }}>{t("Retry")}</button>}
    </section>
  );
}
