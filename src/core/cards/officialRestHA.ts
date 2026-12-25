// 手動の文（全キャッシュを文字列順に並べた偶数番目）を定義した分。BUILT_IN_LINE_DEFS に混ぜる
import { cast, count, creature, enter, foe, may, mine, mv, on, own, statics, summoned, that, when, EVENT } from './officialRestX';
import type { LineDefs } from './lineDefs';
import type { CardFilter, EffectDef, TargetSpec, TriggeredAbility } from './types';

const draw = (count = 1, who?: 'opponent'): EffectDef => ({ type: 'draw', count, ...(who ? { who } : {}) });
const top = (to: 'graveyard' | 'mana' | 'shield', n = 1, who?: 'chosenOwner'): EffectDef => ({ type: 'deckTopTo', count: n, to, ...(who ? { who } : {}) });
const anyShield: TargetSpec = { owner: 'any', zone: 'shield', count: 1 };
const metamorph = cast(when(count({ zone: 'mana' }, '>=', 8), [top('mana', 2)]));
const burySelected: EffectDef[] = [mv(that('shield'), 'graveyard'), top('shield', 1, 'chosenOwner')];
const psychicDark: CardFilter = { civilization: 'darkness' };
const ghost: CardFilter = { ...creature, race: 'ゴースト' };
const ghostBack: EffectDef[] = [may(mv(mine('graveyard', 1, { ...ghost, subjectRel: { stat: 'cost', cmp: 'eq' } }), 'battle'))];
const revive = (filter: CardFilter): TargetSpec => mine('graveyard', 'all', { ...creature, ...filter, wasUnderSource: true });
const emptyUnderThenTop: TriggeredAbility = { when: 'onAttack', effects: [{ type: 'discardUnder', count: 0, to: 'hand' }, { type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickFilter: creature, pickTo: 'under', restTo: 'top' }] };
const underToFoeHand: TriggeredAbility = { when: 'onAttack', effects: [{ type: 'discardUnder', count: 99, upTo: true }, { type: 'discardRandom', count: 1, perChosen: true, to: 'deckBottom' }] };
const handShieldTrigger = { type: 'shieldTriggerGrant' as const, filter: {}, allSides: true };

