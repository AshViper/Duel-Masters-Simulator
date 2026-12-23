// DMX・DMR（2011〜2017年の商品）で手動が残っていた公式カードの文。
// REST_X は1枚ずつの文（BUILT_IN_LINE_DEFS に混ぜる）、X_LINES・X_SENTENCES は同じ言い回しをまとめて読む規則（officialPatterns に混ぜる）
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Civilization, Condition, Keywords, EffectDef, MoveDest, Quantity, StaticAbility, TargetSpec, TriggeredAbility } from './types';

export const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
export const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
export const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
export const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
export const count = (left: Omit<Quantity, 'who'>, op: '>=' | '<=' | '==', right: number): Condition => ({ type: 'compare', left: { who: 'self', ...left } as Quantity, op, right });
export const creature: CardFilter = { cardType: 'creature' };
export const dragon: CardFilter = { race: 'ドラゴン' };
const weapon: CardFilter = { typeLabelIncludes: 'ウエポン' };
const dragheart: CardFilter = { typeLabelIncludes: 'ドラグハート' };
export const self = { owner: 'self' as const, onlySelf: true };
export const foe = (n: number | 'all', filter?: CardFilter): TargetSpec => ({ owner: 'opponent', zone: 'battle', count: n, ...(filter ? { filter } : {}) });
export const mine = (zone: TargetSpec['zone'], n: number | 'all', filter?: CardFilter, more: Partial<TargetSpec> = {}): TargetSpec => ({ owner: 'self', zone, count: n, ...(filter ? { filter } : {}), ...more });
export const mv = (target: TargetSpec, to: MoveDest): EffectDef => ({ type: 'move', target, to });
/** 直前に選んだ（動かした）カード */
export const that = (zone: TargetSpec['zone'], more: Partial<TargetSpec> = {}): TargetSpec => ({ owner: 'any', zone, count: 'all', ref: 'chosen', ...more });
export const may = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
export const when = (condition: Condition, then: EffectDef[], other?: EffectDef[]): EffectDef => ({ type: 'conditional', condition, then, ...(other ? { else: other } : {}) });
export const one = (...options: [string, EffectDef[]][]): EffectDef => ({ type: 'chooseOne', options: options.map(([label, effects]) => ({ label, effects })) });
export const summoned: Condition = { type: 'entry', self: true, summoned: true };
export const psychic: CardFilter = { ...creature, typeLabelIncludes: 'サイキック' };
export const both = (a: Civilization, b: Civilization): CardFilter => ({ civilizationsAll: [a, b] });
export const multi: CardFilter = { multicolor: true };
const field: CardFilter = { typeLabelIncludes: 'フィールド' };
const d2: CardFilter = { typeLabelIncludes: 'D2フィールド' };
const haveD2 = count({ zone: 'battle', withPermanents: true, filter: d2 }, '>=', 1);
const haveCiv = (civilization: Civilization): Condition => count({ zone: 'battle', filter: { ...creature, civilization } }, '>=', 1);
export const SELF = { owner: 'self', onlySelf: true } as const;
export const EVENT: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'event' };
/** 「バトルゾーンに自分の〜のクリーチャーがあれば」能力と種族を得る */
const withCiv = (civilization: Civilization, race: string, keywords: Keywords): LineDef =>
  statics({ type: 'addRace', onlySelf: true, ifOwn: { civilization }, race }, { type: 'grantKeyword', keywords, appliesTo: SELF, condition: haveCiv(civilization) });
/** 最初のドローの時、マナを n 枚タップしてこのクリーチャーをアンタップしてもよい */
const wakeByMana = (n: number): LineDef =>
  on({
    when: 'onDraw',
    who: 'self',
    firstDrawOwnTurn: true,
    condition: count({ zone: 'mana', filter: { untapped: true } }, '>=', n),
    optional: true,
    effects: [{ type: 'tap', target: mine('mana', n, { untapped: true }) }, { type: 'selfAction', action: 'untap' }],
  });
const dSwitch = (...effects: EffectDef[]): TriggeredAbility => ({ when: 'onTurnStart', who: 'self', optional: true, dSwitch: true, effects: [{ type: 'dSwitchFlip' }, ...effects] });
export const own = (n: number | 'all', filter: CardFilter = creature): TargetSpec => mine('battle', n, filter);
export const selfInGrave: TargetSpec = { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } };
export const topToShield: EffectDef = { type: 'deckTopTo', count: 1, to: 'shield' };
const solve: EffectDef = { type: 'flipSelf', to: 'back', untap: true };
export const fromHyper = (filter: CardFilter): EffectDef => ({ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter }, to: 'battle' });
/** 「そのターンN度目の（filter の）クリーチャーの攻撃」 */
const nthAttack = (nth: number, filter: CardFilter): Condition => ({
  type: 'and',
  conditions: [
    { type: 'turnTally', what: 'attacks', who: 'self', min: nth, filter },
    { type: 'not', condition: { type: 'turnTally', what: 'attacks', who: 'self', min: nth + 1, filter } },
  ],
});
const untapFirstTap = on({ when: 'onTap', condition: { type: 'selfFirstTap' }, effects: [{ type: 'selfAction', action: 'untap' }] });
const lastShieldTapAll: EffectDef[] = [{ type: 'tap', target: foe('all', creature) }, { type: 'skipNextUntap', target: foe('all', creature) }];

const victory: CardFilter = { ...creature, anyOf: [{ victoryIcon: true }, { minCost: 10 }] };
const foeFreeze: EffectDef[] = [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotAttack: true, cannotBlock: true }, appliesTo: { owner: 'opponent', filter: creature } } }];
/** 山札の上を表向きにし（上に残る）、filter に合えば行う */
const topIs = (filter: CardFilter, ...then: EffectDef[]): EffectDef[] => [{ type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickFilter: filter, pickTo: 'none', restTo: 'top' }, { type: 'ifChosen', then }];

const untilNext: Keywords = { cannotAttack: true, cannotBlock: true };
export const shieldsAtMost = (n: number): Condition => count({ zone: 'shield' }, '<=', n);
/** Dスイッチ（自分のターンの終わりに） */
const dSwitchEnd = (...effects: EffectDef[]): TriggeredAbility => ({ ...dSwitch(...effects), when: 'onTurnEnd' });
/** 山札の上を表向きにして手札に加える（または出す） */
export const others: CardFilter = { ...creature, excludeSelf: true };
const threeUnder: Condition = { type: 'underCount', min: 3 };
/** 出た時または攻撃する時 */
const enterOrAttack = (ab: Omit<TriggeredAbility, 'when'>): LineDef => on({ when: 'onSummon', ...ab }, { when: 'onAttack', ...ab });
export const revealTop = (pickFilter: CardFilter | undefined, pickTo: 'none' | 'battle' | 'hand' | 'mana', restTo: 'top' | 'hand', n = 1): EffectDef => ({ type: 'lookAtTop', count: n, pickCount: 1, mustPick: true, ...(n === 1 ? { pickAll: true } : {}), ...(pickFilter ? { pickFilter } : {}), pickTo, restTo });

