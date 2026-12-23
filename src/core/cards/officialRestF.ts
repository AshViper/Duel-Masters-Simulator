// 手動が残っていた公式カードの文（残り分F）。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される）
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const creature: CardFilter = { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }] };
const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const spell = (...effects: EffectDef[]): LineDef => ({ abilities: [{ when: 'onCast', effects }] });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const SELF_ONLY: TargetSpec = { owner: 'self', zone: 'battle', count: 'all', filter: { selfOnly: true } };
/** 鬼タイム：自分と相手のシールドの数が合計6つ以下 */
const oni: Condition = { type: 'compare', left: { who: 'any', zone: 'shield' }, op: '<=', right: 6 };
const have = (zone: 'battle' | 'mana' | 'hand', filter: CardFilter, n: number): Condition => ({ type: 'compare', left: { who: 'self', zone, filter }, op: '>=', right: n });
const deckTo = (to: 'shield' | 'mana' | 'graveyard', count = 1): EffectDef => ({ type: 'deckTopTo', count, to });

/** マナドライブ（J）：出た時、マナがN枚以上でジョーカーズがあれば、自分を破壊して◇能力を使ってもよい */
const manaDrive = (n: number, ...effects: EffectDef[]): LineDef =>
  on({
    when: 'onSummon',
    condition: { type: 'and', conditions: [{ type: 'compare', left: { who: 'self', zone: 'mana' }, op: '>=', right: n }, have('mana', { race: 'ジョーカーズ' }, 1)] },
    effects: [{ type: 'optional', effects: [{ type: 'destroy', target: SELF_ONLY }, ...effects] }],
  });

/** 「次のうち1つを選ぶ。自分の〜と〜があれば両方選んでもよい」 */
const max = (civ: 'fire' | 'nature', a: { label: string; effects: EffectDef[] }, b: { label: string; effects: EffectDef[] }): LineDef =>
  spell({
    type: 'chooseOne',
    options: [a, b],
    bothIf: { type: 'and', conditions: [have('battle', { civilization: 'water', ...creature }, 1), have('battle', { civilization: civ, ...creature }, 1)] },
  });

/** onOtherBattleWin はこのクリーチャー自身の勝利でも誘発する */
const SHIELD_OR_MANA: TriggeredAbility = {
  when: 'onOtherBattleWin',
  who: 'self',
  filter: { civilizations: ['light', 'nature'] },
  optional: true,
  effects: [{ type: 'chooseOne', options: [{ label: '山札の上から1枚をシールドに置く', effects: [deckTo('shield')] }, { label: '山札の上から1枚をマナに置く', effects: [deckTo('mana')] }] }],
};

/** 「このクリーチャーが出た時、そのクリーチャーのコスト以下の呪文を手札から唱えてもよい」（最初の召喚） */
const firstSummonSpell = (when: 'onSummon' | 'onOtherSummon'): TriggeredAbility => ({
  when,
  condition: { type: 'and', conditions: [{ type: 'entry', ...(when === 'onSummon' ? { self: true } : {}), summoned: true }, { type: 'not', condition: { type: 'turnTally', what: 'summons', who: 'self', min: 2 } }] },
  effects: [
    { type: 'choose', target: when === 'onSummon' ? SELF_ONLY : { owner: 'self', zone: 'battle', count: 'all', ref: 'event' } },
    { type: 'playFree', as: 'spell', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'spell', refCost: 'le' } } },
  ],
});

const drawOnAttackPlayer = (when: 'onAttack' | 'onOtherAttack'): TriggeredAbility => ({
  when,
  ...(when === 'onOtherAttack' ? { who: 'self' as const } : {}),
  condition: { type: 'attackingPlayer' },
  effects: [{ type: 'optional', effects: [{ type: 'draw', count: 1 }] }],
});

const AURA_FROM_GRAVE: EffectDef = { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 2, upTo: true, filter: { typeLabelIncludes: 'オーラ', maxCost: 8 } }, to: 'battle', attachToHost: true };

