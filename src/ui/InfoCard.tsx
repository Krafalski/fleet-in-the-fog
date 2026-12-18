// A card with a picture on the left and a title and a line of text on the right: the sightings, the stores,
// the settings. It lights up (is-lit) when earned or switched on. art is hidden (kept in place) until found.
// With onClick it is one big button (with pressed, an on/off button); with switchOn an on/off switch; otherwise a plain card.
// children go under the text (a plain card only: e.g. the Light / Dark / Auto pills).
import type { ReactNode } from 'react';
import { useScrollTo } from './useScrollTo';
import { cx } from './cx';

type Props = {
  art: ReactNode;
  title: ReactNode;
  line?: ReactNode;
  lit?: boolean;
  artHidden?: boolean;
  variant?: string;
  id?: string;
  onClick?: () => void;
  switchOn?: boolean;
  focused?: boolean;    // opened right at this card: scrolled to the middle of the screen and highlighted
  pressed?: boolean;    // with onClick: an on/off button (aria-pressed), e.g. a rare sighting's move
  children?: ReactNode;
};

export function InfoCard({ art, title, line, lit = false, artHidden = false, variant, id, onClick, switchOn, pressed, focused = false, children }: Props) {
  const cardRef = useScrollTo<HTMLDivElement>(focused, 'center');
  const buttonRef = useScrollTo<HTMLButtonElement>(focused, 'center');
  const cls = cx('info-card', variant && `info-card--${variant}`, lit && 'is-lit', onClick && 'info-card--tap', focused && 'is-focus');
  const inside = (
    <>
      <span className={cx('info-card__art', artHidden && 'is-locked')}>{art}</span>
      <span className="info-card__text">
        <strong>{title}</strong>
        {line !== undefined && <span className="info-card__line">{line}</span>}
      </span>
    </>
  );
  if (onClick) {
    return (
      <button type="button" ref={buttonRef} id={id} className={cls} onClick={onClick}
        role={switchOn !== undefined ? 'switch' : undefined} aria-checked={switchOn} aria-pressed={pressed}>
        {inside}
      </button>
    );
  }
  return <div ref={cardRef} id={id} className={cls}>{inside}{children}</div>;
}
