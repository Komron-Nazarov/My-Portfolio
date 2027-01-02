"use client";

import { useEffect, useState } from "react";
import { call } from "./calls";

// Reads one list and can read it again. What is shown stays on the page while the new answer is on its way.
export function useLoad<T>(action: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    let active = true;
    void call<T>(action).then((answer) => { if (active) { setData(answer); setError(""); } })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Something went wrong. Try again."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [action, turn]);
  return { data, error, loading, reload: () => { setLoading(true); setTurn((value) => value + 1); } };
}

export const dateFormat = (lang: string) => new Intl.DateTimeFormat(lang === "tj" ? "tg" : lang, { dateStyle: "medium", timeStyle: "short" });
