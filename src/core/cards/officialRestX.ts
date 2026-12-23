// DMX・DMR（2011〜2017年の商品）で手動が残っていた公式カードの文。
// REST_X は1枚ずつの文（BUILT_IN_LINE_DEFS に混ぜる）、X_LINES・X_SENTENCES は同じ言い回しをまとめて読む規則（officialPatterns に混ぜる）
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, Quantity, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const count = (left: Omit<Quantity, 'who'>, op: '>=' | '<=' | '==', right: number): Condition => ({ type: 'compare', left: { who: 'self', ...left } as Quantity, op, right });
const creature: CardFilter = { cardType: 'creature' };
const dragon: CardFilter = { race: 'ドラゴン' };
const weapon: CardFilter = { typeLabelIncludes: 'ウエポン' };
const dragheart: CardFilter = { typeLabelIncludes: 'ドラグハート' };
const self = { owner: 'self' as const, onlySelf: true };
const foe = (n: number | 'all', filter?: CardFilter): TargetSpec => ({ owner: 'opponent', zone: 'battle', count: n, ...(filter ? { filter } : {}) });
const selfInGrave: TargetSpec = { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } };
const topToShield: EffectDef = { type: 'deckTopTo', count: 1, to: 'shield' };
const solve: EffectDef = { type: 'flipSelf', to: 'back', untap: true };
const fromHyper = (filter: CardFilter): EffectDef => ({ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter }, to: 'battle' });
/** 「そのターンN度目の（filter の）クリーチャーの攻撃」 */
const nthAttack = (nth: number, filter: CardFilter): Condition => ({
  type: 'and',
  conditions: [
    { type: 'turnTally', what: 'attacks', who: 'self', min: nth, filter },
    { type: 'not', condition: { type: 'turnTally', what: 'attacks', who: 'self', min: nth + 1, filter } },
  ],
});
const untapFirstTap = on({ when: 'onTap', condition: { type: 'selfFirstTap' }, effects: [{ type: 'selfAction', action: 'untap' }] });
const lastShieldTapAll: EffectDef[] = [{ type: 'tap', target: foe('all', creature) }, { type: 'skipNextUntap', target: foe('all', creature) }];

