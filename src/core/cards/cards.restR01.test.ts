import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestR01.ts）
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `rh-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

const T = {
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  water: c('みず', [], { civ: '水' }),
  fire: c('ひ', [], { civ: '火' }),
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000', cost: '7' }),
  charge: c('ちゃーじ', ['スペース・チャージ：水（自分のマナゾーンに水のカードが置かれた時、このクリーチャーの q 能力を使ってもよい）', 'q カードを１枚引く。'], { civ: '水' }),
  stay: c('とどまる', 'このクリーチャーがバトルに負けて破壊される時、墓地に置くかわりにバトルゾーンにとどまる。', { power: '1000' }),
  hand: c('てふだ', '自分のクリーチャーがバトルに勝った時、このクリーチャーを自分の手札からバトルゾーンに出してもよい。'),
  kill: spell('はかい', '自分のクリーチャーを１体選び、破壊する。'),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(T)]);
const filler = Array.from({ length: 40 }, () => 'S01-043');
function put(s: GameState, player: PlayerId, cardId: string, zone: ZoneName): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  if (zone === 'deck') {
    s.players[player].zones.deck.shift();
    s.players[player].zones.deck.push(iid);
    return iid;
  }
  new Ctx(s, reg).moveCard(iid, zone);
  s.cards[iid].enteredTurn = 0;
  return iid;
}
function act(s: GameState, a: Action): GameState {
  const r = applyAction(s, a, reg);
  if (r.error) throw new Error(r.error);
  return r.state;
}
type P = { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number; prompt?: string };
type Pick = (p: P, s: GameState) => string[] | boolean | undefined;
function settle(s: GameState, pick?: Pick): GameState {
  for (let i = 0; i < 60 && s.pending; i++) {
    const p = s.pending as P;
    const got = pick?.(p, s);
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: Array.isArray(got) ? got : (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: Array.isArray(got) ? got : ['0'] });
    else if (p.kind === 'block') s = act(s, { type: 'RESPOND', player: p.player, selected: Array.isArray(got) ? got : [] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept: got !== false });
  }
  return s;
}
const newGame = () => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  s.turn = 3;
  for (const p of [0, 1] as PlayerId[]) {
    for (const x of [...s.players[p].zones.hand]) new Ctx(s, reg).moveCard(x, 'deck');
    for (const x of [...s.players[p].zones.shield]) new Ctx(s, reg).moveCard(x, 'deck');
  }
  return s;
};

const attack = (s: GameState, attacker: string, target: string) => settle(act(s, { type: 'ATTACK', player: 0, attacker, target: { kind: 'creature', iid: target } }));

describe('DMR の手動だった文', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('スペース・チャージ：見出しの文明のカードをマナに置いた時だけ使える', () => {
    for (const [card, drawn] of [[T.water, 1], [T.fire, 0]] as const) {
      const s0 = newGame();
      put(s0, 0, T.charge.id, 'battle');
      s0.phase = 'mana';
      const x = put(s0, 0, card.id, 'hand');
      const s = settle(act(s0, { type: 'CHARGE_MANA', player: 0, iid: x }));
      expect(s.players[0].zones.hand.length).toBe(drawn);
    }
  });
  it('バトルに負けた時はとどまるが、呪文の破壊では離れる', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.stay.id, 'battle');
    const foe = put(s0, 1, T.big.id, 'battle');
    s0.cards[foe].tapped = true;
    expect(attack(s0, a, foe).cards[a].zone).toBe('battle');
    for (let i = 0; i < 5; i++) s0.cards[put(s0, 0, T.mana.id, 'mana')].tapped = false;
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: put(s0, 0, T.kill.id, 'hand') }), (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect(s.cards[a].zone).toBe('graveyard');
  });
  it('自分のクリーチャーがバトルに勝った時、手札から出せる', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.big.id, 'battle');
    const inHand = put(s0, 0, T.hand.id, 'hand');
    const foe = put(s0, 1, T.body.id, 'battle');
    s0.cards[foe].tapped = true;
    expect(attack(s0, a, foe).cards[inHand].zone).toBe('battle');
  });
});
