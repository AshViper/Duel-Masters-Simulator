import { describe, expect, it } from 'vitest';
import { c, harness, lineFinder } from '../testing/cardHarness';
import { effectiveCost } from '../engine/queries';
import { REST_Y } from './officialRestY';

/** DMR-07・DMX-11 の文を実際に動かして確かめる */
const L = lineFinder(REST_Y);

const { T, reg, put, cast, setup } = harness({
  disc: c('にばんめ', [L('ターン中、２番目に召喚する自分のクリーチャーのコストを最大２少なくしてもよい')]),
  body: c('ぼでぃ', [], { cost: '5' }),
});

describe('DMR-07・DMX-11', () => {
  it('2体目のクリーチャーだけ安くなる', () => {
    const s = setup();
    put(s, 0, T.disc.id, 'battle');
    const h = put(s, 0, T.body.id, 'hand');
    expect(effectiveCost(s, reg, 0, h)).toBe(5);
    const r = cast(s, T.body.id);
    const h2 = put(r, 0, T.body.id, 'hand');
    expect(effectiveCost(r, reg, 0, h2)).toBe(3);
  });

  it('定義はすべて全自動', () => {
    for (const d of Object.values(T)) expect([d.name, d.support]).toEqual([d.name, 'full']);
  });
});
