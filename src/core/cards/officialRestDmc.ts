// 手動が残っていた公式カードの文（DMC：コロコロ・構築済みデッキの旧カード）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, Quantity, ReplacementAbility, StaticAbility, TargetSpec, TriggeredAbility } from './types';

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
};
