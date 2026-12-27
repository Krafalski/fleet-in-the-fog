// Fleet in the Fog: each boat's own colors for the Open Sea.
// The Open Sea look used to be the Bay drawing through a CSS filter (invert, then turn the hues halfway round).
// That turned white and cream parts nearly black, so the boats below now carry their own Open Sea colors.
// Every color a boat's map doesn't name keeps the old inverted color, worked out by invertedColor, so the parts
// that already looked right stay the same. Boats with no map here keep the filter. The paper boat has its own
// Open Sea drawing in Boat.tsx (lattice paper), and the galleon also has a Bay map: rose gold, so yellow gold is the Open Sea's.
// Mockups: docs/mockups/boats-open-sea.html, paddle-steamer-hull.png, paddle-steamer-cabin.png.

// A color, or extra SVG props for that part (the paddle steamer's hull gets an edge as well as its color).
export type PaintValue = string | { fill?: string; stroke?: string; strokeWidth?: number; strokeLinejoin?: 'round' };
// Keys: '#RRGGBB' recolors every part in that color; 'tag#RRGGBB' only parts drawn with that SVG tag
// ('path#2E4A6B' is a hull, 'rect#2E4A6B' a row of windows).
export type PaintMap = Record<string, PaintValue>;

// The puffs from a boat's stacks (drawn by Puffs in Boat.tsx); listed so a map can name them.
export const PUFF = '#A7B2B0';

// What CSS `invert(1) hue-rotate(180deg)` makes of a color, in sRGB, as the browser draws it.
const HUE_HALF_TURN = [[-0.574, 1.43, 0.144], [0.426, 0.43, 0.144], [0.426, 1.43, -0.856]];
const toHex = (n: number) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0');
export function invertedColor(hex: string): string {
  const flipped = [1, 3, 5].map((i) => 255 - parseInt(hex.slice(i, i + 2), 16));
  return '#' + HUE_HALF_TURN.map(([r, g, b]) => toHex(r * flipped[0] + g * flipped[1] + b * flipped[2])).join('').toUpperCase();
}

const EDGE = '#3E4A47';           // the fleet's dark outline
const NAVY = '#2E4A6B';
const LAVENDER = '#E1D8F0';
const PEACH = '#F6DCC6';
const BLUSH = '#F3D3D1';
const BUTTER = '#F6EBB8';
const ICE = '#D9EEF2';
const PLUM = '#5B3F78';
const INDIGO = '#4A4F8C';
const ROSE = '#A04E6A';
const DEEP_TEAL = '#2F6F73';
const CORAL = '#E08A6E';

export const SEA_PAINT: Partial<Record<string, PaintMap>> = {
  raft: { '#F1E6CC': BUTTER },
  houseboat: { '#E8D9B0': BLUSH, '#3F6E68': DEEP_TEAL, 'path#2E4A6B': PLUM },
  catamaran: { '#F1E6CC': PEACH, '#2E4A6B': LAVENDER, 'path#3F6E68': INDIGO, '#9DBDB6': '#B9A5D6' },
  ferry: { '#F1E6CC': LAVENDER, 'rect#2E4A6B': PLUM, '#D9A441': CORAL, 'path#3F6E68': ROSE },
  lightship: { '#FFE08A': '#CFE9FB', 'circle#D9A441': '#8EC9F2' },
  // Pale blue hull with an edge so it shows on the day water; cabin and wheel spokes in the puffs' gray.
  paddle: {
    'path#2E4A6B': { fill: invertedColor(NAVY), stroke: EDGE, strokeWidth: 0.8, strokeLinejoin: 'round' },
    '#F1E6CC': invertedColor(PUFF),
  },
  icebreaker: { '#F1E6CC': ICE, 'rect#2E4A6B': PLUM, 'path#2E4A6B': INDIGO, '#FBF8EF': '#FBF8EF', '#D9A441': CORAL },
  submarine: { '#3F6E68': '#F2C94C', '#F1E6CC': NAVY, '#9DBDB6': '#C99A2E', '#3E4A47': EDGE },
  tallship: { '#FBF8EF': BLUSH, '#3E4A47': EDGE, 'path#3E4A47': PLUM, '#F1E6CC': BUTTER },
  // The cargo ship's deckhand lobster turns blue on the Open Sea, like the blue lobster sighting; its splash stays white.
  cargo: { '#C8382A': '#3A78C2', '#8E2318': '#1F4C86', '#FFFFFF': '#FFFFFF', '#7FA8BC': '#7FA8BC' },
  liner: { 'rect#D9A441': CORAL, 'path#2E4A6B': DEEP_TEAL },
  galleon: { '#D9A441': '#EDBB3E', '#8A5A3C': '#A8740E', '#FBF8EF': '#FFF1C4', '#B5543B': '#C8382A', '#3E4A47': EDGE },
};

// The Bay's own changes: the galleon is rose gold there, so the yellow gold is the Open Sea's.
export const BAY_PAINT: Partial<Record<string, PaintMap>> = {
  galleon: { '#D9A441': '#E6B9A6', '#8A5A3C': '#A8705E' },
};

// The paper boat on the Open Sea: peach sail and lavender hull, both with the blue diamond lattice.
export const PAPER_SEA = { sail: PEACH, hull: LAVENDER, lattice: '#7FA6C8', edge: EDGE };

// What a map makes of one part's color. `fallback` is what unnamed colors become.
export function paintFor(map: PaintMap, tag: string, hex: string, fallback: (hex: string) => string): PaintValue {
  const key = hex.toUpperCase();
  return map[tag + key] ?? map[key] ?? fallback(key);
}
