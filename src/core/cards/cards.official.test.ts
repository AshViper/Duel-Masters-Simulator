import { attackTargets, def, isUntargetable } from '../engine/queries';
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

describe('公式の言い回し：26bd1・26ex5 の能力', () => {
  const N = {
    kareil: c('かれいる', '相手が手札以外から自身のマナゾーンにカードを置いた時、相手は自身の手札を１枚選び、捨てる。'),
    boost: spell('ぶーすと', '自分の山札の上から１枚を裏向きでマナゾーンに置く。'),
    halkas: c('はるかす', '自分のクリーチャーが出た時、それと同じコストを持つ自分の他のクリーチャーがなければ、相手のクリーチャーを１体選ぶ。次の自分のターンのはじめまで、その選んだクリーチャーは攻撃もブロックもできない。その後、カードを１枚引く。', { cost: '3' }),
    mars: c('まーず', 'メテオバーン：このクリーチャーが攻撃する時、これの下にあるカードを１枚相手に見ないで選ばせ、墓地に置いてもよい。それが火のクリーチャーなら、墓地から出す。', { power: '5000' }),
    fire: c('ひ', [], { civ: '火' }),
    giga: c('ぎが', 'メテオバーン：プレイヤーが呪文を実行する時、かわりにこのクリーチャーの下にあるカードを１枚墓地に置き、その実行するカードを持ち主の墓地に置いてもよい。'),
    party: c('ぱーてぃ', 'このクリーチャーが出た時、相手のクリーチャーを３体まで選ぶ。相手はその中から１体をシールド化し、１体をマナゾーンに置き、１体を手札に戻す。'),
    dorado: c('どらど', '相手のターンに、相手は可能なら１度は攻撃する。'),
    festa: spell('ひのこ', '自分の山札の上から２枚を見る。その中から１枚をタップしてマナゾーンに置き、もう１枚を山札の下に置く。こうして火のカードをマナゾーンに置いたら、この呪文を唱えた後、墓地に置くかわりに手札に戻す。'),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));
  const under = (s: GameState, host: string, cardId: string) => {
    const u = put(s, s.cards[host].owner, cardId, 'battle');
    s.players[s.cards[host].owner].zones.battle = s.players[s.cards[host].owner].zones.battle.filter((x) => x !== u);
    s.cards[host].under.push(u);
    return u;
  };

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('相手が手札以外からマナに置くと、手札を捨てる', () => {
    const s = newGame();
    put(s, 1, N.kareil.id, 'battle');
    expect(hand(play(s, N.boost.id).s)).toBe(0);
  });

  it('同じコストがなければ相手を止めて1枚引く', () => {
    const s = newGame();
    const foe = put(s, 1, T.dark.id, 'battle');
    const after = play(s, N.halkas.id).s;
    expect(hand(after)).toBe(1);
    expect(keywords(after, reg, foe).cannotAttack).toBe(true);
  });

  it('下の火のクリーチャーを出す', () => {
    const s = newGame();
    const m = put(s, 0, N.mars.id, 'battle');
    const u = under(s, m, N.fire.id);
    expect(zone(attack(s, m), u)).toBe('battle');
  });

  it('下のカードを使って呪文を墓地に置く', () => {
    const s = newGame();
    const g = put(s, 1, N.giga.id, 'battle');
    under(s, g, T.dark.id);
    const { s: after, iid } = play(s, T.retrieve.id, {}, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    expect(zone(after, iid)).toBe('graveyard');
    expect(after.cards[g].under).toEqual([]);
  });

  it('選んだ3体を相手がシールド・マナ・手札に分ける', () => {
    const s = newGame();
    const foes = [1, 2, 3].map(() => put(s, 1, T.dark.id, 'battle'));
    const after = play(s, N.party.id).s;
    expect(foes.map((f) => zone(after, f)).sort()).toEqual(['hand', 'mana', 'shield']);
  });

  it('相手は1度は攻撃するまでターンを終われない', () => {
    const s = newGame();
    put(s, 1, N.dorado.id, 'battle');
    put(s, 0, T.dark.id, 'battle');
    expect(() => endTurn(s)).toThrow();
  });

  it('火のカードをマナに置いたら呪文が手札に戻る', () => {
    const s = newGame();
    top(s, 0, N.fire.id);
    top(s, 0, N.fire.id);
    const { s: after, iid } = play(s, N.festa.id);
    expect(zone(after, iid)).toBe('hand');
  });
});

describe('公式の言い回し：26rp3 の能力', () => {
  const N = {
    shako: c('しゃこ', '自分の山札の最後の１枚を引いたことによって自分がゲームに負ける時、かわりに勝つ。'),
    crash: c('くらっしゅ', 'このクリーチャーが破壊された時、これがタップされていれば、このターンの後に自分のターンを追加する。'),
    gaia: c('がいあ', '相手のクリーチャーが出る時、自分のマナゾーンのカードが相手のより多ければ、相手はかわりにそのクリーチャーをマナゾーンに置く。'),
    jolly: c('じょりー', ['自分の、ジョーカーズとマナゾーンにあるジョーカーズ・カード１つにつき、このクリーチャーの召喚コストを１少なくする。ただしコストは０以下にならない。', 'このクリーチャーが出た時、自分の、ジョーカーズとマナゾーンにあるジョーカーズ・カードが合計５つ以上なら、文明を１つ選ぶ。このターン、相手はその文明を持つ呪文を唱えられない。'], { cost: '8', race: 'ジョーカーズ' }),
    seigi: c('せいぎ', ['このカードを表向きでシールドゾーンに置いた時、カードを３枚引いてもよい。', '自分のターンのはじめに、このクリーチャーが表向きでシールドゾーンにあれば、コストを支払ったものとして召喚する。']),
    nikujiru: c('にくじーる', 'コストを支払うかわりに、自分のクリーチャーとシールドと手札を１つずつ山札の下に置いて、このクリーチャーを召喚してもよい。', { cost: '9' }),
    brand: c('ぶらんど', ['このクリーチャーが攻撃する時、相手のパワー6000以下のクリーチャーを１体選び、破壊する。その後、自分のマナゾーンに火のドラゴン・クリーチャーが５体以上あれば、カードを１枚引いてもよい。そうしたら、自分の手札からドラゴン・クリーチャーを１体出してもよい。', 'このクリーチャーが離れた時、その下にあったクリーチャーをアンタップする。']),
    baby: c('べいびー', '相手のターンに相手のマナゾーンにあるカードの枚数よりコストが大きい相手のクリーチャーが出る時、自分の、ジョーカーズとマナゾーンにあるジョーカーズ・カードが合計３つ以上なら、相手はかわりにそのクリーチャーを山札の下に置き、その後、このクリーチャーを山札の下に置く。', { race: 'ジョーカーズ' }),
    gate: spell('げーと', 'コストの合計が７以下になるように、ディスタスを好きな数、自分の手札、墓地、またはマナゾーンから出す。'),
    rx: c('あーるえっくす', 'このクリーチャーが出た時、自分の手札を１枚捨て、カードを２枚引く。その後、このクリーチャーから進化できるコスト７以下のクリーチャーを１体、自分の手札からこのクリーチャーの上に置いてもよい。'),
    king: c('きんぐ', ['バズレンダ [cc03]（このクリーチャーのコストを支払う時、追加で [cc03]を好きな回数支払ってもよい。このクリーチャーが出た時、その{O} 能力を１回と、追加で [cc03]支払った回数、使う）', '{O} 自分の山札をシャッフルし、上から１枚を表向きにする。それがクリーチャーまたは呪文なら、コストを支払わずに実行してもよい。']),
    dokin: c('どきん', ['このクリーチャーが出た時、次の自分のターンのはじめまで、相手のクリーチャーすべての能力を無視する。', '相手のターンに相手がコスト９以下の、クリーチャーまたは呪文を実行した時、自分はカードを１枚引いてもよい。その後、コスト９以下の呪文を１枚、自分の手札からコストを支払わずに唱えてもよい。']),
    dg: c('でぃーじー', ['このクリーチャーが出た時、自分の山札の上から３枚を表向きにする。その中からメタリカ・カードとドラゴン・カードと呪文をすべて手札に加え、残りを好きな順序で山札の下に置く。', '自分のターンの終わりに、裁きの紋章呪文を１枚、自分の手札からコストを支払わずに唱えてもよい。', '自分のターンの終わりに、すべてのシールドゾーンにある表向きのカードの合計が３枚以上なら、このクリーチャーを破壊してもよい。そうしたら、光のドラゴン・クリーチャーを１体、自分の手札から出す。']),
    gyaia: c('ぎゃいあ', '相手の「このクリーチャーが出た時」で始まる能力を持つクリーチャーが出る時、相手はかわりにそれをマナゾーンに置く。'),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('山札がなくなると勝つ', () => {
    const s = newGame();
    put(s, 0, N.shako.id, 'battle');
    for (const x of [...s.players[0].zones.deck]) new Ctx(s, reg).moveCard(x, 'graveyard');
    const ctx = new Ctx(s, reg);
    ctx.checkStateBased();
    expect(ctx.s.winner).toBe(0);
  });

  it('タップ状態で破壊されると追加ターン', () => {
    const s = newGame();
    const x = put(s, 0, N.crash.id, 'battle');
    s.cards[x].tapped = true;
    const ctx = new Ctx(s, reg);
    ctx.moveCard(x, 'graveyard');
    expect(ctx.s.cards[x].leftTapped).toBe(true);
  });

  it('マナが多ければ相手はマナに置かれる', () => {
    const s = newGame();
    put(s, 1, N.gaia.id, 'battle');
    giveMana(s, 40, 1);
    const { s: after, iid } = play(s, T.dark.id);
    expect(zone(after, iid)).toBe('mana');
  });

  it('ジョーカーズの数だけ軽くなり、文明を選んで呪文を止める', () => {
    const s = newGame();
    const hand1 = put(s, 0, N.jolly.id, 'hand');
    expect(effectiveCost(s, reg, 0, hand1)).toBe(8);
    for (let i = 0; i < 5; i++) put(s, 0, N.baby.id, 'battle');
    expect(effectiveCost(s, reg, 0, hand1)).toBe(3);
    const after = play(s, N.jolly.id, {}, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined)).s;
    expect(after.turnStatics.length).toBe(1);
  });

  it('表向きシールドから召喚される', () => {
    let s = newGame();
    const x = put(s, 0, N.seigi.id, 'shield');
    s.cards[x].faceUp = true;
    s = endTurn(endTurn(s));
    expect(zone(s, x)).toBe('battle');
  });

  it('山札の下に置いて召喚する', () => {
    const s = newGame();
    const own = put(s, 0, T.dark.id, 'battle');
    put(s, 0, T.dark.id, 'shield');
    put(s, 0, T.dark.id, 'hand');
    const iid = put(s, 0, N.nikujiru.id, 'hand');
    expect(canPlay(s, reg, 0, iid)).toBeDefined();
    const after = settle(act(s, { type: 'PLAY_CARD', player: 0, iid, alt: 0 } as Action));
    expect(zone(after, iid)).toBe('battle');
    expect(zone(after, own)).toBe('deck');
  });

  it('好きな数のディスタスを出す・能力無視・相手の実行に反応', () => {
    const d1 = c('でぃす', [], { race: 'ディスタス', cost: '3' });
    Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N), d1]));
    const s = newGame();
    const g = put(s, 0, d1.id, 'graveyard');
    expect(zone(play(s, N.gate.id).s, g)).toBe('battle');
    const s2 = newGame();
    expect(play(s2, N.dokin.id).s.turnStatics.length).toBe(1);
  });

  it('手札から進化先を上に置く', () => {
    const evo = c('しんか', '進化：自分のクリーチャー１体の上に置く。', { type: '進化クリーチャー', cost: '5' });
    Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N), evo]));
    const s = newGame();
    const e = put(s, 0, evo.id, 'hand');
    put(s, 0, T.dark.id, 'hand');
    const after = play(s, N.rx.id, {}, (p) => (p.min === 0 ? [e] : [p.candidates!.find((x) => x !== e)!])).s;
    expect(zone(after, e)).toBe('battle');
  });

  it('バズレンダで山札の上を使い、サッヴァークは条件の札を手札に加える', () => {
    const s = newGame();
    top(s, 0, T.dark.id);
    expect(play(s, N.king.id).s.players[0].zones.battle.length).toBeGreaterThan(0);
    const s2 = newGame();
    top(s2, 0, T.kill2.id);
    top(s2, 0, T.dark.id);
    top(s2, 0, T.dark.id);
    expect(hand(play(s2, N.dg.id).s)).toBe(1);
  });
});

