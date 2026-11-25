"use client";

import { useLang } from "@/src/hooks/useLang";
import { accessCopy } from "./admin-access-copy";
import { useId, useState, type ComponentProps } from "react";

export default function PasswordField({ label, ...input }: Omit<ComponentProps<"input">, "id" | "type"> & { label: string }) {
  const { lang } = useLang();
  const t = accessCopy[lang];
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <div className="auth-password-field">
      <label htmlFor={id}>{label}</label>
      <div className="auth-password-control">
        <input {...input} id={id} type={visible ? "text" : "password"} />
        <button type="button" aria-controls={id} aria-label={visible ? t.hide : t.show}
          onClick={() => setVisible((previous) => !previous)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {visible ? <>
              <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.8 5.3A10 10 0 0 1 12 5c6 0 9.5 7 9.5 7a19 19 0 0 1-2.3 3.1M6.3 6.4C3.9 8.5 2.5 12 2.5 12s3.5 7 9.5 7a10 10 0 0 0 4.3-1" />
            </> : <>
              <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7S18 19 12 19s-9.5-7-9.5-7Z" />
              <circle cx="12" cy="12" r="2.75" />
            </>}
          </svg>
        </button>
      </div>
    </div>
  );
}
