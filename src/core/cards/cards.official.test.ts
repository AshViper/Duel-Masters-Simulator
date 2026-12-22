import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { blockersFor, canPlay, crossCost, effectiveCost, keywords, power } from '../engine/queries';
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
const spell = (name: string, ability: string | string[], o: Partial<F> = {}) => c(name, ability, { type: '呪文', power: '', ...o });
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
  nextTurn: spell('つぎのたーん', '自分の山札の上から１枚をシールド化する。次の自分のターンのはじめに、自分のシールドを１つ、手札に加える。ただし、その「S・トリガー」は使えない。'),
  nextSummon: spell('つぎにしょうかん', 'このターン、次に召喚する自分の闇または火のクリーチャーのコストを４少なくする。ただし、コストは０以下にはならない。'),
  limit: c('さんかい', '相手は各ターン合計３回までしか、クリーチャーと呪文を実行できない。'),
  onlyAttack: c('まけない２', '自分は攻撃される以外の方法でゲームに負けない。'),
  toBottom: spell('したにもどる', ['カードを１枚引く。', 'この呪文を唱えた後、墓地のかわりに山札の下に置く。']),
  toDeck: spell('まざる', ['カードを１枚引く。', 'この呪文を唱えた後、墓地に置くかわりに山札に加えてシャッフルする。']),
  fromGrave: c('ぼちから', '自分のターンの終わりに、このクリーチャーが自分の墓地にあり、このターン、クリーチャーが２回以上攻撃していれば、このクリーチャーを自分の墓地からタップして出してもよい。'),
  dddHand: c('ですりー２', 'D・D・D：闇のカード１枚を自分の手札から捨てる'),
  topOrBottom: c('うえかした', '相手のクリーチャーが召喚以外の方法で出た時、相手はそれを山札の上か下に置く。'),
  fightEvent: c('たたかう', '自分のコスト６以上のクリーチャーが出た時、相手のクリーチャーを１体選んでもよい。その２体をバトルさせる。'),
  ifCast: c('となえたら', 'このターン中に、自分が呪文を唱えていなければ、このクリーチャーは攻撃できない。'),
  ifEvo: c('しんかなら', 'このクリーチャーが出た時、これが進化クリーチャーなら、カードを３枚引く。そうでなければ、カードを１枚引く。'),
  drawCost: c('ひいたぶん', 'このクリーチャーの召喚コストを、このターン自分が引いたカード１枚につき１少なくする。ただし、コストは０以下にはならない。', { cost: '6' }),
  discardPay: spell('かわりにすてる', ['コストを支払うかわりに、自分の手札から闇のカードを３枚捨て、自分の闇のクリーチャーを３体破壊して、この呪文を唱えてもよい。', 'カードを１枚引く。'], { cost: '9' }),
  toHand: c('てふだへ', '自分のターンの終わりに、このクリーチャーがアンタップしていたら、手札に戻す。'),
  untapOwn: c('おこす', '自分のクリーチャーすべてに「ブロッカー」を与え、それらを自分のターンの終わりにアンタップする。'),
  revive: spell('すずき', 'コスト７以下のクリーチャーを１体、自分の墓地から出す。'),
  pile: spell('わける', '自分の山札の上から２枚を見る。そのうち１枚をシールド化し、もう１枚を手札に加える。'),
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

