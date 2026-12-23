// 手動が残っていた公式カードの文（rp06）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const count = (who: 'self' | 'opponent', zone: 'battle' | 'hand', n: number, filter?: CardFilter): Condition => ({ type: 'compare', left: { who, zone, ...(filter ? { filter } : {}) }, op: '>=', right: n });
const creature: CardFilter = { cardType: 'creature' };
const own = (n: number, filter: CardFilter = creature): TargetSpec => ({ owner: 'self', zone: 'battle', count: n, filter });
const foe = (n: number, filter: CardFilter = creature): TargetSpec => ({ owner: 'opponent', zone: 'battle', count: n, filter });
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' };
const selfGrave: TargetSpec = { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } };
const moreCreatures: Condition = { type: 'compare', left: { who: 'self', zone: 'battle', filter: creature }, op: '>', right: { who: 'opponent', zone: 'battle', filter: creature } };
const ggg: Condition = { type: 'compare', left: { who: 'self', zone: 'hand' }, op: '<=', right: 1 };
const freeze: EffectDef[] = [{ type: 'grantKeyword', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: creature }, keywords: { noUntap: true }, untilNextTurn: true }];
/** 出た時、または自分が名前に〜とある呪文を唱えた時 */
const both = (whens: TriggeredAbility['when'][], ab: Omit<TriggeredAbility, 'when'>, spellName: string): LineDef =>
  on(...whens.map((w) => ({ when: w, ...ab })), { when: 'onSpellCast', who: 'self', filter: { nameIncludes: spellName.slice(1, -1) }, ...ab });

