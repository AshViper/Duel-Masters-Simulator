import { describe, expect, it } from 'vitest';
import { c, harness, lineFinder } from '../testing/cardHarness';
import { REST_Y } from './officialRestY';

/** DMR-08・DMX-13 の文を実際に動かして確かめる */
const L = lineFinder(REST_Y);

const { T, put, cast, setup, zone } = harness({
  zero: c('ぜろ', [], { civ: '無色', cost: '1' }),
  big: c('でか', [], { cost: '5' }),
  cull: c('かり', [L('無色カードの枚数よりコストが小さいクリーチャー')], { type: '呪文' }),
});

describe('DMR-08・DMX-13', () => {
  it('マナの無色の枚数より小さいコストだけ破壊する', () => {
    const s = setup();
    put(s, 0, T.zero.id, 'mana');
    put(s, 0, T.zero.id, 'mana');
    const a = put(s, 0, T.zero.id, 'battle');
    const b = put(s, 1, T.big.id, 'battle');
    const r = cast(s, T.cull.id);
    expect(zone(r, a, b)).toEqual(['graveyard', 'battle']);
  });

  it('定義はすべて全自動', () => {
    for (const d of Object.values(T)) expect([d.name, d.support]).toEqual([d.name, 'full']);
  });
});
