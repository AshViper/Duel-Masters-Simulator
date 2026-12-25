import { describe, expect, it } from 'vitest';
import { convertOfficialCard } from './officialConvert';
import { isRealWorldText, needsManual } from './types';

const card = (abilities: string[]) =>
  convertOfficialCard({ id: 'x', name: 'x', set: 's', faces: [{ name: 'x', packName: 's', type: 'クリーチャー', civilization: '火', cost: '1', power: '1000', race: '', abilities }] } as never);

describe('実物が必要な文', () => {
  const pack = 'ゲーム開始時、相手にデュエマの未開封パックを６つあげてもよい。そうしたらこのクリーチャーをバトルゾーンに置く。';
  it('手動には数えない', () => {
    expect(isRealWorldText(pack)).toBe(true);
    const c = card([pack]);
    expect([c.support, c.realWorld, needsManual(c)]).toEqual(['real', true, false]);
  });
  it('他に読めない文があれば手動のまま', () => {
    const c = card([pack, 'ぴよぴよをぴよぴよする。']);
    expect([c.realWorld, needsManual(c)]).toEqual([true, true]);
  });
});
