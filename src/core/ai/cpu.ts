// CPU AI。ゲーム状態を見て合法なアクションを1つ返す（1回の呼び出しで1手）。
import type { CardRegistry } from '../cards/registry';
import { playFace } from '../cards/types';
import { applyAction } from '../engine/engine';
import { getLegalActions } from '../engine/legal';
import { battleCards, blockersFor, breakerCount, def, power } from '../engine/queries';
import { other, type Action, type GameState, type PlayerId } from '../engine/types';

export type Difficulty = 'easy' | 'normal' | 'hard' | 'expert';

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'EASY：基本的な合法行動',
  normal: 'NORMAL：盤面とマナを考慮',
  hard: 'HARD：攻守の状況を考慮',
  expert: 'EXPERT：先読みで最善手・打点計算でとどめを狙う',
};

/** CPU が今取るべきアクション。何もすることがなければ null */
export function chooseAction(state: GameState, reg: CardRegistry, me: PlayerId, level: Difficulty, rand: () => number = Math.random): Action | null {
  if (state.gameOverReason !== null) return null;
  const p = state.pending;
  if (p) return p.player === me ? respond(state, reg, me, level, rand) : null;
  if (state.activePlayer !== me) return null;
  const legal = getLegalActions(state, reg, me);
  if (legal.length === 0) return null;
  return level === 'easy' ? easyTurn(legal, rand) : smartTurn(state, reg, me, legal, level);
}

function pick<T>(xs: T[], rand: () => number): T {
  return xs[Math.floor(rand() * xs.length)];
}

// ─────────────── 選択への応答 ───────────────
function respond(state: GameState, reg: CardRegistry, me: PlayerId, level: Difficulty, rand: () => number): Action {
  const p = state.pending!;
  if (p.kind === 'confirm') return { type: 'RESPOND', player: me, accept: p.avoid ? false : level === 'easy' ? rand() < 0.8 : true };
  // 自動処理できない能力は CPU には処理できないので、そのまま進める（ログには残る）
  if (p.kind === 'manualStep') return { type: 'RESPOND', player: me, accept: true };

  if (p.kind === 'block') {
    const atk = p.attacker;
    const ap = power(state, reg, atk);
    const shields = state.players[me].zones.shield.length;
    const attackingMe = state.combat?.target.kind === 'player';
    if (level === 'easy') return { type: 'RESPOND', player: me, selected: rand() < 0.5 ? [pick(p.blockers, rand)] : [] };
    const byPower = [...p.blockers].sort((a, b) => power(state, reg, b) - power(state, reg, a));
    const winner = byPower.find((b) => power(state, reg, b) > ap);
    const lethal = attackingMe && shields === 0;
    const dangerous = attackingMe && (breakerCount(state, reg, atk) >= 2 || shields <= 2);
    if (winner) return { type: 'RESPOND', player: me, selected: [winner] };
    if (lethal || (level !== 'normal' && dangerous)) {
      // 負けるブロックでも、一番安いブロッカーで止める
      const cheapest = [...p.blockers].sort((a, b) => def(state, reg, a).cost - def(state, reg, b).cost)[0];
      return { type: 'RESPOND', player: me, selected: [cheapest] };
    }
    return { type: 'RESPOND', player: me, selected: [] };
  }

  if (p.kind === 'chooseMode') {
    // S・トリガーの面選択は「使う」側、モード選択は先頭（EASY はランダム）
    // バズレンダの追加の支払いは、払えるだけ払う（選択肢は回数の少ない順）
    // 「プレイヤーを1人選ぶ（墓地を山札の下へ）」：墓地の多いほう（同じなら相手）。置いた枚数がその後の効果の数になる
    const graves = p.prompt.includes('プレイヤーを1人選ぶ') ? p.options.map((o) => Number(o.match(/墓地(\d+)枚/)?.[1] ?? 0)) : null;
    const i =
      level === 'easy' || p.prompt.includes('ジャンケン') ? Math.floor(rand() * p.options.length) : p.prompt.includes('バズレンダ') ? p.options.length - 1 : graves?.length === 2 ? (graves[1] >= graves[0] ? 1 : 0) : 0;
    return { type: 'RESPOND', player: me, selected: [String(i)] };
  }

  // selectCards
  if (level === 'easy') {
    const shuffled = [...p.candidates].sort(() => rand() - 0.5);
    const n = p.min + Math.floor(rand() * (p.max - p.min + 1));
    return { type: 'RESPOND', player: me, selected: shuffled.slice(0, n) };
  }
  const value = (iid: string) => {
    const inst = state.cards[iid];
    const d = def(state, reg, iid);
    // 裏向きのシールドや相手の手札は中身を見ない
    if ((inst.zone === 'shield' && !inst.faceUp) || (inst.zone === 'hand' && inst.owner !== me)) return 1;
    return inst.zone === 'battle' ? power(state, reg, iid) / 1000 + d.cost : d.cost;
  };
  // 得になる度合い：不利な効果は相手の強いカード・自分の弱いカードを、有利な効果はその逆を選ぶ
  const gain = (iid: string) => {
    const mine = state.cards[iid].owner === me;
    const v = value(iid);
    return p.harmful ? (mine ? -v : v) : mine ? v : -v;
  };
  const ordered = [...p.candidates].sort((a, b) => gain(b) - gain(a));
  const good = ordered.filter((c) => gain(c) > 0).length;
  const n = Math.max(p.min, Math.min(p.max, good));
  return { type: 'RESPOND', player: me, selected: ordered.slice(0, n) };
}

