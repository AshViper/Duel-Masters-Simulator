// 手動が残っていた公式カードの文（DMC：コロコロ・構築済みデッキの旧カード）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Civilization, Condition, EffectDef, MoveDest, Quantity, ReplacementAbility, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const mayEnter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', optional: true, effects });
const attack = (...effects: EffectDef[]): LineDef => on({ when: 'onAttack', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const instead = (r: Omit<ReplacementAbility, 'event' | 'subject'> & Partial<ReplacementAbility>): LineDef => ({ replacements: [{ event: 'destroyed', subject: 'self', ...r }] });
const count = (left: Partial<Quantity>, op: '>=' | '<=', right: number): Condition => ({ type: 'compare', left: { who: 'self', zone: 'battle', ...left }, op, right });
const grant = (keywords: Extract<StaticAbility, { type: 'grantKeyword' }>['keywords'], appliesTo: Extract<StaticAbility, { type: 'grantKeyword' }>['appliesTo'], condition?: Condition): StaticAbility => ({ type: 'grantKeyword', keywords, appliesTo, ...(condition ? { condition } : {}) });
const creature: CardFilter = { cardType: 'creature' };
const spell: CardFilter = { cardType: 'spell' };
const self = { owner: 'self' as const, onlySelf: true };
const foe = (n: number, filter?: CardFilter): TargetSpec => ({ owner: 'opponent', zone: 'battle', count: n, ...(filter ? { filter } : {}) });
const mine = (zone: TargetSpec['zone'], n: number | 'all', filter?: CardFilter): TargetSpec => ({ owner: 'self', zone, count: n, ...(filter ? { filter } : {}) });
const upTo = (t: TargetSpec): TargetSpec => ({ ...t, upTo: true });
const untapSelf: EffectDef = { type: 'selfAction', action: 'untap' };
const topToShield: EffectDef = { type: 'deckTopTo', count: 1, to: 'shield' };
/** 山札の上から1枚目を見せる（見せたカードは後の文の chosen で指す） */
const revealTop: EffectDef = { type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickTo: 'none', restTo: 'top' };
const may = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const then = (...effects: EffectDef[]): EffectDef => ({ type: 'ifChosen', then: effects });
const when = (condition: Condition, ...effects: EffectDef[]): EffectDef => ({ type: 'conditional', condition, then: effects });
const anyChosen = (filter: CardFilter): Condition => ({ type: 'chosenMatches', filter, any: true });
const shuffle: EffectDef = { type: 'shuffleDeck' };
/** revealTop で見せたカードを動かす */
const chosenFromDeck = (to: MoveDest): EffectDef => ({ type: 'move', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen' }, to });
/** 「山札を見る。その中から名前に《X》とあるカードを1枚選び、このクリーチャーの上に置いてもよい」 */
const stackFromDeck = (nameIncludes: string): EffectDef[] => [{ type: 'move', target: upTo(mine('deck', 1, { ...creature, nameIncludes })), to: 'battle', ontoSource: true }, shuffle];
/** 「タップして次の能力を使ってもよい」の本文は、出た時の能力の形で読まれる（parseOverloadBody） */
const tapBody = (body: string): string => `このクリーチャーが出た時、${body}`;
/** 「自分のマナゾーンのカードがすべて〜のカードであれば」 */
const manaAll = (civilization: Civilization): Condition => ({ type: 'and', conditions: [count({ zone: 'mana' }, '>=', 1), count({ zone: 'mana', filter: { not: { civilization } } }, '<=', 0)] });
/** 「相手プレイヤーを攻撃できない効果はすべて無効」：召喚酔いも含めて、相手プレイヤーだけを攻撃できるようにする */
const freeToAttackPlayers = (appliesTo: Extract<StaticAbility, { type: 'grantKeyword' }>['appliesTo']): EffectDef[] => [
  { type: 'turnStatic', static: { type: 'ignoreAttackLocks', playersOnly: true, strip: ['cannotAttack', 'cannotAttackPlayers'], appliesTo } },
  { type: 'turnStatic', static: grant({ attackPlayersOnEnterTurn: true }, appliesTo) },
];

export const REST_DMC: LineDefs = {
  // ── dmc68 ──
  'このターン、自分の「ブロッカー」を持つクリーチャーをバトルゾーンに出した後でしか、このクリーチャーは相手プレイヤーを攻撃できない。': statics(
    grant({ cannotAttackPlayers: true }, self, { type: 'not', condition: count({ thisTurnLog: 'entered', filter: { ...creature, hasKeyword: 'blocker' } }, '>=', 1) }),
  ),
  '覚醒-このクリーチャーがバトルゾーンを離れる時、バトルゾーンを離れるかわりに、コストの大きいほうに裏返す。': instead({ event: 'leaveBattle', instead: 'awakenSelf' }),
  'このクリーチャーの召喚コストを、自分の墓地にある呪文１枚につき１少なくしてもよい。ただし、コストは１より少なくならない。': { selfCost: { amount: 1, per: { who: 'self', zone: 'graveyard', filter: spell }, unit: 1, min: 1 } },
  'このクリーチャーが攻撃する時、バトルゾーンにある相手のクリーチャーを１体選ぶ。そのクリーチャーのパワーは、そのターン中、自分の墓地にある呪文１枚につき-1000される。(パワー０以下のクリーチャーは破壊される)': attack({ type: 'powerMod', target: foe(1), amount: -1000, perCount: { who: 'self', zone: 'graveyard', filter: spell } }),
  'このクリーチャーがブロックした時、バトルの後、このクリーチャーをアンタップする。': on({ when: 'onBlock', effects: [{ type: 'afterAttack', effects: [untapSelf] }] }),
  'このクリーチャーをバトルゾーンに出した時、そのターン、自分の他のクリーチャーが相手プレイヤーを攻撃することができない効果はすべて無効になる。(召喚酔いや、「このクリーチャーは攻撃することができない」または「このクリーチャーは相手プレイヤーを攻撃できない」などの効果が無効になる。ただし、この効果でクリーチャーを攻撃することはできない)': enter(...freeToAttackPlayers({ owner: 'self', excludeSelf: true })),
  'このターン、自分のクリーチャーが相手プレイヤーを攻撃することができない効果はすべて無効になる。(召喚酔いや、「このクリーチャーは攻撃することができない」または「このクリーチャーは、相手プレイヤーを攻撃できない」などの効果が無効になる。ただし、この効果でクリーチャーを攻撃することはできない)': cast(...freeToAttackPlayers({ owner: 'self' })),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンに自分のエンジェル・コマンドが他に１体でもあれば、バトルゾーンにある相手の進化ではないクリーチャーを１体選び、裏向きにして持ち主のシールドに加えてもよい。': on({
    when: 'onSummon',
    condition: count({ filter: { race: 'エンジェル・コマンド', excludeSelf: true } }, '>=', 1),
    effects: [{ type: 'move', target: upTo(foe(1, { ...creature, nonEvolution: true })), to: 'shield' }],
  }),
  'シールド・プラス-このクリーチャーをバトルゾーンに出した時、自分の山札の上から１枚目を裏向きのまま、自分のシールドいずれかの下に置いてもよい。(こうして重ねたカードの束を１枚のシールドとみなす)': mayEnter({ type: 'shieldPlus', count: 1 }),
  'このクリーチャーがバトルに勝った時、バトルの後、このクリーチャーをアンタップしてもよい。': on({ when: 'onBattleWin', optional: true, effects: [untapSelf] }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から１枚目を裏向きにし、新しいシールドとして自分のシールドゾーンに加える。その後、相手の手札を１枚見ないで選び、捨てさせる。': enter(topToShield, { type: 'discardRandom', count: 1 }),
  // ── dmc67 ──
  'このクリーチャーが各ターンはじめてタップされた時、アンタップする。': on({ when: 'onTap', oncePerTurn: true, effects: [untapSelf] }),
  'このクリーチャーは、自分の墓地にあるファイアー・バード１体につき「パワーアタッカー+1000」を得る。': statics({ type: 'powerMod', amount: 1000, attackingOnly: true, appliesTo: self, perCount: { who: 'self', zone: 'graveyard', filter: { race: 'ファイアー・バード' } } }),
  '自分のドラゴンが攻撃する時、自分の山札の上から１枚目をすべてのプレイヤーに見せる。そのカードがクリーチャーであれば、このクリーチャーの下に置いてもよい。': on(
    ...(['onAttack', 'onOtherAttack'] as const).map((w): TriggeredAbility => ({
      when: w,
      ...(w === 'onOtherAttack' ? { who: 'self', filter: { race: 'ドラゴン' } } : {}),
      effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: creature, pickTo: 'under', restTo: 'top' }],
    })),
  ),
  'メテオバーン-このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを３枚選び墓地に置いてもよい。そうした場合、相手のクリーチャーをパワーの合計が9000以下になるように好きな数選び、破壊する。このようにして、名前に《紫電》とあるドラゴンを自分の墓地に置いた場合、このクリーチャーをアンタップする。': on({
    when: 'onAttack',
    optional: true,
    condition: { type: 'underCount', min: 3 },
    effects: [
      { type: 'discardUnder', count: 3 },
      then(when(anyChosen({ nameIncludes: '紫電', race: 'ドラゴン' }), untapSelf), { type: 'destroy', target: { ...upTo(foe(99, creature)), maxTotalPower: 9000 } }),
    ],
  }),
  'このクリーチャーまたは、自分の、名前に《ルピア》とあるクリーチャーをバトルゾーンに出した時、バトルゾーンにある相手のクリーチャーを１体選び、タップしてもよい。': on(
    { when: 'onSummon', effects: [{ type: 'tap', target: upTo(foe(1)) }] },
    { when: 'onOtherSummon', who: 'self', filter: { ...creature, nameIncludes: 'ルピア' }, effects: [{ type: 'tap', target: upTo(foe(1)) }] },
  ),
  'バトルゾーンに自分の、名前に《NEX》または《XX》とあるクリーチャーがある時、このクリーチャーは「パワーアタッカー+5000」と「T・ブレイカー」を得る。': statics(
    grant({ powerAttacker: 5000, breaker: 3 }, self, count({ filter: { ...creature, anyOf: [{ nameIncludes: 'NEX' }, { nameIncludes: 'XX' }] } }, '>=', 1)),
  ),
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目をすべてのプレイヤーに見せる。それがファイアー・バードであれば、バトルゾーンに出してもよい。それがドラゴンであれば、相手のパワー4000以下のクリーチャーを１体破壊する。それが《超竜サンバースト・NEX》であれば、バトルゾーンにあるこのクリーチャーの上に置いてもよい。': attack(
    revealTop,
    when({ type: 'chosenMatches', filter: { race: 'ファイアー・バード' } }, may({ type: 'move', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen' }, to: 'battle' })),
    when({ type: 'chosenMatches', filter: { race: 'ドラゴン' } }, { type: 'destroy', target: foe(1, { maxPower: 4000 }), keepChosen: true }),
    when({ type: 'chosenMatches', filter: { nameEquals: '超竜サンバースト・NEX' } }, may({ type: 'move', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen' }, to: 'battle', ontoSource: true })),
  ),
  'このカードは、コストを支払わずに、名前に《ルピア》とあるクリーチャーにクロスしてもよい。': statics({ type: 'freeCross', filter: { nameIncludes: 'ルピア' } }),
  'バトルゾーンに自分の《ボルメテウス・武者・ドラゴン》または名前に《NEX》とあるドラゴンがあれば、このクリーチャー以外の、バトルゾーンにある自分のドラゴンはすべて「パワーアタッカー+4000」を得、シールドをさらに１枚ブレイクする。': statics(
    grant({ powerAttacker: 4000, extraBreak: 1 }, { owner: 'self', excludeSelf: true, filter: { race: 'ドラゴン' } }, count({ filter: { ...creature, anyOf: [{ nameEquals: 'ボルメテウス・武者・ドラゴン' }, { nameIncludes: 'NEX', race: 'ドラゴン' }] } }, '>=', 1)),
  ),
  '自分の、名前に《紫電》とあるドラゴンが攻撃する時、それよりパワーの小さい相手のクリーチャーを１体破壊する。': on({ when: 'onOtherAttack', who: 'self', filter: { nameIncludes: '紫電', race: 'ドラゴン' }, effects: [{ type: 'destroy', target: foe(1, { subjectRel: { stat: 'power', cmp: 'lt' } }) }] }),
  'セイバー-名前に《紫電》とあるドラゴン(自分の、名前に《紫電》とあるドラゴン１体が破壊される時、このクリーチャーをかわりに破壊してもよい)': instead({ subject: 'otherOwn', filter: { nameIncludes: '紫電', race: 'ドラゴン' }, instead: 'destroySelf', optional: true }),
  'バトルゾーンにあるドラゴンはすべて、タップされていないクリーチャーを攻撃できる。': statics(grant({ attackUntapped: true }, { owner: 'any', filter: { race: 'ドラゴン' } })),
  '名前に《NEX》とある自分のクリーチャーがバトルする時、このクリーチャーを破壊してもよい。そうした場合、そのクリーチャーをアンタップし、バトルに勝たせる。': statics({ type: 'sacrificeToWin', filter: { nameIncludes: 'NEX' } }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から２枚をすべてのプレイヤーに見せてもよい。その中から名前に《超次元》とある呪文を１枚選んで自分の手札に加え、残りを墓地に置く。': mayEnter({ type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickFilter: { ...spell, nameIncludes: '超次元' }, pickTo: 'hand', restTo: 'graveyard' }),
  'バトルゾーンにある自分の他の、名前に《NEX》または《ルピア》とあるクリーチャーすべてのパワーは+1000される。': statics({ type: 'powerMod', amount: 1000, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, anyOf: [{ nameIncludes: 'NEX' }, { nameIncludes: 'ルピア' }] } } }),
  'このクリーチャーが破壊される時、墓地に置くかわりに自分のマナゾーンに置いてもよい。そうした場合、ドラゴンを１体、自分のマナゾーンから手札に戻してもよい。': instead({ instead: 'toMana', optional: true, then: [{ type: 'move', target: upTo(mine('mana', 1, { ...creature, race: 'ドラゴン' })), to: 'hand' }] }),
  // ── dmc66 ──
  '誰も、光以外のクリーチャーを召喚したり、光以外の呪文を唱えることはできない。': statics({ type: 'cannotSummon', who: 'both', filter: { not: { civilization: 'light' } } }, { type: 'cannotCast', who: 'both', filter: { not: { civilization: 'light' } } }),
  'メテオバーン-このクリーチャーがバトルゾーンを離れる時、かわりにこのクリーチャーの下にあるカードを１枚選び墓地に置いてもよい。': instead({ event: 'leaveBattle', instead: 'stay', optional: true, condition: { type: 'underCount', min: 1 }, then: [{ type: 'discardUnder', count: 1 }] }),
  '相手がクリーチャーを選ぶ時、《光器ペトローバ》を選ぶことはできない。': statics(grant({ untargetable: true }, { owner: 'self', filter: { nameEquals: '光器ペトローバ' } })),
  'このクリーチャーが破壊される時、かわりに相手のクリーチャーを１体破壊してもよい。': instead({ instead: 'stay', optional: true, condition: count({ who: 'opponent', filter: creature }, '>=', 1), then: [{ type: 'destroy', target: foe(1) }] }),
  'メテオバーン-このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを好きな数、自分の墓地に置いてもよい。こうして墓地に置いたカード１枚につき、相手の手札から１枚見ないで選ぶ。その後、相手はそれを見せて、自身の山札の一番下に置く。': attack(
    { type: 'discardUnder', count: 1, upTo: true },
    then({ type: 'discardRandom', count: 1, perChosen: true, to: 'deckBottom' }),
  ),
  '究極進化-自分の進化アーマード・ドラゴンまたは進化ファイアー・バード１体の上に置く。': { evolveSpec: { zones: ['battle'], count: 1, filter: { evolution: true, races: ['アーマード・ドラゴン', 'ファイアー・バード'] } } },
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から５枚を表向きにする。その中からクリーチャーを好きな数、コストを支払わずに召喚してもよい。その後、残りのカードを墓地に置く。': enter({ type: 'lookAtTop', count: 5, pickCount: 5, pickFilter: creature, pickTo: 'battle', restTo: 'graveyard' }),
  '攻撃のたびに手札を１枚捨てなければ、このクリーチャーは攻撃することができない。': {
    statics: [grant({ cannotAttack: true }, self, count({ zone: 'hand' }, '<=', 0))],
    abilities: [{ when: 'onAttack', effects: [{ type: 'move', target: mine('hand', 1), to: 'graveyard' }] }],
  },
  'ランチャーＥ：ドラゴン（この呪文を唱える時、バトルゾーンにある自分の、タップされていない、進化ではないドラゴンを好きな数タップする）自分の山札を見る。その中から、この呪文を唱える時にタップしたドラゴン１体につき、同じ名前のクリーチャーを１体選び、バトルゾーンに出してもよい。その後、山札をシャッフルする。': cast({ type: 'launcherE', race: 'ドラゴン' }),
  'このクリーチャーが相手のシールドをブレイクする時、相手はそのシールドを手札に加えるかわりに見せる。その中の「S・トリガー」を持つ呪文をすべて、自分がコストを支払わずに唱え、その後持ち主の墓地に置く。それ以外のカードを、持ち主の手札に加える。': { keywords: { breakCastsTriggers: true } },
  'メテオバーン-このクリーチャーがこのターンはじめて攻撃する時、このクリーチャーの下にあるカードを２枚まで墓地に置いてもよい。このようにしてドラゴンを墓地に置いた場合、このクリーチャーをアンタップする。このようにしてエンジェル・コマンドを墓地に置いた場合、このクリーチャーがこのターン中に破壊される時、破壊するかわりにバトルゾーンにとどまる。': on({
    when: 'onAttack',
    oncePerTurn: true,
    effects: [
      { type: 'discardUnder', count: 2, upTo: true },
      then(when(anyChosen({ race: 'ドラゴン' }), untapSelf), when(anyChosen({ race: 'エンジェル・コマンド' }), { type: 'grantKeyword', target: 'self', keywords: { stayOnDestroy: true } })),
    ],
  }),
  '進化V-自分のドラゴン・ゾンビ１体とファイアー・バード１体を重ねた上に置く。': { evolveSpec: { zones: ['battle'], count: 2, slots: [{ race: 'ドラゴン・ゾンビ' }, { race: 'ファイアー・バード' }] } },
  'パワー5000以下の相手のクリーチャーを１体破壊する。相手がそのクリーチャーを墓地に置いた時、自分の山札を見る。その中から、墓地に置かれた相手のクリーチャーとコストが同じクリーチャーを１体選び、バトルゾーンに出してもよい。その後、山札をシャッフルする。': cast(
    { type: 'destroy', target: foe(1, { maxPower: 5000 }) },
    { type: 'ifChosen', nowIn: 'graveyard', then: [{ type: 'move', target: upTo(mine('deck', 1, { ...creature, refCost: 'eq' })), to: 'battle' }, { type: 'shuffleDeck' }] },
  ),
  'このクリーチャーが相手プレイヤーを攻撃してブロックされなかった時、カードを３枚引き、相手の手札を３枚見ないで選び捨てさせ、相手のパワー6000以下のクリーチャーを１体破壊してもよい。': on({ when: 'onUnblocked', optional: true, effects: [{ type: 'draw', count: 3 }, { type: 'discardRandom', count: 3 }, { type: 'destroy', target: foe(1, { maxPower: 6000 }) }] }),
  '自分の手札に加えられるシールドカードはすべて「S・トリガー」を得る。': statics({ type: 'shieldTriggerGrant', filter: {} }),
  '相手は、手札をすべてのプレイヤーに見せてプレイする。': { keywords: { foeHandOpen: true } },
  'このクリーチャーがバトルゾーンを離れる時、バトルゾーンから離れずにとどまる。': instead({ event: 'leaveBattle', instead: 'stay' }),
  '城-自分のシールドをひとつ選び、このカードを付けて要塞化する。その要塞化されたシールドがシールドゾーンから離れた時、このカードを自分の墓地に置く。（「S・トリガー」能力を使う場合は、このカードを墓地に置く前に使う）': { keywords: {} },
  '自分のクリーチャーはすべてのバトルに勝つ。': statics(grant({ winsAllBattles: true }, { owner: 'self', filter: creature })),
  'この城を付けて要塞化したシールドが他の城によって要塞化されていなければ、そのシールドが相手のクリーチャーにブレイクされる時、かわりに自分のシールドを１枚手札に加えてもよい。': statics({ type: 'castleShieldToHand' }),
  'このクリーチャーがブロックされた時、相手は手札をすべて捨てる。': on({ when: 'onBlocked', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all' }, to: 'graveyard' }] }),
  'このクリーチャーが相手を攻撃してブロックされなかった時、相手のパワー3000以下のクリーチャーを１体破壊してもよい。': on({ when: 'onUnblocked', effects: [{ type: 'destroy', target: upTo(foe(1, { maxPower: 3000 })) }] }),
  'このクリーチャーがリンクしていて攻撃する時、相手のマナゾーンからカードを２枚まで選び、持ち主の墓地に置いてもよい。': on({ when: 'onAttack', condition: { type: 'godLinked' }, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'mana', count: 2, upTo: true }, to: 'graveyard' }] }),
  '進化-自分の火または自然のクロスギア１枚の上に置く。': { keywords: { gearEvolve: { civilizations: ['fire', 'nature'] } } },
  'これをクロスしたクリーチャーが進化ではないアーマード・ドラゴンの場合、そのクリーチャーが攻撃する時、自分の山札を見る。その中から同じ名前のクリーチャーを１体、バトルゾーンにタップして出してもよい。その後、山札をシャッフルする。': on({
    when: 'onAttack',
    viaEquip: true,
    condition: { type: 'gearAttached', hostFilter: { race: 'アーマード・ドラゴン', nonEvolution: true } },
    effects: [{ type: 'move', target: upTo(mine('deck', 1, { ...creature, sameNameAsEquipped: true })), to: 'battle', tapped: true }, { type: 'shuffleDeck' }],
  }),
  'このクリーチャーをバトルゾーンに出した時、自分の手札を１枚裏向きにして、新しいシールドとしてシールドゾーンに加えてもよい。そうした場合、自分のシールドを１枚、手札に戻す。ただし、その「S・トリガー」は使えない。': enter({ type: 'move', target: upTo(mine('hand', 1)), to: 'shield' }, then({ type: 'move', target: mine('shield', 1), to: 'hand' })),
  // ── dmc65 ──
  '覚醒 - 自分のターンのはじめに、自分の墓地からファイアー・バードを５枚選び、山札に加えてシャッフルしてもよい。そうした場合、このクリーチャーをコストの大きいほうに裏返す。  （ゲーム開始時、サイキック・クリーチャーは山札には含めず、自分の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す）': on({
    when: 'onTurnStart',
    optional: true,
    condition: count({ zone: 'graveyard', filter: { race: 'ファイアー・バード' } }, '>=', 5),
    effects: [{ type: 'move', target: mine('graveyard', 5, { race: 'ファイアー・バード' }), to: 'deckTop' }, { type: 'shuffleDeck' }, { type: 'flipSelf', to: 'back' }],
  }),
  '相手のターン中に、このクリーチャーが自分の手札から捨てられる時、墓地に置くかわりにバトルゾーンに置いてもよい。': { keywords: { discardToBattle: 'may' } },
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から３枚をすべてのプレイヤーに見せる。その中からアーマード・ドラゴンとファイアー・バードをすべて手札に加え、残りを好きな順序で山札の一番下に戻す。見せたカードがすべてドラゴンだった場合、そのターン、このクリーチャーは「スピードアタッカー」を得る。': enter({
    type: 'revealMatching',
    count: 3,
    filter: { races: ['アーマード・ドラゴン', 'ファイアー・バード'] },
    allThen: { filter: { race: 'ドラゴン' }, effects: [{ type: 'grantKeyword', target: 'self', keywords: { speedAttacker: true } }] },
  }),
  // ── dmc64 ──
  'このターン、自分の「ブロッカー」を持つクリーチャーをバトルゾーンに出していなければ、このクリーチャーは相手プレイヤーを攻撃できない。': statics(
    grant({ cannotAttackPlayers: true }, self, { type: 'not', condition: count({ thisTurnLog: 'entered', filter: { ...creature, hasKeyword: 'blocker' } }, '>=', 1) }),
  ),
  'このクリーチャーが破壊される時、相手のクリーチャーを１体、かわりに破壊してもよい。': instead({ instead: 'stay', optional: true, condition: count({ who: 'opponent', filter: creature }, '>=', 1), then: [{ type: 'destroy', target: foe(1) }] }),
  '相手の呪文またはバトルゾーンにある相手のクリーチャーの能力によって、このクリーチャーがバトルゾーンを離れる時、自分はゲームに勝利する。': on({ when: 'onLeave', byFoe: true, effects: [{ type: 'winGame' }] }),
  [tapBody('自分の山札を見る。その中からドラゴンを１体選び、バトルゾーンに出してもよい。その後、山札をシャッフルする。そのクリーチャーは「スピードアタッカー」を得る。このターンの終わりに、そのクリーチャーを破壊する。')]: enter(
    { type: 'move', target: upTo(mine('deck', 1, { ...creature, race: 'ドラゴン' })), to: 'battle', grant: { keywords: { speedAttacker: true } }, endOfTurn: 'destroy' },
    shuffle,
  ),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から２枚を見て、そのうちの１枚を山札の一番下に戻す。': enter({ type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'deckBottom', restTo: 'top' }),
  [tapBody('自分の山札を見る。その中から名前に《ケンゴウグレンオー》とあるクリーチャーを１体選び、このクリーチャーの上に置いてもよい。その後、山札をシャッフルする。')]: enter(...stackFromDeck('ケンゴウグレンオー')),
  [tapBody('自分の山札を見る。その中から、名前に《ケンゴウグレンオー》とあるカード を１枚選び、バトルゾーンにあるこのクリーチャーの上に置いてもよい。その後、山札をシャッフルする。')]: enter(...stackFromDeck('ケンゴウグレンオー')),
  [tapBody('自分の山札を見る。その中から名前に《ワンケングレンオー》とあるカードを１枚選び、バトルゾーンにあるこのクリーチャーの上に置いてもよい。その後、山札をシャッフルする。')]: enter(...stackFromDeck('ワンケングレンオー')),
  [tapBody('自分の山札を見る。その中から、名前に《ワンケングレンオー》とあるカードを１枚選び、バトルゾーンにあるこのクリーチャーの上に置いてもよい。その後、山札をシャッフルする。')]: enter(...stackFromDeck('ワンケングレンオー')),
  [tapBody('相手の「ブロッカー」を持つクリーチャーをすべて破壊する。自分の山札を見る。その中から名前に《ケンゲキオージャ》とあるクリーチャーを１体選び、このクリーチャーの上に置いてもよい。その後、山札をシャッフルする。')]: enter(
    { type: 'destroy', target: { ...foe(1, { ...creature, hasKeyword: 'blocker' }), count: 'all' } },
    ...stackFromDeck('ケンゲキオージャ'),
  ),
  [tapBody('相手のパワー2000以下のクリーチャーをすべて破壊する。自分の山札を見る。その中から名前に《ゴウケンオー》とあるクリーチャーを１体選び、このクリーチャーの上に置いてもよい。その後、山札をシャッフルする。')]: enter(
    { type: 'destroy', target: { ...foe(1, { ...creature, maxPower: 2000 }), count: 'all' } },
    ...stackFromDeck('ゴウケンオー'),
  ),
  [tapBody('バトルゾーンにある自分のクロスギアを１枚、コストを支払わずにバトルゾーンにある自分のクリーチャー１体にクロスする。')]: enter({ type: 'attachGear', target: mine('battle', 1, { typeLabelIncludes: 'クロスギア' }), to: 'choose' }),
  'ソウルシフト': { selfCost: { amount: 1, per: { who: 'self', zone: 'under' }, unit: 1, min: 1, perEvolveCost: true } },
  'デッキ進化-自分の山札の上から１枚目をすべてのプレイヤーに見せる。そのカードがクリーチャーであれば、このクリーチャーをその上に重ねつつバトルゾーンに出す。そのカードがクリーチャー以外であれば、このクリーチャーを自分の手札に戻す。': { evolveSpec: { zones: [], count: 1, deckTop: { count: 1, creatureOnly: true } } },
  'このクリーチャーが破壊された時、このクリーチャーの下に重ねたカードを１枚、墓地からバトルゾーンに出してもよい。': on({ when: 'onDestroyed', effects: [{ type: 'move', target: upTo(mine('graveyard', 1, { ...creature, wasUnderSource: true })), to: 'battle' }] }),
  '自分のシールドが２枚以下であれば、このクリーチャーのパワーは+4000され、ブロックされない。': statics(
    { type: 'powerMod', amount: 4000, appliesTo: self, condition: count({ zone: 'shield' }, '<=', 2) },
    grant({ unblockable: true }, self, count({ zone: 'shield' }, '<=', 2)),
  ),
  'このクリーチャーをバトルゾーンに出した時、闇のクリーチャーを好きな数、自分の手札からマナゾーンに置いてもよい。その後、自分のマナゾーンにある呪文をその枚数まで選び、手札に戻す。戻した呪文の中から「ナイト・マジック」を持つ呪文を１枚、コストを支払わずに唱えてもよい。': enter(
    { type: 'move', target: upTo(mine('hand', 99, { ...creature, civilization: 'darkness' })), to: 'mana' },
    then(
      { type: 'move', target: { ...mine('mana', 1, spell), countOfChosen: true }, to: 'hand' },
      then({ type: 'playFree', target: { ...upTo(mine('hand', 1, { ...spell, textIncludes: 'ナイト・マジック' })), ref: 'chosen', refPick: true }, as: 'spell' }),
    ),
  ),
  'ブレイク・ボーナス(このクリーチャーの攻撃が終わった時、このクリーチャーがまだバトルゾーンにあれば、その攻撃中にブレイクしたシールド１枚につき、次の能力を１回使ってもよい)  ：自分の山札の上から１枚目をすべてのプレイヤーに見せる。そのカードがファイアー・バードでなければ、墓地に置く。そのカードがファイアー・バードであれば、バトルゾーンに出してもよい。': on({
    when: 'onAttackEnd',
    effects: [{
      type: 'repeat', per: 'brokeThisAttack', unit: 1, effects: [may(
        revealTop,
        when({ type: 'chosenMatches', filter: { race: 'ファイアー・バード' } }, may(chosenFromDeck('battle'))),
        when({ type: 'chosenMatches', filter: { not: { race: 'ファイアー・バード' } } }, chosenFromDeck('graveyard')),
      )],
    }],
  }),
  '自分の呪文を唱えるコストを１少なくしてもよい。ただし、コストは１より少なくならない。': statics({ type: 'costMod', amount: -1, minCost: 1, appliesTo: { owner: 'self', filter: spell } }),
  'このクリーチャーにクロスギアがクロスされていなければ、このクリーチャーはクリーチャーを攻撃できない。': statics(grant({ cannotAttackCreatures: true }, self, { type: 'not', condition: { type: 'crossed' } })),
  'G・ゼロ-このターンに自分が呪文を唱えていれば、このクリーチャーをコストを支払わずに召喚してもよい。': { gZero: { type: 'castThisTurn', who: 'self' } },
  'このクリーチャーはバトルに勝っても、バトルの後、破壊される。': { keywords: { suicideOnWin: true } },
  // ── dmc63 ──
  'このクリーチャーをバトルゾーンに出した時、自分の手札の枚数を数えてからすべて捨てる。その後、自分のシールドをすべて手札に加える。(ただし、その「S・トリガー」能力は使えない)その後、こうして捨てた手札１枚につき、自分の山札の上から裏向きのまま１枚ずつ、新しいシールドとして自分のシールドゾーンに加えてもよい。': enter(
    { type: 'move', target: mine('hand', 'all'), to: 'graveyard' },
    { type: 'repeat', per: 'chosen', unit: 1, first: [{ type: 'move', target: mine('shield', 'all'), to: 'hand' }], effects: [may(topToShield)] },
  ),
  'メテオバーン-このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを３枚まで墓地に置いてもよい。そうした場合、そのターン、こうして墓地に置いたカード１枚につき、バトルゾーンにあるクリーチャーすべてのパワーは-3000される。(パワー０以下のクリーチャーは破壊される)': attack(
    { type: 'discardUnder', count: 3, upTo: true },
    then({ type: 'powerMod', target: { owner: 'any', zone: 'battle', count: 'all' }, amount: -3000, perChosen: {} }),
  ),
  'バトルゾーンにある相手のクリーチャーを２体選ぶ。相手はその中から１体選んで自身の手札に戻し、もう１体を破壊する。その後、自分は相手のマナゾーンからカードを２枚選ぶ。相手はその中から１枚選んで自身の手札に戻し、もう１枚を墓地に置く。': cast(
    { type: 'splitFate', target: foe(2) },
    { type: 'splitFate', target: { owner: 'opponent', zone: 'mana', count: 2 } },
  ),
  'G・リンク《神帝アナ》または《神帝スヴァ》の左横、《神帝ムーラ》の上側。': { keywords: { gLink: 'topLeft', gLinkNames: ['神帝アナ', '神帝スヴァ', '神帝ムーラ'] } },
  'G・リンク《神帝アージュ》の右横、《神帝マニ》または《神帝ヴィシュ》の上側。': { keywords: { gLink: 'topRight', gLinkNames: ['神帝アージュ', '神帝マニ', '神帝ヴィシュ'] } },
  'G・リンク《神帝ムーラ》の右横、《神帝アナ》または《神帝スヴァ》の下側。': { keywords: { gLink: 'bottomRight', gLinkNames: ['神帝ムーラ', '神帝アナ', '神帝スヴァ'] } },
  'G・リンク《神帝マニ》または《神帝ヴィシュ》の左横、《神帝アージュ》の下側(バトルゾーンに自分の指定ゴッドがあれば、このカードをリンクしてもよい。リンクしたゴッドは、各ゴッドの特性〔パワーや能力〕を持つ１体のクリーチャーとなる。バトルゾーンを離れる時は、どちらか１枚を選ぶ)': { keywords: { gLink: 'bottomLeft', gLinkNames: ['神帝マニ', '神帝ヴィシュ', '神帝アージュ'] } },
  'このクリーチャーが他のゴッド３体とリンクしていて、このクリーチャーが攻撃またはブロックする時、このクリーチャーをアンタップしてもよい。': on(
    ...(['onAttack', 'onBlock'] as const).map((w): TriggeredAbility => ({ when: w, optional: true, condition: { type: 'and', conditions: [{ type: 'godLinked' }, { type: 'godLinkCount', min: 4 }] }, effects: [untapSelf] })),
  ),
  'このクリーチャーが破壊される時、自分のマナゾーンに闇のカードがあれば、このクリーチャーのかわりに自分のシールドを１枚墓地に置いてもよい。': instead({ instead: 'shieldToGrave', count: 1, optional: true, condition: { type: 'and', conditions: [count({ zone: 'mana', filter: { civilization: 'darkness' } }, '>=', 1), count({ zone: 'shield' }, '>=', 1)] } }),
  'このクリーチャーがゴッドとリンクした時、相手にバトルゾーンにある自身のクリーチャーを１体選ばせ、持ち主の手札に戻してもよい。': on({ when: 'onGodLinked', optional: true, effects: [{ type: 'move', target: { ...foe(1), chooser: 'owner' }, to: 'hand' }] }),
  'このクリーチャーがゴッドとリンクした時、カードを１枚引いてもよい。': on({ when: 'onGodLinked', optional: true, effects: [{ type: 'draw', count: 1 }] }),
  'このクリーチャーがゴッドとリンクした時、自分の手札を１枚捨ててもよい。そうした場合、ゴッドを１体、自分の墓地から手札に戻す。': on({ when: 'onGodLinked', effects: [{ type: 'move', target: upTo(mine('hand', 1)), to: 'graveyard' }, then({ type: 'move', target: mine('graveyard', 1, { race: 'ゴッド' }), to: 'hand' })] }),
  'このクリーチャーがゴッドとリンクした時、自分の手札を１枚捨ててもよい。そうした場合、相手の手札を１枚見ないで選び、捨てさせる。': on({ when: 'onGodLinked', effects: [{ type: 'move', target: upTo(mine('hand', 1)), to: 'graveyard' }, then({ type: 'discardRandom', count: 1 })] }),
  '覚醒 - 名前に《神帝》とある自分のクリーチャーをバトルゾーンに出した時、そのクリーチャーが他のカード３枚とリンクした場合、このクリーチャーをコストの大きいほうに裏返す。': on({ when: 'onOtherSummon', who: 'self', filter: { ...creature, nameIncludes: '神帝' }, condition: { type: 'godLinkCount', min: 4 }, effects: [{ type: 'flipSelf', to: 'back' }] }),
  'このクリーチャーが《神帝アージュ》とリンクしていて攻撃する時、バトルゾーンにある相手のクリーチャーを１体選んでもよい。そのターン、そのクリーチャーのパワーは-8000される。(パワー０以下のクリーチャーは破壊される)': on({ when: 'onAttack', condition: { type: 'linkedWith', names: ['神帝アージュ'] }, effects: [{ type: 'powerMod', target: upTo(foe(1)), amount: -8000 }] }),
  '自分の、名前に《神帝スヴァ》と書かれているカードがバトルゾーンを離れた時、自分はゲームに負ける。': on({ when: 'onLeave', effects: [{ type: 'loseGame' }] }),
  '自分のクリーチャーが攻撃する時、名前に《神帝》とあるゴッドを１体、自分の手札からバトルゾーンに出してもよい。': on({ when: 'onOtherAttack', who: 'self', effects: [{ type: 'move', target: upTo(mine('hand', 1, { race: 'ゴッド', nameIncludes: '神帝' })), to: 'battle' }] }),
  // ── dmc62 ──
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から３枚を表向きにする。その中からアーマード・ドラゴンとファイアー・バードをすべて手札に加え、残りを好きな順序で山札の一番下に戻す。表向きにしたカードがすべてドラゴンだった場合、そのターンの終わりまでこのクリーチャーは「スピードアタッカー」を得る。': enter({ type: 'revealMatching', count: 3, filter: { races: ['アーマード・ドラゴン', 'ファイアー・バード'] }, allThen: { filter: { race: 'ドラゴン' }, effects: [{ type: 'grantKeyword', target: 'self', keywords: { speedAttacker: true } }] } }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札を見る。その中から、このクリーチャーと同じ種族をひとつでも持つ進化クリーチャーを１体選び、相手に見せてから手札に加えてもよい。その後、山札をシャッフルする。': enter({ type: 'move', target: upTo(mine('deck', 1, { ...creature, evolution: true, raceOfSource: true })), to: 'hand' }, shuffle),
  'このクリーチャーが破壊された時、次のうちいずれかひとつを選ぶ。▶自分の山札を見て、その中からドラゴンを１体選び、相手に見せてから自分の手札に加える。その後、山札をシャッフルする。▶バトルゾーンにある自分のクリーチャー１体は、このターン、アンタップされているクリーチャーを攻撃でき、ターンの終わりまでパワーが+2000される。': on({
    when: 'onDestroyed',
    effects: [{
      type: 'chooseOne',
      options: [
        { label: '山札からドラゴンを1体手札に加える', effects: [{ type: 'move', target: upTo(mine('deck', 1, { ...creature, race: 'ドラゴン' })), to: 'hand' }, shuffle] },
        { label: '自分のクリーチャー1体は、このターンアンタップしているクリーチャーを攻撃でき、パワー+2000', effects: [{ type: 'grantKeyword', target: mine('battle', 1, creature), keywords: { attackUntapped: true } }, { type: 'powerMod', target: { ...mine('battle', 1), ref: 'chosen' }, amount: 2000 }] },
      ],
    }],
  }),
  '自分のターンの終わりに、このターンにバトルゾーンに出した自分の進化ではないアーマード・ドラゴンをすべて手札に戻す。': on({ when: 'onTurnEnd', who: 'self', effects: [{ type: 'move', target: mine('battle', 'all', { ...creature, race: 'アーマード・ドラゴン', nonEvolution: true, enteredThisTurn: true }), to: 'hand' }] }),
  'バトルゾーンにある自分の他の、名前に《ルピア》とあるクリーチャー１体につき、自分のドラゴンの召喚コストを１少なくしてもよい。ただし、コストは１より少なくならない。': statics({ type: 'costMod', amount: -1, minCost: 1, perCount: { who: 'self', zone: 'battle', filter: { ...creature, nameIncludes: 'ルピア', excludeSelf: true } }, appliesTo: { owner: 'self', filter: { ...creature, race: 'ドラゴン' } } }),
  '進化GV-名前に《ルピア》とある自分のクリーチャー３体を重ねた上に置く。': { evolveSpec: { zones: ['battle'], count: 3, filter: { nameIncludes: 'ルピア' } } },
  'バトルゾーンにある自分のドラゴンはすべて、タップされていないゴッドを攻撃できる。': statics(grant({ attackUntappedMatch: { race: 'ゴッド' } }, { owner: 'self', filter: { race: 'ドラゴン' } })),
  '自分のドラゴンがバトルする時、そのターン、そのドラゴンのパワーは+5000される。': statics({ type: 'doubleOnBattle', filter: { race: 'ドラゴン' }, amount: 5000 }),
  // ── dmc61 ──
  'このクリーチャーをバトルゾーンに出した時、自分の墓地にエンジェル・コマンドまたはドラゴンが１体でもあれば、自分の手札から「S・トリガー」付きの呪文を１枚、コストを支払わずに唱えてもよい。': on({ when: 'onSummon', condition: count({ zone: 'graveyard', filter: { ...creature, races: ['エンジェル・コマンド', 'ドラゴン'] } }, '>=', 1), effects: [{ type: 'playFromHandFree', filter: { ...spell, hasKeyword: 'shieldTrigger' } }] }),
  '自分の、 《黒神龍グールジェネレイド》以外のドラゴンが破壊された時、このクリーチャーが自分の墓地にあれば、このクリーチャーをバトルゾーンに戻してもよい。': on({ when: 'onOtherDestroyed', who: 'self', fromGrave: true, optional: true, filter: { race: 'ドラゴン', not: { nameEquals: '黒神龍グールジェネレイド' } }, effects: [{ type: 'move', target: mine('graveyard', 1, { selfOnly: true }), to: 'battle' }] }),
  '《ボルメテウス・武者・ドラゴン》の能力によって、相手のパワー6000以下のクリーチャーを１体破壊する時、かわりに相手のパワー12000以下のクリーチャーを１体破壊する。': statics({ type: 'destroyLimitUp', name: 'ボルメテウス・武者・ドラゴン', from: 6000, to: 12000 }),
  'このクリーチャーをバトルゾーンに出した時、相手のパワー6000以下のクリーチャーを１体破壊する。その後、バトルゾーンにある相手のパワーが6000より大きいクリーチャーを１体選び、持ち主の手札に戻す。': enter({ type: 'destroy', target: foe(1, { maxPower: 6000 }) }, { type: 'move', target: foe(1, { ...creature, minPower: 6001 }), to: 'hand' }),
  'このクリーチャーがリンクしていて、相手がクリーチャーを選ぶ時、相手はこのクリーチャーを選ぶことはできない。(ただし、このクリーチャーを攻撃またはブロックしてもよい)': statics(grant({ untargetable: true }, self, { type: 'godLinked' })),
  '相手がカードを引く時、それと同じ枚数のカードを引いてもよい。': on({ when: 'onDraw', who: 'opponent', optional: true, effects: [{ type: 'draw', count: 1 }] }),
  'このクリーチャーをバトルゾーンに出した時、プレイヤーをひとり選ぶ。そのプレイヤーのクリーチャーを１体破壊してもよい。そうした場合、そのプレイヤーの墓地から、《魔龍バベルギヌス》以外の進化ではないクリーチャーを１体選び、それをバトルゾーンに出す。': enter({
    type: 'chooseOne',
    options: (['self', 'opponent'] as const).map((owner) => ({
      label: owner === 'self' ? '自分' : '相手',
      effects: [
        { type: 'destroy' as const, target: { owner, zone: 'battle' as const, count: 1, upTo: true } },
        then({ type: 'move', target: { owner, zone: 'graveyard', count: 1, filter: { ...creature, nonEvolution: true, not: { nameEquals: '魔龍バベルギヌス' } } }, to: 'battle' }),
      ],
    })),
  }),
  'バトルゾーンにある自分のドラゴンとフェニックスは、タップされていないクリーチャーを攻撃できる。': statics(grant({ attackUntapped: true }, { owner: 'self', filter: { races: ['ドラゴン', 'フェニックス'] } })),
  'このクリーチャーがバトルゾーンを離れる時、かわりに自分の墓地またはマナゾーンから火のクリーチャーを好きな数、手札に戻してもよい。そうした場合、このクリーチャーを山札に戻し、シャッフルする。': instead({ event: 'leaveBattle', instead: 'toDeckShuffle', optional: true, then: [{ type: 'move', target: { ...upTo(mine('graveyard', 99, { ...creature, civilization: 'fire' })), extraZones: ['mana'] }, to: 'hand' }] }),
  '自分の多色クリーチャーは、シールドをさらに１枚ブレイクする。': statics(grant({ extraBreak: 1 }, { owner: 'self', filter: { multicolor: true } })),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある自分の、ミステリー・トーテム以外の種族１種類につき１枚、カードを引いてもよい。': mayEnter({ type: 'repeat', per: { who: 'self', zone: 'battle', filter: creature, distinctRaces: { exceptRace: 'ミステリー・トーテム' } }, unit: 1, effects: [{ type: 'draw', count: 1 }] }),
  '相手のシールドが１枚もない時、このクリーチャーは攻撃することができない。': statics(grant({ cannotAttack: true }, self, count({ who: 'opponent', zone: 'shield' }, '<=', 0))),
  '自分のドラゴンが攻撃する時、自分の山札の上から１枚目を表向きにしてもよい。そうした場合、そのカードがドラゴンであれば手札に加え、ドラゴンでなければマナゾーンに置く。': on(
    ...(['onAttack', 'onOtherAttack'] as const).map((w): TriggeredAbility => ({
      when: w,
      optional: true,
      ...(w === 'onOtherAttack' ? { who: 'self', filter: { race: 'ドラゴン' } } : {}),
      effects: [revealTop, when({ type: 'chosenMatches', filter: { race: 'ドラゴン' } }, chosenFromDeck('hand')), when({ type: 'chosenMatches', filter: { not: { race: 'ドラゴン' } } }, chosenFromDeck('mana'))],
    })),
  ),
  'バトルゾーンにある自分の、コスト４以上のクリーチャーすべてのパワーは+3000され、種族にアポロニア・ドラゴンとアース・ドラゴンを追加する。': statics(
    { type: 'powerMod', amount: 3000, appliesTo: { owner: 'self', filter: { ...creature, minCost: 4 } } },
    { type: 'addRace', race: 'アポロニア・ドラゴン', minCost: 4 },
    { type: 'addRace', race: 'アース・ドラゴン', minCost: 4 },
  ),
  '自分の山札の上から、クリーチャーが出るまでカードを表向きにする。そのクリーチャーよりパワーの小さいクリーチャーをすべて破壊する。表向きにしたカードをすべて自分の墓地に置く。': cast({ type: 'revealUntilDestroySmaller' }),
  'このクリーチャーが破壊された時、自分の山札を見る。その中から「S・トリガー」付き呪文を１枚選び、相手に見せてから自分の手札に加えてもよい。その後、山札をシャッフルする。': on({ when: 'onDestroyed', effects: [{ type: 'move', target: upTo(mine('deck', 1, { ...spell, hasKeyword: 'shieldTrigger' })), to: 'hand' }, shuffle] }),
  'このクリーチャーをバトルゾーンに出した時、自分の手札を１枚裏向きにして、新しいシールドとしてシールドゾーンに加えてもよい。そうした場合、自分のシールドを１枚、手札に加える。ただし、その「S・トリガー」は使えない。': enter({ type: 'move', target: upTo(mine('hand', 1)), to: 'shield' }, then({ type: 'move', target: mine('shield', 1), to: 'hand' })),
  '自分のマナゾーンのカードがすべて火のカードであれば、このクリーチャーのパワーは+1000され、「スピードアタッカー」を得る。(「スピードアタッカー」を得たクリーチャーは召喚酔いしない)': statics(
    { type: 'powerMod', amount: 1000, appliesTo: self, condition: manaAll('fire') },
    grant({ speedAttacker: true }, self, manaAll('fire')),
  ),
  '相手のターン中、このクリーチャーが自分の手札から捨てられる時、墓地に置くかわりにバトルゾーンに出してもよい。': { keywords: { discardToBattle: 'may' } },
  'このクリーチャーをバトルゾーンに出した時、そのターン、バトルゾーンにある自分のクリーチャーはすべて「スピードアタッカー」と「スレイヤー」を得る。そのターン中、それらのクリーチャーが破壊される時、墓地に置くかわりに自分のマナゾーンに置く。': enter({ type: 'grantKeyword', target: mine('battle', 'all', creature), keywords: { speedAttacker: true, slayer: true, destroyToMana: true } }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から５枚まで見て、好きな順序で山札に戻す。': enter({ type: 'lookAtTop', count: 5, pickCount: 5, ordered: true, pickTo: 'deckTop', restTo: 'top' }),
  '自分の山札の上から３枚を見る。その中から１枚を手札に加え、１枚を山札の一番下に戻し、残りの１枚を山札の一番上に置く。': cast({ type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickTo: 'hand', more: [{ pickCount: 1, mustPick: true, pickTo: 'deckBottom' }], restTo: 'top' }),
  // ── dmc60 ──
  'このクリーチャーが覚醒した時、他のゴッド以外のクリーチャーをすべて破壊する。その後、各プレイヤーは、ゴッド以外のカードをすべて自身のマナゾーンから墓地に置く。': on({ when: 'onAwaken', effects: [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, excludeSelf: true, not: { race: 'ゴッド' } } } }, { type: 'move', target: { owner: 'any', zone: 'mana', count: 'all', filter: { not: { race: 'ゴッド' } } }, to: 'graveyard' }] }),
  'このクリーチャーをバトルゾーンに出した時、闇以外のクリーチャーをすべて破壊する。その後、各プレイヤーは闇以外のカードをすべて、自身のマナゾーンから持ち主の墓地に置く。': enter({ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, not: { civilization: 'darkness' } } } }, { type: 'move', target: { owner: 'any', zone: 'mana', count: 'all', filter: { not: { civilization: 'darkness' } } }, to: 'graveyard' }),
  '相手のクリーチャーが破壊された時、自分の山札をシャッフルした後、上から１枚目を表向きにする。そのカードが進化ではないデーモン・コマンドであれば、バトルゾーンに出す。それ以外の場合、自分の手札に加える。': on({ when: 'onOtherDestroyed', who: 'opponent', effects: [shuffle, revealTop, when({ type: 'chosenMatches', filter: { ...creature, race: 'デーモン・コマンド', nonEvolution: true } }, chosenFromDeck('battle')), when({ type: 'chosenMatches', filter: { not: { ...creature, race: 'デーモン・コマンド', nonEvolution: true } } }, chosenFromDeck('hand'))] }),
  '自分の他の、名前に《死神》とあるクリーチャーをバトルゾーンに出した時、自分の墓地からそのクリーチャーよりコストが小さく、名前に《死神》とあるクリーチャーを１体選んでもよい。その選んだクリーチャーを手札に戻す。': on({ when: 'onOtherSummon', who: 'self', filter: { ...creature, nameIncludes: '死神' }, effects: [{ type: 'move', target: upTo(mine('graveyard', 1, { ...creature, nameIncludes: '死神', subjectRel: { stat: 'cost', cmp: 'lt' } })), to: 'hand' }] }),
  '自分のマナゾーンのカードがすべて闇のカードであれば、このクリーチャーのパワーは+2000される。': statics({ type: 'powerMod', amount: 2000, appliesTo: self, condition: manaAll('darkness') }),
  'このクリーチャーが攻撃する時、自分のマナゾーンのカードがすべて闇のカードであれば、相手の手札を１枚見ないで選び、捨てさせる。': on({ when: 'onAttack', condition: manaAll('darkness'), effects: [{ type: 'discardRandom', count: 1 }] }),
  'このクリーチャーは、アンタップされているナイト、サムライ、シノビを攻撃できる。': { keywords: { attackUntappedMatch: { races: ['ナイト', 'サムライ', 'シノビ'] } } },
  'このクリーチャーが攻撃できる時、自分の他のクリーチャーを１体破壊してもよい。そうした場合、このターン、このクリーチャーはアンタップされている進化ではないクリーチャーを攻撃できる。  このクリーチャーは、相手プレイヤーを攻撃できない。': {
    keywords: { cannotAttackPlayers: true },
    abilities: [{ when: 'onTapAbility', noTap: true, oncePerTurn: true, onceKey: 'attackUntapped', condition: count({ filter: { ...creature, excludeSelf: true } }, '>=', 1), effects: [{ type: 'destroy', target: mine('battle', 1, { ...creature, excludeSelf: true }) }, then({ type: 'grantKeyword', target: 'self', keywords: { attackUntappedMatch: { nonEvolution: true } } })] }],
  },
  'バトルゾーンにある自分のクリーチャーを相手が選ぶ時、名前に《ルピア》とあるクリーチャーを選ぶことはできない。(ただし、その選ばれないクリーチャーを攻撃またはブロックしてもよい)': statics(grant({ untargetable: true }, { owner: 'self', filter: { ...creature, nameIncludes: 'ルピア' } })),
  '自分のドラゴンは、バトルゾーンにある自分の、名前に《ルピア》とあるクリーチャー１体につきさらに１枚シールドをブレイクする。': statics({ type: 'breakerBonus', amount: 1, unit: 1, perCount: { who: 'self', zone: 'battle', filter: { ...creature, nameIncludes: 'ルピア' } }, appliesTo: { owner: 'self', filter: { race: 'ドラゴン' } } }),
  // ── dmc59 ──
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある自分のクロスギアを１枚、コストを支払わずにこのクリーチャーにクロスしてもよい。': mayEnter({ type: 'attachGear', target: mine('battle', 1, { typeLabelIncludes: 'クロスギア' }), to: 'self' }),
  'このカードがどのクリーチャーにもクロスされていない時、自分のドラゴンとサムライ・クリーチャーの召喚コストを１少なくしてもよい。ただし、コストは１より少なくならない。': statics({ type: 'costMod', amount: -1, minCost: 1, appliesTo: { owner: 'self', filter: { ...creature, anyOf: [{ race: 'ドラゴン' }, { race: 'サムライ' }] } }, condition: { type: 'not', condition: { type: 'gearAttached' } } }),
  'このクリーチャーは、このクリーチャーにクロスされたクロスギア１枚につき、シールドをさらに１枚ブレイクする。': statics({ type: 'breakerBonus', amount: 1, unit: 1, perCount: { who: 'self', zone: 'battle', withPermanents: true, filter: { crossedOnSource: true } } }),
  '相手の呪文によってこのクリーチャーがバトルゾーンを離れる時、かわりに、このクリーチャーにクロスしてあるクロスギアを１枚墓地に置いてもよい。': instead({ event: 'leaveBattle', instead: 'payCards', byOpponentEffect: true, optional: true, pay: { from: 'battle', count: 1, filter: { crossedOnSource: true }, to: 'graveyard' } }),
  '自分のジャイアントの召喚コストを最大２まで、少なくしてもよい。ただし、コストは１より少なくならない。': statics({ type: 'costMod', amount: -2, minCost: 1, appliesTo: { owner: 'self', filter: { ...creature, race: 'ジャイアント' } } }),
  'G・ゼロ -バトルゾーンに自分のサムライが５枚以上あり、自分の《ボルメテウス・剣誠・ドラゴン》が１体もなければ、このクリーチャーをコストを支払わずに召喚してもよい。': { gZero: { type: 'and', conditions: [count({ filter: { race: 'サムライ' } }, '>=', 5), count({ filter: { nameEquals: 'ボルメテウス・剣誠・ドラゴン' } }, '<=', 0)] } },
  // ── dmc58 ──
  '相手のシールドが自分より多ければ、この呪文を唱えることができる。': { keywords: { castCondition: { type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '>', right: { who: 'self', zone: 'shield' } } } },
  '自分のシールドと同じ数のシールドを、相手は自身のシールドゾーンから選ぶ。相手は残りのシールドを手札に加える。(その「S・トリガー」を使ってもよい)': cast({ type: 'repeat', per: { who: 'opponent', zone: 'shield' }, unit: 1, effects: [when({ type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '>', right: { who: 'self', zone: 'shield' } }, { type: 'move', target: { owner: 'opponent', zone: 'shield', count: 1, chooser: 'owner' }, to: 'hand', shieldTrigger: true })] }),
  '自分の《邪眼皇ロマノフI世》の能力によって、墓地にあるこの呪文を唱えた場合、そのターン、バトルゾーンにある相手の他のクリーチャーすべてのパワーは-5000される。': cast(when({ type: 'castByName', name: '邪眼皇ロマノフ' }, { type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 'all', exceptChosen: true }, amount: -5000 })),
  '自分の墓地にあるカードの枚数と、コストが同じかそれ以下の相手のクリーチャーを１体破壊する。': cast({ type: 'destroy', target: foe(1, { maxCostCount: { who: 'self', zone: 'graveyard' } }) }),
  'トライ・G・リンク《邪神M・ロマノフ》の右横または《邪神C・ロマノフ》の左横、またはその間。(バトルゾーンに自分の指定ゴッドがあれば、このカードをリンクしてもよい。リンクしたゴッドは、各ゴッドの特性〔パワーや能力〕を持つ１体のクリーチャーとなる。バトルゾーンを離れる時は、いずれか１枚を選ぶ)': { keywords: { gLink: 'center', gLinkNames: ['邪神M・ロマノフ', '邪神C・ロマノフ'] } },
  '次のうちいずれかひとつを選ぶ。 相手のパワー5000以下のクリーチャーを１体破壊する。 コスト３以下のクリーチャーを１体、自分の墓地からバトルゾーンに出す。': cast({ type: 'chooseOne', bothIf: count({ filter: { ...creature, evolution: true } }, '>=', 1), options: [
    { label: 'パワー5000以下を破壊', effects: [{ type: 'destroy', target: foe(1, { maxPower: 5000 }) }] },
    { label: '墓地からコスト3以下を出す', effects: [{ type: 'move', target: mine('graveyard', 1, { ...creature, maxCost: 3 }), to: 'battle' }] },
  ] }),
  '爆進ダブル(バトルゾーンに自分の進化クリーチャーがあれば、この効果を両方とも選んでもよい)': {},
  'このクリーチャーが攻撃する時、自分の墓地にある闇または火の呪文を、コストの合計が７以下になるように好きな枚数選び、コストを支払わずに唱えてもよい。その後、その呪文を好きな順序で自分の山札の一番下に置く。': on({ when: 'onAttack', effects: [{ type: 'playFree', after: 'deckBottom', target: { owner: 'self', zone: 'graveyard', count: 'all', upTo: true, maxTotalCost: 7, filter: { ...spell, civilizations: ['darkness', 'fire'] } } }] }),
  // ── dmc57 ──
  '自分のゴッドが破壊される時、そのゴッドを墓地に置くかわりに自分の手札に戻してもよい。': instead({ subject: 'anyOwn', filter: { race: 'ゴッド' }, instead: 'toHand', optional: true }),
  'このクリーチャーがリンクしていて攻撃する時、相手のクリーチャーを１体破壊してもよい。': on({ when: 'onAttack', condition: { type: 'godLinked' }, optional: true, effects: [{ type: 'destroy', target: foe(1) }] }),
  '自分のリンクしているゴッド１体につき、この呪文を唱えるコストを最大３少なくしてもよい。ただし、コストは１より少なくならない。': { selfCost: { amount: 3, per: { who: 'self', zone: 'battle', filter: { godLinked: true } }, unit: 1, min: 1 } },
  'このクリーチャーは、リンクしている時「Q・ブレイカー」を得、自分のターンの終わりにアンタップされる。(「Q・ブレイカー」を得たクリーチャーはシールドを４枚ブレイクする)': {
    statics: [grant({ breaker: 4 }, self, { type: 'godLinked' })],
    abilities: [{ when: 'onTurnEnd', condition: { type: 'godLinked' }, effects: [untapSelf] }],
  },
  'このクリーチャーをバトルゾーンに出した時、次のうちいずれかひとつを選んでもよい。': mayEnter({ type: 'chooseOne', options: [
    { label: '呪文を唱える', effects: [{ type: 'playFree', as: 'spell', target: upTo(mine('deck', 1, { ...spell, maxCost: 4 })) }, shuffle] },
    { label: 'クロスギアを出す', effects: [{ type: 'move', target: upTo(mine('deck', 1, { typeLabelIncludes: 'クロスギア', maxCost: 4 })), to: 'battle' }, shuffle] },
  ] }),
  // 選択肢の行（▶ がなく1行ずつに分かれる文面）。中身は上の行が持つ
  '自分の山札を見る。その中からコストが４以下の呪文を１枚選び、山札をシャッフルしてからその呪文をコストを支払わずに唱える。': {},
  '自分の山札を見る。その中からコストが４以下のクロスギアを１枚選び、山札をシャッフルしてからそのクロスギアをコストを支払わずにジェネレートする。': {},
  '自分の山札を見る。その中からコストが４以下のクロスギアを１枚選び、山札をシャッフルしてからそのクロスギアをバトルゾーンに出す。': {},
  '文明をひとつ選ぶ。バトルゾーンにある自分の、選んだ文明のクリーチャーを１体、マナゾーンに置いてもよい。そうした場合、そのクリーチャーと文明が同じで、コストが自分のマナゾーンにあるカードの枚数と同じかそれ以下のクリーチャーを自分のマナゾーンから１体選び、バトルゾーンに出す。': cast({ type: 'move', target: upTo(mine('battle', 1, creature)), to: 'mana' }, then({ type: 'move', target: mine('mana', 1, { ...creature, civOfChosen: true, maxCostCount: { who: 'self', zone: 'mana' } }), to: 'battle' })),
  'このクリーチャーをバトルゾーンに出した時、自分のマナゾーンにある文明を数える。その数と同じ枚数のカードを自分の山札の上から見てもよい。その中から１枚を自分の手札に加える。残りをすべて好きな順序で山札の一番下に戻す。': mayEnter({ type: 'lookAtTop', count: 0, countOf: { who: 'self', zone: 'mana', distinctCivs: true }, pickCount: 1, pickTo: 'hand', restTo: 'deckBottom', ordered: true }),
  'バトルゾーンにある自分のゴッドを数える。自分の山札の上から、その数と同じ枚数のカードを、新しいシールドとしてシールドゾーンに加える。その後、自分のシールドをすべて見る。その中から好きな数のゴッドを選び、バトルゾーンに出してもよい。': cast({ type: 'repeat', per: { who: 'self', zone: 'battle', filter: { ...creature, race: 'ゴッド' } }, unit: 1, effects: [topToShield] }, { type: 'move', target: { owner: 'self', zone: 'shield', count: 'all', upTo: true, filter: { ...creature, race: 'ゴッド' } }, to: 'battle' }),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある相手のクリーチャーを１体選ぶ。自分のマナゾーンにゴッドがあれば、そのターン、その選んだクリーチャーのパワーは-4000される。自分のマナゾーンにゴッドがない場合、そのターン、その選んだクリーチャーのパワーは-2000される。': enter(
    when(count({ zone: 'mana', filter: { race: 'ゴッド' } }, '>=', 1), { type: 'powerMod', target: foe(1), amount: -4000 }),
    when(count({ zone: 'mana', filter: { race: 'ゴッド' } }, '<=', 0), { type: 'powerMod', target: foe(1), amount: -2000 }),
  ),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある自分の、名前に《ゼン》と《アク》とあるゴッド１体のリンクを外してもよい。そうした場合、自分の山札を見る。その中から《バイオレンス・ヘヴン》または《ゴッド・ブリンガー》または《ゴッド・サーガ》のいずれか１枚を選んでもよい。山札をシャッフルする。その後、その呪文をコストを支払わずに唱えてもよい。': enter({ type: 'unlinkGod', names: ['ゼン', 'アク'] }, then({ type: 'playFree', as: 'spell', target: upTo(mine('deck', 1, { anyOf: ['バイオレンス・ヘヴン', 'ゴッド・ブリンガー', 'ゴッド・サーガ'].map((nameEquals) => ({ nameEquals })) })) }, shuffle)),
  'このクリーチャーがバトルゾーンを離れる時、バトルゾーンに自分のゴッドがあれば、このクリーチャーはバトルゾーンを離れるかわりにとどまる。': instead({ event: 'leaveBattle', instead: 'stay', condition: count({ filter: { race: 'ゴッド' } }, '>=', 1) }),
  // ── dmc56 ──
  'S・バック- 火(火のカードを自分のシールドゾーンから手札に加える時、そのカードを捨ててもよい。そうした場合、コストを支払わずにこのクリーチャーを召喚する)': { keywords: { sBack: 'fire' } },
  'このクリーチャーをバトルゾーンに出した時、ティラノ・ドレイクの上に置いた場合、相手のパワー4000以下のクリーチャーを１体破壊する。': enter(when({ type: 'underHas', filter: { race: 'ティラノ・ドレイク' } }, { type: 'destroy', target: foe(1, { maxPower: 4000 }) })),
  'このクリーチャーが攻撃する時、このクリーチャーの下にあるカードをすべて見せてもよい。その中にドラゴンがあれば、アーマード・ドラゴンかティラノ・ドレイク以外の、このクリーチャーよりパワーが小さい相手のクリーチャーを１体破壊する。': attack(when({ type: 'underHas', filter: { race: 'ドラゴン' } }, { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, totalPowerBelowSource: true, filter: { not: { anyOf: [{ race: 'アーマード・ドラゴン' }, { race: 'ティラノ・ドレイク' }] } } } })),
  'バトルゾーンにある自分の、名前が《ボルバルザーク・紫電・ドラゴン》のクリーチャーはすべて「スピードアタッカー」を得る。': statics(grant({ speedAttacker: true }, { owner: 'self', filter: { ...creature, nameEquals: 'ボルバルザーク・紫電・ドラゴン' } })),
  'このクリーチャーをバトルゾーンに出した時、自分の山札を見る。その中から、このクリーチャーと同じ種族をひとつでも持つ進化クリーチャーを１体選び、相手に見せてから手札に加える。その後、山札をシャッフルする。': enter({ type: 'move', target: upTo(mine('deck', 1, { ...creature, evolution: true, raceOfSource: true })), to: 'hand' }, shuffle),
  'これをクロスしたクリーチャーが攻撃する時、そのクリーチャーは相手のシールドを１枚ブレイクする。': on({ when: 'onAttack', viaEquip: true, effects: [{ type: 'breakShields', count: 1 }] }),
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにする。それが進化クリーチャーであれば、手札に加えてもよい。進化クリーチャー以外のカードであれば、山札の一番下に戻す。': attack(
    revealTop,
    when({ type: 'not', condition: anyChosen({ evolution: true }) }, chosenFromDeck('deckBottom')),
    when(anyChosen({ evolution: true }), may(chosenFromDeck('hand'))),
  ),
  // ── dmc55 ──
  'そのカードが最後の1枚でフェニックスなら、自分はゲームに勝利する': attack({ type: 'winIfLastUnder', race: 'フェニックス' }),
  'そのカードが最後の1枚でフェニックスならば、自分はゲームに勝利する': attack({ type: 'winIfLastUnder', race: 'フェニックス' }),
  'このクリーチャーがバトルゾーンに出したとき、自分の山札の一番から２枚をマナゾーンに置く。': enter({ type: 'deckTopTo', count: 2, to: 'mana' }),
  'メテオバーン - このクリーチャーがこのターンはじめて攻撃する時、このクリーチャーの下にあるカードを２枚まで選び墓地に置いてもよい。このようにしてドラゴンを墓地に置いた場合、このクリーチャーをアンタップする。このようにしてエンジェル・コマンドを墓地に置いた場合、このクリーチャーがこのターン中に破壊される時、バトルゾーンにとどまる。': on({
    when: 'onAttack',
    condition: { type: 'firstAttackThisTurn' },
    effects: [
      { type: 'discardUnder', count: 2, upTo: true },
      when(anyChosen({ race: 'ドラゴン' }), untapSelf),
      when(anyChosen({ race: 'エンジェル・コマンド' }), { type: 'grantKeyword', target: 'self', keywords: { stayOnDestroy: true } }),
    ],
  }),
  '自分のターンに呪文を唱えた時、その呪文よりコストが小さい呪文を自分の手札から１枚選び、コストを支払わずに唱えてもよい。': on({ when: 'onSpellCast', who: 'self', duringTurn: 'self', optional: true, effects: [{ type: 'playFree', as: 'spell', target: upTo(mine('hand', 1, { ...spell, subjectRel: { stat: 'cost', cmp: 'lt' } })) }] }),
  'このクリーチャーは、このカードにリンクしているカード１枚につき、シールドをさらに１枚ブレイクする。': statics({ type: 'breakerBonus', amount: 1, unit: 1, perCount: { who: 'self', zone: 'battle', linkedCards: true } }),
  'G・リンク《炎神フレイム・アゴン》の右横または《天神シャイン・バルキリー》の左横。': { keywords: { gLink: 'center', gLinkNames: ['炎神フレイム・アゴン', '天神シャイン・バルキリー'] } },
  'G・リンク《海神ブルー・ポセイドン》の右横または《炎神フレイム・アゴン》の左横。': { keywords: { gLink: 'center', gLinkNames: ['海神ブルー・ポセイドン', '炎神フレイム・アゴン'] } },
  'G・リンク《地神エメラルド・ファラオ》の右横または《海神ブルー・ポセイドン》の左横。': { keywords: { gLink: 'center', gLinkNames: ['地神エメラルド・ファラオ', '海神ブルー・ポセイドン'] } },
  'G・リンク《天神シャイン・バルキリー》の右横または《黒神ダーク・インドラ》の左横。': { keywords: { gLink: 'center', gLinkNames: ['天神シャイン・バルキリー', '黒神ダーク・インドラ'] } },
  'G・リンク《黒神ダーク・インドラ》の右横または《地神エメラルド・ファラオ》の左横。': { keywords: { gLink: 'center', gLinkNames: ['黒神ダーク・インドラ', '地神エメラルド・ファラオ'] } },
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から３枚を表向きにしてもよい。その中から光のカードと闇のカードをすべて自分の手札に加え、それ以外を自分の墓地に置く。': mayEnter({ type: 'lookAtTop', count: 3, pickCount: 3, pickAll: true, pickFilter: { civilizations: ['light', 'darkness'] }, pickTo: 'hand', restTo: 'graveyard' }),
  'クリーチャーを１体選び、破壊する。そうした場合、そのクリーチャーの持ち主は、自身の山札の上から進化ではないクリーチャーが出るまでカードを表向きにする。': cast({ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 1, filter: creature } }, { type: 'revealUntil', who: 'chosenOwner', filter: { ...creature, nonEvolution: true }, count: 1, to: 'battle', restTo: 'graveyard' }),
  'そのプレイヤーは、出たクリーチャーをバトルゾーンに出し、表向きにしたそれ以外のカードを持ち主の墓地に置く。': {},
  '自分の山札を見る。その中からゴッドを１体選び、相手に見せてもよい。その後、山札をシャッフルし、選んだカードを山札の一番上に置く。': cast({ type: 'move', target: upTo(mine('deck', 1, { ...creature, race: 'ゴッド' })), to: 'deckTop' }),
  'このクリーチャーが攻撃する時、このカードにリンクしているカード１枚につき、相手は自身のクリーチャーを１体破壊し、カードを１枚マナゾーンから墓地に置く。': attack({ type: 'repeat', per: { who: 'self', zone: 'battle', linkedCards: true }, unit: 1, effects: [{ type: 'destroy', target: { ...foe(1, creature), chooser: 'owner' } }, { type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1, chooser: 'owner' }, to: 'graveyard' }] }),
  'スリリング・スリー：ドリームメイトとビークル・ビー(このクリーチャーをバトルゾーンに出した時、自分の山札の上から３枚を表向きにする。表向きにしたドリームメイトまたはビークル・ビー１体につき、次の能力を１回行ってもよい。その後、表向きにしたカードをすべて、好きな順序で山札の一番下に戻す)': enter({ type: 'revealPerHit', count: 3, filter: { ...creature, anyOf: [{ race: 'ドリームメイト' }, { race: 'ビークル・ビー' }] }, effects: [may({ type: 'flipShieldFace', target: { owner: 'opponent', zone: 'shield', count: 1 } }, when(anyChosen({ hasKeyword: 'shieldTrigger' }), { type: 'move', target: { owner: 'opponent', zone: 'shield', count: 'all', ref: 'chosen' }, to: 'graveyard' }), when({ type: 'not', condition: anyChosen({ hasKeyword: 'shieldTrigger' }) }, { type: 'flipShieldFace', target: { owner: 'opponent', zone: 'shield', count: 'all', ref: 'chosen' } }))] }),
  '相手のシールドをひとつ選び、表向きにする。そのシールドに含まれるカードのいずれかに｢S・トリガー｣が付いていれば、そのシールドを持ち主の墓地に置く。｢S・トリガー｣付きのカードが１枚も含まれていない場合、裏向きにする。': {},
  '自分の山札の上から３枚を表向きにする。その中にフェニックスがあれば、１体につき１ターン、このターンの後にもう一度自分のターンを行う。': cast({ type: 'extraTurnPerTop', count: 3, race: 'フェニックス' }),
  'このクリーチャーをバトルゾーンに出した時、自分のクリーチャーを１体破壊し、カードを１枚自分のマナゾーンから墓地に置く。その後、相手は自身のクリーチャーを１体破壊し、マナゾーンからカードを１枚選んで自身の墓地に置く。': enter(
    { type: 'destroy', target: mine('battle', 1, creature) }, { type: 'move', target: mine('mana', 1), to: 'graveyard' },
    { type: 'destroy', target: { ...foe(1, creature), chooser: 'owner' } }, { type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1, chooser: 'owner' }, to: 'graveyard' },
  ),
  '相手がバトルゾーンのクリーチャーを選ぶ時、このクリーチャーを選ぶことはできない。(ただし、このクリーチャーを攻撃またはブロックしてもよい)': statics(grant({ untargetable: true }, self)),
  'このクリーチャーがゴッドとリンクした時、バトルゾーンにある相手のクリーチャーを１体選びタップしてもよい。': on({ when: 'onGodLinked', optional: true, effects: [{ type: 'tap', target: foe(1, creature) }] }),
  '自分のターンに最初のドローをする時、このカードにリンクしているカード１枚につき、さらに１枚引いてもよい。': on({ when: 'onTurnStart', optional: true, effects: [{ type: 'repeat', per: { who: 'self', zone: 'battle', linkedCards: true }, unit: 1, effects: [{ type: 'draw', count: 1 }] }] }),
  'このクリーチャーをバトルゾーンに出した時、種族をひとつ選び、相手の手札を見る。その中から、選んだ種族を持つカードを１枚選んでもよい。そうした場合、相手はそのカードを捨て、自身のシールドを１枚選んで墓地に置く。': enter({ type: 'chooseRace' }, { type: 'move', target: upTo({ owner: 'opponent', zone: 'hand', count: 1, filter: { raceIsChosen: true } }), to: 'graveyard' }, then({ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 1, chooser: 'owner' }, to: 'graveyard' })),
  'このクリーチャーは、このカードにリンクしているカード１枚につき「パワーアタッカー+2000」を得る。': statics({ type: 'powerMod', amount: 2000, appliesTo: { ...self, attacking: true }, perCount: { who: 'self', zone: 'battle', linkedCards: true } }),
  'このクリーチャーがブロックされた時、このクリーチャーは相手のシールドを１枚ブレイクする。': on({ when: 'onBlocked', effects: [{ type: 'breakShields', count: 1 }] }),
  '自分のターン中に自分のドリームメイトかビークル・ビーをバトルゾーンに出していなければ、そのターンの終わりに、このクリーチャーを破壊する。': on({ when: 'onTurnEnd', duringTurn: 'self', condition: count({ thisTurnLog: 'entered', filter: { ...creature, anyOf: [{ race: 'ドリームメイト' }, { race: 'ビークル・ビー' }] } }, '<=', 0), effects: [{ type: 'selfAction', action: 'destroy' }] }),
  'S・バック-自然(自然のカードを自分のシールドゾーンから手札に加える時、そのカードを捨ててもよい。そうした場合、コストを支払わずにこのクリーチャーを召喚する)': { keywords: { sBack: 'nature' } },
  '種族をひとつ選び、自分の山札を見る。その中から選んだ種族を持ち名前が異なるクリーチャーを３体選んで相手に見せる。山札をシャッフルしてからそのクリーチャーを好きな順序で山札の一番上に戻す。': cast({ type: 'raceTopThree', count: 3 }),
  'このターン、次に召喚するクリーチャー１体のコストを最大３少なくして': cast({ type: 'nextUseDiscount', amount: 3, min: 1 }),
  'もよい。ただしコストは１より少なくならない。': {},
  '相手に手札を１枚捨てさせ、その後、カードを１枚引いてもよい。': enter({ type: 'discardRandom', count: 1 }, may({ type: 'draw', count: 1 })),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から５枚を見る。その後、それを好きな順序で元に戻す。': enter({ type: 'lookAtTop', count: 5, pickCount: 0, pickTo: 'none', restTo: 'top', ordered: true }),
  'このクリーチャーが破壊される時、このクリーチャーを墓地におくかわりに、進化デーモン・コマンドを１体、自分の墓地から手札に戻してもよい。': instead({ instead: 'effects', optional: true, effects: [{ type: 'move', target: mine('graveyard', 1, { ...creature, race: 'デーモン・コマンド', evolution: true }), to: 'hand' }] }),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある相手のクロスギア１枚か、相手のマナゾーンにあるカードを１枚選び、持ち主の墓地に置いてもよい。': mayEnter({ type: 'chooseOne', options: [
    { label: 'クロスギア', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { typeLabelIncludes: 'クロスギア' } }, to: 'graveyard' }] },
    { label: 'マナ', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1 }, to: 'graveyard' }] },
  ] }),
  'このクリーチャー、《龍神ヘヴィ》、《破壊神デス》の３体がリンクしていて、《破壊神デス》が バトルゾーンを離れた時、このクリーチャーを《龍神ヘヴィ》とリンクさせてもよい。': on({ when: 'onOtherLeave', optional: true, filter: { nameEquals: '破壊神デス' }, effects: [{ type: 'godLink' }] }),
  '自分のゴッドを召喚する時、支払うコストは１少なくなる。ただし、コストは１より少なくならない。': statics({ type: 'costMod', amount: -1, minCost: 1, appliesTo: { owner: 'self', filter: { ...creature, race: 'ゴッド' } } }),
  'このクリーチャーで攻撃するかわりに、タップして次の能力を使ってもよい。': {},
  '自分の《ゴッド・ルピア》、《ブラッディ・ドラグーン》、《封魔魂具バジル》の３体を破壊する。そうした場合、自分の山札とシールドを見る。自分の山札、マナゾーン、手札、シールドのいずれかから、《破壊神デス》を１体、バトルゾーンに出してもよい。その後、山札をシャッフルする。': on({ when: 'onTapAbility', condition: { type: 'and', conditions: ['ゴッド・ルピア', 'ブラッディ・ドラグーン', '封魔魂具バジル'].map((n) => count({ filter: { nameEquals: n } }, '>=', 1)) }, effects: [
    ...['ゴッド・ルピア', 'ブラッディ・ドラグーン', '封魔魂具バジル'].map((n): EffectDef => ({ type: 'destroy', target: mine('battle', 1, { nameEquals: n }) })),
    { type: 'move', target: { owner: 'self', zone: 'deck', count: 1, upTo: true, extraZones: ['mana', 'hand', 'shield'], filter: { nameEquals: '破壊神デス' } }, to: 'battle' },
    shuffle,
  ] }),
  '自分の他のドリームメイトが破壊される時、そのクリーチャーを墓地に置くかわりに、自分のマナゾーンに置く。': instead({ subject: 'otherOwn', filter: { race: 'ドリームメイト' }, instead: 'toMana' }),
  'このクリーチャーは、《龍神ヘヴィ》と《龍神メタル》の２体とリンクした時、相手のゴッド以外のクリーチャーをすべて破壊する。': on({ when: 'onGodLinked', condition: { type: 'linkedWith', names: ['龍神ヘヴィ', '龍神メタル'] }, effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { ...creature, not: { race: 'ゴッド' } } } }] }),
  'このクリーチャーは、《龍神ヘヴィ》と《龍神メタル》の２体とリンクしている時「ワールド・ブレイカー」を得、相手がクリーチャーを選ぶ時、このクリーチャーを選ぶことはできない。 (ただし、このクリーチャーを攻撃またはブロックしてもよい)': statics(grant({ breaker: 99, untargetable: true }, self, { type: 'linkedWith', names: ['龍神ヘヴィ', '龍神メタル'] })),
  'このクリーチャーをバトルゾーンに出した時、自分の山札を見る。その中からゴッドを２体まで選んで相手に見せてもよい。そのうちの１体を自分の手札に加える。その後、山札をシャッフルし、もう１体を山札の一番上に戻す。': enter(
    { type: 'move', target: upTo(mine('deck', 1, { ...creature, race: 'ゴッド' })), to: 'hand' }, shuffle,
    { type: 'move', target: upTo(mine('deck', 1, { ...creature, race: 'ゴッド' })), to: 'deckTop' },
  ),
  // ── dmc54〜51 ──
  'メテオバーン - このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを１枚選んで墓地に置いてもよい。そうした場合、相手のクリーチャーを１体破壊する。': attack({ type: 'discardUnder', count: 1, upTo: true }, then({ type: 'destroy', target: foe(1, creature) })),
  'このクリーチャー、《龍神ヘヴィ》、《破壊神デス》の３体がリンクしていて、《破壊神デス》がバトルゾーンを離れた時、このクリーチャーを《龍神ヘヴィ》とリンクさせてもよい。': on({ when: 'onOtherLeave', optional: true, filter: { nameEquals: '破壊神デス' }, effects: [{ type: 'godLink' }] }),
  'スリリング・スリー：ドラゴン(このクリーチャーをバトルゾーンに出した時、自分の山札の上から３枚を表向きにする。表向きにしたドラゴン１体につき、次の能力を１回行ってもよい。その後、表向きにしたカードをすべて、好きな順序で山札の一番下に戻す)': enter({ type: 'revealPerHit', count: 3, filter: { ...creature, race: 'ドラゴン' }, effects: [may({ type: 'turnStatic', static: { type: 'breakerBonus', amount: 1, unit: 1, perCount: { who: 'self', zone: 'battle', filter: { cardType: 'creature' } , includeSource: true } } })] }),
  'このターン、このクリーチャーはシールドをさらに１枚ブレイクする。': {},
  // ── dmc49〜47 ──
  'このクリーチャーをバトルゾーンに出した時、進化クリーチャーではないドラゴンを１体、自分のマナゾーンからバトルゾーンに出してもよい。': mayEnter({ type: 'move', target: mine('mana', 1, { ...creature, race: 'ドラゴン', nonEvolution: true }), to: 'battle' }),
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにしてもよい。そのカードがドラゴンであればバトルゾーンに出し、ドラゴンでなければ自分の墓地に置く。': on({ when: 'onAttack', optional: true, effects: [revealTop, when(anyChosen({ race: 'ドラゴン' }), chosenFromDeck('battle')), when({ type: 'not', condition: anyChosen({ race: 'ドラゴン' }) }, chosenFromDeck('graveyard'))] }),
  '自分のドラゴンが攻撃する時、自分の山札の上から１枚目を表向きにしてもよい。そのカードがドラゴンの場合、自分の手札に加える。ドラゴンでない場合、自分のマナゾーンに置く。': on({ when: 'onOtherAttack', who: 'self', filter: { race: 'ドラゴン' }, optional: true, effects: [revealTop, when(anyChosen({ race: 'ドラゴン' }), chosenFromDeck('hand')), when({ type: 'not', condition: anyChosen({ race: 'ドラゴン' }) }, chosenFromDeck('mana'))] }, { when: 'onAttack', optional: true, condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { nameIncludes: 'バルガザルムス', race: 'ドラゴン' } }, op: '>=', right: 1 }, effects: [revealTop, when(anyChosen({ race: 'ドラゴン' }), chosenFromDeck('hand')), when({ type: 'not', condition: anyChosen({ race: 'ドラゴン' }) }, chosenFromDeck('mana'))] }),
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにする。そのカードが進化以外のドラゴンであれば、バトルゾーンに出してもよい。': attack(revealTop, when(anyChosen({ race: 'ドラゴン', nonEvolution: true }), may(chosenFromDeck('battle')))),
  '自分の手札または墓地から光、水、闇の呪文を唱えた時、バトルゾーンに自分のナイトが他に１枚でもあれば、自分の山札を見る。その中から、唱えた呪文と同じ名前の呪文を１枚選び、コストを支払わずに唱えてもよい。その後、山札をシャッフルする。': on({ when: 'onSpellCast', who: 'self', filter: { civilizations: ['light', 'water', 'darkness'] }, condition: count({ filter: { race: 'ナイト', excludeSelf: true } }, '>=', 1), effects: [{ type: 'playFree', as: 'spell', target: upTo(mine('deck', 1, { ...spell, sameNameAsSubject: true })) }, shuffle] }),
  '進化V-自分の闇のクリーチャー１体と火のクリーチャー１体を重ねた上に置く。': { evolveSpec: { zones: ['battle'], filter: { civilizations: ['darkness', 'fire'] }, count: 2 } },
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにする。そのカードがコスト７以下の呪文であれば、コストを支払わずにすぐに唱えてもよい。それ以外のカードの場合は墓地に置く。': attack(revealTop, when(anyChosen({ ...spell, maxCost: 7 }), may({ type: 'playFree', as: 'spell', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen' } })), when({ type: 'not', condition: anyChosen({ ...spell, maxCost: 7 }) }, chosenFromDeck('graveyard'))),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある相手の多色ではない、コスト５以下のクリーチャーを１体破壊するか、バトルゾーンにある相手の多色ではない、コスト５以下のクロスギアを１枚選んで持ち主の墓地に置く。': enter({ type: 'chooseOne', options: [
    { label: 'クリーチャー', effects: [{ type: 'destroy', target: foe(1, { ...creature, maxCost: 5, multicolor: false }) }] },
    { label: 'クロスギア', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { typeLabelIncludes: 'クロスギア', maxCost: 5, multicolor: false } }, to: 'graveyard' }] },
  ] }),
  'このクリーチャーが破壊された時、相手に手札を１枚捨てさせるか、相手のパワー3000以下のクリーチャーを１体破壊する。': on({ when: 'onDestroyed', effects: [{ type: 'chooseOne', options: [
    { label: '手札を捨てさせる', effects: [{ type: 'discardRandom', count: 1 }] },
    { label: '3000以下を破壊', effects: [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 3000 }) }] },
  ] }] }),
  '自分のクロスギアをバトルゾーンに出した時、「ブロッカー」を持つ相手のクリーチャーを１体破壊してもよい。': on({ when: 'onOtherSummon', who: 'self', filter: { typeLabelIncludes: 'クロスギア' }, optional: true, effects: [{ type: 'destroy', target: foe(1, { ...creature, hasKeyword: 'blocker' }) }] }),
  '相手がバトルゾーンにあるクリーチャーを選ぶ時、バトルゾーンに自分のビークル・ビーが１体でもあれば、相手はこのクリーチャーを選ぶことはできない。(ただし、このクリーチャーを攻撃またはブロックしてもよい)': statics(grant({ untargetable: true }, self, count({ filter: { race: 'ビークル・ビー' } }, '>=', 1))),
  '自分の《ボルバルザーク・紫電・ドラゴン》が破壊される時、かわりに自分のエンジェル・コマンドを１体破壊してもよい。': instead({ subject: 'anyOwn', filter: { nameEquals: 'ボルバルザーク・紫電・ドラゴン' }, instead: 'destroyOwn', optional: true, byFilter: { race: 'エンジェル・コマンド' } }),
  '相手のパワー5000以下のクリーチャーを１体破壊する。バトルゾーンに自分の《ボルメテウス・武者・ドラゴン》が１体でもあれば、相手のパワー5000以下のクリーチャーをもう１体破壊する。': cast({ type: 'destroy', target: foe(1, { ...creature, maxPower: 5000 }) }, when(count({ filter: { nameEquals: 'ボルメテウス・武者・ドラゴン' } }, '>=', 1), { type: 'destroy', target: foe(1, { ...creature, maxPower: 5000 }) })),
  '光:このターン、バトルゾーンにある自分のクリーチャー１体の、攻撃することができない効果はすべて無効になる。': enter(when(count({ zone: 'mana', filter: { civilization: 'light' } }, '>=', 1), { type: 'grantKeyword', target: mine('battle', 1, creature), keywords: { ignoreCannotAttack: true } })),
  '火:このクリーチャーをバトルゾーンに出した時、このターン、バトルゾーンにある自分のクリーチャー１体は「W・ブレイカー」を得る。': enter(when(count({ zone: 'mana', filter: { civilization: 'fire' } }, '>=', 1), { type: 'grantKeyword', target: mine('battle', 1, creature), keywords: { breaker: 2 } })),
  // ── dmc46〜43 ──
  '相手は多色以外のクリーチャーをバトルゾーンに出す時、バトルゾーンに出すかわりに墓地に置く。': on({ when: 'onOtherSummon', who: 'opponent', filter: { multicolor: false }, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, ref: 'event' }, to: 'graveyard' }] }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から１枚目を裏向きにしてシールドに加える。その後、相手の手札を１枚見ないで選び、捨てさせる。': enter(topToShield, { type: 'discardRandom', count: 1 }),
  'このクリーチャーが攻撃する時、自分の墓地から呪文を１枚手札に戻すか、バトルゾーンにある相手のクロスギアを１枚選んで持ち主の墓地に置いてもよい。': on({ when: 'onAttack', optional: true, effects: [{ type: 'chooseOne', options: [
    { label: '呪文を戻す', effects: [{ type: 'move', target: mine('graveyard', 1, spell), to: 'hand' }] },
    { label: 'クロスギア', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { typeLabelIncludes: 'クロスギア' } }, to: 'graveyard' }] },
  ] }] }),
  '《魔弾グローリー・ゲート》が自分の墓地にあれば、《魔光大帝ネロ・グリフィス》を１体、自分の手札からバトルゾーンに出してもよい。': cast(when(count({ zone: 'graveyard', filter: { nameEquals: '魔弾グローリー・ゲート' } }, '>=', 1), { type: 'move', target: upTo(mine('hand', 1, { nameEquals: '魔光大帝ネロ・グリフィス' })), to: 'battle' })),
  '自分のナイト・クリーチャーが破壊された時、自分の手札から光または闇の、コスト６以下のナイト呪文または「S・トリガー」付き呪文を１枚、コストを支払わずに唱えてもよい。': on({ when: 'onOtherDestroyed', who: 'self', filter: { ...creature, race: 'ナイト' }, optional: true, effects: [{ type: 'playFree', as: 'spell', target: upTo(mine('hand', 1, { ...spell, civilizations: ['light', 'darkness'], maxCost: 6, anyOf: [{ race: 'ナイト' }, { hasKeyword: 'shieldTrigger' }] })) }] }),
  'G・ゼロ-このターンに呪文を唱えていれば、このクリーチャーをコストを支払わずに召喚してもよい。': { gZero: { type: 'castThisTurn', who: 'self' } },
  '自分のドラゴンが破壊された時、自分の山札の上から１枚目を表向きにしてもよい。': on({ when: 'onOtherDestroyed', who: 'self', filter: { ...creature, race: 'ドラゴン' }, optional: true, effects: [revealTop, when(anyChosen({ ...creature, anyOf: [{ race: 'ドラゴン' }, { race: 'サムライ' }], maxCost: 7 }), chosenFromDeck('battle'))] }),
  'そのカードがコスト７以下のドラゴンまたはサムライ・クリーチャーであれば、バトルゾーンに出す。': {},
  'これと《雷刃 ブシドー・スピリット》をクロスしたクリーチャーが《雷刃 ブシドー・スピリット》の能力で破壊される時、そのクリーチャーは墓地に置かれるかわりにバトルゾーンにとどまる。': { replacements: [{ event: 'destroyed', subject: 'equipped', instead: 'stay', condition: count({ filter: { nameEquals: '雷刃 ブシドー・スピリット' } }, '>=', 1) }] },
  'マナソーンに置く時、このカードはタップして置く。': { keywords: { manaTapped: true } },
  'バトルゾーンにある自分の他の、コスト４以上のクリーチャーすべてのパワーは+2000され、種族に「サムライ」「アーマード・ドラゴン」「アース・ドラゴン」を追加する。': statics(
    { type: 'powerMod', amount: 2000, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, minCost: 4 } } },
    { type: 'addRace', race: 'サムライ', minCost: 4 }, { type: 'addRace', race: 'アーマード・ドラゴン', minCost: 4 }, { type: 'addRace', race: 'アース・ドラゴン', minCost: 4 },
  ),
  '進化-自分のサムライ・クロスギア１枚の上に置く。': { keywords: { gearEvolve: { race: 'サムライ' } } },
  'これをクロスしたクリーチャーは「クルー・ブレイカー：サムライ・クリーチャー」を得る。(「クルー・ブレイカー：サムライ・クリーチャー」を得たクリーチャーは、バトルゾーンにある自分の他のサムライ・クリーチャー１体につき、シールドをさらに１枚ブレイクする)': statics({ type: 'breakerBonus', amount: 1, unit: 1, perCount: { who: 'self', zone: 'battle', filter: { ...creature, race: 'サムライ', excludeSelf: true } }, appliesTo: { owner: 'self', equipped: true } }),
  '相手は、このクリーチャーを選ぶ時、自分自身のマナゾーンにあるカードをすべて墓地に置く。': on({ when: 'onTargeted', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'mana', count: 'all' }, to: 'graveyard' }] }),
  'メテオバーン：このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを１枚墓地に置いてもよい。そうした場合、このクリーチャーは「パワーアタッカー+15000」と「ワールドブレイカー」を得る。(「パワーアタッカー+15000」と「ワールドブレイカー」を得たクリーチャーのパワーは攻撃中+15000され、シールドをすべてブレイクする)': attack({ type: 'discardUnder', count: 1, upTo: true }, then({ type: 'grantKeyword', target: 'self', keywords: { powerAttacker: 15000, breaker: 99 } })),
  'このクリーチャーをバトルゾーンに出した時、相手のパワー6000以下のクリーチャーを１体破壊する。その後、バトルゾーンにある相手のパワーが6000より大きい相手のクリーチャーを１体選び、持ち主の手札に戻す。': enter({ type: 'destroy', target: foe(1, { ...creature, maxPower: 6000 }) }, { type: 'move', target: foe(1, { ...creature, minPower: 6001 }), to: 'hand' }),
  'クリーチャーを１体破壊する。そうした場合、そのクリーチャーの持ち主は、自分自身の山札の上から進化以外のクリーチャーが出るまでカードを表向きにする。そのプレイヤーは、出たクリーチャーをバトルゾーンに出し、表向きにしたそれ以外のカードを持ち主の墓地に置く。': cast({ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 1, filter: creature } }, { type: 'revealUntil', who: 'chosenOwner', filter: { ...creature, nonEvolution: true }, count: 1, to: 'battle', restTo: 'graveyard' }),
  '自分の最後のシールドがブレイクされる時、相手のパワー4000以下のクリーチャーを１体破壊してから、そのシールドをブレイクする。': on({ when: 'onBeforeShieldBreak', condition: { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '<=', right: 1 }, effects: [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 4000 }) }] }),
  '自分の最後のシールドが墓地に置かれる時、相手のパワー4000以下のクリーチャーを１体破壊してから、そのシールドを墓地に置く。': {},
  'メタモーフ(自分のマナゾーンに７枚以上カードがあれば、この呪文は次の能力を得る)': {},
  'バトルゾーンにある相手のクリーチャーを、１体のかわりにすべてタップする。': cast(when(count({ zone: 'mana' }, '>=', 7), { type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: creature } })),
  'このクリーチャーを召喚するコストを、自分の墓地にあるエンジェル・コマンドまたはアーマード・ドラゴン１体につき１少なくしてもよい。ただし、コストは２より少なくならない。': { selfCost: { amount: 1, per: { who: 'self', zone: 'graveyard', filter: { ...creature, anyOf: [{ race: 'エンジェル・コマンド' }, { race: 'アーマード・ドラゴン' }] } }, unit: 1, min: 2 } },
  'このクリーチャーが相手プレイヤーを攻撃してブロックされなかった時、文明をひとつ選ぶ。相手は手札を見せ、選ばれた文明のカードをすべて捨てる。その後、相手が捨てた手札の枚数だけ、自分のシールドを見てもよい。': on({ when: 'onUnblocked', effects: [{ type: 'chooseOne', options: (['light', 'water', 'darkness', 'fire', 'nature'] as const).map((civ) => ({ label: civ, effects: [{ type: 'move', target: { owner: 'opponent' as const, zone: 'hand' as const, count: 'all' as const, filter: { civilization: civ } }, to: 'graveyard' as const }] })) }] }),
  'メテオバーン - このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを１枚選び墓地に置いてもよい。そのカードが最後の１枚でフェニックスならば、自分はゲームに勝利する。': attack({ type: 'discardUnder', count: 1, upTo: true }, then({ type: 'winIfLastUnder', race: 'フェニックス' })),
  'このクリーチャーをバトルゾーンに出した時、クリーチャーを１体、自分の墓地から手札に戻す。そのクリーチャーが進化クリーチャーで、このクリーチャーと同じ種族をひとつでも持っていれば、コストを支払わずにバトルゾーンに出してもよい。': enter(
    { type: 'move', target: mine('graveyard', 1, creature), to: 'hand' },
    when(anyChosen({ evolution: true, raceOfSource: true }), may({ type: 'move', target: { owner: 'self', zone: 'hand', count: 'all', ref: 'chosen' }, to: 'battle' })),
  ),
  'このクリーチャーをバトルゾーンに出した時、プレイヤーをひとり選ぶ。そのプレイヤーのクリーチャーを１体破壊してもよい。そうした場合、そのプレイヤーの墓地から、《魔龍バベルギヌス》以外の進化ではないクリーチャーを１体選び、バトルゾーンに出す。': mayEnter({ type: 'chooseOne', options: (['self', 'opponent'] as const).map((owner) => ({ label: owner === 'self' ? '自分' : '相手', effects: [
    { type: 'destroy' as const, target: { owner, zone: 'battle' as const, count: 1, filter: creature } },
    then({ type: 'move', target: { owner, zone: 'graveyard', count: 1, filter: { ...creature, nonEvolution: true, not: { nameEquals: '魔龍バベルギヌス' } } }, to: 'battle' }),
  ] })) }),
  'このクリーチャーがバトルを始める時、バトルゾーンにある自分の他のドリームメイトをかわりにバトルさせてもよい。': statics({ type: 'battleSubstitute', delegate: { ...creature, race: 'ドリームメイト', excludeSelf: true } }),
  // ── dmc42〜27 ──
  '相手のシールドを裏向きのまま３枚まで選び、持ち主の墓地に置く。': cast({ type: 'move', target: upTo({ owner: 'opponent', zone: 'shield', count: 3 }), to: 'graveyard' }),
  '進化-自分の水または闇のクロスギア１枚の上に置く。': { keywords: { gearEvolve: { civilizations: ['water', 'darkness'] } } },
  '相手がバトルゾーンのクリーチャーを１体選ぶ時、これをクロスしてあるクリーチャーを選ぶことはできない。(ただし、これをクロスしてあるクリーチャーを攻撃またはブロックしてもよい)': statics(grant({ untargetable: true }, { owner: 'self', equipped: true })),
  'このクリーチャーをバトルゾーンに出した時、自分のマナゾーンにある文明を数える。その後、その文明の数と同じ枚数のカードを、自分の山札の上からマナゾーンに置く。': enter({ type: 'repeat', per: { who: 'self', zone: 'mana', distinctCivs: true }, unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'mana' }] }),
  'これをクロスしたクリーチャーに、好きな種族の進化クリーチャーを置いてもよい。': statics(grant({ anyRaceEvolutionBase: true }, { owner: 'self', equipped: true })),
  'このクロスギアに、好きな文明の進化クロスギアを置いてもよい。': { keywords: { anyEvolutionBase: true } },
  'このクリーチャーをバトルゾーンに出した時、相手の手札を見る。その中から１枚選び、裏向きにして相手のシールドに加えてもよい。': enter({ type: 'move', target: upTo({ owner: 'opponent', zone: 'hand', count: 1 }), to: 'shield' }),
  '相手の呪文の効果でこのクリーチャーがバトルゾーンから離れる時、バトルゾーンから離れずにとどまる。': instead({ event: 'leaveBattle', instead: 'stay', byOpponentEffect: true }),
  'このクリーチャーがタップされている時、バトルゾーンにある自分の他のビーストフォークすべてのパワーは+2000される。': statics({ type: 'powerMod', amount: 2000, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, race: 'ビーストフォーク' } }, condition: { type: 'selfTapped' } }),
  '自分のターンの終わりに、このクリーチャーがバトルゾーンにあれば自分の手札に戻す。': on({ when: 'onTurnEnd', duringTurn: 'self', effects: [{ type: 'selfAction', action: 'toHand' }] }),
  'ダイナモ(バトルが始まる時、あるいはこのクリーチャーで攻撃できる時、このクリーチャーをタップしてもよい。そうした場合、そのターンの終わりまで、このクリーチャーのパワーと能力をバトルゾーンにある自分の他のダイナモ１体に加える)': { keywords: { dynamo: true } },
  '相手のパワー2000以下のクリーチャーを１体、または、相手のタップされているパワー5000以下のクリーチャーを１体、破壊する。': cast({ type: 'destroy', target: foe(1, { ...creature, anyOf: [{ maxPower: 2000 }, { tapped: true, maxPower: 5000 }] }) }),
  'バトルゾーンに自分のドラゴンが他に１体でもあれば、このクリーチャーは「パワーアタッカー+6000」と「T・ブレイカー」を得る。': statics(grant({ powerAttacker: 6000, breaker: 3 }, self, count({ filter: { race: 'ドラゴン', excludeSelf: true } }, '>=', 1))),
  'これをクロスしたクリーチャーのパワーは+2000され、シールドをさらにもう１枚ブレイクする。': statics({ type: 'powerMod', amount: 2000, appliesTo: { owner: 'self', equipped: true } }, grant({ extraBreak: 1 }, { owner: 'self', equipped: true })),
  'このクリーチャーをバトルゾーンに出した時、相手のパワー2000以下のクリーチャーをすべて破壊する。バトルゾーンに自分の《白虎の剣皇ダーク・サラマンダス》が１体でもあれば、パワー2000以下のかわりに4000以下の相手のクリーチャーをすべて破壊する。': enter(
    when(count({ filter: { nameEquals: '白虎の剣皇ダーク・サラマンダス' } }, '>=', 1), { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { ...creature, maxPower: 4000 } } }),
    when(count({ filter: { nameEquals: '白虎の剣皇ダーク・サラマンダス' } }, '<=', 0), { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { ...creature, maxPower: 2000 } } }),
  ),
  'バトルゾーンと墓地にある自分のグランド・デビルはすべて、種族にデーモン・コマンドを追加する。': statics({ type: 'addRace', race: 'デーモン・コマンド', ofRace: 'グランド・デビル', alsoGrave: true }),
  'このクリーチャーが破壊される時、自分の他のデーモン・コマンド１体をかわりに破壊してもよい。': instead({ instead: 'destroyOwn', optional: true, byFilter: { race: 'デーモン・コマンド', excludeSelf: true } }),
  '自分のクリーチャーがバトルゾーンに出た時、そのクリーチャーと同じ種族をひとつでも持つクリーチャーを１体、自分の墓地から手札に戻してもよい。': on({ when: 'onOtherSummon', who: 'self', optional: true, effects: [{ type: 'move', target: upTo(mine('graveyard', 1, { ...creature, sameRaceAsSubject: true })), to: 'hand' }] }),
  '闇以外のクリーチャーを召喚する時、支払うコストは２多くなる。': statics({ type: 'costMod', amount: 2, appliesTo: { owner: 'any', filter: { ...creature, not: { civilization: 'darkness' } } } }),
  'このクリーチャーは攻撃することができない。 自分の闇のクリーチャーを召喚するコストを１少なくしてもよい。ただし、コストは１より少なくならない。': statics(grant({ cannotAttack: true }, self), { type: 'costMod', amount: -1, minCost: 1, appliesTo: { owner: 'self', filter: { ...creature, civilization: 'darkness' } } }),
  'このターン、このクリーチャーはシールドをもう１枚ブレイクする。': {},
  'このクリーチャーをバトルゾーンに出した時、メカ・デル・ソル以外の種族を１つ選ぶ。その種族のクリーチャーすべてのパワーは+4000される。': {
    abilities: [{ when: 'onSummon', effects: [{ type: 'chooseRace', except: 'メカ・デル・ソル' }] }],
    statics: [{ type: 'powerMod', amount: 4000, appliesTo: { owner: 'any', filter: { ...creature, raceIsChosen: true } } }],
  },
  'このクリーチャーをバトルゾーンに出した時、エンジェル・コマンドとデーモン・コマンドをすべて、自分の墓地から手札に戻してもよい。': mayEnter({ type: 'move', target: mine('graveyard', 'all', { ...creature, anyOf: [{ race: 'エンジェル・コマンド' }, { race: 'デーモン・コマンド' }] }), to: 'hand' }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から５枚を表向きにする。その中から、各文明１体までクリーチャーを選び、手札に加えてもよい。残りを好きな順序で山札の一番下に戻す。': enter({ type: 'lookAtTop', count: 5, pickCount: 1, pickFilter: { ...creature, civilization: 'light' }, pickTo: 'hand', more: (['water', 'darkness', 'fire', 'nature'] as const).map((civilization) => ({ pickCount: 1, pickFilter: { ...creature, civilization }, pickTo: 'hand' as const })), restTo: 'deckBottom', ordered: true }),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンに自分のアーク・セラフィムが他に１体でもあれば、バトルゾーンにある相手のクリーチャーを１体選びタップしてもよい。': enter(when(count({ filter: { race: 'アーク・セラフィム', excludeSelf: true } }, '>=', 1), may({ type: 'tap', target: foe(1, creature) }))),
  '各プレイヤーは、自分自身のターンのはじめにカードを１枚引く。': on({ when: 'onTurnStart', duringTurn: 'self', effects: [{ type: 'draw', count: 1 }] }, { when: 'onTurnStart', duringTurn: 'opponent', effects: [{ type: 'draw', count: 1, who: 'opponent' }] }),
  '相手がバトルゾーンからクリーチャーを選ぶ時、このクリーチャーを選ぶことはできない。(ただし、このクリーチャーを攻撃またはブロックしてもよい)': statics(grant({ untargetable: true }, self)),
  'このクリーチャーをバトルゾーンに出した時、自分の山札を見る。その中から、ドラゴンから進化するクリーチャーを１体選び、相手に見せてから自分の手札に加えてもよい。その後、山札をシャッフルする。': enter({ type: 'move', target: upTo(mine('deck', 1, { ...creature, evolvesFromRace: 'ドラゴン' })), to: 'hand' }, shuffle),
  'このクリーチャーは、バトルゾーンにある相手の文明ひとつにつき１枚、シールドを追加でブレイクする。': statics({ type: 'breakerBonus', amount: 1, unit: 1, perCount: { who: 'opponent', zone: 'battle', distinctCivs: true } }),
  // shortcut: 選択肢の行は {} にして上の行が中身を持つ。同じ文が単独で別のカードに出たら分ける
  'スリリング・スリー：ガーディアン(このクリーチャーをバトルゾーンに出した時、自分の山札の上から３枚を表向きにする。表向きにしたガーディアン１体につき、次の能力を１回行ってもよい。その後、表向きにしたカードをすべて、好きな順序で山札の一番下に戻す)': enter({ type: 'revealPerHit', count: 3, filter: { ...creature, race: 'ガーディアン' }, effects: [{ type: 'move', target: upTo(mine('graveyard', 1, spell)), to: 'hand' }] }),
  '呪文を１枚、自分の墓地から手札に戻す。': {},
  'このクリーチャーが破壊された時、相手の手札を見る。その中から１枚選び、捨てさせる。': on({ when: 'onDestroyed', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1 }, to: 'graveyard' }] }),
  '自分の山札の上から５枚を表向きにする。その中の火と自然のカードをすべて自分の手札に加え、それ以外のカードを自分の墓地に置く。': cast({ type: 'lookAtTop', count: 5, pickCount: 5, pickAll: true, pickFilter: { civilizations: ['fire', 'nature'] }, pickTo: 'hand', restTo: 'graveyard' }),
  '相手の手札を見る。その中から光の呪文以外の呪文をすべて捨てさせる。': cast({ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all', filter: { ...spell, not: { civilization: 'light' } } }, to: 'graveyard' }),
  '相手の手札を見る。その中から闇の呪文をすべて捨てさせる。': cast({ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all', filter: { ...spell, civilization: 'darkness' } }, to: 'graveyard' }),
  'このクリーチャーをバトルゾーンに出した時、相手は自分自身の手札を１枚選んで捨てる。バトルゾーンに自分の《ヘリオス・ティガ・ドラゴン》が１体でもあれば、相手は手札を１枚ではなくすべて捨てる。': enter(
    when(count({ filter: { nameEquals: 'ヘリオス・ティガ・ドラゴン' } }, '>=', 1), { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all' }, to: 'graveyard' }),
    when(count({ filter: { nameEquals: 'ヘリオス・ティガ・ドラゴン' } }, '<=', 0), { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'graveyard' }),
  ),
};
