// 手動が残っていた公式カードの文（残り分H）。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される）
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, ReplacementAbility, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const creature: CardFilter = { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }] };
const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const spell = (...effects: EffectDef[]): LineDef => ({ abilities: [{ when: 'onCast', effects }] });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const mine = (zone: TargetSpec['zone'], count: number | 'all', filter?: CardFilter): TargetSpec => ({ owner: 'self', zone, count, ...(filter ? { filter } : {}) });
const foe = (zone: TargetSpec['zone'], count: number | 'all', filter?: CardFilter): TargetSpec => ({ owner: 'opponent', zone, count, ...(filter ? { filter } : {}) });
const picked = (zone: TargetSpec['zone']): TargetSpec => ({ owner: 'self', zone, count: 'all', ref: 'chosen' });
const faceDown4: Condition = { type: 'compare', left: { who: 'self', zone: 'mana', filter: { faceDown: true } }, op: '>=', right: 4 };
const knight: Condition = { type: 'compare', left: { who: 'self', zone: 'battle', filter: { race: 'ナイト' } }, op: '>=', right: 1 };
const optional = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
/** メクレイドN（山札の上3枚から、コストN以下の race を1枚コストを支払わずに使う） */
const mekuraid = (race: string, maxCost: number): EffectDef[] => [
  { type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: { race, maxCost }, pickTo: 'none', restTo: 'deckBottom', mekuraid: true },
  { type: 'playFree', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen', anyZone: true } },
  { type: 'mekuraidDone' },
];
const saber = (race: string, event: ReplacementAbility['event']): ReplacementAbility => ({ event, subject: 'otherOwn', filter: { race, ...creature }, instead: 'destroySelf', optional: true });

const meteorBurn = on({
  when: 'onAttack',
  effects: [
    { type: 'discardUnder', count: 1, upTo: true },
    { type: 'playFree', as: 'spell', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, ref: 'chosen', anyZone: true, filter: { maxCostCount: { who: 'self', zone: 'mana' } } } },
  ],
});

const mechaShield = (when: TriggeredAbility['when']): TriggeredAbility => ({
  when,
  ...(when === 'onOtherAttack' || when === 'onOtherBlock' ? { who: 'self' as const, filter: { race: 'メカ' } } : { condition: { type: 'selfMatches' as const, filter: { race: 'メカ' } } }),
  effects: [optional({ type: 'deckTopTo', count: 1, to: 'shield' })],
});

