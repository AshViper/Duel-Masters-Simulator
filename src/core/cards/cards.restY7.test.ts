import { describe, expect, it } from 'vitest';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_Y } from './officialRestY';

/** DMR-12・DMR-11 の文を実際に動かして確かめる */
const L = lineFinder(REST_Y);

const { T, put, cast, setup, attack, zone, bodies } = harness({
  sg: c('しーるどご', ['シールド・ゴー', L('このクリーチャーを破壊してもよい。そうした場合、カードを１枚引く。')]),
  faceDraw: c('表', ['シールド・ゴー', L('表向きにして自分のシールドゾーンに加えた時、カードを１枚引いてもよい')]),
  kill: spell('はかい', 'クリーチャーを１体破壊する。', { cost: '1' }),
  toMana: c('まな', L('相手の手札を１枚見ないで選び、持ち主のマナゾーンに置く')),
  mill: c('みる', L('自分の山札の上から３枚を墓地に置いてもよい。そうした場合、相手のクリーチャーを')),
  plain: c('ぼん', []),
});

describe('DMR-12・DMR-11', () => {

  it('表向きにシールドへ置かれた時に引ける', () => {
    const s = setup();
    const x = put(s, 0, T.faceDraw.id, 'battle');
    const hand = s.players[0].zones.hand.length;
    const r = cast(s, T.kill.id, (p) => (p.candidates?.includes(x) ? [x] : undefined));
    expect(zone(r, x)).toEqual(['shield']);
    expect(r.players[0].zones.hand.length).toBe(hand + 1);
  });

  it('攻撃時、相手の手札をマナへ置く', () => {
    const s = setup();
    const x = put(s, 0, T.toMana.id, 'battle');
    bodies(s, 1, 'shield', 1);
    const h = put(s, 1, T.plain.id, 'hand');
    s.players[1].zones.hand = [h];
    const r = attack(s, x);
    expect(zone(r, h)).toEqual(['mana']);
  });

  it('定義はすべて全自動', () => {
    for (const d of Object.values(T)) expect([d.name, d.support]).toEqual([d.name, 'full']);
  });
});
