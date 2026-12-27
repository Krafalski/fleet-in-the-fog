// Fleet in the Fog: every boat as a React component.
// Usage:
//   <Boat kind="junk" />                    game ship, full color
//   <Boat kind="ghost" look="locked" />     badge boat, greyed out
//   <Boat kind="paper" look="year2" size={2} />
import { useId, useRef } from 'react';
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import type { ShipKind, BadgeKind } from '../model/ids';
import type { BoatLook } from '../model/fleet';
import { recolor } from './recolor';
import { BAY_PAINT, PAPER_SEA, PUFF, SEA_PAINT, invertedColor } from './seaPaint';

// Spare boats: drawn and ready, not used by the game yet.
export type SpareKind = 'barge' | 'dhow' | 'lifeboat' | 'powerboat' | 'carrier' | 'cruise';
export type BoatKind = ShipKind | BadgeKind | SpareKind;

// Badge boats, their names and how they're earned: see BADGES in game/badges.ts.

export const SPARE_NAMES: Record<SpareKind, string> = {
  barge: 'Barge', dhow: 'Dhow', lifeboat: 'Lifeboat', powerboat: 'Powerboat', carrier: 'Aircraft carrier', cruise: 'Cruise ship',
};

// A color change for the drawing helpers below, which draw their own elements (identity unless a look repaints).
type Paint = (hex: string) => string;
const same: Paint = (hex) => hex;

