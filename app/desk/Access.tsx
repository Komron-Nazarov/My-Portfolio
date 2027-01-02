"use client";

import { browserSupportsWebAuthn, startAuthentication, startRegistration } from "@simplewebauthn/browser";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import AdminLanguageSwitch from "@/app/components/AdminLanguageSwitch";
import BrandMark from "@/app/components/BrandMark";
import { useLang } from "@/src/hooks/useLang";
import { answered, call, CallError, enter } from "./calls";
import { adminText } from "./copy";

type Request = { at: number; options?: Parameters<typeof startAuthentication>[0]["optionsJSON"]; first?: boolean };
const fresh = (request?: Request) => !!request && Date.now() - request.at < 4 * 60_000;

// The prompt of the device was closed, or this device has no key: both look the same to the page.
const deviceSaidNo = (error: unknown) => error instanceof Error && ["NotAllowedError", "AbortError"].includes(error.name);
export function accessError(error: unknown) {
  if (error instanceof CallError) return error.message;
  if (error instanceof Error && error.name === "InvalidStateError") return "This device is already in the list.";
  return deviceSaidNo(error) ? "The device did not confirm. Try again." : "Something went wrong. Try again.";
}

export function SignIn({ onDone }: { onDone: () => void }) {
  const { lang } = useLang();
  const t = (text: string) => adminText(lang, text);
  const [request, setRequest] = useState<Request>();
  const [error, setError] = useState("");
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);

  const fail = useCallback((cause: unknown) => {
    setError(accessError(cause));
    setWait(cause instanceof CallError ? cause.details.wait ?? 0 : 0);
  }, []);
  // Asked for ahead of the click: Safari shows the prompt only right after one.
  const prepare = useCallback(async () => {
    const answer: Request = { at: Date.now(), ...await enter("begin") };
    setRequest(answer);
    return answer;
  }, []);
  useEffect(() => { const start = window.setTimeout(() => void prepare().catch(fail), 0); return () => clearTimeout(start); }, [prepare, fail]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const field = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value ?? "";
    setBusy(true);
    setError("");
    setWait(0);
    try {
      if (!browserSupportsWebAuthn()) throw new CallError("This browser cannot use Face ID or Touch ID here.", 0);
      const current = fresh(request) ? request! : await prepare();
      const password = field("password");
      if (current.first) {
        const [code, name] = [field("code").trim(), field("device").trim()];
        const { options } = await enter("first.begin", { password, code });
        await enter("first.finish", { password, code, name, response: await startRegistration({ optionsJSON: options }) });
      } else {
        await enter("finish", { password, response: await startAuthentication({ optionsJSON: current.options! }) });
      }
      form.reset();
      onDone();
    } catch (cause) {
      fail(cause);
      void prepare().catch(() => undefined);
    } finally { setBusy(false); }
  }

  return (
    <div className="desk-access">
      <header><BrandMark variant="main" /><AdminLanguageSwitch /></header>
      <form onSubmit={submit}>
        <h1>{t(request?.first ? "First sign-in" : "Sign-in")}</h1>
        {request?.first && <p>{t("No device is connected yet. Enter the one-time code from your file and the password, then confirm with Face ID or Touch ID.")}</p>}
        <input type="text" name="username" autoComplete="username" defaultValue="KN Portfolio" hidden readOnly />
        {request?.first && <label>{t("One-time code")}<input name="code" required autoComplete="off" autoCapitalize="none" spellCheck={false} /></label>}
        <label>{t("Password")}<input type="password" name="password" required maxLength={1024} autoComplete="current-password" /></label>
        {request?.first && <label>{t("Name of this device")}<input name="device" maxLength={60} placeholder="Mac" /></label>}
        <button type="submit" className="kn-action kn-primary" disabled={busy}>{busy ? t("Checking…") : t("Sign in with Face ID / Touch ID")}</button>
        <p role="alert" className="desk-error">{error && t(error)}{wait > 0 && ` ${t("Minutes to wait:")} ${Math.ceil(wait / 60)}`}</p>
      </form>
    </div>
  );
}

export function Confirm() {
  const { lang } = useLang();
  const t = (text: string) => adminText(lang, text);
  const dialog = useRef<HTMLDialogElement>(null);
  const [request, setRequest] = useState<Request>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const prepare = useCallback(async () => {
    const answer: Request = { at: Date.now(), ...await call<Omit<Request, "at">>("confirm.begin") };
    setRequest(answer);
    return answer;
  }, []);
  useEffect(() => {
    dialog.current?.showModal();
    const start = window.setTimeout(() => void prepare().catch((cause) => setError(accessError(cause))), 0);
    return () => clearTimeout(start);
  }, [prepare]);

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      const { options } = fresh(request) ? request! : await prepare();
      await call("confirm.finish", { response: await startAuthentication({ optionsJSON: options! }) });
      answered(true);
    } catch (cause) {
      setError(accessError(cause));
      setBusy(false);
      void prepare().catch(() => undefined);
    }
  }

  return (
    <dialog ref={dialog} className="desk-confirm" aria-labelledby="desk-confirm" onCancel={(event) => { event.preventDefault(); answered(false); }}>
      <h2 id="desk-confirm">{t("Confirm that it is you")}</h2>
      <p>{t("This change needs Face ID or Touch ID once more.")}</p>
      <p role="alert" className="desk-error">{error && t(error)}</p>
      <div className="desk-actions">
        <button type="button" className="kn-action kn-primary" disabled={busy} onClick={() => void confirm()}>{busy ? t("Checking…") : t("Confirm")}</button>
        <button type="button" className="kn-action" onClick={() => answered(false)}>{t("Cancel")}</button>
      </div>
    </dialog>
  );
}
