"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/src/hooks/useLang";
import { adminText } from "./copy";

const labels = {
  "project.published": "Project published.",
  "project.updated": "Project updated",
  "project.deleted": "Project deleted.",
  "contacts.updated": "Public contacts updated",
  "profile.updated": "Profile updated",
  "resume.updated": "Resume updated",
  "journey.updated": "Journey updated",
  "specializations.updated": "Specializations updated",
} as const;

type Event = { id: number; occurred_at: string; action: keyof typeof labels; project_title: string | null };

export default function Activity() {
  const { lang } = useLang();
  const t = (key: string) => adminText(lang, key);
  const [events, setEvents] = useState<Event[]>();
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    void fetch("/api/admin/activity", { signal: request.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const rows = await response.json();
        if (!request.signal.aborted) setEvents(rows);
      })
      .catch(() => { if (!request.signal.aborted) setFailed(true); })
      .finally(() => { if (!request.signal.aborted) setLoading(false); });
    return () => request.abort();
  }, [refresh]);

  const date = new Intl.DateTimeFormat(lang === "tj" ? "tg" : lang, { dateStyle: "medium", timeStyle: "short" });

  return (
    <section className="admin-block admin-content-editor admin-activity" aria-busy={loading}>
      <div className="admin-content-toolbar">
        <h2>{t("Recent changes")}</h2>
        <button type="button" disabled={loading} onClick={() => {
          setFailed(false);
          setLoading(true);
          setRefresh((value) => value + 1);
        }}>{t("Refresh activity")}</button>
      </div>
      {loading && <p role="status">{t("Loading activity…")}</p>}
      {failed && <p className="admin-editor-error" role="alert">{t("Activity is unavailable.")}</p>}
      {!failed && events?.length === 0 && <p role="status">{t("New changes will appear here.")}</p>}
      {!!events?.length && (
        <ol>
          {events.map((event) => (
            <li key={event.id} data-important={event.action === "project.deleted" || event.action === "contacts.updated"}>
              <div>
                <strong>{t(labels[event.action] ?? "Portfolio updated")}</strong>
                {event.project_title && <p>{event.project_title}</p>}
              </div>
              <time dateTime={event.occurred_at}>{date.format(new Date(event.occurred_at))}</time>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
