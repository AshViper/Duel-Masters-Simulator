import { describe, expect, it } from 'vitest';
import { diagnoseManualLine } from './textParser';

describe('手動の能力の診断（diagnoseManualLine）', () => {
  it('読めた文・途中まで読めた部分・止まった部分に分ける', () => {
    const d = diagnoseManualLine('このクリーチャーが出た時、カードを1枚引く。その後、ふしぎなほにゃららをする。', 'creature');
    expect(d.readText).toBe('このクリーチャーが出た時、カードを1枚引く。');
    expect(d.partText).toBe('その後、');
    expect(d.stuckText).toBe('ふしぎなほにゃららをする。');
    expect(d.stage).toBe('body');
  });
  it('誘発で止まる', () => {
    const d = diagnoseManualLine('このクリーチャーがほにゃららした時、相手のクリーチャーを1体破壊する。', 'creature');
    expect(d.stage).toBe('trigger');
    expect(d.partText + d.stuckText).toBe(d.line);
  });
  it('呪文の本文の途中で止まり、未知語を返す', () => {
    const d = diagnoseManualLine('相手のクリーチャーを1体選び、ぐるぐるにする。', 'spell');
    expect(d.partText).toBe('相手のクリーチャーを1体選び、');
    expect(d.unknown).toContain('ぐるぐる');
  });
});
