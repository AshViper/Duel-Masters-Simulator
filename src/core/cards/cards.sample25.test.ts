import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { canPlay, def, effectiveCost, power } from '../engine/queries';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 例文25：相手のクリーチャーを、パワーの合計が3000以下になるように好きな数選び、破壊する（輪廻暴炎）・
// 輪廻∞「山札の上から1枚目」の表記・次の相手のターン中、相手のクリーチャーが攻撃する時、可能ならクリーチャーを攻撃する（天上天下輪廻独尊）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type O = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (name: string, abilities: string[], o: O = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '水', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities });
const mk = (id: string, name: string, abilities: string[], o: O = {}) => convertOfficialCard({ id, detailUrl: '', faces: [face(name, abilities, o)] } as never);
const twin = (id: string, name: string, abilities: string[], spell: string[], o: O = {}, so: O = {}) =>
  convertOfficialCard({ id, detailUrl: '', faces: [face(name, abilities, o), face(`${name}の呪文`, spell, { type: '呪文', power: '', race: '', ...so })] } as never);

const BARA = ['このクリーチャーが召喚によってバトルゾーンに出た時、自分のマナゾーンにあるカードをすべてアンタップする。'];
const RINNE = '輪廻∞：このカードの呪文側を、バトルゾーンに置いたまま唱えてもよい（コストは支払う）。そうした時、バトルゾーンにある自分の《天地命動 バラギアラ》１体につき、自分の山札の上から１枚目をマナゾーンに置く。';
const BO = { civ: '自然', race: 'マスター・ハザード/グランセクト', power: '17000', cost: '9' };
const C = {
  baragiara: twin('s25-1', '天地命動 バラギアラ', ['T・ブレイカー', ...BARA, RINNE], ['このターン、自分のクリーチャー１体に「スピードアタッカー」を与える。', '相手のクリーチャーを、パワーの合計が3000以下になるように好きな数選び、破壊する。'], BO, { civ: '火', cost: '3' }),
  baragiaraW: twin('s25-2', '天地命動 バラギアラ', [...BARA, RINNE.replace('１枚目', '１枚'), 'T・ブレイカー'], ['このターン、自分のクリーチャーすべてのパワーを+8000し、「ワールド・ブレイカー」を与える。', '次の相手のターン中、相手のクリーチャーが攻撃する時、可能ならクリーチャーを攻撃する。'], BO, { civ: '自然', cost: '8' }),
  p1: mk('s25-3', 'ぱわー1000', [], { power: '1000' }),
  p2: mk('s25-4', 'ぱわー2000', [], { power: '2000' }),
  p3: mk('s25-5', 'ぱわー3000', [], { power: '3000' }),
  plain: mk('s25-6', 'ふつう', []),
  rainbow: mk('s25-7', 'まな', [], { civ: '光/水/闇/火/自然' }),
  attacker: mk('s25-8', 'こうげき', [], { power: '5000', cost: '5' }),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(C)]);
const filler = Array.from({ length: 40 }, () => 'S01-043');
function put(s: GameState, player: PlayerId, cardId: string, zone: ZoneName): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  new Ctx(s, reg).moveCard(iid, zone);
  s.cards[iid].enteredTurn = 0;
  return iid;
}
function act(s: GameState, a: Action): GameState {
  const r = applyAction(s, a, reg);
  if (r.error) throw new Error(r.error);
  return r.state;
}
function settle(s: GameState, pick?: (c: string[]) => string[], accept = true, mode = 0): GameState {
  for (let i = 0; i < 40 && s.pending; i++) {
    const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number };
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: pick ? pick(p.candidates ?? []) : (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: [String(mode)] });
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
function castTwin(s: GameState, player: PlayerId, cardId: string, mana: number, pick?: (c: string[]) => string[], mode = 0): GameState {
  const iid = put(s, player, cardId, 'hand');
  for (let i = 0; i < mana; i++) s.cards[put(s, player, C.rainbow.id, 'mana')].tapped = false;
  return settle(act(s, { type: 'PLAY_CARD', player, iid, side: 'twin' }), pick, true, mode);
}

