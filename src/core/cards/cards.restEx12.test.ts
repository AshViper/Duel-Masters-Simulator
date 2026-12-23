import { describe, expect, it } from 'vitest';
import { Ctx } from '../engine/engine';
import { attackTargets, def, effectiveCost, keywords, power } from '../engine/queries';
import type { GameState } from '../engine/types';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_EX12 } from './officialRestEx12';

// 手動が残っていた公式カードの文（officialRestEx12.ts）
const L = lineFinder(REST_EX12);
const water = { civ: '水' };
const field = { type: 'D2フィールド', power: '' };
const h = harness({
  dragon: c('どらごん', [], { race: 'アーマード・ドラゴン', cost: '5' }),
  water: c('みず', [], water),
  fire: c('ひ', [], { civ: '火' }),
  light: c('ひかり', [], { civ: '光', cost: '5' }),
  shinobi: c('しのび', [], { race: 'シノビ', cost: '4' }),
  haste: c('はやい', 'スピードアタッカー', { civ: '火' }),
  strig: spell('わな', ['S・トリガー', 'カードを１枚引く。']),
  van: c('ヴァン', L('相手がコマンドまたは')),
  viola: c('ヴィオラ', L('自分の進化ではないドラゴンが破壊')),
  zoro: c('ゾロスター', L('シールドが墓地または山札')),
  lock: c('ロック', L('相手はxB能力を使えない')),
  sst: spell('スーパー', ['カードを１枚引く。', 'xB次の自分のターンの終わりまで、相手のクリーチャーは攻撃もブロックもできない。']),
  burn: spell('シールドやき', '相手のシールドを１つ選び、持ち主の墓地に置く。'),
  gyab: c('ギャブル', L('選んだ呪文を自分が')),
  marshal: c('マーシャル', L('出た時、自分の手札を３枚まで')),
  garza: c('ガルザ', [L('かわりにファンキー・ナイトメアを'), L('他のファンキー・ナイトメアを')], { race: 'ファンキー・ナイトメア' }),
  funky: c('ファンキー', [], { race: 'ファンキー・ナイトメア' }),
  mach: c('マッハ', L('相手のシールドが２つ以下')),
  tako: c('タコンチュ', [L('種族にマジック・コマンド'), L('かわりに相手はカードを５枚')], water),
  zato: c('ザトー', [L('各ターンの終わりに、自分のシノビ'), L('シノビが８枚以上')], field),
  yaiba: c('ヤイバ', L('自分が勝ったら、そのクリーチャー'), { power: '9000' }),
  joe: c('ジョー星', L('すべて、文明を失う'), field),
  mixel: c('ミクセル', L('相手はそれを自身の山札')),
  star: spell('星龍', L('次の自分のターンの終わりまで')),
  tenda: c('テンダネス', L('それを、山札の一番下'), field),
  tiger: c('タイガ', L('マナ武装 ５：自分のターン')),
  town: c('タウン', [L('このD２フィールドを展開する時'), L('自分の墓地にあるクリーチャー１体')], { ...field, cost: '6' }),
  jack: spell('ジャックポット', L('ドラゴン・クリーチャーを数え')),
  hippo: c('ヒッポポ', L('自分がこのクリーチャーを見せて'), { cost: '9' }),
  purin: c('プリン', L('ガチンコ・ジャッジでこのクリーチャー')),
  judge: spell('しょうぶ', '相手とガチンコ・ジャッジする。自分が勝ったら、カードを１枚引く。'),
  fiona: c('フィオナ', [L('自分のクリーチャーが攻撃される'), L('そのクリーチャーは可能なら')], field),
  dream: c('ドリーム', [], { race: 'ドリームメイト' }),
  parlor: c('パーロック', L('カードを１枚引いてもよい'), field),
  frappe: c('フラッペ', L('水のクリーチャーでもある'), water),
  cata: c('キャタピラ', L('いずれかのプレイヤーが')),
  ale: spell('エール', L('捨てた手札がスノーフェアリー')),
  snow: c('ゆき', [], { race: 'スノーフェアリー' }),
  apache: c('アパッチ', L('コスト４以下でカードに')),
  yusui: spell('湧水', L('自分の水または自然')),
  bella: c('ベラ', L('墓地に置かせる')),
  glory: c('えいこう', [L('すべてのバトルに勝つ')], { civ: '光', cost: '8' }),
  maru: c('マルハ', L('自分のコスト４以上の'), { civ: '光', cost: '6' }),
  dione: c('ディオーネ', L('バトルゾーンに出たターン'), water),
  child: c('こども', L('相手の進化クリーチャーと')),
  hound: c('かほう', L('自分のカードをシールドゾーン')),
  addS: spell('シールドふやし', '自分の山札の上から１枚目を裏向きのまま、新しいシールドとしてシールドゾーンに加える。'),
  sword: spell('ダイヤソード', L('相手プレイヤーを攻撃することが')),
  wall: c('かべ', 'このクリーチャーは攻撃できない。'),
  hibiki: c('ヒビキ', L('相手のマナゾーンからカード')),
  binta: c('ビンタ', L('自分のクリーチャーの数以下')),
  dachi: c('ダチッコ', L('次に召喚する自分のビート')),
  beat: c('ビート', [], { race: 'ビートジョッキー', cost: '5' }),
  bow: c('おおゆみ', [L('火のクリーチャーとバトル中'), L('手札以外のどこから')]),
  byoi: c('ビョイト', L('「ブロッカー」を持つ光または水')),
  pippi: c('ピッピー', L('自分の光のクリーチャーの召喚')),
});
const { T, reg, put, act, newGame, cast, foeCast, attack, setup, some, zone, endTurn, bodies, settle, top } = h;
const count = (s: GameState, p: 0 | 1, z: 'battle' | 'hand' | 'graveyard' | 'shield' | 'deck' | 'mana') => s.players[p].zones[z].length;
const pickOf = (...x: string[]) => (p: { candidates?: string[] }) => (x.some((y) => p.candidates?.includes(y)) ? x.filter((y) => p.candidates!.includes(y)) : undefined);
/** 相手のターンにして、相手のマナを用意する */
const foeTurn = (s: GameState, n = 5) => {
  s = endTurn(s);
  for (let i = 0; i < n; i++) s.cards[put(s, 1, T.mana.id, 'mana')].tapped = false;
  return s;
};