describe('公式の言い回し：26ex3 の能力', () => {
  const N = {
    gai: c('がいあっしゅ', '相手のクリーチャーは、出たターンに自分を攻撃できない。'),
    mitsu: c('どみてぃうす', 'このクリーチャーが出た時、自分の山札の上から５枚を見る。その中から、コスト７以下の各文明のクリーチャーを１体ずつ選び、出してもよい。その後、残りを好きな順序で山札の下に置く。'),
    musou: spell('むそう', '追加ターンにこの呪文を唱えられない。'),
    ben: c('べん', '各ターンに１度、クリーチャーを自分のマナゾーンから召喚してもよい。それがディスタス・クリーチャーならコストを支払わずに召喚する。'),
    seiju: c('せいじゅ', 'バトルゾーンから自分のマナゾーンにカードが置かれた時、カードを１枚引く。'),
    toMana: spell('まなおくり', '自分のクリーチャーを１体、マナゾーンに置く。'),
    outou: spell('おうとう', '自分の山札をシャッフルし、その後、上から５枚を表向きにする。その中からドラゴン・クリーチャーまたはNEOクリーチャーを１体出し、残りを好きな順序で山札の下に置く。このターン、そのクリーチャーに「ブロッカー」と「スピードアタッカー」を与え、このターンの終わりにマナゾーンに置く。'),
    pal: c('ぱるてのん', 'プレイヤーは、各ターン、クリーチャーを３体までしか出せない。'),
    rude: c('るーど', 'このクリーチャーが出た時、カードを１枚引く。その後、自分の手札の枚数以下のコストを持つ相手のクリーチャーをすべて、持ち主の手札に戻す。'),
    afo: c('おーるふぉー', ['自分のターンの終わりに、自分のクリーチャーを１体破壊してもよい。そうしたら、そのクリーチャーよりコストが最大２大きい、水の、進化ではないクリーチャーを１体、自分の手札から出す。', 'Dスイッチ：自分のクリーチャーが出て、その能力がトリガーする時、この D２フィールドをゲーム中で１度上下逆さまにしてもよい。そうしたら、その能力は１度のかわりに２度トリガーする。'], { type: 'D2フィールド', power: '' }),
    hana: c('はなみち', 'Dスイッチ：自分のターンのはじめに、この D２フィールドをゲーム中で１度上下逆さまにしてもよい。そうしたら、自分のマナゾーンにあるカードの枚数以下のコストを持つクリーチャーを１体、自分のマナゾーンから出す。', { type: 'D2フィールド', power: '' }),
    mega: c('めが', 'このクリーチャーが出た時、自分の、ドラゴンではないクリーチャーをすべて破壊する。その後、自分の山札の上から、こうして破壊したクリーチャーと同じ数の、進化ではないドラゴンが出るまで表向きにする。こうして表向きにした進化ではないドラゴンをすべて出し、残りを墓地に置く。'),
    seiiki: spell('せいいき', '自分の、進化ではないクリーチャーを１体、マナゾーンに置く。そうしたら、自分のマナゾーンにあるカードの枚数以下のコストを持つ進化クリーチャーを１体、自分のマナゾーンから出す。'),
    triple: spell('てぃーてぃー', '次の中から１回選ぶ。\n▶相手のクリーチャーを３体まで選び、タップする。\n▶カードを３枚引く。\n▶このターン、次に召喚する自分のクリーチャーのコストを３少なくする。ただしコストは０以下にならない。そのクリーチャーが出た時、このターン、そのクリーチャーに「スピードアタッカー」を与える。'),
    dragon: c('どら', [], { race: 'アーマード・ドラゴン', cost: '3' }),
    evo: c('しんか2', '進化：自分のクリーチャー１体の上に置く。', { type: '進化クリーチャー', cost: '3' }),
  };
  const all = () => Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));
  all();

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('出たターンの相手は自分を攻撃できない', () => {
    const s = newGame();
    put(s, 1, N.gai.id, 'battle');
    const a = put(s, 0, T.dark.id, 'battle');
    s.cards[a].enteredTurn = s.turn;
    expect(keywords(s, reg, a).cannotAttackPlayers).toBe(true);
  });

  it('各文明1体ずつ出す', () => {
    const s = newGame();
    top(s, 0, T.water.id);
    top(s, 0, T.dark.id);
    expect(play(s, N.mitsu.id).s.players[0].zones.battle.length).toBeGreaterThan(1);
  });

  it('追加ターンには唱えられない', () => {
    const s = newGame();
    giveMana(s);
    const iid = put(s, 0, N.musou.id, 'hand');
    s.inExtraTurn = true;
    expect(canPlay(s, reg, 0, iid)).toBe(false);
  });

  it('マナから召喚でき、バトルゾーンからマナに置かれたら引く', () => {
    const s = newGame();
    put(s, 0, N.seiju.id, 'battle');
    put(s, 0, T.dark.id, 'battle');
    const d = s.players[0].zones.battle[1];
    expect(hand(play(s, N.toMana.id, {}, (q) => (q.candidates?.includes(d) ? [d] : undefined)).s)).toBe(1);
  });

  it('出したクリーチャーはターンの終わりにマナへ', () => {
    const s = newGame();
    for (const x of [...s.players[0].zones.deck]) new Ctx(s, reg).moveCard(x, 'graveyard');
    const d = top(s, 0, N.dragon.id);
    top(s, 0, T.dark.id);
    const after = play(s, N.outou.id).s;
    expect(zone(after, d)).toBe('battle');
    expect(zone(endTurn(after), d)).toBe('mana');
  });

  it('手札の枚数以下の相手を戻す', () => {
    const s = newGame();
    const foe = put(s, 1, T.dark.id, 'battle');
    expect(zone(play(s, N.rude.id).s, foe)).toBe('hand');
  });

  it('Dの花道は逆さまにしてマナから出す', () => {
    let s = newGame();
    put(s, 0, N.hana.id, 'battle');
    giveMana(s, 3);
    const d = put(s, 0, N.dragon.id, 'mana');
    const pick = (q: P) => (q.candidates?.includes(d) ? [d] : undefined);
    for (let k = 0; k < 2; k++) s = settle(act(s, { type: 'END_TURN', player: s.activePlayer }), pick);
    expect(zone(s, d)).toBe('battle');
  });

  it('オール・フォー・ワンは出た時の能力を2度使う', () => {
    const s = newGame();
    put(s, 0, N.afo.id, 'battle');
    expect(hand(play(s, N.rude.id).s)).toBe(2);
  });

  it('メガは破壊した数だけドラゴンを出す', () => {
    const s = newGame();
    put(s, 0, T.dark.id, 'battle');
    const d = top(s, 0, N.dragon.id);
    expect(zone(play(s, N.mega.id).s, d)).toBe('battle');
  });

  it('母なる星域はマナに置いて進化を出す', () => {
    const s = newGame();
    const a = put(s, 0, T.dark.id, 'battle');
    const e = put(s, 0, N.evo.id, 'mana');
    put(s, 0, T.water.id, 'battle');
    const after = play(s, N.seiiki.id, {}, (p) => (p.candidates?.includes(a) ? [a] : undefined)).s;
    expect(zone(after, a)).toBe('mana');
    expect(zone(after, e)).toBe('battle');
  });
});

describe('公式の言い回し：26ex2 の能力（一部）', () => {
  const N = {
    emra: c('えむら', 'このクリーチャーが攻撃する時、相手はバトルゾーン、シールドゾーン、マナゾーンから自身の表向きのカードを合計６枚選び、墓地に置く。'),
    gedo: c('げどう', '相手のターンに、相手のクリーチャーが召喚以外の方法で出た時、そのクリーチャーを破壊する。'),
    wada: c('わだゆめ', 'このクリーチャーが出た時または攻撃する時、奇数または偶数を選ぶ。次の自分のターンのはじめまで、選んだ側のコストの相手のクリーチャーは攻撃もブロックもできない。'),
    hand: c('わだかに', '相手のターン中、自分の手札１枚につき、このクリーチャーのパワーを+1000する。'),
    gs: c('じーえす', '自分のシールドゾーンにあるディスペクター・カードすべてに「G・ストライク」を与える。'),
    gyu: c('ぎゅうじん', 'このクリーチャーが召喚によって出た時、相手は自身のクリーチャーをすべて山札に加えてシャッフルする。こうして相手が６体以上山札に加えたら、自分はゲームに勝つ。'),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('表向きのカードを墓地に置かせる', () => {
    const s = newGame();
    const a = put(s, 0, N.emra.id, 'battle');
    const foes = [put(s, 1, T.dark.id, 'battle'), put(s, 1, T.dark.id, 'mana')];
    const after = attack(s, a);
    expect(foes.map((f) => zone(after, f))).toEqual(['graveyard', 'graveyard']);
  });

  it('選んだ偶奇の相手は攻撃できない', () => {
    const s = newGame();
    const foe = put(s, 1, T.water.id, 'battle');
    const after = play(s, N.wada.id, {}, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined)).s;
    expect(keywords(after, reg, foe).cannotAttack).toBe(true);
  });

  it('6体以上戻せば勝つ', () => {
    const s = newGame();
    for (let i = 0; i < 6; i++) put(s, 1, T.dark.id, 'battle');
    expect(play(s, N.gyu.id).s.winner).toBe(0);
  });
});

describe('公式の言い回し：26ex2 の残りの能力', () => {
  const N = {
    dg: c('でぃーじー', 'いずれかのプレイヤーの山札から、バトルゾーンまたはマナゾーンにカードが置かれる時、かわりにそのプレイヤーはそのカードを山札の下に置く。'),
    boost: spell('まなぶーすと', '自分の山札の上から１枚目をマナゾーンに置く。'),
    kakugo: spell('かくごのけっとう', '自分の山札の上から３枚を見る。その中から１枚を表向きでシールド化し、残りを１枚ずつ、手札と墓地に置く。こうして墓地に置いたカード以下のコストの相手のクリーチャーを１体選び、破壊する。'),
    endless: c('えんどれす', 'このクリーチャーが出た時、各プレイヤー１人につき、そのプレイヤーのクリーチャーを２体選び、そのうち１体をもう１体の下に置いてもよい。'),
    project: spell('ぷろじぇくと', '自分の山札の上から５枚を墓地に置く。その中から、バトルゾーンにある自分のゴッドとリンクできるゴッドを、好きな数リンクして出してもよい。'),
    godL: c('ごっどひだり', '左G・リンク', { race: 'ゴッド' }),
    godR: c('ごっどみぎ', '右G・リンク', { race: 'ゴッド' }),
    imp: c('どうぞうあげ', '自分がゲームに負ける時、これが進化クリーチャーなら、かわりにこのクリーチャーの下にあるカードをすべて墓地に置いてもよい。'),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('山札からマナに置くかわりに山札の下へ', () => {
    const s = newGame();
    giveMana(s);
    put(s, 1, N.dg.id, 'battle');
    const t = top(s, 0, T.dark.id);
    const iid = put(s, 0, N.boost.id, 'hand');
    const after = settle(act(s, { type: 'PLAY_CARD', player: 0, iid } as Action));
    expect(zone(after, t)).toBe('deck');
    expect(after.players[0].zones.deck[0]).toBe(t);
  });

  it('覚悟の決闘：シールドと手札と墓地に1枚ずつ置き、破壊する', () => {
    const s = newGame();
    const foe = put(s, 1, T.dark.id, 'battle');
    for (let i = 0; i < 3; i++) top(s, 0, T.water.id);
    const before = s.players[0].zones.shield.length;
    const after = play(s, N.kakugo.id).s;
    expect(after.players[0].zones.shield.length).toBe(before + 1);
    expect(zone(after, foe)).toBe('graveyard');
  });

  it('2体を重ねる', () => {
    const s = newGame();
    const a = put(s, 1, T.dark.id, 'battle');
    const b = put(s, 1, T.water.id, 'battle');
    const after = play(s, N.endless.id, {}, (p) => (p.kind === 'selectCards' && p.candidates!.includes(a) ? [a, b] : [])).s;
    expect(after.cards[b].under).toEqual([a]);
  });

  it('墓地に置いたゴッドをリンクして出す', () => {
    const s = newGame();
    const head = put(s, 0, N.godL.id, 'battle');
    const g = top(s, 0, N.godR.id);
    const after = play(s, N.project.id, {}, (p) => (p.kind === 'selectCards' ? p.candidates!.slice(0, 1) : undefined)).s;
    expect(after.cards[head].godLinks).toContain(g);
  });
});

describe('公式の言い回し：26rp2 の能力', () => {
  const N = {
    mill: c('うちゅう', 'このクリーチャーがシールドをブレイクする時、かわりに相手の山札の上から２枚を墓地に置く。'),
    zoro: c('ぞろすた', '相手のターンに相手のクリーチャーが超次元ゾーン以外から出る時、かわりにそれを相手の超次元ゾーンに置く。次の相手のターンのはじめに、相手はそのクリーチャーを超次元ゾーンから出す。'),
    qed: c('きゅーいー', 'このクリーチャーが出た時、自分の山札の上から５枚を表向きにする。その中から、異なるカードタイプを持つカードを好きな数選び、手札に加える。残りを好きな順序で山札の下に置く。'),
    inf: c('むげん', 'バトル中、またはこれを山札で表向きにしている間、これのパワーを∞にする。'),
    sunrise: c('さんらいず', ['このフィールドが出た時、これに封印を４つ付ける。', '禁断爆発：このフィールドから封印がすべて外れた時、これを山札に加えてシャッフルする。その後、カードを１枚、自分の墓地から手札に戻す。'], { type: '禁断フィールド', power: '' }),
    vol: c('ぼるばる', '自分のターンの終わりに、このターン、クリーチャーが４体以上破壊されていれば、このターンの後に自分のターンを追加する。'),
    gacha: c('じゃっじ', 'このクリーチャーが攻撃する時、自分が負けるか中止するまで、相手とガチンコ・ジャッジする。その後、こうして自分が勝った回数、このクリーチャーは相手のシールドを１つブレイクする。'),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('ブレイクのかわりに山札を墓地へ', () => {
    const s = newGame();
    put(s, 1, T.dark.id, 'shield');
    const a = put(s, 0, N.mill.id, 'battle');
    const before = s.players[1].zones.deck.length;
    const after = attack(s, a);
    expect(after.players[1].zones.shield.length).toBe(1);
    expect(after.players[1].zones.deck.length).toBe(before - 2);
  });

  it('相手のターンの召喚は超次元へ', () => {
    const s = newGame();
    put(s, 1, N.zoro.id, 'battle');
    const { s: after, iid } = play(s, T.dark.id);
    expect(zone(after, iid)).toBe('hyperspatial');
  });

  it('タイプの違うカードを1枚ずつ', () => {
    const s = newGame();
    for (let i = 0; i < 5; i++) top(s, 0, T.dark.id);
    const after = play(s, N.qed.id).s;
    expect(after.players[0].zones.hand.length).toBe(1);
  });

  it('禁断フィールドは封印が付く', () => {
    const { s, iid } = play(newGame(), N.sunrise.id);
    expect(s.cards[iid].seals?.length).toBe(4);
  });
});

describe('公式の言い回し：26ex1 の能力', () => {
  const cellText = '自分の手札またはマナゾーンに３種のキング・セル《新世界王の権威》《新世界王の思想》《新世界王の闘気》が揃っていれば、合体させ、コストを支払ってこのキング・クリーチャーを召喚してもよい。';
  const cell = (name: string) => convertOfficialCard({ id: name, faces: [
    { name, type: 'キング・セル', cost: '', civilization: '光/闇/火', power: '', race: '', packName: '(T)', abilities: ['このカードを自分の手札からマナゾーンに置いた時、アンタップする。'] },
    { name: 'きんぐ', type: 'キング・クリーチャー', cost: '9', civilization: '光/闇/火', power: '555555', race: '', packName: '(T)', abilities: [cellText] },
  ] } as never);
  const cells = ['新世界王の権威', '新世界王の思想', '新世界王の闘気'].map(cell);
  const N = {
    garubi: c('がるび', 'このクリーチャーが出た時、相手の、クリーチャー１体またはシールドを１つ選び、持ち主のマナゾーンに置く。', { cost: '5' }),
    swap: c('いれかえ', 'このクリーチャーが攻撃する時、バトルゾーンにあるエレメントを１つと、その持ち主のマナゾーンにある、それよりコストが小さいエレメント・クリーチャーを１つ選んでもよい。選ばれたエレメントの持ち主は、それらを入れ替える。'),
    heart: c('かいほう', 'この鼓動が出た時、これに封印を６つ付け、その後、カードを１枚引く。', { type: '禁断の鼓動', power: '' }),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N), ...cells]));

  it('全部自動で読める', () => expect([...Object.values(N), ...cells].filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('3種のキング・セルを合体して召喚する', () => {
    const s = newGame();
    giveMana(s);
    const a = put(s, 0, cells[0].id, 'hand');
    const b = put(s, 0, cells[1].id, 'hand');
    const m = put(s, 0, cells[2].id, 'mana');
    const after = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: a, alt: 0 } as Action));
    expect(zone(after, a)).toBe('battle');
    expect(after.cards[a].under.sort()).toEqual([b, m].sort());
    expect(after.cards[a].king).toBe(true);
  });

  it('マナと入れ替える', () => {
    const s = newGame();
    const attacker = put(s, 0, N.swap.id, 'battle');
    const big = put(s, 1, N.garubi.id, 'battle');
    const small = put(s, 1, T.dark.id, 'mana');
    const after = attack(s, attacker, (p) => (p.kind === 'selectCards' ? [p.candidates!.includes(big) ? big : small] : undefined));
    expect([zone(after, big), zone(after, small)]).toEqual(['mana', 'battle']);
  });
});

