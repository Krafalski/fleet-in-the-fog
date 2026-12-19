// How to build your fleet: the rules for animals, boats, repairs and Spyglasses, in one card.
// Reading it for a while finds the gold compass.
import { Boat } from '../../art/Boat';
import { Creature } from '../../art/Creature';
import { Spyglass } from '../../art/Spyglass';
import { RulesCard } from '../../game-pieces/RulesCard';

export function FleetGuide({ today, onClose, onFound }: { today: string; onClose: () => void; onFound: () => void }) {
  return (
    <RulesCard
      title="How to build your fleet"
      metal="gold"
      today={today}
      onClose={onClose}
      onFound={onFound}
      foundText="Thanks for reading. Now you know your bearings."
      footer={<button type="button" className="primary-btn primary-btn--small" onClick={onClose}>Got it</button>}
    >
              <section>
                <span className="rules-card__icon"><Creature kind="whale" size={0.9} /></span>
                <div>
                  <h3>Animal sightings</h3>
                  <p>Every win brings an animal sighting based on your score: guesses plus hints. Lower scores reveal rarer animals.</p>
                </div>
              </section>
              <section>
                <span className="rules-card__icon"><Boat kind="canoe" size={0.9} /></span>
                <div>
                  <h3>Boats</h3>
                  <p>Win a daily game to earn boats. Your first 60 days are streak days: new boats arrive on days 1, 2, 3, 7, 10, 14, 21, 30 and 45 in a row.</p>
                  <p>After that, the streak is for bragging rights. Each new boat comes 30 wins after the one before it, in that game, so a missed day just means it waits for you. Wins on the day itself count; the Harbor log has rewards of its own.</p>
                  <p>Each boat has a Bay look and an Open Sea look, earned in their own games (the Open Sea's streak boats come a day after the Bay's). Once you have both, tap the boat to choose which one sails in your harbor.</p>
                  <p>The Golden galleon marks a full year. After it, the boats come back in gold for the Bay and jewel tones for the Open Sea.</p>
                </div>
              </section>
              <section>
                <span className="rules-card__icon"><Creature kind="dolphin" size={0.9} /></span>
                <div>
                  <h3>Streak repairs</h3>
                  <p>Repairs protect your streak in your first 60 days. You earn one after 4, 25 and 40 days played, and each mends one missed day.</p>
                  <p>After 60 days the streak no longer holds boats back, so repairs retire. Each one you haven't used becomes a golden Spyglass.</p>
                </div>
              </section>
              <section>
                <span className="rules-card__icon"><Spyglass size={0.9} /></span>
                <div>
                  <h3>Golden Spyglasses</h3>
                  <p>In Open Sea, a Spyglass finds and locks in one correctly placed ship. Each new boat brings two golden Spyglasses, which are free to use. Without one, using a Spyglass adds 2 points to your score.</p>
                </div>
              </section>
    </RulesCard>
  );
}
