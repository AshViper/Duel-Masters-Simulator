// 手動が残っていた公式カードの文（rp05）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const creature: CardFilter = { cardType: 'creature' };
const own = (n: number): TargetSpec => ({ owner: 'self', zone: 'battle', count: n, filter: creature });
const foe = (n: number): TargetSpec => ({ owner: 'opponent', zone: 'battle', count: n, filter: creature });
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' };
const grave: TargetSpec = { owner: 'any', zone: 'graveyard', count: 'all', ref: 'chosen' };
const event: TargetSpec = { owner: 'any', zone: 'battle', count: 1, ref: 'event' };
const shields = { who: 'self', zone: 'shield' } as const;
const ownTurn: Condition = { type: 'not', condition: { type: 'opponentTurn' } };
const moreCreatures: Condition = { type: 'compare', left: { who: 'self', zone: 'battle', filter: creature }, op: '>', right: { who: 'opponent', zone: 'battle', filter: creature } };
const untilMyTurn = (s: StaticAbility): EffectDef => ({ type: 'turnStatic', untilNextTurn: true, static: s });
/** 自分のターン中に、コスト8以上のクリーチャーを召喚した時またはコスト8以上の呪文を唱えた時 */
const big8 = (effects: EffectDef[]): LineDef =>
  on(
    { when: 'onOtherSummon', who: 'self', filter: { ...creature, minCost: 8 }, condition: { type: 'and', conditions: [ownTurn, { type: 'entry', summoned: true }] }, effects },
    { when: 'onSpellCast', who: 'self', filter: { minCost: 8 }, condition: ownTurn, effects },
  );