const civilTamaseed: CardFilter = { civilization: 'water', anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'tamaseed' }] };

export const REST_F: LineDefs = {
  // ジョギラスタ・ザ・ジョニー
  'マスターJGR：このクリーチャーがシールドを１つ以上ブレイクする前に、GR召喚を２回する。その後、カードを２枚引いてもよい。': on({ when: 'onBeforeShieldBreak', effects: [{ type: 'grSummon', count: 2 }, { type: 'optional', effects: [{ type: 'draw', count: 2 }] }] }),
  '各ターンはじめて自分のシールドが１つ以上ブレイクされる時、かわりに相手のシールドを１つブレイクする。': statics({ type: 'reflectFirstBreak' }),
  'マナドライブ3：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンのカードが3枚以上でジョーカーズがあれば、このクリーチャーを破壊してもよい。そうしたら、自分の山札の上から2枚を見る。その中からジョーカーズを1枚選び、相手に見せてから自分の手札に加えてもよい。残りを好きな順序で山札の一番下に置く。':
    manaDrive(3, { type: 'lookAtTop', count: 2, pickCount: 1, pickFilter: { race: 'ジョーカーズ' }, pickTo: 'hand', restTo: 'deckBottom' }),
  'マナドライブ7：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンのカードが7枚以上でジョーカーズがあれば、このクリーチャーを破壊してもよい。そうしたら、相手はバトルゾーンと手札から自身のカードを1枚ずつ選び、好きな順序で山札の一番下に置く。':
    manaDrive(7, { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, chooser: 'owner' }, to: 'deckBottom' }, { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'deckBottom' }),
  '各ターン、自分の２体目以降のクリーチャーの召喚コストを１少なくする。ただし、コストは０以下にならない。': statics({ type: 'costMod', amount: -1, minCost: 1, afterFirstPerTurn: true, appliesTo: { owner: 'self', filter: creature } }),
  '各ターン、自分の２枚目以降の呪文を唱えるコストを１少なくする。ただし、コストは０以下にならない。': statics({ type: 'costMod', amount: -1, minCost: 1, afterFirstPerTurn: true, appliesTo: { owner: 'self', filter: { cardType: 'spell' } } }),
  // ウルボランス
  'このクリーチャーが出た時、自分の手札を２枚まで捨てる。その後、こうして捨てた手札の枚数より１枚多くカードを引く。': on({
    when: 'onSummon',
    effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 2, upTo: true }, to: 'graveyard' }, { type: 'repeat', per: 'chosen', plus: 1, unit: 1, effects: [{ type: 'draw', count: 1 }] }],
  }),
  '各ターン、自分の最初のクリーチャーが召喚によって出た時、そのクリーチャーのコスト以下の呪文を１枚、自分の手札からコストを支払わずに唱えてもよい。': on(firstSummonSpell('onSummon'), firstSummonSpell('onOtherSummon')),
  // バリバリ・ケドケド
  'バトルゾーンにあるクリーチャーは、シールドゾーンとマナゾーンに置けない。': statics({ type: 'creaturesStayOutOfShieldMana' }),
  'クリーチャーを、シールドゾーンとマナゾーンからバトルゾーンに出せない。': statics({ type: 'cannotEnter', who: 'both', filter: creature, fromZones: ['shield', 'mana'] }),
  // ストラトバッグ
  '各ターンはじめて、カードが自分のマナゾーンを離れた時、自分の山札の上から１枚目をマナゾーンに置いてもよい。': on({ when: 'onOwnManaLeft', effects: [{ type: 'optional', effects: [deckTo('mana')] }] }),
  '相手のカードが離れる時、かわりに持ち主のマナゾーンに置いてもよい。': statics({ type: 'foeLeaveToMana' }),
  // ジライヤ齋
  '鬼タイム：このクリーチャーが攻撃する時、自分と相手のシールドの数が合計6つ以下なら、自分の墓地にあるコスト8以下の進化ではないクリーチャー1体とこのクリーチャーを入れ替えてもよい。': on({
    when: 'onAttack',
    condition: oni,
    effects: [
      { type: 'choose', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { cardType: 'creature', nonEvolution: true, maxCost: 8 } } },
      { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'chosen' }, to: 'battle' }, { type: 'selfAction', action: 'graveyard' }] },
    ],
  }),
  '鬼タイム：自分と相手のシールドの数が合計６つ以下なら、１つのかわりに両方選んでもよい。': { keywords: { oniTimeChooseBoth: true } },
  '鬼タイム：自分と相手のシールドの数が合計６つ以下なら、このターン、クリーチャーがバトルゾーンを離れない効果を無視する。': spell({ type: 'conditional', condition: oni, then: [{ type: 'ignoreStayThisTurn' }] }),
  '鬼タイム：自分と相手のシールドの数が合計６つ以下なら、この能力を２回のかわりに４回行う。': spell({
    type: 'conditional',
    condition: oni,
    then: [
      { type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 1 }, amount: -4000 },
      { type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 1 }, amount: -4000 },
    ],
  }),
  '鬼タイム：この呪文を手札から唱えた後、自分と相手のシールドの数が合計６つ以下なら、この呪文を墓地からコストを支払わずに唱えてもよい。': spell({ type: 'conditional', condition: oni, then: [{ type: 'optional', effects: [{ type: 'recastSelf' }] }] }),
  // ド・ラガンザーク
  '罪・無月の大罪（自分の墓地にあるオーラ１枚につき、このオーラを使うコストを１少なくしてもよい。そうしたら、このターンの終わりに、自分のクリーチャーを１体破壊する。ただし、コストは０以下にならない）': {
    altPlays: [{ name: '罪・無月の大罪', reduce: 1, reducePer: { per: { who: 'self', zone: 'graveyard', filter: { typeLabelIncludes: 'オーラ' } }, unit: 1 }, min: 1, payFirst: [{ type: 'atTurnEnd', effects: [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: 1, filter: creature } }] }] }],
  },
  'これをクリーチャーに付けた時、またはこれを付けたクリーチャーが攻撃する時、コスト８以下のオーラを２枚まで自分の墓地から選び、そのクリーチャーに付ける。': on({ when: 'onAttached', effects: [AURA_FROM_GRAVE] }, { when: 'onAttack', viaEquip: true, effects: [AURA_FROM_GRAVE] }),
  // ZERO×STRIKE
  '次のうちいずれか１つを選ぶ。▶自分の山札の上から、１枚目をシールド化し、次の１枚をマナゾーンに置き、さらにもう１枚を墓地に置く。▶自分のディスタスまたはディスペクターを１体選ぶ。それと同じ名前を持つクリーチャーを好きな数、自分の手札、マナゾーン、または墓地から出す。': spell({
    type: 'chooseOne',
    options: [
      { label: 'シールド・マナ・墓地に1枚ずつ', effects: [deckTo('shield'), deckTo('mana'), deckTo('graveyard')] },
      {
        label: '同じ名前のクリーチャーを出す',
        effects: [
          { type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, filter: { anyOf: [{ race: 'ディスタス' }, { race: 'ディスペクター' }] } } },
          { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'self', zone: 'hand', extraZones: ['mana', 'graveyard'], count: 40, upTo: true, filter: { ...creature, sameNameAsChosen: true } }, to: 'battle' }] },
        ],
      },
    ],
  }),
  '次のうちいずれか１つを選ぶ。バトルゾーンに自分の水のクリーチャーと火のクリーチャーがそれぞれ１体以上あれば、両方選んでもよい。▶自分の山札の上から２枚を見る。そのうちの１枚を山札の一番下に置く。その後、カードを１枚引いてもよい。▶自分の手札の枚数よりコストが小さい相手のクリーチャーを１体破壊する。': max(
    'fire',
    { label: '上2枚の1枚を下へ、引いてもよい', effects: [{ type: 'lookAtTop', count: 2, pickCount: 1, pickTo: 'deckBottom', restTo: 'top' }, { type: 'optional', effects: [{ type: 'draw', count: 1 }] }] },
    { label: '手札の枚数よりコストが小さいクリーチャーを破壊', effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { costBelowCount: { who: 'self', zone: 'hand' } } } }] },
  ),
  '次のうちいずれか１つを選ぶ。バトルゾーンに自分の水のクリーチャーと自然のクリーチャーがそれぞれ１体以上あれば、両方選んでもよい。▶自分の山札の上から１枚目をマナゾーンに置く。その後、カードを１枚、自分のマナゾーンから手札に戻してもよい。▶相手は、自身のマナゾーンにあるカードの枚数より大きいコストを持つクリーチャーをすべて手札に戻す。': max(
    'nature',
    { label: 'マナに置き、1枚戻してもよい', effects: [deckTo('mana'), { type: 'optional', effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1 }, to: 'hand' }] }] },
    { label: 'マナの枚数よりコストが大きいクリーチャーをすべて戻す', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { costAboveOwnerMana: true } }, to: 'hand' }] },
  ),
  // 弩闘！桃天守閣
  '自分のクリーチャーがブロックされた時、そのクリーチャーは相手のシールドを１つブレイクする。': on({ when: 'onOwnBlocked', effects: [{ type: 'breakShields', count: 1, eventBreaker: true }] }),
  '相手の呪文またはクリーチャーの能力によって、自分のクリーチャーはタップされない。': statics({ type: 'tapProtected' }),
  '自分のクリーチャーがタップして出る時、かわりにアンタップして出る。': statics({ type: 'entersUntapped' }),
  // マサオカ・ドラムハイカー
  '自分のクリーチャーが相手を攻撃する時、カードを１枚引いてもよい。': on(drawOnAttackPlayer('onAttack'), drawOnAttackPlayer('onOtherAttack')),
  'シビルカウント５：自分の水のクリーチャーまたは水のタマシードが合計５つ以上あれば、自分の他のクリーチャーとタマシードは選ばれず、攻撃されない。': statics({
    type: 'grantKeyword',
    keywords: { untargetable: true, cannotBeAttacked: true },
    appliesTo: { owner: 'self', excludeSelf: true },
    condition: { type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true, filter: civilTamaseed }, op: '>=', right: 5 },
  }),
  // シャッセロアー
  '自分のクリーチャーを「ビビッドロー」能力を使って召喚した時、このターン、そのクリーチャーに「スピードアタッカー」を与える。': on(
    { when: 'onSummon', condition: { type: 'selfEnteredByAlt', name: 'ビビッドロー' }, effects: [{ type: 'grantKeyword', target: 'self', keywords: { speedAttacker: true } }] },
    { when: 'onOtherSummon', filter: { enteredByAlt: 'ビビッドロー' }, effects: [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'event' }, keywords: { speedAttacker: true } }] },
  ),
  '自分の呪文を「ビビッドロー」能力を使って唱えた時、カードを１枚引く。': on({ when: 'onSpellCast', filter: { enteredByAlt: 'ビビッドロー' }, effects: [{ type: 'draw', count: 1 }] }),
  // アレフティナ
  '自分のシールド１つにつき、このクリーチャーの召喚コストを１多くする。': { selfCost: { amount: -1, per: { who: 'self', zone: 'shield' }, unit: 1, min: 0 } },
  '相手のクリーチャーが自分を攻撃する時、それがそのターンはじめての自分への攻撃で、自分のシールドが１つもなければ、自分の山札の上から１枚目をシールド化する。': on({
    when: 'onOtherAttackPlayer',
    who: 'opponent',
    condition: { type: 'and', conditions: [{ type: 'firstAttackOnMe' }, { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '==', right: 0 }] },
    effects: [deckTo('shield')],
  }),
  '自分のシールドが10以上あれば、自分はゲームに勝つ。': statics({ type: 'winWhen', condition: { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '>=', right: 10 } }),
  // 熱線と照射の決断
  '自分のターンのはじめにアンタップした自分のクリーチャー１体につき、そのターン中、この呪文を唱えるコストを１少なくする。ただし、コストは１以下にはならない。': { selfCost: { amount: 1, per: { who: 'self', zone: 'battle', filter: { untappedAtStart: true } }, unit: 1, min: 2 } },
  '次の中から２回選ぶ。（同じものを選んでもよい）▶相手のクリーチャーを２体選んでタップする。▶カードを１枚引く。その後、光または火のコスト４以下のクリーチャーを１体、自分の手札から出す。▶自分のクリーチャーを１体選ぶ。そのクリーチャーはこのターン、バトル中パワーを+4000され、「スピードアタッカー」を得る。': spell({
    type: 'chooseOne',
    times: 2,
    options: [
      { label: '相手のクリーチャーを2体タップ', effects: [{ type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 2 } }] },
      { label: '1枚引き、コスト4以下を出す', effects: [{ type: 'draw', count: 1 }, { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { civilizations: ['light', 'fire'], maxCost: 4, cardType: 'creature' } }, to: 'battle' }] },
      { label: 'バトル中+4000とスピードアタッカー', effects: [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1 }, keywords: { battlePower: 4000, speedAttacker: true } }] },
    ],
  }),
  // 結晶龍 プロタゴニスト
  '自分のターン中、１枚目のカードを引く時、かわりに自分の手札をシャッフルして山札の下に置き、その後、その手札の枚数より１枚多くカードを引く。': statics({ type: 'firstDrawReshuffle' }),
  '自分の「ビビッドロー」能力のコストを最大２少なくする。ただし、コストは０以下にはならない。': statics({ type: 'altCostMod', name: 'ビビッドロー', amount: 2 }),
  // カツキング
  '自分のターン中、バトルしているこのクリーチャーのパワーを∞にする。': { keywords: { infiniteInOwnBattle: true } },
  'このクリーチャーはパワー6000以上のアンタップしているクリーチャーを攻撃できる。': { keywords: { attackUntappedMinPower: 6000 } },
  '自分のターンのはじめに、このクリーチャーが自分の墓地にあり、バトルゾーンに自分の《熱血武闘 カツキング》がなければ、自分の手札を１枚捨て、自分のアウトレイジを１体破壊してもよい。そうしたら、このクリーチャーを出す。': on({
    when: 'onTurnStart',
    fromGrave: true,
    optional: true,
    condition: { type: 'and', conditions: [have('hand', {}, 1), have('battle', { race: 'アウトレイジ' }, 1), { type: 'not', condition: have('battle', { nameEquals: '熱血武闘 カツキング' }, 1) }] },
    effects: [
      { type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' },
      { type: 'destroy', target: { owner: 'self', zone: 'battle', count: 1, filter: { race: 'アウトレイジ' } } },
      { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } }, to: 'battle' },
    ],
  }),
  // “魔神轟怒”ブランド
  '自分の火のクリーチャーを３体以上出したターン、このクリーチャーに「スピードアタッカー」「パワーアタッカー+6000」「W・ブレイカー」を与える。': statics({
    type: 'grantKeyword',
    keywords: { speedAttacker: true, powerAttacker: 6000, breaker: 2 },
    appliesTo: { owner: 'self', onlySelf: true },
    condition: { type: 'compare', left: { who: 'self', zone: 'battle', thisTurnLog: 'entered', filter: { civilization: 'fire', ...creature } }, op: '>=', right: 3 },
  }),
  '超天フィーバー：各ターン、このクリーチャーがはじめて攻撃する時、このターン中に自分の火のクリーチャーを５体以上出していれば、自分のクリーチャーをすべてアンタップする。': on({
    when: 'onAttack',
    oncePerTurn: true,
    condition: { type: 'compare', left: { who: 'self', zone: 'battle', thisTurnLog: 'entered', filter: { civilization: 'fire', ...creature } }, op: '>=', right: 5 },
    effects: [{ type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all' } }],
  }),
  // 暴衣の蝙蝠
  '自分の光または自然のクリーチャーがバトルに勝った時、次のうちいずれか１つを選んでもよい。▶自分の山札の上から１枚目を裏向きのまま、新しいシールドとしてシールドゾーンに置く。▶自分の山札の上から１枚目をマナゾーンに置く。': on(SHIELD_OR_MANA),
  // モモキングReVo
  '自分の手札にあるチーム切札すべてに「キリフダッシュ [fn02]」を与える。': statics({ type: 'grantAltPlay', filter: { race: 'チーム切札' }, alt: { name: 'キリフダッシュ', cost: 2, timing: 'attackEndBreak' } }),
  'キリフダReVo：このクリーチャーが「キリフダッシュ」能力によってバトルゾーンに出た時、自分の山札の上から２枚をマナゾーンに置き、自分のマナゾーンから３枚まで手札に戻し、その後、自分のマナゾーンのカードをすべてアンタップする。': on({
    when: 'onSummon',
    condition: { type: 'selfEnteredByAlt', name: 'キリフダッシュ' },
    effects: [deckTo('mana', 2), { type: 'move', target: { owner: 'self', zone: 'mana', count: 3, upTo: true }, to: 'hand' }, { type: 'untap', target: { owner: 'self', zone: 'mana', count: 'all' } }],
  }),
  // The邪悪 寄成ギョウ
  '相手のクリーチャーが出て、その能力がトリガーする時、かわりに自分がその能力を使う。': statics({ type: 'stealEnterTriggers' }),
  '相手のターンのはじめに、クリーチャーを１体、相手の墓地から選んでもよい。そうしたら、相手はそれをタップして出す。': on({
    when: 'onTurnStart',
    who: 'opponent',
    effects: [
      { type: 'choose', target: { owner: 'opponent', zone: 'graveyard', count: 1, upTo: true, filter: { cardType: 'creature' } } },
      { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'opponent', zone: 'graveyard', count: 'all', ref: 'chosen' }, to: 'battle', tapped: true }] },
    ],
  }),
  // 聖板龍 ジークシュトルツ
  '相手のシールドゾーンにある表向きのカードの能力を無視する。': statics({ type: 'ignoreFoeFaceUpShields' }),
  '相手は、自身のシールドゾーンにある表向きのカードを手札に加える時、その「S・トリガー」を使えない。': statics({ type: 'foeFaceUpShieldNoTrigger' }),
  // モモキング -旅丸-
  '相手のターン中、相手がマナゾーンのカードをタップせずにクリーチャーを出す時、相手はかわりにそのクリーチャーをマナゾーンに置く。': statics({ type: 'enterInstead', who: 'opponent', filter: creature, to: 'mana', freeOnly: true, duringTurn: 'opponent' }),
  'シンカパワー：このクリーチャーが進化する時、次の相手のターン中、相手は自身のマナゾーンのカードをタップせずにクリーチャーを出せない。': on({
    when: 'onEvolved',
    effects: [{ type: 'turnStatic', untilNextTurn: true, static: { type: 'cannotEnter', who: 'opponent', filter: creature, freeOnly: true, ownTurnOnly: true } }],
  }),
  // 戦武の無限皇 ジャッキー
  '相手の呪文を唱えるコストは無限のマナを必要とする。': statics({ type: 'spellsUnpayable' }),
  'コスト８以下のアウトレイジを１体、自分の手札から出してもよい。その後、相手のクリーチャーを１体選んでもよい。そうしたら、この２体をバトルさせる。': spell(
    { type: 'optional', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { cardType: 'creature', maxCost: 8, race: 'アウトレイジ' } }, to: 'battle' }] },
    { type: 'fight', fighter: 'chosen', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true } },
  ),
};
