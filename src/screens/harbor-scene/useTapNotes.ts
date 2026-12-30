// Tap anything in the harbor (rules/harborNotes.ts has the words): finds what a tap landed on, and shows its note
// where the tap was, with a little tail pointing there. Notes don't wait their turn: each tap opens its note at once,
// alongside any still showing, and each fades on its own; tapping one closes it sooner. Tapping the same thing again
// moves its note to the new tap, and a flurry of taps keeps only the newest few.
// Keyboards and screen readers reach the same notes through buttons (HarborScene), which open them at the thing.
import { useEffect, useRef, useState, type MouseEvent, type RefObject } from 'react';
import type { HarborCast } from '../../rules/harbor';
import type { HarborNote, NoteKey } from '../../rules/harborNotes';

export const NOTE_MS = 3500; // how long a note stays (the live demo)
// A note with a button (the diver's deep dive) stays twice as long, so there's time to reach it.
export const noteMs = (note: HarborNote) => (note.action ? NOTE_MS * 2 : NOTE_MS);
const MOST_AT_ONCE = 4;      // notes showing together; a fifth tap closes the oldest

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
  const [shown, setShown] = useState<ShownNote[]>([]);
  const timers = useRef(new Set<number>());
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []); // leaving the harbor: no strays
  const close = (id: number) => setShown((list) => list.filter((n) => n.id !== id));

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
    const next = { note, x: point.x - frame.left, y: point.y - frame.top, id: Date.now() + Math.random() };
    onOpen?.(key);
    setShown((list) => [...list.filter((n) => n.note.key !== key), next].slice(-MOST_AT_ONCE));
    // Each note goes after its own while.
    const t = window.setTimeout(() => { timers.current.delete(t); close(next.id); }, noteMs(note));
    timers.current.add(t);
  }

  // A tap on the drawing: the thing under it, if it has a note (the year's cup has its own tap).
  function onTap(e: MouseEvent) {
    const target = e.target as Element;
    if (target.closest('.year-cup')) return;
    const hit = notes.find((n) => target.closest(selectorFor(n.key, cast)));
    if (hit) open(hit.key, { x: e.clientX, y: e.clientY });
  }

  return { shown, open, onTap, close };
}
