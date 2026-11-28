"use client";

import Image from "next/image";
import Link from "next/link";
import type { Project } from "../types/project";
import { useImperativeHandle, useRef, useState, type PointerEvent, type Ref } from "react";
import type { Lang } from "@/src/hooks/useLang";

const copy = {
  en: { title: "FinTech lab", demo: "Simulation · demo data", overview: "Account", transfer: "Transfer", activity: "Activity", balance: "Available balance", recent: "Recent activity", sample: "Sample deposit", recipient: "Demo recipient", amount: "Amount in TJS", send: "Simulate transfer", complete: "Transfer complete", declined: "Insufficient funds", invalid: "Enter a positive amount with up to two decimals.", retry: "New transfer", reset: "Reset demo" },
  ru: { title: "Финтех-лаборатория", demo: "Симуляция · демоданные", overview: "Счёт", transfer: "Перевод", activity: "История", balance: "Доступно на счёте", recent: "Последние операции", sample: "Тестовое пополнение", recipient: "Тестовый получатель", amount: "Сумма в TJS", send: "Выполнить демоперевод", complete: "Перевод выполнен", declined: "Недостаточно средств", invalid: "Введите положительную сумму с точностью до двух знаков.", retry: "Новый перевод", reset: "Сбросить демо" },
  tj: { title: "Озмоишгоҳи финтех", demo: "Симулятсия · додаҳои намунавӣ", overview: "Ҳисоб", transfer: "Интиқол", activity: "Таърих", balance: "Бақияи дастрас", recent: "Амалиёти охирин", sample: "Пуркунии намунавӣ", recipient: "Гирандаи намунавӣ", amount: "Маблағ бо TJS", send: "Иҷрои интиқоли озмоишӣ", complete: "Интиқол иҷро шуд", declined: "Маблағ нокифоя аст", invalid: "Маблағи мусбатро бо то ду рақами пас аз вергул ворид кунед.", retry: "Интиқоли нав", reset: "Бозсозии намоиш" },
} as const;

const launcherCopy = {
  en: { home: "Home screen", bank: "Bank", work: "Projects", profile: "Profile", sleep: "Lock screen", wake: "Wake screen", resume: "Open CV", all: "All projects" },
  ru: { home: "Домашний экран", bank: "Банк", work: "Проекты", profile: "Профиль", sleep: "Заблокировать экран", wake: "Включить экран", resume: "Открыть CV", all: "Все проекты" },
  tj: { home: "Экрани асосӣ", bank: "Бонк", work: "Лоиҳаҳо", profile: "Маълумоти касбӣ", sleep: "Қулф кардани экран", wake: "Фаъол кардани экран", resume: "Кушодани ҳолнома", all: "Ҳамаи лоиҳаҳо" },
};
const phoneGuide = {
  en: {
    title: "Phone guide",
    home: "Home",
    profile: "Profile",
    locked: "Lock screen",
    hints: {
      locked: "Press the side button to wake the phone.",
      home: "Tap an app icon to open the bank, projects, or profile.",
      overview: "Open Transfer to try a payment. Use the bottom bar to switch bank screens.",
      transfer: "Enter an amount in TJS and send a simulated transfer.",
      receipt: "Open Activity to see the payment, or start a new transfer.",
      activity: "Review your demo payments. Reset the demo here to start over.",
      work: "Open a project to read its case study. The home bar returns to your apps.",
      profile: "Browse the professional profile or open the CV. Use the home bar to switch apps.",
    },
  },
  ru: {
    title: "Карта телефона",
    home: "Главная",
    profile: "Профиль",
    locked: "Экран блокировки",
    hints: {
      locked: "Нажмите боковую кнопку, чтобы включить экран.",
      home: "Нажмите на иконку, чтобы открыть банк, проекты или профиль.",
      overview: "Чтобы испытать демо, откройте вкладку «Перевод» на телефоне.",
      transfer: "Введите сумму в TJS и отправьте тестовый перевод.",
      receipt: "Перевод появится в «Истории». Здесь же можно начать новый.",
      activity: "Здесь видны тестовые операции. Сброс вернёт исходный баланс.",
      work: "Откройте проект, чтобы прочитать кейс. Нижняя полоска вернёт к приложениям.",
      profile: "Откройте профиль или CV. Нижняя полоска вернёт к приложениям.",
    },
  },
  tj: {
    title: "Харитаи телефон",
    home: "Асосӣ",
    profile: "Профил",
    locked: "Экрани қулф",
    hints: {
      locked: "Барои фаъол кардани экран тугмаи паҳлӯиро пахш кунед.",
      home: "Барои кушодани бонк, лоиҳаҳо ё профил нишонаи барномаро пахш кунед.",
      overview: "Барои санҷидани намоиш бахши «Интиқол»-ро дар телефон кушоед.",
      transfer: "Маблағро бо TJS ворид кунед ва интиқоли озмоиширо анҷом диҳед.",
      receipt: "Интиқол дар «Таърих» пайдо мешавад. Метавонед интиқоли нав оғоз кунед.",
      activity: "Амалиётҳои озмоишӣ дар ин ҷо ҳастанд. Бозсозӣ бақияи аввалияро бармегардонад.",
      work: "Барои хондани шарҳи техникӣ лоиҳаро кушоед. Хати поён ба барномаҳо бармегардонад.",
      profile: "Профил ё CV-ро кушоед. Хати поён ба барномаҳо бармегардонад.",
    },
  },
} as const;

