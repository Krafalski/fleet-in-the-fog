// The year's cups in Your fleet (rules/cups.ts; Karo, Dec 24): the Bay's silver cup and the Open Sea's gold one.
// Grey until won, with how far there is to go; won, engraved with the day, the paper boat afloat in it (on top of the
// treasure, in year two).
import { Trophy } from '../../art/Trophy';
import { InfoCard } from '../../ui/InfoCard';
import { TRACKS, TRACK_NAME } from '../../rules/badges';
import { CUP_METAL, CUP_WINS, cupOf, type CupWon } from '../../rules/cups';
import { formatDate } from '../../rules/dates';
import type { Wins } from '../../model/fleet';

export function YearCups({ cups, wins }: { cups: Record<string, CupWon>; wins: Wins }) {
  return (
    <>
      {TRACKS.map((track) => {
        const game = TRACK_NAME[track];
        const won = cupOf(cups, track);
        const metal = CUP_METAL[track];
        const line = !won
          ? `A full year in the ${game}: ${CUP_WINS[1]} ${game} wins. ${Math.max(0, CUP_WINS[1] - wins[track])} to go.`
          : won.year === 2
          ? `Two years in the ${game}, overflowing with treasure. Won ${formatDate(won.on, false)}.`
          : `A full year in the ${game}. Won ${formatDate(won.on)}. At ${CUP_WINS[2]} wins it fills with treasure: ${Math.max(0, CUP_WINS[2] - wins[track])} to go.`;
        return (
          <InfoCard key={track} variant="trophy" lit={!!won} title={`The ${game} cup`} line={line}
            art={<Trophy size={1.1} metal={metal} locked={!won} won={won?.on} treasure={won?.year === 2} label={`The ${game} cup${won ? '' : ', not won yet'}`} />} />
        );
      })}
    </>
  );
}
