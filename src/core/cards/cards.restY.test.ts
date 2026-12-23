import { describe, expect, it } from 'vitest';
import { applyAction } from '../engine/engine';
import { entryBlocked, evalCondition, keywords, matchFilter, power } from '../engine/queries';
import type { PlayerId } from '../engine/types';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_Y } from './officialRestY';

/** DMX-22・DMR-19 の文を実際に動かして確かめる */
const L = lineFinder(REST_Y);
const EVO = { type: '進化クリーチャー', power: '6000', cost: '1' };

const { T, reg, put, act, settle, newGame, cast, attack, setup, some, zone, endTurn, bodies, foeCast, top } = harness({
  fire: c('ひ', [], { civ: '火', power: '3000', cost: '2' }),
  bigFire: c('ひだい', [], { civ: '火', power: '5000', cost: '4' }),
  evo: c('しんか', '進化―自分のクリーチャー１体の上に置く。', EVO),
  natureInv: c('しんりゃく', '進化―自分のクリーチャー１体の上に置く。', { ...EVO, civ: '自然', race: '侵略者' }),
  stackDraw: c('かさねドロー', L('置いた時、カードを１枚引く')),
  perOwn: c('キンコング', L('そのクリーチャーの上にタップして置いてもよい')),
  janken: c('ジャンケン', L('相手プレイヤーとジャンケンで勝敗を決める')),
  jankenBattle: c('ジャンケンバトル', L('かわりに相手とジャンケンする'), { power: '1000' }),
  rock: c('グー', L('相手がジャンケンでグーを出した時')),
  bounce: c('かわりにもどす', L('かわりに自分のクリーチャーを１体手札に戻す'), { power: '1000' }),
  water: c('みずなし', L('自分のマナゾーンに水のカードがなければ')),
  lure: c('おとり', L('このクリーチャーがタップされていて、相手のクリーチャーが攻撃する時')),
  stay: c('とどまる', L('相手のシールドが２つ以下なら、離れるかわりにとどまる')),
  musha: c('ボルメテウス・武者・ドラゴン', 'このクリーチャーが攻撃する時、相手のパワー6000以下のクリーチャーを１体破壊する。', { civ: '火', race: 'アーマード・ドラゴン', power: '7000' }),
  yamato: c('やまと', L('かわりに相手のパワー12000以下のクリーチャーを１体破壊する')),
  power: c('いちまんにせん', [], { power: '12000' }),
  exLock: c('エグザイル', '自分は他のエグザイル・クリーチャーをバトルゾーンに出せない。', { type: 'エグザイル・クリーチャー' }),
  ex2: c('エグザイル２', [], { type: 'エグザイル・クリーチャー' }),
  ignore: c('むし', L('エグザイル・クリーチャーをバトルゾーンに出せないようにする能力を無視する')),
  noGrave: c('マクスウェル', L('自身の墓地にある呪文と同じ文明を持つ呪文を唱えられない')),
  van: c('ヴァン', L('相手がコマンドまたはドラゴンをバトルゾーンに出す時')),
  dragon: c('りゅう', [], { race: 'アーマード・ドラゴン' }),
  spin: spell('ヒラメキ', L('１体、破壊する。その後、その破壊されたクリーチャーよりコストが１多い')),
  tapSum: spell('まとめてタップ', L('合計パワーがそのクリーチャーのパワー以下になるように')),
  swap: spell('まてんこうりん', L('自身のマナゾーンのカードと手札をまるごと入れ替え')),
  redraw: spell('かぞえてひく', L('その枚数より１枚多くカードを引く')),
  rarity: spell('レアリティ', L('ベリーレアとスーパーレア')),
  ransom: spell('さんまい', L('こうして相手が手札に加えたシールドひとつにつき')),
  illust: spell('イラスト', L('イラストレーターの名前をひとつ言う')),
  sonic: c('ソニックブーム', L('それ以外の相手のシールドをすべてブレイクする')),
  age: c('エイジ', L('エイジ・ブレイカー')),
  hands: c('オレ', L('オレ進化'), EVO),
  second: c('ももひめ', L('自分が各ターン２体目に召喚するクリーチャー')),
  five: c('デッドマン', L('光のカード、水のカード、闇のカード、火のカード、自然のカード')),
  cost9: c('きゅう', [], { civ: '火', cost: '9' }),
  loseTurn: c('ターンとばし', L('相手がマナゾーンにカードを置いた時またはカードを使った時')),
  hyper: c('かえりざき', L('そのクリーチャーはパワーを+5000され')),
  dbl: spell('うっかり', L('自分の山札の上から２枚を表向きにする。その中から、能力が書かれていない')),
  recount: c('シールドかぞえ', L('プレイヤーをひとり選ぶ。そのプレイヤーは自身のシールドの数を数え')),
  multiBack: c('ちょうえつ', L('S・バック-多色')),
  two: c('にしょく', [], { civ: '火/水' }),
  weather: c('てんき', L('風に関する注意報か警報')),
  goyou: c('ごよう', L('マナゾーンのカードをタップせずにクリーチャーをバトルゾーンに出した時')),
});

