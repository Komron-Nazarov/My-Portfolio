"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import BrandLoader from "../components/BrandLoader";
import AdminAccessFrame from "../components/AdminAccessFrame";
import PasswordField from "../components/PasswordField";
import { accessCopy } from "../components/admin-access-copy";
import { useLang } from "@/src/hooks/useLang";
import { adminEmail } from "@/lib/admin-account";
import { getSupabase } from "@/lib/supabase";

function LoginForm() {
  const router = useRouter();
  const { lang } = useLang();
  const t = accessCopy[lang];
  const passwordReset = useSearchParams().get("reset") === "success";
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState<"login" | "recovery" | null>(null);
  const [error, setError] = useState<keyof typeof t | null>(null);
  const [recovery, setRecovery] = useState<"sent" | "requestError" | "recoveryDown" | null>(null);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError(null);
    setRecovery(null);
    setPending("login");
    try {
      const supabase = getSupabase();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email: adminEmail, password });
      if (signInError) {
        const unavailable = signInError.status === 0 || (signInError.status ?? 0) >= 500;
        setError(unavailable
          ? "signInDown"
          : "signInError");
        return;
      }
      if (data.user.email?.toLowerCase() !== adminEmail) {
        await supabase.auth.signOut({ scope: "local" });
        setError("notAllowed");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("signInDown");
    } finally {
      setPending(null);
    }
  }

  async function recoverAccess() {
    if (pending) return;
    setError(null);
    setRecovery(null);
    setPending("recovery");
    try {
      const { error: recoveryError } = await getSupabase().auth.resetPasswordForEmail(adminEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (recoveryError) {
        setRecovery("requestError");
        return;
      }
      setRecovery("sent");
    } catch {
      setRecovery("recoveryDown");
    } finally {
      setPending(null);
    }
  }

  return (
    <form className="auth-form" onSubmit={login}>
      <label>{t.email}
        <input type="email" name="email" autoComplete="username" value={adminEmail} readOnly />
      </label>
      <PasswordField label={t.password} name="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
      {error && <p className="auth-error" role="alert">{t[error]}</p>}
      {passwordReset && !error && !pending && !recovery && <p className="auth-status" role="status">{t.updated}</p>}
      <button className="auth-primary" type="submit" disabled={Boolean(pending)}>{pending === "login" && <BrandLoader compact />}{pending === "login" ? t.loggingIn : t.login}</button>
      <button className="auth-secondary" type="button" disabled={Boolean(pending)} onClick={recoverAccess}>{pending === "recovery" && <BrandLoader compact />}{pending === "recovery" ? t.requesting : t.forgot}</button>
      {recovery && (
        <div className="auth-notification" data-result={recovery}>
          <div role={recovery === "sent" ? "status" : "alert"}>
            <strong>{recovery === "sent" ? t.accepted : t.recoveryFailed}</strong>
            <p>{recovery === "sent" ? t.checkMail : t[recovery]}</p>
          </div>
          <button type="button" aria-label={t.dismiss} onClick={() => setRecovery(null)}>×</button>
        </div>
      )}
    </form>
  );
}

export default function LoginPage() {
  const { lang } = useLang();
  const t = accessCopy[lang];
  return (
    <AdminAccessFrame lang={lang} title={t.title} description={t.description}>
      <Suspense fallback={<p className="auth-status" role="status"><BrandLoader compact />{t.loading}</p>}><LoginForm /></Suspense>
    </AdminAccessFrame>
  );
}
