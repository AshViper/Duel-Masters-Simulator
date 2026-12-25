import { useEffect, useState } from 'react';
import parserHash from 'virtual:parser-hash';
import { CUSTOM_PREFIX } from '../core/cards/customCard';
import type { LineDefs } from '../core/cards/lineDefs';
import { applyParsedEffects, OFFICIAL_PREFIX } from '../core/cards/officialConvert';
import type { CardDefinition } from '../core/cards/types';
import { db, type ParsedCardRow } from '../db/db';
import { useApp } from './appStore';

// 能力テキストの読み取りは1枚に数十ミリ秒かかることがある。結果を IndexedDB に残し、
// カードの元データ・読み取りのコード・取り込んだ効果定義のどれかが変わった時だけ読み直す。

/** 画面を固めずに続けて処理する時間（ミリ秒）。これを超えたら、いったんブラウザに処理を返す */
const SLICE_MS = 30;

/** ブラウザに処理を返す。setTimeout は裏のタブで1秒間隔に絞られるので使わない */
function pause(): Promise<void> {
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => {
      port1.close();
      resolve();
    };
    port2.postMessage(null);
  });
}

/** 文字列の53ビットのハッシュ（cyrb53） */
function hash(s: string): string {
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761);
    b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

/**
 * カードごとに重い計算をして、結果を並び順どおりに返す。計算済みなら保存してある結果を使う。
 * name は計算の種類。src/core の外にある計算のしかたを変えた時は、name を変えて古い結果を使わせない。
 */
export async function perCard<T>(name: string, cards: CardDefinition[], lineDefs: LineDefs | undefined, compute: (card: CardDefinition) => T, cancelled?: () => boolean): Promise<T[]> {
  const cached = await db.parsedCards.bulkGet(cards.map((c) => `${name}:${c.id}`)).catch(() => [] as undefined[]);
  const salt = `${parserHash}|${JSON.stringify(lineDefs ?? {})}|`;
  const fresh: ParsedCardRow[] = [];
  // 残せなくても（容量不足など）動作は変わらない。次にまた計算するだけ
  const save = () => {
    if (fresh.length) void db.parsedCards.bulkPut(fresh.splice(0)).catch(() => undefined);
  };
  const out: T[] = [];
  let since = performance.now();
  for (const [i, card] of cards.entries()) {
    const key = hash(salt + JSON.stringify(card));
    const hit = cached[i];
    if (hit?.key === key) out.push(hit.value as T);
    else {
      const value = compute(card);
      out.push(value);
      fresh.push({ id: `${name}:${card.id}`, key, value });
      // 初回は時間がかかるので、途中で閉じても続きから始められるように少しずつ残す
      if (fresh.length >= 100) save();
    }
    if (performance.now() - since > SLICE_MS) {
      await pause();
      if (cancelled?.()) break;
      since = performance.now();
    }
  }
  save();
  return out;
}

/** perCard を画面から使う。計算が終わるまでは null（カードが変わった時は、終わるまで前の結果） */
export function usePerCard<T>(name: string, cards: CardDefinition[], compute: (card: CardDefinition) => T): { card: CardDefinition; value: T }[] | null {
  const [result, setResult] = useState<{ card: CardDefinition; value: T }[] | null>(null);
  useEffect(() => {
    let stop = false;
    void perCard(name, cards, useApp.getState().settings.lineDefs, compute, () => stop).then((values) => {
      if (!stop) setResult(cards.map((card, i) => ({ card, value: values[i] })));
    });
    return () => {
      stop = true;
    };
  }, [name, cards, compute]);
  return result;
}

const parse = (card: CardDefinition) => (card.id.startsWith(OFFICIAL_PREFIX) || card.id.startsWith(CUSTOM_PREFIX) ? applyParsedEffects(card) : card);

/** 保存済みの公式カードとオリジナルカードの能力テキストを読む（読み取りを改良すると、自動で反映される） */
export function parseCards(cards: CardDefinition[], lineDefs: LineDefs | undefined): Promise<CardDefinition[]> {
  return perCard('parsed', cards, lineDefs, parse);
}