type App = "home" | "bank" | "work" | "profile";

type Screen = "overview" | "transfer" | "activity";
type Result = { kind: "complete"; amount: number } | { kind: "declined" | "invalid" };
const reducedMotion = "(prefers-reduced-motion: reduce)";
const openingBalance = 248000;
const appKeys: App[] = ["home", "bank", "work", "profile"];
const screenKeys: Screen[] = ["overview", "transfer", "activity"];

export default function FintechLab({ lang, portrait, portraitAlt, role, projects, startRef }: { lang: Lang; portrait: string; portraitAlt: string; role: string; projects: Project[]; startRef: Ref<() => void> }) {
  const t = copy[lang];
  const labels = launcherCopy[lang];
  const guide = phoneGuide[lang];
  const [app, setApp] = useState<App>("bank");
  const [locked, setLocked] = useState(false);
  const [frontFacing, setFrontFacing] = useState(false);
  const [screen, setScreen] = useState<Screen>("overview");
  const [amount, setAmount] = useState("125");
  const [transfers, setTransfers] = useState<number[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const device = useRef<HTMLDivElement>(null);
  const balance = openingBalance - transfers.reduce((total, value) => total + value, 0);
  const number = new Intl.NumberFormat(lang === "tj" ? "tg" : lang, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const money = (cents: number) => number.format(cents / 100);
  const appLabels = { home: guide.home, bank: labels.bank, work: labels.work, profile: guide.profile };
  const location = locked ? guide.locked : app === "bank" ? `${labels.bank} / ${t[screen]}` : appLabels[app];
  const hintKey = locked ? "locked" : app !== "bank" ? app : result?.kind === "complete" ? "receipt" : screen;

  function changeScreen(next: Screen) {
    setScreen(next);
    setResult(null);
    if (next === "transfer") focusControl("#lab-amount");
  }

  function focusControl(selector: string) {
    requestAnimationFrame(() => device.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true }));
  }

  function openApp(next: App) {
    setLocked(false);
    setApp(next);
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = amount.trim().replace(",", ".");
    const cents = Math.round(Number(value) * 100);
    if (!/^\d+(?:\.\d{1,2})?$/.test(value) || !Number.isSafeInteger(cents) || cents <= 0) {
      setResult({ kind: "invalid" });
      return;
    }
    if (cents > balance) {
      setResult({ kind: "declined" });
      return;
    }
    setTransfers((previous) => [cents, ...previous]);
    setResult({ kind: "complete", amount: cents });
    focusControl(".lab-receipt [role=status]");
  }

  function reset() {
    setTransfers([]);
    setAmount("125");
    changeScreen("overview");
    focusControl(".lab-controls button[aria-pressed=true]");
  }

  useImperativeHandle(startRef, () => () => {
    setFrontFacing(true);
    openApp("bank");
  });

  function tiltPhone(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia(reducedMotion).matches) return;
    if (frontFacing) return;
    const phone = event.currentTarget;
    const rect = phone.getBoundingClientRect();
    const clamp = (value: number) => Math.min(1, Math.max(-1, value));
    const x = clamp((event.clientX - rect.left) / rect.width * 2 - 1);
    const y = clamp((event.clientY - rect.top) / rect.height * 2 - 1);
    phone.style.setProperty("--phone-tip-x", `${-y * 7}deg`);
    phone.style.setProperty("--phone-tip-y", `${x * 9}deg`);
  }

  function resetTilt(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.removeProperty("--phone-tip-x");
    event.currentTarget.style.removeProperty("--phone-tip-y");
  }

  function moveLight(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia(reducedMotion).matches) return;
    const stage = event.currentTarget;
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    stage.style.setProperty("--lab-light-x", `${x * 33}%`);
    stage.style.setProperty("--lab-light-y", `${y * 29}%`);
  }

  function resetLight(event: PointerEvent<HTMLElement>) {
    event.currentTarget.style.removeProperty("--lab-light-x");
    event.currentTarget.style.removeProperty("--lab-light-y");
  }

  function movePortraitLight(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia(reducedMotion).matches) return;
    const frame = event.currentTarget;
    const rect = frame.getBoundingClientRect();
    frame.style.setProperty("--portrait-light-x", `${(event.clientX - rect.left) / rect.width * 100}%`);
    frame.style.setProperty("--portrait-light-y", `${(event.clientY - rect.top) / rect.height * 100}%`);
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
    <section className="lab-stage" aria-label={t.title} onPointerMove={moveLight} onPointerLeave={resetLight}>
      <div className="lab-light" aria-hidden="true"><span /><span /></div>
      <div className="lab-orbit" aria-hidden="true"><span /></div>
      <figure className="studio-portrait" onPointerMove={movePortraitLight}>
        <div className="studio-portrait-image">
          <Image src={portrait} alt={portraitAlt} fill unoptimized={portrait.startsWith("https:")} sizes="(max-width: 450px) 80vw, (max-width: 680px) 368px, (max-width: 1040px) 52vw, 34vw" preload />
        </div>
      </figure>
      <div id="lab" className="lab-device" data-view={frontFacing ? "front" : "angled"} ref={device} tabIndex={-1}
        onPointerMove={tiltPhone} onPointerLeave={resetTilt}
        onKeyDown={(event) => {
          if (event.key === "Escape") setFrontFacing(false);
        }}>
        <button className="lab-hardware lab-hardware-lock" type="button" aria-label={locked ? labels.wake : labels.sleep} onClick={() => setLocked((value) => !value)} />
        <button className="lab-hardware lab-hardware-home" type="button" aria-label={labels.home} onClick={() => { openApp("home"); focusControl(".lab-launcher button"); }} />
        <div className="lab-chassis" aria-hidden="true">
          <span className="lab-backplate" />
          <span className="lab-depth-layer lab-depth-front" />
          <span className="lab-depth-layer lab-depth-mid" />
          <span className="lab-depth-layer lab-depth-rear" />
          <span className="lab-sidewall lab-sidewall-right"><i /><i /></span>
          <span className="lab-sidewall lab-sidewall-left"><i /><i /></span>
          <span className="lab-endcap lab-endcap-top" />
          <span className="lab-endcap lab-endcap-bottom" />
        </div>
        <div className={`lab-screen ${locked || app === "home" ? "lab-screen-dark" : ""}`}>
          <div className="lab-island" aria-hidden="true" />
          <div className="lab-status-bar" aria-hidden="true">
            <span>9:41</span>
            <span className="lab-status-icons"><i className="lab-signal" /><i className="lab-battery" /></span>
          </div>
          {locked ? (
            <div className="lab-locked"><button className="lab-primary" type="button" onClick={() => { setLocked(false); focusControl(".lab-home-key"); }}>{labels.wake}</button></div>
          ) : (
            <>
              {app === "home" && <div className="lab-launcher">
                <h2>{labels.home}</h2>
                <div className="lab-apps">
                  {(["bank", "work", "profile"] as const).map((item) => <button type="button" key={item} onClick={() => { openApp(item); focusControl(".lab-home-key"); }}>
                    <span className={`lab-app-icon lab-app-icon-${item}`} aria-hidden="true"><i /></span>{labels[item]}
                  </button>)}
                </div>
              </div>}
              {app === "work" && <div className="lab-body lab-mini-app">
                <h2>{labels.work}</h2>
                {projects.slice(0, 3).map((project) => <Link key={project.slug} href={`/projects/${project.slug}`}>{project.title}</Link>)}
                <Link href="/projects">{labels.all}</Link>
              </div>}
              {app === "profile" && <div className="lab-body lab-mini-app">
                <h2>{portraitAlt}</h2><p>{role}</p>
                <Link href="/profile">{labels.profile}</Link><Link href="/cv">{labels.resume}</Link>
              </div>}
              {app === "bank" && <>
                <header className="lab-top">
                  <Image className="lab-mark" src="/logo-kn.jpg" alt="" width={40} height={40} />
                  <div><h2>{t.title}</h2><p>{t.demo}</p></div>
                </header>
                <div className="lab-body" key={screen}>
                  {screen === "overview" && (
                    <>
                      <div className="lab-balance">
                        <p>{t.balance}</p>
                        <div><strong>{money(balance)}</strong><span>TJS</span></div>
                        <div className="lab-card-art" aria-hidden="true" />
                      </div>
                      {transactionList(false)}
                    </>
                  )}
                  {screen === "transfer" && (
                    result?.kind === "complete" ? (
                      <div className="lab-receipt">
                        <span aria-hidden="true">✓</span>
                        <p role="status" tabIndex={-1}>{t.complete}</p>
                        <strong>{money(result.amount)} TJS</strong>
                        <button className="lab-text-button" type="button" onClick={() => changeScreen("transfer")}>{t.retry}</button>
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
                  {screenKeys.map((key) => <button type="button" key={key} aria-pressed={screen === key} onClick={() => { if (screen !== key) changeScreen(key); }}>{t[key]}</button>)}
                </div>
              </>}
              <button className="lab-home-key" type="button" aria-label={labels.home} onClick={() => { openApp("home"); focusControl(".lab-launcher button"); }}><i aria-hidden="true" /></button>
            </>
          )}
        </div>
      </div>
      <aside className="lab-guide" aria-labelledby="lab-guide-title">
        <h3 id="lab-guide-title">{guide.title}</h3>
        <ul className="lab-guide-rail" role="list">
          {appKeys.map((item) => (
            <li key={item}>
              <button type="button" aria-controls="lab" aria-current={!locked && app === item ? "location" : undefined}
                onClick={() => {
                  openApp(item);
                  device.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
                }}>
                {appLabels[item]}
              </button>
            </li>
          ))}
        </ul>
        <div className="lab-guide-context" aria-live="polite">
          <p className="lab-guide-location">{location}</p>
          <p className="lab-guide-hint">{guide.hints[hintKey]}</p>
        </div>
      </aside>
    </section>
  );
}
