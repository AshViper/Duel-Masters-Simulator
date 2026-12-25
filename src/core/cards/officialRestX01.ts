// DMX-01〜10（2011〜2013年の商品）で手動が残っていた公式カードの文。BUILT_IN_LINE_DEFS に混ぜる。
import { statics, on, enter, cast, creature, foe, mine, mv, may, when, self as SELF_APPLIES, own } from './officialRestX';
import type { LineDefs } from './lineDefs';
import type { CardFilter, Civilization, EffectDef, TargetSpec } from './types';

const hunter: CardFilter = { ...creature, race: 'ハンター' };
const victory: CardFilter = { ...creature, victoryIcon: true };
const chosen = (zone: TargetSpec['zone'], count: number | 'all' = 'all', more: Partial<TargetSpec> = {}): TargetSpec => ({ owner: 'any', zone, count, ref: 'chosen', ...more });
const firstManaPut = on({
  when: 'onManaPut',
  duringTurn: 'self',
  condition: { type: 'not', condition: { type: 'manaPutThisTurn', min: 2 } },
  effects: [may(mv(mine('mana', 1), 'graveyard'), { type: 'ifChosen', then: [mv(chosen('graveyard'), 'mana')] })],
});
const commandDiscount = statics({ type: 'costMod', amount: -1, minCost: 1, appliesTo: { owner: 'self', filter: { ...creature, race: 'コマンド' } } });
const dragonHunterSpeed = statics({ type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', filter: { ...creature, race: 'ドラゴン', alsoRace: 'ハンター' } } });
const CIVS: [string, Civilization][] = [['光', 'light'], ['水', 'water'], ['闇', 'darkness'], ['火', 'fire'], ['自然', 'nature']];
const drawUpTo = (count: number): EffectDef => ({ type: 'draw', count, upTo: true });

export const REST_X01: LineDefs = {
  // --- dmx01 ---
  'このクリーチャーが攻撃する時、相手のマナゾーンからカードを最大２枚選んでもよい。相手はそれを自身の墓地に置く。': on({ when: 'onAttack', effects: [mv({ owner: 'opponent', zone: 'mana', count: 2, upTo: true }, 'graveyard')] }),
  'バトルゾーンにある相手のクリーチャーを２体選ぶ。相手はその中から１体選んで自身の手札に加え、もう１体を破壊する。その後、自分は相手のマナゾーンからカードを２枚選ぶ。相手はその中から１枚選んで自身の手札に戻し、もう１枚を墓地に置く。': cast(
    { type: 'choose', target: foe(2, creature) },
    { type: 'move', target: chosen('battle', 1, { chooser: 'opponent', refPick: true }), to: 'hand', keepChosen: true },
    { type: 'destroy', target: chosen('battle'), keepChosen: true },
    { type: 'choose', target: { owner: 'opponent', zone: 'mana', count: 2 } },
    { type: 'move', target: chosen('mana', 1, { chooser: 'opponent', refPick: true }), to: 'hand', keepChosen: true },
    mv(chosen('mana'), 'graveyard'),
  ),
  '{l} このクリーチャーがバトルゾーンを離れる時、バトルゾーンから離れるかわりにとどまる。': { replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'stay', condition: { type: 'shieldForce' } }] },
  '相手がマナゾーンにカードを置く時、そのカードはタップして置く。': statics({ type: 'manaEntersTapped', who: 'opponent' }),
  '文明をひとつ選ぶ。バトルゾーンにある自分の、選んだ文明を持つクリーチャーを１体、マナゾーンに置いてもよい。そうした場合、その文明と、自分のマナゾーンにあるカードの枚数以下のコストを持つクリーチャーを１体、自分のマナゾーンからバトルゾーンに出す。': cast({
    type: 'chooseOne',
    options: CIVS.map(([label, civilization]) => ({
      label,
      effects: [
        mv(own(1, { ...creature, civilization }), 'mana'),
        { type: 'ifChosen', then: [mv(mine('mana', 1, { ...creature, civilization, maxCostCount: { who: 'self', zone: 'mana' } }), 'battle')] },
      ],
    })),
  }),
  '自分がカードを1枚引いてもよい。さらに、バトルゾーンに自分のサイバーロードがあれば、カードを1枚引き、自分の手札を1枚山札の一番下に置いてもよい。': cast(
    drawUpTo(1),
    when({ type: 'compare', left: { who: 'self', zone: 'battle', filter: { ...creature, race: 'サイバーロード' } }, op: '>=', right: 1 }, [may({ type: 'draw', count: 1 }, mv(mine('hand', 1), 'deckBottom'))]),
  ),
  '自分のターン中、そのターンはじめて自分のマナゾーンにカードを置いた時、カードを１枚自分のマナゾーンから墓地に置いてもよい。そうした場合、その後、そのカードを自分の墓地からマナゾーンに戻す。': firstManaPut,
  'セイバー:(ビクトリー)': { replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: victory, instead: 'destroySelf' }] },
  '自分の(ビクトリー)を持つクリーチャーはすべてのバトルに勝つ。': statics({ type: 'grantKeyword', keywords: { winsAllBattles: true }, appliesTo: { owner: 'self', filter: victory } }),
  'カードを最大２枚引き、その後、手札を１枚捨てる。': cast(drawUpTo(2), mv(mine('hand', 1), 'graveyard')),
  '自分の、種族に「コマンド」とあるクリーチャーを召喚するコストを１少なくしてもよい。ただし、コストは１より少なくならない。': commandDiscount,
  'バトルゾーンにある自分の、ドラゴンとハンター両方を持つクリーチャーはすべて「スピードアタッカー」を得る。': dragonHunterSpeed,
  'バトルゾーンにある自分の、ドラゴンとハンター両方を種族に持つクリーチャーはすべて「スピードアタッカー」を得る。': dragonHunterSpeed,
  // --- dmx03・04・05 ---
  'このクリーチャーは、攻撃またはブロックされない。': { keywords: { cannotBeAttacked: true, unblockable: true } },
  '自分の(ビクトリー)を持つクリーチャーは「ブロッカー」を得、すべてのバトルに勝ち、自分のターンの終わりにアンタップされる。': {
    statics: [{ type: 'grantKeyword', keywords: { blocker: true, winsAllBattles: true }, appliesTo: { owner: 'self', filter: victory } }],
    abilities: [{ when: 'onTurnEnd', who: 'self', effects: [{ type: 'untap', target: own('all', victory) }] }],
  },
  '進化-自分の「コマンド」と種族にあるクリーチャーまたはドラゴン１体の上に置く。': { evolveSpec: { zones: ['battle'], count: 1, filter: { ...creature, anyOf: [{ race: 'コマンド' }, { race: 'ドラゴン' }] } } },
  'このクリーチャーをバトルゾーンに出した時、召喚せずに出していれば、自分の山札に加えてシャッフルする。': on({
    when: 'onSummon',
    condition: { type: 'not', condition: { type: 'entry', self: true, summoned: true } },
    effects: [{ type: 'selfAction', action: 'deckBottom' }, { type: 'shuffleDeck' }],
  }),
  'G(ギャラクシー)・ブレイカー': { keywords: { gBreaker: true } },
  'このクリーチャーがバトルゾーンを離れる時、かわりに光のクリーチャーを１体、自分の手札から捨ててもよい。': { replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'payCards', pay: { from: 'hand', count: 1, filter: { ...creature, civilization: 'light' }, to: 'graveyard' } }] },
  '相手の呪文の効果または相手のクリーチャーの能力によって、このクリーチャーが自分の手札から捨てられる時、墓地に置くかわりにバトルゾーンに置いてもよい。': { keywords: { discardToBattle: 'may', discardToBattleCause: 'opponentEffect' } },
  '自分のターンの終わりに、そのターン、このクリーチャーがシールドをブレイクしていた場合、このクリーチャーを手札に戻す。': on({ when: 'onTurnEnd', who: 'self', condition: { type: 'brokeShieldThisTurn' }, effects: [{ type: 'selfAction', action: 'toHand' }] }),
  '自分の他のエイリアンをバトルゾーンに出した時、《凶星王ザビ・ヒドラ》以外のエイリアンを１体、自分の墓地から手札に戻してもよい。': on({
    when: 'onOtherSummon',
    who: 'self',
    filter: { ...creature, race: 'エイリアン' },
    effects: [mv(mine('graveyard', 1, { race: 'エイリアン', not: { nameEquals: '凶星王ザビ・ヒドラ' } }, { upTo: true }), 'hand')],
  }),
  '相手がこのクリーチャーを選ぶ時、相手のマナゾーンにあるカードをすべて持ち主の墓地に置く。': on({ when: 'onTargeted', effects: [mv({ owner: 'opponent', zone: 'mana', count: 'all' }, 'graveyard')] }),
  // --- dmx06・07 ---
  '自分のハンターが攻撃してバトルに勝った時、このクリーチャーをアンタップし、相手のシールドをひとつ選ぶ。相手はそのシールドを自身の手札に加える。': on({
    when: 'onOtherBattleWin',
    who: 'self',
    filter: { ...hunter, attackedThisTurn: true },
    effects: [{ type: 'selfAction', action: 'untap' }, mv({ owner: 'opponent', zone: 'shield', count: 1 }, 'hand')],
  }),
  '自分のハンターがバトルする時、そのクリーチャーが「ハンティング」を持っていなければ、そのターン中、「ハンティング」を得る。': on({ when: 'onOwnBattle', filter: hunter, effects: [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'event' }, keywords: { hunting: true } }] }),
  'バトルゾーンにある自分のエイリアンはすべて「セイバー：エイリアン」を得る。': statics({ type: 'grantReplacement', race: 'エイリアン', replacement: { event: 'destroyed', subject: 'anyOwn', filter: { ...creature, race: 'エイリアン' }, instead: 'destroySelf' } }),
  // --- dmx09・10 ---
  '自分のドラゴンがバトルゾーンを離れる時、自分の山札の上から１枚目を墓地に置く。そのカードがドラゴンまたはファイアー・バードであれば、自分のドラゴンはバトルゾーンを離れるかわりにとどまる。': {
    replacements: [{ event: 'leaveBattle', subject: 'anyOwn', filter: { ...creature, race: 'ドラゴン' }, instead: 'millCheck', millFilter: { anyOf: [{ race: 'ドラゴン' }, { race: 'ファイアー・バード' }] } }],
  },
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から３枚をすべてのプレイヤーに見せる。その中にあるドリームメイトとビークル・ビーをすべて自分の手札に加え、残りを好きな順序で山札の一番下に戻す。': enter({ type: 'revealTopAll', count: 3, filter: { anyOf: [{ race: 'ドリームメイト' }, { race: 'ビークル・ビー' }] }, to: 'hand', restTo: 'deckBottom' }),
  'このクリーチャーをバトルゾーンに出した時、自分のクリーチャー１体を破壊し、カードを１枚自分のマナゾーンから墓地に置く。その後、相手はバトルゾーンにある自身のクリーチャー１体を選んで破壊し、自身のマナゾーンからカードを１枚選んで墓地に置く。': enter(
    { type: 'destroy', target: own(1) },
    mv(mine('mana', 1), 'graveyard'),
    { type: 'destroy', target: { ...foe(1, creature), chooser: 'opponent' } },
    mv({ owner: 'opponent', zone: 'mana', count: 1, chooser: 'opponent' }, 'graveyard'),
  ),
  'このクリーチャーがバトルする時、自分のシールドをひとつ手札に加える。ただし、その「S・トリガー」は使えない。': on({ when: 'onBattle', effects: [mv(mine('shield', 1), 'hand')] }),
  '自分のクリーチャーが攻撃する時、このクリーチャーが自分の墓地にあれば、このクリーチャーを墓地から自分の山札の一番上に置いてもよい。': on({ when: 'onOtherAttack', who: 'self', fromGrave: true, optional: true, effects: [{ type: 'selfAction', action: 'deckTop' }] }),
  'このクリーチャーをバトルゾーンに出した時、自分の手札１枚を裏向きのまま、新しいシールドとして自分のシールドゾーンに加えてもよい。そうした場合、自分のシールドを１枚選び、手札に加える。ただし、その「S・トリガー」は使えない。': enter(
    mv(mine('hand', 1, undefined, { upTo: true }), 'shield'),
    { type: 'ifChosen', then: [mv(mine('shield', 1), 'hand')] },
  ),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から２枚を見る。その後、その２枚を好きな順序で元に戻す。': enter({ type: 'lookAtTop', count: 2, pickCount: 0, pickTo: 'none', restTo: 'top' }),
  'このクリーチャーはバトルに勝っても、バトルの後破壊される。': { keywords: { suicideOnWin: true } },
  '相手のターン中、相手がバトルゾーンにあるクリーチャーを選ぶ時、このクリーチャーは選ばれない。': statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: SELF_APPLIES, duringTurn: 'opponent' }),
  'このクリーチャーが破壊された時、そのターン、相手がバトルゾーンにあるクリーチャーを選ぶ時、自分のクリーチャーは選ばれない。': on({ when: 'onDestroyed', effects: [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: { owner: 'self', filter: creature } } }] }),
};
