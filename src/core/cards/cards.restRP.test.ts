import { describe, expect, it } from 'vitest';
import { parseAbilityText } from './textParser';

const manual = (text: string, kind: 'creature' | 'spell' = 'creature') => {
  const p = parseAbilityText(text, kind);
  return p.manualLines.length > 0 || JSON.stringify(p).includes('"type":"manual"');
};

describe('DMRPの手動だった文', () => {
  it('「oB」はスーパー・S・トリガー、キズナのあるカードではキズナの能力の印', () => {
    const spell = parseAbilityText('oB 相手のクリーチャーをすべて破壊する。', 'spell');
    expect(spell.abilities[0]).toMatchObject({ when: 'onCast', superBack: true });
    const kizuna = parseAbilityText('キズナプラス（このクリーチャーが攻撃する時、その下にあるカードを１枚、自分の墓地に置いてもよい。そうしたら、このクリーチャーと自分の他のクリーチャー１体の oB  能力を使う）\noB カードを２枚引く。その後、自分の手札を１枚捨てる。', 'creature');
    expect(kizuna.manualLines).toEqual([]);
    expect(kizuna.abilities.map((a) => a.when)).toEqual(['onAttack', 'onLabelP']);
  });
  it('DMRP-01〜03の定義した文は手動にならない', () => {
    expect(manual('このクリーチャーは、自分の手札が２枚以下なら召喚できる。')).toBe(false);
    expect(manual('相手のクリーチャーは、次の相手のターンのはじめにアンタップしない。', 'spell')).toBe(false);
    expect(manual('このクリーチャーは、アンタップした時、相手のシールドを２つブレイクする。')).toBe(false);
  });
});
