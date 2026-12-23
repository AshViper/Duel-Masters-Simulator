// 手動が残っていた公式カードの文（rp09）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, Quantity, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const both = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects }, { when: 'onAttack', effects });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const attached = (...effects: EffectDef[]): LineDef => on({ when: 'onAttached', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const per = (q: Extract<EffectDef, { type: 'repeat' }>['per'], ...effects: EffectDef[]): EffectDef => ({ type: 'repeat', per: q, unit: 1, effects });
const count = (left: Omit<Quantity, 'who'>, op: '>=' | '<=', right: number): Condition => ({ type: 'compare', left: { who: 'self', ...left } as Quantity, op, right });
const creature: CardFilter = { cardType: 'creature' };
const gr: CardFilter = { typeLabelIncludes: 'GR', cardType: 'creature' };
const aura: CardFilter = { typeLabelIncludes: 'オーラ' };
const self = { owner: 'self' as const, onlySelf: true };
const foe = (n: number, filter?: CardFilter): TargetSpec => ({ owner: 'opponent', zone: 'battle', count: n, ...(filter ? { filter } : {}) });
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' };
const topToShield: EffectDef = { type: 'deckTopTo', count: 1, to: 'shield' };
/** 「自分のクリーチャーを好きな数破壊して召喚」：超GRは12枚までなので、選べる数も12体まで */
const sacrificeCounts = Array.from({ length: 12 }, (_, i) => i + 1);
const sacrificeName = (k: number) => `${k}体破壊して召喚`;

