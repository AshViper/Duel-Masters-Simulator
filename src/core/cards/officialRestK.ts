// 手動が残っていた公式カードの文（rp10）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, Quantity, StaticAbility, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const attached = (...effects: EffectDef[]): LineDef => on({ when: 'onAttached', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const when = (condition: Condition, ...then: EffectDef[]): EffectDef => ({ type: 'conditional', condition, then });
const per = (q: Extract<EffectDef, { type: 'repeat' }>['per'], ...effects: EffectDef[]): EffectDef => ({ type: 'repeat', per: q, unit: 1, effects });
const atLeast = (zone: 'mana' | 'battle' | 'graveyard', right: number, filter?: CardFilter): Condition => ({ type: 'compare', left: { who: 'self', zone, filter }, op: '>=', right });
const manaDrive = (n: number, filter: CardFilter): Condition => ({ type: 'and', conditions: [atLeast('mana', n), atLeast('mana', 1, filter)] });
const joker: CardFilter = { race: 'ジョーカーズ' };
const gr: CardFilter = { typeLabelIncludes: 'GR', cardType: 'creature' };
const aura: CardFilter = { typeLabelIncludes: 'オーラ' };
const ownGr: Quantity = { who: 'self', zone: 'battle', filter: gr };
const self = { owner: 'self' as const, onlySelf: true };
const millTapped: EffectDef = { type: 'deckTopTo', count: 1, to: 'mana', tapped: true };

