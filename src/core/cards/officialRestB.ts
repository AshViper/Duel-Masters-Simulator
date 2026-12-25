// 手動が残っていた公式カードの文（残り分B）。キーは lineDefKey(文)
import { parseAbilityText } from './textParser';
import type { LineDef } from './lineDefs';
import type { AltPlay, CardFilter, Condition, EffectDef, StaticAbility, TargetSpec } from './types';

const EVENT: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'event' };
const SELF: TargetSpec = { owner: 'self', zone: 'battle', count: 'all', filter: { selfOnly: true } };
const foeCreature: TargetSpec = { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } };
const chosen = (zone: TargetSpec['zone'] = 'battle'): TargetSpec => ({ owner: 'any', zone, count: 'all', ref: 'chosen' });
const SPELL = (...effects: EffectDef[]): LineDef => ({ abilities: [{ when: 'onCast', effects }] });
const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const creatureOrTama: CardFilter = { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'tamaseed' }] };
const atLeast = (filter: CardFilter, n: number, zone: 'battle' | 'hand' | 'mana' = 'battle'): Condition => ({ type: 'compare', left: { who: 'self', zone, filter, withPermanents: true }, op: '>=', right: n });
const bySelf = { owner: 'self' as const, onlySelf: true };
const civCount = (civilization: 'light' | 'darkness' | 'nature') => atLeast({ civilization, ...creatureOrTama }, 3);
const altSummon = (alt: AltPlay): LineDef => ({ altPlays: [alt] });
/** 「B・A・D」「J・O・E」を持つジョーカーズ等を手札から出し、ターンの終わりに離す */
const putWith = (filter: CardFilter, count: number, endOfTurn: 'destroy' | 'deckBottomDraw'): EffectDef => ({ type: 'move', target: { owner: 'self', zone: 'hand', count, upTo: true, filter }, to: 'battle', endOfTurn });
const shieldSwap: EffectDef[] = [{ type: 'swapShieldDeckTop' }];
const mugenDraw = (effects: EffectDef[]): LineDef => ({ abilities: [{ when: 'onMugenTap', effects }] });