export const REST_X: LineDefs = {
  // ── DMR-21 ──
  '自分のターンのはじめに、バトルゾーンに自分のD２フィールドと、自分の同じ名前のクリーチャーが４体以上あれば、自分はゲームに勝つ。': on({ when: 'onTurnStart', who: 'self', condition: { type: 'and', conditions: [haveD2, { type: 'sameNameCount', min: 4 }] }, effects: [{ type: 'winGame' }] }),
  '呪文の効果によって、相手がバトルゾーンにあるクリーチャーを１体選ぶ時、自分のD２フィールドがバトルゾーンにあれば、自分のクリーチャーは選べない。': statics({ type: 'grantKeyword', keywords: { untargetableBySpellCost: 99 }, appliesTo: { owner: 'self', filter: creature }, condition: haveD2 }),
  'このクリーチャーがバトルゾーンに出た時、多色ではないカードが出るまで、自分の山札の上からカードを表向きにする。表向きにしたカードをすべて自分のマナゾーンに置く。': enter({ type: 'revealUntil', filter: { not: multi }, count: 1, to: 'mana', restTo: 'mana' }),
  'このクリーチャーが相手のシールドをひとつブレイクするたび、相手はかわりにそのシールドを表向きにする。その中にある呪文を１枚、コストを支払わずに自分が唱え、持ち主の墓地に置いてもよい。その後、相手はそのシールドを自身の手札に加える。': { keywords: { breakOpenSpell: true } },
  'このクリーチャーがバトルゾーンに出た時、相手のクリーチャーを１体選ぶ。相手はそれを破壊してもよい。相手が破壊しなかったら、相手のクリーチャーをすべて持ち主の手札に戻す。': enter(
    { type: 'choose', target: foe(1, creature) },
    { type: 'ifChosen', then: [{ type: 'chooseOne', chooser: 'opponent', options: [{ label: '選ばれたクリーチャーを破壊する', effects: [{ type: 'destroy', target: that('battle') }] }, { label: '破壊しない（クリーチャーがすべて手札に戻る）', effects: [mv(foe('all', creature), 'hand')] }] }] },
  ),
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにする。それがD２フィールド、イニシャルズ、あるいはソニック・コマンドなら、自分の手札に加える。バトルゾーンに自分のD２フィールドがあれば、そのカードを手札に加えるかわりにバトルゾーンに出してもよい。': on({
    when: 'onAttack',
    effects: [
      revealTop({ anyOf: [d2, { races: ['イニシャルズ', 'ソニック・コマンド'] }] }, 'none', 'top'),
      { type: 'ifChosen', then: [when(haveD2, [one(['バトルゾーンに出す', [mv(that('deck'), 'battle')]], ['手札に加える', [mv(that('deck'), 'hand')]])], [mv(that('deck'), 'hand')])] },
    ],
  }),
  'このクリーチャーがバトルゾーンを離れる時にアンタップしていたら、離れるかわりにとどまる。': { replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'stay', condition: { type: 'not', condition: { type: 'selfTapped' } } }] },
  '自分の他のクリーチャーを召喚した時、そのクリーチャーを破壊してもよい。そうしたら、自分の山札の上から１枚目を表向きにする。それが、破壊したクリーチャーと同じ文明を持つクリーチャーなら、バトルゾーンに出す。そうでなければ、自分の手札に加える。': on({
    when: 'onOtherSummon',
    who: 'self',
    condition: { type: 'entry', summoned: true },
    optional: true,
    effects: [{ type: 'destroy', target: { ...EVENT, remember: true } }, { type: 'ifChosen', then: [revealTop({ ...creature, refCivs: true }, 'battle', 'hand')] }],
  }),
  'このクリーチャーの召喚コストを支払う時、かわりに自分のクリーチャーを１体破壊し、自分の山札の上から１枚目を墓地に置き、自分の手札を１枚捨ててもよい。': {
    altPlays: [{ name: 'クリーチャー・山札・手札で召喚', cost: 0, civilizations: [], condition: { type: 'and', conditions: [count({ zone: 'battle', filter: creature }, '>=', 1), count({ zone: 'hand' }, '>=', 2)] }, payFirst: [{ type: 'destroy', target: own(1) }, { type: 'deckTopTo', count: 1, to: 'graveyard' }, mv(mine('hand', 1, { excludeSelf: true }), 'graveyard')] }],
  },
  'このクリーチャーが召喚によってバトルゾーンに出た時、このクリーチャーと同じ名前のクリーチャーをすべて、自分の墓地からバトルゾーンに出す。': on({ when: 'onSummon', condition: summoned, effects: [mv(mine('graveyard', 'all', { ...creature, nameEquals: '暗黒鎧 ダースシスK' }), 'battle')] }),
  'このクリーチャーがバトルゾーンに出た時または攻撃する時、自分の山札の上から１枚目を表向きにし、それを手札に加える。それがクリーチャーなら、それよりパワーの小さい相手のクリーチャーを１体、破壊する。': enterOrAttack({ effects: [revealTop(undefined, 'hand', 'top'), when({ type: 'chosenMatches', filter: creature }, [{ type: 'destroy', target: foe(1, { ...creature, ltPowerOfChosen: true }) }])] }),
  '自分のマナゾーンにあるコスト１のクリーチャーを召喚してもよい。': statics({ type: 'summonFromZone', zone: 'mana', filter: { ...creature, minCost: 1, maxCost: 1 } }),
  '自分のD２フィールドがバトルゾーンにあれば、バトルゾーンにある自分の他の自然のクリーチャー１体につき、このクリーチャーはパワーを+6000され、シールドをさらにひとつブレイクする。': statics(
    { type: 'powerMod', amount: 6000, appliesTo: SELF, perCount: { who: 'self', zone: 'battle', filter: { ...others, civilization: 'nature' } }, condition: haveD2 },
    { type: 'breakerBonus', amount: 1, unit: 1, perCount: { who: 'self', zone: 'battle', filter: { ...others, civilization: 'nature' } }, condition: haveD2 },
  ),
  '相手のクリーチャーはすべて、シールドをひとつ少なくブレイクする。': statics({ type: 'grantKeyword', keywords: { lessBreak: 1 }, appliesTo: { owner: 'opponent', filter: creature } }),
  '自分の多色カードをマナゾーンに置いた時、そのカードをアンタップする。': on({ when: 'onManaPut', who: 'self', filter: multi, effects: [{ type: 'untap', target: { ...EVENT, zone: 'mana' } }] }),
  '相手の呪文の効果またはクリーチャーの能力によって、このクリーチャーを手札から捨てる時、墓地に置くかわりにバトルゾーンに置いてもよい。': { keywords: { discardToBattle: 'may', discardToBattleCause: 'opponentEffect' } },
  '相手がバトルゾーンにあるクリーチャーを選ぶ時、自分の多色クリーチャーは選べない。': statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: { owner: 'self', filter: { ...creature, ...multi } } }),
  '自分のクリーチャーすべてに「エスケープ」を与える。': statics({ type: 'grantKeyword', keywords: { escape: true }, appliesTo: { owner: 'self', filter: creature } }),
  'Dスイッチ：自分のターンの終わりに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、自分の手札を２枚まで裏向きのまま、新しいシールドとして自分のシールドゾーンに置いてもよい。': on(dSwitchEnd(mv(mine('hand', 2, undefined, { upTo: true }), 'shield'))),
  'バトルゾーンに自分のクリーチャーが３体以上あれば、このクリーチャーはブロックされず、このクリーチャーが攻撃する時カードを２枚引き、相手がバトルゾーンにあるクリーチャーを選ぶ時このクリーチャーは選べない。': {
    statics: [{ type: 'grantKeyword', keywords: { unblockable: true, untargetable: true }, appliesTo: SELF, condition: count({ zone: 'battle', filter: creature }, '>=', 3) }],
    abilities: [{ when: 'onAttack', condition: count({ zone: 'battle', filter: creature }, '>=', 3), effects: [{ type: 'draw', count: 2 }] }],
  },
  '自分のクリーチャーがバトルゾーンに出た時、カードを１枚引いてもよい。': on({ when: 'onOtherSummon', who: 'self', filter: creature, optional: true, effects: [{ type: 'draw', count: 1 }] }),
  'Dスイッチ：自分のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、バトルゾーンにある自分のクリーチャー１体につき同じコストのクリーチャーを１体、自分の手札からバトルゾーンに出す。': on(dSwitch({ type: 'putPerOwnCost' })),
  'Dスイッチ：自分のターンの終わりに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、そのターン中に破壊された自分のクリーチャーをすべて、墓地からバトルゾーンに戻してもよい。': on(dSwitchEnd(mv(mine('graveyard', 'all', { ...creature, destroyedThisTurn: true }), 'battle'))),
  '自分のクリーチャーがバトルに勝った時、そのクリーチャーは相手のシールドをひとつブレイクしてもよい。': on({ when: 'onOtherBattleWin', who: 'self', optional: true, effects: [{ type: 'breakShields', count: 1, eventBreaker: true }] }),
  'Dスイッチ：自分のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、そのターン、相手のクリーチャーすべてはアンタップしていても攻撃される。': on(dSwitch({ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { attackableUntapped: true }, appliesTo: { owner: 'opponent', filter: creature } } })),
  'このクリーチャーがバトルゾーンに出た時、自分のマナゾーンにあるドリームメイトとジャイアントをすべてアンタップする。': enter({ type: 'untap', target: mine('mana', 'all', { races: ['ドリームメイト', 'ジャイアント'] }) }),
  '自分の他の、コスト７以上のジャイアントはすべて、パワーを+5000され、シールドをさらにひとつブレイクする。': statics(
    { type: 'powerMod', amount: 5000, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, race: 'ジャイアント', minCost: 7 } } },
    { type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, race: 'ジャイアント', minCost: 7 } } },
  ),
  'このクリーチャーが破壊された時、または、自分のシールドがブレイクされた時にこのクリーチャーがタップしていれば、そのターンの残りをとばす。': on({ when: 'onDestroyed', effects: [{ type: 'skipRestOfTurn' }] }, { when: 'onShieldBroken', who: 'self', condition: { type: 'selfTapped' }, effects: [{ type: 'skipRestOfTurn' }] }),
  '自分の山札の上から１枚目を表向きにする。それが光または自然の、進化ではないクリーチャーなら、バトルゾーンに出す。次の自分のターンのはじめまで、そのクリーチャーに「ブロッカー」を与える。次の自分のターンのはじめに、そのクリーチャーをマナゾーンに置く。この呪文を唱えた後、自分の墓地に置くかわりに山札に加えてシャッフルする。': {
    ...cast(revealTop({ ...creature, nonEvolution: true, civilizations: ['light', 'nature'] }, 'battle', 'top'), {
      type: 'ifChosen',
      then: [
        { type: 'grantKeyword', target: that('battle'), keywords: { blocker: true }, untilNextTurn: true },
        { type: 'atNextTurnStart', effects: [mv(that('battle'), 'mana')] },
      ],
    }),
    keywords: { spellToDeck: 'shuffle' },
  },
  'このクリーチャーがバトルゾーンに出た時、相手は、自分の墓地からクリーチャーを２体選んでもよい。相手がそうしたら、それらを自分の手札に戻す。相手がそうしなかったら、もしくはできなければ、カードを２枚引く。': enter(
    when(
      count({ zone: 'graveyard', filter: creature }, '>=', 2),
      [{ type: 'chooseOne', chooser: 'opponent', options: [{ label: '相手の墓地からクリーチャーを2体選んで手札に戻させる', effects: [mv(mine('graveyard', 2, creature, { chooser: 'opponent' }), 'hand')] }, { label: '選ばない（相手はカードを2枚引く）', effects: [{ type: 'draw', count: 2 }] }] }],
      [{ type: 'draw', count: 2 }],
    ),
  ),
  '自分の山札の上から２枚を表向きにする。その中の火のクリーチャー１体よりパワーの小さい相手のクリーチャーを１体破壊し、その中の自然のクリーチャーを１体自分のマナゾーンに置く。': cast(
    revealTop({ ...creature, civilization: 'fire' }, 'none', 'top', 2),
    { type: 'ifChosen', then: [{ type: 'destroy', target: foe(1, { ...creature, ltPowerOfChosen: true }) }] },
    revealTop({ ...creature, civilization: 'nature' }, 'mana', 'top', 2),
  ),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を墓地に置く。その後、D２フィールド１枚またはクリーチャーを１体、自分の墓地から手札に戻してもよい。': enter({ type: 'deckTopTo', count: 1, to: 'graveyard' }, mv(mine('graveyard', 1, { anyOf: [d2, creature] }, { upTo: true }), 'hand')),
  '自分のジャイアントの召喚コストは最大３少なくなる。ただし、コストは０以下にはならない。': statics({ type: 'costMod', amount: -3, appliesTo: { owner: 'self', filter: { ...creature, race: 'ジャイアント' } } }),
  'このターン、自分のクリーチャー１体はパワーを+5000され、シールドをさらにひとつブレイクする。': cast({ type: 'powerMod', target: own(1), amount: 5000 }, { type: 'grantKeyword', target: that('battle'), keywords: { extraBreak: 1 } }),
  'このクリーチャーがバトルゾーンに出た時、相手の「ブロッカー」を持つクリーチャーを１体、破壊する。その後、自分の自然のクリーチャーがバトルゾーンにあれば、相手の「ブロッカー」を持つクリーチャーをもう１体、破壊する。': enter({ type: 'destroy', target: foe(1, { ...creature, hasKeyword: 'blocker' }) }, when(haveCiv('nature'), [{ type: 'destroy', target: foe(1, { ...creature, hasKeyword: 'blocker' }) }])),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を見る。その中から、光と自然を文明に持つクリーチャーを１体選び、相手に見せてから自分の手札に加えてもよい。その後、残りを好きな順序で自分の山札の一番下に置く。': enter({ type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: { ...creature, ...both('light', 'nature') }, pickTo: 'hand', restTo: 'deckBottom' }),
  '自分のマナゾーンにあるカードの枚数よりコストが小さい相手のクリーチャーは、バトルゾーンにタップして置く。': statics({ type: 'opponentEntersTapped', filter: { costBelowCount: { who: 'self', zone: 'mana' } } }),
  // ── DMR-20 ──
  '革命２―自分のシールドが２つ以下なら、自分の手札に加える、光のクリーチャーでコスト９のシールドカードすべてに「S・トリガー」を与える。': statics({ type: 'shieldTriggerGrant', filter: { ...creature, civilization: 'light', minCost: 9, maxCost: 9 }, condition: shieldsAtMost(2) }),
  'このクリーチャーがバトルゾーンに出た時、相手のクリーチャーを１体選び、持ち主の手札に戻してもよい。このクリーチャーの下にカードが３枚以上重ねてあれば、相手のクリーチャーを１体のかわりに３体まで選び、持ち主の手札に戻す。': enter(when(threeUnder, [mv({ ...foe(3, creature), upTo: true }, 'hand')], [mv({ ...foe(1, creature), upTo: true }, 'hand')])),
  'このクリーチャーが召喚されてバトルゾーンに出た時、自分の山札の上から７枚を墓地に置く。その中から、コスト７以下の水のカードを好きな数、コストを支払わずに使ってもよい。こうして７枚すべてを使った場合、自分はゲームに勝つ。': on({
    when: 'onSummon',
    condition: summoned,
    effects: [
      { type: 'deckTopTo', count: 7, to: 'graveyard' },
      { type: 'choose', target: { ...that('graveyard'), refPick: true, remember: true, count: 7, upTo: true, filter: { civilization: 'water', maxCost: 7 } } },
      { type: 'ifChosen', min: 7, then: [{ type: 'playFree', target: that('graveyard') }, { type: 'winGame' }], else: [{ type: 'playFree', target: that('graveyard') }] },
    ],
  }),
  'このクリーチャーが破壊される時、かわりにその下に重ねたカードを３枚、自分の墓地に置いてもよい。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'effects', optional: true, condition: threeUnder, effects: [{ type: 'discardUnder', count: 3 }] }] },
  'このクリーチャーがバトルゾーンに出た時または攻撃する時、自分の山札の上から１枚目を墓地に置く。それが闇のクリーチャーなら、相手のアンタップしているクリーチャーを１体破壊し、破壊したクリーチャーよりコストが小さい進化ではないクリーチャーを１体、自分の墓地からバトルゾーンに出してもよい。': enterOrAttack({
    effects: [
      { type: 'deckTopTo', count: 1, to: 'graveyard' },
      when({ type: 'chosenMatches', filter: { ...creature, civilization: 'darkness' } }, [
        { type: 'destroy', target: foe(1, { ...creature, untapped: true }) },
        { type: 'ifChosen', then: [mv(mine('graveyard', 1, { ...creature, nonEvolution: true, refCost: 'lt' }, { upTo: true }), 'battle')] },
      ]),
    ],
  }),
  '革命２―自分のシールドが２つ以下なら、自分の他の火のクリーチャーのパワーは+6000され、シールドをさらにひとつブレイクする。': statics(
    { type: 'powerMod', amount: 6000, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, civilization: 'fire' } }, condition: shieldsAtMost(2) },
    { type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, civilization: 'fire' } }, condition: shieldsAtMost(2) },
  ),
  'バトルゾーンにある自分のカードを、すべての文明のカードとして扱う。': statics({ type: 'ownAllCivs' }),
  '革命２―自分のシールドが２つ以下なら、自分のクリーチャーの召喚コストを５少なくしてもよい。ただし、コストは０以下にならない。': statics({ type: 'costMod', amount: -5, appliesTo: { owner: 'self', filter: creature }, condition: shieldsAtMost(2) }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目をマナゾーンに置く。このクリーチャーの下にカードが３枚以上重ねてあれば、かわりに自分の山札の上から５枚まで、マナゾーンに置く。': enter(when(threeUnder, [{ type: 'deckTopTo', count: 5, upTo: true, to: 'mana' }], [{ type: 'deckTopTo', count: 1, to: 'mana' }])),
  '自分の水のクリーチャーはすべて、種族にマジック・コマンドを追加する。': statics({ type: 'addRace', civilization: 'water', race: 'マジック・コマンド' }),
  '相手のターン中にこのクリーチャーが破壊される時、かわりに相手はカードを５枚引き、そのターン、このクリーチャーのパワーを+5000する。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'effects', condition: { type: 'opponentTurn' }, effects: [{ type: 'draw', count: 5, who: 'opponent' }, { type: 'powerMod', target: 'self', amount: 5000 }] }] },
  '自分の墓地にあるカードが13枚より少なければ、このクリーチャーはアンタップされない。': statics({ type: 'grantKeyword', keywords: { noUntap: true }, appliesTo: SELF, condition: count({ zone: 'graveyard' }, '<=', 12) }),
  'このクリーチャーがアンタップする時、自分の墓地にあるカードをすべて山札に加えてシャッフルする。': on({ when: 'onUntap', effects: [{ type: 'graveyardToDeck' }] }),
  'いずれかのプレイヤーのシールドが２つ以下なら、自分のターン中にクリーチャーを１体、自分のマナゾーンから召喚してもよい。': statics({ type: 'summonFromZone', zone: 'mana', filter: creature, oncePerTurn: true, condition: { type: 'or', conditions: [shieldsAtMost(2), { type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '<=', right: 2 }] } }),
  'マナ武装 ３―このクリーチャーがバトルゾーンに出た時、自分のマナゾーンに水のカードが３枚以上あれば、相手のクリーチャーを２体まで選ぶ。次の自分のターンのはじめまで、それらのクリーチャーは攻撃もブロックもできない。': on({ when: 'onSummon', condition: count({ zone: 'mana', filter: { civilization: 'water' } }, '>=', 3), effects: [{ type: 'grantKeyword', target: { ...foe(2, creature), upTo: true }, keywords: untilNext, untilNextTurn: true }] }),
  '相手は進化ではないクリーチャーを好きな数、自身の手札からバトルゾーンに出してもよい。その後、自分は、その中でコストが一番大きいクリーチャー以上のコストを持つクリーチャーを１体、手札からコストを支払わずに召喚してもよい。': cast(
    { type: 'opponentMay', noAsk: true, effects: [mv(mine('hand', 99, { ...creature, nonEvolution: true }, { upTo: true }), 'battle')] },
    { type: 'ifChosen', then: [{ type: 'playFromHandFree', filter: { ...creature, geMaxCostOfChosen: true } }], else: [{ type: 'playFromHandFree', filter: creature }] },
  ),
  '相手のクリーチャーを１体選び、持ち主の手札に戻す。バトルゾーンに自分の???かジ・アンサーが合計２体以上あれば、相手のクリーチャー１体のかわりにすべてを持ち主の手札に戻す。': cast(when(count({ zone: 'battle', filter: { ...creature, races: ['???', 'ジ・アンサー'] } }, '>=', 2), [mv(foe('all', creature), 'hand')], [mv(foe(1, creature), 'hand')])),
  'このクリーチャーがバトルゾーンに出た時、相手のパワー5000以下のクリーチャーを１体、破壊する。このクリーチャーの下にカードが３枚以上重ねてあれば、かわりに相手のクリーチャーをパワーの合計が8000以下になるよう好きな数選び、破壊する。': enter(when(threeUnder, [{ type: 'destroy', target: { ...foe(99, creature), upTo: true, maxTotalPower: 8000 } }], [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 5000 }) }])),
  '自分の光のクリーチャーがブロックした時または攻撃された時、手札にあるこのクリーチャーをそのクリーチャーの上に置いてもよい。': { handTriggers: [{ when: 'ownBlockOrAttacked', filter: { ...creature, civilization: 'light' }, effects: [{ type: 'putSelfOnto', filter: creature, event: true }], cutIn: '進化' }] },
  'マナ武装 ３―このクリーチャーが破壊される時、自分のマナゾーンに水のカードが３枚以上あれば、カードを１枚引いてもよい。': on({ when: 'onDestroyed', optional: true, condition: count({ zone: 'mana', filter: { civilization: 'water' } }, '>=', 3), effects: [{ type: 'draw', count: 1 }] }),
  'このクリーチャーがバトルゾーンに出た時、自分のアンタップしているクリーチャーを１体、このクリーチャーの下に重ねてもよい。そうしたら、このターンにこのクリーチャーがする最初の攻撃の終わりに、このクリーチャーをアンタップする。': enter(mv(mine('battle', 1, { ...others, untapped: true }, { upTo: true }), 'under'), { type: 'ifChosen', then: [{ type: 'grantKeyword', target: 'self', keywords: { untapAtFirstAttackEnd: true } }] }),
  '相手が、クリーチャーによる攻撃以外の方法でゲームに勝つ時、かわりに自分の手札にあるこのカードを捨ててもよい。': { replacements: [{ event: 'loseFromHand', subject: 'anyOwn', instead: 'discardSelf', optional: true, exceptAttack: true }] },
  'マナ武装 ３―このクリーチャーが破壊される時、自分のマナゾーンに光のカードが３枚以上あれば、かわりにこのクリーチャーを裏向きにし、新しいシールドとして自分のシールドゾーンに加えてもよい。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'toShield', optional: true, condition: count({ zone: 'mana', filter: { civilization: 'light' } }, '>=', 3) }] },
  '自分のクリーチャーの数が自分のシールドの数以上なら、このクリーチャーに「シールド・セイバー」を与える。': statics({ type: 'grantKeyword', keywords: { shieldSaver: true }, appliesTo: SELF, condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: creature }, op: '>=', right: { who: 'self', zone: 'shield' } } }),
  '自分のクリーチャーが攻撃する時、それがそのターンはじめての攻撃であれば、いずれかのシールドゾーンからシールドをひとつ選んで見る。': on(...(['onAttack', 'onOtherAttack'] as const).map((w): TriggeredAbility => ({ when: w, who: 'self', condition: { type: 'firstAttackThisTurn' }, effects: [{ type: 'choose', reveal: true, target: { owner: 'any', zone: 'shield', count: 1 } }] }))),
  'このクリーチャーが破壊される時、かわりに《宇宙 トーパス》を１体、自分の手札からバトルゾーンに出してもよい。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'effects', optional: true, condition: count({ zone: 'hand', filter: { nameIncludes: '宇宙 トーパス' } }, '>=', 1), effects: [mv(mine('hand', 1, { nameIncludes: '宇宙 トーパス' }), 'battle')] }] },
  '相手が、自身のマナゾーンにあるカードの枚数より大きいコストを持つクリーチャーをバトルゾーンに出す時、相手はかわりにそのクリーチャーをマナゾーンに置く。': statics({ type: 'enterInstead', who: 'opponent', filter: { ...creature, costAboveOwnerMana: true }, to: 'mana' }),
  'このクリーチャーが召喚されてバトルゾーンに出た時、相手は自身のクリーチャーをすべて山札に加えてシャッフルする。相手がこうして６体以上山札に加えたなら、自分はゲームに勝つ。': on({ when: 'onSummon', condition: summoned, effects: [mv(foe('all', creature), 'deckBottom'), { type: 'shuffleDeck', who: 'opponent' }, { type: 'ifChosen', min: 6, then: [{ type: 'winGame' }] }] }),
  // ── DMX-26 ──
  '自分のドラゴンが攻撃またはブロックした時、自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに加えてもよい。': on(
    ...(['onAttack', 'onOtherAttack', 'onBlock', 'onOtherBlock'] as const).map((when): TriggeredAbility => ({ when, who: 'self', filter: dragon, optional: true, effects: [topToShield] })),
  ),
  '光以外の呪文によって相手がクリーチャーを選ぶ時、このクリーチャーは選べない。': { keywords: { untargetableBySpellNotCiv: 'light' } },
  '闇以外のクリーチャーは、バトルゾーンに出す時タップして置く。': statics({ type: 'opponentEntersTapped', both: true, filter: { not: { civilization: 'darkness' } } }),
  // 自身もドラゴンなので、自身が破壊された時にも使える
  '自分のドラゴンが破壊された時、このクリーチャーが自分の墓地にあれば、このクリーチャーを自分の墓地から手札に戻してもよい。': on(
    { when: 'onOtherDestroyed', who: 'self', filter: dragon, fromGrave: true, optional: true, effects: [{ type: 'move', target: selfInGrave, to: 'hand' }] },
    { when: 'onDestroyed', optional: true, effects: [{ type: 'move', target: selfInGrave, to: 'hand' }] },
  ),
  'マナ武装 ７：このクリーチャーが攻撃する時、自分のマナゾーンに火のカードが７枚以上あれば、次のうちいずれか１つを選ぶ▶コスト６以下のウエポンではないカードを１枚、自分の超次元ゾーンからバトルゾーンに出す。▶このクリーチャーにウエポンが１枚も装備されていなければ、コスト６以下のウエポンを１枚、自分の超次元ゾーンからバトルゾーンに出す。': on({
    when: 'onAttack',
    condition: count({ zone: 'mana', filter: { civilization: 'fire' } }, '>=', 7),
    effects: [
      {
        type: 'chooseOne',
        options: [
          { label: 'ウエポンではないカードを出す', effects: [fromHyper({ maxCost: 6, not: weapon })] },
          { label: 'ウエポンを出す', effects: [{ type: 'conditional', condition: { type: 'not', condition: { type: 'selfHasWeapon' } }, then: [fromHyper({ ...weapon, maxCost: 6 })] }] },
        ],
      },
    ],
  }),
  'マナ武装 ７：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンに火のカードが７枚以上あれば、《怒英雄 ガイムソウ》以外の進化ではない火のクリーチャーを１体、自分の手札からバトルゾーンに出してもよい。そのクリーチャーに「スピードアタッカー」を与え、ターンの終わりにバトルゾーンから自分の手札に戻す。': on({
    when: 'onSummon',
    condition: count({ zone: 'mana', filter: { civilization: 'fire' } }, '>=', 7),
    optional: true,
    effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { ...creature, nonEvolution: true, civilization: 'fire', not: { nameEquals: '怒英雄 ガイムソウ' } } }, to: 'battle', grant: { keywords: { speedAttacker: true } }, endOfTurn: 'hand' }],
  }),
  '多色マナ武装 ５：このカードが自分の手札にあり、自分のマナゾーンにカードが５枚以上あって５文明が揃っていれば、このクリーチャーに「スーパーS・バック」を与える。': { keywords: { superSBackArmed: true } },
  'このクリーチャーがバトルゾーンに出た時、バトルゾーンに自分の他のドラゴンがあれば、自分の山札の上から１枚目をマナゾーンに置く。自分のドラゴンが他に１体もなければ、このクリーチャーをマナゾーンに置く。': enter({
    type: 'conditional',
    condition: count({ zone: 'battle', filter: { ...dragon, excludeSelf: true } }, '>=', 1),
    then: [{ type: 'addManaFromDeck', count: 1 }],
    else: [{ type: 'selfAction', action: 'mana' }],
  }),
  // 見せたカードは山札の上に残り、この呪文を加えてシャッフルする（次の行）
  '自分の山札の上から４枚を見せ、その中から火のクリーチャーを１体選ぶ。そのクリーチャー以下のパワーを持つ相手のクリーチャーを１体破壊する。': cast(
    { type: 'lookAtTop', count: 4, pickCount: 1, mustPick: true, pickFilter: { ...creature, civilization: 'fire' }, pickTo: 'none', restTo: 'top' },
    { type: 'ifChosen', then: [{ type: 'destroy', target: { ...foe(1, creature), maxPowerOfChosen: true } }] },
  ),
  'この呪文を唱えた後、墓地に置くかわりに自分の山札に加えてシャッフルする。': { keywords: { spellToDeck: 'shuffle' } },
  '相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーを-_3000する。（パワー０以下のクリーチャーは破壊される）': cast({ type: 'powerMod', target: foe(1, creature), amount: -3000 }),
  '自分のマナゾーンにあるドラゴン１体につき、自分の山札の上から１枚を見る。その中からコスト８以下の進化ではないドラゴンを１体、バトルゾーンに出してもよい。残りを好きな順序で自分の山札の一番下に置く。': cast({
    type: 'lookAtTop',
    count: 0,
    countOf: { who: 'self', zone: 'mana', filter: dragon },
    pickCount: 1,
    pickFilter: { ...dragon, ...creature, maxCost: 8, nonEvolution: true },
    pickTo: 'battle',
    restTo: 'deckBottom',
  }),
  'リベンジ・チャンス：各ターンの終わりに、相手がそのターン、クリーチャーを１体、自身の超次元ゾーンからバトルゾーンに出していたら、このクリーチャーをコストを支払わずに召喚してもよい。': {
    handTriggers: [{ when: 'anyTurnEnd', condition: { type: 'turnTally', what: 'fromHyper', who: 'opponent', min: 1 } }],
  },
  '自分のターンのはじめに、このクリーチャーが自分の墓地にあれば、自分のクリーチャーを１体破壊してもよい。そうしたら、このクリーチャーをバトルゾーンに出す。': on({
    when: 'onTurnStart',
    fromGrave: true,
    optional: true,
    effects: [
      { type: 'destroy', target: { owner: 'self', zone: 'battle', count: 1, filter: creature } },
      { type: 'ifChosen', then: [{ type: 'move', target: selfInGrave, to: 'battle' }] },
    ],
  }),
  'ドラゴンだけが、このクリーチャーを攻撃できる。': { keywords: { attackedOnlyByRace: 'ドラゴン' } },
  'すべてのプレイヤーが幸せに包まれる。': { keywords: {}, note: '結婚してくれやぁ!!：ゲームの処理はない' },
  // 「人生の勝者」はゲームの勝敗ではない
  '幸せスイッチ：自分のターンの終わりに、この幸せのフィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、相手にプロポーズする。相手がOKしたら、両プレイヤーは人生の勝者となる。': on({
    when: 'onTurnEnd',
    dSwitch: true,
    optional: true,
    effects: [{ type: 'dSwitchFlip' }, { type: 'announce', text: '相手にプロポーズした' }, { type: 'opponentMay', effects: [{ type: 'announce', text: '両プレイヤーは人生の勝者となった' }] }],
  }),
  '相手プレイヤーに握手を求める。': cast({ type: 'announce', text: '相手プレイヤーに握手を求めた' }),
  '相手クリーチャーが攻撃してブロックされなかった時、攻撃の後、そのターンを終了する。': on({ when: 'onFoeUnblocked', effects: [{ type: 'afterAttack', effects: [{ type: 'skipRestOfTurn' }] }] }),
  '相手の呪文またはクリーチャーの能力によって、このクリーチャーを自分の手札から捨てる時、墓地に置くかわりにバトルゾーンに出してもよい。': { keywords: { discardToBattle: 'may', discardToBattleCause: 'opponentEffect' } },
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を表向きにする。その中からヒューマノイド爆とコマンド・ドラゴンをすべて自分の手札に加え、残りを好きな順序で自分の山札の一番下に置く。': enter({
    type: 'lookAtTop',
    count: 3,
    pickCount: 3,
    pickAll: true,
    mustPick: true,
    pickFilter: { races: ['ヒューマノイド爆', 'コマンド・ドラゴン'] },
    pickTo: 'hand',
    restTo: 'deckBottom',
  }),
  '自分の他のカレーパンすべてのパワーは+3000され、シールドをさらに１つブレイクする。': statics(
    { type: 'powerMod', amount: 3000, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, race: 'カレーパン' } } },
    { type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', excludeSelf: true, filter: { ...creature, race: 'カレーパン' } } },
  ),
  'これを装備したクリーチャーが各ターンはじめてタップした時、アンタップする。': on({
    when: 'onTap',
    viaEquip: true,
    condition: { type: 'selfFirstTap', host: true },
    effects: [{ type: 'untap', target: { owner: 'any', zone: 'battle', count: 1, ref: 'event' } }],
  }),
  '龍解：自分のターンの終わりに、そのターン、これを装備したクリーチャーが２度攻撃していたら、このドラグハートをクリーチャー側に裏返し、アンタップする。': on({
    when: 'onTurnEnd',
    who: 'self',
    condition: { type: 'selfAttackCount', min: 2, host: true },
    effects: [solve],
  }),
  '龍解：相手の呪文の効果またはクリーチャーの能力によって、これを装備したクリーチャーがバトルゾーンを離れる時、離れるかわりにこのドラグハートをクリーチャー側に裏返し、アンタップする。': {
    replacements: [{ event: 'leaveBattle', subject: 'equipped', instead: 'awakenSelf', byOpponentEffect: true }],
  },
  // 発動しなくても「はじめて攻撃する時」は1度だけ（条件はその時に見る）
  '龍マナ武装 ５：各ターン、このクリーチャーがはじめて攻撃する時、自分のマナゾーンに火のドラゴンが５体以上あれば、攻撃の後、このクリーチャーをアンタップする。': on({
    when: 'onAttack',
    oncePerTurn: true,
    condition: count({ zone: 'mana', filter: { ...dragon, civilization: 'fire' } }, '>=', 5),
    effects: [{ type: 'afterAttack', effects: [{ type: 'selfAction', action: 'untap' }] }],
  }),
  'これを装備したクリーチャーは「スピードアタッカー」を得、攻撃中は破壊されない。': statics(
    { type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', equipped: true } },
    { type: 'grantKeyword', keywords: { indestructible: true }, appliesTo: { owner: 'self', equipped: true, attacking: true } },
  ),
  'このクリーチャーがバトルゾーンに出た時、または自分のシールドの最後の１枚がブレイクされた時、バトルゾーンにある相手のクリーチャーをすべてタップする。次の相手のターンのはじめに、そのクリーチャーはアンタップされない。': on(
    { when: 'onSummon', effects: lastShieldTapAll },
    { when: 'onShieldBroken', who: 'self', condition: count({ zone: 'shield' }, '<=', 0), effects: lastShieldTapAll },
  ),
  '龍解：自分がカードを引いた時、それがそのターン引く５枚目のカードであれば、このドラグハートをクリーチャー側に裏返し、アンタップしてもよい。': on({
    when: 'onDraw',
    who: 'self',
    condition: count({ zone: 'hand', drawnThisTurn: true }, '==', 5),
    optional: true,
    effects: [solve],
  }),
  'このクリーチャーが各ターンはじめてタップした時、アンタップする。': untapFirstTap,
  'バトル中、このクリーチャーのパワーを、自分の墓地にある火のカード１枚につき+1000する。': statics({ type: 'powerMod', amount: 1000, battleOnly: true, appliesTo: self, perCount: { who: 'self', zone: 'graveyard', filter: { civilization: 'fire' } } }),
  // 裏面
  'このクリーチャーが龍解した時、各プレイヤーはバトルゾーン、手札、墓地にあるこのクリーチャー以外の自身のカードすべてを山札に加えてシャッフルする。': on({
    when: 'onAwaken',
    effects: [
      { type: 'move', target: { owner: 'any', zone: 'battle', extraZones: ['hand', 'graveyard'], count: 'all', allCards: true, filter: { excludeSelf: true } }, to: 'deckTop' },
      { type: 'shuffleDeck', both: true },
    ],
  }),
  'このクリーチャーがバトルゾーンを離れる時、タップしていれば、離れるかわりにとどまる。': { replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'stay', condition: { type: 'selfTapped' } }] },
  'このクリーチャーが攻撃する時、または相手がこのクリーチャーを選んだ時、コスト10以下のドラグハート・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出す。そのクリーチャーにそのターン、「スピードアタッカー」を与える。': on(
    ...(['onAttack', 'onTargeted'] as const).map((when): TriggeredAbility => ({ when, effects: [{ type: 'putDragheartCreature', maxCost: 10, keywords: { speedAttacker: true } }] })),
  ),
  '自分のターンのはじめに、自分の山札の上から５枚を見る。そのうちの１枚を山札の上に戻し、残りを好きな順序で山札の一番下に置く。その後、カードを１枚引いてもよい。': on({
    when: 'onTurnStart',
    effects: [{ type: 'lookAtTop', count: 5, pickCount: 1, mustPick: true, pickTo: 'deckTop', restTo: 'deckBottom' }, { type: 'draw', count: 1, upTo: true }],
  }),
  '自分のドラゴンが破壊される時、墓地に置くかわりに自分のマナゾーンに置く。': { replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: dragon, instead: 'toMana' }] },

  // ── DMX-25 ──
  'このクリーチャーが召喚によってバトルゾーンに出た時、カードを３枚引いてもよい。その後、手札を３枚まで裏向きにして、それぞれを新しいシールドとして自分のシールドゾーンに置く。': on({ when: 'onSummon', condition: summoned, effects: [may({ type: 'draw', count: 3 }), mv(mine('hand', 3, undefined, { upTo: true }), 'shield')] }),
  '各ターン、相手のクリーチャーがはじめて、１つ以上自分のシールドをブレイクした時、それらのシールドの光のカードすべてに「S・トリガー」を与える。': statics({ type: 'firstBreakLightTrigger' }),
  'このクリーチャーがバトルゾーンに出た時またはバトルゾーンを離れた時、相手とガチンコ・ジャッジする。自分が勝ったら、次のうちいずれか１つを選ぶ。▶{Victory Icon}（ビクトリー）を持つクリーチャーを１体、またはコスト10以上のクリーチャーを１体、自分の手札からバトルゾーンに出す。▶自分の山札を見る。その中から{Victory Icon}（ビクトリー）を持つクリーチャー１体、またはコスト10以上のクリーチャーを１体選び、相手に見せてから自分の手札に加える。その後、山札をシャッフルする。': on(
    ...(['onSummon', 'onLeave'] as const).map((w): TriggeredAbility => ({
      when: w,
      effects: [{ type: 'gachinko', then: [one(['手札から出す', [mv(mine('hand', 1, victory), 'battle')]], ['山札から手札に加える', [{ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: victory, pickTo: 'hand', restTo: 'shuffle' }]])] }],
    })),
  ),
  '誰も、サイキック・クリーチャーをバトルゾーンに出すことはできない。': statics({ type: 'cannotEnter', who: 'both', filter: psychic }),
  '進化：自分の、サイキック・クリーチャーではないドラゴン１体の上に置く。': { evolveSpec: { zones: ['battle'], count: 1, filter: { ...dragon, ...creature, typeLabelExcludes: 'サイキック' } } },
  'G・ゼロ：バトルゾーンに自分の、名前に《リュウセイ》とあるクリーチャーと《プリン》とあるクリーチャーがあれば、このクリーチャーをコストを支払わずに召喚してもよい。': {
    gZero: { type: 'and', conditions: ['リュウセイ', 'プリン'].map((x) => count({ zone: 'battle', filter: { ...creature, nameIncludes: x } }, '>=', 1)) },
  },
  'このクリーチャーがバトルする時、バトルするかわりに、相手クリーチャーを持ち主の手札に戻し、このクリーチャーをアンタップする。': { keywords: { battleBounce: true } },
  '相手がクリーチャーを召喚した時または呪文を唱えた時、このターン、相手のクリーチャーは、攻撃またはブロックできない。': on(
    { when: 'onOtherSummon', who: 'opponent', condition: { type: 'entry', summoned: true }, effects: foeFreeze },
    { when: 'onSpellCast', who: 'opponent', effects: foeFreeze },
  ),
  'このクリーチャーが相手プレイヤーを攻撃してブロックされなかった時、バトルゾーンに自分のドリームメイトが７体以上あれば、自分はゲームに勝つ。そうでなければ、その攻撃を中止する。': on({
    when: 'onUnblocked',
    effects: [when(count({ zone: 'battle', filter: { ...creature, race: 'ドリームメイト' } }, '>=', 7), [{ type: 'winGame' }], [{ type: 'cancelAttack' }])],
  }),
  'カードを５枚まで引く。その後、自分の手札を３枚、相手に見ないで選ばせ、それを相手に見せる。その中から好きな枚数のドラゴンをバトルゾーンに出してもよい。': cast(
    { type: 'draw', count: 5, upTo: true },
    { type: 'foePicksMyHand', count: 3 },
    mv(that('hand', { count: 3, upTo: true, refPick: true, filter: { ...dragon, ...creature } }), 'battle'),
  ),
  'このクリーチャーがバトルゾーンに出た時、カードを３枚引いてもよい。そうした場合、自分の手札を２枚、山札の一番上または一番下、もしくはその両方に好きな順序で置く。': on({
    when: 'onSummon',
    optional: true,
    effects: [
      { type: 'draw', count: 3 },
      one(['２枚とも山札の上', [mv(mine('hand', 2), 'deckTop')]], ['２枚とも山札の下', [mv(mine('hand', 2), 'deckBottom')]], ['１枚ずつ上と下', [mv(mine('hand', 1), 'deckTop'), mv(mine('hand', 1), 'deckBottom')]]),
    ],
  }),
  'このクリーチャーが覚醒リンクした時、好きな数のハンター・クリーチャーを、自分の超次元ゾーンまたはマナゾーンからバトルゾーンに出す。': on({
    when: 'onAwaken',
    effects: [mv(mine('hyperspatial', 99, { ...creature, race: 'ハンター' }, { upTo: true, extraZones: ['mana'] }), 'battle')],
  }),
  '自分のクリーチャーはすべて、種族にハンターとエイリアンを追加する。': statics({ type: 'addRace', race: 'ハンター' }, { type: 'addRace', race: 'エイリアン' }),
  'サイキック・クリーチャー以外のクリーチャーを１体選び、持ち主の手札に戻す。': cast(mv({ owner: 'any', zone: 'battle', count: 1, filter: { ...creature, typeLabelExcludes: 'サイキック' } }, 'hand')),
  'ガチンコ・ジャッジでこのクリーチャーを見せた時、またはこのクリーチャーがバトルゾーンに出た時、クリーチャーを１体選び、タップまたはアンタップする。': on(
    ...(['onGachinkoShown', 'onSummon'] as const).map((w): TriggeredAbility => ({ when: w, effects: [{ type: 'tapOrUntap', target: { owner: 'any', zone: 'battle', count: 1, filter: creature } }] })),
  ),
  'このクリーチャー、または自分の他のコスト７以上のクリーチャーをバトルゾーンに出した時、相手のパワー4000以下のクリーチャーを１体破壊する。': on(
    { when: 'onSummon', effects: [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 4000 }) }] },
    { when: 'onOtherSummon', who: 'self', filter: { ...creature, minCost: 7 }, effects: [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 4000 }) }] },
  ),
  '次のうちいずれか１つを選ぶ。▶自分の超次元ゾーンから好きな数のサイキック・クリーチャーをコストの合計が５以下になるように選び、バトルゾーンに出す。▶自然のコスト７以下のサイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出す。': cast(
    one(['コストの合計が５以下のサイキック', [mv(mine('hyperspatial', 99, psychic, { upTo: true, maxTotalCost: 5 }), 'battle')]], ['自然のコスト７以下を１体', [fromHyper({ ...psychic, civilization: 'nature', maxCost: 7 })]]),
  ),
  'このクリーチャーが攻撃する時、相手は自身の山札を一番下の２枚を残してすべて墓地に置く。': on({
    when: 'onAttack',
    effects: [{ type: 'repeat', per: { who: 'opponent', zone: 'deck' }, plus: -2, unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'graveyard', who: 'opponent' }] }],
  }),
  'バトルゾーンにある自分の他のクリーチャーのパワーは、そのクリーチャーが持つ文明１つにつき+1000される。': statics({ type: 'powerMod', amount: 1000, perOwnCiv: true, appliesTo: { owner: 'self', excludeSelf: true, filter: creature } }),
  '自分のターンに自分の手札が７枚以上あれば、各ターンに一度、自分のリキッド・ピープルを１体、コストを支払わずに召喚してもよい。': statics({
    type: 'grantAltPlay',
    filter: { ...creature, race: 'リキッド・ピープル' },
    alt: { name: 'コストを支払わずに召喚', cost: 0, civilizations: [] },
    oncePerTurn: true,
    duringTurn: 'self',
    condition: count({ zone: 'hand' }, '>=', 7),
  }),
  'このクリーチャーがバトルする時、バトルの後、このクリーチャーと相手クリーチャーを破壊する。': { keywords: { slayer: true, suicideOnWin: true } },
  // 聞くかどうかは自由だが、聞いて損はないのでいつも聞く
  'このクリーチャーがバトルする時、「カレーパンはどこじゃぁぁぁ！」と聞いてもよい。そうしたら、そのターン、このクリーチャーのパワーを+2000する。': { keywords: { battleTurnUp: 2000 } },
  'コスト６以下のクリーチャーはすべて、種族に「カレーパン」を追加する。': statics({ type: 'addRace', race: 'カレーパン', maxCost: 6, both: true }),
  '自分のターンのはじめに、「カレーパンを食ってやるぜぇ！」と言ってもよい。そうしたら、そのターン、このクリーチャーはタップしていないカレーパンを攻撃できる。': on({ when: 'onTurnStart', who: 'self', optional: true, effects: [{ type: 'grantKeyword', target: 'self', keywords: { attackUntappedRace: 'カレーパン' } }] }),
  'このクリーチャーが攻撃する時、相手に「カレーパン、好きだよな？」と聞く。相手が「好き」と言えば、カードを２枚引いてもよい。それ以外なら、このターン、このクリーチャーのパワーは+10000され、シールドをさらに２つブレイクする。': on({
    when: 'onAttack',
    effects: [
      {
        type: 'chooseOne',
        chooser: 'opponent',
        options: [
          { label: '好き（攻撃側がカードを２枚引く）', effects: [may({ type: 'draw', count: 2 })] },
          { label: 'それ以外（パワー+10000、シールドをさらに２つブレイク）', effects: [{ type: 'powerMod', target: 'self', amount: 10000 }, { type: 'grantKeyword', target: 'self', keywords: { extraBreak: 2 } }] },
        ],
      },
    ],
  }),
  '超無限進化・Ω：自分のガーディアンを１体以上バトルゾーン、墓地、またはマナゾーンから選び、このクリーチャーをその上に重ねつつバトルゾーンに出す。': { evolveSpec: { zones: ['graveyard', 'mana', 'battle'], filter: { ...creature, race: 'ガーディアン' }, count: 1, atLeast: true } },
  'このクリーチャーが召喚によってバトルゾーンに出た時、相手と３回ガチンコ・ジャッジする。クリーチャーを見せて自分が勝つたび、そのクリーチャーを山札の一番下に置くかわりにバトルゾーンに出す。呪文を見せて自分が勝つたび、その呪文を山札の一番下に置くかわりにコストを支払わずに唱える。': on({ when: 'onSummon', condition: summoned, effects: [{ type: 'gachinkoPlay', times: 3 }] }),
  'このクリーチャーが召喚によってバトルゾーンに出た時、相手のシールドを数え、その回数相手とガチンコ・ジャッジする。その後、こうして自分がガチンコ・ジャッジに勝った数、ハンターを１体、自分の墓地、マナゾーン、または手札からバトルゾーンに出す。': on({ when: 'onSummon', condition: summoned, effects: [{ type: 'gachinkoRepeat', per: 'huntersOut', foeShieldTimes: true }] }),
  'このクリーチャーが召喚によってバトルゾーンに出た時、自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに加える。その後、自分のシールドを１つ、相手に選ばせる。そのシールドを自分の手札に加えてもよい。': on({
    when: 'onSummon',
    condition: summoned,
    effects: [topToShield, { type: 'choose', target: mine('shield', 1, undefined, { chooser: 'opponent' }) }, may({ type: 'move', target: that('shield'), to: 'hand', shieldTrigger: true })],
  }),
  'このクリーチャーが召喚によってバトルゾーンに出た時、ドラゴンまたは無色呪文を合計３枚、自分の墓地またはマナゾーンから手札に戻す。自分の山札の上から３枚をマナゾーンに置いてもよい。その後、このクリーチャーをタップしてもよい。': on({
    when: 'onSummon',
    condition: summoned,
    effects: [
      mv(mine('graveyard', 3, { anyOf: [dragon, { cardType: 'spell', civilization: 'zero' }] }, { extraZones: ['mana'] }), 'hand'),
      may({ type: 'addManaFromDeck', count: 3 }),
      may({ type: 'selfAction', action: 'tap' }),
    ],
  }),
  'このクリーチャーがバトルゾーンに出た時、プレイヤーを一人選ぶ。そのプレイヤーは、自身の山札の上から、クリーチャーが２体出るまでカードを墓地に置く。': enter(
    one(['自分', [{ type: 'millUntil', who: 'self', count: 2, filter: creature }]], ['相手', [{ type: 'millUntil', who: 'opponent', count: 2, filter: creature }]]),
  ),
  '自分のシールドがブレイクされる時、そのシールドを見る。それを手札に加えるかわりに自分の墓地に置いてもよい。そうしたら、こうして墓地に置いたカードのいずれかと同じコストのハンター・サイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出す。': statics({ type: 'brokenToGraveSummon', filter: { ...psychic, race: 'ハンター' } }),
  '自分のターン中、水または火のクリーチャーを召喚した時、そのクリーチャーを表向きにして自分の山札の一番上に置いてもよい。そうしたら、そのクリーチャーを山札の上からバトルゾーンに戻す。': on({
    when: 'onOtherSummon',
    who: 'self',
    duringTurn: 'self',
    filter: { ...creature, civilizations: ['water', 'fire'] },
    condition: { type: 'entry', summoned: true },
    optional: true,
    effects: [mv({ owner: 'self', zone: 'battle', count: 'all', ref: 'event' }, 'deckTop'), mv({ owner: 'self', zone: 'deck', count: 'all', ref: 'event' }, 'battle')],
  }),

  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から５枚を見る。その中からコスト６以下の呪文を１枚、コストを支払わずに唱えてもよい。残りを自分の墓地に置く。': enter({ type: 'revealTopUse', count: 5, filter: { cardType: 'spell', maxCost: 6 }, restTo: 'graveyard' }),

  // ── DMR-23 ──
  'このクリーチャーをアンタップして、相手クリーチャーの攻撃先を、自分のタップしているクリーチャーに変更してもよい。': { keywords: { untapGuardOthers: true } },
  'このクリーチャーがバトルゾーンに出た時、あるいは、相手の呪文の効果またはクリーチャーの能力によってこのクリーチャーが自分の手札から捨てられた時、異なるコストを持つ呪文を好きな数、自分の墓地から手札に戻してもよい。': on(
    ...(['onSummon', 'onSelfDiscardedByFoe'] as const).map((w): TriggeredAbility => ({ when: w, effects: [mv(mine('graveyard', 99, { cardType: 'spell' }, { upTo: true, distinctCost: true }), 'hand')] })),
  ),
  'このクリーチャーがバトルゾーンに出た時、カードを２枚引く。その後、相手はバトルゾーンまたは手札から、自身のカードを合計２枚選び、好きな順序で山札の一番下に置く。': enter({ type: 'draw', count: 2 }, mv({ owner: 'opponent', zone: 'battle', extraZones: ['hand'], count: 2, allCards: true, chooser: 'owner' }, 'deckBottom')),
  'バトルゾーンにある自分のクリーチャーを、自分のマナゾーンにあるかのようにタップしてもよい。': statics({ type: 'grantKeyword', keywords: { tapAsOwnMana: true }, appliesTo: { owner: 'self', filter: creature } }),
  'マナゾーンで多色カードをタップする時、そのうちの好きな枚数のカードのマナを２にしてもよい。': statics({ type: 'zeroManaDouble', multicolor: true }),
  'Dスイッチ：自分のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、そのターン、クリーチャーを自分のマナゾーンから召喚してもよい。': on(dSwitch({ type: 'turnStatic', static: { type: 'summonFromZone', zone: 'mana', filter: creature } })),
  'マナ武装 ４：相手のクリーチャーがバトルゾーンに出た時またはバトルゾーンを離れた時、自分のマナゾーンに多色カードが４枚以上あれば、カードを１枚引いてもよい。': on(
    ...(['onOtherSummon', 'onOtherLeave'] as const).map((w): TriggeredAbility => ({ when: w, who: 'opponent', filter: creature, condition: count({ zone: 'mana', filter: multi }, '>=', 4), optional: true, effects: [{ type: 'draw', count: 1 }] })),
  ),
  'Dスイッチ：自分のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、各プレイヤーは自身のクリーチャーをすべて山札の一番下に置き、その後、進化ではないクリーチャーをすべて自身の墓地からバトルゾーンに出す。': on(
    dSwitch(mv({ owner: 'any', zone: 'battle', count: 'all', filter: creature }, 'deckBottom'), mv({ owner: 'any', zone: 'graveyard', count: 'all', filter: { ...creature, nonEvolution: true } }, 'battle')),
  ),
  'バトルゾーンにあるカードを１枚選び、持ち主の手札に戻す。そのカードが自分の水の進化ではないソニック・コマンドなら、それを手札からバトルゾーンに出してもよい。': cast(
    mv({ owner: 'any', zone: 'battle', count: 1, allCards: true }, 'hand'),
    when({ type: 'chosenMatches', owner: 'self', filter: { ...creature, race: 'ソニック・コマンド', civilization: 'water', nonEvolution: true } }, [may(mv(that('hand'), 'battle'))]),
  ),
  '自分の山札の上から１枚目を表向きにする。それが闇のクリーチャーなら、闇のコスト８以下の進化ではないコマンドを１体、自分の墓地からバトルゾーンに出す。': cast(
    ...topIs({ ...creature, civilization: 'darkness' }, mv(mine('graveyard', 1, { ...creature, civilization: 'darkness', maxCost: 8, nonEvolution: true, race: 'コマンド' }), 'battle')),
  ),
  '自分の山札の上から１枚目を表向きにする。それが火のクリーチャーなら、自分のクリーチャーと相手のクリーチャーを１体ずつ選び、その２体をバトルさせる。': cast(
    ...topIs({ ...creature, civilization: 'fire' }, { type: 'fightPair', eachSide: true, target: { owner: 'any', zone: 'battle', count: 2, filter: creature } }),
  ),
  'バトルゾーンにある自分のカードを２枚選び、墓地に置く。その後、その中から火の進化ではないクリーチャーを１体選び、バトルゾーンに出す。': cast(
    mv(mine('battle', 2, undefined, { allCards: true }), 'graveyard'),
    mv(that('graveyard', { count: 1, refPick: true, filter: { ...creature, civilization: 'fire', nonEvolution: true } }), 'battle'),
  ),
  'Dスイッチ：自分のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、自分の山札の上から１枚目をマナゾーンに置く。そのコストが、相手のマナゾーンにあるカードの枚数より小さいクリーチャーなら、バトルゾーンに出す。': on(
    dSwitch({ type: 'deckTopTo', count: 1, to: 'mana' }, mv(that('mana', { filter: { ...creature, costBelowCount: { who: 'opponent', zone: 'mana' } } }), 'battle')),
  ),
  '次のうちいずれか１つを選ぶ。▶相手は自身の手札から２枚選び、捨てる。▶相手のクリーチャーをパワーの合計が5000以下になるよう好きな数選び、破壊する。': cast(
    one(['相手は手札を２枚捨てる', [mv({ owner: 'opponent', zone: 'hand', count: 2, chooser: 'owner' }, 'graveyard')]], ['パワーの合計5000以下を破壊', [{ type: 'destroy', target: { ...foe(99, creature), upTo: true, maxTotalPower: 5000 } }]]),
  ),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から５枚を見る。その中から多色クリーチャーを１体選んで相手に見せ、自分の山札の一番上に置いてもよい。残りを好きな順序で自分の山札の一番下に置く。': enter({ type: 'lookAtTop', count: 5, pickCount: 1, pickFilter: { ...creature, ...multi }, pickTo: 'deckTop', restTo: 'deckBottom' }),
  'Dスイッチ：いずれかのプレイヤーが自身のターンに最初のカードを引いた時、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、相手のクリーチャーをすべてタップする。': on({ ...dSwitch({ type: 'tap', target: foe('all', creature) }), when: 'onDraw', who: 'any', firstDrawOwnTurn: true }),
  '自分の水と闇を両方持つクリーチャーがバトルゾーンに出た時、次のうちいずれか１つを選ぶ。▶カードを１枚引く。▶相手は自身の手札を１枚選び、捨てる。': on({
    when: 'onOtherSummon',
    who: 'self',
    filter: { ...creature, ...both('water', 'darkness') },
    effects: [one(['カードを１枚引く', [{ type: 'draw', count: 1 }]], ['相手は手札を１枚捨てる', [mv({ owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, 'graveyard')]])],
  }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を墓地に置く。その後、闇と火を両方持つクリーチャーをすべて、自分の墓地から手札に戻す。': enter({ type: 'deckTopTo', count: 3, to: 'graveyard' }, mv(mine('graveyard', 'all', { ...creature, ...both('darkness', 'fire') }), 'hand')),
  '次の自分のターンのはじめまで、相手はDスイッチを使えず、D２フィールドを展開できない。': cast(
    { type: 'turnStatic', static: { type: 'noDSwitch' }, untilNextTurn: true },
    { type: 'turnStatic', static: { type: 'cannotUse', who: 'opponent', filter: { typeLabelIncludes: 'D2フィールド' } }, untilNextTurn: true },
  ),
  '自分の光と水を両方持つクリーチャーがバトルゾーンに出た時、または光と水を両方持つ呪文を唱えた時、相手のクリーチャーを１体選び、タップする。': on(
    { when: 'onOtherSummon', who: 'self', filter: { ...creature, ...both('light', 'water') }, effects: [{ type: 'tap', target: foe(1, creature) }] },
    { when: 'onSpellCast', who: 'self', filter: both('light', 'water'), effects: [{ type: 'tap', target: foe(1, creature) }] },
  ),
  'このクリーチャーがバトルゾーンに出た時、バトルゾーンに自分のフィールドがあれば、そのターン、相手のクリーチャーすべてのパワーを_1000し、自分のクリーチャーすべてのパワーを+1000する。': on({
    when: 'onSummon',
    condition: count({ zone: 'battle', withPermanents: true, filter: field }, '>=', 1),
    effects: [{ type: 'powerMod', target: foe('all', creature), amount: -1000 }, { type: 'powerMod', target: own('all'), amount: 1000 }],
  }),
  '自分の火と自然を両方持つクリーチャーがバトルゾーンに出た時、相手のクリーチャーを１体選ぶ。その２体をバトルさせる。': on({ when: 'onOtherSummon', who: 'self', filter: { ...creature, ...both('fire', 'nature') }, effects: [{ type: 'fight', fighter: 'event', target: foe(1, creature) }] }),
  'ターンの終わりに、自分のクリーチャーをすべてアンタップする。': cast({ type: 'atTurnEnd', effects: [{ type: 'untap', target: own('all') }] }),
  '自分のクリーチャー１体は、次の自分のターンのはじめまでパワーを+5000され、このターン、シールドをもう１つブレイクする。': cast(
    { type: 'powerMod', target: own(1), amount: 5000, untilNextTurn: true },
    { type: 'grantKeyword', target: that('battle'), keywords: { extraBreak: 1 } },
  ),
  'マナ武装 ２：自分のマナゾーンに多色カードが２枚以上あれば、このターン、自分のクリーチャーすべてのパワーを、バトル中+2000する。': cast(
    when(count({ zone: 'mana', filter: multi }, '>=', 2), [{ type: 'turnStatic', static: { type: 'powerMod', amount: 2000, battleOnly: true, appliesTo: { owner: 'self', filter: creature } } }]),
  ),
  'このターン、自分のクリーチャー１体は「スレイヤー」を得、アンタップしているクリーチャーを攻撃できる。': cast({ type: 'grantKeyword', target: own(1), keywords: { slayer: true, attackUntapped: true } }),

  // ── DMR-22 ──
  '自分のターン中に相手のクリーチャーがタップした時、バトルゾーンに自分のD２フィールドがあれば、次の相手のターンのはじめにそのクリーチャーはアンタップしない。': on({ when: 'onOtherTap', who: 'opponent', duringTurn: 'self', condition: haveD2, effects: [{ type: 'skipNextUntap', target: EVENT }] }),
  'バトルゾーンに自分のD２フィールドがあれば、自分のクリーチャーはすべて、種族にソニック・コマンドを追加する。': statics({ type: 'addRace', race: 'ソニック・コマンド', ifOwn: { typeLabelIncludes: 'D2フィールド' } }),
  'バトルゾーンに自分のD２フィールドがなければ、自分のターンのはじめにこのクリーチャーはアンタップしない。': statics({ type: 'grantKeyword', keywords: { noUntap: true }, appliesTo: SELF, condition: { type: 'not', condition: haveD2 } }),
  'このクリーチャーがアンタップした時、そのターン、自分のクリーチャーはすべて、パワーを+5000され、シールドをさらに１枚ブレイクする。': on({ when: 'onUntap', effects: [{ type: 'powerMod', target: own('all'), amount: 5000 }, { type: 'grantKeyword', target: own('all'), keywords: { extraBreak: 1 } }] }),
  '「スピードアタッカー」を持つクリーチャーはすべて、バトルゾーンに出たターン、攻撃できない。': statics({ type: 'speedAttackersWait' }),
  '自分のD２フィールドがバトルゾーンにある時、誰もD２フィールドをバトルゾーンに出せない。': statics({ type: 'cannotUse', who: 'both', filter: d2, condition: haveD2 }, { type: 'cannotEnter', who: 'both', filter: d2, condition: haveD2 }),
  'このクリーチャーがどこからでも墓地に置かれた時、バトルゾーンに自分のD２フィールドがあれば、このクリーチャーを自分の墓地から手札に戻す。': on({ when: 'onSelfMoved', movedTo: 'graveyard', condition: haveD2, effects: [mv(selfInGrave, 'hand')] }),
  '自分のターンのはじめに、自分の《P・P・P・P》がバトルゾーン、マナゾーン、墓地それぞれに１体あれば、自分の手札にある《P・P・P・P》を見せてもよい。そうしたら、自分はゲームに勝つ。': on({
    when: 'onTurnStart',
    who: 'self',
    optional: true,
    condition: { type: 'and', conditions: (['battle', 'mana', 'graveyard', 'hand'] as const).map((zone) => count({ zone, filter: { nameIncludes: 'P・P・P・P' } }, '>=', 1)) },
    effects: [{ type: 'winGame' }],
  }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を表向きにする。そのカードのコストが奇数なら、カードを５枚引く。': enter(...topIs({ costParity: 1 }, { type: 'draw', count: 5 })),
  '自分がゲームに負ける時、または相手がゲームに勝つ時、かわりに自分の山札の上から１枚目を表向きにする。そのカードのコストが奇数なら、カードを５枚引く。偶数なら、自分はゲームに負ける。': { replacements: [{ event: 'lose', subject: 'self', instead: 'revealOdd' }] },
  '自分の手札が10枚以上なら、このクリーチャーはパワー+10000と「Q・ブレイカー」を得、ブロックされない。': statics(
    { type: 'powerMod', amount: 10000, appliesTo: SELF, condition: count({ zone: 'hand' }, '>=', 10) },
    { type: 'grantKeyword', keywords: { breaker: 4, unblockable: true }, appliesTo: SELF, condition: count({ zone: 'hand' }, '>=', 10) },
  ),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を墓地に置く。その後、コスト１のクリーチャー、コスト２のクリーチャー、コスト３のクリーチャーをそれぞれ１体、自分の墓地からバトルゾーンに出す。': enter(
    { type: 'deckTopTo', count: 3, to: 'graveyard' },
    ...[1, 2, 3].map((c) => mv(mine('graveyard', 1, { ...creature, minCost: c, maxCost: c }), 'battle')),
  ),
  'このクリーチャーがバトルゾーンに出た時、相手の「ブロッカー」を持つクリーチャーをすべて、破壊する。その後、このクリーチャーは、こうして破壊したクリーチャー１体につき相手のシールドを１つブレイクする。': enter(
    { type: 'destroy', target: foe('all', { ...creature, hasKeyword: 'blocker' }) },
    { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'breakShields', count: 1 }] },
  ),
  '次の相手のターンの終わりまで、相手のクリーチャーは攻撃もブロックもできず、アンタップしない。': cast({ type: 'turnStatic', untilNextTurn: true, static: { type: 'grantKeyword', keywords: { cannotAttack: true, cannotBlock: true, noUntap: true }, appliesTo: { owner: 'opponent', filter: creature } } }),
  '自分の多色カードをマナゾーンに置いた時、カードを１枚引いてもよい。': on({ when: 'onManaPut', filter: multi, optional: true, effects: [{ type: 'draw', count: 1 }] }),
  '相手がカードを引いた時、相手は自身の手札を１枚選び、捨ててもよい。相手がそうしなければ、自分はカードを２枚引いてもよい。': on({
    when: 'onDraw',
    who: 'opponent',
    effects: [
      when(
        { type: 'compare', left: { who: 'opponent', zone: 'hand' }, op: '>=', right: 1 },
        [{ type: 'chooseOne', chooser: 'opponent', options: [{ label: '手札を１枚捨てる', effects: [mv({ owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, 'graveyard')] }, { label: '捨てない（相手が２枚引く）', effects: [may({ type: 'draw', count: 2 })] }] }],
        [may({ type: 'draw', count: 2 })],
      ),
    ],
  }),
  'Dスイッチ：自分のターンの終わりに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、相手のタップしているクリーチャーすべてを、表向きのまま、新しい１つのシールドにまとめて持ち主のシールドゾーンに置く。': on({ ...dSwitch({ type: 'foeTappedToPile' }), when: 'onTurnEnd' }),
  '自分のターンの終わりに、自分のクリーチャーを１体、破壊してもよい。そうしたら、そのクリーチャーよりコストが最大２大きい、水の進化ではないクリーチャーを１体、自分の手札からバトルゾーンに出す。': on({
    when: 'onTurnEnd',
    who: 'self',
    effects: [
      { type: 'destroy', target: { ...own(1), upTo: true } },
      { type: 'ifChosen', then: [mv(mine('hand', 1, { ...creature, civilization: 'water', nonEvolution: true }, { maxCostOfChosen: true, chosenCostPlus: 2 }), 'battle')] },
    ],
  }),
  'Dスイッチ：自分のクリーチャーがバトルゾーンに出て、その能力がトリガーする時、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、その能力は１度のかわりに２度トリガーする。': on({ ...dSwitch({ type: 'repeatSummonTriggers', target: EVENT }), when: 'onOtherSummon', filter: { hasOnSummonAbility: true } }),
  '火のクリーチャーとバトル中、このクリーチャーのパワーを+4000する': { keywords: { battlePowerVs: { race: '', civilizations: ['fire'], amount: 4000 } } },
  'このクリーチャーがバトルゾーンに出た時、ドラゴン以外をすべて破壊する': enter({ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { not: { race: 'ドラゴン' } } } }),
  '相手の手札を見て、その中からコストが一番大きいカードを１枚選び、捨てさせる。その後、そのコスト以下のクリーチャーを１体、自分の墓地から手札に戻す。': cast(
    { type: 'lookAtHand' },
    mv({ owner: 'opponent', zone: 'hand', count: 1, filter: { highestCostInZone: true } }, 'graveyard'),
    { type: 'ifChosen', then: [mv(mine('graveyard', 1, creature, { maxCostOfChosen: true }), 'hand')] },
  ),
  'このターン、次に自分が召喚する火のドラゴンのコストを最大５少なくしてもよい。ただし、コストは０以下にならない。そのクリーチャーがバトルゾーンに出た時、そのクリーチャーに「スピードアタッカー」を与える。': cast({ type: 'nextSummonDiscount', amount: 5, min: 1, filter: { ...dragon, civilization: 'fire' }, grant: { speedAttacker: true } }),
  'コスト１のクリーチャーは、それよりパワーの大きいクリーチャーに攻撃されない。': statics({ type: 'grantKeyword', keywords: { notAttackedByStronger: true }, appliesTo: { owner: 'any', filter: { ...creature, minCost: 1, maxCost: 1 } } }),
  'Dスイッチ：自分のターンに、１枚目のカードを引いた時、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、自分のクリーチャーをすべてアンタップする。': on({ ...dSwitch({ type: 'untap', target: own('all') }), when: 'onDraw', firstDrawOwnTurn: true }),
  '自分の山札の上から３枚を表向きにする。その中に光のクリーチャー、水のクリーチャー、呪文があれば、この攻撃を中止させ、自分はこのターン、もう攻撃されない。': cast(
    { type: 'lookAtTop', count: 3, pickCount: 3, pickAll: true, pickTo: 'none', restTo: 'top' },
    when({ type: 'and', conditions: [{ ...creature, civilization: 'light' as const }, { ...creature, civilization: 'water' as const }, { cardType: 'spell' as const }].map((filter): Condition => ({ type: 'chosenMatches', any: true, filter })) }, [
      { type: 'cancelAttack' },
      { type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'opponent', filter: creature } } },
    ]),
  ),
  '呪文の効果によって相手がクリーチャーを選ぶ時、自分のクリーチャーは選べない。': statics({ type: 'grantKeyword', keywords: { untargetableBySpellCost: 99 }, appliesTo: { owner: 'self', filter: creature } }),
  'Dスイッチ：相手のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、そのターン相手のクリーチャーが攻撃する時、可能であればクリーチャーを攻撃する。': on({
    ...dSwitch({ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { attackCreaturesIfAble: true }, appliesTo: { owner: 'opponent', filter: creature } } }),
    who: 'opponent',
  }),
  '自分のターンの終わりに、クリーチャーを１体、自分の墓地から手札に戻してもよい。': on({ when: 'onTurnEnd', who: 'self', effects: [mv(mine('graveyard', 1, creature, { upTo: true }), 'hand')] }),
  'Dスイッチ：自分のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、自分の手札からクリーチャーを好きな数捨てる。その数だけ、相手は自身のクリーチャーを選び、破壊する。': on(
    dSwitch(mv(mine('hand', 99, creature, { upTo: true }), 'graveyard'), { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'destroy', target: { ...foe(1, creature), chooser: 'owner' } }] }),
  ),
  '自分のマナゾーンにあるカードの枚数より小さいコストを持つ、進化ではないクリーチャーを１体、自分のマナゾーンからバトルゾーンに出す。それが火または自然のクリーチャーなら、相手のクリーチャーを１体選んでもよい。その２体をバトルさせる。': cast(
    mv(mine('mana', 1, { ...creature, nonEvolution: true, costBelowCount: { who: 'self', zone: 'mana' } }), 'battle'),
    when({ type: 'chosenMatches', filter: { ...creature, civilizations: ['fire', 'nature'] } }, [{ type: 'fight', fighter: 'chosen', target: { ...foe(1, creature), upTo: true } }]),
  ),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から５枚を見る。その中から、コマンドを１体またはD２フィールドを１枚選び、相手に見せてから自分の手札に加えてもよい。その後、残りを好きな順序で自分の山札の一番下に置く。': enter({ type: 'lookAtTop', count: 5, pickCount: 1, pickFilter: { anyOf: [{ ...creature, race: 'コマンド' }, d2] }, pickTo: 'hand', restTo: 'deckBottom' }),
  '侵略ZERO：相手のターンの終わりに、そのターン相手がコストを支払わずにクリーチャーをバトルゾーンに出していたら、このD２フィールドを自分の手札からバトルゾーンに出してもよい。': { handTriggers: [{ when: 'opponentTurnEnd', invasionZero: true, condition: { type: 'enteredFreeThisTurn', who: 'opponent' } }] },
  '自分のターン、１枚目のカードを引く時、自分のマナゾーンのカードを２枚タップしてもよい。そうしたら、このクリーチャーをアンタップする。': wakeByMana(2),
  '自分のターン、１枚目のカードを引く時、自分のマナゾーンのカードを３枚タップしてもよい。そうしたら、このクリーチャーをアンタップする。': wakeByMana(3),
  '自分の山札の上から１枚目を表向きにして、新しいシールドとして自分のシールドゾーンに置く。': cast({ type: 'addShieldFromDeck', count: 1, faceUp: true }),
  'バトルゾーンにある自分のクリーチャー１体につき、相手のクリーチャーを１体選んでもよい。それらのクリーチャー同士をバトルさせる。': cast({ type: 'fightEach' }),
  'このクリーチャーは多色ではないクリーチャーに攻撃されない。': { keywords: { notAttackedBy: { not: multi } } },
  'バトルゾーンに自分の水のクリーチャーがあれば、このクリーチャーはブロックされず、種族にエンジェル・ドラゴンを追加する。': withCiv('water', 'エンジェル・ドラゴン', { unblockable: true }),
  'バトルゾーンに自分の闇のクリーチャーがあれば、このクリーチャーに「スレイヤー」を与え、種族にクリスタル・ドラゴンを追加する。': withCiv('darkness', 'クリスタル・ドラゴン', { slayer: true }),
  'バトルゾーンに自分の火のクリーチャーがあれば、このクリーチャーは種族にデーモン・ドラゴンを追加し、バトル中破壊されない。': withCiv('fire', 'デーモン・ドラゴン', { battleImmuneVsPowerAtMost: 1e9 }),
  'バトルゾーンに自分の自然のクリーチャーがあれば、このクリーチャーのパワーを+2000し、「W・ブレイカー」を与え、種族にメガ・ドラゴンを追加する。': statics(...withCiv('nature', 'メガ・ドラゴン', { breaker: 2 }).statics!, { type: 'powerMod', amount: 2000, appliesTo: SELF, condition: haveCiv('nature') }),
  'バトルゾーンに自分の光のクリーチャーがあれば、このクリーチャーは種族にジュラシック・ドラゴンを追加し、自分のターンの終わりにアンタップする。': {
    ...statics({ type: 'addRace', onlySelf: true, ifOwn: { civilization: 'light' }, race: 'ジュラシック・ドラゴン' }),
    ...on({ when: 'onTurnEnd', who: 'self', condition: haveCiv('light'), effects: [{ type: 'selfAction', action: 'untap' }] }),
  },
  '禁断機動：このクリーチャーの封印がすべてなくなった時、このターンの後に自分のターンを追加する。': on({ when: 'onSealsCleared', effects: [{ type: 'extraTurn' }] }),

  // ── DMX-23 ──
  'このクリーチャーの攻撃の終わりに、火と自然を両方持つドラゴンを１体、自分の手札から捨ててもよい。そうしたら、このクリーチャーをアンタップする。': on({
    when: 'onAttackEnd',
    effects: [mv(mine('hand', 1, { ...dragon, ...creature, ...both('fire', 'nature') }, { upTo: true }), 'graveyard'), { type: 'ifChosen', then: [{ type: 'selfAction', action: 'untap' }] }],
  }),
  'このクリーチャーが攻撃する時、バトルゾーンにある相手のコスト８以下のカードを１枚選び、持ち主の墓地に置く。その後、プレイヤーを１人選んでもよい。そのプレイヤーは、自身の墓地のカードをすべて山札に加えてシャッフルする。': on({
    when: 'onAttack',
    effects: [mv({ owner: 'opponent', zone: 'battle', count: 1, allCards: true, filter: { maxCost: 8 } }, 'graveyard'), may({ type: 'graveyardToDeck', who: 'choose' })],
  }),
  'このクリーチャーが攻撃またはブロックする時、カードを１枚引く。その後、コスト７以下の呪文を１枚、コストを支払わずに自分の手札から唱えてもよい。': on(
    ...(['onAttack', 'onBlock'] as const).map((w): TriggeredAbility => ({ when: w, effects: [{ type: 'draw', count: 1 }, { type: 'playFromHandFree', filter: { cardType: 'spell', maxCost: 7 } }] })),
  ),
  '自分のクリーチャーがバトルゾーンを離れる時、かわりに自分のシールドを２つ手札に戻してもよい。ただし、その「S・トリガー」は使えない。': { replacements: [{ event: 'leaveBattle', subject: 'anyOwn', instead: 'escape', count: 2, optional: true }] },
  'このクリーチャーが攻撃する時、相手のクリーチャーを１体破壊する。その後、バトルゾーンに自分のD２フィールドがあれば、相手のクリーチャーをもう１体破壊する。': on({ when: 'onAttack', effects: [{ type: 'destroy', target: foe(1, creature) }, when(haveD2, [{ type: 'destroy', target: foe(1, creature) }])] }),
  'このクリーチャーが攻撃する時、相手のクリーチャーを１体選び、相手はそれに封印を２つ付ける。': on({ when: 'onAttack', effects: [{ type: 'seal', target: foe(1, creature), count: 2 }] }),
  'このクリーチャーがバトルゾーンに出た時、自分のD２フィールドがバトルゾーンにあれば、自分の墓地にあるクリーチャーをすべて山札に加えてシャッフルする。その後、それと同じ枚数、カードを引く。': on({
    when: 'onSummon',
    condition: haveD2,
    effects: [mv(mine('graveyard', 'all', creature), 'deckBottom'), { type: 'shuffleDeck' }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 1 }] }],
  }),
  '自分のマナゾーンにカードを置いた時、相手のクリーチャーを１体選び、タップしてもよい。': on({ when: 'onManaPut', effects: [{ type: 'tap', target: { ...foe(1, creature), upTo: true } }] }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目をマナゾーンに置き、その後さらにもう１枚を裏向きのまま、新しいシールドとして自分のシールドゾーンに置く。': enter({ type: 'addManaFromDeck', count: 1 }, topToShield),
  '自分の山札の上から３枚を表向きにする。その中から光のコマンド１体と光の呪文１枚を手札に加える。その後、残りを好きな順序で山札の一番下に置く。': cast({
    type: 'lookAtTop',
    count: 3,
    pickCount: 1,
    mustPick: true,
    pickFilter: { ...creature, civilization: 'light', race: 'コマンド' },
    pickTo: 'hand',
    more: [{ pickCount: 1, mustPick: true, pickFilter: { cardType: 'spell', civilization: 'light' }, pickTo: 'hand' }],
    restTo: 'deckBottom',
  }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を見る。そのカードを自分のマナゾーンに置くか、または新しいシールドとして自分のシールドゾーンに裏向きにして置く。': enter({ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickTo: 'mana', pickToAlt: 'shield', restTo: 'top' }),
  // shortcut: 封印が離れるのは墓地に置かれる時だけを見る（ほかの場所へ移す効果は今のところない）
  '自分の封印が離れた時、カードを１枚引いてもよい。': on({ when: 'onOwnSealToGrave', optional: true, effects: [{ type: 'draw', count: 1 }] }),
  'シンパシー：自分の封印': { selfCost: { amount: 1, per: { who: 'self', zone: 'seal' }, unit: 1, min: 1 } },
  '自分の封印を墓地に置いた時、カードを１枚引いてもよい。': on({ when: 'onOwnSealToGrave', optional: true, effects: [{ type: 'draw', count: 1 }] }),
  '自分のクリーチャーがバトルする時、カードを２枚引いてもよい。そうしたら、自分の手札を１枚捨てる。そのカードがクリーチャーなら、バトルしている自分のクリーチャーのパワーを、バトルの終わりまで+5000する。': on({
    when: 'onOwnBattle',
    optional: true,
    effects: [{ type: 'draw', count: 2 }, mv(mine('hand', 1), 'graveyard'), when({ type: 'chosenMatches', filter: creature }, [{ type: 'powerMod', target: EVENT, amount: 5000, thisBattle: true }])],
  }),

  // ── DMX-24 ──
  '自分の山札の上から５枚を墓地に置く。その中にゴッドがあり、バトルゾーンにある自分のゴッドとリンクできるなら、そのカードをバトルゾーンに出してリンクしてもよい。': cast({ type: 'linkGods', zone: 'graveyard', max: 1, mill: 5 }),
  '相手の進化クリーチャーと相手の「スピードアタッカー」を持つクリーチャーはすべて、バトルゾーンにタップして置く。': statics({ type: 'opponentEntersTapped', filter: { anyOf: [{ evolution: true }, { hasKeyword: 'speedAttacker' }] } }),
  '自分の進化ではないクリーチャーを１体、マナゾーンに置く。そうしたら、自分のマナゾーンにあるカードの枚数以下のコストを持つ進化クリーチャーを１体、自分のマナゾーンからバトルゾーンに出す。': cast(
    mv(own(1, { ...creature, nonEvolution: true }), 'mana'),
    { type: 'ifChosen', then: [mv(mine('mana', 1, { evolution: true, maxCostCount: { who: 'self', zone: 'mana' } }), 'battle')] },
  ),
  '自分のジャイアントの召喚コストを最大２、少なくしてもよい。ただし、コストは０以下にならない。': statics({ type: 'costMod', amount: -2, appliesTo: { owner: 'self', filter: { ...creature, race: 'ジャイアント' } } }),
  '次のうちいずれか１つを選ぶ。名前に《ボルメテウス》とある自分のクリーチャーがバトルゾーンにあれば、両方選んでもよい。▶相手のパワー6000以下のクリーチャーを１体破壊する。▶相手のクリーチャーをすべてタップする。': cast({
    ...(one(['パワー6000以下を１体破壊', [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 6000 }) }]], ['相手のクリーチャーをすべてタップ', [{ type: 'tap', target: foe('all', creature) }]]) as Extract<EffectDef, { type: 'chooseOne' }>),
    bothIf: count({ zone: 'battle', filter: { ...creature, nameIncludes: 'ボルメテウス' } }, '>=', 1),
  }),
  '自分のターンの終わりに、そのターン、このクリーチャーがシールドをブレイクしていたら、このクリーチャーを自分の手札に戻す。': on({ when: 'onTurnEnd', who: 'self', condition: { type: 'brokeShieldThisTurn' }, effects: [{ type: 'selfAction', action: 'toHand' }] }),
  'メタモーフ（自分のマナゾーンに７枚以上カードがあれば、この呪文は次の m 能力を得る）m 自分の山札の上から、１枚のかわりに、３枚をマナゾーンに置く。': on({ when: 'onCast', insteadOfOthersIf: count({ zone: 'mana' }, '>=', 7), effects: [{ type: 'addManaFromDeck', count: 3 }] }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札を見る。その中からコスト６以下の、クリーチャーではないカードを１枚選び、相手に見せてから自分の手札に加えてもよい。山札をシャッフルし、その後、そのカードを手札からコストを支払わずに使う。': enter(
    { type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { maxCost: 6, not: creature }, pickTo: 'hand', restTo: 'shuffle' },
    { type: 'ifChosen', then: [{ type: 'playFree', target: that('hand') }] },
  ),
  'このクリーチャーが攻撃する時、相手のマナゾーンからカードを１枚選んでもよい。相手はそのカードを自身の墓地に置く。': on({ when: 'onAttack', effects: [mv({ owner: 'opponent', zone: 'mana', count: 1, upTo: true }, 'graveyard')] }),
};