export const REST_P: LineDefs = {
  '自分のシールドゾーンにカードが置かれた時、自分の山札の上から１枚目を見る。それが自分のシールドの数以下のコストを持つ光の呪文またはメタリカなら、コストを支払わずに使ってもよい。': on({ when: 'onShieldAdded', who: 'self', effects: [{ type: 'payTopCard', free: true, filter: { anyOf: [{ cardType: 'spell', civilization: 'light', maxCostCount: shields }, { race: 'メタリカ', maxCostCount: shields }] } }] }),
  'このクリーチャーが破壊された時、タップしていたら、このターンの後で自分のターンをもう一度行う。': on({ when: 'onDestroyed', condition: { type: 'leftTapped' }, effects: [{ type: 'extraTurn' }] }),
  'このクリーチャーがバトルゾーンに出た時、相手のシールドを２つ選ぶ。このクリーチャーは、相手のそれ以外のシールドをすべてブレイクする。その後、自分の手札を１枚捨ててもよい。そうしたら、次のターン、相手は２体以上クリーチャーをバトルゾーンに出せない。': enter({ type: 'choose', target: { owner: 'opponent', zone: 'shield', count: 2 } }, { type: 'breakShields', count: 99, exceptChosen: true }, { type: 'optional', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }, { type: 'ifChosen', then: [untilMyTurn({ type: 'playLimit', who: 'opponent', what: 'creature', max: 1 })] }] }),
  '各プレイヤーは、バトルゾーンにある自身のカードをすべてマナゾーンに置く。': cast({ type: 'move', target: { owner: 'any', zone: 'battle', count: 'all', filter: {} }, to: 'mana' }),
  '自分のターン中に、このクリーチャーがバトルに勝った時、次のターン、自分は攻撃されない。': on({ when: 'onBattleWin', condition: ownTurn, effects: [untilMyTurn({ type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'opponent', filter: creature } })] }),
  'このクリーチャーがバトルゾーンに出た時、コスト７以下の呪文を１枚、自分の墓地からコストを支払わずに唱えてもよい。そうしたら、唱えた後、自分の墓地に置くかわりに手札に加える。': enter({ type: 'playFree', as: 'spell', after: 'hand', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { cardType: 'spell', maxCost: 7 } } }),
  '相手と自分のクリーチャーを１体ずつ選び、バトルさせる。': cast({ type: 'choose', target: own(1) }, { type: 'fight', target: foe(1), fighter: 'chosen' }),
  '自分のクリーチャーがバトルに勝った時、自分の山札の上から１枚目を見る。それを自分の手札またはマナゾーンに加えてもよい。': on(...(['onBattleWin', 'onOtherBattleWin'] as const).map((when): TriggeredAbility => ({ when, ...(when === 'onOtherBattleWin' ? { who: 'self' } : {}), effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'hand', more: [{ pickCount: 1, pickTo: 'mana' }], restTo: 'top' }] }))),
  '呪文の効果やクリーチャーの能力によって相手がクリーチャーを選ぶ時、このクリーチャーは選ばれない。': { keywords: { untargetable: true } },
  'このクリーチャーが攻撃する時、バトルゾーンにある自分のクリーチャーの数以下のコストを持つ呪文を１枚、自分の手札からコストを支払わずに唱えてもよい。': on({ when: 'onAttack', effects: [{ type: 'playFree', as: 'spell', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'spell', maxCostCount: { who: 'self', zone: 'battle', filter: creature } } } }] }),
  'このクリーチャーがバトルゾーンに出た時、次の自分のターンのはじめまで、自分のジョーカーズすべてのパワーをバトル中+10000する。': enter(untilMyTurn({ type: 'powerMod', amount: 10000, appliesTo: { owner: 'self', filter: { race: 'ジョーカーズ' } }, battleOnly: true })),
  '自分の他のクリーチャーがバトルゾーンに出た時、そのクリーチャーに「スピードアタッカー」を与えてもよい。そうしたら、そのターンの終わりにそのクリーチャーを破壊する。（「スピードアタッカー」を持つクリーチャーは召喚酔いしない）': on({ when: 'onOtherSummon', who: 'self', optional: true, effects: [{ type: 'grantKeyword', target: event, keywords: { speedAttacker: true } }, { type: 'atTurnEnd', effects: [{ type: 'destroy', target: event }] }] }),
  'このクリーチャーがタップしている間、選ばれたクリーチャーはアンタップしない。': { keywords: { holdTapChosen: true } },
  '自分のターン中に、自分の他のクリーチャーがバトルゾーンを離れた時、カードを１枚引いてもよい。': on({ when: 'onOtherLeave', who: 'self', condition: ownTurn, optional: true, effects: [{ type: 'draw', count: 1 }] }),
  'バトルゾーンにある自分のクリーチャーの数が相手より多ければ、このクリーチャーは「ブロッカー」を得、自分のターンの終わりにアンタップする。（「ブロッカー」を持つクリーチャーをタップして、相手クリーチャーの攻撃先をこのクリーチャーに変更してもよい）': { ...statics({ type: 'grantKeyword', keywords: { blocker: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: moreCreatures }), ...on({ when: 'onTurnEnd', who: 'self', condition: moreCreatures, effects: [{ type: 'selfAction', action: 'untap' }] }) },
  '自分のシールドゾーンにカードが置かれた時、相手のクリーチャーを１体選び、タップする。そのクリーチャーは次の相手のターンのはじめにアンタップしない。': on({ when: 'onShieldAdded', who: 'self', effects: [{ type: 'tap', target: foe(1) }, { type: 'grantKeyword', target: chosen, keywords: { noUntap: true }, untilNextTurn: true }] }),
  '自分のターン中に、コスト８以上のクリーチャーを召喚した時またはコスト８以上の呪文を唱えた時、相手のクリーチャーをすべてタップする。次の相手のターンのはじめに、それらはアンタップしない。': big8([{ type: 'tap', target: { ...foe(1), count: 'all' } }, { type: 'grantKeyword', target: { ...foe(1), count: 'all' }, keywords: { noUntap: true }, untilNextTurn: true }]),
  '自分のターン中に、コスト８以上のクリーチャーを召喚した時またはコスト８以上の呪文を唱えた時、相手のクリーチャーを１体選び、持ち主の手札に戻す。その後、カードを１枚引く。': big8([{ type: 'bounce', target: foe(1) }, { type: 'draw', count: 1 }]),
  '相手のクリーチャーを１体選ぶ。その後、このターンに自分が唱えた他の呪文１枚につき、相手のクリーチャーをさらに１体選ぶ。次の自分のターンのはじめまで、それらは攻撃もブロックもできない。': cast({ type: 'grantKeyword', target: foe(1), keywords: { cannotAttack: true, cannotBlock: true }, untilNextTurn: true }, { type: 'repeat', per: { who: 'self', zone: 'battle', otherSpellsThisTurn: true }, unit: 1, effects: [{ type: 'grantKeyword', target: { ...foe(1), exceptChosen: true }, keywords: { cannotAttack: true, cannotBlock: true }, untilNextTurn: true }] }),
  'このクリーチャーがバトルゾーンに出た時、クリーチャーを１体、自分の墓地から選ぶ。それがコスト４以下の魔導具なら、バトルゾーンに出す。それ以外なら手札に加える。': enter({ type: 'choose', target: { owner: 'self', zone: 'graveyard', count: 1, filter: creature } }, { type: 'conditional', condition: { type: 'chosenMatches', filter: { maxCost: 4, race: '魔導具' } }, then: [{ type: 'move', target: grave, to: 'battle' }], else: [{ type: 'move', target: grave, to: 'hand' }] }),
  '次の自分のターンのはじめに、カードを１枚、自分のシールドゾーンから手札に加えてもよい。（このようにして手札に加えたシールドカードの「S・トリガー」を使ってもよい）': cast({ type: 'atNextTurnStart', effects: [{ type: 'optional', effects: [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'hand' }, { type: 'offerTrigger' }] }] }),
  'このクリーチャーがタップしていれば、自分の他のジョーカーズはバトルによって破壊されない。': statics({ type: 'grantKeyword', keywords: { battleImmuneVsPowerAtMost: 1e9 }, appliesTo: { owner: 'self', filter: { race: 'ジョーカーズ', excludeSelf: true } }, condition: { type: 'selfTapped' } }),
  '自分のターン中に、コスト８以上のクリーチャーを召喚した時またはコスト８以上の呪文を唱えた時、そのターン、このクリーチャーのパワーを+6000 し、「W・ブレイカー」を与える。（「W・ブレイカー」を持つクリーチャーはシールドを２つブレイクする）': big8([{ type: 'powerMod', target: 'self', amount: 6000 }, { type: 'grantKeyword', target: 'self', keywords: { breaker: 2 } }]),
  '相手のクリーチャーを２体選び、バトルさせる。': cast({ type: 'choose', target: foe(1) }, { type: 'fight', target: { ...foe(1), exceptChosen: true }, fighter: 'chosen' }),
  '自分のクリーチャーがこのターンはじめてバトルに勝った時、このターン、このクリーチャーのパワーを+8000し、「T・ブレイカー」を与える。（「T・ブレイカー」を持つクリーチャーはシールドを３つブレイクする）': on(...(['onBattleWin', 'onOtherBattleWin'] as const).map((when): TriggeredAbility => ({ when, ...(when === 'onOtherBattleWin' ? { who: 'self' } : {}), oncePerTurn: true, onceKey: 'firstWin', effects: [{ type: 'powerMod', target: 'self', amount: 8000 }, { type: 'grantKeyword', target: 'self', keywords: { breaker: 3 } }] }))),
  '自分のターン中に、コスト８以上のクリーチャーを召喚した時またはコスト８以上の呪文を唱えた時、相手のクリーチャーを１体選び、持ち主のマナゾーンに置く。': big8([{ type: 'move', target: foe(1), to: 'mana' }]),
  '自分のシールドゾーンにカードが置かれた時、そのターン、このクリーチャーのパワーを+3000し、「W・ブレイカー」を与える。（「W・ブレイカー」を持つクリーチャーはシールドを２つブレイクする）': on({ when: 'onShieldAdded', who: 'self', effects: [{ type: 'powerMod', target: 'self', amount: 3000 }, { type: 'grantKeyword', target: 'self', keywords: { breaker: 2 } }] }),
  '自分のクリーチャーを１体選ぶ。次の自分のターンのはじめまで、そのクリーチャーが破壊される時、墓地に置くかわりにバトルゾーンにとどまる。': cast({ type: 'grantKeyword', target: own(1), keywords: { stayOnDestroy: true }, untilNextTurn: true }),
  '自分が呪文を唱えた時、次の自分のターンのはじめまで、このクリーチャーは攻撃もブロックもされない。': on({ when: 'onSpellCast', who: 'self', effects: [{ type: 'grantKeyword', target: 'self', keywords: { unblockable: true, cannotBeAttacked: true }, untilNextTurn: true }] }),
  '相手のターン中にこのクリーチャーをバトルゾーンに出していれば、そのターンの終わりにこのクリーチャーを自分の山札の一番下に置く。': on({ when: 'onSummon', condition: { type: 'opponentTurn' }, effects: [{ type: 'atTurnEnd', effects: [{ type: 'selfAction', action: 'deckBottom' }] }] }),
};
