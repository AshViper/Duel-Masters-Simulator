// 手動が残っていた公式カードの文（新しい仕組みが要ったもの）。キーは lineDefKey(文)
import type { LineDef } from './lineDefs';
import { lineDefKey, parseAbilityText } from './textParser';
import type { CardFilter, EffectDef, Keywords, StaticAbility, TriggeredAbility } from './types';

type Def = LineDef | (() => LineDef);
const SPELL = (...effects: EffectDef[]): LineDef => ({ abilities: [{ when: 'onCast', effects }] });
const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
/** 続きの行の処理を、先の行にまとめた文 */
const MERGED: LineDef = {};
const creature: CardFilter = { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }] };
/** 誘発は「head、カードを1枚引く。」と同じに読み、効果だけを差し替える */
const on = (head: string, effects: EffectDef[], extra: Partial<TriggeredAbility> = {}): (() => LineDef) => () => ({
  abilities: parseAbilityText(`${head}、カードを1枚引く。`, 'creature').abilities.map((a) => ({ ...a, ...extra, effects })),
});
const equippedKeywords = (keywords: Keywords, other: string): StaticAbility => ({
  type: 'grantKeyword',
  keywords,
  appliesTo: { owner: 'self', equipped: true },
  ...(other ? { condition: { type: 'hostAlsoGear', nameIncludes: other } } : {}),
});
/** [OL] などの本文：「このクリーチャーが出た時、本文」として引かれる */
const olBody = (body: string, ...effects: EffectDef[]): [string, LineDef] => [`このクリーチャーが出た時、${body}`, { abilities: [{ when: 'onSummon', effects }] }];

