import { describe, expect, it } from 'vitest';
import { parseAbilityText } from './textParser';

describe('各ターンに一度（公式Q&A 44212：使わなければ次の機会に使える）', () => {
  const first = (t: string) => parseAbilityText(t, 'creature').abilities[0];
  it('任意の能力は使った時だけ数える', () => {
    expect(first('各ターンに一度、クリーチャーが出た時、自分の山札の上から1枚目をシールド化してもよい。')).toMatchObject({ oncePerTurn: true, oncePerTurnOnUse: true });
  });
  it('「はじめて」は使わなくても数える', () => {
    const a = first('各ターン、このクリーチャーがはじめて攻撃する時、カードを1枚引いてもよい。');
    expect(a.oncePerTurn).toBe(true);
    expect(a.oncePerTurnOnUse).toBeUndefined();
  });
});
