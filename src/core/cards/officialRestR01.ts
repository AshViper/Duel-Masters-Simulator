// DMR-01・02・03・05（2013〜2014年の商品）で手動が残っていた公式カードの文。BUILT_IN_LINE_DEFS に混ぜる。
// 「このクリーチャーが出た時、〜」のキーは、スペース・チャージの q 能力の本文にも使う。
import { statics, on, enter, cast, creature, foe, mine, mv, may, when, shieldsAtMost, SELF, own, EVENT, psychic, summoned } from './officialRestX';
import type { LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, Keywords, ReplacementAbility, TargetSpec } from './types';

const onAttackJudge = (...then: EffectDef[]) => on({ when: 'onAttack', effects: [{ type: 'gachinko', then }] });
const dreamMates = { who: 'self', zone: 'battle', filter: { cardType: 'creature', race: 'ドリームメイト' } } as const;
const hunter: CardFilter = { ...creature, race: 'ハンター' };
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' };
const pickOwn = (filter: CardFilter = creature): EffectDef => ({ type: 'choose', target: own(1, filter) });
const give = (keywords: Keywords, target: TargetSpec | 'self' = chosen): EffectDef => ({ type: 'grantKeyword', target, keywords });
const power = (amount: number, target: TargetSpec | 'self' = chosen): EffectDef => ({ type: 'powerMod', target, amount });
const ownHas = (filter: CardFilter): Condition => ({ type: 'compare', left: { who: 'self', zone: 'battle', filter: { ...creature, ...filter } }, op: '>=', right: 1 });
const replace = (...replacements: ReplacementAbility[]) => ({ replacements });
/** このクリーチャーか自分の他の filter を出した時 */
const selfOrOtherEnters = (filter: CardFilter, ...effects: EffectDef[]) =>
  on({ when: 'onSummon', effects }, { when: 'onOtherSummon', who: 'self', filter, effects });
/** 「バトルゾーンに自分の〜のクリーチャーがあれば、パワー+n され、シールドをさらにもう1枚ブレイクする」 */
const withCivBoost = (civilization: 'light' | 'fire') =>
  statics(
    { type: 'powerMod', amount: 4000, appliesTo: SELF, condition: ownHas({ civilization }) },
    { type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: SELF, condition: ownHas({ civilization }) },
  );

