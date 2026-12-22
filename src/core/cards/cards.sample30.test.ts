import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { activeStatics, canPlay, canPlayAlt, effectiveCost, keywords, manaNumber, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import raw from './cards.sample30.cards.json';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 例文30：手動だった能力115文（linePatterns.ts の誘発 × 本文）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { name: string; abilities: string[]; civ: string; type: string; power: string; cost: string; race: string };
const face = (f: F) => ({ ...base, ...f, civilization: f.civ });
const CARDS = (raw as { id: string; faces: F[] }[]).map((c) => convertOfficialCard({ id: c.id, detailUrl: '', faces: c.faces.map(face) } as never));
/** 「26rp1-002」のような番号で引く */
const C = (no: string) => {
  const c = CARDS.find((x) => x.id.endsWith(no));
  if (!c) throw new Error(no);
  return c;
};
let no = 0;
const mk = (f: Partial<F>) => convertOfficialCard({ id: `s30t-${no++}`, detailUrl: '', faces: [face({ name: `て${no}`, abilities: [], civ: '闇', type: 'クリーチャー', power: '1000', cost: '1', race: 'テスト', ...f })] } as never);
const T = {
  plain: mk({}),
  big: mk({ power: '13000', cost: '7' }),
  blocker: mk({ abilities: ['ブロッカー'] }),
  mana: mk({ civ: '光/水/闇/火/自然' }),
  beast: mk({ race: '超化獣', cost: '4', civ: '火' }),
  command: mk({ race: 'コマンド' }),
  spell: mk({ type: '呪文', power: '', abilities: ['カードを１枚引く。'], cost: '3' }),
  killOwn: mk({ type: '呪文', power: '', abilities: ['自分のクリーチャーを１体破壊する。'] }),
  kill: mk({ type: '呪文', power: '', abilities: ['相手のクリーチャーを１体選び、破壊する。'] }),
  revive: mk({ type: '呪文', power: '', abilities: ['クリーチャーを１体、自分の墓地から出す。'] }),
  light: mk({ civ: '光', cost: '1' }),
  drake: mk({ race: 'アーマード・ドラゴン', cost: '6', civ: '火' }),
  bird: mk({ race: 'ファイアー・バード', cost: '6', civ: '火' }),
  mecha: mk({ race: 'メカ', cost: '4' }),
  kindan: mk({ race: '魔導具', cost: '2' }),
  bounce: mk({ type: '呪文', power: '', abilities: ['相手のクリーチャーを１体選び、持ち主の手札に戻す。'] }),
  ramp1: mk({ type: '呪文', power: '', abilities: ['自分の山札の上から１枚をマナゾーンに置く。'] }),
  ramp2: mk({ type: '呪文', power: '', abilities: ['自分の山札の上から２枚をマナゾーンに置く。'] }),
  trigger: mk({ abilities: ['S・トリガー'] }),
  draw2: mk({ type: '呪文', power: '', abilities: ['カードを２枚引く。'] }),
  discard: mk({ type: '呪文', power: '', abilities: ['相手は自身の手札を１枚選び、捨てる。'] }),
};
const mk2 = { mid: mk({ power: '3000' }), six: mk({ power: '6000' }), tapFoe: mk({ type: '呪文', power: '', abilities: ['相手のクリーチャーを１体選び、タップする。'] }), cyber: mk({ race: 'サイバーロード', civ: '水' }) };
const extra = { w: mk({ power: '6000', abilities: ['W・ブレイカー'] }) };
for (const n of ['ex4-007', 'ex4-010', 'ex4-S07', 'ex4-S09', 'ex4-S11', 'ex4-S12', 'ex4-013']) C(n).psychic = { back: { ...T.big } } as never;
const reg = buildRegistry([...SAMPLE_CARDS, ...CARDS, ...Object.values(T), ...Object.values(extra), ...Object.values(mk2)]);
const filler = Array.from({ length: 40 }, () => 'S01-043');

function put(s: GameState, player: PlayerId, cardId: string, zone: ZoneName, faceUp = false): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  new Ctx(s, reg).moveCard(iid, zone);
  s.cards[iid].enteredTurn = 0;
  if (faceUp) s.cards[iid].faceUp = true;
  return iid;
}
const top = (s: GameState, player: PlayerId, cardId: string) => {
  const iid = put(s, player, cardId, 'hand');
  new Ctx(s, reg).moveCard(iid, 'deck');
  return iid;
};
function act(s: GameState, a: Action): GameState {
  const r = applyAction(s, a, reg);
  if (r.error) throw new Error(r.error);
  return r.state;
}
type P = { kind: string; player: PlayerId; candidates?: string[]; options?: string[]; min?: number; max?: number; prompt?: string };
type Pick = (p: P) => string[] | undefined;
function settle(s: GameState, pick?: Pick, accept = true): GameState {
  for (let i = 0; i < 60 && s.pending; i++) {
    const p = s.pending as P;
    const chosen = pick?.(p);
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: chosen ?? (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: chosen ?? ['0'] });
    else if (p.kind === 'block') s = act(s, { type: 'RESPOND', player: p.player, selected: chosen ?? (p as P & { blockers: string[] }).blockers.slice(0, 1) });
    else s = act(s, { type: 'RESPOND', player: p.player, accept });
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
const giveMana = (s: GameState, n = 30, player: PlayerId = 0) => {
  // 準備で置くマナは「このターンに置いた枚数」に数えない
  const put0 = s.players[player].manaPutThisTurn;
  const out = Array.from({ length: n }, () => {
    const m = put(s, player, T.mana.id, 'mana');
    s.cards[m].tapped = false;
    return m;
  });
  s.players[player].manaPutThisTurn = put0;
  return out;
};
/** 手札に置いて召喚する・唱える */
const play = (s: GameState, cardId: string, extra: Record<string, unknown> = {}, pick?: Pick) => {
  giveMana(s);
  const iid = put(s, 0, cardId, 'hand');
  return { s: settle(act(s, { type: 'PLAY_CARD', player: 0, iid, ...extra } as Action), pick), iid };
};
const attack = (s: GameState, attacker: string, pick?: Pick, player: PlayerId = 0) => settle(act(s, { type: 'ATTACK', player, attacker, target: { kind: 'player' } } as Action), pick);
const zone = (s: GameState, iid: string) => s.cards[iid].zone;
const endTurn = (s: GameState, pick?: Pick) => settle(act(s, { type: 'END_TURN', player: s.activePlayer }), pick);
const nextOwnTurn = (s: GameState, pick?: Pick) => endTurn(endTurn(s, pick), pick);
const cost = (s: GameState, iid: string) => effectiveCost(structuredClone(s), reg, s.cards[iid].owner, iid);
const size = (s: GameState, p: PlayerId, z: ZoneName) => s.players[p].zones[z].length;
const shields = (s: GameState, p: PlayerId, n: number) => Array.from({ length: n }, () => put(s, p, T.plain.id, 'shield'));
const move = (s: GameState, iid: string, to: ZoneName) => {
  new Ctx(s, reg).moveCard(iid, to);
};

describe('例文30：読み取り', () => {
  it.each(CARDS.map((c) => [c.name, c] as const))('%s は全自動で読める', (_, c) => {
    expect(c.support).toBe('full');
  });
});

describe('例文30：挙動', () => {
  it('ガチャンコ：選んだ数字と同じコストのカードを手札に', () => {
    const s0 = newGame();
    const deckTop = top(s0, 0, T.big.id);
    giveMana(s0);
    const iid = put(s0, 0, C('26ex1-N006').id, 'hand');
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid, side: 'twin' } as Action), (p) => (p.kind === 'chooseMode' ? [String(p.options!.findIndex((o) => o.includes('7')))] : undefined));
    expect(zone(s, deckTop)).toBe('hand');
  });

  it('ジョギメラゴン：攻撃先は変更されない（ブロックされない）', () => {
    const s = newGame();
    const a = put(s, 0, C('26ex1-N002').id, 'battle');
    put(s, 1, T.blocker.id, 'battle');
    expect(keywords(s, reg, a).fixedTarget).toBe(true);
    expect(attack(s, a).pending).toBeFalsy();
  });

  it('ジ・オリジナル：相手がクリーチャーを選ぶ時、かわりに自分が選ぶ', () => {
    const s = newGame();
    put(s, 0, C('26rp1-002').id, 'shield', true);
    s.activePlayer = 1;
    put(s, 0, T.plain.id, 'battle');
    put(s, 0, T.big.id, 'battle');
    giveMana(s, 30, 1);
    const sp = put(s, 1, T.kill.id, 'hand');
    const after = act(s, { type: 'PLAY_CARD', player: 1, iid: sp } as Action);
    expect(after.pending).toMatchObject({ player: 0 });
  });

  it('ザ・ラムーン：置かれた時、山札の上から2枚を裏向きで下に置く', () => {
    const { s, iid } = play(newGame(), C('26rp1-001').id);
    expect(zone(s, iid)).toBe('shield');
    expect(s.cards[iid].under).toHaveLength(2);
  });

  it('ボルバルザーク・紫電：アンタップした時、パワー2倍', () => {
    const s0 = newGame();
    const a = put(s0, 0, C('26rp1-005').id, 'battle');
    s0.cards[a].tapped = true;
    const s = nextOwnTurn(s0);
    expect(s.cards[a].powerModTurn).toBe(4000);
  });

  it('ボルメテウス・ソル：表向きのないシールドを手札に、手札1枚を表向きシールドに', () => {
    const s0 = newGame();
    shields(s0, 0, 2);
    put(s0, 0, T.plain.id, 'hand');
    const { s } = play(s0, C('26rp1-013').id);
    expect(size(s, 0, 'shield')).toBe(2);
    expect(s.players[0].zones.shield.some((i) => s.cards[i].faceUp)).toBe(true);
  });

  it('インフェルノ：破壊された時、山札の下に置いて超化獣を墓地から出す', () => {
    const s0 = newGame();
    const a = put(s0, 0, C('26rp1-017').id, 'battle');
    const b = put(s0, 0, T.beast.id, 'graveyard');
    const { s } = play(s0, T.killOwn.id, {}, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect([zone(s, a), zone(s, b)]).toEqual(['deck', 'battle']);
  });

  it('オックスチェッカー：このターン引いた枚数だけコストが下がる', () => {
    const s = newGame();
    const iid = put(s, 0, C('26ex1-N024').id, 'hand');
    const before = cost(s, iid);
    new Ctx(s, reg).draw(0, 2);
    expect(cost(s, iid)).toBe(before - 2);
  });

  it('グリデリア：墓地に置いた魔導具の数だけパワーを下げる', () => {
    const s0 = newGame();
    const foe = put(s0, 1, T.big.id, 'battle');
    top(s0, 0, C('26ex1-N019').id);
    const { s } = play(s0, C('26ex1-N019').id);
    expect(s.cards[foe].powerModTurn).toBeLessThan(0);
  });

  it('正義の記念碑：エレメントが6つ以上なら他の進化ではないエレメントをすべて破壊', () => {
    const s0 = newGame();
    const foes = Array.from({ length: 6 }, () => put(s0, 1, T.plain.id, 'battle'));
    const { s, iid } = play(s0, C('26ex1-N016').id);
    expect(zone(s, iid)).toBe('battle');
    expect(foes.map((f) => zone(s, f))).toEqual(foes.map(() => 'graveyard'));
  });

  it('インビンシブル・アポカリプス：自分のエレメントは離れず、相手のエレメントが破壊される', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.plain.id, 'battle');
    const b = put(s0, 1, T.plain.id, 'battle');
    const { s } = play(s0, C('26ex1-N011').id);
    expect([zone(s, a), zone(s, b)]).toEqual(['battle', 'graveyard']);
  });

  it('ジャオウガ：山札の下に置いた枚数以下のコストの相手を破壊', () => {
    const s0 = newGame();
    for (let i = 0; i < 7; i++) put(s0, 0, T.plain.id, 'graveyard');
    const foe = put(s0, 1, T.big.id, 'battle');
    const { s } = play(s0, C('26ex1-N012').id, {}, (p) => (p.kind === 'chooseMode' ? [String(p.options!.findIndex((o) => o.includes('自分') || o === 'A'))] : undefined));
    expect(size(s, 0, 'graveyard')).toBe(0);
    expect(zone(s, foe)).toBe('graveyard');
  });

  it('ドッコイ：破壊される時、かわりに手札かマナに置く', () => {
    const s0 = newGame();
    put(s0, 0, C('26rp1-009').id, 'battle');
    const a = put(s0, 0, T.plain.id, 'battle');
    const { s } = play(s0, T.killOwn.id, {}, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect(['hand', 'mana']).toContain(zone(s, a));
  });

  it('ミリオンベジータ：相手のエレメントは実行以外で出ない／離れる時にマナ3枚で残る', () => {
    const s0 = newGame();
    put(s0, 1, C('26rp1-S008').id, 'battle');
    const g = put(s0, 0, T.plain.id, 'graveyard');
    const { s } = play(s0, T.revive.id);
    expect(zone(s, g)).toBe('graveyard');
  });

  it('ロマネスク：自分のクリーチャーはシールド・セイバー', () => {
    const s = newGame();
    put(s, 0, C('26rp1-S010').id, 'battle');
    const a = put(s, 0, T.plain.id, 'battle');
    expect(keywords(s, reg, a).shieldSaver).toBe(true);
  });

  it('レオパルズ・ホーン：カードタイプ4つ以上ならマナの数字が2', () => {
    const s = newGame();
    put(s, 0, C('26rp1-006').id, 'battle');
    put(s, 0, T.plain.id, 'mana');
    expect(manaNumber(structuredClone(s), reg, 0)).toBe(1);
    put(s, 0, T.spell.id, 'mana');
    put(s, 0, C('26ex1-N016').id, 'mana');
    put(s, 0, C('26rp1-002').id, 'mana');
    expect(manaNumber(structuredClone(s), reg, 0)).toBe(2);
  });

  it('ディザスター：4枚を手札・マナ・墓地・山札の下へ', () => {
    const { s } = play(newGame(), C('26ex1-N025').id);
    expect([size(s, 0, 'hand'), size(s, 0, 'graveyard')]).toEqual([1, 2]);
  });

  it('ゲイルマッチ：パワー12000以上が破壊される時、かわりにこれをマナに', () => {
    const s0 = newGame();
    const g = put(s0, 0, C('26ex1-N020').id, 'battle');
    const a = put(s0, 0, T.big.id, 'battle');
    const { s } = play(s0, T.killOwn.id, {}, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect([zone(s, a), zone(s, g)]).toEqual(['battle', 'mana']);
  });

  it('呼勇気（呪文側）：マナにツインパクトがなければ3000以下を破壊', () => {
    const s0 = newGame();
    const a = put(s0, 1, T.plain.id, 'battle');
    const b = put(s0, 1, T.big.id, 'battle');
    giveMana(s0);
    const iid = put(s0, 0, C('26ex1-N010').id, 'hand');
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid, side: 'twin' } as Action));
    expect([zone(s, a), zone(s, b)]).toEqual(['graveyard', 'battle']);
  });

  it('ガルド・ライフ：+6000して相手プレイヤーを攻撃できない', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.plain.id, 'battle');
    const { s } = play(s0, C('26rp1-046').id, {}, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect(s.cards[a].powerModTurn).toBe(6000);
    expect(keywords(s, reg, a).cannotAttackPlayers).toBe(true);
  });

  it('ペガサス：攻撃する時、山札の上のコスト3以下を出す', () => {
    const s0 = newGame();
    const a = put(s0, 0, C('26rp1-049').id, 'battle');
    const t = top(s0, 0, T.plain.id);
    const s = attack(s0, a);
    expect(zone(s, t)).toBe('battle');
  });

  it('ナーガ：相手は選ばれたクリーチャーを破壊するか山札の上に置く', () => {
    const s0 = newGame();
    const a = put(s0, 0, C('26rp1-050').id, 'battle');
    const foe = put(s0, 1, T.plain.id, 'battle');
    const s = attack(s0, a);
    expect(zone(s, foe)).toBe('graveyard');
  });

  it('バジル：ブロッカーかパワー2000以下を破壊', () => {
    const s0 = newGame();
    const foe = put(s0, 1, T.blocker.id, 'battle');
    const big = put(s0, 1, T.big.id, 'battle');
    const { s } = play(s0, C('26rp1-041').id);
    expect([zone(s, foe), zone(s, big)]).toEqual(['graveyard', 'battle']);
  });

  it('デスプルーフ：スレイヤーを与え、破壊されたらドロー', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.plain.id, 'battle');
    const { s } = play(s0, C('26rp1-037').id, {}, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect(keywords(s, reg, a).slayer).toBe(true);
    const hand = size(s, 0, 'hand');
    const { s: after } = play(s, T.killOwn.id, {}, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect(zone(after, a)).toBe('graveyard');
    expect(size(after, 0, 'hand')).toBe(hand + 2);
  });

  it('ガナストラ：ハイパーモードでなければ相手プレイヤーを攻撃できない', () => {
    const s = newGame();
    const a = put(s, 0, C('26rp1-054').id, 'battle');
    expect(keywords(s, reg, a).cannotAttackPlayers).toBe(true);
  });

  it('コットピ：ドラゴンと超化獣の召喚コストを1少なくする', () => {
    const s = newGame();
    const b = put(s, 0, T.beast.id, 'hand');
    const before = cost(s, b);
    put(s, 0, C('26rp1-069').id, 'battle');
    expect(cost(s, b)).toBe(before - 1);
  });

  it('ガルド・ブレイン：表向きシールドがあれば3少ない', () => {
    const s = newGame();
    const iid = put(s, 0, C('26rp1-060').id, 'hand');
    const before = cost(s, iid);
    put(s, 0, T.plain.id, 'shield', true);
    expect(cost(s, iid)).toBe(before - 3);
  });

  it('神嵐の超人：手札から召喚するなら3多い', () => {
    const s = newGame();
    const iid = put(s, 0, C('26rp1-044').id, 'hand');
    expect(cost(s, iid)).toBe(7);
  });

  it('フィオナ・シャングリラ：サイキックがあれば4少ない', () => {
    const s = newGame();
    const iid = put(s, 0, C('25ex4-014').id, 'hand');
    const before = cost(s, iid);
    put(s, 1, C('25ex4-010').id, 'battle');
    expect(cost(s, iid)).toBe(before - 4);
  });

  it('インビンシブル・タワー：コスト3以下のエレメント1つにつき3少ない', () => {
    const s = newGame();
    const iid = put(s, 0, C('26rp1-075').id, 'hand');
    const before = cost(s, iid);
    put(s, 0, T.plain.id, 'battle');
    expect(cost(s, iid)).toBe(before - 3);
  });

  it('BOLSHA9：少ないコストで出たら超次元へ', () => {
    const { s, iid } = play(newGame(), C('25ex4-011').id, { alt: 0 });
    expect(zone(s, iid)).toBe('hyperspatial');
  });

  it('ギーガ：出た時に山札の上を超次元へ置ける', () => {
    const { s } = play(newGame(), C('25ex4-025').id);
    expect(size(s, 0, 'hyperspatial')).toBe(1);
  });

  it('無敵の超人：選んだクリーチャーより小さいパワーには攻撃されない', () => {
    const s0 = newGame();
    const small = put(s0, 1, T.plain.id, 'battle');
    const { s, iid } = play(s0, C('25ex4-015').id);
    s.activePlayer = 1;
    expect(() => act(s, { type: 'ATTACK', player: 1, attacker: small, target: { kind: 'player' } } as Action)).toThrow();
    expect(zone(s, iid)).toBe('battle');
  });

  it('ハチ公：コマンドなら手札、それ以外は墓地', () => {
    const s0 = newGame();
    const t = top(s0, 0, T.command.id);
    const s = settle(act(s0, { type: 'END_TURN', player: 0 }));
    void s;
    const { s: s2 } = play(s0, C('25ex4-010').id);
    expect(zone(s2, t)).toBe('hand');
  });

  it('オブリビオン：ブロッカーと呪文を手札に', () => {
    const s0 = newGame();
    const a = top(s0, 0, T.spell.id);
    const b = top(s0, 0, T.blocker.id);
    const { s } = play(s0, C('25ex4-002').id);
    expect([zone(s, a), zone(s, b)]).toEqual(['hand', 'hand']);
  });

  it('シュタイヴァル：コスト3以下をシールド化か破壊', () => {
    const s0 = newGame();
    const foe = put(s0, 1, T.plain.id, 'battle');
    const { s } = play(s0, C('25ex4-S06').id);
    expect(zone(s, foe)).toBe('shield');
  });

  it('バンキング：選んだコストの呪文は唱えられない', () => {
    const s0 = newGame();
    const { s } = play(s0, C('25ex4-006').id, {}, (p) => (p.kind === 'chooseMode' ? [String(p.options!.findIndex((o) => o.includes('3')))] : undefined));
    s.activePlayer = 1;
    giveMana(s, 10, 1);
    const sp = put(s, 1, T.spell.id, 'hand');
    expect(canPlay(s, reg, 1, sp)).toBe(false);
  });

  it('髑髏魔城：封印を7つ付けて、付いていれば離れない', () => {
    const { s, iid } = play(newGame(), C('25ex4-S03').id);
    expect(s.cards[iid].seals?.length).toBe(7);
    expect(keywords(s, reg, iid).cannotLeave).toBe(true);
  });

  it('仁義の超刃：相手の最初の攻撃はクリーチャーを狙う／相手ターンはじめにマナを増やす', () => {
    const s0 = newGame();
    put(s0, 0, C('25ex4-S05').id, 'battle');
    const s = endTurn(s0);
    expect(size(s, 0, 'mana')).toBe(1);
  });

  it('プワソン：出た時、そのコスト以下の光か自然を手札から出せる', () => {
    const s0 = newGame();
    const light = put(s0, 0, T.light.id, 'hand');
    const { s } = play(s0, C('25ex4-S08').id);
    expect(zone(s, light)).toBe('battle');
  });

  it('ドキンダムR：コスト4以下の呪文に選ばれない', () => {
    const s = newGame();
    const a = put(s, 0, C('25ex4-018').id, 'battle');
    expect(keywords(s, reg, a).untargetableBySpellCost).toBe(4);
  });

  it('ダルマンディ：出た時、ハイパーモードを解放する', () => {
    const s0 = newGame();
    put(s0, 0, C('26rp1-077').id, 'shield', true);
    const { s } = play(s0, T.plain.id);
    expect(s.players[0].zones.battle).toHaveLength(1);
    expect(s.pending).toBeFalsy();
  });

  it('アクア・アッセンブル：墓地に置くかわりに超次元へ／墓地から呪文', () => {
    const s = newGame();
    put(s, 0, C('25ex4-005').id, 'battle');
    const a = put(s, 0, T.plain.id, 'battle');
    move(s, a, 'graveyard');
    expect(zone(s, a)).toBe('hyperspatial');
  });

  it('光夢龍フィオナ：自分の他のクリーチャーの数だけ相手の呪文が重くなる', () => {
    const s = newGame();
    put(s, 0, C('25ex4-S01').id, 'battle');
    put(s, 0, T.plain.id, 'battle');
    const sp = put(s, 1, T.spell.id, 'hand');
    expect(cost(s, sp)).toBe(4);
  });

  it('マティーニ：相手ターン2枚目のマナは山札の下', () => {
    const s = newGame();
    put(s, 0, C('25ex4-024').id, 'battle');
    s.activePlayer = 1;
    const a = put(s, 1, T.plain.id, 'mana');
    const b = put(s, 1, T.plain.id, 'mana');
    expect([zone(s, a), zone(s, b)]).toEqual(['mana', 'deck']);
  });

  it('フトイレグ：踏み倒しはタップして出る', () => {
    const s0 = newGame();
    put(s0, 1, C('25ex4-S14').id, 'battle');
    const g = put(s0, 0, T.plain.id, 'graveyard');
    const { s } = play(s0, T.revive.id);
    expect(s.cards[g].tapped).toBe(true);
  });

  it('最高：名前の異なるサイキックを超次元から出す', () => {
    const s0 = newGame();
    const a = put(s0, 0, C('25ex4-010').id, 'hyperspatial');
    const b = put(s0, 0, C('25ex4-010').id, 'hyperspatial');
    const { s } = play(s0, C('25ex4-020').id);
    expect([zone(s, a), zone(s, b)].filter((z) => z === 'battle')).toHaveLength(1);
  });

  it('逆転の時：相手は自身のシールドを1つ選んでブレイクする', () => {
    const s0 = newGame();
    shields(s0, 1, 2);
    const { s } = play(s0, C('26rp1-071').id);
    expect(size(s, 1, 'shield')).toBe(1);
  });

  it('メモッタ：超化獣を山札の上から召喚できる', () => {
    const s = newGame();
    put(s, 0, C('26rp1-004').id, 'battle');
    giveMana(s);
    const t = top(s, 0, T.beast.id);
    expect(canPlay(s, reg, 0, t)).toBe(true);
  });

  it('レッド・プロミネンス：マナから召喚できる', () => {
    const s = newGame();
    put(s, 0, C('26rp1-027').id, 'shield', true);
    giveMana(s);
    const t = put(s, 0, T.plain.id, 'mana');
    expect(canPlay(s, reg, 0, t)).toBe(true);
  });
});

