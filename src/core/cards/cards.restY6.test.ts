import { describe, expect, it } from 'vitest';
import { effectiveCost, keywords } from '../engine/queries';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_Y } from './officialRestY';

/** DMR-13・DMX-16 の文を実際に動かして確かめる */
const L = lineFinder(REST_Y);

const { T, reg, put, newGame, cast, setup, zone, bodies } = harness({
  wat: c('みず', [], { civ: '水', cost: '6' }),
  free: c('ただ', L('各ターン、自分の水のクリーチャー１体目を')),
  light: c('ひかり', ['ブロッカー'], { civ: '光' }),
  keeper: c('かかえ', L('「ブロッカー」を持つ光のクリーチャーが破壊される時')),
  kill: spell('はかい', 'クリーチャーを１体破壊する。', { cost: '1' }),
  dragon: c('りゅう', [], { race: 'ドラゴン' }),
  three: spell('さんまい', L('エンジェル・コマンドとジャスティス・ウイングをすべて')),
  angel: c('てんし', [], { race: 'エンジェル・コマンド' }),
  reach: c('ななし', L('カードに能力が書かれていないクリーチャーの召喚コスト')),
  plain: c('ぼん', [], { cost: '5' }),
});

describe('DMR-13・DMX-16', () => {
  it('各ターン1体目の水のクリーチャーは無料', () => {
    const s = newGame();
    put(s, 0, T.free.id, 'battle');
    const w = put(s, 0, T.wat.id, 'hand');
    expect(effectiveCost(s, reg, 0, w)).toBe(0);
  });

  it('能力のないコスト3以上のクリーチャーは2安くなる', () => {
    const s = newGame();
    put(s, 0, T.reach.id, 'battle');
    const w = put(s, 0, T.plain.id, 'hand');
    expect(effectiveCost(s, reg, 0, w)).toBe(3);
  });

  it('光のブロッカーが破壊される時、下に置く', () => {
    const s = setup();
    const k = put(s, 0, T.keeper.id, 'battle');
    const [l] = [put(s, 0, T.light.id, 'battle')];
    const r = cast(s, T.kill.id, (p) => (p.candidates?.includes(l) ? [l] : undefined));
    expect(r.cards[k].under).toContain(l);
    expect(keywords(r, reg, k)).toBeDefined();
  });

  it('3枚からエンジェル・コマンドを手札に加える', () => {
    const s = setup();
    bodies(s, 0, 'battle', 0);
    const ids = [T.angel.id, T.dragon.id, T.plain.id].map((i) => {
      const x = put(s, 0, i, 'hand');
      s.players[0].zones.hand.pop();
      s.cards[x].zone = 'deck';
      s.players[0].zones.deck.push(x);
      return x;
    });
    const r = cast(s, T.three.id);
    expect(zone(r, ...ids)).toEqual(['hand', 'deck', 'deck']);
  });

  it('定義はすべて全自動', () => {
    for (const d of Object.values(T)) expect([d.name, d.support]).toEqual([d.name, 'full']);
  });
});
