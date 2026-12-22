"use client";

import Image from "next/image";
import Link from "next/link";
import type { Project } from "../types/project";
import { useEffect, useImperativeHandle, useRef, useState, type PointerEvent, type Ref } from "react";
import { useLang, type Lang } from "@/src/hooks/useLang";
import type { SiteContent } from "../data/site-content";
import ContactIcon from "./ContactIcon";

export const copy = {
  en: { title: "FinTech lab", demo: "Simulation · demo data", overview: "Account", transfer: "Transfer", activity: "Activity", balance: "Available balance", recent: "Recent activity", sample: "Sample deposit", recipient: "Demo recipient", amount: "Amount in TJS", send: "Simulate transfer", complete: "Transfer complete", declined: "Insufficient funds", invalid: "Enter a positive amount with up to two decimals.", retry: "New transfer", reset: "Reset demo" },
  ru: { title: "Финтех-лаборатория", demo: "Симуляция · демоданные", overview: "Счёт", transfer: "Перевод", activity: "История", balance: "Доступно на счёте", recent: "Последние операции", sample: "Тестовое пополнение", recipient: "Тестовый получатель", amount: "Сумма в TJS", send: "Выполнить демоперевод", complete: "Перевод выполнен", declined: "Недостаточно средств", invalid: "Введите положительную сумму с точностью до двух знаков.", retry: "Новый перевод", reset: "Сбросить демо" },
  tj: { title: "Озмоишгоҳи финтех", demo: "Симулятсия · додаҳои намунавӣ", overview: "Ҳисоб", transfer: "Интиқол", activity: "Таърих", balance: "Бақияи дастрас", recent: "Амалиёти охирин", sample: "Пуркунии намунавӣ", recipient: "Гирандаи намунавӣ", amount: "Маблағ бо TJS", send: "Иҷрои интиқоли озмоишӣ", complete: "Интиқол иҷро шуд", declined: "Маблағ нокифоя аст", invalid: "Маблағи мусбатро бо то ду рақами пас аз вергул ворид кунед.", retry: "Интиқоли нав", reset: "Бозсозии намоиш" },
} as const;

const launcherCopy = {
  en: { home: "Home screen", bank: "Bank", work: "Projects", profile: "Profile", contact: "Contact", settings: "Settings", sleep: "Lock screen", wake: "Wake screen", resume: "Open CV", all: "All projects", lockHint: "Press the side button or tap below", date: "Monday · Fintech lab" },
  ru: { home: "Домашний экран", bank: "Банк", work: "Проекты", profile: "Профиль", contact: "Контакты", settings: "Настройки", sleep: "Заблокировать экран", wake: "Включить экран", resume: "Открыть CV", all: "Все проекты", lockHint: "Нажмите боковую кнопку или кнопку ниже", date: "Понедельник · Финтех-лаборатория" },
  tj: { home: "Экрани асосӣ", bank: "Бонк", work: "Лоиҳаҳо", profile: "Маълумоти касбӣ", contact: "Тамос", settings: "Танзимот", sleep: "Қулф кардани экран", wake: "Фаъол кардани экран", resume: "Кушодани ҳолнома", all: "Ҳамаи лоиҳаҳо", lockHint: "Тугмаи паҳлӯ ё тугмаи поёнро пахш кунед", date: "Душанбе · Озмоишгоҳи финтех" },
};

