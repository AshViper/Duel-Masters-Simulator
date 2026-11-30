import { useEffect, useState } from 'react';

/**
 * 形が四角でないカード（最終禁断：5枚が十字に並んだ画像）の、カードのない部分を透過する。
 * 公式の画像は JPEG で、カードの外が白く塗られている。画像の端から白（に近い色）の続く所だけを透明にする
 * （カードの中の白い部分は端とつながっていないので残る）。境目は少しだけぼかす。
 */

/** 白とみなす明るさ（JPEG のにじみを含める） */
const WHITE = 236;
/** 境目でぼかす明るさの下限（これより暗ければ不透明のまま） */
const EDGE = 200;

/** RGBA の画素（その場で書き換える）。端から続く白を透明にし、透明に接する明るい画素を半透明にする */
export function cutoutWhite(px: Uint8ClampedArray, w: number, h: number): void {
  const isWhite = (i: number) => px[i * 4] >= WHITE && px[i * 4 + 1] >= WHITE && px[i * 4 + 2] >= WHITE;
  const clear = new Uint8Array(w * h);
  const stack: number[] = [];
  const seed = (i: number) => {
    if (!clear[i] && isWhite(i)) {
      clear[i] = 1;
      stack.push(i);
    }
  };
  for (let x = 0; x < w; x++) {
    seed(x);
    seed((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    seed(y * w);
    seed(y * w + w - 1);
  }
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % w;
    if (x > 0) seed(i - 1);
    if (x < w - 1) seed(i + 1);
    if (i >= w) seed(i - w);
    if (i < w * (h - 1)) seed(i + w);
  }
  for (let i = 0; i < w * h; i++) {
    if (clear[i]) {
      px[i * 4 + 3] = 0;
      continue;
    }
    // 透明の隣の明るい画素（JPEG のにじみ）は、明るいほど透かす
    const x = i % w;
    const nearClear = (x > 0 && clear[i - 1]) || (x < w - 1 && clear[i + 1]) || (i >= w && clear[i - w]) || (i < w * (h - 1) && clear[i + w]);
    if (!nearClear) continue;
    const lum = Math.min(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]);
    if (lum > EDGE) px[i * 4 + 3] = Math.round(255 * (1 - (lum - EDGE) / (255 - EDGE)));
  }
}

/** 透過した画像の URL（元の URL ごとに1度だけ作る） */
const done = new Map<string, Promise<string>>();

async function makeCutout(src: string): Promise<string> {
  const img = await createImageBitmap(await (await fetch(src)).blob());
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, img.width, img.height);
  cutoutWhite(data.data, img.width, img.height);
  ctx.putImageData(data, 0, 0);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
  if (!blob) throw new Error('画像を作れませんでした');
  return URL.createObjectURL(blob);
}

/** enabled の時、src の画像のカードのない部分を透過した URL を返す。作り終えるまで（失敗した時も）元の URL を返す */
export function useCutoutImage(src: string | null, enabled: boolean): { url: string | null; cut: boolean } {
  const [cut, setCut] = useState<{ src: string; url: string } | null>(null);
  useEffect(() => {
    if (!enabled || !src) return;
    let alive = true;
    let p = done.get(src);
    if (!p) {
      p = makeCutout(src);
      done.set(src, p);
      p.catch(() => done.delete(src));
    }
    p.then((url) => alive && setCut({ src, url }), () => undefined);
    return () => {
      alive = false;
    };
  }, [src, enabled]);
  if (enabled && src && cut?.src === src) return { url: cut.url, cut: true };
  return { url: src, cut: false };
}
