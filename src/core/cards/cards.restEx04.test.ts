import { describe, expect, it } from 'vitest';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_EX04 } from './officialRestEx04';

// 手動が残っていた公式カードの文（officialRestEx04.ts）
const L = lineFinder(REST_EX04);
const h = harness({
  distinct: spell('種族', L('異なる種族を持つクリーチャー')),
  zaga: spell('ザガーン', L('墓地にクリーチャーが20体以上')),
  stay: spell('居残り', ['カードを１枚引く。', L('墓地に置くかわりにこのカードをバトルゾーンに出す')]),
  a: c('あ', [], { race: 'ドラゴン' }),
  b: c('い', [], { race: 'ドラゴン' }),
  d: c('う', [], { race: 'ゴースト' }),
  muso: c('ムソウ', L('コスト７以上のクリーチャーであるシールドカード')),
});
const { T, put, cast, setup, some } = h;

describe('ex04', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('表向きの3枚から、種族が重ならない分だけ手札に加える', () => {
    let s = setup();
    const [x, y, z] = [put(s, 0, T.a.id, 'deck'), put(s, 0, T.b.id, 'deck'), put(s, 0, T.d.id, 'deck')];
    s = cast(s, T.distinct.id);
    expect([x, y, z].filter((i) => s.cards[i].zone === 'hand')).toHaveLength(2);
  });
  it('相手の墓地にクリーチャーが20体以上なら勝つ', () => {
    let s = setup();
    put(s, 1, T.body.id, 'battle');
    some(s, 1, T.body.id, 'graveyard', 19);
    expect(cast(s, T.zaga.id).winner).toBe(0);
  });
  it('唱えた呪文は墓地のかわりにバトルゾーンに出る', () => {
    let s = setup();
    s = cast(s, T.stay.id);
    expect(s.players[0].zones.battle.some((x) => s.cards[x].cardId === T.stay.id)).toBe(true);
  });
});