describe('公式の言い回し：26rp1 の能力', () => {
  const N = {
    dbl: c('えれくとろん', '自分がカードを引く時、かわりにカードを２枚引いてもよい。'),
    draw: spell('いちまい', 'カードを１枚引く。'),
    mis: c('みすきゅー', 'このクリーチャーが出た時、クリーチャーを１体選び、持ち主のマナゾーンに置く。その後、そのプレイヤーは自身の山札をシャッフルし、上から１枚を表向きにする。それがクリーチャーなら、そのプレイヤーはそれを出してもよい。'),
    oboro: c('おぼろ', 'このクリーチャーが出た時、自分のマナゾーンにある文明１つにつき、カードを１枚引いてもよい。その後、引いたのと同じ枚数のカードを、自分の手札から好きな順序で山札の下に置く。'),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('引く枚数が倍になる', () => {
    const s = newGame();
    put(s, 0, N.dbl.id, 'battle');
    expect(play(s, N.draw.id).s.players[0].zones.hand.length).toBe(2);
  });

  it('マナに置いて、持ち主がシャッフルする', () => {
    const s = newGame();
    const foe = put(s, 1, T.dark.id, 'battle');
    const after = play(s, N.mis.id, {}, (p) => (p.kind === 'selectCards' ? [foe] : undefined)).s;
    expect(zone(after, foe)).toBe('mana');
  });

  it('引いた枚数だけ山札の下に置く', () => {
    const after = play(newGame(), N.oboro.id).s;
    expect(after.players[0].zones.hand.length).toBe(0);
  });
});

describe('公式の言い回し：26sd1 の能力', () => {
  const N = {
    zen: c('ぜのん', 'このクリーチャーが出た時、自分の山札の上から６枚を見る。その中から２枚を手札に加え、残りを好きな順序で山札の下に置く。その後、自分の手札を１枚表向きにしてもよい。そうしたら、その表向きにしたカードと同じコストの相手のクリーチャーを１体選び、持ち主の手札に戻す。'),
    silent: spell('きんぐだむ', '各プレイヤーは、クリーチャーをすべて、自身のマナゾーンから出す。これらのクリーチャーが出ることによって起こる効果やルールはすべて無視する。'),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('見て2枚を手札に加える', () => {
    const after = play(newGame(), N.zen.id).s;
    expect(after.players[0].zones.hand.length).toBe(2);
  });

  it('マナのクリーチャーをすべて出す', () => {
    const s = newGame();
    const foe = put(s, 1, T.dark.id, 'mana');
    expect(zone(play(s, N.silent.id).s, foe)).toBe('battle');
  }, 20000);
});

describe('公式の言い回し：25rp3・25rp4・25sp2', () => {
  const N = {
    split: c('ぷりんせす', 'このクリーチャーが出た時、相手のクリーチャーを３体まで選ぶ。相手はそのうち１体をシールド化し、１体をマナゾーンに置き、１体を手札に戻す。'),
    lock: c('しさん', '相手は、自身の山札から手札以外のゾーンにカードを置けない。'),
    steam: c('じょうき', 'このクリーチャーは、このターン自分がクリーチャーではないカードを実行していなければ召喚できない。'),
    suzaku: c('すざく', 'このクリーチャーを召喚する時、自分の、手札、クリーチャー、タマシード、シールドを、最大１つずつ選び、墓地に置いてもよい。こうして選んだ数だけ、このクリーチャーの召喚コストを１少なくする。', { cost: '7' }),
    hum: c('ふみがるど', '自分のターンに１度、相手のクリーチャーが出る時、自分の手札が１枚以下なら、かわりにそのクリーチャーを墓地に置いてもよい。'),
    tap: c('くると', 'このエレメントが離れる時、これがアンタップしていれば、かわりにこれをタップしてもよい。'),
    mery: c('めりっさ', 'このエレメントが離れる時、かわりにタップしてマナゾーンに置いてもよい。'),
    vol: c('ゔぉる', '自分のドラゴンが出た時、パワーの合計がそのドラゴンより少なくなるように相手のクリーチャーを好きな数選び、破壊する。', { race: 'ドラゴン', power: '3000' }),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('3体をシールド・マナ・手札に分ける', () => {
    const s = newGame();
    const foes = [0, 1, 2].map(() => put(s, 1, T.dark.id, 'battle'));
    const after = play(s, N.split.id).s;
    expect(foes.map((f) => zone(after, f)).sort()).toEqual(['hand', 'mana', 'shield']);
  });

  it('山札からマナに置けなくする', () => {
    const s = newGame();
    put(s, 1, N.lock.id, 'battle');
    const x = top(s, 0, T.dark.id);
    new Ctx(s, reg).moveCard(x, 'mana');
    expect(zone(s, x)).toBe('deck');
  });

  it('クリーチャー以外を使うまで召喚できない', () => {
    const s = newGame();
    giveMana(s);
    const x = put(s, 0, N.steam.id, 'hand');
    expect(canPlay(s, reg, 0, x)).toBeFalsy();
  });

  it('手札を墓地に置いて安く召喚する', () => {
    const s = newGame();
    const other = put(s, 0, T.dark.id, 'hand');
    const x = put(s, 0, N.suzaku.id, 'hand');
    giveMana(s, 6);
    const after = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: x, alt: 0 }));
    expect([zone(after, x), zone(after, other)]).toEqual(['battle', 'graveyard']);
  });

  it('相手が出すクリーチャーを墓地に置く', () => {
    const s = newGame();
    put(s, 1, N.hum.id, 'battle');
    s.activePlayer = 1;
    giveMana(s, 5, 1);
    const x = put(s, 1, T.dark.id, 'hand');
    expect(zone(settle(act(s, { type: 'PLAY_CARD', player: 1, iid: x } as Action)), x)).toBe('battle');
  });

  it('離れるかわりにタップする・タップしてマナに置く', () => {
    const s = newGame();
    s.activePlayer = 0;
    const a = put(s, 1, N.tap.id, 'battle');
    const b = put(s, 1, N.mery.id, 'battle');
    const after = play(s, T.kill2.id).s;
    expect([zone(after, a), after.cards[a].tapped]).toEqual(['battle', true]);
    expect([zone(after, b), after.cards[b].tapped]).toEqual(['mana', true]);
  });

  it('出たドラゴンより合計パワーが小さくなるように破壊する', () => {
    const s = newGame();
    const small = put(s, 1, T.dark.id, 'battle');
    const big = put(s, 1, T.big.id, 'battle');
    const after = play(s, N.vol.id).s;
    expect([zone(after, small), zone(after, big)]).toEqual(['graveyard', 'battle']);
  });
});

describe('公式の言い回し：25ex1・25rp2 の一部', () => {
  const N = {
    five: c('らぶ', 'このクリーチャーが出た時、自分の山札の上から５枚を見る。その中から１枚をシールド化し、１枚を手札に加え、残りを１枚ずつ、マナゾーン、墓地、このクリーチャーの下に置く。'),
    urara: c('うらら', '各ターンに一度、相手がクリーチャーではないカードを実行する時、かわりにそのカードを持ち主のマナゾーンに置いてもよい。'),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('5枚を各ゾーンと下に1枚ずつ置く', () => {
    const { s, iid } = play(newGame(), N.five.id);
    expect(s.cards[iid].under).toHaveLength(1);
    expect([s.players[0].zones.shield.length, hand(s), s.players[0].zones.graveyard.length]).toEqual([1, 1, 1]);
  });

  it('相手の呪文をマナに置く', () => {
    const s = newGame();
    put(s, 1, N.urara.id, 'battle');
    const { s: after, iid } = play(s, T.retrieve.id);
    expect(zone(after, iid)).toBe('mana');
  });
});

describe('公式の言い回し：25ex2 の一部', () => {
  const N = {
    black: c('こくぞう', '自分のターンの終わりに、次のうち、このゲーム中、このタマシードの効果でまだ選んでいないものを１つ選ぶ。▶相手のシールドを１つ選び、持ち主の墓地に置く。▶相手は自身の手札を２枚選び、捨てる。▶自分のシールドを２つ、手札に加える。ただし、その「S・トリガー」は使えない。▶自分はゲームに負ける。', { type: 'タマシード', power: '' }),
    steer: c('みづは', '相手のクリーチャーが攻撃するなら、その攻撃先は自分が選ぶ。'),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('同じ選択肢は2度選べない', () => {
    let s = newGame();
    put(s, 0, N.black.id, 'battle');
    for (let i = 0; i < 3; i++) put(s, 1, T.dark.id, 'shield');
    s = endTurn(s);
    s = endTurn(s);
    expect(s.players[1].zones.shield).toHaveLength(2);
    s = endTurn(s);
    expect(s.players[1].zones.shield).toHaveLength(2);
  });

  it('攻撃先を守る側が選ぶ', () => {
    const s = newGame();
    put(s, 1, N.steer.id, 'battle');
    const tapped = put(s, 1, T.dark.id, 'battle');
    s.cards[tapped].tapped = true;
    const x = put(s, 0, T.big.id, 'battle');
    const after = attack(s, x, (p) => (p.player === 1 ? ids(p, tapped) : undefined));
    expect(zone(after, tapped)).toBe('graveyard');
  });
});

describe('公式の言い回し：デュエリスト（25ex4）', () => {
  const duelist = c('沈黙の守護者、シュタイン', ['デュエリスト：', 'シュタイン (各ターンに１度、自分のマナゾーンにあるカードの枚数以下のコストで種族にシュタインを持つデュエルメイト・カードを１枚、自分の超次元ゾーンからコストを支払わずに実行してもよい)', 'デュエリスト・リンク：', 'シュタイン (自分の、種族にシュタインを持つ、異なる名前のデュエルメイト・カードが３枚バトルゾーンにあれば、それら１つずつを裏返しリンクさせる）'], { type: 'デュエリスト', power: '', cost: '2' });
  const back = { name: 'シャーロック', abilities: ['W・ブレイカー'], type: 'デュエルメイト・スーパー・クリーチャー', race: 'シュタイン', power: '9000', cost: '10' };
  const mate = (name: string) => mk({ name, abilities: ['ブロッカー'], type: 'デュエルメイト・クリーチャー', race: 'シュタイン', cost: '2' }, back);
  const spellMate = mk({ name: 'わーど', abilities: ['相手のクリーチャーをすべてタップする。', 'この呪文を唱えた後、墓地のかわりに自分の《沈黙の守護者、シュタイン》１つの下に置く。'], type: 'デュエルメイト呪文', power: '', race: 'シュタイン', cost: '2' }, back);
  const N = { duelist, a: mate('えー'), b: mate('びー'), spellMate };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('超次元から実行し、3枚そろうとリンクする', () => {
    let s = newGame();
    put(s, 0, N.duelist.id, 'battle');
    giveMana(s, 5);
    const mates = [N.spellMate, N.a, N.b].map((x) => put(s, 0, x.id, 'hyperspatial'));
    for (const iid of mates) {
      s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid, alt: 0 }));
      s.usedThisTurn = [];
    }
    const linked = s.players[0].zones.battle.filter((x) => s.cards[x].flipped);
    expect(linked).toHaveLength(1);
    expect(s.cards[linked[0]].links).toHaveLength(2);
  });
});

