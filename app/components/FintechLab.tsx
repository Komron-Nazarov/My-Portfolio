"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import type { Lang } from "@/src/hooks/useLang";

const copy = {
  en: { title: "FinTech lab", demo: "Simulation · demo data", overview: "Account", transfer: "Transfer", activity: "Activity", balance: "Available balance", action: "Try a transfer", recent: "Recent activity", sample: "Sample deposit", recipient: "Demo recipient", amount: "Amount in TJS", send: "Simulate transfer", complete: "Transfer complete", declined: "Insufficient funds", invalid: "Enter a positive amount with up to two decimals.", retry: "New transfer", reset: "Reset demo", trace: "Execution trace", local: "Local simulation", validate: "Validate transfer", debit: "Update balance", record: "Record activity", done: "Done", blocked: "Blocked" },
  ru: { title: "Финтех-лаборатория", demo: "Симуляция · демоданные", overview: "Счёт", transfer: "Перевод", activity: "История", balance: "Доступно на счёте", action: "Попробовать перевод", recent: "Последние операции", sample: "Тестовое пополнение", recipient: "Тестовый получатель", amount: "Сумма в TJS", send: "Выполнить демоперевод", complete: "Перевод выполнен", declined: "Недостаточно средств", invalid: "Введите положительную сумму с точностью до двух знаков.", retry: "Новый перевод", reset: "Сбросить демо", trace: "Ход операции", local: "Локальная симуляция", validate: "Проверка перевода", debit: "Обновление баланса", record: "Запись в историю", done: "Выполнено", blocked: "Остановлено" },
  tj: { title: "Озмоишгоҳи финтех", demo: "Симулятсия · додаҳои намунавӣ", overview: "Ҳисоб", transfer: "Интиқол", activity: "Таърих", balance: "Бақияи дастрас", action: "Санҷидани интиқол", recent: "Амалиёти охирин", sample: "Пуркунии намунавӣ", recipient: "Гирандаи намунавӣ", amount: "Маблағ бо TJS", send: "Иҷрои интиқоли озмоишӣ", complete: "Интиқол иҷро шуд", declined: "Маблағ нокифоя аст", invalid: "Маблағи мусбатро бо то ду рақами пас аз вергул ворид кунед.", retry: "Интиқоли нав", reset: "Бозсозии намоиш", trace: "Ҷараёни амалиёт", local: "Симулятсияи маҳаллӣ", validate: "Санҷиши интиқол", debit: "Навсозии бақия", record: "Сабт дар таърих", done: "Иҷро шуд", blocked: "Қатъ шуд" },
} as const;

type Screen = "overview" | "transfer" | "activity";
type Result = { kind: "complete"; amount: number } | { kind: "declined" | "invalid" };
const openingBalance = 248000;
const screenKeys: Screen[] = ["overview", "transfer", "activity"];

