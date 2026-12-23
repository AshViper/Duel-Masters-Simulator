// 手動が残っていた公式カードの文（rp07）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, Keywords, Quantity, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const count = (left: Omit<Quantity, 'who'>, op: '>=' | '<=', right: number): Condition => ({ type: 'compare', left: { who: 'self', ...left } as Quantity, op, right });
const creature: CardFilter = { cardType: 'creature' };
const own = (n: number, filter: CardFilter = creature): TargetSpec => ({ owner: 'self', zone: 'battle', count: n, filter });
const foe = (n: number, filter: CardFilter = creature): TargetSpec => ({ owner: 'opponent', zone: 'battle', count: n, filter });
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' };
const event: TargetSpec = { owner: 'any', zone: 'battle', count: 1, ref: 'event' };
const selfKeyword = (keywords: Keywords, condition: Condition): StaticAbility => ({ type: 'grantKeyword', keywords, appliesTo: { owner: 'self', onlySelf: true }, condition });
/** バトルゾーンにある自分のクリーチャーの数が相手より多ければ */
const moreCreatures: Condition = { type: 'compare', left: { who: 'self', zone: 'battle', filter: creature }, op: '>', right: { who: 'opponent', zone: 'battle', filter: creature } };
const ggg = count({ zone: 'hand' }, '<=', 1);
const faceUp3 = count({ zone: 'shield', filter: { faceUp: true } }, '>=', 3);
const kan: CardFilter = { ...creature, nameIncludes: '漢' };
/** 1体を強くして、シールドをさらに1つブレイクさせる */
const boost = (target: TargetSpec, amount: number): EffectDef[] => [{ type: 'powerMod', target, amount }, { type: 'grantKeyword', target: chosen, keywords: { extraBreak: 1 } }];
const both = (whens: TriggeredAbility['when'][], ab: Omit<TriggeredAbility, 'when'>): LineDef => on(...whens.map((w) => ({ when: w, ...ab })));
const untilMyTurn = (s: StaticAbility): EffectDef => ({ type: 'turnStatic', untilNextTurn: true, static: s });
const freeze: StaticAbility = { type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'any', filter: { ...creature, maxPower: 5000 } } };

const ageage: EffectDef[] = [
  { type: 'move', target: { owner: 'any', zone: 'shield', count: 1, upTo: true }, to: 'deckBottom' },
  { type: 'ifChosen', then: [{ type: 'deckTopTo', count: 1, to: 'shield', who: 'chosenOwner' }] },
];
const trap = cast({
  type: 'chooseOne',
  options: [
    { label: '相手のアンタップしているクリーチャーを1体、マナゾーンに置く', effects: [{ type: 'move', target: foe(1, { ...creature, untapped: true }), to: 'mana' }] },
    { label: '次の自分のターンのはじめまで、パワー5000以下のクリーチャーはプレイヤーを攻撃できない', effects: [untilMyTurn(freeze)] },
  ],
});

