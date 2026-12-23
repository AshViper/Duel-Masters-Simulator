// DMX・DMR（2011〜2017年の商品）で手動が残っていた公式カードの文。
// REST_X は1枚ずつの文（BUILT_IN_LINE_DEFS に混ぜる）、X_LINES・X_SENTENCES は同じ言い回しをまとめて読む規則（officialPatterns に混ぜる）
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Civilization, Condition, Keywords, EffectDef, MoveDest, Quantity, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const count = (left: Omit<Quantity, 'who'>, op: '>=' | '<=' | '==', right: number): Condition => ({ type: 'compare', left: { who: 'self', ...left } as Quantity, op, right });
const creature: CardFilter = { cardType: 'creature' };
const dragon: CardFilter = { race: 'ドラゴン' };
const weapon: CardFilter = { typeLabelIncludes: 'ウエポン' };
const dragheart: CardFilter = { typeLabelIncludes: 'ドラグハート' };
const self = { owner: 'self' as const, onlySelf: true };
const foe = (n: number | 'all', filter?: CardFilter): TargetSpec => ({ owner: 'opponent', zone: 'battle', count: n, ...(filter ? { filter } : {}) });
const mine = (zone: TargetSpec['zone'], n: number | 'all', filter?: CardFilter, more: Partial<TargetSpec> = {}): TargetSpec => ({ owner: 'self', zone, count: n, ...(filter ? { filter } : {}), ...more });
const mv = (target: TargetSpec, to: MoveDest): EffectDef => ({ type: 'move', target, to });
/** 直前に選んだ（動かした）カード */
const that = (zone: TargetSpec['zone'], more: Partial<TargetSpec> = {}): TargetSpec => ({ owner: 'any', zone, count: 'all', ref: 'chosen', ...more });
const may = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const when = (condition: Condition, then: EffectDef[], other?: EffectDef[]): EffectDef => ({ type: 'conditional', condition, then, ...(other ? { else: other } : {}) });
const one = (...options: [string, EffectDef[]][]): EffectDef => ({ type: 'chooseOne', options: options.map(([label, effects]) => ({ label, effects })) });
const summoned: Condition = { type: 'entry', self: true, summoned: true };
const psychic: CardFilter = { ...creature, typeLabelIncludes: 'サイキック' };
const both = (a: Civilization, b: Civilization): CardFilter => ({ civilizationsAll: [a, b] });
const multi: CardFilter = { multicolor: true };
const field: CardFilter = { typeLabelIncludes: 'フィールド' };
const d2: CardFilter = { typeLabelIncludes: 'D2フィールド' };
const haveD2 = count({ zone: 'battle', withPermanents: true, filter: d2 }, '>=', 1);
const haveCiv = (civilization: Civilization): Condition => count({ zone: 'battle', filter: { ...creature, civilization } }, '>=', 1);
const SELF = { owner: 'self', onlySelf: true } as const;
const EVENT: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'event' };
/** 「バトルゾーンに自分の〜のクリーチャーがあれば」能力と種族を得る */
const withCiv = (civilization: Civilization, race: string, keywords: Keywords): LineDef =>
  statics({ type: 'addRace', onlySelf: true, ifOwn: { civilization }, race }, { type: 'grantKeyword', keywords, appliesTo: SELF, condition: haveCiv(civilization) });
/** 最初のドローの時、マナを n 枚タップしてこのクリーチャーをアンタップしてもよい */
const wakeByMana = (n: number): LineDef =>
  on({
    when: 'onDraw',
    who: 'self',
    firstDrawOwnTurn: true,
    condition: count({ zone: 'mana', filter: { untapped: true } }, '>=', n),
    optional: true,
    effects: [{ type: 'tap', target: mine('mana', n, { untapped: true }) }, { type: 'selfAction', action: 'untap' }],
  });
const dSwitch = (...effects: EffectDef[]): TriggeredAbility => ({ when: 'onTurnStart', who: 'self', optional: true, dSwitch: true, effects: [{ type: 'dSwitchFlip' }, ...effects] });
const own = (n: number | 'all', filter: CardFilter = creature): TargetSpec => mine('battle', n, filter);
const selfInGrave: TargetSpec = { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } };
const topToShield: EffectDef = { type: 'deckTopTo', count: 1, to: 'shield' };
const solve: EffectDef = { type: 'flipSelf', to: 'back', untap: true };
const fromHyper = (filter: CardFilter): EffectDef => ({ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter }, to: 'battle' });
/** 「そのターンN度目の（filter の）クリーチャーの攻撃」 */
const nthAttack = (nth: number, filter: CardFilter): Condition => ({
  type: 'and',
  conditions: [
    { type: 'turnTally', what: 'attacks', who: 'self', min: nth, filter },
    { type: 'not', condition: { type: 'turnTally', what: 'attacks', who: 'self', min: nth + 1, filter } },
  ],
});
const untapFirstTap = on({ when: 'onTap', condition: { type: 'selfFirstTap' }, effects: [{ type: 'selfAction', action: 'untap' }] });
const lastShieldTapAll: EffectDef[] = [{ type: 'tap', target: foe('all', creature) }, { type: 'skipNextUntap', target: foe('all', creature) }];

const victory: CardFilter = { ...creature, anyOf: [{ victoryIcon: true }, { minCost: 10 }] };
const foeFreeze: EffectDef[] = [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotAttack: true, cannotBlock: true }, appliesTo: { owner: 'opponent', filter: creature } } }];
/** 山札の上を表向きにし（上に残る）、filter に合えば行う */
const topIs = (filter: CardFilter, ...then: EffectDef[]): EffectDef[] => [{ type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickFilter: filter, pickTo: 'none', restTo: 'top' }, { type: 'ifChosen', then }];

const untilNext: Keywords = { cannotAttack: true, cannotBlock: true };
const shieldsAtMost = (n: number): Condition => count({ zone: 'shield' }, '<=', n);
/** Dスイッチ（自分のターンの終わりに） */
const dSwitchEnd = (...effects: EffectDef[]): TriggeredAbility => ({ ...dSwitch(...effects), when: 'onTurnEnd' });
/** 山札の上を表向きにして手札に加える（または出す） */
const others: CardFilter = { ...creature, excludeSelf: true };
const threeUnder: Condition = { type: 'underCount', min: 3 };
/** 出た時または攻撃する時 */
const enterOrAttack = (ab: Omit<TriggeredAbility, 'when'>): LineDef => on({ when: 'onSummon', ...ab }, { when: 'onAttack', ...ab });
const revealTop = (pickFilter: CardFilter | undefined, pickTo: 'none' | 'battle' | 'hand' | 'mana', restTo: 'top' | 'hand', n = 1): EffectDef => ({ type: 'lookAtTop', count: n, pickCount: 1, mustPick: true, ...(n === 1 ? { pickAll: true } : {}), ...(pickFilter ? { pickFilter } : {}), pickTo, restTo });

const foeShieldsAtMost = (n: number): Condition => ({ type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '<=', right: n });
/** バトルゾーンにある、両プレイヤーのクリーチャーの数 */
const inBattle = (op: '>=' | '<=', n: number): Condition => ({ type: 'compare', left: { who: 'any', zone: 'battle', filter: creature }, op, right: n });
const fireGrave = { who: 'self', zone: 'graveyard', filter: { civilization: 'fire' } } as const;
const fireDragonGrave: Quantity = { who: 'self', zone: 'graveyard', filter: { ...dragon, civilization: 'fire' } };
const foeCardDown = (zone: 'battle' | 'mana' | 'shield'): EffectDef => mv({ owner: 'opponent', zone, count: 1, ...(zone === 'battle' ? { allCards: true } : {}) }, 'deckBottom');
const forGood = (keywords: Keywords): EffectDef => ({ type: 'grantKeyword', target: 'self', keywords, untilLeave: true });
/** ゲームの外のできごと（天気・時間・実物のカード）：起きたかどうかを、使うプレイヤーが答える */
const claim = (when: TriggeredAbility['when'], text: string, ...effects: EffectDef[]): TriggeredAbility => ({ when, ...(when.startsWith('onTurn') ? { who: 'self' as const } : {}), effects: [one([text, [{ type: 'announce', text }, ...effects]], ['いいえ', []])] });
/** 進化元を置かずに出す進化クリーチャー */
const noBase: LineDef = { evolveSpec: { zones: ['hand'], count: 1, optional: true, filter: { selfOnly: true } } };
const fromHandSummoned: Condition = { type: 'entry', summoned: true, from: ['hand'] };
const natureFromMana = (maxCost?: number): EffectDef => mv(mine('mana', 1, { ...creature, civilization: 'nature', ...(maxCost ? { maxCost } : {}) }, { upTo: true }), 'battle');

const uncrossed: Condition = { type: 'not', condition: { type: 'gearAttached' } };
const samuraiNames: CardFilter = { ...creature, anyOf: ['武者', '大和', '紫電'].map((nameIncludes) => ({ nameIncludes })) };
const linked = (min: number): Condition => ({ type: 'godLinkCount', min, self: true });

