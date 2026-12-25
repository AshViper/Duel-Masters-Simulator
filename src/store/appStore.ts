import { create } from 'zustand';
import { buildRegistry, type CardRegistry } from '../core/cards/registry';
import type { CardDefinition } from '../core/cards/types';
import { unifySameName } from '../core/cards/officialConvert';
import { setUserLineDefs, type LineDefs } from '../core/cards/lineDefs';

/** 能力を読み終えたカード（同名カードをそろえる前）。1枚足した時に、ほかのカードを読み直さないために持つ */
let parsed = new Map<string, CardDefinition>();

/** 保存済みのカードをすべて読み込む */
async function loadAllCards(lineDefs: LineDefs | undefined): Promise<{ cards: CardDefinition[]; registry: CardRegistry }> {
  parsed = new Map((await parseCards(await db.customCards.toArray(), lineDefs)).map((c) => [c.id, c]));
  return cardState();
}
/** parsed から画面・対戦で使う一覧と辞書を作る（並びは IndexedDB と同じ ID 順） */
function cardState(): { cards: CardDefinition[]; registry: CardRegistry } {
  const cards = unifySameName([...parsed.values()].sort((a, b) => (a.id < b.id ? -1 : 1)));
  return { cards, registry: registryOf(cards) };
}

/** カードの読み込みと変更は1つずつ行う（読み込みの途中に足したカードが一覧から漏れないように） */
let cardJobs: Promise<unknown> = Promise.resolve();
function inOrder<T>(job: () => Promise<T>): Promise<T> {
  const p = cardJobs.then(job);
  cardJobs = p.catch(() => undefined);
  return p;
}

/** オンライン対戦中に相手から受け取ったカード。手元のカードを読み直しても辞書から消さない（消すと盤面が描けない） */
let battleCards: CardDefinition[] = [];
function registryOf(cards: CardDefinition[]): CardRegistry {
  const reg = buildRegistry(cards);
  // 同じ ID のカードは受け取った定義を正とする（エンジンはホストで動くため）
  for (const c of battleCards) reg[c.id] = c;
  return reg;
}
/** 対戦用のカードを辞書に重ねる（null で外して手元の辞書に戻す） */
export function setBattleCards(cards: CardDefinition[] | null): void {
  battleCards = cards ?? [];
  useApp.setState({ registry: registryOf(useApp.getState().cards) });
}
import { DEFAULT_FORMAT, type Deck, type DeckFormat } from '../core/deck/rules';
import { db } from '../db/db';
import { parseCards } from './parsedCards';

export type Screen = 'home' | 'decks' | 'builder' | 'library' | 'coverage' | 'setup' | 'battle' | 'settings' | 'history' | 'official' | 'online';

export interface Settings {
  cpuDelayMs: number;
  confirmEndTurn: boolean;
  /** 誘発した能力を1つずつ確認しながら解決する */
  stepTriggers?: boolean;
  format: DeckFormat;
  /** オンライン対戦で相手に見せる名前 */
  playerName: string;
  /** 利用者が取り込んだ、能力の文ごとの効果定義（読めない能力を自動処理にする） */
  lineDefs?: LineDefs;
}

const DEFAULT_SETTINGS: Settings = { cpuDelayMs: 700, confirmEndTurn: false, format: DEFAULT_FORMAT, playerName: '', stepTriggers: true };

