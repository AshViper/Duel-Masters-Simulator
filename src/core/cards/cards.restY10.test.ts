import { describe, expect, it } from 'vitest';
import { c, harness, lineFinder } from '../testing/cardHarness';
import { REST_Y } from './officialRestY';

/** DMR-08s・DMX-12 の文を実際に動かして確かめる */
const L = lineFinder(REST_Y);

const { T, put, cast, setup, zone } = harness({
  drg: c('りゅう', [], { race: 'ドラゴン' }),
  plain: c('ぼん', []),
  purge: c('そうじ', L('各プレイヤーはドラゴンではないカードをすべて、自身のマナゾーンから墓地に置く')),
});

describe('DMR-08s・DMX-12', () => {
  it('ドラゴンでないマナだけ墓地へ置く', () => {
    const s = setup();
    const d = put(s, 0, T.drg.id, 'mana');
    const p = put(s, 1, T.plain.id, 'mana');
    const r = cast(s, T.purge.id);
    expect(zone(r, d, p)).toEqual(['mana', 'graveyard']);
  });

  it('定義はすべて全自動', () => {
    for (const d of Object.values(T)) expect([d.name, d.support]).toEqual([d.name, 'full']);
  });
});
