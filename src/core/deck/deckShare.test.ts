import { describe, expect, it } from 'vitest';
import { deckNameFromText, deckShareUrl, readDeckShareHash } from './deckShare';

describe('デッキの URL 共有', () => {
  it('テキストを URL にして読み戻せる', async () => {
    const text = '# 赤単速攻\n\n## メインデッキ（4枚）\n《ボルシャック・ドラゴン》×4\n';
    const url = await deckShareUrl(text, 'https://example.com/app/#old');
    expect(url.startsWith('https://example.com/app/#deck=')).toBe(true);
    expect(url.split("#deck=")[1]).not.toMatch(/[+/=]/);
    await expect(readDeckShareHash(new URL(url).hash)).resolves.toBe(text);
    expect(deckNameFromText(text)).toBe('赤単速攻');
  });
  it('関係ないハッシュや壊れた値は null', async () => {
    await expect(readDeckShareHash('#dm-import=a:b')).resolves.toBeNull();
    await expect(readDeckShareHash('#deck=@@@')).resolves.toBeNull();
    await expect(readDeckShareHash('')).resolves.toBeNull();
    await expect(readDeckShareHash('#deck=z@@@')).resolves.toBeNull();
  });
  it('圧縮で短くなり、圧縮していない古い URL も読める', async () => {
    const text = '# 長いデッキ\n' + Array.from({ length: 30 }, (_, i) => `《とても長い名前のクリーチャー${i}》×4`).join('\n');
    const url = await deckShareUrl(text, 'https://example.com/');
    expect(url.length).toBeLessThan(Buffer.from(text).toString('base64url').length / 2);
    await expect(readDeckShareHash('#deck=' + Buffer.from(text).toString('base64url'))).resolves.toBe(text);
  });
});
