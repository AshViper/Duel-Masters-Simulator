// 手動が残っていた公式カードの文（新しい仕組みが要ったもの）。キーは lineDefKey(文)
import type { LineDef } from './lineDefs';
import { lineDefKey, parseAbilityText } from './textParser';
import type { Condition, CardFilter, EffectDef, Keywords, StaticAbility, TriggeredAbility } from './types';

type Def = LineDef | (() => LineDef);
const SPELL = (...effects: EffectDef[]): LineDef => ({ abilities: [{ when: 'onCast', effects }] });
const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
/** 続きの行の処理を、先の行にまとめた文 */
const MERGED: LineDef = {};
const creature: CardFilter = { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }] };
/** 誘発は「head、カードを1枚引く。」と同じに読み、効果だけを差し替える */
const on = (head: string, effects: EffectDef[], extra: Partial<TriggeredAbility> = {}): (() => LineDef) => () => ({
  abilities: parseAbilityText(`${head}、カードを1枚引く。`, 'creature').abilities.map((a) => ({ ...a, ...extra, effects })),
});
const equippedKeywords = (keywords: Keywords, other: string): StaticAbility => ({
  type: 'grantKeyword',
  keywords,
  appliesTo: { owner: 'self', equipped: true },
  ...(other ? { condition: { type: 'hostAlsoGear', nameIncludes: other } } : {}),
});
/** [OL] などの本文：「このクリーチャーが出た時、本文」として引かれる */
const olBody = (body: string, ...effects: EffectDef[]): [string, LineDef] => [`このクリーチャーが出た時、${body}`, { abilities: [{ when: 'onSummon', effects }] }];

/** 零龍星雲：誘発したら零無にリンクしてもよい。そうしたら effects */
const nebula = (when: TriggeredAbility['when'], extra: Partial<TriggeredAbility>, ...effects: EffectDef[]): LineDef => ({
  abilities: [{ when, ...extra, optional: true, effects: [{ type: 'zeronLink', then: effects }] }],
});

