// The two earned cards on the results: the animal this score brings, and a boat (a new one, flipping through
// several when a day brought more than one; the ghost ship after a loss; or the next boat, greyed, with what it
// still needs). A streak repair takes the boat's place when one is offered.
import { useEffect, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { cx } from '../../../ui/cx';
import { Boat } from '../../../art/Boat';
import { Buoy } from '../../../art/Buoy';
import { Creature } from '../../../art/Creature';
import { creatureName } from '../../../rules/creatures';
import { stepKey } from '../../../rules/badges';
import type { NewStepCard, NextBoatCard } from '../../../rules/boatCards';
import { EarnedCard, EarnedText } from './EarnedCard';
import { TreasureSpill } from './TreasureSpill';
import type { BaseMode, CreatureKind, BadgeKind } from '../../../model/ids';
import type { Step, BoatLook } from '../../../model/fleet';

// The animals (and boats) are the stars of the results, so they're drawn big: 2.8× (112px wide). The picture box in
// results.css (.earned__art) is sized to match.
export const ART_SIZE = 2.8;


// The boats flip by themselves: every AUTO_FLIP_MS, for AUTO_FLIP_ROUNDS times around.
const AUTO_FLIP_MS = 3200;
const AUTO_FLIP_ROUNDS = 3;
const SAIL_OUT_MS = 320; // how long a boat takes to sail off the card before the next one sails in

// On a loss, the animal's card shows the buttercup urchin, who comes to keep you company (art/Urchins.tsx).
const LOSS_FRIEND: CreatureKind = 'buttercupurchin';

type Props = {
  boxRef: RefObject<HTMLDivElement | null>;
  minHeight?: number;               // after a repair: keep the cards' height, so the page doesn't shift
  won: boolean;
  animalStill?: boolean;            // a boat was won too: the animal stays still (see ResultsPanel)
  creature: CreatureKind;
  harbor: BaseMode;                 // which game: the Open Sea draws some animals its own way
  sightedLine: string;
  repair: ReactNode;                // the repair card, when there is one
  steps: Step[];                    // boat looks this game earned, biggest first
  cardFor: (step: Step) => NewStepCard; // its label (New boat / New look) and what earned it
  ghost: { kind: string; name: string; look: BoatLook } | null;
  quiet: NextBoatCard | null;
  onOpenFleet: (kind: string) => void;
};

export function EarnedCards({ boxRef, minHeight, won, animalStill = false, creature, harbor, sightedLine, repair, steps, cardFor, ghost, quiet, onOpenFleet }: Props) {
  // More than one step on the same day (a new boat and new colors, say): flip through them, biggest first.
  const [stepAt, setStepAt] = useState(0);
  const newStep = steps[Math.min(stepAt, steps.length - 1)];   // the one on the card
  // Each flip sails the boat out (to the left going forward, like ships heading home) and the next one in.
  // With two or more, it flips by itself a few times so nobody misses them, and stops for good the moment
  // the player touches the card. Never on its own with "reduce motion" on.
  const [sail, setSail] = useState<'' | 'out-left' | 'out-right' | 'in-right' | 'in-left'>('');
  const sailTimer = useRef<number | undefined>(undefined);
  const [autoFlip, setAutoFlip] = useState(true);
  // The first boat on the card sails in fast with a wake, stretched by its speed, and squashes as it stops.
  // Flipping to the next boat uses the plain sail in and out instead.
  const [arriving, setArriving] = useState(true);
  const flip = (by: number, byHand = true) => {
    setArriving(false);
    if (byHand) setAutoFlip(false);
    window.clearTimeout(sailTimer.current);
    setSail(by > 0 ? 'out-left' : 'out-right');
    sailTimer.current = window.setTimeout(() => {
      setStepAt((i) => (i + by + steps.length) % steps.length);
      setSail(by > 0 ? 'in-right' : 'in-left');
    }, SAIL_OUT_MS);
  };
  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!autoFlip || steps.length < 2 || reduced) return;
    let flips = 0;
    const timer = window.setInterval(() => {
      flips += 1;
      flip(1, false);
      if (flips >= steps.length * AUTO_FLIP_ROUNDS) { window.clearInterval(timer); setAutoFlip(false); } // ends back on the first
    }, AUTO_FLIP_MS);
    return () => window.clearInterval(timer);
  }, [autoFlip, steps.length]);
  useEffect(() => () => window.clearTimeout(sailTimer.current), []);
  const swipeFrom = useRef<number | null>(null);
  const swiped = useRef(false); // a swipe ends in a click; this keeps it from opening the fleet

  return (
    <div className="earned" ref={boxRef} style={minHeight ? { minHeight } : undefined}>
        {won ? (
          <EarnedCard variant="animal" lit still={animalStill} onOpen={() => onOpenFleet(creature)}
            art={<Creature kind={creature} harbor={harbor} size={ART_SIZE} />} title={creatureName(creature, harbor)} line={sightedLine} />
        ) : (
          <EarnedCard variant="animal" lit onOpen={() => onOpenFleet(LOSS_FRIEND)}
            art={<Creature kind={LOSS_FRIEND} size={ART_SIZE} />} title={creatureName(LOSS_FRIEND, harbor)} line="A sea urchin came by to keep you company." />
        )}
        {repair ? repair : newStep ? (
          <div className="earned__slot earned__slot--tap is-lit"
            onKeyDown={(e) => { if (steps.length > 1 && e.key === 'ArrowRight') flip(1); if (steps.length > 1 && e.key === 'ArrowLeft') flip(-1); }}
            onPointerDown={(e) => { swipeFrom.current = e.clientX; setAutoFlip(false); }}
            onPointerUp={(e) => { const from = swipeFrom.current; swipeFrom.current = null; if (from !== null && steps.length > 1 && Math.abs(e.clientX - from) > 30) { swiped.current = true; flip(e.clientX < from ? 1 : -1); } }}>
            <button type="button" className="earned__open" onClick={() => { if (swiped.current) { swiped.current = false; return; } onOpenFleet(newStep.kind); }}>
              <span className={cx('earned__art earned__sail', arriving && 'is-arriving')} data-sail={sail || undefined}>
                {arriving && (
                  <svg className="earned__wake" viewBox="0 0 120 16" width="120" height="16" aria-hidden="true">
                    <path d="M0 6 Q 15 2 30 6 T 60 6 T 90 6 T 120 6" />
                    <path d="M10 12 Q 25 8 40 12 T 70 12 T 100 12" />
                  </svg>
                )}
                <Boat key={stepKey(newStep)} kind={newStep.kind as BadgeKind} look={newStep.look} size={ART_SIZE} />
                {newStep.kind === 'galleon' && newStep.look === 'color' && <TreasureSpill key={stepKey(newStep)} />}
              </span>
              <EarnedText className="earned__sail" sail={sail || undefined} tag={cardFor(newStep).tag} title={newStep.name} line={cardFor(newStep).line} />
            </button>
            {steps.length > 1 && (
                <span className="earned__flip">
                  <button type="button" aria-label="Previous" onClick={() => flip(-1)}><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M12.5 4.5 L7 10 L12.5 15.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
                  {stepAt + 1} of {steps.length}
                  <button type="button" aria-label="Next" onClick={() => flip(1)}><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M7.5 4.5 L13 10 L7.5 15.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
                </span>
            )}
          </div>
        ) : ghost ? (
          <EarnedCard lit onOpen={() => onOpenFleet(ghost.kind)}
            art={<span className="earned__ghost"><Boat kind={ghost.kind as BadgeKind} look={ghost.look} size={ART_SIZE} /></span>} title={ghost.name} line="Drifted in with the fog" />
        ) : quiet ? (
          <EarnedCard onOpen={() => onOpenFleet(quiet.kind)}
            art={<span className="earned__next"><Boat kind={quiet.kind as BadgeKind} look="locked" size={ART_SIZE} />
              {quiet.toGo !== null && <Buoy toGo={quiet.toGo} size={1.3} />}</span>} title={quiet.title} line={quiet.line} />
        ) : null}
    </div>
  );
}
