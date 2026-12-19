// The rare sightings this game brought (walrus, barnacle, starfish or sand dollar, hermit crab, crab, nautilus),
// and the Fleet Admiral cup on the day it's earned. Tap one to see it in Your fleet.
import { Creature } from '../../../art/Creature';
import { Trophy } from '../../../art/Trophy';
import { InfoCard } from '../../../ui/InfoCard';
import type { DailyMode, CreatureKind } from '../../../model/ids';
import type { Outcome } from '../../../model/views';

type Note = { kind: CreatureKind; title: string; line: string };
const more = (n: number) => (n > 1 ? ` That's ${n} in your fleet.` : '');

export function SightingNotes({ outcome, mode, trophyToday, onOpenFleet }: { outcome: Outcome | null; mode: DailyMode; trophyToday: boolean; onOpenFleet: (kind: string) => void }) {
  const notes: Note[] = [];
  if (outcome?.walrus !== undefined) {
    const pink = mode === 'hard' || mode === 'hard-noon';
    notes.push({ kind: pink ? 'pinkwalrus' : 'walrus', title: `${outcome.walrus > 1 ? 'Another' : 'A'} ${pink ? 'pink walrus' : 'walrus'}!`, line: `Phew. You found the fleet on the very last row.${more(outcome.walrus)}` });
  }
  if (outcome?.barnacle) notes.push({ kind: 'barnacle', title: 'A barnacle!', line: "For sticking with it, no matter what. It's in your fleet now." });
  if (outcome?.starfish || outcome?.sanddollar) {
    notes.push({ kind: outcome.starfish ? 'starfish' : 'sanddollar', title: outcome.starfish ? 'A starfish!' : 'A sand dollar!', line: `${outcome.starfish ? 'Five Bay wins' : 'Five Open Sea wins'} from the Harbor log. Thanks for exploring the log.` });
  }
  if (outcome?.hermit !== undefined) notes.push({ kind: 'hermit', title: outcome.hermit > 1 ? 'Another hermit crab!' : 'A hermit crab!', line: `You kept trying and found the fleet, carrying all your old guesses along like a shell.${more(outcome.hermit)}` });
  if (outcome?.crab !== undefined) notes.push({ kind: 'crab', title: outcome.crab > 1 ? 'Another crab!' : 'A crab!', line: `The Bay took more guesses than the Open Sea. Sideways, but you got there.${more(outcome.crab)}` });
  if (outcome?.nautilus !== undefined) notes.push({ kind: 'nautilus', title: outcome.nautilus > 1 ? 'Another nautilus!' : 'A nautilus!', line: `The same score in the Bay and the Open Sea: a perfect spiral.${more(outcome.nautilus)}` });
  return (
    <>
      {notes.map((n) => (
        <InfoCard key={n.kind} variant="sighting" lit art={<Creature kind={n.kind} size={1.1} />} title={n.title} line={n.line} onClick={() => onOpenFleet(n.kind)} />
      ))}
      {trophyToday && <InfoCard variant="trophy" lit art={<Trophy size={1.1} />} title="Fleet Admiral" line="You are the fleet. Every boat, in all four looks." />}
    </>
  );
}