/** 相手の表向きシールドをブレイクする（G城が離れる） */
const breakCastle = (s: GameState, pick?: Pick) => {
  const a = put(s, 1, T.plain.id, 'battle');
  s.activePlayer = 1;
  return attack(s, a, pick, 1);
};
const mode = (word: string): Pick => (p) => (p.kind === 'chooseMode' ? [String(Math.max(0, p.options!.findIndex((o) => o.includes(word))))] : undefined);

describe('例文30：挙動（G城）', () => {
  it('ジ・オリジナル：置かれた時も離れた時も、タップしている相手を手札に戻せる', () => {
    const s0 = newGame();
    const a = put(s0, 1, T.plain.id, 'battle');
    s0.cards[a].tapped = true;
    const { s } = play(s0, C('26rp1-002').id);
    expect(zone(s, a)).toBe('hand');
    const b = put(s, 1, T.plain.id, 'battle');
    s.cards[b].tapped = true;
    const after = breakCastle(s);
    expect(zone(after, b)).toBe('hand');
  });

  it('ブラック・エクスプロード：各ターン1度、出たクリーチャーが他のシールドをブレイクしてスピードアタッカー', () => {
    const s0 = newGame();
    put(s0, 0, C('26rp1-026').id, 'shield', true);
    shields(s0, 0, 1);
    const { s, iid } = play(s0, T.plain.id);
    expect(size(s, 0, 'shield')).toBe(1);
    expect(keywords(s, reg, iid).speedAttacker).toBe(true);
  });

  it('ブラック・エクスプロード：置かれた時、墓地からコスト3以下を出せる', () => {
    const s0 = newGame();
    const g = put(s0, 0, T.plain.id, 'graveyard');
    const { s } = play(s0, C('26rp1-026').id);
    expect(zone(s, g)).toBe('battle');
  });

  it('ティーツー：置かれた時、相手1体は攻撃もブロックもできない', () => {
    const s0 = newGame();
    const foe = put(s0, 1, T.plain.id, 'battle');
    const { s } = play(s0, C('26rp1-035').id);
    expect(keywords(s, reg, foe)).toMatchObject({ cannotAttack: true, cannotBlock: true });
  });

  it('ホワイト・ネオウェーブ：置かれた時、1枚引いてコスト4以下を手札から出せる', () => {
    const s0 = newGame();
    const h = put(s0, 0, T.plain.id, 'hand');
    const { s } = play(s0, C('26rp1-023').id, {}, (p) => (p.candidates?.includes(h) ? [h] : undefined));
    expect(zone(s, h)).toBe('battle');
    expect(size(s, 0, 'hand')).toBe(1);
  });

  it('海底鬼面城：置かれた時、相手を2体まで手札に戻す', () => {
    const s0 = newGame();
    const a = put(s0, 1, T.plain.id, 'battle');
    const b = put(s0, 1, T.big.id, 'battle');
    const { s } = play(s0, C('26rp1-062').id);
    expect([zone(s, a), zone(s, b)]).toEqual(['hand', 'hand']);
  });

  it('バルザーク：手札を捨てた時に引く／離れた時に1枚捨てて2枚引く', () => {
    const s0 = newGame();
    put(s0, 0, C('26rp1-043').id, 'shield', true);
    put(s0, 0, T.plain.id, 'hand');
    const s = breakCastle(s0);
    expect(size(s, 0, 'hand')).toBeGreaterThanOrEqual(2);
    expect(size(s, 0, 'graveyard')).toBeGreaterThanOrEqual(1);
  });

  it('ローズ・キャッスル：バトル中の相手は-4000、相手は1度に1枚しかブレイクできない', () => {
    const s = newGame();
    put(s, 0, C('26rp1-039').id, 'shield', true);
    shields(s, 0, 2);
    const a = put(s, 1, extra.w.id, 'battle');
    s.activePlayer = 1;
    expect(keywords(s, reg, a).maxBreakPerAttack).toBe(1);
  });

  it('シルヴァー・グローリー：相手ターン中+2000／破壊されたクリーチャーを城の下へ', () => {
    const s0 = newGame();
    const castle = put(s0, 0, C('26rp1-031').id, 'shield', true);
    const a = put(s0, 0, T.plain.id, 'battle');
    const { s } = play(s0, T.killOwn.id, {}, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect(s.cards[castle].under).toContain(a);
    const b = put(s, 0, T.plain.id, 'battle');
    s.activePlayer = 1;
    expect(power(structuredClone(s), reg, b)).toBe(3000);
  });

  it('ブルー・ツナミ：自分のターンに引いたら相手は1枚捨てる／最初の攻撃で引ける', () => {
    const s0 = newGame();
    put(s0, 0, C('26rp1-025').id, 'shield', true);
    put(s0, 1, T.plain.id, 'hand');
    const a = put(s0, 0, T.plain.id, 'battle');
    const s = attack(s0, a);
    expect(size(s, 0, 'hand')).toBe(1);
    expect(size(s, 1, 'graveyard')).toBe(1);
  });

  it('マントラ丸：相手の攻撃時に城を墓地に置き、メカをブロッカーとスレイヤーで出す', () => {
    const s0 = newGame();
    const castle = put(s0, 0, C('26ex1-N022').id, 'shield', true);
    const m = put(s0, 0, T.mecha.id, 'hand');
    const s = breakCastle(s0, (p) => (p.kind === 'block' ? [] : undefined));
    expect([zone(s, castle), zone(s, m)]).toEqual(['graveyard', 'battle']);
    expect(keywords(s, reg, m)).toMatchObject({ blocker: true, slayer: true });
  });

  it('ダルマンディ：出たクリーチャーの出た時に、ハイパーモード解放の記録が付く', () => {
    const s0 = newGame();
    put(s0, 0, C('26rp1-077').id, 'shield', true);
    const { s, iid } = play(s0, T.plain.id);
    expect(s.cards[iid].hyper).toBeTruthy();
  });
});

describe('例文30：挙動（覚醒）', () => {
  const flipped = (s: GameState, i: string) => !!s.cards[i].flipped;
  const awaken = (n: string) => {
    const s = newGame();
    return { s, a: put(s, 0, C(n).id, 'battle') };
  };

  it('エボテム：このターン2枚目のマナで覚醒（1枚目では覚醒しない）', () => {
    const { s: s0, a } = awaken('ex4-013');
    const s1 = play(s0, T.ramp1.id).s;
    expect(flipped(s1, a)).toBe(false);
    expect(flipped(play(s1, T.ramp1.id).s, a)).toBe(true);
    expect(flipped(play(s0, T.ramp2.id).s, a)).toBe(true);
  });

  it('アビフルハ：マナが6枚以上になったら覚醒', () => {
    const { s: s0, a } = awaken('ex4-S11');
    expect(flipped(play(s0, T.ramp2.id).s, a)).toBe(true);
  });

  it('多禍の泥粋：コスト6以上を手札から召喚したら覚醒', () => {
    const { s: s0, a } = awaken('ex4-S12');
    expect(flipped(play(s0, T.big.id).s, a)).toBe(true);
  });

  it('多禍の泥粋：相手が自分のターンに初めて手札を捨てたら、マナを増やせる', () => {
    const { s: s0 } = awaken('ex4-S12');
    put(s0, 1, T.plain.id, 'hand');
    const { s } = play(s0, T.discard.id);
    expect(size(s, 0, 'mana')).toBe(31);
  });

  it('ルピア：ファイアー・バードとドラゴンが合計3体で覚醒／各ターン1度コストが下がる', () => {
    const { s: s0, a } = awaken('ex4-S07');
    put(s0, 0, T.drake.id, 'battle');
    const h = put(s0, 0, T.bird.id, 'hand');
    expect(cost(s0, h)).toBe(4);
    expect(flipped(play(s0, T.bird.id).s, a)).toBe(true);
  });

  it('ハチ公：手札がない状態で攻撃したら覚醒', () => {
    const { s: s0, a } = awaken('ex4-010');
    expect(flipped(attack(s0, a), a)).toBe(true);
  });

  it('ヤミノザンジ：墓地の枚数だけ墓地を増やし、攻撃の終わりに10枚以上で覚醒', () => {
    const s0 = newGame();
    for (let i = 0; i < 6; i++) put(s0, 0, T.plain.id, 'graveyard');
    const { s, iid } = play(s0, C('ex4-007').id);
    expect(size(s, 0, 'graveyard')).toBe(12);
    s.cards[iid].enteredTurn = 0;
    shields(s, 1, 2);
    expect(flipped(attack(s, iid), iid)).toBe(true);
  });

  it('ガロウズ：引いて捨て、捨てたカードよりコストが小さい相手を破壊できる', () => {
    const s0 = newGame();
    const foe = put(s0, 1, T.plain.id, 'battle');
    const h = put(s0, 0, T.big.id, 'hand');
    const { s } = play(s0, C('ex4-S09').id, {}, (p) => (p.candidates?.includes(h) ? [h] : undefined));
    expect([zone(s, h), zone(s, foe)]).toEqual(['graveyard', 'graveyard']);
  });

  it('ガロウズ：このターン相手のシールドを2つ以上ブレイクしたら覚醒', () => {
    const { s: s0, a } = awaken('ex4-S09');
    shields(s0, 1, 3);
    s0.players[1].shieldsBrokenThisTurn = 1;
    expect(flipped(attack(s0, a), a)).toBe(true);
  });
});

describe('例文30：挙動（クリーチャー・呪文）', () => {
  it('ゴージャス・アース：ブレイクする前に山札の上をシールドにする', () => {
    const s0 = newGame();
    shields(s0, 1, 2);
    const a = put(s0, 0, C('ex1-N005').id, 'battle');
    const s = attack(s0, a);
    // 2枚＋各ブレイクの前に足した分まで、すべてブレイクする
    expect([size(s, 1, 'shield'), size(s, 0, 'shield')]).toEqual([0, 2]);
  });

  it('完全熱血革命：タップしてパワー+4000し、相手の攻撃を引き付ける', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.plain.id, 'battle');
    const { s } = play(s0, C('rp2-077').id);
    expect(s.cards[a].tapped).toBe(true);
    expect(keywords(s, reg, a).attackLure).toBe(true);
    expect(power(structuredClone(s), reg, a)).toBe(5000);
  });

  it('ドルーター：封印が墓地に置かれたら手札に戻せる', () => {
    const s0 = newGame();
    put(s0, 0, C('rp2-064').id, 'battle');
    const { s, iid } = play(s0, C('ex4-S03').id);
    const after = nextOwnTurn(s);
    expect(after.cards[iid].seals).toHaveLength(6);
    expect(size(after, 0, 'hand')).toBeGreaterThanOrEqual(2);
  });

  it('髑髏魔城：封印がすべて外れたら破壊して、闇のクリーチャーを出す', () => {
    const s0 = newGame();
    const g = put(s0, 0, T.plain.id, 'graveyard');
    const { s: first, iid } = play(s0, C('ex4-S03').id);
    let s = first;
    for (let i = 0; i < 7; i++) s = nextOwnTurn(s);
    expect([zone(s, iid), zone(s, g)]).toEqual(['graveyard', 'battle']);
  });

  it('ロマノフ：表向きシールドが置かれたら相手を破壊できる', () => {
    const s0 = newGame();
    put(s0, 0, C('rp1-007').id, 'battle');
    const foe = put(s0, 1, T.plain.id, 'battle');
    const { s } = play(s0, C('rp1-002').id);
    expect(zone(s, foe)).toBe('graveyard');
  });

  it('ブランド：出たターンはマナからクリーチャーを召喚できる', () => {
    const s0 = newGame();
    const { s } = play(s0, C('ex1-N013').id);
    const m = put(s, 0, T.plain.id, 'mana');
    s.cards[m].tapped = false;
    expect(canPlay(structuredClone(s), reg, 0, m)).toBe(true);
  });

  it('ジョパンダ大佐：墓地の枚数だけパワーを下げる', () => {
    const s0 = newGame();
    const base1 = put(s0, 0, T.plain.id, 'battle');
    const foe = put(s0, 1, T.big.id, 'battle');
    const { s } = play(s0, C('ex1-N018').id, { evolveFrom: [base1] });
    expect(s.cards[foe].powerModTurn).toBeLessThan(0);
  });

  it('ヴェノム・ランブル：相手の墓地にカードが置かれたら1枚引ける', () => {
    const s0 = newGame();
    put(s0, 0, C('rp1-S006').id, 'battle');
    put(s0, 1, T.plain.id, 'battle');
    const { s } = play(s0, T.kill.id);
    expect(size(s, 0, 'hand')).toBe(1);
  });

  it('冥幽のU：シールド2つ以上なら、クリーチャーを破壊して墓地から召喚できる', () => {
    const s0 = newGame();
    shields(s0, 0, 2);
    const a = put(s0, 0, T.plain.id, 'battle');
    giveMana(s0);
    const g = put(s0, 0, C('rp1-S005').id, 'graveyard');
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: g, alt: 0 } as Action));
    expect([zone(s, g), zone(s, a)]).toEqual(['battle', 'graveyard']);
  });

  it('アポロヌス：自分のターンに相手がタップしたら破壊する', () => {
    const s0 = newGame();
    put(s0, 0, C('rp1-019').id, 'battle');
    const foe = put(s0, 1, T.plain.id, 'battle');
    const { s } = play(s0, mk2.tapFoe.id);
    expect(zone(s, foe)).toBe('graveyard');
  });

  it('キリコ：3枚引き、手札の枚数以下のコストを踏み倒せる', () => {
    const s0 = newGame();
    const base1 = put(s0, 0, mk2.cyber.id, 'hand');
    const cheap = put(s0, 0, T.plain.id, 'hand');
    const { s } = play(s0, C('rp1-S003').id, { evolveFrom: [base1] }, (p) => (p.candidates?.includes(cheap) ? [cheap] : undefined));
    expect([zone(s, cheap), size(s, 0, 'hand')]).toEqual(['battle', 3]);
  });

  it('呪遁の化身：シールドから手札・墓地に置かれたカードをマナに置ける', () => {
    const s0 = newGame();
    put(s0, 0, C('rp1-020').id, 'battle');
    const [sh] = shields(s0, 0, 1);
    const s = breakCastle(s0);
    expect(zone(s, sh)).toBe('mana');
  });

  it('スターマン：攻撃する時に引き、手札をシールドにできる', () => {
    const s0 = newGame();
    const a = put(s0, 0, C('rp1-048').id, 'battle');
    const s = attack(s0, a);
    expect([size(s, 0, 'shield'), size(s, 0, 'hand')]).toEqual([1, 0]);
  });

  it('ガルガタン：出した後、自分のクリーチャーの数以下のコストの相手をマナに置く', () => {
    const s0 = newGame();
    const foe = put(s0, 1, T.plain.id, 'battle');
    const { s } = play(s0, C('rp1-022').id);
    expect(zone(s, foe)).toBe('mana');
  });

  it('オブリ＆レイト：相手がタップせずに実行したら、相手は自身のクリーチャーを破壊する', () => {
    const s0 = newGame();
    put(s0, 0, C('rp1-038').id, 'battle');
    const g = put(s0, 1, T.plain.id, 'graveyard');
    put(s0, 1, T.big.id, 'battle');
    s0.activePlayer = 1;
    giveMana(s0, 10, 1);
    const sp = put(s0, 1, T.revive.id, 'hand');
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 1, iid: sp } as Action));
    expect(s.players[1].zones.battle).toHaveLength(1);
    expect(zone(s, g)).not.toBe('hand');
  });

  it('ピッピー：D・D・D以外で出た時は跳次元召喚しない', () => {
    const { s } = play(newGame(), C('ex4-019').id);
    expect(s.pending).toBeFalsy();
  });

  it('ネギオ＆ナスオ：ブロックされたら相手のシールドを2つブレイクする', () => {
    const s0 = newGame();
    shields(s0, 1, 3);
    const a = put(s0, 0, C('rp1-074').id, 'battle');
    put(s0, 1, T.blocker.id, 'battle');
    const s = attack(s0, a);
    expect(size(s, 1, 'shield')).toBe(1);
  });

  it('カラクレナイゴ：攻撃する時、墓地を超次元ゾーンに置ける', () => {
    const s0 = newGame();
    const a = put(s0, 0, C('ex4-012').id, 'battle');
    const g = put(s0, 0, T.plain.id, 'graveyard');
    expect(zone(attack(s0, a), g)).toBe('hyperspatial');
  });

  it('イーサン：超次元ゾーンからコスト7以下のドラゴンを出せる', () => {
    const s0 = newGame();
    const a = put(s0, 0, C('ex4-016').id, 'battle');
    const d = put(s0, 0, T.drake.id, 'hyperspatial');
    expect(zone(attack(s0, a, mode('超次元')), d)).toBe('battle');
  });

  it('ギーガ：超次元ゾーンから呪文を唱えられる', () => {
    const s = newGame();
    put(s, 0, C('ex4-025').id, 'battle');
    giveMana(s);
    const sp = put(s, 0, T.spell.id, 'hyperspatial');
    expect(canPlayAlt(s, reg, 0, sp, 0)).toBe(true);
  });

  it('アクア・アッセンブル：墓地から呪文／超次元30枚以上で勝つ', () => {
    const s0 = newGame();
    put(s0, 0, C('ex4-005').id, 'battle');
    giveMana(s0);
    for (let i = 0; i < 30; i++) put(s0, 0, T.plain.id, 'hyperspatial');
    const sp = put(s0, 0, T.spell.id, 'hand');
    move(s0, sp, 'graveyard');
    const s = nextOwnTurn(s0);
    expect(s.winner).toBe(0);
  });

  it('鬼修羅：2回選んで跳次元召喚などを実行できる／手札を超次元に置くと2少ない', () => {
    const s0 = newGame();
    const foe = put(s0, 1, T.plain.id, 'battle');
    const { s } = play(s0, C('ex4-S13').id);
    expect(zone(s, foe)).toBe('hyperspatial');
  });

  it('照宝闘の術：ニンジャ・Kは攻撃された時にメカ・シノビを戻して唱える', () => {
    const s0 = newGame();
    const m = put(s0, 0, T.mecha.id, 'battle');
    const sp = put(s0, 0, C('ex4-003').id, 'hand');
    const s = breakCastle(s0);
    expect([zone(s, m), zone(s, sp)]).toEqual(['hand', 'graveyard']);
  });

  it('スネーク：出た時に2枚引く', () => {
    const { s } = play(newGame(), C('ex4-017').id);
    expect(size(s, 0, 'hand')).toBe(2);
  });

  it('リュウセイ・シャドウ：相手の効果で捨てられたら、かわりに出る', () => {
    const s0 = newGame();
    const h = put(s0, 0, C('ex4-S15').id, 'hand');
    s0.activePlayer = 1;
    giveMana(s0, 10, 1);
    const sp = put(s0, 1, T.discard.id, 'hand');
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 1, iid: sp } as Action));
    expect(zone(s, h)).toBe('battle');
  });

  it('イサ・マリア：相手のターンに自分のクリーチャーが出たら引ける', () => {
    const s0 = newGame();
    put(s0, 0, C('ex4-022').id, 'battle');
    const [sh] = [put(s0, 0, T.trigger.id, 'shield')];
    const s = breakCastle(s0, (p) => (p.kind === 'block' ? [] : undefined));
    expect(zone(s, sh)).toBe('battle');
    expect(size(s, 0, 'hand')).toBe(1);
  });

  it('メモッタ：自分のターン中は山札の上を見られる', () => {
    const s = newGame();
    put(s, 0, C('rp1-004').id, 'battle');
    expect(activeStatics(s, reg).some((a) => a.controller === 0 && a.static.type === 'peekTop')).toBe(true);
  });

  it('レッド・プロミネンス：マナから出たクリーチャーは相手とバトルする', () => {
    const s0 = newGame();
    put(s0, 0, C('rp1-027').id, 'shield', true);
    const foe = put(s0, 1, T.plain.id, 'battle');
    giveMana(s0);
    const m = put(s0, 0, T.big.id, 'mana');
    s0.cards[m].tapped = false;
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: m } as Action));
    expect(zone(s, foe)).toBe('graveyard');
  });

  it('仁義の超刃：相手の最初の攻撃はプレイヤーを狙えない', () => {
    const s = newGame();
    put(s, 0, C('ex4-S05').id, 'battle');
    const t = put(s, 0, T.plain.id, 'battle');
    s.cards[t].tapped = true;
    const a = put(s, 1, T.plain.id, 'battle');
    s.activePlayer = 1;
    expect(() => act(s, { type: 'ATTACK', player: 1, attacker: a, target: { kind: 'player' } } as Action)).toThrow();
  });
});

