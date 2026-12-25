// 手動が残っていた公式カードの文（3回目の担当分）。キーは文そのまま（lineDefKey は呼ばれる時に作る）
import type { LineDef } from './lineDefs';
import { lineDefKey, parseAbilityText } from './textParser';
import type { CardFilter, EffectDef, Keywords, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const may = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const mine = (zone: TargetSpec['zone'], count: number | 'all', filter?: CardFilter): TargetSpec => ({ owner: 'self', zone, count, ...(filter ? { filter } : {}) });
const creature: CardFilter = { cardType: 'creature' };
/** 出来事のカード（唱えた呪文・捨てたカード） */
const eventCard: TargetSpec = { owner: 'any', zone: 'graveyard', count: 'all', ref: 'event' };
const giveOne = (keywords: Keywords): EffectDef => ({ type: 'grantKeyword', target: mine('battle', 1, creature), keywords });
const foeBuriesMana: EffectDef = { type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1, chooser: 'owner' }, to: 'graveyard' };
const pendat = (when: 'onAttack' | 'onOtherAttackPlayer'): TriggeredAbility => ({
  when,
  oncePerTurn: true,
  onceKey: 'sapphirePendat',
  ...(when === 'onAttack' ? { condition: { type: 'attackingPlayer' } } : {}),
  effects: [may({ type: 'deckTopTo', count: 1, to: 'shield' }), may({ type: 'draw', count: 1 })],
});