describe('例文25', () => {
  it('すべて全自動で読める（輪廻∞は一般の読み取りで AltPlay になる）', () => {
    for (const c of [C.baragiara, C.baragiaraW]) {
      expect(c.support, c.id).toBe('full');
      expect(c.altPlays?.[0]).toMatchObject({ name: '輪廻∞', from: 'battle', twin: true });
    }
    expect(C.baragiara.twin?.abilities?.[1]?.effects[0]).toMatchObject({ type: 'destroy', target: { owner: 'opponent', count: 99, upTo: true, maxTotalPower: 3000 } });
  });

  it('輪廻暴炎：パワーの合計が3000以下になるように選んだ相手のクリーチャーを破壊する（超える分は外す）', () => {
    let s = newGame();
    const a = put(s, 1, C.p1.id, 'battle');
    const b = put(s, 1, C.p2.id, 'battle');
    const c = put(s, 1, C.p3.id, 'battle');
    // 1000・2000・3000 の順に全部選んでも、合計が3000を超える 3000 は外れる
    s = castTwin(s, 0, C.baragiara.id, 3, (cand) => [a, b, c].filter((x) => cand.includes(x)));
    expect(s.cards[a].zone).toBe('graveyard');
    expect(s.cards[b].zone).toBe('graveyard');
    expect(s.cards[c].zone).toBe('battle');
  });

  it('輪廻暴炎：0体を選んでもよい', () => {
    let s = newGame();
    const a = put(s, 1, C.p1.id, 'battle');
    s = castTwin(s, 0, C.baragiara.id, 3, () => []);
    expect(s.cards[a].zone).toBe('battle');
  });

  it('輪廻∞（「山札の上から1枚目」の表記）：バトルゾーンのまま呪文側を唱え、バラギアラ1体につき1枚マナに置く', () => {
    let s = newGame();
    const b1 = put(s, 0, C.baragiara.id, 'battle');
    put(s, 0, C.baragiaraW.id, 'battle');
    for (let i = 0; i < 3; i++) s.cards[put(s, 0, C.rainbow.id, 'mana')].tapped = false;
    const target = put(s, 1, C.p3.id, 'battle');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: b1, alt: 0 } as Action));
    expect(s.cards[b1].zone).toBe('battle');
    expect(s.players[0].zones.mana.length).toBe(5);
    expect(s.cards[target].zone).toBe('graveyard');
  });

  it('天上天下輪廻独尊：次の相手のターン中、相手のクリーチャーは攻撃できるクリーチャーがいればプレイヤーを攻撃できない', () => {
    let s = newGame();
    const mine = put(s, 0, C.plain.id, 'battle');
    const atk = put(s, 1, C.attacker.id, 'battle');
    s = castTwin(s, 0, C.baragiaraW.id, 8);
    s = settle(act(s, { type: 'END_TURN', player: 0 }));
    expect(s.activePlayer).toBe(1);
    // タップしている自分のクリーチャーがいる：プレイヤーは攻撃できず、クリーチャーは攻撃できる
    s.cards[mine].tapped = true;
    expect(applyAction(s, { type: 'ATTACK', player: 1, attacker: atk, target: { kind: 'player' } }, reg).error).toBeTruthy();
    expect(applyAction(s, { type: 'ATTACK', player: 1, attacker: atk, target: { kind: 'creature', iid: mine } } as Action, reg).error).toBeFalsy();
    // 攻撃できるクリーチャーがいなければプレイヤーを攻撃できる
    s.cards[mine].tapped = false;
    expect(applyAction(s, { type: 'ATTACK', player: 1, attacker: atk, target: { kind: 'player' } }, reg).error).toBeFalsy();
    // 自分の次のターンには効果が終わっている
    s = settle(act(s, { type: 'END_TURN', player: 1 }));
    expect(s.turnStatics.some((t) => t.static.type === 'grantKeyword')).toBe(false);
  });
});

