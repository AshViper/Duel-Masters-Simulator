// 手動が残っていた公式カードの文（rp08）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, Keywords, Quantity, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const when = (condition: Condition, ...then: EffectDef[]): EffectDef => ({ type: 'conditional', condition, then });
const not = (condition: Condition): Condition => ({ type: 'not', condition });
const count = (left: Omit<Quantity, 'who'>, op: '>=' | '<=', right: number): Condition => ({ type: 'compare', left: { who: 'self', ...left } as Quantity, op, right });
const foeHasMore = (zone: 'hand' | 'battle', filter?: CardFilter): Condition => ({ type: 'compare', left: { who: 'opponent', zone, filter }, op: '>', right: { who: 'self', zone, filter } });
const creature: CardFilter = { cardType: 'creature' };
const own = (n: number, filter: CardFilter = creature): TargetSpec => ({ owner: 'self', zone: 'battle', count: n, filter });
const foe = (n: number, filter: CardFilter = creature): TargetSpec => ({ owner: 'opponent', zone: 'battle', count: n, filter });
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' };
const self = { owner: 'self' as const, onlySelf: true };
const selfKeyword = (keywords: Keywords, condition: Condition): LineDef => statics({ type: 'grantKeyword', keywords, appliesTo: self, condition });
const topToShield: EffectDef = { type: 'deckTopTo', count: 1, to: 'shield' };
const crest: CardFilter = { cardType: 'spell', race: '裁きの紋章' };
/** G・G・G：自分の手札が1枚以下なら */
const ggg = count({ zone: 'hand' }, '<=', 1);

const destinia = enter(
  when(
    count({ zone: 'mana', filter: { multicolor: true } }, '>=', 4),
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 'all' }, to: 'deckBottom' },
    { type: 'shuffleDeck' },
    { type: 'draw', count: 4 },
    { type: 'foePicksMyHand', count: 1 },
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, ref: 'chosen', refPick: true, upTo: true, filter: creature }, to: 'battle' },
  ),
);

