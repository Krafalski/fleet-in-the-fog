// The rare sightings this game brought (walrus, barnacle, starfish or sand dollar, hermit crab, crab, nautilus),
// and the year's cup on the day it's won (rules/cups.ts). Tap one to see it in Your fleet.
import { Creature } from '../../../art/Creature';
import { Trophy } from '../../../art/Trophy';
import { InfoCard } from '../../../ui/InfoCard';
import type { DailyMode, CreatureKind, Track } from '../../../model/ids';
import { TRACK_NAME } from '../../../rules/badges';
import { CUP_METAL, CUP_WINS } from '../../../rules/cups';
import type { Outcome } from '../../../model/views';

type Note = { kind: CreatureKind; title: string; line: string };
const more = (n: number) => (n > 1 ? ` That's ${n} in your fleet.` : '');

// cupToday: the cup this game won ('bay:1'), or null.
export function SightingNotes({ outcome, mode, cupToday, onOpenFleet }: { outcome: Outcome | null; mode: DailyMode; cupToday: string | null; onOpenFleet: (kind: string) => void }) {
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
      {cupToday && <CupCard cup={cupToday} />}
    </>
  );
}

// The card for a cup won today: a full year (365 wins) or two (730) in this game.
function CupCard({ cup }: { cup: string }) {
  const [track, year] = cup.split(':') as [Track, string];
  const game = TRACK_NAME[track];
  const two = year === '2';
  return (
    <InfoCard variant="trophy" lit art={<Trophy size={1.1} metal={CUP_METAL[track]} treasure={two} label={`The ${game} cup`} />}
      title={two ? `Two years in the ${game}!` : `A full year in the ${game}!`}
      line={two ? `${CUP_WINS[2]} ${game} wins: your ${CUP_METAL[track]} cup is overflowing with treasure.` : `${CUP_WINS[1]} ${game} wins. The ${CUP_METAL[track]} cup is yours.`} />
  );
}

