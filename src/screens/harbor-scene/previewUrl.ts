// (Every option is also listed on the page itself: PREVIEW_OPTIONS, below.)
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
//   &cycle=boats       step through every boat at the pier (this game's looks), one after another
//   &cycle=animals     step through every animal (and the dolphins), one after another
//   &cycle=visitors    step through every weekday visitor, one after another
//   &visitor=sunfish   the day's visitor, swimming the other way (rules/sightings.ts: VISITORS; day: today's).
//                      Default: none
//   &parrot            the share parrot on the grass by the lighthouse (as after Copy result)
//   &timer=3           seconds on each step of a cycle (default 10)
//   &kitchen-sink      every rare sighting at once (the moment awards, and the starfish or sand dollar parade)
//   &cup &year-win     the year's cup: resting on the sand (tap it), or the day it's won (&cup-day, &year=2)
//
// ?harbor-win with &cycle or &kitchen-sink opens this page too (?harbor-win=&cycle=boats&timer=3).
//
// Example: ?harbor=seahorse,albatross,gondola&look=storm
import { BADGES, STEPS, trackSteps, stepKey } from '../../rules/badges';
import { ALL_SIGHTED, VISITORS, VISITOR_KINDS, ladderOf, visitorFor } from '../../rules/sightings';
import { todayKey } from '../../data/today';
import { KIND_FOR, RARE_NAMES } from '../../dev/sightingNames';
import { HARBOR_AWARDS, shoreFor, type Dolphins, type HarborBoat, type HarborCast, type HarborCup, type OrcaVisit } from '../../rules/harbor';
import type { Frame } from './layout';
import { TREASURE_KINDS, type CreatureKind, type Ship, type Track, type Treasure } from '../../model/ids';
import type { Step } from '../../model/fleet';
import type { SightingKind } from '../../model/player';

export type PreviewLook = 'light' | 'dusk' | 'storm';
export type Cycle = 'boats' | 'animals' | 'visitors';
export type Preview = {
  cast: HarborCast;
  cycle: Cycle | null;      // step through every boat or animal
  timer: number;            // seconds per step
  look: PreviewLook | null; // null: leave the player's own look
  frames: Frame[];
  notes: string[];          // names the page didn't know, and anything it left out
  parrot: boolean;          // &parrot: the share parrot perches by the lighthouse
};

// The animals a win (or a visit) can bring, by the names people type (the kinds themselves work too: manta, turtle).
const ANIMALS: Record<string, CreatureKind> = {
  ...Object.fromEntries(ALL_SIGHTED.map((k) => [k, k])),
  'manta-ray': 'manta', 'sea-turtle': 'turtle', 'baby-turtle': 'babyturtle', 'dumbo-octopus': 'dumbo',
  'sea-dragon': 'seadragon', 'leafy-sea-dragon': 'seadragon', 'whale-shark': 'whaleshark', 'jelly': 'jellyfish',
};
const LETTERS = 'YPRGBC'; // ship numbers by color letter, as in ?answer=
const BOAT_KINDS = new Set(BADGES.filter((b) => b.days !== null).map((b) => b.kind));

// 'canoe' or 'canoe:gold' -> that look of the boat (default: this game's year-1 look).
function boatStep(text: string, track: Track): Step | null {
  const [kind, look] = text.split(':');
  return STEPS.find((st) => st.kind === kind && (look ? st.look === look : st.track === track && st.year === 1)) ?? null;
}
const asBoat = (st: Step | null): HarborBoat | null => (st ? { kind: st.kind, look: st.look } : null);

// &cup: the year's cup (silver in the Bay, gold on the Open Sea; &cup=gold or silver to choose), resting on the sand;
// &year-win: the day it's won (it bursts up, the biplane flies); &cup-day=2027-12-24 for the engraving; &year=2: treasure.
function readCup(q: URLSearchParams, track: Track): HarborCup | null {
  if (!q.has('cup') && !q.has('year-win')) return null;
  const metal = q.get('cup') === 'gold' || q.get('cup') === 'silver' ? q.get('cup') as 'gold' | 'silver' : track === 'sea' ? 'gold' : 'silver';
  const day = q.get('cup-day') ?? '';
  return { metal, won: /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : '2027-12-24', year: q.get('year') === '2' ? 2 : 1, moment: q.has('year-win') };
}

