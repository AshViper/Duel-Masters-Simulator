import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { keywords } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_DM33 } from './officialRestDM33';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `dm33-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

const key = (part: string) => Object.keys(REST_DM33).filter((k) => k.includes(part))[0];
const T: Record<string, ReturnType<typeof convertOfficialCard>> = {
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  body: c('からだ', [], { power: '3000' }),
  atr: c('アテルイ', key('パワー6000以上のクリーチャーを選ぶことはできない'), { power: '7000' }),
  herush: c('ヘルラッシュ', 'ブレイク・ボーナス(このクリーチャーの攻撃が終わった時、このクリーチャーがまだバトルゾーンにあれば、その攻撃中にブレイクしたシールド１枚につき、次の能力を１回使ってもよい) 自分の山札の上から２枚をマナゾーンに置く。'),
  answer: spell('こたえ', key('残りの手札をすべて捨てさせる')),
  manan: c('マナーン', key('自分の山札の上から１枚、マナゾーンに置く')),
  big: c('でかい', [], { power: '7000' }),
};
Object.assign(T, {
  lizard: c('リザード', 'マーシャル・タッチ(このクリーチャーをバトルゾーンに出した時、自分の他のクリーチャーを１体、バトルゾーンから手札に戻してもよい。そうした場合、このクリーチャーの能力を使う)\n\nこの「マーシャル・タッチ」能力で手札に戻すために選んだ自分のクリーチャー以下のコストを持つ相手のクリーチャーを１体、破壊する。'),
  five: spell('ファイブ', 'このターン、自分の、パワーの最後の三桁が「500」のクリーチャーはすべて、「このクリーチャーはすべてのバトルに勝つ」を得る。'),
  p500: c('ごひゃく', [], { power: '2500' }),
});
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

const mana = (s: GameState, n: number) =>
  Array.from({ length: n }, () => {
    const x = put(s, 0, T.mana.id, 'mana');
    s.cards[x].tapped = false; // 多色はタップして置かれる
    return x;
  });


const cast = (s: GameState, id: string, pick?: Pick) => settle(act(s, { type: 'PLAY_CARD', player: 0, iid: put(s, 0, id, 'hand') }), pick);
const attack = (s: GameState, iid: string, target?: string, pick?: Pick, player: PlayerId = 0) =>
  settle(act(s, { type: 'ATTACK', player, attacker: iid, target: target ? { kind: 'creature', iid: target } : { kind: 'player' } }), pick);
const setup = (n = 5) => {
  const s = newGame();
  mana(s, n);
  return s;
};
const some = (s: GameState, player: PlayerId, id: string, zone: ZoneName, n: number) => Array.from({ length: n }, () => put(s, player, id, zone));

const zone = (s: GameState, ...x: string[]) => x.map((i) => s.cards[i].zone);

const pickIf = (...want: string[]): Pick => (p) => {
  const hit = want.filter((x) => p.candidates?.includes(x));
  return hit.length ? hit : undefined;
};


const bf = (s: GameState, p: PlayerId, id: string) => put(s, p, id, 'battle');


describe('DM-33〜35', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('アテルイ：パワー6000以上の自分のクリーチャーは相手に選ばれない（パワー計算が循環しない）', () => {
    const s = setup();
    const a = bf(s, 0, T.atr.id);
    const small = bf(s, 0, T.body.id);
    expect(keywords(s, reg, a).untargetable).toBe(true);
    expect(!!keywords(s, reg, small).untargetable).toBe(false);
  });
  it('ブレイク・ボーナス：ブレイクした数だけ実行する', () => {
    const s0 = setup(0);
    const h = bf(s0, 0, T.herush.id);
    some(s0, 1, T.body.id, 'shield', 2);
    const s = attack(s0, h);
    expect(s.players[0].zones.mana).toHaveLength(2);
  });
  it('ファイナル・アンサー：捨てなければ残りをすべて捨てる', () => {
    const s0 = setup();
    const [a, b] = some(s0, 1, T.body.id, 'hand', 2);
    const s = cast(s0, T.answer.id, (p) => (p.kind === 'selectCards' ? [a] : false));
    expect(zone(s, a, b)).toEqual(['hand', 'graveyard']);
  });
  it('マナーン：選んだクリーチャーに含まれるカードの枚数だけマナに置く', () => {
    const s0 = setup(1);
    const body = bf(s0, 0, T.body.id);
    s0.cards[body].under = [put(s0, 0, T.body.id, 'deck')];
    s0.players[0].zones.deck = s0.players[0].zones.deck.filter((x) => x !== s0.cards[body].under[0]);
    s0.cards[s0.cards[body].under[0]].zone = 'under' as ZoneName;
    const s = cast(s0, T.manan.id, pickIf(body));
    expect(s.players[0].zones.mana).toHaveLength(3);
  });
});
describe('DM-36〜39', () => {
  it('最後の三桁が500のクリーチャーだけがバトルに勝つ', () => {
    const s0 = setup();
    const a = bf(s0, 0, T.p500.id);
    const b = bf(s0, 0, T.body.id);
    const s = cast(s0, T.five.id);
    expect(!!keywords(s, reg, a).winsAllBattles).toBe(true);
    expect(!!keywords(s, reg, b).winsAllBattles).toBe(false);
  });
  it('マーシャル・タッチ：戻したクリーチャー以下のコストの相手を破壊する', () => {
    const s0 = setup();
    const mine = bf(s0, 0, T.body.id);
    const foe = bf(s0, 1, T.body.id);
    const s = cast(s0, T.lizard.id, pickIf(mine, foe));
    expect(zone(s, mine, foe)).toEqual(['hand', 'graveyard']);
  });
});
