import { describe, expect, it } from 'vitest';
import { deckNameFromText, deckShareUrl, readDeckShareHash } from './deckShare';

describe('デッキの URL 共有', () => {
  it('テキストを URL にして読み戻せる', () => {
    const text = '# 赤単速攻\n\n## メインデッキ（4枚）\n《ボルシャック・ドラゴン》×4\n';
    const url = deckShareUrl(text, 'https://example.com/app/#old');
    expect(url.startsWith('https://example.com/app/#deck=')).toBe(true);
    expect(url.split("#deck=")[1]).not.toMatch(/[+/=]/);
    expect(readDeckShareHash(new URL(url).hash)).toBe(text);
    expect(deckNameFromText(text)).toBe('赤単速攻');
  });
  it('関係ないハッシュや壊れた値は null', () => {
    expect(readDeckShareHash('#dm-import=a:b')).toBeNull();
    expect(readDeckShareHash('#deck=@@@')).toBeNull();
    expect(readDeckShareHash('')).toBeNull();
  });
});
