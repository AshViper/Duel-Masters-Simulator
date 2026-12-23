import { describe, expect, it } from 'vitest';
import { breakerCount, effectiveCost, keywords, power } from '../engine/queries';
import type { GameState } from '../engine/types';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_EX14 } from './officialRestEx14';

// 手動が残っていた公式カードの文（officialRestEx14.ts）
const L = lineFinder(REST_EX14);
const h = harness({
  multi: c('たしょく', [], { civ: '光/闇/火' }),
  white: c('しろ', [], { civ: '光', cost: '5' }),
  extra: spell('ついかターン', 'このターンの後に自分のターンを追加する。'),
  fukuin: c('ふくいん', L('誰もターンを追加できない')),
  taiyo: c('タイヨー', L('かわりに表向きにして')),
  tera: c('テライグニス', [L('をすべてタップしてもよい'), `アバレチェーン：${L('その選んだクリーチャーをアンタップ').replace('アバレチェーン：', '')}`]),
  googol: c('グーゴル', L('このようにして破壊したクリーチャー１体につき')),
  dark8: c('やみ8', [], { civ: '闇', cost: '8' }),
  catten: c('カァテン', ['ビビッドロー [wf08]', L('使って召喚していれば')], { civ: '水/火', cost: '9' }),
  sora: spell('そらが', ['ビビッドロー [ff06]', L('使って唱えていれば')], { civ: '火', cost: '4' }),
  ganvy: c('ガンヴィー', L('「フシギバース」を持つ')),
  fushigi: c('ふしぎ', 'フシギバース [dn08]', { civ: '闇', cost: '4' }),
  seiku: c('せいく', L('自分の山札の上から１枚目を表向きにし、')),
  kame: c('カメヲロォル', L('自分がはじめてカードを引く時')),
  dorun: c('ドロン', L('上から２枚を見て、そのうちの１枚')),
  urami: c('ウラミ', L('自分のターン中に')),
  napo: c('ナポレ', L('アンタップしているクリーチャーを攻撃でき')),
  jushoku: c('じゅしょく', L('好きな枚数の他のカード'), { cost: '8' }),
  usa: c('ウサ', L('召喚できない')),
  acho: c('アチョー', L('マナゾーンに置いてもよい。そうしたら、相手は')),
  cosme: c('コスメ', L('自分がはじめて多色カードを')),
  momo: c('ももたん', L('自分のクリーチャーがブロックされた時')),
  blocker: c('ぶろっかー', 'ブロッカー', { power: '9000' }),
  doguu: c('どぐう', ['このクリーチャーは、相手プレイヤーを攻撃できない。', L('攻撃できない能力を無視')]),
  street: spell('ストリート', ['相手のクリーチャーを３体まで選び、タップする。', L('次の相手のターンのはじめにアンタップしない')]),
  konyaku: c('コンヤク', L('このクリーチャーが自分の墓地にあれば、自分のシールド')),
  akogi: c('アコギ', L('唱えた呪文１枚につき'), { cost: '7' }),
  cute: spell('キュート', L('相手と自分のクリーチャーを')),
  move: spell('ムーブ', ['自分の山札の上から１枚目をマナゾーンに置く。', L('この呪文の効果でマナ')]),
  ice: spell('アイス', [L('次に自分が召喚する'), L('次に召喚する自分')]),
  ginga: spell('銀河', L('このカードをアンタップする')),
  zero: spell('零', L('４枚を見る')),
  bi: spell('美孔麗', L('２を足した数')),
  wave: spell('ウェイブ', L('マナゾーンに置くか、手札')),
  asterio: c('アステリオ', [L('12000以上なら'), L('自分のマナゾーンにあるカードを数える')], { power: '12000' }),
  macg: c('マクガフィン', L('自分はこのクリーチャーを山札')),
  ghoul: c('黒神龍グールジェネレイド', L('以外のドラゴンが破壊された時'), { race: 'ドラゴン・ゾンビ' }),
  dragon: c('どらごん', [], { race: 'アーマード・ドラゴン', cost: '5' }),
  bidada: c('ビダダ', L('相手は自身の山札の上から呪文')),
  gunam: c('グナム', L('そのクリーチャーを破壊する')),
  marriage: spell('マリッジ', L('次の自分のターンのはじめに、自分のシールド')),
  alice: c('アリス', L('もしくはその両方')),
  awan: c('アワンデス', L('枚数よりコストが大きい')),
  merigo: c('メリゴ', L('選んだクリーチャーのパワー')),
  spin: c('スピンパンダ', L('このターンの終わりにアンタップし')),
  ptera: c('プテラ', L('とのバトルに負けた時')),
  father: spell('父なる大地', L('相手のマナゾーンから選び')),
  berlin: c('ベルリン', L('自分の手札が捨てられた時')),
  discard: spell('てふだはかい', '相手は自身の手札を２枚選び、捨てる。'),
  motors: c('モーターズ', L('バトルの終わりまで')),
  silent: c('しずか', L('攻撃中、相手は呪文')),
  tempest: c('テンペスト', L('引いたカードの数')),
  lost: spell('ロスト', L('その中から多色カード')),
});
const { T, reg, put, act, newGame, cast, foeCast, attack, setup, some, zone, endTurn, bodies, settle, top } = h;
const count = (s: GameState, p: 0 | 1, z: 'battle' | 'hand' | 'graveyard' | 'shield' | 'deck' | 'mana') => s.players[p].zones[z].length;
const pickOf = (...x: string[]) => (p: { candidates?: string[] }) => (x.some((y) => p.candidates?.includes(y)) ? x.filter((y) => p.candidates!.includes(y)) : undefined);