const RAW: [string, Def][] = [
  [
    'これをクロスしたクリーチャーに《ロード・オブ・レジェンドソード》もクロスされていれば、そのクリーチャーのパワーを+4000のかわりに+12000する。',
    statics({ type: 'powerMod', amount: 8000, appliesTo: { owner: 'self', equipped: true }, condition: { type: 'hostAlsoGear', nameIncludes: 'ロード・オブ・レジェンドソード' } }),
  ],
  [
    'これをクロスしたクリーチャーは、「W・ブレイカー」を得、それよりパワーが小さいクリーチャーにブロックされない。',
    () => statics(equippedKeywords({ ...parseAbilityText('W・ブレイカー', 'creature').keywords, unblockableBySmaller: true }, '')),
  ],
  ['これをクロスしたクリーチャーに《クイーン・オブ・プロテクション》もクロスされていれば、そのクリーチャーはシールドをさらに2つブレイクする。', statics(equippedKeywords({ extraBreak: 2 }, 'クイーン・オブ・プロテクション'))],
  ['誰も光以外のコスト5以下の呪文を唱えることはできない。', statics({ type: 'cannotCast', who: 'both', filter: { maxCost: 5, not: { civilization: 'light' } } })],
  ['自分のマナゾーンのカードを好きな枚数タップする。', SPELL({ type: 'tapManaQuake' })],
  ['こうしてタップした枚数を1000倍した数以下のパワーを持ち、「飛行」を持たないクリーチャーをすべて破壊する。', MERGED],
  ['こうしてタップした枚数4枚ごとに、各プレイヤーは自身のシールドを1つブレイクする。', MERGED],
  ['相手は自身の山札の上から3枚を表向きにし、自分はその中から1枚を選ぶ。その選んだカードとコストが同じ相手のクリーチャーをすべてと、表向きにした3枚を、相手は好きな順序で自身の山札の一番下に置く。', SPELL({ type: 'revealFoePickBury' })],
  ['このクリーチャーがバトルゾーンを離れる時、かわりにカードを1枚、自分のシールドゾーンから墓地に置いてもよい。', { replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'shieldToGrave', optional: true }] }],
  ['手札に加える自分の、表向きのシールドカードすべてに「S・トリガー」を与える。', statics({ type: 'shieldTriggerGrant', filter: {}, faceUpOnly: true, allSides: true })],
  [
    'このクリーチャーがブロックした時、このターン、その相手クリーチャーのパワーを-9000する。',
    on('このクリーチャーがブロックした時', [{ type: 'blockedFoeDown', amount: 9000 }, { type: 'atTurnEnd', effects: [{ type: 'conditional', condition: { type: 'selfMatches', filter: { tapped: true } }, then: [{ type: 'selfAction', action: 'destroy' }] }] }]),
  ],
  ['このターンの終わりに、このクリーチャーがタップしていたら、破壊する。', MERGED],
  ['このクリーチャーが攻撃する時、コストの合計が、自分のマナゾーンにあるカードの枚数以下になるよう、自分のマナゾーンと墓地からクリーチャーを最大1体ずつ選び、出す。', on('このクリーチャーが攻撃する時', [{ type: 'budgetPutFromManaGrave' }])],
  [
    'このクリーチャーが攻撃する時、次のうちいずれか1つを選ぶ。\n▶コスト5以下のタマシードを1枚、自分の墓地からコストを支払わずに使う。\n▶コスト5以下の呪文を1枚、自分の墓地からコストを支払わずに唱える。そうしたら、その呪文を唱えた後、墓地に置くかわりに山札の下に置く。',
    on('このクリーチャーが攻撃する時', [
      {
        type: 'chooseOne',
        options: [
          { label: 'コスト5以下のタマシードを墓地から使う', effects: [{ type: 'playFree', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { cardType: 'tamaseed', maxCost: 5 } } }] },
          { label: 'コスト5以下の呪文を墓地から唱える（唱えた後、山札の下）', effects: [{ type: 'playFree', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { cardType: 'spell', maxCost: 5 } }, as: 'spell', after: 'deckBottom' }] },
        ],
      },
    ]),
  ],
  ['このクリーチャーが破壊される時、墓地に置くかわりに山札に加えてシャッフルする。', { replacements: [{ event: 'destroyed', subject: 'self', instead: 'toDeckShuffle' }] }],
  ['自分の山札の上から、クリーチャーが出るまでカードを表向きにする。そのクリーチャーよりパワーが小さいクリーチャーをすべて破壊する。表向きにしたカードをすべて墓地に置く。', SPELL({ type: 'revealUntilDestroySmaller' })],
  ['このクリーチャーが出た時、自分の山札の上から1枚目を表向きにする。それが進化ではないクリーチャーなら出し、それ以外なら手札に加える。', on('このクリーチャーが出た時', [{ type: 'revealTopCard', elseHand: true, nonEvolutionOnly: true }])],
  [
    'このクリーチャーが攻撃する時、自分の他のクリーチャー1体の、そのクリーチャーが出ることによってトリガーする能力を使ってもよい。',
    on('このクリーチャーが攻撃する時', [{ type: 'useAbilityOf', target: { owner: 'self', zone: 'battle', count: 1, upTo: true, filter: { ...creature, excludeSelf: true, hasOnSummonAbility: true } }, when: 'onSummon' }]),
  ],
  [
    'シンカパワー:このクリーチャーが進化する時、進化した後、それよりコストが小さい相手のクリーチャーを1体破壊する。',
    () => ({
      abilities: parseAbilityText('シンカパワー：このクリーチャーが進化する時、進化した後、カードを1枚引く。', 'creature').abilities.map((a) => ({
        ...a,
        effects: [{ type: 'destroy' as const, target: { owner: 'opponent' as const, zone: 'battle' as const, count: 1, filter: { ...creature, relativeToSource: { stat: 'cost' as const, cmp: 'less' as const } } } }],
      })),
    }),
  ],
  olBody('自分のクリーチャーを1体選ぶ。次の自分のターンのはじめまで、そのクリーチャーがバトルゾーンを離れる時、かわりにそれを手札に戻す。', {
    type: 'grantKeyword',
    target: { owner: 'self', zone: 'battle', count: 1, filter: creature },
    keywords: { leaveToHand: true },
    untilNextTurn: true,
  }),
  olBody(
    '相手は自身のクリーチャーを1体選ぶ。自分はそのクリーチャーを持ち主のマナゾーンまたは手札に戻す。',
    { type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, chooser: 'owner', filter: creature } },
    {
      type: 'chooseOne',
      options: [
        { label: '持ち主のマナゾーンに置く', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'chosen' }, to: 'mana' }] },
        { label: '持ち主の手札に戻す', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'chosen' }, to: 'hand' }] },
      ],
    },
  ),
  olBody('自分の山札をシャッフルし、上から1枚目を表向きにする。それがクリーチャーなら、コストを支払わずに召喚してもよい。呪文なら、コストを支払わずに唱えてもよい。', { type: 'shuffleDeck' }, { type: 'revealTopCard', ifCreature: 'battle', ifSpell: 'cast' }),
  ['G・ゼロ:このターン中に自分の呪文を5枚以上唱えていれば、このクリーチャーをコストを支払わずに召喚してもよい。', { gZero: { type: 'turnTally', what: 'played', who: 'self', min: 5, filter: { cardType: 'spell' } } }],
  [
    'このクリーチャーが召喚によって出た時、それがこのゲーム中に出した最初の《次元の嵐 スコーラー》なら、このターンの後に自分のターンを追加する。',
    on('このクリーチャーが出た時', [{ type: 'extraTurn' }], { condition: { type: 'and', conditions: [{ type: 'entry', self: true, summoned: true }, { type: 'firstOfName' }] } }),
  ],
];

let table: Map<string, Def> | undefined;
export const restE = (key: string): Def | undefined => (table ??= new Map(RAW.map(([k, v]) => [lineDefKey(k), v]))).get(key);
