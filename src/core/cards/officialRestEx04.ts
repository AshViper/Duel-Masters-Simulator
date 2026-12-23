// 手動が残っていた公式カードの文（ex04）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const optional = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const ifChosen = (...then: EffectDef[]): EffectDef => ({ type: 'ifChosen', then });
const creature: CardFilter = { cardType: 'creature' };
const own = (zone: TargetSpec['zone'], count: TargetSpec['count'], filter: CardFilter = {}): TargetSpec => ({ owner: 'self', zone, count, filter });
const foe = (count: TargetSpec['count'], filter: CardFilter = creature): TargetSpec => ({ owner: 'opponent', zone: 'battle', count, filter });
const event: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'event' };
const look = (count: number, rest: Partial<Extract<EffectDef, { type: 'lookAtTop' }>>): EffectDef => ({ type: 'lookAtTop', count, pickCount: 1, pickTo: 'hand', restTo: 'deckBottom', ...rest });
/** スーパー・S・トリガー：相手のターンで、自分のシールドが1つもない */
const superOn: Condition = { type: 'and', conditions: [{ type: 'opponentTurn' }, { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '<=', right: 0 }] };
const nextOwnEndLose: EffectDef = { type: 'atNextTurnStart', effects: [{ type: 'atTurnEnd', effects: [{ type: 'loseGame' }] }] };

