import Image from "next/image";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import type { Lang } from "@/src/hooks/useLang";
import {
  isResumePhotoUpload, resumeContactValue, resumeEntryFields, resumeHeaderFields, resumeLabels, resumePhotoWidth,
  type Resume, type ResumeBlock, type ResumeEntryBlock, type ResumeHeaderField, type ResumeItem,
} from "../data/resume";
import { isHttps, isSafeImage, type SiteContent } from "../data/site-content";
import { isPhotoItem, resumeItemSize } from "../data/resume-size";

type Preview = {
  props: (item: ResumeItem) => HTMLAttributes<HTMLElement>;
  handle: (item: ResumeItem) => ReactNode;
  resizeHandle: (item: ResumeItem) => ReactNode;
};

export default function ResumeSheet({ resume, content, lang, preview }: {
  resume: Resume;
  content: SiteContent;
  lang: Lang;
  preview?: Preview;
}) {
  const labels = resumeLabels[lang];
  const uploaded = isResumePhotoUpload(resume.photo);
  const photo = uploaded || isSafeImage(resume.photo) ? resume.photo : content.portrait;
  const width = resume.photoWidth ?? resumePhotoWidth.initial;

  function itemProps(item: ResumeItem) {
    const size = resumeItemSize(resume, item);
    const style = size && !isPhotoItem(item) ? {
      fontSize: `calc(var(--resume-base-size, 1em) * ${size / 100})`,
      "--resume-print-url-size": `${9 * size / 100}pt`,
    } as CSSProperties : undefined;
    return { ...preview?.props(item), style };
  }

  function renderHeader(field: ResumeHeaderField) {
    const item: ResumeItem = { kind: "header", field };
    const props = itemProps(item);
    const resize = preview?.resizeHandle(item);
    switch (field) {
      case "name":
        return preview ? <p key={field} className="resume-name" {...props}>{resume.name}{resize}</p> :
          <h1 key={field} data-owner-name className="resume-name" {...props}>{resume.name}</h1>;
      case "role":
        return <p key={field} className="resume-role" {...props}>{resume.role}{resize}</p>;
      case "location":
        return resume.location && <p key={field} className="resume-contact" {...props}>{resume.location}{resize}</p>;
      default: {
        const value = resumeContactValue(resume, content.contacts, field);
        const safeLink = field === "email" ? /^[^@\s]+@[^@\s]+\.[^@\s?]+$/.test(value) : isHttps(value);
        const label = { email: value, github: "GitHub", linkedin: "LinkedIn" }[field];
        if (!value) return null;
        return (
          <p key={field} className="resume-contact" {...props}>
            <a href={!preview && safeLink ? (field === "email" ? `mailto:${value}` : value) : undefined}
              data-print-url={field === "email" ? undefined : value.replace(/^https:\/\//, "").replace(/\/$/, "")}>
              {label}
            </a>
            {resize}
          </p>
        );
      }
    }
  }

  function lines(text: string, item: (line: number) => ResumeItem) {
    return text.split("\n").map((value, line) => value.trim() && (
      <li key={line} {...itemProps(item(line))}>{value.trim()}{preview?.resizeHandle(item(line))}</li>
    ));
  }

  function entries(block: ResumeEntryBlock) {
    return resume[block].map((entry, index) => {
      const item: ResumeItem = { kind: "entry", block, index };
      const order = entry.order ?? resumeEntryFields;
      const standardOrder = resumeEntryFields.every((field, i) => order[i] === field);
      return (
        <article className="resume-entry" key={index} {...itemProps(item)}>
          {preview?.handle(item)}
          {preview?.resizeHandle(item)}
          <div className="resume-entry-content" data-standard={standardOrder}>
            {order.map((field) => {
              const item: ResumeItem = { kind: "field", block, index, field };
              const props = itemProps(item);
              const resize = preview?.resizeHandle(item);
              if (!entry[field] && field !== "title") return null;
              switch (field) {
                case "title": return <h3 key={field} {...props}>{entry.title}{resize}</h3>;
                case "period": return <p key={field} className="studio-resume-period" {...props}>{entry.period}{resize}</p>;
                case "organization": return <p key={field} className="resume-organization" {...props}>{entry.organization}{resize}</p>;
                case "detail": return <div key={field} className="resume-entry-detail" {...props}>
                  {preview?.handle(item)}
                  {resize}
                  <ul className="resume-points">
                    {lines(entry.detail, (line) => ({ kind: "point", block, index, line }))}
                  </ul>
                </div>;
              }
            })}
          </div>
        </article>
      );
    });
  }

  function renderBlock(block: ResumeBlock) {
    switch (block) {
      case "photo":
        return <div className="resume-photo-frame">
          <Image src={photo} alt={resume.name} width={width} height={Math.round(width * 1.18)}
            unoptimized={uploaded || photo.startsWith("https:")} draggable={false} referrerPolicy="no-referrer" />
          {preview?.resizeHandle({ kind: "block", block })}
        </div>;
      case "summary": {
        const item: ResumeItem = { kind: "summaryText", block };
        return resume.summary && <p {...itemProps(item)}>{resume.summary}{preview?.resizeHandle(item)}</p>;
      }
      case "skills":
      case "languages":
        return resume[block].trim() && <ul className="resume-lines" role="list">
          {lines(resume[block], (line) => ({ kind: "line", block, line }))}
        </ul>;
      default:
        return resume[block].length > 0 && entries(block);
    }
  }

  return (
    <article className="studio-resume-sheet" lang={lang === "tj" ? "tg" : lang}>
      <header className="resume-identity">
        {(resume.headerOrder ?? resumeHeaderFields).map(renderHeader)}
      </header>
      {resume.order.filter((block) => !resume.hidden.includes(block)).map((block) => {
        const body = renderBlock(block);
        const heading = resume.headings?.[block] || labels[block];
        const item: ResumeItem = { kind: "block", block };
        const headingItem: ResumeItem = { kind: "heading", block };
        if (!body && !preview) return null;
        return <section key={block}
          className={block === "photo" ? "resume-block resume-photo kn-print-hidden" : "resume-block"}
          data-resume-block={block}
          data-photo-align={block === "photo" ? (resume.photoAlign ?? "left") : undefined}
          aria-label={block === "photo" ? heading : undefined}
          {...itemProps(item)}
        >
          {preview?.handle(item)}
          {block !== "photo" && <>
            {preview?.resizeHandle(item)}
            <h2 {...itemProps(headingItem)}>{heading}{preview?.resizeHandle(headingItem)}</h2>
          </>}
          {body}
        </section>;
      })}
    </article>
  );
}
