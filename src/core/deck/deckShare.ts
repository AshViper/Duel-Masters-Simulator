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

/** デッキのテキストを共有 URL にする */
export function deckShareUrl(text: string, base: string): string {
  return `${base.split('#')[0]}#${KEY}${toBase64Url(new TextEncoder().encode(text))}`;
}

/** URL のハッシュからデッキのテキストを取り出す（無い・壊れているときは null） */
export function readDeckShareHash(hash: string): string | null {
  const h = hash.replace(/^#/, '');
  if (!h.startsWith(KEY)) return null;
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(fromBase64Url(h.slice(KEY.length)));
    return text.trim() ? text : null;
  } catch {
    return null;
  }
}

/** テキストの先頭「# デッキ名」 */
export function deckNameFromText(text: string): string | undefined {
  return /^#\s+(.+)$/m.exec(text)?.[1]?.trim() || undefined;
}
