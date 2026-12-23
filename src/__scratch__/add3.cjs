const fs = require('fs');
const P = 'src/core/cards/linePatterns.ts';
let s = fs.readFileSync(P, 'utf8');
const mark = '\nexport function patternLineDef(';
const add = String.raw`
PATTERNS.push(
  [/^カードがどこからでも相手の墓地に置かれた時、カードを(\d+)枚引いてもよい$/, (m) => ({ abilities: [{ when: 'onGravePut', who: 'opponent', optional: true, effects: [{ type: 'draw', count: Number(m[1]) }] }] })],
  [/^各ターン、自分の各(.+?)の最初の攻撃の終わりに、そのクリーチャーをアンタップする$/, (m) => statics({ type: 'grantKeyword', keywords: { untapAtFirstAttackEnd: true }, appliesTo: { owner: 'self', filter: { race: m[1] } } })],
  [/^このクリーチャーを\[([a-z]+)(\d+)\]支払って召喚してもよい。そうしたら、このクリーチャーが出た時、自分のクリーチャーを(\d+)体手札に戻す$/, (m) => ({
    altPlays: [{ name: ${'`'}${'$'}{m[2]}コストで召喚（出た時に手札に戻す）${'`'}, ...parseMark(m[1], m[2]), then: [{ type: 'move', target: self1({ cardType: 'creature' }), to: 'hand' }] }],
  })],
  [/^このクリーチャーが出た時または攻撃する時、相手のパワー(\d+)のクリーチャーを1体選び、破壊する$|^このクリーチャーが出た時、相手のパワー(\d+)のクリーチャーを1体選び、破壊する$/, (m) => {
    const power = Number(m[1] ?? m[2]);
    return onSummonDo([{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', minPower: power, maxPower: power } } }]);
  }],
  [/^自分の手札の枚数以下のコストを持つ相手のクリーチャーをすべて、持ち主の手札に戻す$/, () => onCast([bounceByHand])],
  [/^(カードを\d+枚引く)。その後、自分の手札の枚数以下のコストを持つ相手のクリーチャーをすべて、持ち主の手札に戻す$/, (m, kind) => tail(m[1], kind, () => [bounceByHand])],
  [/^このG城が表向きで自分のシールドゾーンを離れた時、自分の山札の上から(\d+)枚を表向きでシールド化する$/, (m) => ({
    abilities: [{ when: 'onSelfMoved', movedFrom: 'shield', effects: [{ type: 'addShieldFromDeck', count: Number(m[1]), faceUp: true }] }],
  })],
  [/^このクリーチャーが出た時、自分のシールドゾーンにあるカードを(\d+)枚表向きにしてもよい$/, (m) =>
    onSummonDo([{ type: 'flipShieldFace', target: { owner: 'self', zone: 'shield', count: Number(m[1]), upTo: true, filter: { faceUp: false } } }])],
  [/^好きな枚数の(.+?)カードを、自分の墓地からマナゾーンに置く$/, (m) => {
    const filter = filterOf(m[1] + 'カード');
    return filter ? onCast([{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 99, upTo: true, filter }, to: 'mana' }]) : undefined;
  }],
  [/^自分のクリーチャー1体の、攻撃する時にトリガーする能力を1つ使う$/, () => onCast([{ type: 'useAbilityOf', target: self1({ cardType: 'creature' }), when: 'onAttack' }])],
  [/^このクリーチャーが攻撃する時、相手はバトルゾーンまたはマナゾーンにある自身の表向きのカードを合計(\d+)枚選び、墓地に置く$/, (m) => ({
    abilities: [{ when: 'onAttack', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', extraZones: ['mana'], allCards: true, count: Number(m[1]), chooser: 'owner', filter: { faceDown: false } }, to: 'graveyard' }] }],
  })],
  [/^コスト(\d+)以下の、タマシードと(.+?)を最大1つずつ、自分のマナゾーンまたは墓地から出す$/, (m) =>
    onCast([{ cardType: 'tamaseed' as const }, { race: m[2] }].map((f) => ({ type: 'move' as const, target: { owner: 'self' as const, zone: 'mana' as const, extraZones: ['graveyard' as const], count: 1, upTo: true, element: true, filter: { ...f, maxCost: Number(m[1]) } }, to: 'battle' as const })))],
  [/^このクリーチャーが出た時、自分の山札の上から(\d+)枚を表向きにする。その中から、呪文と(.+?)カードをすべて手札に加え、残りを好きな順序で山札の下に置く$/, (m) =>
    onSummonDo([{ type: 'lookAtTop', count: Number(m[1]), pickCount: Number(m[1]), pickAll: true, pickFilter: { anyOf: [{ cardType: 'spell' }, { race: m[2] }] }, pickTo: 'hand', restTo: 'deckBottom' }])],
  [/^このクリーチャーが攻撃する時、自分の山札をシャッフルし、その後、上から1枚を表向きにする。それが(.+?)なら(?:バトルゾーンに)?出してもよい。それ以外ならマナゾーンに置く$/, (m) => ({
    abilities: [{ when: 'onAttack', effects: [{ type: 'shuffleDeck' }, { type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: { race: m[1] }, pickTo: 'battle', restTo: 'mana' }] }],
  })],
  [/^相手のターンのはじめに、相手の手札を見てクリーチャーを1体選ぶ。相手はそれを(?:バトルゾーンに)?出してもよい$/, () => ({
    abilities: [{ when: 'onTurnStart', who: 'opponent', effects: [
      { type: 'choose', target: { owner: 'opponent', zone: 'hand', count: 1, filter: { cardType: 'creature' } } },
      { type: 'opponentMay', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, ref: 'chosen' }, to: 'battle' }] },
    ] }],
  })],
  [/^このクリーチャーが召喚によって出た時、各プレイヤーはバトルゾーンと墓地にある自身のカードをすべて超次元ゾーンに置く。その後、自分はカードを(\d+)枚まで引く$/, (m) => ({
    abilities: [{ when: 'onSummon', condition: { type: 'entry', by: 'summon' } as never, effects: [
      { type: 'move', target: { owner: 'any', zone: 'battle', extraZones: ['graveyard'], allCards: true, count: 'all' }, to: 'hyperspatial' },
      { type: 'draw', count: Number(m[1]), upTo: true },
    ] }],
  })],
);
const bounceByHand: EffectDef = { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature', maxCostCount: { who: 'self', zone: 'hand' } } }, to: 'hand' };
`;
s = s.replace(mark, add + mark);
fs.writeFileSync(P, s);
