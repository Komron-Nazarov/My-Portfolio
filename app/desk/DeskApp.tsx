"use client";

import { useEffect, useState } from "react";
import AdminLanguageSwitch from "@/app/components/AdminLanguageSwitch";
import BrandMark from "@/app/components/BrandMark";
import { useLang } from "@/src/hooks/useLang";
import { Confirm, SignIn } from "./Access";
import Activity from "./Activity";
import { answered, askFor, call, useNeed } from "./calls";
import ContentEditor, { type EditorSection } from "./ContentEditor";
import { adminText } from "./copy";
import Devices from "./Devices";
import Logins from "./Logins";
import ProjectsEditor from "./ProjectsEditor";

const contentSections = ["Profile & CV", "Resume", "Journey & Education", "Specializations", "Contacts"] as const satisfies readonly EditorSection[];
const sections = ["Projects", ...contentSections, "Activity", "Devices", "Sign-in log"] as const;
type Section = typeof sections[number];
const isContent = (section: Section): section is EditorSection => (contentSections as readonly string[]).includes(section);
const idle = 15 * 60_000;

export default function DeskApp({ signedIn }: { signedIn: boolean }) {
  const { lang } = useLang();
  const t = (text: string) => adminText(lang, text);
  const [inside, setInside] = useState(signedIn);
  const [section, setSection] = useState<Section>("Projects");
  const [contentSection, setContentSection] = useState<EditorSection>("Profile & CV");
  const need = useNeed();

  // Typing keeps the session alive. After fifteen quiet minutes the page closes itself, with the edits kept behind the sign-in.
  useEffect(() => {
    if (!inside) return;
    let last = Date.now();
    let told = last;
    const note = () => { last = Date.now(); };
    const timer = window.setInterval(() => {
      const now = Date.now();
      if (now - last > idle) void askFor("enter");
      else if (last > told && now - told > 4 * 60_000) { told = now; void call("alive").catch(() => undefined); }
    }, 20_000);
    const events = ["keydown", "pointerdown"] as const;
    events.forEach((name) => window.addEventListener(name, note));
    return () => { clearInterval(timer); events.forEach((name) => window.removeEventListener(name, note)); };
  }, [inside, need]);

  function select(value: Section) {
    setSection(value);
    if (isContent(value)) setContentSection(value);
  }

  async function leave() {
    if (!window.confirm(t("Sign out? Changes that were not published will be lost."))) return;
    await call("sign.out").catch(() => undefined);
    window.location.reload();
  }

  if (!inside) return <div data-own-screen><SignIn onDone={() => setInside(true)} /></div>;

  const closed = need === "enter";
  return (
    <div data-own-screen>
      {closed && <SignIn onDone={() => answered(true)} />}
      {need === "confirm" && <Confirm />}
      <div className="admin-shell" hidden={closed}>
        <aside className="admin-sidebar">
          <p className="admin-brand"><BrandMark /><span>KN Portfolio<small>{t("Admin")}</small></span></p>
          <nav aria-label={t("Content sections")}>{sections.map((item) => <button type="button" key={item} className={section === item ? "active" : ""} aria-pressed={section === item} onClick={(event) => { select(item); event.currentTarget.scrollIntoView({ block: "nearest", inline: "center" }); }}>{t(item)}</button>)}</nav>
          <div className="admin-side-foot"><a href="/" target="_blank" rel="noopener noreferrer">{t("View site")}</a><button type="button" onClick={() => void leave()}>{t("Log out")}</button></div>
        </aside>
        <section className="admin-main">
          <header className="admin-top"><h1>{t(section)}</h1><AdminLanguageSwitch /></header>
          <div hidden={section !== "Projects"}><ProjectsEditor /></div>
          <div hidden={!isContent(section)}><ContentEditor section={contentSection} /></div>
          {section === "Activity" && <Activity />}
          {section === "Devices" && <Devices />}
          {section === "Sign-in log" && <Logins />}
        </section>
      </div>
    </div>
  );
}
