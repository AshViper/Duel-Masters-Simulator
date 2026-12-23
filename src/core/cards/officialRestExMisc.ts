// 手動が残っていた公式カードの文（EX の残り）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, EffectDef, TriggeredAbility } from './types';

const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const optional = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const ifChosen = (...then: EffectDef[]): EffectDef => ({ type: 'ifChosen', then });
const creature: CardFilter = { cardType: 'creature' };

export const REST_EXM: LineDefs = {
  'メテオバーン：このクリーチャーが攻撃する時、このクリーチャーの下に重ねたカードを１枚、墓地に置いてもよい。そうしたら、《龍神ヘヴィ》または《龍神メタル》を１体自分の墓地から出す。': on({ when: 'onAttack', effects: [optional(
    { type: 'discardUnder', count: 1 },
    ifChosen({ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { ...creature, anyOf: [{ nameIncludes: '龍神ヘヴィ' }, { nameIncludes: '龍神メタル' }] } }, to: 'battle' }),
  )] }),
  'メテオバーン：このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを１枚墓地に置いてもよい。そうしたら、《龍神ヘヴィ》または《龍神メタル》を１体自分の墓地から出す。': on({ when: 'onAttack', effects: [optional(
    { type: 'discardUnder', count: 1 },
    ifChosen({ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { ...creature, anyOf: [{ nameIncludes: '龍神ヘヴィ' }, { nameIncludes: '龍神メタル' }] } }, to: 'battle' }),
  )] }),
  'このクリーチャーが出た時、バトルゾーンにある、クリーチャーではないカードを２枚まで選ぶ。それらを持ち主のマナゾーンにタップして置く。': enter({ type: 'move', target: { owner: 'any', zone: 'battle', count: 2, upTo: true, allCards: true, filter: { not: creature } }, to: 'mana', tapped: true }),
  '侵略：《ワンケングレンオー》': { attackSwap: { kind: 'invasion', filter: { ...creature, nameIncludes: 'ワンケングレンオー' } } },
  'このクリーチャーが出た時、相手のクリーチャーを、パワーの合計が5000以下になるように好きな数選び、破壊する。その後、自分の手札を１枚捨ててもよい。そうしたら、自分の山札の上から５枚見て、その中から２枚を手札に加える。残りを好きな順序で山札の下に置く。': enter(
    { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', upTo: true, maxTotalPower: 5000, filter: creature } },
    optional(
      { type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' },
      ifChosen({ type: 'lookAtTop', count: 5, pickCount: 2, pickTo: 'hand', mustPick: true, restTo: 'deckBottom', ordered: true }),
    ),
  ),
};