describe('シビルカウントの「以下の能力が与えられる」と、期限つきの全体パワー低下', () => {
  const grimoire = mk('s25-9', 'グリモワール', [
    'シビルカウント３（自分の闇のクリーチャーまたは闇のタマシードが合計３つ以上あれば、以下の能力が与えられる）',
    '相手のターンの終わりに、自分の墓地にあるアビス・クリーチャーを１体選んでもよい。そうしたら、そのターン中に相手がカードを２枚以上引いていれば、そのクリーチャーをコストを支払わずに召喚する。',
    'このクリーチャーが出た時、カードを２枚引き、その後、自分の手札を２枚捨てる。',
  ], { civ: '闇', power: '4000' });
  const abyss = mk('s25-10', 'アビス', [], { civ: '闇', race: 'アビス' });
  const clock = mk('s25-11', '終焉の秒針', ['相手のクリーチャーすべてを、次の自分のターンのはじめまで、パワーを-4000する。'], { type: '呪文', civ: '闇', power: '', race: '' });
  const big = mk('s25-12', 'おおきい', [], { power: '9000' });
  const r2 = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), grimoire, abyss, clock, big]);
  const go = (s: GameState, a: Action) => {
    const r = applyAction(s, a, r2);
    if (r.error) throw new Error(r.error);
    let n = r.state;
    for (let i = 0; i < 20 && n.pending; i++) {
      const p = n.pending as { kind: string; player: PlayerId; candidates?: string[] };
      const res = applyAction(n, p.kind === 'selectCards' ? { type: 'RESPOND', player: p.player, selected: (p.candidates ?? []).slice(0, 1) } : { type: 'RESPOND', player: p.player, accept: true }, r2);
      if (res.error) throw new Error(res.error);
      n = res.state;
    }
    return n;
  };
  const add = (s: GameState, player: PlayerId, cardId: string, zone: ZoneName) => {
    const iid = `u${s.nextIid++}`;
    s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
    s.players[player].zones.deck.unshift(iid);
    new Ctx(s, r2).moveCard(iid, zone);
    return iid;
  };

  it('どちらも全自動で読める', () => {
    expect(grimoire.support).toBe('full');
    expect(clock.support).toBe('full');
    // 条件がつくのは見出しの次の能力だけ
    expect(grimoire.abilities?.map((a) => !!a.condition)).toEqual([true, false]);
  });

  it.each([
    [2, 2, 'battle'],
    [2, 1, 'graveyard'],
    [1, 2, 'graveyard'],
  ])('他の闇%i体・相手が%i枚引いた：墓地のアビスは%s', (others, draws, zone) => {
    let s = newGame();
    add(s, 0, grimoire.id, 'battle');
    for (let i = 0; i < others; i++) add(s, 0, abyss.id, 'battle');
    const target = add(s, 0, abyss.id, 'graveyard');
    s = go(s, { type: 'END_TURN', player: 0 });
    s.players[1].drawnThisTurn = draws;
    s = go(s, { type: 'END_TURN', player: 1 });
    expect(s.cards[target].zone).toBe(zone);
  });

  it('終焉の秒針：今いる相手のクリーチャーだけが、次の自分のターンのはじめまで-4000', () => {
    let s = newGame();
    const small = add(s, 1, C.p3.id, 'battle');
    const large = add(s, 1, big.id, 'battle');
    const spell = add(s, 0, clock.id, 'hand');
    s.cards[add(s, 0, C.rainbow.id, 'mana')].tapped = false;
    s = go(s, { type: 'PLAY_CARD', player: 0, iid: spell });
    const pw = (iid: string) => power(s, r2, iid);
    expect(s.cards[small].zone).toBe('graveyard');
    expect(pw(large)).toBe(5000);
    const later = add(s, 1, big.id, 'battle');
    expect(pw(later)).toBe(9000);
    s = go(s, { type: 'END_TURN', player: 0 });
    expect(pw(large)).toBe(5000);
    s = go(s, { type: 'END_TURN', player: 1 });
    expect(pw(large)).toBe(9000);
  });
});

