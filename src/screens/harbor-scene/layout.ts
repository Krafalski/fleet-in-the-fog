// Where everything in the harbor goes: the layout table. Numbers only, in each frame's own design space
// (the drawing's viewBox), so a tweak is one number in one row. See docs/HARBOR-PLAN.md.
//
// Two frames: 'tall' for phones and iPads held upright, 'wide' for iPads on their side and desktops.
// The scene picks one from its own shape (useFrame.ts), so turning an iPad just works.

import type { CreatureKind } from '../../model/ids';
import type { SightingKind } from '../../model/player';

export type Frame = 'wide' | 'tall';

// The stage: the parts of the backdrop every scene shares.
export type Stage = {
  w: number; h: number;     // the design space
  horizon: number;          // where the far water starts: today's fleet sits on it
  near: number;             // the near waterline: the pier, the seal's rock, the pier boat
  sand: number;             // where the sandy bottom starts
  sun: { x: number; y: number; r: number };       // the sun by day, the moon at dusk and in a storm
  // x: the middle of the tower; base: where it stands. beam: how far right the light reaches (a storm), and how
  // wide it has spread by then.
  lighthouse: { x: number; base: number; scale: number; beam: { to: number; spread: number } };
  cliff: { right: number; top: number };          // the land the lighthouse stands on, from the left edge
  rock: { left: number; right: number; top: number }; // the seal's rock, in front of the cliff, in the water
  // The stone steps from the pier to the lighthouse (the drawing): one flight climbs left from the
  // pier's end along the rock, then a second climbs back from its top up to the lighthouse door, staggered all the
  // way. Each flight runs from its bottom step to its top one. The seal sits in front.
  steps: { flights: { from: [number, number]; to: [number, number]; n: number }[]; door: { x: number; y: number } };
  pier: { x: number; w: number; posts: number[]; ladder: number }; // the deck, along the near waterline, against
  // the cliff; ladder: where the little ladder goes down into the water, beside the boat
};

export const STAGES: Record<Frame, Stage> = {
  wide: {
    w: 780, h: 520,
    horizon: 288, near: 304, sand: 468,
    sun: { x: 592, y: 72, r: 32 },
    lighthouse: { x: 68, base: 246, scale: 1, beam: { to: 620, spread: 70 } },
    cliff: { right: 178, top: 242 },
    rock: { left: 30, right: 214, top: 262 },
    steps: {
      flights: [{ from: [168, 299], to: [44, 271], n: 9 }, { from: [58, 264], to: [96, 247], n: 4 }],
      door: { x: 82, y: 246 },
    },
    pier: { x: 160, w: 210, posts: [196, 256, 316, 362], ladder: 178 },
  },
  tall: {
    w: 390, h: 844,
    horizon: 318, near: 400, sand: 742,
    sun: { x: 277, y: 155, r: 27 },
    lighthouse: { x: 1, base: 300, scale: 1.4, beam: { to: 400, spread: 48 } },  // half off the left edge, to give the rest more room
    cliff: { right: 116, top: 288 },  // its grass well above the far water, as in the wide frame
    rock: { left: -10, right: 138, top: 362 },
    steps: {
      // The first flight runs off the left edge.
      flights: [{ from: [100, 396], to: [-4, 372], n: 8 }, { from: [10, 364], to: [18, 306], n: 7 }],
      door: { x: 14, y: 300 },
    },
    pier: { x: 96, w: 150, posts: [124, 176, 236], ladder: 102 },
  },
};

// ---------- the boats ----------
// The next boat's buoy (art/Buoy.tsx): its top-left corner and size. Nearer than the boat, in the water in front of
// it, so its number reads.
export const BUOY: Record<Frame, { x: number; y: number; size: number }> = {
  wide: { x: 714, y: 296, size: 1.15 },
  tall: { x: 334, y: 334, size: 1 },
};

