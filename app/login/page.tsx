"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AdminAccessFrame from "../components/AdminAccessFrame";
import PasswordField from "../components/PasswordField";
import { adminEmail } from "@/lib/admin-account";
import { getSupabase } from "@/lib/supabase";

function LoginForm() {
  const router = useRouter();
  const passwordReset = useSearchParams().get("reset") === "success";
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState<"login" | "recovery" | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setError("");
    setNotice("");
    setPending("login");
    try {
      const supabase = getSupabase();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({ email: adminEmail, password });
      if (signInError) {
        const unavailable = signInError.status === 0 || (signInError.status ?? 0) >= 500;
        setError(unavailable
          ? "Supabase сейчас не отвечает. Попробуй войти позже."
          : "Войти не удалось. Проверь пароль или запроси ссылку для восстановления.");
        return;
      }
      if (data.user.email?.toLowerCase() !== adminEmail) {
        await supabase.auth.signOut({ scope: "local" });
        setError("У этой учётной записи нет доступа к админке.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Сервис входа недоступен. Проверь подключение Supabase.");
    } finally {
      setPending(null);
    }
  }

  async function recoverAccess() {
    if (pending) return;
    setError("");
    setNotice("");
    setPending("recovery");
    try {
      const { error: recoveryError } = await getSupabase().auth.resetPasswordForEmail(adminEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (recoveryError) {
        setError("Запросить письмо не удалось. Попробуй позже или проверь настройки восстановления в Supabase.");
        return;
      }
      setNotice("Запрос принят. Проверь почту и спам. Открой письмо в том же браузере, где запросил ссылку.");
    } catch {
      setError("Сервис восстановления недоступен. Проверь подключение Supabase.");
    } finally {
      setPending(null);
    }
  }

  return (
    <form className="auth-form" onSubmit={login}>
      <label>Почта администратора
        <input type="email" name="email" autoComplete="username" value={adminEmail} readOnly />
      </label>
      <PasswordField label="Пароль" name="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required />
      {error && <p className="auth-error" role="alert">{error}</p>}
      {(notice || (passwordReset && !error && !pending)) && <p className="auth-status" role="status">{notice || "Пароль обновлён. Войди с новым паролем."}</p>}
      <button className="auth-primary" type="submit" disabled={Boolean(pending)}>{pending === "login" ? "Входим…" : "Войти в админку"}</button>
      <button className="auth-secondary" type="button" disabled={Boolean(pending)} onClick={recoverAccess}>{pending === "recovery" ? "Отправляем запрос…" : "Забыли пароль?"}</button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AdminAccessFrame title="Вход в админку" description="Редактируй проекты, специализации, инженерный путь и остальные материалы портфолио.">
      <Suspense fallback={<p className="auth-status" role="status">Загрузка формы…</p>}><LoginForm /></Suspense>
    </AdminAccessFrame>
  );
}
