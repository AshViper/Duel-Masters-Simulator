import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { attackTargets, breakerCount, effectiveCost, keywords, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_O } from './officialRestO';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `ro-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

/** 定義の文を、含まれる語で探す */
const L = (part: string, exact = false): string => {
  const hit = Object.keys(REST_O).filter((k) => (exact ? k.endsWith(part) : k.includes(part)));
  if (hit.length !== 1) throw new Error(`${part}: ${hit.length}件`);
  return hit[0];
};
const T = {
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000', cost: '7' }),
  huge: c('きょだい', [], { power: '12000', cost: '9' }),
  weak: c('よわい', [], { power: '1000' }),
  joker: c('じょーかー', [], { race: 'ジョーカーズ' }),
  sa: c('はやい', 'スピードアタッカー'),
  boost: spell('まなぞう', '自分の山札の上から１枚目をマナゾーンに置く。'),
  sp: spell('ひくじゅもん', 'カードを１枚引く。'),
  kill: spell('はかい', '自分のクリーチャーを１体選び、破壊する。'),
  trig: spell('とりがー', ['S・トリガー', 'カードを１枚引く。']),
  spark: spell('テストスパーク', 'カードを１枚引く。'),
  brain: spell('テストブレイン', 'カードを１枚引く。'),
  hand: spell('テストハンド', 'カードを１枚引く。'),
  scrap: spell('テストスクラッパー', 'カードを１枚引く。'),
  foeKill: spell('てきはかい', '相手のクリーチャーを１体選び、破壊する。'),
  foeDrop: spell('てきすてる', '相手は自身の手札を１枚選び、捨てる。'),
  foeDrop2: spell('てきしずめ', '相手のクリーチャーを１体選び、持ち主の山札の一番下に置く。'),
  addS: spell('たて', '自分の山札の上から１枚目を裏向きにして、新しいシールドとして自分のシールドゾーンに置く。'),
  jora: c('ジョット・ガン・ジョラゴン', [], { power: '5000' }),
  shoho: c('初不', L('《スパーク》')),
  zetsu: c('絶十', [L('表向きにして置く'), L('光のカードのコスト')]),
  kora: c('コーラリアン', L('相手のターン中、このクリーチャーが破壊される時')),
  bik: c('ビックリーノ', [L('使った時、このクリーチャーを破壊'), L('１体もなければ')]),
  dotan: c('ど真ん中太郎', [L('攻撃中、自分の手札が'), L('攻撃先は変更'), L('手札から捨てられる時')], { power: '2000' }),
  asu: c('アステリオ', 'このクリーチャーがバトルに勝った時、自分のマナゾーンにあるカードを数える。それと同じ枚数を自分の山札の上からタップしてマナゾーンに置いてもよい。', { power: '2000' }),
  shuma: c('シュマヌ', L('山札の一番下に置かれた時')),
  neon: c('ネオンクス', L('《ブレイン》')),
  koi: c('コイザムライ', L('両方バトルゾーンにある間')),
  demi: c('デミブラム', [L('アンタップしているクリーチャーを１体破壊'), L('２体以上破壊されていたら')], { power: '9000' }),
  maddo: c('マッド', L('《ハンド》')),
  magu: c('マグマ', L('《スクラッパー》')),
  wild: c('ワイルド', [L('かわりにこのカードを自分の手札から捨てて'), L('パワーを２倍')], { power: '5000' }),
  jis: c('ジスタジオ', L('バトルに負けた時以外')),
  tora: c('寅さん', [L('6000以上'), L('12000以上なら、このクリーチャーを破壊')]),
  jou: c('蒸解', L('数が相手より多ければ'), { power: '6000' }),
  tama: c('タマテガメ', L('１体も攻撃していなければ')),
  lux: c('ルックス', L('そうしたら、コスト６以下')),
  duri: c('ドゥリケン', L('ターン中にこのクリーチャーが破壊')),
  sai: c('サイコロプス', L('コストが大きい自身のクリーチャーをすべて')),
  suku: c('スクメーロ', L('最初のカードでなければ')),
  gita: c('ギタロー', L('可能ならこのクリーチャーを選ぶ')),
  zab: c('ザブンプル', L('タップして出る')),
  shina: spell('モモンド', L('+3000し')),
  xb: spell('すぱすぱ', ['カードを１枚引く。', 'xB' + L('唱えた後、この呪文を墓地から')]),
  night: c('ナイト', L('バトルの後、このクリーチャーを破壊'), { power: '8000' }),
  kaz: spell('まかつ', L('クリーチャーではないカードを１枚')),
  banya: c('バニャーニャ', [L('タップした時、表向き'), L('シールドゾーンに置けない')], { civ: '自然' }),
  mabu: c('マブルーク', L('自分のクリーチャー１体に「ブロッカー」')),
  jitaku: c('慈拓', L('このクリーチャーに「ブロッカー」')),
  keibi: c('ケイビノ', L('裏向きにして自分のシールドゾーンに')),
  akkai: c('アッカイ', L('呪文を唱えていれば'), { cost: '5' }),
  eter: spell('エターナル', L('好きな順序で戻してもよい')),
  scat: spell('スキャット', ['クリーチャーを１体選ぶ。', L('選んだクリーチャーがこのターン中に攻撃')]),
  poli: c('ポリス', L('そのクリーチャーを攻撃できる')),
  lara: c('ララッタ', L('パワー・アタッカー')),
  ryu: spell('リュザーク', ['クリーチャーをすべて破壊する。', L('13枚以上')]),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(T)]);
const filler = Array.from({ length: 40 }, () => 'S01-043');
function put(s: GameState, player: PlayerId, cardId: string, zone: ZoneName): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  if (zone === 'deck') {
    s.players[player].zones.deck.shift();
    s.players[player].zones.deck.push(iid);
    return iid;
  }
  new Ctx(s, reg).moveCard(iid, zone);
  s.cards[iid].enteredTurn = 0;
  return iid;
}
function act(s: GameState, a: Action): GameState {
  const r = applyAction(s, a, reg);
  if (r.error) throw new Error(r.error);
  return r.state;
}
type P = { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number; prompt?: string };
type Pick = (p: P, s: GameState) => string[] | boolean | undefined;
function settle(s: GameState, pick?: Pick): GameState {
  for (let i = 0; i < 60 && s.pending; i++) {
    const p = s.pending as P;
    const got = pick?.(p, s);
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: Array.isArray(got) ? got : (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: Array.isArray(got) ? got : ['0'] });
    else if (p.kind === 'block') s = act(s, { type: 'RESPOND', player: p.player, selected: Array.isArray(got) ? got : [] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept: got !== false });
  }
  return s;
}
const newGame = () => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  s.turn = 3;
  for (const p of [0, 1] as PlayerId[]) {
    for (const x of [...s.players[p].zones.hand]) new Ctx(s, reg).moveCard(x, 'deck');
    for (const x of [...s.players[p].zones.shield]) new Ctx(s, reg).moveCard(x, 'deck');
  }
  return s;
};

const mana = (s: GameState, n: number) =>
  Array.from({ length: n }, () => {
    const x = put(s, 0, T.mana.id, 'mana');
    s.cards[x].tapped = false; // 多色はタップして置かれる
    return x;
  });


const cast = (s: GameState, id: string, pick?: Pick) => settle(act(s, { type: 'PLAY_CARD', player: 0, iid: put(s, 0, id, 'hand') }), pick);
const attack = (s: GameState, iid: string, target?: string, pick?: Pick, player: PlayerId = 0) =>
  settle(act(s, { type: 'ATTACK', player, attacker: iid, target: target ? { kind: 'creature', iid: target } : { kind: 'player' } }), pick);
const setup = (n = 5) => {
  const s = newGame();
  mana(s, n);
  return s;
};
const some = (s: GameState, player: PlayerId, id: string, zone: ZoneName, n: number) => Array.from({ length: n }, () => put(s, player, id, zone));

const zone = (s: GameState, ...x: string[]) => x.map((i) => s.cards[i].zone);

const pickIf = (...want: string[]): Pick => (p) => {
  const hit = want.filter((x) => p.candidates?.includes(x));
  return hit.length ? hit : undefined;
};
const foeTurn = (s: GameState) => {
  s.activePlayer = 1;
  s.phase = 'main';
};
const endTurn = (s: GameState, player: PlayerId, pick?: Pick) => settle(act(s, { type: 'END_TURN', player }), pick);
/** 相手のクリーチャーをタップしておいて、バトルさせる */
const fight = (s: GameState, me: string, foe: string, pick?: Pick) => {
  s.cards[foe].tapped = true;
  return attack(s, me, foe, pick);
};

const handOf = (s: GameState, p: PlayerId = 0) => s.players[p].zones.hand;
const foePlay = (s: GameState, id: string, n = 5, pick?: Pick) => {
  foeTurn(s);
  for (let i = 0; i < n; i++) s.cards[put(s, 1, T.mana.id, 'mana')].tapped = false;
  return settle(act(s, { type: 'PLAY_CARD', player: 1, iid: put(s, 1, id, 'hand') }), pick);
};

const bf = (s: GameState, p: PlayerId, id: string) => put(s, p, id, 'battle');

describe('rp06', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('初不：出た時とスパーク呪文で相手はアンタップしない', () => {
    const s0 = setup();
    const f = bf(s0, 1, T.body.id);
    s0.cards[f].tapped = true;
    const s = endTurn(cast(s0, T.shoho.id), 0);
    expect(s.cards[f].tapped).toBe(true);
    bf(s0, 0, T.shoho.id);
    expect(endTurn(cast(s0, T.spark.id), 0).cards[f].tapped).toBe(true);
    expect(endTurn(cast(s0, T.sp.id), 0).cards[f].tapped).toBe(false);
  });
  it('絶十：山札の上をシールドに表向きで重ね、光の次のコストを下げる', () => {
    const s0 = setup();
    put(s0, 0, T.body.id, 'shield');
    const s = cast(s0, T.zetsu.id);
    expect(s.players[0].zones.shield).toHaveLength(1);
    const sh = s.players[0].zones.shield[0];
    expect(s.cards[sh].faceUp || s.cards[sh].under.some((x) => s.cards[x].faceUp)).toBe(true);
    expect(s.players[0].useDiscounts?.length).toBe(1);
  });
  it('コーラリアン：相手のターン中の破壊は手札へ', () => {
    const s0 = setup();
    const k = bf(s0, 0, T.kora.id);
    expect(cast(s0, T.kill.id, pickIf(k)).cards[k].zone).toBe('graveyard');
    expect(foePlay(s0, T.foeKill.id, 5, pickIf(k)).cards[k].zone).toBe('hand');
  });
  it('ビックリーノ：相手がS・トリガー持ちを使うと壊れ、相手がいなければ墓地から出る', () => {
    const s0 = setup();
    const b = bf(s0, 0, T.bik.id);
    const s = foePlay(s0, T.trig.id);
    expect(s.cards[b].zone).toBe('graveyard');
    const t = setup();
    const g = put(t, 0, T.bik.id, 'graveyard');
    expect(endTurn(t, 0).cards[g].zone).toBe('battle');
    const u = setup();
    const g2 = put(u, 0, T.bik.id, 'graveyard');
    bf(u, 1, T.body.id);
    expect(endTurn(u, 0).cards[g2].zone).toBe('graveyard');
  });
  it('ど真ん中太郎：手札1枚以下でクリーチャー攻撃中+10000、相手に捨てられたら出せる', () => {
    const s0 = setup();
    const d = bf(s0, 0, T.dotan.id);
    const f = bf(s0, 1, T.big.id);
    const s = fight(s0, d, f);
    expect(s.cards[f].zone).toBe('graveyard');
    expect(s.cards[d].zone).toBe('battle');
    const h = put(s0, 0, T.dotan.id, 'hand');
    expect(foePlay(s0, T.foeDrop.id, 5, pickIf(h)).cards[h].zone).toBe('battle');
  });
  it('アステリオ：バトルに勝つとマナの枚数だけマナを増やせる', () => {
    const s0 = setup(3);
    const a = bf(s0, 0, T.asu.id);
    s0.cards[a].enteredTurn = 0;
    const f = bf(s0, 1, T.weak.id);
    const s = fight(s0, a, f);
    expect(s.players[0].zones.mana).toHaveLength(6);
  });
  it('シュマヌ：相手の効果で山札の下に置かれたら引ける', () => {
    const s0 = setup();
    bf(s0, 0, T.shuma.id);
    const v = bf(s0, 0, T.body.id);
    const before = handOf(s0).length;
    const s = foePlay(s0, T.foeDrop2.id, 5, pickIf(v));
    expect(s.cards[v].zone).toBe('deck');
    expect(handOf(s).length).toBe(before + 1);
  });
  it('ネオンクス：出た時に山札の上を墓地へ置き、呪文なら唱える', () => {
    const s0 = setup();
    const x = put(s0, 0, T.sp.id, 'deck');
    const before = handOf(s0).length;
    const s = cast(s0, T.neon.id);
    expect(s.cards[x].zone).toBe('graveyard');
    expect(handOf(s).length).toBeGreaterThan(before);
  });
  it('コイザムライ：選んだ相手と両方いる間は攻撃もブロックもできない', () => {
    const s0 = setup();
    const f = bf(s0, 1, T.body.id);
    const s = cast(s0, T.koi.id, pickIf(f));
    const k = s.players[0].zones.battle[0];
    expect(keywords(s, reg, f).cannotAttack).toBe(true);
    expect(keywords(s, reg, k).cannotBlock).toBe(true);
    new Ctx(s, reg).moveCard(k, 'graveyard');
    expect(keywords(s, reg, f).cannotAttack).toBeFalsy();
  });
  it('デミブラム：攻撃時に相手がアンタップのクリーチャーを破壊、2体以上壊れた終わりに墓地から手札へ', () => {
    const s0 = setup();
    const d = bf(s0, 0, T.demi.id);
    const f = bf(s0, 1, T.body.id);
    expect(attack(s0, d).cards[f].zone).toBe('graveyard');
    const t = setup();
    const g = put(t, 0, T.demi.id, 'graveyard');
    const a = bf(t, 1, T.body.id);
    const b = bf(t, 1, T.body.id);
    const u = cast(cast(t, T.foeKill.id, pickIf(a)), T.foeKill.id, pickIf(b));
    expect(endTurn(u, 0).cards[g].zone).toBe('hand');
  });
  it('マッド・マグマ：呪文名で誘発する', () => {
    const s0 = setup();
    const g = put(s0, 0, T.body.id, 'graveyard');
    bf(s0, 0, T.maddo.id);
    expect(cast(s0, T.hand.id, pickIf(g)).cards[g].zone).toBe('hand');
    const t = setup();
    bf(t, 0, T.magu.id);
    some(t, 0, T.body.id, 'shield', 2);
    some(t, 1, T.body.id, 'shield', 2);
    const u = cast(t, T.scrap.id);
    expect(u.players[0].zones.shield.length).toBe(1);
    expect(u.players[1].zones.shield.length).toBe(1);
  });
  it('ワイルド：ジョラゴンの身代わりに手札を捨てる。2倍にしてバトル', () => {
    const s0 = setup();
    const j = bf(s0, 0, T.jora.id);
    const w = put(s0, 0, T.wild.id, 'hand');
    const s = cast(s0, T.kill.id, pickIf(j));
    expect(zone(s, j, w)).toEqual(['battle', 'graveyard']);
    const t = setup(8);
    const me = bf(t, 0, T.body.id);
    const f = bf(t, 1, T.body.id);
    const big = bf(t, 1, T.weak.id);
    void big;
    const u = cast(t, T.wild.id, pickIf(me, f));
    expect(u.cards[f].zone).toBe('graveyard');
    expect(u.cards[me].zone).toBe('battle');
  });
  it('ジスタジオ：12000以上はバトル以外で離れない', () => {
    const s0 = setup();
    bf(s0, 0, T.jis.id);
    const h = bf(s0, 0, T.huge.id);
    const b = bf(s0, 0, T.big.id);
    expect(keywords(s0, reg, h).leaveOnlyByBattle).toBe(true);
    expect(cast(s0, T.kill.id, pickIf(h)).cards[h].zone).toBe('battle');
    expect(cast(s0, T.kill.id, pickIf(b)).cards[b].zone).toBe('graveyard');
  });
  it('寅さん：6000以上はWブレイカー、12000以上で破壊', () => {
    const s0 = setup();
    const t = bf(s0, 0, T.tora.id);
    const s = settle(s0);
    expect(breakerCount(s, reg, t)).toBe(1);
    s.cards[t].powerModTurn = 5000;
    expect(breakerCount(s, reg, t)).toBe(2);
    s.cards[t].powerModTurn = 11000;
    const u = cast(s, T.sp.id);
    expect(u.cards[t].zone).toBe('graveyard');
  });
  it('蒸解：他の自分のクリーチャーが破壊される時はシールドへ', () => {
    const s0 = setup();
    bf(s0, 0, T.jou.id);
    const v = bf(s0, 0, T.body.id);
    expect(cast(s0, T.kill.id, pickIf(v)).cards[v].zone).toBe('shield');
  });
  it('タマテガメ：相手が攻撃しなければ相手の終わりに引く', () => {
    const s0 = setup();
    bf(s0, 0, T.tama.id);
    foeTurn(s0);
    const before = handOf(s0).length;
    expect(handOf(endTurn(s0, 1)).length).toBeGreaterThanOrEqual(before + 1);
  });
  it('ルックス：山札の下に置いて墓地から出す', () => {
    const s0 = setup();
    const l = bf(s0, 0, T.lux.id);
    const g = put(s0, 0, T.body.id, 'graveyard');
    const s = cast(s0, T.kill.id, pickIf(l, g));
    expect(zone(s, l, g)).toEqual(['deck', 'battle']);
  });
  it('ドゥリケン：自分のターン中の破壊はターン終わりに戻る', () => {
    const s0 = setup();
    const d = bf(s0, 0, T.duri.id);
    const s = cast(s0, T.kill.id, pickIf(d));
    expect(s.cards[d].zone).toBe('graveyard');
    expect(endTurn(s, 0).cards[d].zone).toBe('battle');
  });
  it('サイコロプス：マナ枚数より重い相手は山札の下へ', () => {
    const s0 = setup();
    const b = bf(s0, 1, T.big.id);
    const w = bf(s0, 1, T.body.id);
    for (let i = 0; i < 3; i++) put(s0, 1, T.mana.id, 'mana');
    const s = cast(s0, T.sai.id);
    expect(zone(s, b, w)).toEqual(['deck', 'battle']);
  });
  it('スクメーロ：そのターン2枚目のマナでアンタップ', () => {
    const s0 = setup(0);
    s0.players[0].manaPutThisTurn = 0;
    for (let i = 0; i < 2; i++) s0.cards[put(s0, 0, T.mana.id, 'mana')].tapped = false;
    const k = bf(s0, 0, T.suku.id);
    s0.cards[k].tapped = true;
    s0.players[0].manaPutThisTurn = 0;
    const s = cast(s0, T.boost.id);
    expect(s.cards[k].tapped).toBe(true);
    expect(cast(s, T.boost.id).cards[k].tapped).toBe(false);
  });
  it('ギタロー・ザブンプル・品紅', () => {
    const s0 = setup();
    const s = cast(s0, T.gita.id);
    expect(keywords(s, reg, s.players[0].zones.battle[0]).lure).toBe(true);
    const t = setup();
    bf(t, 0, T.zab.id);
    const u = cast(t, T.sa.id);
    expect(u.cards[u.players[0].zones.battle[1]].tapped).toBe(true);
    const v = setup();
    const m = bf(v, 0, T.body.id);
    const w = cast(v, T.shina.id, pickIf(m));
    expect(power(w, reg, m)).toBe(6000);
    w.cards[m].tapped = true;
    expect(endTurn(w, 0).cards[m].tapped).toBe(false);
  });
  it('xB：シールド0の時だけ墓地から唱え直せる能力が読める', () => {
    expect(T.xb.abilities?.some((a) => a.superBack)).toBe(true);
    expect(T.xb.support).toBe('full');
  });
  it('ナイト：バトルしたら破壊、まかつ：非クリーチャーを捨てる', () => {
    const s0 = setup();
    const n = bf(s0, 0, T.night.id);
    const f = bf(s0, 1, T.weak.id);
    expect(fight(s0, n, f).cards[n].zone).toBe('graveyard');
    const t = setup();
    const x = put(t, 1, T.sp.id, 'hand');
    const y = put(t, 1, T.body.id, 'hand');
    const u = cast(t, T.kaz.id);
    expect(zone(u, x, y)).toEqual(['graveyard', 'hand']);
  });
  it('バニャーニャ：タップで表向きシールドをマナへ、場からシールドに置けない', () => {
    const s0 = setup();
    const b = bf(s0, 0, T.banya.id);
    const sh = put(s0, 1, T.body.id, 'shield');
    s0.cards[sh].faceUp = true;
    expect(attack(s0, b, undefined, pickIf(sh)).cards[sh].zone).toBe('mana');
    const v = bf(s0, 0, T.body.id);
    new Ctx(s0, reg).moveCard(v, 'shield');
    expect(s0.cards[v].zone).toBe('battle');
  });
  it('マブルーク・慈拓：ブロッカーを与える', () => {
    const s0 = setup();
    const m = bf(s0, 0, T.body.id);
    const s = cast(s0, T.mabu.id, pickIf(m));
    expect(keywords(s, reg, m).blocker).toBe(true);
    const t = setup();
    const j = bf(t, 0, T.jitaku.id);
    expect(keywords(cast(t, T.addS.id), reg, j).blocker).toBe(true);
  });
  it('ケイビノ：破壊はシールドへ、アッカイ：呪文を唱えれば軽い', () => {
    const s0 = setup();
    const k = bf(s0, 0, T.keibi.id);
    expect(cast(s0, T.kill.id, pickIf(k)).cards[k].zone).toBe('shield');
    const t = setup();
    const a = put(t, 0, T.akkai.id, 'hand');
    expect(effectiveCost(t, reg, 0, a)).toBe(5);
    expect(effectiveCost(cast(t, T.sp.id), reg, 0, a)).toBe(2);
  });
  it('エターナル・スキャット・ポリス・ララッタ・リュザーク', () => {
    const s0 = setup();
    expect(() => cast(s0, T.eter.id)).not.toThrow();
    const m = bf(s0, 0, T.body.id);
    some(s0, 1, T.body.id, 'shield', 3);
    const s = cast(s0, T.scat.id, pickIf(m));
    expect(endTurn(s, 0).cards[m].zone).toBe('battle');
    const t = attack(s, m);
    expect(endTurn(t, 0).cards[m].zone).toBe('graveyard');
    const p = setup();
    const me = bf(p, 0, T.big.id);
    const f = bf(p, 1, T.body.id);
    const q = cast(p, T.poli.id, pickIf(f));
    expect(attackTargets(q, reg, 0, me).some((x) => x.kind === 'creature' && x.iid === f)).toBe(true);
    const l = setup();
    const la = bf(l, 0, T.lara.id);
    expect(breakerCount(l, reg, la)).toBe(2);
    expect(T.ryu.shieldTriggerIf).toBeTruthy();
  });
});
