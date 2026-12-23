// The ?harbor= preview page (previewUrl.ts): one harbor scene, in the tall frame and the wide one, side by side
// (or one under the other on a phone). Never saves anything.
import { useEffect, useState } from 'react';
import { applyHarborLight } from '../../app/harborLight';
import { HarborScene } from './HarborScene';
import { cycleCast, cycleSteps, type Preview, PREVIEW_OPTIONS } from './previewUrl';

const LOOK = { light: 'light', dusk: 'dark', storm: 'storm' } as const;

export function HarborPreview({ preview }: { preview: Preview }) {
  const { look, frames, notes, cycle, timer } = preview;
  useEffect(() => { if (look) applyHarborLight(LOOK[look]); }, [look]);
  // &cycle: step through every boat or animal, `timer` seconds each.
  const track = new URLSearchParams(window.location.search).get('game') === 'sea' ? 'sea' : 'bay';
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!cycle) return;
    const t = window.setInterval(() => setStep((n) => n + 1), timer * 1000);
    return () => window.clearInterval(t);
  }, [cycle, timer]);
  const cast = cycle ? cycleCast(preview.cast, cycle, step, track) : preview.cast;
  const steps = cycle ? cycleSteps(cycle, track) : [];
  const who = cast.kind === 'loss'
    ? ['the ghost ship', ...cast.awards]
    : [cast.animal && (cast.sighted > 1 ? `${cast.animal} × ${cast.sighted}` : cast.animal), ...cast.awards, cast.pier && `${cast.pier.kind} (${cast.pier.look})${cast.arriving ? ', sailing in' : ''} at the pier`,
        cast.next && `${cast.next.kind} (${cast.next.look}) in the fog`,
        cast.dolphins && (cast.dolphins.kind === 'medic' ? 'the rescue dolphin' : `${cast.dolphins.count} dolphins`), `${cast.fleet.length} ships`].filter(Boolean);
  return (
    <main className="harbor-preview">
      <p className="harbor-preview__note">Harbor preview · nothing is saved · {who.join(', ')}</p>
      {cycle && <p className="harbor-preview__note">{steps[step % steps.length]} · {(step % steps.length) + 1} of {steps.length} · every {timer} s</p>}
      {notes.map((n) => <p key={n} className="harbor-preview__note harbor-preview__note--warn">{n}</p>)}
      <div className="harbor-preview__frames">
        {frames.map((f) => (
          <div key={f} className="harbor-preview__frame" data-frame={f}>
            <HarborScene key={step} cast={cast} frame={f} parrot={preview.parrot} />
          </div>
        ))}
        {/* Every option and its values, for quick reference (previewUrl.ts: PREVIEW_OPTIONS). */}
        <aside className="harbor-preview__options">
          <details open>
            <summary>Options</summary>
            <dl>
              {PREVIEW_OPTIONS.map((o) => <div key={o.key}><dt>{o.key}</dt><dd>{o.values}</dd></div>)}
            </dl>
          </details>
        </aside>
      </div>
    </main>
  );
}
