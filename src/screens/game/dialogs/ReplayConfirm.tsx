// "Are you sure?" before a Replay of a daily game: only the first game counts. Shown in place, not as a pop-up.
export function ReplayConfirm({ onBack, onReplay }: { onBack: () => void; onReplay: () => void }) {
  return (
    <div className="confirm" role="alertdialog" aria-label="Replay this puzzle?">
      <p><strong>Are you sure?</strong> Only the first game will count.</p>
      <div className="confirm__buttons">
        <button type="button" className="outline-btn" onClick={onBack}>Back</button>
        <button type="button" className="primary-btn primary-btn--small" onClick={onReplay}>Replay</button>
      </div>
    </div>
  );
}
