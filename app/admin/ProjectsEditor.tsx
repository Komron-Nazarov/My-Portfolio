"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { getSupabase } from "@/lib/supabase";
import { contentLanguages, isHttps, isSafeImage } from "../data/site-content";
import { categories } from "../data/project-explorer";
import type { ProjectEditorial } from "../data/project-editorial";
import { findProjectCase } from "../data/project-cases";
import { projects as sampleProjects } from "../data/projects";
import type { Lang } from "@/src/hooks/useLang";
import type { CaseStudy } from "../types/project";
import ProjectCover, { isRasterDataUrl } from "../components/ProjectCover";

type Row = {
  id: number; slug: string; title: string; description: string; image: string | null;
  stack: string[] | null; github: string | null; demo: string | null; featured: boolean; editorial?: ProjectEditorial | null;
};
type Form = { slug: string; title: string; image: string; stack: string; github: string; demo: string; featured: boolean; editorial: ProjectEditorial };

const blankCase: CaseStudy = { problem: "", contribution: "", implementation: "", decision: "", privacy: "", architecture: [] };
const emptyEditorial: ProjectEditorial = {
  kind: "", year: "", categories: [], descriptions: { en: "", ru: "", tj: "" },
  cases: { en: blankCase, ru: blankCase, tj: blankCase },
};
const blank = { slug: "", title: "", image: "", stack: "", github: "", demo: "", featured: false, editorial: emptyEditorial };
const caseFields = [["problem", "Problem"], ["contribution", "Contribution"], ["implementation", "Implementation"], ["decision", "Engineering decision"], ["privacy", "Public scope"], ["architecture", "Architecture steps, one per line"]] as const;

function seed(row: Row): ProjectEditorial {
  const sample = sampleProjects.find(({ slug }) => slug === row.slug);
  const detail = findProjectCase(row.slug);
  return {
    ...emptyEditorial,
    kind: sample?.kind ?? "", year: sample?.year ?? "",
    categories: detail?.categories ?? [], status: detail?.status,
    descriptions: { en: row.description, ru: sample?.ruDescription ?? "", tj: sample?.tjDescription ?? "" },
    cases: detail?.content ?? emptyEditorial.cases,
  };
}