export const REST_H: LineDefs = {
  // 超神龍バタル・ネプタラス
  // shortcut: {h} の中身はこの1枚のもの。別の {h} を持つスリリング・スリーが出たら分ける
  'スリリング・スリー：ドラゴン・クリーチャー（このクリーチャーが出た時、自分の山札の上から３枚を表向きにする。表向きにしたドラゴン・クリーチャー１体につき、次の{h}能力を１回使ってもよい。その後、表向きにしたカードをすべて、好きな順序で山札の下に戻す）': on({ when: 'onSummon', effects: [{ type: 'revealPerHit', count: 3, filter: { race: 'ドラゴン', ...creature }, effects: [{ type: 'move', target: { ...mine('deck', 1), upTo: true }, to: 'hand' }, { type: 'shuffleDeck' }] }] }),
  '{h} 自分の山札を見る。その中から１枚、手札に加えてもよい。その後、山札をシャッフルする。': {},
  // Dの頂点 ニルヴァーナ・ゼニシア
  'このＤ２フィールドが出た時、相手のクリーチャーを１体選び、タップする。そのクリーチャーは、このD２フィールドがある間アンタップしない。': on({ when: 'onSummon', effects: [{ type: 'tap', target: foe('battle', 1, creature) }, { type: 'holdTappedBySource' }] }),
  // 電脳鉄人センジュオー
  'このクリーチャーが相手プレイヤーを攻撃してブロックされなかった時、このターンに「ダイナモ」能力を使うためにタップした自分のダイナモ１体につき１つ、シールドを追加でブレイクする。': on({ when: 'onUnblocked', effects: [{ type: 'unblockedDynamoBreak' }] }),
  // 爆獣イナバ・ギーゼ（k能力は同じ呪文のほかの文）
  'ナイト・マジック（自分のナイトがあれば、この呪文の k能力をもう一度使ってもよい）': on({ when: 'onCast', repeatOthersIf: knight, effects: [] }),
  // ボルメテウス・剣誠・ドラゴン
  'バトルゾーンにある間、このクリーチャーは名前に《ボルメテウス・武者・ドラゴン》を追加する。': { keywords: { alsoName: 'ボルメテウス・武者・ドラゴン' } },
  // 魔神頂上 ”密愛流”9th
  '各ターン、このクリーチャーがはじめて攻撃する時、このターン中に自分の火のクリーチャーを５体以上出していれば、自分のクリーチャーをすべてアンタップする。': on({
    when: 'onAttack',
    oncePerTurn: true,
    condition: { type: 'compare', left: { who: 'self', zone: 'battle', thisTurnLog: 'entered', filter: { civilization: 'fire', ...creature } }, op: '>=', right: 5 },
    effects: [{ type: 'untap', target: mine('battle', 'all') }],
  }),
  // KING THE オルガンクルー
  '各ターン、はじめて自分のマナゾーンのカードをタップして呪文を唱える時、そのうちの好きな枚数のカードの、マナの数字を２にしてもよい。': statics({ type: 'manaNumber', amount: 2, spellOnly: true, firstSpellOnly: true }),
  // 「獅星」の頂 ザ・ライオネル
  '各ターン、はじめて相手のクリーチャーが自分のシールドを１つ以上ブレイクした時、そのターン、それらのシールドの光のカードすべてに「S・トリガー」を与える。': statics({ type: 'firstBreakLightTrigger' }),
  // 蒼黒神龍バビロン・ヴェイル
  '各ターン、自分がはじめてカードを引く時、１枚のかわりに２枚引いてもよい。そうしたら、自分の手札を１枚捨てる。': statics({ type: 'drawTwoDiscard', firstOfTurn: true }),
  // 運命の境界線
  '各ターン、自分がはじめて呪文を唱えた時、自分の山札の上から、それよりコストが小さい呪文が出るまで表向きにし、その呪文以外の山札をシャッフルした後、それをコストを支払わずに唱えてもよい。唱えなかったら、その呪文を山札の下に置く。\n\n（他のD２フィールドが出た時、このD２フィールドを破壊する）':
    on({ when: 'onSpellCast', who: 'self', oncePerTurn: true, condition: { type: 'not', condition: { type: 'turnTally', what: 'spells', who: 'self', min: 2 } }, effects: [{ type: 'revealSpellToCast', filter: { cardType: 'spell', subjectRel: { stat: 'cost', cmp: 'lt' } } }] }),
  // SC龍飛→SC風流
  '自分がツインパクトカードの呪文側を手札から唱えた時、そのコストがクリーチャー側のコスト以上なら、唱えた後、そのカードを墓地に置くかわりに出す。': statics({ type: 'bigTwinSpellEnters' }),
  '自分がツインパクトカードのクリーチャー側を手札から召喚して出した時、そのコストが呪文側のコスト以上なら、そのカードの呪文側を、バトルゾーンに置いたまま、コストを支払わずに唱える。': on({
    when: 'onOtherSummon',
    who: 'self',
    filter: { creatureCostGeSpell: true, enteredFrom: 'hand' },
    condition: { type: 'entry', summoned: true },
    effects: [{ type: 'castOwnTwin', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'event' } }],
  }),
  // デカボッチ・ボロフ
  '自分のクリーチャーが破壊された時にトリガーする自分のクリーチャーの能力は、１度のかわりに２度トリガーする。': statics({ type: 'doubleLeaveTriggers', destroyedOnly: true }),
  // 「俺」の頂 ライオネル
  'このクリーチャーが召喚によって出た時、自分の山札の上から１枚目をシールド化し、その後、自分のシールドを１つ相手に選ばせる。そのシールドをブレイクしてもよい。': on({
    when: 'onSummon',
    condition: { type: 'entry', self: true, summoned: true },
    effects: [{ type: 'deckTopTo', count: 1, to: 'shield' }, { type: 'choose', target: { ...mine('shield', 1), chooser: 'opponent' } }, optional({ type: 'breakShields', count: 1, self: true, onlyChosen: true })],
  }),
  // グ:ルボカッサ
  '自分のターンの終わりに、このターン、相手の墓地にカードが２枚以上置かれていたら、アビス・メクレイド５する。（アビス・メクレイド５：自分の山札の上から３枚を見る。その中から、コスト５以下のアビスを１枚、コストを支払わずに使ってもよい。残りを好きな順序で山札の下に置く）':
    on({ when: 'onTurnEnd', condition: { type: 'gravePutThisTurn', who: 'opponent', min: 2 }, effects: mekuraid('アビス', 5) }),
  // パーレン・煙・イエッピ
  '自分のターンの終わりに、このターン中にシールドが３つ以上ブレイクされていれば、アーマード・メクレイド８する。（アーマード・メクレイド８：自分の山札の上から３枚を見る。その中から、コスト８以下のアーマードを１枚、コストを支払わずに使ってもよい。残りを好きな順序で山札の下に置く）':
    on({ when: 'onTurnEnd', condition: { type: 'shieldsBrokenThisTurn', who: 'any', min: 3 }, effects: mekuraid('アーマード', 8) }),
  // 覇炎竜 ボルシャック・ライダー
  '自分のファイアー・バードすべてに「セイバー：ドラゴン」を与える。（自分のドラゴンが破壊される時、「セイバー：ドラゴン」を持つクリーチャーを１体、かわりに破壊してもよい）': statics({ type: 'grantReplacement', race: 'ファイアー・バード', replacement: saber('ドラゴン', 'destroyed') }),
  // 冥逝邪夢
  '自分のマナゾーンにあるカードの枚数以下のコストを持つクリーチャーをすべて、自分の墓地からタップして出す。それらのクリーチャーが出てそれらの能力がトリガーする時、かわりにそれらの能力はトリガーしない。': spell({
    type: 'move',
    target: mine('graveyard', 'all', { ...creature, maxCostCount: { who: 'self', zone: 'mana' } }),
    to: 'battle',
    tapped: true,
    muteOwnEntry: true,
  }),
  // 聖沌大忍者 シキソクゼック
  '自分のメカが攻撃またはブロックした時、自分の山札の上から１枚目をシールド化してもよい。': on(mechaShield('onAttack'), mechaShield('onOtherAttack'), mechaShield('onBlock'), mechaShield('onOtherBlock')),
  // ドラグハリケーン・エナジー
  '自分の山札を見る。その中から、この呪文の効果でタップしたドラゴン・クリーチャー１体につき、それと同じ名前のクリーチャーを１体、出してもよい。その後、山札をシャッフルする。': spell({ type: 'deckSameNameForChosen' }),
  // 育ち盛りのホーンα
  '自分の自然のクリーチャーはすべて、種族にサバイバーを追加する。': statics({ type: 'addRace', civilization: 'nature', race: 'サバイバー' }),
  // 氷牙要塞クランヴィアV世
  '自分の手札から呪文を唱えた後、墓地に置くかわりにこのクリーチャーの下に置いてもよい。': statics({ type: 'spellToUnder', fromHandOnly: true, filter: { cardType: 'spell' }, draw: 0 }),
  'メテオバーン：このクリーチャーが攻撃する時、このクリーチャーの下にある呪文を１枚墓地に置いてもよい。その呪文が自分のマナゾーンにあるカードの枚数以下のコストであれば、コストを支払わずに唱えてもよい。': meteorBurn,
  'このクリーチャーが攻撃する時、このクリーチャーの下にある呪文を1枚墓地に置いてもよい。その呪文が自分のマナゾーンにあるカードの枚数以下のコストであれば、コストを支払わずに唱えてもよい。': meteorBurn,
  // マジック・H・コレクター
  '自分の手札にあるツインパクトカードに、「S・バック：ツインパクト」を与える。（ツインパクトカードを自分のシールドゾーンから手札に加える時、そのカードを捨ててもよい。そうしたら、自分の手札からツインパクトカード１枚の片側を、コストを支払わずに使う)': statics({ type: 'twinSBack' }),
  // 創世と終焉のゼニスパーク
  'カードを１枚引く。その後、自分の手札を１枚表向きにする。そのカードのコスト以下の相手のクリーチャーをすべてタップする。見せたカードがゼニス・クリーチャーなら、タップしたクリーチャーは次の相手のターンのはじめにアンタップしない。': spell(
    { type: 'draw', count: 1 },
    { type: 'choose', target: mine('hand', 1), reveal: true },
    {
      type: 'conditional',
      condition: { type: 'chosenMatches', filter: { race: 'ゼニス', ...creature } },
      then: [{ type: 'tap', target: foe('battle', 'all', { ...creature, refCost: 'le' }) }, { type: 'grantKeyword', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen', anyZone: true }, keywords: { noUntap: true }, untilNextTurn: true }],
      else: [{ type: 'tap', target: foe('battle', 'all', { ...creature, refCost: 'le' }) }],
    },
  ),
  // 運命
  'カードを５枚まで引く。その後、自分の手札を３枚、相手に見ないで選ばせ、それを表向きにする。その中から好きな枚数のドラゴンを出してもよい。': spell(
    { type: 'draw', count: 5, upTo: true },
    { type: 'foePicksMyHand', count: 3 },
    { type: 'move', target: { ...picked('hand'), count: 3, upTo: true, refPick: true, filter: { race: 'ドラゴン', ...creature } }, to: 'battle' },
  ),
  // 神滅翔天ポッポ・ジュヴィラ
  '自分の進化フェニックス・クリーチャーを召喚する時、バトルゾーンにあるクリーチャーのかわりに自分の墓地にあるクリーチャーの上に重ねつつ出してもよい。': statics({ type: 'evolveBaseFromGrave', race: 'フェニックス' }),
  // 真紅の魔光大帝ネロ・グリフィス・マイヤー
  '自分の他のナイト・クリーチャーに「ウルトラ・セイバー：ナイト」を与える。（自分のナイトが離れる時、「ウルトラ・セイバー：ナイト」を持つクリーチャーをかわりに破壊してもよい）': statics({ type: 'grantReplacement', race: 'ナイト', excludeSelf: true, replacement: saber('ナイト', 'leaveBattle') }),
  // 灼熱連鎖 テスタ・ロッサ
  '灼熱ドロン・ゴー：名前に《テスタ・ロッサ》とある自分のクリーチャーが破壊された時、このクリーチャーを自分の手札から出してもよい。そうしたら、自分の山札の上から５枚を墓地に置き、その後、その中から名前に《テスタ・ロッサ》とあるエグザイルではないクリーチャーをすべて出す。それらに「スピードアタッカー」を与える。自分のターンの終わりにそれらを好きな順序で山札の下に置く。': {
    handTriggers: [
      {
        when: 'ownDestroyed',
        filter: { nameIncludes: 'テスタ・ロッサ' },
        cutIn: '灼熱ドロン・ゴー',
        effects: [
          { type: 'move', target: mine('hand', 'all', { selfOnly: true }), to: 'battle' },
          { type: 'deckTopTo', count: 5, to: 'graveyard' },
          { type: 'move', target: { ...picked('graveyard'), filter: { ...creature, nameIncludes: 'テスタ・ロッサ', not: { typeLabelIncludes: 'エグザイル' } } }, to: 'battle', grant: { keywords: { speedAttacker: true } }, endOfTurn: 'deckBottom' },
        ],
      },
    ],
  },
  // 「我が名はツラトゥストラ！」
  '水晶武装４：自分のマナゾーンに裏向きのカードが４枚以上あれば、かわりにコスト８以下のクリーチャーを１体、自分の墓地から出す。': on({ when: 'onCast', insteadOfOthersIf: faceDown4, effects: [{ type: 'move', target: mine('graveyard', 1, { maxCost: 8, ...creature }), to: 'battle' }] }),
  // 破壊兵タクヤ
  '相手がこのターンで２枚目以降のカードをマナゾーンに置いた時、相手は自身のクリーチャー１体または自身のマナゾーンにあるカードを１枚選び、墓地に置く。': on({
    when: 'onManaPut',
    who: 'opponent',
    condition: { type: 'manaPutThisTurn', who: 'opponent', min: 2 },
    effects: [
      {
        type: 'chooseOne',
        chooser: 'opponent',
        options: [
          { label: 'クリーチャーを墓地に置く', effects: [{ type: 'move', target: { ...foe('battle', 1, creature), chooser: 'owner' }, to: 'graveyard' }] },
          { label: 'マナゾーンのカードを墓地に置く', effects: [{ type: 'move', target: { ...foe('mana', 1), chooser: 'owner' }, to: 'graveyard' }] },
        ],
      },
    ],
  }),
  // 悪魔神バロム・クエイク
  '相手のクリーチャーがコストを支払わずに出る時、相手はそのクリーチャーをバトルゾーンに置くかわりにマナゾーンに置く。': statics({ type: 'enterInstead', who: 'opponent', filter: creature, to: 'mana', freeOnly: true }),
  // 運命の親衛隊シウバ
  'カードを１枚引き、自分の手札を１枚捨てる。相手のクリーチャーを、コストの合計がその捨てた手札のコスト以下になるように好きな数選び、持ち主の手札に戻す。': spell(
    { type: 'draw', count: 1 },
    { type: 'move', target: mine('hand', 1), to: 'graveyard' },
    { type: 'move', target: { ...foe('battle', 99, creature), upTo: true, maxTotalCostOfChosen: true }, to: 'hand' },
  ),
  // Kl’avia Tune
  '相手のコスト７以下の、クリーチャーではないカードを使うコストは、かわりに８になる。': statics({ type: 'costSet', cost: 8, appliesTo: { owner: 'opponent', filter: { maxCost: 7, not: creature } } }),
  // 獰猛なる大地
  '進化ではないクリーチャーを１体、自分のマナゾーンから出す。相手のマナゾーンから進化ではないクリーチャーを１体選び、相手はそれを出す。その後、バトルゾーンから自分と相手のクリーチャーを１体ずつ選び、持ち主のマナゾーンに置く。': spell(
    { type: 'move', target: mine('mana', 1, { nonEvolution: true, cardType: 'creature' }), to: 'battle' },
    { type: 'move', target: foe('mana', 1, { nonEvolution: true, cardType: 'creature' }), to: 'battle' },
    { type: 'move', target: mine('battle', 1, creature), to: 'mana' },
    { type: 'move', target: foe('battle', 1, creature), to: 'mana' },
  ),
};
