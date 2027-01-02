"use client";

import { useEffect, useState } from "react";

const glyphs = "01<>/{}[]#_*+=";

// The role is readable from the first paint; the letters are only reshuffled once, right after loading.
export default function RoleTitle({ text }: { text: string }) {
  const [shown, setShown] = useState<string | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const letters = [...(document.querySelector("[data-role-title]")?.getAttribute("data-role-title") ?? "")];
    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      if (step >= letters.length) {
        window.clearInterval(timer);
        setShown(null);
        return;
      }
      setShown(letters.map((letter, index) => index < step || letter === " " ? letter : glyphs[Math.floor(Math.random() * glyphs.length)]).join(""));
    }, 34);
    return () => window.clearInterval(timer);
  }, []);

  const [role, ...field] = (shown ?? text).split(" · ");
  return (
    <p className="modern-role" data-role-title={text}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{role}{field.length > 0 && <> · <b>{field.join(" · ")}</b></>}</span>
    </p>
  );
}
