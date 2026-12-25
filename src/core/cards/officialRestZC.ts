import { statics, on, cast, enter, may, when, creature, foe, mine, mv, that, SELF, others, EVENT } from './officialRestX';
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, EffectDef } from './types';

/** 古い商品に残った手動の文（その3） */
const joker: CardFilter = { ...creature, race: 'ジョーカーズ' };
const mana3 = (filter: CardFilter, upTo?: boolean): LineDef => ({ evolveSpec: { zones: ['mana'], filter, count: 3, ...(upTo ? { upTo } : {}) } });
const nebulaEffects: EffectDef[] = [{ type: 'deckTopTo', count: 2, to: 'graveyard' }];

const triggerUntap = (race: string): LineDef =>
  on({ when: 'onAttack', viaEquip: true, oncePerTurn: true, condition: { type: 'attackingCreature', anyAttacker: true, filter: { race } }, effects: [{ type: 'untap', target: EVENT }] });

const jolagonLike = (effects: EffectDef[]) => on({ when: 'onOtherAttack', who: 'self', condition: { type: 'attackingPlayer' }, onceKey: 'utsugi', oncePerTurn: true, effects }, { when: 'onAttack', condition: { type: 'attackingPlayer' }, onceKey: 'utsugi', oncePerTurn: true, effects });

