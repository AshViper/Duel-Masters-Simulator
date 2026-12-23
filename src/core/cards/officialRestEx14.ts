// 手動が残っていた公式カードの文（ex13・ex14）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { AltPlay, CardFilter, Condition, EffectDef, Quantity, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const optional = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const when = (condition: Condition, ...then: EffectDef[]): EffectDef => ({ type: 'conditional', condition, then });
const ifChosen = (...then: EffectDef[]): EffectDef => ({ type: 'ifChosen', then });
const creature: CardFilter = { cardType: 'creature' };
const own = (count: TargetSpec['count'], filter: CardFilter = creature): TargetSpec => ({ owner: 'self', zone: 'battle', count, filter });
const foe = (count: TargetSpec['count'], filter: CardFilter = creature): TargetSpec => ({ owner: 'opponent', zone: 'battle', count, filter });
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' };
const event: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'event' };
const amount = (left: Quantity, op: '<=' | '>=' | '==', right: number): Condition => ({ type: 'compare', left, op, right });
/** レインボーナス：バトルゾーンに自分の多色クリーチャーがあれば */
const rainbow = amount({ who: 'self', zone: 'battle', filter: { ...creature, multicolor: true } }, '>=', 1);
const onlySelf = { owner: 'self', onlySelf: true } as const;
/** 「自分のクリーチャーが〜した時」：このクリーチャー自身と、他のクリーチャー */
const both = (self: TriggeredAbility['when'], others: TriggeredAbility['when'], rest: Omit<TriggeredAbility, 'when'>): LineDef => on({ when: self, ...rest }, { when: others, who: 'self', ...rest });
/** アバレチェーン：そのターン最初の攻撃。others は攻撃したクリーチャー以外の自分のクリーチャー */
const abare = (effects: (others: TargetSpec, attacker: TargetSpec) => EffectDef[]): LineDef => on(
  { when: 'onAttack', condition: { type: 'abareAttack' }, effects: effects(own(1, { ...creature, excludeSelf: true }), own('all', { selfOnly: true })) },
  { when: 'onOtherAttack', who: 'self', condition: { type: 'abareAttack' }, effects: effects({ ...own(1), exceptEvent: true }, event) },
);
const shieldTop = (faceUp: boolean): EffectDef => ({ type: 'deckTopTo', count: 1, to: 'shield', faceUp });
const topTwo: EffectDef = { type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'deckBottom', restTo: 'top' };
const vivid: Condition = { type: 'selfEnteredByAlt', name: 'ビビッドロー' };

/** 手札を1枚、山札の上か下に置く */
const topOrBottom: EffectDef = { type: 'chooseOne', options: (['deckTop', 'deckBottom'] as const).map((to) => ({ label: to === 'deckTop' ? '山札の上' : '山札の下', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to }] })) };

