"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Lang } from "@/src/hooks/useLang";

type Screen = "account" | "transfer" | "activity";
type Flow = "idle" | "editing" | "invalid" | "declined" | "confirming" | "authorizing" | "success";
type Entry = { id: number; label: string; cents: number };

const copy = {
  en: {
    region: "Banking demo with synthetic data", app: "KN Wallet", demo: "Simulation · demo data", balance: "Available balance", account: "Account", transfer: "Transfer",
    activity: "Activity", recent: "Recent activity", seeAll: "See all", send: "Send", topUp: "Top up", pay: "Pay", recipient: "Demo recipient", card: "Card ·· 4242",
    amount: "Amount", continue: "Continue", invalid: "Enter a positive amount with up to two decimals.", declined: "Not enough funds for this transfer.",
    confirmTitle: "Confirm transfer", confirmBody: "Biometric check is simulated. No real payment is made.", confirm: "Confirm with biometrics", authorizing: "Checking…", cancel: "Cancel",
    done: "Transfer sent", to: "To", fee: "Fee", ref: "Reference", newTransfer: "New transfer", reset: "Reset demo", inspect: "Inspect build",
    inspectorTitle: "How this screen is built", view: "View", state: "State", requests: "Requests", note: "Illustrative structure with synthetic data. Not production code and not any real product.",
    seed: ["Sample deposit", "Groceries", "Mobile top-up"], sent: "Transfer to demo recipient",
  },
  ru: {
    region: "Банковское демо на синтетических данных", app: "KN Wallet", demo: "Симуляция · демоданные", balance: "Доступно на счёте", account: "Счёт", transfer: "Перевод",
    activity: "История", recent: "Последние операции", seeAll: "Все", send: "Перевести", topUp: "Пополнить", pay: "Оплатить", recipient: "Тестовый получатель", card: "Карта ·· 4242",
    amount: "Сумма", continue: "Продолжить", invalid: "Введите положительную сумму с точностью до двух знаков.", declined: "Недостаточно средств для перевода.",
    confirmTitle: "Подтверждение перевода", confirmBody: "Биометрия симулируется. Реальный платёж не выполняется.", confirm: "Подтвердить биометрией", authorizing: "Проверяем…", cancel: "Отмена",
    done: "Перевод отправлен", to: "Кому", fee: "Комиссия", ref: "Номер", newTransfer: "Новый перевод", reset: "Сбросить демо", inspect: "Режим инспектора",
    inspectorTitle: "Как устроен экран", view: "Экран", state: "Состояние", requests: "Запросы", note: "Иллюстративная структура на синтетических данных. Это не продакшен-код и не реальный продукт.",
    seed: ["Тестовое пополнение", "Продукты", "Мобильная связь"], sent: "Перевод тестовому получателю",
  },
  tj: {
    region: "Намоиши бонкӣ бо додаҳои синтетикӣ", app: "KN Wallet", demo: "Симулятсия · додаҳои намунавӣ", balance: "Бақияи дастрас", account: "Ҳисоб", transfer: "Интиқол",
    activity: "Таърих", recent: "Амалиёти охирин", seeAll: "Ҳама", send: "Интиқол", topUp: "Пур кардан", pay: "Пардохт", recipient: "Гирандаи намунавӣ", card: "Корт ·· 4242",
    amount: "Маблағ", continue: "Идома", invalid: "Маблағи мусбатро бо то ду рақами пас аз вергул ворид кунед.", declined: "Барои интиқол маблағ нокифоя аст.",
    confirmTitle: "Тасдиқи интиқол", confirmBody: "Санҷиши биометрӣ симулятсия аст. Пардохти воқеӣ иҷро намешавад.", confirm: "Тасдиқ бо биометрия", authorizing: "Санҷиш…", cancel: "Бекор",
    done: "Интиқол фиристода шуд", to: "Ба", fee: "Ҳаққи хизмат", ref: "Рақам", newTransfer: "Интиқоли нав", reset: "Бозсозии намоиш", inspect: "Реҷаи нозир",
    inspectorTitle: "Экран чӣ тавр сохта шудааст", view: "Экран", state: "Ҳолат", requests: "Дархостҳо", note: "Сохтори намунавӣ бо додаҳои синтетикӣ. Ин коди истеҳсолӣ ва маҳсулоти воқеӣ нест.",
    seed: ["Пуркунии намунавӣ", "Хӯрокворӣ", "Алоқаи мобилӣ"], sent: "Интиқол ба гирандаи намунавӣ",
  },
} as const;

