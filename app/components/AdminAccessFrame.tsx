import Image from "next/image";
import Link from "next/link";
import AdminLanguageSwitch from "./AdminLanguageSwitch";
import { accessCopy } from "./admin-access-copy";
import type { Lang } from "@/src/hooks/useLang";
import type { ReactNode } from "react";

export default function AdminAccessFrame({ title, description, children, lang }: {
  lang: Lang;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="auth-screen" lang={lang === "tj" ? "tg" : lang}>
      <header className="auth-top">
        <Link href="/" className="admin-brand">
          <Image src="/logo-kn.jpg" alt="" width={40} height={40} />
          <span>KN Portfolio</span>
        </Link>
        <div className="auth-top-actions">
          <AdminLanguageSwitch />
          <Link href="/">{accessCopy[lang].site} <span aria-hidden="true">↗</span></Link>
        </div>
      </header>
      <div className="auth-grid">
        <div className="auth-intro">
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <section className="auth-panel" aria-label={title}>{children}</section>
      </div>
    </div>
  );
}
