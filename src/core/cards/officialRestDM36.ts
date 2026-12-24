import { statics, on, enter, cast, count, creature, foe, mine, mv, may, when, own, others, revealTop, topToShield } from './officialRestX';
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, Keywords, Quantity, StaticAbility, TriggeredAbility } from './types';

/** DM-36〜39 の1文ごとの定義 */
type Applies = Extract<StaticAbility, { type: 'grantKeyword' }>['appliesTo'];
const grant = (keywords: Keywords, appliesTo: Applies, condition?: Condition): StaticAbility => ({ type: 'grantKeyword', keywords, appliesTo, ...(condition ? { condition } : {}) });
const pump = (amount: number, appliesTo: Applies, more: Partial<Extract<StaticAbility, { type: 'powerMod' }>> = {}): StaticAbility => ({ type: 'powerMod', amount, appliesTo, ...more });
const repl = (...r: NonNullable<LineDef['replacements']>): LineDef => ({ replacements: r });
const self: Applies = { owner: 'self', onlySelf: true };
const selfOnly: CardFilter = { selfOnly: true };
const soul = (...s: string[]): CardFilter => ({ ...creature, anyOf: s.map((x) => ({ textIncludes: `【${x}・ソウル】` })) });
const psychic: CardFilter = { ...creature, typeLabelIncludes: 'サイキック' };
const ownTurn: Condition = { type: 'not', condition: { type: 'opponentTurn' } };
/** このターンに出た数（召喚に限らない） */
const entered = (who: 'self' | 'opponent', filter: CardFilter = creature): Quantity => ({ who, zone: 'battle', thisTurnLog: 'entered', filter });
/** 覚醒：このカードをコストの大きいほうに裏返す */
const flip: EffectDef = { type: 'flipSelf', to: 'back' };
const awaken = (at: TriggeredAbility['when'], extra: Partial<TriggeredAbility> = {}, before: EffectDef[] = []): LineDef => on({ when: at, ...extra, effects: [...before, flip] });
const atStart = (condition?: Condition, more: Partial<TriggeredAbility> = {}, before: EffectDef[] = []): LineDef => awaken('onTurnStart', { who: 'self', ...(condition ? { condition } : {}), ...more }, before);
const atEnd = (condition: Condition, who: 'self' | 'any' = 'self'): LineDef => awaken('onTurnEnd', { who, condition });
/** 超次元ゾーンから出す */
const fromHyper = (filter: CardFilter, n = 1, more: { upTo?: boolean; maxTotalCost?: number; maxTotalCostCount?: Quantity } = { upTo: true }): EffectDef => mv({ owner: 'self', zone: 'hyperspatial', count: n, filter, ...more }, 'battle');
/** 「《名前》がなければ、超次元ゾーンから出す」 */
const callUnless = (part: string, name: string): LineDef => cast(when(count({ zone: 'battle', filter: { ...psychic, nameIncludes: part } }, '<=', 0), [fromHyper({ ...psychic, nameEquals: name }, 1, {})]));
const spellImmune = (appliesTo: Applies): StaticAbility => grant({ untargetableBySpellCost: 999 }, appliesTo);
const digits500: CardFilter = { ...creature, powerLast3: 500 };
/** クリーチャーが出た時（自身を含む）：そのターンの n 体目なら */
const nth = (n: number, ...effects: EffectDef[]): LineDef => on({ when: 'onOwnNthEnter', nthEnter: n, duringTurn: 'self', effects });

const galatia = on({ when: 'onBlock', effects: [{ type: 'chooseOne', options: [
  { label: '相手1体を-1000', effects: [{ type: 'powerMod', target: foe(1), amount: -1000 }] },
  { label: 'ブロックした相手を-2000', effects: [{ type: 'blockedFoeDown', amount: 2000 }] },
] }] });