// A boat's spot: x is its left edge; y is the water it sits in; size scales the 40 × 32 drawing.
export type BoatSpot = { x: number; y: number; size: number };
// Where a boat drawing meets the water, in its own 40 × 32 units: the hulls run from 22 to 28, so 26 sits each one
// a little way into the water.
export const BOAT_WATERLINE = 26;

// On a whale day, where the whale shoves a boat: across (dx, + is right), up or down (dy) and a tilt (r, degrees).
export type WhalePush = { dx: number; dy: number; r: number };

export type BoatPlaces = {
  pier: BoatSpot;     // the newest boat, at the pier
  next: BoatSpot;     // the next boat, small and gray, out in the fog past the fleet
  fleet: BoatSpot[];  // today's ships, left to right, facing the harbor; a fleet of n takes the first n spots
  // The whale's shoves: the fleet splits (the first two left, the rest right), your boat bobs aside.
  whale: { fleet: WhalePush[]; pier: WhalePush };
  // A loss: the ghost ship haunting the harbor. It sits at `spot` and wanders: in from `right` (how far off to the
  // right), over to `left` (how far left of its spot it turns up), and `up` (how high it hovers above the water).
  ghost: { spot: BoatSpot; right: number; left: number; up: number };
};

export const BOATS: Record<Frame, BoatPlaces> = {
  wide: {
    pier: { x: 212, y: 320, size: 3.25 },
    next: { x: 724, y: 287, size: 0.85 }, // sits a little higher than the fleet: its hull on the water, not in it
    fleet: [430, 480, 530, 580, 630, 680].map((x) => ({ x, y: 291, size: 1.05 })),
    whale: {
      fleet: [{ dx: -280, dy: 2, r: -14 }, { dx: -250, dy: 4, r: -10 }, { dx: 130, dy: 2, r: 16 }, { dx: 110, dy: 4, r: 12 }, { dx: 80, dy: 2, r: 10 }, { dx: 60, dy: 2, r: 8 }],
      pier: { dx: -24, dy: 4, r: -7 },
    },
    ghost: { spot: { x: 330, y: 318, size: 2.8 }, right: 520, left: -170, up: 60 },
  },
  tall: {
    pier: { x: 112, y: 416, size: 3 },
    next: { x: 352, y: 318, size: 0.6 },
    // Staggered on the far water: back, front, back, front ... (further ones higher and smaller).
    fleet: [
      { x: 180, y: 323, size: 0.78 }, { x: 212, y: 343, size: 0.95 }, { x: 248, y: 323, size: 0.78 },
      { x: 282, y: 343, size: 0.95 }, { x: 316, y: 323, size: 0.78 }, { x: 330, y: 360, size: 0.95 },
    ],
    whale: {
      fleet: [{ dx: -130, dy: 4, r: -14 }, { dx: -150, dy: 6, r: -10 }, { dx: 70, dy: 2, r: 16 }, { dx: 50, dy: 6, r: 12 }, { dx: 40, dy: 2, r: 10 }, { dx: 30, dy: 2, r: 8 }],
      // Your boat is pushed clear of the whale, a little way off the left edge if need be.
      pier: { dx: -130, dy: 6, r: -9 },
    },
    ghost: { spot: { x: 140, y: 414, size: 2.3 }, right: 300, left: -90, up: 70 },
  },
};

