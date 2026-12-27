// On a phone held upright: turn sideways to see the boards side by side, or compare here, one board at a time.
// (The CSS shows this card only on a narrow, upright screen.)
type Props = { onCompareHere: () => void };

export function RotateCard({ onCompareHere }: Props) {
  return (
    <section className="training-card rotate-card">
      <span className="rotate-card__phone" aria-hidden="true">▯ ⟳</span>
      <p>Turn your phone sideways to compare boards.</p>
      <button type="button" className="link-btn" onClick={onCompareHere}>Compare here instead</button>
    </section>
  );
}
