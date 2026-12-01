import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { keywords, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 例文20：次の中から2回選ぶ（同じものを選んでもよい）：山札の上から1枚目をタップしてマナ・コスト5以下をマナから出す・このターン、パワー+3000と攻撃（決断の呪文）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type O = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (name: string, abilities: string[], o: O = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities });
const mk = (id: string, name: string, abilities: string[], o: O = {}) => convertOfficialCard({ id, detailUrl: '', faces: [face(name, abilities, o)] } as never);

const DECISION = '次の中から２回選ぶ。（同じものを選んでもよい）\n▶自分の山札の上から１枚目を、タップしてマナゾーンに置く。\n▶コスト５以下のクリーチャーを１体、自分のマナゾーンからバトルゾーンに出す。\n▶このターン、自分のクリーチャー１体はパワーを+3000され、タップまたはアンタップしているクリーチャーを攻撃できる。';

const C = {
  decision: mk('s20-1', 'テスト決断', [DECISION], { type: '呪文', power: '', race: '' }),
  low: mk('s20-2', 'ちいさいの', [], { cost: '3', power: '2000' }),
  mine: mk('s20-3', 'じぶんの', [], { power: '2000' }),
  dark: mk('s20-4', 'やみ', []),
  water: mk('s20-6', 'みず', [], { civ: '水' }),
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
/** 選択肢は modes の順に選び、対象は prefer を優先して選ぶ（なければ先頭の候補）、それ以外ははい */
function resolve(s: GameState, modes: string[], prefer?: string): GameState {
  const q = [...modes];
  for (let i = 0; i < 30 && s.pending; i++) {
    const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number };
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: [...(p.candidates ?? [])].sort((a, b) => Number(b === prefer) - Number(a === prefer)).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: [q.shift() ?? '0'] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept: true });
  }
  return s;
}
const newGame = () => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  return s;
};

describe('例文20：次の中から2回選ぶ（決断の呪文）', () => {
  it('すべて全自動で読める', () => {
    expect(C.decision.support).toBe('full');
  });

  it('同じものを2回選べる：山札の上から1枚目をタップしてマナゾーンに2回置く', () => {
    let s = newGame();
    put(s, 0, C.dark.id, 'mana');
    const sp = put(s, 0, C.decision.id, 'hand');
    const top2 = [s.players[0].zones.deck.at(-1)!, s.players[0].zones.deck.at(-2)!];
    const mana = s.players[0].zones.mana.length;
    s = act(s, { type: 'PLAY_CARD', player: 0, iid: sp });
    expect(s.pending).toMatchObject({ kind: 'chooseMode', player: 0 });
    s = resolve(s, ['0', '0']);
    expect(s.players[0].zones.mana.length).toBe(mana + 2);
    expect(s.cards[top2[0]].zone).toBe('mana');
    expect(s.cards[top2[0]].tapped).toBe(true);
    expect(s.cards[top2[1]].zone).toBe('mana');
  });

  it('コスト5以下のクリーチャーを自分のマナゾーンからバトルゾーンに出す。このターン、パワー+3000と攻撃', () => {
    let s = newGame();
    put(s, 0, C.dark.id, 'mana');
    const low = put(s, 0, C.low.id, 'mana');
    const mine = put(s, 0, C.mine.id, 'battle');
    const sp = put(s, 0, C.decision.id, 'hand');
    s = act(s, { type: 'PLAY_CARD', player: 0, iid: sp });
    s = resolve(s, ['2', '1'], low);
    expect(s.cards[low].zone).toBe('battle');
    expect(power(s, reg, mine)).toBe(5000);
    expect(keywords(s, reg, mine).attackUntapped).toBe(true);
  });

  it('パワー+3000と攻撃は1体を1回だけ選ぶ（同じ1体に両方がつく）', () => {
    let s = newGame();
    put(s, 0, C.dark.id, 'mana');
    const a = put(s, 0, C.mine.id, 'battle');
    const b = put(s, 0, C.mine.id, 'battle');
    const sp = put(s, 0, C.decision.id, 'hand');
    s = act(s, { type: 'PLAY_CARD', player: 0, iid: sp });
    s = act(s, { type: 'RESPOND', player: 0, selected: ['2'] });
    expect(s.pending).toMatchObject({ kind: 'selectCards', candidates: [a, b] });
    s = act(s, { type: 'RESPOND', player: 0, selected: [b] });
    expect(s.pending).toMatchObject({ kind: 'chooseMode' });
    expect(power(s, reg, b)).toBe(5000);
    expect(power(s, reg, a)).toBe(2000);
    expect(keywords(s, reg, b).attackUntapped).toBe(true);
    expect(keywords(s, reg, a).attackUntapped).toBeFalsy();
  });
});

describe('手動で手札からバトルゾーンに出す時もマナを払う', () => {
  const saga = mk('s20-5', '絶望神サガ（テスト）', [], { civ: '水/闇', race: 'ゴッド/オリジン', cost: '3' });
  const reg2 = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), saga]);
  const put2 = (s: GameState, cardId: string, zone: ZoneName, owner: PlayerId = 0) => {
    const iid = `t${s.nextIid++}`;
    s.cards[iid] = { iid, cardId, owner, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
    s.players[owner].zones.deck.unshift(iid);
    new Ctx(s, reg2).moveCard(iid, zone);
    s.cards[iid].enteredTurn = 0;
    return iid;
  };
  const game = () => createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg2);

  it('マナが足りなければ出せない', () => {
    const s = game();
    s.phase = 'main';
    put2(s, C.dark.id, 'mana');
    put2(s, C.water.id, 'mana');
    const sg = put2(s, saga.id, 'hand');
    const r = applyAction(s, { type: 'MANUAL_MOVE', player: 0, iid: sg, to: 'battle' }, reg2);
    expect(r.error).toMatch(/マナが足りません/);
    expect(s.cards[sg].zone).toBe('hand');
  });

  it('マナが足りれば、マナを払ってバトルゾーンに出す', () => {
    let s = game();
    s.phase = 'main';
    put2(s, C.dark.id, 'mana');
    put2(s, C.water.id, 'mana');
    put2(s, C.dark.id, 'mana');
    const sg = put2(s, saga.id, 'hand');
    const r = applyAction(s, { type: 'MANUAL_MOVE', player: 0, iid: sg, to: 'battle' }, reg2);
    expect(r.error).toBeUndefined();
    s = r.state;
    expect(s.cards[sg].zone).toBe('battle');
    expect(s.players[0].zones.mana.every((m) => s.cards[m].tapped)).toBe(true);
  });
});
