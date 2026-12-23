import { describe, expect, it } from 'vitest';
import { def, effectiveCost, keywords, power } from '../engine/queries';
import type { GameState } from '../engine/types';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_EX15 } from './officialRestEx15';

// 手動が残っていた公式カードの文（officialRestEx15.ts）
const L = lineFinder(REST_EX15);
const W = { type: 'ドラグハート・ウエポン', power: '', race: '' };
const h = harness({
  ...Object.fromEntries((['光', '水', '火', '自然'] as const).map((civ, i) => [`c${i}`, c(`いろ${civ}`, [], { civ })])) as Record<'c0' | 'c1' | 'c2' | 'c3', ReturnType<typeof c>>,
  admiral: c('アドミラル', [`${L('タップして次の')}\n\n ${L('プレイヤーを一人選ぶ')}`]),
  barom: spell('バロムほう', L('闇以外のカードをすべて')),
  apollo: c('アポロヌス', L('相手がこのクリーチャーを選んだ時、自身のマナ')),
  big100: c('ビッグ100', L('パワーを２倍する')),
  dead: c('デス・フェニックス', L('進化V：ドラゴン・ゾンビ'), { type: '進化クリーチャー', race: 'フェニックス', power: '9000' }),
  dz: c('どらぞん', [], { race: 'ドラゴン・ゾンビ' }),
  fb: c('ふぁいば', [], { race: 'ファイアー・バード' }),
  duel: spell('完全決闘', [L('合計５つになるよう'), L('自分のシールドはブレイクされない')]),
  nex: c('ネックス', L('ファイアー・バード１体につき')),
  joe: spell('友ジョー', L('コスト９以下の光')),
  tyrano: spell('ティラノ', L('自身のシールドをすべて')),
  strig: spell('とりがー', ['S・トリガー', 'カードを１枚引く。']),
  spark: spell('スパーク', L('文明を１つ選び')),
  fightTime: spell('闘うべき時', L('自分はゲームに勝利する')),
  ruin: spell('滅亡の光', L('クリエイターそれぞれ')),
  god: c('ごっど', [], { race: 'ゴッド', power: '5000' }),
  zscratch: spell('ゼニスクラッチ', L('そのカードがゼニスなら')),
  zenith: c('ぜにす', [], { race: 'ゼニス', cost: '11' }),
  gate: spell('デスゲート', L('タップしていないクリーチャーを')),
  black: spell('ブラックタッチ', L('コストが一番大きいカード')),
  jakon: spell('じゃこん', L('２枚カードを引く')),
  morto: c('グレンモルト', L('コスト２以下のドラグハート')),
  w4: c('ひのけん', [], { ...W, civ: '火', cost: '4' }),
  w4w: c('みずのけん', [], { ...W, civ: '水', cost: '4' }),
  arcadia: spell('アルカディア', L('両方を選んでもよい')),
  angel: c('えんじぇる', [], { race: 'エンジェル・コマンド' }),
  onnen: spell('おんねん', L('墓地にあるカードの枚数と同じか')),
  seikon: spell('せいこん', L('持っていた文明の数')),
  multi: c('たしょく', [], { civ: '光/闇/火' }),
  nero: c('ネロ', L('自分のナイトが破壊された時')),
  knight: c('ないと', [], { race: 'ナイト' }),
  kspell: spell('ないとじゅもん', 'カードを１枚引く。', { race: 'ナイト', cost: '6' }),
  amadeus: c('アマデウス', L('同じ名前を持つカードが２枚以上'), { power: '15000' }),
  boku: spell('ぼくだって', L('それと同じコストを持つ他のカード')),
  killed: spell('殺した', L('相手はそれと同じ名前の')),
  sato: c('切札の里', [L('召喚コストを２少なく'), L('クリーチャーすべてに「スピード')], { type: 'ドラゴニック・フィールド', power: '', race: '' }),
  bol: c('ボルシャックてすと', [], { cost: '5' }),
  mugen: spell('無限攻撃革命', ['このターン、自分のクリーチャー１体のパワーを+6000し、「パワード・ブレイカー」を与える。', L('革命０：このターン')]),
  ore: spell('オレは決闘者', L('次に召喚する自分のドラゴン')),
  dragon: c('どらごん', [], { race: 'アーマード・ドラゴン', cost: '5' }),
  oath: c('熱血の誓い', [L('他のドラゴンを１枚'), L('ワールド・ドラゴンを追加')], { type: 'DMフィールド', power: '', race: '' }),
  aqua: c('アクア・ブラザーズ', L('リキッド・ピープルを１体')),
  liquid: c('りきっど', [], { race: 'リキッド・ピープル', cost: '6' }),
  leo: c('レオ', L('革命２：')),
  yujo: c('友情の誓い', L('多色カードを自分のマナゾーンに置いた時'), { type: 'DMフィールド', power: '', race: '' }),
  kuju: spell('九十九語', L('すべてのクリーチャーを自身のマナ')),
  drawer: c('ひくやつ', 'このクリーチャーが出た時、カードを１枚引く。'),
  jola: c('ジョラゴン', L('２枚のコストの合計より')),
  vv8: c('VV8', ['このクリーチャーが出た時、このクリーチャーに封印を１つ付ける。', L('禁断機動')]),
  ouginga: c('オウギンガ', L('コスト10以下のドラグハート・クリーチャー')),
  gaial: c('ガイアール', L('自分のシールドがブレイクされる時、そのシールドを見る')),
  hunter: c('さいきっく', [], { type: 'サイキック・クリーチャー', race: 'ハンター', cost: '3' }),
  cost3: c('さんこすと', [], { cost: '3' }),
});
const { T, reg, put, act, newGame, cast, foeCast, attack, setup, some, zone, endTurn, bodies, settle } = h;
const count = (s: GameState, p: 0 | 1, z: 'battle' | 'hand' | 'graveyard' | 'shield' | 'deck' | 'mana') => s.players[p].zones[z].length;

