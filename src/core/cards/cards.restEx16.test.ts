import { describe, expect, it } from 'vitest';
import { cannotLose, def, effectiveCost, keywords, power } from '../engine/queries';
import type { GameState } from '../engine/types';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_EX16 } from './officialRestEx16';

// 手動が残っていた公式カードの文（officialRestEx16.ts）
const L = lineFinder(REST_EX16);
const TAP = 'このクリーチャーで攻撃するかわりに、タップして次の t能力を使ってもよい。\n\n ';
const G = { type: 'クロスギア', power: '' };
const h = harness({
  ...Object.fromEntries((['光', '水', '火', '自然'] as const).map((civ, i) => [`c${i}`, c(`いろ${civ}`, [], { civ })])) as Record<'c0' | 'c1' | 'c2' | 'c3', ReturnType<typeof c>>,
  domi: c('ドミティウス', L('それぞれ１体ずつ選び')),
  full: c('フルスロット', TAP + L('t自分のクロスギア')),
  shingen: c('信玄', L('自分のサムライ・クロスギア')),
  heart: c('ハートフ', L('クロスギアを１つ出し')),
  sgear: c('さむらいぎあ', [], { ...G, race: 'サムライ' }),
  gear: c('ぎあ', [], { ...G, race: '' }),
  jack: spell('ジャックポット', L('ドラゴン・クリーチャーを数え')),
  dragon: c('どらごん', [], { race: 'アーマード・ドラゴン', cost: '6' }),
  oniyose: spell('おによせ', L('次に召喚する自分の闇または火')),
  emerald: c('エメラル', L('表向きまたは裏向きにして')),
  hackle: c('ハックル', ['シールド・フォース（このクリーチャーを出す時、自分のシールドを１つ選んでもよい。そのシールドがシールドゾーンにある間、このクリーチャーに次のl能力を与える）\n\nl 自分のクリーチャーは、それよりパワーの小さいクリーチャーにブロックされない。']),
  blocker: c('ぶろっかー', 'ブロッカー', { power: '1000' }),
  kenzan: spell('ケンザン', L('「ブロッカー」を持つクリーチャーなら')),
  momoginga: c('モモギンガ', L('相手のターン中にこのカードが離れた時')),
  momoking: c('モモキング', ['このクリーチャーの上に、どの種族の進化クリーチャーを置いてもよい。', L('このクリーチャーから進化する')]),
  evo: c('しんか', '進化-ドリームメイト１体の上に置く。', { type: '進化クリーチャー', race: 'ドリームメイト', cost: '5', power: '6000' }),
  wisdom: c('ウィズダム', [L('そのシールドの上に裏向き'), L('１体選びタップする')], { civ: '光' }),
  imen: c('イメン', L('すべての文明のカードとして')),
  nam: c('ナム', L('持つ文明を数える')),
  luci: c('ルシファー', L('進化デーモン・コマンド')),
  evoDC: c('しんかでこ', '進化-デーモン・コマンド１体の上に置く。', { type: '進化クリーチャー', race: 'デーモン・コマンド' }),
  revolver: c('リボルバー', [L('カードを６枚選び'), L('相手のカードは、タップして')]),
  heavy: c('龍神ヘヴィ', [L('の左横')], { race: 'ゴッド', power: '5000' }),
  metal: c('龍神メタル', [L('の右横。'), L('３体がリンクしていて')], { race: 'ゴッド', power: '7000' }),
  metal2: c('めたる', L('相手のクロスギア１つか')),
  jaoga: c('鬼ヶ羅刹 ジャオウガ', L('《鬼ヶ羅刹 ジャオウガ》がなければ'), { cost: '6' }),
  kizu: c('きずぐい', ['このクリーチャーが攻撃する時、自分のシールドを１つ、手札に加える。', L('自分のカードはシールドゾーンを離れない')]),
  rose: c('ローゼルド', L('山札が５枚以下なら')),
  gunter: c('ギュンター', L('これらのクリーチャーが出ること')),
  drawer: c('ひくやつ', 'このクリーチャーが出た時、カードを１枚引く。'),
  kenji: c('ケンジ', L('その３枚の中から')),
  seiiki: spell('せいいき', L('進化ではないクリーチャーを１体、マナ')),
  manif: c('マニフェスト', L('自分の手札の枚数より小さい')),
  sp2: spell('２こすと', 'カードを１枚引く。', { cost: '2' }),
  jackie: c('ジャッキー', L('進化ではないアウトレイジなら')),
  out: c('あうと', [], { race: 'アウトレイジ' }),
});
const { T, reg, put, act, newGame, cast, foeCast, attack, setup, some, zone, endTurn, bodies, settle } = h;
const count = (s: GameState, p: 0 | 1, z: 'battle' | 'hand' | 'graveyard' | 'shield' | 'deck' | 'mana') => s.players[p].zones[z].length;