const extraCopy = {
  en: {
    email: "Email", copy: "Copy email", copied: "Email copied", failed: "Could not copy", write: "Write to me",
    motion: "Turn with page scroll", wallpaper: "Wallpaper", language: "Language", explorer: "Explorer", resetAll: "Reset phone", version: "KN OS · demo build",
    walls: { ember: "Ember", graphite: "Graphite", pearl: "Pearl" },
    exploreTitle: "Explorer", exploreScreen: "Screen", exploreParts: "Components", exploreState: "State", exploreEvents: "Events",
    exploreNote: "Illustrative structure with synthetic data. Not production code or a real product.",
    hintContact: "Open a channel or copy the email address.", hintSettings: "Change wallpaper, language and motion. Explorer shows how each screen is built.",
  },
  ru: {
    email: "Почта", copy: "Скопировать адрес", copied: "Адрес скопирован", failed: "Не удалось скопировать", write: "Написать мне",
    motion: "Поворот при прокрутке", wallpaper: "Обои", language: "Язык", explorer: "Исследователь", resetAll: "Сбросить телефон", version: "KN OS · демосборка",
    walls: { ember: "Гранат", graphite: "Графит", pearl: "Жемчуг" },
    exploreTitle: "Исследователь", exploreScreen: "Экран", exploreParts: "Компоненты", exploreState: "Состояние", exploreEvents: "События",
    exploreNote: "Иллюстративная структура на синтетических данных. Не продакшен-код и не реальный продукт.",
    hintContact: "Откройте канал связи или скопируйте адрес почты.", hintSettings: "Смените обои, язык и движение. «Исследователь» показывает, как устроен каждый экран.",
  },
  tj: {
    email: "Почта", copy: "Нусхабардории нишонӣ", copied: "Нишонӣ нусхабардорӣ шуд", failed: "Нусхабардорӣ нашуд", write: "Ба ман нависед",
    motion: "Гардиш ҳангоми ҳаракат", wallpaper: "Тасвири замина", language: "Забон", explorer: "Тадқиқотчӣ", resetAll: "Бозсозии телефон", version: "KN OS · сохтори намоишӣ",
    walls: { ember: "Анор", graphite: "Графит", pearl: "Марворид" },
    exploreTitle: "Тадқиқотчӣ", exploreScreen: "Экран", exploreParts: "Ҷузъҳо", exploreState: "Ҳолат", exploreEvents: "Рӯйдодҳо",
    exploreNote: "Сохтори намунавӣ бо додаҳои синтетикӣ. Ин коди истеҳсолӣ ва маҳсулоти воқеӣ нест.",
    hintContact: "Канали алоқаро кушоед ё нишонии почтаро нусхабардорӣ кунед.", hintSettings: "Замина, забон ва ҳаракатро иваз кунед. «Тадқиқотчӣ» сохтори ҳар экранро нишон медиҳад.",
  },
} as const;

const phoneGuide = {
  en: {
    title: "Phone guide",
    home: "Home",
    profile: "Profile",
    locked: "Lock screen",
    hints: {
      locked: "Press the side button to wake the phone.",
      home: "Tap an app: bank, projects, profile, contact or settings.",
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
      home: "Откройте приложение: банк, проекты, профиль, контакты или настройки.",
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
      home: "Барномаро кушоед: бонк, лоиҳаҳо, профил, тамос ё танзимот.",
      overview: "Барои санҷидани намоиш бахши «Интиқол»-ро дар телефон кушоед.",
      transfer: "Маблағро бо TJS ворид кунед ва интиқоли озмоиширо анҷом диҳед.",
      receipt: "Интиқол дар «Таърих» пайдо мешавад. Метавонед интиқоли нав оғоз кунед.",
      activity: "Амалиётҳои озмоишӣ дар ин ҷо ҳастанд. Бозсозӣ бақияи аввалияро бармегардонад.",
      work: "Барои хондани шарҳи техникӣ лоиҳаро кушоед. Хати поён ба барномаҳо бармегардонад.",
      profile: "Профил ё CV-ро кушоед. Хати поён ба барномаҳо бармегардонад.",
    },
  },
} as const;

type App = "home" | "bank" | "work" | "profile" | "contact" | "settings";
type Wallpaper = "ember" | "graphite" | "pearl";
const wallpapers: Wallpaper[] = ["ember", "graphite", "pearl"];
const languages: Lang[] = ["en", "ru", "tj"];

type Screen = "overview" | "transfer" | "activity";
type Result = { kind: "complete"; amount: number } | { kind: "declined" | "invalid" };
const reducedMotion = "(prefers-reduced-motion: reduce)";
const openingBalance = 248000;
const appKeys: App[] = ["home", "bank", "work", "profile", "contact", "settings"];
const launcherApps = ["bank", "work", "profile", "contact", "settings"] as const;
const screenKeys: Screen[] = ["overview", "transfer", "activity"];

