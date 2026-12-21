"use client";

import Link from "next/link";
import { useLang } from "@/src/hooks/useLang";
import { profile } from "../data/profile";
import { getResume, type SiteContent } from "../data/site-content";
import ResumeSheet from "./ResumeSheet";

export default function ResumeDocument({ content }: { content: SiteContent }) {
  const { lang } = useLang();
  const t = profile[lang];

  return (
    <div className="lg-site">
      <div className="lg-container lg-page kn-resume studio-resume">
        <nav className="lg-cv-actions kn-print-hidden lg-print-hidden" aria-label={t.cv}>
          <Link href="/profile" className="lg-btn"><span aria-hidden="true">←</span> {t.profile}</Link>
          <button type="button" className="lg-btn lg-btn-primary" onClick={() => window.print()}>{t.print}</button>
        </nav>
        <ResumeSheet resume={getResume(content.locales[lang], lang)} content={content} lang={lang} />
      </div>
    </div>
  );
}
