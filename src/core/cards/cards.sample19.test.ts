import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { canPlayAlt } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 例文19：マナゾーンから唱える（生命と大地と轟破の決断）・セイバー：種族とラスト・バースト・プレイヤーを選んで山札からマナへ（ラルド・ワースピーダ）・
// 呪文を唱えた時またはオーラを使った時（機動基盤 コア・キャリバー）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type O = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (name: string, abilities: string[], o: O = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities });
const mk = (id: string, name: string, abilities: string[], o: O = {}) => convertOfficialCard({ id, detailUrl: '', faces: [face(name, abilities, o)] } as never);
const twin = (id: string, name: string, abilities: string[], spell: string[], o: O = {}, so: O = {}) =>
  convertOfficialCard({ id, detailUrl: '', faces: [face(name, abilities, o), face(`${name}の呪文`, spell, { type: '呪文', power: '', race: '', ...so })] } as never);
const spell = (id: string, text: string) => mk(id, id, [text], { type: '呪文', power: '', race: '' });

const C = {
  fromMana: mk('s19-1', '生命と大地と轟破の決断', ['この呪文を自分のマナゾーンから唱えてもよい。そうしたら、唱えた後、墓地に置くかわりに自分の山札の一番下に置く。', 'カードを１枚引く。'], { type: '呪文', power: '', race: '', cost: '2', civ: '自然' }),
  saver: mk('s19-2', 'せいばー', ['セイバー：グランセクト（自分のグランセクト１体が破壊される時、このクリーチャーをかわりに破壊してもよい）']),
  gran: mk('s19-3', 'ぐらん', [], { race: 'グランセクト', power: '6000' }),
  lastBurst: twin('s19-4', 'ラルド・ワースピーダ', ['ラスト・バースト'], ['カードを１枚引く。'], { power: '6000' }),
  choose: spell('s19-5', 'プレイヤーを１人選ぶ。そのプレイヤーは、自身の山札の上から２枚をマナゾーンに置く。'),
  caliber: mk('s19-6', '機動基盤 コア・キャリバー', ['自分の呪文を唱えた時、またはオーラを使った時、カードを１枚引いてもよい。']),
  kill: spell('s19-7', '相手のパワー5000以上のクリーチャーを1体破壊する。'),
  noop: spell('s19-8', 'カードを1枚引く。'),
  aura: mk('s19-9', 'おーら', [], { type: 'オレガ・オーラ', power: '', cost: '1' }),
  dark: mk('s19-10', 'やみ', []),
  nature: mk('s19-11', 'しぜん', [], { civ: '自然' }),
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
function settle(s: GameState, mode = 0): GameState {
  for (let i = 0; i < 30 && s.pending; i++) {
    const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number };
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: [String(mode)] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept: true });
  }
  return s;
}
const newGame = () => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  return s;
};

describe('例文19', () => {
  it('すべて全自動で読める', () => {
    for (const c of [C.fromMana, C.saver, C.lastBurst, C.choose, C.caliber]) expect(c.support, c.name).toBe('full');
  });

  it('マナゾーンから唱え、唱えた後は山札の一番下に置く（自分自身は支払いに使わない）', () => {
    let s = newGame();
    const sp = put(s, 0, C.fromMana.id, 'mana');
    put(s, 0, C.nature.id, 'mana');
    expect(canPlayAlt(s, reg, 0, sp, 0)).toBe(false);
    put(s, 0, C.nature.id, 'mana');
    expect(canPlayAlt(s, reg, 0, sp, 0)).toBe(true);
    const hand = s.players[0].zones.hand.length;
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: sp, alt: 0 }));
    expect(s.players[0].zones.hand.length).toBe(hand + 1);
    expect(s.cards[sp].zone).toBe('deck');
    expect(s.players[0].zones.deck[0]).toBe(sp);
  });

  it('セイバー：グランセクトが破壊される時、かわりにこのクリーチャーを破壊する', () => {
    let s = newGame();
    const sv = put(s, 1, C.saver.id, 'battle');
    const g = put(s, 1, C.gran.id, 'battle');
    const k = put(s, 0, C.kill.id, 'hand');
    put(s, 0, C.dark.id, 'mana');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: k }));
    expect(s.cards[g].zone).toBe('battle');
    expect(s.cards[sv].zone).toBe('graveyard');
  });

  it('ラスト・バースト：破壊された時、呪文側をコストを支払わずに唱える', () => {
    let s = newGame();
    const lb = put(s, 1, C.lastBurst.id, 'battle');
    const k = put(s, 0, C.kill.id, 'hand');
    put(s, 0, C.dark.id, 'mana');
    const hand = s.players[1].zones.hand.length;
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: k }));
    expect(s.cards[lb].zone).toBe('graveyard');
    expect(s.players[1].zones.hand.length).toBe(hand + 1);
  });

  it('プレイヤーを1人選び、そのプレイヤーの山札の上から2枚をマナゾーンに置く', () => {
    for (const [mode, who] of [
      [0, 0],
      [1, 1],
    ] as const) {
      let s = newGame();
      const sp = put(s, 0, C.choose.id, 'hand');
      put(s, 0, C.dark.id, 'mana');
      const before = [s.players[0].zones.mana.length, s.players[1].zones.mana.length];
      s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: sp }), mode);
      expect(s.players[who].zones.mana.length).toBe(before[who] + 2);
      expect(s.players[1 - who].zones.mana.length).toBe(before[1 - who]);
    }
  });

  it('コア・キャリバー：呪文を唱えた時とオーラを使った時に1枚引く（クリーチャーでは引かない）', () => {
    let s = newGame();
    put(s, 0, C.caliber.id, 'battle');
    for (let i = 0; i < 3; i++) put(s, 0, C.dark.id, 'mana');
    const sp = put(s, 0, C.noop.id, 'hand');
    const au = put(s, 0, C.aura.id, 'hand');
    const cr = put(s, 0, C.dark.id, 'hand');
    let hand = s.players[0].zones.hand.length;
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: sp }));
    expect(s.players[0].zones.hand.length).toBe(hand - 1 + 2);
    hand = s.players[0].zones.hand.length;
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: au }));
    expect(s.cards[au].zone).toBe('battle');
    expect(s.players[0].zones.hand.length).toBe(hand - 1 + 1);
    hand = s.players[0].zones.hand.length;
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: cr }));
    expect(s.players[0].zones.hand.length).toBe(hand - 1);
  });
});
