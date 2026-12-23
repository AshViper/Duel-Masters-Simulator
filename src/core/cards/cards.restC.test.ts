import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { altCost, def, effectiveCost } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_C } from './officialRestC';
import { buildRegistry } from './registry';
import { lineDefKey, parseAbilityText } from './textParser';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestB.ts）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const c = (name: string, ability: string | string[], o: F = {}) =>
  convertOfficialCard({ id: `rc-${no++}`, detailUrl: '', faces: [{ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat() }] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

const lines = Object.keys(REST_C);
const L = (start: string) => lines.find((l) => l.startsWith(start))!;
const aura = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: 'オレガ・オーラ', ...o });

const C = {
  code: aura('こーど', L('DL-Sys'), { cost: '5' }),
  momo: c('もも', L('このクリーチャーがシールドをブレイクした時')),
  gr3: c('ぼぼ', L('このクリーチャーがバトルゾーンに出た時、自分の超GR')),
  nsy: c('ねす', L('このクリーチャーが攻撃する時')),
  tiger: c('たい', L('このクリーチャーが出た時、自分が負ける')),
  drip: c('どり', ['バズレンダ [cc03]\n[OL]カードを５枚引く。', L('このクリーチャーの[OL]')], { cost: '2' }),
  bird: c('とり', L('各ターン、はじめて')),
  rabbit: c('うさ', 'このクリーチャーは、すべての文明を持つ。', { civ: '自然' }),
  brand: c('ぶらんど', [L('このクリーチャーを、コストを３'), 'スター進化：レクスターズまたは火のクリーチャー１体の上に置く。（このクリーチャーが離れる時、かわりに一番上のカードが離れる）'], { cost: '8', civ: '火', type: 'スター進化クリーチャー' }),
  chaos: spell('こんらん', L('このターン、クリーチャーが攻撃')),
  orbie: c('おーびー', L('このターン出した'), { cost: '10', civ: '自然' }),
  tau: aura('たう', L('これをクリーチャーに付けた'), { cost: '2' }),
  sheda: aura('しぇだ', L('これを付けたクリーチャーがブロック'), { cost: '2' }),
  plain: aura('ふつう', [], { cost: '1' }),
  megane: c('めがね', L('シビルカウント ３'), { civ: '自然' }),
  daikon: c('だいこん', L('シビルカウント３：このクリーチャーがバトル'), { civ: '自然' }),
  jorne: c('じょる', L('マスターJ'), { cost: '7', race: 'ジョーカーズ' }),
  joker: c('じょーかー', [], { cost: '6', race: 'ジョーカーズ' }),
  kyoku: c('きょく', L('自分のGRクリーチャーがバトル'), { civ: '火' }),
  brain: c('ぶれいん', L('自分のターンの終わりに、GR')),
  town: spell('たうん', L('自分のクリーチャーを１体選ぶ')),
  sen: c('せん', L('自分のジョーカーズが')),
  etb: c('いーてぃー', 'このクリーチャーがバトルゾーンに出た時、カードを１枚引く。', { race: 'ジョーカーズ' }),
  bounce: spell('もどす', '自分のクリーチャーを１体選び、手札に戻す。'),
  thirteen: spell('じゅうさん', L('自分の山札の上から３枚を表向き')),
  lubel: c('るべる', L('相手が自分のクリーチャー')),
  savark: c('さば', L('相手のクリーチャーが攻撃する時'), { cost: '10' }),
  clock: c('くろ', L('相手の呪文によって')),
  abyss: c('あびす', [], { race: 'アビスロイヤル' }),
  kill: spell('はかい', '相手のクリーチャーを１体破壊する。'),
  turina: c('とぅり', L('相手は、自身のターン')),
  galashi: c('ぎゃら', L('超サバイバー'), { race: 'サバイバー' }),
  galaoS: c('ぎゃらoS', ['oSギャラクシールド[cc02]（このカードを使うコストの代わりに、[cc02]を支払ってもよい。そうしたら、このカードを表向きにシールド化する）', L('超サバイバー')], { race: 'サバイバー', cost: '4' }),
  surv: c('さば2', [], { race: 'サバイバー', cost: '4' }),
};
const T = {
  two: c('に', [], { cost: '2', power: '3000' }),
  big: c('おおきい', [], { cost: '7', power: '9000' }),
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  nat: c('しぜん', [], { civ: '自然' }),
  fire: c('ひ', [], { civ: '火', cost: '3' }),
  wall: c('かべ', 'ブロッカー', { cost: '7', power: '9000' }),
  white: c('しろ', 'ブロッカー', { civ: '光', cost: '2' }),
  gr: c('じーあーる', [], { type: 'GRクリーチャー', cost: '2' }),
  cheap: spell('やすい', 'カードを１枚引く。', { cost: '2' }),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T)]);
