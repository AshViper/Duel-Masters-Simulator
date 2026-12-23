const fs = require('fs');
function patch(file, pairs) {
  let s = fs.readFileSync(file, 'utf8');
  const crlf = s.includes('\r\n');
  s = s.replace(/\r\n/g, '\n');
  for (const [a, b, all] of pairs) {
    const n = s.split(a).length - 1;
    if (all ? n < 1 : n !== 1) throw new Error(`${file}: ${n} matches for ${a.slice(0, 100)}`);
    s = all ? s.split(a).join(b) : s.replace(a, () => b);
  }
  fs.writeFileSync(file, crlf ? s.replace(/\n/g, '\r\n') : s);
}
const E = 'src/core/engine/engine.ts';
const Q = 'src/core/engine/queries.ts';
patch('src/core/engine/types.ts', [
  ["| { type: 'CARD_MOVED'; iid: string; from: ZoneName; to: ZoneName }", "| { type: 'CARD_MOVED'; iid: string; from: ZoneName; to: ZoneName; /** 表向きのままシールドゾーンを離れた */ wasFaceUp?: boolean }"],
  ["byAttack?: boolean; split?: boolean; chosen?: string[]; saverAsked?: boolean; castleAsked?: boolean }", "byAttack?: boolean; split?: boolean; chosen?: string[]; saverAsked?: boolean; castleAsked?: boolean; /** このシールド以外 */ exclude?: string; /** どのシールドかは持ち主が選ぶ */ ownerPicks?: boolean }"],
]);
let et = fs.readFileSync('src/core/engine/types.ts', 'utf8');
et = et.replace(/(\n\s*)(drawnThisTurn\?: number;)/, '$1$2$1/** このターンにマナゾーンに置いた枚数 */$1manaPutThisTurn?: number;');
et = et.replace(/(\n\s*)(destroyedTurn\?: number;)/, '$1$2$1/** このターンに破壊された時、持ち主が引く枚数 */$1drawWhenDestroyed?: { turn: number; player: PlayerId; draw: number };');
if (!et.includes('manaPutThisTurn') || !et.includes('drawWhenDestroyed')) throw new Error('state fields');
fs.writeFileSync('src/core/engine/types.ts', et);

