// The harbor scene: who is in the harbor after a daily game. Rules only: the cast, worked out from facts the game
// already keeps (the result, the looks earned, the sightings). Where each one goes and how it moves is the scene's
// business (screens/harbor). See docs/HARBOR-PLAN.md.
import { BADGES, STREAK_MONTHS, stepKey, trackFor, trackSteps } from './badges';
import { addDays } from './dates';
import { sightingFor, visitorFor } from './sightings';
import { CUP_METAL, cupOf, type CupWon } from './cups';
import { baseOf, otherGameOf } from './game';
import type { BoatLook } from '../model/fleet';
import type { BaseMode, CreatureKind, DailyMode, Ship, Treasure } from '../model/ids';
import type { Sighting, SightingKind } from '../model/player';

// A boat as the harbor draws it: which boat, in which look.
export type HarborBoat = { kind: string; look: BoatLook };

// The moment awards a game can bring, in the order the scene lists them (sky first, then down to the sand).
export const HARBOR_AWARDS: SightingKind[] = [
  'albatross', 'walrus', 'pinkwalrus', 'barnacle', 'crab', 'nautilus', 'hermit', 'buttercupurchin', 'lobster', 'bluelobster', 'starfish', 'sanddollar',
];
// (The starfish and sand dollar stay in the awards list, for the words; the scene draws them as the shore.)

// Awards earned by a day's two games together: the crab (the Bay took more guesses) and the nautilus (the same score).
const BOTH_GAMES: SightingKind[] = ['crab', 'nautilus'];

export type HarborCast =
  | {
      kind: 'win';
      harbor: BaseMode;            // which game's harbor: the Open Sea draws some animals its own way
      fleet: Ship[];               // the ships just found, out on the horizon
      animal: CreatureKind | null; // today's sighting, for the score (null only on the preview page)
      sighted: number;             // how many times that animal has been sighted, this win included: the scene shows
                                   // that many, up to the most it has room for (layout.ts)
      awards: SightingKind[];      // the moment awards this game brought
      pier: HarborBoat | null;     // the newest boat in this game's track (null: none earned yet)
      arriving: boolean;           // the pier boat was earned by this game, today: it sails in
      next: HarborBoat | null;     // the next boat, a gray ghost in the fog (null: every look is in)
      nextBuoy: NextBuoy | null;   // its buoy: how many more to go, and of what (rules/boatCards.ts: nextBoatCard)
      score: number;               // this game's score (its animal's spot on the ladder), for the tap notes
      day: string;                 // the puzzle day ('2026-12-19'), for the tap notes (the visitor's weekday)
      dolphins: Dolphins | null;   // swimming the other way, with the ships (dolphinsToday)
      shore: Shore | null;         // the starfish (Bay) or sand dollar (Open Sea) on the sand (shoreFor)
      visitor: CreatureKind | null; // the day's visitor (rules/sightings.ts), swimming the other way (null: none)
      cup: HarborCup | null;       // the year's cup in this harbor (null: not earned yet)
      orca: OrcaVisit | null;      // beat or tied Knuth on the day's Open Sea: the orca takes turns with the day's animal
      diver: boolean;              // an Open Sea game with its fleet shown: the diver peeks from her rock (into Training)
      treasure: Treasure[];        // treasure waiting in Training (not collected yet), for the diver's note
    }
  | {
      kind: 'loss';
      ghost: HarborBoat;           // the ghost ship, the star of a loss
      awards: SightingKind[];      // usually none (an albatross spotted before the loss still shows)
      diver: boolean;              // as above: the review is there after a loss too, once the fleet is shown
    };

// The year's cup (docs/mockups/year-win-mockup.html): silver in the Bay, gold on the Open Sea, at 365 wins in that
// game (treasure-filled at 730). The day it's won is the year-win moment: it bursts up out of the water, every rare
// animal comes out, and the biplane tows the banner. After that it rests on the sand for good; a tap on it brings the
// year-win scene back.
export type HarborCup = { metal: 'silver' | 'gold'; won: string; year: 1 | 2; moment: boolean };

