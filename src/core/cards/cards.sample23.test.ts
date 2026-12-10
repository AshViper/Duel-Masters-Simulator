import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 例文23：手札のサイバー・カードを表向きにした数だけ召喚コストを少なくする（トワイライトMk.1 Type ホーガン）・
// 選んだプレイヤーのバトルゾーン・手札・墓地をすべて山札へ（LOVE＆ABYSS）・
// 山札をシャッフルして上を公開し、エレメントなら出す／呪文なら唱える（イチバンになってみせる！）・
// 山札から呪文を選び、シャッフル後に山札の一番上へ（ロジック・サークル）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type O = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (name: string, abilities: string[], o: O = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '水', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities });
const mk = (id: string, name: string, abilities: string[], o: O = {}) => convertOfficialCard({ id, detailUrl: '', faces: [face(name, abilities, o)] } as never);
const twin = (id: string, name: string, abilities: string[], spell: string[], o: O = {}, so: O = {}) =>
  convertOfficialCard({ id, detailUrl: '', faces: [face(name, abilities, o), face(`${name}の呪文`, spell, { type: '呪文', power: '', race: '', ...so })] } as never);

const SPELL = { type: '呪文', power: '', race: '' };
const ICHIBAN = ['自分の山札をシャッフルし、上から１枚を表向きにする。それがエレメントなら、出してもよい。呪文なら、コストを支払わずに唱えてもよい。'];
const C = {
  hogan: twin(
    's23-1',
    'ほーがん',
    ['W・ブレイカー', 'このクリーチャーを召喚する時、自分の手札から好きな枚数のサイバー・カードを表向きにしてもよい。こうして表向きにしたカード１枚につき、このクリーチャーの召喚コストを１少なくする。ただし、コストは０以下にはならない。'],
    ICHIBAN,
    { type: 'NEOクリーチャー', race: 'サイバー・コマンド', power: '8000', cost: '8' },
    { cost: '5' },
  ),
  abyss: mk('s23-2', 'らぶあびす', ['プレイヤーを１人選ぶ。そのプレイヤーはバトルゾーン、手札、墓地にある自身のカードをすべて山札に加えてシャッフルする。'], { ...SPELL, cost: '9', civ: '闇' }),
  ichiban: mk('s23-3', 'いちばん', ICHIBAN, { ...SPELL, cost: '5' }),
  logic: mk('s23-4', 'ろじっく', ['S・トリガー', '自分の山札を見る。その中から呪文を１枚選び、相手に見せてもよい。その後山札をシャッフルし、その呪文を山札の一番上に置く。'], { ...SPELL, civ: '光' }),
  cyber: mk('s23-5', 'さいばー', [], { race: 'サイバー・コマンド' }),
  cyberLord: mk('s23-6', 'さいばーろーど', [], { race: 'サイバーロード' }),
  plain: mk('s23-7', 'ふつう', []),
  rainbow: mk('s23-10', 'まな', [], { civ: '光/水/闇/火/自然' }),
  draw2: mk('s23-8', 'にまいひく', ['カードを２枚引く。'], SPELL),
  seed: mk('s23-9', 'たましーど', [], { type: 'タマシード', power: '' }),
  spellblue: twin(
    's23-11',
    'すぺるぶるー',
    ['S・トリガー', 'このクリーチャーが出た時、自分の山札をシャッフルし、その後、上から１枚目を表向きにする。そのカードが呪文なら、コストを支払わずに唱えてもよい。呪文でなければ、手札に加える。'],
    ['自分の山札の上から３枚まで、シールド化する。'],
    { race: 'リキッド・ピープル/ハンター', power: '2000', cost: '7' },
    { cost: '13', civ: '光' },
  ),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(C)]);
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
function settle(s: GameState, mode = 0, pick?: (c: string[]) => string[], accept = true): GameState {
  for (let i = 0; i < 30 && s.pending; i++) {
    const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number };
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: pick ? pick(p.candidates ?? []) : (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: [String(mode)] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept });
  }
  return s;
}
const newGame = () => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  for (const p of [0, 1] as PlayerId[]) for (const x of [...s.players[p].zones.hand]) new Ctx(s, reg).moveCard(x, 'deck');
  return s;
};
/** 山札を、指定したカードだけにする（シャッフルしても上が決まる） */
function deckOf(s: GameState, player: PlayerId, cardId: string, count = 5): void {
  for (const x of s.players[player].zones.deck) delete s.cards[x];
  s.players[player].zones.deck = [];
  for (let i = 0; i < count; i++) put(s, player, cardId, 'deck');
}
function play(s: GameState, player: PlayerId, cardId: string, mana: number, mode = 0, pick?: (c: string[]) => string[], accept = true): GameState {
  const iid = put(s, player, cardId, 'hand');
  for (let i = 0; i < mana; i++) s.cards[put(s, player, C.rainbow.id, 'mana')].tapped = false;
  return settle(act(s, { type: 'PLAY_CARD', player, iid }), mode, pick, accept);
}

