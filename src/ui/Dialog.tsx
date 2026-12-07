// One pop-up for the whole game: a card over a dimmed page. Tapping outside the card or pressing Escape closes it
// (when there is an onClose). The card is the only thing that takes taps while it's open.
//   <Dialog label="Notes" onClose={close} variant="notes">…</Dialog>
// variant names the pop-up for styling (dialog--notes, dialog--options …); cardClass adds classes to the card.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { cx } from './cx';

// How many pop-ups are open right now, so the game's keyboard knows to stay quiet (useDialogOpen).
let openCount = 0;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((hear) => hear());
const subscribe = (hear: () => void) => { listeners.add(hear); return () => { listeners.delete(hear); }; };
export function useDialogOpen(): boolean {
  return useSyncExternalStore(subscribe, () => openCount > 0);
}

type Props = {
  label?: string;          // what a screen reader calls it, when there's no heading to point at
  labelledBy?: string;     // the id of its heading, when it has one
  onClose?: () => void;    // leave out for a pop-up that must be answered (the welcome card)
  variant?: string;
  cardClass?: string;
  overlayClass?: string;   // extra classes on the dimmed page (e.g. a leaving animation)
  children: ReactNode;
};

// What can take keyboard focus inside the card.
const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Dialog({ label, labelledBy, onClose, variant, cardClass, overlayClass, children }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  // What had focus before the pop-up opened (read while rendering, before a button inside can take it with autoFocus).
  const [opener] = useState(() => document.activeElement as HTMLElement | null);
  useEffect(() => {
    openCount += 1; changed();
    return () => { openCount -= 1; changed(); };
  }, []);
  // Keyboard focus belongs to the pop-up while it's open: it moves in (unless a button already took it with
  // autoFocus), Tab and Shift+Tab go round inside it, and when it closes focus goes back to whatever opened it.
  useEffect(() => {
    const card = cardRef.current;
    if (card && !card.contains(document.activeElement)) card.focus({ preventScroll: true });
    const onTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !card) return;
      const items = [...card.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!items.length) { e.preventDefault(); card.focus(); return; }
      const first = items[0], last = items[items.length - 1];
      const inside = card.contains(document.activeElement);
      if (e.shiftKey && (document.activeElement === first || !inside)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !inside)) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onTab);
    return () => {
      document.removeEventListener('keydown', onTab);
      if (opener && opener.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
    };
  }, [opener]);
  useEffect(() => {
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className={cx('dialog', variant && `dialog--${variant}`, overlayClass)}
      role="dialog" aria-modal="true" aria-label={label} aria-labelledby={labelledBy} onClick={onClose}>
      <div ref={cardRef} tabIndex={-1} className={cx('dialog__card', cardClass)} onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}
