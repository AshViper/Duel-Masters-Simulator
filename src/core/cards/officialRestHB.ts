import { statics, on, enter, cast, count, creature, dragon, foe, mine, mv, may, when, one, own, self, others, summoned, EVENT } from './officialRestX';
import type { LineDefs } from './lineDefs';
import type { CardFilter, EffectDef, TargetSpec } from './types';

/** 手動の文（文字列順の後半）のうち、今ある部品で書けるもの */
const bolshack: CardFilter = { ...creature, ...dragon, nameIncludes: 'ボルシャック' };
const fromGraveToBottom = (owner: 'self' | 'opponent'): EffectDef => mv({ owner, zone: 'graveyard', count: 99, upTo: true }, 'deckBottom');

const demonCommand = (more: CardFilter): TargetSpec => mine('mana', 1, { ...creature, race: 'デーモン・コマンド', ...more });

export const REST_HB: LineDefs = {
  'このクリーチャーが出た時、山札の上から１枚目を表向きにしてもよい。それが、自分のマナゾーンにあるカードの枚数以下のコストを持つドラゴンなら、出す。そうでなければ、タップしてマナゾーンに置く。': enter(may({ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickFilter: { ...dragon, maxCostCount: { who: 'self', zone: 'mana' } }, pickTo: 'battle', restTo: 'mana', restTapped: true })),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を墓地に置く。その後、D２フィールドを１枚またはクリーチャーを１体、自分の墓地から手札に戻してもよい。': enter({ type: 'deckTopTo', count: 1, to: 'graveyard' }, mv(mine('graveyard', 1, { anyOf: [creature, { typeLabelIncludes: 'D2フィールド' }] }, { upTo: true }), 'hand')),
  'エイリアンを自分の墓地から召喚してもよい。': statics({ type: 'summonFromZone', zone: 'graveyard', filter: { ...creature, race: 'エイリアン' } }),
  'このクリーチャーが出た時、相手のクリーチャーを１体選び、持ち主のマナゾーンに置く。その後、自分のマナゾーンにあるカードの枚数以下のコストを持つ、名前に《ボルシャック》とあるドラゴンを１体、自分のマナゾーンから出してもよい。': enter(mv(foe(1, creature), 'mana'), mv(mine('mana', 1, { ...bolshack, maxCostCount: { who: 'self', zone: 'mana' } }, { upTo: true }), 'battle')),
  '自分の山札の上から２枚を見る。そのうちの１枚をタップしてマナゾーンに置き、もう１枚を山札の下に置く。こうしてマナゾーンに置いたのが火のカードなら、この呪文を、唱えた後で墓地に置くかわりに手札に戻す。': cast({ type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'mana', pickTapped: true, restTo: 'deckBottom', returnSpellIfCiv: 'fire' }),
  'このクリーチャーがサイキック・クリーチャーとバトルする時、このクリーチャーをアンタップする。': on({ when: 'onBattle', filter: { typeLabelIncludes: 'サイキック' }, effects: [{ type: 'selfAction', action: 'untap' }] }),
  'このクリーチャーがナイトとバトルする時、自分の山札を見る。その中からクロスギアを１枚選んで相手に見せ、自分の手札に加えてもよい。その後、山札をシャッフルする。': on({ when: 'onBattle', filter: { race: 'ナイト' }, effects: [mv(mine('deck', 1, { typeLabelIncludes: 'クロスギア' }, { upTo: true }), 'hand'), { type: 'shuffleDeck' }] }),
  'このクリーチャーがバトルする時、バトルしている相手のクリーチャーを持ち主の手札に戻してもよい。': on({ when: 'onBattle', optional: true, effects: [mv(EVENT, 'hand')] }),
  'このクリーチャーが出た時、このターン、相手のクリーチャーすべての能力を無視する。': enter({ type: 'turnStatic', static: { type: 'ignoreAbilities', who: 'opponent', filter: creature } }),
  'このクリーチャーが出た時、相手の墓地からカードを３枚まで選ぶ。相手はそれを、好きな順序で山札の下に置く。': enter(mv({ owner: 'opponent', zone: 'graveyard', count: 3, upTo: true }, 'deckBottom')),
  'このクリーチャーが出た時、自分の山札の上から５枚を見る。その中から進化クリーチャー１体またはタマシードを１枚相手に見せ、手札に加えてもよい。残りを好きな順序で山札の下に置く。その後、相手に見せたカードのコスト以下の、相手のクリーチャー１体またはタマシードを１枚破壊する。': enter(
    { type: 'lookAtTop', count: 5, pickCount: 1, pickFilter: { anyOf: [{ ...creature, evolution: true }, { typeLabelIncludes: 'タマシード' }] }, pickTo: 'hand', restTo: 'deckBottom' },
    { type: 'ifChosen', then: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, maxCostOfChosen: true } }] },
  ),
  'このクリーチャーが出た時または攻撃する時、プレイヤー１人の墓地にあるカードを好きな数選ぶ。その持ち主は選ばれたカードを好きな順序で山札の下に置く。その後、選ばれたカードの枚数以下のコストの、相手のクリーチャーを１体選び、破壊してもよい。': on(...(['onSummon', 'onAttack'] as const).map((w) => ({
    when: w,
    effects: [
      one(['自分の墓地', [fromGraveToBottom('self')]], ['相手の墓地', [fromGraveToBottom('opponent')]]),
      { type: 'destroy' as const, target: foe(1, { ...creature, maxCostChosenCount: true }) },
    ],
  }))),
  'このクリーチャーが召喚によってバトルゾーンに出た時、相手のシールドゾーンまたは手札からカードを２枚見ないで選ぶ。相手はそれを見せる。その中の呪文を、自分がコストを支払わずに唱え、持ち主の墓地に置いてもよい。その後、相手は見せたカードの残りを自身の墓地に置く。': on({ when: 'onSummon', condition: summoned, effects: [{ type: 'stealSpells', count: 2 }] }),
  'このクリーチャーが攻撃する時、このクリーチャーの下にあるクリーチャーを１体選び、表向きにして自分の山札の上に置いてもよい。そうした場合、そのクリーチャーをバトルゾーンに出す。': on({ when: 'onAttack', effects: [{ type: 'discardUnder', count: 1, upTo: true, to: 'battle' }] }),
  'このクリーチャーが破壊される時、このクリーチャーの一番上にあるカードだけを墓地に置き、その進化元であったカードをすべて手札に戻す。': on({ when: 'onDestroyed', effects: [{ type: 'formerUnderToHand' }] }),
  'このクリーチャーの攻撃中、相手はコスト４以下の呪文によってこのクリーチャーを選べない。': statics({ type: 'grantKeyword', keywords: { untargetableBySpellCost: 4 }, appliesTo: self, condition: { type: 'selfAttacking' } }),
  'このクリーチャーが出た時、闇のカードを１枚、自分の墓地から手札に戻してもよい。さらにこのターン、このクリーチャーが墓地から出ていたら、相手のクリーチャーを１体選び、破壊する。': enter(mv(mine('graveyard', 1, { civilization: 'darkness' }, { upTo: true }), 'hand'), when({ type: 'selfMatches', filter: { enteredFrom: 'graveyard' } }, [{ type: 'destroy', target: foe(1, creature) }])),
  '各ターンに一度、自分のドラゴンが離れた時、山札の上から１枚目を表向きにしてもよい。それがドラゴン・エレメントなら、出す。そうでなければ、タップしてマナゾーンに置く。': on({ when: 'onOtherLeave', who: 'self', filter: { ...creature, ...dragon }, oncePerTurn: true, effects: [may({ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickFilter: { race: 'ドラゴン' }, pickTo: 'battle', restTo: 'mana', restTapped: true })] }),
  '自分の山札の上から１枚目をタップしてマナゾーンに置く。それがドラゴンなら、この呪文を、唱えた後、墓地に置くかわりに手札に加える。': cast({ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickTo: 'mana', pickTapped: true, restTo: 'deckBottom' }, when({ type: 'chosenMatches', filter: dragon }, [{ type: 'returnThisSpell' }])),
  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から１枚目を表向きにする。それがコスト６以下のジョーカーズ・クリーチャーなら、バトルゾーンに出す。それ以外なら、自分の手札に加える。': enter({ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickFilter: { ...creature, race: 'ジョーカーズ', maxCost: 6 }, pickTo: 'battle', restTo: 'hand' }),
  'ディスペクターとのバトル中、このクリーチャーのパワーを+1000000する。': { keywords: { battlePowerVs: { race: 'ディスペクター', amount: 1000000 } } },
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目をすべてのプレイヤーに見せる。そのカードがドラゴンであれば、自分の手札に加える。ドラゴン以外であれば、自分の山札の一番下に戻す。': on({ when: 'onAttack', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickFilter: dragon, pickTo: 'hand', restTo: 'deckBottom' }] }),
  'バトルゾーンに自分のヒューマノイドがある時、この呪文は「S・トリガー」を得る。': { shieldTriggerIf: count({ zone: 'battle', filter: { ...creature, race: 'ヒューマノイド' } }, '>=', 1) },
  '各プレイヤーは自身のクリーチャーをそれぞれ２体ずつ選び、マナゾーンに置く。': cast(mv({ ...own(2), chooser: 'owner' }, 'mana'), mv({ ...foe(2, creature), chooser: 'owner' }, 'mana')),
  'このクリーチャーがバトルゾーンに出た時、闇以外のクリーチャーをすべて破壊する。その後、各プレイヤーは自身の手札を相手に見せ、その中から闇以外のカードをすべて捨てる。': enter(
    { type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, not: { civilization: 'darkness' } } } },
    mv({ owner: 'self', zone: 'hand', count: 'all', filter: { not: { civilization: 'darkness' } } }, 'graveyard'),
    mv({ owner: 'opponent', zone: 'hand', count: 'all', filter: { not: { civilization: 'darkness' } } }, 'graveyard'),
  ),
  '呪文によって相手がクリーチャーを選ぶ時、このクリーチャーは選べない。': { keywords: { untargetableBySpellCost: 999 } },
  '次の自分のターンのはじめまで、相手のクリーチャーが攻撃する時、可能なら自分のクリーチャーを攻撃する。': cast({ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { attackCreaturesIfAble: true }, appliesTo: { owner: 'opponent', filter: creature } }, untilNextTurn: true }),
  '相手のコマンドまたはドラゴンが出る時、相手はそのクリーチャーを出すかわりに墓地に置く。': statics({ type: 'enterInstead', who: 'opponent', filter: { ...creature, anyOf: [{ race: 'コマンド' }, dragon] }, to: 'graveyard' }),
  '相手のターン中にこのクリーチャーをバトルゾーンに出していたら、そのターンの終わりにこのクリーチャーを自分の山札の一番下に置く。': on({ when: 'onTurnEnd', who: 'any', duringTurn: 'opponent', condition: { type: 'selfEnteredThisTurn' }, effects: [{ type: 'selfAction', action: 'deckBottom' }] }),
  '相手の呪文の効果によって自分の他のクリーチャーがバトルゾーンを離れる時、そのクリーチャーはバトルゾーンを離れるかわりにとどまる。': statics({ type: 'cannotLeaveByFoeSpell', filter: others }),
  '相手は、バトルゾーンに自身のエイリアンが１体もなければ、呪文を唱えることはできない。': statics({ type: 'cannotCast', who: 'opponent', filter: { cardType: 'spell' }, condition: { type: 'compare', left: { who: 'opponent', zone: 'battle', filter: { ...creature, race: 'エイリアン' } }, op: '<=', right: 0 } }),
  '相手は、自分のマナゾーンにある裏向きのカードの枚数よりコストが小さい呪文を唱えられない。': statics({ type: 'cannotCast', who: 'opponent', filter: { cardType: 'spell', costBelowCount: { who: 'self', zone: 'mana', filter: { faceDown: true } } } }),
  'このクリーチャーをバトルゾーンに出した時、自分のサイキック・クリーチャーを１体破壊する。破壊できない場合、このクリーチャーを破壊する。': enter(when(count({ zone: 'battle', filter: { ...creature, typeLabelIncludes: 'サイキック' } }, '>=', 1), [{ type: 'destroy', target: own(1, { ...creature, typeLabelIncludes: 'サイキック' }) }], [{ type: 'selfAction', action: 'destroy' }])),
  '自分のアンタップしているクリーチャーのバトルは行われない。': statics({ type: 'grantKeyword', keywords: { noBattle: true }, appliesTo: { owner: 'self', filter: { ...creature, untapped: true } } }),
  '自分のシールドゾーンにあるカードすべてに「G・ストライク」を与える。（「G・ストライク」を持つカードを自分のシールドゾーンから手札に加える時、表向きにし、相手のクリーチャーを１体選んでもよい。このターン、そのクリーチャーは攻撃できない）': statics({ type: 'gStrikeGrant', filter: {} }),
  '自分のマナゾーンのツインパクトカードは、すべての文明を持つ。': statics({ type: 'manaAllCivs', which: { twinpact: true } }),
  '自分の他のビーストフォークがバトルする時、そのターン、そのクリーチャーのパワーは+2000される。': on({ when: 'onOwnBattle', filter: { ...others, race: 'ビーストフォーク' }, effects: [{ type: 'powerMod', target: EVENT, amount: 2000 }] }),
  'このクリーチャーが召喚によってバトルゾーンに出た時、自分の墓地のカードをすべて山札に加えてシャッフルする。その後、自分の山札の上から３枚を裏向きのまま、それぞれ新しいシールドとしてシールドゾーンに置いてもよい。': on({ when: 'onSummon', condition: summoned, effects: [{ type: 'graveyardToDeck' }, may({ type: 'addShieldFromDeck', count: 3 })] }),
  '自分の手札に加える、種族がゴッド・ノヴァ OMGのシールドカードはすべて、「S・トリガー」を得る。': statics({ type: 'shieldTriggerGrant', filter: { race: 'ゴッド・ノヴァ OMG' } }),
  '自分の進化ではないクリーチャーを１体、マナゾーンに置く。そうしたら、自分のマナゾーンにあるカードの枚数以下のコストを持つ進化クリーチャーを１体自分のマナゾーンから選び、出す。': cast(mv(own(1, { ...creature, nonEvolution: true }), 'mana'), { type: 'ifChosen', then: [mv(mine('mana', 1, { ...creature, evolution: true, maxCostCount: { who: 'self', zone: 'mana' } }), 'battle')] }),
  '自分は、コマンド、イニシャルズ、あるいは名前に《禁断》とあるクリーチャーでしか攻撃できない。': statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'self', filter: { ...creature, not: { anyOf: [{ race: 'コマンド' }, { race: 'イニシャルズ' }, { nameIncludes: '禁断' }] } } } }),
  '自分のクリーチャーをすべてマナゾーンに置く。その後、進化ではないデーモン・コマンド・クリーチャーと進化デーモン・コマンド・クリーチャーを１体ずつ、自分のマナゾーンから出す。': cast(mv(own('all'), 'mana'), mv(demonCommand({ nonEvolution: true }), 'battle'), mv(demonCommand({ evolution: true }), 'battle')),
};
