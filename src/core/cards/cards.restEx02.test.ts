import { describe, expect, it } from 'vitest';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_EX02 } from './officialRestEx02';

// 手動が残っていた公式カードの文（officialRestEx02.ts）
const L = lineFinder(REST_EX02);
const h = harness({
  jolly: c('ジョニー', L('各ブレイクの前に'), { power: '9000' }),
  demon: spell('デーモン', L('そのクリーチャーのコストと同じ枚数')),
  stuk: c('ステュ', L('それよりコストが小さい相手のカード'), { race: 'ジョーカーズ' }),
  jk: c('じょー', [], { race: 'ジョーカーズ', cost: '5' }),
  small: c('ちび', [], { cost: '2' }),
  large: c('でか', [], { cost: '8' }),
});
const { T, put, cast, attack, setup, zone, newGame, bodies } = h;

describe('ex02', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('そのターン、ブレイクの前に相手のクリーチャーを1体破壊する', () => {
    let s = setup();
    const a = put(s, 0, T.body.id, 'battle');
    const v = put(s, 1, T.body.id, 'battle');
    bodies(s, 1, 'shield', 3);
    s = cast(s, T.jolly.id, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    s = attack(s, a);
    expect(zone(s, v)).toEqual(['graveyard']);
  });
  it('相手を破壊した後、そのコストと同じ枚数を墓地に置く', () => {
    let s = setup();
    put(s, 1, T.large.id, 'battle');
    s = cast(s, T.demon.id);
    expect(s.players[0].zones.graveyard).toHaveLength(9);
  });
  it('ジョーカーズを捨てたら、それよりコストが小さい相手だけを山札の下へ', () => {
    let s = setup(6);
    put(s, 0, T.jk.id, 'hand');
    const [a, b] = [put(s, 1, T.small.id, 'battle'), put(s, 1, T.large.id, 'battle')];
    s = cast(s, T.stuk.id, (p) => (p.candidates?.includes(s.players[0].zones.hand[0]) ? [s.players[0].zones.hand.find((x) => s.cards[x].cardId === T.jk.id)!] : undefined));
    expect(zone(s, a, b)).toEqual(['deck', 'battle']);
  });
});
