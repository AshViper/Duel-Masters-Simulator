import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { breakerCount, canAttackWith, canPlayAlt, effectiveCost, keywords, playRestriction, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_L } from './officialRestL';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestL.ts）
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `rl-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

/** 定義の文を、含まれる語で探す */
const L = (part: string): string => {
  const hit = Object.keys(REST_L).filter((k) => k.includes(part));
  if (hit.length !== 1) throw new Error(`${part}: ${hit.length}件`);
  return hit[0];
};
const GR = { type: 'GRクリーチャー' };
const AURA = { type: 'オレガ・オーラ' };
const T = {
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000', cost: '7' }),
  gr: c('じーあーる', [], GR),
  light: c('ひかり', [], { civ: '光' }),
  plain: c('ふつうおーら', [], { ...AURA, cost: '5' }),
  joker: c('じょーかー', [], { race: 'ジョーカーズ' }),
  meta: c('めたりか', [], { race: 'メタリカ' }),
  master: c('ますたー', [], { race: 'マスター・ドラゴン' }),
  draw1: c('ひきて', 'このクリーチャーがバトルゾーンに出た時、カードを１枚引く。'),
  sp: spell('ひくじゅもん', 'カードを１枚引く。'),
  kill: spell('はかい', '自分のクリーチャーを１体選び、破壊する。'),
  foeKill: spell('てきはかい', '相手のクリーチャーを１体選び、破壊する。'),
  bounce: spell('もどす', '自分のクリーチャーを１体選び、手札に戻す。'),
  revive: spell('ふっかつ', 'クリーチャーを１体、自分の墓地からバトルゾーンに出す。'),
  flash: c('ぼちから', '自分の墓地から呪文を唱えてもよい。'),
  nano: c('ナノクローン', L('ブロックされなかった時')),
  zaru: c('ギャザール', L('コスト６以下の呪文またはオーラ'), AURA),
  kiru: c('キルジャック', L('相手のクリーチャーを１体破壊する。'), AURA),
  mitz: c('ミッツァイル', [L('好きな数破壊してもよい'), L('召喚する時に破壊された')], { cost: '9' }),
  ultima: c('アルティマ', ['スピードアタッカー', L('好きな数タップしてもよい')], { power: '5000' }),
  gacha: c('ガチロボ', L('コストが同じクリーチャー')),
  saph: c('サファイア', L('自身の手札に加えるかわりに')),
  hai: c('ハイオリーダ', L('カードが置かれた時、GR召喚')),
  sax: c('サクス', L('光のクリーチャー１体につき'), { civ: '光' }),
  gani: c('ガニメデ', Object.keys(REST_L).find((k) => k.startsWith('これをクリーチャーに付けた時') && k.includes('カードを１枚引く'))!, AURA),
  baku: c('バクチック', L('そのターンの終わりに、そのGR')),
  jomon: c('ジョウモン', L('パワー3000以下')),
  nakkuru: spell('ナックル', L('召喚コストを１少なくしてもよい')),
  harp: c('ハープ', L('アンタップしない')),
  parifu: spell('パリフ', L('裏向きにして、新しいシールドとして、')),
  mou: spell('もういっぽん', L('２度トリガー')),
  rose: spell('ローズ', L('自分の手札をすべて捨て')),
  ranja: c('ランジャ', L('－3000'), AURA),
  rocky: c('ロッキー', L('バトルゾーンを離れた時、GR'), GR),
  merc: spell('メルセデス', Object.keys(REST_L).find((k) => k.startsWith('GR召喚する。そのGR'))!),
  tokko: spell('トッコー', L('攻撃の後、それを破壊する')),
  force: spell('フォース', L('コストの合計が４以下')),
  haru: c('ハルノリ', [L('墓地からバトルゾーンに出せない'), L('呪文を墓地から')]),
  tt: c('ティーティー', L('相手がこのクリーチャーを選ぶ時'), GR),
  modo: c('モドピトテ', L('付いていたオーラをすべて'), AURA),
  jj: c('ルドラ', 'これを付けたクリーチャーが破壊された時、それに付いていたオーラ１枚につき、自分はカードを１枚引き、相手は自身の手札を１枚選んで捨てる。', AURA),
  kiru2: c('キルジャックに', 'これを付けたクリーチャーが破壊された時、コスト６以下のオーラを１枚、自分の墓地からバトルゾーンに出す。', AURA),
  chupa: c('チュパカル', '自分のオーラを使うコストを１少なくする。ただし、コストは０以下にはならない。'),
  only: c('オンリー', L('クリーチャーが破壊されていなければ')),
  edama: c('エダマ', L('かわりにこのオーラを'), AURA),
  nappa: c('ナッパム', L('+6000する')),
  curry: c('カリー', L('自分のGRクリーチャーのパワーを+3000')),
  tara: c('タラ', L('墓地に置くかわりにマナゾーン')),
  hana: c('はなみ', L('パワーを+4000され')),
  feint: c('フェイント', L('勝ったクリーチャー'), { power: '5000' }),
  para: spell('パラダイム', L('クリーチャー１体またはオーラ')),
  spina: c('スピナ', L('自分の墓地から使ってもよい'), AURA),
  gun: c('ガンマスター', L('合計５枚以上'), { ...GR, race: 'ジョーカーズ' }),
  sava: c('サヴァク', ['バトルゾーンに自分のメタリカが５体以上あれば、自分の他のメタリカすべてに「ウルトラ・セイバー：マスター・ドラゴン」を与える。（自分のマスター・ドラゴンがバトルゾーンを離れる時、かわりに自分の「ウルトラ・セイバー：マスター・ドラゴン」を持つクリーチャーを１体破壊してもよい）', '超天フィーバー：バトルゾーンに自分のメタリカが７体以上あれば、このクリーチャーのパワーを+4000し、「ブロッカー」と「W・ブレイカー」を与え、自分のターンの終わりにアンタップする。'], { ...GR, race: 'マスター・ドラゴン/メタリカ', power: '3500' }),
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
const setup = (n = 5) => {
  const s = newGame();
  mana(s, n);
  return s;
};
const some = (s: GameState, player: PlayerId, id: string, zone: ZoneName, n: number) => Array.from({ length: n }, () => put(s, player, id, zone));

const zone = (s: GameState, ...x: string[]) => x.map((i) => s.cards[i].zone);
const attach = (s: GameState, id: string, host: string, pick?: Pick) => cast(s, id, (p, st) => pick?.(p, st) ?? (p.candidates?.includes(host) ? [host] : undefined));

describe('rp09', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('ブロックされなかった時にシールドを足す（他のクリーチャーの攻撃でも）', () => {
    const s0 = newGame();
    put(s0, 0, T.nano.id, 'battle');
    const a = put(s0, 0, T.body.id, 'battle');
    some(s0, 1, T.body.id, 'shield', 2);
    expect(attack(s0, a).players[0].zones.shield).toHaveLength(1);
    const foe = put(s0, 1, T.body.id, 'battle');
    s0.cards[foe].tapped = true;
    expect(attack(s0, a, foe).players[0].zones.shield).toHaveLength(0);
  });
  it('攻撃する時に引いて、呪文またはオーラをただで使う', () => {
    for (const id of [T.sp.id, T.plain.id]) {
      const s0 = newGame();
      const a = put(s0, 0, T.body.id, 'battle');
      aura(s0, T.zaru.id, a);
      const x = put(s0, 0, id, 'hand');
      const s = attack(s0, a, undefined, (p) => (p.candidates?.includes(x) ? [x] : p.candidates?.includes(a) ? [a] : undefined));
      expect(s.cards[x].zone).toBe(id === T.sp.id ? 'graveyard' : 'battle');
      if (id === T.plain.id) expect(s.cards[x].equippedTo).toBe(a);
      expect(s.players[0].zones.hand).toHaveLength(id === T.sp.id ? 2 : 1);
    }
  });
  it('付いているオーラの枚数だけ：破壊・ドロー・パワー低下', () => {
    const board = () => {
      const s = setup();
      const host = put(s, 0, T.body.id, 'battle');
      aura(s, T.plain.id, host);
      return { s, host };
    };
    const a = board();
    const foes = some(a.s, 1, T.body.id, 'battle', 3);
    expect(zone(attach(a.s, T.kiru.id, a.host), ...foes).filter((z) => z === 'graveyard')).toHaveLength(2);
    const b = board();
    expect(attach(b.s, T.gani.id, b.host).players[0].zones.hand).toHaveLength(2);
    const d = board();
    const big = put(d.s, 1, T.big.id, 'battle');
    expect(power(attach(d.s, T.ranja.id, d.host), reg, big)).toBe(3000);
  });
  it('破壊した数だけ軽く召喚し、その数だけGR召喚', () => {
    const s0 = setup(5);
    const mine = some(s0, 0, T.body.id, 'battle', 3);
    for (let i = 0; i < 5; i++) gz(s0, T.gr.id);
    const m = put(s0, 0, T.mitz.id, 'hand');
    expect(canPlayAlt(s0, reg, 0, m, 0)).toBe(false); // コスト7は払えない
    expect(canPlayAlt(s0, reg, 0, m, 3)).toBe(false); // 4体はいない
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: m, alt: 2 }));
    expect(zone(s, ...mine)).toEqual(Array(3).fill('graveyard'));
    expect(s.players[0].zones.battle).toHaveLength(4);
    expect(s.players[0].zones.mana.filter((x) => s.cards[x].tapped)).toHaveLength(3);
  });
  it('タップした数だけパワーとブレイクが増え、攻撃の後にブレイクした数だけ破壊', () => {
    const s0 = newGame();
    const u = put(s0, 0, T.ultima.id, 'battle');
    const mine = some(s0, 0, T.body.id, 'battle', 2);
    some(s0, 1, T.body.id, 'shield', 5);
    const foes = some(s0, 1, T.big.id, 'battle', 4);
    const s = attack(s0, u, undefined, (p) => (p.candidates?.includes(mine[0]) ? mine : undefined));
    expect(mine.every((x) => s.cards[x].tapped)).toBe(true);
    expect(power(s, reg, u)).toBe(15000);
    expect(s.players[1].zones.shield).toHaveLength(2);
    expect(zone(s, ...foes).filter((z) => z === 'graveyard')).toHaveLength(3);
  });
  it('3枚がすべて同じコストのクリーチャーなら出す', () => {
    for (const [last, n] of [[T.body.id, 4], [T.big.id, 1]] as const) {
      const s0 = setup();
      const top = [T.body.id, T.body.id, last].map((id) => put(s0, 0, id, 'deck'));
      const s = cast(s0, T.gacha.id);
      expect(s.players[0].zones.battle).toHaveLength(n);
      expect(zone(s, ...top)).toEqual(Array(3).fill(n === 4 ? 'battle' : 'deck'));
    }
  });
  it('ブレイクしたシールドは墓地へ', () => {
    const s0 = newGame();
    const sh = put(s0, 1, T.body.id, 'shield');
    expect(zone(attack(s0, put(s0, 0, T.saph.id, 'battle')), sh)).toEqual(['graveyard']);
  });
  it('シールドが置かれた時にGR召喚／山札の上をシールドに', () => {
    const s0 = setup();
    put(s0, 0, T.hai.id, 'battle');
    const g = gz(s0, T.gr.id);
    const s = cast(s0, T.parifu.id);
    expect(s.players[0].zones.shield).toHaveLength(1);
    expect(zone(s, g)).toEqual(['battle']);
  });
  it('タップして出るGR召喚', () => {
    const s0 = setup();
    put(s0, 0, T.light.id, 'battle');
    const g = [gz(s0, T.gr.id), gz(s0, T.gr.id), gz(s0, T.gr.id)];
    const s = cast(s0, T.sax.id);
    expect(g.map((x) => [s.cards[x].zone, s.cards[x].tapped])).toEqual([['grZone', false], ['battle', true], ['battle', true]]);
    const s1 = setup();
    const g1 = gz(s1, T.gr.id);
    expect(cast(s1, T.merc.id).cards[g1]).toMatchObject({ zone: 'battle', tapped: true });
    const s2 = setup();
    const g2 = gz(s2, T.gr.id);
    put(s2, 0, T.rocky.id, 'battle');
    expect(cast(s2, T.kill.id).cards[g2]).toMatchObject({ zone: 'battle', tapped: true });
  });
  it('スピードアタッカーを得て、ターンの終わりに破壊', () => {
    const s0 = setup();
    const g = gz(s0, T.gr.id);
    let s = cast(s0, T.baku.id);
    expect(canAttackWith(s, reg, 0, g)).toBe(true);
    s = settle(act(s, { type: 'END_TURN', player: 0 }));
    expect(s.cards[g].zone).toBe('grZone');
  });
  it('スピードアタッカーを得て、攻撃の後に破壊（攻撃しなければ残る）', () => {
    const s0 = setup();
    const g = gz(s0, T.gr.id);
    some(s0, 1, T.body.id, 'shield', 2);
    const s = cast(s0, T.tokko.id);
    expect(attack(s, g).cards[g].zone).toBe('grZone');
    expect(attack(s, g).players[1].zones.shield).toHaveLength(1);
    expect(settle(act(s, { type: 'END_TURN', player: 0 })).cards[g].zone).toBe('battle');
  });
  it('パワー3000以下はプレイヤーを攻撃できない', () => {
    const s = newGame();
    put(s, 0, T.jomon.id, 'battle');
    const f = [put(s, 1, T.body.id, 'battle'), put(s, 1, T.big.id, 'battle')];
    expect(f.map((x) => !!keywords(s, reg, x).cannotAttackPlayers)).toEqual([true, false]);
  });
  it('次の召喚を1軽くしてマッハファイターを与える', () => {
    const s = cast(setup(7), T.nakkuru.id);
    const b = put(s, 0, T.big.id, 'hand');
    const t = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: b }));
    expect(t.cards[b].zone).toBe('battle');
    expect(keywords(t, reg, b).machFighter).toBe(true);
  });
  it('他が2体以下ならアンタップしない', () => {
    for (const n of [2, 3]) {
      const s0 = newGame();
      s0.activePlayer = 1;
      const h = put(s0, 0, T.harp.id, 'battle');
      some(s0, 0, T.body.id, 'battle', n);
      s0.cards[h].tapped = true;
      expect(settle(act(s0, { type: 'END_TURN', player: 1 })).cards[h].tapped).toBe(n === 2);
    }
  });
  it('出た時の能力が2度トリガーする', () => {
    const s = cast(cast(setup(), T.mou.id), T.draw1.id);
    expect(s.players[0].zones.hand).toHaveLength(2);
  });
  it('手札をすべて捨てて同じ枚数を引く', () => {
    const s0 = setup();
    const h = some(s0, 0, T.body.id, 'hand', 3);
    const s = cast(s0, T.rose.id);
    expect(zone(s, ...h)).toEqual(Array(3).fill('graveyard'));
    expect(s.players[0].zones.hand).toHaveLength(3);
  });
  it('コストの合計が4以下になるように出す', () => {
    const s0 = setup();
    const small = some(s0, 0, T.body.id, 'hand', 5);
    const big = put(s0, 0, T.big.id, 'hand');
    const s = cast(s0, T.force.id, (p) => (p.candidates?.includes(small[0]) ? small.slice(0, 4) : undefined));
    expect(zone(s, ...small, big)).toEqual(['battle', 'battle', 'battle', 'battle', 'hand', 'hand']);
  });
  it('墓地からクリーチャーを出せず、呪文も唱えられない（自分も相手も）', () => {
    for (const owner of [0, 1] as PlayerId[]) {
      const s0 = setup();
      put(s0, 0, T.flash.id, 'battle');
      const g = put(s0, 0, T.sp.id, 'graveyard');
      const b = put(s0, 0, T.body.id, 'graveyard');
      expect(playRestriction(s0, reg, 0, g)).toBeNull();
      expect(cast(s0, T.revive.id).cards[b].zone).toBe('battle');
      put(s0, owner, T.haru.id, 'battle');
      expect(playRestriction(s0, reg, 0, g)).not.toBeNull();
      expect(canPlayAlt(s0, reg, 0, g, 0)).toBe(false);
      expect(cast(s0, T.revive.id).cards[b].zone).toBe('graveyard');
    }
  });
  it('相手に選ばれた時に引く', () => {
    const s0 = setup();
    put(s0, 1, T.tt.id, 'battle');
    expect(cast(s0, T.foeKill.id).players[1].zones.hand).toHaveLength(1);
  });
  it('破壊されたらオーラをすべて手札に／かわりにオーラを墓地に', () => {
    const s0 = setup();
    const h = put(s0, 0, T.body.id, 'battle');
    const au = [aura(s0, T.modo.id, h), aura(s0, T.plain.id, h)];
    expect(zone(cast(s0, T.kill.id), h, ...au)).toEqual(['graveyard', 'hand', 'hand']);
    for (const id of [T.kill.id, T.bounce.id]) {
      const s1 = setup();
      const h1 = put(s1, 0, T.body.id, 'battle');
      const e = aura(s1, T.edama.id, h1);
      const other = aura(s1, T.plain.id, h1);
      expect(zone(cast(s1, id), h1, e, other)).toEqual(['battle', 'graveyard', 'battle']);
    }
  });
  it('付けたクリーチャーが破壊された時の能力は、オーラが先に離れていても誘発する', () => {
    const s0 = setup();
    const h = put(s0, 0, T.body.id, 'battle');
    aura(s0, T.jj.id, h);
    aura(s0, T.plain.id, h);
    some(s0, 1, T.body.id, 'hand', 3);
    const s = cast(s0, T.kill.id);
    expect([s.players[0].zones.hand.length, s.players[1].zones.hand.length]).toEqual([2, 1]);
    const s1 = setup();
    const h1 = put(s1, 0, T.body.id, 'battle');
    const other = put(s1, 0, T.big.id, 'battle');
    aura(s1, T.kiru2.id, h1);
    const p = put(s1, 0, T.plain.id, 'graveyard');
    const t = cast(s1, T.kill.id, (q) => (q.candidates?.includes(h1) ? [h1] : q.candidates?.includes(p) ? [p] : undefined));
    expect(t.cards[p]).toMatchObject({ zone: 'battle', equippedTo: other });
  });
  it('「オーラ」は種族ではなくカードの種類として読む', () => {
    const s = setup();
    const [a, b] = [put(s, 0, T.plain.id, 'hand'), put(s, 0, T.big.id, 'hand')];
    put(s, 0, T.chupa.id, 'battle');
    expect([effectiveCost(s, reg, 0, a), effectiveCost(s, reg, 0, b)]).toEqual([4, 7]);
  });
  it('クリーチャーが破壊されていなければ攻撃できない', () => {
    const s0 = setup();
    const o = put(s0, 0, T.only.id, 'battle');
    put(s0, 1, T.body.id, 'battle');
    expect(canAttackWith(s0, reg, 0, o)).toBe(false);
    expect(canAttackWith(cast(s0, T.foeKill.id), reg, 0, o)).toBe(true);
  });
  it('バトル中だけパワーが上がる', () => {
    const s0 = setup();
    const a = put(s0, 0, T.body.id, 'battle');
    const foe = put(s0, 1, T.big.id, 'battle');
    s0.cards[foe].tapped = true;
    expect(zone(attack(cast(s0, T.nappa.id), a, foe), a, foe)).toEqual(['graveyard', 'graveyard']); // 3000+6000 と 9000
    expect(power(cast(s0, T.nappa.id), reg, a)).toBe(3000);
    const s1 = newGame();
    put(s1, 0, T.curry.id, 'battle');
    const g = put(s1, 0, T.gr.id, 'battle');
    const f1 = put(s1, 1, T.body.id, 'battle');
    s1.cards[f1].tapped = true;
    expect(zone(attack(s1, g, f1), g, f1)).toEqual(['battle', 'graveyard']); // 1000+3000 と 3000
  });
  it('破壊されるかわりにマナゾーンへ', () => {
    const s0 = setup();
    put(s0, 0, T.tara.id, 'battle');
    const b = put(s0, 0, T.body.id, 'battle');
    expect(zone(cast(s0, T.kill.id, (p) => (p.candidates?.includes(b) ? [b] : undefined)), b)).toEqual(['mana']);
  });
  it('他のクリーチャーが出るたびにパワーとブレイク数が増える', () => {
    const s0 = setup();
    const h = put(s0, 0, T.hana.id, 'battle');
    const s = cast(cast(s0, T.body.id), T.body.id);
    expect([power(s, reg, h), breakerCount(s, reg, h)]).toEqual([9000, 3]);
  });
  it('バトルに勝ったクリーチャーを手札に戻す', () => {
    for (const [id, want] of [[T.body.id, ['hand', 'graveyard']], [T.big.id, ['graveyard', 'hand']]] as const) {
      const s0 = newGame();
      const f = put(s0, 0, T.feint.id, 'battle');
      const e = put(s0, 1, id, 'battle');
      s0.cards[e].tapped = true;
      expect(zone(attack(s0, f, e), f, e)).toEqual(want);
    }
  });
  it('クリーチャーまたはオーラを手札に戻す', () => {
    const s0 = setup();
    const b = put(s0, 1, T.body.id, 'battle');
    const a = aura(s0, T.plain.id, b);
    expect(zone(cast(s0, T.para.id, (p) => (p.candidates?.includes(a) ? [a] : undefined)), a, b)).toEqual(['hand', 'battle']);
    expect(zone(cast(s0, T.para.id, (p) => (p.candidates?.includes(b) ? [b] : undefined)), b)).toEqual(['hand']);
  });
  it('墓地からオーラを使う', () => {
    const s0 = setup();
    const h = put(s0, 0, T.body.id, 'battle');
    const x = put(s0, 0, T.spina.id, 'graveyard');
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: x, alt: 0 }), (p) => (p.candidates?.includes(h) ? [h] : undefined));
    expect(s.cards[x]).toMatchObject({ zone: 'battle', equippedTo: h });
  });
  it('ジョーカーズが合計5枚以上なら出たターンにプレイヤーを攻撃できる', () => {
    const s = newGame();
    const g = put(s, 0, T.gun.id, 'battle');
    s.cards[g].enteredTurn = s.turn;
    some(s, 0, T.joker.id, 'mana', 3);
    expect(canAttackWith(s, reg, 0, g)).toBe(false);
    put(s, 0, T.joker.id, 'battle');
    expect(canAttackWith(s, reg, 0, g)).toBe(true);
  });
  it('メタリカ5体以上でウルトラ・セイバー、7体以上で強化', () => {
    const s0 = setup();
    const v = put(s0, 0, T.sava.id, 'battle');
    const m = put(s0, 0, T.master.id, 'battle');
    const kill = (s: GameState) => cast(s, T.kill.id, (p) => (p.candidates?.includes(m) ? [m] : undefined)).cards[m].zone;
    some(s0, 0, T.meta.id, 'battle', 3);
    expect(kill(s0)).toBe('graveyard');
    put(s0, 0, T.meta.id, 'battle');
    expect(kill(s0)).toBe('battle');
    expect(power(s0, reg, v)).toBe(3500);
    some(s0, 0, T.meta.id, 'battle', 2);
    expect([power(s0, reg, v), breakerCount(s0, reg, v), !!keywords(s0, reg, v).blocker]).toEqual([7500, 2, true]);
  });
});
