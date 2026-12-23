// 手動が残っていた公式カードの文（ex01）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Civilization, Condition, EffectDef, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const attack = (...effects: EffectDef[]): LineDef => on({ when: 'onAttack', effects });
const optional = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const ifChosen = (...then: EffectDef[]): EffectDef => ({ type: 'ifChosen', then });
const when = (condition: Condition, ...then: EffectDef[]): EffectDef => ({ type: 'conditional', condition, then });
const creature: CardFilter = { cardType: 'creature' };
const own = (zone: TargetSpec['zone'], count: TargetSpec['count'], filter: CardFilter = {}): TargetSpec => ({ owner: 'self', zone, count, filter });
const foe = (count: TargetSpec['count'], filter: CardFilter = creature, zone: TargetSpec['zone'] = 'battle'): TargetSpec => ({ owner: 'opponent', zone, count, filter });
const civs: Civilization[] = ['light', 'water', 'darkness', 'fire', 'nature'];
const psychic: CardFilter = { typeLabelIncludes: 'サイキック' };
const dragon: CardFilter = { ...creature, race: 'ドラゴン' };
const demonAndBird: CardFilter[] = [{ ...creature, race: 'ドラゴン・ゾンビ' }, { ...creature, race: 'ファイアー・バード' }];
const hunter = [
  { type: 'choose', reveal: true, target: { owner: 'opponent', zone: 'hand', count: 1 } },
  { type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter: { maxCost: 8, race: 'ハンター', typeLabelIncludes: 'サイキック', refCivs: true } }, to: 'battle' },
] satisfies EffectDef[];

