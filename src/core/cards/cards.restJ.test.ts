import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { createGame } from '../engine/setup';
import { entryBlocked, evalCondition, freeCastLocked, keywords, power } from '../engine/queries';
import type { Action, GameState, PlayerId } from '../engine/types';
import { manualLines } from '../../ui/components/CardDetail';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { Condition, ZoneName } from './types';

// 裏面の手動だった文（officialRestEZ.ts の追加分）
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { name: string; abilities?: string[]; civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (f: F) => ({ ...base, name: f.name, race: f.race ?? 'テスト', civilization: f.civ ?? '闇', type: f.type ?? 'クリーチャー', power: f.power ?? '1000', cost: f.cost ?? '1', abilities: f.abilities ?? [] });
let no = 0;
const mk = (...faces: F[]) => convertOfficialCard({ id: `of-j${no++}`, detailUrl: '', faces: faces.map(face) } as never);
const psy = (front: F, back: F) => mk({ type: 'サイキック・クリーチャー', ...front }, { type: 'サイキック・スーパー・クリーチャー', ...back });

const C = {
  lock: psy({ name: 'ろっく' }, { name: 'ろっくB', abilities: ['相手プレイヤーはコストを支払わずにクリーチャーを召喚したり呪文を唱えたりできない。'] }),
  triple: psy({ name: 'さんばい' }, { name: 'さんばいB', power: '5000', abilities: ['多色クリーチャーとのバトル中、このクリーチャーのパワーを３倍にする。'] }),
  sirius: psy(
    { name: '時空のガガ・シリウス', abilities: ['ループ覚醒-自分のターンのはじめに、このクリーチャーを《時空のセブ・ランサー》のほうに裏返してもよい。'] },
    { name: '時空のセブ・ランサー', abilities: ['このクリーチャーは攻撃またはブロックされない。', 'ループ覚醒-自分のターンのはじめに、このクリーチャーを《時空のガガ・シリウス》のほうに裏返してもよい。'] },
  ),
  jet: psy({ name: 'じぇっと' }, {
    name: 'じぇっとB',
    abilities: ['自分のハンターは攻撃またはブロックされない。', 'このクリーチャーが攻撃する時、カードを３枚まで引く。その後、自分の手札を好きな枚数相手に見せる。こうして見せた手札１枚につき、その手札それぞれのコスト以下の相手のクリーチャーをバトルゾーンから１体選び、持ち主の手札に戻す。'],
  }),
  mary: psy({ name: 'めりー' }, { name: 'めりーB', civ: '光', race: 'ハンター', abilities: ['自分のターンの終わりに、バトルゾーンにある自分のハンターをすべてアンタップする。このようにしてアンタップした光のハンター１体につき自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに加えてもよい。'] }),
  castle: mk({ name: 'しろ', type: 'フィールド', power: '', abilities: ['自分のクリーチャーが攻撃している間、そのクリーチャーのパワーは、自分の墓地にある火のカード１枚につき+3000される。'] }),
  forbidden: mk(
    { name: 'ふういん', type: '禁断の鼓動', power: '', abilities: ['この鼓動は、封印を４つ付けてバトルゾーンに出す。'] },
    { name: 'どきんだむ', type: '禁断クリーチャー', power: '9999', abilities: ['このカードがバトルゾーン、自分の墓地、または自分の手札以外のゾーンにあれば、墓地に置く。'] },
  ),
  rambul: psy({ name: 'らんぶる' }, { name: 'らんぶるB', abilities: ['このクリーチャーがバトルする時、バトルするかわりにその相手クリーチャーを破壊する。'] }),
  pippi: psy({ name: 'ぴっぴ' }, { name: 'ぴっぴB', abilities: ['このクリーチャーが攻撃する時、自分の山札の上から２枚を墓地に置いてもよい。こうして墓地に置いたカード１枚につき、そのカードとコストが同じかそれ以下のサイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出してもよい。'] }),
  batorai: mk(
    { name: 'ばとらい刃', type: 'ドラグハート・ウエポン', power: '' },
    { name: 'ばとらい閣', type: 'ドラグハート・フォートレス', power: '', abilities: ['龍解：自分のターン中にドラゴンが出た時、それがそのターンに出た最初のドラゴンでなければ、このドラグハートをクリーチャー側に裏返してもよい。'] },
    { name: 'ばとらい武神', type: 'ドラグハート・クリーチャー', power: '12000', abilities: ['このクリーチャーが攻撃する時、自分の山札の上から３枚を表向きにする。その中から進化ではない、ドラゴンまたはヒューマノイドをすべて出す。こうして表向きにしたカードが３枚ともドラゴン・カードなら、そのターン、自分のクリーチャーすべてに「スピードアタッカー」を与える。その後、残りのカードを好きな順序で山札の下に置く。'] },
  ),
  dokin: mk(
    { name: 'ふういん2', type: '禁断の鼓動', power: '', abilities: ['この鼓動は、封印を４つ付けてバトルゾーンに出す。'] },
    { name: 'どきんだむ2', type: '禁断クリーチャー', power: '9999', abilities: ['このクリーチャーがバトルゾーンを離れた時、自分のシールドをひとつ相手に選ばせ、墓地に置く。'] },
  ),
};
const T = {
  dragon: mk({ name: 'どらごん', race: 'アーマード・ドラゴン' }),
  cell: mk({ name: 'せる', type: 'サイキック・クリーチャー', cost: '1' }, { name: 'せるB', type: 'サイキック・クリーチャー' }),
  multi: mk({ name: 'たしょく', civ: '光/水', power: '12000' }),
  mono: mk({ name: 'たんしょく', power: '12000', cost: '3' }),
  big: mk({ name: 'でかい', cost: '9' }),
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
function act(s: GameState, a: Action): GameState {
  const r = applyAction(s, a, reg);
  if (r.error) throw new Error(r.error);
  return r.state;
}
type P = { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number };
function settle(s: GameState): GameState {
  for (let i = 0; i < 40 && s.pending; i++) {
    const p = s.pending as P;
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: ['0'] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept: true });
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
/** サイキックの覚醒後の面を出す */
const back = (s: GameState, player: PlayerId, cardId: string) => {
  const iid = put(s, player, cardId, 'battle');
  s.cards[iid].flipped = true;
  return iid;
};
const attack = (s: GameState, attacker: string, target: unknown = { kind: 'player' }) => settle(act(s, { type: 'ATTACK', player: 0, attacker, target } as Action));

describe('裏面の文', () => {
  it('手動の行が残らない', () => {
    for (const c of Object.values(C)) expect([c.name, c.support, manualLines(c)]).toEqual([c.name, 'full', []]);
  });

  it('コストを支払わない召喚・詠唱だけを止める', () => {
    const s = newGame();
    back(s, 0, C.lock.id);
    const creature = put(s, 1, T.mono.id, 'hand');
    expect(freeCastLocked(s, reg, 1, creature, 'main')).toContain('召喚できません');
    expect(freeCastLocked(s, reg, 0, creature, 'main')).toBeNull();
    // 効果で「出す」のは止めない
    expect(entryBlocked(s, reg, 1, creature, false, true)).toBeNull();
  });

  it.each([['multi', true], ['mono', false]] as const)('3倍は多色相手のバトルだけ（%s）', (foe, wins) => {
    let s = newGame();
    const a = back(s, 0, C.triple.id);
    const d = put(s, 1, T[foe].id, 'battle');
    s.cards[d].tapped = true;
    s = attack(s, a, { kind: 'creature', iid: d });
    expect(s.cards[d].zone === 'graveyard').toBe(wins);
  });

  it('ループ覚醒で表に戻れる', () => {
    let s = newGame();
    const a = back(s, 0, C.sirius.id);
    expect(keywords(s, reg, a)).toMatchObject({ unblockable: true, cannotBeAttacked: true });
    s = settle(act(act(s, { type: 'END_TURN', player: 0 }), { type: 'END_TURN', player: 1 }));
    expect(s.cards[a].flipped).toBeFalsy();
  });

  it('見せた手札1枚ごとに、そのコスト以下を手札に戻す', () => {
    let s = newGame();
    const a = back(s, 0, C.jet.id);
    put(s, 0, T.mono.id, 'hand');
    const small = put(s, 1, T.mono.id, 'battle');
    const big = put(s, 1, T.big.id, 'battle');
    s = attack(s, a);
    expect(s.cards[small].zone).toBe('hand');
    // 引いた3枚（コスト9未満）と手札のコスト3では、コスト9は戻せない
    expect(s.cards[big].zone).toBe('battle');
  });

  it.each([true, false])('アンタップした光のハンターの数だけシールドを足す（タップしていた: %s）', (tapped) => {
    let s = newGame();
    const a = back(s, 0, C.mary.id);
    s.cards[a].tapped = tapped;
    s = settle(act(s, { type: 'END_TURN', player: 0 }));
    expect(s.players[0].zones.shield.length).toBe(tapped ? 1 : 0);
    expect(s.cards[a].tapped).toBe(false);
  });

  it('城：攻撃中だけ墓地の火の数だけ増える', () => {
    const s = newGame();
    put(s, 0, C.castle.id, 'battle');
    const a = put(s, 0, T.mono.id, 'battle');
    put(s, 0, SAMPLE_CARDS.find((x) => x.civilizations.includes('fire'))!.id, 'graveyard');
    const fire = 1;
    expect(power(s, reg, a)).toBe(12000);
    expect(power({ ...s, combat: { attacker: a, target: { kind: 'player' }, step: 'attack' } } as unknown as GameState, reg, a)).toBe(12000 + 3000 * fire);
  });

  it('バトルするかわりに相手を破壊する', () => {
    let s = newGame();
    const a = back(s, 0, C.rambul.id);
    const d = put(s, 1, T.multi.id, 'battle');
    s.cards[d].tapped = true;
    s = attack(s, a, { kind: 'creature', iid: d });
    expect([s.cards[a].zone, s.cards[d].zone]).toEqual(['battle', 'graveyard']);
  });

  it('墓地に置いたカードのコスト以下のサイキックを超次元から出す', () => {
    let s = newGame();
    const a = back(s, 0, C.pippi.id);
    const p = put(s, 0, T.cell.id, 'hyperspatial');
    s = attack(s, a);
    expect(s.cards[p].zone).toBe('battle');
  });

  it('2体目のドラゴンで龍解の条件を満たし、表向きの3枚がドラゴンならスピードアタッカー', () => {
    let s = newGame();
    const cond: Condition = { type: 'enteredRaceCountThisTurn', races: ['ドラゴン'], min: 2 };
    s.players[0].enteredNamesThisTurn = [T.dragon.name];
    expect(evalCondition(s, reg, 0, cond)).toBe(false);
    s.players[0].enteredNamesThisTurn = [T.dragon.name, T.dragon.name];
    expect(evalCondition({ ...s }, reg, 0, cond)).toBe(true);
    const a = back(s, 0, C.batorai.id);
    s.cards[a].third = true;
    const top = [0, 1, 2].map(() => put(s, 0, T.dragon.id, 'deck'));
    for (const x of top) s.players[0].zones.deck.push(...s.players[0].zones.deck.splice(s.players[0].zones.deck.indexOf(x), 1));
    s = attack(s, a);
    expect(top.map((x) => s.cards[x].zone)).toEqual(['battle', 'battle', 'battle']);
    expect(keywords(s, reg, top[0]).speedAttacker).toBe(true);
  });

  it('禁断クリーチャーが離れたら、相手が選んだシールドを墓地に置く', () => {
    let s = newGame();
    const a = put(s, 0, C.dokin.id, 'battle');
    s.cards[a].flipped = true;
    put(s, 0, T.mono.id, 'shield');
    const d = back(s, 1, C.rambul.id);
    s.cards[d].tapped = true;
    s = attack(s, a, { kind: 'creature', iid: d });
    expect(s.players[0].zones.shield.length).toBe(0);
  });

  it('パラレル解除のあるカードは、覚醒先がその面', () => {
    const c = mk(
      { name: 'すぷらっしゅ', type: 'サイキック・クリーチャー' },
      { name: 'ぼるけーの', type: 'サイキック・クリーチャー' },
      { name: 'ざ・ふぁいなる', type: 'サイキック・クリーチャー', abilities: ['パラレル解除（このクリーチャーがバトルゾーンを離れる時、かわりにこのクリーチャーを裏返し、その３体のうちの１体にする）'] },
    );
    expect(c.psychic!.back.name).toBe('ざ・ふぁいなる');
  });

  it('禁断解放したカードは、マナなどに行くと墓地に置かれる', () => {
    let s = newGame();
    const a = put(s, 0, C.forbidden.id, 'battle');
    s.cards[a].flipped = true;
    new Ctx(s, reg).moveCard(a, 'mana');
    s = settle(act(s, { type: 'END_TURN', player: 0 }));
    expect(s.cards[a].zone).toBe('graveyard');
  });
});
