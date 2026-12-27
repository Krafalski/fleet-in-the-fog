// "This game": Show my guesses, Copy result (a spoiler-free grid for the day's thread), and, after an Open Sea
// game, Review with the pilot (screens/training).
// Quiet mode (tips.ts): the key to the share marks appears once you've copied, and stays for the rest of this board.
import { useState } from 'react';
import { loadPrefs, savePrefs } from '../../../data/prefs';
import { SHARE_MARKS, shareText } from '../../../rules/share';
import { Description } from '../../../game-pieces/Description';

// onCopied: the result was copied (the harbor's parrot flies in). onReview: left out where there's no review.
type Props = { boardId: string; share: Parameters<typeof shareText>[0]; onShowGuesses?: () => void; onCopied?: () => void; onReview?: () => void };

export function ThisGame({ boardId, share, onShowGuesses, onCopied, onReview }: Props) {
  const [copied, setCopied] = useState(false);
  const [keyShown, setKeyShown] = useState(() => loadPrefs().shareKeyFor === boardId);
  async function copyResult() {
    if (!keyShown) { setKeyShown(true); savePrefs({ ...loadPrefs(), shareKeyFor: boardId }); }
    const text = shareText(share);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Older browsers: copy through a hidden text box.
      const box = document.createElement('textarea');
      box.value = text;
      document.body.appendChild(box);
      box.select();
      document.execCommand('copy');
      box.remove();
    }
    setCopied(true);
    onCopied?.();
    window.setTimeout(() => setCopied(false), 2000);
  }
  return (
    <div className="day-panel__group">
      <h3 className="day-panel__label">This game</h3>
      <div className="day-panel__row">
        {onShowGuesses && <button type="button" className="outline-btn" onClick={onShowGuesses}>Show my guesses</button>}
        <button type="button" className="outline-btn share-btn" onClick={copyResult}>{copied ? 'Copied!' : 'Copy result'}</button>
      </div>
      {onReview && (
        <div className="review-offer">
          <button type="button" className="primary-btn" onClick={onReview}>Review with the pilot</button>
          <p>See how Knuth would have played from your clues.</p>
        </div>
      )}
      {/* In quiet mode the key waits until Copy result is pressed, then stays for this board. */}
      <Description className="share-key" show={keyShown}>
        Paste it in a comment. No spoilers: {SHARE_MARKS.exact} right spot · {SHARE_MARKS.near} wrong spot · {SHARE_MARKS.miss} not in the fleet
      </Description>
    </div>
  );
}
