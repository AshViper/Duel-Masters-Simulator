import { describe, expect, it } from 'vitest';
import { convertOfficialCard } from './officialConvert';

// 公式の表記（角かっこなしの「P…」、「P能力を使う」）のキズナ
const card = (abilities: string[]) =>
  convertOfficialCard({ id: 'kz-1', detailUrl: '', faces: [{ name: 'きずな', packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '', race: 'テスト', civilization: '光', type: 'クリーチャー', power: '1000', cost: '2', abilities }] } as never);

describe('キズナ（公式の表記）', () => {
  it.each(['キズナ（このクリーチャーがバトルゾーンに出た時、自分のクリーチャー１体のP能力を使う）', 'キズナプラス（このクリーチャーが攻撃する時、その下にあるカードを１枚、自分の墓地に置いてもよい。そうしたら、このクリーチャーと自分の他のクリーチャー１体のP能力を使う）'])('%s', (line) => {
    const c = card([`${line}\n\nPクリーチャーを１体選び、タップする。`]);
    expect(c.support).toBe('full');
    expect(c.abilities?.map((a) => a.when)).toContain('onLabelP');
    expect(c.abilities).toHaveLength(2);
  });
});
