import { describe, expect, it } from 'vitest';
import { Ctx } from '../../core/engine/engine';
import { createGame } from '../../core/engine/setup';
import { SAMPLE_CARDS } from '../../core/testing/fixtureCards';
import { convertOfficialCard } from '../../core/cards/officialConvert';
import { buildRegistry } from '../../core/cards/registry';
import { handAltPlays, manaPickOf, manaPickValid, resolveDrop } from './battleDrag';

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
const mk = (id: string, name: string, abilities: string[], cost: string) =>
  convertOfficialCard({ id, detailUrl: '', faces: [{ ...base, name, race: 'テスト', civilization: '火', type: 'クリーチャー', power: '5000', cost, abilities }] } as never);
const bad = mk('bad1', 'BADテスト', ['B・A・D ３（このクリーチャーの召喚コストを３少なくしてもよい。そうしたら、このターンの終わりにこのクリーチャーを破壊する）'], '6');
const fire = mk('f1', '火', [], '1');
const reg = buildRegistry([...SAMPLE_CARDS, bad, fire]);

function setup(mana: number) {
  const s = createGame({ players: [{ name: 'A', deck: Array(40).fill('S01-043') }, { name: 'B', deck: Array(40).fill('S01-043') }], seed: 1, firstPlayer: 0 }, reg);
  s.phase = 'main';
  const put = (cardId: string, zone: 'mana' | 'hand') => {
    const iid = `t${s.nextIid++}`;
    s.cards[iid] = { iid, cardId, owner: 0, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false } as never;
    s.players[0].zones.deck.unshift(iid);
    new Ctx(s, reg).moveCard(iid, zone);
    return iid;
  };
  for (let i = 0; i < mana; i++) put(fire.id, 'mana');
  return { s, iid: put(bad.id, 'hand') };
}

describe('B・A・D を手札から出す時に使い方を選ぶ', () => {
  it('B・A・D で払えるなら、召喚せずに使い方を選ばせる', () => {
    const { s, iid } = setup(6);
    expect(handAltPlays(s, reg, iid)).toEqual([0]);
    expect(resolveDrop(s, reg, iid, { kind: 'zone', player: 0, zone: 'battle' }, () => true)?.run).toEqual({ type: 'chooseSide', iid });
  });
  it('通常のコストが払えなくても B・A・D なら選べる', () => {
    const { s, iid } = setup(3);
    expect(resolveDrop(s, reg, iid, { kind: 'zone', player: 0, zone: 'battle' }, () => true)?.run).toEqual({ type: 'chooseSide', iid });
  });
});

describe('支払うマナを自分で選ぶ', () => {
  it('自動で選ばれるマナを初期値にし、選んだマナで支払える', () => {
    const { s } = setup(3);
    const iid = `t${s.nextIid}`;
    s.cards[iid] = { iid, cardId: fire.id, owner: 0, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false } as never;
    s.players[0].zones.deck.unshift(iid);
    s.nextIid++;
    new Ctx(s, reg).moveCard(iid, 'hand');
    const a = { type: 'PLAY_CARD', player: 0, iid } as const;
    const mp = manaPickOf(s, reg, a)!;
    expect(mp.cands).toHaveLength(3);
    expect(mp.chosen).toHaveLength(1);
    const other = mp.cands.find((m) => !mp.chosen.includes(m))!;
    expect(manaPickValid(s, reg, a, [other])).toBe(true);
    expect(manaPickValid(s, reg, a, [])).toBe(false);
    expect(manaPickValid(s, reg, a, mp.cands.slice(0, 2))).toBe(false);
  });

  it('マナがちょうどの時は選ばせない', () => {
    const { s, iid } = setup(6);
    expect(manaPickOf(s, reg, { type: 'PLAY_CARD', player: 0, iid })).toBeNull();
  });
});
