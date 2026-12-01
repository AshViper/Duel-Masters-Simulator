import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { canPlay, canPlayAlt, effectiveCost } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 例文18：ツインパクトをマナに置いた時アンタップ（コンダマ）・はじめて捨てた呪文を唱える（チェンジザ）・好きな数を墓地から手札へ（オルゼキア）・
// マナのツインパクトはすべての文明（ミノガミ）・呪文とオーラのコスト軽減（プロト・コア）・輪廻∞（バラギアラ）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type O = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (name: string, abilities: string[], o: O = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities });
const mk = (id: string, name: string, abilities: string[], o: O = {}) => convertOfficialCard({ id, detailUrl: '', faces: [face(name, abilities, o)] } as never);
const twin = (id: string, name: string, abilities: string[], spell: string[], o: O = {}, so: O = {}) =>
  convertOfficialCard({ id, detailUrl: '', faces: [face(name, abilities, o), face(`${name}の呪文`, spell, { type: '呪文', power: '', race: '', ...so })] } as never);
const spell = (id: string, text: string, cost = '1') => mk(id, id, [text], { type: '呪文', power: '', race: '', cost });

const C = {
  kondama: mk('s18-1', 'コンダマ', ['ツインパクトカードを自分のマナゾーンに置いた時、自分のマナゾーンにあるカードを１枚アンタップする。'], { civ: '自然' }),
  changeza: mk('s18-2', '龍装艦 チェンジザ', ['各ターン、コスト５以下の呪文を自分の手札からはじめて捨てた時、その呪文をコストを支払わずに唱えてもよい。'], { civ: '水' }),
  orzekia: spell('s18-3', '好きな数のクリーチャーを、自分の墓地から手札に戻す。'),
  minogami: mk('s18-4', '虹出づる繭 ミノガミ', ['自分のマナゾーンにあるツインパクトカードを、すべての文明のカードとして扱う。'], { civ: '自然' }),
  proto: mk('s18-5', 'プロト・コア', ['自分の呪文を唱えるコストまたはオーラを使うコストを最大２少なくする。ただし、コストは０以下にはならない。']),
  baragiara: twin(
    's18-6',
    '天地命動 バラギアラ',
    ['輪廻∞：このカードの呪文側を、バトルゾーンに置いたまま唱えてもよい（コストは支払う）。そうした時、バトルゾーンにある自分の《天地命動 バラギアラ》１体につき、自分の山札の上から１枚をマナゾーンに置く。'],
    ['カードを１枚引く。'],
    { civ: '自然', cost: '8' },
    { civ: '自然', cost: '3' },
  ),
  tw: twin('s18-7', 'ついん', [], ['カードを１枚引く。'], { civ: '光' }, { civ: '光' }),
  discard: spell('s18-8', '自分の手札をすべて捨てる。'),
  draw: spell('s18-9', 'カードを1枚引く。', '5'),
  aura: mk('s18-10', 'おーら', [], { type: 'オレガ・オーラ', power: '', cost: '4' }),
  needFire: mk('s18-11', 'ひのこ', [], { civ: '火', cost: '1' }),
  dark: mk('s18-12', 'やみ', []),
  nature: mk('s18-13', 'しぜん', [], { civ: '自然' }),
  free: spell('s18-22', '自分の手札から、カードを1枚コストを支払わずに使ってもよい。'),
  map: convertOfficialCard({ id: 's18-21', detailUrl: '', faces: [face('レレディ・バ・グーバ / ツインパクト・マップ', [], { civ: '自然', cost: '1' }), { ...face('レレディ・バ・グーバ / ツインパクト・マップ', [], { type: '呪文', power: '', race: '', civ: '' }), cost: '' }] } as never),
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
function settle(s: GameState, accept = true): GameState {
  for (let i = 0; i < 30 && s.pending; i++) {
    const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number };
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else s = act(s, { type: 'RESPOND', player: p.player, accept });
  }
  return s;
}
const newGame = () => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  return s;
};

