"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BrandLoader from "../components/BrandLoader";
import AdminAccessFrame from "../components/AdminAccessFrame";
import PasswordField from "../components/PasswordField";
import { accessCopy } from "../components/admin-access-copy";
import { useLang } from "@/src/hooks/useLang";
import { adminEmail } from "@/lib/admin-account";
import { getSupabase } from "@/lib/supabase";

export default function ResetPasswordPage() {
  const router = useRouter();
  const { lang } = useLang();
  const t = accessCopy[lang];
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [state, setState] = useState<"checking" | "ready" | "invalid" | "unavailable">("checking");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<keyof typeof t | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    Promise.resolve().then(() => {
      if (!active) return;
      const { data: { subscription } } = getSupabase().auth.onAuthStateChange((event, session) => {
        if (event === "PASSWORD_RECOVERY") {
          setState(session?.user.email?.toLowerCase() === adminEmail ? "ready" : "invalid");
        } else if (event === "INITIAL_SESSION") {
          setState((previous) => previous === "checking" ? "invalid" : previous);
        } else if (event === "SIGNED_OUT") {
          setState("invalid");
        }
      });
      unsubscribe = () => subscription.unsubscribe();
    }).catch(() => { if (active) setState("unavailable"); });
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state !== "ready" || pending) return;
    if (password !== confirmation) {
      setError("mismatch");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const supabase = getSupabase();
      const result = await supabase.auth.updateUser({ password });
      if (result.error) {
        setError("updateError");
        return;
      }
      await supabase.auth.signOut({ scope: "local" });
      router.replace("/login?reset=success");
      router.refresh();
    } catch {
      setError("resetError");
    } finally {
      setPending(false);
    }
  }

  return (
    <AdminAccessFrame lang={lang} title={t.newPassword} description={t.resetDescription}>
      {state === "ready" ? (
        <form className="auth-form" onSubmit={updatePassword}>
          <PasswordField label={t.newPassword} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={10} required />
          <PasswordField label={t.repeat} autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} minLength={10} required />
          <p className="auth-status">{t.minimum}</p>
          {error && <p className="auth-error" role="alert">{t[error]}</p>}
          <button className="auth-primary" type="submit" disabled={pending}>{pending && <BrandLoader compact />}{pending ? t.saving : t.save}</button>
        </form>
      ) : (
        <p className="auth-status" role="status">
          {state === "checking" && <BrandLoader compact />}
          {state === "checking" ? t.checking : state === "unavailable" ? t.recoveryDown : t.invalid}
        </p>
      )}
      <Link href="/login" className="auth-secondary auth-back">{t.back}</Link>
    </AdminAccessFrame>
  );
}
