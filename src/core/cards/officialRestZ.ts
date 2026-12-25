import { statics, on, cast, may, when, creature, foe, mine, mv } from './officialRestX';
import type { LineDefs } from './lineDefs';
import type { CardFilter, EffectDef, TriggeredAbility } from './types';

/** 古い商品に残った手動の文（今ある部品で書けるもの） */
const zenith: CardFilter = { ...creature, race: 'ゼニス' };
/** 「シャッフルして上の1枚を表向き。hit なら召喚してもよい。それ以外なら other へ」 */
const shuffleReveal = (hit: CardFilter, other: EffectDef): EffectDef[] => [
  { type: 'shuffleDeck' },
  { type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickFilter: hit, pickTo: 'none', restTo: 'top' },
  { type: 'ifChosen', then: [may({ type: 'playFree', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen', anyZone: true } })] },
  when({ type: 'not', condition: { type: 'chosenMatches', filter: hit } }, [other]),
];
const drawOnce: Omit<TriggeredAbility, 'when'> = { optional: true, oncePerTurn: true, onceKey: 'z-first-play', effects: [{ type: 'draw', count: 1 }] };

export const REST_Z: LineDefs = {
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
};
