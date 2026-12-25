// プロモ（promoy・corocoroy・spdeck・art）の手動だった文。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Civilization, Condition, EffectDef, Keywords, Quantity, ReplacementAbility, StaticAbility, TargetSpec, TriggeredAbility, TriggerEvent } from './types';

const creature: CardFilter = { cardType: 'creature' };
const own = (count: number | 'all' = 1, filter: CardFilter = creature): TargetSpec => ({ owner: 'self', zone: 'battle', count, filter });
const foe = (count: number | 'all' = 1, filter: CardFilter = creature): TargetSpec => ({ owner: 'opponent', zone: 'battle', count, filter });
const at = (owner: TargetSpec['owner'], zone: TargetSpec['zone'], count: number | 'all', filter?: CardFilter): TargetSpec => ({ owner, zone, count, ...(filter ? { filter } : {}) });
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' };
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const reps = (...r: ReplacementAbility[]): LineDef => ({ replacements: r });
const keys = (k: Keywords): LineDef => ({ keywords: k });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const attack = (...effects: EffectDef[]): LineDef => on({ when: 'onAttack', effects });
const when = (events: TriggerEvent[], effects: EffectDef[], rest: Partial<TriggeredAbility> = {}): LineDef => on(...events.map((w): TriggeredAbility => ({ when: w, effects, ...rest })));
const may = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const gain = (target: TargetSpec | 'self', keywords: Keywords, untilNextTurn?: boolean): EffectDef => ({ type: 'grantKeyword', target, keywords, ...(untilNextTurn ? { untilNextTurn } : {}) });
const all = (owner: 'self' | 'opponent' | 'any', keywords: Keywords, filter: CardFilter = creature): StaticAbility => ({ type: 'grantKeyword', keywords, appliesTo: { owner, filter } });
const choose = (target: TargetSpec): EffectDef => ({ type: 'choose', target });
const count = (q: Quantity, op: '>=' | '<=' | '>', right: number | Quantity): Condition => ({ type: 'compare', left: q, op, right });
const bf = (filter: CardFilter): Quantity => ({ who: 'self', zone: 'battle', filter });
const mana = (civilization: Civilization): Quantity => ({ who: 'self', zone: 'mana', filter: { civilization } });
const shieldsAtMost = (n: number): Condition => count({ who: 'self', zone: 'shield' }, '<=', n);
const labyrinth: Condition = count({ who: 'self', zone: 'shield' }, '>', { who: 'opponent', zone: 'shield' });
const extraBreakTurn = (target: TargetSpec | 'self'): EffectDef => gain(target, { extraBreak: 1 });

const peek = (count: number, rest: Extract<EffectDef, { type: 'lookAtTop' }>['restTo'], pickTo: Extract<EffectDef, { type: 'lookAtTop' }>['pickTo'], pickCount: number, extra: Partial<Extract<EffectDef, { type: 'lookAtTop' }>> = {}): EffectDef => ({ type: 'lookAtTop', count, pickCount, pickTo, restTo: rest, ...extra });

