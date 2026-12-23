import { describe, expect, it } from 'vitest';
import { applyAction } from '../engine/engine';
import { def, entryBlocked, isUntargetable, keywords, power } from '../engine/queries';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_X } from './officialRestX';

/** DMX-21・DMR-18 の文を実際に動かして確かめる */
const L = lineFinder(REST_X);
const EVO = { type: '進化クリーチャー', power: '6000', cost: '1' };

const { T, reg, put, act, settle, newGame, cast, attack, setup, some, zone, endTurn, bodies, foeCast } = harness({
  evo: c('しんか', '進化―自分のクリーチャー１体の上に置く。', EVO),
  lightBody: c('ひかり', [], { civ: '光' }),
  phoenix: c('フェニ', [], { race: 'フェニックス' }),
  dragon: c('りゅう', [], { race: 'ドラゴン', civ: '火' }),
  burn: c('アポロヌス', L('相手は、このクリーチャーを選ぶ時、自身のマナゾーン')),
  alfa: c('アルファ', L('誰も、光以外のクリーチャーを召喚したり')),
  universe: c('ユニバース', ['進化―自分のクリーチャー１体の上に置く。', L('最後の１枚でフェニックスならば')], EVO),
  galaxy: c('ギャラクシー', L('シールド・フォース（このクリーチャーが')),
  gear: c('トッパ', ['クロスギア', L('このカードがクロスされていない時'), L('これをクロスしたクリーチャーは、パワーを+2000され')], { type: 'クロスギア', power: '' }),
  rupia: c('マッハルピア', L('進化ではないアーマード・ドラゴンをすべて手札に戻す')),
  arm: c('アーマ', [], { race: 'アーマード・ドラゴン' }),
  bolFire: spell('ボルファイア', L('自分のクリーチャー１体のパワーを+1000する。相手のクリーチャーを１体選ぶ')),
  fireCard: c('ひ', [], { civ: '火' }),
  musou: spell('むそう', L('相手のパワー9000以下のクリーチャーを１体破壊する。バトルゾーンに自分の')),
  yamato: c('大和', [], {}),
  white: spell('ホワイトアウト', L('進化でも光でもないクリーチャーをすべて')),
  rosso: c('ロッソ', L('闇以外のクリーチャーをすべて破壊する。その後、各プレイヤーは')),
  rapia: c('ラピア', L('種族にフェニックスを追加する')),
  cure: c('キュア', ['進化―自分のクリーチャー１体の上に置く。', L('下にあるカードを好きな数選び墓地に置いてもよい')], EVO),
  noData: c('ノーデータ', L('自分の手札を１枚、新しいシールドとしてシールドゾーンに裏向きにして置いてもよい')),
  chu: c('チュートピア', [L('手札からしかクリーチャーを'), L('かわりに光のコスト９の手札を')]),
  nine: c('きゅう', [], { civ: '光', cost: '9' }),
  masterG: c('マスターG', L('偶数か奇数のどちらかを選ぶ')),
  unknown: c('しょうたい', L('好きな数のクリーチャーを自分の手札からバトルゾーンに出す。このターンの後')),
  gallo: c('ギャロウィン', L('このクリーチャーがタップしていたら')),
  mach: c('マッハ', L('相手のシールドが２つ以下なら、このクリーチャーは破壊されない')),
  dyson: c('ダイソン', L('相手のシールドの数と同じ枚数、自分の手札を捨てる')),
  kill: c('キルビリー', L('自分の墓地にカードが８枚以上あれば')),
  taiman: c('タイマン', L('このクリーチャーのアタック中')),
  shu: c('シュパック', L('相手のシールドが２つ以下なら、クリーチャーを自分のマナゾーンから召喚し')),
  tapRage: c('さんぐん', L('自分のクリーチャーがタップした時、自分のクリーチャーをすべて')),
  foeTap: spell('タップ', '相手のクリーチャーを１体選び、タップする。'),
  last: c('ラスト', L('そのシールドの持ち主はそれを自身の山札に加えてシャッフルする')),
  mike: c('ミケ', L('次の相手のターンのはじめに、そのクリーチャーを破壊する')),
  zaro: c('ザロスト', L('自分のシールドをひとつ墓地に置いてもよい。そうしたら、このクリーチャーを')),
  polka: c('ポルカ', L('その中のドラゴンではないカードをすべて')),
  pancho: c('パンチョウ', L('自分の手札にある進化クリーチャーを１体、相手に見せて'), { cost: '5' }),
  can: c('キャンサム', L('のパワーを+1000し、ターンの終わりにアンタップする')),
  decoy: c('アクア特攻兵 デコイ', L('《アクア特攻兵 デコイ》以外選べない')),
  scream: spell('スクリーム', L('自分の山札の上から６枚を墓地に置く')),
});

