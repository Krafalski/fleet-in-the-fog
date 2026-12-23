// Your fleet: averages, animal sightings, the streak fleet (the harbor), the ship's stores, rare sightings and
// settings. Harbor shows everything; Still to find lists only what hasn't been found yet.
// Opened from a card on the results, it jumps straight to that animal, boat or rare sighting.
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Trophy } from '../../art/Trophy';
import { InfoCard } from '../../ui/InfoCard';
import { PillGroup } from '../../ui/PillGroup';
import { BADGES, TROPHY_STEPS } from '../../rules/badges';
import { newestBoat, nextHarborBoat } from '../../rules/boatCards';
import { creatureName } from '../../rules/creatures';
import { ladderOf } from '../../rules/sightings';
import { formatDate } from '../../rules/dates';
import { useFleetData } from './hooks/useFleetData';
import { boatLooks } from './boatLooks';
import { FleetGuide } from './FleetGuide';
import { Averages } from './Averages';
import { StillToFind } from './StillToFind';
import { AnimalSightings } from './AnimalSightings';
import { StreakFleet } from './StreakFleet';
import { ShipsStores } from './ShipsStores';
import { RARE_KINDS, RareSightings, rareItemsFrom } from './RareSightings';
import { WeeklyVisitors } from './WeeklyVisitors';
import { Settings } from './Settings';
import type { Sighting } from './fleetTypes';

// Two taps on the same boat closer together than this count as a double tap.
const DOUBLE_TAP_MS = 400;

// focus: an animal, boat or rare sighting to show first.
type Props = { today: string; focus?: string };

