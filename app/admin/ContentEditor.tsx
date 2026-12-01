"use client";

import { useEffect, useState, type FormEvent } from "react";
import BrandLoader from "../components/BrandLoader";
import { adminText } from "./copy";
import { useLang, type Lang } from "@/src/hooks/useLang";
import { contentLanguages, getResume, milestoneKinds, parseSiteContent, type LocalContent, type SiteContent } from "../data/site-content";
import ResumeEditor from "./ResumeEditor";

export type EditorSection = "Profile & CV" | "Resume" | "Journey & Education" | "Specializations" | "Contacts";
type Snapshot = { content: SiteContent; revision: number };
const profileFields = [
  ["name", "Full name"], ["role", "Professional title"], ["location", "Location"],
  ["tagline", "Hero specialty line"], ["heroIntro", "Hero introduction"],
  ["about", "About section"], ["summary", "Professional profile introduction"],
] as const;
const contactFields = [["email", "Email address"], ["github", "GitHub URL"], ["linkedin", "LinkedIn URL"], ["telegram", "Telegram URL"], ["instagram", "Instagram URL"]] as const;

export default function ContentEditor({ section }: { section: EditorSection }) {
  const { lang: interfaceLang } = useLang();
  const t = (text: string) => adminText(interfaceLang, text);
  const [storageMissing, setStorageMissing] = useState(false);
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [lang, setLang] = useState<Lang>("en");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [photoUploads, setPhotoUploads] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/admin/content", { signal: controller.signal });
        const payload = await response.json();
        if (!response.ok) {
          setStorageMissing(payload.code === "CONTENT_SCHEMA_MISSING");
          throw new Error(payload.error || "Could not load content.");
        }
        setStorageMissing(false);
        setSnapshot({ content: parseSiteContent(payload.content), revision: payload.revision });
        setDirty(false);
      } catch (cause) {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Could not load content.");
      }
    }
    void load();
    return () => controller.abort();
  }, [reload]);

  function update(transform: (content: SiteContent) => SiteContent) {
    setDirty(true);
    setNotice("");
    setSnapshot((previous) => previous && { ...previous, content: transform(previous.content) });
  }

  function updateLocale(transform: (content: LocalContent) => LocalContent) {
    update((content) => ({ ...content, locales: { ...content.locales, [lang]: transform(content.locales[lang]) } }));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!snapshot || busy || photoUploads > 0) return;
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const content = parseSiteContent(snapshot.content);
      const response = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, revision: snapshot.revision }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Could not publish content.");
      setSnapshot({ content, revision: payload.revision });
      setDirty(false);
      setNotice("Published to the website.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not publish content.");
    } finally {
      setBusy(false);
    }
  }

  function refresh() {
    if (dirty && !window.confirm(t("Discard unsaved changes and reload?"))) return;
    setError("");
    setNotice("");
    setReload((value) => value + 1);
  }

  if (!snapshot) return <div className="admin-block admin-content-editor">
    <p className="admin-loading-status" role={error ? "alert" : "status"}>{!error && <BrandLoader compact />}{t(error || "Loading content…")}</p>
    {storageMissing && <p>{t("Apply the portfolio editor migration in Supabase, then retry.")} <a href="https://supabase.com/dashboard/project/ylcrmbfuyuvmnupedoks/sql/new" target="_blank" rel="noopener noreferrer">{t("Open Supabase SQL Editor")}</a></p>}
    {error && <button className="admin-primary" type="button" onClick={refresh}>{t("Retry")}</button>}
  </div>;

  const content = snapshot.content;
  const current = content.locales[lang];
  return (
    <form className="admin-block admin-content-editor" onSubmit={save}>
      <div className="admin-content-toolbar">
        <div className="admin-lang" role="group" aria-label={t("Content language")}>
          {contentLanguages.map((item) => <button key={item} type="button" aria-pressed={lang === item} onClick={() => setLang(item)}>{item.toUpperCase()}</button>)}
        </div>
        <div><button type="button" onClick={refresh} disabled={busy || photoUploads > 0}>{t("Reload")}</button><button type="submit" className="admin-primary" disabled={busy || photoUploads > 0 || !dirty}>{busy && <BrandLoader compact />}{busy ? t("Publishing…") : t("Publish changes")}</button></div>
      </div>
      <p role="status">{t(notice || (dirty ? "Unsaved changes" : ""))}</p>
      {error && <p className="admin-editor-error" role="alert">{t(error)}</p>}

      <fieldset disabled={busy}>
        {section === "Resume" && (
          <ResumeEditor key={lang} content={content} lang={lang} interfaceLang={interfaceLang}
            onChange={(change) => updateLocale((old) => ({ ...old, resume: change(getResume(old, lang)) }))}
            onUploadActivity={(delta) => setPhotoUploads((value) => value + delta)} />
        )}
        {section === "Profile & CV" && <>
          <label>{t("Portrait URL or local path")}<input value={content.portrait} onChange={(event) => {
            const portrait = event.target.value;
            update((old) => ({ ...old, portrait }));
          }} /></label>
          {profileFields.map(([key, label], index) => <label key={key}>{t(label)}{
            index >= 4
              ? <textarea rows={3} value={current[key]} onChange={(event) => updateLocale((old) => ({ ...old, [key]: event.target.value }))} />
              : <input value={current[key]} onChange={(event) => updateLocale((old) => ({ ...old, [key]: event.target.value }))} />
          }</label>)}
        </>}

        {section === "Contacts" && <>
          {contactFields.map(([key, label]) => <label key={key}>{t(label)}<input
            value={key === "email" ? content.contacts.email.replace(/^mailto:/, "") : content.contacts[key]}
            onChange={(event) => {
              const value = event.target.value;
              update((old) => ({ ...old, contacts: { ...old.contacts, [key]: key === "email" ? `mailto:${value}` : value } }));
            }}
          /></label>)}
          <label>{t("Introduction on the contact page")}<textarea rows={3} value={current.contactIntro} onChange={(event) => updateLocale((old) => ({ ...old, contactIntro: event.target.value }))} /></label>
        </>}

        {section === "Journey & Education" && <>
          {current.entries.map((entry, index) => (
            <div className="admin-editable-item" key={entry.id}>
              <div className="admin-item-actions">
                <strong>{entry.title || t("New milestone")}</strong>
                <button type="button" disabled={index === 0} onClick={() => updateLocale((old) => {
                  const entries = [...old.entries];
                  [entries[index - 1], entries[index]] = [entries[index], entries[index - 1]];
                  return { ...old, entries };
                })}>{t("Move up")}</button>
                <button type="button" onClick={() => updateLocale((old) => ({ ...old, entries: old.entries.filter((item) => item.id !== entry.id) }))}>{t("Remove")}</button>
              </div>
              <label>{t("Type")}<select value={entry.kind} onChange={(event) => {
                const kind = milestoneKinds.find((item) => item === event.target.value) ?? "practice";
                updateLocale((old) => ({ ...old, entries: old.entries.map((item) => item.id === entry.id ? { ...item, kind } : item) }));
              }}>{milestoneKinds.map((kind) => <option key={kind} value={kind}>{t(kind)}</option>)}</select></label>
              {(["title", "period", "organization", "detail"] as const).map((key) => <label className="admin-capitalize" key={key}>{t(key)}{
                key === "detail"
                  ? <textarea rows={3} value={entry[key]} onChange={(event) => updateLocale((old) => ({ ...old, entries: old.entries.map((item) => item.id === entry.id ? { ...item, [key]: event.target.value } : item) }))} />
                  : <input value={entry[key]} onChange={(event) => updateLocale((old) => ({ ...old, entries: old.entries.map((item) => item.id === entry.id ? { ...item, [key]: event.target.value } : item) }))} />
              }</label>)}
            </div>
          ))}
          <button type="button" className="admin-primary" disabled={current.entries.length >= 60} onClick={() => {
            const id = crypto.randomUUID();
            updateLocale((old) => ({ ...old, entries: [...old.entries, { id, kind: "practice", title: "", period: "", organization: "", detail: "" }] }));
          }}>{t("Add milestone")}</button>
        </>}

        {section === "Specializations" && <>
          {current.expertise.map((item, index) => (
            <div className="admin-editable-item" key={index}>
              <div className="admin-item-actions"><strong>{item.title || t("New specialization")}</strong><button type="button" onClick={() => updateLocale((old) => ({ ...old, expertise: old.expertise.filter((_, position) => position !== index) }))}>{t("Remove")}</button></div>
              {(["title", "label", "detail", "tools"] as const).map((key) => <label className="admin-capitalize" key={key}>{t(key === "tools" ? "Tools separated by commas" : key)}{
                key === "detail"
                  ? <textarea rows={3} value={item.detail} onChange={(event) => updateLocale((old) => ({ ...old, expertise: old.expertise.map((skill, position) => position === index ? { ...skill, detail: event.target.value } : skill) }))} />
                  : <input value={key === "tools" ? item.tools.join(",") : item[key]} onChange={(event) => {
                    const value = event.target.value;
                    updateLocale((old) => ({ ...old, expertise: old.expertise.map((skill, position) => position === index
                      ? { ...skill, [key]: key === "tools" ? value.split(",") : value }
                      : skill) }));
                  }} />
              }</label>)}
            </div>
          ))}
          <button type="button" className="admin-primary" disabled={current.expertise.length >= 30} onClick={() => updateLocale((old) => ({ ...old, expertise: [...old.expertise, { title: "", label: "", detail: "", tools: [] }] }))}>{t("Add specialization")}</button>
        </>}
      </fieldset>
    </form>
  );
}
