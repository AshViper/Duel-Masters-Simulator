// デッキ商品（DMD / DMSD / DMBD ほか）の手動だった文。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される）
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, Keywords, Quantity, StaticAbility, TargetSpec, TriggeredAbility, TriggerEvent } from './types';

const creature: CardFilter = { cardType: 'creature' };
const dragon: CardFilter = { ...creature, race: 'ドラゴン' };
const own = (count: number | 'all' = 1, filter: CardFilter = creature): TargetSpec => ({ owner: 'self', zone: 'battle', count, filter });
const foe = (count: number | 'all' = 1, filter: CardFilter = creature): TargetSpec => ({ owner: 'opponent', zone: 'battle', count, filter });
const at = (owner: TargetSpec['owner'], zone: TargetSpec['zone'], count: number | 'all', filter?: CardFilter): TargetSpec => ({ owner, zone, count, ...(filter ? { filter } : {}) });
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' };
const event: TargetSpec = { owner: 'any', zone: 'battle', count: 1, ref: 'event' };
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const attack = (...effects: EffectDef[]): LineDef => on({ when: 'onAttack', effects });
const when = (events: TriggerEvent[], effects: EffectDef[], rest: Partial<TriggeredAbility> = {}): LineDef => on(...events.map((w): TriggeredAbility => ({ when: w, effects, ...rest })));
const may = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const gain = (target: TargetSpec | 'self', keywords: Keywords, untilNextTurn?: boolean): EffectDef => ({ type: 'grantKeyword', target, keywords, ...(untilNextTurn ? { untilNextTurn } : {}) });
const self = (keywords: Keywords, condition?: Condition): StaticAbility => ({ type: 'grantKeyword', keywords, appliesTo: { owner: 'self', onlySelf: true }, ...(condition ? { condition } : {}) });
const count = (q: Quantity, op: '>=' | '<=', right: number): Condition => ({ type: 'compare', left: q, op, right });
const moreShields: Condition = { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '>', right: { who: 'opponent', zone: 'shield' } };
const fewShields = count({ who: 'self', zone: 'shield' }, '<=', 2);
const metallica: CardFilter = { ...creature, race: 'メタリカ' };

/** 自分のマナと同じ文明の、コスト n 以下のドラグハート・ウエポンを超次元ゾーンから装備して出す */
const weapon = (maxCost: number): EffectDef => ({ type: 'move', target: at('self', 'hyperspatial', 1, { typeLabelIncludes: 'ウエポン', maxCost, sharesCivOwnerMana: true }), to: 'battle', attachToSource: true });
const graveDown: EffectDef = { type: 'powerMod', target: foe(), amount: -1000, perCount: { who: 'self', zone: 'graveyard' } };
const darkOrAura = at('self', 'graveyard', 1, { civilization: 'darkness', anyOf: [creature, { typeLabelIncludes: 'オーラ' }] });

const requiem: EffectDef[] = [{ type: 'choose', target: own() }, { type: 'powerMod', target: chosen, amount: 50000 }, gain(chosen, { breaker: 99, untapOnBattleWin: true })];