describe('例文18', () => {
  it('すべて全自動で読める', () => {
    for (const c of [C.kondama, C.changeza, C.orzekia, C.minogami, C.proto, C.baragiara]) expect(c.support, c.name).toBe('full');
  });

  it('コンダマ：ツインパクトをマナゾーンに置くと、マナを1枚アンタップする', () => {
    let s = newGame();
    put(s, 0, C.kondama.id, 'battle');
    const m = put(s, 0, C.dark.id, 'mana');
    s.cards[m].tapped = true;
    s.phase = 'charge';
    s = settle(act(s, { type: 'CHARGE_MANA', player: 0, iid: put(s, 0, C.tw.id, 'hand') }));
    expect(s.cards[m].tapped).toBe(false);
  });

  it('コンダマ：ツインパクトでなければ誘発しない', () => {
    let s = newGame();
    put(s, 0, C.kondama.id, 'battle');
    const m = put(s, 0, C.dark.id, 'mana');
    s.cards[m].tapped = true;
    s.phase = 'charge';
    s = settle(act(s, { type: 'CHARGE_MANA', player: 0, iid: put(s, 0, C.dark.id, 'hand') }));
    expect(s.cards[m].tapped).toBe(true);
  });

  it('チェンジザ：はじめて捨てたコスト5以下の呪文をコストを支払わずに唱える（2枚目は唱えない）', () => {
    let s = newGame();
    put(s, 0, C.changeza.id, 'battle');
    for (const h of s.players[0].zones.hand.splice(0)) {
      s.cards[h].zone = 'deck';
      s.players[0].zones.deck.push(h);
    }
    const d1 = put(s, 0, C.draw.id, 'hand');
    const d2 = put(s, 0, C.draw.id, 'hand');
    const sp = put(s, 0, C.discard.id, 'hand');
    const hand0 = s.players[0].zones.hand.length;
    put(s, 0, C.dark.id, 'mana');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: sp }));
    expect([s.cards[d1].zone, s.cards[d2].zone]).toEqual(['graveyard', 'graveyard']);
    // 捨てた後に1枚だけ引く
    expect(s.players[0].zones.hand.length).toBe(1);
    expect(hand0).toBe(3);
  });

  it('オルゼキア：墓地のクリーチャーを好きな数、手札に戻す', () => {
    let s = newGame();
    const cs = [0, 1, 2].map(() => put(s, 0, C.dark.id, 'graveyard'));
    const sp = put(s, 0, C.discard.id, 'graveyard');
    const o = put(s, 0, C.orzekia.id, 'hand');
    put(s, 0, C.dark.id, 'mana');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: o }));
    for (const c of cs) expect(s.cards[c].zone).toBe('hand');
    expect(s.cards[sp].zone).toBe('graveyard');
  });

  it('ミノガミ：マナゾーンのツインパクトはすべての文明として支払える（ほかのカードはそのまま）', () => {
    const s = newGame();
    put(s, 0, C.minogami.id, 'battle');
    const fire = put(s, 0, C.needFire.id, 'hand');
    const m = put(s, 0, C.dark.id, 'mana');
    expect(canPlay(s, reg, 0, fire)).toBe(false);
    s.cards[m].tapped = true;
    put(s, 0, C.tw.id, 'mana');
    expect(canPlay(s, reg, 0, fire)).toBe(true);
  });

  it('プロト・コア：呪文とオーラのコストを2少なくする（1より少なくならない）。クリーチャーは変わらない', () => {
    const s = newGame();
    put(s, 0, C.proto.id, 'battle');
    expect(effectiveCost(s, reg, 0, put(s, 0, C.draw.id, 'hand'))).toBe(3);
    expect(effectiveCost(s, reg, 0, put(s, 0, C.aura.id, 'hand'))).toBe(2);
    expect(effectiveCost(s, reg, 0, put(s, 0, C.orzekia.id, 'hand'))).toBe(1);
    expect(effectiveCost(s, reg, 0, put(s, 0, C.needFire.id, 'hand'))).toBe(1);
  });

  it('輪廻∞：バトルゾーンのまま呪文側を唱え、バラギアラ1体につき山札の上から1枚をマナに置く', () => {
    let s = newGame();
    const b1 = put(s, 0, C.baragiara.id, 'battle');
    put(s, 0, C.baragiara.id, 'battle');
    for (let i = 0; i < 3; i++) put(s, 0, C.nature.id, 'mana');
    expect(canPlayAlt(s, reg, 0, b1, 0)).toBe(true);
    const hand = s.players[0].zones.hand.length;
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: b1, alt: 0 }));
    expect(s.cards[b1].zone).toBe('battle');
    expect(s.players[0].zones.hand.length).toBe(hand + 1);
    expect(s.players[0].zones.mana.length).toBe(5);
    expect(s.players[0].zones.mana.filter((m) => s.cards[m].tapped).length).toBe(3);
  });

  it('公式サイトに呪文側のデータがないツインパクト：呪文側はコスト0で唱えられない（全自動にもならない）', () => {
    const s = newGame();
    const card = convertOfficialCard({ id: 's18-20', detailUrl: '', faces: [face('ぐーば / まっぷ', [], { civ: '自然', cost: '7' }), { ...face('ぐーば / まっぷ', [], { type: '呪文', power: '', race: '', civ: '' }), cost: '' }] } as never);
    expect(card.twin?.missing).toBe(true);
    expect(card.support).not.toBe('full');
    const r2 = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), card]);
    const iid = `t${s.nextIid++}`;
    s.cards[iid] = { iid, cardId: card.id, owner: 0, zone: 'hand', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
    s.players[0].zones.hand.push(iid);
    expect(canPlay(s, r2, 0, iid, 'twin')).toBe(false);
  });

  it('ツインパクト・マップ：公式にない呪文側を補い、3枚表向きにしてツインパクトを1枚手札に加える', () => {
    const card = C.map;
    expect(card.twin?.missing).toBeUndefined();
    expect(card.twin?.cost).toBe(1);
    expect(card.support).toBe('full');
    let s = newGame();
    for (let i = 0; i < 3; i++) put(s, 0, C.nature.id, 'mana');
    const tw = put(s, 0, C.tw.id, 'deck');
    const d = s.players[0].zones.deck; d.splice(d.indexOf(tw), 1); d.push(tw);
    const iid = put(s, 0, card.id, 'hand');
    expect(canPlay(s, reg, 0, iid, 'twin')).toBe(true);
    const hand = s.players[0].zones.hand.length;
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid, side: 'twin' } as Action));
    expect(s.cards[tw].zone).toBe('hand');
    expect(s.players[0].zones.hand.length).toBe(hand);
  });

  it('効果でツインパクトをコストを支払わずに使う時、呪文側を選べば呪文として唱える（クリーチャーは出ない）', () => {
    let s = newGame();
    const tw = put(s, 0, C.tw.id, 'hand');
    const fs = put(s, 0, C.free.id, 'hand');
    put(s, 0, C.dark.id, 'mana');
    const hand = s.players[0].zones.hand.length;
    const step = (a: Action) => {
      const r = applyAction(s, a, reg);
      if (r.error) throw new Error(r.error);
      s = r.state;
    };
    step({ type: 'PLAY_CARD', player: 0, iid: fs } as Action);
    for (let i = 0; i < 10 && s.pending; i++) {
      const p = s.pending as { kind: string; candidates?: string[] };
      if (p.kind === 'selectCards') step({ type: 'RESPOND', player: 0, selected: [tw] });
      else if (p.kind === 'chooseMode') step({ type: 'RESPOND', player: 0, selected: ['1'] } as Action);
      else step({ type: 'RESPOND', player: 0, accept: true });
    }
    expect(s.cards[tw].zone).toBe('graveyard');
    expect(s.players[0].zones.battle).not.toContain(tw);
    expect(s.players[0].zones.hand.length).toBe(hand - 2 + 1);
  });

  it('輪廻∞：マナが足りなければ使えない', () => {
    const s = newGame();
    const b1 = put(s, 0, C.baragiara.id, 'battle');
    put(s, 0, C.nature.id, 'mana');
    expect(canPlayAlt(s, reg, 0, b1, 0)).toBe(false);
  });
});
