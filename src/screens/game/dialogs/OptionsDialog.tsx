// Game options: the choices that end or restart a game, kept behind one deliberate tap. It slides up from the
// bottom; Resume, tapping outside or Escape closes it. Every choice in it ends this game, so opening the panel
// is the only "are you sure?".
import { Dialog } from '../../../ui/Dialog';

export type OptionItem = { label: string; note: string; go: () => void };

export function OptionsDialog({ items, onClose }: { items: OptionItem[]; onClose: () => void }) {
  return (
    <Dialog label="Game options" onClose={onClose} variant="options">
      <h2>Game options</h2>
      <button type="button" className="primary-btn options__resume" onClick={onClose} autoFocus>Resume</button>
      {items.map((it) => (
        <button key={it.label} type="button" className="options__item" onClick={() => { onClose(); it.go(); }}>
          <strong>{it.label}</strong><span>{it.note}</span>
        </button>
      ))}
    </Dialog>
  );
}