describe('ex15', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('アドミラル：相手は自分のマナを2枚手札に戻す', () => {
    let s = newGame();
    const a = put(s, 0, T.admiral.id, 'battle');
    bodies(s, 1, 'mana', 3);
    const who: number[] = [];
    s = settle(act(s, { type: 'TAP_ABILITY', player: 0, iid: a } as never), (p) => { who.push(p.player); return undefined; });
    expect([count(s, 1, 'mana'), count(s, 1, 'hand')]).toEqual([1, 2]);
    expect(who).toEqual([0, 1]);
  });
  it('バロム砲：両者の闇以外のマナが墓地へ', () => {
    let s = setup(1);
    const [a, b, d] = [put(s, 0, T.c0.id, 'mana'), put(s, 1, T.c3.id, 'mana'), put(s, 1, T.body.id, 'mana')];
    s = cast(s, T.barom.id);
    expect(zone(s, a, b, d)).toEqual(['graveyard', 'graveyard', 'mana']);
  });
  it('アポロヌス：選ばれたら相手のマナがすべて墓地へ', () => {
    let s = newGame();
    put(s, 0, T.apollo.id, 'battle');
    s.activePlayer = 1;
    for (const x of some(s, 1, T.mana.id, 'mana', 3)) s.cards[x].tapped = false;
    s = foeCast(s, T.foeKill.id);
    expect(count(s, 1, 'mana')).toBe(0);
  });
  it('ビッグ100：バトルに負けた相手と同じコストをすべて山札の下に', () => {
    let s = setup(1);
    const foes = [put(s, 1, T.body.id, 'battle'), put(s, 1, T.apollo.id, 'battle'), put(s, 1, T.big.id, 'battle')];
    const me = put(s, 0, T.god.id, 'battle');
    s = cast(s, T.big100.id, (p) => (p.candidates?.includes(me) ? [me] : p.candidates?.includes(foes[0]) ? [foes[0]] : undefined));
    expect(power(s, reg, me)).toBe(10000);
    expect(zone(s, ...foes)).toEqual(['graveyard', 'deck', 'battle']);
  });
  it('ビッグ100：バトルに勝たれたら、何も動かない', () => {
    let s = setup(1);
    const [a, b] = [put(s, 1, T.big.id, 'battle'), put(s, 1, T.liquid.id, 'battle')];
    const me = put(s, 0, T.body.id, 'battle');
    s = cast(s, T.big100.id, (p) => (p.candidates?.includes(me) ? [me] : p.candidates?.includes(a) ? [a] : undefined));
    expect(zone(s, me, a, b)).toEqual(['graveyard', 'battle', 'battle']);
  });
  it('デス・フェニックス：ドラゴン・ゾンビとファイアー・バードの上に出す', () => {
    let s = setup(1);
    const [a, b] = [put(s, 0, T.dz.id, 'battle'), put(s, 0, T.fb.id, 'battle')];
    const d = put(s, 0, T.dead.id, 'hand');
    expect(() => act(s, { type: 'PLAY_CARD', player: 0, iid: d, evolveFrom: [a] } as never)).toThrow();
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: d, evolveFrom: [a, b] } as never));
    expect([s.cards[d].zone, s.cards[d].under.length]).toEqual(['battle', 2]);
  });
  it('完全決闘：シールドが5つになり、次の自分のターンまでブレイクされない', () => {
    let s = setup(1);
    some(s, 0, T.body.id, 'shield', 2);
    s = cast(s, T.duel.id);
    expect(count(s, 0, 'shield')).toBe(5);
    const atk = put(s, 1, T.body.id, 'battle');
    s = endTurn(s);
    s = attack(s, atk, undefined, undefined, 1);
    expect(count(s, 0, 'shield')).toBe(5);
  });
  it('NEX：攻撃中だけ墓地のファイアー・バードの数パワーが上がる', () => {
    let s = newGame();
    const n = put(s, 0, T.nex.id, 'battle');
    some(s, 0, T.fb.id, 'graveyard', 3);
    expect(power(s, reg, n)).toBe(1000);
    const foe = put(s, 1, T.body.id, 'battle');
    s.cards[foe].tapped = true;
    s = attack(s, n, foe);
    expect(zone(s, n, foe)).toEqual(['battle', 'graveyard']);
  });
  it('友ジョー：文明ごとに1体出し、残りは手札、能力は次の自分のターンまで', () => {
    let s = setup(1);
    const xs = [T.c0, T.c1, T.body, T.c2, T.c2].map((x) => put(s, 0, x.id, 'deck'));
    s = cast(s, T.joe.id);
    expect(zone(s, ...xs).filter((z) => z === 'battle')).toHaveLength(4);
    expect(zone(s, ...xs).filter((z) => z === 'hand')).toHaveLength(1);
    s = endTurn(s);
    for (const x of xs.filter((i) => s.cards[i].zone === 'battle')) expect(keywords(s, reg, x)).toMatchObject({ slayer: true, blocker: true, speedAttacker: true });
  });
  it('ティラノ：シールドを手札に加え、S・トリガーは使える', () => {
    let s = setup(1);
    const x = put(s, 1, T.strig.id, 'shield');
    put(s, 1, T.body.id, 'shield');
    s = cast(s, T.tyrano.id);
    expect(count(s, 1, 'shield')).toBe(0);
    expect(s.cards[x].zone).toBe('graveyard');
  });
  it('スパーク：選んだ文明だけタップ', () => {
    let s = setup(1);
    const [a, b] = [put(s, 1, T.c0.id, 'battle'), put(s, 1, T.c1.id, 'battle')];
    s = cast(s, T.spark.id, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    expect([s.cards[a].tapped, s.cards[b].tapped]).toEqual([false, true]);
  });
  it('闘うべき時：シールドがなくなれば勝つ', () => {
    let s = setup(1);
    some(s, 1, T.body.id, 'shield', 2);
    s = cast(s, T.fightTime.id);
    expect(s.winner).toBeNull();
    s = setup(1);
    some(s, 1, T.body.id, 'shield', 1);
    s = cast(s, T.fightTime.id);
    expect(s.winner).toBe(0);
  });
  it('滅亡の光：ゴッドは最初の攻撃の終わりにアンタップ', () => {
    let s = setup(1);
    some(s, 1, T.body.id, 'shield', 5);
    const [g, b] = [put(s, 0, T.god.id, 'battle'), put(s, 0, T.body.id, 'battle')];
    s = attack(attack(cast(s, T.ruin.id), g), b);
    expect([s.cards[g].tapped, s.cards[b].tapped]).toEqual([false, true]);
    s = attack(s, g);
    expect(s.cards[g].tapped).toBe(true);
  });
  it('デスゲート：アンタップしている相手を破壊し、それより小さいコストを墓地から出す', () => {
    let s = setup(1);
    const [t, u] = [put(s, 1, T.big.id, 'battle'), put(s, 1, T.cost3.id, 'battle')];
    s.cards[t].tapped = true;
    const [a, b] = [put(s, 0, T.body.id, 'graveyard'), put(s, 0, T.cost3.id, 'graveyard')];
    s = cast(s, T.gate.id);
    expect(zone(s, t, u, a, b)).toEqual(['battle', 'graveyard', 'battle', 'graveyard']);
  });
  it('ブラックタッチ：一番コストが大きいカードを捨てさせる', () => {
    let s = setup(1);
    const [a, b] = [put(s, 1, T.liquid.id, 'hand'), put(s, 1, T.cost3.id, 'hand')];
    const [x, y] = [put(s, 0, T.big.id, 'graveyard'), put(s, 0, T.dragon.id, 'graveyard')];
    s = cast(s, T.black.id);
    expect(zone(s, a, b, x, y)).toEqual(['graveyard', 'hand', 'graveyard', 'hand']);
  });
  it('じゃこん：破壊した数の2倍引く', () => {
    let s = setup(1);
    bodies(s, 0, 'battle', 3);
    s = cast(s, T.jakon.id, (p) => p.candidates?.slice(0, 2));
    expect([count(s, 0, 'battle'), count(s, 0, 'hand')]).toEqual([1, 4]);
  });
  it('グレンモルト：コスト4は火だけ出せて、装備する', () => {
    let s = setup(1);
    const [a, b] = [put(s, 0, T.w4w.id, 'hyperspatial'), put(s, 0, T.w4.id, 'hyperspatial')];
    s = cast(s, T.morto.id);
    expect(zone(s, a, b)).toEqual(['hyperspatial', 'battle']);
    expect(s.cards[b].equippedTo).toBeDefined();
  });
  it('アルカディア：エンジェル・コマンドがいれば両方', () => {
    let s = setup(1);
    put(s, 0, T.angel.id, 'battle');
    const [a, b] = [put(s, 1, T.body.id, 'battle'), put(s, 1, T.big.id, 'battle')];
    s = cast(s, T.arcadia.id, (p) => (p.kind === 'chooseMode' ? ['2'] : p.candidates?.includes(a) ? [a] : undefined));
    expect(s.cards[a].zone).not.toBe('battle');
    expect(s.cards[b].tapped).toBe(true);
    expect(count(s, 1, 'hand')).toBe(1);
  });
  it('おんねん：墓地の枚数以下のコストだけ', () => {
    let s = setup(1);
    bodies(s, 0, 'graveyard', 3);
    const [a, b] = [put(s, 1, T.dragon.id, 'battle'), put(s, 1, T.cost3.id, 'battle')];
    s = cast(s, T.onnen.id);
    expect(zone(s, a, b)).toEqual(['battle', 'graveyard']);
  });
  it('せいこん：文明の数だけマナが増える', () => {
    let s = setup(1);
    put(s, 0, T.multi.id, 'battle');
    s = cast(s, T.seikon.id);
    expect(count(s, 0, 'mana')).toBe(4);
  });
  it('ネロ：ナイトが破壊されたらナイト呪文を唱える', () => {
    let s = setup(1);
    put(s, 0, T.nero.id, 'battle');
    const k = put(s, 0, T.knight.id, 'battle');
    const [x, y] = [put(s, 0, T.sp.id, 'hand'), put(s, 0, T.kspell.id, 'hand')];
    s = cast(s, T.ownKill.id, (p) => (p.candidates?.includes(k) ? [k] : undefined));
    expect(zone(s, x, y)).toEqual(['hand', 'graveyard']);
  });
  it('アマデウス：墓地に同じ名前が2枚になったら破壊される', () => {
    let s = newGame();
    for (const id of [T.multi.id, T.body.id]) s.cards[put(s, 0, id, 'mana')].tapped = false;
    const a = put(s, 0, T.amadeus.id, 'battle');
    put(s, 0, T.sp.id, 'graveyard');
    s = cast(s, T.strig.id);
    expect(s.cards[a].zone).toBe('battle');
    s = cast(s, T.sp.id);
    expect(s.cards[a].zone).toBe('graveyard');
  });
  it('ぼくだって：マナに同じコストがなければもう1枚', () => {
    let s = setup(1);
    put(s, 0, T.liquid.id, 'deck');
    s = cast(s, T.boku.id);
    expect(count(s, 0, 'mana')).toBe(3);
    s = setup(1);
    put(s, 0, T.body.id, 'deck');
    s = cast(s, T.boku.id);
    expect(count(s, 0, 'mana')).toBe(2);
  });
  it('殺した：同じ名前は攻撃できず、出せない', () => {
    let s = setup(1);
    const [a, b, o] = [put(s, 1, T.body.id, 'battle'), put(s, 1, T.body.id, 'battle'), put(s, 1, T.big.id, 'battle')];
    s = cast(s, T.killed.id, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect(keywords(s, reg, b)).toMatchObject({ cannotAttack: true, cannotBlock: true });
    expect(keywords(s, reg, o).cannotAttack).toBeFalsy();
    s = endTurn(s);
    s.cards[put(s, 1, T.mana.id, 'mana')].tapped = false;
    const x = put(s, 1, T.body.id, 'hand');
    try { s = settle(act(s, { type: 'PLAY_CARD', player: 1, iid: x })); } catch { /* 召喚できない */ }
    expect(s.cards[x].zone).not.toBe('battle');
  });
  it('切札の里：ボルシャックが軽く速い', () => {
    const s = setup(1);
    put(s, 0, T.sato.id, 'battle');
    const [x, y] = [put(s, 0, T.bol.id, 'hand'), put(s, 0, T.bol.id, 'battle')];
    expect(effectiveCost(s, reg, 0, x)).toBe(3);
    expect(keywords(s, reg, y).speedAttacker).toBe(true);
  });
  it('無限攻撃革命：シールドがなければ、選んだクリーチャーだけ攻撃のたびにアンタップ', () => {
    let s = setup(1);
    some(s, 1, T.body.id, 'shield', 9);
    const [a, b] = [put(s, 0, T.body.id, 'battle'), put(s, 0, T.body.id, 'battle')];
    s = cast(s, T.mugen.id, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    s = attack(attack(s, b), a);
    expect([s.cards[a].tapped, s.cards[b].tapped]).toEqual([false, true]);
  });
  it('オレは決闘者：次のドラゴンが軽く、速く、ターンの終わりにアンタップ', () => {
    let s = setup(3);
    some(s, 1, T.body.id, 'shield', 5);
    s = cast(s, T.ore.id);
    const d = put(s, 0, T.dragon.id, 'hand');
    expect(effectiveCost(s, reg, 0, d)).toBe(2);
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: d }));
    s = attack(s, d);
    expect(s.cards[d].tapped).toBe(true);
    s = endTurn(s);
    expect(s.cards[d].tapped).toBe(false);
    expect(keywords(s, reg, d).blocker).toBe(true);
  });
  it('熱血の誓い：どのゾーンのクリーチャーもワールド・ドラゴン', () => {
    const s = newGame();
    put(s, 0, T.oath.id, 'battle');
    const xs = (['battle', 'hand', 'graveyard', 'mana', 'deck'] as const).map((z) => put(s, 0, T.body.id, z));
    for (const x of xs) expect(def(s, reg, x).races).toContain('ワールド・ドラゴン');
    expect(def(s, reg, put(s, 1, T.body.id, 'hand')).races).not.toContain('ワールド・ドラゴン');
  });
  it('アクア・ブラザーズ：手札7枚以上なら各ターン1度ただで召喚', () => {
    let s = newGame();
    put(s, 0, T.aqua.id, 'battle');
    const [a, b] = some(s, 0, T.liquid.id, 'hand', 2);
    const play = (iid: string) => settle(act(s, { type: 'PLAY_CARD', player: 0, iid, alt: 0 } as never));
    expect(() => play(a)).toThrow();
    bodies(s, 0, 'hand', 7);
    s = play(a);
    expect(s.cards[a].zone).toBe('battle');
    expect(() => play(b)).toThrow();
  });
  it('レオ：シールド2つ以下ならブレイクされたカードがS・トリガー', () => {
    let s = newGame();
    put(s, 0, T.leo.id, 'battle');
    const x = put(s, 0, T.cost3.id, 'shield');
    const atk = put(s, 1, T.body.id, 'battle');
    s = attack(endTurn(s), atk, undefined, undefined, 1);
    expect(s.cards[x].zone).toBe('battle');
  });
  it('友情の誓い：多色マナはアンタップして置ける', () => {
    let s = newGame();
    put(s, 0, T.yujo.id, 'battle');
    const m = put(s, 0, T.multi.id, 'hand');
    s.phase = 'charge';
    s = settle(act(s, { type: 'CHARGE_MANA', player: 0, iid: m } as never));
    expect([s.cards[m].zone, s.cards[m].tapped]).toEqual(['mana', false]);
  });
  it('九十九語：両者のマナからすべて出て、出た時の能力は使えない', () => {
    let s = setup(1);
    s.cards[s.players[0].zones.mana[0]].cardId = T.sp.id;
    const [a, b] = [put(s, 0, T.drawer.id, 'mana'), put(s, 1, T.drawer.id, 'mana')];
    s.cards[a].tapped = false;
    s = cast(s, T.kuju.id);
    expect(zone(s, a, b)).toEqual(['battle', 'battle']);
    expect([count(s, 0, 'hand'), count(s, 1, 'hand')]).toEqual([0, 0]);
  });
  it('ジョラゴン：2枚の合計より小さいコストまで山札の下に置き、2枚を手札に加える', () => {
    let s = newGame();
    some(s, 1, T.body.id, 'shield', 2);
    const j = put(s, 0, T.jola.id, 'battle');
    const [a, b, d] = [put(s, 1, T.cost3.id, 'battle'), put(s, 1, T.cost3.id, 'battle'), put(s, 1, T.liquid.id, 'battle')];
    const tops = [put(s, 0, T.dragon.id, 'deck'), put(s, 0, T.body.id, 'deck')];
    s = attack(s, j, undefined, (p) => (p.candidates?.includes(d) ? [a, b] : undefined));
    expect(zone(s, ...tops)).toEqual(['hand', 'hand']);
    expect(zone(s, a, b, d).filter((z) => z === 'deck')).toHaveLength(1);
  });
  it('VV8：封印がなくなったら追加ターン', () => {
    let s = setup(1);
    s = cast(s, T.vv8.id);
    const v = s.players[0].zones.battle.at(-1)!;
    expect(def(s, reg, v).abilities!.some((a) => a.when === 'onSealsCleared' && a.effects[0].type === 'extraTurn')).toBe(true);
  });
  it('ガイアール：ブレイクされたシールドを墓地に置き、同じコストのハンターを出す', () => {
    let s = newGame();
    put(s, 0, T.gaial.id, 'battle');
    const [x, y] = [put(s, 0, T.cost3.id, 'shield'), put(s, 0, T.cost3.id, 'shield')];
    const hu = put(s, 0, T.hunter.id, 'hyperspatial');
    const atk = put(s, 1, T.body.id, 'battle');
    s = attack(endTurn(s), atk, undefined, undefined, 1);
    expect(zone(s, x, y).sort()).toEqual(['graveyard', 'shield']);
    expect(s.cards[hu].zone).toBe('battle');
  });
});
