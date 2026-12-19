// The ?harbor= preview page (previewUrl.ts): one harbor scene, in the tall frame and the wide one, side by side
// (or one under the other on a phone). Never saves anything.
import { useEffect } from 'react';
import { applyHarborLight } from '../../app/harborLight';
import { HarborScene } from './HarborScene';
import type { Preview } from './previewUrl';

const LOOK = { light: 'light', dusk: 'dark', storm: 'storm' } as const;

export function HarborPreview({ preview }: { preview: Preview }) {
  const { cast, look, frames, notes } = preview;
  useEffect(() => { if (look) applyHarborLight(LOOK[look]); }, [look]);
  const who = cast.kind === 'loss'
    ? ['the ghost ship', ...cast.awards]
    : [cast.animal && (cast.sighted > 1 ? `${cast.animal} × ${cast.sighted}` : cast.animal), ...cast.awards, cast.pier && `${cast.pier.kind} (${cast.pier.look})${cast.arriving ? ', sailing in' : ''} at the pier`,
        cast.next && `${cast.next.kind} (${cast.next.look}) in the fog`,
        cast.dolphins && (cast.dolphins.kind === 'medic' ? 'the rescue dolphin' : `${cast.dolphins.count} dolphins`), `${cast.fleet.length} ships`].filter(Boolean);
  return (
    <main className="harbor-preview">
      <p className="harbor-preview__note">Harbor preview · nothing is saved · {who.join(', ')}</p>
      {notes.map((n) => <p key={n} className="harbor-preview__note harbor-preview__note--warn">{n}</p>)}
      <div className="harbor-preview__frames">
        {frames.map((f) => (
          <div key={f} className="harbor-preview__frame" data-frame={f}>
            <HarborScene cast={cast} frame={f} />
          </div>
        ))}
      </div>
    </main>
  );
}
