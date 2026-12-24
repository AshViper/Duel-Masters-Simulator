import { describe, expect, it } from 'vitest';
import { c, harness, lineFinder } from '../testing/cardHarness';
import { REST_Y } from './officialRestY';

/** DMR-04：文明ひとつにつきパワーが上がる */
const L = lineFinder(REST_Y);
const { T, reg, put, setup } = harness({
  grow: c('そだつ', [L('このクリーチャーのパワーは、バトルゾーンにある自分のカードの文明ひとつにつき+1000される')], { power: '1000' }),
  fire: c('ひ', [], { civ: '火' }),
});

describe('DMR-04', () => {
  it('バトルゾーンの文明の種類だけ上がる', async () => {
    const { power } = await import('../engine/queries');
    const s = setup();
    const g = put(s, 0, T.grow.id, 'battle');
    put(s, 0, T.fire.id, 'battle');
    put(s, 0, T.fire.id, 'battle');
    expect(power(s, reg, g)).toBe(3000);
  });
});

describe('DMR-07：自分より小さいパワーだけ破壊する', () => {
  const x = harness({
    big: c('でか', [L('無色ではない相手の、このクリーチャーよりパワーが小さいクリーチャーをすべて破壊する')], { civ: '無色', power: '5000' }),
    small: c('ちび', [], { civ: '火', power: '1000' }),
    huge: c('きょだい', [], { civ: '火', power: '9000' }),
  });
  it('大きい相手は残る', () => {
    const s = x.setup();
    const a = x.put(s, 1, x.T.small.id, 'battle');
    const b = x.put(s, 1, x.T.huge.id, 'battle');
    const r = x.cast(s, x.T.big.id);
    expect(x.zone(r, a, b)).toEqual(['graveyard', 'battle']);
  });
});
