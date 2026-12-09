import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 例文22：手札のカードを表向きにしてマナでアンタップ（覇道の決闘）・手札を捨ててから1回選ぶ（轟速 ザ・ダラー）・
// 相手のエレメントが手札以外から出た時に破壊（轟速 ザ・ドック）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type O = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (name: string, abilities: string[], o: O = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '火', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities });
const mk = (id: string, name: string, abilities: string[], o: O = {}) => convertOfficialCard({ id, detailUrl: '', faces: [face(name, abilities, o)] } as never);
const twin = (id: string, name: string, abilities: string[], spell: string[], o: O = {}, so: O = {}) =>
  convertOfficialCard({ id, detailUrl: '', faces: [face(name, abilities, o), face(`${name}の呪文`, spell, { type: '呪文', power: '', race: '', ...so })] } as never);

const DOLLAR = ['自分の手札を１枚捨て、次の中から１回選ぶ。', '▶カードを２枚引く。', '▶相手のパワー7000以下のクリーチャーを１体選び、破壊する。'];
const C = {
  duel: mk('s22-1', '覇道の決闘', ['このカードを自分の手札からマナゾーンに置いた時、自分の手札にあるソニック・コマンド・カードを１枚、表向きにしてもよい。そうしたら、このカードをアンタップする。'], { type: '呪文', power: '', race: 'ソニック・コマンド・ワード', cost: '6', civ: '水/火/自然' }),
  dollar: twin('s22-2', '轟速 ザ・ダラー', ['スマッシュ・バースト'], DOLLAR, { race: 'ソニック・コマンド/侵略者', power: '3000', cost: '3' }, { cost: '2' }),
  dollarSpell: mk('s22-3', 'だらー呪文', DOLLAR, { type: '呪文', power: '', race: '', cost: '2' }),
  dock: mk('s22-4', '轟速 ザ・ドック', ['スピードアタッカー', '相手のエレメントが手札以外から出た時、そのエレメントを破壊する。'], { race: 'ソニック・コマンド/侵略者/フュージョナー', power: '3000', cost: '3' }),
  sonic: mk('s22-5', 'そにっく', [], { race: 'ソニック・コマンド' }),
  plain: mk('s22-6', 'ふつう', []),
  big: mk('s22-7', 'おおきい', [], { power: '8000' }),
  mid: mk('s22-8', 'なか', [], { power: '7000' }),
  revive: mk('s22-9', 'よみがえり', ['自分の墓地からクリーチャーを1体出す。'], { type: '呪文', power: '', race: '' }),
  seed: mk('s22-10', 'たましーど', [], { type: 'タマシード', power: '' }),
  redmud: mk('s22-12', 'れっどまっど', ['このクリーチャーが出た時、自分の山札の上から１枚をマナゾーンに置く。その後、そのカードよりコストが小さい相手のエレメントを１つ選び、破壊してもよい。'], { power: '8000', cost: '5' }),
  c4: mk('s22-13', 'こすと4', [], { cost: '4' }),
  c3: mk('s22-14', 'こすと3', [], { cost: '3' }),
  seedRevive: mk('s22-11', 'たましーど蘇生', ['自分の墓地からエレメントを1つ選び、バトルゾーンに出す。'], { type: '呪文', power: '', race: '' }),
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
function settle(s: GameState, mode = 0, pick?: (c: string[]) => string[]): GameState {
  for (let i = 0; i < 30 && s.pending; i++) {
    const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number };
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: pick ? pick(p.candidates ?? []) : (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: [String(mode)] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept: true });
  }
  return s;
}
const newGame = () => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  // 手札を空にして、捨てるカードを決めやすくする
  for (const p of [0, 1] as PlayerId[]) for (const x of [...s.players[p].zones.hand]) new Ctx(s, reg).moveCard(x, 'deck');
  return s;
};
function play(s: GameState, player: PlayerId, cardId: string, mana: number, mode = 0, pick?: (c: string[]) => string[]): GameState {
  const iid = put(s, player, cardId, 'hand');
  for (let i = 0; i < mana; i++) put(s, player, C.plain.id, 'mana');
  return settle(act(s, { type: 'PLAY_CARD', player, iid }), mode, pick);
}