export const REST_M: LineDefs = {
  '自分のシールドゾーンにカードが置かれた時、相手のクリーチャーを１体選び、タップする。次の相手のターンのはじめに、それはアンタップしない。': on({
    when: 'onShieldAdded',
    who: 'self',
    effects: [{ type: 'tap', target: foe(1) }, { type: 'grantKeyword', target: chosen, keywords: { noUntap: true }, untilNextTurn: true }],
  }),
  '自分の山札の上から１枚目を裏向きにして、新しいシールドとして自分のシールドゾーンに置く。': cast(topToShield),
  'このクリーチャーがバトルゾーンまたは自分のシールドゾーンに表向きであれば、自分の裁きの紋章を持つ呪文を唱えるコストを１少なくする。ただし、コストは０以下にならない。': statics({ type: 'costMod', amount: -1, minCost: 1, appliesTo: { owner: 'self', filter: crest }, inShield: true }),
  '自分の裁きの紋章を持つ呪文を唱えた時、このクリーチャーがバトルゾーンまたは自分のシールドゾーンに表向きであれば、カードを１枚引いてもよい。': on({ when: 'onSpellCast', who: 'self', filter: crest, optional: true, effects: [{ type: 'draw', count: 1 }] }),
  'このクリーチャーが破壊された時、自分のシールド１つの上に表向きにして置く。（そのシールドの束は１つと数える）': on({ when: 'onDestroyed', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, ref: 'event' }, to: 'shieldTop' }] }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札をシャッフルする。その後、上から３枚を表向きにし、その中の呪文をすべて、このクリーチャーの下に置く。残りを墓地に置く。': enter({ type: 'revealSpellsUnderSelf', count: 3 }),
  'このクリーチャーを召喚する時、自分の手札を２枚捨ててもよい。そうしたら、このクリーチャーの召喚コストを３少なくする。': {
    altPlays: [{ name: '手札を2枚捨てて召喚コストを3少なくする', reduce: 3, condition: count({ zone: 'hand' }, '>=', 3), payFirst: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 2, filter: { excludeSelf: true } }, to: 'graveyard' }] }],
  },
  '自分のクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにする。それがビートジョッキーまたはドラゴンで、コストが攻撃しているクリーチャーのコスト以下なら、バトルゾーンに出す。それ以外なら、自分の山札の一番下に置く。': on(
    ...(['onAttack', 'onOtherAttack'] as const).map((w): TriggeredAbility => ({
      when: w,
      who: 'self',
      effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickTo: 'battle', pickFilter: { ...creature, races: ['ビートジョッキー', 'ドラゴン'], subjectRel: { stat: 'cost', cmp: 'le' } }, restTo: 'deckBottom' }],
    })),
  ),
  'このクリーチャーがバトルに勝った時、相手のクリーチャーを２体まで選び、持ち主のマナゾーンに置いてもよい。こうして相手のマナゾーンに置いたクリーチャー１体につき、自分のマナゾーンにあるクリーチャーを１体相手が選び、自分がバトルゾーンに出す。': on({
    when: 'onBattleWin',
    effects: [
      { type: 'move', target: { ...foe(2), upTo: true }, to: 'mana' },
      { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, chooser: 'opponent', filter: creature }, to: 'battle' }] },
    ],
  }),
  '相手は自身のターン中、マナゾーンのカードをタップして召喚しなければ、クリーチャーをバトルゾーンに出せない。': statics({ type: 'cannotEnter', who: 'opponent', ownTurnOnly: true, freeOnly: true, filter: creature }),
  'マナ武装 ４：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンに多色カードが４枚以上あれば、自分の手札を山札に加えてシャッフルし、カードを４枚引き、その後、相手に自分の手札を１枚見ないで選ばせてから、それを見せる。それがクリーチャーなら、バトルゾーンに出してもよい。': destinia,
  'このクリーチャーがバトルゾーンに出た時または破壊された時、自分の山札の上から１枚目を見る。それが「ブロッカー」を持つクリーチャーなら、バトルゾーンに出してもよい。出さないなら、手札に加える。': on(
    ...(['onSummon', 'onDestroyed'] as const).map((w): TriggeredAbility => ({ when: w, effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'battle', pickFilter: { ...creature, hasKeyword: 'blocker' }, restTo: 'hand' }] })),
  ),
  'クリーチャーを自分の手札から捨てた時、そのターン、このクリーチャーはパワーを+6000され、シールドをさらに１つブレイクする。': on({
    when: 'onDiscard',
    who: 'self',
    filter: creature,
    effects: [{ type: 'powerMod', target: 'self', amount: 6000 }, { type: 'grantKeyword', target: 'self', keywords: { extraBreak: 1 } }],
  }),
  '呪文を自分の手札から捨てた時、相手のクリーチャーを１体選ぶ。そのターン、そのクリーチャーのパワーは－6000される。': on({ when: 'onDiscard', who: 'self', filter: { cardType: 'spell' }, effects: [{ type: 'powerMod', target: foe(1), amount: -6000 }] }),
  // 「攻撃する前ならいつでも」：カードを使えるのはメインステップだけなので、期限は自然に守られる
  'G・G・G：自分の手札が１枚以下なら、自分の山札の上から１枚目を見てもよい。自分のターン中、攻撃する前ならいつでも、そのカードがクリーチャーなら召喚してもよい。それが呪文なら唱えてもよい。（コストは支払う）': statics({ type: 'summonFromZone', zone: 'deck', anyCard: true, filter: { anyOf: [creature, { cardType: 'spell' }] }, condition: ggg }),
  'このクリーチャーがバトルゾーンに出た時、相手のクリーチャーを２体選び、持ち主のマナゾーンに置く。それらの「このクリーチャーがバトルゾーンに出た時」で始まる能力をすべて、自分のクリーチャーであるかのように使ってもよい。': enter(
    { type: 'move', target: foe(2), to: 'mana' },
    { type: 'useAbilityOf', when: 'onSummon', all: true, target: { ...chosen, zone: 'mana', anyZone: true } },
  ),
  '自分が呪文を唱えた時、それ以下のコストを持つ光のクリーチャーを１体、自分の手札からバトルゾーンに出してもよい。': on({
    when: 'onSpellCast',
    who: 'self',
    effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { ...creature, civilization: 'light', subjectRel: { stat: 'cost', cmp: 'le' } } }, to: 'battle' }],
  }),
  '自分の他のアンタップしているクリーチャーを２体タップしなければ、このクリーチャーは攻撃できない。': { keywords: { tapOthersToAttack: 2 } },
  '自分の山札の上から２枚を見る。そのうちの１枚を裏向きのまま、新しいシールドとして自分のシールドゾーンに置き、もう１枚を表向きにしてその上に置く。（そのシールドの束は１つと数える）': cast({ type: 'topTwoAsShield' }),
  '相手の墓地にあるカードは、墓地を離れない。': statics({ type: 'graveLocked', who: 'opponent' }),
  '自分のクリーチャーが攻撃する時、このカードが自分のシールドゾーンで表向きなら、光のコスト５以下のクリーチャーを１体、自分の手札からバトルゾーンに出してもよい。そうしなければ、カードを１枚引く。': on({
    when: 'onOtherAttack',
    who: 'self',
    effects: [
      { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { ...creature, civilization: 'light', maxCost: 5 } }, to: 'battle' },
      { type: 'ifChosen', then: [], else: [{ type: 'draw', count: 1 }] },
    ],
  }),
  'このターン、自分が呪文を２枚以上唱えていなければ、このクリーチャーは攻撃できない。': selfKeyword({ cannotAttack: true }, not({ type: 'turnTally', what: 'spells', who: 'self', min: 2 })),
  'このクリーチャーがバトルゾーンに出た時、相手の手札の枚数が自分より多ければ、相手は自身の手札を２枚選び、捨てる。': enter(when(foeHasMore('hand'), { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 2, chooser: 'owner' }, to: 'graveyard' })),
  'このクリーチャーがバトルゾーンに出た時、バトルゾーンにある相手のクリーチャーの数が自分より多ければ、相手は自身のクリーチャーを２体選び、破壊する。': enter(when(foeHasMore('battle', creature), { type: 'destroy', target: { ...foe(2), chooser: 'owner' } })),
  'このターン、他のクリーチャーが２体以上攻撃していなければ、このクリーチャーは攻撃できない。': selfKeyword({ cannotAttack: true }, not({ type: 'turnTally', what: 'attacks', who: 'self', min: 2 })),
  '自分の山札の上から３枚を見る。その中からコスト３以下のクリーチャーをすべてバトルゾーンに出す。残りをすべて、好きな順序で山札の一番下に置く。': cast({ type: 'lookAtTop', count: 3, pickCount: 3, pickAll: true, pickFilter: { ...creature, maxCost: 3 }, pickTo: 'battle', restTo: 'deckBottom' }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を見る。それがクリーチャーなら召喚してもよい。それが呪文なら唱えてもよい。（コストは支払う）': enter({ type: 'payTopCard' }),
  // 前の文で1体破壊した後に解決する。残りをすべて破壊すれば「1体のかわりにすべて」と同じになる
  'G・G・G：自分の手札が１枚以下なら、相手のパワー5000以下のクリーチャーを、１体のかわりにすべて破壊する。': cast(when(ggg, { type: 'destroy', target: { ...foe(1, { ...creature, maxPower: 5000 }), count: 'all' } })),
  '自分の他のグランセクトがバトルゾーンを離れる時、かわりにこのクリーチャーをタップしてもよい。': {
    replacements: [{ event: 'leaveBattle', subject: 'otherOwn', filter: { ...creature, race: 'グランセクト' }, instead: 'tapSource', optional: true, condition: { type: 'selfMatches', filter: { untapped: true } } }],
  },
  'このターン中に自分のシールドゾーンにカードが置かれていなければ、このクリーチャーは相手プレイヤーを攻撃できない。': selfKeyword({ cannotAttackPlayers: true }, not({ type: 'shieldAddedThisTurn', who: 'self' })),
  '相手のターンの終わりに、このカードが自分のシールドゾーンに表向きであり、このターン、クリーチャーが攻撃していなければ、自分の山札の上から１枚目を裏向きにして、新しいシールドとして自分のシールドゾーンに置いてもよい。': on({
    when: 'onTurnEnd',
    who: 'opponent',
    optional: true,
    condition: not({ type: 'turnTally', what: 'attacks', who: 'opponent', min: 1 }),
    effects: [topToShield],
  }),
  '相手のクリーチャーが、バトルゾーンに出たターンに攻撃する時、自分はカードを２枚引いてもよい。': on({ when: 'onOtherAttack', who: 'opponent', filter: { enteredThisTurn: true }, optional: true, effects: [{ type: 'draw', count: 2 }] }),
  '自分のムートピアまたはムーゲッツが破壊される時、墓地に置くかわりに自分の手札に戻してもよい。': { replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: { ...creature, races: ['ムートピア', 'ムーゲッツ'] }, instead: 'toHand', optional: true }] },
  'このターン、自分のクリーチャー１体はブロックされず、相手がクリーチャーを選ぶ時、そのクリーチャーを選べない。': cast({ type: 'grantKeyword', target: own(1), keywords: { unblockable: true, untargetable: true } }),
  // 前の文は「かわりに」でなくなるので、G・G・G の時は使わない
  '自分のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーを+2000する。その後、相手のクリーチャーを１体選び、その２体をバトルさせる。': cast(
    when(
      not({ type: 'and', conditions: [ggg, { type: 'selfMatches', filter: { nameIncludes: 'ゴゴゴ' } }] }),
      { type: 'powerMod', target: own(1), amount: 2000 },
      { type: 'fight', fighter: 'chosen', target: foe(1) },
    ),
  ),
  'G・G・G：自分の手札が１枚以下なら、このターン、自分のクリーチャー１体を+2000するかわりに、自分のクリーチャーすべてのパワーを+4000する。これらのクリーチャー１体につき相手のクリーチャーを１体選び、その２体をバトルさせる。': cast(
    when(ggg, { type: 'powerMod', target: { ...own(1), count: 'all' }, amount: 4000 }, { type: 'fightEach' }),
  ),
  '自分のターンのはじめに、自分の山札の上から１枚目をマナゾーンに置いてもよい。それがクリーチャーなら、このターン、そのパワーをこのクリーチャーに追加する。': on({
    when: 'onTurnStart',
    optional: true,
    effects: [{ type: 'deckTopTo', count: 1, to: 'mana' }, when({ type: 'chosenMatches', filter: creature }, { type: 'powerMod', target: 'self', amount: 0, addChosenPower: true })],
  }),
  '自分の呪文を唱えた時、唱えた後で墓地に置くかわりにマナゾーンに置いてもよい。': statics({ type: 'spellToMana' }),
  'このターン、自分のアンタップしているクリーチャー１体はパワーを+5000され、シールドをさらに１つブレイクする。': cast({ type: 'powerMod', target: own(1, { ...creature, untapped: true }), amount: 5000 }, { type: 'grantKeyword', target: chosen, keywords: { extraBreak: 1 } }),
  'このターン、自分のクリーチャー１体のパワーを２倍にする。': cast({ type: 'powerMod', target: own(1), amount: 0, double: true }),
  'このターン、自分のクリーチャー１体のパワーを+4000し、それがバトルに勝った時、相手のシールドを１つブレイクする。相手のクリーチャーを１体選び、その２体をバトルさせる。': cast(
    { type: 'powerMod', target: own(1), amount: 4000 },
    { type: 'grantKeyword', target: chosen, keywords: { battleWinBreak: true } },
    { type: 'fight', fighter: 'chosen', target: foe(1) },
  ),
  'このクリーチャーが攻撃する時、可能ならパワー2222以下のクリーチャーを攻撃する。': { keywords: { attackPowerAtMostIfAble: 2222 } },
  'このカードが自分のシールドゾーンに表向きであれば、自分のクリーチャーすべてのパワーを+3000する。': statics({ type: 'powerMod', amount: 3000, appliesTo: { owner: 'self', filter: creature }, inShield: true, shieldOnly: true }),
  'このクリーチャーは、「ブロッカー」を持つクリーチャーとバトル中、パワーを+5000される。': { keywords: { battlePowerVs: { race: '', hasKeyword: 'blocker', amount: 5000 } } },
  '相手のクリーチャーを１体選ぶ。次の相手のターン、そのクリーチャーは可能なら攻撃する。': cast({ type: 'grantKeyword', target: foe(1), keywords: { mustAttack: true }, untilNextTurn: true }),
  'G・G・G：自分の手札が１枚以下なら、相手のクリーチャーは１体のかわりにすべて、次の相手のターンに可能なら攻撃する。': cast(when(ggg, { type: 'grantKeyword', target: { ...foe(1), count: 'all' }, keywords: { mustAttack: true }, untilNextTurn: true })),
  '自分の山札の上から３枚を表向きにする。その中からクリーチャーを１体、相手に見せてから自分の手札に加えてもよい。残りをすべて好きな順序で山札の一番下に置く。': cast({ type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: creature, pickTo: 'hand', restTo: 'deckBottom' }),
  '自分のクリーチャーがこのターンはじめてバトルに勝った時、このターン、このクリーチャーのパワーを+3000する。': on({ when: 'onOtherBattleWin', who: 'self', oncePerTurn: true, effects: [{ type: 'powerMod', target: 'self', amount: 3000 }] }),
  'このクリーチャーが攻撃する時、自分の山札の上から３枚を表向きにしてもよい。そうしたら、その中のツインパクトカードをすべて自分のマナゾーンに置き、残りを好きな順序で山札の一番下に置く。こうしてマナゾーンに置いたカード１枚につき、このターン、このクリーチャーのパワーを+5000する。': on({
    when: 'onAttack',
    optional: true,
    effects: [
      { type: 'lookAtTop', count: 3, pickCount: 3, pickAll: true, pickFilter: { twinpact: true }, pickTo: 'mana', restTo: 'deckBottom' },
      { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'powerMod', target: 'self', amount: 5000 }] },
    ],
  }),
  '無敵虹帝：自分がゲームに負ける時、または相手が勝つ時、かわりに自分のマナゾーンにあるカードを８枚、シャッフルしてから山札の一番下に置く。': { replacements: [{ event: 'lose', subject: 'self', instead: 'payCards', pay: { from: 'mana', count: 8, to: 'deckBottomShuffled' } }] },
};
