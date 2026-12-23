// 手動が残っていた公式カードの文（残り分C）。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される）
import type { LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, StaticAbility, TargetSpec } from './types';

const SELF: TargetSpec = { owner: 'self', zone: 'battle', count: 'all', filter: { selfOnly: true } };
const creature: CardFilter = { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }] };
const creatureOrTama: CardFilter = { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'tamaseed' }] };
const statics = (...s: StaticAbility[]) => ({ statics: s });
const spell = (...effects: EffectDef[]) => ({ abilities: [{ when: 'onCast' as const, effects }] });
const summon = (...effects: EffectDef[]) => ({ abilities: [{ when: 'onSummon' as const, effects }] });
const nature = (n: number): Condition => ({ type: 'compare', left: { who: 'self', zone: 'battle', filter: { civilization: 'nature', ...creatureOrTama }, withPermanents: true }, op: '>=', right: n });
const self = { owner: 'self' as const, onlySelf: true };

export const REST_C: LineDefs = {
  'DL-Sys：これを付けたクリーチャーの攻撃の終わりに、相手の墓地にある呪文を１枚コストを支払わずに唱えてもよい。そうしたら、その呪文を持ち主の山札の下に置く。その後、このオーラを自分の他のGRクリーチャー１体に付けてもよい。': {
    abilities: [{ when: 'onAttackEnd', viaEquip: true, effects: [{ type: 'playFree', as: 'spell', after: 'deckBottom', target: { owner: 'opponent', zone: 'graveyard', count: 1, upTo: true, filter: { cardType: 'spell' } } }, { type: 'moveAuraToOtherGr' }] }],
  },
  'このクリーチャーがシールドをブレイクした時、このターン中、自分が次に使う「キリフダッシュ」能力のコストを最大２少なくしてもよい。ただし、コストは１以下にはならない。': {
    abilities: [{ when: 'onBreak', effects: [{ type: 'nextUseDiscount', amount: 2, min: 2, altName: 'キリフダッシュ' }] }],
  },
  'このクリーチャーがバトルゾーンに出た時、自分の超GRの上から３枚を見る。その後、それらを好きな順序で戻す。': summon({ type: 'reorderGr', count: 3 }),
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目を見る。それが「ビビッドロー」を持つカードなら、コストを支払わずに使ってもよい。そうしないなら、手札に加える。': {
    abilities: [{ when: 'onAttack', effects: [{ type: 'peekTopVivid' }] }],
  },
  'このクリーチャーが出た時、自分が負けるか中止するまで、相手とガチンコ・ジャッジする。その後、こうして自分がガチンコ・ジャッジに勝った回数、光の「ブロッカー」を持つ、進化ではないクリーチャーを１体、自分の手札から出してもよい。': summon({ type: 'gachinkoRepeat', per: 'handBlockers' }),
  'このクリーチャーの[OL]能力を使った時、それがこのターン中３回目なら、自分のマナゾーンのカードをすべてアンタップする。': {
    abilities: [{ when: 'onBuzzRenda', condition: { type: 'olCrossed', n: 3 }, effects: [{ type: 'untap', target: { owner: 'self', zone: 'mana', count: 'all' } }] }],
  },
  'このクリーチャーは、すべての文明を持つ。': { keywords: { allCivsInBattle: true } },
  'このクリーチャーを、コストを３少なくし、さらに、このターン自分の他の火のクリーチャーを召喚していれば、追加で３少なくして召喚してもよい。そうしたら、このターンこのクリーチャーは可能なら攻撃し、その攻撃の後でこのクリーチャーを破壊する。': {
    altPlays: [{ name: 'コストを少なくして召喚', evolve: true, reduce: 3, reduceIf: { condition: { type: 'compare', left: { who: 'self', zone: 'battle', thisTurnLog: 'summoned', filter: { civilization: 'fire', ...creature } }, op: '>=', right: 1 }, amount: 3 }, then: [{ type: 'grantKeyword', target: 'self', keywords: { mustAttack: true } }, { type: 'markCreature', target: SELF, mark: 'destroyAfterAttack' }] }],
  },
  'このターン、クリーチャーが攻撃する時、それよりパワーが小さい相手のクリーチャーを１体破壊する。': spell({ type: 'turnStatic', static: { type: 'onOpponentAttack', anyPlayer: true, effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, maxTotalPowerBelowEvent: true, filter: { cardType: 'creature' } } }] } }),
  'このターン出した自分の自然のクリーチャー１体または自然のタマシード１枚につき、このクリーチャーの召喚コストを３少なくする。ただし、コストは０以下にはならない。': {
    selfCost: { amount: 3, unit: 1, min: 1, per: { who: 'self', zone: 'battle', thisTurnLog: 'entered', filter: { civilization: 'nature', ...creatureOrTama } } },
  },
  'これをクリーチャーに付けた時、自分のマナゾーンにあるコスト５以下のオーラを１枚選び、そのクリーチャーに付けてもよい。': { abilities: [{ when: 'onAttached', effects: [{ type: 'auraFromMana', max: 5 }] }] },
  'これを付けたクリーチャーがブロックした時、そのブロックの後で、そのクリーチャーを破壊する。': { abilities: [{ when: 'onBlock', viaEquip: true, effects: [{ type: 'destroyHostAfterBlock' }] }] },
  'シビルカウント ３：このクリーチャーがシールドをブレイクする時、自分の自然のクリーチャーまたは自然のタマシードが合計３つ以上あれば、相手はそのシールドを手札に加えるかわりにマナゾーンに置く。': statics({ type: 'grantKeyword', keywords: { shieldBreakTo: 'mana' }, appliesTo: self, condition: nature(3) }),
  'シビルカウント３：このクリーチャーがバトルする時、自分の自然のクリーチャーまたは自然のタマシードが合計３つ以上あれば、バトルするかわりにその２体を持ち主のマナゾーンに置く。': statics({ type: 'grantKeyword', keywords: { battleBothToMana: true }, appliesTo: self, condition: nature(3) }),
  'マスターJトルネード：相手のターンの終わりに、このクリーチャーが自分の手札にあり、このターン中に自分の他の「マスターJトルネード」能力をまだ使っていなければ、自分のジョーカーズ・クリーチャーをコストの合計が10以上になるように好きな数選び、手札に戻してもよい。そうしたら、このクリーチャーを出す。': {
    handTriggers: [{ when: 'opponentTurnEnd', effects: [{ type: 'conditional', condition: { type: 'not', condition: { type: 'usedThisTurn', key: 'mjt' } }, then: [{ type: 'move', target: { owner: 'self', zone: 'battle', count: 40, upTo: true, minTotalCost: 10, filter: { race: 'ジョーカーズ', ...creature } }, to: 'hand' }, { type: 'ifChosen', then: [{ type: 'markUsed', key: 'mjt' }, { type: 'putSelfFromHand' }] }] }] }],
  },
  '各ターン、はじめて自分の[OL]能力を使った時、それをもう一度使ってもよい。': statics({ type: 'repeatFirstOl' }),
  '自分のGRクリーチャーがバトルゾーンに出た時、このターン、次に使う自分の火のカードのコストを１少なくする。ただし、コストは０以下にはならない。': {
    abilities: [{ when: 'onOtherSummon', who: 'self', filter: { typeLabelIncludes: 'GR' }, effects: [{ type: 'nextUseDiscount', amount: 1, min: 1, civ: 'fire' }] }],
  },
  '自分のターンの終わりに、GR召喚する。その後、バトルゾーンにある自分のオーラを好きな枚数選び、このクリーチャーに付けてもよい。': {
    abilities: [{ when: 'onTurnEnd', who: 'self', effects: [{ type: 'grSummon', count: 1 }, { type: 'gatherAuras' }] }],
  },
  '自分のクリーチャーを１体選ぶ。このターン、そのクリーチャーがはじめて攻撃する時、そのクリーチャーをアンタップする。': spell({ type: 'markCreature', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, mark: 'untapOnFirstAttack' }),
  '自分のジョーカーズがバトルゾーンから手札に戻された時、その「このクリーチャーがバトルゾーンに出た時」で始まる能力を１つ使ってもよい。': {
    abilities: (['onLeave', 'onOtherLeave'] as const).map((when) => ({ when, movedTo: 'hand' as const, who: 'self' as const, ...(when === 'onLeave' ? { condition: { type: 'selfMatches' as const, filter: { race: 'ジョーカーズ' } } } : { filter: { race: 'ジョーカーズ' } }), effects: [{ type: 'optional' as const, effects: [{ type: 'useAbilityOf' as const, when: 'onSummon' as const, target: { owner: 'self' as const, zone: 'hand' as const, count: 'all' as const, ...(when === 'onLeave' ? { filter: { selfOnly: true } } : { ref: 'event' as const }) } }] }] })),
  },
  '自分の山札の上から３枚を表向きにし、その中から異なる種族を持つクリーチャーを好きな数選ぶ。それらを手札に加え、残りを好きな順序で山札の下に置く。': spell({ type: 'revealDistinctRaces', count: 3 }),
  '相手が自分のクリーチャーまたはタマシードを選んだ時、相手のクリーチャー１体またはタマシードを１枚選んでもよい。相手はそれをシールド化する。': {
    abilities: [{ when: 'onOwnTargeted', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: creatureOrTama }, to: 'shield' }] }],
  },
  '相手のクリーチャーが攻撃する時、自分のシールドゾーンにある表向きのカードを３枚、裏向きにしてもよい。そうしたら、このクリーチャーを自分の手札から出す。': {
    handTriggers: [{ when: 'opponentAttack', cutIn: '', condition: { type: 'compare', left: { who: 'self', zone: 'shield', filter: { faceUp: true } }, op: '>=', right: 3 }, effects: [{ type: 'flipShieldFace', target: { owner: 'self', zone: 'shield', count: 3, filter: { faceUp: true } } }, { type: 'putSelfFromHand' }] }],
  },
  '相手の呪文によって、自分のアビスは離れない。': statics({ type: 'cannotLeaveByFoeSpell', filter: { races: ['アビス'] } }),
  '相手は、自身のターンのはじめに、クリーチャーを１体しかアンタップできない。': statics({ type: 'creatureUntapLimit', who: 'opponent', max: 1 }),
  '超サバイバー（すべてのゾーンにある自分のサバイバーは、このクリーチャーのoS 能力を得る）': { keywords: { superSurvivor: true } },
};