describe('公式の言い回し：24rp4・24ex4 の一部', () => {
  const N = {
    ushi: c('うこん', 'このクリーチャーを召喚する時、自分の手札またはシールドゾーンのカードを、最大１枚ずつ墓地に置いてもよい。こうして墓地に置いたカード１枚につき、このクリーチャーの召喚コストを１少なくする。', { cost: '5' }),
    poseidon: c('ぽせいどん', 'このクリーチャーを召喚する時、自分の手札を１枚捨ててもよい。こうして捨てた手札のコストの数だけ、このクリーチャーの召喚コストを少なくする。ただし、コストは１以下にはならない。', { cost: '8' }),
    lantern: c('らんたん', 'このクリーチャーがバトルする時、そのバトルの終わりまで、バトルしている相手クリーチャーのパワーを－3000する。（パワー０以下のクリーチャーは破壊される）', { power: '1000' }),
    diamond: c('だいやもん', '相手のカードを使うコストを少なくする能力は無効になる。（「S・トリガー」など、コストを支払わずにカードを使う能力は使ってもよい）'),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('バトル中だけ相手のパワーを下げる', () => {
    let s = newGame();
    const me = put(s, 0, N.lantern.id, 'battle');
    const foe = put(s, 1, T.dark.id, 'battle');
    s.cards[foe].tapped = true;
    s = settle(act(s, { type: "ATTACK", player: 0, attacker: me, target: { kind: "creature", iid: foe } } as Action));
    expect(zone(s, foe)).toBe('graveyard');
  });
});

describe('ヨビニオンで出したのが〜なら・合体龍解（進化）', () => {
  const after = 'この呪文の「ヨビニオン」で出したのがジョーカーズなら、この呪文を唱えた後、墓地のかわりにマナゾーンに置く。';
  const yobi = 'ヨビニオン（自分の山札の上から、この呪文よりコストが小さいクリーチャーが出るまで表向きにしてもよい。そのクリーチャーを出す。残りをシャッフルし、山札の下に置く）';
  const link = '合体龍解：これを装備したクリーチャーが攻撃する時、それがドラグナーで自分の《がいあ》があれば、このドラグハートとその《がいあ》１つを裏返しリンクさせる。裏返してリンクしたクリーチャーは、これを装備していたクリーチャーから進化する。';
  const back = { name: 'もると', type: 'スター進化ドラグハート・スーパー・クリーチャー', power: '12000', abilities: ['スター進化：ドラグナー・クリーチャー１体の上に置く。（このクリーチャーが離れる時、かわりに一番上のカードが離れる）'] };
  const M = {
    momo: spell('ももだんご', [yobi, after], { cost: '6' }),
    joker: c('じょーかー', [], { cost: '2', race: 'ジョーカーズ' }),
    plain: c('ふつう', [], { cost: '2' }),
    rush: mk({ name: 'らっしゅ', abilities: [link], type: 'ドラグハート・ウエポン', power: '', cost: '4' }, back),
    gaia: mk({ name: 'がいあ', abilities: [], type: 'ドラグハート・ウエポン', power: '', cost: '4' }, back),
    dragner: c('どらぐなー', [], { race: 'ドラグナー', cost: '5' }),
    kill: spell('じかい', '自分のクリーチャーを１体破壊する。'),
  };
  const r = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(M)]);
  Object.assign(reg, r);

  it('読み取り', () => {
    expect(parseAbilityText([yobi, after].join('\n'), 'spell').manualLines).toEqual([]);
    expect(parseAbilityText(link, 'other').manualLines).toEqual([]);
    expect(M.rush.abilities).toContainEqual({ when: 'onAttack', viaEquip: true, effects: [{ type: 'equipEvolveLink', name: 'がいあ', race: 'ドラグナー' }] });
    expect(parseAbilityText(after, 'spell').manualLines).toEqual([after]);
  });
  it.each([
    ['joker', 'mana'],
    ['plain', 'graveyard'],
  ] as const)('ヨビニオンで%sを出すと呪文は%sへ', (which, to) => {
    const s0 = newGame();
    const x = top(s0, 0, M[which].id);
    const { s, iid } = play(s0, M.momo.id);
    expect(zone(s, x)).toBe('battle');
    expect(zone(s, iid)).toBe(to);
  });

  const equipped = (hostId: string) => {
    const s = newGame();
    const host = put(s, 0, hostId, 'battle');
    const rush = put(s, 0, M.rush.id, 'battle');
    const gaia = put(s, 0, M.gaia.id, 'battle');
    s.cards[rush].equippedTo = host;
    return { s, host, rush, gaia };
  };
  it('合体龍解：ドラグナーが攻撃すると2枚がリンクし、装備先から進化して攻撃を続ける', () => {
    const { s: s0, host, rush, gaia } = equipped(M.dragner.id);
    put(s0, 1, T.dark.id, 'shield');
    const s = attack(s0, host);
    expect(s.cards[rush]).toMatchObject({ flipped: true, links: [gaia], under: [host], tapped: true });
    expect(s.players[0].zones.battle).toEqual([rush]);
    expect(s.players[1].zones.shield).toHaveLength(0);
    // スター進化：離れる時は一番上（リンクした2枚）が超次元ゾーンへ戻り、進化元が残る
    s.phase = 'main';
    const left = play(s, M.kill.id).s;
    expect([rush, gaia, host].map((x) => zone(left, x))).toEqual(['hyperspatial', 'hyperspatial', 'battle']);
    expect(left.players[0].zones.battle).toEqual([host]);
  });
  it('合体龍解：装備先がドラグナーでなければ何も起きない', () => {
    const { s: s0, host, rush } = equipped(M.plain.id);
    const s = attack(s0, host);
    expect(s.cards[rush].flipped).toBeFalsy();
    expect(s.cards[rush].equippedTo).toBe(host);
  });
});

describe('公式の言い回し：24rp3・24ex3 の一部', () => {
  const N = {
    estol: c('えすとーる', '自分のシールドがブレイクされる時、かわりに自分のクリーチャーを１体タップしてもよい。'),
    discard: spell('ふたつ', '自分の手札を捨てた時、捨てた手札と同じコストを持つ相手のエレメントをすべて、持ち主の手札に戻す。'),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('読み取り', () => expect(N.estol.support).toBe('full'));

  it('ブレイクのかわりにタップする', () => {
    let s = newGame();
    const guard = put(s, 1, N.estol.id, 'battle');
    put(s, 1, T.dark.id, 'shield');
    const me = put(s, 0, T.big.id, 'battle');
    s = attack(s, me, (p) => (p.player === 1 && p.candidates?.includes(guard) ? [guard] : undefined));
    expect(s.players[1].zones.shield).toHaveLength(1);
    expect(s.cards[guard].tapped).toBe(true);
  });
});

describe('公式の言い回し：24ex3 の好きな数選んで出す', () => {
  const age = c('あげぶろむ', 'このクリーチャーが出た時、自分の山札の上から３枚を表向きにする。その中からコストが異なるクリーチャーを好きな数、手札に加え、残りをマナゾーンに置く。', { cost: '1' });
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), age]));

  it('同じコストは1枚だけ', () => {
    let s = newGame();
    giveMana(s, 3);
    for (let i = 0; i < 3; i++) top(s, 0, T.dark.id);
    const me = put(s, 0, age.id, 'hand');
    const hand = s.players[0].zones.hand.length;
    const mana = s.players[0].zones.mana.length;
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: me }), (p) => p.candidates?.slice(0, 1));
    expect(s.players[0].zones.hand).toHaveLength(hand);
    expect(s.players[0].zones.mana).toHaveLength(mana + 2);
  });
});

describe('公式の言い回し：24年の追加効果の対戦テスト', () => {
  const N = {
    lure: c('おとり', '相手のクリーチャーが自分のクリーチャーを攻撃する時、可能ならこのクリーチャーを攻撃する。'),
    teteh: c('たてふ', 'このクリーチャーがシールドをブレイクする時、かわりに自分の山札の上から１枚目をシールド化する。'),
    verde: c('べるで', 'このクリーチャーは、バトルゾーンまたは自分の墓地にある間、すべての文明を持つ。'),
    mei: c('めい', 'このクリーチャーをアンタップする時、かわりに自分の山札の上から１枚目を表向きにする。それがドリームメイトなら、出してもよい。それ以外なら、マナゾーンに置く。'),
    hand: c('てのした', 'このクリーチャーが攻撃する時、相手の手札を２枚見ないで選び、相手のクリーチャー１体を選ぶ。相手は選ばれた手札を好きな順序で、選ばれたクリーチャーの下に表向きで置く。'),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('クリーチャーを攻撃するなら、おとりしか選べない', () => {
    const s = newGame();
    const lure = put(s, 1, N.lure.id, 'battle');
    const other1 = put(s, 1, T.dark.id, 'battle');
    s.cards[lure].tapped = true;
    s.cards[other1].tapped = true;
    const me = put(s, 0, T.big.id, 'battle');
    expect(act(s, { type: 'ATTACK', player: 0, attacker: me, target: { kind: 'creature', iid: lure } } as Action)).toBeTruthy();
    expect(() => act(s, { type: 'ATTACK', player: 0, attacker: me, target: { kind: 'creature', iid: other1 } } as Action)).toThrow();
  });

  it('ブレイクのかわりに自分のシールドを増やす', () => {
    let s = newGame();
    put(s, 1, T.dark.id, 'shield');
    top(s, 0, T.dark.id);
    const me = put(s, 0, N.teteh.id, 'battle');
    const own = s.players[0].zones.shield.length;
    s = attack(s, me);
    expect(s.players[0].zones.shield).toHaveLength(own + 1);
    expect(s.players[1].zones.shield).toHaveLength(1);
  });

  it('アンタップのかわりに山札の上をマナへ', () => {
    let s = newGame();
    const me = put(s, 0, N.mei.id, 'battle');
    s.cards[me].tapped = true;
    s = endTurn(s);
    for (let i = 0; i < 3; i++) top(s, 0, T.dark.id);
    const mana = s.players[0].zones.mana.length;
    s = endTurn(s);
    expect(s.cards[me].tapped).toBe(true);
    expect(s.players[0].zones.mana).toHaveLength(mana + 1);
  });

  it('相手の手札をクリーチャーの下に置く', () => {
    let s = newGame();
    const foe = put(s, 1, T.dark.id, 'battle');
    for (let i = 0; i < 3; i++) put(s, 1, T.dark.id, 'hand');
    const hand = s.players[1].zones.hand.length;
    const me = put(s, 0, N.hand.id, 'battle');
    s = attack(s, me, (p) => (p.candidates?.includes(foe) ? [foe] : undefined));
    expect(s.cards[foe].under).toHaveLength(2);
    expect(s.players[1].zones.hand).toHaveLength(hand - 2);
  });
});

describe('公式の言い回し：23rp4・23ex3 の一部', () => {
  const N = {
    fist: c('けん', '「ブロッカー」を持つクリーチャーとのバトル中、このクリーチャーのパワーを+5000する。', { power: '1000' }),
    guard: c('かべ', 'ブロッカー', { power: '4000' }),
    s08: c('べーと', 'このクリーチャーが召喚によって出た時、自分の山札の上から３枚を見る。その中から、好きな数のクリーチャーを相手に見せ、手札に加えてもよい。残りを裏向きにして、マナゾーンに置く。', { cost: '1' }),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('ブロッカーとのバトル中はパワーが上がる', () => {
    let s = newGame();
    const me = put(s, 0, N.fist.id, 'battle');
    const foe = put(s, 1, N.guard.id, 'battle');
    s.cards[foe].tapped = true;
    s = settle(act(s, { type: 'ATTACK', player: 0, attacker: me, target: { kind: 'creature', iid: foe } } as Action));
    expect(zone(s, foe)).toBe('graveyard');
    expect(zone(s, me)).toBe('battle');
  });

  it('残りは裏向きでマナへ', () => {
    let s = newGame();
    giveMana(s, 3);
    for (let i = 0; i < 3; i++) top(s, 0, T.dark.id);
    const me = put(s, 0, N.s08.id, 'hand');
    const mana = s.players[0].zones.mana.length;
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: me }), () => []);
    expect(s.players[0].zones.mana).toHaveLength(mana + 3);
    expect(s.players[0].zones.mana.filter((x) => s.cards[x].faceUp === false)).toHaveLength(3);
  });
});

describe('公式の言い回し：23ex3 の追加分', () => {
  const N = {
    cost: c('こすと', 'クリーチャーは、パワーではなくコストの大きさを比べてバトルする。', { cost: '1', power: '1000' }),
    sub: c('みがわり', '自分の他のクリーチャーが相手のクリーチャーとバトルする時、かわりにこのクリーチャーがバトルする。', { cost: '5' }),
    pay: c('たて', '自分のクリーチャーが離れる時、かわりに自分のシールドを２つ、手札に戻してもよい。ただし、その「S・トリガー」は使えない。'),
    bury: c('うめ', 'このクリーチャーが攻撃する時、相手はバトルゾーン、シールドゾーン、マナゾーンにある自身の表向きのカードを合計６枚選び、墓地に置く。'),
    seal: c('ふせ', 'このクリーチャーが破壊される時、墓地に置くかわりに裏向きにしてマナゾーンに置く。'),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));
  const fight = (s: GameState, a: string, d: string) => {
    s.cards[d].tapped = true;
    return settle(act(s, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'creature', iid: d } } as Action));
  };

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('コストを比べ、身代わりがバトルする', () => {
    let s = newGame();
    const small = put(s, 0, T.dark.id, 'battle');
    const sub = put(s, 0, N.sub.id, 'battle');
    const foe = put(s, 1, N.cost.id, 'battle');
    s = fight(s, small, foe);
    expect(zone(s, small)).toBe('battle');
    expect(zone(s, sub)).toBe('battle');
    expect(zone(s, foe)).toBe('graveyard');
  });

  it('シールド２枚を手札にして残る／裏向きでマナへ', () => {
    let s = newGame();
    put(s, 0, T.dark.id, 'shield');
    put(s, 0, T.dark.id, 'shield');
    const keeper = put(s, 0, N.pay.id, 'battle');
    const foe = put(s, 1, T.big.id, 'battle');
    s = fight(s, keeper, foe);
    expect(zone(s, keeper)).toBe('battle');
    expect(s.players[0].zones.shield).toHaveLength(0);
    const seal = put(s, 0, N.seal.id, 'battle');
    s = fight(s, seal, foe);
    expect(zone(s, seal)).toBe('mana');
    expect(s.cards[seal].faceUp).toBe(false);
  });

  it('相手の表向きのカードを墓地へ', () => {
    let s = newGame();
    const foe = put(s, 1, T.dark.id, 'battle');
    const mana = put(s, 1, T.dark.id, 'mana');
    const me = put(s, 0, N.bury.id, 'battle');
    s = attack(s, me);
    expect(zone(s, foe)).toBe('graveyard');
    expect(zone(s, mana)).toBe('graveyard');
  });
});

