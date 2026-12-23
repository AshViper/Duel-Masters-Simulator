import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { attackTargets, breakerCount, canAttackWith, canPlayAlt, effectiveCost, keywords, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_M } from './officialRestM';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestM.ts）
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `rm-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

/** 定義の文を、含まれる語で探す */
const L = (part: string, exact = false): string => {
  const hit = Object.keys(REST_M).filter((k) => (exact ? k.endsWith(part) : k.includes(part)));
  if (hit.length !== 1) throw new Error(`${part}: ${hit.length}件`);
  return hit[0];
};
const CREST = { race: '裁きの紋章' };
const BURST = 'スマッシュ・バースト（このクリーチャーが攻撃する時、このカードの呪文側を、バトルゾーンに置いたままコストを支払わずに唱えてもよい）';
const T = {
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  multi: c('たしょく', [], { civ: '光/水' }),
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000', cost: '7' }),
  weak: c('よわい', [], { power: '2000' }),
  light: c('ひかり', [], { civ: '光' }),
  light5: c('ひかりご', [], { civ: '光', cost: '5' }),
  block: c('ぶろっく', 'ブロッカー', { power: '4000' }),
  muu: c('むーと', [], { race: 'ムートピア' }),
  gran: c('ぐらん', [], { race: 'グランセクト' }),
  beat: c('びーと', [], { race: 'ビートジョッキー', cost: '3' }),
  draw1: c('ひきて', 'このクリーチャーがバトルゾーンに出た時、カードを１枚引く。'),
  sp: spell('ひくじゅもん', 'カードを１枚引く。'),
  crest: spell('もんしょう', 'カードを１枚引く。', { ...CREST, cost: '3' }),
  kill: spell('はかい', '自分のクリーチャーを１体選び、破壊する。'),
  foeKill: spell('てきはかい', '相手のクリーチャーを１体選び、破壊する。'),
  bounce: spell('もどす', '自分のクリーチャーを１体選び、手札に戻す。'),
  drop: spell('すてる', '自分の手札を１枚捨てる。'),
  freePut: spell('ただだし', 'クリーチャーを１体、自分のマナゾーンからバトルゾーンに出す。'),
  zeb: c('ゼブルエ', L('それはアンタップしない')),
  rose: spell('ローゼス', L('自分の山札の上から１枚目を裏向きにして、新しいシールドとして自分のシールドゾーンに置く。', true)),
  dia: c('ダイヤモン将', [L('呪文を唱えるコストを１少なく'), L('呪文を唱えた時、このクリーチャーが'), L('破壊された時、自分のシールド１つの上')], CREST),
  clan: c('クランヴィア', L('このクリーチャーの下に置く')),
  dogon: c('ドゴンギヨス', L('手札を２枚捨ててもよい'), { cost: '6' }),
  raiza: c('ライザ', L('攻撃しているクリーチャーのコスト以下'), { cost: '3' }),
  hima: c('カオスヒマワリ', L('相手が選び、自分がバトルゾーン'), { power: '15000' }),
  radon: c('ラドン', L('マナゾーンのカードをタップして召喚')),
  dest: c('デスティニア', L('相手に自分の手札を１枚見ないで')),
  mur: c('ムルジム', L('出さないなら、手札')),
  doku: c('ドクロデルス', [L('クリーチャーを自分の手札から捨てた'), L('呪文を自分の手札から捨てた')], { power: '6000' }),
  gan: c('ガンデルン', L('攻撃する前ならいつでも')),
  pack: c('パック', L('自分のクリーチャーであるかのように')),
  cave: c('ケイヴ', L('それ以下のコストを持つ光')),
  fuku: c('復器', L('２体タップしなければ')),
  hook: spell('フッキード', L('そのうちの１枚を裏向き')),
  gen: c('玄渦', L('墓地を離れない')),
  graveGet: spell('はかひろい', 'クリーチャーを１体、自分の墓地から手札に戻す。'),
  fami: spell('ファミリエ', L('そうしなければ、カードを１枚引く'), CREST),
  gra: c('グラービエ', L('呪文を２枚以上唱えて')),
  kirke: c('キルケ', [L('自身の手札を２枚選び'), L('自身のクリーチャーを２体選び')]),
  foot: c('フット', L('２体以上攻撃していなければ')),
  ball: spell('ひのたま', L('コスト３以下のクリーチャーをすべて')),
  hata: c('ハタモチ', L('それがクリーチャーなら召喚してもよい')),
  bomb: spell('ボンバー', ['相手のパワー5000以下のクリーチャーを１体破壊する。', L('１体のかわりにすべて破壊')]),
  hatch: c('ハッチャー', L('かわりにこのクリーチャーをタップ')),
  bro: c('ブロクノ', L('置かれていなければ')),
  kya: spell('キャッソー', L('相手のターンの終わりに'), CREST),
  kae: c('カエランコ', L('出たターンに攻撃する時')),
  oto: c('オトトメ', ['自分の「無月の門」能力を使った時、このクリーチャーを自分の手札または墓地からバトルゾーンにタップして出してもよい。', L('ムートピアまたはムーゲッツ')]),
  rua: spell('ルアグリ', L('そのクリーチャーを選べない')),
  gogo: spell('ゴゴゴドライブ', [L('+2000する。その後'), L('+4000する。これらの')]),
  samu: c('サムライト', L('そのパワーをこのクリーチャーに追加'), { power: '4000' }),
  brok: c('ブロッケン', L('唱えた後で墓地に置くかわりにマナ')),
  kabe: spell('かべきょう', L('アンタップしているクリーチャー１体は')),
  bai: spell('ばいなる', L('パワーを２倍')),
  storm: spell('シュトルム', L('それがバトルに勝った時')),
  honya: c('ホンヤク', L('パワー2222以下')),
  ryo: spell('リョーカク', L('すべてのパワーを+3000'), CREST),
  dlb: c('メガヒット', L('とバトル中'), { power: '1000' }),
  kari: spell('コンビ', ['相手のクリーチャーを１体選ぶ。次の相手のターン、そのクリーチャーは可能なら攻撃する。', L('次の相手のターンに可能なら')]),
  bar: spell('クーラク', L('相手に見せてから自分の手札')),
  kon: c('棍棒', L('はじめてバトルに勝った'), { power: '2000' }),
  mino: c('ミノガミ', [L('ツインパクトカードをすべて'), L('無敵虹帝')], { power: '5000' }),
  burst: convertOfficialCard({ id: 'rm-twin', detailUrl: '', faces: [face('ついん', BURST), face('ついんじゅもん', L('２倍'), { type: '呪文', power: '' })] } as never),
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

const top = (s: GameState, ...ids: string[]) => ids.map((id) => {
  const x = put(s, 0, id, 'deck');
  return x;
}); // 最後のものが一番上
const pickIf = (...want: string[]): Pick => (p) => {
  const hit = want.filter((x) => p.candidates?.includes(x));
  return hit.length ? hit : undefined;
};
const foeTurn = (s: GameState) => {
  s.activePlayer = 1;
  s.phase = 'main';
};
const endTurn = (s: GameState, player: PlayerId, pick?: Pick) => settle(act(s, { type: 'END_TURN', player }), pick);
const shieldUp = (s: GameState, id: string) => {
  const x = put(s, 0, id, 'shield');
  s.cards[x].faceUp = true;
  return x;
};
/** 相手のクリーチャーをタップしておいて、バトルさせる */
const fight = (s: GameState, me: string, foe: string, pick?: Pick) => {
  s.cards[foe].tapped = true;
  return attack(s, me, foe, pick);
};

describe('rp08', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('シールドが置かれた時にタップし、次のターンのはじめにアンタップしない', () => {
    const s0 = setup();
    put(s0, 0, T.zeb.id, 'battle');
    const f = put(s0, 1, T.body.id, 'battle');
    const s = endTurn(cast(s0, T.rose.id), 0);
    expect([s.players[0].zones.shield.length, s.activePlayer, s.cards[f].tapped]).toEqual([1, 1, true]);
  });
  it('裁きの紋章を軽くし、唱えたら引く（バトルゾーンでもシールドゾーンの表向きでも）。破壊されたらシールドの上へ', () => {
    for (const where of ['battle', 'shield', 'none'] as const) {
      const s0 = setup();
      if (where === 'battle') put(s0, 0, T.dia.id, 'battle');
      if (where === 'shield') shieldUp(s0, T.dia.id);
      expect(effectiveCost(s0, reg, 0, put(s0, 0, T.crest.id, 'hand'))).toBe(where === 'none' ? 3 : 2);
      expect(cast(s0, T.crest.id).players[0].zones.hand).toHaveLength(where === 'none' ? 2 : 3);
    }
    const s1 = setup();
    const under = put(s1, 0, T.body.id, 'shield');
    const d = put(s1, 0, T.dia.id, 'battle');
    const s = cast(s1, T.kill.id);
    expect(s.cards[d]).toMatchObject({ zone: 'shield', faceUp: true, under: [under] });
    expect(s.players[0].zones.shield).toHaveLength(1);
  });
  it('山札の上3枚の呪文を下に置き、残りは墓地', () => {
    const s0 = setup();
    s0.players[0].zones.deck = [];
    const d = top(s0, T.sp.id, T.sp.id, T.body.id);
    const s = cast(s0, T.clan.id);
    const me = s.players[0].zones.battle[0];
    expect(s.cards[me].under.sort()).toEqual([d[0], d[1]].sort());
    expect(s.cards[d[2]].zone).toBe('graveyard');
  });
  it('手札を2枚捨てて3軽く召喚', () => {
    const s0 = setup(3);
    const x = put(s0, 0, T.dogon.id, 'hand');
    put(s0, 0, T.body.id, 'hand');
    expect(canPlayAlt(s0, reg, 0, x, 0)).toBe(false);
    put(s0, 0, T.body.id, 'hand');
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: x, alt: 0 }));
    expect([s.cards[x].zone, s.players[0].zones.hand.length, s.players[0].zones.graveyard.length]).toEqual(['battle', 0, 2]);
  });
  it('攻撃する時に山札の上から、コスト以下のビートジョッキーを出す', () => {
    for (const [attacker, id, zone0] of [[T.big.id, T.beat.id, 'battle'], [T.body.id, T.beat.id, 'deck'], [T.big.id, T.body.id, 'deck']] as const) {
      const s0 = newGame();
      put(s0, 0, T.raiza.id, 'battle');
      const a = put(s0, 0, attacker, 'battle');
      const [t] = top(s0, id);
      some(s0, 1, T.body.id, 'shield', 2);
      const s = attack(s0, a);
      expect(s.cards[t].zone).toBe(zone0);
      if (zone0 === 'deck') expect(s.players[0].zones.deck[0]).toBe(t);
    }
  });
  it('マナに置いた数だけ、相手が選んだ自分のマナのクリーチャーを出す', () => {
    const s0 = newGame();
    const h = put(s0, 0, T.hima.id, 'battle');
    const m = some(s0, 0, T.body.id, 'mana', 3);
    const f = some(s0, 1, T.body.id, 'battle', 3);
    const askers: PlayerId[] = [];
    const s = fight(s0, h, f[0], (p) => {
      if (p.candidates?.includes(m[0])) askers.push(p.player);
      return undefined;
    });
    expect(zone(s, f[1], f[2])).toEqual(['mana', 'mana']);
    expect(zone(s, ...m).filter((z) => z === 'battle')).toHaveLength(2);
    expect(new Set(askers)).toEqual(new Set([1]));
  });
  it('相手は自分のターンに、マナを払った召喚以外でクリーチャーを出せない', () => {
    for (const lock of [false, true]) {
      const s0 = setup();
      if (lock) put(s0, 1, T.radon.id, 'battle');
      const b = put(s0, 0, T.body.id, 'mana');
      expect(cast(s0, T.freePut.id, pickIf(b)).cards[b].zone).toBe(lock ? 'mana' : 'battle');
      expect(cast(s0, T.body.id).players[0].zones.battle).toHaveLength(1);
    }
  });
  it('マナ武装4：手札を戻して4枚引き、見せたクリーチャーを出せる', () => {
    for (const n of [4, 3]) {
      const s0 = setup(1);
      some(s0, 0, T.multi.id, 'mana', n - 1); // まな も多色
      s0.players[0].zones.deck = [];
      some(s0, 0, T.body.id, 'deck', 8);
      const h = put(s0, 0, T.body.id, 'hand');
      const s = cast(s0, T.dest.id);
      expect(s.players[0].zones.battle).toHaveLength(n === 4 ? 2 : 1);
      expect(s.players[0].zones.hand).toHaveLength(n === 4 ? 3 : 1);
      if (n === 3) expect(s.cards[h].zone).toBe('hand');
    }
  });
  it('山札の上がブロッカーなら出せる。それ以外は手札へ（破壊された時も）', () => {
    for (const [id, z] of [[T.block.id, 'battle'], [T.body.id, 'hand']] as const) {
      const s0 = setup();
      const [x] = top(s0, id);
      expect(cast(s0, T.mur.id).cards[x].zone).toBe(z);
      const s1 = setup();
      put(s1, 0, T.mur.id, 'battle');
      const [y] = top(s1, id);
      expect(cast(s1, T.kill.id).cards[y].zone).toBe(z);
    }
  });
  it('捨てたカードの種類で効果が変わる', () => {
    const s0 = setup();
    const d = put(s0, 0, T.doku.id, 'battle');
    const f = put(s0, 1, T.big.id, 'battle');
    const a = structuredClone(s0);
    put(a, 0, T.body.id, 'hand');
    const s1 = cast(a, T.drop.id);
    expect([power(s1, reg, d), breakerCount(s1, reg, d), power(s1, reg, f)]).toEqual([12000, 2, 9000]);
    put(s0, 0, T.sp.id, 'hand');
    const s2 = cast(s0, T.drop.id);
    expect([power(s2, reg, d), power(s2, reg, f)]).toEqual([6000, 3000]);
  });
  it('手札が1枚以下なら、山札の上のクリーチャー・呪文をコストを払って使える', () => {
    const s0 = setup();
    put(s0, 0, T.gan.id, 'battle');
    const [x] = top(s0, T.body.id);
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: x }));
    expect(s.cards[x].zone).toBe('battle');
    expect(s.players[0].zones.mana.filter((m) => s.cards[m].tapped)).toHaveLength(1);
    const [y] = top(s, T.sp.id);
    expect(settle(act(s, { type: 'PLAY_CARD', player: 0, iid: y })).cards[y].zone).toBe('graveyard');
    some(s, 0, T.body.id, 'hand', 2);
    expect(() => act(s, { type: 'PLAY_CARD', player: 0, iid: y })).toThrow();
  });
  it('マナに置いた相手のクリーチャーの「出た時」の能力を使う', () => {
    const s0 = setup();
    const f = some(s0, 1, T.draw1.id, 'battle', 2);
    const s = cast(structuredClone(s0), T.pack.id);
    expect(zone(s, ...f)).toEqual(['mana', 'mana']);
    expect([s.players[0].zones.hand.length, s.players[1].zones.hand.length]).toEqual([2, 0]);
    expect(cast(s0, T.pack.id, (p) => (p.kind === 'confirm' ? false : undefined)).players[0].zones.hand).toHaveLength(0);
  });
  it('唱えた呪文以下のコストの光のクリーチャーを出す', () => {
    const s0 = setup();
    put(s0, 0, T.cave.id, 'battle');
    const [a, b] = [put(s0, 0, T.light.id, 'hand'), put(s0, 0, T.light5.id, 'hand')];
    expect(zone(cast(s0, T.sp.id, pickIf(a, b)), a, b)).toEqual(['battle', 'hand']);
  });
  it('他を2体タップしなければ攻撃できない', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.fuku.id, 'battle');
    const m = [put(s0, 0, T.body.id, 'battle')];
    some(s0, 1, T.body.id, 'shield', 2);
    expect(canAttackWith(s0, reg, 0, a)).toBe(false);
    m.push(put(s0, 0, T.body.id, 'battle'));
    const s = attack(s0, a);
    expect(m.map((x) => s.cards[x].tapped)).toEqual([true, true]);
    expect(s.players[1].zones.shield).toHaveLength(1);
  });
  it('2枚を1つのシールドの束にする（上は表向き）', () => {
    const s0 = setup();
    put(s0, 0, T.body.id, 'shield');
    const [a, b] = top(s0, T.body.id, T.big.id);
    const s = cast(s0, T.hook.id, pickIf(a));
    expect(s.players[0].zones.shield).toHaveLength(2);
    expect(s.cards[b]).toMatchObject({ zone: 'shield', faceUp: true, under: [a] });
    expect(s.cards[a].faceUp).toBe(false);
  });
  it('相手の墓地のカードは離れない', () => {
    const s0 = setup();
    const b = put(s0, 0, T.body.id, 'graveyard');
    expect(cast(s0, T.graveGet.id).cards[b].zone).toBe('hand');
    put(s0, 1, T.gen.id, 'battle');
    expect(cast(s0, T.graveGet.id).cards[b].zone).toBe('graveyard');
  });
  it('シールドの表向きの紋章：攻撃する時に光のクリーチャーを出すか、引く', () => {
    const s0 = newGame();
    shieldUp(s0, T.fami.id);
    const a = put(s0, 0, T.body.id, 'battle');
    some(s0, 1, T.body.id, 'shield', 2);
    expect(attack(s0, a).players[0].zones.hand).toHaveLength(1);
    const l = put(s0, 0, T.light5.id, 'hand');
    const s = attack(s0, a);
    expect([s.cards[l].zone, s.players[0].zones.hand.length]).toEqual(['battle', 0]);
  });
  it('シールドの表向きの紋章：相手が攻撃しなければシールドを足す', () => {
    const s0 = newGame();
    foeTurn(s0);
    shieldUp(s0, T.kya.id);
    const f = put(s0, 1, T.body.id, 'battle');
    expect(endTurn(s0, 1).players[0].zones.shield).toHaveLength(2);
    const t = put(s0, 0, T.weak.id, 'battle');
    s0.cards[t].tapped = true;
    const s1 = attack(s0, f, t, undefined, 1);
    expect(endTurn(s1, 1).players[0].zones.shield).toHaveLength(1);
  });
  it('シールドの表向きの紋章：パワー+3000（裏向きなら効かない）', () => {
    const s = newGame();
    const a = put(s, 0, T.body.id, 'battle');
    put(s, 0, T.ryo.id, 'shield');
    expect(power(s, reg, a)).toBe(3000);
    shieldUp(s, T.ryo.id);
    expect(power(s, reg, a)).toBe(6000);
  });
  it('呪文2枚・攻撃2回・シールド追加をしていなければ攻撃できない', () => {
    let s = setup();
    const g = put(s, 0, T.gra.id, 'battle');
    s = cast(s, T.sp.id);
    expect(canAttackWith(s, reg, 0, g)).toBe(false);
    expect(canAttackWith(cast(s, T.sp.id), reg, 0, g)).toBe(true);
    let t = newGame();
    const f = put(t, 0, T.foot.id, 'battle');
    some(t, 1, T.body.id, 'shield', 4);
    const m = some(t, 0, T.body.id, 'battle', 2);
    t = attack(t, m[0]);
    expect(canAttackWith(t, reg, 0, f)).toBe(false);
    expect(canAttackWith(attack(t, m[1]), reg, 0, f)).toBe(true);
    const u = setup();
    const b = put(u, 0, T.bro.id, 'battle');
    u.players[0].shieldsAddedThisTurn = 0;
    const face0 = (x: GameState) => attackTargets(x, reg, 0, b).some((q) => q.kind === 'player');
    expect([face0(u), face0(cast(u, T.rose.id))]).toEqual([false, true]);
  });
  it('相手の手札・クリーチャーのほうが多ければ、相手が2つずつ選ぶ', () => {
    for (const n of [3, 1]) {
      const s0 = setup();
      some(s0, 0, T.body.id, 'hand', 1);
      const h = some(s0, 1, T.body.id, 'hand', n);
      const f = some(s0, 1, T.body.id, 'battle', n);
      const s = cast(s0, T.kirke.id);
      expect([zone(s, ...h).filter((z) => z === 'graveyard').length, zone(s, ...f).filter((z) => z === 'graveyard').length]).toEqual(n === 3 ? [2, 2] : [0, 0]);
    }
  });
  it('山札の上3枚からコスト3以下のクリーチャーをすべて出す／クリーチャーを1体手札に', () => {
    const s0 = setup();
    const d = top(s0, T.body.id, T.big.id, T.beat.id);
    expect(zone(cast(s0, T.ball.id), ...d)).toEqual(['battle', 'deck', 'battle']);
    const e = top(s0, T.sp.id, T.big.id, T.sp.id);
    expect(zone(cast(s0, T.bar.id), ...e)).toEqual(['deck', 'hand', 'deck']);
  });
  it('山札の上をコストを払って使う', () => {
    const use: Pick = (p) => (p.kind === 'chooseMode' ? ['1'] : undefined);
    const s0 = setup(4);
    const [x] = top(s0, T.beat.id);
    const s = cast(structuredClone(s0), T.hata.id, use);
    expect(s.cards[x].zone).toBe('battle');
    expect(s.players[0].zones.mana.filter((m) => s.cards[m].tapped)).toHaveLength(4);
    const [y] = top(s0, T.sp.id);
    const t = cast(s0, T.hata.id, use);
    expect([t.cards[y].zone, t.players[0].zones.hand.length]).toEqual(['graveyard', 1]);
    const [z] = top(s0, T.big.id);
    expect(cast(s0, T.hata.id).cards[z].zone).toBe('deck'); // 払えないので「使わない」だけ
    const [w] = top(s0, T.beat.id);
    expect(cast(s0, T.hata.id, () => undefined).players[0].zones.deck.at(-1)).toBe(w); // 使わない
  });
  it('G・G・G：1体のかわりにすべて', () => {
    for (const n of [0, 2]) {
      const s0 = setup();
      some(s0, 0, T.body.id, 'hand', n);
      const f = some(s0, 1, T.body.id, 'battle', 3);
      const big = put(s0, 1, T.big.id, 'battle');
      const s = cast(s0, T.bomb.id);
      expect(zone(s, ...f).filter((z) => z === 'graveyard')).toHaveLength(n ? 1 : 3);
      expect(s.cards[big].zone).toBe('battle');
      const k = cast(s0, T.kari.id);
      expect([...f, big].filter((x) => keywords(k, reg, x).mustAttack)).toHaveLength(n ? 1 : 4);
      expect([...f, big].filter((x) => keywords(endTurn(k, 0), reg, x).mustAttack)).toHaveLength(n ? 1 : 4);
    }
  });
  it('グランセクトが離れるかわりにタップする（1度だけ）', () => {
    const s0 = setup();
    const h = put(s0, 0, T.hatch.id, 'battle');
    const g = put(s0, 0, T.gran.id, 'battle');
    const s = cast(s0, T.bounce.id, pickIf(g));
    expect([s.cards[g].zone, s.cards[h].tapped]).toEqual(['battle', true]);
    expect(cast(s, T.bounce.id, pickIf(g)).cards[g].zone).toBe('hand');
  });
  it('出たターンに攻撃されたら引く', () => {
    const s0 = newGame();
    foeTurn(s0);
    put(s0, 0, T.kae.id, 'battle');
    some(s0, 0, T.sp.id, 'shield', 3);
    const f = put(s0, 1, T.body.id, 'battle');
    expect(attack(s0, f, undefined, undefined, 1).players[0].zones.hand).toHaveLength(1);
    s0.cards[f].enteredTurn = s0.turn;
    s0.cards[f].keywordsTurn = { speedAttacker: true };
    expect(attack(s0, f, undefined, undefined, 1).players[0].zones.hand).toHaveLength(3);
  });
  it('無月の門を使った時に出る／ムートピアは手札に戻る', () => {
    expect(T.oto.zoneGates).toEqual([{ label: '能力', on: ['gateUsed'], zones: ['hand', 'graveyard'], tapped: true }]);
    const s0 = setup();
    put(s0, 0, T.oto.id, 'battle');
    const m = put(s0, 0, T.muu.id, 'battle');
    expect(cast(s0, T.kill.id, pickIf(m)).cards[m].zone).toBe('hand');
  });
  it('ブロックされず選ばれない', () => {
    const s0 = setup();
    const a = put(s0, 0, T.body.id, 'battle');
    expect(keywords(cast(s0, T.rua.id), reg, a)).toMatchObject({ unblockable: true, untargetable: true });
  });
  it('+2000してバトル。G・G・Gなら全員+4000して1体ずつバトル', () => {
    for (const n of [2, 0]) {
      const s0 = setup();
      some(s0, 0, T.sp.id, 'hand', n);
      const m = some(s0, 0, T.body.id, 'battle', 2);
      const f = some(s0, 1, T.block.id, 'battle', 3);
      const s = cast(s0, T.gogo.id);
      expect(m.map((x) => power(s, reg, x)).sort()).toEqual(n ? [3000, 5000] : [7000, 7000]);
      expect(zone(s, ...f).filter((z) => z === 'graveyard')).toHaveLength(n ? 1 : 2);
    }
  });
  it('ターンのはじめにマナに置いたクリーチャーのパワーを足す', () => {
    for (const [id, want] of [[T.big.id, 13000], [T.sp.id, 4000]] as const) {
      const s0 = newGame();
      foeTurn(s0);
      const a = put(s0, 0, T.samu.id, 'battle');
      const [x] = top(s0, id);
      const s = endTurn(s0, 1);
      expect([s.cards[x].zone, power(s, reg, a)]).toEqual(['mana', want]);
    }
  });
  it('唱えた呪文をマナゾーンに置いてもよい', () => {
    const s0 = setup();
    put(s0, 0, T.brok.id, 'battle');
    expect(cast(s0, T.sp.id).players[0].zones.mana).toHaveLength(6);
    expect(cast(s0, T.sp.id, (p) => (p.kind === 'confirm' ? false : undefined)).players[0].zones.graveyard).toHaveLength(1);
  });
  it('アンタップしている1体を強化／2倍', () => {
    const s0 = setup();
    const a = put(s0, 0, T.body.id, 'battle');
    const t = put(s0, 0, T.big.id, 'battle');
    s0.cards[t].tapped = true;
    const s = cast(s0, T.kabe.id);
    expect([power(s, reg, a), breakerCount(s, reg, a), power(s, reg, t)]).toEqual([8000, 2, 9000]);
    expect(power(cast(s0, T.bai.id, pickIf(a)), reg, a)).toBe(6000);
  });
  it('バトルに勝ったら相手のシールドをブレイク', () => {
    for (const [id, left] of [[T.body.id, 1], [T.big.id, 2]] as const) {
      const s0 = setup();
      put(s0, 0, T.body.id, 'battle');
      put(s0, 1, id, 'battle');
      some(s0, 1, T.sp.id, 'shield', 2);
      expect(cast(s0, T.storm.id).players[1].zones.shield).toHaveLength(left);
    }
  });
  it('可能ならパワー2222以下を攻撃する', () => {
    const s = newGame();
    const a = put(s, 0, T.honya.id, 'battle');
    const [w1, b] = [put(s, 1, T.weak.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    s.cards[b].tapped = true;
    expect(attackTargets(s, reg, 0, a)).toHaveLength(2);
    const t = structuredClone(s);
    t.cards[w1].tapped = true;
    expect(attackTargets(t, reg, 0, a)).toEqual([{ kind: 'creature', iid: w1 }]);
  });
  it('ブロッカーとのバトル中+5000', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.dlb.id, 'battle');
    const [b, n] = [put(s0, 1, T.block.id, 'battle'), put(s0, 1, T.body.id, 'battle')];
    expect(zone(fight(s0, a, b), a, b)).toEqual(['battle', 'graveyard']);
    expect(zone(fight(s0, a, n), a, n)).toEqual(['graveyard', 'battle']);
  });
  it('はじめてバトルに勝った時だけ+3000', () => {
    const s0 = newGame();
    const k0 = put(s0, 0, T.kon.id, 'battle');
    const m = some(s0, 0, T.big.id, 'battle', 2);
    const f = some(s0, 1, T.body.id, 'battle', 2);
    const s = fight(s0, m[0], f[0]);
    expect(power(s, reg, k0)).toBe(5000);
    expect(power(fight(s, m[1], f[1]), reg, k0)).toBe(5000);
  });
  it('ツインパクトをマナに置いた数だけ+5000。負けるかわりにマナを8枚山札の下へ', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.mino.id, 'battle');
    const d = top(s0, T.burst.id, T.body.id, T.burst.id);
    some(s0, 1, T.body.id, 'shield', 2);
    const s = attack(s0, a);
    expect(zone(s, ...d)).toEqual(['mana', 'deck', 'mana']);
    expect(power(s, reg, a)).toBe(15000);
    for (const n of [8, 7]) {
      const s1 = newGame();
      foeTurn(s1);
      put(s1, 0, T.mino.id, 'battle');
      some(s1, 0, T.body.id, 'mana', n);
      const t = attack(s1, put(s1, 1, T.body.id, 'battle'), undefined, undefined, 1);
      expect([t.winner ?? null, t.players[0].zones.mana.length]).toEqual(n === 8 ? [null, 0] : [1, 7]);
    }
  });
});
