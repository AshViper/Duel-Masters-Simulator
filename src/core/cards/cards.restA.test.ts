import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { attackTargets, keywords, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 手動が残っていた公式カード（officialPatterns.ts の「残りの手動カード」）
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { name: string; abilities: string[]; civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (f: F) => ({ ...base, name: f.name, race: f.race ?? 'テスト', civilization: f.civ ?? '闇', type: f.type ?? 'クリーチャー', power: f.power ?? '1000', cost: f.cost ?? '1', abilities: f.abilities });
let no = 0;
const mk = (...faces: F[]) => convertOfficialCard({ id: `of-${no++}`, detailUrl: '', faces: faces.map(face) } as never);

const c = (name: string, ability: string | string[], o: Partial<F> = {}) => mk({ name, abilities: [ability].flat(), ...o });
const spell = (name: string, ability: string | string[], o: Partial<F> = {}) => c(name, ability, { type: '呪文', power: '', ...o });

const C = {
  mana: c('まな', []),
  gr: c('じーあーる', [], { type: 'GRクリーチャー' }),
  plain: c('ふつう', [], { cost: '3', power: '3000' }),
  big: c('おおきい', [], { cost: '7', power: '9000' }),
  lock: c('ロック', '相手は、自身のターンにクリーチャーを召喚するか呪文を唱えたら、そのターンの間、召喚も唱えることもできない。'),
  lose: c('まけたら', 'このクリーチャーがバトルに負けた時、相手クリーチャーを持ち主のマナゾーンに置く。'),
  draw2: c('ドロー封じ', '相手がカードを引く時、それがそのターンに相手が引く１枚目でなければ、相手はそれを手札に加えるかわりにマナゾーンに置く。'),
  drawer: spell('にまい', 'カードを２枚引く。'),
  reveal: c('あばれ', 'このクリーチャーが出た時、多色ではないカードが出るまで、自分の山札の上からカードを表向きにする。表向きにしたカードをすべてマナゾーンに置く。'),
  freeAtk: c('むこう', '自分のクリーチャーが持つ、攻撃できない能力を無効にする。（ただし、そのクリーチャーの召喚酔いは無効にならない）'),
  noAtk: c('こうげきできない', 'このクリーチャーは攻撃できない。'),
  same: spell('どうめい', 'クリーチャーを１体選ぶ。そのクリーチャーと、同じ名前を持つ他のクリーチャーをすべて、バトルゾーンから持ち主の手札に戻す。'),
  fire: spell('ひふく', '自分の山札の上から３枚を見る。そのうちの１枚をマナゾーンに置き、１枚を手札に加え、残りの１枚を墓地に置く。こうして墓地に置いたカード以下のコストを持つ相手のクリーチャーを１体破壊する。'),
  untap2: c('にたい', 'バトルゾーンに自分のGRクリーチャーが３体以上あれば、相手は自身のターンのはじめに、クリーチャーを２体までしかアンタップできない。'),
  foeMax: c('いっすん', '相手のクリーチャーの、カードに書かれた一番大きいパワーを、このクリーチャーのパワーに追加する。'),
  shuffle: c('しゃっふ', 'このクリーチャーが出た時、相手のクリーチャーの数と同じ枚数、自分の山札の上からカードを表向きにしてもよい。その中から、コスト６以下のメタリカをすべてタップ状態で出し、残りを好きな順序で山札の下に置く。'),
  twice: c('かたな', '自分の光または闇のクリーチャーが破壊された時、それがこのターン破壊された自分の１体目のクリーチャーなら、自分のシールドを１つ墓地に置いてもよい。そうしたら、そのクリーチャーを墓地からバトルゾーンに出す。', { civ: '光' }),
  kill: spell('はかい', '自分のクリーチャーを１体破壊する。'),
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
/** 山札の一番上に置く */
const top = (s: GameState, player: PlayerId, cardId: string) => {
  const iid = put(s, player, cardId, 'hand');
  new Ctx(s, reg).moveCard(iid, 'deck');
  return iid;
};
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
    const m = put(s, player, C.mana.id, 'mana');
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
const endTurn = (s: GameState) => settle(act(s, { type: 'END_TURN', player: s.activePlayer }));

const hand = (s: GameState, p: PlayerId = 0) => s.players[p].zones.hand.length;
const ids = (p: P, ...x: string[]) => (x.every((i) => p.candidates?.includes(i)) ? x : undefined);

describe('公式の残りの手動カード', () => {
  it('すべて自動処理になる', () => {
    expect(Object.values(C).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('召喚か呪文を1回使うと、そのターンはもう使えない', () => {
    const s = newGame();
    put(s, 1, C.lock.id, 'battle');
    const first = play(s, C.plain.id);
    const iid = put(first.s, 0, C.plain.id, 'hand');
    expect(applyAction(first.s, { type: 'PLAY_CARD', player: 0, iid }, reg).error).toBeTruthy();
  });
  it('そのターン2枚目以降のドローはマナに置かれる', () => {
    const s = newGame();
    put(s, 1, C.draw2.id, 'battle');
    const mana = 25;
    const r = play(s, C.drawer.id);
    expect(hand(r.s)).toBe(1);
    expect(r.s.players[0].zones.mana.length).toBe(mana + 1);
  });
  it('バトルに負けたら、相手クリーチャーをマナに置く', () => {
    const s = newGame();
    const me = put(s, 0, C.lose.id, 'battle');
    const foe = put(s, 1, C.big.id, 'battle');
    s.cards[foe].tapped = true;
    const r = settle(act(s, { type: 'ATTACK', player: 0, attacker: me, target: { kind: 'creature', iid: foe } } as Action));
    expect(zone(r, foe)).toBe('mana');
  });
  it('多色ではないカードが出るまで表向きにしてマナに置く', () => {
    const r = play(newGame(), C.reveal.id);
    expect(r.s.players[0].zones.mana.length).toBe(26);
  });
  it('「攻撃できない」能力を無効にする', () => {
    const s = newGame();
    const x = put(s, 0, C.noAtk.id, 'battle');
    expect(attackTargets(s, reg, 0, x)).toEqual([]);
    put(s, 0, C.freeAtk.id, 'battle');
    expect(keywords(s, reg, x).cannotAttack).toBeFalsy();
  });
  it('選んだクリーチャーと同じ名前をすべて手札に戻す', () => {
    const s = newGame();
    const a = put(s, 1, C.plain.id, 'battle');
    const b = put(s, 0, C.plain.id, 'battle');
    const other = put(s, 1, C.big.id, 'battle');
    const r = play(s, C.same.id, {}, (p) => ids(p, a));
    expect([zone(r.s, a), zone(r.s, b), zone(r.s, other)]).toEqual(['hand', 'hand', 'battle']);
  });
  it('墓地に置いたカードのコスト以下だけを破壊する', () => {
    const s = newGame();
    const small = put(s, 1, C.plain.id, 'battle');
    const big = put(s, 1, C.big.id, 'battle');
    for (let i = 0; i < 3; i++) top(s, 0, C.plain.id);
    const r = play(s, C.fire.id);
    expect([zone(r.s, small), zone(r.s, big)]).toEqual(['graveyard', 'battle']);
  });
  it('相手は2体までしかアンタップできない', () => {
    const s = newGame();
    put(s, 0, C.untap2.id, 'battle');
    for (let i = 0; i < 3; i++) put(s, 0, C.gr.id, 'battle');
    const foes = [1, 2, 3].map(() => put(s, 1, C.plain.id, 'battle'));
    for (const f of foes) s.cards[f].tapped = true;
    const r = endTurn(s);
    expect(foes.filter((f) => !r.cards[f].tapped).length).toBe(2);
  });
  it('相手の一番大きいパワーを追加する', () => {
    const s = newGame();
    const me = put(s, 0, C.foeMax.id, 'battle');
    put(s, 1, C.big.id, 'battle');
    expect(power(s, reg, me)).toBe(10000);
  });
  it('そのターン最初に破壊された光・闇のクリーチャーはシールドと引きかえに戻せる', () => {
    const s = newGame();
    const me = put(s, 0, C.twice.id, 'battle');
    const sh = put(s, 0, C.plain.id, 'shield');
    const r = play(s, C.kill.id, {}, (p) => ids(p, me) ?? ids(p, sh));
    expect([zone(r.s, me), zone(r.s, sh)]).toEqual(['battle', 'graveyard']);
  });
});
