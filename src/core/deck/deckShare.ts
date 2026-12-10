import { normalizeCardName } from './deckText';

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

/** 共有で渡すもの。ids は「正規化したカード名 → カード ID（書いた順）」。同じ名前の別カード（再録・同名の別版）を取り違えないための手がかり */
export interface DeckShare {
  text: string;
  ids?: Record<string, string[]>;
}

/** デッキのテキストを共有 URL にする（deflate で圧縮。値の先頭 "z" はテキストだけ、"y" は ID つきの JSON） */
export async function deckShareUrl(text: string, base: string, ids?: Record<string, string[]>): Promise<string> {
  const body = ids && Object.keys(ids).length ? JSON.stringify({ t: text, ids }) : text;
  const packed = await pipe(new TextEncoder().encode(body), new CompressionStream('deflate-raw'));
  return `${base.split('#')[0]}#${KEY}${body === text ? 'z' : 'y'}${toBase64Url(packed)}`;
}

/** URL のハッシュからテキストとカード ID を取り出す（無い・壊れているときは null） */
export async function readDeckShare(hash: string): Promise<DeckShare | null> {
  const h = hash.replace(/^#/, '');
  if (!h.startsWith(KEY)) return null;
  const v = h.slice(KEY.length);
  try {
    const packed = v.startsWith('z') || v.startsWith('y');
    const bytes = packed ? await pipe(fromBase64Url(v.slice(1)), new DecompressionStream('deflate-raw')) : fromBase64Url(v);
    const body = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const share: DeckShare = v.startsWith('y') ? (({ t, ids }) => ({ text: String(t ?? ''), ids }))(JSON.parse(body)) : { text: body };
    return share.text.trim() ? share : null;
  } catch {
    return null;
  }
}

/** URL のハッシュからデッキのテキストを取り出す（無い・壊れているときは null）。圧縮していない古い URL も読む */
export async function readDeckShareHash(hash: string): Promise<string | null> {
  return (await readDeckShare(hash))?.text ?? null;
}

/** テキストの先頭「# デッキ名」 */
export function deckNameFromText(text: string): string | undefined {
  return /^#\s+(.+)$/m.exec(text)?.[1]?.trim() || undefined;
}

/** デッキのカード ID を、deckToText に書くカード名（正規化）ごとにまとめる */
export function deckShareIds(cards: Record<string, number>, registry: Record<string, { name: string } | undefined>): Record<string, string[]> {
  const ids: Record<string, string[]> = {};
  for (const [id, n] of Object.entries(cards)) {
    if (n <= 0) continue;
    const key = normalizeCardName(registry[id]?.name ?? id);
    (ids[key] ??= []).push(id);
  }
  return ids;
}