// ---------- the animals ----------
// Where today's animal goes. An animal is a group of one or more (a school): the group sits at `at` (the top left
// of its first member), and, if it swims, the whole group swims across from `from` to `to` (how far left or right
// of where it sits) in `seconds`, starting `start` of the way through (so it's already in view when the harbor
// opens). Each member is placed from the group's corner (dx, dy), at its own size; `shade` picks its colors where
// the drawing has more than one set (the Open Sea's seahorses: art/Creature.tsx), so a school isn't all
// one color.
export type Member = { dx: number; dy: number; size: number; shade?: number };
export type AnimalPlace = {
  at: { x: number; y: number };
  // start: how far along its path (0 to 1) it is when the scene opens; below 0, it swims in that late.
  swim?: { from: number; to: number; seconds: number; start: number };
  members: Member[];
  ball?: number; // the seal's ball: how much bigger than in the drawing (it flies between his nose and the lamp)
  // How far up to the surface: the top of the darker, near water (the lighter water is further out, so he stays
  // in front of it). The turtle swims up to nibble at it once a crossing, out in the open water past the pier.
  surface?: number;
  rings?: boolean; // the beluga blows bubble rings from its mouth that float up to the surface
  facing?: 'left'; // the drawing is mirrored: swims right to left (the dolphins, with the ships), or drawn facing left (the hermit crab)
  deep?: number;    // the whale: how far below the surface it rises from
  ifSeal?: { x: number; y: number }; // where it goes instead when the seal is on the rock (the crab: onto the pier)
  drop?: { x: number; y: number }; // the rescue dolphin leaves its life ring here, on your boat (about its middle,
                                   // where the near and far water meet), on its first pass, and swims on in its
                                   // nurse's hat
};

// More than one of an animal: the more times it's been sighted, the more come, one per member, up to all of them
// (docs/HARBOR-PLAN.md). The members are the spots, in the order they arrive.
// A school: each member takes the next shade (pink seahorses in the Bay; in the Open Sea, a color each).
const school = (n: number, gap: number, rise: number, size: number): Member[] =>
  Array.from({ length: n }, (_, i) => ({ dx: i * gap, dy: (i % 2) * rise, size, shade: i }));

