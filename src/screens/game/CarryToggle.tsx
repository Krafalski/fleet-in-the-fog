// Carry correct ships to the next row (Bay, and Practice with marks under each ship).
// Lives at the very bottom of the board: set-and-forget, found later by people who want it off.
import { Toggle } from '../../ui/Toggle';

export function CarryToggle({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) {
  return <Toggle className="carry-toggle" checked={checked} onChange={onChange}>Carry correct ships to the next row</Toggle>;
}