export const REST_O: LineDefs = {
  'このクリーチャーがバトルゾーンに出た時あるいは自分が名前に《スパーク》とある呪文を唱えた時、相手のクリーチャーは次の相手のターンのはじめにアンタップしない。': both(['onSummon'], { effects: freeze }, '《スパーク》'),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を、自分のシールド１つの上に表向きにして置く。（そのシールドの束は１つと数える）': enter({ type: 'deckTopTo', count: 1, to: 'shieldTop', faceUp: true }),
  '自分のシールドゾーンにカードが置かれた時、このターン、次に使う光のカードのコストを、最大３少なくしてもよい。ただし、コストは０以下にならない。': on({ when: 'onShieldAdded', who: 'self', effects: [{ type: 'optional', effects: [{ type: 'nextUseDiscount', amount: 3, min: 1, civ: 'light' }] }] }),
  '相手のターン中、このクリーチャーが破壊される時、墓地に置くかわりに手札に戻す。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'toHand', condition: { type: 'opponentTurn' } }] },
  '相手が「S・トリガー」を持つカードを使った時、このクリーチャーを破壊する。': on({ when: 'onPlay', who: 'opponent', filter: { hasKeyword: 'shieldTrigger' }, effects: [{ type: 'selfAction', action: 'destroy' }] }),
  '自分のターンの終わりに、相手のクリーチャーがバトルゾーンに１体もなければ、このクリーチャーを自分の墓地からバトルゾーンに出す。': on({ when: 'onTurnEnd', who: 'self', fromGrave: true, condition: { type: 'not', condition: count('opponent', 'battle', 1, creature) }, effects: [{ type: 'move', target: selfGrave, to: 'battle' }] }),
  'G・G・G：このクリーチャーがクリーチャーを攻撃中、自分の手札が１枚以下なら、このクリーチャーのパワーを+10000する。': statics({ type: 'powerMod', amount: 10000, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'and', conditions: [ggg, { type: 'attackingCreature', filter: creature }] } }),
  'このクリーチャーの攻撃先は変更できない。': { keywords: { fixedTarget: true } },
  '相手の呪文の効果またはクリーチャーの能力によって、このクリーチャーが自分の手札から捨てられる時、墓地に置くかわりにバトルゾーンに置いてもよい。': { keywords: { discardToBattle: 'may', discardToBattleCause: 'opponentEffect' } },
  '相手の呪文の効果またはクリーチャーの能力によって、自分のカードが山札の一番下に置かれた時、カードを１枚引いてもよい。': on({ when: 'onDeckBottomByFoe', optional: true, effects: [{ type: 'draw', count: 1 }] }),
  'このクリーチャーがバトルゾーンに出た時、あるいは名前に《ブレイン》とある呪文を唱えた時、自分の山札の上から１枚目を墓地に置く。それが呪文なら、コストを支払わずに唱えてもよい。': both(['onSummon'], { effects: [{ type: 'deckTopTo', count: 1, to: 'graveyard' }, { type: 'conditional', condition: { type: 'chosenMatches', filter: { cardType: 'spell' } }, then: [{ type: 'optional', effects: [{ type: 'playFree', as: 'spell', target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'chosen' } }] }] }] }, '《ブレイン》'),
  'このクリーチャーがバトルゾーンに出た時、相手のクリーチャーを１体選ぶ。選んだクリーチャーとこのクリーチャーが両方バトルゾーンにある間、それらは攻撃もブロックもできない。': enter({ type: 'choose', target: foe(1) }, { type: 'lockPair' }),
  'このクリーチャーが攻撃する時、相手は自身のアンタップしているクリーチャーを１体破壊する。': on({ when: 'onAttack', effects: [{ type: 'destroy', target: { ...foe(1, { ...creature, untapped: true }), chooser: 'owner' } }] }),
  '自分のターンの終わりに、そのターン中に相手のクリーチャーが２体以上破壊されていたら、このクリーチャーを自分の墓地から手札に戻す。': on({ when: 'onTurnEnd', who: 'self', fromGrave: true, condition: { type: 'destroyedThisTurn', min: 2, who: 'opponent' }, effects: [{ type: 'move', target: selfGrave, to: 'hand' }] }),
  'このクリーチャーがバトルゾーンに出た時、あるいは自分が名前に《ハンド》とある呪文を唱えた時、クリーチャーを１体、自分の墓地から手札に戻してもよい。': both(['onSummon'], { effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: creature }, to: 'hand' }] }, '《ハンド》'),
  'このクリーチャーがバトルゾーンに出た時あるいは自分が名前に《スクラッパー》とある呪文を唱えた時、このクリーチャーは相手のシールドを１つブレイクする。その後、自分のシールドを１つブレイクする。': both(['onSummon'], { effects: [{ type: 'breakShields', count: 1 }, { type: 'breakShields', count: 1, self: true }] }, '《スクラッパー》'),
  '自分の《ジョット・ガン・ジョラゴン》が破壊される時、かわりにこのカードを自分の手札から捨ててもよい。': { replacements: [{ event: 'destroyed', subject: 'anyOwn', instead: 'discardSelf', fromHand: true, optional: true, filter: { nameIncludes: 'ジョット・ガン・ジョラゴン' } }] },
  'このクリーチャーがバトルゾーンに出た時、そのターン、自分のクリーチャー１体のパワーを２倍する。その後、相手のクリーチャーを１体選ぶ。その２体をバトルさせる。': enter({ type: 'powerMod', target: own(1), amount: 0, double: true }, { type: 'fight', target: foe(1), fighter: 'chosen' }),
  '自分のパワー12000以上のクリーチャーは、バトルに負けた時以外、バトルゾーンを離れない。': statics({ type: 'grantKeyword', keywords: { leaveOnlyByBattle: true }, appliesTo: { owner: 'self', filter: { ...creature, minPower: 12000 } } }),
  'このクリーチャーのパワーが6000以上なら、このクリーチャーに「W・ブレイカー」を与える。（「W・ブレイカー」を持つクリーチャーはシールドを２つブレイクする）': { keywords: { breakerAtPower: { min: 6000, breaker: 2 } } },
  'このクリーチャーのパワーが12000以上なら、このクリーチャーを破壊する。': { keywords: { destroyAtPower: 12000 } },
  '自分の他のクリーチャーが破壊される時、バトルゾーンにある自分のクリーチャーの数が相手より多ければ、墓地に置くかわりに裏向きにして、新しいシールドとして自分のシールドゾーンに置く。': { replacements: [{ event: 'destroyed', subject: 'otherOwn', instead: 'toShield', filter: creature, condition: moreCreatures }] },
  '相手のターンの終わりに、そのターン、クリーチャーが１体も攻撃していなければ、自分はカードを１枚引く。': on({ when: 'onTurnEnd', who: 'opponent', condition: { type: 'not', condition: { type: 'turnTally', what: 'attacks', who: 'opponent', min: 1 } }, effects: [{ type: 'draw', count: 1 }] }),
  'このクリーチャーが破壊される時、墓地に置くかわりに自分の山札の一番下に置いてもよい。そうしたら、コスト６以下のクリーチャーを１体、自分の墓地からバトルゾーンに出す。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'toDeckBottom', optional: true, after: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { ...creature, maxCost: 6 } }, to: 'battle' }] }] },
  '自分のターン中にこのクリーチャーが破壊された時、そのターンの終わりに墓地からバトルゾーンに出す。': on({ when: 'onDestroyed', condition: { type: 'not', condition: { type: 'opponentTurn' } }, effects: [{ type: 'atTurnEnd', effects: [{ type: 'move', target: selfGrave, to: 'battle' }] }] }),
  'このクリーチャーがバトルゾーンに出た時、相手は自身のマナゾーンにあるカードの枚数よりコストが大きい自身のクリーチャーをすべて、好きな順序で持ち主の山札の一番下に置く。': enter({ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { ...creature, costAboveOwnerMana: true } }, to: 'deckBottom' }),
  '自分のマナゾーンにカードを置く時、それがそのターンに自分のマナゾーンに置く最初のカードでなければ、このクリーチャーをアンタップする。': on({ when: 'onManaPut', condition: { type: 'manaPutThisTurn', min: 2 }, effects: [{ type: 'selfAction', action: 'untap' }] }),
  'このクリーチャーがバトルゾーンに出た時、そのターン、相手が自分のクリーチャーを選ぶ時、相手は可能ならこのクリーチャーを選ぶ。（ただし、自分の他のクリーチャーを攻撃またはブロックしてもよい）': enter({ type: 'grantKeyword', target: 'self', keywords: { lure: true } }),
  '「スピードアタッカー」を持つクリーチャーは、バトルゾーンにタップして出る。': statics({ type: 'opponentEntersTapped', both: true, filter: { hasKeyword: 'speedAttacker' } }),
  'このターン、自分のクリーチャー１体のパワーを+3000し、ターンの終わりにアンタップする。': cast({ type: 'powerMod', target: own(1), amount: 3000 }, { type: 'atTurnEnd', effects: [{ type: 'untap', target: chosen }] }),
  'この呪文を自分の手札から唱えた後、この呪文を墓地からコストを支払わずに唱えてもよい。': cast({ type: 'optional', effects: [{ type: 'recastSelf' }] }),
  'このクリーチャーがバトルした時、バトルの後、このクリーチャーを破壊する。': { keywords: { destroyAfterBattle: true } },
  '相手の手札を見て、クリーチャーではないカードを１枚選び、捨てさせる。': cast({ type: 'lookAtHand' }, { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, filter: { not: creature } }, to: 'graveyard' }),
  'このクリーチャーがタップした時、表向きのカードを１枚、いずれかのプレイヤーのシールドゾーンから選び、持ち主のマナゾーンに置いてもよい。': on({ when: 'onTap', effects: [{ type: 'move', target: { owner: 'any', zone: 'shield', count: 1, upTo: true, filter: { faceUp: true } }, to: 'mana' }] }),
  'バトルゾーンにあるクリーチャーは、シールドゾーンに置けない。': statics({ type: 'noCreatureToShield' }),
  'このクリーチャーがバトルゾーンに出た時、次の自分のターンのはじめまで、自分のクリーチャー１体に「ブロッカー」を与える。（「ブロッカー」を持つクリーチャーをタップして、相手クリーチャーの攻撃先をそのクリーチャーに変更してもよい）': enter({ type: 'grantKeyword', target: own(1), keywords: { blocker: true }, untilNextTurn: true }),
  '自分のシールドゾーンにカードが置かれた時、次の自分のターンのはじめまで、このクリーチャーに「ブロッカー」を与える。（「ブロッカー」を持つクリーチャーをタップして、相手クリーチャーの攻撃先をそのクリーチャーに変更してもよい）': on({ when: 'onShieldAdded', who: 'self', effects: [{ type: 'grantKeyword', target: 'self', keywords: { blocker: true }, untilNextTurn: true }] }),
  'このクリーチャーが破壊される時、墓地に置くかわりに、裏向きにして自分のシールドゾーンに新しいシールドとして置く。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'toShield' }] },
  'このターン、自分が呪文を唱えていれば、このクリーチャーを召喚するコストは３少なくなる。ただし、コストは０以下にならない。': { condCost: { amount: 3, condition: { type: 'turnTally', what: 'spells', who: 'self', min: 1 } } },
  '自分の山札の上から２枚を見て、好きな順序で戻してもよい。': cast({ type: 'optional', effects: [{ type: 'lookAtTop', count: 2, pickCount: 2, mustPick: true, ordered: true, pickTo: 'deckTop', restTo: 'top' }] }),
  'このターンの終わりに、選んだクリーチャーがこのターン中に攻撃していたら、それを破壊する。': cast({ type: 'markLeaveIfAttacked', destroy: true }),
  'このクリーチャーがバトルゾーンに出た時、相手のアンタップしているクリーチャーを１体選ぶ。そのターン、自分の他のクリーチャーはそのクリーチャーを攻撃できる。': enter({ type: 'choose', target: foe(1, { ...creature, untapped: true }) }, { type: 'openToAttack' }),
  'G・G・G：自分の手札が１枚以下なら、このクリーチャーに「パワー・アタッカー+5000 」と「W・ブレイカー」を与える。（「パワー・アタッカー+5000 」と「W・ブレイカー」を持つクリーチャーは、攻撃中パワーを+5000され、シールドを２つブレイクする）': statics({ type: 'grantKeyword', keywords: { powerAttacker: 5000, breaker: 2 }, appliesTo: { owner: 'self', onlySelf: true }, condition: ggg }),
  'すべての墓地にあるカードの合計が13枚以上であり、この呪文が自分のシールドゾーンにあれば、この呪文は「S・トリガー」を得る。': { shieldTriggerIf: { type: 'compare', left: { who: 'any', zone: 'graveyard' }, op: '>=', right: 13 } },
};
