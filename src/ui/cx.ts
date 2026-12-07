// Builds a class list from parts, skipping the ones that are off:
//   cx('picker__btn', out && 'is-out', noted && 'is-noted')  →  'picker__btn is-out'
// Returns undefined when nothing is on, so React leaves the class attribute out.
// The naming rule (AGENTS.md): block--variant for what a thing is; is-* for what's happening now;
// states ARIA already says (pressed, current, checked, expanded, disabled) are styled from the ARIA attribute.
export function cx(...parts: Array<string | false | null | undefined | 0>): string | undefined {
  const list = parts.filter(Boolean).join(' ');
  return list || undefined;
}
