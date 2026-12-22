"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

// The status bar shows the visitor's real device state where the browser exposes it.
// Nothing is invented: without an API the icons are drawn plain, with no level.

type Battery = { level: number; charging: boolean };
type BatteryManager = Battery & EventTarget;
type Connection = EventTarget & { effectiveType?: string; type?: string };

function minuteTicker(callback: () => void) {
  let timer = 0;
  const schedule = () => {
    timer = window.setTimeout(() => { callback(); schedule(); }, 60000 - (Date.now() % 60000) + 50);
  };
  schedule();
  const onVisible = () => { if (document.visibilityState === "visible") callback(); };
  document.addEventListener("visibilitychange", onVisible);
  return () => { window.clearTimeout(timer); document.removeEventListener("visibilitychange", onVisible); };
}
const minuteNow = () => Math.floor(Date.now() / 60000);

function subscribeNetwork(callback: () => void) {
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  connection?.addEventListener("change", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
    connection?.removeEventListener("change", callback);
  };
}
function networkSnapshot() {
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  return `${navigator.onLine ? "1" : "0"}|${connection?.effectiveType ?? ""}|${connection?.type ?? ""}`;
}

const bars: Record<string, number> = { "slow-2g": 1, "2g": 2, "3g": 3, "4g": 4 };

export default function StatusBar({ twelveHour }: { twelveHour: boolean }) {
  const minute = useSyncExternalStore(minuteTicker, minuteNow, () => null);
  const network = useSyncExternalStore(subscribeNetwork, networkSnapshot, () => "1||");
  const [battery, setBattery] = useState<Battery | null>(null);

  useEffect(() => {
    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryManager> };
    if (!nav.getBattery) return;
    let manager: BatteryManager | null = null;
    const read = () => { if (manager) setBattery({ level: manager.level, charging: manager.charging }); };
    nav.getBattery().then((value) => {
      manager = value;
      read();
      manager.addEventListener("levelchange", read);
      manager.addEventListener("chargingchange", read);
    }).catch(() => undefined);
    return () => {
      manager?.removeEventListener("levelchange", read);
      manager?.removeEventListener("chargingchange", read);
    };
  }, []);

  const [online, effective, type] = network.split("|");
  const isOnline = online === "1";
  const level = bars[effective];
  const cellular = type === "cellular";
  let time = "";
  if (minute !== null) {
    // Like iOS: 12-hour clock without AM/PM in English, 24-hour otherwise.
    const date = new Date(minute * 60000);
    const hours = date.getHours();
    const mm = String(date.getMinutes()).padStart(2, "0");
    time = twelveHour ? `${hours % 12 || 12}:${mm}` : `${String(hours).padStart(2, "0")}:${mm}`;
  }
  const fill = battery ? Math.max(.08, battery.level) : 1;
  const low = battery ? battery.level <= .2 && !battery.charging : false;

  return (
    <div className="v2-statusbar" aria-hidden="true" data-online={isOnline ? "on" : "off"}>
      <span className="v2-status-time" suppressHydrationWarning>{time}</span>
      <span className="v2-status-icons">
        <svg viewBox="0 0 18 12" width="18" height="12" className="v2-status-signal">
          {[0, 1, 2, 3].map((index) => (
            <rect key={index} x={index * 5} y={8 - index * 2.67} width="3" height={4 + index * 2.67} rx="1" opacity={!isOnline || (level && index >= level) ? .3 : 1} />
          ))}
        </svg>
        {isOnline && !cellular && (
          <svg viewBox="0 0 16 12" width="16" height="12"><path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0zM3.4 6.8a6.5 6.5 0 0 1 9.2 0l-1.4 1.4a4.5 4.5 0 0 0-6.4 0zM1 4.4a9.9 9.9 0 0 1 14 0l-1.4 1.4a7.9 7.9 0 0 0-11.2 0z" /></svg>
        )}
        {battery && <span className="v2-status-level">{Math.round(battery.level * 100)}</span>}
        <svg viewBox="0 0 27 12" width="27" height="12" className={low ? "v2-status-battery is-low" : "v2-status-battery"}>
          <rect x=".5" y=".5" width="23" height="11" rx="3.2" fill="none" stroke="currentColor" opacity=".45" />
          <rect x="2.2" y="2.2" width={19.6 * fill} height="7.6" rx="1.8" className="v2-status-fill" data-charging={battery?.charging ? "on" : undefined} />
          <path d="M25 4v4a2 2 0 0 0 0-4z" opacity=".45" />
          {battery?.charging && <path d="M13.2 1.6 8.6 6.6h3l-1 3.8 4.6-5h-3z" className="v2-status-bolt" />}
        </svg>
      </span>
    </div>
  );
}
