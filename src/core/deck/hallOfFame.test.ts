import { describe, expect, it } from 'vitest';
import type { CardRegistry } from '../cards/registry';
import { HALL_LIMITS, HALL_NAMES, hallKey, PREMIUM_NAMES } from './hallOfFame';
import { copyLimit, DEFAULT_FORMAT, validateDeck } from './rules';

const reg = Object.fromEntries(
  ['アクア・メルゲ', '暴龍警報', '魔導管理室 カリヤドネ／ハーミット・サークル', '俳句爵 Drache der\'Bande', '禁断英雄 モモキングダムX', '未来王龍 モモキングJO', '普通の'].map((name) => [name, { id: name, name }]),
) as unknown as CardRegistry;

describe('殿堂レギュレーション', () => {
  it('名前で上限が決まる（表記ゆれ・ツインパクト込み）', () => {
    expect(HALL_LIMITS.size).toBe(new Set([...HALL_NAMES, ...PREMIUM_NAMES].map(hallKey)).size);
    expect(HALL_LIMITS.size).toBe(HALL_NAMES.length + PREMIUM_NAMES.length);
    const limit = (id: string) => copyLimit(id, DEFAULT_FORMAT, reg);
    expect(Object.keys(reg).map(limit)).toEqual([0, 1, 1, 1, 4, 4, 4]);
    expect(copyLimit('暴龍警報', { ...DEFAULT_FORMAT, restricted: { 暴龍警報: 4 } }, reg)).toBe(4);
  });
  it('コンビは同時に入れられない', () => {
    const issues = validateDeck({ cards: { '禁断英雄 モモキングダムX': 1, '未来王龍 モモキングJO': 1 } }, DEFAULT_FORMAT, reg);
    expect(issues.some((i) => i.message.startsWith('プレミアム殿堂コンビ'))).toBe(true);
  });
});
