// DMRP-20〜22 の手動だった文。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される）
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Civilization, Condition, EffectDef, Keywords, Quantity, ReplacementAbility, StaticAbility, TargetSpec, TriggeredAbility, TriggerEvent } from './types';

const creature: CardFilter = { cardType: 'creature' };
const tama: CardFilter = { cardType: 'tamaseed' };
/** クリーチャー1体またはタマシード1枚 */
const ct: CardFilter = { anyOf: [creature, tama] };
const own = (count: number | 'all' = 1, filter: CardFilter = creature): TargetSpec => ({ owner: 'self', zone: 'battle', count, filter });
const foe = (count: number | 'all' = 1, filter: CardFilter = creature): TargetSpec => ({ owner: 'opponent', zone: 'battle', count, filter });
const ownCT = (count: number | 'all' = 1, filter: CardFilter = {}): TargetSpec => ({ owner: 'self', zone: 'battle', count, element: true, filter: { ...ct, ...filter } });
const foeCT = (count: number | 'all' = 1, filter: CardFilter = {}): TargetSpec => ({ owner: 'opponent', zone: 'battle', count, element: true, filter: { ...ct, ...filter } });
const at = (owner: TargetSpec['owner'], zone: TargetSpec['zone'], count: number | 'all', filter?: CardFilter): TargetSpec => ({ owner, zone, count, ...(filter ? { filter } : {}) });
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' };
const event: TargetSpec = { owner: 'any', zone: 'battle', count: 1, ref: 'event' };
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const reps = (...r: ReplacementAbility[]): LineDef => ({ replacements: r });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const attack = (...effects: EffectDef[]): LineDef => on({ when: 'onAttack', effects });
const shinka = (...effects: EffectDef[]): LineDef => on({ when: 'onEvolved', effects });
const when = (events: TriggerEvent[], effects: EffectDef[], rest: Partial<TriggeredAbility> = {}): LineDef => on(...events.map((w): TriggeredAbility => ({ when: w, effects, ...rest })));
const may = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const gain = (target: TargetSpec | 'self', keywords: Keywords, untilNextTurn?: boolean): EffectDef => ({ type: 'grantKeyword', target, keywords, ...(untilNextTurn ? { untilNextTurn } : {}) });
const self = (keywords: Keywords, condition?: Condition): StaticAbility => ({ type: 'grantKeyword', keywords, appliesTo: { owner: 'self', onlySelf: true }, ...(condition ? { condition } : {}) });
const all = (owner: 'self' | 'opponent' | 'any', keywords: Keywords, filter: CardFilter = creature): StaticAbility => ({ type: 'grantKeyword', keywords, appliesTo: { owner, filter } });
const count = (q: Quantity, op: '>=' | '<=', right: number): Condition => ({ type: 'compare', left: q, op, right });
const ownTama: Quantity = { who: 'self', zone: 'battle', withPermanents: true, filter: tama };
const hasTama = count(ownTama, '>=', 1);
const noTama = count(ownTama, '<=', 0);
const fromTama: Condition = { type: 'underHas', filter: tama };
const civCount = (civilization: Civilization): Quantity => ({ who: 'self', zone: 'battle', withPermanents: true, filter: { civilization, ...ct } });
const perCiv = (civilization: Civilization, ...effects: EffectDef[]): EffectDef => ({ type: 'repeat', per: civCount(civilization), unit: 1, effects });
const foeNonSummon: Condition = { type: 'and', conditions: [{ type: 'opponentTurn' }, { type: 'not', condition: { type: 'entry', summoned: true } }] };
const attackNo = (n: number): Condition => ({ type: 'turnTally', what: 'attacks', who: 'self', min: n });
const tapMana = (civilization: Civilization): EffectDef => ({ type: 'tap', target: at('self', 'mana', 2, { civilization, tapped: false }) });
const manaReady = (civilization: Civilization): Condition => count({ who: 'self', zone: 'mana', filter: { civilization, tapped: false } }, '>=', 2);
const bigGrave: CardFilter = { cardType: 'spell', maxCost: 5 };

