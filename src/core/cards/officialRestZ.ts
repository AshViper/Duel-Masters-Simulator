import { statics, on, enter, cast, may, when, one, that, count, creature, foe, mine, mv } from './officialRestX';
import type { LineDefs } from './lineDefs';
import type { CardFilter, EffectDef, TriggeredAbility } from './types';

/** 古い商品に残った手動の文（今ある部品で書けるもの） */
const birdOrDragon: CardFilter = { ...creature, races: ['ファイアー・バード', 'ドラゴン'] };
const zenith: CardFilter = { ...creature, race: 'ゼニス' };
/** 「シャッフルして上の1枚を表向き。hit なら召喚してもよい。それ以外なら other へ」 */
const shuffleReveal = (hit: CardFilter, other: EffectDef): EffectDef[] => [
  { type: 'shuffleDeck' },
  { type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickFilter: hit, pickTo: 'none', restTo: 'top' },
  { type: 'ifChosen', then: [may({ type: 'playFree', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen', anyZone: true } })] },
  when({ type: 'not', condition: { type: 'chosenMatches', filter: hit } }, [other]),
];
const drawOnce: Omit<TriggeredAbility, 'when'> = { optional: true, oncePerTurn: true, onceKey: 'z-first-play', effects: [{ type: 'draw', count: 1 }] };

const castleCount = { who: 'self' as const, zone: 'shield' as const, castles: true };

export const REST_Z: LineDefs = {
  ["自分の「シールド・プラス」能力を使った後、そのシールドを見てもよい。"]: on({ when: 'onShieldPlus', who: 'self', effects: [{ type: 'shieldStack' }] }),
  ["このクリーチャーの「シールド・プラス」能力を使った時、その重ねたシールドの束を見てその中から１枚選び、自分の山札の一番上に置く。"]: on({ when: 'onShieldPlus', effects: [{ type: 'shieldStack', toDeckTop: true }] }),
  ["自分のシールドゾーンにある城１枚につき、自分のクリーチャーの召喚コストを１少なくしてもよい。ただしコストは１より少なくならない。"]: statics({ type: 'costMod', amount: -1, minCost: 1, perCount: castleCount, appliesTo: { owner: 'self', filter: creature } }),
  ["この城を付けて要塞化されたシールドから、自分の手札に加えられるカードは「S・トリガー」を得る。"]: statics({ type: 'castleShieldTrigger' }),
  ["自分の城をシールドゾーンに置いた時、カードを１枚引くか、バトルゾーンにあるクリーチャーを１体選んで持ち主の手札に戻してもよい。"]: on({ when: 'onCastlePlaced', optional: true, effects: [one(['1枚引く', [{ type: 'draw', count: 1 }]], ['クリーチャーを手札に戻す', [mv({ owner: 'any', zone: 'battle', count: 1, filter: creature }, 'hand')]])] }),
  ["このクリーチャーをバトルゾーンに出した時、自分のシールドゾーンにある城１枚につき、自分の山札の上から１枚を裏向きにして自分のシールドに加え、バトルゾーンにある相手のクリーチャーを１体選んでタップしてもよい。"]: enter({ type: 'repeat', per: castleCount, unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'shield' }, may({ type: 'tap', target: foe(1, creature) })] }),
  ["このクリーチャーを自分のシールドゾーンから手札に加える時、自分のシールドゾーンに城があれば、このクリーチャーは「S・トリガー」を得る。"]: { shieldTriggerIf: { type: 'compare', left: castleCount, op: '>=', right: 1 } },
  'リベンジ・チャンス-各ターンの終わりに、相手がそのターン、クリーチャーを３体以上バトルゾーンに出していた場合、このクリーチャーをコストを支払わずに召喚してもよい。': {
    handTriggers: (['opponentTurnEnd'] as const).map((w) => ({ when: w, condition: { type: 'enteredThisTurn' as const, who: 'opponent' as const, min: 3 } })),
  },
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにして、自分のシールド１つの上に置く。（そのシールドの束は１つと数える）': on({ when: 'onAttack', effects: [{ type: 'deckTopTo', count: 1, to: 'shieldTop', faceUp: true }] }),
  '相手のパワー4000以下のクリーチャーを１体、破壊する。': cast({ type: 'destroy', target: foe(1, { ...creature, maxPower: 4000 }) }),
  '自分の、表向きのシールドがブレイクされた時、相手のパワー6000以下のクリーチャーを１体破壊する。': on({ when: 'onShieldBroken', who: 'self', faceUp: true, effects: [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 6000 }) }] }),
  'このクリーチャーがバトルゾーンに出た時、メカ・デル・ソル以外の種族を１つ選ぶ。その種族を持つクリーチャーすべてのパワーを+4000する。': {
    abilities: [{ when: 'onSummon', effects: [{ type: 'chooseRace', except: 'メカ・デル・ソル' }] }],
    statics: [{ type: 'powerMod', amount: 4000, appliesTo: { owner: 'any', filter: { ...creature, raceIsChosen: true } } }],
  },
  '相手のターン中に、このクリーチャーが手札から捨てられた時、《ガイアール・カイザー》を自分の超次元ゾーンからバトルゾーンに出してもよい。': on({ when: 'onSelfMoved', movedFrom: 'hand', movedTo: 'graveyard', duringTurn: 'opponent', optional: true, effects: [mv(mine('hyperspatial', 1, { nameEquals: 'ガイアール・カイザー' }), 'battle')] }),
  '相手のターンに、クリーチャーがそのターンまだ一度も攻撃していなければ、相手のクリーチャーは可能であれば攻撃する。': statics({
    type: 'grantKeyword',
    keywords: { mustAttack: true },
    appliesTo: { owner: 'opponent', filter: creature },
    condition: { type: 'and', conditions: [{ type: 'opponentTurn' }, { type: 'not', condition: { type: 'turnTally', what: 'attacks', who: 'opponent', min: 1 } }] },
  }),
  '自分の手札から相手に１枚見ないで選ばせ、それを見せる。そのカードよりコストが小さい相手のクリーチャーを１体破壊する。': cast({ type: 'foePicksMyHand', count: 1 }, { type: 'destroy', target: foe(1, { ...creature, ltCostOfChosen: true }) }),
  'このクリーチャーが離れる時または自分がゲームに負ける時、かわりにこのクリーチャーの下にあるカードを５枚、好きな順序で自分の山札の下に置いてもよい。': {
    replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'underToDeckBottom', count: 5, alsoLose: true, optional: true }],
  },
  '各ターンはじめて、クリーチャーが自分のシールドをブレイクした時、相手のシールドを１つブレイクしてもよい。': on({ when: 'onShieldBroken', who: 'self', firstShieldOfTurn: true, effects: [may({ type: 'breakShields', count: 1 })] }),
  '各ターンはじめて、プレイヤーが呪文を唱えるかクリーチャーを召喚した時、自分はカードを１枚引いてもよい。': on(
    { when: 'onSpellCast', who: 'any', ...drawOnce },
    { when: 'onOtherSummon', who: 'any', filter: creature, condition: { type: 'entry', summoned: true }, ...drawOnce },
    { when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, ...drawOnce },
  ),
  '自分の山札をシャッフルし、その後、上から１枚目を表向きにする。それがアンノウン・クリーチャーまたはゼニス・クリーチャーならコストを支払わずに召喚してもよい。それ以外なら、裏向きにしてマナゾーンに置く。': cast(
    ...shuffleReveal({ ...creature, anyOf: [{ race: 'アンノウン' }, { race: 'ゼニス' }] }, { type: 'deckTopTo', count: 1, to: 'mana', faceDown: true }),
  ),
  '自分の山札をシャッフルし、その後、上から１枚目を表向きにする。それがゼニス・クリーチャーなら、コストを支払わずに召喚してもよい。それ以外なら、手札に加える。': cast(...shuffleReveal(zenith, { type: 'deckTopTo', count: 1, to: 'hand' })),
  'このクリーチャーをバトルゾーンに出した時、自分の手札を１枚、自分の山札の上から２枚目に置く。': on({ when: 'onSummon', effects: [{ type: 'move', target: mine('hand', 1), to: 'deckTop', deckPos: 2 }] }),
  '自分の進化ではないクリーチャーを１体、表向きのまま山札の上に置く。その後、それを山札の上からバトルゾーンに戻す。そのクリーチャーは、相手のシールドを１つブレイクする。': cast(
    mv(mine('battle', 1, { ...creature, nonEvolution: true }), 'deckTop'),
    mv(that('deck', { anyZone: true }), 'battle'),
    { type: 'breakShields', count: 1 },
  ),
  // shortcut: 「手札に加えられた」ではなく「シールドゾーンを離れた」枚数で数える
  '自分のターンの終わりに、そのターン、シールドが２つ以上手札に加えられていたら、このクリーチャーを自分の手札からバトルゾーンに出してもよい。': {
    handTriggers: [{ when: 'ownTurnEnd', condition: { type: 'shieldLeftThisTurn', who: 'self', min: 2 } }],
  },
  'このクリーチャーが召喚によってバトルゾーンに出た時、相手はバトルゾーンの自身のクリーチャーまたは自身の手札を合計４枚選び、新しいシールドとして裏向きにし、シールドゾーンに加える。': on({
    when: 'onSummon',
    condition: { type: 'entry', self: true, summoned: true },
    effects: [mv({ owner: 'opponent', zone: 'battle', extraZones: ['hand'], count: 4, filter: {}, chooser: 'owner' }, 'shield')],
  }),
  'このクリーチャーの召喚コストを、自分の墓地にあるエンジェル・コマンドまたはアーマード・ドラゴン１体につき１少なくしてもよい。ただし、コストは１以下にはならない。': {
    selfCost: { amount: 1, unit: 1, min: 1, per: { who: 'self', zone: 'graveyard', filter: { ...creature, anyOf: [{ race: 'エンジェル・コマンド' }, { race: 'アーマード・ドラゴン' }] } } },
  },
  '自分のナイトが破壊された時、光または闇のコスト６以下のナイト呪文または、光または闇のコスト６以下の「S・トリガー」を持つ呪文を１枚、自分の手札からコストを支払わずに唱えてもよい。': on({
    when: 'onOtherDestroyed',
    who: 'self',
    filter: { ...creature, race: 'ナイト' },
    effects: [{ type: 'playFromHandFree', filter: { cardType: 'spell', maxCost: 6, civilizations: ['light', 'darkness'], anyOf: [{ race: 'ナイト' }, { hasKeyword: 'shieldTrigger' }] } }],
  }),
  '相手のターン中に、相手のマナゾーンにあるカードをタップせずに相手のエレメントが出た時、自分はカードを１枚引く。その後、そのエレメント以下のコストのクリーチャーを１体、自分の手札から出してもよい。': on({
    when: 'onOtherSummon',
    who: 'opponent',
    duringTurn: 'opponent',
    freeEntryOnly: true,
    elements: true,
    effects: [{ type: 'draw', count: 1 }, mv(mine('hand', 1, { ...creature, subjectRel: { stat: 'cost', cmp: 'le' } }, { upTo: true }), 'battle')],
  }),
  '水晶武装４：このクリーチャーがタップした時、自分のマナゾーンに裏向きのカードが４枚以上あれば、このクリーチャーは自分のシールドを２つまでブレイクし、その後、自分の手札を２枚までシールド化する。': on({
    when: 'onTap',
    condition: count({ zone: 'mana', filter: { faceDown: true } }, '>=', 4),
    effects: [{ type: 'breakShields', count: 2, upTo: true, self: true }, mv(mine('hand', 2, undefined, { upTo: true }), 'shield')],
  }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札からコストが４以下の呪文を１枚選び、山札をシャッフルしてからその呪文を唱えるか、自分の山札からコストが４以下のクロスギアを１枚選び、山札をシャッフルしてからそのクロスギアをジェネレートしてもよい。': on({
    when: 'onSummon',
    optional: true,
    effects: [
      one(
        ['呪文を唱える', [{ type: 'choose', target: mine('deck', 1, { cardType: 'spell', maxCost: 4 }, { upTo: true }) }, { type: 'shuffleDeck' }, { type: 'playFree', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen', anyZone: true } }]],
        ['クロスギアを出す', [mv(mine('deck', 1, { typeLabelIncludes: 'クロスギア', maxCost: 4 }, { upTo: true }), 'battle'), { type: 'shuffleDeck' }]],
      ),
    ],
  }),
  // スペース・チャージの本文（q）は「このクリーチャーが出た時、」を付けた形で引かれる
  'このクリーチャーが出た時、このターン、バトルゾーンにある自分のクリーチャー１体のパワーは+5000され、シールドをさらにもう１枚ブレイクする。このターン、そのクリーチャーが攻撃する時、自分の山札の上から１枚目をマナゾーンに置く。': enter(
    { type: 'choose', target: mine('battle', 1, creature) },
    { type: 'powerMod', target: that('battle'), amount: 5000 },
    { type: 'grantKeyword', target: that('battle'), keywords: { extraBreak: 1 } },
    { type: 'turnStatic', static: { type: 'turnGrant', appliesTo: { owner: 'self' }, chosenOnly: true, abilities: [{ when: 'onAttack', effects: [{ type: 'deckTopTo', count: 1, to: 'mana' }] }] } },
  ),
  'このクリーチャーが出た時、相手のシールドをひとつ選んで見る。相手の山札の上から１枚目を裏向きのまま、そのシールドの下に置かせてもよい。そうした場合、相手は、選んで見たカードを自身の山札の一番下に置く。': enter(
    { type: 'choose', target: { owner: 'opponent', zone: 'shield', count: 1 }, reveal: true },
    // shortcut: 下に重ねる代わりに、見たシールドを山札の下に置いてから新しいシールドを足す（枚数と中身の結果は同じ）
    may(mv(that('shield'), 'deckBottom'), { type: 'deckTopTo', count: 1, to: 'shield', who: 'opponent' }),
  ),
  't 自分のファイアー・バード・クリーチャーまたはドラゴン・クリーチャーを１体破壊する。そのクリーチャーよりコストが最大１大きい、ファイアー・バード・クリーチャーまたはドラゴン・クリーチャーを１体、自分の手札から出してもよい。': on({
    when: 'onTapAbility',
    effects: [
      { type: 'destroy', target: mine('battle', 1, birdOrDragon) },
      mv({ ...mine('hand', 1, birdOrDragon), upTo: true, maxCostOfChosen: true, chosenCostPlus: 1 }, 'battle'),
    ],
  }),
};