export const REST_X: LineDefs = {
  // ── DMX-21 ──
  '相手は、このクリーチャーを選ぶ時、自身のマナゾーンにあるカードをすべて墓地に置く。': on({ when: 'onTargeted', effects: [mv({ owner: 'opponent', zone: 'mana', count: 'all' }, 'graveyard')] }),
  '誰も、光以外のクリーチャーを召喚したり、光以外の呪文を唱えることはできない。': statics({ type: 'cannotSummon', who: 'both', filter: { not: { civilization: 'light' } } }, { type: 'cannotCast', who: 'both', filter: { not: { civilization: 'light' } } }),
  'メテオバーン -このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを１枚選び墓地に置いてもよい。そのカードがこのクリーチャーの下にある最後の１枚でフェニックスならば、自分はゲームに勝利する。': on({ when: 'onAttack', optional: true, effects: [{ type: 'discardUnder', count: 1 }, { type: 'winIfLastUnder', race: 'フェニックス' }] }),
  'シールド・フォース（このクリーチャーがバトルゾーンに出る時、自分のシールドをひとつ選んでもよい。そのシールドがシールドゾーンにある間、このクリーチャーに次の i 能力を与える）l このクリーチャーに「ブロッカー」を与える。l このクリーチャーがバトルゾーンを離れる時、離れるかわりにとどまる。': {
    abilities: [{ when: 'onSummon', effects: [{ type: 'shieldForce' }] }],
    statics: [{ type: 'grantKeyword', keywords: { blocker: true }, appliesTo: SELF, condition: { type: 'shieldForce' } }],
    replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'stay', condition: { type: 'shieldForce' } }],
  },
  'このクロスギア がクロスされていない時、自分のドラゴンとサムライ・クリーチャーの召喚コストを１少なくしてもよい。ただし、コストは０以下にならない。': statics({ type: 'costMod', amount: -1, appliesTo: { owner: 'self', filter: { ...creature, races: ['ドラゴン', 'サムライ'] } }, condition: uncrossed }),
  'このカードがクロスされていない時、自分のドラゴンの召喚コストを１少なくしてもよい。ただしコストは０以下にならない。': statics({ type: 'costMod', amount: -1, appliesTo: { owner: 'self', filter: dragon }, condition: uncrossed }),
  'これをクロスしたクリーチャーは、パワーを+2000され、シールドをさらにひとつブレイクする。': statics({ type: 'powerMod', amount: 2000, appliesTo: { owner: 'self', equipped: true } }, { type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', equipped: true } }),
  'このカードをコストを支払わずに、名前に《武者》《大和》あるいは《紫電》とある自分のクリーチャーにクロスしてもよい。': statics({ type: 'freeCross', filter: samuraiNames }),
  '自分のシールドが２つ以下なら、このクリーチャーのパワーを+4000し、このクリーチャーはブロックされない。': statics({ type: 'powerMod', amount: 4000, appliesTo: SELF, condition: shieldsAtMost(2) }, { type: 'grantKeyword', keywords: { unblockable: true }, appliesTo: SELF, condition: shieldsAtMost(2) }),
  '好きな種族の進化クリーチャーを、このクリーチャーの上に置いてもよい。': { keywords: { anyRaceEvolutionBase: true } },
  '自分のターンの終わりに、このターンにバトルゾーンに出した自分の、進化ではないアーマード・ドラゴンをすべて手札に戻す。': on({ when: 'onTurnEnd', who: 'self', effects: [mv(own('all', { ...creature, race: 'アーマード・ドラゴン', nonEvolution: true, enteredThisTurn: true }), 'hand')] }),
  'このターン、自分の墓地にある火のカード１枚につき、自分のクリーチャー１体のパワーを+1000する。相手のクリーチャーを１体選ぶ。その２体にバトルさせる。': cast({ type: 'choose', target: own(1) }, { type: 'ifChosen', then: [{ type: 'repeat', per: fireGrave, unit: 1, effects: [{ type: 'powerMod', target: that('battle'), amount: 1000 }] }, { type: 'fight', fighter: 'chosen', target: foe(1, creature) }] }),
  '相手のパワー9000以下のクリーチャーを１体破壊する。バトルゾーンに自分の、名前に《武者》《大和》あるいは《紫電》とあるクリーチャーがあれば、相手のクリーチャーを、パワー9000以下を１体のかわりに、パワーの合計が12000以下になるように好きな数選び、破壊する。': cast(when(count({ zone: 'battle', filter: samuraiNames }, '>=', 1), [{ type: 'destroy', target: { ...foe(99, creature), upTo: true, maxTotalPower: 12000 } }], [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 9000 }) }])),
  'このクリーチャーが、リンクしている時「T・ブレイカー」を与える。': statics({ type: 'grantKeyword', keywords: { breaker: 3 }, appliesTo: SELF, condition: { type: 'godLinked' } }),
  'このクリーチャーは、《龍神ヘヴィ》と《龍神メタル》の２体とリンクした時、相手のゴッド以外のクリーチャーをすべて破壊する。': on({ when: 'onGodLinked', condition: linked(3), effects: [{ type: 'destroy', target: foe('all', { ...creature, not: { race: 'ゴッド' } }) }] }),
  'このクリーチャーは、《龍神ヘヴィ》と《龍神メタル》の２体とリンクしている時「ワールド・ブレイカー」を得、相手がクリーチャーを選ぶ時、このクリーチャーを選べない。（ただし、このクリーチャーを攻撃またはブロックしてもよい）': statics({ type: 'grantKeyword', keywords: { breaker: 99, untargetable: true }, appliesTo: SELF, condition: linked(3) }),
  'このクリーチャーは、このカードにリンクしているカード１枚につき、シールドをさらにひとつ追加でブレイクする。': statics({ type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: SELF, condition: { type: 'and', conditions: [linked(2), { type: 'not', condition: linked(3) }] } }, { type: 'grantKeyword', keywords: { extraBreak: 2 }, appliesTo: SELF, condition: linked(3) }),
  '名前に《龍神ヘヴィ》《龍神メタル》または《破壊神デス》を持つクリーチャーを２体まで、自分の手札からバトルゾーンに出す。': cast(mv(mine('hand', 2, { ...creature, anyOf: ['龍神ヘヴィ', '龍神メタル', '破壊神デス'].map((nameIncludes) => ({ nameIncludes })) }, { upTo: true }), 'battle')),
  'バトルゾーンに出る時、このクリーチャーはタップして置かれる。': { keywords: { entersTapped: true } },
  '相手のクリーチャーは、もし攻撃するのであれば、可能ならこのクリーチャーを攻撃する。': { keywords: { attackLure: true } },
  '光以外のクリーチャーは、バトルゾーンにタップして置く。': statics({ type: 'opponentEntersTapped', both: true, filter: { not: { civilization: 'light' } } }),
  '自分が《ホーリー・スパーク》を唱えた時、名前に《聖霊王》とある進化クリーチャーを１体、コストを支払わずに自分の手札から召喚してもよい。': on({ when: 'onSpellCast', who: 'self', filter: { nameEquals: 'ホーリー・スパーク' }, effects: [{ type: 'playFromHandFree', filter: { ...creature, evolution: true, nameIncludes: '聖霊王' } }] }),
  'バトルゾーンにある進化でも光でもないクリーチャーをすべて、新しいシールドとして持ち主のシールドゾーンに裏向きにして置く。その後、このようにしてシールドゾーンに置いたクリーチャー１体につき、自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに置く。': cast(mv({ owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, nonEvolution: true, not: { civilization: 'light' } } }, 'shield'), { type: 'repeat', per: 'chosen', unit: 1, effects: [topToShield] }),
  'このクリーチャーがバトルゾーンに出た時、闇以外のクリーチャーをすべて破壊する。その後、各プレイヤーは、自身の手札を見せ、闇以外のカードをすべて捨てる。': enter({ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, not: { civilization: 'darkness' } } } }, mv({ owner: 'any', zone: 'hand', count: 'all', filter: { not: { civilization: 'darkness' } } }, 'graveyard')),
  '自分の山札の上から６枚を墓地に置く。その後、闇のクリーチャー１体と闇の進化クリーチャー１体を墓地から手札に戻してもよい。': cast({ type: 'deckTopTo', count: 6, to: 'graveyard' }, may(mv(mine('graveyard', 1, { ...creature, civilization: 'darkness' }), 'hand'), mv(mine('graveyard', 1, { ...creature, civilization: 'darkness', evolution: true }), 'hand'))),
  '自分のマナゾーン、山札、墓地、そしてバトルゾーンにあるカードは、種族にフェニックスを追加する。': statics({ type: 'addRace', race: 'フェニックス', allZones: true, notHidden: true }),
  'メテオバーン-このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを好きな数選び墓地に置いてもよい。このようにして墓地に置いたカード１枚につき、自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに置く。': on({ when: 'onAttack', effects: [{ type: 'discardUnder', count: 99, upTo: true }, { type: 'repeat', per: 'chosen', unit: 1, effects: [topToShield] }] }),
  '自分のターンの終わりに、自分の手札を１枚、新しいシールドとしてシールドゾーンに裏向きにして置いてもよい。そうしたら、自分のシールドをひとつ選び、手札に加える。ただし、その「S・トリガー」は使えない。': on({ when: 'onTurnEnd', who: 'self', effects: [mv(mine('hand', 1, undefined, { upTo: true }), 'shield'), { type: 'ifChosen', then: [mv(mine('shield', 1), 'hand')] }] }),
  // ── DMR-18 ──
  '誰も、手札からしかクリーチャーをバトルゾーンに出せない。': statics({ type: 'entryOnlyFrom', who: 'both', filter: creature, zones: ['hand'] }),
  '自分のクリーチャーがバトルゾーンを離れる時、かわりに光のコスト９の手札を１枚捨ててもよい。': { replacements: [{ event: 'leaveBattle', subject: 'anyOwn', filter: creature, instead: 'payCards', pay: { from: 'hand', count: 1, filter: { civilization: 'light', minCost: 9, maxCost: 9 }, to: 'graveyard' }, optional: true }] },
  'このクリーチャーがバトルゾーンを離れる時、偶数か奇数のどちらかを選ぶ。その後。相手は自身の山札の上から１枚目を表向きにし、山札の一番下に置く。そのカードのコストが選んだ側なら、このクリーチャーはバトルゾーンを離れるかわりにとどまる。': { replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'foeTopParity' }] },
  'このクリーチャーが召喚されてバトルゾーンに出た時。好きな数のクリーチャーを自分の手札からバトルゾーンに出す。このターンの後、相手は追加のターンを得る。': on({ when: 'onSummon', condition: summoned, effects: [mv(mine('hand', 99, creature, { upTo: true }), 'battle'), { type: 'extraTurn', who: 'opponent' }] }),
  'このクリーチャーまたは自分の他のクリーチャーが破壊された時、このクリーチャーがタップしていたら、相手のクリーチャーを１体破壊し、《超復讐 ギャロウィン》以外の闇のクリーチャーを１体自分の墓地から手札に戻す。': on(
    ...([{ when: 'onDestroyed' }, { when: 'onOtherDestroyed', who: 'self' }] as const).map((w): TriggeredAbility => ({ ...w, condition: { type: 'selfTapped' }, effects: [{ type: 'destroy', target: foe(1, creature) }, mv(mine('graveyard', 1, { ...creature, civilization: 'darkness', not: { nameEquals: '超復讐 ギャロウィン' } }), 'hand')] })),
  ),
  '相手のシールドが２つ以下なら、このクリーチャーは破壊されない。': statics({ type: 'grantKeyword', keywords: { indestructible: true }, appliesTo: SELF, condition: foeShieldsAtMost(2) }),
  'このクリーチャーまたは自分の他の自然のクリーチャーが破壊される時、墓地に置くかわりにマナゾーンに置く。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'toMana' }, { event: 'destroyed', subject: 'otherOwn', filter: { ...creature, civilization: 'nature' }, instead: 'toMana' }] },
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から２枚を見る。そのうちの１枚を裏向きにして、新しいシールドとして自分のシールドゾーンに置き、もう１枚を手札に加える。': enter({ type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'shield', restTo: 'hand' }),
  'このクリーチャーがバトルゾーンに出た時、カードを５枚引き、その後、相手のシールドの数と同じ枚数、自分の手札を捨てる。': enter({ type: 'draw', count: 5 }, { type: 'repeat', per: { who: 'opponent', zone: 'shield' }, unit: 1, effects: [mv(mine('hand', 1), 'graveyard')] }),
  'このクリーチャーが攻撃する時、自分の墓地にカードが８枚以上あれば、墓地のカードをすべて山札に加えてシャッフルしてもよい。そうしたら、そのターン、相手のクリーチャーすべてのパワーを-8000する。（パワー０以下のクリーチャーは破壊される）': on({ when: 'onAttack', optional: true, condition: count({ zone: 'graveyard' }, '>=', 8), effects: [mv(mine('graveyard', 'all'), 'deckBottom'), { type: 'shuffleDeck' }, { type: 'powerMod', target: foe('all', creature), amount: -8000 }] }),
  'クリーチャーは封印を外せない。': { keywords: { creaturesKeepSeals: true } },
  'このクリーチャーのアタック中、相手はクリーチャーをバトルゾーンに出せない。': statics({ type: 'cannotEnter', who: 'opponent', filter: creature, condition: { type: 'selfAttacking' } }),
  '相手のシールドが２つ以下なら、クリーチャーを自分のマナゾーンから召喚し、自分のターンの終わりに、進化クリーチャーを好きな数、自分のマナゾーンから手札に戻してもよい。': {
    statics: [{ type: 'summonFromZone', zone: 'mana', filter: creature, condition: foeShieldsAtMost(2) }],
    abilities: [{ when: 'onTurnEnd', who: 'self', condition: foeShieldsAtMost(2), effects: [mv(mine('mana', 99, { ...creature, evolution: true }, { upTo: true }), 'hand')] }],
  },
  '相手の呪文の効果またはクリーチャーの能力によって、自分のクリーチャーがタップした時、自分のクリーチャーをすべてアンタップする。': on({ when: 'onOwnTappedByFoe', effects: [{ type: 'untap', target: own('all') }] }),
  'このクリーチャーが攻撃する時、自分のシールドをひとつ、手札に加えてもよい。その後、手札を１枚、裏向きにして、新しいシールドとして自分のシールドゾーンに置いてもよい。（こうして手札に加えたシールドカードの「S・トリガー」を使ってもよい）': on({ when: 'onAttack', effects: [{ type: 'move', target: mine('shield', 1, undefined, { upTo: true }), to: 'hand', shieldTrigger: true }, mv(mine('hand', 1, undefined, { upTo: true }), 'shield')] }),
  '呪文の効果によって、相手がクリーチャーを選ぶ時、相手のシールドが２つ以下なら、相手は自分の水のクリーチャーを選べない。（ただし、それらのクリーチャーを攻撃またはブロックしてもよい）': statics({ type: 'grantKeyword', keywords: { untargetableBySpellCost: 99 }, appliesTo: { owner: 'self', filter: { ...creature, civilization: 'water' } }, condition: foeShieldsAtMost(2) }),
  'このクリーチャーがバトルゾーンに出た時、カードを１枚引く。その後、いずれかのシールドゾーンからシールドをひとつ選ぶ。そのシールドの持ち主はそれを自身の山札に加えてシャッフルする。そのターンの終わりに、そのプレイヤーは自身の山札の上から１枚を裏向きのまま、新しいシールドとしてシールドゾーンに置く。': enter(
    { type: 'draw', count: 1 },
    one(...(['opponent', 'self'] as const).map((who): [string, EffectDef[]] => [who === 'self' ? '自分のシールド' : '相手のシールド', [mv({ owner: who, zone: 'shield', count: 1 }, 'deckBottom'), { type: 'ifChosen', then: [{ type: 'shuffleDeck', ...(who === 'opponent' ? { who } : {}) }, { type: 'atTurnEnd', effects: [{ type: 'deckTopTo', count: 1, to: 'shield', who }] }] }]])),
  ),
  '自分の山札の上から１枚目を表向きにする。それが水のクリーチャーなら、クリーチャーを１体選び、持ち主の手札に戻してもよい。': cast(revealTop({ ...creature, civilization: 'water' }, 'none', 'top'), { type: 'ifChosen', then: [mv({ owner: 'any', zone: 'battle', count: 1, upTo: true, filter: creature }, 'hand')] }),
  'このクリーチャーがバトルゾーンに出た時、進化ではない闇のコスト４以下のクリーチャーを１体、自分の墓地からバトルゾーンに出してもよい。次の相手のターンのはじめに、そのクリーチャーを破壊する。': enter(mv(mine('graveyard', 1, { ...creature, civilization: 'darkness', maxCost: 4, nonEvolution: true }, { upTo: true }), 'battle'), { type: 'ifChosen', then: [{ type: 'atNextTurnStart', who: 'opponent', effects: [{ type: 'destroy', target: that('battle') }] }] }),
  'このクリーチャーがバトルゾーンに出た時または攻撃する時、自分の山札の上から１枚目をマナゾーンに置き、相手のシールドをひとつ選ぶ。相手はそのシールドを山札の一番下に置く。その後、相手は自身の山札の上から１枚目を裏向きのまま新しいシールドとしてシールドゾーンに置く。': on(...(['onSummon', 'onAttack'] as const).map((w): TriggeredAbility => ({ when: w, effects: [{ type: 'addManaFromDeck', count: 1 }, mv({ owner: 'opponent', zone: 'shield', count: 1 }, 'deckBottom'), { type: 'deckTopTo', count: 1, to: 'shield', who: 'opponent' }] }))),
  '自分のターンのはじめに、このクリーチャーが自分の墓地にあれば、自分のシールドをひとつ墓地に置いてもよい。そうしたら、このクリーチャーをバトルゾーンに出す。': on({ when: 'onTurnStart', fromGrave: true, who: 'self', effects: [mv(mine('shield', 1, undefined, { upTo: true }), 'graveyard'), { type: 'ifChosen', then: [mv(selfInGrave, 'battle')] }] }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から６枚を表向きにする。その中のドラゴンではないカードをすべて、好きな順序で山札の一番下に置く。その後、残りを好きな順序で山札の一番上に置く。': enter({ type: 'lookAtTop', count: 6, pickCount: 6, pickAll: true, pickFilter: { race: 'ドラゴン' }, pickTo: 'none', restTo: 'deckBottom' }, { type: 'chosenOnTop' }),
  '自分の進化革命軍クリーチャーの召喚コストを、バトルゾーンにある自分のファイアー・バード１体につき１少なくしてもよい。ただし、コストは０以下にならない。': statics({ type: 'costMod', amount: -1, appliesTo: { owner: 'self', filter: { ...creature, evolution: true, race: '革命軍' } }, perCount: { who: 'self', zone: 'battle', filter: { ...creature, race: 'ファイアー・バード' } } }),
  'このクリーチャーを召喚する時、自分の手札にある進化クリーチャーを１体、相手に見せてもよい。そうしたら、このクリーチャーの召喚コストを２少なくする。ただし、コストは０以下にならない。': { altPlays: [{ name: '進化クリーチャーを見せる', reduce: 2, min: 1, condition: count({ zone: 'hand', filter: { ...creature, evolution: true } }, '>=', 1) }] },
  'このクリーチャーがバトルゾーンに出た時、そのターン、自分の他のクリーチャー１体のパワーを+1000し、ターンの終わりにアンタップする。': enter({ type: 'powerMod', target: own(1, others), amount: 1000 }, { type: 'ifChosen', then: [{ type: 'atTurnEnd', effects: [{ type: 'untap', target: that('battle') }] }] }),
  'マナ武装 ３-相手が自分のクリーチャーを選ぶ時、自分のマナゾーンに水のカードが３枚以上あれば、相手は《アクア特攻兵 デコイ》以外選べない。（ただし、自分の他のクリーチャーを攻撃またはブロックしてもよい）': statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: { owner: 'self', filter: { ...creature, not: { nameEquals: 'アクア特攻兵 デコイ' } } }, condition: count({ zone: 'mana', filter: { civilization: 'water' } }, '>=', 3) }),
  'マナ武装 ３-自分のマナゾーンに自然のカードが３枚以上あれば、自分の自然のクリーチャーはそれよりパワーが小さいクリーチャーにブロックされない。': statics({ type: 'grantKeyword', keywords: { unblockableBySmaller: true }, appliesTo: { owner: 'self', filter: { ...creature, civilization: 'nature' } }, condition: count({ zone: 'mana', filter: { civilization: 'nature' } }, '>=', 3) }),
  // ── DMR-19 ──
  '自分のターン中に自分のクリーチャーがバトルゾーンを離れる時、そのクリーチャーのパワーが０より大きく、相手のシールドが２つ以下なら、離れるかわりにとどまる。': { replacements: [{ event: 'leaveBattle', subject: 'anyOwn', filter: { ...creature, minPower: 1 }, instead: 'stay', condition: { type: 'and', conditions: [{ type: 'not', condition: { type: 'opponentTurn' } }, foeShieldsAtMost(2)] } }] },
  '相手のターン中、相手がマナゾーンにカードを置いた時またはカードを使った時、相手はターンの残りをとばす。': on(...(['onManaPut', 'onPlay'] as const).map((w): TriggeredAbility => ({ when: w, who: 'opponent', condition: { type: 'opponentTurn' }, effects: [{ type: 'skipRestOfTurn' }] }))),
  '相手のクリーチャーが攻撃する時、その攻撃の後、相手はターンの残りをとばす。': on({ when: 'onOtherAttackEnd', who: 'opponent', effects: [{ type: 'skipRestOfTurn' }] }),
  'このクリーチャーが攻撃する時、各プレイヤーは自身の手札を１枚捨てる。': on({ when: 'onAttack', effects: [mv(mine('hand', 1), 'graveyard'), mv({ owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, 'graveyard')] }),
  '革命２―自分の手札から闇のクリーチャーを捨てた時、自分のシールドが２つ以下なら、そのクリーチャーをバトルゾーンに出す。': on({ when: 'onDiscard', who: 'self', filter: { ...creature, civilization: 'darkness' }, condition: shieldsAtMost(2), effects: [mv({ ...EVENT, zone: 'graveyard' }, 'battle')] }),
  'このクリーチャーがバトルゾーンに出た時、相手のシールドを２つ選ぶ。このクリーチャーは、それ以外の相手のシールドをすべてブレイクする。': enter({ type: 'choose', target: { owner: 'opponent', zone: 'shield', count: 2 } }, { type: 'breakAllButChosen' }),
  'このクリーチャーがバトルゾーンに出た時、相手の進化ではないクリーチャーを１体、持ち主のマナゾーンに置く。その後、そのクリーチャーのコスト以下の進化ではないクリーチャーを１体、自分のマナゾーンからバトルゾーンに出してもよい。': enter(
    mv(foe(1, { ...creature, nonEvolution: true }), 'mana'),
    mv(mine('mana', 1, { ...creature, nonEvolution: true, refCost: 'le' }, { upTo: true }), 'battle'),
  ),
  'このクリーチャーがバトルゾーンに出た時、バトルゾーンにクリーチャーが４体以上あれば、そのうちの１体を選び、持ち主のマナゾーンに置く。': on({ when: 'onSummon', condition: inBattle('>=', 4), effects: [mv({ owner: 'any', zone: 'battle', count: 1, filter: creature }, 'mana')] }),
  'このクリーチャーが破壊された時、このクリーチャーの下にあったファンキー・ナイトメアをすべて、自分の墓地からバトルゾーンに出す。': on({ when: 'onDestroyed', effects: [mv(mine('graveyard', 'all', { ...creature, race: 'ファンキー・ナイトメア', wasUnderSource: true }), 'battle')] }),
  '革命２―自分のシールドが２つ以下なら、相手のクリーチャーは、可能ならクリーチャーを攻撃する。': statics({ type: 'grantKeyword', keywords: { attackCreaturesIfAble: true }, appliesTo: { owner: 'opponent', filter: creature }, condition: shieldsAtMost(2) }),
  '相手のクリーチャーがバトルゾーンに出た時、そのクリーチャーのコスト以下の、自然の進化ではないクリーチャーを１体、自分のマナゾーンからバトルゾーンに出してもよい。': on({ when: 'onOtherSummon', who: 'opponent', filter: creature, effects: [mv(mine('mana', 1, { ...creature, civilization: 'nature', nonEvolution: true, subjectRel: { stat: 'cost', cmp: 'le' } }, { upTo: true }), 'battle')] }),
  'このクリーチャーがバトルゾーンに出た時、バトルゾーンにある自分のクリーチャー１体につき、自然の侵略者である進化クリーチャーを１体、自分のマナゾーンからそのクリーチャーの上にタップして置いてもよい。': enter({ type: 'evolvePerOwn', filter: { civilization: 'nature', race: '侵略者' } }),
  '自分の山札をシャッフルし、上から１枚目を見る。そのカードが光のコスト９の侵略者なら、バトルゾーンに出してもよい。 こうしてクリーチャーをバトルゾーンに出したのでなければ、そのカードを手札に加える。': cast({ type: 'shuffleDeck' }, { type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: { ...creature, civilization: 'light', minCost: 9, maxCost: 9, race: '侵略者' }, pickTo: 'battle', restTo: 'hand' }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から５枚を見る。その後、それらを好きな順序で戻す。': enter({ type: 'lookAtTop', count: 5, pickCount: 5, mustPick: true, ordered: true, pickTo: 'deckTop', restTo: 'top' }),
  '誰も自身のターンを続けて行うことはできない。': statics({ type: 'cannotExtraTurn', both: true }),
  '自分の山札の上から１枚目を表向きにする。それが自然のクリーチャーなら、相手のクリーチャーを１体選び、持ち主のマナゾーンに置く。': cast(revealTop({ ...creature, civilization: 'nature' }, 'none', 'top'), { type: 'ifChosen', then: [mv(foe(1, creature), 'mana')] }),
  '自分の進化クリーチャーを他のクリーチャーの上に置いた時、カードを１枚引く。': on({ when: 'onOwnStacked', effects: [{ type: 'draw', count: 1 }] }),
  '自分の進化クリーチャーを他のクリーチャーの上に置いた時、相手の「ブロッカー」を持つクリーチャーを１体破壊する。': on({ when: 'onOwnStacked', effects: [{ type: 'destroy', target: foe(1, { ...creature, hasKeyword: 'blocker' }) }] }),
  '自分の進化クリーチャーを他のクリーチャーの上に置いた時、相手は自身の手札を１枚選んで捨てる。': on({ when: 'onOwnStacked', effects: [mv({ owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, 'graveyard')] }),
  '自分の進化クリーチャーを他のクリーチャーの上に置いた時、自分の山札の上から１枚目をマナゾーンに置く。': on({ when: 'onOwnStacked', effects: [{ type: 'deckTopTo', count: 1, to: 'mana' }] }),
  '自分の進化クリーチャーを他のクリーチャーの上に置いた時、自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに置く。': on({ when: 'onOwnStacked', effects: [{ type: 'deckTopTo', count: 1, to: 'shield' }] }),
  'このクリーチャーがバトルゾーンに出た時、自分のシールドをひとつ、手札に戻す。ただし、その「S・トリガー」は使えない。そのターンの終わりに、自分の手札を１枚、新しいシールドとして自分のシールドゾーンに裏向きにして置く。': enter(mv(mine('shield', 1), 'hand'), { type: 'atTurnEnd', effects: [mv(mine('hand', 1), 'shield')] }),
  'このクリーチャーがバトルする時、かわりに自分のクリーチャーを１体手札に戻す。': { keywords: { battleInstead: [mv(own(1), 'hand')] } },
  '自分の墓地にある闇のカード１枚につき、このクリーチャーの召喚コストを１少なくしてもよい。ただし、コストは０以下にならない。': { selfCost: { amount: 1, per: { who: 'self', zone: 'graveyard', filter: { civilization: 'darkness' } }, unit: 1, min: 1 } },
  '革命２―このクリーチャーがバトルゾーンに出た時、自分のシールドが２つ以下なら、このターン、自分のクリーチャーすべてのパワーをバトル中+4000する。': on({ when: 'onSummon', condition: shieldsAtMost(2), effects: [{ type: 'turnStatic', static: { type: 'powerMod', amount: 4000, battleOnly: true, appliesTo: { owner: 'self', filter: creature } } }] }),
  '自分のクリーチャーが攻撃する時、それがそのターンはじめての攻撃であれば、そのターン、そのクリーチャーはパワーを+5000され、シールドをさらにひとつブレイクする。': on(
    { when: 'onAttack', condition: { type: 'firstAttackThisTurn' }, effects: [{ type: 'powerMod', target: 'self', amount: 5000 }, { type: 'grantKeyword', target: 'self', keywords: { extraBreak: 1 } }] },
    { when: 'onOtherAttack', who: 'self', condition: { type: 'firstAttackThisTurn' }, effects: [{ type: 'powerMod', target: EVENT, amount: 5000 }, { type: 'grantKeyword', target: EVENT, keywords: { extraBreak: 1 } }] },
  ),
  '自分のターンの終わりに、バトルゾーンにあるクリーチャーが３体以下なら、カードを１枚引いてもよい。': on({ when: 'onTurnEnd', who: 'self', condition: inBattle('<=', 3), optional: true, effects: [{ type: 'draw', count: 1 }] }),
  '革命２―自分のシールドが２つ以下で、このクリーチャーがブロックしていれば、このクリーチャーのパワーを+4000する。': statics({ type: 'grantKeyword', keywords: { blockPower: 4000 }, appliesTo: SELF, condition: shieldsAtMost(2) }),
  'このクリーチャーがバトルゾーンに出た時、相手のシールドをひとつ選んで見る。そのシールドを持ち主の山札の一番下に置かせてもよい。そうしたら、相手は自身の山札の上から１枚目を裏向きのまま、新しいシールドとしてシールドゾーンに置く。': enter({ type: 'choose', reveal: true, target: { owner: 'opponent', zone: 'shield', count: 1 } }, { type: 'ifChosen', then: [may(mv(that('shield'), 'deckBottom'), { type: 'deckTopTo', count: 1, to: 'shield', who: 'opponent' })] }),
  'セイバー：水のクリーチャー': { replacements: [{ event: 'destroyed', subject: 'otherOwn', filter: { ...creature, civilization: 'water' }, instead: 'destroySelf', optional: true }] },
  '革命２―自分のシールドが２つ以下なら、このクリーチャーはパワーを+1000され、アンタップしているクリーチャーを攻撃できる。': statics({ type: 'powerMod', amount: 1000, appliesTo: SELF, condition: shieldsAtMost(2) }, { type: 'grantKeyword', keywords: { attackUntapped: true }, appliesTo: SELF, condition: shieldsAtMost(2) }),
  '相手のシールドが２つ以下なら、このクリーチャーのパワーを+3000し、種族にソニック・コマンドを追加する。': statics({ type: 'powerMod', amount: 3000, appliesTo: SELF, condition: foeShieldsAtMost(2) }, { type: 'addRace', onlySelf: true, foeShieldsMax: 2, race: 'ソニック・コマンド' }),
  '革命２―相手のクリーチャーが攻撃する時、自分のシールドが２つ以下なら、そのクリーチャーは可能ならこのクリーチャーを攻撃する。': statics({ type: 'grantKeyword', keywords: { attackLure: true }, appliesTo: SELF, condition: shieldsAtMost(2) }),
  '自分が各ターン２体目に召喚するクリーチャーのコストを最大２少なくしてもよい。ただし、コストは０以下にはならない。': statics({ type: 'costMod', amount: -2, appliesTo: { owner: 'self', filter: creature }, condition: { type: 'and', conditions: [{ type: 'turnTally', what: 'summons', who: 'self', min: 1 }, { type: 'not', condition: { type: 'turnTally', what: 'summons', who: 'self', min: 2 } }] } }),
  // ── DMX-22 ──
  '相手がコマンドまたはドラゴンをバトルゾーンに出す時、相手はそのクリーチャーをバトルゾーンに出すかわりに墓地に置く。': statics({ type: 'enterInstead', who: 'opponent', filter: { ...creature, races: ['コマンド', 'ドラゴン'] }, to: 'graveyard' }),
  'このクリーチャーが召喚されずにバトルゾーンに出た時、自分の山札に加えてシャッフルする。': on({ when: 'onSummon', condition: { type: 'not', condition: summoned }, effects: [{ type: 'selfAction', action: 'deckBottom' }, { type: 'shuffleDeck' }] }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札を見る。その中から３枚選び、残りをすべて墓地に置き、その後、選んだ３枚を好きな順序で山札に戻す。': enter({ type: 'lookAtTop', count: 99, pickCount: 3, pickTo: 'deckTop', mustPick: true, restTo: 'graveyard' }),
  'メテオバーン―自分の進化ではない多色クリーチャーを召喚した時、このクリーチャーの下に重ねたカードを１枚墓地に置いてもよい。そうしたら、自分の山札を見る。その中から、墓地に置いたクリーチャーと同じ名前のクリーチャーを１体、バトルゾーンに出してもよい。その後、山札をシャッフルする。': on({
    when: 'onOtherSummon',
    who: 'self',
    filter: { ...creature, ...multi, nonEvolution: true },
    condition: { type: 'entry', summoned: true },
    optional: true,
    effects: [{ type: 'discardUnder', count: 1 }, { type: 'ifChosen', then: [{ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { ...creature, sameNameAsChosen: true }, pickTo: 'battle', restTo: 'shuffle' }] }],
  }),
  '攻撃中、自分の墓地にある火のカード１枚につき、このクリーチャーのパワーを+1000する。': statics({ type: 'powerMod', amount: 1000, attackingOnly: true, appliesTo: SELF, perCount: fireGrave }),
  '《ボルメテウス・武者・ドラゴン》の能力によって、相手のパワー6000以下のクリーチャーを１体破壊する時、かわりに相手のパワー12000以下のクリーチャーを１体破壊する。': statics({ type: 'raiseDestroyPower', name: 'ボルメテウス・武者・ドラゴン', from: 6000, to: 12000 }),
  '相手のクリーチャーは、バトルゾーンにタップして出る。': statics({ type: 'opponentEntersTapped' }),
  '相手の呪文の効果またはクリーチャーの能力によって、このクリーチャーが自分の手札から捨てられる時、墓地に置くかわりにバトルゾーンに置いてもよい。': { keywords: { discardToBattle: 'may', discardToBattleCause: 'opponentEffect' } },
  '相手の、多色ではないクリーチャーがバトルゾーンに出る時、かわりに墓地に置かれる。': statics({ type: 'enterInstead', who: 'opponent', filter: { ...creature, not: multi }, to: 'graveyard' }),
  'G・ゼロ―このターン、カードを６枚以上引いていて、自分の 《天災超邪 クロスファイア ２nd》がバトルゾーンになければ、このクリーチャーをコストを支払わずに召喚してもよい。': { gZero: { type: 'and', conditions: [{ type: 'turnTally', what: 'draws', who: 'self', min: 6 }, count({ zone: 'battle', filter: { nameEquals: '天災超邪 クロスファイア 2nd' } }, '==', 0)] } },
  '自分のシールドゾーンにカードが置かれた時、相手のクリーチャーを１体選び、タップしてもよい。そのクリーチャーは、次の相手のターンのはじめにアンタップされない。': on({ when: 'onShieldAdded', who: 'self', optional: true, effects: [{ type: 'tap', target: foe(1, creature) }, { type: 'skipNextUntap', target: that('battle') }] }),
  '相手が「S・トリガー」能力を使った時、自分の手札から「S・トリガー」を持つカードをコストを支払わずに使ってもよい。': on({ when: 'onShieldTriggerUsed', who: 'opponent', effects: [{ type: 'playFromHandFree', filter: { hasKeyword: 'shieldTrigger' } }] }),
  '「スピードアタッカー」を持つクリーチャーは、バトルゾーンに出たターン、攻撃できない。': statics({ type: 'speedAttackersWait' }),
  '誰もサイキック・クリーチャーをバトルゾーンに出せない。': statics({ type: 'cannotEnter', who: 'both', filter: psychic }),
  'このクリーチャーがタップされていて、相手のクリーチャーが攻撃する時、そのクリーチャーは可能ならこのクリーチャーを攻撃する。': statics({ type: 'grantKeyword', keywords: { attackLure: true }, appliesTo: SELF, condition: { type: 'selfTapped' } }),
  '自分の墓地にあるエンジェル・コマンドまたはアーマード・ドラゴン１体につき、このクリーチャーの召喚コストを１少なくしてもよい。ただし、コストは１以下にならない': { selfCost: { amount: 1, per: { who: 'self', zone: 'graveyard', filter: { ...creature, races: ['エンジェル・コマンド', 'アーマード・ドラゴン'] } }, unit: 1, min: 2 } },
  'このクリーチャーがバトルゾーンに出た時、プレイヤーをひとり選ぶ。そのプレイヤーは自身のシールドの数を数え、それを山札に加えてシャッフルし、その後、山札の上から同じ数のカードを裏向きのまま、シールドゾーンに置く。': enter(
    one(...(['self', 'opponent'] as const).map((who): [string, EffectDef[]] => [who === 'self' ? '自分' : '相手', [mv({ owner: who, zone: 'shield', count: 'all' }, 'deckBottom'), { type: 'shuffleDeck', ...(who === 'opponent' ? { who } : {}) }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'shield', who }] }]])),
  ),
  '相手のカードを１枚、バトルゾーン、マナゾーン、またはシールドゾーンから選ぶ。バトルゾーンに自分の 《神聖牙 UK パンク》があれば、かわりにそれぞれのゾーンから１枚ずつ選ぶ。相手はその選んだカードを自身の山札の一番下に好きな順序で置く。': cast(
    when(count({ zone: 'battle', filter: { nameEquals: '神聖牙 UK パンク' } }, '>=', 1), (['battle', 'mana', 'shield'] as const).map(foeCardDown), [one(['バトルゾーンから選ぶ', [foeCardDown('battle')]], ['マナゾーンから選ぶ', [foeCardDown('mana')]], ['シールドゾーンから選ぶ', [foeCardDown('shield')]])]),
  ),
  '各プレイヤーは、自身の墓地にある呪文と同じ文明を持つ呪文を唱えられない。': statics({ type: 'cannotCast', who: 'both', filter: { sharesCivOwnerGraveSpell: true } }),
  '相手のクリーチャーが自分の火のドラゴンを攻撃する時、自分の《熱血逆転 バトライオウDX》がバトルゾーンに１体もなければ、このクリーチャーを自分の手札からバトルゾーンに出してもよい。': { handTriggers: [{ when: 'opponentAttack', condition: { type: 'and', conditions: [{ type: 'attackingCreature', anyAttacker: true, filter: { ...dragon, civilization: 'fire' } }, count({ zone: 'battle', filter: { nameEquals: '熱血逆転 バトライオウDX' } }, '==', 0)] }, effects: [{ type: 'putSelfFromHand' }] }] },
  '自分の山札の上から、クリーチャーが出るまでカードを表向きにする。そのクリーチャーよりパワーの小さいクリーチャーをすべて破壊する。表向きにしたカードをすべて自分の墓地に置く。': cast({ type: 'revealUntilDestroySmaller' }),
  '次のうちいずれかひとつを選ぶ。 ▼コスト６以下の進化ではないクリーチャーを１体、自分の墓地からバトルゾーンに出す。 ▼バトルゾーンにある自分と相手のクリーチャーを１体ずつ選び、その２体をバトルさせる。': cast(one(['墓地から出す', [mv(mine('graveyard', 1, { ...creature, nonEvolution: true, maxCost: 6 }), 'battle')]], ['バトルさせる', [{ type: 'fightPair', eachSide: true, target: foe(1, creature), ownFilter: creature }]])),
  '進化ではないクリーチャーを１体選んで裏向きにし、新しいシールドとして持ち主のシールドゾーンに加える。': cast(mv({ owner: 'any', zone: 'battle', count: 1, filter: { ...creature, nonEvolution: true } }, 'shield')),
  '自分のサイキックではないクリーチャーを１体、破壊する。その後、その破壊されたクリーチャーよりコストが１多いクリーチャーが出るまで、自分の山札の上からカードを表向きにする。そのクリーチャーをバトルゾーンに出してもよい。その後、山札をシャッフルする。': cast({ type: 'destroy', target: own(1, { ...creature, typeLabelExcludes: 'サイキック' }) }, { type: 'ifChosen', then: [{ type: 'revealUntil', filter: { ...creature, refCostPlus: 1 }, count: 1, to: 'battle', restTo: 'shuffle' }] }),
  '相手は、自身の手札を２枚捨てる。': cast(mv({ owner: 'opponent', zone: 'hand', count: 2, chooser: 'owner' }, 'graveyard')),
  '自分の山札の上から５枚を見る。そのうちの１枚を相手に見せて手札に加え、残りを好きな順序で山札の一番下に置く。このようにして見せたカードが火または自然のカードなら、クリーチャーを１体選び、持ち主の手札に戻してもよい。': cast({ type: 'lookAtTop', count: 5, pickCount: 1, mustPick: true, pickTo: 'hand', restTo: 'deckBottom' }, when({ type: 'chosenMatches', filter: { civilizations: ['fire', 'nature'] } }, [mv({ owner: 'any', zone: 'battle', count: 1, upTo: true, filter: creature }, 'hand')])),
  '次の自分のターンの終わりまで、自分の手札に加えるシールドカードすべてに「S・トリガー」を与える。': cast({ type: 'turnStatic', untilNextTurnEnd: true, static: { type: 'shieldTriggerGrant', filter: {}, allSides: true } }),
  'コストを支払ってクリーチャーを召喚する時または呪文を唱える時、そのコストを支払うかわりに自分のマナゾーンにある光のカード、水のカード、闇のカード、火のカード、自然のカードをそれぞれ１枚ずつタップしてもよい。': statics(
    ...(['creature', 'spell'] as const).map((cardType): StaticAbility => ({ type: 'grantAltPlay', filter: { cardType }, alt: { name: '5文明を1枚ずつタップ', cost: 5, civilizations: ['light', 'water', 'darkness', 'fire', 'nature'] } })),
  ),
  'このクリーチャーは、進化ではないクリーチャーから攻撃またはブロックされない。': { keywords: { notAttackedBy: { nonEvolution: true }, unblockableBy: { nonEvolution: true } } },
  '自分のターン中、自分の他のクリーチャーがバトルゾーンに出た時、自分の手札を１枚捨ててもよい。そうしたら、カードを１枚引く。': on({ when: 'onOtherSummon', who: 'self', filter: creature, duringTurn: 'self', effects: [mv(mine('hand', 1, undefined, { upTo: true }), 'graveyard'), { type: 'ifChosen', then: [{ type: 'draw', count: 1 }] }] }),
  '各プレイヤーは、自身のマナゾーンのカードと手札をまるごと入れ替え、その後、マナゾーンのカードをすべてタップする。': cast({ type: 'swapHandMana', who: 'both' }),
  '自分のシールドが２つ以下の時、このクリーチャーのパワーは+4000され、「ブロッカー」を得る。': statics({ type: 'powerMod', amount: 4000, appliesTo: SELF, condition: shieldsAtMost(2) }, { type: 'grantKeyword', keywords: { blocker: true }, appliesTo: SELF, condition: shieldsAtMost(2) }),
  'クリーチャーを１体、破壊する。そうしたら、そのクリーチャーの持ち主は、進化ではないクリーチャーが出るまで自身の山札の上から表向きにする。そのプレイヤーは、出たクリーチャーをバトルゾーンに出し、表向きにしたそれ以外のカードを墓地に置く。': cast({ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 1, filter: creature } }, { type: 'ifChosen', then: [{ type: 'revealUntil', who: 'chosenOwner', filter: { ...creature, nonEvolution: true }, count: 1, to: 'battle', restTo: 'graveyard' }] }),
  'このクリーチャーがタップしている時、相手は呪文の「S・トリガー」を使えない。': statics({ type: 'noShieldTrigger', who: 'opponent', filter: { cardType: 'spell' }, condition: { type: 'selfTapped' } }),
  '自分のターンのはじめに、相手はカードを１枚引いてもよい。その後、自分がカードを１枚引いてもよい。さらに、バトルゾーンに自分のサイバーロードがあれば、カードを１枚引いて、自分の手札を１枚山札の一番下に置いてもよい。': on({ when: 'onTurnStart', who: 'self', effects: [{ type: 'opponentMay', effects: [{ type: 'draw', count: 1 }] }, may({ type: 'draw', count: 1 }), when(count({ zone: 'battle', filter: { ...creature, race: 'サイバーロード' } }, '>=', 1), [may({ type: 'draw', count: 1 }, mv(mine('hand', 1), 'deckBottom'))])] }),
  '相手の呪文の効果でこのクリーチャーがバトルゾーンから離れる時、バトルゾーンから離れるかわりにとどまる。': statics({ type: 'cannotLeaveByFoeSpell', filter: { selfOnly: true } }),
  'いずれかのプレイヤーが、マナゾーンのカードをタップせずにクリーチャーをバトルゾーンに出した時、そのクリーチャーを破壊する。': on({ when: 'onOtherSummon', who: 'any', freeEntryOnly: true, effects: [{ type: 'destroy', target: EVENT }] }, { when: 'onSummon', condition: { type: 'subjectEnteredFree' }, effects: [{ type: 'selfAction', action: 'destroy' }] }),
  'バトルゾーンに自分の《ボルメテウス・武者・ドラゴン》または名前に《NEX》とあるドラゴンがあれば、このクリーチャー以外の自分のドラゴンはすべて「パワーアタッカー+4000」を得、シールドをさらに１枚ブレイクする。': statics({ type: 'grantKeyword', keywords: { powerAttacker: 4000, extraBreak: 1 }, appliesTo: { owner: 'self', excludeSelf: true, filter: dragon }, condition: count({ zone: 'battle', filter: { anyOf: [{ nameEquals: 'ボルメテウス・武者・ドラゴン' }, { ...dragon, nameIncludes: 'NEX' }] } }, '>=', 1) }),
  'カードを３枚引く。その後、相手は自身のシールドを３つまで選び、手札に加えてもよい。こうして相手が手札に加えたシールドひとつにつき、自分の手札を１枚、山札の一番下に置く。': cast({ type: 'draw', count: 3 }, { type: 'opponentMay', noAsk: true, effects: [{ type: 'move', target: mine('shield', 3, undefined, { upTo: true }), to: 'hand', shieldTrigger: true }] }, { type: 'repeat', per: 'chosen', unit: 1, effects: [mv(mine('hand', 1), 'deckBottom')] }),
  'このターン、次に召喚する自分のクリーチャー１体のコストを最大３少なくしてもよい。ただしコストは０以下にならない。': cast({ type: 'nextSummonDiscount', amount: 3, min: 1 }),
  'このクリーチャーがバトルゾーンに出た時、相手の手札を見る。その中から１枚選んで裏向きにし、新しいシールドとして相手のシールドゾーンに加えてもよい。': enter({ type: 'lookAtHand' }, mv({ owner: 'opponent', zone: 'hand', count: 1, upTo: true }, 'shield')),
  'このクリーチャーがバトルゾーンに出た時、そのターン、自分のクリーチャーすべてに「スピードアタッカー」と「スレイヤー」を与える。そのターン中、それらのクリーチャーが破壊される時、墓地に置くかわりに自分のマナゾーンに置く。': enter(
    { type: 'turnStatic', static: { type: 'grantKeyword', keywords: { speedAttacker: true, slayer: true }, appliesTo: { owner: 'self', filter: creature } } },
    { type: 'turnStatic', static: { type: 'turnGrant', appliesTo: { owner: 'self', filter: creature }, replacements: [{ event: 'destroyed', subject: 'self', instead: 'toMana' }] } },
  ),
  'このクリーチャーが自分のマナゾーンから召喚されてバトルゾーンに出た時、自然のカードを１枚、自分のマナゾーンから墓地に置く。置けない場合、このクリーチャーを破壊する。': on({ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true, from: ['mana'] }, effects: [mv(mine('mana', 1, { civilization: 'nature' }), 'graveyard'), { type: 'ifChosen', then: [], else: [{ type: 'selfAction', action: 'destroy' }] }] }),
  'パワー3000以下のクリーチャーをすべて破壊する。その後、破壊したクリーチャー１体につき１枚、カードを引いてもよい。': cast({ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, maxPower: 3000 } } }, { type: 'repeat', per: 'chosen', unit: 1, effects: [may({ type: 'draw', count: 1 })] }),
  '相手のターン中に、相手が呪文を唱えた時、カードを１枚引いてもよい。': on({ when: 'onSpellCast', who: 'opponent', duringTurn: 'opponent', optional: true, effects: [{ type: 'draw', count: 1 }] }),
  '自分のクリーチャーを１体タップする。その後、合計パワーがそのクリーチャーのパワー以下になるように、相手のクリーチャーを好きな数選び、タップする。': cast({ type: 'tap', target: own(1, { ...creature, untapped: true }) }, { type: 'ifChosen', then: [{ type: 'tap', target: { ...foe(99, creature), upTo: true, maxTotalPowerOfChosen: true } }] }),
  '自分の手札は、相手の呪文の効果またはクリーチャーの能力によって捨てられない。': statics({ type: 'handProtected' }),
  '自分の山札を見る。その中から呪文を１枚選び、相手に見せてもよい。その後、山札をシャッフルし、その呪文を山札の一番上に置く。': cast({ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { cardType: 'spell' }, pickTo: 'deckTop', restTo: 'shuffle' }),
  '自分の山札の上から４枚を表向きにする。その中から、クリーチャーを１体、呪文を１枚、クロスギアを１枚、城を１枚、手札に加えてもよい。残りを好きな順序で自分の山札の一番下に置く。': cast({
    type: 'lookAtTop',
    count: 4,
    pickCount: 1,
    pickFilter: creature,
    pickTo: 'hand',
    more: [{ cardType: 'spell' } as CardFilter, { typeLabelIncludes: 'クロスギア' }, { typeLabelIncludes: '城' }].map((pickFilter) => ({ pickCount: 1, pickFilter, pickTo: 'hand' as const })),
    restTo: 'deckBottom',
  }),
  '自分のマナゾーンに水のカードがなければ、このクリーチャーを破壊する。': { keywords: { destroyIf: count({ zone: 'mana', filter: { civilization: 'water' } }, '==', 0) } },
  '自分の手札の枚数を数え、それを自分の山札の一番下に好きな順序で置く。その後、その枚数より１枚多くカードを引く。': cast(mv(mine('hand', 'all'), 'deckBottom'), { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 1 }] }, { type: 'draw', count: 1 }),
  'このクリーチャーがバトルゾーンに出た時、自分のクリーチャーを１体選ぶ。そのターン、そのクリーチャーはシールドをさらにひとつブレイクする。': enter({ type: 'grantKeyword', target: own(1), keywords: { extraBreak: 1 } }),
  '次のうちいずれかひとつを選ぶ。 ▼自分の超次元ゾーンから好きな数のサイキック・クリーチャーをコストの合計が５以下になるように選び、バトルゾーンに出す。  ▼闇のコスト７以下のサイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出す。': cast(one(['コストの合計が５以下のサイキック', [mv(mine('hyperspatial', 99, psychic, { upTo: true, maxTotalCost: 5 }), 'battle')]], ['闇のコスト７以下を１体', [fromHyper({ ...psychic, civilization: 'darkness', maxCost: 7 })]])),
  '自分のドラゴンの召喚コストを１、コマンドの召喚コストを１少なくしてもよい。ただし、コストは０以下にならない。': statics(...['ドラゴン', 'コマンド'].map((race): StaticAbility => ({ type: 'costMod', amount: -1, appliesTo: { owner: 'self', filter: { ...creature, race } } }))),
  'カードに能力が書かれていないクリーチャーを召喚した時、カードを１枚引いてもよい。': on({ when: 'onOtherSummon', who: 'self', filter: { ...creature, vanilla: true }, condition: { type: 'entry', summoned: true }, optional: true, effects: [{ type: 'draw', count: 1 }] }),
  'このクリーチャーが自分の手札またはバトルゾーンにある時、自分のエグザイル・クリーチャーの持つ、エグザイル・クリーチャーをバトルゾーンに出せないようにする能力を無視する。': { keywords: { ignoreExileLock: true } },
  // 実物の手や未開封パックに重ねる進化：ゲームの中には進化元がないので、重ねずに出す
  'オレ進化―自分の手を手のひらを下にしてゲーム台の上置き、その上にこのクリーチャーを置く。その手がゲーム台を離れた時、または、このカードがゲーム台に直接触れた時、このカードを手札に戻す。': noBase,
  'パック進化―自分のデュエル・マスターズのREV未開封拡張パックをひとつ、バトルゾーンに出し、このクリーチャーをその上に置く。': noBase,
  'エイジ・ブレイカー': enter(one(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((k): [string, EffectDef[]] => [`${k}0代（シールドを${k}枚ブレイク）`, [forGood({ breaker: k })]]))),
  'このパズルが解けたら、このクリーチャーは□□□□されない。': on(claim('onSummon', 'パズルを解いた', forGood({ unblockable: true }))),
  '{Cat Souls}': {},
  '{Dog Souls}': {},
  '【W Souls】': {},
  'バトルゾーンにある自分のクリーチャーがこのクリーチャーだけなら、パワーを+2222する。': statics({ type: 'powerMod', amount: 2222, appliesTo: SELF, condition: count({ zone: 'battle', filter: creature }, '<=', 1) }),
  '自分の墓地にある火のドラゴン１体につき、このクリーチャーは「パワーアタッカー+5656」を得、シールドをさらに１枚ブレイクする。': statics({ type: 'powerMod', amount: 5656, attackingOnly: true, appliesTo: SELF, perCount: fireDragonGrave }, { type: 'breakerBonus', amount: 1, unit: 1, perCount: fireDragonGrave }),
  '自分のシールドがブレイクされる時、そのシールドを見る。手札に加えるかわりにそれを自分の墓地に置いてもよい。そうしたら、こうして墓地に置いたカードのいずれかと同じコストのハンター・サイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出す。': statics({ type: 'brokenToGraveSummon', filter: { ...psychic, race: 'ハンター' } }),
  'このクリーチャーがバトルゾーンに出た時、このクリーチャーのフレーバーテキストを読んでもよい。10秒以内で読めたら、そのターン、自分のクリーチャーすべてに「スピードアタッカー」を与える。': on(claim('onSummon', 'フレーバーテキストを10秒以内に読んだ', { type: 'turnStatic', static: { type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', filter: creature } } })),
  // 未開封の拡張パックはゲームの中にないので、ログに出すだけ
  '自分のデュエマREV未開封拡張パックを、相手に見せずに開ける。': cast({ type: 'announce', text: '未開封の拡張パックを開けた（実物で行ってください）' }),
  '開けた拡張パックの中からカードを１枚手札に加え、残りを相手に渡す。相手はその中から１枚選んで自身の手札に加え、残りを自分に戻す。パックのカードがなくなるまでこれを繰り返す。こうして手札に加えたカードは、各プレイヤーのカードとなる。': cast({ type: 'announce', text: 'パックのカードを交互に1枚ずつ手札に加える（実物で行ってください）' }),
  'このクリーチャーがシールドをブレイクした時またはバトルゾーンを離れた時、このクリーチャーの下に重ねた拡張パックを開け、その中から１枚を手札に加える。残りは自分のカードコレクションに加える。': on(...(['onBreak', 'onLeave'] as const).map((w): TriggeredAbility => ({ when: w, effects: [{ type: 'announce', text: '下に重ねた拡張パックを開け、1枚を手札に加える（実物で行ってください）' }] }))),
  '自分のシールドが５つ以上なら、自分の光のクリーチャーはバトルゾーンを離れない。': statics({ type: 'grantKeyword', keywords: { cannotLeave: true }, appliesTo: { owner: 'self', filter: { ...creature, civilization: 'light' } }, condition: count({ zone: 'shield' }, '>=', 5) }),
  'このクリーチャーが召喚されてバトルゾーンに出た時、自分のマナゾーンにある闇のカードと火のカードをすべてアンタップする。': on({ when: 'onSummon', condition: summoned, effects: [{ type: 'untap', target: mine('mana', 'all', { civilizations: ['darkness', 'fire'] }) }] }),
  '闇以外のクリーチャーは、バトルゾーンにタップして出る。': statics({ type: 'opponentEntersTapped', both: true, filter: { not: { civilization: 'darkness' } } }),
  // 負けそうな時に自分から負けを選ぶ能力：画面の「投了」と同じなので、何もしない
  '自分がゲームに負けそうな時、「うーむ、負けそうじゃ」と言いながら、自分の山札の上から３枚を見てもよい。そうしたら、自分はゲームに負ける。': {},
  '革命２―自分のシールドが２つ以下なら、自分の山札の上から１枚目を見る。そのカードを山札の一番下に置いてもよい。': cast(when(shieldsAtMost(2), [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'deckBottom', restTo: 'top' }])),
  'このウエポンをバトルゾーンに出した時またはこれを装備したクリーチャーが攻撃する時、自然のコスト５以下のクリーチャーを１体、自分のマナゾーンからバトルゾーンに出してもよい。': on({ when: 'onSummon', effects: [natureFromMana(5)] }, { when: 'onAttack', viaEquip: true, effects: [natureFromMana(5)] }),
  '龍解：自分のターンの終わりに、バトルゾーンにある自分のクリーチャーのコストの合計が20以上であれば、このドラグハートをフォートレス側に裏返してもよい。': on({ when: 'onTurnEnd', who: 'self', optional: true, condition: count({ zone: 'battle', filter: creature, sumCost: true }, '>=', 20), effects: [{ type: 'flipSelf', to: 'back' }] }),
  '龍解：自分のターンのはじめに、バトルゾーンにある自分のクリーチャーのコストの合計が30以上であれば、このドラグハートをクリーチャー側に裏返し、アンタップしてもよい。': on({ when: 'onTurnStart', who: 'self', optional: true, condition: count({ zone: 'battle', filter: creature, sumCost: true }, '>=', 30), effects: [{ type: 'flipSelf', to: 'back', untap: true }] }),
  'クリーチャーを自分の手札から召喚した時、自然のコスト５以下のクリーチャーを１体、自分のマナゾーンからバトルゾーンに出してもよい。': on({ when: 'onOtherSummon', who: 'self', filter: creature, condition: fromHandSummoned, effects: [natureFromMana(5)] }),
  '自分の手札からクリーチャーを召喚した時またはこのクリーチャーが攻撃する時、自然のクリーチャーを１体、自分のマナゾーンからバトルゾーンに出してもよい。': on({ when: 'onOtherSummon', who: 'self', filter: creature, condition: fromHandSummoned, effects: [natureFromMana()] }, { when: 'onAttack', effects: [natureFromMana()] }),
  'As you put this creature into the battle zone, you may put this creature on top of your head and say, "shichifukujin is coming!" If you do, let it fall from your head into the battle zone, and when it lands, put all your opponent\'s cards in the battle zone that this creature is touching into his graveyard.': on(claim('onSummon', 'カードを頭の上から落とした（触れている相手のカードを選ぶ）', mv({ ...foe(99), upTo: true, allCards: true }, 'graveyard'))),
  '龍解：自分のターンのはじめに、相手に500万デュ円をあげてもよい。そうしたら、相手のクリーチャーをすべてタップし、このドラグハートを裏返す。': on(claim('onTurnStart', '相手に500万デュ円をあげた', { type: 'tap', target: foe('all', creature) }, { type: 'flipSelf', to: 'back' })),
  '龍解：自分のターンの終わりに、相手は自分に100万デュ円をあげてもよい。あげなかったら、相手は自身の手札を１枚選んで捨て、自分はこのドラグハートを裏返す。': on({ when: 'onTurnEnd', who: 'self', effects: [{ type: 'chooseOne', chooser: 'opponent', options: [{ label: '100万デュ円をあげる', effects: [{ type: 'announce', text: '100万デュ円をあげた' }] }, { label: 'あげない（手札を1枚捨てる）', effects: [mv({ owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, 'graveyard'), { type: 'flipSelf', to: 'back' }] }] }] }),
  // QRコードの先の能力は公開が終わっているので、ログに出すだけ
  'このクリーチャーを召喚する時、右のコードを読み取り、能力を相手に見せてもよい。そうしたら、このクリーチャーにその能力を与える。{QR Code}': on(claim('onSummon', 'コードを読み取った（能力は実物で確認してください）')),
  'このクリーチャーがバトルゾーンに出た時、相手プレイヤーとジャンケンで勝敗を決める。自分が勝ったら、そのターン、このクリーチャーに「スピードアタッカー」を与える。': enter({ type: 'janken', win: [{ type: 'grantKeyword', target: 'self', keywords: { speedAttacker: true } }] }),
  'このクリーチャーがバトルする時、相手とジャンケンで勝敗を決める。自分が勝ったら、そのターン、このクリーチャーのパワーを+6000する。': on({ when: 'onOwnBattle', filter: { selfOnly: true }, effects: [{ type: 'janken', win: [{ type: 'powerMod', target: 'self', amount: 6000 }] }] }),
  '「デュエルジャッカー・ショー」がこの会場にいれば、このクリーチャーのパワーを+1000する。': on(claim('onSummon', '「デュエルジャッカー・ショー」が会場にいる', { type: 'powerMod', target: 'self', amount: 1000, untilLeave: true })),
  'イラストレーターの名前をひとつ言う。バトルゾーンにある自分のクリーチャーで、そのイラストレーターが絵を描いた１体につき、カードを２枚引いてもよい。': cast({ type: 'drawByIllustrator', draw: 2 }),
  'このクリーチャーがカード３枚でリンクしていれば、リンクしているゴッドは「Q・ブレイカー」を得、相手がクリーチャーを選ぶ時、選ばれない。': statics({ type: 'grantKeyword', keywords: { breaker: 4, untargetable: true }, appliesTo: SELF, condition: linked(3) }),
  'このクリーチャーが相手のクリーチャーとバトルする時、かわりに相手とジャンケンする。負けたプレイヤーは自身のバトルしているクリーチャーを破壊する。': { keywords: { battleInstead: [{ type: 'janken', win: [{ type: 'destroy', target: EVENT }], lose: [{ type: 'selfAction', action: 'destroy' }] }] } },
  '相手がジャンケンでグーを出した時、カードを１枚引いてもよい。': on({ when: 'onFoeRock', optional: true, effects: [{ type: 'draw', count: 1 }] }),
  '相手がクリーチャーを選ぶ時、その地域で風に関する注意報か警報が出ていれば、このクリーチャーを選べない。': on(claim('onSummon', '風に関する注意報か警報が出ている', forGood({ untargetable: true }))),
  'バトルゾーンにある自分の他のアウトレイジ犬１匹につき、このクリーチャーのパワーを+1111する。': statics({ type: 'powerMod', amount: 1111, appliesTo: SELF, perCount: { who: 'self', zone: 'battle', filter: { ...others, race: 'アウトレイジ犬' } } }),
  'S・バック-多色': { keywords: { sBackMulti: true } },
  'ダイナモ': { keywords: { dynamo: true } },
  '自分のグレートメカオーとキカイヒーローすべてに「スピードアタッカー」を与え、バトル中のパワーを+8000する。': statics({ type: 'grantKeyword', keywords: { speedAttacker: true, battlePower: 8000 }, appliesTo: { owner: 'self', filter: { ...creature, races: ['グレートメカオー', 'キカイヒーロー'] } } }),
  'このクリーチャーがバトルゾーンに出た時、カードを４枚引く。その後、自分の手札を相手に２枚見ないで選ばせ、好きな順序で山札の一番下に置く。': enter({ type: 'draw', count: 4 }, { type: 'foePicksMyHand', count: 2 }, mv(that('hand'), 'deckBottom')),
  'このクリーチャーがバトルに負けた時、自分の超次元ゾーンに戻す。': on({ when: 'onBattleLose', effects: [{ type: 'selfAction', action: 'hyperspatial' }] }),
  'このドラグハートをバトルゾーンに出した時、相手のクリーチャーを１体選んでもよい。そのクリーチャーとこれを装備したクリーチャーをバトルさせる。': enter({ type: 'fight', fighter: 'equipHost', target: { ...foe(1, creature), upTo: true } }),
  '龍解：自分のクリーチャーがバトルに勝った時、それがそのターン中、自分のクリーチャーがバトルに勝った２度目であれば、このドラグハートをクリーチャー側に裏返し、アンタップする。': on({ when: 'onOtherBattleWin', who: 'self', condition: { type: 'battleWinsThisTurn', count: 2 }, effects: [{ type: 'flipSelf', to: 'back', untap: true }] }),
  '各ターン、はじめて自分が攻撃された時、このクリーチャーとその攻撃クリーチャーをバトルさせてもよい。': on({ when: 'onOtherAttackPlayer', who: 'opponent', condition: { type: 'firstAttackOnMe' }, optional: true, effects: [{ type: 'fight', target: EVENT }] }),
  'バトルゾーンとマナゾーンにあるベリーレアとスーパーレアのカードをすべて、持ち主の手札に戻す。': cast(mv({ owner: 'any', zone: 'battle', extraZones: ['mana'], allCards: true, count: 'all', filter: { rarities: ['VR', 'SR'] } }, 'hand')),
  '自分の火のクリーチャーが攻撃中、自分の墓地にある火のカード１枚につき、そのクリーチャーのパワーを+1000する。': statics({ type: 'powerMod', amount: 1000, attackingOnly: true, appliesTo: { owner: 'self', filter: { ...creature, civilization: 'fire' } }, perCount: fireGrave }),
  '自分のクリーチャーが攻撃中、自分の墓地にある火のカード１枚につき、そのクリーチャーのパワーを+3000する。': statics({ type: 'powerMod', amount: 3000, attackingOnly: true, appliesTo: { owner: 'self', filter: creature }, perCount: fireGrave }),
  '龍解：自分のターンのはじめに、バトルゾーンと自分の墓地に自分の火のドラゴンが合計６体以上あれば、このドラグハートをクリーチャー側に裏返し、アンタップする。': on({ when: 'onTurnStart', who: 'self', condition: count({ zone: 'battle', extraZones: ['graveyard'], filter: { ...dragon, civilization: 'fire' } }, '>=', 6), effects: [{ type: 'flipSelf', to: 'back', untap: true }] }),
  '自分の山札の上から２枚を表向きにする。その中から、能力が書かれていないカードをすべてマナゾーンに置き、その後、残りを墓地に置く。': cast({ type: 'lookAtTop', count: 2, pickCount: 2, pickAll: true, pickFilter: { vanilla: true }, pickTo: 'mana', restTo: 'graveyard' }),
  '相手のクリーチャーが午後６時から午前８時の間にバトルゾーンに出た時、このクリーチャーはそのクリーチャーとバトルする。': on({ ...claim('onOtherSummon', 'いまは午後6時から午前8時の間', { type: 'fight', target: EVENT }), who: 'opponent' }),
  // ── DMR-21 ──
  '自分のターンのはじめに、バトルゾーンに自分のD２フィールドと、自分の同じ名前のクリーチャーが４体以上あれば、自分はゲームに勝つ。': on({ when: 'onTurnStart', who: 'self', condition: { type: 'and', conditions: [haveD2, { type: 'sameNameCount', min: 4 }] }, effects: [{ type: 'winGame' }] }),
  '呪文の効果によって、相手がバトルゾーンにあるクリーチャーを１体選ぶ時、自分のD２フィールドがバトルゾーンにあれば、自分のクリーチャーは選べない。': statics({ type: 'grantKeyword', keywords: { untargetableBySpellCost: 99 }, appliesTo: { owner: 'self', filter: creature }, condition: haveD2 }),
  'このクリーチャーがバトルゾーンに出た時、多色ではないカードが出るまで、自分の山札の上からカードを表向きにする。表向きにしたカードをすべて自分のマナゾーンに置く。': enter({ type: 'revealUntil', filter: { not: multi }, count: 1, to: 'mana', restTo: 'mana' }),
  'このクリーチャーが相手のシールドをひとつブレイクするたび、相手はかわりにそのシールドを表向きにする。その中にある呪文を１枚、コストを支払わずに自分が唱え、持ち主の墓地に置いてもよい。その後、相手はそのシールドを自身の手札に加える。': { keywords: { breakOpenSpell: true } },
  'このクリーチャーがバトルゾーンに出た時、相手のクリーチャーを１体選ぶ。相手はそれを破壊してもよい。相手が破壊しなかったら、相手のクリーチャーをすべて持ち主の手札に戻す。': enter(
    { type: 'choose', target: foe(1, creature) },
    { type: 'ifChosen', then: [{ type: 'chooseOne', chooser: 'opponent', options: [{ label: '選ばれたクリーチャーを破壊する', effects: [{ type: 'destroy', target: that('battle') }] }, { label: '破壊しない（クリーチャーがすべて手札に戻る）', effects: [mv(foe('all', creature), 'hand')] }] }] },
  ),
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにする。それがD２フィールド、イニシャルズ、あるいはソニック・コマンドなら、自分の手札に加える。バトルゾーンに自分のD２フィールドがあれば、そのカードを手札に加えるかわりにバトルゾーンに出してもよい。': on({
    when: 'onAttack',
    effects: [
      revealTop({ anyOf: [d2, { races: ['イニシャルズ', 'ソニック・コマンド'] }] }, 'none', 'top'),
      { type: 'ifChosen', then: [when(haveD2, [one(['バトルゾーンに出す', [mv(that('deck'), 'battle')]], ['手札に加える', [mv(that('deck'), 'hand')]])], [mv(that('deck'), 'hand')])] },
    ],
  }),
  'このクリーチャーがバトルゾーンを離れる時にアンタップしていたら、離れるかわりにとどまる。': { replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'stay', condition: { type: 'not', condition: { type: 'selfTapped' } } }] },
  '自分の他のクリーチャーを召喚した時、そのクリーチャーを破壊してもよい。そうしたら、自分の山札の上から１枚目を表向きにする。それが、破壊したクリーチャーと同じ文明を持つクリーチャーなら、バトルゾーンに出す。そうでなければ、自分の手札に加える。': on({
    when: 'onOtherSummon',
    who: 'self',
    condition: { type: 'entry', summoned: true },
    optional: true,
    effects: [{ type: 'destroy', target: { ...EVENT, remember: true } }, { type: 'ifChosen', then: [revealTop({ ...creature, refCivs: true }, 'battle', 'hand')] }],
  }),
  'このクリーチャーの召喚コストを支払う時、かわりに自分のクリーチャーを１体破壊し、自分の山札の上から１枚目を墓地に置き、自分の手札を１枚捨ててもよい。': {
    altPlays: [{ name: 'クリーチャー・山札・手札で召喚', cost: 0, civilizations: [], condition: { type: 'and', conditions: [count({ zone: 'battle', filter: creature }, '>=', 1), count({ zone: 'hand' }, '>=', 2)] }, payFirst: [{ type: 'destroy', target: own(1) }, { type: 'deckTopTo', count: 1, to: 'graveyard' }, mv(mine('hand', 1, { excludeSelf: true }), 'graveyard')] }],
  },
  'このクリーチャーが召喚によってバトルゾーンに出た時、このクリーチャーと同じ名前のクリーチャーをすべて、自分の墓地からバトルゾーンに出す。': on({ when: 'onSummon', condition: summoned, effects: [mv(mine('graveyard', 'all', { ...creature, nameEquals: '暗黒鎧 ダースシスK' }), 'battle')] }),
  'このクリーチャーがバトルゾーンに出た時または攻撃する時、自分の山札の上から１枚目を表向きにし、それを手札に加える。それがクリーチャーなら、それよりパワーの小さい相手のクリーチャーを１体、破壊する。': enterOrAttack({ effects: [revealTop(undefined, 'hand', 'top'), when({ type: 'chosenMatches', filter: creature }, [{ type: 'destroy', target: foe(1, { ...creature, ltPowerOfChosen: true }) }])] }),
  '自分のマナゾーンにあるコスト１のクリーチャーを召喚してもよい。': statics({ type: 'summonFromZone', zone: 'mana', filter: { ...creature, minCost: 1, maxCost: 1 } }),
  '自分のD２フィールドがバトルゾーンにあれば、バトルゾーンにある自分の他の自然のクリーチャー１体につき、このクリーチャーはパワーを+6000され、シールドをさらにひとつブレイクする。': statics(
    { type: 'powerMod', amount: 6000, appliesTo: SELF, perCount: { who: 'self', zone: 'battle', filter: { ...others, civilization: 'nature' } }, condition: haveD2 },
    { type: 'breakerBonus', amount: 1, unit: 1, perCount: { who: 'self', zone: 'battle', filter: { ...others, civilization: 'nature' } }, condition: haveD2 },
  ),
  '相手のクリーチャーはすべて、シールドをひとつ少なくブレイクする。': statics({ type: 'grantKeyword', keywords: { lessBreak: 1 }, appliesTo: { owner: 'opponent', filter: creature } }),
  '自分の多色カードをマナゾーンに置いた時、そのカードをアンタップする。': on({ when: 'onManaPut', who: 'self', filter: multi, effects: [{ type: 'untap', target: { ...EVENT, zone: 'mana' } }] }),
  '相手の呪文の効果またはクリーチャーの能力によって、このクリーチャーを手札から捨てる時、墓地に置くかわりにバトルゾーンに置いてもよい。': { keywords: { discardToBattle: 'may', discardToBattleCause: 'opponentEffect' } },
  '相手がバトルゾーンにあるクリーチャーを選ぶ時、自分の多色クリーチャーは選べない。': statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: { owner: 'self', filter: { ...creature, ...multi } } }),
  '自分のクリーチャーすべてに「エスケープ」を与える。': statics({ type: 'grantKeyword', keywords: { escape: true }, appliesTo: { owner: 'self', filter: creature } }),
  'Dスイッチ：自分のターンの終わりに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、自分の手札を２枚まで裏向きのまま、新しいシールドとして自分のシールドゾーンに置いてもよい。': on(dSwitchEnd(mv(mine('hand', 2, undefined, { upTo: true }), 'shield'))),
  'バトルゾーンに自分のクリーチャーが３体以上あれば、このクリーチャーはブロックされず、このクリーチャーが攻撃する時カードを２枚引き、相手がバトルゾーンにあるクリーチャーを選ぶ時このクリーチャーは選べない。': {
    statics: [{ type: 'grantKeyword', keywords: { unblockable: true, untargetable: true }, appliesTo: SELF, condition: count({ zone: 'battle', filter: creature }, '>=', 3) }],
    abilities: [{ when: 'onAttack', condition: count({ zone: 'battle', filter: creature }, '>=', 3), effects: [{ type: 'draw', count: 2 }] }],
  },
  '自分のクリーチャーがバトルゾーンに出た時、カードを１枚引いてもよい。': on({ when: 'onOtherSummon', who: 'self', filter: creature, optional: true, effects: [{ type: 'draw', count: 1 }] }),
  'Dスイッチ：自分のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、バトルゾーンにある自分のクリーチャー１体につき同じコストのクリーチャーを１体、自分の手札からバトルゾーンに出す。': on(dSwitch({ type: 'putPerOwnCost' })),
  'Dスイッチ：自分のターンの終わりに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、そのターン中に破壊された自分のクリーチャーをすべて、墓地からバトルゾーンに戻してもよい。': on(dSwitchEnd(mv(mine('graveyard', 'all', { ...creature, destroyedThisTurn: true }), 'battle'))),
  '自分のクリーチャーがバトルに勝った時、そのクリーチャーは相手のシールドをひとつブレイクしてもよい。': on({ when: 'onOtherBattleWin', who: 'self', optional: true, effects: [{ type: 'breakShields', count: 1, eventBreaker: true }] }),
  'Dスイッチ：自分のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、そのターン、相手のクリーチャーすべてはアンタップしていても攻撃される。': on(dSwitch({ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { attackableUntapped: true }, appliesTo: { owner: 'opponent', filter: creature } } })),
  'このクリーチャーがバトルゾーンに出た時、自分のマナゾーンにあるドリームメイトとジャイアントをすべてアンタップする。': enter({ type: 'untap', target: mine('mana', 'all', { races: ['ドリームメイト', 'ジャイアント'] }) }),
  '自分の他の、コスト７以上のジャイアントはすべて、パワーを+5000され、シールドをさらにひとつブレイクする。': statics(
    { type: 'powerMod', amount: 5000, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, race: 'ジャイアント', minCost: 7 } } },
    { type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, race: 'ジャイアント', minCost: 7 } } },
  ),
  'このクリーチャーが破壊された時、または、自分のシールドがブレイクされた時にこのクリーチャーがタップしていれば、そのターンの残りをとばす。': on({ when: 'onDestroyed', effects: [{ type: 'skipRestOfTurn' }] }, { when: 'onShieldBroken', who: 'self', condition: { type: 'selfTapped' }, effects: [{ type: 'skipRestOfTurn' }] }),
  '自分の山札の上から１枚目を表向きにする。それが光または自然の、進化ではないクリーチャーなら、バトルゾーンに出す。次の自分のターンのはじめまで、そのクリーチャーに「ブロッカー」を与える。次の自分のターンのはじめに、そのクリーチャーをマナゾーンに置く。この呪文を唱えた後、自分の墓地に置くかわりに山札に加えてシャッフルする。': {
    ...cast(revealTop({ ...creature, nonEvolution: true, civilizations: ['light', 'nature'] }, 'battle', 'top'), {
      type: 'ifChosen',
      then: [
        { type: 'grantKeyword', target: that('battle'), keywords: { blocker: true }, untilNextTurn: true },
        { type: 'atNextTurnStart', effects: [mv(that('battle'), 'mana')] },
      ],
    }),
    keywords: { spellToDeck: 'shuffle' },
  },
  'このクリーチャーがバトルゾーンに出た時、相手は、自分の墓地からクリーチャーを２体選んでもよい。相手がそうしたら、それらを自分の手札に戻す。相手がそうしなかったら、もしくはできなければ、カードを２枚引く。': enter(
    when(
      count({ zone: 'graveyard', filter: creature }, '>=', 2),
      [{ type: 'chooseOne', chooser: 'opponent', options: [{ label: '相手の墓地からクリーチャーを2体選んで手札に戻させる', effects: [mv(mine('graveyard', 2, creature, { chooser: 'opponent' }), 'hand')] }, { label: '選ばない（相手はカードを2枚引く）', effects: [{ type: 'draw', count: 2 }] }] }],
      [{ type: 'draw', count: 2 }],
    ),
  ),
  '自分の山札の上から２枚を表向きにする。その中の火のクリーチャー１体よりパワーの小さい相手のクリーチャーを１体破壊し、その中の自然のクリーチャーを１体自分のマナゾーンに置く。': cast(
    revealTop({ ...creature, civilization: 'fire' }, 'none', 'top', 2),
    { type: 'ifChosen', then: [{ type: 'destroy', target: foe(1, { ...creature, ltPowerOfChosen: true }) }] },
    revealTop({ ...creature, civilization: 'nature' }, 'mana', 'top', 2),
  ),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を墓地に置く。その後、D２フィールド１枚またはクリーチャーを１体、自分の墓地から手札に戻してもよい。': enter({ type: 'deckTopTo', count: 1, to: 'graveyard' }, mv(mine('graveyard', 1, { anyOf: [d2, creature] }, { upTo: true }), 'hand')),
  '自分のジャイアントの召喚コストは最大３少なくなる。ただし、コストは０以下にはならない。': statics({ type: 'costMod', amount: -3, appliesTo: { owner: 'self', filter: { ...creature, race: 'ジャイアント' } } }),
  'このターン、自分のクリーチャー１体はパワーを+5000され、シールドをさらにひとつブレイクする。': cast({ type: 'powerMod', target: own(1), amount: 5000 }, { type: 'grantKeyword', target: that('battle'), keywords: { extraBreak: 1 } }),
  'このクリーチャーがバトルゾーンに出た時、相手の「ブロッカー」を持つクリーチャーを１体、破壊する。その後、自分の自然のクリーチャーがバトルゾーンにあれば、相手の「ブロッカー」を持つクリーチャーをもう１体、破壊する。': enter({ type: 'destroy', target: foe(1, { ...creature, hasKeyword: 'blocker' }) }, when(haveCiv('nature'), [{ type: 'destroy', target: foe(1, { ...creature, hasKeyword: 'blocker' }) }])),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を見る。その中から、光と自然を文明に持つクリーチャーを１体選び、相手に見せてから自分の手札に加えてもよい。その後、残りを好きな順序で自分の山札の一番下に置く。': enter({ type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: { ...creature, ...both('light', 'nature') }, pickTo: 'hand', restTo: 'deckBottom' }),
  '自分のマナゾーンにあるカードの枚数よりコストが小さい相手のクリーチャーは、バトルゾーンにタップして置く。': statics({ type: 'opponentEntersTapped', filter: { costBelowCount: { who: 'self', zone: 'mana' } } }),
  // ── DMR-20 ──
  '革命２―自分のシールドが２つ以下なら、自分の手札に加える、光のクリーチャーでコスト９のシールドカードすべてに「S・トリガー」を与える。': statics({ type: 'shieldTriggerGrant', filter: { ...creature, civilization: 'light', minCost: 9, maxCost: 9 }, condition: shieldsAtMost(2) }),
  'このクリーチャーがバトルゾーンに出た時、相手のクリーチャーを１体選び、持ち主の手札に戻してもよい。このクリーチャーの下にカードが３枚以上重ねてあれば、相手のクリーチャーを１体のかわりに３体まで選び、持ち主の手札に戻す。': enter(when(threeUnder, [mv({ ...foe(3, creature), upTo: true }, 'hand')], [mv({ ...foe(1, creature), upTo: true }, 'hand')])),
  'このクリーチャーが召喚されてバトルゾーンに出た時、自分の山札の上から７枚を墓地に置く。その中から、コスト７以下の水のカードを好きな数、コストを支払わずに使ってもよい。こうして７枚すべてを使った場合、自分はゲームに勝つ。': on({
    when: 'onSummon',
    condition: summoned,
    effects: [
      { type: 'deckTopTo', count: 7, to: 'graveyard' },
      { type: 'choose', target: { ...that('graveyard'), refPick: true, remember: true, count: 7, upTo: true, filter: { civilization: 'water', maxCost: 7 } } },
      { type: 'ifChosen', min: 7, then: [{ type: 'playFree', target: that('graveyard') }, { type: 'winGame' }], else: [{ type: 'playFree', target: that('graveyard') }] },
    ],
  }),
  'このクリーチャーが破壊される時、かわりにその下に重ねたカードを３枚、自分の墓地に置いてもよい。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'effects', optional: true, condition: threeUnder, effects: [{ type: 'discardUnder', count: 3 }] }] },
  'このクリーチャーがバトルゾーンに出た時または攻撃する時、自分の山札の上から１枚目を墓地に置く。それが闇のクリーチャーなら、相手のアンタップしているクリーチャーを１体破壊し、破壊したクリーチャーよりコストが小さい進化ではないクリーチャーを１体、自分の墓地からバトルゾーンに出してもよい。': enterOrAttack({
    effects: [
      { type: 'deckTopTo', count: 1, to: 'graveyard' },
      when({ type: 'chosenMatches', filter: { ...creature, civilization: 'darkness' } }, [
        { type: 'destroy', target: foe(1, { ...creature, untapped: true }) },
        { type: 'ifChosen', then: [mv(mine('graveyard', 1, { ...creature, nonEvolution: true, refCost: 'lt' }, { upTo: true }), 'battle')] },
      ]),
    ],
  }),
  '革命２―自分のシールドが２つ以下なら、自分の他の火のクリーチャーのパワーは+6000され、シールドをさらにひとつブレイクする。': statics(
    { type: 'powerMod', amount: 6000, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, civilization: 'fire' } }, condition: shieldsAtMost(2) },
    { type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, civilization: 'fire' } }, condition: shieldsAtMost(2) },
  ),
  'バトルゾーンにある自分のカードを、すべての文明のカードとして扱う。': statics({ type: 'ownAllCivs' }),
  '革命２―自分のシールドが２つ以下なら、自分のクリーチャーの召喚コストを５少なくしてもよい。ただし、コストは０以下にならない。': statics({ type: 'costMod', amount: -5, appliesTo: { owner: 'self', filter: creature }, condition: shieldsAtMost(2) }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目をマナゾーンに置く。このクリーチャーの下にカードが３枚以上重ねてあれば、かわりに自分の山札の上から５枚まで、マナゾーンに置く。': enter(when(threeUnder, [{ type: 'deckTopTo', count: 5, upTo: true, to: 'mana' }], [{ type: 'deckTopTo', count: 1, to: 'mana' }])),
  '自分の水のクリーチャーはすべて、種族にマジック・コマンドを追加する。': statics({ type: 'addRace', civilization: 'water', race: 'マジック・コマンド' }),
  '相手のターン中にこのクリーチャーが破壊される時、かわりに相手はカードを５枚引き、そのターン、このクリーチャーのパワーを+5000する。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'effects', condition: { type: 'opponentTurn' }, effects: [{ type: 'draw', count: 5, who: 'opponent' }, { type: 'powerMod', target: 'self', amount: 5000 }] }] },
  '自分の墓地にあるカードが13枚より少なければ、このクリーチャーはアンタップされない。': statics({ type: 'grantKeyword', keywords: { noUntap: true }, appliesTo: SELF, condition: count({ zone: 'graveyard' }, '<=', 12) }),
  'このクリーチャーがアンタップする時、自分の墓地にあるカードをすべて山札に加えてシャッフルする。': on({ when: 'onUntap', effects: [{ type: 'graveyardToDeck' }] }),
  'いずれかのプレイヤーのシールドが２つ以下なら、自分のターン中にクリーチャーを１体、自分のマナゾーンから召喚してもよい。': statics({ type: 'summonFromZone', zone: 'mana', filter: creature, oncePerTurn: true, condition: { type: 'or', conditions: [shieldsAtMost(2), { type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '<=', right: 2 }] } }),
  'マナ武装 ３―このクリーチャーがバトルゾーンに出た時、自分のマナゾーンに水のカードが３枚以上あれば、相手のクリーチャーを２体まで選ぶ。次の自分のターンのはじめまで、それらのクリーチャーは攻撃もブロックもできない。': on({ when: 'onSummon', condition: count({ zone: 'mana', filter: { civilization: 'water' } }, '>=', 3), effects: [{ type: 'grantKeyword', target: { ...foe(2, creature), upTo: true }, keywords: untilNext, untilNextTurn: true }] }),
  '相手は進化ではないクリーチャーを好きな数、自身の手札からバトルゾーンに出してもよい。その後、自分は、その中でコストが一番大きいクリーチャー以上のコストを持つクリーチャーを１体、手札からコストを支払わずに召喚してもよい。': cast(
    { type: 'opponentMay', noAsk: true, effects: [mv(mine('hand', 99, { ...creature, nonEvolution: true }, { upTo: true }), 'battle')] },
    { type: 'ifChosen', then: [{ type: 'playFromHandFree', filter: { ...creature, geMaxCostOfChosen: true } }], else: [{ type: 'playFromHandFree', filter: creature }] },
  ),
  '相手のクリーチャーを１体選び、持ち主の手札に戻す。バトルゾーンに自分の???かジ・アンサーが合計２体以上あれば、相手のクリーチャー１体のかわりにすべてを持ち主の手札に戻す。': cast(when(count({ zone: 'battle', filter: { ...creature, races: ['???', 'ジ・アンサー'] } }, '>=', 2), [mv(foe('all', creature), 'hand')], [mv(foe(1, creature), 'hand')])),
  'このクリーチャーがバトルゾーンに出た時、相手のパワー5000以下のクリーチャーを１体、破壊する。このクリーチャーの下にカードが３枚以上重ねてあれば、かわりに相手のクリーチャーをパワーの合計が8000以下になるよう好きな数選び、破壊する。': enter(when(threeUnder, [{ type: 'destroy', target: { ...foe(99, creature), upTo: true, maxTotalPower: 8000 } }], [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 5000 }) }])),
  '自分の光のクリーチャーがブロックした時または攻撃された時、手札にあるこのクリーチャーをそのクリーチャーの上に置いてもよい。': { handTriggers: [{ when: 'ownBlockOrAttacked', filter: { ...creature, civilization: 'light' }, effects: [{ type: 'putSelfOnto', filter: creature, event: true }], cutIn: '進化' }] },
  'マナ武装 ３―このクリーチャーが破壊される時、自分のマナゾーンに水のカードが３枚以上あれば、カードを１枚引いてもよい。': on({ when: 'onDestroyed', optional: true, condition: count({ zone: 'mana', filter: { civilization: 'water' } }, '>=', 3), effects: [{ type: 'draw', count: 1 }] }),
  'このクリーチャーがバトルゾーンに出た時、自分のアンタップしているクリーチャーを１体、このクリーチャーの下に重ねてもよい。そうしたら、このターンにこのクリーチャーがする最初の攻撃の終わりに、このクリーチャーをアンタップする。': enter(mv(mine('battle', 1, { ...others, untapped: true }, { upTo: true }), 'under'), { type: 'ifChosen', then: [{ type: 'grantKeyword', target: 'self', keywords: { untapAtFirstAttackEnd: true } }] }),
  '相手が、クリーチャーによる攻撃以外の方法でゲームに勝つ時、かわりに自分の手札にあるこのカードを捨ててもよい。': { replacements: [{ event: 'loseFromHand', subject: 'anyOwn', instead: 'discardSelf', optional: true, exceptAttack: true }] },
  'マナ武装 ３―このクリーチャーが破壊される時、自分のマナゾーンに光のカードが３枚以上あれば、かわりにこのクリーチャーを裏向きにし、新しいシールドとして自分のシールドゾーンに加えてもよい。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'toShield', optional: true, condition: count({ zone: 'mana', filter: { civilization: 'light' } }, '>=', 3) }] },
  '自分のクリーチャーの数が自分のシールドの数以上なら、このクリーチャーに「シールド・セイバー」を与える。': statics({ type: 'grantKeyword', keywords: { shieldSaver: true }, appliesTo: SELF, condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: creature }, op: '>=', right: { who: 'self', zone: 'shield' } } }),
  '自分のクリーチャーが攻撃する時、それがそのターンはじめての攻撃であれば、いずれかのシールドゾーンからシールドをひとつ選んで見る。': on(...(['onAttack', 'onOtherAttack'] as const).map((w): TriggeredAbility => ({ when: w, who: 'self', condition: { type: 'firstAttackThisTurn' }, effects: [{ type: 'choose', reveal: true, target: { owner: 'any', zone: 'shield', count: 1 } }] }))),
  'このクリーチャーが破壊される時、かわりに《宇宙 トーパス》を１体、自分の手札からバトルゾーンに出してもよい。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'effects', optional: true, condition: count({ zone: 'hand', filter: { nameIncludes: '宇宙 トーパス' } }, '>=', 1), effects: [mv(mine('hand', 1, { nameIncludes: '宇宙 トーパス' }), 'battle')] }] },
  '相手が、自身のマナゾーンにあるカードの枚数より大きいコストを持つクリーチャーをバトルゾーンに出す時、相手はかわりにそのクリーチャーをマナゾーンに置く。': statics({ type: 'enterInstead', who: 'opponent', filter: { ...creature, costAboveOwnerMana: true }, to: 'mana' }),
  'このクリーチャーが召喚されてバトルゾーンに出た時、相手は自身のクリーチャーをすべて山札に加えてシャッフルする。相手がこうして６体以上山札に加えたなら、自分はゲームに勝つ。': on({ when: 'onSummon', condition: summoned, effects: [mv(foe('all', creature), 'deckBottom'), { type: 'shuffleDeck', who: 'opponent' }, { type: 'ifChosen', min: 6, then: [{ type: 'winGame' }] }] }),
  // ── DMX-26 ──
  '自分のドラゴンが攻撃またはブロックした時、自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに加えてもよい。': on(
    ...(['onAttack', 'onOtherAttack', 'onBlock', 'onOtherBlock'] as const).map((when): TriggeredAbility => ({ when, who: 'self', filter: dragon, optional: true, effects: [topToShield] })),
  ),
  '光以外の呪文によって相手がクリーチャーを選ぶ時、このクリーチャーは選べない。': { keywords: { untargetableBySpellNotCiv: 'light' } },
  '闇以外のクリーチャーは、バトルゾーンに出す時タップして置く。': statics({ type: 'opponentEntersTapped', both: true, filter: { not: { civilization: 'darkness' } } }),
  // 自身もドラゴンなので、自身が破壊された時にも使える
  '自分のドラゴンが破壊された時、このクリーチャーが自分の墓地にあれば、このクリーチャーを自分の墓地から手札に戻してもよい。': on(
    { when: 'onOtherDestroyed', who: 'self', filter: dragon, fromGrave: true, optional: true, effects: [{ type: 'move', target: selfInGrave, to: 'hand' }] },
    { when: 'onDestroyed', optional: true, effects: [{ type: 'move', target: selfInGrave, to: 'hand' }] },
  ),
  'マナ武装 ７：このクリーチャーが攻撃する時、自分のマナゾーンに火のカードが７枚以上あれば、次のうちいずれか１つを選ぶ▶コスト６以下のウエポンではないカードを１枚、自分の超次元ゾーンからバトルゾーンに出す。▶このクリーチャーにウエポンが１枚も装備されていなければ、コスト６以下のウエポンを１枚、自分の超次元ゾーンからバトルゾーンに出す。': on({
    when: 'onAttack',
    condition: count({ zone: 'mana', filter: { civilization: 'fire' } }, '>=', 7),
    effects: [
      {
        type: 'chooseOne',
        options: [
          { label: 'ウエポンではないカードを出す', effects: [fromHyper({ maxCost: 6, not: weapon })] },
          { label: 'ウエポンを出す', effects: [{ type: 'conditional', condition: { type: 'not', condition: { type: 'selfHasWeapon' } }, then: [fromHyper({ ...weapon, maxCost: 6 })] }] },
        ],
      },
    ],
  }),
  'マナ武装 ７：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンに火のカードが７枚以上あれば、《怒英雄 ガイムソウ》以外の進化ではない火のクリーチャーを１体、自分の手札からバトルゾーンに出してもよい。そのクリーチャーに「スピードアタッカー」を与え、ターンの終わりにバトルゾーンから自分の手札に戻す。': on({
    when: 'onSummon',
    condition: count({ zone: 'mana', filter: { civilization: 'fire' } }, '>=', 7),
    optional: true,
    effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { ...creature, nonEvolution: true, civilization: 'fire', not: { nameEquals: '怒英雄 ガイムソウ' } } }, to: 'battle', grant: { keywords: { speedAttacker: true } }, endOfTurn: 'hand' }],
  }),
  '多色マナ武装 ５：このカードが自分の手札にあり、自分のマナゾーンにカードが５枚以上あって５文明が揃っていれば、このクリーチャーに「スーパーS・バック」を与える。': { keywords: { superSBackArmed: true } },
  'このクリーチャーがバトルゾーンに出た時、バトルゾーンに自分の他のドラゴンがあれば、自分の山札の上から１枚目をマナゾーンに置く。自分のドラゴンが他に１体もなければ、このクリーチャーをマナゾーンに置く。': enter({
    type: 'conditional',
    condition: count({ zone: 'battle', filter: { ...dragon, excludeSelf: true } }, '>=', 1),
    then: [{ type: 'addManaFromDeck', count: 1 }],
    else: [{ type: 'selfAction', action: 'mana' }],
  }),
  // 見せたカードは山札の上に残り、この呪文を加えてシャッフルする（次の行）
  '自分の山札の上から４枚を見せ、その中から火のクリーチャーを１体選ぶ。そのクリーチャー以下のパワーを持つ相手のクリーチャーを１体破壊する。': cast(
    { type: 'lookAtTop', count: 4, pickCount: 1, mustPick: true, pickFilter: { ...creature, civilization: 'fire' }, pickTo: 'none', restTo: 'top' },
    { type: 'ifChosen', then: [{ type: 'destroy', target: { ...foe(1, creature), maxPowerOfChosen: true } }] },
  ),
  'この呪文を唱えた後、墓地に置くかわりに自分の山札に加えてシャッフルする。': { keywords: { spellToDeck: 'shuffle' } },
  '相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーを-_3000する。（パワー０以下のクリーチャーは破壊される）': cast({ type: 'powerMod', target: foe(1, creature), amount: -3000 }),
  '自分のマナゾーンにあるドラゴン１体につき、自分の山札の上から１枚を見る。その中からコスト８以下の進化ではないドラゴンを１体、バトルゾーンに出してもよい。残りを好きな順序で自分の山札の一番下に置く。': cast({
    type: 'lookAtTop',
    count: 0,
    countOf: { who: 'self', zone: 'mana', filter: dragon },
    pickCount: 1,
    pickFilter: { ...dragon, ...creature, maxCost: 8, nonEvolution: true },
    pickTo: 'battle',
    restTo: 'deckBottom',
  }),
  'リベンジ・チャンス：各ターンの終わりに、相手がそのターン、クリーチャーを１体、自身の超次元ゾーンからバトルゾーンに出していたら、このクリーチャーをコストを支払わずに召喚してもよい。': {
    handTriggers: [{ when: 'anyTurnEnd', condition: { type: 'turnTally', what: 'fromHyper', who: 'opponent', min: 1 } }],
  },
  '自分のターンのはじめに、このクリーチャーが自分の墓地にあれば、自分のクリーチャーを１体破壊してもよい。そうしたら、このクリーチャーをバトルゾーンに出す。': on({
    when: 'onTurnStart',
    fromGrave: true,
    optional: true,
    effects: [
      { type: 'destroy', target: { owner: 'self', zone: 'battle', count: 1, filter: creature } },
      { type: 'ifChosen', then: [{ type: 'move', target: selfInGrave, to: 'battle' }] },
    ],
  }),
  'ドラゴンだけが、このクリーチャーを攻撃できる。': { keywords: { attackedOnlyByRace: 'ドラゴン' } },
  'すべてのプレイヤーが幸せに包まれる。': { keywords: {}, note: '結婚してくれやぁ!!：ゲームの処理はない' },
  // 「人生の勝者」はゲームの勝敗ではない
  '幸せスイッチ：自分のターンの終わりに、この幸せのフィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、相手にプロポーズする。相手がOKしたら、両プレイヤーは人生の勝者となる。': on({
    when: 'onTurnEnd',
    dSwitch: true,
    optional: true,
    effects: [{ type: 'dSwitchFlip' }, { type: 'announce', text: '相手にプロポーズした' }, { type: 'opponentMay', effects: [{ type: 'announce', text: '両プレイヤーは人生の勝者となった' }] }],
  }),
  '相手プレイヤーに握手を求める。': cast({ type: 'announce', text: '相手プレイヤーに握手を求めた' }),
  '相手クリーチャーが攻撃してブロックされなかった時、攻撃の後、そのターンを終了する。': on({ when: 'onFoeUnblocked', effects: [{ type: 'afterAttack', effects: [{ type: 'skipRestOfTurn' }] }] }),
  '相手の呪文またはクリーチャーの能力によって、このクリーチャーを自分の手札から捨てる時、墓地に置くかわりにバトルゾーンに出してもよい。': { keywords: { discardToBattle: 'may', discardToBattleCause: 'opponentEffect' } },
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を表向きにする。その中からヒューマノイド爆とコマンド・ドラゴンをすべて自分の手札に加え、残りを好きな順序で自分の山札の一番下に置く。': enter({
    type: 'lookAtTop',
    count: 3,
    pickCount: 3,
    pickAll: true,
    mustPick: true,
    pickFilter: { races: ['ヒューマノイド爆', 'コマンド・ドラゴン'] },
    pickTo: 'hand',
    restTo: 'deckBottom',
  }),
  '自分の他のカレーパンすべてのパワーは+3000され、シールドをさらに１つブレイクする。': statics(
    { type: 'powerMod', amount: 3000, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, race: 'カレーパン' } } },
    { type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, race: 'カレーパン' } } },
  ),
  'これを装備したクリーチャーが各ターンはじめてタップした時、アンタップする。': on({
    when: 'onTap',
    viaEquip: true,
    condition: { type: 'selfFirstTap', host: true },
    effects: [{ type: 'untap', target: { owner: 'any', zone: 'battle', count: 1, ref: 'event' } }],
  }),
  '龍解：自分のターンの終わりに、そのターン、これを装備したクリーチャーが２度攻撃していたら、このドラグハートをクリーチャー側に裏返し、アンタップする。': on({
    when: 'onTurnEnd',
    who: 'self',
    condition: { type: 'selfAttackCount', min: 2, host: true },
    effects: [solve],
  }),
  '龍解：相手の呪文の効果またはクリーチャーの能力によって、これを装備したクリーチャーがバトルゾーンを離れる時、離れるかわりにこのドラグハートをクリーチャー側に裏返し、アンタップする。': {
    replacements: [{ event: 'leaveBattle', subject: 'equipped', instead: 'awakenSelf', byOpponentEffect: true }],
  },
  // 発動しなくても「はじめて攻撃する時」は1度だけ（条件はその時に見る）
  '龍マナ武装 ５：各ターン、このクリーチャーがはじめて攻撃する時、自分のマナゾーンに火のドラゴンが５体以上あれば、攻撃の後、このクリーチャーをアンタップする。': on({
    when: 'onAttack',
    oncePerTurn: true,
    condition: count({ zone: 'mana', filter: { ...dragon, civilization: 'fire' } }, '>=', 5),
    effects: [{ type: 'afterAttack', effects: [{ type: 'selfAction', action: 'untap' }] }],
  }),
  'これを装備したクリーチャーは「スピードアタッカー」を得、攻撃中は破壊されない。': statics(
    { type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', equipped: true } },
    { type: 'grantKeyword', keywords: { indestructible: true }, appliesTo: { owner: 'self', equipped: true, attacking: true } },
  ),
  'このクリーチャーがバトルゾーンに出た時、または自分のシールドの最後の１枚がブレイクされた時、バトルゾーンにある相手のクリーチャーをすべてタップする。次の相手のターンのはじめに、そのクリーチャーはアンタップされない。': on(
    { when: 'onSummon', effects: lastShieldTapAll },
    { when: 'onShieldBroken', who: 'self', condition: count({ zone: 'shield' }, '<=', 0), effects: lastShieldTapAll },
  ),
  '龍解：自分がカードを引いた時、それがそのターン引く５枚目のカードであれば、このドラグハートをクリーチャー側に裏返し、アンタップしてもよい。': on({
    when: 'onDraw',
    who: 'self',
    condition: count({ zone: 'hand', drawnThisTurn: true }, '==', 5),
    optional: true,
    effects: [solve],
  }),
  'このクリーチャーが各ターンはじめてタップした時、アンタップする。': untapFirstTap,
  'バトル中、このクリーチャーのパワーを、自分の墓地にある火のカード１枚につき+1000する。': statics({ type: 'powerMod', amount: 1000, battleOnly: true, appliesTo: self, perCount: { who: 'self', zone: 'graveyard', filter: { civilization: 'fire' } } }),
  // 裏面
  'このクリーチャーが龍解した時、各プレイヤーはバトルゾーン、手札、墓地にあるこのクリーチャー以外の自身のカードすべてを山札に加えてシャッフルする。': on({
    when: 'onAwaken',
    effects: [
      { type: 'move', target: { owner: 'any', zone: 'battle', extraZones: ['hand', 'graveyard'], count: 'all', allCards: true, filter: { excludeSelf: true } }, to: 'deckTop' },
      { type: 'shuffleDeck', both: true },
    ],
  }),
  'このクリーチャーがバトルゾーンを離れる時、タップしていれば、離れるかわりにとどまる。': { replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'stay', condition: { type: 'selfTapped' } }] },
  'このクリーチャーが攻撃する時、または相手がこのクリーチャーを選んだ時、コスト10以下のドラグハート・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出す。そのクリーチャーにそのターン、「スピードアタッカー」を与える。': on(
    ...(['onAttack', 'onTargeted'] as const).map((when): TriggeredAbility => ({ when, effects: [{ type: 'putDragheartCreature', maxCost: 10, keywords: { speedAttacker: true } }] })),
  ),
  '自分のターンのはじめに、自分の山札の上から５枚を見る。そのうちの１枚を山札の上に戻し、残りを好きな順序で山札の一番下に置く。その後、カードを１枚引いてもよい。': on({
    when: 'onTurnStart',
    effects: [{ type: 'lookAtTop', count: 5, pickCount: 1, mustPick: true, pickTo: 'deckTop', restTo: 'deckBottom' }, { type: 'draw', count: 1, upTo: true }],
  }),
  '自分のドラゴンが破壊される時、墓地に置くかわりに自分のマナゾーンに置く。': { replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: dragon, instead: 'toMana' }] },

  // ── DMX-25 ──
  'このクリーチャーが召喚によってバトルゾーンに出た時、カードを３枚引いてもよい。その後、手札を３枚まで裏向きにして、それぞれを新しいシールドとして自分のシールドゾーンに置く。': on({ when: 'onSummon', condition: summoned, effects: [may({ type: 'draw', count: 3 }), mv(mine('hand', 3, undefined, { upTo: true }), 'shield')] }),
  '各ターン、相手のクリーチャーがはじめて、１つ以上自分のシールドをブレイクした時、それらのシールドの光のカードすべてに「S・トリガー」を与える。': statics({ type: 'firstBreakLightTrigger' }),
  'このクリーチャーがバトルゾーンに出た時またはバトルゾーンを離れた時、相手とガチンコ・ジャッジする。自分が勝ったら、次のうちいずれか１つを選ぶ。▶{Victory Icon}（ビクトリー）を持つクリーチャーを１体、またはコスト10以上のクリーチャーを１体、自分の手札からバトルゾーンに出す。▶自分の山札を見る。その中から{Victory Icon}（ビクトリー）を持つクリーチャー１体、またはコスト10以上のクリーチャーを１体選び、相手に見せてから自分の手札に加える。その後、山札をシャッフルする。': on(
    ...(['onSummon', 'onLeave'] as const).map((w): TriggeredAbility => ({
      when: w,
      effects: [{ type: 'gachinko', then: [one(['手札から出す', [mv(mine('hand', 1, victory), 'battle')]], ['山札から手札に加える', [{ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: victory, pickTo: 'hand', restTo: 'shuffle' }]])] }],
    })),
  ),
  '誰も、サイキック・クリーチャーをバトルゾーンに出すことはできない。': statics({ type: 'cannotEnter', who: 'both', filter: psychic }),
  '進化：自分の、サイキック・クリーチャーではないドラゴン１体の上に置く。': { evolveSpec: { zones: ['battle'], count: 1, filter: { ...dragon, ...creature, typeLabelExcludes: 'サイキック' } } },
  'G・ゼロ：バトルゾーンに自分の、名前に《リュウセイ》とあるクリーチャーと《プリン》とあるクリーチャーがあれば、このクリーチャーをコストを支払わずに召喚してもよい。': {
    gZero: { type: 'and', conditions: ['リュウセイ', 'プリン'].map((x) => count({ zone: 'battle', filter: { ...creature, nameIncludes: x } }, '>=', 1)) },
  },
  'このクリーチャーがバトルする時、バトルするかわりに、相手クリーチャーを持ち主の手札に戻し、このクリーチャーをアンタップする。': { keywords: { battleBounce: true } },
  '相手がクリーチャーを召喚した時または呪文を唱えた時、このターン、相手のクリーチャーは、攻撃またはブロックできない。': on(
    { when: 'onOtherSummon', who: 'opponent', condition: { type: 'entry', summoned: true }, effects: foeFreeze },
    { when: 'onSpellCast', who: 'opponent', effects: foeFreeze },
  ),
  'このクリーチャーが相手プレイヤーを攻撃してブロックされなかった時、バトルゾーンに自分のドリームメイトが７体以上あれば、自分はゲームに勝つ。そうでなければ、その攻撃を中止する。': on({
    when: 'onUnblocked',
    effects: [when(count({ zone: 'battle', filter: { ...creature, race: 'ドリームメイト' } }, '>=', 7), [{ type: 'winGame' }], [{ type: 'cancelAttack' }])],
  }),
  'カードを５枚まで引く。その後、自分の手札を３枚、相手に見ないで選ばせ、それを相手に見せる。その中から好きな枚数のドラゴンをバトルゾーンに出してもよい。': cast(
    { type: 'draw', count: 5, upTo: true },
    { type: 'foePicksMyHand', count: 3 },
    mv(that('hand', { count: 3, upTo: true, refPick: true, filter: { ...dragon, ...creature } }), 'battle'),
  ),
  'このクリーチャーがバトルゾーンに出た時、カードを３枚引いてもよい。そうした場合、自分の手札を２枚、山札の一番上または一番下、もしくはその両方に好きな順序で置く。': on({
    when: 'onSummon',
    optional: true,
    effects: [
      { type: 'draw', count: 3 },
      one(['２枚とも山札の上', [mv(mine('hand', 2), 'deckTop')]], ['２枚とも山札の下', [mv(mine('hand', 2), 'deckBottom')]], ['１枚ずつ上と下', [mv(mine('hand', 1), 'deckTop'), mv(mine('hand', 1), 'deckBottom')]]),
    ],
  }),
  'このクリーチャーが覚醒リンクした時、好きな数のハンター・クリーチャーを、自分の超次元ゾーンまたはマナゾーンからバトルゾーンに出す。': on({
    when: 'onAwaken',
    effects: [mv(mine('hyperspatial', 99, { ...creature, race: 'ハンター' }, { upTo: true, extraZones: ['mana'] }), 'battle')],
  }),
  '自分のクリーチャーはすべて、種族にハンターとエイリアンを追加する。': statics({ type: 'addRace', race: 'ハンター' }, { type: 'addRace', race: 'エイリアン' }),
  'サイキック・クリーチャー以外のクリーチャーを１体選び、持ち主の手札に戻す。': cast(mv({ owner: 'any', zone: 'battle', count: 1, filter: { ...creature, typeLabelExcludes: 'サイキック' } }, 'hand')),
  'ガチンコ・ジャッジでこのクリーチャーを見せた時、またはこのクリーチャーがバトルゾーンに出た時、クリーチャーを１体選び、タップまたはアンタップする。': on(
    ...(['onGachinkoShown', 'onSummon'] as const).map((w): TriggeredAbility => ({ when: w, effects: [{ type: 'tapOrUntap', target: { owner: 'any', zone: 'battle', count: 1, filter: creature } }] })),
  ),
  'このクリーチャー、または自分の他のコスト７以上のクリーチャーをバトルゾーンに出した時、相手のパワー4000以下のクリーチャーを１体破壊する。': on(
    { when: 'onSummon', effects: [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 4000 }) }] },
    { when: 'onOtherSummon', who: 'self', filter: { ...creature, minCost: 7 }, effects: [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 4000 }) }] },
  ),
  '次のうちいずれか１つを選ぶ。▶自分の超次元ゾーンから好きな数のサイキック・クリーチャーをコストの合計が５以下になるように選び、バトルゾーンに出す。▶自然のコスト７以下のサイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出す。': cast(
    one(['コストの合計が５以下のサイキック', [mv(mine('hyperspatial', 99, psychic, { upTo: true, maxTotalCost: 5 }), 'battle')]], ['自然のコスト７以下を１体', [fromHyper({ ...psychic, civilization: 'nature', maxCost: 7 })]]),
  ),
  'このクリーチャーが攻撃する時、相手は自身の山札を一番下の２枚を残してすべて墓地に置く。': on({
    when: 'onAttack',
    effects: [{ type: 'repeat', per: { who: 'opponent', zone: 'deck' }, plus: -2, unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'graveyard', who: 'opponent' }] }],
  }),
  'バトルゾーンにある自分の他のクリーチャーのパワーは、そのクリーチャーが持つ文明１つにつき+1000される。': statics({ type: 'powerMod', amount: 1000, perOwnCiv: true, appliesTo: { owner: 'self', excludeSelf: true, filter: creature } }),
  '自分のターンに自分の手札が７枚以上あれば、各ターンに一度、自分のリキッド・ピープルを１体、コストを支払わずに召喚してもよい。': statics({
    type: 'grantAltPlay',
    filter: { ...creature, race: 'リキッド・ピープル' },
    alt: { name: 'コストを支払わずに召喚', cost: 0, civilizations: [] },
    oncePerTurn: true,
    duringTurn: 'self',
    condition: count({ zone: 'hand' }, '>=', 7),
  }),
  'このクリーチャーがバトルする時、バトルの後、このクリーチャーと相手クリーチャーを破壊する。': { keywords: { slayer: true, suicideOnWin: true } },
  // 聞くかどうかは自由だが、聞いて損はないのでいつも聞く
  'このクリーチャーがバトルする時、「カレーパンはどこじゃぁぁぁ！」と聞いてもよい。そうしたら、そのターン、このクリーチャーのパワーを+2000する。': { keywords: { battleTurnUp: 2000 } },
  'コスト６以下のクリーチャーはすべて、種族に「カレーパン」を追加する。': statics({ type: 'addRace', race: 'カレーパン', maxCost: 6, both: true }),
  '自分のターンのはじめに、「カレーパンを食ってやるぜぇ！」と言ってもよい。そうしたら、そのターン、このクリーチャーはタップしていないカレーパンを攻撃できる。': on({ when: 'onTurnStart', who: 'self', optional: true, effects: [{ type: 'grantKeyword', target: 'self', keywords: { attackUntappedRace: 'カレーパン' } }] }),
  'このクリーチャーが攻撃する時、相手に「カレーパン、好きだよな？」と聞く。相手が「好き」と言えば、カードを２枚引いてもよい。それ以外なら、このターン、このクリーチャーのパワーは+10000され、シールドをさらに２つブレイクする。': on({
    when: 'onAttack',
    effects: [
      {
        type: 'chooseOne',
        chooser: 'opponent',
        options: [
          { label: '好き（攻撃側がカードを２枚引く）', effects: [may({ type: 'draw', count: 2 })] },
          { label: 'それ以外（パワー+10000、シールドをさらに２つブレイク）', effects: [{ type: 'powerMod', target: 'self', amount: 10000 }, { type: 'grantKeyword', target: 'self', keywords: { extraBreak: 2 } }] },
        ],
      },
    ],
  }),
  '超無限進化・Ω：自分のガーディアンを１体以上バトルゾーン、墓地、またはマナゾーンから選び、このクリーチャーをその上に重ねつつバトルゾーンに出す。': { evolveSpec: { zones: ['graveyard', 'mana', 'battle'], filter: { ...creature, race: 'ガーディアン' }, count: 1, atLeast: true } },
  'このクリーチャーが召喚によってバトルゾーンに出た時、相手と３回ガチンコ・ジャッジする。クリーチャーを見せて自分が勝つたび、そのクリーチャーを山札の一番下に置くかわりにバトルゾーンに出す。呪文を見せて自分が勝つたび、その呪文を山札の一番下に置くかわりにコストを支払わずに唱える。': on({ when: 'onSummon', condition: summoned, effects: [{ type: 'gachinkoPlay', times: 3 }] }),
  'このクリーチャーが召喚によってバトルゾーンに出た時、相手のシールドを数え、その回数相手とガチンコ・ジャッジする。その後、こうして自分がガチンコ・ジャッジに勝った数、ハンターを１体、自分の墓地、マナゾーン、または手札からバトルゾーンに出す。': on({ when: 'onSummon', condition: summoned, effects: [{ type: 'gachinkoRepeat', per: 'huntersOut', foeShieldTimes: true }] }),
  'このクリーチャーが召喚によってバトルゾーンに出た時、自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに加える。その後、自分のシールドを１つ、相手に選ばせる。そのシールドを自分の手札に加えてもよい。': on({
    when: 'onSummon',
    condition: summoned,
    effects: [topToShield, { type: 'choose', target: mine('shield', 1, undefined, { chooser: 'opponent' }) }, may({ type: 'move', target: that('shield'), to: 'hand', shieldTrigger: true })],
  }),
  'このクリーチャーが召喚によってバトルゾーンに出た時、ドラゴンまたは無色呪文を合計３枚、自分の墓地またはマナゾーンから手札に戻す。自分の山札の上から３枚をマナゾーンに置いてもよい。その後、このクリーチャーをタップしてもよい。': on({
    when: 'onSummon',
    condition: summoned,
    effects: [
      mv(mine('graveyard', 3, { anyOf: [dragon, { cardType: 'spell', civilization: 'zero' }] }, { extraZones: ['mana'] }), 'hand'),
      may({ type: 'addManaFromDeck', count: 3 }),
      may({ type: 'selfAction', action: 'tap' }),
    ],
  }),
  'このクリーチャーがバトルゾーンに出た時、プレイヤーを一人選ぶ。そのプレイヤーは、自身の山札の上から、クリーチャーが２体出るまでカードを墓地に置く。': enter(
    one(['自分', [{ type: 'millUntil', who: 'self', count: 2, filter: creature }]], ['相手', [{ type: 'millUntil', who: 'opponent', count: 2, filter: creature }]]),
  ),
  '自分のシールドがブレイクされる時、そのシールドを見る。それを手札に加えるかわりに自分の墓地に置いてもよい。そうしたら、こうして墓地に置いたカードのいずれかと同じコストのハンター・サイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出す。': statics({ type: 'brokenToGraveSummon', filter: { ...psychic, race: 'ハンター' } }),
  '自分のターン中、水または火のクリーチャーを召喚した時、そのクリーチャーを表向きにして自分の山札の一番上に置いてもよい。そうしたら、そのクリーチャーを山札の上からバトルゾーンに戻す。': on({
    when: 'onOtherSummon',
    who: 'self',
    duringTurn: 'self',
    filter: { ...creature, civilizations: ['water', 'fire'] },
    condition: { type: 'entry', summoned: true },
    optional: true,
    effects: [mv({ owner: 'self', zone: 'battle', count: 'all', ref: 'event' }, 'deckTop'), mv({ owner: 'self', zone: 'deck', count: 'all', ref: 'event' }, 'battle')],
  }),

  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から５枚を見る。その中からコスト６以下の呪文を１枚、コストを支払わずに唱えてもよい。残りを自分の墓地に置く。': enter({ type: 'revealTopUse', count: 5, filter: { cardType: 'spell', maxCost: 6 }, restTo: 'graveyard' }),

  // ── DMR-23 ──
  'このクリーチャーをアンタップして、相手クリーチャーの攻撃先を、自分のタップしているクリーチャーに変更してもよい。': { keywords: { untapGuardOthers: true } },
  'このクリーチャーがバトルゾーンに出た時、あるいは、相手の呪文の効果またはクリーチャーの能力によってこのクリーチャーが自分の手札から捨てられた時、異なるコストを持つ呪文を好きな数、自分の墓地から手札に戻してもよい。': on(
    ...(['onSummon', 'onSelfDiscardedByFoe'] as const).map((w): TriggeredAbility => ({ when: w, effects: [mv(mine('graveyard', 99, { cardType: 'spell' }, { upTo: true, distinctCost: true }), 'hand')] })),
  ),
  'このクリーチャーがバトルゾーンに出た時、カードを２枚引く。その後、相手はバトルゾーンまたは手札から、自身のカードを合計２枚選び、好きな順序で山札の一番下に置く。': enter({ type: 'draw', count: 2 }, mv({ owner: 'opponent', zone: 'battle', extraZones: ['hand'], count: 2, allCards: true, chooser: 'owner' }, 'deckBottom')),
  'バトルゾーンにある自分のクリーチャーを、自分のマナゾーンにあるかのようにタップしてもよい。': statics({ type: 'grantKeyword', keywords: { tapAsOwnMana: true }, appliesTo: { owner: 'self', filter: creature } }),
  'マナゾーンで多色カードをタップする時、そのうちの好きな枚数のカードのマナを２にしてもよい。': statics({ type: 'zeroManaDouble', multicolor: true }),
  'Dスイッチ：自分のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、そのターン、クリーチャーを自分のマナゾーンから召喚してもよい。': on(dSwitch({ type: 'turnStatic', static: { type: 'summonFromZone', zone: 'mana', filter: creature } })),
  'マナ武装 ４：相手のクリーチャーがバトルゾーンに出た時またはバトルゾーンを離れた時、自分のマナゾーンに多色カードが４枚以上あれば、カードを１枚引いてもよい。': on(
    ...(['onOtherSummon', 'onOtherLeave'] as const).map((w): TriggeredAbility => ({ when: w, who: 'opponent', filter: creature, condition: count({ zone: 'mana', filter: multi }, '>=', 4), optional: true, effects: [{ type: 'draw', count: 1 }] })),
  ),
  'Dスイッチ：自分のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、各プレイヤーは自身のクリーチャーをすべて山札の一番下に置き、その後、進化ではないクリーチャーをすべて自身の墓地からバトルゾーンに出す。': on(
    dSwitch(mv({ owner: 'any', zone: 'battle', count: 'all', filter: creature }, 'deckBottom'), mv({ owner: 'any', zone: 'graveyard', count: 'all', filter: { ...creature, nonEvolution: true } }, 'battle')),
  ),
  'バトルゾーンにあるカードを１枚選び、持ち主の手札に戻す。そのカードが自分の水の進化ではないソニック・コマンドなら、それを手札からバトルゾーンに出してもよい。': cast(
    mv({ owner: 'any', zone: 'battle', count: 1, allCards: true }, 'hand'),
    when({ type: 'chosenMatches', owner: 'self', filter: { ...creature, race: 'ソニック・コマンド', civilization: 'water', nonEvolution: true } }, [may(mv(that('hand'), 'battle'))]),
  ),
  '自分の山札の上から１枚目を表向きにする。それが闇のクリーチャーなら、闇のコスト８以下の進化ではないコマンドを１体、自分の墓地からバトルゾーンに出す。': cast(
    ...topIs({ ...creature, civilization: 'darkness' }, mv(mine('graveyard', 1, { ...creature, civilization: 'darkness', maxCost: 8, nonEvolution: true, race: 'コマンド' }), 'battle')),
  ),
  '自分の山札の上から１枚目を表向きにする。それが火のクリーチャーなら、自分のクリーチャーと相手のクリーチャーを１体ずつ選び、その２体をバトルさせる。': cast(
    ...topIs({ ...creature, civilization: 'fire' }, { type: 'fightPair', eachSide: true, target: { owner: 'any', zone: 'battle', count: 2, filter: creature } }),
  ),
  'バトルゾーンにある自分のカードを２枚選び、墓地に置く。その後、その中から火の進化ではないクリーチャーを１体選び、バトルゾーンに出す。': cast(
    mv(mine('battle', 2, undefined, { allCards: true }), 'graveyard'),
    mv(that('graveyard', { count: 1, refPick: true, filter: { ...creature, civilization: 'fire', nonEvolution: true } }), 'battle'),
  ),
  'Dスイッチ：自分のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、自分の山札の上から１枚目をマナゾーンに置く。そのコストが、相手のマナゾーンにあるカードの枚数より小さいクリーチャーなら、バトルゾーンに出す。': on(
    dSwitch({ type: 'deckTopTo', count: 1, to: 'mana' }, mv(that('mana', { filter: { ...creature, costBelowCount: { who: 'opponent', zone: 'mana' } } }), 'battle')),
  ),
  '次のうちいずれか１つを選ぶ。▶相手は自身の手札から２枚選び、捨てる。▶相手のクリーチャーをパワーの合計が5000以下になるよう好きな数選び、破壊する。': cast(
    one(['相手は手札を２枚捨てる', [mv({ owner: 'opponent', zone: 'hand', count: 2, chooser: 'owner' }, 'graveyard')]], ['パワーの合計5000以下を破壊', [{ type: 'destroy', target: { ...foe(99, creature), upTo: true, maxTotalPower: 5000 } }]]),
  ),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から５枚を見る。その中から多色クリーチャーを１体選んで相手に見せ、自分の山札の一番上に置いてもよい。残りを好きな順序で自分の山札の一番下に置く。': enter({ type: 'lookAtTop', count: 5, pickCount: 1, pickFilter: { ...creature, ...multi }, pickTo: 'deckTop', restTo: 'deckBottom' }),
  'Dスイッチ：いずれかのプレイヤーが自身のターンに最初のカードを引いた時、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、相手のクリーチャーをすべてタップする。': on({ ...dSwitch({ type: 'tap', target: foe('all', creature) }), when: 'onDraw', who: 'any', firstDrawOwnTurn: true }),
  '自分の水と闇を両方持つクリーチャーがバトルゾーンに出た時、次のうちいずれか１つを選ぶ。▶カードを１枚引く。▶相手は自身の手札を１枚選び、捨てる。': on({
    when: 'onOtherSummon',
    who: 'self',
    filter: { ...creature, ...both('water', 'darkness') },
    effects: [one(['カードを１枚引く', [{ type: 'draw', count: 1 }]], ['相手は手札を１枚捨てる', [mv({ owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, 'graveyard')]])],
  }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を墓地に置く。その後、闇と火を両方持つクリーチャーをすべて、自分の墓地から手札に戻す。': enter({ type: 'deckTopTo', count: 3, to: 'graveyard' }, mv(mine('graveyard', 'all', { ...creature, ...both('darkness', 'fire') }), 'hand')),
  '次の自分のターンのはじめまで、相手はDスイッチを使えず、D２フィールドを展開できない。': cast(
    { type: 'turnStatic', static: { type: 'noDSwitch' }, untilNextTurn: true },
    { type: 'turnStatic', static: { type: 'cannotUse', who: 'opponent', filter: { typeLabelIncludes: 'D2フィールド' } }, untilNextTurn: true },
  ),
  '自分の光と水を両方持つクリーチャーがバトルゾーンに出た時、または光と水を両方持つ呪文を唱えた時、相手のクリーチャーを１体選び、タップする。': on(
    { when: 'onOtherSummon', who: 'self', filter: { ...creature, ...both('light', 'water') }, effects: [{ type: 'tap', target: foe(1, creature) }] },
    { when: 'onSpellCast', who: 'self', filter: both('light', 'water'), effects: [{ type: 'tap', target: foe(1, creature) }] },
  ),
  'このクリーチャーがバトルゾーンに出た時、バトルゾーンに自分のフィールドがあれば、そのターン、相手のクリーチャーすべてのパワーを_1000し、自分のクリーチャーすべてのパワーを+1000する。': on({
    when: 'onSummon',
    condition: count({ zone: 'battle', withPermanents: true, filter: field }, '>=', 1),
    effects: [{ type: 'powerMod', target: foe('all', creature), amount: -1000 }, { type: 'powerMod', target: own('all'), amount: 1000 }],
  }),
  '自分の火と自然を両方持つクリーチャーがバトルゾーンに出た時、相手のクリーチャーを１体選ぶ。その２体をバトルさせる。': on({ when: 'onOtherSummon', who: 'self', filter: { ...creature, ...both('fire', 'nature') }, effects: [{ type: 'fight', fighter: 'event', target: foe(1, creature) }] }),
  'ターンの終わりに、自分のクリーチャーをすべてアンタップする。': cast({ type: 'atTurnEnd', effects: [{ type: 'untap', target: own('all') }] }),
  '自分のクリーチャー１体は、次の自分のターンのはじめまでパワーを+5000され、このターン、シールドをもう１つブレイクする。': cast(
    { type: 'powerMod', target: own(1), amount: 5000, untilNextTurn: true },
    { type: 'grantKeyword', target: that('battle'), keywords: { extraBreak: 1 } },
  ),
  'マナ武装 ２：自分のマナゾーンに多色カードが２枚以上あれば、このターン、自分のクリーチャーすべてのパワーを、バトル中+2000する。': cast(
    when(count({ zone: 'mana', filter: multi }, '>=', 2), [{ type: 'turnStatic', static: { type: 'powerMod', amount: 2000, battleOnly: true, appliesTo: { owner: 'self', filter: creature } } }]),
  ),
  'このターン、自分のクリーチャー１体は「スレイヤー」を得、アンタップしているクリーチャーを攻撃できる。': cast({ type: 'grantKeyword', target: own(1), keywords: { slayer: true, attackUntapped: true } }),

  // ── DMR-22 ──
  '自分のターン中に相手のクリーチャーがタップした時、バトルゾーンに自分のD２フィールドがあれば、次の相手のターンのはじめにそのクリーチャーはアンタップしない。': on({ when: 'onOtherTap', who: 'opponent', duringTurn: 'self', condition: haveD2, effects: [{ type: 'skipNextUntap', target: EVENT }] }),
  'バトルゾーンに自分のD２フィールドがあれば、自分のクリーチャーはすべて、種族にソニック・コマンドを追加する。': statics({ type: 'addRace', race: 'ソニック・コマンド', ifOwn: { typeLabelIncludes: 'D2フィールド' } }),
  'バトルゾーンに自分のD２フィールドがなければ、自分のターンのはじめにこのクリーチャーはアンタップしない。': statics({ type: 'grantKeyword', keywords: { noUntap: true }, appliesTo: SELF, condition: { type: 'not', condition: haveD2 } }),
  'このクリーチャーがアンタップした時、そのターン、自分のクリーチャーはすべて、パワーを+5000され、シールドをさらに１枚ブレイクする。': on({ when: 'onUntap', effects: [{ type: 'powerMod', target: own('all'), amount: 5000 }, { type: 'grantKeyword', target: own('all'), keywords: { extraBreak: 1 } }] }),
  '「スピードアタッカー」を持つクリーチャーはすべて、バトルゾーンに出たターン、攻撃できない。': statics({ type: 'speedAttackersWait' }),
  '自分のD２フィールドがバトルゾーンにある時、誰もD２フィールドをバトルゾーンに出せない。': statics({ type: 'cannotUse', who: 'both', filter: d2, condition: haveD2 }, { type: 'cannotEnter', who: 'both', filter: d2, condition: haveD2 }),
  'このクリーチャーがどこからでも墓地に置かれた時、バトルゾーンに自分のD２フィールドがあれば、このクリーチャーを自分の墓地から手札に戻す。': on({ when: 'onSelfMoved', movedTo: 'graveyard', condition: haveD2, effects: [mv(selfInGrave, 'hand')] }),
  '自分のターンのはじめに、自分の《P・P・P・P》がバトルゾーン、マナゾーン、墓地それぞれに１体あれば、自分の手札にある《P・P・P・P》を見せてもよい。そうしたら、自分はゲームに勝つ。': on({
    when: 'onTurnStart',
    who: 'self',
    optional: true,
    condition: { type: 'and', conditions: (['battle', 'mana', 'graveyard', 'hand'] as const).map((zone) => count({ zone, filter: { nameIncludes: 'P・P・P・P' } }, '>=', 1)) },
    effects: [{ type: 'winGame' }],
  }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を表向きにする。そのカードのコストが奇数なら、カードを５枚引く。': enter(...topIs({ costParity: 1 }, { type: 'draw', count: 5 })),
  '自分がゲームに負ける時、または相手がゲームに勝つ時、かわりに自分の山札の上から１枚目を表向きにする。そのカードのコストが奇数なら、カードを５枚引く。偶数なら、自分はゲームに負ける。': { replacements: [{ event: 'lose', subject: 'self', instead: 'revealOdd' }] },
  '自分の手札が10枚以上なら、このクリーチャーはパワー+10000と「Q・ブレイカー」を得、ブロックされない。': statics(
    { type: 'powerMod', amount: 10000, appliesTo: SELF, condition: count({ zone: 'hand' }, '>=', 10) },
    { type: 'grantKeyword', keywords: { breaker: 4, unblockable: true }, appliesTo: SELF, condition: count({ zone: 'hand' }, '>=', 10) },
  ),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を墓地に置く。その後、コスト１のクリーチャー、コスト２のクリーチャー、コスト３のクリーチャーをそれぞれ１体、自分の墓地からバトルゾーンに出す。': enter(
    { type: 'deckTopTo', count: 3, to: 'graveyard' },
    ...[1, 2, 3].map((c) => mv(mine('graveyard', 1, { ...creature, minCost: c, maxCost: c }), 'battle')),
  ),
  'このクリーチャーがバトルゾーンに出た時、相手の「ブロッカー」を持つクリーチャーをすべて、破壊する。その後、このクリーチャーは、こうして破壊したクリーチャー１体につき相手のシールドを１つブレイクする。': enter(
    { type: 'destroy', target: foe('all', { ...creature, hasKeyword: 'blocker' }) },
    { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'breakShields', count: 1 }] },
  ),
  '次の相手のターンの終わりまで、相手のクリーチャーは攻撃もブロックもできず、アンタップしない。': cast({ type: 'turnStatic', untilNextTurn: true, static: { type: 'grantKeyword', keywords: { cannotAttack: true, cannotBlock: true, noUntap: true }, appliesTo: { owner: 'opponent', filter: creature } } }),
  '自分の多色カードをマナゾーンに置いた時、カードを１枚引いてもよい。': on({ when: 'onManaPut', filter: multi, optional: true, effects: [{ type: 'draw', count: 1 }] }),
  '相手がカードを引いた時、相手は自身の手札を１枚選び、捨ててもよい。相手がそうしなければ、自分はカードを２枚引いてもよい。': on({
    when: 'onDraw',
    who: 'opponent',
    effects: [
      when(
        { type: 'compare', left: { who: 'opponent', zone: 'hand' }, op: '>=', right: 1 },
        [{ type: 'chooseOne', chooser: 'opponent', options: [{ label: '手札を１枚捨てる', effects: [mv({ owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, 'graveyard')] }, { label: '捨てない（相手が２枚引く）', effects: [may({ type: 'draw', count: 2 })] }] }],
        [may({ type: 'draw', count: 2 })],
      ),
    ],
  }),
  'Dスイッチ：自分のターンの終わりに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、相手のタップしているクリーチャーすべてを、表向きのまま、新しい１つのシールドにまとめて持ち主のシールドゾーンに置く。': on({ ...dSwitch({ type: 'foeTappedToPile' }), when: 'onTurnEnd' }),
  '自分のターンの終わりに、自分のクリーチャーを１体、破壊してもよい。そうしたら、そのクリーチャーよりコストが最大２大きい、水の進化ではないクリーチャーを１体、自分の手札からバトルゾーンに出す。': on({
    when: 'onTurnEnd',
    who: 'self',
    effects: [
      { type: 'destroy', target: { ...own(1), upTo: true } },
      { type: 'ifChosen', then: [mv(mine('hand', 1, { ...creature, civilization: 'water', nonEvolution: true }, { maxCostOfChosen: true, chosenCostPlus: 2 }), 'battle')] },
    ],
  }),
  'Dスイッチ：自分のクリーチャーがバトルゾーンに出て、その能力がトリガーする時、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、その能力は１度のかわりに２度トリガーする。': on({ ...dSwitch({ type: 'repeatSummonTriggers', target: EVENT }), when: 'onOtherSummon', filter: { hasOnSummonAbility: true } }),
  '火のクリーチャーとバトル中、このクリーチャーのパワーを+4000する': { keywords: { battlePowerVs: { race: '', civilization: 'fire', amount: 4000 } } },
  'このクリーチャーがバトルゾーンに出た時、ドラゴン以外をすべて破壊する': enter({ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { not: { race: 'ドラゴン' } } } }),
  '相手の手札を見て、その中からコストが一番大きいカードを１枚選び、捨てさせる。その後、そのコスト以下のクリーチャーを１体、自分の墓地から手札に戻す。': cast(
    { type: 'lookAtHand' },
    mv({ owner: 'opponent', zone: 'hand', count: 1, filter: { highestCostInZone: true } }, 'graveyard'),
    { type: 'ifChosen', then: [mv(mine('graveyard', 1, creature, { maxCostOfChosen: true }), 'hand')] },
  ),
  'このターン、次に自分が召喚する火のドラゴンのコストを最大５少なくしてもよい。ただし、コストは０以下にならない。そのクリーチャーがバトルゾーンに出た時、そのクリーチャーに「スピードアタッカー」を与える。': cast({ type: 'nextSummonDiscount', amount: 5, min: 1, filter: { ...dragon, civilization: 'fire' }, grant: { speedAttacker: true } }),
  'コスト１のクリーチャーは、それよりパワーの大きいクリーチャーに攻撃されない。': statics({ type: 'grantKeyword', keywords: { notAttackedByStronger: true }, appliesTo: { owner: 'any', filter: { ...creature, minCost: 1, maxCost: 1 } } }),
  'Dスイッチ：自分のターンに、１枚目のカードを引いた時、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、自分のクリーチャーをすべてアンタップする。': on({ ...dSwitch({ type: 'untap', target: own('all') }), when: 'onDraw', firstDrawOwnTurn: true }),
  '自分の山札の上から３枚を表向きにする。その中に光のクリーチャー、水のクリーチャー、呪文があれば、この攻撃を中止させ、自分はこのターン、もう攻撃されない。': cast(
    { type: 'lookAtTop', count: 3, pickCount: 3, pickAll: true, pickTo: 'none', restTo: 'top' },
    when({ type: 'and', conditions: [{ ...creature, civilization: 'light' as const }, { ...creature, civilization: 'water' as const }, { cardType: 'spell' as const }].map((filter): Condition => ({ type: 'chosenMatches', any: true, filter })) }, [
      { type: 'cancelAttack' },
      { type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'opponent', filter: creature } } },
    ]),
  ),
  '呪文の効果によって相手がクリーチャーを選ぶ時、自分のクリーチャーは選べない。': statics({ type: 'grantKeyword', keywords: { untargetableBySpellCost: 99 }, appliesTo: { owner: 'self', filter: creature } }),
  'Dスイッチ：相手のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、そのターン相手のクリーチャーが攻撃する時、可能であればクリーチャーを攻撃する。': on({
    ...dSwitch({ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { attackCreaturesIfAble: true }, appliesTo: { owner: 'opponent', filter: creature } } }),
    who: 'opponent',
  }),
  '自分のターンの終わりに、クリーチャーを１体、自分の墓地から手札に戻してもよい。': on({ when: 'onTurnEnd', who: 'self', effects: [mv(mine('graveyard', 1, creature, { upTo: true }), 'hand')] }),
  'Dスイッチ：自分のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、自分の手札からクリーチャーを好きな数捨てる。その数だけ、相手は自身のクリーチャーを選び、破壊する。': on(
    dSwitch(mv(mine('hand', 99, creature, { upTo: true }), 'graveyard'), { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'destroy', target: { ...foe(1, creature), chooser: 'owner' } }] }),
  ),
  '自分のマナゾーンにあるカードの枚数より小さいコストを持つ、進化ではないクリーチャーを１体、自分のマナゾーンからバトルゾーンに出す。それが火または自然のクリーチャーなら、相手のクリーチャーを１体選んでもよい。その２体をバトルさせる。': cast(
    mv(mine('mana', 1, { ...creature, nonEvolution: true, costBelowCount: { who: 'self', zone: 'mana' } }), 'battle'),
    when({ type: 'chosenMatches', filter: { ...creature, civilizations: ['fire', 'nature'] } }, [{ type: 'fight', fighter: 'chosen', target: { ...foe(1, creature), upTo: true } }]),
  ),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から５枚を見る。その中から、コマンドを１体またはD２フィールドを１枚選び、相手に見せてから自分の手札に加えてもよい。その後、残りを好きな順序で自分の山札の一番下に置く。': enter({ type: 'lookAtTop', count: 5, pickCount: 1, pickFilter: { anyOf: [{ ...creature, race: 'コマンド' }, d2] }, pickTo: 'hand', restTo: 'deckBottom' }),
  '侵略ZERO：相手のターンの終わりに、そのターン相手がコストを支払わずにクリーチャーをバトルゾーンに出していたら、このD２フィールドを自分の手札からバトルゾーンに出してもよい。': { handTriggers: [{ when: 'opponentTurnEnd', invasionZero: true, condition: { type: 'enteredFreeThisTurn', who: 'opponent' } }] },
  '自分のターン、１枚目のカードを引く時、自分のマナゾーンのカードを２枚タップしてもよい。そうしたら、このクリーチャーをアンタップする。': wakeByMana(2),
  '自分のターン、１枚目のカードを引く時、自分のマナゾーンのカードを３枚タップしてもよい。そうしたら、このクリーチャーをアンタップする。': wakeByMana(3),
  '自分の山札の上から１枚目を表向きにして、新しいシールドとして自分のシールドゾーンに置く。': cast({ type: 'addShieldFromDeck', count: 1, faceUp: true }),
  'バトルゾーンにある自分のクリーチャー１体につき、相手のクリーチャーを１体選んでもよい。それらのクリーチャー同士をバトルさせる。': cast({ type: 'fightEach' }),
  'このクリーチャーは多色ではないクリーチャーに攻撃されない。': { keywords: { notAttackedBy: { not: multi } } },
  'バトルゾーンに自分の水のクリーチャーがあれば、このクリーチャーはブロックされず、種族にエンジェル・ドラゴンを追加する。': withCiv('water', 'エンジェル・ドラゴン', { unblockable: true }),
  'バトルゾーンに自分の闇のクリーチャーがあれば、このクリーチャーに「スレイヤー」を与え、種族にクリスタル・ドラゴンを追加する。': withCiv('darkness', 'クリスタル・ドラゴン', { slayer: true }),
  'バトルゾーンに自分の火のクリーチャーがあれば、このクリーチャーは種族にデーモン・ドラゴンを追加し、バトル中破壊されない。': withCiv('fire', 'デーモン・ドラゴン', { battleImmuneVsPowerAtMost: 1e9 }),
  'バトルゾーンに自分の自然のクリーチャーがあれば、このクリーチャーのパワーを+2000し、「W・ブレイカー」を与え、種族にメガ・ドラゴンを追加する。': statics(...withCiv('nature', 'メガ・ドラゴン', { breaker: 2 }).statics!, { type: 'powerMod', amount: 2000, appliesTo: SELF, condition: haveCiv('nature') }),
  'バトルゾーンに自分の光のクリーチャーがあれば、このクリーチャーは種族にジュラシック・ドラゴンを追加し、自分のターンの終わりにアンタップする。': {
    ...statics({ type: 'addRace', onlySelf: true, ifOwn: { civilization: 'light' }, race: 'ジュラシック・ドラゴン' }),
    ...on({ when: 'onTurnEnd', who: 'self', condition: haveCiv('light'), effects: [{ type: 'selfAction', action: 'untap' }] }),
  },
  '禁断機動：このクリーチャーの封印がすべてなくなった時、このターンの後に自分のターンを追加する。': on({ when: 'onSealsCleared', effects: [{ type: 'extraTurn' }] }),

  // ── DMX-23 ──
  'このクリーチャーの攻撃の終わりに、火と自然を両方持つドラゴンを１体、自分の手札から捨ててもよい。そうしたら、このクリーチャーをアンタップする。': on({
    when: 'onAttackEnd',
    effects: [mv(mine('hand', 1, { ...dragon, ...creature, ...both('fire', 'nature') }, { upTo: true }), 'graveyard'), { type: 'ifChosen', then: [{ type: 'selfAction', action: 'untap' }] }],
  }),
  'このクリーチャーが攻撃する時、バトルゾーンにある相手のコスト８以下のカードを１枚選び、持ち主の墓地に置く。その後、プレイヤーを１人選んでもよい。そのプレイヤーは、自身の墓地のカードをすべて山札に加えてシャッフルする。': on({
    when: 'onAttack',
    effects: [mv({ owner: 'opponent', zone: 'battle', count: 1, allCards: true, filter: { maxCost: 8 } }, 'graveyard'), may({ type: 'graveyardToDeck', who: 'choose' })],
  }),
  'このクリーチャーが攻撃またはブロックする時、カードを１枚引く。その後、コスト７以下の呪文を１枚、コストを支払わずに自分の手札から唱えてもよい。': on(
    ...(['onAttack', 'onBlock'] as const).map((w): TriggeredAbility => ({ when: w, effects: [{ type: 'draw', count: 1 }, { type: 'playFromHandFree', filter: { cardType: 'spell', maxCost: 7 } }] })),
  ),
  '自分のクリーチャーがバトルゾーンを離れる時、かわりに自分のシールドを２つ手札に戻してもよい。ただし、その「S・トリガー」は使えない。': { replacements: [{ event: 'leaveBattle', subject: 'anyOwn', instead: 'escape', count: 2, optional: true }] },
  'このクリーチャーが攻撃する時、相手のクリーチャーを１体破壊する。その後、バトルゾーンに自分のD２フィールドがあれば、相手のクリーチャーをもう１体破壊する。': on({ when: 'onAttack', effects: [{ type: 'destroy', target: foe(1, creature) }, when(haveD2, [{ type: 'destroy', target: foe(1, creature) }])] }),
  'このクリーチャーが攻撃する時、相手のクリーチャーを１体選び、相手はそれに封印を２つ付ける。': on({ when: 'onAttack', effects: [{ type: 'seal', target: foe(1, creature), count: 2 }] }),
  'このクリーチャーがバトルゾーンに出た時、自分のD２フィールドがバトルゾーンにあれば、自分の墓地にあるクリーチャーをすべて山札に加えてシャッフルする。その後、それと同じ枚数、カードを引く。': on({
    when: 'onSummon',
    condition: haveD2,
    effects: [mv(mine('graveyard', 'all', creature), 'deckBottom'), { type: 'shuffleDeck' }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 1 }] }],
  }),
  '自分のマナゾーンにカードを置いた時、相手のクリーチャーを１体選び、タップしてもよい。': on({ when: 'onManaPut', effects: [{ type: 'tap', target: { ...foe(1, creature), upTo: true } }] }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目をマナゾーンに置き、その後さらにもう１枚を裏向きのまま、新しいシールドとして自分のシールドゾーンに置く。': enter({ type: 'addManaFromDeck', count: 1 }, topToShield),
  '自分の山札の上から３枚を表向きにする。その中から光のコマンド１体と光の呪文１枚を手札に加える。その後、残りを好きな順序で山札の一番下に置く。': cast({
    type: 'lookAtTop',
    count: 3,
    pickCount: 1,
    mustPick: true,
    pickFilter: { ...creature, civilization: 'light', race: 'コマンド' },
    pickTo: 'hand',
    more: [{ pickCount: 1, mustPick: true, pickFilter: { cardType: 'spell', civilization: 'light' }, pickTo: 'hand' }],
    restTo: 'deckBottom',
  }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を見る。そのカードを自分のマナゾーンに置くか、または新しいシールドとして自分のシールドゾーンに裏向きにして置く。': enter({ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickTo: 'mana', pickToAlt: 'shield', restTo: 'top' }),
  // shortcut: 封印が離れるのは墓地に置かれる時だけを見る（ほかの場所へ移す効果は今のところない）
  '自分の封印が離れた時、カードを１枚引いてもよい。': on({ when: 'onOwnSealToGrave', optional: true, effects: [{ type: 'draw', count: 1 }] }),
  'シンパシー：自分の封印': { selfCost: { amount: 1, per: { who: 'self', zone: 'seal' }, unit: 1, min: 1 } },
  '自分の封印を墓地に置いた時、カードを１枚引いてもよい。': on({ when: 'onOwnSealToGrave', optional: true, effects: [{ type: 'draw', count: 1 }] }),
  '自分のクリーチャーがバトルする時、カードを２枚引いてもよい。そうしたら、自分の手札を１枚捨てる。そのカードがクリーチャーなら、バトルしている自分のクリーチャーのパワーを、バトルの終わりまで+5000する。': on({
    when: 'onOwnBattle',
    optional: true,
    effects: [{ type: 'draw', count: 2 }, mv(mine('hand', 1), 'graveyard'), when({ type: 'chosenMatches', filter: creature }, [{ type: 'powerMod', target: EVENT, amount: 5000, thisBattle: true }])],
  }),

  // ── DMX-24 ──
  '自分の山札の上から５枚を墓地に置く。その中にゴッドがあり、バトルゾーンにある自分のゴッドとリンクできるなら、そのカードをバトルゾーンに出してリンクしてもよい。': cast({ type: 'linkGods', zone: 'graveyard', max: 1, mill: 5 }),
  '相手の進化クリーチャーと相手の「スピードアタッカー」を持つクリーチャーはすべて、バトルゾーンにタップして置く。': statics({ type: 'opponentEntersTapped', filter: { anyOf: [{ evolution: true }, { hasKeyword: 'speedAttacker' }] } }),
  '自分の進化ではないクリーチャーを１体、マナゾーンに置く。そうしたら、自分のマナゾーンにあるカードの枚数以下のコストを持つ進化クリーチャーを１体、自分のマナゾーンからバトルゾーンに出す。': cast(
    mv(own(1, { ...creature, nonEvolution: true }), 'mana'),
    { type: 'ifChosen', then: [mv(mine('mana', 1, { evolution: true, maxCostCount: { who: 'self', zone: 'mana' } }), 'battle')] },
  ),
  '自分のジャイアントの召喚コストを最大２、少なくしてもよい。ただし、コストは０以下にならない。': statics({ type: 'costMod', amount: -2, appliesTo: { owner: 'self', filter: { ...creature, race: 'ジャイアント' } } }),
  '次のうちいずれか１つを選ぶ。名前に《ボルメテウス》とある自分のクリーチャーがバトルゾーンにあれば、両方選んでもよい。▶相手のパワー6000以下のクリーチャーを１体破壊する。▶相手のクリーチャーをすべてタップする。': cast({
    ...(one(['パワー6000以下を１体破壊', [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 6000 }) }]], ['相手のクリーチャーをすべてタップ', [{ type: 'tap', target: foe('all', creature) }]]) as Extract<EffectDef, { type: 'chooseOne' }>),
    bothIf: count({ zone: 'battle', filter: { ...creature, nameIncludes: 'ボルメテウス' } }, '>=', 1),
  }),
  '自分のターンの終わりに、そのターン、このクリーチャーがシールドをブレイクしていたら、このクリーチャーを自分の手札に戻す。': on({ when: 'onTurnEnd', who: 'self', condition: { type: 'brokeShieldThisTurn' }, effects: [{ type: 'selfAction', action: 'toHand' }] }),
  'メタモーフ（自分のマナゾーンに７枚以上カードがあれば、この呪文は次の m 能力を得る）m 自分の山札の上から、１枚のかわりに、３枚をマナゾーンに置く。': on({ when: 'onCast', insteadOfOthersIf: count({ zone: 'mana' }, '>=', 7), effects: [{ type: 'addManaFromDeck', count: 3 }] }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札を見る。その中からコスト６以下の、クリーチャーではないカードを１枚選び、相手に見せてから自分の手札に加えてもよい。山札をシャッフルし、その後、そのカードを手札からコストを支払わずに使う。': enter(
    { type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { maxCost: 6, not: creature }, pickTo: 'hand', restTo: 'shuffle' },
    { type: 'ifChosen', then: [{ type: 'playFree', target: that('hand') }] },
  ),
  'このクリーチャーが攻撃する時、相手のマナゾーンからカードを１枚選んでもよい。相手はそのカードを自身の墓地に置く。': on({ when: 'onAttack', effects: [mv({ owner: 'opponent', zone: 'mana', count: 1, upTo: true }, 'graveyard')] }),
};