describe('ex13・ex14', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('誰もターンを追加できない：自分も', () => {
    let s = setup(1);
    put(s, 0, T.fukuin.id, 'battle');
    s = endTurn(cast(s, T.extra.id));
    expect(s.activePlayer).toBe(1);
  });
  it('タイヨー：光か火のコスト5以下が、表向きのシールドになる', () => {
    let s = setup(1);
    put(s, 0, T.taiyo.id, 'battle');
    const w = put(s, 0, T.white.id, 'battle');
    s = cast(s, T.ownKill.id, pickOf(w));
    expect([s.cards[w].zone, s.cards[w].faceUp]).toEqual(['shield', true]);
  });
  it('テライグニス：選んだ1体以外をタップし、最初の攻撃で他の1体を強くする', () => {
    let s = setup(1);
    some(s, 1, T.body.id, 'shield', 5);
    const [a, b] = [put(s, 0, T.body.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    s = cast(s, T.tera.id, pickOf(a));
    expect([s.cards[a].tapped, s.cards[b].tapped]).toEqual([false, true]);
    const t = s.players[0].zones.battle.find((x) => x !== a)!;
    s = attack(s, a);
    expect(power(s, reg, t)).toBe(8000);
    expect(s.cards[t].tapped).toBe(false);
  });
  it('グーゴル：破壊した数だけ、手札か墓地から出す', () => {
    let s = setup(1);
    const own = bodies(s, 0, 'battle', 2);
    const xs = [put(s, 0, T.dark8.id, 'hand'), put(s, 0, T.dark8.id, 'graveyard'), put(s, 0, T.dark8.id, 'graveyard')];
    s = cast(s, T.googol.id, (q, now) => (q.candidates?.includes(own[0]) ? q.candidates.filter((x) => now.cards[x].zone === 'battle' || xs.includes(x)).slice(0, 2) : undefined));
    expect(zone(s, ...xs).filter((z) => z === 'battle')).toHaveLength(2);
  });
  it('ビビッドローで使った時だけ：カァテンは3枚引き、呪文は6000以下を全部破壊', () => {
    const run = (id: string, alt: boolean) => {
      const s = setup(9);
      bodies(s, 1, 'battle', 2);
      const x = put(s, 0, id, 'hand');
      s.cards[x].vividTurn = s.turn;
      return settle(act(s, { type: 'PLAY_CARD', player: 0, iid: x, ...(alt ? { alt: 0 } : {}) } as never));
    };
    expect([false, true].map((a) => count(run(T.catten.id, a), 0, 'hand'))).toEqual([0, 3]);
    expect([false, true].map((a) => count(run(T.sora.id, a), 1, 'battle'))).toEqual([2, 0]);
  });
  it('ガンヴィー：フシギバースの数だけ相手が手札とクリーチャーを失う', () => {
    let s = setup(1);
    some(s, 0, T.fushigi.id, 'deck', 2);
    bodies(s, 1, 'hand', 3);
    bodies(s, 1, 'battle', 3);
    s = cast(s, T.ganvy.id);
    expect([count(s, 1, 'hand'), count(s, 1, 'mana'), count(s, 1, 'battle')]).toEqual([1, 2, 1]);
  });
  it('カメヲロォル：多色がいる時だけ、最初の1枚が2枚になる', () => {
    let s = setup(2);
    put(s, 0, T.kame.id, 'battle');
    s = cast(s, T.sp.id);
    expect(count(s, 0, 'graveyard')).toBe(1);
    s = setup(2);
    put(s, 0, T.kame.id, 'battle');
    put(s, 0, T.multi.id, 'battle');
    s = cast(s, T.sp.id);
    expect([count(s, 0, 'hand'), count(s, 0, 'graveyard')]).toEqual([1, 2]);
  });
  it('ドロン：2枚見て1枚を山札の下、残りは上のまま', () => {
    let s = setup(1);
    const [a, b] = [put(s, 0, T.body.id, 'deck'), put(s, 0, T.big.id, 'deck')];
    s = cast(s, T.dorun.id, pickOf(b));
    expect([s.players[0].zones.deck[0], top(s)]).toEqual([b, a]);
  });
  it('ウラミ：自分のターンだけ', () => {
    let s = setup(1);
    put(s, 0, T.urami.id, 'battle');
    const a = put(s, 0, T.body.id, 'battle');
    const f = put(s, 1, T.body.id, 'battle');
    s = cast(s, T.ownKill.id, pickOf(a));
    expect(zone(s, a, f)).toEqual(['graveyard', 'graveyard']);
  });
  it('ナポレ：相手もアンタップしているクリーチャーを攻撃しなければならない', () => {
    let s = setup(1);
    s = endTurn(cast(s, T.napo.id));
    const f = put(s, 1, T.body.id, 'battle');
    expect(() => attack(s, f, undefined, undefined, 1)).toThrow();
    const n = s.players[0].zones.battle[0];
    s = attack(s, f, n, undefined, 1);
    expect(s.cards[n].zone).toBe('graveyard');
  });
  it('じゅしょく：選んだ枚数だけ軽くなり、出した後で墓地に置く', () => {
    let s = setup(4);
    bodies(s, 0, 'hand', 1);
    const x = put(s, 0, T.jushoku.id, 'hand');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: x, alt: 3 } as never));
    expect(s.cards[x].zone).toBe('battle');
    expect(count(s, 0, 'graveyard')).toBe(4);
  });
  it('ウサ：召喚はできないが、墓地から出せる', () => {
    let s = setup(2);
    const x = put(s, 0, T.usa.id, 'hand');
    expect(() => act(s, { type: 'PLAY_CARD', player: 0, iid: x })).toThrow();
    const y = put(s, 0, T.usa.id, 'graveyard');
    s = cast(s, T.revive.id);
    expect(s.cards[y].zone).toBe('battle');
  });
  it('アチョー：自分の1体をマナに置き、相手も1体', () => {
    let s = newGame();
    some(s, 1, T.body.id, 'shield', 3);
    const a = put(s, 0, T.acho.id, 'battle');
    const [b, f] = [put(s, 0, T.body.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    s = attack(s, a);
    expect(zone(s, a, b, f)).toEqual(['battle', 'mana', 'mana']);
  });
  it('ももたん：ブロックされたらブレイク', () => {
    let s = newGame();
    const a = put(s, 0, T.momo.id, 'battle');
    const x = put(s, 0, T.body.id, 'battle');
    const b = put(s, 1, T.blocker.id, 'battle');
    some(s, 1, T.body.id, 'shield', 3);
    s = attack(s, x, undefined, (p) => (p.kind === 'block' ? [b] : undefined));
    expect(count(s, 1, 'shield')).toBe(2);
    expect(s.cards[a].zone).toBe('battle');
  });
  it('どぐう：多色がいれば相手プレイヤーを攻撃できる', () => {
    let s = newGame();
    some(s, 1, T.body.id, 'shield', 3);
    const d = put(s, 0, T.doguu.id, 'battle');
    expect(() => attack(s, d)).toThrow();
    put(s, 0, T.multi.id, 'battle');
    s = attack(s, d);
    expect(count(s, 1, 'shield')).toBe(2);
  });
  it('ストリート：選んだクリーチャーは次の相手のターンのはじめにアンタップしない', () => {
    let s = setup(1);
    put(s, 0, T.multi.id, 'battle');
    const f = put(s, 1, T.body.id, 'battle');
    s = endTurn(cast(s, T.street.id));
    expect(s.cards[f].tapped).toBe(true);
    s = endTurn(endTurn(s));
    expect(s.cards[f].tapped).toBe(false);
  });
  it('コンヤク：墓地からシールドを払って手札に戻る', () => {
    let s = newGame();
    const x = put(s, 0, T.konyaku.id, 'graveyard');
    some(s, 0, T.body.id, 'shield', 2);
    s = endTurn(s);
    expect([s.cards[x].zone, count(s, 0, 'shield')]).toEqual(['hand', 1]);
  });
  it('アコギ：召喚と呪文の数だけ軽くなる', () => {
    let s = setup(4);
    const x = put(s, 0, T.akogi.id, 'hand');
    s = cast(cast(s, T.body.id), T.sp.id);
    expect(effectiveCost(s, reg, 0, x)).toBe(3);
  });
  it('キュート：自分と相手の1体ずつをバトル', () => {
    let s = setup(1);
    const m = put(s, 0, T.multi.id, 'battle');
    const [a, f] = [put(s, 0, T.big.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    s = cast(s, T.cute.id, pickOf(a));
    expect(zone(s, m, a, f)).toEqual(['battle', 'battle', 'graveyard']);
  });
  it('ムーブ：置いたカードよりコストが小さい相手だけ', () => {
    let s = setup(1);
    put(s, 0, T.multi.id, 'battle');
    put(s, 0, T.white.id, 'deck');
    const [a, f] = [put(s, 1, T.dark8.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    s = cast(s, T.move.id);
    expect(zone(s, a, f)).toEqual(['battle', 'mana']);
  });
  it('アイス：軽減とパワーアップが次の1体に両方かかる', () => {
    let s = setup(6);
    put(s, 0, T.multi.id, 'battle');
    s = cast(s, T.ice.id);
    const x = put(s, 0, T.dragon.id, 'hand');
    expect(effectiveCost(s, reg, 0, x)).toBe(4);
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: x }));
    expect(power(s, reg, x)).toBe(4000);
    expect(keywords(s, reg, x).machFighter).toBe(true);
  });
  it('銀河：マナに置いた時、多色を見せたらアンタップ', () => {
    let s = newGame();
    s.phase = 'charge';
    put(s, 0, T.multi.id, 'hand');
    const g = put(s, 0, T.ginga.id, 'hand');
    s.cards[g].tapped = false;
    s = settle(act(s, { type: 'CHARGE_MANA', player: 0, iid: g } as never));
    expect([s.cards[g].zone, s.cards[g].tapped]).toEqual(['mana', false]);
  });
  it('零・美孔麗', () => {
    let s = setup(1);
    const x = put(s, 0, T.big.id, 'deck');
    s = cast(s, T.zero.id, pickOf(x));
    expect([top(s), count(s, 0, 'graveyard')]).toEqual([x, 4]);
    s = setup(1);
    bodies(s, 0, 'hand', 3);
    s = cast(s, T.bi.id);
    expect(count(s, 0, 'hand')).toBe(5);
  });
  it('ウェイブ：相手が行き先を選ぶ', () => {
    let s = setup(1);
    const f = put(s, 1, T.body.id, 'battle');
    const who: number[] = [];
    s = cast(s, T.wave.id, (p) => { if (p.kind === 'chooseMode') { who.push(p.player); return ['1']; } return undefined; });
    expect([s.cards[f].zone, who]).toEqual(['hand', [1]]);
  });
  it('アステリオ：バトルに勝つとマナが倍になる', () => {
    let s = setup(3);
    const a = put(s, 0, T.asterio.id, 'battle');
    expect(breakerCount(s, reg, a)).toBe(3);
    const f = put(s, 1, T.body.id, 'battle');
    s.cards[f].tapped = true;
    s = attack(s, a, f);
    expect(count(s, 0, 'mana')).toBe(6);
    expect(s.players[0].zones.mana.filter((x) => s.cards[x].tapped)).toHaveLength(3);
  });
  it('マクガフィン：2体が山札に戻り、両者1枚引く', () => {
    let s = newGame();
    const [m, f] = [put(s, 0, T.macg.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    s = endTurn(s);
    expect([count(s, 0, 'battle'), count(s, 1, 'battle')]).toEqual([0, 0]);
    expect(zone(s, m, f).every((z) => z === 'deck' || z === 'hand')).toBe(true);
    expect(count(s, 0, 'hand')).toBe(1);
  });
  it('グール：他のドラゴンが破壊されたら墓地から出る。同名では出ない', () => {
    let s = setup(2);
    const g = put(s, 0, T.ghoul.id, 'graveyard');
    const g2 = put(s, 0, T.ghoul.id, 'battle');
    s = cast(s, T.ownKill.id, pickOf(g2));
    expect(zone(s, g, g2)).toEqual(['graveyard', 'graveyard']);
    const d = put(s, 0, T.dragon.id, 'battle');
    s = cast(s, T.ownKill.id, pickOf(d));
    expect(zone(s, g, g2)).toEqual(['battle', 'battle']);
  });
  it('ビダダ：相手の山札の呪文を自分が唱え、相手の墓地に置く', () => {
    let s = newGame();
    some(s, 1, T.body.id, 'shield', 3);
    const b = put(s, 0, T.bidada.id, 'battle');
    const sp = put(s, 1, T.sp.id, 'deck');
    bodies(s, 1, 'deck', 2);
    s = attack(s, b);
    expect(count(s, 0, 'hand')).toBe(1);
    expect(s.players[1].zones.graveyard).toEqual([sp]);
  });
  it('グナム：相手のターンに踏み倒したクリーチャーを破壊', () => {
    let s = newGame();
    put(s, 0, T.gunam.id, 'battle');
    s = endTurn(s);
    const x = put(s, 1, T.dragon.id, 'graveyard');
    s.cards[put(s, 1, T.mana.id, 'mana')].tapped = false;
    s = foeCast(s, T.revive.id, pickOf(x));
    expect(s.cards[x].zone).toBe('graveyard');
  });
  it('マリッジ：次の自分のターンのはじめにシールドを2つ墓地へ', () => {
    let s = setup(1);
    some(s, 0, T.body.id, 'shield', 4);
    s = endTurn(cast(s, T.marriage.id));
    expect(count(s, 0, 'shield')).toBe(4);
    s = endTurn(s);
    expect(count(s, 0, 'shield')).toBe(2);
  });
  it('アリス：1枚ずつ上か下に置く', () => {
    let s = setup(1);
    s = cast(s, T.alice.id, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    expect(count(s, 0, 'hand')).toBe(1);
  });
  it('アワンデス：相手のマナよりコストが大きいクリーチャーがいればG・ゼロ', () => {
    let s = newGame();
    const x = put(s, 0, T.awan.id, 'hand');
    expect(effectiveCost(s, reg, 0, x)).toBe(1);
    put(s, 1, T.big.id, 'battle');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: x, gZero: true } as never));
    expect(s.cards[x].zone).toBe('battle');
  });
  it('メリゴ：タップしている自分のクリーチャーの数で下げる', () => {
    let s = setup(1);
    for (const x of bodies(s, 0, 'battle', 2)) s.cards[x].tapped = true;
    const f = put(s, 1, T.big.id, 'battle');
    s = cast(s, T.merigo.id);
    expect(power(s, reg, f)).toBe(5000);
  });
  it('スピンパンダ：攻撃したクリーチャーがターンの終わりにアンタップしてブロッカー', () => {
    let s = newGame();
    some(s, 1, T.body.id, 'shield', 3);
    put(s, 0, T.spin.id, 'battle');
    const a = put(s, 0, T.body.id, 'battle');
    s = attack(s, a);
    expect(s.cards[a].tapped).toBe(true);
    s = endTurn(s);
    expect([s.cards[a].tapped, keywords(s, reg, a).blocker]).toEqual([false, true]);
  });
  it('プテラ：自分より大きい相手に負けたらマナに置く', () => {
    for (const [foe, z] of [[T.big, 'mana'], [T.ptera, 'graveyard']] as const) {
      let s = newGame();
      const p = put(s, 0, T.ptera.id, 'battle');
      const f = put(s, 1, foe.id, 'battle');
      s.cards[f].tapped = true;
      s = attack(s, p, f);
      expect(zone(s, p, f)).toEqual(['graveyard', z]);
    }
  });
  it('父なる大地：1体をマナに置き、別の1体を出させる', () => {
    let s = setup(1);
    const [a, b] = [put(s, 1, T.big.id, 'battle'), put(s, 1, T.body.id, 'mana')];
    s = cast(s, T.father.id, pickOf(b));
    expect(zone(s, a, b)).toEqual(['mana', 'battle']);
  });
  it('ベルリン：相手に捨てさせられたら2枚まで回収（まとめて捨てても1回）', () => {
    let s = newGame();
    put(s, 0, T.berlin.id, 'battle');
    bodies(s, 0, 'hand', 2);
    bodies(s, 0, 'graveyard', 3);
    s = endTurn(s);
    s.cards[put(s, 1, T.mana.id, 'mana')].tapped = false;
    s = foeCast(s, T.discard.id);
    expect([count(s, 0, 'hand'), count(s, 0, 'graveyard')]).toEqual([2, 3]);
  });
  it('モーターズ：バトルの前に引いて捨て、クリーチャーなら+5000', () => {
    let s = newGame();
    const m = put(s, 0, T.motors.id, 'battle');
    const f = put(s, 1, T.body.id, 'battle');
    s.cards[f].tapped = true;
    const k = put(s, 0, T.big.id, 'hand');
    s = attack(s, m, f, pickOf(k));
    expect(zone(s, m, f, k)).toEqual(['battle', 'graveyard', 'graveyard']);
    expect(power(s, reg, m)).toBe(1000);
    s = newGame();
    const m2 = put(s, 0, T.motors.id, 'battle');
    const f2 = put(s, 1, T.body.id, 'battle');
    s.cards[f2].tapped = true;
    const k2 = put(s, 0, T.sp.id, 'hand');
    s = attack(s, m2, f2, pickOf(k2));
    expect(zone(s, m2, f2)).toEqual(['graveyard', 'battle']);
  });
  it('テンペスト：引いた枚数だけ山札の上に戻す', () => {
    let s = setup(1);
    bodies(s, 0, 'hand', 1);
    s = cast(s, T.tempest.id);
    expect(count(s, 0, 'hand')).toBe(1);
  });
  it('ロスト：多色カードが山札の一番上に来る', () => {
    let s = setup(1);
    const x = put(s, 0, T.multi.id, 'deck');
    bodies(s, 0, 'deck', 3);
    s = cast(s, T.lost.id);
    expect(top(s)).toBe(x);
  });
});
