// Training's welcome card (docs/mockups/training-welcome-key.html): the first few times Training opens, before the
// review, what Training is, the three helpers, the treasures and what the marks mean. "Don't show this again" keeps
// it away for good; Settings can bring it back (data/prefs.ts: WELCOME_TIMES).
import { useState } from 'react';
import { HelperArt } from '../../art/Helpers';
import { TreasureDrawing } from '../../art/Treasures';
import { TREASURES } from '../../rules/treasures';
import type { Helper } from '../../rules/review';
import { MarksKey } from './MarksKey';

const HELPER_LINES: { helper: Helper; name: string; line: string }[] = [
  { helper: 'knuth', name: 'Knuth', line: 'plays like the mathematician Donald Knuth, who in 1977 found a way to solve Mastermind in five guesses or fewer. Each row leaves the fewest fleets, whatever the anchors say.' },
  { helper: 'steady', name: 'Steady', line: ', the ferry captain, only plays rows that could be the fleet, picking the safest of them.' },
  { helper: 'explorer', name: 'Explorer', line: ", the mapmaker, plays whatever row teaches the most, even one that can't win." },
];

// onStart(never): the card closes; never: "Don't show this again" was ticked.
export function WelcomeCard({ onStart }: { onStart: (never: boolean) => void }) {
  const [never, setNever] = useState(false);
  return (
    <section className="training-card welcome-card" aria-labelledby="welcome-title">
      <h2 id="welcome-title">Welcome to Training</h2>
      <p>Step through your game one row at a time, with a helper beside you. See what each row told you, and what the helper would play next from the same clues.</p>
      <h3>Pick a helper</h3>
      <ul className="welcome-card__list">
        {HELPER_LINES.map((h) => (
          <li key={h.helper}><HelperArt helper={h.helper} size={44} /><span><b>{h.name}</b>{h.line.startsWith(',') ? '' : ' '}{h.line}</span></li>
        ))}
      </ul>
      <h3>Find treasure</h3>
      <ul className="welcome-card__list">
        {TREASURES.map((t) => <li key={t.kind}><TreasureDrawing kind={t.kind} size={36} /><span><b>{t.name}:</b> {t.how}</span></li>)}
      </ul>
      <MarksKey />
      <label className="welcome-card__never"><input type="checkbox" checked={never} onChange={(e) => setNever(e.target.checked)} /> Don't show this again</label>
      <button type="button" className="primary-btn" onClick={() => onStart(never)}>Start the review</button>
    </section>
  );
}