export const REST_DM36: LineDefs = {
  // ── DM-36 ──
  '覚醒-自分のターンのはじめに、バトルゾーンに自分のコスト２、コスト３、コスト４のクリーチャーがそれぞれあれば、このクリーチャーをコストの大きいほうに裏返す。': atStart({ type: 'and', conditions: [2, 3, 4].map((n) => count({ zone: 'battle', filter: { ...creature, minCost: n, maxCost: n } }, '>=', 1)) }),
  '自分がカードを引いた時、自分の山札の上から１枚目を見てもよい。': on({ when: 'onDraw', who: 'self', effects: [{ type: 'lookAtTop', count: 1, pickCount: 0, pickTo: 'none', restTo: 'top' }] }),
  'このクリーチャーまたは自分の他のクリーチャーがバトルゾーンから自分の手札に戻された時、自分の山札の上から１枚目を表向きにする。それが火のクリーチャーであれば、バトルゾーンに出してもよい。': on(
    { when: 'onSelfMoved', movedFrom: 'battle', movedTo: 'hand', effects: [revealTop({ ...creature, civilization: 'fire' }, 'battle', 'top')] },
    { when: 'onOtherLeave', who: 'self', movedTo: 'hand', effects: [revealTop({ ...creature, civilization: 'fire' }, 'battle', 'top')] },
  ),
  'このクリーチャーをバトルゾーンに出した時、自分の山札を見る。その中から、名前に《スパーク》とある呪文を１枚選び、相手に見せてから裏向きにして、新しいシールドとして自分のシールドゾーンに加えてもよい。その後、山札をシャッフルする。': enter(mv(mine('deck', 1, { cardType: 'spell', nameIncludes: 'スパーク' }, { upTo: true }), 'shield'), { type: 'shuffleDeck' }),
  'このクリーチャーまたは自分の他のドラゴンが破壊された時、相手の最もパワーの小さいクリーチャーを１体破壊する。': on(
    { when: 'onDestroyed', effects: [{ type: 'destroy', target: foe(1, { extremePower: 'lowest' }) }] },
    { when: 'onOtherDestroyed', who: 'self', filter: { race: 'ドラゴン' }, effects: [{ type: 'destroy', target: foe(1, { extremePower: 'lowest' }) }] },
  ),
  '相手のターン中に、バトルゾーンにある自分の(H・ソウル)クリーチャーが手札に戻される時、そのクリーチャーは手札に戻るかわりにバトルゾーンにとどまる。': repl({ event: 'leaveBattle', subject: 'anyOwn', filter: soul('H'), onlyTo: 'hand', condition: { type: 'opponentTurn' }, instead: 'stay' }),
  '自分のマナゾーンにある(M・ソウル)クリーチャーの数と同じまたはそれ以下のコストを持つカードをバトルゾーンから１枚選び、持ち主の手札に戻す。': cast({ type: 'bounce', target: { owner: 'any', zone: 'battle', count: 1, allCards: true, filter: { maxCostCount: { who: 'self', zone: 'mana', filter: soul('M') } } } }),
  'シールドを要塞化している城を１枚選び、その城を持ち主の手札に戻す。': cast(mv({ owner: 'any', zone: 'shield', count: 1, filter: { typeLabelIncludes: '城', faceUp: true } }, 'hand')),
  'バトルゾーンにある自分の他の、(H・ソウル)、(M・ソウル)、(E・ソウル)、(K・ソウル)、(W・ソウル)、または(B・ソウル)クリーチャーすべてのパワーは+1000される。': statics(pump(1000, { owner: 'self', excludeSelf: true, filter: soul('H', 'M', 'E', 'K', 'W', 'B') })),
  'このターン、バトルゾーンにある自分の他の(E・ソウル)クリーチャーすべてのパワーは+5000され、シールドをさらに１枚ブレイクする。': enter({ type: 'powerMod', target: own('all', { ...soul('E'), excludeSelf: true }), amount: 5000 }, { type: 'grantKeyword', target: own('all', { ...soul('E'), excludeSelf: true }), keywords: { extraBreak: 1 } }),
  '自分の他の、進化ではないクリーチャーをバトルゾーンに出した時、このクリーチャーを破壊する。': on({ when: 'onOtherSummon', who: 'self', filter: { ...creature, nonEvolution: true }, effects: [{ type: 'selfAction', action: 'destroy' }] }),
  '数をひとつ選んで言う。その後、相手の手札を１枚見ないで選び、捨てさせる。そのカードのコストが、選んだ数と同じであれば、カードを１枚引く。': cast({ type: 'chooseNumber' }, { type: 'discardRandom', count: 1 }, when({ type: 'chosenMatches', filter: { costIsChosenNumber: true } }, [{ type: 'draw', count: 1 }])),
  '自分のターン中に、このクリーチャーがタップされていた場合、相手のクリーチャーがバトルゾーンに出る時、そのクリーチャーはバトルゾーンに出るかわりに持ち主の墓地に置かれる。': statics({ type: 'enterInstead', who: 'opponent', to: 'graveyard', condition: { type: 'and', conditions: [ownTurn, { type: 'selfTapped' }] } }),
  '相手プレイヤーとジャンケンで勝敗を決める。自分が勝った場合、自分の山札を見る。バトルゾーンにある自分のクリーチャー１体につき、それと同じ名前のクリーチャーを１体、山札からバトルゾーンに出してもよい。その後、山札をシャッフルする。自分がジャンケンで負けた場合、自分のクリーチャーをすべて破壊する。': cast({ type: 'janken', win: [{ type: 'choose', target: own('all') }, { type: 'deckSameNameForChosen' }], lose: [{ type: 'destroy', target: own('all') }] }),
  '自分の他の(W・ソウル)クリーチャーは、シールドをさらに１枚ブレイクする。': statics(grant({ extraBreak: 1 }, { owner: 'self', excludeSelf: true, filter: soul('W') })),
  'バトル中、このクリーチャーのパワーは、バトルゾーンにある自分の他の(W・ソウル)クリーチャー１体につき+2000される。': on({ when: 'onBattle', effects: [{ type: 'repeat', per: { who: 'self', zone: 'battle', filter: { ...soul('W'), excludeSelf: true } }, unit: 1, effects: [{ type: 'powerMod', target: 'self', amount: 2000, thisBattle: true }] }] }),
  'バトルゾーンにある自分のクリーチャーを相手が選ぶ時、自分の他の(H・ソウル)クリーチャーを選ぶことはできない。(ただし、選べないクリーチャーを攻撃またはブロックしてもよい)': statics(grant({ untargetable: true }, { owner: 'self', excludeSelf: true, filter: soul('H') })),
  'このターン、自分の(H・ソウル)クリーチャーをバトルゾーンに出していなければ、このクリーチャーは相手プレイヤーを攻撃できない。': statics(grant({ cannotAttackPlayers: true }, self, { type: 'compare', left: entered('self', soul('H')), op: '<=', right: 0 })),
  'バトルゾーンにあるコスト４以下の進化ではないクリーチャーを１体選び、裏向きにして、新しいシールドとして持ち主のシールドゾーンに加える。': cast(mv({ owner: 'any', zone: 'battle', count: 1, filter: { ...creature, maxCost: 4, nonEvolution: true } }, 'shield')),
  '自分のターン中に、このクリーチャーまたは自分の他のクリーチャーをバトルゾーンに出した時、それがそのターンに出した２体目のクリーチャーであれば、カードを１枚引いてもよい。': nth(2, { type: 'draw', count: 1, upTo: true }),
  '種族に「コマンド」とある自分のクリーチャーの召喚コストを１少なくしてもよい。ただし、コストは１より少なくならない。': statics({ type: 'costMod', amount: -1, appliesTo: { owner: 'self', filter: { ...creature, race: 'コマンド' } }, minCost: 1 }),
  'いずれかのプレイヤーの山札の上から１枚目を見る。そのカードを持ち主の墓地に置いてもよい。': cast({ type: 'chooseOne', options: [
    { label: '自分の山札', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'graveyard', restTo: 'top' }] },
    { label: '相手の山札', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, deckOf: 'opponent', pickTo: 'graveyard', restTo: 'top' }] },
  ] }),
  '覚醒-このクリーチャーが相手プレイヤーを攻撃してブロックされなかった時、そのターン、バトルゾーンにある自分の他のコスト５以下のサイキック・クリーチャーはすべて、「パワーアタッカー+2000」を得、シールドをさらに１枚ブレイクする。その攻撃の後、このクリーチャーをコストの大きいほうに裏返す。(攻撃中、「パワーアタッカー+2000」を得たクリーチャーのパワーは+2000される)  (ゲーム開始時、サイキック・クリーチャーは山札には含めず、自分の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す)': on({ when: 'onUnblocked', effects: [{ type: 'grantKeyword', target: own('all', { ...psychic, maxCost: 5, excludeSelf: true }), keywords: { powerAttacker: 2000, extraBreak: 1 } }, { type: 'afterAttack', effects: [flip] }] }),
  'この「マーシャル・タッチ」能力で手札に戻すために選んだ自分のクリーチャー以下のコストを持つ相手のクリーチャーを１体、破壊する。': cast({ type: 'destroy', target: foe(1, { refCost: 'le' }) }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から３枚を見る。その後、それを好きな順序で元に戻す。': enter({ type: 'lookAtTop', count: 3, pickCount: 0, pickTo: 'none', restTo: 'top', ordered: true }),
  '相手がバトルゾーンにある自分のクリーチャーを選ぶ時、名前に《XX》とあるクリーチャーを選ぶことはできない。(ただし、選べないクリーチャーを攻撃またはブロックしてもよい)': statics(grant({ untargetable: true }, { owner: 'self', filter: { ...creature, nameIncludes: 'XX' } })),
  'このクリーチャーが破壊された時、そのターン、バトルゾーンにある自分のドラゴンはアンタップされているクリーチャーを攻撃できる。': on({ when: 'onDestroyed', effects: [{ type: 'grantKeyword', target: own('all', { race: 'ドラゴン' }), keywords: { attackUntapped: true } }] }),
  '相手がバトルゾーンに自身のクリーチャーを出した時、このクリーチャーを自分のマナゾーンに置く。': on({ when: 'onOtherSummon', who: 'opponent', effects: [{ type: 'selfAction', action: 'toMana' }] }),
  '次のうちいずれかひとつを選ぶ。自分の超次元ゾーンから好きな数のサイキック・クリーチャーをコストの合計が５以下になるように選び、バトルゾーンに出す。': cast(fromHyper(psychic, 8, { upTo: true, maxTotalCost: 5 })),
  // ── DM-37 ──
  '覚醒-自分のターンのはじめに、バトルゾーンに自分の、フレイム・コマンドまたは名前に《NEX》とあるクリーチャーが合わせて２体以上あれば、このクリーチャーをコストの大きいほうに裏返す。': atStart(count({ zone: 'battle', filter: { ...creature, anyOf: [{ race: 'フレイム・コマンド' }, { nameIncludes: 'NEX' }] } }, '>=', 2)),
  '覚醒-各ターンの終わりに、自分の他のサイキック・クリーチャーがそのターン覚醒されていた場合、このクリーチャーをコストの大きいほうに裏返す。(ゲーム開始時、サイキック・クリーチャーは山札には含めず、自分の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す)': atEnd({ type: 'otherAwokeThisTurn' }, 'any'),
  '覚醒-自分のターンの終わりに、そのターン、自分の他のクリーチャーを２体以上バトルゾーンに出していた場合、このクリーチャーをコストの大きいほうに裏返す。(ゲーム開始時、サイキック・クリーチャーは山札には含めず、自分の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す)': atEnd({ type: 'compare', left: entered('self', { ...creature, excludeSelf: true }), op: '>=', right: 2 }),
  'バトルゾーンにある自分の他の、「連鎖」能力を持つクリーチャーすべてのパワーは+1000される。': statics(pump(1000, { owner: 'self', excludeSelf: true, filter: { ...creature, textIncludes: '連鎖' } })),
  '相手がバトルゾーンに、そのターン最初のクリーチャーを出した時、相手は自身のクリーチャーを１体破壊する。': on({ when: 'onOtherSummon', who: 'opponent', condition: { type: 'compare', left: entered('opponent'), op: '==', right: 1 }, effects: [{ type: 'destroy', target: { ...foe(1), chooser: 'opponent' } }] }),
  'このクリーチャーが攻撃してブロックされなかった時、コスト５以下の火のサイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出してもよい。': on({ when: 'onUnblocked', effects: [fromHyper({ ...psychic, civilization: 'fire', maxCost: 5 })] }),
  'ターン中、自分のシールドが２枚以上ブレイクされていた場合、そのターンの終わりに、自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに加える。': on({ when: 'onTurnEnd', who: 'any', condition: { type: 'shieldsBrokenThisTurn', who: 'self', min: 2 }, effects: [topToShield] }),
  '相手がクリーチャーをバトルゾーンに出した時、カードを２枚まで引いてもよい。': on({ when: 'onOtherSummon', who: 'opponent', effects: [{ type: 'draw', count: 2, upTo: true }] }),
  'バトルゾーンにある自分の(K・ソウル)と(W・ソウル)クリーチャーはすべて「W・ブレイカー」を持つ。': statics(grant({ breaker: 2 }, { owner: 'self', filter: soul('K', 'W') })),
  '自分の他の(K・ソウル)または(W・ソウル)クリーチャーがバトルゾーンを離れる時、バトルゾーンを離れるかわりに、そのクリーチャーをマナゾーンに置く。': repl({ event: 'leaveBattle', subject: 'otherOwn', filter: soul('K', 'W'), instead: 'toMana' }),
  '相手のターン中、相手の呪文またはバトルゾーンにある相手のクリーチャーの能力によって、自分のサイキック・クリーチャーが手札に戻される時、そのクリーチャーは手札に戻されるかわりにバトルゾーンにとどまる。': repl({ event: 'leaveBattle', subject: 'anyOwn', filter: psychic, onlyTo: 'hand', condition: { type: 'and', conditions: [{ type: 'opponentTurn' }, { type: 'leftByFoeEffect' }] }, instead: 'stay' }),
  '自分のターン中にカードを１枚も自分のマナゾーンに置いていなければ、そのターンの終わりに、このクリーチャーを自分の手札に戻す。': on({ when: 'onTurnEnd', who: 'self', condition: { type: 'not', condition: { type: 'manaPutThisTurn', min: 1 } }, effects: [{ type: 'selfAction', action: 'toHand' }] }),
  'プレイヤーをひとり選び、その墓地からカードを２枚まで選ぶ。そのプレイヤーは選ばれたカードを自身の山札の一番上に置き、山札をシャッフルする。': cast({ type: 'chooseOne', options: (['self', 'opponent'] as const).map((owner) => ({ label: owner === 'self' ? '自分' : '相手', effects: [mv({ owner, zone: 'graveyard', count: 2, upTo: true, chooser: 'controller' }, 'deckTop'), { type: 'shuffleDeck', ...(owner === 'opponent' ? { who: 'opponent' as const } : {}) } as EffectDef] })) }),
  '相手の墓地にカードが３枚以上ある時、このクリーチャーのパワーは+3000され、「W・ブレイカー」を得る。': statics(pump(3000, self, { condition: { type: 'compare', left: { who: 'opponent', zone: 'graveyard' }, op: '>=', right: 3 } }), grant({ breaker: 2 }, self, { type: 'compare', left: { who: 'opponent', zone: 'graveyard' }, op: '>=', right: 3 })),
  '自分のターン中に相手のクリーチャーがバトルゾーンを離れた時、自分の山札の上から３枚をすべてのプレイヤーに見せてもよい。そうした場合、その中から、名前に「Z」とあるクリーチャーを好きな数自分の手札に加え、その後、残りを自分の墓地に置く。': on({ when: 'onOtherLeave', who: 'opponent', duringTurn: 'self', optional: true, effects: [{ type: 'lookAtTop', count: 3, pickCount: 3, pickFilter: { ...creature, anyOf: [{ nameIncludes: 'Z' }, { nameIncludes: 'Ｚ' }] }, pickTo: 'hand', restTo: 'graveyard' }] }),
  'このターンの終わりまで、バトルゾーンにある自分のクリーチャーすべてのパワーは+1000され、パワー3000以下のクリーチャーにブロックされない。': cast({ type: 'powerMod', target: own('all'), amount: 1000 }, { type: 'grantKeyword', target: own('all'), keywords: { unblockableByPowerAtMost: 3000 } }),
  // ── DM-38 ──
  'バトルゾーンに自分の水のクリーチャーが11体以上あれば、自分はゲームに勝利する。': enter(when(count({ zone: 'battle', filter: { ...creature, civilization: 'water' } }, '>=', 11), [{ type: 'winGame' }])),
  '覚醒 - 自分のターンのはじめに、自分の墓地に呪文が10枚以上あれば、墓地のカードをすべて山札に加えてシャッフルする。その後、このクリーチャーをコストの大きいほうに裏返す。': atStart(count({ zone: 'graveyard', filter: { cardType: 'spell' } }, '>=', 10), {}, [{ type: 'graveyardToDeck' }]),
  '覚醒 - 自分のターンのはじめに、自分の山札の上から１枚目をすべてのプレイヤーに見せる。そのカードがドラゴンであれば、このクリーチャーをコストの大きいほうに裏返す。(ゲーム開始時、サイキック・クリーチャーは山札には含めず、自分の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す)': on({ when: 'onTurnStart', who: 'self', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickFilter: { race: 'ドラゴン' }, pickTo: 'none', restTo: 'top' }, { type: 'ifChosen', then: [flip] }] }),
  '相手の墓地からカードを１枚以上選んでもよい。そうした場合、相手はこれを自身の山札に加えてシャッフルする。': cast({ type: 'graveyardToDeck', who: 'opponent', pick: true, max: 40 }),
  'このクリーチャーを破壊する。その後、コストの合計が自分のマナゾーンにあるカードの枚数以下になるよう、自然のサイキック・クリーチャーを２体まで、自分の超次元ゾーンからバトルゾーンに出す。(ゲーム開始時、サイキック・クリーチャーは山札には含めず、自身の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す)': cast({ type: 'selfAction', action: 'destroy' }, fromHyper({ ...psychic, civilization: 'nature' }, 2, { upTo: true, maxTotalCostCount: { who: 'self', zone: 'mana' } })),
  'このクリーチャーは、バトルゾーンに自分のエンジェル・コマンドまたはデーモン・コマンドがあれば、相手プレイヤーを攻撃できる。': statics({ type: 'ignoreAttackLocks', playersOnly: true, appliesTo: self, condition: count({ zone: 'battle', filter: { ...creature, anyOf: [{ race: 'エンジェル・コマンド' }, { race: 'デーモン・コマンド' }] } }, '>=', 1) }),
  'このクリーチャーに覚醒した時、カードを１枚引く。': on({ when: 'onAwaken', effects: [{ type: 'draw', count: 1 }] }),
  'ループ覚醒-自分のターン中に火のクリーチャーをバトルゾーンに出した時、このクリーチャーを《時空の戦猫ヤヌスグレンオー》のほうに裏返す。(ゲーム開始時、サイキック・クリーチャーは山札には含めず、自分の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す)': on({ when: 'onOtherSummon', who: 'self', duringTurn: 'self', filter: { ...creature, civilization: 'fire' }, effects: [{ type: 'flipSelf', to: 'toggle' }] }),
  'このクリーチャーをバトルゾーンに出した時、またはこのクリーチャーがバトルゾーンを離れた時、バトルゾーンにある相手の「ブロッカー」を持つクリーチャー１体と、相手の墓地からカードを２枚選ぶ。相手は選ばれたカードを好きな順序で自身の山札の一番下に置く。': on(...(['onSummon', 'onLeave'] as const).map((at): TriggeredAbility => ({ when: at, effects: [mv(foe(1, { hasKeyword: 'blocker' }), 'deckBottom'), mv({ owner: 'opponent', zone: 'graveyard', count: 2, chooser: 'controller' }, 'deckBottom')] }))),
  'バトルゾーンにある相手のタップされていないクリーチャーを１体選ぶ。相手はそのクリーチャーを自身の山札に加えてシャッフルする。その後、相手はカードを１枚引いてもよい。': cast(mv(foe(1, { untapped: true }), 'deckBottom'), { type: 'shuffleDeck', who: 'opponent' }, { type: 'draw', count: 1, who: 'opponent', upTo: true }),
  'メテオバーン-このクリーチャーまたは自分のドラゴンが破壊される時、かわりにこのクリーチャーの下にあるカードを２枚選び、墓地に置いてもよい。': repl({ event: 'destroyed', subject: 'anyOwn', filter: { anyOf: [selfOnly, { race: 'ドラゴン' }] }, instead: 'stay', optional: true, condition: { type: 'underCount', min: 2 }, then: [{ type: 'discardUnder', count: 2 }] }),
  'いずれかのプレイヤーの山札の上から３枚を見る。その後、それを好きな順序で元に戻す。': cast({ type: 'chooseOne', options: [
    { label: '自分の山札', effects: [{ type: 'lookAtTop', count: 3, pickCount: 0, pickTo: 'none', restTo: 'top', ordered: true }] },
    { label: '相手の山札', effects: [{ type: 'lookAtTop', count: 3, pickCount: 0, deckOf: 'opponent', pickTo: 'none', restTo: 'top', ordered: true }] },
  ] }),
  // ── DM-39 ──
  '進化-自分の「コマンド」と種族にあるクリーチャー１体の上に置く。': { evolveSpec: { zones: ['battle'], count: 1, filter: { ...creature, race: 'コマンド' } } },
  '進化-自分の「モンスター」と種族にあるクリーチャー１体の上に置く。': { evolveSpec: { zones: ['battle'], count: 1, filter: { ...creature, race: 'モンスター' } } },
  '超無限進化-コストの合計が20以上になるよう、自分のサイキック・クリーチャーを１体以上選び、その上に置く。': { evolveSpec: { zones: ['battle'], count: 1, atLeast: true, minCostTotal: 20, filter: psychic } },
  '覚醒 - 自分のターンのはじめに、バトルゾーンまたはマナゾーンから自分のカードを３枚選び、山札に加えてシャッフルしてもよい。そうした場合、このクリーチャーをコストの大きいほうに裏返す。': on({ when: 'onTurnStart', who: 'self', optional: true, effects: [mv({ owner: 'self', zone: 'battle', extraZones: ['mana'], count: 3, allCards: true }, 'deckBottom'), { type: 'ifChosen', min: 3, then: [{ type: 'shuffleDeck' }, flip] }] }),
  '覚醒 - 自分のターンのはじめに、自分の、パワーの最後の三桁が「500」のクリーチャーが３体以上バトルゾーンにあれば、このクリーチャーをコストの大きいほうに裏返す。': atStart(count({ zone: 'battle', filter: digits500 }, '>=', 3)),
  'このクリーチャーは、火のクリーチャーから攻撃されない。  (ゲーム開始時、サイキック・クリーチャーは山札には含めず、自分の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す)': { keywords: { notAttackedBy: { civilization: 'fire' } } },
  'このクリーチャーをバトルゾーンに出した時、「モンスター」と種族にあるクリーチャーを好きな数、自分のマナゾーンから墓地に置いてもよい。こうして墓地に置いた「モンスター」１体につき、相手は自身のクリーチャーを１体選び破壊する。': enter(mv(mine('mana', 'all', { ...creature, race: 'モンスター' }, { upTo: true }), 'graveyard'), { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'destroy', target: { ...foe(1), chooser: 'opponent' } }] }),
  '覚醒 - 自分のターンの終わりに、バトルゾーンにある自分のクリーチャーがすべてタップされている場合、このクリーチャーをコストの大きいほうに裏返す。': atEnd(count({ zone: 'battle', filter: { ...creature, untapped: true } }, '<=', 0)),
  'このクリーチャーをバトルゾーンに出した時、そのターン、次に自分の手札に加えるシールドのカードはすべて「S・トリガー」を得る。': enter({ type: 'turnStatic', static: { type: 'shieldTriggerGrant', filter: {}, allSides: true } }),
  '覚醒 - 自分のターンの終わりに、そのターン、自分のクリーチャーを３体以上召喚していた場合、このクリーチャーをコストの大きいほうに裏返す。': atEnd({ type: 'turnTally', what: 'summons', who: 'self', min: 3 }),
  '自分のターンの終わりに、クリーチャーを１体、自分の手札から捨ててもよい。そうした場合、自分の山札の上から３枚を見る。その中から１枚を手札に加え、１枚を山札の一番下に戻し、残りの１枚を山札の一番上に置く。': on({ when: 'onTurnEnd', who: 'self', effects: [mv(mine('hand', 1, creature, { upTo: true }), 'graveyard'), { type: 'ifChosen', then: [{ type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickTo: 'hand', more: [{ pickCount: 1, pickTo: 'deckBottom', mustPick: true }], restTo: 'top' }] }] }),
  '覚醒 - 自分のターンの終わりに、そのターン、バトルゾーンに自分のパワー7000以上のクリーチャーを出していた場合、このクリーチャーをコストの大きいほうに裏返す。': atEnd({ type: 'compare', left: entered('self', { ...creature, minPower: 7000 }), op: '>=', right: 1 }),
  'このクリーチャーをバトルゾーンに出した時、カードを２枚、自分のマナゾーンから山札の一番上に好きな順序で置く。': enter(mv(mine('mana', 2), 'deckTop')),
  '闇または光の、コスト10以下の、「コマンド」と種族にあるサイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出す。  (ゲーム開始時、サイキック・クリーチャーは山札には含めず、自分の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す)': guardHole(),
  '闇または光の、コスト10以下の、「コマンド」と種族にあるサイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出す。 (ゲーム開始時、サイキック・クリーチャーは山札には含めず、自分の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す)': guardHole(),
  'このターン、自分の、パワーの最後の三桁が「500」のクリーチャーはすべて、「このクリーチャーはすべてのバトルに勝つ」を得る。': cast({ type: 'grantKeyword', target: own('all', digits500), keywords: { winsAllBattles: true } }),
  'このクリーチャーが破壊された時、墓地から自分の山札の一番下に置いてもよい。そうした場合、名前に《死神》とある、進化ではないクリーチャーを１体、自分の墓地からバトルゾーンに出す。': on({ when: 'onDestroyed', effects: [mv({ owner: 'self', zone: 'graveyard', count: 1, filter: selfOnly, upTo: true }, 'deckBottom'), { type: 'ifChosen', then: [mv(mine('graveyard', 1, { ...creature, nonEvolution: true, nameIncludes: '死神' }), 'battle')] }] }),
  'このクリーチャーがバトルする時、自分のシールドを１枚手札に加える。ただし、その「S・トリガー」は使えない。': on({ when: 'onBattle', effects: [mv(mine('shield', 1), 'hand')] }),
  '自分の山札を見る。その中から、名前に《アイニー》とある、進化ではないクリーチャーを、コストの合計が７以下になるよう２体まで選び、タップしてバトルゾーンに出してもよい。その後、山札をシャッフルする。': cast({ type: 'move', target: mine('deck', 2, { ...creature, nonEvolution: true, nameIncludes: 'アイニー' }, { upTo: true, maxTotalCost: 7 }), to: 'battle', tapped: true }, { type: 'shuffleDeck' }),
  '自分のターン中、他のクリーチャーがバトルゾーンに出た時、そのターン、このクリーチャーは「パワーアタッカー+6000」を得、シールドをさらに１枚ブレイクする。': on({ when: 'onOtherSummon', who: 'any', duringTurn: 'self', effects: [{ type: 'grantKeyword', target: 'self', keywords: { powerAttacker: 6000, extraBreak: 1 } }] }),
  'このクリーチャーをバトルゾーンに出した時、自分のマナゾーンから召喚していた場合、自然のカードを１枚、自分のマナゾーンから墓地に置く。置けない場合、このクリーチャーを破壊する。': on({ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true, from: ['mana'] }, effects: [mv(mine('mana', 1, { civilization: 'nature' }), 'graveyard'), { type: 'ifChosen', then: [], else: [{ type: 'selfAction', action: 'destroy' }] }] }),
  'このターン、バトルゾーンにある自分のクリーチャーすべてのパワーは+4000され、シールドをさらに１枚ブレイクする。': cast({ type: 'powerMod', target: own('all'), amount: 4000 }, { type: 'grantKeyword', target: own('all'), keywords: { extraBreak: 1 } }),
  '攻撃されている間、このクリーチャーのパワーは+4000される。': on({ when: 'onAttacked', effects: [{ type: 'powerMod', target: 'self', amount: 4000, thisBattle: true }] }),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある相手のクリーチャーを１体選ぶ。次の相手のターン、そのクリーチャーは可能であれば攻撃する。': enter({ type: 'grantKeyword', target: foe(1), keywords: { mustAttack: true }, untilNextTurn: true }),
  'このターン、バトルゾーンにある自分の他のクリーチャー１体は、タップされていないクリーチャーを攻撃できる。': enter({ type: 'grantKeyword', target: own(1, others), keywords: { attackUntapped: true } }),
  '相手の、パワー5000以下のクリーチャーを１体破壊する。バトルゾーンに自分のサイキック・クリーチャーがあれば、相手の、パワー5000以下のクリーチャーをもう１体破壊する。': cast({ type: 'destroy', target: foe(1, { maxPower: 5000 }) }, when(count({ zone: 'battle', filter: psychic }, '>=', 1), [{ type: 'destroy', target: foe(1, { maxPower: 5000 }) }])),
  '呪文の効果によって、相手がバトルゾーンにあるクリーチャーを選ぶ時、自分のパワー6000以上のクリーチャーを選ぶことはできない。': statics(spellImmune({ owner: 'self', filter: { ...creature, minPower: 6000 } })),
  '呪文の効果によって、このターン、相手がバトルゾーンにあるクリーチャーを選ぶ時、自分のクリーチャーを選ぶことはできない。': cast({ type: 'turnStatic', static: spellImmune({ owner: 'self', filter: creature }) }),
  'バトルゾーンに自分の、名前に《カンクロウ》とあるサイキック・クリーチャーがなければ、《時空の役者カンクロウ》を１体、自分の超次元ゾーンからバトルゾーンに出す。': callUnless('カンクロウ', '時空の役者カンクロウ'),
  'バトルゾーンに自分の、名前に《GENJI・XX》とあるサイキック・クリーチャーがなければ、《時空の剣士GENJI・XX》を１体、自分の超次元ゾーンからバトルゾーンに出す。': callUnless('GENJI・XX', '時空の剣士GENJI・XX'),
  'バトルゾーンに自分の、名前に《ファイブスター》とあるサイキック・クリーチャーがなければ、《時空の幸運ファイブスター》を１体、自分の超次元ゾーンからバトルゾーンに出す。': callUnless('ファイブスター', '時空の幸運ファイブスター'),
  'バトルゾーンに自分の、名前に《G・ホーガン》とあるサイキック・クリーチャーがなければ、《時空のスター・G・ホーガン》を１体、自分の超次元ゾーンからバトルゾーンに出す。': callUnless('G・ホーガン', '時空のスター・G・ホーガン'),
  'バトルゾーンに自分の、名前に《ガンヴィート》とあるサイキック・クリーチャーがなければ、《時空の凶兵ブラック・ガンヴィート》を１体、自分の超次元ゾーンからバトルゾーンに出す。': callUnless('ガンヴィート', '時空の凶兵ブラック・ガンヴィート'),
  '水の呪文または水のクリーチャーの能力によって、相手がバトルゾーンにあるクリーチャーを選ぶ時、このクリーチャーを選ぶことはできない。': { keywords: { untargetableByCiv: 'water' } },
  '自分のターン中、このクリーチャーまたは自分の他のクリーチャーをバトルゾーンに出した時、それがそのターンに出す１体目のクリーチャーであれば、次のうちいずれかひとつを選ぶ。\n▶自分のシールドの数が相手以上であれば、自分の山札の上から１枚目を見る。そのカードが、バトルゾーンに出したクリーチャーよりコストが小さいクリーチャーであれば、そのカードをバトルゾーンに出してもよい。\n▶自分のシールドの数が相手より少ない場合、自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに加えてもよい。': nth(1, { type: 'chooseOne', options: [
    { label: 'シールドが相手以上なら、コストが小さいクリーチャーを出す', effects: [when({ type: 'compare', left: { who: 'self', zone: 'shield' }, op: '>=', right: { who: 'opponent', zone: 'shield' } }, [revealTop({ ...creature, subjectRel: { stat: 'cost', cmp: 'lt' } }, 'battle', 'top')])] },
    { label: 'シールドが相手より少なければ、シールドに加える', effects: [when({ type: 'compare', left: { who: 'self', zone: 'shield' }, op: '<', right: { who: 'opponent', zone: 'shield' } }, [may(topToShield)])] },
  ] }),
  'このクリーチャーまたは自分の他のクリーチャーを召喚してバトルゾーンに出した時、自分の山札の上から３枚を見る。その中に「マナ爆誕」能力を持つクリーチャーがあれば１体、タップして自分のマナゾーンに置き、「マーシャル・タッチ」能力を持つクリーチャーがあれば１体、バトルゾーンに出してもよい。その後、残りを好きな順序で山札の一番下に置く。': on(...(['onSummon', 'onOtherSummon'] as const).map((at): TriggeredAbility => ({ when: at, who: 'self', condition: { type: 'entry', summoned: true }, effects: [{ type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: { ...creature, textIncludes: 'マナ爆誕' }, pickTo: 'mana', pickTapped: true, more: [{ pickCount: 1, pickFilter: { ...creature, textIncludes: 'マーシャル・タッチ' }, pickTo: 'battle' }], restTo: 'deckBottom', ordered: true }] }))),
  'このクリーチャーがブロックした時、次のうちいずれかひとつを選ぶ。\n▶バトルゾーンにある相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーは-1000される。(パワー０以下のクリーチャーは破壊される)\n▶このターン、このクリーチャーにブロックされたクリーチャーのパワーは-2000される。': galatia,
  'このクリーチャーがブロックした時、次のうちいずれかひとつを選ぶ。 ▶バトルゾーンにある相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーは-1000される。(パワー０以下のクリーチャーは破壊される) ▶このターン、このクリーチャーにブロックされたクリーチャーのパワーは-2000される。': galatia,
  'W・シールド・プラス?自分の他の、パワーの最後の三桁が「500」のクリーチャーをバトルゾーンに出した時、自分の山札の上から２枚まで、裏向きのまま、自分のシールドいずれか１枚の下に置いてもよい。(こうして重ねたカードの束を１枚のシールドとみなす)': on({ when: 'onOtherSummon', who: 'self', filter: digits500, effects: [{ type: 'choose', target: mine('shield', 1) }, { type: 'deckTopTo', count: 2, upTo: true, to: 'shieldTop', ontoChosen: true }] }),
  '自分の、名前に「Z」とあるクリーチャーが破壊される時、かわりにカードを２枚、自分の墓地から好きな順序で山札の一番下に置いてもよい。': repl({ event: 'destroyed', subject: 'anyOwn', filter: { anyOf: [{ nameIncludes: 'Z' }, { nameIncludes: 'Ｚ' }] }, instead: 'stay', optional: true, pay: { from: 'graveyard', count: 2, to: 'deckBottom' } }),
  // ── サイキックの裏面 ──
  'どちらかのプレイヤーがクリーチャーを召喚した時または呪文を唱えた時、カードを１枚引いてもよい。': on(...(['onOtherSummon', 'onSpellCast'] as const).map((at): TriggeredAbility => ({ when: at, who: 'any', effects: [{ type: 'draw', count: 1, upTo: true }] }))),
  'このクリーチャーが攻撃する時、そのターン、バトルゾーンにある自分の他の、コスト５以下のサイキック・クリーチャーはすべて「パワーアタッカー+2000」を得、シールドをさらに１枚ブレイクする。': on({ when: 'onAttack', effects: [{ type: 'grantKeyword', target: own('all', { ...psychic, maxCost: 5, excludeSelf: true }), keywords: { powerAttacker: 2000, extraBreak: 1 } }] }),
  '相手の呪文またはバトルゾーンにある相手のクリーチャーの能力によって、自分のサイキック・クリーチャーが手札に戻される時、手札に戻されるかわりにバトルゾーンにとどまる。': repl({ event: 'leaveBattle', subject: 'anyOwn', filter: psychic, onlyTo: 'hand', condition: { type: 'leftByFoeEffect' }, instead: 'stay' }),
  '自分のクリーチャーが攻撃する時、そのターン３度目の攻撃であれば、このクリーチャーをアンタップする。': on(...(['onAttack', 'onOtherAttack'] as const).map((at): TriggeredAbility => ({ when: at, who: 'self', effects: [when({ type: 'turnTally', what: 'attacks', who: 'self', min: 3 }, [when({ type: 'not', condition: { type: 'turnTally', what: 'attacks', who: 'self', min: 4 } }, [{ type: 'selfAction', action: 'untap' }])])] }))),
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目をすべてのプレイヤーに見せる。それがドラゴンであれば、このターンの後、もう一度自分のターンを繰り返す。': on({ when: 'onAttack', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickFilter: { race: 'ドラゴン' }, pickTo: 'none', restTo: 'top' }, { type: 'ifChosen', then: [{ type: 'extraTurn' }] }] }),
  'このクリーチャーに覚醒した時、バトルゾーンにある自分のクリーチャーを１体選ぶ。そのターン、そのクリーチャーは「パワーアタッカー+2000」と「スピードアタッカー」を得る。': on({ when: 'onAwaken', effects: [{ type: 'grantKeyword', target: own(1), keywords: { powerAttacker: 2000, speedAttacker: true } }] }),
  'ループ覚醒-自分のターン中に水のクリーチャーをバトルゾーンに出した時、このクリーチャーを《時空の戦猫シンカイヤヌス》のほうに裏返す。(ゲーム開始時、サイキック・クリーチャーは山札には含めず、自分の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す)': on({ when: 'onOtherSummon', who: 'self', duringTurn: 'self', filter: { ...creature, civilization: 'water' }, effects: [{ type: 'flipSelf', to: 'toggle' }] }),
  '自分の他のクリーチャーは、すべてのバトルに勝つ。': statics(grant({ winsAllBattles: true }, { owner: 'self', excludeSelf: true, filter: creature })),
  'このクリーチャーがバトルゾーンを離れる時、自分の山札の上から１枚目を墓地に置く。そのカードがファイアー・バードであれば、このクリーチャーはバトルゾーンを離れるかわりにとどまり、コスト７以下の火のサイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出してもよい。': repl({ event: 'leaveBattle', subject: 'self', instead: 'millCheck', millFilter: { race: 'ファイアー・バード' }, then: [fromHyper({ ...psychic, civilization: 'fire', maxCost: 7 })] }),
  '自分のクリーチャーを召喚した時、自分の山札の上から１枚目を見る。そのカードがクリーチャーであれば、バトルゾーンに出してもよい。': on(...(['onSummon', 'onOtherSummon'] as const).map((at): TriggeredAbility => ({ when: at, who: 'self', condition: { type: 'entry', summoned: true }, effects: [revealTop(creature, 'battle', 'top')] }))),
  'バトルゾーンにある自分の他のクリーチャーすべてのパワーは+2000され、そのクリーチャーよりパワーが小さいクリーチャーにブロックされない。': statics(pump(2000, { owner: 'self', excludeSelf: true, filter: creature }), grant({ unblockableByLowerPower: true }, { owner: 'self', excludeSelf: true, filter: creature })),
  // ── DM-39 の残り ──
  '自分のファイアー・バードまたはドラゴンを１体破壊する。その破壊したクリーチャーよりコストが１大きいかそれ以下の、ファイアー・バードまたはドラゴンを１体、自分の手札からバトルゾーンに出してもよい。': cast({ type: 'destroy', target: own(1, { ...creature, anyOf: [{ race: 'ファイアー・バード' }, { race: 'ドラゴン' }] }) }, { type: 'ifChosen', then: [mv(mine('hand', 1, { ...creature, anyOf: [{ race: 'ファイアー・バード' }, { race: 'ドラゴン' }], refCost: 'le', refCostPlus: 1 }, { upTo: true }), 'battle')] }),
  'マナゾーンにある自分の、「マナ爆誕」を持つクリーチャーを召喚するコストを最大２少なくしてもよい。ただし、コストは１より少なくならない。': statics({ type: 'costMod', amount: -2, appliesTo: { owner: 'self', filter: { ...creature, textIncludes: 'マナ爆誕' } }, minCost: 1 }),
  'このターン、名前に《覚醒者》とある自分のクリーチャーが攻撃する時、バトルゾーンにあるクリーチャーを１体選び、持ち主の手札に戻してもよい。': cast({ type: 'turnStatic', static: { type: 'turnGrant', appliesTo: { owner: 'self', filter: { ...creature, nameIncludes: '覚醒者' } }, abilities: [{ when: 'onAttack', effects: [{ type: 'bounce', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, filter: creature } }] }] } }),
  '【H・ソウル】   S・トリガー': { keywords: { shieldTrigger: true } },
};

function guardHole(): LineDef {
  return cast(fromHyper({ ...psychic, civilizations: ['darkness', 'light'], maxCost: 10, race: 'コマンド' }));
}
