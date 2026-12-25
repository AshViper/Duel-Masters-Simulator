import { expect, it } from 'vitest';
import { buildRegistry } from '../cards/registry';
import { expandDeck } from '../deck/rules';
import { SAMPLE_CARDS, SAMPLE_DECKS } from '../testing/fixtureCards';
import { activeStatics, def } from './queries';
import { createGame } from './setup';

it('処理中の盤面では、問い合わせの控えを次の問い合わせに持ち越さない', () => {
  const reg = buildRegistry(SAMPLE_CARDS);
  const g = createGame({ players: [{ name: 'A', deck: expandDeck(SAMPLE_DECKS[0]) }, { name: 'B', deck: expandDeck(SAMPLE_DECKS[1]) }], seed: 1, firstPlayer: 0 }, reg);
  const iid = g.players[0].zones.hand[0];
  const races = def(g, reg, iid).races;
  // 盤面をその場で書き換えたら、すぐに反映される
  g.players[0].zones.hand.shift();
  g.players[0].zones.battle.push(iid);
  Object.assign(g.cards[iid], { zone: 'battle', racesTurn: ['テスト種族'] });
  const creature = SAMPLE_CARDS.find((c) => c.type === 'creature')!;
  g.cards[iid].cardId = creature.id;
  expect(races).not.toContain('テスト種族');
  expect(def(g, reg, iid).races).toContain('テスト種族');
  const before = activeStatics(g, reg).length;
  g.turnStatics.push({ controller: 0, source: iid, static: { type: 'power', amount: 1000 } } as never);
  expect(activeStatics(g, reg)).toHaveLength(before + 1);
});
