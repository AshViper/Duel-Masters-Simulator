// 手動が残っていた公式カードの文（ex18）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const creature: CardFilter = { cardType: 'creature' };
const self = { owner: 'self' as const, onlySelf: true };
const own = (filter: CardFilter = {}) => ({ owner: 'self' as const, filter: { ...creature, ...filter } });
const foe = (count: number, filter?: CardFilter): TargetSpec => ({ owner: 'opponent', zone: 'battle', count, ...(filter ? { filter } : {}) });
/** このカード自身（手札にある時） */
const thisInHand: TargetSpec = { owner: 'self', zone: 'hand', count: 'all', filter: { selfOnly: true } };
const faceDownUnder: Condition = { type: 'underHas', filter: { faceDown: true } };
const copyFoe: EffectDef[] = [{ type: 'choose', target: foe(1) }, { type: 'becomeChosen', filter: creature }];
const killBelowDragon: EffectDef = { type: 'destroy', target: { ...foe(99), upTo: true, maxTotalPowerBelowEvent: true } };
const payToFlip: EffectDef[] = [{ type: 'payMana', amount: 2, civs: ['water'], then: [{ type: 'draw', count: 1 }, { type: 'flipSelf', to: 'front' }] }];
/** 「攻撃するかわりにタップ」のt能力：山札から名前で探して、このクリーチャーの上に置く */
const stackFromDeck = (nameIncludes: string): LineDef => on({ when: 'onTapAbility', effects: [{ type: 'evolveOntoSelf', count: 999, nameIncludes }] });