export const ANIMALS: Record<Frame, Partial<Record<CreatureKind, AnimalPlace>>> = {
  wide: {
    // A little school of seahorses drifting along above the sand, pink, yellow, purple, blue and green.
    // The seal on his rock at the lighthouse's foot, bopping his ball up to the lamp and back.
    seal: { at: { x: 74, y: 212 }, members: [{ dx: 0, dy: 0, size: 2.4 }], ball: 1.9 },
    // The whale (a win in one guess): far too big for the harbor. It rises in the middle and stays up (deep: how far
    // below it starts; the rest of the show: BOATS whale and the whale section of styles/animations.css).
    whale: { at: { x: 270, y: 186 }, members: [{ dx: 0, dy: 0, size: 7.2 }], deep: 330 },
    // The sea turtle gliding slowly across the middle of the harbor; out by the fleet it swims up to nibble the surface.
    turtle: { at: { x: 0, y: 346 }, swim: { from: -110, to: 790, seconds: 64, start: 0.25 }, members: [{ dx: 0, dy: 0, size: 2.4 }], surface: 46 },
    // The octopus pushing its way along the sand.
    octopus: { at: { x: 0, y: 400 }, swim: { from: -110, to: 790, seconds: 70, start: 0.55 }, members: [{ dx: 0, dy: 0, size: 2.6 }] },
    // The shark cruising quickly through the middle of the harbor.
    shark: { at: { x: 0, y: 356 }, swim: { from: -140, to: 800, seconds: 21, start: 0.4 }, members: [{ dx: 0, dy: 0, size: 3 }] },
    // The manta ray gliding in slow waves through the upper water.
    manta: { at: { x: 0, y: 330 }, swim: { from: -150, to: 800, seconds: 48, start: 0.5 }, members: [{ dx: 0, dy: 0, size: 3.4 }] },
    // The beluga (a win in 2): swims along under the surface blowing bubble rings, and once a crossing, out past the
    // pier, leaps clear of the water.
    beluga: { at: { x: 0, y: 330 }, swim: { from: -140, to: 800, seconds: 44, start: 0.35 }, members: [{ dx: 0, dy: 0, size: 3.4 }], surface: 64, rings: true },
    // Dolphins, the other way: right to left with the ships, leaping along just under the surface. Up to three
    // (streak dolphins); the rescue dolphin ('medic') comes alone.
    dolphin: { at: { x: 0, y: 300 }, swim: { from: 800, to: -320, seconds: 30, start: 0.4 }, facing: 'left',
      members: [{ dx: 0, dy: 0, size: 2.4 }, { dx: 92, dy: 18, size: 2.2 }, { dx: 180, dy: 4, size: 2.3 }] },
    medic: { at: { x: 0, y: 300 }, swim: { from: 800, to: -140, seconds: 13, start: 0 }, facing: 'left', members: [{ dx: 0, dy: 0, size: 2.4 }],
      drop: { x: 282, y: 314 } },
    // The second wave of animals, each at its own depth and speed. The squid is drawn pointing left: mirrored ('facing'), it
    // goes pointed end first, the way it jets.
    babyturtle: { at: { x: 0, y: 330 }, swim: { from: -100, to: 790, seconds: 52, start: 0.3 }, members: [{ dx: 0, dy: 0, size: 2.2 }], surface: 30 },
    dumbo: { at: { x: 0, y: 372 }, swim: { from: -110, to: 790, seconds: 60, start: 0.45 }, members: [{ dx: 0, dy: 0, size: 2.4 }] },
    narwhal: { at: { x: 0, y: 318 }, swim: { from: -140, to: 800, seconds: 38, start: 0.4 }, members: [{ dx: 0, dy: 0, size: 3 }] },
    sailfish: { at: { x: 0, y: 322 }, swim: { from: -140, to: 800, seconds: 17, start: 0.5 }, members: [{ dx: 0, dy: 0, size: 3 }] },
    squid: { at: { x: 0, y: 352 }, swim: { from: -120, to: 800, seconds: 40, start: 0.45 }, facing: 'left', members: [{ dx: 0, dy: 0, size: 2.6 }] },
    jellyfish: { at: { x: 0, y: 322 }, swim: { from: -110, to: 790, seconds: 74, start: 0.5 }, members: [{ dx: 0, dy: 0, size: 2.4 }] },
    anglerfish: { at: { x: 0, y: 380 }, swim: { from: -120, to: 790, seconds: 62, start: 0.4 }, members: [{ dx: 0, dy: 0, size: 2.6 }] },
    // The sea dragon a little deeper than the newcomers' lane, so the top of his W glide stays in the dark water.
    seadragon: { at: { x: 0, y: 360 }, swim: { from: -140, to: 800, seconds: 46, start: 0.4 }, members: [{ dx: 0, dy: 0, size: 3 }] },
    seahorse: { at: { x: 0, y: 352 }, swim: { from: -300, to: 790, seconds: 52, start: 0.3 }, members: school(5, 58, 26, 1.45) },
  },
  tall: {
    seal: { at: { x: 22, y: 320 }, members: [{ dx: 0, dy: 0, size: 2.1 }], ball: 1.95 },
    whale: { at: { x: 96, y: 300 }, members: [{ dx: 0, dy: 0, size: 5.2 }], deep: 520 },
    turtle: { at: { x: 0, y: 490 }, swim: { from: -100, to: 400, seconds: 38, start: 0.3 }, members: [{ dx: 0, dy: 0, size: 2.2 }], surface: 92 },
    octopus: { at: { x: 0, y: 676 }, swim: { from: -100, to: 400, seconds: 42, start: 0.55 }, members: [{ dx: 0, dy: 0, size: 2.4 }] },
    shark: { at: { x: 0, y: 540 }, swim: { from: -120, to: 410, seconds: 13, start: 0.45 }, members: [{ dx: 0, dy: 0, size: 2.6 }] },
    manta: { at: { x: 0, y: 470 }, swim: { from: -130, to: 410, seconds: 30, start: 0.5 }, members: [{ dx: 0, dy: 0, size: 3 }] },
    beluga: { at: { x: 0, y: 440 }, swim: { from: -120, to: 410, seconds: 28, start: 0.35 }, members: [{ dx: 0, dy: 0, size: 2.8 }], surface: 80, rings: true },
    dolphin: { at: { x: 0, y: 412 }, swim: { from: 400, to: -260, seconds: 20, start: 0.4 }, facing: 'left',
      members: [{ dx: 0, dy: 0, size: 2 }, { dx: 76, dy: 16, size: 1.85 }, { dx: 148, dy: 4, size: 1.95 }] },
    medic: { at: { x: 0, y: 412 }, swim: { from: 400, to: -100, seconds: 8, start: 0 }, facing: 'left', members: [{ dx: 0, dy: 0, size: 2 }],
      drop: { x: 176, y: 412 } },
    babyturtle: { at: { x: 0, y: 450 }, swim: { from: -90, to: 400, seconds: 32, start: 0.3 }, members: [{ dx: 0, dy: 0, size: 2 }], surface: 30 },
    dumbo: { at: { x: 0, y: 640 }, swim: { from: -100, to: 400, seconds: 38, start: 0.45 }, members: [{ dx: 0, dy: 0, size: 2.2 }] },
    narwhal: { at: { x: 0, y: 446 }, swim: { from: -120, to: 410, seconds: 24, start: 0.4 }, members: [{ dx: 0, dy: 0, size: 2.6 }] },
    sailfish: { at: { x: 0, y: 470 }, swim: { from: -120, to: 410, seconds: 11, start: 0.5 }, members: [{ dx: 0, dy: 0, size: 2.6 }] },
    squid: { at: { x: 0, y: 560 }, swim: { from: -110, to: 410, seconds: 26, start: 0.45 }, facing: 'left', members: [{ dx: 0, dy: 0, size: 2.4 }] },
    jellyfish: { at: { x: 0, y: 450 }, swim: { from: -100, to: 400, seconds: 46, start: 0.5 }, members: [{ dx: 0, dy: 0, size: 2.2 }] },
    anglerfish: { at: { x: 0, y: 650 }, swim: { from: -110, to: 400, seconds: 40, start: 0.4 }, members: [{ dx: 0, dy: 0, size: 2.4 }] },
    seahorse: { at: { x: 0, y: 600 }, swim: { from: -200, to: 400, seconds: 30, start: 0.35 }, members: school(5, 40, 18, 1.4) },
  },
};
// Animals without a place of their own yet (the newest ones): one plain lane through the middle of the water,
// a slow swim across with the shared gentle bob. Give an animal its own line in ANIMALS when it gets its own show.
const NEWCOMER: Record<Frame, AnimalPlace> = {
  wide: { at: { x: 0, y: 340 }, swim: { from: -140, to: 800, seconds: 46, start: 0.4 }, members: [{ dx: 0, dy: 0, size: 3 }] },
  tall: { at: { x: 0, y: 500 }, swim: { from: -120, to: 410, seconds: 30, start: 0.4 }, members: [{ dx: 0, dy: 0, size: 2.6 }] },
};
export const animalPlace = (frame: Frame, kind: CreatureKind): AnimalPlace => ANIMALS[frame][kind] ?? NEWCOMER[frame];

