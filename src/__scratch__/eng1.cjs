const fs = require('fs');
function ed(f, a, b, all) {
  let raw = fs.readFileSync(f, 'utf8'); const crlf = raw.includes('\r\n'); let s = raw.replace(/\r\n/g, '\n');
  if (!s.includes(a)) throw new Error('missing in ' + f + ': ' + a.slice(0, 80));
  s = all ? s.split(a).join(b) : s.replace(a, () => b);
  fs.writeFileSync(f, crlf ? s.replace(/\n/g, '\r\n') : s);
}
const E = 'src/core/engine/engine.ts', Q = 'src/core/engine/queries.ts', T = 'src/core/cards/types.ts';
ed(T, "  'onOtherSummon',\n", "  'onOtherSummon',\n  /** クリーチャーがアンタップした時（who で誰のクリーチャーか） */\n  'onOtherUntap',\n");
ed(T, "/** このゾーンにあるカードだけ */ fromZone?: 'graveyard' }", "/** このゾーンにあるカードだけ */ fromZone?: 'graveyard'; /** この条件を満たす間だけ */ condition?: Condition }");
ed(T, "type: 'manaAllCivs'; filter?: CardFilter; which?: CardFilter;", "type: 'manaAllCivs'; filter?: CardFilter; which?: CardFilter; /** マナゾーンにあるこのカードだけ（このカード自身の能力） */ inMana?: boolean;");
ed(Q, "    if (s.fromZone && state.cards[iid]?.zone !== s.fromZone) continue;\n", "    if (s.fromZone && state.cards[iid]?.zone !== s.fromZone) continue;\n    if (s.condition && !evalCondition(state, reg, a.controller, s.condition, true, a.source)) continue;\n");
ed(Q, "  // filter つき：そのカードを支払う時だけ（「自分の生徒会組カードを実行する時」）\n", "  // filter つき：そのカードを支払う時だけ（「自分の生徒会組カードを実行する時」）\n  // 「マナゾーンにあるこのカードをすべての文明を持つかのようにタップしてもよい」：そのカード自身の能力\n  if (manaIid && forIid && def(state, reg, manaIid).statics?.some((x) => x.type === 'manaAllCivs' && x.inMana && (!x.filter || matchFilter(state, reg, forIid, x.filter, manaIid, true)))) return true;\n");
ed(Q, "(x) => x.type === 'manaAllCivs' && (!x.zone", "(x) => x.type === 'manaAllCivs' && !x.inMana && (!x.zone");
ed(E, "            s.cards[iid].tapped = false;\n            s.untappedAtStart.push(iid);\n", "            s.cards[iid].tapped = false;\n            s.untappedAtStart.push(iid);\n            this.fireUntapped(iid);\n");
ed(E, "          s.cards[iid].tapped = false;\n          this.log(`${this.name(iid)} をアンタップ`, controller);\n", "          const was = s.cards[iid].tapped;\n          s.cards[iid].tapped = false;\n          this.log(`${this.name(iid)} をアンタップ`, controller);\n          if (was && s.cards[iid].zone === 'battle') this.fireUntapped(iid);\n");