export const REST_PR: LineDefs = {
  // ── ブロッカー／バトル ──
  '光ブロッカー（相手の光クリーチャーが攻撃するとき、このクリーチャーをタップして、その攻撃を阻止してよい。そのあと、その相手クリーチャーとバトルする。） このクリーチャーは、光クリーチャーとのバトルに負けても、墓地には置かれない。': keys({ blocker: true, blockerVs: { civilization: 'light' }, battleImmuneVs: { civilization: 'light' } }),
  '闇ブロッカー（相手の闇クリーチャーが攻撃するとき、このクリーチャーをタップして、その攻撃を阻止してよい。そのあと、その相手クリーチャーとバトルする） このクリーチャーは、闇クリーチャーとのバトルに負けても、墓地には置かれない。': keys({ blocker: true, blockerVs: { civilization: 'darkness' }, battleImmuneVs: { civilization: 'darkness' } }),
  '自分のクリーチャーは、同じ文明のクリーチャーから攻撃されない。': statics(...(['light', 'water', 'darkness', 'fire', 'nature'] as const).map((c) => all('self', { notAttackedBy: { civilization: c } }, { civilization: c }))),

  // ── サバイバー・ウェーブストライカー・アクセル・シールドフォースの中身 ──
  'このクリーチャーがバトルゾーンにある間、自分の各ターンの終わりにこれをアンタップする。': on({ when: 'onTurnEnd', effects: [{ type: 'selfAction', action: 'untap' }] }),
  'このクリーチャーが攻撃するとき、自分の山札の上から１枚目を表向きにする。そのカードがサバイバーであれば自分の手札に加え、サバイバーでなければ自分の墓地に置く。': attack({ type: 'ifTopAll', count: 1, filter: { race: 'サバイバー' }, then: [{ type: 'deckTopTo', count: 1, to: 'hand' }], else: [{ type: 'deckTopTo', count: 1, to: 'graveyard' }] }),
  'このクリーチャーをバトルゾーンに出した時、相手は自分自身のクリーチャーを１体破壊する。': enter({ type: 'destroy', target: { ...foe(), chooser: 'owner' } }),
  'このクリーチャーが攻撃する時、相手は自身の手札をすべて捨てる。': attack({ type: 'move', target: at('opponent', 'hand', 'all'), to: 'graveyard' }),

  // ── 進化・常在 ──
  'このクリーチャーは、タップしてマナゾーンに置かれる。': keys({ manaTapped: true }),
  'このクリーチャーは、可能なら各ターン２度攻撃する。': keys({ mustAttack: true, untapAtFirstAttackEnd: true }),
  'このクリーチャーは、自分のマナゾーンから召喚してもよい。': { summonFrom: { zones: ['mana'] } },
  'このクリーチャーは、バトルゾーンに出たターンに、アンタップしているクリーチャーを攻撃できる。': keys({ untappedTargetsOnEnterTurn: true }),
  'このクリーチャーは、バトルゾーンに出たターンの間、相手プレイヤーを攻撃できる。': keys({ attackPlayersOnEnterTurn: true }),
  '自分のクリーチャーは、バトルゾーンに出たターン、相手プレイヤーを攻撃できる。': statics(all('self', { attackPlayersOnEnterTurn: true })),
  '自分のドラゴンはすべて、シールドをさらに１枚ブレイクする。': statics(all('self', { extraBreak: 1 }, { ...creature, race: 'ドラゴン' })),
  'クリーチャーは、可能なら攻撃する。': statics(all('any', { mustAttack: true })),
  '相手がクリーチャーを選ぶ時、可能ならこのクリーチャーを選ぶ。': keys({ lure: true }),
  '相手は、多色ではない、クリーチャーの能力または呪文でこのクリーチャーを選べない。': keys({ untargetableByMono: true }),
  'すべてのプレイヤーは、光ではない呪文を唱えられない。': statics({ type: 'cannotCast', who: 'both', filter: { not: { civilization: 'light' } } }),
  'このクリーチャーがタップされている時、相手はクリーチャーの「S・トリガー」能力を使えない。': statics({ type: 'noShieldTrigger', who: 'opponent', filter: creature, condition: { type: 'selfTapped' } }),
  '相手は自身の山札からカードを墓地に置くことはできない。': statics({ type: 'deckLocked', who: 'opponent' }),
  '誰もサイキック・クリーチャーをバトルゾーンに出すことはできない。': statics({ type: 'noHyperspatialEntry' }),
  '相手は各ターンに一度しか、自分または自分のクリーチャーを攻撃できない。': statics({ type: 'playLimit', who: 'opponent', what: 'attack', max: 1 }),
  '自分の墓地にある呪文はすべて、文明に闇を追加する。': statics({ type: 'addCiv', civ: 'darkness', from: ['light', 'water', 'fire', 'nature', 'zero'] }),
  'ラビリンス：相手がクリーチャーを選ぶ時、自分のシールドの数が相手より多ければ、自分の他のメタリカは選ばれない。（ただし、そのクリーチャーを攻撃またはブロックしてもよい。': statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, race: 'メタリカ' } }, condition: labyrinth }),
  'ラビリンス：自分のシールドの数が相手より多ければ、自分のメタリカのパワーを+5000する。': statics({ type: 'powerMod', amount: 5000, appliesTo: { owner: 'self', filter: { ...creature, race: 'メタリカ' } }, condition: labyrinth }),
  '革命２―自分のシールドが２つ以下なら、自分の他のクリーチャーはシールドをさらに２つブレイクする。': statics({ type: 'grantKeyword', keywords: { extraBreak: 2 }, appliesTo: { owner: 'self', excludeSelf: true, filter: creature }, condition: shieldsAtMost(2) }),
  '革命２―自分のシールドが２つ以下なら、自分の革命軍の進化クリーチャーの召喚コストを最大３少なくする。ただし、コストは０以下にならない。': statics({ type: 'costMod', amount: -3, minCost: 1, appliesTo: { owner: 'self', filter: { cardType: 'evolution', race: '革命軍' } }, condition: shieldsAtMost(2) }),
  '自分の革命軍の進化クリーチャーの召喚コストを、バトルゾーンにある自分のファイアー・バード１体につき１少なくしてもよい。ただし、コストは０以下にならない。': statics({ type: 'costMod', amount: -1, minCost: 1, perCount: bf({ ...creature, race: 'ファイアー・バード' }), appliesTo: { owner: 'self', filter: { cardType: 'evolution', race: '革命軍' } } }),
  '種族にコマンドとある自分のクリーチャーの召喚コストを１少なくしてもよい。ただし、コストは１より少なくならない。': statics({ type: 'costMod', amount: -1, minCost: 1, appliesTo: { owner: 'self', filter: { ...creature, race: 'コマンド' } } }),
  '自分の他の、種族にドラゴンとあるクリーチャーが攻撃した時、バトルゾーンにある相手のパワー5000以下のクリーチャーを１体選び、持ち主のマナゾーンに置いてもよい。': on({ when: 'onOtherAttack', filter: { ...creature, race: 'ドラゴン' }, who: 'self', effects: [{ type: 'toMana', target: { ...foe(1, { ...creature, maxPower: 5000 }), upTo: true } }] }),
  '種族にドラゴンとある自分のクリーチャーが攻撃する時、相手は自分自身のクリーチャーを１体選び、破壊する。': on({ when: 'onOtherAttack', filter: { ...creature, race: 'ドラゴン' }, who: 'self', effects: [{ type: 'destroy', target: { ...foe(), chooser: 'owner' } }] }, { when: 'onAttack', condition: { type: 'selfMatches', filter: { race: 'ドラゴン' } }, effects: [{ type: 'destroy', target: { ...foe(), chooser: 'owner' } }] }),
  '自分の他のデーモン・コマンドが相手プレイヤーを攻撃してブロックされなかった時、相手の闇以外のクリーチャーを１体破壊する。': on({ when: 'onOwnUnblocked', filter: { ...creature, race: 'デーモン・コマンド', excludeSelf: true }, effects: [{ type: 'destroy', target: foe(1, { ...creature, not: { civilization: 'darkness' } }) }] }),

  // ── 出た時・攻撃する時 ──
  '*カードを2枚まで引く。': cast({ type: 'draw', count: 2, upTo: true }),
  '*自分の山札の上から４枚を表向きにする。その中の水のカードをすべて自分の手札に加え、それ以外のカードを自分の墓地に置く。': cast(peek(4, 'graveyard', 'hand', 4, { pickAll: true, pickFilter: { civilization: 'water' } })),
  '相手の山札を見る。その中から２枚まで選び、墓地に置かせる。その後、相手は自分自身の山札をシャッフルする。': cast({ type: 'move', target: { ...at('opponent', 'deck', 2), upTo: true }, to: 'graveyard' }, { type: 'shuffleDeck', who: 'opponent' }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札を見る。その中からアーク・セラフィムを１体、自分のマナゾーンに加えてもよい。その後、山札をシャッフルする。': enter({ type: 'move', target: { ...at('self', 'deck', 1, { ...creature, race: 'アーク・セラフィム' }), upTo: true }, to: 'mana' }, { type: 'shuffleDeck' }),
  'このクリーチャーをバトルゾーンに出した時、自分んの山札を見る。その中からクリーチャーを1体選んで相手に見せ、自分の手札に加えてもよい。その後、山札をシャッフルする。': enter({ type: 'move', target: { ...at('self', 'deck', 1, creature), upTo: true }, to: 'hand' }, { type: 'shuffleDeck' }),
  'このクリーチャーが出た時、種族を１つ選び、相手の手札を見る。その中から、選んだ種族を持つカードを１枚選んでもよい。そうしたら、相手はそのカードを捨て、自身のシールドを１つ選んで墓地に置く。': enter({ type: 'chooseRace' }, { type: 'lookAtHand' }, choose({ ...at('opponent', 'hand', 1, { raceIsChosen: true }), upTo: true }), { type: 'ifChosen', then: [{ type: 'move', target: chosen, to: 'graveyard' }, { type: 'move', target: { ...at('opponent', 'shield', 1), chooser: 'owner' }, to: 'graveyard' }] }),
  'このクリーチャーをバトルゾーンに出した時、相手のサイキック・クリーチャーを好きな数、パワーの合計が8000以下になるように選び、破壊する。': enter({ type: 'destroy', target: { ...foe('all', { ...creature, typeLabelIncludes: 'サイキック' }), upTo: true, maxTotalPower: 8000 } }),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある自分のドラゴン１体につき１回、相手とガチンコ・ジャッジする。こうして自分が勝つたび、相手のコマンド１体または相手のパワー7000以下のクリーチャー１体を破壊する。（ガチンコ・ジャッジ：各プレイヤーは自身の山札の上から１枚目を見せ、それを一番下に置く。そのカードのコストが相手以上であれば、自分の勝ちとする）': enter({ type: 'repeat', per: bf({ ...creature, race: 'ドラゴン' }), unit: 1, effects: [{ type: 'gachinko', then: [{ type: 'destroy', target: foe(1, { ...creature, anyOf: [{ race: 'コマンド' }, { maxPower: 7000 }] }) }] }] }),
  'このクリーチャーをバトルゾーンに出した時、６以下の数字をひとつ選ぶ。選んだ数字と同じコストを持つクリーチャーをすべて破壊する。': enter({ type: 'chooseNumber', min: 0, max: 6 }, { type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, costIsChosenNumber: true } } }),
  'このクリーチャーが出た時、自分の山札の上から３枚を見る。そのうちの１枚を手札に加え、残りを１枚ずつ、墓地と山札の上に置く。': enter(peek(3, 'top', 'hand', 1, { mustPick: true, more: [{ pickCount: 1, pickTo: 'graveyard', mustPick: true }] })),
  'このクリーチャーが出た時、自分の山札の上から３枚を見る。そのうち１枚ずつ、マナゾーン、墓地、山札の下に置く。': enter(peek(3, 'deckBottom', 'mana', 1, { mustPick: true, more: [{ pickCount: 1, pickTo: 'graveyard', mustPick: true }] })),
  '自分の山札の上から５枚を見る。その中から自然のクリーチャーを１体選び、相手に見せてから自分の手札に加わえてもよい。その後、残りを好きな順序で自分の山札の一番下に置く。': cast(peek(5, 'deckBottom', 'hand', 1, { pickFilter: { ...creature, civilization: 'nature' }, ordered: true })),
  '自分の山札の上から２枚を表向きにする。その中からドラゴン、メタリカ、呪文をすべて手札に加え、残りを好きな順序で山札の一番下に置く。': cast(peek(2, 'deckBottom', 'hand', 2, { pickAll: true, ordered: true, pickFilter: { anyOf: [{ race: 'ドラゴン' }, { race: 'メタリカ' }, { cardType: 'spell' }] } })),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から２枚を見る。そのうちの１枚を裏向きのまま、新しいシールドとして自分のシールドゾーンに置き、もう１枚を表向きにしてその上に置く。': enter({ type: 'topTwoAsShield' }),
  '自分の手札の枚数を数え、自分の山札の下に好きな順序で置く。その後、その枚数より１枚多くカードを引く。': cast({ type: 'move', target: at('self', 'hand', 'all'), to: 'deckBottom' }, { type: 'repeat', per: 'chosen', plus: 1, unit: 1, effects: [{ type: 'draw', count: 1 }] }),
  'このクリーチャーがバトルゾーンに出た時、相手の墓地からカードを好きな枚数選び、持ち主の山札の一番下に好きな順序で戻してもよい。': enter({ type: 'move', target: { ...at('opponent', 'graveyard', 'all'), upTo: true }, to: 'deckBottom' }),
  'このクリーチャーがバトルゾーンに出た時、自分の手札を１枚、相手に見せてもよい。そうしたら、そのカードのコストと同じ枚数のカードを引く。': enter({ type: 'choose', target: { ...at('self', 'hand', 1), upTo: true }, reveal: true }, { type: 'repeat', per: 'chosenCost', unit: 1, effects: [{ type: 'draw', count: 1 }] }),
  'このクリーチャーが攻撃する時、相手のコスト４以下のクリーチャーを１体選び、相手はそれを自身の山札の一番下に置く。': attack({ type: 'toDeckBottom', target: foe(1, { ...creature, maxCost: 4 }) }),
  'このクリーチャーがバトルゾーンに出た時、相手のタップしているクリーチャーを１体選び、相手はそれを自身の山札の一番下に置く。': enter({ type: 'toDeckBottom', target: foe(1, { ...creature, tapped: true }) }),
  'このクリーチャーが出た時、各プレイヤーはカードを１枚、自身のマナゾーンから手札に戻す。': enter({ type: 'move', target: { ...at('self', 'mana', 1), chooser: 'owner' }, to: 'hand' }, { type: 'move', target: { ...at('opponent', 'mana', 1), chooser: 'owner' }, to: 'hand' }),
  'このクリーチャーをバトルゾーンに出した時、またはこのクリーチャーは攻撃する時、カードを１枚引いてもよい。': when(['onSummon', 'onAttack'], [may({ type: 'draw', count: 1 })]),
  'このクリーチャーが破壊された時、「もう一杯!!」と言ってもよい。そうした場合、このクリーチャーを自分の山札の一番上に置く。': on({ when: 'onDestroyed', effects: [may({ type: 'selfAction', action: 'deckTop' })] }),
  'このクリーチャーがバトルゾーンに出た時、他のコスト５以下のクリーチャーを１体選ぶ。次の自分のターンのはじめまで、そのクリーチャーの能力をすべて無視する。': enter(choose({ owner: 'any', zone: 'battle', count: 1, filter: { ...creature, maxCost: 5, excludeSelf: true } }), { type: 'turnStatic', static: { type: 'ignoreAbilities', who: 'both', chosenOnly: true }, untilNextTurn: true }),
  'このクリーチャーがバトルゾーンに出た時、クリーチャーを１体選ぶ。そのターン、そのクリーチャーのパワーは+2000され、相手プレイヤーを攻撃できない。': enter(choose({ owner: 'any', zone: 'battle', count: 1, filter: creature }), { type: 'powerMod', target: chosen, amount: 2000 }, gain(chosen, { cannotAttackPlayers: true })),
  'このクリーチャーが攻撃する時、自分のマナゾーンに火のカードが9枚以上あれば、このクリーチャーをアンタップし、このターン、そのパワーを+3000する。': on({ when: 'onAttack', condition: count(mana('fire'), '>=', 9), effects: [{ type: 'selfAction', action: 'untap' }, { type: 'powerMod', target: 'self', amount: 3000 }] }),
  '相手がこのクリーチャーを選んだ時、このクリーチャー以下のパワーを持つ相手のクリーチャーをすべて破壊する。': on({ when: 'onTargeted', byFoe: true, effects: [{ type: 'destroy', target: foe('all', { ...creature, relativeToSource: { stat: 'power', cmp: 'le' } }) }] }),
  '自分の、ドラゴンまたはドラグナーのクリーチャーが合計２体以上あれば、自分の山札の上から１枚目をシールド化してもよい。': enter({ type: 'conditional', condition: count(bf({ ...creature, anyOf: [{ race: 'ドラゴン' }, { race: 'ドラグナー' }] }), '>=', 2), then: [may({ type: 'addShieldFromDeck', count: 1 })] }),
  '自分のシールドが２つ以下であれば、山札の上から１枚目を裏向きのまま、新らしいシールドとして自分のシールドゾーンに置いてもよい。': cast({ type: 'conditional', condition: shieldsAtMost(2), then: [may({ type: 'addShieldFromDeck', count: 1 })] }),
  'プレイヤーを２人選ぶ。それらのプレイヤーはカードを３枚まで引く。': cast({ type: 'draw', count: 3, upTo: true, who: 'both' }),
  'プレイヤーを２人選ぶ。それらのプレイヤーは自身の山札の上から１枚目をシールド化する。': cast({ type: 'addShieldFromDeck', count: 1 }, { type: 'deckTopTo', count: 1, to: 'shield', who: 'opponent' }),
  'このクリーチャーが攻撃する時、「すべっカム」と言ってもよい。そうした場合、バトルゾーンにあるクリーチャーをすべてタップする。': attack(may({ type: 'tap', target: { owner: 'any', zone: 'battle', count: 'all', filter: creature } })),
  'このクリーチャーが破壊される時、「ごペンなさい」と言ってもよい。相手がそれに対して「はい」と応えた場合、このクリーチャーはバトルゾーンにとどまる。': reps({ event: 'destroyed', subject: 'self', instead: 'effects', effects: [{ type: 'opponentMay', effects: [{ type: 'announce', text: 'はい' }], otherwise: [{ type: 'destroy', target: own(1, { selfOnly: true }) }] }] }),

  // ── じゃんけん ──
  'このクリーチャーをバトルゾーンに出した時、相手プレイヤーとジャンケンで勝敗を決める。自分が勝った場合、そのターン、このクリーチャーは「スピードアタッカー」を得る。': enter({ type: 'janken', win: [gain('self', { speedAttacker: true })] }),
  'このクリーチャーがバトルする時、相手プレイヤーとジャンケンで勝敗を決める。自分が勝った場合、そのターン、このクリーチャーのパワーは+6000される。': on({ when: 'onBattle', effects: [{ type: 'janken', win: [{ type: 'powerMod', target: 'self', amount: 6000 }] }] }),

  // ── バトル中の修正 ──
  '自分のドラゴンがバトルする時、そのバトル中、そのドラゴンのパワーは+7000される。': statics({ type: 'powerMod', amount: 7000, battleOnly: true, appliesTo: { owner: 'self', filter: { ...creature, race: 'ドラゴン' } } }),
  '自分の火のクリーチャーが攻撃している間、そのクリーチャーのパワーは、自分の墓地にある火のカード１枚につき+1000される。': statics({ type: 'powerMod', amount: 1000, attackingOnly: true, perCount: { who: 'self', zone: 'graveyard', filter: { civilization: 'fire' } }, appliesTo: { owner: 'self', filter: { ...creature, civilization: 'fire' } } }),
  '攻撃中、このクリーチャーのパワーは、バトルゾーンにある他の火のクリーチャー１体につき、+1000される。': statics({ type: 'powerMod', amount: 1000, attackingOnly: true, perCount: { who: 'any', zone: 'battle', filter: { ...creature, civilization: 'fire', excludeSelf: true } }, appliesTo: { owner: 'self', onlySelf: true } }),
  'バトル中、バトルゾーンにある自分のGRクリーチャー１体につき、このクリーチャーのパワーを+3000する。': statics({ type: 'powerMod', amount: 3000, battleOnly: true, perCount: bf({ ...creature, typeLabelIncludes: 'GR' }), appliesTo: { owner: 'self', onlySelf: true } }),
  'バトル中、自分の他のレクスターズすべてのパワーを+2000する。': statics({ type: 'powerMod', amount: 2000, battleOnly: true, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, race: 'レクスターズ' } } }),
  'このターン、このクリーチャーは、バトルゾーンにある自分の多色クリーチャー１体につき「パワーアタッカー+5000」を得る。': enter({ type: 'turnStatic', static: { type: 'powerMod', amount: 5000, attackingOnly: true, perCount: bf({ ...creature, multicolor: true }), appliesTo: { owner: 'self', onlySelf: true } } }),
  'このターン、このクリーチャーはシールドをさらに１枚ブレイクする。': enter(extraBreakTurn('self')),
  'このターンの終わりに、このクリーチャーをアンタップする。': enter({ type: 'atTurnEnd', effects: [{ type: 'selfAction', action: 'untap' }] }),

  // ── コスト・召喚 ──
  '自分のクリーチャーを３体破壊して、コストを支払わずにこのクリーチャーを召喚してもよい。': { altPlays: [{ name: '自分のクリーチャーを3体破壊して召喚', cost: 0, civilizations: [], payFirst: [{ type: 'destroy', target: own(3) }] }] },
  'このターン、次に召喚するクリーチャー１体のコストを最大３少なくしてもよい。ただしコストは１より少なくならない。': cast({ type: 'nextSummonDiscount', amount: 3, min: 1 }),
  'このターン、次に召喚する自分のクリーチャー１体のコストを３少なくする。ただしコストは０以下にはならない。': cast({ type: 'nextSummonDiscount', amount: 3, min: 1 }),

  // ── 第2弾 ──
  'このクリーチャーがバトルゾーンにある間、バトルゾーンにある自分のクリーチャーはすべて、それぞれの種族に加えてサバイバー種族を得る。': statics({ type: 'addRace', race: 'サバイバー' }),
  'バトルゾーンにある自分のドラゴンはすべて、種族にサムライを追加する。': statics({ type: 'addRace', race: 'サムライ', ofRace: 'ドラゴン' }),
  'バトルゾーン、マナゾーン、墓地にある自分のエイリアンはすべて、種族にハンターを追加する。': statics({ type: 'addRace', race: 'ハンター', ofRace: 'エイリアン', alsoGrave: true, allZones: true }),
  'バトルゾーン、マナゾーン、墓地にある自分のハンターはすべて、種族にエイリアンを追加する。': statics({ type: 'addRace', race: 'エイリアン', ofRace: 'ハンター', alsoGrave: true, allZones: true }),
  'シールドを攻撃したとき、バトルゾーンにある自分のドラゴノイド１体につき、シールドをさらにもう１枚ブレイクする。': statics({ type: 'breakerBonus', amount: 1, unit: 1, perCount: bf({ ...creature, race: 'ドラゴノイド' }) }),
  'バトルゾーンにあるパワー5000以上の自分の他のクリーチャーが相手プレイヤーを攻撃しブロックされなかった時、さらにもう１枚ブレイクする。': statics({ type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, minPower: 5000 } } }),
  'パワー5000以上の自分の他のクリーチャーが、相手プレイヤーを攻撃してブロックされなかった時、シールドをさらにもう1枚ブレイクする。': statics({ type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, minPower: 5000 } } }),
  'バトルゾーンにある、これをクロスしたクリーチャーと同じ種族のクリーチャーすべてのパワーは+2000させる。': statics({ type: 'powerMod', amount: 2000, appliesTo: { owner: 'any', filter: { ...creature, sameRaceAsEquipped: true } } }),
  '相手の呪文の効果で、自分の他の闇のクリーチャーがバトルゾーンを離れる時、そのクリーチャーはバトルゾーンを離れずにとどまる。': statics({ type: 'cannotLeaveByFoeSpell', filter: { ...creature, civilization: 'darkness', excludeSelf: true } }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札を見る。その中からゴッドを１体選び、相手に見せてもよい。その後、山札をシャッフルし、選んだゴッドを山札の一番上に置く。': enter(choose({ ...at('self', 'deck', 1, { ...creature, race: 'ゴッド' }), upTo: true }), { type: 'shuffleDeck' }, { type: 'chosenOnTop' }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札を見る。その中からゴッドを２体まで選んで相手に見せてもよい。そのうちの１体を自分の手札に加える。その後、山札をシャッフルし、もう１体を一番上に戻す。': enter({ type: 'move', target: { ...at('self', 'deck', 1, { ...creature, race: 'ゴッド' }), upTo: true }, to: 'hand' }, choose({ ...at('self', 'deck', 1, { ...creature, race: 'ゴッド' }), upTo: true }), { type: 'shuffleDeck' }, { type: 'chosenOnTop' }),
  '自分がカードを１枚引く時、１枚のかわりに２枚引き、自分の手札を１枚捨ててもよい。': statics({ type: 'drawTwoDiscard' }),
  '相手の呪文の効果または相手のクリーチャーの能力によって、自分の手札が捨てられた時、カードを２枚まで、自分の墓地から手札に戻してもよい。': on({ when: 'onDiscard', byFoe: true, effects: [{ type: 'move', target: { ...at('self', 'graveyard', 2), upTo: true }, to: 'hand' }] }),
  '相手の呪文の効果またはクリーチャーの能力によって、このクリーチャーが自分の手札から捨てられる時、墓地に置くかわりに自分のバトルゾーンに置いてもよい。': keys({ discardToBattle: 'may', discardToBattleCause: 'opponentEffect' }),
  '自分のドラゴンが攻撃する時、「ガイギンガ、龍解せよ！」と叫び、バトルゾーンにある相手のクリーチャーを１体選んでもよい。その２体をバトルさせる。': on({ when: 'onOtherAttack', who: 'self', filter: { ...creature, race: 'ドラゴン' }, effects: [{ type: 'fight', target: { ...foe(), upTo: true }, fighter: 'event' }] }),
  'このクリーチャーが破壊された時、次のうちいずれかひとつを選ぶ。 ▶自分の山札を見る。その中からドラゴンを１体選び、相手に見せてから自分の手札に加えてもよい。その後、山札をシャッフルする。 ▶バトルゾーンにある自分のクリーチャー１体は、このターン、アンタップされているクリーチャーを攻撃でき、パワーが+2000される。': on({ when: 'onDestroyed', effects: [{ type: 'chooseOne', options: [
    { label: 'ドラゴンを手札に', effects: [{ type: 'move', target: { ...at('self', 'deck', 1, { ...creature, race: 'ドラゴン' }), upTo: true }, to: 'hand' }, { type: 'shuffleDeck' }] },
    { label: 'アンタップしているクリーチャーを攻撃でき+2000', effects: [choose(own()), gain(chosen, { attackUntapped: true }), { type: 'powerMod', target: chosen, amount: 2000 }] },
  ] }] }),
  '自分の火のドラゴンがバトルに勝った時、このクリーチャーを自分の手札からバトルゾーンに出してもよい。': { handTriggers: [{ when: 'ownBattleWin', filter: { ...creature, civilization: 'fire', race: 'ドラゴン' } }] },
  '自分の他の火のクリーチャーが相手クリーチャーとバトルする時、かわりにこのクリーチャーにバトルさせてもよい。': statics({ type: 'battleSubstitute', filter: { civilization: 'fire' } }),
  'このクリーチャーをバトルゾーンに出した時、自分のマナゾーンに光のカードが7枚以上あれば、次の自分のターンのはじめまで自分のクリーチャーは破壊されない。': enter({ type: 'conditional', condition: count(mana('light'), '>=', 7), then: [{ type: 'turnStatic', static: all('self', { indestructible: true }), untilNextTurn: true }] }),
  'このクリーチャーをバトルゾーンに出した時、またはこのクリーチャーがバトルゾーンを離れた時、相手とガチンコ・ジャッジする。自分が勝ったら、次のうちいずれかひとつを選ぶ。 ▶{Vic Icon}（ビクトリー）を持つクリーチャーを１体、またはコスト10以上のクリーチャーを１体、自分の手札からバトルゾーンに出す。 ▶自分の山札を見る。その中から{Vic Icon}（ビクトリー）を持つクリーチャーを１体、またはコスト10以上のクリーチャーを１体選び、相手に見せてから自分の手札に加える。その後、山札をシャッフルする。': when(['onSummon', 'onLeave'], [{ type: 'gachinko', then: [{ type: 'chooseOne', options: [
    { label: '手札から出す', effects: [{ type: 'move', target: at('self', 'hand', 1, { ...creature, anyOf: [{ victoryIcon: true }, { minCost: 10 }] }), to: 'battle' }] },
    { label: '山札から手札に加える', effects: [{ type: 'move', target: at('self', 'deck', 1, { ...creature, anyOf: [{ victoryIcon: true }, { minCost: 10 }] }), to: 'hand' }, { type: 'shuffleDeck' }] },
  ] }] }]),
  'このクリーチャーをバトルゾーンに出した時、自分のマナゾーンに火のカードが7枚以上あれば、《怒英雄ガイムソウ》以外の進化ではない火のクリーチャーを1体、自分の手札からバトルゾーンに出してもよい。そのクリーチャーは「スピードアタッカー」を得、ターンの終わりにバトルゾーンから自分の手札に戻す。': enter({ type: 'conditional', condition: count(mana('fire'), '>=', 7), then: [{ type: 'move', target: { ...at('self', 'hand', 1, { ...creature, civilization: 'fire', nonEvolution: true, not: { nameEquals: '怒英雄 ガイムソウ' } }), upTo: true }, to: 'battle', grant: { keywords: { speedAttacker: true } }, endOfTurn: 'hand' }] }),
  'このターン、自分のドラゴンが攻撃する時、そのクリーチャーはパワー+10000を得、バトル中破壊されない。': cast({ type: 'turnStatic', static: { type: 'powerMod', amount: 10000, attackingOnly: true, appliesTo: { owner: 'self', filter: { ...creature, race: 'ドラゴン' } } } }, { type: 'turnStatic', static: { type: 'grantKeyword', keywords: { battleImmuneVs: {} }, appliesTo: { owner: 'self', attacking: true, filter: { ...creature, race: 'ドラゴン' } } } }),
  '各ターン、このクリーチャーがはじめて攻撃する時、自分のD２フィールドがバトルゾーンにあれば、攻撃の後、このクリーチャーをアンタップする。': on({ when: 'onAttack', condition: { type: 'and', conditions: [{ type: 'firstAttackThisTurn' }, count(bf({ cardType: 'field', typeLabelIncludes: 'D2' }), '>=', 1)] }, effects: [{ type: 'afterAttack', effects: [{ type: 'selfAction', action: 'untap' }] }] }),
  'いずれかの山札からマナゾーンまたはバトルゾーンにカードが置かれる時、かわりにそのプレイヤーはそのカードを自身の山札の一番下に置く。': statics({ type: 'deckEntryToBottom' }),
  '相手のマナゾーンにあるカードの枚数よりコストが大きい相手の進化ではないクリーチャーをすべて、裏向きにして、それぞれ新らしいシールドとして持ち主のシールドゾーンに置く。': cast({ type: 'move', target: foe('all', { ...creature, nonEvolution: true, costAboveOwnerMana: true }), to: 'shield' }),
  '相手のターン中に、相手のクリーチャーが召喚以外の方法でバトルゾーンに出た時、そのクリーチャーを持ち主の手札に戻してもよい。': on({ when: 'onOtherSummon', who: 'opponent', condition: { type: 'and', conditions: [{ type: 'opponentTurn' }, { type: 'not', condition: { type: 'entry', summoned: true } }] }, effects: [may({ type: 'toHand', target: { owner: 'any', zone: 'battle', count: 1, ref: 'event' } })] }),
  '相手のターン中に、相手のクリーチャーが召喚以外の方法で出た時、そのクリーチャーを持ち主の手札に戻してもよい。': on({ when: 'onOtherSummon', who: 'opponent', condition: { type: 'and', conditions: [{ type: 'opponentTurn' }, { type: 'not', condition: { type: 'entry', summoned: true } }] }, effects: [may({ type: 'toHand', target: { owner: 'any', zone: 'battle', count: 1, ref: 'event' } })] }),
  '相手のターン中、相手のクリーチャーがコストを支払わずに出た時、このクリーチャーとそのクリーチャーをバトルさせてもよい。': on({ when: 'onOtherSummon', who: 'opponent', freeEntryOnly: true, condition: { type: 'opponentTurn' }, effects: [may({ type: 'fight', target: { owner: 'any', zone: 'battle', count: 1, ref: 'event' } })] }),
  '相手のターン中に、召喚以外の方法で相手のクリーチャーが出る時、相手はかわりにそのクリーチャーを墓地に置く。': statics({ type: 'enterInstead', who: 'opponent', filter: creature, to: 'graveyard', nonSummonOnly: true, duringTurn: 'opponent' }),
  'ドラゴンではないクリーチャーが出る時、出るかわりに持ち主の墓地に置かれる。': statics({ type: 'enterInstead', who: 'both', filter: { ...creature, not: { race: 'ドラゴン' } }, to: 'graveyard' }),
  'バトルゾーンまたはマナゾーンに、自分のジョーカーズが合計７枚以上あれば、GR召喚する。（GR召喚：自分の超GRの上から１枚目を、コストを支払ったものとして召喚する）': cast({ type: 'conditional', condition: count({ who: 'self', zone: 'battle', extraZones: ['mana'], filter: { race: 'ジョーカーズ' } }, '>=', 7), then: [{ type: 'grSummon', count: 1 }] }),
  '相手のクリーチャーが自分を攻撃する時、バトルゾーンに自分の《ジョギラスタ・ザ・ジョニー》があれば、この呪文をコストを支払わずに唱えてもよい。': { handTriggers: [{ when: 'attackedPlayer', condition: count(bf({ nameIncludes: 'ジョギラスタ・ザ・ジョニー' }), '>=', 1) }] },
  'ダブル・シンパシー：エンジェル・コマンド、ジャスティス・ウイング、およびメタリカ（このクリーチャーの召喚コストは、バトルゾーンにある自分のエンジェル・コマンド、ジャスティス・ウイング、またはメタリカ１体につき２少なくなる。ただしコストは０以下にはならない）': { selfCost: { amount: 2, per: bf({ ...creature, anyOf: [{ race: 'エンジェル・コマンド' }, { race: 'ジャスティス・ウイング' }, { race: 'メタリカ' }] }), unit: 1, min: 1 } },
  'このクリーチャーを召喚する時、コストを２少なくしてもよい。そうしたら、相手は自身の山札の上から１枚目をシールド化してもよい。': { altPlays: [{ name: 'コストを2少なくして召喚（相手はシールド化してもよい）', reduce: 2, then: [{ type: 'opponentMay', effects: [{ type: 'deckTopTo', count: 1, to: 'shield', who: 'opponent' }] }] }] },
  'このクリーチャーが召喚によって出た時、次の自分のターンのはじめまで自分はゲームに負けず、相手はゲームに勝たない。': on({ when: 'onSummon', condition: { type: 'entry', summoned: true }, effects: [{ type: 'turnStatic', static: { type: 'cannotLose', who: 'self' }, untilNextTurn: true }] }),
  'アビスが３つ以上なければ、このクリーチャーは攻撃できない。': statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: count({ who: 'self', zone: 'battle', withPermanents: true, filter: { race: 'アビス' } }, '<=', 2) }),
  'このクリーチャーがタップ状態で破壊された時、このターンの後に自分のターンを追加する。': on({ when: 'onDestroyed', condition: { type: 'leftTapped' }, effects: [{ type: 'extraTurn' }] }),
  '各ターン、はじめて相手のクリーチャーが攻撃する時、可能ならこのクリーチャーを攻撃する。': keys({ attackLureFirst: true }),
  '自分のターン中、このクリーチャーは破壊以外の方法で離れない。': statics({ type: 'grantKeyword', keywords: { cannotLeaveExceptDestroy: true }, appliesTo: { owner: 'self', onlySelf: true }, duringTurn: 'self' }),
  '自分の山札の上から１枚を表向きにする。それが種族にオラクル、アンノウン、またはゼニスを持つカードなら、手札に加える。': enter({ type: 'ifTopAll', count: 1, filter: { anyOf: [{ race: 'オラクル' }, { race: 'アンノウン' }, { race: 'ゼニス' }] }, then: [{ type: 'deckTopTo', count: 1, to: 'hand' }] }),
  'このクリーチャーが出た時、自分の他のクリーチャーをすべて、好きな順序で山札の下に置く。その後、自分の山札の上から、進化ではないクリーチャーが３体出るまで表向きにする。その３体を出し、山札をシャッフルする。': enter({ type: 'toDeckBottom', target: own('all', { ...creature, excludeSelf: true }) }, { type: 'revealUntil', count: 3, filter: { ...creature, nonEvolution: true }, to: 'battle', restTo: 'shuffle' }),
  '各プレイヤーは闇ではないカードをすべて、自身のマナゾーンから墓地に置く': enter({ type: 'move', target: { owner: 'any', zone: 'mana', count: 'all', filter: { not: { civilization: 'darkness' } } }, to: 'graveyard' }),
  'プレイヤー１人のマナゾーンにあるカードを１枚選び、持ち主の山札の上に置く。': cast({ type: 'move', target: { owner: 'any', zone: 'mana', count: 1 }, to: 'deckTop' }),
  'コストを支払うかわりに、自分のマナゾーンにある光、水、闇、火、自然のカードをそれぞれ１枚ずつタップして、クリーチャーまたは呪文を実行してもよい。': statics({ type: 'grantAltPlay', alt: { name: '5文明のマナを1枚ずつタップ', cost: 0, civilizations: [], condition: { type: 'and', conditions: (['light', 'water', 'darkness', 'fire', 'nature'] as const).map((c) => count({ who: 'self', zone: 'mana', filter: { civilization: c, tapped: false } }, '>=', 1)) }, payFirst: (['light', 'water', 'darkness', 'fire', 'nature'] as const).map((civilization): EffectDef => ({ type: 'tap', target: at('self', 'mana', 1, { civilization, tapped: false }) })) } }),
  '自分の手札を１枚表向きにする。そのカードの文明に合う次の能力をすべて使う。 ▶自然：自分の山札を見る。その中から自然のコスト３以下のクリーチャーを１体出してもよい。その後、山札をシャッフルする。 ▶火：このターン、自分のクリーチャー１体に「スピードアタッカー」を与える。 ▶光：このターンの終わりに、自分のクリーチャーを１体アンタップする。': cast({ type: 'choose', target: at('self', 'hand', 1), reveal: true },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: { civilization: 'nature' } }, then: [{ type: 'move', target: { ...at('self', 'deck', 1, { ...creature, civilization: 'nature', maxCost: 3 }), upTo: true }, to: 'battle' }, { type: 'shuffleDeck' }] },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: { civilization: 'fire' } }, then: [gain(own(), { speedAttacker: true })] },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: { civilization: 'light' } }, then: [{ type: 'atTurnEnd', effects: [{ type: 'untap', target: own() }] }] }),
  'このクリーチャーが進化クリーチャーの時、そのパワーを+3000し、「W・ブレイカー」を与える。': statics({ type: 'powerMod', amount: 3000, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'selfIsEvolution' } }, { type: 'grantKeyword', keywords: { breaker: 2 }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'selfIsEvolution' } }),
  'このクリーチャーが破壊される時、かわりに自分の墓地にあるカードを５枚シャッフルし、山札の下に置いてもよい。': reps({ event: 'destroyed', subject: 'self', instead: 'stay', optional: true, pay: { from: 'graveyard', count: 5, to: 'deckBottomShuffled' } }),
  '自分がカードを引く時、自分の山札が０枚なら、かわりにクリーチャーを１体、自分の墓地から出してもよい。': statics({ type: 'emptyDrawInstead', effects: [{ type: 'move', target: { ...at('self', 'graveyard', 1, creature), upTo: true }, to: 'battle' }] }),
  '自分がカードを引く時、自分の山札にカードがなければ、かわりにクリーチャーを１体、自分の墓地から出してもよい。': statics({ type: 'emptyDrawInstead', effects: [{ type: 'move', target: { ...at('self', 'graveyard', 1, creature), upTo: true }, to: 'battle' }] }),
  'このクリーチャーが攻撃する時、次のうちいずれか１つを選ぶ。 ▶コスト５以下のタマシードを１枚、自分の墓地からコストを支払わずに使う。 ▶コスト５以下の呪文を１枚、自分の墓地からコストを支払わずに唱える。その呪文を唱えた後、墓地に置くかわりに山札の下に置く。': attack({ type: 'chooseOne', options: [
    { label: 'タマシードを使う', effects: [{ type: 'playFromHandFree', zones: ['graveyard'], filter: { cardType: 'tamaseed', maxCost: 5 } }] },
    { label: '呪文を唱える', effects: [{ type: 'playFromHandFree', zones: ['graveyard'], filter: { cardType: 'spell', maxCost: 5 }, spellAfter: 'deckBottom' }] },
  ] }),
  '相手のターンの終わりに、その相手がそのターン中、マナゾーンのカードをタップせずに、クリーチャーを出していれば、このクリーチャーを自分の墓地から出してもよい。': { handTriggers: [{ when: 'opponentTurnEnd', zones: ['graveyard'], condition: { type: 'enteredFreeThisTurn', who: 'opponent' } }] },
  '相手のクリーチャーが自分を攻撃する時、自分のシールドが１つもなく、自分のマナゾーンに光文明と自然文明があれば、このクリーチャーを自分の手札から出してもよい。': { handTriggers: [{ when: 'attackedPlayer', condition: { type: 'and', conditions: [shieldsAtMost(0), count(mana('light'), '>=', 1), count(mana('nature'), '>=', 1)] } }] },
  'このクリーチャーを別のクリーチャーの上に重ねた時、相手のクリーチャーを１体選び、破壊するか、持ち主のマナゾーンに置くか、手札に戻す。': on({ when: 'onEvolved', effects: [choose(foe()), { type: 'chooseOne', options: [
    { label: '破壊する', effects: [{ type: 'destroy', target: chosen }] },
    { label: 'マナゾーンに置く', effects: [{ type: 'toMana', target: chosen }] },
    { label: '手札に戻す', effects: [{ type: 'toHand', target: chosen }] },
  ] }] }),
  '次の相手のターンのはじめまで、相手のクリーチャーは攻撃もブロックもできない。': cast({ type: 'turnStatic', static: all('opponent', { cannotAttack: true, cannotBlock: true }), untilNextTurn: true }),
  '相手のクリーチャーを２体まで破壊する。': cast({ type: 'destroy', target: { ...foe(2), upTo: true } }),
  'このクリーチャーがバトルゾーンに出た時、相手は自身のアンタップしているクリーチャーを２体選び、破壊する。': enter({ type: 'destroy', target: { ...foe(2, { ...creature, untapped: true }), chooser: 'owner' } }),
  '自分のシールドゾーンに表向きのカードがあれば、このクリーチャーは破壊されない。': statics({ type: 'grantKeyword', keywords: { indestructible: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: count({ who: 'self', zone: 'shield', filter: { faceUp: true } }, '>=', 1) }),

  // ── 第3弾 ──
  'このクリーチャーがバトルゾーンを離れる時、バトルゾーンから離れるかわりにとどまる。': reps({ event: 'leaveBattle', subject: 'self', instead: 'stay' }),
  'このクリーチャーが出た時、闇ではないクリーチャーをすべて破壊する。その後、各プレイヤーは闇ではないカードをすべて、自身のマナゾーンから墓地に置く。': enter({ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, not: { civilization: 'darkness' } } } }, { type: 'move', target: { owner: 'any', zone: 'mana', count: 'all', filter: { not: { civilization: 'darkness' } } }, to: 'graveyard' }),
  '自分のドラゴンが攻撃する時、山札の上から１枚目を表向きにしてもよい。それがドラゴンなら、手札に加える。ドラゴンでない場合、マナゾーンに置く。': on(...(['onAttack', 'onOtherAttack'] as const).map((w): TriggeredAbility => ({
    when: w,
    ...(w === 'onAttack' ? { condition: { type: 'selfMatches', filter: { race: 'ドラゴン' } } as Condition } : { who: 'self' as const, filter: { ...creature, race: 'ドラゴン' } }),
    effects: [may({ type: 'ifTopAll', count: 1, filter: { race: 'ドラゴン' }, then: [{ type: 'deckTopTo', count: 1, to: 'hand' }], else: [{ type: 'deckTopTo', count: 1, to: 'mana' }] })],
  }))),
  'このクリーチャーが出た時、カードを４枚、自分の墓地から好きな順序で山札の下に置いてもよい。そうしたら、名前に《ジャシン》とあるクリーチャーを１体、自分の墓地から出す。このターン、そのクリーチャーは相手プレイヤーを攻撃でき、このターンの終わりに山札の下に置かれる。': enter({ type: 'conditional', condition: count({ who: 'self', zone: 'graveyard' }, '>=', 4), then: [may(
    { type: 'move', target: at('self', 'graveyard', 4), to: 'deckBottom' },
    { type: 'move', target: at('self', 'graveyard', 1, { ...creature, nameIncludes: 'ジャシン' }), to: 'battle', grant: { keywords: { attackPlayersOnEnterTurn: true } }, endOfTurn: 'deckBottom' },
  )] }),
  'このクリーチャーがバトルゾーンに出た時、バトルゾーンにあるパワーが一番小さいクリーチャーを１体、持ち主のマナゾーンに置いてもよい。２体以上あれば、好きなほうを選ぶ。': enter({ type: 'toMana', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, filter: { ...creature, extremeAmongBoth: true, extremePower: 'lowest' } } }),
  'このクリーチャーをバトルゾーンに出した時、「ウェーブストライカー」を持つクリーチャーを１体、自分の墓地から自分の手札に戻してもよい。': enter({ type: 'move', target: { ...at('self', 'graveyard', 1, { ...creature, hasKeyword: 'waveStriker' }), upTo: true }, to: 'hand' }),
  'このクリーチャーはブロックされず、「W・ブレイカー」を得る。': keys({ unblockable: true, breaker: 2 }),
  'スリリング・スリー：ティラノ・ドレイクとブレイブ・スピリット（このクリーチャーをバトルゾーンに出した時、自分の山札の上から３枚を表向きにする。表向きにしたティラノ・ドレイクまたはブレイブ・スピリット１体につき、次の {TH} 能力を１回行ってもよい。その後、表向きにしたカードをすべて、好きな順序で山札の一番下に戻す）': enter({ type: 'thrillingThree', races: ['ティラノ・ドレイク', 'ブレイブ・スピリット'], then: [choose(foe()), { type: 'powerMod', target: chosen, amount: -3000 }] }),
  '{TH} バトルゾーンにある相手のクリーチャーを１体選ぶ。このターンの終わりまで、そのクリーチャーのパワーは-3000される。（パワーが０以下のクリーチャーは破壊される）': {},
  'スリリング・スリー：ドラゴン（このクリーチャーをバトルゾーンに出した時、自分の山札の上から３枚をすべてのプレイヤーに見せる。表向きにしたドラゴン１体につき、次の {TH} 能力を１回行ってもよい。その後、表向きにしたカードをすべて、好きな順序で山札の一番下に戻す）': enter({ type: 'thrillingThree', races: ['ドラゴン'], then: [extraBreakTurn('self')] }),
  '{TH} このターン、このクリーチャーはシールドをさらに１枚ブレイクする。': {},
  'This spell is put into your mana zone tapped.': keys({ manaTapped: true }),
  'このクリーチャーがバトルゾーンに出た時、自分の手札を１枚裏向きにし、新しいシールドとしてシールドゾーンに置いてもよい。そうしたら、自分のシールドを１つ選び、手札に加える。ただし、その「S・トリガー」は使えない。': enter({ type: 'move', target: { ...at('self', 'hand', 1), upTo: true }, to: 'shield' }, { type: 'ifChosen', then: [{ type: 'move', target: at('self', 'shield', 1), to: 'hand' }] }),
  '次のうちいずれかひとつを選ぶ。バトルゾーンに自分の進化クリーチャーがあれば、この効果を両方とも選んでもよい。 自分の山札の上から３枚をマナゾーンに置く。 バトルゾーンにある相手の進化ではないクリーチャーを１体選び、持ち主のマナゾーンに置く。': cast({ type: 'chooseOne', bothIf: count(bf({ cardType: 'evolution' }), '>=', 1), options: [
    { label: '山札の上から3枚をマナゾーンに', effects: [{ type: 'addManaFromDeck', count: 3 }] },
    { label: '相手の進化ではないクリーチャーをマナゾーンに', effects: [{ type: 'toMana', target: foe(1, { ...creature, nonEvolution: true }) }] },
  ] }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から３枚を表向むきにしてもよい。その中から光のカードと闇のカードをすべて自分の手札に加え、残りを墓地に置く。': enter(may(peek(3, 'graveyard', 'hand', 3, { pickAll: true, pickFilter: { anyOf: [{ civilization: 'light' }, { civilization: 'darkness' }] } }))),
  '革命チェンジ ： 火または自然の５以上のドラゴン': { attackSwap: { kind: 'revolution', filter: { ...creature, race: 'ドラゴン', minCost: 5, anyOf: [{ civilization: 'fire' }, { civilization: 'nature' }] } } },
  'このクリーチャーがバトルゾーンに出た時、光または水のコスト３以下の呪文を１枚、コストを支払らわずに自分の手札から唱えてもよい。': enter({ type: 'playFromHandFree', filter: { cardType: 'spell', maxCost: 3, anyOf: [{ civilization: 'light' }, { civilization: 'water' }] } }),
  '相手のクリーチャーは、バトルゾーンに出たターン、自分を攻撃できない。': statics(all('opponent', { cannotAttackPlayers: true }, { ...creature, enteredThisTurn: true })),
  '自分のクリーチャーの持つ、相手プレイヤーを攻撃できない能力をすべて無視する。': statics({ type: 'ignoreAttackLocks', playersOnly: true, strip: ['cannotAttackPlayers'], appliesTo: { owner: 'self', filter: creature } }),
  '相手のマナゾーンにあるカードの枚数よりコストが大きい相手のクリーチャーが出る時、相手はかわりにそれをマナゾーンに置き、その後、自分はこのクリーチャーをマナゾーンに置く。': statics({ type: 'enterInstead', who: 'opponent', filter: { ...creature, costAboveOwnerMana: true }, to: 'mana', thenSelfTo: 'mana' }),
};

// 「マナ武装N：」を付けた行も同じ定義
for (const [prefix, start] of [['マナ武装7：', '自分のマナゾーンに光のカードが'], ['マナ武装7：', '自分のマナゾーンに火のカードが'], ['マナ武装9：', 'このクリーチャーが攻撃する時、']]) {
  for (const [k, v] of Object.entries(REST_PR)) if (k.includes(start) && !k.startsWith('マナ武装')) REST_PR[prefix + k] ??= v;
}
