import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { attackTargets, breakerCount, effectiveCost, keywords, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_N } from './officialRestN';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestN.ts）
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `rn-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

/** 定義の文を、含まれる語で探す */
const L = (part: string, exact = false): string => {
  const hit = Object.keys(REST_N).filter((k) => (exact ? k.endsWith(part) : k.includes(part)));
  if (hit.length !== 1) throw new Error(`${part}: ${hit.length}件`);
  return hit[0];
};
const T = {
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  nat: c('しぜん', [], { civ: '自然' }),
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000', cost: '7' }),
  weak: c('よわい', [], { power: '1000' }),
  mid: c('ちゅうくらい', [], { cost: '3' }),
  light: c('ひかり', [], { civ: '光' }),
  dark: c('やみ', [], { civ: '闇' }),
  block: c('ぶろっく', 'ブロッカー', { power: '4000' }),
  kanb: c('小さな漢', []),
  sp: spell('ひくじゅもん', 'カードを１枚引く。'),
  sp1: spell('いち', 'カードを１枚引く。', { cost: '1' }),
  sp8: spell('はち', 'カードを１枚引く。', { cost: '8' }),
  kill: spell('はかい', '自分のクリーチャーを１体選び、破壊する。'),
  foeKill: spell('てきはかい', '相手のクリーチャーを１体選び、破壊する。'),
  foeDrop: spell('てきすてる', '相手は自身の手札を１枚選び、捨てる。'),
  addS: spell('たて', '自分の山札の上から１枚目を裏向きにして、新しいシールドとして自分のシールドゾーンに置く。'),
  tatsu: c('達閃', L('１体しかクリーチャー')),
  duo: c('デュオ', [L('のターンの終わりにアンタップ'), L('タップされた時、カードを'), L('他の光のクリーチャーを１体破壊')], { power: '6000' }),
  sco: c('次元の嵐 スコーラー', L('ターンをもう一度')),
  zog: spell('ゾグジグス', [L('含まれるカード１枚につき、カード'), L('枚数以下のコストを持つ呪文')]),
  zetsu: c('絶十', L('攻撃またはブロックした時')),
  gold: c('ゴルドーザ', L('各ターンはじめて攻撃する時')),
  jura: c('ジュランネル', L('自然のカードが６枚以下')),
  mira: c('ミラクルスター', L('異なるコストを持つ呪文')),
  aqc: c('AQC', L('と同じ名前のクリーチャー')),
  sei: spell('魂穿ツ', L('コスト８以下の、進化では')),
  rab: c('ラヴ', L('呪文の効果によって相手が')),
  mega: spell('ぶっ飛び', L('残りを捨てる。このターンの')),
  kota: c('こたつむり', L('出たターン、プレイヤーを')),
  eme: c('エメラルーダ', L('自分のシールドを１つ、手札に')),
  doro: c('泥名', L('１少なくしてもよい'), { cost: '6' }),
  ken: spell('堅珠', L('枚数よりコストが大きい')),
  rige: c('リゲタリア', L('枚数よりコストが小さい')),
  wat: spell('ウォーター', L('山札をシャッフルし、その後')),
  moon: spell('卍月', ['相手のクリーチャーを１体、破壊する。', L('闇のカードを２枚')]),
  nack: spell('やったれ', L('１体ずつ選ぶ')),
  cho: spell('Cho絶', L('好きな数選び、破壊')),
  jan: c('ジャンゴ', L('離れた時、そのターン')),
  gatsu: c('The ガッツリ漢', [L('シンパシー'), L('自分の他の、《漢》'), L('自分の《漢》と名前にあるクリーチャーが攻撃')], { cost: '7' }),
  age: c('アゲアゲ', L('いずれかのプレイヤーの')),
  ado: c('アドマニ', '自分のシールドゾーンにカードが置かれた時、このクリーチャーを自分の手札からバトルゾーンに出してもよい。'),
  joka: spell('浄化', L('クリーチャーがタップした時')),
  gan: c('ガンパチ', L('攻撃の終わりに')),
  baba: c('ババンク', L('NEO進化クリーチャーでなければ')),
  juka: spell('重低音', L('手札を２枚選び、残り')),
  ter: c('テラス', L('他のクリーチャー１体のパワー')),
  ten: c('天体', L('１枚を山札の一番下に')),
  trap: spell('キューデン', L('次のうちいずれか')),
  pol: c('ポりん', L('バトルして破壊される時'), { power: '5000' }),
  fos: c('フォス', L('変更してもよい')),
  rara: c('ララッタ', L('バトルで破壊されない'), { power: '2000' }),
  sav: c('サッヴァーク', [L('３枚、裏向き'), L('３枚以上あれば')], { cost: '10', power: '17000' }),
};

const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(T)]);
const filler = Array.from({ length: 40 }, () => 'S01-043');
function put(s: GameState, player: PlayerId, cardId: string, zone: ZoneName): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  if (zone === 'deck') {
    s.players[player].zones.deck.shift();
    s.players[player].zones.deck.push(iid);
    return iid;
  }
  new Ctx(s, reg).moveCard(iid, zone);
  s.cards[iid].enteredTurn = 0;
  return iid;
}
function act(s: GameState, a: Action): GameState {
  const r = applyAction(s, a, reg);
  if (r.error) throw new Error(r.error);
  return r.state;
}
type P = { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number; prompt?: string };
type Pick = (p: P, s: GameState) => string[] | boolean | undefined;
function settle(s: GameState, pick?: Pick): GameState {
  for (let i = 0; i < 60 && s.pending; i++) {
    const p = s.pending as P;
    const got = pick?.(p, s);
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: Array.isArray(got) ? got : (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: Array.isArray(got) ? got : ['0'] });
    else if (p.kind === 'block') s = act(s, { type: 'RESPOND', player: p.player, selected: Array.isArray(got) ? got : [] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept: got !== false });
  }
  return s;
}
const newGame = () => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  s.turn = 3;
  for (const p of [0, 1] as PlayerId[]) {
    for (const x of [...s.players[p].zones.hand]) new Ctx(s, reg).moveCard(x, 'deck');
    for (const x of [...s.players[p].zones.shield]) new Ctx(s, reg).moveCard(x, 'deck');
  }
  return s;
};

const mana = (s: GameState, n: number) =>
  Array.from({ length: n }, () => {
    const x = put(s, 0, T.mana.id, 'mana');
    s.cards[x].tapped = false; // 多色はタップして置かれる
    return x;
  });


const cast = (s: GameState, id: string, pick?: Pick) => settle(act(s, { type: 'PLAY_CARD', player: 0, iid: put(s, 0, id, 'hand') }), pick);
const attack = (s: GameState, iid: string, target?: string, pick?: Pick, player: PlayerId = 0) =>
  settle(act(s, { type: 'ATTACK', player, attacker: iid, target: target ? { kind: 'creature', iid: target } : { kind: 'player' } }), pick);
const setup = (n = 5) => {
  const s = newGame();
  mana(s, n);
  return s;
};
const some = (s: GameState, player: PlayerId, id: string, zone: ZoneName, n: number) => Array.from({ length: n }, () => put(s, player, id, zone));

const zone = (s: GameState, ...x: string[]) => x.map((i) => s.cards[i].zone);

const top = (s: GameState, ...ids: string[]) => ids.map((id) => {
  const x = put(s, 0, id, 'deck');
  return x;
}); // 最後のものが一番上
const pickIf = (...want: string[]): Pick => (p) => {
  const hit = want.filter((x) => p.candidates?.includes(x));
  return hit.length ? hit : undefined;
};
const foeTurn = (s: GameState) => {
  s.activePlayer = 1;
  s.phase = 'main';
};
const endTurn = (s: GameState, player: PlayerId, pick?: Pick) => settle(act(s, { type: 'END_TURN', player }), pick);
/** 相手のクリーチャーをタップしておいて、バトルさせる */
const fight = (s: GameState, me: string, foe: string, pick?: Pick) => {
  s.cards[foe].tapped = true;
  return attack(s, me, foe, pick);
};

const handOf = (s: GameState, p: PlayerId = 0) => s.players[p].zones.hand;
const foePlay = (s: GameState, id: string, n = 5, pick?: Pick) => {
  foeTurn(s);
  for (let i = 0; i < n; i++) s.cards[put(s, 1, T.mana.id, 'mana')].tapped = false;
  return settle(act(s, { type: 'PLAY_CARD', player: 1, iid: put(s, 1, id, 'hand') }), pick);
};

describe('rp07', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('相手は自分のターンに1体しか出せない', () => {
    const s0 = newGame();
    put(s0, 0, T.tatsu.id, 'battle');
    const s = foePlay(s0, T.body.id);
    expect(s.players[1].zones.battle).toHaveLength(1);
    const x = put(s, 1, T.body.id, 'hand');
    expect(applyAction(s, { type: 'PLAY_CARD', player: 1, iid: x }, reg).error).toBeTruthy();
  });
  it('数が多ければブロッカーとアンタップ。タップされた時に引いて出す。離れるかわりに光を破壊', () => {
    const s0 = setup();
    const d = put(s0, 0, T.duo.id, 'battle');
    const f = put(s0, 1, T.big.id, 'battle');
    expect(keywords(s0, reg, d).blocker).toBeFalsy();
    const l = put(s0, 0, T.light.id, 'battle');
    expect(keywords(s0, reg, d).blocker).toBe(true);
    some(s0, 1, T.body.id, 'shield', 3);
    const h = put(s0, 0, T.body.id, 'hand');
    const big = put(s0, 0, T.big.id, 'hand');
    const s = attack(s0, d, undefined, pickIf(h));
    expect(zone(s, h, big)).toEqual(['battle', 'hand']);
    expect(handOf(s)).toHaveLength(2);
    expect(s.cards[d].tapped).toBe(true);
    expect(endTurn(s, 0).cards[d].tapped).toBe(false);
    s0.cards[f].tapped = true;
    const t = attack(s0, d, f);
    expect(zone(t, d, l)).toEqual(['battle', 'graveyard']);
  });
  it('最初のスコーラーを召喚した時だけ追加ターン', () => {
    const s0 = setup(10);
    const s = cast(s0, T.sco.id);
    expect(endTurn(cast(s, T.sco.id), 0).activePlayer).toBe(0);
    const t = endTurn(endTurn(s, 0), 0);
    expect(t.activePlayer).toBe(1);
  });
  it('含まれるカードの数だけ引いて戻す。手札以下のコストの呪文を封じる', () => {
    const s0 = setup();
    const a = put(s0, 0, T.body.id, 'battle');
    const u = put(s0, 0, T.body.id, 'graveyard');
    s0.players[0].zones.graveyard = [];
    s0.cards[a].under = [u];
    some(s0, 1, T.body.id, 'battle', 3);
    const s = cast(s0, T.zog.id);
    expect([handOf(s).length, s.players[1].zones.battle.length]).toEqual([2, 1]);
    some(s, 1, T.mana.id, 'mana', 9).forEach((x) => (s.cards[x].tapped = false));
    foeTurn(s);
    const cost1 = put(s, 1, T.sp1.id, 'hand');
    const cost8 = put(s, 1, T.sp8.id, 'hand');
    expect(applyAction(s, { type: 'PLAY_CARD', player: 1, iid: cost1 }, reg).error).toBeTruthy();
    expect(applyAction(s, { type: 'PLAY_CARD', player: 1, iid: cost8 }, reg).error).toBeFalsy();
  });
  it('攻撃・ブロックした相手は、他のクリーチャーを破壊する', () => {
    const s0 = newGame();
    foeTurn(s0);
    put(s0, 0, T.zetsu.id, 'battle');
    some(s0, 0, T.sp.id, 'shield', 2);
    const [a, b] = some(s0, 1, T.body.id, 'battle', 2);
    expect(zone(attack(s0, a, undefined, undefined, 1), a, b)).toEqual(['battle', 'graveyard']);
    const s1 = newGame();
    put(s1, 0, T.zetsu.id, 'battle');
    const me = put(s1, 0, T.big.id, 'battle');
    const [bl, o] = [put(s1, 1, T.block.id, 'battle'), put(s1, 1, T.big.id, 'battle')];
    some(s1, 1, T.sp.id, 'shield', 2);
    const s = attack(s1, me, undefined, (p) => (p.kind === 'block' ? [bl] : undefined));
    expect(s.cards[o].zone).toBe('graveyard');
  });
  it('各ターンはじめて攻撃する時だけアンタップ', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.gold.id, 'battle');
    some(s0, 1, T.sp.id, 'shield', 5);
    const s = attack(s0, a);
    expect(s.cards[a].tapped).toBe(false);
    expect(attack(s, a).cards[a].tapped).toBe(true);
  });
  it('自然のマナが6枚以下ならアンタップしない', () => {
    for (const n of [6, 7]) {
      const s0 = newGame();
      const a = put(s0, 0, T.jura.id, 'battle');
      s0.cards[a].tapped = true;
      some(s0, 0, T.nat.id, 'mana', n);
      some(s0, 0, T.light.id, 'mana', 3);
      foeTurn(s0);
      expect(endTurn(s0, 1).cards[a].tapped).toBe(n === 6);
    }
  });
  it('コストの異なる呪文を墓地から戻す（相手に捨てさせられた時も）', () => {
    const s0 = setup();
    const g = [T.sp.id, T.sp.id, T.sp8.id].map((x) => put(s0, 0, x, 'graveyard'));
    const s = cast(s0, T.mira.id, (p) => (p.candidates?.includes(g[0]) ? [g[0], g[2]] : undefined));
    expect(zone(s, ...g)).toEqual(['hand', 'graveyard', 'hand']);
    // 同じコストを選んだら、後に選んだほうは外れる
    expect(zone(cast(structuredClone(s0), T.mira.id, (p) => (p.candidates?.includes(g[0]) ? [g[0], g[1]] : undefined)), ...g)).toEqual(['hand', 'graveyard', 'graveyard']);
    const s1 = newGame();
    const h = put(s1, 0, T.mira.id, 'hand');
    const g1 = put(s1, 0, T.sp.id, 'graveyard');
    expect(zone(foePlay(s1, T.foeDrop.id), h, g1)).toEqual(['graveyard', 'hand']);
  });
  it('相手のシールドの表向きのクリーチャーと同じ名前は出せない（束の下でも）', () => {
    for (const hide of [false, true]) {
      const s0 = newGame();
      put(s0, 0, T.aqc.id, 'battle');
      const x = put(s0, 1, T.body.id, 'shield');
      s0.cards[x].faceUp = !hide;
      const s = structuredClone(s0);
      expect(foePlay(s0, T.big.id, 9).players[1].zones.battle).toHaveLength(1);
      foeTurn(s);
      some(s, 1, T.mana.id, 'mana', 5).forEach((m) => (s.cards[m].tapped = false));
      const r = applyAction(s, { type: 'PLAY_CARD', player: 1, iid: put(s, 1, T.body.id, 'hand') }, reg);
      const done = r.error ? s : settle(r.state);
      expect(done.players[1].zones.battle).toHaveLength(hide ? 1 : 0);
    }
  });
  it('相手のクリーチャーを持ち主のシールドの上に表向きで置く', () => {
    const s0 = setup();
    const f = put(s0, 1, T.body.id, 'battle');
    const sh = put(s0, 1, T.sp.id, 'shield');
    const s = cast(s0, T.sei.id);
    expect(s.cards[f]).toMatchObject({ zone: 'shield', faceUp: true, under: [sh] });
  });
  it('相手の呪文に選ばれない', () => {
    const s0 = setup();
    const f = put(s0, 1, T.rab.id, 'battle');
    expect(cast(s0, T.foeKill.id).cards[f].zone).toBe('battle');
  });
  it('手札を1枚残し、終わりに攻撃したクリーチャーの数だけ引く（2回攻撃しても1体）', () => {
    let s = setup(9);
    some(s, 0, T.body.id, 'hand', 3);
    const a = put(s, 0, T.gold.id, 'battle');
    const b = put(s, 0, T.body.id, 'battle');
    some(s, 1, T.sp.id, 'shield', 5);
    s = cast(s, T.mega.id);
    expect(handOf(s)).toHaveLength(1);
    s = attack(attack(attack(s, a), a), b);
    expect(handOf(endTurn(s, 0))).toHaveLength(3);
  });
  it('相手は出たターンにプレイヤーを攻撃できない', () => {
    const s = newGame();
    put(s, 0, T.kota.id, 'battle');
    foeTurn(s);
    const f = put(s, 1, T.body.id, 'battle');
    expect(attackTargets(s, reg, 1, f).some((t) => t.kind === 'player')).toBe(true);
    s.cards[f].enteredTurn = s.turn;
    s.cards[f].keywordsTurn = { speedAttacker: true };
    expect(attackTargets(s, reg, 1, f).some((t) => t.kind === 'player')).toBe(false);
  });
  it('シールドを手札に加え（S・トリガーは使える）、手札をシールドにする', () => {
    const s0 = setup();
    const x = put(s0, 0, T.sp.id, 'shield');
    const h = put(s0, 0, T.body.id, 'hand');
    expect(zone(cast(s0, T.eme.id, (p) => (p.candidates?.includes(x) && !p.candidates.includes(h) ? [x] : p.candidates?.includes(h) ? [h] : undefined)), x, h).sort()).toEqual(['hand', 'shield']);
  });
  it('1軽くしてタップして出す', () => {
    const s0 = setup(5);
    const x = put(s0, 0, T.doro.id, 'hand');
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: x, alt: 0 }));
    expect(s.cards[x]).toMatchObject({ zone: 'battle', tapped: true });
    expect(applyAction(s0, { type: 'PLAY_CARD', player: 0, iid: x }, reg).error).toBeTruthy();
  });
  it('マナより重いクリーチャーは、出た後に山札の下へ（次の自分のターンのはじめまで）', () => {
    const s0 = endTurn(cast(setup(), T.ken.id), 0);
    const x = put(s0, 1, T.big.id, 'mana');
    const y = put(s0, 1, T.body.id, 'mana');
    some(s0, 1, T.mana.id, 'mana', 3);
    const s = structuredClone(s0);
    s.phase = 'main';
    const c0 = new Ctx(s, reg);
    s.queue.push({ kind: 'enterBattle', player: 1, iid: x }, { kind: 'enterBattle', player: 1, iid: y });
    c0.run();
    const t = settle(s);
    expect(zone(t, x, y)).toEqual(['deck', 'battle']);
    expect(t.players[1].zones.deck[0]).toBe(x);
  });
  it('2枚引き、手札の枚数よりコストの小さい他のクリーチャーを戻す', () => {
    const s0 = setup();
    some(s0, 0, T.sp.id, 'hand', 2);
    const [a, f, b] = [put(s0, 0, T.weak.id, 'battle'), put(s0, 1, T.body.id, 'battle'), put(s0, 1, T.big.id, 'battle')];
    const s = cast(s0, T.rige.id);
    expect(zone(s, a, f, b)).toEqual(['hand', 'hand', 'battle']);
    expect(s.players[0].zones.battle).toHaveLength(1);
  });
  it('シャッフルして上がコスト7以下の呪文なら唱える', () => {
    for (const [id, n] of [[T.sp.id, 1], [T.sp8.id, 0], [T.body.id, 0]] as const) {
      const s0 = setup();
      s0.players[0].zones.deck = [];
      top(s0, id, id, id);
      const s = cast(s0, T.wat.id);
      expect([handOf(s).length, s.players[0].zones.graveyard.length]).toEqual([n, n + 1]);
    }
  });
  it('手札から唱えた時、闇を2枚捨ててもう一度唱える', () => {
    for (const n of [2, 1]) {
      const s0 = setup(7);
      const h = some(s0, 0, T.dark.id, 'hand', n);
      some(s0, 1, T.body.id, 'battle', 3);
      const s = cast(s0, T.moon.id);
      expect(s.players[1].zones.battle).toHaveLength(n === 2 ? 1 : 2);
      expect(zone(s, ...h)).toEqual(h.map(() => (n === 2 ? 'graveyard' : 'hand')));
    }
  });
  it('1体ずつ選んでバトル', () => {
    const s0 = setup();
    const a = put(s0, 0, T.big.id, 'battle');
    const f = put(s0, 1, T.body.id, 'battle');
    expect(zone(cast(s0, T.nack.id), a, f)).toEqual(['battle', 'graveyard']);
  });
  it('捨てた手札のコスト以下になるように破壊', () => {
    const s0 = setup();
    put(s0, 0, T.big.id, 'hand');
    const f = some(s0, 1, T.mid.id, 'battle', 4);
    const n = 2;
    const s = cast(s0, T.cho.id, (p) => (p.candidates?.includes(f[0]) ? f.slice(0, n) : undefined));
    expect(zone(s, ...f).filter((z) => z === 'graveyard')).toHaveLength(n);
    // 合計を超えた分は外れる
    const s1 = setup();
    put(s1, 0, T.big.id, 'hand');
    const f1 = some(s1, 1, T.mid.id, 'battle', 4);
    expect(zone(cast(s1, T.cho.id, (p) => (p.candidates?.includes(f1[0]) ? f1 : undefined)), ...f1).filter((z) => z === 'graveyard')).toHaveLength(n);
  });
  it('離れた時・出た時の強化', () => {
    const s0 = setup();
    const j = put(s0, 0, T.jan.id, 'battle');
    const a = put(s0, 0, T.body.id, 'battle');
    const s = cast(s0, T.kill.id, pickIf(j));
    expect([power(s, reg, a), breakerCount(s, reg, a)]).toEqual([8000, 2]);
    const s1 = setup();
    const b = put(s1, 0, T.body.id, 'battle');
    const t = cast(s1, T.ter.id);
    expect([power(t, reg, b), breakerCount(t, reg, b)]).toEqual([7000, 2]);
  });
  it('漢：軽減・強化・攻撃時にマナから出す', () => {
    const s0 = newGame();
    const [a, b] = some(s0, 0, T.kanb.id, 'battle', 2);
    expect(effectiveCost(s0, reg, 0, put(s0, 0, T.gatsu.id, 'hand'))).toBe(5);
    const g = put(s0, 0, T.gatsu.id, 'battle');
    expect([power(s0, reg, a), breakerCount(s0, reg, b), power(s0, reg, g)]).toEqual([T.kanb.power! + 4000, 2, T.gatsu.power]);
    some(s0, 1, T.sp.id, 'shield', 5);
    const m = put(s0, 0, T.kanb.id, 'mana');
    const x = put(s0, 0, T.body.id, 'mana');
    expect(zone(attack(s0, a), m, x)).toEqual(['battle', 'mana']);
    expect(zone(attack(s0, g), m, x)).toEqual(['battle', 'mana']);
    expect(zone(attack(s0, put(s0, 0, T.body.id, 'battle')), m)).toEqual(['mana']);
  });
  it('シールドを山札の下に置き、持ち主の山札の上を新しいシールドにする', () => {
    for (const p of [0, 1] as PlayerId[]) {
      const s0 = setup();
      const x = put(s0, p, T.sp.id, 'shield');
      const o = put(s0, p === 0 ? 1 : 0, T.sp.id, 'shield');
      const t = s0.players[p].zones.deck.at(-1)!;
      const s = cast(s0, T.age.id, pickIf(x));
      expect(zone(s, x, t, o)).toEqual(['deck', 'shield', 'shield']);
      expect(s.players[p].zones.deck[0]).toBe(x);
      expect(s.cards[t].faceUp).toBeFalsy();
    }
  });
  it('シールドが置かれた時に手札から出る', () => {
    const s0 = setup();
    const a = put(s0, 0, T.ado.id, 'hand');
    expect(cast(s0, T.addS.id).cards[a].zone).toBe('battle');
    expect(cast(s0, T.addS.id, (p) => (p.kind === 'confirm' ? false : undefined)).cards[a].zone).toBe('hand');
  });
  it('次の自分のターンのはじめまで、自分のクリーチャーがタップしたら引く', () => {
    const s0 = setup();
    const a = put(s0, 0, T.block.id, 'battle');
    const s = cast(s0, T.joka.id);
    expect(s.pending).toBeFalsy();
    some(s, 1, T.sp.id, 'shield', 2);
    expect(handOf(attack(s, a))).toHaveLength(1);
    const f = put(s, 1, T.weak.id, 'battle');
    const t = endTurn(s, 0);
    t.phase = 'main';
    const n = handOf(t).length;
    const u = attack(t, f, undefined, (p) => (p.kind === 'block' ? [a] : undefined), 1);
    expect(handOf(u)).toHaveLength(n + 1);
    const v = endTurn(t, 1);
    v.phase = 'main';
    const k = handOf(v).length;
    expect(handOf(attack(v, a))).toHaveLength(k);
  });
  it('ブレイクした攻撃の終わりに2枚引く（1枚でも2枚でも2枚）', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.gan.id, 'battle');
    some(s0, 1, T.body.id, 'shield', 2);
    expect(handOf(attack(s0, a))).toHaveLength(2);
    const f = put(s0, 1, T.weak.id, 'battle');
    s0.cards[f].tapped = true;
    expect(handOf(attack(s0, a, f))).toHaveLength(0);
  });
  it('NEO進化でなければ攻撃時に捨てる', () => {
    for (const neo of [false, true]) {
      const s0 = newGame();
      const a = put(s0, 0, T.baba.id, 'battle');
      if (neo) {
        const u = put(s0, 0, T.body.id, 'graveyard');
        s0.players[0].zones.graveyard = [];
        s0.cards[a].under = [u];
      }
      put(s0, 0, T.sp.id, 'hand');
      some(s0, 1, T.body.id, 'shield', 2);
      expect(handOf(attack(s0, a))).toHaveLength(neo ? 1 : 0);
    }
  });
  it('相手は2枚残して捨てる', () => {
    const s0 = setup();
    const h = some(s0, 1, T.body.id, 'hand', 5);
    let who: PlayerId | undefined;
    const s = cast(s0, T.juka.id, (p) => {
      if (p.candidates?.includes(h[0])) who = p.player;
      return undefined;
    });
    expect([handOf(s, 1).length, who]).toEqual([2, 1]);
  });
  it('3枚を見て、マナ・山札の下・山札の上に1枚ずつ', () => {
    const s0 = setup();
    const [a, b, d] = top(s0, T.body.id, T.sp.id, T.big.id);
    const s = cast(s0, T.ten.id, (p) => (p.candidates?.includes(a) ? [a] : p.candidates?.includes(d) ? [d] : undefined));
    expect(s.cards[a].zone).toBe('mana');
    expect([s.players[0].zones.deck[0], s.players[0].zones.deck.at(-1)]).toEqual([d, b]);
  });
  it('2つから選ぶ：マナに置く／パワー5000以下はプレイヤーを攻撃できない', () => {
    const s0 = setup();
    const [u, t] = [put(s0, 1, T.body.id, 'battle'), put(s0, 1, T.big.id, 'battle')];
    s0.cards[t].tapped = true;
    expect(zone(cast(s0, T.trap.id), u, t)).toEqual(['mana', 'battle']);
    const s = endTurn(cast(s0, T.trap.id, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined)), 0);
    s.phase = 'main';
    const hits = (x: string) => attackTargets(s, reg, 1, x).some((q) => q.kind === 'player');
    expect([hits(u), hits(t)]).toEqual([false, true]);
  });
  it('バトルで破壊される相手は山札の下へ', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.pol.id, 'battle');
    const f = put(s0, 1, T.body.id, 'battle');
    const s = fight(s0, a, f);
    expect(s.players[1].zones.deck[0]).toBe(f);
  });
  it('数が多ければ、アンタップして攻撃先を変える', () => {
    for (const n of [2, 0]) {
      const s0 = newGame();
      foeTurn(s0);
      const g = put(s0, 0, T.fos.id, 'battle');
      s0.cards[g].tapped = true;
      some(s0, 0, T.body.id, 'battle', n);
      some(s0, 0, T.sp.id, 'shield', 1);
      const f = put(s0, 1, T.weak.id, 'battle');
      let asked = false;
      attack(s0, f, undefined, (p) => {
        if (p.kind === 'block') asked = true;
        return undefined;
      }, 1);
      expect(asked).toBe(n === 2);
    }
  });
  it('G・G・G：バトルで破壊されない', () => {
    for (const n of [1, 2]) {
      const s0 = newGame();
      some(s0, 0, T.sp.id, 'hand', n);
      const a = put(s0, 0, T.rara.id, 'battle');
      expect(fight(s0, a, put(s0, 1, T.big.id, 'battle')).cards[a].zone).toBe(n === 1 ? 'battle' : 'graveyard');
    }
  });
  it('サッヴァーク†：表向き3枚を裏向きにして出る（束の下も数える）。3枚以上あれば離れない', () => {
    for (const n of [3, 2]) {
      const s0 = newGame();
      const [base, ...rest] = some(s0, 0, T.sp.id, 'shield', n);
      for (const x of [base, ...rest]) s0.cards[x].faceUp = true;
      // 1つの束に重ねる
      s0.players[0].zones.shield = [base];
      s0.cards[base].under = rest;
      foeTurn(s0);
      const h = put(s0, 0, T.sav.id, 'hand');
      const mine = put(s0, 0, T.body.id, 'battle');
      s0.cards[mine].tapped = true;
      const s = attack(s0, put(s0, 1, T.weak.id, 'battle'), mine, undefined, 1);
      expect(s.cards[h].zone).toBe(n === 3 ? 'battle' : 'hand');
      if (n === 3) expect([base, ...rest].some((x) => s.cards[x].faceUp)).toBe(false);
      const s1 = setup();
      const b = put(s1, 0, T.sav.id, 'battle');
      for (const x of some(s1, 0, T.sp.id, 'shield', n)) s1.cards[x].faceUp = true;
      expect(cast(s1, T.kill.id).cards[b].zone).toBe(n === 3 ? 'battle' : 'graveyard');
    }
  });
});
