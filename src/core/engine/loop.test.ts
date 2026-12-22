import { describe, expect, it } from 'vitest';
import { buildRegistry } from '../cards/registry';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { applyAction } from './engine';
import { createGame } from './setup';
import type { Action, GameState } from './types';

const reg = buildRegistry(SAMPLE_CARDS);
const filler = Array.from({ length: 40 }, () => 'S01-043');
const act = (s: GameState, a: Action) => {
  const r = applyAction(s, a, reg);
  if (r.error) throw new Error(r.error);
  return r.state;
};
const newGame = (isCpu = false) => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler, isCpu }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  return s;
};
const draw: Action = { type: 'MANUAL_DRAW', player: 0, target: 0 };
const record = (s: GameState) => act(act(s, { type: 'LOOP_START', player: 0 }), draw);

describe('ループ証明', () => {
  it('認められたら勝敗がつくまでくり返す', () => {
    let s = record(newGame());
    const hand = s.players[0].zones.hand.length;
    s = act(s, { type: 'LOOP_PROVE', player: 0 });
    expect(s.players[0].zones.hand.length).toBe(hand);
    expect(applyAction(s, draw, reg).error).toBeTruthy();
    expect(applyAction(s, { type: 'LOOP_ANSWER', player: 0, accept: true }, reg).error).toBeTruthy();
    s = act(s, { type: 'LOOP_ANSWER', player: 1, accept: true });
    expect(s.players[0].zones.hand.length).toBeGreaterThan(hand + 5);
    expect(s.gameOverReason).not.toBeNull();
    expect(s.loop).toBeUndefined();
  });
  it('認められなければ何も起きない', () => {
    let s = act(record(newGame()), { type: 'LOOP_PROVE', player: 0 });
    const hand = s.players[0].zones.hand.length;
    s = act(s, { type: 'LOOP_ANSWER', player: 1, accept: false });
    expect([s.players[0].zones.hand.length, s.loop]).toEqual([hand, undefined]);
  });
  it('CPU は自動で認める', () => {
    const s = act(record(newGame(true)), { type: 'LOOP_PROVE', player: 0 });
    expect(s.players[0].zones.deck.length).toBe(0);
    expect(s.loop).toBeUndefined();
  });
  it('もう1周できない操作は証明できない', () => {
    let s = newGame();
    s.phase = 'charge';
    const iid = s.players[0].zones.hand[0];
    s = act(act(s, { type: 'LOOP_START', player: 0 }), { type: 'CHARGE_MANA', player: 0, iid });
    expect(applyAction(s, { type: 'LOOP_PROVE', player: 0 }, reg).error).toContain('くり返せません');
  });
});
