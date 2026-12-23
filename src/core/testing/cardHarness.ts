import { convertOfficialCard } from '../cards/officialConvert';
import { buildRegistry } from '../cards/registry';
import type { CardDefinition, ZoneName } from '../cards/types';
import { applyAction, Ctx } from '../engine/engine';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from './fixtureCards';

/** 公式カードの文（officialRestEx*.ts）を実際に動かして確かめるテストの土台 */
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
export type FaceOpt = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
export const face = (name: string, ability: string | string[], o: FaceOpt = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
export const c = (name: string, ability: string | string[], o: FaceOpt = {}) => convertOfficialCard({ id: `rx-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
/** 両面カード・ツインパクト */
export const two = (...faces: ReturnType<typeof face>[]) => convertOfficialCard({ id: `rx-${no++}`, detailUrl: '', faces } as never);
export const spell = (name: string, ability: string | string[], o: FaceOpt = {}) => c(name, ability, { type: '呪文', power: '', ...o });

/** 定義の文を、含まれる語で探す */
export const lineFinder = (defs: object) => (part: string): string => {
  const hit = Object.keys(defs).filter((k) => k.includes(part));
  if (hit.length !== 1) throw new Error(`${part}: ${hit.length}件`);
  return hit[0];
};
export type Pending = { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number; prompt?: string; options?: string[] };
export type Pick = (p: Pending, s: GameState) => string[] | boolean | undefined;

const BASIC = {
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000', cost: '7' }),
  sp: spell('ひくじゅもん', 'カードを１枚引く。'),
  foeKill: spell('てきはかい', '相手のクリーチャーを１体選び、破壊する。'),
  ownKill: spell('じぶんはかい', '自分のクリーチャーを１体選び、破壊する。'),
  revive: spell('ふっかつ', 'クリーチャーを１体、自分の墓地からバトルゾーンに出す。'),
};

export function harness<X extends Record<string, CardDefinition>>(cards: X) {
  const T = { ...BASIC, ...cards };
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
  function settle(s: GameState, pick?: Pick): GameState {
    for (let i = 0; i < 60 && s.pending; i++) {
      const p = s.pending as Pending;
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

  const mana = (s: GameState, n: number) =>
    Array.from({ length: n }, () => {
      const x = put(s, 0, T.mana.id, 'mana');
      s.cards[x].tapped = false; // 多色はタップして置かれる
      return x;
    });

  const cast = (s: GameState, id: string, pick?: Pick) => settle(act(s, { type: 'PLAY_CARD', player: 0, iid: put(s, 0, id, 'hand') }), pick);
  /** 超GRに置く（最後に置いたものが一番上） */
  const gz = (s: GameState, cardId: string, player: PlayerId = 0): string => {
    const x = put(s, player, cardId, 'hand');
    s.players[player].zones.hand = s.players[player].zones.hand.filter((y) => y !== x);
    s.players[player].zones.grZone.push(x);
    s.cards[x].zone = 'grZone';
    return x;
  };
  const attack = (s: GameState, iid: string, target?: string, pick?: Pick, player: PlayerId = 0) =>
    settle(act(s, { type: 'ATTACK', player, attacker: iid, target: target ? { kind: 'creature', iid: target } : { kind: 'player' } }), pick);
  const setup = (n = 5) => {
    const s = newGame();
    mana(s, n);
    return s;
  };
  const some = (s: GameState, player: PlayerId, id: string, zone: ZoneName, n: number) => Array.from({ length: n }, () => put(s, player, id, zone));

  const zone = (s: GameState, ...x: string[]) => x.map((i) => s.cards[i].zone);

  const top = (s: GameState, p: PlayerId = 0) => s.players[p].zones.deck.at(-1)!;
  /** 自分のターンを終えて、次の相手のターンのメインまで進める */
  const endTurn = (s: GameState, pick?: Pick) => settle(act(s, { type: 'END_TURN', player: s.activePlayer }), pick);
  const bodies = (s: GameState, player: PlayerId, z: ZoneName, n: number) => some(s, player, T.body.id, z, n);
  /** 効果をそのまま使う呪文などを相手が使う */
  const foeCast = (s: GameState, id: string, pick?: Pick) => settle(act(s, { type: 'PLAY_CARD', player: 1, iid: put(s, 1, id, 'hand') }), pick);
  return { T, reg, put, act, settle, newGame, mana, cast, foeCast, gz, attack, setup, some, zone, top, endTurn, bodies };
}
