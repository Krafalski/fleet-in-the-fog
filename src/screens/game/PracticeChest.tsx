// The practice chest (docs/mockups/practice-chest.html): beside Practice's switches, a chest and how many practice
// animals you've found of all of them; tap it for the shelf, the Bay's practice animals and the Open Sea's, each in its
// practice colors, the ones not found yet greyed. Pick one: the box at the top says the score that found it and
// when, or the score that brings it (the sea urchins stay a mystery). Its contents come from data/practiceChest.ts.
import { useCallback, useState } from 'react';
import { useClickAway } from '../../ui/useClickAway';
import { ChestDrawing } from '../../art/Treasures';
import { Creature } from '../../art/Creature';
import { PRACTICE_COLORS } from '../../art/practiceColors';
import { CREATURE_NAMES } from '../../rules/creatures';
import { crossoverIn, practiceScoreOf, practiceShelf } from '../../rules/sightings';
import { formatDate } from '../../rules/dates';
import { findKey, loadPracticeChest } from '../../data/practiceChest';
import { MENTOR_NO_ANIMALS } from '../../rules/practice';
import type { BaseMode, CreatureKind } from '../../model/ids';
import { cx } from '../../ui/cx';

const HARBORS: { harbor: BaseMode; title: string }[] = [{ harbor: 'easy', title: 'Bay practice' }, { harbor: 'hard', title: 'Open Sea practice' }];
const TOTAL = HARBORS.reduce((n, h) => n + practiceShelf(h.harbor).length, 0);

export function PracticeChest() {
  const chest = loadPracticeChest(); // read each time it's drawn, so a new find shows straight away
  const found = HARBORS.reduce((n, h) => n + practiceShelf(h.harbor).filter((k) => chest[findKey(h.harbor, k)]).length, 0);
  const [open, setOpen] = useState(false);
  const closeChest = useCallback(() => setOpen(false), []);
  const box = useClickAway<HTMLDivElement>(open, closeChest);
  const firstFound = HARBORS.flatMap((h) => practiceShelf(h.harbor).map((kind) => ({ harbor: h.harbor, kind }))).find((p) => chest[findKey(p.harbor, p.kind)]);
  const [picked, setPicked] = useState<{ harbor: BaseMode; kind: CreatureKind }>(firstFound ?? { harbor: 'easy', kind: practiceShelf('easy')[0] });
  const { harbor: pickedHarbor, kind: pickedKind }: { harbor: BaseMode; kind: CreatureKind } = picked;
  const find = chest[findKey(pickedHarbor, pickedKind)];
  const name = CREATURE_NAMES[pickedKind];
  const score = practiceScoreOf(pickedHarbor, pickedKind);
  const where = HARBORS.find((h) => h.harbor === pickedHarbor)!.title;
  return (
    <div className="chest-pick" ref={box}>
      <button type="button" className="outline-btn chest-pick__btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        <ChestDrawing /> <span className="visually-hidden">Practice chest:</span> {found} of {TOTAL}
      </button>
      {open && (
        <section className="training-card chest-shelf practice-chest" aria-label="Practice chest">
          <h2>Practice chest</h2>
          <div className="chest-shelf__why" aria-live="polite">
            {find ? (
              <>
                <p><b>{name}: found in {find.score}.</b></p>
                <p className="chest-shelf__games">{where}, first on {formatDate(find.on, false)}.</p>
              </>
            ) : (
              <p><b>{name}: not found yet.</b> {score === null ? 'An unusual visitor, only ever seen in Practice.' : `A practice win that scores ${score} brings it.`}</p>
            )}
          </div>
          <p className="practice-chest__note">{MENTOR_NO_ANIMALS}</p>
          {HARBORS.map(({ harbor, title }) => (
            <div key={harbor}>
              <h3 className="practice-chest__title">{title}</h3>
              <ul className="practice-chest__grid">
                {practiceShelf(harbor).map((kind) => {
                  const has = !!chest[findKey(harbor, kind)];
                  const colors = crossoverIn(harbor, kind) ? PRACTICE_COLORS[harbor][kind] : undefined;
                  const isPicked = pickedHarbor === harbor && pickedKind === kind;
                  return (
                    <li key={kind}>
                      <button type="button" className={cx('chest-shelf__pick', isPicked && 'is-picked')} aria-pressed={isPicked}
                        aria-label={`${CREATURE_NAMES[kind]}, ${has ? 'found' : 'not found yet'}`} onClick={() => setPicked({ harbor, kind })}>
                        <Creature kind={kind} harbor={harbor} colors={colors} look={has ? 'color' : 'locked'} size={0.9} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