export const CIV: Record<string, 'light' | 'water' | 'darkness' | 'fire' | 'nature'> = { 光: 'light', 水: 'water', 闇: 'darkness', 火: 'fire', 自然: 'nature' };
const civOf = (x?: string): CardFilter => (x ? { civilization: CIV[x] } : {});

type Rule<T> = [RegExp, (m: RegExpMatchArray) => T];

/** 古い言い回しの言い換え（officialPatterns の REWRITES に混ぜる。ふつうに読めない行だけにかかる） */
export const X_REWRITES: [RegExp, string][] = [
  [/数字をひとつ言う/g, '数字を1つ言う'],
  [/《([^》]+)》と名前にある/g, '名前に《$1》とある'],
  [/自分のシールドがひとつもなければ/g, '自分のシールドが0つ以下なら'],
  [/(山札の上から\d+枚目)を裏向きにして、新しいシールド/g, '$1を裏向きのまま、新しいシールド'],
  [/それが([^、。]+)なら自分の手札に加え、それ以外なら山札の(?:一番)?下に置く/g, 'それが$1なら手札に加える。それ以外なら山札の下に置く'],
  [/相手のシールドカードを/g, '相手のシールドを'],
  [/^この呪文を、?唱えた後、自分の墓地に置く/, 'この呪文を唱えた後、墓地に置く'],
  [/このクリーチャーを選ぶことはできない/g, 'このクリーチャーは選べない'],
  [/バトルゾーンにある自分のクリーチャーはブロックされない/g, '自分のクリーチャーはブロックされない'],
  [/時、(コストの大きいほうに裏返す)/, '時、このクリーチャーを$1'],
  [/それが([^、。]+)なら、自分の手札に加える。\1以外なら、?山札の(?:一番)?下に置く/g, 'それが$1なら手札に加える。それ以外なら山札の下に置く'],
  [/タップしていない/g, 'アンタップしている'],
  [/攻撃する場合、可能なら/g, '攻撃するなら、可能なら'],
  [/相手に見せてから自分の手札/g, '相手に見せてから手札'],
  [/を1枚裏向きにして、新しいシールドとして(?:自分の)?シールドゾーンに(?:加え|置い)て/g, 'を1枚シールド化して'],
  [/(リンク[:：].*?このクリーチャーを)すべて裏返しリンクさせる/, '$1裏返しリンクさせる'],
];

