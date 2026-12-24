// Fleet in the Fog: sea creatures, for the "solved in N guesses" badges.
// Works exactly like Boat.tsx:
//   <Creature kind="whale" />
//   <Creature kind="seal" look="locked" size={2} />
//   <Creature kind="whale" harbor="hard" />   (the Open Sea's blue whale)
import { Children, cloneElement, isValidElement, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import type { ColorSwap } from './practiceColors';
import type { BaseMode, CreatureKind } from '../model/ids';
import { cx } from '../ui/cx';

export type CreatureLook = 'color' | 'locked';


// The starfish's body, drawn once per arm (see the starfish below).
const STAR_BODY = (
  <>
        <path d="M20.0 4.5 L23.3 13.0 L32.1 14.5 L25.3 19.2 L26.9 28.5 L20.0 23.1 L12.4 28.0 L14.7 19.2 L7.6 13.5 L16.7 13.0 Z" fill="#B9581F" stroke="#B9581F" strokeWidth="3.6" strokeLinejoin="round" />
        <path d="M20.0 4.5 L23.3 13.0 L32.1 14.5 L25.3 19.2 L26.9 28.5 L20.0 23.1 L12.4 28.0 L14.7 19.2 L7.6 13.5 L16.7 13.0 Z" fill="#E8833A" stroke="#E8833A" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M20 17.5 L20.0 4.5 L23.3 13.0 Z M20 17.5 L32.1 14.5 L25.3 19.2 Z M20 17.5 L26.9 28.5 L20.0 23.1 Z M20 17.5 L12.4 28.0 L14.7 19.2 Z M20 17.5 L7.6 13.5 L16.7 13.0 Z" fill="#CF6B2B" fillOpacity="0.55" />
        <path d="M20 17.5 L20.0 6.8 M20 17.5 L29.9 15.0 M20 17.5 L25.7 26.5 M20 17.5 L13.8 26.1 M20 17.5 L9.8 14.2" stroke="#F3A365" strokeWidth="0.9" strokeLinecap="round" fill="none" />
        <circle cx="20.0" cy="12.9" r="0.9" fill="#F6C48A" /><circle cx="20.0" cy="9.4" r="0.8" fill="#F6C48A" /><circle cx="24.3" cy="16.1" r="0.9" fill="#F6C48A" /><circle cx="27.6" cy="15.1" r="0.8" fill="#F6C48A" /><circle cx="22.7" cy="21.2" r="0.9" fill="#F6C48A" /><circle cx="24.6" cy="24.2" r="0.8" fill="#F6C48A" /><circle cx="17.3" cy="21.2" r="0.9" fill="#F6C48A" /><circle cx="15.2" cy="24.0" r="0.8" fill="#F6C48A" /><circle cx="15.7" cy="16.1" r="0.9" fill="#F6C48A" /><circle cx="12.4" cy="15.1" r="0.8" fill="#F6C48A" />
        <circle cx="20" cy="17.6" r="1.3" fill="#C9642A" />
      
  </>
);
// Each arm's direction (degrees), in drawing order: top, right, lower right, lower left, left.
const STAR_ARMS = [180.0, -103.9, -32.1, 35.9, 107.9];

// The seal's ball, at its spot on the seal's nose (35.6, 6.6 in the 40 × 32 drawing). Shared with the harbor scene,
// where the seal bops it up to the lighthouse and back.
export function SealBall() {
  return <><circle cx="35.6" cy="6.6" r="2.2" fill="#B5543B" /><path d="M33.6 5.8 Q35.6 7.4 37.6 5.8" fill="none" stroke="#FBF8EF" strokeWidth="0.9" /><path d="M35.6 4.4 V8.8" stroke="#E2B65A" strokeWidth="0.9" /></>;
}

// The rescue dolphin's life ring, at its spot on the dolphin (21.4, 23 in the 40 × 32 drawing). Shared with the
// harbor scene, where the dolphin leaves it floating by your boat.
export function LifeRing() {
  return <><circle cx="21.4" cy="23" r="2.6" fill="none" stroke="#FBF8EF" strokeWidth="1.7" /><path d="M21.4 20.4 A2.6 2.6 0 0 1 24 23 M21.4 25.6 A2.6 2.6 0 0 1 18.8 23" fill="none" stroke="#B5543B" strokeWidth="1.7" /></>;
}

// The seahorse, in any colors (its four views share one palette). Pink in the Bay; in the Open Sea each one in a
// school takes the next palette (SEAHORSE_PALETTES), so they come in many colors.
type SeahorsePalette = { main: string; dark: string; light: string };
const PINK: SeahorsePalette = { main: '#D9708F', dark: '#B24A6C', light: '#F6C4D1' };
const SEAHORSE_PALETTES: SeahorsePalette[] = [ // a rainbow school
  { main: '#E0675A', dark: '#A8443A', light: '#F6C4BC' }, // coral red
  { main: '#E2A93B', dark: '#A8761F', light: '#F6DFA6' }, // gold
  { main: '#6FAF5E', dark: '#46803A', light: '#CFE8C6' }, // green
  { main: '#4C86BF', dark: '#2E5A86', light: '#C6DDF2' }, // blue
  { main: '#8C6BB8', dark: '#5E4689', light: '#D9C9EE' }, // purple
];
function seahorse(p: SeahorsePalette): ReactElement {
  return (
    <>
      <g className="cp-view cp-view--right"><g transform="translate(20.3 16) scale(1.07) translate(-20.3 -16.2)"><circle cx="19.6" cy="2.6" r="0.95" fill={p.dark} /><circle cx="21.6" cy="2.2" r="0.9" fill={p.dark} /><circle cx="23.4" cy="2.5" r="0.75" fill={p.dark} /><circle cx="17.4" cy="3.9" r="1" fill={p.dark} /><circle cx="16.1" cy="6.0" r="1.05" fill={p.dark} /><circle cx="15.7" cy="8.5" r="1.05" fill={p.dark} /><circle cx="16.0" cy="10.9" r="1" fill={p.dark} /><circle cx="15.3" cy="21.0" r="0.95" fill={p.dark} /><circle cx="14.8" cy="23.4" r="0.95" fill={p.dark} /><circle cx="14.5" cy="25.8" r="0.9" fill={p.dark} /><circle cx="15.2" cy="16.4" r="2.9" fill={p.dark} /><path d="M16.6 14.6 L13 14 M16.8 15.8 L12.6 15.8 M16.8 17 L12.8 17.8 M16.6 18.2 L13.6 19.4" stroke={p.light} strokeWidth="0.5" strokeLinecap="round" /><path d="M15.6 26 Q16 29.6 19.4 30 Q22.6 30.2 23.2 27.4 Q23.6 25 21.4 24.6 Q19.5 24.4 19.4 26.3 Q19.5 27.6 20.8 27.5" fill="none" stroke={p.main} strokeWidth="2.3" strokeLinecap="round" /><path d="M17.6 11.6 Q16.6 17.2 15.8 21.6 Q15.2 24.8 15 26.8 Q16.4 26.8 17.4 25.6 Q20.2 22.6 22.8 19 Q20 15 17.6 11.6 Z" fill={p.main} /><path d="M23.2 3.2 Q21.4 2.2 19 2.9 Q16.6 3.9 16.2 7.2 Q15.9 10.4 17.6 12.4 Q19 12.2 19.8 10.6 Q20.4 9.4 20.4 8.6 Z" fill={p.main} /><ellipse cx="21.2" cy="15.2" rx="3.3" ry="4.3" transform="rotate(-18 21.2 15.2)" fill={p.main} /><path d="M22.4 13 Q24.2 13.2 24.5 15.6 Q24.8 18 23.6 19.8 Q22.2 21.8 20.2 23.6 Q18.6 23.8 17.6 22.8 Q19.4 21.4 20.6 19.8 Q22 17.8 21.9 15.6 Q21.8 14 22.4 13 Z" fill={p.light} /><path d="M21.9 15.4 L24.5 15.3 M21.8 17.4 L24.3 18.2 M20.8 19.6 L22.9 20.9 M19.2 21.6 L20.8 23.1" stroke={p.main} strokeWidth="0.6" strokeLinecap="round" /><circle cx="22" cy="6.7" r="2.9" fill={p.main} /><circle cx="18.4" cy="11.9" r="1.1" fill={p.main} /><path d="M21.3 7.4 Q19 9.6 18.2 13.4 Q20.4 12.2 21.4 9.6 Z" fill={p.main} /><path d="M24.4 6.3 Q25.8 7.5 26.6 9.1 L25.8 9.5 L23.4 8.3 Z" fill={p.main} /><path d="M23.2 7.9 L26.5 9.7" stroke={p.main} strokeWidth="1.35" strokeLinecap="round" /><ellipse cx="26.9" cy="9.9" rx="1.45" ry="1.2" transform="rotate(20 26.9 9.9)" fill={p.main} /><circle cx="22.8" cy="6.6" r="0.6" fill="#1F2A2A" /><path d="M25.4 10.4 Q26 10.9 26.7 10.7" fill="none" stroke="#1F2A2A" strokeWidth="0.35" strokeLinecap="round" /></g></g>
      <g className="cp-view cp-view--front"><path d="M20 23.6 Q19.6 28.6 22.6 29.4 Q25.4 29.8 25.6 27.4 Q25.6 25.6 23.8 25.8 Q22.6 26 22.8 27.2" fill="none" stroke={p.main} strokeWidth="2.3" strokeLinecap="round" /><path d="M16.8 19.6 Q18.4 24.6 20 26 Q21.6 24.6 23.2 19.6 Z" fill={p.main} /><circle cx="16.4" cy="14.6" r="0.9" fill={p.dark} /><circle cx="23.6" cy="14.6" r="0.9" fill={p.dark} /><circle cx="16.3" cy="18" r="0.9" fill={p.dark} /><circle cx="23.7" cy="18" r="0.9" fill={p.dark} /><ellipse cx="20" cy="17.4" rx="3.7" ry="5.2" fill={p.main} /><ellipse cx="20" cy="17.8" rx="2.3" ry="4" fill={p.light} /><path d="M18.1 15.4 H21.9 M17.8 17.4 H22.2 M17.9 19.4 H22.1 M18.6 21.2 H21.4" stroke={p.main} strokeWidth="0.6" strokeLinecap="round" /><path d="M18.2 10.6 Q20 13 21.8 10.6 L21.4 13 Q20 13.8 18.6 13 Z" fill={p.main} /><ellipse cx="16.5" cy="10.6" rx="1.2" ry="0.7" transform="rotate(-25 16.5 10.6)" fill={p.light} /><ellipse cx="23.5" cy="10.6" rx="1.2" ry="0.7" transform="rotate(25 23.5 10.6)" fill={p.light} /><circle cx="18.4" cy="4.2" r="0.95" fill={p.dark} /><circle cx="20" cy="3.5" r="1" fill={p.dark} /><circle cx="21.6" cy="4.2" r="0.95" fill={p.dark} /><circle cx="20" cy="7.6" r="3.4" fill={p.main} /><circle cx="17.6" cy="7.4" r="0.7" fill="#1F2A2A" /><circle cx="22.4" cy="7.4" r="0.7" fill="#1F2A2A" /><circle cx="20" cy="9.9" r="1.35" fill={p.main} stroke={p.dark} strokeWidth="0.35" /><circle cx="20" cy="9.9" r="0.45" fill={p.dark} /></g>
      <g className="cp-view cp-view--left"><g transform="translate(40 0) scale(-1 1)"><g transform="translate(20.3 16) scale(1.07) translate(-20.3 -16.2)"><circle cx="19.6" cy="2.6" r="0.95" fill={p.dark} /><circle cx="21.6" cy="2.2" r="0.9" fill={p.dark} /><circle cx="23.4" cy="2.5" r="0.75" fill={p.dark} /><circle cx="17.4" cy="3.9" r="1" fill={p.dark} /><circle cx="16.1" cy="6.0" r="1.05" fill={p.dark} /><circle cx="15.7" cy="8.5" r="1.05" fill={p.dark} /><circle cx="16.0" cy="10.9" r="1" fill={p.dark} /><circle cx="15.3" cy="21.0" r="0.95" fill={p.dark} /><circle cx="14.8" cy="23.4" r="0.95" fill={p.dark} /><circle cx="14.5" cy="25.8" r="0.9" fill={p.dark} /><circle cx="15.2" cy="16.4" r="2.9" fill={p.dark} /><path d="M16.6 14.6 L13 14 M16.8 15.8 L12.6 15.8 M16.8 17 L12.8 17.8 M16.6 18.2 L13.6 19.4" stroke={p.light} strokeWidth="0.5" strokeLinecap="round" /><path d="M15.6 26 Q16 29.6 19.4 30 Q22.6 30.2 23.2 27.4 Q23.6 25 21.4 24.6 Q19.5 24.4 19.4 26.3 Q19.5 27.6 20.8 27.5" fill="none" stroke={p.main} strokeWidth="2.3" strokeLinecap="round" /><path d="M17.6 11.6 Q16.6 17.2 15.8 21.6 Q15.2 24.8 15 26.8 Q16.4 26.8 17.4 25.6 Q20.2 22.6 22.8 19 Q20 15 17.6 11.6 Z" fill={p.main} /><path d="M23.2 3.2 Q21.4 2.2 19 2.9 Q16.6 3.9 16.2 7.2 Q15.9 10.4 17.6 12.4 Q19 12.2 19.8 10.6 Q20.4 9.4 20.4 8.6 Z" fill={p.main} /><ellipse cx="21.2" cy="15.2" rx="3.3" ry="4.3" transform="rotate(-18 21.2 15.2)" fill={p.main} /><path d="M22.4 13 Q24.2 13.2 24.5 15.6 Q24.8 18 23.6 19.8 Q22.2 21.8 20.2 23.6 Q18.6 23.8 17.6 22.8 Q19.4 21.4 20.6 19.8 Q22 17.8 21.9 15.6 Q21.8 14 22.4 13 Z" fill={p.light} /><path d="M21.9 15.4 L24.5 15.3 M21.8 17.4 L24.3 18.2 M20.8 19.6 L22.9 20.9 M19.2 21.6 L20.8 23.1" stroke={p.main} strokeWidth="0.6" strokeLinecap="round" /><circle cx="22" cy="6.7" r="2.9" fill={p.main} /><circle cx="18.4" cy="11.9" r="1.1" fill={p.main} /><path d="M21.3 7.4 Q19 9.6 18.2 13.4 Q20.4 12.2 21.4 9.6 Z" fill={p.main} /><path d="M24.4 6.3 Q25.8 7.5 26.6 9.1 L25.8 9.5 L23.4 8.3 Z" fill={p.main} /><path d="M23.2 7.9 L26.5 9.7" stroke={p.main} strokeWidth="1.35" strokeLinecap="round" /><ellipse cx="26.9" cy="9.9" rx="1.45" ry="1.2" transform="rotate(20 26.9 9.9)" fill={p.main} /><circle cx="22.8" cy="6.6" r="0.6" fill="#1F2A2A" /><path d="M25.4 10.4 Q26 10.9 26.7 10.7" fill="none" stroke="#1F2A2A" strokeWidth="0.35" strokeLinecap="round" /></g></g></g>
      <g className="cp-view cp-view--back"><path d="M20 23.6 Q20.4 28.6 17.4 29.4 Q14.6 29.8 14.4 27.4 Q14.4 25.6 16.2 25.8 Q17.4 26 17.2 27.2" fill="none" stroke={p.main} strokeWidth="2.3" strokeLinecap="round" /><path d="M16.8 19.6 Q18.4 24.6 20 26 Q21.6 24.6 23.2 19.6 Z" fill={p.main} /><ellipse cx="20" cy="17.4" rx="3.7" ry="5.2" fill={p.main} /><path d="M20 14.6 Q16.2 16.6 16.8 20.4 L23.2 20.4 Q23.8 16.6 20 14.6 Z" fill={p.light} /><path d="M20 15.2 L18 20.2 M20 15.2 L20 20.2 M20 15.2 L22 20.2" stroke={p.main} strokeWidth="0.5" strokeLinecap="round" /><path d="M18.2 10.4 Q20 12.6 21.8 10.4 L21.4 13 Q20 13.8 18.6 13 Z" fill={p.main} /><ellipse cx="16.5" cy="10.6" rx="1.2" ry="0.7" transform="rotate(-25 16.5 10.6)" fill={p.light} /><ellipse cx="23.5" cy="10.6" rx="1.2" ry="0.7" transform="rotate(25 23.5 10.6)" fill={p.light} /><circle cx="20" cy="7.6" r="3.4" fill={p.main} /><circle cx="18.4" cy="4.2" r="0.95" fill={p.dark} /><circle cx="20" cy="3.5" r="1" fill={p.dark} /><circle cx="21.6" cy="4.2" r="0.95" fill={p.dark} /><circle cx="20" cy="6.6" r="0.75" fill={p.dark} /><circle cx="20" cy="9.2" r="0.75" fill={p.dark} /><circle cx="20" cy="12.4" r="0.75" fill={p.dark} /><circle cx="20" cy="22" r="0.75" fill={p.dark} /><circle cx="20" cy="24.4" r="0.7" fill={p.dark} /></g>
    </>
  );
}

// The sea urchin, practice's unusual visitor, in either color: a round body in its spines, a small proud smile, and a
// shell perched on its head that wobbles (.cp-shell). Lavender for practice under each ship, coral for totals only.
type UrchinPalette = { body: string; light: string; spine: string; mouth: string; shell: string; ridge: string };
const URCHIN_LAVENDER: UrchinPalette = { body: '#B7A3DA', light: '#D8CCEE', spine: '#8C76B8', mouth: '#5B4A7A', shell: '#F3D9C2', ridge: '#D9A98A' };
const URCHIN_CORAL: UrchinPalette = { body: '#E98C72', light: '#F6C2B0', spine: '#C8604A', mouth: '#7A3326', shell: '#F3EBD9', ridge: '#CDB991' };
const URCHIN_SPINES = 'M20 19 L20 7 M20 19 L13 8.6 M20 19 L27 8.6 M20 19 L9.4 12.4 M20 19 L30.6 12.4 M20 19 L7.6 17.6 '
  + 'M20 19 L32.4 17.6 M20 19 L8.6 23.4 M20 19 L31.4 23.4 M20 19 L16.4 9 M20 19 L23.6 9';
function urchin(p: UrchinPalette): ReactElement {
  return (
    <><path d={URCHIN_SPINES} stroke={p.spine} strokeWidth="1.1" strokeLinecap="round" />
      <ellipse cx="20" cy="20" rx="9" ry="7.4" fill={p.body} /><ellipse cx="17" cy="16.6" rx="3.4" ry="1.5" fill={p.light} />
      <circle cx="16.8" cy="20.4" r="1.7" fill="#FBF8EF" /><circle cx="23.2" cy="20.4" r="1.7" fill="#FBF8EF" />
      <circle cx="17.1" cy="20.6" r="0.85" fill="#1F2A2A" /><circle cx="23.5" cy="20.6" r="0.85" fill="#1F2A2A" />
      <path d="M19 23.4 Q20 24.2 21 23.4" fill="none" stroke={p.mouth} strokeWidth="0.45" strokeLinecap="round" />
      <path d="M15.4 26.8 Q15.6 28.4 16.6 27 M19.4 27.4 Q19.8 29 20.6 27.4 M23.6 26.8 Q24.4 28.4 24.6 27" fill="none" stroke={p.spine} strokeWidth="0.6" strokeLinecap="round" />
      <g className="cp-shell"><path d="M17.4 12.4 Q20 8.2 22.8 12.4 Z" fill={p.shell} />
        <path d="M18.6 12.2 L19.6 9.6 M20.2 12.2 L20.2 9.2 M21.6 12.2 L20.8 9.6" stroke={p.ridge} strokeWidth="0.4" strokeLinecap="round" /></g></>
  );
}

const DRAWINGS: Record<CreatureKind, ReactElement> = {
  // Pink seahorse (Dec 3): round head + tapering snout with a nose bulb, crest bumps, fan fin, belly plates,
  // spiral tail. Scaled 7% so its tall, narrow shape carries the same weight as its neighbours. It has four views for
  // its twirl (Dec 18): side (facing right), front, the side again mirrored (facing left), and back. Only the first
  // shows at rest; parts.css turns it through the others.
  seahorse: seahorse(PINK),
  seal: (
    <><path d="M3 28 Q5 22.5 13 22 H28 Q35 23 37 28 Z" fill="#3E4A47" /><path d="M10.8 20.2 Q7 19.6 3.8 17.6 Q4.4 20.6 6.6 22 Q4.4 23.3 3.4 25.4 Q7.6 25.2 11.6 23.7 Z" fill="#8A5A3C" /><circle cx="10.6" cy="21.9" r="1.9" fill="#8A5A3C" /><path d="M9 22 Q12 16 20 16 Q25 16 27 12 Q28 7 32 7 Q36 7.5 35.5 11 Q35 13 33 13.5 Q32 20 25 22.5 H12 Z" fill="#8A5A3C" /><path d="M27.5 13.5 Q30 15 33 13.5 Q32 20 25 22.5 H19 Q26 20 27.5 13.5 Z" fill="#E3B98F" /><path d="M22.6 19.2 Q26.6 21.4 28.4 25.8 Q23.4 25.6 19.4 22.4 Z" fill="#8A5A3C" /><circle cx="21.6" cy="21" r="1.7" fill="#8A5A3C" /><circle cx="32.6" cy="9.6" r="0.8" fill="#1F2A2A" /><circle className="cp-seal-nose" cx="35.5" cy="10.6" r="0.8" fill="#1F2A2A" /><line x1="34.8" y1="11.8" x2="37.6" y2="11.4" stroke="#1F2A2A" strokeWidth="0.4" strokeLinecap="round" /><line x1="34.8" y1="12.2" x2="37.4" y2="12.8" stroke="#1F2A2A" strokeWidth="0.4" strokeLinecap="round" /><g className="cp-ball"><SealBall /></g></>
  ),
  dolphin: (
    <><path className="cp-fluke" d="M10.9 24.6 Q8 20.9 3.2 22.2 Q5 27.2 10 26.9 Q10.6 25.6 10.9 24.6 Z" fill="#3F6E68" /><path className="cp-fluke cp-fluke--b" d="M10 26.9 Q11.8 30.4 17.2 29.6 Q16.4 25.2 10.9 24.6 Q10.6 25.6 10 26.9 Z" fill="#3F6E68" /><circle cx="11" cy="24.6" r="1.2" fill="#3F6E68" /><path d="M21.6 10.6 Q19.6 6.8 14.2 6 Q16.8 9 16.5 12.9 Z" fill="#3F6E68" /><path d="M10.2 25 Q12 9 26 9 Q32 9 35 12.5 L39 14 L35 16 Q30 18 26 16.5 Q18.5 15.5 11.8 25.4 Z" fill="#3F6E68" /><path d="M35 16 Q30 18 26 16.5 Q20 15.8 15.5 21 Q21 13.5 28 14.5 Q32 15.2 35.5 14.2 L39 14 Z" fill="#9DBDB6" /><path d="M25 16 Q24.5 21 20.5 22.5 Q22.5 19 21.5 16 Z" fill="#3F6E68" /><circle cx="32" cy="12.6" r="0.8" fill="#F1E6CC" /></>
  ),
  shark: (
    <><path d="M7.6 19.2 L0.8 10.4 Q7.4 13.2 10.8 17.2 Z" fill="#3E4A47" /><path d="M7.6 18.8 L1.8 26.2 Q8.2 24 11 20.6 Z" fill="#3E4A47" /><path d="M17.5 13.6 L21 5.5 Q23.5 10 25.5 13 Z" fill="#3E4A47" /><path d="M4 19 Q14 12 28 13 Q35 13.5 38 17 Q34 22 26 22.5 Q14 23 4 19 Z" fill="#3E4A47" /><path d="M12 21 Q24 21.5 33 18.5 Q36 17.8 38 17 Q34 22 26 22.5 Q18 23 12 21 Z" fill="#F1E6CC" /><path d="M22 21.8 L19.5 27 Q24 25 26.5 22 Z" fill="#3E4A47" /><circle cx="33" cy="15.8" r="0.9" fill="#F1E6CC" /><line x1="28" y1="15" x2="28" y2="18" stroke="#9DBDB6" strokeWidth="0.6" strokeLinecap="round" /><line x1="26.3" y1="15" x2="26.3" y2="18" stroke="#9DBDB6" strokeWidth="0.6" strokeLinecap="round" /><path d="M33.5 19.6 Q35.3 19.7 36.6 18.5" fill="none" stroke="#1F2A2A" strokeWidth="0.6" strokeLinecap="round" /></>
  ),
  whale: (
    <><g className="cp-spout"><path d="M24 9.5 V6.5 M24 6.5 Q22.5 3 19.5 4.5 M24 6.5 Q25.5 3 28.5 4.5" fill="none" stroke="#3F6E68" strokeWidth="1.1" strokeLinecap="round" /><path className="cp-rush" d="M24 9.3 V6.6 M23.7 6.2 Q22.6 3.8 20.2 4.7 M24.3 6.2 Q25.4 3.8 27.8 4.7" fill="none" stroke="#FFFFFF" strokeWidth="0.45" strokeLinecap="round" strokeDasharray="0.7 1.1" /><circle className="cp-drop" cx="20" cy="3" r="0.7" fill="#9DBDB6" /><circle className="cp-drop cp-drop--b" cx="28" cy="3" r="0.7" fill="#9DBDB6" /><circle className="cp-drop cp-drop--c" cx="24" cy="1.5" r="0.6" fill="#9DBDB6" /></g><g className="cp-tail"><path d="M10 26 Q1.2 25.6 2 12 L5 12 Q4.8 19 11 19 Z" fill="#2E4A6B" /><path d="M3.5 13.4 Q0.5 10.8 0.4 6.4 Q2.8 6.9 3.6 9.3 Q4.6 6.6 7.6 6.2 Q7.4 10.8 3.5 13.4 Z" fill="#2E4A6B" /></g><circle cx="8.6" cy="22.4" r="2.8" fill="#2E4A6B" /><path d="M6 20 Q8 10 22 10 Q36 10 37.5 19 Q37.5 27 26 27 H14 Q8 27 6 20 Z" fill="#2E4A6B" /><path d="M10 23 Q22 25.5 37.3 20.5 Q36 27 26 27 H14 Q11 26.5 10 23 Z" fill="#9DBDB6" /><circle cx="31.5" cy="17" r="1" fill="#F1E6CC" /><path d="M22.4 20.6 Q23.6 25.6 18.4 28 Q19.2 24.4 17.2 20.9 Z" fill="#2E4A6B" /></>
  ),
  manta: (
    <><g className="cp-body"><line x1="11" y1="16" x2="1.5" y2="16" stroke="#6B5577" strokeWidth="1" strokeLinecap="round" /><path d="M34.5 14 Q36 11.3 38.8 12 Q37 13.5 36.3 15.4 Z" fill="#6B5577" /><path d="M34.5 18 Q36 20.7 38.8 20 Q37 18.5 36.3 16.6 Z" fill="#6B5577" /><path d="M35 13.8 Q29 12.5 22 4 Q20 12 10 15.2 L8 16 L10 16.8 Q20 20 22 28 Q29 19.5 35 18.2 Q36.2 16 35 13.8 Z" fill="#6B5577" /><ellipse cx="23.5" cy="12" rx="2.2" ry="1.2" transform="rotate(35 23.5 12)" fill="#9DBDB6" /><ellipse cx="23.5" cy="20" rx="2.2" ry="1.2" transform="rotate(-35 23.5 20)" fill="#9DBDB6" /><circle cx="32.6" cy="14.7" r="0.7" fill="#F1E6CC" /><circle cx="32.6" cy="17.3" r="0.7" fill="#F1E6CC" /></g></>
  ),
  octopus: (
    <><path d="M13.5 16 Q7 18.5 5 23.5 Q4 27.2 6.4 26.7 M16.5 17 Q14 22 13.2 25.5 Q12.7 28 10.4 27.2 M20 17 V25 Q20.3 27.8 23.3 26.8 M23.5 17 Q26 22 26.8 25.5 Q27.3 28 29.6 27.2 M26.5 16 Q33 18.5 35 23.5 Q36 27.2 33.6 26.7" fill="none" stroke="#B5543B" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /><path d="M11.5 17.5 Q11.5 4.5 20 4.5 Q28.5 4.5 28.5 17.5 Z" fill="#B5543B" /><circle cx="17" cy="12.5" r="1.9" fill="#F1E6CC" /><circle cx="24" cy="12.5" r="1.9" fill="#F1E6CC" /><g className="cp-pupils"><circle cx="17.6" cy="12.7" r="0.9" fill="#1F2A2A" /><circle cx="24.6" cy="12.7" r="0.9" fill="#1F2A2A" /></g></>
  ),
  // A crab with a bit of attitude and serious, ouch-sized pincers (the right one bigger), tilted, a lopsided smirk.
  crab: (
    <g transform="rotate(-6 20 20)">
      <path d="M12.6 22.4 L8.6 20.6 L5.4 22.8 M12 24.4 L7.6 24.8 L5 27.6 M13.4 26.2 L10 28.6 L9 31.2 M28 24.4 L32.4 24.8 L35 27.6 M26.6 26.2 L30 28.6 L31 31.2" stroke="#B5432E" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path className="cp-leg" d="M27.4 22.4 L31.4 20.6 L34.6 22.8" stroke="#B5432E" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M13.6 20.4 Q9.6 19.2 8.6 15.6" stroke="#B5432E" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M26.4 20.2 Q30.6 18.6 31.4 14.6" stroke="#B5432E" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <g transform="translate(7.6 15.4) rotate(-22) scale(0.8)">
        <path d="M-2.4 4.6 Q-5.2 -0.6 -3 -5.6 Q0.6 -7.6 4 -4.6 Q5.6 -0.2 3 4.6 Q0.2 6.6 -2.4 4.6 Z" fill="#D9583B" />
        <path d="M-3 -5 Q-5.4 -9.4 -2.8 -13.6 Q-0.6 -12.8 0.4 -11 Q-1.2 -8.6 0.2 -5.6 Z" fill="#D9583B" />
        <path d="M-2.8 -13.6 Q-3.8 -12 -3.8 -10.2 L-2.4 -10.8 Z" fill="#5A1E12" />
        <path d="M0.3 -10.6 L1.2 -9.8 L0.1 -9 L1 -8.2 L0 -7.4" stroke="#FBE3D6" strokeWidth="0.5" strokeLinejoin="round" fill="none" />
        <g className="cp-pinch">
          <path d="M1.4 -5.8 Q4.2 -8 3.8 -12.4 Q6.6 -11 7 -8.4 Q6.4 -5.2 4 -4.6 Z" fill="#D9583B" />
          <path d="M3.8 -12.4 Q4.8 -11.4 5.4 -10.2 L4.4 -9.8 Z" fill="#5A1E12" />
          <path d="M3.6 -10.8 L2.8 -10 L3.8 -9.2 L2.8 -8.4" stroke="#FBE3D6" strokeWidth="0.5" strokeLinejoin="round" fill="none" />
        </g>
        <path d="M-2 -1.6 Q0.6 0 3 -1.8" stroke="#B5432E" strokeWidth="0.7" strokeLinecap="round" fill="none" />
      </g>
      <g transform="translate(31.8 14.6) rotate(18) scale(-0.92 0.92)">
        <path d="M-2.4 4.6 Q-5.2 -0.6 -3 -5.6 Q0.6 -7.6 4 -4.6 Q5.6 -0.2 3 4.6 Q0.2 6.6 -2.4 4.6 Z" fill="#D9583B" />
        <path d="M-3 -5 Q-5.4 -9.4 -2.8 -13.6 Q-0.6 -12.8 0.4 -11 Q-1.2 -8.6 0.2 -5.6 Z" fill="#D9583B" />
        <path d="M-2.8 -13.6 Q-3.8 -12 -3.8 -10.2 L-2.4 -10.8 Z" fill="#5A1E12" />
        <path d="M0.3 -10.6 L1.2 -9.8 L0.1 -9 L1 -8.2 L0 -7.4" stroke="#FBE3D6" strokeWidth="0.5" strokeLinejoin="round" fill="none" />
        <g className="cp-pinch">
          <path d="M1.4 -5.8 Q4.2 -8 3.8 -12.4 Q6.6 -11 7 -8.4 Q6.4 -5.2 4 -4.6 Z" fill="#D9583B" />
          <path d="M3.8 -12.4 Q4.8 -11.4 5.4 -10.2 L4.4 -9.8 Z" fill="#5A1E12" />
          <path d="M3.6 -10.8 L2.8 -10 L3.8 -9.2 L2.8 -8.4" stroke="#FBE3D6" strokeWidth="0.5" strokeLinejoin="round" fill="none" />
        </g>
        <path d="M-2 -1.6 Q0.6 0 3 -1.8" stroke="#B5432E" strokeWidth="0.7" strokeLinecap="round" fill="none" />
      </g>
      <ellipse cx="20" cy="22.6" rx="8.6" ry="5.4" fill="#D9583B" />
      <path d="M11.6 24 Q20 30 28.4 24 Q20 26.8 11.6 24 Z" fill="#B5432E" />
      <ellipse cx="17" cy="20.2" rx="2.8" ry="1.1" fill="#E9876C" />
      <line x1="17.4" y1="18" x2="17" y2="14.2" stroke="#B5432E" strokeWidth="1.1" strokeLinecap="round" />
      <line x1="22.2" y1="18" x2="23" y2="14.8" stroke="#B5432E" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="17" cy="13.2" r="1.8" fill="#FBF6E6" /><circle cx="16.4" cy="13.3" r="0.9" fill="#1F2A2A" />
      <circle cx="23.1" cy="13.8" r="1.8" fill="#FBF6E6" /><circle cx="22.5" cy="14.1" r="0.9" fill="#1F2A2A" />
      <path d="M21.2 13.3 Q23.1 11.2 25 13.3 Q23.1 12.6 21.2 13.3 Z" fill="#D9583B" />
      <path d="M17.6 23.2 Q19.8 24.6 22.6 22.4" stroke="#5A1E12" strokeWidth="0.8" strokeLinecap="round" fill="none" />
    </g>
  ),
  // A hermit crab peeking out of its borrowed spiral shell. The crab is drawn over the shell, in one group, so it
  // can walk off without it (see parts.css).
  hermit: (
    <>
      <g className="cp-shell">
        <path d="M27 27.5 Q13 28.5 11.5 22 Q10.5 15 17 11.5 Q24 8 30 11 Q35.5 14 34.5 20 Q33.5 26.5 27 27.5 Z" fill="#F1D9B5" />
        <path d="M27 27.5 Q13 28.5 11.5 22 Q16 26 27 25 Q33 24 34.5 20 Q33.5 26.5 27 27.5 Z" fill="#E3B98F" />
        <path d="M22.5 19.5 Q22.8 16.6 25.6 16.8 Q28.6 17.2 28.4 20.2 Q28 23.4 24.4 23.4 Q19.8 23.2 19.4 19.4 Q19.2 14.2 24.6 13.4 Q30.6 12.8 31.6 18.4" stroke="#C47A4E" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      </g>
      <g className="cp-hermit">
        <path d="M8 23.5 L4 26 M9 25 L6 29 M11.5 25.5 L10 29.5" stroke="#B5432E" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        <path d="M12 21 Q8.5 19.5 6.5 21.5 Q8 24 11.5 23.5 Z" fill="#D9583B" />
        <path d="M6.6 21.4 Q4 19.8 4.6 17.6 Q6.4 18.2 7 19.4 Q7.2 17.2 8.8 16.8 Q9.2 19.4 6.6 21.4 Z" fill="#D9583B" />
        <line x1="10.5" y1="20.5" x2="9.8" y2="15.4" stroke="#B5432E" strokeWidth="1" strokeLinecap="round" />
        <line x1="12.4" y1="20" x2="13.4" y2="15.6" stroke="#B5432E" strokeWidth="1" strokeLinecap="round" />
        <circle cx="9.7" cy="14.4" r="1.6" fill="#FBF6E6" /><circle cx="9.4" cy="14.1" r="0.8" fill="#1F2A2A" />
        <circle cx="13.6" cy="14.6" r="1.6" fill="#FBF6E6" /><circle cx="13.3" cy="14.3" r="0.8" fill="#1F2A2A" />
      </g>
    </>
  ),
  // A barnacle stuck sideways to a ship's hull (Karo's redraw): scalloped ribbed shell, a frilly collar,
  // and four little plates pursed shut like lips.
  barnacle: (
    <>
      <path d="M2 2.6 Q2.4 0.4 4.3 0.6 Q9.5 1.4 12.6 4.4 L13 29 Q9 31.6 5.6 32 Q3.8 32 3.8 30.4 Q3 27 1.7 24.3 Q1.4 21.6 2.3 19.3 Q0.4 16.6 1 14 Q1.6 10.8 3 8 Q2 5 2 2.6 Z" fill="#3A4E58" />
      <path d="M10.8 4.6 Q11.8 4.2 12.7 4.3 Q20 5 25.7 10 L27.4 22.3 Q22 28.4 15 29 Q11.4 29.2 10.6 27 Q8.2 26 8.6 23.4 Q6.6 21.8 7.6 19 Q5.6 17 7.4 14.6 Q6 12.2 8.6 10.6 Q8 6 10.8 4.6 Z" fill="#F0E7DA" />
      <path d="M13 5 Q20 6.2 25.5 10.2 M10.3 9.3 Q17 9.8 22.7 12 M8.8 14.8 Q15 14.6 21.3 15.2 M9.5 20.8 Q15.5 20.2 21.7 18.3 M12.5 26 Q18 24.6 23.7 21.3" stroke="#CBC2B8" strokeWidth="1.1" strokeLinecap="round" fill="none" />
      <circle cx="30.4" cy="16.2" r="1.5" fill="#F4E6D0" /><circle cx="29.4" cy="19.2" r="1.5" fill="#F4E6D0" /><circle cx="26.9" cy="20.7" r="1.5" fill="#F4E6D0" /><circle cx="24.1" cy="20.2" r="1.5" fill="#F4E6D0" /><circle cx="22.3" cy="17.8" r="1.5" fill="#F4E6D0" /><circle cx="22.3" cy="14.6" r="1.5" fill="#F4E6D0" /><circle cx="24.1" cy="12.2" r="1.5" fill="#F4E6D0" /><circle cx="26.9" cy="11.7" r="1.5" fill="#F4E6D0" /><circle cx="29.4" cy="13.2" r="1.5" fill="#F4E6D0" />
      <ellipse cx="26.2" cy="16.2" rx="4.3" ry="4.8" fill="#F4E6D0" />
      <ellipse cx="26.5" cy="16.3" rx="2.8" ry="4.3" fill="#D9997A" />
      <path d="M24.4 15.3 L26.3 15.3 L25.8 12.6 Q25 12.6 24.4 15.3 Z M27 15.3 L29.1 15.2 Q28.6 12.8 27.8 12.6 Z M24.4 17.3 L26.3 17.3 L25.8 20 Q25 20 24.4 17.3 Z M27 17.3 L29.1 17.4 Q28.6 19.8 27.8 20 Z" fill="#B5684A" stroke="#B5684A" strokeWidth="0.5" strokeLinejoin="round" />
      <ellipse cx="26.6" cy="16.3" rx="1.5" ry="0.25" fill="#6B3A2E" />
    </>
  ),
  // A starfish, a little off-kilter: dark outline, a shaded side and a ridge down each arm, bumpy dots.
  // A starfish, a little off-kilter: dark outline, a shaded side and a ridge down each arm, bumpy dots. Drawn once
  // per arm, each copy clipped to its own arm, so each arm can curl in and straighten out on its own (like clinging to
  // a round rock); --a is the arm's direction, for parts.css.
  starfish: (
    <g transform="rotate(8 20 17.5)">
      <defs><clipPath id="fog-star-arm-0"><path d="M20 17.5 L10.1 4.0 L20.0 -3.3 L29.9 4.0 Z" /></clipPath><clipPath id="fog-star-arm-1"><path d="M20 17.5 L29.9 4.0 L39.4 12.7 L35.9 22.6 Z" /></clipPath><clipPath id="fog-star-arm-2"><path d="M20 17.5 L35.9 22.6 L31.0 35.1 L20.0 34.3 Z" /></clipPath><clipPath id="fog-star-arm-3"><path d="M20 17.5 L20.0 34.3 L7.8 34.3 L4.1 22.6 Z" /></clipPath><clipPath id="fog-star-arm-4"><path d="M20 17.5 L4.1 22.6 L0.2 11.1 L10.1 4.0 Z" /></clipPath></defs>
      {STAR_ARMS.map((angle, i) => (
        <g key={i} className="cp-arm" clipPath={`url(#fog-star-arm-${i})`} style={{ '--a': `${angle}deg`, animationDelay: `${i * 90}ms` } as CSSProperties}>{STAR_BODY}</g>
      ))}
    </g>
  ),
  // A live sand dollar: a fuzzy pink-to-purple disc with its pale five-petal flower.
  sanddollar: (
    <>
      <defs>
        <radialGradient id="fog-sanddollar" cx="42%" cy="36%" r="70%">
          <stop offset="0" stopColor="#E7A9C4" />
          <stop offset="0.55" stopColor="#B46A9A" />
          <stop offset="1" stopColor="#5E3468" />
        </radialGradient>
      </defs>
      <circle cx="20" cy="17" r="12.3" fill="none" stroke="#8A5490" strokeWidth="0.9" strokeDasharray="0.25 0.45" strokeOpacity="0.7" />
      <circle cx="20" cy="17" r="12" fill="url(#fog-sanddollar)" />
      <path d="M20.0 14.8 Q22.6 11.7 20.0 8.5 Q17.4 11.7 20.0 14.8 Z" fill="#F3C6DA" fillOpacity="0.35" stroke="#F6D9E6" strokeWidth="0.9" /><path d="M22.1 16.3 Q25.9 17.8 28.1 14.4 Q24.3 12.9 22.1 16.3 Z" fill="#F3C6DA" fillOpacity="0.35" stroke="#F6D9E6" strokeWidth="0.9" /><path d="M21.3 18.8 Q21.0 22.9 25.0 23.9 Q25.2 19.8 21.3 18.8 Z" fill="#F3C6DA" fillOpacity="0.35" stroke="#F6D9E6" strokeWidth="0.9" /><path d="M18.7 18.8 Q14.8 19.8 15.0 23.9 Q19.0 22.9 18.7 18.8 Z" fill="#F3C6DA" fillOpacity="0.35" stroke="#F6D9E6" strokeWidth="0.9" /><path d="M17.9 16.3 Q15.7 12.9 11.9 14.4 Q14.1 17.8 17.9 16.3 Z" fill="#F3C6DA" fillOpacity="0.35" stroke="#F6D9E6" strokeWidth="0.9" />
      <circle cx="20" cy="17" r="0.9" fill="#F6D9E6" />
    </>
  ),
  // A red lobster: an albatross on your first Bay guess.
  lobster: (
    <>
      <path d="M27.6 13.6 Q31 6 38.6 4.2 M27.6 18.4 Q31 26 38.6 27.8" stroke="#8E2318" strokeWidth="0.6" strokeLinecap="round" fill="none" />
      <path d="M18 12.6 L16.6 9.6 M21 12.2 L20.4 9 M23.8 12.4 L24 9.6 M18 19.4 L16.6 22.4 M21 19.8 L20.4 23 M23.8 19.6 L24 22.4" stroke="#8E2318" strokeWidth="1" strokeLinecap="round" fill="none" />
      <g transform="translate(29.6 8.4) scale(1 1)">
        <path d="M-3.4 4 Q-1.6 1.4 0.4 0.4" stroke="#C8382A" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M0 1 Q1.8 -2.6 6 -2.8 Q9.4 -2.6 9.6 -0.4 Q7.4 0.2 5.6 0.8 Q8 1.2 9.2 2.6 Q6.6 4.4 3.4 3.8 Q0.6 3.4 0 1 Z" fill="#C8382A" />
        <path d="M5.6 0.8 Q7.6 0.4 9.6 -0.4 M2 2.2 Q4 3.2 6.4 2.8" stroke="#8E2318" strokeWidth="0.6" strokeLinecap="round" fill="none" />
      </g>
      <g transform="translate(29.6 23.6) scale(1 -1)">
        <path d="M-3.4 4 Q-1.6 1.4 0.4 0.4" stroke="#C8382A" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M0 1 Q1.8 -2.6 6 -2.8 Q9.4 -2.6 9.6 -0.4 Q7.4 0.2 5.6 0.8 Q8 1.2 9.2 2.6 Q6.6 4.4 3.4 3.8 Q0.6 3.4 0 1 Z" fill="#C8382A" />
        <path d="M5.6 0.8 Q7.6 0.4 9.6 -0.4 M2 2.2 Q4 3.2 6.4 2.8" stroke="#8E2318" strokeWidth="0.6" strokeLinecap="round" fill="none" />
      </g>
      <g className="cp-ltail">
      <path d="M6.6 16 L1.6 11.6 Q0.6 16 1.6 20.4 Z M6.6 16 L3.4 10.4 L5.6 16 L3.4 21.6 Z" fill="#8E2318" />
      <path d="M6 13.4 Q11 12 16.4 12.6 L16.4 19.4 Q11 20 6 18.6 Q5.2 16 6 13.4 Z" fill="#C8382A" />
      <path d="M8.6 12.9 V19.1 M11.2 12.5 V19.5 M13.8 12.4 V19.6" stroke="#8E2318" strokeWidth="0.7" fill="none" />
      </g>
      <ellipse cx="21.6" cy="16" rx="6.4" ry="4.4" fill="#C8382A" />
      <path d="M15.8 17.4 Q21.6 21.6 27.6 17.4 Q27.4 19.6 21.6 20.4 Q16.2 19.8 15.8 17.4 Z" fill="#8E2318" />
      <ellipse cx="20.4" cy="14.4" rx="3.6" ry="1.2" fill="#EE8A74" fillOpacity="0.7" />
      <path d="M27.4 14.2 Q30.4 15 30.6 16 Q30.4 17 27.4 17.8 Z" fill="#C8382A" />
      <circle cx="28.4" cy="14.4" r="0.85" fill="#1F2A2A" /><circle cx="28.4" cy="17.6" r="0.85" fill="#1F2A2A" />
    </>
  ),
  // A blue lobster (rare in real life too): an albatross on your first Open Sea guess.
  bluelobster: (
    <>
      <path d="M27.6 13.6 Q31 6 38.6 4.2 M27.6 18.4 Q31 26 38.6 27.8" stroke="#1F4C86" strokeWidth="0.6" strokeLinecap="round" fill="none" />
      <path d="M18 12.6 L16.6 9.6 M21 12.2 L20.4 9 M23.8 12.4 L24 9.6 M18 19.4 L16.6 22.4 M21 19.8 L20.4 23 M23.8 19.6 L24 22.4" stroke="#1F4C86" strokeWidth="1" strokeLinecap="round" fill="none" />
      <g transform="translate(29.6 8.4) scale(1 1)">
        <path d="M-3.4 4 Q-1.6 1.4 0.4 0.4" stroke="#3A78C2" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M0 1 Q1.8 -2.6 6 -2.8 Q9.4 -2.6 9.6 -0.4 Q7.4 0.2 5.6 0.8 Q8 1.2 9.2 2.6 Q6.6 4.4 3.4 3.8 Q0.6 3.4 0 1 Z" fill="#3A78C2" />
        <path d="M5.6 0.8 Q7.6 0.4 9.6 -0.4 M2 2.2 Q4 3.2 6.4 2.8" stroke="#1F4C86" strokeWidth="0.6" strokeLinecap="round" fill="none" />
      </g>
      <g transform="translate(29.6 23.6) scale(1 -1)">
        <path d="M-3.4 4 Q-1.6 1.4 0.4 0.4" stroke="#3A78C2" strokeWidth="2" strokeLinecap="round" fill="none" />
        <path d="M0 1 Q1.8 -2.6 6 -2.8 Q9.4 -2.6 9.6 -0.4 Q7.4 0.2 5.6 0.8 Q8 1.2 9.2 2.6 Q6.6 4.4 3.4 3.8 Q0.6 3.4 0 1 Z" fill="#3A78C2" />
        <path d="M5.6 0.8 Q7.6 0.4 9.6 -0.4 M2 2.2 Q4 3.2 6.4 2.8" stroke="#1F4C86" strokeWidth="0.6" strokeLinecap="round" fill="none" />
      </g>
      <g className="cp-ltail">
      <path d="M6.6 16 L1.6 11.6 Q0.6 16 1.6 20.4 Z M6.6 16 L3.4 10.4 L5.6 16 L3.4 21.6 Z" fill="#1F4C86" />
      <path d="M6 13.4 Q11 12 16.4 12.6 L16.4 19.4 Q11 20 6 18.6 Q5.2 16 6 13.4 Z" fill="#3A78C2" />
      <path d="M8.6 12.9 V19.1 M11.2 12.5 V19.5 M13.8 12.4 V19.6" stroke="#1F4C86" strokeWidth="0.7" fill="none" />
      </g>
      <ellipse cx="21.6" cy="16" rx="6.4" ry="4.4" fill="#3A78C2" />
      <path d="M15.8 17.4 Q21.6 21.6 27.6 17.4 Q27.4 19.6 21.6 20.4 Q16.2 19.8 15.8 17.4 Z" fill="#1F4C86" />
      <ellipse cx="20.4" cy="14.4" rx="3.6" ry="1.2" fill="#9CC4EE" fillOpacity="0.7" />
      <path d="M27.4 14.2 Q30.4 15 30.6 16 Q30.4 17 27.4 17.8 Z" fill="#3A78C2" />
      <circle cx="28.4" cy="14.4" r="0.85" fill="#1F2A2A" /><circle cx="28.4" cy="17.6" r="0.85" fill="#1F2A2A" />
    </>
  ),
  // A walrus hauled out, tusks down: won on the very last row. Grey-blue for the Bay...
  walrus: (
    <>
      <path d="M4.6 24.6 L0.6 21.4 Q0 26.4 3.6 27.6 Z" fill="#566A74" />
      <path d="M3.6 27.4 Q1.8 18.4 9.6 13 Q17 8.4 25 9.4 Q31 10.2 33.4 14 Q35 17.6 32 20 Q29.6 21.6 28 24 Q27.4 27.4 24 27.6 Z" fill="#7F929B" />
      <path d="M8 20 Q10 17 13.4 16.4 M14 25 Q15.6 21.4 19.6 20.6 M18.6 13 Q21 12 23.6 12.8" stroke="#566A74" strokeWidth="0.8" strokeLinecap="round" fill="none" />
      <path className="cp-flipper" d="M21.6 23.6 Q23.6 28.8 29.6 28.4 Q27.6 25.4 26.6 22.4 Z" fill="#566A74" />
      <ellipse cx="17" cy="14.4" rx="5" ry="1.6" fill="#B4C3C9" fillOpacity="0.55" />
      <path d="M30.4 18.8 Q29.8 22.6 30.2 26 M33 18.8 Q33.6 22.6 33 26" stroke="#F4ECD8" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <ellipse cx="31.8" cy="16.6" rx="3.6" ry="2.6" fill="#B4C3C9" />
      <circle cx="30.6" cy="16.6" r="0.35" fill="#566A74" /><circle cx="31.8" cy="17.4" r="0.35" fill="#566A74" /><circle cx="33" cy="16.6" r="0.35" fill="#566A74" /><circle cx="31.2" cy="15.6" r="0.35" fill="#566A74" /><circle cx="32.6" cy="15.6" r="0.35" fill="#566A74" />
      <circle cx="27.4" cy="12.8" r="0.85" fill="#1F2A2A" />
    </>
  ),
  // ...and flushed pink for the Open Sea (real walruses go pink when the blood rushes to their skin).
  pinkwalrus: (
    <>
      <path d="M4.6 24.6 L0.6 21.4 Q0 26.4 3.6 27.6 Z" fill="#B86E5E" />
      <path d="M3.6 27.4 Q1.8 18.4 9.6 13 Q17 8.4 25 9.4 Q31 10.2 33.4 14 Q35 17.6 32 20 Q29.6 21.6 28 24 Q27.4 27.4 24 27.6 Z" fill="#E2A190" />
      <path d="M8 20 Q10 17 13.4 16.4 M14 25 Q15.6 21.4 19.6 20.6 M18.6 13 Q21 12 23.6 12.8" stroke="#B86E5E" strokeWidth="0.8" strokeLinecap="round" fill="none" />
      <path className="cp-flipper" d="M21.6 23.6 Q23.6 28.8 29.6 28.4 Q27.6 25.4 26.6 22.4 Z" fill="#B86E5E" />
      <ellipse cx="17" cy="14.4" rx="5" ry="1.6" fill="#F4CFC2" fillOpacity="0.55" />
      <path d="M30.4 18.8 Q29.8 22.6 30.2 26 M33 18.8 Q33.6 22.6 33 26" stroke="#F4ECD8" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <ellipse cx="31.8" cy="16.6" rx="3.6" ry="2.6" fill="#F4CFC2" />
      <circle cx="30.6" cy="16.6" r="0.35" fill="#B86E5E" /><circle cx="31.8" cy="17.4" r="0.35" fill="#B86E5E" /><circle cx="33" cy="16.6" r="0.35" fill="#B86E5E" /><circle cx="31.2" cy="15.6" r="0.35" fill="#B86E5E" /><circle cx="32.6" cy="15.6" r="0.35" fill="#B86E5E" />
      <circle cx="27.4" cy="12.8" r="0.85" fill="#1F2A2A" />
    </>
  ),
  nautilus: (
    <><path className="cp-tent cp-tent--1" d="M30 15.5 Q34 12.5 38 13" fill="none" stroke="#8A5A3C" strokeWidth="1.2" strokeLinecap="round" /><path className="cp-tent cp-tent--2" d="M30.5 17 Q35 16 38.5 17" fill="none" stroke="#8A5A3C" strokeWidth="1.2" strokeLinecap="round" /><path className="cp-tent cp-tent--3" d="M30.5 18.5 Q34.5 19.5 37.5 21.5" fill="none" stroke="#8A5A3C" strokeWidth="1.2" strokeLinecap="round" /><path className="cp-tent cp-tent--4" d="M29.5 20 Q32.5 22.5 35 25" fill="none" stroke="#8A5A3C" strokeWidth="1.2" strokeLinecap="round" /><path d="M23 9 Q30 10 32.5 16 Q31.5 21.5 26 24 Z" fill="#E3B98F" /><circle cx="16" cy="15" r="10.5" fill="#F1E6CC" /><path d="M21 18 L15.1 4.5 A10.5 10.5 0 0 0 12.8 5.0 Z" fill="#B5543B" /><path d="M21 18 L10.0 6.4 A10.5 10.5 0 0 0 8.2 8.0 Z" fill="#B5543B" /><path d="M21 18 L6.5 10.6 A10.5 10.5 0 0 0 5.7 12.8 Z" fill="#B5543B" /><path d="M21 18 L5.5 15.9 A10.5 10.5 0 0 0 6.0 18.2 Z" fill="#B5543B" /><path d="M21 18 L7.4 21.0 A10.5 10.5 0 0 0 9.0 22.8 Z" fill="#B5543B" /><path d="M21 18 L11.6 24.5 A10.5 10.5 0 0 0 13.8 25.3 Z" fill="#B5543B" /><circle cx="16" cy="15" r="10.5" fill="none" stroke="#8A5A3C" strokeWidth="0.8" /><path d="M21 18 Q21.5 14 18.5 13 Q15 12.5 14.5 16 Q14.5 19.5 18 20" fill="none" stroke="#8A5A3C" strokeWidth="0.8" strokeLinecap="round" /><circle cx="29.3" cy="15.8" r="1.4" fill="#FBF8EF" /><circle cx="29.7" cy="15.9" r="0.7" fill="#1F2A2A" /></>
  ),
  squid: (
    <><g transform="translate(40 0) scale(-1 1)"><path d="M13.5 13.5 Q9 10.5 4.5 10.5 M13 14.8 Q8 13 2.5 13.5 M13 16 Q8 16 1.5 16.5 M13 17.2 Q8 18.5 2.5 19.5 M13.5 18.5 Q9 21.5 5 22.5" fill="none" stroke="#D9A441" strokeWidth="1.2" strokeLinecap="round" /><path d="M38.5 16 L31 8.5 Q28.5 11.5 29 14 Z" fill="#B98222" /><path d="M38.5 16 L31 23.5 Q28.5 20.5 29 18 Z" fill="#B98222" /><path d="M38.5 16 Q30 10.5 18 12 Q16.5 16 18 20 Q30 21.5 38.5 16 Z" fill="#D9A441" /><path d="M18.5 12.3 Q13.5 12.8 12.5 16 Q13.5 19.2 18.5 19.7 Z" fill="#D9A441" /><circle cx="15.6" cy="14.8" r="1.5" fill="#FBF8EF" /><circle cx="15.2" cy="14.9" r="0.7" fill="#1F2A2A" /><circle cx="23" cy="14.5" r="0.7" fill="#B98222" /><circle cx="27" cy="17" r="0.7" fill="#B98222" /><circle cx="31" cy="15" r="0.7" fill="#B98222" /></g></>
  ),
  beluga: (
    <><path d="M7 19.5 L1.5 14 Q1 17 2.8 19.2 Q1 21.5 2 25 L8 21 Z" fill="#FBF8EF" stroke="#8FA09B" strokeWidth="0.7" strokeLinejoin="round" /><path d="M5 19 Q10 12.5 22 11.5 Q26.5 7.5 32 9 Q37.5 11 37.5 16 Q38.3 17.3 37 18.8 Q33 21.5 28 22.5 Q16 24.5 5 19 Z" fill="#FBF8EF" stroke="#8FA09B" strokeWidth="0.7" strokeLinejoin="round" /><path d="M24.5 22.5 Q25 26.5 20.5 27.5 Q21.5 24.5 20.5 23 Z" fill="#FBF8EF" stroke="#8FA09B" strokeWidth="0.7" strokeLinejoin="round" /><circle cx="32" cy="14.8" r="0.8" fill="#1F2A2A" /><path d="M33.3 18.6 Q35.6 18.8 37 17.5" fill="none" stroke="#3E4A47" strokeWidth="0.6" strokeLinecap="round" /></>
  ),
  nessie: (
    <><path d="M27.5 27 Q27 13 31 8.5" fill="none" stroke="#6E9B7A" strokeWidth="3.4" strokeLinecap="butt" /><ellipse cx="33.6" cy="7.6" rx="3.8" ry="2.4" fill="#6E9B7A" /><line x1="31.6" y1="5.6" x2="31.2" y2="3.6" stroke="#6E9B7A" strokeWidth="0.9" strokeLinecap="round" /><line x1="33.4" y1="5.3" x2="33.4" y2="3.3" stroke="#6E9B7A" strokeWidth="0.9" strokeLinecap="round" /><path d="M13.2 27 Q18.5 10.5 23.8 27 Z" fill="#6E9B7A" /><path d="M3.7 27 Q8 15 12.3 27 Z" fill="#6E9B7A" /><path d="M0.9 27 Q1 19.5 3.2 23.5" fill="none" stroke="#6E9B7A" strokeWidth="1.4" strokeLinecap="round" /><circle cx="34.6" cy="7" r="0.7" fill="#1F2A2A" /><path d="M34.6 8.9 Q36 9.1 36.9 8.2" fill="none" stroke="#1F2A2A" strokeWidth="0.5" strokeLinecap="round" /><circle cx="17" cy="20.5" r="0.9" fill="#B4CCC5" /><circle cx="20" cy="22" r="0.7" fill="#B4CCC5" /><circle cx="8" cy="21.5" r="0.7" fill="#B4CCC5" /><path d="M0 25.5 Q3.3 24 6.6 25.5 T13.3 25.5 T20 25.5 T26.6 25.5 T33.3 25.5 T40 25.5 V29 H0 Z" fill="#9DBDB6" /><path d="M0.6 25.5 Q3.3 24 6.6 25.5 T13.3 25.5 T20 25.5 T26.6 25.5 T33.3 25.5 T39.4 25.5" fill="none" stroke="#3F6E68" strokeWidth="1" strokeLinecap="round" /></>
  ),
  // The back flipper mirrors the front one (Karo, Dec 17).
  turtle: (
    <><path d="M10 19.5 L5 20 L10 21.5 Z" fill="#3F6E68" /><path d="M15.5 21.4 Q10 22.8 8 27 Q14.5 26.2 18 22.6 Z" fill="#3F6E68" /><path d="M31 17 Q33 13.3 36.5 14 Q39.2 15 38 17.8 Q36.5 19.8 32 19.8 Z" fill="#3F6E68" /><path d="M8 20 H33 Q30 23.8 21 23.8 Q11 23.8 8 20 Z" fill="#E3B98F" /><path d="M27 21.5 Q32.5 23 34.5 28 Q28 27 24 22.8 Z" fill="#3F6E68" /><path d="M9 20.3 Q10 9 21 9 Q31.5 9 32.5 20.3 Z" fill="#8A5A3C" /><path d="M15.5 10.3 L13.5 20 M21 9 V20 M26.5 10.3 L28.5 20 M10.3 15.5 Q21 13.5 31.7 15.5" fill="none" stroke="#E3B98F" strokeWidth="0.6" strokeLinecap="round" /><circle cx="36" cy="15.8" r="0.7" fill="#F1E6CC" /></>
  ),
  medic: (
    <><path className="cp-fluke" d="M10.9 24.6 Q8 20.9 3.2 22.2 Q5 27.2 10 26.9 Q10.6 25.6 10.9 24.6 Z" fill="#3F6E68" /><path className="cp-fluke cp-fluke--b" d="M10 26.9 Q11.8 30.4 17.2 29.6 Q16.4 25.2 10.9 24.6 Q10.6 25.6 10 26.9 Z" fill="#3F6E68" /><circle cx="11" cy="24.6" r="1.2" fill="#3F6E68" /><path d="M21.6 10.6 Q19.6 6.8 14.2 6 Q16.8 9 16.5 12.9 Z" fill="#3F6E68" /><path d="M10.2 25 Q12 9 26 9 Q32 9 35 12.5 L39 14 L35 16 Q30 18 26 16.5 Q18.5 15.5 11.8 25.4 Z" fill="#3F6E68" /><path d="M35 16 Q30 18 26 16.5 Q20 15.8 15.5 21 Q21 13.5 28 14.5 Q32 15.2 35.5 14.2 L39 14 Z" fill="#9DBDB6" /><path d="M25 16 Q24.5 21 20.5 22.5 Q22.5 19 21.5 16 Z" fill="#3F6E68" /><circle cx="32" cy="12.6" r="0.8" fill="#F1E6CC" /><g transform="rotate(9 27 9.6)"><path d="M27 9.6 L27.6 4.6 Q30.6 2.8 34 5.2 L34.2 10.6 Q30.5 8.6 27 9.6 Z" fill="#FBF8EF" stroke="#8FA09B" strokeWidth="0.6" strokeLinejoin="round" /><path d="M27.1 8.3 Q30.6 7 34.1 8.9" fill="none" stroke="#2E4A6B" strokeWidth="0.8" strokeLinecap="round" /><path d="M30.8 5.5 Q30 4.2 29.2 4.8 Q28.6 5.5 30.6 6.5 Q32.7 5.9 32.3 5 Q31.7 4.2 30.8 5.5 Z" fill="#B5543B" /></g><g className="cp-ring"><LifeRing /></g></>
  ),
  // Baby turtle (Bay, score 5): a hatchling scampering along. No pale belly band: it read as a surfboard; a dark green rim along the top of
  // his shell, so he stands out against the light water (Karo).
  babyturtle: (
    <><path d="M9.4 19.6 L6 20.6 L9.6 21.2 Z" fill="#8DAA5E" /><path className="cp-flipper-back" d="M12.6 20.4 Q8.4 23 5.4 25.4 Q10.4 25.8 14.4 21.8 Z" fill="#8DAA5E" /><path d="M30 18.4 Q31.4 16.6 32.6 16.4" stroke="#8DAA5E" strokeWidth="2.6" strokeLinecap="round" /><circle cx="33.6" cy="15.6" r="3.2" fill="#8DAA5E" /><path d="M9 21 Q11 13 20 12.4 Q28.6 12.8 31 21 Z" fill="#5E8F4E" /><path d="M9.4 20.4 Q11.2 13.3 20 12.8 Q28.4 13.1 30.6 20.4" fill="none" stroke="#3E6634" strokeWidth="0.9" strokeLinecap="round" /><path d="M9.6 20.6 Q20 23.2 30.4 20.6 Q20 21.6 9.6 20.6 Z" fill="#4A7A3E" /><path d="M14.6 14.6 L16 18 L20 17.4 L24 18 L25.6 14.6 M16 18 L13.6 20.8 M20 17.4 V12.6 M24 18 L26.6 20.8" fill="none" stroke="#F0D27A" strokeWidth="0.6" strokeLinecap="round" strokeLinejoin="round" /><path className="cp-flipper-front" d="M26 21.2 Q31 22.4 34.8 25.8 Q29.6 26.2 24.6 22.4 Z" fill="#8DAA5E" /><circle cx="34.6" cy="14.8" r="1.2" fill="#FBF8EF" /><circle cx="34.9" cy="14.9" r="0.65" fill="#1F2A2A" /><circle cx="35.2" cy="14.5" r="0.22" fill="#FBF8EF" /><path d="M35 17.4 Q35.9 17.8 36.6 17.2" fill="none" stroke="#1F2A2A" strokeWidth="0.45" strokeLinecap="round" /></>
  ),
  // Sailfish: its big spotted sail up.
  sailfish: (
    <><path d="M5.5 18 L1 10.6 Q3.5 14.5 7.5 16.8 Z" fill="#34506E" /><path d="M5.5 18 L1 25.4 Q3.5 21.5 7.5 19.2 Z" fill="#34506E" /><path d="M9 16.6 Q10.6 6.4 16.6 3 Q24 1.4 29.6 9.6 Q30.4 13.4 28.8 15.6 Z" fill="#4C86BF" /><circle cx="14" cy="11" r="0.7" fill="#2E4A6B" /><circle cx="17.5" cy="7.4" r="0.7" fill="#2E4A6B" /><circle cx="21.5" cy="6" r="0.7" fill="#2E4A6B" /><circle cx="25.2" cy="8.4" r="0.7" fill="#2E4A6B" /><circle cx="19" cy="11.6" r="0.7" fill="#2E4A6B" /><circle cx="23.6" cy="12" r="0.7" fill="#2E4A6B" /><path d="M12 16 L13.6 6.4 M16 15.6 L17.6 3.6 M20 15.4 L21.4 2.8 M24 15.4 L25.4 5 M27.4 15.5 L28.4 9.4" stroke="#3B6E9E" strokeWidth="0.4" /><path d="M4 18 Q14 14.6 28 15.4 Q33 16 35 17.4 L40 17.6 L35 18.6 Q32 20 27 20.6 Q14 21 4 18 Z" fill="#34506E" /><path d="M10 19.4 Q20 20.6 33 18.8 Q32 20 27 20.6 Q16 21 10 19.4 Z" fill="#D8E2EA" /><path d="M14 17.6 Q22 17 31 17.8" fill="none" stroke="#7FB2DB" strokeWidth="0.5" strokeDasharray="1 0.8" /><path d="M22 20.2 L19.6 25 Q24 23.4 25 20.4 Z" fill="#34506E" /><circle cx="31.4" cy="17" r="0.75" fill="#F1E6CC" /></>
  ),
  // Narwhal (Open Sea, the last row): its tusk forward, inside the frame.
  narwhal: (
    <><path d="M28.4 14.4 L39.6 10.2 L29 16 Z" fill="#F1E6CC" stroke="#C9BC9A" strokeWidth="0.3" strokeLinejoin="round" /><path d="M30.6 13.4 L31 14.8 M32.8 12.6 L33.2 13.9 M35 11.8 L35.3 12.9 M37.2 11 L37.4 11.8" stroke="#C9BC9A" strokeWidth="0.4" strokeLinecap="round" /><g transform="translate(1 3.2) scale(0.8)"><path d="M7 19.5 L1.5 14 Q1 17 2.8 19.2 Q1 21.5 2 25 L8 21 Z" fill="#8A98A2" /><path d="M5 19 Q10 12.5 22 11.8 Q30 11 34.6 14 Q37.2 16 36 18.6 Q33 21.5 28 22.5 Q16 24.5 5 19 Z" fill="#8A98A2" /><path d="M9 20.6 Q20 23.6 35.6 18.4 Q33 21.5 28 22.5 Q17 24 9 20.6 Z" fill="#DCE2E5" /><circle cx="12" cy="16.6" r="0.6" fill="#5E6B74" /><circle cx="15" cy="14.4" r="0.5" fill="#5E6B74" /><circle cx="18" cy="16.4" r="0.55" fill="#5E6B74" /><circle cx="21" cy="13.6" r="0.5" fill="#5E6B74" /><circle cx="24" cy="15.8" r="0.6" fill="#5E6B74" /><circle cx="27" cy="13.6" r="0.5" fill="#5E6B74" /><circle cx="30" cy="15.6" r="0.45" fill="#5E6B74" /><circle cx="9" cy="18.6" r="0.5" fill="#5E6B74" /><path d="M24.5 22.5 Q25 26.5 20.5 27.5 Q21.5 24.5 20.5 23 Z" fill="#8A98A2" /><circle cx="31.4" cy="15.6" r="0.8" fill="#1F2A2A" /><path d="M33 18.8 Q34.8 19 35.8 18" fill="none" stroke="#3E4A47" strokeWidth="0.5" strokeLinecap="round" /></g></>
  ),
  // Glowing jellyfish: a soft halo round its bell.
  jellyfish: (
    <><circle cx="20" cy="11" r="11" fill="#F2B8F0" opacity="0.18" /><circle cx="20" cy="10.5" r="8" fill="#F2B8F0" opacity="0.25" /><path d="M13 14 Q11.4 17.6 13 21 T13 28 M17 14 Q15.6 18 17 22 T16.6 30 M23 14 Q24.4 18 23 22 T23.4 30 M27 14 Q28.6 17.6 27 21 T27 28" fill="none" stroke="#C98BD9" strokeWidth="0.8" strokeLinecap="round" /><path d="M19 14 Q17.6 19 19.4 23 Q21 26.4 19.4 30 M21 14 Q22.4 19 20.8 23.4 Q19.6 26.6 21.2 29.4" fill="none" stroke="#E3A6EC" strokeWidth="1.5" strokeLinecap="round" /><path d="M10 14 Q10 4 20 4 Q30 4 30 14 Q27.5 12.8 25 14 Q22.5 12.8 20 14 Q17.5 12.8 15 14 Q12.5 12.8 10 14 Z" fill="#C98BD9" /><ellipse cx="20" cy="8.4" rx="6" ry="2.8" fill="#EBC7F2" opacity="0.8" /><circle cx="14" cy="11" r="0.55" fill="#F3D6F7" /><circle cx="26" cy="11" r="0.55" fill="#F3D6F7" /><circle cx="17.6" cy="10.6" r="0.6" fill="#1F2A2A" /><circle cx="22.4" cy="10.6" r="0.6" fill="#1F2A2A" /><path d="M19.2 11.8 Q20 12.4 20.8 11.8" fill="none" stroke="#1F2A2A" strokeWidth="0.4" strokeLinecap="round" /></>
  ),
  // Dumbo octopus (Bay, past the last row): "Peachy" (Karo, Dec 24): a round head, ear fins it flaps to hover
  // (.cp-fin), a soft webbed skirt (.cp-skirt), blush and a little smile; the same simple eyes as everyone else.
  dumbo: (
    <><g className="cp-fin cp-fin--l"><path d="M12.4 10.8 Q6.4 4.6 3.8 8.4 Q3 12.4 8.4 13.6 Q11 13.8 12.8 12.6 Z" fill="#F4A28C" /><path d="M11 11 Q7.2 7.6 5.4 9" fill="none" stroke="#E88A74" strokeWidth="0.5" strokeLinecap="round" /></g>
      <g className="cp-fin cp-fin--r"><path d="M27.6 10.8 Q33.6 4.6 36.2 8.4 Q37 12.4 31.6 13.6 Q29 13.8 27.2 12.6 Z" fill="#F4A28C" /><path d="M29 11 Q32.8 7.6 34.6 9" fill="none" stroke="#E88A74" strokeWidth="0.5" strokeLinecap="round" /></g>
      <g className="cp-skirt"><path d="M10.4 17.6 Q8.6 24.6 11 27.4 Q13.4 25.6 15.2 28 Q17.6 26 20 28.4 Q22.4 26 24.8 28 Q26.6 25.6 29 27.4 Q31.4 24.6 29.6 17.6 Z" fill="#F7B9A6" /><path d="M13.6 22.4 Q13 25 12.2 26.6 M17.2 23.2 Q17 26 16 27.4 M20 23.4 V27.8 M22.8 23.2 Q23 26 24 27.4 M26.4 22.4 Q27 25 27.8 26.6" fill="none" stroke="#EE9E88" strokeWidth="0.5" strokeLinecap="round" /></g>
      <path d="M10.6 19.4 Q9.4 4 20 4 Q30.6 4 29.4 19.4 Q20 22.2 10.6 19.4 Z" fill="#F9C2B0" /><ellipse cx="16.4" cy="7.6" rx="3.4" ry="1.6" fill="#FCE0D5" />
      <circle cx="16.2" cy="13.6" r="2.1" fill="#FBF8EF" /><circle cx="23.8" cy="13.6" r="2.1" fill="#FBF8EF" /><circle cx="16.6" cy="13.8" r="1.05" fill="#1F2A2A" /><circle cx="24.2" cy="13.8" r="1.05" fill="#1F2A2A" />
      <ellipse cx="12.8" cy="17" rx="1.4" ry="0.75" fill="#EE8E7A" opacity="0.55" /><ellipse cx="27.2" cy="17" rx="1.4" ry="0.75" fill="#EE8E7A" opacity="0.55" /><path d="M18.8 17.4 Q20 18.4 21.2 17.4" fill="none" stroke="#B5655A" strokeWidth="0.45" strokeLinecap="round" /></>
  ),
  // Anglerfish (Open Sea, past the last row): big jaw, glowing lure (its glow kept inside the frame, so it isn't cut off).
  anglerfish: (
    <><g className="cp-lure"><circle className="cp-lure-glow" cx="33.4" cy="4.2" r="3.1" fill="#F6E27A" opacity="0.3" /><path d="M23 7 Q25.6 2.6 32.4 3.8" fill="none" stroke="#5B4A6B" strokeWidth="0.8" strokeLinecap="round" /><circle cx="33.4" cy="4.2" r="1.35" fill="#F6E27A" /></g><path d="M7.4 16.4 L1.6 11.4 Q2.8 16.6 1.6 21.6 L7.8 18.8 Z" fill="#5B4A6B" /><path d="M6 16 Q9 10.6 17 8 Q27 5 33 9.6 Q35.4 11.6 35 14 L25.4 17.6 L36.4 19.6 Q36.4 25.4 27 27 Q15.6 27.6 8 20 Z" fill="#5B4A6B" /><path d="M35 14 L25.4 17.6 L36.4 19.6 Q36.6 16.4 35 14 Z" fill="#2A2236" /><path d="M34.4 14.3 L33.9 16.4 L33.2 14.7 L32.4 17.4 L31.6 15.4 L30.6 17.6 L29.6 16 M35.8 19.6 L35 17.6 L34.4 19.4 L33.4 17 L32.6 19.2 L31.4 17.6 L30.6 19" fill="none" stroke="#FBF8EF" strokeWidth="0.5" strokeLinejoin="round" /><path d="M20 22.6 Q17 26.6 14.4 26.8 Q16.4 23.8 17.4 21.4 Z" fill="#473A57" /><path d="M14 10.6 Q12.4 7.4 9.6 7.6 Q11.4 9.6 11.6 12 Z" fill="#473A57" /><circle cx="17" cy="13" r="0.6" fill="#7A6A8C" /><circle cx="12.6" cy="17" r="0.55" fill="#7A6A8C" /><circle cx="22" cy="23.6" r="0.55" fill="#7A6A8C" /><circle cx="21" cy="11" r="0.5" fill="#7A6A8C" /><circle cx="28.4" cy="10.6" r="1.3" fill="#FBF8EF" /><circle cx="28.8" cy="10.7" r="0.65" fill="#1F2A2A" /></>
  ),
  // Sunfish (mola): a visitor.
  sunfish: (
    <><path d="M16.5 9.4 Q16.6 1.6 21.2 0.8 Q20.2 5 20.8 9 Z" fill="#7E86A6" /><path d="M16.5 22.6 Q16.6 30.4 21.2 31.2 Q20.2 27 20.8 23 Z" fill="#7E86A6" /><path d="M11.6 9.8 Q8.2 11.8 9.6 13.6 Q7.6 16 9.6 18.4 Q8.2 20.4 11.6 22.2 Z" fill="#7E86A6" /><ellipse cx="21.6" cy="16" rx="11" ry="8.4" fill="#A7B0C8" /><path d="M12 19 Q21 25 32 19.4 Q30 24 21.6 24.4 Q14 24 12 19 Z" fill="#D7DCE8" /><path d="M24.4 16.2 Q27 16.4 27.8 18.4 Q25.4 19.4 24 17.6 Z" fill="#7E86A6" /><circle cx="15" cy="14" r="0.55" fill="#C4CADB" /><circle cx="18" cy="11.6" r="0.5" fill="#C4CADB" /><circle cx="17.6" cy="17" r="0.55" fill="#C4CADB" /><circle cx="21" cy="12.6" r="0.5" fill="#C4CADB" /><circle cx="28" cy="13.4" r="1.5" fill="#FBF8EF" /><circle cx="28.4" cy="13.5" r="0.75" fill="#1F2A2A" /><path d="M32 15.6 Q33 16.5 32 17.4" fill="none" stroke="#1F2A2A" strokeWidth="0.6" strokeLinecap="round" /></>
  ),
  // Leafy sea dragon: the seahorse's body in gold, with leafy fronds. A visitor.
  seadragon: (
    <><g transform="translate(17.6 4.2) rotate(-140) scale(0.9)"><path d="M0 0 L4.6 0" stroke="#6F8F45" strokeWidth="0.5" strokeLinecap="round" /><path transform="translate(1.6 0) rotate(-40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(1.6 0) rotate(40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(3.4 0) rotate(-30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(3.4 0) rotate(30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(4.4 0)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /></g><g transform="translate(16.4 8.4) rotate(-170) scale(1)"><path d="M0 0 L4.6 0" stroke="#6F8F45" strokeWidth="0.5" strokeLinecap="round" /><path transform="translate(1.6 0) rotate(-40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(1.6 0) rotate(40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(3.4 0) rotate(-30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(3.4 0) rotate(30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(4.4 0)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /></g><g transform="translate(16.2 13.6) rotate(180) scale(1)"><path d="M0 0 L4.6 0" stroke="#6F8F45" strokeWidth="0.5" strokeLinecap="round" /><path transform="translate(1.6 0) rotate(-40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(1.6 0) rotate(40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(3.4 0) rotate(-30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(3.4 0) rotate(30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(4.4 0)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /></g><g transform="translate(15.4 19.6) rotate(165) scale(1)"><path d="M0 0 L4.6 0" stroke="#6F8F45" strokeWidth="0.5" strokeLinecap="round" /><path transform="translate(1.6 0) rotate(-40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(1.6 0) rotate(40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(3.4 0) rotate(-30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(3.4 0) rotate(30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(4.4 0)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /></g><g transform="translate(15.2 24.8) rotate(150) scale(0.85)"><path d="M0 0 L4.6 0" stroke="#6F8F45" strokeWidth="0.5" strokeLinecap="round" /><path transform="translate(1.6 0) rotate(-40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(1.6 0) rotate(40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(3.4 0) rotate(-30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(3.4 0) rotate(30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(4.4 0)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /></g><g transform="translate(21.2 2.8) rotate(-80) scale(0.8)"><path d="M0 0 L4.6 0" stroke="#6F8F45" strokeWidth="0.5" strokeLinecap="round" /><path transform="translate(1.6 0) rotate(-40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(1.6 0) rotate(40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(3.4 0) rotate(-30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(3.4 0) rotate(30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(4.4 0)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /></g><g transform="translate(23.6 15.6) rotate(-15) scale(0.8)"><path d="M0 0 L4.6 0" stroke="#6F8F45" strokeWidth="0.5" strokeLinecap="round" /><path transform="translate(1.6 0) rotate(-40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(1.6 0) rotate(40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(3.4 0) rotate(-30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(3.4 0) rotate(30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(4.4 0)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /></g><g transform="translate(22.6 20.4) rotate(25) scale(0.85)"><path d="M0 0 L4.6 0" stroke="#6F8F45" strokeWidth="0.5" strokeLinecap="round" /><path transform="translate(1.6 0) rotate(-40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(1.6 0) rotate(40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(3.4 0) rotate(-30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(3.4 0) rotate(30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(4.4 0)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /></g><g transform="translate(21.6 29.4) rotate(60) scale(0.7)"><path d="M0 0 L4.6 0" stroke="#6F8F45" strokeWidth="0.5" strokeLinecap="round" /><path transform="translate(1.6 0) rotate(-40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(1.6 0) rotate(40)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /><path transform="translate(3.4 0) rotate(-30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(3.4 0) rotate(30) scale(0.85)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#A3C26A" /><path transform="translate(4.4 0)" d="M0 0 Q1.6 -1.3 3.2 0 Q1.6 1.3 0 0 Z" fill="#8FAE5A" /></g><g transform="translate(20.3 16) scale(1.07) translate(-20.3 -16.2)"><circle cx="15.2" cy="16.4" r="2.9" fill="#A8761F" /><path d="M16.6 14.6 L13 14 M16.8 15.8 L12.6 15.8 M16.8 17 L12.8 17.8 M16.6 18.2 L13.6 19.4" stroke="#F0CF7A" strokeWidth="0.5" strokeLinecap="round" /><path d="M15.6 26 Q16 29.6 19.4 30 Q22.6 30.2 23.2 27.4 Q23.6 25 21.4 24.6 Q19.5 24.4 19.4 26.3 Q19.5 27.6 20.8 27.5" fill="none" stroke="#D2A54A" strokeWidth="2.3" strokeLinecap="round" /><path d="M17.6 11.6 Q16.6 17.2 15.8 21.6 Q15.2 24.8 15 26.8 Q16.4 26.8 17.4 25.6 Q20.2 22.6 22.8 19 Q20 15 17.6 11.6 Z" fill="#D2A54A" /><path d="M23.2 3.2 Q21.4 2.2 19 2.9 Q16.6 3.9 16.2 7.2 Q15.9 10.4 17.6 12.4 Q19 12.2 19.8 10.6 Q20.4 9.4 20.4 8.6 Z" fill="#D2A54A" /><ellipse cx="21.2" cy="15.2" rx="3.3" ry="4.3" transform="rotate(-18 21.2 15.2)" fill="#D2A54A" /><path d="M22.4 13 Q24.2 13.2 24.5 15.6 Q24.8 18 23.6 19.8 Q22.2 21.8 20.2 23.6 Q18.6 23.8 17.6 22.8 Q19.4 21.4 20.6 19.8 Q22 17.8 21.9 15.6 Q21.8 14 22.4 13 Z" fill="#F0CF7A" /><path d="M21.9 15.4 L24.5 15.3 M21.8 17.4 L24.3 18.2 M20.8 19.6 L22.9 20.9 M19.2 21.6 L20.8 23.1" stroke="#D2A54A" strokeWidth="0.6" strokeLinecap="round" /><circle cx="22" cy="6.7" r="2.9" fill="#D2A54A" /><circle cx="18.4" cy="11.9" r="1.1" fill="#D2A54A" /><path d="M21.3 7.4 Q19 9.6 18.2 13.4 Q20.4 12.2 21.4 9.6 Z" fill="#D2A54A" /><path d="M24.4 6.3 Q25.8 7.5 26.6 9.1 L25.8 9.5 L23.4 8.3 Z" fill="#D2A54A" /><path d="M23.2 7.9 L26.5 9.7" stroke="#D2A54A" strokeWidth="1.35" strokeLinecap="round" /><ellipse cx="26.9" cy="9.9" rx="1.45" ry="1.2" transform="rotate(20 26.9 9.9)" fill="#D2A54A" /><circle cx="22.8" cy="6.6" r="0.6" fill="#1F2A2A" /><path d="M25.4 10.4 Q26 10.9 26.7 10.7" fill="none" stroke="#1F2A2A" strokeWidth="0.35" strokeLinecap="round" /></g></>
  ),
  // Whale shark: spotted and gentle, a wide rounded snout. A visitor. Two views: from the side (his card), and from
  // above, his back to us, in the harbor, sweeping his tail (.cp-tail).
  whaleshark: (
    <><g className="cp-view cp-view--side"><g transform="translate(2 1.6) scale(0.9)"><path d="M6.5 17.6 L1 7.5 Q4.5 11.5 8.5 15 Z" fill="#34506E" /><path d="M6.5 18 L2 26 Q5.5 23 8.5 20 Z" fill="#34506E" /><path d="M19.5 11 L22.6 5.4 Q25 8.6 26.4 10.8 Z" fill="#34506E" /><path d="M5 17.6 Q12 10.4 24 10.6 Q33.6 11 37.4 13.8 Q40.4 16.8 37.6 20 Q34 23.6 24 24 Q12 24 5 18.6 Z" fill="#34506E" /><path d="M10 21 Q24 23.4 38.4 18.8 Q38.2 19.6 37.6 20 Q34 23.6 24 24 Q15 24 10 21 Z" fill="#C9D7E3" /><path d="M27 22.6 L23.6 28.4 Q28.6 26.4 29.6 23.2 Z" fill="#34506E" /><circle cx="11" cy="16.2" r="0.6" fill="#F1E6CC" /><circle cx="14.5" cy="14" r="0.6" fill="#F1E6CC" /><circle cx="18" cy="16" r="0.6" fill="#F1E6CC" /><circle cx="21.5" cy="13.4" r="0.6" fill="#F1E6CC" /><circle cx="25" cy="15.6" r="0.6" fill="#F1E6CC" /><circle cx="28.5" cy="13.2" r="0.6" fill="#F1E6CC" /><circle cx="31.4" cy="15" r="0.6" fill="#F1E6CC" /><circle cx="15" cy="18.6" r="0.6" fill="#F1E6CC" /><circle cx="20" cy="19" r="0.6" fill="#F1E6CC" /><circle cx="25" cy="18.8" r="0.6" fill="#F1E6CC" /><circle cx="29.4" cy="18.2" r="0.6" fill="#F1E6CC" /><path d="M38.7 18.6 Q36 19.4 34 18.4" fill="none" stroke="#1F2A2A" strokeWidth="0.6" strokeLinecap="round" /><circle cx="35.2" cy="16" r="1.1" fill="#FBF8EF" /><circle cx="35.5" cy="16.1" r="0.6" fill="#1F2A2A" /></g></g><g className="cp-view cp-view--top"><path className="cp-tail" d="M5.4 16 L0.6 12.4 Q1.8 16 0.6 19.6 Z" fill="#34506E" /><path d="M25.6 11 L20.6 3.2 Q19.2 3.6 19.4 5.8 L22.2 11.4 Z" fill="#34506E" /><path d="M25.6 21 L20.6 28.8 Q19.2 28.4 19.4 26.2 L22.2 20.6 Z" fill="#34506E" /><path d="M38.4 16 Q38.6 9.4 31 9.2 Q22 9.8 13 13.4 Q8 15 4.4 16 Q8 17 13 18.6 Q22 22.2 31 22.8 Q38.6 22.6 38.4 16 Z" fill="#34506E" /><path d="M8 16 H35" stroke="#2A4058" strokeWidth="0.6" strokeLinecap="round" /><path d="M13.6 14.2 Q14.4 16 13.6 17.8" fill="none" stroke="#7C9CB8" strokeWidth="0.35" /><path d="M16.8 13.2 Q17.6 16 16.8 18.8" fill="none" stroke="#7C9CB8" strokeWidth="0.35" /><path d="M20.2 12.2 Q21.0 16 20.2 19.8" fill="none" stroke="#7C9CB8" strokeWidth="0.35" /><path d="M23.8 11.6 Q24.6 16 23.8 20.4" fill="none" stroke="#7C9CB8" strokeWidth="0.35" /><path d="M27.6 11 Q28.400000000000002 16 27.6 21" fill="none" stroke="#7C9CB8" strokeWidth="0.35" /><path d="M31.2 10.6 Q32.0 16 31.2 21.4" fill="none" stroke="#7C9CB8" strokeWidth="0.35" /><circle cx="12" cy="15.2" r="0.55" fill="#F1E6CC" /><circle cx="12" cy="16.8" r="0.55" fill="#F1E6CC" /><circle cx="15" cy="13.8" r="0.55" fill="#F1E6CC" /><circle cx="15" cy="16" r="0.55" fill="#F1E6CC" /><circle cx="15" cy="18.2" r="0.55" fill="#F1E6CC" /><circle cx="18.4" cy="12.8" r="0.55" fill="#F1E6CC" /><circle cx="18.4" cy="15" r="0.55" fill="#F1E6CC" /><circle cx="18.4" cy="17" r="0.55" fill="#F1E6CC" /><circle cx="18.4" cy="19.2" r="0.55" fill="#F1E6CC" /><circle cx="22" cy="12" r="0.55" fill="#F1E6CC" /><circle cx="22" cy="14.4" r="0.55" fill="#F1E6CC" /><circle cx="22" cy="17.6" r="0.55" fill="#F1E6CC" /><circle cx="22" cy="20" r="0.55" fill="#F1E6CC" /><circle cx="25.6" cy="11.6" r="0.55" fill="#F1E6CC" /><circle cx="25.6" cy="14.2" r="0.55" fill="#F1E6CC" /><circle cx="25.6" cy="17.8" r="0.55" fill="#F1E6CC" /><circle cx="25.6" cy="20.4" r="0.55" fill="#F1E6CC" /><circle cx="29.4" cy="11.2" r="0.55" fill="#F1E6CC" /><circle cx="29.4" cy="13.8" r="0.55" fill="#F1E6CC" /><circle cx="29.4" cy="18.2" r="0.55" fill="#F1E6CC" /><circle cx="29.4" cy="20.8" r="0.55" fill="#F1E6CC" /><circle cx="33" cy="11.4" r="0.55" fill="#F1E6CC" /><circle cx="33" cy="14" r="0.55" fill="#F1E6CC" /><circle cx="33" cy="18" r="0.55" fill="#F1E6CC" /><circle cx="33" cy="20.6" r="0.55" fill="#F1E6CC" /><circle cx="36" cy="13.4" r="0.55" fill="#F1E6CC" /><circle cx="36" cy="18.6" r="0.55" fill="#F1E6CC" /><circle cx="36.6" cy="11.6" r="0.6" fill="#F1E6CC" /><circle cx="36.6" cy="20.4" r="0.6" fill="#F1E6CC" /></g></>
  ),
  // Humpback whale: long and fairly flat on top, its fullness under the throat, tail angling down to the flukes, long
  // white flippers, a knobbly head. Wednesday's visitor every other week.
  humpback: (
    <><path d="M7.4 17.6 Q4.8 18.6 3.6 20.6 L5.8 21 Q6.8 19.6 8.8 19 Z" fill="#3A4756" /><path d="M4.8 20.6 Q2.2 18.4 0.4 18.4 Q1.4 20.8 3 21.8 Q1.4 23.2 0.8 25.2 Q3.8 24.6 5.6 21.8 Z" fill="#3A4756" /><path d="M16 14.6 Q17 12.8 18.8 12.9 Q17.8 13.6 18.6 14.3 Z" fill="#3A4756" /><path d="M6 17.6 Q12 14.4 22 13.8 Q32 13.4 38 15.6 Q38.4 17 37 18 Q33 21.6 26 22.2 Q20 22.4 14 20.6 Q9.6 19.2 6 17.6 Z" fill="#3A4756" /><path d="M14.6 20.4 Q20 22 26 21.8 Q32.6 21.2 36.6 18.4 Q36 19.4 33.4 20.8 Q30 22 26 22.2 Q20 22.4 14.6 20.4 Z" fill="#E6ECEF" /><path d="M21 21.4 Q27 21.6 33 20.2 M24 22 Q29 21.8 32.6 21" fill="none" stroke="#B8C4CB" strokeWidth="0.4" strokeLinecap="round" /><g className="cp-flipper"><path d="M27.4 20.8 Q22.4 26.6 13.4 28.8 Q12.8 27.8 14.2 27.2 Q21 24.6 24.8 20.6 Z" fill="#F1F4F5" stroke="#B8C4CB" strokeWidth="0.4" strokeLinejoin="round" /><circle cx="16.2" cy="27.8" r="0.5" fill="#B8C4CB" /><circle cx="19" cy="26.4" r="0.5" fill="#B8C4CB" /><circle cx="21.8" cy="24.6" r="0.45" fill="#B8C4CB" /></g><circle cx="30.4" cy="14.6" r="0.45" fill="#26313D" /><circle cx="32.4" cy="14.9" r="0.45" fill="#26313D" /><circle cx="34.4" cy="15.3" r="0.45" fill="#26313D" /><circle cx="36.2" cy="15.8" r="0.4" fill="#26313D" /><circle cx="31.6" cy="17.4" r="0.75" fill="#F1E6CC" /><path d="M37.6 17.2 Q34.4 18.8 30.2 18.4" fill="none" stroke="#26313D" strokeWidth="0.55" strokeLinecap="round" /></>
  ),
  // Pufferfish: Monday's visitor (Mondays are rough for everyone). Small and happy (a smile, a blush); when he puffs
  // up, his spines come out and the smile becomes a little 'o': less happy, never cross (styles/animations.css).
  puffer: (
    <><g transform="translate(21 17) scale(0.78) translate(-21 -17)"><g className="cp-spines" stroke="#B98222" strokeWidth="0.8" strokeLinecap="round"><path d="M28.6 17.0 L32.0 17.0" /><path d="M27.9 19.5 L31.0 20.7" /><path d="M26.1 21.6 L28.4 23.8" /><path d="M23.3 22.9 L24.4 25.7" /><path d="M20.2 23.2 L19.9 26.1" /><path d="M17.2 22.4 L15.5 25.0" /><path d="M14.9 20.6 L12.1 22.4" /><path d="M13.6 18.3 L10.2 18.9" /><path d="M13.6 15.7 L10.2 15.1" /><path d="M14.9 13.4 L12.1 11.6" /><path d="M17.2 11.6 L15.5 9.0" /><path d="M20.2 10.8 L19.9 7.9" /><path d="M23.3 11.1 L24.4 8.3" /><path d="M26.1 12.4 L28.4 10.2" /><path d="M27.9 14.5 L31.0 13.3" /></g><path d="M12.6 17 L7.6 13 Q8.6 17 7.6 21 Z" fill="#D9A441" /><path d="M19 10.6 Q21 8.6 23 10.6 Z" fill="#D9A441" /><ellipse cx="21" cy="17" rx="9" ry="7" fill="#E8C35A" /><path d="M13.4 19 Q21 25.6 29.4 19.6 Q26 23.4 21 23.8 Q15.6 23.4 13.4 19 Z" fill="#FBF3DC" /><circle cx="17" cy="13.4" r="0.7" fill="#B98222" /><circle cx="20.4" cy="12.2" r="0.7" fill="#B98222" /><circle cx="23.6" cy="13.2" r="0.7" fill="#B98222" /><circle cx="16.6" cy="16.4" r="0.7" fill="#B98222" /><circle cx="19.8" cy="15.6" r="0.7" fill="#B98222" /><path d="M20 18 Q17.6 20.8 18.8 22 Q20.6 20.4 21 18.6 Z" fill="#D9A441" /><circle cx="26.4" cy="15" r="2" fill="#FBF8EF" /><circle cx="26.9" cy="15.1" r="1" fill="#1F2A2A" /><path className="cp-mouth-happy" d="M28.6 18.2 Q29.9 19.8 31.1 18.1" fill="none" stroke="#8A5A3C" strokeWidth="0.6" strokeLinecap="round" /><ellipse className="cp-mouth-puff" cx="29.9" cy="18.6" rx="0.75" ry="0.6" fill="none" stroke="#8A5A3C" strokeWidth="0.55" /><ellipse cx="24.6" cy="18.4" rx="1.1" ry="0.6" fill="#F2A08C" opacity="0.6" /></g></>
  ),
  urchin: urchin(URCHIN_LAVENDER),
  coralurchin: urchin(URCHIN_CORAL),
};

// The Open Sea's versions of animals both harbors share (rules/sightings.ts): a blue whale with a shimmering spout,
// an icy beluga blowing a bubble ring, and seahorses in many colors. Pastel shell colors, so it reads as whimsy.
const SEA_DRAWINGS: Partial<Record<CreatureKind, (shade: number) => ReactElement>> = {
  whale: () => <><g className="cp-spout"><path d="M24 9.6 Q20.5 7.2 18.2 4.6" fill="none" stroke="#F2B8C6" strokeWidth="1.05" strokeLinecap="round" /><circle cx="17.5" cy="3.5" r="0.6" fill="#F2B8C6" /><path d="M24 9.6 Q21.6 5.0 20 2.4" fill="none" stroke="#F2DC9B" strokeWidth="1.05" strokeLinecap="round" /><circle cx="19.5" cy="1.3" r="0.6" fill="#F2DC9B" /><path d="M24 9.6 Q23.2 3.8 22.6 1.2" fill="none" stroke="#A8E0CF" strokeWidth="1.05" strokeLinecap="round" /><circle cx="22.4" cy="0.1" r="0.6" fill="#A8E0CF" /><path d="M24 9.6 Q24.8 3.8 25.4 1.2" fill="none" stroke="#B8D8F0" strokeWidth="1.05" strokeLinecap="round" /><circle cx="25.6" cy="0.1" r="0.6" fill="#B8D8F0" /><path d="M24 9.6 Q26.4 5.0 28 2.4" fill="none" stroke="#C9B8EC" strokeWidth="1.05" strokeLinecap="round" /><circle cx="28.5" cy="1.3" r="0.6" fill="#C9B8EC" /><path d="M24 9.6 Q27.5 7.2 29.8 4.6" fill="none" stroke="#F2B8C6" strokeWidth="1.05" strokeLinecap="round" /><circle cx="30.5" cy="3.5" r="0.6" fill="#F2B8C6" /><path d="M24 9.6 V3" stroke="#FFFFFF" strokeWidth="0.5" strokeLinecap="round" opacity="0.8" /></g><g className="cp-tail"><path d="M10 26 Q1.2 25.6 2 12 L5 12 Q4.8 19 11 19 Z" fill="#4F7396" /><path d="M3.5 13.4 Q0.5 10.8 0.4 6.4 Q2.8 6.9 3.6 9.3 Q4.6 6.6 7.6 6.2 Q7.4 10.8 3.5 13.4 Z" fill="#4F7396" /></g><circle cx="8.6" cy="22.4" r="2.8" fill="#4F7396" /><path d="M6 20 Q8 10 22 10 Q36 10 37.5 19 Q37.5 27 26 27 H14 Q8 27 6 20 Z" fill="#4F7396" /><path d="M10 23 Q22 25.5 37.3 20.5 Q36 27 26 27 H14 Q11 26.5 10 23 Z" fill="#C9D7E3" /><circle cx="31.5" cy="17" r="1" fill="#F1E6CC" /><path d="M22.4 20.6 Q23.6 25.6 18.4 28 Q19.2 24.4 17.2 20.9 Z" fill="#4F7396" /><path d="M27 24.3 Q31 23.6 35.5 21.6 M26 25.6 Q30.6 25 34.6 23.4" fill="none" stroke="#9FB3C6" strokeWidth="0.45" strokeLinecap="round" /><circle cx="14" cy="15" r="0.7" fill="#6E90B2" /><circle cx="18" cy="13" r="0.6" fill="#6E90B2" /><circle cx="22" cy="15.5" r="0.7" fill="#6E90B2" /><circle cx="26" cy="13" r="0.6" fill="#6E90B2" /></>,
  beluga: () => <><path d="M7 19.5 L1.5 14 Q1 17 2.8 19.2 Q1 21.5 2 25 L8 21 Z" fill="#EEF5FA" stroke="#8FA09B" strokeWidth="0.7" strokeLinejoin="round" /><path d="M5 19 Q10 12.5 22 11.5 Q26.5 7.5 32 9 Q37.5 11 37.5 16 Q38.3 17.3 37 18.8 Q33 21.5 28 22.5 Q16 24.5 5 19 Z" fill="#EEF5FA" stroke="#8FA09B" strokeWidth="0.7" strokeLinejoin="round" /><path d="M24.5 22.5 Q25 26.5 20.5 27.5 Q21.5 24.5 20.5 23 Z" fill="#EEF5FA" stroke="#8FA09B" strokeWidth="0.7" strokeLinejoin="round" /><circle cx="32" cy="14.8" r="0.8" fill="#1F2A2A" /><path d="M33.3 18.6 Q35.6 18.8 37 17.5" fill="none" stroke="#3E4A47" strokeWidth="0.6" strokeLinecap="round" /><g className="cp-bubble"><ellipse cx="25" cy="4.4" rx="5" ry="2.2" fill="none" stroke="#F2B8C6" strokeWidth="0.8" /><ellipse cx="25" cy="4.4" rx="4.3" ry="1.85" fill="none" stroke="#F2DC9B" strokeWidth="0.8" /><ellipse cx="25" cy="4.4" rx="3.6" ry="1.5" fill="none" stroke="#A8E0CF" strokeWidth="0.8" /><ellipse cx="25" cy="4.4" rx="2.9" ry="1.15" fill="none" stroke="#C9B8EC" strokeWidth="0.8" /><path d="M21.4 3.4 Q23 2.6 24.6 2.5" fill="none" stroke="#FFFFFF" strokeWidth="0.5" strokeLinecap="round" /><circle cx="29.6" cy="8.6" r="0.6" fill="none" stroke="#B8D8F0" strokeWidth="0.4" /><circle cx="31" cy="7.2" r="0.4" fill="none" stroke="#C9B8EC" strokeWidth="0.4" /></g></>,
  seahorse: (shade) => seahorse(SEAHORSE_PALETTES[shade % SEAHORSE_PALETTES.length]),
};

const LOOKS: Record<CreatureLook, CSSProperties> = {
  color: {},
  locked: { filter: 'grayscale(1)', opacity: 0.3 }, // not earned yet
};

// harbor: which game it's sighted in (the Open Sea draws some animals its own way). shade: which of a school this is
// (the Open Sea's seahorses each take the next color).
// A drawing with some of its colors swapped (fill and stroke, one for one): practice's crossover animals.
function swapColors(node: ReactNode, swap: ColorSwap): ReactNode {
  return Children.map(node, (child) => {
    if (!isValidElement<{ fill?: string; stroke?: string; children?: ReactNode }>(child)) return child;
    const { fill, stroke, children } = child.props;
    return cloneElement(child, {
      ...(fill && swap[fill] ? { fill: swap[fill] } : {}),
      ...(stroke && swap[stroke] ? { stroke: swap[stroke] } : {}),
      ...(children ? { children: swapColors(children, swap) } : {}),
    });
  });
}

// colors: swaps for some of the drawing's colors (art/practiceColors.ts).
export function Creature({ kind, look = 'color', size = 1, label, harbor = 'easy', shade = 0, colors }:
  { kind: CreatureKind; look?: CreatureLook; size?: number; label?: string; harbor?: BaseMode; shade?: number; colors?: ColorSwap }) {
  const sea = harbor === 'hard' ? SEA_DRAWINGS[kind] : undefined;
  const drawing = sea ? sea(shade) : DRAWINGS[kind];
  return (
    <svg
      viewBox="0 0 40 32"
      width={40 * size}
      height={32 * size}
      className={cx('creature', `creature--${look}`)}
      style={LOOKS[look]}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {/* The whole animal, for the animals that move as one (see "Animals come alive" in parts.css). */}
      <g className={`cp cp--${kind}`}>{colors ? swapColors(drawing, colors) : drawing}</g>
    </svg>
  );
}
