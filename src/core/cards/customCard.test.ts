import { describe, expect, it } from 'vitest';
import { ABILITY_EXAMPLES, buildCustomCard, customManualLines, type CustomDraft } from './customCard';

const draft: CustomDraft = { name: 'テスト', cost: 3, civilizations: ['fire'], type: 'creature', races: 'A／B', power: 3000, text: '' };

describe('オリジナルカード', () => {
  it('例の能力はすべて自動処理になる', () => {
    for (const [type, lines] of Object.entries(ABILITY_EXAMPLES)) {
      for (const text of lines) {
        const card = buildCustomCard({ ...draft, type: type as CustomDraft['type'], text }, 'custom:x');
        expect(customManualLines(card), `${type}: ${text}`).toEqual([]);
        expect(card.support, `${type}: ${text}`).toBe('full');
      }
    }
  });

  it('入力をカード定義にする（文明なしは無色、呪文はパワーなし）', () => {
    expect(buildCustomCard(draft, 'custom:x').races).toEqual(['A', 'B']);
    const spell = buildCustomCard({ ...draft, civilizations: [], type: 'spell' }, 'custom:y');
    expect(spell.civilizations).toEqual(['zero']);
    expect(spell.power).toBeUndefined();
  });

  it('ツインパクトは呪文の面も読む（名前がカード名と同じでも面が消えない）', () => {
    const card = buildCustomCard({ ...draft, twin: { name: 'テスト', cost: 2, civilizations: ['water'], text: 'カードを2枚引く。' } }, 'custom:x');
    expect(card.twin?.name).toBe('テスト（呪文）');
    expect(card.twin?.abilities).toHaveLength(1);
    expect(card.support).toBe('full');
  });

  it('読めない文は手動処理の行になる', () => {
    const card = buildCustomCard({ ...draft, text: '相手と指相撲をする。' }, 'custom:x');
    expect(customManualLines(card)).toHaveLength(1);
    expect(card.support).not.toBe('full');
  });
});
