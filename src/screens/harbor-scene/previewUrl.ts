// The ?harbor= preview page: any harbor scene, by name, without playing a game. Works on any address (the live
// site too, for checking on a phone or iPad): it only draws a picture and never saves anything.
//
//   ?harbor=whale,crab,canoe&look=storm
//
// The list names who is in the scene. Every name is unique, so the page knows what each one is:
//   an animal      whale, beluga, manta-ray, shark, octopus, sea-turtle, seal, seahorse (one at a time: a win brings one)
//   a moment award albatross, nautilus, crab, hermit-crab, barnacle, starfish, sand-dollar, red-lobster,
//                  blue-lobster, walrus, pink-walrus (the same names as ?add-rare=)
//   a boat         paper, kayak, rowboat ... galleon: it goes to the pier
//   ghost          a loss: the ghost ship's harbor
//   dolphin        streak dolphins (how many: &dolphins=2), or rescue-dolphin (a streak repair today)
// Options:
//   &boat=canoe        the boat at the pier (canoe:gold for another look: color, sea, gold, jewel)
//   &next=raft         the gray boat waiting in the fog (default: the one after the pier boat)
//   &sail-in           the pier boat sails in, as on the day it's won
//   &count=3           how many times the animal has been sighted: that many come, up to its most (default 1)
//   &log=3             Harbor log wins so far: that many pale starfish (or sand dollars, &game=sea) on the sand;
//                      starfish / sand-dollar in the list: the day it comes (all five swim); &shore=resident: after
//   &game=sea          the Open Sea's harbor (default: the Bay)
//   &fleet=5           how many ships on the horizon, or which: &fleet=YPRGB (Y fisher, P junk, R mailboat,
//                      G schooner, B tug, C yacht). Default: 4 in the Bay, 5 in the Open Sea
//   &look=storm        light, dusk or storm (default: the player's own)
//   &frame=wide        just one frame (default: both, tall and wide)
//
// Example: ?harbor=seahorse,albatross,gondola&look=storm
import { BADGES, STEPS, trackSteps, stepKey } from '../../rules/badges';
import { CREATURE_LADDER } from '../../rules/creatures';
import { KIND_FOR, RARE_NAMES } from '../../dev/sightingNames';
import { HARBOR_AWARDS, shoreFor, type Dolphins, type HarborBoat, type HarborCast } from '../../rules/harbor';
import type { Frame } from './layout';
import type { CreatureKind, Ship, Track } from '../../model/ids';
import type { Step } from '../../model/fleet';
import type { SightingKind } from '../../model/player';

export type PreviewLook = 'light' | 'dusk' | 'storm';
export type Preview = {
  cast: HarborCast;
  look: PreviewLook | null; // null: leave the player's own look
  frames: Frame[];
  notes: string[];          // names the page didn't know, and anything it left out
};

// The animals a win can bring, by the names people type (the ladder's own kinds work too: manta, turtle).
const ANIMALS: Record<string, CreatureKind> = {
  ...Object.fromEntries(CREATURE_LADDER.map((c) => [c.kind, c.kind])),
  'manta-ray': 'manta', 'sea-turtle': 'turtle',
};
const LETTERS = 'YPRGBC'; // ship numbers by color letter, as in ?answer=
const BOAT_KINDS = new Set(BADGES.filter((b) => b.days !== null).map((b) => b.kind));

// 'canoe' or 'canoe:gold' -> that look of the boat (default: this game's year-1 look).
function boatStep(text: string, track: Track): Step | null {
  const [kind, look] = text.split(':');
  return STEPS.find((st) => st.kind === kind && (look ? st.look === look : st.track === track && st.year === 1)) ?? null;
}
const asBoat = (st: Step | null): HarborBoat | null => (st ? { kind: st.kind, look: st.look } : null);

