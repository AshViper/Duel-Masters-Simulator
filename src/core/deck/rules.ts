import { needsManual } from '../cards/types';
import type { CardRegistry } from '../cards/registry';
import { HALL_LIMITS, HALL_PAIRS, hallKey } from './hallOfFame';

/** デッキ構成ルール。フォーマットごとに差し替えられる。 */
export interface DeckFormat {
  id: string;
  name: string;
  deckSize: number;
  maxCopies: number;
  /** 殿堂（1枚まで）・プレミアム殿堂（0枚）など、カードIDごとの上限 */
  restricted: Record<string, number>;
  /** 殿堂ペアなど：組み合わせのうち1種類までしか入れられない */
  restrictedPairs: string[][];
}

export const DEFAULT_FORMAT: DeckFormat = {
  id: 'standard',
  name: 'スタンダード（40枚・同名4枚まで）',
  deckSize: 40,
  maxCopies: 4,
  restricted: {},
  restrictedPairs: [],
};

export interface Deck {
  id: string;
  name: string;
  /** cardId → 枚数 */
  cards: Record<string, number>;
  formatId: string;
  /** 一覧・ホームでサムネイルに使うカード（未指定・デッキに無いときは自動で選ぶ） */
  coverCardId?: string;
  /** スリーブ（裏面の見た目。ui/sleeves.ts の id）。未指定なら全体の標準 */
  sleeve?: string;
  createdAt: number;
  updatedAt: number;
}

/** 超次元ゾーンに入れられるカードの枚数 */
export const HYPERSPATIAL_MAX = 8;

/** 超次元ゾーンに入れるカード（サイキック・クリーチャー）の枚数 */
export function hyperspatialCount(deck: Pick<Deck, 'cards'>, registry: CardRegistry): number {
  return Object.entries(deck.cards).reduce((a, [id, n]) => a + (registry[id]?.psychic ? n : 0), 0);
}

/** 超GRゾーンの枚数（0枚か、ちょうど12枚）と同名の上限 */
export const GR_ZONE_SIZE = 12;
export const GR_MAX_COPIES = 2;

/** GRクリーチャー（超GRゾーンに入れるカード）か */
export function isGrDef(card: { typeLabel?: string } | undefined): boolean {
  return /GR/.test(card?.typeLabel ?? '');
}

/** 超GRゾーンに入れるカード（GRクリーチャー）の枚数 */
export function grCount(deck: Pick<Deck, 'cards'>, registry: CardRegistry): number {
  return Object.entries(deck.cards).reduce((a, [id, n]) => a + (isGrDef(registry[id]) ? n : 0), 0);
}

/** 最終禁断フィールド（FORBIDDEN STAR）の枚数。デッキの40枚には数えない（ゲーム開始時にバトルゾーンに置く5枚組） */
export function finalForbiddenCount(deck: Pick<Deck, 'cards'>, registry: CardRegistry): number {
  return Object.entries(deck.cards).reduce((a, [id, n]) => a + (registry[id]?.forbidden?.final ? n : 0), 0);
}

/** 一覧に出す枚数の表記（「40枚」「40枚＋超次元3枚」） */
export function deckCountLabel(deck: Pick<Deck, 'cards'>, registry: CardRegistry): string {
  const hyper = hyperspatialCount(deck, registry);
  const star = finalForbiddenCount(deck, registry);
  const gr = grCount(deck, registry);
  return `${deckCount(deck) - hyper - star - gr}枚${hyper ? `＋超次元${hyper}枚` : ''}${gr ? `＋超GR${gr}枚` : ''}${star ? `＋最終禁断${star}枚` : ''}`;
}

export function deckCount(deck: Pick<Deck, 'cards'>): number {
  return Object.values(deck.cards).reduce((a, b) => a + b, 0);
}

export interface DeckIssue {
  level: 'error' | 'warning';
  message: string;
}

/** 「このカードをデッキに何枚入れてもよい」（旧「4枚より多くデッキに入れることができる」）のカード */
export function anyCopiesAllowed(card: { text?: string } | undefined): boolean {
  const t = (card?.text ?? '').normalize('NFKC');
  return /デッキに何枚入れてもよい|4枚(?:より多く|以上)デッキに入れることができる/.test(t);
}

/** そのカードを何枚まで入れられるか（設定の指定 → 公式の殿堂（名前で判定） → 通常の上限） */
export function copyLimit(id: string, format: DeckFormat, registry: CardRegistry): number {
  const name = registry[id]?.name;
  return format.restricted[id] ?? (name ? HALL_LIMITS.get(hallKey(name)) : undefined) ?? (anyCopiesAllowed(registry[id]) ? Infinity : format.maxCopies);
}