describe('例文23', () => {
  it('すべて全自動で読める', () => {
    for (const c of [C.hogan, C.abyss, C.ichiban, C.logic]) expect(c.support, c.name).toBe('full');
  });

  it('ホーガン：手札のサイバー・カード（種族にサイバーを含む）1枚につき召喚コストが1少なくなる。自分自身とサイバーでないカードは数えない', () => {
    // サイバー3枚（サイバー・コマンド2・サイバーロード1）＋ふつう1 → 8-3=5
    const setup = () => {
      const s = newGame();
      put(s, 0, C.cyber.id, 'hand');
      put(s, 0, C.cyber.id, 'hand');
      put(s, 0, C.cyberLord.id, 'hand');
      put(s, 0, C.plain.id, 'hand');
      return s;
    };
    let s = play(setup(), 0, C.hogan.id, 5);
    expect(s.players[0].zones.battle.some((x) => s.cards[x].cardId === C.hogan.id)).toBe(true);
    expect(() => play(setup(), 0, C.hogan.id, 4)).toThrow();
  });

  it('ホーガン：コストは0以下にならない（最低1）', () => {
    const setup = () => {
      const s = newGame();
      for (let i = 0; i < 9; i++) put(s, 0, C.cyber.id, 'hand');
      return s;
    };
    const s = play(setup(), 0, C.hogan.id, 1);
    expect(s.players[0].zones.battle.some((x) => s.cards[x].cardId === C.hogan.id)).toBe(true);
    expect(() => play(setup(), 0, C.hogan.id, 0)).toThrow();
  });

  it('LOVE＆ABYSS：選んだプレイヤーのバトルゾーン・手札・墓地のカードがすべて山札に入る。マナ・シールドと選ばなかった側はそのまま', () => {
    let s = newGame();
    const oBattle = put(s, 1, C.plain.id, 'battle');
    const oHand = put(s, 1, C.plain.id, 'hand');
    const oGrave = put(s, 1, C.plain.id, 'graveyard');
    const oMana = put(s, 1, C.plain.id, 'mana');
    const mine = put(s, 0, C.plain.id, 'battle');
    const deck0 = s.players[1].zones.deck.length;
    s = play(s, 0, C.abyss.id, 9, 1);
    for (const x of [oBattle, oHand, oGrave]) expect(s.cards[x].zone).toBe('deck');
    expect(s.players[1].zones.deck.length).toBe(deck0 + 3);
    expect(s.cards[oMana].zone).toBe('mana');
    expect(s.cards[mine].zone).toBe('battle');
    // 自分を選ぶ：唱えた呪文自身は山札に入らず墓地へ
    s = newGame();
    const myHand = put(s, 0, C.plain.id, 'hand');
    const myGrave = put(s, 0, C.plain.id, 'graveyard');
    const before = s.players[0].zones.deck.length;
    s = play(s, 0, C.abyss.id, 9, 0);
    expect(s.cards[myHand].zone).toBe('deck');
    expect(s.cards[myGrave].zone).toBe('deck');
    expect(s.players[0].zones.deck.length).toBe(before + 2);
    expect(s.players[0].zones.graveyard.map((x) => s.cards[x].cardId)).toContain(C.abyss.id);
  });

  it('イチバンになってみせる！：上がクリーチャーなら出せる。断れば山札に残る', () => {
    let s = newGame();
    deckOf(s, 0, C.plain.id);
    s = play(s, 0, C.ichiban.id, 5);
    expect(s.players[0].zones.battle.filter((x) => s.cards[x].cardId === C.plain.id)).toHaveLength(1);
    s = newGame();
    deckOf(s, 0, C.plain.id);
    s = play(s, 0, C.ichiban.id, 5, 0, undefined, false);
    expect(s.players[0].zones.battle.filter((x) => s.cards[x].cardId === C.plain.id)).toHaveLength(0);
    expect(s.players[0].zones.deck).toHaveLength(5);
  });

  it('イチバンになってみせる！：クリーチャーでないエレメント（タマシード）も出せる', () => {
    let s = newGame();
    deckOf(s, 0, C.seed.id);
    s = play(s, 0, C.ichiban.id, 5);
    expect(s.players[0].zones.battle.filter((x) => s.cards[x].cardId === C.seed.id)).toHaveLength(1);
  });

  it('イチバンになってみせる！：上が呪文ならコストを支払わずに唱えられる', () => {
    let s = newGame();
    deckOf(s, 0, C.draw2.id);
    const hand0 = s.players[0].zones.hand.length;
    s = play(s, 0, C.ichiban.id, 5);
    // いちばん（手札→墓地）、にまいひく（山札→唱えて墓地）、2枚引く
    expect(s.players[0].zones.graveyard.map((x) => s.cards[x].cardId)).toContain(C.draw2.id);
    expect(s.players[0].zones.hand.length).toBe(hand0 + 2);
  });

  it('イチバンになってみせる！：上がツインパクトなら、出すか唱えるかを選べる', () => {
    // 出す（ホーガンのクリーチャー側）
    let s = newGame();
    deckOf(s, 0, C.hogan.id);
    s = play(s, 0, C.ichiban.id, 5, 0);
    expect(s.players[0].zones.battle.filter((x) => s.cards[x].cardId === C.hogan.id)).toHaveLength(1);
    // 唱える（呪文側＝もう一度イチバン。2回目もクリーチャー側を出す）
    s = newGame();
    deckOf(s, 0, C.hogan.id);
    let first = true;
    const iid = put(s, 0, C.ichiban.id, 'hand');
    for (let i = 0; i < 5; i++) put(s, 0, C.plain.id, 'mana');
    s = act(s, { type: 'PLAY_CARD', player: 0, iid });
    for (let i = 0; i < 30 && s.pending; i++) {
      const p = s.pending as { kind: string; player: PlayerId };
      s = act(s, p.kind === 'chooseMode' ? { type: 'RESPOND', player: p.player, selected: [first ? '1' : '0'] } : { type: 'RESPOND', player: p.player, accept: true });
      if (p.kind === 'chooseMode') first = false;
    }
    expect(s.players[0].zones.graveyard.map((x) => s.cards[x].cardId)).toContain(C.hogan.id);
    expect(s.players[0].zones.battle.filter((x) => s.cards[x].cardId === C.hogan.id)).toHaveLength(1);
  });

  it('ロジック・サークル：山札から呪文を1枚選び、シャッフルの後でその呪文が山札の一番上になる', () => {
    let s = newGame();
    const spell = put(s, 0, C.draw2.id, 'deck');
    // 呪文を山札の一番下へ動かしておく
    const deck = s.players[0].zones.deck;
    deck.splice(deck.indexOf(spell), 1);
    deck.unshift(spell);
    const n = deck.length;
    s = play(s, 0, C.logic.id, 1, 0, (c) => {
      expect(c).toEqual([spell]);
      return c;
    });
    expect(s.players[0].zones.deck).toHaveLength(n);
    expect(s.players[0].zones.deck[n - 1]).toBe(spell);
    expect(s.cards[spell].faceUp).toBe(false);
  });

  it('インビンシブル・オーラ：山札の上から3枚まで（0〜3枚を選んで）シールド化する', () => {
    expect(C.spellblue.support).toBe('full');
    // 選択肢は多い順（'0' が3枚、'3' が0枚）
    for (const [mode, added] of [[0, 3], [1, 2], [3, 0]] as const) {
      let s = newGame();
      const shields = s.players[0].zones.shield.length;
      const deck = s.players[0].zones.deck.length;
      const iid = put(s, 0, C.spellblue.id, 'hand');
      for (let i = 0; i < 13; i++) s.cards[put(s, 0, C.rainbow.id, 'mana')].tapped = false;
      s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid, side: 'twin' }), mode);
      expect(s.players[0].zones.shield.length).toBe(shields + added);
      expect(s.players[0].zones.deck.length).toBe(deck - added);
    }
  });

  it('アクア・スペルブルー：出た時、山札の上を公開して呪文なら唱えられ、呪文でなければ手札に加える', () => {
    // 呪文でない → 手札へ
    let s = newGame();
    deckOf(s, 0, C.plain.id);
    s = play(s, 0, C.spellblue.id, 7);
    expect(s.players[0].zones.hand.map((x) => s.cards[x].cardId)).toEqual([C.plain.id]);
    expect(s.players[0].zones.deck).toHaveLength(4);
    // 呪文 → 唱える（2枚引く）
    s = newGame();
    deckOf(s, 0, C.draw2.id);
    s = play(s, 0, C.spellblue.id, 7);
    expect(s.players[0].zones.graveyard.map((x) => s.cards[x].cardId)).toContain(C.draw2.id);
    expect(s.players[0].zones.hand).toHaveLength(2);
    // 呪文を唱えなければ、手札には加えず山札の上に残る
    s = newGame();
    deckOf(s, 0, C.draw2.id);
    s = play(s, 0, C.spellblue.id, 7, 0, undefined, false);
    expect(s.players[0].zones.hand).toHaveLength(0);
    expect(s.players[0].zones.deck).toHaveLength(5);
  });
});
