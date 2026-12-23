// 手動が残っていた公式カードの文（ex17）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const optional = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const creature: CardFilter = { cardType: 'creature' };
const self = { owner: 'self' as const, onlySelf: true };
const equipped = { owner: 'self' as const, equipped: true };
const own = (count: number, filter?: CardFilter): TargetSpec => ({ owner: 'self', zone: 'battle', count, ...(filter ? { filter } : {}) });
const foe = (count: number, filter?: CardFilter): TargetSpec => ({ owner: 'opponent', zone: 'battle', count, ...(filter ? { filter } : {}) });
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen', anyZone: true };
const untargetable: LineDef = { keywords: { untargetable: true } };
const gears = { who: 'self' as const, zone: 'battle' as const, withPermanents: true, filter: { typeLabelIncludes: 'クロスギア' } };
/** 自分の墓地・マナゾーンにある呪文1枚につき、召喚コストを1少なくする */
const cheaperPerSpell = (zone: 'graveyard' | 'mana'): LineDef => ({ selfCost: { amount: 1, per: { who: 'self', zone, filter: { cardType: 'spell' } }, unit: 1, min: 1 } });
/** マナゾーンのカードと同じ文明を持つウエポンを、超次元ゾーンから装備して出す */
const weapon = (maxCost: number, to: 'self' | 'choose'): EffectDef[] => [
  { type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter: { maxCost, typeLabelIncludes: 'ウエポン', sharesCivOwnerMana: true } }, to: 'battle' },
  { type: 'equipChosenWeapon', to },
];
/** いずれかのプレイヤーの墓地から max 枚まで選び、山札に加えてシャッフルする */
const recycle = (max: number): EffectDef => ({ type: 'graveyardToDeck', who: 'choose', pick: true, max });
const revealSame: EffectDef[] = [{ type: 'revealTopAll', count: 3, filter: creature, sameCost: true, to: 'battle', restTo: 'deckBottom' }];
const topDragonUnder: EffectDef[] = [{ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: { race: 'ドラゴン' }, pickAll: true, pickTo: 'under', restTo: 'top' }];
const victory: CardFilter = { ...creature, anyOf: [{ victoryIcon: true }, { minCost: 10 }] };
const kishuraJudge: EffectDef[] = [
  {
    type: 'gachinko',
    then: [
      {
        type: 'chooseOne',
        options: [
          { label: 'ビクトリーかコスト10以上のクリーチャーを1体、手札から出す', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: victory }, to: 'battle' }] },
          { label: 'ビクトリーかコスト10以上のクリーチャーを1体、山札から手札に加える', effects: [{ type: 'lookAtTop', count: 999, pickCount: 1, pickFilter: victory, pickTo: 'hand', restTo: 'shuffle' }] },
        ],
      },
    ],
  },
];
const brainMill: EffectDef[] = [
  { type: 'deckTopTo', count: 1, to: 'graveyard' },
  { type: 'conditional', condition: { type: 'chosenMatches', filter: { cardType: 'spell' } }, then: [optional({ type: 'playFree', target: chosen, as: 'spell' })] },
];
const neroCast: EffectDef[] = [{ type: 'playFromHandFree', filter: { cardType: 'spell', anyOf: [{ race: 'ナイト' }, { hasKeyword: 'shieldTrigger' }] } }];
const apache: EffectDef[] = [
  { type: 'choose', target: { owner: 'opponent', zone: 'hand', count: 1 }, reveal: true },
  { type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter: { ...creature, race: 'ハンター', typeLabelIncludes: 'サイキック', maxCost: 8, refCivs: true } }, to: 'battle' },
];
const hostTapped: LineDef = on({
  when: 'onTurnEnd',
  who: 'self',
  condition: { type: 'gearAttached', hostFilter: { tapped: true } },
  effects: [{ type: 'flipSelf', to: 'back', untap: true }],
});
const linked: Condition = { type: 'godLinked' };

