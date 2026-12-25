// 手動が残っていた公式カードの文（最後の難しい分）。キーは文そのまま（lineDefKey は呼ばれる時に作る）
import type { LineDef } from './lineDefs';
import { lineDefKey } from './textParser';
import type { CardFilter, Civilization, EffectDef, TargetSpec, TriggeredAbility } from './types';

const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const may = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const mine = (zone: TargetSpec['zone'], count: number | 'all', filter?: CardFilter): TargetSpec => ({ owner: 'self', zone, count, ...(filter ? { filter } : {}) });
const CIVS: [string, Civilization][] = [['光', 'light'], ['水', 'water'], ['闇', 'darkness'], ['火', 'fire'], ['自然', 'nature']];
const king = ['王の思念', '王の覇気'];
const foeDestroysOwn: EffectDef = { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, chooser: 'owner', filter: { cardType: 'creature' } } };

const RAW: Record<string, LineDef> = {
  'タマシードから進化するなら、このクリーチャーの召喚コストを２少なくする。': { keywords: { tamaseedEvoDiscount: 2 } },
  'このカードが自分のシールドゾーンに表向きであれば、相手のクリーチャーが攻撃する場合、可能であれば自分を攻撃してこのシールドをブレイクする。': { keywords: { shieldLure: true } },
  'このクリーチャーが自分の山札にあり、バトルゾーンに自分の《セブ・コアクマン》があれば、このクリーチャーの文明に光を追加する。': { keywords: { deckCivIf: { name: 'セブ・コアクマン', civ: 'light' } } },
  '自分の手札またはマナゾーンに２種のキング・セル《王の思念》《王の覇気》が揃っていれば、合体させ、コストを支払ってこのキング・クリーチャーを召喚してもよい。': {
    altPlays: ([undefined, 'mana'] as const).map((from) => ({
      name: 'キング・セル合体召喚',
      king: true,
      cost: 7,
      ...(from ? { from } : {}),
      condition: { type: 'and', conditions: king.map((name) => ({ type: 'or' as const, conditions: (['hand', 'mana'] as const).map((zone) => ({ type: 'compare' as const, left: { who: 'self' as const, zone, filter: { nameIncludes: name } }, op: '>=' as const, right: 1 })) })) },
    })),
  },
  '文明を１つ選ぶ。その文明を持つクリーチャーを全てタップする。次の自分のターンのはじめまで、自分と自分のクリーチャーはその文明を持つ呪文で選ばれない。': on({
    when: 'onCast',
    effects: [{
      type: 'chooseOne',
      options: CIVS.map(([label, civilization]) => ({
        label: `${label}文明`,
        effects: [
          { type: 'tap', target: { owner: 'any', zone: 'battle', count: 'all', filter: { cardType: 'creature', civilization } } },
          { type: 'turnStatic', untilNextTurn: true, static: { type: 'grantKeyword', keywords: { untargetableBySpellCiv: civilization }, appliesTo: { owner: 'self' } } },
        ],
      })),
    }],
  }),
  'このクリーチャーが出た時、自分の山札の上から３枚を見る。その中から、コスト18以下のゼニス・クリーチャーを１体、コストを支払わずに召喚してもよい。残りを好きな順序で山札の下に置く。自分のゼニス・クリーチャー１体と相手のクリーチャーを１体選ぶ。その２体をバトルさせる。その後、こうして出したクリーチャーを破壊する。': enter({ type: 'summonFromTopThenDie', count: 3, filter: { cardType: 'creature', race: 'ゼニス', maxCost: 18 } }),
  '自分の山札を見る。その中から、バトルゾーンに出ているゴッドとリンクできるゴッドを１体選び、バトルゾーンに出してそのゴッドとリンクさせてもよい。その後、山札をシャッフルする。': enter(
    { type: 'linkGods', zone: 'deck', max: 1 },
    { type: 'shuffleDeck' },
  ),
  'クリーチャーがアンタップする時、そのクリーチャーの持ち主は、アンタップさせなくてもよい。': { statics: [{ type: 'optionalUntap' }] },
  '自分のクロスギアをサムライ・クリーチャーにクロスする時、このカードを自分のマナゾーンからバトルゾーンに出してもよい。そうした場合、このカードをそのサムライ・クリーチャーに、コストを支払わずにクロスする。': { keywords: { crossFromMana: 'サムライ' } },
  'このクリーチャーをバトルゾーンに出した時、自分の山札を見る。バトルゾーンにある自分のドラゴン１体につき、山札の中からコスト３以下の進化ではないクロスギアを１枚選び、バトルゾーンに出してそのドラゴンにクロスしてもよい。その後、山札をシャッフルする。': enter({ type: 'gearPerDragon' }),
  '覚醒-自分のターンのはじめに、カード名を選んで言い、自分の山札の一番下のカードを見る。それが選んだカードであれば、それを相手に見せてから山札に加えてシャッフルし、このクリーチャーをコストの大きいほうに裏返してもよい。': on({
    when: 'onTurnStart',
    who: 'self',
    effects: [{ type: 'chooseName', anyCard: true }, { type: 'bottomIfNamed' }],
  }),
  'このターン、自分がはじめて呪文を唱えた時、自分の山札の上から１枚目をマナゾーンにタップして置いてもよい。': on({
    when: 'onSpellCast',
    who: 'self',
    firstSpellThisTurn: true,
    effects: [may({ type: 'deckTopTo', count: 1, to: 'mana', tapped: true })],
  }),
  '罪・無月の∞罪：自分のターンのはじめに、これが自分の墓地にあれば、自分のクリーチャーを２体破壊してもよい。そうしたら、このオーラをバトルゾーンに出す。': on({
    when: 'onTurnStart',
    who: 'self',
    fromGrave: true,
    condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { cardType: 'creature' } }, op: '>=', right: 2 },
    effects: [may({ type: 'destroy', target: mine('battle', 2, { cardType: 'creature' }) }, { type: 'ifChosen', min: 2, then: [{ type: 'putSelfIntoBattle' }] })],
  }),
  '各ターンはじめて、相手のクリーチャーが出て、そのクリーチャーの能力がトリガーした時、自分もその能力を使ってもよい。': { statics: [{ type: 'copyFoeEnter' }] },
  '自分のエイリアンが相手の呪文によって破壊された場合、相手は自身のクリーチャーを１体選び、破壊する。': on(
    { when: 'onOtherDestroyed', who: 'self', filter: { race: 'エイリアン' }, byFoeSpell: true, effects: [foeDestroysOwn] },
    { when: 'onDestroyed', byFoeSpell: true, effects: [foeDestroysOwn] },
  ),
  'このターン、バトルゾーンにある自分のクリーチャー１体のパワーは+5000され、「W・ブレイカー」を得る。このターン、そのクリーチャーがバトルに勝った時、このカードを墓地から手札に戻す。': on({
    when: 'onCast',
    effects: [
      { type: 'grantKeyword', target: mine('battle', 1, { cardType: 'creature' }), keywords: { breaker: 2 } },
      { type: 'powerMod', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, amount: 5000 },
      { type: 'returnSelfOnWin' },
    ],
  }),
  'このクリーチャーは、バトルゾーンにある自分の、名前が《スペース・セブ・ポセイドン》ではないエイリアンの q 能力をすべて得る。': { keywords: { gainSpaceCharge: 'エイリアン' } },
  '自分のシールドと、相手のシールドをひとつずつ選んで見る。その後、そのどちらかを選び、持ち主の山札の一番下に置いてもよい。そうした場合、そのプレイヤーは自身の山札の上から１枚目を裏向きのまま、新しいシールドとしてシールドゾーンに加える。': enter({ type: 'peekShieldPair' }),
  'このクリーチャーがバトルする時、これがNEO進化クリーチャーなら、バトルのかわりにその２体をそれぞれの持ち主のマナゾーンに置いてもよい。': { keywords: { battleToMana: true } },
  'このカードを自分の手札から捨てる時、墓地に置くかわりに自分のNEOクリーチャー１体の下に置いてもよい。': { keywords: { discardUnderNeo: true } },
  'このクリーチャーを「G・ストライク」で相手に見せた時、自分の山札の上から１枚目を表向きにする。それが進化ではないレクスターズなら出してもよい。そうしたら、このクリーチャーをその上に置く。': on({
    when: 'onSelfGStrike',
    effects: [{ type: 'topThenSelfOnIt', filter: { cardType: 'creature', nonEvolution: true, race: 'レクスターズ' } }],
  }),
  '自分のターン中にカードを引いた時、自分の山札の上から１枚目を見る。このターンの終わりまで、それを表向きにしてもよい。': {
    abilities: [{ when: 'onDraw', who: 'self', duringTurn: 'self', effects: [{ type: 'mayShowTop' }] }],
  },
  '自分のターン中、自分の山札の一番上にある、表向きの進化クリーチャーを召喚してもよい。': { statics: [{ type: 'summonFromZone', zone: 'deck', filter: { cardType: 'evolution', shownThisTurn: true } }] },
  '自分のタマシードが出た時、そのタマシードから進化できるコスト４以下の進化クリーチャーを１体、自分の墓地からその上に置いてもよい。': on({
    when: 'onOtherSummon',
    who: 'self',
    elements: true,
    filter: { cardType: 'tamaseed' },
    effects: [{ type: 'evolveEventFromGrave', maxCost: 4, target: { owner: 'self', zone: 'battle', count: 1, ref: 'event' } }],
  }),
  '相手は、このようにして墓地に置かれたカード１枚につき自分自身のシールドを１枚選び、墓地に置く。': on({ when: 'onCast', effects: [{ type: 'oldDriveShields', civs: ['darkness', 'fire'] }] }),
  'O・ドライブ - 闇x１ と火x１:(この呪文を唱える時、自分のマナゾーンでさらに闇１枚と火１枚をタップしてもよい。そうした場合、次の能力を得る)': {},
};

let table: Map<string, LineDef> | undefined;

export function lastE(key: string): LineDef | undefined {
  table ??= new Map(Object.entries(RAW).map(([k, v]) => [lineDefKey(k), v]));
  return table.get(key);
}
