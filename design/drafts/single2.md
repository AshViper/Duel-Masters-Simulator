# single2 下書き（手動が1文だけ残るカード）

LINES 用（1つ目）と SENTENCES 用（2つ目）。officialPatterns.ts の各配列の先頭側に貼る。型の追加は不要。

```ts
// single2
// 正義全帝
[/^このクリーチャーを表向きでシールドゾーンに置いた時、カードを(\d+)枚引いてもよい$/,
  (m) => ({ abilities: [{ when: 'onSelfMoved', movedTo: 'shield', faceUp: true, optional: true, effects: [{ type: 'draw', count: n(m[1]) }] }] })],
// ボルベルグ・龍覇・ドラゴン
[/^このクリーチャーが出た時、名前が異なるクロスギアを好きな数、自分の手札または超次元ゾーンから出してもよい$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', extraZones: ['hyperspatial'], count: 99, upTo: true, filter: { typeLabelIncludes: 'クロスギア', distinctNames: true } }, to: 'battle' }] }] })],
// キキの海幻
[/^各プレイヤーのターンのはじめに、そのプレイヤーはカードを1枚引いてもよい$/,
  () => ({ abilities: [
    { when: 'onTurnStart', who: 'self', optional: true, effects: [{ type: 'draw', count: 1 }] },
    { when: 'onTurnStart', who: 'opponent', effects: [{ type: 'opponentMay', effects: [{ type: 'draw', count: 1 }] }] }] })],
// 漂流大陸の復活
[/^各プレイヤーは、「ウェーブストライカー」を持つクリーチャー、サバイバー、ダイナモをすべて、自身の墓地から出す$/,
  () => SPELL([{ type: 'move', target: { owner: 'any', zone: 'graveyard', count: 'all', filter: { anyOf: [{ hasKeyword: 'waveStriker' }, { race: 'サバイバー' }, { hasKeyword: 'dynamo' }] } }, to: 'battle' }])],
// キング・シビレアシダケ
[/^自分の山札を見る。その中から好きな枚数を選び、相手に見せてから手札に加えてもよい。その後、山札をシャッフルする$/,
  () => SPELL([{ type: 'lookAtTop', count: 99, countOf: { who: 'self', zone: 'deck' }, pickCount: 99, pickTo: 'hand', restTo: 'shuffle' }])],
// 魔導器プロテクト・魔導の剣聖
[/^自分の他のクリーチャーが出た時、このクリーチャーを《[^《》]+》側に裏返し、そのクリーチャーにクロスしてもよい$/,
  () => ({ abilities: [{ when: 'onOtherSummon', who: 'self', optional: true, effects: [{ type: 'flipSelf', to: 'back' }, { type: 'crossToEvent', target: EVENT }] }] })],
// オンセン・ガロウズ（自分自身が召喚で出た時も対象）
[/^自分のターン中、自分の水または火の、進化ではないクリーチャーが召喚によって出た時、そのクリーチャーを表向きにして山札の上に置いてもよい。そうしたら、そのクリーチャーを山札の上から出す$/,
  () => {
    const effects: EffectDef[] = [{ type: 'move', target: EVENT, to: 'deckTop' }, { type: 'revealTopCard', ifCreature: 'battle', mustPlay: true }];
    return { abilities: [
      { when: 'onOtherSummon', who: 'self', duringTurn: 'self', optional: true, filter: { civilizations: ['water', 'fire'], nonEvolution: true, cardType: 'creature' }, condition: { type: 'entry', summoned: true }, effects },
      { when: 'onSummon', duringTurn: 'self', optional: true, condition: { type: 'and', conditions: [{ type: 'entry', self: true, summoned: true }, { type: 'selfMatches', filter: { civilizations: ['water', 'fire'], nonEvolution: true } }] }, effects: [{ type: 'selfAction', action: 'deckTop' }, effects[1]] }] };
  }],
// デカベッタ
[/^シビルカウント(\d+):自分の水のクリーチャーまたは水のタマシードが合計\d+つ以上あれば、このクリーチャーのパワーは\+(\d+)され、「W・ブレイカー」を得、相手に選ばれない$/,
  (m) => {
    const condition = count('self', 'battle', n(m[1]), { civilization: 'water', anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'tamaseed' }] });
    (condition as { left: Quantity }).left.withPermanents = true;
    return statics(
      { type: 'powerMod', amount: n(m[2]), appliesTo: { owner: 'self', onlySelf: true }, condition },
      { type: 'grantKeyword', keywords: { breaker: 2, untargetable: true }, appliesTo: { owner: 'self', onlySelf: true }, condition });
  }],
// リャンジャオ
[/^このクリーチャーが出た時、相手のクリーチャーをコストの合計が(\d+)以下になるように好きな数選び、持ち主のマナゾーンに置く\.?$/,
  (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 99, upTo: true, maxTotalCost: n(m[1]), filter: { cardType: 'creature' } }, to: 'mana' }] }] })],
// 強振の超人
[/^自分のターン中に一度、クリーチャーを1体、自分のマナゾーンから召喚してもよい$/,
  () => statics({ type: 'summonFromZone', zone: 'mana', oncePerTurn: true, duringTurn: 'self' })],
// フリズン
[/^相手のクリーチャー1体またはタマシードを1枚選ぶ。相手はそれを山札の上または下に置く$/,
  () => SPELL([{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, filter: { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'tamaseed' }] } } }, { type: 'ownerTopOrBottom' }])],
// レコード・エレキギター
[/^自分の呪文または他のタマシードを使った時、(カードを1枚引いてもよい。そうしたら、.+)$/,
  (m) => {
    const rest = body(m[1]);
    return rest && { abilities: [{ when: 'onPlay', who: 'self', filter: { anyOf: [{ cardType: 'spell' }, { cardType: 'tamaseed', excludeSelf: true }] }, ...rest }] };
  }],
// 闇々人形アイビー
[/^このクリーチャーが破壊される時、墓地に置くかわりに、カードを(\d+)枚、自分の墓地から好きな順序で山札の下に置いてもよい$/,
  (m) => ({ replacements: [{ event: 'destroyed', subject: 'self', instead: 'payCards', pay: { from: 'graveyard', count: n(m[1]), to: 'deckBottom' }, optional: true }] })],
// マッテ・ルピア
[/^相手の多色クリーチャーが出た時、このクリーチャーとバトルさせてもよい$/,
  () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', filter: { multicolor: true }, optional: true, effects: [{ type: 'fight', target: { ...EVENT, owner: 'opponent' } }] }] })],
// アル・ハコブ
[/^このクリーチャーが出た時、自分の、アンタップしている光のクリーチャー1体またはアンタップしている光のタマシードを1枚、タップしてもよい。そうしたら、カードを1枚引く$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [
    { type: 'tap', target: { owner: 'self', zone: 'battle', count: 1, upTo: true, element: true, filter: { civilization: 'light', untapped: true, anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'tamaseed' }] } } },
    { type: 'ifChosen', then: [{ type: 'draw', count: 1 }] }] }] })],
// ひみつのフィナーレ！
[/^相手は、自身の山札の上から1枚目を墓地に置く。そのカードがクリーチャーなら、相手のクリーチャーを1体破壊する。呪文なら、自分がコストを支払わずに唱えてから持ち主の墓地に置いてもよい。クリーチャーでも呪文でもない場合、クリーチャーを1体、自分の墓地から出してもよい$/,
  () => SPELL([
    { type: 'deckTopTo', count: 1, to: 'graveyard', who: 'opponent' },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }] } },
      then: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }],
      else: [{ type: 'conditional', condition: { type: 'chosenMatches', filter: { cardType: 'spell' } },
        then: [{ type: 'optional', effects: [{ type: 'playFree', as: 'spell', target: { owner: 'opponent', zone: 'graveyard', count: 'all', ref: 'chosen', anyZone: true } }] }],
        else: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { cardType: 'creature' } }, to: 'battle' }] }] }])],
// グレンモルト「王」
[/^同じ名前のウエポンを2枚以上、このクリーチャーに装備することはできない$/,
  () => statics({ type: 'grantKeyword', keywords: { noSameNameWeapon: true }, appliesTo: { owner: 'self', onlySelf: true } })],
// 回板の化身
[/^このクリーチャーが攻撃する時、自分の他のクリーチャーを1体選び、このターン、そのパワーを\+(\d+)し、「マッハファイター」と「パワード・ブレイカー」を与える$/,
  (m) => {
    const it: TargetSpec = { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' };
    return { abilities: [{ when: 'onAttack', effects: [
      { type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature', excludeSelf: true } } },
      { type: 'powerMod', target: it, amount: n(m[1]) },
      { type: 'grantKeyword', target: it, keywords: { machFighter: true, poweredBreaker: true } }] }] };
  }],
// 神の裏技ゴッド・ウォール
[/^自分のクリーチャーを1体選ぶ。それがゴッドなら、次の自分のターンのはじめまで離れない。ゴッドでなければ、次の自分のターンのはじめまで破壊されない$/,
  () => {
    const it: TargetSpec = { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' };
    return SPELL([
      { type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
      { type: 'conditional', condition: { type: 'chosenMatches', filter: { race: 'ゴッド' } },
        then: [{ type: 'grantKeyword', target: it, untilNextTurn: true, keywords: { cannotLeave: true } }],
        else: [{ type: 'grantKeyword', target: it, untilNextTurn: true, keywords: { indestructible: true } }] }]);
  }],
// コバヤシ・ジアマリン
[/^自分のタマシードを使った時または呪文を唱えた時、このクリーチャーを手札に戻してもよい$/,
  () => ({ abilities: [{ when: 'onPlay', who: 'self', filter: { anyOf: [{ cardType: 'spell' }, { cardType: 'tamaseed' }] }, optional: true, effects: [{ type: 'selfAction', action: 'hand' }] }] })],
// 迅雷の鬼 ライジン天
[/^鬼タイム[:：]相手がクリーチャーを選ぶ時、自分と相手のシールドの数が合計(\d+)つ以下なら、相手のかわりに自分が選ぶ$/,
  (m) => statics({ type: 'chooseForOpponent', condition: { type: 'compare', left: { who: 'any', zone: 'shield' }, op: '<=', right: n(m[1]) } })],
// 闇の破王 デス・キング
[/^自分のターンのはじめに、このクリーチャーが自分の墓地にあり、自分のマナゾーンに光のカードと闇のカードがそれぞれ1枚以上あれば、自分のクリーチャーを1体破壊してもよい。そうしたら、このクリーチャーをバトルゾーンに出し、自分のシールドを1つ墓地に置く$/,
  () => ({ abilities: [{ when: 'onTurnStart', fromGrave: true, condition: { type: 'and', conditions: [count('self', 'mana', 1, { civilization: 'light' }), count('self', 'mana', 1, { civilization: 'darkness' })] }, effects: [
    { type: 'destroy', target: { owner: 'self', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } },
    { type: 'ifChosen', then: [
      { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } }, to: 'battle' },
      { type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'graveyard' }] }] }] })],
// 那由多 アストロ宙ノ
[/^このクリーチャーがバトルゾーンに出た時、(?:バトルゾーンにある)?自分のタップしているクリーチャー1体につき、カードを1枚引く。その後、こうして引いたカード1枚につき、自分の手札を1枚捨てる$/,
  () => {
    const per: Quantity = { who: 'self', zone: 'battle', filter: { cardType: 'creature', tapped: true } };
    return { abilities: [{ when: 'onSummon', effects: [
      { type: 'repeat', per, unit: 1, effects: [{ type: 'draw', count: 1 }] },
      { type: 'repeat', per, unit: 1, effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }] }] }] };
  }],
// 定めの月を待つセイジャ
[/^このクリーチャーはタップしてバトルゾーンに置かれ、自分のターンのはじめにアンタップしない$/,
  () => statics({ type: 'grantKeyword', keywords: { entersTapped: true, noUntap: true }, appliesTo: { owner: 'self', onlySelf: true } })],
// U・S・A・CAPTEEEN
[/^このターン中に自分の他のクリーチャーが攻撃していなければ、このクリーチャーは攻撃できない$/,
  () => statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: not({ type: 'turnTally', what: 'attacks', who: 'self', min: 1 }) })],
// 驚愕の鉄人
[/^このクリーチャーが表向きで自分のシールドゾーンに置かれた時、自分の山札の上から4枚を表向きにする。その中から光のカードと水のカードを1枚ずつ選び、手札に加える。残りを好きな順序で山札の一番下に置く$/,
  () => ({ abilities: [{ when: 'onSelfMoved', movedTo: 'shield', faceUp: true, effects: [{ type: 'lookAtTop', count: 4, pickCount: 1, pickFilter: { civilization: 'light' }, pickTo: 'hand', mustPick: true, more: [{ pickCount: 1, pickFilter: { civilization: 'water' }, pickTo: 'hand', mustPick: true }], restTo: 'deckBottom' }] }] })],
// 月極の番兵
[/^このクリーチャーが表向きで自分のシールドゾーンに置かれた時、自分の他のシールドを1つ見る。そのシールドカードをすべて表向きにしてもよい$/,
  () => ({ abilities: [{ when: 'onSelfMoved', movedTo: 'shield', faceUp: true, effects: [
    { type: 'choose', reveal: true, target: { owner: 'self', zone: 'shield', count: 1, filter: { excludeSelf: true } } },
    { type: 'optional', effects: [{ type: 'flipShieldFace', target: { owner: 'self', zone: 'shield', count: 'all', ref: 'chosen', filter: { faceDown: true } } }] }] }] })],
// U・S・A・VEGAS
[/^自分のクリーチャーがバトルゾーンに出た時、自分の山札の上から1枚目を見る。そのカードを山札の一番下に置いてもよい$/,
  () => {
    const effects: EffectDef[] = [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'deckBottom', restTo: 'top' }];
    return { abilities: [{ when: 'onSummon', effects }, { when: 'onOtherSummon', who: 'self', effects }] };
  }],
// 血誓怪人ザミザニン（バトルに勝っても破壊される。負け・引き分けは元々破壊）
[/^このクリーチャーがバトルする時、バトルの後、破壊する$/,
  () => statics({ type: 'grantKeyword', keywords: { suicideOnWin: true }, appliesTo: { owner: 'self', onlySelf: true } })],
// 仮面のマジン・クロスノーム
[/^相手のカードの効果によって、このクリーチャーが攻撃できない時、その効果を無視する$/,
  () => statics({ type: 'ignoreAttackLocks', appliesTo: { owner: 'self', onlySelf: true } })],
// トラノルデ1Q
[/^このクリーチャーは、これよりパワーが小さいクリーチャーにブロックされない$/,
  () => statics({ type: 'grantKeyword', keywords: { unblockableBySmaller: true }, appliesTo: { owner: 'self', onlySelf: true } })],
// 飛べない翼、それは堕ちたケモノ
[/^このクリーチャーが攻撃する時、自分のシールドを1つ見る。そのシールドカードを好きな順序で山札の一番下に置いてもよい。そうしたら、自分の山札の上から1枚目を裏向きのまま、新しいシールドとしてシールドゾーンに置く$/,
  () => ({ abilities: [{ when: 'onAttack', effects: [
    { type: 'choose', reveal: true, target: { owner: 'self', zone: 'shield', count: 1 } },
    { type: 'optional', effects: [
      { type: 'move', target: { owner: 'self', zone: 'shield', count: 'all', ref: 'chosen' }, to: 'deckBottom' },
      { type: 'deckTopTo', count: 1, to: 'shield' }] }] }] })],
// サイノ・ブサイ
[/^各ターン、相手がはじめてクリーチャーで攻撃する時、可能ならクリーチャーを攻撃する$/,
  () => statics({ type: 'firstAttackCreature' })],
// スパダチ モンキッドR
[/^キリフダReVo[:：]このクリーチャーが「キリフダッシュ」能力によってバトルゾーンに出た時、相手のクリーチャーをすべて、持ち主のマナゾーンに置く$/,
  () => ({ abilities: [{ when: 'onSummon', condition: { type: 'selfEnteredByAlt', name: 'キリフダッシュ' }, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature' } }, to: 'mana' }] }] })],
// 暴投の針棺
[/^このクリーチャーがバトルゾーンを離れる時、そのパワーが0より大きければ、離れるかわりにとどまる$/,
  () => ({ replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'stay', condition: { type: 'selfPower', op: '>', value: 0 } }] })],
// Disは対象外。海族 パシフィオ-1
[/^このクリーチャーが出た時、相手のクリーチャーを1体選ぶ。そのクリーチャーは、次の自分のターンのはじめまで攻撃もブロックもできない$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'grantKeyword', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, untilNextTurn: true, keywords: { cannotAttack: true, cannotBlock: true } }] }] })],
// U・S・A・BOX
[/^シンカパワー:このクリーチャーが進化する時、このターン、バトル中、このクリーチャーのパワーを\+(\d+)する$/,
  (m) => ({ abilities: [{ when: 'onEvolved', effects: [{ type: 'turnStatic', static: { type: 'powerMod', amount: n(m[1]), battleOnly: true, appliesTo: { owner: 'self', onlySelf: true } } }] }] })],
// ゴルドーザ
[/^このクリーチャーが攻撃する時、その攻撃の終わりまで、このクリーチャーのパワーを\+(\d+)してもよい。そうしたら、その攻撃の後、このクリーチャーを破壊する$/,
  (m) => ({ abilities: [{ when: 'onAttack', optional: true, effects: [{ type: 'powerMod', target: 'self', amount: n(m[1]) }, { type: 'afterAttack', effects: [{ type: 'selfAction', action: 'destroy' }] }] }] })],
// バルガ・アリタ
[/^このクリーチャーが出た時または攻撃する時、自分の山札の上から1枚目を表向きにする。それがコスト(\d+)以下のクリーチャーかコスト\d+以下の呪文なら、コストを支払わずに使ってもよい。そうしなければ、そのカードを墓地に置く$/,
  (m) => {
    const effects: EffectDef[] = [{ type: 'revealTopUse', count: 1, filter: { maxCost: n(m[1]), anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'spell' }] }, restTo: 'graveyard' }];
    return { abilities: [{ when: 'onSummon', effects }, { when: 'onAttack', effects }] };
  }],
// ディスタス・ゲート
[/^コストの合計が(\d+)以下になるよう、ディスタスを好きな数、自分の墓地、手札、またはマナゾーンから選び、出す$/,
  (m) => SPELL([{ type: 'move', target: { owner: 'self', zone: 'graveyard', extraZones: ['hand', 'mana'], count: 99, upTo: true, maxTotalCost: n(m[1]), filter: { race: 'ディスタス' } }, to: 'battle' }])],
// 収納の達人
[/^このクリーチャーが出た時、自分のクリーチャーを1体選ぶ。このターン、そのクリーチャーは破壊されない$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, keywords: { indestructible: true } }] }] })],
// "不愛闘"倶楽部
[/^相手のクリーチャーを1体選ぶ。次の自分のターンのはじめまで、そのクリーチャーは可能であれば攻撃し、可能であればクリーチャーを攻撃する$/,
  () => SPELL([{ type: 'grantKeyword', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, untilNextTurn: true, keywords: { mustAttack: true, attackCreaturesIfAble: true } }])],
// ジョギラゴン＆ジョニー
[/^相手は、自身のターンに1枚しか呪文を唱えられない$/,
  () => statics({ type: 'playLimit', who: 'opponent', what: 'spell', max: 1, duringTurn: 'opponent' })],
// モモスター キャンベロ
[/^このクリーチャーが出た時、または「G・ストライク」能力で相手に見せた時、相手の「ブロッカー」を持つクリーチャーを1体破壊する$/,
  () => {
    const effects: EffectDef[] = [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', hasKeyword: 'blocker' } } }];
    return { abilities: [{ when: 'onSummon', effects }, { when: 'onGStrike', effects }] };
  }],
// エターナルプレミアムズ
[/^コスト(\d+)以下のクリーチャーを1体、いずれかのプレイヤーのマナゾーンから選ぶ。そのプレイヤーはそのクリーチャーを出し、その後、自身の山札の上から1枚目をマナゾーンに置く$/,
  (m) => SPELL([
    { type: 'move', target: { owner: 'any', zone: 'mana', count: 1, filter: { cardType: 'creature', maxCost: n(m[1]) } }, to: 'battle' },
    { type: 'deckTopTo', count: 1, to: 'mana', who: 'chosenOwner' }])],
// 零魔幻争
[/^相手のクリーチャーを1体選び、このターン、そのパワーを-(\d+)する。バトルゾーンに自分のパワー(\d+)以上のクリーチャーがあれば、このターン、選んだクリーチャーのパワーを-\d+のかわりに-(\d+)する$/,
  (m) => {
    const it: TargetSpec = { owner: 'opponent', zone: 'battle', count: 'all', ref: 'chosen' };
    return SPELL([
      { type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
      { type: 'conditional', condition: count('self', 'battle', 1, { minPower: n(m[2]), cardType: 'creature' }),
        then: [{ type: 'powerMod', target: it, amount: -n(m[3]) }],
        else: [{ type: 'powerMod', target: it, amount: -n(m[1]) }] }]);
  }],
// ジャストアイデア・ステートメント
[/^相手の手札を見る。その中から、クリーチャーを1体選んでもよい。そうしたら、相手はそれをバトルゾーンに出し、自分はカードを(\d+)枚引く。そのクリーチャーがバトルゾーンに出ることによって起こる効果はすべて無視する$/,
  (m) => SPELL([
    { type: 'lookAtHand' },
    { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'creature' } }, to: 'battle', silent: true },
    { type: 'ifChosen', then: [{ type: 'draw', count: n(m[1]) }] }])],
```