export const REST_SD: LineDefs = {
  // ---- DMD ----
  '自分のターンの終わりに、そのターン、このクリーチャーがシールドをブレイクしていた場合、このクリーチャーを自分の手札に戻す。': on({ when: 'onTurnEnd', who: 'self', condition: { type: 'brokeShieldThisTurn' }, effects: [{ type: 'selfAction', action: 'toHand' }] }),
  'このクリーチャーは光以外のクリーチャーを攻撃できない。': statics(self({ creatureTargetOnly: { civilization: 'light' } })),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある自分のハンターを数える。その数以下のコストを持つ相手のクリーチャーを１体破壊する。': enter({ type: 'destroy', target: foe(1, { ...creature, maxCostCount: { who: 'self', zone: 'battle', filter: { race: 'ハンター' } } }) }),
  '他のクリーチャーがバトルゾーンに置かれた時、カードを１枚引いてもよい。': when(['onOtherSummon'], [may({ type: 'draw', count: 1 })], { who: 'any' }),
  '相手はバトルゾーンにある自身の、エグザイルではないクリーチャーを2体選び、マナゾーンに置く': cast({ type: 'move', target: { ...foe(2, { ...creature, not: { typeLabelIncludes: 'エグザイル' } }), chooser: 'owner' }, to: 'mana' }),
  '相手のターン中に自分のシールドがブレイクされた時、このクリーチャーは相手のシールドを１枚ブレイクする。': on({ when: 'onShieldBroken', who: 'self', condition: { type: 'opponentTurn' }, effects: [{ type: 'breakShields', count: 1 }] }),
  'バトルゾーンに相手のサイキック・クリーチャーがある時、自分のクリーチャーはすべてバトルに勝つ。': statics({ type: 'grantKeyword', keywords: { winsAllBattles: true }, appliesTo: { owner: 'self', filter: creature }, condition: count({ who: 'opponent', zone: 'battle', filter: { ...creature, typeLabelIncludes: 'サイキック' } }, '>=', 1) }),
  '光臨-自分のターンの終わりに、このクリーチャーがタップされていた場合、自分の山札を見る。その中からコスト８以下の無色クリーチャーを１体選び、バトルゾーンに出してもよい。その後、山札をシャッフルする。': on({ when: 'onTurnEnd', who: 'self', condition: { type: 'selfTapped' }, effects: [{ type: 'move', target: { ...at('self', 'deck', 1, { ...creature, civilization: 'zero', maxCost: 8 }), upTo: true }, to: 'battle' }, { type: 'shuffleDeck' }] }),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある光以外のクリーチャーをすべて、新しいシールドとして持ち主のシールドゾーンに裏向きにして加える。': enter({ type: 'toShield', target: { owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, not: { civilization: 'light' } } } }),
  'このクリーチャーまたは自分のコスト３以下の光のクリーチャーをバトルゾーンに出した時、バトルゾーンにある相手のクリーチャーを１体選び、タップしてもよい。そのクリーチャーは、次の相手のターンのはじめにアンタップされない。': on(
    { when: 'onSummon', effects: [may({ type: 'choose', target: foe() }, { type: 'tap', target: chosen }, gain(chosen, { noUntap: true }, true))] },
    { when: 'onOtherSummon', who: 'self', filter: { ...creature, civilization: 'light', maxCost: 3 }, effects: [may({ type: 'choose', target: foe() }, { type: 'tap', target: chosen }, gain(chosen, { noUntap: true }, true))] },
  ),
  'このクリーチャーをバトルゾーンに出した時、自分のマナゾーンにあるカードがすべて水のカードなら、バトルゾーンにあるクリーチャーを１体選び、持ち主の手札に戻してもよい。': enter({ type: 'conditional', condition: count({ who: 'self', zone: 'mana', filter: { not: { civilization: 'water' } } }, '<=', 0), then: [{ type: 'bounce', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, filter: creature } }] }),
  '自分のドラゴンはすべて、シールドをさらに１枚ブレイクする。': statics({ type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', filter: dragon } }),
  'マナ武装 ７：このクリーチャーをバトルゾーンに出した時、自分のマナゾーンに火のカードが７枚以上あれば、《怒英雄 ガイムソウ》以外の進化ではない火のクリーチャーを１体、自分の手札からバトルゾーンに出してもよい。そのクリーチャーは「スピードアタッカー」を得、ターンの終わりにバトルゾーンから自分の手札に戻す。': enter({ type: 'conditional', condition: count({ who: 'self', zone: 'mana', filter: { civilization: 'fire' } }, '>=', 7), then: [{ type: 'move', target: { ...at('self', 'hand', 1, { ...creature, civilization: 'fire', nonEvolution: true, not: { nameEquals: '怒英雄 ガイムソウ' } }), upTo: true }, to: 'battle', grant: { keywords: { speedAttacker: true } }, endOfTurn: 'hand' }] }),
  'マナ武装 ７：このクリーチャーをバトルゾーンに出した時、自分のマナゾーンに闇のカードが７枚以上あれば、《呪英雄 ウラミハデス》以外の進化ではない闇のクリーチャーを１体、自分の墓地からバトルゾーンに出してもよい。': enter({ type: 'conditional', condition: count({ who: 'self', zone: 'mana', filter: { civilization: 'darkness' } }, '>=', 7), then: [{ type: 'move', target: { ...at('self', 'graveyard', 1, { ...creature, civilization: 'darkness', nonEvolution: true, not: { nameEquals: '呪英雄 ウラミハデス' } }), upTo: true }, to: 'battle' }] }),
  'バトルゾーンにある相手のサイキック・クリーチャーすべてのパワーはー5000される。': statics({ type: 'powerMod', amount: -5000, appliesTo: { owner: 'opponent', filter: { ...creature, typeLabelIncludes: 'サイキック' } } }),
  'このクリーチャーが攻撃する時、相手は自身の手札を１枚選んで捨て、その後、自身のクリーチャーを１体選んで破壊する。': attack({ type: 'move', target: { ...at('opponent', 'hand', 1), chooser: 'owner' }, to: 'graveyard' }, { type: 'destroy', target: { ...foe(), chooser: 'owner' } }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から１枚目を新しいシールドとして、自分のシールドゾーンに裏向きにして加える。その後、相手の手札を１枚見ないで選び、捨てさせる。': enter({ type: 'deckTopTo', count: 1, to: 'shield' }, { type: 'discardRandom', count: 1 }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を新しいシールドとして、自分のシールドゾーンに裏向きにして置く。その後、相手の手札を１枚見ないで選び、捨てさせる。': enter({ type: 'deckTopTo', count: 1, to: 'shield' }, { type: 'discardRandom', count: 1 }),
  'このクリーチャーが破壊される時、かわりに自分のシールドをひとつ墓地に置いてもよい。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'stay', optional: true, pay: { from: 'shield', count: 1, to: 'graveyard' } }] },
  '相手の呪文の効果またはクリーチャーの能力によって、このクリーチャーを自分の手札から捨てる時、墓地に置くかわりにバトルゾーンに出してもよい。': { keywords: { discardToBattle: 'may', discardToBattleCause: 'opponentEffect' } },
  '革命２―自分のシールドが２つ以下なら、このクリーチャーのパワーを+3000し、種族にメガ・コマンド・ドラゴンを追加し、「W・ブレイカー」を与える。': statics({ type: 'powerMod', amount: 3000, appliesTo: { owner: 'self', onlySelf: true }, condition: fewShields }, { type: 'addRace', onlySelf: true, race: 'メガ・コマンド・ドラゴン' }, self({ breaker: 2 }, fewShields)),
  '革命２―自分のシールドが２つ以下なら、自分の革命軍の進化クリーチャーの召喚コストを最大３少なくする。ただし、コストは０以下にならない。': statics({ type: 'costMod', amount: -3, minCost: 1, appliesTo: { owner: 'self', filter: { ...creature, race: '革命軍', evolution: true } }, condition: fewShields }),
  '革命２―自分の他の光のドラゴンがバトルゾーンを離れる時、自分のシールドが２つ以下なら、そのドラゴンはバトルゾーンを離れるかわりにとどまる。': { replacements: [{ event: 'leaveBattle', subject: 'otherOwn', filter: { ...dragon, civilization: 'light' }, instead: 'stay', condition: fewShields }] },
  'このクリーチャーがバトルゾーンに出た時、相手のクリーチャーを１体選ぶ。そのターン、そのクリーチャーのパワーを-?6000する。': enter({ type: 'powerMod', target: foe(), amount: -6000 }),
  'このクリーチャーが出た時、相手のクリーチャーを１体選ぶ。そのターン、そのクリーチャーのパワーを-－6000する。': enter({ type: 'powerMod', target: foe(), amount: -6000 }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を見る。そのうちの１枚を墓地に、１枚をマナゾーンに置き、最後の１枚を手札に加える。': enter({ type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickTo: 'graveyard', more: [{ pickCount: 1, mustPick: true, pickTo: 'mana' }], restTo: 'hand' }),
  'このクリーチャーが出た時、自分の山札の上から３枚を見る。そのうちの１枚を手札に加え、１枚を墓地に置き、残りの１枚を山札の上に置く。': enter({ type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickTo: 'hand', more: [{ pickCount: 1, mustPick: true, pickTo: 'graveyard' }], restTo: 'top' }),

  // ---- DMSD / DMBD ----
  'このクリーチャーがバトルゾーンに出た時、相手のタップしているクリーチャーを１体選び、相手はそれを自身の山札の一番下に置く。': enter({ type: 'toDeckBottom', target: foe(1, { ...creature, tapped: true }) }),
  'ラビリンス：このクリーチャーがバトルゾーンに出た時、自分のシールドの数が相手より多ければ、次の自分のターンのはじめまで、自分のメタリカはすべてのバトルに勝つ。': enter({ type: 'conditional', condition: moreShields, then: [{ type: 'turnStatic', untilNextTurn: true, static: { type: 'grantKeyword', keywords: { winsAllBattles: true }, appliesTo: { owner: 'self', filter: metallica } } }] }),
  'ラビリンス：自分のシールドの数が相手より多ければ、自分のメタリカのパワーを+5000する。': statics({ type: 'powerMod', amount: 5000, appliesTo: { owner: 'self', filter: metallica }, condition: moreShields }),
  'ラビリンス：相手がクリーチャーを選ぶ時、自分のシールドの数が相手より多ければ、自分の他のメタリカは選ばれない。': statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: { owner: 'self', excludeSelf: true, filter: metallica }, condition: moreShields }),
  'このターン中にカードが自分のシールドゾーンに置かれていなければ、このクリーチャーは相手プレイヤーを攻撃できない。': statics(self({ cannotAttackPlayers: true }, { type: 'not', condition: { type: 'shieldAddedThisTurn', who: 'self' } })),
  'バトル中、バトルゾーンにある自分のGRクリーチャー１体につき、このクリーチャーのパワーを+3000する。': statics({ type: 'powerMod', amount: 3000, battleOnly: true, appliesTo: { owner: 'self', onlySelf: true }, perCount: { who: 'self', zone: 'battle', filter: { ...creature, typeLabelIncludes: 'GR' } } }),
  '自分の山札の上から３枚を表向きにする。その中から光のカードをすべて自分の手札に加え、その後、残りをすべて自分の墓地に置く。': enter({ type: 'lookAtTop', count: 3, pickCount: 3, pickAll: true, pickFilter: { civilization: 'light' }, pickTo: 'hand', restTo: 'graveyard' }),
  'これをクリーチャーに付けた時、相手のクリーチャーを２体まで選ぶ。次の自分のターンのはじめまで、それらのクリーチャーは攻撃もブロックもできない。': enter({ type: 'choose', target: { ...foe(2), upTo: true } }, gain(chosen, { cannotAttack: true, cannotBlock: true }, true)),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から２枚を見て、そのうちの１枚を自分の山札の一番下に置く。': enter({ type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'deckBottom', restTo: 'top' }),
  'これをクリーチャーに付けた時、各プレイヤーはそれぞれ自身のクリーチャーを１体選び、破壊する。': enter({ type: 'destroy', target: { ...own(), chooser: 'owner' } }, { type: 'destroy', target: { ...foe(), chooser: 'owner' } }),
  '相手の多色ではない呪文を唱えるコストは５多くなる。': statics({ type: 'costMod', amount: 5, appliesTo: { owner: 'opponent', filter: { cardType: 'spell', not: { multicolor: true } } } }),
  '相手の呪文の効果またはクリーチャーの能力によって、このクリーチャーが自分の手札から捨てられた時、相手のクリーチャーをパワーの合計が6000以下になるように好きな数選び、破壊する。': on({ when: 'onSelfDiscardedByFoe', effects: [{ type: 'destroy', target: { ...foe('all'), maxTotalPower: 6000, upTo: true } }] }),
  'このクリーチャーがバトルゾーンに出た時、そのターン、自分のクリーチャーはすべて、パワーを+4000され、シールドをさらに１つブレイクする。': enter({ type: 'turnStatic', static: { type: 'powerMod', amount: 4000, appliesTo: { owner: 'self', filter: creature } } }, { type: 'turnStatic', static: { type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', filter: creature } } }),
  'このクリーチャーがバトルゾーンに出た時、次の自分のターンのはじめまで、このクリーチャーは破壊されない。': enter(gain('self', { indestructible: true }, true)),
  '自分の山札の上から２枚を表向きにする。その中からドラゴン、メタリカ、呪文をすべて手札に加え、残りを好きな順序で山札の一番下に置く。': cast({ type: 'lookAtTop', count: 2, pickCount: 2, pickAll: true, pickFilter: { anyOf: [{ race: 'ドラゴン' }, { race: 'メタリカ' }, { cardType: 'spell' }] }, pickTo: 'hand', restTo: 'deckBottom', ordered: true }),
  '相手のマナゾーンにあるカードの枚数が自分のより多い場合、自分の山札の上から２枚をマナゾーンに置く。': cast({ type: 'conditional', condition: { type: 'compare', left: { who: 'opponent', zone: 'mana' }, op: '>', right: { who: 'self', zone: 'mana' } }, then: [{ type: 'deckTopTo', count: 2, to: 'mana' }] }),

  // ---- PCD / SP / SI / C53 ----
  '相手のシールドが自分のより多ければ、この呪文を唱えることができる。': { keywords: { castCondition: { type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '>', right: { who: 'self', zone: 'shield' } } } },
  '名前に《ロマノフ》とあるカードが自分の墓地にあれば、このクリーチャーに「S・トリガー」を与える。': { shieldTriggerIf: count({ who: 'self', zone: 'graveyard', filter: { nameIncludes: 'ロマノフ' } }, '>=', 1) },
  '自分のターンの終わりに、名前に《ロマノフ》とあるカードが自分の墓地にあれば、自分の山札の上から１枚目を墓地に置く。名前に《ロマノフ》とあるカードが自分の墓地になければ、自分の山札を見てもよい。そうしたら、その中から名前に《ロマノフ》とあるカードを１枚選んで墓地に置き、山札をシャッフルする。': on({ when: 'onTurnEnd', who: 'self', effects: [{ type: 'conditional', condition: count({ who: 'self', zone: 'graveyard', filter: { nameIncludes: 'ロマノフ' } }, '>=', 1), then: [{ type: 'deckTopTo', count: 1, to: 'graveyard' }], else: [may({ type: 'move', target: at('self', 'deck', 1, { nameIncludes: 'ロマノフ' }), to: 'graveyard' }, { type: 'shuffleDeck' })] }] }),
  '次のうちいずれか１つを選ぶ。▶自分の超次元ゾーンから、好きな数のサイキック・クリーチャーをコストの合計が５以下になるように選び、出す。▶火のコスト７以下のサイキック・クリーチャーを１体、自分の超次元ゾーンから出す。': cast({ type: 'chooseOne', options: [
    { label: 'コストの合計5以下を好きな数', effects: [{ type: 'move', target: { ...at('self', 'hyperspatial', 'all', { typeLabelIncludes: 'サイキック', ...creature }), maxTotalCost: 5, upTo: true }, to: 'battle' }] },
    { label: '火のコスト7以下を1体', effects: [{ type: 'move', target: at('self', 'hyperspatial', 1, { ...creature, typeLabelIncludes: 'サイキック', civilization: 'fire', maxCost: 7 }), to: 'battle' }] },
  ] }),
  '自分が手札を捨てた時、そのターン、このクリーチャーはパワーを+3000され、「W・ブレイカー」を得る。': on({ when: 'onDiscard', who: 'self', effects: [{ type: 'powerMod', target: 'self', amount: 3000 }, gain('self', { breaker: 2 })] }),
  'このクリーチャーがシールドをブレイクする時、相手はかわりにそのシールドを墓地に置く。': statics(self({ shieldBurn: true })),
  'このクリーチャーが召喚以外の方法で出た時、山札に加えてシャッフルする。': enter({ type: 'conditional', condition: { type: 'not', condition: { type: 'entry', self: true, summoned: true } }, then: [{ type: 'selfAction', action: 'deckBottom' }, { type: 'shuffleDeck' }] }),
  'このクリーチャーが出た時、自分のマナゾーンのカードが6枚以上でジョーカーズがあれば、相手のコスト7以下のクリーチャーを1体選び、相手はそれを山札の下に置く。': enter({ type: 'conditional', condition: { type: 'and', conditions: [count({ who: 'self', zone: 'mana' }, '>=', 6), count({ who: 'self', zone: 'mana', filter: { race: 'ジョーカーズ' } }, '>=', 1)] }, then: [{ type: 'toDeckBottom', target: foe(1, { ...creature, maxCost: 7 }) }] }),
  'マナドライブ６（J）：このクリーチャーが出た時、自分のマナゾーンのカードが６枚以上でジョーカーズがあれば、相手のコスト７以下のクリーチャーを１体選び、相手はそれを山札の下に置く。': enter({ type: 'conditional', condition: { type: 'and', conditions: [count({ who: 'self', zone: 'mana' }, '>=', 6), count({ who: 'self', zone: 'mana', filter: { race: 'ジョーカーズ' } }, '>=', 1)] }, then: [{ type: 'toDeckBottom', target: foe(1, { ...creature, maxCost: 7 }) }] }),
  'このクリーチャーが出た時、相手の墓地にあるカードをすべてシャッフルさせ、持ち主の山札の下に置いてもよい。': enter(may({ type: 'move', target: at('opponent', 'graveyard', 'all'), to: 'deckBottom', shuffled: true })),
  'このクリーチャーが出た時、自分の山札の上から２枚を見て、そのうちの１枚を山札の下に置く。': enter({ type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'deckBottom', restTo: 'top' }),
  'このクリーチャーが攻撃するとき、自分の山札の上から１枚目を表向きにしてもよい。そのカードがドラゴンであればバトルゾーンに出し、ドラゴンでなければ自分の墓地に置く。': attack(may({ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickFilter: dragon, pickTo: 'battle', restTo: 'graveyard' })),
  '自分のクリーチャーがバトルゾーンに出たとき、そのクリーチャーと同じ種族のクリーチャーを自分の墓地から１体選び、自分の手札に加えてもよい。': on(
    { when: 'onSummon', effects: [{ type: 'move', target: { ...at('self', 'graveyard', 1, { ...creature, raceOfSource: true }), upTo: true }, to: 'hand' }] },
    { when: 'onOtherSummon', who: 'self', filter: creature, effects: [{ type: 'move', target: { ...at('self', 'graveyard', 1, { ...creature, sameRaceAsSubject: true }), upTo: true }, to: 'hand' }] },
  ),
  'このクリーチャーが破壊される時、種族にドラゴンとあるカードを１枚、自分の手札から捨ててもよい。そうした場合、このクリーチャーは墓地に置かれるかわりにバトルゾーンにとどまる。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'stay', optional: true, pay: { from: 'hand', count: 1, filter: { race: 'ドラゴン' }, to: 'graveyard' } }] },
  'このクリーチャーが破壊される時、墓地に置くかわりに手札に戻してもよい。そうした場合、自分の手札を１枚捨てる。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'toHand', optional: true, then: [{ type: 'move', target: at('self', 'hand', 1), to: 'graveyard' }] }] },
  'このクリーチャーをバトルゾーンに出した時、各プレイヤーは種族にドラゴンとあるクリーチャーではないカードをすべて、自分自身のマナゾーンから墓地に置く。': enter({ type: 'move', target: at('any', 'mana', 'all', { race: 'ドラゴン', not: creature }), to: 'graveyard' }),
  'バトルゾーンにある自分の、ドラゴンまたはフェニックスはすべて、タップされていないクリーチャーを攻撃できる。': statics({ type: 'grantKeyword', keywords: { attackUntapped: true }, appliesTo: { owner: 'self', filter: { ...creature, anyOf: [{ race: 'ドラゴン' }, { race: 'フェニックス' }] } } }),

  // ---- 22BD / 23BD ----
  'これを装備したクリーチャーが火のドラグナーなら、そのクリーチャーに「スピードアタッカー」を与える。': statics({ type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', equipped: true, filter: { race: 'ドラグナー', civilization: 'fire' } } }),
  'このクリーチャーが出た時、相手のクリーチャーを１体を選んでもよい。その選んだクリーチャーとこのクリーチャーをバトルさせる。': enter(may({ type: 'fight', target: foe() })),
  '自分のドラゴンまたはドラグナーが合計２体以上あれば、自分の山札の上から１枚目をシールド化してもよい。': enter({ type: 'conditional', condition: count({ who: 'self', zone: 'battle', filter: { ...creature, anyOf: [{ race: 'ドラゴン' }, { race: 'ドラグナー' }] } }, '>=', 2), then: [may({ type: 'deckTopTo', count: 1, to: 'shield' })] }),
  'このクリーチャーが召喚によって出た時、または、相手のカードの効果によってこのクリーチャーを自分の手札から捨てた時、自分の山札の上から３枚を表向きにする。その中からドラゴンを１体出し、残りを好きな順序で山札の下に置く。': on(
    { when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [{ type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickFilter: dragon, pickTo: 'battle', restTo: 'deckBottom', ordered: true }] },
    { when: 'onSelfDiscardedByFoe', effects: [{ type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickFilter: dragon, pickTo: 'battle', restTo: 'deckBottom', ordered: true }] },
  ),
  'このクリーチャーが召喚によって出た時、または、相手のカードの効果によってこのクリーチャーを自分の手札から捨てた時、自分の山札の上から３枚を表向きにする。その中からドラゴン・クリーチャーを１体出し、残りを好きな順序で山札の下に置く。': on(
    { when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [{ type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickFilter: dragon, pickTo: 'battle', restTo: 'deckBottom', ordered: true }] },
    { when: 'onSelfDiscardedByFoe', effects: [{ type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickFilter: dragon, pickTo: 'battle', restTo: 'deckBottom', ordered: true }] },
  ),
  'コストの合計が、自分のマナゾーンにあるドラゴンの数以下になるよう、相手のクリーチャーを２体まで破壊する。': cast({ type: 'destroy', target: { ...foe(2), upTo: true, maxTotalCostCount: { who: 'self', zone: 'mana', filter: { race: 'ドラゴン' } } } }),
  'コストの合計が、自分のマナゾーンにあるドラゴンの数以下になるよう、相手のクリーチャーを２体まで選び、破壊する。': cast({ type: 'destroy', target: { ...foe(2), upTo: true, maxTotalCostCount: { who: 'self', zone: 'mana', filter: { race: 'ドラゴン' } } } }),
  'いずれかのプレイヤーの墓地から、カードを１枚以上選んでもよい。そのプレイヤーは、それらを自身の山札に加えてシャッフルする。': enter({ type: 'graveyardToDeck', who: 'choose', pick: true }),
  'カードを１枚以上、相手の墓地から選んでもよい。相手はそれらを自身の山札に加えてシャッフルする。': cast({ type: 'graveyardToDeck', who: 'opponent', pick: true }),
  '相手の、多色ではないカードを使うコストを２多くする。': statics({ type: 'costMod', amount: 2, appliesTo: { owner: 'opponent', filter: { not: { multicolor: true } } } }),
  '自分のターン中、ディスペクターを１体、自分の墓地から召喚してもよい。': statics({ type: 'summonFromZone', zone: 'graveyard', filter: { ...creature, race: 'ディスペクター' } }),
  '自分のターン中、ディスペクターを１体、自分のマナゾーンから召喚してもよい。': statics({ type: 'summonFromZone', zone: 'mana', filter: { ...creature, race: 'ディスペクター' } }),
  'このクリーチャーが出た時、相手１人につき、自分の山札の上から１枚目をタップしてマナゾーンに置く。その後、マナゾーンからドラゴンを１枚手札に戻す。': enter({ type: 'deckTopTo', count: 1, to: 'mana', tapped: true }, { type: 'move', target: at('self', 'mana', 1, { race: 'ドラゴン' }), to: 'hand' }),
  '各ターン、このクリーチャーがはじめて相手のシールドをブレイクした時、他の各相手のシールドも１つずつブレイクする。': { note: '対戦相手は1人なので何も起きない' },
  '各ターンに一度、このクリーチャーが相手のシールドをブレイクした時、他の各相手のシールドを１つずつブレイクする。': { note: '対戦相手は1人なので何も起きない' },
  'このゲームが２人以上の相手がいる状態で始まっていて、この呪文がシールドゾーンにあれば、この呪文に「S・トリガー」を与える。': { note: '対戦相手は1人なので条件を満たさない' },
  '相手の呪文の効果または相手のクリーチャーの能力によって、このクリーチャーが自分の手札から捨てられる時、かわりに出してもよい。': { keywords: { discardToBattle: 'may', discardToBattleCause: 'opponentEffect' } },
  'このクリーチャーが出た時、自分より手札が多い相手１人につき、カードを１枚引く。': enter({ type: 'conditional', condition: { type: 'compare', left: { who: 'opponent', zone: 'hand' }, op: '>', right: { who: 'self', zone: 'hand' } }, then: [{ type: 'draw', count: 1 }] }),
  'このクリーチャーが出た時、各相手の手札を１枚見ないで選び、捨てさせる。': enter({ type: 'discardRandom', count: 1 }),
  '自分の山札の上から１枚目を表向きにシールド化する。': cast({ type: 'deckTopTo', count: 1, to: 'shield', faceUp: true }),
  '相手のクリーチャーは出たターン、自分や自分のクリーチャーを攻撃できない。': statics({ type: 'grantKeyword', keywords: { noAttackOnEnterTurn: true }, appliesTo: { owner: 'opponent', filter: creature } }),
  '相手１人につき、その相手のクリーチャーを１体選んで手札に戻し、カードを１枚引いてもよい。': cast({ type: 'bounce', target: foe() }, may({ type: 'draw', count: 1 })),
  '相手のターン中、相手のクリーチャーがマナゾーンのカードをタップせずに出た時、そのクリーチャーを破壊する。': on({ when: 'onOtherSummon', who: 'opponent', freeEntryOnly: true, duringTurn: 'opponent', filter: creature, effects: [{ type: 'destroy', target: event }] }),
  '各相手のクリーチャーを、相手１人につきパワーの合計が9000以下になるよう、それぞれ２体まで選び、破壊する。': cast({ type: 'destroy', target: { ...foe(2), upTo: true, maxTotalPower: 9000 } }),
  '各相手のエレメントを１つずつ選び、持ち主のマナゾーンに置いてもよい。': cast({ type: 'move', target: { ...foe(1, {}), element: true, upTo: true }, to: 'mana' }),
  'このクリーチャーが出た時、自分のクリーチャーを１体選び、残りの自分のクリーチャーを手札に戻す。その後、相手は自身のクリーチャーを１体選び、残りの自身のクリーチャーを手札に戻す。': enter({ type: 'bounce', target: { ...own('all'), keep: 1, chooser: 'owner' } }, { type: 'bounce', target: { ...foe('all'), keep: 1, chooser: 'owner' } }),
  '次の自分のターンのはじめまで、相手は各ターンに一度しか、クリーチャーで攻撃もブロックもできない。': cast({ type: 'turnStatic', untilNextTurn: true, static: { type: 'playLimit', who: 'opponent', what: 'attack', max: 1 } }, { type: 'turnStatic', untilNextTurn: true, static: { type: 'playLimit', who: 'opponent', what: 'block', max: 1 } }),
  '相手は各ターンに一度しか、自分または自分のクリーチャーを攻撃できない。': statics({ type: 'playLimit', who: 'opponent', what: 'attack', max: 1 }),
  'このクリーチャーが出た時、相手１人につきクリーチャーを１体、自分の墓地から手札に戻す。': enter({ type: 'graveyardToHand', target: at('self', 'graveyard', 1, creature) }),
  'マナゾーンのカードが自分のより多い相手１人につき１枚、自分の山札の上から１枚目をタップしてマナゾーンに置く。': cast({ type: 'conditional', condition: { type: 'compare', left: { who: 'opponent', zone: 'mana' }, op: '>', right: { who: 'self', zone: 'mana' } }, then: [{ type: 'deckTopTo', count: 1, to: 'mana', tapped: true }] }),
  'プレイヤーを２人選ぶ。それらのプレイヤーはカードを３枚まで引く。': cast({ type: 'draw', count: 3, upTo: true, who: 'both' }),
  'プレイヤーを２人選ぶ。それらのプレイヤーは自身の山札の上から１枚目をシールド化する。': cast({ type: 'deckTopTo', count: 1, to: 'shield' }, { type: 'deckTopTo', count: 1, to: 'shield', who: 'opponent' }),
  'このクリーチャーが出た時、相手のコスト６以下の、クリーチャー１体またはタマシードを１枚選び、破壊する。': enter({ type: 'destroy', target: { ...foe(1, { anyOf: [creature, { cardType: 'tamaseed' }], maxCost: 6 }), element: true } }),
  'このクリーチャーが出た時、自分の山札の上から３枚を表向きにする。その中からアーマード・ドラゴンとファイアー・バードをすべて手札に加え、残りを好きな順序で山札の下に置く。表向きにしたカードがすべてドラゴンなら、このターン、このクリーチャーに「スピードアタッカー」を与える。': enter({ type: 'ifTopAll', count: 3, filter: { race: 'ドラゴン' }, then: [gain('self', { speedAttacker: true })] }, { type: 'lookAtTop', count: 3, pickCount: 3, pickAll: true, pickFilter: { anyOf: [{ race: 'アーマード・ドラゴン' }, { race: 'ファイアー・バード' }] }, pickTo: 'hand', restTo: 'deckBottom', ordered: true }),
  '次のうちいずれか１つを選ぶ。自分のエンジェル・コマンドがあれば、両方を選んでもよい。▶相手のクリーチャーを１体選ぶ。相手は、それを山札に加えてシャッフルし、カードを１枚引く。▶相手のクリーチャーをすべてタップする。': cast({ type: 'chooseOne', bothIf: count({ who: 'self', zone: 'battle', filter: { ...creature, race: 'エンジェル・コマンド' } }, '>=', 1), options: [
    { label: '1体を山札に戻して引かせる', effects: [{ type: 'toDeckBottom', target: foe() }, { type: 'shuffleDeck', who: 'opponent' }, { type: 'draw', count: 1, who: 'opponent' }] },
    { label: '相手をすべてタップ', effects: [{ type: 'tap', target: foe('all') }] },
  ] }),

  // ---- 24SD / 24SP / 24BD ----
  'このクリーチャーが出た時、相手のクリーチャーを１体選び、表向きにシールド化する。': enter({ type: 'move', target: foe(), to: 'shield', faceUp: true }),
  'このクリーチャーが出た時、各プレイヤーは自身の手札をすべて裏向きでマナゾーンに置く。': enter({ type: 'move', target: at('any', 'hand', 'all'), to: 'mana', faceDown: true }),
  'このクリーチャーが出た時、ゼニスまたは無色カードを１枚、自分の墓地から手札に戻す。': enter({ type: 'graveyardToHand', target: at('self', 'graveyard', 1, { anyOf: [{ race: 'ゼニス' }, { civilization: 'zero' }] }) }),
  'このクリーチャーが召喚によって出た時、自分の山札の上から３枚を見る。その中から、好きな数のクリーチャーを表向きにし、手札に加えてもよい。残りを裏向きにして、マナゾーンに置く。': on({ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [{ type: 'lookAtTop', count: 3, pickCount: 3, pickFilter: creature, pickTo: 'hand', restTo: 'mana' }] }),
  'このクリーチャーが出た時、自分の山札の上から１枚目を見る。それがジョーカーズなら、表向きにしてから手札に加えてもよい。': enter({ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: { race: 'ジョーカーズ' }, pickTo: 'hand', restTo: 'top' }),
  'このクリーチャーが出たターンの間、バトル中、このクリーチャーのパワーを+1000000する。': statics({ type: 'powerMod', amount: 1000000, battleOnly: true, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'selfEnteredThisTurn' } }),
  'このターン、次に召喚する自分のクリーチャー１体のコストを３少なくする。ただしコストは０以下にはならない。': cast({ type: 'nextSummonDiscount', amount: 3, min: 1 }),
  'このターン、次に召喚する自分のクリーチャー１体のコストを最大３少なくしてもよい。ただしコストは０以下にはならない。': cast({ type: 'nextSummonDiscount', amount: 3, min: 1 }),
  'このターン、次に自分が召喚するクリーチャーのコストを１少なくする。ただし、コストは０以下にはならない。そのクリーチャーが出た時、このターン、そのクリーチャーに「スピードアタッカー」を与える。': cast({ type: 'nextSummonDiscount', amount: 1, min: 1, grant: { speedAttacker: true } }),
  'このタマシードが出た時、自分の山札の上から３枚を見る。その中からジョーカーズまたはレクスターズを１枚表向きにし、手札またはマナゾーンに置く。残りを好きな順序で山札の下に置く。': enter({ type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickFilter: { anyOf: [{ race: 'ジョーカーズ' }, { race: 'レクスターズ' }] }, pickTo: 'hand', pickToAlt: 'mana', restTo: 'deckBottom', ordered: true }),
  'このクリーチャーが破壊される時、自分のマナゾーンに闇文明があれば、かわりに自分のシールドを１つ墓地に置いてもよい。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'stay', optional: true, pay: { from: 'shield', count: 1, to: 'graveyard' }, condition: count({ who: 'self', zone: 'mana', filter: { civilization: 'darkness' } }, '>=', 1) }] },
  'このクリーチャーが破壊される時、自分のマナゾーンに闇のカードがあれば、かわりに自分のシールドを１つ墓地に置いてもよい。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'stay', optional: true, pay: { from: 'shield', count: 1, to: 'graveyard' }, condition: count({ who: 'self', zone: 'mana', filter: { civilization: 'darkness' } }, '>=', 1) }] },
  'このクリーチャーが出た時、自分の山札の上から３枚を見る。そのうち１枚ずつ、マナゾーン、墓地、山札の下に置く。': enter({ type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickTo: 'mana', more: [{ pickCount: 1, mustPick: true, pickTo: 'graveyard' }], restTo: 'deckBottom' }),
  'このゲームに参加しているプレイヤーの数まで、クリーチャーを選ぶ。次の自分のターンのはじめまで、それらは攻撃もブロックもできない。': cast({ type: 'choose', target: { owner: 'any', zone: 'battle', count: 2, upTo: true, filter: creature } }, gain(chosen, { cannotAttack: true, cannotBlock: true }, true)),
  '相手がクリーチャーを選ぶ時、可能ならこのクリーチャーを選ぶ。': statics(self({ lure: true })),
  '自分の他のスノーフェアリー・クリーチャーに「ブロッカー」を与え、それらは自分のターンの終わりにアンタップし、相手に選ばれない。': {
    statics: [{ type: 'grantKeyword', keywords: { blocker: true, untargetable: true }, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, race: 'スノーフェアリー' } } }],
    abilities: [{ when: 'onTurnEnd', who: 'self', effects: [{ type: 'untap', target: own('all', { ...creature, race: 'スノーフェアリー', excludeSelf: true }) }] }],
  },
  'このクリーチャーが召喚によって出た時、このターン、このクリーチャーに「スピードアタッカー」を与え、このクリーチャーはすべてのバトルに勝つ。': on({ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [gain('self', { speedAttacker: true, winsAllBattles: true })] }),
  'このクリーチャーがバトルに勝った時、このターン、自分のクリーチャーはアンタップしているクリーチャーを攻撃できる。': on({ when: 'onBattleWin', effects: [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { attackUntapped: true }, appliesTo: { owner: 'self', filter: creature } } }] }),
  'このクリーチャーが出た時、各プレイヤーは自身のクリーチャーを１体ずつ選ぶ。こうして選ばれなかったクリーチャーをすべて破壊する。': enter({ type: 'destroy', target: { ...own('all'), keep: 1, chooser: 'owner' } }, { type: 'destroy', target: { ...foe('all'), keep: 1, chooser: 'owner' } }),
  '水晶武装４：自分のマナゾーンに裏向きのカードが４枚以上あれば、光または無色の、「ブロッカー」を持つクリーチャーを１体、自分の手札から出してもよい。': cast({ type: 'conditional', condition: count({ who: 'self', zone: 'mana', filter: { faceDown: true } }, '>=', 4), then: [{ type: 'move', target: { ...at('self', 'hand', 1, { ...creature, civilizations: ['light', 'zero'], hasKeyword: 'blocker' }), upTo: true }, to: 'battle' }] }),
  '水晶武装４：このクリーチャーがシールドをブレイクする時、自分のマナゾーンに裏向きのカードが４枚以上あれば、相手はそのシールドを手札に加えるかわりに墓地に置く。': statics(self({ shieldBurn: true }, count({ who: 'self', zone: 'mana', filter: { faceDown: true } }, '>=', 4))),
  '相手プレイヤー１人につき、その相手のエレメントを１つ選び、持ち主の山札の下に置く。': cast({ type: 'toDeckBottom', target: { ...foe(1, {}), element: true } }),

  // ---- 追加分 ----
  'このクリーチャーがバトルゾーンに出た時、自分のマナゾーンにあるカードと同じ文明を持つ、コスト４以下のドラグハート・ウエポンを１枚、自分の超次元ゾーンからバトルゾーンに出す。（このクリーチャーに装備する）': enter(weapon(4)),
  'このクリーチャーがバトルゾーンに出た時、自分のマナゾーンにあるカードと同じ文明を持つ、コスト３以下のドラグハート・ウエポンを１枚、自分の超次元ゾーンからバトルゾーンに出す。（このクリーチャーに装備する）': enter(weapon(3)),
  'このクリーチャーがバトルゾーンに出た時、自分のマナゾーンにあるカードと同じ文明を持つ、コスト３以下のドラグハート・ウエポンを１枚、自分の超次元ゾーンからバトルゾーンに出してもよい。（このクリーチャーに装備する）': enter(may(weapon(3))),
  'このクリーチャーがバトルゾーンに出た時、または自分のターンのはじめに、自分のマナゾーンにあるカードと同じ文明を持つ、コスト５以下のドラグハート・ウエポンを１枚、自分の超次元ゾーンからバトルゾーンに出す。（このクリーチャーに装備する）': on({ when: 'onSummon', effects: [weapon(5)] }, { when: 'onTurnStart', who: 'self', effects: [weapon(5)] }),
  '自分の「ブロッカー」を持つクリーチャーの、相手を攻撃できない能力を無効にする。ただし、そのクリーチャーの召喚酔いは無効にならない。': statics({ type: 'ignoreAttackLocks', playersOnly: true, strip: ['cannotAttackPlayers'], appliesTo: { owner: 'self', filter: { ...creature, hasKeyword: 'blocker' } } }),
  'このクリーチャーが攻撃する時、相手とガチンコ・ジャッジする。自分が勝ったら、自分のマナゾーンにあるカードの枚数以下のコストを持つ、進化ではないドラゴンを１体、自分のマナゾーンからバトルゾーンに出してもよい。': attack({ type: 'gachinko', then: [{ type: 'move', target: { ...at('self', 'mana', 1, { ...dragon, nonEvolution: true, maxCostCount: { who: 'self', zone: 'mana' } }), upTo: true }, to: 'battle' }] }),
  'このクリーチャーが各ターンはじめて攻撃する時、自分の他のクリーチャーを１体破壊してもよい。そうした場合、このクリーチャーをアンタップする。': on({ when: 'onAttack', oncePerTurn: true, effects: [{ type: 'choose', target: { ...own(1, { ...creature, excludeSelf: true }), upTo: true } }, { type: 'ifChosen', then: [{ type: 'destroy', target: chosen }, { type: 'selfAction', action: 'untap' }] }] }),
  'このクリーチャーが攻撃する時、このクリーチャーがリンクしている場合、バトルゾーンにある相手のクリーチャーを１体選び、相手はそれを自身の山札の一番下に置く。このクリーチャーがリンクしていない場合、相手のクリーチャーを１体破壊する。': attack({ type: 'conditional', condition: { type: 'godLinked' }, then: [{ type: 'toDeckBottom', target: foe() }], else: [{ type: 'destroy', target: foe() }] }),
  'このクリーチャーが攻撃する時、このクリーチャーがリンクしている場合、カードを１枚引き、その後、自分の手札を１枚、新しいシールドとして自分のシールドゾーンに裏向きにして加える。このクリーチャーがリンクしていない場合、自分の山札の上から１枚目を裏向きにして、新しいシールドとして自分のシールドゾーンに加える。': attack({ type: 'conditional', condition: { type: 'godLinked' }, then: [{ type: 'draw', count: 1 }, { type: 'toShield', target: at('self', 'hand', 1) }], else: [{ type: 'deckTopTo', count: 1, to: 'shield' }] }),
  'このクリーチャーが破壊された時、次のうちいずれかひとつを選ぶ。▶自分の山札を見る。その中からドラゴンを１体選び、相手に見せてから自分の手札に加えてもよい。その後、山札をシャッフルする。▶バトルゾーンにある自分のクリーチャー１体は、このターン、アンタップされているクリーチャーを攻撃でき、パワーが+2000される。': on({ when: 'onDestroyed', effects: [{ type: 'chooseOne', options: [
    { label: '山札からドラゴンを手札に', effects: [{ type: 'move', target: { ...at('self', 'deck', 1, dragon), upTo: true }, to: 'hand' }, { type: 'shuffleDeck' }] },
    { label: '1体を強化', effects: [{ type: 'choose', target: own() }, gain(chosen, { attackUntapped: true }), { type: 'powerMod', target: chosen, amount: 2000 }] },
  ] }] }),
  '自分の火のクリーチャーがバトルする時、そのバトルの終わりまで、そのクリーチャーのパワーは+3000される。': statics({ type: 'powerMod', amount: 3000, battleOnly: true, appliesTo: { owner: 'self', filter: { ...creature, civilization: 'fire' } } }),
  'G・ゼロ - バトルゾーンに自分の、カードに能力が書かれていないクリーチャーが３体以上あれば、このクリーチャーをコストを支払わずに召喚してもよい。': { gZero: count({ who: 'self', zone: 'battle', filter: { ...creature, vanilla: true } }, '>=', 3) },
  'このクリーチャーをバトルゾーンに出した時、自分のマナゾーンに火のカードが7枚以上あれば、《怒英雄ガイムソウ》以外の進化ではない火のクリーチャーを1体、自分の手札からバトルゾーンに出してもよい。そのクリーチャーは「スピードアタッカー」を得、ターンの終わりにバトルゾーンから自分の手札に戻す。': enter({ type: 'conditional', condition: count({ who: 'self', zone: 'mana', filter: { civilization: 'fire' } }, '>=', 7), then: [{ type: 'move', target: { ...at('self', 'hand', 1, { ...creature, civilization: 'fire', nonEvolution: true, not: { nameEquals: '怒英雄 ガイムソウ' } }), upTo: true }, to: 'battle', grant: { keywords: { speedAttacker: true } }, endOfTurn: 'hand' }] }),
  'このクリーチャーをバトルゾーンに出した時、自分のマナゾーンに闇のカードが7枚以上あれば、《呪英雄ウラミハデス》以外の進化ではない闇のクリーチャーを1体、自分の墓地からバトルゾーンに出してもよい。': enter({ type: 'conditional', condition: count({ who: 'self', zone: 'mana', filter: { civilization: 'darkness' } }, '>=', 7), then: [{ type: 'move', target: { ...at('self', 'graveyard', 1, { ...creature, civilization: 'darkness', nonEvolution: true, not: { nameEquals: '呪英雄 ウラミハデス' } }), upTo: true }, to: 'battle' }] }),
  '覚醒：自分のターンの終わりに、そのターン、相手のクリーチャーが３体以上バトルゾーンを離れていれば、このクリーチャーをコストの大きいほうに裏返す。': on({ when: 'onTurnEnd', who: 'self', condition: { type: 'leftBattleThisTurn', who: 'opponent', min: 3 }, effects: [{ type: 'flipSelf', to: 'toggle' }] }),
  '覚醒：自分のターンの終わりに、そのターン、相手のクリーチャーが３体以上離れていたら、このクリーチャーをコストの大きいほうに裏返す。': on({ when: 'onTurnEnd', who: 'self', condition: { type: 'leftBattleThisTurn', who: 'opponent', min: 3 }, effects: [{ type: 'flipSelf', to: 'toggle' }] }),
  '覚醒 - 自分のターンのはじめに、バトルゾーンとマナゾーンにある自分のカードの中から合計３枚選び、墓地に置いてもよい。そうした場合、このクリーチャーをコストの大きいほうに裏返す。': on({ when: 'onTurnStart', who: 'self', effects: [{ type: 'choose', target: { owner: 'self', zone: 'battle', extraZones: ['mana'], count: 3, upTo: true } }, { type: 'ifChosen', min: 3, then: [{ type: 'toGraveyard', target: chosen }, { type: 'flipSelf', to: 'toggle' }] }] }),
  '覚醒 ：自分のターンのはじめに、バトルゾーンに自分の火と自然のサイキック・クリーチャーがそれぞれ１体以上あれば、このクリーチャーをコストの大きいほうに裏返す。': on({ when: 'onTurnStart', who: 'self', condition: { type: 'and', conditions: (['fire', 'nature'] as const).map((civilization) => count({ who: 'self', zone: 'battle', filter: { ...creature, typeLabelIncludes: 'サイキック', civilization } }, '>=', 1)) }, effects: [{ type: 'flipSelf', to: 'toggle' }] }),
  'このクリーチャーが攻撃する時、バトルゾーンにある相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーは、自分の墓地にある闇のカード１枚につき?1000される。': attack({ type: 'powerMod', target: foe(), amount: -1000, perCount: { who: 'self', zone: 'graveyard', filter: { civilization: 'darkness' } } }),
  'このクリーチャーは、バトルゾーンに出たターンの間、相手プレイヤーを攻撃できる。': statics(self({ attackPlayersOnEnterTurn: true })),
  '自分のシールドゾーンにカードが置かれた時、次の自分のターンのはじめまで、このクリーチャーはバトルゾーンを離れない。': on({ when: 'onShieldAdded', who: 'self', effects: [gain('self', { cannotLeave: true }, true)] }),
  'オーラが付いていなければ、このクリーチャーは攻撃できない。': statics(self({ cannotAttack: true }, { type: 'not', condition: { type: 'hasAura' } })),
  '自分のクリーチャーを１体選ぶ。このターン、そのクリーチャーが攻撃する時、カードを２枚引く。': cast({ type: 'choose', target: own() }, { type: 'turnStatic', static: { type: 'turnGrant', chosenOnly: true, appliesTo: { owner: 'self', filter: creature }, abilities: [{ when: 'onAttack', effects: [{ type: 'draw', count: 2 }] }] } }),
  'これをクリーチャーに付けた時、またはこれを付けたクリーチャーが攻撃する時、相手のクリーチャーを１体選ぶ。このターン、自分の墓地にあるカード１枚につき、そのクリーチャーのパワーを－1000 する。': on({ when: 'onSummon', effects: [graveDown] }, { when: 'onAttack', viaEquip: true, effects: [graveDown] }),
  'このクリーチャーがバトルゾーンを離れた時、闇のクリーチャー１体または闇のオーラを１枚、自分の墓地から手札に戻してもよい。': on({ when: 'onLeave', effects: [may({ type: 'graveyardToHand', target: darkOrAura })] }),
  '闇のクリーチャー1体または闇のオーラを1枚、自分の墓地から手札に戻す': cast({ type: 'graveyardToHand', target: darkOrAura }),
  '自分と相手のクリーチャーをそれぞれ１体ずつ選び、バトルさせる。': cast({ type: 'choose', target: own() }, { type: 'fight', fighter: 'chosen', target: foe() }),
  'このクリーチャーが出た時、自分のマナゾーンにあるディスペクターとディスタスをすべてアンタップする。': enter({ type: 'untap', target: at('self', 'mana', 'all', { anyOf: [{ race: 'ディスペクター' }, { race: 'ディスタス' }] }) }),
  '相手は、自分のコスト３以上の進化クリーチャーを選べない。（ただし、そのクリーチャーを攻撃またはブロックしてもよい）': statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: { owner: 'self', filter: { ...creature, evolution: true, minCost: 3 } } }),
  '自分のクリーチャーがバトルゾーンを離れる時、かわりに自分のシールドを２つ、手札に戻してもよい。ただし、それらの「S・トリガー」能力は使えない。': { replacements: [{ event: 'leaveBattle', subject: 'anyOwn', filter: creature, instead: 'stay', optional: true, pay: { from: 'shield', count: 2, to: 'hand' } }] },
  '自分のシールドゾーンに表向きのカードがあれば、このクリーチャーは破壊されない。': statics(self({ indestructible: true }, count({ who: 'self', zone: 'shield', filter: { faceUp: true } }, '>=', 1))),
  'すべてのクリーチャーは、シールドをさらに１つブレイクする。': statics({ type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'any', filter: creature } }),
  '各プレイヤーは、自身の山札の上から１枚目を裏向きのまま、新しいシールドとしてシールドゾーンに置く。': cast({ type: 'deckTopTo', count: 1, to: 'shield' }, { type: 'deckTopTo', count: 1, to: 'shield', who: 'opponent' }),
  'バトルゾーンにある自分のジョーカーズ１枚につき、自分の呪文を唱えるコストを１少なくする。ただし、コストは０以下にならない。': statics({ type: 'costMod', amount: -1, minCost: 1, appliesTo: { owner: 'self', filter: { cardType: 'spell' } }, perCount: { who: 'self', zone: 'battle', filter: { race: 'ジョーカーズ' } } }),
  '自分の山札の上から３枚を見る。その中からクリーチャーを１体、相手に見せてから自分の手札に加えてもよい。残りをすべて好きな順序で山札の一番下に置く。': cast({ type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: creature, pickTo: 'hand', restTo: 'deckBottom', ordered: true }),
  'このターン、自分のクリーチャーすべてはパワーを+4000され、シールドをさらに１つブレイクする。': cast({ type: 'turnStatic', static: { type: 'powerMod', amount: 4000, appliesTo: { owner: 'self', filter: creature } } }, { type: 'turnStatic', static: { type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', filter: creature } } }),
  'バトルゾーンまたはマナゾーンに、自分のジョーカーズが合計７枚以上あれば、GR召喚する。': cast({ type: 'conditional', condition: count({ who: 'self', zone: 'battle', extraZones: ['mana'], filter: { race: 'ジョーカーズ' } }, '>=', 7), then: [{ type: 'grSummon', count: 1 }] }),
  'これをクリーチャーに付けた時、コスト７以下のオーラを１枚、自分の墓地から選び、そのクリーチャーに付ける。': enter({ type: 'move', target: at('self', 'graveyard', 1, { typeLabelIncludes: 'オーラ', maxCost: 7 }), to: 'battle', attachToHost: true }),
  'これを付けたクリーチャーが攻撃またはブロックした時、このオーラを自分の墓地に置く。': on({ when: 'onAttack', viaEquip: true, effects: [{ type: 'selfAction', action: 'destroy' }] }, { when: 'onBlock', viaEquip: true, effects: [{ type: 'selfAction', action: 'destroy' }] }),
  '相手が、自身のターン中にコストを支払わずにクリーチャーをバトルゾーンに出した時、自分はそのクリーチャーを持ち主の手札に戻してもよい。': on({ when: 'onOtherSummon', who: 'opponent', freeEntryOnly: true, duringTurn: 'opponent', filter: creature, effects: [may({ type: 'bounce', target: event })] }),
  '龍解：自分のターンの終わりに、そのターン中に、相手のクリーチャーが破壊されていれば、このドラグハートをフォートレス側に裏返してもよい。': on({ when: 'onTurnEnd', who: 'self', condition: { type: 'destroyedThisTurn', min: 1, who: 'opponent' }, effects: [may({ type: 'flipSelf', to: 'toggle' })] }),
  'これを装備したクリーチャーが光なら「ブロッカー」を、闇なら「スレイヤー」を与え、火なら、バトル中のパワーを+2000する。': statics(
    { type: 'grantKeyword', keywords: { blocker: true }, appliesTo: { owner: 'self', equipped: true, filter: { civilization: 'light' } } },
    { type: 'grantKeyword', keywords: { slayer: true }, appliesTo: { owner: 'self', equipped: true, filter: { civilization: 'darkness' } } },
    { type: 'powerMod', amount: 2000, battleOnly: true, appliesTo: { owner: 'self', equipped: true, filter: { civilization: 'fire' } } },
  ),
  'このクリーチャーがバトルゾーンを離れる時、かわりに自分のドラグハートを１枚、超次元ゾーンに戻してもよい。': { replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'stay', optional: true, pay: { from: 'battle', count: 1, filter: { typeLabelIncludes: 'ドラグハート' }, to: 'hyperspatial' } }] },
  '自分の山札の上から６枚を見る。その中から、名前に《ボルシャック》とあるドラゴンを好きな数出してもよい。残りを好きな順序で、山札の下に置く。': enter({ type: 'lookAtTop', count: 6, pickCount: 6, pickFilter: { ...dragon, nameIncludes: 'ボルシャック' }, pickTo: 'battle', restTo: 'deckBottom', ordered: true }),
  '相手のパワー4000以下のクリーチャーを１体破壊する。バトルゾーンに自分のドラゴンがあれば、かわりに相手のパワー12000以下のクリーチャーを１体破壊する。': cast({ type: 'conditional', condition: count({ who: 'self', zone: 'battle', filter: dragon }, '>=', 1), then: [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 12000 }) }], else: [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 4000 }) }] }),
  'このターン、バトルゾーンにある自分のクリーチャー１体のパワーを+50000し、「ワールド・ブレイカー」と「このクリーチャーがバトルに勝った時、このクリーチャーをアンタップしてもよい」を与える。': cast(...requiem),
  'このターン、自分のクリーチャー１体のパワーを+50000し、「ワールド・ブレイカー」と「このクリーチャーがバトルに勝った時、アンタップしてもよい」を与える。': cast(...requiem),
  'このクリーチャーが出た時または自分が名前に《スパーク》とある呪文を唱えた時、相手のクリーチャーは次の相手のターンのはじめにアンタップしない。': on({ when: 'onSummon', effects: [gain(foe('all'), { noUntap: true }, true)] }, { when: 'onSpellCast', who: 'self', filter: { nameIncludes: 'スパーク' }, effects: [gain(foe('all'), { noUntap: true }, true)] }),
  'プレイヤー１人につき、自分はカードを１枚引く。その後、コスト３以下のクリーチャーを１体、自分の手札から出してもよい。': cast({ type: 'draw', count: 2 }, { type: 'move', target: { ...at('self', 'hand', 1, { ...creature, maxCost: 3 }), upTo: true }, to: 'battle' }),
  'このターン、自分のクリーチャー１体は「スピードアタッカー」を得、次の自分のターンのはじめまで攻撃されない。': cast({ type: 'choose', target: own() }, gain(chosen, { speedAttacker: true }), gain(chosen, { cannotBeAttacked: true }, true)),
  'このクリーチャーが攻撃する時、プレイヤーを１人選んでもよい。そのプレイヤーは自身の手札と墓地にあるカードをすべて山札に加えてシャッフルし、カードを５枚引く。': attack(may({ type: 'chooseOne', options: (['self', 'opponent'] as const).map((who) => ({ label: who === 'self' ? '自分' : '相手', effects: [
    { type: 'move', target: at(who, 'hand', 'all'), to: 'deckBottom' }, { type: 'graveyardToDeck', who }, { type: 'shuffleDeck', ...(who === 'opponent' ? { who } : {}) }, { type: 'draw', count: 5, ...(who === 'opponent' ? { who } : {}) },
  ] as EffectDef[] })) })),
};
