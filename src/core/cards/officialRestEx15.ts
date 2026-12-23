// 手動が残っていた公式カードの文（ex15）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, Quantity, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const optional = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const when = (condition: Condition, ...then: EffectDef[]): EffectDef => ({ type: 'conditional', condition, then });
const creature: CardFilter = { cardType: 'creature' };
const own = (count: TargetSpec['count'], filter: CardFilter = creature): TargetSpec => ({ owner: 'self', zone: 'battle', count, filter });
const foe = (count: TargetSpec['count'], filter: CardFilter = creature): TargetSpec => ({ owner: 'opponent', zone: 'battle', count, filter });
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' };
const amount = (left: Quantity, op: '<=' | '>=' | '==', right: number): Condition => ({ type: 'compare', left, op, right });
const noShield: Condition = amount({ who: 'self', zone: 'shield' }, '<=', 0);
const CIVS = [['light', '光'], ['water', '水'], ['darkness', '闇'], ['fire', '火'], ['nature', '自然']] as const;
const burnMana = (filter?: CardFilter, owner: TargetSpec['owner'] = 'opponent'): EffectDef => ({ type: 'move', target: { owner, zone: 'mana', count: 'all', ...(filter ? { filter } : {}) }, to: 'graveyard' });
const dragheart = (...anyOf: CardFilter[]): EffectDef => ({ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, element: true, filter: { typeLabelIncludes: 'ドラグハート', anyOf } }, to: 'battle' });
/** 自分の最初のターンのはじめに、手札の他のカードを見せて、このフィールドを出す */
const startField = (filter: CardFilter): LineDef => ({
  handTriggers: [{ when: 'ownTurnStart', condition: { type: 'ownFirstTurn' }, cutIn: '', effects: [
    { type: 'choose', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { ...filter, excludeSelf: true } }, reveal: true },
    { type: 'ifChosen', then: [{ type: 'putSelfFromHand' }] },
  ] }],
});

