// DMRP-01〜03 の手動だった文。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される）
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, Keywords, ReplacementAbility, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const creature: CardFilter = { cardType: 'creature' };
const own = (count: number | 'all' = 1, filter: CardFilter = creature): TargetSpec => ({ owner: 'self', zone: 'battle', count, filter });
const foe = (count: number | 'all' = 1, filter: CardFilter = creature): TargetSpec => ({ owner: 'opponent', zone: 'battle', count, filter });
const hand = (count: number | 'all', filter?: CardFilter): TargetSpec => ({ owner: 'self', zone: 'hand', count, ...(filter ? { filter } : {}) });
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' };
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const reps = (...r: ReplacementAbility[]): LineDef => ({ replacements: r });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const attack = (...effects: EffectDef[]): LineDef => on({ when: 'onAttack', effects });
const enterOrAttack = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects }, { when: 'onAttack', effects });
const turnEnd = (...effects: EffectDef[]): LineDef => on({ when: 'onTurnEnd', who: 'self', effects });
const may = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const self = (s: Keywords, condition?: Condition): StaticAbility => ({ type: 'grantKeyword', keywords: s, appliesTo: { owner: 'self', onlySelf: true }, ...(condition ? { condition } : {}) });
const ownAll = (keywords: Keywords, filter: CardFilter = creature, excludeSelf?: boolean): StaticAbility => ({ type: 'grantKeyword', keywords, appliesTo: { owner: 'self', filter, ...(excludeSelf ? { excludeSelf } : {}) } });
const moreShields: Condition = { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '>', right: { who: 'opponent', zone: 'shield' } };
const moreCreatures: Condition = { type: 'compare', left: { who: 'self', zone: 'battle', filter: creature }, op: '>', right: { who: 'opponent', zone: 'battle', filter: creature } };
const neo: Condition = { type: 'selfIsEvolution' };
const pump = (amount: number, extraBreak: number, target: TargetSpec | 'self' = 'self'): EffectDef[] => [{ type: 'powerMod', target, amount }, { type: 'grantKeyword', target, keywords: { extraBreak } }];
const cantAct = (target: TargetSpec): EffectDef => ({ type: 'grantKeyword', target, keywords: { cannotAttack: true, cannotBlock: true }, untilNextTurn: true });
const noUntap = (target: TargetSpec): EffectDef => ({ type: 'grantKeyword', target, keywords: { noUntap: true }, untilNextTurn: true });
const topToShield = (who: 'self' | 'opponent'): EffectDef => ({ type: 'deckTopTo', count: 1, to: 'shield', who });

