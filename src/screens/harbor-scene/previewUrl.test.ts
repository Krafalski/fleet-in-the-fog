import { HARBOR_AWARDS } from '../../rules/harbor';
import { describe, expect, test } from 'vitest';
import { cycleCast, cycleSteps, readPreview } from './previewUrl';

describe('the ?harbor= preview address', () => {
  test('no ?harbor: no preview', () => {
    expect(readPreview('?test')).toBeNull();
  });
  test('names sort themselves: an animal, an award, a boat at the pier', () => {
    const p = readPreview('?harbor=whale,crab,canoe')!;
    expect(p.cast).toMatchObject({ kind: 'win', animal: 'whale', awards: ['crab'], pier: { kind: 'canoe', look: 'color' }, next: { kind: 'raft' }, arriving: false });
    expect(p.frames).toEqual(['tall', 'wide']);
    expect(p.notes).toEqual([]);
  });
  test('awards use the ?add-rare= names, and come in scene order', () => {
    expect(readPreview('?harbor=sand-dollar,albatross,hermit-crab,pink-walrus')!.cast.awards)
      .toEqual(['albatross', 'pinkwalrus', 'hermit', 'sanddollar']);
  });
  test('the options', () => {
    const p = readPreview('?harbor=seal&boat=canoe:gold&next=raft:gold&sail-in&look=storm&frame=wide&fleet=YPRGB')!;
    expect(p.cast).toMatchObject({ pier: { kind: 'canoe', look: 'gold' }, next: { kind: 'raft', look: 'gold' }, arriving: true, fleet: [0, 1, 2, 3, 4] });
    expect(p.look).toBe('storm');
    expect(p.frames).toEqual(['wide']);
  });
  test('&count: how many of the animal (default 1)', () => {
    expect(readPreview('?harbor=seahorse&count=3')!.cast).toMatchObject({ sighted: 3 });
    expect(readPreview('?harbor=seahorse')!.cast).toMatchObject({ sighted: 1 });
  });
  test('the Open Sea: its own looks and 5 ships', () => {
    expect(readPreview('?harbor=kayak&game=sea')!.cast).toMatchObject({ pier: { kind: 'kayak', look: 'sea' }, fleet: [0, 1, 2, 3, 4] });
    expect(readPreview('?harbor=kayak')!.cast).toMatchObject({ fleet: [0, 1, 2, 3] });
    expect(readPreview('?harbor=&fleet=5')!.cast).toMatchObject({ fleet: [0, 1, 2, 3, 4] });
  });
  test('the starfish and sand dollar', () => {
    expect(readPreview('?harbor=&log=3')!.cast).toMatchObject({ shore: { kind: 'starfish', show: 'shadows', count: 3 } });
    expect(readPreview('?harbor=sand-dollar&game=sea')!.cast).toMatchObject({ shore: { kind: 'sanddollar', show: 'parade', count: 5 } });
    expect(readPreview('?harbor=&shore=resident')!.cast).toMatchObject({ shore: { kind: 'starfish', show: 'resident' } });
    expect(readPreview('?harbor=seal')!.cast).toMatchObject({ shore: null });
  });
  test('cycling: every boat or every animal, a few seconds each', () => {
    expect(readPreview('?harbor=&cycle=boats&timer=3')).toMatchObject({ cycle: 'boats', timer: 3 });
    expect(readPreview('?harbor-win=&cycle=animals')).toMatchObject({ cycle: 'animals', timer: 10 });
    expect(readPreview('?harbor-win')).toBeNull(); // the real win screen, not this page
    expect(cycleSteps('boats', 'bay')[0]).toBe('paper');
    expect(cycleSteps('animals', 'bay').slice(0, 2)).toEqual(['whale', 'beluga']);
    const base = readPreview('?harbor=&cycle=boats')!.cast;
    expect(cycleCast(base, 'boats', 3, 'bay')).toMatchObject({ pier: { kind: 'canoe' }, next: { kind: 'raft' } });
    expect(cycleCast(base, 'animals', 0, 'bay')).toMatchObject({ animal: 'whale' });
    expect(cycleCast(base, 'animals', 6, 'bay')).toMatchObject({ animal: null, dolphins: { kind: 'dolphin', count: 3 } });
  });
  test('&kitchen-sink: every rare sighting', () => {
    const cast = readPreview('?harbor-win=&kitchen-sink')!.cast;
    expect(cast.awards).toEqual(HARBOR_AWARDS); // every one, in the scene's order
    expect(cast).toMatchObject({ shore: { show: 'parade' } });
  });
  test('dolphins', () => {
    expect(readPreview('?harbor=dolphin&dolphins=3')!.cast).toMatchObject({ dolphins: { kind: 'dolphin', count: 3 } });
    expect(readPreview('?harbor=rescue-dolphin')!.cast).toMatchObject({ dolphins: { kind: 'medic', count: 1 } });
    expect(readPreview('?harbor=seal')!.cast).toMatchObject({ dolphins: null });
  });
  test('ghost: the loss harbor', () => {
    expect(readPreview('?harbor=ghost,albatross&game=sea')!.cast).toEqual({ kind: 'loss', ghost: { kind: 'ghost', look: 'night' }, awards: ['albatross'], diver: false });
  });
  test('an empty harbor is fine', () => {
    expect(readPreview('?harbor')!.cast).toMatchObject({ kind: 'win', animal: null, awards: [], pier: null, next: null });
  });
  test('what it doesn\'t know, it says', () => {
    const p = readPreview('?harbor=whale,seal,kraken&boat=canoe:purple&look=fog')!;
    expect(p.cast).toMatchObject({ animal: 'whale', pier: null });
    expect(p.notes).toEqual([
      'seal: one animal at a time (a win brings one), so whale stays',
      'kraken: not a name the harbor knows',
      'canoe:purple: not a boat look the harbor knows',
      'look=fog: light, dusk or storm',
    ]);
  });
  test('the year\'s cup: silver in the Bay, gold on the Open Sea, the year-win moment, and the treasure year', () => {
    expect(readPreview('?harbor=octopus&cup')!.cast).toMatchObject({ kind: 'win', cup: { metal: 'silver', year: 1, moment: false } });
    expect(readPreview('?harbor&game=sea&year-win&cup-day=2028-01-02&year=2')!.cast).toMatchObject({ cup: { metal: 'gold', won: '2028-01-02', year: 2, moment: true } });
    expect(readPreview('?harbor')!.cast).toMatchObject({ cup: null });
  });
  test('?orca and ?diver bring Training\'s visitors', () => {
    expect(readPreview('?harbor=shark&orca=beat&diver')!.cast).toMatchObject({ orca: { result: 'beat' }, diver: true });
    expect(readPreview('?harbor=shark&orca')!.cast).toMatchObject({ orca: { result: 'tie' }, diver: false });
    expect(readPreview('?harbor=shark')!.cast).toMatchObject({ orca: null, diver: false });
  });
});
