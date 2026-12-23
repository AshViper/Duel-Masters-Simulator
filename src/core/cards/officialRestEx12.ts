// 手動が残っていた公式カードの文（ex11・ex12）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, Quantity, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const optional = (...effects: EffectDef[]): EffectDef => ({ type: 'optional', effects });
const ifChosen = (...then: EffectDef[]): EffectDef => ({ type: 'ifChosen', then });
const creature: CardFilter = { cardType: 'creature' };
const foe = (count: TargetSpec['count'], filter: CardFilter = creature): TargetSpec => ({ owner: 'opponent', zone: 'battle', count, filter });
const event: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'event' };
const amount = (left: Quantity, op: '<=' | '>=' | '==', right: number): Condition => ({ type: 'compare', left, op, right });
const onlySelf = { owner: 'self', onlySelf: true } as const;
/** 破壊される前に、このクリーチャーの下にあったカード（墓地にある） */
const formerUnder = (count: TargetSpec['count'], filter: CardFilter): TargetSpec => ({ owner: 'self', zone: 'graveyard', count, filter: { ...creature, ...filter, wasUnderSource: true } });
const funky: CardFilter = { ...creature, race: 'ファンキー・ナイトメア' };
/** 手札を3枚までシールドに加え、同じ数のシールドを手札に戻す（S・トリガーを使える） */
const swapShields: EffectDef[] = [
  { type: 'move', target: { owner: 'self', zone: 'hand', count: 3, upTo: true }, to: 'shield' },
  ifChosen({ type: 'move', target: { owner: 'self', zone: 'shield', count: 3, countOfChosen: true, countExact: true }, to: 'hand', shieldTrigger: true }),
];
const dSwitch = (who: 'self' | 'opponent', when: 'onTurnStart' | 'onTurnEnd', effects: EffectDef[], condition?: Condition): LineDef =>
  on({ when, who, optional: true, dSwitch: true, ...(condition ? { condition } : {}), effects: [{ type: 'dSwitchFlip' }, ...effects] });
