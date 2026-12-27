// Tap anything in the harbor (rules/harborNotes.ts has the words): finds what a tap landed on, and shows its note
// where the tap was, with a little tail pointing there. Taps queue: tap the boat, then the narwhal, and the boat's note
// finishes before the narwhal's opens. Each note fades on its own; tapping it closes it sooner.
// Keyboards and screen readers reach the same notes through buttons (HarborScene), which open them at the thing.
import { useEffect, useState, type MouseEvent, type RefObject } from 'react';
import type { HarborCast } from '../../rules/harbor';
import type { HarborNote, NoteKey } from '../../rules/harborNotes';

export const NOTE_MS = 3500; // how long a note stays (the live demo)
// A note with a button (the diver's deep dive) stays twice as long, so there's time to reach it.
export const noteMs = (note: HarborNote) => (note.action ? NOTE_MS * 2 : NOTE_MS);
const MOST_WAITING = 3;      // taps queued beyond this are dropped, so a flurry of taps doesn't play for a minute

// Where each note's thing is drawn (the classes in HarborScene, HarborBackdrop, HarborBoats and HarborAnimals).
export function selectorFor(key: NoteKey, cast: HarborCast): string {
  if (key.startsWith('award:')) return `.animal--${key.slice(6)}`;
  switch (key) {
    case 'pier': return '.pier-boat';
    case 'next': return '.next-boat, .harbor-buoy';
    case 'fleet': return '.fleet';
    case 'animal': return cast.kind === 'win' && cast.animal ? `.animal--${cast.animal}` : '.no-match';
    case 'visitor': return cast.kind === 'win' && cast.visitor ? `.animal--${cast.visitor}` : '.no-match';
    case 'dolphins': return '.animal--dolphin, .animal--medic';
    case 'shore': return '.shadows, .animal--starfish, .animal--sanddollar';
    case 'ghost': return '.ghost-ship';
    case 'parrot': return '.parrot';
    case 'orca': return '.orca';
    case 'diver': return '.diver';
    case 'lighthouse': return '.lighthouse';
    case 'dock': return '.pier';
    case 'rocks': return '.rock, .rock-front, .grass, .steps, .door';
    case 'sand': return '.sand';
    default: return '.no-match';
  }
}

export type ShownNote = { note: HarborNote; x: number; y: number; id: number }; // x, y: inside the harbor's box

// onOpen: a note opened (the teaching hears which: rules/harborTeaching.ts).
export function useTapNotes(box: RefObject<HTMLDivElement | null>, notes: HarborNote[], cast: HarborCast, onOpen?: (key: NoteKey) => void) {
  const [queue, setQueue] = useState<ShownNote[]>([]);
  const showing = queue[0] ?? null;
  // The note showing goes after a while, and the next one waiting opens.
  useEffect(() => {
    if (!showing) return;
    const t = window.setTimeout(() => setQueue((q) => q.slice(1)), noteMs(showing.note));
    return () => window.clearTimeout(t);
  }, [showing?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Opens a note at a point on the page (a tap), or at its thing (a button: the top of the thing, in the middle).
  function open(key: NoteKey, at?: { x: number; y: number }) {
    const note = notes.find((n) => n.key === key);
    const frame = box.current?.getBoundingClientRect();
    if (!note || !frame) return;
    let point = at;
    if (!point) {
      const thing = box.current?.querySelector(selectorFor(key, cast))?.getBoundingClientRect();
      point = thing ? { x: thing.left + thing.width / 2, y: thing.top + Math.min(thing.height / 2, 24) } : { x: frame.left + frame.width / 2, y: frame.top + frame.height / 2 };
    }
    const shown = { note, x: point.x - frame.left, y: point.y - frame.top, id: Date.now() + Math.random() };
    onOpen?.(key);
    setQueue((q) => (q.length && q[q.length - 1].note.key === key ? q : [...q, shown].slice(0, MOST_WAITING + 1)));
  }

  // A tap on the drawing: the thing under it, if it has a note (the year's cup has its own tap).
  function onTap(e: MouseEvent) {
    const target = e.target as Element;
    if (target.closest('.year-cup')) return;
    const hit = notes.find((n) => target.closest(selectorFor(n.key, cast)));
    if (hit) open(hit.key, { x: e.clientX, y: e.clientY });
  }

  return { showing, open, onTap, close: () => setQueue((q) => q.slice(1)) };
}
