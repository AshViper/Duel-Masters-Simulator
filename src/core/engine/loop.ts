// ループ証明：1周分の操作を記録し、もう1周同じ操作ができて増減が同じなら、相手の承認を得て指定回数くり返す
import { other, type Action, type GameState, type LoopStep, type PlayerId } from './types';

type Apply = (s: GameState, a: Action) => { state: GameState; error?: string };

/** shortcut: 1回ずつ本当に処理するので上限を置く。足りなければ増減の掛け算で反映する */
export const LOOP_MAX = 1000;

const ZONE_LABEL: Record<string, string> = { deck: '山札', hand: '手札', mana: 'マナ', shield: 'シールド', battle: 'バトルゾーン', graveyard: '墓地' };

function counts(s: GameState): Record<string, number> {
  const c: Record<string, number> = { 待機中の能力: s.waiting?.length ?? 0 };
  for (const p of s.players) for (const [zone, ids] of Object.entries(p.zones)) c[`${p.name}の${ZONE_LABEL[zone] ?? zone}`] = ids.length;
  return c;
}

function diff(from: Record<string, number>, to: Record<string, number>): string[] {
  return Object.keys({ ...from, ...to })
    .map((k) => [k, (to[k] ?? 0) - (from[k] ?? 0)] as const)
    .filter(([, n]) => n !== 0)
    .map(([k, n]) => `${k} ${n > 0 ? '+' : ''}${n}`);
}

/** 操作が指しているカードの、その時点の姿 */
function stepOf(s: GameState, action: Action): LoopStep {
  const refs: LoopStep['refs'] = {};
  JSON.stringify(action, (_, v) => {
    const c = typeof v === 'string' ? s.cards[v] : undefined;
    if (c) refs[v] = { cardId: c.cardId, owner: c.owner, zone: c.zone, tapped: c.tapped };
    return v;
  });
  return { action, refs };
}

/** 記録したカードが同じ場所になければ、同じ場所の同名カードに読み替える（交互に出るサガなど） */
function retarget(s: GameState, { action, refs }: LoopStep): Action {
  const used = new Set<string>();
  return JSON.parse(JSON.stringify(action), (_, v) => {
    const r = typeof v === 'string' ? refs[v] : undefined;
    if (!r) return v;
    const same = (id: string) => {
      const c = s.cards[id];
      return !used.has(id) && c?.cardId === r.cardId && c.zone === r.zone && c.tapped === r.tapped;
    };
    const id = same(v) ? v : ((s.players[r.owner].zones[r.zone] ?? []).find(same) ?? v);
    used.add(id);
    return id;
  });
}

/** 記録した1周を盤面に行う。どこかでできなければ null */
function cycle(s: GameState, steps: LoopStep[], apply: Apply): GameState | null {
  for (const step of steps) {
    const r = apply(s, retarget(s, step));
    if (r.error) return null;
    s = r.state;
  }
  return s;
}

const note = (s: GameState, player: PlayerId, text: string): GameState => ({ ...s, log: [...s.log, { turn: s.turn, player, text }], lastEvents: [] });

function run(state: GameState, apply: Apply): GameState {
  const { loop, ...rest } = state;
  const { player, steps, proposal } = loop!;
  let s: GameState = rest;
  let done = 0;
  while (done < proposal!.count && s.gameOverReason === null) {
    // 周ごとのログは残さない（回数が多いと盤面が重くなる）
    const next = cycle({ ...s, log: [] }, steps, apply);
    if (!next) break;
    s = { ...next, log: next.gameOverReason === null ? s.log : [...s.log, ...next.log] };
    done++;
  }
  const short = done < proposal!.count ? `（指定は${proposal!.count}回。これ以上は続けられません）` : '';
  return note(s, player, `ループ証明：${done}回くり返しました${short}`);
}

export function applyLoop(state: GameState, a: Action, apply: Apply): { state: GameState; error?: string } {
  const loop = state.loop;
  const fail = (error: string) => ({ state, error });

  if (a.type === 'LOOP_START') {
    if (state.gameOverReason !== null) return fail('対戦は終わっています');
    if (loop) return fail('すでにループを記録しています');
    if (a.player !== state.activePlayer) return fail('ループ証明は自分のターンに行います');
    return { state: note({ ...state, loop: { player: a.player, base: counts(state), steps: [] } }, a.player, 'ループ証明：1周分の記録を始めました') };
  }
  if (a.type === 'LOOP_CANCEL') {
    if (!loop) return fail('ループを記録していません');
    if (a.player !== loop.player) return fail('相手のループは取り消せません');
    return { state: note({ ...state, loop: undefined }, a.player, 'ループ証明：取りやめました') };
  }
  if (a.type === 'LOOP_PROVE') {
    if (!loop || a.player !== loop.player || loop.proposal) return fail('ループを記録していません');
    if (!loop.steps.length) return fail('ループ1周分の操作をしてから証明してください');
    if (!Number.isInteger(a.count) || a.count < 1 || a.count > LOOP_MAX) return fail(`回数は1〜${LOOP_MAX}で指定してください`);
    const before = counts(state);
    const delta = diff(loop.base, before);
    const again = cycle({ ...state, loop: undefined }, loop.steps, apply);
    if (!again) return fail('ループを証明できません：同じ操作をもう1周くり返せません');
    if (diff(before, counts(again)).join() !== delta.join()) return fail('ループを証明できません：1周目と2周目で増減が違います');
    const proposed = note({ ...state, loop: { ...loop, proposal: { count: a.count, delta } } }, a.player, `ループ証明：${a.count}回くり返すことを宣言（1周につき ${delta.join('、') || '増減なし'}）`);
    return { state: proposed.players[other(a.player)].isCpu ? run(proposed, apply) : proposed };
  }
  if (a.type === 'LOOP_ANSWER') {
    if (!loop?.proposal || a.player === loop.player) return fail('承認するループがありません');
    return { state: a.accept ? run(state, apply) : note({ ...state, loop: undefined }, a.player, 'ループ証明：認められませんでした') };
  }

  if (loop?.proposal && a.type !== 'CONCEDE') return fail('ループの承認を待っています');
  const r = apply(state, a);
  if (r.error || !loop) return r;
  if (a.type === 'CONCEDE') return { state: { ...r.state, loop: undefined } };
  if (a.type === 'MANUAL_LOG') return r;
  // ターンをまたぐ操作はループにしない
  if (r.state.turn !== state.turn) return { state: note({ ...r.state, loop: undefined }, loop.player, 'ループ証明：ターンが変わったので取りやめました') };
  return { state: { ...r.state, loop: { ...loop, steps: [...loop.steps, stepOf(state, a)] } } };
}