const seedCents = [300000, -41250, -5000];
const flowSteps: Flow[] = ["idle", "editing", "confirming", "authorizing", "success"];
const viewNames: Record<Screen, string> = { account: "AccountView", transfer: "TransferView", activity: "ActivityView" };
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useCountUp(value: number) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const duration = reduced() ? 0 : 600;
    const start = performance.now();
    const origin = from.current;
    let frame = 0;
    const tick = (now: number) => {
      const progress = duration ? Math.min(1, (now - start) / duration) : 1;
      const eased = 1 - Math.pow(1 - progress, 3);
      setShown(Math.round(origin + (value - origin) * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
      else from.current = value;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return shown;
}

export default function PhoneLab({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const [screen, setScreen] = useState<Screen>("account");
  const [flow, setFlow] = useState<Flow>("idle");
  const [amount, setAmount] = useState("125");
  const [sent, setSent] = useState<number[]>([]);
  const [lastSent, setLastSent] = useState<{ cents: number; ref: string } | null>(null);
  const [inspect, setInspect] = useState(false);
  const [log, setLog] = useState<string[]>(["GET /v1/accounts/demo → 200"]);
  const screenRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const entries: Entry[] = [
    ...sent.map((cents, index) => ({ id: 100 + sent.length - index, label: t.sent, cents: -cents })),
    ...seedCents.map((cents, index) => ({ id: index, label: t.seed[index], cents })),
  ];
  const balance = entries.reduce((total, entry) => total + entry.cents, 0);
  const shownBalance = useCountUp(balance);
  const number = new Intl.NumberFormat(lang === "tj" ? "ru" : lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money = (cents: number) => number.format(cents / 100);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function addLog(line: string) {
    setLog((previous) => [line, ...previous].slice(0, 4));
  }

  function focus(selector: string) {
    requestAnimationFrame(() => screenRef.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true }));
  }

  function go(next: Screen) {
    window.clearTimeout(timer.current);
    setScreen(next);
    setFlow(next === "transfer" ? "editing" : "idle");
    if (next === "transfer") focus("#lab-amount");
    if (next === "activity") addLog("GET /v1/accounts/demo/transactions → 200");
  }

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = amount.trim().replace(",", ".");
    const cents = Math.round(Number(value) * 100);
    if (!/^\d+(?:\.\d{1,2})?$/.test(value) || !Number.isSafeInteger(cents) || cents <= 0) {
      setFlow("invalid");
      addLog("validate(amount) → invalid_format");
      return;
    }
    if (cents > balance) {
      setFlow("declined");
      addLog("validate(amount) → insufficient_funds");
      return;
    }
    setFlow("confirming");
    focus(".lg-confirm button");
  }

  function authorize() {
    const cents = Math.round(Number(amount.trim().replace(",", ".")) * 100);
    setFlow("authorizing");
    timer.current = window.setTimeout(() => {
      const ref = `KN-${String(1000 + sent.length + 1)}`;
      setSent((previous) => [cents, ...previous]);
      setLastSent({ cents, ref });
      setFlow("success");
      addLog(`POST /v1/transfers → 201 ${ref}`);
      focus(".lg-receipt [role=status]");
    }, reduced() ? 50 : 900);
  }

  function reset() {
    window.clearTimeout(timer.current);
    setSent([]);
    setAmount("125");
    setLastSent(null);
    setLog(["GET /v1/accounts/demo → 200"]);
    setScreen("account");
    setFlow("idle");
  }

  const transactionList = (limit?: number) => (
    <ul className="lg-tx" data-inspect="TransactionList">
      {entries.slice(0, limit).map((entry) => (
        <li key={entry.id}>
          <span>{entry.label}<small>{entry.cents > 0 ? t.card : t.recipient}</small></span>
          <strong className={entry.cents > 0 ? "lg-in" : undefined}>{entry.cents > 0 ? "+" : "−"}{money(Math.abs(entry.cents))}</strong>
        </li>
      ))}
    </ul>
  );

  const stateName = flow === "invalid" || flow === "declined" ? `editing(error: ${flow})` : flow;

  return (
    <div className="lg-lab" id="lab" tabIndex={-1} data-inspect={inspect}>
      <div className="lg-lab-stage">
        <div className="lg-phone">
          <div className="lg-screen" ref={screenRef} role="region" aria-label={t.region}>
            <div className="lg-island" aria-hidden="true" />
            <div className="lg-statusbar" aria-hidden="true"><span>9:41</span><span><i /><i /></span></div>
            <header className="lg-app-bar" data-inspect="NavigationBar">
              <Image src="/logo-kn.jpg" alt="" width={30} height={30} />
              <div><strong>{t.app}</strong><small>{t.demo}</small></div>
            </header>
            <div className="lg-app-body lg-screen-enter" key={`${screen}-${flow === "success" ? "done" : flow === "confirming" || flow === "authorizing" ? "confirm" : "main"}`} data-inspect={viewNames[screen]}>
              {screen === "account" && (
                <>
                  <div className="lg-balance" data-inspect="BalanceCard">
                    <p>{t.balance}</p>
                    <strong aria-live="polite">{money(shownBalance)}<small>TJS</small></strong>
                    <div className="lg-balance-meta"><span>{t.card}</span><span>DEMO</span></div>
                  </div>
                  <div className="lg-quick" data-inspect="QuickActions">
                    <button type="button" onClick={() => go("transfer")}><span aria-hidden="true">↗</span>{t.send}</button>
                    <button type="button" disabled aria-disabled="true"><span aria-hidden="true">+</span>{t.topUp}</button>
                    <button type="button" disabled aria-disabled="true"><span aria-hidden="true">≡</span>{t.pay}</button>
                  </div>
                  <div className="lg-list-title"><span>{t.recent}</span><button type="button" className="lg-phone-secondary" style={{ width: "auto", minHeight: 0 }} onClick={() => go("activity")}>{t.seeAll}</button></div>
                  {transactionList(3)}
                </>
              )}

              {screen === "transfer" && (flow === "confirming" || flow === "authorizing") && (
                <div className="lg-confirm" data-inspect="ConfirmSheet">
                  <span className="lg-face" data-scanning={flow === "authorizing"} aria-hidden="true" />
                  <strong style={{ fontSize: 16 }}>{t.confirmTitle}</strong>
                  <span style={{ fontSize: 24, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{money(Math.round(Number(amount.replace(",", ".")) * 100))} TJS</span>
                  <small style={{ color: "var(--s-muted)" }}>{t.confirmBody}</small>
                  <button type="button" className="lg-phone-primary" onClick={authorize} disabled={flow === "authorizing"}>{flow === "authorizing" ? t.authorizing : t.confirm}</button>
                  <button type="button" className="lg-phone-secondary" onClick={() => setFlow("editing")} disabled={flow === "authorizing"}>{t.cancel}</button>
                </div>
              )}

              {screen === "transfer" && flow === "success" && lastSent && (
                <div className="lg-receipt" data-inspect="ReceiptView">
                  <span className="lg-check" aria-hidden="true">✓</span>
                  <p role="status" tabIndex={-1}>{t.done}</p>
                  <strong>{money(lastSent.cents)} TJS</strong>
                  <dl>
                    <dt>{t.to}</dt><dd>{t.recipient}</dd>
                    <dt>{t.fee}</dt><dd>0.00</dd>
                    <dt>{t.ref}</dt><dd>{lastSent.ref}</dd>
                  </dl>
                  <button type="button" className="lg-phone-secondary" onClick={() => go("transfer")}>{t.newTransfer}</button>
                </div>
              )}

              {screen === "transfer" && !["confirming", "authorizing", "success"].includes(flow) && (
                <form onSubmit={review} style={{ display: "contents" }}>
                  <div className="lg-recipient" data-inspect="RecipientRow">
                    <span className="lg-avatar" aria-hidden="true">DR</span>
                    <span>{t.recipient}<small style={{ display: "block", color: "var(--s-muted)", fontSize: 10 }}>+992 ·· ·· 42</small></span>
                  </div>
                  <div className="lg-field" data-inspect="AmountField">
                    <label htmlFor="lab-amount">{t.amount}</label>
                    <div className="lg-amount">
                      <input id="lab-amount" value={amount} inputMode="decimal" maxLength={12} autoComplete="off"
                        aria-invalid={flow === "invalid" || flow === "declined"} aria-describedby={flow === "invalid" || flow === "declined" ? "lab-error" : undefined}
                        onChange={(event) => { setAmount(event.target.value); setFlow("editing"); }} />
                      <span>TJS</span>
                    </div>
                  </div>
                  <div className="lg-chips">
                    {["50", "125", "500"].map((preset) => <button type="button" key={preset} onClick={() => { setAmount(preset); setFlow("editing"); }}>{preset}</button>)}
                  </div>
                  {(flow === "invalid" || flow === "declined") && <p className="lg-error" id="lab-error" role="alert">{t[flow]}</p>}
                  <button type="submit" className="lg-phone-primary" data-inspect="PrimaryButton">{t.continue}</button>
                </form>
              )}

              {screen === "activity" && (
                <>
                  <div className="lg-list-title"><span>{t.recent}</span></div>
                  {transactionList()}
                  <button type="button" className="lg-phone-secondary" onClick={reset}>{t.reset}</button>
                </>
              )}
            </div>
            <nav className="lg-tabbar" aria-label={t.app} data-inspect="TabBar">
              {(["account", "transfer", "activity"] as const).map((item) => (
                <button type="button" key={item} aria-current={screen === item ? "page" : undefined} onClick={() => go(item)}>
                  <i aria-hidden="true" />{t[item]}
                </button>
              ))}
            </nav>
          </div>
        </div>
        <div className="lg-lab-toolbar">
          <button type="button" role="switch" aria-checked={inspect} className="lg-switch" onClick={() => setInspect((value) => !value)}>
            <span className="lg-switch-track" aria-hidden="true" />{t.inspect}
          </button>
        </div>
      </div>
      {inspect && (
        <aside className="lg-inspector" aria-label={t.inspectorTitle}>
          <h3>{t.inspectorTitle}</h3>
          <dl>
            <dt>{t.view}</dt><dd>{viewNames[screen]}{screen === "transfer" ? " → TransferViewModel" : ""}</dd>
            <dt>{t.state}</dt>
            <dd>
              <ol className="lg-state" aria-label={stateName}>
                {flowSteps.map((step) => <li key={step} aria-current={(flow === step || (step === "editing" && (flow === "invalid" || flow === "declined"))) ? "step" : undefined}>{step}</li>)}
              </ol>
            </dd>
            <dt>{t.requests}</dt>
            <dd><ul className="lg-log">{log.map((line, index) => <li key={`${index}-${line}`}><b>›</b> {line}</li>)}</ul></dd>
          </dl>
          <p className="lg-inspector-note">{t.note}</p>
        </aside>
      )}
    </div>
  );
}
