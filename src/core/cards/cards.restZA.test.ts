import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { attackTargets, cannotLose, keywords } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_ZA } from './officialRestZA';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `rz-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

/** 定義の文を、含まれる語で探す */
const K = Object.keys(REST_ZA);
const k = (part: string) => K.find((x) => x.includes(part))!;
const T = {
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000', cost: '7' }),
  evo: c('しんか', [], { type: '進化クリーチャー' }),
  unk: c('あんのうん', [], { race: 'アンノウン' }),
  momo: c('モモキング', [], { power: '5000' }),
  lose: c('まけない', k('誰もゲームに負けない')),
  donbo: spell('どんどん', k('こうして墓地に置いたカード以下')),
  ward: spell('ぼうへき', k('呪文によって選ばれない')),
  raid: spell('れいど', k('山札に加え、シャッフル')),
  momoS: spell('ももじゅもん', k('《モモキング》')),
  zara: c('つらとぅ', k('相手の手札が自分のより')),
  splus: c('らでぃお', k('スーパー・シールド・プラス')),
  nyu: c('にゅろん', k('同じ名前のカードが２枚')),
  giga: c('ぎが', k('自分の進化クリーチャーを攻撃')),
  reo: c('れお', k('コストを支払わずに進化クリーチャー'), { type: 'クロスギア', power: '' }),
  aqua: c('あくあ', k('２枚目に置く')),
  horu: spell('ほる', k('光または自然')),
  katsu: spell('かつ', k('アタック・チャンス-エグザイル')),
  zodi: spell('ぞでぃ', k('マナ武装')),
  aegis: c('いーじす', k('アンノウン以外'), { race: 'アンノウン' }),
  sng: c('しんがー', k('シールドが２つ以上手札')),
  mag: c('まぐねっと', k('手札以外のゾーン')),
  fre: c('ふれで', k('このクリーチャーの下に置く')),
  desu: c('ですねー', k('見ないで選ばせる')),
  sp: spell('ひく', 'カードを１枚引く。'),
  boost: spell('まなぞう', '自分の山札の上から１枚目をマナゾーンに置く。'),
  kill: spell('はかい', '自分のクリーチャーを１体選び、破壊する。'),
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


describe('残り組Aの定義', () => {
  it('手動の行がない', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });

  const mana = (s: GameState, n: number) =>
    Array.from({ length: n }, () => {
      const x = put(s, 0, T.mana.id, 'mana');
      s.cards[x].tapped = false;
      return x;
    });
  const castCard = (s: GameState, id: string, pick?: Pick) => {
    mana(s, 8);
    return settle(act(s, { type: 'PLAY_CARD', player: 0, iid: put(s, 0, id, 'hand') }), pick);
  };
  const attack = (s: GameState, iid: string) => settle(act(s, { type: 'ATTACK', player: 0, attacker: iid, target: { kind: 'player' } } as never));
  const count = (s: GameState, p: PlayerId, z: ZoneName) => s.players[p].zones[z].length;

  it('ドンドン：墓地に置いたカード以下のコストだけ破壊できる', () => {
    let s = newGame();
    const small = put(s, 1, T.body.id, 'battle');
    const large = put(s, 1, T.big.id, 'battle');
    s = castCard(s, T.donbo.id);
    expect(s.cards[large].zone).toBe('battle');
    expect(count(s, 0, 'hand')).toBe(1);
    expect(s.cards[small].zone).toBe('graveyard');
  });
  it('防壁：自分のクリーチャーは呪文で選ばれない', () => {
    let s = newGame();
    const x = put(s, 0, T.body.id, 'battle');
    s = castCard(s, T.ward.id);
    expect(keywords(s, reg, x).untargetableBySpellCost).toBe(999);
  });
  it('レイド：唱えた後は山札に加える', () => {
    const s = castCard(newGame(), T.raid.id);
    expect(count(s, 0, 'graveyard')).toBe(0);
  });
  it('誰もゲームに負けない', () => {
    const s = castCard(newGame(), T.lose.id);
    expect(cannotLose(s, reg, 0, false)).toBeTruthy();
    expect(cannotLose(s, reg, 1, false)).toBeTruthy();
  });
  it('モモキング：相手の攻撃はモモキングへ', () => {
    let s = newGame();
    const m = put(s, 0, T.momo.id, 'battle');
    s.cards[m].tapped = true;
    const other = put(s, 0, T.body.id, 'battle');
    s.cards[other].tapped = true;
    const foe = put(s, 1, T.body.id, 'battle');
    s = castCard(s, T.momoS.id);
    expect(attackTargets(s, reg, 1, foe)).toEqual([{ kind: 'creature', iid: m }]);
  });
  it('ギガジョーカー：選んだクリーチャーは進化クリーチャーを攻撃する', () => {
    let s = newGame();
    put(s, 0, T.giga.id, 'battle');
    const e = put(s, 0, T.evo.id, 'battle');
    s.cards[e].tapped = true;
    const foe = put(s, 1, T.body.id, 'battle');
    s = settle(act(s, { type: 'END_TURN', player: 0 } as never));
    expect(attackTargets(s, reg, 1, foe)).toEqual([{ kind: 'creature', iid: e }]);
  });
  it('ツラトゥストラ：相手が多ければ引いてマナを置く', () => {
    const s = newGame();
    for (let i = 0; i < 4; i++) put(s, 1, T.body.id, 'hand');
    for (let i = 0; i < 12; i++) put(s, 1, T.mana.id, 'mana');
    const after = castCard(s, T.zara.id);
    expect(count(after, 0, 'hand')).toBe(1);
    expect(count(after, 0, 'mana')).toBe(9);
  });
  it('ニュロン：同じ名前の2枚を手札に', () => {
    const s = castCard(newGame(), T.nyu.id);
    expect(count(s, 0, 'hand')).toBe(2);
  });
  it('アクア：手札1枚を山札の上から2枚目へ', () => {
    const s = newGame();
    const h = put(s, 0, T.body.id, 'hand');
    const after = castCard(s, T.aqua.id);
    expect(after.players[0].zones.deck.at(-2)).toBe(h);
  });
  it('ほる：光か自然なら引ける', () => {
    const s = newGame();
    put(s, 0, T.mana.id, 'graveyard');
    const after = castCard(s, T.horu.id);
    expect(count(after, 0, 'hand')).toBe(2);
  });
  it('ゾディアック：光のマナがあれば次はアンタップしない', () => {
    const s = newGame();
    const foe = put(s, 1, T.body.id, 'battle');
    s.lastChosen = [foe];
    const after = castCard(s, T.zodi.id);
    expect(after.cards[foe].skipUntap).toBeTruthy();
  });
  it('イージス：アンノウン以外を山札に加えて引く', () => {
    const s = newGame();
    const a = put(s, 0, T.body.id, 'battle');
    const b = put(s, 1, T.body.id, 'battle');
    const u = put(s, 1, T.unk.id, 'battle');
    const after = castCard(s, T.aegis.id);
    expect(after.cards[a].zone).not.toBe('battle');
    expect(after.cards[b].zone).not.toBe('battle');
    expect(after.cards[u].zone).toBe('battle');
    expect(count(after, 0, 'hand')).toBe(1);
    expect(count(after, 1, 'hand')).toBe(1);
  });
  it('マグネット：手札以外からマナに置くと1枚墓地へ', () => {
    const s = newGame();
    mana(s, 8);
    const b = put(s, 0, T.boost.id, 'hand');
    const settled = settle(s);
    const before = count(settled, 0, 'graveyard');
    put(settled, 0, T.mag.id, 'battle');
    const after = settle(act(settled, { type: 'PLAY_CARD', player: 0, iid: b }));
    expect(count(after, 0, 'graveyard')).toBe(before + 2);
    expect(count(after, 0, 'mana')).toBe(8);
  });
  it('フレデリック：破壊されたら下に置いて引く', () => {
    const s = newGame();
    const f = put(s, 0, T.fre.id, 'battle');
    const v = put(s, 0, T.body.id, 'battle');
    const after = castCard(s, T.kill.id, (p) => (p.candidates?.includes(v) ? [v] : undefined));
    expect(after.cards[f].under).toEqual([v]);
    expect(count(after, 0, 'hand')).toBe(1);
  });
  it('デスネークニア：攻撃で引き、相手に選ばせた1枚を使える', () => {
    const s = newGame();
    const d = put(s, 0, T.desu.id, 'battle');
    put(s, 0, T.body.id, 'mana');
    const after = attack(s, d);
    expect(after.pending).toBeFalsy();
    expect(after.players[0].zones.battle.length).toBe(2);
  });
});

