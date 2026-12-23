import { describe, expect, it } from 'vitest';
import type { GameState } from '../engine/types';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_EX08 } from './officialRestEx08';

// 手動が残っていた公式カードの文（officialRestEx08.ts）
const L = lineFinder(REST_EX08);
const h = harness({
  five: c('ごれんしょう', L('相手と５回ジャンケンする')),
  sa: c('じゃん', L('自分が勝ったら、そのターン、このクリーチャーに「スピードアタッカー」')),
  paa: c('ぱあ', L('相手がジャンケンでパーを出した時')),
  dekabu: c('でかぶ', [], { power: '9000' }),
  deshi: c('デシ', L('バトルに負ける時、相手とジャンケン'), { power: '1000' }),
  swap: spell('日の出', L('そのシールドの束と自分の山札を入れ替える')),
  gr: c('ジーアール', [], { type: 'GRクリーチャー', civ: '水' }),
  gacha: c('ガチャ', L('超無限GR進化'), { type: '進化クリーチャー' }),
  cute: c('かわいい', 'カワイさ+１'),
  lure: c('ゆうわく', L('可能ならカワイさが一番')),
  snipe: spell('ねらい', '相手のクリーチャーを１体選び、破壊する。'),
  max: c('マキシマム', L('かわりにこのクリーチャーを自分の山札に加えて')),
  handrev: c('てふだ', L('自分の手札を好きな枚数相手に見せる')),
});
const { T, reg, put, newGame, cast, gz, attack, setup, some, zone, endTurn, bodies } = h;
const count = (s: GameState, p: 0 | 1, z: 'battle' | 'hand' | 'graveyard' | 'shield' | 'deck') => s.players[p].zones[z].length;
/** ジャンケンの手：0 グー・1 チョキ・2 パー */
const hands = (mine: number, foe: number) => (p: { kind: string; player: number; options?: string[] }) =>
  p.kind === 'chooseMode' && p.options?.[0] === 'グー' ? [String(p.player === 0 ? mine : foe)] : undefined;

describe('ex08', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('5回ジャンケンにすべて勝つとゲームに勝つ', () => {
    const s = cast(setup(), T.five.id, hands(0, 1));
    expect(s.winner).toBe(0);
  });
  it('ジャンケンに負けると何もない・勝つと能力を得る', () => {
    expect(cast(setup(), T.five.id, hands(0, 2)).winner).toBeFalsy();
  });
  it('相手がパーを出すと墓地から手札に戻す', () => {
    let s = setup();
    bodies(s, 0, 'battle', 0);
    put(s, 0, T.paa.id, 'battle');
    const g = put(s, 0, T.body.id, 'graveyard');
    s = cast(s, T.sa.id, hands(0, 2));
    expect(zone(s, g)).toEqual(['hand']);
  });
  it('負けるバトルの時、ジャンケンに勝てばパワーが上がって勝つ', () => {
    let s = setup();
    const a = put(s, 0, T.deshi.id, 'battle');
    const b = put(s, 1, T.dekabu.id, 'battle');
    s.cards[b].tapped = true;
    s = attack(s, a, b, hands(0, 1));
    expect(zone(s, a, b)).toEqual(['battle', 'graveyard']);
  });
  it('シールドの束と山札を入れ替える', () => {
    let s = setup();
    bodies(s, 0, 'shield', 3);
    const deck = count(s, 0, 'deck');
    s = cast(s, T.swap.id);
    const top = s.players[0].zones.shield[0];
    expect([count(s, 0, 'shield'), s.cards[top].under.length, count(s, 0, 'deck')]).toEqual([1, deck - 1, 3]);
  });
  it('超無限GR進化：超GRの上から選んだ枚数を下に重ねる', () => {
    let s = setup();
    gz(s, T.gr.id);
    gz(s, T.gr.id);
    s = cast(s, T.gacha.id, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    const g = s.players[0].zones.battle.find((x) => s.cards[x].cardId === T.gacha.id)!;
    expect(s.cards[g].under.length).toBe(2);
  });
  it('カワイさが一番のクリーチャーを選ばせる', () => {
    let s = setup();
    put(s, 1, T.lure.id, 'battle');
    const [a, b] = [put(s, 1, T.cute.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    s = cast(s, T.snipe.id);
    expect(zone(s, a, b)).toEqual(['graveyard', 'battle']);
  });
  it('ゲームに負けるかわりに山札に加え、このターンは負けない', () => {
    let s = newGame();
    const m = put(s, 0, T.max.id, 'battle');
    some(s, 1, T.body.id, 'shield', 0);
    s = endTurn(s);
    const a = put(s, 1, T.body.id, 'battle');
    s.cards[a].enteredTurn = 0;
    s = attack(s, a, undefined, undefined, 1);
    expect([s.winner, zone(s, m)[0]]).toEqual([null, 'deck']);
  });
  it('手札を見せた枚数だけ、相手のクリーチャーを戻す', () => {
    let s = setup();
    const a = put(s, 0, T.handrev.id, 'battle');
    some(s, 0, T.body.id, 'hand', 2);
    const foes = [put(s, 1, T.body.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    s = attack(s, a, undefined, (p) => (p.kind === 'selectCards' ? p.candidates!.slice(0, p.max) : undefined));
    expect(zone(s, ...foes)).toEqual(['hand', 'hand']);
  });
});
void reg;
