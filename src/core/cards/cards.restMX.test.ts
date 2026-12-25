import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { getLegalActions } from '../engine/legal';
import { power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_MX } from './officialRestMX';
import { buildRegistry } from './registry';
import type { CardDefinition, ZoneName } from './types';

// エンジンに仕組みを足して自動化した文（officialRestMX.ts）
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: ability });
const card = (...faces: ReturnType<typeof face>[]) => convertOfficialCard({ id: `mxt-${no++}`, detailUrl: '', faces } as never);
const c = (name: string, ability: string | string[] = [], o: F = {}) => card(face(name, [ability].flat(), o));
const spell = (name: string, ability: string, o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });
const line = (re: RegExp) => Object.keys(REST_MX).find((k) => re.test(k))!;

const T = {
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000', cost: '7' }),
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  toBattle: c('でる', line(/かわりに出す。$/)),
  toMana: c('まなへ', line(/自分のマナゾーンに置いてもよい。$/)),
  wipe: spell('すてさせる', '相手は自身の手札をすべて捨てる。'),
  doubler: c('にばい', line(/^各ターンに一度/)),
  drawer: c('ひく', 'このクリーチャーが出た時、カードを1枚引く。'),
  atkDraw: c('こうひく', 'このクリーチャーが攻撃する時、カードを1枚引く。'),
  atkDouble: spell('こうにばい', line(/攻撃することによって/)),
  weapon2: card(face('にど剣', [line(/２度攻撃していた/)], { type: 'ドラグハート・ウエポン', power: '' }), face('にど龍', [], { type: 'ドラグハート・クリーチャー', power: '6000' })),
  demonWake: card(face('めざめ', [line(/^覚醒-ターン中/)], { type: 'サイキック・クリーチャー' }), face('めざめた', [], { type: 'サイキック・クリーチャー', power: '8000' })),
  demon: c('あくま', [], { race: 'デーモン・コマンド' }),
  plus8: c('りゅう8', line(/ドラゴンすべてのコストを８/)),
  drg: c('ちびりゅう', [], { race: 'アーマード・ドラゴン' }),
  toManaJudge: c('ジャッジまな', line(/見せたカードを自分の山札の一番下/)),
  judge: spell('ジャッジ', '相手とガチンコ・ジャッジする。自分が勝ったら、カードを1枚引く。'),
  wall: c('かべ', ['ブロッカー', 'ブロック中、このクリーチャーは破壊されない。']),
  mecha: c('めか', [], { race: 'グレートメカオー' }),
  weak: c('よわい', [], { power: '2000' }),
  bio: c('バイオ', line(/^バイオ・T：自分のグレートメカオー/)),
};
const all: CardDefinition[] = [...SAMPLE_CARDS, ...Object.values(T)];
const reg = buildRegistry(all);
const filler = Array.from({ length: 40 }, () => T.body.id);

function put(s: GameState, player: PlayerId, cardId: string, zone: ZoneName): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  new Ctx(s, reg).moveCard(iid, zone);
  s.cards[iid].enteredTurn = 0;
  return iid;
}
/** 山札の一番上に置く */
function top(s: GameState, player: PlayerId, cardId: string): string {
  const iid = put(s, player, cardId, 'deck');
  const deck = s.players[player].zones.deck;
  deck.splice(deck.indexOf(iid), 1);
  deck.push(iid);
  return iid;
}
function act(s: GameState, a: Action): GameState {
  const r = applyAction(s, a, reg);
  if (r.error) throw new Error(r.error);
  return r.state;
}
function settle(s: GameState, block = false): GameState {
  for (let i = 0; i < 80 && s.pending; i++) {
    const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number };
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: ['0'] });
    else if (p.kind === 'block') s = act(s, { type: 'RESPOND', player: p.player, selected: block ? (p.candidates ?? []).slice(0, 1) : [] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept: true });
  }
  return s;
}
function game(): GameState {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  s.turn = 3;
  for (const p of [0, 1] as PlayerId[]) {
    for (let i = 0; i < 8; i++) put(s, p, T.mana.id, 'mana');
    for (const x of s.players[p].zones.mana) s.cards[x].tapped = false;
  }
  return s;
}
const play = (s: GameState, iid: string) => settle(act(s, getLegalActions(s, reg, 0).find((a) => a.type === 'PLAY_CARD' && a.iid === iid)!));
const attackPlayer = (s: GameState, iid: string, block = false) =>
  settle(act(s, getLegalActions(s, reg, 0).find((a) => a.type === 'ATTACK' && a.attacker === iid && a.target.kind === 'player')!), block);