/** デッキに入っている同名カード（別イラスト版を含む）の合計枚数。枚数制限は名前で数える */
export function sameNameCount(cards: Record<string, number>, id: string, registry: CardRegistry): number {
  const name = registry[id]?.name;
  if (name === undefined) return cards[id] ?? 0;
  return Object.entries(cards).reduce((a, [other, n]) => a + (registry[other]?.name === name ? n : 0), 0);
}

export function validateDeck(deck: Pick<Deck, 'cards'>, format: DeckFormat, registry: CardRegistry): DeckIssue[] {
  const issues: DeckIssue[] = [];
  // サイキック・クリーチャーは山札ではなく超次元ゾーンに入れる（8枚まで）
  const hyper = hyperspatialCount(deck, registry);
  const star = finalForbiddenCount(deck, registry);
  const gr = grCount(deck, registry);
  const total = deckCount(deck) - hyper - star - gr;
  const size = format.deckSize + Math.max(0, ...Object.keys(deck.cards).map((id) => (deck.cards[id] ? (registry[id]?.keywords?.deckPlus ?? 0) : 0)));
  if (total !== size) issues.push({ level: 'error', message: `デッキは${size}枚にしてください（現在${total}枚${hyper ? `・超次元ゾーン${hyper}枚は別` : ''}${gr ? `・超GRゾーン${gr}枚は別` : ''}）` });
  // 超GRゾーン：入れるならちょうど12枚、同名は2枚まで
  if (gr && gr !== GR_ZONE_SIZE) issues.push({ level: 'error', message: `超GRゾーンは${GR_ZONE_SIZE}枚ちょうどにしてください（現在${gr}枚）` });
  if (star > 1) issues.push({ level: 'error', message: `最終禁断フィールドは1枚までです（現在${star}枚）` });
  if (hyper > HYPERSPATIAL_MAX) issues.push({ level: 'error', message: `超次元ゾーンのカードは${HYPERSPATIAL_MAX}枚までです（現在${hyper}枚）` });
  const checked = new Set<string>();
  for (const [id] of Object.entries(deck.cards)) {
    const card = registry[id];
    const label = card?.name ?? id;
    if (!card) issues.push({ level: 'error', message: `未登録のカードが含まれています: ${id}` });
    // 同名の別イラスト版は1回だけ、合計の枚数で調べる
    if (card && checked.has(card.name)) continue;
    if (card) checked.add(card.name);
    const n = sameNameCount(deck.cards, id, registry);
    const limit = isGrDef(card) ? Math.min(GR_MAX_COPIES, copyLimit(id, format, registry)) : copyLimit(id, format, registry);
    if (n > limit) {
      const kind = limit === 0 ? 'プレミアム殿堂' : limit === 1 ? '殿堂' : '枚数制限';
      issues.push({ level: 'error', message: `${label} は${kind}のため${limit}枚までです（${n}枚）` });
    }
    // カードの「手」マーク（support !== 'full'）と同じ基準で数える
    if (card && needsManual(card)) {
      const detail = card.support === 'manual' ? '効果は手動処理です' : '一部の効果が手動処理です';
      issues.push({ level: 'warning', message: `${label} の${detail}` });
    }
  }
  for (const pair of format.restrictedPairs) {
    const used = pair.filter((id) => (deck.cards[id] ?? 0) > 0);
    if (used.length > 1) issues.push({ level: 'error', message: `殿堂ペア: ${used.map((id) => registry[id]?.name ?? id).join(' / ')} は同時に入れられません` });
  }
  const names = new Set(Object.keys(deck.cards).filter((id) => deck.cards[id] > 0).map((id) => hallKey(registry[id]?.name ?? id)));
  for (const pair of HALL_PAIRS) {
    if (pair.every((n) => names.has(hallKey(n)))) issues.push({ level: 'error', message: `プレミアム殿堂コンビ: ${pair.join(' / ')} は同時に入れられません` });
  }
  return issues;
}

export function isDeckLegal(deck: Pick<Deck, 'cards'>, format: DeckFormat, registry: CardRegistry): boolean {
  return validateDeck(deck, format, registry).every((i) => i.level !== 'error');
}

/** デッキを cardId の配列（40要素）に展開する */
export function expandDeck(deck: Pick<Deck, 'cards'>): string[] {
  const out: string[] = [];
  for (const [id, n] of Object.entries(deck.cards)) for (let i = 0; i < n; i++) out.push(id);
  return out;
}
