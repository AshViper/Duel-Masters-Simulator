// 手動が残っていた公式カードの文（ex02）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const optional = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const ifChosen = (...then: EffectDef[]): EffectDef => ({ type: 'ifChosen', then });
const when = (condition: Condition, ...then: EffectDef[]): EffectDef => ({ type: 'conditional', condition, then });
const creature: CardFilter = { cardType: 'creature' };
const jokers: CardFilter = { race: 'ジョーカーズ' };
const beat: CardFilter = { ...creature, race: 'ビートジョッキー' };
const own = (zone: TargetSpec['zone'], count: TargetSpec['count'], filter: CardFilter = {}): TargetSpec => ({ owner: 'self', zone, count, filter });
const foe = (count: TargetSpec['count'], filter: CardFilter = creature): TargetSpec => ({ owner: 'opponent', zone: 'battle', count, filter });
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' };
const event: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'event' };
const look = (count: number, rest: Partial<Extract<EffectDef, { type: 'lookAtTop' }>>): EffectDef => ({ type: 'lookAtTop', count, pickCount: 1, pickTo: 'hand', restTo: 'deckBottom', ordered: true, ...rest });

export const REST_EX02: LineDefs = {
  '相手がクリーチャーを選ぶ時、自分の自然のコスト２以下のクリーチャーは選べない。': statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: { owner: 'self', filter: { ...creature, civilization: 'nature', maxCost: 2 } } }),
  // shortcut: 出たターンに相手プレイヤーを攻撃できるのはスピードアタッカーで表す（クリーチャーも攻撃できる）
  'このクリーチャーは、バトルゾーンに出たターンに相手プレイヤーを攻撃できる。': { keywords: { speedAttacker: true } },
  'このクリーチャーがバトルゾーンに出た時、または攻撃する時、ジョーカーズを１枚、自分の手札から捨ててもよい。そうしたら、それよりコストが小さい相手のカードを１枚バトルゾーンから選び、持ち主の山札の一番下に置く。': on(...(['onSummon', 'onAttack'] as const).map((w): TriggeredAbility => ({
    when: w,
    effects: [optional(
      { type: 'move', target: { ...own('hand', 1, jokers) }, to: 'graveyard' },
      ifChosen({ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, maxCostOfChosen: true, chosenCostPlus: -1 }, to: 'deckBottom' }),
    )],
  }))),
  '相手のターン中に、相手がコストを支払わずにクリーチャーをバトルゾーンに出した時、相手はそれを自身の山札の一番下に置く。': on({ when: 'onOtherSummon', who: 'opponent', freeEntryOnly: true, condition: { type: 'opponentTurn' }, effects: [{ type: 'move', target: event, to: 'deckBottom' }] }),
  '自分のシールドが６つ以下なら、このクリーチャーはアンタップしない。': statics({ type: 'grantKeyword', keywords: { noUntap: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '<=', right: 6 } }),
  '自分のターンのはじめに、このクリーチャーが墓地にあれば、自分の他のクリーチャーを３体、墓地から山札の一番下に置き、自分のクリーチャーを１体破壊してもよい。そうしたら、このクリーチャーをバトルゾーンに出す。': on({ when: 'onTurnStart', who: 'self', fromGrave: true, optional: true, condition: { type: 'compare', left: { who: 'self', zone: 'graveyard', filter: { ...creature, excludeSelf: true } }, op: '>=', right: 3 }, effects: [
    { type: 'move', target: own('graveyard', 3, { ...creature, excludeSelf: true }), to: 'deckBottom' },
    { type: 'destroy', target: { ...own('battle', 1, creature), upTo: true } },
    ifChosen({ type: 'putSelfIntoBattle' }),
  ] }),
  '各ターンの終わりに、プレイヤーは自身の手札をすべて捨てる。': on(
    { when: 'onTurnEnd', who: 'self', effects: [{ type: 'move', target: own('hand', 'all'), to: 'graveyard' }] },
    { when: 'onTurnEnd', who: 'opponent', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all' }, to: 'graveyard' }] },
  ),
  'このクリーチャーを召喚するコストは、自分の墓地にある、名前に《スパーク》とある呪文１枚につき、１少なくなる。ただし、コストは０以下にならない。': { selfCost: { amount: 1, per: { who: 'self', zone: 'graveyard', filter: { cardType: 'spell', nameIncludes: 'スパーク' } }, unit: 1, min: 1 } },
  '自分のターン中、自分のビートジョッキーは破壊されず、自分はゲームに負けず、相手は勝てない。': statics(
    { type: 'grantKeyword', keywords: { indestructible: true }, appliesTo: { owner: 'self', filter: { race: 'ビートジョッキー' } }, duringTurn: 'self' },
    { type: 'cannotLose', who: 'self', duringTurn: 'self' },
  ),
  '自分のNEOクリーチャーが攻撃する時、相手は自身の山札の上から１枚目を墓地に置く。それが呪文なら、自分がコストを支払わずに唱えてもよい。そうしたら、唱えた後、持ち主の墓地に置く。': on({ when: 'onOtherAttack', who: 'self', filter: { ...creature, typeLabelIncludes: 'NEO' }, effects: [
    { type: 'deckTopTo', count: 1, to: 'graveyard', who: 'opponent' },
    when({ type: 'chosenMatches', filter: { cardType: 'spell' } }, optional({ type: 'playFree', target: { ...chosen, zone: 'graveyard' }, as: 'spell' })),
  ] }, { when: 'onAttack', effects: [
    when({ type: 'selfIsEvolution' }, { type: 'deckTopTo', count: 1, to: 'graveyard', who: 'opponent' }, when({ type: 'chosenMatches', filter: { cardType: 'spell' } }, optional({ type: 'playFree', target: { ...chosen, zone: 'graveyard' }, as: 'spell' }))),
  ] }),
  'ラビリンス：自分のシールドの数が相手より多ければ、コスト８以下の進化ではないメタリカを１体、自分の手札からバトルゾーンにタップして出してもよい。': cast(when({ type: 'compare', left: { who: 'self', zone: 'shield' }, op: '>', right: { who: 'opponent', zone: 'shield' } }, { type: 'move', target: { ...own('hand', 1, { ...creature, race: 'メタリカ', nonEvolution: true, maxCost: 8 }), upTo: true }, to: 'battle', tapped: true })),
  'ビートジョッキーを１体、自分の手札からバトルゾーンに出してもよい。そうしたら、相手のクリーチャーを１体選ぶ。その２体をバトルさせる。そのターンの終わりに、その出したビートジョッキーを破壊する。': cast(
    { type: 'move', target: { ...own('hand', 1, beat), upTo: true }, to: 'battle', endOfTurn: 'destroy' },
    ifChosen({ type: 'fight', fighter: 'chosen', target: foe(1) }),
  ),
  'このクリーチャーがバトルゾーンに出た時、相手のクリーチャーを１体選び、持ち主の手札に戻す。これがNEO進化クリーチャーなら、次の相手のターン中、相手は手札に戻したクリーチャーとコストが同じクリーチャーを召喚できない。': enter(
    { type: 'choose', target: foe(1) },
    when({ type: 'selfIsEvolution' }, { type: 'move', target: chosen, to: 'hand' }, { type: 'numberFromChosen' }, { type: 'turnStatic', static: { type: 'cannotEnter', who: 'opponent', filter: { ...creature, costIsChosenNumber: true } }, untilNextTurn: true }),
    { type: 'conditional', condition: { type: 'not', condition: { type: 'selfIsEvolution' } }, then: [{ type: 'move', target: chosen, to: 'hand' }] },
  ),
  'これがNEO進化クリーチャーなら、そのパワーを+5000し、「W・ブレイカー」を与える。': statics(
    { type: 'powerMod', amount: 5000, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'selfIsEvolution' } },
    { type: 'grantKeyword', keywords: { breaker: 2 }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'selfIsEvolution' } },
  ),
  'コストを支払うかわりに、自分のジョーカーズを４体タップして、この呪文を唱えてもよい。': { altPlays: [{ name: 'ジョーカーズ4体タップ', cost: 0, civilizations: [], condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { ...creature, ...jokers, tapped: false } }, op: '>=', right: 4 }, payFirst: [{ type: 'tap', target: own('battle', 4, { ...creature, ...jokers, tapped: false }) }] }] },
  '自分の山札の上から４枚を見る。その中から１枚ずつ、自分の手札、山札の一番下、マナゾーンに置き、もう１枚を山札の一番上に戻す。': cast(look(4, { mustPick: true, pickTo: 'hand', restTo: 'top', ordered: false, more: [{ pickCount: 1, pickTo: 'deckBottom', mustPick: true }, { pickCount: 1, pickTo: 'mana', mustPick: true }] })),
  'このクリーチャー、または自分のコスト７以上のクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目をマナゾーンに置いてもよい。': on(
    { when: 'onSummon', effects: [optional({ type: 'deckTopTo', count: 1, to: 'mana' })] },
    { when: 'onOtherSummon', who: 'self', filter: { ...creature, minCost: 7, excludeSelf: true }, effects: [optional({ type: 'deckTopTo', count: 1, to: 'mana' })] },
  ),
  '自分の山札の上から１枚目を表向きにし、その後、次のうちいずれか１つを選ぶ。▶表向きにしたカードを自分のマナゾーンに置く。▶表向きにしたカードよりコストが小さい相手のクリーチャーを１体選び、持ち主のマナゾーンに置く。': cast(
    look(1, { pickTo: 'none', restTo: 'top', mustPick: true, ordered: false }),
    { type: 'chooseOne', options: [
      { label: '表向きにしたカードをマナゾーンに置く', effects: [{ type: 'deckTopTo', count: 1, to: 'mana' }] },
      { label: 'コストが小さい相手のクリーチャーをマナゾーンに置く', effects: [{ type: 'move', target: { ...foe(1), maxCostOfChosen: true, chosenCostPlus: -1 }, to: 'mana' }] },
    ] },
  ),
  'このクリーチャーがバトルゾーンに出た時、自分のクリーチャーを１体選ぶ。このターン、そのクリーチャーの各ブレイクの前に、相手のクリーチャーを１体破壊する。': enter({ type: 'choose', target: own('battle', 1, creature) }, { type: 'grantKeyword', target: chosen, keywords: { destroyBeforeBreak: true } }),
  '自分のクリーチャーは、バトルゾーンに出たターン、プレイヤーを攻撃できる。': statics({ type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', filter: creature } }),
  '相手のクリーチャーは、バトルゾーンに出たターン、プレイヤーを攻撃できない。': statics({ type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'opponent', filter: { ...creature, enteredThisTurn: true } } }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を見る。その中からメタリカを１体または呪文を１枚、相手に見せてから手札に加えてもよい。残りを好きな順序で山札の一番下に置く。': enter(look(3, { pickFilter: { anyOf: [{ ...creature, race: 'メタリカ' }, { cardType: 'spell' }] } })),
  '相手のクリーチャーを１体選び、タップする。次の相手のターンのはじめに、そのクリーチャーはアンタップしない。': cast({ type: 'choose', target: foe(1) }, { type: 'tap', target: chosen }, { type: 'skipNextUntap', target: chosen }),
  'この呪文を自分の手札から唱えた後、自分のシールド１つの上に、表向きにして置く。': { keywords: { spellToShieldTop: true } },
  '相手のクリーチャーを１体破壊する。その後、そのクリーチャーのコストと同じ枚数、自分の山札の上から墓地に置く。': cast({ type: 'destroy', target: foe(1) }, { type: 'deckTopTo', count: 0, chosenCost: true, to: 'graveyard' }),
  'バトルゾーンに自分のビートジョッキーが３体以上あれば、このクリーチャーの召喚コストを最大５少なくしてもよい。ただし、コストは０以下にならない。': { condCost: { amount: 5, condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: beat }, op: '>=', right: 3 } } },
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を見る。その中からビートジョッキーを１体バトルゾーンに出してもよい。残りを好きな順序で自分の山札の一番下に置く。このターンの終わりに、そのビートジョッキーを破壊する。': enter(look(3, { pickFilter: beat, pickTo: 'battle', pickEndOfTurn: 'destroy' })),
  'このクリーチャーがバトルゾーンに出た時、あるいは、相手の呪文の効果またはクリーチャーの能力によってこのクリーチャーが自分の手札から捨てられた時、カードを４枚引いてもよい。': on(
    { when: 'onSummon', effects: [{ type: 'draw', count: 4, upTo: true }] },
    { when: 'onSelfMoved', movedFrom: 'hand', movedTo: 'graveyard', duringTurn: 'opponent', effects: [{ type: 'draw', count: 4, upTo: true }] },
  ),
  'このクリーチャーの上に、どの文明のNEOクリーチャーまたは進化クリーチャーを置いてもよい。': { keywords: { anyEvolutionBase: true, anyRaceEvolutionBase: true } },
};