export const REST_X: LineDefs = {
  // ── DMX-26 ──
  '自分のドラゴンが攻撃またはブロックした時、自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに加えてもよい。': on(
    ...(['onAttack', 'onOtherAttack', 'onBlock', 'onOtherBlock'] as const).map((when): TriggeredAbility => ({ when, who: 'self', filter: dragon, optional: true, effects: [topToShield] })),
  ),
  '光以外の呪文によって相手がクリーチャーを選ぶ時、このクリーチャーは選べない。': { keywords: { untargetableBySpellNotCiv: 'light' } },
  '闇以外のクリーチャーは、バトルゾーンに出す時タップして置く。': statics({ type: 'opponentEntersTapped', both: true, filter: { not: { civilization: 'darkness' } } }),
  // 自身もドラゴンなので、自身が破壊された時にも使える
  '自分のドラゴンが破壊された時、このクリーチャーが自分の墓地にあれば、このクリーチャーを自分の墓地から手札に戻してもよい。': on(
    { when: 'onOtherDestroyed', who: 'self', filter: dragon, fromGrave: true, optional: true, effects: [{ type: 'move', target: selfInGrave, to: 'hand' }] },
    { when: 'onDestroyed', optional: true, effects: [{ type: 'move', target: selfInGrave, to: 'hand' }] },
  ),
  'マナ武装 ７：このクリーチャーが攻撃する時、自分のマナゾーンに火のカードが７枚以上あれば、次のうちいずれか１つを選ぶ▶コスト６以下のウエポンではないカードを１枚、自分の超次元ゾーンからバトルゾーンに出す。▶このクリーチャーにウエポンが１枚も装備されていなければ、コスト６以下のウエポンを１枚、自分の超次元ゾーンからバトルゾーンに出す。': on({
    when: 'onAttack',
    condition: count({ zone: 'mana', filter: { civilization: 'fire' } }, '>=', 7),
    effects: [
      {
        type: 'chooseOne',
        options: [
          { label: 'ウエポンではないカードを出す', effects: [fromHyper({ maxCost: 6, not: weapon })] },
          { label: 'ウエポンを出す', effects: [{ type: 'conditional', condition: { type: 'not', condition: { type: 'selfHasWeapon' } }, then: [fromHyper({ ...weapon, maxCost: 6 })] }] },
        ],
      },
    ],
  }),
  'マナ武装 ７：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンに火のカードが７枚以上あれば、《怒英雄 ガイムソウ》以外の進化ではない火のクリーチャーを１体、自分の手札からバトルゾーンに出してもよい。そのクリーチャーに「スピードアタッカー」を与え、ターンの終わりにバトルゾーンから自分の手札に戻す。': on({
    when: 'onSummon',
    condition: count({ zone: 'mana', filter: { civilization: 'fire' } }, '>=', 7),
    optional: true,
    effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { ...creature, nonEvolution: true, civilization: 'fire', not: { nameEquals: '怒英雄 ガイムソウ' } } }, to: 'battle', grant: { keywords: { speedAttacker: true } }, endOfTurn: 'hand' }],
  }),
  '多色マナ武装 ５：このカードが自分の手札にあり、自分のマナゾーンにカードが５枚以上あって５文明が揃っていれば、このクリーチャーに「スーパーS・バック」を与える。': { keywords: { superSBackArmed: true } },
  'このクリーチャーがバトルゾーンに出た時、バトルゾーンに自分の他のドラゴンがあれば、自分の山札の上から１枚目をマナゾーンに置く。自分のドラゴンが他に１体もなければ、このクリーチャーをマナゾーンに置く。': enter({
    type: 'conditional',
    condition: count({ zone: 'battle', filter: { ...dragon, excludeSelf: true } }, '>=', 1),
    then: [{ type: 'addManaFromDeck', count: 1 }],
    else: [{ type: 'selfAction', action: 'mana' }],
  }),
  // 見せたカードは山札の上に残り、この呪文を加えてシャッフルする（次の行）
  '自分の山札の上から４枚を見せ、その中から火のクリーチャーを１体選ぶ。そのクリーチャー以下のパワーを持つ相手のクリーチャーを１体破壊する。': cast(
    { type: 'lookAtTop', count: 4, pickCount: 1, mustPick: true, pickFilter: { ...creature, civilization: 'fire' }, pickTo: 'none', restTo: 'top' },
    { type: 'ifChosen', then: [{ type: 'destroy', target: { ...foe(1, creature), maxPowerOfChosen: true } }] },
  ),
  'この呪文を唱えた後、墓地に置くかわりに自分の山札に加えてシャッフルする。': { keywords: { spellToDeck: 'shuffle' } },
  '相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーを-_3000する。（パワー０以下のクリーチャーは破壊される）': cast({ type: 'powerMod', target: foe(1, creature), amount: -3000 }),
  '自分のマナゾーンにあるドラゴン１体につき、自分の山札の上から１枚を見る。その中からコスト８以下の進化ではないドラゴンを１体、バトルゾーンに出してもよい。残りを好きな順序で自分の山札の一番下に置く。': cast({
    type: 'lookAtTop',
    count: 0,
    countOf: { who: 'self', zone: 'mana', filter: dragon },
    pickCount: 1,
    pickFilter: { ...dragon, ...creature, maxCost: 8, nonEvolution: true },
    pickTo: 'battle',
    restTo: 'deckBottom',
  }),
  'リベンジ・チャンス：各ターンの終わりに、相手がそのターン、クリーチャーを１体、自身の超次元ゾーンからバトルゾーンに出していたら、このクリーチャーをコストを支払わずに召喚してもよい。': {
    handTriggers: [{ when: 'anyTurnEnd', condition: { type: 'turnTally', what: 'fromHyper', who: 'opponent', min: 1 } }],
  },
  '自分のターンのはじめに、このクリーチャーが自分の墓地にあれば、自分のクリーチャーを１体破壊してもよい。そうしたら、このクリーチャーをバトルゾーンに出す。': on({
    when: 'onTurnStart',
    fromGrave: true,
    optional: true,
    effects: [
      { type: 'destroy', target: { owner: 'self', zone: 'battle', count: 1, filter: creature } },
      { type: 'ifChosen', then: [{ type: 'move', target: selfInGrave, to: 'battle' }] },
    ],
  }),
  'ドラゴンだけが、このクリーチャーを攻撃できる。': { keywords: { attackedOnlyByRace: 'ドラゴン' } },
  'すべてのプレイヤーが幸せに包まれる。': { keywords: {}, note: '結婚してくれやぁ!!：ゲームの処理はない' },
  // 「人生の勝者」はゲームの勝敗ではない
  '幸せスイッチ：自分のターンの終わりに、この幸せのフィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、相手にプロポーズする。相手がOKしたら、両プレイヤーは人生の勝者となる。': on({
    when: 'onTurnEnd',
    dSwitch: true,
    optional: true,
    effects: [{ type: 'dSwitchFlip' }, { type: 'announce', text: '相手にプロポーズした' }, { type: 'opponentMay', effects: [{ type: 'announce', text: '両プレイヤーは人生の勝者となった' }] }],
  }),
  '相手プレイヤーに握手を求める。': cast({ type: 'announce', text: '相手プレイヤーに握手を求めた' }),
  '相手クリーチャーが攻撃してブロックされなかった時、攻撃の後、そのターンを終了する。': on({ when: 'onFoeUnblocked', effects: [{ type: 'afterAttack', effects: [{ type: 'skipRestOfTurn' }] }] }),
  '相手の呪文またはクリーチャーの能力によって、このクリーチャーを自分の手札から捨てる時、墓地に置くかわりにバトルゾーンに出してもよい。': { keywords: { discardToBattle: 'may', discardToBattleCause: 'opponentEffect' } },
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を表向きにする。その中からヒューマノイド爆とコマンド・ドラゴンをすべて自分の手札に加え、残りを好きな順序で自分の山札の一番下に置く。': enter({
    type: 'lookAtTop',
    count: 3,
    pickCount: 3,
    pickAll: true,
    mustPick: true,
    pickFilter: { races: ['ヒューマノイド爆', 'コマンド・ドラゴン'] },
    pickTo: 'hand',
    restTo: 'deckBottom',
  }),
  '自分の他のカレーパンすべてのパワーは+3000され、シールドをさらに１つブレイクする。': statics(
    { type: 'powerMod', amount: 3000, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, race: 'カレーパン' } } },
    { type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, race: 'カレーパン' } } },
  ),
  'これを装備したクリーチャーが各ターンはじめてタップした時、アンタップする。': on({
    when: 'onTap',
    viaEquip: true,
    condition: { type: 'selfFirstTap', host: true },
    effects: [{ type: 'untap', target: { owner: 'any', zone: 'battle', count: 1, ref: 'event' } }],
  }),
  '龍解：自分のターンの終わりに、そのターン、これを装備したクリーチャーが２度攻撃していたら、このドラグハートをクリーチャー側に裏返し、アンタップする。': on({
    when: 'onTurnEnd',
    who: 'self',
    condition: { type: 'selfAttackCount', min: 2, host: true },
    effects: [solve],
  }),
  '龍解：相手の呪文の効果またはクリーチャーの能力によって、これを装備したクリーチャーがバトルゾーンを離れる時、離れるかわりにこのドラグハートをクリーチャー側に裏返し、アンタップする。': {
    replacements: [{ event: 'leaveBattle', subject: 'equipped', instead: 'awakenSelf', byOpponentEffect: true }],
  },
  // 発動しなくても「はじめて攻撃する時」は1度だけ（条件はその時に見る）
  '龍マナ武装 ５：各ターン、このクリーチャーがはじめて攻撃する時、自分のマナゾーンに火のドラゴンが５体以上あれば、攻撃の後、このクリーチャーをアンタップする。': on({
    when: 'onAttack',
    oncePerTurn: true,
    condition: count({ zone: 'mana', filter: { ...dragon, civilization: 'fire' } }, '>=', 5),
    effects: [{ type: 'afterAttack', effects: [{ type: 'selfAction', action: 'untap' }] }],
  }),
  'これを装備したクリーチャーは「スピードアタッカー」を得、攻撃中は破壊されない。': statics(
    { type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', equipped: true } },
    { type: 'grantKeyword', keywords: { indestructible: true }, appliesTo: { owner: 'self', equipped: true, attacking: true } },
  ),
  'このクリーチャーがバトルゾーンに出た時、または自分のシールドの最後の１枚がブレイクされた時、バトルゾーンにある相手のクリーチャーをすべてタップする。次の相手のターンのはじめに、そのクリーチャーはアンタップされない。': on(
    { when: 'onSummon', effects: lastShieldTapAll },
    { when: 'onShieldBroken', who: 'self', condition: count({ zone: 'shield' }, '<=', 0), effects: lastShieldTapAll },
  ),
  '龍解：自分がカードを引いた時、それがそのターン引く５枚目のカードであれば、このドラグハートをクリーチャー側に裏返し、アンタップしてもよい。': on({
    when: 'onDraw',
    who: 'self',
    condition: count({ zone: 'hand', drawnThisTurn: true }, '==', 5),
    optional: true,
    effects: [solve],
  }),
  'このクリーチャーが各ターンはじめてタップした時、アンタップする。': untapFirstTap,
  'バトル中、このクリーチャーのパワーを、自分の墓地にある火のカード１枚につき+1000する。': statics({ type: 'powerMod', amount: 1000, battleOnly: true, appliesTo: self, perCount: { who: 'self', zone: 'graveyard', filter: { civilization: 'fire' } } }),
  // 裏面
  'このクリーチャーが龍解した時、各プレイヤーはバトルゾーン、手札、墓地にあるこのクリーチャー以外の自身のカードすべてを山札に加えてシャッフルする。': on({
    when: 'onAwaken',
    effects: [
      { type: 'move', target: { owner: 'any', zone: 'battle', extraZones: ['hand', 'graveyard'], count: 'all', allCards: true, filter: { excludeSelf: true } }, to: 'deckTop' },
      { type: 'shuffleDeck', both: true },
    ],
  }),
  'このクリーチャーがバトルゾーンを離れる時、タップしていれば、離れるかわりにとどまる。': { replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'stay', condition: { type: 'selfTapped' } }] },
  'このクリーチャーが攻撃する時、または相手がこのクリーチャーを選んだ時、コスト10以下のドラグハート・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出す。そのクリーチャーにそのターン、「スピードアタッカー」を与える。': on(
    ...(['onAttack', 'onTargeted'] as const).map((when): TriggeredAbility => ({ when, effects: [{ type: 'putDragheartCreature', maxCost: 10, keywords: { speedAttacker: true } }] })),
  ),
  '自分のターンのはじめに、自分の山札の上から５枚を見る。そのうちの１枚を山札の上に戻し、残りを好きな順序で山札の一番下に置く。その後、カードを１枚引いてもよい。': on({
    when: 'onTurnStart',
    effects: [{ type: 'lookAtTop', count: 5, pickCount: 1, mustPick: true, pickTo: 'deckTop', restTo: 'deckBottom' }, { type: 'draw', count: 1, upTo: true }],
  }),
  '自分のドラゴンが破壊される時、墓地に置くかわりに自分のマナゾーンに置く。': { replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: dragon, instead: 'toMana' }] },
};

