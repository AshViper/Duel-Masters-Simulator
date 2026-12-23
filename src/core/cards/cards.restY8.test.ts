import { describe, expect, it } from 'vitest';
import { keywords, power } from '../engine/queries';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_Y } from './officialRestY';

/** DMX-15・DMR-10 の文を実際に動かして確かめる */
const L = lineFinder(REST_Y);

const { T, reg, put, newGame, cast, setup, attack, zone, bodies } = harness({
  sg: c('ごー', ['シールド・ゴー']),
  buff: c('つよい', L('表向きであれば、このクリーチャーのパワーは+4000され、「W・ブレイカー」を得る'), { power: '3000' }),
  keep: c('まもり', L('バトルゾーンにある自分のクリーチャーはすべて「シールド・セイバー」を得る')),
  stay: spell('やまふだ', '自分の山札の上から１枚目を墓地に置く。', { cost: '1' }),
  lock: c('ろっく', L('手札以外のゾーンにカードが置かれる時')),
  mill: c('けずる', L('自分の山札を下から５枚を残して'), { cost: '1' }),
  burn: c('やき', L('シールドをブレイクする時、相手はそのシールドを手札に加えるかわりに見せる'), { power: '9000' }),
  plain: c('ぼん', []),
});

describe('DMX-15・DMR-10', () => {
  it('表向きのシールド・ゴーがある間だけ強くなる', () => {
    const s = newGame();
    const x = put(s, 0, T.buff.id, 'battle');
    expect(power(s, reg, x)).toBe(3000);
    const g = put(s, 0, T.sg.id, 'shield');
    s.cards[g].faceUp = true;
    expect(power(s, reg, x)).toBe(7000);
  });

  it('シールドにある表向きのカードがシールド・セイバーを与える', () => {
    const s = newGame();
    const x = put(s, 0, T.plain.id, 'battle');
    const k = put(s, 0, T.keep.id, 'shield');
    s.cards[k].faceUp = true;
    expect(keywords(s, reg, x).shieldSaver).toBe(true);
  });

  it('山札からは手札以外に置けない', () => {
    const s = setup();
    put(s, 0, T.lock.id, 'battle');
    const r = cast(s, T.stay.id);
    expect(r.players[0].zones.graveyard.length).toBe(1);
  });

  it('山札は下から5枚を残して墓地へ', () => {
    const s = setup();
    const r = cast(s, T.mill.id);
    expect(r.players[0].zones.deck.length).toBe(5);
  });

  it('ブレイクしたトリガーのないシールドは墓地へ', () => {
    const s = setup();
    const x = put(s, 0, T.burn.id, 'battle');
    bodies(s, 1, 'shield', 1);
    const sh = s.players[1].zones.shield[0];
    const r = attack(s, x);
    expect(zone(r, sh)).toEqual(['graveyard']);
  });

  it('定義はすべて全自動', () => {
    for (const d of Object.values(T)) expect([d.name, d.support]).toEqual([d.name, 'full']);
  });
});