export const REST_EX18: LineDefs = {
  // Black Lotus
  'このArtifactが出た時、封印を３つ付ける。': enter({ type: 'sealSelf', count: 3 }),
  '自分のターンのはじめに、このArtifactに付けた封印を１つ、自分の山札の下に置く。': on({ when: 'onTurnStart', who: 'self', effects: [{ type: 'sealToDeckBottom' }] }),
  'このArtifactの封印がすべてなくなった時、これを墓地に置く。このターン中、次にカードを使う時、そのコストを最大３少なくしてもよい。ただし、コストは０以下にはならない。': on({
    when: 'onSealsCleared',
    effects: [{ type: 'selfAction', action: 'graveyard' }, { type: 'nextUseDiscount', amount: 3, min: 1 }],
  }),
  // 五龍神・龍装艦
  '相手が自分のクリーチャーを選ぶ時、このクリーチャーは選べない。': { keywords: { untargetable: true } },
  '相手は、自分の手札の枚数より小さいコストの呪文を唱えられない。': statics({ type: 'cannotCast', who: 'opponent', filter: { costBelowCount: { who: 'self', zone: 'hand' } } }),
  '呪文の効果によって相手がクリーチャーを選ぶ時、このクリーチャーは選ばれない。': { keywords: { untargetableBySpellCost: 999 } },
  '呪文を自分の手札から唱えた時、その呪文を、墓地からコストを支払わずに唱えてもよい。': on({
    when: 'onSpellCast',
    who: 'self',
    castFrom: 'hand',
    optional: true,
    effects: [{ type: 'playFree', target: { owner: 'self', zone: 'graveyard', count: 1, ref: 'event' }, as: 'spell' }],
  }),
  '自分のドラゴンが出た時、相手のクリーチャーを、パワーの合計がそのドラゴンより少なくなるよう好きな数選び、破壊する。': on(
    { when: 'onSummon', condition: { type: 'selfMatches', filter: { race: 'ドラゴン' } }, effects: [killBelowDragon] },
    { when: 'onOtherSummon', who: 'self', filter: { race: 'ドラゴン' }, effects: [killBelowDragon] },
  ),
  'このクリーチャーが破壊された時、次の自分のターンの終わりまで、自分のクリーチャーすべてに「ワールド・ブレイカー」を与える。': on({
    when: 'onDestroyed',
    effects: [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { breaker: 99 }, appliesTo: own() }, untilNextTurnEnd: true }],
  }),
  // 生ける屍
  '各プレイヤーは、クリーチャーをすべて、自身の墓地から超次元ゾーンに置く。その後、すべてのクリーチャーを破壊する。': cast(
    { type: 'move', target: { owner: 'any', zone: 'graveyard', count: 'all', filter: creature }, to: 'hyperspatial' },
    { type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all' } },
  ),
  '各プレイヤーは、サイキックでもドラグハートでもないクリーチャーをすべて、超次元ゾーンから出す。': cast({
    type: 'move',
    target: { owner: 'any', zone: 'hyperspatial', count: 'all', filter: { ...creature, not: { anyOf: [{ typeLabelIncludes: 'サイキック' }, { typeLabelIncludes: 'ドラグハート' }] } } },
    to: 'battle',
  }),
  // 予言のイザナイ コットン
  '自分のターン中、最初のカードを引いた時、カードの名前を１つ言う。その後、自分の山札の上から１枚目を表向きにする。それがそのカードなら、コストを支払わずに使ってもよい。': on({
    when: 'onDraw',
    who: 'self',
    firstDrawOwnTurn: true,
    effects: [{ type: 'chooseName', anyCard: true }, { type: 'useTopIfNamed' }],
  }),
  // ケンゲキオージャ
  '相手の呪文またはバトルゾーンにある相手のクリーチャーの能力によって、このクリーチャーが離れる時、自分はゲームに勝つ。': on({ when: 'onLeave', condition: { type: 'leftByFoeEffect' }, effects: [{ type: 'winGame' }] }),
  // グラッサ＆タレット
  '相手のターン中に、相手のクリーチャーが召喚以外の方法で出る時、相手はかわりにそのクリーチャーを超次元ゾーンに置く。': statics({ type: 'enterInstead', who: 'opponent', to: 'hyperspatial', nonSummonOnly: true, duringTurn: 'opponent' }),
  '各ターンの終わりに、このクリーチャーを 《殿堂王来空間》側に裏返す。': on({ when: 'onTurnEnd', who: 'any', effects: [{ type: 'flipSelf', to: 'back' }] }),
  // 殿堂王来空間（支払って引いた時だけ裏返す）
  'いずれかのプレイヤーが自身のマナゾーンにカードを置いた時、そのプレイヤーは[cc02]を支払ってもよい。そうしたら、そのプレイヤーはカードを１枚引く。その後、このフィールドを《覚醒竜機ボルバルザークJr.》側に裏返す。': on(
    { when: 'onManaPut', optional: true, effects: payToFlip },
    { when: 'onManaPut', who: 'opponent', effects: [{ type: 'opponentMay', effects: payToFlip }] },
  ),
  // グレイテスト・ネルザ
  '自分の手札に加えるシールドカードすべてに「G・ストライク」を与える。': statics({ type: 'gStrikeGrant', filter: {} }),
  'このクリーチャーが攻撃する時、コスト10以下の呪文を１枚、自分の墓地からコストを支払わずに唱えてもよい。そうしたらその呪文を唱えた後、墓地に置くかわりに山札の下に置く。': on({
    when: 'onAttack',
    effects: [{ type: 'playFromHandFree', zones: ['graveyard'], filter: { cardType: 'spell', maxCost: 10 }, spellAfter: 'deckBottom' }],
  }),
  // ザ＝デッドルナ
  '自分のカードを使うコストを、そのカードが持つ文明１つにつき１少なくする。ただし、コストは０以下にはならない。': statics({ type: 'costMod', amount: -1, perCiv: true, minCost: 1, appliesTo: { owner: 'self' } }),
  'このクリーチャーの攻撃の終わりに、自分のマナゾーンのカードを５枚までアンタップする。その後、自分の手札か墓地から、呪文を１枚唱えるかクリーチャーを１体召喚してもよい。': on({
    when: 'onAttackEnd',
    effects: [
      { type: 'untap', target: { owner: 'self', zone: 'mana', count: 5, upTo: true, filter: { tapped: true } } },
      { type: 'paidSummon', fromGrave: true, spells: true },
    ],
  }),
  // 次元隠しの術
  '相手のクリーチャーを１体選び、持ち主の超次元ゾーンに置く。次の自分のターンのはじめまで、相手は、そのクリーチャーと同じコストを持つクリーチャーを出せない。': cast({ type: 'move', target: foe(1), to: 'hyperspatial' }, { type: 'lockCostOfChosen' }),
  // 完璧城 シルヴァー・グローリー（要塞化そのものは「城」の種類でエンジンが行う）
  '城：自分のシールドを１つ選び、このカードを付けて要塞化する。その要塞化されたシールドがシールドゾーンから離れた時、このカードを自分の墓地に置く。': {},
  'バトルゾーンに自分のクリーチャーが５体以上あれば、自分の要塞化されたシールドはブレイクされない。': statics({ type: 'fortifiedUnbreakable', condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: creature }, op: '>=', right: 5 } }),
  '自分のクリーチャーはすべてのバトルに勝つ。': statics({ type: 'grantKeyword', keywords: { winsAllBattles: true }, appliesTo: own() }),
  // エターナル・ブレイン / ブレイン珊瑚の仙樹
  '自分の山札の上から２枚を見て、好きな順序で戻す。': cast({ type: 'lookAtTop', count: 2, pickCount: 2, pickTo: 'deckTop', restTo: 'top', ordered: true }),
  'カードを３枚引く。その後、自分の手札の枚数以下のコストを持つ水のカードを、自分の手札から１枚選んでもよい。そうしたら、そのカードをコストを支払わずに使う。': cast(
    { type: 'draw', count: 3 },
    { type: 'playFromHandFree', filter: { civilization: 'water' }, maxCostHandSize: true },
  ),
  // ルナ・デイブレイクΣ
  'バトルゾーンにある、自分のカードが持つカードタイプ１つにつき、このクリーチャーの召喚コストを１少なくする。ただし、コストは０以下にはならない。': {
    selfCost: { amount: 1, per: { who: 'self', zone: 'battle', withPermanents: true, distinctTypes: true }, unit: 1, min: 1 },
  },
  // アカシック・パラレル（「次の相手のターンの終わりまで」は、次の自分のターンのはじめに戻るのと同じ）
  'このクリーチャーが出た時、または自分のターンのはじめに、相手のクリーチャーを１体選ぶ。次の相手のターンの終わりまで、このクリーチャーはその選んだクリーチャーになる。': on({ when: 'onSummon', effects: copyFoe }, { when: 'onTurnStart', who: 'self', effects: copyFoe }),
  // 紅蓮の流派 テスタ・ロッサ
  'アッパー・ゴー：クリーチャーが破壊された時、このクリーチャーの下に裏向きのカードがなければ、自分の山札の上から１枚目を裏向きのまま、このクリーチャーの下に置く。': on({
    when: 'onOtherDestroyed',
    who: 'any',
    effects: [{ type: 'conditional', condition: { type: 'not', condition: faceDownUnder }, then: [{ type: 'deckTopTo', count: 1, to: 'under', faceDown: true }] }],
  }),
  'このクリーチャーの下に裏向きのカードがあれば、このクリーチャーのパワーを+5000し、「W・ブレイカー」を与える。': statics(
    { type: 'powerMod', amount: 5000, appliesTo: self, condition: faceDownUnder },
    { type: 'grantKeyword', keywords: { breaker: 2 }, appliesTo: self, condition: faceDownUnder },
  ),
  // ウルザの激怒：キッカーは、支払ったら次の行の能力を行う
  'キッカー[ff09]': cast({ type: 'optional', effects: [{ type: 'payMana', amount: 9, civs: ['fire'], then: [{ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 3 }, to: 'graveyard' }] }] }),
  'o相手のシールドを３つ選び、持ち主の墓地に置く。': {},
  // フューチャー・スクラッパー／フューチャー・スパーク
  'この呪文を唱える時にマナゾーンでタップしたカードの枚数以下のコストを持つ相手のクリーチャーを１体破壊する。': cast({ type: 'destroy', target: foe(1, { ...creature, maxCostPaidMana: true }) }),
  'この呪文を自分の手札から唱えた後、墓地に置くかわりに超次元ゾーンに置く。': { keywords: { spellToHyperspatial: 'fromHand' } },
  '[ff06]を支払って、この呪文を自分の超次元ゾーンから唱えてもよい。': { altPlays: [{ name: '超次元ゾーンから唱える', cost: 6, civilizations: ['fire'], from: 'hyperspatial' }] },
  '自分のターンのはじめに、この呪文が自分の超次元ゾーンにあれば、この呪文をコストを支払わずに唱える。': {
    handTriggers: [{ when: 'ownTurnStart', zones: ['hyperspatial'], forced: true, effects: [{ type: 'playFree', target: { owner: 'self', zone: 'hyperspatial', count: 'all', filter: { selfOnly: true } }, as: 'spell' }] }],
  },
  // G.R.QX.
  'G.R.D.：このクリーチャーが攻撃する時、相手は自身の超GRの上から４枚目を横向きにする。': on({ when: 'onAttack', effects: [{ type: 'grSideways' }] }),
  '横向きのカードが相手の超GRから離れた時、相手はゲームに負ける。': statics({ type: 'grSidewaysLoses' }),
  '自分のターンの終わりに、相手の山札または超GRのどちらかを選ぶ。そうしたら、その選んだ方の上から１枚目を、持ち主のマナゾーンに置いてもよい。': on({
    when: 'onTurnEnd',
    who: 'self',
    optional: true,
    effects: [
      {
        type: 'chooseOne',
        options: [
          { label: '相手の超GRの上から1枚目をマナゾーンに置く', effects: [{ type: 'grTopToMana' }] },
          { label: '相手の山札の上から1枚目をマナゾーンに置く', effects: [{ type: 'deckTopTo', count: 1, to: 'mana', who: 'opponent' }] },
        ],
      },
    ],
  }),
  // 電磁無頼アカシック・サード
  'このクリーチャーがバトルする時、自分の山札の上から、クリーチャーが出るまでカードを表向きにする。そのターンの終わりまで、このクリーチャーは、表向きにされたクリーチャーになる。表向きにしたカードをすべて墓地に置く。': { keywords: { battleBecomeTop: true } },
  // スリヴァーの女王
  '自分の超次元ゾーンから、クリーチャーを召喚してもよい。': statics({ type: 'summonFromZone', zone: 'hyperspatial' }),
  '自分のクリーチャーは種族にスリヴァーとサバイバーを追加する。': statics({ type: 'addRace', race: 'スリヴァー' }, { type: 'addRace', race: 'サバイバー' }),
  // Library of Alexandria
  '自分のターン中、攻撃の前に、自分の手札がちょうど７枚なら、マナゾーンにあるこのカードをタップしてもよい。そうしたら、カードを１枚引く。': on({
    when: 'onTapAbility',
    fromMana: true,
    condition: { type: 'compare', left: { who: 'self', zone: 'hand' }, op: '==', right: 7 },
    effects: [{ type: 'draw', count: 1 }],
  }),
  // 砕界の左手 スミス
  '自分の最初のターンのはじめに、このカードが自分の手札にあり、自分が後攻なら、このカードを超次元ゾーンに置いてもよい。そうしたら、自分の手札をすべて山札に加えてシャッフルし、その後、自分の山札の上から５枚を手札に加える。': {
    handTriggers: [
      {
        when: 'ownTurnStart',
        condition: { type: 'and', conditions: [{ type: 'ownFirstTurn' }, { type: 'goingSecond' }] },
        cutIn: '',
        effects: [
          { type: 'move', target: thisInHand, to: 'hyperspatial' },
          { type: 'move', target: { owner: 'self', zone: 'hand', count: 'all' }, to: 'deckBottom' },
          { type: 'shuffleDeck' },
          { type: 'deckTopTo', count: 5, to: 'hand' },
        ],
      },
    ],
  },
  // フューチャー・ブレイン
  '相手はコスト３以下の呪文を１枚、自身の手札からコストを支払わずに唱えてもよい。そうしなければ、相手はカードを１枚引く。': cast({
    type: 'opponentMay',
    noAsk: true,
    effects: [{ type: 'playFromHandFree', filter: { cardType: 'spell', maxCost: 3 }, otherwise: [{ type: 'draw', count: 1 }] }],
  }),
  // Dの学園 ナメティック・アカデミー
  '自分の、カードに能力が書かれていないクリーチャーの召喚コストを１少なくする。ただし、コストは０以下にはならない。': statics({ type: 'costMod', amount: -1, minCost: 1, appliesTo: own({ vanilla: true }) }),
  '自分の、カードに能力が書かれていないクリーチャーが出た時、カードを１枚引いてもよい。': on({ when: 'onOtherSummon', who: 'self', filter: { vanilla: true }, optional: true, effects: [{ type: 'draw', count: 1 }] }),
  // U・S・A・BRELLA
  '相手のコスト４以下のクリーチャーが、手札以外のどこからでも出る時、相手はかわりにそのクリーチャーを墓地に置く。': statics({ type: 'enterInstead', who: 'opponent', filter: { maxCost: 4 }, to: 'graveyard', exceptFromHand: true }),
  // ケングレンオー
  'NEO進化：自然のクリーチャーまたは名前に《ケングレンオー》とあるクリーチャー１体の上に置いてもよい。': { neoEvolution: { ...creature, anyOf: [{ civilization: 'nature' }, { nameIncludes: 'ケングレンオー' }] } },
  't 自分の山札を見る。その中から、名前に《ケンゴウグレンオー》とあるクリーチャーを１体、このクリーチャーの上に置いてもよい。その後、山札をシャッフルする。': stackFromDeck('ケンゴウグレンオー'),
  't自分の山札を見る。その中から、名前に《ワンケングレンオー》とあるカードを１枚選び、バトルゾーンにあるこのクリーチャーの上に置いてもよい。その後、山札をシャッフルする。': stackFromDeck('ワンケングレンオー'),
  // ヤッタレ仙人
  'サイキック・チャンス：自分の自然のクリーチャーが攻撃する時、このカードを自分の手札から超次元ゾーンに置いてもよい。そうしたら、このターン、そのクリーチャーのパワーを+4000する。': {
    handTriggers: [
      {
        when: 'ownAttack',
        filter: { ...creature, civilization: 'nature' },
        cutIn: 'サイキック・チャンス',
        effects: [
          { type: 'move', target: thisInHand, to: 'hyperspatial' },
          { type: 'powerMod', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'event' }, amount: 4000 },
        ],
      },
    ],
  },
  // 「カレーパンを食ってやるぜぇ！」
  '自分のマナゾーンに自然のカードがあれば、コストを支払うかわりに、自然のカードを１枚、自分の手札から超次元ゾーンに置いて、この呪文を唱えてもよい。': {
    altPlays: [
      {
        name: '自然のカードを超次元ゾーンに置いて',
        cost: 0,
        condition: {
          type: 'and',
          conditions: [
            { type: 'compare', left: { who: 'self', zone: 'mana', filter: { civilization: 'nature' } }, op: '>=', right: 1 },
            { type: 'compare', left: { who: 'self', zone: 'hand', filter: { civilization: 'nature', excludeSelf: true } }, op: '>=', right: 1 },
          ],
        },
        payFirst: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { civilization: 'nature', excludeSelf: true } }, to: 'hyperspatial' }],
      },
    ],
  },
  // 大雪原：このエンジンのマナは、印刷された数字に関係なく1枚1マナで数えている
  '自分のマナゾーンにある多色カードのマナの数字を１にする。': statics({ type: 'manaNumber', amount: 1 }),
  // シークレット・クロックタワー
  '自分の山札の上から３枚を見る。その中から１枚を手札に加え、１枚を山札の下に置き、残りの１枚を山札の上に置く。': cast({
    type: 'lookAtTop',
    count: 3,
    pickCount: 1,
    pickTo: 'hand',
    mustPick: true,
    more: [{ pickCount: 1, pickTo: 'deckBottom', mustPick: true }],
    restTo: 'top',
  }),
  // パッピ・ラッピー
  'このクリーチャーが出た時、自分の山札を見る。その中からフェニックスを１体、相手に見せてもよい。そうしたら、山札をシャッフルし、そのカードを山札の上に置く。': enter({
    type: 'lookAtTop',
    count: 999,
    pickCount: 1,
    pickFilter: { ...creature, race: 'フェニックス' },
    pickTo: 'deckTop',
    restTo: 'shuffle',
  }),
  // 飛びかかるジャガー
  '自分のターンのはじめに、このクリーチャーがこの前の自分のターンに出ていれば、[nn01]を支払ってもよい。そうしなければ、このクリーチャーを破壊する。': on({
    when: 'onTurnStart',
    who: 'self',
    condition: { type: 'enteredLastOwnTurn' },
    effects: [
      {
        type: 'optional',
        effects: [{ type: 'payMana', amount: 1, civs: ['nature'], else: [{ type: 'selfAction', action: 'destroy' }] }],
        otherwise: [{ type: 'selfAction', action: 'destroy' }],
      },
    ],
  }),
};
