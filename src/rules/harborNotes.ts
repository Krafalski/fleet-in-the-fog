// What each thing in the harbor says when it's tapped (docs/LATER.md: tap anything in the harbor).
// The scene stays clean; a tap brings a little note with a name and one line. The words come from the same places as
// the rest of the game (the boats' lines, the rare sightings' reasons), so they never drift apart.
// Pure: the screen (screens/harbor-scene/useTapNotes.ts) finds what was tapped and shows the note.
import { BADGES, TRACK_NAME } from './badges';
import { creatureName, CREATURE_NAMES } from './creatures';
import { weekdayLong } from './dates';
import { SIGHTING_WHY } from './sightingLines';
import type { HarborCast } from './harbor';
import type { SightingKind } from '../model/player';
import type { Treasure } from '../model/ids';
import { TREASURES } from './treasures';
import { helperName } from './review';

export type NoteKey = 'pier' | 'next' | 'fleet' | 'animal' | 'visitor' | 'dolphins' | 'shore' | 'ghost' | 'parrot' | 'orca' | 'diver'
  | 'lighthouse' | 'dock' | 'rocks' | 'sand' | `award:${SightingKind}`;
// action: the note leads somewhere ('review': the diver's deep dive opens Training; 'fleet': the lighthouse opens Your
// fleet, like the lighthouse at the top of every screen).
export type HarborNote = { key: NoteKey; title: string; line: string; action?: 'review' | 'fleet' };

// The diver: the way into Training. With treasure waiting, she says so: "You tied Knuth today! Take a deep dive to
// collect your coral."
function diverNote(treasure: Treasure[]): HarborNote {
  // The lead names the best result: beating Knuth, tying him, then beating another helper.
  const beat = TREASURES.find((t) => t.helper && t.found.endsWith('pearl') && treasure.includes(t.kind));
  const lead = treasure.includes('pearl') ? 'You beat Knuth today! ' : treasure.includes('coral') ? 'You tied Knuth today! '
    : beat?.helper ? `You beat ${helperName(beat.helper)} today! ` : '';
  const line = treasure.length
    ? `${lead}Take a deep dive to collect your ${treasureNames(treasure)}.`
    : "Take a deep dive: see how Knuth, the harbor pilot, would play this Open Sea.";
  return { key: 'diver', title: 'The diver', line, action: 'review' };
}
const treasureNames = (treasure: Treasure[]) => {
  const names = TREASURES.filter((t) => treasure.includes(t.kind)).map((t) => t.name.toLowerCase());
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
};

const boatOf = (kind: string) => BADGES.find((b) => b.kind === kind);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

// The scenery, the same in every harbor. Not the water or the sky: too big to be a button.
const SCENERY: HarborNote[] = [
  { key: 'lighthouse', title: 'Lighthouse', line: 'Remote work, alright.', action: 'fleet' },
  { key: 'dock', title: 'The pier', line: 'Keeps the current boat.' },
  { key: 'rocks', title: 'Rocks and stairs', line: 'Carved hundreds of years ago. No one knows who built them, or how.' },
  { key: 'sand', title: 'Sand', line: "It's just sand." },
];

// Every tappable thing in this harbor, its note, in the order they're listed for keyboards: what this game brought
// first, then the scenery. parrot: the share parrot is perched by the lighthouse.
export function harborNotes(cast: HarborCast, parrot = false): HarborNote[] {
  const notes: HarborNote[] = [];
  if (cast.kind === 'loss') {
    notes.push({ key: 'ghost', title: 'Ghost ship', line: 'Drifted in with the fog.' });
    if (cast.diver) notes.push(diverNote([]));
  } else {
    if (cast.pier) {
      const boat = boatOf(cast.pier.kind);
      notes.push({ key: 'pier', title: boat?.name ?? cast.pier.kind, line: cast.arriving ? 'Nice work, you earned it.' : boat?.note ?? '' });
    }
    if (cast.next) {
      const name = boatOf(cast.next.kind)?.name ?? cast.next.kind;
      const buoy = cast.nextBuoy;
      // The buoy shows the number; the words say what it counts, without repeating it as a title.
      const line = !buoy ? 'Almost there.'
        : buoy.counts === 'days' ? `${plural(buoy.toGo, 'more day', 'more days')} in a row to earn it.`
        : `${buoy.toGo} more ${TRACK_NAME[cast.harbor === 'hard' ? 'sea' : 'bay']} ${buoy.toGo === 1 ? 'win' : 'wins'} to earn it.`;
      notes.push({ key: 'next', title: `${name}, next`, line });
    }
    notes.push({ key: 'fleet', title: 'The fleet', line: 'This is the fleet you just saved!' });
    if (cast.animal) notes.push({ key: 'animal', title: creatureName(cast.animal, cast.harbor), line: `Nice job: fleet found in ${cast.score}.` });
    // Training's visitors (docs/TRAINING-PLAN.md): the orca for beating or tying Knuth; the diver, the way in.
    if (cast.orca) {
      const { result, you, knuth } = cast.orca;
      notes.push({ key: 'orca', title: 'Orca', line: result === 'tie'
        ? `You tied Knuth today: you both needed ${you} steps (guesses and hints). A killer play brings a killer whale.`
        : `You beat Knuth today: you needed ${you} steps (guesses and hints), he needed ${knuth}. A killer play brings a killer whale.` });
    }
    if (cast.diver) notes.push(diverNote(cast.treasure));
    if (cast.visitor && cast.visitor !== cast.animal) {
      const name = creatureName(cast.visitor, cast.harbor);
      notes.push({ key: 'visitor', title: name, line: `It's ${weekdayLong(cast.day)}: the ${name.toLowerCase()} is here for a visit.` });
    }
    if (cast.dolphins) {
      notes.push(cast.dolphins.kind === 'medic'
        ? { key: 'dolphins', title: 'Rescue dolphin', line: 'Your streak was mended today.' }
        : { key: 'dolphins', title: cast.dolphins.count > 1 ? 'Streak dolphins' : 'Streak dolphin', line: 'Swimming along with your streak.' });
    }
    if (cast.shore) {
      const name = CREATURE_NAMES[cast.shore.kind].toLowerCase();
      const game = cast.shore.kind === 'starfish' ? 'Bay' : 'Open Sea';
      notes.push(cast.shore.show === 'shadows'
        ? { key: 'shore', title: `Pale ${name === 'starfish' ? 'starfish' : 'sand dollars'}`, line: `One for each ${game} win from the Harbor log. Five bring a ${name}.` }
        : { key: 'shore', title: CREATURE_NAMES[cast.shore.kind], line: SIGHTING_WHY[cast.shore.kind] });
    }
  }
  // The rare sightings this game brought ("Rare sighting: Nautilus" and the why). The starfish and sand dollar are the
  // shore's (above).
  for (const kind of cast.awards) {
    if (kind === 'starfish' || kind === 'sanddollar' || kind === 'urchin' || kind === 'coralurchin') continue;
    const name = kind === 'albatross' ? 'Albatross' : CREATURE_NAMES[kind];
    notes.push({ key: `award:${kind}`, title: `Rare sighting: ${name}`, line: SIGHTING_WHY[kind] });
  }
  if (parrot) notes.push({ key: 'parrot', title: 'The parrot', line: 'You shared your plays.' });
  return [...notes, ...SCENERY];
}
