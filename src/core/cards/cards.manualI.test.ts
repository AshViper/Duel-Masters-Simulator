import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { manualLines } from '../../ui/components/CardDetail';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// officialManualI.ts の文（再録の言い回し違い）
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { name: string; abilities: string[]; civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (f: F) => ({ ...base, name: f.name, race: f.race ?? 'テスト', civilization: f.civ ?? '闇', type: f.type ?? 'クリーチャー', power: f.power ?? '1000', cost: f.cost ?? '1', abilities: f.abilities });
let no = 0;
const mk = (...faces: F[]) => convertOfficialCard({ id: `of-${no++}`, detailUrl: '', faces: faces.map(face) } as never);

const c = (name: string, ability: string | string[], o: Partial<F> = {}) => mk({ name, abilities: [ability].flat(), ...o });
const spell = (name: string, ability: string | string[], o: Partial<F> = {}) => c(name, ability, { type: '呪文', power: '', ...o });
const C = {
  musha: c('ボルメテウス・武者・ドラゴン', 'このクリーチャーが攻撃する時、自分のシールドを１枚、墓地に置いてもよい。そうした場合、相手のパワー6000以下のクリーチャーを１体破壊する。', { power: '7000' }),
  yamato: c('ボルシャック・大和・ドラゴン', '《ボルメテウス・武者・ドラゴン》の能力によって、相手のパワー6000以下のクリーチャーを破壊する時、かわりに相手のパワー12000以下のクリーチャーを１体破壊する。'),
  quake: spell('じしん', ['自分のマナゾーンにあるカードを好きな枚数タップする。', 'こうしてタップした枚数を1000倍した数以下のパワーを持ち、「飛行」を持たないクリーチャーをすべて破壊する。', 'こうしてタップした枚数４枚につき、各プレイヤーは自身のシールドを１つブレイクする。']),
  spiner: c('すぱいなー', ['このクリーチャーがバトルゾーンに出た時、次の能力を３回行う。', '相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーを－3000する。（パワー０以下のクリーチャーは破壊される）']),
  virginia: c('ゔぃるじにあ', 'このクリーチャーが出た時、クリーチャーを１体、自分の墓地から手札に戻す。そのクリーチャーが進化クリーチャーで、このクリーチャーと同じ種族を１つでも持っていれば、出してもよい。', { race: 'パラサイトワーム' }),
  dead: c('しんだ', [], { race: 'テスト' }),
  johnny: c('じょにー', '自分の、ジョーカーズとマナゾーンにあるジョーカーズ・カードが合計５つ以上なら、このクリーチャーはブロックされず、攻撃の後、相手のシールドとクリーチャーがなければ、自分はゲームに勝つ。', { race: 'ジョーカーズ' }),
  joker: c('じょーかー', [], { race: 'ジョーカーズ' }),
};
const T = { mana: c('まな', [], { civ: '光/水/闇/火/自然' }), weak: c('よわい', [], { power: '1000' }), mid: c('ちゅう', [], { power: '12000' }), big: c('でかい', [], { power: '13000' }) };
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
const zone = (s: GameState, iid: string) => s.cards[iid].zone;

describe('officialManualI', () => {
  it('どのカードにも手動の行が残らない', () => {
    for (const card of Object.values(C)) expect(manualLines(card), card.name).toEqual([]);
  });
  it('大和：武者の攻撃時の破壊がパワー12000以下になる', () => {
    const s = newGame();
    put(s, 0, C.yamato.id, 'battle');
    const m = put(s, 0, C.musha.id, 'battle');
    put(s, 0, T.weak.id, 'shield');
    const mid = put(s, 1, T.mid.id, 'battle');
    const big = put(s, 1, T.big.id, 'battle');
    const r = settle(act(s, { type: 'ATTACK', player: 0, attacker: m, target: { kind: 'player' } } as Action));
    expect(zone(r, mid)).toBe('graveyard');
    expect(zone(r, big)).toBe('battle');
  });
  it('地震：タップした枚数で破壊し、4枚につきシールドをブレイク', () => {
    const s = newGame();
    const weak = put(s, 1, T.weak.id, 'battle');
    for (const p of [0, 1] as PlayerId[]) put(s, p, T.weak.id, 'shield');
    const { s: r } = play(s, C.quake.id);
    expect(zone(r, weak)).toBe('graveyard');
    expect(r.players[0].zones.shield).toHaveLength(0);
    expect(r.players[1].zones.shield).toHaveLength(0);
  });
  it('スパイナー：-3000を3回', () => {
    const s = newGame();
    const weak = put(s, 1, T.weak.id, 'battle');
    const { s: r } = play(s, C.spiner.id);
    expect(zone(r, weak)).toBe('graveyard');
  });
  it('ヴィルジニア：墓地から手札に戻す（進化でなければ出ない）', () => {
    const s = newGame();
    const dead = put(s, 0, C.dead.id, 'graveyard');
    const { s: r } = play(s, C.virginia.id);
    expect(zone(r, dead)).toBe('hand');
  });
  it('ジョニー：ジョーカーズ5体で、何もない相手を攻撃した後に勝つ', () => {
    const s = newGame();
    const j = put(s, 0, C.johnny.id, 'battle');
    for (let i = 0; i < 4; i++) put(s, 0, C.joker.id, 'mana');
    const r = settle(act(s, { type: 'ATTACK', player: 0, attacker: j, target: { kind: 'player' } } as Action));
    expect(r.winner).toBe(0);
  });
});