export default function FintechLab({ lang, portrait, portraitAlt, role, projects, contacts, startRef }: { lang: Lang; portrait: string; portraitAlt: string; role: string; projects: Project[]; contacts: SiteContent["contacts"]; startRef: Ref<() => void> }) {
  const t = copy[lang];
  const labels = launcherCopy[lang];
  const guide = phoneGuide[lang];
  const x = extraCopy[lang];
  const { changeLang } = useLang();
  const [motionOn, setMotionOn] = useState(true);
  const [wallpaper, setWallpaper] = useState<Wallpaper>("ember");
  const [explorer, setExplorer] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState<"copied" | "failed" | null>(null);
  const [events, setEvents] = useState<string[]>(["boot · KN OS ready"]);
  const email = contacts.email.replace(/^mailto:/, "");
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
  const appLabels = { home: guide.home, bank: labels.bank, work: labels.work, profile: guide.profile, contact: labels.contact, settings: labels.settings };
  const location = locked ? guide.locked : app === "bank" ? `${labels.bank} / ${t[screen]}` : appLabels[app];
  const hintKey = locked ? "locked" : app !== "bank" ? app : result?.kind === "complete" ? "receipt" : screen;
  const hint = hintKey === "contact" ? x.hintContact : hintKey === "settings" ? x.hintSettings : guide.hints[hintKey];
  const viewName = locked ? "LockScreen" : ({ home: "HomeScreen", work: "ProjectsApp", profile: "ProfileApp", contact: "ContactApp", settings: "SettingsApp", bank: `BankApp › ${screen === "overview" ? "AccountView" : screen === "transfer" ? (result?.kind === "complete" ? "ReceiptView" : "TransferForm") : "ActivityView"}` } as const)[app];
  const parts = locked ? ["Clock", "WakeButton"] : ({
    home: ["StatusBar", "AppGrid", "HomeIndicator"],
    work: ["ProjectList", "ProjectRow", "Link → /projects"],
    profile: ["Avatar", "RoleLabel", "Link → /profile", "Link → /cv"],
    contact: ["ChannelList", "ChannelRow", "CopyButton"],
    settings: ["ToggleRow", "SegmentedControl", "WallpaperPicker"],
    bank: screen === "overview" ? ["AppHeader", "BalanceCard", "TransactionList", "TabBar"] : screen === "transfer" ? ["AppHeader", result?.kind === "complete" ? "Receipt" : "AmountField", "PrimaryButton", "TabBar"] : ["AppHeader", "TransactionList", "ResetButton", "TabBar"],
  } as const)[app];

  function log(line: string) {
    setEvents((previous) => [line, ...previous].slice(0, 5));
  }

  function changeScreen(next: Screen) {
    log(`tab · ${next}`);
    setScreen(next);
    setResult(null);
    if (next === "transfer") focusControl("#lab-amount");
  }

  function focusControl(selector: string) {
    requestAnimationFrame(() => device.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true }));
  }

  function openApp(next: App) {
    log(`open · ${next}`);
    setLocked(false);
    setApp(next);
  }

  function toggleLock() {
    log(locked ? "power · wake" : "power · lock");
    setLocked((value) => !value);
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopyStatus("copied");
      log("clipboard · email");
    } catch {
      setCopyStatus("failed");
    }
  }

  function resetPhone() {
    setTransfers([]);
    setAmount("125");
    setResult(null);
    setScreen("overview");
    setWallpaper("ember");
    setMotionOn(true);
    setCopyStatus(null);
    setEvents(["boot · KN OS ready"]);
    setApp("home");
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = amount.trim().replace(",", ".");
    const cents = Math.round(Number(value) * 100);
    if (!/^\d+(?:\.\d{1,2})?$/.test(value) || !Number.isSafeInteger(cents) || cents <= 0) {
      setResult({ kind: "invalid" });
      log("POST /transfers → 422 invalid");
      return;
    }
    if (cents > balance) {
      setResult({ kind: "declined" });
      log("POST /transfers → 402 declined");
      return;
    }
    setTransfers((previous) => [cents, ...previous]);
    log(`POST /transfers ${money(cents)} → 201`);
    setResult({ kind: "complete", amount: cents });
    focusControl(".lab-receipt [role=status]");
  }

  function reset() {
    log("demo · reset");
    setTransfers([]);
    setAmount("125");
    changeScreen("overview");
    focusControl(".lab-controls button[aria-pressed=true]");
  }

  // Scroll-linked motion: the phone turns toward the viewer and drifts as the page scrolls.
  useEffect(() => {
    const phone = device.current;
    if (!phone) return;
    const motion = window.matchMedia(reducedMotion);
    let frame = 0;
    const update = () => {
      frame = 0;
      // 0 while the phone sits at or below the middle of the screen, 1 once it has moved a screen height above it.
      const box = phone.getBoundingClientRect();
      const passed = (window.innerHeight / 2 - (box.top + box.height / 2)) / window.innerHeight;
      const progress = motion.matches || !motionOn ? 0 : Math.min(1, Math.max(0, passed));
      phone.style.setProperty("--phone-scroll", progress.toFixed(3));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
    };
  }, [motionOn]);

  // Site search can open a phone app ("kn-phone-open"), also after navigating here from another page.
  useEffect(() => {
    const show = (target: string | null) => {
      if (!target) return;
      try { sessionStorage.removeItem("kn-phone-open"); } catch { /* storage may be off */ }
      setLocked(false);
      if (target === "explorer") { setExplorer(true); setGuideOpen(true); }
      else if (["bank", "work", "profile", "contact", "settings", "home"].includes(target)) setApp(target as App);
      setEvents((previous) => [`search · ${target}`, ...previous].slice(0, 5));
      requestAnimationFrame(() => device.current?.scrollIntoView({ behavior: window.matchMedia(reducedMotion).matches ? "auto" : "smooth", block: "center" }));
    };
    let pending: string | null = null;
    try { pending = sessionStorage.getItem("kn-phone-open"); } catch { /* storage may be off */ }
    const timer = window.setTimeout(() => show(pending), 120);
    const listener = (event: Event) => show((event as CustomEvent<string>).detail);
    window.addEventListener("kn-phone-open", listener);
    return () => { window.clearTimeout(timer); window.removeEventListener("kn-phone-open", listener); };
  }, []);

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
    <div className="lab-column">
    <section className="lab-stage" aria-label={t.title} onPointerMove={moveLight} onPointerLeave={resetLight}>
      <div className="lab-light" aria-hidden="true"><span /><span /></div>
      <div className="lab-orbit" aria-hidden="true"><span /></div>
      <figure className="studio-portrait" onPointerMove={movePortraitLight}>
        <div className="studio-portrait-image">
          <Image src={portrait} alt={portraitAlt} fill unoptimized={portrait.startsWith("https:")} sizes="(max-width: 450px) 80vw, (max-width: 680px) 368px, (max-width: 1040px) 52vw, 34vw" preload />
        </div>
      </figure>
      <div id="lab" className="lab-device" data-view={frontFacing ? "front" : "angled"} data-explorer={explorer ? "on" : "off"} ref={device} tabIndex={-1}
        onPointerMove={tiltPhone} onPointerLeave={resetTilt}
        onKeyDown={(event) => {
          if (event.key === "Escape") setFrontFacing(false);
        }}>
        <button className="lab-hardware lab-hardware-lock" type="button" aria-label={locked ? labels.wake : labels.sleep} onClick={toggleLock} />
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
        <div className={`lab-screen ${locked || app === "home" ? "lab-screen-dark" : ""}`} data-wallpaper={wallpaper}>
          <div className="lab-island" aria-hidden="true" />
          <div className="lab-status-bar" aria-hidden="true">
            <span>9:41</span>
            <span className="lab-status-icons"><i className="lab-signal" /><i className="lab-battery" /></span>
          </div>
          {locked ? (
            <div className="lab-locked" data-explore="LockScreen">
              <p className="lab-lock-time" aria-hidden="true">9:41</p>
              <p className="lab-lock-date">{labels.date}</p>
              <p className="lab-lock-hint">{labels.lockHint}</p>
              <button className="lab-primary" type="button" onClick={() => { log("power · wake"); setLocked(false); focusControl(".lab-home-key"); }}>{labels.wake}</button>
            </div>
          ) : (
            <>
              {app === "home" && <div className="lab-launcher">
                <h2>{labels.home}</h2>
                <div className="lab-apps" data-explore="AppGrid">
                  {launcherApps.map((item) => <button type="button" key={item} onClick={() => { openApp(item); focusControl(".lab-home-key"); }}>
                    <span className={`lab-app-icon lab-app-icon-${item}`} aria-hidden="true"><i /></span>{labels[item]}
                  </button>)}
                </div>
              </div>}
              {app === "work" && <div className="lab-body lab-mini-app" data-explore="ProjectList">
                <h2>{labels.work}</h2>
                {projects.slice(0, 4).map((project) => <Link key={project.slug} href={`/projects/${project.slug}`}>{project.title}</Link>)}
                <Link href="/projects">{labels.all}</Link>
              </div>}
              {app === "profile" && <div className="lab-body lab-mini-app" data-explore="ProfileApp">
                <div className="lab-profile-head">
                  <span className="lab-avatar"><Image src={portrait} alt="" fill unoptimized={portrait.startsWith("https:")} sizes="56px" /></span>
                  <div><h2>{portraitAlt}</h2><p>{role}</p></div>
                </div>
                <Link href="/profile">{labels.profile}</Link><Link href="/cv">{labels.resume}</Link>
              </div>}
              {app === "contact" && <div className="lab-body lab-mini-app lab-contact" data-explore="ChannelList">
                <h2>{x.write}</h2>
                <ul className="lab-channels">
                  {contacts.telegram && <li><a href={contacts.telegram}><ContactIcon kind="telegram" /><span>Telegram</span></a></li>}
                  <li><a href={contacts.email}><ContactIcon kind="email" /><span>{x.email}</span></a></li>
                  {contacts.linkedin && <li><a href={contacts.linkedin}><ContactIcon kind="linkedin" /><span>LinkedIn</span></a></li>}
                  {contacts.github && <li><a href={contacts.github}><ContactIcon kind="github" /><span>GitHub</span></a></li>}
                </ul>
                <button className="lab-text-button" type="button" onClick={copyEmail} data-explore="CopyButton">{x.copy}</button>
                <p className="lab-copy-status" role="status">{copyStatus ? x[copyStatus] : ""}</p>
              </div>}
              {app === "settings" && <div className="lab-body lab-mini-app lab-settings" data-explore="SettingsApp">
                <h2>{labels.settings}</h2>
                <div className="lab-setting-row">
                  <span id="lab-set-motion">{x.motion}</span>
                  <button type="button" role="switch" className="lab-switch" aria-labelledby="lab-set-motion" aria-checked={motionOn} onClick={() => { log(`setting · motion ${motionOn ? "off" : "on"}`); setMotionOn((value) => !value); }}><i /></button>
                </div>
                <div className="lab-setting-row">
                  <span id="lab-set-explorer">{x.explorer}</span>
                  <button type="button" role="switch" className="lab-switch" aria-labelledby="lab-set-explorer" aria-checked={explorer} onClick={() => { if (!explorer) setGuideOpen(true); setExplorer((value) => !value); }}><i /></button>
                </div>
                <div className="lab-setting-block">
                  <span>{x.language}</span>
                  <div className="lab-segment" role="group" aria-label={x.language}>
                    {languages.map((item) => <button type="button" key={item} aria-pressed={lang === item} onClick={() => { log(`setting · lang ${item}`); changeLang(item); }}>{item.toUpperCase()}</button>)}
                  </div>
                </div>
                <div className="lab-setting-block">
                  <span>{x.wallpaper}</span>
                  <div className="lab-walls" role="group" aria-label={x.wallpaper}>
                    {wallpapers.map((item) => <button type="button" key={item} aria-pressed={wallpaper === item} data-wall={item} aria-label={x.walls[item]} title={x.walls[item]} onClick={() => { log(`setting · wallpaper ${item}`); setWallpaper(item); }} />)}
                  </div>
                </div>
                <button className="lab-text-button" type="button" onClick={resetPhone}>{x.resetAll}</button>
                <p className="lab-version">{x.version}</p>
              </div>}
              {app === "bank" && <>
                <header className="lab-top" data-explore="AppHeader">
                  <Image className="lab-mark" src="/logo-kn.jpg" alt="" width={40} height={40} />
                  <div><h2>{t.title}</h2><p>{t.demo}</p></div>
                </header>
                <div className="lab-body" key={screen}>
                  {screen === "overview" && (
                    <>
                      <div className="lab-balance" data-explore="BalanceCard">
                        <p>{t.balance}</p>
                        <div><strong>{money(balance)}</strong><span>TJS</span></div>
                        <div className="lab-card-art" aria-hidden="true" />
                      </div>
                      {transactionList(false)}
                    </>
                  )}
                  {screen === "transfer" && (
                    result?.kind === "complete" ? (
                      <div className="lab-receipt" data-explore="Receipt">
                        <span aria-hidden="true">✓</span>
                        <p role="status" tabIndex={-1}>{t.complete}</p>
                        <strong>{money(result.amount)} TJS</strong>
                        <button className="lab-text-button" type="button" onClick={() => changeScreen("transfer")}>{t.retry}</button>
                      </div>
                    ) : (
                      <form className="lab-transfer" onSubmit={submit} data-explore="TransferForm">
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
                    <div className="lab-activity" data-explore="ActivityView">
                      <h3 tabIndex={-1}>{t.recent}</h3>
                      {transactionList(true)}
                      <button className="lab-text-button" type="button" onClick={reset}>{t.reset}</button>
                    </div>
                  )}
                </div>
                <div className="lab-controls" role="group" aria-label={t.title} data-explore="TabBar">
                  {screenKeys.map((key) => <button type="button" key={key} aria-pressed={screen === key} onClick={() => { if (screen !== key) changeScreen(key); }}>{t[key]}</button>)}
                </div>
              </>}
              <button className="lab-home-key" type="button" aria-label={labels.home} onClick={() => { openApp("home"); focusControl(".lab-launcher button"); }}><i aria-hidden="true" /></button>
            </>
          )}
        </div>
      </div>
    </section>
      <aside className="lab-guide" aria-labelledby="lab-guide-title" data-explorer={explorer ? "on" : "off"} data-open={guideOpen ? "true" : "false"}>
        <div className="lab-guide-head">
          <h3 id="lab-guide-title">
            <button type="button" className="lab-guide-toggle" aria-expanded={guideOpen} aria-controls="lab-guide-body" onClick={() => setGuideOpen((value) => !value)}>
              <span className="lab-guide-dot" aria-hidden="true" />
              <span>{guide.title}</span>
              {!guideOpen && <span className="lab-guide-where">{location}</span>}
              <span className="lab-guide-chevron" aria-hidden="true" />
            </button>
          </h3>
          {guideOpen && <button type="button" role="switch" className="lab-switch lab-explorer-switch" aria-checked={explorer} onClick={() => { log(`explorer · ${explorer ? "off" : "on"}`); setExplorer((value) => !value); }}>
            <i aria-hidden="true" /><span>{x.explorer}</span>
          </button>}
        </div>
        {guideOpen && <div id="lab-guide-body">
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
          <p className="lab-guide-hint">{hint}</p>
        </div>
        {explorer && (
          <div className="lab-explorer" aria-label={x.exploreTitle}>
            <dl>
              <dt>{x.exploreScreen}</dt><dd>{viewName}</dd>
              <dt>{x.exploreParts}</dt><dd><ul className="lab-explorer-parts">{parts.map((part) => <li key={part}>{part}</li>)}</ul></dd>
              <dt>{x.exploreState}</dt>
              <dd><code>{`{ app: "${locked ? "lock" : app}", balance: ${money(balance)}, transfers: ${transfers.length}, motion: ${motionOn} }`}</code></dd>
              <dt>{x.exploreEvents}</dt>
              <dd><ol className="lab-explorer-log">{events.map((line, index) => <li key={`${index}-${line}`}>{line}</li>)}</ol></dd>
            </dl>
            <p className="lab-explorer-note">{x.exploreNote}</p>
          </div>
        )}
        </div>}
      </aside>
    </div>
  );
}
