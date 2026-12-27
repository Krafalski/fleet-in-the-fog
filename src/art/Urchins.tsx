// The sea urchins (docs/mockups/urchin-mockups.html): a round body in its spines, a small proud
// smile, and a little clamshell worn as a hat, scallops up. Three colors:
//   lavender   practice, marks under each ship (a score past the end of its ladder)
//   coral      practice, totals only (the same)
//   buttercup  any daily loss: he comes to keep you company
// Their move (styles/animations.css: the sea urchins): the hat rocks, hops twice, slides off to one side, and a nudge
// from the body puts it back. Practice's two, once both are found, are one drawing (UrchinPair), swapping hats: one
// drawing, like the compasses, so they can't drift apart.
import type { ReactElement } from 'react';

export type UrchinKind = 'urchin' | 'coralurchin' | 'buttercupurchin';
type Palette = { body: string; light: string; spine: string; mouth: string; shell: string; ridge: string };

const PALETTES: Record<UrchinKind, Palette> = {
  urchin: { body: '#B7A3DA', light: '#D8CCEE', spine: '#8C76B8', mouth: '#5B4A7A', shell: '#F3D9C2', ridge: '#D9A98A' },
  coralurchin: { body: '#E98C72', light: '#F6C2B0', spine: '#C8604A', mouth: '#7A3326', shell: '#F3EBD9', ridge: '#CDB991' },
  buttercupurchin: { body: '#F2C95C', light: '#FBE6A6', spine: '#C99A2A', mouth: '#7A5A12', shell: '#F7EEE0', ridge: '#D8B98E' },
};

const SPINES = 'M20 19 L20 7 M20 19 L13 8.6 M20 19 L27 8.6 M20 19 L9.4 12.4 M20 19 L30.6 12.4 M20 19 L7.6 17.6 '
  + 'M20 19 L32.4 17.6 M20 19 L8.6 23.4 M20 19 L31.4 23.4 M20 19 L16.4 9 M20 19 L23.6 9';

// The body: spines, the round middle, eyes, smile and little feet. In its own group, so the body can give the hat
// its nudge.
function Body({ p }: { p: Palette }) {
  return (
    <g className="cp-urchin-body">
      <path d={SPINES} stroke={p.spine} strokeWidth="1.1" strokeLinecap="round" />
      <ellipse cx="20" cy="20" rx="9" ry="7.4" fill={p.body} /><ellipse cx="17" cy="16.6" rx="3.4" ry="1.5" fill={p.light} />
      <circle cx="16.8" cy="20.4" r="1.7" fill="#FBF8EF" /><circle cx="23.2" cy="20.4" r="1.7" fill="#FBF8EF" />
      <circle cx="17.1" cy="20.6" r="0.85" fill="#1F2A2A" /><circle cx="23.5" cy="20.6" r="0.85" fill="#1F2A2A" />
      <path d="M19 23.4 Q20 24.2 21 23.4" fill="none" stroke={p.mouth} strokeWidth="0.45" strokeLinecap="round" />
      <path d="M15.4 26.8 Q15.6 28.4 16.6 27 M19.4 27.4 Q19.8 29 20.6 27.4 M23.6 26.8 Q24.4 28.4 24.6 27" fill="none" stroke={p.spine} strokeWidth="0.6" strokeLinecap="round" />
    </g>
  );
}

// The clamshell hat: a wide scalloped fan on a small hinge, ribs from the hinge out, scallops up.
function Clamshell({ p, className = 'cp-hat' }: { p: Palette; className?: string }) {
  return (
    <g className={className}>
      <path d="M19.2 12.7 L20.8 12.7 L20.5 11.9 L19.5 11.9 Z" fill={p.ridge} />
      <path d="M20 12.2 L16.2 10.4 Q16.2 9.2 17.2 8.9 Q17.8 8.4 18.6 8.6 Q19.3 8.1 20 8.5 Q20.7 8.1 21.4 8.6 Q22.2 8.4 22.8 8.9 Q23.8 9.2 23.8 10.4 Z"
        fill={p.shell} stroke={p.ridge} strokeWidth="0.25" strokeLinejoin="round" />
      <path d="M20 12 L17.1 9.4 M20 12 L18.6 8.9 M20 12 L20 8.8 M20 12 L21.4 8.9 M20 12 L22.9 9.4" stroke={p.ridge} strokeWidth="0.35" strokeLinecap="round" />
    </g>
  );
}

// One urchin, for the creature drawings (art/Creature.tsx: DRAWINGS), in its 40 by 32 frame.
export function urchinDrawing(kind: UrchinKind): ReactElement {
  const p = PALETTES[kind];
  return <><Body p={p} /><Clamshell p={p} /></>;
}

// Practice's two urchins together, leaning in and swapping hats: one drawing, twice as wide as a creature's.
export function UrchinPair({ size = 1, label }: { size?: number; label?: string }) {
  const lavender = PALETTES.urchin, coral = PALETTES.coralurchin;
  return (
    <svg viewBox="0 2 64 30" width={64 * size} height={30 * size} className="creature creature--color"
      role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <g className="cp cp--urchinpair">
        <g className="cp-pair-left"><g transform="translate(2 0)"><Body p={lavender} /></g></g>
        <g className="cp-pair-right"><g transform="translate(22 1)"><Body p={coral} /></g></g>
        <g transform="translate(2 0)"><Clamshell p={lavender} className="cp-hat-left" /></g>
        <g transform="translate(22 1)"><Clamshell p={coral} className="cp-hat-right" /></g>
      </g>
    </svg>
  );
}
