import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { createGame } from '../engine/setup';
import type { GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '', race: 'テスト', civilization: '闇', power: '1000' };
const c = (name: string, ability: string[], cost = '1', type = 'クリーチャー') => convertOfficialCard({ id: `rp-${name}`, detailUrl: '', faces: [{ ...base, name, type, cost, abilities: ability }] } as never);
const T = {
  baron: c('バロム', ['このタマシードが出た時、相手の手札を１枚見ないで選び、捨てさせる。その後、捨てたカードのコスト以下の相手のクリーチャーを１体破壊する。']),
  uchu: c('うちゃう', ['カードは墓地を離れない。']),
  three: c('さん', [], '3'),
  five: c('ご', [], '5'),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(T)]);
function put(s: GameState, player: PlayerId, cardId: string, zone: ZoneName): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  new Ctx(s, reg).moveCard(iid, zone);
  return iid;
}
const newGame = () => {
  const filler = Array.from({ length: 40 }, () => 'S01-043');
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  for (const p of [0, 1] as PlayerId[]) for (const x of [...s.players[p].zones.hand]) new Ctx(s, reg).moveCard(x, 'deck');
  return s;
};

describe('DMRPの定義がエンジンで動く', () => {
  it('見ないで捨てさせたカードのコスト以下を破壊する', () => {
    let s = newGame();
    put(s, 1, T.three.id, 'hand');
    const big = put(s, 1, T.five.id, 'battle');
    const small = put(s, 1, T.three.id, 'battle');
    put(s, 0, T.three.id, 'mana');
    s.cards[s.players[0].zones.mana[0]].tapped = false;
    const me = put(s, 0, T.baron.id, 'hand');
    const r = applyAction(s, { type: 'PLAY_CARD', player: 0, iid: me }, reg);
    expect(r.error).toBeUndefined();
    s = r.state;
    for (let i = 0; i < 5 && s.pending; i++) s = applyAction(s, { type: 'RESPOND', player: s.pending.player, selected: (s.pending as { candidates?: string[] }).candidates?.slice(0, 1) ?? [], accept: true } as never, reg).state;
    expect([s.cards[small].zone, s.cards[big].zone]).toEqual(['graveyard', 'battle']);
  });
  it('「カードは墓地を離れない」は自分の墓地にも効く', () => {
    const s = newGame();
    put(s, 0, T.uchu.id, 'battle');
    const x = put(s, 0, T.three.id, 'graveyard');
    new Ctx(s, reg).moveCard(x, 'hand');
    expect(s.cards[x].zone).toBe('graveyard');
  });
});
