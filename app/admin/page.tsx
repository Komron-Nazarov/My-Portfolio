"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getSupabase } from "@/lib/supabase";
import ContentEditor, { type EditorSection } from "./ContentEditor";
import Activity from "./Activity";
import ProjectsEditor from "./ProjectsEditor";
import AdminLanguageSwitch from "../components/AdminLanguageSwitch";
import { useLang } from "@/src/hooks/useLang";
import { adminText } from "./copy";

const sections = ["Projects", "Profile & CV", "Resume", "Journey & Education", "Specializations", "Contacts", "Activity"] as const;
type Section = typeof sections[number];

export default function AdminPage() {
  const { lang } = useLang();
  const t = (text: string) => adminText(lang, text);
  const [section, setSection] = useState<Section>("Projects");
  const router = useRouter();
  const [error, setError] = useState("");
  const [contentSection, setContentSection] = useState<EditorSection>("Profile & CV");

  async function logout() {
    try {
      const { error } = await getSupabase().auth.signOut();
      if (error) throw error;
      router.replace("/login");
      router.refresh();
    } catch { setError("Could not sign out. Try again."); }
  }

  function select(value: Section) {
    setSection(value);
    if (value !== "Projects" && value !== "Activity") setContentSection(value);
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/" className="admin-brand">
          <Image src="/logo-kn.jpg" alt="" width={42} height={42} />
          <span>KN Portfolio<small>{t("Admin")}</small></span>
        </Link>
        <nav aria-label={t("Content sections")}>{sections.map((item) => <button type="button" key={item} className={section === item ? "active" : ""} aria-pressed={section === item} onClick={() => select(item)}>{t(item)}</button>)}</nav>
        <div className="admin-side-foot"><Link href="/" target="_blank" rel="noopener">{t("View site")}</Link><button type="button" onClick={logout}>{t("Log out")}</button></div>
      </aside>
      <section className="admin-main">
        <header className="admin-top"><h1>{t(section)}</h1><AdminLanguageSwitch /></header>
        {error && <p className="admin-editor-error" role="alert">{t(error)}</p>}
        <div hidden={section !== "Projects"}><ProjectsEditor /></div>
        <div hidden={section === "Projects" || section === "Activity"}><ContentEditor section={contentSection} /></div>
        {section === "Activity" && <Activity />}
      </section>
    </div>
  );
}
