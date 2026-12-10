import { describe, expect, it } from 'vitest';
import { deckNameFromText, deckShareIds, deckShareUrl, readDeckShare, readDeckShareHash } from './deckShare';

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
  it('カード ID もいっしょに渡し、同じ名前の別カードを区別できる', async () => {
    const registry = { 'dm:a': { name: 'ボルシャック・ドラゴン' }, 'official:x': { name: 'ボルシャック・ドラゴン' }, 'dm:b': { name: 'アクア・ハルカス' } };
    const ids = deckShareIds({ 'dm:a': 2, 'official:x': 2, 'dm:b': 4, 'dm:c': 0 }, registry);
    expect(ids).toEqual({ 'ボルシャックドラゴン': ['dm:a', 'official:x'], 'アクアハルカス': ['dm:b'] });
    const text = '# t\n《ボルシャック・ドラゴン》×2\n《ボルシャック・ドラゴン》×2\n《アクア・ハルカス》×4\n';
    const url = await deckShareUrl(text, 'https://example.com/', ids);
    await expect(readDeckShare(new URL(url).hash)).resolves.toEqual({ text, ids });
    await expect(readDeckShareHash(new URL(url).hash)).resolves.toBe(text);
  });
});