const RAW: [string, Def][] = [
  [
    'これをクロスしたクリーチャーに《ロード・オブ・レジェンドソード》もクロスされていれば、そのクリーチャーのパワーを+4000のかわりに+12000する。',
    statics({ type: 'powerMod', amount: 8000, appliesTo: { owner: 'self', equipped: true }, condition: { type: 'hostAlsoGear', nameIncludes: 'ロード・オブ・レジェンドソード' } }),
  ],
  [
    'これをクロスしたクリーチャーは、「W・ブレイカー」を得、それよりパワーが小さいクリーチャーにブロックされない。',
    () => statics(equippedKeywords({ ...parseAbilityText('W・ブレイカー', 'creature').keywords, unblockableBySmaller: true }, '')),
  ],
  ['これをクロスしたクリーチャーに《クイーン・オブ・プロテクション》もクロスされていれば、そのクリーチャーはシールドをさらに2つブレイクする。', statics(equippedKeywords({ extraBreak: 2 }, 'クイーン・オブ・プロテクション'))],
  ['誰も光以外のコスト5以下の呪文を唱えることはできない。', statics({ type: 'cannotCast', who: 'both', filter: { maxCost: 5, not: { civilization: 'light' } } })],
  ['自分のマナゾーンのカードを好きな枚数タップする。', SPELL({ type: 'tapManaQuake' })],
  ['こうしてタップした枚数を1000倍した数以下のパワーを持ち、「飛行」を持たないクリーチャーをすべて破壊する。', MERGED],
  ['こうしてタップした枚数4枚ごとに、各プレイヤーは自身のシールドを1つブレイクする。', MERGED],
  ['相手は自身の山札の上から3枚を表向きにし、自分はその中から1枚を選ぶ。その選んだカードとコストが同じ相手のクリーチャーをすべてと、表向きにした3枚を、相手は好きな順序で自身の山札の一番下に置く。', SPELL({ type: 'revealFoePickBury' })],
  ['相手は自身の山札の上から3枚を表向きにし、自分はその中から1枚を選ぶ。その選んだカードとコストが同じ相手のクリーチャーをすべてと、表向きにした3枚を、相手は好きな順序で山札の下に置く。', SPELL({ type: 'revealFoePickBury' })],
  ['このクリーチャーがバトルゾーンを離れる時、かわりにカードを1枚、自分のシールドゾーンから墓地に置いてもよい。', { replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'shieldToGrave', optional: true }] }],
  ['手札に加える自分の、表向きのシールドカードすべてに「S・トリガー」を与える。', statics({ type: 'shieldTriggerGrant', filter: {}, faceUpOnly: true, allSides: true })],
  [
    'このクリーチャーがブロックした時、このターン、その相手クリーチャーのパワーを-9000する。',
    on('このクリーチャーがブロックした時', [{ type: 'blockedFoeDown', amount: 9000 }, { type: 'atTurnEnd', effects: [{ type: 'conditional', condition: { type: 'selfMatches', filter: { tapped: true } }, then: [{ type: 'selfAction', action: 'destroy' }] }] }]),
  ],
  ['このターンの終わりに、このクリーチャーがタップしていたら、破壊する。', MERGED],
  ['このクリーチャーが攻撃する時、コストの合計が、自分のマナゾーンにあるカードの枚数以下になるよう、自分のマナゾーンと墓地からクリーチャーを最大1体ずつ選び、出す。', on('このクリーチャーが攻撃する時', [{ type: 'budgetPutFromManaGrave' }])],
  [
    'このクリーチャーが攻撃する時、次のうちいずれか1つを選ぶ。\n▶コスト5以下のタマシードを1枚、自分の墓地からコストを支払わずに使う。\n▶コスト5以下の呪文を1枚、自分の墓地からコストを支払わずに唱える。そうしたら、その呪文を唱えた後、墓地に置くかわりに山札の下に置く。',
    on('このクリーチャーが攻撃する時', [
      {
        type: 'chooseOne',
        options: [
          { label: 'コスト5以下のタマシードを墓地から使う', effects: [{ type: 'playFree', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { cardType: 'tamaseed', maxCost: 5 } } }] },
          { label: 'コスト5以下の呪文を墓地から唱える（唱えた後、山札の下）', effects: [{ type: 'playFree', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { cardType: 'spell', maxCost: 5 } }, as: 'spell', after: 'deckBottom' }] },
        ],
      },
    ]),
  ],
  ['このクリーチャーが破壊される時、墓地に置くかわりに山札に加えてシャッフルする。', { replacements: [{ event: 'destroyed', subject: 'self', instead: 'toDeckShuffle' }] }],
  ['自分の山札の上から、クリーチャーが出るまでカードを表向きにする。そのクリーチャーよりパワーが小さいクリーチャーをすべて破壊する。表向きにしたカードをすべて墓地に置く。', SPELL({ type: 'revealUntilDestroySmaller' })],
  ['このクリーチャーが出た時、自分の山札の上から1枚目を表向きにする。それが進化ではないクリーチャーなら出し、それ以外なら手札に加える。', on('このクリーチャーが出た時', [{ type: 'revealTopCard', elseHand: true, nonEvolutionOnly: true }])],
  [
    'このクリーチャーが攻撃する時、自分の他のクリーチャー1体の、そのクリーチャーが出ることによってトリガーする能力を使ってもよい。',
    on('このクリーチャーが攻撃する時', [{ type: 'useAbilityOf', target: { owner: 'self', zone: 'battle', count: 1, upTo: true, filter: { ...creature, excludeSelf: true, hasOnSummonAbility: true } }, when: 'onSummon' }]),
  ],
  [
    'シンカパワー:このクリーチャーが進化する時、進化した後、それよりコストが小さい相手のクリーチャーを1体破壊する。',
    () => ({
      abilities: parseAbilityText('シンカパワー：このクリーチャーが進化する時、進化した後、カードを1枚引く。', 'creature').abilities.map((a) => ({
        ...a,
        effects: [{ type: 'destroy' as const, target: { owner: 'opponent' as const, zone: 'battle' as const, count: 1, filter: { ...creature, relativeToSource: { stat: 'cost' as const, cmp: 'less' as const } } } }],
      })),
    }),
  ],
  olBody('自分のクリーチャーを1体選ぶ。次の自分のターンのはじめまで、そのクリーチャーがバトルゾーンを離れる時、かわりにそれを手札に戻す。', {
    type: 'grantKeyword',
    target: { owner: 'self', zone: 'battle', count: 1, filter: creature },
    keywords: { leaveToHand: true },
    untilNextTurn: true,
  }),
  olBody(
    '相手は自身のクリーチャーを1体選ぶ。自分はそのクリーチャーを持ち主のマナゾーンまたは手札に戻す。',
    { type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, chooser: 'owner', filter: creature } },
    {
      type: 'chooseOne',
      options: [
        { label: '持ち主のマナゾーンに置く', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'chosen' }, to: 'mana' }] },
        { label: '持ち主の手札に戻す', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'chosen' }, to: 'hand' }] },
      ],
    },
  ),
  olBody('自分の山札をシャッフルし、上から1枚目を表向きにする。それがクリーチャーなら、コストを支払わずに召喚してもよい。呪文なら、コストを支払わずに唱えてもよい。', { type: 'shuffleDeck' }, { type: 'revealTopCard', ifCreature: 'battle', ifSpell: 'cast' }),
  ['G・ゼロ:このターン中に自分の呪文を5枚以上唱えていれば、このクリーチャーをコストを支払わずに召喚してもよい。', { gZero: { type: 'turnTally', what: 'played', who: 'self', min: 5, filter: { cardType: 'spell' } } }],
  [
    'このクリーチャーが召喚によって出た時、それがこのゲーム中に出した最初の《次元の嵐 スコーラー》なら、このターンの後に自分のターンを追加する。',
    on('このクリーチャーが出た時', [{ type: 'extraTurn' }], { condition: { type: 'and', conditions: [{ type: 'entry', self: true, summoned: true }, { type: 'firstOfName' }] } }),
  ],
  ['このクリーチャーが離れる時、離れるかわりにとどまる。', { replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'stay' }] }],
  ['このクリーチャーがタップしていれば、自分は攻撃されない。', statics({ type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'opponent' }, condition: { type: 'selfMatches', filter: { tapped: true } } })],
  [
    'このクリーチャーがバトルゾーンに出た時、自分の山札の上から3枚を表向きにする。それがすべてジョーカーズなら、その中からクリーチャーを1体、バトルゾーンに出す。そのターン、そのクリーチャーは、相手プレイヤーを攻撃できる。残りのカードを好きな順序で自分の山札の一番下に置く。',
    on('このクリーチャーが出た時', [{ type: 'revealAllRacePutOne', count: 3, race: 'ジョーカーズ' }]),
  ],
  [
    'このクリーチャーが出た時、自分の山札の上から3枚を表向きにする。それがすべてジョーカーズなら、その中からクリーチャーを1体出す。そのターン、そのクリーチャーは、相手プレイヤーを攻撃できる。残りのカードを好きな順序で自分の山札の下に置く。',
    on('このクリーチャーが出た時', [{ type: 'revealAllRacePutOne', count: 3, race: 'ジョーカーズ' }]),
  ],
  [
    'このタマシードが出た時、相手の、クリーチャー1体またはタマシードを1枚選び、持ち主の超次元ゾーンに置く。',
    on('このクリーチャーが出た時', [{ type: 'holdInHyperspatial' }]),
  ],
  ['このタマシードが離れた時、相手は、このタマシードの効果で超次元ゾーンに置いたクリーチャーまたはタマシードを、超次元ゾーンから出す。', on('このタマシードが離れた時', [{ type: 'returnHeld' }])],
  [
    'このクリーチャーが出た時、コスト3以下のドラグハートを1枚、または光のコスト5以下のドラグハートを1枚、自分の超次元ゾーンから出す。',
    on('このクリーチャーが出た時', [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter: { typeLabelIncludes: 'ドラグハート', anyOf: [{ maxCost: 3 }, { civilization: 'light', maxCost: 5 }] } }, to: 'battle' }]),
  ],
  [
    'マナ武装 5:自分のマナゾーンに光のカードが5枚以上あれば、自分の光のクリーチャーすべてに「シールド・セイバー」を与える。',
    statics({ type: 'grantKeyword', keywords: { shieldSaver: true }, appliesTo: { owner: 'self', filter: { civilization: 'light' } }, condition: { type: 'compare', left: { who: 'self', zone: 'mana', filter: { civilization: 'light' } }, op: '>=', right: 5 } }),
  ],
  [
    'このクリーチャーが出た時、または自分のターンのはじめに、自分のクリーチャーを1体選ぶ。その後、その選んだクリーチャーよりコストが小さいウエポンまたはクロスギアを1枚、自分の超次元ゾーンから、その選んだクリーチャーに装備またはクロスして出す。',
    () => ({
      abilities: ['このクリーチャーが出た時', '自分のターンのはじめに'].flatMap((h) => on(h, [{ type: 'equipFromHyper' }])().abilities!),
    }),
  ],
  [
    '自分の他のクリーチャーに、クロスギアがクロスされているかウエポンが装備されていれば、このクリーチャーは相手の呪文によって選ばれない。',
    statics({ type: 'grantKeyword', keywords: { untargetableBySpellCost: 999 }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'otherEquipped' } }),
  ],
  [
    'このクリーチャーが出た時、メカ・デル・ソル以外の種族を1つ選ぶ。その種族を持つクリーチャーすべてのパワーを+4000する。',
    () => ({
      ...on('このクリーチャーが出た時', [{ type: 'chooseRace', except: 'メカ・デル・ソル' }])(),
      statics: [{ type: 'powerMod', amount: 4000, appliesTo: { owner: 'any', filter: { raceIsChosen: true } } }],
    }),
  ],
  ['種族を1つ選ぶ。選んだ種族の自分のクリーチャー1体につき、相手のクリーチャーを1体選び、タップしてもよい。', SPELL({ type: 'chooseRace', tap: true })],
  ['このクリーチャーが出た時、自分の山札をシャッフルする。その後、上から3枚を表向きにし、その中の呪文をすべて、このクリーチャーの下に置く。残りを墓地に置く。', on('このクリーチャーが出た時', [{ type: 'revealSpellsUnderSelf', count: 3 }])],
  ['自分の手札から呪文を唱えた時、唱えた後で墓地に置くかわりに、このクリーチャーの下に置いてもよい。', statics({ type: 'spellToUnder', draw: 0, fromHandOnly: true })],
  ['このクリーチャーが攻撃する時、このクリーチャーの下から、自分のマナゾーンにあるカードと同じ文明を持つ呪文を1枚、コストを支払わずに唱えてもよい。', on('このクリーチャーが攻撃する時', [{ type: 'castSpellUnderSelf' }])],
  [
    'このクリーチャーの召喚コストを2少なくしてもよい。そうしたら、このターン、このクリーチャーがバトルゾーンに出た時、自分のクリーチャーを1体破壊する。',
    { altPlays: [{ name: 'コストを2少なくして召喚（出た時に自分のクリーチャーを1体破壊）', reduce: 2, then: [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: 1, filter: creature } }] }] },
  ],
  ['自分のクリーチャーが破壊された時またはバトルゾーンを離れた時にトリガーする自分のクリーチャーの能力はすべて、1度のかわりに2度トリガーする。', statics({ type: 'doubleLeaveTriggers' })],
  [
    'このクリーチャーを召喚する時、ジョーカーズを好きな数バトルゾーンから自分の手札に戻してもよい。こうして戻したジョーカーズ1枚につき、このクリーチャーの召喚コストを1少なくする。',
    // shortcut: 戻す数は1〜6（コスト7の下限1まで）。ジョーカーズの数だけ選択肢を出す
    {
      altPlays: [1, 2, 3, 4, 5, 6].map((n) => ({
        name: `ジョーカーズを${n}枚手札に戻して召喚`,
        reduce: n,
        condition: { type: 'compare' as const, left: { who: 'self' as const, zone: 'battle' as const, withPermanents: true, filter: { race: 'ジョーカーズ' } }, op: '>=' as const, right: n },
        payFirst: [{ type: 'move' as const, target: { owner: 'self' as const, zone: 'battle' as const, count: n, element: true, filter: { race: 'ジョーカーズ' } }, to: 'hand' as const }],
      })),
    },
  ],
  [
    'ジョラゴン・ビッグ1:ジョーカーズを自分の手札から捨てた時、その「このクリーチャーが出た時」で始まる能力を1つ使ってもよい。',
    { abilities: [{ when: 'onDiscard', who: 'self', filter: { race: 'ジョーカーズ' }, optional: true, effects: [{ type: 'useAbilityOf', asSelf: true, target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'event', anyZone: true }, when: 'onSummon' }] }] },
  ],
  ['このターンにブレイクされたシールド1つにつき、このクリーチャーの「キリフダッシュ」コストを最大4少なくする。ただしコストは[fn02]より少なくならない。', { dashPerBroken: { amount: 4, min: 2 } }],
  [
    'このクリーチャーがバトルゾーンに出た時、パワーの合計が7000以下になるよう、相手のクリーチャーを好きな数選び、持ち主の墓地またはマナゾーンに置く。',
    on('このクリーチャーが出た時', [
      { type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 99, upTo: true, maxTotalPower: 7000, filter: creature } },
      {
        type: 'chooseOne',
        options: [
          { label: '持ち主の墓地に置く', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'chosen' }, to: 'graveyard' }] },
          { label: '持ち主のマナゾーンに置く', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'chosen' }, to: 'mana' }] },
        ],
      },
    ]),
  ],
  [
    'これを装備したクリーチャーは、攻撃中、破壊されない。',
    statics({ type: 'grantKeyword', keywords: { indestructible: true }, appliesTo: { owner: 'self', equipped: true, attacking: true } }),
  ],
  ['このクリーチャーは、攻撃中、破壊されない。', statics({ type: 'grantKeyword', keywords: { indestructible: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'selfAttacking' } })],
  [
    '龍解:自分のターンの終わりに、これを装備したクリーチャーがタップしていれば、このドラグハートをクリーチャー側に裏返し、アンタップする。',
    on('自分のターンの終わりに', [{ type: 'flipSelf', to: 'back', untap: true }], { condition: { type: 'gearAttached', hostFilter: { tapped: true } } }),
  ],
  [
    'サバキZ(裁きの紋章が自分のシールドゾーンから手札に加えられた時、そのカードを捨ててもよい。そうしたら、このクリーチャーをコストを支払わずに召喚する)',
    { handTriggers: [{ when: 'ownShieldToHand', filter: { anyOf: [{ typeLabelIncludes: '裁きの紋章' }, { race: '裁きの紋章' }] }, effects: [{ type: 'sabakiZ' }], cutIn: 'サバキZ' }] },
  ],
  ['自分の、表向きのカードを含むシールドがブレイクされる時、かわりにそのシールドに含まれる表向きのカードをすべて裏返す。', statics({ type: 'faceUpFlipInsteadOfBreak' })],
  [
    'タマシードが攻撃する時、そのタマシードが持つ「このタマシードが出た時」で始まる能力を使ってもよい。',
    on('自分の他のクリーチャーが攻撃する時', [{ type: 'useAbilityOf', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'event' }, when: 'onSummon' }], { optional: true }),
  ],
  ['このクリーチャーが攻撃する時、このターン、自分の、クリーチャーではないタマシードはすべて、カードタイプに「クリーチャー」を追加し、「W・ブレイカー」を得、パワーが8000になる。', on('このクリーチャーが攻撃する時', [{ type: 'tamaseedsBecomeCreatures' }])],
  [
    'このクリーチャーがバトルゾーンに出た時、自分の山札の上から3枚をマナゾーンにタップして置き、その後、自分のマナゾーンから3枚を好きな順序で山札の下に置く。',
    () => ({
      abilities: parseAbilityText('このクリーチャーが出た時、自分の山札の上から3枚をマナゾーンにタップして置く。', 'creature').abilities.map((a) => ({
        ...a,
        effects: [...a.effects, { type: 'move' as const, target: { owner: 'self' as const, zone: 'mana' as const, count: 3 }, to: 'deckBottom' as const }],
      })),
    }),
  ],
  [
    'キリフダReVo:このクリーチャーが「キリフダッシュ」能力によってバトルゾーンに出たターンの間、相手がクリーチャーをバトルゾーンに出す時、相手はかわりにそれをマナゾーンに置く。',
    statics({ type: 'enterInstead', who: 'opponent', filter: creature, to: 'mana', condition: { type: 'and', conditions: [{ type: 'selfEnteredThisTurn' }, { type: 'selfMatches', filter: { altPlayName: 'キリフダッシュ' } }] } }),
  ],
  ['ゲーム開始時、このカードと、異なる4種類の零龍星雲を、リンクせずにバトルゾーンに置く。', MERGED],
  ['ゲーム開始時、相手はもう1枚カードを引く。', MERGED],
  ['零龍カードはバトルゾーンを離れない。', statics({ type: 'grantKeyword', keywords: { cannotLeave: true }, appliesTo: { owner: 'self', filter: { typeLabelIncludes: '零龍' } } })],
  ['零龍卍誕:自分の4枚目の零龍星雲をこのカードとリンクした時、5枚全部を裏返して、1体のリンクしたクリーチャーにする。', MERGED],
  ['このクリーチャーが零龍卍誕した時、そのターン、相手のクリーチャーすべてのパワーを0にする。', { abilities: [{ when: 'onZeronBirth', effects: [{ type: 'zeroFoePower' }] }] }],
  [
    '自分のターンの終わりに、手札が1枚もないプレイヤーがいれば、この零龍星雲を自分の《滅亡の起源 零無》にリンクしてもよい。そうしたら、GR召喚する。',
    nebula('onTurnEnd', { who: 'self', condition: { type: 'or', conditions: (['self', 'opponent'] as const).map((who): Condition => ({ type: 'compare', left: { who, zone: 'hand' }, op: '==', right: 0 })) } }, { type: 'grSummon', count: 1 }),
  ],
  [
    'カードを自分の墓地からバトルゾーンに出した時、この零龍星雲を自分の《滅亡の起源 零無》にリンクしてもよい。そうしたら、自分の山札の上から2枚を墓地に置く。',
    nebula('onGraveLeft', { who: 'self', movedTo: 'battle' }, { type: 'deckTopTo', count: 2, to: 'graveyard' }),
  ],
  [
    'カードを自分の墓地に置いた時、自分の墓地にカードが8枚以上あれば、この零龍星雲を自分の《滅亡の起源 零無》にリンクしてもよい。そうしたら、相手のクリーチャーを1体選ぶ。このターン、そのクリーチャーのパワーを-3000する。',
    nebula('onGravePut', { who: 'self', condition: { type: 'compare', left: { who: 'self', zone: 'graveyard' }, op: '>=', right: 8 } }, { type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 1, filter: creature }, amount: -3000 }),
  ],
  [
    'クリーチャーが破壊された時、このターン中、他に2体以上破壊されていたら、この零龍星雲を自分の《滅亡の起源 零無》にリンクしてもよい。そうしたら、闇のカードを1枚、自分の墓地から手札に戻す。',
    nebula('onOtherDestroyed', { who: 'any', condition: { type: 'destroyedThisTurn', min: 3 } }, { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { civilization: 'darkness' } }, to: 'hand' }),
  ],
];

let table: Map<string, Def> | undefined;
export const restE = (key: string): Def | undefined => (table ??= new Map(RAW.map(([k, v]) => [lineDefKey(k), v]))).get(key);
