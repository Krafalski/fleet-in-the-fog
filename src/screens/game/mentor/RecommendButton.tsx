// One helper's pick for the next row (docs/MENTOR-PLAN.md): its face, what kind of row it is, and what it would do.
// A tap drops the pick into the row being built; a second tap puts back the row from before.
import { HelperArt } from '../../../art/Helpers';
import { helperName } from '../../../rules/review';
import { leftWords } from './mentorWords';
import type { MentorHelper, MentorPick } from './useMentor';

const LABEL: Record<MentorHelper, string> = { steady: 'Could be the fleet', knuth: 'Narrows it most' };

type Props = { helper: MentorHelper; pick: MentorPick | undefined; left: number; row: number; active: boolean; onPick: () => void };

export function RecommendButton({ helper, pick, left, row, active, onPick }: Props) {
  const summary = !pick ? 'Thinking…'
    : `${pick.couldBe ? `A 1 in ${left.toLocaleString('en-US')} chance` : "Can't be the fleet"}, ${leftWords(pick.average, pick.worst)}`;
  const does = active ? `Put back your row ${row}` : `Fill row ${row} with ${helperName(helper)}'s pick`;
  return (
    <button type="button" className="mentor-rec" onClick={onPick} disabled={!pick} aria-pressed={active}
      aria-label={`${LABEL[helper]}. ${does}. ${summary}.`}>
      <HelperArt helper={helper} size={28} />
      <span className="mentor-rec__words"><b>{LABEL[helper]}</b><small>{summary}</small></span>
    </button>
  );
}
