import { describe, expect, it } from 'vitest';
import { Ctx } from '../engine/engine';
import { createGame } from '../engine/setup';
import { attackTargets, def } from '../engine/queries';
import type { GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '', race: 'テスト', civilization: '闇', power: '1000' };
const c = (name: string, ability: string[], civilization = '闇') => convertOfficialCard({ id: `sd-${name}`, detailUrl: '', faces: [{ ...base, civilization, name, type: 'クリーチャー', cost: '1', abilities: ability }] });
const T = {
  kaiser: c('カイザー', ['このクリーチャーは光以外のクリーチャーを攻撃できない。']),
  light: c('ひかり', [], '光'),
  dark: c('やみ', []),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(T)]);
function put(s: GameState, player: PlayerId, cardId: string, zone: ZoneName): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  new Ctx(s, reg).moveCard(iid, zone);
  return iid;
}

describe('デッキ商品の定義がエンジンで動く', () => {
  it('光以外のクリーチャーは攻撃できないが、プレイヤーは攻撃できる', () => {
    expect(T.kaiser.support).toBe('full');
    const filler = Array.from({ length: 40 }, () => 'S01-043');
    const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
    s.phase = 'main';
    s.turn = 3;
    const me = put(s, 0, T.kaiser.id, 'battle');
    s.cards[me].enteredTurn = 0;
    const light = put(s, 1, T.light.id, 'battle');
    const dark = put(s, 1, T.dark.id, 'battle');
    s.cards[light].tapped = s.cards[dark].tapped = true;
    const targets = attackTargets(s, reg, 0, me);
    expect(targets.filter((t) => t.kind !== 'player').map((t) => def(s, reg, (t as { iid: string }).iid).name)).toEqual(['ひかり']);
    expect(targets.some((t) => t.kind === 'player')).toBe(true);
  });
});
