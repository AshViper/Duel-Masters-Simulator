/**
 * デッキ構成を URL で共有する。deckToText のテキストを URL のハッシュ（#deck=…）に入れる。
 * カード ID ではなくカード名で持つので、受け取った側は「テキスト取込」で自分のカードに照合できる。
 * ハッシュはサーバーに送られない。
 */
const KEY = 'deck=';

function toBase64Url(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(s: string): Uint8Array {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}

/** デッキのテキストを共有 URL にする（deflate で圧縮。値の先頭 "z" が圧縮の印） */
export async function deckShareUrl(text: string, base: string): Promise<string> {
  const raw = new TextEncoder().encode(text);
  const packed = await pipe(raw, new CompressionStream('deflate-raw'));
  return `${base.split('#')[0]}#${KEY}z${toBase64Url(packed)}`;
}

/** URL のハッシュからデッキのテキストを取り出す（無い・壊れているときは null）。圧縮していない古い URL も読む */
export async function readDeckShareHash(hash: string): Promise<string | null> {
  const h = hash.replace(/^#/, '');
  if (!h.startsWith(KEY)) return null;
  const v = h.slice(KEY.length);
  try {
    const bytes = v.startsWith('z') ? await pipe(fromBase64Url(v.slice(1)), new DecompressionStream('deflate-raw')) : fromBase64Url(v);
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return text.trim() ? text : null;
  } catch {
    return null;
  }
}

/** テキストの先頭「# デッキ名」 */
export function deckNameFromText(text: string): string | undefined {
  return /^#\s+(.+)$/m.exec(text)?.[1]?.trim() || undefined;
}
