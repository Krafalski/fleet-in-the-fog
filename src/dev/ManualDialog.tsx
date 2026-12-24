// The ?manual page (dev/manual.ts): every test address as a link that opens in a new tab.
import { MANUAL, MANUAL_NOTES } from './manual';

export function ManualDialog({ onClose }: { onClose: () => void }) {
  const base = `${window.location.origin}${window.location.pathname}`;
  return (
    <div className="manual" role="dialog" aria-modal="true" aria-label="Test addresses">
      <div className="manual__card">
        <div className="manual__head">
          <h2>Test addresses</h2>
          <button type="button" className="outline-btn" onClick={onClose}>Close</button>
        </div>
        <p className="manual__intro">Each link opens in a new tab, so the game you're in isn't disturbed.</p>
        <section className="manual__group">
          <h3>How it works</h3>
          <ul className="manual__notes">{MANUAL_NOTES.map((note) => <li key={note}>{note}</li>)}</ul>
        </section>
        {MANUAL.map((group) => (
          <section key={group.title} className="manual__group">
            <h3>{group.title}{group.where === 'dev' && <span className="manual__where"> · localhost</span>}</h3>
            <ul>
              {group.links.map((link) => (
                <li key={link.add}>
                  <a href={`${base}${link.add}`} target="_blank" rel="noopener noreferrer"><code>{link.add}</code></a>
                  <span>{link.what}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
