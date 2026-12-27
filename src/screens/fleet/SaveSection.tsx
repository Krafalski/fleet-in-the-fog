// Save your progress: the last section of the fleet page. Copy this device's save code to keep somewhere safe, or
// paste one to load it here (after a summary to spot-check). Shown only when the save layer offers save codes
// (the web version); see docs/SAVE-CODE.md.
import { useId, useMemo, useRef, useState } from 'react';
import { InfoCard } from '../../ui/InfoCard';
import { formatDate } from '../../rules/dates';
import type { SaveCheck, SaveCodes, SaveSummary } from '../../model/gameApi';

type Props = { codes: SaveCodes; today: string };

export function SaveSection({ codes, today }: Props) {
  return (
    <section aria-labelledby="fleet-save-title">
      <header id="fleet-save" className="fleet__section-head">
        <h2 id="fleet-save-title">Save your progress</h2>
        <p>No account needed. Keep your save code somewhere safe, like Notes or an email to yourself, and paste it back on any device to pick up where you left off.</p>
      </header>
      <CopyCard codes={codes} today={today} />
      <LoadCard codes={codes} today={today} />
    </section>
  );
}

function CopyCard({ codes, today }: Props) {
  const code = useMemo(() => codes.make(today), [codes, today]);
  const box = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState<'yes' | 'select' | null>(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied('yes');
    } catch {
      // No clipboard access (an older browser, or a page without permission): select it for a manual copy.
      box.current?.select();
      setCopied('select');
    }
  }
  return (
    <InfoCard variant="save" art={<LogIcon />} title="Your save code"
      line={`${code.length} letters, up to today. Copy it again after you play to keep it current.`}>
      <div className="save-card__body">
        <textarea ref={box} className="save-card__code" readOnly value={code} aria-label="Your save code"
          onFocus={(e) => e.currentTarget.select()} />
        <button type="button" className="primary-btn" onClick={copy}>{copied === 'yes' ? 'Copied ✓' : 'Copy my save'}</button>
        <p className="save-card__status" role="status">
          {copied === 'yes' ? 'Copied. Paste it somewhere safe.' : copied === 'select' ? "The code is selected: copy it with your device's Copy." : ''}
        </p>
      </div>
    </InfoCard>
  );
}

function LoadCard({ codes, today }: Props) {
  const [text, setText] = useState('');
  const [check, setCheck] = useState<SaveCheck | null>(null);
  const problemId = useId();
  const problem = check && 'problem' in check ? check.problem : null;
  const found = check && 'summary' in check ? check : null;
  function load() {
    if (!found) return;
    found.load(today);
    window.location.reload(); // every screen reads the loaded save fresh
  }
  return (
    <InfoCard variant="save" art={<PasteIcon />} title="Load a save"
      line={found ? 'Check that this looks like your progress.' : 'Bring back progress from a save code.'}>
      <div className="save-card__body">
        <textarea className="save-card__code" value={text} aria-label="Paste a save code"
          placeholder="Paste a save code here (it starts with FOG1)" aria-invalid={!!problem} aria-describedby={problem ? problemId : undefined}
          onChange={(e) => { setText(e.target.value); setCheck(null); }} />
        {problem && <p id={problemId} className="save-card__problem" role="alert">{problem}</p>}
        {found ? (
          <>
            <Summary summary={found.summary} />
            <p className="save-card__status">Loading replaces the progress on this device.</p>
            <div className="save-card__choices">
              <button type="button" className="primary-btn" onClick={load}>Load this save</button>
              <button type="button" className="outline-btn" onClick={() => setCheck(null)}>Cancel</button>
            </div>
          </>
        ) : (
          <button type="button" className="outline-btn" onClick={() => setCheck(text.trim() ? codes.check(text) : { problem: 'Paste a save code in the box first.' })}>Check this save</button>
        )}
      </div>
    </InfoCard>
  );
}

function Summary({ summary: s }: { summary: SaveSummary }) {
  const days = s.firstDay && s.lastDay
    ? s.firstDay === s.lastDay ? formatDate(s.firstDay, false) : `${formatDate(s.firstDay, false)} to ${formatDate(s.lastDay, false)}`
    : 'None yet';
  return (
    <div className="save-card__summary">
      <h3>This save has</h3>
      <dl>
        <div><dt>Games played</dt><dd>{s.games} ({s.won} won)</dd></div>
        <div><dt>Days</dt><dd>{days}</dd></div>
        <div><dt>Current boat</dt><dd>{s.currentBoat ?? 'None yet'}</dd></div>
        <div><dt>Bay sightings</dt><dd>{s.baySightings}</dd></div>
        <div><dt>Open Sea sightings</dt><dd>{s.seaSightings}</dd></div>
      </dl>
    </div>
  );
}

// A ship's log book.
function LogIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" /><path d="M5 17a3 3 0 0 1 3-3h11" /><path d="M9 8h6M9 11h4" />
    </svg>
  );
}

// A clipboard with a tick.
function PasteIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 4h8v3H8z" /><path d="M16 5h2a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h2" /><path d="M9 12l2 2 4-4" />
    </svg>
  );
}
