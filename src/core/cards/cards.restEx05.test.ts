import { describe, expect, it } from 'vitest';
import type { GameState } from '../engine/types';
import { keywords, power } from '../engine/queries';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_EX05 } from './officialRestEx05';

// 手動が残っていた公式カードの文（officialRestEx05.ts）
const L = lineFinder(REST_EX05);
const AURA = { type: 'オレガ・オーラ' };
const h = harness({
  bagu: c('バグ', L('このターンにブレイクしたシールド'), AURA),
  sigma: c('シグマ', [L('タップまたはアンタップしているクリーチャー'), L('付いていたオーラをすべて')], AURA),
  ranja: c('ランジャ', L('パワーを－3000する'), { ...AURA, cost: '2' }),
  cs: c('CS20', L('それをこのクリーチャーに付ける')),
  kill: spell('ねらい', '相手のクリーチャーを１体選び、破壊する。'),
  big: c('おおもの', [], { power: '7000' }),
});
const { T, reg, put, cast, foeCast, setup, zone, newGame, endTurn } = h;
const onHost = (s: GameState, id: string, host: string) => {
  const x = put(s, s.cards[host].owner, id, 'battle');
  s.cards[x].equippedTo = host;
  return x;
};

describe('ex05', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('付けた時：付けた先はアンタップしているクリーチャーを攻撃できる', () => {
    let s = setup();
    const a = put(s, 0, T.body.id, 'battle');
    s = cast(s, T.sigma.id, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect(keywords(s, reg, a).attackUntapped).toBe(true);
  });
  it('付けた時：相手1体のパワーを、付いているオーラ1枚につき-3000', () => {
    let s = setup();
    const a = put(s, 0, T.body.id, 'battle');
    const foe = put(s, 1, T.big.id, 'battle');
    s = cast(s, T.ranja.id, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect(power(s, reg, foe)).toBe(4000);
  });
  it('付けた先が破壊されると、オーラはマナゾーンへ', () => {
    let s = newGame();
    const a = put(s, 0, T.body.id, 'battle');
    const o = onHost(s, T.sigma.id, a);
    s = endTurn(s);
    for (let i = 0; i < 5; i++) s.cards[put(s, 1, T.mana.id, 'mana')].tapped = false;
    s = foeCast(s, T.kill.id);
    expect(zone(s, a, o)).toEqual(['graveyard', 'mana']);
  });
  it('CS-20：オーラはこのクリーチャーに付け直せる', () => {
    let s = setup();
    const cs = put(s, 0, T.cs.id, 'battle');
    const a = put(s, 0, T.body.id, 'battle');
    s = cast(s, T.sigma.id, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    const o = s.players[0].zones.battle.find((x) => s.cards[x].cardId === T.sigma.id)!;
    expect(s.cards[o].equippedTo).toBe(cs);
  });
});
