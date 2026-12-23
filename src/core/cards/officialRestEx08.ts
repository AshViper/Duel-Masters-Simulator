// 手動が残っていた公式カードの文（ex08）。BUILT_IN_LINE_DEFS に混ぜる
// 現実のできごと（音楽・天気・会場の人など）は、起きたかどうかをプレイヤーが答える形にする
import type { LineDef, LineDefs } from './lineDefs';
import { secondDragon } from './officialRestEx10';
import type { CardFilter, Condition, EffectDef, Quantity, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const attack = (...effects: EffectDef[]): LineDef => on({ when: 'onAttack', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const optional = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const ifChosen = (then: EffectDef[], other: EffectDef[] = []): EffectDef => ({ type: 'ifChosen', then, ...(other.length ? { else: other } : {}) });
/** 現実のできごとを、使うプレイヤーに答えてもらう */
const ask = (yes: string, no: string, then: EffectDef[], other: EffectDef[] = []): EffectDef => ({ type: 'chooseOne', options: [{ label: yes, effects: then }, { label: no, effects: other }] });
const creature: CardFilter = { cardType: 'creature' };
const spells: CardFilter = { cardType: 'spell' };
const own = (zone: TargetSpec['zone'], count: TargetSpec['count'], filter: CardFilter = {}): TargetSpec => ({ owner: 'self', zone, count, filter });
const foe = (count: TargetSpec['count'], filter: CardFilter = creature): TargetSpec => ({ owner: 'opponent', zone: 'battle', count, filter });
const event: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'event' };
const chosen: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' };
const amount = (left: Quantity, op: '<=' | '>=' | '==', right: number): Condition => ({ type: 'compare', left, op, right });
const noShield = amount({ who: 'self', zone: 'shield' }, '<=', 0);
const has = (filter: CardFilter): Condition => ({ type: 'chosenMatches', filter });
const when = (condition: Condition, then: EffectDef[], other?: EffectDef[]): EffectDef => ({ type: 'conditional', condition, then, ...(other ? { else: other } : {}) });
const move = (target: TargetSpec, to: Extract<EffectDef, { type: 'move' }>['to']): EffectDef => ({ type: 'move', target, to });
const draw = (count: number): EffectDef => ({ type: 'draw', count });
const shieldUp = (count = 1): EffectDef => ({ type: 'deckTopTo', count, to: 'shield' });
const topToMana: EffectDef = { type: 'deckTopTo', count: 1, to: 'mana' };
const janken = (win: EffectDef[], lose?: EffectDef[]): EffectDef => ({ type: 'janken', win, ...(lose ? { lose } : {}) });
const threw = (jankenHand: 0 | 1 | 2, ...effects: EffectDef[]): LineDef => on({ when: 'onFoeJanken', jankenHand, effects });
const self = { owner: 'self' as const, onlySelf: true };
const allOwn = { owner: 'self' as const, filter: creature };
const kanji: CardFilter = { nameIncludes: '漢' };
const upTo = (t: TargetSpec): TargetSpec => ({ ...t, upTo: true });
const jokersTen: Condition = amount({ who: 'self', zone: 'battle', extraZones: ['mana'], filter: { race: 'ジョーカーズ' } }, '>=', 10);
const manaDrive = (n: number, filter: CardFilter): Condition => ({ type: 'and', conditions: [amount({ who: 'self', zone: 'mana' }, '>=', n), amount({ who: 'self', zone: 'mana', filter }, '>=', 1)] });
const dragonOrHuman: CardFilter = { nonEvolution: true, anyOf: [{ race: 'ドラゴン' }, { race: 'ヒューマノイド' }] };
const ponnosuke = on({ when: 'onSummon', condition: manaDrive(3, { nameEquals: 'はずれポンの助' }), effects: [{ type: 'grSummon', count: 1 }] });
const fujiyama = on({ when: 'onSummon', condition: manaDrive(4, { race: 'ジョーカーズ' }), effects: [{ type: 'destroy', target: { ...foe(1, { extremePower: 'lowest' }), chooser: 'owner' } }] });
const waveOn: Condition = amount({ who: 'any', zone: 'battle', filter: { hasKeyword: 'waveStriker', excludeSelf: true } }, '>=', 2);
const gacha: EffectDef = optional({ type: 'discardUnder', count: 1, random: true }, ifChosen([{ type: 'grSummon', count: 1 }]));

export const REST_EX08: LineDefs = {
  'このクリーチャーの召喚コストは、自分のシールド１つにつき１多くなる。': { selfCost: { amount: -1, per: { who: 'self', zone: 'shield' }, unit: 1, min: 0 } },
  '相手のクリーチャーが自分を攻撃する時、それがそのターンはじめての自分への攻撃で、自分のシールドが１枚もなければ、自身の山札の上から１枚目を裏向きのまま、新しいシールドとしてシールドゾーンに置く。': on({ when: 'onOtherAttackPlayer', who: 'opponent', condition: { type: 'and', conditions: [{ type: 'firstAttackOnMe' }, noShield] }, effects: [shieldUp()] }),
  '自分のシールドが10枚以上あれば、自分はゲームに勝利する。': statics({ type: 'winWhen', condition: amount({ who: 'self', zone: 'shield' }, '>=', 10) }),
  'このクリーチャーが攻撃する時、相手プレイヤーとジャンケンする。自分が勝ったら、そのターン、このクリーチャーに「T・ブレイカー」を与える。': attack(janken([{ type: 'grantKeyword', target: 'self', keywords: { breaker: 3 } }])),
  'このクリーチャーが破壊される時、相手プレイヤーとジャンケンする。自分が勝ったら、このクリーチャーを墓地に置くかわりに手札に戻す。': { ...on({ when: 'onDestroyed', effects: [janken([{ type: 'selfAction', action: 'toHand' }])] }), note: '破壊されてからジャンケンし、勝ったら墓地から手札に戻す' },
  '進化V：自分の闇のクリーチャー１体と火のクリーチャー１体を重ねた上に置く。': { evolveSpec: { zones: ['battle'], count: 2, slots: [{ ...creature, civilization: 'darkness' }, { ...creature, civilization: 'fire' }] } },
  'このクリーチャーは、可能なら毎ターン、相手プレイヤーを攻撃する。': { keywords: { mustAttack: true, attackPlayersIfAble: true } },
  'このクリーチャーが破壊される時、かわりに自分のビートジョッキーを１体破壊してもよい。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'destroyOwn', filter: { race: 'ビートジョッキー', excludeSelf: true }, optional: true }] },
  '自分がゲームに負ける時または相手が勝つ時、かわりにこのクリーチャーを自分の山札に加えてシャッフルしてもよい。そうしたら、このターン、自分はゲームに負けず、相手はゲームに勝てない。': { replacements: [{ event: 'lose', subject: 'self', instead: 'effects', effects: [{ type: 'turnStatic', static: { type: 'cannotLose', who: 'self' } }, { type: 'selfAction', action: 'deckBottom' }, { type: 'shuffleDeck' }] }] },
  'このクリーチャーがシールドをブレイクする時、バトルゾーンまたはマナゾーンに自分のジョーカーズが合計10枚以上あれば、相手はかわりにそのシールドを墓地に置く。': statics({ type: 'grantKeyword', keywords: { shieldBurn: true }, appliesTo: self, condition: jokersTen }),
  'このクリーチャーが破壊された時、すべてのクリーチャーを破壊する。': on({ when: 'onDestroyed', effects: [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: creature } }] }),
  'G・ゼロ： 自分のシールドが１枚もなく、バトルゾーンに自分の《光姫聖霊ガブリエラ》がなければ、このクリーチャーをコストを支払わずに召喚してもよい。': { gZero: { type: 'and', conditions: [noShield, amount({ who: 'self', zone: 'battle', filter: { nameEquals: '光姫聖霊ガブリエラ' } }, '<=', 0)] } },
  '相手クリーチャーの攻撃によって、相手がゲームに勝つ時、かわりにこのクリーチャーを破壊してもよい。そうしたら、相手はゲームに勝たず、このターン中クリーチャーは攻撃できず、自分の次のターンの終わりに自分はゲームに負ける。': { replacements: [{ event: 'lose', subject: 'self', onlyAttack: true, instead: 'effects', effects: [
    { type: 'selfAction', action: 'destroy' },
    { type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'any' } } },
    { type: 'atNextTurnStart', effects: [{ type: 'atTurnEnd', effects: [{ type: 'loseGame' }] }] },
  ] }] },
  '自分のターン中、自分のビートジョッキーは破壊されず、自分はゲームに負けず、相手はゲームに勝てない。': statics(
    { type: 'grantKeyword', keywords: { indestructible: true }, appliesTo: { owner: 'self', filter: { race: 'ビートジョッキー' } }, duringTurn: 'self' },
    { type: 'cannotLose', who: 'self', duringTurn: 'self' },
  ),
  '自分のクリーチャーがバトルゾーンから墓地以外のゾーンに置かれる時、かわりにバトルゾーンにとどまる。': statics({ type: 'grantKeyword', keywords: { stayUnlessGrave: true }, appliesTo: allOwn }),
  'このクリーチャーまたは自分の他のクリーチャーがバトルゾーンに出た時、バトルゾーンにある別のクリーチャーを１体選んでもよい。そうしたら、その２体をバトルさせる。': on(
    { when: 'onSummon', effects: [{ type: 'fight', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, filter: { ...creature, excludeSelf: true } } }] },
    { when: 'onOtherSummon', who: 'self', filter: creature, effects: [{ type: 'fight', fighter: 'event', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, exceptEvent: true, filter: creature } }] },
  ),
  'バトルゾーンに自分の水のクリーチャーが11体以上あれば、自分はゲームに勝つ。': statics({ type: 'winWhen', condition: amount({ who: 'self', zone: 'battle', filter: { ...creature, civilization: 'water' } }, '>=', 11) }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札を見る。その中から、コストの合計が４以下になるよう、好きな数の光または闇の呪文を選び、自分の墓地に置いてもよい。その後、山札をシャッフルする。選んだ呪文を、コストを支払わずに唱える。': enter(
    { type: 'lookAtTop', count: 99, pickCount: 99, pickFilter: { ...spells, civilizations: ['light', 'darkness'] }, pickMaxTotalCost: 4, pickTo: 'graveyard', restTo: 'shuffle' },
    ifChosen([{ type: 'playFree', target: { ...chosen, zone: 'graveyard' }, as: 'spell' }]),
  ),
  '自分のジャイアントはすべて、可能ならブロックされる。': statics({ type: 'grantKeyword', keywords: { mustBeBlocked: true }, appliesTo: { owner: 'self', filter: { race: 'ジャイアント' } } }),
  '自分のターン中、自分のジャイアントがバトルに勝った時、相手のシールドを１つブレイクする。': on({ when: 'onOtherBattleWin', who: 'self', filter: { race: 'ジャイアント' }, duringTurn: 'self', effects: [{ type: 'breakShields', count: 1 }] }),
  '各プレイヤーのターンのはじめに、そのプレイヤーは手札またはバトルゾーンにある自身のカードを１枚選び、持ち主の墓地に置く。': on(
    { when: 'onTurnStart', who: 'self', effects: [move({ ...own('hand', 1), extraZones: ['battle'], element: true }, 'graveyard')] },
    { when: 'onTurnStart', who: 'opponent', effects: [move({ owner: 'opponent', zone: 'hand', extraZones: ['battle'], element: true, count: 1, chooser: 'owner' }, 'graveyard')] },
  ),
  '自分のコマンドが相手プレイヤーを攻撃してブロックされなかった時、自分の山札の上から１枚目を裏向きのまま、新しいシールドとしてシールドゾーンに加えてもよい。': on({ when: 'onOwnUnblocked', filter: { race: 'コマンド' }, condition: { type: 'attackingPlayer' }, optional: true, effects: [shieldUp()] }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札を見る。自分の山札と手札から《漢》と名前にあるクリーチャーを好きな数バトルゾーンに出す。その後、自分の山札をシャッフルする。': enter(
    { type: 'lookAtTop', count: 99, pickCount: 99, pickFilter: { ...creature, ...kanji }, pickTo: 'battle', restTo: 'shuffle' },
    move(upTo(own('hand', 99, { ...creature, ...kanji })), 'battle'),
  ),
  'このクリーチャーがバトルゾーンに出た時、他のパワー6000のクリーチャーをすべて破壊する。その後、このターンの後にもう一度自分のターンを行う。そのターンの終わりに、自分はゲームに負ける。': enter(
    { type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, minPower: 6000, maxPower: 6000, excludeSelf: true } } },
    { type: 'extraTurn' },
    { type: 'atNextTurnStart', effects: [{ type: 'atTurnEnd', effects: [{ type: 'loseGame' }] }] },
  ),
  '各ターンに一度、ジャンケンで負ける時、かわりに勝ったことにしてもよい。': { keywords: { jankenSave: true } },
  'このクリーチャーが召喚によってバトルゾーンに出た時、相手と５回ジャンケンする。そのすべてに勝てば、自分はゲームに勝つ。': on({ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [{ type: 'janken', times: 5, win: [{ type: 'winGame' }] }] }),
  '自分のクリーチャーがバトルに負ける時、相手とジャンケンしてもよい。自分が勝ったら、そのクリーチャーはそのバトルに勝つ。': on({ when: 'onOwnBattle', ifLosing: true, optional: true, effects: [janken([{ type: 'powerMod', target: event, amount: 1e9, thisBattle: true }])] }),
  'このクリーチャーがバトルゾーンに出た時、バトルゾーンにある自分のクリーチャー１体につきシールドを１つ選び、表向きにしてもよい。': enter({ type: 'repeat', per: { who: 'self', zone: 'battle', filter: creature }, unit: 1, effects: [{ type: 'flipShieldFace', target: upTo({ owner: 'any', zone: 'shield', count: 1, filter: { faceDown: true } }) }] }),
  'このクリーチャーが破壊された時、各プレイヤーはカードを２枚、自身のマナゾーンから選び、それぞれの墓地に置く。': on({ when: 'onDestroyed', effects: [move(own('mana', 2), 'graveyard'), move({ owner: 'opponent', zone: 'mana', count: 2, chooser: 'owner' }, 'graveyard')] }),
  'このクリーチャーが破壊された時、各プレイヤーはカードを１枚、自身のマナゾーンから選び、それぞれの墓地に置く。': on({ when: 'onDestroyed', effects: [move(own('mana', 1), 'graveyard'), move({ owner: 'opponent', zone: 'mana', count: 1, chooser: 'owner' }, 'graveyard')] }),
  '自分のシールドをすべて見る。その中から好きな枚数を自分の山札の一番下に好きな順番で置く。その後、同じ枚数のカードを自分の山札の上から取り、裏向きのままそれぞれ新しいシールドとしてシールドゾーンに置く。': cast(move(upTo(own('shield', 99)), 'deckBottom'), { type: 'repeat', per: 'chosen', unit: 1, effects: [shieldUp()] }),
  '自分の山札の上から４枚を表向きにし、その中から火のクリーチャーを１体選ぶ。そのクリーチャー以下のパワーを持つ相手のクリーチャーを１体破壊する。': cast(
    { type: 'lookAtTop', count: 4, pickCount: 1, pickFilter: { ...creature, civilization: 'fire' }, pickTo: 'none', restTo: 'deckBottom' },
    ifChosen([{ type: 'destroy', target: { ...foe(1), maxPowerOfChosen: true } }]),
  ),
  '自分のターン中、自分の他のクリーチャーがバトルゾーンに出た時、自分の手札を１枚捨ててもよい。そうしたら、カードを１枚引く。': on({ when: 'onOtherSummon', who: 'self', filter: { ...creature, excludeSelf: true }, duringTurn: 'self', effects: [optional(move(own('hand', 1), 'graveyard'), ifChosen([draw(1)]))] }),
  'このクリーチャーがバトルゾーンに出た時、自分の手札をすべて捨てる。こうして手札を１枚も捨てない場合、このクリーチャーを破壊する。': enter(when(amount({ who: 'self', zone: 'hand' }, '>=', 1), [move(own('hand', 'all'), 'graveyard')], [{ type: 'selfAction', action: 'destroy' }])),
  'このターン、次に召喚する自分のクリーチャーの召喚コストを１少なくしてもよい。ただし、コストは０以下にはならない。そのクリーチャーがバトルゾーンに出た時、そのターン、そのクリーチャーに「スピードアタッカー」を与える。': cast({ type: 'nextSummonDiscount', amount: 1, min: 0, filter: creature, grant: { speedAttacker: true } }),
  '相手プレイヤーとジャンケンで勝敗を決める。自分が勝ったら、自分の山札を見る。バトルゾーンにある自分のクリーチャー１体につき、それと同じ名前のクリーチャーを１体、山札からバトルゾーンに出してもよい。その後、山札をシャッフルする。自分がジャンケンで負けたら、自分のクリーチャーをすべて破壊する。': cast(janken([{ type: 'choose', target: own('battle', 'all', creature) }, { type: 'deckSameNameForChosen' }], [{ type: 'destroy', target: own('battle', 'all', creature) }])),
  'このクリーチャーがバトルゾーンに出た時、相手とジャンケンする。自分が勝ったら、コスト５以下のクリーチャーを１体、自分の墓地からバトルゾーンに出してもよい。': enter(janken([move(upTo(own('graveyard', 1, { ...creature, maxCost: 5 })), 'battle')])),
  '相手がジャンケンでパーを出した時、コスト４以下のクリーチャーを１体、自分の墓地から手札に戻してもよい。': threw(2, move(upTo(own('graveyard', 1, { ...creature, maxCost: 4 })), 'hand')),
  '相手がジャンケンでグーを出した時、相手のパワー2000以下のクリーチャーを１体破壊する。': threw(0, { type: 'destroy', target: foe(1, { ...creature, maxPower: 2000 }) }),
  '相手がジャンケンでチョキを出した時、自分の山札の上から１枚目をマナゾーンに置いてもよい。': threw(1, optional(topToMana)),
  'このクリーチャーがバトルゾーンに出た時、相手とジャンケンする。自分が勝ったら、そのターン、このクリーチャーに「スピードアタッカー」を与える。': enter(janken([{ type: 'grantKeyword', target: 'self', keywords: { speedAttacker: true } }])),
  'このクリーチャーが攻撃する時、相手とジャンケンしてもよい。自分が勝ったら、相手のパワー5000以下のクリーチャーを１体選び、持ち主のマナゾーンに置く。': attack(optional(janken([move(foe(1, { ...creature, maxPower: 5000 }), 'mana')]))),
  'このクリーチャーが攻撃する時、相手プレイヤーとジャンケンしてもよい。自分が勝ったら、自分の山札の上から１枚目を裏向きのまま、新しいシールドとしてシールドゾーンに置き、カードを１枚引き、相手のクリーチャーを１体破壊し、相手のマナゾーンからカードを１枚選んで持ち主の墓地に置き、その後、自分の山札の上から１枚目をマナゾーンに置く。': attack(optional(janken([shieldUp(), draw(1), { type: 'destroy', target: foe(1) }, move({ owner: 'opponent', zone: 'mana', count: 1 }, 'graveyard'), topToMana]))),
  'このクリーチャーが攻撃する時、相手プレイヤーとジャンケンで勝敗を決める。自分が勝ったら、カードを３枚まで引く。負けたら、自分の手札を１枚捨てる。': attack(janken([{ type: 'draw', count: 3, upTo: true }], [move(own('hand', 1), 'graveyard')])),
  '自分のターンの終わりに、相手プレイヤーとジャンケンで勝敗を決める。自分が勝った場合、テキストに「ジャンケン」とあるクリーチャーを１体、自分の手札からバトルゾーンに出してもよい。このようにしてクリーチャーをバトルゾーンに出さなかった場合、カードを１枚引く。': on({ when: 'onTurnEnd', who: 'self', effects: [janken([move(upTo(own('hand', 1, { ...creature, textIncludes: 'ジャンケン' })), 'battle'), ifChosen([], [draw(1)])], [draw(1)])] }),
  'カードの効果によって相手とジャンケンし、自分がチョキで勝った時、このクリーチャーをコストを支払わずに召喚してもよい。': { handTriggers: [{ when: 'jankenScissors', effects: [{ type: 'playFree', target: own('hand', 1, { selfOnly: true }) }] }] },
  'いずれかのプレイヤーの山札から、手札以外のゾーンにカードが置かれる時、かわりにそのプレイヤーはそのカードを自身の山札に加えてシャッフルする。': { ...statics({ type: 'deckOnlyToHand', both: true }), note: '山札からほかのゾーンに置かれるカードは、山札に戻してシャッフルする' },
  'サイクロン': { keywords: { spellToHand: 'afterSummon' } },
  'バトルゾーン、またはいずれかのマナゾーンからカードを１枚選び、持ち主の手札に戻す。': cast(move({ owner: 'any', zone: 'battle', extraZones: ['mana'], element: true, count: 1 }, 'hand')),
  'このターン、バトルゾーンにある自分のクリーチャー１体は、「∞ パワーアタッカー」「∞ ブレイカー」「このクリーチャーがバトルに勝った時、このクリーチャーをアンタップする」を得る。': cast({ type: 'grantKeyword', target: own('battle', 1, creature), keywords: { infinitePower: true, breaker: 99, untapOnBattleWin: true } }),
  'このクリーチャーがバトルゾーンに出た時、次のうちいずれか１つを選んでもよい。\n▶シールドを要塞化している城を１枚選び、その城を持ち主の手札に戻す。\n▶自分のマナゾーンにある(M・ソウル)クリーチャーの枚数以下のコストを持つカードをバトルゾーンから１枚選び、持ち主の手札に戻す。': enter(optional({ type: 'chooseOne', options: [
    { label: '城を1枚、持ち主の手札に戻す', effects: [{ type: 'castleToHand' }] },
    { label: 'M・ソウルの枚数以下のコストのカードを1枚、持ち主の手札に戻す', effects: [move({ owner: 'any', zone: 'battle', element: true, count: 1, filter: { maxCostCount: { who: 'self', zone: 'mana', filter: { ...creature, textIncludes: 'M・ソウル' } } } }, 'hand')] },
  ] })),
  'このクリーチャーが破壊された時、裏向きにして、新しいシールドとして自分のシールドゾーンに置く。': on({ when: 'onDestroyed', effects: [{ type: 'selfAction', action: 'shield' }] }),
  '自分のシールドを１つ相手に選ばせ、見る。その中から、好きな枚数の呪文を、コストを支払わずに唱えてもよい。': cast({ type: 'choose', target: { ...own('shield', 1), chooser: 'opponent' }, reveal: true }, when(has(spells), [optional({ type: 'playFree', target: { ...chosen, zone: 'shield' }, as: 'spell' })])),
  'このクリーチャーが攻撃する時、相手はカードを１枚、自身のマナゾーンから選び、墓地に置く。その後、自分の山札の上から１枚目をマナゾーンに置いてもよい。': attack(move({ owner: 'opponent', zone: 'mana', count: 1, chooser: 'owner' }, 'graveyard'), optional(topToMana)),
  '自分のターンのはじめに、バトルゾーンに自分の《ケロヨン・カルテット》が４体あれば、自分はゲームに勝利する。': on({ when: 'onTurnStart', who: 'self', condition: amount({ who: 'self', zone: 'battle', filter: { nameEquals: 'ケロヨン・カルテット' } }, '>=', 4), effects: [{ type: 'winGame' }] }),
  'このクリーチャーが攻撃する時、カードを３枚まで引く。その後、自分の手札を好きな枚数相手に見せる。こうして見せた手札１枚につき、その手札それぞれのコスト以下のコストを持つ相手のクリーチャーを１体選び、持ち主の手札に戻す。': attack(
    { type: 'draw', count: 3, upTo: true },
    { type: 'choose', target: upTo(own('hand', 99)), reveal: true },
    { type: 'eachChosen', effects: [move({ ...foe(1), maxCostOfChosen: true }, 'hand')] },
  ),
  'このクリーチャーがバトルゾーンに出た時、そのターン、自分のクリーチャーすべてに「スピードアタッカー」と「スレイヤー」を与える。そのターン中、それらのクリーチャーが破壊される時、墓地に置くかわりに自分のマナゾーンに置く。': enter(
    { type: 'choose', target: own('battle', 'all', creature) },
    { type: 'grantKeyword', target: chosen, keywords: { speedAttacker: true, slayer: true } },
    { type: 'turnStatic', static: { type: 'turnGrant', appliesTo: { owner: 'self' }, chosenOnly: true, replacements: [{ event: 'destroyed', subject: 'self', instead: 'toMana' }] } },
  ),
  'どちらかのプレイヤーの山札の上から１枚目を見る。そのカードを持ち主の墓地に置いてもよい。': cast({ type: 'chooseOne', options: [
    { label: '自分の山札を見る', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'graveyard', restTo: 'top' }] },
    { label: '相手の山札を見る', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'graveyard', restTo: 'top', deckOf: 'opponent' }] },
  ] }),
  '相手のターン中に、このクリーチャーが自分の手札から捨てられた時、《ガイアール・カイザー》を自分の超次元ゾーンからバトルゾーンに出してもよい。': on({ when: 'onSelfMoved', movedFrom: 'hand', movedTo: 'graveyard', duringTurn: 'opponent', optional: true, effects: [move(own('hyperspatial', 1, { nameEquals: 'ガイアール・カイザー' }), 'battle')] }),
  'このクリーチャーがタップしている時、相手は呪文の「S・トリガー」を使えない。': statics({ type: 'noShieldTrigger', who: 'opponent', filter: spells, condition: { type: 'selfTapped' } }),
  '相手のクリーチャーが攻撃している間、このクリーチャーに「ブロッカー」を与える。': statics({ type: 'grantKeyword', keywords: { blocker: true }, appliesTo: self, duringTurn: 'opponent', condition: { type: 'attackingCreature', filter: {} } }),
  'このクリーチャーがバトルゾーンに出た時、自分のマナゾーンから召喚していたら、自然のカードを１枚、自分のマナゾーンから墓地に置く。置けない場合、このクリーチャーを破壊する。': on({ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true, from: ['mana'] }, effects: [when(amount({ who: 'self', zone: 'mana', filter: { civilization: 'nature' } }, '>=', 1), [move(own('mana', 1, { civilization: 'nature' }), 'graveyard')], [{ type: 'selfAction', action: 'destroy' }])] }),
  '自分の闇のクリーチャーを１体破壊しなければ、この呪文を唱えることはできない。': { keywords: { castRequires: { ...creature, civilization: 'darkness' } }, abilities: [{ when: 'onCast', effects: [{ type: 'destroy', target: own('battle', 1, { ...creature, civilization: 'darkness' }) }] }] },
  'ループ覚醒：自分のターン中に火のクリーチャーがバトルゾーンに出た時、このクリーチャーを《時空の戦猫ヤヌスグレンオー》のほうに裏返す。': on({ when: 'onOtherSummon', who: 'any', filter: { ...creature, civilization: 'fire' }, duringTurn: 'self', effects: [{ type: 'flipSelf', to: 'toggle' }] }),
  '自分の手札を１枚表向きにする。': cast({ type: 'choose', target: own('hand', 1), reveal: true }),
  'このクリーチャーが破壊される時、かわりに自分の手札を１枚墓地に置いてもよい。そうしたら、このクリーチャーを手札に戻す。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'toHand', optional: true, pay: { from: 'hand', count: 1, to: 'graveyard' } }] },
  'このクリーチャーが破壊される時、墓地に置くかわりに手札に戻してもよい。そうしたら、自分の手札を１枚、墓地に置く。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'toHand', optional: true, pay: { from: 'hand', count: 1, to: 'graveyard' } }], note: '手札が1枚もない時は、戻したこのカード自身を墓地に置くのと同じなので使わない' },
  '【K・ソウル】【W・ソウル】': { note: '目印（それ自体は効果のない）' },
  '自分のシールドを１つ見る。そのカードを自分の手札に加えてもよい。ただし、その「S・トリガー」は使えない。そうしたら、自分の山札の上から１枚目を裏向きにし、新しいシールドとしてシールドゾーンに加える。そのシールドを手札に加えなかった場合、カードを１枚引く。': cast({ type: 'choose', target: own('shield', 1), reveal: true }, ifChosen([{ type: 'optional', effects: [move({ ...chosen, zone: 'shield' }, 'hand'), shieldUp()], otherwise: [draw(1)] }])),
  '自分は「S・トリガー」能力を使えない。': statics({ type: 'noShieldTrigger', who: 'self' }),
  'このクリーチャーがバトルゾーンに出た時、次の自分のターンのはじめまで、自分のクリーチャー１体に「ブロッカー」を与える。': enter({ type: 'grantKeyword', target: own('battle', 1, creature), keywords: { blocker: true }, untilNextTurn: true }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札を見る。その中からカードを１枚選んでマナゾーンに置き、マナゾーンから１枚選んで墓地に置く。その後、山札をシャッフルする。': enter({ type: 'lookAtTop', count: 99, pickCount: 1, mustPick: true, pickTo: 'mana', restTo: 'shuffle' }, move(own('mana', 1), 'graveyard')),
  'すべてのクリーチャーの召喚コストを１少なくする。ただし、コストは０以下にはならない。': statics({ type: 'costMod', amount: -1, minCost: 0, appliesTo: { owner: 'any', filter: creature } }),
  'プレイヤーを一人選び、その墓地からカードを２枚まで選ぶ。そのプレイヤーは選ばれたカードを自身の山札の一番上に置き、山札をシャッフルする。': cast({ type: 'chooseOne', options: [
    { label: '自分の墓地から選ぶ', effects: [move(upTo(own('graveyard', 2)), 'deckTop'), { type: 'shuffleDeck' }] },
    { label: '相手の墓地から選ぶ', effects: [move({ owner: 'opponent', zone: 'graveyard', count: 2, upTo: true }, 'deckTop'), { type: 'shuffleDeck', who: 'opponent' }] },
  ] }),
  'このクリーチャーがバトルゾーンを離れる時、その下に重ねたカードをすべて自分の手札に加える。こうして「S・トリガー」能力を持つカードを手札に加えた時、それをコストを支払わずに使ってもよい。': on({ when: 'onLeave', effects: [{ type: 'formerUnderToHand', trigger: true }] }),
  '相手のクリーチャーがコストを支払わずにバトルゾーンに出る時、相手はそのクリーチャーをバトルゾーンに置くかわりに自身のマナゾーンに置く。': statics({ type: 'enterInstead', who: 'opponent', filter: creature, to: 'mana', freeOnly: true }),
  '攻撃中、このクリーチャーはすべてのバトルに勝つ。': statics({ type: 'grantKeyword', keywords: { winsAllBattles: true }, appliesTo: { ...self, attacking: true } }),
  'このクリーチャーがタップした時、下に重ねたカードを１枚見ないで選び、自分の墓地に置いてもよい。それが呪文なら、墓地からコストを支払わずに唱えてもよい。': on({ when: 'onTap', effects: [optional({ type: 'discardUnder', count: 1, random: true }, when(has(spells), [optional({ type: 'playFree', target: { ...chosen, zone: 'graveyard' }, as: 'spell' })]))] }),
  'このArtifactがバトルゾーンに出た時、封印を３つ付ける。': enter({ type: 'sealSelf', count: 3 }),
  '自分のターンのはじめに、このArtifactに付けた封印を１つ、自分の山札の一番下に置く。': on({ when: 'onTurnStart', who: 'self', effects: [{ type: 'sealToDeckBottom' }] }),
  'このArtifactの封印がすべてなくなった時、これを自分の墓地に置く。このターン中、次にカードを使う時、そのコストを最大３少なくしてもよい。ただし、コストは０より少なくはならない。': on({ when: 'onSealsCleared', effects: [{ type: 'selfAction', action: 'graveyard' }, { type: 'nextUseDiscount', amount: 3, min: 0 }] }),
  '進化：自分の、名前に≪ボルシャック≫とあるクリーチャー１体の上に置く。': { evolveSpec: { zones: ['battle'], count: 1, filter: { ...creature, nameIncludes: 'ボルシャック' } } },
  'このクリーチャーがバトルゾーンに出た時、名前に≪ボルシャック≫とある進化ではないクリーチャーが出るまで、自分の山札の上からカードを表向きにする。そのクリーチャーをバトルゾーンに出し、表向きにした残りのカードを自分の墓地に置く。': enter({ type: 'revealUntil', filter: { ...creature, nameIncludes: 'ボルシャック', nonEvolution: true }, count: 1, to: 'battle', restTo: 'graveyard' }),
  'このクリーチャーがバトルゾーンに出た時、このクリーチャーのフレーバーテキストを読んでもよい。10秒以内で読めたら、そのターン、自分のクリーチャーすべてに「スピードアタッカー」を与える。': enter(ask('10秒以内に読めた', '読めなかった・読まない', [{ type: 'grantKeyword', target: own('battle', 'all', creature), keywords: { speedAttacker: true } }])),
  'このクリーチャーがバトルゾーンに出た時、このクリーチャーのフレーバーテキストを読んでもよい。10秒以内で読めたら、次の自分のターンのはじめまで、自分のクリーチャーは攻撃もブロックもされない。': enter(ask('10秒以内に読めた', '読めなかった・読まない', [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotBeAttacked: true, unblockable: true }, appliesTo: allOwn }, untilNextTurn: true }])),
  'デュエマの 「超」超天篇未開封拡張パックを１つ開ける。その中のGRクリーチャーをすべて、表向きにしてバトルゾーンに置く。残りをすべて裏向きにし、それぞれ新しいシールドとして自分のシールドゾーンに置く。': { ...cast({ type: 'openPack', use: 'board' }), note: 'パックの中身は、登録されているカードから無作為に5枚選ぶ' },
  'デュエマの未開封拡張パックを１つ開けて、相手に見せる。その中から、自分のマナゾーンにあるカードの枚数以下のコストを持つクリーチャーを１体選び、バトルゾーンに出す。残りを自分のコレクションに加える。': { ...cast({ type: 'openPack', use: 'pick' }), note: 'パックの中身は、登録されているカードから無作為に5枚選ぶ' },
  '音楽が鳴っている間、自分のシールドゾーンにあるこのクリーチャーに「S・トリガー」を与える。': { keywords: { shieldTrigger: true }, note: '「S・トリガー」は、音楽が鳴っている時だけ使う（使うかどうかは選べる）' },
  'このクリーチャーがバトルゾーンに出た時、カードを３枚引き、その後、自分の手札を２枚、好きな順序で山札の上に置く。その後、今日この街に雨が降っていなければ、このクリーチャーを山札の一番下に置く。': enter(draw(3), move(own('hand', 2), 'deckTop'), ask('今日、雨が降っている', '降っていない', [], [{ type: 'selfAction', action: 'deckBottom' }])),
  '相手の進化クリーチャーと、「スピードアタッカー」または「マッハファイター」を持つ相手のクリーチャーは、タップしてバトルゾーンに出る。': statics({ type: 'opponentEntersTapped', filter: { anyOf: [{ evolution: true }, { hasKeyword: 'speedAttacker' }, { hasKeyword: 'machFighter' }] } }),
  '自分のマナゾーンにツインパクトカードがある間、このクリーチャーに「ガードマン」を与える。': statics({ type: 'grantKeyword', keywords: { guardman: true }, appliesTo: self, condition: amount({ who: 'self', zone: 'mana', filter: { twinpact: true } }, '>=', 1) }),
  '自分の山札の上から２枚を裏向きのまま、それぞれ新しいシールドとして自分のシールドゾーンに置く。次の自分のターンのはじめまで、手札に加える自分のシールドカードすべてに「S・トリガー」を与える。': on({ when: 'onSummon', effects: [] }),
  '相手のクリーチャーは、可能ならブロックする。': statics({ type: 'grantKeyword', keywords: { mustBlock: true }, appliesTo: { owner: 'opponent' } }),
  'このクリーチャーがバトルゾーンに出た時、バトルゾーンにある《漢》と名前にあるカード１枚につき、カードを１枚引いてもよい。': enter({ type: 'repeat', per: { who: 'any', zone: 'battle', withPermanents: true, filter: kanji }, unit: 1, effects: [optional(draw(1))] }),
  '自分がゲームに負けそうな時、「う〜む、負けそうじゃ」と言いながら、自分の山札の上から３枚を見てもよい。そうしたら、自分はゲームに負ける。': { note: '負けることは変わらないので、山札の上を見るだけの能力は処理しない' },
  'このクリーチャーがバトルゾーンに出た時、自分の山札を見て、その中から水のコスト４以下の呪文を１枚選び、山札をシャッフルしてからその呪文をコストを支払わずに唱えてもよい。': enter({ type: 'choose', target: upTo(own('deck', 1, { ...spells, civilization: 'water', maxCost: 4 })), reveal: true }, { type: 'shuffleDeck' }, ifChosen([{ type: 'playFree', target: { ...chosen, zone: 'deck' }, as: 'spell' }])),
  'カードを２枚引く。この会場にデュエ神さまがいれば、もう１枚引く。{QR コード}': cast(draw(2), ask('デュエ神さまがいる', 'いない', [draw(1)])),
  '採点機能付きカラオケで１曲歌う。点数が80点以上なら、相手の手札を１枚見ないで選び、捨てさせる。': cast(ask('80点以上だった', '80点未満だった・歌わない', [{ type: 'discardRandom', count: 1 }])),
  'G・ゼロ：バトルゾーンに自分の、名前に《ボルシャック》とあるドラゴンがあれば、このクリーチャーをコストを支払わずに召喚してもよい。': { gZero: amount({ who: 'self', zone: 'battle', filter: { race: 'ドラゴン', nameIncludes: 'ボルシャック' } }, '>=', 1) },
  '自分の墓地にある火のカード１枚につき、自分のクリーチャーすべてに「パワーアタッカー+1000」を与える。': statics({ type: 'powerMod', amount: 1000, attackingOnly: true, perCount: { who: 'self', zone: 'graveyard', filter: { civilization: 'fire' } }, appliesTo: allOwn }),
  '誰も、クリーチャーで攻撃する以外の方法でゲームに勝てず、負けない。': statics({ type: 'cannotLose', who: 'both', exceptAttack: true }),
  '自分の《漢》と名前にあるカードを使うコストを１少なくする。ただし、コストは０以下にはならない。': statics({ type: 'costMod', amount: -1, minCost: 0, appliesTo: { owner: 'self', filter: kanji } }),
  '超無限GR進化：カード１枚以上を自分の超GRの上から選び、このクリーチャーをその上に重ねつつバトルゾーンに出す。': { evolveSpec: { zones: [], count: 1, deckTop: { count: 1, gr: true } } },
  'メテオバーン：このクリーチャーが攻撃する時、このクリーチャーの下に重ねたカードを１枚見ないで選び、自分の墓地に置いてもよい。そうしたら、GR召喚する。': attack(gacha),
  '自分のクリーチャーすべてのパワーを +3000し、「スピードアタッカー」、「ブロッカー」、「スレイヤー」を与え、このターンの終わりにアンタップする。': {
    statics: [{ type: 'powerMod', amount: 3000, appliesTo: allOwn }, { type: 'grantKeyword', keywords: { speedAttacker: true, blocker: true, slayer: true }, appliesTo: allOwn }],
    abilities: [{ when: 'onTurnEnd', who: 'self', effects: [{ type: 'untap', target: own('battle', 'all', creature) }] }],
  },
  'このフィールドがGP覚醒リンクした時、自分の山札の上から10枚を見る。その中から２枚まで選び、手札に加える。その後、自分の山札をシャッフルする。': on({ when: 'onAwaken', effects: [{ type: 'lookAtTop', count: 10, pickCount: 2, pickTo: 'hand', restTo: 'shuffle' }] }),
  'これを付けたクリーチャーが相手プレイヤーを攻撃し、ブロックされなかった時、自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに置く。': on({ when: 'onUnblocked', viaEquip: true, condition: { type: 'attackingPlayer' }, effects: [shieldUp()] }),
  'このクリーチャーが攻撃する時、自分の山札の上から２枚までを裏向きのまま、それぞれ新しいシールドとして自分のシールドゾーンに置く。': attack({ type: 'deckTopTo', count: 2, to: 'shield', upTo: true }),
  '自分のシールドが７つ以上あれば、自分のゴッドすべてはパワーを+6000され、シールドをさらに１枚ブレイクする。': statics(
    { type: 'powerMod', amount: 6000, appliesTo: { owner: 'self', filter: { race: 'ゴッド' } }, condition: amount({ who: 'self', zone: 'shield' }, '>=', 7) },
    { type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', filter: { race: 'ゴッド' } }, condition: amount({ who: 'self', zone: 'shield' }, '>=', 7) },
  ),
  'このクリーチャーの攻撃の終わりに、この会場に猫がいなければ、このクリーチャーを破壊する。': on({ when: 'onAttackEnd', effects: [ask('会場に猫がいる', 'いない', [], [{ type: 'selfAction', action: 'destroy' }])] }),
  '自分の山札の上から３枚を見る。その中から、自分のマナゾーンにあるカードの枚数よりコストが１大きいカードを１枚選び、相手に見せてから自分の手札に加えてもよい。残りを好きな順序で山札の一番下に置く。': cast({ type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: { costIsOwnManaPlus: 1 }, pickTo: 'hand', restTo: 'deckBottom' }),
  '５メートル以上離れた場所から、相手のシールドをナーフガンで５回射つ。ダーツが当たるたび、そのシールドを持ち主の墓地に置く。': cast({ type: 'chooseNumber', min: 0, max: 5 }, { type: 'upToTimes', times: 5, effects: [move({ owner: 'opponent', zone: 'shield', count: 1 }, 'graveyard')] }),
  'このクリーチャーが攻撃する時、「マッスルマッスル！ハッスルハッスル！」と言ってもよい。そうしたら、クリーチャーを１体選んでタップする。': attack({ type: 'tap', target: upTo({ owner: 'any', zone: 'battle', count: 1, filter: creature }) }),
  'これを付けたクリーチャーが破壊される時、かわりに自分の他のクリーチャーを１体、破壊してもよい。': { replacements: [{ event: 'destroyed', subject: 'equipped', instead: 'destroyOther', optional: true }] },
  '自分がサングラスをかけていたら、このクリーチャーはブロックされない。': attack(ask('サングラスをかけている', 'かけていない', [{ type: 'grantKeyword', target: 'self', keywords: { unblockable: true }, thisAttack: true }])),
  'このクリーチャーは、下に重ねたカード１枚につき、カワイさ+１される。': { keywords: { cutePerUnder: true } },
  'カワイさ+１': { keywords: { cute: 1 } },
  'このクリーチャーが攻撃する時、カワイイと思うジョーカーズを１体、自分の手札から相手に見せ、このクリーチャーの下に置いてもよい。': attack(move(upTo(own('hand', 1, { ...creature, race: 'ジョーカーズ' })), 'under')),
  '相手が自分のクリーチャーを選ぶ時、可能ならカワイさが一番のクリーチャーを選ぶ。': { keywords: { cuteLure: true } },
  'ジョラゴン・ポップ １:このクリーチャーがバトルゾーンを離れる時、かわりにこのクリーチャーの下に重ねたカードを１枚、自分の墓地に置いてもよい。それがジョーカーズ・クリーチャーなら、そのクリーチャーの「このクリーチャーがバトルゾーンに出た時」で始まる能力を１つ使ってもよい。': { replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'effects', optional: true, condition: { type: 'underCount', min: 1 }, effects: [
    { type: 'discardUnder', count: 1 },
    when(has({ ...creature, race: 'ジョーカーズ' }), [optional({ type: 'useAbilityOf', asSelf: true, target: { ...chosen, zone: 'graveyard', anyZone: true }, when: 'onSummon' })]),
  ] }] },
  'クリーチャーを１体、自分のマナゾーンからバトルゾーンに出す。その後、相手はクリーチャーを１体、自身のマナゾーンからバトルゾーンに出す。': cast(move(own('mana', 1, creature), 'battle'), move({ owner: 'opponent', zone: 'mana', count: 1, chooser: 'owner', filter: creature }, 'battle')),
  '自分のシールドゾーンにあるカードをすべてまとめてシャッフルし、裏向きにして１つのシールドにする。その後、そのシールドの束と自分の山札を入れ替える。': cast({ type: 'swapShieldsDeck' }),
  '革命０：このクリーチャーがバトルゾーンに出た時、自分のシールドが０枚なら、自分の山札の上から２枚を裏向きのまま、それぞれ新しいシールドとして自分のシールドゾーンに置いてもよい。': on({ when: 'onSummon', condition: noShield, optional: true, effects: [shieldUp(2)] }),
  '自分の最初のターンのはじめに、このフィールドが自分の手札にあれば、自分の手札にある他の多色カードを１枚、相手に見せてもよい。そうしたら、このDMフィールドをバトルゾーンに出す。': { handTriggers: [{ when: 'ownTurnStart', condition: { type: 'and', conditions: [{ type: 'ownFirstTurn' }, amount({ who: 'self', zone: 'hand', filter: { multicolor: true, excludeSelf: true } }, '>=', 1)] }, effects: [{ type: 'putSelfFromHand' }] }] },
  'NEO進化：自分の、テキストに「ジャンケン」とあるクリーチャー１体の上に置いてもよい。': { neoEvolution: { textIncludes: 'ジャンケン' } },
  'NEO進化：自分の、名前に《・》を含まないクリーチャー１体の上に置いてもよい。': { neoEvolution: { not: { nameIncludes: '・' } } },
  '相手は名前に《・》とある呪文を唱えられない。': statics({ type: 'cannotCast', who: 'opponent', filter: { nameIncludes: '・' } }),
  'カードの名前を１つ選んで言う。次の自分のターンのはじめまで、誰もその名前のクリーチャーをバトルゾーンに出せず、その名前の呪文を唱えることができず、その名前のクリーチャーは無視される。': cast(
    { type: 'chooseName', anyCard: true },
    { type: 'turnStatic', static: { type: 'cannotEnter', who: 'both', filter: { ...creature, nameIsChosen: true } }, untilNextTurn: true },
    { type: 'turnStatic', static: { type: 'cannotCast', who: 'both', filter: { nameIsChosen: true } }, untilNextTurn: true },
    { type: 'turnStatic', static: { type: 'ignoreAbilities', who: 'both', filter: { nameIsChosen: true } }, untilNextTurn: true },
  ),
  '相手が手札のカードとカードで音を鳴らした時、そのターン、このクリーチャーはバトルゾーンを離れない。': { replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'stay', optional: true }], note: 'そのターン中に相手が手札で音を鳴らしていた時だけ「とどまる」を選ぶ' },
  'これを付けたクリーチャーの上に、自分のどの種族の進化クリーチャーを置いてもよい。': statics({ type: 'grantKeyword', keywords: { anyRaceEvolutionBase: true }, appliesTo: { owner: 'self', equipped: true } }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を、タップしてマナゾーンに置く。その後、《漢》または《名人》と名前にあるクリーチャーを１体、自分のマナゾーンから手札に戻してもよい。': enter({ type: 'deckTopTo', count: 1, to: 'mana', tapped: true }, move(upTo(own('mana', 1, { ...creature, anyOf: [{ nameIncludes: '漢' }, { nameIncludes: '名人' }] })), 'hand')),
  'このクリーチャーがブロックした時、攻撃クリーチャーを破壊し、カードを２枚引く。': on({ when: 'onBlock', effects: [{ type: 'destroy', target: event }, draw(2)] }),
  'このクリーチャーがバトル中、コロコロチャンネルのチャンネル登録者数をそのパワーに追加する。': { keywords: { battlePower: 1000000 }, note: '登録者数は100万として計算する' },
  '{QR コード}': { note: '読み取り用のコード（効果はない）' },
  '自分のターンの終わりに、カードを１枚引き、その後、相手とガチンコ・ジャッジする。自分が勝てば、自分の手札の枚数以下のコストを持つ水の呪文を１枚選び、コストを支払わずに唱えてもよい。': on({ when: 'onTurnEnd', who: 'self', effects: [draw(1), { type: 'gachinko', then: [{ type: 'playFromHandFree', filter: { ...spells, civilization: 'water' }, maxCostHandSize: true }] }] }),
  'このクリーチャーが攻撃する時、カードを１枚、自分のマナゾーン、手札、または墓地から選び、このクリーチャーの下に置く。': attack(move({ ...own('mana', 1), extraZones: ['hand', 'graveyard'] }, 'under')),
  'このカードはデッキに１枚だけ入れることができる。': { note: 'デッキに入れられるのは1枚だけ' },
  'このクリーチャーが召喚によってバトルゾーンに出た時、カードを３枚引き、このクリーチャーを手札に戻す。その後、自分の手札を１枚、相手に見ないで選ばせ、それを見せる。相手がこのカードを選んだ場合、バトルゾーンに出す。': on({ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [draw(3), { type: 'selfAction', action: 'toHand' }, { type: 'foePicksMyHand', count: 1 }, when(has({ selfOnly: true }), [move({ ...chosen, zone: 'hand' }, 'battle')])] }),
  '名前に《ミステリー》、《ナゾ》、《謎》または《クエスチョン》とあるカードを１枚、自分の手札からコストを支払わずに使ってもよい。': cast({ type: 'playFromHandFree', filter: { anyOf: ['ミステリー', 'ナゾ', '謎', 'クエスチョン'].map((nameIncludes) => ({ nameIncludes })) } }),
  'マナドライブ４：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンのカードが４枚以上でジョーカーズがあれば、相手は自身の一番パワーが小さいクリーチャーを１体選び、破壊する。': fujiyama,
  'マナドライブ３：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンのカードが３枚以上で《はずれポンの助》があれば、GR召喚する。': ponnosuke,
  'ウェーブストライカー': { keywords: { waveStriker: true } },
  'wこのクリーチャーは、パワーを+3000され、アンタップしているクリーチャーを攻撃できる。': statics({ type: 'powerMod', amount: 3000, appliesTo: self, condition: waveOn }, { type: 'grantKeyword', keywords: { attackUntapped: true }, appliesTo: self, condition: waveOn }),
  '相手は、自身の山札の上から１枚目を墓地に置く。そのカードがクリーチャーなら、相手のクリーチャーを１体破壊する。呪文なら、自分がコストを支払わずに唱えてから持ち主の墓地に置いてもよい。クリーチャーでも呪文でもない場合、クリーチャーを１体、自分の墓地からバトルゾーンに出してもよい。': cast({ type: 'deckTopTo', count: 1, to: 'graveyard', who: 'opponent' }, ifChosen([when(has(creature), [{ type: 'destroy', target: foe(1) }], [when(has(spells), [optional({ type: 'playFree', target: { ...chosen, zone: 'graveyard' }, as: 'spell' })], [move(upTo(own('graveyard', 1, creature)), 'battle')])])])),
  'バトルゾーンにある自分のクリーチャーがこのクリーチャーだけなら、パワーを+2222する。': statics({ type: 'powerMod', amount: 2222, appliesTo: self, condition: amount({ who: 'self', zone: 'battle', filter: { ...creature, excludeSelf: true } }, '<=', 0) }),
  'バトルゾーンにある自分の他のアウトレイジ犬１匹につき、このクリーチャーのパワーを+1111する。': statics({ type: 'powerMod', amount: 1111, appliesTo: self, perCount: { who: 'self', zone: 'battle', filter: { race: 'アウトレイジ犬', excludeSelf: true } } }),
  '自分の《漢》と名前にあるクリーチャーすべてに「スピードアタッカー」を与える。': statics({ type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', filter: { ...creature, ...kanji } } }),
  'xBこのクリーチャーがバトルゾーンに出た時、相手の、名前の最後が「ん」の音のクリーチャーをすべて破壊する。': { ...enter({ type: 'destroy', target: upTo(foe(99)) }), note: '名前の最後が「ん」の音のクリーチャーを、自分ですべて選ぶ' },
  'このクリーチャーが破壊される時、墓地に置くかわりに、表向きのまま新しいシールドとして自分のシールドゾーンに置く。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'toShield', faceUp: true }] },
  '相手の墓地にあるカードの枚数以下のコストを持つ、相手のクリーチャーを１体、破壊する。その後、相手は自身の墓地を山札に加えてシャッフルする。': cast({ type: 'destroy', target: foe(1, { ...creature, maxCostCount: { who: 'opponent', zone: 'graveyard' } }) }, { type: 'graveyardToDeck', who: 'opponent' }),
  '自分の「スピードアタッカー」を持つクリーチャーはすべて「ブロッカー」を得、ターンの終わりにアンタップする。': {
    statics: [{ type: 'grantKeyword', keywords: { blocker: true }, appliesTo: { owner: 'self', filter: { ...creature, hasKeyword: 'speedAttacker' } } }],
    abilities: [{ when: 'onTurnEnd', who: 'any', effects: [{ type: 'untap', target: own('battle', 'all', { ...creature, hasKeyword: 'speedAttacker' }) }] }],
  },
  '自分の墓地に呪文が４枚以上あれば、このクリーチャーの召喚コストは２少なくなる。': { condCost: { amount: 2, condition: amount({ who: 'self', zone: 'graveyard', filter: spells }, '>=', 4) } },
  'このクリーチャーの下に重ねたカード１枚につき、自分の呪文を唱えるコストを１少なくする。ただし、コストは０以下にはならない。': statics({ type: 'costMod', amount: -1, minCost: 0, perCount: { who: 'self', zone: 'under' }, appliesTo: { owner: 'self', filter: spells } }),
  '自分の他のエンジェル・コマンドがバトルゾーンを離れる時、離れるかわりにバトルゾーンにとどまる。': statics({ type: 'grantKeyword', keywords: { cannotLeave: true }, appliesTo: { owner: 'self', excludeSelf: true, filter: { race: 'エンジェル・コマンド' } } }),
  '進化V：自分の火のクリーチャーまたは自然のクリーチャーのいずれか２体を重ねた上に置く。': { evolveSpec: { zones: ['battle'], count: 2, filter: { ...creature, civilizations: ['fire', 'nature'] } } },
  'ホールド・ナッシング・バック！ ：このクリーチャーがバトルゾーンに出た時、そのターン、自分の他のクリーチャーは、アンタップしているクリーチャーを攻撃でき、クリーチャーを攻撃中ブロックされない。': enter({ type: 'choose', target: own('battle', 'all', { ...creature, excludeSelf: true }) }, { type: 'grantKeyword', target: chosen, keywords: { attackUntapped: true, unblockableVsCreature: true } }),
  'あなたはこのカードをWIXOSSの《奏世の鍵主 ウムル＝ノル》として使ってもよい。': { note: 'ほかのカードゲームで使うための能力（デュエマでは効果がない）' },
  'この会場に小学生が18人以上いれば、このクリーチャーはすべてのバトルに勝ち、バトルゾーンを離れない。': { ...enter(ask('小学生が18人以上いる', 'いない', [{ type: 'turnStatic', forGame: true, static: { type: 'grantKeyword', keywords: { winsAllBattles: true, cannotLeave: true }, appliesTo: self } }])), note: '出た時に、会場に小学生が18人以上いるかを答える' },
  'このクリーチャーがどこからでも自分の墓地に置かれる時、かわりに山札に加えてシャッフルする。': { replacements: [{ event: 'toGrave', subject: 'self', instead: 'toDeckShuffle' }] },
  'このクリーチャーが、自分の手札以外のどこからでもバトルゾーンに出た時、カードを２枚引く。': on({ when: 'onSummon', condition: { type: 'entry', self: true, notFrom: ['hand'] }, effects: [draw(2)] }),
  '自分のシールドがブレイクされる時、そのシールドを見る。それを手札に加えるかわりに自分の墓地に置いてもよい。そうしたら、こうして墓地に置いたシールドカードのいずれかと同じコストのハンター・サイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出す。': statics({ type: 'brokenToGraveSummon', filter: { ...creature, race: 'ハンター', typeLabelIncludes: 'サイキック' } }),
  '龍解：自分のターンの終わりに、そのターン、ドラゴンをバトルゾーンに出していれば、このドラグハートをフォートレス側に裏返してもよい。': on({ when: 'onTurnEnd', who: 'self', condition: amount({ who: 'self', zone: 'battle', thisTurnLog: 'entered', filter: { ...creature, race: 'ドラゴン' } }, '>=', 1), optional: true, effects: [{ type: 'flipSelf', to: 'back' }] }),
  '自分の火のドラゴンまたは火のヒューマノイドが攻撃する時、自分の山札の上から１枚目を表向きにしてもよい。それが進化ではないドラゴンか進化ではないヒューマノイドなら、バトルゾーンに出す。それ以外なら、山札の一番下に置く。': on({ when: 'onOtherAttack', who: 'self', filter: { ...creature, civilization: 'fire', anyOf: [{ race: 'ドラゴン' }, { race: 'ヒューマノイド' }] }, optional: true, effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickFilter: dragonOrHuman, pickTo: 'battle', restTo: 'deckBottom' }] }),
  'これを装備したクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにしてもよい。それが進化ではないドラゴンか進化ではないヒューマノイドなら、バトルゾーンに出す。それ以外なら、山札の一番下に置く。': on({ when: 'onAttack', viaEquip: true, optional: true, effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickFilter: dragonOrHuman, pickTo: 'battle', restTo: 'deckBottom' }] }),
  '龍解：自分のターン中、自分のドラゴンをバトルゾーンに出した時、それがそのターンに出た最初のドラゴンでなければ、このドラグハートをクリーチャー側に裏返し、アンタップしてもよい。': on({ when: 'onOtherSummon', who: 'self', filter: { ...creature, race: 'ドラゴン' }, duringTurn: 'self', optional: true, condition: secondDragon, effects: [{ type: 'flipSelf', to: 'back', untap: true }] }),
  'キズナ（このクリーチャーがバトルゾーンに出た時、自分のクリーチャー１体のP能力を使う）▶P光のコスト３以下の呪文を１枚、自分の手札からコストを支払わずに唱えてもよい。': on(
    { when: 'onSummon', effects: [{ type: 'useAbilityOf', target: own('battle', 1, { hasAbilityWhen: 'onLabelP' }), when: 'onLabelP' }] },
    { when: 'onLabelP', effects: [{ type: 'playFromHandFree', filter: { ...spells, civilization: 'light', maxCost: 3 } }] },
  ),
  'ループ覚醒：自分のターン中に水のクリーチャーがバトルゾーンに出た時、このクリーチャーを《時空の戦猫シンカイヤヌス》のほうに裏返す。': on({ when: 'onOtherSummon', who: 'any', filter: { ...creature, civilization: 'water' }, duringTurn: 'self', effects: [{ type: 'flipSelf', to: 'toggle' }] }),
  // shortcut: 「3枚ともドラゴン」は出したカードで数える（表向きにした進化ドラゴンは数えない）
  'このクリーチャーが攻撃する時、自分の山札の上から３枚を表向きにする。その中の進化ではないドラゴンと進化ではないヒューマノイドをすべてバトルゾーンに出す。こうして見せたカードが３枚ともドラゴンなら、そのターン、自分のクリーチャーすべてに「スピードアタッカー」を与える。残りを好きな順序で自分の山札の一番下に置く。': attack(
    { type: 'lookAtTop', count: 3, pickCount: 3, pickAll: true, pickFilter: dragonOrHuman, pickTo: 'battle', restTo: 'deckBottom' },
    when({ type: 'chosenMatches', filter: { race: 'ドラゴン' }, count: 3 }, [{ type: 'grantKeyword', target: own('battle', 'all', creature), keywords: { speedAttacker: true } }]),
  ),
};