describe('アビス系の7文（コスト軽減・強制ブロック・マナから出す・捨てた呪文・墓地へ・かわりに・さらに）', () => {
  const k = {
    abyss: mk('a-1', 'アビス', [], { civ: '闇', race: 'アビス', cost: '3' }),
    other: mk('a-2', 'ちがう', [], { civ: '闇', cost: '3' }),
    scissors: mk('a-3', 'シザーズ', ['このターン、自分の墓地にあるアビスのコストを1少なくしてもよい。'], { type: '呪文', civ: '闇', power: '' }),
    mirror: mk('a-4', 'ミラー', ['相手のクリーチャーが攻撃する時、このクリーチャーを自分の墓地から出してもよい。そうしたら、このターン、その攻撃するクリーチャーを「スレイヤー」を得た自分のこのクリーチャーでブロックしなければならない。'], { civ: '闇', power: '1000' }),
    baruga: mk('a-5', 'バルガ', ['このクリーチャーが攻撃する時、自分のマナゾーンにあるカードの枚数よりコストが小さいクリーチャーを1体、自分のマナゾーンから出す。'], { power: '5000' }),
    violet: mk('a-6', 'バイオレット', ['このクリーチャーが出た時、相手の手札を1枚見ないで選び、捨てさせる。それが呪文なら、自分が墓地からコストを支払わずに唱えてもよい。']),
    drawSpell: mk('a-7', 'ドロー', ['カードを2枚引く。'], { type: '呪文', power: '' }),
    mimic: mk('a-8', 'ミミック', ['このクリーチャーが出た時、自分の山札の上から3枚を見る。その中から1枚を手札に加え、残りのカードを好きな順序で墓地に置く。']),
    clock: mk('a-9', 'ペンドラム', ['このクリーチャーが出た時、相手のクリーチャーを1体選ぶ。このターン、そのクリーチャーのパワーを-3000する。自分の墓地にアビスが4枚以上あれば、かわりに-6000する。']),
    parasol: mk('a-10', 'パラソル', ['相手のコスト4以下のエレメントを1つ破壊する。自分の墓地にアビスが5枚以上あれば、さらに相手のコスト2以下のエレメントを1つ破壊する。'], { type: '呪文', power: '' }),
    big: mk('a-11', 'おおきい', [], { power: '9000', cost: '4' }),
  };
  const r3 = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(k)]);
  const add = (s: GameState, player: PlayerId, cardId: string, zone: ZoneName) => {
    const iid = `v${s.nextIid++}`;
    s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
    s.players[player].zones.deck.unshift(iid);
    new Ctx(s, r3).moveCard(iid, zone);
    s.cards[iid].enteredTurn = 0;
    return iid;
  };
  const go = (s: GameState, a: Action) => {
    let r = applyAction(s, a, r3);
    for (let i = 0; i < 30 && !r.error && r.state.pending; i++) {
      const p = r.state.pending as { kind: string; player: PlayerId; candidates?: string[]; max?: number };
      r = applyAction(r.state, p.kind === 'selectCards' ? { type: 'RESPOND', player: p.player, selected: (p.candidates ?? []).slice(0, p.max ?? 1) } : { type: 'RESPOND', player: p.player, accept: true }, r3);
    }
    if (r.error) throw new Error(r.error);
    return r.state;
  };
  /** 文明のそろったマナを n 枚置いて、手札から使う */
  const play = (s: GameState, cardId: string, mana = 1) => {
    const iid = add(s, 0, cardId, 'hand');
    for (let i = 0; i < mana; i++) s.cards[add(s, 0, C.rainbow.id, 'mana')].tapped = false;
    return go(s, { type: 'PLAY_CARD', player: 0, iid });
  };

  it('すべて全自動で読める', () => {
    for (const c of Object.values(k)) expect(c.support, c.id).not.toBe('manual');
    for (const c of Object.values(k)) expect(JSON.stringify(c), c.id).not.toContain('"type":"manual"');
  });

  it('墓地のアビスだけコストが1少ない', () => {
    let s = newGame();
    const inGrave = add(s, 0, k.abyss.id, 'graveyard');
    const inHand = add(s, 0, k.abyss.id, 'hand');
    const notAbyss = add(s, 0, k.other.id, 'graveyard');
    s = play(s, k.scissors.id);
    expect([inGrave, inHand, notAbyss].map((x) => effectiveCost(s, r3, 0, x))).toEqual([2, 3, 3]);
  });

  it('墓地から出て、攻撃したクリーチャーをスレイヤーで必ずブロックする', () => {
    let s = newGame();
    const mirror = add(s, 0, k.mirror.id, 'graveyard');
    const atk = add(s, 1, k.big.id, 'battle');
    add(s, 0, C.plain.id, 'shield');
    s = go(s, { type: 'END_TURN', player: 0 });
    s = go(s, { type: 'ATTACK', player: 1, attacker: atk, target: { kind: 'player' } });
    // 両方とも破壊される（ブロックした側はパワー負け、攻撃した側はスレイヤー）
    expect(s.cards[atk].zone).toBe('graveyard');
    expect(s.cards[mirror].zone).toBe('graveyard');
    expect(s.players[0].zones.shield.length).toBe(1);
  });

  it('マナの枚数よりコストが小さいクリーチャーだけをマナから出す', () => {
    let s = newGame();
    const atk = add(s, 0, k.baruga.id, 'battle');
    const small = add(s, 0, k.other.id, 'mana'); // コスト3
    const large = add(s, 0, k.big.id, 'mana'); // コスト4
    add(s, 0, C.rainbow.id, 'mana');
    add(s, 0, C.rainbow.id, 'mana'); // マナ4枚
    s = go(s, { type: 'ATTACK', player: 0, attacker: atk, target: { kind: 'player' } });
    expect(s.cards[large].zone).toBe('mana');
    expect(s.cards[small].zone).toBe('battle');
  });

  it('捨てさせた呪文を自分が唱える', () => {
    let s = newGame();
    const spell = add(s, 1, k.drawSpell.id, 'hand');
    s = play(s, k.violet.id);
    expect(s.players[0].zones.hand.length).toBe(2);
    expect(s.cards[spell].zone).toBe('graveyard');
  });

  it('見た残りは墓地に置く', () => {
    let s = newGame();
    s = play(s, k.mimic.id);
    expect(s.players[0].zones.hand.length).toBe(1);
    expect(s.players[0].zones.graveyard.length).toBe(2);
  });

  it.each([
    [3, 6000],
    [4, 3000],
  ])('墓地のアビスが%i枚：9000のパワーは%iになる', (n, expected) => {
    let s = newGame();
    for (let i = 0; i < n; i++) add(s, 0, k.abyss.id, 'graveyard');
    const t = add(s, 1, k.big.id, 'battle');
    s = play(s, k.clock.id);
    expect(power(s, r3, t)).toBe(expected);
  });

  it.each([
    [4, 'battle'],
    [5, 'graveyard'],
  ])('墓地のアビスが%i枚：2体目の破壊先は%s', (n, zone) => {
    let s = newGame();
    for (let i = 0; i < n; i++) add(s, 0, k.abyss.id, 'graveyard');
    const a = add(s, 1, C.plain.id, 'battle');
    const b = add(s, 1, C.plain.id, 'battle');
    s = play(s, k.parasol.id);
    expect([s.cards[a].zone, s.cards[b].zone].sort()).toEqual(['graveyard', zone].sort());
  });
});