export const X_LINES: Rule<LineDef>[] = [
  [
    /^自分のターンの終わりに、(?:バトルゾーンにある)?自分のタップしている([^、。]+?)1体につき(?:1枚、カードを|、?カードを1枚)引く$/,
    (m) => on({ when: 'onTurnEnd', effects: [{ type: 'repeat', per: { who: 'self', zone: 'battle', filter: { race: m[1], tapped: true } }, unit: 1, effects: [{ type: 'draw', count: 1 }] }] }),
  ],
  [/^このカードは、?4枚以上デッキに入れることができる$/, () => ({ keywords: {} })], // 枚数制限は deck/rules.ts の anyCopiesAllowed
  [/^この呪文を、?唱えた後、(?:自分の)?墓地に置くかわりに(?:自分の)?山札に加えてシャッフルする$/, () => ({ keywords: { spellToDeck: 'shuffle' } })],
  // 「自分の〜と相手のクリーチャーを1体ずつ選んでもよい。その選んだクリーチャー2体をバトルさせる」
  [
    /^このクリーチャーが(?:バトルゾーンに)?出た時、自分の(クリーチャー|[^、。]+?または[^、。]+?)(?:を1体)?と、?相手のクリーチャーを1体(?:ずつ)?選んでもよい。(?:その)?選んだクリーチャー2体をバトルさせる$/,
    (m) => on({ when: 'onSummon', optional: true, effects: [{ type: 'fightPair', eachSide: true, target: foe(1, creature), ownFilter: m[1] === 'クリーチャー' ? creature : { ...creature, races: m[1].split('または') } }] }),
  ],
  // 「自分のクリーチャーが攻撃する時、それがそのターンはじめての攻撃であれば、山札の上を表向きに…クリーチャーなら手札、それ以外ならマナ」
  [
    /^自分のクリーチャーが攻撃する時、それがそのターンはじめての攻撃であれば、自分の山札の上から1枚目を表向きにしてもよい。それがクリーチャーなら自分の手札に加え、それ以外ならマナゾーンに置く$/,
    () => on(...(['onAttack', 'onOtherAttack'] as const).map((w): TriggeredAbility => ({ when: w, who: 'self', optional: true, condition: { type: 'firstAttackThisTurn' }, effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickFilter: creature, pickTo: 'hand', restTo: 'mana' }] }))),
  ],
  [/^この呪文を、?唱えた後、(?:自分の)?墓地に置くかわりに山札の一番下に置く$/, () => ({ keywords: { spellToDeck: 'bottom' } })],
  [/^(?:バトルゾーンに)?出る時、このクリーチャーはタップして(?:置く|出る)$/, () => ({ keywords: { entersTapped: true } })],
  // 「龍解：自分のドラゴンが攻撃する時、そのターン2度目のドラゴンによる攻撃であれば、攻撃の後、〜」（ガイハートは「2度目のクリーチャー攻撃」）
  [
    /^龍解:自分の(ドラゴン|クリーチャー)が攻撃する時、そのターン(\d+)度目の\1(?:による)?攻撃であれば、攻撃の後、このドラグハートをクリーチャー側に裏返し、アンタップする$/,
    (m) => {
      const filter = m[1] === 'ドラゴン' ? dragon : creature;
      return on({ when: 'onOtherAttack', who: 'self', filter, condition: nthAttack(Number(m[2]), filter), effects: [{ type: 'afterAttack', effects: [solve] }] });
    },
  ],
];

