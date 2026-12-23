import { describe, expect, it } from 'vitest';
import { c, harness, lineFinder, spell } from '../testing/cardHarness';
import { REST_EX03 } from './officialRestEx03';

// 手動が残っていた公式カードの文（officialRestEx03.ts）
const L = lineFinder(REST_EX03);
const h = harness({
  hasa: c('はさ目', L('墓地に置くかわりに持ち主のマナゾーンに置く'), { power: '6000' }),
  trent: c('トレント', L('山札の一番下に置いてもよい')),
  kill: spell('ねらい', '相手のクリーチャーを１体選び、破壊する。'),
});
const { T, put, attack, newGame, cast, setup, zone } = h;

describe('ex03', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('バトルで破壊される相手はマナゾーンへ', () => {
    let s = newGame();
    const a = put(s, 0, T.hasa.id, 'battle');
    const b = put(s, 1, T.body.id, 'battle');
    s.cards[b].tapped = true;
    s = attack(s, a, b);
    expect(zone(s, a, b)).toEqual(['battle', 'mana']);
  });
  it('他のクリーチャーが離れる時、かわりにこのクリーチャーを山札の下に置く', () => {
    let s = setup();
    const t = put(s, 1, T.trent.id, 'battle');
    const a = put(s, 1, T.body.id, 'battle');
    s = cast(s, T.kill.id, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect(zone(s, t, a)).toEqual(['deck', 'battle']);
  });
});