export const REST_EX14: LineDefs = {
  '誰もターンを追加できない。': { statics: [{ type: 'cannotExtraTurn', both: true }] },
  '自分の光または火の、コスト５以下の進化ではないクリーチャーが破壊される時、かわりに表向きにして、新しいシールドとしてシールドゾーンに置く。': { replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: { ...creature, civilizations: ['light', 'fire'], maxCost: 5, nonEvolution: true }, instead: 'toShield', faceUp: true }] },
  'このクリーチャーがバトルゾーンに出た時、自分のクリーチャーを１体選び、それ以外のクリーチャーをすべてタップしてもよい。': on({ when: 'onSummon', optional: true, effects: [{ type: 'choose', target: own(1) }, { type: 'tap', target: { owner: 'any', zone: 'battle', count: 'all', filter: creature, exceptChosen: true } }] }),
  'アバレチェーン：自分のクリーチャーが攻撃する時、それがこのターン最初の攻撃なら、それ以外の自分のクリーチャーを１体選ぶ。その選んだクリーチャーをアンタップし、このターン、そのパワーを+7000し、「パワード・ブレイカー」を与える。': abare((others) => [
    { type: 'untap', target: others },
    { type: 'powerMod', target: chosen, amount: 7000 },
    { type: 'grantKeyword', target: chosen, keywords: { poweredBreaker: true } },
  ]),
  // 無量大龍 グーゴルプレックス
  'このクリーチャーが召喚によってバトルゾーンに出た時、自分の他のクリーチャーを好きな数破壊する。このようにして破壊したクリーチャー１体につき、水または闇のコスト８以下のクリーチャーを１体、自分の手札または墓地からバトルゾーンに出してもよい。': on({ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [
    { type: 'destroy', target: { ...own(99, { ...creature, excludeSelf: true }), upTo: true } },
    { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', extraZones: ['graveyard'], count: 1, upTo: true, filter: { ...creature, civilizations: ['water', 'darkness'], maxCost: 8 } }, to: 'battle' }] },
  ] }),
  'このクリーチャーがバトルゾーンに出た時、「ビビッドロー」能力を使って召喚していれば、カードを３枚引く。': on({ when: 'onSummon', condition: vivid, effects: [{ type: 'draw', count: 3 }] }),
  'この呪文を「ビビッドロー」能力を使って唱えていれば、相手のパワー6000以下のクリーチャーをすべて破壊する。': on({ when: 'onCast', condition: vivid, effects: [{ type: 'destroy', target: foe('all', { ...creature, maxPower: 6000 }) }] }),
  // ガンヴィー龍樹
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から７枚を墓地に置いてもよい。このようにして墓地に置いた、「フシギバース」を持つクリーチャー１体につき、相手は自身の手札を１枚選んでマナゾーンに置き、自身のクリーチャーを１体選んで破壊する。': on({ when: 'onSummon', optional: true, effects: [
    { type: 'deckTopTo', count: 7, to: 'graveyard' },
    { type: 'repeat', per: 'chosen', unit: 1, chosenFilter: { ...creature, altPlayName: 'フシギバース' }, effects: [
      { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'mana' },
      { type: 'destroy', target: { ...foe(1), chooser: 'owner' } },
    ] },
  ] }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を表向きにし、新しいシールドとしてシールドゾーンに置く。': enter(shieldTop(true)),
  '自分の山札の上から１枚目を表向きにして、新しいシールドとしてシールドゾーンに置く。': cast(shieldTop(true)),
  'レインボーナス：バトルゾーンに自分の多色クリーチャーがあれば、相手のターン中、自分の手札に加える表向きのシールドカードすべてに「S・トリガー」を与える。': statics({ type: 'shieldTriggerGrant', filter: {}, faceUpOnly: true, allSides: true, duringTurn: 'opponent', condition: rainbow }),
  'レインボーナス：各ターン、自分がはじめてカードを引く時、バトルゾーンに自分の多色クリーチャーがあれば、１枚のかわりに２枚引いてもよい。そうしたら、自分の手札を１枚捨てる。': statics({ type: 'drawTwoDiscard', firstOfTurn: true, condition: rainbow }),
  '自分のクリーチャーがバトルゾーンに出た時、自分の山札の上から２枚を見て、そのうちの１枚を山札の下に置く。': both('onSummon', 'onOtherSummon', { effects: [topTwo] }),
  '自分の山札の上から２枚見て、そのうちの１枚を山札の下に置く。': cast(topTwo),
  '自分のターン中に、自分のクリーチャーが破壊された時、相手のクリーチャーを１体破壊する。': both('onDestroyed', 'onOtherDestroyed', { duringTurn: 'self', effects: [{ type: 'destroy', target: foe(1) }] }),
  'このクリーチャーがバトルゾーンに出た時、次の自分のターンのはじめまで、すべてのクリーチャーはアンタップしているクリーチャーを攻撃でき、攻撃クリーチャーは、可能ならクリーチャーを攻撃する。': enter({ type: 'turnStatic', untilNextTurn: true, static: { type: 'grantKeyword', keywords: { attackUntapped: true, attackCreaturesIfAble: true }, appliesTo: { owner: 'any' } } }),
  // 樹食の超人：選ぶカードは、召喚した後（支払いに使ったマナも選べる）に決める
  'このクリーチャーを召喚する時、自分のマナゾーンまたは手札から、好きな枚数の他のカードを選んでもよい。このようにして選んだカード１枚につき、このクリーチャーの召喚コストを１少なくする。ただし、コストは０以下にはならない。このクリーチャーがバトルゾーンに出た時、選んだカードを墓地に置く。': {
    altPlays: Array.from({ length: 7 }, (_, i): AltPlay => ({
      name: `カードを${i + 1}枚選んで軽減`,
      reduce: i + 1,
      condition: amount({ who: 'self', zone: 'mana', extraZones: ['hand'] }, '>=', i + 2),
      then: [{ type: 'move', target: { owner: 'self', zone: 'mana', extraZones: ['hand'], count: i + 1 }, to: 'graveyard' }],
    })),
  },
  'このクリーチャーは、召喚できない。': { keywords: { cannotBeSummoned: true } },
  'アバレチェーン：自分のクリーチャーが攻撃する時、それがこのターン最初の攻撃なら、それ以外の自分のクリーチャーを１体、マナゾーンに置いてもよい。そうしたら、相手は自身のクリーチャーを１体選び、マナゾーンに置く。': abare((others) => [optional({ type: 'move', target: others, to: 'mana' }, ifChosen({ type: 'move', target: { ...foe(1), chooser: 'owner' }, to: 'mana' }))]),
  '各ターン、自分がはじめて多色カードをマナゾーンに置いた時、そのカードをアンタップし、カードを１枚引く。': on({ when: 'onManaPut', filter: { multicolor: true }, oncePerTurn: true, effects: [{ type: 'untap', target: { owner: 'self', zone: 'mana', count: 'all', ref: 'event' } }, { type: 'draw', count: 1 }] }),
  '自分のクリーチャーがブロックされた時、相手のシールドを１つブレイクする。': on({ when: 'onOwnBlocked', effects: [{ type: 'breakShields', count: 1 }] }),
  '相手の呪文の効果またはクリーチャーの能力によって、自分のクリーチャーはタップされない。': statics({ type: 'tapProtected' }),
  '自分のターン中、自分の他のクリーチャーがバトルゾーンに出た時、そのターン、このクリーチャーのパワーを+2000する。': on({ when: 'onOtherSummon', who: 'self', duringTurn: 'self', effects: [{ type: 'powerMod', target: 'self', amount: 2000 }] }),
  'レインボーナス：バトルゾーンに自分の多色クリーチャーがあれば、このクリーチャーが攻撃できない能力を無視する。': statics({ type: 'ignoreAttackLocks', strip: ['cannotAttack', 'cannotAttackPlayers'], condition: rainbow, appliesTo: onlySelf }),
  'レインボーナス：バトルゾーンに自分の多色クリーチャーがあれば、選んだクリーチャーは次の相手のターンのはじめにアンタップしない。': cast(when(rainbow, { type: 'grantKeyword', target: chosen, keywords: { noUntap: true }, untilNextTurn: true })),
  'レインボーナス：バトルゾーンに自分の多色クリーチャーがあれば、次の自分のターンのはじめまで、選んだクリーチャーはすべてのバトルに勝つ。': cast(when(rainbow, { type: 'grantKeyword', target: chosen, keywords: { winsAllBattles: true }, untilNextTurn: true })),
  '自分のターンの終わりに、自分のシールドを１つ見る。そのシールドカードをすべて表向きにしてもよい。': on({ when: 'onTurnEnd', who: 'self', effects: [
    { type: 'choose', target: { owner: 'self', zone: 'shield', count: 1 } },
    optional({ type: 'flipShieldFace', target: { owner: 'self', zone: 'shield', count: 'all', ref: 'chosen', filter: { faceDown: true } } }),
  ] }),
  '自分の山札の上から２枚を見て、好きな順序で元に戻す。': cast({ type: 'lookAtTop', count: 2, pickCount: 2, pickTo: 'deckTop', restTo: 'top', ordered: true }),
  '自分のターンの終わりに、このクリーチャーが自分の墓地にあれば、自分のシールドを１つ墓地に置いてもよい。そうしたら、このクリーチャーを手札に戻す。': on({ when: 'onTurnEnd', who: 'self', fromGrave: true, optional: true, effects: [
    { type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'graveyard' },
    ifChosen({ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } }, to: 'hand' }),
  ] }),
  'このターンに自分が召喚したクリーチャー１体または唱えた呪文１枚につき、このクリーチャーの召喚コストを２少なくする。ただし、コストは０以下にはならない。': { selfCost: { amount: 2, per: { who: 'self', zone: 'battle', thisTurnLog: 'summoned' }, unit: 1, min: 1, extra: [{ amount: 2, per: { who: 'self', zone: 'battle', playedThisTurn: true, filter: { cardType: 'spell' } }, unit: 1 }] } },
  'レインボーナス：バトルゾーンに自分の多色クリーチャーがあれば、相手と自分のクリーチャーを１体ずつ選んでもよい。その２体をバトルさせる。': cast(when(rainbow, optional({ type: 'fightPair', eachSide: true, target: own(1) }))),
  'レインボーナス：バトルゾーンに自分の多色クリーチャーがあれば、この呪文の効果でマナゾーンに置いたカードより、コストが小さい相手のクリーチャーを１体選び、持ち主のマナゾーンに置く。': cast(when(rainbow, { type: 'toMana', target: foe(1, { ...creature, ltCostOfChosen: true }) })),
  'このターン、次に自分が召喚するクリーチャーのコストを１少なくしてもよい。ただし、コストは０以下にはならない。そのターン、そのクリーチャーに「マッハファイター」を与える。': cast({ type: 'nextSummonDiscount', amount: 1, min: 1, grant: { machFighter: true } }),
  'レインボーナス：バトルゾーンに自分の多色クリーチャーがあれば、このターン、次に召喚する自分のクリーチャーのパワーを+3000する。': cast(when(rainbow, { type: 'nextSummonDiscount', amount: 0, min: 1, then: [{ type: 'powerMod', target: 'self', amount: 3000 }] })),
  'このカードを自分のマナゾーンに置いた時、自分の手札にある多色カードを１枚、相手に見せてもよい。そうしたら、このカードをアンタップする。': on({ when: 'onSelfMoved', movedTo: 'mana', effects: [
    { type: 'choose', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { multicolor: true } }, reveal: true },
    ifChosen({ type: 'untap', target: { owner: 'self', zone: 'mana', count: 'all', filter: { selfOnly: true } } }),
  ] }),
  'このターン、自分のクリーチャーすべてに「スピードアタッカー」を与え、ターンの終わりにアンタップする。': cast(
    { type: 'grantKeyword', target: own('all'), keywords: { speedAttacker: true } },
    { type: 'atTurnEnd', effects: [{ type: 'untap', target: own('all') }] },
  ),
  '自分の山札の上から４枚を見る。そのうちの１枚を山札の上に戻し、残りを墓地に置く。': cast({ type: 'lookAtTop', count: 4, pickCount: 1, mustPick: true, pickTo: 'deckTop', restTo: 'graveyard' }),
  '自分の手札の枚数を数え、好きな順序で山札の下に置く。その後、その枚数に２を足した数、カードを引く。': cast({ type: 'move', target: { owner: 'self', zone: 'hand', count: 'all' }, to: 'deckBottom' }, { type: 'repeat', per: 'chosen', unit: 1, plus: 2, effects: [{ type: 'draw', count: 1 }] }),
  'バトルゾーンにある相手のカードを１枚選ぶ。相手はそのカードを、自身のマナゾーンに置くか、手札に戻す。': cast({ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, element: true } }, { type: 'ownerChoose', options: [
    { label: 'マナゾーンに置く', effects: [{ type: 'toMana', target: chosen }] },
    { label: '手札に戻す', effects: [{ type: 'bounce', target: chosen }] },
  ] }),

  // ---- ex13 ----
  'このクリーチャーが攻撃する時、「ムゲンクライム」能力を持つクリーチャーを１体、自分の手札または墓地からバトルゾーンに出してもよい。': on({ when: 'onAttack', optional: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', extraZones: ['graveyard'], count: 1, filter: { ...creature, hasKeyword: 'mugenCrime' } }, to: 'battle' }] }),
  'このクリーチャーのパワーが12000以上なら、このクリーチャーに「T・ブレイカー」を与える。': { keywords: { breakerAtPower: { min: 12000, breaker: 3 } } },
  'このクリーチャーがバトルに勝った時、自分のマナゾーンにあるカードを数える。それと同じ枚数を自分の山札の上からタップしてマナゾーンに置いてもよい。': on({ when: 'onBattleWin', optional: true, effects: [{ type: 'repeat', per: { who: 'self', zone: 'mana' }, unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'mana', tapped: true }] }] }),
  'このクリーチャーの召喚コストを、このターン自分が引いたカード１枚につき１少なくしてもよい。ただし、コストは０以下にはならない。': { selfCost: { amount: 1, per: { who: 'self', zone: 'hand', drawnThisTurn: true }, unit: 1, min: 1 } },
  // 劇の根源 マクガフィン
  '自分のターンの終わりに、相手のクリーチャーを１体選ぶ。相手はそれを自身の山札に加えてシャッフルし、自分はこのクリーチャーを山札に加えてシャッフルする。その後、各プレイヤーはカードを１枚引く。': on({ when: 'onTurnEnd', who: 'self', effects: [
    { type: 'move', target: foe(1), to: 'deckBottom', shuffled: true },
    { type: 'move', target: own('all', { selfOnly: true }), to: 'deckBottom', shuffled: true },
    { type: 'draw', count: 1, who: 'both' },
  ] }),
  '自分の、《黒神龍グールジェネレイド》以外のドラゴンが破壊された時、このクリーチャーが自分の墓地にあれば、このクリーチャーをバトルゾーンに戻してもよい。': on({ when: 'onOtherDestroyed', who: 'self', fromGrave: true, optional: true, filter: { ...creature, race: 'ドラゴン', not: { nameEquals: '黒神龍グールジェネレイド' } }, effects: [{ type: 'putSelfIntoBattle' }] }),
  // 不可思議 ビダダ魔ン
  'このクリーチャーが攻撃する時、相手は自身の山札の上から呪文が出るまでカードを表向きにする。相手はその呪文を墓地に置き、その後、山札をシャッフルする。自分がその呪文をコストを支払わずに唱え、持ち主の墓地に置く。': on({ when: 'onAttack', effects: [
    { type: 'revealUntil', who: 'opponent', filter: { cardType: 'spell' }, count: 1, to: 'graveyard', restTo: 'shuffle' },
    ifChosen({ type: 'playFree', target: { owner: 'opponent', zone: 'graveyard', count: 'all', ref: 'chosen' }, as: 'spell' }),
  ] }),
  'このクリーチャーをアンタップして、相手クリーチャーの攻撃先を、このクリーチャーまたは自分のタップしているクリーチャーに変更してもよい。': { keywords: { untapGuard: true } },
  'このクリーチャーが攻撃する時、自分のシールドを１つ手札に戻す。ただし、その「S・トリガー」は使えない。このようにしてシールドを手札に戻したなら、このターン、このクリーチャーのパワーを+3000し、「W・ブレイカー」を与える。': on({ when: 'onAttack', effects: [
    { type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'hand' },
    ifChosen({ type: 'powerMod', target: 'self', amount: 3000 }, { type: 'grantKeyword', target: 'self', keywords: { breaker: 2 } }),
  ] }),
  '相手が、自身のターン中にコストを支払わずにクリーチャーをバトルゾーンに出した時、そのクリーチャーを破壊する。': on({ when: 'onOtherSummon', who: 'opponent', duringTurn: 'opponent', freeEntryOnly: true, effects: [{ type: 'destroy', target: event }] }),
  '次の自分のターンのはじめに、自分のシールドを２つ墓地に置く。': cast({ type: 'atNextTurnStart', effects: [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 2 }, to: 'graveyard' }] }),
  'このクリーチャーがバトルゾーンに出た時、カードを３枚引いてもよい。そうしたら、自分の手札を２枚、山札の上または下、もしくはその両方に好きな順序で置く。': on({ when: 'onSummon', optional: true, effects: [{ type: 'draw', count: 3 }, topOrBottom, topOrBottom] }),
  'G・ゼロ：バトルゾーンに、相手のマナゾーンにあるカードの枚数よりコストが大きい相手のクリーチャーがあれば、このクリーチャーをコストを支払わずに召喚してもよい。': { gZero: amount({ who: 'opponent', zone: 'battle', filter: { ...creature, costAboveOwnerMana: true } }, '>=', 1) },
  'このクリーチャーがバトルゾーンに出た時、相手のクリーチャーを１体選ぶ。そのターン、バトルゾーンにある自分のタップしているクリーチャー１体につき、選んだクリーチャーのパワーを －2000する。': enter({ type: 'powerMod', target: foe(1), amount: -2000, perCount: { who: 'self', zone: 'battle', filter: { ...creature, tapped: true } } }),
  'アバレチェーン：自分のクリーチャーが攻撃する時、それがこのターン最初の攻撃なら、このターンの終わりにアンタップし、次の自分のターンのはじめまで、「ブロッカー」を与える。': abare((_, attacker) => [{ type: 'grantKeyword', target: attacker, keywords: { blocker: true }, untilNextTurn: true }, { type: 'atTurnEnd', effects: [{ type: 'untap', target: attacker }] }]),
  'このクリーチャーが、このクリーチャーよりパワーの大きいクリーチャーとのバトルに負けた時、バトル相手のクリーチャーを持ち主のマナゾーンに置く。': on({ when: 'onBattleLose', effects: [{ type: 'toMana', target: { ...event, filter: { relativeToSource: { stat: 'power', cmp: 'greater' } } } }] }),
  '相手のクリーチャーを１体選び、持ち主のマナゾーンに置く。その後、進化ではないクリーチャーを１体、相手のマナゾーンから選び、相手はこれをバトルゾーンに出す。': cast({ type: 'toMana', target: foe(1) }, { type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1, filter: { ...creature, nonEvolution: true } }, to: 'battle' }),
  '呪文の効果によって、相手がクリーチャーを選ぶ時、このクリーチャーは選べない。': statics({ type: 'grantKeyword', keywords: { untargetableBySpellCost: 999 }, appliesTo: onlySelf }),
  '相手の呪文の効果またはクリーチャーの能力によって、自分の手札が捨てられた時、カードを２枚まで、自分の墓地から手札に戻してもよい。': on({ when: 'onDiscard', who: 'self', byFoe: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 2, upTo: true }, to: 'hand' }] }),
  '次のうちいずれか１つを選ぶ。▶カードを２枚引く。▶相手のクリーチャーを２体まで選ぶ。次の自分のターンのはじめまで、それらのクリーチャーは攻撃もブロックもできない。': cast({ type: 'chooseOne', options: [
    { label: 'カードを2枚引く', effects: [{ type: 'draw', count: 2 }] },
    { label: '相手のクリーチャー2体までを攻撃もブロックもできなくする', effects: [{ type: 'grantKeyword', target: { ...foe(2), upTo: true }, keywords: { cannotAttack: true, cannotBlock: true }, untilNextTurn: true }] },
  ] }),
  // ワンダーチューン・MOTORS
  '自分のクリーチャーがバトルする時、カードを２枚引いてもよい。そうしたら、自分の手札を１枚捨てる。そのカードがクリーチャーなら、バトルしている自分のクリーチャーのパワーを、バトルの終わりまで+5000する。': on({ when: 'onOwnBattle', optional: true, effects: [
    { type: 'draw', count: 2 },
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' },
    when({ type: 'chosenMatches', filter: creature }, { type: 'powerMod', target: event, amount: 5000, thisBattle: true }),
  ] }),
  'このクリーチャーの攻撃中、相手は呪文を唱えられない。': { keywords: { attackSilence: true } },
  'このクリーチャーがバトルゾーンに出た時、カードを２枚まで引く。その後、引いたカードの数と同じ枚数の自分の手札を、好きな順序で山札の上に置く。': enter({ type: 'chooseOne', options: [2, 1, 0].map((count) => ({ label: `${count}枚引く`, effects: count ? [{ type: 'draw', count }, { type: 'move', target: { owner: 'self', zone: 'hand', count }, to: 'deckTop' }] : [] })) }),
  '自分の山札を見る。その中から多色カードを１枚選び、相手に見せてもよい。その後、自分の山札をシャッフルし、そのカードを山札の上に置く。': cast({ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { multicolor: true }, pickTo: 'deckTop', restTo: 'shuffle' }),
};
