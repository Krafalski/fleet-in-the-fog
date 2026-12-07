// Carry correct ships to the next row (Bay, and Practice with marks under each ship).
// Lives at the very bottom of the board: set-and-forget, found later by people who want it off.
export function CarryToggle({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="carry-toggle">
      <input type="checkbox" checked={checked} onChange={() => onChange(!checked)} />
      <span className="carry-toggle__switch" aria-hidden="true" />
      Carry correct ships to the next row
    </label>
  );
}