export const REST_B: Record<string, LineDef | (() => LineDef)> = {
  'シンカパワー:このクリーチャーが進化する時、このターン、自分のクリーチャーが攻撃できない効果をすべて無視する': { abilities: [{ when: 'onEvolved', effects: [{ type: 'turnStatic', static: { type: 'ignoreAttackLocks', appliesTo: { owner: 'self' } } }] }] },
  'このクリーチャーがバトルに勝った時、カードを1枚引く。その後、「B・A・D」を持つビートジョッキーを1体、自分の手札から出してもよい。このターンの終わりに、そのビートジョッキーを破壊する': {
    abilities: [{ when: 'onBattleWin', effects: [{ type: 'draw', count: 1 }, putWith({ race: 'ビートジョッキー', altPlayName: 'B・A・D' }, 1, 'destroy')] }],
  },
  '「ムゲンクライム」能力を使ってこのクリーチャーをタップした時、カードを1枚引く': mugenDraw([{ type: 'draw', count: 1 }]),
  '「ムゲンクライム」能力を使ってこのクリーチャーをタップした時、相手のクリーチャーを1体選び、このターン、そのパワーを-2000する': mugenDraw([{ type: 'powerMod', target: foeCreature, amount: -2000 }]),
  '1から5までの数字を1つ選ぶ。相手の、その数字と同じコストを持つクリーチャーをすべて破壊する': SPELL({ type: 'chooseNumber', min: 1, max: 5 }, { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature', costIsChosenNumber: true } } }),
  'アバレチェーン:自分のクリーチャーが攻撃する時、それがこのターン最初の攻撃なら、コストの合計がそのクリーチャーのコストより少なくなるようクリーチャーを2体まで自分のマナゾーンから選び、バトルゾーンに出してもよい': () => {
    const bring = (attacker: TargetSpec): EffectDef[] => [{ type: 'choose', target: attacker }, { type: 'move', target: { owner: 'self', zone: 'mana', count: 2, upTo: true, maxTotalCostOfChosen: true, chosenCostPlus: -1, filter: { cardType: 'creature' } }, to: 'battle' }];
    const condition: Condition = { type: 'abareAttack' };
    return { abilities: [{ when: 'onAttack', condition, effects: bring(SELF) }, { when: 'onOtherAttack', who: 'self', condition, effects: bring(EVENT) }] };
  },
  'このクリーチャーがクリーチャーに付けられた時、自分の山札の上から2枚を表向きにする。その中のオーラをすべて自分の手札に加え、残りを好きな順序で自分の山札の一番下に置く': {
    abilities: [{ when: 'onAttached', effects: [{ type: 'lookAtTop', count: 2, pickCount: 2, pickAll: true, pickFilter: { typeLabelIncludes: 'オーラ' }, pickTo: 'hand', restTo: 'deckBottom' }] }],
  },
  'オシオキムーン:カードが自分のシールドゾーンを離れた時、そのターン、このクリーチャーはすべてのバトルに勝ち、このクリーチャーが相手プレイヤーを攻撃できない能力を無視する': {
    abilities: [{ when: 'onShieldLeft', who: 'self', effects: [{ type: 'grantKeyword', target: 'self', keywords: { winsAllBattles: true, ignoreCannotAttackPlayers: true } }] }],
  },
  'カードは相手のマナゾーンを離れない': statics({ type: 'manaLocked' }),
  'クリーチャーを1体、自分の手札から捨ててもよい。そうしたら、相手のクリーチャーを1体選ぶ。このターン、その捨てたクリーチャーのパワーと同じだけ、選んだクリーチャーのパワーを少なくする': SPELL(
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'creature' } }, to: 'graveyard' },
    { type: 'ifChosen', then: [{ type: 'powerMod', target: foeCreature, amount: 0, lessChosenPower: true }] },
  ),
  'これを付けたクリーチャーに「パワード・ブレイカー」を与える': statics({ type: 'grantKeyword', keywords: { poweredBreaker: true }, appliesTo: { owner: 'self', equipped: true } }),
  'このクリーチャーがクリーチャーに付けられた時、相手のそのクリーチャーよりパワーが小さいクリーチャーをすべて、持ち主の手札に戻す。こうして6体以上が手札に戻されたなら、このターンの後にもう一度自分のターンを行う': () => {
    const base = parseAbilityText('このクリーチャーがクリーチャーに付けられた時、相手のそのクリーチャーよりパワーが小さいクリーチャーをすべて、持ち主の手札に戻す。', 'creature').abilities[0];
    return { abilities: [{ ...base, effects: [...base.effects, { type: 'ifChosen', min: 6, then: [{ type: 'extraTurn' }] }] }] };
  },
  'コスト5以下のクリーチャーを攻撃中、このクリーチャーに「スレイヤー」を与える': statics({ type: 'grantKeyword', keywords: { slayer: true }, appliesTo: bySelf, condition: { type: 'attackingCreature', filter: { maxCost: 5 } } }),
  'このカードを引いた時、このカード以外に自分の手札が1枚もなければ、表向きにしてもよい。そうしたら、相手のクリーチャーを1体破壊する': {
    abilities: [{ when: 'onSelfDrawn', optional: true, condition: { type: 'compare', left: { who: 'self', zone: 'hand' }, op: '<=', right: 1 }, effects: [{ type: 'destroy', target: foeCreature }] }],
  },
  'このクリーチャーがバトルゾーンに出た時、次の相手のターン、相手のクリーチャーはすべて、可能なら自分を攻撃する': {
    abilities: [{ when: 'onSummon', effects: [{ type: 'turnStatic', untilNextTurn: true, onlyOpponentTurn: true, static: { type: 'grantKeyword', keywords: { mustAttack: true, mustTargetPlayer: true }, appliesTo: { owner: 'opponent', filter: { cardType: 'creature' } } } }] }],
  },
  'このクリーチャーが攻撃する時、可能なら相手プレイヤーを攻撃する': statics({ type: 'grantKeyword', keywords: { mustTargetPlayer: true }, appliesTo: bySelf }),
  '相手のクリーチャーが攻撃する時、可能なら自分を攻撃する': statics({ type: 'grantKeyword', keywords: { mustTargetPlayer: true }, appliesTo: { owner: 'opponent', filter: { cardType: 'creature' } } }),
  'このクリーチャーがバトルゾーンに出た時、自分の他のクリーチャーを1体選び、このターン、その次の攻撃の終わりに、そのクリーチャーをアンタップする': {
    abilities: [{ when: 'onSummon', effects: [{ type: 'markCreature', mark: 'untapAfterAttack', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature', excludeSelf: true } } }] }],
  },
  '自分のクリーチャーを1体選ぶ。このターン、そのクリーチャーがはじめてタップした時、アンタップする': SPELL({ type: 'markCreature', mark: 'untapOnTap', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }),
  '自分のクリーチャーを1体選ぶ。このターン、そのクリーチャーがバトルに勝った時、アンタップする': SPELL({ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, keywords: { untapOnBattleWin: true } }),
  'このクリーチャーがバトルゾーンまたは表向きで自分のシールドゾーンにあれば、自分の他のクリーチャーすべてに「ブロッカー」を与える': statics({ type: 'grantKeyword', inShield: true, keywords: { blocker: true }, appliesTo: { owner: 'self', excludeSelf: true } }),
  'このクリーチャーが出た時、カードを1枚引く。その後、このクリーチャーから進化できるコスト5以下のクリーチャーを1体、自分の手札からこの上に置いてもよい': {
    abilities: [{ when: 'onSummon', effects: [{ type: 'draw', count: 1 }, { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { evolvesOntoSource: true, maxCost: 5, cardType: 'creature' } }, to: 'battle', ontoSource: true }] }],
  },
  'このクリーチャーが攻撃する時、自分のシールド・カードを1枚見る。そのカードを、自分の山札の上から1枚目と入れ替えてもよい': { abilities: [{ when: 'onAttack', effects: shieldSwap }] },
  'このクリーチャーがバトルゾーンに出た時、自分のシールドカードを1枚見る。そのカードと、自分の山札の上から1枚目を入れ替えてもよい': { abilities: [{ when: 'onSummon', effects: shieldSwap }] },
  'このクリーチャーが出た時または攻撃する時、プレイヤー1人の墓地にあるカードを好きな数選ぶ。その持ち主は選ばれたカードを好きな順序で山札の下に置く。その後、選ばれたカードの枚数以下のコストの、相手のクリーチャーを1体破壊してもよい': () =>
    parseAbilityText('このクリーチャーが出た時または攻撃する時、プレイヤー1人の墓地にあるカードを好きな数選ぶ。その持ち主は選ばれたカードを好きな順序で山札の下に置く。その後、選ばれたカードの枚数以下のコストを持つ相手のクリーチャーを1体選び、破壊してもよい。', 'creature'),
  'このクリーチャーが離れる時、かわりに自分のドラグハートを1枚、超次元ゾーンに戻してもよい': {
    replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'payCards', pay: { from: 'battle', count: 1, filter: { typeLabelIncludes: 'ドラグハート' }, to: 'hyperspatial' }, optional: true }],
  },
  'このクリーチャーを召喚する時、自分の、クリーチャー1体またはタマシードを1枚、破壊してもよい。そうしたら、このクリーチャーの召喚コストを4少なくする': altSummon({
    name: '破壊してコスト4軽減', reduce: 4, condition: atLeast(creatureOrTama, 1),
    payFirst: [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: 1, element: true, filter: creatureOrTama } }],
  }),
  'このクリーチャーを召喚する時、自分の手札を1枚捨ててもよい。そうしたら、このクリーチャーの召喚コストを3少なくする': altSummon({
    name: '手札を捨ててコスト3軽減', reduce: 3, condition: atLeast({}, 2, 'hand'),
    payFirst: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }],
  }),
  'このクリーチャーが攻撃する時、カードを1枚引く。その後、コスト5以下のクリーチャーを1体、自分の手札から出してもよい。このターン、そのクリーチャーは「スピードアタッカー」を得、可能なら攻撃し、その攻撃の後、そのクリーチャーを破壊する': {
    abilities: [{ when: 'onAttack', effects: [{ type: 'draw', count: 1 }, { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'creature', maxCost: 5 } }, to: 'battle', grant: { keywords: { speedAttacker: true, mustAttack: true } } }, { type: 'markCreature', mark: 'destroyAfterAttack', target: chosen() }] }],
  },
  'このクリーチャーが攻撃する時、自分のシールドを1つブレイクしてもよい。このようにしてシールドをブレイクしたら、自分のマナゾーンのカードを6枚までアンタップする': {
    abilities: [{ when: 'onAttack', effects: [{ type: 'optional', effects: [{ type: 'breakShields', count: 1, self: true }, { type: 'untap', target: { owner: 'self', zone: 'mana', count: 6, upTo: true, filter: { tapped: true } } }] }] }],
  },
  'このクリーチャーが攻撃する時、自分の手札を2枚まで捨てる。このようにして捨てた手札1枚につき、相手のクリーチャーを1体選び、相手はそれを自身の山札の上または下に置く': {
    abilities: [{ when: 'onAttack', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 2, upTo: true }, to: 'graveyard' }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'choose', target: foeCreature }, { type: 'ownerTopOrBottom' }] }] }],
  },
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から1枚目を表向きにする。それが、【自分マナゾーン枚数以下】のクリーチャーなら、手札に加える。そうでなければ墓地に置く': {
    abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickFilter: { cardType: 'creature', maxCostCount: { who: 'self', zone: 'mana' } }, pickTo: 'hand', restTo: 'graveyard' }] }],
  },
  'アンノウンまたはゼニスを1体、自分の手札からコストを支払わずに召喚してもよい。そのターンの終わりに、そのクリーチャーをバトルゾーンから自分の手札に戻す': SPELL({ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { anyOf: [{ race: 'アンノウン' }, { race: 'ゼニス' }], cardType: 'creature' } }, to: 'battle', endOfTurn: 'hand' }),
  'このクリーチャーが攻撃する時、相手のクリーチャーを1体破壊する。それができなければ、相手は自身の山札の上から5枚を墓地に置く': {
    abilities: [{ when: 'onAttack', effects: [{ type: 'destroy', target: foeCreature }, { type: 'ifChosen', then: [], else: [{ type: 'deckTopTo', count: 5, to: 'graveyard', who: 'opponent' }] }] }],
  },
  'マスター・W・メラビート:このクリーチャーが召喚によって出た時、「J・O・E」能力を持つジョーカーズを2体まで、自分の手札から出す。このターンの終わりに、それらを好きな順序で山札の下に置き、その後、こうして下に置いたクリーチャー1体につき、カードを1枚引く': {
    abilities: [{ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [putWith({ race: 'ジョーカーズ', altPlayName: 'J・O・E' }, 2, 'deckBottomDraw')] }],
  },
  'マスター・W・メラビート:このクリーチャーが召喚によってバトルゾーンに出た時、「J・O・E」能力を持つジョーカーズを2体まで、自分の手札からバトルゾーンに出す。このターンの終わりに、それらを好きな順序で自分の山札の一番下に置き、その後、こうして下に置いたクリーチャー1体につき、カードを1枚引く': {
    abilities: [{ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [putWith({ race: 'ジョーカーズ', altPlayName: 'J・O・E' }, 2, 'deckBottomDraw')] }],
  },
  '各ターンの終わりに、そのターン、クリーチャーが攻撃していれば、そのプレイヤーはシールドを1つ選ぶ。そのシールドの持ち主は、それを自身の手札に加える。その「S・トリガー」を使ってもよい': () => {
    const pick = (who: 'self' | 'opponent') => ({ when: 'onTurnEnd' as const, who, condition: { type: 'turnTally' as const, what: 'attacks' as const, who, min: 1 }, effects: [{ type: 'move' as const, target: { owner: 'any' as const, zone: 'shield' as const, count: 1, ...(who === 'opponent' ? { chooser: 'opponent' as const } : {}) }, to: 'hand' as const, shieldTrigger: true }] });
    return { abilities: [pick('self'), pick('opponent')] };
  },
  '鬼エンド:このクリーチャーがバトルゾーンに出た時、シールドが1つもないプレイヤーがいて、追加ターン中でなければ、このターンの後もう一度自分のターンを行ってもよい。そうしたら、そのターンの終わりに自分のクリーチャーをすべて破壊する': {
    abilities: [{
      when: 'onSummon', optional: true,
      condition: { type: 'and', conditions: [{ type: 'or', conditions: [{ type: 'compare', left: { who: 'self', zone: 'shield' }, op: '<=', right: 0 }, { type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '<=', right: 0 }] }, { type: 'not', condition: { type: 'inExtraTurn' } }] },
      effects: [{ type: 'extraTurn' }, { type: 'atNextTurnStart', effects: [{ type: 'atTurnEnd', effects: [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: 'all', filter: { cardType: 'creature' } } }] }] }],
    }],
  },
  '自分のアビスを召喚する時、コストを2少なくしてもよい。そうしたら、このクリーチャーを破壊する。ただし、そのアビスのコストは0以下にはならない': statics({ type: 'grantAltPlay', filter: { race: 'アビス', cardType: 'creature' }, alt: { name: 'コスト2軽減（破壊）', reduce: 2, min: 1 }, destroySelf: true }),
  '自分のクリーチャー1体とタマシードを1枚選ぶ。その後、相手は自身のクリーチャー1体とタマシードを1枚選ぶ。こうして選ばれなかったクリーチャーとタマシードをすべて破壊する': SPELL({ type: 'keepOneEachToDeck', destroy: true }),
  'シビルカウント3:自分の光のクリーチャーまたは光のタマシードが合計3つ以上あれば、自分のクリーチャーすべてに「ブロッカー」を与える': statics({ type: 'grantKeyword', keywords: { blocker: true }, appliesTo: { owner: 'self' }, condition: civCount('light') }),
  'シビルカウント3:自分の闇のクリーチャーまたは闇のタマシードが合計3つ以上あれば、自分のクリーチャーすべてに「スレイヤー」を与える': statics({ type: 'grantKeyword', keywords: { slayer: true }, appliesTo: { owner: 'self' }, condition: civCount('darkness') }),
  '自分のクリーチャーの「アバレチェーン」のテキストにある「それがこのターン最初の攻撃なら」を、「それがこのターン最初または2度目の攻撃なら」に変える': statics({ type: 'abareSecondAttack' }),
  '自分のシールドがブレイクされる時、このクリーチャーがバトルゾーンまたは表向きで自分のシールドゾーンにあれば、シールドブレイクのかわりに自分の手札を1枚捨ててもよい': statics({ type: 'discardInsteadOfBreak', inShield: true }),
  '自分のターンの終わりに、バトルゾーンにあるタマシードまたはクリーチャーと同じ名前を持つ自然のカードを1枚、自分のマナゾーンから出してもよい。そうしない場合、自分の山札の上から1枚目をマナゾーンに置いてもよい': {
    abilities: [{ when: 'onTurnEnd', who: 'self', effects: [
      { type: 'move', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: { civilization: 'nature', nameInBattle: true } }, to: 'battle' },
      { type: 'ifChosen', then: [], else: [{ type: 'optional', effects: [{ type: 'deckTopTo', count: 1, to: 'mana' }] }] },
    ] }],
  },
  '自分のマナゾーンにカードが4枚以上あれば、コストを支払うかわりに、自分の手札から水または闇のクリーチャーを1体捨て、このクリーチャーを召喚してもよい': altSummon({
    name: '手札を捨てて召喚', cost: 0, min: 0, condition: atLeast({}, 4, 'mana'),
    payFirst: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { cardType: 'creature', excludeSelf: true, anyOf: [{ civilization: 'water' }, { civilization: 'darkness' }] } }, to: 'graveyard' }],
  }),
  '自分の火のクリーチャーが攻撃する時、それがそのターンはじめての攻撃でなければ、この呪文をコストを支払わずに唱えてもよい': {
    handTriggers: [{ when: 'ownAttack', filter: { civilization: 'fire' }, condition: { type: 'not', condition: { type: 'firstAttackThisTurn' } }, effects: [{ type: 'playFromHandFree', filter: { selfOnly: true } }] }],
  },
  '自分の山札の上から5枚を表向きにする。相手はその5枚を2つの束に分ける。自分は一方の束を手札に加え、もう一方を墓地に置く': SPELL({ type: 'splitPiles', count: 5 }),
  '種族を1つ選ぶ。その種族のクリーチャーを3体まで、自分の墓地から手札に戻す': SPELL({ type: 'raceTopThree', count: 3, graveToHand: true }),
  'このクリーチャーがバトルゾーンに出た時、自分のクリーチャーを1体と相手のクリーチャーを1体選んでもよい。選んだ2体をバトルさせる': {
    abilities: [{ when: 'onSummon', optional: true, effects: [{ type: 'fightPair', eachSide: true, target: { owner: 'any', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }] }],
  },
  '相手のクリーチャーが攻撃する時、またはブロックした時、相手は自身のアンタップしているクリーチャーを1体選びタップする': () => {
    const effects: EffectDef[] = [{ type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 1, chooser: 'owner', filter: { cardType: 'creature', untapped: true } } }];
    return { abilities: [{ when: 'onOtherAttack', who: 'opponent', effects }, { when: 'onOtherBlock', who: 'opponent', effects }] };
  },
  '相手のターン中、このクリーチャーが表向きで自分のシールドゾーンにあれば、自分の手札に加えるシールドカードすべてに「S・トリガー」を与える': statics({ type: 'shieldTriggerGrant', inShield: true, shieldOnly: true, duringTurn: 'opponent', filter: {}, allSides: true }),
  '相手のターン中に、このクリーチャーまたは自分の他のクリーチャーが破壊された時、それがこのターンはじめて破壊された自分のクリーチャーなら、GR召喚する': {
    abilities: [
      { when: 'onDestroyed', duringTurn: 'opponent', condition: { type: 'firstOwnDestroyed' }, effects: [{ type: 'grSummon', count: 1 }] },
      { when: 'onOtherDestroyed', who: 'self', duringTurn: 'opponent', condition: { type: 'firstOwnDestroyed' }, effects: [{ type: 'grSummon', count: 1 }] },
    ],
  },
  '相手は手札以外から呪文を唱えられない': statics({ type: 'castOnlyFromHand' }),
  '超天フィーバー:相手のクリーチャーが攻撃する時、自分の水のGRクリーチャーが5体以上あれば、自分の他の水のGRクリーチャーを4体、自分の超GRの下に好きな順序で置いてもよい。そうしたら、そのターンの残りをとばす': () => {
    const gr: CardFilter = { civilization: 'water', typeLabelIncludes: 'GR', cardType: 'creature' };
    return { abilities: [{ when: 'onOtherAttack', who: 'opponent', optional: true, condition: atLeast(gr, 5), effects: [{ type: 'move', target: { owner: 'self', zone: 'battle', count: 4, filter: { ...gr, excludeSelf: true } }, to: 'hyperspatial' }, { type: 'ifChosen', min: 4, then: [{ type: 'skipRestOfTurn' }] }] }] };
  },
  '無敵虹帝:自分がゲームに負ける時、かわりに自分のマナゾーンにあるカードを8枚、シャッフルしてから山札の下に置く': {
    replacements: [{ event: 'lose', subject: 'self', instead: 'payCards', pay: { from: 'mana', count: 8, to: 'deckBottomShuffled' } }],
  },
  '極限ファイナル革命:このクリーチャーがバトルゾーンに出た時、このゲーム中に他の「ファイナル革命」をまだ使っていなければ、次のターン、相手のパワー1000000以下のクリーチャーは、自分を攻撃できない': {
    abilities: [{ when: 'onSummon', onceName: 'ファイナル革命', effects: [{ type: 'useOnce', name: 'ファイナル革命' }, { type: 'turnStatic', untilNextTurn: true, onlyOpponentTurn: true, static: { type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'opponent', filter: { cardType: 'creature', maxPower: 1000000 } } } }] }],
  },
};
