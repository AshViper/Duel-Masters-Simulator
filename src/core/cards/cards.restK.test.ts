import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { keywords, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_K } from './officialRestK';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestK.ts）
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `rh-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

/** 定義の文を、含まれる語で探す */
const L = (part: string): string => {
  const hit = Object.keys(REST_K).filter((k) => k.includes(part));
  if (hit.length !== 1) throw new Error(`${part}: ${hit.length}件`);
  return hit[0];
};
const GR = { type: 'GRクリーチャー' };
const AURA = { type: 'オレガ・オーラ' };
const T = {
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000', cost: '7' }),
  gr: c('じーあーる', [], { ...GR, civ: '水' }),
  plain: c('ふつうおーら', [], { ...AURA, cost: '5' }),
  block: c('ぶろっく', 'ブロッカー'),
  joker: c('じょーかー', [], { race: 'ジョーカーズ' }),
  sp: spell('ただのじゅもん', '相手のクリーチャーを１体、破壊する。'),
  bounce: spell('もどす', '相手のクリーチャーを１体選び、持ち主の手札に戻す。'),
  kill: spell('はかい', '自分のクリーチャーを１体選び、破壊する。'),
  gayon: c('ガヨンダム', L('自分の手札から捨ててもよい'), GR),
  ima: c('イマムーグ', [L('攻撃先をそのクリーチャー'), L('墓地以外のゾーン')]),
  guim: c('グィムショウ', L('墓地をシャッフルし')),
  jude: c('ジュデ', L('コスト６以下のオーラをすべて'), AURA),
  jikuu: spell('じくう', [L('自分の墓地に呪文が４枚以上'), 'カードを１枚引く。']),
  daft: c('ダフト', L('カードを４枚、自分の墓地から')),
  pendra: c('ペンドラ', L('シールド１枚につき、相手は'), AURA),
  bravo: c('ブラボー', L('各ターン最初の攻撃の終わり'), { ...GR, civ: '火' }),
  blanky: c('ブランキー', L('そのシールドをブレイクさせてもよい')),
  yama: c('ヤマイオン', L('コスト７以下のオーラを１枚'), AURA),
  tate: spell('たて', L('進化ではないクリーチャーを１体選び')),
  wana: spell('わな', L('文明を１つ選ぶ')),
  dogu: c('どぐう', [L('１体につき１回、GR召喚'), L('シールド・セイバー')]),
  zark: c('ザーク', L('これに付いているオーラを２枚'), GR),
  sukima: c('スキマ', L('１体も攻撃していなければ')),
  jiggy: c('ジギー', L('数字を１つ選んで言う')),
  dowan: spell('ドワン', L('シールドを１つ選んで見る')),
  fab: c('ファブノーレ', L('このクリーチャーがタップした時')),
  gappa: c('ガッパゼオ', L('バトルに勝った時'), { ...AURA, power: '9000' }),
  parry: c('パーリ', L('自分の墓地からマナゾーンに置く'), GR),
  schild: c('シルト', L('それぞれ１枚選び')),
  pia: c('ピアニー', L('自分のGRクリーチャーが攻撃した時')),
  una: c('ウナバレズ', [L('すでに他のオーラ'), L('タップしているクリーチャーは選べない')], { ...AURA, cost: '4' }),
  zgs: spell('ざいごくさつ', L('破壊されたクリーチャーより小さければ')),
  nido: c('ニドギュリオン', L('手札からカードを使った時')),
  raf: c('ラフシア', L('バトル中のパワーを+3000'), { ...GR, power: '1000' }),
  pomi: c('ポミリン', [L('すべて多色なら'), L('多色カードがタップして')], { cost: '2' }),
  ribu: c('リブリジオ', L('クリーチャーではないカードを１枚')),
  kuma: c('クマニャー', L('オーラが２枚以上付いていたら、相手のクリーチャー'), AURA),
  kizuna: spell('きずな', L('相手のクリーチャーを１体選び、タップする。')),
  nobi: c('ノビアミール', L('山札または超GR'), AURA),
  dalk: c('ダラク', L('それを自分の墓地に置いてもよい')),
  hasi: c('ハーシル', L('次の相手のターンのはじめに')),
  soup: spell('スープリンス', L('相手のカードを１枚、バトルゾーンから')),
  porn: c('ポルンデル', L('自分のマナゾーンから使ってもよい'), AURA),
  fari: c('ファリーエ', L('２枚以上付いていたら、GR召喚'), AURA),
  resq: spell('レスきゅん', Object.keys(REST_K).find((k) => k.startsWith('バトルゾーンにある自分のGRクリーチャー１体につき、自分の山札'))!),
  arna: c('アルナーシ', L('裏向きにして、新しいシールドとして自分')),
  peep: spell('ピーピング', L('相手はそれを見せる')),
  denpa: spell('でんぱ', L('－2000')),
  camp: spell('キャンプ', L('パワー4000以下')),
  cap: c('アアルカイト', L('ターンの残りをとばす'), { ...GR, civ: '水' }),
  raga: c('ドラガン', [L('これをバトルゾーンから自分の墓地'), L('山札の一番上に置いてもよい')], AURA),
  gyu: c('ギュウジンまる', L('自分はゲームに勝つ')),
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
/** 超GRに置く（最後に置いたものが一番上） */
const gz = (s: GameState, cardId: string, player: PlayerId = 0): string => {
  const x = put(s, player, cardId, 'hand');
  s.players[player].zones.hand = s.players[player].zones.hand.filter((y) => y !== x);
  s.players[player].zones.grZone.push(x);
  s.cards[x].zone = 'grZone';
  return x;
};
const aura = (s: GameState, cardId: string, host: string): string => {
  const x = put(s, s.cards[host].owner, cardId, 'battle');
  s.cards[x].equippedTo = host;
  return x;
};
const attack = (s: GameState, iid: string, target?: string, pick?: Pick, player: PlayerId = 0) =>
  settle(act(s, { type: 'ATTACK', player, attacker: iid, target: target ? { kind: 'creature', iid: target } : { kind: 'player' } }), pick);
const foeTurn = (s: GameState) => {
  s.activePlayer = 1;
  s.phase = 'main';
};
const setup = (n = 5) => {
  const s = newGame();
  mana(s, n);
  return s;
};
const some = (s: GameState, player: PlayerId, id: string, zone: ZoneName, n: number) => Array.from({ length: n }, () => put(s, player, id, zone));

describe('rp10', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('攻撃先の変更：他のタップしているクリーチャーをアンタップできる', () => {
    const s0 = newGame();
    foeTurn(s0);
    put(s0, 0, T.ima.id, 'battle');
    const mine = put(s0, 0, T.big.id, 'battle');
    s0.cards[mine].tapped = true;
    put(s0, 0, T.body.id, 'shield');
    const foe = put(s0, 1, T.body.id, 'battle');
    const s = attack(s0, foe, undefined, (p) => (p.kind === 'block' ? [mine] : p.candidates?.includes(mine) ? [mine] : undefined), 1);
    expect(s.cards[foe].zone).toBe('graveyard');
    expect(s.cards[mine].tapped).toBe(false);
    expect(s.players[0].zones.shield.length).toBe(1);
  });
  it('5体以上いれば手札に戻らないが、破壊はされる', () => {
    for (const [n, id, zone] of [[4, T.bounce.id, 'battle'], [3, T.bounce.id, 'hand'], [4, T.sp.id, 'graveyard']] as const) {
      const s0 = setup();
      put(s0, 1, T.ima.id, 'battle');
      const [x] = some(s0, 1, T.body.id, 'battle', n);
      expect(cast(s0, id, (p) => (p.candidates?.includes(x) ? [x] : undefined)).cards[x].zone).toBe(zone);
    }
  });
  it('墓地に置かれたら墓地を山札の下へ', () => {
    const s0 = setup();
    const g = put(s0, 0, T.guim.id, 'battle');
    const o = put(s0, 0, T.body.id, 'graveyard');
    const s = cast(s0, T.kill.id);
    expect([s.cards[g].zone, s.cards[o].zone]).toEqual(['deck', 'deck']);
  });
  it('ブレイクした数だけ表向きにしてオーラを出す／捨てさせて墓地へ', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.big.id, 'battle');
    aura(s0, T.jude.id, a);
    aura(s0, T.pendra.id, a);
    some(s0, 1, T.body.id, 'shield', 2);
    const hand = some(s0, 1, T.body.id, 'hand', 1);
    const top = put(s0, 0, T.plain.id, 'hand');
    new Ctx(s0, reg).moveCard(top, 'deck');
    const before = s0.players[1].zones.deck.length;
    const s = attack(s0, a);
    expect(s.cards[top].zone).toBe('battle');
    expect(s.players[1].zones.deck.length).toBe(before - 1);
    // 手札1枚＋ブレイクされた1枚から1枚捨てる
    expect(s.players[1].zones.hand.length).toBe(1);
    expect(hand.length).toBe(1);
  });
  it('墓地に呪文4枚でS・トリガー', () => {
    for (const n of [3, 4]) {
      const s0 = newGame();
      foeTurn(s0);
      some(s0, 0, T.sp.id, 'graveyard', n);
      const sh = put(s0, 0, T.jikuu.id, 'shield');
      const s = attack(s0, put(s0, 1, T.body.id, 'battle'), undefined, undefined, 1);
      expect(s.cards[sh].zone).toBe(n === 4 ? 'graveyard' : 'hand');
    }
  });
  it('墓地4枚で破壊をまぬがれる', () => {
    for (const n of [3, 4]) {
      const s0 = setup();
      const d = put(s0, 0, T.daft.id, 'battle');
      some(s0, 0, T.body.id, 'graveyard', n);
      expect(cast(s0, T.kill.id).cards[d].zone).toBe(n === 4 ? 'battle' : 'graveyard');
    }
  });
  it('各ターン最初の攻撃の終わりだけアンタップ', () => {
    const s0 = setup();
    const b = put(s0, 0, T.bravo.id, 'battle');
    some(s0, 1, T.body.id, 'shield', 3);
    let s = attack(s0, b);
    expect(s.cards[b].tapped).toBe(false);
    s = attack(s, b);
    expect(s.cards[b].tapped).toBe(true);
  });
  it('ブレイクさせないなら2枚引く', () => {
    for (const mode of ['0', '1']) {
      const s0 = newGame();
      const b = put(s0, 0, T.blanky.id, 'battle');
      some(s0, 1, T.body.id, 'shield', 3);
      const seen: PlayerId[] = [];
      const s = attack(s0, b, undefined, (p) => {
        if (p.kind !== 'chooseMode') return undefined;
        seen.push(p.player);
        return [mode];
      });
      expect(seen).toEqual([1]);
      expect(s.players[0].zones.hand.length).toBe(mode === '0' ? 0 : 2);
      expect(s.players[1].zones.shield.length).toBe(mode === '0' ? 1 : 2);
    }
  });
  it('マナを増やし、マナのオーラを同じクリーチャーに付ける', () => {
    const s0 = setup();
    const [g] = some(s0, 0, T.gr.id, 'battle', 2);
    const o = some(s0, 0, T.plain.id, 'mana', 2);
    const s = cast(s0, T.yama.id, (p) => (p.kind === 'confirm' ? false : p.candidates?.includes(g) ? [g] : p.candidates?.includes(o[0]) ? o : undefined));
    expect(s.players[0].zones.mana.length).toBe(5 + 2);
    expect(o.map((x) => s.cards[x].equippedTo)).toEqual([g, g]);
  });
  it('クリーチャーを持ち主のシールドへ', () => {
    const s0 = setup();
    const f = put(s0, 1, T.body.id, 'battle');
    const s = cast(s0, T.tate.id);
    expect([s.cards[f].zone, s.cards[f].faceUp]).toEqual(['shield', false]);
  });
  it('選んだ文明のクリーチャーは自分を攻撃できない', () => {
    const s0 = setup();
    const dark = put(s0, 1, T.body.id, 'battle');
    const water = put(s0, 1, T.gr.id, 'battle');
    const s = cast(s0, T.wana.id, (p) => (p.kind === 'chooseMode' ? ['2'] : undefined));
    expect(!!keywords(s, reg, dark).cannotAttackPlayers).toBe(true);
    expect(!!keywords(s, reg, water).cannotAttackPlayers).toBe(false);
  });
  it('ブロッカーの数だけGR召喚し、GRにシールド・セイバー', () => {
    const s0 = setup();
    some(s0, 0, T.block.id, 'battle', 2);
    const g = [gz(s0, T.gr.id), gz(s0, T.gr.id), gz(s0, T.gr.id)];
    const s = cast(s0, T.dogu.id);
    expect(g.map((x) => s.cards[x].zone)).toEqual(['grZone', 'battle', 'battle']);
    expect(keywords(s, reg, g[2]).shieldSaver).toBe(true);
  });
  it('付いているオーラ2枚を山札の下に置いてとどまる', () => {
    const s0 = setup();
    const z = put(s0, 0, T.zark.id, 'battle');
    const other = put(s0, 0, T.big.id, 'battle');
    const far = aura(s0, T.plain.id, other);
    const a1 = aura(s0, T.plain.id, z);
    const kill = (s: GameState) => cast(s, T.kill.id, (p) => (p.candidates?.includes(z) ? [z] : undefined));
    expect(kill(structuredClone(s0)).cards[z].zone).toBe('grZone');
    const a2 = aura(s0, T.plain.id, z);
    const s = kill(s0);
    expect([z, a1, a2, far].map((x) => s.cards[x].zone)).toEqual(['battle', 'deck', 'deck', 'battle']);
  });
  it('攻撃しなかった相手は捨てる', () => {
    for (const atk of [false, true]) {
      const s0 = newGame();
      foeTurn(s0);
      put(s0, 0, T.sukima.id, 'battle');
      some(s0, 0, T.body.id, 'shield', 2);
      const f = put(s0, 1, T.body.id, 'battle');
      const h = put(s0, 1, T.body.id, 'hand');
      let s = atk ? attack(s0, f, undefined, undefined, 1) : s0;
      s = settle(act(s, { type: 'END_TURN', player: 1 }));
      expect(s.cards[h].zone).toBe(atk ? 'hand' : 'graveyard');
    }
  });
  it('選んだ数字と同じコストのシールドは墓地へ', () => {
    for (const [n, zone] of [['1', 'graveyard'], ['2', 'hand']]) {
      const s0 = newGame();
      const sh = put(s0, 1, T.body.id, 'shield');
      const s = attack(s0, put(s0, 0, T.jiggy.id, 'battle'), undefined, (p) => (p.kind === 'chooseMode' ? [n] : undefined));
      expect(s.cards[sh].zone).toBe(zone);
    }
  });
  it('シールドを見て入れ替える', () => {
    const s0 = setup();
    const sh = put(s0, 1, T.body.id, 'shield');
    const s = cast(s0, T.dowan.id, (p) => (p.candidates?.includes(sh) ? [sh] : undefined));
    expect(s.players[1].zones.deck[0]).toBe(sh);
    expect(s.players[1].zones.shield.length).toBe(1);
  });
  it('タップした時マナから出す', () => {
    const s0 = newGame();
    const m = put(s0, 0, T.body.id, 'mana');
    put(s0, 0, T.big.id, 'mana');
    put(s0, 1, T.body.id, 'shield');
    const s = attack(s0, put(s0, 0, T.fab.id, 'battle'));
    expect(s.cards[m].zone).toBe('battle');
    expect(s.players[0].zones.mana.length).toBe(1);
  });
  it('バトルに勝ったらオーラの数だけGR召喚', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.big.id, 'battle');
    aura(s0, T.gappa.id, a);
    aura(s0, T.plain.id, a);
    const g = [gz(s0, T.gr.id), gz(s0, T.gr.id), gz(s0, T.gr.id)];
    const f = put(s0, 1, T.body.id, 'battle');
    s0.cards[f].tapped = true;
    const s = attack(s0, a, f);
    expect(g.filter((x) => s.cards[x].zone === 'battle').length).toBe(2);
  });
  it('マナドライブ（J）：捨てて引く・墓地からマナへ', () => {
    const s0 = setup();
    put(s0, 0, T.joker.id, 'mana');
    const j = put(s0, 0, T.joker.id, 'hand');
    const g = put(s0, 0, T.joker.id, 'graveyard');
    put(s0, 0, T.block.id, 'battle');
    put(s0, 0, T.block.id, 'battle');
    gz(s0, T.gayon.id);
    gz(s0, T.parry.id);
    const s = cast(s0, T.dogu.id, (p) => (p.candidates?.includes(j) ? [j] : undefined));
    expect(s.cards[g].zone).toBe('mana');
    expect(s.cards[j].zone).toBe('graveyard');
    expect(s.players[0].zones.hand.length).toBe(2);
  });
  it('各プレイヤーが手札をシールドへ', () => {
    const s0 = setup();
    const a = put(s0, 0, T.body.id, 'hand');
    const b = put(s0, 1, T.body.id, 'hand');
    const s = cast(s0, T.schild.id, (p) => (p.candidates?.includes(b) ? (expect(p.player).toBe(1), [b]) : undefined));
    expect([s.cards[a].zone, s.cards[b].zone]).toEqual(['shield', 'shield']);
  });
  it('GRが攻撃したら相手をタップ', () => {
    const s0 = newGame();
    put(s0, 0, T.pia.id, 'battle');
    put(s0, 1, T.body.id, 'shield');
    const f = put(s0, 1, T.body.id, 'battle');
    expect(attack(s0, put(s0, 0, T.gr.id, 'battle')).cards[f].tapped).toBe(true);
  });
  it('オーラが付いているクリーチャーに付けるなら2軽減', () => {
    const s0 = setup(2);
    const h = put(s0, 0, T.big.id, 'battle');
    put(s0, 0, T.body.id, 'battle');
    gz(s0, T.gr.id);
    const u = put(s0, 0, T.una.id, 'hand');
    expect(applyAction(s0, { type: 'PLAY_CARD', player: 0, iid: u, alt: 0 } as Action, reg).error).toBeTruthy();
    aura(s0, T.plain.id, h);
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: u, alt: 0 } as Action));
    expect(s.cards[u].equippedTo).toBe(h);
    expect(keywords(s, reg, h).untargetable).toBeFalsy();
    s.cards[h].tapped = true;
    expect(keywords(structuredClone(s), reg, h).untargetable).toBe(true);
  });
  it('破壊したクリーチャーよりコストが小さいオーラは出し、そうでなければ手札へ', () => {
    for (const [id, zone] of [[T.big.id, 'battle'], [T.body.id, 'hand']] as const) {
      const s0 = setup();
      put(s0, 0, T.body.id, 'battle');
      put(s0, 1, id, 'battle');
      const o = put(s0, 0, T.plain.id, 'graveyard');
      expect(cast(s0, T.zgs.id).cards[o].zone).toBe(zone);
    }
  });
  it('手札から使った時だけアンタップ（S・トリガーは数えない）', () => {
    expect(reg[T.nido.id].abilities![0]).toMatchObject({ when: 'onPlay', castFrom: 'hand', duringTurn: 'self', who: 'opponent' });
    const s0 = newGame();
    const n = put(s0, 0, T.nido.id, 'battle');
    s0.cards[n].tapped = true;
    for (const [from, tapped] of [['shield', true], [undefined, false]] as const) {
      const s = structuredClone(s0);
      const h = put(s, 1, T.body.id, 'hand');
      const ctx = new Ctx(s, reg);
      ctx.emit({ type: 'CARD_PLAYED', player: 1, iid: h, ...(from ? { from } : {}) });
      ctx.run();
      expect(s.cards[n].tapped).toBe(tapped);
    }
  });
  it('バトル中のパワー', () => {
    const s0 = setup();
    const r = put(s0, 0, T.raf.id, 'battle');
    const f = put(s0, 1, T.body.id, 'battle');
    s0.cards[f].tapped = true;
    expect(attack(s0, r, f).cards[f].zone).toBe('graveyard');
  });
  it('マナがすべて多色なら軽減し、多色のマナはアンタップする', () => {
    const s0 = setup(1);
    const p = put(s0, 0, T.pomi.id, 'hand');
    let s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: p }));
    expect(s.cards[p].zone).toBe('battle');
    s = structuredClone(s);
    for (const owner of [0, 1] as PlayerId[]) {
      const m = put(s, owner, T.mana.id, 'hand');
      const ctx = new Ctx(s, reg);
      ctx.moveCard(m, 'mana');
      ctx.run();
      expect(s.cards[m].tapped).toBe(false);
    }
  });
  it('クリーチャーではないカードをマナへ', () => {
    const s0 = newGame();
    const f = put(s0, 1, T.big.id, 'battle');
    const o = aura(s0, T.plain.id, f);
    put(s0, 1, T.body.id, 'shield');
    const s = attack(s0, put(s0, 0, T.ribu.id, 'battle'));
    expect([s.cards[o].zone, s.cards[f].zone]).toEqual(['mana', 'battle']);
  });
  it('オーラが2枚以上付いていたら', () => {
    for (const n of [0, 1]) {
      const s0 = setup();
      const h = put(s0, 0, T.big.id, 'battle');
      for (let i = 0; i < n; i++) aura(s0, T.plain.id, h);
      const f = put(s0, 1, T.body.id, 'battle');
      expect(cast(s0, T.kuma.id).cards[f].zone).toBe(n ? 'mana' : 'battle');
      const s1 = newGame();
      const h1 = put(s1, 0, T.big.id, 'battle');
      aura(s1, T.fari.id, h1);
      for (let i = 0; i < n; i++) aura(s1, T.plain.id, h1);
      const g = gz(s1, T.gr.id);
      put(s1, 1, T.body.id, 'shield');
      expect(attack(s1, h1).cards[g].zone).toBe(n ? 'battle' : 'grZone');
    }
  });
  it('GRの数だけタップ・マナ加速・コスト以下を墓地へ', () => {
    const s0 = setup();
    some(s0, 0, T.gr.id, 'battle', 2);
    const f = some(s0, 1, T.body.id, 'battle', 3);
    let s = cast(s0, T.kizuna.id);
    expect(f.filter((x) => s.cards[x].tapped).length).toBe(2);
    s = cast(s, T.resq.id);
    expect(s.players[0].zones.mana.length).toBe(7);
    const big = put(s, 1, T.big.id, 'battle');
    s = cast(s, T.soup.id);
    expect(f.filter((x) => s.cards[x].zone === 'graveyard').length).toBe(1);
    expect(s.cards[big].zone).toBe('battle');
  });
  it('山札か超GRの上を見て下に置く', () => {
    const s0 = setup();
    put(s0, 0, T.big.id, 'battle');
    const g = [gz(s0, T.gr.id), gz(s0, T.gr.id)];
    const s = cast(s0, T.nobi.id, (p) => (p.kind === 'confirm' ? false : p.kind === 'chooseMode' ? ['1'] : undefined));
    expect(s.players[0].zones.grZone).toEqual([g[1], g[0]]);
    const top = s0.players[0].zones.deck.at(-1)!;
    const s2 = cast(s0, T.nobi.id, (p) => (p.kind === 'confirm' ? false : p.kind === 'chooseMode' ? ['0'] : undefined));
    expect(s2.players[0].zones.deck[0]).toBe(top);
  });
  it('山札の上を見て墓地へ', () => {
    const s0 = setup();
    const top = s0.players[0].zones.deck.at(-1)!;
    expect(cast(s0, T.dalk.id).cards[top].zone).toBe('graveyard');
    expect(cast(s0, T.dalk.id, (p) => (p.candidates?.includes(top) ? [] : undefined)).players[0].zones.deck.at(-1)).toBe(top);
  });
  it('次の相手のターンのはじめに戻る', () => {
    const s0 = setup();
    const h = put(s0, 0, T.hasi.id, 'battle');
    let s = cast(s0, T.kill.id);
    expect(s.cards[h].zone).toBe('graveyard');
    s = settle(act(s, { type: 'END_TURN', player: 0 }));
    expect(s.cards[h].zone).toBe('battle');
  });
  it('マナゾーンからオーラを使う', () => {
    const s0 = setup();
    const h = put(s0, 0, T.big.id, 'battle');
    const o = put(s0, 0, T.porn.id, 'mana');
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: o, alt: 0 } as Action));
    expect(s.cards[o].equippedTo).toBe(h);
  });
  it('破壊されるかわりにシールドへ', () => {
    const s0 = setup();
    const a = put(s0, 0, T.arna.id, 'battle');
    const s = cast(s0, T.kill.id);
    expect([s.cards[a].zone, s.cards[a].faceUp]).toEqual(['shield', false]);
  });
  it('相手の手札を見せる・2体まで－2000・パワー4000以下は攻撃できない', () => {
    const s0 = setup();
    const h = put(s0, 1, T.body.id, 'hand');
    const [a, b] = some(s0, 1, T.body.id, 'battle', 2);
    const big = put(s0, 1, T.big.id, 'battle');
    let s = cast(s0, T.peep.id);
    expect(s.cards[h].zone).toBe('hand');
    s = cast(s, T.denpa.id, (p) => (p.candidates?.includes(a) ? [a, b] : undefined));
    expect([power(s, reg, a), power(s, reg, b)]).toEqual([1000, 1000]);
    s = cast(s, T.camp.id);
    expect([a, big].map((x) => !!keywords(s, reg, x).cannotAttackPlayers)).toEqual([true, false]);
  });
  it('4体を超GRの下に置いてターンの残りをとばす', () => {
    const s0 = newGame();
    foeTurn(s0);
    const cap = put(s0, 0, T.cap.id, 'battle');
    const g = some(s0, 0, T.gr.id, 'battle', 4);
    const sh = put(s0, 0, T.body.id, 'shield');
    const s = attack(s0, put(s0, 1, T.body.id, 'battle'), undefined, undefined, 1);
    expect(g.map((x) => s.cards[x].zone)).toEqual(Array(4).fill('grZone'));
    expect([s.cards[cap].zone, s.cards[sh].zone, s.activePlayer]).toEqual(['battle', 'shield', 0]);
  });
  it('バトルゾーンから墓地に置かれるかわりに山札の下／相手のターンの終わりに山札の上', () => {
    const s0 = setup();
    const r = aura(s0, T.raga.id, put(s0, 0, T.body.id, 'battle'));
    expect(cast(s0, T.kill.id).players[0].zones.deck[0]).toBe(r);
    const s1 = newGame();
    foeTurn(s1);
    const r1 = put(s1, 0, T.raga.id, 'hand');
    new Ctx(s1, reg).moveCard(r1, 'graveyard');
    expect(s1.cards[r1].zone).toBe('graveyard');
    const s = settle(act(s1, { type: 'END_TURN', player: 1 }), (p) => (p.kind === 'confirm' ? true : undefined));
    expect(s.cards[r1].zone).toBe('hand'); // 山札の上に置き、そのまま自分のターンのはじめに引く
  });
  it('6体以上山札に加えたら勝ち', () => {
    for (const n of [5, 6]) {
      const s0 = setup();
      const f = some(s0, 1, T.body.id, 'battle', n);
      const s = cast(s0, T.gyu.id);
      expect(f.every((x) => s.cards[x].zone === 'deck')).toBe(true);
      expect(s.winner ?? null).toBe(n === 6 ? 0 : null);
    }
  });
});
