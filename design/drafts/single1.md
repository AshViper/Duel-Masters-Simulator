# single1 下書き

LINES は officialPatterns の LINES へ、SENTENCES は SENTENCES へ貼る。追加 import: `CIVILIZATIONS`（types）。型検査と一覧との正規表現照合は確認済み。エンジンでの動作は未確認。

```ts
// single1
[/^シールドが1つ、自分のシールドゾーンを離れた時、光のコスト4以下のクリーチャーを1体、自分の手札から出してもよい$/,
  () => ({ abilities: [{ when: 'onShieldLeft', who: 'self', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { civilization: 'light', maxCost: 4, cardType: 'creature' } }, to: 'battle' }] }] })],
[/^攻撃中、このクリーチャーは、相手のコスト4以下の呪文によって選ばれない$/,
  () => ({ statics: [{ type: 'grantKeyword', keywords: { untargetableBySpellCost: 4 }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'selfAttacking' } }] })],
[/^自分のクリーチャーを1体マナゾーンに置く。そうしたら、【自分マナゾーン枚数以下】のクリーチャーを1体、自分の手札から出す$/,
  () => SPELL([{ type: 'move', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, to: 'mana' },
    { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { cardType: 'creature', maxCostCount: { who: 'self', zone: 'mana' } } }, to: 'battle' }] }])],
[/^このクリーチャーが攻撃する時、自分が負けるか中止するまで、相手とガチンコ・ジャッジする。その後、こうして自分がガチンコ・ジャッジに勝った回数、このクリーチャーは相手のシールドを1つブレイクする$/,
  () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'gachinkoRepeat', per: 'break' }] }] })],
[/^このクリーチャーが出た時、各プレイヤーは自身の山札の上から2枚を、それぞれのマナゾーンにタップして置く$/,
  () => ({ abilities: [{ when: 'onSummon', effects: (['self', 'opponent'] as const).map((who): EffectDef => ({ type: 'deckTopTo', count: 2, to: 'mana', who, tapped: true })) }] })],
[/^このクリーチャーが出た時、好きな数のアウトレイジと無色呪文を自分の墓地から手札に戻す$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 99, upTo: true, filter: { anyOf: [{ race: 'アウトレイジ', cardType: 'creature' }, { civilization: 'zero', cardType: 'spell' }] } }, to: 'hand' }] }] })],
[/^自分の山札の上から4枚を見る。その中からコスト8以下のドラグナーを1体出してもよい。残りを好きな順番で山札の下に置く。こうしてドラグナーを出したら、相手のクリーチャーを1体選んでもよい。その2体をバトルさせる$/,
  () => SPELL([{ type: 'lookAtTop', count: 4, pickCount: 1, pickFilter: { maxCost: 8, race: 'ドラグナー', cardType: 'creature' }, pickTo: 'battle', restTo: 'deckBottom' },
    { type: 'ifChosen', then: [{ type: 'fight', fighter: 'chosen', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } }] }])],
[/^自分の山札を見る。その中から呪文を1枚、相手に見せてもよい。その後、自分の山札をシャッフルし、その呪文を山札の上に置く$/,
  () => SPELL([{ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { cardType: 'spell' }, pickTo: 'deckTop', restTo: 'shuffle' }])],
[/^水のコスト7以下のサイキック・クリーチャーを1体、または、コストの合計が5以下になるように好きな数のサイキック・クリーチャーを選び、自分の超次元ゾーンから出す$/,
  () => {
    const out = (label: string, t: Partial<TargetSpec>) => ({ label, effects: [{ type: 'move' as const, target: { owner: 'self' as const, zone: 'hyperspatial' as const, count: 1, ...t }, to: 'battle' as const }] });
    return SPELL([{ type: 'chooseOne', options: [
      out('水のコスト7以下を1体', { filter: { civilization: 'water', maxCost: 7, typeLabelIncludes: 'サイキック' } }),
      out('コストの合計が5以下', { count: 99, upTo: true, maxTotalCost: 5, filter: { typeLabelIncludes: 'サイキック' } })] }]);
  }],
[/^自分のターン中、このタマシードは破壊以外の方法で離れない$/,
  () => ({ statics: [{ type: 'grantKeyword', keywords: { cannotLeaveExceptDestroy: true }, appliesTo: { owner: 'self', onlySelf: true }, duringTurn: 'self' }] })],
[/^各ターンの終わりに、自分がそのターン中、コスト5以上の呪文またはタマシードを使っていたら、このクリーチャーを手札から出してもよい$/,
  () => ({ handTriggers: [{ when: 'anyTurnEnd', condition: { type: 'turnTally', what: 'played', who: 'self', min: 1, filter: { minCost: 5, anyOf: [{ cardType: 'spell' }, { cardType: 'tamaseed' }] } } }] })],
[/^自分のクリーチャーが攻撃する時、自分の山札の上から1枚目を表向きにする。それが攻撃しているクリーチャーと同じコストの、クリーチャーまたはタマシードなら出す。そうでなければ、手札に加える$/,
  () => ({ abilities: [{ when: 'onOtherAttack', who: 'self', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickFilter: { costOfAttacker: true, anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] }, pickTo: 'battle', restTo: 'hand' }] }] })],
[/^(このクリーチャーが出た時、相手の、コスト3以下のクリーチャー1体またはタマシードを1枚、持ち主の手札に戻す)。その後、自分のタマシードがあれば、カードを1枚引いてもよい$/,
  (m) => {
    const bounce = officialSentence(m[1].replace('このクリーチャーが出た時、', ''));
    return bounce && { abilities: [{ when: 'onSummon', effects: [...bounce, { type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true, filter: { cardType: 'tamaseed' } }, op: '>=', right: 1 }, then: [{ type: 'optional', effects: [{ type: 'draw', count: 1 }] }] }] }] };
  }],
[/^相手のクリーチャーが、出たターンに攻撃する時、その攻撃の後、そのクリーチャーを破壊する$/,
  () => ({ abilities: [{ when: 'onOtherAttack', who: 'opponent', filter: { enteredThisTurn: true }, effects: [{ type: 'afterAttack', effects: [{ type: 'destroy', target: EVENT }] }] }] })],
[/^各ターン、自分のクリーチャーがはじめて攻撃する時、そのクリーチャーよりコストが小さいクリーチャー1体またはタマシードを1枚、自分の墓地から出してもよい$/,
  () => ({ abilities: [{ when: 'onOtherAttack', who: 'self', condition: { type: 'firstAttackThisTurn' }, effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { ltAttackerCost: true, anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } }, to: 'battle' }] }] })],
[/^侵略ZERO:相手のターンの終わりに、そのターン相手がコストを支払わずにクリーチャーを出していたら、このクリーチャーを自分の手札から出してもよい$/,
  () => ({ handTriggers: [{ when: 'opponentTurnEnd', invasionZero: true, condition: { type: 'enteredFreeThisTurn', who: 'opponent' } }] })],
[/^自分がコスト4以下の、クリーチャーまたはタマシードを使う時、コストのかわりに\[([a-z]+)(\d+)\]を支払ってもよい$/,
  (m) => ({ statics: [{ type: 'grantAltPlay', filter: { maxCost: 4, anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] }, alt: { name: 'コストのかわりに支払う', ...parseMark(m[1], m[2]) } }] })],
[/^シビルカウント5:自分の自然のクリーチャーまたは自然のタマシードが合計5つ以上あれば、自分のマナゾーンにあるカードのマナの数字を2にする$/,
  () => ({ statics: [{ type: 'manaNumber', amount: 2, condition: { type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true, filter: { civilization: 'nature', anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } }, op: '>=', right: 5 } }] })],
[/^このクリーチャーが出た時、自分のクリーチャーを1体選び、残りを手札に戻す。その後、相手は自身のクリーチャーを1体選び、残りを手札に戻す$/,
  () => ({ abilities: [{ when: 'onSummon', effects: (['self', 'opponent'] as const).map((owner): EffectDef => ({ type: 'move', target: { owner, zone: 'battle', count: 'all', keep: 1, ...(owner === 'opponent' ? { chooser: 'owner' as const } : {}), filter: { cardType: 'creature' } }, to: 'hand' })) }] })],
[/^相手のターン中、相手のクリーチャーまたはタマシードがコストを支払わずに出た時、このタマシードを破壊してもよい。そうしたら、カードを1枚引き、火のコスト5以下のクリーチャーを1体、自分の手札から出してもよい$/,
  () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', elements: true, filter: { anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] }, condition: { type: 'and', conditions: [{ type: 'opponentTurn' }, { type: 'subjectEnteredFree' }] },
    effects: [{ type: 'optional', effects: [{ type: 'selfAction', action: 'destroy' }, { type: 'draw', count: 1 }, { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { civilization: 'fire', maxCost: 5, cardType: 'creature' } }, to: 'battle' }] }] }] })],
[/^相手のクリーチャーが出たターンに攻撃する時、相手はそのクリーチャーを自身のマナゾーンに置く$/,
  () => ({ abilities: [{ when: 'onOtherAttack', who: 'opponent', filter: { enteredThisTurn: true }, effects: [{ type: 'move', target: EVENT, to: 'mana' }] }] })],
[/^相手のクリーチャーが召喚以外の方法で持ち主の手札から出た時、そのクリーチャーのコスト以下の、光のクリーチャー1体または光のタマシードを1枚、自分の手札から出してもよい$/,
  () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', byEffect: true, condition: { type: 'entry', from: ['hand'] }, effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { civilization: 'light', subjectRel: { stat: 'cost', cmp: 'le' }, anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } }, to: 'battle' }] }] })],
[/^自分のタマシードまたは呪文を使った時、次の自分のターンのはじめまで、このクリーチャーは選ばれない$/,
  () => ({ abilities: [{ when: 'onPlay', who: 'self', filter: { anyOf: [{ cardType: 'tamaseed' }, { cardType: 'spell' }] }, effects: [{ type: 'grantKeyword', target: 'self', untilNextTurn: true, keywords: { untargetable: true } }] }] })],
[/^このクリーチャーが出た時、相手はバトルゾーンにある自身のカードを1枚選ぶ。その後、自分は相手の残りのカードの中から1枚選んで破壊する$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, allCards: true, chooser: 'owner' } }, { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, allCards: true, exceptChosen: true } }] }] })],
[/^自分のクリーチャーはすべて、種族にジョーカーズを追加する$/,
  () => ({ statics: CIVILIZATIONS.map((civilization) => ({ type: 'addRace' as const, civilization, race: 'ジョーカーズ' })) })],
[/^自分のシールドを1つ選ぶ。次の自分のターンのはじめまで、そのシールドのカードすべてに「S・トリガー」を与える$/,
  () => SPELL([{ type: 'choose', target: { owner: 'self', zone: 'shield', count: 1 } }, { type: 'turnStatic', untilNextTurn: true, static: { type: 'shieldTriggerGrant', filter: {}, allSides: true, chosenOnly: true } }])],
[/^このクリーチャーがバトルゾーンに出た時、自分の手札を1枚、表向きまたは裏向きにして、新しいシールドとしてシールドゾーンに置いてもよい。そうしたら、自分のシールドを1つ選び、手札に加える。ただし、その「S・トリガー」は使えない$/,
  () => {
    const put = (faceUp: boolean): EffectDef[] => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true }, to: 'shield', faceUp }, { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'hand' }] }];
    return { abilities: [{ when: 'onSummon', effects: [{ type: 'chooseOne', options: [{ label: '表向きで置く', effects: put(true) }, { label: '裏向きで置く', effects: put(false) }] }] }] };
  }],
[/^自分のターンのはじめに、この呪文が表向きで自分のシールドゾーンにあれば、コストを支払ったものとして唱える$/,
  () => ({ handTriggers: [{ when: 'ownTurnStart', zones: ['shield'], condition: { type: 'compare', left: { who: 'self', zone: 'shield', filter: { faceUp: true } }, op: '>=', right: 1 }, effects: [{ type: 'playFree', target: { owner: 'self', zone: 'shield', count: 1, filter: { selfOnly: true, faceUp: true } }, as: 'spell' }], cutIn: '' }] })],
[/^このクリーチャーがバトルゾーンに出た時または攻撃する時、自分の山札をシャッフルし、上から5枚を表向きにする。その中からコストの合計が10以下になるように呪文を3枚まで選んで墓地に置き、残りを好きな順序で山札の下に置く。その後、選んだ呪文をコストを支払わずに墓地から唱える$/,
  () => {
    const effects: EffectDef[] = [{ type: 'shuffleDeck' }, { type: 'lookAtTop', count: 5, pickCount: 3, pickMaxTotalCost: 10, pickFilter: { cardType: 'spell' }, pickTo: 'graveyard', restTo: 'deckBottom' },
      { type: 'playFree', target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'chosen' }, as: 'spell' }];
    return { abilities: [{ when: 'onSummon', effects }, { when: 'onAttack', effects }] };
  }],
[/^このクリーチャーがバトルゾーンに出た時または攻撃する時、相手のクリーチャーを1体選ぶ。相手はそのクリーチャーを、自身の山札の上または下のどちらかを選んで置く$/,
  () => {
    const effects: EffectDef[] = [{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }, { type: 'ownerTopOrBottom' }];
    return { abilities: [{ when: 'onSummon', effects }, { when: 'onAttack', effects }] };
  }],
[/^自分のクリーチャーすべての、バトル中のパワーを\+2000する$/,
  () => ({ statics: [{ type: 'powerMod', amount: 2000, battleOnly: true, appliesTo: { owner: 'self', filter: { cardType: 'creature' } } }] })],
[/^水または火のクリーチャーを召喚によって自分の手札からバトルゾーンに出した時、自分の手札を1枚捨て、その後、カードを1枚引く$/,
  () => {
    const civs: CardFilter = { civilizations: ['water', 'fire'], cardType: 'creature' };
    const effects: EffectDef[] = [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }, { type: 'draw', count: 1 }];
    return { abilities: [
      { when: 'onSummon', condition: { type: 'and', conditions: [{ type: 'entry', self: true, summoned: true, from: ['hand'] }, { type: 'selfMatches', filter: civs }] }, effects },
      { when: 'onOtherSummon', who: 'self', filter: civs, condition: { type: 'entry', summoned: true, from: ['hand'] }, effects }] };
  }],
[/^このクリーチャーがバトルゾーンに出た時、自分の山札の上から3枚を見る。その後、それらを好きな順序で戻す$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 3, pickCount: 3, mustPick: true, ordered: true, pickTo: 'deckTop', restTo: 'top' }] }] })],
[/^自分のターンの終わりに、このクリーチャーがバトルゾーンにあれば、名前に《(.+?)》とあるクリーチャーをすべて、自分の墓地からバトルゾーンに出す$/,
  (m) => ({ abilities: [{ when: 'onTurnEnd', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', filter: { nameIncludes: m[1], cardType: 'creature' } }, to: 'battle' }] }] })],
[/^このクリーチャーの攻撃中、自分の手札の枚数以下のコストを持つクリーチャーを、相手はバトルゾーンに出せない$/,
  () => ({ statics: [{ type: 'cannotEnter', who: 'opponent', filter: { cardType: 'creature', maxCostCount: { who: 'self', zone: 'hand' } }, condition: { type: 'selfAttacking' } }] })],
[/^自分のクリーチャーが攻撃できない効果をすべて無視する$/,
  () => ({ statics: [{ type: 'ignoreAttackLocks', appliesTo: { owner: 'self' } }] })],
[/^クリーチャーが攻撃する時、自分のマナゾーンに闇のカードと火のカードがそれぞれ1枚以上あれば、このクリーチャーを自分の手札から相手に見せ、山札の下に置いてもよい。そうしたら、相手のパワー3000以下のクリーチャーを1体破壊する$/,
  () => ({ handTriggers: [{ when: 'anyAttack', condition: { type: 'and', conditions: [count('self', 'mana', 1, { civilization: 'darkness' }), count('self', 'mana', 1, { civilization: 'fire' })] },
    effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { selfOnly: true } }, to: 'deckBottom' }, { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { maxPower: 3000, cardType: 'creature' } } }] }] })],
[/^このクリーチャーが攻撃する時、自分の手札の枚数以下のコストを持つ相手のクリーチャーを1体破壊する$/,
  () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', maxCostCount: { who: 'self', zone: 'hand' } } } }] }] })],
[/^アバレチェーン:自分のクリーチャーが攻撃する時、それがこのターン最初の攻撃なら、このターン、そのクリーチャーはそれよりパワーが小さいクリーチャーにブロックされない$/,
  () => {
    const rest = { condition: { type: 'firstAttackThisTurn' } as Condition };
    const grant = (target: TargetSpec | 'self'): EffectDef[] => [{ type: 'grantKeyword', target, keywords: { unblockableBySmaller: true } }];
    return { abilities: [{ when: 'onAttack', ...rest, effects: grant('self') }, { when: 'onOtherAttack', who: 'self', ...rest, effects: grant(EVENT) }] };
  }],
[/^このクリーチャーが出た時、クリーチャーを1体選び、このターン、そのパワーは\+2000され、相手プレイヤーを攻撃できない$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'choose', target: { owner: 'any', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
    { type: 'powerMod', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' }, amount: 2000 },
    { type: 'grantKeyword', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { cannotAttackPlayers: true } }] }] })],
[/^このクリーチャーが出た時、自分の山札の上から4枚を表向きにする。その中から、このクリーチャーから進化できるコスト6以下のクリーチャーを1体、このクリーチャーの上に置いてもよい。残りを好きな順序で山札の下に置く$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 4, pickCount: 1, pickFilter: { evolvesOntoSource: true, maxCost: 6, cardType: 'creature' }, pickTo: 'none', restTo: 'deckBottom' },
    { type: 'move', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen', anyZone: true }, to: 'battle', ontoSource: true }] }] })],
[/^このクリーチャーが破壊された時、自分の山札の上からカードを2枚表向きにする。そのうちの1枚をマナゾーンに置く。もう1枚がクリーチャーなら手札に加え、それ以外なら墓地に置く$/,
  () => ({ abilities: [{ when: 'onDestroyed', effects: [{ type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'mana', more: [{ pickCount: 1, pickFilter: { cardType: 'creature' }, pickTo: 'hand', mustPick: true }], restTo: 'graveyard' }] }] })],
[/^シンカパワー:このクリーチャーが進化する時、次の自分のターンのはじめまで、相手のクリーチャーが攻撃する時、可能ならこのクリーチャーを攻撃する$/,
  () => ({ abilities: [{ when: 'onEvolved', effects: [{ type: 'grantKeyword', target: 'self', untilNextTurn: true, keywords: { attackLure: true } }] }] })],
[/^このクリーチャーが攻撃する時、相手のクリーチャーをコストの合計が自分の手札の枚数以下になるよう2体まで選び、破壊する$/,
  () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 2, upTo: true, maxTotalCostCount: { who: 'self', zone: 'hand' }, filter: { cardType: 'creature' } } }] }] })],
[/^このクリーチャーは、出たターン、離れない$/,
  () => ({ statics: [{ type: 'grantKeyword', keywords: { cannotLeave: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'selfEnteredThisTurn' } }] })],
[/^このクリーチャーが出た時、プレイヤーを1人選んでもよい。そのプレイヤーは自身の墓地のカードをすべて山札に加えてシャッフルする$/,
  () => ({ abilities: [{ when: 'onSummon', optional: true, effects: [{ type: 'graveyardToDeck', who: 'choose' }] }] })],
[/^次の自分のターンのはじめまで、相手はパワー5000以下のクリーチャーで攻撃できない$/,
  () => SPELL([{ type: 'turnStatic', untilNextTurn: true, static: { type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'opponent', filter: { maxPower: 5000, cardType: 'creature' } } } }])],
[/^このクリーチャーから進化できるコスト(\d+)以下のクリーチャーを1体、自分の手札からこの上に置いてもよい$/,
  (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { evolvesOntoSource: true, maxCost: n(m[1]), cardType: 'creature' } }, to: 'battle', ontoSource: true }] }] })],
```