// ---------- Moving parts ----------
// Parts that can move are labeled here: paddles rock, sails ripple, flags flutter, stacks puff, the paddle wheel turns,
// the lightship's lamp blinks, and boats with none of these bob. They stay still unless a place turns them on
// (styles/skin/parts.css, "Boats come alive": the boat on its results card and the boat picked in Your fleet).
// o: the point the part turns around (a paddle's hand, a sail's mast), in the drawing's own 40×32 units.
function Part({ k, o, children }: { k: string; o: [number, number]; children: ReactNode }) {
  return <g className={`bp bp--${k}`} style={{ transformOrigin: `${o[0]}px ${o[1]}px` }}>{children}</g>;
}
// The container ship's deckhand: a little red lobster on the top containers. When the ship comes alive it swan dives
// off the stern, splashes, climbs back up behind the containers and does it again. Drawn behind the ship, so the hull
// and containers hide the climb. paint: how a repainted look changes its colors (see recolor in art/recolor.tsx).
function Lobster({ paint = same }: { paint?: Paint }) {
  return (
    <>
      <Part k="lobster" o={[28, 9]}>
        <g transform="translate(28 10) scale(0.6) translate(-28 -10)">
          <path d="M23.6 8.2 L22.2 6.8 L22.2 9.6 Z" fill={paint('#8E2318')} />
          <ellipse cx="26.4" cy="8.3" rx="3" ry="1.4" fill={paint('#C8382A')} />
          <path d="M25 7 V9.6 M26.6 6.9 V9.7" stroke={paint('#8E2318')} strokeWidth="0.5" />
          <ellipse cx="29.6" cy="8" rx="1.4" ry="1.15" fill={paint('#C8382A')} />
          <path d="M30 7.2 Q31 5.8 31.8 5.6" stroke={paint('#C8382A')} strokeWidth="0.9" strokeLinecap="round" fill="none" />
          <ellipse cx="32.3" cy="5.4" rx="1.2" ry="0.75" fill={paint('#C8382A')} />
          <path d="M25.2 9.4 L24.8 10.4 M27 9.5 L27 10.4 M28.6 9.2 L29 10.4" stroke={paint('#8E2318')} strokeWidth="0.55" strokeLinecap="round" />
          <circle cx="30.3" cy="7.5" r="0.38" fill={paint('#1F2A2A')} />
          <path d="M30.8 7.2 Q32.8 6.6 34 7.6" stroke={paint('#8E2318')} strokeWidth="0.4" strokeLinecap="round" fill="none" />
        </g>
      </Part>
      <Part k="splash" o={[37.5, 28]}>
        <circle cx="36" cy="26.6" r="0.8" fill={paint('#FFFFFF')} stroke={paint('#7FA8BC')} strokeWidth="0.4" />
        <circle cx="37.6" cy="25.6" r="1" fill={paint('#FFFFFF')} stroke={paint('#7FA8BC')} strokeWidth="0.4" />
        <circle cx="39.2" cy="26.6" r="0.8" fill={paint('#FFFFFF')} stroke={paint('#7FA8BC')} strokeWidth="0.4" />
      </Part>
    </>
  );
}
// Smoke from each stack top: three puffs, one after another, that rise and fade (hidden until a boat comes alive).
function Puffs({ at, paint = same }: { at: [number, number][]; paint?: Paint }) {
  return (
    <g className="bp-puffs" aria-hidden="true">
      {at.flatMap(([x, y], i) => [0, 1, 2].map((j) => (
        <circle key={`${i}-${j}`} className="bp-puff" cx={x} cy={y} r="1.6" fill={paint(PUFF)}
          style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${j * 0.9 + i * 0.35}s` }} />
      )))}
    </g>
  );
}

const DRAWINGS: Record<BoatKind, ReactElement> = {
  // game ships
  yacht: (
    <><g transform="translate(40 0) scale(-1 1)"><line x1="20" y1="3" x2="20" y2="22" stroke="#3E4A47" strokeWidth="1.5" /><Part k="sail" o={[21, 12]}><path d="M21 4 L21 21 L32 21 Z" fill="#DE5B8C" /></Part><Part k="sail-b" o={[19, 14]}><path d="M19 8 L19 21 L11 21 Z" fill="#F4B9CD" /></Part><path d="M3 22 H37 L33 28 H7 Z" fill="#3E4A47" /></g></>
  ),
  tug: (
    <><Part k="ride" o={[20, 26]}><Puffs at={[[22, 6]]} /><rect x="20" y="7" width="4" height="7" fill="#1F2A2A" /><rect x="13" y="13" width="15" height="9" rx="1.5" fill="#E8D9B0" /><rect x="16" y="15" width="3" height="3" fill="#2E4A6B" /><rect x="22" y="15" width="3" height="3" fill="#2E4A6B" /><path d="M4 22 H36 L32 28 H8 Z" fill="#2D5C9C" /></Part></>
  ),
  mailboat: (
    <><Part k="ride" o={[20, 26]}><Puffs at={[[15, 6], [25, 6]]} /><rect x="13" y="7" width="4" height="8" fill="#1F2A2A" /><rect x="23" y="7" width="4" height="8" fill="#1F2A2A" /><rect x="9" y="15" width="22" height="6" fill="#F1E6CC" /><path d="M2 21 H38 L34 28 H6 Z" fill="#C93C2C" /><circle cx="20" cy="24.5" r="1.8" fill="#F1E6CC" /></Part></>
  ),
  schooner: (
    <><g transform="translate(40 0) scale(-1 1)"><line x1="14" y1="4" x2="14" y2="22" stroke="#2F3B3A" strokeWidth="1.5" /><line x1="25" y1="2" x2="25" y2="22" stroke="#2F3B3A" strokeWidth="1.5" /><Part k="sail" o={[15, 13]}><path d="M15 5 L15 21 L23 21 Z" fill="#24A158" /></Part><Part k="sail-b" o={[26, 12]}><path d="M26 3 L26 21 L35 21 Z" fill="#24A158" /></Part><Part k="sail" o={[13, 14]}><path d="M13 8 L13 21 L6 21 Z" fill="#A3E0B4" /></Part><path d="M3 22 H37 L33 28 H7 Z" fill="#2F3B3A" /></g></>
  ),
  fisher: (
    <><Part k="bob" o={[20, 28]}><g transform="translate(40 0) scale(-1 1)"><line x1="12" y1="5" x2="12" y2="22" stroke="#3E4A47" strokeWidth="1.5" /><line x1="12" y1="6" x2="20.5" y2="12.5" stroke="#3E4A47" strokeWidth="1" /><rect x="21" y="13" width="11" height="9" fill="#F1E6CC" /><rect x="20" y="12" width="13" height="1.5" fill="#3E4A47" /><rect x="23.5" y="15.5" width="6" height="3" fill="#3E4A47" /><path d="M3 22 H37 L33 28 H7 Z" fill="#EBB12A" /></g></Part></>
  ),
  junk: (
    <><Part k="sail" o={[12, 13]}><path d="M12 4 Q28 1 31 12 L31 22.5 L13.1 22.5 Z" fill="#7A4A9C" /><line x1="12.4" y1="9" x2="29.5" y2="9" stroke="#F1E6CC" strokeWidth="1" /><line x1="12.7" y1="13.5" x2="31" y2="13.5" stroke="#F1E6CC" strokeWidth="1" /><line x1="12.9" y1="18" x2="31" y2="18" stroke="#F1E6CC" strokeWidth="1" /></Part><path d="M2 21 Q20 23 38 20 L33 28 H8 Z" fill="#3E4A47" /></>
  ),
  // badge boats
  paper: (
    <><Part k="bob" o={[20, 28]}><path d="M20 5 L28 20 H12 Z" fill="#FBF8EF" stroke="#3E4A47" strokeWidth="0.8" strokeLinejoin="round" /><line x1="20" y1="5" x2="20" y2="20" stroke="#3E4A47" strokeWidth="0.8" strokeLinecap="round" /><path d="M4 20 H36 L30 28 H10 Z" fill="#F1E6CC" stroke="#3E4A47" strokeWidth="0.8" strokeLinejoin="round" /></Part></>
  ),
  rowboat: (
    <><Part k="oar" o={[13, 21]}><line x1="13" y1="21" x2="6" y2="10" stroke="#3E4A47" strokeWidth="1.5" strokeLinecap="round" /></Part><Part k="oar-r" o={[27, 21]}><line x1="27" y1="21" x2="34" y2="10" stroke="#3E4A47" strokeWidth="1.5" strokeLinecap="round" /></Part><Part k="oar" o={[13, 21]}><circle cx="6" cy="10" r="2" fill="#E3B98F" /></Part><Part k="oar-r" o={[27, 21]}><circle cx="34" cy="10" r="2" fill="#E3B98F" /></Part><path d="M5 19 H35 L31 28 H9 Z" fill="#B5543B" /><rect x="6" y="19" width="28" height="2" fill="#E8D9B0" /></>
  ),
  canoe: (
    <><Part k="paddle" o={[20, 15]}><line x1="23" y1="7" x2="17" y2="24" stroke="#8A5A3C" strokeWidth="1.5" strokeLinecap="round" /><path d="M21.5 5 L25 6.5 L24 10.5 L21 9 Z" fill="#E3B98F" /></Part><path d="M2 16 Q5 22 10 22 H30 Q35 22 38 16 Q36 28 30 28 H10 Q4 28 2 16 Z" fill="#3F6E68" /><line x1="9" y1="24.5" x2="31" y2="24.5" stroke="#F1E6CC" strokeWidth="1" strokeLinecap="round" /></>
  ),
  raft: (
    <><line x1="20" y1="5" x2="20" y2="22" stroke="#3E4A47" strokeWidth="1.5" strokeLinecap="round" /><Part k="flag" o={[21, 10.5]}><rect x="21" y="6" width="10" height="9" fill="#F1E6CC" /><line x1="21" y1="10.5" x2="31" y2="10.5" stroke="#B5543B" strokeWidth="1.5" strokeLinecap="round" /></Part><rect x="5" y="21" width="30" height="3.5" rx="1.7" fill="#E3B98F" /><rect x="4" y="24.5" width="32" height="3.5" rx="1.7" fill="#8A5A3C" /><rect x="10" y="20.5" width="1.6" height="8" fill="#3E4A47" /><rect x="28.4" y="20.5" width="1.6" height="8" fill="#3E4A47" /></>
  ),
  gondola: (
    <><Part k="pole" o={[28, 5]}><line x1="28" y1="5" x2="24" y2="24" stroke="#B5543B" strokeWidth="1.5" strokeLinecap="round" /></Part><path d="M2 11 Q4 22 12 23 H30 Q35 23 38 13 Q37 28 30 28 H11 Q3 28 2 11 Z" fill="#2F3B3A" /><rect x="14" y="20" width="8" height="3" rx="1" fill="#B5543B" /><line x1="10" y1="25.5" x2="31" y2="25.5" stroke="#D9A441" strokeWidth="0.8" strokeLinecap="round" /></>
  ),
  houseboat: (
    <><Part k="bob" o={[20, 26]}><Puffs at={[[27.5, 3.5]]} /><rect x="26" y="4" width="3" height="6" fill="#3E4A47" /><rect x="7" y="9" width="26" height="3" rx="1" fill="#B5543B" /><rect x="9" y="12" width="22" height="10" fill="#E8D9B0" /><rect x="12" y="14" width="4" height="4" fill="#3F6E68" /><rect x="18" y="14" width="4" height="4" fill="#3F6E68" /><rect x="25" y="14" width="4" height="8" fill="#8A5A3C" /><path d="M3 22 H37 L35 28 H5 Z" fill="#2E4A6B" /></Part></>
  ),
  ferry: (
    <><Part k="ride" o={[20, 26]}><Puffs at={[[19.5, 3.5]]} /><rect x="17" y="4" width="5" height="6" fill="#D9A441" /><rect x="17" y="4" width="5" height="1.8" fill="#3E4A47" /><rect x="10" y="10" width="18" height="5" fill="#F1E6CC" /><rect x="6" y="15" width="28" height="6" fill="#F1E6CC" /><rect x="9" y="16.5" width="3" height="2.5" fill="#2E4A6B" /><rect x="14" y="16.5" width="3" height="2.5" fill="#2E4A6B" /><rect x="19" y="16.5" width="3" height="2.5" fill="#2E4A6B" /><rect x="24" y="16.5" width="3" height="2.5" fill="#2E4A6B" /><rect x="29" y="16.5" width="3" height="2.5" fill="#2E4A6B" /><rect x="13" y="11.5" width="3" height="2" fill="#2E4A6B" /><rect x="22" y="11.5" width="3" height="2" fill="#2E4A6B" /><path d="M2 21 H38 L35 28 H5 Z" fill="#3F6E68" /><line x1="5" y1="23.5" x2="35" y2="23.5" stroke="#F1E6CC" strokeWidth="1" strokeLinecap="round" /></Part></>
  ),
  lightship: (
    <><line x1="20" y1="6" x2="20" y2="17" stroke="#3E4A47" strokeWidth="1.5" strokeLinecap="round" /><line x1="11" y1="11" x2="11" y2="20" stroke="#3E4A47" strokeWidth="1" strokeLinecap="round" /><line x1="29" y1="11" x2="29" y2="20" stroke="#3E4A47" strokeWidth="1" strokeLinecap="round" /><circle className="bp-halo" cx="20" cy="6" r="6" fill="#FFE08A" style={{ transformOrigin: '20px 6px' }} /><circle cx="20" cy="6" r="3.2" fill="#D9A441" /><Part k="rays" o={[20, 6]}><line x1="14" y1="4" x2="15.5" y2="5" stroke="#D9A441" strokeWidth="1" strokeLinecap="round" /><line x1="26" y1="4" x2="24.5" y2="5" stroke="#D9A441" strokeWidth="1" strokeLinecap="round" /><line x1="13.5" y1="8" x2="15.5" y2="7.5" stroke="#D9A441" strokeWidth="1" strokeLinecap="round" /><line x1="26.5" y1="8" x2="24.5" y2="7.5" stroke="#D9A441" strokeWidth="1" strokeLinecap="round" /></Part><rect x="14" y="16" width="12" height="5" fill="#F1E6CC" /><path d="M3 21 H37 L33 28 H7 Z" fill="#B5543B" /><line x1="8" y1="24" x2="32" y2="24" stroke="#F1E6CC" strokeWidth="1.2" strokeLinecap="round" /></>
  ),
  paddle: (
    <><Part k="ride" o={[20, 26]}><g transform="translate(40 0) scale(-1 1)"><rect x="11" y="4" width="2" height="8" fill="#1F2A2A" /><rect x="17" y="4" width="2" height="8" fill="#1F2A2A" /><rect x="9" y="11" width="14" height="5" fill="#F1E6CC" /><rect x="6" y="16" width="22" height="6" fill="#F1E6CC" /><rect x="9" y="17.5" width="2.5" height="2.5" fill="#2E4A6B" /><rect x="14" y="17.5" width="2.5" height="2.5" fill="#2E4A6B" /><rect x="19" y="17.5" width="2.5" height="2.5" fill="#2E4A6B" /><path d="M3 22 H37 L35 28 H5 Z" fill="#2E4A6B" /><circle cx="31" cy="21.5" r="6.5" fill="#B5543B" /><Part k="wheel" o={[31, 21.5]}><line x1="31" y1="15" x2="31" y2="28" stroke="#F1E6CC" strokeWidth="1" strokeLinecap="round" /><line x1="24.5" y1="21.5" x2="37.5" y2="21.5" stroke="#F1E6CC" strokeWidth="1" strokeLinecap="round" /><line x1="26.4" y1="16.9" x2="35.6" y2="26.1" stroke="#F1E6CC" strokeWidth="1" strokeLinecap="round" /><line x1="35.6" y1="16.9" x2="26.4" y2="26.1" stroke="#F1E6CC" strokeWidth="1" strokeLinecap="round" /></Part><circle cx="31" cy="21.5" r="1.5" fill="#F1E6CC" /><Puffs at={[[12, 3.5], [18, 3.5]]} /></g></Part></>
  ),
  cargo: (
    <><Part k="bob" o={[20, 28]}><Lobster /><g transform="translate(40 0) scale(-1 1)"><rect x="28" y="8" width="7" height="12" fill="#F1E6CC" /><rect x="29.5" y="10" width="4" height="2.5" fill="#2E4A6B" /><rect x="8" y="10" width="6" height="5" fill="#2E4A6B" /><rect x="14" y="10" width="6" height="5" fill="#6B5577" /><rect x="5" y="15" width="6" height="5" fill="#B5543B" /><rect x="11" y="15" width="6" height="5" fill="#D9A441" /><rect x="17" y="15" width="6" height="5" fill="#3F6E68" /><rect x="23" y="15" width="4" height="5" fill="#B5543B" /><path d="M2 20 H38 L35 28 H5 Z" fill="#3E4A47" /><line x1="5" y1="26" x2="35" y2="26" stroke="#B5543B" strokeWidth="1.4" strokeLinecap="round" /></g></Part></>
  ),
  longship: (
    <><line x1="20" y1="3" x2="20" y2="22" stroke="#3E4A47" strokeWidth="1.5" strokeLinecap="round" /><Part k="billow" o={[20, 5]}><rect x="11" y="5" width="18" height="12" fill="#F1E6CC" /><rect x="14" y="5" width="3" height="12" fill="#B5543B" /><rect x="20" y="5" width="3" height="12" fill="#B5543B" /><rect x="26" y="5" width="3" height="12" fill="#B5543B" /></Part><path d="M3 13 Q4 22 10 22 H30 Q36 22 37 11 Q39 28 30 28 H10 Q2 28 3 13 Z" fill="#8A5A3C" /><circle cx="3.4" cy="12.5" r="1.6" fill="#8A5A3C" /><circle cx="36.8" cy="10.6" r="1.6" fill="#8A5A3C" /><circle cx="12" cy="25" r="1.7" fill="#D9A441" /><circle cx="17.5" cy="25" r="1.7" fill="#D9A441" /><circle cx="23" cy="25" r="1.7" fill="#D9A441" /><circle cx="28.5" cy="25" r="1.7" fill="#D9A441" /></>
  ),
  pirate: (
    <><g transform="translate(40 0) scale(-1 1)"><line x1="14.5" y1="3" x2="14.5" y2="19" stroke="#3E4A47" strokeWidth="1.5" strokeLinecap="round" /><line x1="26.5" y1="2" x2="26.5" y2="19" stroke="#3E4A47" strokeWidth="1.5" strokeLinecap="round" /><Part k="flag" o={[26.5, 3.5]}><path d="M26.5 2 L32 3.5 L26.5 5 Z" fill="#B5543B" /></Part><Part k="billow" o={[14.5, 6]}><rect x="10" y="6" width="9" height="10" fill="#1F2A2A" /></Part><Part k="billow-b" o={[26.5, 6]}><rect x="22" y="6" width="9" height="10" fill="#1F2A2A" /><circle cx="26.5" cy="10" r="2" fill="#F1E6CC" /><rect x="25.5" y="11.5" width="2" height="1.5" fill="#F1E6CC" /></Part><rect x="30" y="14" width="7" height="5" fill="#2F3B3A" /><path d="M3 19 H37 L33 28 H7 Z" fill="#2F3B3A" /><line x1="7" y1="22" x2="34" y2="22" stroke="#D9A441" strokeWidth="1" strokeLinecap="round" /></g></>
  ),
  icebreaker: (
    <><Part k="ride" o={[20, 26]}><Puffs at={[[20.5, 3.5]]} /><rect x="18" y="4" width="5" height="6" fill="#D9A441" /><rect x="18" y="4" width="5" height="1.8" fill="#3E4A47" /><rect x="15" y="9" width="11" height="5" fill="#F1E6CC" /><rect x="12" y="14" width="17" height="6" fill="#F1E6CC" /><rect x="17" y="10.5" width="2.5" height="2" fill="#2E4A6B" /><rect x="21.5" y="10.5" width="2.5" height="2" fill="#2E4A6B" /><path d="M2 20 H31 L38 20 L29 28 H6 Z" fill="#2E4A6B" /><path d="M4 24 H33.5 L29 28 H6 Z" fill="#B5543B" /><Part k="ice" o={[34, 28]}><path d="M31 28 L34.5 24.5 L37 28 Z" fill="#FBF8EF" stroke="#3E4A47" strokeWidth="0.8" strokeLinejoin="round" /></Part><Part k="ice-b" o={[37.75, 28]}><path d="M36 28 L38 26.5 L39.5 28 Z" fill="#FBF8EF" stroke="#3E4A47" strokeWidth="0.8" strokeLinejoin="round" /></Part></Part></>
  ),
  submarine: (
    <><Part k="bob" o={[20, 28]}><path d="M21 11 V5 H25" fill="none" stroke="#3E4A47" strokeWidth="1.5" strokeLinecap="round" /><rect x="15" y="10" width="9" height="8" rx="1.5" fill="#3F6E68" /><rect x="4" y="16" width="32" height="11" rx="5.5" fill="#3F6E68" /><circle cx="12" cy="21.5" r="1.7" fill="#F1E6CC" /><circle cx="19" cy="21.5" r="1.7" fill="#F1E6CC" /><circle cx="26" cy="21.5" r="1.7" fill="#F1E6CC" /><Part k="prop" o={[2, 21.5]}><path d="M3 19 L1 17 V26 L3 24 Z" fill="#3E4A47" /></Part><line x1="8" y1="25.5" x2="32" y2="25.5" stroke="#9DBDB6" strokeWidth="1" strokeLinecap="round" /></Part></>
  ),
  tallship: (
    <><line x1="10" y1="4" x2="10" y2="20" stroke="#3E4A47" strokeWidth="1" strokeLinecap="round" /><line x1="20" y1="2" x2="20" y2="20" stroke="#3E4A47" strokeWidth="1" strokeLinecap="round" /><line x1="30" y1="4" x2="30" y2="20" stroke="#3E4A47" strokeWidth="1" strokeLinecap="round" /><Part k="billow" o={[10, 5]}><rect x="6" y="5" width="8" height="6" fill="#FBF8EF" stroke="#3E4A47" strokeWidth="0.8" strokeLinejoin="round" /></Part><Part k="billow-b" o={[10, 12]}><rect x="6" y="12" width="8" height="6.5" fill="#FBF8EF" stroke="#3E4A47" strokeWidth="0.8" strokeLinejoin="round" /></Part><Part k="billow-b" o={[20, 3]}><rect x="16" y="3" width="8" height="7" fill="#FBF8EF" stroke="#3E4A47" strokeWidth="0.8" strokeLinejoin="round" /></Part><Part k="billow" o={[20, 11]}><rect x="16" y="11" width="8" height="7.5" fill="#FBF8EF" stroke="#3E4A47" strokeWidth="0.8" strokeLinejoin="round" /></Part><Part k="billow" o={[30, 5]}><rect x="26" y="5" width="8" height="6" fill="#FBF8EF" stroke="#3E4A47" strokeWidth="0.8" strokeLinejoin="round" /></Part><Part k="billow-b" o={[30, 12]}><rect x="26" y="12" width="8" height="6.5" fill="#FBF8EF" stroke="#3E4A47" strokeWidth="0.8" strokeLinejoin="round" /></Part><path d="M2 20 H38 L34 28 H7 Z" fill="#3E4A47" /><line x1="6" y1="23" x2="35" y2="23" stroke="#F1E6CC" strokeWidth="1.2" strokeLinecap="round" /></>
  ),
  liner: (
    <><Part k="ride" o={[20, 26]}><Puffs at={[[13, 3.5], [20, 3.5], [27, 3.5]]} /><rect x="11" y="4" width="4" height="8" fill="#D9A441" /><rect x="11" y="4" width="4" height="2" fill="#1F2A2A" /><rect x="18" y="4" width="4" height="8" fill="#D9A441" /><rect x="18" y="4" width="4" height="2" fill="#1F2A2A" /><rect x="25" y="4" width="4" height="8" fill="#D9A441" /><rect x="25" y="4" width="4" height="2" fill="#1F2A2A" /><rect x="9" y="11" width="22" height="4" fill="#F1E6CC" /><rect x="6" y="15" width="28" height="5" fill="#F1E6CC" /><circle cx="9" cy="17.5" r="0.9" fill="#2E4A6B" /><circle cx="13" cy="17.5" r="0.9" fill="#2E4A6B" /><circle cx="17" cy="17.5" r="0.9" fill="#2E4A6B" /><circle cx="21" cy="17.5" r="0.9" fill="#2E4A6B" /><circle cx="25" cy="17.5" r="0.9" fill="#2E4A6B" /><circle cx="29" cy="17.5" r="0.9" fill="#2E4A6B" /><circle cx="33" cy="17.5" r="0.9" fill="#2E4A6B" /><path d="M1 20 H39 L36 28 H5 Z" fill="#2E4A6B" /><path d="M3.2 25 H37.1 L36 28 H5 Z" fill="#B5543B" /></Part></>
  ),
  galleon: (
    <><line x1="15.5" y1="3" x2="15.5" y2="18" stroke="#3E4A47" strokeWidth="1.5" strokeLinecap="round" /><line x1="27" y1="5" x2="27" y2="18" stroke="#3E4A47" strokeWidth="1.5" strokeLinecap="round" /><Part k="flag" o={[15.5, 3.2]}><path d="M15.5 2 L20 3.2 L15.5 4.4 Z" fill="#B5543B" /></Part><Part k="flag" o={[27, 5.1]}><path d="M27 4 L31 5.1 L27 6.2 Z" fill="#B5543B" /></Part><Part k="billow" o={[15.5, 5]}><path d="M11 5 H20 Q23 10.5 20 16 H11 Q14 10.5 11 5 Z" fill="#FBF8EF" stroke="#3E4A47" strokeWidth="0.8" strokeLinejoin="round" /></Part><Part k="billow-b" o={[27, 7]}><path d="M23 7 H31 Q33.5 11.5 31 16 H23 Q25.5 11.5 23 7 Z" fill="#FBF8EF" stroke="#3E4A47" strokeWidth="0.8" strokeLinejoin="round" /></Part><path d="M3 18 H31 L37 12 V19 L33 28 H8 Z" fill="#D9A441" /><line x1="6" y1="21.5" x2="35" y2="21.5" stroke="#8A5A3C" strokeWidth="1.2" strokeLinecap="round" /><circle cx="12" cy="24.8" r="1" fill="#8A5A3C" /><circle cx="18" cy="24.8" r="1" fill="#8A5A3C" /><circle cx="24" cy="24.8" r="1" fill="#8A5A3C" /><circle cx="30" cy="24.8" r="1" fill="#8A5A3C" /></>
  ),
  ghost: (
    <><Part k="haunt" o={[20, 28]}><line x1="15.5" y1="5" x2="15.5" y2="19" stroke="#8FA09B" strokeWidth="1" strokeLinecap="round" /><line x1="27" y1="7" x2="27" y2="19" stroke="#8FA09B" strokeWidth="1" strokeLinecap="round" /><path d="M10.5 3.5 L13 7 H18 L20.5 3.5 V15 Q19.25 17.5 18 15 Q16.75 12.5 15.5 15 Q14.25 17.5 13 15 Q11.75 12.5 10.5 15 Z" fill="#F1F8F3" stroke="#9FB5AE" strokeWidth="0.6" strokeLinejoin="round" /><ellipse cx="13.6" cy="10.4" rx="0.9" ry="1.3" fill="#3F6E68" /><ellipse cx="17.4" cy="10.4" rx="0.9" ry="1.3" fill="#3F6E68" /><path d="M23 6.5 L25 9.2 H29 L31 6.5 V14.5 Q30 16.5 29 14.5 Q28 12.5 27 14.5 Q26 16.5 25 14.5 Q24 12.5 23 14.5 Z" fill="#F1F8F3" stroke="#9FB5AE" strokeWidth="0.6" strokeLinejoin="round" /><ellipse cx="25.7" cy="11.4" rx="0.7" ry="1" fill="#3F6E68" /><ellipse cx="28.3" cy="11.4" rx="0.7" ry="1" fill="#3F6E68" /><path d="M3 19 H37 L33 28 H7 Z" fill="#B4CCC5" /><line x1="8" y1="23" x2="33" y2="23" stroke="#F1F8F3" strokeWidth="1" strokeLinecap="round" strokeDasharray="3 2" /></Part></>
  ),
  // spare boats
  barge: (
    <><Part k="bob" o={[20, 26]}><Puffs at={[[34.75, 17.5]]} /><rect x="4" y="13" width="7" height="8" fill="#F1E6CC" /><rect x="6" y="15" width="3" height="2.5" fill="#2E4A6B" /><rect x="3" y="12" width="9" height="1.5" fill="#B5543B" /><path d="M13 21 Q17.5 12 22 21 Z" fill="#D9A441" /><path d="M21 21 Q26 13 31 21 Z" fill="#8A5A3C" /><rect x="34" y="18.5" width="1.5" height="2.5" fill="#1F2A2A" /><path d="M2 21 H38 L36 28 H4 Z" fill="#3E4A47" /><line x1="5" y1="24" x2="35" y2="24" stroke="#F1E6CC" strokeWidth="1" strokeLinecap="round" /></Part></>
  ),
  catamaran: (
    <><g transform="translate(40 0) scale(-1 1)"><line x1="20" y1="2" x2="20" y2="21" stroke="#3E4A47" strokeWidth="1.5" /><Part k="sail" o={[21, 11]}><path d="M21 3 L21 19 L33 19 Z" fill="#2E4A6B" /></Part><Part k="sail-b" o={[19, 12]}><path d="M19 6 L19 19 L10 19 Z" fill="#F1E6CC" /></Part><rect x="13" y="17.5" width="13" height="3.5" rx="1.5" fill="#9DBDB6" /><path d="M3 21 H37 L34 28 H25 Q20 21.5 15 28 H6 Z" fill="#3F6E68" /></g></>
  ),
  dhow: (
    <><line x1="19" y1="7" x2="19" y2="21" stroke="#3E4A47" strokeWidth="1.5" /><Part k="sail" o={[19, 9]}><path d="M9 2 L33 14 L11 19 Z" fill="#F1E6CC" /></Part><line x1="8" y1="1.5" x2="34" y2="14.5" stroke="#8A5A3C" strokeWidth="1.3" strokeLinecap="round" /><path d="M2 16 H7 L9 21 H30 Q35 21 38 15 Q37 28 30 28 H9 Q4 27 2 16 Z" fill="#8A5A3C" /><line x1="9" y1="24.5" x2="31" y2="24.5" stroke="#D9A441" strokeWidth="1" strokeLinecap="round" /></>
  ),
  lifeboat: (
    <><Part k="bob" o={[20, 28]}><line x1="18.5" y1="5" x2="18.5" y2="11" stroke="#3E4A47" strokeWidth="1" /><circle cx="18.5" cy="5" r="1.4" fill="#D9A441" /><rect x="12" y="10.5" width="13" height="9" rx="1.5" fill="#B5543B" /><rect x="14" y="12.5" width="3.5" height="2.5" fill="#F1E6CC" /><rect x="19.5" y="12.5" width="3.5" height="2.5" fill="#F1E6CC" /><path d="M3 19 H30 L38 17 L34 28 H7 Z" fill="#2E4A6B" /><circle cx="11.5" cy="23.5" r="2" fill="none" stroke="#F1E6CC" strokeWidth="1.3" /><line x1="16.5" y1="23.5" x2="33" y2="23.5" stroke="#F1E6CC" strokeWidth="1.2" strokeLinecap="round" /></Part></>
  ),
  outrigger: (
    <><line x1="20" y1="4" x2="20" y2="19" stroke="#3E4A47" strokeWidth="1.5" strokeLinecap="round" /><Part k="sail" o={[21, 11]}><path d="M21 17 L21 5 Q28 8 35 3 Q32 14 21 17 Z" fill="#B5543B" /></Part><path d="M3 15 Q5 19.5 10 19.5 H30 Q35 19.5 37 15 Q36 24 30 24 H10 Q4 24 3 15 Z" fill="#8A5A3C" /><line x1="12" y1="23" x2="12" y2="26.5" stroke="#3E4A47" strokeWidth="1" /><line x1="28" y1="23" x2="28" y2="26.5" stroke="#3E4A47" strokeWidth="1" /><rect x="7" y="25.8" width="26" height="2.2" rx="1.1" fill="#E3B98F" /></>
  ),
  powerboat: (
    <><line x1="34" y1="18.5" x2="34" y2="12" stroke="#3E4A47" strokeWidth="1" strokeLinecap="round" /><Part k="flag" o={[34, 13.2]}><path d="M34 12 L29.5 13.2 L34 14.4 Z" fill="#D9A441" /></Part><path d="M23 20 L19 14 L17.5 14 L18 20 Z" fill="#9DBDB6" /><rect x="9" y="17" width="7" height="3" rx="1" fill="#F1E6CC" /><rect x="1.5" y="17.5" width="3" height="5.5" rx="1" fill="#1F2A2A" /><rect x="2.5" y="23" width="1" height="4" fill="#1F2A2A" /><path d="M4 20 H30 L38 18 L31 28 H7 Z" fill="#6B5577" /><line x1="7.5" y1="23.5" x2="33" y2="23.5" stroke="#F1E6CC" strokeWidth="1.2" strokeLinecap="round" /></>
  ),
  carrier: (
    <><Part k="bob" o={[20, 28]}><line x1="25" y1="7" x2="25" y2="2.5" stroke="#3E4A47" strokeWidth="1" strokeLinecap="round" /><line x1="23" y1="4" x2="27" y2="4" stroke="#3E4A47" strokeWidth="1" strokeLinecap="round" /><rect x="23.5" y="7" width="3.5" height="4" fill="#9DBDB6" /><rect x="21.5" y="10.5" width="8" height="7.5" fill="#9DBDB6" /><rect x="22.5" y="12.5" width="6" height="1.5" fill="#2E4A6B" /><path d="M4 17.5 L4 13 L7 15.5 H13.5 L16.5 17.5 Z" fill="#2E4A6B" /><path d="M30.5 17.5 L30.5 14.5 L32.6 16.2 H36 L38 17.5 Z" fill="#2E4A6B" /><rect x="1" y="17.5" width="38" height="2.5" fill="#1F2A2A" /><line x1="3" y1="18.7" x2="20" y2="18.7" stroke="#D9A441" strokeWidth="0.6" strokeDasharray="2 1.5" /><path d="M3 20 H37 L34 28 H7 Z" fill="#3E4A47" /><line x1="7" y1="25.5" x2="34.5" y2="25.5" stroke="#B5543B" strokeWidth="1.4" strokeLinecap="round" /></Part></>
  ),
  cruise: (
    <><Part k="ride" o={[20, 26]}><Puffs at={[[22.2, 2.5]]} /><path d="M18.5 8 L20 3 H24.5 L25.5 8 Z" fill="#B5543B" /><rect x="19.6" y="3" width="5.1" height="1.6" fill="#D9A441" /><rect x="10" y="7.5" width="18" height="4" fill="#F1E6CC" /><rect x="7" y="11.5" width="25" height="4" fill="#FBF8EF" /><rect x="4" y="15.5" width="31" height="4.5" fill="#F1E6CC" /><rect x="12.0" y="8.7" width="2" height="1.5" fill="#2E4A6B" /><rect x="15.5" y="8.7" width="2" height="1.5" fill="#2E4A6B" /><rect x="19.0" y="8.7" width="2" height="1.5" fill="#2E4A6B" /><rect x="22.5" y="8.7" width="2" height="1.5" fill="#2E4A6B" /><rect x="26.0" y="8.7" width="2" height="1.5" fill="#2E4A6B" /><rect x="9.0" y="12.7" width="2" height="1.5" fill="#2E4A6B" /><rect x="12.5" y="12.7" width="2" height="1.5" fill="#2E4A6B" /><rect x="16.0" y="12.7" width="2" height="1.5" fill="#2E4A6B" /><rect x="19.5" y="12.7" width="2" height="1.5" fill="#2E4A6B" /><rect x="23.0" y="12.7" width="2" height="1.5" fill="#2E4A6B" /><rect x="26.5" y="12.7" width="2" height="1.5" fill="#2E4A6B" /><rect x="30.0" y="12.7" width="2" height="1.5" fill="#2E4A6B" /><rect x="6.0" y="17" width="2" height="1.5" fill="#2E4A6B" /><rect x="9.5" y="17" width="2" height="1.5" fill="#2E4A6B" /><rect x="13.0" y="17" width="2" height="1.5" fill="#2E4A6B" /><rect x="16.5" y="17" width="2" height="1.5" fill="#2E4A6B" /><rect x="20.0" y="17" width="2" height="1.5" fill="#2E4A6B" /><rect x="23.5" y="17" width="2" height="1.5" fill="#2E4A6B" /><rect x="27.0" y="17" width="2" height="1.5" fill="#2E4A6B" /><rect x="30.5" y="17" width="2" height="1.5" fill="#2E4A6B" /><path d="M1 20 H39 L35 28 H5 Z" fill="#3F6E68" /><line x1="4.5" y1="23" x2="36.5" y2="23" stroke="#F1E6CC" strokeWidth="1.2" strokeLinecap="round" /></Part></>
  ),
  kayak: (
    <><path d="M2 21.5 Q20 17.5 38 21.5 Q20 29.5 2 21.5 Z" fill="#D9A441" /><ellipse cx="20" cy="21" rx="4.5" ry="1.3" fill="#1F2A2A" /><line x1="8" y1="21.5" x2="13" y2="21.5" stroke="#B5543B" strokeWidth="1" strokeLinecap="round" /><line x1="27" y1="21.5" x2="32" y2="21.5" stroke="#B5543B" strokeWidth="1" strokeLinecap="round" /><Part k="kayak-paddle" o={[20, 17]}><line x1="11" y1="9" x2="28" y2="25" stroke="#3E4A47" strokeWidth="1.3" strokeLinecap="round" /><ellipse cx="10.5" cy="8.5" rx="3" ry="1.5" transform="rotate(43 10.5 8.5)" fill="#3F6E68" /><ellipse cx="28.5" cy="25.5" rx="3" ry="1.5" transform="rotate(43 28.5 25.5)" fill="#3F6E68" /></Part></>
  ),
};

const LOOKS: Record<BoatLook, CSSProperties> = {
  color: {},
  locked: { filter: 'grayscale(1)', opacity: 0.3 },        // not earned yet
  sea: { filter: 'invert(1) hue-rotate(180deg)' },         // Open Sea, year 1: inverse colors, unless the boat has
  year2: { filter: 'invert(1) hue-rotate(180deg)' },       // its own Open Sea colors (art/seaPaint.ts); older saves: same as 'sea'
  year3: { filter: 'grayscale(1) contrast(1.15)' },        // older saves only
  gold: {},                                                 // drawn through a gold filter (see Treasure below)
  jewel: {},                                                // drawn through a gem filter (see Treasure below)
  night: {},                                                // the dark ghost ship (its own drawing)
};

// ---------- Year-2 treasure looks: gold (Bay) and jewel tones (Open Sea) ----------
// Both are "gradient maps": the boat's own light and shade, recolored along one metal or gem,
// so every boat keeps its details. Colors run dark → light.
const GOLD = ['#5A3A05', '#A8740E', '#E2AE2A', '#FFD966', '#FFF4C2'];
// Boats that are already gold or brown would look too much like themselves in gold,
// so their gold runs the other way (light parts dark, dark parts light).
const GOLD_FLIPPED = new Set<string>(['galleon', 'kayak', 'raft', 'outrigger', 'canoe']);
const GEMS: Record<string, string[]> = {
  ruby: ['#2A0410', '#7A0C2E', '#C2185B', '#F06292', '#FFE0EC'],
  sapphire: ['#030F2E', '#0B3A8C', '#1E63D6', '#6FA8FF', '#E6F0FF'],
  emerald: ['#02261A', '#0B6B45', '#12A36A', '#5FE0A8', '#E3FFF2'],
  amethyst: ['#1A0730', '#4B1A87', '#7E3FD1', '#B98CF5', '#F3EAFF'],
  topaz: ['#2E1302', '#8A3B06', '#E0700F', '#FFB45C', '#FFF0DC'],
  aquamarine: ['#022427', '#0A6B70', '#13A8AE', '#6FE3E6', '#E2FEFF'],
};
// Each boat's own gem, set in harbor order so neighbors differ.
export const GEM_OF: Record<string, string> = {
  paper: 'sapphire', kayak: 'emerald', rowboat: 'ruby', canoe: 'amethyst', raft: 'topaz', gondola: 'aquamarine',
  outrigger: 'ruby', houseboat: 'sapphire', catamaran: 'amethyst', ferry: 'emerald', lightship: 'ruby', paddle: 'topaz',
  cargo: 'aquamarine', longship: 'sapphire', pirate: 'amethyst', icebreaker: 'aquamarine', submarine: 'emerald',
  tallship: 'ruby', liner: 'topaz', galleon: 'sapphire',
};
export const GEM_NAME: Record<string, string> = { ruby: 'Ruby', sapphire: 'Sapphire', emerald: 'Emerald', amethyst: 'Amethyst', topaz: 'Topaz', aquamarine: 'Aquamarine' };
let treasureCount = 0;
function Treasure({ kind, look }: { kind: BoatKind; look: 'gold' | 'jewel' }) {
  const id = useRef(`treasure-${++treasureCount}`).current;
  let ramp = look === 'gold' ? GOLD : GEMS[GEM_OF[kind] ?? 'sapphire'];
  if (look === 'gold' && GOLD_FLIPPED.has(kind)) ramp = [...ramp].reverse();
  const channel = (i: number) => ramp.map((h) => (parseInt(h.slice(1 + i * 2, 3 + i * 2), 16) / 255).toFixed(3)).join(' ');
  return (
    <>
      <defs>
        <filter id={id} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0.33 0.5 0.17 0 0  0.33 0.5 0.17 0 0  0.33 0.5 0.17 0 0  0 0 0 1 0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues={channel(0)} />
            <feFuncG type="table" tableValues={channel(1)} />
            <feFuncB type="table" tableValues={channel(2)} />
          </feComponentTransfer>
        </filter>
      </defs>
      <g filter={`url(#${id})`}>{DRAWINGS[kind]}</g>
    </>
  );
}

// The ghost ship, after an Open Sea loss: same shape, dark sails and hull, white eyes.
const GHOST_NIGHT: ReactElement = (
  <><Part k="haunt" o={[20, 28]}><line x1="15.5" y1="5" x2="15.5" y2="19" stroke="#22302E" strokeWidth="1" strokeLinecap="round" /><line x1="27" y1="7" x2="27" y2="19" stroke="#22302E" strokeWidth="1" strokeLinecap="round" /><path d="M10.5 3.5 L13 7 H18 L20.5 3.5 V15 Q19.25 17.5 18 15 Q16.75 12.5 15.5 15 Q14.25 17.5 13 15 Q11.75 12.5 10.5 15 Z" fill="#22302E" stroke="#22302E" strokeWidth="0.6" strokeLinejoin="round" /><ellipse cx="13.6" cy="10.4" rx="0.9" ry="1.3" fill="#B8FFE0" /><ellipse cx="17.4" cy="10.4" rx="0.9" ry="1.3" fill="#B8FFE0" /><path d="M23 6.5 L25 9.2 H29 L31 6.5 V14.5 Q30 16.5 29 14.5 Q28 12.5 27 14.5 Q26 16.5 25 14.5 Q24 12.5 23 14.5 Z" fill="#22302E" stroke="#22302E" strokeWidth="0.6" strokeLinejoin="round" /><ellipse cx="25.7" cy="11.4" rx="0.7" ry="1" fill="#B8FFE0" /><ellipse cx="28.3" cy="11.4" rx="0.7" ry="1" fill="#B8FFE0" /><path d="M3 19 H37 L33 28 H7 Z" fill="#3E4A47" /><line x1="8" y1="23" x2="33" y2="23" stroke="#9FD8C4" strokeWidth="1" strokeLinecap="round" strokeDasharray="3 2" /></Part></>
);

// Each ghost ship gets its own glow filter id (two SVGs sharing one id can break in some browsers).
let ghostCount = 0;

export function Boat({ kind, look = 'color', size = 1, label }:
  { kind: BoatKind; look?: BoatLook; size?: number; label?: string }) {
  return (
    <svg
      viewBox="0 0 40 32"
      width={40 * size}
      height={32 * size}
      style={ownSeaColors(kind, look) ? undefined : LOOKS[look]}
      data-boat={look}
      data-kind={kind}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {kind === 'ghost' && look !== 'locked' ? <GhostGlow night={look === 'night'} />
        : look === 'gold' || look === 'jewel' ? <Treasure kind={kind} look={look} />
        : drawingFor(kind, look)}
    </svg>
  );
}

// ---------- Each boat's own Open Sea colors (and the silver Bay galleon) ----------
const isSea = (look: BoatLook) => look === 'sea' || look === 'year2';
function ownSeaColors(kind: BoatKind, look: BoatLook): boolean {
  return isSea(look) && (kind === 'paper' || SEA_PAINT[kind] !== undefined);
}
const HELPERS = new Set<unknown>([Puffs, Lobster]);
function drawingFor(kind: BoatKind, look: BoatLook): ReactNode {
  if (isSea(look) && kind === 'paper') return <PaperSea />;
  const sea = isSea(look) ? SEA_PAINT[kind] : undefined;
  if (sea) return recolor(DRAWINGS[kind], sea, invertedColor, HELPERS);
  const bay = look === 'color' ? BAY_PAINT[kind] : undefined;
  if (bay) return recolor(DRAWINGS[kind], bay, (hex) => hex, HELPERS);
  return DRAWINGS[kind];
}

// The paper boat on the Open Sea: folded from patterned paper, a blue diamond lattice over a peach sail and a
// lavender hull, with the Bay boat's edges.
function PaperSea() {
  const id = `paper-lattice-${useId().replace(/:/g, '')}`;
  const { sail, hull, lattice, edge } = PAPER_SEA;
  const piece = (d: string, color: string) => (
    <>
      <path d={d} fill={color} />
      <path d={d} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke={edge} strokeWidth="0.8" strokeLinejoin="round" />
    </>
  );
  return (
    <>
      <defs>
        <pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 0 L5 5 M5 0 L0 5" stroke={lattice} strokeWidth="0.35" />
          <circle cx="2.5" cy="0" r="0.5" fill={lattice} />
          <circle cx="2.5" cy="5" r="0.5" fill={lattice} />
        </pattern>
      </defs>
      <Part k="bob" o={[20, 28]}>
        {piece('M20 5 L28 20 H12 Z', sail)}
        <line x1="20" y1="5" x2="20" y2="20" stroke={edge} strokeWidth="0.8" strokeLinecap="round" />
        {piece('M4 20 H36 L30 28 H10 Z', hull)}
      </Part>
    </>
  );
}

// The ghost ship with its slow green glow: a blurred copy underneath that breathes in and out
// (only its opacity moves, so it stays smooth on phones), and the ship drawn crisp on top.
function GhostGlow({ night }: { night: boolean }) {
  const id = useRef(`ghost-glow-${++ghostCount}`).current;
  const drawing = night ? GHOST_NIGHT : DRAWINGS.ghost;
  return (
    <>
      <defs>
        <filter id={id} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation={night ? 1.4 : 1.6} floodColor={night ? '#7FE0C0' : '#5FD3AE'} floodOpacity={night ? 0.9 : 1} />
        </filter>
      </defs>
      <g className="ghost-glow" filter={`url(#${id})`}>{drawing}</g>
      <g className={night ? undefined : 'ghost-light'}>{drawing}</g>
    </>
  );
}