export const REST_L: LineDefs = {
  '自分のクリーチャーが相手プレイヤーを攻撃してブロックされなかった時、自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに置いてもよい。': on({ when: 'onOwnUnblocked', optional: true, effects: [topToShield] }),
  'これを付けたクリーチャーが攻撃する時、カードを１枚引く。その後、コスト６以下の呪文またはオーラを自分の手札からコストを支払わずに使ってもよい。': on({
    when: 'onAttack',
    viaEquip: true,
    effects: [{ type: 'draw', count: 1 }, { type: 'playFromHandFree', filter: { maxCost: 6, anyOf: [{ cardType: 'spell' }, aura] } }],
  }),
  'これをクリーチャーに付けた時、そのクリーチャーに付いているオーラ１枚につき、相手のクリーチャーを１体破壊する。': attached(per('hostAuras', { type: 'destroy', target: foe(1) })),
  'このクリーチャーを召喚する時、自分のクリーチャーを好きな数破壊してもよい。こうして破壊したクリーチャー１体につき、このクリーチャーの召喚コストを２少なくする。ただし、コストは０以下にならない。': {
    altPlays: sacrificeCounts.map((k) => ({ name: sacrificeName(k), reduce: 2 * k, min: 1, condition: count({ zone: 'battle', filter: creature }, '>=', k), payFirst: [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: k, filter: creature } }] })),
  },
  'このクリーチャーがバトルゾーンに出た時、このクリーチャーを召喚する時に破壊されたクリーチャー１体につき、GR召喚する。': on(
    ...sacrificeCounts.map((k): TriggeredAbility => ({ when: 'onSummon', condition: { type: 'selfMatches', filter: { enteredByAlt: sacrificeName(k) } }, effects: [{ type: 'grSummon', count: k }] })),
  ),
  'このクリーチャーが攻撃する時、自分の他のクリーチャーを好きな数タップしてもよい。こうしてタップしたクリーチャー１体につき、このターン、このクリーチャーのパワーは+5000され、シールドをさらに１つブレイクする。攻撃の後、このクリーチャーがこの攻撃でブレイクしたシールド１つにつき、これよりパワーが小さい相手のクリーチャーを１体、破壊する。': on({
    when: 'onAttack',
    effects: [
      { type: 'tap', target: { owner: 'self', zone: 'battle', count: 99, upTo: true, filter: { ...creature, excludeSelf: true, untapped: true } } },
      per('chosen', { type: 'powerMod', target: 'self', amount: 5000 }, { type: 'grantKeyword', target: 'self', keywords: { extraBreak: 1 } }),
      { type: 'afterAttack', effects: [per('brokeThisAttack', { type: 'destroy', target: foe(1, { ...creature, relativeToSource: { stat: 'power', cmp: 'less' } }) })] },
    ],
  }),
  'このクリーチャーがバトルゾーンに出た時または攻撃する時、自分の山札の上から３枚を表向きにする。それがすべてコストが同じクリーチャーであれば、バトルゾーンに出す。それ以外なら、好きな順序で山札の一番下に置く。': both({ type: 'revealTopAll', count: 3, filter: creature, sameCost: true, to: 'battle', restTo: 'deckBottom' }),
  'このクリーチャーがシールドをブレイクする時、相手はそのシールドを自身の手札に加えるかわりに墓地に置く。': { keywords: { shieldBurn: true } },
  '自分のシールドゾーンにカードが置かれた時、GR召喚する。': on({ when: 'onShieldAdded', who: 'self', effects: [{ type: 'grSummon', count: 1 }] }),
  'このクリーチャーがバトルゾーンに出た時、バトルゾーンにある自分の光のクリーチャー１体につき、GR召喚する。こうして召喚したGRクリーチャーは、バトルゾーンにタップして出る。': enter(
    per({ who: 'self', zone: 'battle', filter: { ...creature, civilization: 'light' } }, { type: 'grSummon', count: 1, tapped: true }),
  ),
  'これをクリーチャーに付けた時、そのクリーチャーに付いているオーラ１枚につき、カードを１枚引く。': attached(per('hostAuras', { type: 'draw', count: 1 })),
  'このクリーチャーがバトルゾーンに出た時、または攻撃する時、GR召喚する。そのGRクリーチャーに「スピードアタッカー」を与える。そのターンの終わりに、そのGRクリーチャーを破壊する。': both({ type: 'grSummon', count: 1, speed: true, endOfTurn: 'destroy' }),
  '相手のパワー3000以下のクリーチャーはすべて、プレイヤーを攻撃できない。': statics({ type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'opponent', filter: { ...creature, maxPower: 3000 } } }),
  'このターン中、次に自分のクリーチャーを召喚する時、その召喚コストを１少なくしてもよい。ただし、コストは０以下にならない。このターン、そのクリーチャーに「マッハファイター」を与える。（「マッハファイター」を持つクリーチャーは、バトルゾーンに出たターンの間、タップまたはアンタップしているクリーチャーを攻撃できる）': cast({ type: 'nextSummonDiscount', amount: 1, min: 1, grant: { machFighter: true } }),
  'バトルゾーンにある自分の他のクリーチャーが２体以下なら、このクリーチャーはアンタップしない。': statics({
    type: 'grantKeyword',
    keywords: { noUntap: true, untapOnlyAtTurnStart: true },
    appliesTo: self,
    condition: count({ zone: 'battle', filter: { ...creature, excludeSelf: true } }, '<=', 2),
  }),
  '自分の山札の上から１枚目を、裏向きにして、新しいシールドとして、自分のシールドゾーンに置く。': cast(topToShield),
  'このターン、次に自分のクリーチャーがバトルゾーンに出て、その能力がトリガーする時、その能力は１度のかわりに２度トリガーする。': cast({ type: 'doubleNextEnterTrigger' }),
  '自分の手札をすべて捨て、その後、それと同じ枚数、カードを引く。': cast({ type: 'move', target: { owner: 'self', zone: 'hand', count: 'all' }, to: 'graveyard' }, per('chosen', { type: 'draw', count: 1 })),
  'これをクリーチャーに付けた時、相手のクリーチャーを１体選ぶ。これを付けたクリーチャーに付いているオーラ１枚につき、そのクリーチャーのパワーを－3000する。（パワー０以下のクリーチャーは破壊される）': attached(
    { type: 'choose', target: foe(1) },
    per('hostAuras', { type: 'powerMod', target: chosen, amount: -3000 }),
  ),
  'このクリーチャーがバトルゾーンを離れた時、GR召喚する。そのGRクリーチャーはタップしてバトルゾーンに出る。（GR召喚：自分の超GRの上から１枚目を、コストを支払ったものとして召喚する）': on({ when: 'onLeave', effects: [{ type: 'grSummon', count: 1, tapped: true }] }),
  'GR召喚する。そのGRクリーチャーはタップしてバトルゾーンに出る。（GR召喚：自分の超GRの上から１枚目を、コストを支払ったものとして召喚する）': cast({ type: 'grSummon', count: 1, tapped: true }),
  'GR召喚する。このターン、そのGRクリーチャーに「スピードアタッカー」を与える。このターン、そのクリーチャーが攻撃する時、攻撃の後、それを破壊する。（GR召喚：自分の超GRの上から１枚目を、コストを支払ったものとして召喚する）': cast(
    { type: 'grSummon', count: 1, speed: true },
    { type: 'markCreature', target: chosen, mark: 'destroyAfterAttack' },
  ),
  'コストの合計が４以下になるように、好きな数の進化ではないクリーチャーを自分の手札からバトルゾーンに出す。': cast({ type: 'move', target: { owner: 'self', zone: 'hand', count: 99, upTo: true, maxTotalCost: 4, filter: { ...creature, nonEvolution: true } }, to: 'battle' }),
  'クリーチャーを、墓地からバトルゾーンに出せない。': statics({ type: 'cannotEnter', who: 'both', fromZones: ['graveyard'], filter: creature }),
  '呪文を墓地から唱えることはできない。': statics({ type: 'cannotCastFromGrave', who: 'both' }),
  '相手の呪文の効果またはカードの能力によって、相手がこのクリーチャーを選ぶ時、カードを１枚引く。': on({ when: 'onTargeted', effects: [{ type: 'draw', count: 1 }] }),
  'これを付けたクリーチャーが破壊された時、そのクリーチャーに付いていたオーラをすべて自分の手札に戻す。': on({ when: 'onDestroyed', viaEquip: true, effects: [{ type: 'formerAurasToHand' }] }),
  'このターンに、クリーチャーが破壊されていなければ、このクリーチャーは攻撃できない。': statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: self, condition: { type: 'not', condition: { type: 'destroyedThisTurn', min: 1 } } }),
  'これを付けたクリーチャーがバトルゾーンを離れる時、かわりにこのオーラを自分の墓地に置いてもよい。': { replacements: [{ event: 'leaveBattle', subject: 'equipped', instead: 'payCards', optional: true, pay: { from: 'battle', count: 1, filter: { selfOnly: true }, to: 'graveyard' } }] },
  'このクリーチャーがバトルゾーンに出た時、そのターン、自分のクリーチャーすべての、バトル中のパワーを +6000する。': enter({ type: 'turnStatic', static: { type: 'powerMod', amount: 6000, battleOnly: true, appliesTo: { owner: 'self', filter: creature } } }),
  'バトル中、自分のGRクリーチャーのパワーを+3000する。': statics({ type: 'powerMod', amount: 3000, battleOnly: true, appliesTo: { owner: 'self', filter: gr } }),
  'このクリーチャーまたは自分の他のクリーチャーが破壊される時、墓地に置くかわりにマナゾーンに置く。': { replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: creature, instead: 'toMana' }] },
  '自分の他のクリーチャーがバトルゾーンに出た時、そのターン、このクリーチャーはパワーを+4000され、シールドをさらに１つブレイクする。': on({
    when: 'onOtherSummon',
    who: 'self',
    filter: creature,
    effects: [{ type: 'powerMod', target: 'self', amount: 4000 }, { type: 'grantKeyword', target: 'self', keywords: { extraBreak: 1 } }],
  }),
  // onBattleLose の event はバトルした相手（勝ったクリーチャー）。引き分けなら両方破壊され、戻すものはない
  'このクリーチャーがバトルした時、バトルの後、勝ったクリーチャーを持ち主の手札に戻す。': on(
    { when: 'onBattleWin', effects: [{ type: 'selfAction', action: 'hand' }] },
    { when: 'onBattleLose', effects: [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 1, ref: 'event' }, to: 'hand' }] },
  ),
  'クリーチャー１体またはオーラを１枚選び、持ち主の手札に戻す。': cast({ type: 'move', target: { owner: 'any', zone: 'battle', count: 1, element: true, filter: { anyOf: [creature, aura] } }, to: 'hand' }),
  'このオーラを、自分の墓地から使ってもよい。': { altPlays: [{ name: '墓地から使う', from: 'graveyard', reduce: 0 }] },
  'バトルゾーンまたはマナゾーンに自分のジョーカーズが合計５枚以上あれば、このクリーチャーはバトルゾーンに出たターン、相手プレイヤーを攻撃できる。': statics({ type: 'grantKeyword', keywords: { attackPlayersOnEnterTurn: true }, appliesTo: self, condition: count({ zone: 'battle', extraZones: ['mana'], filter: { race: 'ジョーカーズ' } }, '>=', 5) }),
};
