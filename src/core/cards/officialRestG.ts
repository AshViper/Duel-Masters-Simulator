// 手動が残っていた公式カードの文（残り分G）。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される）
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, EffectDef, TargetSpec, TriggeredAbility } from './types';

const creature: CardFilter = { cardType: 'creature' };
const spell = (...effects: EffectDef[]): LineDef => ({ abilities: [{ when: 'onCast', effects }] });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const oppBattle = (count: TargetSpec['count'], filter?: CardFilter): TargetSpec => ({ owner: 'opponent', zone: 'battle', count, filter });

/** 「次の中から1つ選ぶ」で、相手が「選ばれた数（ではない）コスト」を選ぶ */
const byNumber = (label: string, filter: CardFilter) => ({
  label,
  effects: [
    { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all', filter }, to: 'graveyard' },
    { type: 'destroy', target: oppBattle('all', { ...creature, ...filter }) },
  ] as EffectDef[],
});

/** 出た時・攻撃する時：墓地の「S・トリガー」呪文を唱えてもよい。唱えた後は表向きでシールド化 */
const castTriggerFromGrave = (when: 'onSummon' | 'onAttack'): TriggeredAbility => ({
  when,
  effects: [{ type: 'playFree', as: 'spell', after: 'shield', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { cardType: 'spell', hasKeyword: 'shieldTrigger' } } }],
});