// The orca (docs/TRAINING-PLAN.md, "The orca"): you beat or tied Knuth, the harbor pilot, on the day's Open Sea.
// you, knuth: the guesses each needed, for her tap note.
export type OrcaVisit = { result: 'beat' | 'tie'; you: number; knuth: number };

// Dolphins: the rescue dolphin ('medic') on the day a streak repair is used, or streak dolphins after the streak
// months. Both swim right to left, with the ships, unlike every other animal.
export type Dolphins = { kind: 'medic' | 'dolphin'; count: number };

// The starfish (Bay) or sand dollar (Open Sea), the easter egg: pale shadows on the sand while working toward it
// (one per Harbor log win so far, 1 to 4); all five swimming across, in color, the day the 5th brings it; and one
// sitting on the sand for good after that.
// The next boat's buoy: how many more (days in a row, or wins in this game) to go.
export type NextBuoy = { toGo: number; counts: 'days' | 'wins' };

export type Shore = { kind: 'starfish' | 'sanddollar'; show: 'shadows' | 'parade' | 'resident'; count: number };

// What the rules need to know about one finished daily game (Bay or Open Sea, today's or from the Harbor log).
export type HarborFacts = {
  game: string;                              // the game: '2026-12-19:easy'
  mode: DailyMode;
  today: string;
  won: boolean;
  score: number;                             // guesses + hints (+ spyglass points)
  sighted: number;                           // wins with this score so far, both games, this one included
  answer: Ship[];                            // the fleet
  looksEarned: Record<string, string>;       // stepKey -> the day it was earned
  looksEarnedBy: Record<string, string>;     // stepKey -> the game that earned it
  sightings: Partial<Record<SightingKind, Sighting[]>>;
  streak: number;                            // days in a row, now (today's included)
  daysPlayed: number;                        // days with a puzzle finished on its own day
  repairedToday: boolean;                    // a streak repair was used today
  logWins: number;                           // past days won in this game (Bay or Open Sea) from the Harbor log
  cups: Record<string, CupWon>;              // the year's cups won (rules/cups.ts)
  nextBuoy: NextBuoy | null;                 // days or wins to the next boat, whichever is further (its buoy)
  guesses: number;                           // rows played (the steps compared with Knuth's)
  review: Review | null;                     // Training's side (null: no review, as in the Bay)
};

// What Training adds to an Open Sea harbor: the game can be reviewed (its fleet is shown); Knuth's own steps on the same
// fleet (null while he plays); and the treasure still waiting to be collected there.
export type Review = { knuth: number | null; treasure: Treasure[]; you?: number }; // knuth, you: steps (rows plus hints)

