"use client";

import { useLang } from "@/src/hooks/useLang";
import { adminText } from "./copy";
import { dateFormat, useLoad } from "./useLoad";

const results: Record<string, string> = {
  ok: "Signed in", refused: "Refused", too_many: "Refused: too many attempts", first_device: "First device added", device_added: "Device added.",
  device_removed: "Device removed.", signed_out_everywhere: "Signed out everywhere", confirmation_refused: "The device did not confirm",
};
// Why a sign-in was refused. Only the owner sees this.
const reasons: Record<string, string> = { password: "wrong password", passkey: "no confirmation from a known device", "password,passkey": "wrong password and unknown device", code: "wrong first sign-in" };
type Login = { id: number; at: string; result: string; device: string; note: string };

export default function Logins() {
  const { lang } = useLang();
  const t = (text: string) => adminText(lang, text);
  const { data, error, loading, reload } = useLoad<Login[]>("logins.read");
  const date = dateFormat(lang);

  return (
    <section className="admin-block admin-content-editor admin-activity" aria-busy={loading}>
      <div className="admin-content-toolbar"><h2>{t("Sign-ins and refusals")}</h2><button type="button" disabled={loading} onClick={reload}>{t("Reload")}</button></div>
      {loading && !data && <p role="status">{t("Loading…")}</p>}
      {error && <p className="admin-editor-error" role="alert">{t(error)}</p>}
      <ol>
        {data?.map(({ id, at, result, device, note }) => (
          <li key={id} data-important={["refused", "too_many", "confirmation_refused"].includes(result)}>
            <div><strong>{t(results[result] ?? result)}</strong><p>{device}{note && ` · ${result === "refused" ? t(reasons[note] ?? note) : note}`}</p></div>
            <time dateTime={at}>{date.format(new Date(at))}</time>
          </li>
        ))}
      </ol>
    </section>
  );
}
