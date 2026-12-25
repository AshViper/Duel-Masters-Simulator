import { statics, on, cast, count, creature, dragon, foe, mine, mv, may, when, EVENT } from './officialRestX';
import type { LineDefs } from './lineDefs';
import type { CardFilter, EffectDef, TriggeredAbility } from './types';

/** 手動の文のうち、今ある部品（小さな条件の追加まで）で書けるもの。
 *  3面ドラグハートの龍解と3面目の文は、3面目を持てないので手動のまま */
const summonedFromHand = (more: CardFilter): TriggeredAbility => ({ when: 'onOtherSummon', who: 'self', filter: creature, condition: { type: 'entry', summoned: true, from: ['hand'] }, optional: true, effects: [mv(mine('mana', 1, more), 'battle')] });
const nature: CardFilter = { ...creature, civilization: 'nature' };
const dragonOrHumanoid: CardFilter = { ...creature, nonEvolution: true, anyOf: [dragon, { race: 'ヒューマノイド' }] };
/** 「それがXなら pickTo に、それ以外なら山札の下に」 */
const equippedPeek = (pickFilter: CardFilter, pickTo: 'hand' | 'battle'): LineDefs[string] =>
  on({ when: 'onAttack', viaEquip: true, optional: true, effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickFilter, pickTo, restTo: 'deckBottom' }] });
const batorai: EffectDef = {
  type: 'revealMatching',
  count: 3,
  filter: dragonOrHumanoid,
  to: 'battle',
  allThen: { filter: dragon, effects: [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', filter: creature } } }] },
};

export const REST_HC: LineDefs = {
  'クリーチャーが自分の手札から召喚によって出た時、自然のコスト５以下のクリーチャーを１体、自分のマナゾーンから出してもよい。': on(summonedFromHand({ ...nature, maxCost: 5 })),
  'これを装備したクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにしてもよい。それが進化ではないドラゴンまたは進化ではないドラグナーなら、手札に加える。それ以外なら、山札の下に置く。': equippedPeek({ ...creature, nonEvolution: true, anyOf: [dragon, { race: 'ドラグナー' }] }, 'hand'),
  'これを装備したクリーチャーが攻撃する時、自分の山札の上から１枚を表向きにしてもよい。それが進化ではない、ドラゴンまたはヒューマノイドなら出す。それ以外なら、山札の下に置く。': equippedPeek(dragonOrHumanoid, 'battle'),
  'このクリーチャーが攻撃する時、自分の山札の上から３枚を表向きにする。その中から進化ではない、ドラゴンまたはヒューマノイドをすべて出す。こうして表向きにしたカードが３枚ともドラゴン・カードなら、そのターン、自分のクリーチャーすべてに「スピードアタッカー」を与える。その後、残りのカードを好きな順序で山札の下に置く。': on({ when: 'onAttack', effects: [batorai] }),
  'このクリーチャーが攻撃する時、自分の山札の上から３枚を表向きにする。その中の進化ではないドラゴンと進化ではないヒューマノイドをすべてバトルゾーンに出す。こうして表向きにしたカードが３枚ともドラゴンなら、そのターン、自分のクリーチャーすべてに「スピードアタッカー」を与える。その後、残りのカードを好きな順序で山札の一番下に戻す。': on({ when: 'onAttack', effects: [batorai] }),
  'このクリーチャーがサムライとバトルする時、自分の山札を見る。その中から呪文を１枚選んで相手に見せ、手札に加えてもよい。その後、山札をシャッフルする。': on({ when: 'onBattle', filter: { race: 'サムライ' }, effects: [mv(mine('deck', 1, { cardType: 'spell' }, { upTo: true }), 'hand'), { type: 'shuffleDeck' }] }),
  'マスター・ブレイカー（このクリーチャーがバトルゾーンに出たターン、各ブレイクの前に、相手クリーチャーを１体破壊する）': on({ when: 'onBeforeShieldBreak', condition: { type: 'selfEnteredThisTurn' }, effects: [{ type: 'destroy', target: foe(1, creature) }] }),
  '相手のターンの終わりに、そのターン、自分のクリーチャーが４体以上離れていれば、このクリーチャーをコストを支払わずに召喚してもよい。': { handTriggers: [{ when: 'opponentTurnEnd', condition: { type: 'leftBattleThisTurn', who: 'self', min: 4 } }] },
  'このクリーチャーが攻撃する時、自分の他のメカまたはシノビのクリーチャーを１体、タップしてもよい。そうしたら、メカ・メクレイド５する。（メカ・メクレイド５：自分の山札の上から３枚を見る。その中から、コスト５以下のメカを１枚、コストを支払わずに使ってもよい。残りを好きな順序で山札の下に置く）': on({
    when: 'onAttack',
    effects: [
      { type: 'tap', target: mine('battle', 1, { ...creature, excludeSelf: true, untapped: true, anyOf: [{ race: 'メカ' }, { race: 'シノビ' }] }, { upTo: true }) },
      when({ type: 'chosenMatches', filter: creature }, [
        { type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: { race: 'メカ', maxCost: 5 }, pickTo: 'none', restTo: 'deckBottom', mekuraid: true },
        { type: 'playFree', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen', anyZone: true } },
        { type: 'mekuraidDone' },
      ]),
    ],
  }),
  '相手がコスト８以上のカードを使った時、自分はコスト７以下の呪文を１枚、自分の手札からコストを支払わずに唱えてもよい。': on({ when: 'onPlay', who: 'opponent', filter: { minCost: 8 }, effects: [{ type: 'playFromHandFree', filter: { cardType: 'spell', maxCost: 7 } }] }),
  '相手が、自身の手札以外から自身のマナゾーンにカードを置いた時、相手は自身の手札を１枚選び、捨てる。': on({ when: 'onManaPut', foeNonHand: true, effects: [mv({ owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, 'graveyard')] }),
  '相手の山札または墓地から、カードがマナゾーンに置かれた時、相手は自身のマナゾーンからカードを１枚選んで山札の一番下に置く。': on(
    ...(['deck', 'graveyard'] as const).map((movedFrom): TriggeredAbility => ({ when: 'onManaPut', who: 'opponent', movedFrom, effects: [mv({ owner: 'opponent', zone: 'mana', count: 1, chooser: 'owner' }, 'deckBottom')] })),
  ),
  '自分のマナゾーンからカードが離れる時、そのターン、このクリーチャーのパワーは+4000される。': on({ when: 'onOwnManaLeft', effects: [{ type: 'powerMod', target: { owner: 'self', zone: 'battle', count: 1, filter: { selfOnly: true } }, amount: 4000 }] }),
  '自分がカードを1枚引いてもよい。さらに、バトルゾーンに自分のサイバーロードがあれば、カードを1枚引き、自分の手札を1枚山札の一番下に置いてもよい': cast(
    may({ type: 'draw', count: 1 }),
    when(count({ zone: 'battle', filter: { ...creature, race: 'サイバーロード' } }, '>=', 1), [may({ type: 'draw', count: 1 }, mv(mine('hand', 1), 'deckBottom'))]),
  ),
  '相手のターン中、相手はシールドゾーンにカードを置けない。': statics({ type: 'noShieldEntry', who: 'opponent', condition: { type: 'opponentTurn' } }),
};