export const REST_EX01: LineDefs = {
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から４枚を表向きにしてもよい。その中から光、闇、火、自然のカードをそれぞれ１枚ずつ選んで手札に加える。その後、残りを墓地に置く。': enter(optional({ type: 'lookAtTop', count: 4, pickCount: 1, pickTo: 'hand', pickFilter: { civilization: 'light' }, restTo: 'graveyard', more: (['darkness', 'fire', 'nature'] as const).map((c) => ({ pickCount: 1, pickTo: 'hand' as const, pickFilter: { civilization: c } })) })),
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにしてもよい。それがドラゴンならバトルゾーンに出す。ドラゴンでなければ自分の墓地に置く。': attack(optional({ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'battle', pickFilter: dragon, mustPick: true, restTo: 'graveyard' })),
  '進化V：自分のドラゴン・ゾンビ１体とファイアー・バード１体を重ねた上に置く。': { evolveSpec: { zones: ['battle'], count: 2, filter: { anyOf: demonAndBird }, slots: demonAndBird } },
  'メテオバーン：このクリーチャーがこのターンはじめて攻撃する時、このクリーチャーの下にあるカードを２枚まで墓地に置いてもよい。このようにしてドラゴンを墓地に置いたら、このクリーチャーをアンタップする。このようにしてエンジェル・コマンドを墓地に置いたら、このクリーチャーがこのターン中に破壊される時、墓地に置くかわりにバトルゾーンにとどまる。': on({ when: 'onAttack', oncePerTurn: true, effects: [optional(
    { type: 'discardUnder', count: 2, upTo: true },
    when({ type: 'chosenMatches', filter: { race: 'ドラゴン' } }, { type: 'selfAction', action: 'untap' }),
    when({ type: 'chosenMatches', filter: { race: 'エンジェル・コマンド' } }, { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1, filter: { selfOnly: true } }, keywords: { stayOnDestroy: true } }),
  )] }),
  'メテオバーン：このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを１枚選び墓地に置いてもよい。そうしたら、自分の墓地にある闇または火の呪文をコストの合計が７以下になるように好きな枚数選び、コストを支払わずに唱える。その後、その呪文を好きな順序で自分の山札の一番下に置く。': attack(optional(
    { type: 'discardUnder', count: 1 },
    ifChosen(
      { type: 'playFree', as: 'spell', after: 'deckBottom', target: { owner: 'self', zone: 'graveyard', count: 'all', upTo: true, maxTotalCost: 7, filter: { cardType: 'spell', anyOf: [{ civilization: 'darkness' }, { civilization: 'fire' }] } } },
    ),
  )),
  '超無限進化：コストの合計が20以上になるよう、自分のサイキック・クリーチャーを１体以上選び、その上に置く。': { evolveSpec: { zones: ['battle'], count: 1, atLeast: true, minCostTotal: 20, filter: { ...creature, ...psychic } } },
  '自分のサイキック・クリーチャーがバトルゾーンに出た時、または覚醒させた時、このクリーチャーを自分の超次元ゾーンからバトルゾーンに出してもよい。': { handTriggers: [{ when: 'ownSummon', zones: ['hyperspatial'], orAwaken: true, filter: { ...creature, ...psychic } }] },
  'このクリーチャーを召喚する時、自分のクリーチャーを好きな数破壊してもよい。こうして破壊したクリーチャー１体につき、このクリーチャーの召喚コストを５少なくする。ただし、コストは４以下にならない。': { altPlays: [1, 2, 3, 4, 5].map((k) => ({ name: `${k}体破壊して召喚`, reduce: k * 5, min: 5, condition: { type: 'compare' as const, left: { who: 'self' as const, zone: 'battle' as const, filter: creature }, op: '>=' as const, right: k }, payFirst: [{ type: 'destroy' as const, target: own('battle', k, creature) }] })) },
  'このクリーチャーが攻撃する時、相手の光のクリーチャー、水のクリーチャー、闇のクリーチャー、火のクリーチャー、自然のクリーチャーを１体ずつ破壊する。': attack(...civs.map((c): EffectDef => ({ type: 'destroy', target: foe(1, { ...creature, civilization: c }) }))),
  'このクリーチャーがバトルゾーンに出た時、各プレイヤーは自身の手札と墓地のカードをすべて山札に加えてシャッフルする。その後、それぞれ５枚カードを引く。': enter(
    ...(['self', 'opponent'] as const).flatMap((owner): EffectDef[] => [
      { type: 'move', target: { owner, zone: 'hand', count: 'all' }, to: 'deckTop' },
      { type: 'move', target: { owner, zone: 'graveyard', count: 'all' }, to: 'deckTop' },
      { type: 'shuffleDeck', ...(owner === 'opponent' ? { who: owner } : {}) },
    ]),
    { type: 'draw', count: 5, who: 'both' },
  ),
  'このクリーチャーがバトルゾーンに出た時、サイキック・クリーチャーとドラグハートをすべて、持ち主の超次元ゾーンに戻す。': enter({ type: 'move', target: { owner: 'any', zone: 'battle', count: 'all', allCards: true, filter: { anyOf: [psychic, { typeLabelIncludes: 'ドラグハート' }] } }, to: 'hyperspatial' }),
  '誰も超次元ゾーンからバトルゾーンにカードを出せない。': statics({ type: 'cannotEnter', who: 'both', fromZones: ['hyperspatial'] }),
  '進化GV・Ω：自分の墓地、マナゾーン、バトルゾーンからクリーチャーを１体ずつ選び、その３体を重ねた上に置く。': { evolveSpec: { zones: ['graveyard', 'mana', 'battle'], filter: creature, count: 3, eachZone: true } },
  'このクリーチャーがタップしている時、相手のクリーチャーは攻撃もブロックもできない。': statics({ type: 'grantKeyword', keywords: { cannotAttack: true, cannotBlock: true }, appliesTo: { owner: 'opponent', filter: creature }, condition: { type: 'selfTapped' } }),
  '自分のドラゴンがバトルゾーンを離れる時、かわりに自分のシールドを２つ、手札に加えてもよい。ただし、その「S・トリガー」は使えない.': { replacements: [{ event: 'leaveBattle', subject: 'anyOwn', filter: dragon, instead: 'payCards', pay: { from: 'shield', count: 2, to: 'hand' }, optional: true }] },
  '相手がカードをシールドゾーンに置く時、自分はカードを１枚引いてもよい。': on({ when: 'onShieldAdded', who: 'opponent', effects: [{ type: 'draw', count: 1, upTo: true }] }),
  'このクリーチャーがバトルゾーンに出た時、相手のシールドを１つ選ぶ。相手はそれを自身の山札の一番下に置く。その後、相手は自身の山札の上から１枚目を裏向きのまま、新しいシールドとしてシールドゾーンに置く。': enter(
    { type: 'move', target: foe(1, {}, 'shield'), to: 'deckBottom' },
    { type: 'deckTopTo', count: 1, to: 'shield', who: 'opponent' },
  ),
  'このクリーチャーがバトルゾーンに出た時、プレイヤーを１人選ぶ。そのプレイヤーのクリーチャーを１体破壊してもよい。そうしたら、そのプレイヤーの墓地から、《魔龍バベルギヌス》以外の進化ではないクリーチャーを１体選び、バトルゾーンに出す。': enter({ type: 'chooseOne', options: (['self', 'opponent'] as const).map((owner) => ({
    label: owner === 'self' ? '自分を選ぶ' : '相手を選ぶ',
    effects: [
      { type: 'destroy', target: { owner, zone: 'battle', count: 1, upTo: true, filter: creature } },
      ifChosen({ type: 'move', target: { owner, zone: 'graveyard', count: 1, filter: { ...creature, nonEvolution: true, not: { nameIncludes: '魔龍バベルギヌス' } } }, to: 'battle' }),
    ] satisfies EffectDef[],
  })) }),
  'この城を付けて要塞化したシールドが他の城によって要塞化されていなければ、そのシールドが相手のクリーチャーにブレイクされる時、かわりに自分のシールドを１つ手札に加えてもよい。': { keywords: { breakSwap: true } },
  '相手がバトルゾーンのクリーチャーを選ぶ時、これをクロスしてあるクリーチャーは選べない。': statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: { owner: 'self', equipped: true } }),
  'この呪文を裏向きにし、新しいシールドとして自分のシールドゾーンに加える。その後、自分のシールドを１つ墓地に置く。': { keywords: { spellToShieldDown: true } },
  'いずれかのプレイヤーが、マナゾーンのカードをタップせずに、クリーチャーまたはクロスギアをバトルゾーンに出した時または呪文を唱えた時、そのプレイヤーは自身のクリーチャーを１体選んで破壊する。': on(
    ...(['self', 'opponent'] as const).flatMap((who) => (['onOtherSummon', 'onSpellCast'] as const).map((w): TriggeredAbility => ({
      when: w, who, freeEntryOnly: true,
      effects: [{ type: 'destroy', target: who === 'self' ? own('battle', 1, creature) : { ...foe(1), chooser: 'opponent' } }],
    }))),
  ),
  '次のうちいずれか１つを選ぶ。バトルゾーンに自分の進化クリーチャーがあれば、効果を両方とも選んでもよい。▶自分の山札の上から３枚をマナゾーンに置く。▶相手の進化ではないクリーチャーを１体選び、持ち主のマナゾーンに置く。': on({ when: 'onCast', effects: [{ type: 'chooseOne', bothIf: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { cardType: 'evolution' } }, op: '>=', right: 1 }, options: [
    { label: '山札の上から3枚をマナゾーンに置く', effects: [{ type: 'deckTopTo', count: 3, to: 'mana' }] },
    { label: '相手の進化ではないクリーチャーを1体マナゾーンに置く', effects: [{ type: 'move', target: foe(1, { ...creature, nonEvolution: true }), to: 'mana' }] },
  ] }] }),
  'このクリーチャーがバトルゾーンに出た時、自分のシールドを１つ、手札に加えてもよい。その後、自分の手札を１枚裏向きのまま、新しいシールドとしてシールドゾーンに加えてもよい。': enter(
    { type: 'move', target: { ...own('shield', 1), upTo: true }, to: 'hand' },
    { type: 'move', target: { ...own('hand', 1), upTo: true }, to: 'shield' },
  ),
  'このクリーチャーがバトルゾーンに出た時、またはこのクリーチャーが破壊された時、相手の手札を見ないで１枚選び、相手はそれを見せる。そのカードと同じ文明を持つ、コスト８以下のハンター・サイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出す。': on({ when: 'onSummon', effects: hunter }, { when: 'onDestroyed', effects: hunter }),
  'マーシャル・タッチg自分の山札の上から１枚目をマナゾーンに置く。': enter(optional(
    { type: 'move', target: { ...own('battle', 1, { ...creature, excludeSelf: true }), upTo: true }, to: 'hand' },
    ifChosen({ type: 'deckTopTo', count: 1, to: 'mana' }),
  )),
  'バトル中の自分のクリーチャーのパワーを+9999する。': statics({ type: 'powerMod', amount: 9999, battleOnly: true, appliesTo: { owner: 'self', filter: creature } }),
  'サイキック・セル': {},
};