export function readPreview(search: string): Preview | null {
  const q = new URLSearchParams(search);
  const fromWin = q.has('harbor-win') && (q.has('cycle') || q.has('kitchen-sink'));
  if (!q.has('harbor') && !fromWin) return null;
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
  if (q.has('kitchen-sink')) HARBOR_AWARDS.forEach((k) => awards.add(k));
  const awardList = HARBOR_AWARDS.filter((k) => awards.has(k));

  let cast: HarborCast;
  if (ghost) {
    cast = { kind: 'loss', ghost: { kind: 'ghost', look: track === 'sea' ? 'night' : 'color' }, awards: awardList, diver: q.has('diver') };
  } else {
    const pierStep = pierText ? boatStep(pierText, track) : null;
    if (pierText && !pierStep) notes.push(`${pierText}: not a boat look the harbor knows`);
    const steps = pierStep ? trackSteps(pierStep.track) : [];
    const after = pierStep ? steps[steps.findIndex((st) => stepKey(st) === stepKey(pierStep)) + 1] ?? null : null;
    const nextText = q.get('next');
    const nextStep = nextText ? boatStep(nextText, track) : after;
    if (nextText && !nextStep) notes.push(`${nextText}: not a boat look the harbor knows`);
    cast = {
      kind: 'win', harbor: track === 'sea' ? 'hard' : 'easy', fleet: readFleet(q.get('fleet'), track), animal, sighted: Math.max(1, Math.floor(Number(q.get('count')) || 1)), awards: awardList,
      pier: asBoat(pierStep), arriving: q.has('sail-in') && !!pierStep, next: asBoat(nextStep),
      nextBuoy: nextStep ? { toGo: Math.max(1, Math.floor(Number(q.get('to-go')) || 7)), counts: 'days' } : null, score: 3, day: todayKey(), dolphins,
      shore: readShore(q, track, awardList), visitor: readVisitor(q.get('visitor'), notes), cup: readCup(q, track),
      orca: readOrca(q.get('orca'), notes), diver: q.has('diver'), treasure: readTreasure(q.get('treasure')),
    };
  }

  const lookText = q.get('look');
  const look = lookText === 'light' || lookText === 'dusk' || lookText === 'storm' ? lookText : null;
  if (lookText && !look) notes.push(`look=${lookText}: light, dusk or storm`);
  const frameText = q.get('frame');
  const frames: Frame[] = frameText === 'wide' || frameText === 'tall' ? [frameText] : ['tall', 'wide'];
  const cycleText = q.get('cycle');
  const cycle: Cycle | null = cycleText === 'boats' || cycleText === 'animals' || cycleText === 'visitors' ? cycleText : null;
  if (cycleText && !cycle) notes.push(`cycle=${cycleText}: boats, animals or visitors`);
  const timer = Number(q.get('timer')) > 0 ? Number(q.get('timer')) : 10; // long enough to see each animal's moves
  return { cast, look, frames, notes, cycle, timer, parrot: q.has('parrot') };
}

// ---------- cycling (&cycle=boats / animals) ----------

// What each step of a cycle shows, by name, in order.
export function cycleSteps(cycle: Cycle, track: Track): string[] {
  if (cycle === 'visitors') return [...new Set(Object.values(VISITORS).flat())];
  return cycle === 'boats'
    ? trackSteps(track).filter((st) => st.year === 1).map((st) => st.kind)
    : ladderOf(track === 'sea' ? 'hard' : 'easy').map((c): string => c.kind).concat(['dolphin', 'rescue-dolphin']);
}

// The cast for step i of a cycle: the preview's own cast, with that boat at the pier (and the next in the fog), or
// that animal (or the dolphins).
export function cycleCast(base: HarborCast, cycle: Cycle, i: number, track: Track): HarborCast {
  if (base.kind !== 'win') return base;
  const steps = cycleSteps(cycle, track);
  const name = steps[i % steps.length];
  if (cycle === 'boats') {
    const all = trackSteps(track).filter((st) => st.year === 1);
    const at = all.findIndex((st) => st.kind === name);
    return { ...base, pier: asBoat(all[at]), next: asBoat(all[at + 1] ?? null), arriving: base.arriving }; // &sail-in: each sails in
  }
  if (cycle === 'visitors') return { ...base, visitor: name as CreatureKind };
  if (name === 'dolphin') return { ...base, animal: null, dolphins: { kind: 'dolphin', count: 3 } };
  if (name === 'rescue-dolphin') return { ...base, animal: null, dolphins: { kind: 'medic', count: 1 } };
  return { ...base, animal: name as CreatureKind, dolphins: null };
}

