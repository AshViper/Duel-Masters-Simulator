const fs = require('fs');
function ed(f, a, b) {
  let raw = fs.readFileSync(f, 'utf8'); const crlf = raw.includes('\r\n'); let s = raw.replace(/\r\n/g, '\n');
  if (!s.includes(a)) throw new Error('missing in ' + f + ': ' + a.slice(0, 80));
  s = s.replace(a, () => b);
  fs.writeFileSync(f, crlf ? s.replace(/\n/g, '\r\n') : s);
}
const T = 'src/core/cards/types.ts', Q = 'src/core/engine/queries.ts', E = 'src/core/engine/engine.ts', ET = 'src/core/engine/types.ts';
ed(T, "perCount?: Quantity; battleOnly?: boolean }", "perCount?: Quantity; battleOnly?: boolean; /** この条件を満たす間だけ */ condition?: Condition; /** パワーを2倍にする（amount は使わない） */ double?: boolean }");
ed(T, "untilLeave?: boolean; perCount?: Quantity }", "untilLeave?: boolean; perCount?: Quantity; /** 今のパワーの分だけ足す（2倍） */ double?: boolean }");
ed(T, "  | { type: 'chooseNumber' }\n", "  | { type: 'chooseNumber' }\n  /** 直前に選んだカードを覚える（後で chosenSameNameAsRemembered で比べる） */\n  | { type: 'rememberChosen' }\n");
ed(T, "  | { type: 'selfAttacking' }\n", "  | { type: 'selfAttacking' }\n  /** このクリーチャーが、挙げた名前のカードすべてとリンクしていれば */\n  | { type: 'linkedWithNames'; names: string[] }\n  /** 直前に選んだカードが、rememberChosen で覚えたカードと同じ名前なら */\n  | { type: 'chosenSameNameAsRemembered' }\n");
ed(T, "  mekuraid?: boolean;\n", "  mekuraid?: boolean;\n  /** 山札の下から見る */\n  fromBottom?: boolean;\n  /** 異なるカードタイプのカードを1枚ずつ（pickAll と併用） */\n  distinctType?: boolean;\n");
ed(ET, "lastChosen?: string[];", "lastChosen?: string[];\n  rememberedChosen?: string[];");
ed(Q, "    case 'selfAttacking':\n", "    case 'linkedWithNames': {\n      if (!source || !state.cards[source]) return false;\n      const linked = [source, ...(state.cards[source].godLinks ?? [])].map((x) => def(state, reg, x).name);\n      return c.names.every((n) => linked.some((l) => l.includes(n)));\n    }\n    case 'chosenSameNameAsRemembered': {\n      const names = (state.rememberedChosen ?? []).map((x) => def(state, reg, x).name);\n      return (state.lastChosen ?? []).some((x) => state.cards[x] && names.includes(def(state, reg, x).name));\n    }\n    case 'selfAttacking':\n");
ed(Q, "(!s.battleOnly || battling) && appliesToCreature(state, reg, a, s.appliesTo, iid))\n      p += s.perCount", "(!s.battleOnly || battling) && (!s.condition || evalCondition(state, reg, a.controller, s.condition, true, a.source)) && appliesToCreature(state, reg, a, s.appliesTo, iid))\n      p += s.double ? p : s.perCount");
ed(E, "      case 'chooseNumber': {", "      case 'rememberChosen':\n        s.rememberedChosen = [...(s.lastChosen ?? [])];\n        return false;\n      case 'chooseNumber': {");
ed(E, "          const inst = s.cards[iid];\n          if (e.untilLeave) inst.powerModLasting", "          const inst = s.cards[iid];\n          const amount2 = e.double ? powerOf(s, this.reg, iid) : amount;\n          if (e.untilLeave) inst.powerModLasting");
ed(E, "const top = e.from ? e.from.filter((iid) => s.cards[iid]?.zone === 'deck' && s.cards[iid].owner === deckOwner) : deck.slice(-count).reverse();", "const top = e.from ? e.from.filter((iid) => s.cards[iid]?.zone === 'deck' && s.cards[iid].owner === deckOwner) : e.fromBottom ? deck.slice(0, count) : deck.slice(-count).reverse();");
ed(E, "    if (e.pickAll) {\n      picked = candidates;\n", "    if (e.pickAll) {\n      // shortcut: 同じカードタイプが複数ある時はコストが大きい方を自動で取る。選ばせる必要が出たら選択に変える\n      picked = e.distinctType ? [...candidates].sort((a, b) => def(s, this.reg, b).cost - def(s, this.reg, a).cost).filter((x, i, l) => l.findIndex((y) => def(s, this.reg, y).type === def(s, this.reg, x).type) === i) : candidates;\n");
let s = fs.readFileSync(E, 'utf8').replace(/amount >= 0 \? '\+' : ''\}\$\{amount\}`, controller\);/, "amount2 >= 0 ? '+' : ''}${amount2}`, controller);");
for (const k of ['powerModLasting', 'powerModTurn']) s = s.replace(new RegExp(`(inst\\.${k}( \\?\\? 0\\))? \\+=? ?[^;]*?)\\bamount\\b`), '$1amount2');
s = s.replace("inst.powerModUntil, [controller]: (inst.powerModUntil?.[controller] ?? 0) + amount }", "inst.powerModUntil, [controller]: (inst.powerModUntil?.[controller] ?? 0) + amount2 }");
fs.writeFileSync(E, s);
const L = 'src/core/cards/linePatterns.ts';
ed(L, '\nexport function patternLineDef(', String.raw`
PATTERNS.push(
  [/^バトル中、またはこれを山札で表向きにしている間、これのパワーを∞にする$/, () => statics({ type: 'powerMod', amount: INFINITE_POWER, battleOnly: true, appliesTo: { owner: 'self', onlySelf: true } })],
  // shortcut: 2倍はバトル中だけ（文は「このターン」）。バトル後もパワーを見る効果が出たら、バトル開始の誘発にする
  [/^自分の(.+?)がバトルする時、このターン、そのクリーチャーのパワーを2倍にする$/, (m) => statics({ type: 'powerMod', amount: 0, double: true, battleOnly: true, appliesTo: { owner: 'self', filter: { race: m[1] } } })],
  [/^相手のターン中、(自分の手札1枚につき、このクリーチャーのパワーを\+\d+する)$/, (m) => turnPower(m[1], false)],
  [/^自分のターン中、自分の他の(.+?)1つにつき、このクリーチャーのパワーを\+(\d+)する$/, (m) => statics({ type: 'powerMod', amount: Number(m[2]), appliesTo: { owner: 'self', onlySelf: true }, perCount: { who: 'self', zone: 'battle', filter: { race: m[1], excludeSelf: true } }, condition: { type: 'myTurn' } as never })],
  [/^このクリーチャーが攻撃する時、自分の山札の下から(\d+)枚を表向きにする。その中からコスト(\d+)以下の(.+?クリーチャー)を1体、(?:バトルゾーンに)?出してもよい。残りを好きな順序で山札の上に置く$/, (m) => {
    const filter = filterOf(m[3]);
    return filter ? { abilities: [{ when: 'onAttack', effects: [{ type: 'lookAtTop', fromBottom: true, count: Number(m[1]), pickCount: 1, pickFilter: { ...filter, maxCost: Number(m[2]) }, pickTo: 'battle', restTo: 'top' }] }] } : undefined;
  }],
  [/^このクリーチャーが出た時、自分の山札の上から(\d+)枚を表向きにする。その中から、異なるカードタイプを持つカードを好きな数選び、手札に加える。残りを好きな順序で山札の下に置く$/, (m) =>
    onSummonDo([{ type: 'lookAtTop', count: Number(m[1]), pickCount: Number(m[1]), pickAll: true, distinctType: true, pickTo: 'hand', restTo: 'deckBottom' }])],
  [/^相手のクリーチャーを1体選び、持ち主の手札に戻す。その後、相手の手札を1枚見ないで選び、捨てさせる。その捨てたカードが手札に戻したクリーチャーと同じ名前なら、相手のシールドを1つ選び、持ち主の墓地に置く$/, () => onCast([
    { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, to: 'hand' },
    { type: 'rememberChosen' },
    { type: 'discardRandom', count: 1 },
    { type: 'conditional', condition: { type: 'chosenSameNameAsRemembered' }, then: [{ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 1 }, to: 'graveyard' }] },
  ])],
  [/^(このクリーチャーが出た時、.+?)。その後、このクリーチャーが《(.+?)》と《(.+?)》とリンクしていれば、相手のクリーチャーをすべて破壊する$/, (m, kind) =>
    tail(m[1], kind, () => [{ type: 'conditional', condition: { type: 'linkedWithNames', names: [m[2], m[3]] }, then: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature' } } }] }])],
  [/^このクリーチャーが攻撃する時、(.+?)カードまたはコスト(\d+)以下の呪文を1枚、自分の手札からコストを支払わずに実行してもよい$|^龍マナ武装(\d+):このクリーチャーが攻撃する時、自分のマナゾーンにドラゴン・クリーチャーが\d+体以上あれば、(.+?)カードまたはコスト(\d+)以下の呪文を1枚、自分の手札からコストを支払わずに実行してもよい$/, (m) => {
    const dragons = m[3] ? Number(m[3]) : 0;
    const effect: EffectDef = { type: 'playFromHandFree', filter: { anyOf: [{ race: m[1] ?? m[4] }, { cardType: 'spell', maxCost: Number(m[2] ?? m[5]) }] } };
    return { abilities: [{ when: 'onAttack', effects: dragons ? [{ type: 'conditional', condition: manaDragons(dragons), then: [effect] }] : [effect] }] };
  }],
  [/^(このクリーチャーが出た時、自分の山札の上から1枚をタップしてマナゾーンに置く)。その後、自分のマナゾーンに(.+?)カードが(\d+)枚以上あれば、自分の山札の上からもう1枚、タップしてマナゾーンに置く$/, (m, kind) =>
    tail(m[1], kind, (abs) => [{ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'mana', filter: { race: m[2] } }, op: '>=', right: Number(m[3]) }, then: abs[0].effects }])],
  [/^自分の山札の上から(\d+)枚を表向きでシールド化する$/, (m) => onCast([{ type: 'addShieldFromDeck', count: Number(m[1]), faceUp: true }])],
  [/^カードを(\d+)枚引く。その後、コスト(\d+)以下の、クリーチャーまたはタマシードを1つ、自分の手札から出してもよい$/, (m) => onCast([
    { type: 'draw', count: Number(m[1]) },
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, element: true, filter: { maxCost: Number(m[2]), anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } }, to: 'battle' },
  ])],
  [/^このクリーチャーが出た時、自分の山札の上から(\d+)枚を表向きでシールド化してもよい。その後、自分の表向きのシールド1つにつき、カードを1枚引いてもよい$/, (m) =>
    onSummonDo([
      { type: 'optional', effects: [{ type: 'addShieldFromDeck', count: Number(m[1]), faceUp: true }] },
      { type: 'repeat', per: { who: 'self', zone: 'shield', filter: { faceUp: true } }, unit: 1, effects: [{ type: 'optional', effects: [{ type: 'draw', count: 1 }] }] },
    ])],
);
const INFINITE_POWER = 999999999;
const manaDragons = (n: number) => ({ type: 'compare' as const, left: { who: 'self' as const, zone: 'mana' as const, filter: { race: 'ドラゴン', cardType: 'creature' as const } }, op: '>=' as const, right: n });
function turnPower(rest: string, mine: boolean): LineDef | undefined {
  const r = sub(rest + '。', 'creature');
  if (!r?.statics.length) return undefined;
  return { statics: r.statics.map((st) => (st.type === 'powerMod' ? { ...st, condition: { type: mine ? 'myTurn' : 'opponentTurn' } as never } : st)) };
}
` + '\nexport function patternLineDef(');
const TP = 'src/core/cards/textParser.ts';
ed(TP, ".replace(/を合計([0-9０-９]+枚)/g, 'を$1')", ".replace(/を合計([0-9０-９]+枚)/g, 'を$1')\n    // 「パワーをー3000する」：長音記号はマイナス\n    .replace(/パワーをー(?=[0-9０-９])/g, 'パワーを-')");