export const CIV: Record<string, 'light' | 'water' | 'darkness' | 'fire' | 'nature'> = { 光: 'light', 水: 'water', 闇: 'darkness', 火: 'fire', 自然: 'nature' };
const civOf = (x?: string): CardFilter => (x ? { civilization: CIV[x] } : {});

type Rule<T> = [RegExp, (m: RegExpMatchArray) => T];

/** 古い言い回しの言い換え（officialPatterns の REWRITES に混ぜる。ふつうに読めない行だけにかかる） */
export const X_REWRITES: [RegExp, string][] = [
  [/数字をひとつ言う/g, '数字を1つ言う'],
  [/《([^》]+)》と名前にある/g, '名前に《$1》とある'],
  [/自分のシールドがひとつもなければ/g, '自分のシールドが0つ以下なら'],
  [/(山札の上から\d+枚目)を裏向きにして、新しいシールド/g, '$1を裏向きのまま、新しいシールド'],
  [/それが([^、。]+)なら自分の手札に加え、それ以外なら山札の(?:一番)?下に置く/g, 'それが$1なら手札に加える。それ以外なら山札の下に置く'],
  [/相手のシールドカードを/g, '相手のシールドを'],
  [/^この呪文を、?唱えた後、自分の墓地に置く/, 'この呪文を唱えた後、墓地に置く'],
  [/このクリーチャーを選ぶことはできない/g, 'このクリーチャーは選べない'],
  [/バトルゾーンにある自分のクリーチャーはブロックされない/g, '自分のクリーチャーはブロックされない'],
  [/時、(コストの大きいほうに裏返す)/, '時、このクリーチャーを$1'],
  [/それが([^、。]+)なら、自分の手札に加える。\1以外なら、?山札の(?:一番)?下に置く/g, 'それが$1なら手札に加える。それ以外なら山札の下に置く'],
  [/タップしていない/g, 'アンタップしている'],
  [/攻撃する場合、可能なら/g, '攻撃するなら、可能なら'],
  [/相手に見せてから自分の手札/g, '相手に見せてから手札'],
  [/を1枚裏向きにして、新しいシールドとして(?:自分の)?シールドゾーンに(?:加え|置い)て/g, 'を1枚シールド化して'],
  [/(リンク[:：].*?このクリーチャーを)すべて裏返しリンクさせる/, '$1裏返しリンクさせる'],
];