const CIV: Record<string, 'light' | 'water' | 'darkness' | 'fire' | 'nature'> = { 光: 'light', 水: 'water', 闇: 'darkness', 火: 'fire', 自然: 'nature' };
const civOf = (x?: string): CardFilter => (x ? { civilization: CIV[x] } : {});

type Rule<T> = [RegExp, (m: RegExpMatchArray) => T];

export const X_LINES: Rule<LineDef>[] = [
  // 「龍解：自分のドラゴンが攻撃する時、そのターン2度目のドラゴンによる攻撃であれば、攻撃の後、〜」（ガイハートは「2度目のクリーチャー攻撃」）
  [
    /^龍解:自分の(ドラゴン|クリーチャー)が攻撃する時、そのターン(\d+)度目の\1(?:による)?攻撃であれば、攻撃の後、このドラグハートをクリーチャー側に裏返し、アンタップする$/,
    (m) => {
      const filter = m[1] === 'ドラゴン' ? dragon : creature;
      return on({ when: 'onOtherAttack', who: 'self', filter, condition: nthAttack(Number(m[2]), filter), effects: [{ type: 'afterAttack', effects: [solve] }] });
    },
  ],
];

export const X_SENTENCES: Rule<EffectDef[]>[] = [
  [/^(?:自分の)?マナゾーンのカードを(\d+)枚までアンタップする$/, (m) => [{ type: 'untap', target: { owner: 'self', zone: 'mana', count: Number(m[1]), upTo: true } }]],
  // 「コスト3以下のドラグハートを1枚、またはコスト5以下の闇のドラグハートを1枚、自分の超次元ゾーンからバトルゾーンに出す」
  [
    /^コスト(\d+)以下のドラグハートを?1枚、?または、?(?:(光|水|闇|火|自然)の)?コスト(\d+)以下の(?:(光|水|闇|火|自然)の)?ドラグハートを1枚、?自分の超次元ゾーンからバトルゾーンに出す$/,
    (m) => [fromHyper({ ...dragheart, anyOf: [{ maxCost: Number(m[1]) }, { maxCost: Number(m[3]), ...civOf(m[2] ?? m[4]) }] })],
  ],
];