describe('公式の言い回し：2回目に足したもの', () => {
  it('次の自分のターンのはじめに、1度だけシールドを手札に加える', () => {
    let { s } = play(newGame(), C.nextTurn.id);
    expect(s.players[0].zones.shield).toHaveLength(1);
    s = endTurn(s);
    expect([s.activePlayer, s.players[0].zones.shield.length]).toEqual([1, 1]);
    s = endTurn(s);
    expect([s.activePlayer, s.players[0].zones.shield.length, hand(s)]).toEqual([0, 0, 2]); // シールド＋ドロー
    expect(s.delayed ?? []).toHaveLength(0);
  });
  it('次に召喚するクリーチャーの軽減は、条件に合うものだけにかかり、合わない召喚では消えない', () => {
    let { s } = play(newGame(), C.nextSummon.id);
    const w = put(s, 0, T.water.id, 'hand');
    const b = put(s, 0, T.big.id, 'hand');
    expect([effectiveCost(s, reg, 0, w), effectiveCost(s, reg, 0, b)]).toEqual([4, 3]);
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: w } as Action));
    expect(effectiveCost(s, reg, 0, b)).toBe(3);
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: b } as Action));
    expect(effectiveCost(s, reg, 0, put(s, 0, T.big.id, 'hand'))).toBe(7);
  });
  it('クリーチャーと呪文を合わせて3回まで', () => {
    let s = newGame();
    put(s, 1, C.limit.id, 'battle');
    giveMana(s);
    for (const x of [T.dark, C.toDeck, T.c2]) s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: put(s, 0, x.id, 'hand') } as Action));
    const [a, b] = [put(s, 0, T.dark.id, 'hand'), put(s, 0, C.toDeck.id, 'hand')];
    expect(() => act(s, { type: 'PLAY_CARD', player: 0, iid: a } as Action)).toThrow(/使えません/);
    expect(() => act(s, { type: 'PLAY_CARD', player: 0, iid: b } as Action)).toThrow(/使えません/);
  });
  it('攻撃以外では負けないが、ダイレクトアタックでは負ける', () => {
    const s = newGame();
    put(s, 0, C.onlyAttack.id, 'battle');
    const lose = (reason: string) => {
      const ctx = new Ctx(structuredClone(s), reg);
      ctx.gameOver(1, reason);
      return ctx.s.winner;
    };
    expect([lose('山札切れ'), lose('ダイレクトアタック')]).toEqual([null, 1]);
  });
  it('唱えた後、山札の下に置く／山札に加える', () => {
    const a = play(newGame(), C.toBottom.id);
    expect(zone(a.s, a.iid)).toBe('deck');
    expect(a.s.players[0].zones.deck[0]).toBe(a.iid);
    const b = play(newGame(), C.toDeck.id);
    expect(zone(b.s, b.iid)).toBe('deck');
  });
  it('2回以上攻撃したターンの終わりに、墓地からタップして出る', () => {
    const go = (times: number) => {
      let s = newGame();
      const x = put(s, 0, C.fromGrave.id, 'graveyard');
      for (let i = 0; i < 3; i++) put(s, 1, T.dark.id, 'shield');
      for (const a of Array.from({ length: times }, () => put(s, 0, T.dark.id, 'battle'))) s = attack(s, a);
      s = act(s, { type: 'END_TURN', player: 0 });
      s = settle(s);
      return [zone(s, x), s.cards[x].tapped];
    };
    expect(go(1)[0]).toBe('graveyard');
    expect(go(2)).toEqual(['battle', true]);
  });
  it('召喚以外で出たクリーチャーは、持ち主が山札の上か下に置く（召喚なら置かない）', () => {
    const go = (summon: boolean) => {
      const s = newGame();
      put(s, 1, C.topOrBottom.id, 'battle');
      if (summon) return play(s, T.c2.id);
      const g = put(s, 0, T.c2.id, 'graveyard');
      return { s: play(s, C.revive.id, {}, (p) => ids(p, g)).s, iid: g };
    };
    const [a, b] = [go(true), go(false)];
    expect([zone(a.s, a.iid), zone(b.s, b.iid)]).toEqual(['battle', 'deck']);
  });
  it('出たクリーチャーと相手のクリーチャーがバトルする', () => {
    const s0 = newGame();
    const src = put(s0, 0, C.fightEvent.id, 'battle');
    const e = put(s0, 1, T.c2.id, 'battle');
    const { s, iid } = play(s0, T.big.id);
    expect([zone(s, e), zone(s, iid), zone(s, src)]).toEqual(['graveyard', 'battle', 'battle']);
  });
  it('呪文を唱えるまで攻撃できない', () => {
    const s = newGame();
    const x = put(s, 0, C.ifCast.id, 'battle');
    expect(keywords(s, reg, x).cannotAttack).toBe(true);
    const r = play(s, C.toDeck.id).s;
    expect(keywords(r, reg, x).cannotAttack).toBeFalsy();
  });
  it('進化かどうかで、そうでなければの側を行う', () => {
    expect(hand(play(newGame(), C.ifEvo.id).s)).toBe(1);
  });
  it('このターン引いた枚数だけ召喚コストが下がる', () => {
    const s = play(newGame(), C.toDeck.id).s;
    expect(effectiveCost(s, reg, 0, put(s, 0, C.drawCost.id, 'hand'))).toBe(5);
  });
  it('コストのかわりに手札を捨て、クリーチャーを破壊して唱える（足りなければ使えない）', () => {
    const go = (k: number) => {
      const s = newGame();
      const own = Array.from({ length: 3 }, () => put(s, 0, T.dark.id, 'battle'));
      const cards = Array.from({ length: k }, () => put(s, 0, T.dark.id, 'hand'));
      const iid = put(s, 0, C.discardPay.id, 'hand');
      return { s, own, cards, iid };
    };
    const few = go(2);
    expect(() => act(few.s, { type: 'PLAY_CARD', player: 0, iid: few.iid, alt: 0 } as Action)).toThrow();
    const ok = go(3);
    const s = settle(act(ok.s, { type: 'PLAY_CARD', player: 0, iid: ok.iid, alt: 0 } as Action));
    expect([...ok.own, ...ok.cards].map((x) => zone(s, x))).toEqual(Array(6).fill('graveyard'));
    expect(hand(s)).toBe(1);
  });
  it('ターンの終わりに、アンタップしていれば手札に戻る', () => {
    const go = (tapped: boolean) => {
      const s = newGame();
      const x = put(s, 0, C.toHand.id, 'battle');
      s.cards[x].tapped = tapped;
      return zone(endTurn(s), x);
    };
    expect([go(false), go(true)]).toEqual(['hand', 'battle']);
  });
  it('自分のクリーチャーをターンの終わりにアンタップする', () => {
    const s = newGame();
    put(s, 0, C.untapOwn.id, 'battle');
    const x = put(s, 0, T.dark.id, 'battle');
    s.cards[x].tapped = true;
    expect(keywords(s, reg, x).blocker).toBe(true);
    expect(endTurn(s).cards[x].tapped).toBe(false);
  });
  it('2枚のうち1枚をシールドに、1枚を手札に', () => {
    const s = play(newGame(), C.pile.id).s;
    expect([s.players[0].zones.shield.length, hand(s)]).toEqual([1, 1]);
  });
  it('攻撃の時、手札を1枚捨てて出る', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.dark.id, 'battle');
    put(s0, 1, T.dark.id, 'shield');
    const x = put(s0, 0, C.dddHand.id, 'hand');
    const cost = put(s0, 0, T.dark.id, 'hand');
    const s = attack(s0, a);
    expect([zone(s, x), zone(s, cost)]).toEqual(['battle', 'graveyard']);
  });
});

