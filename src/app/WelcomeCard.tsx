// The welcome card that sits over the game when today's puzzle hasn't been played yet.
// Front: the date, "Can you find today's fleet?", four ships in color in the fog, your streak and the next boat
// (only once you have a streak), and Play.
// "Help" flips the card to the rules; "Back" flips it back. Play fades the card away.
import { useEffect, useState } from 'react';
import { api } from '../data/api';
import { STEPS, stepKey } from '../rules/badges';
import type { BoatLook, Step } from '../model/fleet';
import { RulesCard } from '../game-pieces/RulesCard';
import { Boat, type BoatKind } from '../art/Boat';
import { formatDate } from '../rules/dates';
import { HelpRules } from '../game-pieces/HelpRules';
import { Dialog } from '../ui/Dialog';

// A fixed, made-up fleet in the fog, four different ships in color, so the picture never hints at the real answer.
const GHOSTS = ['schooner', 'mailboat', 'junk', 'fisher'] as const;

type StreakLine = { streak: number; next: Step | null };

// The next boat to show: from whichever track (Bay or Open Sea) the player is further along in, so it's the
// next new boat, never one they've already earned in the other track. A tie shows the Bay boat (its colors are
// the ones people expect). null once every look is in.
function nextBoat(looksEarned: Record<string, string>): Step | null {
  const options = (['bay', 'sea'] as const)
    .map((track) => STEPS.find((st) => st.track === track && !looksEarned[stepKey(st)]))
    .filter((st): st is Step => !!st)
    .map((st) => ({ st, along: STEPS.indexOf(st) - STEPS.findIndex((x) => x.track === st.track) }));
  options.sort((a, b) => b.along - a.along); // stable: Bay stays first on a tie
  return options[0]?.st ?? null;
}

// "a Canoe", "an Outrigger", "a Raft in gold".
function boatName(st: Step): string {
  const name = st.year === 2 ? `${st.name} in ${st.look === 'gold' ? 'gold' : 'jewel tones'}` : st.name;
  return `${/^[AEIOU]/i.test(name) ? 'an' : 'a'} ${name}`;
}

// startOn: 'rules' when opened from the message-in-a-bottle button during a game.
export function WelcomeCard({ today, onPlay, startOn = 'front' }: { today: string; onPlay: () => void; startOn?: 'front' | 'rules' }) {
  const [page, setPage] = useState<'front' | 'rules'>(startOn);
  const [leaving, setLeaving] = useState(false);
  // Your streak and the next boat. A new player sees nothing; after a missed day it says a new streak starts
  // today (never that the old one broke).
  const [streak, setStreak] = useState<StreakLine | null>(null);
  useEffect(() => {
    let live = true;
    api.loadProgress(today).then((p) => {
      if (!live) return;
      // A brand-new player sees nothing here: there's enough to learn already.
      const playedBefore = p.wins.bay + p.wins.sea > 0 || Object.keys(p.looksEarned).length > 0;
      if (p.streak < 1 && !playedBefore) return;
      setStreak({ streak: p.streak, next: nextBoat(p.looksEarned) });
    }).catch(() => {});
    return () => { live = false; };
  }, [today]);
  function play() {
    setLeaving(true);
    window.setTimeout(onPlay, 400); // matches the fade in app.css
  }

  // Help: the same card as How to build your fleet (title + silver compass, scrolling middle, pinned buttons,
  // tap outside to close).
  if (page === 'rules') {
    const fromGame = startOn === 'rules'; // opened from the bottle during a game
    return (
      <RulesCard
        title="How to play"
        metal="silver"
        today={today}
        onClose={fromGame ? onPlay : () => setPage('front')}
        foundText="Thanks for reading. It's in your fleet now."
        footer={fromGame ? (
          <button type="button" className="primary-btn primary-btn--small" onClick={onPlay}>Back to the game</button>
        ) : (
          <div className="rules-card__buttons">
            <button type="button" className="link-btn" onClick={() => setPage('front')}>Back</button>
            <button type="button" className="primary-btn primary-btn--small" onClick={onPlay}>Play</button>
          </div>
        )}
      >
        <HelpRules />
      </RulesCard>
    );
  }

  return (
    <Dialog labelledBy="intro-title" variant="welcome" cardClass="intro__card" overlayClass={`intro${leaving ? ' intro--leaving' : ''}`}>
        {page === 'front' ? (
          <>
            <p className="intro__date">{formatDate(today)}</p>
            <h2 id="intro-title">Can you find today's fleet?</h2>

            <div className="intro__fog" aria-hidden="true">
              <span className="cloud intro__cloud intro__cloud--left" />
              <span className="cloud intro__cloud intro__cloud--right" />
              <div className="intro__ghosts">
                {GHOSTS.map((kind, i) => <Boat key={i} kind={kind} size={1.15} />)}
              </div>
            </div>

            {streak && (
              <div className="intro__streak">
                {streak.next && <Boat kind={streak.next.kind as BoatKind} look={streak.next.look as BoatLook} size={1.15} />}
                <p>
                  {streak.streak > 0 ? <><b>{streak.streak}-day streak</b> · keep sailing</> : 'A new streak starts today'}
                  {streak.next && <><br /><span className="intro__next">to earn {boatName(streak.next)}</span></>}
                </p>
              </div>
            )}

            <button type="button" className="primary-btn intro__play" onClick={play} autoFocus>Play</button>
            <button type="button" className="link-btn" onClick={() => setPage('rules')}>How to play</button>
          </>
        ) : null}
    </Dialog>
  );
}
