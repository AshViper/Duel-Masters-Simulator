// 手動が残っていた公式カードの文（ex16）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const optional = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const creature: CardFilter = { cardType: 'creature' };
const own = (count: number, filter?: CardFilter): TargetSpec => ({ owner: 'self', zone: 'battle', count, ...(filter ? { filter } : {}) });
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen', anyZone: true };
const gear: CardFilter = { typeLabelIncludes: 'クロスギア' };
/** 鬼タイム：自分と相手のシールドが合計6つ以下 */
const oni: Condition = { type: 'compare', left: { who: 'any', zone: 'shield' }, op: '<=', right: 6 };
const manaOf = (civilization: 'darkness' | 'fire'): Condition => ({ type: 'compare', left: { who: 'self', zone: 'mana', filter: { civilization } }, op: '>=', right: 1 });
const handToShield = (faceUp: boolean) => ({
  label: faceUp ? '表向きでシールド化' : '裏向きでシールド化',
  effects: [
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'shield', faceUp },
    { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'hand' }] },
  ] as EffectDef[],
});

export const REST_EX16: LineDefs = {
  // モモキング -始丸-
  'このクリーチャーが出た時、自分の山札の上から４枚を見る。その中からクリーチャーを１体見せ、手札に加えてもよい。残りを墓地に置く。': enter({ type: 'lookAtTop', count: 4, pickCount: 1, pickFilter: creature, pickTo: 'hand', restTo: 'graveyard' }),
  // 邪帝類五龍目 ドミティウス
  'このクリーチャーが出た時、自分の山札の上から５枚を見る。その中から、コスト７以下の光のクリーチャー、水のクリーチャー、闇のクリーチャー、火のクリーチャー、自然のクリーチャーをそれぞれ１体ずつ選び、出してもよい。その後、残りを好きな順序で山札の下に置く。': enter({
    type: 'revealTopUse',
    count: 5,
    perCiv: true,
    filter: { ...creature, maxCost: 7 },
    restTo: 'deckBottom',
  }),
  // クロスギア
  't自分のクロスギアを１枚、コストを支払わずに自分のクリーチャー１体にクロスする。': on({ when: 'onTapAbility', effects: [{ type: 'attachGear', target: { ...own(1, gear), element: true }, to: 'choose' }] }),
  'このクリーチャーが出た時、自分のサムライ・クロスギアを１枚、コストを支払わずにこのクリーチャーにクロスしてもよい。': on({
    when: 'onSummon',
    optional: true,
    effects: [{ type: 'attachGear', target: { ...own(1, { ...gear, race: 'サムライ' }), element: true }, to: 'self' }],
  }),
  'このクリーチャーが出た時、自分の山札の上から３枚を見る。その中からクロスギアを１つ出し、コストを支払わずにこのクリーチャーにクロスしてもよい。残りを好きな順番で山札の下に置く。': enter(
    { type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: gear, pickTo: 'battle', restTo: 'deckBottom' },
    { type: 'ifChosen', nowIn: 'battle', then: [{ type: 'attachGear', target: chosen, to: 'self' }] },
  ),
  // 龍秘陣 ジャックポット・エントリー
  '自分のマナゾーンにあるドラゴン・クリーチャーを数え、その数だけ、自分の山札の上から見る。その中からコスト８以下の進化ではないドラゴンを１体出してもよい。残りを好きな順序で山札の下に置く。': cast({
    type: 'lookAtTop',
    count: 0,
    countOf: { who: 'self', zone: 'mana', filter: { ...creature, race: 'ドラゴン' } },
    pickCount: 1,
    pickFilter: { ...creature, race: 'ドラゴン', nonEvolution: true, maxCost: 8 },
    pickTo: 'battle',
    restTo: 'deckBottom',
  }),
  // 次の召喚を安くする
  'このターン、次に召喚する自分の闇または火のクリーチャーの召喚コストを最大４少なくしてもよい。ただし、コストは０以下にはならない。': cast({ type: 'nextSummonDiscount', amount: 4, min: 1, filter: { ...creature, civilizations: ['darkness', 'fire'] } }),
  'このクリーチャーが出た時、このターン次に召喚する自分のビートジョッキーの召喚コストを最大３少なくしてもよい。ただし、コストは０以下にはならない。': enter({ type: 'nextSummonDiscount', amount: 3, min: 1, filter: { ...creature, race: 'ビートジョッキー' } }),
  // 「策略のエメラル」
  'このクリーチャーが出た時、自分の手札を１枚、表向きまたは裏向きにして、シールド化してもよい。そうしたら、自分のシールドを１つ手札に加える。ただし、その「S・トリガー」は使えない。': enter(optional({ type: 'chooseOne', options: [handToShield(true), handToShield(false)] })),
  // 密林の総督ハックル・キリンソーヤ
  '自分のクリーチャーは、それよりパワーの小さいクリーチャーにブロックされない。': statics({ type: 'grantKeyword', keywords: { unblockableBySmaller: true }, appliesTo: { owner: 'self' } }),
  // ケンザン・チャージャー
  '自分の山札の上から１枚目を表向きにする。それが呪文か、「ブロッカー」を持つクリーチャーなら、手札に加える。それ以外なら、山札の下に置く。': cast({
    type: 'lookAtTop',
    count: 1,
    pickCount: 1,
    pickAll: true,
    pickFilter: { anyOf: [{ cardType: 'spell' }, { ...creature, hasKeyword: 'blocker' }] },
    pickTo: 'hand',
    restTo: 'deckBottom',
  }),
  // 無双龍幻バルガ・ド・ライバー
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにしてもよい。それがドラゴンなら出す。ドラゴンでなければ、マナゾーンに置く。': on({
    when: 'onAttack',
    optional: true,
    effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickFilter: { ...creature, race: 'ドラゴン' }, pickTo: 'battle', restTo: 'mana' }],
  }),
  // モモギンガ／モモキング
  '相手のターン中にこのカードが離れた時、このターンの後に自分のターンを追加する。': on({ when: 'onLeave', duringTurn: 'opponent', effects: [{ type: 'extraTurn' }] }),
  'このクリーチャーから進化する進化クリーチャーの召喚コストを１少なくする。ただし、コストは０以下にはならない。': { keywords: { evolveFromDiscount: { amount: 1 } } },
  // 白騎士の精霊ホワイト・ウィズダム
  'このクリーチャーが出た時、自分の山札の上から１枚目をシールド化してもよい。そうしたら、自分の山札の上から１枚目をそのシールドの上に裏向きで置く。': on({
    when: 'onSummon',
    optional: true,
    effects: [{ type: 'deckTopTo', count: 1, to: 'shield' }, { type: 'deckTopTo', count: 1, to: 'shieldTop', ontoChosen: true }],
  }),
  '自分のシールドゾーンにカードが置かれた時、相手のクリーチャーを１体選びタップする。そのクリーチャーは、次の相手のターンのはじめにアンタップしない。': on({
    when: 'onShieldAdded',
    who: 'self',
    effects: [
      { type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 1 } },
      { type: 'grantKeyword', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { noUntap: true }, untilNextTurn: true },
    ],
  }),
  // 覇王類虹色目 イメン＝ボアロ
  'バトルゾーンと山札にある自分のカードを、すべての文明のカードとして扱う。': statics({ type: 'allCivsBattleDeck' }),
  // 邪悪の面 ナム＝デッドマン
  'このクリーチャーが出た時、自分のクリーチャーが持つ文明を数える。その後、それと同じ数のカードを自分の山札の上からタップしてマナゾーンに置く。': enter({
    type: 'repeat',
    per: { who: 'self', zone: 'battle', filter: creature, distinctCivs: true },
    unit: 1,
    effects: [{ type: 'deckTopTo', count: 1, to: 'mana', tapped: true }],
  }),
  't相手の手札から２枚見ないで選び、捨てさせる。': on({ when: 'onTapAbility', effects: [{ type: 'discardRandom', count: 2 }] }),
  // 暗黒導師ブラックルシファー
  'このクリーチャーが破壊される時、墓地に置くかわりに、進化デーモン・コマンドを１体、自分の墓地から手札に戻してもよい。': {
    replacements: [{ event: 'destroyed', subject: 'self', instead: 'payCards', optional: true, pay: { from: 'graveyard', count: 1, filter: { evolution: true, race: 'デーモン・コマンド' }, to: 'hand' } }],
  },
  // 弾丸のリュウセイ・リボルバー
  'このクリーチャーが出た時、自分のマナゾーンからカードを６枚選び、残りを墓地に置く。その後、相手は自身のマナゾーンからカードを６枚選び、残りを墓地に置く。': enter(
    { type: 'move', target: { owner: 'self', zone: 'mana', count: 'all', keep: 6 }, to: 'graveyard' },
    { type: 'move', target: { owner: 'opponent', zone: 'mana', count: 'all', keep: 6, chooser: 'owner' }, to: 'graveyard' },
  ),
  '相手のカードは、タップしてマナゾーンに置く。': statics({ type: 'manaEntersTapped', who: 'opponent' }),
  // 龍神ヘヴィ／龍神メタル
  'G・リンク：《龍神メタル》または《破壊神デス》の左横（バトルゾーンに自分の指定ゴッドがあれば、このカードをリンクしてもよい。リンクしたゴッドは、各ゴッドの特性〔パワーや能力〕を持つ１体のクリーチャーとなる。離れる時は、どちらか１枚を選ぶ）': {
    keywords: { gLink: 'left', gLinkNames: ['龍神メタル', '破壊神デス'] },
  },
  'G・リンク：《龍神ヘヴィ》または《破壊神デス》の右横。': { keywords: { gLink: 'right', gLinkNames: ['龍神ヘヴィ', '破壊神デス'] } },
  'このクリーチャーが出た時、相手のクロスギア１つか、相手のマナゾーンにあるカードを１枚選び、持ち主の墓地に置いてもよい。': on({
    when: 'onSummon',
    optional: true,
    effects: [
      {
        type: 'chooseOne',
        options: [
          { label: '相手のクロスギアを1つ', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, filter: gear }, to: 'graveyard' }] },
          { label: '相手のマナゾーンのカードを1枚', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1 }, to: 'graveyard' }] },
        ],
      },
    ],
  }),
  // 真ん中が離れても、残った2体はリンクしたままになる（エンジンの既定の動き）
  'このクリーチャー、《龍神ヘヴィ》、《破壊神デス》の３体がリンクしていて、《破壊神デス》が離れた時、このクリーチャーを《龍神ヘヴィ》とリンクさせてもよい。': { note: '3体リンクの真ん中が離れても、残りはリンクしたまま' },
  // 神滅翔天ポッポ・ジュヴィラ
  '自分の進化フェニックスを召喚する時、バトルゾーンにあるクリーチャーのかわりに自分の墓地にあるクリーチャーの上に置いてもよい。': statics({ type: 'evolveBaseFromGrave', race: 'フェニックス' }),
  // 鬼タイム
  '鬼タイム ：自分と相手のシールドの数が合計６つ以下で、自分のマナゾーンに闇のカードと火のカードがそれぞれ１枚以上あり、バトルゾーンに自分の《鬼ヶ羅刹 ジャオウガ》がなければ、このクリーチャーをコストを支払わずに召喚してもよい。': {
    gZero: { type: 'and', conditions: [oni, manaOf('darkness'), manaOf('fire'), { type: 'compare', left: { who: 'self', zone: 'battle', filter: { nameEquals: '鬼ヶ羅刹 ジャオウガ' } }, op: '==', right: 0 }] },
  },
  '鬼タイム ：自分と相手のシールドの数が合計６つ以下なら、このクリーチャーの攻撃中、自分のカードはシールドゾーンを離れない。': statics({ type: 'shieldsStay', allOwn: true, condition: { type: 'and', conditions: [oni, { type: 'selfAttacking' }] } }),
  // 黒智縫合 レディオブ・ローゼルド
  '自分の山札が５枚以下なら、自分がクリーチャーで攻撃される以外の方法で自分はゲームに負けず、相手はゲームに勝たない。': statics({
    type: 'cannotLose',
    who: 'self',
    exceptAttack: true,
    condition: { type: 'compare', left: { who: 'self', zone: 'deck' }, op: '<=', right: 5 },
  }),
  // 究極進化
  'このクリーチャーが攻撃する時、自分の山札の上から３枚までマナゾーンに置く。その後、クリーチャーを好きな数、自分のマナゾーンから出す。これらのクリーチャーが出ることによって起こる効果はすべて無視する。': on({
    when: 'onAttack',
    effects: [
      { type: 'deckTopTo', count: 3, to: 'mana', upTo: true },
      { type: 'move', target: { owner: 'self', zone: 'mana', count: 99, upTo: true, filter: creature }, to: 'battle', silent: true },
    ],
  }),
  'このクリーチャーが出た時、自分の山札の上から３枚を墓地に置く。その後、その３枚の中からクリーチャーを１体出す。': enter(
    { type: 'deckTopTo', count: 3, to: 'graveyard' },
    { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, ref: 'chosen', refPick: true, filter: creature }, to: 'battle' },
  ),
  // 母なる星域
  '自分の進化ではないクリーチャーを１体、マナゾーンに置く。そうしたら、自分のマナゾーンにあるカードの枚数以下のコストを持つ進化クリーチャーを１体、自分のマナゾーンから出す。': cast(
    { type: 'move', target: own(1, { ...creature, nonEvolution: true }), to: 'mana' },
    { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, filter: { evolution: true, not: { costAboveOwnerMana: true } } }, to: 'battle' }] },
  ),
  // マニフェストⅡ世 ＜スペル.Star＞
  'このクリーチャーが攻撃する時、自分の手札の枚数より小さいコストを持つ呪文を１枚、自分の手札からコストを支払わずに唱えてもよい。': on({ when: 'onAttack', effects: [{ type: 'playFromHandFree', filter: { cardType: 'spell' }, maxCostHandSize: 'less' }] }),
  // 無限皇 ジャッキー
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目を墓地に置いてもよい。そのカードが進化ではないアウトレイジなら出す。': on({
    when: 'onAttack',
    optional: true,
    effects: [
      { type: 'deckTopTo', count: 1, to: 'graveyard' },
      { type: 'conditional', condition: { type: 'chosenMatches', filter: { ...creature, race: 'アウトレイジ', nonEvolution: true } }, then: [{ type: 'move', target: chosen, to: 'battle' }] },
    ],
  }),
};