patch(E, [
  // 出る時：実行以外の方法で出ない
  ['        const entering = def(s, this.reg, task.iid);\n        // 「山札から手札以外のゾーンに置かれる時', `        const entering = def(s, this.reg, task.iid);
        // 「相手のエレメントは、実行以外の方法で出ない」
        if (!task.summoned && task.paid === undefined) {
          const only = activeStatics(s, this.reg).find((a) => a.static.type === 'entryOnlyPlayed' && (a.static.who === 'both' || (a.static.who === 'self') === (a.controller === inst.owner)));
          if (only) {
            this.log(\`\${def(s, this.reg, only.source).name} の効果：\${entering.name} はバトルゾーンに出ない\`, inst.owner);
            return false;
          }
        }
        // 「山札から手札以外のゾーンに置かれる時`],
  // moveCard
  ['    if (to !== from && graveManaLocked(s, this.reg, iid)) {', `    const wasFaceUp = from === 'shield' && !!inst.faceUp;
    // 「自分の墓地にカードが置かれる時、かわりに超次元ゾーンに置く」
    if (to === 'graveyard' && from !== 'graveyard' && activeStatics(s, this.reg).some((a) => a.static.type === 'graveToHyperspatial' && a.controller === inst.owner)) to = 'hyperspatial';
    if (to === 'mana' && from !== 'mana') {
      const P = s.players[inst.owner];
      // 「相手のターン中、そのターンはじめてマナゾーンに置くカードでなければ、かわりに山札の下に置く」
      if ((P.manaPutThisTurn ?? 0) >= 1 && s.activePlayer === inst.owner && from !== 'deck' && activeStatics(s, this.reg).some((a) => a.static.type === 'secondManaToDeckBottom' && a.controller !== inst.owner)) {
        this.log(\`\${this.name(iid)} はマナゾーンに置かれるかわりに山札の下に置かれた\`, inst.owner);
        to = 'deck';
        opts = { ...opts, toTop: false };
      } else if ((P.manaPutThisTurn ?? 0) >= 1 && s.activePlayer === inst.owner && from === 'deck' && activeStatics(s, this.reg).some((a) => a.static.type === 'secondManaToDeckBottom' && a.controller !== inst.owner)) {
        to = 'deck';
        opts = { ...opts, toTop: false };
      } else P.manaPutThisTurn = (P.manaPutThisTurn ?? 0) + 1;
    }
    if (to !== from && graveManaLocked(s, this.reg, iid)) {`],
  ["    if (to === 'shield' && opts.faceUp) inst.faceUp = true;", "    if (to === 'shield' && (opts.faceUp || this.placingFaceUp)) inst.faceUp = true;"],
  ["this.emit({ type: 'CARD_MOVED', iid, from, to });", "this.emit({ type: 'CARD_MOVED', iid, from, to, ...(wasFaceUp ? { wasFaceUp: true } : {}) });"],
  ["  /** resolving: 唱え終わった呪文を置く", "  /** 表向きでシールドゾーンに置く移動の最中（誘発を調べる時点で表向きにする） */\n  private placingFaceUp = false;\n\n  /** resolving: 唱え終わった呪文を置く"],
  ["          const t = this.moveTo(iid, e.to, controller);\n", "          this.placingFaceUp = !!e.faceUp && e.to === 'shield';\n          const t = this.moveTo(iid, e.to, controller);\n          this.placingFaceUp = false;\n"],
  ["      this.moveCard(iid, 'shield');\n      inst.faceUp = true;\n      this.log(`${d.name} を表向きでシールドゾーンに置いた`, player);", "      this.moveCard(iid, 'shield', { faceUp: true });\n      this.log(`${d.name} を表向きでシールドゾーンに置いた`, player);"],
  ["    this.moveCard(iid, 'shield');\n    inst.faceUp = true;\n    if (!host) {", "    this.moveCard(iid, 'shield', { faceUp: true });\n    if (!host) {"],
  // ターン開始
  ['      p.attacksThisTurn = 0;\n', '      p.attacksThisTurn = 0;\n      p.manaPutThisTurn = 0;\n'],
  // アンタップ時
  ['  private fireUntapped(iid: string): void {\n    const s = this.s;\n', "  private fireUntapped(iid: string): void {\n    const s = this.s;\n    this.triggerFrom(iid, 'onUntap');\n"],
  ["        if (e.action === 'untap') {\n          if (!keywords(s, this.reg, source).untapOnlyAtTurnStart) inst.tapped = false;\n", "        if (e.action === 'untap') {\n          const was = inst.tapped;\n          if (!keywords(s, this.reg, source).untapOnlyAtTurnStart) inst.tapped = false;\n          if (was && !inst.tapped) this.fireUntapped(source);\n"],
  // 誘発
  ["        if (s.cards[e.iid]?.zone === e.to) this.triggerFrom(e.iid, 'onSelfMoved', (ab) => (!ab.movedTo || ab.movedTo === e.to) && (!ab.movedFrom || ab.movedFrom === e.from));", "        if (s.cards[e.iid]?.zone === e.to)\n          this.triggerFrom(e.iid, 'onSelfMoved', (ab) => (!ab.movedTo || ab.movedTo === e.to) && (!ab.movedFrom || ab.movedFrom === e.from) && (!ab.faceUp || (ab.movedFrom === 'shield' ? !!e.wasFaceUp : !!s.cards[e.iid].faceUp)));"],
  ["'onGravePut', (ab) => this.whoMatches(ab.who, s.cards[b].owner, gOwner) && matchFilter(s, this.reg, e.iid, ab.filter, b), e.iid);", "'onGravePut', (ab) => this.whoMatches(ab.who, s.cards[b].owner, gOwner) && (!ab.movedFrom || ab.movedFrom === e.from) && matchFilter(s, this.reg, e.iid, ab.filter, b), e.iid);"],
  ["this.triggerFrom(iid, 'onShieldAdded', (ab) => this.whoMatches(ab.who, s.cards[iid].owner, e.player), e.iid);", "this.triggerFrom(iid, 'onShieldAdded', (ab) => this.whoMatches(ab.who, s.cards[iid].owner, e.player) && matchFilter(s, this.reg, e.iid, ab.filter, iid), e.iid);"],
  ["        this.triggerFrom(e.blocker, 'onBlock');\n", "        this.triggerFrom(e.blocker, 'onBlock');\n        this.triggerFrom(e.attacker, 'onBlocked');\n"],
  ["    delete inst.seals;\n    const d = this.reg[inst.cardId];\n    if (d?.forbidden?.final && !inst.flipped) {", "    delete inst.seals;\n    this.triggerFrom(holder, 'onSealsCleared');\n    const d = this.reg[inst.cardId];\n    if (d?.forbidden?.final && !inst.flipped) {"],
  ["        if (s.cards[e.iid]) s.cards[e.iid].destroyedTurn = s.turn;\n", "        if (s.cards[e.iid]) s.cards[e.iid].destroyedTurn = s.turn;\n        {\n          // 「このターン、そのクリーチャーが破壊された時、自分はカードを2枚引く」\n          const dw = s.cards[e.iid]?.drawWhenDestroyed;\n          if (dw?.turn === s.turn) {\n            delete s.cards[e.iid].drawWhenDestroyed;\n            this.addTrigger(dw.player, e.iid, this.effectTasks(dw.player, e.iid, [{ type: 'draw', count: dw.draw }]));\n          }\n        }\n"],
  // 置換：このクリーチャーをマナゾーンへ
  ["        case 'destroySelf':\n          this.insertFront", "        case 'selfToMana':\n          this.insertFront({ kind: 'leave', iid: source, to: 'mana', cause: 'effect', replaced: [...replaced, key] });\n          return false;\n        case 'destroySelf':\n          this.insertFront"],
  // ブレイク
  ['        else if (shields.length <= n) chosen = [...shields];\n        else {\n          const r = this.takeResponse();\n          if (!r) {\n            s.pending = { kind: \'selectCards\', player: task.breaker, prompt: `ブレイクするシールドを${n}枚選んでください`, candidates: [...shields], min: n, max: n, harmful: true };',
    "        else if (shields.filter((x) => x !== task.exclude).length <= n) chosen = shields.filter((x) => x !== task.exclude);\n        else {\n          const r = this.takeResponse();\n          if (!r) {\n            s.pending = { kind: 'selectCards', player: task.ownerPicks ? task.defender : task.breaker, prompt: `ブレイクするシールドを${n}枚選んでください`, candidates: shields.filter((x) => x !== task.exclude), min: n, max: n, harmful: true };"],
  ["        this.insertFront({ kind: 'breakShields', breaker: controller, source, defender: e.self ? controller : opp, count: e.count });", "        this.insertFront({ kind: 'breakShields', breaker: controller, source, defender: e.self ? controller : opp, count: e.count, ...(e.excludeSource ? { exclude: source } : {}), ...(e.ownerPicks ? { ownerPicks: true } : {}) });"],
  // 下に置く（シールドの下）
  ["    if (h?.zone !== 'battle' || !inst || inst.zone === 'battle' || iid === host) return;", "    if ((h?.zone !== 'battle' && h?.zone !== 'shield') || !inst || inst.zone === 'battle' || iid === host) return;"],
  ["    inst.zone = 'battle';\n    inst.tapped = false;\n    inst.faceUp = true;\n    h.under.push(iid);\n    this.log(`${this.name(iid)} を ${this.name(host)} の下に置いた`, controller);\n    this.underPlaced(host);",
    "    inst.tapped = false;\n    h.under.push(iid);\n    if (h.zone === 'shield') {\n      // シールドの下には裏向きで置く\n      inst.zone = 'shield';\n      inst.faceUp = false;\n      this.log('シールドの下にカードを1枚置いた', controller);\n      return;\n    }\n    inst.zone = 'battle';\n    inst.faceUp = true;\n    this.log(`${this.name(iid)} を ${this.name(host)} の下に置いた`, controller);\n    this.underPlaced(host);"],
  // パワー
  ["        const amount = e.perCount ? e.amount * countQuantity(s, this.reg, controller, e.perCount, true, source) : e.amount;\n        const apply = (iid: string) => {\n          const inst = s.cards[iid];\n",
    "        let base = e.perCount ? e.amount * countQuantity(s, this.reg, controller, e.perCount, true, source) : e.amount;\n        // 「こうして墓地に置いた魔導具カード1枚につき」\n        if (e.perChosen) base = e.amount * (s.lastChosen ?? []).filter((x) => s.cards[x] && matchFilter(s, this.reg, x, e.perChosen, source, true)).length;\n        const apply = (iid: string) => {\n          const inst = s.cards[iid];\n          const amount = e.double ? power(s, this.reg, iid) : base;\n"],
  // 数字
  ["options: Array.from({ length: 16 }, (_, i) => String(i)) };\n          return true;\n        }\n        s.chosenNumber = Number(r.selected?.[0] ?? 0);", "options: Array.from({ length: 16 }, (_, i) => String(i + (e.min ?? 0))) };\n          return true;\n        }\n        s.chosenNumber = Number(r.selected?.[0] ?? 0) + (e.min ?? 0);"],
  // バトル
  ["        const fighter = e.fighter === 'chosen' ? (s.lastChosen ?? []).find((x) => s.cards[x]?.zone === 'battle') : source;", "        const fighter = e.fighter === 'chosen' ? (s.lastChosen ?? []).find((x) => s.cards[x]?.zone === 'battle') : e.fighter === 'event' ? e.iid : source;"],
  // 効果の追加
  ["      case 'chooseNumber': {", `      case 'unlockHyper':
        return this.withTargets(controller, source, e.target, 'ハイパーモードを解放する', false, (iid) => {
          s.cards[iid].hyper = true;
          this.log(\`\${this.name(iid)} のハイパーモードを解放\`, controller);
        });
      case 'drawWhenDestroyed':
        return this.withTargets(controller, source, e.target, '破壊された時にカードを引く能力を与える', false, (iid) => {
          s.cards[iid].drawWhenDestroyed = { turn: s.turn, player: controller, draw: e.draw };
        });
      case 'protectBelowChosen': {
        const pick = (s.lastChosen ?? []).find((x) => s.cards[x]?.zone === 'battle');
        if (!pick) return false;
        s.turnStatics.push({ controller, source, static: { type: 'protectFromWeaker', below: power(s, this.reg, pick) }, untilNextTurnOf: controller });
        this.log(\`\${s.players[controller].name}は \${this.name(pick)} よりパワーが小さいクリーチャーに攻撃されない\`, controller);
        return false;
      }
      case 'ownerChoose': {
        const target = e.iid ?? (s.lastChosen ?? [])[0];
        if (!target || s.cards[target]?.zone !== 'battle') return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: s.cards[target].owner, source, prompt: \`\${this.name(source)}：\${this.name(target)} をどうしますか\`, options: e.options.map((o) => o.label) };
          return true;
        }
        const opt = e.options[Number(r.selected?.[0] ?? 0)] ?? e.options[0];
        this.insertFront(...this.effectTasks(controller, source, opt.effects.map((x) => ('target' in x && typeof x.target === 'object' ? { ...x, target: { ...x.target, ref: undefined, iids: [target] } } : x)) as EffectDef[]));
        return false;
      }
      case 'chooseNumber': {`],
  // 相手がクリーチャーを選ぶ時、かわりに自分が選ぶ
  ["        const r = this.takeResponse();\n        if (!r) {\n          const chooser = spec.chooser === 'owner' ? s.cards[candidates[0]].owner : spec.chooser === 'opponent' ? other(controller) : controller;\n          s.pending = {",
    "        const r = this.takeResponse();\n        if (!r) {\n          let chooser = spec.chooser === 'owner' ? s.cards[candidates[0]].owner : spec.chooser === 'opponent' ? other(controller) : controller;\n          // 「相手がクリーチャーを選ぶ時、かわりに自分が選ぶ」\n          if (spec.zone === 'battle' && activeStatics(s, this.reg).some((a) => a.static.type === 'chooseForOpponent' && a.controller === other(chooser))) chooser = other(chooser);\n          s.pending = {"],
]);