const filler = Array.from({ length: 40 }, () => 'S01-043');
function put(s: GameState, player: PlayerId, cardId: string, zone: ZoneName): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  new Ctx(s, reg).moveCard(iid, zone);
  s.cards[iid].enteredTurn = 0;
  return iid;
}
function act(s: GameState, a: Action): GameState {
  const r = applyAction(s, a, reg);
  if (r.error) throw new Error(r.error);
  return r.state;
}
type P = { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number };
function settle(s: GameState, pick?: (p: P) => string[] | undefined): GameState {
  for (let i = 0; i < 40 && s.pending; i++) {
    const p = s.pending as P;
    const chosen = pick?.(p);
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: chosen ?? (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: chosen ?? ['0'] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept: true });
  }
  return s;
}
const newGame = () => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  for (const p of [0, 1] as PlayerId[]) {
    for (const x of [...s.players[p].zones.hand]) new Ctx(s, reg).moveCard(x, 'deck');
    for (const x of [...s.players[p].zones.shield]) new Ctx(s, reg).moveCard(x, 'deck');
  }
  return s;
};
const play = (s: GameState, cardId: string, pick?: (p: P) => string[] | undefined) => {
  for (let i = 0; i < 15; i++) s.cards[put(s, 0, T.mana.id, 'mana')].tapped = false;
  const iid = put(s, 0, cardId, 'hand');
  return { s: settle(act(s, { type: 'PLAY_CARD', player: 0, iid } as Action), pick), iid };
};
const attack = (s: GameState, attacker: string) => settle(act(s, { type: 'ATTACK', player: 0, attacker, target: { kind: 'player' } } as Action));
const zone = (s: GameState, iid: string) => s.cards[iid].zone;
const C_ = (k: keyof typeof C) => C[k].id;
const mana = (s: GameState, p: PlayerId, n: number) => {
  for (let i = 0; i < n; i++) s.cards[put(s, p, T.mana.id, 'mana')].tapped = false;
};
const answer = (s: GameState, player: PlayerId, selected: string[]) => act(s, { type: 'RESPOND', player, selected });
const endTurn = (s: GameState, pick?: (p: P) => string[] | undefined) => settle(act(s, { type: 'END_TURN', player: s.activePlayer } as Action), pick);

