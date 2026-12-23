import { describe, expect, it } from 'vitest';
import { convertOfficialCard } from '../cards/officialConvert';
import { buildRegistry } from '../cards/registry';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import type { ZoneName } from '../cards/types';
import { applyAction, Ctx } from './engine';
import { getLegalActions } from './legal';
import { createGame } from './setup';
import type { GameState, PlayerId } from './types';

// CPU 同士の大量対戦で見つかった不具合の再発防止
const mk = (id: string, type: string, cost: string, abilities: string[]) =>
  convertOfficialCard({ id, detailUrl: '', faces: [{ name: id, packName: '', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '', race: 'テスト', civilization: '闇', type, power: '3000', cost, abilities }] } as never);

const cheap = mk('cheap', 'NEOクリーチャー', '5', ['このクリーチャーの進化元クリーチャー１体につき、このクリーチャーの召喚コストを３少なくする。ただし、コストは０以下にはならない。', 'NEO進化：闇のクリーチャー１体の上に置いてもよい。']);
const god = (id: string, side: string) => mk(id, 'クリーチャー', '1', [`${side}G・リンク`]);
const left = god('left', '左');
const right = god('right', '右');
const saver = mk('saver', 'クリーチャー', '2', ['ウルトラ・セイバー：テスト（自分のテストが離れる時、かわりにこのクリーチャーを破壊してもよい）']);
const reg = buildRegistry([...SAMPLE_CARDS, cheap, left, right, saver]);

function game(): GameState {
  const filler = Array.from({ length: 40 }, () => 'S01-043');
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 1, firstPlayer: 0 }, reg);
  s.phase = 'main';
  return s;
}
function put(s: GameState, cardId: string, zone: ZoneName, player: PlayerId = 0): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  new Ctx(s, reg).moveCard(iid, zone);
  return iid;
}

describe('大量対戦で見つかった不具合', () => {
  it('進化元で軽くなるカードは、支払える出し方だけが合法手になる', () => {
    const s = game();
    put(s, left.id, 'battle');
    const card = put(s, cheap.id, 'hand');
    for (let i = 0; i < 2; i++) put(s, left.id, 'mana');
    const plays = getLegalActions(s, reg, 0).filter((a) => a.type === 'PLAY_CARD' && a.iid === card);
    expect(plays.length).toBeGreaterThan(0);
    for (const a of plays) expect(applyAction(s, a, reg).error).toBeUndefined();
  });

  it('リンク中の1枚が破壊される時は、1体が離れるものとして扱う', () => {
    const s = game();
    const head = put(s, left.id, 'battle');
    const member = put(s, right.id, 'battle');
    const bz = s.players[0].zones.battle;
    bz.splice(bz.indexOf(member), 1);
    s.cards[head].godLinks = [member];
    const ctx = new Ctx(s, reg) as unknown as { execLeave(t: unknown): boolean };
    ctx.execLeave({ kind: 'leave', iid: member, to: 'graveyard', cause: 'destroy' });
    // 代表が離れる扱いになる：直接は墓地に行かず、リンクも壊れない
    expect(s.cards[member].zone).toBe('battle');
    expect(s.queue[0]).toMatchObject({ kind: 'leave', iid: head });
  });
});

describe('身代わり', () => {
  it('身代わりで破壊されるクリーチャーには、ほかの身代わりは反応しない', () => {
    const s = game();
    const target = put(s, left.id, 'battle');
    const a = put(s, saver.id, 'battle');
    put(s, saver.id, 'battle');
    const ctx = new Ctx(s, reg) as unknown as { execLeave(t: unknown): boolean; response?: unknown };
    ctx.execLeave({ kind: 'leave', iid: a, to: 'graveyard', cause: 'destroy', substitute: true });
    expect(s.pending).toBeFalsy();
    expect(s.cards[a].zone).toBe('graveyard');
    expect(s.cards[target].zone).toBe('battle');
  });
});