export const REST_ZC: LineDefs = {
  'このクリーチャーが出た時、火のドラグハートを、コストの合計が自分のマナゾーンにあるドラゴンの数以下になるように好きな数選び、自分の超次元ゾーンから選んで出す。（それがウエポンであれば、このクリーチャーに装備して出す）': enter({
    type: 'move',
    target: { owner: 'self', zone: 'hyperspatial', count: 99, upTo: true, maxTotalCostCount: { who: 'self', zone: 'mana', filter: { race: 'ドラゴン' } }, filter: { typeLabelIncludes: 'ドラグハート', civilization: 'fire' } },
    to: 'battle',
  }),
  'マナ進化GV：ドラゴン３体を自分のマナゾーンから選び、このクリーチャーをその上に重ねつつ出す。': mana3({ ...creature, race: 'ドラゴン' }),
  'マナ進化GV-自然のクリーチャーを３体まで自分のマナゾーンから選び、このクリーチャーをその上に重ねつつバトルゾーンに出す。': mana3({ ...creature, civilization: 'nature' }, true),
  'このクリーチャーは、このクリーチャーの下に重ねたカードの合計のパワーを持つ。': statics({ type: 'powerMod', amount: 0, addUnderPower: true, appliesTo: SELF }),
  '各ターン、はじめて自分のシールドがシールドゾーンを離れた時、各相手は、それぞれ自身のシールドを１つ選ぶ。これにより選ばれたシールドをすべてブレイクしてもよい。': on({
    when: 'onShieldLeft',
    who: 'self',
    oncePerTurn: true,
    effects: [
      { type: 'choose', target: { owner: 'opponent', zone: 'shield', count: 1, chooser: 'opponent' } },
      may({ type: 'breakShields', count: 1, onlyChosen: true }),
    ],
  }),
  'このクリーチャーがタップした時、自分の山札の上から２枚を墓地に置く。その２枚のコストの合計よりコストが少なくなるように、相手のクリーチャーを２体まで選び、破壊する。': on({
    when: 'onTap',
    effects: [{ type: 'deckTopTo', count: 2, to: 'graveyard' }, { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 2, upTo: true, maxTotalCostOfChosen: true, chosenCostPlus: -1, filter: creature } }],
  }),
  'ジョラゴン・ビッグ１：ジョーカーズを自分の手札から捨てた時、そのカードの「このクリーチャーが出た時」で始まる能力を１つ使ってもよい。': on({
    when: 'onDiscard',
    who: 'self',
    filter: { race: 'ジョーカーズ' },
    optional: true,
    effects: [{ type: 'useAbilityOf', asSelf: true, target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'event', anyZone: true }, when: 'onSummon' }],
  }),
  '各ターン、クリーチャーがはじめて自分以外のプレイヤーを攻撃する時、そのクリーチャーの持ち主は、自身の山札の上から１枚目を見て、手札に加えるかマナゾーンに置いてもよい。': jolagonLike([
    { type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'hand', pickToAlt: 'mana', restTo: 'top' },
  ]),
  'このクリーチャーがブロックする時、バトルの後、ブロックされたクリーチャーを持ち主の手札に戻す。': on({
    when: 'onBlock',
    effects: [{ type: 'choose', target: foe('all', { ...creature, isAttacker: true }) }, { type: 'afterAttack', effects: [mv(that('battle'), 'hand')] }],
  }),
  'これをクロスしたクリーチャーが、各ターンはじめてゴッドを攻撃する時、これをクロスしたクリーチャーをアンタップする。': triggerUntap('ゴッド'),
  'このクリーチャーが攻撃できる時、自分の他のクリーチャーを１体破壊してもよい。そうした場合、このターン、このクリーチャーはアンタップされている進化ではないクリーチャーを攻撃できる。': on({
    when: 'onTapAbility',
    noTap: true,
    effects: [{ type: 'destroy', target: mine('battle', 1, others, { upTo: true }) }, { type: 'ifChosen', then: [{ type: 'grantKeyword', target: 'self', keywords: { attackUntappedFilter: { nonEvolution: true } } }] }],
  }),
  '相手が自身の前のターンでシールドを加えていた場合、相手のシールドを３枚選び、それ以外をすべて持ち主の墓地に置く。': cast(
    when({ type: 'shieldAddedThisTurn', who: 'opponent', lastTurn: true }, [
      { type: 'choose', target: { owner: 'opponent', zone: 'shield', count: 3 } },
      mv({ owner: 'opponent', zone: 'shield', count: 'all', exceptChosen: true }, 'graveyard'),
    ]),
  ),
  'このクリーチャーをバトルゾーンに出した時、自分のシールドをすべて墓地に置く。このようにして墓地に置いたシールド１枚につき、相手は自身のクリーチャーを１体選んで破壊し、それができない場合、このクリーチャーは相手のシールドを１枚ブレイクする。': enter(
    { type: 'choose', target: { owner: 'self', zone: 'shield', count: 'all' } },
    mv(that('shield'), 'graveyard'),
    {
      type: 'repeat',
      per: 'chosen',
      unit: 1,
      effects: [
        when({ type: 'compare', left: { who: 'opponent', zone: 'battle', filter: creature }, op: '>=', right: 1 }, [{ type: 'destroy', target: { ...foe(1, creature), chooser: 'opponent' }, keepChosen: true }], [{ type: 'breakShields', count: 1 }]),
      ],
    },
  ),
  '自分のクリーチャーが攻撃する時、カード名をひとつ選んで言う。その後、自分のシールドを１枚見る。そのシールドの中に選んだカードがあれば、相手に見せ、そのシールドを手札に加えてもよい。そうした場合、自分の山札の上から２枚を裏向きのまま、それぞれ新しいシールドとして自分のシールドゾーンに加える。': on(
    ...(['onAttack', 'onOtherAttack'] as const).map((w) => ({
      when: w,
      who: 'self' as const,
      effects: [
        { type: 'chooseName' as const, anyCard: true },
        { type: 'choose' as const, target: { owner: 'self' as const, zone: 'shield' as const, count: 1 } },
        when({ type: 'chosenMatches', filter: { nameIsChosen: true } }, [may(mv(that('shield'), 'hand'), { type: 'deckTopTo', count: 2, to: 'shield' })]),
      ],
    })),
  ),
  // 返霊15：説明の行にまとめて定義し、次の行は空にする
  '返霊15(このクリーチャーが攻撃する時、自分の墓地からカードを15枚、好きな順序で山札の一番下に置いてもよい。そうした場合、このクリーチャーの能力を使う)': on({
    when: 'onAttack',
    condition: { type: 'compare', left: { who: 'self', zone: 'graveyard' }, op: '>=', right: 15 },
    effects: [
      may(
        mv(mine('graveyard', 15), 'deckBottom'),
        { type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: others } },
        { type: 'choose', target: mine('shield', 1) },
        { type: 'breakShields', count: 99, self: true, exceptChosen: true },
        { type: 'choose', target: { owner: 'opponent', zone: 'shield', count: 1 } },
        { type: 'breakShields', count: 99, exceptChosen: true },
      ),
    ],
  }),
  '他のクリーチャーをすべて破壊する。自分のシールドを１枚選び、その後、このクリーチャーは自分の残りのシールドをすべてブレイクする。相手のシールドを１枚選び、その後、このクリーチャーは相手の残りのシールドをすべてブレイクする。': { note: '返霊15の行に含めた' },
  '相手のターン中、このクリーチャーがタップされていて、このクリーチャーがそのターンまだ一度も攻撃されていない場合、このクリーチャーを攻撃できるクリーチャーは、自分を攻撃できない。': statics({
    type: 'grantKeyword',
    keywords: { attackShelter: true },
    appliesTo: SELF,
    condition: { type: 'and', conditions: [{ type: 'opponentTurn' }, { type: 'selfTapped' }, { type: 'selfUnattackedThisTurn' }] },
  }),
  '相手は、コストを支払わずに呪文を唱えられない。': statics({ type: 'cannotCast', who: 'opponent', freeOnly: true }),
  'カードを自分の墓地から出した時、この零龍星雲を自分の《滅亡の起源 零無》にリンクしてもよい。そうしたら、自分の山札の上から２枚を墓地に置く。': on({ when: 'onGraveLeft', who: 'self', optional: true, effects: [{ type: 'zeronLink', then: nebulaEffects }] }),
  'いずれかのプレイヤーの山札から、手札以外のゾーンにカードが置かれる時、そのプレイヤーはかわりにそのカードを自身の山札に加えてシャッフルする。': statics({ type: 'deckOnlyToHand', both: true, shuffle: true }),
  '自分のファイアー・バードがシールドをブレイクする時、そのシールドを見る。そのシールドに「S・トリガー」が付いていれば、相手の手札に加えるかわりに墓地に置く。「S・トリガー」が付いていない場合、相手はそれを手札に加える。': statics({
    type: 'grantKeyword',
    keywords: { breakBurnTrigger: true },
    appliesTo: { owner: 'self', filter: { ...creature, race: 'ファイアー・バード' } },
  }),
  'このクリーチャーが破壊される時、自分の山札の上から１枚目をすべてのプレイヤーに見せる。それがヒューマノイドであれば、このクリーチャーは墓地に置かれるかわりにバトルゾーンにとどまる。': {
    replacements: [{ event: 'destroyed', subject: 'self', instead: 'millCheck', millKeep: true, millFilter: { race: 'ヒューマノイド' } }],
  },
  'カードをこのクリーチャーの上に置くことはできない。': { keywords: { cannotBeEvolvedOnto: true } },
  'このクリーチャーが破壊された時、このクリーチャーの下にあるカード１枚につき、相手は自身のクリーチャーを１体選んで破壊する。': on({
    when: 'onDestroyed',
    effects: [{ type: 'repeat', per: 'formerUnder', unit: 1, effects: [{ type: 'destroy', target: { ...foe(1, creature), chooser: 'opponent' } }] }],
  }),
  '自分の山札の上から２枚を見る。そのうちの１枚をシールド化する。その後、もう１枚をマナゾーンに置く。そのカードがジョーカーズまたはレクスターズなら、そのカードが持つ、そのカードが出ることによってトリガーする能力を１つ使ってもよい。': cast(
    // マナに置く方を選び、残りをシールドにする（結果は同じ）
    { type: 'lookAtTop', count: 2, pickCount: 1, pickTo: 'mana', restTo: 'shield', mustPick: true },
    { type: 'useAbilityOf', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, ref: 'chosen', anyZone: true, filter: { anyOf: [{ race: 'ジョーカーズ' }, { race: 'レクスターズ' }] } }, when: 'onSummon' },
  ),
  'このクリーチャーが攻撃する時、自分の山札の上から２枚を墓地に置く。こうして墓地に置いたビートジョッキー１体につき、このターン、このクリーチャーはシールドをさらに１つブレイクする。': on({
    when: 'onAttack',
    effects: [
      { type: 'deckTopTo', count: 2, to: 'graveyard' },
      { type: 'repeat', per: 'chosen', unit: 1, chosenFilter: { race: 'ビートジョッキー' }, effects: [{ type: 'grantKeyword', target: 'self', keywords: { extraBreak: 1 } }] },
    ],
  }),
  'G(ギャラクシー)・ブレイカー(このクリーチャーは、相手のシールドをすべてブレイクし、その攻撃の後、自分のシールドをすべてブレイクする)': {
    keywords: { breaker: 99 },
    abilities: [{ when: 'onAttackEnd', effects: [{ type: 'breakShields', count: 99, self: true }] }],
  },
  '自分のハンターが攻撃する時、自分の山札の上から１枚目を墓地に置く。そのカードが、攻撃している自分のハンターよりコストが小さい、進化ではないハンター・クリーチャーであれば、バトルゾーンに出してもよい。': on(
    ...(['onAttack', 'onOtherAttack'] as const).map((w) => ({
      when: w,
      who: 'self' as const,
      ...(w === 'onOtherAttack' ? { filter: { race: 'ハンター' } } : {}),
      effects: [
        { type: 'deckTopTo' as const, count: 1, to: 'graveyard' as const },
        when({ type: 'chosenMatches', filter: { ...creature, race: 'ハンター', nonEvolution: true, ltAttackerCost: true } }, [may(mv(that('graveyard'), 'battle'))]),
      ],
    })),
  ),
  '相手の呪文の効果または相手のクリーチャーの能力によって、バトルゾーンにある自分の他のエイリアン１体を相手が選ぶ時、カードを１枚引いてもよい。': on({
    when: 'onOwnTargeted',
    filter: { ...creature, race: 'エイリアン', excludeSelf: true },
    effects: [{ type: 'draw', count: 1, upTo: true }],
  }),
  '名前に《モモキング》とある、コスト６以上の進化クリーチャーが出た時、このクリーチャーを自分の手札からその上に重ねてもよい。': {
    handTriggers: [{ when: 'ownSummon', filter: { nameIncludes: 'モモキング', minCost: 6, evolution: true }, effects: [{ type: 'putSelfOnto', event: true, filter: { nameIncludes: 'モモキング', minCost: 6, evolution: true } }] }],
  },
  'このクリーチャーが攻撃する時、Jトルネードを最大２回する。そのようにして手札に戻したジョーカーズのコストの合計以下のコストを持つ呪文を１枚、自分の手札または墓地から選び、コストを支払わずに唱えてもよい。その呪文を唱えた後、墓地に置くかわりに山札の一番下に置く。（Jトルネード：自分の他のジョーカーズを１体、手札に戻す）': on({
    when: 'onAttack',
    effects: [
      mv(mine('battle', 2, { ...joker, excludeSelf: true }, { upTo: true }), 'hand'),
      { type: 'playFree', as: 'spell', after: 'deckBottom', target: { owner: 'self', zone: 'graveyard', extraZones: ['hand'], count: 1, upTo: true, maxTotalCostOfChosen: true, filter: { cardType: 'spell' } } },
    ],
  }),
  'このクリーチャーがバトルゾーンまたは表向きで自分のシールドゾーンにあれば、自分のシールドがブレイクされる時、かわりに自分の手札を１枚捨ててもよい。': statics({ type: 'discardInsteadOfBreak' }),
  '水晶武装４：自分のマナゾーンに裏向きのカードが４枚以上あれば、自分のマナゾーンにある裏向きのカードはすべての文明を持つ。': statics({
    type: 'manaAllCivs',
    which: { faceDown: true },
    condition: { type: 'compare', left: { who: 'self', zone: 'mana', filter: { faceDown: true } }, op: '>=', right: 4 },
  }),
};