let e = fs.readFileSync(E, 'utf8').replace(/\r\n/g, '\n');
// 名前が異なる
const at = e.indexOf('    // 「コストの合計がN以下になるように」：選んだ順に');
e = e.slice(0, at) + "    // 「名前が異なる〜」：同じ名前は選んだ順に1枚だけ\n    if (spec.filter?.distinctNames) {\n      const seen = new Set<string>();\n      chosen = chosen.filter((iid) => !seen.has(def(s, this.reg, iid).name) && !!seen.add(def(s, this.reg, iid).name));\n    }\n" + e.slice(at);
fs.writeFileSync(E, e.replace(/\n/g, '\r\n'));
if (!fs.readFileSync(E, 'utf8').includes('\r\n')) throw 0;

patch(Q, [
  ["  if (q.zone === 'under') {", "  if (q.zone === 'drawn') return players.reduce<number>((a, p) => a + (state.players[p].drawnThisTurn ?? 0), 0);\n  if (q.zone === 'under') {"],
  ["    case 'selfUntappedAtStart':\n", "    case 'selfHyper':\n      return !!source && !!state.cards[source]?.hyper;\n    case 'selfSealed':\n      return !!source && !!state.cards[source]?.seals?.length;\n    case 'manaPutThisTurn':\n      return (state.players[controller].manaPutThisTurn ?? 0) >= c.min;\n    case 'selfUntappedAtStart':\n"],
  // 攻撃
  ["a.static.type === 'protectFromWeaker' && a.controller === other(player) && state.cards[a.source]?.zone === 'battle' && power(state, reg, iid) < power(state, reg, a.source));", "a.static.type === 'protectFromWeaker' && a.controller === other(player) && (a.static.below !== undefined ? power(state, reg, iid) < a.static.below : state.cards[a.source]?.zone === 'battle' && power(state, reg, iid) < power(state, reg, a.source)));"],
  ["  if (lures.length) return lures;\n", "  if (lures.length) return lures;\n  // 「各ターン、相手のクリーチャーがはじめて攻撃する時、可能ならクリーチャーを攻撃する」\n  if (firstAttack && out.some((t) => t.kind === 'creature') && activeStatics(state, reg).some((a) => a.static.type === 'firstAttackCreature' && a.controller === other(player))) return out.filter((t) => t.kind === 'creature');\n"],
  ["  const unblockable = !!akw.unblockable;\n", "  // 「攻撃先は変更されない」\n  if (akw.fixedTarget) return [];\n  const unblockable = !!akw.unblockable;\n"],
  // ゾーンから召喚（支払わない）
  ["  const d = def(state, reg, iid);\n  const face = playFace(d, side);\n  let cost = face.cost;\n", "  const d = def(state, reg, iid);\n  const face = playFace(d, side);\n  // 「自分の山札の上からコストを支払わずに召喚してもよい」\n  if (state.cards[iid]?.zone !== 'hand') {\n    const src = zoneSummonSource(state, reg, player, iid);\n    if (src && activeStatics(state, reg).some((a) => a.source === src && a.static.type === 'summonFromZone' && a.static.free && a.static.zone === state.cards[iid].zone)) return 0;\n  }\n  let cost = face.cost;\n"],
  // マナの数字
  ["  // 水晶ソウル：裏向きのマナは N として数える\n  const soul = forIid ? def(state, reg, forIid).keywords?.crystalSoul : undefined;\n  if (soul) {\n    const weight = (m: string) => (state.cards[m].zone === 'mana' && state.cards[m].faceUp === false ? soul : 1);",
    "  // 水晶ソウル：裏向きのマナは N として数える。「マナの数字を2にする」なら、マナゾーンのカードはすべて2\n  const soul = forIid ? def(state, reg, forIid).keywords?.crystalSoul : undefined;\n  const num = manaNumber(state, reg, player);\n  if (soul || num > 1) {\n    const weight = (m: string) => (state.cards[m].zone !== 'mana' ? 1 : Math.max(num, soul && state.cards[m].faceUp === false ? soul : 1));"],
  ["    const total = preferred.reduce((a, m) => a + (n && state.cards[m]?.faceUp === false ? n : 1), 0);\n    if ((n ? total < cost : preferred.length !== cost) ||", "    const num = manaNumber(state, reg, player);\n    const total = preferred.reduce((a, m) => a + Math.max(n && state.cards[m]?.faceUp === false ? n : 1, state.cards[m]?.zone === 'mana' ? num : 1), 0);\n    if ((n || num > 1 ? total < cost : preferred.length !== cost) ||"],
  ["/** コストと必要な文明から、支払うマナを決める（払えなければ null） */", "/** 「自分のマナゾーンにあるカードのマナの数字を2にする」：マナゾーンのカード1枚が出すマナ */\nexport function manaNumber(state: GameState, reg: CardRegistry, player: PlayerId): number {\n  return activeStatics(state, reg).reduce((n, a) => (a.static.type === 'manaNumber' && a.controller === player ? Math.max(n, a.static.amount) : n), 1);\n}\n\n/** コストと必要な文明から、支払うマナを決める（払えなければ null） */"],
  ["export function matchFilter(", "export function matchFilter("],
]);