const D = {
  costSummon: c('墓：コスト6', '自分のコスト６以上のクリーチャーが召喚によって出た時、このクリーチャーを自分の墓地から出してもよい。'),
  graveDragon: c('墓：竜', '自分のドラゴンが破壊された時、このクリーチャーが自分の墓地にあれば出す。'),
  graveAttack: c('墓：攻撃', '自分のクリーチャーが攻撃する時、このクリーチャーを自分の墓地から出してもよい。'),
  graveHand: c('墓：手札', '自分のコスト６以上のクリーチャーが出た時、このクリーチャーを自分の墓地から手札に戻してもよい。'),
  graveTurn: c('墓：ターン', '自分のターンのはじめに、自分のクリーチャーがあれば、このクリーチャーを自分の墓地から手札に戻してもよい。'),
  graveShield: c('墓：シールド', 'カードが自分のシールドゾーンに置かれた時、このクリーチャーを自分の墓地から出してもよい。'),
  faceDown: c('裏向き', 'このクリーチャーが出た時、自分のマナゾーンのカードを１枚、裏向きにしてもよい。'),
  more: c('多い分', 'このクリーチャーが出た時、相手の手札が自分のより多ければ、カードを１枚引く。相手のマナゾーンのカードが自分のより多ければ、自分の山札の上から１枚目をタップしてマナゾーンに置く。相手のシールドが自分のより多ければ、自分の山札の上から１枚目をシールド化する。'),
  tapPay: c('タップで軽減', 'このクリーチャーを召喚する時、自分のクリーチャーを１体タップしてもよい。そうしたら、このクリーチャーの召喚コストを２少なくする。', { cost: '5' }),
  thrown: c('捨てた数', 'このクリーチャーが出た時、カードを２枚引き、自分の手札を２枚捨てる。', { cost: '1' }),
  thrownCost: c('捨てた分軽い', 'このターン中に捨てた自分の手札１枚につき、このクリーチャーの召喚コストを２少なくする。ただしコストは０以下にはならない。', { cost: '6' }),
  toMana: c('かわりにマナ', '自分のドラゴンが破壊される時、墓地に置くかわりにマナゾーンに置く。'),
  handLimit: c('手札の数', '相手は、自分の手札の枚数以下のコストを持つクリーチャーを召喚できない。'),
  dragon: c('竜', 'ブロッカー', { race: 'ボルシャック・ドラゴン', cost: '7' }),
  kill: spell('破壊', '自分のクリーチャーを1体選び、破壊する。'),
  shield: spell('シールド化', '自分の山札の上から1枚目をシールド化する。'),
  revive: spell('墓地を見る', '自分の山札の上から３枚を墓地に置く。その中からアビスを１枚、手札に戻してもよい。'),
  abyss: c('アビス', 'ブロッカー', { race: 'アビス' }),
};
const regD = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(D)]);
Object.assign(reg, regD);

