import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { manualLines } from '../../ui/components/CardDetail';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// officialManualG.ts の文と breakShields の二重積み

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { name: string; abilities: string[]; civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (f: F) => ({ ...base, name: f.name, race: f.race ?? 'テスト', civilization: f.civ ?? '闇', type: f.type ?? 'クリーチャー', power: f.power ?? '1000', cost: f.cost ?? '1', abilities: f.abilities });
let no = 0;
const mk = (...faces: F[]) => convertOfficialCard({ id: `of-${no++}`, detailUrl: '', faces: faces.map(face) } as never);

const c = (name: string, ability: string | string[], o: Partial<F> = {}) => mk({ name, abilities: [ability].flat(), ...o });
const spell = (name: string, ability: string | string[], o: Partial<F> = {}) => c(name, ability, { type: '呪文', power: '', ...o });

const C = {
  burner: c('ばーなー', '相手のクリーチャーが自分のシールドをブレイクする時、そのシールドを手札に加えるかわりに墓地に置いてもよい。そうしたら、そのシールドをブレイクしたクリーチャーを破壊する。'),
  wb: c('だぶる', 'W・ブレイカー', { power: '5000' }),
  barom: c('ばろむ', '相手のクリーチャーがコストを支払わずに出る時、相手はそのクリーチャーを出すかわりにマナゾーンに置く。'),
  gacha: spell('がちゃ', 'ドギラゴン・ガチャを２度回す。回すたびに、その能力を使う。'),
  doki: spell('どきがちゃ', 'ドキンダム・ガチャを２度回す。回すたびに、その能力を使う。'),
  zabi: c('ざびりげる', '自分のエイリアンのパワーが相手の呪文によって０以下に減らされた場合、相手は自身のクリーチャーを１体選び、破壊する。', { race: 'エイリアン', power: '5000' }),
  alien: c('えいりあん', [], { race: 'エイリアン' }),
  weaken: spell('よわめる', '相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーを－3000する。'),
  azer: c('あぜる', 'メテオバーン-自分のクリーチャーが攻撃できる時、このクリーチャーの下にあるカードを１枚選び墓地に置いてもよい。そうした場合、相手のシールドを１枚選び、相手はそれを自分自身の手札に加える。(相手はその「S・トリガー」を使うことができる)'),
  nothing: spell('なっしんぐ', '自分の山札の上から３枚を表向きにする。こうして表向きにした無色カード１枚につき、このターン、自分のクリーチャー１体はシールドをさらに１つブレイクする。その後、表向きにしたカードをすべて、好きな順序で山札の上か下のどちらかに置く。'),
  zenis: spell('ぜにすぱ', 'カードを１枚引く。その後、自分の手札を１枚相手に見せる。そのカードのコスト以下の相手のクリーチャーをすべてタップする。見せたカードがゼニス・クリーチャーなら、タップしたクリーチャーは次の相手のターンのはじめにアンタップしない。'),
  big: c('ぜにす', [], { race: 'ゼニス', cost: '9' }),
  tensei: spell('てんせい', 'バトルゾーンにあるクリーチャーを１体選び、持ち主の手札に戻す。その後、そのプレイヤーは、選ばれたクリーチャーよりコストが小さいクリーチャーを１体自身の手札から選び、バトルゾーンに出してもよい。'),
  five: c('ごこすと', [], { cost: '5' }),
  orochi: c('おろち', 'このクリーチャーが出た時、他のクリーチャーを１体選び、持ち主の山札の下に置く。そのプレイヤーは、自身の山札の上から進化ではないクリーチャーが出るまでカードを表向きにし、出たクリーチャーを出して、残りのカードを好きな順序で山札の下に戻す。'),
  lucky: spell('らっきー', '自分のシールドを１つ相手に選ばせ、見る。その中から、呪文を好きな数、コストを支払わずに唱えてもよい。'),
  galaxy: c('ぎゃら', 'このクリーチャーがバトルゾーンを離れる時、離れるかわりにとどまる。'),
  solda: c('そるだ', 'メテオバーン-自分のクリーチャーが攻撃できる時、このクリーチャーの下にあるカードを１枚選び墓地に置いてもよい。そうした場合、進化クリーチャーではないアーク・セラフィムまたはビーストフォーク１体を、自分のマナゾーンからバトルゾーンに出す。'),
  beast: c('びーすと', [], { race: 'ビーストフォーク' }),
  memory: spell('せいりゅう', '次の自分のターンの終わりまで、自分の手札に加えるシールドカードはすべて「S・トリガー」を得る。'),
  sym: spell('しんふぉ', '自分のアンノウン/ゼニスを１体、コストを支払わずに召喚してもよい。そのターンの終わりに、そのクリーチャーをバトルゾーンから自分の手札に戻す。'),
  drawSpell: spell('どろー', 'カードを２枚引く。'),
};
const T = { mana: c('まな', [], { civ: '光/水/闇/火/自然' }), weak: c('よわい', [], { power: '1000', cost: '1' }), strong: c('つよい', [], { power: '8000', cost: '8' }) };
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
/** 山札の一番上に置く */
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
function settle(s: GameState, pick?: (p: P) => string[] | undefined, accept = true): GameState {
  for (let i = 0; i < 40 && s.pending; i++) {
    const p = s.pending as P;
    const chosen = pick?.(p);
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: chosen ?? (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: chosen ?? ['0'] });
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
const giveMana = (s: GameState, n = 25, player: PlayerId = 0) =>
  Array.from({ length: n }, () => {
    const m = put(s, player, T.mana.id, 'mana');
    s.cards[m].tapped = false;
    return m;
  });
/** 手札に置いて召喚する・唱える */
const play = (s: GameState, cardId: string, extra: Record<string, unknown> = {}, pick?: (p: P) => string[] | undefined) => {
  giveMana(s);
  const iid = put(s, 0, cardId, 'hand');
  return { s: settle(act(s, { type: 'PLAY_CARD', player: 0, iid, ...extra } as Action), pick), iid };
};
const zone = (s: GameState, iid: string) => s.cards[iid].zone;


const ids = (p: P, ...x: string[]) => (x.every((i) => p.candidates?.includes(i)) ? x : undefined);

const zoneN = (s: GameState, p: PlayerId, z: 'shield' | 'mana' | 'battle' | 'hand' | 'deck') => s.players[p].zones[z].length;


describe('breakShields の確認が二重に積まれない', () => {
  const setup = () => {
    const s = newGame();
    const a = put(s, 0, C.wb.id, 'battle');
    put(s, 1, C.burner.id, 'battle');
    for (let i = 0; i < 5; i++) put(s, 1, T.weak.id, 'shield');
    return { s: act(s, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'player' } }), a };
  };
  it('断ると W・ブレイカーの2枚だけ', () => {
    const { s } = setup();
    expect(zoneN(settle(s, undefined, false), 1, 'shield')).toBe(3);
  });
  it('受けると2枚を墓地に置いて攻撃クリーチャーを破壊', () => {
    const { s, a } = setup();
    const r = settle(s);
    expect([zoneN(r, 1, 'shield'), zone(r, a)]).toEqual([3, 'graveyard']);
  });
});