export default function FintechLab({ lang, portraitAlt }: { lang: Lang; portraitAlt: string }) {
  const t = copy[lang];
  const [screen, setScreen] = useState<Screen>("overview");
  const [amount, setAmount] = useState("125");
  const [transfers, setTransfers] = useState<number[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [trace, setTrace] = useState<Result["kind"] | null>(null);
  const device = useRef<HTMLDivElement>(null);
  const balance = openingBalance - transfers.reduce((total, value) => total + value, 0);
  const number = new Intl.NumberFormat(lang === "tj" ? "tg" : lang, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const money = (cents: number) => number.format(cents / 100);

  function changeScreen(next: Screen) {
    setScreen(next);
    setResult(null);
  }

  function focusControl(selector: string) {
    requestAnimationFrame(() => device.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true }));
  }

  function openTransfer() {
    changeScreen("transfer");
    focusControl("#lab-amount");
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = amount.trim().replace(",", ".");
    const cents = Math.round(Number(value) * 100);
    if (!/^\d+(?:\.\d{1,2})?$/.test(value) || !Number.isSafeInteger(cents) || cents <= 0) {
      setResult({ kind: "invalid" });
      setTrace("invalid");
      return;
    }
    if (cents > balance) {
      setResult({ kind: "declined" });
      setTrace("declined");
      return;
    }
    setTransfers((previous) => [cents, ...previous]);
    setResult({ kind: "complete", amount: cents });
    setTrace("complete");
    focusControl(".lab-receipt [role=status]");
  }

  function reset() {
    setTransfers([]);
    setTrace(null);
    setAmount("125");
    changeScreen("overview");
    focusControl(".lab-body .lab-primary");
  }

  function moveLight(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stage = event.currentTarget;
    const rect = stage.getBoundingClientRect();
    stage.style.setProperty("--lab-x", `${(event.clientX - rect.left) / rect.width * 100}%`);
    stage.style.setProperty("--lab-y", `${(event.clientY - rect.top) / rect.height * 100}%`);
  }

  function transactionList(all: boolean) {
    const visible = all ? transfers : transfers.slice(0, 1);
    return (
      <ul className="lab-transactions" aria-label={t.recent}>
        {visible.map((value, index) => <li key={`${index}-${value}`}><span>{t.recipient}</span><strong>−{money(value)}</strong></li>)}
        <li><span>{t.sample}</span><strong className="lab-positive">+{money(openingBalance)}</strong></li>
      </ul>
    );
  }

  return (
    <section className="lab-stage" aria-labelledby="lab-title" onPointerMove={moveLight}>
      <div className="lab-orbit" aria-hidden="true" />
      <figure className="studio-portrait">
        <Image src="/images/KN777.webp" alt={portraitAlt} fill sizes="(max-width: 760px) 92vw, (max-width: 1040px) 50vw, 34vw" preload />
      </figure>
      <div id="lab" className="lab-device" ref={device} tabIndex={-1}>
        <div className="lab-screen">
          <header className="lab-top">
            <div className="lab-mark" aria-hidden="true">K</div>
            <div><h2 id="lab-title">{t.title}</h2><p>{t.demo}</p></div>
          </header>
          <div className="lab-body" key={screen}>
            {screen === "overview" && (
              <>
                <div className="lab-balance">
                  <p>{t.balance}</p>
                  <div><strong>{money(balance)}</strong><span>TJS</span></div>
                  <div className="lab-card-art" aria-hidden="true" />
                </div>
                <button className="lab-primary" type="button" onClick={openTransfer}>{t.action}</button>
                {transactionList(false)}
              </>
            )}
            {screen === "transfer" && (
              result?.kind === "complete" ? (
                <div className="lab-receipt">
                  <span aria-hidden="true">✓</span>
                  <p role="status" tabIndex={-1}>{t.complete}</p>
                  <strong>{money(result.amount)} TJS</strong>
                  <button className="lab-primary" type="button" onClick={() => { changeScreen("activity"); focusControl(".lab-activity h3"); }}>{t.activity}</button>
                  <button className="lab-text-button" type="button" onClick={() => { setResult(null); focusControl("#lab-amount"); }}>{t.retry}</button>
                </div>
              ) : (
                <form className="lab-transfer" onSubmit={submit}>
                  <p>{t.recipient}</p>
                  <label htmlFor="lab-amount">{t.amount}</label>
                  <input id="lab-amount" value={amount} inputMode="decimal" maxLength={12} onChange={(event) => {
                    setAmount(event.target.value);
                    setResult(null);
                  }} />
                  {result && <p className="lab-error" role="alert">{t[result.kind]}</p>}
                  <button className="lab-primary" type="submit">{t.send}</button>
                </form>
              )
            )}
            {screen === "activity" && (
              <div className="lab-activity">
                <h3 tabIndex={-1}>{t.recent}</h3>
                {transactionList(true)}
                <button className="lab-text-button" type="button" onClick={reset}>{t.reset}</button>
              </div>
            )}
          </div>
          <div className="lab-controls" role="group" aria-label={t.title}>
            {screenKeys.map((key) => <button type="button" key={key} aria-pressed={screen === key} onClick={() => changeScreen(key)}>{t[key]}</button>)}
          </div>
        </div>
      </div>
      <div className="lab-trace">
        <h3>{t.trace}</h3>
        <p>{t.local}</p>
        <ol>
          {[t.validate, t.debit, t.record].map((step, index) => {
            const phase = trace === "complete" ? "done" : index === 0 && trace ? "blocked" : "idle";
            return <li key={step} data-phase={phase}><span aria-hidden="true">{phase === "done" ? "✓" : phase === "blocked" ? "×" : "◇"}</span>{step}{phase !== "idle" && <span className="sr-only"> — {t[phase]}</span>}</li>;
          })}
        </ol>
      </div>
    </section>
  );
}
