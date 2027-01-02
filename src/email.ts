"use client";

import { useSyncExternalStore } from "react";

// The address is put together in the browser only, so it is never part of the page source.
const parts = ["komron7nazarov", "gmail.com"];
export const emailAddress = () => parts.join("@");

export function openEmail(subject = "", body = "") {
  const query = [["subject", subject], ["body", body]].filter(([, text]) => text).map(([key, text]) => `${key}=${encodeURIComponent(text)}`).join("&");
  window.location.href = `mailto:${emailAddress()}${query && `?${query}`}`;
}

const never = () => () => undefined;

// Empty on the server and without JavaScript.
export const useEmail = () => useSyncExternalStore(never, emailAddress, () => "");
