import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export default function AdminAccessFrame({ title, description, children }: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="auth-screen" lang="ru">
      <header className="auth-top">
        <Link href="/" className="admin-brand">
          <Image src="/logo-kn.jpg" alt="" width={40} height={40} />
          <span>KN Portfolio</span>
        </Link>
        <Link href="/">На сайт <span aria-hidden="true">↗</span></Link>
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