// ─────────────── 自分のターン ───────────────
/** ターンを終える。「可能なら攻撃する」クリーチャーがいて終われない時は、攻撃フェイズへ進むか攻撃する */
function endTurn(legal: Action[]): Action {
  return legal.find((a) => a.type === 'END_TURN') ?? legal.find((a) => a.type === 'NEXT_PHASE') ?? legal.find((a) => a.type === 'ATTACK')!;
}

function easyTurn(legal: Action[], rand: () => number): Action {
  const charge = legal.filter((a) => a.type === 'CHARGE_MANA');
  if (charge.length) return pick(charge, rand);
  const play = legal.filter((a) => a.type === 'PLAY_CARD');
  if (play.length && rand() < 0.8) return pick(play, rand);
  const atk = legal.filter((a) => a.type === 'ATTACK');
  if (atk.length && rand() < 0.7) return pick(atk, rand);
  return endTurn(legal);
}

function smartTurn(state: GameState, reg: CardRegistry, me: PlayerId, legal: Action[], level: Difficulty): Action {
  const P = state.players[me];
  const opp = other(me);

  // 1) マナチャージ
  const charges = legal.filter((a): a is Extract<Action, { type: 'CHARGE_MANA' }> => a.type === 'CHARGE_MANA');
  if (charges.length) {
    const manaCivs = new Set(P.zones.mana.flatMap((m) => def(state, reg, m).civilizations));
    const manaCount = P.zones.mana.length;
    const score = (iid: string) => {
      const d = def(state, reg, iid);
      let s = 0;
      if (d.civilizations.some((c) => !manaCivs.has(c))) s += 3; // 文明を揃える
      if (d.cost > manaCount + 3) s += 2; // 当分使えない高コスト
      if (d.cost === manaCount + 1) s -= 3; // 次に使える札は残す
      if (d.keywords?.shieldTrigger) s -= 1;
      return s;
    };
    // マナが十分なら手札を温存（HARD のみ）
    if (!(level !== 'normal' && manaCount >= 7 && P.zones.hand.length <= 2)) {
      const best = [...charges].sort((a, b) => score(b.iid) - score(a.iid))[0];
      return best;
    }
  }

  // 2) 召喚・呪文：コストの高いものから
  const plays = legal.filter((a): a is Extract<Action, { type: 'PLAY_CARD' }> => a.type === 'PLAY_CARD');
  if (plays.length) {
    const cost = (a: (typeof plays)[number]) => playFace(def(state, reg, a.iid), a.side ?? 'main').cost;
    const useful = plays.filter((a) => isUsefulPlay(state, reg, me, a.iid, a.side ?? 'main'));
    if (level === 'expert') {
      const best = bestBySimulation(state, reg, me, useful);
      if (best) return best;
    }
    const best = useful.sort((a, b) => cost(b) - cost(a))[0];
    if (best) return best;
  }

  // 3) 攻撃
  const attacks = legal.filter((a): a is Extract<Action, { type: 'ATTACK' }> => a.type === 'ATTACK');
  const oppShields = state.players[opp].zones.shield.length;
  for (const a of attacks) {
    // とどめを刺せるならプレイヤーへ
    if (a.target.kind === 'player' && oppShields === 0 && blockersFor(state, reg, opp, a.attacker).length === 0) return a;
  }
  if (level === 'expert') {
    const lethal = lethalAttack(state, reg, me, attacks);
    if (lethal) return lethal;
  }
  const creatureHits = attacks.filter((a) => a.target.kind === 'creature' && power(state, reg, a.attacker) + (def(state, reg, a.attacker).keywords?.powerAttacker ?? 0) > power(state, reg, (a.target as { iid: string }).iid));
  if (creatureHits.length) {
    return creatureHits.sort((a, b) => power(state, reg, (b.target as { iid: string }).iid) - power(state, reg, (a.target as { iid: string }).iid))[0];
  }
  const playerHits = attacks.filter((a) => a.target.kind === 'player');
  for (const a of playerHits) {
    const blockers = blockersFor(state, reg, opp, a.attacker);
    const myPower = power(state, reg, a.attacker) + (def(state, reg, a.attacker).keywords?.powerAttacker ?? 0);
    const safe = blockers.every((b) => power(state, reg, b) < myPower);
    if (level !== 'normal') {
      // 相手の反撃が怖い時はブロッカー持ちを残す
      const oppAttackers = battleCards(state, reg, opp).length;
      if (def(state, reg, a.attacker).keywords?.blocker && oppAttackers >= 2 && P.zones.shield.length <= 2) continue;
    }
    if (safe || blockers.length === 0) return a;
  }
  return endTurn(legal);
}