export const REST_EX15: LineDefs = {
  // アドミラル・クイーン
  'このクリーチャーで攻撃するかわりに、タップして次の t 能力を使ってもよい。': { note: 't能力' },
  't プレイヤーを一人選ぶ。そのプレイヤーは、自身のマナゾーンからカードを２枚選び、手札に戻す。': on({ when: 'onTapAbility', effects: [{ type: 'chooseOne', options: (['opponent', 'self'] as const).map((owner) => ({
    label: owner === 'self' ? '自分' : '相手',
    effects: [{ type: 'move', target: { owner, zone: 'mana', count: 2, chooser: 'owner' }, to: 'hand' }],
  })) }] }),
  '各プレイヤーは、闇以外のカードをすべて、自身のマナゾーンから墓地に置く。': cast(burnMana({ not: { civilization: 'darkness' } }, 'any')),
  '相手がこのクリーチャーを選んだ時、自身のマナゾーンにあるカードをすべて墓地に置く。': on({ when: 'onTargeted', effects: [burnMana()] }),
  // ジョラゴン・ビッグ100
  'このクリーチャーが出た時、このターン、自分のクリーチャー１体のパワーを２倍する。その後、相手のクリーチャーを１体選んでもよい。その２体をバトルさせる。相手のクリーチャーがそのバトルに負けたら、それと同じコストを持つ相手のクリーチャーをすべて、持ち主の山札の下に置く。': enter(
    { type: 'choose', target: own(1) },
    { type: 'powerMod', target: chosen, amount: 0, double: true },
    { type: 'fight', target: { ...foe(1), upTo: true }, fighter: 'chosen' },
    when({ type: 'chosenLostBattle' }, { type: 'move', target: foe('all', { ...creature, costInChosen: true }), to: 'deckBottom' }),
  ),
  '進化V：ドラゴン・ゾンビ１体とファイアー・バード１体を重ねた上に置く。': { evolveSpec: { zones: ['battle'], count: 2, slots: [{ ...creature, race: 'ドラゴン・ゾンビ' }, { ...creature, race: 'ファイアー・バード' }] } },
  // 完全決闘
  '自分のシールドが４つ以下なら、合計５つになるよう、山札の上からカードをシールド化する。': cast({ type: 'repeat', per: { who: 'self', zone: 'shield', shortOf: 5 }, unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'shield' }] }),
  '次の自分のターンのはじめまで、自分のシールドはブレイクされない。': cast({ type: 'turnStatic', static: { type: 'fortifiedUnbreakable', all: true }, untilNextTurn: true }),
  'このクリーチャーは、自分の墓地にあるファイアー・バード１体につき「パワーアタッカー+1000」を得る。': statics({ type: 'powerMod', amount: 1000, attackingOnly: true, perCount: { who: 'self', zone: 'graveyard', filter: { ...creature, race: 'ファイアー・バード' } }, appliesTo: { owner: 'self', onlySelf: true } }),
  // ジョー！ジョー！友ジョー！（光→水→闇→火→自然の順に1体ずつ選ぶ）
  '自分の山札の上から５枚を見る。その中から、コスト９以下の光のクリーチャー、水のクリーチャー、闇のクリーチャー、火のクリーチャー、自然のクリーチャーをそれぞれ１体ずつ選び、出してもよい。その後、残りを手札に加える。次の自分のターンのはじめまで、こうして出したクリーチャーに「スピードアタッカー」「スレイヤー」「ブロッカー」を与える。': cast((() => {
    const picks = CIVS.map(([civilization]) => ({ pickCount: 1, pickFilter: { ...creature, civilization, maxCost: 9 }, pickTo: 'battle' as const, pickGrant: { keywords: { speedAttacker: true, slayer: true, blocker: true }, untilNextTurn: true } }));
    return { type: 'lookAtTop', count: 5, ...picks[0], more: picks.slice(1), restTo: 'hand' };
  })()),
  '相手は、自身のシールドをすべて手札に加える。': cast({ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 'all' }, to: 'hand', shieldTrigger: true }),
  '文明を１つ選び、その文明を持つ相手のクリーチャーをすべてタップする。': cast({ type: 'chooseOne', options: CIVS.map(([civilization, label]) => ({ label, effects: [{ type: 'tap', target: foe('all', { ...creature, civilization }) }] })) }),
  '相手のシールドを１つ選び、持ち主の墓地に置く。その後、相手のシールドが１つもなければ、自分はゲームに勝利する。': cast({ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 1 }, to: 'graveyard' }, when(amount({ who: 'opponent', zone: 'shield' }, '<=', 0), { type: 'winGame' })),
  'このターン、ゴッド、フェニックス、またはクリエイターそれぞれの最初の攻撃の終わりに、そのクリーチャーをアンタップする。': cast({ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { untapAtFirstAttackEnd: true }, appliesTo: { owner: 'any', filter: { ...creature, races: ['ゴッド', 'フェニックス', 'クリエイター'] } } } }),
  '自分の山札をシャッフルし、その後、一番上のカードを表向きにする。そのカードがゼニスなら、コストを支払わずに召喚してもよい。ゼニスでなければ、そのカードを手札に加える。': cast({ type: 'shuffleDeck' }, { type: 'revealTopCard', ifRace: 'ゼニス', ifRaceElse: 'hand' }),
  '相手のタップしていないクリーチャーを１体破壊する。そのクリーチャーよりコストが小さい、進化ではないクリーチャーを１体、自分の墓地から出してもよい。': cast(
    { type: 'destroy', target: foe(1, { ...creature, untapped: true }) },
    { type: 'ifChosen', then: [optional({ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { ...creature, nonEvolution: true, ltCostOfChosen: true } }, to: 'battle' })] },
  ),
  // ブラック・タッチ
  '相手の手札を見て、その中からコストが一番大きいカードを１枚選び、捨てさせる。その後、そのコスト以下のクリーチャーを１体、自分の墓地から手札に戻す。': cast(
    { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, filter: { highestCost: true } }, to: 'graveyard' },
    { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, maxCostOfChosen: true, filter: creature }, to: 'hand' }] },
  ),
  '自分のクリーチャーを好きな数破壊する。その後、こうして破壊したクリーチャー１体につき２枚カードを引く。': cast({ type: 'destroy', target: { ...own(99), upTo: true } }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 2 }] }),
  'このクリーチャーが出た時、コスト２以下のドラグハート１枚、または、コスト４以下の火のドラグハートを１枚、自分の超次元ゾーンから出す。': enter(dragheart({ maxCost: 2 }, { maxCost: 4, civilization: 'fire' })),
  'このクリーチャーが出た時、コスト３以下のドラグハートを１枚、または、自然のコスト５以下のドラグハートを１枚、自分の超次元ゾーンから出す。': enter(dragheart({ maxCost: 3 }, { maxCost: 5, civilization: 'nature' })),
  '次のうちいずれか１つを選ぶ。バトルゾーンに自分のエンジェル・コマンドがあれば、両方を選んでもよい。▶相手のクリーチャーを１体選ぶ。相手はそれを山札に加えてシャッフルし、その後カードを１枚引く。▶相手のクリーチャーをすべてタップする。': cast({
    type: 'chooseOne',
    bothIf: amount({ who: 'self', zone: 'battle', filter: { ...creature, race: 'エンジェル・コマンド' } }, '>=', 1),
    options: [
      { label: '相手のクリーチャーを1体、山札に加えてシャッフルする', effects: [{ type: 'move', target: foe(1), to: 'deckBottom', shuffled: true }, { type: 'ifChosen', then: [{ type: 'draw', count: 1, who: 'opponent' }] }] },
      { label: '相手のクリーチャーをすべてタップする', effects: [{ type: 'tap', target: foe('all') }] },
    ],
  }),
  '自分の墓地にあるカードの枚数と同じかそれ以下のコストを持つ相手のクリーチャーを１体破壊する。': cast({ type: 'destroy', target: foe(1, { ...creature, maxCostCount: { who: 'self', zone: 'graveyard' } }) }),
  '自分のクリーチャーを１体破壊する。その後、そのクリーチャーが持っていた文明の数だけ、自分の山札の上からカードをマナゾーンに置く。': cast(
    { type: 'destroy', target: own(1) },
    { type: 'ifChosen', then: [{ type: 'repeat', per: { who: 'any', zone: 'battle', inChosen: true, distinctCivs: true }, unit: 1, effects: [{ type: 'addManaFromDeck', count: 1 }] }] },
  ),
  '自分のナイトが破壊された時、自分の手札から光または闇の、コスト６以下のナイト呪文または「S・トリガー」付き呪文を１枚、コストを支払わずに唱えてもよい。': (() => {
    const a: Omit<TriggeredAbility, 'when'> = { who: 'self', filter: { ...creature, race: 'ナイト' }, optional: true, effects: [
      { type: 'playFromHandFree', filter: { cardType: 'spell', civilizations: ['light', 'darkness'], maxCost: 6, anyOf: [{ race: 'ナイト' }, { hasKeyword: 'shieldTrigger' }] } },
    ] };
    return on({ when: 'onDestroyed', ...a }, { when: 'onOtherDestroyed', ...a });
  })(),
  // 黒神龍アマデウス /「ぼくだって！決闘者なんだ」
  '自分のマナゾーンまたは墓地に、同じ名前を持つカードが２枚以上あれば、このクリーチャーを破壊する。': { keywords: { suicideOnTwins: true } },
  '自分の山札の上から１枚目をマナゾーンに置く。その後、それと同じコストを持つ他のカードが自分のマナゾーンになければ、自分の山札の上から１枚目をマナゾーンに置く。': cast(
    { type: 'deckTopTo', count: 1, to: 'mana' },
    { type: 'ifChosen', then: [when(amount({ who: 'self', zone: 'mana', filter: { costInChosen: true } }, '<=', 1), { type: 'addManaFromDeck', count: 1 })] },
  ),
  '相手のクリーチャーを１体破壊する。次の自分のターンのはじめまで、相手はそれと同じ名前のクリーチャーを出せず、同じ名前のクリーチャーで攻撃もブロックもできない。': cast(
    { type: 'destroy', target: foe(1) },
    { type: 'ifChosen', then: [
      { type: 'turnStatic', static: { type: 'cannotEnter', who: 'opponent', filter: { ...creature, sameNameAsChosen: true } }, untilNextTurn: true },
      { type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotAttack: true, cannotBlock: true }, appliesTo: { owner: 'opponent', filter: { ...creature, sameNameAsChosen: true } } }, untilNextTurn: true },
    ] },
  ),
  '名前に《ボルシャック》とある自分のクリーチャーの召喚コストを２少なくしてもよい。ただし、コストは０以下にはならない。': statics({ type: 'costMod', amount: -2, appliesTo: { owner: 'self', filter: { ...creature, nameIncludes: 'ボルシャック' } } }),
  '名前に《ボルシャック》とある自分のクリーチャーすべてに「スピードアタッカー」を与える。': statics({ type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', filter: { ...creature, nameIncludes: 'ボルシャック' } } }),
  // 無限攻撃革命：上の文で選んだクリーチャーの攻撃
  '革命０：このターン、そのクリーチャーが攻撃する時、自分のシールドが１つもなければ、そのクリーチャーをアンタップする。': cast({ type: 'turnStatic', static: { type: 'onOpponentAttack', chosenOnly: true, effects: [when(noShield, { type: 'untap', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'event' } })] } }),
  'このターン、次に召喚する自分のドラゴンの召喚コストを最大３少なくする。ただし、コストは０以下にならない。次の自分のターンのはじめまで、そのドラゴンに「スピードアタッカー」と「ブロッカー」を与える。このターンの終わりに、そのドラゴンをアンタップする。': cast({ type: 'nextSummonDiscount', amount: 3, min: 1, filter: { ...creature, race: 'ドラゴン' }, then: [
    { type: 'grantKeyword', target: 'self', keywords: { speedAttacker: true, blocker: true }, untilNextTurn: true },
    { type: 'atTurnEnd', effects: [{ type: 'selfAction', action: 'untap' }] },
  ] }),
  '自分の最初のターンのはじめに、このフィールドが自分の手札にあれば、自分の手札にある他のドラゴンを１枚相手に見せてもよい。そうしたら、このフィールドを出す。': startField({ race: 'ドラゴン' }),
  '自分の最初のターンのはじめに、このフィールドが自分の手札にあれば、自分の手札にある他の多色カードを１枚、相手に見せてもよい。そうしたら、このフィールドを出す。': startField({ multicolor: true }),
  'すべてのゾーンにある自分のクリーチャーは種族にワールド・ドラゴンを追加する。': statics({ type: 'addRace', race: 'ワールド・ドラゴン', allZones: true }),
  '自分のターンに自分の手札が７枚以上あれば、各ターンに一度、自分のリキッド・ピープルを１体、コストを支払わずに召喚してもよい。': statics({ type: 'grantAltPlay', filter: { ...creature, race: 'リキッド・ピープル' }, oncePerTurn: true, alt: { name: 'コストを支払わない', cost: 0, civilizations: [], condition: amount({ who: 'self', zone: 'hand' }, '>=', 7) } }),
  '革命２：自分のシールドが２つ以下なら、自分の手札に加えるシールドカードすべてに「S・トリガー」を与える。': statics({ type: 'shieldTriggerGrant', filter: {}, allSides: true, condition: amount({ who: 'self', zone: 'shield' }, '<=', 2) }),
  '多色カードを自分のマナゾーンに置いた時、そのカードをアンタップする。': on({ when: 'onManaPut', filter: { multicolor: true }, effects: [{ type: 'untap', target: { owner: 'self', zone: 'mana', count: 'all', ref: 'event' } }] }),
  '各プレイヤーは、すべてのクリーチャーを自身のマナゾーンから出す。これらのクリーチャーが出ることによって起こる効果はすべて無視する。': cast({ type: 'move', target: { owner: 'any', zone: 'mana', count: 'all', filter: creature }, to: 'battle', silent: true }),
  // 切札ジョー&ジョラゴン（表向きにした2枚は、選び終わるまで山札の上に残る）
  'このクリーチャーが攻撃する時、自分の山札の上から２枚を表向きにする。その後、バトルゾーンにある相手のカードを、コストの合計がその２枚のコストの合計より少なくなるよう、好きな数選ぶ。相手はそれらを好きな順序で山札の下に置く。その後、自分は、こうして表向きにした２枚を手札に加える。': on({ when: 'onAttack', effects: [
    { type: 'lookAtTop', count: 2, pickCount: 2, pickAll: true, mustPick: true, pickFaceUp: true, pickTo: 'none', restTo: 'top' },
    { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 99, upTo: true, element: true, maxTotalCostOfChosen: true, chosenCostPlus: -1 }, to: 'deckBottom' },
    { type: 'deckTopTo', count: 2, to: 'hand' },
  ] }),
  '禁断機動：このクリーチャーの封印がすべてなくなった時、このターンの後に自分のターンを追加する。': on({ when: 'onSealsCleared', effects: [{ type: 'extraTurn' }] }),
  // 最強熱血 オウギンガ
  'このクリーチャーが攻撃する時、または相手がこのクリーチャーを選んだ時、コスト10以下のドラグハート・クリーチャーを１体、自分の超次元ゾーンから出す。そのクリーチャーにそのターン、「スピードアタッカー」を与える。': (() => {
    const effects: EffectDef[] = [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter: { ...creature, typeLabelIncludes: 'ドラグハート', maxCost: 10 } }, to: 'battle', grant: { keywords: { speedAttacker: true } } }];
    return on({ when: 'onAttack', effects }, { when: 'onTargeted', effects });
  })(),
  '自分のシールドがブレイクされる時、そのシールドを見る。それを手札に加えるかわりに墓地に置いてもよい。そうしたら、こうして墓地に置いたカードのいずれかと同じコストのハンター・サイキック・クリーチャーを１体、自分の超次元ゾーンから出す。': statics({ type: 'brokenToGraveSummon', filter: { ...creature, race: 'ハンター', typeLabelIncludes: 'サイキック' } }),
};