export const REST_HA: LineDefs = {
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を墓地に置く。その後、D２フィールドを１枚またはクリーチャーを１体、自分の墓地から手札に戻してもよい。': enter(top('graveyard'), may(mv(mine('graveyard', 1, { anyOf: [{ typeLabelIncludes: 'D2フィールド' }, creature] }), 'hand'))),
  'm 自分の山札の上から、１枚のかわりに、３枚をマナゾーンに置く。': metamorph,
  'メタモーフ(自分のマナゾーンに７枚以上カードがあれば、この呪文は次の  能力を得る)': metamorph,
  '自分の山札の上から１枚目を置くかわりに、上から３枚を自分のマナゾーンに置く。': metamorph,
  'いずれかのシールドゾーンからシールドをひとつ選んで見る。その後、いずれかのシールドゾーンからシールドをひとつ選んで持ち主の墓地に置く。その持ち主は、自身の山札の上から１枚目を新しいシールドとしてシールドゾーンに加える。': cast({ type: 'choose', target: anyShield, reveal: true }, { type: 'choose', target: anyShield }, ...burySelected),
  'シールドを１つ見る。それを持ち主の墓地に置いてもよい。そうしたら、そのプレイヤーは自身の山札の上から１枚をシールド化する。': cast({ type: 'choose', target: anyShield, reveal: true }, may(...burySelected)),
  'このようにして闇のサイキック・クリーチャーをバトルゾーンに出した場合、バトルゾーンにある相手のクリーチャーを１体選ぶ。そのクリーチャーは、次の相手のターン、可能であれば攻撃する。': cast(when({ type: 'chosenMatches', any: true, filter: psychicDark }, [{ type: 'choose', target: foe(1, creature) }, { type: 'grantKeyword', target: that('battle'), keywords: { mustAttack: true }, untilNextTurn: true }])),
  // 「クリーチャーを」の後で行が割れている公式の表記。2行目は1行目にまとめて読む
  'このクリーチャーがバトルに勝った時、コスト７以下のクリーチャーを': on({ when: 'onBattleWin', effects: [may(mv(mine('mana', 1, { ...creature, maxCost: 7 }), 'battle'))] }),
  '１体、自分のマナゾーンから出してもよい。': {},
  'メテオバーン-このクリーチャーが攻撃する時、このクリーチャーの下にあるカードをすべて自分の手札に加え、その後、自分の山札の上から１枚目をすべてのプレイヤーに見せる。それがクリーチャーであれば、このクリーチャーの下に置いてもよい。': on(emptyUnderThenTop),
  'メテオバーン：このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを好きな数選び墓地に置いてもよい。こうして墓地に置いたカード１枚につき、相手の手札から１枚見ないで選ぶ。相手はそれを見せてから、自身の山札の下に置く。': on(underToFoeHand),
  'このクリーチャーが破壊された時、このクリーチャーの下にあったクリーチャーをすべて、墓地からバトルゾーンに出してもよい。': on({ when: 'onDestroyed', effects: [may(mv(revive({}), 'battle'))] }),
  'このクリーチャーが破壊された時、その下にある進化ではないクリーチャーをすべてバトルゾーンに出す。': on({ when: 'onDestroyed', effects: [mv(revive({ nonEvolution: true }), 'battle')] }),
  'このクリーチャーは、呪文の効果によって相手に選ばれない。': { keywords: { untargetableBySpellCost: 999 } },
  'このクリーチャーまたは他のゴーストを召喚してバトルゾーンに出した時、それとコストが同じゴーストを１体、自分の墓地からバトルゾーンに出してもよい。': on({ when: 'onSummon', condition: summoned, effects: ghostBack }, { when: 'onOtherSummon', who: 'self', filter: ghost, condition: { type: 'entry', summoned: true }, effects: ghostBack }),
  '自然の進化ではないクリーチャーを１体、自分のマナゾーンからバトルゾーンに出し、その後、相手のクリーチャーを１体選ぶ。その２体をバトルさせる。このターンの終わりに、こうしてバトルゾーンに出した自分のクリーチャーをマナゾーンに置く。': cast({ type: 'move', target: mine('mana', 1, { ...creature, civilization: 'nature', nonEvolution: true }), to: 'battle', endOfTurn: 'mana' }, { type: 'fight', target: foe(1, creature), fighter: 'chosen' }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目をマナゾーンに置き、その後、さらにもう１枚を裏向きのまま、新しいシールドとしてシールドゾーンに置く。': enter(top('mana'), top('shield')),
  'このクリーチャーをバトルゾーンに出した時、自分の手札を１枚捨てる。そうしない場合、このクリーチャーを破壊する。': enter(when(count({ zone: 'hand' }, '>=', 1), [mv(mine('hand', 1), 'graveyard')], [{ type: 'selfAction', action: 'destroy' }])),
  'このクリーチャーが攻撃する時、自分の山札の上から２枚を墓地に置く。その２枚のコストの合計よりコストが小さい相手のクリーチャーを１体破壊する。': on({ when: 'onAttack', effects: [top('graveyard', 2), { type: 'destroy', target: foe(1, { ...creature, maxCostSumOfChosen: true, maxCostStrict: true }) }] }),
  'このクリーチャーをバトルゾーンに出した時、カードを３枚、自分のマナゾーンから選ぶ。そのうちの１枚を手札に戻し、他の１枚を自分の山札の一番下に置き、残りの１枚を山札の一番上に置く。': enter(mv(mine('mana', 1), 'hand'), mv(mine('mana', 1), 'deckBottom'), mv(mine('mana', 1), 'deckTop')),
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目を墓地に置く。そのカードが、名前に《超次元》とある火の呪文であれば、自分の墓地からコストを支払わずに唱えてもよい。': on({ when: 'onAttack', effects: [top('graveyard'), when({ type: 'chosenMatches', filter: { cardType: 'spell', civilization: 'fire', nameIncludes: '超次元' } }, [may({ type: 'playFromHandFree', zones: ['graveyard'], filter: { cardType: 'spell', sameNameAsChosen: true } })])] }),
  'このドラグハートをバトルゾーンに出した時、バトルゾーンにある相手のクリーチャーを１体、選んでもよい。そのクリーチャーとこのドラグハートを装備したクリーチャーをバトルさせる。': enter(may({ type: 'fight', target: foe(1, creature), fighter: 'equipHost' })),
  '相手のクリーチャーを１体選び、持ち主の手札に戻す。その後、相手の手札を１枚見ないで選び、捨てさせる。その捨てたカードが手札に戻したクリーチャーと同じ名前のカードであれば、相手のシールドをひとつ選び、持ち主の墓地に置く。': cast(mv(foe(1, creature), 'hand'), { type: 'discardRandom', count: 1, sameNameThen: [mv({ owner: 'opponent', zone: 'shield', count: 1 }, 'graveyard')] }),
  'アンノウンを自分のマナゾーンから召喚してもよい。': statics({ type: 'summonFromZone', zone: 'mana', filter: { ...creature, race: 'アンノウン' } }),
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにしてもよい。それがドラゴンなら、バトルゾーンに出す。ドラゴンでなければ、自分のマナゾーンに置く。': on({ when: 'onAttack', effects: [may({ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickAll: true, pickFilter: { ...creature, race: 'ドラゴン' }, pickTo: 'battle', restTo: 'mana' })] }),
  'バトルゾーンまたはマナゾーンにある自分のジョーカーズ１枚につき、このクリーチャーの召喚コストを１少なくする。ただし、コストは０以下にはならない。': { selfCost: { amount: 1, per: { who: 'self', zone: 'battle', extraZones: ['mana'], filter: { race: 'ジョーカーズ' } }, unit: 1, min: 1 } },
  'このクリーチャーが出た時、自分のマナゾーンにある文明１つにつき、カードを１枚引いてもよい。その後、引いたカードと同じ枚数の手札を、好きな順序で山札の下に置く。': enter(may({ type: 'drawPerManaCivThenBottom' })),
  'このクリーチャーがバトルゾーンに出た時、自分のクリーチャーを１体破壊し、カードを１枚自分のマナゾーンから墓地に置く。その後、相手は自身のクリーチャーを１体選んで破壊し、自身のマナゾーンからカードを１枚選んで墓地に置く。': enter({ type: 'destroy', target: own(1) }, mv(mine('mana', 1), 'graveyard'), { type: 'destroy', target: { ...foe(1, creature), chooser: 'owner' } }, mv({ owner: 'opponent', zone: 'mana', count: 1, chooser: 'owner' }, 'graveyard')),
  '自分のターンのはじめに、相手はカードを１枚引いてもよい。その後、自分がカードを１枚引いてもよい。さらに、自分のサイバーロードがあれば、カードを１枚引き、自分の手札を１枚山札の下に置いてもよい。': on({ when: 'onTurnStart', who: 'self', effects: [{ type: 'opponentMay', effects: [draw(1, 'opponent')] }, may(draw()), when(count({ zone: 'battle', filter: { ...creature, race: 'サイバーロード' } }, '>=', 1), [may(draw(), mv(mine('hand', 1), 'deckBottom'))])] }),
  '自分のシールドと同じ数のシールドを、相手は自身のシールドゾーンから選ぶ。相手は残りのシールドを手札に加える。（相手は、こうして手札に加えたシールドカードの「S・トリガー」を使える）': cast({ type: 'choose', target: mine('shield', 'all') }, { type: 'choose', target: { owner: 'opponent', zone: 'shield', count: 99, countOfChosen: true, countExact: true, chooser: 'opponent' } }, { type: 'move', target: { owner: 'opponent', zone: 'shield', count: 'all', exceptChosen: true }, to: 'hand', shieldTrigger: true }),
  '自分の手札に加えるシールドカードはすべて「S・トリガー」を得る。': statics(handShieldTrigger),
  '革命２：自分のシールドが２つ以下なら、自分のシールドゾーンにあるカードすべてに「S・トリガー」を与える。': statics({ ...handShieldTrigger, condition: count({ zone: 'shield' }, '<=', 2) }),
  'このクリーチャーが召喚によってバトルゾーンに出た時、自分のシールドを好きな数、手札に加えてもよい。その後、自分の手札を５枚まで、新しいシールドとして自分のシールドゾーンに裏向きにして加える。': on({ when: 'onSummon', condition: summoned, effects: [{ type: 'move', target: mine('shield', 'all', undefined, { upTo: true }), to: 'hand', shieldTrigger: true }, { type: 'move', target: mine('hand', 5, undefined, { upTo: true }), to: 'shield', faceDown: true }] }),
  '覚醒： 各ターンのはじめに、自分のコスト６以上の、エンジェル・コマンドまたはデーモン・コマンドが２体以上あれば、このクリーチャーをコストの大きいほうに裏返す。': on({ when: 'onTurnStart', who: 'any', condition: count({ zone: 'battle', filter: { ...creature, races: ['エンジェル・コマンド', 'デーモン・コマンド'], minCost: 6 } }, '>=', 2), effects: [{ type: 'flipSelf', to: 'back' }] }),
  '自分のタマシードが出た時、それをこのクリーチャーの下に置いてもよい。': on({ when: 'onOtherSummon', who: 'self', filter: { cardType: 'tamaseed' }, elements: true, effects: [may({ type: 'move', target: EVENT, to: 'under', ontoSource: true })] }),
  'バトルゾーンにある相手のクリーチャーを２体まで選び、タップする。その後、自分の手札にあるコスト７以上のクリーチャーを１体見せてもよい。そうした場合、選ばれたクリーチャーは、次の相手のターンのはじめにアンタップされない。': cast({ type: 'choose', target: { ...foe(2, creature), upTo: true } }, { type: 'tap', target: that('battle') }, when(count({ zone: 'hand', filter: { ...creature, minCost: 7 } }, '>=', 1), [may({ type: 'grantKeyword', target: that('battle'), keywords: { noUntap: true }, untilNextTurn: true }, { type: 'choose', target: mine('hand', 1, { ...creature, minCost: 7 }), reveal: true })])),
  '数字を１つ選ぶ。次の自分のターンのはじめまで、相手はその数字と同じコストのクリーチャーを召喚できず、同じコストの呪文を唱えられない。': cast({ type: 'chooseNumber', min: 1 }, { type: 'turnStatic', static: { type: 'cannotSummon', who: 'opponent', filter: { costIsChosenNumber: true } }, untilNextTurn: true }, { type: 'turnStatic', static: { type: 'cannotCast', who: 'opponent', filter: { costIsChosenNumber: true } }, untilNextTurn: true }),
};