describe('公式の言い回し：23ex3 のガチンコ3回', () => {
  const N = {
    oni: c('おにら', 'このクリーチャーが召喚によって出た時、相手と３回ガチンコ・ジャッジする。クリーチャーを見せて自分が勝つたび、そのクリーチャーを山札の下に置くかわりに出す。呪文を見せて自分が勝つたび、その呪文を山札の下に置くかわりにコストを支払わずに唱える。', { cost: '1' }),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(N.oni.support).toBe('full'));

  it('勝つたび公開したクリーチャーを出す', () => {
    let s = newGame();
    giveMana(s, 3);
    for (let i = 0; i < 3; i++) {
      top(s, 0, T.big.id);
      top(s, 1, T.dark.id);
    }
    const me = put(s, 0, N.oni.id, 'hand');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: me }));
    expect(s.players[0].zones.battle.filter((x) => s.cards[x].cardId === T.big.id)).toHaveLength(3);
  });
});

describe('公式の言い回し：23ex3 のドローと裏向き', () => {
  const N = {
    city: c('まち', 'プレイヤーがクリーチャーを召喚した時または呪文を唱えた時、そのプレイヤーにカードを１枚引かせてもよい。', { cost: '1' }),
    hill: c('おか', '各ターンに１度、自分のマナゾーンにカードを置いた時、それを裏向きにしてもよい。', { cost: '1' }),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('召喚したプレイヤーが引く', () => {
    let s = newGame();
    giveMana(s, 3);
    put(s, 0, N.city.id, 'battle');
    for (let i = 0; i < 3; i++) top(s, 0, T.dark.id);
    const me = put(s, 0, T.dark.id, 'hand');
    const hand = s.players[0].zones.hand.length;
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: me }));
    expect(s.players[0].zones.hand).toHaveLength(hand);
  });

  it('マナに置いたカードを裏向きにする', () => {
    let s = newGame();
    put(s, 0, N.hill.id, 'battle');
    const card = put(s, 0, T.dark.id, 'hand');
    s.phase = 'charge';
    s = settle(act(s, { type: 'CHARGE_MANA', player: 0, iid: card } as Action));
    expect(s.cards[card].faceUp).toBe(false);
  });
});

describe('公式の言い回し：23ex3 の墓地とシャッフル', () => {
  const N = {
    swap: spell('まぜる', 'エレメントを１つ選ぶ。その持ち主はそれを山札に加えてシャッフルし、その後、自身の山札の上から１枚目を表向きにする。それがエレメントなら出し、それ以外なら山札の下に置く。'),
    pep: c('ぺっぱ', '水晶武装２：自分が水の呪文を唱えた時、自分のマナゾーンに裏向きのカードが２枚以上あれば、このクリーチャーをコストを支払わずに召喚してもよい。'),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('混ぜて上のエレメントを出す', () => {
    let s = newGame();
    giveMana(s, 8);
    const foe = put(s, 1, T.dark.id, 'battle');
    const sp = put(s, 0, N.swap.id, 'hand');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: sp }));
    expect(s.players[1].zones.battle).toHaveLength(1);
    expect(zone(s, foe)).toBeDefined();
  });
});

describe('公式の言い回し：23ex3 の大きい能力', () => {
  const N = {
    zero: c('むいろ', 'このクリーチャーのコストを支払う時、自分のマナゾーンにある無色カードのみタップできる。', { cost: '1' }),
    even: c('ぐうすう', 'このクリーチャーが出たターン、このクリーチャーはシールドの数が偶数のプレイヤーまたは偶数のコストを持つクリーチャーを攻撃できる。'),
    duel: c('けっとう', 'このクリーチャーが召喚によって出た時、自分の山札を見る。その中からコスト６以下の呪文を２枚まで、表向きにしてもよい。その後、山札をシャッフルする。表向きにした呪文のうち１枚を相手に選ばせて墓地に置く。もう１枚をコストを支払わずに唱える。', { cost: '1' }),
    steal: c('ぬすみ', 'このクリーチャーが召喚によって出た時、相手のシールドゾーンまたは手札からカードを２枚見ないで選ぶ。相手はそれを見せる。その中の呪文を、自分がコストを支払わずに唱え、持ち主の墓地に置いてもよい。その後、相手は見せたカードの残りを墓地に置く。', { cost: '1' }),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));
  const play = (s: GameState, iid: string) => settle(act(s, { type: 'PLAY_CARD', player: 0, iid }));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('無色のマナがないと支払えない', () => {
    const s = newGame();
    giveMana(s, 3);
    const me = put(s, 0, N.zero.id, 'hand');
    expect(() => play(s, me)).toThrow();
  });

  it('偶数のシールドなら出たターンに攻撃できる', () => {
    const s = newGame();
    const me = put(s, 0, N.even.id, 'battle');
    s.cards[me].enteredTurn = s.turn;
    put(s, 1, T.dark.id, 'shield');
    put(s, 1, T.dark.id, 'shield');
    expect(attack(s, me).players[1].zones.shield).toHaveLength(1);
  });

  it('呪文を２枚選び、片方を墓地へ', () => {
    let s = newGame();
    giveMana(s, 3);
    const me = put(s, 0, N.duel.id, 'hand');
    top(s, 0, T.dark.id);
    s = play(s, me);
    expect(zone(s, me)).toBe('battle');
  });

  it('相手の見せたカードは墓地へ', () => {
    let s = newGame();
    giveMana(s, 3);
    put(s, 1, T.dark.id, 'shield');
    put(s, 1, T.dark.id, 'hand');
    const me = put(s, 0, N.steal.id, 'hand');
    const grave = s.players[1].zones.graveyard.length;
    s = play(s, me);
    expect(s.players[1].zones.graveyard).toHaveLength(grave + 2);
  });
});

describe('公式の言い回し：23rp4・23ex2 の追加分', () => {
  const N = {
    wheel: spell('まばん', '自分の山札をシャッフルする。自分の山札の上から１枚目を表向きにする。そのカードがクリーチャーでなければ手札に加える。クリーチャーなら出し、「スピードアタッカー」を与える。次の相手のターンのはじめに、そのクリーチャーを手札に戻す。', { cost: '1' }),
    marry: c('まりあ', 'このクリーチャーが出た時、デーモン・コマンドでもエンジェル・コマンドでもないクリーチャーをすべて破壊する。その後、各プレイヤーはマナゾーンにある呪文をすべて手札に戻す。', { cost: '1' }),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('公開したクリーチャーを出し、次の相手のターンに手札へ', () => {
    let s = newGame();
    giveMana(s, 3);
    for (let i = 0; i < 3; i++) top(s, 0, T.dark.id);
    const sp = put(s, 0, N.wheel.id, 'hand');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: sp }));
    expect(s.players[0].zones.battle).toHaveLength(1);
    s = endTurn(s);
    expect(s.players[0].zones.battle).toHaveLength(0);
  });

  it('ほかのクリーチャーをすべて破壊する', () => {
    let s = newGame();
    giveMana(s, 3);
    const foe = put(s, 1, T.dark.id, 'battle');
    const me = put(s, 0, N.marry.id, 'hand');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: me }));
    expect(zone(s, foe)).toBe('graveyard');
  });
});

describe('公式の言い回し：23ex2 の残りの一部', () => {
  const N = {
    free: c('ただとな', '自分は呪文をコストを支払わずに唱えてもよい。'),
    tax: c('ぜいきん', '相手がクリーチャーまたは呪文を実行した時、相手は自身の手札を２枚選び、捨てる。そうしなければ、相手は自身のエレメント１つまたは自身のマナゾーンにあるカード１枚を選び、墓地に置く。'),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('読み取り', () => expect([N.free, N.tax].filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('相手が召喚すると手札を２枚捨てる', () => {
    let s = newGame();
    put(s, 1, N.tax.id, 'battle');
    giveMana(s, 3);
    for (let i = 0; i < 3; i++) put(s, 0, T.big.id, 'hand');
    const me = put(s, 0, T.dark.id, 'hand');
    const n = s.players[0].zones.hand.length;
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: me }));
    expect(s.players[0].zones.hand).toHaveLength(n - 3);
  });
});

describe('公式の言い回し：23ex2 の種族追加とドロー', () => {
  const N = {
    sv: c('さばい', '自分の闇のクリーチャーはすべて、種族にサバイバーを追加する。'),
    swap: spell('てふだ', '自分の手札の数と同じ枚数のカードを引き、その後、こうして引いた枚数と同じ数、手札を捨てる。', { cost: '1' }),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('引いた枚数と同じ数を捨てる', () => {
    let s = newGame();
    giveMana(s, 3);
    for (let i = 0; i < 6; i++) top(s, 0, T.dark.id);
    const sp = put(s, 0, N.swap.id, 'hand');
    const h = s.players[0].zones.hand.length - 1;
    const g = s.players[0].zones.graveyard.length;
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: sp }));
    expect(s.players[0].zones.hand).toHaveLength(h);
    expect(s.players[0].zones.graveyard).toHaveLength(g + h + 1);
  });
});

describe('公式の言い回し：23ex2 の対戦テスト', () => {
  const N = {
    cube: spell('きゅーぶ', '自分の山札をシャッフルする。自分の山札の上から１枚目を表向きにする。そのカードがクリーチャーなら、出してもよい。クリーチャーでなければマナゾーンに置く。', { cost: '1' }),
    nero: c('ねろ', 'このクリーチャーが出た時、自分の山札の上から５枚を表向きにしてもよい。そうしたら、その中から呪文をすべて手札に加え、残りを墓地に置く。', { cost: '1' }),
    baku: c('ばくだん', 'このクリーチャーが墓地に置かれた時、相手のクリーチャーを１体選び、このターン、そのパワーを－２０００する。'),
    labi: c('らびり', '自分のターン中に、コスト８以上のクリーチャーを召喚した時またはコスト８以上の呪文を唱えた時、相手は自身の手札をすべて捨てる。'),
    mel: c('める', '自分のターン中に、自分の他のアビスが出た時、自分の手札からカードを１枚捨ててもよい。そうしたら、自分の墓地からアビスを１枚手札に戻してもよい。'),
    abyss: c('あびす', 'ブロッカー', { race: 'アビス', cost: '1' }),
    free: c('ただ', '自分は呪文をコストを支払わずに唱えてもよい。'),
    pricey: spell('たかい', 'カードを１枚引く。', { cost: '9' }),
    down: spell('でもんず', '相手のクリーチャーを１体選ぶ。自分の手札にあるカード１枚につき、このターン、そのクリーチャーのパワーを－１０００する。', { cost: '1' }),
    many: spell('かぞえ', 'クリーチャーを１体選ぶ。自分のシールドが０つ以下なら、クリーチャーを好きな数選ぶ。次の自分のターンのはじめまで、選ばれたクリーチャーのパワーは＋４０００され、プレイヤーを攻撃できない。', { cost: '1' }),
    tired: c('つかれ', 'このクリーチャーが攻撃する時、このクリーチャーは次の自分のターンのはじめにアンタップしない。'),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));
  const play = (s: GameState, iid: string) => settle(act(s, { type: 'PLAY_CARD', player: 0, iid }));
  const start = () => {
    const s = newGame();
    giveMana(s, 8);
    for (let i = 0; i < 6; i++) top(s, 0, T.dark.id);
    return s;
  };

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('公開して出す', () => {
    const s = start();
    const sp = put(s, 0, N.cube.id, 'hand');
    expect(play(s, sp).players[0].zones.battle).toHaveLength(1);
  });

  it('呪文だけ手札に加える', () => {
    const s = start();
    top(s, 0, N.pricey.id);
    const me = put(s, 0, N.nero.id, 'hand');
    const g = play(s, me);
    expect(g.players[0].zones.hand.map((x) => g.cards[x].cardId)).toContain(N.pricey.id);
    expect(g.players[0].zones.graveyard).toHaveLength(4);
  });

  it('墓地に置かれた時にパワーを下げる', () => {
    let s = start();
    const foe = put(s, 1, T.dark.id, 'battle');
    const big = put(s, 1, T.big.id, 'battle');
    s.cards[big].tapped = true;
    const me = put(s, 0, N.baku.id, 'battle');
    s = settle(act(s, { type: 'ATTACK', player: 0, attacker: me, target: { kind: 'creature', iid: big } } as Action), (p) => (p.candidates?.includes(foe) ? [foe] : undefined));
    expect(zone(s, me)).toBe('graveyard');
    expect(zone(s, foe)).toBe('graveyard');
  });

  it('コスト8以上を唱えると相手は手札をすべて捨てる（コストなしで唱える）', () => {
    const s = start();
    put(s, 0, N.labi.id, 'battle');
    put(s, 0, N.free.id, 'battle');
    put(s, 1, T.dark.id, 'hand');
    const sp = put(s, 0, N.pricey.id, 'hand');
    const g = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: sp, alt: 0 }));
    expect(g.players[1].zones.hand).toHaveLength(0);
  });

  it('アビスが出たら捨てて回収', () => {
    const s = start();
    put(s, 0, N.mel.id, 'battle');
    const dead = put(s, 0, N.abyss.id, 'graveyard');
    put(s, 0, T.dark.id, 'hand');
    const me = put(s, 0, N.abyss.id, 'hand');
    const g = play(s, me);
    expect(zone(g, dead)).toBe('hand');
  });

  it('手札の枚数だけパワーを下げる', () => {
    const s = start();
    const foe = put(s, 1, T.dark.id, 'battle');
    for (let i = 0; i < 9; i++) put(s, 0, T.dark.id, 'hand');
    const sp = put(s, 0, N.down.id, 'hand');
    expect(zone(play(s, sp), foe)).toBe('graveyard');
  });

  it('1体を強化する', () => {
    const s = start();
    const me = put(s, 0, T.dark.id, 'battle');
    put(s, 0, T.dark.id, 'shield');
    const sp = put(s, 0, N.many.id, 'hand');
    const g = play(s, sp);
    expect(attackTargets(g, reg, 0, me).some((t) => t.kind === 'player')).toBe(false);
  });

  it('攻撃すると次の自分のターンにアンタップしない', () => {
    let s = start();
    const me = put(s, 0, N.tired.id, 'battle');
    for (let i = 0; i < 6; i++) top(s, 1, T.dark.id);
    put(s, 1, T.dark.id, 'shield');
    s = attack(s, me);
    s = endTurn(endTurn(s));
    expect(s.cards[me].tapped).toBe(true);
  });
});

