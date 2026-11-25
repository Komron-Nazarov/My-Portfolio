"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getSupabase } from "@/lib/supabase";
import ContentEditor, { type EditorSection } from "./ContentEditor";
import ProjectsEditor from "./ProjectsEditor";

const sections = ["Projects", "Profile & CV", "Journey & Education", "Specializations", "Contacts"] as const;
type Section = typeof sections[number];

export default function AdminPage() {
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
    if (value !== "Projects") setContentSection(value);
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link href="/" className="admin-brand">
          <Image src="/logo-kn.jpg" alt="" width={42} height={42} />
          <span>KN Portfolio<small>Admin</small></span>
        </Link>
        <nav aria-label="Content sections">{sections.map((item) => <button type="button" key={item} className={section === item ? "active" : ""} aria-pressed={section === item} onClick={() => select(item)}>{item}</button>)}</nav>
        <div className="admin-side-foot"><Link href="/" target="_blank" rel="noopener">View site</Link><button type="button" onClick={logout}>Log out</button></div>
      </aside>
      <section className="admin-main">
        <header className="admin-top"><h1>{section}</h1></header>
        {error && <p className="admin-editor-error" role="alert">{error}</p>}
        <div hidden={section !== "Projects"}><ProjectsEditor /></div>
        <div hidden={section === "Projects"}><ContentEditor section={contentSection} /></div>
      </section>
    </div>
  );
}