/** 相手は常に rival の手、自分は mine の手を出す（0:グー 1:チョキ 2:パー） */
const rps = (mine: number, rival: number) => (p: { kind: string; player: PlayerId; options?: string[] }) => (p.options?.[0] === 'グー' ? [String(p.player === 0 ? mine : rival)] : undefined);

describe('DMX-22・DMR-19', () => {
  it('ジャンケン：勝つとスピードアタッカー、負けると何もない、あいこはやり直す', () => {
    const run = (mine: number, rival: number) => {
      const s = cast(setup(), T.janken.id, rps(mine, rival));
      return !!keywords(s, reg, s.players[0].zones.battle[0]).speedAttacker;
    };
    expect(run(0, 1)).toBe(true);
    expect(run(0, 2)).toBe(false);
    let n = 0;
    const s = cast(setup(), T.janken.id, (p) => (p.options?.[0] === 'グー' ? [String(p.player === 0 ? 0 : n++ ? 1 : 0)] : undefined));
    expect(keywords(s, reg, s.players[0].zones.battle[0]).speedAttacker).toBe(true);
    expect(cast(setup(), T.janken.id, rps(0, 0)).pending).toBeNull();
  });

  it('相手がグーを出した時に引く', () => {
    const s = setup();
    put(s, 0, T.rock.id, 'battle');
    expect(cast(s, T.janken.id, rps(2, 0)).players[0].zones.hand).toHaveLength(1);
    const s2 = setup();
    put(s2, 0, T.rock.id, 'battle');
    expect(cast(s2, T.janken.id, rps(0, 1)).players[0].zones.hand).toHaveLength(0);
  });

  it('バトルのかわりにジャンケンし、負けた方が破壊される', () => {
    for (const [rival, mine, foe] of [[1, 'battle', 'graveyard'], [2, 'graveyard', 'battle']] as const) {
      const s = newGame();
      const a = put(s, 0, T.jankenBattle.id, 'battle');
      const b = put(s, 1, T.big.id, 'battle');
      s.cards[b].tapped = true;
      expect(zone(attack(s, a, b, rps(0, rival)), a, b)).toEqual([mine, foe]);
    }
  });

  it('バトルのかわりに自分のクリーチャーを手札に戻す', () => {
    const s = newGame();
    const a = put(s, 0, T.bounce.id, 'battle');
    const b = put(s, 1, T.big.id, 'battle');
    s.cards[b].tapped = true;
    expect(zone(attack(s, a, b), a, b)).toEqual(['hand', 'battle']);
  });

  it('他の進化クリーチャーを重ねた時だけ引く', () => {
    const s = setup();
    put(s, 0, T.stackDraw.id, 'battle');
    const body = put(s, 0, T.body.id, 'battle');
    const evo = put(s, 0, T.evo.id, 'hand');
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: evo, evolveOn: body }));
    expect(r.players[0].zones.hand).toHaveLength(1);
    expect(cast(r, T.body.id).players[0].zones.hand).toHaveLength(1);
  });

  it('自分のクリーチャーごとに侵略者をマナから重ねる', () => {
    const s = setup();
    const x = put(s, 0, T.body.id, 'battle');
    const [a, b, d] = some(s, 0, T.natureInv.id, 'mana', 3);
    const r = cast(s, T.perOwn.id);
    expect(zone(r, a, b, d).filter((z) => z === 'battle')).toHaveLength(2);
    expect([a, b, d].filter((i) => r.cards[i].zone === 'battle').every((i) => r.cards[i].tapped)).toBe(true);
    expect(r.players[0].zones.battle).not.toContain(x);
  });

  it('水のマナがなければ破壊される', () => {
    const s = setup();
    const x = put(s, 0, T.water.id, 'battle');
    expect(zone(cast(s, T.body.id), x)).toEqual(['battle']);
    const s2 = newGame();
    const y = put(s2, 0, T.water.id, 'battle');
    some(s2, 0, T.fire.id, 'mana', 3).forEach((i) => (s2.cards[i].tapped = false));
    expect(zone(cast(s2, T.fire.id), y)).toEqual(['graveyard']);
  });

  it('自分のターン中、相手のシールドが2つ以下なら離れない', () => {
    for (const [n, z] of [[2, 'battle'], [3, 'graveyard']] as const) {
      const s = setup();
      put(s, 0, T.stay.id, 'battle');
      const x = put(s, 0, T.body.id, 'battle');
      bodies(s, 1, 'shield', n);
      expect(zone(cast(s, T.ownKill.id, (p) => (p.candidates?.includes(x) ? [x] : undefined)), x)).toEqual([z]);
    }
  });

  it('武者ドラゴンの破壊が12000以下に広がる', () => {
    for (const has of [false, true]) {
      const s = newGame();
      const m = put(s, 0, T.musha.id, 'battle');
      if (has) put(s, 0, T.yamato.id, 'battle');
      const x = put(s, 1, T.power.id, 'battle');
      expect(zone(attack(s, m), x)).toEqual([has ? 'graveyard' : 'battle']);
    }
  });

  it('エグザイルを出せない能力を無視する', () => {
    const s = newGame();
    put(s, 0, T.exLock.id, 'battle');
    const x = put(s, 0, T.ex2.id, 'hand');
    expect(entryBlocked(s, reg, 0, x)).toBeTruthy();
    put(s, 0, T.ignore.id, 'hand');
    expect(entryBlocked(s, reg, 0, x)).toBeNull();
  });

  it('墓地の呪文と同じ文明の呪文を唱えられない', () => {
    const s = setup();
    put(s, 0, T.noGrave.id, 'battle');
    const g = put(s, 0, T.sp.id, 'hand');
    expect(applyAction(s, { type: 'PLAY_CARD', player: 0, iid: g }, reg).error).toBeFalsy();
    put(s, 0, T.sp.id, 'graveyard');
    expect(applyAction(s, { type: 'PLAY_CARD', player: 0, iid: g }, reg).error).toBeTruthy();
  });

  it('相手のコマンド・ドラゴンは出るかわりに墓地へ', () => {
    const s = setup();
    put(s, 1, T.van.id, 'battle');
    expect(cast(s, T.dragon.id).players[0].zones.battle).toHaveLength(0);
    const s2 = setup();
    put(s2, 1, T.van.id, 'battle');
    expect(cast(s2, T.body.id).players[0].zones.battle).toHaveLength(1);
  });

  it('ヒラメキ：コストが1多いクリーチャーを山札から出す', () => {
    const s = setup();
    const x = put(s, 0, T.body.id, 'battle'); // コスト1
    const wrong = put(s, 0, T.bigFire.id, 'deck');
    const hit = put(s, 0, T.fire.id, 'deck'); // コスト2
    s.players[0].zones.deck.push(s.players[0].zones.deck.splice(s.players[0].zones.deck.indexOf(wrong), 1)[0]);
    expect(zone(cast(s, T.spin.id), x, hit, wrong)).toEqual(['graveyard', 'battle', 'deck']);
  });

  it('タップしたクリーチャーのパワーまで、相手をまとめてタップ', () => {
    const s = setup();
    put(s, 0, T.bigFire.id, 'battle'); // 5000
    const foes = bodies(s, 1, 'battle', 2); // 3000 x2 は超える
    const r = cast(s, T.tapSum.id, (p) => (p.candidates?.includes(foes[0]) ? [foes[0]] : undefined));
    expect(foes.map((x) => r.cards[x].tapped)).toEqual([true, false]);
    const both = cast(s, T.tapSum.id, (p) => (p.candidates?.includes(foes[0]) ? foes : undefined));
    expect(foes.filter((x) => both.cards[x].tapped)).toHaveLength(1);
  });

  it('手札とマナの入れ替え・数えて引き直し', () => {
    const s = setup(5);
    const h = bodies(s, 0, 'hand', 2);
    const r = cast(s, T.swap.id);
    expect(zone(r, ...h)).toEqual(['mana', 'mana']);
    expect(r.players[0].zones.hand).toHaveLength(5);
    const s2 = setup();
    bodies(s2, 0, 'hand', 3);
    expect(cast(s2, T.redraw.id).players[0].zones.hand).toHaveLength(4);
  });

  it('レアリティで選ぶ', () => {
    const s = newGame();
    const x = put(s, 0, T.body.id, 'battle');
    expect(matchFilter(s, reg, x, { rarities: ['VR', 'SR'] })).toBe(false);
    expect(matchFilter(s, reg, x, { rarities: ['C'] })).toBe(true);
  });

  it('相手が手札に加えたシールドの数だけ、手札を山札の下へ', () => {
    const s = setup();
    const sh = bodies(s, 1, 'shield', 3);
    const r = cast(s, T.ransom.id, (p) => (p.player === 1 && p.kind === 'selectCards' ? sh.slice(0, 2) : undefined));
    expect(r.players[1].zones.shield).toHaveLength(1);
    expect(r.players[0].zones.hand).toHaveLength(1);
  });

  it('同じイラストレーターのクリーチャー1体につき2枚まで引く', () => {
    const s = setup();
    bodies(s, 0, 'battle', 2);
    const r = cast(s, T.illust.id, (p) => (p.kind === 'chooseMode' && p.options?.includes('4') ? [String(p.options.indexOf('4'))] : undefined));
    expect(r.pending).toBeNull();
    expect(r.players[0].zones.hand.length).toBeGreaterThan(0);
  });

  it('選んだ2つ以外のシールドをすべてブレイクする', () => {
    const s = setup();
    bodies(s, 1, 'shield', 5);
    const r = cast(s, T.sonic.id);
    expect(r.players[1].zones.shield).toHaveLength(2);
    expect(r.players[1].zones.hand).toHaveLength(3);
  });

  it('自己申告の能力：答えた通りに続き、離れるまで残る', () => {
    const r = cast(setup(), T.age.id, (p) => (p.kind === 'chooseMode' ? ['3'] : undefined));
    const x = r.players[0].zones.battle[0];
    expect(keywords(r, reg, x).breaker).toBe(4);
    expect(keywords(endTurn(r), reg, x).breaker).toBe(4);
    const no = cast(setup(), T.weather.id, () => ['1']);
    expect(keywords(no, reg, no.players[0].zones.battle[0]).untargetable).toBeFalsy();
  });

  it('オレ進化は進化元なしで出せる', () => {
    expect(cast(setup(), T.hands.id).players[0].zones.battle).toHaveLength(1);
  });

  it('2体目の召喚だけ2少ない', () => {
    const s = setup(3);
    put(s, 0, T.second.id, 'battle');
    const x = put(s, 0, T.bigFire.id, 'hand'); // コスト4
    expect(applyAction(s, { type: 'PLAY_CARD', player: 0, iid: x }, reg).error).toBeTruthy();
    const r = cast(s, T.body.id); // 残り2マナ
    expect(applyAction(r, { type: 'PLAY_CARD', player: 0, iid: x }, reg).error).toBeFalsy();
  });

  it('相手のターンに、相手がカードを使うとターンの残りをとばす', () => {
    const s = setup();
    some(s, 1, T.mana.id, 'mana', 3).forEach((i) => (s.cards[i].tapped = false));
    put(s, 0, T.loseTurn.id, 'battle');
    const t = endTurn(s);
    expect(t.activePlayer).toBe(1);
    expect(foeCast(t, T.body.id).activePlayer).toBe(0);
  });

  it('そのターン最初の攻撃だけ +5000 とさらに1ブレイク', () => {
    const s = newGame();
    const h = put(s, 0, T.hyper.id, 'battle');
    const [a] = bodies(s, 0, 'battle', 1);
    bodies(s, 1, 'shield', 5);
    const r = attack(s, a);
    expect(r.players[1].zones.shield).toHaveLength(3);
    expect(power(r, reg, a)).toBe(8000);
    expect(attack(r, h).players[1].zones.shield).toHaveLength(2);
  });

  it('能力が書かれていないカードをマナへ、残りは墓地へ', () => {
    const s = setup();
    const a = put(s, 0, T.sp.id, 'deck');
    const b = put(s, 0, T.body.id, 'deck');
    expect(zone(cast(s, T.dbl.id), a, b)).toEqual(['graveyard', 'mana']);
  });

  it('シールドを数えて山札から置き直す', () => {
    const s = setup();
    const sh = bodies(s, 1, 'shield', 3);
    const r = cast(s, T.recount.id, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    expect(r.players[1].zones.shield).toHaveLength(3);
    expect(zone(r, ...sh).filter((z) => z === 'shield').length).toBeLessThan(3);
  });

  it('S・バック：多色', () => {
    for (const [id, z] of [[T.two.id, 'battle'], [T.fire.id, 'hand']] as const) {
      const s = newGame();
      const h = put(s, 0, T.multiBack.id, 'hand');
      put(s, 0, id, 'shield');
      const a = put(s, 1, T.body.id, 'battle');
      const t = endTurn(s);
      t.cards[a].tapped = false;
      expect(zone(attack(t, a, undefined, undefined, 1), h)).toEqual([z]);
    }
  });

  it('マナを払わずに出たクリーチャーを破壊する', () => {
    const s = setup();
    put(s, 0, T.goyou.id, 'battle');
    const g = put(s, 0, T.body.id, 'graveyard');
    expect(zone(cast(s, T.revive.id), g)).toEqual(['graveyard']);
    const r = cast(s, T.body.id);
    expect(r.players[0].zones.battle).toHaveLength(2);
  });

  it('5文明を1枚ずつタップして、重いクリーチャーを出す', () => {
    const s = newGame();
    put(s, 0, T.five.id, 'battle');
    some(s, 0, T.mana.id, 'mana', 5).forEach((i) => (s.cards[i].tapped = false));
    const x = put(s, 0, T.cost9.id, 'hand');
    expect(applyAction(s, { type: 'PLAY_CARD', player: 0, iid: x }, reg).error).toBeTruthy();
    const r = applyAction(s, { type: 'PLAY_CARD', player: 0, iid: x, alt: 0 } as never, reg);
    expect(r.error ?? '').toBe('');
  });

  it('タップ中だけ、攻撃を引きつける', () => {
    const s = newGame();
    const x = put(s, 0, T.lure.id, 'battle');
    expect(!!keywords(s, reg, x).attackLure).toBe(false);
    s.cards[x].tapped = true;
    expect(!!keywords(s, reg, x).attackLure).toBe(true);
    expect(evalCondition(s, reg, 0, { type: 'selfTapped' }, false, x)).toBe(true);
    expect(top(s)).toBeTruthy();
  });
});