describe('深淵送り・ナイトラッシュ・ステイ・バースト などの12文', () => {
  const k = {
    jashin: mk('j-1', 'ジャシン', ['ナイトラッシュ [dd04]', 'このクリーチャーが出た時、相手のクリーチャーを１体選び、深淵送りにする。', 'このクリーチャーが相手のクリーチャーとバトルする時、かわりにそれを深淵送りにする。', '自分のアビスが離れる時、かわりに自分の手札を２枚捨ててもよい。', 'このクリーチャーがシールドをブレイクした時、コスト5以下のアビスを1つ、自分の墓地から出してもよい。このターン、それは相手プレイヤーを攻撃でき、このターンの終わりに山札の下に置かれる。'], { civ: '闇', race: 'アビスロイヤル/アビス', cost: '7', power: '7000' }),
    sube: mk('j-2', 'スベルニル', ['このクリーチャーが出た時、このクリーチャーから進化できるコスト５以下の、NEOクリーチャーまたは進化クリーチャーを１体、自分の墓地からこのクリーチャーの上に置いてもよい。'], { civ: '闇' }),
    neo: mk('j-3', 'ネオ', ['NEO進化：自分の闇のクリーチャー1体の上に置く。'], { civ: '闇', type: 'NEOクリーチャー', cost: '3' }),
    pierre: mk('j-4', 'ピエール', ['このクリーチャーが出た時、相手は自身の山札の上から１枚目を墓地に置く。そのカード以下のコストを持つ相手のエレメントを１つ選び、持ち主の手札に戻す。']),
    invade: mk('j-5', '邪侵入', ['シビルカウント２：この呪文が自分のシールドゾーンにあり、自分の闇のクリーチャーまたは闇のタマシードが合計２つ以上あれば、この呪文に「S・トリガー」を与える。'], { type: '呪文', civ: '闇', power: '' }),
    suzuri: twin('j-6', 'スズリ', ['ステイ・バースト（自分のメインステップ中、このクリーチャーをタップし、自分の手札を１枚捨てることで、このカードの呪文側をバトルゾーンに置いたままコストを支払わずに唱えてもよい）'], ['カードを1枚引く。']),
    magnum: mk('j-7', 'マグナム', ['マナゾーンのカードをタップせずに、誰かがクリーチャーまたはクロスギアをバトルゾーンに出した時または呪文を唱えた時、そのプレイヤーは自分自身のクリーチャーを１体選んで破壊する。']),
    kotodama: mk('j-8', 'コトダマ', ['自分の墓地にカードが10枚以上なければ、バトルゾーンにあるこのタマシードはクリーチャーとして扱わない。'], { type: 'タマシード/クリーチャー' }),
    kawazu: mk('j-9', 'カワズ', ['相手のクリーチャーがコストを支払わずに出た時、それを持ち主の手札に戻す。']),
    plain: mk('j-10', 'ふつう', [], { cost: '2' }),
    kill: mk('j-11', 'はかい', ['相手のクリーチャーを1体破壊する。'], { type: '呪文', power: '' }),
  };
  const r4 = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(k)]);
  const add = (s: GameState, player: PlayerId, cardId: string, zone: ZoneName) => {
    const iid = `j${s.nextIid++}`;
    s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
    s.players[player].zones.deck.unshift(iid);
    new Ctx(s, r4).moveCard(iid, zone);
    s.cards[iid].enteredTurn = 0;
    return iid;
  };
  const go = (s: GameState, a: Action) => {
    let r = applyAction(s, a, r4);
    for (let i = 0; i < 30 && !r.error && r.state.pending; i++) {
      const p = r.state.pending as { kind: string; player: PlayerId; candidates?: string[]; max?: number };
      r = applyAction(r.state, p.kind === 'selectCards' ? { type: 'RESPOND', player: p.player, selected: (p.candidates ?? []).slice(0, p.max ?? 1) } : p.kind === 'chooseMode' ? { type: 'RESPOND', player: p.player, selected: ['0'] } : { type: 'RESPOND', player: p.player, accept: true }, r4);
    }
    if (r.error) throw new Error(r.error);
    return r.state;
  };
  const play = (s: GameState, player: PlayerId, cardId: string, mana: number, alt?: number) => {
    const iid = add(s, player, cardId, alt === undefined ? 'hand' : 'graveyard');
    for (let i = 0; i < mana; i++) s.cards[add(s, player, C.rainbow.id, 'mana')].tapped = false;
    return { iid, s: go(s, { type: 'PLAY_CARD', player, iid, ...(alt === undefined ? {} : { alt }) } as Action) };
  };

  it('すべて全自動で読める', () => {
    for (const c of Object.values(k)) expect(c.support, c.id).toBe('full');
  });

  it('深淵送り（出た時）と、ナイトラッシュで墓地から召喚してプレイヤーを攻撃できる', () => {
    const s = newGame();
    const foe = add(s, 1, k.plain.id, 'battle');
    const r = play(s, 0, k.jashin.id, 4, 0);
    expect(r.s.cards[r.iid].zone).toBe('battle');
    expect(r.s.cards[foe].zone).toBe('abyss');
    expect(applyAction(r.s, { type: 'ATTACK', player: 0, attacker: r.iid, target: { kind: 'player' } }, r4).error).toBeFalsy();
  });

  it('バトルする相手を深淵送りにし、アビスは手札2枚で離れない', () => {
    let s = newGame();
    const me = add(s, 0, k.jashin.id, 'battle');
    const foe = add(s, 1, k.plain.id, 'battle');
    s.cards[foe].tapped = true;
    s = go(s, { type: 'ATTACK', player: 0, attacker: me, target: { kind: 'creature', iid: foe } } as Action);
    expect(s.cards[foe].zone).toBe('abyss');
    const h1 = add(s, 0, k.plain.id, 'hand');
    const h2 = add(s, 0, k.plain.id, 'hand');
    const killer = add(s, 1, k.jashin.id, 'graveyard');
    for (let i = 0; i < 4; i++) s.cards[add(s, 1, C.rainbow.id, 'mana')].tapped = false;
    s = go(s, { type: 'END_TURN', player: 0 });
    // 相手が出した時の深淵送りは置換できない
    s = go(s, { type: 'PLAY_CARD', player: 1, iid: killer, alt: 0 } as Action);
    expect(s.cards[me].zone).toBe('abyss');
    expect([s.cards[h1].zone, s.cards[h2].zone]).toEqual(['hand', 'hand']);
  });

  it('スベルニル：墓地のNEOクリーチャーを自分の上に重ねる', () => {
    const s = newGame();
    const neo = add(s, 0, k.neo.id, 'graveyard');
    const r = play(s, 0, k.sube.id, 1);
    expect(r.s.cards[neo].zone).toBe('battle');
    expect(r.s.cards[neo].under).toContain(r.iid);
  });

  it('ピエール：墓地に置いた1枚のコスト以下の相手を手札に戻す', () => {
    const s = newGame();
    const foe = add(s, 1, k.plain.id, 'battle');
    add(s, 1, k.jashin.id, 'deck');
    s.players[1].zones.deck.push(s.players[1].zones.deck.shift()!);
    const r = play(s, 0, k.pierre.id, 1);
    expect(r.s.players[1].zones.graveyard.length).toBe(1);
    expect(r.s.cards[foe].zone).toBe('hand');
  });

  it('ステイ・バースト：タップして手札を捨て、呪文側を唱える', () => {
    const s = newGame();
    const me = add(s, 0, k.suzuri.id, 'battle');
    const card = add(s, 0, k.plain.id, 'hand');
    const next = go(s, { type: 'PLAY_CARD', player: 0, iid: me, alt: 0 } as Action);
    expect(next.cards[me]).toMatchObject({ zone: 'battle', tapped: true });
    expect(next.cards[card].zone).toBe('graveyard');
    expect(next.players[0].zones.hand.length).toBe(1);
  });

  it('アビスが離れる時、手札を2枚捨てて残れる', () => {
    let s = newGame();
    const me = add(s, 0, k.jashin.id, 'battle');
    const h1 = add(s, 0, k.plain.id, 'hand');
    const h2 = add(s, 0, k.plain.id, 'hand');
    s = go(s, { type: 'END_TURN', player: 0 });
    for (let i = 0; i < 2; i++) s.cards[add(s, 1, C.rainbow.id, 'mana')].tapped = false;
    s = go(s, { type: 'PLAY_CARD', player: 1, iid: add(s, 1, k.kill.id, 'hand') } as Action);
    expect(s.cards[me].zone).toBe('battle');
    expect([s.cards[h1].zone, s.cards[h2].zone]).toEqual(['graveyard', 'graveyard']);
  });

  it('マグナム：コストを支払って出しても破壊しない', () => {
    const s = newGame();
    add(s, 0, k.magnum.id, 'battle');
    const r = play(s, 0, k.plain.id, 2);
    expect(r.s.cards[r.iid].zone).toBe('battle');
  });

  it('コトダマ：墓地が10枚になるまでクリーチャーではない', () => {
    const s = newGame();
    const me = add(s, 0, k.kotodama.id, 'battle');
    expect(def(s, r4, me).type).toBe('tamaseed');
    for (let i = 0; i < 10; i++) add(s, 0, k.plain.id, 'graveyard');
    expect(def(s, r4, me).type).toBe('creature');
  });
});