```ts
// single1
[/^クリーチャーを1体、自分のマナゾーンから、自分の進化クリーチャーの下に置いてもよい$/,
  () => [{ type: 'optional', effects: [{ type: 'tuckUnder', from: 'mana', host: 'evolution' }] }]],
[/^【自分マナゾーン枚数以下】の、クリーチャー1体またはタマシードを1枚、自分のマナゾーンから出してもよい$/,
  () => [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: { maxCostCount: { who: 'self', zone: 'mana' }, anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } }, to: 'battle' }]],
[/^自分のターン中にこの呪文を唱えたなら、このターン、自分は呪文を唱えられない$/,
  () => [{ type: 'conditional', condition: { type: 'not', condition: { type: 'opponentTurn' } }, then: [{ type: 'turnStatic', static: { type: 'cannotCast', who: 'self' } }] }]],
[/^自分のクリーチャーを1体選(?:ぶ。このターン、そのクリーチャーのパワーを|び、このターン、そのパワーを)\+6000し、「パワード・ブレイカー」を与える$/,
  () => [{ type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
    { type: 'powerMod', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, amount: 6000 },
    { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { poweredBreaker: true } }]],
[/^自分のクリーチャーを1体選ぶ。このターン、そのクリーチャーがバトルに勝った時、アンタップする$/,
  () => [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, keywords: { untapOnBattleWin: true } }]],
[/^このようにして見せたカードが光または闇のカードなら、クリーチャーを1体選び、持ち主の手札に戻してもよい$/,
  () => [{ type: 'conditional', condition: { type: 'chosenMatches', filter: { civilizations: ['light', 'darkness'] } }, then: [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } }, to: 'hand' }] }]],
[/^自分の手札を1枚、表向きにし、新しいシールドとしてシールドゾーンに置く$/,
  () => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'shield', faceUp: true }]],
[/^そのカードとコストが同じ相手のクリーチャーをすべて破壊する$/,
  () => [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature', costInChosen: true } } }]],
[/^クリーチャー以外のエレメントを1つ選び、持ち主の墓地に置く$/,
  () => [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 1, element: true, filter: { not: { cardType: 'creature' } } }, to: 'graveyard' }]],
[/^自分の手札が(\d+)枚以下なら、攻撃を中止する$/,
  (m) => [{ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'hand' }, op: '<=', right: Number(m[1]) }, then: [{ type: 'cancelAttack' }] }]],
[/^このターン、自分のクリーチャー1体はブロックされない$/,
  () => [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, keywords: { unblockable: true } }]],
[/^このターン、自分のクリーチャー1体のパワーを2倍にし、「パワード・ブレイカー」を与える$/,
  () => [{ type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
    { type: 'powerMod', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, amount: 0, double: true },
    { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { poweredBreaker: true } }]],
```

