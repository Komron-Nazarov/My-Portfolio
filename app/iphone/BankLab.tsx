"use client";

import type { FormEvent } from "react";
import type { Lang } from "@/src/hooks/useLang";
import { copy as labCopy } from "../components/FintechLab";
import { bank, useBank, type BankScreen } from "./bank-store";

// The same banking simulation as the classic site's FinTech Lab, laid out as a native app screen.
const openingBalance = 248000;
const screens: BankScreen[] = ["overview", "transfer", "activity"];

export default function BankLab({ lang, idPrefix }: { lang: Lang; idPrefix: string }) {
  const t = labCopy[lang];
  const { screen, amount, transfers, result } = useBank();
  const balance = openingBalance - transfers.reduce((total, value) => total + value, 0);
  const number = new Intl.NumberFormat(lang === "tj" ? "ru" : lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money = (cents: number) => number.format(cents / 100);
  const go = (next: BankScreen) => bank.set({ screen: next, result: null });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = amount.trim().replace(",", ".");
    const cents = Math.round(Number(value) * 100);
    if (!/^\d+(?:\.\d{1,2})?$/.test(value) || !Number.isSafeInteger(cents) || cents <= 0) return bank.set({ result: { kind: "invalid" } });
    if (cents > balance) return bank.set({ result: { kind: "declined" } });
    bank.set({ transfers: [cents, ...transfers], result: { kind: "complete", amount: cents } });
  }

  const list = (all: boolean) => (
    <ul className="v2-bank-list" aria-label={t.recent}>
      {(all ? transfers : transfers.slice(0, 2)).map((value, index) => <li key={`${index}-${value}`}><span>{t.recipient}</span><strong>−{money(value)}</strong></li>)}
      <li><span>{t.sample}</span><strong className="v2-positive">+{money(openingBalance)}</strong></li>
    </ul>
  );

  return (
    <div className="v2-bank" data-screen={screen} data-explore="BankLab">
      <div className="v2-bank-head">
        <span className="v2-bank-mark" aria-hidden="true">KN</span>
        <div><strong>{t.title}</strong><small>{t.demo}</small></div>
      </div>
      <div className="v2-bank-body" key={screen}>
        {screen === "overview" && <>
          <div className="v2-bank-card" data-explore="BalanceCard">
            <span>{t.balance}</span>
            <strong>{money(balance)} <small>TJS</small></strong>
            <i aria-hidden="true" />
          </div>
          {list(false)}
        </>}
        {screen === "transfer" && (result?.kind === "complete" ? (
          <div className="v2-bank-receipt">
            <span aria-hidden="true">✓</span>
            <p role="status">{t.complete}</p>
            <strong>{money(result.amount)} TJS</strong>
            <button type="button" className="v2-link-button" onClick={() => go("transfer")}>{t.retry}</button>
          </div>
        ) : (
          <form className="v2-bank-form" onSubmit={submit} data-explore="TransferForm">
            <p>{t.recipient}</p>
            <label htmlFor={`${idPrefix}-amount`}>{t.amount}</label>
            <input id={`${idPrefix}-amount`} value={amount} inputMode="decimal" maxLength={12} onChange={(event) => bank.set({ amount: event.target.value, result: null })} />
            {result && <p className="v2-bank-error" role="alert">{t[result.kind]}</p>}
            <button type="submit" className="v2-button v2-button-primary">{t.send}</button>
          </form>
        ))}
        {screen === "activity" && <>
          <h4>{t.recent}</h4>
          {list(true)}
          <button type="button" className="v2-link-button" onClick={() => bank.reset()}>{t.reset}</button>
        </>}
      </div>
      <div className="v2-bank-tabs" role="group" aria-label={t.title}>
        {screens.map((key) => <button key={key} type="button" aria-pressed={screen === key} onClick={() => go(key)}>{t[key]}</button>)}
      </div>
    </div>
  );
}