describe('ex11・ex12', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('ヴァン：相手のドラゴンは出るかわりに墓地に置かれる', () => {
    let s = newGame();
    put(s, 0, T.van.id, 'battle');
    s = foeTurn(s, 7);
    s = foeCast(foeCast(s, T.dragon.id), T.water.id);
    expect([count(s, 1, 'battle'), count(s, 1, 'graveyard')]).toEqual([1, 1]);
  });
  it('ヴィオラ：ドラゴンが裏向きのシールドになる', () => {
    let s = setup(1);
    put(s, 0, T.viola.id, 'battle');
    const d = put(s, 0, T.dragon.id, 'battle');
    s = cast(s, T.ownKill.id, pickOf(d));
    expect([s.cards[d].zone, !!s.cards[d].faceUp]).toEqual(['shield', false]);
  });
  it('ゾロスター：相手のターン中、墓地に置かれるシールドは手札に加わる', () => {
    let s = newGame();
    put(s, 0, T.zoro.id, 'battle');
    some(s, 0, T.body.id, 'shield', 2);
    s = foeCast(foeTurn(s), T.burn.id);
    expect([count(s, 0, 'shield'), count(s, 0, 'hand'), count(s, 0, 'graveyard')]).toEqual([1, 1, 0]);
  });
  it('ギャブル：相手の山札の呪文を使い、相手の墓地に置く', () => {
    let s = setup(1);
    const x = put(s, 1, T.sp.id, 'deck');
    s = cast(s, T.gyab.id);
    expect([count(s, 0, 'hand'), s.cards[x].zone]).toEqual([1, 'graveyard']);
  });
  it('マーシャル：入れたS・トリガーを使える', () => {
    let s = setup(1);
    const x = put(s, 0, T.strig.id, 'hand');
    s = cast(s, T.marshal.id, pickOf(x));
    expect(s.cards[x].zone).toBe('graveyard');
    expect(count(s, 0, 'hand')).toBe(1);
  });
  it('ガルザ：墓地の4枚を払って破壊を防ぎ、墓地からも出る', () => {
    let s = setup(1);
    const g = put(s, 0, T.garza.id, 'battle');
    some(s, 0, T.funky.id, 'graveyard', 4);
    s = cast(s, T.ownKill.id, pickOf(g));
    expect([s.cards[g].zone, count(s, 0, 'graveyard')]).toEqual(['battle', 1]);
    s = newGame();
    const g2 = put(s, 0, T.garza.id, 'graveyard');
    some(s, 0, T.funky.id, 'graveyard', 4);
    s = endTurn(s);
    expect(s.cards[g2].zone).toBe('graveyard');
    s = endTurn(s);
    expect([s.cards[g2].zone, count(s, 0, 'graveyard')]).toEqual(['battle', 0]);
  });
  it('マッハ：相手のシールドが2つ以下の時だけ破壊されない', () => {
    for (const [n, z] of [[2, 'battle'], [3, 'graveyard']] as const) {
      let s = setup(1);
      some(s, 1, T.body.id, 'shield', n);
      const m = put(s, 0, T.mach.id, 'battle');
      s = cast(s, T.ownKill.id, pickOf(m));
      expect(s.cards[m].zone).toBe(z);
    }
  });
  it('タコンチュ：相手のターンに破壊されるかわりに相手が5枚引く', () => {
    let s = newGame();
    const t = put(s, 0, T.tako.id, 'battle');
    expect(def(s, reg, put(s, 0, T.water.id, 'battle')).races).toContain('マジック・コマンド');
    s = foeTurn(s);
    const before = count(s, 1, 'hand');
    s = foeCast(s, T.foeKill.id, pickOf(t));
    expect([s.cards[t].zone, power(s, reg, t), count(s, 1, 'hand') - before]).toEqual(['battle', 6000, 5]);
  });
  it('ザトー：各ターンの終わりにシノビを下に置き、8枚で全員のカードを山札へ', () => {
    let s = newGame();
    const z = put(s, 0, T.zato.id, 'battle');
    some(s, 0, T.shinobi.id, 'hand', 8);
    bodies(s, 1, 'battle', 2);
    some(s, 1, T.body.id, 'shield', 2);
    for (let i = 0; i < 7; i++) s = endTurn(s);
    expect(s.cards[z].under).toHaveLength(7);
    expect(count(s, 1, 'battle')).toBe(2);
    s = endTurn(s);
    if (s.cards[z].zone === 'battle') s = endTurn(endTurn(s));
    expect([count(s, 1, 'battle'), count(s, 1, 'shield'), count(s, 0, 'battle')]).toEqual([0, 0, 0]);
  });
  it('ヤイバ：ガチンコ・ジャッジに勝ったらバトルする', () => {
    let s = newGame();
    const y = put(s, 0, T.yaiba.id, 'battle');
    s = foeTurn(s);
    put(s, 0, T.hippo.id, 'deck');
    s = foeCast(s, T.body.id);
    expect([count(s, 1, 'battle'), s.cards[y].zone]).toEqual([0, 'battle']);
  });
  it('ジョー星：文明が合わなくても使え、文明を持たない', () => {
    let s = newGame();
    const m = put(s, 0, T.fire.id, 'mana');
    const x = put(s, 0, T.water.id, 'hand');
    expect(() => act(s, { type: 'PLAY_CARD', player: 0, iid: x })).toThrow();
    put(s, 0, T.joe.id, 'battle');
    s.cards[m].tapped = false;
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: x }));
    expect([s.cards[x].zone, def(s, reg, x).civilizations]).toEqual(['battle', ['zero']]);
  });
  it('ミクセル：マナより重いクリーチャーは山札の下へ', () => {
    let s = newGame();
    put(s, 0, T.mixel.id, 'battle');
    s = foeTurn(s, 1);
    const x = put(s, 1, T.dragon.id, 'graveyard');
    s = foeCast(s, T.revive.id);
    expect([s.cards[x].zone, s.players[1].zones.deck[0]]).toEqual(['deck', x]);
  });
  it('星龍：次の自分のターンの終わりまで、シールドがS・トリガーになる', () => {
    let s = setup(1);
    const x = put(s, 0, T.sp.id, 'shield');
    s = endTurn(cast(s, T.star.id));
    const a = put(s, 1, T.body.id, 'battle');
    s = attack(s, a, undefined, undefined, 1);
    expect(s.cards[x].zone).toBe('graveyard');
  });
  it('テンダネス：スプラッシュ・クイーンがいなければ引かない', () => {
    let s = newGame();
    put(s, 0, T.tenda.id, 'battle');
    const t = top(s);
    s = endTurn(s);
    expect([s.players[0].zones.deck[0], count(s, 0, 'hand')]).toEqual([t, 0]);
  });
  it('タイガ：相手は1枚だけ残して捨てる', () => {
    let s = newGame();
    put(s, 0, T.tiger.id, 'battle');
    some(s, 0, T.body.id, 'mana', 5);
    bodies(s, 1, 'hand', 4);
    s = endTurn(s);
    expect(count(s, 1, 'graveyard')).toBe(3);
  });
  it('タウン：手札を捨てて2軽く展開し、Dスイッチで弱くする', () => {
    let s = setup(4);
    bodies(s, 0, 'hand', 1);
    const x = put(s, 0, T.town.id, 'hand');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: x, alt: 0 } as never));
    expect([s.cards[x].zone, count(s, 0, 'graveyard')]).toEqual(['battle', 1]);
    s = endTurn(s);
    const f = put(s, 1, T.big.id, 'battle');
    s = endTurn(s);
    expect(power(s, reg, f)).toBe(8000);
  });
  it('ジャックポット：マナのドラゴンの数だけ見て出す', () => {
    let s = setup(1);
    const d = put(s, 0, T.dragon.id, 'deck');
    put(s, 0, T.body.id, 'deck');
    some(s, 0, T.dragon.id, 'mana', 2);
    s = cast(s, T.jack.id);
    expect(s.cards[d].zone).toBe('battle');
  });
  it('ヒッポポは勝った時だけ、プリンは見せるだけで出る', () => {
    let s = setup(1);
    const x = put(s, 0, T.hippo.id, 'deck');
    const p = put(s, 1, T.purin.id, 'deck');
    s = cast(s, T.judge.id);
    expect([zone(s, x, p), count(s, 0, 'hand')]).toEqual([['battle', 'battle'], 1]);
    s = setup(1);
    const y = put(s, 1, T.hippo.id, 'deck');
    s = cast(s, T.judge.id);
    expect(s.cards[y].zone).toBe('deck');
  });
  it('フィオナ：ドリームメイトなら攻撃を中止する', () => {
    for (const [id, z] of [[T.dream.id, 'battle'], [T.water.id, 'graveyard']] as const) {
      let s = newGame();
      put(s, 0, T.fiona.id, 'battle');
      const me = put(s, 0, T.body.id, 'battle');
      s.cards[me].tapped = true;
      s = endTurn(s);
      s.cards[me].tapped = true;
      const f = put(s, 1, T.big.id, 'battle');
      const m = put(s, 0, id, 'deck');
      s = attack(s, f, me, undefined, 1);
      expect(zone(s, me, m)).toEqual([z, 'mana']);
    }
  });
  it('パーロック：攻撃した時に引いて、能力のないクリーチャーを出す', () => {
    let s = newGame();
    some(s, 1, T.body.id, 'shield', 2);
    put(s, 0, T.parlor.id, 'battle');
    const a = put(s, 0, T.body.id, 'battle');
    const [x, y] = [put(s, 0, T.water.id, 'hand'), put(s, 0, T.haste.id, 'hand')];
    s = attack(s, a, undefined, pickOf(x));
    expect(zone(s, x, y)).toEqual(['battle', 'hand']);
  });
  it('フラッペ：光は水でもあり、火はちがう', () => {
    const s = newGame();
    put(s, 0, T.frappe.id, 'battle');
    expect(def(s, reg, put(s, 0, T.light.id, 'battle')).civilizations).toEqual(['light', 'water']);
    expect(def(s, reg, put(s, 0, T.fire.id, 'battle')).civilizations).toEqual(['fire']);
    expect(def(s, reg, put(s, 1, T.light.id, 'battle')).civilizations).toEqual(['light']);
  });
  it('キャタピラ：踏み倒したクリーチャーは自分のものでも破壊。召喚なら残る', () => {
    let s = setup(3);
    s = cast(s, T.cata.id);
    expect(count(s, 0, 'battle')).toBe(1);
    const x = put(s, 0, T.dragon.id, 'graveyard');
    s = cast(s, T.revive.id);
    expect(s.cards[x].zone).toBe('graveyard');
    s = setup(1);
    const y = put(s, 0, T.cata.id, 'graveyard');
    s = cast(s, T.revive.id);
    expect(s.cards[y].zone).toBe('graveyard');
  });
  it('エール：捨てたのがスノーフェアリーなら2体', () => {
    for (const [id, n] of [[T.snow.id, 1], [T.water.id, 2]] as const) {
      let s = setup(1);
      bodies(s, 1, 'battle', 3);
      put(s, 0, id, 'hand');
      s = cast(s, T.ale.id);
      expect(count(s, 1, 'battle')).toBe(n);
    }
  });
  it('湧水：水か自然がいなければコスト3以下だけ', () => {
    for (const [w, z] of [[true, 'battle'], [false, 'graveyard']] as const) {
      let s = setup(1);
      if (w) put(s, 0, T.water.id, 'battle');
      const d = put(s, 0, T.dragon.id, 'graveyard');
      s = cast(s, T.yusui.id);
      expect(s.cards[d].zone).toBe(z);
    }
  });
  it('えいこう：表向きのシールドにあっても、自分のクリーチャーがバトルに勝つ', () => {
    let s = newGame();
    const g = put(s, 0, T.glory.id, 'shield');
    const [a, f] = [put(s, 0, T.body.id, 'battle'), put(s, 1, T.big.id, 'battle')];
    s.cards[f].tapped = true;
    expect(keywords(s, reg, a).winsAllBattles).toBeFalsy();
    s.cards[g].faceUp = true;
    s = attack(s, a, f);
    expect(zone(s, a, f)).toEqual(['battle', 'graveyard']);
  });
  it('マルハ：コスト4以上のかわりにコスト3以下を破壊', () => {
    let s = setup(1);
    const m = put(s, 0, T.maru.id, 'battle');
    const b = put(s, 0, T.body.id, 'battle');
    s = cast(s, T.ownKill.id, pickOf(m));
    expect(zone(s, m, b)).toEqual(['battle', 'graveyard']);
  });
  it('ディオーネ・こども：スピードアタッカーは攻撃できず、タップして出る', () => {
    let s = setup(1);
    some(s, 1, T.body.id, 'shield', 2);
    put(s, 0, T.dione.id, 'battle');
    s = cast(s, T.haste.id);
    const x = s.players[0].zones.battle.at(-1)!;
    expect(attackTargets(s, reg, 0, x)).toEqual([]);
    s = newGame();
    put(s, 0, T.child.id, 'battle');
    s = foeCast(foeCast(foeTurn(s), T.haste.id), T.water.id);
    expect(s.players[1].zones.battle.map((i) => s.cards[i].tapped)).toEqual([true, false]);
  });
  it('かほう：シールドが増えたら相手1体を止める', () => {
    let s = setup(1);
    put(s, 0, T.hound.id, 'battle');
    const f = put(s, 1, T.body.id, 'battle');
    s = endTurn(cast(s, T.addS.id));
    expect([keywords(s, reg, f).cannotAttack, keywords(s, reg, f).cannotBlock]).toEqual([true, true]);
  });
  it('ダイヤソード：攻撃できないクリーチャーも出たばかりのクリーチャーも、プレイヤーだけ攻撃できる', () => {
    let s = setup(3);
    some(s, 1, T.body.id, 'shield', 2);
    const f = put(s, 1, T.body.id, 'battle');
    s.cards[f].tapped = true;
    const w = put(s, 0, T.wall.id, 'battle');
    s = cast(cast(s, T.body.id), T.sword.id);
    const b = s.players[0].zones.battle.at(-1)!;
    expect(attackTargets(s, reg, 0, w)).toEqual([{ kind: 'player' }]);
    expect(attackTargets(s, reg, 0, b)).toEqual([{ kind: 'player' }]);
  });
  it('ヒビキ：相手のターンに呪文を唱えたらマナを1枚失う', () => {
    let s = newGame();
    put(s, 0, T.hibiki.id, 'battle');
    s = foeTurn(s, 3);
    s = foeCast(s, T.sp.id);
    expect(count(s, 1, 'mana')).toBe(2);
  });
  it('ビンタ：自分のクリーチャーの数以下のコスト', () => {
    let s = setup(1);
    const [a, b] = [put(s, 1, T.shinobi.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    s = cast(s, T.binta.id);
    expect(zone(s, a, b)).toEqual(['battle', 'graveyard']);
  });
  it('ダチッコ・ピッピー：コスト軽減', () => {
    let s = setup(1);
    s = cast(s, T.dachi.id);
    expect(effectiveCost(s, reg, 0, put(s, 0, T.beat.id, 'hand'))).toBe(2);
    put(s, 0, T.pippi.id, 'battle');
    expect(effectiveCost(s, reg, 0, put(s, 0, T.light.id, 'hand'))).toBe(4);
    expect(effectiveCost(s, reg, 0, put(s, 0, T.dragon.id, 'hand'))).toBe(5);
  });
  it('おおゆみ：火とのバトルでは破壊されず、手札以外から出たらシールドを増やす', () => {
    for (const [id, z] of [[T.fire.id, 'battle'], [T.water.id, 'graveyard']] as const) {
      let s = newGame();
      const [a, f] = [put(s, 0, T.bow.id, 'battle'), put(s, 1, id, 'battle')];
      s.cards[f].tapped = true;
      s = attack(s, a, f);
      expect(zone(s, a, f)).toEqual([z, 'graveyard']);
    }
    let s = newGame();
    put(s, 0, T.bow.id, 'battle');
    s = foeCast(foeTurn(s), T.body.id);
    expect(count(s, 0, 'shield')).toBe(0);
    put(s, 1, T.body.id, 'graveyard');
    s = foeCast(s, T.revive.id);
    expect(count(s, 0, 'shield')).toBe(1);
  });
  it('下にあったカードを出す・手札に加える', () => {
    const dead = c('デッド', L('その下に重ねてあった進化ではない'));
    const ice = c('クレバス', L('このクリーチャーがバトルゾーンを離れた時'));
    const h2 = harness({ dead, ice, d: c('ど', [], { race: 'ドラゴン' }), n: c('ふつう', []) });
    for (const [id, zs] of [[dead.id, ['battle', 'graveyard']], [ice.id, ['hand', 'hand']]] as const) {
      let s = h2.setup(1);
      const x = h2.put(s, 0, id, 'battle');
      const [d, n] = [h2.put(s, 0, h2.T.d.id, 'hand'), h2.put(s, 0, h2.T.n.id, 'hand')];
      for (const u of [d, n]) (new Ctx(s, h2.reg) as unknown as { putUnder(a: string, b: string, p: number): void }).putUnder(u, x, 0);
      s = h2.cast(s, h2.T.ownKill.id, (p) => (p.candidates?.includes(x) ? [x] : undefined));
      expect(h2.zone(s, d, n)).toEqual(zs);
    }
  });
  it('ゾロスター：相手は{xB}能力を使えない（呪文のほかの効果は使える）', () => {
    for (const lock of [false, true]) {
      let s = setup(1);
      if (lock) put(s, 1, T.lock.id, 'battle');
      const f = put(s, 1, T.body.id, 'battle');
      const x = put(s, 0, T.sst.id, 'hand');
      s.cards[x].superBack = true; // シールドがないものとして使う
      s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: x }));
      expect([count(s, 0, 'hand'), !!keywords(s, reg, f).cannotAttack]).toEqual([1, !lock]);
    }
  });
});