export const X_SENTENCES: Rule<EffectDef[]>[] = [
  // 1つずつ、どのカードの封印かを選ぶ
  [/^自分の封印を(ひとつ|\d+つ)、?墓地に置く$/, (m) => Array.from({ length: m[1] === 'ひとつ' ? 1 : parseInt(m[1], 10) }, (): EffectDef => ({ type: 'removeOwnSeals', count: 1, must: true }))],
  [/^この呪文を唱えた後、墓地に置くかわりに(?:自分の)?手札に戻す$/, () => [{ type: 'returnThisSpell' }]],
  [/^(?:自分の)?マナゾーンのカードを(\d+)枚までアンタップする$/, (m) => [{ type: 'untap', target: { owner: 'self', zone: 'mana', count: Number(m[1]), upTo: true } }]],
  // 「コスト3以下のドラグハートを1枚、またはコスト5以下の闇のドラグハートを1枚、自分の超次元ゾーンからバトルゾーンに出す」
  [
    /^コスト(\d+)以下のドラグハートを?1枚、?または、?(?:(光|水|闇|火|自然)の)?コスト(\d+)以下の(?:(光|水|闇|火|自然)の)?ドラグハートを1枚、?自分の超次元ゾーンからバトルゾーンに出す$/,
    (m) => [fromHyper({ ...dragheart, anyOf: [{ maxCost: Number(m[1]) }, { maxCost: Number(m[3]), ...civOf(m[2] ?? m[4]) }] })],
  ],
];