// Every option, with the values it takes: the reference list in the corner of the preview page (HarborPreview).
export const PREVIEW_OPTIONS: { key: string; values: string }[] = [
  { key: '?harbor=', values: `animals: ${ALL_SIGHTED.join(', ')} · rare: ${RARE_NAMES.join(', ')} · ghost · dolphin · rescue-dolphin · any boat` },
  { key: '&boat', values: 'a boat, or boat:look (color, sea, gold, jewel)' },
  { key: '&next', values: 'a boat (default: the one after the pier boat)' },
  { key: '&sail-in', values: 'no value: the pier boat sails in' },
  { key: '&count', values: '1 to 5: how many times the animal was sighted' },
  { key: '&dolphins', values: '1 to 3 (with dolphin)' },
  { key: '&log', values: '0 to 4: pale starfish or sand dollars on the sand' },
  { key: '&shore', values: 'resident' },
  { key: '&game', values: 'bay (default), sea' },
  { key: '&fleet', values: '1 to 5, or letters YPRGBC' },
  { key: '&visitor', values: `${VISITOR_KINDS.join(', ')}, day (today's)` },
  { key: '&parrot', values: 'no value: the share parrot' },
  { key: '&look', values: 'light, dusk, storm' },
  { key: '&frame', values: 'wide, tall (default: both)' },
  { key: '&cycle', values: 'boats, animals, visitors' },
  { key: '&timer', values: 'seconds per step (default 10)' },
  { key: '&kitchen-sink', values: 'no value: every rare sighting' },
  { key: '&cup', values: 'silver (Bay) or gold (Open Sea): the year\'s cup on the sand; tap it' },
  { key: '&year-win', values: 'no value: the day it\'s won (it bursts up, the biplane flies)' },
  { key: '&cup-day', values: 'a date to engrave, like 2027-12-24' },
  { key: '&year', values: '2: the treasure cup (730 wins)' },
];

// &visitor=sunfish -> the visitor (day: today's).
function readVisitor(text: string | null, notes: string[]): CreatureKind | null {
  if (!text) return null;
  if (text === 'day') return visitorFor(todayKey());
  const kind = ANIMALS[text];
  if (!kind || !Object.values(VISITORS).flat().includes(kind)) { notes.push(`visitor=${text}: ${VISITOR_KINDS.join(', ')} or day`); return null; }
  return kind;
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
// ?treasure=pearl,glass: treasure waiting in Training, for the diver's note.
function readTreasure(text: string | null): Treasure[] {
  return (text ?? '').split(',').filter((t): t is Treasure => (TREASURE_KINDS as readonly string[]).includes(t));
}

// ?orca=beat or ?orca=tie: the orca takes turns with the day's animal (you 4 and Knuth 5, or both 5, for her note).
function readOrca(text: string | null, notes: string[]): OrcaVisit | null {
  if (text === null) return null;
  if (text === 'beat') return { result: 'beat', you: 4, knuth: 5 };
  if (text === 'tie' || text === '') return { result: 'tie', you: 5, knuth: 5 };
  notes.push(`orca=${text}: beat or tie`);
  return null;
}

function readShore(q: URLSearchParams, track: Track, awards: SightingKind[]) {
  const kind = track === 'sea' ? 'sanddollar' : 'starfish';
  const game = 'preview';
  const sightings = awards.includes(kind) || q.has('kitchen-sink') ? { [kind]: [{ game, on: '' }] }
    : q.get('shore') === 'resident' ? { [kind]: [{ game: 'before', on: '' }] } : {};
  return shoreFor({ mode: track === 'sea' ? 'hard' : 'easy', game, sightings, logWins: Number(q.get('log')) || 0 });
}