export const X_LINES: Rule<LineDef>[] = [
  [
    /^自分のターンの終わりに、(?:バトルゾーンにある)?自分のタップしている([^、。]+?)1体につき(?:1枚、カードを|、?カードを1枚)引く$/,
    (m) => on({ when: 'onTurnEnd', effects: [{ type: 'repeat', per: { who: 'self', zone: 'battle', filter: { race: m[1], tapped: true } }, unit: 1, effects: [{ type: 'draw', count: 1 }] }] }),
  ],
  [/^このカードは、?4枚以上デッキに入れることができる$/, () => ({ keywords: {} })], // 枚数制限は deck/rules.ts の anyCopiesAllowed
  [/^この呪文を、?唱えた後、(?:自分の)?墓地に置くかわりに(?:自分の)?山札に加えてシャッフルする$/, () => ({ keywords: { spellToDeck: 'shuffle' } })],
  // 「自分の〜と相手のクリーチャーを1体ずつ選んでもよい。その選んだクリーチャー2体をバトルさせる」
  [
    /^このクリーチャーが(?:バトルゾーンに)?出た時、自分の(クリーチャー|[^、。]+?または[^、。]+?)(?:を1体)?と、?相手のクリーチャーを1体(?:ずつ)?選んでもよい。(?:その)?選んだクリーチャー2体をバトルさせる$/,
    (m) => on({ when: 'onSummon', optional: true, effects: [{ type: 'fightPair', eachSide: true, target: foe(1, creature), ownFilter: m[1] === 'クリーチャー' ? creature : { ...creature, races: m[1].split('または') } }] }),
  ],
  // 「自分のクリーチャーが攻撃する時、それがそのターンはじめての攻撃であれば、山札の上を表向きに…クリーチャーなら手札、それ以外ならマナ」
  [
    /^自分のクリーチャーが攻撃する時、それがそのターンはじめての攻撃であれば、自分の山札の上から1枚目を表向きにしてもよい。それがクリーチャーなら自分の手札に加え、それ以外ならマナゾーンに置く$/,
    () => on(...(['onAttack', 'onOtherAttack'] as const).map((w): TriggeredAbility => ({ when: w, who: 'self', optional: true, condition: { type: 'firstAttackThisTurn' }, effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickFilter: creature, pickTo: 'hand', restTo: 'mana' }] }))),
  ],
  [/^この呪文を、?唱えた後、(?:自分の)?墓地に置くかわりに山札の一番下に置く$/, () => ({ keywords: { spellToDeck: 'bottom' } })],
  [/^(?:バトルゾーンに)?出る時、このクリーチャーはタップして(?:置く|出る)$/, () => ({ keywords: { entersTapped: true } })],
  // 「龍解：自分のドラゴンが攻撃する時、そのターン2度目のドラゴンによる攻撃であれば、攻撃の後、〜」（ガイハートは「2度目のクリーチャー攻撃」）
  [
    /^龍解:自分の(ドラゴン|クリーチャー)が攻撃する時、そのターン(\d+)度目の\1(?:による)?攻撃であれば、攻撃の後、このドラグハートをクリーチャー側に裏返し、アンタップする$/,
    (m) => {
      const filter = m[1] === 'ドラゴン' ? dragon : creature;
      return on({ when: 'onOtherAttack', who: 'self', filter, condition: nthAttack(Number(m[2]), filter), effects: [{ type: 'afterAttack', effects: [solve] }] });
    },
  ],
];