export const REST_N: LineDefs = {
  '相手は、自身のターンに１体しかクリーチャーをバトルゾーンに出せない。': statics({ type: 'playLimit', who: 'opponent', what: 'creature', max: 1, ownTurnOnly: true }),
  'バトルゾーンにある自分のクリーチャーの数が相手より多ければ、このクリーチャーに「ブロッカー」を与え、自分のターンの終わりにアンタップする。': {
    ...statics(selfKeyword({ blocker: true }, moreCreatures)),
    ...on({ when: 'onTurnEnd', who: 'self', condition: moreCreatures, effects: [{ type: 'selfAction', action: 'untap' }] }),
  },
  'このクリーチャーがタップされた時、カードを１枚引く。その後、コスト５以下の進化ではないクリーチャーを１体、自分の手札からバトルゾーンに出してもよい。': on({
    when: 'onTap',
    effects: [{ type: 'draw', count: 1 }, { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { ...creature, nonEvolution: true, maxCost: 5 } }, to: 'battle' }],
  }),
  'このクリーチャーがバトルゾーンを離れる時、かわりに自分の他の光のクリーチャーを１体破壊してもよい。': {
    replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'destroyOther', optional: true, byFilter: { ...creature, civilization: 'light' } }],
  },
  'このクリーチャーが召喚によってバトルゾーンに出た時、それがこのゲーム中にバトルゾーンに出した最初の《次元の嵐 スコーラー》なら、このターンの後で自分のターンをもう一度行う。': on({
    when: 'onSummon',
    condition: { type: 'and', conditions: [{ type: 'entry', self: true, summoned: true }, { type: 'firstOfName' }] },
    effects: [{ type: 'extraTurn' }],
  }),
  '自分のクリーチャーを１体選ぶ。そのクリーチャーに含まれるカード１枚につき、カードを１枚引いてもよい。その後、そのクリーチャーに含まれるカード１枚につき、相手のクリーチャーを１体選び、持ち主の手札に戻す。': cast(
    { type: 'choose', target: own(1) },
    { type: 'repeat', per: { who: 'self', zone: 'battle', inChosen: true }, unit: 1, effects: [{ type: 'optional', effects: [{ type: 'draw', count: 1 }] }] },
    { type: 'repeat', per: { who: 'self', zone: 'battle', inChosen: true }, unit: 1, effects: [{ type: 'bounce', target: foe(1) }] },
  ),
  'このターン、自分の手札の枚数以下のコストを持つ呪文を、相手は唱えられない。': cast({ type: 'turnStatic', static: { type: 'cannotCast', who: 'opponent', filter: { cardType: 'spell', maxCostCount: { who: 'self', zone: 'hand' } } } }),
  '相手のクリーチャーが攻撃またはブロックした時、相手は自身の他のクリーチャーを１体選び、破壊する。': both(['onOtherAttack', 'onOtherBlock'], {
    who: 'opponent',
    effects: [{ type: 'destroy', target: { ...foe(1), chooser: 'owner', exceptEvent: true } }],
  }),
  'このクリーチャーは、各ターンはじめて攻撃する時、アンタップする。': on({ when: 'onAttack', oncePerTurn: true, effects: [{ type: 'selfAction', action: 'untap' }] }),
  '自分のマナゾーンにある自然のカードが６枚以下なら、このクリーチャーはアンタップしない。': statics(selfKeyword({ noUntap: true, untapOnlyAtTurnStart: true }, count({ zone: 'mana', filter: { civilization: 'nature' } }, '<=', 6))),
  'このクリーチャーがバトルゾーンに出た時、あるいは、相手の呪文の効果またはクリーチャーの能力によってこのクリーチャーが自分の手札から捨てられた時、異なるコストを持つ呪文を好きな数、自分の墓地から手札に戻してもよい。': both(['onSummon', 'onSelfDiscardedByFoe'], {
    effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 99, upTo: true, distinctCost: true, filter: { cardType: 'spell' } }, to: 'hand' }],
  }),
  '相手は、自身のシールドゾーンにある表向きのクリーチャーと同じ名前のクリーチャーをバトルゾーンに出せない。': statics({ type: 'cannotEnter', who: 'opponent', filter: { ...creature, nameInOwnerFaceUpShield: true } }),
  '相手のコスト８以下の、進化ではないクリーチャーを１体選び、持ち主のシールド１つの上に表向きにして置く。（そのシールドの束は１つと数える）': cast({ type: 'move', target: foe(1, { ...creature, nonEvolution: true, maxCost: 8 }), to: 'shieldTop' }),
  '呪文の効果によって相手がクリーチャーを選ぶ時、このクリーチャーは選ばれない。': { keywords: { untargetableBySpellCost: 999 } },
  '自分の手札を１枚選び、残りを捨てる。このターンの終わりに、このターン中に攻撃したクリーチャー１体につき１枚、カードを引く。': cast(
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 'all', keep: 1, filter: { excludeSelf: true } }, to: 'graveyard' },
    { type: 'atTurnEnd', effects: [{ type: 'repeat', per: { who: 'any', zone: 'battle', attackedCreatures: true }, unit: 1, effects: [{ type: 'draw', count: 1 }] }] },
  ),
  '相手のクリーチャーは、バトルゾーンに出たターン、プレイヤーを攻撃できない。': statics({ type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'opponent', filter: { ...creature, enteredThisTurn: true } } }),
  'このクリーチャーがバトルゾーンに出た時、自分のシールドを１つ、手札に加えてもよい。その後、自分の手札を１枚裏向きのまま、新しいシールドとして自分のシールドゾーンに加えてもよい。（こうして手札に加えたシールドの「S・トリガー」を使ってもよい）': enter(
    { type: 'move', target: { owner: 'self', zone: 'shield', count: 1, upTo: true }, to: 'hand' },
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true }, to: 'shield' },
  ),
  'このクリーチャーを召喚するコストを１少なくしてもよい。そうしたら、このクリーチャーはタップしてバトルゾーンに出る。': { altPlays: [{ name: 'コストを1少なくし、タップして出す', reduce: 1, tapped: true }] },
  '次の自分のターンのはじめまで、相手は、自身のマナゾーンにあるカードの枚数よりコストが大きいクリーチャーをバトルゾーンに出した時、そのクリーチャーを自身の山札の一番下に置く。': cast(
    untilMyTurn({ type: 'turnTrigger', ability: { when: 'onOtherSummon', who: 'opponent', filter: { ...creature, costAboveOwnerMana: true }, effects: [{ type: 'move', target: event, to: 'deckBottom' }] } }),
  ),
  'このクリーチャーがバトルゾーンに出た時、カードを２枚引く。その後、自分の手札の枚数よりコストが小さい他のクリーチャーをすべて持ち主の手札に戻す。': enter(
    { type: 'draw', count: 2 },
    { type: 'bounce', target: { owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, excludeSelf: true, costBelowCount: { who: 'self', zone: 'hand' } } } },
  ),
  '自分の山札をシャッフルし、その後、上から１枚目を見る。それがコスト７以下の呪文なら、コストを支払わずに唱えてもよい。': cast(
    { type: 'shuffleDeck' },
    { type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: { cardType: 'spell', maxCost: 7 }, pickTo: 'none', restTo: 'top' },
    { type: 'ifChosen', then: [{ type: 'playFree', target: { owner: 'self', zone: 'deck', count: 1, ref: 'chosen' }, as: 'spell' }] },
  ),
  'この呪文を自分の手札から唱えた時、闇のカードを２枚、自分の手札から捨ててもよい。そうしたら、この呪文を自分の墓地からコストを支払わずに唱える。': cast({ type: 'recastSelf', discard: { count: 2, filter: { civilization: 'darkness' } } }),
  '自分のクリーチャーと相手のクリーチャーを１体ずつ選ぶ。その２体をバトルさせる。': cast({ type: 'choose', target: own(1) }, { type: 'fight', fighter: 'chosen', target: foe(1) }),
  '自分の手札を１枚捨てる。相手のクリーチャーを、コストの合計がその捨てた手札のコスト以下になるように好きな数選び、破壊する。': cast(
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { excludeSelf: true } }, to: 'graveyard' },
    { type: 'ifChosen', then: [{ type: 'destroy', target: { ...foe(99), upTo: true, maxTotalCostOfChosen: true } }] },
  ),
  'このクリーチャーがバトルゾーンを離れた時、そのターン、自分のクリーチャー１体のパワーは+5000され、シールドをさらに１つブレイクする。': on({ when: 'onLeave', effects: boost(own(1), 5000) }),
  'シンパシー：《漢》と名前にあるクリーチャー（このクリーチャーを召喚する時支払うコストは、バトルゾーンにある自分の《漢》と名前にあるクリーチャー１体につき１少なくなる。ただしコストは０以下にならない）': {
    selfCost: { amount: 1, unit: 1, min: 1, per: { who: 'self', zone: 'battle', filter: kan } },
  },
  '自分の他の、《漢》と名前にあるクリーチャーはすべて、パワーを+4000され、シールドをさらに１つブレイクする。': statics(
    { type: 'powerMod', amount: 4000, appliesTo: { owner: 'self', filter: { ...kan, excludeSelf: true } } },
    { type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', filter: { ...kan, excludeSelf: true } } },
  ),
  '自分の《漢》と名前にあるクリーチャーが攻撃する時、《漢》と名前にあるクリーチャーを１体、自分のマナゾーンからバトルゾーンに出してもよい。': on(
    { when: 'onAttack', condition: { type: 'selfMatches', filter: kan }, effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: kan }, to: 'battle' }] },
    { when: 'onOtherAttack', who: 'self', filter: kan, effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: kan }, to: 'battle' }] },
  ),
  'このクリーチャーがバトルゾーンに出た時、または攻撃する時、いずれかのプレイヤーのシールドゾーンからシールドを１つ選んでもよい。そうしたら、その持ち主はそれを自身の山札の一番下に置き、その後、自身の山札の上から１枚目を裏向きのまま、新しいシールドとしてシールドゾーンに置く。':
    both(['onSummon', 'onAttack'], { effects: ageage }),
  '自分のシールドゾーンにカードが置かれた時、このクリーチャーを自分の手札からバトルゾーンに出してもよい。': { handTriggers: [{ when: 'ownShieldAdded' }] },
  '次の自分のターンのはじめまで、自分のクリーチャーがタップした時、カードを１枚引いてもよい。': cast(
    untilMyTurn({ type: 'turnTrigger', ability: { when: 'onOtherTap', who: 'self', filter: creature, optional: true, effects: [{ type: 'draw', count: 1 }] } }),
  ),
  'このクリーチャーの攻撃の終わりに、その攻撃中にこのクリーチャーがシールドをブレイクしていたら、カードを２枚引く。': on({ when: 'onAttackEnd', condition: { type: 'brokeThisAttack' }, effects: [{ type: 'draw', count: 2 }] }),
  'このクリーチャーが攻撃する時、それがNEO進化クリーチャーでなければ、自分の手札を１枚捨てる。': on({
    when: 'onAttack',
    condition: { type: 'not', condition: { type: 'selfIsEvolution' } },
    effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }],
  }),
  '相手は自身の手札を２枚選び、残りを捨てる。': cast({ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all', keep: 2, chooser: 'owner' }, to: 'graveyard' }),
  'このクリーチャーがバトルゾーンに出た時、そのターン、自分の他のクリーチャー１体のパワーは+4000され、シールドをさらに１つブレイクする。': enter(...boost(own(1, { ...creature, excludeSelf: true }), 4000)),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を見る。そのうちの１枚を自分のマナゾーンに、１枚を山札の一番下に、１枚を山札の一番上に置く。': enter(
    { type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickTo: 'mana', restTo: 'top' },
    { type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'deckBottom', restTo: 'top' },
  ),
  '次のうちいずれか１つを選ぶ。▶相手のアンタップしているクリーチャーを１体選び、持ち主のマナゾーンに置く。▶次の自分のターンのはじめまで、パワー5000以下のクリーチャーはプレイヤーを攻撃できない。': trap,
  '相手のクリーチャーがこのクリーチャーとバトルして破壊される時、相手はそのクリーチャーを自身の墓地に置くかわりに山札の一番下に置く。': { keywords: { battleFoeToDeck: true } },
  'バトルゾーンにある自分のクリーチャーの数が相手より多ければ、このクリーチャーをアンタップして、相手クリーチャーの攻撃先をこのクリーチャーまたは自分のタップしているクリーチャーに変更してもよい。': statics(selfKeyword({ untapGuard: true }, moreCreatures)),
  'G・G・G：自分の手札が１枚以下なら、このクリーチャーはバトルで破壊されない。': statics(selfKeyword({ battleImmuneVsPowerAtMost: 1e9 }, ggg)),
  '相手のクリーチャーが攻撃する時、自分のシールドゾーンにある表向きのカードを３枚、裏向きにしてもよい。そうしたら、このクリーチャーを自分の手札からバトルゾーンに出す。': {
    handTriggers: [{ when: 'opponentAttack', condition: faceUp3, cutIn: '', effects: [{ type: 'faceDownShieldCards', count: 3 }, { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { selfOnly: true } }, to: 'battle' }] }],
  },
  '自分のシールドゾーンに表向きのカードが３枚以上あれば、このクリーチャーはバトルゾーンを離れない。': statics(selfKeyword({ cannotLeave: true }, faceUp3)),
};
