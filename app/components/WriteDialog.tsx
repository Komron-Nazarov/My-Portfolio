"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType, type ComponentProps } from "react";
import type { Lang } from "@/src/hooks/useLang";
import type WriteForm from "./WriteForm";

const copy = {
  en: { close: "Close", loading: "Opening the form…" },
  ru: { close: "Закрыть", loading: "Форма открывается…" },
  tj: { close: "Пӯшидан", loading: "Шакл кушода мешавад…" },
};
const isWriteLink = (link: HTMLAnchorElement) => link.hash === "#write" && link.origin === window.location.origin;

// Every link to #write opens the form over the page the visitor is on. Without JavaScript the same
// link simply leads to the contacts.
export default function WriteDialog({ lang, name, onOpen }: { lang: Lang; name: string; onOpen: () => void }) {
  const t = copy[lang];
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const pressedOutside = useRef(false);
  const sent = useRef(false);
  const [round, setRound] = useState(0);
  const [Form, setForm] = useState<ComponentType<ComponentProps<typeof WriteForm>> | null>(null);

  useEffect(() => {
    const open = () => {
      if (!dialog.current || dialog.current.open) return;
      dialog.current.showModal();
      // On a phone the keyboard would cover the form before it is read.
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) dialog.current.querySelector<HTMLInputElement>("[name=name]")?.focus();
      onOpen();
      import("./WriteForm").then((module) => setForm(() => module.default), () => { dialog.current?.close(); router.push("/contact"); });
    };
    // Before the router sees the click.
    const click = (event: MouseEvent) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link || !isWriteLink(link)) return;
      event.preventDefault();
      event.stopPropagation();
      trigger.current = link;
      open();
    };
    // An old link or a bookmark with #write.
    const arrive = () => {
      if (window.location.hash !== "#write") return;
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      open();
    };
    arrive();
    window.addEventListener("click", click, true);
    window.addEventListener("hashchange", arrive);
    return () => {
      window.removeEventListener("click", click, true);
      window.removeEventListener("hashchange", arrive);
    };
  }, [onOpen, router]);

  function closed() {
    // Safari does not focus a clicked link, so the dialog cannot give the focus back by itself.
    const back = trigger.current?.checkVisibility?.({ visibilityProperty: true }) ? trigger.current : document.querySelector<HTMLElement>(".kn-header .nav-menu");
    back?.focus({ preventScroll: true });
    trigger.current = null;
    if (!sent.current) return;
    sent.current = false;
    setRound((value) => value + 1);
  }

  const close = () => dialog.current?.close();
  return (
    <dialog ref={dialog} className="write-dialog" aria-labelledby={Form ? "write-title" : undefined} aria-label={Form ? undefined : t.loading} onClose={closed}
      onPointerDown={(event) => { pressedOutside.current = event.target === event.currentTarget; }}
      onClick={(event) => { if (pressedOutside.current && event.target === event.currentTarget) close(); }}>
      <div className="contact-stage write-sheet">
        <button type="button" className="write-close" aria-label={t.close} onClick={close}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        {Form ? <Form key={round} lang={lang} recipient={name} onSent={() => { sent.current = true; }} onLeave={close} /> : <p className="write-loading" role="status">{t.loading}</p>}
      </div>
    </dialog>
  );
}
