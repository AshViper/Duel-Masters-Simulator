import { describe, expect, it } from 'vitest';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_EZ } from './officialRestEZ';

const L = lineFinder(REST_EZ);
const isSpell = (line: string) => !!REST_EZ[line].abilities?.some((a) => a.when === 'onCast');

const { T, put, cast, setup, zone } = harness({
  slide: c('すべり', [L('NEOクリーチャー１体の下に')]),
  neo: c('ねお', [], { type: 'NEOクリーチャー', power: '2000' }),
  fire: c('ひ', [], { civ: '火' }),
  peek: spell('のぞき', L('このようにして見せたカードが火または自然なら'), { civ: '水' }),
  shinobi: c('しのび', [L('自分の他のシノビを')], { race: 'シノビ' }),
  other: c('べつ', [], { race: 'シノビ' }),
});

describe('REST_EZ', () => {
  it('定義した文はすべて全自動', () => {
    const cards = Object.keys(REST_EZ).map((line, i) => (isSpell(line) ? spell(`ez${i}`, line) : c(`ez${i}`, line)));
    expect(cards.filter((d) => d.support !== 'full').map((d) => d.abilityText)).toEqual([]);
  });

  it('破壊されるかわりにNEOの下に置く。NEOがなければ破壊される', () => {
    const s = setup();
    const a = put(s, 0, T.slide.id, 'battle');
    const n = put(s, 0, T.neo.id, 'battle');
    const r = cast(s, T.ownKill.id, (p) => (p.kind === 'selectCards' && p.candidates?.includes(a) ? [a] : undefined));
    expect(r.cards[n].under).toContain(a);
    const t = setup();
    const b = put(t, 0, T.slide.id, 'battle');
    expect(zone(cast(t, T.ownKill.id), b)).toEqual(['graveyard']);
  });

  it('見せたカードが火なら相手クリーチャーを戻せる', () => {
    const s = setup();
    const foe = put(s, 1, T.body.id, 'battle');
    for (let i = 0; i < 5; i++) put(s, 0, T.fire.id, 'deck');
    expect(zone(cast(s, T.peek.id), foe)).toEqual(['hand']);
  });

  it('かわりに他のシノビを破壊する', () => {
    const s = setup();
    const a = put(s, 0, T.shinobi.id, 'battle');
    const b = put(s, 0, T.other.id, 'battle');
    const r = cast(s, T.ownKill.id, (p) => (p.kind === 'selectCards' && p.candidates?.includes(a) ? [a] : undefined));
    expect(zone(r, a, b)).toEqual(['battle', 'graveyard']);
  });

  it('どの定義も、出す・唱える・攻撃・ターン終了でエラーにならない', () => {
    for (const [i, line] of Object.keys(REST_EZ).entries()) {
      const d = isSpell(line) ? spell(`smoke${i}`, line) : c(`smoke${i}`, line);
      const h = harness({ d });
      const s = h.setup();
      for (const p of [0, 1] as const) {
        h.bodies(s, p, 'battle', 2);
        h.bodies(s, p, 'hand', 2);
        h.bodies(s, p, 'graveyard', 2);
        h.bodies(s, p, 'shield', 2);
        h.bodies(s, p, 'mana', 2);
      }
      let r = h.cast(s, h.T.d.id);
      const me = r.players[0].zones.battle.find((x) => r.cards[x].cardId === h.T.d.id);
      if (me && !isSpell(line)) {
        r.cards[me].enteredTurn = 0;
        r.cards[me].tapped = false;
        try {
          r = h.attack(r, me);
        } catch (e) {
          if (!/攻撃でき|その攻撃は/.test((e as Error).message)) throw new Error(`${line}: ${(e as Error).message}`);
        }
      }
      if (!r.pending && r.winner === undefined && r.activePlayer === 0) h.endTurn(r);
    }
  }, 120000);
});