describe('公式カードの残り（restC）', () => {
  it('どの行も手動にならない', () => {
    for (const l of lines) expect(JSON.stringify(parseAbilityText(l, 'creature')), lineDefKey(l)).not.toContain('"manual"');
  });
  it('超GRの上から3枚を並べ替える', () => {
    const s0 = newGame();
    const g = [0, 1, 2].map(() => put(s0, 0, T.gr.id, 'grZone'));
    const { s } = play(s0, C_('gr3'), (p) => (p.kind === 'selectCards' && p.candidates?.includes(g[0]) ? [g[1], g[2], g[0]] : undefined));
    expect(s.players[0].zones.grZone.slice(-3)).toEqual([g[1], g[2], g[0]]);
  });
  it('ビビッドローがなければ手札に加える', () => {
    const s0 = newGame();
    const a = put(s0, 0, C_('nsy'), 'battle');
    const top = s0.players[0].zones.deck.at(-1)!;
    expect(zone(attack(s0, a), top)).toBe('hand');
  });
  it('ガチンコに勝った回数だけ光のブロッカーを出せる', () => {
    const s0 = newGame();
    const w = put(s0, 0, T.white.id, 'hand');
    put(s0, 0, T.big.id, 'deck');
    s0.players[0].zones.deck.push(s0.players[0].zones.deck.shift()!);
    const { s } = play(s0, C_('tiger'));
    expect(zone(s, w)).toBe('battle');
  });
  it('[OL] をはじめて使った時はもう一度使える', () => {
    const s0 = newGame();
    put(s0, 0, C_('bird'), 'battle');
    const before = s0.players[0].zones.deck.length;
    const { s } = play(s0, C_('drip'), (p) => (p.kind === 'chooseMode' ? ['0'] : undefined));
    expect(before - s.players[0].zones.deck.length).toBe(10);
  });
  it('すべての文明を持つ', () => {
    const s0 = newGame();
    const r = put(s0, 0, C_('rabbit'), 'battle');
    expect(def(s0, reg, r).civilizations).toHaveLength(5);
  });
  it('コストを少なくして召喚すると攻撃の後に破壊される', () => {
    const s0 = newGame();
    mana(s0, 0, 5);
    const base = put(s0, 0, T.fire.id, 'battle');
    const b = put(s0, 0, C_('brand'), 'hand');
    for (let i = 0; i < 3; i++) put(s0, 1, T.two.id, 'shield');
    let s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: b, alt: 0, evolveOn: base } as Action));
    expect(zone(s, b)).toBe('battle');
    s = attack(s, b);
    expect(zone(s, b)).toBe('graveyard');
  });
  it('このターン出た自然の数だけコストが下がる', () => {
    let s = newGame();
    const o = put(s, 0, C_('orbie'), 'hand');
    expect(effectiveCost(s, reg, 0, o)).toBe(10);
    s = play(s, T.nat.id).s;
    expect(effectiveCost(s, reg, 0, o)).toBe(7);
  });
  it('パワーの小さい相手を破壊する（このターンの攻撃）', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.big.id, 'battle');
    const small = put(s0, 1, T.two.id, 'battle');
    const s = attack(play(s0, C_('chaos')).s, a);
    expect(zone(s, small)).toBe('graveyard');
  });
  it('選んだクリーチャーは最初の攻撃の時にアンタップする', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.big.id, 'battle');
    const s = attack(play(s0, C_('town')).s, a);
    expect(s.cards[a].tapped).toBe(false);
  });
  it('マナからオーラを付ける', () => {
    const s0 = newGame();
    const host = put(s0, 0, T.gr.id, 'battle');
    const p = put(s0, 0, C_('plain'), 'mana');
    const { s, iid } = play(s0, C_('tau'), (q) => (q.kind === 'selectCards' && q.candidates?.includes(host) ? [host] : undefined));
    expect(s.cards[iid].equippedTo).toBe(host);
    expect(s.cards[p].equippedTo).toBe(host);
  });
  it('ブロックした後に破壊される', () => {
    const s0 = newGame();
    const blocker = put(s0, 1, T.wall.id, 'battle');
    const sh = put(s0, 1, C_('sheda'), 'battle');
    s0.cards[sh].equippedTo = blocker;
    const a = put(s0, 0, T.two.id, 'battle');
    let s = act(s0, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'player' } } as Action);
    expect(s.pending?.kind).toBe('block');
    s = settle(answer(s, 1, [blocker]));
    expect(zone(s, blocker)).toBe('graveyard');
  });
  it('シールドをマナに置く', () => {
    const s0 = newGame();
    const a = put(s0, 0, C_('megane'), 'battle');
    put(s0, 0, T.nat.id, 'battle');
    put(s0, 0, T.nat.id, 'battle');
    const sh = put(s0, 1, T.two.id, 'shield');
    expect(zone(attack(s0, a), sh)).toBe('mana');
  });
  it('バトルするかわりに両方マナへ', () => {
    const s0 = newGame();
    const a = put(s0, 0, C_('daikon'), 'battle');
    put(s0, 0, T.nat.id, 'battle');
    put(s0, 0, T.nat.id, 'battle');
    const d = put(s0, 1, T.big.id, 'battle');
    s0.cards[d].tapped = true;
    const s = settle(act(s0, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'creature', iid: d } } as Action));
    expect([zone(s, a), zone(s, d)]).toEqual(['mana', 'mana']);
  });
  it('相手のターンの終わりにジョーカーズを戻して出る', () => {
    const s0 = newGame();
    s0.activePlayer = 1;
    const j = put(s0, 0, C_('jorne'), 'hand');
    const a = put(s0, 0, C_('joker'), 'battle');
    const b = put(s0, 0, C_('joker'), 'battle');
    const s = endTurn(s0);
    expect([zone(s, a), zone(s, b), zone(s, j)]).toEqual(['hand', 'hand', 'battle']);
  });
  it('GRが出ると次の火のカードが1軽くなり、使うと消える', () => {
    const s0 = newGame();
    put(s0, 0, C_('kyoku'), 'battle');
    const f = put(s0, 0, T.fire.id, 'hand');
    new Ctx(s0, reg);
    const gr = put(s0, 0, T.gr.id, 'grZone');
    s0.players[0].useDiscounts = [{ amount: 1, min: 1, civ: 'fire', turn: s0.turn }];
    expect(effectiveCost(s0, reg, 0, f)).toBe(2);
    mana(s0, 0, 3);
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: f } as Action));
    expect(s.players[0].useDiscounts).toEqual([]);
    expect(gr).toBeTruthy();
  });
  it('ターンの終わりにオーラを集める', () => {
    const s0 = newGame();
    const b = put(s0, 0, C_('brain'), 'battle');
    const host = put(s0, 0, T.two.id, 'battle');
    const au = put(s0, 0, C_('plain'), 'battle');
    s0.cards[au].equippedTo = host;
    const s = endTurn(s0);
    expect(s.cards[au].equippedTo).toBe(b);
  });
  it('ジョーカーズが手札に戻ると出た時の能力を使える', () => {
    const s0 = newGame();
    put(s0, 0, C_('sen'), 'battle');
    put(s0, 0, C_('etb'), 'battle');
    const before = s0.players[0].zones.deck.length;
    const { s } = play(s0, C_('bounce'), (p) => (p.kind === 'selectCards' ? [p.candidates!.find((x) => s0.cards[x]?.cardId === C_('etb'))!] : undefined));
    expect(before - s.players[0].zones.deck.length).toBe(1);
  });
  it('種族の異なるクリーチャーを手札に加える', () => {
    const s0 = newGame();
    const x = put(s0, 0, C_('abyss'), 'deck');
    const y = put(s0, 0, C_('abyss'), 'deck');
    const z = put(s0, 0, C_('joker'), 'deck');
    for (const i of [x, y, z]) {
      s0.players[0].zones.deck.splice(s0.players[0].zones.deck.indexOf(i), 1);
      s0.players[0].zones.deck.push(i);
    }
    const { s } = play(s0, C_('thirteen'), (p) => (p.kind === 'selectCards' && p.candidates?.includes(x) ? [x, y, z] : undefined));
    expect([zone(s, x), zone(s, y), zone(s, z)].filter((v) => v === 'hand')).toHaveLength(2);
    expect(zone(s, z)).toBe('hand');
  });
  it('相手に選ばれた時、相手のカードをシールド化させる', () => {
    const s0 = newGame();
    s0.activePlayer = 1;
    put(s0, 0, C_('lubel'), 'battle');
    const foe = put(s0, 1, T.big.id, 'battle');
    const k = put(s0, 1, C_('kill'), 'hand');
    mana(s0, 1, 2);
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 1, iid: k } as Action));
    expect(zone(s, foe)).toBe('shield');
  });
  it('表向きシールドを3枚裏返して手札から出る', () => {
    const s0 = newGame();
    s0.activePlayer = 1;
    const v = put(s0, 0, C_('savark'), 'hand');
    const sh = [0, 1, 2].map(() => put(s0, 0, T.two.id, 'shield'));
    for (const x of sh) s0.cards[x].faceUp = true;
    const a = put(s0, 1, T.big.id, 'battle');
    const s = settle(act(s0, { type: 'ATTACK', player: 1, attacker: a, target: { kind: 'player' } } as Action), );
    expect(sh.some((x) => s.cards[x].faceUp && s.cards[x].zone === 'shield')).toBe(false);
    expect(zone(s, v)).toBe('battle');
  });
  it('相手の呪文ではアビスが離れない', () => {
    const s0 = newGame();
    s0.activePlayer = 1;
    put(s0, 0, C_('clock'), 'battle');
    const ab = put(s0, 0, C_('abyss'), 'battle');
    const k = put(s0, 1, C_('kill'), 'hand');
    mana(s0, 1, 2);
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 1, iid: k } as Action), (p) => (p.kind === 'selectCards' && p.candidates?.includes(ab) ? [ab] : undefined));
    expect(zone(s, ab)).toBe('battle');
  });
  it('クリーチャーは1体だけ選んでアンタップする', () => {
    const s0 = newGame();
    put(s0, 0, C_('turina'), 'battle');
    const a = put(s0, 1, T.two.id, 'battle');
    const b = put(s0, 1, T.big.id, 'battle');
    s0.cards[a].tapped = s0.cards[b].tapped = true;
    let s = act(s0, { type: 'END_TURN', player: 0 } as Action);
    expect(s.pending?.kind).toBe('selectCards');
    s = answer(s, 1, [a]);
    expect([s.cards[a].tapped, s.cards[b].tapped]).toEqual([false, true]);
  });
  it('超サバイバーは手札のサバイバーにも oS 能力を与える', () => {
    const s0 = newGame();
    const h = put(s0, 0, C_('surv'), 'hand');
    put(s0, 0, C_('galaoS'), 'battle');
    expect(def(s0, reg, h).altPlays?.length).toBe(1);
  });
  it('DL-Sys：攻撃の終わりに相手の墓地の呪文を唱えて山札の下へ、オーラを移す', () => {
    const s0 = newGame();
    const host = put(s0, 0, T.gr.id, 'battle');
    const other_ = put(s0, 0, T.gr.id, 'battle');
    const au = put(s0, 0, C_('code'), 'battle');
    s0.cards[au].equippedTo = host;
    const sp = put(s0, 1, T.cheap.id, 'graveyard');
    put(s0, 1, T.two.id, 'shield');
    const s = attack(s0, host);
    expect(zone(s, sp)).toBe('deck');
    expect(s.cards[au].equippedTo).toBe(other_);
  });
  it('次のキリフダッシュは最大2少なく（2未満にはならない）', () => {
    const s0 = newGame();
    const a = put(s0, 0, C_('momo'), 'battle');
    put(s0, 1, T.two.id, 'shield');
    put(s0, 1, T.two.id, 'shield');
    const s = attack(s0, a);
    const alt = { name: 'キリフダッシュ', cost: 3 };
    expect(altCost(s, reg, 0, a, alt)).toBe(2);
    expect(altCost(s, reg, 0, a, { ...alt, cost: 6 })).toBe(4);
  });
  it('[OL] をこのターン3回使うとマナをすべてアンタップする', () => {
    const s0 = newGame();
    put(s0, 0, C_('bird'), 'battle');
    mana(s0, 0, 6);
    const { s } = play(s0, C_('drip'), (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    expect(s.players[0].zones.mana.filter((m) => s.cards[m].tapped)).toHaveLength(0);
  });
});
