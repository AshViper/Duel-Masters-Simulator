import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { breakerCount, keywords, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_P } from './officialRestP';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `rp-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

/** 定義の文を、含まれる語で探す */
const L = (part: string, exact = false): string => {
  const hit = Object.keys(REST_P).filter((k) => (exact ? k.endsWith(part) : k.includes(part)));
  if (hit.length !== 1) throw new Error(`${part}: ${hit.length}件`);
  return hit[0];
};
const T = {
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000', cost: '7' }),
  huge: c('はちこすと', [], { power: '3000', cost: '8' }),
  weak: c('よわい', [], { power: '1000' }),
  joker: c('じょーかー', [], { race: 'ジョーカーズ', power: '3000' }),
  mado: c('まどうぐ', [], { race: '魔導具', cost: '3' }),
  water: c('みず', [], { civ: '水' }),
  metal: c('めたりか', [], { race: 'メタリカ', civ: '光' }),
  sp: spell('ひくじゅもん', 'カードを１枚引く。'),
  sp8: spell('はちじゅもん', 'カードを１枚引く。', { cost: '8' }),
  kill: spell('はかい', '自分のクリーチャーを１体選び、破壊する。'),
  foeKill: spell('てきはかい', '相手のクリーチャーを１体選び、破壊する。'),
  addS: spell('たて', '自分の山札の上から１枚目を裏向きにして、新しいシールドとして自分のシールドゾーンに置く。'),
  ami: c('アミダ', L('光の呪文またはメタリカ')),
  crash: c('クラッシュ', L('タップしていたら')),
  iron: c('マンハッタン', L('それ以外のシールドをすべて')),
  giga: spell('ギガタック', L('すべてマナゾーンに置く')),
  bont: c('ボントボルト', L('次のターン、自分は攻撃されない'), { power: '16000' }),
  cyc: c('サイクリカ', L('唱えた後、自分の墓地に置くかわりに')),
  les: spell('ツイン', L('１体ずつ選び、バトル')),
  tote: c('トテントン', L('手札またはマナゾーンに加えても'), { power: '7000' }),
  macl: c('マクラーゲン', L('選ばれない')),
  harin: c('ハリンセン', L('数以下のコストを持つ呪文')),
  kincho: c('キンチョー', 'xB' + L('バトル中+10000')),
  kinchoRaw: c('キンチョー生', L('バトル中+10000')),
  churi: c('チュリス', L('そのターンの終わりにそのクリーチャーを破壊')),
  futo: c('フットンダ', ['このクリーチャーがバトルゾーンに出た時、このクリーチャーをタップする。その後、相手のクリーチャーを１体選び、タップする。', L('タップしている間')]),
  zemi: c('ゼミ', L('バトルゾーンを離れた時')),
  wash: c('ワッシェン', L('数が相手より多ければ')),
  ika: c('イカリノ', L('タップする。そのクリーチャーは')),
  jiru: c('ジル', L('すべてタップする')),
  soel: c('ソエル', L('持ち主の手札に戻す。その後')),
  mitama: spell('ミタマ', L('さらに１体選ぶ')),
  vaisi: c('ヴァイシング', L('墓地から選ぶ')),
  meguru: spell('めぐる', L('シールドゾーンから手札に加えてもよい')),
  shinpan: c('シンパン', L('バトルによって破壊されない')),
  lili: c('リーリィ', L('+6000')),
  bad: spell('バッドドッグ', L('２体選び、バトル')),
  kara: c('ラークチ', L('このターンはじめてバトル'), { power: '5000' }),
  nio: c('仁王', L('持ち主のマナゾーンに置く。')),
  keji: c('ケジメノ', L('+3000し')),
  fumetsu: spell('不滅', L('とどまる')),
  kagu: c('カグッツ', L('攻撃もブロックもされない')),
  batoku: c('バトクロス', ['S・トリガー', L('山札の一番下に置く。')]),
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

const tz = (s: GameState, i: string) => s.cards[i].tapped;

describe('rp05', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('アミダ：条件に合うメタリカは無料で使える', () => {
    const s0 = setup();
    bf(s0, 0, T.ami.id);
    const top = put(s0, 0, T.metal.id, 'deck');
    put(s0, 0, T.body.id, 'deck');
    const s = cast(s0, T.addS.id, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    expect(s.cards[top].zone).toBe('battle');
  });
  it('クラッシュ：タップして破壊されたら追加ターン', () => {
    const s0 = setup();
    const c1 = bf(s0, 0, T.crash.id);
    s0.cards[c1].tapped = true;
    const s = cast(s0, T.kill.id, pickIf(c1));
    expect(endTurn(s, 0).activePlayer).toBe(0);
  });
  it('マンハッタン：選んだ2つ以外をブレイクし、次のターンは1体まで', () => {
    const s0 = setup();
    some(s0, 1, T.body.id, 'shield', 5);
    put(s0, 0, T.body.id, 'hand');
    const s = cast(s0, T.iron.id);
    expect(s.players[1].zones.shield).toHaveLength(2);
  });
  it('ギガタック：全員のカードがマナへ。ツインLES：1体ずつバトル', () => {
    const s0 = setup();
    const a = bf(s0, 0, T.body.id);
    const b = bf(s0, 1, T.body.id);
    expect(zone(cast(s0, T.giga.id), a, b)).toEqual(['mana', 'mana']);
    const t = setup();
    const me = bf(t, 0, T.big.id);
    const f = bf(t, 1, T.body.id);
    expect(zone(cast(t, T.les.id), me, f)).toEqual(['battle', 'graveyard']);
  });
  it('ボントボルト：勝ったら相手は次のターン攻撃できない', () => {
    const s0 = setup();
    const b = bf(s0, 0, T.bont.id);
    const f = bf(s0, 1, T.body.id);
    const other = bf(s0, 1, T.big.id);
    const s = fight(s0, b, f);
    expect(keywords(s, reg, other).cannotAttackPlayers).toBe(true);
  });
  it('サイクリカ：墓地の呪文を唱えて手札へ', () => {
    const s0 = setup(10);
    const g = put(s0, 0, T.sp.id, 'graveyard');
    expect(cast(s0, T.cyc.id).cards[g].zone).toBe('hand');
  });
  it('トテントン：勝ったら山札の上を手札かマナへ', () => {
    const s0 = setup();
    const t = bf(s0, 0, T.tote.id);
    const f = bf(s0, 1, T.body.id);
    const top = put(s0, 0, T.weak.id, 'deck');
    const s = fight(s0, t, f);
    expect(['hand', 'mana']).toContain(s.cards[top].zone);
  });
  it('マクラーゲン：相手の効果で選ばれない', () => {
    const s0 = setup();
    const m = bf(s0, 0, T.macl.id);
    const v = bf(s0, 0, T.body.id);
    expect(foePlay(s0, T.foeKill.id).cards[m].zone).toBe('battle');
    void v;
  });
  it('ハリンセン：攻撃時に数以下の呪文を唱える', () => {
    const s0 = setup();
    const h = bf(s0, 0, T.harin.id);
    bf(s0, 0, T.body.id);
    some(s0, 1, T.body.id, 'shield', 3);
    const g = put(s0, 0, T.sp.id, 'hand');
    expect(attack(s0, h, undefined, pickIf(g)).cards[g].zone).toBe('graveyard');
  });
  it('キンチョー：xBは相手ターンでシールドがない時だけ', () => {
    expect(T.kincho.abilities?.every((a) => a.superBack)).toBe(true);
    const s0 = setup();
    const j = bf(s0, 0, T.joker.id);
    const s = cast(s0, T.kinchoRaw.id);
    expect(power(s, reg, j)).toBe(3000);
    const big = bf(s, 1, T.big.id);
    expect(zone(fight(s, j, big), j, big)).toEqual(['battle', 'graveyard']);
  });
  it('チュリス：出たクリーチャーにSA、終わりに破壊', () => {
    const s0 = setup();
    bf(s0, 0, T.churi.id);
    const s = cast(s0, T.body.id);
    const x = s.players[0].zones.battle[1];
    expect(keywords(s, reg, x).speedAttacker).toBe(true);
    expect(endTurn(s, 0).cards[x].zone).toBe('graveyard');
  });
  it('フットンダ：タップしている間、選んだ相手は起きない', () => {
    const s0 = setup();
    const f = bf(s0, 1, T.body.id);
    const s = cast(s0, T.futo.id);
    expect(tz(s, f)).toBe(true);
    expect(tz(endTurn(s, 0), f)).toBe(true);
  });
  it('ゼミ：自分のターンに他が離れたら引く', () => {
    const s0 = setup();
    bf(s0, 0, T.zemi.id);
    const v = bf(s0, 0, T.body.id);
    const n = handOf(s0).length;
    expect(handOf(cast(s0, T.kill.id, pickIf(v))).length).toBe(n + 1);
  });
  it('ワッシェン：数が多ければブロッカー', () => {
    const s0 = setup();
    const w = bf(s0, 0, T.wash.id);
    expect(keywords(s0, reg, w).blocker).toBe(true);
    bf(s0, 1, T.body.id);
    expect(keywords(s0, reg, w).blocker).toBeFalsy();
  });
  it('イカリノ・ジル・ソエル・仁王：8コストの呪文などで誘発', () => {
    const s0 = setup(20);
    bf(s0, 0, T.ika.id);
    const f = bf(s0, 1, T.body.id);
    const s = cast(s0, T.addS.id);
    expect(tz(s, f)).toBe(true);
    expect(tz(endTurn(s, 0), f)).toBe(true);
    const t = setup(20);
    bf(t, 0, T.jiru.id);
    const g = bf(t, 1, T.body.id);
    expect(tz(cast(t, T.sp8.id), g)).toBe(true);
    expect(tz(cast(t, T.sp.id), g)).toBe(false);
    const u = setup(20);
    bf(u, 0, T.soel.id);
    const h = bf(u, 1, T.body.id);
    expect(cast(u, T.huge.id).cards[h].zone).toBe('hand');
    const v = setup(20);
    bf(v, 0, T.nio.id);
    const i = bf(v, 1, T.body.id);
    expect(cast(v, T.sp8.id).cards[i].zone).toBe('mana');
  });
  it('ミタマ：他に唱えた呪文の数だけ追加で選ぶ', () => {
    const s0 = setup(20);
    const a = bf(s0, 1, T.body.id);
    const b = bf(s0, 1, T.body.id);
    const s = cast(cast(s0, T.sp.id), T.mitama.id, (p) => (p.kind === 'selectCards' ? p.candidates?.slice(0, 1) : undefined));
    expect([a, b].filter((x) => keywords(s, reg, x).cannotAttack).length).toBe(2);
  });
  it('ヴァイシング：魔導具コスト4以下は出し、他は手札', () => {
    const s0 = setup();
    const m = put(s0, 0, T.mado.id, 'graveyard');
    expect(cast(s0, T.vaisi.id, pickIf(m)).cards[m].zone).toBe('battle');
    const t = setup();
    const n = put(t, 0, T.big.id, 'graveyard');
    expect(cast(t, T.vaisi.id, pickIf(n)).cards[n].zone).toBe('hand');
  });
  it('めぐる：次の自分のターンにシールドを手札へ', () => {
    const s0 = setup();
    const sh = put(s0, 0, T.body.id, 'shield');
    some(s0, 1, T.body.id, 'shield', 3);
    const s = endTurn(endTurn(cast(s0, T.meguru.id), 0), 1);
    expect(s.cards[sh].zone).toBe('hand');
  });
  it('シンパンマン：タップ中は他のジョーカーズがバトルで壊れない', () => {
    const s0 = setup();
    const sp = bf(s0, 0, T.shinpan.id);
    const j = bf(s0, 0, T.joker.id);
    s0.cards[sp].tapped = true;
    const f = bf(s0, 1, T.big.id);
    expect(fight(s0, j, f).cards[j].zone).toBe('battle');
  });
  it('リーリィ・ケジメノ：自分で強化', () => {
    const s0 = setup(20);
    const l = bf(s0, 0, T.lili.id);
    const s = cast(s0, T.sp8.id);
    expect(power(s, reg, l)).toBe(7000);
    expect(breakerCount(s, reg, l)).toBe(2);
    const t = setup();
    const k = bf(t, 0, T.keji.id);
    const u = cast(t, T.addS.id);
    expect(power(u, reg, k)).toBe(4000);
    expect(breakerCount(u, reg, k)).toBe(2);
  });
  it('バッドドッグ：相手2体をバトル', () => {
    const s0 = setup();
    const a = bf(s0, 1, T.big.id);
    const b = bf(s0, 1, T.body.id);
    expect(zone(cast(s0, T.bad.id), a, b)).toEqual(['battle', 'graveyard']);
  });
  it('ラークチ：そのターン最初の勝利で強化は1回だけ', () => {
    const s0 = setup();
    const k = bf(s0, 0, T.kara.id);
    const a = bf(s0, 0, T.big.id);
    const f = bf(s0, 1, T.weak.id);
    const g = bf(s0, 1, T.weak.id);
    const s = fight(fight(s0, a, f), k, g);
    expect(power(s, reg, k)).toBe(13000);
    expect(breakerCount(s, reg, k)).toBe(3);
  });
  it('不滅：破壊されてもとどまる', () => {
    const s0 = setup();
    const v = bf(s0, 0, T.body.id);
    const s = cast(s0, T.fumetsu.id, pickIf(v));
    expect(cast(s, T.kill.id, pickIf(v)).cards[v].zone).toBe('battle');
  });
  it('カグッツ：呪文を唱えたら攻撃もブロックもされない', () => {
    const s0 = setup();
    const k = bf(s0, 0, T.kagu.id);
    const s = cast(s0, T.sp.id);
    expect(keywords(s, reg, k).unblockable).toBe(true);
    expect(keywords(s, reg, k).cannotBeAttacked).toBe(true);
  });
  it('バトクロス：相手ターンに出たら終わりに山札の下へ', () => {
    const s0 = setup();
    const x = bf(s0, 0, T.batoku.id);
    expect(endTurn(s0, 0).cards[x].zone).toBe('battle');
    const t = setup();
    const sh = put(t, 0, T.batoku.id, 'shield');
    const a = bf(t, 1, T.body.id);
    foeTurn(t);
    const u = attack(t, a, undefined, undefined, 1);
    expect(u.cards[sh].zone).toBe('battle');
    expect(endTurn(u, 1).cards[sh].zone).toBe('deck');
  });
});
