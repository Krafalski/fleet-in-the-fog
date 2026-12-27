// Our solutions: the result line and badges, then both games as anchors only (no spoilers), until Reveal guesses.
import { useState } from 'react';
import { TrainingBoards } from './TrainingBoards';
import { complete, type GameScores } from './SummaryCard';
import { luckLine, shapeOf } from '../../rules/solver/explain';
import type { ReviewRow } from '../../rules/solver/fromGame';
import { slotsOf } from '../../rules/reducer';
import { TreasureDrawing } from '../../art/Treasures';
import { TREASURES, treasureList, type Treasure } from '../../rules/treasures';
import type { GameState } from '../../model/game';

type Props = {
  game: GameState; helperName: string; scores: GameScores;
  found: Treasure[] | null; // this game's treasures, or null while Knuth plays
  yourRows: ReviewRow[]; helperRows: ReviewRow[]; helperSteps: number | null; // the helper's own game (null steps while it plays)
};

export function EndCard({ game, helperName, yourRows, helperRows, helperSteps, scores, found }: Props) {
  const [revealed, setRevealed] = useState(false);
  const steps = game.guesses.length;
  const you = complete(scores.you), own = complete(scores.own);
  const luck = you && own ? luckLine(you, own, helperName) : null;
  return (
    <>
      <section className="training-card end-card" aria-labelledby="end-title">
        <h2 id="end-title">{game.status === 'won' ? `You found it in ${steps}.` : 'The fleet slipped away.'} {helperName} needed {helperSteps ?? '—'}.</h2>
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
      <TrainingBoards yourRows={yourRows} slots={slotsOf(game)}
        helperTitle={`${helperName}'s own game`} helperRows={helperRows} look={revealed ? 'ships' : 'anchors'} />
      <button type="button" className="outline-btn end-card__reveal" aria-pressed={revealed} onClick={() => setRevealed(!revealed)}>
        {revealed ? 'Hide guesses' : 'Reveal guesses'}
      </button>
    </>
  );
}

const foundLine = (found: Treasure[]) => (found.length
  ? `You found ${treasureList(found)}. ${found.length === 1 ? "It's" : "They're"} in your chest. Come back after your next Open Sea for more treasure.`
  : 'No treasure this time. Come back after your next Open Sea for more.');