describe('公式の言い回し：3回目に足したもの（2023〜2024年の商品）', () => {
  it.each(Object.values(D).map((d) => [d.name, d] as const))('%s は全部読める', (_, d) => expect(d.support).toBe('full'));

  it.each([
    ['アタック・チャンス：無色クリーチャー', { civilization: 'zero', cardType: 'creature' }],
    ['アタック・チャンス：ハイパーモード状態のクリーチャー', { hyperMode: true, cardType: 'creature' }],
  ])('%s', (text, filter) => expect(parseAbilityText(text, 'spell').attackSwap?.filter).toEqual(filter));
  it('「AとB」「エレメント」を1つの種族と読み違えない', () => {
    const read = (t: string, kind: 'creature' | 'spell' = 'creature') => JSON.stringify(parseAbilityText(t, kind));
    expect(read('自分のドラゴンとサムライの召喚コストを１少なくしてもよい。')).toContain('"races":["ドラゴン","サムライ"]');
    expect(read('自分の山札の上から３枚を表向きにする。その中から、ジャイアントとスノーフェアリーをすべて手札に加え、残りを好きな順序で山札の下に置く。', 'spell')).toContain('"races":["ジャイアント","スノーフェアリー"]');
    expect(read('自分の火のエレメントが３つ以上あれば、このクリーチャーの召喚コストを３少なくする。')).not.toContain('"race":"エレメント"');
  });
  it('表向きにした1枚：合わなければタップしてマナゾーンに置く', () => {
    const r = parseAbilityText('このクリーチャーが攻撃する時、自分の山札の上から１枚を表向きにする。それがドラゴンなら出す。そうでなければ、タップしてマナゾーンに置く。', 'creature');
    expect(r.abilities[0].effects[0]).toMatchObject({ restTo: 'mana', restTapped: true });
  });

  it('墓地にある間だけ誘発する：召喚・破壊・攻撃・シールド化・ターンのはじめ', () => {
    const go = (d: { id: string }, f: (s: GameState) => GameState) => {
      const s = newGame();
      const g = put(s, 0, d.id, 'graveyard');
      return zone(f(s), g);
    };
    const withCard = (s: GameState, id: string) => (put(s, 0, id, 'battle'), s);
    expect(go(D.costSummon, (s) => play(s, D.dragon.id).s)).toBe('battle');
    expect(go(D.costSummon, (s) => play(s, T.dark.id).s)).toBe('graveyard');
    expect(go(D.graveHand, (s) => play(s, D.dragon.id).s)).toBe('hand');
    expect(go(D.graveDragon, (s) => play(withCard(s, D.dragon.id), D.kill.id).s)).toBe('battle');
    expect(go(D.graveAttack, (s) => attack(s, put(s, 0, T.dark.id, 'battle')))).toBe('battle');
    expect(go(D.graveShield, (s) => play(s, D.shield.id).s)).toBe('battle');
    expect(go(D.graveTurn, (s) => endTurn(endTurn(withCard(s, T.dark.id))))).toBe('hand');
  });
  it('相手の墓地にあるカードや、バトルゾーンにあるカードでは誘発しない', () => {
    const s = newGame();
    const mine = put(s, 0, D.costSummon.id, 'battle');
    const foe = put(s, 1, D.costSummon.id, 'graveyard');
    const after = play(s, D.dragon.id).s;
    expect([zone(after, mine), zone(after, foe)]).toEqual(['battle', 'graveyard']);
  });
  it('マナゾーンのカードを裏向きにする', () => {
    const { s } = play(newGame(), D.faceDown.id);
    expect(s.players[0].zones.mana.filter((x) => s.cards[x].faceUp === false)).toHaveLength(1);
  });
  it('条件が文ごとに別々に働く', () => {
    const s = newGame();
    s.players[0].zones.hand = [];
    put(s, 1, T.dark.id, 'hand');
    put(s, 1, T.dark.id, 'hand');
    put(s, 1, T.dark.id, 'shield');
    const before = s.players[0].zones.shield.length;
    const foe = s.players[1].zones.shield.length;
    const after = play(s, D.more.id).s;
    expect(after.players[0].zones.shield.length - before).toBe(foe > before ? 1 : 0);
    expect(hand(after)).toBe(1);
  });
  it('クリーチャーをタップして召喚コストを下げる', () => {
    const s = newGame();
    const p = put(s, 0, T.dark.id, 'battle');
    const r = play(s, D.tapPay.id, { alt: 0 });
    expect([zone(r.s, r.iid), r.s.cards[p].tapped]).toEqual(['battle', true]);
  });
  it('このターンに捨てた手札の分だけ軽くなる', () => {
    let { s } = play(newGame(), D.thrown.id);
    const x = put(s, 0, D.thrownCost.id, 'hand');
    expect(effectiveCost(s, reg, 0, x)).toBe(2);
    s = endTurn(s);
    expect(effectiveCost(s, reg, 0, x)).toBe(6);
  });
  it('破壊されるかわりにマナゾーンに置く', () => {
    const s = newGame();
    put(s, 0, D.toMana.id, 'battle');
    const d = put(s, 0, D.dragon.id, 'battle');
    const after = play(s, D.kill.id, {}, (p) => ids(p, d)).s;
    expect(zone(after, d)).toBe('mana');
  });
  it('相手は、こちらの手札の枚数以下のコストのクリーチャーを召喚できない', () => {
    const s = newGame();
    put(s, 1, D.handLimit.id, 'battle');
    giveMana(s);
    const [cheap, big] = [put(s, 0, T.dark.id, 'hand'), put(s, 0, D.dragon.id, 'hand')];
    s.players[1].zones.hand = s.players[1].zones.hand.slice(0, 1);
    put(s, 1, T.dark.id, 'hand');
    expect([canPlay(s, reg, 0, cheap), canPlay(s, reg, 0, big)].map((r) => (typeof r === 'object' ? (r as { ok?: boolean }).ok ?? r : r))).toEqual([false, true]);
  });
  it('墓地に置いた中からだけ手札に戻せる', () => {
    const s = newGame();
    const old = put(s, 0, D.abyss.id, 'graveyard');
    top(s, 0, D.abyss.id);
    const r = play(s, D.revive.id).s;
    expect(zone(r, old)).toBe('graveyard');
    expect(r.players[0].zones.hand.some((x) => r.cards[x].cardId === D.abyss.id)).toBe(true);
  });
});

