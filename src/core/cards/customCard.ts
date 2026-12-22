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
}

export const hasPower = (type: CardType) => type === 'creature' || type === 'evolution';

export function buildCustomCard(d: CustomDraft, id: string): CardDefinition {
  return applyParsedEffects({
    id,
    name: d.name.trim(),
    cost: d.cost,
    civilizations: d.civilizations.length ? d.civilizations : ['zero'],
    type: d.type,
    races: d.races.split(/[/／]/).map((r) => r.trim()).filter(Boolean),
    power: hasPower(d.type) ? d.power : undefined,
    text: d.text.split('\n').map((l) => l.trim()).filter(Boolean).join('\n'),
    set: 'オリジナル',
    ...(d.imageUrl ? { imageUrl: d.imageUrl } : {}),
    support: 'manual',
  });
}

/** 能力の文のうち、自動処理にできず対戦中に手動で処理する行 */
export function customManualLines(card: CardDefinition): string[] {
  return parseAbilityText(card.text, faceKind(card)).manualLines;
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
