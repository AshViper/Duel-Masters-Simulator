// 手動が残っていた公式カードの文（ex05）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, EffectDef, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const attached = (...effects: EffectDef[]): LineDef => on({ when: 'onAttached', effects });
const foe: TargetSpec = { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } };
const host: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', filter: { hostOfSource: true } };
const aura: CardFilter = { typeLabelIncludes: 'オーラ' };

export const REST_EX05: LineDefs = {
  'これを付けたクリーチャーの攻撃の終わりに、このターンにブレイクしたシールド１つにつきカードを１枚引く。': on({ when: 'onAttackEnd', viaEquip: true, effects: [{ type: 'repeat', per: 'foeBrokenThisTurn', unit: 1, effects: [{ type: 'draw', count: 1 }] }] }),
  'これをクリーチャーに付けた時、そのターン、そのクリーチャーはタップまたはアンタップしているクリーチャーを攻撃できる。': attached({ type: 'grantKeyword', target: host, keywords: { attackUntapped: true } }),
  'これを付けたクリーチャーが破壊された時、そのクリーチャーに付いていたオーラをすべて、自分のマナゾーンに置く。': on({ when: 'onDestroyed', viaEquip: true, effects: [{ type: 'formerAurasToHand', to: 'mana' }] }),
  'これをクリーチャーに付けた時、相手のクリーチャーを１体選ぶ。このオーラを付けたクリーチャーに付いているオーラ１枚につき、そのクリーチャーのパワーを－3000する。': attached({ type: 'choose', target: foe }, { type: 'repeat', per: 'hostAuras', unit: 1, effects: [{ type: 'powerMod', target: { ...foe, count: 'all', ref: 'chosen' }, amount: -3000 }] }),
  'このクリーチャーがバトルゾーンに出た時、相手の墓地にあるカードをすべてシャッフルさせ、持ち主の山札の一番下に置いてもよい。': enter({ type: 'optional', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'graveyard', count: 'all' }, to: 'deckBottom' }] }),
  '自分のオーラを使うコストを１少なくしてもよい。ただし、コストは０以下にはならない。このようにしてオーラを使った時、それをこのクリーチャーに付ける。': {
    statics: [{ type: 'costMod', amount: -1, minCost: 1, appliesTo: { owner: 'self', filter: aura } }],
    abilities: [{ when: 'onOtherSummon', who: 'self', elements: true, filter: aura, optional: true, effects: [{ type: 'moveAura', aura: 'event', host: 'self' }] }],
  },
  '相手のターン中、相手が自分の他のクリーチャーを選ぶ時、可能ならこのクリーチャーを選ぶ。': statics({ type: 'grantKeyword', keywords: { lure: true }, appliesTo: { owner: 'self', onlySelf: true }, duringTurn: 'opponent' }),
  'このクリーチャーがバトルゾーンに出た時、自分の超GRの上から１枚目を見る。そのカードを超GRの一番下に置いてもよい。その後、GR召喚する。': enter({ type: 'grTopToBottom' }, { type: 'grSummon', count: 1 }),
};