export function FleetScreen({ today, focus }: Props) {
  const { progress, loaded, stats, todaySighted, repairStreak, repairDone, chooseLook, foundCompass } = useFleetData(today);
  const boats = boatLooks(progress);
  const [showAll, setShowAll] = useState(false);   // Still to find
  const viewSwitchRef = useRef<HTMLDivElement>(null);
  // The screen keeps at least the height it had when the view switched, so the shorter view can't pull the page up.
  const [keepHeight, setKeepHeight] = useState<number | undefined>(undefined);
  function switchView(all: boolean) {
    const main = viewSwitchRef.current?.closest('main');
    const top = viewSwitchRef.current?.getBoundingClientRect().top ?? 0;
    flushSync(() => { setKeepHeight(main?.offsetHeight); setShowAll(all); });
    window.scrollBy(0, (viewSwitchRef.current?.getBoundingClientRect().top ?? 0) - top);
  }
  const [rulesOpen, setRulesOpen] = useState(false); // How to build your fleet

  const focusIsBoat = !!focus && BADGES.some((b) => b.kind === focus);
  const focusIsRare = !!focus && RARE_KINDS.includes(focus);
  // Opened from a card on the results: once the fleet has loaded, jump (no sliding) so that section's heading sits
  // at the top, with the animal or boat already picked; a rare sighting is centered and highlighted.
  const focusAnimal = !!focus && !focusIsBoat && !focusIsRare;

  // The boat whose card shows. One tap picks it; a quick second tap switches it to its next earned look.
  // Until the player taps one, it's the boat they came for, else the newest boat earned, else the paper boat
  // (a new player sees how to earn the first one).
  const [tapped, setPicked] = useState<string | null>(focusIsBoat ? focus! : null);
  const newest = newestBoat(progress.badges);
  const picked = tapped ?? newest ?? BADGES[0].kind;
  const lastTap = useRef({ kind: '', at: 0 });
  function tapBoat(kind: string) {
    const now = Date.now();
    const isDouble = lastTap.current.kind === kind && now - lastTap.current.at < DOUBLE_TAP_MS;
    lastTap.current = { kind, at: isDouble ? 0 : now };
    setPicked(kind);
    const next = isDouble ? boats.nextLook(kind) : null;
    if (next) chooseLook(kind, next);
  }
  const current = BADGES.find((b) => b.kind === picked) ?? BADGES[0];

  // One animal per winning score (guesses + hints), on each game's own ladder (rules/sightings.ts).
  const sightings: Sighting[] = (['easy', 'hard'] as const).flatMap((harbor) => ladderOf(harbor).map(({ score, kind, orMore }) => {
    const count = stats.sightings[harbor][score] ?? 0;
    return { id: `${harbor}-${kind}`, kind, harbor, name: creatureName(kind, harbor), how: orMore ? `Score ${score} or more` : `Score ${score}`, count, got: count > 0 };
  }));

  // The Fleet Admiral cup: at the top of the harbor once earned, last on the screen until then.
  const { trophy } = progress;
  const trophyCard = (
    <InfoCard variant="trophy" lit={!!trophy} art={<Trophy size={1.1} locked={!trophy} />} title="Fleet Admiral"
      line={trophy ? `You are the fleet. Earned ${formatDate(trophy, false)}.`
        : `Earn every boat in all four looks: Bay and Open Sea, year 1 and year 2. ${boats.looksDone} of ${TROPHY_STEPS} so far.`} />
  );

  return (
    <main className="screen fleet" style={keepHeight ? { minHeight: keepHeight } : undefined}>
      <header className="screen-head">
        <div>
          <h2>Your fleet</h2>
          <p>{BADGES.filter((b) => boats.earnedOn(b.kind)).length} of {BADGES.length} boats in harbor</p>
        </div>
      </header>
      <button type="button" className="fleet__rules-link" onClick={() => setRulesOpen(true)}>How to build your fleet ⓘ</button>
      {rulesOpen && <FleetGuide today={today} onClose={() => setRulesOpen(false)} onFound={foundCompass} />}

      <Averages stats={stats} />

      {/* Switching views keeps the switch where it is on the screen: the page below changes length, and without this
          the browser would jump the scroll and the switch would seem to skip. */}
      <div ref={viewSwitchRef} className="fleet__view-switch">
        <PillGroup label="Fleet view" variant="segmented" value={showAll ? 'still' : 'harbor'} onChange={(v) => switchView(v === 'still')}
          options={[{ value: 'harbor', label: 'Harbor' }, { value: 'still', label: 'Still to find' }]} />
      </div>

      {showAll ? (
        <StillToFind sightings={sightings} badges={BADGES} earnedOn={boats.earnedOn} describe={boats.describe} lookOf={boats.lookOf} />
      ) : (
        <>
          {trophy && trophyCard}
          <AnimalSightings sightings={sightings} today={todaySighted} initial={focusAnimal ? focus : null} scrollHere={focusAnimal && loaded} />
          <StreakFleet badges={BADGES} next={nextHarborBoat(progress.badges)} streak={progress.streak} bestStreak={progress.bestStreak} wins={progress.wins} picked={picked} current={current}
            detail={boats.describe(current)} colorways={boats.colorways(current)}
            describe={boats.describe} lookOf={boats.lookOf} unlocked={boats.unlocked} onTapBoat={tapBoat} onChooseLook={chooseLook}
            scrollHere={focusIsBoat && loaded} />
        </>
      )}

      {/* Still to find lists only what hasn't been found: the stores show there until the first streak repair. */}
      {(!showAll || !progress.repairFound) && (
        <ShipsStores repairs={progress.repairs} offer={progress.repairOffer} nextRepairIn={loaded ? progress.nextRepairIn : undefined}
          onUseRepair={repairStreak} repairDone={repairDone} golden={progress.goldenSpyglasses} showSpyglass={!showAll}
          repairsDone={progress.repairsDone} />
      )}
      {!showAll && <RareSightings items={rareItemsFrom(progress)} compass={progress.compass} silverCompass={progress.silverCompass}
        focus={focusIsRare && loaded ? focus : null} />}
      {!showAll && progress.visitors && <WeeklyVisitors seen={progress.visitors} />}
      {!showAll && !trophy && trophyCard}
      {!showAll && <Settings />}
    </main>
  );
}
