import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { attackSwapCandidates, canPlay, canPlayAlt, def, isUntargetable, keywords, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { applyParsedEffects, convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestI.ts）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `rh-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

const OFFICIAL = [{"id": "dm23ex2-063", "faces": [{"name": "超越男", "type": "クリーチャー", "civ": "光/水/闇/火/自然", "cost": "5", "power": "2000", "race": "アウトレイジ/ヘドリアン/シノビ/ダイナモ/ハンター/チルドレン/ロスト・クルセイダー/カレーパン/ピアニスト/ワールドアイドル", "abilities": ["[U Souls]\n\n S・トリガー\n\n S・バック：多色\n\n{SG} シールド・ゴー", "ニンジャ・ストライク ５", "ロスト・プリズム", "ガードマン", "スレイヤー", "エスケープ", "パワーアタッカー+1000", "ハンティング", "ダイナモ"]}]}, {"id": "dm23ex1-073", "faces": [{"name": "鬼姫ローリエ", "type": "クリーチャー", "civ": "火", "cost": "3", "power": "2000", "race": "ヒューマノイド/ハンター/エイリアン", "abilities": ["このクリーチャーが出た時、自分のシールドが１つもなければ、自分の山札を見る。その中から {Victory Icon}（ビクトリー）を持つクリーチャーを１体選び、相手に見せてもよい。それがこのクリーチャーから進化できるクリーチャーであれば、このクリーチャーの上に置く。そうでなければ、自分の手札に加える。その後、山札をシャッフルする。"]}]}, {"id": "dm23ex3-005", "faces": [{"name": "偽りの名 リベルラ", "type": "クリーチャー", "civ": "水", "cost": "6", "power": "6000", "race": "ポセイディア・ドラゴン/アンノウン", "abilities": ["ブロッカー", "W・ブレイカー", "このクリーチャーが出た時、または自分のターンのはじめに、自分のマナゾーンにあるカードを１枚、裏向きにしてもよい。", "各ターン、はじめて相手が使ったカードの効果で、相手はこのクリーチャーを選べない。", "水晶武装４：自分のマナゾーンに裏向きのカードが４枚以上あれば、自分の呪文を唱える時、自分のマナゾーンにある無色カードをすべての文明のカードとして扱い、自分の呪文を唱えるコストを４少なくする。ただし、コストは０以下にはならない。"]}]}, {"id": "dm24ex3-rp1S08", "faces": [{"name": "グラディアン・バレット・ドラゴン", "type": "クリーチャー", "civ": "火", "cost": "5", "power": "7000", "race": "アーマード・ドラゴン", "abilities": ["スピードアタッカー", "W・ブレイカー", "このクリーチャーが攻撃する時、自分の手札を１枚捨て、カードを１枚引く。", "各ターンに一度、コスト３以下のクリーチャーを１体以上自分の手札から捨てる時、それらを墓地に置くかわりにすべて出してもよい。このターン、それらに「スピードアタッカー」を与える。"]}]}, {"id": "dm24ex2-016", "faces": [{"name": "勝熱夢双 モモキング", "type": "クリーチャー", "civ": "火/自然", "cost": "5", "power": "7000", "race": "ジョーカーズ/ヒーロー・ドラゴン/レクスターズ", "abilities": ["W・ブレイカー", "このクリーチャーが出た時、相手の「ブロッカー」を持つクリーチャーを１体選び、破壊する。", "各ターン、はじめて自分のクリーチャーが攻撃する時、自分の山札の上から２枚をマナゾーンに置き、カードを２枚まで、自分のマナゾーンから手札に戻し、その後、自分のマナゾーンにあるジョーカーズをすべてアンタップする。", "各ターンに一度、自分のクリーチャーの攻撃の終わりに、そのクリーチャーがその攻撃中にシールドをブレイクしていれば、クリーチャーを１体、自分の手札から召喚してもよい。（コストは支払う）"]}]}, {"id": "dm23ex1-020", "faces": [{"name": "ボルシャック・大和・ドラゴン「開眼」", "type": "クリーチャー", "civ": "火", "cost": "4", "power": "5000", "race": "アーマード・ドラゴン/アーマード・サムライ", "abilities": ["スピードアタッカー", "パワード・ブレイカー", "攻撃中、このクリーチャーのパワーを、自分の墓地にあるサムライ１枚につき+1000する。", "自分の、名前に《武者》とあるカードの効果によって相手のクリーチャーが破壊された時、相手のパワー12000以下のクリーチャーを１体選び、破壊する。"]}]}, {"id": "dm23rp4-S01", "faces": [{"name": "四番鯨 リビングハザード ParSum.", "type": "クリーチャー", "civ": "水", "cost": "4", "power": "4000", "race": "ジャイアント・リヴァイアサン", "abilities": ["{GS} G・ストライク\n\n ブロッカー", "ジャストダイバー", "自分のターン中、自分の山札の上から１枚目をいつでも見てもよい。", "自分のターン中、自分の山札の上から１枚目のジャイアント・クリーチャーを召喚または革命チェンジしてもよい。（このようにして革命チェンジでバトルゾーンから入れ替えられたクリーチャーは山札の上に置く）"]}]}, {"id": "dm25ex3-TD16", "faces": [{"name": "新世界王の創造", "type": "キング・セル", "civ": "光/水/火", "cost": "", "power": "", "race": "", "abilities": ["{GS} G・ストライク", "このカードを自分の手札からマナゾーンに置いた時、アンタップする。"]}, {"name": "新世界秩序", "type": "呪文", "civ": "光/水/闇/火/自然", "cost": "13", "power": "", "race": "", "abilities": ["自分の手札またはマナゾーンに２種のキング・セル《新世界王の創造》《新世界王の破壊》が揃っていれば、コストを支払ってこの呪文《新世界秩序》を唱えてもよい。", "ドラゴンではないクリーチャーをすべて、持ち主の手札に戻す。", "自分のマナゾーンと墓地から好きな数のドラゴンを出す。次の自分のターンのはじめまで、それらに「スピードアタッカー」と「ブロッカー」を与える。"]}]}, {"id": "dm25ex3-TD17", "faces": [{"name": "新世界王の破壊", "type": "キング・セル", "civ": "水/闇/自然", "cost": "", "power": "", "race": "", "abilities": ["{GS} G・ストライク", "このカードを自分の手札からマナゾーンに置いた時、アンタップする。"]}, {"name": "新世界秩序", "type": "呪文", "civ": "光/水/闇/火/自然", "cost": "13", "power": "", "race": "", "abilities": ["自分の手札またはマナゾーンに２種のキング・セル《新世界王の創造》《新世界王の破壊》が揃っていれば、コストを支払ってこの呪文《新世界秩序》を唱えてもよい。", "ドラゴンではないクリーチャーをすべて、持ち主の手札に戻す。", "自分のマナゾーンと墓地から好きな数のドラゴンを出す。次の自分のターンのはじめまで、それらに「スピードアタッカー」と「ブロッカー」を与える。"]}]}, {"id": "dm24ex2-039", "faces": [{"name": "戦闘の天才 ムロク", "type": "クリーチャー", "civ": "光/水/火", "cost": "4", "power": "4000", "race": "スターノイド/ドラグナー", "abilities": ["ジャストダイバー", "このクリーチャーが出た時、相手のコスト３以下のクリーチャーを１体選び、破壊する。", "自分の超次元ゾーンから、カードを使ってもよい。（コストは支払う。こうしてウエポンを出したら、このクリーチャーに装備する）"]}]}, {"id": "dm23ex2-021", "faces": [{"name": "伝説の龍魂群 英皇帝ワールド", "type": "ドラグハート・ウエポン", "civ": "光/水/闇/火/自然", "cost": "5", "power": "", "race": "", "abilities": ["龍解：これを装備したクリーチャーがバトルする時、このドラグハートをクリーチャー側に裏返す。裏返したクリーチャーは、装備していたクリーチャーから進化する。\n\n（ゲーム開始時、ドラグハートは自身の超次元ゾーンに置き、ドラグハートまたはそれを装備したクリーチャーが離れた場合、そこに戻す）"]}, {"name": "伝説龍魂 オール・オーバー・ザ・ワールド", "type": "進化ドラグハート・クリーチャー", "civ": "光/水/闇/火/自然", "cost": "7", "power": "7000", "race": "ワールド・コマンド・ドラゴン", "abilities": ["進化：クリーチャー１体の上に置く。", "W・ブレイカー", "多色ではないクリーチャーとバトルする間、このクリーチャーのパワーを+70000する。", "このクリーチャーがバトルに勝った時、カードを１枚引き、自分の山札の上から１枚目をマナゾーンに置き、自分の墓地からクリーチャーを１体手札に戻し、その後、自分の山札の上から１枚目をシールド化する。"]}]}];
const official = (name: string, rarity = 'C') => {
  const d = OFFICIAL.find((x) => x.faces[0].name === name)!;
  return convertOfficialCard({ id: d.id, detailUrl: '', faces: d.faces.map((f) => ({ ...base, ...f, civilization: f.civ, rarity })) } as never);
};
const O = {
  otoko: official('超越男'),
  laurie: official('鬼姫ローリエ'),
  libe: official('偽りの名 リベルラ'),
  grad: official('グラディアン・バレット・ドラゴン'),
  momo: official('勝熱夢双 モモキング'),
  yamato: official('ボルシャック・大和・ドラゴン「開眼」'),
  parsum: official('四番鯨 リビングハザード ParSum.'),
  souzou: official('新世界王の創造'),
  hakai: official('新世界王の破壊'),
  muroku: official('戦闘の天才 ムロク'),
  world: official('伝説の龍魂群 英皇帝ワールド'),
};
const T = {
  body: c('からだ', [], { civ: '火', cost: '1', power: '3000', race: 'ジャイアント' }),
  big: c('でかい', [], { civ: '火', cost: '2', power: '9000' }),
  dragon: c('どら', [], { civ: '火', cost: '9', power: '9000', race: 'ドラゴン' }),
  vic: convertOfficialCard({ id: 'ri-vic', detailUrl: '', faces: [{ ...face('びくと', '進化：ヒューマノイド１体の上に置く。', { civ: '火', cost: '5', power: '5000', race: 'ヒューマノイド', type: '進化クリーチャー' }), rarity: 'VIC' }] } as never),
  musha: spell('武者の呪文', '相手のクリーチャーを１体選び、破壊する。', { civ: '火', cost: '1' }),
  discard: spell('すてる', '自分の手札をすべて捨てる。', { civ: '火', cost: '1' }),
  revo: c('かくめい', '革命チェンジ：ジャイアント', { civ: '火', cost: '5', power: '6000', race: 'ジャイアント' }),
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(O), ...Object.values(T)]);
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

describe('残り分I', () => {
  it('11枚すべて自動処理', () => {
    expect(Object.values(O).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });

  it('超越男：ロスト・プリズムで多色を手札に', () => {
    const s0 = newGame();
    mana(s0, 5);
    const top = put(s0, 0, T.mana.id, 'deck');
    const a = put(s0, 0, O.otoko.id, 'hand');
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: a }));
    expect(s.cards[top].zone).toBe('hand');
  });

  it('鬼姫ローリエ：シールド0ならビクトリー進化を上に置く', () => {
    const s0 = newGame();
    mana(s0, 3);
    const v = put(s0, 0, T.vic.id, 'deck');
    const a = put(s0, 0, O.laurie.id, 'hand');
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: a }), (p) => (p.kind === 'selectCards' ? [v] : true));
    expect(s.cards[v].zone).toBe('battle');
    expect(s.cards[v].under).toEqual([a]);
  });

  it('リベルラ：はじめて使ったカードの効果では選べない', () => {
    const s0 = newGame();
    mana(s0, 2);
    const l = put(s0, 1, O.libe.id, 'battle');
    const first = put(s0, 0, T.musha.id, 'hand');
    const second = put(s0, 0, T.musha.id, 'hand');
    let s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: first }));
    expect(s.cards[l].zone).toBe('battle');
    expect(isUntargetable(s, reg, l, 1, undefined, first)).toBe(true);
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: second }));
    expect(s.cards[l].zone).toBe('graveyard');
  });

  it('グラディアン：捨てるかわりに出す（各ターンに一度）', () => {
    const s0 = newGame();
    mana(s0, 2);
    put(s0, 0, O.grad.id, 'battle');
    const a = put(s0, 0, T.body.id, 'hand');
    const b = put(s0, 0, T.dragon.id, 'hand');
    const d = put(s0, 0, T.discard.id, 'hand');
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: d }));
    expect(s.cards[a].zone).toBe('battle');
    expect(keywords(s, reg, a).speedAttacker).toBe(true);
    expect(s.cards[b].zone).toBe('graveyard');
    const s1 = structuredClone(s);
    const a2 = put(s1, 0, T.body.id, 'hand');
    const d2 = put(s1, 0, T.discard.id, 'hand');
    s1.cards[s1.players[0].zones.mana[1]].tapped = false;
    expect(settle(act(s1, { type: 'PLAY_CARD', player: 0, iid: d2 })).cards[a2].zone).toBe('graveyard');
  });

  it('モモキング：ブレイクした攻撃の後にコストを払って召喚', () => {
    const s0 = newGame();
    s0.phase = 'attack';
    mana(s0, 2);
    const m = put(s0, 0, O.momo.id, 'battle');
    put(s0, 1, T.body.id, 'shield');
    const h = put(s0, 0, T.big.id, 'hand');
    const s = settle(act(s0, { type: 'ATTACK', player: 0, attacker: m, target: { kind: 'player' } }), (p) => (p.candidates?.includes(h) ? [h] : p.kind === 'selectCards' ? [] : true));
    expect(s.cards[h].zone).toBe('battle');
    expect(s.players[0].zones.mana.filter((x) => s.cards[x].tapped).length).toBeGreaterThanOrEqual(2);
  });

  it('大和：《武者》の効果で破壊されたら追加で破壊', () => {
    const s0 = newGame();
    mana(s0, 1);
    put(s0, 0, O.yamato.id, 'battle');
    const x = put(s0, 1, T.big.id, 'battle');
    const y = put(s0, 1, T.big.id, 'battle');
    const sp = put(s0, 0, T.musha.id, 'hand');
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: sp }));
    expect([x, y].map((i) => s.cards[i].zone)).toEqual(['graveyard', 'graveyard']);
  });

  it('ParSum：山札の上からの召喚と革命チェンジ', () => {
    const s0 = newGame();
    mana(s0, 1);
    put(s0, 0, O.parsum.id, 'battle');
    const g = put(s0, 0, T.body.id, 'deck');
    expect(settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: g })).cards[g].zone).toBe('battle');

    const s1 = newGame();
    s1.phase = 'attack';
    put(s1, 0, O.parsum.id, 'battle');
    const atk = put(s1, 0, T.body.id, 'battle');
    const r = put(s1, 0, T.revo.id, 'deck');
    const s2 = act(s1, { type: 'ATTACK', player: 0, attacker: atk, target: { kind: 'player' } });
    expect((s2.pending as P).candidates ?? attackSwapCandidates(s2, reg, 0, atk)).toContain(r);
    const s3 = settle(s2, (p) => (p.candidates?.includes(r) ? [r] : true));
    expect(s3.cards[r].zone).toBe('battle');
    expect(s3.players[0].zones.deck.at(-1)).toBe(atk);
  });

  it('新世界秩序：2種のセルが揃えば唱え、手札のセルだけ墓地へ', () => {
    const s0 = newGame();
    mana(s0, 12);
    const a = put(s0, 0, O.souzou.id, 'hand');
    const b = put(s0, 0, O.hakai.id, 'mana');
    s0.cards[b].tapped = false;
    const foe = put(s0, 1, T.big.id, 'battle');
    const d = put(s0, 0, T.dragon.id, 'graveyard');
    expect(applyAction(s0, { type: 'PLAY_CARD', player: 0, iid: a }, reg).error).toBeTruthy();
    expect(applyAction(s0, { type: 'PLAY_CARD', player: 0, iid: a, side: 'twin' }, reg).error).toBeTruthy();
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: a, alt: 0 }), (p) => (p.candidates?.includes(d) ? [d] : undefined));
    expect(s.cards[foe].zone).toBe('hand');
    expect(s.cards[d].zone).toBe('battle');
    expect(s.cards[a].zone).toBe('graveyard');
    expect(s.cards[b].zone).toBe('mana');
  });

  it('ムロク：超次元ゾーンのウエポンを使って装備し、バトルで龍解する', () => {
    const s0 = newGame();
    mana(s0, 5);
    const m = put(s0, 0, O.muroku.id, 'battle');
    const w = put(s0, 0, O.world.id, 'hyperspatial');
    let s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: w }));
    expect(s.cards[w].equippedTo).toBe(m);
    const foe = put(s, 1, T.big.id, 'battle');
    s.cards[foe].tapped = true;
    s.phase = 'attack';
    s = settle(act(s, { type: 'ATTACK', player: 0, attacker: m, target: { kind: 'creature', iid: foe } }));
    expect(s.cards[w].flipped).toBe(true);
    expect(s.cards[w].under).toEqual([m]);
    expect(s.cards[foe].zone).toBe('graveyard');
    new Ctx(s, reg).moveCard(w, 'graveyard');
    expect([s.cards[w].zone, s.cards[m].zone]).toEqual(['hyperspatial', 'graveyard']);
  });
});

describe('26RP4 境界主クゥオーン・ゲルド（ディメンジョン・セル）', () => {
  const geldText = [
    '自分の墓地に《久遠の本質の光芒》、《久遠の本質の湧水》、《久遠の本質の燎火》、《久遠の本質の霊脈》が揃っていれば、合体させ、 [dd01] 支払って《境界主クゥオーン・ゲルド》を召喚してもよい。',
    'ワールド・ブレイカー',
    'このクリーチャーは、出たターンに相手プレイヤーを攻撃できる。',
    'このクリーチャーが攻撃する時、相手は、自身のエレメントを１つと、手札とマナゾーンにある自身のカードを１枚ずつ選び、それらを好きな順序で山札の下に置く。',
    'このクリーチャーが離れる時または自分がゲームに負ける時、かわりに自分の墓地にあるカードを４枚、シャッフルして山札の下に置いてもよい。',
  ];
  const cell = (name: string, civ: string, cost: string, text: string) => {
    const both = `境界主クゥオーン・ゲルド / ${name}`;
    return convertOfficialCard({ id: `geld-${name}`, detailUrl: '', faces: [
      { ...face(both, [], { civ: '闇', type: 'ディメンジョン・セル' }), cost: '', power: '', race: '', abilities: [] },
      { ...face(both, ['S・トリガー', text], { civ, type: 'ディメンジョン呪文' }), cost, power: '', race: '' },
      { ...face('境界主クゥオーン・ゲルド', geldText, { civ: '闇', type: 'ディメンジョン・スーパー・クリーチャー' }), cost: '666', power: '666666', race: '???' },
    ] } as never);
  };
  const cells = [
    cell('久遠の本質の光芒', '光', '5', '相手のクリーチャーをすべてタップする。'),
    cell('久遠の本質の湧水', '水', '2', 'カードを２枚引き、自分の手札を１枚捨てる。'),
    cell('久遠の本質の燎火', '火', '4', 'コストの合計が５以下になるように、相手のクリーチャーを２体まで選び、破壊する。'),
    cell('久遠の本質の霊脈', '自然', '3', '自分の山札の上から２枚をタップしてマナゾーンに置く。その後、カードを１枚、自分のマナゾーンから墓地に置く。'),
  ];
  const moon = c('久遠の本質の月面', ['このフィールドが出た時、自分の手札を２枚まで捨て、その後、こうして捨てたセル１つにつき、カードを１枚引く。', '自分のマナゾーンにあるツインパクトカードは、すべての文明を持つ。'], { type: 'ディメンジョン・フィールド', civ: 'ゼロ', cost: '2', power: '' });
  const fire = c('ひだけ', [], { civ: '火' });
  Object.assign(reg, buildRegistry([...SAMPLE_CARDS, ...Object.values(O), ...Object.values(T), ...cells, moon, fire]));
  const ready = () => {
    const s = newGame();
    return { s, iids: cells.map((x) => put(s, 0, x.id, 'graveyard')) };
  };
  const summon = () => {
    const { s, iids } = ready();
    mana(s, 1);
    return { s: settle(act(s, { type: 'PLAY_CARD', player: 0, iid: iids[1], alt: 0 })), geld: iids[1], iids };
  };

  it('読み取り：4種は別名のツインパクトで、保存し直しても変わらない', () => {
    expect([...cells, moon].map((x) => x.support)).toEqual(Array(5).fill('full'));
    expect(new Set(cells.map((x) => x.name)).size).toBe(4);
    expect(cells.map((x) => applyParsedEffects(x))).toEqual(cells);
    // 以前の版で保存した、合体後の面がないカードは「対応済み」にしない
    expect(applyParsedEffects({ ...cells[0], kingForm: undefined }).support).not.toBe('full');
  });

  it('墓地の4種を合体させ、闇1マナで召喚する', () => {
    const { s, geld, iids } = summon();
    expect([s.cards[geld].zone, def(s, reg, geld).name, def(s, reg, geld).type, power(s, reg, geld)]).toEqual(['battle', '境界主クゥオーン・ゲルド', 'creature', 666666]);
    expect([...s.cards[geld].under].sort()).toEqual(iids.filter((x) => x !== geld).sort());
    expect(s.players[0].zones.graveyard).toEqual([]);
  });

  it('1種でも足りない・闇マナがない時は召喚できない', () => {
    const a = ready();
    mana(a.s, 1);
    new Ctx(a.s, reg).moveCard(a.iids[3], 'mana');
    expect(canPlayAlt(a.s, reg, 0, a.iids[0], 0)).toBe(false);
    const b = ready();
    put(b.s, 0, fire.id, 'mana');
    expect(canPlayAlt(b.s, reg, 0, b.iids[0], 0)).toBe(false);
  });

  it('手札からはセル側を使えず、呪文側だけ唱えられる', () => {
    const s = newGame();
    mana(s, 2);
    const x = put(s, 0, cells[1].id, 'hand');
    expect([canPlay(s, reg, 0, x), canPlay(s, reg, 0, x, 'twin')]).toEqual([false, true]);
    const after = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: x, side: 'twin' }));
    expect([after.cards[x].zone, after.players[0].zones.hand.length]).toEqual(['graveyard', 1]);
  });

  it('出たターンに攻撃でき、相手はエレメント・手札・マナを1枚ずつ山札の下に置く', () => {
    const { s: s0, geld } = summon();
    const foe = [put(s0, 1, T.big.id, 'battle'), put(s0, 1, T.big.id, 'hand'), put(s0, 1, T.big.id, 'mana')];
    s0.phase = 'attack';
    const s = settle(act(s0, { type: 'ATTACK', player: 0, attacker: geld, target: { kind: 'player' } }));
    expect(foe.map((x) => s.cards[x].zone)).toEqual(['deck', 'deck', 'deck']);
    expect(s.players[1].zones.deck.slice(0, 3).sort()).toEqual([...foe].sort());
  });

  it('離れる時：墓地の4枚を山札の下に置いてとどまる。足りなければ4枚とも墓地へ', () => {
    const kill = (n: number) => {
      const { s, geld, iids } = summon();
      const grave = Array.from({ length: n }, () => put(s, 0, T.big.id, 'graveyard'));
      s.activePlayer = 1;
      const x = put(s, 1, T.musha.id, 'hand');
      const m = put(s, 1, T.mana.id, 'mana');
      s.cards[m].tapped = false;
      return { s: settle(act(s, { type: 'PLAY_CARD', player: 1, iid: x })), geld, iids, grave };
    };
    const a = kill(4);
    expect(a.s.cards[a.geld].zone).toBe('battle');
    expect(a.s.players[0].zones.deck.slice(0, 4).sort()).toEqual([...a.grave].sort());
    const b = kill(3);
    expect(b.iids.map((x) => b.s.cards[x].zone)).toEqual(Array(4).fill('graveyard'));
  });

  it('月面：捨てたカードのうちセルの数だけ引く', () => {
    const s = newGame();
    mana(s, 2);
    const f = put(s, 0, moon.id, 'hand');
    put(s, 0, cells[0].id, 'hand');
    put(s, 0, T.big.id, 'hand');
    const after = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: f }));
    expect([after.players[0].zones.graveyard.length, after.players[0].zones.hand.length]).toEqual([2, 1]);
  });

  it('月面は無色なので、マナの文明を問わず使える', () => {
    const s = newGame();
    const f = put(s, 0, moon.id, 'hand');
    put(s, 0, fire.id, 'mana');
    expect(canPlay(s, reg, 0, f)).toBe(false);
    put(s, 0, fire.id, 'mana');
    expect(canPlay(s, reg, 0, f)).toBe(true);
    expect(settle(act(s, { type: 'PLAY_CARD', player: 0, iid: f })).cards[f].zone).toBe('battle');
  });

  it('ゲームに負ける時：墓地の4枚を山札の下に置いて負けない', () => {
    const { s, geld } = summon();
    const grave = Array.from({ length: 4 }, () => put(s, 0, T.big.id, 'graveyard'));
    const foe = put(s, 1, T.big.id, 'battle');
    s.activePlayer = 1;
    s.phase = 'attack';
    const after = settle(act(s, { type: 'ATTACK', player: 1, attacker: foe, target: { kind: 'player' } }));
    expect([after.gameOverReason, after.cards[geld].zone]).toEqual([null, 'battle']);
    expect(grave.map((x) => after.cards[x].zone)).toEqual(Array(4).fill('deck'));
  });
});
