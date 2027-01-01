// Our solutions: the result line and badges, then both whole games, ships showing (your own rows are no secret), then
// the race to the fleet.
import { TrainingBoards } from './TrainingBoards';
import { RaceCard } from './RaceCard';
import { complete, type GameScores } from './SummaryCard';
import { luckLine, shapeOf } from '../../rules/solver/explain';
import { stepsOf, type ReviewRow } from '../../rules/solver/fromGame';
import { slotsOf } from '../../rules/reducer';
import { TreasureDrawing } from '../../art/Treasures';
import { TREASURES, treasureList, type Treasure } from '../../rules/treasures';
import type { GameState } from '../../model/game';
import type { HintCount } from '../../rules/hintCount';

type Props = {
  game: GameState; helperName: string; scores: GameScores;
  found: Treasure[] | null; // this game's treasures, or null while Knuth plays
  yourRows: ReviewRow[]; helperRows: ReviewRow[]; helperSteps: number | null; // the helper's own game (null steps while it plays)
  hints: HintCount[] | null; // the hints used on each row, when the game used any
};

export function EndCard({ game, helperName, yourRows, helperRows, helperSteps, scores, found, hints }: Props) {
  const steps = stepsOf(game);
  const you = complete(scores.you), own = complete(scores.own);
  const luck = you && own ? luckLine(you, own, helperName) : null;
  return (
    <>
      <section className="training-card end-card" aria-labelledby="end-title">
        <h2 id="end-title">{game.status === 'won' ? `You found it in ${steps}.` : 'The fleet slipped away.'} {helperName} needed {helperSteps === null ? '—' : stepsOf(game, helperSteps)}.</h2>
        {/* The treasures: what this review found, bright; the rest faded, so you can see what's left to find. */}
        <ul className="end-card__badges" aria-label="Treasures">
          {TREASURES.map((t) => {
            const has = !!found?.includes(t.kind);
            return (
              <li key={t.kind} className={has ? 'is-found' : 'is-unfound'}>
                <TreasureDrawing kind={t.kind} size={40} />
                <span>{t.badge}</span>
                <span className="visually-hidden">{has ? ': found' : ': not this time'}</span>
              </li>
            );
          })}
        </ul>
        {found && <p className="training-card__line">{foundLine(found)}</p>}
        {helperRows[0]?.ships && <p className="training-card__line">{helperName} opened with {shapeOf(helperRows[0].ships).toLowerCase()}.</p>}
        {luck && <p className="training-card__line">{luck}</p>}
      </section>
      <TrainingBoards yourRows={yourRows} slots={slotsOf(game)} hints={hints}
        helperTitle={`${helperName}'s own game`} helperRows={helperRows} />
      <RaceCard helperName={helperName} yourRows={yourRows} helperRows={helperRows} slots={slotsOf(game)} />
    </>
  );
}

const foundLine = (found: Treasure[]) => (found.length
  ? `You found ${treasureList(found)}. ${found.length === 1 ? "It's" : "They're"} in your chest. Come back after your next Open Sea for more treasure.`
  : 'No treasure this time. Come back after your next Open Sea for more.');