export const REST_RP20: LineDefs = {
  // ── DMRP-20 ──
  'このクリーチャーの召喚コストを２少なくしてもよい。そうしたら、このターンの終わりに、このクリーチャーを手札に戻す。': { altPlays: [{ name: 'コストを2少なくして召喚（ターンの終わりに手札に戻す）', reduce: 2, then: [{ type: 'atTurnEnd', effects: [{ type: 'selfAction', action: 'toHand' }] }] }] },
  'このクリーチャーの召喚コストを２少なくしてもよい。そうしたら、このターンの終わりに、このクリーチャーを破壊する。': { altPlays: [{ name: 'コストを2少なくして召喚（ターンの終わりに破壊）', reduce: 2, endOfTurn: 'destroy' }] },
  'このクリーチャーが攻撃する時、自分の手札を好きな数捨ててもよい。その後、こうして捨てた手札の枚数に１を足した数、相手は自身のクリーチャーまたは手札を選び、墓地に置く。': attack(
    { type: 'move', target: { ...at('self', 'hand', 99), upTo: true }, to: 'graveyard' },
    { type: 'repeat', per: 'chosen', plus: 1, unit: 1, effects: [{ type: 'move', target: { ...foe(), extraZones: ['hand'], filter: {}, chooser: 'owner' }, to: 'graveyard' }] },
  ),
  'このクリーチャーが出た時、自分のシールドを好きな数、墓地に置いてもよい。その後、こうして墓地に置いたカードの数だけ、闇のクリーチャーを自分の墓地から手札に戻してもよい。': enter(
    { type: 'move', target: { ...at('self', 'shield', 99), upTo: true }, to: 'graveyard' },
    { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'move', target: { ...at('self', 'graveyard', 1, { ...creature, civilization: 'darkness' }), upTo: true }, to: 'hand' }] },
  ),
  'このクリーチャーが攻撃する時、これが、このターン２度目以降の攻撃なら、自分の手札をすべて捨ててもよい。そうしたら、カードを３枚引く。': on({ when: 'onAttack', condition: attackNo(2), effects: [may({ type: 'move', target: at('self', 'hand', 'all'), to: 'graveyard' }, { type: 'draw', count: 3 })] }),
  'このクリーチャーが攻撃する時、これが、このターン３度目以降の攻撃なら、相手のパワー5000以下のクリーチャーをすべて破壊する。': on({ when: 'onAttack', condition: attackNo(3), effects: [{ type: 'destroy', target: foe('all', { ...creature, maxPower: 5000 }) }] }),
  'このクリーチャーが攻撃する時、これが、このターン４度目以降の攻撃なら、このターン中、このクリーチャーの攻撃先は変更されず、その攻撃の終わりに、このクリーチャーをアンタップする。': on({ when: 'onAttack', condition: attackNo(4), effects: [gain('self', { fixedTarget: true }), { type: 'markCreature', target: { owner: 'self', zone: 'battle', count: 'all', filter: { selfOnly: true } }, mark: 'untapAfterAttack' }] }),
  'このクリーチャーが出た時、このターン、自分のクリーチャーはアンタップしているクリーチャーを攻撃できる。': enter({ type: 'turnStatic', static: all('self', { attackUntapped: true }) }),
  '自分がカードを使う時、そのコストを支払うかわりに自分のマナゾーンにある水のカード、火のカード、自然のカードをそれぞれ２枚ずつタップしてもよい。': statics({ type: 'grantAltPlay', alt: { name: '水・火・自然のマナを2枚ずつタップ', cost: 0, civilizations: [], condition: { type: 'and', conditions: [manaReady('water'), manaReady('fire'), manaReady('nature')] }, payFirst: [tapMana('water'), tapMana('fire'), tapMana('nature')] } }),
  'すべてのクリーチャーは、「スピードアタッカー」を得、ブロックできない。': statics(all('any', { speedAttacker: true, cannotBlock: true })),
  'クリーチャーは可能なら攻撃する。': statics(all('any', { mustAttack: true })),
  'クリーチャーは、可能なら攻撃する。': statics(all('any', { mustAttack: true })),
  'EXライフ': { keywords: { exLife: true } },
  '自分の他のクリーチャーが相手クリーチャーとバトルする時、かわりにこのクリーチャーにバトルさせてもよい。': statics({ type: 'battleSubstitute', filter: { ...creature, excludeSelf: true } }),
  '各ターン、はじめて自分の手札を捨てた時、次のうちいずれか１つを選ぶ。▶それがコスト５以下の呪文なら、コストを支払わずに唱える。▶それがコスト５以下のクリーチャーなら、出す。': on({ when: 'onDiscard', who: 'self', oncePerTurn: true, effects: [
    { type: 'playFree', as: 'spell', target: { owner: 'self', zone: 'graveyard', count: 1, ref: 'event', filter: bigGrave } },
    { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, ref: 'event', filter: { ...creature, maxCost: 5 } }, to: 'battle' },
  ] }),
  '自分のターンのはじめに、バトルゾーンにある一番パワーが大きいクリーチャーが自分のクリーチャーなら、カードを１枚引いてもよい。': on({ when: 'onTurnStart', who: 'self', condition: { type: 'ownPowerLargest' }, optional: true, effects: [{ type: 'draw', count: 1 }] }),
  '自分の手札が相手より多くなければ、このクリーチャーは攻撃できない。': statics(self({ cannotAttack: true }, { type: 'compare', left: { who: 'self', zone: 'hand' }, op: '<=', right: { who: 'opponent', zone: 'hand' } })),
  'カードは墓地を離れない。': statics({ type: 'graveLocked', who: 'both' }),
  '墓地から呪文を唱えられない。': statics({ type: 'cannotCastFromGrave', who: 'both' }),
  '自分の山札の上から５枚を見る。その中からクリーチャーを１体相手に見せ、手札に加えてもよい。残りを好きな順序で山札の下に置く。このようにして見せたクリーチャーのパワーが6000以上なら、相手のクリーチャーを１体選び、持ち主のマナゾーンに置く。': cast(
    { type: 'lookAtTop', count: 5, pickCount: 1, pickTo: 'hand', pickFilter: creature, restTo: 'deckBottom' },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: { ...creature, minPower: 6000 } }, then: [{ type: 'toMana', target: foe() }] },
  ),
  '相手のターンの終わりに、相手は自身の手札をすべて捨てる。その後、自分はそれと同じ枚数、カードを引いてもよい。': on({ when: 'onTurnEnd', who: 'opponent', effects: [{ type: 'move', target: at('opponent', 'hand', 'all'), to: 'graveyard' }, may({ type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 1 }] })] }),
  '各ターン、自分がはじめて多色カードを自分のマナゾーンに置いた時、そのカードをアンタップする。': on({ when: 'onManaPut', who: 'self', filter: { multicolor: true }, oncePerTurn: true, effects: [{ type: 'untap', target: { owner: 'self', zone: 'mana', count: 1, ref: 'event' } }] }),
  '各ターン、自分がはじめてコスト８以上のクリーチャーを召喚した時、コスト８以下のクリーチャーを１体、自分のマナゾーンから出してもよい。': when(['onSummon', 'onOtherSummon'], [{ type: 'move', target: { ...at('self', 'mana', 1, { ...creature, maxCost: 8 }), upTo: true }, to: 'battle' }], { who: 'self', filter: { ...creature, minCost: 8 }, condition: { type: 'entry', summoned: true }, oncePerTurn: true, onceKey: 'first8' }),
  '相手のクリーチャーを１体選び、持ち主の手札、マナゾーン、墓地のいずれかに置く。': cast({ type: 'choose', target: foe() }, { type: 'chooseOne', options: (['hand', 'mana', 'graveyard'] as const).map((to) => ({ label: { hand: '手札に戻す', mana: 'マナゾーンに置く', graveyard: '墓地に置く' }[to], effects: [{ type: 'move', target: chosen, to } as EffectDef] })) }),
  '自分の山札の上から１枚目を見て、手札、マナゾーン、墓地のいずれかに置く。': cast({ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'hand', more: [{ pickCount: 1, pickTo: 'mana' }, { pickCount: 1, pickTo: 'graveyard', mustPick: true }], restTo: 'top' }),
  '自分のクリーチャーを１体破壊してもよい。そうしたら、カードを３枚引く。': cast({ type: 'destroy', target: { ...own(), upTo: true } }, { type: 'ifChosen', then: [{ type: 'draw', count: 3 }, { type: 'conditional', condition: { type: 'chosenMatches', filter: { race: 'ディスタス' } }, then: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'chosen' }, to: 'battle' }] }] }),
  // 前の行（バベル・アゲイン）の定義で処理する
  'こうして破壊したクリーチャーがディスタスなら、それを自分の墓地から出す。': {},
  'このクリーチャーは、バトルゾーンに自分のディスペクターがなければ攻撃できない。': statics(self({ cannotAttack: true }, count({ who: 'self', zone: 'battle', filter: { race: 'ディスペクター' } }, '<=', 0))),
  'シンカパワー：このクリーチャーが進化する時、次のうちいずれか１つを選ぶ。▶相手は、自身のマナゾーンにあるカードの枚数よりコストの大きい自身のクリーチャーをすべて、好きな順序で山札の下に置く。▶カードを１枚、自分の墓地から手札に戻す。': shinka({ type: 'chooseOne', options: [
    { label: '相手のマナより大きいコストのクリーチャーを山札の下に置く', effects: [{ type: 'move', target: foe('all', { ...creature, costAboveOwnerMana: true }), to: 'deckBottom' }] },
    { label: '墓地から1枚手札に戻す', effects: [{ type: 'move', target: at('self', 'graveyard', 1), to: 'hand' }] },
  ] }),
  'シンカパワー：このクリーチャーが進化する時、次のうちいずれか１つを選ぶ。▶相手のクリーチャーを１体選び、タップする。次の相手のターンのはじめに、そのクリーチャーはアンタップしない。▶このターン、このクリーチャーの最初の攻撃の終わりに、このクリーチャーをアンタップする。': shinka({ type: 'chooseOne', options: [
    { label: '相手のクリーチャーをタップ（次アンタップしない）', effects: [{ type: 'tap', target: foe() }, gain(chosen, { noUntap: true }, true)] },
    { label: '最初の攻撃の終わりにアンタップ', effects: [{ type: 'markCreature', target: { owner: 'self', zone: 'battle', count: 'all', filter: { selfOnly: true } }, mark: 'untapOnFirstAttack' }] },
  ] }),
  'シンカパワー：このクリーチャーが進化する時、次のうちいずれか１つを選ぶ。▶相手のクリーチャーを２体まで選ぶ。次の自分のターンのはじめまで、それらのクリーチャーは攻撃もブロックもできない。▶相手のクリーチャーを２体まで選ぶ。次の相手のターン中、それらのクリーチャーは可能なら攻撃する。': shinka({ type: 'chooseOne', options: [
    { label: '2体まで攻撃もブロックもできない', effects: [gain({ ...foe(2), upTo: true }, { cannotAttack: true, cannotBlock: true }, true)] },
    { label: '2体まで可能なら攻撃する', effects: [gain({ ...foe(2), upTo: true }, { mustAttack: true }, true)] },
  ] }),
  '自分の手札をすべて、好きな順序で山札の下に置き、その後、それと同じ枚数のカードを引く。': cast({ type: 'move', target: at('self', 'hand', 'all'), to: 'deckBottom' }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 1 }] }),
  'シンカパワー：このクリーチャーが進化する時、次のうちいずれか１つを選ぶ。▶相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーを－6000する。（パワー０以下のクリーチャーは破壊される）▶プレイヤーを１人選ぶ。そのプレイヤーは自身の墓地を山札に加えてシャッフルする。': shinka({ type: 'chooseOne', options: [
    { label: '相手のクリーチャーのパワー-6000', effects: [{ type: 'powerMod', target: foe(), amount: -6000 }] },
    { label: '墓地を山札に加えてシャッフル', effects: [{ type: 'graveyardToDeck', who: 'choose' }] },
  ] }),
  'このクリーチャーが攻撃する時、このクリーチャーから進化できる、名前に《モモキング》とある進化クリーチャーを１体、自分の手札からこのクリーチャーの上に置いてもよい。': attack({ type: 'evolveOntoSelf', count: 1, nameIncludes: 'モモキング' }),
  'シンカパワー：このクリーチャーが進化する時、このターン、このクリーチャーの攻撃の終わりに、このクリーチャーの一番上のカードを墓地に置いてもよい。そうしたら、このクリーチャーをアンタップし、カードを１枚引く。': shinka({ type: 'turnStatic', static: { type: 'turnGrant', appliesTo: { owner: 'self', onlySelf: true }, abilities: [{ when: 'onAttackEnd', effects: [may({ type: 'destroyTopCard' }, { type: 'selfAction', action: 'untap' }, { type: 'draw', count: 1 })] }] } }),

  // ── DMRP-21 ──
  'メテオバーン：このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを１枚墓地に置いてもよい。そうしたら、自分の山札の上から３枚を表向きにする。その中から好きな枚数の多色クリーチャーをコストを支払わずに出し、好きな枚数の多色呪文をコストを支払わずに唱える。その後、残りのカードを好きな順序で山札の下に置く。': on({ when: 'onAttack', condition: count({ who: 'self', zone: 'under' }, '>=', 1), effects: [may({ type: 'discardUnder', count: 1 }, { type: 'revealTopUse', count: 3, filter: { multicolor: true }, restTo: 'deckBottom' })] }),
  'マナドライブ４（火）：このクリーチャーが攻撃する時、自分のマナゾーンのカードが４枚以上で火文明があれば、このクリーチャーの、このターン最初の攻撃の終わりに、これをアンタップする。': on({ when: 'onAttack', condition: { type: 'and', conditions: [count({ who: 'self', zone: 'mana' }, '>=', 4), count({ who: 'self', zone: 'mana', filter: { civilization: 'fire' } }, '>=', 1)] }, effects: [{ type: 'markCreature', target: { owner: 'self', zone: 'battle', count: 'all', filter: { selfOnly: true } }, mark: 'untapOnFirstAttack' }] }),
  '自分のタマシードが出た時、コスト６以下の進化クリーチャーを１体、自分の手札から出してもよい。この能力は、各ターン１度しか使えない。': on({ when: 'onOtherSummon', who: 'self', filter: tama, oncePerTurn: true, effects: [{ type: 'move', target: { ...at('self', 'hand', 1, { ...creature, evolution: true, maxCost: 6 }), upTo: true }, to: 'battle' }] }),
  'このクリーチャーが攻撃する時、自分の手札からコストを支払わずに、コスト４以下のタマシードを１枚使うか、コスト４以下の呪文を１枚唱えてもよい。': attack(may({ type: 'chooseOne', options: [
    { label: 'コスト4以下のタマシードを使う', effects: [{ type: 'move', target: at('self', 'hand', 1, { ...tama, maxCost: 4 }), to: 'battle' }] },
    { label: 'コスト4以下の呪文を唱える', effects: [{ type: 'playFree', as: 'spell', target: at('self', 'hand', 1, { cardType: 'spell', maxCost: 4 }) }] },
  ] })),
  'このタマシードが出た時、自分の水のクリーチャー１体または水のタマシード１枚につき、カードを１枚引いてもよい。その後、自分の手札の枚数以下のコストを持つ相手のクリーチャーをすべて、持ち主の手札に戻す。': enter(may(perCiv('water', { type: 'draw', count: 1 })), { type: 'bounce', target: foe('all', { ...creature, maxCostCount: { who: 'self', zone: 'hand' } }) }),
  '自分のシールドが１つシールドゾーンを離れるたび、相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーを－4000する。': on({ when: 'onShieldLeft', who: 'self', effects: [{ type: 'powerMod', target: foe(), amount: -4000 }] }),
  'このクリーチャーがバトルに勝った時、次の自分のターンのはじめまで、自分は相手のパワー6000以下のクリーチャーに攻撃されない。': on({ when: 'onBattleWin', effects: [{ type: 'turnStatic', untilNextTurn: true, static: all('opponent', { cannotAttackPlayers: true }, { ...creature, maxPower: 6000 }) }] }),
  'レインボーナス：各ターン、自分がはじめてカードを引く時、自分の多色クリーチャーがあれば、１枚のかわりに２枚引いてもよい。そうしたら、自分の手札を１枚捨てる。': statics({ type: 'drawTwoDiscard', firstOfTurn: true, condition: count({ who: 'self', zone: 'battle', filter: { ...creature, multicolor: true } }, '>=', 1) }),
  '自分のタマシードがあれば、このクリーチャーは離れず、自分のターンの終わりにアンタップする。': { statics: [self({ cannotLeave: true }, hasTama)], abilities: [{ when: 'onTurnEnd', who: 'self', condition: hasTama, effects: [{ type: 'selfAction', action: 'untap' }] }] },
  'このクリーチャーが出た時、自分の光のクリーチャー１体または光のタマシード１枚につき、タマシードまたは呪文を１枚、自分の墓地から手札に戻す。': enter(perCiv('light', { type: 'move', target: at('self', 'graveyard', 1, { anyOf: [tama, { cardType: 'spell' }] }), to: 'hand' })),
  'このクリーチャーの攻撃の終わりに、このクリーチャーを手札に戻してもよい。そうしたら、このクリーチャーを自分のアンタップしているタマシード１枚の上に置いてもよい。': on({ when: 'onAttackEnd', effects: [may({ type: 'selfAction', action: 'toHand' }, { type: 'putSelfOnto', filter: { ...tama, untapped: true } })] }),
  'アンタップしている自分のクリーチャーとタマシードを好きな数タップする。こうしてタップしたクリーチャー１体またはタマシード１枚につき、次のうちいずれか１つを選ぶ。▶︎カードを１枚引く。▶︎相手のクリーチャーを１体選ぶ。次の自分のターンのはじめまで、そのクリーチャーは攻撃もブロックもできない。▶︎いずれかの墓地からカードを２枚選び、持ち主の山札の下に好きな順序で置く。': cast(
    { type: 'tap', target: { ...ownCT(99, { untapped: true }), upTo: true } },
    { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'chooseOne', options: [
      { label: 'カードを1枚引く', effects: [{ type: 'draw', count: 1 }] },
      { label: '相手のクリーチャーは攻撃もブロックもできない', effects: [gain(foe(), { cannotAttack: true, cannotBlock: true }, true)] },
      { label: '墓地のカード2枚を山札の下に置く', effects: [{ type: 'move', target: at('any', 'graveyard', 2), to: 'deckBottom' }] },
    ] }] },
  ),
  '自分のターンの終わりに、このターン、クリーチャーが３体以上破壊されていたら、クリーチャーまたはタマシードを合計２枚まで自分の墓地から手札に戻す。': on({ when: 'onTurnEnd', who: 'self', condition: { type: 'destroyedThisTurn', min: 3 }, effects: [{ type: 'move', target: { ...at('self', 'graveyard', 2, ct), upTo: true }, to: 'hand' }] }),
  'このクリーチャーが出た時、タマシードから進化していれば、相手は自身のコストが一番小さい、クリーチャーとタマシードをすべて破壊する。': on({ when: 'onSummon', condition: fromTama, effects: [{ type: 'destroy', target: foeCT('all', { lowestCost: true }) }] }),
  'このクリーチャーが攻撃する時またはこのカードが離れた時、自分の手札を１枚捨て、カードを２枚引く。': when(['onAttack', 'onLeave'], [{ type: 'move', target: at('self', 'hand', 1), to: 'graveyard' }, { type: 'draw', count: 2 }]),
  '相手のマナゾーンにあるカードの枚数よりコストが大きいクリーチャーを相手が出した時、相手はそれを自身の山札の下に置く。': on({ when: 'onOtherSummon', who: 'opponent', filter: { ...creature, costAboveOwnerMana: true }, effects: [{ type: 'toDeckBottom', target: event }] }),
  'このクリーチャーが攻撃する時、相手は自身の手札を２枚選んで捨てる。相手がそうしなければ、自分はカードを２枚引いてもよい。': attack({ type: 'move', target: { ...at('opponent', 'hand', 2), chooser: 'owner' }, to: 'graveyard' }, { type: 'ifChosen', min: 2, then: [], else: [may({ type: 'draw', count: 2 })] }),
  '自分のターンの終わりに、このターン、相手のカードが３枚以上どこからでも墓地に置かれていたら、このクリーチャーを手札から出してもよい。': { handTriggers: [{ when: 'ownTurnEnd', condition: { type: 'gravePutThisTurn', who: 'opponent', min: 3 }, effects: [{ type: 'putSelfFromHand' }] }] },
  'このタマシードが出た時、相手のクリーチャーを１体破壊する。その破壊したクリーチャーよりコストが小さいクリーチャーを１体、自分の墓地から出してもよい。': enter({ type: 'destroy', target: foe() }, { type: 'move', target: { ...at('self', 'graveyard', 1, { ...creature, ltChosenCost: true }), upTo: true }, to: 'battle' }),
  'このクリーチャーが攻撃する時、バトルゾーンにある自分のタマシードを１枚、マナゾーンに置いてもよい。その後、そのタマシードよりコストが小さいタマシードを１枚、自分のマナゾーンから出してもよい。': attack({ type: 'move', target: { ...ownCT(1), filter: tama, upTo: true }, to: 'mana' }, { type: 'move', target: { ...at('self', 'mana', 1, { ...tama, ltChosenCost: true }), upTo: true }, to: 'battle' }),
  '自分のターン中、自然のタマシードを１枚、自分のマナゾーンから使ってもよい。そうしたら、自分の山札の上から１枚目をマナゾーンにタップして置く。': statics({ type: 'summonFromZone', zone: 'mana', anyCard: true, filter: { ...tama, civilization: 'nature' }, oncePerTurn: true, duringTurn: 'self', then: [{ type: 'deckTopTo', count: 1, to: 'mana', tapped: true }] }),
  '自分のクリーチャー１体またはタマシードを１枚破壊する。その後、その破壊したカードよりコストが１大きい、クリーチャー１体またはタマシードを１枚、自分の墓地から出す。こうして出したカードがクリーチャーなら、このターン「スピードアタッカー」を与え、タマシードならカードを１枚引く。': cast(
    { type: 'destroy', target: ownCT(1) },
    { type: 'move', target: at('self', 'graveyard', 1, { ...ct, refCostPlus: 1 }), to: 'battle' },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: creature }, then: [gain(chosen, { speedAttacker: true })], else: [{ type: 'conditional', condition: { type: 'chosenMatches', filter: tama }, then: [{ type: 'draw', count: 1 }] }] },
  ),
  '相手のターン中に、相手が召喚以外の方法でクリーチャーを出した時、そのクリーチャーを持ち主の手札に戻してもよい。': on({ when: 'onOtherSummon', who: 'opponent', filter: creature, condition: foeNonSummon, optional: true, effects: [{ type: 'bounce', target: event }] }),
  '各ターン、はじめて使う自分のクリーチャー以外のカードのコストを１少なくしてもよい。ただし、コストは０以下にはならない。': statics({ type: 'costMod', amount: -1, firstPerTurn: true, appliesTo: { owner: 'self', filter: { not: creature } } }),
  '自分のターン中、はじめて自分がクリーチャー以外のカードを使った時、カードを１枚引いてもよい。': on({ when: 'onPlay', who: 'self', filter: { not: creature }, condition: { type: 'not', condition: { type: 'opponentTurn' } }, oncePerTurn: true, optional: true, effects: [{ type: 'draw', count: 1 }] }),
  '自分の山札の上から３枚を表向きにする。その中から、異なるカードタイプを持つカードを好きな数選び、手札に加える。残りを好きな順序で山札の下に置く。（カードタイプ：クリーチャー、タマシード、呪文、フィールド、クロスギア、オレガ・オーラなど）': cast({ type: 'revealDistinctTypes', count: 3 }),
  'このクリーチャーが破壊される時、かわりに自分の他のクリーチャー１体またはタマシードを１枚破壊してもよい。': reps({ event: 'destroyed', subject: 'self', instead: 'destroyOther', anyCard: true, byFilter: ct, optional: true }),
  '自分のクリーチャー１体またはタマシードを１枚破壊してもよい。そうしたら、相手のクリーチャー１体またはタマシードを１枚破壊する。': cast({ type: 'destroy', target: { ...ownCT(1), upTo: true } }, { type: 'ifChosen', then: [{ type: 'destroy', target: foeCT(1) }] }),
  'このクリーチャーが出た時、自分の火のクリーチャー１体または火のタマシード１枚につき、相手の「ブロッカー」を持つクリーチャーを１体破壊する。': enter(perCiv('fire', { type: 'destroy', target: foe(1, { ...creature, hasKeyword: 'blocker' }) })),
  'このクリーチャーが出た時、自分の自然のクリーチャー１体または自然のタマシード１枚につき、自分の山札の上から１枚目をタップしてマナゾーンに置いてもよい。': enter(may(perCiv('nature', { type: 'deckTopTo', count: 1, to: 'mana', tapped: true }))),
  'コストの合計が４以下になるよう、タマシードを好きな数自分のマナゾーンから選んで出す。': cast({ type: 'move', target: { ...at('self', 'mana', 99, tama), upTo: true, maxTotalCost: 4 }, to: 'battle' }),
  '相手のターン中に、相手が召喚以外の方法でクリーチャーを出した時、相手はかわりにそのクリーチャーを墓地に置く。': statics({ type: 'enterInstead', who: 'opponent', filter: creature, to: 'graveyard', nonSummonOnly: true, duringTurn: 'opponent' }),
  '相手のターン中に、相手が召喚以外の方法でクリーチャーを出す時、相手はかわりにそのクリーチャーを墓地に置く。': statics({ type: 'enterInstead', who: 'opponent', filter: creature, to: 'graveyard', nonSummonOnly: true, duringTurn: 'opponent' }),
  '自分の進化クリーチャーの召喚コストと、自分のタマシードを使うコストをそれぞれ１少なくする。ただし、コストは０以下にはならない。': statics({ type: 'costMod', amount: -1, appliesTo: { owner: 'self', filter: { anyOf: [{ ...creature, evolution: true }, tama] } } }),
  'このクリーチャーがタップした時、タマシードまたは呪文を１枚、自分の墓地から手札に戻してもよい。': on({ when: 'onTap', effects: [{ type: 'move', target: { ...at('self', 'graveyard', 1, { anyOf: [tama, { cardType: 'spell' }] }), upTo: true }, to: 'hand' }] }),
  'このターン、自分がタマシードを使うか呪文を唱えていなければ、このクリーチャーは攻撃できない。': statics(self({ cannotAttack: true }, { type: 'not', condition: { type: 'turnTally', what: 'played', who: 'self', min: 1, filter: { anyOf: [tama, { cardType: 'spell' }] } } })),
  '自分のタマシードを使った時または呪文を唱えた時、このターン、このクリーチャーのパワーを+3000する。': on({ when: 'onPlay', who: 'self', filter: { anyOf: [tama, { cardType: 'spell' }] }, effects: [{ type: 'powerMod', target: 'self', amount: 3000 }] }),
  'このクリーチャーが攻撃する時、自分のクリーチャー１体またはタマシードを１枚破壊してもよい。そうしたら、相手は自身のクリーチャーを１体選んで破壊する。': attack({ type: 'destroy', target: { ...ownCT(1), upTo: true } }, { type: 'ifChosen', then: [{ type: 'destroy', target: { ...foe(), chooser: 'owner' } }] }),
  'このクリーチャーが出た時、自分のクリーチャー１体またはタマシード１枚につき、自分の山札の上から１枚目を墓地に置く。': enter({ type: 'repeat', per: { who: 'self', zone: 'battle', withPermanents: true, filter: ct }, unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'graveyard' }] }),
  'このターン、他の火のクリーチャーが攻撃していなければ、このクリーチャーは攻撃できない。': statics(self({ cannotAttack: true }, { type: 'not', condition: { type: 'turnTally', what: 'attacks', who: 'self', min: 1, filter: { ...creature, civilization: 'fire', excludeSelf: true } } })),
  'このクリーチャーが出た時、相手のコスト３以下のクリーチャー１体または相手のコスト３以下のタマシードを１枚破壊する。': enter({ type: 'destroy', target: foeCT(1, { maxCost: 3 }) }),
  'G（ルビ：ギャラクシー）・ブレイカー（このクリーチャーは、相手のシールドをすべてブレイクし、その攻撃の後、自分のシールドをすべてブレイクする）': { keywords: { gBreaker: true } },
  'クリーチャーが攻撃する時、それがこのターン最初の攻撃なら、自分の山札の下から２枚を表向きにする。その中から、コスト５以下の進化クリーチャーを最大１体とコスト５以下のタマシードを最大１枚出す。その後、残りを墓地に置く。': when(['onAttack', 'onOtherAttack'], [{ type: 'lookAtTop', count: 2, fromBottom: true, pickCount: 1, pickTo: 'battle', pickFilter: { ...creature, evolution: true, maxCost: 5 }, more: [{ pickCount: 1, pickTo: 'battle', pickFilter: { ...tama, maxCost: 5 } }], restTo: 'graveyard' }], { who: 'any', condition: { type: 'firstAttackThisTurn' } }),

  // ── DMRP-22 ──
  'このクリーチャーが出た時、カードを２枚引く。その後、相手はバトルゾーンまたは手札から、自身のカードを合計2枚選び、好きな順序で山札の下に置く': enter({ type: 'draw', count: 2 }, { type: 'move', target: { ...at('opponent', 'battle', 2), extraZones: ['hand'], chooser: 'owner' }, to: 'deckBottom' }),
  '相手のクリーチャーが攻撃する時、自分の、光のタマシードを１枚含むアンタップしているタマシードを合計３枚、タップしてもよい。そうしたら、このカードを自分の手札から出す。': { handTriggers: [{ when: 'opponentAttack', condition: { type: 'and', conditions: [count({ ...ownTama, filter: { ...tama, untapped: true } }, '>=', 3), count({ ...ownTama, filter: { ...tama, civilization: 'light', untapped: true } }, '>=', 1)] }, effects: [may({ type: 'tap', target: { ...ownCT(1), filter: { ...tama, civilization: 'light', untapped: true } } }, { type: 'tap', target: { ...ownCT(2), filter: { ...tama, untapped: true } } }, { type: 'putSelfFromHand' })] }] },
  'このクリーチャーがタップした時、バトルゾーンにある相手の、アンタップしているクリーチャー１体またはアンタップしているタマシードを１枚、持ち主の手札に戻す。その後、その戻したカードよりコストが小さいタマシード を１枚、自分の墓地から出す。': on({ when: 'onTap', effects: [{ type: 'bounce', target: foeCT(1, { untapped: true }) }, { type: 'move', target: at('self', 'graveyard', 1, { ...tama, ltChosenCost: true }), to: 'battle' }] }),
  'このクリーチャーのパワーを、その下にあるカード１枚につき+2000する。': statics({ type: 'powerMod', amount: 2000, perCount: { who: 'self', zone: 'under' }, appliesTo: { owner: 'self', onlySelf: true } }),
  '自分のクリーチャーが相手を攻撃する時、相手のクリーチャーを１体選んでもよい。その２体をバトルさせる。': on(
    { when: 'onAttack', condition: { type: 'attackingPlayer' }, effects: [{ type: 'fight', target: { ...foe(), upTo: true } }] },
    { when: 'onOtherAttackPlayer', who: 'self', effects: [{ type: 'fight', target: { ...foe(), upTo: true }, fighter: 'event' }] },
  ),
  'このカードが離れた時、コスト６以下の進化クリーチャーを１体、自分の手札から出してもよい。': on({ when: 'onLeave', effects: [{ type: 'move', target: { ...at('self', 'hand', 1, { ...creature, evolution: true, maxCost: 6 }), upTo: true }, to: 'battle' }] }),
  'このクリーチャーが出た時、自分の山札を見てもよい。そうしたら、その中から好きな数の《ライオス銃鬼の封》を相手に見せ、手札に加えた後、自分の山札をシャッフルする。': enter(may({ type: 'move', target: { ...at('self', 'deck', 99, { nameEquals: 'ライオス銃鬼の封' }), upTo: true }, to: 'hand' }, { type: 'shuffleDeck' })),
  '相手がバトルゾーンのカードを選ぶ時、かわりに自分が選ぶ。': statics({ type: 'chooseForOpponent' }),
  'このクリーチャーが出た時、タマシードから進化していれば、相手のシールドを１つ選んで持ち主の墓地に置く。': on({ when: 'onSummon', condition: fromTama, effects: [{ type: 'move', target: at('opponent', 'shield', 1), to: 'graveyard' }] }),
  '自分のターン中、カードがどこからでも相手の墓地に置かれた時、カードを１枚引いてもよい。': on({ when: 'onGravePut', who: 'opponent', duringTurn: 'self', optional: true, effects: [{ type: 'draw', count: 1 }] }),
  'このクリーチャーが攻撃する時、相手の、コスト５以下のクリーチャー１体またはコスト５以下のタマシードを１枚破壊する。': attack({ type: 'destroy', target: foeCT(1, { maxCost: 5 }) }),
  '相手のクリーチャーが出た時、そのクリーチャーのコスト以下の、クリーチャー１体またはタマシードを１枚、自分のマナゾーンから出してもよい。': on({ when: 'onOtherSummon', who: 'opponent', filter: creature, effects: [{ type: 'move', target: { ...at('self', 'mana', 1, { ...ct, subjectRel: { stat: 'cost', cmp: 'le' } }), upTo: true }, to: 'battle' }] }),
  '次の中から２回選ぶ。（同じものを選んでもよい）▶自分の山札の上から１枚目をタップしてマナゾーンに置く。▶自分と相手のクリーチャーを１体ずつ選び、その２体をバトルさせる。▶クリーチャーではないカードを１枚破壊する。': cast({ type: 'chooseOne', times: 2, options: [
    { label: '山札の上から1枚をタップしてマナに置く', effects: [{ type: 'deckTopTo', count: 1, to: 'mana', tapped: true }] },
    { label: 'クリーチャーをバトルさせる', effects: [{ type: 'choose', target: own() }, { type: 'fight', target: foe(), fighter: 'chosen' }] },
    { label: 'クリーチャーではないカードを1枚破壊', effects: [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 1, element: true, filter: { not: creature } } }] },
  ] }),
  'このクリーチャーが出た時、自分の山札の上から５枚を見る。その中から多色クリーチャーを１体選んで相手に見せ、山札の上に置いてもよい。残りを好きな順序で山札の下に置く。': enter({ type: 'lookAtTop', count: 5, pickCount: 1, pickTo: 'deckTop', pickFilter: { ...creature, multicolor: true }, restTo: 'deckBottom' }),
  'タマシードが自分の手札から出た時、そのタマシードよりコストが小さいタマシードを１枚、自分の墓地から出してもよい。': on({ when: 'onOtherSummon', who: 'self', filter: tama, condition: { type: 'entry', from: ['hand'] }, effects: [{ type: 'move', target: { ...at('self', 'graveyard', 1, { ...tama, subjectRel: { stat: 'cost', cmp: 'lt' } }), upTo: true }, to: 'battle' }] }),
  'このタマシードが出た時、次の自分のターンのはじめまで、相手はターン中２度しかクリーチャーで攻撃できない。': enter({ type: 'turnStatic', untilNextTurn: true, static: { type: 'playLimit', who: 'opponent', what: 'attack', max: 2 } }),
  '自分のターンのはじめに、このタマシードが自分の墓地にあり、バトルゾーンに自分のタマシードがあって《チェンジの海幻》がなければ、このタマシードを出してもよい。': on({ when: 'onTurnStart', who: 'self', fromGrave: true, optional: true, condition: { type: 'and', conditions: [hasTama, count({ ...ownTama, filter: { nameEquals: 'チェンジの海幻' } }, '<=', 0)] }, effects: [{ type: 'move', target: at('self', 'graveyard', 'all', { selfOnly: true }), to: 'battle' }] }),
  'このタマシードが出た時、相手の手札を１枚見ないで選び、捨てさせる。その後、捨てたカードのコスト以下の相手のクリーチャーを１体破壊する。': enter({ type: 'discardRandom', count: 1, remember: true }, { type: 'destroy', target: { ...foe(), maxCostOfChosen: true } }),
  'シンカパワー：このクリーチャーが進化する時、このターン、この進化したクリーチャーの各ブレイクの前に、カードを１枚引く。': shinka({ type: 'turnStatic', static: { type: 'turnGrant', appliesTo: { owner: 'self', onlySelf: true }, abilities: [{ when: 'onBeforeBreak', effects: [{ type: 'draw', count: 1 }] }] } }),
  '自分の進化クリーチャーが破壊された時、バトルゾーンに自分の《U・S・A・AIDORU》がなければ、このクリーチャーを自分の手札から出してもよい。': { handTriggers: [{ when: 'ownDestroyed', filter: { ...creature, evolution: true }, condition: count({ who: 'self', zone: 'battle', filter: { nameEquals: 'U・S・A・AIDORU' } }, '<=', 0), effects: [{ type: 'putSelfFromHand' }] }] },
  'シンカパワー：このタマシードが進化する時、次の自分のターンのはじめまで、この進化したクリーチャーが各ターンはじめてバトルに勝った時、アンタップする。': shinka({ type: 'turnStatic', untilNextTurn: true, static: { type: 'turnGrant', appliesTo: { owner: 'self', onlySelf: true }, abilities: [{ when: 'onBattleWin', oncePerTurn: true, effects: [{ type: 'selfAction', action: 'untap' }] }] } }),
  'このクリーチャーが出た時または攻撃する時、自分のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーを２倍にし、「パワード・ブレイカー」を与える。（「パワード・ブレイカー」を持つクリーチャーは、そのパワー6000ごとにシールドをさらに１つブレイクする）': when(['onSummon', 'onAttack'], [{ type: 'choose', target: own() }, { type: 'powerMod', target: chosen, amount: 0, double: true }, gain(chosen, { poweredBreaker: true })]),
  'このタマシードが出た時、自分と相手のクリーチャーを１体ずつ選ぶ。各プレイヤーは、残りの自身のクリーチャーをすべてマナゾーンに置く。': enter(
    { type: 'choose', target: own() }, { type: 'move', target: { ...own('all'), exceptChosen: true }, to: 'mana' },
    { type: 'choose', target: foe() }, { type: 'move', target: { ...foe('all'), exceptChosen: true }, to: 'mana' },
  ),
  '相手のターン中、相手がクリーチャーを出す時、そのターン、相手の他のクリーチャーが２体以上出ていれば、相手はかわりにそのクリーチャーをマナゾーンに置く。': statics({ type: 'enterInstead', who: 'opponent', filter: creature, to: 'mana', duringTurn: 'opponent', condition: { type: 'enteredThisTurn', who: 'opponent', min: 2 } }),
  'このタマシードが出た時、コスト３以下のクリーチャー１体またはコスト３以下のタマシードを１枚、自分のマナゾーンから出してもよい。': enter({ type: 'move', target: { ...at('self', 'mana', 1, { ...ct, maxCost: 3 }), upTo: true }, to: 'battle' }),
  'シンカパワー：このタマシードが進化する時、コスト３以下のクリーチャー１体またはコスト３以下のタマシードを１枚、自分のマナゾーンから出してもよい。': shinka({ type: 'move', target: { ...at('self', 'mana', 1, { ...ct, maxCost: 3 }), upTo: true }, to: 'battle' }),
  'このタマシードが出た時、自分の山札を見て、その中から、自分のタマシードの枚数以下のコストの、光または水の進化クリーチャーを１体、出してもよい。そうしたら、山札をシャッフルする。': enter({ type: 'move', target: { ...at('self', 'deck', 1, { ...creature, evolution: true, anyOf: [{ civilization: 'light' }, { civilization: 'water' }], maxCostCount: ownTama }), upTo: true }, to: 'battle' }, { type: 'shuffleDeck' }),
  '自分の進化クリーチャーが攻撃する時、カードを１枚引き、自分の山札の上から１枚目をシールド化してもよい。この能力は、各ターン１度しか使えない。': when(['onAttack', 'onOtherAttack'], [may({ type: 'draw', count: 1 }, { type: 'addShieldFromDeck', count: 1 })], { who: 'self', filter: { ...creature, evolution: true }, oncePerTurn: true, onceKey: 'sutaman' }),
  '相手は自身の手札を見せ、その中の多色カードをすべて捨てる。': cast({ type: 'lookAtHand' }, { type: 'move', target: at('opponent', 'hand', 'all', { multicolor: true }), to: 'graveyard' }),
  'シンカパワー：このタマシードが進化する時、このターン、この進化したクリーチャーがはじめて攻撃する時、その攻撃の後アンタップする。': shinka({ type: 'markCreature', target: { owner: 'self', zone: 'battle', count: 'all', filter: { selfOnly: true } }, mark: 'untapOnFirstAttack' }),
  '相手のクリーチャー１体またはタマシードを１枚選び、持ち主のマナゾーンに置く。その後、自分のタマシードがあれば、自分の山札の上から１枚目をマナゾーンに置く。': cast({ type: 'move', target: foeCT(1), to: 'mana' }, { type: 'conditional', condition: hasTama, then: [{ type: 'deckTopTo', count: 1, to: 'mana' }] }),
  'このクリーチャーが出た時、タマシードから進化していれば、自分の山札の上から１枚目をシールド化する。': on({ when: 'onSummon', condition: fromTama, effects: [{ type: 'addShieldFromDeck', count: 1 }] }),
  'シンカパワー：このタマシードが進化する時、このターン、この進化したクリーチャーはすべてのバトルに勝つ。': shinka(gain('self', { winsAllBattles: true })),
  'シンカパワー：このタマシードが進化する時、次の自分のターンのはじめまで、この進化したクリーチャーは「ブロッカー」を得、このターンの終わりにアンタップする。': shinka(gain('self', { blocker: true }, true), { type: 'atTurnEnd', effects: [{ type: 'selfAction', action: 'untap' }] }),
  'このクリーチャーが出た時、タマシードから進化していれば、カードを２枚引き、その後、自分の手札を１枚捨てる。': on({ when: 'onSummon', condition: fromTama, effects: [{ type: 'draw', count: 2 }, { type: 'move', target: at('self', 'hand', 1), to: 'graveyard' }] }),
  'シンカパワー：このタマシードが進化する時、このターン、この進化したクリーチャーはブロックされない。': shinka(gain('self', { unblockable: true })),
  'コストを支払うかわりに、自分の水のタマシードを２枚タップして、この呪文を唱えてもよい。': { altPlays: [{ name: '水のタマシードを2枚タップ', cost: 0, civilizations: [], condition: count({ ...ownTama, filter: { ...tama, civilization: 'water', untapped: true } }, '>=', 2), payFirst: [{ type: 'tap', target: { ...ownCT(2), filter: { ...tama, civilization: 'water', untapped: true } } }] }] },
  'このクリーチャーが出た時、タマシードから進化していれば、相手は自身の手札を２枚選んで捨てる。': on({ when: 'onSummon', condition: fromTama, effects: [{ type: 'move', target: { ...at('opponent', 'hand', 2), chooser: 'owner' }, to: 'graveyard' }] }),
  'このクリーチャーが攻撃する時またはブロックした時、自分のタマシードがなければ、その攻撃の終わりにこのクリーチャーを破壊する。': when(['onAttack', 'onBlock'], [{ type: 'afterAttack', effects: [{ type: 'selfAction', action: 'destroy' }] }], { condition: noTama }),
  'シンカパワー：このタマシードが進化する時、このターン、この進化したクリーチャーに「スレイヤー」を与える。（「スレイヤー」を持つクリーチャーがバトルする時、バトルの後、相手クリーチャーを破壊する）': shinka(gain('self', { slayer: true })),
  'このクリーチャーが出た時、タマシードから進化していれば、相手の「ブロッカー」を持つクリーチャーを１体破壊する。': on({ when: 'onSummon', condition: fromTama, effects: [{ type: 'destroy', target: foe(1, { ...creature, hasKeyword: 'blocker' }) }] }),
  'このクリーチャーは、自分のタマシードがなければ攻撃できない。': statics(self({ cannotAttack: true }, noTama)),
  'このタマシードが出た時、コスト３以下のクリーチャー１体、またはコスト３以下のタマシードを１枚、破壊する。': enter({ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 1, element: true, filter: { ...ct, maxCost: 3 } } }),
  'シンカパワー：このタマシードが進化する時、このターン、この進化したクリーチャーに「マッハファイター」を与える。': shinka(gain('self', { machFighter: true })),
  '*カードを３枚引く。その後自分の手札を２枚捨てる。': cast({ type: 'draw', count: 3 }, { type: 'move', target: at('self', 'hand', 2), to: 'graveyard' }),
  '各ターン、自分が１枚目の呪文を唱えた時、GR召喚する。（GR召喚：自分の超GRの上から１枚目を、コストを支払ったものとして召喚する）': on({ when: 'onSpellCast', who: 'self', oncePerTurn: true, effects: [{ type: 'grSummon', count: 1 }] }),
  'ファイナル革命：このクリーチャーが「革命チェンジ」によって出た時、そのターン中に他の「ファイナル革命」をまだ使っていなければ、自分の山札の上から４枚を表向きにする。その中から進化ではない多色クリーチャーを、コストの合計が６以下になるように好きな数選んで出す。残りを好きな順序で山札の下に置く。': on({ when: 'onSummon', condition: { type: 'and', conditions: [{ type: 'enteredByRevolution' }, { type: 'not', condition: { type: 'usedThisTurn', key: 'finalRevolution' } }] }, effects: [{ type: 'markUsed', key: 'finalRevolution' }, { type: 'revealPick', count: 4, filter: { ...creature, nonEvolution: true, multicolor: true }, budget: 6, to: 'battle', restTo: 'deckBottom' }] }),
  'このクリーチャーが攻撃する時、次のうちいずれか１つを選ぶ。▶相手の、コスト４以下のクリーチャー１体またはコスト４以下のタマシードを１枚選ぶ。相手はそれをシールド化する。▶自分の山札の上から１枚目をシールド化してもよい。': attack({ type: 'chooseOne', options: [
    { label: '相手のコスト4以下をシールド化', effects: [{ type: 'move', target: foeCT(1, { maxCost: 4 }), to: 'shield' }] },
    { label: '山札の上から1枚をシールド化', effects: [may({ type: 'addShieldFromDeck', count: 1 })] },
  ] }),
};