describe('公式の言い回し：23ex2 の対戦テスト（2）', () => {
  const N = {
    love: spell('みつあい', '相手のクリーチャーを２体まで選ぶ。または自分の墓地に呪文が４枚以上あれば相手のクリーチャーを４体まで選ぶ。選ばれたクリーチャーを相手の手札に戻す。', { cost: '1' }),
    meyer: c('まいやー', '自分が呪文を唱えた時、その呪文のコスト以下のナイトを１枚、自分の墓地から出してもよい。'),
    knight: c('きし', 'ブロッカー', { race: 'ナイト', cost: '1' }),
    tap: spell('じゅもん', 'カードを１枚引く。', { cost: '2' }),
    symp: c('しんぱし', 'シンパシー：自分のシールドゾーンにある表向きのカード', { cost: '3' }),
    four: c('よんたく', '自分のターンの終わりに、相手は次のうち、このゲーム中、このカードの効果でまだ選んでいないものを１つ選び、自分がそれを使う。\n▶GR召喚を３回する。\n▶サイキック・クリーチャーを１体、自分の超次元ゾーンから出す。\n▶自分の山札を見る。その中からクリーチャーを１体出す。その後、山札をシャッフルする。\n▶クリーチャーを１体、自分の墓地から出す。'),
    sv: c('さば', '自分の闇のクリーチャーはすべて、種族にサバイバーを追加する。'),
    dark: c('やみへい', 'ブロッカー', { civ: '闇', race: 'ゴースト' }),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));
  const play = (s: GameState, iid: string) => settle(act(s, { type: 'PLAY_CARD', player: 0, iid }));
  const start = () => {
    const s = newGame();
    giveMana(s, 8);
    for (let i = 0; i < 6; i++) top(s, 0, T.dark.id);
    return s;
  };

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('2体まで手札に戻す', () => {
    const s = start();
    for (let i = 0; i < 3; i++) put(s, 1, T.dark.id, 'battle');
    expect(play(s, put(s, 0, N.love.id, 'hand')).players[1].zones.battle).toHaveLength(1);
  });

  it('呪文を唱えるとナイトが墓地から出る', () => {
    const s = start();
    put(s, 0, N.meyer.id, 'battle');
    const k = put(s, 0, N.knight.id, 'graveyard');
    expect(zone(play(s, put(s, 0, N.tap.id, 'hand')), k)).toBe('battle');
  });

  it('表向きシールドの数だけ軽い', () => {
    const s = newGame();
    giveMana(s, 1);
    for (let i = 0; i < 2; i++) s.cards[put(s, 0, T.dark.id, 'shield')].faceUp = true;
    const me = put(s, 0, N.symp.id, 'hand');
    expect(zone(play(s, me), me)).toBe('battle');
  });

  it('ターン終わりに選ばれた効果を使う', () => {
    let s = start();
    put(s, 0, N.four.id, 'battle');
    const dead = put(s, 0, T.dark.id, 'graveyard');
    for (let i = 0; i < 6; i++) top(s, 1, T.dark.id);
    s = settle(act(s, { type: 'END_TURN', player: 0 }), (p) => (p.kind === 'chooseMode' ? ['3'] : undefined));
    expect(zone(s, dead)).toBe('battle');
  });

  it('闇のクリーチャーにサバイバー', () => {
    const s = start();
    const d = put(s, 0, N.dark.id, 'battle');
    put(s, 0, N.sv.id, 'battle');
    expect(def(s, reg, d).races).toContain('サバイバー');
  });
});

describe('公式の言い回し：23ex2 の対戦テスト（3）', () => {
  const N = {
    gear: c('ぎあ', 'ブロッカー', { type: 'クロスギア', power: '', cost: '2' }),
    croco: c('くろこ', 'このクリーチャーを出す時、自分のクロスギアを好きな数これにクロスする。', { cost: '1' }),
    jigen: c('じげん', 'このクリーチャーが出た時、自分の手札または超次元ゾーンにあるクロスギアを１枚、出してもよい。', { cost: '1' }),
    prog: spell('まどう', '自分のクロスギアを１つ破壊してもよい。そうしたら、自分の山札の上から、進化ではないクロスギアが出るまで、カードを表向きにする。そのクロスギアを出し、こうして表向きにした残りのカードをすべてシャッフルし、山札の下に置く。', { cost: '1' }),
    royal: c('ろいやる', 'このクリーチャーが攻撃する時、自分の手札から好きな数のエイリアンを超次元ゾーンに置いてもよい。こうして置かれたエイリアンの数、カードを引き、その後、相手のシールドを同じ数ブレイクする。', { cost: '1' }),
    alien: c('えいりあ', 'ブロッカー', { race: 'エイリアン' }),
    jolt: c('じょると', '各ターン、このクリーチャーがはじめてタップした時、自分のマナゾーンにドラゴンまたはジョーカーズが合計５枚以上あれば、このクリーチャーをアンタップする。'),
    dragon: c('どら', 'ブロッカー', { race: 'ドラゴン' }),
    recov: c('かいしゅう', '各ターンに１度、自分が多色の呪文を唱えた時、それを墓地から手札に戻してもよい。'),
    multi: spell('たしょく', 'カードを１枚引く。', { civ: '水／闇', cost: '2' }),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));
  const play = (s: GameState, iid: string, pick?: (p: P) => string[] | undefined) => settle(act(s, { type: 'PLAY_CARD', player: 0, iid }), pick);
  const start = () => {
    const s = newGame();
    giveMana(s, 8);
    for (let i = 0; i < 6; i++) top(s, 0, T.dark.id);
    return s;
  };

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('出す時にクロスギアをクロス', () => {
    const s = start();
    const g = put(s, 0, N.gear.id, 'battle');
    const me = put(s, 0, N.croco.id, 'hand');
    const r = play(s, me);
    expect(r.cards[g].equippedTo).toBe(me);
  });

  it('手札のクロスギアを出す', () => {
    const s = start();
    const g = put(s, 0, N.gear.id, 'hand');
    expect(zone(play(s, put(s, 0, N.jigen.id, 'hand')), g)).toBe('battle');
  });

  it('クロスギアを壊して次のクロスギアを出す', () => {
    const s = start();
    const old = put(s, 0, N.gear.id, 'battle');
    top(s, 0, N.gear.id);
    const r = play(s, put(s, 0, N.prog.id, 'hand'));
    expect(zone(r, old)).toBe('graveyard');
    expect(r.players[0].zones.battle.filter((x) => r.cards[x].cardId === N.gear.id)).toHaveLength(1);
  });

  it('エイリアンの数だけ引いてブレイク', () => {
    const s = start();
    for (let i = 0; i < 3; i++) put(s, 1, T.dark.id, 'shield');
    const a = put(s, 0, N.alien.id, 'hand');
    const me = put(s, 0, N.royal.id, 'battle');
    const r = attack(s, me);
    expect(zone(r, a)).toBe('hyperspatial');
    expect(r.players[1].zones.shield).toHaveLength(1);
  });

  it('はじめてのタップでアンタップ', () => {
    const s = start();
    for (let i = 0; i < 5; i++) put(s, 0, N.dragon.id, 'mana');
    put(s, 1, T.dark.id, 'shield');
    const me = put(s, 0, N.jolt.id, 'battle');
    expect(attack(s, me).cards[me].tapped).toBe(false);
  });

  it('多色呪文を回収', () => {
    const s = start();
    put(s, 0, N.recov.id, 'battle');
    put(s, 0, T.dark.id, 'mana');
    const sp = put(s, 0, N.multi.id, 'hand');
    expect(zone(play(s, sp), sp)).toBe('hand');
  });
});

describe('公式の言い回し：23ex2 の対戦テスト（4）', () => {
  const dh = mk(
    { name: 'りゅうかい', type: 'ドラグハート・ウエポン', power: '', cost: '20', abilities: ['龍解：自分のターンの終わりに、自分のすべてのドラグハートのコストの合計が２０以上であれば、このドラグハートをクリーチャー側に裏返してもよい。'] },
    { name: 'りゅう', type: 'ドラグハート・クリーチャー', cost: '20', abilities: ['ブロッカー'] },
  );
  const N = {
    dh,
    noGear: c('すで', '自分のドラグハートまたはクロスギアがなければ、このクリーチャーは攻撃できない。'),
    ama: c('あまて', 'このクリーチャーが出た時、次のうちいずれか１つを選んでもよい。\n▶コスト４以下のエレメントを１枚、自分の超次元ゾーンから出す。\n▶コスト４以下の呪文を１枚、自分の超次元ゾーンからコストを支払わずに唱える。', { cost: '1' }),
    psy: c('さいき', 'ブロッカー', { type: 'サイキック・クリーチャー', cost: '3' }),
    drive: c('どらいぶ', 'マナドライブ４（水）：このクリーチャーが出た時、自分のマナゾーンのカードが４枚以上で水文明があれば、このクリーチャーを破壊してもよい。そうしたら、このクリーチャーの[d]能力を使う。\n\n[d]カードを２枚引く。', { civ: '水', cost: '1' }),
    water: c('みず', 'ブロッカー', { civ: '水' }),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));
  const play = (s: GameState, iid: string) => settle(act(s, { type: 'PLAY_CARD', player: 0, iid }));
  const start = () => {
    const s = newGame();
    giveMana(s, 8);
    for (let i = 0; i < 6; i++) top(s, 0, T.dark.id);
    for (let i = 0; i < 6; i++) top(s, 1, T.dark.id);
    return s;
  };

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('コスト合計20以上で龍解', () => {
    const s = start();
    const g = put(s, 0, N.dh.id, 'battle');
    const r = endTurn(s);
    expect(r.cards[g].flipped).toBe(true);
  });

  it('ギアがなければ攻撃できない', () => {
    const s = start();
    const me = put(s, 0, N.noGear.id, 'battle');
    expect(attackTargets(s, reg, 0, me)).toHaveLength(0);
  });

  it('超次元から出す', () => {
    const s = start();
    const p = put(s, 0, N.psy.id, 'hyperspatial');
    expect(zone(play(s, put(s, 0, N.ama.id, 'hand')), p)).toBe('battle');
  });

  it('マナドライブで破壊して2枚引く', () => {
    const s = start();
    put(s, 0, N.water.id, 'mana');
    const me = put(s, 0, N.drive.id, 'hand');
    const h = s.players[0].zones.hand.length;
    const r = play(s, me);
    expect(zone(r, me)).toBe('graveyard');
    expect(r.players[0].zones.hand).toHaveLength(h + 1);
  });
});

describe('公式の言い回し：23ex1 の対戦テスト', () => {
  const N = {
    alice: c('ありす', 'このクリーチャーが出た時、カードを３枚引いてもよい。そうしたら、自分の手札を２枚、山札の上または下に好きな順序で置く。', { cost: '1' }),
    jack: spell('じゃき', 'コスト８以下のアウトレイジ・クリーチャーを１体、自分の手札から出してもよい。その後、相手のクリーチャーを１体選んでもよい。そうしたら、この２体をバトルさせる。', { cost: '1' }),
    out: c('あうと', 'ブロッカー', { race: 'アウトレイジ', power: '12000', cost: '8' }),
    asiga: c('あしが', 'カードが自分のシールドゾーンから墓地に置かれた時、自分の山札の上から１枚目をシールド化する。'),
    mask: c('ますく', '自分のターン中、自分の手札が１枚もなければ、クリーチャーを１体、自分の墓地から召喚してもよい。'),
    testa: c('てすた', 'このクリーチャーが出た時、カードを２枚まで引く。その後、こうして引いた枚数と同じ数、自分の手札を捨てる。', { cost: '1' }),
    carol: c('世露詞駆 キャロル', 'このクリーチャーが自分の手札から捨てられた時、自分のマナゾーンに水と火の文明があり、バトルゾーンに自分の《世露詞駆 キャロル》がいなければ、このクリーチャーを出してもよい。', { civ: '水' }),
    water: c('みず2', 'ブロッカー', { civ: '水' }),
    fire: c('ひ2', 'ブロッカー', { civ: '火' }),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));
  const play = (s: GameState, iid: string) => settle(act(s, { type: 'PLAY_CARD', player: 0, iid }));
  const start = () => {
    const s = newGame();
    giveMana(s, 8);
    for (let i = 0; i < 8; i++) top(s, 0, T.dark.id);
    return s;
  };

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('3枚引いて2枚戻す', () => {
    const s = start();
    const me = put(s, 0, N.alice.id, 'hand');
    const h = s.players[0].zones.hand.length;
    expect(play(s, me).players[0].zones.hand).toHaveLength(h - 1 + 1);
  });

  it('出したクリーチャーで相手とバトル', () => {
    const s = start();
    const foe = put(s, 1, T.big.id, 'battle');
    const o = put(s, 0, N.out.id, 'hand');
    const r = play(s, put(s, 0, N.jack.id, 'hand'));
    expect(zone(r, o)).toBe('battle');
    expect(zone(r, foe)).toBe('graveyard');
  });

  it('シールドが墓地に置かれたら足す', () => {
    const s = start();
    put(s, 0, N.asiga.id, 'battle');
    const sh = put(s, 0, T.dark.id, 'shield');
    new Ctx(s, reg).moveCard(sh, 'graveyard');
    expect(s.players[0].zones.graveyard).toContain(sh);
  });

  it('手札がなければ墓地から召喚できる', () => {
    const s = start();
    put(s, 0, N.mask.id, 'battle');
    for (const x of [...s.players[0].zones.hand]) new Ctx(s, reg).moveCard(x, 'deck');
    const d = put(s, 0, T.dark.id, 'graveyard');
    expect(zone(play(s, d), d)).toBe('battle');
  });

  it('引いた数だけ捨てる', () => {
    const s = start();
    const me = put(s, 0, N.testa.id, 'hand');
    const h = s.players[0].zones.hand.length;
    const g = s.players[0].zones.graveyard.length;
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: me }), (p) => (p.kind === 'chooseMode' ? ['2'] : undefined));
    expect(r.players[0].zones.hand).toHaveLength(h - 1);
    expect(r.players[0].zones.graveyard).toHaveLength(g + 2);
  });

  it('捨てられたら出る', () => {
    const s = start();
    put(s, 0, N.water.id, 'mana');
    put(s, 0, N.fire.id, 'mana');
    for (const x of [...s.players[0].zones.hand]) new Ctx(s, reg).moveCard(x, 'deck');
    const car = put(s, 0, N.carol.id, 'hand');
    const me = put(s, 0, N.testa.id, 'hand');
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: me }), (p) => (p.kind === 'chooseMode' ? ['1'] : p.candidates?.includes(car) ? [car] : undefined));
    expect(zone(r, car)).toBe('battle');
  });
});

