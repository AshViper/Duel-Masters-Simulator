// DM-26〜32 で手動が残っていた公式カードの文（BUILT_IN_LINE_DEFS に混ぜる）。部品は officialRestX.ts。
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Civilization, Condition, EffectDef, Keywords, TargetSpec } from './types';
import { statics, on, enter, cast, count, creature, foe, mine, mv, that, may, when, one, own, SELF, EVENT, topToShield } from './officialRestX';

const evo: CardFilter = { ...creature, evolution: true };
const gear: CardFilter = { typeLabelIncludes: 'クロスギア' };
const linked: Condition = { type: 'godLinked' };
const haveEvo = count({ zone: 'battle', filter: evo }, '>=', 1);
const equipped = { owner: 'self' as const, equipped: true };
const all = (filter: CardFilter = creature) => ({ owner: 'self' as const, filter });
const draw = (n: number, upTo = false): EffectDef => ({ type: 'draw', count: n, ...(upTo ? { upTo } : {}) });
const perChosen = (...effects: EffectDef[]): EffectDef => ({ type: 'repeat', per: 'chosen', unit: 1, effects });
const janken = (win: EffectDef[], lose?: EffectDef[]): EffectDef => ({ type: 'janken', win, ...(lose ? { lose } : {}) });
const threw = (jankenHand: 0 | 1 | 2, ...effects: EffectDef[]): LineDef => on({ when: 'onFoeJanken', jankenHand, effects });
/** 相手が自分で手札を1枚選んで捨てる */
const foeDiscard: EffectDef = mv({ owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, 'graveyard');
/** シールド・プラス：山札の上から1枚目を自分のシールドの下に置く */
const shieldPlus: EffectDef = { type: 'underShield', target: { owner: 'self', zone: 'shield', count: 1 } };
const shuffle: EffectDef = { type: 'shuffleDeck' };
const search = (filter: CardFilter, n: number, to: 'hand' | 'battle'): EffectDef => mv({ owner: 'self', zone: 'deck', count: n, upTo: true, filter }, to);
/** 「バトルゾーンに〜を出した時」（召喚・効果を問わない）と唱えた時 */
const tapMana = (civilization: Civilization): EffectDef => ({ type: 'tap', target: mine('mana', 1, { civilization, untapped: true }) });
const haveUntapped = (civilization: Civilization) => count({ zone: 'mana', filter: { civilization, untapped: true } }, '>=', 1);
const tapEach = (civs: Civilization[], ...effects: EffectDef[]): EffectDef => when({ type: 'and', conditions: civs.map(haveUntapped) }, [may(...civs.map(tapMana), ...effects)]);
const bounceFoe = (n: number) => mv({ ...foe(n, creature), upTo: n > 1 }, 'hand');
const tapFoe = (n: number): EffectDef => ({ type: 'tap', target: { ...foe(n, creature), upTo: n > 1 } });
const searchSmall = (n: number): EffectDef[] => [search({ ...creature, maxCost: 3 }, n, 'hand'), shuffle];
const revive: EffectDef = mv({ owner: 'self', zone: 'graveyard', count: 1, filter: { ...creature, excludeSelf: true } }, 'hand');
const reload: EffectDef[] = [mv({ owner: 'self', zone: 'hand', count: 'all' }, 'graveyard'), perChosen(draw(1))];
const lost = (label: string, a: EffectDef[], b: string, c: EffectDef[]): LineDef => on({ when: 'onDestroyed', effects: [one([label, a], [b, c])] });
const gearCannotHit = statics({ type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: SELF, condition: { type: 'not', condition: { type: 'crossed' } } });
const summonedEvo = (...effects: EffectDef[]): LineDef => on({ when: 'onOtherSummon', who: 'self', filter: evo, condition: { type: 'entry', summoned: true }, effects });
const leftEvoBase: LineDef = on({ when: 'onDestroyed', effects: [mv({ owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { wasUnderSource: true } }, 'battle')] });
const whileShields = (n: number, op: '<=' | '>=' | '==') => count({ zone: 'shield' }, op, n);
const grant = (target: TargetSpec | 'self', keywords: Keywords, more: Partial<Extract<EffectDef, { type: 'grantKeyword' }>> = {}): EffectDef => ({ type: 'grantKeyword', target, keywords, ...more });
const pump = (target: TargetSpec | 'self', amount: number): EffectDef => ({ type: 'powerMod', target, amount });
const chosen = that('battle');

export const REST_DM26: LineDefs = {
  // ── DM-26 ──
  '相手は、多色以外のクリーチャーをバトルゾーンに出す時、バトルゾーンに出すかわりに墓地に置く。': statics({ type: 'enterInstead', who: 'opponent', filter: { ...creature, not: { multicolor: true } }, to: 'graveyard' }),
  'メテオバーン-自分の進化ではない多色クリーチャーを召喚した時、このクリーチャーの下にあるカードを１枚墓地に置いてもよい。': on({
    when: 'onOtherSummon',
    who: 'self',
    filter: { ...creature, multicolor: true, nonEvolution: true },
    condition: { type: 'entry', summoned: true },
    effects: [may({ type: 'discardUnder', count: 1 }, when({ type: 'chosenMatches', filter: creature }, [search({ ...creature, sameNameAsChosen: true }, 1, 'battle'), shuffle]))],
  }),
  'そうした場合、自分の山札を見る。その中から、墓地に置いたクリーチャーと同じ名前のクリーチャーを１体選び、バトルゾーンに出してもよい。その後、山札をシャッフルする。': {},
  '自分の自然のクリーチャーは、それよりパワーの小さいクリーチャーにブロックされない。': statics({ type: 'grantKeyword', keywords: { unblockableByLowerPower: true }, appliesTo: all({ ...creature, civilization: 'nature' }) }),
  'このクリーチャーがリンクしていて、自分の「ブロッカー」を持つクリーチャーが破壊される時、そのクリーチャーを墓地に置くかわりに手札に戻してもよい。': {
    replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: { hasKeyword: 'blocker' }, instead: 'toHand', optional: true, condition: linked }],
  },
  'このクリーチャーは、バトルゾーンにある自分の多色クリーチャー１体につき「パワーアタッカー+5000」を得る。': statics({
    type: 'powerMod', amount: 5000, appliesTo: SELF, attackingOnly: true, perCount: { who: 'self', zone: 'battle', filter: { ...creature, multicolor: true } },
  }),
  'このターンの終わりに、バトルゾーンでタップされているクリーチャー１体につきカードを１枚引いてもよい。': cast({
    type: 'atTurnEnd', effects: [{ type: 'repeat', per: { who: 'any', zone: 'battle', filter: { ...creature, tapped: true } }, unit: 1, effects: [draw(1, true)] }],
  }),
  'このクリーチャーがリンクしていてバトルに勝った時、このクリーチャーをアンタップしてもよい。': on({ when: 'onBattleWin', condition: linked, optional: true, effects: [{ type: 'selfAction', action: 'untap' }] }),
  '多色呪文が唱えられた時、または、他の多色クリーチャーがバトルゾーンに出た時、カードを１枚引いてもよい。': on(
    { when: 'onSpellCast', who: 'any', filter: { multicolor: true }, optional: true, effects: [draw(1)] },
    { when: 'onOtherSummon', who: 'any', filter: { ...creature, multicolor: true }, optional: true, effects: [draw(1)] },
  ),
  '自分のターンのはじめに、自分のマナゾーンのカードを３枚タップしてもよい。タップしたカードがすべて光のカードであれば、そのターンの終わりにこのクリーチャーをアンタップする。すべて火のカードであれば、このクリーチャーはそのターン、タップされていないクリーチャーを攻撃できる。すべて自然のカードであれば、そのターン、このクリーチャーのパワーは+4000される。': on({
    when: 'onTurnStart',
    who: 'self',
    condition: count({ zone: 'mana', filter: { untapped: true } }, '>=', 3),
    effects: [may(
      { type: 'tap', target: mine('mana', 3, { untapped: true }) },
      when({ type: 'chosenMatches', filter: { civilization: 'light' } }, [{ type: 'atTurnEnd', effects: [{ type: 'selfAction', action: 'untap' }] }]),
      when({ type: 'chosenMatches', filter: { civilization: 'fire' } }, [grant('self', { attackUntapped: true })]),
      when({ type: 'chosenMatches', filter: { civilization: 'nature' } }, [pump('self', 4000)]),
    )],
  }),
  'このクリーチャーをバトルゾーンに出した時、相手とジャンケンして勝敗を決める。自分が勝った場合、３枚までカードを引いてもよい。自分が負けた場合、自分の手札を１枚捨てる。': enter(
    janken([draw(3, true)], [mv(mine('hand', 1), 'graveyard')]),
  ),
  'このターン、バトルゾーンにある自分の光のクリーチャーと水のクリーチャーすべてのパワーは、相手のマナゾーンでタップされているカード１枚につき+1000される。': enter({
    type: 'turnStatic',
    static: { type: 'powerMod', amount: 1000, appliesTo: all({ ...creature, civilizations: ['light', 'water'] }), perCount: { who: 'opponent', zone: 'mana', filter: { tapped: true } } },
  }),
  'このクリーチャーをバトルゾーンに出した時、そのターン、バトルゾーンでタップされているクリーチャーすべてのパワーは-3000される。 (パワー０以下のクリーチャーは破壊される)': enter(
    pump({ owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, tapped: true } }, -3000),
  ),
  '自分のマナゾーンにカードを置いた時、バトルゾーンにある相手のクリーチャーを１体選びタップしてもよい。': on({ when: 'onManaPut', who: 'self', effects: [{ type: 'tap', target: { ...foe(1, creature), upTo: true } }] }),
  '相手は、自分自身のマナゾーンからカードを２枚選んで墓地に置いてもよい。相手がそうしなければ、バトルゾーンにある相手のクリーチャーを１体破壊する。': cast(
    when({ type: 'compare', left: { who: 'opponent', zone: 'mana' }, op: '>=', right: 2 },
      [{ type: 'chooseOne', chooser: 'opponent', options: [
        { label: '相手はマナを2枚墓地に置く', effects: [mv({ owner: 'opponent', zone: 'mana', count: 2, chooser: 'owner' }, 'graveyard')] },
        { label: '相手のクリーチャーを1体破壊する', effects: [{ type: 'destroy', target: foe(1, creature) }] },
      ] }],
      [{ type: 'destroy', target: foe(1, creature) }]),
  ),
  'このクリーチャーが破壊された時、次のうちのいずれかを行ってもよい。バトルゾーンにある相手のクリーチャーを２体まで選んでタップする。 または、バトルゾーンにある相手のクリーチャーを２体まで選んで持ち主の手札に戻す。または、自分の山札からコストが３以下のクリーチャーを２体まで選んで相手に見せてから手札に加え、その後山札をシャッフルする。': on({
    when: 'onDestroyed', optional: true, effects: [one(['相手を2体までタップ', [tapFoe(2)]], ['相手を2体まで手札に戻す', [bounceFoe(2)]], ['山札からコスト3以下を2体まで手札に', searchSmall(2)])],
  }),
  'バトルゾーンにある相手のクリーチャーを１体選び、持ち主の手札に戻す。その後、相手の手札を１枚見ないで選び、捨てさせる。その捨てたカードが手札に戻されたクリーチャーと同じ名前のカードであれば、相手のシールドを１枚選び、持ち主の墓地に置く。': cast(
    bounceFoe(1),
    { type: 'discardRandom', count: 1, sameNameThen: [mv({ owner: 'opponent', zone: 'shield', count: 1 }, 'graveyard')] },
  ),
  'このクリーチャーが攻撃する時、自分のマナゾーンにあるタップされていない闇、火、自然のカードを１枚ずつタップしてもよい。そうした場合、各プレイヤーは自分自身のシールドを１枚選び、持ち主のマナゾーンに置く。': on({
    when: 'onAttack',
    effects: [tapEach(['darkness', 'fire', 'nature'], mv(mine('shield', 1), 'mana'), mv({ owner: 'opponent', zone: 'shield', count: 1, chooser: 'owner' }, 'mana'))],
  }),
  '自分のシールドを１枚見る。そのカードを自分の手札に加えてもよい。そうした場合、自分の山札の上から１枚目を裏向きにしてシールドに加える。(ただし、こうして手札に加えられたシールドの「S・トリガー」能力は使えない)そのカードを手札に加えなかった場合、カードを１枚引く。': cast(
    { type: 'choose', target: mine('shield', 1), reveal: true },
    { type: 'optional', effects: [mv(that('shield'), 'hand'), topToShield], otherwise: [draw(1)] },
  ),
  'このクリーチャーが破壊された時、バトルゾーンにある相手のクリーチャーを１体選んでタップするか、他のクリーチャーを１体、自分の墓地から手札に戻す。': lost('相手を1体タップ', [tapFoe(1)], '墓地から1体戻す', [revive]),
  'このクリーチャーが破壊された時、バトルゾーンにある相手のクリーチャーを１体選んでタップするか、自分の手札をすべて捨て、同じ枚数のカードを引く。': lost('相手を1体タップ', [tapFoe(1)], '手札を捨てて同じ枚数引く', reload),
  'このクリーチャーが破壊された時、バトルゾーンにある相手のクリーチャーを１体選んで持ち主の手札に戻すか、自分の手札をすべて捨て、同じ枚数のカードを引く。': lost('相手を1体手札に戻す', [bounceFoe(1)], '手札を捨てて同じ枚数引く', reload),
  'このクリーチャーが破壊された時、バトルゾーンにある相手のクリーチャーを１体選んで持ち主の手札に戻すか、自分の山札からコスト３以下のクリーチャーを１体選び相手に見せてから手札に加え、その後山札をシャッフルする。': lost('相手を1体手札に戻す', [bounceFoe(1)], '山札からコスト3以下を手札に', searchSmall(1)),
  'このクリーチャーが破壊された時、自分の他のクリーチャーを１体墓地から手札に戻すか、自分の山札からコスト３以下のクリーチャーを１体選んで相手に見せてから手札に加え、その後山札をシャッフルする。': lost('墓地から1体戻す', [revive], '山札からコスト3以下を手札に', searchSmall(1)),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある自分のクリーチャーを１体選ぶ。そのターン、そのクリーチャーはシールドをさらに１枚ブレイクする。': enter(
    { type: 'choose', target: own(1) }, grant(chosen, { extraBreak: 1 }),
  ),
  'このクリーチャーが攻撃する時、その攻撃の終わりまで、このクリーチャーは「W・ブレイカー」を得てもよい。そうした場合、その攻撃の後、このクリーチャーを破壊する。': on({
    when: 'onAttack', optional: true, effects: [grant('self', { breaker: 2 }, { thisAttack: true }), { type: 'afterAttack', effects: [{ type: 'selfAction', action: 'destroy' }] }],
  }),

  // ── DM-27 ──
  '自分の手札に加えられるシールドはすべて「S・トリガー」を得る。': statics({ type: 'shieldTriggerGrant', filter: {}, allSides: true }),
  'このクリーチャーがバトルゾーンを離れる時、このクリーチャーを墓地に置くかわりに自分の墓地またはマナゾーンから火のクリーチャーを好きな数、手札に戻してもよい。その後、このクリーチャーを山札に戻し、シャッフルする。': {
    replacements: [{ event: 'leaveBattle', subject: 'self', onlyTo: 'graveyard', instead: 'toDeckShuffle', optional: true, then: [mv({ owner: 'self', zone: 'graveyard', extraZones: ['mana'], count: 99, upTo: true, filter: { ...creature, civilization: 'fire' } }, 'hand')] }],
  },
  '文明ブレイカー(このクリーチャーは、自分のマナゾーンにある文明ひとつにつき１枚、シールドをブレイクする)': {
    keywords: { lessBreak: 1 },
    statics: [{ type: 'breakerBonus', amount: 1, unit: 1, perCount: { who: 'self', zone: 'mana', distinctCivs: true } }],
  },
  'このクリーチャーをバトルゾーンに出した時、相手の手札のほうが自分より多い場合、同じ枚数になるようにカードを引いてもよい。': enter(may({
    type: 'repeat', per: { who: 'opponent', zone: 'hand' }, unit: 1,
    effects: [when({ type: 'compare', left: { who: 'self', zone: 'hand' }, op: '<', right: { who: 'opponent', zone: 'hand' } }, [draw(1)])],
  })),
  'このクリーチャーをバトルゾーンに出した時、相手のタップされているクリーチャー１体を破壊するか、このクリーチャーが相手のシールドを１枚ブレイクする。': enter(
    one(['タップしている相手を破壊', [{ type: 'destroy', target: foe(1, { ...creature, tapped: true }) }]], ['シールドを1枚ブレイク', [{ type: 'breakShields', count: 1 }]]),
  ),
  'このクリーチャーが攻撃する時、自分のマナゾーンにある光、水、闇、火、自然のカードをそれぞれ１枚ずつタップしてもよい。そうした場合、バトルゾーンにある相手のクリーチャーをすべてタップし、相手のシールドを１枚選んで墓地に置く。(まず何を攻撃するか選んでから、タップするクリーチャーを選ぶ)': on({
    when: 'onAttack',
    effects: [tapEach(['light', 'water', 'darkness', 'fire', 'nature'], { type: 'tap', target: foe('all', creature) }, mv({ owner: 'opponent', zone: 'shield', count: 1 }, 'graveyard'))],
  }),
  '自分のマナゾーンにある文明の数以下のコストを持つ自分のクリーチャーが破壊される 時、このクリーチャーをかわりに破壊してもよい。': {
    replacements: [{ event: 'destroyed', subject: 'otherOwn', filter: { maxCostCount: { who: 'self', zone: 'mana', distinctCivs: true } }, instead: 'destroySelf', optional: true }],
  },
  'このクリーチャーをバトルゾーンに出した時、自分のマナゾーンにある文明ひとつにつき、自分の山札の上からカードを１枚、見てもよい。その中から１枚を自分の手札に加え、残りをすべて好きな順序で山札の一番下に戻す。': enter(may({
    type: 'lookAtTop', count: 0, countOf: { who: 'self', zone: 'mana', distinctCivs: true }, pickCount: 1, pickTo: 'hand', mustPick: true, restTo: 'deckBottom',
  })),
  '相手は自分自身の手札を１枚選んで捨てる。そのカードの文明と同じ文明のカードが自分のマナゾーンに１枚でもあれば、相手は自分自身のマナゾーンからカードを１枚選び、墓地に置く。': cast(
    foeDiscard,
    when({ type: 'compare', left: { who: 'self', zone: 'mana', filter: { civOfChosen: true } }, op: '>=', right: 1 }, [mv({ owner: 'opponent', zone: 'mana', count: 1, chooser: 'owner' }, 'graveyard')]),
  ),
  'このクリーチャーをバトルゾーンに出した時、自分の山札を見る。その中から、自分のマナゾーンにある文明の数以下のコストを持つクリーチャーを１体選び、相手に見せてから自分の手札に加えてもよい。その後、山札をシャッフルする。': enter(
    search({ ...creature, maxCostCount: { who: 'self', zone: 'mana', distinctCivs: true } }, 1, 'hand'), shuffle,
  ),
  '自分の呪文を唱える時、支払うコストを１少なくしてもよい。ただし、コストは１より少なくならない。': statics({ type: 'costMod', amount: -1, appliesTo: { owner: 'self', filter: { cardType: 'spell' } } }),
  '自分のマナゾーンにある文明の数が、相手のより多い場合、呪文を１枚、自分の墓地から手札に戻してもよい。': cast(
    when({ type: 'compare', left: { who: 'self', zone: 'mana', distinctCivs: true }, op: '>', right: { who: 'opponent', zone: 'mana', distinctCivs: true } },
      [mv({ owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { cardType: 'spell' } }, 'hand')]),
  ),
  'このクリーチャーをバトルゾーンに出した時、自分のマナゾーンにある文明ひとつにつき、カードを１枚引いてもよい。その後、引いたカードと同じ枚数の手札を、好きな順序で自分の山札の一番下に置く。': enter({ type: 'drawPerManaCivThenBottom' }),
  '相手のタップされていないクリーチャーを１体破壊する。そのクリーチャーの文明と同じ文明のカードが自分のマナゾーンに１枚でもあれば、カードを１枚引いてもよい。': cast(
    { type: 'destroy', target: foe(1, { ...creature, untapped: true }) },
    when({ type: 'compare', left: { who: 'self', zone: 'mana', filter: { civOfChosen: true } }, op: '>=', right: 1 }, [draw(1, true)]),
  ),
  '自分のマナゾーンにすべての文明が揃っていれば、相手のパワー3000以下のクリーチャーをもう１体、破壊する。': cast(
    when({ type: 'civsInBattle', min: 5, manaOf: 'self' }, [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 3000 }) }]),
  ),
  '相手は、このクリーチャーがブレイクするシールドの「S・トリガー」を使えない。': { keywords: { breakNoTrigger: true } },

  // ── DM-28 ──
  '自分のターンのはじめに、相手はバトルゾーンまたはマナゾーンにある自分自身のカードを１枚選び、墓地に置く。': on({
    when: 'onTurnStart', who: 'self', effects: [mv({ owner: 'opponent', zone: 'battle', extraZones: ['mana'], count: 1, chooser: 'owner' }, 'graveyard')],
  }),
  'このターン、自分のマナゾーンから１枚でもカードが離れていれば、このクリーチャーのパワーは+7000され、「T・ブレイカー」を得る。': statics(
    { type: 'powerMod', amount: 7000, appliesTo: SELF, condition: { type: 'manaLeftThisTurn' } },
    { type: 'grantKeyword', keywords: { breaker: 3 }, appliesTo: SELF, condition: { type: 'manaLeftThisTurn' } },
  ),
  'ターン中に自分のマナゾーンからカードが１枚でも離れていれば、そのターンの終わりに、自分の山札の上から１枚目をマナゾーンに置いてもよい。': on({
    when: 'onTurnEnd', who: 'any', condition: { type: 'manaLeftThisTurn' }, optional: true, effects: [{ type: 'deckTopTo', count: 1, to: 'mana' }],
  }),
  '自分の他の、《聖帝リオン・ザード》以外のクリーチャーが相手プレイヤーを攻撃する時、このクリーチャーをアンタップしてもよい。': on({
    when: 'onOtherAttackPlayer', who: 'self', filter: { not: { nameIncludes: '聖帝リオン・ザード' } }, optional: true, effects: [{ type: 'selfAction', action: 'untap' }],
  }),
  'これをクロスしたクリーチャーは、種族にアーマード・ドラゴンとサムライを追加し、パワーが+2000され、名前に《ボルメテウス・武者・ドラゴン》を追加する。': statics(
    { type: 'addRace', equipped: true, race: 'アーマード・ドラゴン' },
    { type: 'addRace', equipped: true, race: 'サムライ' },
    { type: 'powerMod', amount: 2000, appliesTo: equipped },
    { type: 'grantKeyword', keywords: { alsoName: 'ボルメテウス・武者・ドラゴン' }, appliesTo: equipped },
  ),
  'このカードがどのクリーチャーにもクロスされていない時、相手の呪文を唱えるコストは１多くなる。': statics({
    type: 'costMod', amount: 1, appliesTo: { owner: 'opponent', filter: { cardType: 'spell' } }, condition: { type: 'not', condition: { type: 'gearAttached' } },
  }),
  '呪文の効果で相手がバトルゾーンのクリーチャーを選ぶ時、相手はこのカードをクロスしたクリーチャーを選ぶことはできない。': statics({ type: 'grantKeyword', keywords: { untargetableBySpellCost: 999 }, appliesTo: equipped }),
  'シールド・プラス-このクリーチャーが攻撃する時、自分の山札の上から１枚目を裏向きのまま、自分のシールドいずれかの下に置いてもよい。(こうして重ねたカードの束を１枚のシールドとみなす)': on({ when: 'onAttack', optional: true, effects: [shieldPlus] }),
  'このクリーチャーが破壊される時、このクリーチャーを墓地に置くかわりに自分のシールドを１枚選び、手札に加えてもよい。ただし、その「S・トリガー」は使えない。': {
    replacements: [{ event: 'destroyed', subject: 'self', instead: 'escape', optional: true }],
  },
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある相手のタップされているクリーチャーを１体選ぶ。次の相手のターンのはじめに、そのクリーチャーはアンタップされない。': enter(
    { type: 'skipNextUntap', target: foe(1, { ...creature, tapped: true }) },
  ),
  'シールド・プラスー自分の山札の上から１枚目を裏向きのまま、自分のシールドいずれかの下に置く。(こうして重ねたカードの束を１枚のシールドとみなす)': cast(shieldPlus),
  '相手のターン中に、このクリーチャーが自分の手札から捨てられる時、墓地に置くかわりにバトルゾーンに出してもよい。': { keywords: { discardToBattle: 'may' } },
  '自分が呪文を唱えた時、バトルゾーンにある進化以外のカードを１枚、持ち主の手札に戻してもよい。': on({
    when: 'onSpellCast', who: 'self', effects: [mv({ owner: 'any', zone: 'battle', count: 1, upTo: true, element: true, filter: { nonEvolution: true } }, 'hand')],
  }),
  'バトルゾーンにある自分の、「シールド・フォース」能力を持つクリーチャー１体につき１枚、カードを引く。': cast({
    type: 'repeat', per: { who: 'self', zone: 'battle', filter: { ...creature, textIncludes: 'シールド・フォース' } }, unit: 1, effects: [draw(1)],
  }),
  'バトルゾーンにある他のクリーチャーがアンタップする時、そのクリーチャーを破壊する。': on({ when: 'onOtherUntap', who: 'any', effects: [{ type: 'destroy', target: EVENT }] }),
  '自分のシールドが３枚以下の時、このクリーチャーのパワーは+3000され、「W・ブレイカー」を得る。': statics(
    { type: 'powerMod', amount: 3000, appliesTo: SELF, condition: whileShields(3, '<=') },
    { type: 'grantKeyword', keywords: { breaker: 2 }, appliesTo: SELF, condition: whileShields(3, '<=') },
  ),
  '相手のシールドが４枚以上の時、相手は自分自身の「S・トリガー」を使えない。': statics({
    type: 'noShieldTrigger', who: 'opponent', condition: { type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '>=', right: 4 },
  }),
  'このクリーチャーが攻撃された時または相手によって選ばれた時、このクリーチャーよりパワーが小さい相手のクリーチャーを１体破壊する。': on(
    { when: 'onAttacked', effects: [{ type: 'destroy', target: foe(1, { ...creature, ltSourcePower: true }) }] },
    { when: 'onTargeted', effects: [{ type: 'destroy', target: foe(1, { ...creature, ltSourcePower: true }) }] },
  ),
  '「スピードアタッカー」を持つ自分のクリーチャーすべてのパワーは+2000され、シールドをさらに１枚ブレイクする。': statics(
    { type: 'powerMod', amount: 2000, appliesTo: all({ ...creature, hasKeyword: 'speedAttacker' }) },
    { type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: all({ ...creature, hasKeyword: 'speedAttacker' }) },
  ),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある自分のクリーチャーを１体選び、それ以外の自分のクリーチャーをすべてマナゾーンに置く。その後、相手はバトルゾーンにある自分自身のクリーチャーを１体選び、それ以外の自分自身のクリーチャーをすべて持ち主のマナゾーンに置く。': enter(
    { type: 'choose', target: own(1) },
    mv({ ...own('all'), exceptChosen: true }, 'mana'),
    { type: 'choose', target: { ...foe(1, creature), chooser: 'owner' } },
    mv({ ...foe('all', creature), exceptChosen: true }, 'mana'),
  ),
  'このクリーチャーは、シールドをさらに１枚ブレイクする。': { keywords: { extraBreak: 1 } },
  'このクリーチャーがリンクしている時、このクリーチャーにクロスギアをコストを支払わずにクロスしてもよい。': statics({ type: 'freeCross', onlySelf: true, condition: linked }),
  'このクリーチャーのパワーは+3000され、「W・ブレイカー」を得る。': statics(
    { type: 'powerMod', amount: 3000, appliesTo: SELF },
    { type: 'grantKeyword', keywords: { breaker: 2 }, appliesTo: SELF },
  ),
  'このクリーチャーをバトルゾーンに出した時、自分の山札を見てもよい。その中からナイトを１枚選び、相手に見せてから手札に加える。その後、山札をシャッフルする。': enter(may(search({ race: 'ナイト' }, 1, 'hand'), shuffle)),
  'このクリーチャーがリンクしていて、相手が自分のクリーチャーを選ぶ時、このクリーチャーを選ぶことはできない。(ただし、このクリーチャーを攻撃またはブロックしてもよい)': statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: SELF, condition: linked }),
  'バトルゾーンにあるクリーチャー１体またはクロスギア１枚を選び、持ち主の手札に戻す。': cast(mv({ owner: 'any', zone: 'battle', count: 1, element: true, filter: { anyOf: [creature, gear] } }, 'hand')),
  'これをクロスしたクリーチャーがバトルする時、カードを１枚引いてもよい。': on({ when: 'onBattle', viaEquip: true, effects: [draw(1, true)] }),
  'このクリーチャーは、このターンに自分が唱えた呪文１枚につき、シールドをさらに１枚ブレイクする。': statics({ type: 'breakerBonus', amount: 1, unit: 1, perCount: { who: 'self', zone: 'graveyard', otherSpellsThisTurn: true } }),
  '相手とジャンケンで勝敗を決める。自分が勝った場合、バトルゾーンにある相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーは-3000される。(パワーが０以下のクリーチャーは破壊される)': enter(janken([pump(foe(1, creature), -3000)])),
  '相手がジャンケンで「パー」を出した時、相手は自分自身の手札を１枚選び、捨てる。': threw(2, foeDiscard),
  'このクリーチャーがバトルする時、相手とジャンケンして勝敗を決める。自分が勝った場合、そのターン、このクリーチャーのパワーは+5000される。': on({ when: 'onBattle', effects: [janken([pump('self', 5000)])] }),
  '相手がジャンケンで「グー」を出した時、相手は自分自身のマナゾーンからカードを１枚選び、墓地に置く。': threw(0, mv({ owner: 'opponent', zone: 'mana', count: 1, chooser: 'owner' }, 'graveyard')),
  'シールド・プラス-このクリーチャーが破壊された時、自分の山札の上から１枚目を裏向きのまま、自分のシールドいずれかの下に置いてもよい。(こうして重ねたカードの束を１枚のシールドとみなす)': on({ when: 'onDestroyed', optional: true, effects: [shieldPlus] }),
  '相手が自分のクリーチャーを攻撃する時、その攻撃の終わりまで、このクリーチャーは「ブロッカー」を得る。': on({
    when: 'onOtherAttack', who: 'opponent', condition: { type: 'not', condition: { type: 'attackingPlayer' } }, effects: [grant('self', { blocker: true }, { thisAttack: true })],
  }),
  '自分の他のクリーチャーをバトルゾーンに出した時、いずれかのプレイヤーの山札の上から１枚目を見る。その後、そのカードを持ち主の山札の一番下に置いてもよい。': on({
    when: 'onOtherSummon', who: 'self', filter: creature,
    effects: [one(
      ['自分の山札を見る', [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'deckBottom', restTo: 'top' }]],
      ['相手の山札を見る', [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'deckBottom', restTo: 'top', deckOf: 'opponent' }]],
    )],
  }),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにあるサムライまたはクロスギアを１枚、持ち主の山札の一番下に戻してもよい。': enter(
    mv({ owner: 'any', zone: 'battle', count: 1, upTo: true, element: true, filter: { anyOf: [{ race: 'サムライ' }, gear] } }, 'deckBottom'),
  ),
  '相手のパワー2000以下のクリーチャーを１体破壊するか、バトルゾーンにある相手のクロスギアを１枚選んで持ち主の墓地に置く。': cast(
    one(['パワー2000以下を破壊', [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 2000 }) }]], ['クロスギアを墓地へ', [mv({ ...foe(1, gear), element: true }, 'graveyard')]]),
  ),
  'このクリーチャーが攻撃する時、相手とジャンケンで勝敗を決めてもよい。自分が勝った場合、バトルゾーンにある相手のパワー5000以下のクリーチャーを１体選び、持ち主のマナゾーンに置く。': on({
    when: 'onAttack', optional: true, effects: [janken([mv(foe(1, { ...creature, maxPower: 5000 }), 'mana')])],
  }),
  '相手がジャンケンで「チョキ」を出した時、自分の山札の上から１枚目を自分のマナゾーンに置いてもよい。': threw(1, may({ type: 'deckTopTo', count: 1, to: 'mana' })),

  'これをクロスしたクリーチャーのパワーは、そのクリーチャーのコストの数だけ+1000され、それよりパワーの小さいクリーチャーにブロックされない。': statics(
    { type: 'powerMod', amount: 1000, appliesTo: equipped, perCount: { who: 'self', zone: 'battle', filter: { hostOfSource: true }, sumCost: true } },
    { type: 'grantKeyword', keywords: { unblockableByLowerPower: true }, appliesTo: equipped },
  ),

  // ── DM-29 ──
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある他のクリーチャーを１体選び、持ち主の山札の一番下に置く。その持ち主は、自分自身の山札の上から進化ではないクリーチャーが出るまでカードを表向きにし、出たクリーチャーをバトルゾーンに出して、残りのカードを好きな順序で山札の一番下に戻す。': enter(
    mv({ owner: 'any', zone: 'battle', count: 1, filter: { ...creature, excludeSelf: true } }, 'deckBottom'),
    { type: 'revealUntil', who: 'chosenOwner', filter: { ...creature, nonEvolution: true }, count: 1, to: 'battle', restTo: 'deckBottom' },
  ),
  'このクリーチャーまたは自分の他のクリーチャーをバトルゾーンに出した時、そのクリーチャーとパワーが同じ相手のクリーチャーを１体破壊する。': on(
    { when: 'onSummon', effects: [{ type: 'destroy', target: foe(1, { ...creature, relativeToSource: { stat: 'power', cmp: 'eq' } }) }] },
    { when: 'onOtherSummon', who: 'self', filter: creature, effects: [{ type: 'destroy', target: foe(1, { ...creature, subjectRel: { stat: 'power', cmp: 'eq' } }) }] },
  ),
  '自分が呪文を唱えた時、相手の手札を見てその中から自分が唱えた呪文とコストが同じ呪文を１枚選んでもよい。相手はそれを捨てる。': on({
    when: 'onSpellCast', who: 'self', effects: [mv({ owner: 'opponent', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'spell', subjectRel: { stat: 'cost', cmp: 'eq' } } }, 'graveyard')],
  }),
  'このクリーチャーが破壊される時、墓地に置くかわりに山札に入れてシャッフルする。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'toDeckShuffle' }] },
  '相手のクリーチャーは、攻撃１回につきシールドを１枚しかブレイクできない。': statics({ type: 'grantKeyword', keywords: { maxBreakPerAttack: 1 }, appliesTo: { owner: 'opponent', filter: creature } }),
  '次の自分のターンの終わりまで、自分の手札に加えるシールドはすべて「S・トリガー」を得る。': cast({ type: 'turnStatic', untilNextTurnEnd: true, static: { type: 'shieldTriggerGrant', filter: {}, allSides: true } }),
  'このクリーチャーをバトルゾーンに出した時、自分の手札から好きな枚数の呪文を見せてもよい。見せた呪文１枚につきカードを１枚、各プレイヤーは引いてもよい。': enter(
    { type: 'choose', target: mine('hand', 99, { cardType: 'spell' }, { upTo: true }), reveal: true },
    perChosen({ type: 'draw', count: 1, upTo: true, who: 'both' }),
  ),
  '各プレイヤーは、自分自身のターンのはじめに、カードを１枚引いてもよい。そうした場合、そのプレイヤーは手札を１枚捨てる。': on(
    { when: 'onTurnStart', who: 'self', optional: true, effects: [draw(1), mv(mine('hand', 1), 'graveyard')] },
    { when: 'onTurnStart', who: 'opponent', effects: [{ type: 'opponentMay', effects: [draw(1), mv(mine('hand', 1), 'graveyard')] }] },
  ),
  '自分のクリーチャーがブロックした時またはブロックされた時、自分の山札の上から１枚目を表向きにする。そのカードがナイトであれば、自分の手札に加えてもよい。': on(
    ...(['onBlock', 'onOtherBlock', 'onOwnBlocked'] as const).map((w) => ({
      when: w, who: 'self' as const, effects: [{ type: 'lookAtTop' as const, count: 1, pickCount: 1, pickFilter: { race: 'ナイト' }, pickTo: 'hand' as const, restTo: 'top' as const }],
    })),
  ),
  'このクリーチャーをバトルゾーンに出した時、相手とジャンケンで勝敗を決める。自分が勝った場合、コスト５以下のクリーチャーを１体、自分の墓地からバトルゾーンに出してもよい。': enter(
    janken([mv({ owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { ...creature, maxCost: 5 } }, 'battle')]),
  ),
  '相手がジャンケンで「パー」を出した時、コスト４以下のクリーチャーを１体、自分の墓地から手札に戻してもよい。': threw(2, mv({ owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { ...creature, maxCost: 4 } }, 'hand')),
  '自分のシールドが３枚または４枚の時、バトルゾーンにある自分のクリーチャーすべてのパワーは+2000される。自分のシールドが２枚以下の時、バトルゾーンにある自分のクリーチャーすべてのパワーは+4000される。': statics(
    { type: 'powerMod', amount: 2000, appliesTo: all(), condition: { type: 'and', conditions: [whileShields(3, '>='), whileShields(4, '<=')] } },
    { type: 'powerMod', amount: 4000, appliesTo: all(), condition: whileShields(2, '<=') },
  ),
  '相手のクリーチャーが攻撃する時、そのターンすでに自分のシールドが１枚でもブレイクされていれば、このクリーチャーをアンタップする。そのターン、このクリーチャーのパワーは+5000され、「ブロッカー」を得る。': on({
    when: 'onOtherAttack', who: 'opponent', condition: { type: 'shieldsBrokenThisTurn', who: 'self', min: 1 },
    effects: [{ type: 'selfAction', action: 'untap' }, pump('self', 5000), grant('self', { blocker: true })],
  }),
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目を見る。そのカードがクロスギアならバトルゾーンに出し、このクリーチャーをアンタップしてもよい。': on({
    when: 'onAttack', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: gear, pickTo: 'battle', mustPick: true, restTo: 'top' }, when({ type: 'not', condition: { type: 'didNot' } }, [may({ type: 'selfAction', action: 'untap' })])],
  }),
  '自分の他のシノビがバトルゾーンを離れる時、かわりに自分のクリーチャーを１体破壊してもよい。': {
    replacements: [{ event: 'leaveBattle', subject: 'otherOwn', filter: { race: 'シノビ' }, instead: 'destroyOther', optional: true }],
  },
  'このクリーチャーをバトルゾーンに出した時、相手とジャンケンで勝敗を決める。自分が勝った場合、そのターン、このクリーチャーは「スピードアタッカー」を得る。': enter(janken([grant('self', { speedAttacker: true })])),
  '相手がジャンケンで「グー」を出した時、相手のパワー2000以下のクリーチャーを１体破壊する。': threw(0, { type: 'destroy', target: foe(1, { ...creature, maxPower: 2000 }) }),
  'これをクロスしたクリーチャーは、「パワーアタッカー+3000」を得、タップされていないゴッドを攻撃できる。': statics({ type: 'grantKeyword', keywords: { powerAttacker: 3000, attackUntappedMatch: { race: 'ゴッド' } }, appliesTo: equipped }),
  'ゴッドとバトルする時、これをクロスしたクリーチャーのパワーは+12000される。': statics({ type: 'grantKeyword', keywords: { battlePowerVs: { race: 'ゴッド', amount: 12000 } }, appliesTo: equipped }),
  'このカードをバトルゾーンに置いた時、コストを支払わずにバトルゾーンにある自分のクリーチャー１体にクロスしてもよい。': enter(may({ type: 'crossSelf' })),
  'シールド・プラス-これをクロスしたクリーチャーが攻撃する時、自分の山札の上から１枚目を裏向きのまま、自分のシールドいずれかの下に置いてもよい。(こうして重ねたカードの束を１枚のシールドとみなす)': on({ when: 'onAttack', viaEquip: true, optional: true, effects: [shieldPlus] }),
  'これをクロスしたクリーチャーが攻撃する時、相手とジャンケンで勝敗を決める。自分が勝った場合、自分のマナゾーンにあるカードの枚数以下のコストを持つサムライを１体、自分のマナゾーンからバトルゾーンに出してもよい。': on({
    when: 'onAttack', viaEquip: true, effects: [janken([mv(mine('mana', 1, { ...creature, race: 'サムライ', maxCostCount: { who: 'self', zone: 'mana' } }, { upTo: true }), 'battle')])],
  }),
  '相手がジャンケンで「チョキ」を出した時、自分の山札の上から１枚目をマナゾーンに置いてもよい。': threw(1, may({ type: 'deckTopTo', count: 1, to: 'mana' })),
  'バトルゾーンにある自分のクリーチャーすべては、種族にナイトを追加する。': statics({ type: 'addRace', race: 'ナイト' }),
  'シールド・プラス-このクリーチャーが相手プレイヤーを攻撃してブロックされなかった時、自分の山札の上から１枚目を裏向きのまま、自分のシールドいずれかの下に置いてもよい。(こうして重ねたカードの束を１枚のシールドとみなす)': on({ when: 'onUnblocked', optional: true, effects: [shieldPlus] }),
  'バトルゾーンにある相手のクリーチャーを１体選ぶ。そのクリーチャーは、次のターン、可能であれば攻撃する。': enter(
    { type: 'choose', target: foe(1, creature) }, grant(chosen, { mustAttack: true }, { untilNextTurn: true }),
  ),
  'このクリーチャーをバトルゾーンに出した時、そのターン、次に唱える自分の呪文のコストを最大３少なくしてもよい。ただしコストは１より少なくならない。': enter({ type: 'nextUseDiscount', amount: 3, min: 1, spellOnly: true }),
  '自分の手札の枚数を数え、自分の山札の一番下に好きな順序で置く。その後、その枚数より１枚多くカードを引く。': cast(
    mv({ owner: 'self', zone: 'hand', count: 'all' }, 'deckBottom'), perChosen(draw(1)), draw(1),
  ),

  // ── DM-30 ──
  'このクリーチャーをバトルゾーンに出した時、自分の手札の枚数を数えてからすべて捨てる。その後、自分のシールドをすべて手札に加える。(ただし、その「S・トリガー」能力は使えない)その後、こうして捨てた手札１枚につき、自分の山札の上から１枚ずつ、裏向きのままシールドに加える。': enter(
    mv({ owner: 'self', zone: 'hand', count: 'all' }, 'graveyard'),
    { type: 'move', target: { owner: 'self', zone: 'shield', count: 'all' }, to: 'hand', keepChosen: true },
    perChosen(topToShield),
  ),
  'このクリーチャーをバトルゾーンに出した時、進化ではないサムライ・クリーチャーを２体まで、自分の手札からバトルゾーンに出してもよい。そのクリーチャーは「スピードアタッカー」を得る。そのターンの終わりに、そのクリーチャーを破壊する。': enter({
    type: 'move', target: mine('hand', 2, { ...creature, race: 'サムライ', nonEvolution: true }, { upTo: true }), to: 'battle', grant: { keywords: { speedAttacker: true } }, endOfTurn: 'destroy',
  }),
  'バトルゾーンにあるクリーチャーを２体選び、タップする。そのクリーチャー同士をバトルさせる。': cast(
    { type: 'choose', target: { owner: 'any', zone: 'battle', count: 2, filter: creature } },
    { type: 'tap', target: chosen },
    { type: 'fightEach' },
  ),
  '相手の墓地にあるクリーチャーと同じカード名の相手のクリーチャーを１体破壊する。': cast({ type: 'destroy', target: foe(1, { ...creature, nameInOwnerGrave: true }) }),
  'このクリーチャーを破壊して、自分の山札を見る。その中から《ボルバルザーク・紫電・ドラゴン》を１体選び、バトルゾーンに出してもよい。その後、山札をシャッフルする。': enter(
    { type: 'selfAction', action: 'destroy' }, search({ nameEquals: 'ボルバルザーク・紫電・ドラゴン' }, 1, 'battle'), shuffle,
  ),
  '相手のクリーチャーがこのクリーチャーを攻撃した時、このクリーチャーを破壊する。': on({ when: 'onAttacked', effects: [{ type: 'selfAction', action: 'destroy' }] }),
  'このクリーチャーをバトルゾーンに出した時、自分のシールドからカードを１枚相手に選ばせる。そのカードを見て、進化以外のクリーチャーであれば、バトルゾーンに出してもよい。': enter(
    { type: 'choose', target: mine('shield', 1, undefined, { chooser: 'opponent' }), reveal: true },
    when({ type: 'chosenMatches', filter: { ...creature, nonEvolution: true } }, [may(mv(that('shield'), 'battle'))]),
  ),
  'バトルゾーンにある自分の、「シールド・フォース」を持つクリーチャーを１体、自分の手札に戻す。その後、そのクリーチャーをバトルゾーンに出してもよい。': cast(
    mv(own(1, { ...creature, textIncludes: 'シールド・フォース' }), 'hand'), may(mv(that('hand'), 'battle')),
  ),
  '自分のターンのはじめに、相手はカードを１枚引いてもよい。その後、自分がカードを１枚引いてもよい。さらに、バトルゾーンに自分のサイバーロードが１体でもあれば、カードを１枚引いて、自分の手札を１枚山札の一番下に置いてもよい。': on({
    when: 'onTurnStart', who: 'self',
    effects: [
      { type: 'opponentMay', effects: [draw(1)] },
      draw(1, true),
      when(count({ zone: 'battle', filter: { ...creature, race: 'サイバーロード' } }, '>=', 1), [may(draw(1), mv(mine('hand', 1), 'deckBottom'))]),
    ],
  }),
  'このクリーチャーがタップされている時、クロスギアをクロスしている自分のクリーチャーはすべて、シールドをさらに１枚ブレイクする。': statics({ type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: all({ ...creature, crossed: true }), condition: { type: 'selfTapped' } }),
  'このターン、自分のクリーチャーがバトルに勝った後でしか、このクリーチャーは攻撃できない。': statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: SELF, condition: { type: 'not', condition: { type: 'wonBattleThisTurn', who: 'self' } } }),
  'このクリーチャーが破壊される時、このクリーチャーを墓地に置くかわりに、自分の手札から呪文を１枚捨ててもよい。': {
    replacements: [{ event: 'destroyed', subject: 'self', instead: 'payCards', pay: { from: 'hand', count: 1, filter: { cardType: 'spell' }, to: 'graveyard' }, optional: true }],
  },
  '自分の「ナイト・マジック」を持つ呪文を唱えるコストを１少なくしてもよい。ただし、コストは１より少なくならない。': statics({ type: 'costMod', amount: -1, appliesTo: { owner: 'self', filter: { cardType: 'spell', textIncludes: 'ナイト・マジック' } } }),
  'このターン、自分のクリーチャーがブロックされた時、このターンの終わりまでそのクリーチャーのパワーは+4000される。': cast({
    type: 'turnStatic', static: { type: 'turnGrant', appliesTo: all(), abilities: [{ when: 'onBlocked', effects: [pump('self', 4000)] }] },
  }),
  'このクリーチャーにクロスギアが１枚もクロスされていなければ、このクリーチャーは相手プレイヤーを攻撃できない。': gearCannotHit,
  'このターン、バトルゾーンにある自分のクリーチャー１体のパワーは+2000される。そのクリーチャーがこのターン、はじめてバトルに勝った時、そのクリーチャーをアンタップしてもよい。': cast(
    { type: 'choose', target: own(1) },
    pump(chosen, 2000),
    { type: 'turnStatic', static: { type: 'turnGrant', chosenOnly: true, appliesTo: all(), abilities: [{ when: 'onBattleWin', oncePerTurn: true, optional: true, effects: [{ type: 'selfAction', action: 'untap' }] }] } },
  ),

  // ── DM-31 ──
  'これをクロスしたクリーチャーは、自分のターンの終わりにアンタップされる。': on({ when: 'onTurnEnd', effects: [{ type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all', filter: { hostOfSource: true } } }] }),
  'これをクロスしたクリーチャーのパワーは、そのクリーチャーにクロスされているクロスギア１枚につき、+1000される。': statics({
    type: 'powerMod', amount: 1000, appliesTo: equipped, perCount: { who: 'self', zone: 'battle', withPermanents: true, filter: { crossedBesideSource: true } },
  }),
  '光以外のクリーチャーを召喚するコストは４多くなる。': statics({ type: 'costMod', amount: 4, appliesTo: { owner: 'any', filter: { ...creature, not: { civilization: 'light' } } } }),
  '自分のジャイアントはすべて、可能であればブロックされる。': statics({ type: 'grantKeyword', keywords: { mustBeBlocked: true }, appliesTo: all({ ...creature, race: 'ジャイアント' }) }),
  '自分のターン中、自分のジャイアントがバトルに勝った時、相手のシールドを１枚ブレイクする。': on(
    { when: 'onBattleWin', duringTurn: 'self', effects: [{ type: 'breakShields', count: 1 }] },
    { when: 'onOtherBattleWin', who: 'self', filter: { race: 'ジャイアント' }, duringTurn: 'self', effects: [{ type: 'breakShields', count: 1 }] },
  ),
  'ナイト流ジェネレート(このクリーチャーをバトルゾーンに出した時、自分の手札にある「ナイト・マジック」付き呪文を１枚、コストを支払わずに唱えてもよい)': enter({ type: 'playFromHandFree', filter: { cardType: 'spell', textIncludes: 'ナイト・マジック' } }),
  'このクリーチャーが攻撃する時、自分のマナゾーンにある「S・トリガー」付きの呪文を１枚、コストを支払わずに唱えてもよい。その後、クロスギアを１枚、自分のマナゾーンからバトルゾーンに出してもよい。': on({
    when: 'onAttack', effects: [{ type: 'playFromHandFree', zones: ['mana'], filter: { cardType: 'spell', hasKeyword: 'shieldTrigger' } }, mv(mine('mana', 1, gear, { upTo: true }), 'battle')],
  }),
  'このクリーチャーを自分のシールドゾーンから手札に加える時、バトルゾーンに自分のクロスギアがあれば、このクリーチャーは「S・トリガー」を得る。': { shieldTriggerIf: count({ zone: 'battle', withPermanents: true, filter: gear }, '>=', 1) },
  'これをクロスしたクリーチャーが攻撃する時、相手の手札が３枚以上あれば、相手はその中から１枚選んで捨てる。': on({
    when: 'onAttack', viaEquip: true, effects: [when({ type: 'compare', left: { who: 'opponent', zone: 'hand' }, op: '>=', right: 3 }, [foeDiscard])],
  }),
  '相手のクリーチャーを１体破壊する。そのクリーチャーがゴッドであれば、相手のクリーチャーをもう１体破壊してもよい。': cast(
    { type: 'destroy', target: foe(1, creature) },
    when({ type: 'chosenMatches', filter: { race: 'ゴッド' } }, [{ type: 'destroy', target: { ...foe(1, creature), upTo: true } }]),
  ),
  'このクリーチャーがバトルする時、自分の手札を裏向きにして相手に１枚選ばせ、見せてもよい。それがクリーチャーであれば、そのターンの終わりまで、そのパワーをこのクリーチャーのパワーに追加する。': on({
    when: 'onBattle', optional: true,
    effects: [
      { type: 'choose', target: mine('hand', 1, undefined, { chooser: 'opponent' }), reveal: true },
      when({ type: 'chosenMatches', filter: creature }, [{ type: 'powerMod', target: 'self', amount: 0, addChosenPower: true }]),
    ],
  }),
  'このターンの終わりまで、バトルゾーンにある自分のクリーチャーすべては「パワーアタッカー+3000」を得、シールドをさらに１枚ブレイクする。': cast(grant(own('all'), { powerAttacker: 3000, extraBreak: 1 })),
  'これをクロスしたクリーチャーが攻撃する時、そのターンの終わりまで、バトルゾーンにある自分のクリーチャーすべてのパワーは+2000され、バトルゾーンにある相手のクリーチャーすべてのパワーは-1000される。(パワー０以下のクリーチャーは破壊される)': on({
    when: 'onAttack', viaEquip: true, effects: [pump(own('all'), 2000), pump(foe('all', creature), -1000)],
  }),
  '自分がクロスギアをバトルゾーンに出した時、相手のパワー4000以下のクリーチャーを１体破壊する。': on({
    when: 'onOtherSummon', who: 'self', elements: true, filter: gear, effects: [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 4000 }) }],
  }),
  '自分が呪文を唱えた時、バトルゾーンにある相手の「ブロッカー」を持つクリーチャーを１体選ぶ。そのクリーチャーはこのターン、ブロックできない。': on({
    when: 'onSpellCast', who: 'self', effects: [{ type: 'choose', target: foe(1, { ...creature, hasKeyword: 'blocker' }) }, grant(chosen, { cannotBlock: true })],
  }),
  'このクリーチャーの召喚コストを、自分のマナゾーンにある呪文１枚につき、１少なくしてもよい。ただし、コストは１より少なくならない。': { selfCost: { amount: 1, per: { who: 'self', zone: 'mana', filter: { cardType: 'spell' } }, unit: 1, min: 1 } },
  'このクリーチャーをバトルゾーンに出した時、自分の手札からサムライまたはクロスギアを１枚選び、見せる。そうしない場合、このクリーチャーを破壊する。': enter(
    when(count({ zone: 'hand', filter: { anyOf: [{ race: 'サムライ' }, gear] } }, '>=', 1),
      [{ type: 'optional', effects: [{ type: 'choose', target: mine('hand', 1, { anyOf: [{ race: 'サムライ' }, gear] }), reveal: true }], otherwise: [{ type: 'selfAction', action: 'destroy' }] }],
      [{ type: 'selfAction', action: 'destroy' }]),
  ),
  '自分のサムライ・クリーチャーが破壊された時、自分のシールドゾーンからカードを１枚相手に選ばせ、そのカードを表向きにする。それが進化ではないサムライであれば、バトルゾーンに出してもよい。それ以外の場合、そのカードを墓地に置いてもよい。そうした場合、自分の山札の上から１枚目を裏向きのままシールドに加える。': on({
    when: 'onOtherDestroyed', who: 'self', filter: { ...creature, race: 'サムライ' },
    effects: [
      { type: 'choose', target: mine('shield', 1, undefined, { chooser: 'opponent' }), reveal: true },
      { type: 'flipShieldFace', target: that('shield') },
      when({ type: 'chosenMatches', filter: { ...creature, nonEvolution: true, race: 'サムライ' } },
        [may(mv(that('shield'), 'battle'))],
        [may(mv(that('shield'), 'graveyard'), topToShield)]),
    ],
  }),
  'このクリーチャーが攻撃する時、自分のクロスギアを１枚、バトルゾーンから墓地に置いてもよい。そうした場合、カードを２枚まで引いてもよい。': on({
    when: 'onAttack', effects: [when(count({ zone: 'battle', withPermanents: true, filter: gear }, '>=', 1), [may(mv({ ...own(1, gear), element: true }, 'graveyard'), draw(2, true))])],
  }),
  'パワーが一番小さい相手のクリーチャーを破壊する。２体以上ある場合、自分がどちらを破壊するか選ぶ。': cast({ type: 'destroy', target: foe(1, { ...creature, extremePower: 'lowest' }) }),
  '相手のパワー3000以下のクリーチャーを１体破壊するか、バトルゾーンににある相手のクロスギアを１枚選んで墓地に置く。': cast(
    one(['パワー3000以下を破壊', [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 3000 }) }]], ['クロスギアを墓地へ', [mv({ ...foe(1, gear), element: true }, 'graveyard')]]),
  ),

  // ── DM-32 ──
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある自分の他のクリーチャーをすべて、好きな順序で自分の山札の一番下に置く。その後、山札の上から、進化ではないクリーチャーが３体出るまでカードを表向きにする。その３体をバトルゾーンに出し、山札をシャッフルする。': enter(
    mv(own('all', { ...creature, excludeSelf: true }), 'deckBottom'),
    { type: 'revealUntil', filter: { ...creature, nonEvolution: true }, count: 3, to: 'battle', restTo: 'shuffle' },
  ),
  'このクリーチャーがバトルゾーンを離れた時、自分の山札の上から、クリーチャーが出るまでカードを表向きにする。そのクリーチャーをバトルゾーンに出し、その後、表向きにした残りのカードを好きな順序で山札の一番下に置く。': on({
    when: 'onLeave', effects: [{ type: 'revealUntil', filter: creature, count: 1, to: 'battle', restTo: 'deckBottom' }],
  }),
  '自分のジャイアントがブロックされた時、そのジャイアントは相手のシールドを２枚ブレイクする。': on({ when: 'onOwnBlocked', who: 'self', filter: { race: 'ジャイアント' }, effects: [{ type: 'breakShields', count: 2, eventBreaker: true }] }),
  'クリーチャーがバトルゾーンに出た時、バトルゾーンにある自分のクリーチャーを好きな数アンタップしてもよい。こうしてアンタップしたクリーチャーはそのターン、「ブロッカー」を得る。': on(
    ...(['onSummon', 'onOtherSummon'] as const).map((w) => ({
      when: w, who: 'any' as const, filter: creature,
      effects: [{ type: 'choose' as const, target: mine('battle', 99, { ...creature, tapped: true }, { upTo: true }) }, { type: 'untap' as const, target: chosen }, grant(chosen, { blocker: true })],
    })),
  ),
  '自分のターンにクリーチャーを１体、自分の墓地から召喚してもよい。': statics({ type: 'summonFromZone', zone: 'graveyard', oncePerTurn: true, duringTurn: 'self', filter: creature }),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある相手のタップされているクリーチャーはすべて、次の相手のターンのはじめにアンタップされない。': enter({ type: 'skipNextUntap', target: foe('all', { ...creature, tapped: true }) }),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある相手の、パワーが一番小さいタップされているクリーチャーを１体選ぶ。２体以上あれば、どちらか好きなほうを選ぶ。次の相手のターンのはじめに、そのクリーチャーはアンタップされない。': enter(
    { type: 'skipNextUntap', target: foe(1, { ...creature, tapped: true, extremePower: 'lowest', extremeAmongTapped: true }) },
  ),
  '各プレイヤーは、自分自身の墓地にある呪文と同じ文明を持つ呪文を唱えることはできない。': statics({ type: 'cannotCast', who: 'both', filter: { sharesCivOwnerGraveSpell: true } }),
  'このクリーチャーをバトルゾーンに出した時、自分の他のクリーチャーを１体破壊してもよい。そうした場合、相手は自分自身のシールドを１枚選ぶ。このクリーチャーはそのシールドをブレイクする。': enter(
    when(count({ zone: 'battle', filter: { ...creature, excludeSelf: true } }, '>=', 1), [may({ type: 'destroy', target: own(1, { ...creature, excludeSelf: true }) }, { type: 'breakShields', count: 1, ownerPicks: true })]),
  ),
  'このクリーチャーをバトルゾーンに出した時、自分のシールドを１枚手札に加えてもよい。そうした場合、相手のクリーチャーを１体破壊する。ただし、そのシールドの「S・トリガー」は使えない。': enter(
    when(whileShields(1, '>='), [may(mv(mine('shield', 1), 'hand'), { type: 'destroy', target: foe(1, creature) })]),
  ),
  'このクリーチャーをバトルゾーンに出した時、自分の手札にある進化クリーチャーを好きな数見せる。こうして見せたクリーチャー１体につき、相手のクリーチャーを１体バトルゾーンから選ぶ。選んだ相手クリーチャーのパワーは、ターンの終わりまで-2000される。同じクリーチャーを２回以上選んでもよい。': enter(
    { type: 'choose', target: mine('hand', 99, evo, { upTo: true }), reveal: true },
    perChosen(pump(foe(1, creature), -2000)),
  ),
  'バトルゾーンに自分の他のアーマード・ドラゴンがある時、このクリーチャーのパワーは+3000される。': statics({
    type: 'powerMod', amount: 3000, appliesTo: SELF, condition: count({ zone: 'battle', filter: { ...creature, race: 'アーマード・ドラゴン', excludeSelf: true } }, '>=', 1),
  }),
  'このクリーチャーが破壊された時、このクリーチャーの進化元であったカードを１枚、墓地からバトルゾーンに出してもよい。': leftEvoBase,
  'このクリーチャーをバトルゾーンに出した時、相手は自分自身のシールドを１枚選ぶ。このクリーチャーは、そのシールドをブレイクする。': enter({ type: 'breakShields', count: 1, ownerPicks: true }),
  'このクリーチャーがバトルゾーンを離れた時、相手は自分自身の手札を１枚、裏向きにしてシールドゾーンに置いてもよい。': on({
    when: 'onLeave', effects: [{ type: 'opponentMay', effects: [mv(mine('hand', 1), 'shield')] }],
  }),
  'バトルゾーンに相手のナイトがある時、このクリーチャーのパワーは+6000され、「W・ブレイカー」を得る。': statics(
    { type: 'powerMod', amount: 6000, appliesTo: SELF, condition: { type: 'compare', left: { who: 'opponent', zone: 'battle', filter: { ...creature, race: 'ナイト' } }, op: '>=', right: 1 } },
    { type: 'grantKeyword', keywords: { breaker: 2 }, appliesTo: SELF, condition: { type: 'compare', left: { who: 'opponent', zone: 'battle', filter: { ...creature, race: 'ナイト' } }, op: '>=', right: 1 } },
  ),
  'バトルゾーンに相手のナイトがあり、このクリーチャーがバトルゾーンを離れる時、このクリーチャーはバトルゾーンを離れるかわりにとどまる。': {
    replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'stay', condition: { type: 'compare', left: { who: 'opponent', zone: 'battle', filter: { ...creature, race: 'ナイト' } }, op: '>=', right: 1 } }],
  },
  '相手がクリーチャーを選ぶ時、自分の進化クリーチャーを選ぶことはできない。(ただし、そのクリーチャーを攻撃またはブロックしてもよい)': statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: all(evo) }),
  '相手がこのクリーチャーを選ぶ時、自分の山札の上から１枚目を、裏向きのまま自分のシールドゾーンに加えてもよい。': on({ when: 'onTargeted', optional: true, effects: [topToShield] }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から１枚目を、裏向きのまま自分のシールドゾーンに加えてもよい。': enter(may(topToShield)),
  'このクリーチャーがバトルゾーンを離れた時、自分のシールドを１枚墓地に置く。': on({ when: 'onLeave', effects: [mv(mine('shield', 1), 'graveyard')] }),
  '自分の進化クリーチャーを召喚した時、自分のシールドを１枚見る。自分の山札の上から１枚目を、裏向きのままシールドゾーンに加えてもよい。そうした場合、見たシールドを自分の山札の一番上に置く。': summonedEvo(
    { type: 'choose', target: mine('shield', 1), reveal: true },
    may(topToShield, mv(that('shield'), 'deckTop')),
  ),
  '自分のクリーチャーが攻撃する時、数字をひとつ選んで、自分の山札の上から１枚目を表向きにする。そのカードが、選んだ数字と同じ数のコストを持つクリーチャーであれば、バトルゾーンに出してもよい。': on(
    ...(['onAttack', 'onOtherAttack'] as const).map((w) => ({
      when: w, who: 'self' as const,
      effects: [{ type: 'chooseNumber' as const }, { type: 'lookAtTop' as const, count: 1, pickCount: 1, pickFilter: { ...creature, costIsChosenNumber: true }, pickTo: 'battle' as const, restTo: 'top' as const }],
    })),
  ),
  'このクリーチャーは、バトルゾーンに出たターン、アンタップされているクリーチャーを攻撃できる。': { keywords: { untappedTargetsOnEnterTurn: true } },
  'このクリーチャーが攻撃する時、次のうちいずれかひとつを選ぶ。▶バトルゾーンにある相手の、コスト４以下の進化ではないクリーチャーを１体選び、持ち主のマナゾーンに置く。▶相手の手札を１枚見ないで選び、持ち主のマナゾーンに置く。': on({
    when: 'onAttack',
    effects: [one(
      ['コスト4以下をマナへ', [mv(foe(1, { ...creature, maxCost: 4, nonEvolution: true }), 'mana')]],
      ['手札を見ないで1枚マナへ', [{ type: 'discardRandom', count: 1, to: 'mana' }]],
    )],
  }),
  '自分の進化クリーチャーを召喚した時、コスト３以下のクリーチャーを１体、コストを支払わずに自分の手札からバトルゾーンに出してもよい。': summonedEvo(mv(mine('hand', 1, { ...creature, maxCost: 3 }, { upTo: true }), 'battle')),
  'このターン、バトルゾーンにある自分のクリーチャー１体のパワーは+3000され、シールドをさらに１枚ブレイクする。そのクリーチャーが進化クリーチャーであれば、カードを１枚引いてもよい。': cast(
    { type: 'choose', target: own(1) }, pump(chosen, 3000), grant(chosen, { extraBreak: 1 }), when({ type: 'chosenMatches', filter: evo }, [draw(1, true)]),
  ),
  '自分のターンの終わりに、バトルゾーンにある自分のクリーチャーを１体アンタップする。それが進化クリーチャーであれば、カードを１枚引いてもよい。': cast({
    type: 'atTurnEnd', effects: [{ type: 'untap', target: own(1) }, when({ type: 'chosenMatches', filter: evo }, [draw(1, true)])],
  }),
  'このクリーチャーをバトルゾーンに出した時、自分のシールドが１枚もなければカードを３枚引き、１枚だけあれば２枚引き、２枚ちょうどあれば１枚引く。その後、バトルゾーンのクリーチャーを１体選び、持ち主の手札に戻してもよい。': enter(
    when(whileShields(0, '=='), [draw(3)]),
    when(whileShields(1, '=='), [draw(2)]),
    when(whileShields(2, '=='), [draw(1)]),
    mv({ owner: 'any', zone: 'battle', count: 1, upTo: true, filter: creature }, 'hand'),
  ),
  'バトルゾーンに自分の進化クリーチャーがある時、このクリーチャーは「ブロッカー」を得る。': statics({ type: 'grantKeyword', keywords: { blocker: true }, appliesTo: SELF, condition: haveEvo }),
  '自分の進化クリーチャーを召喚した時、カードを１枚引いてもよい。そうした場合、自分の手札を１枚、山札の一番下に置く。': summonedEvo(may(draw(1), mv(mine('hand', 1), 'deckBottom'))),
  '自分の進化クリーチャーを召喚した時、クリーチャーを１体、自分の墓地から手札に戻してもよい。': summonedEvo(mv({ owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: creature }, 'hand')),
  '自分の進化クリーチャーを召喚した時、相手のシールドからカードを１枚選び、表向きにする。そのカードが「S・トリガー」付きであれば、持ち主の墓地に置く。': summonedEvo(
    { type: 'choose', target: { owner: 'opponent', zone: 'shield', count: 1 } },
    { type: 'flipShieldFace', target: that('shield') },
    when({ type: 'chosenMatches', filter: { hasKeyword: 'shieldTrigger' } }, [mv(that('shield'), 'graveyard')]),
  ),
  '自分の進化クリーチャーがバトルゾーンにある時、バトルゾーンにある自分のパワー3000以下のクリーチャーは攻撃されない。': statics({ type: 'grantKeyword', keywords: { cannotBeAttacked: true }, appliesTo: all({ ...creature, maxPower: 3000 }), condition: haveEvo }),
  '自分の進化クリーチャーがバトルゾーンにある時、このクリーチャーのパワーは+4000される。': statics({ type: 'powerMod', amount: 4000, appliesTo: SELF, condition: haveEvo }),
};
