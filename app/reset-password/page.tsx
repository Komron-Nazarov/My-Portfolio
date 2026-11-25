"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AdminAccessFrame from "../components/AdminAccessFrame";
import { adminEmail } from "@/lib/admin-account";
import { getSupabase } from "@/lib/supabase";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [state, setState] = useState<"checking" | "ready" | "invalid" | "unavailable">("checking");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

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
      setError("Пароли не совпадают.");
      return;
    }
    setPending(true);
    setError("");
    try {
      const supabase = getSupabase();
      const result = await supabase.auth.updateUser({ password });
      if (result.error) {
        setError("Пароль не обновлён. Проверь требования к паролю или запроси новую ссылку.");
        return;
      }
      await supabase.auth.signOut({ scope: "local" });
      router.replace("/login?reset=success");
      router.refresh();
    } catch {
      setError("Не удалось завершить восстановление. Попробуй снова.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AdminAccessFrame title="Новый пароль" description="Восстановление доступа к админке портфолио.">
      {state === "ready" ? (
        <form className="auth-form" onSubmit={updatePassword}>
          <label>Новый пароль
            <input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={10} required />
          </label>
          <label>Повтори пароль
            <input type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} minLength={10} required />
          </label>
          <p className="auth-status">Минимум 10 символов.</p>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-primary" type="submit" disabled={pending}>{pending ? "Сохраняем…" : "Сохранить пароль"}</button>
        </form>
      ) : (
        <p className="auth-status" role="status">
          {state === "checking" ? "Проверяем ссылку…" : state === "unavailable" ? "Сервис восстановления недоступен." : "Открой ссылку из письма в браузере, где ты её запросил. Если срок ссылки истёк, запроси новую на странице входа."}
        </p>
      )}
      <Link href="/login" className="auth-secondary auth-back">Вернуться ко входу</Link>
    </AdminAccessFrame>
  );
}