export const X_SENTENCES: Rule<EffectDef[]>[] = [
  // 1つずつ、どのカードの封印かを選ぶ
  [/^自分の封印を(ひとつ|\d+つ)、?墓地に置く$/, (m) => Array.from({ length: m[1] === 'ひとつ' ? 1 : parseInt(m[1], 10) }, (): EffectDef => ({ type: 'removeOwnSeals', count: 1, must: true }))],
  [/^この呪文を唱えた後、墓地に置くかわりに(?:自分の)?手札に戻す$/, () => [{ type: 'returnThisSpell' }]],
  [/^(?:自分の)?マナゾーンのカードを(\d+)枚までアンタップする$/, (m) => [{ type: 'untap', target: { owner: 'self', zone: 'mana', count: Number(m[1]), upTo: true } }]],
  // 「コスト3以下のドラグハートを1枚、またはコスト5以下の闇のドラグハートを1枚、自分の超次元ゾーンからバトルゾーンに出す」
  [
    /^コスト(\d+)以下のドラグハートを?1枚、?または、?(?:(光|水|闇|火|自然)の)?コスト(\d+)以下の(?:(光|水|闇|火|自然)の)?ドラグハートを1枚、?自分の超次元ゾーンからバトルゾーンに出す$/,
    (m) => [fromHyper({ ...dragheart, anyOf: [{ maxCost: Number(m[1]) }, { maxCost: Number(m[3]), ...civOf(m[2] ?? m[4]) }] })],
  ],
];