export const REST_EX17: LineDefs = {
  // 選ばれない
  '相手のクリーチャーの能力によって、相手がクリーチャーを選ぶ時、このクリーチャーは選べない。': { keywords: { untargetableByCreatureAbility: true } },
  '相手のターン中、相手が自分のクリーチャーを選ぶ時、このクリーチャーは選べない。': statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: self, duringTurn: 'opponent' }),
  '自分のクリーチャーを相手が選ぶ時、このクリーチャーは選べない。': untargetable,
  '自分のクリーチャーを相手が選ぶ時、このクリーチャーを選ぶことはできない。': untargetable,
  'このクリーチャーは、タップしていないクリーチャーを攻撃できる。': { keywords: { attackUntapped: true } },
  // 最凶の覚醒者デビル・ディアボロス Z
  'このクリーチャーが攻撃する時、相手の光、水、闇、火、自然のクリーチャーを１体ずつ破壊する。': on({
    when: 'onAttack',
    effects: (['light', 'water', 'darkness', 'fire', 'nature'] as const).map((civilization) => ({ type: 'destroy', target: foe(1, { civilization }) })),
  }),
  // 神聖斬鬼 アシッド・テクノ
  'シンパシー：無色クリーチャー': { selfCost: { amount: 1, per: { who: 'self', zone: 'battle', filter: { ...creature, civilization: 'zero' } }, unit: 1, min: 1 } },
  '自分のターンの終わりに、自分のクリーチャーを２体まで破壊してもよい。そうしたら、自分の山札を見る。こうして破壊したクリーチャー１体につき、コスト７以下の無色クリーチャーを１体、自分の手札または山札から出してもよい。その後、山札をシャッフルする。': on({
    when: 'onTurnEnd',
    who: 'self',
    effects: [
      { type: 'destroy', target: { ...own(2), upTo: true } },
      {
        type: 'ifChosen',
        then: [
          { type: 'move', target: { owner: 'self', zone: 'hand', extraZones: ['deck'], count: 2, countOfChosen: true, upTo: true, filter: { ...creature, civilization: 'zero', maxCost: 7 } }, to: 'battle' },
          { type: 'shuffleDeck' },
        ],
      },
    ],
  }),
  // 煌メク聖戦 絶十
  'このクリーチャーが出た時、自分の山札の上から１枚目を、自分のシールド１つの上に表向きにして置く。': enter({ type: 'deckTopTo', count: 1, to: 'shieldTop' }),
  '自分のシールドゾーンにカードが置かれた時、このターン、次に使う光のカードのコストを最大３少なくする。ただし、コストは０以下にはならない。': on({ when: 'onShieldAdded', who: 'self', effects: [{ type: 'nextUseDiscount', amount: 3, min: 1, civ: 'light' }] }),
  // ガチャンコ　ガチロボ
  'このクリーチャーが出た時または攻撃する時、自分の山札の上から３枚を表向きにする。それがすべてコストが同じクリーチャーなら、出す。それ以外なら、好きな順序で山札の下に置く。': on({ when: 'onSummon', effects: revealSame }, { when: 'onAttack', effects: revealSame }),
  // 極幻空 ザハ・エルハ
  'オーラを自分のクリーチャーに付けた時、カードを１枚引いてもよい。': on({ when: 'onOwnAuraAttached', optional: true, effects: [{ type: 'draw', count: 1 }] }),
  // 邪眼の祈祷師ザビ・ミラⅣ世
  'このクリーチャーが出た時、自分の他のクリーチャーを好きな数破壊してもよい。こうして破壊したクリーチャー１体につき、次のうちいずれか１つを選ぶ。▶カードを１枚引く。その後、相手は自身の手札を１枚選び、捨てる。▶コスト４以下のクリーチャーを１体、自分の墓地から出す。': enter(
    { type: 'destroy', target: { ...own(99, { excludeSelf: true }), upTo: true } },
    {
      type: 'repeat',
      per: 'chosen',
      unit: 1,
      effects: [
        {
          type: 'chooseOne',
          options: [
            { label: 'カードを1枚引き、相手は手札を1枚選んで捨てる', effects: [{ type: 'draw', count: 1 }, { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'graveyard' }] },
            { label: 'コスト4以下のクリーチャーを1体、墓地から出す', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { ...creature, maxCost: 4 } }, to: 'battle' }] },
          ],
        },
      ],
    },
  ),
  // 無双の超越者ファイナル・ストームXX NEX
  'このクリーチャーが出た時または自分のターンのはじめに、自分の山札の上から１枚目を表向きにする。それがドラゴンなら、このクリーチャーの下に重ねる。': on({ when: 'onSummon', effects: topDragonUnder }, { when: 'onTurnStart', who: 'self', effects: topDragonUnder }),
  'メテオバーン：このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを好きな数、墓地に置く。それらのコストの合計が20以上なら、このターンの後に自分のターンを追加する。': on({
    when: 'onAttack',
    effects: [{ type: 'discardUnder', count: 1, upTo: true }, { type: 'conditional', condition: { type: 'chosenTotalCost', min: 20 }, then: [{ type: 'extraTurn' }] }],
  }),
  // 禁断 ～解放せしX～
  'この鼓動を出した時、封印を６つ付け、その後、カードを１枚引く。': enter({ type: 'sealSelf', count: 6 }, { type: 'draw', count: 1 }),
  'この鼓動はバトルゾーンを離れない。': { replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'stay' }] },
  '禁断解放：この鼓動の封印がすべてなくなった時、自分の山札を見る。クリーチャーを１体、自分の山札、マナゾーン、または墓地から出してもよい。その後、山札をシャッフルする。': on({
    when: 'onSealsCleared',
    effects: [{ type: 'move', target: { owner: 'self', zone: 'deck', extraZones: ['mana', 'graveyard'], count: 1, upTo: true, filter: creature }, to: 'battle' }, { type: 'shuffleDeck' }],
  }),
  // ホメホメ老句
  'カードを３枚引く。その後、自分の手札を２枚、相手に見ないで選ばせ、捨てる。': cast({ type: 'draw', count: 3 }, { type: 'discardRandom', count: 2, self: true }),
  // 勝利龍装 クラッシュ“覇道”
  'このクリーチャーが破壊された時、タップしていたら、このターンの後に自分のターンを追加する。': on({ when: 'onDestroyed', condition: { type: 'leftTapped' }, effects: [{ type: 'extraTurn' }] }),
  // 希望の絆 鬼修羅
  'このクリーチャーが出た時または離れた時、相手とガチンコ・ジャッジする。自分が勝ったら、次のうちいずれか１つを選ぶ。▶{Victory Icon}を持つクリーチャーを１体、またはコスト10以上のクリーチャーを１体、自分の手札から出す。▶自分の山札を見る。その中から{Victory Icon}を持つクリーチャー１体、またはコスト10以上のクリーチャーを１体相手に見せ、手札に加える。その後、山札をシャッフルする。': on(
    { when: 'onSummon', effects: kishuraJudge },
    { when: 'onLeave', effects: kishuraJudge },
  ),
  // 竜魔神王バルカディア・NEX
  'このクリーチャーが攻撃する時、相手のクリーチャーを１体破壊し、自分の山札を見る。その中からドラゴンまたはコマンドを１体選び、出してもよい。その後、山札をシャッフルする。': on({
    when: 'onAttack',
    effects: [{ type: 'destroy', target: foe(1) }, { type: 'lookAtTop', count: 999, pickCount: 1, pickFilter: { ...creature, races: ['ドラゴン', 'コマンド'] }, pickTo: 'battle', restTo: 'shuffle' }],
  }),
  // 無双竜機ボルバルザーク（負けるのは、追加したターンの終わり）
  'このクリーチャーが出た時、他のパワー6000のクリーチャーをすべて破壊する。その後、このターンの後に自分のターンを追加する。そのターンの終わりに、自分はゲームに負ける。': enter(
    { type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { excludeSelf: true, minPower: 6000, maxPower: 6000 } } },
    { type: 'extraTurn' },
    { type: 'atNextTurnStart', effects: [{ type: 'conditional', condition: { type: 'extraTurnNow' }, then: [{ type: 'atTurnEnd', effects: [{ type: 'loseGame' }] }] }] },
  ),
  'このクリーチャーがシールドをブレイクする時、相手はそれを手札に加えるかわりに墓地に置く。': { keywords: { shieldBurn: true } },
  // Duplicates of G.O.D.
  'このクリーチャーが出た時、このターン、相手は呪文を唱えることができず、コストが９より小さいクリーチャーを召喚できない。': enter(
    { type: 'turnStatic', static: { type: 'cannotCast', who: 'opponent' } },
    { type: 'turnStatic', static: { type: 'cannotSummon', who: 'opponent', filter: { maxCost: 8 } } },
  ),
  // 魂穿ツ煌世ノ正裁Z
  '相手のコスト８以下の、進化ではないクリーチャーを１体選び、持ち主のシールド１つの上に表向きにして置く。': cast({ type: 'move', target: foe(1, { maxCost: 8, nonEvolution: true }), to: 'shieldTop' }),
  // 遣宮使 ネオンクス
  'このクリーチャーが出た時、または名前に《ブレイン》とある呪文を唱えた時、自分の山札の上から１枚目を墓地に置く。それが呪文なら、コストを支払わずに唱えてもよい。': on(
    { when: 'onSummon', effects: brainMill },
    { when: 'onSpellCast', who: 'self', filter: { nameIncludes: 'ブレイン' }, effects: brainMill },
  ),
  // コスト軽減
  'このクリーチャーの召喚コストを、自分の墓地にある呪文１枚につき１少なくしてもよい。ただし、コストは０以下にはならない。': cheaperPerSpell('graveyard'),
  'このクリーチャーの召喚コストを、自分のマナゾーンにある呪文１枚につき１少なくしてもよい。ただし、コストは０以下にはならない。': cheaperPerSpell('mana'),
  'NEO進化クリーチャーとして召喚する場合、このクリーチャーの召喚コストを１少なくする。': { neoCostReduce: 1 },
  'バトルゾーンに自分のクリーチャーがなければ、この呪文を唱えるコストを１少なくする。': { condCost: { amount: 1, condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: creature }, op: '==', right: 0 } } },
  '自分の「ナイト・マジック」を持つ呪文を唱えるコストを１少なくしてもよい。ただし、コストは０以下にはならない。': statics({ type: 'costMod', amount: -1, minCost: 1, appliesTo: { owner: 'self', filter: { cardType: 'spell', textIncludes: 'ナイト・マジック' } } }),
  '自分のマナゾーンにカードが４枚以上あり、そのうち少なくとも１枚が魔導具なら、コストを支払うかわりに魔導具を２枚自分の手札から捨てて、この呪文を唱えてもよい。': {
    altPlays: [
      {
        name: '魔導具を2枚捨てて',
        cost: 0,
        condition: {
          type: 'and',
          conditions: [
            { type: 'compare', left: { who: 'self', zone: 'mana' }, op: '>=', right: 4 },
            { type: 'compare', left: { who: 'self', zone: 'mana', filter: { race: '魔導具' } }, op: '>=', right: 1 },
            { type: 'compare', left: { who: 'self', zone: 'hand', filter: { race: '魔導具', excludeSelf: true } }, op: '>=', right: 2 },
          ],
        },
        payFirst: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 2, filter: { race: '魔導具', excludeSelf: true } }, to: 'graveyard' }],
      },
    ],
  },
  'G・ゼロ：バトルゾーンに自分のクリーチャーがあれば、このクロスギアをコストを支払わずにジェネレートしてもよい。': { gZero: { type: 'compare', left: { who: 'self', zone: 'battle', filter: creature }, op: '>=', right: 1 } },
  // ドラグハート
  'このクリーチャーが出た時、自分のマナゾーンにあるカードと同じ文明を持つコスト３以下のドラグハート・ウエポンを１枚、自分の超次元ゾーンから出す。': enter(...weapon(3, 'self')),
  'このクリーチャーが出た時、自分のマナゾーンにあるカードと同じ文明を１つでも持つ、コスト３以下のドラグハート・ウエポンを１枚、自分の超次元ゾーンから出してもよい。': on({ when: 'onSummon', optional: true, effects: weapon(3, 'self') }),
  '自分のクリーチャーを１体選ぶ。その後、自分のマナゾーンにあるカードと同じ文明を持つ、コスト４以下のドラグハート・ウエポンを１枚、自分の超次元ゾーンから、その選んだクリーチャーに装備して出す。': cast({
    type: 'conditional',
    condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: creature }, op: '>=', right: 1 },
    then: weapon(4, 'choose'),
  }),
  '龍解：相手の呪文の効果またはクリーチャーの能力によって、これを装備したクリーチャーが離れる時、かわりにこのドラグハートをクリーチャー側に裏返し、アンタップする。': {
    replacements: [{ event: 'leaveBattle', subject: 'equipped', instead: 'awakenSelf', untap: true, byOpponentEffect: true }],
  },
  '龍解：自分のターンの終わりに、これを装備したクリーチャーがタップされていれば、このドラグハートをクリーチャー側に裏返し、アンタップする。': hostTapped,
  '龍解：自分のターンの終わりに、これを装備したクリーチャーがタップしていれば、このドラグハートをクリーチャー側に裏返し、アンタップする。': hostTapped,
  'バトルゾーンにある自分の他のクリーチャーはすべて、種族にガイアール・コマンド・ドラゴンを追加する。': statics({ type: 'addRace', race: 'ガイアール・コマンド・ドラゴン' }),
  'これを装備したクリーチャーに、「パワーアタッカー+2000」を与え、種族にガイアール・コマンド・ドラゴンを追加する。': statics(
    { type: 'grantKeyword', keywords: { powerAttacker: 2000 }, appliesTo: equipped },
    { type: 'addRace', race: 'ガイアール・コマンド・ドラゴン', equipped: true },
  ),
  'これを装備したクリーチャーはタップしていないクリーチャーを攻撃できる。': statics({ type: 'grantKeyword', keywords: { attackUntapped: true }, appliesTo: equipped }),
  // ゴッド・ノヴァ OMG
  'このクリーチャーがリンクしている時、相手のクリーチャーはこのクリーチャーを可能なら毎ターン攻撃する。': statics({ type: 'grantKeyword', keywords: { attackLure: true }, appliesTo: self, condition: linked }),
  'OMGデッキ進化：自分の山札をシャッフルし、その後、その１枚目を裏向きのまま、その上にこのクリーチャーを重ねつつ出す。': { evolveSpec: { zones: [], count: 1, deckTop: { count: 1, shuffle: true } } },
  'このクリーチャーが出た時、相手のマナゾーンからカードを１枚と、バトルゾーンにある相手の、クリーチャーではないカードを１枚選び、持ち主の墓地に置いてもよい。': on({
    when: 'onSummon',
    optional: true,
    effects: [
      { type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1 }, to: 'graveyard' },
      { type: 'move', target: { ...foe(1, { not: creature }), element: true }, to: 'graveyard' },
    ],
  }),
  'このクリーチャーが攻撃する時、それがリンクしていたら、相手のクリーチャーを１体破壊する。': on({ when: 'onAttack', condition: linked, effects: [{ type: 'destroy', target: foe(1) }] }),
  'このクリーチャーが出た時、自分の山札の上から３枚を表向きにしてもよい。そうしたら、その中から呪文を１枚手札に加え、残りを墓地に置く。': on({
    when: 'onSummon',
    optional: true,
    effects: [{ type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: { cardType: 'spell' }, pickTo: 'hand', mustPick: true, restTo: 'graveyard' }],
  }),
  '自分の山札の上から５枚を見る。その中からコスト９以下のゴッドを１体出してもよい。残りを好きな順序で山札の下に置く。その後、そのゴッドにリンクできるゴッドを１体、自分の手札からコストを支払わずに召喚してもよい。': cast(
    { type: 'lookAtTop', count: 5, pickCount: 1, pickFilter: { ...creature, race: 'ゴッド', maxCost: 9 }, pickTo: 'battle', restTo: 'deckBottom' },
    { type: 'ifChosen', nowIn: 'battle', then: [{ type: 'linkGods', zone: 'hand', max: 1, toChosen: true }] },
  ),
  // ナイト
  '自分のナイトが破壊された時、自分の手札からナイト呪文または「S・トリガー」付き呪文を１枚、コストを支払わずに唱えてもよい。': on(
    { when: 'onDestroyed', condition: { type: 'selfMatches', filter: { race: 'ナイト' } }, effects: neroCast },
    { when: 'onOtherDestroyed', who: 'self', filter: { race: 'ナイト' }, effects: neroCast },
  ),
  '《魔弾グローリー・ゲート》が自分の墓地にあれば、《魔光大帝ネロ・グリフィス》を１体、自分の手札から出してもよい。': cast({
    type: 'conditional',
    condition: { type: 'compare', left: { who: 'self', zone: 'graveyard', filter: { nameIncludes: '魔弾グローリー・ゲート' } }, op: '>=', right: 1 },
    then: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { nameEquals: '魔光大帝ネロ・グリフィス' } }, to: 'battle' }],
  }),
  'k カードを２枚まで引く。': cast({ type: 'draw', count: 2, upTo: true }),
  'このクリーチャーが出た時、クリーチャーを１体、自分の墓地から手札に戻す。そのクリーチャーが進化クリーチャーで、このクリーチャーと同じ種族を１つでも持っていれば、コストを支払わずに出してもよい。': enter(
    { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: creature }, to: 'hand' },
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, ref: 'chosen', refPick: true, filter: { evolution: true, raceOfSource: true } }, to: 'battle' },
  ),
  // 天使と悪魔の墳墓
  'すべてのマナゾーンを見て、同じ名前のカードが２枚以上あれば、それらをすべて持ち主の墓地に置く。': cast({ type: 'destroyDuplicates', zone: 'mana' }),
  // マーシャル・クイーン
  'このクリーチャーが出た時、自分の手札を３枚までシールド化し、その後、同じ数の自分のシールドを手札に加える。その「S・トリガー」を使ってもよい。': enter(
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 3, upTo: true }, to: 'shield' },
    { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 3, countOfChosen: true, countExact: true }, to: 'hand', shieldTrigger: true }] },
  ),
  'このDGフィールドを出した時、カードを１枚引く。': enter({ type: 'draw', count: 1 }),
  // クリスティ・ゲート
  '自分のシールドを１つ見る。その中から光の、進化ではないデーモン・コマンドを１体、出してもよい。': cast(
    { type: 'choose', target: { owner: 'self', zone: 'shield', count: 1 }, reveal: true },
    { type: 'move', target: { owner: 'self', zone: 'shield', count: 1, upTo: true, ref: 'chosen', refPick: true, filter: { ...creature, civilization: 'light', nonEvolution: true, race: 'デーモン・コマンド' } }, to: 'battle' },
  ),
  // ミロクの弟子 ニョライ
  'バトルゾーンに自分のクロスギアが３枚以上あれば、このクリーチャーのパワーを+5000する。': statics({ type: 'powerMod', amount: 5000, appliesTo: self, condition: { type: 'compare', left: gears, op: '>=', right: 3 } }),
  '自分のクロスギアが出た時、カードを１枚引く。': on({ when: 'onOtherSummon', who: 'self', elements: true, filter: { typeLabelIncludes: 'クロスギア' }, effects: [{ type: 'draw', count: 1 }] }),
  '自分のクロスギアを、コストを支払わずに自分のクリーチャーにクロスしてもよい。': statics({ type: 'freeCross', allOwn: true }),
  // イセカイ・プログラム
  'クリーチャーを１体選び、破壊する。その後、その持ち主は、選ばれたクリーチャーよりコストが小さいクリーチャーが出るまで、自身の山札の上からカードを表向きにする。その持ち主は、そのクリーチャーを出し、山札をシャッフルする。': cast(
    { type: 'destroy', target: { owner: 'any', zone: 'battle', count: 1 } },
    { type: 'revealUntil', who: 'chosenOwner', filter: { ...creature, ltCostOfChosen: true }, count: 1, to: 'battle', restTo: 'shuffle' },
  ),
  // 全員集合！アクア・三兄弟
  '相手のターン中に、相手がコストを支払わずにクリーチャーを出した時、自分はそのクリーチャーを持ち主の手札に戻してもよい。': on({
    when: 'onOtherSummon',
    who: 'opponent',
    duringTurn: 'opponent',
    condition: { type: 'subjectEnteredFree' },
    optional: true,
    effects: [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'event' }, to: 'hand' }],
  }),
  // ビートジョッキー
  'このクリーチャーが出た時、自分の山札の上から３枚を見る。その中からビートジョッキーを１体出してもよい。残りを好きな順序で山札の下に置く。このターンの終わりに、そのビートジョッキーを破壊する。': enter({
    type: 'lookAtTop',
    count: 3,
    pickCount: 1,
    pickFilter: { ...creature, race: 'ビートジョッキー' },
    pickTo: 'battle',
    pickEndOfTurn: 'destroy',
    restTo: 'deckBottom',
  }),
  '自分のクリーチャーの攻撃の終わりに、その攻撃中にそのクリーチャーがシールドを１つ以上ブレイクしていれば、GR召喚する。': on({ when: 'onAllyAttackBrokeEnd', effects: [{ type: 'grSummon', count: 1 }] }),
  'ビートジョッキーを１体、自分の手札から出してもよい。そうしたら、相手のクリーチャーを１体選ぶ。その２体をバトルさせる。そのターンの終わりに、そのビートジョッキーを破壊する。': cast(
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { ...creature, race: 'ビートジョッキー' } }, to: 'battle', endOfTurn: 'destroy' },
    { type: 'ifChosen', nowIn: 'battle', then: [{ type: 'fight', target: foe(1), fighter: 'chosen' }] },
  ),
  // ベイビー「刃鬼」
  '相手がクリーチャーを出す時、このターン、相手が自身の他のクリーチャーを２体以上出していたら、そのクリーチャーを出すかわりに墓地に置く。': statics({ type: 'enterInstead', who: 'opponent', to: 'graveyard', condition: { type: 'enteredThisTurn', who: 'opponent', min: 2 } }),
  // 時空の英雄アンタッチャブル
  '覚醒 ：各ターンの終わりに、自分の他のサイキック・クリーチャーがそのターン覚醒していたら、このクリーチャーをコストの大きいほうに裏返す。': on({ when: 'onTurnEnd', who: 'any', condition: { type: 'otherAwokeThisTurn' }, effects: [{ type: 'flipSelf', to: 'back' }] }),
  // 堕呪 ウキドゥ
  'いずれかのプレイヤーのシールドを１つ見る。それを持ち主の墓地に置いてもよい。そうしたら、そのプレイヤーは自身の山札の上から１枚目をシールド化する。': cast(
    { type: 'choose', target: { owner: 'any', zone: 'shield', count: 1 }, reveal: true },
    { type: 'ifChosen', then: [optional({ type: 'move', target: chosen, to: 'graveyard' }, { type: 'deckTopTo', count: 1, to: 'shield', who: 'chosenOwner' })] },
  ),
  // 超次元ジェニー・ホール
  '相手は自身の手札を１枚選んで捨てる。そうしなければ、自分はカードを２枚引く。': cast(
    { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'graveyard' },
    { type: 'ifChosen', then: [], else: [{ type: 'draw', count: 2 }] },
  ),
  // イビルアイ・アドバンテージ
  '自分のシールドの数を５から引く。その枚数、相手の手札を見ないで選び、捨てさせる。': cast({ type: 'repeat', per: { who: 'self', zone: 'shield', shortOf: 5 }, unit: 1, effects: [{ type: 'discardRandom', count: 1 }] }),
  // 蒼狼設計図
  '自分の山札の上から４枚を見る。その中からクリーチャーを１体とクリーチャーではないカードを１枚相手に見せ、手札に加えてもよい。残りを好きな順序で山札の下に置く。': cast({
    type: 'lookAtTop',
    count: 4,
    pickCount: 1,
    pickFilter: creature,
    pickTo: 'hand',
    more: [{ pickCount: 1, pickFilter: { not: creature }, pickTo: 'hand' }],
    restTo: 'deckBottom',
  }),
  // 勝利のアパッチ・ウララー
  'このクリーチャーが出た時、またはこのクリーチャーが破壊された時、相手の手札を１枚見ないで選び、相手はそれを見せる。そのカードと同じ文明を１つでも持つ、コスト８以下のハンター・サイキック・クリーチャーを１体、自分の超次元ゾーンから出す。': on(
    { when: 'onSummon', effects: apache },
    { when: 'onDestroyed', effects: apache },
  ),
  // 夢幻なる零龍
  'このクリーチャーはシールドを１つもブレイクしない。': { keywords: { maxBreakPerAttack: 0 } },
  // 墓地をけずる
  'いずれかのプレイヤーの墓地からカードを２枚まで選ぶ。そのプレイヤーはそのカードを自身の山札に加えてシャッフルする。': cast(recycle(2)),
  'このクリーチャーが出た時、いずれかのプレイヤーの墓地からカードを３枚まで選ぶ。そのプレイヤーはそのカードを自身の山札に加えてシャッフルする。': enter(recycle(3)),
  // シナプス・キューブ
  '自分の山札の上から４枚を見て、好きな順序で元に戻す。': cast({ type: 'lookAtTop', count: 4, pickCount: 4, pickTo: 'deckTop', restTo: 'top', ordered: true }),
  // ツインパクトの呪文側
  '自分のハンター・クリーチャー１体と、相手のクリーチャーを１体選び、その２体をバトルさせる。': cast({ type: 'fightPair', eachSide: true, ownFilter: { race: 'ハンター' }, target: { owner: 'any', zone: 'battle', count: 2 } }),
  'このターン、自分のクリーチャー１体のパワーは+6000され、シールドをさらに１つブレイクする。': cast(
    { type: 'powerMod', target: own(1), amount: 6000 },
    { type: 'grantKeyword', target: { ...chosen, anyZone: undefined }, keywords: { extraBreak: 1 } },
  ),
  // 蒼き守護神 ドギラゴン閃
  'ファイナル革命：このクリーチャーが「革命チェンジ」によって出た時、そのターン中に他の「ファイナル革命」をまだ使っていなければ、自分の山札の上から４枚を表向きにする。その中から進化ではない多色クリーチャーを、コストの合計が６以下になるように好きな数選び、出す。残りを好きな順序で山札の下に置く。': on({
    when: 'onSummon',
    condition: { type: 'and', conditions: [{ type: 'enteredByRevolution' }, { type: 'not', condition: { type: 'usedThisTurn', key: 'ファイナル革命' } }] },
    effects: [
      { type: 'markUsed', key: 'ファイナル革命' },
      { type: 'lookAtTop', count: 4, pickCount: 4, pickFilter: { ...creature, nonEvolution: true, multicolor: true }, pickTo: 'battle', pickMaxTotalCost: 6, restTo: 'deckBottom' },
    ],
  }),
  // 勝利のヴォルグ・サンダー
  '相手がコストを支払わずに呪文を唱えた時、またはコストを支払わずにクリーチャーを出した時、相手の手札を１枚見ないで選び、捨てさせる。': on(
    { when: 'onSpellCast', who: 'opponent', freeEntryOnly: true, effects: [{ type: 'discardRandom', count: 1 }] },
    { when: 'onOtherSummon', who: 'opponent', condition: { type: 'subjectEnteredFree' }, effects: [{ type: 'discardRandom', count: 1 }] },
  ),
  // 「必勝」の頂 カイザー「刃鬼」
  'このクリーチャーが召喚によって出た時、相手のシールドを数え、その回数相手とガチンコ・ジャッジする。その後、こうして自分がガチンコ・ジャッジに勝った数、ハンターを１体、自分の墓地、マナゾーン、または手札から出す。': on({
    when: 'onSummon',
    condition: { type: 'entry', self: true, summoned: true },
    effects: [{ type: 'gachinkoRepeat', per: 'huntersOut', foeShieldTimes: true }],
  }),
};
