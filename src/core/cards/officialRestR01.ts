// DMR-01・02・03・05（2013〜2014年の商品）で手動が残っていた公式カードの文。BUILT_IN_LINE_DEFS に混ぜる。
// 「このクリーチャーが出た時、〜」のキーは、スペース・チャージの q 能力の本文にも使う。
import { statics, on, enter, cast, creature, foe, mine, mv, may, when, shieldsAtMost, SELF, own } from './officialRestX';
import type { LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, Keywords, ReplacementAbility, TargetSpec } from './types';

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
    mv({ owner: 'opponent', zone: 'hand', count: 1, ref: 'chosen' }, 'graveyard'),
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
};