const RAW: Record<string, LineDef | (() => LineDef)> = {
  '各ターン、クリーチャーがはじめて自分以外のプレイヤーを攻撃する時、自分の山札の上から1枚目をシールド化してもよい。その後、攻撃クリーチャーの持ち主はカードを1枚引いてもよい。': on(pendat('onAttack'), pendat('onOtherAttackPlayer')),
  'このターン、自分のクリーチャー1体に「スピードアタッカー」を与える。そのクリーチャーのこのターン最初の攻撃の終わりにアンタップする。': cast(giveOne({ speedAttacker: true, untapAtFirstAttackEnd: true })),
  '極限ファイナル革命：このクリーチャーが出た時、このゲーム中に自分が他の「ファイナル革命」をまだ使っていなければ、次のターン、相手のパワー1000000以下のクリーチャーは、自分を攻撃できない。': on({
    when: 'onSummon',
    onceName: 'ファイナル革命',
    effects: [
      { type: 'useOnce', name: 'ファイナル革命' },
      { type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'opponent', filter: { maxPower: 1000000 } } }, untilNextTurn: true },
    ],
  }),
  'このクリーチャーが出た時、このターン中にバトルゾーンから、墓地またはマナゾーンに置かれた自分のカードを好きな枚数、手札に戻す。': enter({ type: 'returnLeftThisTurn' }),
  '自分の手札にあるアンノウン・クリーチャーすべてに「水晶ソウル2」を、自分の手札にあるゼニス・クリーチャーすべてに「水晶ソウル3」を与える。': statics(
    { type: 'grantCrystalSoul', race: 'アンノウン', amount: 2 },
    { type: 'grantCrystalSoul', race: 'ゼニス', amount: 3 },
  ),
  'このターン、クリーチャーが攻撃する時、そのクリーチャーよりパワーが小さい相手のクリーチャーを1体選び、破壊する。': cast({ type: 'turnStatic', static: { type: 'turnTrigger', ability: { when: 'onOtherAttack', who: 'any', effects: [{ type: 'destroyBelowEvent' }] } } }),
  '各プレイヤーは自身のマナゾーンにあるカードを1枚ずつ選ぶ。自分はそれらすべてを裏向きにしてもよい。': cast({ type: 'eachPickManaFaceDown' }),
  '相手のクリーチャーが自分を攻撃する時、相手は自分自身のマナゾーンにない文明の数、マナゾーンのカードをタップしてもよい。そうしない場合、その攻撃を中止する。': on({ when: 'onOtherAttackPlayer', who: 'opponent', effects: [{ type: 'attackToll' }] }),
  '自分が唱えたナイト呪文の能力を、追加でもう一度使ってもよい。': on({ when: 'onSpellCast', who: 'self', filter: { race: 'ナイト' }, optional: true, effects: [{ type: 'repeatSpell', target: eventCard }] }),
  '自分がカードを引く時、かわりにその2倍の枚数のカードを引いてもよい。そうした場合、引いたカード2枚につき自分の手札を1枚、好きな順序で山札の一番下に置く。': {
    abilities: [{ when: 'onSummon', effects: [{ type: 'shieldForce' }] }],
    statics: [{ type: 'drawDouble', thenBottom: true, condition: { type: 'shieldForce' } }],
  },
  'バトルゾーンにある自分のシノビが山札の一番下に置かれる時、自分のマナゾーンのカードを1枚、かわりに墓地に置いてもよい。': {
    replacements: [{ event: 'leaveBattle', subject: 'anyOwn', filter: { race: 'シノビ' }, onlyTo: 'deck', onlyBottom: true, instead: 'payCards', optional: true, pay: { from: 'mana', count: 1, to: 'graveyard' } }],
  },
  '自分のターンのはじめに、自分が負けるまでジャンケンする。5連勝以上したら、自分の山札を見る。その中から進化以外のクリーチャーを好きな数選んでバトルゾーンに出してもよい。その後、山札から好きな枚数のカードを選んで手札に加えてもよい。その後、山札をシャッフルする。': on({ when: 'onTurnStart', effects: [{ type: 'jankenStreak' }] }),
  'このクリーチャーをバトルゾーンに出した時、そのターン、バトルゾーンにある相手の進化ではないクリーチャーすべてのパワーは500になる。': enter({ type: 'setFoePower', value: 500, filter: { nonEvolution: true } }),
  'このクリーチャーが攻撃する時、各プレイヤーは自身の山札の上から1枚目を表向きにする。そのカードが両方呪文で、コストが異なる場合、コストの大きい呪文を表向きにしたプレイヤーがコストを支払わずに唱えてもよい。表向きにしたカードが両方クリーチャーで、パワーが異なる場合、パワーの大きいクリーチャーを表向きにしたプレイヤーがコストを支払わずに召喚してもよい。': on({ when: 'onAttack', effects: [{ type: 'spellRevealDuel' }] }),
  'メテオバーン - このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを4枚選び墓地に置いてもよい。そうした場合、相手は自身のクリーチャーを4体選んで破壊し、その後、自身の手札を4枚選んで捨てる。': () =>
    parseAbilityText('メテオバーン - このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを4枚選び墓地に置いてもよい。そうした場合、相手は自身のクリーチャーを4体選んで破壊し、その後、相手は自身の手札を4枚選んで捨てる。', 'creature'),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある自分と相手のクリーチャーを1体ずつ選ぶ。そのターン、その自分のクリーチャーに含まれるカード1枚につき、選んだ相手クリーチャーのパワーは-2000される。(パワーが0以下のクリーチャーは破壊される)': enter(
    { type: 'choose', target: mine('battle', 1, creature) },
    { type: 'downByChosenCards', amount: 2000 },
  ),
  '他のクリーチャーをすべて破壊する。自分のシールドを1枚選び、その後、このクリーチャーは自分の残りのシールドをすべてブレイクする。相手のシールドを1枚選び、その後、このクリーチャーは相手の残りのシールドをすべてブレイクする。': enter(
    { type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, excludeSelf: true } } },
    { type: 'breakAllButOne', side: 'self' },
    { type: 'breakAllButOne', side: 'opponent' },
  ),
  'カードを3枚引く。その後、相手は自身のシールドを3枚まで選び、持ち主の手札に加えてもよい。こうして相手が手札に加えたシールド1枚につき、自分の手札を1枚、山札の一番下に置く。': cast(
    { type: 'draw', count: 3 },
    { type: 'opponentMay', noAsk: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 3, upTo: true }, to: 'hand' }] },
    { type: 'handBottomPerChosen' },
  ),
  'このターン、自分のクリーチャーが相手を攻撃しブロックされた時、相手のシールドを1枚ブレイクする。': cast({
    type: 'turnStatic',
    static: { type: 'turnTrigger', ability: { when: 'onOwnBlocked', who: 'self', effects: [{ type: 'conditional', condition: { type: 'attackingPlayer', beforeBlock: true }, then: [{ type: 'breakShields', count: 1 }] }] } },
  }),
  'これをクリーチャーに付けた時、相手のクリーチャーを1体選ぶ。これを付けたクリーチャーに付いているオーラ1枚につき、そのターン、そのクリーチャーのパワーを-3000する。(パワー0以下のクリーチャーは破壊される)': enter({ type: 'downByHostAuras', amount: 3000 }),
  'これを付けたクリーチャーがバトルゾーンを離れた時、このオーラを自分の他のGRクリーチャーに付けてもよい。': on({ when: 'onLeave', viaEquip: true, effects: [may({ type: 'moveAuraToOtherGr' })] }),
  'このカードから封印が外された時、そのターン、自分のクリーチャー1体に「パワーアタッカー+2222」を与える。': on({ when: 'onSelfSealRemoved', effects: [giveOne({ powerAttacker: 2222 })] }),
  'このカードから封印が外された時、そのターン、自分のクリーチャー1体に「スレイヤー」を与える。': on({ when: 'onSelfSealRemoved', effects: [giveOne({ slayer: true })] }),
  '零龍カードは離れない。': { replacements: [{ event: 'leaveBattle', subject: 'anyOwn', filter: { typeLabelIncludes: '零龍' }, instead: 'stay' }] },
  'このターン、バトルゾーンにある自分のクリーチャー1体のパワーは+6000され、シールドをさらに1枚ブレイクする。そのクリーチャーがこのターン攻撃する時、攻撃の後、そのクリーチャーを破壊してもよい。': cast(
    giveOne({ extraBreak: 1, mayDieAfterAttack: true }),
    { type: 'powerMod', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, amount: 6000 },
  ),
  'バトルゾーンにある自分のクリーチャーをすべて、マナゾーンに置く。その後、進化ではないデーモン・コマンドと進化デーモン・コマンドを1体ずつ、自分のマナゾーンからバトルゾーンに出す。': cast(
    { type: 'move', target: mine('battle', 'all', creature), to: 'mana' },
    { type: 'move', target: mine('mana', 1, { race: 'デーモン・コマンド', nonEvolution: true }), to: 'battle' },
    { type: 'move', target: mine('mana', 1, { race: 'デーモン・コマンド', evolution: true }), to: 'battle' },
  ),
  '極限ファイナル革命：このクリーチャーがバトルゾーンに出た時、このゲーム中に自分の他の「ファイナル革命」をまだ使っていなければ、ハムカツ団を好きな数、自分の手札からマナゾーンに置いてもよい。このクリーチャーは、こうしてマナゾーンに置いたカード1枚につきシールドをさらに1つブレイクする。': on({
    when: 'onSummon',
    onceName: 'ファイナル革命',
    effects: [
      { type: 'useOnce', name: 'ファイナル革命' },
      { type: 'move', target: { ...mine('hand', 99, { race: 'ハムカツ団' }), upTo: true }, to: 'mana' },
      { type: 'extraBreakPerChosen' },
    ],
  }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から3枚を見て、そのうちの1枚を見せる。見せた1枚か見せなかった2枚のどちらかを相手に選ばせる。選ばれた方を自分の手札に加え、残りを墓地に置く。': enter({ type: 'showOneFoeChooses' }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から2枚を表向きにする。相手はそれらのカードと同じコストを持つ自身のクリーチャーをすべて、好きな順序で山札の下に置く。その後、自分は、表向きにしたカードを好きな順序で山札の下に置く。': enter({ type: 'sameCostBottom' }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から3枚を表向きにする。それらが3枚ともジョーカーズであれば、その中からクリーチャーを1体バトルゾーンに出してもよい。その後、残りの2枚の中から、それと同じコストのカードをすべて手札に加えてもよい。残りを好きな順序で自分の山札の一番下に置く。': enter({ type: 'jokersSlot' }),
  'これをクリーチャーに付けた時、またはこれを付けたクリーチャーが攻撃する時、コスト5以下のオーラを1枚、自分の墓地から選び、そのクリーチャーに付ける。': on(
    { when: 'onSummon', effects: [{ type: 'auraFromGraveToHost', maxCost: 5 }] },
    { when: 'onAttack', viaEquip: true, effects: [{ type: 'auraFromGraveToHost', maxCost: 5 }] },
  ),
  'このクリーチャーが出た時、相手のディスペクターを1体選んでもよい。そのクリーチャーの「EXライフ」シールドをすべて持ち主の墓地に置き、その後、その選んだクリーチャーとこのクリーチャーをバトルさせる。': enter({ type: 'stripExLifeBattle' }),
  'このクリーチャーをバトルゾーンから自分の手札に戻した時、相手プレイヤーとジャンケンで勝敗を決める。自分が勝った場合、《アゲアゲ実況 DJ ・ショー》を自分の手札からバトルゾーンに出してもよい。': on({
    when: 'onSelfMoved',
    movedFrom: 'battle',
    movedTo: 'hand',
    effects: [{ type: 'janken', win: [{ type: 'move', target: { ...mine('hand', 1, { nameIncludes: 'アゲアゲ実況' }), upTo: true }, to: 'battle' }] }],
  }),
  '自分のターンのはじめに、自分の手札を裏向きにして相手に1枚選ばせ、それをすべてのプレイヤーに見せる。そのカードが進化ではないクリーチャーであれば、自分のクリーチャーを1体、バトルゾーンから手札に戻してもよい。そうした場合、手札から見せたクリーチャーをバトルゾーンに出す。': on({ when: 'onTurnStart', effects: [{ type: 'randomHandSwap' }] }),
  '相手がコストを支払わずにクリーチャーを召喚した時または呪文を唱えた時、相手はカードを1枚、自身のマナゾーンから選んで墓地に置く。 (ゲーム開始時、サイキック・クリーチャーは山札には含めず、自分の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す)': on(
    { when: 'onOtherSummon', who: 'opponent', freeEntryOnly: true, summonedOnly: true, effects: [foeBuriesMana] },
    { when: 'onSpellCast', who: 'opponent', freeEntryOnly: true, effects: [foeBuriesMana] },
  ),
  'このクリーチャーがアンタップされた時、自分の山札を一番下の2枚を残してすべて引く。その後、「S・トリガー」付き呪文を好きな枚数コストを支払わずに唱え、「S・トリガー」付きクリーチャーを好きな数コストを支払わずに召喚してもよい。': on({
    when: 'onUntap',
    effects: [{ type: 'drawAllButBottom', keep: 2 }, { type: 'playFree', target: { ...mine('hand', 99, { hasKeyword: 'shieldTrigger' }), upTo: true } }],
  }),
  '相手のターン中、相手のマナゾーンからカードが離れる時、相手のシールドをひとつ選び、持ち主の手札に加える。': on({ when: 'onFoeManaLeft', duringTurn: 'opponent', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 1 }, to: 'hand' }] }),
  'このクリーチャーは、自分の他のクリーチャーを1体破壊しなければ、自分のターンのはじめにアンタップしない。': {
    keywords: { noUntap: true },
    abilities: [
      {
        when: 'onTurnStart',
        condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: creature }, op: '>=', right: 2 },
        effects: [may({ type: 'destroy', target: mine('battle', 1, { ...creature, excludeSelf: true }) }, { type: 'selfAction', action: 'untap' })],
      },
    ],
  },
  '山札以外のゾーンから自分の手札に呪文が加えられた時、それをコストを支払わずに唱えてもよい。': on({ when: 'onSpellToHand', optional: true, effects: [{ type: 'playFree', target: { owner: 'self', zone: 'hand', count: 'all', ref: 'event' } }] }),
  'クリーチャーを自分の手札から捨てた時、NEOクリーチャー1体の下に置いてもよい。': on({ when: 'onDiscard', filter: creature, effects: [{ type: 'eventUnderNeo', target: eventCard }] }),
  'このタマシードが出た時、相手のクリーチャーを1体選び、持ち主の手札に戻す。それが多色クリーチャーなら、次の自分のターンのはじめまで、相手は戻したクリーチャーと同じ名前のクリーチャーを出せない。': enter(
    { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, filter: creature }, to: 'hand' },
    { type: 'lockNameIfMulti' },
  ),
  'このクリーチャーを召喚する時、自分のマナゾーンにあるゴッドのマナの数字は、1のかわりに3になる。': { keywords: { godManaSelf: 3 } },
  '自分のターン中、水または火の呪文を自分の手札から唱えた時、自分の山札を見る。その呪文と同じ名前の呪文を1枚選び、山札をシャッフルしてから、コストを支払わずに唱えてもよい。': on({
    when: 'onSpellCast',
    who: 'self',
    castFrom: 'hand',
    duringTurn: 'self',
    filter: { anyOf: [{ civilization: 'water' }, { civilization: 'fire' }] },
    effects: [{ type: 'castSameNameFromDeck', target: eventCard }],
  }),
};

let table: Map<string, LineDef | (() => LineDef)> | undefined;
export function lastD(key: string): LineDef | (() => LineDef) | undefined {
  table ??= new Map(Object.entries(RAW).map(([k, v]) => [lineDefKey(k), v]));
  return table.get(key);
}