async function readProjects(): Promise<Row[]> {
  const { data, error } = await getSupabase().from("projects").select("*").order("id", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export default function ProjectsEditor() {
  const [rows, setRows] = useState<Row[]>();
  const [form, setForm] = useState<Form>();
  const [id, setId] = useState<number>();
  const [lang, setLang] = useState<Lang>("en");
  const [busy, setBusy] = useState(false);
  const [loadingFile, setLoadingFile] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    try {
      setRows(await readProjects());
    } catch {
      setError("Could not load projects. Check Supabase permissions.");
    }
  }

  useEffect(() => {
    let active = true;
    void readProjects().then((data) => { if (active) setRows(data); }).catch(() => {
      if (active) setError("Could not load projects. Check Supabase permissions.");
    });
    return () => { active = false; };
  }, []);

  function edit(row?: Row) {
    setError("");
    setNotice("");
    setId(row?.id);
    setLang("en");
    setForm(row ? {
      title: row.title, slug: row.slug, image: row.image ?? "", stack: row.stack?.join(", ") ?? "",
      github: row.github ?? "", demo: row.demo ?? "", featured: row.featured, editorial: row.editorial ?? seed(row),
    } : blank);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || busy || loadingFile) return;
    setError("");
    setNotice("");
    const slug = form.slug.trim();
    const title = form.title.trim();
    const description = form.editorial.descriptions.en.trim();
    const image = form.image.trim();
    const github = form.github.trim();
    const demo = form.demo.trim();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !title || !description) {
      setError("Title, English description and a lowercase slug are required.");
      return;
    }
    if ((image && !isSafeImage(image) && !isRasterDataUrl(image)) || [github, demo].some((url) => url && !isHttps(url))) {
      setError("Use HTTPS URLs, a local image path or an uploaded raster image.");
      return;
    }
    setBusy(true);
    try {
      const payload = {
        slug, title, description, image, github: github || null, demo: demo || null, featured: form.featured,
        stack: [...new Set(form.stack.split(",").map((value) => value.trim()).filter(Boolean))], editorial: form.editorial,
      };
      const table = getSupabase().from("projects");
      const query = id ? table.update(payload).eq("id", id) : table.insert(payload);
      const { data, error } = await query.select("id").maybeSingle();
      if (error || !data) throw new Error(error?.code === "23505" ? "This slug is already in use." : "Could not save. Check the Supabase migration and permissions.");
      await load();
      setForm(undefined);
      setNotice("Project published.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save the project.");
    } finally { setBusy(false); }
  }

  async function remove(row: Row) {
    if (busy || !window.confirm(`Delete “${row.title}” from the portfolio?`)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const { data, error } = await getSupabase().from("projects").delete().eq("id", row.id).select("id").maybeSingle();
      if (error || !data) throw new Error("Could not delete the project.");
      setRows((previous) => previous?.filter(({ id }) => id !== row.id));
      setNotice("Project deleted.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not delete the project.");
    } finally { setBusy(false); }
  }

  function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError("");
    if (!["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"].includes(file.type) || file.size > 3 * 1024 * 1024) {
      setError("Choose a JPG, PNG, WebP, AVIF or GIF under 3 MB.");
      return;
    }
    setLoadingFile(true);
    const reader = new FileReader();
    reader.onload = () => {
      const image = String(reader.result);
      setForm((previous) => previous && { ...previous, image });
    };
    reader.onerror = () => setError("Could not read the image.");
    reader.onloadend = () => setLoadingFile(false);
    reader.readAsDataURL(file);
  }

  function setEditorial(next: Partial<ProjectEditorial>) {
    setForm((previous) => previous && { ...previous, editorial: { ...previous.editorial, ...next } });
  }

  return (
    <section className="admin-block admin-content-editor">
      <div className="admin-content-toolbar"><h2>Project catalog</h2><button type="button" className="admin-primary" onClick={() => edit()} disabled={busy || loadingFile || !!form}>New project</button></div>
      {notice && <p role="status">{notice}</p>}
      {error && <p className="admin-editor-error" role="alert">{error}</p>}
      {form ? (
        <form onSubmit={save}>
          <fieldset disabled={busy}>
            <div className="admin-content-toolbar"><h3>{id ? "Edit project" : "New project"}</h3><button type="button" disabled={loadingFile} onClick={() => { setForm(undefined); setError(""); }}>Close editor</button></div>
            {(["title","slug","stack","github","demo"] as const).map((key) => <label key={key} className="admin-capitalize">{key}<input required={key === "title" || key === "slug"} maxLength={2048} value={form[key]} onChange={(event) => {
              const value = event.target.value;
              setForm((previous) => previous && { ...previous, [key]: value });
            }} /></label>)}
            <label>Image URL or local path<input
              value={isRasterDataUrl(form.image) ? "" : form.image}
              placeholder={isRasterDataUrl(form.image) ? "Image uploaded" : "https://"}
              maxLength={2048}
              onChange={(event) => { const image = event.target.value; setForm((previous) => previous && { ...previous, image }); }}
            /></label>
            <label>Upload image<input type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" onChange={upload} /></label>
            {form.image && <button type="button" disabled={loadingFile} onClick={() => setForm((previous) => previous && { ...previous, image: "" })}>Remove image</button>}
            <div className="admin-project-preview"><ProjectCover project={{ image: form.image, title: form.title }} category={form.editorial.kind} sizes="23rem" /></div>
            <label>Project type<input value={form.editorial.kind} onChange={(event) => setEditorial({ kind: event.target.value })} /></label>
            <label>Year<input value={form.editorial.year} onChange={(event) => setEditorial({ year: event.target.value })} /></label>
            <label>Status<select value={form.editorial.status ?? ""} onChange={(event) => {
              const value = event.target.value;
              setEditorial({ status: value === "private" || value === "public-source" ? value : undefined });
            }}><option value="">Unspecified</option><option value="public-source">Public source</option><option value="private">Private</option></select></label>
            <div className="admin-project-actions" role="group" aria-label="Categories">
              {categories.map((category) => <label key={category}><input type="checkbox" checked={form.editorial.categories.includes(category)} onChange={(event) => setEditorial({ categories: event.target.checked ? [...form.editorial.categories, category] : form.editorial.categories.filter((value) => value !== category) })} />{category}</label>)}
            </div>
            <label className="admin-checkbox"><input type="checkbox" checked={form.featured} onChange={(event) => { const featured = event.target.checked; setForm((previous) => previous && { ...previous, featured }); }} /> Featured on homepage</label>
            <div className="admin-lang" role="group" aria-label="Project language">
              {contentLanguages.map((item) => <button key={item} type="button" aria-pressed={item === lang} onClick={() => setLang(item)}>{item.toUpperCase()}</button>)}
            </div>
            <label>Description<textarea rows={3} value={form.editorial.descriptions[lang]} onChange={(event) => setEditorial({ descriptions: { ...form.editorial.descriptions, [lang]: event.target.value } })} /></label>
            {caseFields.map(([key, label]) => <label key={key}>{label}<textarea rows={3}
              value={key === "architecture" ? form.editorial.cases[lang].architecture?.join("\n") ?? "" : form.editorial.cases[lang][key] ?? ""}
              onChange={(event) => setEditorial({ cases: { ...form.editorial.cases, [lang]: { ...form.editorial.cases[lang], [key]: key === "architecture" ? event.target.value.split("\n") : event.target.value } } })}
            /></label>)}
            <button type="submit" className="admin-primary" disabled={loadingFile}>{busy ? "Saving…" : "Publish project"}</button>
          </fieldset>
        </form>
      ) : rows ? (
        rows.length ? <ul className="admin-project-list">{rows.map((row) => <li className="admin-editable-item" key={row.id}>
          <strong>{row.title}</strong><span>/{row.slug}{row.featured ? " · Featured" : ""}</span>
          <div className="admin-project-actions"><button type="button" disabled={busy} onClick={() => edit(row)}>Edit</button><button type="button" disabled={busy} onClick={() => void remove(row)}>Delete</button></div>
        </li>)}</ul> : <p>No published projects yet.</p>
      ) : !error ? <p role="status">Loading projects…</p> : <button type="button" onClick={() => { setError(""); void load(); }}>Retry</button>}
    </section>
  );
}