export const REST_K: LineDefs = {
  'マナドライブ４（J）：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンのカードが４枚以上でジョーカーズがあれば、ジョーカーズを１枚、自分の手札から捨ててもよい。そうしたら、カードを２枚引く。': enter(
    when(manaDrive(4, joker), { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: joker }, to: 'graveyard' }, { type: 'ifChosen', then: [{ type: 'draw', count: 2 }] }),
  ),
  '自分のタップしているクリーチャーを１体アンタップして、相手クリーチャーの攻撃先をそのクリーチャーまたは自分のタップしているクリーチャーに変更してもよい。': statics({ type: 'grantKeyword', keywords: { untapGuard: true }, appliesTo: { owner: 'self' } }),
  'バトルゾーンに自分のクリーチャーが５体以上あれば、自分のクリーチャーがバトルゾーンから墓地以外のゾーンに置かれる時、かわりにバトルゾーンにとどまる。': statics({ type: 'grantKeyword', keywords: { stayUnlessGrave: true }, appliesTo: { owner: 'self' }, condition: atLeast('battle', 5) }),
  'このクリーチャーが、どこからでも自分の墓地に置かれた時、墓地をシャッフルし、自分の山札の一番下に置く。': on({ when: 'onSelfMoved', movedTo: 'graveyard', effects: [{ type: 'graveToDeckBottom', who: 'self' }] }),
  'これを付けたクリーチャーの攻撃の終わりに、その攻撃中にブレイクしたシールド１つにつき、自分の山札の上から１枚を表向きにする。その中から、コスト６以下のオーラをすべてバトルゾーンに出す。残りを好きな順序で自分の山札の一番下に置く。': on({
    when: 'onAttackEnd',
    viaEquip: true,
    effects: [per('brokeThisAttack', { type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickFilter: { ...aura, maxCost: 6 }, pickTo: 'battle', restTo: 'deckBottom' })],
  }),
  '自分の墓地に呪文が４枚以上あり、この呪文が自分のシールドゾーンにあれば、この呪文に「S・トリガー」を与える。': { shieldTriggerIf: atLeast('graveyard', 4, { cardType: 'spell' }) },
  'このクリーチャーが破壊される時、かわりにカードを４枚、自分の墓地から山札の一番下に、好きな順序で置いてもよい。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'payCards', optional: true, pay: { from: 'graveyard', count: 4, to: 'deckBottom' } }] },
  'これを付けたクリーチャーの攻撃の終わりに、その攻撃中にブレイクしたシールド１枚につき、相手は自身の手札を１枚選んで捨て、山札の上から１枚目を自身の墓地に置く。': on({
    when: 'onAttackEnd',
    viaEquip: true,
    effects: [per('brokeThisAttack', { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'graveyard' }, { type: 'deckTopTo', count: 1, to: 'graveyard', who: 'opponent' })],
  }),
  'マナドライブ４（火）：このクリーチャーが攻撃する時、自分のマナゾーンのカードが４枚以上で火文明があれば、このクリーチャーの各ターン最初の攻撃の終わりに、これをアンタップする。': on({
    when: 'onAttack',
    effects: [when(manaDrive(4, { civilization: 'fire' }), { type: 'grantKeyword', target: 'self', keywords: { untapAtFirstAttackEnd: true } })],
  }),
  'このクリーチャーが攻撃する時、相手のシールドを１つ選ぶ。相手は、このクリーチャーにそのシールドをブレイクさせてもよい。相手がそうしない場合、自分はカードを２枚引く。': on({
    when: 'onAttack',
    effects: [
      { type: 'choose', target: { owner: 'opponent', zone: 'shield', count: 1 } },
      {
        type: 'ifChosen',
        then: [
          {
            type: 'chooseOne',
            chooser: 'opponent',
            options: [
              { label: 'そのシールドをブレイクさせる', effects: [{ type: 'breakShields', count: 1, onlyChosen: true }] },
              { label: 'ブレイクさせない（相手はカードを2枚引く）', effects: [{ type: 'draw', count: 2 }] },
            ],
          },
        ],
        else: [{ type: 'draw', count: 2 }],
      },
    ],
  }),
  'これをクリーチャーに付けた時、バトルゾーンにある自分のGRクリーチャー１体につき自分の山札の上から１枚を、タップしてマナゾーンに置く。その後、バトルゾーンにある自分のGRクリーチャー１体につきコスト７以下のオーラを１枚、自分のマナゾーンからバトルゾーンに出して、これを付けたクリーチャーに付けてもよい。': attached(
    per(ownGr, millTapped),
    per(ownGr, { type: 'move', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: { ...aura, maxCost: 7 } }, to: 'battle', attachToHost: true }),
  ),
  '進化ではないクリーチャーを１体選び、裏向きにして、新しいシールドとして持ち主のシールドゾーンに加える。': cast({ type: 'move', target: { owner: 'any', zone: 'battle', count: 1, filter: { nonEvolution: true } }, to: 'shield' }),
  '文明を１つ選ぶ。次の自分のターンのはじめまで、自分はその文明を持つクリーチャーに攻撃されない。': cast({ type: 'lockSpellCiv', attack: true }),
  'このクリーチャーがバトルゾーンに出た時、バトルゾーンにある自分の「ブロッカー」を持つクリーチャー１体につき１回、GR召喚する。': enter(per({ who: 'self', zone: 'battle', filter: { hasKeyword: 'blocker' } }, { type: 'grSummon', count: 1 })),
  '自分のGRクリーチャーすべてに「シールド・セイバー」を与える。（自分のシールドがブレイクされる時、かわりに「シールド・セイバー」を持つクリーチャーを１体破壊してもよい）': statics({ type: 'grantKeyword', keywords: { shieldSaver: true }, appliesTo: { owner: 'self', filter: gr } }),
  'このクリーチャーがバトルゾーンを離れる時、かわりに、これに付いているオーラを２枚、自分の山札の一番下に置いてもよい。': { replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'payCards', optional: true, pay: { from: 'battle', count: 2, filter: { attachedToSource: true }, to: 'deckBottom' } }] },
  '相手のターンの終わりに、そのターン、クリーチャーが１体も攻撃していなければ、相手は自身の手札を１枚選んで捨てる。': on({
    when: 'onTurnEnd',
    who: 'opponent',
    condition: { type: 'not', condition: { type: 'turnTally', what: 'attacks', who: 'opponent', min: 1 } },
    effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'graveyard' }],
  }),
  'このクリーチャーがシールドをブレイクする時、かわりに数字を１つ選んで言う。相手はそのシールドを表向きにし、その中にある、選ばれた数字と同じコストのカードをすべて自身の墓地に置く。その後、相手はそのシールドにある残りのカードをすべて、自身の手札に加える。': { keywords: { breakNumberBurn: true } },
  'シールドを１つ選んで見る。その持ち主にそれを、自身の山札の一番下に好きな順序で置かせてもよい。そうしたら、そのプレイヤーは、自身の山札の上から１枚目を裏向きのまま、新しいシールドとしてシールドゾーンに置く。': cast(
    { type: 'choose', reveal: true, target: { owner: 'any', zone: 'shield', count: 1 } },
    { type: 'ifChosen', then: [{ type: 'optional', effects: [{ type: 'move', target: { owner: 'any', zone: 'shield', count: 'all', ref: 'chosen' }, to: 'deckBottom' }, { type: 'deckTopTo', count: 1, to: 'shield', who: 'chosenOwner' }] }] },
  ),
  'このクリーチャーがタップした時、コスト５以下のクリーチャーを１体またはオーラを１枚、自分のマナゾーンからバトルゾーンに出してもよい。': on({
    when: 'onTap',
    effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: { maxCost: 5, anyOf: [{ cardType: 'creature' }, aura] } }, to: 'battle' }],
  }),
  'これを付けたクリーチャーがバトルに勝った時、それに付いているオーラ１枚につき１回、GR召喚する。（GR召喚：自分の超GRの上から１枚目を、コストを支払ったものとして召喚する）': on({ when: 'onBattleWin', viaEquip: true, effects: [per('hostAuras', { type: 'grSummon', count: 1 })] }),
  'マナドライブ２（J）：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンのカードが２枚以上でジョーカーズがあれば、ジョーカーズを１枚、自分の墓地からマナゾーンに置く。': enter(
    when(manaDrive(2, joker), { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: joker }, to: 'mana' }),
  ),
  'このクリーチャーがバトルゾーンに出た時、各プレイヤーは自身の手札をそれぞれ１枚選び、裏向きのまま新しいシールドとしてシールドゾーンに加えてもよい。': enter(
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true }, to: 'shield' },
    { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, upTo: true, chooser: 'owner' }, to: 'shield' },
  ),
  '自分のGRクリーチャーが攻撃した時、相手のクリーチャーを１体選び、タップしてもよい。（まず何を攻撃するか選んでから、タップするクリーチャーを選ぶ）': on({ when: 'onOtherAttack', who: 'self', filter: gr, effects: [{ type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true } }] }),
  'すでに他のオーラが付いているクリーチャーに付けるなら、このオーラを使うコストを２少なくする。': { altPlays: [{ name: 'オーラが付いているクリーチャーに付ける', reduce: 2, condition: atLeast('battle', 1, { minAuras: 1 }), auraHost: { minAuras: 1 } }] },
  '相手がクリーチャーを選ぶ時、これに付いている、タップしているクリーチャーは選べない。（ただし、そのクリーチャーを攻撃またはブロックしてもよい）': statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: { owner: 'any', equipped: true, filter: { tapped: true } } }),
  '相手のクリーチャーを１体破壊し、オーラを１枚、自分の墓地から選ぶ。そのオーラのコストが、破壊されたクリーチャーより小さければ、バトルゾーンに出す。そうでなければ、自分の手札に加える。': cast({ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1 } }, { type: 'graveAuraByDestroyedCost' }),
  '自分のターン中に、相手が自身の手札からカードを使った時、このクリーチャーをアンタップする。': on({ when: 'onPlay', who: 'opponent', duringTurn: 'self', castFrom: 'hand', effects: [{ type: 'selfAction', action: 'untap' }] }),
  'マナドライブ４（自然）：自分のマナゾーンのカードが４枚以上で自然文明があれば、このクリーチャーのバトル中のパワーを+3000する。': statics({ type: 'grantKeyword', keywords: { battlePower: 3000 }, appliesTo: self, condition: manaDrive(4, { civilization: 'nature' }) }),
  '自分のマナゾーンにあるカードがすべて多色なら、このクリーチャーを召喚するコストを１少なくする。': { condCost: { amount: 1, condition: { type: 'compare', left: { who: 'self', zone: 'mana', filter: { not: { multicolor: true } } }, op: '==', right: 0 } } },
  '多色カードがタップしてマナゾーンに置かれた時、それをアンタップする。': on(
    ...(['self', 'opponent'] as const).map((who): TriggeredAbility => ({ when: 'onManaPut', who, filter: { multicolor: true, tapped: true }, effects: [{ type: 'untap', target: { owner: 'any', zone: 'mana', count: 1, ref: 'event' } }] })),
  ),
  'このクリーチャーが攻撃した時、バトルゾーンにある相手の、クリーチャーではないカードを１枚選び、持ち主のマナゾーンに置いてもよい。': on({ when: 'onAttack', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, element: true, filter: { not: { cardType: 'creature' } } }, to: 'mana' }] }),
  'これをクリーチャーに付けた時、それにオーラが２枚以上付いていたら、相手のクリーチャーを１体選び、持ち主のマナゾーンに置く。': attached(when({ type: 'hasAura', host: true, min: 2 }, { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1 }, to: 'mana' })),
  'バトルゾーンにある自分のGRクリーチャー１体につき、相手のクリーチャーを１体選び、タップする。': cast(per(ownGr, { type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 1 } })),
  'これをクリーチャーに付けた時、自分の山札または超GRの上から１枚目を見る。それをその一番下に置いてもよい。': attached({
    type: 'chooseOne',
    options: [
      { label: '山札の上から1枚目を見る', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'deckBottom', restTo: 'top' }] },
      { label: '超GRの上から1枚目を見る', effects: [{ type: 'grTopToBottom' }] },
    ],
  }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を見る。それを自分の墓地に置いてもよい。': enter({ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'graveyard', restTo: 'top' }),
  '自分のターン中に、このクリーチャーが破壊された時、次の相手のターンのはじめに、このクリーチャーを墓地からバトルゾーンに出す。': on({ when: 'onDestroyed', duringTurn: 'self', effects: [{ type: 'atNextTurnStart', who: 'opponent', effects: [{ type: 'putSelfIntoBattle' }] }] }),
  'バトルゾーンにある自分のGRクリーチャーの数以下のコストを持つ相手のカードを１枚、バトルゾーンから選び、持ち主の墓地に置く。': cast({ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, filter: { maxCostCount: ownGr } }, to: 'graveyard' }),
  'このオーラを自分のマナゾーンから使ってもよい。': { altPlays: [{ name: 'マナゾーンから使う', from: 'mana', reduce: 0 }] },
  'これを付けたクリーチャーが攻撃する時、それにオーラが２枚以上付いていたら、GR召喚する。（GR召喚：自分の超GRの上から１枚目を、コストを支払ったものとして召喚する）': on({ when: 'onAttack', viaEquip: true, condition: { type: 'hasAura', host: true, min: 2 }, effects: [{ type: 'grSummon', count: 1 }] }),
  'バトルゾーンにある自分のGRクリーチャー１体につき、自分の山札の上から１枚を、タップしてマナゾーンに置く。': cast(per(ownGr, millTapped)),
  'このクリーチャーが破壊される時、裏向きにして、新しいシールドとして自分のシールドゾーンに置く。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'toShield' }] },
  '相手の手札を１枚、見ないで選び、相手はそれを見せる。': cast({ type: 'choose', reveal: true, target: { owner: 'opponent', zone: 'hand', count: 1 } }),
  '相手のクリーチャーを２体まで選ぶ。このターン、それらのパワーをそれぞれ－2000する。（パワー０以下のクリーチャーは破壊される）': cast({ type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 2, upTo: true }, amount: -2000 }),
  '次の自分のターンのはじめまで、相手のパワー4000以下のクリーチャーはすべて、プレイヤーを攻撃できない。': cast({ type: 'turnStatic', untilNextTurn: true, static: { type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'opponent', filter: { cardType: 'creature', maxPower: 4000 } } } }),
  '超天フィーバー：相手のクリーチャーが攻撃する時、バトルゾーンに自分の水のGRクリーチャーが５体以上あれば、自分の他の水のGRクリーチャーを４体、自分の超GRの一番下に好きな順序で置いてもよい。そうしたら、そのターンの残りをとばす。': on({
    when: 'onOtherAttack',
    who: 'opponent',
    optional: true,
    condition: atLeast('battle', 5, { ...gr, civilization: 'water' }),
    effects: [{ type: 'move', target: { owner: 'self', zone: 'battle', count: 4, filter: { ...gr, civilization: 'water', excludeSelf: true } }, to: 'deckBottom' }, { type: 'ifChosen', min: 4, then: [{ type: 'skipRestOfTurn' }] }],
  }),
  'これをバトルゾーンから自分の墓地に置く時、かわりに山札の一番下に置く。': { replacements: [{ event: 'toGrave', subject: 'self', onlyFrom: 'battle', instead: 'toDeckBottom' }] },
  '相手のターンの終わりに、これを自分の墓地から山札の一番上に置いてもよい。': on({ when: 'onTurnEnd', who: 'opponent', fromGrave: true, optional: true, effects: [{ type: 'selfAction', action: 'deckTop' }] }),
  'このクリーチャーが召喚によってバトルゾーンに出た時、相手は自身のクリーチャーをすべて山札に加えてシャッフルする。相手がこうして６体以上山札に加えたなら、自分はゲームに勝つ。': on({
    when: 'onSummon',
    condition: { type: 'entry', self: true, summoned: true },
    effects: [
      { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all' }, to: 'deckBottom' },
      { type: 'shuffleDeck', who: 'opponent' },
      { type: 'ifChosen', min: 6, nowIn: 'deck', then: [{ type: 'winGame' }] },
    ],
  }),
};
