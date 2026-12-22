import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { power } from '../engine/queries';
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
