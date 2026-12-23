// 手動が残っていた公式カードの文（rp11）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, StaticAbility, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const when = (condition: Condition, ...then: EffectDef[]): EffectDef => ({ type: 'conditional', condition, then });
const atLeast = (zone: 'mana' | 'hand', right: number, filter?: CardFilter): Condition => ({ type: 'compare', left: { who: 'self', zone, filter }, op: '>=', right });
const manaDrive = (n: number, filter: CardFilter): Condition => ({ type: 'and', conditions: [atLeast('mana', n), atLeast('mana', 1, filter)] });
const twoEntered: Condition = { type: 'enteredThisTurn', who: 'self', min: 2 };
const threeGr: Condition = { type: 'compare', left: { who: 'self', zone: 'battle', filter: { typeLabelIncludes: 'GR', cardType: 'creature' } }, op: '>=', right: 3 };
const self = { owner: 'self' as const, onlySelf: true };

export const REST_J: LineDefs = {
  '自分と相手のクリーチャーを１体ずつ選び、その２体をバトルさせる。': cast({ type: 'fightPair', eachSide: true, target: { owner: 'any', zone: 'battle', count: 2 } }),
  'これを付けたクリーチャーの攻撃の終わりに、相手のシールドが１つもなければ、相手のクリーチャーをすべて持ち主のマナゾーンに置く。': on({
    when: 'onAttackEnd',
    viaEquip: true,
    effects: [when({ type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '<=', right: 0 }, { type: 'toMana', target: { owner: 'opponent', zone: 'battle', count: 'all' } })],
  }),
  'このクリーチャーを、バトルゾーンにタップして出してもよい。': enter({ type: 'optional', effects: [{ type: 'selfAction', action: 'tap' }] }),
  'ターンの終わりに、このクリーチャーがタップしていれば、このクリーチャーを破壊する。': on({ when: 'onTurnEnd', who: 'any', condition: { type: 'selfTapped' }, effects: [{ type: 'selfAction', action: 'destroy' }] }),
  'このクリーチャーが破壊された時、それがアンタップしていたら、自分の墓地からバトルゾーンにタップして出す。': on({
    when: 'onDestroyed',
    condition: { type: 'not', condition: { type: 'leftTapped' } },
    effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, ref: 'event' }, to: 'battle', tapped: true }],
  }),
  'マナドライブ４（闇）：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンのカードが４枚以上で闇文明があれば、相手は自身の手札を１枚撰んで捨てる。': enter(
    when(manaDrive(4, { civilization: 'darkness' }), { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'graveyard' }),
  ),
  'マナドライブ６（J）：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンのカードが６枚以上でジョーカーズがあれば、相手のコスト７以下のクリーチャーを１体選び、相手はそれを自身の山札の一番下に置く。': enter(
    when(manaDrive(6, { race: 'ジョーカーズ' }), { type: 'toDeckBottom', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { maxCost: 7 } } }),
  ),
  'マナドライブ３（J）：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンのカードが３枚以上でジョーカーズがあれば、そのターン、自分のジョーカーズ１体はシールドをさらに１つブレイクする。': enter(
    when(manaDrive(3, { race: 'ジョーカーズ' }), { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1, filter: { race: 'ジョーカーズ' } }, keywords: { extraBreak: 1 } }),
  ),
  'このクリーチャーがバトルゾーンに出た時、そのターン中、すでに自分の他のクリーチャーがバトルゾーンに出ていれば、このターン、このクリーチャーに「スピードアタッカー」を与える。': enter(
    when(twoEntered, { type: 'grantKeyword', target: 'self', keywords: { speedAttacker: true } }),
  ),
  '自分の他のクリーチャーがバトルゾーンに出た時、それがこのターン中バトルゾーンに出た自分の２体目のクリーチャーなら、このクリーチャーをアンタップする。': on({ when: 'onOwnNthEnter', nthEnter: 2, effects: [{ type: 'selfAction', action: 'untap' }] }),
  '自分のクリーチャーの攻撃の終わりに、その攻撃中にそのクリーチャーがシールドを １枚以上ブレイクしていれば、GR召喚する。': on({ when: 'onAllyAttackBrokeEnd', effects: [{ type: 'grSummon', count: 1 }] }),
  'このクリーチャーまたは自分の他のクリーチャーがバトルゾーンから手札に戻された時、GR召喚する。': on(
    { when: 'onLeave', movedTo: 'hand', effects: [{ type: 'grSummon', count: 1 }] },
    { when: 'onOtherLeave', who: 'self', movedTo: 'hand', effects: [{ type: 'grSummon', count: 1 }] },
  ),
  'このターン中に自分のクリーチャーが２体以上バトルゾーンに出ていなければ、このクリーチャーは攻撃できない。': statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: self, condition: { type: 'not', condition: twoEntered } }),
  '自分の手札にカードが５枚以上あれば、このクリーチャーは攻撃もブロックもされない。': statics({ type: 'grantKeyword', keywords: { cannotBeAttacked: true, unblockable: true }, appliesTo: self, condition: atLeast('hand', 5) }),
  'バトルゾーンに自分のGRクリーチャーが３体以上あれば、このクリーチャーのパワーは+4000され、「W・ブレイカー」を得、このクリーチャーの攻撃できない効果はすべて無効になる。': statics(
    { type: 'powerMod', amount: 4000, appliesTo: self, condition: threeGr },
    { type: 'grantKeyword', keywords: { breaker: 2 }, appliesTo: self, condition: threeGr },
    { type: 'ignoreAttackLocks', appliesTo: self, condition: threeGr },
  ),
  'このクリーチャーがバトルゾーンに出た時または攻撃する時、バトルゾーンにある自分のクリーチャーの数が自分のシールドの数より多ければ、自分の山札の上から１枚目を裏向きのまま、新しいシールドとしてシールドゾーンに置く。そうでなければ、GR召喚する。': on(
    ...(['onSummon', 'onAttack'] as const).map((w): TriggeredAbility => ({
      when: w,
      effects: [{ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'battle' }, op: '>', right: { who: 'self', zone: 'shield' } }, then: [{ type: 'addShieldFromDeck', count: 1 }], else: [{ type: 'grSummon', count: 1 }] }],
    })),
  ),
  '自分のシールドゾーンにある、コスト３以下のクリーチャーとコスト３以下の呪文すべてに「S・トリガー」を与える。': statics({ type: 'shieldTriggerGrant', filter: { maxCost: 3 }, allSides: true }),
  // 公式の本文が途中で改行されている
  '相手のパワー7000以下のクリーチャーを': cast({ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { maxPower: 7000 } } }),
  '１体、破壊する。': {},
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を表向きにする。それがクリーチャーなら手札に加え、それ以外ならマナゾーンに置く。': enter({ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: { cardType: 'creature' }, pickTo: 'hand', restTo: 'mana', mustPick: true }),
};
