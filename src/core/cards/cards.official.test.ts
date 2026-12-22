import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { canPlay, keywords, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import { parseAbilityText } from './textParser';
import type { ZoneName } from './types';

// 公式カード検索で見つけた、手動だった言い回し（officialPatterns.ts）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { name: string; abilities: string[]; civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (f: F) => ({ ...base, name: f.name, race: f.race ?? 'テスト', civilization: f.civ ?? '闇', type: f.type ?? 'クリーチャー', power: f.power ?? '1000', cost: f.cost ?? '1', abilities: f.abilities });
let no = 0;
const mk = (...faces: F[]) => convertOfficialCard({ id: `of-${no++}`, detailUrl: '', faces: faces.map(face) } as never);

const c = (name: string, ability: string | string[], o: Partial<F> = {}) => mk({ name, abilities: [ability].flat(), ...o });
const spell = (name: string, ability: string, o: Partial<F> = {}) => c(name, ability, { type: '呪文', power: '', ...o });
const C = {
  ddd: c('ですりー', ['D・D・D [d01]（自分のクリーチャーが攻撃する時、このカードをコストを支払って使ってもよい）', 'このクリーチャーが「D・D・D」によって出た時、カードを２枚引く。'], { cost: '5' }),
  under: c('たま', 'このタマシードが出た時、カードを１枚引く。その後、このタマシードを自分のNEOクリーチャーまたは進化クリーチャー１体の下に置いてもよい。', { type: 'タマシード', power: '', cost: '2' }),
  untap: c('あんたっぷ', 'このクリーチャーが出た時またはアンタップした時、相手のクリーチャーを１体選び、タップしてもよい。'),
  grave: c('ぼちはなれ', '各ターン、はじめてカードが自分の墓地から離れた時、カードを１枚引く。'),
  faceDown: spell('うらむき', '自分の山札の上から２枚を裏向きでマナゾーンに置く。'),
  distinct: c('ことなる', 'このクリーチャーが出た時、自分の山札の上から３枚を墓地に置いてもよい。その後、コスト５以下のコストが異なるクリーチャーを好きな数、自分の墓地から出す。'),
  yobinion: c('よびにおん', 'ヨビニオン', { cost: '5' }),
  dragonW: c('どらごんW', 'ドラゴン・W・ブレイカー（このクリーチャーはシールドを２つブレイクする。各ブレイクの前に、自分の山札の上から１枚をシールド化するか、表向きにしてから自分のシールド１つの上に置く）'),
  added: c('おかれた', '各ターンの終わりに、このターンカードが自分のシールドゾーンに置かれていたら、カードを１枚引く。'),
  destroyed: c('はかいずみ', '自分のターンの終わりに、このターン、エレメントが２つ以上破壊されていれば、カードを１枚引く。'),
  shieldTrig: c('とりがー付与', '自分のシールドゾーンにあるコスト７以下のテスト・カードすべてに「S・トリガー」を与える。'),
  handCount: c('てふだ', '相手は、自分の手札の枚数以下のコストを持つクリーチャーまたは呪文を実行できない。'),
  loseMana: c('まけない', '自分がゲームに負ける時、かわりにこのクリーチャーをマナゾーンに置く。'),
  tooBig: c('おおきすぎ', '相手のコストがマナ枚数より大きいクリーチャーが出る時、相手はかわりにそのクリーチャーをマナゾーンに置く。'),
  bySpell: c('えらばれない', 'このクリーチャーは呪文によって相手に選ばれない。'),
  alt: c('べつこすと', '自分のマナゾーンにあるカードとエレメントが、合計５つ以上、種族にフェニックスまたはテストを持っていれば、このクリーチャーを[ff03]支払って召喚してもよい。', { cost: '9' }),
  equip: c('うえぽん', 'これを装備したクリーチャーが水なら「ブロッカー」を、火なら「スピードアタッカー」を与える。', { type: 'ドラグハート・ウエポン', power: '' }),
  perHand: spell('てふだぱわー', '相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーを、自分の手札１枚につき－1000する。'),
  attackDraw: c('こうげき', 'このクリーチャーが召喚によって出た時または相手プレイヤーを攻撃する時、カードを１枚引く。'),
};
const T = {
  dark: c('やみ', [], {}),
  water: c('みず', [], { civ: '水', cost: '4' }),
  c2: c('に', [], { cost: '2' }),
  c2b: c('に2', [], { cost: '2' }),
  big: c('おおきい', [], { power: '9000', cost: '7' }),
  neo: c('ねお', [], { type: 'NEOクリーチャー' }),
  kill2: spell('はかい', '相手のクリーチャーを２体破壊する。'),
  tapSpell: spell('たっぷ', '相手のクリーチャーを１体選び、タップする。'),
  retrieve: spell('かいしゅう', 'カードを１枚、自分の墓地から手札に戻す。'),
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T)]);
const filler = Array.from({ length: 40 }, () => 'S01-043');
function put(s: GameState, player: PlayerId, cardId: string, zone: ZoneName): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  new Ctx(s, reg).moveCard(iid, zone);
  s.cards[iid].enteredTurn = 0;
  return iid;
}
/** 山札の一番上に置く */
const top = (s: GameState, player: PlayerId, cardId: string) => {
  const iid = put(s, player, cardId, 'hand');
  new Ctx(s, reg).moveCard(iid, 'deck');
  return iid;
};
function act(s: GameState, a: Action): GameState {
  const r = applyAction(s, a, reg);
  if (r.error) throw new Error(r.error);
  return r.state;
}
type P = { kind: string; player: PlayerId; candidates?: string[]; options?: string[]; min?: number; max?: number; prompt?: string };
function settle(s: GameState, pick?: (p: P) => string[] | undefined, accept = true): GameState {
  for (let i = 0; i < 40 && s.pending; i++) {
    const p = s.pending as P;
    const chosen = pick?.(p);
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: chosen ?? (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: chosen ?? ['0'] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept });
  }
  return s;
}
const newGame = () => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  for (const p of [0, 1] as PlayerId[]) {
    for (const x of [...s.players[p].zones.hand]) new Ctx(s, reg).moveCard(x, 'deck');
    for (const x of [...s.players[p].zones.shield]) new Ctx(s, reg).moveCard(x, 'deck');
  }
  return s;
};
const giveMana = (s: GameState, n = 25, player: PlayerId = 0) =>
  Array.from({ length: n }, () => {
    const m = put(s, player, T.mana.id, 'mana');
    s.cards[m].tapped = false;
    return m;
  });