// The share parrot (rules/sightings.ts: SHARE_PARROT): once you copy your result, it flies in and perches on the
// grass by the lighthouse. Where its drawing goes (its corner: its feet land on the grass), and its size.
export const PARROT: Record<Frame, { x: number; y: number; size: number }> = {
  wide: { x: 112, y: 203, size: 1.6 },
  tall: { x: 58, y: 254, size: 1.4 },
};

// The day's visitor (rules/sightings.ts) swims the other way from the day's animal, right to left, and passes it
// above or below: if the animal keeps to the upper water, the visitor goes deep, and the other way round. Each one's
// size and how long a crossing takes; its depth comes from the water (STAGES: near, sand). The seal doesn't swim:
// he takes his rock (ANIMALS.seal).
// dy: a tall drawing sits this much lower, so it stays in the water (the sea dragon fills his frame top to bottom,
// and his glide lifts him a third of his height: at its top he stays under the dark water's line).
const VISITOR_ENTERS = 3.5; // seconds into the win screen the day's visitor swims in
const VISITOR_SWIM: Partial<Record<CreatureKind, { size: number; seconds: number; dy?: number }>> = {
  seadragon: { size: 1.7, seconds: 70, dy: 24 }, sunfish: { size: 2.6, seconds: 64 },
  whaleshark: { size: 3, seconds: 76 }, humpback: { size: 3.2, seconds: 66 }, puffer: { size: 1.7, seconds: 62 }, // tiny until he puffs up (his drawing is small)
};
export function visitorPlace(frame: Frame, kind: CreatureKind, animal: AnimalPlace | null): AnimalPlace | null {
  if (kind === 'seal') return ANIMALS[frame].seal ?? null;
  const swim = VISITOR_SWIM[kind] ?? { size: 2.6, seconds: 60 };
  const { w, near, sand } = STAGES[frame];
  const size = frame === 'tall' ? swim.size * 0.85 : swim.size;
  // Drawings fill about 5 to 28 of their 32 units: keep that inside the water.
  const high = near + 6 * size; // just below the boats at the pier
  const low = sand - 29 * size - 0.15 * (sand - near); // well clear of the sand: about midway down
  const animalMiddle = animal ? animal.at.y + 16 * animal.members[0].size : sand; // no animal: the visitor swims high
  const y = (animalMiddle < (near + sand) / 2 ? low : high) + (swim.dy ?? 0);
  const seconds = frame === 'tall' ? swim.seconds * 0.6 : swim.seconds;
  // The sunfish rises to just under the waves to sunbathe (styles/animations.css): how far up that is.
  const surface = kind === 'sunfish' ? Math.max(0, y - (near - 2 * size)) : undefined;
  // It enters from the right edge a few seconds into the win screen, so the day's sighting has the stage first
  // (a negative start: that many seconds before its swim begins).
  return { at: { x: 0, y }, swim: { from: w + 20, to: -44 * size, seconds, start: -VISITOR_ENTERS / seconds }, facing: 'left', members: [{ dx: 0, dy: 0, size }], surface };
}

