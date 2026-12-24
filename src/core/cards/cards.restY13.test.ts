import { describe, expect, it } from 'vitest';
import { c, harness } from '../testing/cardHarness';

/** DMX-08：マーシャル・タッチは、次の行の能力を「戻した時」に使う */
const { T } = harness({
  pon: c('ポン吉', ['マーシャル・タッチ', '相手のパワー2000以下のクリーチャーを１体破壊する。']),
});

describe('DMX-08', () => {
  it('戻すことを条件にした召喚時能力になる', () => {
    const [a] = T.pon.abilities ?? [];
    expect([T.pon.support, a?.when, a?.optional, a?.effects.map((e) => e.type)]).toEqual(['full', 'onSummon', true, ['move', 'ifChosen']]);
  });
});
