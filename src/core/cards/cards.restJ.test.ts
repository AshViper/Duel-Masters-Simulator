import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { keywords, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestJ.ts）
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `rh-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

const J = {
  dark: c('どらいぶ', 'マナドライブ４（闇）：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンのカードが４枚以上で闇文明があれば、相手は自身の手札を１枚撰んで捨てる。'),
  rev: c('うっきー', 'このクリーチャーが破壊された時、それがアンタップしていたら、自分の墓地からバトルゾーンにタップして出す。'),
  yon: c('よん', 'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を表向きにする。それがクリーチャーなら手札に加え、それ以外ならマナゾーンに置く。'),
  chu: c('ちゅりす', 'このターン中に自分のクリーチャーが２体以上バトルゾーンに出ていなければ、このクリーチャーは攻撃できない。'),
  back: c('びっくん', 'このクリーチャーまたは自分の他のクリーチャーがバトルゾーンから手札に戻された時、GR召喚する。'),
  kill: spell('はかい', '自分のクリーチャーを１体選び、破壊する。'),
  fight: spell('けんか', '自分と相手のクリーチャーを１体ずつ選び、その２体をバトルさせる。'),
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000' }),
};
const T = J;
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(J)]);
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

const play = (s: GameState, iid: string) => settle(act(s, { type: 'PLAY_CARD', player: 0, iid }));

describe('rp11', () => {
  it('すべて自動処理', () => {
    expect(Object.values(J).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('マナドライブ：相手が捨てる', () => {
    const s0 = newGame();
    mana(s0, 5);
    const h = put(s0, 1, J.body.id, 'hand');
    const s = play(s0, put(s0, 0, J.dark.id, 'hand'));
    expect(s.cards[h].zone).toBe('graveyard');
  });
  it('アンタップで破壊されたらタップして戻る', () => {
    const s0 = newGame();
    mana(s0, 2);
    const r = put(s0, 0, J.rev.id, 'battle');
    const s = play(s0, put(s0, 0, J.kill.id, 'hand'));
    expect(s.cards[r].zone).toBe('battle');
    expect(s.cards[r].tapped).toBe(true);
  });
  it('山札の上がクリーチャーなら手札へ', () => {
    const s0 = newGame();
    mana(s0, 2);
    const top = put(s0, 0, J.body.id, 'deck');
    const s = play(s0, put(s0, 0, J.yon.id, 'hand'));
    expect(s.cards[top].zone).toBe('hand');
  });
  it('2体出るまで攻撃できない（能力の付与）', () => {
    const s0 = newGame();
    mana(s0, 3);
    const a = put(s0, 0, J.chu.id, 'battle');
    expect(keywords(s0, reg, a).cannotAttack).toBe(true);
    let s = play(s0, put(s0, 0, J.body.id, 'hand'));
    s = play(s, put(s, 0, J.body.id, 'hand'));
    expect(keywords(s, reg, a).cannotAttack).toBeFalsy();
  });
  it('2体を選んでバトル', () => {
    const s0 = newGame();
    mana(s0, 2);
    const mine = put(s0, 0, J.big.id, 'battle');
    const foe = put(s0, 1, J.body.id, 'battle');
    const s = play(s0, put(s0, 0, J.fight.id, 'hand'));
    expect(s.cards[foe].zone).toBe('graveyard');
    expect(power(s, reg, mine)).toBe(9000);
  });
});