describe('足した仕組みがエンジンで動く', () => {
  it('定義を使うカードはすべて手動にならない', () => {
    expect(Object.values(T).filter((d) => d.support !== 'full' && d.support !== 'vanilla').map((d) => d.name)).toEqual([]);
  });

  it('手札から捨てられるかわりに出す／マナゾーンに置く', () => {
    let s = game();
    const a = put(s, 1, T.toBattle.id, 'hand');
    const b = put(s, 1, T.toMana.id, 'hand');
    s = play(s, put(s, 0, T.wipe.id, 'hand'));
    expect(s.cards[a].zone).toBe('battle');
    expect(s.cards[b].zone).toBe('mana');
    expect(s.players[1].zones.abyss).toEqual([]);
  });

  it('出た時の能力を2度トリガーする（各ターンに一度）', () => {
    let s = game();
    put(s, 0, T.doubler.id, 'battle');
    const x = put(s, 0, T.drawer.id, 'hand');
    const y = put(s, 0, T.drawer.id, 'hand');
    let before = s.players[0].zones.hand.length;
    s = play(s, x);
    expect(s.players[0].zones.hand.length).toBe(before - 1 + 2);
    before = s.players[0].zones.hand.length;
    s = play(s, y);
    expect(s.players[0].zones.hand.length).toBe(before - 1 + 1);
  });

  it('このターン、攻撃による能力を2度トリガーする', () => {
    let s = game();
    const a = put(s, 0, T.atkDraw.id, 'battle');
    s = play(s, put(s, 0, T.atkDouble.id, 'hand'));
    const before = s.players[0].zones.hand.length;
    s = attackPlayer(s, a);
    expect(s.players[0].zones.hand.length).toBe(before + 2);
  });

  it('装備クリーチャーが2度攻撃したターンの終わりに龍解する', () => {
    let s = game();
    const a = put(s, 0, T.body.id, 'battle');
    const w = put(s, 0, T.weapon2.id, 'battle');
    s.cards[w].equippedTo = a;
    s = attackPlayer(s, a);
    s.cards[a].tapped = false;
    s = attackPlayer(s, a);
    s = settle(act(s, { type: 'END_TURN', player: 0 }));
    expect(s.cards[w].flipped).toBe(true);
  });

  it('デーモン・コマンドが破壊されたターンの終わりに覚醒する', () => {
    let s = game();
    const p = put(s, 0, T.demonWake.id, 'battle');
    const d = put(s, 0, T.demon.id, 'battle');
    new Ctx(s, reg).moveCard(d, 'graveyard');
    s.cards[d].destroyedTurn = s.turn;
    s = settle(act(s, { type: 'END_TURN', player: 0 }));
    expect(s.cards[p].flipped).toBe(true);
  });

  it('ガチンコ・ジャッジのコストを増やし、見せたカードをマナゾーンに置く', () => {
    let s = game();
    put(s, 0, T.plus8.id, 'battle');
    put(s, 0, T.toManaJudge.id, 'battle');
    const spellIid = put(s, 0, T.judge.id, 'hand');
    const mine = top(s, 0, T.drg.id);
    top(s, 1, T.big.id);
    const before = s.players[0].zones.hand.length;
    s = play(s, spellIid);
    // 1+8 >= 7 で勝って1枚引く
    expect(s.players[0].zones.hand.length).toBe(before - 1 + 1);
    expect(s.cards[mine].zone).toBe('mana');
  });

  it('ブロック中は破壊されない', () => {
    let s = game();
    const a = put(s, 0, T.big.id, 'battle');
    const w = put(s, 1, T.wall.id, 'battle');
    s = attackPlayer(s, a, true);
    expect(s.cards[w].zone).toBe('battle');
  });

  it('バイオ・T：攻撃してバトルする時に捨ててパワーを上げる', () => {
    let s = game();
    const a = put(s, 0, T.mecha.id, 'battle');
    const foe = put(s, 1, T.weak.id, 'battle');
    s.cards[foe].tapped = true;
    const b = put(s, 0, T.bio.id, 'hand');
    s = settle(act(s, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'creature', iid: foe } }));
    expect(s.cards[b].zone).toBe('graveyard');
    expect(power(s, reg, a)).toBeGreaterThanOrEqual(2500);
  });
});
