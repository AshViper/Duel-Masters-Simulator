import { statics, on, enter, cast, count, creature, dragon, foe, mine, mv, may, when, one, EVENT, own, selfInGrave, others, self, that, summoned } from './officialRestX';
import type { LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, TargetSpec } from './types';

/** 全商品の手動で残っていた文のうち、今ある部品で書けるもの */
const draw = (n = 1): EffectDef => ({ type: 'draw', count: n });
const top = (to: 'graveyard' | 'mana', n = 1, tapped?: boolean, who?: 'opponent'): EffectDef => ({ type: 'deckTopTo', count: n, to, ...(tapped ? { tapped } : {}), ...(who ? { who } : {}) });
const foeHand = (n: number, more: Partial<TargetSpec> = {}): TargetSpec => ({ owner: 'opponent', zone: 'hand', count: n, ...more });
const attackLock = { cannotAttack: true, cannotBlock: true };
const lockNumber: EffectDef[] = [
  { type: 'chooseNumber', min: 1 },
  { type: 'turnStatic', static: { type: 'cannotCast', who: 'opponent', filter: { costIsChosenNumber: true } }, untilNextTurn: true },
  { type: 'turnStatic', static: { type: 'grantKeyword', keywords: attackLock, appliesTo: { owner: 'opponent', filter: { costIsChosenNumber: true } } }, untilNextTurn: true },
];
const attackBlockByNumber: EffectDef[] = [
  { type: 'chooseNumber', min: 1 },
  { type: 'turnStatic', static: { type: 'grantKeyword', keywords: attackLock, appliesTo: { owner: 'opponent', filter: { ...creature, costIsChosenNumber: true } } }, untilNextTurn: true },
];
/** 山札の上から5枚を見て1枚を手札に。それが civs のどれかなら、クリーチャー1体を手札に戻してもよい */
const peekThenBounce = (...civs: ('light' | 'water' | 'darkness' | 'fire' | 'nature')[]) =>
  cast({ type: 'lookAtTop', count: 5, pickCount: 1, mustPick: true, pickTo: 'hand', restTo: 'deckBottom' },
    when({ type: 'chosenMatches', filter: { anyOf: civs.map((civilization) => ({ civilization })) } }, [mv({ owner: 'any', zone: 'battle', count: 1, upTo: true, filter: creature }, 'hand')]));
/** 破壊される時、かわりに host の下に置いてもよい */
const slideUnder = (host: CardFilter) => ({ replacements: [{ event: 'destroyed' as const, subject: 'self' as const, instead: 'effects' as const, optional: true, condition: count({ zone: 'battle', filter: { ...host, excludeSelf: true } }, '>=', 1), effects: [{ type: 'selfUnder' as const, host: { ...host, excludeSelf: true } }] }] });
const selfKeyword = (keywords: { untargetableByMono: true }) => ({ keywords });
const jokers: CardFilter = { race: 'ジョーカーズ' };
const always: Condition = { type: 'compare', left: { who: 'self', zone: 'hand' }, op: '>=', right: 0 };