describe('公式の言い回し：4回目に足したもの', () => {
  it.each([
    'このクリーチャーが出た時、次の相手のターン、相手はクリーチャーを1体しか出せない。',
    'このクリーチャーが出た時、各プレイヤーは自身のクリーチャーを1体選び、残りの自身のクリーチャーをすべて持ち主のマナゾーンに置く。',
    'このクリーチャーが出た時、自分のマナゾーンと墓地から好きな数のドラゴンを出す。',
    'このクリーチャーが出た時、このターン中に出た相手のクリーチャーをすべて破壊する。',
    'メカではないクリーチャーはアンタップしない。',
    '自分の山札が5枚以下なら、自分は攻撃される以外の方法でゲームに負けない。',
  ])('%s', (text) => expect(parseAbilityText(text, 'creature').manualLines).toEqual([]));

  it('各プレイヤーは1体だけ残して、ほかをマナゾーンに置く', () => {
    const d = c('1体残し', 'このクリーチャーが出た時、各プレイヤーは自身のクリーチャーを1体選び、残りの自身のクリーチャーをすべて持ち主のマナゾーンに置く。');
    Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), d]));
    const s = newGame();
    put(s, 0, T.dark.id, 'battle');
    put(s, 1, T.dark.id, 'battle');
    put(s, 1, T.dark.id, 'battle');
    const after = play(s, d.id).s;
    expect([after.players[0].zones.battle.length, after.players[1].zones.battle.length]).toEqual([1, 1]);
  });
});

