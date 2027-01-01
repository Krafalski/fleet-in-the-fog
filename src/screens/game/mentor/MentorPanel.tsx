// Mentor's panel (docs/MENTOR-PLAN.md): while a Mentor game is under way it takes the place of Practice's setup, which
// isn't needed mid-game. Steady's and Knuth's picks for the next row, what the row being built would do once it's
// full, the marks key, the Options, and Game setup (which brings the setup back; it's locked mid-game and offers a New game).
import { MentorKey } from './MentorKey';
import { MentorOptions } from './MentorOptions';
import { RecommendButton } from './RecommendButton';
import { leftWords } from './mentorWords';
import type { Mentor, MentorHelper } from './useMentor';
import type { MentorPrefs } from '../../../model/settings';

type Props = {
  prefs: MentorPrefs; onChange: (next: MentorPrefs) => void; onSetup: () => void;
  mentor: Mentor; row: number; active: MentorHelper | null; onPick: (helper: MentorHelper) => void;
};

export function MentorPanel({ prefs, onChange, onSetup, mentor, row, active, onPick }: Props) {
  const { preview } = mentor;
  const line = !preview ? `Row ${row}: fill it with a pick, or make your own.`
    : `Your row ${preview.couldBe ? 'could be the fleet' : "can't be the fleet"}: it ${leftWords(preview.average, preview.worst)}.`;
  return (
    <section className="mentor-panel" aria-label="Mentor">
      <header className="mentor-panel__head">
        <h3 className="mentor-panel__title">Mentor</h3>
        <MentorKey />
        <MentorOptions prefs={prefs} onChange={onChange} />
        <button type="button" className="link-btn" onClick={onSetup}>Game setup</button>
      </header>
      <div className="mentor-panel__picks">
        {(['steady', 'knuth'] as const).map((h) => (
          <RecommendButton key={h} helper={h} pick={mentor.picks[h]} left={mentor.left} row={row} active={active === h} onPick={() => onPick(h)} />
        ))}
      </div>
      <p className="mentor-panel__line" aria-live="polite">{line}</p>
    </section>
  );
}
