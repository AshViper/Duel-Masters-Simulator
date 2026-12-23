// 手動が残っていた公式カードの文（rp11）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, StaticAbility, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const when = (condition: Condition, ...then: EffectDef[]): EffectDef => ({ type: 'conditional', condition, then });
const atLeast = (zone: 'mana' | 'hand', right: number, filter?: CardFilter): Condition => ({ type: 'compare', left: { who: 'self', zone, filter }, op: '>=', right });
const manaDrive = (n: number, filter: CardFilter): Condition => ({ type: 'and', conditions: [atLeast('mana', n), atLeast('mana', 1, filter)] });
const twoEntered: Condition = { type: 'enteredThisTurn', who: 'self', min: 2 };
const threeGr: Condition = { type: 'compare', left: { who: 'self', zone: 'battle', filter: { typeLabelIncludes: 'GR', cardType: 'creature' } }, op: '>=', right: 3 };
const firesEntered = (n: number): Condition => ({ type: 'compare', left: { who: 'self', zone: 'battle', thisTurnLog: 'entered', filter: { civilization: 'fire' } }, op: '>=', right: n });
const self = { owner: 'self' as const, onlySelf: true };

export const REST_J: LineDefs = {
  '自分と相手のクリーチャーを１体ずつ選び、その２体をバトルさせる。': cast({ type: 'fightPair', eachSide: true, target: { owner: 'any', zone: 'battle', count: 2 } }),
  'これを付けたクリーチャーの攻撃の終わりに、相手のシールドが１つもなければ、相手のクリーチャーをすべて持ち主のマナゾーンに置く。': on({
    when: 'onAttackEnd',
    viaEquip: true,
    effects: [when({ type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '<=', right: 0 }, { type: 'toMana', target: { owner: 'opponent', zone: 'battle', count: 'all' } })],
  }),
  'このクリーチャーを、バトルゾーンにタップして出してもよい。': enter({ type: 'optional', effects: [{ type: 'selfAction', action: 'tap' }] }),
  'ターンの終わりに、このクリーチャーがタップしていれば、このクリーチャーを破壊する。': on({ when: 'onTurnEnd', who: 'any', condition: { type: 'selfTapped' }, effects: [{ type: 'selfAction', action: 'destroy' }] }),
  'このクリーチャーが破壊された時、それがアンタップしていたら、自分の墓地からバトルゾーンにタップして出す。': on({
    when: 'onDestroyed',
    condition: { type: 'not', condition: { type: 'leftTapped' } },
    effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, ref: 'event' }, to: 'battle', tapped: true }],
  }),
  'マナドライブ４（闇）：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンのカードが４枚以上で闇文明があれば、相手は自身の手札を１枚撰んで捨てる。': enter(
    when(manaDrive(4, { civilization: 'darkness' }), { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'graveyard' }),
  ),
  'マナドライブ６（J）：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンのカードが６枚以上でジョーカーズがあれば、相手のコスト７以下のクリーチャーを１体選び、相手はそれを自身の山札の一番下に置く。': enter(
    when(manaDrive(6, { race: 'ジョーカーズ' }), { type: 'toDeckBottom', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { maxCost: 7 } } }),
  ),
  'マナドライブ３（J）：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンのカードが３枚以上でジョーカーズがあれば、そのターン、自分のジョーカーズ１体はシールドをさらに１つブレイクする。': enter(
    when(manaDrive(3, { race: 'ジョーカーズ' }), { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1, filter: { race: 'ジョーカーズ' } }, keywords: { extraBreak: 1 } }),
  ),
  'このクリーチャーがバトルゾーンに出た時、そのターン中、すでに自分の他のクリーチャーがバトルゾーンに出ていれば、このターン、このクリーチャーに「スピードアタッカー」を与える。': enter(
    when(twoEntered, { type: 'grantKeyword', target: 'self', keywords: { speedAttacker: true } }),
  ),
  '自分の他のクリーチャーがバトルゾーンに出た時、それがこのターン中バトルゾーンに出た自分の２体目のクリーチャーなら、このクリーチャーをアンタップする。': on({ when: 'onOwnNthEnter', nthEnter: 2, effects: [{ type: 'selfAction', action: 'untap' }] }),
  '自分のクリーチャーの攻撃の終わりに、その攻撃中にそのクリーチャーがシールドを １枚以上ブレイクしていれば、GR召喚する。': on({ when: 'onAllyAttackBrokeEnd', effects: [{ type: 'grSummon', count: 1 }] }),
  'このクリーチャーまたは自分の他のクリーチャーがバトルゾーンから手札に戻された時、GR召喚する。': on(
    { when: 'onLeave', movedTo: 'hand', effects: [{ type: 'grSummon', count: 1 }] },
    { when: 'onOtherLeave', who: 'self', movedTo: 'hand', effects: [{ type: 'grSummon', count: 1 }] },
  ),
  'このターン中に自分のクリーチャーが２体以上バトルゾーンに出ていなければ、このクリーチャーは攻撃できない。': statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: self, condition: { type: 'not', condition: twoEntered } }),
  '自分の手札にカードが５枚以上あれば、このクリーチャーは攻撃もブロックもされない。': statics({ type: 'grantKeyword', keywords: { cannotBeAttacked: true, unblockable: true }, appliesTo: self, condition: atLeast('hand', 5) }),
  'バトルゾーンに自分のGRクリーチャーが３体以上あれば、このクリーチャーのパワーは+4000され、「W・ブレイカー」を得、このクリーチャーの攻撃できない効果はすべて無効になる。': statics(
    { type: 'powerMod', amount: 4000, appliesTo: self, condition: threeGr },
    { type: 'grantKeyword', keywords: { breaker: 2 }, appliesTo: self, condition: threeGr },
    { type: 'ignoreAttackLocks', appliesTo: self, condition: threeGr },
  ),
  'このクリーチャーがバトルゾーンに出た時または攻撃する時、バトルゾーンにある自分のクリーチャーの数が自分のシールドの数より多ければ、自分の山札の上から１枚目を裏向きのまま、新しいシールドとしてシールドゾーンに置く。そうでなければ、GR召喚する。': on(
    ...(['onSummon', 'onAttack'] as const).map((w): TriggeredAbility => ({
      when: w,
      effects: [{ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'battle' }, op: '>', right: { who: 'self', zone: 'shield' } }, then: [{ type: 'addShieldFromDeck', count: 1 }], else: [{ type: 'grSummon', count: 1 }] }],
    })),
  ),
  '自分のシールドゾーンにある、コスト３以下のクリーチャーとコスト３以下の呪文すべてに「S・トリガー」を与える。': statics({ type: 'shieldTriggerGrant', filter: { maxCost: 3 }, allSides: true }),
  // 公式の本文が途中で改行されている
  '相手のパワー7000以下のクリーチャーを': cast({ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { maxPower: 7000 } } }),
  '１体、破壊する。': {},
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を表向きにする。それがクリーチャーなら手札に加え、それ以外ならマナゾーンに置く。': enter({ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: { cardType: 'creature' }, pickTo: 'hand', restTo: 'mana', mustPick: true }),
  '自分の超GRにカードがあれば、このクリーチャーは攻撃できず、バトルゾーンを離れる時、かわりにとどまる。': statics({ type: 'grantKeyword', keywords: { cannotAttack: true, cannotLeave: true }, appliesTo: self, condition: { type: 'compare', left: { who: 'self', zone: 'grZone' }, op: '>=', right: 1 } }),
  'このクリーチャーがバトルゾーンに出た時、コスト３以下の呪文を３枚まで、自分の墓地からコストを支払わずに唱えてもよい。こうして唱えた呪文は、唱えた後、墓地に置くかわりに山札の一番下に置く。': enter({ type: 'upToTimes', times: 3, effects: [{ type: 'playFromHandFree', zones: ['graveyard'], filter: { cardType: 'spell', maxCost: 3 }, spellAfter: 'deckBottom' }] }),
  '自分が呪文を唱える時、自分のクリーチャーを好きな数タップしてもよい。こうしてタップしたクリーチャー１体につき、その呪文を唱えるコストを１少なくする。ただし、コストは０以下にならない。': statics({ type: 'spellHyperEnergy', perTap: 1 }),
  'このオーラまたは他のオーラを自分のクリーチャーに付けた時、カードを１枚引いてもよい。': on({ when: 'onOwnAuraAttached', effects: [{ type: 'draw', count: 1, upTo: true }] }),
  '自分のシールドが、シールドゾーンから手札以外のゾーンに置かれる時、かわりにシールドゾーンにとどまる。': statics({ type: 'shieldsOnlyToHand' }),
  'このオーラをクリーチャーに付けた時、または、そのクリーチャーに他のオーラを付けた時、このターン、そのクリーチャーのパワーを+4000する。': on({ when: 'onHostAuraAttached', effects: [{ type: 'powerMod', target: { owner: 'self', zone: 'battle', count: 1, ref: 'event' }, amount: 4000 }] }),
  'これを付けたクリーチャーが破壊された時、それに付いていたオーラ１枚につき、自分はカードを１枚引き、相手は自身の手札を１枚選んで捨てる。': on({ when: 'onDestroyed', viaEquip: true, effects: [{ type: 'repeat', per: 'formerAuras', unit: 1, effects: [{ type: 'draw', count: 1 }, { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'graveyard' }] }] }),
  'これを付けたクリーチャーが攻撃する時、自分の墓地から、進化ではないクリーチャーを１体またはオーラを１枚選ぶ。そのカードのコストが、これを付けたクリーチャーに付いているオーラのコストの合計より小さければ、墓地からバトルゾーンに出す。': on({ when: 'onAttack', viaEquip: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { ltHostAuraCost: true, anyOf: [{ cardType: 'creature', nonEvolution: true }, { typeLabelIncludes: 'オーラ' }] } }, to: 'battle' }] }),
  '自分のマナゾーンでカードをタップする時、バトルゾーンに自分のGRクリーチャーが３体以上あれば、タップする好きな枚数のカードのマナの数字を２にしてもよい。': statics({ type: 'manaNumber', amount: 2, condition: threeGr }),
  '相手のターン中にこのクリーチャーが自分の手札から捨てられる時、墓地に置くかわりにバトルゾーンに出してもよい。そうしたら、クリーチャーを１体選び、持ち主の手札に戻してもよい。': { keywords: { discardToBattle: 'may', discardToBattleThen: [{ type: 'bounce', target: { owner: 'any', zone: 'battle', count: 1, upTo: true } }] } },
  'G・ゼロ：自分の墓地にクリーチャーが６体以上あり、自分の《百万超邪 クロスファイア》がバトルゾーンになければ、このクリーチャーをコストを支払わずに召喚してもよい。': {
    gZero: { type: 'and', conditions: [{ type: 'compare', left: { who: 'self', zone: 'graveyard', filter: { cardType: 'creature' } }, op: '>=', right: 6 }, { type: 'compare', left: { who: 'self', zone: 'battle', filter: { nameEquals: '百万超邪 クロスファイア' } }, op: '<=', right: 0 }] },
  },
  '相手のクリーチャーを２体選ぶ。相手はその中から１体選んで自身の手札に戻し、もう１体を破壊する。その後、相手のマナゾーンからカードを２枚選ぶ。相手はその中から１枚選んで自身の手札に戻し、もう１枚を墓地に置く。': cast(
    { type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 2 } },
    { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, ref: 'chosen', refPick: true, chooser: 'owner' }, to: 'hand' },
    { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'chosen' } },
    { type: 'choose', target: { owner: 'opponent', zone: 'mana', count: 2 } },
    { type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1, ref: 'chosen', refPick: true, chooser: 'owner' }, to: 'hand' },
    { type: 'toGraveyard', target: { owner: 'opponent', zone: 'mana', count: 'all', ref: 'chosen' } },
  ),
  '呪文の効果によって自分のクリーチャーを相手が選ぶ時、バトルゾーンに自分のGRクリーチャーが３体以上あれば、自分のメタリカは選ばれない。': statics({ type: 'grantKeyword', keywords: { untargetableBySpellCost: 999 }, appliesTo: { owner: 'self', filter: { race: 'メタリカ' } }, condition: threeGr }),
  'このターンの終わりに、このカードをバトルゾーンから自分のマナゾーンに置く。': cast({ type: 'atTurnEnd', effects: [{ type: 'selfAction', action: 'toMana' }] }),
  'このクリーチャーが攻撃する時、Jトルネードを最大２回する。そのJトルネード１回につき、自分の手札からコスト６以下の呪文を１枚選んで相手に見せ、コストを支払わずに唱えてもよい。': on({
    when: 'onAttack',
    effects: [{ type: 'upToTimes', times: 2, effects: [
      { type: 'bounce', target: { owner: 'self', zone: 'battle', count: 1, upTo: true, filter: { race: 'ジョーカーズ', excludeSelf: true } } },
      { type: 'ifChosen', then: [{ type: 'playFromHandFree', filter: { cardType: 'spell', maxCost: 6 } }] },
    ] }],
  }),
  '自分の山札の上から５枚を見る。そのうちの１枚を相手に見せてから手札に加え、残りを好きな順序で山札の一番下に置く。このようにして見せたカードが火または自然のカードなら、クリーチャーを１体選び、持ち主の手札に戻してもよい。': cast(
    { type: 'lookAtTop', count: 5, pickCount: 1, mustPick: true, pickTo: 'hand', restTo: 'deckBottom', ordered: true },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: { anyOf: [{ civilization: 'fire' }, { civilization: 'nature' }] } }, then: [{ type: 'bounce', target: { owner: 'any', zone: 'battle', count: 1, upTo: true } }] },
  ),
  'このクリーチャーがバトルゾーンに出た時、自分のシールドを１つ相手に選ばせ、手札に加える。（その「S・トリガー」を使ってもよい）': enter({ type: 'move', target: { owner: 'self', zone: 'shield', count: 1, chooser: 'opponent' }, to: 'hand', shieldTrigger: true }),
  '自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに置く。次の自分のターンのはじめに、自分のシールドを１つ、墓地に置く。': cast(
    { type: 'addShieldFromDeck', count: 1 },
    { type: 'atNextTurnStart', effects: [{ type: 'toGraveyard', target: { owner: 'self', zone: 'shield', count: 1 } }] },
  ),
  'カードが自分の墓地からバトルゾーンに置かれた時、このクリーチャーが自分の墓地にあれば、そのターンの終わりに、このクリーチャーをバトルゾーンに出してもよい。': on({ when: 'onOtherSummon', who: 'self', fromGrave: true, condition: { type: 'entry', from: ['graveyard'] }, effects: [{ type: 'atTurnEnd', effects: [{ type: 'optional', effects: [{ type: 'putSelfIntoBattle' }] }] }] }),
  '自分の超GRの上から３枚を表向きにする。その中から、コストの合計が７以下になるように好きな枚数選んで召喚してもよい。残りを好きな順序で自分の超GRの一番下に置く。': cast({ type: 'grPickSummon', count: 3, budget: 7 }),
  'マナドライブ６（自然）：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンのカードが６枚以上で自然文明があれば、コスト５以下の進化ではないクリーチャー１体またはコスト５以下のオーラ１枚を、自分のマナゾーンからバトルゾーンに出してもよい。': enter(
    when(manaDrive(6, { civilization: 'nature' }), { type: 'move', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: { maxCost: 5, anyOf: [{ cardType: 'creature', nonEvolution: true }, { typeLabelIncludes: 'オーラ' }] } }, to: 'battle' }),
  ),
  'バトルゾーンに出たターンの間、クリーチャーは相手プレイヤーを攻撃できない。': statics({ type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'any', filter: { enteredThisTurn: true } } }),
  'これをクリーチャーに付けた時、それがこのターンに付けた最初の《*/弐幻ポコピー/*》なら、自分の山札と手札のどちらか、あるいは両方を見る。その中から、《*/弐幻ポコピー/*》を１枚、バトルゾーンに出してもよい。こうして山札を見たら、シャッフルする。': on({
    when: 'onAttached',
    oncePerTurn: true,
    onceName: '*/弐幻ポコピー/*',
    effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', extraZones: ['deck'], count: 1, upTo: true, filter: { nameEquals: '*/弐幻ポコピー/*' } }, to: 'battle' }, { type: 'shuffleDeck' }],
  }),
  'マナドライブ４（自然）：自分のマナゾーンのカードが４枚以上で自然文明があれば、各ターン、相手がはじめてクリーチャーで攻撃する時、可能ならこのクリーチャーを攻撃する。': statics({ type: 'grantKeyword', keywords: { attackLureFirst: true }, appliesTo: self, condition: manaDrive(4, { civilization: 'nature' }) }),
  'マナドライブ  ２ （光）：自分のマナゾーンのカードが２枚以上で光文明があれば、このクリーチャーに「セイバー：光のクリーチャー」を与える。': {
    replacements: [{ event: 'destroyed', subject: 'otherOwn', filter: { civilization: 'light' }, instead: 'destroySelf', optional: true, condition: manaDrive(2, { civilization: 'light' }) }],
  },
  'マナドライブ３（水）：このクリーチャーがバトルゾーンを離れた時、自分のマナゾーンのカードが３枚以上で水文明があれば、これに付いていたオーラをすべて、自分の手札に戻す。': on({ when: 'onLeave', effects: [when(manaDrive(3, { civilization: 'water' }), { type: 'formerAurasToHand' })] }),
  'このクリーチャーが攻撃する時、相手のクリーチャーを１体選ぶ。そのターン、そのパワーをこのクリーチャーに追加し、選んだクリーチャーのパワーを０にする。': on({
    when: 'onAttack',
    effects: [
      { type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1 } },
      { type: 'powerMod', target: 'self', amount: 0, addChosenPower: true },
      { type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 1, ref: 'chosen' }, amount: 0, lessChosenPower: true },
    ],
  }),
  'マスターJトルネード：相手のターンの終わりに、このクリーチャーが自分の手札にあり、このターン中に自分の他の「マスターJトルネード」能力をまだ使っていなければ、自分のジョーカーズ・クリーチャーをコストの合計が10以上になるように好きな数選び、手札に戻してもよい。そうしたら、このクリーチャーをバトルゾーンに出す。': {
    handTriggers: [{ when: 'opponentTurnEnd', onceKey: 'masterJ', cutIn: 'マスターJトルネード', effects: [
      { type: 'bounce', target: { owner: 'self', zone: 'battle', count: 'all', upTo: true, minTotalCost: 10, filter: { race: 'ジョーカーズ' } } },
      { type: 'ifChosen', then: [{ type: 'putSelfFromHand' }] },
    ] }],
  },
  'DL-Sys：これを付けたクリーチャーの攻撃の終わりに、相手の墓地にある呪文を１枚コストを支払わずに唱えてもよい。そうしたら、その呪文を持ち主の山札の一番下に置く。その後、このオーラを自分の他のGRクリーチャー１体に付けてもよい。': on({ when: 'onAttackEnd', viaEquip: true, effects: [{ type: 'playFromHandFree', zones: ['graveyard'], opponentOwner: true, filter: { cardType: 'spell' }, spellAfter: 'deckBottom' }, { type: 'moveAuraToOtherGr' }] }),
  '自分の火のクリーチャーを３体以上バトルゾーンに出したターン、このクリーチャーに「スピードアタッカー」「パワーアタッカー+6000」「W・ブレイカー」を与える。': statics({ type: 'grantKeyword', keywords: { speedAttacker: true, powerAttacker: 6000, breaker: 2 }, appliesTo: self, condition: firesEntered(3) }),
  '超天フィーバー：各ターン、このクリーチャーがはじめて攻撃する時、このターン中に自分の火のクリーチャーを５体以上バトルゾーンに出していれば、自分のクリーチャーをすべてアンタップする。': on({ when: 'onAttack', oncePerTurn: true, condition: firesEntered(5), effects: [{ type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all' } }] }),
};