/** 手札に置いて召喚する・唱える */
const play = (s: GameState, cardId: string, extra: Record<string, unknown> = {}, pick?: (p: P) => string[] | undefined) => {
  giveMana(s);
  const iid = put(s, 0, cardId, 'hand');
  return { s: settle(act(s, { type: 'PLAY_CARD', player: 0, iid, ...extra } as Action), pick), iid };
};
const attack = (s: GameState, attacker: string, pick?: (p: P) => string[] | undefined, player: PlayerId = 0) => settle(act(s, { type: 'ATTACK', player, attacker, target: { kind: 'player' } } as Action), pick);
const zone = (s: GameState, iid: string) => s.cards[iid].zone;
const endTurn = (s: GameState) => settle(act(s, { type: 'END_TURN', player: s.activePlayer }));


const hand = (s: GameState, p: PlayerId = 0) => s.players[p].zones.hand.length;
const ids = (p: P, ...x: string[]) => (x.every((i) => p.candidates?.includes(i)) ? x : undefined);

describe('公式の言い回し：読み取り', () => {
  it('すべて全自動で読める', () => {
    expect([...Object.values(C), ...Object.values(T)].filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('種族ではない語を種族として読まない', () => {
    const st = (t: string) => JSON.stringify(parseAbilityText(t, 'creature'));
    expect(st('自分のシールド1つにつき、このクリーチャーのパワーを-2000する。')).toContain('"zone":"shield"');
    expect(st('各ターンに1度、自分のシールドが離れた時、メカ+アビス・メクレイド5してもよい。')).toContain('"when":"onShieldLeft"');
    const r = parseAbilityText('このクリーチャーの召喚コストを、自分のマナゾーンにあるカードタイプ1つにつき7少なくする。', 'creature');
    expect(r.manualLines).toHaveLength(1);
    expect(r.selfCost).toBeUndefined();
  });
  it('クリーチャー以外の種類・それら・エレメントの読み分け', () => {
    const p = (x: string) => JSON.stringify(parseAbilityText(x, 'creature'));
    expect(p('このクリーチャーが出た時、光のタマシードを1つ、自分の手札から出してもよい。')).toContain('"cardType":"tamaseed"');
    expect(p('このクリーチャーが離れた時、自分のクリーチャーをすべてアンタップし、このターンそれらに「スピードアタッカー」を与える。')).toContain('"speedAttacker":true');
    expect(p('相手のクリーチャーが離れた時、コスト5以下の、クリーチャーではないエレメントを1つ、自分の超次元ゾーンから出してもよい。')).toContain('"not":{"anyOf":[{"cardType":"creature"},{"cardType":"spell"}]}');
  });
  it('画面に出す手動の文は、言い換える前のまま', () => {
    const t = '次のうちいずれか1つを選ぶような、だれも読めない文。';
    expect(parseAbilityText(t, 'creature').manualLines).toEqual([t]);
  });
});

describe('公式の言い回し：挙動', () => {
  it('「D・D・D」によって出た時だけ誘発する', () => {
    let s = newGame();
    const a = put(s, 0, T.dark.id, 'battle');
    const d = put(s, 0, C.ddd.id, 'hand');
    giveMana(s, 3);
    s = attack(s, a, (p) => ids(p, d));
    expect(zone(s, d)).toBe('battle');
    expect(hand(s)).toBe(2);
    expect(hand(play(newGame(), C.ddd.id).s)).toBe(0);
  });
  it('タマシードをNEOクリーチャーの下に置く', () => {
    const s0 = newGame();
    const neo = put(s0, 0, T.neo.id, 'battle');
    put(s0, 0, T.dark.id, 'battle');
    const { s, iid } = play(s0, C.under.id);
    expect(s.cards[neo].under).toEqual([iid]);
    expect(s.players[0].zones.battle).not.toContain(iid);
    expect(hand(s)).toBe(1);
  });
  it('アンタップした時：自分のターンのはじめに誘発する。タップしていなければ誘発しない', () => {
    for (const tapped of [true, false]) {
      let s = newGame();
      const u = put(s, 0, C.untap.id, 'battle');
      const e = put(s, 1, T.dark.id, 'battle');
      s.cards[u].tapped = tapped;
      s = settle(act(endTurn(s), { type: 'END_TURN', player: 1 }));
      expect(s.activePlayer).toBe(0);
      expect(s.cards[u].tapped).toBe(false);
      expect(s.cards[e].tapped).toBe(tapped);
    }
  });
  it('はじめて墓地から離れた時：各ターンに1度', () => {
    let s = newGame();
    put(s, 0, C.grave.id, 'battle');
    for (let i = 0; i < 2; i++) put(s, 0, T.dark.id, 'graveyard');
    s = play(s, T.retrieve.id).s;
    expect(hand(s)).toBe(2);
    s = play(s, T.retrieve.id).s;
    expect(hand(s)).toBe(3);
  });
  it('裏向きでマナゾーンに置く', () => {
    const s0 = newGame();
    const x = top(s0, 0, T.dark.id);
    const { s } = play(s0, C.faceDown.id);
    expect(zone(s, x)).toBe('mana');
    expect(s.cards[x].faceUp).toBe(false);
  });
  it('コストが異なるクリーチャーを好きな数：同じコストは1体だけ出る', () => {
    const s0 = newGame();
    const [a, b, w, big] = [T.c2, T.c2b, T.water, T.big].map((x) => put(s0, 0, x.id, 'graveyard'));
    const { s } = play(s0, C.distinct.id, {}, (p) => (p.kind === 'selectCards' && p.candidates?.includes(a) ? [a, b, w] : undefined));
    expect([a, b, w, big].map((x) => zone(s, x))).toEqual(['battle', 'graveyard', 'battle', 'graveyard']);
  });
  it('ヨビニオン：自分よりコストが小さいクリーチャーが出る', () => {
    const s0 = newGame();
    const small = top(s0, 0, T.c2.id);
    const big = top(s0, 0, T.big.id);
    const { s } = play(s0, C.yobinion.id);
    expect(zone(s, small)).toBe('battle');
    expect(zone(s, big)).toBe('deck');
  });
  it('ドラゴン・W・ブレイカー：2つブレイクし、各ブレイクの前にシールドが増える', () => {
    let s = newGame();
    const a = put(s, 0, C.dragonW.id, 'battle');
    for (let i = 0; i < 3; i++) put(s, 1, T.dark.id, 'shield');
    s = attack(s, a);
    expect(s.players[1].zones.shield).toHaveLength(1);
    expect(s.players[0].zones.shield).toHaveLength(2);
  });
  it('このターンの出来事：シールドに置かれていたら・2つ以上破壊されていれば', () => {
    let s = newGame();
    put(s, 0, C.added.id, 'battle');
    expect(hand(endTurn(structuredClone(s)))).toBe(0);
    put(s, 0, T.dark.id, 'shield');
    expect(hand(endTurn(s))).toBe(1);
    s = newGame();
    put(s, 0, C.destroyed.id, 'battle');
    for (let i = 0; i < 2; i++) put(s, 1, T.dark.id, 'battle');
    expect(hand(endTurn(structuredClone(s)))).toBe(0);
    expect(hand(endTurn(play(s, T.kill2.id).s))).toBe(1);
  });
  it('シールドゾーンのカードに S・トリガーを与える', () => {
    let s = newGame();
    s.activePlayer = 1;
    put(s, 0, C.shieldTrig.id, 'battle');
    const x = put(s, 0, T.dark.id, 'shield');
    const a = put(s, 1, T.dark.id, 'battle');
    s = attack(s, a, undefined, 1);
    expect(zone(s, x)).toBe('battle');
  });
  it('手札の枚数以下のコストは実行できない（相手だけ）', () => {
    const s = newGame();
    s.activePlayer = 1;
    put(s, 0, C.handCount.id, 'battle');
    giveMana(s, 10, 1);
    const x = put(s, 1, T.c2.id, 'hand');
    expect(canPlay(s, reg, 1, x)).toBe(true);
    for (let i = 0; i < 2; i++) put(s, 0, T.dark.id, 'hand');
    expect(canPlay(s, reg, 1, x)).toBe(false);
  });
  it('コストがマナの枚数より大きいクリーチャーは、かわりにマナゾーンに置かれる', () => {
    let s = newGame();
    s.activePlayer = 1;
    put(s, 0, C.tooBig.id, 'battle');
    const [big, small] = [put(s, 1, T.big.id, 'hand'), put(s, 1, T.c2.id, 'hand')];
    giveMana(s, 3, 1);
    s.queue.push({ kind: 'enterBattle', player: 1, iid: big }, { kind: 'enterBattle', player: 1, iid: small });
    const ctx = new Ctx(s, reg);
    ctx.run();
    s = ctx.s;
    expect([zone(s, big), zone(s, small)]).toEqual(['mana', 'battle']);
  });
  it('呪文によって相手に選ばれない', () => {
    const s0 = newGame();
    const [x, y] = [put(s0, 1, C.bySpell.id, 'battle'), put(s0, 1, T.dark.id, 'battle')];
    const { s } = play(s0, T.tapSpell.id);
    expect([s.cards[x].tapped, s.cards[y].tapped]).toEqual([false, true]);
  });
  it('マナとエレメントに種族が5つ以上あれば、別のコストで召喚できる', () => {
    const def = C.alt;
    expect(def.altPlays).toMatchObject([{ cost: 3, civilizations: ['fire'], condition: { op: '>=', right: 5 } }]);
  });
  it('装備したクリーチャーの文明で、与える能力が変わる', () => {
    const s = newGame();
    const [w, d] = [put(s, 0, T.water.id, 'battle'), put(s, 0, T.dark.id, 'battle')];
    const g = put(s, 0, C.equip.id, 'battle');
    s.cards[g].equippedTo = w;
    expect(keywords(s, reg, w).blocker).toBe(true);
    expect(keywords(s, reg, w).speedAttacker).toBeFalsy();
    s.cards[g].equippedTo = d;
    expect(keywords(s, reg, d).blocker).toBeFalsy();
  });
  it('手札1枚につきパワーを下げる', () => {
    const s0 = newGame();
    const e = put(s0, 1, T.big.id, 'battle');
    for (let i = 0; i < 3; i++) put(s0, 0, T.dark.id, 'hand');
    expect(power(play(s0, C.perHand.id).s, reg, e)).toBe(6000);
  });
  it('召喚によって出た時または相手プレイヤーを攻撃する時（クリーチャーへの攻撃では誘発しない）', () => {
    const { s, iid } = play(newGame(), C.attackDraw.id);
    expect(hand(s)).toBe(1);
    s.cards[iid].enteredTurn = 0;
    const e = put(s, 1, T.c2.id, 'battle');
    s.cards[e].tapped = true;
    s.cards[iid].powerModTurn = 5000;
    expect(hand(attack(structuredClone(s), iid))).toBe(2);
    expect(hand(settle(act(s, { type: 'ATTACK', player: 0, attacker: iid, target: { kind: 'creature', iid: e } } as Action)))).toBe(1);
  });
  it('ゲームに負ける時、かわりにマナゾーンに置く（2回目は負ける）', () => {
    let s = newGame();
    const x = put(s, 0, C.loseMana.id, 'battle');
    const lose = (st: typeof s) => {
      const ctx = new Ctx(structuredClone(st), reg);
      ctx.gameOver(1, 'テスト');
      return ctx.s;
    };
    s = lose(s);
    expect([zone(s, x), s.winner]).toEqual(['mana', null]);
    expect(lose(s).winner).toBe(1);
  });
});