// With a visitor, the nautilus trails in behind it: from the right, once the visitor's tail has cleared the edge, at
// its depth (centred on it), so on the first crossing the two never meet, and the day's animal keeps the other half of
// the water.
const NAUTILUS_GAP = 40; // room between the visitor's tail and the nautilus as it comes in
export function nautilusPlace(frame: Frame, visitor: AnimalPlace | null): AnimalPlace | null {
  const place = AWARDS[frame].nautilus;
  if (!place?.swim || !visitor?.swim) return place ?? null;
  const size = place.members[0].size;
  const y = visitor.at.y + 16 * (visitor.members[0].size - size);
  const { seconds } = place.swim;
  const v = visitor.swim;
  const behind = (44 * visitor.members[0].size + NAUTILUS_GAP) / ((v.from - v.to) / v.seconds); // its tail clears, in seconds
  return { ...place, at: { x: 0, y }, facing: 'left',
    swim: { from: STAGES[frame].w + 20, to: -50 * size, seconds, start: -(VISITOR_ENTERS + behind) / seconds } };
}

// ---------- the moment awards ----------
// The rare sightings a game brought (rules/harbor.ts: HARBOR_AWARDS), placed like the animals. Simple moves only.
export const AWARDS: Record<Frame, Partial<Record<SightingKind, AnimalPlace>>> = {
  wide: {
    // The albatross gliding across the sky.
    albatross: { at: { x: 0, y: 64 }, swim: { from: -120, to: 800, seconds: 40, start: 0.55 }, members: [{ dx: 0, dy: 0, size: 2.5 }] },
    // The walruses lounging on the pier, behind your boat (Bay: grey, Open Sea: pink).
    walrus: { at: { x: 186, y: 259 }, members: [{ dx: 0, dy: 0, size: 1.55 }] },
    pinkwalrus: { at: { x: 300, y: 261 }, members: [{ dx: 0, dy: 0, size: 1.45 }] },
    // The barnacle clinging to the last pier post.
    barnacle: { at: { x: 355, y: 310 }, members: [{ dx: 0, dy: 0, size: 0.65 }] },
    // The crab on the seal's rock; when the seal is there, on the pier instead.
    crab: { at: { x: 152, y: 256 }, members: [{ dx: 0, dy: 0, size: 1 }], ifSeal: { x: 172, y: 270 } },
    // The nautilus drifting slowly through mid-water in little pulses (with a visitor: nautilusPlace).
    nautilus: { at: { x: 0, y: 360 }, swim: { from: -80, to: 800, seconds: 80, start: 0.12 }, members: [{ dx: 0, dy: 0, size: 1.75 }] },
    // On the sand: the hermit crab plodding along with its shell; the lobster (red in the Bay, blue in the Open Sea).
    // (His drawing faces left, so he's mirrored to walk face first.)
    hermit: { at: { x: 0, y: 438 }, swim: { from: -70, to: 800, seconds: 110, start: 0.08 }, facing: 'left', members: [{ dx: 0, dy: 0, size: 1.5 }] },
    lobster: { at: { x: 600, y: 444 }, members: [{ dx: 0, dy: 0, size: 1.6 }] },
    bluelobster: { at: { x: 600, y: 444 }, members: [{ dx: 0, dy: 0, size: 1.6 }] },
    // The buttercup urchin (a daily loss: Keep trying and win), sitting on the sand, his hat doing its move.
    buttercupurchin: { at: { x: 530, y: 444 }, members: [{ dx: 0, dy: 0, size: 1.45 }] },
  },
  tall: {
    albatross: { at: { x: 0, y: 160 }, swim: { from: -110, to: 400, seconds: 26, start: 0.55 }, members: [{ dx: 0, dy: 0, size: 2.3 }] },
    walrus: { at: { x: 92, y: 356 }, members: [{ dx: 0, dy: 0, size: 1.35 }] },
    pinkwalrus: { at: { x: 196, y: 358 }, members: [{ dx: 0, dy: 0, size: 1.25 }] },
    barnacle: { at: { x: 229, y: 406 }, members: [{ dx: 0, dy: 0, size: 0.55 }] },
    crab: { at: { x: 40, y: 374 }, members: [{ dx: 0, dy: 0, size: 0.85 }], ifSeal: { x: 98, y: 371 } },
    nautilus: { at: { x: 0, y: 590 }, swim: { from: -70, to: 400, seconds: 50, start: 0.18 }, members: [{ dx: 0, dy: 0, size: 1.6 }] },
    hermit: { at: { x: 0, y: 744 }, swim: { from: -60, to: 400, seconds: 70, start: 0.1 }, facing: 'left', members: [{ dx: 0, dy: 0, size: 1.3 }] },
    lobster: { at: { x: 220, y: 752 }, members: [{ dx: 0, dy: 0, size: 1.4 }] },
    bluelobster: { at: { x: 220, y: 752 }, members: [{ dx: 0, dy: 0, size: 1.4 }] },
    buttercupurchin: { at: { x: 250, y: 738 }, members: [{ dx: 0, dy: 0, size: 1.3 }] },
  },
};