```ts
// single2
// US パンク
[/^こうして破壊した数だけ、カードを引き、手札からエグザイル・クリーチャーを出す$/, () => [
  { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 1 }] },
  { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { typeLabelIncludes: 'エグザイル' } }, to: 'battle' }] }]],
// グレンモルト剣
[/^それがドラゴンなら、このクリーチャーを《[^《》]+》側に裏返す$/, () => [{ type: 'conditional', condition: { type: 'chosenMatches', filter: { race: 'ドラゴン' } }, then: [{ type: 'flipSelf', to: 'back' }] }]],
// 深淵の手紙
[/^このターン中に自分のクリーチャーが1体でも離れていたら、カードを1枚引く$/, () => [{ type: 'conditional', condition: { type: 'leftBattleThisTurn', who: 'self', min: 1 }, then: [{ type: 'draw', count: 1 }] }]],
// 祝え！この物語の終幕を！
[/^そのクリーチャーに「スピードアタッカー」を与える$/, () => [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { speedAttacker: true } }]],
[/^このターンの終わりに、そのクリーチャーを山札の上に置く$/, () => [{ type: 'atTurnEnd', effects: [{ type: 'move', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, to: 'deckTop' }] }]],
// 防羅の意志 ベンリーニ
[/^自分の手札を1枚裏向きのまま、新しいシールドとして自分のシールドゾーンに置く$/, () => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'shield' }]],
// 黙示録、それはラグナロク（前の「自分のシールドをすべて墓地に置く」で選んだ枚数を使う）
[/^このようにして墓地に置いたカードの枚数より(\d+)枚多く、自分の山札の上から裏向きのまま、それぞれ新しいシールドとしてシールドゾーンに置く$/, (m) => [{ type: 'repeat', per: 'chosen', plus: n(m[1]), unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'shield' }] }]],
// 密かで華麗なるカイタイ
[/^その中から1枚選んで表向きにし、新しいシールドとして持ち主のシールドゾーンに置いてもよい$/, () => [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, upTo: true }, to: 'shield', faceUp: true }]],
// 王来英雄 モモキングRX
[/^このクリーチャーから進化できるコスト(\d+)以下のクリーチャーを1体、自分の手札からこのクリーチャーの上に置く$/, (m) => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { maxCost: n(m[1]), evolvesOntoSource: true } }, to: 'battle', ontoSource: true }]],
// テ・ラ・スザーク（墓地に置かなかった時は何もしない）
[/^それが進化クリーチャーなら手札に加え、そうでなければカードを1枚引く$/, () => [{ type: 'conditional', condition: { type: 'chosenMatches', filter: {}, any: true }, then: [
  { type: 'conditional', condition: { type: 'chosenMatches', filter: { cardType: 'evolution' } },
    then: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'chosen', anyZone: true }, to: 'hand' }],
    else: [{ type: 'draw', count: 1 }] }] }]],
// ゲット・ザ・フューチャー
[/^その捨てたカード以下のコストを持つ相手のクリーチャーを1体破壊する$/, () => [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', refCost: 'le' } } }]],
// 悪魔神ドルバロム
[/^各プレイヤーは闇以外のカードをすべて、自身のマナゾーンから墓地に置く$/, () => [{ type: 'move', target: { owner: 'any', zone: 'mana', count: 'all', filter: { not: { civilization: 'darkness' } } }, to: 'graveyard' }]],
```