export const REST_EZ: LineDefs = {
  'ループ覚醒-自分のターンのはじめに、このクリーチャーを《時空のガガ・シリウス》のほうに裏返してもよい。': on({ when: 'onTurnStart', who: 'self', optional: true, effects: [{ type: 'flipSelf', to: 'front' }] }),
  '多色クリーチャーとのバトル中、このクリーチャーのパワーを３倍にする。': { keywords: { battlePowerTimesVsMulti: 3 } },
  'このクリーチャーがバトルする時、バトルするかわりにその相手クリーチャーを破壊する。': { keywords: { battleInstead: [{ type: 'destroy', target: EVENT }] } },
  '自分のクリーチャーが攻撃している間、そのクリーチャーのパワーは、自分の墓地にある火のカード１枚につき+3000される。': statics({ type: 'powerMod', amount: 3000, appliesTo: { owner: 'self', filter: creature }, attackingOnly: true, perCount: { who: 'self', zone: 'graveyard', filter: { civilization: 'fire' } } }),
  'このクリーチャーがバトルゾーンを離れた時、自分のシールドをひとつ相手に選ばせ、墓地に置く。': on({ when: 'onLeave', effects: [mv({ owner: 'self', zone: 'shield', count: 1, chooser: 'opponent' }, 'graveyard')] }),
  'このカードがバトルゾーン、自分の墓地、または自分の手札以外のゾーンにあれば、墓地に置く。': { keywords: { onlyBattleGraveHand: true } },
  '龍解：自分のターン中にドラゴンが出た時、それがそのターンに出た最初のドラゴンでなければ、このドラグハートをクリーチャー側に裏返してもよい。': on({ when: 'onOtherSummon', who: 'any', filter: { ...creature, race: 'ドラゴン' }, optional: true, condition: { type: 'and', conditions: [{ type: 'not', condition: { type: 'opponentTurn' } }, { type: 'enteredRaceCountThisTurn', races: ['ドラゴン'], min: 2 }] }, effects: [{ type: 'flipSelf', to: 'back' }] }),
  'このクリーチャーが攻撃する時、自分の山札の上から３枚を表向きにする。その中から進化ではない、ドラゴンまたはヒューマノイドをすべて出す。こうして表向きにしたカードが３枚ともドラゴン・カードなら、そのターン、自分のクリーチャーすべてに「スピードアタッカー」を与える。その後、残りのカードを好きな順序で山札の下に置く。': on({ when: 'onAttack', effects: [
    when({ type: 'deckTopAll', count: 3, filter: { race: 'ドラゴン' } }, [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', filter: creature } } }]),
    { type: 'lookAtTop', count: 3, pickCount: 3, mustPick: true, pickFilter: { ...creature, nonEvolution: true, anyOf: [{ race: 'ドラゴン' }, { race: 'ヒューマノイド' }] }, pickTo: 'battle', restTo: 'deckBottom' },
  ] }),
  'このクリーチャーが攻撃する時、自分の山札の上から２枚を墓地に置いてもよい。こうして墓地に置いたカード１枚につき、そのカードとコストが同じかそれ以下のサイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出してもよい。': on({ when: 'onAttack', effects: [may(
    top('graveyard', 2),
    { type: 'eachChosen', effects: [mv({ owner: 'self', zone: 'hyperspatial', count: 1, upTo: true, maxCostOfChosen: true, filter: { ...creature, typeLabelIncludes: 'サイキック' } }, 'battle')] },
  )] }),
  '自分のターンの終わりに、バトルゾーンにある自分のハンターをすべてアンタップする。このようにしてアンタップした光のハンター１体につき自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに加えてもよい。': on({ when: 'onTurnEnd', who: 'self', effects: [
    // 選ぶ相手がいない時に前の「選んだカード」が残らないよう、いる時だけ数える
    when({ type: 'compare', left: { who: 'self', zone: 'battle', filter: { ...creature, race: 'ハンター', civilization: 'light', tapped: true } }, op: '>=', right: 1 }, [
      { type: 'choose', target: { owner: 'self', zone: 'battle', count: 99, filter: { ...creature, race: 'ハンター', civilization: 'light', tapped: true } } },
      { type: 'eachChosen', effects: [may({ type: 'deckTopTo', count: 1, to: 'shield' })] },
    ]),
    { type: 'untap', target: { owner: 'self', zone: 'battle', count: 99, filter: { ...creature, race: 'ハンター' } } },
  ] }),
  'このクリーチャーが攻撃する時、カードを３枚まで引く。その後、自分の手札を好きな枚数相手に見せる。こうして見せた手札１枚につき、その手札それぞれのコスト以下の相手のクリーチャーをバトルゾーンから１体選び、持ち主の手札に戻す。': on({ when: 'onAttack', effects: [
    { type: 'draw', count: 3, upTo: true },
    { type: 'choose', target: { owner: 'self', zone: 'hand', count: 99, upTo: true }, reveal: true },
    { type: 'eachChosen', effects: [mv({ owner: 'opponent', zone: 'battle', count: 1, filter: creature, maxCostOfChosen: true }, 'hand')] },
  ] }),
  'このクリーチャーが破壊される時、墓地に置くかわりに自分のNEOクリーチャー１体の下に置いてもよい。': slideUnder({ ...creature, neo: true }),
  'このクリーチャーが破壊される時、墓地に置くかわりに、バトルゾーンにある自分の進化クリーチャーの下に置いてもよい。': slideUnder({ ...creature, evolution: true }),
  'このクリーチャーが出た時、山札の上から１枚目を表向きにしてもよい。それが、自分のマナゾーンにあるカードの枚数以下のコストを持つドラゴン・エレメントなら、出す。そうでなければ、タップしてマナゾーンに置く。': enter(may({ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickFilter: { race: 'ドラゴン', maxCostCount: { who: 'self', zone: 'mana' } }, pickTo: 'battle', restTo: 'mana', restTapped: true })),
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにしてもよい。それがドラゴンなら、出す。そうでなければ、墓地に置く。': on({ when: 'onAttack', effects: [may({ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickFilter: { ...creature, ...dragon }, pickTo: 'battle', restTo: 'graveyard' })] }),
  '相手のターン中、このクリーチャーの「EXライフ」シールドが自分のシールドゾーンを離れた時、相手のマナゾーンのカードをすべてタップする。次の相手のターンのはじめに、それらのカードはアンタップしない。': on({ when: 'onExLifeLeft', duringTurn: 'opponent', effects: [{ type: 'tap', target: { owner: 'opponent', zone: 'mana', count: 'all' } }, { type: 'skipNextUntap', target: { owner: 'opponent', zone: 'mana', count: 'all' } }] }),
  'このクリーチャーが出た時、各プレイヤーは自身の山札の上から１枚目を、それぞれのマナゾーンにタップして置いてもよい。その後、こうしてマナゾーンにカードを置いた相手１人につき、自分の山札の上から１枚目をタップしてマナゾーンに置く。': enter(may(top('mana', 1, true)), { type: 'opponentMay', effects: [top('mana', 1, true, 'opponent'), top('mana', 1, true)] }),
  '相手は、多色ではない呪文の効果、または、多色ではないクリーチャーの能力によって、このクリーチャーを選べない。': selfKeyword({ untargetableByMono: true }),
  'ツインパクトカードを自分のマナゾーンに置いた時、そのカードをアンタップする。': on({ when: 'onManaPut', filter: { twinpact: true }, effects: [{ type: 'untap', target: { owner: 'self', zone: 'mana', count: 'all', ref: 'event' } }] }),
  '自分の山札の上から５枚を見る。そのうちの１枚を相手に見せてから手札に加え、残りを好きな順序で山札の下に置く。このようにして見せたカードが火または自然なら、クリーチャーを１体選び、持ち主の手札に戻してもよい。': peekThenBounce('fire', 'nature'),
  '自分の山札の上から５枚を見る。そのうちの１枚を相手に見せてから手札に加え、残りを好きな順序で山札の下に置く。このようにして見せたカードが光または闇なら、クリーチャーを１体選び、持ち主の手札に戻してもよい。': peekThenBounce('light', 'darkness'),
  '各ターン、はじめて多色カードを自分のマナゾーンに置いた時、そのカードをアンタップし、カードを１枚引く。': on({ when: 'onManaPut', who: 'self', filter: { multicolor: true }, oncePerTurn: true, effects: [{ type: 'untap', target: { owner: 'self', zone: 'mana', count: 'all', ref: 'event' } }, draw()] }),
  '各ターンに一度、自分のマナゾーンからスノーフェアリー・クリーチャーを１体召喚してもよい。そうしたら、自分の山札の上から１枚目をマナゾーンに置く。': statics({ type: 'summonFromZone', zone: 'mana', filter: { ...creature, race: 'スノーフェアリー' }, oncePerTurn: true, then: [top('mana')] }),
  '相手のクリーチャーが出た時、それが相手がこのターン出した１体目のクリーチャーでなければ、自分の山札の上から１枚目をマナゾーンに置いてもよい。': on({ when: 'onOtherSummon', who: 'opponent', condition: { type: 'enteredThisTurn', who: 'opponent', min: 2 }, optional: true, effects: [top('mana')] }),
  'このクリーチャーが召喚によって出た時、相手は自身のクリーチャーまたは自身の手札から合計４つ選び、シールド化する。': on({ when: 'onSummon', condition: summoned, effects: [mv({ owner: 'opponent', zone: 'battle', extraZones: ['hand'], count: 4, chooser: 'owner' }, 'shield')] }),
  'このクリーチャーが召喚によって出た時、このクリーチャーは自分のシールドを好きな数ブレイクしてもよい。その後、自分の手札を５枚までシールド化する。': on({ when: 'onSummon', condition: summoned, effects: [{ type: 'breakShields', count: 99, upTo: true, self: true }, mv(mine('hand', 5, undefined, { upTo: true }), 'shield')] }),
  'このクリーチャーがバトルゾーンに出た時または攻撃する時、相手とガチンコ・ジャッジする。自分が勝ったら、相手はこのターン、呪文を唱えられない。（ガチンコ・ジャッジ：各プレイヤーは自身の山札の上から１枚目を見せ、それを一番下に置く。そのカードのコストが相手以上であれば、自分の勝ちとする）': on(...(['onSummon', 'onAttack'] as const).map((w) => ({ when: w, effects: [{ type: 'gachinko' as const, then: [{ type: 'turnStatic' as const, static: { type: 'cannotCast' as const, who: 'opponent' as const, filter: { cardType: 'spell' as const } } }] }] }))),
  'バトルゾーンにある自分のGRクリーチャー１体につき、バトルゾーンにある相手のカードを１枚選び、持ち主の手札に戻す。': enter({ type: 'repeat', per: { who: 'self', zone: 'battle', filter: { ...creature, typeLabelIncludes: 'GR' } }, unit: 1, effects: [mv({ owner: 'opponent', zone: 'battle', count: 1, allCards: true }, 'hand')] }),
  '自分の山札の上から４枚を表向きにし、その中からクリーチャーを１体、相手に選ばせる。そのクリーチャーを出し、残りを好きな順序で山札の下に置く。このターンの終わりに、そのクリーチャーを山札の下に置く。': enter({ type: 'lookAtTop', count: 4, pickCount: 1, mustPick: true, chooser: 'opponent', pickFilter: creature, pickTo: 'battle', pickEndOfTurn: 'deckBottom', restTo: 'deckBottom' }),
  'このクリーチャーが出た時、自分の他のGRクリーチャーを１体破壊する。': enter({ type: 'destroy', target: own(1, { ...others, typeLabelIncludes: 'GR' }) }),
  '自分のターンの終わりに、相手のクリーチャーが１体もなければ、このクリーチャーを自分の墓地から出す。': on({ when: 'onTurnEnd', who: 'self', fromGrave: true, condition: { type: 'compare', left: { who: 'opponent', zone: 'battle', filter: creature }, op: '<=', right: 0 }, effects: [mv(selfInGrave, 'battle')] }),
  '自分の墓地にカードが10枚以上あれば、このクリーチャーは破壊されない。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'stay', condition: count({ zone: 'graveyard' }, '>=', 10) }] },
  'バトルゾーンに相手の「ブロッカー」を持つクリーチャーがあれば、このクリーチャーを召喚するコストは最大３少なくなる。ただしコストは１より少なくならない。': { condCost: { amount: 3, condition: { type: 'compare', left: { who: 'opponent', zone: 'battle', filter: { ...creature, hasKeyword: 'blocker' } }, op: '>=', right: 1 } } },
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある相手のクリーチャーを１体選ぶ。バトルゾーンに自分の《策士のイザナイ ゾロスター》があれば、その選んだクリーチャーを破壊する。《策士のイザナイ ゾロスター》がなければ、そのターン、そのクリーチャーのパワーは-6000される。（パワー０以下のクリーチャーは破壊される）': enter({ type: 'choose', target: foe(1, creature) }, when(count({ zone: 'battle', filter: { nameIncludes: '策士のイザナイ ゾロスター' } }, '>=', 1), [{ type: 'destroy', target: that('battle') }], [{ type: 'powerMod', target: that('battle'), amount: -6000 }])),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある自分の、エグザイルではないクリーチャーを２体選び、マナゾーンに置く。その後、相手はバトルゾーンにある自身の、エグザイルではないクリーチャーを２体選び、マナゾーンに置く。': cast(mv({ ...foe(2, { ...creature, not: { typeLabelIncludes: 'エグザイル' } }), chooser: 'owner' }, 'mana')),
  'このクリーチャーまたは自分の他のゴッド・ノヴァ OMGをバトルゾーンに出した時、カードを１枚引いてもよい。': on({ when: 'onSummon', optional: true, effects: [draw()] }, { when: 'onOtherSummon', who: 'self', filter: { ...creature, race: 'ゴッド・ノヴァ' }, optional: true, effects: [draw()] }),
  'ターンの終わりに、バトルゾーンにある自分のゴッドをすべてアンタップする。': on({ when: 'onTurnEnd', who: 'any', effects: [{ type: 'untap', target: own('all', { ...creature, race: 'ゴッド' }) }] }),
  'リンクしている自分のゴッド１体につき、このクリーチャーの召喚コストを２少なくする。ただし、コストは２より少なくならない。': { selfCost: { amount: 2, per: { who: 'self', zone: 'battle', filter: { ...creature, godLinked: true } }, unit: 1, min: 2 } },
  'このクリーチャーを召喚してバトルゾーンに出した時、カードを３枚まで自分の手札または墓地から選び、新しいシールドとして裏向きにし、自身のシールドゾーンに加えてもよい。': on({ when: 'onSummon', condition: summoned, effects: [mv(mine('hand', 3, undefined, { upTo: true, extraZones: ['graveyard'] }), 'shield')] }),
  '自分のクリーチャーはすべて、種族にサバイバーを追加する。': statics({ type: 'addRace', race: 'サバイバー' }),
  '攻撃中、自分の墓地にある火のカード１枚につき、このクリーチャーのパワーを+2000する。': statics({ type: 'powerMod', amount: 2000, attackingOnly: true, appliesTo: self, perCount: { who: 'self', zone: 'graveyard', filter: { civilization: 'fire' } } }),
  'このクリーチャーが出た時、自分の山札を見る。その中からクロスギアを１枚、相手に見せてもよい。その後、自分の山札をシャッフルし、そのクロスギアを山札の上に置く。': enter({ type: 'choose', target: mine('deck', 1, { typeLabelIncludes: 'クロスギア' }, { upTo: true }), reveal: true }, { type: 'shuffleDeck' }, { type: 'chosenOnTop' }),
  'このクリーチャーが出た時、自分の山札の上から２枚を墓地に置く。その後、自分の墓地にある闇と火のカードの枚数以下のコストを持つ相手のクリーチャーを１体破壊する。': enter(top('graveyard', 2), { type: 'destroy', target: foe(1, { ...creature, maxCostCount: { who: 'self', zone: 'graveyard', filter: { anyOf: [{ civilization: 'darkness' }, { civilization: 'fire' }] } } }) }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から５枚を墓地に置いてもよい。その後、好きな数のエグザイル・クリーチャーを、自分の墓地から手札に戻す。': cast(mv(mine('graveyard', 99, { ...creature, typeLabelIncludes: 'エグザイル' }, { upTo: true }), 'hand')),
  'この鼓動は、封印を４つ付けてバトルゾーンに出す。': enter({ type: 'sealSelf', count: 4 }),
  '自分のターンの終わりに、自分のシールドゾーンにある表向きのカードを１枚、裏向きにしてもよい。そうしたら、このクリーチャーをアンタップする。': on({ when: 'onTurnEnd', who: 'self', effects: [{ type: 'flipShieldFace', target: mine('shield', 1, { faceUp: true }, { upTo: true }) }, { type: 'ifChosen', then: [{ type: 'selfAction', action: 'untap' }] }] }),
  '自分が「G・ストライク」を使った時、自分の山札の上から１枚目をマナゾーンに置いてもよい。': on({ when: 'onGStrike', optional: true, effects: [top('mana')] }),
  'このクリーチャーをバトルゾーンに出した時、相手は自分自身の山札の上から進化クリーチャーでないクリーチャーが出るまでカードを表向きにする。相手は出たクリーチャーをバトルゾーンに出し、その後、表向きにしたそれ以外のカードをすべて、好きな順序で山札の一番下に戻す。': enter({ type: 'revealUntil', who: 'opponent', filter: { ...creature, nonEvolution: true }, count: 1, to: 'battle', restTo: 'deckBottom' }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から３枚を見る。その中から、進化ではないクリーチャーを１体選び、このクリーチャーの下に置く。その後、残りを好きな順序で自分の山札の一番下に置く。': enter({ type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickFilter: { ...creature, nonEvolution: true }, pickTo: 'under', restTo: 'deckBottom' }),
  '相手のクリーチャーが攻撃してブロックされなかった時、その攻撃の後、このクリーチャーをアンタップする。': on({ when: 'onFoeUnblocked', effects: [{ type: 'afterAttack', effects: [{ type: 'selfAction', action: 'untap' }] }] }),
  '自分のターンの終わりに、このクリーチャーを自分の手札に戻す。その後、自分の手札を相手に見せずに１枚選ばせ、それを捨てる。': on({ when: 'onTurnEnd', who: 'self', effects: [{ type: 'selfAction', action: 'toHand' }, { type: 'discardRandom', count: 1, self: true }] }),
  'バトルゾーンにあるクリーチャーを相手が選ぶ時、自分のコスト７以上のクリーチャーを選ぶことはできない。(ただし、そのクリーチャーを攻撃またはブロックしてもよい)': statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: { owner: 'self', filter: { ...creature, minCost: 7 } } }),
  'バトルゾーンにある相手のクリーチャーを１体選ぶ。相手はそのクリーチャーを破壊してもよい。相手が破壊しなかった場合、自分はクリーチャーを１体、自分の手札または墓地からバトルゾーンに出してもよい。': cast({ type: 'choose', target: foe(1, creature) }, { type: 'opponentMay', effects: [{ type: 'destroy', target: that('battle') }], otherwise: [mv(mine('graveyard', 1, creature, { upTo: true, extraZones: ['hand'] }), 'battle')] }),
  'バトルゾーンにある相手のサイキック・クリーチャー１体につき、バトルゾーンにある自分のクリーチャーすべてのパワーは+5000され、シールドをさらに１枚ブレイクする。': statics(
    { type: 'powerMod', amount: 5000, appliesTo: { owner: 'self', filter: creature }, perCount: { who: 'opponent', zone: 'battle', filter: { ...creature, typeLabelIncludes: 'サイキック' } } },
    { type: 'breakerBonus', amount: 1, unit: 1, appliesTo: { owner: 'self', filter: creature }, perCount: { who: 'opponent', zone: 'battle', filter: { ...creature, typeLabelIncludes: 'サイキック' } } }),
  '相手は自身の手札を１枚選んで捨てる。こうして捨てたカードが呪文であれば、自分はこの呪文を唱えた後で、墓地に置くかわりに手札に加える。': cast(mv(foeHand(1, { chooser: 'owner' }), 'graveyard'), when({ type: 'chosenMatches', filter: { cardType: 'spell' } }, [{ type: 'returnThisSpell' }])),
  'このクリーチャーが召喚によって出た時、数字を１つ言う。次の自分のターンのはじめまで、相手はその数字と同じコストを持つ呪文を唱えられず、同じコストを持つ相手のクリーチャーは攻撃もブロックもできない。': on({ when: 'onSummon', condition: summoned, effects: lockNumber }),
  'このクリーチャーがバトルゾーンに出た時、数字を１つ言う。次の自分のターンのはじめまで、その数字と同じコストを持つ相手のクリーチャーはすべて、攻撃もブロックもできない。': enter(...attackBlockByNumber),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を墓地に置く。その後、闇のクリーチャー１体または闇のオーラを１枚、自分の墓地から手札に戻す。': enter(top('graveyard'), mv(mine('graveyard', 1, { civilization: 'darkness', anyOf: [{ cardType: 'creature' }, { typeLabelIncludes: 'オーラ' }] }), 'hand')),
  'カードを１枚引き、その後、自分の手札を１枚捨てる。捨てたカードがジョーカーズなら、カードを１枚引く。': cast(draw(), mv(mine('hand', 1), 'graveyard'), when({ type: 'chosenMatches', filter: jokers }, [draw()])),
  '鬼タイム ：自分と相手のシールドの数が合計６つ以下なら、このクリーチャーの「攻撃できない」能力を無視する。': statics({ type: 'ignoreAttackLocks', strip: ['cannotAttack'], appliesTo: self, condition: { type: 'compare', left: { who: 'any', zone: 'shield' }, op: '<=', right: 6 } }),
  'このクリーチャーが攻撃する時、ビートジョッキーを好きな数、自分の墓地から山札の上に好きな順序で置いてもよい。こうして３体以上置いたら、カードを１枚引く。': on({ when: 'onAttack', effects: [mv(mine('graveyard', 99, { race: 'ビートジョッキー' }, { upTo: true }), 'deckTop'), { type: 'ifChosen', min: 3, then: [draw()] }] }),
  'このクリーチャーの召喚コストを90少なくする。': { condCost: { amount: 90, condition: always } },
  'ループ覚醒-自分のターンのはじめに、このクリーチャーを《時空のセブ・ランサー》のほうに裏返してもよい。(ゲーム開始時、サイキック・クリーチャーは山札には含めず、自身の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す)': on({ when: 'onTurnStart', who: 'self', optional: true, effects: [{ type: 'flipSelf', to: 'back' }] }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から７枚を見る。その中からコスト７以下の進化ではないドラゴン/ハンターを１体、バトルゾーンに出してもよい。その後、山札をシャッフルする。そのクリーチャーは「スピードアタッカー」を得る。そのターンの終わりに、そのクリーチャーを破壊する。': enter({ type: 'lookAtTop', count: 7, pickCount: 1, pickFilter: { ...creature, nonEvolution: true, maxCost: 7, anyOf: [{ race: 'ドラゴン' }, { race: 'ハンター' }] }, pickTo: 'battle', pickGrant: { keywords: { speedAttacker: true } }, pickEndOfTurn: 'destroy', restTo: 'shuffle' }),
  '相手の手札を見る。その中から１枚選び、表向きにシールド化してもよい。': cast({ type: 'lookAtHand' }, { type: 'move', target: foeHand(1, { upTo: true }), to: 'shield', faceUp: true }),
  'バトルゾーンにある相手のクリーチャーを好きな数選ぶ。このターン、そのクリーチャーは攻撃またはブロックできない。': cast({ type: 'grantKeyword', target: { ...foe(99, creature), upTo: true }, keywords: attackLock }),
  'このクリーチャーが攻撃する時、コストの合計が６以下になるよう、タマシードを４枚まで、自分の墓地から選んで出す。': on({ when: 'onAttack', effects: [mv(mine('graveyard', 4, { cardType: 'tamaseed' }, { upTo: true, maxTotalCost: 6 }), 'battle')] }),
  "相手は、次のうちいずれか１つを選ぶ。\n▶相手は自身のマナゾーンにあるカードをすべてタップする。次の相手のターンのはじめに、それらはアンタップしない。\n▶相手は自身のクリーチャーをすべて破壊する。": cast({ type: 'chooseOne', chooser: 'opponent', options: [
    { label: 'マナゾーンのカードをすべてタップし、次の相手のターンのはじめにアンタップしない', effects: [{ type: 'tap', target: { owner: 'opponent', zone: 'mana', count: 'all' } }, { type: 'skipNextUntap', target: { owner: 'opponent', zone: 'mana', count: 'all' } }] },
    { label: '自身のクリーチャーをすべて破壊する', effects: [{ type: 'destroy', target: foe('all', creature) }] }] }),
  'このクリーチャーが攻撃する時、このクリーチャーから進化できるコスト６以下のクリーチャーを１体、自分のマナゾーンからこのクリーチャーの上に置いてもよい。': on({ when: 'onAttack', effects: [{ type: 'move', target: mine('mana', 1, { ...creature, evolvesOntoSource: true, maxCost: 6 }, { upTo: true }), to: 'battle', ontoSource: true }] }),
  'このクリーチャーがバトルに負けた時、バトルの後、相手クリーチャーを持ち主の手札に戻す。': on({ when: 'onBattleLose', effects: [mv(EVENT, 'hand')] }),
  '相手の呪文またはカードの効果によって、相手がこのクリーチャーを選んだ時、相手は自身の手札を１枚選んで捨てる。': on({ when: 'onTargeted', effects: [mv(foeHand(1, { chooser: 'owner' }), 'graveyard')] }),
  '自分のクリーチャーが離れる時、かわりに自分のタマシードを２枚、好きな順序で山札の下に置いてもよい。': { replacements: [{ event: 'leaveBattle', subject: 'anyOwn', filter: creature, instead: 'payCards', pay: { from: 'battle', count: 2, filter: { cardType: 'tamaseed' }, to: 'deckBottom' }, optional: true }] },
  '自分のクリーチャーが破壊される時、かわりに自分の他のシノビを１つ破壊してもよい。': { replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: creature, instead: 'destroyOther', byFilter: { race: 'シノビ' }, optional: true }] },
  'このクリーチャーが出た時、闇ではないクリーチャーをすべて破壊する。その後、各プレイヤーは自身の手札を表向きにし、その中から闇ではないカードをすべて捨てる。': enter({ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, not: { civilization: 'darkness' } } } }, mv({ owner: 'any', zone: 'hand', count: 'all', filter: { not: { civilization: 'darkness' } } }, 'graveyard')),
  '自分のデーモン・コマンドが出た時、このクリーチャーが自分の墓地にあれば、このクリーチャーを自分の墓地から手札に戻してもよい。': on({ when: 'onOtherSummon', who: 'self', filter: { ...creature, race: 'デーモン・コマンド' }, fromGrave: true, optional: true, effects: [mv(selfInGrave, 'hand')] }),
  '相手のクリーチャーが攻撃する時、このクリーチャーを破壊する。その後、相手の攻撃クリーチャーを破壊する。': on({ when: 'onOtherAttack', who: 'opponent', effects: [{ type: 'selfAction', action: 'destroy' }, { type: 'destroy', target: EVENT }] }),
  'いずれかの墓地にカードが置かれた時、そのターン、バトルゾーンにある自分の、コスト２以下のクリーチャーはすべて「スレイヤー」を得る。(「スレイヤー」を得たクリーチャーがバトルする時、バトルの後、相手クリーチャーを破壊する)': on({ when: 'onGravePut', who: 'any', effects: [{ type: 'grantKeyword', target: own('all', { ...creature, maxCost: 2 }), keywords: { slayer: true } }] }),
  'このクリーチャーまたは自分の他のクリーチャーがバトルゾーンに出た時、それがこのターン、バトルゾーンに出た自分の１体目のクリーチャーなら、カードを１枚引いてもよい。': on({ when: 'onSummon', condition: { type: 'not', condition: { type: 'enteredThisTurn', who: 'self', min: 2 } }, optional: true, effects: [draw()] }, { when: 'onOtherSummon', who: 'self', condition: { type: 'not', condition: { type: 'enteredThisTurn', who: 'self', min: 2 } }, optional: true, effects: [draw()] }),
  '相手のクリーチャーが攻撃してブロックされなかった時、攻撃の後、そのクリーチャーを破壊する。': on({ when: 'onFoeUnblocked', effects: [{ type: 'afterAttack', effects: [{ type: 'destroy', target: EVENT }] }] }),
  '自分の手札から呪文を唱えた時、その呪文をもう一度、コストを支払わずに墓地から唱えてもよい。': on({ when: 'onSpellCast', who: 'self', castFrom: 'hand', optional: true, effects: [{ type: 'playFree', as: 'spell', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, ref: 'event' } }] }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札または超GRの上から１枚目を見る。それをその一番下に置いてもよい。': enter(one(['山札の上から1枚目を見る', [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'deckBottom', restTo: 'top' }]], ['超GRの上から1枚目を見る', [{ type: 'grTopToBottom' }]])),
};
