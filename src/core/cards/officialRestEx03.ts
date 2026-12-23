// 手動が残っていた公式カードの文（ex03）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, Quantity, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const optional = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const when = (condition: Condition, then: EffectDef[], other?: EffectDef[]): EffectDef => ({ type: 'conditional', condition, then, ...(other ? { else: other } : {}) });
const creature: CardFilter = { cardType: 'creature' };
const spells: CardFilter = { cardType: 'spell' };
const jokers: CardFilter = { race: 'ジョーカーズ' };
const own = (zone: TargetSpec['zone'], count: TargetSpec['count'], filter: CardFilter = {}): TargetSpec => ({ owner: 'self', zone, count, filter });
const foe = (count: TargetSpec['count'], filter: CardFilter = creature): TargetSpec => ({ owner: 'opponent', zone: 'battle', count, filter });
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' };
const event: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'event' };
const amount = (left: Quantity, op: '<=' | '>=' | '==', right: number): Condition => ({ type: 'compare', left, op, right });
const manaCiv = (civilization: 'fire' | 'water'): Condition => amount({ who: 'self', zone: 'mana', filter: { civilization } }, '>=', 1);
const superOn: Condition = { type: 'and', conditions: [{ type: 'opponentTurn' }, amount({ who: 'self', zone: 'shield' }, '<=', 0)] };
const civCount: Quantity = { who: 'self', zone: 'mana', distinctCivs: true };
const multiFour: LineDef = on({
  when: 'onSummon',
  condition: amount({ who: 'self', zone: 'mana', filter: { multicolor: true } }, '>=', 4),
  effects: [
    { type: 'move', target: { ...own('hand', 'all') }, to: 'deckBottom', shuffled: true },
    { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all' }, to: 'deckBottom', shuffled: true },
    { type: 'draw', count: 8 },
    { type: 'draw', count: 8, who: 'opponent' },
  ],
});
const miskew = (owner: 'self' | 'opponent'): EffectDef[] => [
  { type: 'shuffleDeck', ...(owner === 'opponent' ? { who: 'opponent' as const } : {}) },
  { type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: creature, pickTo: 'battle', restTo: 'top', ...(owner === 'opponent' ? { deckOf: 'opponent' as const, chooser: 'opponent' as const } : {}) },
];

export const REST_EX03: LineDefs = {
  'このクリーチャーがバトルゾーンに出た時、《あたりポンの助》以外のクリーチャーのカード名を１つ選ぶ。': enter({ type: 'chooseName', anyCard: true }),
  '自分の他のジョーカーズ・クリーチャーがバトルゾーンに出て、その能力がトリガーする時、このクリーチャーをタップしてもよい。そうしたら、その能力は１度のかわりに２度トリガーする。': on({
    when: 'onOtherSummon', who: 'self', filter: { ...creature, ...jokers, excludeSelf: true, hasAbilityWhen: 'onSummon' }, optional: true, condition: { type: 'not', condition: { type: 'selfTapped' } },
    effects: [{ type: 'tap', target: own('battle', 1, { selfOnly: true }) }, { type: 'useAbilityOf', target: event, when: 'onSummon' }],
  }),
  'このクリーチャーがバトルゾーンに出た時、自分のクリーチャーを１体アンタップする。次の自分のターンのはじめまで、そのクリーチャーのパワーを+3000する。': enter({ type: 'choose', target: own('battle', 1, creature) }, { type: 'untap', target: chosen }, { type: 'powerMod', target: chosen, amount: 3000, untilNextTurn: true }),
  'マナ武装 ４：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンに多色カードが４枚以上あれば、各プレイヤーは自身の手札をすべてシャッフルし、それを山札の一番下に置き、その後、それぞれカードを８枚引く。': multiFour,
  // shortcut: 見るだけの能力なので、選んだカードは全員に見える形で表示される
  '自分のターンの終わりに、バトルゾーンまたはいずれかのシールドゾーンにある裏向きのカードを１枚選び、見てもよい。': on({ when: 'onTurnEnd', who: 'self', effects: [{ type: 'choose', target: { owner: 'any', zone: 'shield', extraZones: ['battle'], count: 1, upTo: true, filter: { faceDown: true } }, reveal: true }] }),
  'このクリーチャーがバトルゾーンに出た時、各プレイヤーは自身の手札をすべて捨てる。その後、それぞれカードを５枚まで引いてもよい。': enter(
    { type: 'move', target: own('hand', 'all'), to: 'graveyard' },
    { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all' }, to: 'graveyard' },
    { type: 'draw', count: 5, upTo: true },
    { type: 'draw', count: 5, upTo: true, who: 'opponent' },
  ),
  'マスター・メラビート：このクリーチャーが召喚によってバトルゾーンに出た時、「Ｊ・Ｏ・Ｅ」能力を持つジョーカーズを１体、自分の手札からバトルゾーンに出してもよい。このターンの終わりに、それを自分の山札の一番下に置く。下に置いたら、カードを１枚引く。': on({ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [{ type: 'move', target: { ...own('hand', 1, { ...creature, ...jokers, textIncludes: 'J・O・E' }), upTo: true }, to: 'battle', endOfTurn: 'deckBottomDraw' }] }),
  'このクリーチャーがバトルゾーンに出た時、クリーチャーを１体選び、持ち主のマナゾーンに置く。その後、そのプレイヤーは自身の山札をシャッフルし、上から１枚目を表向きにする。それがクリーチャーなら、バトルゾーンに出してもよい。': enter(
    { type: 'choose', target: { owner: 'any', zone: 'battle', count: 1, filter: creature } },
    { type: 'move', target: chosen, to: 'mana' },
    when({ type: 'chosenMatches', filter: {}, owner: 'self' }, miskew('self'), miskew('opponent')),
  ),
  'このクリーチャーがバトルゾーンに出た時、バトルゾーンまたはマナゾーンに自分のジョーカーズが合計３枚以上あれば、相手のクリーチャーを１体選び、相手はそれを自身の山札の一番下に置く。その後、自分はカードを１枚引く。': on({
    when: 'onSummon',
    condition: amount({ who: 'self', zone: 'battle', extraZones: ['mana'], filter: jokers }, '>=', 3),
    effects: [{ type: 'move', target: foe(1), to: 'deckBottom' }, { type: 'draw', count: 1 }],
  }),
  '自分の山札を見る。その中から呪文を１枚選び、相手に見せてもよい。その後、自分の山札をシャッフルし、その呪文を山札の一番上に置く。': cast({ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: spells, pickTo: 'deckTop', restTo: 'shuffle' }),
  'このクリーチャーがバトルゾーンに出た時、自分のマナゾーンにある文明１つにつき、カードを１枚引く。その後、引いたカードと同じ枚数の手札を、好きな順序で自分の山札の一番下に置く。': enter(
    { type: 'repeat', per: civCount, unit: 1, effects: [{ type: 'draw', count: 1 }] },
    { type: 'repeat', per: civCount, unit: 1, effects: [{ type: 'move', target: own('hand', 1), to: 'deckBottom' }] },
  ),
  'このクリーチャーがバトルに勝った時、カードを１枚引く。それがこのクリーチャーがこのターンはじめて勝ったバトルなら、相手のクリーチャーを１体選んでもよい。このクリーチャーとその選んだクリーチャーをバトルさせる。': on(
    { when: 'onBattleWin', effects: [{ type: 'draw', count: 1 }] },
    { when: 'onBattleWin', oncePerTurn: true, effects: [optional({ type: 'fight', target: { ...foe(1), upTo: true } })] },
  ),
  'lこのクリーチャーが攻撃する時、相手は自身のクリーチャーをすべて山札に加え、シャッフルする。': on({ when: 'onAttack', condition: { type: 'shieldForce' }, effects: [{ type: 'move', target: foe('all'), to: 'deckBottom' }, { type: 'shuffleDeck', who: 'opponent' }] }),
  'スペース・チャージ：闇': { note: '「q」の能力を、自分の闇のカードがマナゾーンに置かれた時に使える' },
  'q 相手は自身の手札を１枚選び、捨てる。': on({ when: 'onManaPut', filter: { civilization: 'darkness' }, optional: true, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'graveyard' }] }),
  '侵略ZERO：相手のターンの終わりに、そのターン相手がコストを支払わずにクリーチャーをバトルゾーンに出していたら、この呪文を自分の手札からコストを支払わずに唱えてもよい。': { handTriggers: [{ when: 'opponentTurnEnd', invasionZero: true, condition: { type: 'enteredFreeThisTurn', who: 'opponent' }, effects: [{ type: 'playFree', target: own('hand', 1, { selfOnly: true }), as: 'spell' }] }] },
  'xBこのクリーチャーがバトルゾーンに出た時、そのターン中、自分はゲームに負けず、相手はゲームに勝てない。': on({ when: 'onSummon', condition: superOn, superBack: true, effects: [{ type: 'turnStatic', static: { type: 'cannotLose', who: 'self' } }] }),
  '自分の、イラストレーター名がShigenobu Matsumotoのクリーチャーの召喚コストを１少なくしてもよい。ただし、コストは０以下にならない。': statics({ type: 'costMod', amount: -1, minCost: 1, appliesTo: { owner: 'self', filter: { ...creature, illustratorIs: 'Shigenobu Matsumoto' } } }),
  '相手のクリーチャーがこのクリーチャーとのバトルによって破壊される時、そのクリーチャーを墓地に置くかわりに持ち主のマナゾーンに置く。': { keywords: { battleFoeToMana: true } },
  '自分の他のクリーチャーがバトルゾーンを離れる時、かわりにこのクリーチャーを自分の山札の一番下に置いてもよい。': { replacements: [{ event: 'leaveBattle', subject: 'otherOwn', instead: 'payCards', optional: true, pay: { from: 'battle', count: 1, filter: { selfOnly: true }, to: 'deckBottom' } }] },
  'このクリーチャーがどこからでも自分の墓地に置かれる時、自分のマナゾーンに火と水の文明があれば、このクリーチャーを墓地に置くかわりに自分の手札に戻す。': { replacements: [{ event: 'toGrave', subject: 'self', instead: 'toHand', condition: { type: 'and', conditions: [manaCiv('fire'), manaCiv('water')] } }] },
  'このクリーチャーが攻撃する時、相手は自身の山札の上から１枚目を墓地に置く。それがコスト10以上なら、バトルゾーンにある他のクリーチャーをすべて破壊する。コスト５以下なら、自分の山札の上から１枚目を裏向きのまま、新しいシールドとしてシールドゾーンに置く。': on({ when: 'onAttack', effects: [
    { type: 'deckTopTo', count: 1, to: 'graveyard', who: 'opponent' },
    when({ type: 'chosenMatches', filter: { minCost: 10 } }, [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, excludeSelf: true } } }]),
    when({ type: 'chosenMatches', filter: { maxCost: 5 } }, [{ type: 'deckTopTo', count: 1, to: 'shield' }]),
  ] }),
  '相手は、各ターンに一度しか呪文を唱えられない。': statics({ type: 'playLimit', who: 'opponent', what: 'spell', max: 1 }),
};
