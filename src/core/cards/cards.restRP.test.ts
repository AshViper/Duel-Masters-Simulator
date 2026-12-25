import { describe, expect, it } from 'vitest';
import { parseAbilityText } from './textParser';
import { REST_RP01 } from './officialRestRP01';
import { REST_RP04 } from './officialRestRP04';
import { REST_RP20 } from './officialRestRP20';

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
  it('キズナと「xB」が同じ行に続いていても分けて読む', () => {
    const k = parseAbilityText('キズナ（このクリーチャーがバトルゾーンに出た時、自分のクリーチャー１体のP能力を使う）P自分の山札の上から１枚目をマナゾーンに置く。', 'creature');
    expect(k.manualLines).toEqual([]);
    expect(k.abilities.map((a) => a.when)).toEqual(['onSummon', 'onLabelP']);
    const x = parseAbilityText('このクリーチャーがバトルゾーンに出た時、カードを１枚、自分の墓地からマナゾーンに置く。xB相手のアンタップしているクリーチャーを３体選び、持ち主のマナゾーンに置く。', 'creature');
    expect(x.manualLines).toEqual([]);
    expect(x.abilities.map((a) => !!a.superBack)).toEqual([false, true]);
    const comp = parseAbilityText('キズナコンプ（このクリーチャーが攻撃する時、好きな数の自分のクリーチャーのP能力を使う）', 'creature');
    expect(comp.abilities[0]).toMatchObject({ when: 'onAttack', effects: [{ type: 'useAbilityOf', target: { count: 99 } }] });
  });
  it('定義した文は、どれもその定義で読まれる（手動にならない）', () => {
    const bad = Object.keys({ ...REST_RP01, ...REST_RP04, ...REST_RP20 }).filter((k) => !(['creature', 'spell'] as const).some((kind) => !manual(k.replace(/▶/g, '\n▶'), kind)));
    expect(bad).toEqual([]);
  });
});