describe('炎氷渦と鎮魂禍の決断（墓地から出して、スピードアタッカーを与え、ターンの終わりに破壊する）', () => {
  const k = {
    ketsudan: mk('e-1', '決断', ['自分の墓地にカードが６枚以上あれば、この呪文を[wdf04]支払って唱えてもよい。', '次の中から２回選ぶ。（同じものを選んでもよい）', '▶自分の手札をすべて捨て、その枚数より１枚多くカードを引く。', '▶相手のエレメントを１つ選び、持ち主の手札に戻す。その後、相手の手札を見ないで１枚選び、捨てさせる。', '▶コスト５以下のクリーチャーを１体、自分の墓地から出す。そのクリーチャーに「スピードアタッカー」を与え、このターンの終わりに破壊する。'], { type: '呪文', civ: '水/闇/火', cost: '6', power: '' }),
    small: mk('e-2', 'こもの', [], { cost: '2' }),
  };
  const r5 = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(k)]);
  const add = (s: GameState, player: PlayerId, cardId: string, zone: ZoneName) => {
    const iid = `e${s.nextIid++}`;
    s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
    s.players[player].zones.deck.unshift(iid);
    new Ctx(s, r5).moveCard(iid, zone);
    s.cards[iid].enteredTurn = 0;
    return iid;
  };
  /** 決断を唱えて、2回とも mode を選ぶ */
  const cast = (s: GameState, mode: number) => {
    const iid = add(s, 0, k.ketsudan.id, 'hand');
    for (let i = 0; i < 6; i++) s.cards[add(s, 0, C.rainbow.id, 'mana')].tapped = false;
    let r = applyAction(s, { type: 'PLAY_CARD', player: 0, iid }, r5);
    for (let i = 0; i < 30 && !r.error && r.state.pending; i++) {
      const p = r.state.pending as { kind: string; player: PlayerId; candidates?: string[]; max?: number };
      r = applyAction(r.state, p.kind === 'selectCards' ? { type: 'RESPOND', player: p.player, selected: (p.candidates ?? []).slice(0, p.max ?? 1) } : p.kind === 'chooseMode' ? { type: 'RESPOND', player: p.player, selected: [String(mode)] } : { type: 'RESPOND', player: p.player, accept: true }, r5);
    }
    if (r.error) throw new Error(r.error);
    return r.state;
  };

  it('全自動で読める', () => {
    expect(k.ketsudan.support).toBe('full');
  });

  it('手札をすべて捨て、1枚多く引く（2回で+2枚）', () => {
    const s = newGame();
    add(s, 0, k.small.id, 'hand');
    add(s, 0, k.small.id, 'hand');
    expect(cast(s, 0).players[0].zones.hand.length).toBe(4);
  });

  it('墓地から出したクリーチャーはすぐ攻撃でき、ターンの終わりに破壊される', () => {
    const s = newGame();
    const a = add(s, 0, k.small.id, 'graveyard');
    const b = add(s, 0, k.small.id, 'graveyard');
    const next = cast(s, 2);
    for (const x of [a, b]) expect(next.cards[x].zone).toBe('battle');
    expect(applyAction(next, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'player' } }, r5).error).toBeFalsy();
    const end = settle(applyAction(next, { type: 'END_TURN', player: 0 }, r5).state);
    for (const x of [a, b]) expect(end.cards[x].zone).toBe('graveyard');
  });
});

