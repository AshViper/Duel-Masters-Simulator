// 手動が残っていた公式カードの文（G担当）。キーは文そのまま（lineDefKey は呼ばれる時に作る）
import type { LineDef } from './lineDefs';
import { lineDefKey } from './textParser';
import type { CardFilter, EffectDef, TargetSpec, TriggeredAbility } from './types';

const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const attack = (...effects: EffectDef[]): LineDef => on({ when: 'onAttack', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const may = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const mine = (zone: TargetSpec['zone'], count: number | 'all', filter?: CardFilter): TargetSpec => ({ owner: 'self', zone, count, ...(filter ? { filter } : {}) });
const creature: CardFilter = { cardType: 'creature' };
const chosen = (owner: 'self' | 'any', zone: TargetSpec['zone']): TargetSpec => ({ owner, zone, count: 'all', ref: 'chosen' });
const gacha = (kind: 'dogiragon' | 'dokindam', times = 1): EffectDef => ({ type: 'gacha', kind, times });
const nothing = cast({ type: 'revealPerHit', count: 3, filter: { civilization: 'zero' }, restTo: 'topOrBottom', effects: [
  { type: 'choose', target: mine('battle', 1, creature) },
  { type: 'grantKeyword', target: chosen('self', 'battle'), keywords: { extraBreak: 1 } },
] });
const freeEnterToMana: LineDef = { statics: [{ type: 'enterInstead', who: 'opponent', filter: creature, to: 'mana', freeOnly: true }] };
/** ドンドン吸い込むナウ：見せたカードが火か自然ならバウンス */
const suikomi = cast(
  { type: 'lookAtTop', count: 5, pickCount: 1, pickTo: 'hand', restTo: 'deckBottom', ordered: true, mustPick: true },
  { type: 'conditional', condition: { type: 'chosenMatches', filter: { anyOf: [{ civilization: 'fire' }, { civilization: 'nature' }] } }, then: [may({ type: 'bounce', target: { owner: 'any', zone: 'battle', count: 1, filter: creature } })] },
);
const orochi = (verb: EffectDef[]) => enter(
  { type: 'move', target: { owner: 'any', zone: 'battle', count: 1, filter: { excludeSelf: true } }, to: 'deckBottom' },
  ...verb,
);
const revealEvoless = orochi([{ type: 'revealUntil', who: 'chosenOwner', filter: { cardType: 'creature', nonEvolution: true }, count: 1, to: 'battle', restTo: 'deckBottom' }]);
const meteorIxion = attack(may(
  { type: 'discardUnder', count: 1, to: 'battle', nonEvolution: true },
  { type: 'grantKeyword', target: chosen('self', 'battle'), keywords: { speedAttacker: true } },
  { type: 'atTurnEnd', effects: [{ type: 'destroy', target: chosen('self', 'battle') }] },
));
const zabiKill: EffectDef = { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, chooser: 'owner', filter: creature } };
const meteorAnyAttack = (...effects: EffectDef[]): LineDef => on({ when: 'onTapAbility', noTap: true, anyAttacker: true, condition: { type: 'underCount', min: 1 }, effects: [{ type: 'discardUnder', count: 1 }, ...effects] });

const RAW: Record<string, LineDef> = {
  'このクリーチャーがバトルゾーンを離れる時、離れるかわりにとどまる。': { replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'stay' }] },
  '進化-自分のヒューマノイド１体の上に置く。 Ｗ・ブレイカー（シールドを攻撃したとき、このクリーチャーはシールドを２枚ブレイクする。） 攻撃中、このクリーチャーのパワーは、バトルゾーンにある他の火のクリーチャー１体につき、+1000される。': {
    evolveSpec: { zones: ['battle'], filter: { cardType: 'creature', race: 'ヒューマノイド' }, count: 1 },
    keywords: { breaker: 2 },
    statics: [{ type: 'powerMod', amount: 1000, appliesTo: { owner: 'self', filter: { selfOnly: true } }, attackingOnly: true, perCount: { who: 'any', zone: 'battle', filter: { cardType: 'creature', civilization: 'fire', excludeSelf: true } } }],
  },
  'このクリーチャーが出た時、コスト２以下のドラグハート１つ、または、コスト４以下の火のドラグハートを１つ、自分の超次元ゾーンから出す。それがウエポンなら、このクリーチャーに装備する。': enter(
    { type: 'move', target: mine('hyperspatial', 1, { typeLabelIncludes: 'ドラグハート', anyOf: [{ maxCost: 2 }, { maxCost: 4, civilization: 'fire' }] }), to: 'battle' },
  ),
  '相手のクリーチャーがコストを支払わずに出る時、相手はそのクリーチャーを出すかわりにマナゾーンに置く。': freeEnterToMana,
  '相手のクリーチャーがコストを支払わずにバトルゾーンに出る時、相手はそのクリーチャーをバトルゾーンのかわりに自身のマナゾーンに置く。': freeEnterToMana,
  'このクリーチャーがバトルゾーンに出た時、ドギラゴン・ガチャを３度回す。回すたびに、その能力を使う。': enter(gacha('dogiragon', 3)),
  'このクリーチャーがバトルゾーンに出た時、ドギラゴン・ガチャを１度回して、その能力を使う。': enter(gacha('dogiragon')),
  'ドギラゴン・ガチャを２度回す。回すたびに、その能力を使う。': cast(gacha('dogiragon', 2)),
  'このクリーチャーが攻撃する時、ドキンダム・ガチャを１度回して、その能力を使う。その後、自分のフィールドがバトルゾーンにあれば、もう１度ドキンダム・ガチャを回して、その能力を使う。': attack(
    gacha('dokindam'),
    { type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { cardType: 'field' } }, op: '>=', right: 1 }, then: [gacha('dokindam')] },
  ),
  'このクリーチャーが攻撃する時、ドキンダム・ガチャを１度回して、その能力を使う。': attack(gacha('dokindam')),
  'このクリーチャーがバトルゾーンに出た時、ドキンダム・ガチャを１度回して、その能力を使う。': enter(gacha('dokindam')),
  'ドキンダム・ガチャを２度回す。回すたびに、その能力を使う。': cast(gacha('dokindam', 2)),
  '自分の山札の上から３枚を表向きにする。こうして表向きにした無色カード１枚につき、このターン、自分のクリーチャー１体はシールドをさらに１つブレイクする。その後、表向きにしたカードをすべて、好きな順序で自分の山札の上か下のどちらかに置く。': nothing,
  '自分の山札の上から３枚を表向きにする。こうして表向きにした無色カード１枚につき、このターン、自分のクリーチャー１体はシールドをさらに１つブレイクする。その後、表向きにしたカードをすべて、好きな順序で山札の上か下のどちらかに置く。': nothing,
  // ソウルは、ほかのカードが参照する目印で、それだけでは何もしない
  '{E・ソウル}': {},
  '【K Souls】': {},
  // パートナー（デュエパーティー）はこのシミュレーターにないので、この能力を使う場面がない
  'パートナーを召喚する時、マナゾーンにあるこのカードをすべての文明を持つかのようにタップしてもよい。': {},
  '自分のマナゾーンのカードが、相手によって墓地に置かれた時、そのカードは墓地に置かれるかわりにマナゾーンにとどまる。': { statics: [{ type: 'manaStays' }] },
  '次の自分のターンの終わりまで、自分の手札に加えるシールドカードはすべて「S・トリガー」を得る。': cast({ type: 'turnStatic', untilNextTurnEnd: true, static: { type: 'shieldTriggerGrant', filter: {}, allSides: true } }),
  'メテオバーン-自分のクリーチャーが攻撃できる時、このクリーチャーの下にあるカードを１枚選び墓地に置いてもよい。そうした場合、相手のシールドを１枚選び、相手はそれを自分自身の手札に加える。(相手はその「S・トリガー」を使うことができる)': meteorAnyAttack(
    { type: 'move', target: { owner: 'opponent', zone: 'shield', count: 1 }, to: 'hand' },
  ),
  'メテオバーン-自分のクリーチャーが攻撃できる時、このクリーチャーの下にあるカードを１枚選び墓地に置いてもよい。そうした場合、進化クリーチャーではないアーク・セラフィムまたはビーストフォーク１体を、自分のマナゾーンからバトルゾーンに出す。': meteorAnyAttack(
    { type: 'move', target: mine('mana', 1, { cardType: 'creature', nonEvolution: true, races: ['アーク・セラフィム', 'ビーストフォーク'] }), to: 'battle' },
  ),
  '自分のエイリアンのパワーが相手の呪文によって０以下に減らされた場合、相手は自身のクリーチャーを１体選び、破壊する。': on(
    { when: 'onOtherDestroyed', who: 'self', filter: { race: 'エイリアン' }, byFoeSpellZero: true, effects: [zabiKill] },
    { when: 'onDestroyed', byFoeSpellZero: true, effects: [zabiKill] },
  ),
  'このクリーチャーで攻撃するかわりに、タップして次の能力を使ってもよい。\n▶自分の山札を見る。その中からドラゴンを１体選び、バトルゾーンに出してもよい。その後、山札をシャッフルする。そのクリーチャーは「スピードアタッカー」を得る。このターンの終わりに、そのクリーチャーを破壊する。': on({
    when: 'onTapAbility',
    effects: [
      { type: 'move', target: { owner: 'self', zone: 'deck', count: 1, upTo: true, filter: { cardType: 'creature', race: 'ドラゴン' } }, to: 'battle', grant: { keywords: { speedAttacker: true } }, endOfTurn: 'destroy' },
      { type: 'shuffleDeck' },
    ],
  }),
  'このクリーチャーがバトルゾーンに出た時、他のクリーチャーを１体選び、持ち主の山札の一番下に置く。そのプレイヤーは、自身の山札の上から進化ではないクリーチャーが出るまでカードを表向きにし、出たクリーチャーをバトルゾーンに出して、残りのカードを好きな順序で山札の一番下に戻す。': revealEvoless,
  'このクリーチャーが出た時、他のクリーチャーを１体選び、持ち主の山札の下に置く。そのプレイヤーは、自身の山札の上から進化ではないクリーチャーが出るまでカードを表向きにし、出たクリーチャーを出して、残りのカードを好きな順序で山札の下に戻す。': revealEvoless,
  '自分のアンノウン/ゼニスを１体、コストを支払わずに召喚してもよい。そのターンの終わりに、そのクリーチャーをバトルゾーンから自分の手札に戻す。': cast(may(
    { type: 'playFree', target: mine('hand', 1, { cardType: 'creature', races: ['アンノウン', 'ゼニス'] }) },
    { type: 'atTurnEnd', effects: [{ type: 'bounce', target: chosen('self', 'battle') }] },
  )),
  'カードを１枚引く。その後、自分の手札を１枚相手に見せる。そのカードのコスト以下の相手のクリーチャーをすべてタップする。見せたカードがゼニス・クリーチャーなら、タップしたクリーチャーは次の相手のターンのはじめにアンタップしない。': cast(
    { type: 'draw', count: 1 },
    { type: 'choose', target: mine('hand', 1) },
    // アンタップしないのは、この呪文でタップするクリーチャーだけ。タップする前に印を付ける
    { type: 'conditional', condition: { type: 'chosenMatches', filter: { cardType: 'creature', race: 'ゼニス' } }, then: [{ type: 'skipNextUntap', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature', untapped: true }, maxCostOfChosen: true } }] },
    { type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: creature, maxCostOfChosen: true } },
  ),
  'バトルゾーンにあるクリーチャーを１体選び、持ち主の手札に戻す。その後、そのプレイヤーは、選ばれたクリーチャーよりコストが小さいクリーチャーを１体自身の手札から選び、バトルゾーンに出してもよい。': cast(
    { type: 'bounce', target: { owner: 'any', zone: 'battle', count: 1, filter: creature } },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: {}, owner: 'self' },
      then: [may({ type: 'move', target: mine('hand', 1, { cardType: 'creature', ltCostOfChosen: true }), to: 'battle' })],
      else: [{ type: 'opponentMay', effects: [{ type: 'move', target: mine('hand', 1, { cardType: 'creature', ltCostOfChosen: true }), to: 'battle' }] }] },
  ),
  'このクリーチャーがバトルゾーンに出た時、カードを１枚引く。その後、このクリーチャーから進化できるコスト５以下のクリーチャーを１体、自分の手札からこの上に置いてもよい。': enter(
    { type: 'draw', count: 1 },
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'creature', evolvesOntoSource: true, maxCost: 5 } }, to: 'battle', ontoSource: true },
  ),
  '自分のシールドを１つ相手に選ばせ、見る。その中から、呪文を好きな数、コストを支払わずに唱えてもよい。': cast(
    { type: 'choose', target: { owner: 'self', zone: 'shield', count: 1, chooser: 'opponent' } },
    may({ type: 'playFree', target: { ...chosen('self', 'shield'), filter: { cardType: 'spell' } }, as: 'spell' }),
  ),
  'このクリーチャーを召喚してバトルゾーンに出した時、自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに加える。その後、自分のシールドをひとつ、相手に選ばせる。そのシールドを自分の手札に加えてもよい。': on({
    when: 'onSummon',
    condition: { type: 'entry', self: true, summoned: true },
    effects: [{ type: 'deckTopTo', count: 1, to: 'shield' }, may({ type: 'move', target: { owner: 'self', zone: 'shield', count: 1, chooser: 'opponent' }, to: 'hand' })],
  }),
  'カードの名前をひとつ選んで言う。その後、自分の山札の上から、選んだ名前のカードが出るまで１枚ずつすべてのプレイヤーに見せる。見せたカードをすべて自分の手札に加える。': cast(
    { type: 'chooseName', anyCard: true },
    { type: 'revealUntil', chosenName: true, filter: {}, count: 1, to: 'hand', allToHand: true, restTo: 'deckBottom' },
  ),
  '各ターンに一度、自分のドラゴンが離れた時、自分の山札の上から１枚目を表向きにしてもよい。それがドラゴンなら、出す。そうでなければ、タップしてマナゾーンに置く。': on({
    when: 'onOtherLeave', who: 'self', filter: { race: 'ドラゴン' }, oncePerTurn: true,
    effects: [may({ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: { race: 'ドラゴン' }, pickTo: 'battle', restTo: 'mana', restTapped: true, pickAll: true })],
  }),
  '自分のターンのはじめに、相手はカードを１枚引いてもよい。その後、自分がカードを１枚引いてもよい。さらに、バトルゾーンに自分のサイバーロードがあれば、カードを１枚引き、自分の手札を１枚山札の一番下に置いてもよい。': on({
    when: 'onTurnStart', who: 'self',
    effects: [
      { type: 'opponentMay', effects: [{ type: 'draw', count: 1 }] },
      may({ type: 'draw', count: 1 }),
      { type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { cardType: 'creature', race: 'サイバーロード' } }, op: '>=', right: 1 }, then: [may({ type: 'draw', count: 1 }, { type: 'move', target: mine('hand', 1), to: 'deckBottom' })] },
    ],
  }),
  '自分の山札の上から５枚を見る。そのうちの１枚を相手に見せて手札に加え、残りを好きな順序で山札の一番下に置く。このようにして見せたカードが火または自然のカードであれば、クリーチャーを１体選び、持ち主の手札に戻してもよい。': suikomi,
  '自分の山札の上から５枚を見る。そのうちの１枚を相手に見せて手札に加え、残りを好きな順序で山札の下に置く。このようにして見せたカードが火または自然のカードなら、クリーチャーを１体選び、持ち主の手札に戻してもよい。': suikomi,
  'メテオバーン - このクリーチャーが攻撃する時、このクリーチャーの下にある、進化クリーチャーではないカードを１枚選び、バトルゾーンに出してもよい。そうした場合、そのクリーチャーは「スピードアタッカー」を得る。そのターンの終わりに、そのクリーチャーを破壊する。': meteorIxion,
  'このクリーチャーが攻撃する時、このクリーチャーの下にある、進化クリーチャーではないカードを1枚選び、バトルゾーンに出してもよい。そうした場合、そのクリーチャーは「スピードアタッカー」を得る。そのターンの終わりに、そのクリーチャーを破壊する。': meteorIxion,
};

let table: Map<string, LineDef> | undefined;
export function manualG(key: string): LineDef | undefined {
  table ??= new Map(Object.entries(RAW).map(([k, v]) => [lineDefKey(k), v]));
  return table.get(key);
}
