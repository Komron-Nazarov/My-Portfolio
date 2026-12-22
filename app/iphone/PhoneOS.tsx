"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { Lang } from "@/src/hooks/useLang";
import BankLab from "./BankLab";
import VersionSwitch from "../components/VersionSwitch";
import { bank } from "./bank-store";
import { v2Copy, type SectionId } from "./v2-copy";

export type AppId = "bank" | "projects" | "profile" | "contact" | "settings";
export type Wallpaper = "ember" | "graphite" | "pearl";
export type OsView = { kind: "closed" } | { kind: "home" } | { kind: "app"; app: AppId; origin: { x: number; y: number }; closing?: boolean };

export const apps: AppId[] = ["bank", "projects", "profile", "contact", "settings"];
export const appSection: Partial<Record<AppId, SectionId>> = { projects: "projects", profile: "about", contact: "contact" };
const languages: Lang[] = ["en", "ru", "tj"];
const walls: Wallpaper[] = ["ember", "graphite", "pearl"];

function AppIcon({ app }: { app: AppId }) {
  const paths: Record<AppId, string> = {
    bank: "M4 10h16M6 10v7m4-7v7m4-7v7m4-7v7M3 20h18M12 3l9 5H3z",
    projects: "M4 6h7v6H4zM13 6h7v4h-7zM13 12h7v6h-7zM4 14h7v4H4z",
    profile: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 8a7 7 0 0 1 14 0",
    contact: "M4 6h16v12H4zM4 7l8 6 8-6",
    settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14.5 3h-4l-.4 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z",
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={paths[app]} /></svg>;
}

type Props = {
  lang: Lang;
  view: OsView;
  wallpaper: Wallpaper;
  explorer: boolean;
  tilt: boolean;
  onOpen: (app: AppId, origin: { x: number; y: number }) => void;
  onClose: () => void;
  onWallpaper: (value: Wallpaper) => void;
  onExplorer: (value: boolean) => void;
  onTilt: (value: boolean) => void;
  onLang: (value: Lang) => void;
};

export default function PhoneOS({ lang, view, wallpaper, explorer, tilt, onOpen, onClose, onWallpaper, onExplorer, onTilt, onLang }: Props) {
  const t = v2Copy[lang];
  const os = t.os;
  const layer = useRef<HTMLDivElement>(null);

  // Move focus into the home screen or app when it opens, so keyboard users land in it.
  const viewKey = view.kind === "app" ? view.app : view.kind;
  useEffect(() => {
    if (viewKey === "closed") return;
    const target = layer.current?.querySelector<HTMLElement>(viewKey === "home" ? ".v2-os-icon" : ".v2-os-close");
    target?.focus({ preventScroll: true });
  }, [viewKey]);

  if (view.kind === "closed") return null;

  const open = (app: AppId, event: React.MouseEvent<HTMLButtonElement>) => {
    const screenBox = layer.current?.getBoundingClientRect();
    const icon = event.currentTarget.getBoundingClientRect();
    const origin = screenBox && screenBox.width
      ? { x: ((icon.left + icon.width / 2 - screenBox.left) / screenBox.width) * 100, y: ((icon.top + icon.height / 2 - screenBox.top) / screenBox.height) * 100 }
      : { x: 50, y: 50 };
    onOpen(app, origin);
  };

  return (
    <div ref={layer} className="v2-os" data-view={view.kind} data-wallpaper={wallpaper} role="dialog" aria-modal="false" aria-label={view.kind === "home" ? os.home : os.apps[view.app]}>
      <div className="v2-os-home" data-explore="HomeScreen" inert={view.kind === "app"}>
        <ul className="v2-os-grid" role="list">
          {apps.map((app) => (
            <li key={app}>
              <button type="button" className="v2-os-icon" data-app={app} onClick={(event) => open(app, event)}>
                <span className="v2-os-glyph"><AppIcon app={app} /></span>
                <span className="v2-os-name">{os.apps[app]}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="v2-os-dock" aria-hidden="true"><span /><span /><span /></div>
        <button type="button" className="v2-os-home-close" onClick={onClose} aria-label={os.closeApp}>×</button>
      </div>

      {view.kind === "app" && (
        <div
          className="v2-os-app"
          data-app={view.app}
          data-closing={view.closing ? "on" : undefined}
          style={{ "--ox": `${view.origin.x}%`, "--oy": `${view.origin.y}%` } as CSSProperties}
          data-explore={view.app === "bank" ? "BankApp" : view.app === "settings" ? "SettingsApp" : "AppLaunch"}
        >
          <div className="v2-os-appbar">
            <button type="button" className="v2-os-close" onClick={onClose} aria-label={os.closeApp}>‹ {os.home}</button>
            <strong>{os.apps[view.app]}</strong>
          </div>
          <div className="v2-os-body">
            {view.app === "bank" && <BankLab lang={lang} idPrefix="v2-app" />}
            {view.app === "settings" && (
              <div className="v2-settings">
                <div className="v2-set-row">
                  <span id="v2-set-explorer">{os.explorer}</span>
                  <button type="button" role="switch" className="v2-switch" aria-labelledby="v2-set-explorer" aria-checked={explorer} onClick={() => onExplorer(!explorer)}><i /></button>
                </div>
                <p className="v2-set-note">{os.explorerNote}</p>
                <div className="v2-set-row">
                  <span id="v2-set-tilt">{os.tilt}</span>
                  <button type="button" role="switch" className="v2-switch" aria-labelledby="v2-set-tilt" aria-checked={tilt} onClick={() => onTilt(!tilt)}><i /></button>
                </div>
                <p className="v2-set-label">{t.language}</p>
                <div className="v2-segment" role="group" aria-label={t.language}>
                  {languages.map((item) => <button key={item} type="button" aria-pressed={lang === item} onClick={() => onLang(item)}>{item.toUpperCase()}</button>)}
                </div>
                <p className="v2-set-label">{os.wallpaper}</p>
                <div className="v2-walls" role="group" aria-label={os.wallpaper}>
                  {walls.map((item) => (
                    <button key={item} type="button" data-wall={item} aria-pressed={wallpaper === item} onClick={() => onWallpaper(item)}>
                      <i aria-hidden="true" /><span>{os.walls[item]}</span>
                    </button>
                  ))}
                </div>
                <button type="button" className="v2-button" onClick={() => { bank.reset(); onWallpaper("ember"); onExplorer(false); onTilt(true); }}>{os.reset}</button>
                <VersionSwitch lang={lang} to="regular" className="v2-set-switch" />
                <p className="v2-set-note">{os.version}</p>
              </div>
            )}
            {appSection[view.app] && <div className="v2-os-splash" aria-hidden="true"><AppIcon app={view.app} /></div>}
          </div>
        </div>
      )}
    </div>
  );
}
