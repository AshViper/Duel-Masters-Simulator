import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { canPlayAlt, canTapAbility, def, effectiveCost, keywords, playRestriction, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_EX18 } from './officialRestEx18';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestEx18.ts）
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `r18-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

/** 定義の文を、含まれる語で探す */
const L = (part: string): string => {
  const hit = Object.keys(REST_EX18).filter((k) => k.includes(part));
  if (hit.length !== 1) throw new Error(`${part}: ${hit.length}件`);
  return hit[0];
};
const T = {
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000', cost: '7' }),
  text: c('のうりょく', 'ブロッカー', { cost: '4' }),
  light: c('ひかり', [], { civ: '光' }),
  nature: c('しぜん', [], { civ: '自然', cost: '3', power: '2000' }),
  dragon: c('どらごん', [], { race: 'アーマード・ドラゴン', power: '6000' }),
  phoenix: c('ふぇにっくす', [], { race: 'フェニックス' }),
  psychic: c('さいきっく', [], { type: 'サイキック・クリーチャー' }),
  tri: c('さんしょく', [], { civ: '光/水/闇', cost: '7' }),
  sp: spell('ひくじゅもん', 'カードを１枚引く。'),
  foeKill: spell('てきはかい', '相手のクリーチャーを１体選び、破壊する。'),
  ownKill: spell('じぶんはかい', '自分のクリーチャーを１体選び、破壊する。'),
  revive: spell('ふっかつ', 'クリーチャーを１体、自分の墓地からバトルゾーンに出す。'),
  lotus: c('ロータス', [L('封印を３つ付ける'), L('付けた封印を１つ'), L('封印がすべてなくなった時')], { type: 'Mono Artifact', power: '', cost: '0' }),
  chris: c('クリスド', L('手札の枚数より小さい')),
  goku: c('ゴクガ', L('呪文を自分の手札から唱えた時')),
  volg: c('ヴォルジャアク', L('パワーの合計がそのドラゴンより'), { race: 'アーマード・ドラゴン', power: '7000' }),
  bara: c('バラフィオル', L('「ワールド・ブレイカー」を与える')),
  living: spell('しかばね', [L('自身の墓地から超次元ゾーンに置く。その後'), L('サイキックでもドラグハートでもない')]),
  cotton: c('コットン', L('カードの名前を１つ言う')),
  kengeki: c('ケンゲキ', L('自分はゲームに勝つ')),
  grassa: c('グラッサ', L('召喚以外の方法で出る時')),
  nelza: c('ネルザ', [L('コスト10以下の呪文'), L('「G・ストライク」を与える')], { power: '9000' }),
  dead: c('デッドルナ', [L('文明１つにつき'), L('５枚までアンタップ')], { power: '9000' }),
  hide: spell('かくし', L('同じコストを持つクリーチャーを出せない')),
  castle: spell('しろ', [L('城：'), L('要塞化されたシールドはブレイクされない'), L('すべてのバトルに勝つ')], { type: '城' }),
  brain2: spell('えたーなる', L('カードを３枚引く')),
  luna: c('ルナ', L('カードタイプ１つにつき'), { cost: '8' }),
  para: c('パラレル', L('その選んだクリーチャーになる')),
  testa: c('テスタ', [L('アッパー・ゴー'), L('下に裏向きのカードがあれば')], { power: '3000' }),
  urza: spell('ウルザ', [L('キッカー') + '\n' + L('o相手のシールドを３つ')], { civ: '火' }),
  scrap: spell('スクラッパー', [L('タップしたカードの枚数以下'), L('墓地に置くかわりに超次元'), L('を支払って、この呪文を自分の超次元')], { civ: '火', cost: '3' }),
  spark: spell('スパーク', ['カードを１枚引く。', L('墓地に置くかわりに超次元'), L('コストを支払わずに唱える。')], { cost: '3' }),
  qx: c('キューエックス', [L('G.R.D.'), L('超GRから離れた時'), L('どちらかを選ぶ')], { power: '9000' }),
  akashic: c('サード', L('クリーチャーが出るまでカードを表向き'), { power: '1000' }),
  queen: c('じょおう', [L('自分の超次元ゾーンから、クリーチャーを召喚'), L('スリヴァーとサバイバー')]),
  library: c('としょかん', L('ちょうど７枚'), { type: '土地', power: '', cost: '0' }),
  smith: c('スミス', L('自分が後攻なら')),
  futureBrain: spell('ぶれいん', L('相手はカードを１枚引く')),
  academy: c('がくえん', [L('書かれていないクリーチャーの召喚コスト'), L('書かれていないクリーチャーが出た時')], { type: 'D2フィールド', power: '' }),
  usa: c('ブレラ', L('手札以外のどこからでも')),
  wan: c('ワンケングレンオー', [L('NEO進化：自然'), 'このクリーチャーで攻撃するかわりに、タップして次のｔ能力を使ってもよい。\n\n' + L('ケンゴウグレンオー')], { type: 'NEOクリーチャー', civ: '自然', cost: '5', power: '5000' }),
  gou: c('ケンゴウグレンオー', [], { power: '9000' }),
  sennin: c('センニン', L('サイキック・チャンス')),
  curry: spell('カレー', [L('コストを支払うかわりに、自然のカード'), 'カードを１枚引く。'], { civ: '自然', cost: '4' }),
  clock: spell('クロック', L('残りの１枚を山札の上')),
  pappi: c('パッピ', L('フェニックスを１体')),
  jaguar: c('ジャガー', L('この前の自分のターンに'), { civ: '自然' }),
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
/** 超GRに置く（最後に置いたものが一番上） */
const gz = (s: GameState, cardId: string, player: PlayerId = 0): string => {
  const x = put(s, player, cardId, 'hand');
  s.players[player].zones.hand = s.players[player].zones.hand.filter((y) => y !== x);
  s.players[player].zones.grZone.push(x);
  s.cards[x].zone = 'grZone';
  return x;
};
const attack = (s: GameState, iid: string, target?: string, pick?: Pick, player: PlayerId = 0) =>
  settle(act(s, { type: 'ATTACK', player, attacker: iid, target: target ? { kind: 'creature', iid: target } : { kind: 'player' } }), pick);
const setup = (n = 5) => {
  const s = newGame();
  mana(s, n);
  return s;
};
const some = (s: GameState, player: PlayerId, id: string, zone: ZoneName, n: number) => Array.from({ length: n }, () => put(s, player, id, zone));

const zone = (s: GameState, ...x: string[]) => x.map((i) => s.cards[i].zone);

describe('ex18', () => {
  const top = (s: GameState, p: PlayerId = 0) => s.players[p].zones.deck.at(-1)!;
  /** 自分のターンを終えて、次の相手のターンのメインまで進める */
  const endTurn = (s: GameState, pick?: Pick) => settle(act(s, { type: 'END_TURN', player: s.activePlayer }), pick);
  const bodies = (s: GameState, player: PlayerId, z: ZoneName, n: number) => some(s, player, T.body.id, z, n);

  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('Artifact：封印を自分のターンのはじめに1つずつ外し、なくなったら墓地へ', () => {
    let s = cast(newGame(), T.lotus.id);
    const x = s.players[0].zones.battle[0];
    expect(s.cards[x].seals).toHaveLength(3);
    for (let i = 0; i < 6; i++) s = endTurn(s);
    expect(s.cards[x].zone).toBe('graveyard');
    expect(effectiveCost(s, reg, 0, put(s, 0, T.big.id, 'hand'))).toBeLessThanOrEqual(7);
  });
  it('手札の枚数より小さいコストの呪文を相手は唱えられない', () => {
    const s = newGame();
    put(s, 1, T.chris.id, 'battle');
    const x = put(s, 0, T.foeKill.id, 'hand');
    expect(playRestriction(s, reg, 0, x)).toBeNull();
    bodies(s, 1, 'hand', 2);
    expect(playRestriction(structuredClone(s), reg, 0, x)).not.toBeNull();
  });
  it('手札から唱えた呪文を、墓地からもう一度唱える', () => {
    const s = setup();
    put(s, 0, T.goku.id, 'battle');
    expect(cast(s, T.sp.id).players[0].zones.hand).toHaveLength(2);
  });
  it('出たドラゴンよりパワーの合計が小さくなるように破壊', () => {
    const s = setup();
    put(s, 0, T.volg.id, 'battle');
    const foes = bodies(s, 1, 'battle', 2);
    const after = cast(s, T.dragon.id, (p) => (p.candidates?.includes(foes[0]) ? [foes[0]] : undefined));
    expect(zone(after, ...foes)).toEqual(['graveyard', 'battle']);
  });
  it('破壊された時、次の自分のターンの終わりまでワールド・ブレイカー', () => {
    const s0 = setup();
    const b = put(s0, 0, T.bara.id, 'battle');
    const a = put(s0, 0, T.body.id, 'battle');
    let s = cast(s0, T.ownKill.id, (p) => (p.candidates?.includes(b) ? [b] : undefined));
    expect(s.cards[b].zone).toBe('graveyard');
    expect(keywords(s, reg, a).breaker).toBe(99);
    s = endTurn(endTurn(s));
    expect(keywords(s, reg, a).breaker).toBe(99);
    expect(keywords(endTurn(s), reg, a).breaker ?? 1).toBe(1);
  });
  it('生ける屍：墓地と場を入れ替える（サイキックは出ない）', () => {
    const s = setup();
    const g = put(s, 0, T.body.id, 'graveyard');
    const b = put(s, 1, T.big.id, 'battle');
    const p = put(s, 0, T.psychic.id, 'hyperspatial');
    expect(zone(cast(s, T.living.id), g, b, p)).toEqual(['battle', 'graveyard', 'hyperspatial']);
  });
  it('相手の呪文で離れたら勝つ／自分の呪文では勝たない', () => {
    const s = setup();
    const k = put(s, 1, T.kengeki.id, 'battle');
    const after = cast(s, T.foeKill.id);
    expect(after.cards[k].zone).toBe('graveyard');
    expect(after.winner).toBe(1);
  });
  it('召喚以外で出る相手のクリーチャーは超次元ゾーンへ', () => {
    const s = setup();
    put(s, 1, T.grassa.id, 'battle');
    const g = put(s, 0, T.body.id, 'graveyard');
    expect(cast(s, T.revive.id).cards[g].zone).toBe('hyperspatial');
    const s2 = cast(s, T.nature.id);
    expect(s2.players[0].zones.battle).toHaveLength(1);
  });
  it('墓地の呪文を唱えて山札の下に置く', () => {
    const s = setup();
    const n = put(s, 0, T.nelza.id, 'battle');
    const x = put(s, 0, T.sp.id, 'graveyard');
    const after = attack(s, n);
    expect(after.players[0].zones.deck[0]).toBe(x);
    expect(after.players[0].zones.hand).toHaveLength(1);
  });
  it('文明の数だけ軽くし、攻撃の終わりにマナを起こして墓地から使う', () => {
    const s = setup();
    const d = put(s, 0, T.dead.id, 'battle');
    bodies(s, 1, 'shield', 2);
    expect(effectiveCost(s, reg, 0, put(s, 0, T.tri.id, 'hand'))).toBe(4);
    for (const m of s.players[0].zones.mana) s.cards[m].tapped = true;
    const x = put(s, 0, T.sp.id, 'graveyard');
    const after = attack(s, d, undefined, (p) => (p.candidates?.includes(x) ? [x] : undefined));
    expect(after.players[0].zones.hand).toHaveLength(2);
    expect(after.players[0].zones.mana.filter((m) => after.cards[m].tapped)).toHaveLength(1);
  });
  it('超次元ゾーンに置いたクリーチャーと同じコストは出せない', () => {
    const s = setup();
    const b = put(s, 1, T.big.id, 'battle');
    const after = cast(s, T.hide.id);
    expect(after.cards[b].zone).toBe('hyperspatial');
    expect(playRestriction(after, reg, 1, put(after, 1, T.big.id, 'hand'))).not.toBeNull();
    expect(playRestriction(after, reg, 1, put(after, 1, T.body.id, 'hand'))).toBeNull();
  });
  it('城：シールドを要塞化する。5体いればそのシールドはブレイクされず、離れたら墓地へ', () => {
    const s = setup();
    const [a] = bodies(s, 0, 'shield', 2);
    const after = cast(s, T.castle.id, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    const castle = after.cards[a].under[0];
    expect(def(after, reg, castle).name).toBe('しろ');
    expect(after.players[0].zones.shield).toHaveLength(2);
    const foe = put(after, 1, T.body.id, 'battle');
    after.activePlayer = 1;
    const five = structuredClone(after);
    const mine = bodies(five, 0, 'battle', 5);
    expect(keywords(five, reg, mine[0]).winsAllBattles).toBe(true);
    const hit = attack(five, foe, undefined, undefined, 1);
    expect(hit.players[0].zones.shield).toEqual([a]);
    const broken = attack(structuredClone(after), foe, undefined, (p) => (p.candidates?.includes(a) ? [a] : undefined), 1);
    expect(broken.cards[a].zone).toBe('hand');
    expect(broken.cards[castle].zone).toBe('graveyard');
  });
  it('選んだ相手のクリーチャーになり、次の自分のターンのはじめに戻る', () => {
    const s = setup();
    put(s, 1, T.big.id, 'battle');
    const after = cast(s, T.para.id);
    const x = after.players[0].zones.battle[0];
    expect(power(after, reg, x)).toBe(9000);
  });
  it('破壊されたら裏向きのカードを下に置き、パワー+5000とW・ブレイカー（1枚まで）', () => {
    const s = setup();
    const t = put(s, 0, T.testa.id, 'battle');
    bodies(s, 1, 'battle', 2);
    let after = cast(s, T.foeKill.id);
    expect(after.cards[t].under).toHaveLength(1);
    expect(after.cards[after.cards[t].under[0]].faceUp).toBe(false);
    expect(power(after, reg, t)).toBe(8000);
    expect(keywords(after, reg, t).breaker).toBe(2);
    after = cast(after, T.foeKill.id);
    expect(after.cards[t].under).toHaveLength(1);
  });
  it('キッカー：9マナ足して払えば、シールドを3つ墓地に置く', () => {
    const rich = setup(10);
    bodies(rich, 1, 'shield', 4);
    expect(cast(rich, T.urza.id).players[1].zones.shield).toHaveLength(1);
    const poor = setup(5);
    bodies(poor, 1, 'shield', 4);
    expect(cast(poor, T.urza.id).players[1].zones.shield).toHaveLength(4);
  });
  it('タップしたマナの枚数以下のコストを破壊し、手札からなら超次元ゾーンへ。超次元から唱えたら墓地へ', () => {
    const s = setup(9);
    const [b, x] = [put(s, 1, T.big.id, 'battle'), put(s, 1, T.nature.id, 'battle')];
    let after = cast(s, T.scrap.id);
    expect(zone(after, b, x)).toEqual(['battle', 'graveyard']);
    const card = after.players[0].zones.hyperspatial[0];
    expect(canPlayAlt(after, reg, 0, card, 0)).toBe(true);
    const y = put(after, 1, T.text.id, 'battle');
    after = settle(act(after, { type: 'PLAY_CARD', player: 0, iid: card, alt: 0 }), (p) => (p.candidates?.includes(y) ? [y] : undefined));
    expect(zone(after, y, card)).toEqual(['graveyard', 'graveyard']);
  });
  it('自分のターンのはじめに、超次元ゾーンから必ず唱える', () => {
    let s = cast(setup(), T.spark.id);
    const x = s.players[0].zones.hyperspatial[0];
    expect(s.players[0].zones.hand).toHaveLength(1);
    s = endTurn(endTurn(s));
    expect(s.cards[x].zone).toBe('graveyard');
    expect(s.players[0].zones.hand).toHaveLength(3);
  });
  it('超GRの4枚目を横向きにし、それが離れたら相手は負ける', () => {
    const s = setup();
    const q = put(s, 0, T.qx.id, 'battle');
    bodies(s, 1, 'shield', 2);
    const gr = Array.from({ length: 5 }, () => gz(s, T.body.id, 1));
    const after = attack(s, q);
    expect(gr.map((x) => !!after.cards[x].sideways)).toEqual([false, true, false, false, false]);
    new Ctx(after, reg).moveCard(gr[4], 'mana');
    expect(after.winner).toBeNull();
    new Ctx(after, reg).moveCard(gr[1], 'mana');
    expect(after.winner).toBe(0);
  });
  it('バトルする時、山札から表向きにしたクリーチャーになる', () => {
    const s = setup();
    const a = put(s, 0, T.akashic.id, 'battle');
    const foe = put(s, 1, T.dragon.id, 'battle');
    s.cards[foe].tapped = true;
    const [big, sp] = [put(s, 0, T.big.id, 'deck'), put(s, 0, T.sp.id, 'deck')];
    const after = attack(s, a, foe);
    expect(zone(after, a, foe, big, sp)).toEqual(['battle', 'graveyard', 'graveyard', 'graveyard']);
    expect(def(after, reg, a).name).toBe('でかい');
    expect(def(endTurn(after), reg, a).name).toBe('サード');
  });
  it('超次元ゾーンからクリーチャーを召喚できる・種族を足す', () => {
    const s = setup();
    const q = put(s, 0, T.queen.id, 'battle');
    const x = put(s, 0, T.body.id, 'hyperspatial');
    expect(settle(act(s, { type: 'PLAY_CARD', player: 0, iid: x })).cards[x].zone).toBe('battle');
    expect(def(s, reg, q).races).toContain('サバイバー');
  });
  it('土地：手札がちょうど7枚の時だけマナゾーンでタップして引く。手札からは使えない', () => {
    const s = newGame();
    const l = put(s, 0, T.library.id, 'mana');
    s.cards[l].tapped = false;
    bodies(s, 0, 'hand', 6);
    expect(canTapAbility(s, reg, 0, l)).toBe(false);
    const h = put(s, 0, T.library.id, 'hand');
    expect(playRestriction(s, reg, 0, h)).not.toBeNull();
    const after = settle(act(s, { type: 'TAP_ABILITY', player: 0, iid: l }));
    expect(after.players[0].zones.hand).toHaveLength(8);
    expect(after.cards[l].tapped).toBe(true);
    expect(after.phase).not.toBe('attack');
  });
  it('後攻の最初のターンに、手札を入れ替える', () => {
    const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
    s.phase = 'main';
    const x = put(s, 1, T.smith.id, 'hand');
    const after = endTurn(s);
    expect(after.activePlayer).toBe(1);
    expect(after.cards[x].zone).toBe('hyperspatial');
    expect(after.players[1].zones.hand).toHaveLength(6); // 5枚＋このターンのドロー
  });
  it('相手が呪文を唱えなければ1枚引く', () => {
    const s = setup();
    expect(cast(s, T.futureBrain.id).players[1].zones.hand).toHaveLength(1);
    const s2 = setup();
    const x = put(s2, 1, T.sp.id, 'hand');
    const used = cast(s2, T.futureBrain.id);
    expect(used.cards[x].zone).toBe('graveyard');
    expect(used.players[1].zones.hand).toHaveLength(1);
    expect(cast(s2, T.futureBrain.id, (p) => (p.candidates?.includes(x) ? [] : undefined)).players[1].zones.hand).toHaveLength(2);
  });
  it('能力の書かれていないクリーチャーだけ軽くなり、出たら引く', () => {
    const s = setup();
    put(s, 0, T.academy.id, 'battle');
    expect(effectiveCost(s, reg, 0, put(s, 0, T.big.id, 'hand'))).toBe(6);
    expect(effectiveCost(s, reg, 0, put(s, 0, T.text.id, 'hand'))).toBe(4);
    expect(cast(s, T.nature.id).players[0].zones.hand).toHaveLength(3);
  });
  it('コスト4以下が手札以外から出る時は墓地へ', () => {
    const s = setup();
    put(s, 1, T.usa.id, 'battle');
    const [a, b] = [put(s, 0, T.body.id, 'graveyard'), put(s, 0, T.big.id, 'graveyard')];
    expect(cast(s, T.revive.id, (p) => (p.candidates?.includes(a) ? [a] : undefined)).cards[a].zone).toBe('graveyard');
    expect(cast(s, T.revive.id, (p) => (p.candidates?.includes(b) ? [b] : undefined)).cards[b].zone).toBe('battle');
  });
  it('攻撃するかわりにタップして、山札のケンゴウグレンオーを重ねる', () => {
    const s = setup();
    const w = put(s, 0, T.wan.id, 'battle');
    const g = put(s, 0, T.gou.id, 'deck');
    expect(canTapAbility(s, reg, 0, w)).toBe(true);
    const after = settle(act(s, { type: 'TAP_ABILITY', player: 0, iid: w }));
    expect(after.cards[g].zone).toBe('battle');
    expect(after.cards[g].under).toContain(w);
  });
  it('自然の攻撃時に手札から超次元ゾーンに置いて+4000', () => {
    const s = setup();
    const [a, b, x] = [put(s, 0, T.nature.id, 'battle'), put(s, 0, T.light.id, 'battle'), put(s, 0, T.sennin.id, 'hand')];
    const after = attack(s, a);
    expect(after.cards[x].zone).toBe('hyperspatial');
    expect(power(after, reg, a)).toBe(6000);
    expect(attack(s, b).cards[x].zone).toBe('hand');
  });
  it('自然のカードを超次元ゾーンに置いて、コストを支払わずに唱える', () => {
    const s = setup(1);
    const x = put(s, 0, T.curry.id, 'hand');
    expect(canPlayAlt(structuredClone(s), reg, 0, x, 0)).toBe(false);
    const n = put(s, 0, T.nature.id, 'hand');
    const after = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: x, alt: 0 }));
    expect(zone(after, x, n)).toEqual(['graveyard', 'hyperspatial']);
    expect(after.players[0].zones.hand).toHaveLength(1);
  });
  it('3枚を手札・山札の下・山札の上に分ける', () => {
    const s = setup();
    const [a, b, d] = [put(s, 0, T.body.id, 'deck'), put(s, 0, T.big.id, 'deck'), put(s, 0, T.light.id, 'deck')];
    let n = 0;
    const after = cast(s, T.clock.id, (p) => (p.kind === 'selectCards' ? [[a], [b]][n++] : undefined));
    expect(after.cards[a].zone).toBe('hand');
    expect(after.players[0].zones.deck[0]).toBe(b);
    expect(top(after)).toBe(d);
  });
  it('山札のフェニックスを山札の上に置く', () => {
    const s = setup();
    const x = put(s, 0, T.phoenix.id, 'deck');
    bodies(s, 0, 'deck', 5);
    expect(top(cast(s, T.pappi.id))).toBe(x);
  });
  it('この前の自分のターンに出たら、1マナ払わないと破壊される', () => {
    const run = (pay: boolean) => {
      const s0 = setup(3);
      s0.players[0].ownTurn = s0.turn; // newGame がターン番号を直接書き換えているため
      let s = cast(s0, T.jaguar.id);
      const x = s.players[0].zones.battle[0];
      s = endTurn(s);
      s = endTurn(s, () => pay);
      const first = s.cards[x].zone;
      if (first === 'battle') s = endTurn(endTurn(s, () => false), () => false);
      return [first, s.cards[x].zone];
    };
    expect(run(true)).toEqual(['battle', 'battle']);
    expect(run(false)[0]).toBe('graveyard');
  });
  it('カードを引いて言った名前なら使う', () => {
    let s = newGame();
    put(s, 0, T.cotton.id, 'battle');
    s = endTurn(s);
    const x = put(s, 0, T.body.id, 'deck');
    put(s, 0, T.light.id, 'deck'); // ターンのドロー
    const say = (name: string) => settle(act(s, { type: 'END_TURN', player: 1 }), (p) => (p.kind === 'chooseMode' ? [String((p as unknown as { options: string[] }).options.indexOf(name))] : undefined)).cards[x].zone;
    expect(say(T.body.name)).toBe('battle');
    expect(say(T.cotton.name)).toBe('deck');
  });
  it('水のカードを手札の枚数以下のコストで使う・カードタイプの数だけ軽くなる', () => {
    const s = setup();
    const w = put(s, 0, T.tri.id, 'hand');
    bodies(s, 0, 'hand', 3);
    expect(cast(s, T.brain2.id).cards[w].zone).toBe('battle');
    put(s, 0, T.body.id, 'battle');
    put(s, 0, T.academy.id, 'battle');
    expect(effectiveCost(s, reg, 0, put(s, 0, T.luna.id, 'hand'))).toBe(6);
  });
});
