import { statics, on, cast, enter, may, when, one, creature, foe, mine, mv, that } from './officialRestX';
import type { LineDefs } from './lineDefs';
import type { CardFilter, Civilization, EffectDef, TargetSpec } from './types';

/** 古い商品に残った手動の文（その2） */
const nonEvo: CardFilter = { ...creature, nonEvolution: true };
const anyNonEvo: TargetSpec = { owner: 'any', zone: 'battle', count: 1, filter: nonEvo };
const CIVS: [string, Civilization][] = [['光', 'light'], ['水', 'water'], ['闇', 'darkness'], ['火', 'fire'], ['自然', 'nature']];
const speed: EffectDef = { type: 'grantKeyword', target: 'self', keywords: { speedAttacker: true } };
const draw2: EffectDef = { type: 'draw', count: 2 };
const moreBreak: EffectDef = { type: 'turnStatic', static: { type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', filter: creature } } };

export const REST_ZB: LineDefs = {
  'このクリーチャーがバトルゾーンに出た時、相手に「ラーメン一丁！」と言う。相手は「あいよ！」と言って、次のうち１つを選んでもよい。相手が選ばなければ、全部注文する。 ▶しょうゆラーメン：このターン、このクリーチャーに「スピードアタッカー」を与える。 ▶塩ラーメン：自分はカードを２枚引く。 ▶ワンタン麺：このターン、自分のクリーチャーすべてはシールドをさらに１つブレイクする。': enter({
    type: 'chooseOne',
    chooser: 'opponent',
    options: [
      { label: 'しょうゆラーメン', effects: [speed] },
      { label: '塩ラーメン', effects: [draw2] },
      { label: 'ワンタン麺', effects: [moreBreak] },
      { label: '選ばない（全部注文する）', effects: [speed, draw2, moreBreak] },
    ],
  }),
  '誰もクリーチャーで攻撃される以外の方法でゲームに負けない。': statics({ type: 'lossOnlyByAttack' }),
  'このクリーチャーが出た時、バトルゾーンまたはマナゾーンに自分のジョーカーズが合計５枚以上あれば、文明を１つ選ぶ。このターン、相手はその文明を持つ呪文を唱えられない。': enter(
    when({ type: 'compare', left: { who: 'self', zone: 'battle', extraZones: ['mana'], filter: { race: 'ジョーカーズ' } }, op: '>=', right: 5 }, [
      one(...CIVS.map(([label, civ]): [string, EffectDef[]] => [label, [{ type: 'turnStatic', static: { type: 'cannotCast', who: 'opponent', filter: { cardType: 'spell', civilization: civ } } }]])),
    ]),
  ),
  'このクリーチャーが出た時、相手の手札が自分のより多ければ、同じ枚数になるまでカードを引く。': enter({ type: 'draw', count: 0, toFoeHand: true }),
  // q はスペース・チャージの能力（本文の効果だけが使われる）
  'バトルゾーンにある、進化ではないクリーチャーを１体選ぶ。それを破壊するか、持ち主の手札に戻すか、新しいシールドとして持ち主のシールドゾーンに裏向きにして加える。': on({
    when: 'onCast',
    effects: [{ type: 'choose', target: anyNonEvo }, one(['破壊する', [{ type: 'destroy', target: that('battle') }]], ['手札に戻す', [mv(that('battle'), 'hand')]], ['シールドに加える', [mv(that('battle'), 'shield')]])],
  }),
  'このターン、マナゾーンとバトルゾーンにある自分のカードを、すべての文明のカードとして扱う。': cast({ type: 'turnStatic', static: { type: 'ownAllCivs' } }),
  '自分の他のクリーチャーが相手のクリーチャーとバトルする時、かわりにこのクリーチャーをタップしてもよい。そうした場合、このクリーチャーがその相手クリーチャーとバトルする。': statics({ type: 'battleSubstitute', filter: creature, tap: true }),
  'このクリーチャーがバトルゾーンを離れた時、相手は自分自身の山札の一番下のカードを表向きにする。それが進化ではないクリーチャーであれば、相手はそれをバトルゾーンに出してもよい。': on({
    when: 'onLeave',
    effects: [{ type: 'lookAtTop', deckOf: 'opponent', fromBottom: true, count: 1, pickCount: 1, pickFilter: nonEvo, pickTo: 'battle', restTo: 'top', chooser: 'opponent' }],
  }),
  'このクリーチャーをバトルゾーンに出した時、またはこのクリーチャーがバトルゾーンを離れた時、バトルゾーンにある自分の他のクリーチャーを１体選んでもよい。そのターン、そのクリーチャーはブロックされず、シールドをさらに１枚ブレイクし、「パワーアタッカー+5000」を得る。': on(
    ...(['onSummon', 'onLeave'] as const).map((w) => ({
      when: w,
      effects: [{ type: 'grantKeyword' as const, target: mine('battle', 1, creature, { upTo: true, filter: { ...creature, excludeSelf: true } }), keywords: { unblockable: true, extraBreak: 1, powerAttacker: 5000 } }],
    })),
  ),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある相手のクリーチャーを１体選ぶ。そのターン、そのクリーチャーのパワーは-1000される。バトルゾーンにある自分のサイキック・クリーチャー１体につき、選んだクリーチャーのパワーはさらに-1000される。(パワー０以下のクリーチャーは破壊される)': enter(
    { type: 'choose', target: foe(1, creature) },
    { type: 'powerMod', target: that('battle'), amount: -1000 },
    { type: 'powerMod', target: that('battle'), amount: -1000, perCount: { who: 'self', zone: 'battle', filter: { ...creature, typeLabelIncludes: 'サイキック' } } },
  ),
  'マスター・メラビート：このクリーチャーが召喚によってバトルゾーンに出た時、「Ｊ・Ｏ・Ｅ」能力を持つジョーカーズを１体、自分の手札からバトルゾーンに出す。このターンの終わりに、それを自分の山札の一番下に置く。下に置いたら、カードを１枚引く。': on({
    when: 'onSummon',
    condition: { type: 'entry', self: true, summoned: true },
    effects: [{ type: 'move', target: mine('hand', 1, { ...creature, race: 'ジョーカーズ', altPlayName: 'J・O・E' }), to: 'battle', endOfTurn: 'deckBottomDraw' }],
  }),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を裏向きにして、新しいシールドとして自分のシールドゾーンに置く。その後、自分の山札の上から１枚目を表向きにして、そのシールドの上に置く。（そのシールドの束は１つと数える）': enter(
    { type: 'addShieldFromDeck', count: 1 },
    { type: 'deckTopTo', count: 1, to: 'shieldTop', faceUp: true, ontoChosen: true },
  ),
  'メテオバーン-このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを好きな数選び墓地に置いてもよい。こうして墓地に置いたカード１枚につき、相手の手札から１枚見ないで選ぶ。相手はそれを見せてから、自身の山札の一番下に置く。': on({
    when: 'onAttack',
    effects: [{ type: 'discardUnder', count: 99, upTo: true }, { type: 'discardRandom', count: 1, perChosen: true, to: 'deckBottom' }],
  }),
  'このクリーチャーが攻撃する時、自分の山札の上から２枚を墓地に置く。そのカードが２枚ともアウトレイジであれば、そのターン、このクリーチャーのパワーは+7777され、シールドをさらに１枚ブレイクする。': on({
    when: 'onAttack',
    effects: [
      { type: 'deckTopTo', count: 2, to: 'graveyard' },
      when({ type: 'chosenMatches', filter: { race: 'アウトレイジ' }, count: 2 }, [{ type: 'powerMod', target: 'self', amount: 7777 }, { type: 'grantKeyword', target: 'self', keywords: { extraBreak: 1 } }]),
    ],
  }),
  'でんぢゃらスイッチ ：クリーチャーが自分を攻撃する時、立ち上がって「でんぢゃらスイッチ、オン！ 」と言い、自分のおヘソを押さえながら、このカードを頭の上に乗せてその場でくるっと一回転してもよい。そうしたら、攻撃を中止させ、このクリーチャーは相手のシールドを１つブレイクし、その後このクリーチャーを破壊する。': on({
    when: 'onOtherAttack',
    who: 'opponent',
    condition: { type: 'attackingPlayer' },
    effects: [may({ type: 'cancelAttack' }, { type: 'breakShields', count: 1 }, { type: 'selfAction', action: 'destroy' })],
  }),
  '相手のターン中、相手が自身のマナゾーンのカードをタップせずにクリーチャーを出した時、「マナコストはちゃんと払えよ！」とツッコんでもよい。そうしたら、相手はそれを山札の下に置く。': on({
    when: 'onOtherSummon',
    who: 'opponent',
    duringTurn: 'opponent',
    filter: creature,
    condition: { type: 'subjectEnteredFree' },
    effects: [may(mv({ owner: 'any', zone: 'battle', count: 'all', ref: 'event' }, 'deckBottom'))],
  }),
  '相手のターン中に、相手のマナゾーンにあるカードをタップせずに相手のエレメントが出た時、自分はカードを１枚引く。その後、そのエレメント以下のコストのクリーチャーを１体、自分の手札から出してもよい。': on({
    when: 'onOtherSummon',
    who: 'opponent',
    duringTurn: 'opponent',
    elements: true,
    condition: { type: 'subjectEnteredFree' },
    effects: [{ type: 'draw', count: 1 }, { type: 'playFromHandFree', filter: { ...creature, subjectRel: { stat: 'cost', cmp: 'le' } } }],
  }),
  '自分の山札の上から３枚を墓地に置く。その中から好きなカードを１枚選び、「このカード、気にいったぜ！」と言ってもよい。そうしたら、そのカードを手札に加える。そうしなければ、この呪文を、唱えた後で墓地に置くかわりに手札に戻す。': cast(
    { type: 'deckTopTo', count: 3, to: 'graveyard' },
    mv({ owner: 'self', zone: 'graveyard', count: 1, upTo: true, ref: 'chosen', refPick: true }, 'hand'),
    when({ type: 'didNot' }, [{ type: 'returnThisSpell' }]),
  ),
  '自分の進化ではないクリーチャーを１体、表向きのまま山札の上に置く。その後、それを山札の上からバトルゾーンに戻す。そのクリーチャーは、相手のシールドを１つブレイクする。': cast(
    mv(mine('battle', 1, nonEvo), 'deckTop'),
    mv(that('deck'), 'battle'),
    { type: 'breakShields', count: 1, chosenBreaker: true },
  ),
  '自分のターンの終わりに、自分の墓地にコストが違うクリーチャーが８体以上あれば、それらをすべてバトルゾーンに出してもよい。': on({
    when: 'onTurnEnd',
    who: 'self',
    condition: { type: 'compare', left: { who: 'self', zone: 'graveyard', filter: creature, distinctCost: true }, op: '>=', right: 8 },
    effects: [may(mv(mine('graveyard', 'all', creature), 'battle'))],
  }),
  'このクリーチャーの「EXライフ」シールドがなければ、このクリーチャーのパワーを+12000する。': statics({
    type: 'powerMod',
    amount: 12000,
    appliesTo: { owner: 'self', onlySelf: true },
    condition: { type: 'not', condition: { type: 'selfMatches', filter: { exShieldOnly: true } } },
  }),
  'このクリーチャーの攻撃の終わりに、その下にあるカードを６枚選び、シャッフルしてから山札の下に置いてもよい。そうしたら、このターンの後に自分のターンを追加する。': on({
    when: 'onAttackEnd',
    condition: { type: 'underCount', min: 6 },
    effects: [may({ type: 'discardUnder', count: 6, to: 'deckBottom' }, { type: 'extraTurn' })],
  }),
  '各ターンに一度、このクリーチャーが離れる時、かわりに自分のマナゾーンにある裏向きのカードを２枚、表向きにしてもよい。': {
    replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'payCards', pay: { from: 'mana', count: 2, filter: { faceDown: true }, to: 'faceUp' }, oncePerTurn: true, optional: true }],
  },
  '各ターンに一度、自分のアーマード・ドラゴンが破壊される時、かわりにファイアー・バードを１枚、自分の手札から出してもよい。': {
    replacements: [{
      event: 'destroyed', subject: 'anyOwn', filter: { ...creature, race: 'アーマード・ドラゴン' }, instead: 'effects', oncePerTurn: true, optional: true,
      condition: { type: 'compare', left: { who: 'self', zone: 'hand', filter: { race: 'ファイアー・バード' } }, op: '>=', right: 1 },
      effects: [mv(mine('hand', 1, { race: 'ファイアー・バード' }), 'battle')],
    }],
  },
  'マナゾーンでカードをタップする時、そのうちの好きな枚数のカードのマナを２にしてもよい。': statics({ type: 'manaNumber', amount: 2 }),
};
