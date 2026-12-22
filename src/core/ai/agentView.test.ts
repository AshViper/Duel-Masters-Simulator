import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { describe, expect, it } from 'vitest';
import { buildRegistry } from '../cards/registry';
import { expandDeck } from '../deck/rules';
import { applyAction } from '../engine/engine';
import { nextRandom } from '../engine/rng';
import { createGame } from '../engine/setup';
import type { PlayerId } from '../engine/types';
import { SAMPLE_CARDS, SAMPLE_DECKS } from '../testing/fixtureCards';
import { createAgentApi } from '../../server/agentApi';
import { pickError } from './agentPick';
import { agentAction, agentView } from './agentView';

const reg = buildRegistry(SAMPLE_CARDS);
const newGame = (seed: number) => createGame({ players: [{ name: 'A', deck: expandDeck(SAMPLE_DECKS[0]), isCpu: true }, { name: 'B', deck: expandDeck(SAMPLE_DECKS[1]), isCpu: true }], seed, firstPlayer: 1 }, reg);

describe('外部AIとの対戦', () => {
  it.each([1, 2, 3])('番号を選ぶだけで決着まで進む (seed %i)', (seed) => {
    let s = newGame(seed);
    let rng = seed;
    const rand = (n: number) => {
      const [v, next] = nextRandom(rng);
      rng = next;
      return Math.floor(v * n);
    };
    let steps = 0;
    for (; s.gameOverReason === null && steps < 5000; steps++) {
      const who: PlayerId = s.pending ? s.pending.player : s.activePlayer;
      const v = agentView(s, reg, who);
      expect(v.yourTurn, `step ${steps}`).toBe(true);
      expect(agentView(s, reg, who === 0 ? 1 : 0).yourTurn).toBe(false);
      const order = v.choices.map((_, i) => i).sort(() => rand(3) - 1);
      const a = agentAction(s, reg, who, order.slice(0, v.min + rand(v.max - v.min + 1)));
      const r = applyAction(s, a!, reg);
      expect(r.error, JSON.stringify(a)).toBeUndefined();
      s = r.state;
    }
    expect(agentView(s, reg, 0).result).toBeTruthy();
  });

  it('相手の手札・シールド・山札の中身は渡さない', () => {
    const s = newGame(1);
    // 相手（プレイヤー0）のカードをすべて同じ名前にして、どこにも出ないことを見る
    const secret = { ...reg, SECRET: { ...reg['S01-043'], id: 'SECRET', name: '秘密のカード' } };
    for (const c of Object.values(s.cards)) if (c.owner === 0) c.cardId = 'SECRET';
    expect(JSON.stringify(agentView(s, secret, 1))).not.toContain('秘密のカード');
    expect(JSON.stringify(agentView(s, secret, 0))).toContain('秘密のカード');
  });

  it('番号の選び方を確かめる', () => {
    const v = { choices: ['a', 'b'], min: 0, max: 1 };
    expect(pickError(v, [])).toBeNull();
    expect(pickError(v, [1])).toBeNull();
    for (const bad of [undefined, 0, ['0'], [2], [-1], [0, 1]]) expect(pickError(v, bad)).toBeTruthy();
    expect(pickError({ ...v, max: 2 }, [0, 0])).toBeTruthy();
  });

  it('ブラウザが送った盤面をAIが読み、選んだ番号がブラウザに返る', async () => {
    const api = createAgentApi();
    const server = createServer((req, res) => void api(req, res, () => res.end()));
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
    const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/ai`;
    const post = (path: string, body: unknown, headers = {}) => fetch(base + path, { method: 'POST', body: JSON.stringify(body), headers });
    try {
      expect((await post('/move', { pick: [0] })).status).toBe(409);
      const waiting = fetch(`${base}/state?wait=1`).then((r) => r.json());
      const browser = post('/publish', agentView(newGame(1), reg, 1)).then((r) => r.json());
      const seen = await waiting;
      expect(seen.yourTurn).toBe(true);
      expect((await post('/move', { pick: [999] })).status).toBe(400);
      expect((await post('/move', { pick: [0] }, { Origin: 'https://example.com' })).status).toBe(403);
      expect(await (await post('/move', { pick: [0] })).json()).toEqual({ ok: true, picked: [seen.choices[0]] });
      expect(await browser).toEqual({ pick: [0] });
      // 次の盤面が届くまでは、同じ手を二重に受け付けない
      expect((await post('/move', { pick: [0] })).status).toBe(409);
    } finally {
      server.close();
    }
  });
});