describe('進化して出た時・進化元になる時と、多色カードのコスト軽減の下限', () => {
  const TEXT = 'このクリーチャーが、進化して出た時、または進化元になる時、自分の山札の上から４枚を見る。その中からクリーチャーを１体表向きにし、手札に加えてもよい。その後、残りを好きな順序で山札の下に置く。';
  const k = {
    takasugi: mk('t-1', 'タカスギ', ['NEO進化：光、火、または自然のクリーチャー１体の上に置いてもよい。', TEXT], { type: 'NEOクリーチャー', civ: '自然', cost: '3' }),
    three: mk('t-2', 'さんしょく', ['このクリーチャーの召喚コストを、自分のクリーチャー１体につき２少なくする。'], { civ: '水/闇/火', cost: '6' }),
    plain: mk('t-3', 'ふつう', [], { civ: '自然' }),
  };
  const r6 = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(k)]);
  const add = (s: GameState, player: PlayerId, cardId: string, zone: ZoneName) => {
    const iid = `k${s.nextIid++}`;
    s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
    s.players[player].zones.deck.unshift(iid);
    new Ctx(s, r6).moveCard(iid, zone);
    s.cards[iid].enteredTurn = 0;
    return iid;
  };

  it('全自動で読める（進化して出た時と進化元になる時の2つの能力）', () => {
    expect(k.takasugi.support).toBe('full');
    expect(k.takasugi.abilities?.map((a) => a.when)).toEqual(['onSummon', 'onEvolved']);
    expect(k.three.support).toBe('full');
  });

  it('進化して出た時と、進化元になる時に、山札の上からクリーチャーを手札に加える', () => {
    const summon = (s: GameState) => {
      const iid = add(s, 0, k.takasugi.id, 'hand');
      for (let i = 0; i < 3; i++) s.cards[add(s, 0, C.rainbow.id, 'mana')].tapped = false;
      // 山札の上（配列の末尾）にクリーチャーを置く
      for (let i = 0; i < 2; i++) {
        const top = add(s, 0, k.plain.id, 'deck');
        const deck = s.players[0].zones.deck;
        deck.splice(deck.indexOf(top), 1);
        deck.push(top);
      }
      const base = s.players[0].zones.battle.at(-1)!;
      let r = applyAction(s, { type: 'PLAY_CARD', player: 0, iid, evolveOn: base } as Action, r6);
      for (let i = 0; i < 30 && !r.error && r.state.pending; i++) {
        const p = r.state.pending as { kind: string; player: PlayerId; candidates?: string[]; max?: number };
        r = applyAction(r.state, p.kind === 'selectCards' ? { type: 'RESPOND', player: p.player, selected: (p.candidates ?? []).slice(0, p.max ?? 1) } : p.kind === 'chooseMode' ? { type: 'RESPOND', player: p.player, selected: ['0'] } : { type: 'RESPOND', player: p.player, accept: true }, r6);
      }
      if (r.error) throw new Error(r.error);
      return r.state;
    };
    const s = newGame();
    add(s, 0, k.plain.id, 'battle');
    const first = summon(s);
    expect(first.players[0].zones.hand.length).toBe(1);
    // 2体目を1体目の上に重ねる：進化して出た時と、進化元になる時の両方
    expect(summon(first).players[0].zones.hand.length).toBe(3);
  });

  it('多色は、コストを文明の数より少なくできない', () => {
    const s = newGame();
    const card = add(s, 0, k.three.id, 'hand');
    expect(effectiveCost(s, r6, 0, card)).toBe(6);
    for (let i = 0; i < 3; i++) add(s, 0, k.plain.id, 'battle');
    expect(effectiveCost(structuredClone(s), r6, 0, card)).toBe(3);
  });
});