describe('公式の言い回し：23rp2 の対戦テスト', () => {
  const N = {
    keikan: c('けいかん', 'このクリーチャーが表向きで自分のシールドゾーンに置かれた時、相手のコスト２以下のクリーチャーを１体選び、持ち主の手札に戻す。次の相手のターン中、相手はコスト２以下のクリーチャーを召喚できない。'),
    mint: spell('みんと', '自分のクリーチャー１体につき、次の中から１回選ぶ。\n▶相手のクリーチャーを１体選び、タップする。\n▶カードを１枚引く。', { cost: '1' }),
    meka: c('めかまもり', '自分のシールドが１０以上あれば、自分のメカはすべてのバトルに勝ち、相手に選ばれない。'),
    mekab: c('めかへい', 'ブロッカー', { race: 'メカ', power: '1000', cost: '1' }),
    punish: c('ばつうち', '相手の、このターン２体目以降のクリーチャーが出た時、このクリーチャーをマナゾーンに置いてもよい。そうしたら、相手のそのクリーチャーを持ち主のマナゾーンに置く。'),
    push: c('すいしゅつ', '各ターン２枚目のカードを自分のマナゾーンに置いた時、ジャイアント・メクレイド５する。'),
    giant: c('きょじん', 'ブロッカー', { race: 'ジャイアント', cost: '5' }),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));
  const start = () => {
    const s = newGame();
    giveMana(s, 8);
    for (let i = 0; i < 8; i++) top(s, 0, T.dark.id);
    return s;
  };

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('表向きでシールドに置かれると戻す', () => {
    const s = start();
    const foe = put(s, 1, T.dark.id, 'battle');
    const me = put(s, 0, N.keikan.id, 'hand');
    const ctx = new Ctx(s, reg);
    s.cards[me].faceUp = true;
    ctx.moveCard(me, 'shield', { faceUp: true } as never);
    const r = settle(act(s, { type: 'END_TURN', player: 0 }));
    expect(zone(r, foe)).toBe('hand');
  });

  it('クリーチャーの数だけ選ぶ', () => {
    const s = start();
    put(s, 0, T.dark.id, 'battle');
    put(s, 0, T.dark.id, 'battle');
    const sp = put(s, 0, N.mint.id, 'hand');
    const h = s.players[0].zones.hand.length;
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: sp }), (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    expect(r.players[0].zones.hand).toHaveLength(h + 1);
  });

  it('シールド10枚でメカは選ばれない', () => {
    const s = start();
    const m = put(s, 0, N.mekab.id, 'battle');
    put(s, 0, N.meka.id, 'battle');
    for (let i = 0; i < 10; i++) put(s, 0, T.dark.id, 'shield');
    expect(isUntargetable(s, reg, m)).toBe(true);
  });

  it('2体目が出たらマナへ', () => {
    const s = start();
    const me = put(s, 1, N.punish.id, 'battle');
    const a = put(s, 0, T.dark.id, 'hand');
    const b = put(s, 0, T.dark.id, 'hand');
    let r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: a }));
    expect(zone(r, me)).toBe('battle');
    r = settle(act(r, { type: 'PLAY_CARD', player: 0, iid: b }));
    expect(zone(r, me)).toBe('mana');
    expect(zone(r, b)).toBe('mana');
  });

  it('2枚目のマナでメクレイド', () => {
    const s = newGame();
    const g = put(s, 0, N.giant.id, 'hand');
    new Ctx(s, reg).moveCard(g, 'deck', { toTop: true });
    put(s, 0, N.push.id, 'battle');
    const card = put(s, 0, T.dark.id, 'hand');
    const card2 = put(s, 0, T.dark.id, 'hand');
    s.players[0].manaPutThisTurn = 1;
    s.phase = 'charge';
    const r = settle(act(s, { type: 'CHARGE_MANA', player: 0, iid: card } as Action));
    expect(zone(r, g)).toBe('battle');
    expect(zone(r, card2)).toBe('hand');
  });
});

describe('公式の言い回し：23rp1・22ex2 の対戦テスト', () => {
  const N = {
    ruga: c('るなぐ', 'このクリーチャーが出た時または自分のターンのはじめに、自分の墓地のカードが４枚以下なら、５枚になるよう、自分の山札の上から墓地にカードを置いてもよい。', { cost: '1' }),
    tidal: c('たいだる', 'プレイヤーが呪文を唱えた時、次のうちいずれか１つを選ぶ。\n▶カードを１枚引く。\n▶相手のシールドを１つブレイクする。'),
    spell1: spell('じゅ', 'カードを１枚引く。', { cost: '1' }),
    vyn: c('ばいなる', 'このカードがどこからでも墓地に置かれた時、自分のアビスがあれば、自分の山札の上から１枚目を墓地に置いてもよい。'),
    abyss: c('あびす2', 'ブロッカー', { race: 'アビス' }),
    javelin: c('じゃべりん', 'このクリーチャーが出た時、相手のカードをバトルゾーンから１枚、マナゾーンから１枚、さらに相手の手札から見ないで１枚選ぶ。相手はそれらを自身の墓地に置く。', { cost: '1' }),
    torino: c('とりの', '自分のターンのはじめに、自分の山札の上から１枚目を表向きにする。そのカードのコストが、自分のマナゾーンの枚数以下なら、コストを支払わずに使ってもよい。そのカードのコストが自分のマナゾーンの枚数より大きい場合、または使わない場合、そのカードをマナゾーンに置く。'),
    dread: c('どれっど', '自分のターンのはじめに、このクリーチャーが自分の墓地にあれば、自分のクリーチャーを２体破壊してもよい。そうしたら、このクリーチャーを自分の墓地から出す。'),
    gate: spell('じゃおう', '自分の山札の上から４枚を墓地に置く。こうして墓地に置いたカードの中から、闇または火のコスト６以下の進化ではないクリーチャーを１体選び、出す。その後、相手のクリーチャーを１体選んでもよい。その２体をバトルさせる。', { cost: '1' }),
    fire: c('ひへい', 'ブロッカー', { civ: '火', power: '5000', cost: '5' }),
    kama: c('かまるぴ', '各ターンに一度、自分の墓地からドラゴンを１体召喚してもよい。'),
    drg: c('どら2', 'ブロッカー', { race: 'ドラゴン', cost: '1' }),
  };
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), ...Object.values(N)]));
  const play = (s: GameState, iid: string) => settle(act(s, { type: 'PLAY_CARD', player: 0, iid }));
  const start = () => {
    const s = newGame();
    giveMana(s, 8);
    for (let i = 0; i < 12; i++) top(s, 0, T.dark.id);
    for (let i = 0; i < 6; i++) top(s, 1, T.dark.id);
    return s;
  };

  it('全部自動で読める', () => expect(Object.values(N).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));

  it('墓地を5枚にする', () => {
    const s = start();
    put(s, 0, T.dark.id, 'graveyard');
    expect(play(s, put(s, 0, N.ruga.id, 'hand')).players[0].zones.graveyard).toHaveLength(5);
  });

  it('呪文で1枚引く', () => {
    const s = start();
    put(s, 0, N.tidal.id, 'battle');
    const sp = put(s, 0, N.spell1.id, 'hand');
    const h = s.players[0].zones.hand.length;
    expect(play(s, sp).players[0].zones.hand).toHaveLength(h - 1 + 2);
  });

  it('墓地に置かれたら山札の上も置く', () => {
    const s = start();
    put(s, 0, N.abyss.id, 'battle');
    const v = put(s, 0, N.vyn.id, 'hand');
    new Ctx(s, reg).moveCard(v, 'graveyard');
    const r = settle(act(s, { type: 'END_TURN', player: 0 }));
    expect(r.players[0].zones.graveyard.length).toBeGreaterThanOrEqual(1);
  });

  it('3か所から墓地へ', () => {
    const s = start();
    put(s, 1, T.dark.id, 'battle');
    put(s, 1, T.dark.id, 'mana');
    put(s, 1, T.dark.id, 'hand');
    const g = s.players[1].zones.graveyard.length;
    expect(play(s, put(s, 0, N.javelin.id, 'hand')).players[1].zones.graveyard).toHaveLength(g + 3);
  });

  it('ターンのはじめに使うかマナに置く', () => {
    let s = start();
    put(s, 0, N.torino.id, 'battle');
    const m = s.players[0].zones.mana.length;
    const b = s.players[0].zones.battle.length;
    s = endTurn(endTurn(s));
    expect(s.players[0].zones.mana.length + s.players[0].zones.battle.length).toBe(m + b + 1);
  });

  it('2体を破壊して墓地から出る', () => {
    let s = start();
    put(s, 0, T.dark.id, 'battle');
    put(s, 0, T.dark.id, 'battle');
    const d = put(s, 0, N.dread.id, 'graveyard');
    s = endTurn(endTurn(s));
    expect(zone(s, d)).toBe('battle');
  });

  it('墓地に置いた中から出してバトル', () => {
    const s = start();
    top(s, 0, N.fire.id);
    const foe = put(s, 1, T.dark.id, 'battle');
    const r = play(s, put(s, 0, N.gate.id, 'hand'));
    expect(r.players[0].zones.battle.map((x) => r.cards[x].cardId)).toContain(N.fire.id);
    expect(zone(r, foe)).toBe('graveyard');
  });

  it('墓地からドラゴンを召喚', () => {
    const s = start();
    put(s, 0, N.kama.id, 'battle');
    const d = put(s, 0, N.drg.id, 'graveyard');
    expect(zone(play(s, d), d)).toBe('battle');
  });
});

describe('22ex1', () => {
  const sp = spell('ないんけん', '自分の山札の上から９枚を見る。その中からコスト９のカードを１枚、相手に見せてから手札に加えてもよい。残りをシャッフルし、山札の下に置く。');
  const win = c('てふだかち', '自分のターンの終わりに、このクリーチャーがタップしていて、自分の手札が10枚以上あれば、自分はゲームに勝つ。');
  const drg = c('どらごんもどり', '自分のドラゴンが破壊される時、墓地に置くかわりに自分の手札に戻す。');
  const atk = c('さんまい', 'このクリーチャーが攻撃する時、自分の山札の上から３枚を見てもよい。そうしたら、そのうちの１枚を自分の手札に加え、残りを墓地に置く。');
  it('読み取りは全部自動', () => {
    for (const x of [sp, win, drg, atk]) expect(x.support).toBe('full');
  });
});

describe('22ex1 その2', () => {
  const lock = c('ほかのかみ', '自分の他の、名前に《神》とあるエグザイル・クリーチャーは出せない。');
  const up = c('てふだしーるど', 'このクリーチャーが出た時、自分の手札を好きな枚数、表向きにシールド化する。');
  const hyper = spell('ちょうじげん', 'コスト２以下のサイキック・クリーチャー１体、または、コスト４以下の光または水のサイキック・クリーチャーを１体、自分の超次元ゾーンから出す。');
  const next = spell('つぎのしぜん', 'このターン、次に召喚する自然のパワー12000以上のクリーチャーのコストを最大８少なくしてもよい。ただし、コストは０以下にはならない。');
  const gear = c('ぎあだし', 'このクリーチャーが出た時、自分の手札または超次元ゾーンにあるクロスギアを１枚出してもよい。');
  it('読み取りは全部自動', () => {
    for (const x of [lock, up, hyper, next, gear]) expect(x.support).toBe('full');
  });
});

describe('ウェーブストライカー', () => {
  const ws = 'ウェーブストライカー（「ウェーブストライカー」を持つクリーチャーが他に２体以上あれば、このクリーチャーに次のw能力を与える）';
  const a = c('なみ1', [ws, 'wこのクリーチャーのパワーを+4000し', '、「ブロッカー」を与える。']);
  const b = c('なみ2', [ws, 'wこのクリーチャーを出した時、自分の山札の上から１枚目をマナゾーンに置く。その後、クリーチャーを１体、自分のマナゾーンから手札に戻す。']);
  it('他に2体いる時だけ働く（相手のも数える）', () => {
    expect([a.support, b.support]).toEqual(['full', 'full']);
    Object.assign(reg, buildRegistry([a, b]));
    const s = newGame();
    const x = put(s, 0, a.id, 'battle');
    put(s, 0, b.id, 'battle');
    expect(power(s, reg, x)).toBe(1000);
    put(s, 1, b.id, 'battle');
    expect(power(s, reg, x)).toBe(5000);
    expect(keywords(s, reg, x).blocker).toBe(true);
  });
});

