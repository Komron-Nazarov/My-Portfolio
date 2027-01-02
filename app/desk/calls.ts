"use client";

import { useSyncExternalStore } from "react";

// Talks to the server part of the admin area. If the session has ended or an action needs the device once more,
// the call waits for that and then goes on, so nothing typed is lost.
type Need = "enter" | "confirm";
type Waiting = { need: Need; promise: Promise<boolean>; finish: (done: boolean) => void };
let waiting: Waiting | null = null;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((listener) => listener());

export const useNeed = () => useSyncExternalStore((listener) => { listeners.add(listener); return () => listeners.delete(listener); }, () => waiting?.need ?? null, () => null);

export function askFor(need: Need): Promise<boolean> {
  if (waiting?.need === need) return waiting.promise;
  waiting?.finish(false);
  let finish: Waiting["finish"] = () => undefined;
  const promise = new Promise<boolean>((resolve) => { finish = (done) => { waiting = null; changed(); resolve(done); }; });
  waiting = { need, promise, finish };
  changed();
  return promise;
}
export const answered = (done: boolean) => waiting?.finish(done);

export class CallError extends Error {
  constructor(message: string, readonly status: number, readonly details: { wait?: number; languages?: string[] } = {}) { super(message); }
}

async function send(part: "enter" | "api", action: string, data: object) {
  let response: Response;
  try {
    response = await fetch(`${window.location.pathname.replace(/\/$/, "")}/${part}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, do: action }), cache: "no-store", referrerPolicy: "no-referrer",
    });
  } catch {
    throw new CallError("No connection. Try again.", 0);
  }
  const body = await response.json().catch(() => ({}));
  return { status: response.status, body };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function enter(action: string, data: object = {}): Promise<any> {
  const { status, body } = await send("enter", action, data);
  if (status !== 200) throw new CallError(body.error || "Something went wrong. Try again.", status, body);
  return body;
}

export async function call<T = object>(action: string, data: object = {}): Promise<T> {
  for (let round = 0; round < 4; round += 1) {
    const { status, body } = await send("api", action, data);
    if (status === 200) return body as T;
    const need = status === 404 ? "enter" : body.code === "CONFIRM" ? "confirm" : null;
    if (!need) throw new CallError(body.error || "Something went wrong. Try again.", status, body);
    if (!await askFor(need)) break;
  }
  throw new CallError("Cancelled: nothing was changed.", 403);
}