describe('公式の言い回し：古いカードの言い方', () => {
  it.each([
    'このクリーチャーをバトルゾーンに出した時、カードを1枚引いてよい。',
    'このクリーチャーがバトルゾーンに出たとき、自分のマナゾーンからカードを1枚選び、自分の墓地に置く。',
    'このクリーチャーは、パワー3000以下のクリーチャーにブロックされない。',
    'このクリーチャーは、タップされていない光と水のクリーチャーを攻撃できる。',
    'このクリーチャーはバトルに勝っても、バトルのあと、持ち主の墓地に置かれる。',
    'このクリーチャーで攻撃する代わりに、タップして次の能力を使ってもよい。\n\n自分の墓地から闇クリーチャーを1体選び、自分の手札に戻す。',
  ])('%s', (text) => expect(parseAbilityText(text, 'creature').manualLines).toEqual([]));

  it('パワーがその値以下のクリーチャーにはブロックされない', () => {
    const a = c('よけ3000', 'このクリーチャーは、パワー3000以下のクリーチャーにブロックされない。', { power: '5000' });
    const weak = c('壁1000', 'ブロッカー', { power: '1000' });
    const strong = c('壁4000', 'ブロッカー', { power: '4000' });
    Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), a, weak, strong]));
    const s = newGame();
    const attacker = put(s, 0, a.id, 'battle');
    put(s, 1, weak.id, 'battle');
    const s4 = put(s, 1, strong.id, 'battle');
    expect(blockersFor(s, reg, 1, attacker)).toEqual([s4]);
  });
});

describe('公式の言い回し：サバイバー', () => {
  it.each([
    ['oS の印', ['oS このクリーチャーはブロックされない。', 'サバイバー（自分の他のサバイバーすべてに、上のoS 能力を与える）']],
    ['印の無い古いカード', ['このクリーチャーはブロックされない。', 'サバイバー（このクリーチャーがバトルゾーンにある間、自分の他のサバイバーも上の能力を得る）']],
  ])('%s：ほかの自分のサバイバーにも能力を与える', (_, ability) => {
    const giver = c('与える側', ability, { race: 'サバイバー' });
    const taker = c('受ける側', '', { race: 'サバイバー' });
    Object.assign(reg, buildRegistry([...SAMPLE_CARDS, giver, taker]));
    const s = newGame();
    const t1 = put(s, 0, taker.id, 'battle');
    expect(keywords(s, reg, t1).unblockable).toBeFalsy();
    put(s, 0, giver.id, 'battle');
    expect(keywords({ ...s }, reg, t1).unblockable).toBe(true);
  });
});

describe('公式の言い回し：クロスギアとゴッドリンク', () => {
  it.each([
    'これをクロスしたクリーチャーのパワーを+2000し、シールドをさらにもう1つブレイクする。',
    'このクロスギアを、コストを支払わずにドラゴンにクロスしてもよい。',
    'このクリーチャーが離れる時、かわりに、クロスギア側に裏返す。',
    'このクリーチャーにクロスギアをクロスする時、支払うコストは1少なくなる。ただしコストは1より少なくならない。',
    'このクリーチャーは、リンクしている時「パワーアタッカー+5000」を得る。',
    'このクリーチャーがリンクしている間、このクリーチャーはシールドをさらに1枚ブレイクする。',
  ])('%s', (text) => expect(parseAbilityText(text, 'creature').manualLines).toEqual([]));

  it('クロスするコストが少なくなる（1より少なくはならない）', () => {
    const gear = c('歯車', '', { type: 'クロスギア', cost: '3', power: '' });
    const host = c('安くクロス', 'このクリーチャーにクロスギアをクロスする時、支払うコストは1少なくなる。ただしコストは1より少なくならない。');
    Object.assign(reg, buildRegistry([...SAMPLE_CARDS, gear, host]));
    const s = newGame();
    const g = put(s, 0, gear.id, 'battle');
    const h = put(s, 0, host.id, 'battle');
    expect(crossCost(s, reg, 0, g, h)).toBe(2);
  });
});
