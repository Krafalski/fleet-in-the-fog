// What the marks on Training's boards mean, drawn with the boards' own slots, so the glow matches each look (gold by
// day, moonlight in Storm). On Training's welcome card, and under the boards on row steps behind "What the marks
// mean" (a native disclosure: keyboards and screen readers open it like any other).
import type { ReactNode } from 'react';
import { Boat } from '../../art/Boat';
import { BinocularsIcon } from '../../art/icons';
import type { ShipKind } from '../../model/ids';
import { cx } from '../../ui/cx';

const slot = (mark: string, kind: ShipKind) => (
  <span className={cx('review-row__slot', mark && `is-${mark}`)} aria-hidden="true"><Boat kind={kind} size={0.6} /></span>
);

const MARKS: { art: ReactNode; name: string; line: string }[] = [
  { art: slot('known', 'fisher'), name: 'Glowing', line: 'from the clues so far, this spot is now known. Every fleet that still fits has this ship here.' },
  { art: slot('sure', 'junk'), name: 'Dashed ring', line: 'reading the anchors so far, you could work out that this kind of ship is in the fleet, but not yet where it goes.' },
  { art: slot('elsewhere', 'junk'), name: 'Dashed ring, greyed', line: "this kind of ship is in the fleet, but it can't be in this spot. It goes somewhere else." },
  { art: slot('out', 'yacht'), name: 'Slash', line: "ruled out. This ship isn't in the fleet, or every one of its kind is already found." },
  { art: slot('', 'tug'), name: 'No mark', line: 'not known yet.' },
  { art: <b className="marks-key__num" aria-hidden="true">166</b>, name: 'Possible fleets left', line: 'how many fleets still fit every clue so far.' },
  { art: <span className="hint-slots__slot is-used" aria-hidden="true"><BinocularsIcon /></span>, name: 'Hint', line: 'a Lookout or spyglass used on that row. Tap it for details.' },
];

function MarksList() {
  return (
    <ul className="marks-key__list">
      {MARKS.map((m) => <li key={m.name}>{m.art}<span><b>{m.name}:</b> {m.line}</span></li>)}
    </ul>
  );
}

// On the welcome card: a heading and the list.
export function MarksKey() {
  return (
    <section className="marks-key" aria-labelledby="marks-key-title">
      <h3 id="marks-key-title">What the marks mean</h3>
      <MarksList />
    </section>
  );
}

// Under the boards: closed until opened.
export function MarksKeyLink() {
  return (
    <details className="training-card marks-key marks-key--link">
      <summary>What the marks mean</summary>
      <MarksList />
    </details>
  );
}
