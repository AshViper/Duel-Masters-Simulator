import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { breakerCount, canAttackWith, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_X } from './officialRestX';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestX.ts）
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `rx-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

/** ドラグハート：表と裏の2面 */
const drag = (name: string, front: string | string[], back: [string, string | string[], F], o: F = {}) => convertOfficialCard({ id: `rx-${no++}`, detailUrl: '', faces: [face(name, front, { type: 'ドラグハート・ウエポン', power: '', ...o }), face(back[0], back[1], { type: 'ドラグハート・クリーチャー', race: 'コマンド・ドラゴン', power: '8000', cost: '7', ...back[2] })] } as never);

/** 定義の文を、含まれる語で探す */
const L = (part: string): string => {
  const hit = Object.keys(REST_X).filter((k) => k.includes(part));
  if (hit.length !== 1) throw new Error(`${part}: ${hit.length}件`);
  return hit[0];
};
const D = { race: 'コマンド・ドラゴン' };
const FORT = { type: 'ドラグハート・フォートレス', power: '' };
const SOUL = ['ホワイティ', 'ブルニカ', 'ブラックロ', 'グリーネ'];
const T = {
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  fireDragon: c('ひりゅう', [], { ...D, civ: '火', power: '4000', cost: '5' }),
  dragon: c('りゅう', [], { ...D, power: '3000' }),
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000', cost: '7' }),
  fire: c('ひのこ', [], { civ: '火', power: '3000' }),
  kill: spell('はかい', '相手のクリーチャーを１体選び、破壊する。'),
  lightKill: spell('ひかりはかい', '相手のクリーチャーを１体選び、破壊する。', { civ: '光' }),
  mine: spell('じばく', '自分のクリーチャーを１体選び、破壊する。'),
  handes: spell('ハンデス', '相手の手札を１枚見ないで選び、捨てさせる。'),
  draw5: spell('ごまい', 'カードを５枚引く。'),
  bluee: c('ブルエ', ['ブロッカー', L('攻撃またはブロックした時'), L('光以外の呪文')], { ...D, civ: '光', power: '7500' }),
  dark: c('インザダーク', [L('タップして置く'), L('このクリーチャーが自分の墓地にあれば、このクリーチャーを自分の墓地から手札')], { ...D, power: '8000' }),
  ha: c('覇', ['スピードアタッカー', L('ウエポンではないカード')], { ...D, civ: '火', power: '7000' }),
  gaim: c('怒英雄 ガイムソウ', L('怒英雄 ガイムソウ'), { ...D, civ: '火' }),
  bra: c('ブラッキオ', L('スーパーS・バック'), { ...D, civ: '自然', cost: '8', power: '9000' }),
  otoma: c('オトマ', 'マナ武装 ７：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンに自然のカードが７枚以上あれば、マナゾーンのカードを７枚までアンタップする。', { ...D, civ: '自然' }),
  digu: c('ディグル', L('自分のドラゴンが他に１体もなければ'), { ...D, civ: '自然' }),
  red: drag('レッドゥル', 'スーパー龍解： バトルゾーンに自分の《ホワイティ》《ブルニカ》《ブラックロ》《グリーネ》があれば、５枚すべてをそれぞれ１枚ずつ裏返し、このドラグハートとリンクして、タップしていない１体のクリーチャーとする。', ['オール', ['スピードアタッカー', 'ワールド・ブレイカー', L('このクリーチャー以外の自身のカードすべて'), L('タップしていれば、離れるかわりにとどまる')], { power: '50000', cost: '50' }], FORT),
  forts: SOUL.map((x) => drag(x, [], [`${x}裏`, [], {}], FORT)),
  tekken: spell('鉄拳', [L('４枚を見せ'), L('自分の山札に加えてシャッフルする。')], { civ: '火' }),
  loge: c('ロージア', 'このクリーチャーがバトルゾーンに出た時、コスト３以下のドラグハートを１枚、または光のコスト５以下のドラグハートを１枚、自分の超次元ゾーンからバトルゾーンに出す。（それがウエポンであれば、このクリーチャーに装備して出す）'),
  hoko: spell('咆哮', L('-_3000')),
  jack: spell('ジャックポット', L('ドラゴン１体につき、自分の山札の上から')),
  ribe: c('バトリベンジ', L('リベンジ・チャンス'), { ...D, civ: '火', cost: '6' }),
  sute: c('ステニャンコ', L('自分のクリーチャーを１体破壊してもよい。そうしたら、このクリーチャーをバトルゾーンに出す'), { cost: '2' }),
  gato: c('ガトリング', ['進化：自分の火のクリーチャー１体の上に置く。', '侵略：火の侵略者または火のヒューマノイド'], { type: '進化クリーチャー', civ: '火', power: '6000', cost: '4' }),
  human: c('にんげん', [], { civ: '火', race: 'ヒューマノイド' }),
  karepan: c('カレパン', L('ドラゴンだけが'), { ...D, power: '1000' }),
  marry: c('結婚', [L('幸せに包まれる'), L('幸せスイッチ')], { type: '幸せのフィールド', power: '' }),
  hand: spell('幕明け', L('握手')),
  mira: c('ミラダンテ', L('そのターンを終了する'), { power: '12500' }),
  zark: c('ザーク', [L('墓地に置くかわりにバトルゾーンに出してもよい'), L('ヒューマノイド爆とコマンド・ドラゴン')], { ...D, civ: '火', cost: '8' }),
  repan: c('カ・レーパン', L('自分の他のカレーパン'), { race: 'カレーパン', power: '3000' }),
  proto: drag('プロトハート', [L('装備したクリーチャーが各ターンはじめてタップ'), L('２度攻撃していたら')], ['ガイギンガソウル', [L('このクリーチャーが各ターンはじめてタップした時')], {}], { cost: '4' }),
  giga0: drag('プロトギガハート', L('相手の呪文の効果またはクリーチャーの能力によって、これを装備'), ['オウギンガゼロ', [], {}], { cost: '2' }),
  next: c('モルトNEXT', L('龍マナ武装'), { ...D, civ: '火', power: '9000' }),
  giga: drag('ギガハート', [L('を得、攻撃中は破壊されない'), '龍解：自分のドラゴンが攻撃する時、そのターン２度目のドラゴンによる攻撃であれば、攻撃の後、このドラグハートをクリーチャー側に裏返し、アンタップする。'], ['オウギンガ', ['スピードアタッカー', L('コスト10以下のドラグハート・クリーチャー')], { cost: '11', power: '15000' }], { cost: '6' }),
  gai: drag('ガイハート', '龍解：自分のクリーチャーが攻撃する時、そのターン２度目のクリーチャー攻撃であれば、攻撃の後、このドラグハートをクリーチャー側に裏返し、アンタップする。', ['ガイギンガ', [], {}], { cost: '4' }),
  bara: c('バラディオス', L('最後の１枚がブレイクされた時'), { civ: '光', power: '12000' }),
  ebi: drag('エビデゴラス', L('５枚目のカード'), ['キューイーディー', L('５枚を見る'), {}], { ...FORT, cost: '4' }),
  gmeb: c('Gメビウス', ['スピードアタッカー', L('このクリーチャーが各ターンはじめてタップした時'), L('火のカード１枚につき+1000')], { ...D, civ: '火', power: '12000' }),
  niga: drag('アブシューム', L('自分のドラゴンが破壊される時、墓地に置くかわりに'), ['ヴェルムート', [], {}], { ...FORT, cost: '5' }),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(T).flat()]);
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
const attack = (s: GameState, attacker: string, target: { kind: 'player' } | { kind: 'creature'; iid: string } = { kind: 'player' }, pick?: Pick) => settle(act(s, { type: 'ATTACK', player: s.cards[attacker].owner, attacker, target } as Action), pick);
const zone = (s: GameState, x: string) => s.cards[x].zone;
const shields = (s: GameState, player: PlayerId, n: number) => Array.from({ length: n }, () => put(s, player, T.body.id, 'shield'));
/** 効果で出す（出た時の能力も解決） */
const enter = (s: GameState, player: PlayerId, iid: string, pick?: Pick) => {
  const ctx = new Ctx(s, reg);
  s.queue.push({ kind: 'enterBattle', player, iid });
  ctx.run();
  return settle(ctx.s, pick);
};
const equip = (s: GameState, cardId: string, host: string) => {
  const w = put(s, s.cards[host].owner, cardId, 'battle');
  s.cards[w].equippedTo = host;
  return w;
};
const endTurn = (s: GameState, pick?: Pick) => settle(act(s, { type: 'END_TURN', player: s.activePlayer } as Action), pick);

describe('officialRestX（DMX-26）', () => {
  it('どのカードも手動の処理が残らない', () => {
    for (const card of Object.values(T).flat()) expect(card.support, card.name).toBe('full');
  });
  it('ブルエ：ドラゴンの攻撃・ブロックでシールド追加、光以外の呪文に選ばれない', () => {
    const s = newGame();
    const a = put(s, 0, T.bluee.id, 'battle');
    expect(attack(s, a).players[0].zones.shield).toHaveLength(1);
    const b = newGame();
    const blk = put(b, 1, T.bluee.id, 'battle');
    const atk = put(b, 0, T.body.id, 'battle');
    expect(attack(b, atk, undefined, (p) => (p.kind === 'block' ? [blk] : undefined)).players[1].zones.shield).toHaveLength(1);
    for (const [id, dies] of [[T.kill.id, false], [T.lightKill.id, true]] as const) {
      const g = newGame();
      const x = put(g, 1, T.bluee.id, 'battle');
      mana(g, 3);
      expect(zone(cast(g, id), x)).toBe(dies ? 'graveyard' : 'battle');
    }
  });
  it('イン・ザ・ダーク：闇以外はタップして出る。ドラゴン（自身も）の破壊で墓地から手札へ', () => {
    const s0 = newGame();
    put(s0, 0, T.dark.id, 'battle');
    const f = put(s0, 0, T.fire.id, 'hand');
    const d = put(s0, 1, T.dragon.id, 'hand');
    const ff = put(s0, 1, T.fire.id, 'hand');
    let s = enter(s0, 0, f);
    s = enter(s, 1, d);
    s = enter(s, 1, ff);
    expect([f, d, ff].map((x) => s.cards[x].tapped)).toEqual([true, false, true]);
    const g = newGame();
    const grave = put(g, 0, T.dark.id, 'graveyard');
    put(g, 0, T.dragon.id, 'battle');
    mana(g, 2);
    expect(zone(cast(g, T.mine.id), grave)).toBe('hand');
    const h = newGame();
    const own = put(h, 0, T.dark.id, 'battle');
    mana(h, 2);
    expect(zone(cast(h, T.mine.id), own)).toBe('hand');
  });
  it('覇：ウエポン以外か、装備がなければウエポン（このクリーチャーに装備）を出す', () => {
    const run = (mode: string, equipped: boolean, n = 7) => {
      const s = newGame();
      const a = put(s, 0, T.ha.id, 'battle');
      for (let i = 0; i < n; i++) put(s, 0, T.fire.id, 'mana');
      if (equipped) equip(s, T.gai.id, a);
      const w = put(s, 0, T.giga0.id, 'hyperspatial');
      const f = put(s, 0, T.ebi.id, 'hyperspatial');
      const r = attack(s, a, undefined, (p) => (p.kind === 'chooseMode' ? [mode] : undefined));
      return [zone(r, w), zone(r, f), r.cards[w].equippedTo === a];
    };
    expect(run('0', false)).toEqual(['hyperspatial', 'battle', false]);
    expect(run('1', false)).toEqual(['battle', 'hyperspatial', true]);
    expect(run('1', true)).toEqual(['hyperspatial', 'hyperspatial', false]);
    expect(run('1', false, 6)).toEqual(['hyperspatial', 'hyperspatial', false]);
  });
  it('ガイムソウ：火のクリーチャーを出し、ターンの終わりに手札へ戻す', () => {
    const s0 = newGame();
    for (let i = 0; i < 7; i++) put(s0, 0, T.fire.id, 'mana');
    const same = put(s0, 0, T.gaim.id, 'hand');
    const f = put(s0, 0, T.fire.id, 'hand');
    const g = put(s0, 0, T.gaim.id, 'hand');
    let s = enter(s0, 0, g, (p) => { if (p.candidates) expect(p.candidates).not.toContain(same); return undefined; });
    expect(zone(s, f)).toBe('battle');
    expect(canAttackWith(s, reg, 0, f)).toBe(true);
    s = endTurn(s);
    expect([zone(s, f), zone(s, g)]).toEqual(['hand', 'battle']);
  });
  it('デッドブラッキオ：5文明のマナがあればシールドから手札に加わる時に出せる', () => {
    for (const n of [5, 4]) {
      const s = newGame();
      const x = put(s, 1, T.bra.id, 'shield');
      for (let i = 0; i < n; i++) put(s, 1, T.mana.id, 'mana');
      const r = attack(s, put(s, 0, T.body.id, 'battle'));
      expect(zone(r, x)).toBe(n === 5 ? 'battle' : 'hand');
    }
  });
  it('オトマ・ディグルピオン', () => {
    const s = newGame();
    for (let i = 0; i < 8; i++) s.cards[put(s, 0, T.otoma.id, 'mana')].tapped = true;
    const r = enter(s, 0, put(s, 0, T.otoma.id, 'hand'));
    expect(r.players[0].zones.mana.filter((x) => r.cards[x].tapped)).toHaveLength(1);
    const a = newGame();
    const alone = put(a, 0, T.digu.id, 'hand');
    expect(zone(enter(a, 0, alone), alone)).toBe('mana');
    const b = newGame();
    put(b, 0, T.dragon.id, 'battle');
    const two = put(b, 0, T.digu.id, 'hand');
    const rb = enter(b, 0, two);
    expect([zone(rb, two), rb.players[0].zones.mana.length]).toEqual(['battle', 1]);
  });
  it('スーパー龍解：5枚そろうとリンクして1体になり、ほかのカードを山札に戻す。タップしていればとどまる', () => {
    const s0 = newGame();
    for (const f of T.forts.slice(0, 3)) put(s0, 0, f.id, 'battle');
    const foe = put(s0, 1, T.body.id, 'battle');
    const hand = put(s0, 1, T.body.id, 'hand');
    const red = put(s0, 0, T.red.id, 'hyperspatial');
    const last = put(s0, 0, T.forts[3].id, 'hyperspatial');
    let s = enter(s0, 0, red);
    expect(s.cards[red].flipped).toBeFalsy();
    s = enter(s, 0, last);
    expect(s.cards[red].flipped).toBe(true);
    expect([s.players[0].zones.battle, zone(s, foe), zone(s, hand)]).toEqual([[red], 'deck', 'deck']);
    expect(canAttackWith(s, reg, 0, red)).toBe(true);
    s.cards[red].tapped = true;
    mana(s, 3);
    expect(zone(cast(s, T.mine.id), red)).toBe('battle');
  });
  it('鉄拳：選んだ火のクリーチャー以下のパワーを破壊し、山札に戻る', () => {
    const s = newGame();
    const small = put(s, 1, T.body.id, 'battle');
    const big = put(s, 1, T.big.id, 'battle');
    const top = put(s, 0, T.fire.id, 'hand');
    new Ctx(s, reg).moveCard(top, 'deck', { toTop: true });
    mana(s, 3);
    const c0 = put(s, 0, T.tekken.id, 'hand');
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: c0 }), (p) => (p.candidates?.includes(top) ? [top] : undefined));
    expect([small, big, c0, top].map((x) => zone(r, x))).toEqual(['graveyard', 'battle', 'deck', 'deck']);
  });
  it('ロージア：コスト3以下か、光のコスト5以下のドラグハート', () => {
    const s = newGame();
    const cheap = put(s, 0, T.giga0.id, 'hyperspatial');
    const dark4 = put(s, 0, T.proto.id, 'hyperspatial');
    let seen: string[] = [];
    enter(s, 0, put(s, 0, T.loge.id, 'hand'), (p) => { seen = p.candidates ?? []; return undefined; });
    expect(seen.length ? seen : [cheap]).toEqual([cheap]);
    expect(seen).not.toContain(dark4);
    const a = newGame();
    const w = put(a, 0, T.giga0.id, 'hyperspatial');
    expect(zone(enter(a, 0, put(a, 0, T.loge.id, 'hand')), w)).toBe('battle');
  });
  it('咆哮・ジャックポット', () => {
    const s = newGame();
    const x = put(s, 1, T.big.id, 'battle');
    mana(s, 3);
    expect(power(cast(s, T.hoko.id), reg, x)).toBe(6000);
    const j = newGame();
    mana(j, 3);
    put(j, 0, T.dragon.id, 'mana');
    put(j, 0, T.dragon.id, 'mana');
    const deep = put(j, 0, T.fireDragon.id, 'hand');
    const under = put(j, 0, T.fireDragon.id, 'hand');
    const fill = put(j, 0, T.body.id, 'hand');
    for (const y of [deep, under, fill]) new Ctx(j, reg).moveCard(y, 'deck', { toTop: true });
    const r = cast(j, T.jack.id);
    expect([zone(r, under), zone(r, deep)]).toEqual(['battle', 'deck']);
  });
  it('バトリベンジ：相手が超次元ゾーンからクリーチャーを出したターンの終わりに出る', () => {
    for (const from of ['hyperspatial', 'hand'] as const) {
      const s0 = newGame();
      const x = put(s0, 0, T.ribe.id, 'hand');
      const s = endTurn(enter(s0, 1, put(s0, 1, T.body.id, from)));
      expect(zone(s, x)).toBe(from === 'hand' ? 'hand' : 'battle');
    }
    // ウエポンだけなら出せない
    const g = newGame();
    const x = put(g, 0, T.ribe.id, 'hand');
    expect(zone(endTurn(enter(g, 1, put(g, 1, T.gai.id, 'hyperspatial'))), x)).toBe('hand');
  });
  it('ステニャンコ：自分のクリーチャーを破壊して墓地から出る', () => {
    const s0 = newGame();
    const x = put(s0, 1, T.sute.id, 'graveyard');
    const food = put(s0, 1, T.body.id, 'battle');
    const s = endTurn(s0);
    expect([zone(s, x), zone(s, food)]).toEqual(['battle', 'graveyard']);
    const t0 = newGame();
    const y = put(t0, 1, T.sute.id, 'graveyard');
    expect(zone(endTurn(t0), y)).toBe('graveyard');
  });
  it('ガトリング：火のヒューマノイドから侵略できる', () => {
    for (const [id, to] of [[T.human.id, 'battle'], [T.fire.id, 'hand']] as const) {
      const s = newGame();
      const a = put(s, 0, id, 'battle');
      const g = put(s, 0, T.gato.id, 'hand');
      expect(zone(attack(s, a, undefined, (p) => (p.candidates?.includes(g) ? [g] : undefined)), g)).toBe(to);
    }
  });
  it('カレパン：ドラゴンだけが攻撃できる', () => {
    const s = newGame();
    const t = put(s, 1, T.karepan.id, 'battle');
    s.cards[t].tapped = true;
    const no1 = put(s, 0, T.body.id, 'battle');
    const ok = put(s, 0, T.dragon.id, 'battle');
    expect(() => attack(s, no1, { kind: 'creature', iid: t })).toThrow();
    expect(zone(attack(s, ok, { kind: 'creature', iid: t }), t)).toBe('graveyard');
  });
  it('結婚・幕明け：ゲームの勝敗には関わらない', () => {
    const s0 = newGame();
    const m = put(s0, 0, T.marry.id, 'battle');
    let s = endTurn(s0);
    expect([s.cards[m].dSwitched, s.winner ?? null]).toEqual([true, null]);
    const h = newGame();
    mana(h, 2);
    s = cast(h, T.hand.id);
    expect(s.winner ?? null).toBe(null);
  });
  it('ミラダンテ：ブロックされなかった攻撃の後にターンが終わる', () => {
    const s = newGame();
    put(s, 1, T.mira.id, 'battle');
    shields(s, 1, 2);
    const r = attack(s, put(s, 0, T.body.id, 'battle'), undefined, (p) => (p.kind === 'block' ? [] : undefined));
    expect([r.activePlayer, r.players[1].zones.shield.length]).toEqual([1, 1]);
    // クリーチャーへの攻撃でも
    const g = newGame();
    put(g, 1, T.mira.id, 'battle');
    const t = put(g, 1, T.body.id, 'battle');
    g.cards[t].tapped = true;
    const q = attack(g, put(g, 0, T.big.id, 'battle'), { kind: 'creature', iid: t });
    expect([q.activePlayer, zone(q, t)]).toEqual([1, 'graveyard']);
  });
  it('ザーク：相手に捨てられたら出る。山札の上3枚から種族のカードをすべて加える', () => {
    const s = newGame();
    mana(s, 2);
    const z = put(s, 1, T.zark.id, 'hand');
    const top = put(s, 1, T.dragon.id, 'hand');
    new Ctx(s, reg).moveCard(top, 'deck', { toTop: true });
    const r = cast(s, T.handes.id);
    expect([zone(r, z), zone(r, top)]).toEqual(['battle', 'hand']);
  });
  it('カ・レーパン：他のカレーパンだけ、2体いれば重なる', () => {
    const s = newGame();
    const a = put(s, 0, T.repan.id, 'battle');
    expect([power(s, reg, a), breakerCount(s, reg, a)]).toEqual([3000, 1]);
    put(s, 0, T.repan.id, 'battle');
    put(s, 0, T.repan.id, 'battle');
    const t = act(s, { type: 'NEXT_PHASE', player: 0 });
    expect([power(t, reg, a), breakerCount(t, reg, a)]).toEqual([9000, 3]);
  });
  it('プロトハート：各ターン1度だけアンタップし、2度攻撃したら龍解', () => {
    const s0 = newGame();
    shields(s0, 1, 4);
    const a = put(s0, 0, T.body.id, 'battle');
    const w = equip(s0, T.proto.id, a);
    let s = attack(s0, a);
    expect(s.cards[a].tapped).toBe(false);
    expect(endTurn(structuredClone(s)).cards[w].flipped).toBeFalsy();
    s = attack(s, a);
    expect(s.cards[a].tapped).toBe(true);
    s = endTurn(s);
    expect([s.cards[w].flipped, s.cards[w].equippedTo, s.cards[w].tapped]).toEqual([true, undefined, false]);
  });
  it('プロト・ギガハート：相手の効果で離れる時だけ、かわりに龍解', () => {
    for (const mine of [false, true]) {
      const s = newGame();
      const a = put(s, mine ? 0 : 1, T.body.id, 'battle');
      const w = equip(s, T.giga0.id, a);
      mana(s, 3);
      const r = cast(s, mine ? T.mine.id : T.kill.id);
      expect([zone(r, a), !!r.cards[w].flipped]).toEqual(mine ? ['graveyard', false] : ['battle', true]);
    }
  });
  it('モルトNEXT：最初の攻撃の後だけアンタップ', () => {
    for (const n of [5, 4]) {
      const s0 = newGame();
      shields(s0, 1, 5);
      const a = put(s0, 0, T.next.id, 'battle');
      for (let i = 0; i < n; i++) put(s0, 0, T.fireDragon.id, 'mana');
      const s = attack(s0, a);
      expect(s.cards[a].tapped).toBe(n === 4);
      if (n === 5) expect(attack(s, a).cards[a].tapped).toBe(true);
    }
  });
  it('ギガハート：攻撃中は破壊されない。ドラゴンの2度目の攻撃で龍解する', () => {
    const s0 = newGame();
    shields(s0, 1, 5);
    const host = put(s0, 0, T.dragon.id, 'battle');
    const w = equip(s0, T.giga.id, host);
    const big = put(s0, 1, T.big.id, 'battle');
    s0.cards[big].tapped = true;
    const other1 = put(s0, 0, T.body.id, 'battle');
    const second = put(s0, 0, T.dragon.id, 'battle');
    s0.cards[host].enteredTurn = s0.turn;
    let s = attack(s0, host, { kind: 'creature', iid: big });
    expect(zone(s, host)).toBe('battle');
    s = attack(s, other1); // ドラゴンではないので数えない
    expect(s.cards[w].flipped).toBeFalsy();
    s = attack(s, second);
    expect(s.cards[w].flipped).toBe(true);
    // オウギンガ：攻撃する時、コスト10以下のドラグハート・クリーチャーを裏面で出す
    const d = put(s, 0, T.proto.id, 'hyperspatial');
    const no1 = put(s, 0, T.giga.id, 'hyperspatial');
    s = attack(s, w, undefined, (p) => { if (p.candidates?.includes(d)) expect(p.candidates).not.toContain(no1); return undefined; });
    expect([zone(s, d), s.cards[d].flipped, canAttackWith(s, reg, 0, d)]).toEqual(['battle', true, true]);
  });
  it('ガイハート：2度目の攻撃の後に龍解（3度目では龍解しない）', () => {
    const s0 = newGame();
    shields(s0, 1, 5);
    const [a, b, d] = [0, 1, 2].map(() => put(s0, 0, T.body.id, 'battle'));
    let s = attack(attack(s0, a), b);
    const late = put(s, 0, T.gai.id, 'battle');
    s = attack(s, d);
    expect(s.cards[late].flipped).toBeFalsy();
    const g0 = newGame();
    shields(g0, 1, 5);
    const [e, f] = [0, 1].map(() => put(g0, 0, T.body.id, 'battle'));
    const w = put(g0, 0, T.gai.id, 'battle');
    expect(attack(attack(g0, e), f).cards[w].flipped).toBe(true);
  });
  it('バラディオス：出た時と最後のシールドがブレイクされた時に1度だけタップさせ、次のアンタップをとばす', () => {
    const s0 = newGame();
    const foe = put(s0, 1, T.body.id, 'battle');
    let s = enter(s0, 0, put(s0, 0, T.bara.id, 'hand'));
    expect(s.cards[foe].tapped).toBe(true);
    s = endTurn(s);
    expect(s.cards[foe].tapped).toBe(true);
    s = endTurn(endTurn(s));
    expect(s.cards[foe].tapped).toBe(false);
    for (const n of [1, 2]) {
      const g = newGame();
      put(g, 1, T.bara.id, 'battle');
      shields(g, 1, n);
      const other1 = put(g, 0, T.big.id, 'battle');
      expect(attack(g, put(g, 0, T.body.id, 'battle')).cards[other1].tapped).toBe(n === 1);
    }
  });
  it('エビデゴラス：5枚目を引いた時だけ龍解。Q.E.D.+：5枚から1枚を上に戻して引ける', () => {
    const s0 = newGame();
    mana(s0, 5);
    const w = put(s0, 1, T.ebi.id, 'battle');
    const v = put(s0, 0, T.ebi.id, 'battle');
    let asked = 0;
    let s = cast(s0, T.draw5.id, (p) => { if (p.kind === 'confirm' || p.kind === 'optional') asked++; return undefined; });
    expect([s.cards[v].flipped, !!s.cards[w].flipped]).toEqual([true, false]);
    expect(asked).toBeLessThanOrEqual(1);
    s = endTurn(s);
    const want = s.players[0].zones.deck.at(-5)!;
    s = endTurn(s, (p) => (p.candidates?.includes(want) && p.max === 1 ? [want] : undefined));
    expect(zone(s, want)).toBe('hand');
  });
  it('Gメビウス：最初のタップでアンタップ、バトル中は墓地の火の数だけ強い', () => {
    const s0 = newGame();
    shields(s0, 1, 5);
    const a = put(s0, 0, T.gmeb.id, 'battle');
    put(s0, 0, T.fire.id, 'graveyard');
    put(s0, 0, T.fire.id, 'graveyard');
    expect(power(s0, reg, a)).toBe(12000);
    const s = attack(s0, a);
    expect(s.cards[a].tapped).toBe(false);
    expect(attack(s, a).cards[a].tapped).toBe(true);
    const fighting = structuredClone(s0);
    fighting.combat = { attacker: a, attackingPlayer: 0, target: { kind: 'player' } };
    expect(power(fighting, reg, a)).toBe(14000);
  });
  it('アブシューム：自分のドラゴンは破壊されるかわりにマナへ', () => {
    const s = newGame();
    put(s, 0, T.niga.id, 'battle');
    const d = put(s, 0, T.dragon.id, 'battle');
    mana(s, 2);
    expect(zone(cast(s, T.mine.id), d)).toBe('mana');
  });
});
