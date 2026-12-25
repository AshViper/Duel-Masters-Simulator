// 手動が残っていた公式カードの文（H担当）。キーは文そのまま（lineDefKey は呼ばれる時に作る）
import type { LineDef } from './lineDefs';
import { lineDefKey } from './textParser';
import type { CardFilter, EffectDef, TriggeredAbility } from './types';

const sacrifice: EffectDef[] = [{ type: 'ownerSacrifice' }];

// 殲滅返霊4（旧い書き方）：自分の墓地の4枚・相手の墓地の4枚を、それぞれ使うか聞く
const zeta: LineDef = {
  abilities: (['self', 'opponent'] as const).map((who): TriggeredAbility => ({
    when: 'onAttack',
    optional: true,
    condition: { type: 'compare', left: { who, zone: 'graveyard' }, op: '>=', right: 4 },
    effects: [
      { type: 'move', target: { owner: who, zone: 'graveyard', count: 4 }, to: 'deckBottom' },
      { type: 'move', target: { owner: 'opponent', zone: 'battle', extraZones: ['hand'], count: 1, chooser: 'owner' }, to: 'deckBottom' },
    ],
  })),
};

const borrowable: CardFilter = { anyOf: ['ジョーカーズ', 'レクスターズ'].flatMap((race) => [{ race, cardType: 'creature' as const }, { race, cardType: 'tamaseed' as const }]) };

const RAW: Record<string, LineDef> = {
  'このクリーチャーをアンタップする時、かわりに自分の山札の上から１枚目をすべてのプレイヤーに見せる。それがドリームメイトであれば、バトルゾーンに出してもよい。それ以外であれば、自分のマナゾーンに置く。': { keywords: { untapReveal: 'ドリームメイト' } },
  '自分のクリーチャーが攻撃する時、このクリーチャーが自分の手札にあり、その攻撃がこのターン２度目のクリーチャーによる攻撃で、このターン自分の《龍装者 バルチュリス》が出ていなければ、攻撃の後、このクリーチャーを出してもよい。': {
    handTriggers: [{ when: 'ownAttack', afterAttack: true, condition: { type: 'and', conditions: [{ type: 'nthAttackThisTurn', n: 2 }, { type: 'not', condition: { type: 'enteredNamedThisTurn', who: 'self', name: '龍装者バルチュリス' } }] } }],
  },
  'このクリーチャーが攻撃する時、Jトルネードを最大２回する。そのJトルネードされたクリーチャーのコストの合計以下のコストを持つ呪文を１枚、自分の手札または墓地から選び、コストを支払わずに唱えてもよい。その呪文を唱えた後、墓地に置くかわりに山札の下に置く。（Jトルネード：自分の他のジョーカーズを１体、手札に戻す）': {
    abilities: [{ when: 'onAttack', effects: [
      { type: 'move', target: { owner: 'self', zone: 'battle', count: 2, upTo: true, filter: { cardType: 'creature', race: 'ジョーカーズ', excludeSelf: true } }, to: 'hand' },
      { type: 'playFree', as: 'spell', after: 'deckBottom', target: { owner: 'self', zone: 'graveyard', extraZones: ['hand'], count: 1, upTo: true, maxTotalCostOfChosen: true, filter: { cardType: 'spell' } } },
    ] }],
  },
  'プレイヤーが、自身のマナゾーンのカードをタップせずに、クリーチャーまたはクロスギアを出した時または呪文を唱えた時、そのプレイヤーは自身のクリーチャーを１体選んで破壊する。': {
    abilities: [
      { when: 'onOtherSummon', who: 'any', freeEntryOnly: true, elements: true, filter: { anyOf: [{ cardType: 'creature' }, { typeLabelIncludes: 'クロスギア' }] }, effects: sacrifice },
      { when: 'onSummon', condition: { type: 'subjectEnteredFree' }, effects: sacrifice },
      { when: 'onSpellCast', who: 'any', freeEntryOnly: true, effects: sacrifice },
    ],
  },
  'このクリーチャーが召喚によって出た時、または自分のターンのはじめに、カードを１枚引き、その後、自分の手札を１枚マナゾーンに置く。こうしてマナゾーンに置いたカードが、ジョーカーズまたはレクスターズの、クリーチャーまたはタマシードなら、次の相手のターンの終わりまで、その置いたカードが持つ能力をすべて、このクリーチャーに与える。': {
    abilities: (['onSummon', 'onTurnStart'] as const).map((when): TriggeredAbility => ({
      when,
      ...(when === 'onSummon' ? { condition: { type: 'entry', self: true, summoned: true } } : {}),
      effects: [{ type: 'draw', count: 1 }, { type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'mana' }, { type: 'borrowAbilities', filter: borrowable }],
    })),
  },
  '相手のターンに、相手のクリーチャーがそのターンまだ一度も攻撃していなければ、相手のクリーチャーは可能であれば攻撃する。相手のクリーチャーが自分を攻撃してブロックされなかった時、カードを１枚引く。その後、コストを支払わずに、手札から「S・トリガー」付き呪文を１枚唱えるか、「S・トリガー」付きクリーチャーを１体召喚してもよい。': {
    keywords: { foeMustAttackOnce: true },
    abilities: [{ when: 'onFoeUnblockedAtMe', effects: [{ type: 'draw', count: 1 }, { type: 'playFromHandFree', filter: { anyOf: [{ cardType: 'spell' }, { cardType: 'creature' }], hasKeyword: 'shieldTrigger' } }] }],
  },
  '殲滅返霊４（このクリーチャーが攻撃する時、自分または相手の墓地からカードを４枚選んでもよい。あるいは両方の墓地からカードを４枚ずつ選んでもよい。選んだカードを好きな順序で持ち主の山札の一番下に置く。こうした選んだカード４枚につき、このクリーチャーの能力を使う） ・相手は、バトルゾーンまたは手札から自身のカードを１枚選び、山札の一番下に置く。': zeta,
  '殲滅返霊４（このクリーチャーが攻撃する時、自分または相手の墓地からカードを４枚選んでもよい。あるいは両方の墓地からカードを４枚ずつ選んでもよい。選んだカードを好きな順序で持ち主の山札の下に置く。こうして選んだカード4枚につき、このクリーチャーの d能力を使う）\n▶d相手は、バトルゾーンまたは手札から自身のカードを１枚選び、山札の下に置く。': zeta,
  'このターン、自分のカードを手札またはバトルゾーンから墓地に置く時、墓地に置くかわりにマナゾーンに置いてもよい。': {
    abilities: [{ when: 'onSummon', effects: [{ type: 'turnStatic', static: { type: 'graveToMana', optional: true } }] }],
  },
};

let table: Map<string, LineDef> | undefined;
export function manualH(key: string): LineDef | undefined {
  table ??= new Map(Object.entries(RAW).map(([k, v]) => [lineDefKey(k), v]));
  return table.get(key);
}