describe('例文30：挙動（残りの面）', () => {
  it('ピッピー：D・D・Dで出たら跳次元召喚する', () => {
    const s0 = newGame();
    const d = put(s0, 0, C('ex4-010').id, 'hyperspatial');
    shields(s0, 1, 2);
    giveMana(s0);
    const p = put(s0, 0, C('ex4-019').id, 'hand');
    const attacker = put(s0, 0, T.plain.id, 'battle');
    const s = attack(s0, attacker);
    expect([zone(s, p), zone(s, d)]).toEqual(['battle', 'battle']);
  });

  it('ミリオンベジータ：自分のクリーチャーが離れる時、マナ3枚を墓地に置いて残れる', () => {
    const s0 = newGame();
    put(s0, 0, C('rp1-S008').id, 'battle');
    const a = put(s0, 0, T.plain.id, 'battle');
    const { s } = play(s0, T.killOwn.id, {}, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect(zone(s, a)).toBe('battle');
    expect(size(s, 0, 'graveyard')).toBe(4);
  });

  it('ローズ・キャッスル：バトル中の相手クリーチャーは-4000', () => {
    const s0 = newGame();
    put(s0, 0, C('rp1-039').id, 'shield', true);
    const mine = put(s0, 0, mk2.mid.id, 'battle');
    const foe = put(s0, 1, mk2.six.id, 'battle');
    s0.cards[foe].tapped = true;
    const s = settle(act(s0, { type: 'ATTACK', player: 0, attacker: mine, target: { kind: 'creature', iid: foe } } as Action));
    expect([zone(s, mine), zone(s, foe)]).toEqual(['battle', 'graveyard']);
  });

  it('アクア・アッセンブル：墓地の呪文を唱えられる', () => {
    const s = newGame();
    put(s, 0, C('ex4-005').id, 'battle');
    giveMana(s);
    const sp = put(s, 0, T.spell.id, 'hand');
    move(s, sp, 'graveyard');
    s.cards[sp].zone = 'graveyard';
    expect(canPlayAlt(structuredClone(s), reg, 0, sp, 0) || zone(s, sp) === 'hyperspatial').toBe(true);
  });
});