export const REST_RP01: LineDefs = {
  // ── DMRP-01 ──
  'ラビリンス：このクリーチャーがバトルゾーンに出た時、自分のシールドの数が相手より多ければ、次の自分のターンまで、自分のクリーチャーはバトルゾーンを離れない。': on({ when: 'onSummon', condition: moreShields, effects: [{ type: 'turnStatic', untilNextTurn: true, static: ownAll({ cannotLeave: true }) }] }),
  '相手のターンの終わりに、そのターン、クリーチャーが１体も攻撃していなければ、相手のクリーチャーをすべてタップする。': on({ when: 'onTurnEnd', who: 'opponent', condition: { type: 'not', condition: { type: 'turnTally', what: 'attacks', who: 'opponent', min: 1 } }, effects: [{ type: 'tap', target: foe('all') }] }),
  'このクリーチャーがバトルゾーンに出た時、自分のシールドを数える。それと同じ枚数のカードを、自分の山札の上から裏向きのまま、新しいシールドとして自分のシールドゾーンに置く。': enter({ type: 'repeat', per: { who: 'self', zone: 'shield' }, unit: 1, effects: [{ type: 'addShieldFromDeck', count: 1 }] }),
  '自分の光ではないカードの「S・トリガー」は使えない。': statics({ type: 'noShieldTrigger', who: 'self', filter: { not: { civilization: 'light' } } }),
  'このクリーチャーがバトルゾーンを離れる時、かわりにカードを６枚、自分の墓地から好きな順序で山札の一番下に置いてもよい。': reps({ event: 'leaveBattle', subject: 'self', instead: 'payCards', optional: true, pay: { from: 'graveyard', count: 6, to: 'deckBottom' } }),
  'このクリーチャーが破壊された時、自分の墓地からバトルゾーンにタップして戻してもよい。': on({ when: 'onDestroyed', optional: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', filter: { selfOnly: true } }, to: 'battle', tapped: true }] }),
  'このクリーチャーがバトルゾーンに出た時、バトルゾーンにある自分のクリーチャーは、それぞれ次のうちいずれか１つの能力を得る。▶このターン、そのクリーチャーはパワーを+5000され、シールドをさらに１つブレイクする。▶このターン、そのクリーチャーはパワーを+2000され、アンタップしているクリーチャーを攻撃できる。': enter(
    { type: 'choose', target: own('all') },
    { type: 'eachChosen', effects: [{ type: 'chooseOne', options: [
      { label: 'パワー+5000、シールドをさらに1つブレイク', effects: pump(5000, 1, chosen) },
      { label: 'パワー+2000、アンタップしているクリーチャーを攻撃できる', effects: [{ type: 'powerMod', target: chosen, amount: 2000 }, { type: 'grantKeyword', target: chosen, keywords: { attackUntapped: true } }] },
    ] }] },
  ),
  'このクリーチャーが攻撃する時、自分の山札の上から３枚を見る。その中から、パワー12000以上の進化ではないクリーチャーを好きな数選び、バトルゾーンに出す。その後、残りを手札に加える。': attack({ type: 'lookAtTop', count: 3, pickCount: 3, pickTo: 'battle', pickFilter: { ...creature, nonEvolution: true, minPower: 12000 }, restTo: 'hand' }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目をマナゾーンに置く。その後、それ以下のコストを持つクリーチャーをすべて、持ち主のマナゾーンに置く。': enter({ type: 'deckTopTo', count: 1, to: 'mana' }, { type: 'move', target: { owner: 'any', zone: 'battle', count: 'all', filter: creature, maxCostOfChosen: true }, to: 'mana' }),
  '自分の他のジョーカーズが相手のクリーチャーとバトルする時、かわりにこのクリーチャーにバトルさせてもよい。': statics({ type: 'battleSubstitute', filter: { race: 'ジョーカーズ', excludeSelf: true } }),
  '自分のクリーチャーを相手が選ぶ時、自分の他のクリーチャーは選べない。': statics(ownAll({ untargetable: true }, creature, true)),
  'このクリーチャーがバトルゾーンに出た時または攻撃する時、相手のクリーチャーを１体選ぶ。そのクリーチャーは、次の自分のターンのはじめまで攻撃もブロックもできない。': enterOrAttack(cantAct(foe())),
  'このクリーチャーがバトルゾーンに出た時、自分の手札を数える。それと同じ枚数のカードを引いてもよい。': enter(may({ type: 'repeat', per: { who: 'self', zone: 'hand' }, unit: 1, effects: [{ type: 'draw', count: 1 }] })),
  '相手のターンのはじめに、バトルゾーンにある自分のクリーチャーがこのクリーチャーだけなら、自分はゲームに負ける。': on({ when: 'onTurnStart', who: 'opponent', condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: creature }, op: '<=', right: 1 }, effects: [{ type: 'loseGame' }] }),
  'このクリーチャーがバトルゾーンに出た時、自分のマナゾーンにあるカードを数える。それと同じ枚数のカードを、自分の山札の上からマナゾーンにタップして置いてもよい。': enter(may({ type: 'repeat', per: { who: 'self', zone: 'mana' }, unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'mana', tapped: true }] })),
  '相手のコスト６以下のクリーチャーを１体選び、相手はそれを自身の山札の一番下に置く。': cast({ type: 'toDeckBottom', target: foe(1, { ...creature, maxCost: 6 }) }),
  'コストを支払うかわりに水のカードを２枚自分の手札から捨てて、このクリーチャーを召喚してもよい。': {
    altPlays: [{ name: '水のカードを2枚捨てて召喚', cost: 0, civilizations: [], condition: { type: 'compare', left: { who: 'self', zone: 'hand', filter: { civilization: 'water' } }, op: '>=', right: 3 }, payFirst: [{ type: 'move', target: hand(2, { civilization: 'water', excludeSelf: true }), to: 'graveyard' }] }],
  },
  'このクリーチャーがバトルゾーンに出た時、自分のシールドを２つ、手札に加える。ただし、その「S・トリガー」能力は使えない。': enter({ type: 'move', target: { owner: 'self', zone: 'shield', count: 2 }, to: 'hand' }),
  'このクリーチャーの召喚コストを、自分のマナゾーンにあるクリーチャー１体につき１少なくしてもよい。ただし、コストは０以下にならない。': { selfCost: { amount: 1, per: { who: 'self', zone: 'mana', filter: creature }, unit: 1, min: 1 } },
  'このクリーチャーが自分の手札からバトルゾーンに出た時、他のクリーチャーを１体破壊してもよい。そうしたら、そのクリーチャーの持ち主は、それと同じ名前のクリーチャーを１体、自身の墓地からバトルゾーンに出す。': on({ when: 'onSummon', condition: { type: 'entry', self: true, from: ['hand'] }, effects: [
    { type: 'destroy', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, filter: { ...creature, excludeSelf: true } } },
    { type: 'ifChosen', then: [{ type: 'conditional', condition: { type: 'chosenMatches', filter: {}, owner: 'self' },
      then: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { ...creature, sameNameAsChosen: true } }, to: 'battle' }],
      else: [{ type: 'move', target: { owner: 'opponent', zone: 'graveyard', count: 1, filter: { ...creature, sameNameAsChosen: true }, chooser: 'owner' }, to: 'battle' }] }] },
  ] }),
  'このクリーチャーは、自分の手札が２枚以下なら召喚できる。': { keywords: { castCondition: { type: 'compare', left: { who: 'self', zone: 'hand' }, op: '<=', right: 2 } } },
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目をマナゾーンに置く。その後、それがクリーチャーでなければ、このクリーチャーをマナゾーンに置く。': enter({ type: 'deckTopTo', count: 1, to: 'mana' }, { type: 'conditional', condition: { type: 'chosenMatches', filter: { not: creature } }, then: [{ type: 'selfAction', action: 'toMana' }] }),
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにする。それがパワー12000以上のクリーチャーなら、このターン、このクリーチャーのパワーを+8000し、「T・ブレイカー」を与える。それ以外なら、表向きにしたカードを自分の山札の一番下に置く。（「T・ブレイカー」を持つクリーチャーはシールドを３つブレイクする）': attack({ type: 'ifTopAll', count: 1, filter: { ...creature, minPower: 12000 }, then: [{ type: 'powerMod', target: 'self', amount: 8000 }, { type: 'grantKeyword', target: 'self', keywords: { breaker: 3 } }], else: [{ type: 'lookAtTop', count: 1, pickCount: 0, pickTo: 'none', restTo: 'deckBottom' }] }),

  // ── DMRP-02 ──
  '相手のターンの終わりに、そのターン相手がクリーチャーを３体以上召喚していれば、このクリーチャーを手札からバトルゾーンに出してもよい。': { handTriggers: [{ when: 'opponentTurnEnd', condition: { type: 'turnTally', what: 'summons', who: 'opponent', min: 3 }, effects: [{ type: 'putSelfFromHand' }] }] },
  'このクリーチャーがバトルゾーンに出た時または攻撃する時、自分の山札の上から１枚目を表向きにする。それがジョーカーズ・クリーチャーなら、バトルゾーンに出す。それ以外なら、手札に加える。': enterOrAttack({ type: 'ifTopAll', count: 1, filter: { ...creature, race: 'ジョーカーズ' }, then: [{ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickTo: 'battle', restTo: 'top' }], else: [{ type: 'deckTopTo', count: 1, to: 'hand' }] }),
  '自分のクリーチャーがバトルゾーンから自分の墓地以外のゾーンに置かれる時、かわりにバトルゾーンにとどまる。': statics(ownAll({ stayUnlessGrave: true })),
  'バトルゾーンに自分のムートピアが５体以上あれば、このクリーチャーをコストを支払わずに召喚してもよい。そうしたら、自分の進化ではないクリーチャーをすべて手札に戻す。': {
    altPlays: [{ name: 'コストを支払わずに召喚（進化ではないクリーチャーを手札に戻す）', cost: 0, civilizations: [], condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { ...creature, race: 'ムートピア' } }, op: '>=', right: 5 }, payFirst: [{ type: 'move', target: own('all', { ...creature, nonEvolution: true }), to: 'hand' }] }],
  },
  'このクリーチャーまたは自分の進化クリーチャーが破壊される時、かわりに自分の他のクリーチャーを１体破壊してもよい。': reps(
    { event: 'destroyed', subject: 'self', instead: 'destroyOther', optional: true },
    { event: 'destroyed', subject: 'otherOwn', filter: { ...creature, evolution: true }, instead: 'destroyOther', optional: true },
  ),
  'これをNEO進化クリーチャーとして召喚することを選んだなら、コストを３少なくする。': { neoCostReduce: 3 },
  '自分の他のクリーチャーは、パワーを+10000され、シールドをさらに２つブレイクし、可能であれば毎ターン、クリーチャーを攻撃する。': statics(
    { type: 'powerMod', amount: 10000, appliesTo: { owner: 'self', filter: creature, excludeSelf: true } },
    ownAll({ extraBreak: 2, attackCreaturesIfAble: true }, creature, true),
  ),
  '自分のターンの終わりに、自分の山札の上から１枚目を表向きにし、手札に加える。その後、そのカードよりコストが小さいクリーチャーを１体、自分の手札からバトルゾーンに出してもよい。出さなければ、自分のシールドを１つ墓地に置く。': turnEnd(
    { type: 'deckTopTo', count: 1, to: 'hand' },
    { type: 'move', target: { ...hand(1, { ...creature, ltChosenCost: true }), upTo: true }, to: 'battle' },
    { type: 'ifChosen', nowIn: 'battle', then: [], else: [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'graveyard' }] },
  ),
  'このクリーチャーがタップしている時、相手のクリーチャーは相手のターンのはじめにアンタップしない。': statics({ type: 'grantKeyword', keywords: { noUntap: true }, appliesTo: { owner: 'opponent', filter: creature }, condition: { type: 'selfTapped' } }),
  'このクリーチャーがアンタップする時、相手は自身のクリーチャーを１体選び、アンタップする。': on({ when: 'onUntap', effects: [{ type: 'untap', target: { ...foe(1, { ...creature, tapped: true }), chooser: 'owner' } }] }),
  'このクリーチャーが攻撃する時、自分の手札を１枚裏向きにし、新しいシールドとして、自分のシールドゾーンに置いてもよい。そうしたら、自分のシールドを１つ、手札に加える。ただし、その「S・トリガー」は使えない。': attack({ type: 'move', target: { ...hand(1), upTo: true }, to: 'shield' }, { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'hand' }] }),
  'このクリーチャーまたは自分の他の水のクリーチャーが破壊された時、それと同じ名前のクリーチャーを１体、自分の手札からバトルゾーンに出してもよい。': on(
    { when: 'onDestroyed', effects: [{ type: 'move', target: { ...hand(1, { ...creature, nameEquals: 'サイバー・GG・ハルク' }), upTo: true }, to: 'battle' }] },
    { when: 'onOtherDestroyed', who: 'self', filter: { ...creature, civilization: 'water' }, effects: [{ type: 'move', target: { ...hand(1, { ...creature, sameNameAsSubject: true }), upTo: true }, to: 'battle' }] },
  ),
  'このクリーチャーがバトルゾーンに出た時、相手は自身のクリーチャーの中から１体選び、残りを破壊する。': enter({ type: 'choose', target: { ...foe(1), chooser: 'owner' } }, { type: 'destroy', target: { ...foe('all'), exceptChosen: true } }),
  'このクリーチャーが破壊された時、相手は自身の手札を１枚選び、残りをすべて捨てる。': on({ when: 'onDestroyed', effects: [{ type: 'choose', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' } }, { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all', exceptChosen: true }, to: 'graveyard' }] }),
  'このクリーチャーが攻撃する時、相手のクリーチャーを２体まで選び、タップする。これがNEO進化クリーチャーなら、選んだクリーチャーは次の相手のターンのはじめにアンタップしない。': attack({ type: 'tap', target: { ...foe(2), upTo: true } }, { type: 'conditional', condition: neo, then: [noUntap(chosen)] }),
  '自分の山札の上から２枚を見る。そのうちの１枚を自分の手札に加え、もう１枚を裏向きにして、新しいシールドとして自分のシールドゾーンに加える。': cast({ type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'hand', restTo: 'shield' }),
  'このクリーチャーがバトルゾーンに出た時、好きな枚数の水のカードを自分の手札から捨ててもよい。こうして捨てたカード１枚につき、相手のクリーチャーを１体選ぶ。そのクリーチャーは、次の自分のターンのはじめまで、攻撃もブロックもできない。': enter({ type: 'move', target: { ...hand(99, { civilization: 'water' }), upTo: true }, to: 'graveyard' }, { type: 'repeat', per: 'chosen', unit: 1, effects: [cantAct(foe())] }),
  '自分の山札の上から５枚を見る。その中から、火の進化ではないクリーチャーを１体、バトルゾーンに出してもよい。そうしたら、相手のクリーチャーを１体選び、その２体をバトルさせる。残りを好きな順序で自分の山札の一番下に置く。': cast(
    { type: 'lookAtTop', count: 5, pickCount: 1, pickTo: 'battle', pickFilter: { ...creature, nonEvolution: true, civilization: 'fire' }, restTo: 'deckBottom' },
    { type: 'ifChosen', nowIn: 'battle', then: [{ type: 'fight', target: foe(), fighter: 'chosen' }] },
  ),
  'このクリーチャーがバトルゾーンに出た時、自分の山札またはマナゾーンから《ドドンブブ》を合計２体まで選び、バトルゾーンに出す。その後、山札をシャッフルする。': enter({ type: 'move', target: { owner: 'self', zone: 'deck', extraZones: ['mana'], count: 2, upTo: true, filter: { nameEquals: 'ドドンブブ' } }, to: 'battle' }, { type: 'shuffleDeck' }),
  'このクリーチャーが攻撃する時、そのターン、自分の他のクリーチャー１体はパワーを+12000され、シールドをさらに２つブレイクする。': attack({ type: 'choose', target: own(1, { ...creature, excludeSelf: true }) }, ...pump(12000, 2, chosen)),
  'バトルゾーンとマナゾーンにある自分のジョーカーズの合計枚数以下のコストを持つクリーチャーをすべて破壊する。': cast({ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, maxCostCount: { who: 'self', zone: 'battle', extraZones: ['mana'], filter: { race: 'ジョーカーズ' } } } } }),
  '相手のマナゾーンにあるカードの枚数よりコストが大きい相手の進化ではないクリーチャーをすべて、裏向きにして、それぞれ新しいシールドとして持ち主のシールドゾーンに置く。': cast({ type: 'move', target: foe('all', { ...creature, nonEvolution: true, costAboveOwnerMana: true }), to: 'shield' }),
  '呪文の効果によって、相手がクリーチャーを選ぶ時、自分の他のムートピアは選べない。': statics(ownAll({ untargetableBySpellCost: 999 }, { ...creature, race: 'ムートピア' }, true)),
  '各ターン、ムートピアがはじめて自分の手札から捨てられた時、カードを１枚引く。': on({ when: 'onDiscard', who: 'self', filter: { race: 'ムートピア' }, oncePerTurn: true, effects: [{ type: 'draw', count: 1 }] }),
  'カードを２枚引く。その後、自分の手札の枚数よりコストが小さいクリーチャーを１体選び、持ち主の手札に戻してもよい。': cast({ type: 'draw', count: 2 }, { type: 'bounce', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, filter: { ...creature, maxCostCount: { who: 'self', zone: 'hand' }, maxCostStrict: true } } }),
  '自分の他のビートジョッキーがバトルゾーンに出た時、そのターン、このクリーチャーは「パワーアタッカー+5000」を得、シールドをさらに１つブレイクする。（攻撃中、「パワーアタッカー+5000」を持つクリーチャーのパワーは+5000される）': on({ when: 'onOtherSummon', who: 'self', filter: { ...creature, race: 'ビートジョッキー' }, effects: [{ type: 'grantKeyword', target: 'self', keywords: { powerAttacker: 5000, extraBreak: 1 } }] }),
  'これがNEO進化クリーチャーなら、「パワーアタッカー+7000」と「T・ブレイカー」を与える。（攻撃中、このクリーチャーのパワーは+7000され、シールドを３つブレイクする）': statics(self({ powerAttacker: 7000, breaker: 3 }, neo)),
  'ダブル・シンパシー：パワー12000以上のクリーチャー（このクリーチャーを召喚する時支払うコストは、バトルゾーンにある自分のパワー12000以上のクリーチャー１体につき２少なくなる。ただしコストは０以下にならない）': { selfCost: { amount: 2, per: { who: 'self', zone: 'battle', filter: { ...creature, minPower: 12000 } }, unit: 1, min: 1 } },
  'このクリーチャーがバトルゾーンに出た時、相手のクリーチャーを１体選ぶ。そのクリーチャーは、次の自分のターンのはじめまで、攻撃もブロックもできない。': enter(cantAct(foe())),
  'このクリーチャーがバトルする時、これが進化クリーチャーでなければ、バトルの後、このクリーチャーを破壊する。': statics(self({ destroyAfterBattle: true }, { type: 'not', condition: neo })),
  '自分の他のクリーチャーが破壊された時、そのターン、このクリーチャーはパワーを+4000され、シールドをさらに１つブレイクする。': on({ when: 'onOtherDestroyed', who: 'self', filter: creature, effects: pump(4000, 1) }),
  'このクリーチャーがバトルゾーンに出た時、バトルゾーンにある相手のクリーチャーの数と同じ枚数、自分の山札の上からカードを表向きにしてもよい。その中から、コスト６以下のメタリカをすべてタップ状態でバトルゾーンに出し、残りを好きな順序で山札の一番下に置く。': enter(may({ type: 'lookAtTop', count: 0, countOf: { who: 'opponent', zone: 'battle', filter: creature }, pickCount: 99, pickAll: true, pickTo: 'battle', pickTapped: true, pickFilter: { ...creature, race: 'メタリカ', maxCost: 6 }, restTo: 'deckBottom' })),
  'マスター・ラビリンス：このクリーチャーが攻撃する時、自分のシールドまたはクリーチャーの数が相手より多ければ、自分の手札をすべて、裏向きのまま、それぞれ新しいシールドとして自分のシールドゾーンに置いてもよい。': on({ when: 'onAttack', condition: { type: 'or', conditions: [moreShields, moreCreatures] }, effects: [may({ type: 'move', target: hand('all'), to: 'shield' })] }),

  // ── DMRP-03 ──
  'カードを２枚引くか、相手のクリーチャーを１体選んで持ち主の手札に戻す。': on({ when: 'onLabelP', effects: [{ type: 'chooseOne', options: [{ label: 'カードを2枚引く', effects: [{ type: 'draw', count: 2 }] }, { label: '相手のクリーチャーを1体手札に戻す', effects: [{ type: 'bounce', target: foe() }] }] }] }),
  '次の自分のターンのはじめまで、このクリーチャーは破壊されない。': on({ when: 'onLabelP', effects: [{ type: 'grantKeyword', target: 'self', keywords: { indestructible: true }, untilNextTurn: true }] }),
  'このターン、自分のクリーチャー１体はパワーを+4000され、シールドをさらに１つブレイクする。': on({ when: 'onLabelP', effects: [{ type: 'choose', target: own(1) }, ...pump(4000, 1, chosen)] }),
  'このクリーチャーが攻撃する時、各プレイヤーは自身の山札の上から１枚目を裏向きのまま、新しいシールドとしてそれぞれのシールドゾーンに置く。その後、自分は相手のシールドを１つ選び、持ち主の山札の一番下に置く。': attack(topToShield('self'), topToShield('opponent'), { type: 'toDeckBottom', target: { owner: 'opponent', zone: 'shield', count: 1 } }),
  '自分のターンの終わりに、次のうちいずれか１つを選ぶ。??カードを１枚引く。??自分の手札の枚数以下のコストを持つクリーチャーを１体、自分の手札からバトルゾーンに出す。': turnEnd({ type: 'chooseOne', options: [
    { label: 'カードを1枚引く', effects: [{ type: 'draw', count: 1 }] },
    { label: '手札の枚数以下のコストのクリーチャーを1体出す', effects: [{ type: 'move', target: hand(1, { ...creature, maxCostCount: { who: 'self', zone: 'hand' } }), to: 'battle' }] },
  ] }),
  '自分のターンに一度、呪文を１枚、自分の墓地から唱えてもよい。唱えた後、墓地に置くかわりに山札の一番下に置く。': statics({ type: 'summonFromZone', zone: 'graveyard', anyCard: true, filter: { cardType: 'spell' }, oncePerTurn: true, duringTurn: 'self' }, { type: 'graveCastToDeckBottom' }),
  'このクリーチャーは、アンタップした時、相手のシールドを２つブレイクする。': on({ when: 'onUntap', effects: [{ type: 'breakShields', count: 2 }] }),
  'このクリーチャーが攻撃された時、そのターン、これのパワーを+10000する。': on({ when: 'onAttacked', effects: [{ type: 'powerMod', target: 'self', amount: 10000 }] }),
  '相手が呪文の効果によってバトルゾーンにあるクリーチャーを選ぶ時、このクリーチャーは選べない。': { keywords: { untargetableBySpellCost: 999 } },
  '自分のターンの終わりに、自分の山札の上から３枚を見てもよい。そうしたら、そのうちの１枚を手札に加え、残りを墓地に置く。': turnEnd(may({ type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickTo: 'hand', restTo: 'graveyard' })),
  'このクリーチャーが攻撃する時、攻撃の後、各プレイヤーは自身の手札をすべて捨ててもよい。そうしたプレイヤーはカードを３枚引く。': attack({ type: 'afterAttack', effects: [
    may({ type: 'move', target: hand('all'), to: 'graveyard' }, { type: 'draw', count: 3 }),
    { type: 'opponentMay', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all' }, to: 'graveyard' }, { type: 'draw', count: 3, who: 'opponent' }] },
  ] }),
  'このクリーチャーを自分の手札からバトルゾーンに出した時、マナゾーンに置く。手札以外のゾーンから出した時、相手のクリーチャーを１体選び、持ち主のマナゾーンに置く。': on(
    { when: 'onSummon', condition: { type: 'entry', self: true, from: ['hand'] }, effects: [{ type: 'selfAction', action: 'toMana' }] },
    { when: 'onSummon', condition: { type: 'entry', self: true, notFrom: ['hand'] }, effects: [{ type: 'toMana', target: foe() }] },
  ),
  '相手のクリーチャーは、次の相手のターンのはじめにアンタップしない。': cast(noUntap(foe('all'))),
  'クリーチャーを自分の手札から捨てた時、それよりコストが小さいクリーチャーを１体選び、持ち主の手札に戻してもよい。': on({ when: 'onDiscard', who: 'self', filter: creature, effects: [{ type: 'bounce', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, filter: { ...creature, subjectRel: { stat: 'cost', cmp: 'lt' } } } }] }),
  'バトルゾーンまたはマナゾーンに、自分のジョーカーズが合計４枚以上あれば、自分のジョーカーズすべてのバトル中のパワーを+3000する。': statics({ type: 'powerMod', amount: 3000, battleOnly: true, appliesTo: { owner: 'self', filter: { race: 'ジョーカーズ' } }, condition: { type: 'compare', left: { who: 'self', zone: 'battle', extraZones: ['mana'], filter: { race: 'ジョーカーズ' } }, op: '>=', right: 4 } }),
  '自分の他のクリーチャーを召喚した時、このクリーチャーを自分のマナゾーンに置く。': on({ when: 'onOtherSummon', who: 'self', filter: creature, condition: { type: 'entry', summoned: true }, effects: [{ type: 'selfAction', action: 'toMana' }] }),
  '自分のシールドゾーンにカードが置かれた時、相手のクリーチャーを１体選び、タップする。': on({ when: 'onShieldAdded', who: 'self', effects: [{ type: 'tap', target: foe() }] }),
  '自分のクリーチャーが攻撃する時、その攻撃の終わりにこのクリーチャーを破壊する。': on(...(['onAttack', 'onOtherAttack'] as const).map((when): TriggeredAbility => ({ when, ...(when === 'onOtherAttack' ? { who: 'self' } : {}), effects: [{ type: 'afterAttack', effects: [{ type: 'selfAction', action: 'destroy' }] }] }))),
  '自分の他のクリーチャーが攻撃する時、このクリーチャーをタップしてもよい。そうしたら、その攻撃クリーチャーをアンタップする。': on({ when: 'onOtherAttack', who: 'self', condition: { type: 'not', condition: { type: 'selfTapped' } }, effects: [may({ type: 'selfAction', action: 'tap' }, { type: 'untap', target: { owner: 'any', zone: 'battle', count: 1, ref: 'event' } })] }),
  'このクリーチャーがバトルゾーンに出た時、これを自分の山札の一番下に置いてもよい。そうしたら、相手のパワー1000以下のクリーチャーを１体破壊し、カードを１枚引く。': enter(may({ type: 'selfAction', action: 'deckBottom' }, { type: 'destroy', target: foe(1, { ...creature, maxPower: 1000 }) }, { type: 'draw', count: 1 })),
  'このクリーチャーがバトルゾーンに出た時、相手のマナゾーンにあるカードの枚数が自分のより多ければ、自分の山札の上から１枚目をマナゾーンに置く。': on({ when: 'onSummon', condition: { type: 'compare', left: { who: 'opponent', zone: 'mana' }, op: '>', right: { who: 'self', zone: 'mana' } }, effects: [{ type: 'deckTopTo', count: 1, to: 'mana' }] }),
  '自分のパワー12000以上のクリーチャーを召喚した時、このクリーチャーを自分のマナゾーンからバトルゾーンに出してもよい。': on({ when: 'onOtherSummon', who: 'self', fromMana: true, optional: true, filter: { ...creature, minPower: 12000 }, condition: { type: 'entry', summoned: true }, effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 'all', filter: { selfOnly: true } }, to: 'battle' }] }),
  'このクリーチャーがバトルゾーンに出た時、自分の手札にあるパワー12000以上のクリーチャーを１体、見せてもよい。そうしたら、自分の山札の上から１枚目をマナゾーンに置く。': enter({ type: 'choose', target: { ...hand(1, { ...creature, minPower: 12000 }), upTo: true }, reveal: true }, { type: 'ifChosen', then: [{ type: 'deckTopTo', count: 1, to: 'mana' }] }),
  'このクリーチャーがバトルゾーンに出た時またはタップした時、自分と相手のシールドを１つずつ選ぶ。このクリーチャーは選ばれたそれらのシールドをブレイクする。': on(...(['onSummon', 'onTap'] as const).map((when): TriggeredAbility => ({ when, effects: [
    { type: 'choose', target: { owner: 'opponent', zone: 'shield', count: 1 } }, { type: 'breakShields', count: 1, onlyChosen: true },
    { type: 'choose', target: { owner: 'self', zone: 'shield', count: 1 } }, { type: 'breakShields', count: 1, onlyChosen: true, self: true },
  ] }))),
  '自分のシールドゾーンから手札に加えるメタリカまたは裁きの紋章すべてに「S・トリガー」を与える。': statics({ type: 'shieldTriggerGrant', filter: { anyOf: [{ race: 'メタリカ' }, { typeLabelIncludes: '裁きの紋章' }] } }),
};