// ---------- the starfish and sand dollar (rules/harbor.ts: shoreFor) ----------
// shadows: the pale ones' spots on the sand (one per Harbor log win so far, up to 4); parade: all five swimming
// across, tumbling, the day it comes; resident: the one that stays on the sand for good.
export type ShorePlaces = { shadows: Member[]; parade: AnimalPlace; resident: AnimalPlace };
const row = (xs: number[], y: number, rise: number, size: number): Member[] => xs.map((x, i) => ({ dx: x, dy: y + (i % 2) * rise, size }));
const line = (n: number, gap: number, rise: number, size: number): Member[] =>
  Array.from({ length: n }, (_, i) => ({ dx: i * gap, dy: (i % 2) * rise, size }));

export const SHORE: Record<Frame, ShorePlaces> = {
  wide: {
    shadows: row([110, 250, 390, 520], 462, 10, 1.1),
    parade: { at: { x: 0, y: 404 }, swim: { from: -330, to: 800, seconds: 36, start: 0.15 }, members: line(5, 62, 14, 1.1) },
    resident: { at: { x: 470, y: 464 }, members: [{ dx: 0, dy: 0, size: 1.15 }] },
  },
  tall: {
    shadows: row([24, 110, 196, 282], 764, 10, 0.95),
    parade: { at: { x: 0, y: 690 }, swim: { from: -270, to: 400, seconds: 24, start: 0.15 }, members: line(5, 50, 12, 0.95) },
    resident: { at: { x: 280, y: 766 }, members: [{ dx: 0, dy: 0, size: 1 }] },
  },
};

