const fs = require('fs');
const rw = (f, pairs) => {
  let s = fs.readFileSync(f, 'utf8');
  const c = s.includes('\r\n');
  s = s.replace(/\r\n/g, '\n');
  for (const [a, b] of pairs) {
    const n = s.split(a).length - 1;
    if (n !== 1) throw new Error(`${f}: ${n} for ${a.slice(0, 90)}`);
    s = s.replace(a, () => b);
  }
  fs.writeFileSync(f, c ? s.replace(/\n/g, '\r\n') : s);
};
rw('src/core/cards/types.ts', [
  ["  | { type: 'removeOwnSeals'; count: number }", "  /** self: この能力の発生源に付いている封印だけ */\n  | { type: 'removeOwnSeals'; count: number; self?: boolean }"],
  ['  distinctCost?: boolean;\n  /** 枚数ではなく、文明', '  distinctCost?: boolean;\n  /** 枚数ではなく、カードタイプの種類を数える */\n  distinctTypes?: boolean;\n  /** 枚数ではなく、文明'],
  ["  | { type: 'manaPutThisTurn'; min: number }\n", "  | { type: 'manaPutThisTurn'; min: number }\n  /** このクリーチャーがその名前の使い方（D・D・Dなど）で出た */\n  | { type: 'selfEnteredByAlt'; name: string }\n"],
  ["type: 'opponentEntersTapped'; filter?: CardFilter; firstPerTurn?: boolean }", "type: 'opponentEntersTapped'; filter?: CardFilter; firstPerTurn?: boolean; /** マナゾーンのカードをタップせずに出る時だけ */ freeOnly?: boolean }"],
]);
rw('src/core/engine/types.ts', [['  enteredByRevolution?: boolean;', '  enteredByRevolution?: boolean;\n  /** 使った時の別の使い方の名前（D・D・D など） */\n  enteredAlt?: string;']]);
rw('src/core/engine/queries.ts', [
  ['  if (q.distinctCost) return', "  if (q.distinctTypes)\n    return new Set(hits.map((iid) => { const d = def(state, reg, iid); return isCastleDef(d) ? 'castle' : d.type === 'evolution' ? 'creature' : d.type; })).size;\n  if (q.distinctCost) return"],
  ["    case 'selfHyper':\n", "    case 'selfEnteredByAlt':\n      return !!source && state.cards[source]?.zone === 'battle' && state.cards[source].enteredAlt === c.name;\n    case 'selfHyper':\n"],
]);
rw('src/core/engine/engine.ts', [
  ["    if (out.type === 'yobinionFor' || out.type === 'ownerSacrifice') out = { ...out, iid: subject };\n", "    if (out.type === 'yobinionFor' || out.type === 'ownerSacrifice') out = { ...out, iid: subject };\n    if (out.type === 'fight' && out.fighter === 'event') out = { ...out, iid: subject };\n"],
  ["    this.payAlt(player, iid, alt, manaIids, sacrifice);\n    this.run();", "    inst.enteredAlt = alt.name;\n    this.payAlt(player, iid, alt, manaIids, sacrifice);\n    this.run();"],
  ["        inst.enteredFree = !task.paid;\n", "        inst.enteredFree = !task.paid;\n        // 「マナゾーンにあるカードをタップせずに出る相手のクリーチャーは、タップして出る」\n        if (!task.paid && activeStatics(s, this.reg).some((a) => a.static.type === 'opponentEntersTapped' && a.static.freeOnly && a.controller !== inst.owner)) inst.tapped = true;\n"],
  ["if (a.static.type !== 'opponentEntersTapped' || a.controller === inst.owner ||", "if (a.static.type !== 'opponentEntersTapped' || a.static.freeOnly || a.controller === inst.owner ||"],
  ["return st === 'spell' || isCreatureType(st);", "return st === 'spell' || isCreatureType(st) || isNonCreaturePermanent(st);"],
  ['    const holders = s.players[controller].zones.battle.filter((b) => s.cards[b].seals?.length);\n    if (!holders.length) {', '    const holders = s.players[controller].zones.battle.filter((b) => s.cards[b].seals?.length && (!self || b === source));\n    if (!holders.length) {'],
  ['  private removeOwnSeals(controller: PlayerId, source: string, count: number): boolean {', '  private removeOwnSeals(controller: PlayerId, source: string, count: number, self?: boolean): boolean {'],
  ['return this.removeOwnSeals(controller, source, e.count);', 'return this.removeOwnSeals(controller, source, e.count, e.self);'],
  // 城（G城）も他のカードの出来事で誘発する
  ["    for (const iid of [...s.players[0].zones.battle, ...s.players[1].zones.battle]) {\n      if (iid === subject) continue;\n      this.triggerFrom(iid, when,", "    for (const iid of [...s.players[0].zones.battle, ...s.players[1].zones.battle, ...castleShields(s, this.reg, 0), ...castleShields(s, this.reg, 1)]) {\n      if (iid === subject) continue;\n      this.triggerFrom(iid, when,"],
]);