interface AppState {
  screen: Screen;
  ready: boolean;
  cards: CardDefinition[];
  registry: CardRegistry;
  decks: Deck[];
  editingDeckId: string | null;
  /** デッキ構築を開いた時に「テキストから取り込み」を開く */
  /** デッキ構築を開いた時に「テキストから作成」を開く。文字列なら、その内容を貼り付けた状態で読み取る */
  pendingTextImport: boolean | string;
  /** 共有 URL で受け取ったカード ID（正規化したカード名 → ID）。同名の別カードを取り違えないために使う */
  pendingTextImportIds?: Record<string, string[]>;
  settings: Settings;
  recentDeckIds: string[];
  go: (s: Screen) => void;
  init: () => Promise<void>;
  saveDeck: (d: Deck) => Promise<void>;
  deleteDeck: (id: string) => Promise<void>;
  duplicateDeck: (id: string) => Promise<Deck | undefined>;
  newDeck: (name?: string) => Promise<Deck>;
  editDeck: (id: string) => void;
  importCards: (cards: CardDefinition[]) => Promise<void>;
  deleteCard: (id: string) => Promise<void>;
  clearCustomCards: () => Promise<void>;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
  touchRecent: (deckId: string) => Promise<void>;
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

/** 以前のバージョンで同梱していた仮のカード（S01-001 など）の ID */
const LEGACY_SAMPLE_ID = /^S0\d-\d{3}$/;

/**
 * 仮のカードを使っていたデータの掃除（1回だけ）。
 * 仮のカードだけでできたデッキは削除し、他のカードと混ざったデッキからは仮のカードだけを抜く。
 * 仮のカードを含む中断データは読み込めないので削除する。
 */
async function removeLegacySampleData(): Promise<void> {
  if (await db.settings.get('removedSampleCards')) return;
  await db.transaction('rw', db.decks, db.savedGames, db.settings, async () => {
    for (const d of await db.decks.toArray()) {
      const ids = Object.keys(d.cards);
      const legacy = ids.filter((id) => LEGACY_SAMPLE_ID.test(id));
      if (legacy.length === 0) continue;
      if (legacy.length === ids.length) await db.decks.delete(d.id);
      else {
        const cards = { ...d.cards };
        for (const id of legacy) delete cards[id];
        await db.decks.put({ ...d, cards, updatedAt: Date.now() });
      }
    }
    for (const g of await db.savedGames.toArray()) {
      if (Object.values(g.state.cards).some((c) => LEGACY_SAMPLE_ID.test(c.cardId))) await db.savedGames.delete(g.id);
    }
    await db.settings.delete('seededSampleDecks');
    await db.settings.put({ key: 'removedSampleCards', value: true });
  });
}

export const useApp = create<AppState>((set, get) => ({
  screen: 'home',
  ready: false,
  cards: [],
  registry: {},
  decks: [],
  editingDeckId: null,
  pendingTextImport: false,
  settings: DEFAULT_SETTINGS,
  recentDeckIds: [],

  go: (screen) => set({ screen }),

  init: () => inOrder(async () => {
    await removeLegacySampleData();
    const [decks, settingsRow, recentRow] = await Promise.all([
      db.decks.orderBy('updatedAt').reverse().toArray(),
      db.settings.get('settings'),
      db.settings.get('recentDecks'),
    ]);
    const settings: Settings = { ...DEFAULT_SETTINGS, ...((settingsRow?.value as Partial<Settings>) ?? {}) };
    // 能力を読み直す前に、取り込んである効果定義を使えるようにする
    setUserLineDefs(settings.lineDefs);
    const loaded = await loadAllCards(settings.lineDefs);
    const deckIds = new Set(decks.map((d) => d.id));
    set({
      ...loaded,
      decks,
      settings,
      recentDeckIds: ((recentRow?.value as string[]) ?? []).filter((id) => deckIds.has(id)),
      ready: true,
    });
  }),

  saveDeck: async (d) => {
    const deck = { ...d, updatedAt: Date.now() };
    await db.decks.put(deck);
    const others = get().decks.filter((x) => x.id !== d.id);
    set({ decks: [deck, ...others] });
  },

  deleteDeck: async (id) => {
    await db.decks.delete(id);
    set({ decks: get().decks.filter((d) => d.id !== id), recentDeckIds: get().recentDeckIds.filter((x) => x !== id) });
  },

  duplicateDeck: async (id) => {
    const src = get().decks.find((d) => d.id === id);
    if (!src) return;
    const now = Date.now();
    const copy: Deck = { ...src, id: uid(), name: `${src.name}（コピー）`, cards: { ...src.cards }, createdAt: now, updatedAt: now };
    await get().saveDeck(copy);
    return copy;
  },

  newDeck: async (name) => {
    const now = Date.now();
    const d: Deck = { id: uid(), name: name ?? '新しいデッキ', cards: {}, formatId: 'standard', createdAt: now, updatedAt: now };
    await get().saveDeck(d);
    set({ editingDeckId: d.id, screen: 'builder' });
    return d;
  },

  editDeck: (id) => set({ editingDeckId: id, screen: 'builder' }),

  importCards: (cards) => inOrder(async () => {
    await db.customCards.bulkPut(cards);
    for (const c of await parseCards(cards, get().settings.lineDefs)) parsed.set(c.id, c);
    set(cardState());
  }),

  deleteCard: (id) => inOrder(async () => {
    await db.customCards.delete(id);
    parsed.delete(id);
    set(cardState());
  }),

  clearCustomCards: () => inOrder(async () => {
    await db.customCards.clear();
    await db.parsedCards.clear();
    parsed.clear();
    set(cardState());
  }),

  updateSettings: async (patch) => {
    const settings = { ...get().settings, ...patch };
    await db.settings.put({ key: 'settings', value: settings });
    set({ settings });
    // 効果定義が変わったら、保存済みのカードの能力を読み直す
    if ('lineDefs' in patch) {
      await inOrder(async () => {
        setUserLineDefs(settings.lineDefs);
        set(await loadAllCards(settings.lineDefs));
      });
    }
  },

  touchRecent: async (deckId) => {
    const recent = [deckId, ...get().recentDeckIds.filter((x) => x !== deckId)].slice(0, 5);
    await db.settings.put({ key: 'recentDecks', value: recent });
    set({ recentDeckIds: recent });
  },
}));