export const REST_EX04: LineDefs = {
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目をタップしてマナゾーンに置く。その後、自分のコスト７以下のクリーチャーを１体選んでもよい。そうしたら、それと同じ名前のジョーカーズを１体、自分のマナゾーンからバトルゾーンに出す。': enter(
    { type: 'deckTopTo', count: 1, to: 'mana', tapped: true },
    { type: 'choose', target: { ...own('battle', 1, { ...creature, maxCost: 7 }), upTo: true } },
    ifChosen({ type: 'move', target: own('mana', 1, { ...creature, race: 'ジョーカーズ', sameNameAsChosen: true }), to: 'battle' }),
  ),
  '自分の山札の上から４枚を見る。その中から１枚をマナゾーンに、１枚を山札の一番上に置き、残りを好きな順序で山札の一番下に置く。': cast(look(4, { pickTo: 'mana', restTo: 'top', mustPick: true }), look(3, { pickTo: 'none', restTo: 'top', mustPick: true, pickCount: 1 }), look(3, { pickCount: 0, restTo: 'deckBottom' })),
  '自分の山札の上から６枚を見る。その中から、《ボルシャック》と名前にあるドラゴンを好きな数、バトルゾーンに出してもよい。残りを好きな順序で、山札の一番下に置く。': cast(look(6, { pickCount: 6, pickFilter: { ...creature, race: 'ドラゴン', nameIncludes: 'ボルシャック' }, pickTo: 'battle' })),
  '自分の手札に加える、コスト７以上のクリーチャーであるシールドカードすべてに、「S・トリガー」を与える。': statics({ type: 'shieldTriggerGrant', filter: { ...creature, minCost: 7 } }),
  'このターンの終わりに、自分の山札を見る。その中から、このターンに自分のクリーチャーがブレイクした相手のシールド１つにつき、クリーチャーを１体、相手に見せてから自分の手札に加えてもよい。その後、山札をシャッフルする。': cast({ type: 'atTurnEnd', effects: [{ type: 'repeat', per: 'foeBrokenThisTurn', unit: 1, effects: [{ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: creature, pickTo: 'hand', restTo: 'shuffle' }] }] }),
  'このクリーチャーがバトルゾーンに出た時、バトルゾーンにある自分の、ミステリー・トーテム以外の種族１種類につき１枚、カードを引いてもよい。': enter({ type: 'repeat', per: { who: 'self', zone: 'battle', distinctRaces: { exceptRace: 'ミステリー・トーテム' } }, unit: 1, effects: [optional({ type: 'draw', count: 1 })] }),
  // shortcut: 召喚酔いは「スピードアタッカー」として扱うので、相手クリーチャーへの攻撃もできる。区別が必要になったら専用の印を足す
  'このターン、相手プレイヤーを攻撃することができない効果をすべて無視する。': cast(
    { type: 'turnStatic', static: { type: 'ignoreAttackLocks', appliesTo: { owner: 'self', filter: creature } } },
    { type: 'turnStatic', static: { type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', filter: creature } } },
  ),
  'xB相手のクリーチャーをすべて破壊する。次の自分のターンの終わりに、自分はゲームに負ける。': on({ when: 'onCast', condition: superOn, superBack: true, effects: [{ type: 'destroy', target: foe('all') }, nextOwnEndLose] }),
  'このクリーチャーがバトルゾーンに出た時、カードを１枚、いずれかのプレイヤーの墓地から選び、持ち主の山札の一番上か一番下に置いてもよい。': enter(optional({ type: 'chooseOne', options: [
    { label: '墓地から選んで山札の上に置く', effects: [{ type: 'move', target: { owner: 'any', zone: 'graveyard', count: 1 }, to: 'deckTop' }] },
    { label: '墓地から選んで山札の下に置く', effects: [{ type: 'move', target: { owner: 'any', zone: 'graveyard', count: 1 }, to: 'deckBottom' }] },
  ] })),
  // shortcut: 山札の一番上に置いた時も引く（一番下かどうかは区別しない）
  'バトルゾーンにあるカードを１枚、自分の山札の一番下に置いた時、カードを１枚引く。': on({ when: 'onOtherLeave', who: 'self', movedTo: 'deck', effects: [{ type: 'draw', count: 1 }] }),
  '相手が、自身のマナゾーンのカードの枚数よりコストが大きいクリーチャーをバトルゾーンに出した時、そのクリーチャーを破壊する。': on({ when: 'onOtherSummon', who: 'opponent', filter: { ...creature, costAboveOwnerMana: true }, effects: [{ type: 'destroy', target: event }] }),
  'このクリーチャーがシールドをブレイクする時、相手はそれを自身の手札に加えるかわりに墓地に置く。': { keywords: { shieldBurn: true } },
  '自分の山札の上から９枚を見る。その中からコスト９のカードを１枚、相手に見せてから手札に加えてもよい。残りをシャッフルし、山札の一番下に置く。': cast(look(9, { pickFilter: { minCost: 9, maxCost: 9 } })),
  'S・バック：光のコスト９のカード': { keywords: { sBack: 'light', sBackCost: 9 } },
  'xB相手のパワー3000以下のクリーチャーをすべて、持ち主のマナゾーンに置く。': on({ when: 'onSummon', condition: superOn, superBack: true, effects: [{ type: 'move', target: foe('all', { ...creature, maxPower: 3000 }), to: 'mana' }] }),
  '相手のクリーチャーを１体破壊する。その後、相手の墓地にクリーチャーが20体以上あれば、自分はゲームに勝つ。': cast({ type: 'destroy', target: foe(1) }, { type: 'conditional', condition: { type: 'compare', left: { who: 'opponent', zone: 'graveyard', filter: creature }, op: '>=', right: 20 }, then: [{ type: 'winGame' }] }),
  'この呪文を唱えた後、墓地に置くかわりにこのカードをバトルゾーンに出す。': { keywords: { spellToBattle: true } },
  '自分の山札の上から３枚を表向きにし、その中から異なる種族を持つクリーチャーを好きな数選ぶ。それらを手札に加え、残りを好きな順序で山札の一番下に置く。': cast(look(3, { pickCount: 3, pickFilter: creature, pickDistinctRaces: true })),
  '【H Souls】【M Souls】【E Souls】【K Souls】【W Souls】【B Souls】【U Souls】': { note: '目印（それ自体は効果のない）' },
  '自分のクリーチャーが攻撃する時、攻撃の後、このクリーチャーを破壊する。': on(
    { when: 'onAttack', who: 'self', effects: [{ type: 'afterAttack', effects: [{ type: 'selfAction', action: 'destroy' }] }] },
    { when: 'onOtherAttack', who: 'self', effects: [{ type: 'afterAttack', effects: [{ type: 'selfAction', action: 'destroy' }] }] },
  ),
};