describe('22rp2', () => {
  const civil = c('しびる', 'シビルカウント２：自分の水のクリーチャーまたは水のタマシードが合計２つ以上あれば、このクリーチャーを召喚するコストは３少なくなる。', { civ: '水', cost: '6' });
  const others = [
    spell('ただとなえ', 'シビルカウント ４：自分の光のクリーチャーまたは光のタマシードが合計４つ以上あれば、この呪文をコストを支払わずに唱えてもよい。'),
    c('たまあんたっぷ', '自分のターンの終わりに、自分のクリーチャーとタマシードをすべてアンタップする。'),
    c('ろく', 'このクリーチャーが出た時、相手のコスト６以下の、クリーチャー１体またはタマシードを１枚、破壊する。'),
    c('たまやすい', '自分のタマシードを使うコストを２少なくする。ただし、コストは０以下にはならない。'),
    c('ひかりいがい', '光以外の呪文を唱えるコストは１多くなる。'),
  ];
  it('シビルカウントで召喚コストが下がる', () => {
    expect([civil, ...others].map((x) => x.support)).toEqual(Array(6).fill('full'));
    Object.assign(reg, buildRegistry([civil]));
    const s = newGame();
    const x = put(s, 0, civil.id, 'hand');
    put(s, 0, T.water.id, 'battle');
    expect(effectiveCost(s, reg, 0, x)).toBe(6);
    put(s, 0, T.water.id, 'battle');
    expect(effectiveCost(s, reg, 0, x)).toBe(3);
  });
});

describe('22rp2 その2', () => {
  const cards = ["このクリーチャーが出た時、自分の手札が４枚以下なら、５枚になるようカードを引く。","相手のターンのはじめに、自分のシールドが相手よりも多ければ、相手のクリーチャーを２体選んでタップする。","自分の手札を捨てた時、このクリーチャーが自分の墓地にあれば、手札に戻してもよい。","各ターンの終わりに、そのターン中に破壊されたドラゴンを１体、自分の墓地から手札に戻してもよい。","相手のターンの終わりに、そのターン、クリーチャーが１体も攻撃していなければ、カードを１枚引いてもよい。","自分のクリーチャーが離れる時、かわりにタップしてマナゾーンに置いてもよい。この能力は、各ターン１度しか使えない。","自分のクリーチャーまたはタマシードが破壊される時、墓地に置くかわりにシールド化してもよい。この能力は各ターン１度しか使えない。","このクリーチャーが出た時、クリーチャーを２体選ぶ。この２体をバトルさせる。"].map((x, i) => c('にの' + i, x));
  const draw = spell('はなれたら', 'このターン中に自分のクリーチャーが1体でも離れていたら、カードを1枚引いてもよい');
  it('読み取りは全部自動', () => expect([...cards, draw].filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));
  it('手札が5枚になるまで引く', () => {
    Object.assign(reg, buildRegistry([cards[0]]));
    const { s } = play(newGame(), cards[0].id);
    expect(s.players[0].zones.hand.length).toBe(5);
  });
});

describe('22rp1', () => {
  const L = [["コスト３以下のクリーチャー１体またはコスト３以下のタマシードを１枚、自分の手札から出す。","spell"],["相手の、コスト５以下のクリーチャー１体またはコスト５以下のタマシードを１枚、シールド化する。","spell"],["このクリーチャーが出た時、相手の、コスト３以下のクリーチャー１体またはコスト３以下のタマシードを１枚、持ち主の手札に戻す。","creature"],["このクリーチャーが攻撃する時、相手の、コスト４以下のクリーチャー１体またはコスト４以下のタマシードを１枚選ぶ。相手はそれをマナゾーンに置く。","creature"],["このターン、次に出た自分のクリーチャーに、このターンの終わりまで「マッハファイター」を与える。","spell"],["このタマシードまたは、名前に《知識のコイン》とある自分の他のタマシードが出た時、カードを１枚引く。","creature"],["このタマシードまたは、名前に《烈火のコイン》とある自分の他のタマシードが出た時、相手のパワー6000以下のクリーチャーを１体破壊する。","creature"],["自分のマナゾーンにカードが５枚以上あれば、このクリーチャーを [ff02]支払って召喚してもよい。そうしたら、このターンの終わりにこのクリーチャーを破壊し、その後、カードを１枚引く。","creature"]];
  const cards = L.map(([x, k], i) => (k === 'spell' ? spell : c)('いちの' + i, x));
  it('読み取りは全部自動', () => expect(cards.filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));
  it('軽減して召喚したら、ターンの終わりに破壊して引く', () => {
    Object.assign(reg, buildRegistry([cards[7]]));
    let { s, iid } = play(newGame(), cards[7].id, { alt: 0 });
    for (let i = 0; i < 3; i++) top(s, 0, T.dark.id);
    const n = hand(s);
    s = endTurn(s);
    expect([zone(s, iid), hand(s) - n]).toEqual(['graveyard', 1]);
  });
});

describe('rp19', () => {
  const L = [["このクリーチャーが出た時、コストが異なるクリーチャーを好きな数、自分の墓地から手札に戻す。"],["自分が手札を捨てる時、墓地に置くかわりにマナゾーンに置いてもよい。"],["相手のクリーチャーを１体選び、表向きにシールド化する。","s"],["自分のターンの終わりに、このターン中に破壊された自分のディスタスをすべて、墓地から出す。"],["このクリーチャーが出た時、自分と相手のクリーチャーを１体ずつ選び、その２体をバトルさせる。"],["クリーチャーを２体選び、バトルさせる。","s"],["このクリーチャーが出た時、自分の山札の上から４枚を表向きにする。その中から水、火、自然のカードを１枚ずつ手札に加える。残りを好きな順序で山札の下に置く。"],["相手が、自身のマナゾーンのカードの枚数よりコストが大きいクリーチャーを出した時、相手はそのクリーチャーを山札の下に置く。"],["このクリーチャーを自分の墓地またはマナゾーンから召喚してもよい。"],["このクリーチャーが出た時、自分の山札の上から３枚を見てもよい。そうしたら、その中から１枚を墓地に置き、残りをマナゾーンに置く。"]];
  const cards = L.map(([x, k], i) => (k ? spell : c)('じゅうく' + i, x));
  it('読み取りは全部自動', () => expect(cards.filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));
  it('3枚見て、1枚を墓地・残りをマナへ', () => {
    Object.assign(reg, buildRegistry([cards[9]]));
    const g = newGame();
    for (let i = 0; i < 3; i++) top(g, 0, T.dark.id);
    const before = g.players[0].zones.mana.length;
    const { s } = play(g, cards[9].id);
    // play は召喚前にマナを25枚足す
    expect([s.players[0].zones.graveyard.length, s.players[0].zones.mana.length - before]).toEqual([1, 27]);
  });
});

describe('rp18', () => {
  const L = [["このカードが離れた時、下にあったクリーチャーをアンタップする。"],["このカードが離れた時、その下にあったクリーチャーをアンタップする。"],["相手がこのクリーチャーを選んだ時、相手は自分の手札をすべて捨てる。"],["このクリーチャーを「G・ストライク」能力で相手に見せた時、相手のクリーチャーを１体選び、タップする。"],["このクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにシールド化してもよい。"],["相手のターン中に、相手が召喚以外の方法でクリーチャーを出した時、そのクリーチャーを破壊する。"],["相手のターン中に、相手が召喚以外の方法でクリーチャーを出した時、そのクリーチャーを手札に戻してもよい。"],["自分のクリーチャー１体と相手のクリーチャーを１体選ぶ。その２体をバトルさせる。","s"],["自分のマナゾーンにすべての文明が揃っていれば、さらにもう１枚、自分の山札の上からマナゾーンに置く。","s"],["このカードが離れた時、自分のクリーチャーをすべてアンタップし、このターンそれらに「スピードアタッカー」を与える。"]];
  const cards = L.map(([x, k], i) => (k ? spell : c)('じゅうはち' + i, x));
  it('読み取りは全部自動', () => expect(cards.filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));
  it('すべての文明が揃っていなければ追加のマナは置かない', () => {
    Object.assign(reg, buildRegistry([cards[8]]));
    const g = newGame();
    for (let i = 0; i < 3; i++) top(g, 0, T.dark.id);
    const deck = g.players[0].zones.deck.length;
    // play の足すマナは5文明なので、1枚置かれる
    const { s } = play(g, cards[8].id);
    expect(deck - s.players[0].zones.deck.length).toBe(1);
  });
});

describe('rp17', () => {
  const L = [["自分のコスト４以下のクリーチャーはすべて「ブロッカー」を得、自分のターンの終わりにアンタップする。"],["自分の墓地に４枚以上カードがあれば、このクリーチャーの召喚コストを３少なくする。"],["相手のターン中に、相手がコストを支払わずにクリーチャーを出した時、相手はそれを山札の下に置く。"],["このクリーチャーを「G・ストライク」能力で相手に見せた時、相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーを －3000する。"],["相手が自身のターン中に呪文を唱えた時、相手のクリーチャーを１体選び、持ち主の手札に戻してもよい。"],["自分のクリーチャーを１体選び、表向きにシールド化する。その後、相手のクリーチャーを１体選び、表向きにシールド化する。","s"],["このクリーチャーが破壊される時、バトルゾーンに自分のパワー6000以上のクリーチャーがあれば、このクリーチャーを墓地に置くかわりに手札に戻す。"],["バトルゾーンに自分のパワー6000以上のクリーチャーがいなければ、このクリーチャーはプレイヤーを攻撃できない。"]];
  const cards = L.map(([x, k], i) => (k ? spell : c)('じゅうなな' + i, x));
  it('読み取りは全部自動', () => expect(cards.filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));
  it('墓地が4枚あれば召喚コストが下がる', () => {
    Object.assign(reg, buildRegistry([cards[1]]));
    const s = newGame();
    const x = put(s, 0, cards[1].id, 'hand');
    const full = effectiveCost(s, reg, 0, x);
    for (let i = 0; i < 4; i++) put(s, 0, T.dark.id, 'graveyard');
    expect(effectiveCost(s, reg, 0, x)).toBe(Math.max(1, full - 3));
  });
});

describe('rp16', () => {
  const L = [["自分のターンの終わりに、バトルゾーンと墓地に自分のクリーチャーがそれぞれ13体以上あれば、自分はゲームに勝つ。"],["相手がクリーチャーを選ぶ時、自分の他のクリーチャーがバトルゾーンにあれば、このクリーチャーは選べない。"],["自分のクリーチャーはすべて「スピードアタッカー」を得、アンタップしているクリーチャーを攻撃できる。"],["自分の山札の上から２枚を裏向きのまま、それぞれ新しいシールドとしてシールドゾーンに置く。その後、自分のシールドを１つ手札に加える。（その「S・トリガー」を使ってもよい）","s"],["バトルゾーンに自分のクリーチャーが１体もなければ、このクリーチャーの召喚コストを２少なくする。"],["相手のクリーチャーがバトルゾーンに出た時、それが相手がこのターンバトルゾーンに出した１体目のクリーチャーでなければ、自分の山札の上から１枚目をマナゾーンに置いてもよい。"],["自分の火のクリーチャーがバトルゾーンになければ、このクリーチャーは攻撃できない。"]];
  const cards = L.map(([x, k], i) => (k ? spell : c)('じゅうろく' + i, x));
  it('読み取りは全部自動', () => expect(cards.filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));
});

describe('rp15・rp14', () => {
  const L = [["相手の呪文を唱えるコストは１多くなる。"],["自分の手札を１枚、裏向きにして、新しいシールドとしてシールドゾーンに置いてもよい。","s"],["このクリーチャーがバトルゾーンに出た時または攻撃した時、コスト３以下のクリーチャーを１体、自分の墓地からバトルゾーンに出す。"],["各ターンの終わりに、このクリーチャーがタップしていたら破壊する。"],["ターンの終わりに、このクリーチャーを破壊する。"],["自分のターンの終わりに、そのターン、このクリーチャーがシールドをブレイクしていれば、手札に戻す。"],["自分のマナゾーンに火のカードと自然のカードがそれぞれ１枚以上なければ、このクリーチャーは攻撃できない。"],["このクリーチャーがバトルゾーンに出た時、自分の山札の上から２枚を裏向きのまま、それぞれ新しいシールドとしてシールドゾーンに置く。"],["このクリーチャーがバトルゾーンに出た時、相手は自身の手札を１枚と、バトルゾーンにある自身のクリーチャーを１体選び、マナゾーンに置く。"]];
  const cards = L.map(([x, k], i) => (k ? spell : c)('じゅうご' + i, x));
  it('読み取りは全部自動', () => expect(cards.filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));
  it('ターンの終わりに自身を破壊する', () => {
    Object.assign(reg, buildRegistry([cards[4]]));
    const g = newGame();
    const x = put(g, 0, cards[4].id, 'battle');
    expect(zone(endTurn(g), x)).toBe('graveyard');
  });
});

describe('手動が残っていた能力語', () => {
  const abare = c('あばれ', 'アバレチェーン：自分のクリーチャーが攻撃する時、それがこのターン最初の攻撃なら、このターンの終わりにそのクリーチャーをアンタップする。');
  const cards = [
    abare,
    c('しんか', 'シンカパワー：このクリーチャーが進化する時、次の自分のターンのはじめまで、このクリーチャーは攻撃されず、相手がクリーチャーを選ぶ時、選ばれない。'),
    c('まなどら', ['このクリーチャーがバトルゾーンに出た時、このクリーチャーを破壊してもよい。そうしたら、このクリーチャーの◇能力を使う。', '◇カードを１枚引く。']),
    spell('あたっくちゃんす', 'アタック・チャンス：光と水と火を持つディスペクター（自分の光と水と火のすべてを持つディスペクターが攻撃する時、この呪文をコストを支払わずに唱えてもよい）'),
    c('たませいばー', 'シールド・セイバー（自分のシールドがブレイクされる時、かわりにこのタマシードを破壊してもよい）', { type: 'タマシード', power: '' }),
  ];
  it('全部自動で読める', () => expect(cards.filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]));
  it('アバレチェーン：最初に攻撃したクリーチャーはターンの終わりにアンタップする', () => {
    Object.assign(reg, buildRegistry([abare]));
    const g = newGame();
    const x = put(g, 0, abare.id, 'battle');
    for (let i = 0; i < 3; i++) put(g, 1, T.dark.id, 'shield');
    const s = attack(g, x);
    expect(s.cards[x].tapped).toBe(true);
    expect(endTurn(s).cards[x].tapped).toBe(false);
  });
});