// ---------- the year's cup and the biplane (rules/harbor.ts: HarborCup; docs/mockups/year-win-mockup.html) ----------
// rise: where the cup bursts up out of the water on a year-win day (its top-left corner; it sits a little low, in the
// water). rest: where it lies on the sand after that, tipped. plane: the biplane's height, right under the sun, and how
// long one pass takes. albatross: how high the albatross flies on those days, up across the sun, out of its way.
export type YearPlaces = {
  rise: { x: number; y: number; size: number };
  rest: { x: number; y: number; size: number; tilt: number };
  plane: { y: number; size: number; seconds: number };
  albatross: number;
};
export const YEAR: Record<Frame, YearPlaces> = {
  wide: { rise: { x: 584, y: 200, size: 1.25 }, rest: { x: 250, y: 410, size: 0.72, tilt: -8 }, plane: { y: 110, size: 0.95, seconds: 15 }, albatross: 14 },
  tall: { rise: { x: 236, y: 340, size: 1.05 }, rest: { x: 96, y: 688, size: 0.62, tilt: -8 }, plane: { y: 192, size: 0.75, seconds: 11 }, albatross: 96 },
};


// ---------- Training's visitors (docs/TRAINING-PLAN.md) ----------
// The orca takes turns with the day's animal on its own path (no new lane, no new collisions). An
// animal that doesn't swim across (or the whale, with its own big show) lends her the shark's lane instead.
const ORCA_SIZE: Record<Frame, number> = { wide: 3.2, tall: 2.6 };
export const sharesOrcaPath = (frame: Frame, animal: CreatureKind | null): animal is CreatureKind =>
  !!animal && animal !== 'whale' && !!animalPlace(frame, animal).swim;
export function orcaPlace(frame: Frame, animal: CreatureKind | null): AnimalPlace {
  const lane = sharesOrcaPath(frame, animal) ? animalPlace(frame, animal) : ANIMALS[frame].shark!;
  // She faces the way the lane goes, not the way its animal faces (the squid swims tail first).
  const facing = lane.swim && lane.swim.from > lane.swim.to ? 'left' : undefined;
  return { at: lane.at, swim: lane.swim, facing, members: [{ dx: 0, dy: 0, size: ORCA_SIZE[frame] }] };
}
// The diver behind her rock at the foot of the lighthouse cliff, in the near water (where her helmet's middle is).
export const DIVER: Record<Frame, { x: number; y: number; size: number }> = {
  wide: { x: 84, y: 328, size: 0.5 },
  tall: { x: 58, y: 426, size: 0.55 },
};
