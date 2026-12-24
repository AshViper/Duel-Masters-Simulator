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