/** 対象がいない除去呪文などを無駄撃ちしない */
function isUsefulPlay(state: GameState, reg: CardRegistry, me: PlayerId, iid: string, side: 'main' | 'twin'): boolean {
  const face = playFace(def(state, reg, iid), side);
  if (face.type !== 'spell') return true;
  const oppBattle = battleCards(state, reg, other(me)).length;
  const needsOppCreature = face.abilities.some((ab) =>
    ab.effects.some((e) => 'target' in e && typeof e.target === 'object' && e.target.zone === 'battle' && e.target.owner !== 'self'),
  );
  if (needsOppCreature && oppBattle === 0) return false;
  return true;
}

// ─────────────── EXPERT：先読み ───────────────
/** 盤面の点数（自分視点）。勝敗は最優先 */
function evaluate(state: GameState, reg: CardRegistry, me: PlayerId): number {
  if (state.gameOverReason !== null) return state.winner === me ? 1e6 : state.winner === null ? 0 : -1e6;
  const side = (pl: PlayerId) => {
    const z = state.players[pl].zones;
    const bf = battleCards(state, reg, pl);
    const bfScore = bf.reduce((t, c) => t + 2 + power(state, reg, c) / 2000 + breakerCount(state, reg, c) * 1.5 + (def(state, reg, c).keywords?.blocker ? 1.5 : 0), 0);
    return z.shield.length * 4 + bfScore + z.mana.length * 1.2 + z.hand.length * 1.0;
  };
  return side(me) - side(other(me));
}

/** 選択待ちを HARD の判断で解決し切った盤面 */
function settle(state: GameState, reg: CardRegistry): GameState {
  let s = state;
  for (let i = 0; i < 60 && s.pending && s.gameOverReason === null; i++) {
    const a = chooseAction(s, reg, s.pending.player, 'hard', () => 0.5);
    if (!a) break;
    const r = applyAction(s, a, reg);
    if (r.error) break;
    s = r.state;
  }
  return s;
}

/** 各手を実際に動かしてみて、一番点数が上がる手（何もしないより良い時だけ） */
function bestBySimulation<A extends Action>(state: GameState, reg: CardRegistry, me: PlayerId, cands: A[]): A | null {
  let best: A | null = null;
  let bestScore = evaluate(state, reg, me);
  for (const a of cands) {
    try {
      const r = applyAction(state, a, reg);
      if (r.error) continue;
      const sc = evaluate(settle(r.state, reg), reg, me);
      if (sc > bestScore) {
        bestScore = sc;
        best = a;
      }
    } catch {
      /* 先読みで失敗した手は候補から外す */
    }
  }
  return best;
}

/** 打点が足りる（ブロッカー数も見込む）なら、打点の大きい順にプレイヤーへ攻撃する */
function lethalAttack(state: GameState, reg: CardRegistry, me: PlayerId, attacks: Extract<Action, { type: 'ATTACK' }>[]): Action | null {
  const opp = other(me);
  const toPlayer = attacks.filter((a) => a.target.kind === 'player');
  if (!toPlayer.length) return null;
  const attackers = [...new Set(toPlayer.map((a) => a.attacker))];
  const blockers = new Set(attackers.flatMap((a) => blockersFor(state, reg, opp, a))).size;
  const breaks = attackers.map((a) => breakerCount(state, reg, a)).sort((x, y) => y - x);
  // ブロッカーは打点の大きいアタッカーを止めると見込む
  const through = breaks.slice(blockers);
  const shields = state.players[opp].zones.shield.length;
  // シールドを割り切って、最後の1体がとどめを刺せるか
  if (through.length < 1 || through.slice(0, -1).reduce((t, b) => t + b, 0) < shields) return null;
  return [...toPlayer].sort((a, b) => breakerCount(state, reg, b.attacker) - breakerCount(state, reg, a.attacker))[0];
}
