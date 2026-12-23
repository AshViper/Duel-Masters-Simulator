// 手動が残っていた公式カードの文（ex10・ex09・ex07・ex06）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, Quantity, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const optional = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const ifChosen = (...then: EffectDef[]): EffectDef => ({ type: 'ifChosen', then });
const creature: CardFilter = { cardType: 'creature' };
const own = (zone: TargetSpec['zone'], count: TargetSpec['count'], filter: CardFilter = {}): TargetSpec => ({ owner: 'self', zone, count, filter });
const foe = (count: TargetSpec['count'], filter: CardFilter = creature): TargetSpec => ({ owner: 'opponent', zone: 'battle', count, filter });
const event: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'event' };
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' };
const amount = (left: Quantity, op: '<=' | '>=' | '==', right: number): Condition => ({ type: 'compare', left, op, right });
const jokers: CardFilter = { race: 'ジョーカーズ' };
const jokersOut: Quantity = { who: 'self', zone: 'battle', extraZones: ['mana'], filter: jokers };
const castSelf: EffectDef = { type: 'playFree', target: own('hand', 1, { selfOnly: true }), as: 'spell' };
const skip: EffectDef = { type: 'skipRestOfTurn' };
const darkMana = amount({ who: 'self', zone: 'mana', filter: { civilization: 'darkness' } }, '>=', 5);
const shibakage: LineDef = on({ when: 'onTurnStart', who: 'self', fromGrave: true, optional: true, condition: darkMana, effects: [{ type: 'deckTopTo', count: 5, to: 'graveyard' }, { type: 'putSelfIntoBattle' }] });
const foeSpellsOut: EffectDef = { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all', filter: { cardType: 'spell' } }, to: 'graveyard' };
const gaimusou: LineDef = on({
  when: 'onSummon',
  condition: amount({ who: 'self', zone: 'mana', filter: { civilization: 'fire' } }, '>=', 7),
  effects: [{ type: 'move', target: { ...own('hand', 1, { ...creature, civilization: 'fire', nonEvolution: true, not: { nameIncludes: 'ガイムソウ' } }), upTo: true }, to: 'battle', grant: { keywords: { speedAttacker: true } }, endOfTurn: 'hand' }],
});
/** コストが大きすぎるクリーチャーは、出るかわりにマナゾーンへ */
const tooBigToMana = statics({ type: 'enterInstead', who: 'opponent', filter: { ...creature, costAboveOwnerMana: true }, to: 'mana' });
const madougu: CardFilter = { race: '魔導具' };

/** このターンに出した自分のドラゴンが2体以上（いま出たものが最初ではない） */
export const secondDragon = amount({ who: 'self', zone: 'battle', thisTurnLog: 'entered', filter: { ...creature, race: 'ドラゴン' } }, '>=', 2);

export const REST_EX10: LineDefs = {
  // ---- ex10 ----
  'このクリーチャーがバトルゾーンに出た時、クリーチャーを１体選び、持ち主のマナゾーンに置く。その後、そのプレイヤーは自身の山札をシャッフルし、上から１枚目を表向きにする。それがクリーチャーなら、そのプレイヤーはそれをバトルゾーンに出してもよい。': enter({ type: 'manaThenReveal' }),
  'このターン、次に召喚する自分の闇または火のクリーチャーの召喚コストを最大４少なくしてもよい。ただし、コストは０以下にならない。': cast({ type: 'nextSummonDiscount', amount: 4, min: 1, filter: { ...creature, civilizations: ['darkness', 'fire'] } }),
  'このクリーチャーがバトルゾーンに出た時、相手は自身の手札を見せ、その中の呪文をすべて捨てる。': enter(foeSpellsOut),
  '自分の山札の上から４枚を表向きにし、その中から火のクリーチャーを１体選ぶ。そのクリーチャー以下のパワーを持つ相手のクリーチャーを１体破壊する。': cast(
    { type: 'lookAtTop', count: 4, pickCount: 1, mustPick: true, pickFilter: { ...creature, civilization: 'fire' }, pickTo: 'none', restTo: 'top' },
    ifChosen({ type: 'destroy', target: { ...foe(1), maxPowerOfChosen: true } }),
  ),
  'このクリーチャーがバトルゾーンに出た時、相手のクリーチャーを１体選び、持ち主のマナゾーンに置く。そのクリーチャーのコストと同じ枚数のカードを、自分の山札の上から墓地に置く。': enter({ type: 'move', target: foe(1), to: 'mana' }, ifChosen({ type: 'deckTopTo', count: 0, chosenCost: true, to: 'graveyard' })),
  'マナ武装５：自分のターンのはじめに、このクリーチャーが自分の墓地にあり、自分のマナゾーンに闇のカードが５枚以上あれば、自分の山札の上から５枚を墓地に置いてもよい。そうしたら、このクリーチャーをバトルゾーンに出す。': shibakage,
  '自分のターンのはじめに、このクリーチャーが自分の墓地にあり、自分のマナゾーンに闇のカードが5枚以上あれば、自分の山札の上から5枚を墓地に置いてもよい。そうしたら、このクリーチャーをバトルゾーンに出す。': shibakage,
  '自分のターンのはじめに、このクリーチャーが自分の墓地にあれば、自分のシールドを１つ墓地に置いてもよい。そうしたら、このクリーチャーをバトルゾーンに出す。': on({ when: 'onTurnStart', who: 'self', fromGrave: true, effects: [{ type: 'move', target: { ...own('shield', 1), upTo: true }, to: 'graveyard' }, ifChosen({ type: 'putSelfIntoBattle' })] }),
  'このターン、自分と相手のシールドの数が合計６つ以下であるかのように、自分の「鬼タイム」能力を使う。': cast({ type: 'turnStatic', static: { type: 'oniTimeNow' } }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を見る。そのうちの１枚を墓地に、１枚をマナゾーンに置き、残りの１枚を手札に加える。': enter({ type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickTo: 'graveyard', more: [{ pickCount: 1, mustPick: true, pickTo: 'mana' }], restTo: 'hand' }),
  '自分のマナゾーンにカードを置いた時、自分の山札の上から１枚目を墓地に置いてもよい。': on({ when: 'onManaPut', who: 'self', optional: true, effects: [{ type: 'deckTopTo', count: 1, to: 'graveyard' }] }),
  '相手のクリーチャーが攻撃してブロックされなかった時、このクリーチャーを破壊する。その後、攻撃しているクリーチャーを破壊する。': on({ when: 'onFoeUnblockedAtMe', effects: [{ type: 'selfAction', action: 'destroy' }, { type: 'destroy', target: event }] }),

  // ---- ex09 ----
  '相手のターン中、相手がマナゾーンにカードを置いた時またはカードを使った時、相手はターンの残りをとばす。': on({ when: 'onManaPut', who: 'opponent', duringTurn: 'opponent', effects: [skip] }, { when: 'onPlay', who: 'opponent', duringTurn: 'opponent', effects: [skip] }),
  '相手のクリーチャーが攻撃する時、その攻撃の後、相手はターンの残りをとばす。': on({ when: 'onOtherAttack', who: 'opponent', effects: [{ type: 'afterAttack', effects: [skip] }] }),
  // [OL] の本文は「このクリーチャーが出た時、本文」として引かれる
  'このクリーチャーが出た時、数字を1つ言う。次の自分のターンのはじめまで、相手はその数字と同じコストを持つ呪文を唱えられない。': enter({ type: 'lockSpellCost' }),
  'このクリーチャーが出た時、自分の山札の上から2枚を見る。そのうちの1枚を、山札の一番下に置く。': enter({ type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'deckBottom', restTo: 'top' }),
  '各ターン、このクリーチャーがはじめてまたは２度目にタップした時、アンタップする。': on({ when: 'onTap', condition: { type: 'selfFirstTap', max: 2 }, effects: [{ type: 'selfAction', action: 'untap' }] }),
  'コストを支払うかわりに、自分のクリーチャー１体とシールド１つ、そして手札１枚を山札の一番下に置いて、このクリーチャーを召喚してもよい。': { altPlays: [{
    name: 'クリーチャー・シールド・手札を1つずつ山札の下に置いて召喚', cost: 0,
    condition: { type: 'and', conditions: [amount({ who: 'self', zone: 'battle', filter: creature }, '>=', 1), amount({ who: 'self', zone: 'shield' }, '>=', 1), amount({ who: 'self', zone: 'hand' }, '>=', 2)] },
    payFirst: [{ type: 'move', target: own('battle', 1, creature), to: 'deckBottom' }, { type: 'move', target: own('shield', 1), to: 'deckBottom' }, { type: 'move', target: own('hand', 1, { excludeSelf: true }), to: 'deckBottom' }],
  }] },
  'カードを３枚引く。その後、自分の手札の枚数以下のコストを持つ水のカードを１枚、自分の手札から選んでもよい。そうしたら、そのカードをコストを支払わずに使う。': cast({ type: 'draw', count: 3 }, { type: 'playFromHandFree', filter: { civilization: 'water' }, maxCostHandSize: true }),
  '相手は、自身のマナゾーンにあるカードの枚数よりコストが大きいクリーチャーをバトルゾーンに出す時、かわりにそのクリーチャーをマナゾーンに置く。': tooBigToMana,
  '相手の呪文の効果またはクリーチャーの能力によって、このクリーチャーが自分の手札から捨てられる時、墓地に置くかわりにバトルゾーンに出し、カードを２枚引いてもよい。': { keywords: { discardToBattle: 'may', discardToBattleCause: 'opponentEffect', discardToBattleThen: [{ type: 'draw', count: 2 }] } },
  '自分のターンの終わりに、そのターン、このクリーチャーがシールドをブレイクしていれば、このクリーチャーを手札に戻す。': on({ when: 'onTurnEnd', who: 'self', condition: { type: 'brokeShieldThisTurn' }, effects: [{ type: 'selfAction', action: 'toHand' }] }),

  // ---- ex07 ----
  '自分のジョーカーズは、バトルゾーンに出たターンの間、相手プレイヤーを攻撃できる。': statics({ type: 'grantKeyword', keywords: { attackPlayersOnEnterTurn: true }, appliesTo: { owner: 'self', filter: { ...creature, ...jokers } } }),
  'このクリーチャーがバトルゾーンに出た時または自分が呪文を唱えた時、自分の山札の上から１枚目を、表向きにして自分のシールド１つの上に置いてもよい。': on(...(['onSummon', 'onSpellCast'] as const).map((when): TriggeredAbility => ({ when, ...(when === 'onSpellCast' ? { who: 'self' } : {}), optional: true, effects: [{ type: 'deckTopTo', count: 1, to: 'shieldTop', faceUp: true }] }))),
  '無色クリーチャーすべての召喚コストを２多くし、無色呪文すべてを唱えるコストを２多くする。': statics({ type: 'costMod', amount: 2, appliesTo: { owner: 'any', filter: { civilization: 'zero', anyOf: [creature, { cardType: 'spell' }] } } }),
  'このクリーチャーがバトルに勝った時、アンタップし、そのターン、このクリーチャーのパワーを２倍する。その後、相手のシールドを１つブレイクしてもよい。': on({ when: 'onBattleWin', effects: [{ type: 'selfAction', action: 'untap' }, { type: 'powerMod', target: 'self', amount: 0, double: true }, optional({ type: 'breakShields', count: 1 })] }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札を見る。その中からコスト６以下の、クリーチャーではないカードを１枚選び、相手に見せてから自分の手札に加えてもよい。自分の山札をシャッフルし、その後、そのカードを手札からコストを支払わずに使う。': enter(
    { type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { not: creature, maxCost: 6 }, pickTo: 'hand', restTo: 'shuffle' },
    ifChosen({ type: 'playFree', target: { owner: 'self', zone: 'hand', count: 'all', ref: 'chosen' } }),
  ),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を表向きにする。この３枚のコストの合計が６以下なら、その中のクリーチャーをすべてタップしてバトルゾーンに出す。その後、残りを好きな順序で山札の一番下に置く。': enter({ type: 'lookAtTop', count: 3, pickCount: 3, pickAll: true, mustPick: true, onlyIfTotalCost: 6, pickFilter: creature, pickTo: 'battle', pickTapped: true, restTo: 'deckBottom' }),
  '相手は自身の手札を見せ、その中の呪文をすべて捨てる。': cast(foeSpellsOut),
  '自分がクリーチャーに攻撃された時、このクリーチャーをタップしてその攻撃を中止してもよい。': on({ when: 'onOtherAttackPlayer', who: 'opponent', condition: { type: 'selfMatches', filter: { untapped: true } }, optional: true, effects: [{ type: 'selfAction', action: 'tap' }, { type: 'cancelAttack' }] }),
  'このクリーチャーが破壊される時、墓地に置くかわりに、表向きのまま、自分のシールド１つの上に置く。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'toShield', faceUp: true, ontoShield: true }] },
  'このクリーチャーがどこからでも自分の墓地に置かれた時、自分の墓地にあるカードをすべてシャッフルし、山札の一番下に置く。': on({ when: 'onSelfMoved', movedTo: 'graveyard', effects: [{ type: 'move', target: own('graveyard', 'all'), to: 'deckBottom', shuffled: true }] }),
  'これを付けたクリーチャーは「ブロッカー」を得、攻撃できない。': statics({ type: 'grantKeyword', keywords: { blocker: true, cannotAttack: true }, appliesTo: { owner: 'self', equipped: true } }),
  'このクリーチャーがバトルゾーンに出た時、そのターン、自分のジョーカーズ１体に「Jチェンジ８」を与える。': enter(
    { type: 'choose', target: own('battle', 1, { ...creature, ...jokers }) },
    ifChosen({ type: 'turnStatic', static: { type: 'onOpponentAttack', ownOnly: true, chosenOnly: true, effects: [
      { type: 'choose', target: { ...own('mana', 1, { ...creature, ...jokers, maxCost: 8 }), upTo: true } },
      ifChosen({ type: 'move', target: event, to: 'mana', keepChosen: true }, { type: 'move', target: { ...chosen, zone: 'mana', anyZone: true }, to: 'battle' }),
    ] } }),
  ),
  '相手のクリーチャーが攻撃する時、自分のシールドゾーンにある表向きのカードを３枚裏向きにしてもよい。そうしたら、この呪文をコストを支払わずに唱える。': { handTriggers: [{ when: 'opponentAttack', condition: amount({ who: 'self', zone: 'shield', filter: { faceUp: true } }, '>=', 3), effects: [optional({ type: 'flipShieldFace', target: own('shield', 3, { faceUp: true }) }, castSelf)] }] },
  '自分の山札の上から１枚目を表向きにして、自分のシールドいずれか１つの上に置く。': cast({ type: 'deckTopTo', count: 1, to: 'shieldTop', faceUp: true }),
  '各プレイヤーは自身の墓地と手札を山札に加えてシャッフルする。その後、それぞれカードを５枚引く。': cast(
    { type: 'move', target: { owner: 'any', zone: 'hand', extraZones: ['graveyard'], count: 'all', filter: { excludeSelf: true } }, to: 'deckBottom', silent: true },
    { type: 'shuffleDeck', both: true },
    { type: 'draw', count: 5, who: 'both' },
  ),
  'コスト６以下のオーラを１枚、自分の手札からコストを支払わずに使ってもよい。': cast({ type: 'playFromHandFree', filter: { typeLabelIncludes: 'オーラ', maxCost: 6 } }),
  '次の自分のターンのはじめまで、相手のクリーチャーは攻撃もブロックもできず、自分の水のGRクリーチャーが攻撃する時、自分はカードを１枚引いてもよい。': cast(
    { type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotAttack: true, cannotBlock: true }, appliesTo: { owner: 'opponent' } }, untilNextTurn: true },
    { type: 'turnStatic', static: { type: 'onOpponentAttack', ownOnly: true, filter: { civilization: 'water', typeLabelIncludes: 'GR' }, effects: [optional({ type: 'draw', count: 1 })] }, untilNextTurn: true },
  ),
  'マスター必殺トルネード：相手のターンの終わりに、自分のコスト４以上のジョーカーズ・クリーチャーを１体、手札に戻してもよい。そうしたら、この呪文をコストを支払わずに唱える。': { handTriggers: [{ when: 'opponentTurnEnd', cutIn: 'マスター必殺トルネード', effects: [{ type: 'move', target: { ...own('battle', 1, { ...creature, ...jokers, minCost: 4 }), upTo: true }, to: 'hand' }, ifChosen(castSelf)] }] },
  '無月の門・終：この呪文を、コストを支払うかわりに、自分の魔導具をバトルゾーンと墓地から２つずつ選び、好きな順序で自分の山札の一番下に置いて、唱えてもよい。': { altPlays: [{
    name: '無月の門・終', cost: 0,
    condition: { type: 'and', conditions: [amount({ who: 'self', zone: 'battle', filter: madougu }, '>=', 2), amount({ who: 'self', zone: 'graveyard', filter: madougu }, '>=', 2)] },
    payFirst: [{ type: 'move', target: { ...own('battle', 2, madougu), element: true }, to: 'deckBottom' }, { type: 'move', target: own('graveyard', 2, madougu), to: 'deckBottom' }],
  }] },
  '自分の山札、手札、墓地のいずれか、あるいはすべてを見る。その中から自分のドルスザク・クリーチャーを１体と魔導具を４枚まで選んでもよい。そうしたら、そのドルスザクをそれら魔導具の上に重ねてバトルゾーンに出す。こうして山札を見たら、シャッフルする。': cast(
    { type: 'choose', target: { ...own('deck', 1, { ...creature, race: 'ドルスザク' }), extraZones: ['hand', 'graveyard'], upTo: true } },
    ifChosen({ type: 'enterOnCards', max: 4, filter: madougu, zones: ['deck', 'hand', 'graveyard'] }),
    { type: 'shuffleDeck' },
  ),
  'このターン、自分の墓地にあるオーラ１枚につき、相手のクリーチャーすべてのパワーを－1000する。': cast({ type: 'powerMod', target: foe('all'), amount: -1000, perCount: { who: 'self', zone: 'graveyard', filter: { typeLabelIncludes: 'オーラ' } } }),
  'バトルゾーンまたはマナゾーンに、自分のジョーカーズが合計５枚以上あれば、この呪文を唱えるコストは５少なくなる。': { condCost: { amount: 5, condition: amount(jokersOut, '>=', 5) } },
  '超天フィーバー：バトルゾーンまたはマナゾーンに、自分のジョーカーズが合計10枚以上あれば、このターン、自分のクリーチャー１体に「ワールド・ブレイカー」を与える。': cast({ type: 'conditional', condition: amount(jokersOut, '>=', 10), then: [{ type: 'grantKeyword', target: own('battle', 1, creature), keywords: { breaker: 99 } }] }),
  '５.S.D.：相手は自身の山札の上から４枚目を横向きにする。': cast({ type: 'grSideways', deck: true }),
  '相手のクリーチャーを１体選び、持ち主のマナゾーンに置く。その後、そのクリーチャーのコスト以下の自然のクリーチャーを１体、自分のマナゾーンからバトルゾーンに出してもよい。': cast({ type: 'move', target: foe(1), to: 'mana' }, ifChosen({ type: 'move', target: { ...own('mana', 1, { ...creature, civilization: 'nature' }), maxCostOfChosen: true, upTo: true }, to: 'battle' })),

  // ---- ex06 ----
  '自分の山札の上から３枚を、表向きにする。その中から光のカードと闇のカードをすべて自分の手札に加え、それ以外のカードを墓地に置く。': cast({ type: 'lookAtTop', count: 3, pickCount: 3, pickAll: true, mustPick: true, pickFilter: { civilizations: ['light', 'darkness'] }, pickTo: 'hand', restTo: 'graveyard' }),
  '相手のドラゴンではないクリーチャーは、バトルゾーンに出たターン、攻撃できない。': statics({ type: 'grantKeyword', keywords: { noAttackOnEnterTurn: true }, appliesTo: { owner: 'opponent', filter: { ...creature, not: { race: 'ドラゴン' } } } }),
  '龍解：自分のターン中に自分のドラゴンがバトルゾーンに出た時、それがそのターンに出す最初のドラゴンでなければ、このドラグハートをクリーチャー側に裏返し、アンタップしてもよい。': on({ when: 'onOtherSummon', who: 'self', filter: { ...creature, race: 'ドラゴン' }, duringTurn: 'self', optional: true, condition: secondDragon, effects: [{ type: 'flipSelf', to: 'back', untap: true }] }),
  'バトルゾーンに相手の、名前が同じクリーチャーが２体以上あれば、自分のシールドゾーンにあるこのクリーチャーに「S・トリガー」を与える。': { shieldTriggerIf: { type: 'sameNameCount', min: 2, who: 'opponent' } },
  'このクリーチャーがバトルゾーンに出た時、相手のクリーチャーを１体選ぶ。それと同じ名前を持つ相手のクリーチャーをすべて表向きにして、新しいシールドとして持ち主のシールドゾーンに置く。': enter({ type: 'choose', target: foe(1) }, ifChosen({ type: 'move', target: { ...foe('all'), sameNameAsChosen: true }, to: 'shield', faceUp: true })),
  'このクリーチャーがバトルゾーンに出た時、そのターン、このクリーチャーは相手プレイヤーを攻撃でき、バトルゾーンにある自分の他のジョーカーズ１枚につきシールドをさらに１つブレイクする。': enter(
    { type: 'grantKeyword', target: 'self', keywords: { attackPlayersOnEnterTurn: true } },
    { type: 'turnStatic', static: { type: 'breakerBonus', amount: 1, perCount: { who: 'self', zone: 'battle', filter: { ...jokers, excludeSelf: true } }, unit: 1 } },
  ),
  'このクリーチャーがバトルゾーンに出た時、自分の手札を好きな枚数、裏向きにして、それぞれ新しいシールドとしてシールドゾーンに加えてもよい。その後、同じ数のシールドを自分の手札に加える。': enter(
    { type: 'move', target: { ...own('hand', 99), upTo: true }, to: 'shield' },
    ifChosen({ type: 'move', target: { ...own('shield', 99), countOfChosen: true, countExact: true }, to: 'hand', shieldTrigger: true }),
  ),
  'キズナプラス▶P進化ではないクリーチャーを１体、自分の墓地からバトルゾーンに出す。': (() => {
    const p: EffectDef[] = [{ type: 'move', target: own('graveyard', 1, { ...creature, nonEvolution: true }), to: 'battle' }];
    return on({ when: 'onLabelP', effects: p }, {
      when: 'onAttack', condition: amount({ who: 'self', zone: 'under' }, '>=', 1),
      effects: [optional({ type: 'discardUnder', count: 1 }, ...p, { type: 'useAbilityOf', target: own('battle', 1, { ...creature, excludeSelf: true }), when: 'onLabelP' })],
    });
  })(),
  'マナ武装 ７：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンに火のカードが７枚以上あれば、《怒英雄 ガイムソウ》以外の、火の進化ではないクリーチャーを１体、自分の手札からバトルゾーンに出してもよい。そのクリーチャーに「スピードアタッカー」を与え、ターンの終わりにバトルゾーンから自分の手札に戻す。': gaimusou,
  'このクリーチャーがバトルゾーンに出た時、自分のマナゾーンに火のカードが7枚以上あれば、《怒英雄ガイムソウ》以外の、火の進化ではないクリーチャーを1体、自分の手札からバトルゾーンに出してもよい。そのクリーチャーに「スピードアタッカー」を与え、ターンの終わりにバトルゾーンから自分の手札に戻す。': gaimusou,
  'このクリーチャーがバトルゾーンに出た時、あるいは、相手の呪文の効果またはクリーチャーの能力によってこのクリーチャーが自分の手札から捨てられた時、自分の山札の上から１枚目を見る。そのカードを自分の手札またはマナゾーンに加える。': on(...(['onSummon', 'onSelfDiscardedByFoe'] as const).map((when): TriggeredAbility => ({ when, effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'hand', restTo: 'mana' }] }))),
  'このクリーチャーがバトルゾーンに出た時、または相手の呪文の効果または能力によってこのカードを手札から捨てた時、カードを２枚引く。': on(...(['onSummon', 'onSelfDiscardedByFoe'] as const).map((when): TriggeredAbility => ({ when, effects: [{ type: 'draw', count: 2 }] }))),
  '自分は、光の呪文を唱えられなくする能力を無視する。': statics({ type: 'ignoreCastLocks', filter: { cardType: 'spell', civilization: 'light' } }),
  'クリーチャーを１体選び、持ち主の手札に戻す。その後、そのプレイヤーは、選ばれたクリーチャーよりコストが小さいクリーチャーを１体、自身の手札からバトルゾーンに出してもよい。': (() => {
    const put: EffectDef = { type: 'move', target: { ...own('hand', 1, { ...creature, ltCostOfChosen: true }), upTo: true }, to: 'battle' };
    return cast({ type: 'move', target: { owner: 'any', zone: 'battle', count: 1, filter: creature }, to: 'hand' }, ifChosen({ type: 'conditional', condition: { type: 'chosenMatches', filter: {}, owner: 'self' }, then: [put], else: [{ type: 'opponentMay', noAsk: true, effects: [put] }] }));
  })(),
  '次のうちいずれか１つを選ぶ。バトルゾーンに自分のエグザイル・クリーチャーがあれば、両方を選んでもよい。▶自分の山札の上から１枚目を、マナゾーンに置く。▶カードを１枚、自分のマナゾーンから手札に戻してもよい。': cast({ type: 'chooseOne', bothIf: amount({ who: 'self', zone: 'battle', filter: { ...creature, race: 'エグザイル' } }, '>=', 1), options: [
    { label: '山札の上から1枚目をマナゾーンに置く', effects: [{ type: 'deckTopTo', count: 1, to: 'mana' }] },
    { label: 'マナゾーンから1枚手札に戻してもよい', effects: [{ type: 'move', target: { ...own('mana', 1), upTo: true }, to: 'hand' }] },
  ] }),
  'クリーチャーを１体選ぶ。次の自分のターンのはじめまで、そのクリーチャーのパワーは+4000され、相手プレイヤーを攻撃できない。': cast({ type: 'choose', target: { owner: 'any', zone: 'battle', count: 1, filter: creature } }, ifChosen({ type: 'powerMod', target: chosen, amount: 4000, untilNextTurn: true }, { type: 'grantKeyword', target: chosen, keywords: { cannotAttackPlayers: true }, untilNextTurn: true })),
  '革命２：自分のシールドが２つ以下なら、次の自分のターンのはじめまで、相手のクリーチャーはプレイヤーを攻撃できない。': cast({ type: 'conditional', condition: amount({ who: 'self', zone: 'shield' }, '<=', 2), then: [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'opponent' } }, untilNextTurn: true }] }),
  '相手のマナゾーンにあるカードの枚数より大きいコストを持つ相手のクリーチャーがバトルゾーンに出る時、相手はかわりにそのクリーチャーを自身のマナゾーンに置く。': tooBigToMana,
  '自分のマナゾーンにすべての文明が揃っていれば、自分の山札の上からさらにもう１枚、カードをマナゾーンに置く。': cast({ type: 'conditional', condition: { type: 'civsInBattle', min: 5, manaOf: 'self' }, then: [{ type: 'deckTopTo', count: 1, to: 'mana' }] }),
  '自分の山札の上から１枚目を表向きにする。それが呪文か、「ブロッカー」を持つクリーチャーなら、自分の手札に加える。それ以外なら、山札の一番下に置く。': cast({ type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, mustPick: true, pickFilter: { anyOf: [{ cardType: 'spell' }, { ...creature, hasKeyword: 'blocker' }] }, pickTo: 'hand', restTo: 'deckBottom' }),
  '相手の手札を見て、カードを１枚選ぶ。相手はそれを表向きにして、新しいシールドとして自身のシールドゾーンに置く。': cast({ type: 'choose', target: { owner: 'opponent', zone: 'hand', count: 1 }, reveal: true }, ifChosen({ type: 'move', target: { ...chosen, zone: 'hand', anyZone: true }, to: 'shield', faceUp: true })),
  '次のうちいずれか１つを選ぶ。バトルゾーンに自分のエンジェル・コマンドがあれば、両方を選んでもよい。▶相手のクリーチャーを１体選ぶ。相手はそれを自身の山札に加えてシャッフルし、その後カードを１枚引く。▶相手のクリーチャーをすべてタップする。': cast({ type: 'chooseOne', bothIf: amount({ who: 'self', zone: 'battle', filter: { race: 'エンジェル・コマンド' } }, '>=', 1), options: [
    { label: '相手のクリーチャー1体を山札に加えてシャッフルし、相手は1枚引く', effects: [{ type: 'move', target: foe(1), to: 'deckTop' }, ifChosen({ type: 'shuffleDeck', who: 'opponent' }, { type: 'draw', count: 1, who: 'opponent' })] },
    { label: '相手のクリーチャーをすべてタップ', effects: [{ type: 'tap', target: foe('all') }] },
  ] }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を表向きにする。こうして表向きにした無色クリーチャー１体につき、このターン、このクリーチャーはパワーを+5000され、シールドをさらに１つブレイクする。表向きにしたカードはすべて、好きな順序で自分の山札の一番上または下に置く。': enter({ type: 'revealPerHit', count: 3, filter: { ...creature, civilization: 'zero' }, effects: [{ type: 'powerMod', target: 'self', amount: 5000 }, { type: 'grantKeyword', target: 'self', keywords: { extraBreak: 1 } }], restTo: 'topOrBottom' }),
};
