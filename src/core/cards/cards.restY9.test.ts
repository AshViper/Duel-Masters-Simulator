import { describe, expect, it } from 'vitest';
import { effectiveCost } from '../engine/queries';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_Y } from './officialRestY';

/** DMR-09・DMX-14 の文を実際に動かして確かめる */
const L = lineFinder(REST_Y);

const { T, reg, put, newGame, cast, setup, attack, zone, bodies } = harness({
  up: c('うえ', [], { cost: '4' }),
  chain: spell('くさり', L('自分のサイキックではないクリーチャーを１体破壊する'), { cost: '1' }),
  low: c('やす', [], { cost: '3' }),
  tax: c('ぜい', L('呪文を唱えるコストは２多くなる')),
  cheap: spell('やすい', 'カードを１枚引く。', { cost: '2' }),
  dbl: c('ばい', L('ブレイクするシールドの数を２倍にする')),
  bite: c('かみ', L('バトルに勝った時、シールドを１枚ブレイクする'), { power: '9000' }),
  weak: c('よわ', [], { power: '1000' }),
  bird: c('とり', L('このカードをタップしてマナを生み出してもよい')),
});

describe('DMR-09・DMX-14', () => {
  it('呪文は2多くかかる', () => {
    const s = newGame();
    put(s, 0, T.tax.id, 'battle');
    const sp = put(s, 0, T.cheap.id, 'hand');
    expect(effectiveCost(s, reg, 0, sp)).toBe(4);
  });

  it('破壊したクリーチャーよりコストが1多いものが出る', () => {
    const s = setup();
    const low = put(s, 0, T.low.id, 'battle');
    const up = put(s, 0, T.up.id, 'hand');
    s.players[0].zones.hand.pop();
    s.cards[up].zone = 'deck';
    s.players[0].zones.deck.unshift(up);
    const r = cast(s, T.chain.id, (p) => (p.candidates?.includes(low) ? [low] : undefined));
    expect(zone(r, low, up)).toEqual(['graveyard', 'battle']);
  });

  it('バトルに勝つとシールドをブレイクする', () => {
    const s = setup();
    const x = put(s, 0, T.bite.id, 'battle');
    const [w] = [put(s, 1, T.weak.id, 'battle')];
    s.cards[w].tapped = true;
    bodies(s, 1, 'shield', 1);
    const sh = s.players[1].zones.shield[0];
    const r = attack(s, x, w);
    expect(zone(r, sh)).toEqual(['hand']);
  });

  it('定義はすべて全自動', () => {
    for (const d of Object.values(T)) expect([d.name, d.support]).toEqual([d.name, 'full']);
  });
});