## (B) 小さなエンジン追加で直せるもの

- 「真上の能力を無視する」（鬼タイム 2枚）: 同じカードの直前の能力を条件で無効にする印（パーサー側で該当能力に `not(条件)` を付けるだけでも可）。
- 「このクリーチャーを、コストを3少なく…追加で3少なく召喚してもよい」（我我我ガイアール・ブランド 2枚）: AltPlay に条件付き追加軽減と、攻撃強制＋攻撃後破壊。
- 「[OL]能力を使った時、それがこのターン中3回目なら」（水の魔術師マジックス 2枚）: 名前ごとの使用回数の条件。
- 「自身のターンのはじめに…クリーチャーを1体／2体までしかアンタップできない」（2枚）: `manaUntapLimit` のクリーチャー版 `creatureUntapLimit`。
- そのターンの終わりに戻す（マキシマム・ザ・マックス）・「このターン…攻撃の後破壊」（クリスド）: 直前の「召喚してもよい」が `lastChosen` を残すことの確認と、`move.grant` に攻撃後破壊。
- 「ブレイカー能力を無視する」（終わりポンの助）: `ignoreBreakers` に両者指定。
- 「相手の呪文によって、自分のアビスは離れない」: `cannotLeaveByOpponent` に呪文限定。
- 「カードが自分のシールドゾーンから墓地に置かれた時」: `onShieldLeft` に `movedTo`。
