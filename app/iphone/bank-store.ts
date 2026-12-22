"use client";

import { useSyncExternalStore } from "react";

// One bank simulation shared by the FinTech Lab section and the Bank app, so both show the same state.
export type BankScreen = "overview" | "transfer" | "activity";
export type BankResult = { kind: "complete"; amount: number } | { kind: "declined" | "invalid" } | null;
export type BankState = { screen: BankScreen; amount: string; transfers: number[]; result: BankResult };

const initial: BankState = { screen: "overview", amount: "125", transfers: [], result: null };
let state = initial;
const listeners = new Set<() => void>();

export const bank = {
  get: () => state,
  set(patch: Partial<BankState>) {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
  },
  reset() {
    state = initial;
    listeners.forEach((listener) => listener());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
};

export function useBank() {
  return useSyncExternalStore(bank.subscribe, bank.get, () => initial);
}
