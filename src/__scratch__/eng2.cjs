const fs = require('fs');
function ed(f, a, b) {
  let raw = fs.readFileSync(f, 'utf8'); const crlf = raw.includes('\r\n'); let s = raw.replace(/\r\n/g, '\n');
  if (!s.includes(a)) throw new Error('missing in ' + f + ': ' + a.slice(0, 80));
  s = s.replace(a, () => b);
  fs.writeFileSync(f, crlf ? s.replace(/\n/g, '\r\n') : s);
}
const E = 'src/core/engine/engine.ts', Q = 'src/core/engine/queries.ts';
ed(Q, "const mciv = (m: string) => payCivs(state, reg, m, allCivs);", "const mciv = (m: string) => payCivs(state, reg, m, allCivs || manaHasAllCivs(state, reg, player, forIid, m));");
ed(E, "  private triggerFrom(iid: string,", "  /** 「クリーチャーがアンタップした時」 */\n  private fireUntapped(iid: string): void {\n    const s = this.state;\n    for (const p of [0, 1] as const)\n      for (const w of s.players[p].zones.battle) this.triggerFrom(w, 'onOtherUntap', (ab) => this.whoMatches(ab.who, p, s.cards[iid].owner), iid);\n  }\n\n  private triggerFrom(iid: string,");