const oneDiscard: LineDef = on({ when: 'onTurnEnd', who: 'self', condition: amount({ who: 'self', zone: 'mana', filter: { civilization: 'darkness' } }, '>=', 5), effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all', keep: 1, chooser: 'owner' }, to: 'graveyard' }] });

export const REST_EX12: LineDefs = {
  '相手がコマンドまたはドラゴンをバトルゾーンに出す時、相手はそのクリーチャーをバトルゾーンに出すかわりに墓地に置く。': statics({ type: 'enterInstead', who: 'opponent', filter: { ...creature, anyOf: [{ race: 'コマンド' }, { race: 'ドラゴン' }] }, to: 'graveyard' }),
  '自分の進化ではないドラゴンが破壊される時、墓地に置くかわりに、裏向きにして、新しいシールドとしてシールドゾーンに加える。': { replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: { ...creature, race: 'ドラゴン', nonEvolution: true }, instead: 'toShield' }] },
  '誰も超次元ゾーンまたは超GRから、クリーチャーをバトルゾーンに出せない。': statics({ type: 'cannotEnter', who: 'both', filter: creature, fromZones: ['hyperspatial', 'grZone'] }),
  '相手はxB能力を使えない。': statics({ type: 'noSuperTrigger' }),
  '相手のターン中にシールドが墓地または山札に置かれる時、かわりに持ち主の手札に加える。': statics({ type: 'shieldLossToHand', duringTurn: 'opponent' }),
  // 超奇天烈 ギャブル：先に相手の墓地に置いてから唱える（置き場所は同じ）
  'このクリーチャーがバトルゾーンに出た時、相手は自身の山札の上から５枚を表向きにする。その中から自分は呪文を１枚選び、相手は残りを好きな順序で自身の山札の一番下に置く。選んだ呪文を自分がコストを支払わずに唱え、相手の墓地に置く。': enter(
    { type: 'lookAtTop', deckOf: 'opponent', count: 5, pickCount: 1, mustPick: true, pickFilter: { cardType: 'spell' }, pickTo: 'graveyard', restTo: 'deckBottom' },
    ifChosen({ type: 'playFree', target: { owner: 'opponent', zone: 'graveyard', count: 'all', ref: 'chosen' }, as: 'spell' }),
  ),
  'このクリーチャーが攻撃する時、自分の手札を３枚まで裏向きにして、それぞれ新しいシールドとしてシールドゾーンに加え、その後、同じ数の自分のシールドを手札に戻す。（その「S・トリガー」を使ってもよい）': on({ when: 'onAttack', effects: swapShields }),
  'このクリーチャーがバトルゾーンに出た時、自分の手札を３枚まで裏向きにして、それぞれ新しいシールドとしてシールドゾーンに加え、その後、同じ数の自分のシールドを手札に戻す。（その「S・トリガー」を使ってもよい）': enter(...swapShields),
  '自分のファンキー・ナイトメアが破壊される時、かわりにファンキー・ナイトメアを４体、自分の墓地から山札の一番下に好きな順序で置いてもよい。': { replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: funky, instead: 'payCards', optional: true, pay: { from: 'graveyard', count: 4, filter: funky, to: 'deckBottom' } }] },
  '相手のターンの終わりに、このクリーチャーが自分の墓地にあれば、他のファンキー・ナイトメアを４体、自分の墓地から山札の一番下に好きな順序で置いてもよい。そうしたら、このクリーチャーをバトルゾーンに出す。': on({ when: 'onTurnEnd', who: 'opponent', fromGrave: true, optional: true, condition: amount({ who: 'self', zone: 'graveyard', filter: { ...funky, excludeSelf: true } }, '>=', 4), effects: [
    { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 4, filter: { ...funky, excludeSelf: true } }, to: 'deckBottom' },
    { type: 'putSelfIntoBattle' },
  ] }),
  '相手のシールドが２つ以下なら、このクリーチャーは破壊されない。': statics({ type: 'grantKeyword', keywords: { indestructible: true }, appliesTo: onlySelf, condition: amount({ who: 'opponent', zone: 'shield' }, '<=', 2) }),
  'このクリーチャーがバトルゾーンを離れた時、下に重ねてあったカードをすべて手札に加える。': on({ when: 'onLeave', effects: [{ type: 'formerUnderToHand' }] }),
  'このクリーチャーが破壊された時、その下に重ねてあった進化ではないドラゴンをすべてバトルゾーンに出す。': on({ when: 'onDestroyed', effects: [{ type: 'move', target: formerUnder('all', { race: 'ドラゴン', nonEvolution: true }), to: 'battle' }] }),
  'このクリーチャーが破壊された時、このクリーチャーの下にあったファンキー・ナイトメアをすべて、自分の墓地からバトルゾーンに出す。': on({ when: 'onDestroyed', effects: [{ type: 'move', target: formerUnder('all', funky), to: 'battle' }] }),
  'このクリーチャーが破壊された時、その下に重ねてあったカードのうち１枚を、墓地からバトルゾーンに出してもよい。': on({ when: 'onDestroyed', effects: [{ type: 'move', target: { ...formerUnder(1, {}), upTo: true }, to: 'battle' }] }),
  '多色マナ武装 ５：このカードが自分の手札にあり、自分のマナゾーンにカードが５枚以上あってすべての文明が揃っていれば、このクリーチャーに「スーパーS・バック」を与える。': { keywords: { superSBackArmed: true } },
  '自分の水のクリーチャーはすべて、種族にマジック・コマンドを追加する。': statics({ type: 'addRace', civilization: 'water', race: 'マジック・コマンド' }),
  '相手のターン中にこのクリーチャーが破壊される時、かわりに相手はカードを５枚引き、そのターン、このクリーチャーのパワーを+5000する。': { replacements: [{ event: 'destroyed', subject: 'self', instead: 'stay', condition: { type: 'opponentTurn' }, then: [{ type: 'draw', count: 5, who: 'opponent' }, { type: 'powerMod', target: 'self', amount: 5000 }] }] },
  '各ターンの終わりに、自分のシノビをバトルゾーンまたは手札から１体選び、このD２フィールドの下に重ねてもよい。': on({ when: 'onTurnEnd', who: 'any', effects: [{ type: 'move', target: { owner: 'self', zone: 'battle', extraZones: ['hand'], count: 1, upTo: true, filter: { ...creature, race: 'シノビ' } }, to: 'under' }] }),
  'Dスイッチ：相手のターンの終わりに、このD２フィールドの下にシノビが８枚以上あれば、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、各プレイヤーは、バトルゾーンとシールドゾーンにある自身のカードをすべて、山札に加えてシャッフルする。': dSwitch('opponent', 'onTurnEnd', [{ type: 'move', target: { owner: 'any', zone: 'battle', extraZones: ['shield'], count: 'all', allCards: true }, to: 'deckBottom', shuffled: true }], amount({ who: 'self', zone: 'under', filter: { race: 'シノビ' } }, '>=', 8)),
  '相手のクリーチャーがバトルゾーンに出た時、相手とガチンコ・ジャッジする。自分が勝ったら、そのクリーチャーとこのクリーチャーをバトルさせてもよい。': on({ when: 'onOtherSummon', who: 'opponent', effects: [{ type: 'gachinko', then: [optional({ type: 'fight', target: event })] }] }),
  'このクリーチャーがバトルゾーンに出た時、このクリーチャーの下に重ねたカード１枚につき、コスト３以下のドラグハートを１枚、自分の超次元ゾーンからバトルゾーンに出す。': enter({ type: 'repeat', per: { who: 'self', zone: 'under' }, unit: 1, effects: [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter: { typeLabelIncludes: 'ドラグハート', maxCost: 3 } }, to: 'battle', attachToSource: true }] }),
  'このゲームで使うカード、そのコスト、そのテキスト内のコストはすべて、文明を失う。': statics({ type: 'allColorless' }),
  'このDGフィールドをバトルゾーンに出した時、カードを１枚引く。': enter({ type: 'draw', count: 1 }),
  '相手のマナゾーンにあるカードの枚数よりコストが大きいクリーチャーを相手がバトルゾーンに出した時、相手はそれを自身の山札の一番下に置く。': on({ when: 'onOtherSummon', who: 'opponent', filter: { ...creature, costAboveOwnerMana: true }, effects: [{ type: 'toDeckBottom', target: event }] }),
  '次の自分のターンの終わりまで、自分の手札に加えるシールドカードすべてに「S・トリガー」を与える。': cast({ type: 'turnStatic', static: { type: 'shieldTriggerGrant', filter: {} }, untilNextTurnEnd: true }),
  '自分のターンの終わりに、自分の山札の上から１枚目を見る。それを、山札の一番下に置いてもよい。その後、バトルゾーンに自分のスプラッシュ・クイーンがあれば、カードを１枚引く。': on({ when: 'onTurnEnd', who: 'self', effects: [
    { type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'deckBottom', restTo: 'top' },
    { type: 'conditional', condition: amount({ who: 'self', zone: 'battle', filter: { ...creature, race: 'スプラッシュ・クイーン' } }, '>=', 1), then: [{ type: 'draw', count: 1 }] },
  ] }),
  'マナ武装 ５：自分のターンの終わりに、自分のマナゾーンに闇のカードが５枚以上あれば、相手は自身の手札から１枚選び、残りを捨てる。': oneDiscard,
  'このD２フィールドを展開する時、自分の手札を１枚捨ててもよい。そうしたら、このD２フィールドを展開するコストを２少なくする。': { altPlays: [{ name: '手札を1枚捨てて展開', reduce: 2, condition: amount({ who: 'self', zone: 'hand' }, '>=', 2), payFirst: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { excludeSelf: true } }, to: 'graveyard' }] }] },
  'Dスイッチ：自分のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、このターン、自分の墓地にあるクリーチャー１体につき、相手のクリーチャーすべてのパワーを－1000する。': dSwitch('self', 'onTurnStart', [{ type: 'powerMod', target: foe('all'), amount: -1000, perCount: { who: 'self', zone: 'graveyard', filter: creature } }]),
  '自分のマナゾーンにあるドラゴン・クリーチャーを数え、その数だけ、自分の山札の上からカードを見る。その中からコスト８以下の進化ではないドラゴンを１体、バトルゾーンに出してもよい。残りを好きな順序で山札の一番下に置く。': cast({ type: 'lookAtTop', count: 0, countOf: { who: 'self', zone: 'mana', filter: { ...creature, race: 'ドラゴン' } }, pickCount: 1, pickFilter: { ...creature, race: 'ドラゴン', nonEvolution: true, maxCost: 8 }, pickTo: 'battle', restTo: 'deckBottom', ordered: true }),
  '自分がこのクリーチャーを見せてガチンコ・ジャッジに勝った時、このクリーチャーを山札の一番下に置くかわりにバトルゾーンに出す。': on({ when: 'onGachinkoWon', effects: [{ type: 'putSelfIntoBattle' }] }),
  'ガチンコ・ジャッジでこのクリーチャーを見せた時、山札の一番下に置くかわりにバトルゾーンに出してもよい。': on({ when: 'onGachinkoShown', optional: true, effects: [{ type: 'putSelfIntoBattle' }] }),
  'このクリーチャーをアンタップする時、かわりに自分の山札の上から１枚目を表向きにする。それがドリームメイトであれば、バトルゾーンに出してもよい。それ以外であれば、マナゾーンに置く。': { keywords: { untapReveal: 'ドリームメイト' } },
  '自分のクリーチャーが攻撃される時、自分の山札の上から１枚目をマナゾーンに置いてもよい。それがドリームメイトなら、攻撃を中止する。': on({ when: 'onAnyAttacked', who: 'self', optional: true, effects: [
    { type: 'deckTopTo', count: 1, to: 'mana' },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: { race: 'ドリームメイト' } }, then: [{ type: 'cancelAttack' }] },
  ] }),
  'Dスイッチ：相手のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、このターン、相手のクリーチャーが攻撃する時、そのクリーチャーは可能ならクリーチャーを攻撃する。': dSwitch('opponent', 'onTurnStart', [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { attackCreaturesIfAble: true }, appliesTo: { owner: 'opponent' } } }]),
  '自分のクリーチャーが攻撃する時、カードを１枚引いてもよい。その後、カードに能力が書かれていないクリーチャーを１体、自分の手札からバトルゾーンに出してもよい。': on({ when: 'onOtherAttack', who: 'self', effects: [optional({ type: 'draw', count: 1 }), { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { ...creature, vanilla: true } }, to: 'battle' }] }),
  '自分の光のクリーチャーと闇のクリーチャーはすべて、水のクリーチャーでもある。': statics({ type: 'addCiv', civ: 'water', from: ['light', 'darkness'] }),
  'いずれかのプレイヤーがコストを支払わずにクリーチャーをバトルゾーンに出した時、そのクリーチャーを破壊する。': on(
    { when: 'onSummon', condition: { type: 'not', condition: { type: 'entry', self: true, summoned: true } }, effects: [{ type: 'selfAction', action: 'destroy' }] },
    { when: 'onOtherSummon', who: 'any', freeEntryOnly: true, effects: [{ type: 'destroy', target: event }] },
  ),
  '自分の手札を１枚捨てる。その後、相手のパワー6000以下のクリーチャーを１体破壊する。捨てた手札がスノーフェアリーなら、相手のパワー6000以下のクリーチャーをもう１体破壊する。': cast(
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: { race: 'スノーフェアリー' } }, then: [{ type: 'destroy', target: foe(2, { ...creature, maxPower: 6000 }) }], else: [{ type: 'destroy', target: foe(1, { ...creature, maxPower: 6000 }) }] },
  ),
  'このクリーチャーがバトルゾーンに出た時、自分の山札を見る。その中からコスト４以下でカードに能力が書かれていないクリーチャーを１体、バトルゾーンに出してもよい。その後、山札をシャッフルする。': enter({ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { ...creature, vanilla: true, maxCost: 4 }, pickTo: 'battle', restTo: 'shuffle' }),
  'バトルゾーンに自分の水または自然のクリーチャーがあれば、コスト５以下のクリーチャーを１体、自分の墓地からバトルゾーンに出す。なければ、コスト３以下のクリーチャーを１体、自分の墓地からバトルゾーンに出す。': cast({ type: 'conditional', condition: amount({ who: 'self', zone: 'battle', filter: { ...creature, civilizations: ['water', 'nature'] } }, '>=', 1),
    then: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { ...creature, maxCost: 5 } }, to: 'battle' }],
    else: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { ...creature, maxCost: 3 } }, to: 'battle' }] }),
  // 土隠雲の超人：見せて山札に戻すだけの2体は選ばせない
  'このクリーチャーがバトルゾーンに出た時、自分の山札を見る。その中からシノビを３体まで選び、相手に見せる。相手に見せた後、そのうちの１体を手札に加え、残りを山札に戻してシャッフルする。': enter({ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { ...creature, race: 'シノビ' }, pickTo: 'hand', restTo: 'shuffle' }),
  'このクリーチャーがバトルゾーンに出た時、相手は自身の山札の上から２枚を表向きにする。自分はそのうちの１枚を選び、墓地に置かせる。': enter({ type: 'lookAtTop', deckOf: 'opponent', count: 2, pickCount: 1, mustPick: true, pickTo: 'graveyard', restTo: 'top' }),

  'このクリーチャーがバトルゾーンに出た時、自分の山札の上から２枚を見る。その中から好きな枚数を山札の一番下に置き、残りを好きな順序で山札の上に置く。': enter({ type: 'lookAtTop', count: 2, pickCount: 2, pickTo: 'deckBottom', restTo: 'top' }),
  '∞ (ルビ：インフィニティ）パワーアタッカー': { keywords: { powerAttacker: 1_000_000_000 } },

  // ---- ex11 ----
  'このクリーチャーがバトルゾーンまたは表向きで自分のシールドゾーンにあれば、自分のクリーチャーはすべてのバトルに勝つ。': statics({ type: 'grantKeyword', keywords: { winsAllBattles: true }, appliesTo: { owner: 'self' }, inShield: true }),
  '自分のコスト４以上のクリーチャーが破壊される時、かわりに自分のコスト３以下のクリーチャーを１体破壊してもよい。': { replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: { ...creature, minCost: 4 }, instead: 'destroyOther', byFilter: { ...creature, maxCost: 3 }, optional: true }] },
  '「スピードアタッカー」を持つクリーチャーは、バトルゾーンに出たターン、攻撃できない。': statics({ type: 'grantKeyword', keywords: { noAttackOnEnterTurn: true }, appliesTo: { owner: 'any', filter: { ...creature, hasKeyword: 'speedAttacker' } } }),
  '相手の進化クリーチャーと相手の「スピードアタッカー」を持つクリーチャーはすべて、タップしてバトルゾーンに出る。': statics({ type: 'opponentEntersTapped', filter: { anyOf: [{ evolution: true }, { hasKeyword: 'speedAttacker' }] } }),
  '自分のカードをシールドゾーンに置いた時、相手のクリーチャーを１体選ぶ。次の自分のターンのはじめまで、そのクリーチャーは攻撃もブロックもできない。': on({ when: 'onShieldAdded', who: 'self', effects: [{ type: 'grantKeyword', target: foe(1), keywords: { cannotAttack: true, cannotBlock: true }, untilNextTurn: true }] }),
  'このターン、自分のクリーチャーが相手プレイヤーを攻撃することができない効果はすべて無効になる。': cast({ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { attackPlayersAnyway: true }, appliesTo: { owner: 'self' } } }),
  '相手のターン中に、相手が呪文を唱えた時、相手のマナゾーンからカードを１枚選び、持ち主の墓地に置く。': on({ when: 'onSpellCast', who: 'opponent', duringTurn: 'opponent', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1 }, to: 'graveyard' }] }),
  'バトルゾーンにある自分のクリーチャーの数以下のコストを持つ、相手のクリーチャーを１体破壊する。': enter({ type: 'destroy', target: foe(1, { ...creature, maxCostCount: { who: 'self', zone: 'battle', filter: creature } }) }),
  'このクリーチャーがバトルゾーンに出た時、このターン次に召喚する自分のビートジョッキーのコストを最大３少なくしてもよい。ただし、コストは０以下にならない。': enter({ type: 'nextSummonDiscount', amount: 3, min: 1, filter: { race: 'ビートジョッキー' } }),
  'このクリーチャーは、火のクリーチャーとバトル中、破壊されない。': { keywords: { battleImmuneVs: { civilization: 'fire' } } },
  '相手のコスト４以下のクリーチャーが、手札以外のどこからでもバトルゾーンに出た時、自分の山札の上から１枚目を裏向きのまま、新しいシールドとしてシールドゾーンに置いてもよい。': on({ when: 'onOtherSummon', who: 'opponent', filter: { ...creature, maxCost: 4 }, condition: { type: 'entry', notFrom: ['hand'] }, optional: true, effects: [{ type: 'deckTopTo', count: 1, to: 'shield' }] }),
  '自分の手札に加える、「ブロッカー」を持つ光または水のシールドカードすべてに、「S・トリガー」を与える。': statics({ type: 'shieldTriggerGrant', filter: { civilizations: ['light', 'water'], hasKeyword: 'blocker' } }),
  '自分の光のクリーチャーの召喚コストを１、火のクリーチャーの召喚コストを１少なくしてもよい。ただし、コストは０以下にならない。': statics(...(['light', 'fire'] as const).map((civilization): StaticAbility => ({ type: 'costMod', amount: -1, minCost: 1, appliesTo: { owner: 'self', filter: { ...creature, civilization } } }))),
};