describe('DMX-21・DMR-18', () => {
  it('選ばれた時に相手のマナがすべて墓地へ', () => {
    const s = setup();
    const x = put(s, 1, T.burn.id, 'battle');
    const r = cast(s, T.foeKill.id);
    expect(zone(r, x)).toEqual(['graveyard']);
    expect(r.players[0].zones.mana).toHaveLength(0);
  });

  it('光以外は召喚も詠唱もできない', () => {
    const s = setup();
    put(s, 1, T.alfa.id, 'battle');
    for (const [id, ok] of [[T.body.id, false], [T.sp.id, false], [T.lightBody.id, true]] as const) expect(!applyAction(s, { type: 'PLAY_CARD', player: 0, iid: put(s, 0, id, 'hand') }, reg).error).toBe(ok);
  });

  it('最後の1枚がフェニックスなら勝つ', () => {
    for (const [under, winner] of [[T.phoenix.id, 0], [T.body.id, null]] as const) {
      const s = setup();
      const b = put(s, 0, under, 'battle');
      bodies(s, 1, 'shield', 3);
      const u = put(s, 0, T.universe.id, 'hand');
      expect(attack(settle(act(s, { type: 'PLAY_CARD', player: 0, iid: u, evolveOn: b })), u).winner ?? null).toBe(winner);
    }
  });

  it('シールド・フォース：選んだシールドがある間だけ離れない', () => {
    const s = setup();
    const [sh] = bodies(s, 0, 'shield', 1);
    const r = cast(s, T.galaxy.id);
    const x = r.players[0].zones.battle[0];
    expect(keywords(r, reg, x).blocker).toBe(true);
    const own = (p: { candidates?: string[] }) => (p.candidates?.includes(x) ? [x] : undefined);
    expect(zone(cast(structuredClone(r), T.ownKill.id, own), x)).toEqual(['battle']);
    r.players[0].zones.shield = [];
    r.cards[sh].zone = 'graveyard';
    r.players[0].zones.graveyard.push(sh);
    expect(zone(cast(r, T.ownKill.id, own), x)).toEqual(['graveyard']);
  });

  it('クロスしていない時だけドラゴンが1少ない', () => {
    const s = newGame();
    const g = put(s, 0, T.gear.id, 'battle');
    const b = put(s, 0, T.body.id, 'battle');
    s.cards[g].equippedTo = b;
    expect(power(s, reg, b)).toBe(5000);
    expect(keywords(s, reg, b).extraBreak).toBe(1);
  });

  it('このターンに出した非進化のアーマード・ドラゴンだけ手札に戻る', () => {
    const s = setup();
    put(s, 0, T.rupia.id, 'battle');
    const old = put(s, 0, T.arm.id, 'battle');
    const r = cast(s, T.arm.id);
    const now = r.players[0].zones.battle.at(-1)!;
    expect(zone(endTurn(r), old, now)).toEqual(['battle', 'hand']);
  });

  it('墓地の火の枚数だけ強くしてバトル', () => {
    const s = setup();
    const a = put(s, 0, T.body.id, 'battle'); // 3000
    some(s, 0, T.fireCard.id, 'graveyard', 7);
    const b = put(s, 1, T.big.id, 'battle'); // 9000
    expect(zone(cast(s, T.bolFire.id), a, b)).toEqual(['battle', 'graveyard']);
  });

  it('武者・大和・紫電があれば合計12000まで破壊', () => {
    for (const has of [false, true]) {
      const s = setup();
      if (has) put(s, 0, T.yamato.id, 'battle');
      const foes = bodies(s, 1, 'battle', 5);
      const r = cast(s, T.musou.id, (p) => (has && p.kind === 'selectCards' ? foes : undefined));
      expect(r.players[1].zones.battle).toHaveLength(has ? 1 : 4);
    }
  });

  it('進化でも光でもないクリーチャーをシールドへ、その数だけ自分のシールドを増やす', () => {
    const s = setup();
    bodies(s, 1, 'battle', 2);
    const l = put(s, 1, T.lightBody.id, 'battle');
    const r = cast(s, T.white.id);
    expect(zone(r, l)).toEqual(['battle']);
    expect([r.players[1].zones.shield.length, r.players[0].zones.shield.length]).toEqual([2, 2]);
  });

  it('闇以外を破壊し、闇以外の手札を捨てる', () => {
    const s = setup();
    const l = put(s, 1, T.lightBody.id, 'battle');
    const h = put(s, 1, T.lightBody.id, 'hand');
    const d = put(s, 1, T.body.id, 'hand');
    expect(zone(cast(s, T.rosso.id), l, h, d)).toEqual(['graveyard', 'graveyard', 'hand']);
  });

  it('マナ・墓地・バトルゾーンだけフェニックスになる', () => {
    const s = newGame();
    put(s, 0, T.rapia.id, 'battle');
    const has = (z: 'mana' | 'graveyard' | 'battle' | 'hand') => def(s, reg, put(s, 0, T.body.id, z)).races.includes('フェニックス');
    expect([has('mana'), has('graveyard'), has('battle'), has('hand')]).toEqual([true, true, true, false]);
  });

  it('下のカードを墓地に置いた数だけシールドを増やす', () => {
    const s = setup();
    const b = put(s, 0, T.body.id, 'battle');
    bodies(s, 1, 'shield', 2);
    const u = put(s, 0, T.cure.id, 'hand');
    expect(attack(settle(act(s, { type: 'PLAY_CARD', player: 0, iid: u, evolveOn: b })), u).players[0].zones.shield).toHaveLength(1);
  });

  it('ターンの終わりに手札とシールドを入れ替える', () => {
    const s = setup();
    put(s, 0, T.noData.id, 'battle');
    const [sh] = bodies(s, 0, 'shield', 1);
    const [h] = bodies(s, 0, 'hand', 1);
    const r = endTurn(s, (p) => (p.candidates?.includes(sh) ? [sh] : undefined));
    expect(zone(r, h, sh)).toEqual(['shield', 'hand']);
  });

  it('手札以外から出せない・光のコスト9を捨てて離れない', () => {
    const s = setup();
    const x = put(s, 0, T.chu.id, 'battle');
    const g = put(s, 0, T.body.id, 'graveyard');
    expect(zone(cast(structuredClone(s), T.revive.id), g)).toEqual(['graveyard']);
    const n = put(s, 0, T.nine.id, 'hand');
    expect(zone(cast(s, T.ownKill.id), x, n)).toEqual(['battle', 'graveyard']);
  });

  it('偶数・奇数を当てるととどまる', () => {
    for (const [pick, z] of [['1', 'battle'], ['0', 'graveyard']] as const) {
      const s = setup();
      const x = put(s, 0, T.masterG.id, 'battle');
      const [t] = bodies(s, 1, 'hand', 1); // コスト1
      s.players[1].zones.hand = [];
      s.cards[t].zone = 'deck';
      s.players[1].zones.deck.push(t);
      const r = cast(s, T.ownKill.id, (p) => (p.kind === 'chooseMode' ? [pick] : undefined));
      expect(zone(r, x)).toEqual([z]);
      expect(r.players[1].zones.deck[0]).toBe(t);
    }
  });

  it('手札を好きな数出して、相手に追加ターン', () => {
    const s = setup();
    bodies(s, 0, 'hand', 3);
    const r = cast(s, T.unknown.id);
    expect(r.players[0].zones.battle).toHaveLength(4);
    expect(r.players[1].extraTurns).toBe(1);
  });

  it('タップしている時だけ、破壊された時に働く', () => {
    for (const tapped of [true, false]) {
      const s = setup();
      const x = put(s, 0, T.gallo.id, 'battle');
      s.cards[x].tapped = tapped;
      const f = put(s, 1, T.body.id, 'battle');
      expect(zone(cast(s, T.ownKill.id), f)).toEqual([tapped ? 'graveyard' : 'battle']);
    }
  });

  it('相手のシールドが2つ以下なら破壊されない', () => {
    for (const [n, z] of [[2, 'battle'], [3, 'graveyard']] as const) {
      const s = setup();
      const x = put(s, 0, T.mach.id, 'battle');
      bodies(s, 1, 'shield', n);
      expect(zone(cast(s, T.ownKill.id), x)).toEqual([z]);
    }
  });

  it('5枚引いて相手のシールドの数だけ捨てる', () => {
    const s = setup();
    bodies(s, 1, 'shield', 3);
    expect(cast(s, T.dyson.id).players[0].zones.hand).toHaveLength(2);
  });

  it('墓地8枚を戻して相手すべて-8000', () => {
    const s = newGame();
    const k = put(s, 0, T.kill.id, 'battle');
    bodies(s, 0, 'graveyard', 8);
    bodies(s, 1, 'shield', 1);
    const [a] = bodies(s, 1, 'battle', 1);
    const b = put(s, 1, T.big.id, 'battle');
    const r = attack(s, k);
    expect(zone(r, a, b)).toEqual(['graveyard', 'battle']);
    expect(r.players[0].zones.graveyard).toHaveLength(0);
  });

  it('攻撃中だけ相手はクリーチャーを出せない', () => {
    const s = newGame();
    const x = put(s, 0, T.taiman.id, 'battle');
    const h = put(s, 1, T.body.id, 'hand');
    expect(entryBlocked(s, reg, 1, h)).toBeNull();
    s.combat = { attacker: x, attackingPlayer: 0, target: { kind: 'player' } } as never;
    expect(entryBlocked(s, reg, 1, h)).toBeTruthy();
  });

  it('マナゾーンから召喚し、ターンの終わりに進化を戻す', () => {
    const s = setup();
    put(s, 0, T.shu.id, 'battle');
    const m = put(s, 0, T.body.id, 'mana');
    const e = put(s, 0, T.evo.id, 'mana');
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: m }));
    expect(zone(r, m)).toEqual(['battle']);
    expect(zone(endTurn(r), e)).toEqual(['hand']);
  });

  it('相手にタップされたら全員アンタップ', () => {
    const s = setup();
    some(s, 1, T.mana.id, 'mana', 3);
    const x = put(s, 0, T.tapRage.id, 'battle');
    const t = endTurn(s);
    t.players[1].zones.mana.forEach((i) => (t.cards[i].tapped = false));
    expect(foeCast(t, T.foeTap.id).cards[x].tapped).toBe(false);
  });

  it('シールドを山札に混ぜ、ターンの終わりに戻る', () => {
    const s = setup();
    bodies(s, 1, 'shield', 3);
    const r = cast(s, T.last.id);
    expect(r.players[1].zones.shield).toHaveLength(2);
    expect(endTurn(r).players[1].zones.shield).toHaveLength(3);
  });

  it('蘇生したクリーチャーは次の相手のターンのはじめに破壊', () => {
    const s = setup();
    const g = put(s, 0, T.body.id, 'graveyard');
    const r = cast(s, T.mike.id);
    expect(zone(r, g)).toEqual(['battle']);
    expect(zone(endTurn(r), g)).toEqual(['graveyard']);
  });

  it('ターンのはじめにシールドを墓地に置いて復活', () => {
    const s = setup();
    const z = put(s, 0, T.zaro.id, 'graveyard');
    bodies(s, 0, 'shield', 1);
    const r = endTurn(endTurn(s));
    expect(zone(r, z)).toEqual(['battle']);
    expect(r.players[0].zones.shield).toHaveLength(0);
  });

  it('ドラゴンだけを山札の上に残す', () => {
    const s = setup();
    const ds = [put(s, 0, T.dragon.id, 'deck'), put(s, 0, T.body.id, 'deck'), put(s, 0, T.dragon.id, 'deck')];
    const r = cast(s, T.polka.id, (p) => (p.candidates?.includes(ds[0]) && (p.min ?? 0) === 2 ? [ds[2], ds[0]] : undefined));
    expect(r.players[0].zones.deck.slice(-2)).toEqual([ds[2], ds[0]]);
    expect(r.players[0].zones.deck.slice(0, 4)).toContain(ds[1]);
  });

  it('進化クリーチャーを見せると2少なく召喚できる', () => {
    const s = setup(3);
    const x = put(s, 0, T.pancho.id, 'hand');
    const play = () => applyAction(s, { type: 'PLAY_CARD', player: 0, iid: x, alt: 0 } as never, reg).error;
    expect(play()).toBeTruthy();
    put(s, 0, T.evo.id, 'hand');
    expect(play()).toBeFalsy();
  });

  it('+1000 し、ターンの終わりにアンタップ', () => {
    const s = setup();
    const [a] = bodies(s, 0, 'battle', 1);
    bodies(s, 1, 'shield', 3);
    const r = attack(cast(s, T.can.id), a);
    expect([power(r, reg, a), r.cards[a].tapped]).toEqual([4000, true]);
    expect(endTurn(r).cards[a].tapped).toBe(false);
  });

  it('デコイ以外は選べない', () => {
    const s = setup();
    const d = put(s, 0, T.decoy.id, 'battle');
    const [a] = bodies(s, 0, 'battle', 1);
    expect([isUntargetable(s, reg, d), isUntargetable(s, reg, a)].map(Boolean)).toEqual([false, true]);
  });

  it('6枚落として、闇のクリーチャーと進化を回収', () => {
    const s = setup();
    const a = put(s, 0, T.body.id, 'graveyard');
    const b = put(s, 0, T.evo.id, 'graveyard');
    expect(zone(cast(s, T.scream.id, (p) => (p.candidates?.includes(a) ? [a] : p.candidates?.includes(b) ? [b] : undefined)), a, b)).toEqual(['hand', 'hand']);
  });
});