describe('officialManualG', () => {
  it('手動が残らない', () => {
    for (const card of Object.values(C)) {
      expect(JSON.stringify(card), card.name).not.toContain('"type":"manual"');
      expect(manualLines(card), card.name).toEqual([]);
    }
  });
  it('バロム：相手がコストを支払わずに出すとマナへ', () => {
    const s = newGame();
    put(s, 0, C.barom.id, 'battle');
    const orochiTarget = put(s, 1, T.strong.id, 'battle');
    const under = top(s, 1, T.weak.id);
    const r = play(s, C.orochi.id, {}, (p) => ids(p, orochiTarget)).s;
    expect([zone(r, orochiTarget), zone(r, under)]).toEqual(['deck', 'mana']);
  });
  it('オロチ：山札の下に送り、持ち主が次の非進化を出す', () => {
    const s = newGame();
    const foe = put(s, 1, T.strong.id, 'battle');
    const next = top(s, 1, T.weak.id);
    const r = play(s, C.orochi.id).s;
    expect([zone(r, foe), zone(r, next)]).toEqual(['deck', 'battle']);
  });
  it('ガチャ：どの目が出ても最後まで解決する', () => {
    for (const card of [C.gacha, C.doki])
      for (let seed = 1; seed <= 12; seed++) {
        const s = newGame();
        s.rngState = seed * 977;
        put(s, 0, T.strong.id, 'battle');
        put(s, 1, T.weak.id, 'battle');
        put(s, 0, T.weak.id, 'graveyard');
        put(s, 1, T.weak.id, 'hand');
        expect(play(s, card.id).s.pending).toBeFalsy();
      }
  });
  it('ザビ・リゲル：呪文でパワー0以下になった時だけ相手が自分のを破壊', () => {
    const s = newGame();
    put(s, 0, C.zabi.id, 'battle');
    const mineC = put(s, 0, C.alien.id, 'battle');
    const foe = put(s, 1, T.strong.id, 'battle');
    giveMana(s, 5, 1);
    s.activePlayer = 1;
    const w = put(s, 1, C.weaken.id, 'hand');
    const r = settle(act(s, { type: 'PLAY_CARD', player: 1, iid: w }), (p) => (p.candidates?.includes(mineC) ? [mineC] : undefined));
    expect([zone(r, mineC), zone(r, foe)]).toEqual(['graveyard', 'graveyard']);
  });
  it('アゼルザード：召喚酔いでも、他に攻撃できるクリーチャーがいれば使える', () => {
    const s = newGame();
    const z = put(s, 0, C.azer.id, 'battle');
    s.cards[z].enteredTurn = s.turn;
    const u = put(s, 0, T.weak.id, 'hand');
    new Ctx(s, reg).moveCard(u, 'battle');
    s.players[0].zones.battle = s.players[0].zones.battle.filter((x) => x !== u);
    s.cards[z].under = [u];
    put(s, 0, T.weak.id, 'battle');
    const sh = put(s, 1, T.weak.id, 'shield');
    const r = settle(act(s, { type: 'TAP_ABILITY', player: 0, iid: z }));
    expect([zone(r, u), zone(r, sh)]).toEqual(['graveyard', 'hand']);
    expect(() => act(r, { type: 'TAP_ABILITY', player: 0, iid: z })).toThrow();
  });
  it('ナッシング・ゼロ：無色の枚数だけ追加ブレイク', () => {
    const s = newGame();
    const a = put(s, 0, T.weak.id, 'battle');
    const r = play(s, C.nothing.id).s;
    expect(r.pending).toBeFalsy();
    expect(r.cards[a].keywordsTurn?.extraBreak ?? 0).toBe(0);
  });
  it('ゼニスパーク：見せたコスト以下をタップし、ゼニスならアンタップしない', () => {
    const s = newGame();
    const low = put(s, 1, T.strong.id, 'battle');
    const g = put(s, 0, C.big.id, 'hand');
    const r = play(s, C.zenis.id, {}, (p) => ids(p, g)).s;
    expect(r.cards[low].tapped).toBe(true);
  });
  it('転生スイッチ：相手のを戻すと、相手がより小さいコストを出せる', () => {
    const s = newGame();
    const foe = put(s, 1, C.five.id, 'battle');
    const small = put(s, 1, T.weak.id, 'hand');
    const r = play(s, C.tensei.id, {}, (p) => (p.candidates?.includes(small) ? [small] : ids(p, foe))).s;
    expect([zone(r, foe), zone(r, small)]).toEqual(['hand', 'battle']);
  });
  it('ラッキー・ダーツ：相手が選んだシールドの呪文を唱える', () => {
    const s = newGame();
    const sp = put(s, 0, C.drawSpell.id, 'shield');
    const before = zoneN(s, 0, 'hand');
    const r = play(s, C.lucky.id).s;
    expect([zone(r, sp), zoneN(r, 0, 'hand') - before]).toEqual(['graveyard', 2]);
  });
  it('パーフェクト・ギャラクシー：離れずにとどまる', () => {
    const s = newGame();
    const g = put(s, 1, C.galaxy.id, 'battle');
    const r = play(s, C.tensei.id, {}, (p) => ids(p, g)).s;
    expect(zone(r, g)).toBe('battle');
  });
  it('ソルダリオス：下の1枚を墓地に置いてマナから出す', () => {
    const s = newGame();
    const z = put(s, 0, C.solda.id, 'battle');
    const u = put(s, 0, T.weak.id, 'battle');
    s.players[0].zones.battle = s.players[0].zones.battle.filter((x) => x !== u);
    s.cards[z].under = [u];
    const b = put(s, 0, C.beast.id, 'mana');
    const r = settle(act(s, { type: 'TAP_ABILITY', player: 0, iid: z }));
    expect([zone(r, u), zone(r, b)]).toEqual(['graveyard', 'battle']);
  });
  it('星龍の記憶：解決できる', () => {
    expect(play(newGame(), C.memory.id).s.turnStatics?.length).toBeGreaterThan(0);
  });
  it('ゼニス・シンフォニー：ターンの終わりに手札に戻る', () => {
    const s = newGame();
    const g = put(s, 0, C.big.id, 'hand');
    const r = play(s, C.sym.id).s;
    expect(zone(r, g)).toBe('battle');
    expect(zone(settle(act(r, { type: 'END_TURN', player: 0 })), g)).toBe('hand');
  });
});