## (B) 小さなエンジン追加で直せて効果が大きいもの

- `ownerTopOrBottom` を lastChosen の全部（持ち主ごと）に → 頻波羅 ビリヤ棒ド。
- `revealUntil.to` に `'mana'` を追加（全部マナなら手札・バトル以外の行き先）→ アバレマックス。
- `shieldBreakTo` に `'mana'` → 眼鏡の頑強者（ほかの「かわりにマナ」にも使える）。
- `ignoreAttackLocks` に「自分の能力・すべての攻撃できないも無視」のフラグ → ネオマッハ、トランキー、エルラ、天馬の騎兵（4枚）。
- コスト軽減の「このターン出した／使ったカード1枚につき」を数える `Quantity`（selfCost 用）→ オービーメイカー、ルナ・ゲリラライブ。
- 召喚時の追加コストで軽減（破壊・手札捨て・シールド回収）の一般化（今の sasageru は自分のクリーチャー限定）→ ソー＝ゾー、ダースシギ卿、レッコパブロウ、セリヴィエット、ザンブロク（5枚）。
- トリガー「他のクリーチャーがブロックした時」「バトルに負けた時」→ ネロ・グウルピオ、スピナッチ・パンツァー。
- `doubleOnBattle` を「そのバトル中」だけにする → ゴリオ・ブゴリ(rp19)。
- `cannotCast` に唱える元ゾーン指定（手札以外不可）→ 絶十。
- 行末の余分な「。」で空の手動行が出る（蟲偵電融 ゼノジェント。パーサーで空文を捨てる）。
- 「多色ではない呪文・クリーチャー能力に選ばれない」キーワード → モモキング(ex19・rp13)。
- 「アバレチェーン」の最初の攻撃を2回目まで広げる常在 → ゴリオ・ブゴリ(ex19・rp16)。

## 注意

- 検証：貼った形を一時的に差し込んで変換し、一覧のうち59件が full。魔導器プロテクト・魔導の剣聖は表面の手動行が消えるが、裏面が手動のため partial のまま。
- 変換が通ることだけを確認（エンジン上の動作テストは未実施）。
