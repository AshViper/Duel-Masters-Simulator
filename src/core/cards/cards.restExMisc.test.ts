import { describe, expect, it } from 'vitest';
import { c, harness, lineFinder } from '../testing/cardHarness';
import { REST_EXM } from './officialRestExMisc';

const L = lineFinder(REST_EXM);
const h = harness({
  star: c('星樹', L('クリーチャーではないカードを')),
  ren: c('紅蓮', L('侵略'), { type: '進化クリーチャー', civ: '火' }),
});
const { T } = h;

describe('EX の残り', () => {
  it('すべて自動処理で、名前指定の侵略が反映される', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
    expect(T.ren.attackSwap?.filter).toMatchObject({ nameIncludes: 'ワンケングレンオー' });
  });
});
