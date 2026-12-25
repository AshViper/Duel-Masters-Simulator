import { describe, expect, it } from 'vitest';
import { c, harness, lineFinder, spell, type Pick } from '../testing/cardHarness';
import { REST_Z } from './officialRestZ';
import { REST_ZA } from './officialRestZA';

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
  sp: c('すーぱー', [lineFinder(REST_ZA)('すべてのシールドの下に置いても')]),
  cherenko: c('ちぇれん', ['このクリーチャーをバトルゾーンに出した時、自分の山札の上から１枚目を裏向きのまま、自分のシールドいずれかの下に置いてもよい。', L('その重ねたシールドの束を見て')]),
  tea: c('てぃーつー', ['城-自分のシールドをひとつ選び、このカードを付けて要塞化する。その要塞化されたシールドがシールドゾーンから離れた時、このカードを自分の墓地に置く。', L('要塞化されたシールドから')], { type: '城', power: '' }),
  oga: c('おがぷー', [L('自分の城をシールドゾーンに置いた時')]),
  orashion: c('おらしおん', [L('城１枚につき、自分の山札の上から')]),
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
  it('シールド・プラス：全部の束に置き、置いた1枚を山札の上に戻せる', () => {
    const s = setup();
    const sh = [put(s, 0, T.small.id, 'shield'), put(s, 0, T.small.id, 'shield')];
    const r = cast(s, T.sp.id);
    expect(sh.map((x) => r.cards[x].under.length)).toEqual([1, 1]);
    const t = setup();
    put(t, 0, T.small.id, 'shield');
    const u = cast(t, T.cherenko.id);
    expect(u.players[0].zones.deck.length).toBe(t.players[0].zones.deck.length);
    expect(u.cards[u.players[0].zones.shield[0]].under).toEqual([]);
  });
  it('城を付けると置いた時の能力が誘発し、数えられる', () => {
    const s = setup();
    const sh = put(s, 0, T.small.id, 'shield');
    put(s, 0, T.oga.id, 'battle');
    const hand = s.players[0].zones.hand.length;
    const r = cast(s, T.tea.id);
    expect(r.cards[sh].under.length).toBe(1);
    expect(r.players[0].zones.hand.length).toBe(hand + 1);
    const before = r.players[0].zones.shield.length;
    const u = cast(r, T.orashion.id);
    expect(u.players[0].zones.shield.length).toBe(before + 1);
  });
});