export const REST_G: LineDefs = {
  'このクリーチャーとのバトルによって相手クリーチャーが破壊される時、かわりに自分はジャイアント・メクレイド８してもよい。（ジャイアント・メクレイド８：自分の山札の上から３枚を見る。その中から、コスト８以下のジャイアントを１枚、コストを支払わずに使ってもよい。残りを好きな順序で山札の下に置く）': {
    keywords: { spareInBattle: { name: 'ジャイアント・メクレイド8', effects: [{ type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: { race: 'ジャイアント', maxCost: 8 }, pickTo: 'none', restTo: 'deckBottom', mekuraid: true }, { type: 'mekuraidDone' }] } },
  },
  'このクリーチャーの上に、どの種族の進化クリーチャーを置いてもよい。': { keywords: { anyRaceEvolutionBase: true } },
  'これをクロスしたクリーチャーが好きな種族であるかのように、その上に進化クリーチャーを置いてもよい。': {
    statics: [{ type: 'grantKeyword', keywords: { anyRaceEvolutionBase: true }, appliesTo: { owner: 'self', equipped: true } }],
  },
  'このターン中に一度、自分がゲームに負ける時、かわりに負けない。': spell({ type: 'turnStatic', static: { type: 'cannotLose', who: 'self', once: true } }),
  '龍魂回避：このクリーチャーが離れる時、かわりにそのドラグハート・セルの中から１つを選んで超次元ゾーンに戻し、残りのカードを裏返す。': {
    replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'releaseCellToHyper' }],
  },
  'このクリーチャーが進化する時、このカードをクロスギア側に裏返し、その進化クリーチャーにクロスする。(ゲーム開始時、サイキック・クリーチャーは山札には含めず、自分の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す）': { keywords: { gearOnEvolve: true } },
  'このターン、次に自分のクリーチャーが出て、それの能力がトリガーする時、１度のかわりに２度トリガーする。': spell({ type: 'doubleNextEnterTrigger' }),
  'クリーチャーが自分を攻撃する時、シールドが１つもないプレイヤーがいて、自分の《悪夢神バロム・ナイトメア》がなければ、このクリーチャーを手札から見せ、自分の山札の一番下のカードを墓地に置いてもよい。それが進化ではないデーモン・コマンドなら出し、これをその上に置く。': {
    handTriggers: [{
      when: 'attackedPlayer',
      condition: { type: 'and', conditions: [
        { type: 'or', conditions: [{ type: 'compare', left: { who: 'self', zone: 'shield' }, op: '==', right: 0 }, { type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '==', right: 0 }] },
        { type: 'compare', left: { who: 'self', zone: 'battle', filter: { nameEquals: '悪夢神バロム・ナイトメア' } }, op: '==', right: 0 },
      ] },
      effects: [{ type: 'bottomThenEvolveSelf', filter: { ...creature, nonEvolution: true, race: 'デーモン・コマンド' } }],
      cutIn: '',
    }],
  },
  'これを装備したクリーチャーがバトルに勝った時、負けたクリーチャーと同じ文明を持つクリーチャーではないカードを１枚、自分の超次元ゾーンから出してもよい。': on({
    when: 'onBattleWin',
    viaEquip: true,
    subjectFromEvent: true,
    effects: [
      { type: 'choose', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'event', anyZone: true } },
      { type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, upTo: true, filter: { refCivs: true, not: { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }] } } }, to: 'battle' },
    ],
  }),
  'このクリーチャーが召喚によって出た時、または自分のターンのはじめに、カードを１枚引き、その後、自分の手札を１枚マナゾーンに置く。こうしてマナゾーンに置いたカードが、ジョーカーズまたはレクスターズの、クリーチャーまたはタマシードなら、次の、相手のターンの終わりまで、その置いたカードが持つ能力をすべて、このクリーチャーに与える。': on(
    ...(['onSummon', 'onTurnStart'] as const).map((when): TriggeredAbility => ({
      when,
      ...(when === 'onSummon' ? { condition: { type: 'entry', self: true, summoned: true } } : {}),
      effects: [
        { type: 'draw', count: 1 },
        { type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'mana' },
        { type: 'borrowAbilities', filter: { anyOf: [{ race: 'ジョーカーズ' }, { race: 'レクスターズ' }], not: { anyOf: [{ cardType: 'spell' }, { cardType: 'field' }] } } },
      ],
    })),
  ),
  'このクリーチャーは、コスト４以下の呪文によって相手に選ばれない。': { keywords: { untargetableBySpellCost: 4 } },
  'このクリーチャーが離れる時、かわりにこのクリーチャーの下にあるカードをすべて墓地に置き、このクリーチャーをクロスギア側に裏返す。': {
    replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'unflip', discardUnder: true }],
  },
  '[ff01]を支払って、このクロスギアをクリーチャーにクロスしてもよい。': { keywords: { crossAltCost: { cost: 1, civ: 'fire' } } },
  'これをクロスしたクリーチャーに、コストを支払わずにクロスギアをクロスしてもよい。': { statics: [{ type: 'freeCross', onHost: true }] },
  'これをクロスしたクリーチャーが攻撃する時、その攻撃の終わりまで、そのクリーチャーに「G・ブレイカー」を与えてもよい。（「G・ブレイカー」を持つクリーチャーは、相手のシールドをすべてブレイクし、その攻撃の後、自分のシールドをすべてブレイクする）':
    on({ when: 'onAttack', viaEquip: true, optional: true, effects: [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'event' }, keywords: { gBreaker: true, breaker: 99 }, thisAttack: true }] }),
  'このクリーチャーがカード３枚でリンクした時、このクリーチャーは各プレイヤーのシールドをすべてブレイクする。': on({
    when: 'onGodLinked',
    condition: { type: 'godLinkCount', min: 3 },
    effects: [{ type: 'breakShields', count: 99, self: true }, { type: 'breakShields', count: 99 }],
  }),
  'このクリーチャーがカード３枚でリンクしていれば、リンクしているゴッドのカードは離れない。': {
    statics: [{ type: 'grantKeyword', keywords: { cannotLeave: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'godLinkCount', min: 3 } }],
  },
  'このクリーチャーを召喚する時、自分のマナゾーンにあるゴッドのマナの数字は、１のかわりに２になる。': { keywords: { godManaDouble: true } },
  'このクリーチャーがどこからでも自分の墓地に置かれる時、かわりにこのクリーチャーと自分の墓地を山札に加えてシャッフルする。': {
    replacements: [{ event: 'toGrave', subject: 'self', instead: 'toDeckShuffle', withGrave: true }],
  },
  'このクリーチャーがどこからでも墓地に置かれる時、自分のマナゾーンに水と火の文明があれば、このクリーチャーを墓地に置くかわりに手札に戻す。': {
    replacements: [{ event: 'toGrave', subject: 'self', instead: 'toHand', condition: { type: 'and', conditions: (['water', 'fire'] as const).map((civilization) => ({ type: 'compare' as const, left: { who: 'self' as const, zone: 'mana' as const, filter: { civilization } }, op: '>=' as const, right: 1 })) } }],
  },
  'このクリーチャーがバトルする時、かわりに自分の超化獣クリーチャーにバトルさせてもよい。': { statics: [{ type: 'battleSubstitute', delegate: { hyperForm: true } }] },
  'このクリーチャーが出た時、相手のクリーチャーを１体選び、タップする。このクリーチャーがバトルゾーンにある間、そのクリーチャーはアンタップしない。': on({
    when: 'onSummon',
    effects: [{ type: 'tap', target: oppBattle(1) }, { type: 'noUntapWhileSource', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'chosen' } }],
  }),
  'このクリーチャーから進化する水のクリーチャーの召喚コストを２少なくする。ただし、コストは０以下にはならない。': { keywords: { evolveFromDiscount: { amount: 2, civ: 'water' } } },
  'このクリーチャーが攻撃する時、相手は自身の手札を表向きにし、その後、自分は数字を１つ選ぶ。その後、相手は次の中から１つ選び、自分がそれを使う。▶相手は、選ばれた数のコストを持つ手札をすべて捨てる。その後、選ばれた数のコストを持つ相手のクリーチャーをすべて破壊する。▶相手は、選ばれた数ではないコストを持つ手札をすべて捨てる。その後、選ばれた数以外のコストを持つ相手のクリーチャーをすべて破壊する。':
    on({
      when: 'onAttack',
      effects: [
        { type: 'lookAtHand' },
        { type: 'chooseNumber', min: 0, max: 20 },
        { type: 'chooseOne', chooser: 'opponent', options: [byNumber('選ばれた数のコスト', { costIsChosenNumber: true }), byNumber('選ばれた数ではないコスト', { not: { costIsChosenNumber: true } })] },
      ],
    }),
  'このクリーチャーが出た時、または攻撃する時、「S・トリガー」を持つ呪文を１枚、自分の墓地からコストを支払わずに唱えてもよい。そうしたら、唱えた後、墓地に置くかわりに表向きのままシールド化する。':
    on(castTriggerFromGrave('onSummon'), castTriggerFromGrave('onAttack')),
  'このクリーチャーが出た時、次の自分のターンのはじめまで、自分が攻撃される時、相手は自身のパワーが一番小さいクリーチャーを１体選び、破壊する。': on({
    when: 'onSummon',
    effects: [{ type: 'turnStatic', untilNextTurn: true, static: { type: 'onOpponentAttack', atPlayer: true, effects: [{ type: 'destroy', target: { ...oppBattle(1, { ...creature, extremePower: 'lowest' }), chooser: 'owner' } }] } }],
  }),
  'このターン、自分のクリーチャーが攻撃する時、カードを１枚引く。': spell({ type: 'turnStatic', static: { type: 'onOpponentAttack', ownOnly: true, effects: [{ type: 'draw', count: 1 }] } }),
  'このクリーチャーがアンタップした時、このターン、次に自分が唱える呪文のコストを最大３少なくする。（ただし、コストは０以下にはならない）': on({
    when: 'onUntap',
    effects: [{ type: 'nextUseDiscount', amount: 3, min: 1, spellOnly: true }],
  }),
  'この呪文を自分の手札から唱えた後、墓地に置くかわりにシールド１つの上に表向きにして置く。（そのシールドの束は１つと数える）': { keywords: { spellToShieldTop: true } },
  'カードの名前を１つ選んで言う。その後、自分の山札の上から、選んだ名前のカードが出るまで１枚ずつ表向きにする。表向きにしたカードをすべて手札に加える。': spell(
    { type: 'chooseName', anyCard: true },
    { type: 'revealUntil', filter: {}, count: 1, chosenName: true, allToHand: true, to: 'hand', restTo: 'deckBottom' },
  ),
  'カードを各文明１枚ずつ、自分の墓地から選ぶ。その中からクリーチャーをすべて出し、残りを手札に加える。': spell({ type: 'pickEachCivFromGrave' }),
  '自分の山札の上から２枚を墓地に置く。こうして置いたカードが２枚ともアビスなら、アビスを１枚、自分の墓地から手札に戻してもよい。': spell(
    { type: 'deckTopTo', count: 2, to: 'graveyard' },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: { race: 'アビス' } }, then: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { race: 'アビス' } }, to: 'hand' }] },
  ),
  '自分の手札を１枚捨て、カードを２枚引く。コストの合計がその捨てた手札のコスト以下になるよう、相手のエレメントを２つまで選び、破壊する。': spell(
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' },
    { type: 'draw', count: 2 },
    { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 2, upTo: true, element: true, maxTotalCostOfChosen: true } },
  ),
  'このクリーチャーが出た時、自分の山札の上から３枚を表向きにする。それがすべてドラグナーなら、その中からクリーチャーを１体出し、残りをすべて自分の手札に加える。そうでなければ、その中からドラグナーをすべて自分の手札に加え、残りを好きな順序で山札の下に置く。':
    on({ when: 'onSummon', effects: [{ type: 'revealMatching', count: 3, filter: { race: 'ドラグナー' }, allBonus: true }] }),
  'このクリーチャーが出た時、種族を１つ選び、その後、自分の山札の上から２枚を表向きにする。その中から、選んだ種族を持つカードをすべて手札に加え、残りを好きな順序で山札の下に置く。':
    on({ when: 'onSummon', effects: [{ type: 'chooseRace' }, { type: 'revealMatching', count: 2, filter: { raceIsChosen: true } }] }),
  'このクリーチャーが召喚によって出た時、相手のシールドを数え、その回数相手とガチンコ・ジャッジする。その後、こうして自分がガチンコ・ジャッジに勝った数、ハンター・クリーチャーを１体、自分の墓地、マナゾーン、または手札から出す。（ガチンコ・ジャッジ：各プレイヤーは自身の山札の上から１枚目を見せ、それを下に置く。そのカードのコストが相手以上であれば、自分の勝ちとする）':
    on({ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [{ type: 'gachinkoRepeat', per: 'huntersOut', foeShieldTimes: true }] }),
  'このクリーチャーが離れる時、かわりに自分のシールドを１つ相手に選ばせてもよい。そうしたら、そのシールドをブレイクする。': {
    replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'foeBreaksShield', optional: true }],
  },
  'このクリーチャーの攻撃中、相手は自分のクリーチャーと同じコストのクリーチャーを召喚できない。': {
    statics: [{ type: 'cannotSummon', who: 'opponent', filter: { sameCostAsSourceSide: true }, condition: { type: 'selfAttacking' } }],
  },
  'このカードが自分のシールドゾーンに表向きであれば、相手のクリーチャーすべてのパワーは-3000される。（パワー０以下のクリーチャーは破壊される）': {
    statics: [{ type: 'powerMod', amount: -3000, appliesTo: { owner: 'opponent' }, inShield: true, shieldOnly: true }],
  },
  'この呪文を唱えるコストは、自分のシールドの数が５より少ない分だけ少なくなる。': { selfCost: { amount: 1, unit: 1, min: 1, per: { who: 'self', zone: 'shield', shortOf: 5 } } },
  '次のうちいずれか１つを選ぶ。▶相手は自身の手札をすべて捨てる。▶自分のシールド１つにつき、相手は自身のシールドを１つ選ぶ。こうして選ばれなかった相手のシールドをすべてブレイクする。': spell({
    type: 'chooseOne',
    options: [
      { label: '相手は手札をすべて捨てる', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all' }, to: 'graveyard' }] },
      { label: '選ばれなかったシールドをブレイク', effects: [{ type: 'choose', target: { owner: 'opponent', zone: 'shield', count: 1, chooser: 'owner' } }, { type: 'breakAllButChosen' }] },
    ],
  }),
};