describe('召喚コストを、進化元に含まれるカード1枚につき少なくする', () => {
  const k = {
    evo: mk('c-1', 'しんか', ['このクリーチャーの召喚コストを、進化元に含まれるカード１枚につき２少なくする。ただしコストは２以下にはならない。'], { type: '進化クリーチャー', civ: '自然', cost: '9' }),
    plain: mk('c-2', 'ふつう', [], { civ: '自然' }),
  };
  const r7 = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(k)]);
  const add = (s: GameState, player: PlayerId, cardId: string, zone: ZoneName) => {
    const iid = `c${s.nextIid++}`;
    s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
    s.players[player].zones.deck.unshift(iid);
    new Ctx(s, r7).moveCard(iid, zone);
    s.cards[iid].enteredTurn = 0;
    return iid;
  };

  it('下にあるカードも数えて支払える（3枚で9→3）。下のない進化元を選ぶと7', () => {
    const s = newGame();
    const thick = add(s, 0, k.plain.id, 'battle');
    for (let i = 0; i < 2; i++) {
      const u = add(s, 0, k.plain.id, 'deck');
      s.players[0].zones.deck.splice(s.players[0].zones.deck.indexOf(u), 1);
      s.cards[u].zone = 'battle';
      s.cards[thick].under.push(u);
    }
    const thin = add(s, 0, k.plain.id, 'battle');
    const card = add(s, 0, k.evo.id, 'hand');
    for (let i = 0; i < 3; i++) s.cards[add(s, 0, C.rainbow.id, 'mana')].tapped = false;
    expect(k.evo.support).toBe('full');
    expect(effectiveCost(s, r7, 0, card)).toBe(3);
    expect(canPlay(s, r7, 0, card)).toBe(true);
    expect(applyAction(s, { type: 'PLAY_CARD', player: 0, iid: card, evolveOn: thin } as Action, r7).error).toContain('コスト7');
    const done = applyAction(s, { type: 'PLAY_CARD', player: 0, iid: card, evolveOn: thick } as Action, r7);
    expect(done.error).toBeFalsy();
    expect(done.state.cards[card].zone).toBe('battle');
  });
});
