"use client";

import { startRegistration } from "@simplewebauthn/browser";
import { useState, type FormEvent } from "react";
import { useLang } from "@/src/hooks/useLang";
import { accessError } from "./Access";
import { askFor, call } from "./calls";
import { adminText } from "./copy";
import { dateFormat, useLoad } from "./useLoad";

type Device = { id: string; name: string; created_at: string; last_used_at: string | null; current: boolean };

export default function Devices() {
  const { lang } = useLang();
  const t = (text: string) => adminText(lang, text);
  const { data, error, loading, reload } = useLoad<{ devices: Device[]; suggestion: string }>("devices.read");
  const [problem, setProblem] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState<string>();
  const [options, setOptions] = useState<Parameters<typeof startRegistration>[0]["optionsJSON"]>();
  const date = dateFormat(lang);
  const devices = data?.devices ?? [];

  async function act(run: () => Promise<string>) {
    setBusy(true);
    setProblem("");
    setNotice("");
    try {
      setNotice(await run());
    } catch (cause) {
      setProblem(accessError(cause));
    } finally {
      setBusy(false);
    }
  }

  // Two clicks: the first one asks the server, the second one opens the prompt of the device.
  const begin = () => act(async () => {
    const answer = await call<{ options: typeof options }>("device.begin");
    setOptions(answer.options);
    setName(devices.some((item) => item.name === data?.suggestion) ? "" : data?.suggestion ?? "");
    return "";
  });
  const add = (event: FormEvent) => {
    event.preventDefault();
    void act(async () => {
      const ready = options!;
      setOptions(undefined);
      await call("device.finish", { name, response: await startRegistration({ optionsJSON: ready }) });
      reload();
      return "Device added.";
    });
  };
  const remove = (device: Device) => {
    if (!window.confirm(`${t("Remove this device? It will not be able to sign in.")} ${device.name}`)) return;
    void act(async () => {
      await call("device.remove", { id: device.id });
      reload();
      return "Device removed.";
    });
  };
  const leave = () => {
    if (!window.confirm(t("Sign out on all devices, this one too?"))) return;
    void act(async () => {
      await call("sign.out.everywhere");
      void askFor("enter").then(reload);
      return "";
    });
  };

  return (
    <section className="admin-block admin-content-editor admin-activity" aria-busy={loading}>
      <div className="admin-content-toolbar"><h2>{t("Who can sign in")}</h2><button type="button" className="admin-primary" disabled={busy || !data || !!options} onClick={() => void begin()}>{t("Add a device")}</button></div>
      {data && devices.length < 2 && <p className="desk-note">{t("Only one device is connected. Add a second one, for example the phone: if the first is lost, you can still sign in.")}</p>}
      {notice && <p role="status">{t(notice)}</p>}
      {(problem || error) && <p className="admin-editor-error" role="alert">{t(problem || error)}</p>}
      {options && (
        <form onSubmit={add}><fieldset disabled={busy}>
          <label>{t("Name of the device")}<input value={name} maxLength={60} required onChange={(event) => setName(event.target.value)} /></label>
          <p>{t("To add a phone, choose another device in the next window and scan the code with it.")}</p>
          <div className="admin-project-actions"><button type="submit" className="admin-primary">{t("Continue")}</button><button type="button" onClick={() => setOptions(undefined)}>{t("Cancel")}</button></div>
        </fieldset></form>
      )}
      {loading && !data && <p role="status">{t("Loading…")}</p>}
      <ol>
        {devices.map((device) => (
          <li key={device.id}>
            <div>
              <strong>{device.name}{device.current && ` · ${t("this session")}`}</strong>
              <p>{t("Added")} {date.format(new Date(device.created_at))}{device.last_used_at && ` · ${t("last used")} ${date.format(new Date(device.last_used_at))}`}</p>
            </div>
            <button type="button" disabled={busy || devices.length < 2} onClick={() => remove(device)}>{t("Remove")}</button>
          </li>
        ))}
      </ol>
      <button type="button" className="desk-everywhere" disabled={busy} onClick={leave}>{t("Sign out everywhere")}</button>
    </section>
  );
}
