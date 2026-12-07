import { AnchorMark, MiniAnchor } from '../art/Anchors';
import { cx } from '../ui/cx';
// What the marks mean. One set of words for both modes, used by the game's legend and by Help:
// only the marks change (Bay: anchors under each ship; Open Sea: small anchors and dots at the end of the row).

export const LEGEND_TEXT = {
  exact: 'Right ship, right spot',
  near: 'Right ship, wrong spot',
  none: 'Not in the fleet',
} as const;

export function LegendKeys({ perSpot, size = 18, keyClass = 'legend__key' }: { perSpot: boolean; size?: number; keyClass?: string }) {
  return perSpot ? (
    <>
      <span className={keyClass}><AnchorMark kind="exact" size={size} />{LEGEND_TEXT.exact}</span>
      <span className={keyClass}><AnchorMark kind="near" size={size} />{LEGEND_TEXT.near}</span>
      <span className={cx(keyClass, 'legend__none')}>No anchor: {LEGEND_TEXT.none.toLowerCase()}</span>
    </>
  ) : (
    <>
      <span className={keyClass}><i className="mini-anchor mini-anchor--exact"><MiniAnchor /></i>{LEGEND_TEXT.exact}</span>
      <span className={keyClass}><i className="mini-anchor mini-anchor--near"><MiniAnchor /></i>{LEGEND_TEXT.near}</span>
      <span className={cx(keyClass, 'legend__none')}><i className="legend__dot"><span className="peg peg--miss" /></i>Dot: {LEGEND_TEXT.none.toLowerCase()}</span>
    </>
  );
}
