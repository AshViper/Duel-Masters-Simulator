import { describe, expect, it } from 'vitest';
import { cutoutWhite } from './cutoutImage';

/** w×h の画像。'.' は白、'#' は暗い色、'o' はカードの中の白（暗い色に囲まれている） */
function img(rows: string[]): { px: Uint8ClampedArray; w: number; h: number } {
  const h = rows.length;
  const w = rows[0].length;
  const px = new Uint8ClampedArray(w * h * 4);
  rows.forEach((r, y) =>
    [...r].forEach((ch, x) => {
      const v = ch === '#' ? 40 : 255;
      px.set([v, v, v, 255], (y * w + x) * 4);
    }),
  );
  return { px, w, h };
}
const alpha = (p: Uint8ClampedArray, w: number, x: number, y: number) => p[(y * w + x) * 4 + 3];

describe('cutoutWhite', () => {
  it('端から続く白だけを透明にし、カードの中の白は残す', () => {
    const { px, w, h } = img(['..###..', '..#o#..', '#######', '..#o#..', '..###..']);
    cutoutWhite(px, w, h);
    expect(alpha(px, w, 0, 0)).toBe(0);
    expect(alpha(px, w, 6, 4)).toBe(0);
    expect(alpha(px, w, 2, 0)).toBe(255);
    expect(alpha(px, w, 3, 1)).toBe(255);
    expect(alpha(px, w, 3, 3)).toBe(255);
  });

  it('白のない画像は何も変えない', () => {
    const { px, w, h } = img(['###', '#o#', '###']);
    cutoutWhite(px, w, h);
    for (let i = 0; i < w * h; i++) expect(px[i * 4 + 3]).toBe(255);
  });
});