describe('例文22', () => {
  it('すべて全自動で読める', () => {
    expect(C.seedRevive.support).toBe('full');
    for (const c of [C.duel, C.dollar, C.dollarSpell, C.dock]) expect(c.support, c.name).toBe('full');
  });

  it('覇道の決闘：手札にソニック・コマンドがあれば、マナに置いた時アンタップする。なければタップのまま', () => {
    for (const has of [true, false]) {
      let s = newGame();
      if (has) put(s, 0, C.sonic.id, 'hand');
      else put(s, 0, C.plain.id, 'hand');
      const d = put(s, 0, C.duel.id, 'hand');
      s.phase = 'charge';
      s = settle(act(s, { type: 'CHARGE_MANA', player: 0, iid: d }));
      expect(s.cards[d].zone).toBe('mana');
      expect(s.cards[d].tapped).toBe(!has);
    }
  });

  it('ザ・ダラー：手札を1枚捨ててから、2枚引くか、パワー7000以下を破壊するかを1回選ぶ', () => {
    // 引く
    let s = newGame();
    const discard = put(s, 0, C.plain.id, 'hand');
    const hand0 = s.players[0].zones.hand.length;
    s = play(s, 0, C.dollarSpell.id, 2, 0);
    expect(s.cards[discard].zone).toBe('graveyard');
    expect(s.players[0].zones.hand.length).toBe(hand0 - 1 + 2);
    // 破壊（7000は破壊できる・8000は候補にない）
    s = newGame();
    put(s, 0, C.plain.id, 'hand');
    const mid = put(s, 1, C.mid.id, 'battle');
    const big = put(s, 1, C.big.id, 'battle');
    s = play(s, 0, C.dollarSpell.id, 2, 1);
    expect(s.cards[mid].zone).toBe('graveyard');
    expect(s.cards[big].zone).toBe('battle');
  });

  it('ザ・ドック：相手のクリーチャーが手札以外から出たら破壊する。手札から出たら破壊しない', () => {
    let s = newGame();
    put(s, 0, C.dock.id, 'battle');
    s.activePlayer = 1;
    const fromHand = put(s, 1, C.plain.id, 'hand');
    s = settle(act(s, { type: 'PLAY_CARD', player: 1, iid: (put(s, 1, C.plain.id, 'mana'), fromHand) }));
    expect(s.cards[fromHand].zone).toBe('battle');
    const dead = put(s, 1, C.mid.id, 'graveyard');
    s = play(s, 1, C.revive.id, 1, 0, (c) => c.filter((x) => x === dead));
    expect(s.cards[dead].zone).toBe('graveyard');
    expect(s.players[1].zones.battle).toContain(fromHand);
  });

  it('ザ・ドック：クリーチャーでないエレメント（タマシード）が手札以外から出ても破壊する。自分のエレメントは破壊しない', () => {
    let s = newGame();
    put(s, 0, C.dock.id, 'battle');
    const own = put(s, 0, C.seed.id, 'graveyard');
    s = play(s, 0, C.seedRevive.id, 1);
    expect(s.cards[own].zone).toBe('battle');
    s.activePlayer = 1;
    const seed = put(s, 1, C.seed.id, 'graveyard');
    s = play(s, 1, C.seedRevive.id, 1);
    expect(s.cards[seed].zone).toBe('graveyard');
    expect(s.players[1].zones.battle).not.toContain(seed);
  });

  it('レッドマッド：山札の上をマナに置き、そのカードよりコストが小さい相手のエレメントだけ破壊できる', () => {
    expect(C.redmud.support).toBe('full');
    let s = newGame();
    const top = put(s, 0, C.c4.id, 'deck');
    const ok = put(s, 1, C.c3.id, 'battle');
    const ng = put(s, 1, C.c4.id, 'battle');
    s = play(s, 0, C.redmud.id, 5, 0, (c) => { expect(c).not.toContain(ng); return c.slice(0, 1); });
    expect(s.cards[top].zone).toBe('mana');
    expect(s.cards[ok].zone).toBe('graveyard');
    expect(s.cards[ng].zone).toBe('battle');
  });
});
