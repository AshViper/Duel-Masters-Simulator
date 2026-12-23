const fs = require('fs');
const P = 'src/core/cards/linePatterns.ts';
let s = fs.readFileSync(P, 'utf8');
const mark = '\nexport function patternLineDef(';
const add = String.raw`
const self1 = (filter: CardFilter): TargetSpec => ({ owner: 'self', zone: 'battle', count: 1, filter });
const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const onSummonDo = (effects: EffectDef[]): LineDef => ({ abilities: [{ when: 'onSummon', effects }] });

PATTERNS.push(
  [/^自分の、クリーチャーではないカードの実行コストを(\d+)少なくする。ただしコストは0以下にならない$/, (m) => statics({ type: 'costMod', amount: -Number(m[1]), appliesTo: { owner: 'self', filter: { not: { cardType: 'creature' } } }, minCost: 1 })],
  [/^自分の(.+?)カードを実行する時、自分のマナゾーンにあるカードをすべての文明を持つかのようにタップしてもよい$/, (m) => {
    const filter = filterOf(m[1] + 'カード');
    return filter ? statics({ type: 'manaAllCivs', filter }) : undefined;
  }],
  [/^(.+?クリーチャー)を召喚する時、マナゾーンにあるこのカードをすべての文明を持つかのようにタップしてもよい$/, (m) => {
    const filter = filterOf(m[1]);
    return filter ? statics({ type: 'manaAllCivs', filter, inMana: true }) : undefined;
  }],
  [/^このクリーチャーは、呪文によって相手に選ばれない$/, () => statics({ type: 'grantKeyword', keywords: { untargetableBySpellCost: 999 }, appliesTo: { owner: 'self', selfOnly: true } })],
  [/^この(?:クリーチャー|タマシード)が破壊された時、次の自分のターンのはじめまで、自分のクリーチャー1体は呪文によって相手に選ばれない$/, () => ({
    abilities: [{ when: 'onDestroy', effects: [{ type: 'grantKeyword', target: self1({ cardType: 'creature' }), keywords: { untargetableBySpellCost: 999 }, untilNextTurn: true }] }],
  })],
  [/^この(?:クリーチャー|タマシード)が出た時、各プレイヤーは自分の手札を(\d+)枚捨てる$/, (m) =>
    onSummonDo((['self', 'opponent'] as const).map((owner) => ({ type: 'move' as const, target: { owner, zone: 'hand' as const, count: Number(m[1]), chooser: 'owner' as const }, to: 'graveyard' as const })))],
  [/^自分のターンに1度、(.+?クリーチャー)を自分の(墓地|マナゾーン)から召喚してもよい$/, (m) => {
    const filter = filterOf(m[1]);
    return filter ? statics({ type: 'summonFromZone', zone: m[2] === '墓地' ? 'graveyard' : 'mana', filter, oncePerTurn: true }) : undefined;
  }],
  [/^(このカードが表向きで自分のシールドゾーンに置かれた時)またはこのクリーチャーが出た時、(.+)$/, (m, kind) => {
    const read = body(m[2], kind);
    return read ? { abilities: [{ when: 'onSummon', ...read }, { when: 'onSelfMoved', movedTo: 'shield', ...read }] } : undefined;
  }],
  // 選択肢ではない単独の文
  [/^相手のマナゾーンのカードの枚数よりコストが大きい相手のクリーチャーが出た時、そのクリーチャーを破壊する$/, () => ({
    abilities: [{ when: 'onOtherSummon', who: 'opponent', filter: { costAboveOwnerMana: true }, effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'event' } }] }],
  })],
  [/^ドラゴンではないクリーチャーは、出たターンに攻撃できない$/, () => statics({ type: 'grantKeyword', keywords: { noAttackOnEnterTurn: true }, appliesTo: { owner: 'any', filter: { not: { race: 'ドラゴン' } } } })],
  [/^自分の「ガードマン」を持つクリーチャーすべてに「スピードアタッカー」と「パワード・ブレイカー」を与え、それらが持つ攻撃できない能力を無視する$/, () => {
    const appliesTo = { owner: 'self' as const, filter: { hasKeyword: 'guardman' as const } };
    return statics({ type: 'grantKeyword', keywords: { speedAttacker: true, poweredBreaker: true }, appliesTo }, { type: 'ignoreAttackLocks', appliesTo });
  }],
  [/^相手のクリーチャーが出た時またはアンタップした時、次の自分のターンのはじめまで、そのクリーチャーは攻撃できない$/, (_m, kind) => {
    const r = sub('相手のクリーチャーが出た時、次の自分のターンのはじめまで、そのクリーチャーは攻撃できない。', kind);
    return r ? { abilities: [...r.abilities, ...r.abilities.map((a) => ({ ...a, when: 'onOtherUntap' as const }))] } : undefined;
  }],
  [/^各ターンに1度、自分の他のクリーチャーが出た時、そのクリーチャーのパワーを\+(\d+)し、「スピードアタッカー」と「パワード・ブレイカー」を与えてもよい$/, (m) => ({
    abilities: [{
      when: 'onOtherSummon', who: 'self', oncePerTurn: true, optional: true,
      effects: [
        { type: 'powerMod', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'event' }, amount: Number(m[1]), untilLeave: true },
        { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'event' }, keywords: { speedAttacker: true, poweredBreaker: true } },
      ],
    }],
  })],
  // コスト軽減（シールドに表向きのカードがあれば）
  [/^自分のシールドゾーンに表向きのカードがあれば、このクリーチャーの召喚コストを(\d+)少なくする$/, (m) => ({ selfCost: [{ amount: -Number(m[1]), condition: faceUpShield }] })],
  [/^自分の(.+?)カードを実行するコストを(\d+)少なくする。自分のシールドゾーンに表向きのカードがあれば、追加で(\d+)少なくする。ただしコストは0以下にならない$/, (m) => {
    const filter = filterOf(m[1] + 'カード');
    if (!filter) return undefined;
    const base = { type: 'costMod' as const, appliesTo: { owner: 'self' as const, filter }, minCost: 1 };
    return statics({ ...base, amount: -Number(m[2]) }, { ...base, amount: -Number(m[3]), condition: faceUpShield });
  }],
);
`;
s = s.replace(mark, add + mark);
fs.writeFileSync(P, s);
