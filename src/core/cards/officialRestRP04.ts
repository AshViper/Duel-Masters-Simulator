// DMRP-04 の手動だった文。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される）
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
const may = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const self = (s: Keywords, condition?: Condition): StaticAbility => ({ type: 'grantKeyword', keywords: s, appliesTo: { owner: 'self', onlySelf: true }, ...(condition ? { condition } : {}) });
const ownAll = (keywords: Keywords, filter: CardFilter = creature, excludeSelf?: boolean): StaticAbility => ({ type: 'grantKeyword', keywords, appliesTo: { owner: 'self', filter, ...(excludeSelf ? { excludeSelf } : {}) } });
/** キズナの能力（P の行） */
const label = (...effects: EffectDef[]): LineDef => on({ when: 'onLabelP', effects });

export const REST_RP04: LineDefs = {
  '自分の光のタップしているクリーチャーが破壊される時、墓地に置かれるかわりにバトルゾーンにとどまる。': reps({ event: 'destroyed', subject: 'anyOwn', filter: { ...creature, civilization: 'light', tapped: true }, instead: 'stay' }),
  'いずれかの墓地から、コスト７以下の呪文を１枚、コストを支払わずに唱えてもよい。唱えた後、その呪文を墓地に置くかわりに、持ち主の山札の一番下に置く。': label({ type: 'playFree', as: 'spell', after: 'deckBottom', target: { owner: 'any', zone: 'graveyard', count: 1, upTo: true, filter: { cardType: 'spell', maxCost: 7 } } }),
  '自分の山札の上から２枚を見る。その中から自然のパワー12000以上の進化ではないクリーチャーを１体、バトルゾーンに出してもよい。残りを自分の手札に加える。': label({ type: 'lookAtTop', count: 2, pickCount: 1, pickTo: 'battle', pickFilter: { ...creature, nonEvolution: true, civilization: 'nature', minPower: 12000 }, restTo: 'hand' }),
  '自分のクリーチャーを１体選ぶ。そのクリーチャーは、次の自分のターンのはじめまで破壊されない。': label({ type: 'grantKeyword', target: own(), keywords: { indestructible: true }, untilNextTurn: true }),
  '自分のクリーチャーを１体選ぶ。そのクリーチャーのこのターン最初の攻撃の終わりに、それをアンタップする。': label({ type: 'markCreature', target: own(), mark: 'untapOnFirstAttack' }),
  'このターン、自分のクリーチャー１体はシールドをさらに１つブレイクする。': label({ type: 'grantKeyword', target: own(), keywords: { extraBreak: 1 } }),
  'このクリーチャーがシールドをブレイクする時、バトルゾーンまたはマナゾーンに自分のジョーカーズが10枚以上あれば、相手はかわりにそのシールドを墓地に置く。': statics(self({ shieldBurn: true }, { type: 'compare', left: { who: 'self', zone: 'battle', extraZones: ['mana'], filter: { race: 'ジョーカーズ' } }, op: '>=', right: 10 })),
  'このクリーチャーがバトルゾーンまたは墓地を離れた時、相手のクリーチャーを１体選ぶ。そのターン、そのクリーチャーのパワーを?3000する。': on(
    { when: 'onLeave', effects: [{ type: 'powerMod', target: foe(), amount: -3000 }] },
    { when: 'onSelfMoved', movedFrom: 'graveyard', effects: [{ type: 'powerMod', target: foe(), amount: -3000 }] },
  ),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の一番下のカードを手札に加える。': enter({ type: 'deckTopTo', count: 1, to: 'hand', fromBottom: true }),
  'このクリーチャーがバトルゾーンに出た時、相手は自身のクリーチャーを３体選び、そのうちの１体を自身の手札に加え、１体をマナゾーンに置き、１体を山札の一番下に置く。': enter(
    { type: 'move', target: { ...foe(), chooser: 'owner' }, to: 'hand' },
    { type: 'move', target: { ...foe(), chooser: 'owner' }, to: 'mana' },
    { type: 'move', target: { ...foe(), chooser: 'owner' }, to: 'deckBottom' },
  ),
  'このクリーチャーがバトルゾーンに出た時、そのターン、自分のクリーチャーはバトルゾーンを離れず、次の自分のターンのはじめまで「ブロッカー」を得る。（「ブロッカー」を持つクリーチャーをタップして、相手クリーチャーの攻撃先をそのクリーチャーに変更してもよい）': enter(
    { type: 'turnStatic', static: ownAll({ cannotLeave: true }) },
    { type: 'turnStatic', untilNextTurn: true, static: ownAll({ blocker: true }) },
  ),
  '自分のクリーチャーを１体選ぶ。次の自分のターンのはじめまで、そのクリーチャーはすべてのバトルに勝ち、  呪文の効果やクリーチャーの能力によって相手がクリーチャーを選ぶ時、選ばれない。': cast({ type: 'grantKeyword', target: own(), keywords: { winsAllBattles: true, untargetable: true }, untilNextTurn: true }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を墓地に置く。それがコスト５以下の進化ではないクリーチャーなら、このクリーチャーを破壊して、そのクリーチャーをバトルゾーンに出す。それ以外なら、そのターン、このクリーチャーのパワーを+6000し、「スピードアタッカー」と「W・ブレイカー」を与える。': enter(
    { type: 'deckTopTo', count: 1, to: 'graveyard' },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: { ...creature, nonEvolution: true, maxCost: 5 } },
      then: [{ type: 'selfAction', action: 'destroy' }, { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'chosen' }, to: 'battle' }],
      else: [{ type: 'powerMod', target: 'self', amount: 6000 }, { type: 'grantKeyword', target: 'self', keywords: { speedAttacker: true, breaker: 2 } }] },
  ),
  'このクリーチャーがバトルゾーンに出た時、自分のクリーチャーを１体選び、残りのクリーチャーを自分のマナゾーンに置く。その後、相手は自身のクリーチャーを１体選び、残りのクリーチャーを自身のマナゾーンに置く。': enter(
    { type: 'choose', target: own() }, { type: 'move', target: { ...own('all'), exceptChosen: true }, to: 'mana' },
    { type: 'choose', target: { ...foe(), chooser: 'owner' } }, { type: 'move', target: { ...foe('all'), exceptChosen: true }, to: 'mana' },
  ),
  'このクリーチャーがバトルゾーンに出た時、カードを１枚、自分の墓地からマナゾーンに置く。': enter({ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1 }, to: 'mana' }),
  '相手のアンタップしているクリーチャーを３体選び、持ち主のマナゾーンに置く。': on({ when: 'onSummon', effects: [{ type: 'move', target: foe(3, { ...creature, untapped: true }), to: 'mana' }] }),
  'このクリーチャーは、可能ならブロックする。': { keywords: { mustBlock: true } },
  'このクリーチャーがバトルする時、バトルの後破壊する。': { keywords: { destroyAfterBattle: true } },
  '自分と相手のクリーチャーをそれぞれ１体ずつ選ぶ。その２体をバトルさせる。': label({ type: 'choose', target: own() }, { type: 'fight', target: foe(), fighter: 'chosen' }),
  'このクリーチャーがバトルゾーンに出た時、そのターン、自分の他のクリーチャー１体は「パワーアタッカー+4000」を得、シールドをさらに１つブレイクする。（攻撃中、「パワーアタッカー+4000」を持つクリーチャーのパワーを+4000する）': enter({ type: 'grantKeyword', target: own(1, { ...creature, excludeSelf: true }), keywords: { powerAttacker: 4000, extraBreak: 1 } }),
  'このターン、自分のクリーチャー１体のパワーをバトル中+10000し、そのクリーチャーがバトルに勝った時、アンタップする。': cast({ type: 'grantKeyword', target: own(), keywords: { battlePower: 10000, untapOnBattleWin: true } }),
  '他のクリーチャーを１体選ぶ。次の自分のターンのはじめまで、そのクリーチャーはパワーを+3000され、相手プレイヤーを攻撃できない。': label(
    { type: 'choose', target: { owner: 'any', zone: 'battle', count: 1, filter: { ...creature, excludeSelf: true } } },
    { type: 'powerMod', target: chosen, amount: 3000, untilNextTurn: true },
    { type: 'grantKeyword', target: chosen, keywords: { cannotAttackPlayers: true }, untilNextTurn: true },
  ),
  '自分のNEOクリーチャーがバトルゾーンに出た時、自分のマナゾーンにあるクリーチャーを１体、その下に置いてもよい。': on(...(['onSummon', 'onOtherSummon'] as const).map((when): TriggeredAbility => ({ when, ...(when === 'onOtherSummon' ? { who: 'self' } : {}), filter: { ...creature, neo: true }, effects: [{ type: 'tuckUnder', from: 'mana', host: 'event' }] }))),
  'このクリーチャーがタップされた時、相手のパワー3000以下のクリーチャーを１体破壊してもよい。': on({ when: 'onTap', effects: [{ type: 'destroy', target: { ...foe(1, { ...creature, maxPower: 3000 }), upTo: true } }] }),
  'このクリーチャーを召喚するコストは、バトルゾーンと墓地にある自分の《バグル・パズル》１体につき１少なくなる。ただし、コストは０以下にならない。': { selfCost: { amount: 1, per: { who: 'self', zone: 'battle', extraZones: ['graveyard'], filter: { nameEquals: 'バグル・パズル' } }, unit: 1, min: 1 } },
  'このクリーチャーがタップされた時、自分の山札の上から１枚目をマナゾーンに置く。': on({ when: 'onTap', effects: [{ type: 'deckTopTo', count: 1, to: 'mana' }] }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を表向きにする。その中からメタリカ、ドラゴン、呪文をすべて手札に加え、残りを好きな順序で山札の一番下に置く。': enter({ type: 'lookAtTop', count: 3, pickCount: 3, pickAll: true, pickTo: 'hand', pickFilter: { anyOf: [{ race: 'メタリカ' }, { race: 'ドラゴン' }, { cardType: 'spell' }] }, restTo: 'deckBottom' }),
  '自分のターンの終わりに、すべてのシールドゾーンにある表向きのカードの合計が３枚以上なら、このクリーチャーを破壊してもよい。そうしたら、光のドラゴンを１体、自分の手札からバトルゾーンに出す。': on({ when: 'onTurnEnd', who: 'self', condition: { type: 'compare', left: { who: 'any', zone: 'shield', filter: { faceUp: true } }, op: '>=', right: 3 }, effects: [may({ type: 'selfAction', action: 'destroy' }, { type: 'move', target: hand(1, { ...creature, civilization: 'light', race: 'ドラゴン' }), to: 'battle' })] }),

  // ── rp04m ──
  'このクリーチャーの召喚コストを、このターン自分が引いたカード１枚につき１少なくしてもよい。ただし、コストは０以下にならない。': { selfCost: { amount: 1, per: { who: 'self', zone: 'hand', drawnThisTurn: true }, unit: 1, min: 1 } },
  'このクリーチャーまたは自分の他のクリーチャーが破壊された時、それよりコストが１だけ大きい闇のクリーチャーを１体、自分の墓地からバトルゾーンに出してもよい。': on(...(['onDestroyed', 'onOtherDestroyed'] as const).map((when): TriggeredAbility => ({ when, ...(when === 'onOtherDestroyed' ? { who: 'self', filter: creature } : {}), effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { ...creature, civilization: 'darkness', subjectRel: { stat: 'cost', cmp: 'oneMore' } } }, to: 'battle' }] }))),
  'このクリーチャーがバトルゾーンに出た時、パワーが12000より小さいクリーチャーをすべて持ち主のマナゾーンに置く。': enter({ type: 'move', target: { owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, maxPower: 11999 } }, to: 'mana' }),
  'このクリーチャーがバトルゾーンに出た時、または表向きのカードが相手のシールドゾーンから離れた時、自分の山札の上から１枚目を表向きにして、新しいシールドとして自分のシールドゾーンに置いてもよい。': on(
    { when: 'onSummon', effects: [may({ type: 'deckTopTo', count: 1, to: 'shield', faceUp: true })] },
    { when: 'onShieldLeft', who: 'opponent', faceUp: true, effects: [may({ type: 'deckTopTo', count: 1, to: 'shield', faceUp: true })] },
  ),
  '相手のクリーチャーがブレイクするシールドを、相手のかわりに自分が選ぶ。': statics({ type: 'chooseOwnShields' }),
  '自分のマナゾーンにパワー12000以上のクリーチャーが５体以上あれば、シールドゾーンにあるこのクリーチャーに「S・トリガー」を与える。': { shieldTriggerIf: { type: 'compare', left: { who: 'self', zone: 'mana', filter: { ...creature, minPower: 12000 } }, op: '>=', right: 5 } },
  '各プレイヤーは、自身のマナゾーンにあるカードをすべて手札に戻す。': cast({ type: 'move', target: { owner: 'any', zone: 'mana', count: 'all' }, to: 'hand' }),
  'このクリーチャーがバトルゾーンに出た時、次の能力を３回行う。': enter(...[1, 2, 3].map((): EffectDef => ({ type: 'powerMod', target: foe(), amount: -3000 }))),
  '??相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーを?3000する。（パワー０以下のクリーチャーは破壊される）': {},
  'このクリーチャーがバトルゾーンに出た時、コスト４以下のクリーチャーを好きな数、自分の墓地からバトルゾーンに出す。': enter({ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 99, upTo: true, filter: { ...creature, maxCost: 4 } }, to: 'battle' }),
  'このクリーチャーがバトルゾーンに出た時、次の自分のターンのはじめまで、自分を攻撃するクリーチャーをすべて、攻撃の後、破壊する。': enter({ type: 'turnStatic', untilNextTurn: true, static: { type: 'onOpponentAttack', atPlayer: true, effects: [{ type: 'afterAttack', effects: [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 1, ref: 'event' } }] }] } }),
  'このクリーチャーがバトルゾーンに出た時、そのターン、クリーチャーはプレイヤーを攻撃できない。': enter({ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'any', filter: creature } } }),
  '自分の山札の上から３枚を見る。その中から、呪文を１枚またはメタリカを１体手札に加えてもよい。残りを好きな順序で山札の一番下に置く。': cast({ type: 'lookAtTop', count: 3, pickCount: 1, pickTo: 'hand', pickFilter: { anyOf: [{ cardType: 'spell' }, { ...creature, race: 'メタリカ' }] }, restTo: 'deckBottom' }),
  '自分の山札の上から２枚を見て、そのうちの１枚を自分の山札の一番下に置く。': cast({ type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'deckBottom', restTo: 'top' }),
  '自分の魔導具が、破壊された時またはクリーチャーの下から自分の墓地に置かれた時、カードを１枚引いてもよい。': on(
    { when: 'onOtherDestroyed', who: 'self', filter: { race: '魔導具' }, optional: true, effects: [{ type: 'draw', count: 1 }] },
    { when: 'onOwnUnderLeft', who: 'self', filter: { race: '魔導具' }, movedTo: 'graveyard', optional: true, effects: [{ type: 'draw', count: 1 }] },
  ),
  'このクリーチャーがバトルゾーンに出た時、そのターン、相手のコストが奇数のクリーチャーは、攻撃もブロックもできない。': enter({ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotAttack: true, cannotBlock: true }, appliesTo: { owner: 'opponent', filter: { ...creature, costParity: 1 } } } }),
  '各ターンに自分が唱える１枚目の呪文のコストを１少なくする。ただし、コストは０以下にならない。': statics({ type: 'costMod', amount: -1, firstPerTurn: true, appliesTo: { owner: 'self', filter: { cardType: 'spell' } } }),
  'このクリーチャーの召喚コストを、自分の墓地にある《蓄積された魔力》と名前にあるカード１枚につき１少なくしてもよい。ただし、コストは０以下にならない。': { selfCost: { amount: 1, per: { who: 'self', zone: 'graveyard', filter: { nameIncludes: '蓄積された魔力' } }, unit: 1, min: 1 } },
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から２枚を表向きにして手札に加える。それらのコストの合計以下になるように、バトルゾーンにある相手のカードを好きな枚数選ぶ。相手はそれを好きな順序で自身の山札の一番下に置く。': enter(
    { type: 'deckTopTo', count: 2, to: 'hand' },
    { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 99, upTo: true, element: true, maxTotalCostOfChosen: true }, to: 'deckBottom' },
  ),
  'バトルゾーンに自分のジョーカーズが６体以上あれば、このクリーチャーのコストは１になる。': { condCost: { amount: 8, condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { ...creature, race: 'ジョーカーズ' } }, op: '>=', right: 6 } } },
};