export const REST_R01: LineDefs = {
  // --- dmr01 ---
  'このクリーチャーが出た時、相手のタップされていないクリーチャーを１体破壊する。': enter({ type: 'destroy', target: foe(1, { ...creature, untapped: true }) }),
  'このクリーチャーが出た時、このターン、このクリーチャーは「パワーアタッカー+5000」を得、シールドをさらにもう１枚ブレイクする。': enter(give({ powerAttacker: 5000, extraBreak: 1 }, 'self')),
  'このクリーチャーが出た時、このターン、次にクリーチャーを召喚する時、そのクリーチャーの召喚コストを１少なくしてもよい。ただし、コストは１より少なくならない。': enter({ type: 'nextSummonDiscount', amount: 1, min: 1 }),
  'このクリーチャーが出た時、このターン、次に自分が呪文を唱える時、その呪文を唱えるコストを最大２少なくしてもよい。ただし、コストは１より少なくならない。': enter({ type: 'nextUseDiscount', amount: 2, min: 1, spellOnly: true }),
  'このクリーチャーが出た時、このターン、バトルゾーンにある自分のクリーチャー１体は「スレイヤー」を得る。': enter(pickOwn(), give({ slayer: true })),
  'このクリーチャーが出た時、このターン、バトルゾーンにある自分のクリーチャー１体はブロックされない。': enter(pickOwn(), give({ unblockable: true })),
  'このクリーチャーが出た時、パワー4000以下の、「ブロッカー」を持つ相手のクリーチャーを１体破壊する。': enter({ type: 'destroy', target: foe(1, { ...creature, maxPower: 4000, hasKeyword: 'blocker' }) }),
  'このクリーチャーが出た時、パワー1000以下の相手のクリーチャーを１体破壊する。': enter({ type: 'destroy', target: foe(1, { ...creature, maxPower: 1000 }) }),
  'このクリーチャーをバトルゾーンに出した時、光または火のカードを１枚、自分のマナゾーンから選ぶ。そのカードを裏向きにして、新しいシールドとして自分のシールドゾーンに加える。': enter(mv(mine('mana', 1, { anyOf: [{ civilization: 'light' }, { civilization: 'fire' }] }), 'shield')),
  '相手のクリーチャーが攻撃する時、自分の山札の上から１枚目を墓地に置く。それが火のカードであれば、パワー4000以下の相手のクリーチャーを１体破壊する。水のカードであれば、カードを１枚引いてもよい。': on({
    when: 'onOtherAttack',
    who: 'opponent',
    effects: [
      { type: 'deckTopTo', count: 1, to: 'graveyard' },
      when({ type: 'chosenMatches', filter: { civilization: 'fire' } }, [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 4000 }) }]),
      when({ type: 'chosenMatches', filter: { civilization: 'water' } }, [{ type: 'draw', count: 1, upTo: true }]),
    ],
  }),
  '自分の山札の上から２枚を裏向きにして、それぞれ別の新しいシールドとして自分のシールドゾーンに加える。': cast({ type: 'deckTopTo', count: 2, to: 'shield' }),
  '次の自分のターンのはじめに、自分のシールドを２枚手札に加える。ただし、その「S・トリガー」は使えない。': cast({ type: 'atNextTurnStart', effects: [mv(mine('shield', 2), 'hand')] }),
  '自分のハンターがバトルに勝った時、自分の山札の上から２枚を見てもよい。そうした場合、そのうちの１枚を自分の手札に加え、もう１枚を山札の一番下に置く。': on({
    when: 'onOtherBattleWin',
    who: 'self',
    filter: hunter,
    optional: true,
    effects: [{ type: 'lookAtTop', count: 2, pickCount: 1, pickAll: true, pickTo: 'hand', restTo: 'deckBottom' }],
  }),
  '自分のシールドが２枚以下の時、このクリーチャーのパワーは+2000され、「ブロッカー」を得る。': statics(
    { type: 'powerMod', amount: 2000, appliesTo: SELF, condition: shieldsAtMost(2) },
    { type: 'grantKeyword', keywords: { blocker: true }, appliesTo: SELF, condition: shieldsAtMost(2) },
  ),
  '次の自分のターンのはじめまで、自分の《ガロウズ・セブ・カイザー》がバトルゾーンを離れる時、かわりにバトルゾーンにとどまる。': cast({
    type: 'turnStatic',
    untilNextTurn: true,
    static: { type: 'turnGrant', appliesTo: { owner: 'self', filter: { nameEquals: 'ガロウズ・セブ・カイザー' } }, replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'stay' }] },
  }),
  '自分の《ガロウズ・セブ・カイザー》がバトルゾーンを離れる時、かわりにこのカードを自分の手札から捨ててもよい。': replace({ event: 'leaveBattle', subject: 'anyOwn', filter: { nameEquals: 'ガロウズ・セブ・カイザー' }, instead: 'discardSelf', fromHand: true }),
  'このクリーチャーまたは自分の他の闇のハンターをバトルゾーンに出した時、バトルゾーンにある相手のクリーチャーを１体選んでもよい。次の相手のターン中、そのクリーチャーは可能であれば攻撃する。': selfOrOtherEnters(
    { ...hunter, civilization: 'darkness' },
    may({ type: 'grantKeyword', target: foe(1, creature), keywords: { mustAttack: true }, untilNextTurn: true }),
  ),
  'このクリーチャーまたは自分の他の光のハンターをバトルゾーンに出した時、バトルゾーンにある相手のクリーチャーを１体選び、タップしてもよい。': selfOrOtherEnters({ ...hunter, civilization: 'light' }, may({ type: 'tap', target: foe(1, creature) })),
  'このクリーチャーまたは自分の他のハンターをバトルゾーンに出した時、相手のクリーチャーを１体破壊してもよい。そうした場合、相手の墓地から進化ではないクリーチャーを１体選ぶ。相手はそれをバトルゾーンに出す。': selfOrOtherEnters(
    hunter,
    may({ type: 'destroy', target: foe(1, creature) }, { type: 'ifChosen', then: [mv({ owner: 'opponent', zone: 'graveyard', count: 1, filter: { ...creature, nonEvolution: true } }, 'battle')] }),
  ),
  'バトルゾーンに自分の光のクリーチャーがあれば、このクリーチャーのパワーは+4000され、シールドをさらにもう１枚ブレイクする。': withCivBoost('light'),
  'バトルゾーンに自分の火のクリーチャーがあれば、このクリーチャーのパワーは+4000され、シールドをさらにもう１枚ブレイクする。': withCivBoost('fire'),
  '相手は、バトルゾーンにある自身のアンタップされているクリーチャーを１体選ぶ。その後、バトルゾーンに自分の光または闇のクリーチャーがあれば、相手はバトルゾーンにある自身のアンタップされているクリーチャーをもう１体選ぶ。選ばれたクリーチャーを相手の手札に戻す。': cast(
    when(
      ownHas({ anyOf: [{ civilization: 'light' }, { civilization: 'darkness' }] }),
      [mv({ ...foe(2, { ...creature, untapped: true }), chooser: 'opponent' }, 'hand')],
      [mv({ ...foe(1, { ...creature, untapped: true }), chooser: 'opponent' }, 'hand')],
    ),
  ),
  '相手のクリーチャーを１体破壊し、そのクリーチャーと同じ名前を持つ相手のクリーチャーをすべて破壊する。': cast({ type: 'choose', target: foe(1, creature) }, { type: 'destroy', target: foe('all', { ...creature, sameNameAsChosen: true }) }),
  'このクリーチャーをバトルゾーンに出した時、そのターン、バトルゾーンにある自分の火のハンター・クリーチャー１体は、アンタップされているクリーチャーを攻撃できる。': enter(pickOwn({ ...hunter, civilization: 'fire' }), give({ attackUntapped: true })),
  'このターン、バトルゾーンにある自分の闇または自然のクリーチャー１体のパワーは+2000され、「W・ブレイカー」を得る。': cast(pickOwn({ anyOf: [{ civilization: 'darkness' }, { civilization: 'nature' }] }), power(2000), give({ breaker: 2 })),
  'このクリーチャーをバトルゾーンに出した時、相手は自身の手札から２枚カードを選び、すべてのプレイヤーに見せる。そのうちの１枚を選び、相手に捨てさせる。': enter(
    { type: 'choose', target: { owner: 'opponent', zone: 'hand', count: 2, chooser: 'opponent' }, reveal: true },
    mv({ owner: 'opponent', zone: 'hand', count: 1, ref: 'chosen', refPick: true }, 'graveyard'),
  ),
  'バトルゾーンに相手の「ブロッカー」を持つクリーチャーがあれば、このクリーチャーを召喚するコストは最大３少なくなる。ただしコストは１より少なくならない)': statics({
    type: 'costMod',
    amount: -3,
    minCost: 1,
    appliesTo: SELF,
    condition: { type: 'compare', left: { who: 'opponent', zone: 'battle', filter: { ...creature, hasKeyword: 'blocker' } }, op: '>=', right: 1 },
  }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から５枚を見る。その中からクリーチャーを１体選び、すべてのプレイヤーに見せてから手札に加えてもよい。その後、残りを好きな順序で山札の一番下に置く。': enter({ type: 'lookAtTop', count: 5, pickCount: 1, pickFilter: creature, pickTo: 'hand', restTo: 'deckBottom' }),
  'このクリーチャーが攻撃してバトルに勝った時、このクリーチャーをアンタップし、相手のシールドを１枚選ぶ。相手はそのシールドを自身の手札に加える。': on({
    when: 'onBattleWin',
    condition: { type: 'selfAttacking' },
    effects: [{ type: 'selfAction', action: 'untap' }, mv({ owner: 'opponent', zone: 'shield', count: 1 }, 'hand')],
  }),
  'このクリーチャーは、タップされていないサイキック・クリーチャーを攻撃できる。': { keywords: { attackUntappedFilter: { typeLabelIncludes: 'サイキック' } } },
  'このクリーチャーが攻撃する時、自分のマナゾーンにあるカードの枚数以下のコストを持つ、進化ではないハンター・クリーチャーを１体、自分のマナゾーンから選んでもよい。それをバトルゾーンに出す。': on({
    when: 'onAttack',
    effects: [mv(mine('mana', 1, { ...hunter, nonEvolution: true, maxCostCount: { who: 'self', zone: 'mana' } }, { upTo: true }), 'battle')],
  }),

  // --- dmr02 ---
  'このクリーチャーが出た時、相手はバトルゾーンにある自身のクリーチャーを１体選び、持ち主のマナゾーンに置く。': enter(mv({ ...foe(1, creature), chooser: 'opponent' }, 'mana')),
  'このクリーチャーが出た時、自分のシールドを１枚、手札に加える。ただし、その「Ｓ・トリガー」は使えない。その後、自分の手札を１枚裏向きにして、新しいシールドとして自分のシールドゾーンに加える。': enter(mv(mine('shield', 1), 'hand'), mv(mine('hand', 1), 'shield')),
  'このクリーチャーが出た時、このターン、バトルゾーンにある自分のクリーチャー１体はシールドをさらに１枚ブレイクする。': enter(pickOwn(), give({ extraBreak: 1 })),
  '自分のハンターがバトルに負けて破壊される時、墓地に置くかわりにバトルゾーンにとどまる。': replace({ event: 'destroyed', inBattle: true, subject: 'anyOwn', filter: hunter, instead: 'stay' }),
  'このクリーチャーがバトルに負けて破壊される時、墓地に置くかわりにバトルゾーンにとどまる。': replace({ event: 'destroyed', inBattle: true, subject: 'self', instead: 'stay' }),
  '相手の呪文の効果または相手のクリーチャーの能力によって、このクリーチャーが自分の手札から捨てられる時、墓地に置くかわりにバトルゾーンに出してもよい。': { keywords: { discardToBattle: 'may', discardToBattleCause: 'opponentEffect' } },
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から５枚を見る。その中から《アクア・アタック》《アクア・カスケード》いずれか、あるいは両方を１枚ずつ、バトルゾーンに出してもよい。その後、残りを好きな順序で自分の山札の一番下に置く。': enter({
    type: 'lookAtTop',
    count: 5,
    pickCount: 1,
    pickFilter: { nameEquals: 'アクア・アタック' },
    pickTo: 'battle',
    more: [{ pickCount: 1, pickFilter: { nameEquals: 'アクア・カスケード' }, pickTo: 'battle' }],
    restTo: 'deckBottom',
  }),
  '自分のターンのはじめに、自分の山札の上から１枚目を墓地に置く。そのカードが進化ではないハンター・クリーチャーであれば、このクリーチャーを破壊して、そのハンターをバトルゾーンに出す。': on({
    when: 'onTurnStart',
    who: 'self',
    effects: [
      { type: 'deckTopTo', count: 1, to: 'graveyard' },
      when({ type: 'chosenMatches', filter: { ...hunter, nonEvolution: true } }, [{ type: 'selfAction', action: 'destroy' }, mv({ owner: 'self', zone: 'graveyard', count: 'all', ref: 'chosen' }, 'battle')]),
    ],
  }),
  'このクリーチャーが破壊される時、墓地に置くかわりに光のクリーチャーを１体、自分の手札から捨ててもよい。': replace({ event: 'destroyed', subject: 'self', instead: 'payCards', pay: { from: 'hand', count: 1, filter: { ...creature, civilization: 'light' }, to: 'graveyard' } }),
  '相手のクリーチャーは、可能であればブロックする。': statics({ type: 'grantKeyword', keywords: { mustBlock: true }, appliesTo: { owner: 'opponent', filter: creature } }),
  'バトルゾーンにある相手のクリーチャーを１体選ぶ。バトルゾーンに自分の水または火のクリーチャーがあれば、このターン、選んだクリーチャーのパワーは-4000される。なければ、そのパワーは-2000される。': cast(
    { type: 'choose', target: foe(1, creature) },
    when(ownHas({ anyOf: [{ civilization: 'water' }, { civilization: 'fire' }] }), [power(-4000)], [power(-2000)]),
  ),
  'このクリーチャーが攻撃する時、バトルゾーンにある自分のタップされているクリーチャー１体につき、相手のシールドをひとつ選ぶ。相手は選ばれたシールドを自身の手札に加える。': on({
    when: 'onAttack',
    effects: [{ type: 'repeat', per: { who: 'self', zone: 'battle', filter: { ...creature, tapped: true } }, unit: 1, effects: [mv({ owner: 'opponent', zone: 'shield', count: 1 }, 'hand')] }],
  }),
  'バトルゾーンにあるクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーは+5000され、相手プレイヤーを攻撃できない。': cast(
    { type: 'choose', target: { owner: 'any', zone: 'battle', count: 1, filter: creature } },
    power(5000),
    give({ cannotAttackPlayers: true }),
  ),
  'バトルゾーンにある相手のクリーチャーを１体選ぶ。バトルゾーンに自分の光または闇のクリーチャーがあれば、選んだクリーチャーを持ち主の山札の一番上に置く。なければ、それを持ち主の手札に戻す。': cast(
    { type: 'choose', target: foe(1, creature) },
    when(ownHas({ anyOf: [{ civilization: 'light' }, { civilization: 'darkness' }] }), [mv(chosen, 'deckTop')], [mv(chosen, 'hand')]),
  ),
  '自分の、サイキック・クリーチャー以外のクリーチャーを１体破壊してもよい。そうした場合、コスト５以下の闇のサイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出す。': cast(
    may(
      { type: 'destroy', target: own(1, { ...creature, not: { typeLabelIncludes: 'サイキック' } }) },
      { type: 'ifChosen', then: [mv(mine('hyperspatial', 1, { ...creature, civilization: 'darkness', maxCost: 5, typeLabelIncludes: 'サイキック' }), 'battle')] },
    ),
  ),
  'バトルゾーンに自分の闇または自然のクリーチャーがあれば、相手のパワー7000以下のクリーチャーを１体破壊する。なければ、相手のパワー4000以下のクリーチャーを1体破壊する。': cast(
    when(
      ownHas({ anyOf: [{ civilization: 'darkness' }, { civilization: 'nature' }] }),
      [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 7000 }) }],
      [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 4000 }) }],
    ),
  ),
  'バトルゾーンに自分の光または火のクリーチャーがあれば、バトルゾーンにある相手のクリーチャーを１体選び、持ち主のマナゾーンに置く。なければ、バトルゾーンにある相手のタップされているクリーチャーを1体選び、持ち主のマナゾーンに置く。': cast(
    when(
      ownHas({ anyOf: [{ civilization: 'light' }, { civilization: 'fire' }] }),
      [mv(foe(1, creature), 'mana')],
      [mv(foe(1, { ...creature, tapped: true }), 'mana')],
    ),
  ),
  'このクリーチャーが攻撃する時、バトルゾーンにある自分のタップされているクリーチャーの数よりコストが小さい相手のクリーチャーを１体、バトルゾーンから選ぶ。選んだクリーチャーを相手のマナゾーンに置く。': on({
    when: 'onAttack',
    effects: [mv(foe(1, { ...creature, maxCostCount: { who: 'self', zone: 'battle', filter: { ...creature, tapped: true } }, maxCostStrict: true }), 'mana')],
  }),
  // --- dmr03 ---
  '自分の《GF隊中佐 爆音のジャック》がバトルに勝った時、このクリーチャーを自分の手札からバトルゾーンに出してもよい。': { handTriggers: [{ when: 'ownBattleWin', filter: { nameEquals: 'GF隊中佐 爆音のジャック' } }] },
  '自分の《GF隊少尉 飛剣のエース》がバトルに勝った時、このクリーチャーを自分の手札からバトルゾーンに出してもよい。': { handTriggers: [{ when: 'ownBattleWin', filter: { nameEquals: 'GF隊少尉 飛剣のエース' } }] },
  '自分のクリーチャーがバトルに勝った時、このクリーチャーを自分の手札からバトルゾーンに出してもよい。': { handTriggers: [{ when: 'ownBattleWin', filter: creature }] },
  'このクリーチャーまたは自分の他のクリーチャーをバトルゾーンに出した時、バトルゾーンにある別のクリーチャーを１体選んでもよい。そうした場合、その２体はバトルする。': on(
    { when: 'onSummon', effects: [{ type: 'fight', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, filter: { ...creature, excludeSelf: true } } }] },
    { when: 'onOtherSummon', who: 'self', filter: creature, effects: [{ type: 'fight', fighter: 'event', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, filter: creature, exceptEvent: true } }] },
  ),
  '自分の、サイキックではないクリーチャーが破壊された時、コスト７以下の光、闇、火いずれかのエイリアン・サイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出してもよい。': on(
    ...(['onDestroyed', 'onOtherDestroyed'] as const).map((w) => ({
      when: w,
      who: 'self' as const,
      filter: { ...creature, not: { typeLabelIncludes: 'サイキック' } },
      effects: [mv(mine('hyperspatial', 1, { ...creature, race: 'エイリアン', maxCost: 7, typeLabelIncludes: 'サイキック', anyOf: [{ civilization: 'light' as const }, { civilization: 'darkness' as const }, { civilization: 'fire' as const }] }, { upTo: true }), 'battle')],
    })),
  ),
  'このクリーチャーが出た時、ターンの終わりに、バトルゾーンにあるクリーチャーを１体アンタップする。': enter({ type: 'atTurnEnd', effects: [{ type: 'untap', target: { owner: 'any', zone: 'battle', count: 1, filter: creature } }] }),
  'このクリーチャーが出た時、このターン、自分のクリーチャーをバトルゾーンに出した時、そのクリーチャーは「スピードアタッカー」と「パワーアタッカー+2000」を得る。': enter({
    type: 'turnStatic',
    static: { type: 'turnTrigger', ability: { when: 'onOtherSummon', who: 'self', filter: creature, effects: [give({ speedAttacker: true, powerAttacker: 2000 }, EVENT)] } },
  }),
  'このクリーチャーが出た時、このターン、バトルゾーンにある自分のクリーチャー１体は「パワーアタッカー+4000」を得、シールドをさらに１枚ブレイクする。': enter(pickOwn(), give({ powerAttacker: 4000, extraBreak: 1 })),
  'このクリーチャーが出た時、自分の山札の上から２枚を見る。その中からクリーチャーを１体見せ、手札に加えてもよい。その後、残りを好きな順序で山札の一番下に置く。': enter({ type: 'lookAtTop', count: 2, pickCount: 1, pickFilter: creature, pickTo: 'hand', restTo: 'deckBottom' }),
  'このクリーチャーが出た時、このターン中、次に召喚するクリーチャーのコストを最大２少なくする。ただし、コストは１より少なくならない。': enter({ type: 'nextSummonDiscount', amount: 2, min: 1 }),
  'バトルゾーンにある自分の、進化ではないクリーチャーを１体選んで裏向きにし、新しいシールドとして自分のシールドゾーンに加える。加えたカードが闇または火のクリーチャーであれば、カードを１枚引いてもよい。': cast(
    mv(own(1, { ...creature, nonEvolution: true }), 'shield'),
    when({ type: 'chosenMatches', filter: { ...creature, anyOf: [{ civilization: 'darkness' }, { civilization: 'fire' }] } }, [{ type: 'draw', count: 1, upTo: true }]),
  ),
  'このクリーチャーが破壊される時、かわりに光のカードを１枚、自分の手札から捨ててもよい。': replace({ event: 'destroyed', subject: 'self', instead: 'payCards', pay: { from: 'hand', count: 1, filter: { civilization: 'light' }, to: 'graveyard' } }),
  'このクリーチャーが破壊される時、墓地に置くかわりに新しいシールドとして自分のシールドゾーンに加える。': replace({ event: 'destroyed', subject: 'self', instead: 'toShield' }),
  'このターン、バトルゾーンにある自分のクリーチャーはすべて「パワーアタッカー+2000」を得、ブロックされない。': cast(give({ powerAttacker: 2000, unblockable: true }, own('all'))),
  '相手のサイキック・クリーチャーは、プレイヤーに攻撃できない。': statics({ type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'opponent', filter: psychic } }),

  // --- dmr05 ---
  'このクリーチャーを召喚してバトルゾーンに出した時、自分のマナゾーンまたは墓地から好きな数のクリーチャーをコストの合計が７になるように選び、バトルゾーンに出す。': on({
    when: 'onSummon',
    condition: summoned,
    effects: [mv({ owner: 'self', zone: 'mana', extraZones: ['graveyard'], count: 40, upTo: true, minTotalCost: 7, maxTotalCost: 7, filter: creature }, 'battle')],
  }),
  'このクリーチャーが攻撃する時、相手とガチンコ・ジャッジする。自分が勝ったら、「ブロッカー」を持つクリーチャーが出るまで自分の山札の上からカードをすべてのプレイヤーに見せ、そのクリーチャーをバトルゾーンに出してもよい。その後山札をシャッフルする。': onAttackJudge({ type: 'revealUntil', filter: { ...creature, hasKeyword: 'blocker' }, count: 1, mayPut: true, to: 'battle', restTo: 'shuffle' }),
  'このクリーチャーが攻撃する時、相手とガチンコ・ジャッジする。自分が勝ったら、そのターン、このクリーチャーのパワーはバトルゾーンにある自分のドリームメイト１体につき+4000され、シールドをさらに１枚ブレイクする。': onAttackJudge(
    { type: 'powerMod', target: 'self', amount: 4000, perCount: dreamMates },
    { type: 'repeat', per: dreamMates, unit: 1, effects: [give({ extraBreak: 1 }, 'self')] },
  ),
  'このクリーチャーが攻撃する時、相手とガチンコ・ジャッジする。自分が勝ったら、このターンの終わりにバトルゾーンにある自分のクリーチャーをすべてアンタップする。': onAttackJudge({ type: 'atTurnEnd', effects: [{ type: 'untap', target: own('all') }] }),
  'このクリーチャーが攻撃する時、自分が負けるか中止するまで、相手とガチンコ・ジャッジする。こうして自分が勝つたび、そのターン、このクリーチャーのパワーは+6000され、シールドをさらに１枚ブレイクし、相手は自身の「ブロッカー」を持つクリーチャーを１体選んで破壊する。': on({
    when: 'onAttack',
    effects: [{ type: 'gachinkoRepeat', per: 'each', effects: [power(6000, 'self'), give({ extraBreak: 1 }, 'self'), { type: 'destroy', target: { ...foe(1, { ...creature, hasKeyword: 'blocker' }), chooser: 'opponent' } }] }],
  }),
  'このクリーチャーをバトルゾーンに出した時、またはこのクリーチャーが攻撃する時、ドラゴン・ゾンビまたはコスト７以上のクリーチャーを１体、自分の墓地から手札に戻してもよい。そうした場合、相手のコスト６以下のクリーチャーを１体破壊する。': on(
    ...(['onSummon', 'onAttack'] as const).map((w) => ({
      when: w,
      effects: [
        mv(mine('graveyard', 1, { ...creature, anyOf: [{ race: 'ドラゴン・ゾンビ' }, { minCost: 7 }] }, { upTo: true }), 'hand'),
        { type: 'ifChosen' as const, then: [{ type: 'destroy' as const, target: foe(1, { ...creature, maxCost: 6 }) }] },
      ],
    })),
  ),
  '自分の他のガーディアンが破壊される時、墓地に置くかわりにこのクリーチャーの下に置いてもよい。': replace({ event: 'destroyed', subject: 'otherOwn', filter: { ...creature, race: 'ガーディアン' }, instead: 'underSource' }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から３枚をすべてのプレイヤーに見せる。その中からリキッド・ピープルをすべて手札に加え、残りを好きな順序で自分の山札の上に戻す。': enter({ type: 'revealTopAll', count: 3, filter: { race: 'リキッド・ピープル' }, to: 'hand', restTo: 'top' }),
  'このクリーチャーが破壊される時、かわりにサイバーを３体、自分の墓地から山札に加えてシャッフルしてもよい。': replace({ event: 'destroyed', subject: 'self', instead: 'payCards', pay: { from: 'graveyard', count: 3, filter: { ...creature, race: 'サイバー' }, to: 'deckShuffle' } }),
  'このクリーチャーがバトルに勝った時、そのターン、バトルゾーンにある自分のクリーチャーすべてはタップされていないクリーチャーを攻撃できる。': on({ when: 'onBattleWin', effects: [give({ attackUntapped: true }, own('all'))] }),
  'このクリーチャーがタップされていて、相手のクリーチャーが攻撃する時、そのクリーチャーは可能であればこのクリーチャーを攻撃する。': statics({ type: 'grantKeyword', keywords: { attackLure: true }, appliesTo: SELF, condition: { type: 'selfTapped' } }),
  '自分のターンのはじめに、バトルゾーンにある他のクリーチャーを１体選ぶ。そのクリーチャーとこのクリーチャーを持ち主の手札に戻す。': on({
    when: 'onTurnStart',
    who: 'self',
    effects: [mv({ owner: 'any', zone: 'battle', count: 1, filter: { ...creature, excludeSelf: true } }, 'hand'), { type: 'selfAction', action: 'toHand' }],
  }),
  'バトルゾーンにある相手の進化ではないクリーチャーを１体選び、裏向きにし、新しいシールドとして持ち主のシールドゾーンに加える。その後、相手のシールドをひとつ選び、相手はそれを手札に加える。': cast(mv(foe(1, { ...creature, nonEvolution: true }), 'shield'), mv({ owner: 'opponent', zone: 'shield', count: 1 }, 'hand')),
  '自分の手札を１枚見せる。そのカードのコストと同じ枚数のカードを引く。': cast({ type: 'choose', target: mine('hand', 1), reveal: true }, { type: 'repeat', per: 'chosenCost', unit: 1, effects: [{ type: 'draw', count: 1 }] }),
  'このクリーチャーのパワーは、バトルゾーンにある自分の他の《跳箱男》１体につき+3000され、シールドをさらに１枚ブレイクする。': statics(
    { type: 'powerMod', amount: 3000, appliesTo: SELF, perCount: { who: 'self', zone: 'battle', filter: { ...creature, nameEquals: '跳箱男', excludeSelf: true } } },
    { type: 'breakerBonus', amount: 1, unit: 1, perCount: { who: 'self', zone: 'battle', filter: { ...creature, nameEquals: '跳箱男', excludeSelf: true } } },
  ),
  'バトルゾーンにある自分のヒューマノイドはすべて「パワーアタッカー+3000」を得、攻撃されない。': statics({ type: 'grantKeyword', keywords: { powerAttacker: 3000, cannotBeAttacked: true }, appliesTo: { owner: 'self', filter: { ...creature, race: 'ヒューマノイド' } } }),
  'このターン、バトルゾーンにある自分のドリームメイトすべてのパワーは、バトルゾーンにある自分のドリームメイト１体につき+2000される。': cast({ type: 'powerMod', target: own('all', { ...creature, race: 'ドリームメイト' }), amount: 2000, perCount: dreamMates }),
  '相手のサイキック・クリーチャーがバトルゾーンにある時、このクリーチャーのパワーは+15000される。': statics({ type: 'powerMod', amount: 15000, appliesTo: SELF, condition: { type: 'compare', left: { who: 'opponent', zone: 'battle', filter: psychic }, op: '>=', right: 1 } }),
  '相手の呪文を唱えるコストは、相手の墓地にある呪文１枚につき１多くなる。': statics({ type: 'costMod', amount: 1, appliesTo: { owner: 'opponent', filter: { cardType: 'spell' } }, perCount: { who: 'opponent', zone: 'graveyard', filter: { cardType: 'spell' } } }),
  '相手の呪文またはクリーチャーの能力によって、このクリーチャーが自分の手札から捨てられる時、墓地に置くかわりにバトルゾーンに出してもよい。': { keywords: { discardToBattle: 'may', discardToBattleCause: 'opponentEffect' } },
  'コスト７以上の手札を１枚、相手に見せてもよい。そうした場合、カードを１枚引く。': cast({ type: 'choose', target: mine('hand', 1, { minCost: 7 }, { upTo: true }), reveal: true }, { type: 'ifChosen', then: [{ type: 'draw', count: 1 }] }),
  'このクリーチャーが攻撃する時、そのターン、バトルゾーンにある自分の他のクリーチャー１体はブロックされない。': on({ when: 'onAttack', effects: [pickOwn({ ...creature, excludeSelf: true }), give({ unblockable: true })] }),
  'このクリーチャーはコスト６以下のクリーチャーに攻撃されない。': { keywords: { notAttackedBy: { ...creature, maxCost: 6 } } },
  'このクリーチャーは、コスト６以下のクリーチャーにブロックされない。': { keywords: { unblockableBy: { ...creature, maxCost: 6 } } },
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにあるクリーチャーを１体選ぶ。そのターン、そのクリーチャーのパワーは+4000され、相手プレイヤーを攻撃できない。': enter({ type: 'choose', target: { owner: 'any', zone: 'battle', count: 1, filter: creature } }, power(4000), give({ cannotAttackPlayers: true })),
  '自分のシールドを1つ、相手に選ばせる。そのシールドを自分の手札に加えてもよい。': cast(may(mv({ ...mine('shield', 1), chooser: 'opponent' }, 'hand'))),
};