export function readPreview(search: string): Preview | null {
  const q = new URLSearchParams(search);
  if (!q.has('harbor')) return null;
  const notes: string[] = [];
  const track: Track = q.get('game') === 'sea' ? 'sea' : 'bay';
  const names = (q.get('harbor') ?? '').split(/[,\s]+/).filter(Boolean);

  let animal: CreatureKind | null = null;
  const awards = new Set<SightingKind>();
  let pierText: string | null = q.get('boat');
  let ghost = false;
  let dolphins: Dolphins | null = null;
  for (const name of names) {
    if (name === 'ghost') ghost = true;
    else if (name === 'dolphin') dolphins = { kind: 'dolphin', count: Math.min(3, Math.max(1, Number(q.get('dolphins')) || 1)) };
    else if (name === 'rescue-dolphin') dolphins = { kind: 'medic', count: 1 };
    else if (ANIMALS[name]) {
      if (animal) notes.push(`${name}: one animal at a time (a win brings one), so ${animal} stays`);
      else animal = ANIMALS[name];
    } else if ((RARE_NAMES as readonly string[]).includes(name)) awards.add(KIND_FOR[name as keyof typeof KIND_FOR]);
    else if (BOAT_KINDS.has(name.split(':')[0])) pierText ??= name;
    else notes.push(`${name}: not a name the harbor knows`);
  }
  const awardList = HARBOR_AWARDS.filter((k) => awards.has(k));

  let cast: HarborCast;
  if (ghost) {
    cast = { kind: 'loss', ghost: { kind: 'ghost', look: track === 'sea' ? 'night' : 'color' }, awards: awardList };
  } else {
    const pierStep = pierText ? boatStep(pierText, track) : null;
    if (pierText && !pierStep) notes.push(`${pierText}: not a boat look the harbor knows`);
    const steps = pierStep ? trackSteps(pierStep.track) : [];
    const after = pierStep ? steps[steps.findIndex((st) => stepKey(st) === stepKey(pierStep)) + 1] ?? null : null;
    const nextText = q.get('next');
    const nextStep = nextText ? boatStep(nextText, track) : after;
    if (nextText && !nextStep) notes.push(`${nextText}: not a boat look the harbor knows`);
    cast = {
      kind: 'win', fleet: readFleet(q.get('fleet'), track), animal, sighted: Math.max(1, Math.floor(Number(q.get('count')) || 1)), awards: awardList,
      pier: asBoat(pierStep), arriving: q.has('sail-in') && !!pierStep, next: asBoat(nextStep), dolphins,
      shore: readShore(q, track, awardList),
    };
  }

  const lookText = q.get('look');
  const look = lookText === 'light' || lookText === 'dusk' || lookText === 'storm' ? lookText : null;
  if (lookText && !look) notes.push(`look=${lookText}: light, dusk or storm`);
  const frameText = q.get('frame');
  const frames: Frame[] = frameText === 'wide' || frameText === 'tall' ? [frameText] : ['tall', 'wide'];
  return { cast, look, frames, notes };
}

// &fleet=5 or &fleet=YPRGB -> ship numbers. Default: 4 in the Bay, 5 in the Open Sea.
function readFleet(text: string | null, track: Track): Ship[] {
  const count = Number(text);
  if (text && /^[A-Za-z]+$/.test(text)) {
    const ships = [...text.toUpperCase()].map((l) => LETTERS.indexOf(l)).filter((n) => n >= 0);
    if (ships.length) return ships;
  }
  const n = Number.isInteger(count) && count >= 1 && count <= 6 ? count : track === 'sea' ? 5 : 4;
  return [...LETTERS.slice(0, n)].map((l) => LETTERS.indexOf(l));
}

// The starfish / sand dollar: named in the list = the day it comes; &shore=resident = after; &log=N = shadows.
function readShore(q: URLSearchParams, track: Track, awards: SightingKind[]) {
  const kind = track === 'sea' ? 'sanddollar' : 'starfish';
  const game = 'preview';
  const sightings = awards.includes(kind) ? { [kind]: [{ game, on: '' }] }
    : q.get('shore') === 'resident' ? { [kind]: [{ game: 'before', on: '' }] } : {};
  return shoreFor({ mode: track === 'sea' ? 'hard' : 'easy', game, sightings, logWins: Number(q.get('log')) || 0 });
}
