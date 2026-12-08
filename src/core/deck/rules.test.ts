import { describe, expect, it } from 'vitest';
import { buildRegistry, parseCardJson, searchCards } from '../cards/registry';
import { SAMPLE_CARDS, SAMPLE_DECKS } from '../testing/fixtureCards';
import { anyCopiesAllowed, copyLimit, DEFAULT_FORMAT, deckCount, deckCountLabel, expandDeck, isDeckLegal, validateDeck } from './rules';

const reg = buildRegistry(SAMPLE_CARDS);

describe('デッキ構成チェック', () => {
  it('サンプルデッキは40枚で合法', () => {
    for (const d of SAMPLE_DECKS) {
      expect(deckCount(d)).toBe(40);
      expect(expandDeck(d)).toHaveLength(40);
      expect(isDeckLegal(d, DEFAULT_FORMAT, reg)).toBe(true);
    }
  });

  it('枚数不足・5枚以上・殿堂をエラーにする', () => {
    expect(validateDeck({ cards: { 'S01-001': 4 } }, DEFAULT_FORMAT, reg).some((i) => i.message.includes('40枚'))).toBe(true);
    expect(validateDeck({ cards: { 'S01-001': 5 } }, DEFAULT_FORMAT, reg).some((i) => i.message.includes('4枚まで'))).toBe(true);
    const fmt = { ...DEFAULT_FORMAT, restricted: { 'S01-013': 1, 'S01-015': 0 }, restrictedPairs: [['S01-001', 'S01-002']] };
    const issues = validateDeck({ cards: { 'S01-013': 2, 'S01-015': 1, 'S01-001': 1, 'S01-002': 1 } }, fmt, reg).map((i) => i.message);
    expect(issues.some((m) => m.includes('殿堂のため1枚'))).toBe(true);
    expect(issues.some((m) => m.includes('プレミアム殿堂'))).toBe(true);
    expect(issues.some((m) => m.includes('殿堂ペア'))).toBe(true);
  });
});

describe('カード検索', () => {
  it('名前・文明・コスト・種族・タイプで絞り込める', () => {
    expect(searchCards(SAMPLE_CARDS, { name: 'ルミナ' }).map((c) => c.id)).toEqual(['S01-001']);
    expect(searchCards(SAMPLE_CARDS, { civilizations: ['fire'], costMax: 2 }).every((c) => c.civilizations.includes('fire') && c.cost <= 2)).toBe(true);
    expect(searchCards(SAMPLE_CARDS, { race: '紅蓮竜' }).length).toBeGreaterThan(0);
    expect(searchCards(SAMPLE_CARDS, { types: ['spell'] }).every((c) => c.type === 'spell')).toBe(true);
    expect(searchCards(SAMPLE_CARDS, { text: 'ブロッカー' }).length).toBeGreaterThan(0);
  });

  it('インポート JSON を検証し、効果定義のないカードは手動処理扱いにする', () => {
    const { cards, errors } = parseCardJson([
      { id: 'X1', name: 'テスト', cost: 3, civilizations: ['fire'], type: 'creature', power: 3000 },
      { id: 'X2', name: '壊れ', cost: 'a', civilizations: ['fire'], type: 'creature' },
    ]);
    expect(cards).toHaveLength(1);
    expect(cards[0].support).toBe('manual');
    expect(errors).toHaveLength(1);
  });
});

describe('同名の別イラスト版', () => {
  it('枚数制限は名前で合計して数える', () => {
    const card = SAMPLE_CARDS[0];
    const reg = { a: { ...card, id: 'a' }, b: { ...card, id: 'b' } };
    const errors = validateDeck({ cards: { a: 3, b: 2 } }, DEFAULT_FORMAT, reg).filter((i) => i.message.includes('4枚まで'));
    expect(errors).toHaveLength(1);
  });
});

describe('何枚入れてもよいカード', () => {
  it('「このカードをデッキに何枚入れてもよい」なら上限なし。殿堂の指定は優先', () => {
    const hachi = { text: 'このカードをデッキに何枚入れてもよい。' };
    expect(anyCopiesAllowed(hachi)).toBe(true);
    expect(anyCopiesAllowed({ text: 'このカードは、4枚より多くデッキに入れることができる。' })).toBe(true);
    expect(anyCopiesAllowed({ text: 'ブロッカー' })).toBe(false);
    const reg = { H: { ...SAMPLE_CARDS[0], id: 'H', text: hachi.text } };
    expect(copyLimit('H', DEFAULT_FORMAT, reg)).toBe(Infinity);
    expect(copyLimit('H', { ...DEFAULT_FORMAT, restricted: { H: 1 } }, reg)).toBe(1);
    expect(copyLimit('X', DEFAULT_FORMAT, reg)).toBe(4);
  });
});

describe('超GRゾーン', () => {
  const base = SAMPLE_DECKS[0].cards;
  const g = (id: string) => ({ ...SAMPLE_CARDS[0], id, name: id, typeLabel: 'GRクリーチャー' });
  const greg = { ...reg, G1: g('G1'), G2: g('G2'), G3: g('G3'), G4: g('G4'), G5: g('G5'), G6: g('G6') };
  it('GRクリーチャーは40枚に数えず、12枚ちょうどなら合法', () => {
    const d = { cards: { ...base, G1: 2, G2: 2, G3: 2, G4: 2, G5: 2, G6: 2 } };
    expect(isDeckLegal(d, DEFAULT_FORMAT, greg)).toBe(true);
    expect(deckCountLabel(d, greg)).toBe('40枚＋超GR12枚');
  });
  it('12枚でない・同名3枚以上はエラー', () => {
    const short = validateDeck({ cards: { ...base, G1: 2 } }, DEFAULT_FORMAT, greg).map((i) => i.message);
    expect(short.some((m) => m.includes('超GRゾーンは12枚'))).toBe(true);
    const many = validateDeck({ cards: { ...base, G1: 3, G2: 2, G3: 2, G4: 2, G5: 2, G6: 1 } }, DEFAULT_FORMAT, greg).map((i) => i.message);
    expect(many.some((m) => m.includes('G1') && m.includes('2枚まで'))).toBe(true);
  });
});
