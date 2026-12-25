// 手動が残っていた公式カードの難しい文（F）。キーは文そのまま（lineDefKey は呼ばれる時に作る）
import type { LineDef } from './lineDefs';
import { lineDefKey } from './textParser';
import type { AltPlay, CardFilter, EffectDef, TargetSpec, TriggeredAbility } from './types';

const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const may = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const creature: CardFilter = { cardType: 'creature' };
const SELF: TargetSpec = { owner: 'self', zone: 'battle', count: 'all', filter: { selfOnly: true } };
const chosen: TargetSpec = { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' };

/** テラ・スザーク：手札・シールド・クリーチャー・タマシードから1つずつ、k個墓地に置いてk少なくする */
const suzaku = (k: number): AltPlay => ({
  name: `${k}つ墓地に置いて召喚`,
  reduce: k,
  min: 0,
  evolve: true,
  condition: { type: 'suzakuZones', min: k },
  payFirst: [{ type: 'paySuzaku', count: k }],
});

const RAW: Record<string, LineDef> = {
  'クルー・ブレイカー-アーマード・ドラゴン(各ターン、このクリーチャーがはじめてシールドをブレイクしたとき、バトルゾーンにある自分の他のアーマード・ドラゴン1体につき、さらにシールドをもう1枚ブレイクする)': {
    statics: [{ type: 'breakerBonus', amount: 1, perCount: { who: 'self', zone: 'battle', filter: { race: 'アーマード・ドラゴン', excludeSelf: true } }, unit: 1, condition: { type: 'selfNotBrokeThisTurn' } }],
  },
  '相手のクリーチャーを2体まで選ぶ。選んだクリーチャー1体につき、相手のシールドを1つ選ぶ。相手はそのクリーチャーを表向きのまま、選ばれたシールドの上に置く。': cast({ type: 'creaturesOntoShields', max: 2 }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札を見る。その中からシノビを3体まで選び、相手に見せてもよい。相手に見せた後、そのうちの1体を相手に見せずに手札に加え、残りを山札に戻してシャッフルする。': enter({ type: 'searchShowKeepOne', filter: { race: 'シノビ', cardType: 'creature' }, max: 3 }),
  'このクリーチャーが攻撃する時、自分の山札の上から3枚を表向きにする。その中に呪文があれば、バトルゾーンにある相手のクリーチャーを1体選んで持ち主の手札に戻し、その後、表向きにした呪文のうち1枚を自分の手札に加えてもよい。表向きにした3枚の中にクロスギアがあれば、カードを1枚相手のマナゾーンから選んで持ち主の手札に戻し、その後、表向きにしたクロスギアのうち1枚を自分の手札に加えてもよい。その後、残りのカードを好きな順序で自分の山札の一番上に置く。': on({ when: 'onAttack', effects: [{ type: 'spergia' }] }),
  'このクリーチャーが破壊される時、ファイアー・バード1体とアース・ドラゴン1体を自分のマナゾーンから自分の墓地に置いてもよい。そうした場合、このクリーチャーは墓地に置かれるかわりにバトルゾーンにとどまる。': {
    replacements: [{ event: 'destroyed', subject: 'self', instead: 'payCards', pay: { from: 'mana', count: 2, each: [{ race: 'ファイアー・バード' }, { race: 'アース・ドラゴン' }], to: 'graveyard' } }],
  },
  'このクリーチャーが墓地に置かれた時、それが墓地に置かれる直前に進化クリーチャーだったら、このカードをバトルゾーンに戻す。': on({
    when: 'onDestroyed',
    condition: { type: 'leftAsEvolution' },
    effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } }, to: 'battle' }],
  }),
  'このクリーチャーがリンクしている時、自分のターンの終わりに、そのターン自分が手札に加えたシールド1枚につきカードを1枚引いてもよい。': on({ when: 'onTurnEnd', who: 'self', condition: { type: 'godLinkCount', min: 2, self: true }, effects: [{ type: 'drawPerShieldTaken' }] }),
  'このクリーチャーが出た時、自分の山札を見る。その中から、バトルゾーンに出ているゴッドとリンクできるゴッドを1体選び、バトルゾーンに出してそのゴッドとリンクさせてもよい。その後、山札をシャッフルする。': enter({ type: 'linkGods', zone: 'deck', max: 1 }, { type: 'shuffleDeck' }),
  'このクリーチャーで攻撃するかわりに、タップしてバトルゾーンにあるクリーチャー1体のt能力を使ってもよい。': { keywords: { borrowAnyTap: true } },
  'このクリーチャーを、コストを3少なくし、さらに、このターン自分の他の火のクリーチャーを召喚していれば、追加で3少なくして召喚してもよい。そうしたら、このターンこのクリーチャーが攻撃する時、その攻撃の後でこのクリーチャーを破壊する。ただし、コストは0以下にはならない。': {
    altPlays: [{ name: 'コストを少なくして召喚', reduce: 3, reduceIf: { condition: { type: 'summonedCivThisTurn', civ: 'fire' }, amount: 3 }, min: 1, evolve: true, then: [{ type: 'markCreature', target: SELF, mark: 'destroyAfterAttack' }] }],
  },
  '自分の、手札、シールド、クリーチャー、タマシードを、最大1つずつ選び、墓地に置いてもよい。こうして選んだ数だけ、このクリーチャーの召喚コストを1少なくする。': { altPlays: [1, 2, 3, 4].map(suzaku) },
  '自分がゲームに負ける時または相手が勝つ時、自分のシールドが1つもなければ、かわりに自分の進化ではないクリーチャーを2体破壊する。': {
    replacements: [{ event: 'lose', subject: 'self', instead: 'destroyOwn', count: 2, filter: { cardType: 'creature', nonEvolution: true }, condition: { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '<=', right: 0 } }],
  },
  '相手の攻撃クリーチャーによって、相手がゲームに勝つ時、かわりに自分はこのクリーチャーを破壊して「ターンをもう一回、やらせてくれ?!」と言ってもよい。そうしたら、相手はゲームに勝たず、クリーチャーはこのターン攻撃できず、次の自分のターンの終わりに自分はゲームに負ける。': {
    replacements: [{ event: 'lose', subject: 'self', instead: 'retryTurn', onlyAttack: true }],
  },
  '各ターン、自分のシールドがはじめてブレイクされる時、かわりに自分の山札の上から1枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに置いてもよい。': { statics: [{ type: 'firstBreakAddShield' }] },
  'このカードは、ゲーム開始時の5枚の手札に含める。': { note: '開始手札と封印は変換（forbidden.inHand）で扱う' },
  'バトルゾーンにある自分のクリーチャーを1体、タップする。次の自分のターンのはじめまで、相手のクリーチャーが攻撃するたび、そのクリーチャーは可能であればこのようにしてタップしたクリーチャーを攻撃する。このようにしてタップしたクリーチャーが水または闇のクリーチャーであれば、カードを1枚引いてもよい。': cast(
    { type: 'tap', target: { owner: 'self', zone: 'battle', count: 1, filter: creature } },
    { type: 'grantKeyword', target: chosen, keywords: { attackLure: true }, untilNextTurn: true },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: { civilizations: ['water', 'darkness'] } }, then: [may({ type: 'draw', count: 1 })] },
  ),
  '相手のクリーチャーが攻撃する時、バトルゾーンに自分の《横綱義留の富士》があれば、このカードを自分の手札から捨ててもよい。そうした場合、攻撃を中止し、そのターン《横綱義留の富士》のパワーは+3000され、攻撃していたクリーチャーとバトルする。': {
    handTriggers: [{ when: 'opponentAttack', condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { nameIncludes: '義留の富士' } }, op: '>=', right: 1 }, effects: [{ type: 'discardToCounter', name: '義留の富士', amount: 3000 }], cutIn: '' }],
  },
  '相手のエレメントを1つ選び、破壊する。その後、その相手は山札の上から1枚目をシールド化する。その相手は、この呪文を、コストを支払わずに唱えてもよい。': cast(
    { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1 } },
    { type: 'foeMayCastThis' },
  ),
  '各ターンはじめて、相手が呪文を唱えた時、その呪文を相手の墓地からコストを支払わずに唱えてもよい。そうしたら、呪文を唱えた後、墓地のかわりに相手の山札の下に置く。': on({
    when: 'onSpellCast',
    who: 'opponent',
    oncePerTurn: true,
    effects: [{ type: 'castEventSpell' }],
  }),
  '相手は、このようにして墓地に置かれたカード1枚につき自分自身のシールドを1枚選び、墓地に置く。': cast({ type: 'foeShieldPerBuried' }),
  '自分の他のオーラをクリーチャーに付けた時、このオーラを、これが付いているクリーチャーからそのクリーチャーに付けてもよい。': on({ when: 'onOwnAuraAttached', effects: [{ type: 'auraFollow' }] }),
  'このクリーチャーが相手のシールドをブレイクする時、相手はかわりにそのシールドを見せる。その中のカード1枚よりコストが小さいサイキック・クリーチャーを1体、自分の超次元ゾーンからバトルゾーンに出してもよい。その後、このクリーチャーはそのシールドをブレイクする。(ゲーム開始時、サイキック・クリーチャーは山札には含めず、自身の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す)': { keywords: { peekShieldSummon: true } },
  'このクリーチャーが攻撃する時、自分のシールド1つに重ねた表向きのカードを好きな枚数、コストを支払わずに使ってもよい。': on({ when: 'onAttack', effects: [{ type: 'useShieldFaceUps' }] }),
  'このクリーチャーをバトルゾーンに出した時、次の自分のターンの終わりまで、バトルゾーンにある自分の「ホーリー・フィールド」を持つクリーチャーはすべて能力を持つ。': enter({ type: 'turnStatic', static: { type: 'holyNow' }, untilNextTurnEnd: true }),
  '自分のターン中にカードを引いた時、自分の山札の上から1枚目を見る。このターンの終わりまで、それを表向きにしてもよい。': on({ when: 'onDraw', who: 'self', duringTurn: 'self', effects: [{ type: 'mayFaceUpDeckTop' }] }),
  '自分のターン中、自分の山札の一番上にある、表向きの進化クリーチャーを召喚してもよい。': { statics: [{ type: 'summonFromZone', zone: 'deck', filter: { evolution: true }, condition: { type: 'deckTopFaceUp' } }] },
};

let table: Map<string, LineDef> | undefined;
export function hardF(key: string): LineDef | undefined {
  table ??= new Map(Object.entries(RAW).map(([k, v]) => [lineDefKey(k), v]));
  return table.get(key);
}
