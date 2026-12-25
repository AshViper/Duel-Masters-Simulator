import { describe, expect, it } from 'vitest';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_HB } from './officialRestHB';

const L = lineFinder(REST_HB);
const isSpell = (line: string) => !!REST_HB[line].abilities?.some((a) => a.when === 'onCast') || line.startsWith('バトルゾーンに自分のヒューマノイド');

const { T, put, cast, setup, zone, attack } = harness({
  untapVsPsychic: c('みはり', [L('サイキック・クリーチャーとバトルする時')], { power: '9000' }),
  bouncer: c('ハート', [L('バトルしている相手のクリーチャーを持ち主の手札')], { power: '9000' }),
  psychic: c('サイ', [], { type: 'サイキック・クリーチャー', power: '1000' }),
  festival: spell('ひのこ', L('こうしてマナゾーンに置いたのが火のカードなら'), { civ: '火' }),
  fire: c('ひ', [], { civ: '火' }),
  water: c('みず', [], { civ: '水' }),
  barom: c('ばろむ', [L('闇以外のカードをすべて捨てる')], { civ: '闇' }),
  dark: c('やみ', [], { civ: '闇' }),
  green: spell('げんりょく', L('自分の進化ではないクリーチャーを１体、マナゾーンに置く')),
});

describe('REST_HB', () => {
  it('定義した文はすべて全自動', () => {
    const cards = Object.keys(REST_HB).map((line, i) => (isSpell(line) ? spell(`hb${i}`, line) : c(`hb${i}`, line)));
    expect(cards.filter((d) => d.support !== 'full').map((d) => d.name)).toEqual([]);
  });

  it('サイキックとバトルするとアンタップする。それ以外ではタップしたまま', () => {
    for (const [target, tapped] of [[T.psychic.id, false], [T.water.id, true]] as const) {
      const s = setup();
      const a = put(s, 0, T.untapVsPsychic.id, 'battle');
      const f = put(s, 1, target, 'battle');
      s.cards[f].tapped = true;
      const r = attack(s, a, f);
      expect(r.cards[a].tapped).toBe(tapped);
    }
  });

  it('バトルする相手を手札に戻す', () => {
    const s = setup();
    const a = put(s, 0, T.bouncer.id, 'battle');
    const f = put(s, 1, T.water.id, 'battle');
    s.cards[f].tapped = true;
    expect(zone(attack(s, a, f), f)).toEqual(['hand']);
  });

  it('マナに置いたのが火なら呪文は手札に戻る', () => {
    for (const [top, back] of [[T.fire.id, 'hand'], [T.water.id, 'graveyard']] as const) {
      const s = setup();
      put(s, 0, top, 'deck');
      put(s, 0, top, 'deck');
      const r = cast(s, T.festival.id);
      const x = Object.keys(r.cards).find((k) => r.cards[k].cardId === T.festival.id)!;
      expect(zone(r, x)).toEqual([back]);
    }
  });

  it('闇以外を破壊し、手札の闇以外を捨てる', () => {
    const s = setup();
    const w = put(s, 1, T.water.id, 'battle');
    const h = put(s, 1, T.water.id, 'hand');
    const d = put(s, 1, T.dark.id, 'hand');
    expect(zone(cast(s, T.barom.id), w, h, d)).toEqual(['graveyard', 'graveyard', 'hand']);
  });

  it('クリーチャーをマナに置かないと進化は出ない', () => {
    const s = setup();
    const b = put(s, 0, T.water.id, 'battle');
    expect(zone(cast(s, T.green.id), b)).toEqual(['mana']);
  });

  it('どの定義も、出す・唱える・攻撃・ターン終了でエラーにならない', () => {
    for (const [i, line] of Object.keys(REST_HB).entries()) {
      const d = isSpell(line) ? spell(`smoke${i}`, line) : c(`smoke${i}`, line);
      const h = harness({ d });
      const s = h.setup();
      for (const p of [0, 1] as const) {
        for (const z of ['battle', 'hand', 'graveyard', 'shield', 'mana'] as const) h.bodies(s, p, z, 2);
      }
      const r = h.cast(s, h.T.d.id);
      const me = r.players[0].zones.battle.find((x) => r.cards[x].cardId === h.T.d.id);
      let t = r;
      if (me && !isSpell(line)) {
        t.cards[me].enteredTurn = 0;
        t.cards[me].tapped = false;
        try {
          t = h.attack(t, me);
        } catch (e) {
          if (!/攻撃でき|その攻撃は/.test((e as Error).message)) throw new Error(`${line}: ${(e as Error).message}`);
        }
      }
      if (!t.pending && t.winner === undefined && t.activePlayer === 0) h.endTurn(t);
    }
  }, 120000);
});
