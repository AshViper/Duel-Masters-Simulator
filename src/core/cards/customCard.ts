import { applyParsedEffects, faceKind } from './officialConvert';
import { parseAbilityText } from './textParser';
import type { CardDefinition, CardType, Civilization } from './types';

// 利用者が画面で作るオリジナルカード。能力は公式と同じ書き方の日本語で書き、公式カードと同じ読み取りで自動処理にする。

export const CUSTOM_PREFIX = 'custom:';

export interface CustomDraft {
  name: string;
  cost: number;
  /** 空なら無色 */
  civilizations: Civilization[];
  type: CardType;
  /** 「/」区切り */
  races: string;
  power: number;
  text: string;
  /** 縮小した絵の data URL。カード定義に入れるので、バックアップ・オンライン対戦にそのまま乗る */
  imageUrl?: string;
  /** 枠の作り（無ければ全面絵） */
  frame?: CardDefinition['frame'];
  ornament?: CardDefinition['ornament'];
  frameUrl?: string;
  /** ツインパクトの呪文の面（クリーチャー・進化・呪文） */
  twin?: { name: string; cost: number; civilizations: Civilization[]; text: string; imageUrl?: string };
}

export const hasPower = (type: CardType) => type === 'creature' || type === 'evolution';

const civsOf = (c: Civilization[]): Civilization[] => (c.length ? c : ['zero']);
const tidy = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean).join('\n');

export const canTwin = (type: CardType) => hasPower(type) || type === 'spell';

export function buildCustomCard(d: CustomDraft, id: string): CardDefinition {
  const name = d.name.trim();
  // 呪文の面の名前がカード名と同じだと、公式の古い保存の直し（applyParsedEffects）がハイパー化と取り違える。見えない文字を足して区別する
  const spellName = d.twin?.name.trim() || '呪文';
  const twin = d.twin && canTwin(d.type)
    ? { name: spellName === name ? `${spellName}\u200b` : spellName, cost: d.twin.cost, civilizations: civsOf(d.twin.civilizations), text: tidy(d.twin.text), ...(d.twin.imageUrl ? { imageUrl: d.twin.imageUrl } : {}) }
    : undefined;
  return applyParsedEffects({
    id,
    name,
    ...(twin ? { twin } : {}),
    cost: d.cost,
    civilizations: civsOf(d.civilizations),
    type: d.type,
    races: d.races.split(/[/／]/).map((r) => r.trim()).filter(Boolean),
    power: hasPower(d.type) ? d.power : undefined,
    text: tidy(d.text),
    set: 'オリジナル',
    ...(d.imageUrl ? { imageUrl: d.imageUrl } : {}),
    ...(d.frame ? { frame: d.frame } : {}),
    ...(d.ornament ? { ornament: d.ornament } : {}),
    ...(d.frame === 'image' && d.frameUrl ? { frameUrl: d.frameUrl } : {}),
    support: 'manual',
  });
}

/** 能力の文のうち、自動処理にできず対戦中に手動で処理する行 */
export function customManualLines(card: CardDefinition): string[] {
  return [...parseAbilityText(card.text, faceKind(card)).manualLines, ...(card.twin ? parseAbilityText(card.twin.text, 'spell').manualLines : [])];
}

/** ボタンで足せる能力の例（すべて自動処理になることは customCard.test.ts で確かめる） */
export const ABILITY_EXAMPLES: Record<'creature' | 'evolution' | 'spell', string[]> = {
  creature: [
    'ブロッカー',
    'W・ブレイカー',
    'T・ブレイカー',
    'スピードアタッカー',
    'S・トリガー',
    'このクリーチャーが出た時、カードを1枚引く。',
    'このクリーチャーが出た時、相手のパワー3000以下のクリーチャーを1体破壊する。',
    'このクリーチャーが攻撃する時、カードを1枚引く。',
    'このクリーチャーが破壊された時、自分の山札の上から1枚目を自分のマナゾーンに置く。',
  ],
  evolution: ['進化：自分のクリーチャー1体の上に置く。', 'W・ブレイカー', 'T・ブレイカー', 'このクリーチャーが出た時、カードを2枚引く。'],
  spell: ['S・トリガー', 'カードを2枚引く。', '相手のクリーチャーを1体破壊する。', '自分の山札の上から1枚目を自分のマナゾーンに置く。', '相手のクリーチャーを1体選び、持ち主の手札に戻す。'],
};
