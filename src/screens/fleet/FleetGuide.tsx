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
                  <p>Win either daily game to grow your streak and earn boats. New boats arrive on days 1, 2, 3, 7, 10, 14, 21, and 30, then about once a month.</p>
                  <p>Each boat has a Bay look and an Open Sea look. To unlock a look, meet that boat’s win requirement in that game and its streak requirement. Streak requirements never exceed 30 days. Once you have both looks, tap the boat to choose which one sails in your harbor.</p>
                  <p>If your streak breaks, you keep your boats and win totals. Build another 30-day streak to continue collecting. After a full year of wins, you can earn gold Bay boats and jewel-toned Open Sea boats.</p>
                </div>
              </section>
              <section>
                <span className="rules-card__icon"><Creature kind="dolphin" size={0.9} /></span>
                <div>
                  <h3>Streak repairs</h3>
                  <p>Repairs protect your streak when you miss a day. You earn them after 4, 25, and 52 total days played, then every 30 days after that. They are based on total days played—not your current streak—so you can keep earning them after a break. Later repairs can cover up to three missed days.</p>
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