export function harborScene(f: HarborFacts): HarborCast {
  // The crab and the nautilus are about both games of a day, so they show in both of that day's harbors.
  const day = f.game.split(':')[0];
  // The crab and nautilus belong to a pair of games: they show in both harbors of the pair that earned them, morning with
  // morning and noon with noon (a morning Bay and a noon Open Sea brought a nautilus to the wrong pair).
  const pair = `${day}:${otherGameOf(f.mode)}`;
  const ours = (kind: SightingKind, s: Sighting) => s.game === f.game || (BOTH_GAMES.includes(kind) && s.game === pair);
  const awards = HARBOR_AWARDS.filter((kind) => (f.sightings[kind] ?? []).some((s) => ours(kind, s)));
  const track = trackFor(f.mode);

  if (!f.won) {
    const ghost = BADGES.find((b) => b.days === null)!;
    return { kind: 'loss', ghost: { kind: ghost.kind, look: track === 'sea' ? 'night' : 'color' }, awards, diver: !!f.review };
  }

  const steps = trackSteps(track);
  // A look this game brought (biggest first, if ever more than one), else the newest one earned in this track.
  const broughtNow = [...steps].reverse().find((st) => f.looksEarnedBy[stepKey(st)] === f.game);
  const newest = broughtNow ?? [...steps].reverse().find((st) => f.looksEarned[stepKey(st)]);
  const next = steps.find((st) => !f.looksEarned[stepKey(st)]);
  return {
    kind: 'win',
    harbor: baseOf(f.mode),
    fleet: f.answer,
    animal: sightingFor(f.score, baseOf(f.mode)),
    sighted: Math.max(1, f.sighted),
    awards,
    pier: newest ? { kind: newest.kind, look: newest.look } : null,
    // The boat sails in all day on the day it's won (rewatch as often as you like); after that it's docked.
    arriving: !!broughtNow && f.looksEarned[stepKey(broughtNow)] === f.today,
    next: next ? { kind: next.kind, look: next.look } : null,
    nextBuoy: next ? f.nextBuoy : null,
    score: f.score,
    day: f.game.split(':')[0],
    dolphins: f.game.startsWith(f.today) ? dolphinsToday(f) : null, // today's games only (both harbors)
    shore: shoreFor(f),
    visitor: visitorFor(f.game.split(':')[0]),
    cup: cupFor(f),
    orca: orcaFor(f),
    diver: !!f.review,
    treasure: f.review?.treasure ?? [],
  };
}

// The orca: you found the fleet in as few steps as Knuth's own game, or fewer. Steps are rows plus hints; Knuth gets
// your hints at the same rows, so hints count on both sides.
function orcaFor(f: HarborFacts): OrcaVisit | null {
  const knuth = f.review?.knuth;
  const you = f.review?.you ?? f.guesses;
  if (!f.won || knuth == null || you > knuth) return null;
  return { result: you < knuth ? 'beat' : 'tie', you, knuth };
}

// This harbor's cup, if its game has won one: the year-win moment for the game that won it, all that day (rewatch as
// often as you like); after that it rests on the sand.
export function cupFor(f: Pick<HarborFacts, 'mode' | 'game' | 'today' | 'cups'>): HarborCup | null {
  const track = trackFor(f.mode);
  const won = cupOf(f.cups, track);
  if (!won) return null;
  return { metal: CUP_METAL[track], won: won.on, year: won.year, moment: won.by === f.game && won.on === f.today };
}

export function shoreFor(f: Pick<HarborFacts, 'mode' | 'game' | 'sightings' | 'logWins'>): Shore | null {
  const kind = trackFor(f.mode) === 'sea' ? 'sanddollar' : 'starfish';
  const found = f.sightings[kind] ?? [];
  if (found.some((s) => s.game === f.game)) return { kind, show: 'parade', count: 5 };
  if (found.length > 0) return { kind, show: 'resident', count: 1 };
  return f.logWins > 0 ? { kind, show: 'shadows', count: Math.min(4, f.logWins) } : null;
}

// The dolphins due today.
//   In the streak months (the first 60 days played): the rescue dolphin on a day a streak repair is used.
//   After them (repairs retired): streak dolphins at every 10 days in a row: 1 at 10, 2 at 20, 3 at 30, then round
//   again (1 at 40 ...). Never on a day a boat comes (in either game): then they come on the next day without one.
export function dolphinsToday(f: Pick<HarborFacts, 'today' | 'streak' | 'daysPlayed' | 'repairedToday' | 'looksEarned'>): Dolphins | null {
  if (f.daysPlayed <= STREAK_MONTHS) return f.repairedToday ? { kind: 'medic', count: 1 } : null;
  const boatDays = new Set(Object.values(f.looksEarned));
  const late = f.streak % 10;          // days since the last 10s mark
  const mark = f.streak - late;
  if (mark < 10 || boatDays.has(f.today)) return null;
  // Every day from the mark up to yesterday must have brought a boat; otherwise the dolphins already came.
  for (let back = late; back >= 1; back--) if (!boatDays.has(addDays(f.today, -back))) return null;
  return { kind: 'dolphin', count: ((mark / 10 - 1) % 3) + 1 };
}
