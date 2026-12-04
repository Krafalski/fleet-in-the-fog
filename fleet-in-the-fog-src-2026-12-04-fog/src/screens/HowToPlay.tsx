// How to play as its own screen (the message in a bottle), so it works like Harbor log and Your fleet:
// the shared top bar stays above it, and you leave the same way as from any screen. Reading it a while
// still finds the silver compass, as the card did. (The welcome card's own "How to play" stays a card.)
import { RulesCard } from '../components/RulesCard';
import { HowToPlayRules } from '../components/IntroModal';

export function HowToPlay({ today, onBack }: { today: string; onBack: () => void }) {
  return (
    <main className="screen help">
      <RulesCard
        page
        title="How to play"
        metal="silver"
        today={today}
        onClose={onBack}
        foundText="Thanks for reading. It's in your fleet now."
        footer={<button type="button" className="primary-btn primary-btn--small" onClick={onBack}>Back to the game</button>}
      >
        <HowToPlayRules />
      </RulesCard>
    </main>
  );
}
