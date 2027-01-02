"use client";

import { useState } from "react";
import type { Lang } from "@/src/hooks/useLang";
import { clampResumePhotoWidth, isResumePhotoUpload, resumeAlignments, resumePhotoWidth, type Resume } from "@/app/data/resume";
import { adminText } from "./copy";

const mimeTypes = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
const maxPhotoBytes = 25 * 1024 * 1024;

async function preparePhoto(file: File) {
  const source = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = source;
    await image.decode();
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image canvas unavailable");
    for (const maxSide of [700, 520, 360, 240]) {
      const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const photo = canvas.toDataURL("image/jpeg", .82);
      if (isResumePhotoUpload(photo)) return photo;
    }
    throw new Error("Image could not be resized");
  } finally {
    URL.revokeObjectURL(source);
  }
}

export default function ResumePhotoEditor({ resume, lang, onChange, onUploadActivity }: {
  resume: Resume;
  lang: Lang;
  onChange: (patch: Partial<Resume>, showPhoto?: boolean) => void;
  onUploadActivity: (delta: number) => void;
}) {
  const t = (text: string) => adminText(lang, text);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [widthDraft, setWidthDraft] = useState<string | null>(null);
  const uploaded = isResumePhotoUpload(resume.photo);
  const width = resume.photoWidth ?? resumePhotoWidth.initial;
  async function upload(file?: File) {
    if (!file || loading) return;
    setError("");
    if (!mimeTypes.includes(file.type) || file.size > maxPhotoBytes) {
      setError("Choose a JPG, PNG, WebP, AVIF or GIF up to 25 MB.");
      return;
    }
    setLoading(true);
    onUploadActivity(1);
    try {
      onChange({ photo: await preparePhoto(file) }, true);
    } catch {
      setError("Could not prepare the photo. Try a different image.");
    } finally {
      setLoading(false);
      onUploadActivity(-1);
    }
  }

  return <>
    <label className="resume-upload"
      onDragOver={(event) => { if (event.dataTransfer.types.includes("Files")) event.preventDefault(); }}
      onDrop={(event) => {
        if (!event.dataTransfer.files.length) return;
        event.preventDefault();
        if (!event.currentTarget.closest("fieldset:disabled")) void upload(event.dataTransfer.files[0]);
      }}
    >
      {t("Choose a photo from your computer")}
      <input type="file" accept={mimeTypes.join(",")} disabled={loading} onChange={(event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        void upload(file);
      }} />
    </label>
    {loading && <p role="status">{t("Preparing photo…")}</p>}
    {error && <p className="admin-editor-error" role="alert">{t(error)}</p>}
    <label>{t("Photo URL or path")}
      <input value={uploaded ? "" : resume.photo} disabled={loading} placeholder={uploaded ? t("Image uploaded") : "https://"}
        onChange={(event) => onChange({ photo: event.target.value })} />
    </label>
    {resume.photo && <button type="button" disabled={loading} onClick={() => onChange({ photo: "" })}>{t("Use portfolio portrait")}</button>}
    <label>{t("Photo alignment")}
      <select value={resume.photoAlign ?? "left"} onChange={(event) => {
        const value = resumeAlignments.find((alignment) => alignment === event.target.value);
        if (value) onChange({ photoAlign: value });
      }}>
        {resumeAlignments.map((alignment) => <option key={alignment} value={alignment}>{t(alignment)}</option>)}
      </select>
    </label>
    <label>{t("Photo width (px)")}
      <input type="number" inputMode="numeric" min={resumePhotoWidth.min} max={resumePhotoWidth.max} step={1}
        value={widthDraft ?? width} onChange={(event) => setWidthDraft(event.currentTarget.value)}
        onBlur={() => {
          if (widthDraft?.trim() && Number.isFinite(Number(widthDraft))) {
            onChange({ photoWidth: clampResumePhotoWidth(Number(widthDraft)) });
          }
          setWidthDraft(null);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            event.currentTarget.blur();
          }
        }} />
    </label>
    <label>{t("Adjust photo width")}
      <input type="range" min={resumePhotoWidth.min} max={resumePhotoWidth.max} value={width}
        onChange={(event) => onChange({ photoWidth: event.currentTarget.valueAsNumber })} />
    </label>
    <p>{t("An empty field uses the portfolio portrait. The photo appears on the website only.")}</p>
  </>;
}
