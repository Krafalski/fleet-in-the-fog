// A rules card: "How to build your fleet" and "How to play" are both built from this, so they look and behave
// the same. The title has a compass beside it; only the middle scrolls; the buttons stay pinned at the bottom;
// tapping outside closes it. Keep it open long enough to read and you find its compass (gold or silver, once).
// After that the compass is just there (or, while COMPASS_ROLL_EVERY_OPEN is on, rolls in each time).
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '../api';
import { COMPASS_READ_MS, COMPASS_ROLL_DELAY_MS, COMPASS_ROLL_EVERY_OPEN, Compass } from '../Compass';

type Props = {
  title: string;
  metal: 'gold' | 'silver';
  today: string;
  onClose: () => void;
  onFound?: () => void; // the compass was just found
  foundText: string; // the note when it's found, after "You found a ... compass!"
  footer: ReactNode; // the pinned buttons at the bottom
  children: ReactNode; // the scrolling middle
  page?: boolean; // How to play as its own screen: no overlay, the page scrolls instead of the middle
};

export function RulesCard({ title, metal, today, onClose, onFound, foundText, footer, children, page = false }: Props) {
  // 'none': not found yet (the spot is blank); 'new': just found; 'had': found before.
  const [state, setState] = useState<'none' | 'new' | 'had'>(() => (api.hasCompass?.(metal) ? 'had' : 'none'));
  const [rolled, setRolled] = useState(state !== 'had' || !COMPASS_ROLL_EVERY_OPEN); // for 'had': wait a beat, then roll in

  useEffect(() => {
    if (state === 'had' && !rolled) {
      const t = window.setTimeout(() => setRolled(true), COMPASS_ROLL_DELAY_MS);
      return () => window.clearTimeout(t);
    }
    if (state !== 'none') return;
    const t = window.setTimeout(() => {
      api.findCompass(today, metal).then((found) => {
        setState(found ? 'new' : 'had');
        if (found) onFound?.();
      });
    }, COMPASS_READ_MS);
    return () => window.clearTimeout(t);
  }, [state, rolled, today, metal]); // eslint-disable-line react-hooks/exhaustive-deps

  const showCompass = state === 'new' || (state === 'had' && rolled);
  const rolling = state === 'new' || (state === 'had' && COMPASS_ROLL_EVERY_OPEN);
  const label = metal === 'silver' ? 'Your silver compass' : 'Your compass';

  const card = (
    <div className={`notes-modal__card rules-card${page ? ' rules-card--page' : ''}`} onClick={(e) => e.stopPropagation()}>
      <div className="rules-card__head">
        <h2>{title}</h2>
        {/* The compass's own spot: always there, so nothing moves. Blank until found. */}
        <span className={`rules-card__compass${state === 'new' ? ' is-new' : ''}`} aria-hidden={state === 'none'}>
          {showCompass && <span className={rolling ? 'compass-roll' : undefined}><Compass size={1} metal={metal} label={label} /></span>}
        </span>
      </div>
      <div className="rules-card__body">{children}</div>
      {state === 'new' && (
        <p className="rules-card__found" role="status"><strong>You found a {metal === 'silver' ? 'silver ' : ''}compass!</strong> {foundText}</p>
      )}
      {footer}
    </div>
  );
  if (page) return card;
  return (
    <div className="notes-modal" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      {card}
    </div>
  );
}
