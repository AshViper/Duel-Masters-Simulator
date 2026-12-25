import { describe, expect, it } from 'vitest';
import { c, harness, lineFinder, spell, type Pick } from '../testing/cardHarness';
import { REST_Z } from './officialRestZ';

// officialRestZ.ts の定義がエンジンで動く
const L = lineFinder(REST_Z);
const none: Pick = (p) => (p.kind === 'selectCards' ? [] : undefined);

const { T, put, cast, setup, attack } = harness({
  zabaiku: spell('ざばいく', L('パワー4000以下')),
  small: c('ちび', [], { power: '4000', cost: '2' }),
  big: c('でか', [], { power: '5000', cost: '7' }),
  gira: c('ぎら', [L('シールド１つの上に置く'), 'スピードアタッカー']),
  ikki: spell('いっきうち', L('相手に１枚見ないで')),
  cost5: c('ご', [], { cost: '5' }),
  scratch: spell('すくらっち', L('それ以外なら、手札に加える')),
  techno: spell('てくの', L('裏向きにしてマナゾーンに')),
  reactor: c('りあく', [L('上から２枚目に置く')]),
  storm: spell('すとーむ', L('表向きのまま山札の上に')),
  wed: c('うぇでぃんぐ', [L('合計４枚選び')]),
  knight: spell('ざんじばる', ['k相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーを－2000する。', 'ナイト・マジック（バトルゾーンに自分のナイトがあれば、この呪文の k能力をもう一度使ってもよい）']),
  mu: c('むー', ['W・ブレイカーoS このクリーチャーがバトルゾーンに出た時、相手のクリーチャーを１体選び、手札に戻す。', 'サバイバー（自分のサバイバーはすべて、上のoS 能力を持つ）'], { race: 'サバイバー' }),
  zen: c('ぜにす', [], { race: 'ゼニス', cost: '11' }),
});

describe('officialRestZ', () => {
  it('パワー4000以下を破壊する', () => {
    const s = setup();
    const a = put(s, 1, T.small.id, 'battle');
    const b = put(s, 1, T.big.id, 'battle');
    const r = cast(s, T.zabaiku.id);
    expect(r.cards[a].zone).toBe('graveyard');
    expect(r.cards[b].zone).toBe('battle');
  });
  it('攻撃する時、山札の上をシールドに重ねる', () => {
    const s = setup();
    const g = put(s, 0, T.gira.id, 'battle');
    const before = s.players[0].zones.deck.length;
    const r = attack(s, g, undefined, none);
    expect(r.players[0].zones.deck.length).toBe(before - 1);
  });
  it('相手が選んだ手札よりコストが小さい相手を破壊する', () => {
    const s = setup();
    s.players[0].zones.hand = [];
    put(s, 0, T.cost5.id, 'hand');
    const a = put(s, 1, T.small.id, 'battle');
    const b = put(s, 1, T.big.id, 'battle');
    const r = cast(s, T.ikki.id);
    expect(r.cards[a].zone).toBe('graveyard');
    expect(r.cards[b].zone).toBe('battle');
  });
  it('表向きがゼニスでなければ手札かマナへ', () => {
    const s = setup();
    const hand = cast(s, T.scratch.id).players[0].zones.hand.length;
    expect(hand).toBe(1);
    const t = setup();
    const r = cast(t, T.techno.id);
    expect(r.players[0].zones.deck.length).toBe(t.players[0].zones.deck.length - 1);
  });
  it('手札を山札の上から2枚目に置く', () => {
    const s = setup();
    s.players[0].zones.hand = [];
    const a = put(s, 0, T.small.id, 'hand');
    const r = cast(s, T.reactor.id);
    expect(r.players[0].zones.deck.at(-2)).toBe(a);
  });
  it('山札の上に置いて戻し、シールドを1つブレイクする', () => {
    const s = setup();
    const a = put(s, 0, T.small.id, 'battle');
    put(s, 1, T.big.id, 'shield');
    const r = cast(s, T.storm.id);
    expect(r.cards[a].zone).toBe('battle');
    expect(r.players[1].zones.shield.length).toBe(0);
  });
  it('相手は4枚をシールドにする', () => {
    const s = setup();
    for (let i = 0; i < 4; i++) put(s, 1, T.small.id, 'battle');
    const r = cast(s, T.wed.id);
    expect(r.players[1].zones.shield.length).toBe(4);
  });
  it('行頭のkを読み飛ばす・行の途中のoSで行を分ける', () => {
    const s = setup();
    const a = put(s, 1, T.small.id, 'battle');
    expect(cast(s, T.knight.id).cards[a].zone).toBe('battle');
    const t = setup();
    const b = put(t, 1, T.big.id, 'battle');
    expect(cast(t, T.mu.id).cards[b].zone).toBe('hand');
  });
});