describe('ex16', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('ドミティウス：文明ごとに1体ずつ出す', () => {
    let s = setup(1);
    const xs = [T.c0, T.c1, T.c2, T.c3, T.c3].map((x) => put(s, 0, x.id, 'deck'));
    s = cast(s, T.domi.id);
    expect(xs.filter((x) => s.cards[x].zone === 'battle')).toHaveLength(4);
  });
  it('フルスロット：タップしてクロスギアをクロス', () => {
    let s = newGame();
    const f = put(s, 0, T.full.id, 'battle');
    const g = put(s, 0, T.gear.id, 'battle');
    s = settle(act(s, { type: 'TAP_ABILITY', player: 0, iid: f } as never));
    expect(s.cards[g].equippedTo).toBe(f);
  });
  it('信玄はサムライのギアだけ、ハートフは山札のギアを出してクロス', () => {
    let s = setup(2);
    const [g, sg] = [put(s, 0, T.gear.id, 'battle'), put(s, 0, T.sgear.id, 'battle')];
    s = cast(s, T.shingen.id);
    expect(s.cards[g].equippedTo).toBeUndefined();
    expect(s.cards[sg].equippedTo).toBeDefined();
    const d = put(s, 0, T.gear.id, 'deck');
    s = cast(s, T.heart.id);
    expect(def(s, reg, s.cards[d].equippedTo!).name).toBe('ハートフ');
  });
  it('ジャックポット：マナのドラゴンの数だけ見る', () => {
    let s = setup(1);
    put(s, 0, T.dragon.id, 'mana');
    const deep = put(s, 0, T.dragon.id, 'deck');
    put(s, 0, T.body.id, 'deck');
    expect(cast(s, T.jack.id).cards[deep].zone).toBe('deck');
    s = setup(1);
    some(s, 0, T.dragon.id, 'mana', 2);
    const d2 = put(s, 0, T.dragon.id, 'deck');
    put(s, 0, T.body.id, 'deck');
    expect(cast(s, T.jack.id).cards[d2].zone).toBe('battle');
  });
  it('鬼寄せ：次の闇か火が4安い', () => {
    const s = cast(setup(1), T.oniyose.id);
    expect(effectiveCost(s, reg, 0, put(s, 0, T.dragon.id, 'hand'))).toBe(2);
    expect(effectiveCost(s, reg, 0, put(s, 0, T.c0.id, 'hand'))).toBe(1);
  });
  it('エメラル：手札を裏向きでシールドにし、別の1枚を手札へ', () => {
    let s = setup(1);
    const [x] = bodies(s, 0, 'hand', 1);
    const [sh] = bodies(s, 0, 'shield', 1);
    s = cast(s, T.emerald.id, (p) => (p.kind === 'chooseMode' ? ['1'] : p.candidates?.includes(sh) ? [sh] : p.candidates?.includes(x) ? [x] : undefined));
    expect(zone(s, x, sh)).toEqual(['shield', 'hand']);
    expect(s.cards[x].faceUp).toBeFalsy();
  });
  it('ハックル：選んだシールドがある間、小さいクリーチャーにブロックされない', () => {
    let s = setup(1);
    const b = put(s, 0, T.body.id, 'battle');
    bodies(s, 0, 'shield', 1);
    s = cast(s, T.hackle.id);
    expect(keywords(s, reg, b).unblockableBySmaller).toBe(true);
  });
  it('ケンザン：ブロッカーは手札、それ以外は山札の下', () => {
    let s = setup(2);
    const b = put(s, 0, T.blocker.id, 'deck');
    s = cast(s, T.kenzan.id);
    const n = put(s, 0, T.body.id, 'deck');
    s = cast(s, T.kenzan.id);
    expect(zone(s, b, n)).toEqual(['hand', 'deck']);
    expect(s.players[0].zones.deck[0]).toBe(n);
  });
  it('モモギンガ：相手のターン中に離れたら追加ターン', () => {
    const s = setup(1);
    put(s, 0, T.momoginga.id, 'battle');
    expect(cast(s, T.ownKill.id).players[0].extraTurns).toBe(0);
    const t = endTurn(s);
    t.cards[put(t, 1, T.mana.id, 'mana')].tapped = false;
    expect(foeCast(t, T.foeKill.id).players[0].extraTurns).toBe(1);
  });
  it('モモキング：どの種族の進化も乗り、1安い', () => {
    const s = setup(4);
    const m = put(s, 0, T.momoking.id, 'battle');
    const e = put(s, 0, T.evo.id, 'hand');
    expect(effectiveCost(s, reg, 0, e)).toBe(4);
    expect(settle(act(s, { type: 'PLAY_CARD', player: 0, iid: e, evolveOn: m })).cards[e].under).toContain(m);
  });
  it('ウィズダム：新しいシールドに裏向きで重ね、2回タップさせる', () => {
    let s = setup(1);
    bodies(s, 0, 'shield', 1);
    const es = bodies(s, 1, 'battle', 2);
    const [b, a] = bodies(s, 0, 'deck', 2);
    s = cast(s, T.wisdom.id, (p) => (p.kind === 'selectCards' && p.candidates?.includes(es[0]) ? [es.find((x) => !s.cards[x].tapped) ?? es[0]] : undefined));
    expect(count(s, 0, 'shield')).toBe(2);
    expect(s.cards[b].under).toEqual([a]);
    expect(s.cards[b].faceUp).toBeFalsy();
    expect(es.some((x) => s.cards[x].tapped)).toBe(true);
  });
  it('イメン＝ボアロ・ナム＝デッドマン：全文明になり、5枚タップしてマナへ', () => {
    let s = setup(1);
    put(s, 0, T.imen.id, 'battle');
    expect(def(s, reg, s.players[0].zones.deck[0]).civilizations).toHaveLength(5);
    s = cast(s, T.nam.id);
    expect(count(s, 0, 'mana')).toBe(6);
    expect(s.players[0].zones.mana.every((x) => s.cards[x].tapped)).toBe(true);
  });
  it('ブラックルシファー：墓地の進化を回収して残る。なければ破壊', () => {
    const s = setup(1);
    const l = put(s, 0, T.luci.id, 'battle');
    expect(cast(s, T.ownKill.id).cards[l].zone).toBe('graveyard');
    const e = put(s, 0, T.evoDC.id, 'graveyard');
    expect(zone(cast(s, T.ownKill.id), l, e)).toEqual(['battle', 'hand']);
  });
  it('リボルバー：互いにマナを6枚残し、相手のマナはタップイン', () => {
    let s = setup(8);
    bodies(s, 1, 'mana', 9);
    s = cast(s, T.revolver.id);
    expect([count(s, 0, 'mana'), count(s, 1, 'mana')]).toEqual([6, 6]);
    expect(s.cards[put(s, 1, T.body.id, 'mana')].tapped).toBe(true);
  });
  it('龍神ヘヴィとメタルがリンクする', () => {
    let s = setup(2);
    const v = put(s, 0, T.heavy.id, 'battle');
    s = cast(s, T.metal.id);
    expect(s.cards[v].godLinks).toHaveLength(1);
    expect(power(s, reg, v)).toBe(12000);
  });
  it('ジャオウガ：鬼タイムでタダ、2体目は出せない', () => {
    const s = newGame();
    bodies(s, 0, 'shield', 3);
    bodies(s, 1, 'shield', 3);
    const j = put(s, 0, T.jaoga.id, 'hand');
    expect(effectiveCost(s, reg, 0, j)).toBe(6);
    put(s, 0, T.body.id, 'mana');
    put(s, 0, T.c2.id, 'mana');
    expect(effectiveCost(s, reg, 0, j)).toBe(0);
    put(s, 0, T.jaoga.id, 'battle');
    expect(effectiveCost(s, reg, 0, j)).toBe(6);
  });
  it('ローゼルド：山札が5枚以下なら、攻撃以外では負けない', () => {
    const s = newGame();
    put(s, 0, T.rose.id, 'battle');
    expect(cannotLose(s, reg, 0, true)).toBeNull();
    s.players[0].zones.deck.splice(0, s.players[0].zones.deck.length - 5);
    expect(cannotLose(s, reg, 0, true)).not.toBeNull();
    expect(cannotLose(s, reg, 0, false, true)).toBeNull();
  });
  it('ギュンター・ペガサス：マナから出したクリーチャーの出た時の能力は働かない', () => {
    let s = newGame();
    bodies(s, 1, 'shield', 5);
    const ds = some(s, 0, T.drawer.id, 'mana', 2);
    s = attack(s, put(s, 0, T.gunter.id, 'battle'));
    expect(zone(s, ...ds)).toEqual(['battle', 'battle']);
    expect(count(s, 0, 'hand')).toBe(0);
  });
  it('ケンジ・キングダム：落とした3枚からだけ出す', () => {
    let s = setup(1);
    const old = put(s, 0, T.big.id, 'graveyard');
    const xs = bodies(s, 0, 'deck', 3);
    s = cast(s, T.kenji.id);
    expect(s.cards[old].zone).toBe('graveyard');
    expect(xs.filter((x) => s.cards[x].zone === 'battle')).toHaveLength(1);
  });
  it('母なる星域：マナの枚数以下の進化を出す', () => {
    let s = setup(3);
    const b = put(s, 0, T.body.id, 'battle');
    put(s, 0, T.momoking.id, 'battle');
    const e = put(s, 0, T.evo.id, 'mana');
    s = cast(s, T.seiiki.id, (p) => (p.candidates?.includes(b) ? [b] : undefined));
    expect(zone(s, b, e)).toEqual(['mana', 'battle']);
  });
  it('マニフェスト：手札の枚数より小さいコストの呪文だけ', () => {
    let s = newGame();
    bodies(s, 1, 'shield', 5);
    const m = put(s, 0, T.manif.id, 'battle');
    const x = put(s, 0, T.sp2.id, 'hand');
    bodies(s, 0, 'hand', 1);
    expect(attack(s, m).cards[x].zone).toBe('hand');
    bodies(s, 0, 'hand', 1);
    s = attack(s, m);
    expect(s.cards[x].zone).toBe('graveyard');
  });
  it('ジャッキー：アウトレイジなら出す', () => {
    const s = newGame();
    bodies(s, 1, 'shield', 5);
    const j = put(s, 0, T.jackie.id, 'battle');
    const o = put(s, 0, T.out.id, 'deck');
    expect(attack(s, j).cards[o].zone).toBe('battle');
    const b = put(s, 0, T.body.id, 'deck');
    expect(attack(s, j).cards[b].zone).toBe('graveyard');
  });
  it('龍神メタル(ex16)：マナかクロスギアの片方だけ', () => {
    let s = setup(1);
    const [g, m] = [put(s, 1, T.gear.id, 'battle'), put(s, 1, T.body.id, 'mana')];
    s = cast(s, T.metal2.id, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    expect(zone(s, g, m)).toEqual(['battle', 'graveyard']);
  });
  it('キズグイ：シールド合計6つ以下なら、攻撃中は自分のシールドが離れない', () => {
    const run = (foe: number) => {
      const s = newGame();
      bodies(s, 0, 'shield', 2);
      bodies(s, 1, 'shield', foe);
      return count(attack(s, put(s, 0, T.kizu.id, 'battle')), 0, 'shield');
    };
    expect([run(5), run(4)]).toEqual([1, 2]);
  });
});
