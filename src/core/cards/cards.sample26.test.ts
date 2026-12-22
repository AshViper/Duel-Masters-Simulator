import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 例文26：能力語の行と本文を組で読む形（labelFrames.ts）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type O = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (name: string, abilities: string[], o: O = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '水', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities });
const mk = (id: string, name: string, abilities: string[], o: O = {}) => convertOfficialCard({ id, detailUrl: '', faces: [face(name, abilities, o)] } as never);
const C = {
  kizuna: mk('s26-1', 'きずな', ['キズナプラス（このクリーチャーが攻撃する時、その下にあるカードを１枚、自分の墓地に置いてもよい。そうしたら、このクリーチャーと自分の他のクリーチャー１体のP  能力を使う）Pこのターン、自分のクリーチャー１体はシールドをさらに１つブレイクする。'], { civ: '火' }),
  bonus: mk('s26-2', 'ぼーなす', ['ブレイク・ボーナス（このクリーチャーの攻撃が終わった時、その攻撃中にブレイクしたシールド１枚につき、次のb能力を１回使ってもよい）', 'b相手の手札を１枚見ないで選び、捨てさせる。'], { power: '5000' }),
  gate: mk('s26-3', 'げーと', ['L・ゲート：グレートメカオー(このクリーチャーが破壊される時、墓地に置くかわりに、グレートメカオーを１体、自分の墓地から手札に戻してもよい。そうした場合、このクリーチャーを山札の一番下に置く)']),
  mech: mk('s26-4', 'めかおー', [], { race: 'グレートメカオー' }),
  kappa: mk('s26-5', 'かっぱ', ['エターナル・Κ（このクリーチャーが離れる時、かわりに自分のマナゾーンにある裏向きのカードを３枚、表向きにしてもよい）']),
  joker: mk('s26-6', 'じぇい', ['Jチェンジ８（このクリーチャーが攻撃する時、これと自分のマナゾーンにあるコスト８以下のジョーカーズ・クリーチャー１体を入れ替えてもよい）'], { race: 'ジョーカーズ' }),
  joker2: mk('s26-7', 'じょー', [], { race: 'ジョーカーズ', cost: '7' }),
  symp: mk('s26-8', 'しんぱしー', ['W・シンパシー：自分のシールドゾーンにある表向きのカード（このカードの実行コストを、自分のシールドゾーンにある表向きのカード１枚につき２少なくする。ただしコストは１以下にならない）'], { cost: '9' }),
  gslayer: mk('s26-9', 'すれいやー', ['ゴッドスレイヤー(このクリーチャーがゴッドとバトルする時、バトルの後、そのゴッドを破壊する)'], { power: '1000' }),
  god: mk('s26-10', 'ごっど', [], { race: 'ゴッド', power: '9000' }),
  plain: mk('s26-11', 'ふつう', []),
  abyss: mk('s26-14', 'しんえん', ['このクリーチャーが攻撃する時、相手のクリーチャーを１体まで選び、深淵送りにする。（それを持ち主の深淵ゾーンに置く。この移動は妨げられない）'], { power: '5000' }),
  crystal: mk('s26-15', 'すいしょう', ['水晶ソウル３（このクリーチャーを召喚する時、自分のマナゾーンにある裏向きのカードのマナの数字は３になる）'], { cost: '6' }),
  next: mk('s26-16', 'ねくすと', ['ネクスト・ブレイカー（このクリーチャーが、表向きのカードを含まないシールドをブレイクする時、かわりに相手はそのシールドのカードをすべて表向きにする）'], { power: '5000' }),
  counter: mk('s26-17', 'うちけし', ['相手が呪文を唱えた時、その呪文とコストが同じジョーカーズ・カードを１枚、自分の手札から捨ててもよい。そうしたら、その呪文は効果を失う。']),
  spell: mk('s26-18', 'じゅもん', ['カードを１枚引く。'], { type: '呪文', power: '', cost: '7' }),
  lock: mk('s26-19', 'ろっく', ['バトルゾーンにある自分のクリーチャーを１体選ぶ。その後、相手プレイヤーはバトルゾーンにある自身のクリーチャーを１体選ぶ。選ばれたクリーチャー以外のクリーチャーはこのターンと次のターン、攻撃できない。'], { type: '呪文', power: '' }),
  q9: mk('s26-20', 'きゅう', ['このクリーチャーが離れた時、その下にコスト９のクリーチャーがあれば、自分の山札の上から９枚を見る。その中から光のコスト９のクリーチャーを１体出してもよい。残りをシャッフルして山札の下に置く。']),
  nine: mk('s26-21', 'ないん', [], { cost: '9', civ: '光' }),
  launcher: mk('s26-22', 'らんちゃー', ['ランチャーE：ドラゴン(この呪文を唱える時、バトルゾーンにある自分の、タップされていない、種族にドラゴンとある進化ではないクリーチャーを好きな数タップする)', '自分の山札を見る。その中から、この呪文を唱えた時にタップした種族にドラゴンとあるクリーチャー１体につき、同じカード名のクリーチャーを１体選び、バトルゾーンに出す。その後、山札をシャッフルする。'], { type: '呪文', power: '', cost: '1' }),
  dragon: mk('s26-23', 'どら', [], { race: 'アーマード・ドラゴン' }),
  magi: mk('s26-12', 'まじ', ['W・マジボンバー ６（このクリーチャーが攻撃する時、自分の山札の上から２枚を見る。コスト６以下のクリーチャーを２体まで、その山札の２枚または自分の手札から選び、バトルゾーンに出す。見た山札の残りを好きな順序で山札の一番上に戻す）'], { power: '5000' }),
  gear: mk('s26-13', 'ぎあ', ['これをクロスしたクリーチャーのパワーは+6000され、シールドをさらに１枚ブレイクする。', 'これをクロスしたクリーチャーが離れる時、かわりにこのクロスギアを外してもよい。'], { type: 'クロスギア', power: '' }),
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
const attack = (s: GameState, attacker: string, target: { kind: 'player' } | { kind: 'creature'; iid: string } = { kind: 'player' }) => settle(act(s, { type: 'ATTACK', player: 0, attacker, target } as Action));
/** 大きいクリーチャーを攻撃して破壊される */
const destroyByBattle = (s: GameState, iid: string) => {
  const big = put(s, 1, C.god.id, 'battle');
  s.cards[big].tapped = true;
  return attack(s, iid, { kind: 'creature', iid: big });
};

describe('例文26', () => {
  it('すべて全自動で読める', () => {
    for (const c of Object.values(C)) expect(c.support, c.id).toBe('full');
  });

  it('ブレイク・ボーナス：攻撃の後、ブレイクした数だけ相手の手札を捨てさせる', () => {
    let s = newGame();
    const a = put(s, 0, C.bonus.id, 'battle');
    put(s, 1, C.plain.id, 'shield');
    put(s, 1, C.plain.id, 'hand');
    put(s, 1, C.plain.id, 'hand');
    s = attack(s, a);
    expect(s.players[1].zones.graveyard.length).toBe(1);
  });

  it('Jチェンジ：攻撃する時にマナゾーンのジョーカーズと入れ替える', () => {
    let s = newGame();
    const a = put(s, 0, C.joker.id, 'battle');
    const b = put(s, 0, C.joker2.id, 'mana');
    put(s, 1, C.plain.id, 'shield');
    s = attack(s, a);
    expect(s.cards[a].zone).toBe('mana');
    expect(s.cards[b].zone).toBe('battle');
  });

  it('ゴッドスレイヤー：バトルに負けても相手のゴッドを破壊する', () => {
    let s = newGame();
    const a = put(s, 0, C.gslayer.id, 'battle');
    const g = put(s, 1, C.god.id, 'battle');
    s.cards[g].tapped = true;
    s = attack(s, a, { kind: 'creature', iid: g });
    expect(s.cards[g].zone).toBe('graveyard');
    expect(s.cards[a].zone).toBe('graveyard');
  });

  it('W・シンパシー：表向きのシールド1枚につきコストが2少なくなる', () => {
    let s = newGame();
    s.cards[put(s, 0, C.plain.id, 'shield')].faceUp = true;
    const c = put(s, 0, C.symp.id, 'hand');
    for (let i = 0; i < 7; i++) s.cards[put(s, 0, C.plain.id, 'mana')].tapped = false;
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: c }));
    expect(s.cards[c].zone).toBe('battle');
  });

  it('L・ゲート：かわりにメカオーを墓地から戻し、自身は山札の下へ', () => {
    const s = newGame();
    const a = put(s, 0, C.gate.id, 'battle');
    const m = put(s, 0, C.mech.id, 'graveyard');
    const next = destroyByBattle(s, a);
    expect(next.cards[m].zone).toBe('hand');
    expect(next.cards[a].zone).toBe('deck');
  });

  it('エターナル・Κ：裏向きのマナ3枚を表向きにしてとどまる', () => {
    const s = newGame();
    const a = put(s, 0, C.kappa.id, 'battle');
    const mana = [0, 1, 2].map(() => put(s, 0, C.plain.id, 'mana'));
    for (const m of mana) s.cards[m].faceUp = false;
    const next = destroyByBattle(s, a);
    expect(next.cards[a].zone).toBe('battle');
    expect(mana.every((m) => next.cards[m].faceUp)).toBe(true);
  });

  it('W・マジボンバー：山札の上と手札から2体まで出せる', () => {
    let s = newGame();
    const a = put(s, 0, C.magi.id, 'battle');
    const h = put(s, 0, C.plain.id, 'hand');
    put(s, 1, C.plain.id, 'shield');
    const top = s.players[0].zones.deck.at(-1)!;
    s.cards[top].cardId = C.plain.id;
    s = settle(act(s, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'player' } }), (c) => (c.includes(h) ? [h, top] : c.slice(0, 1)));
    expect(s.cards[h].zone).toBe('battle');
    expect(s.cards[top].zone).toBe('battle');
  });

  it('クロスギア：離れる時、かわりに外してとどまる', () => {
    const s = newGame();
    const a = put(s, 0, C.plain.id, 'battle');
    const g = put(s, 0, C.gear.id, 'battle');
    s.cards[g].equippedTo = a;
    // パワー+6000 で 7000。9000 のゴッドに負けて破壊される
    const next = destroyByBattle(s, a);
    expect(next.cards[a].zone).toBe('battle');
    expect(next.cards[g].equippedTo).toBeUndefined();
  });

  const cast = (s: GameState, cardId: string, mana: number, pick?: (c: string[]) => string[]) => {
    const iid = put(s, 0, cardId, 'hand');
    for (let i = 0; i < mana; i++) s.cards[put(s, 0, C.plain.id, 'mana')].tapped = false;
    return { iid, s: settle(act(s, { type: 'PLAY_CARD', player: 0, iid }), pick) };
  };

  it('深淵送り：相手のクリーチャーを深淵ゾーンに置く', () => {
    let s = newGame();
    const a = put(s, 0, C.abyss.id, 'battle');
    const b = put(s, 1, C.plain.id, 'battle');
    put(s, 1, C.plain.id, 'shield');
    s = attack(s, a);
    expect(s.cards[b].zone).toBe('abyss');
  });

  it('水晶ソウル：裏向きのマナは3として支払える', () => {
    const s = newGame();
    const c = put(s, 0, C.crystal.id, 'hand');
    s.cards[put(s, 0, C.plain.id, 'mana')].tapped = false;
    for (let i = 0; i < 2; i++) {
      const m = put(s, 0, C.plain.id, 'mana');
      s.cards[m].tapped = false;
      s.cards[m].faceUp = false;
    }
    const next = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: c }));
    expect(next.cards[c].zone).toBe('battle');
  });

  it('ネクスト・ブレイカー：裏向きのシールドは表向きになって残る', () => {
    let s = newGame();
    const a = put(s, 0, C.next.id, 'battle');
    const sh = put(s, 1, C.plain.id, 'shield');
    s = attack(s, a);
    expect(s.cards[sh].zone).toBe('shield');
    expect(s.cards[sh].faceUp).toBe(true);
  });

  it('呪文の打ち消し：同じコストのジョーカーズを捨てると効果を失う', () => {
    const s = newGame();
    put(s, 1, C.counter.id, 'battle');
    const j = put(s, 1, C.joker2.id, 'hand');
    const before = s.players[0].zones.deck.length;
    const r = cast(s, C.spell.id, 7, (c) => c.slice(0, 1));
    expect(r.s.cards[j].zone).toBe('graveyard');
    expect(r.s.cards[r.iid].zone).toBe('graveyard');
    expect(r.s.players[0].zones.hand.length).toBe(0);
    expect(before).toBeGreaterThan(0);
  });

  it('選んだ1体ずつ以外は攻撃できない', () => {
    const s = newGame();
    const mine = put(s, 0, C.plain.id, 'battle');
    const other = put(s, 0, C.plain.id, 'battle');
    put(s, 1, C.plain.id, 'battle');
    const r = cast(s, C.lock.id, 1, (c) => c.slice(0, 1));
    expect(r.s.cards[mine].keywordsUntil).toBeUndefined();
    expect(r.s.cards[other].keywordsUntil?.keywords.cannotAttack).toBe(true);
  });

  it('離れた時：下にコスト9があれば、光のコスト9を出せる', () => {
    const s = newGame();
    const a = put(s, 0, C.q9.id, 'battle');
    const u = put(s, 0, C.nine.id, 'hand');
    s.players[0].zones.hand = [];
    s.cards[u].zone = 'battle';
    s.cards[a].under = [u];
    const found = put(s, 0, C.nine.id, 'deck');
    s.players[0].zones.deck = [...s.players[0].zones.deck.filter((x) => x !== found), found];
    const next = destroyByBattle(s, a);
    expect(next.cards[found].zone).toBe('battle');
  });

  it('ランチャーE：タップしたドラゴンと同じ名前を山札から出す', () => {
    const s = newGame();
    const d = put(s, 0, C.dragon.id, 'battle');
    const found = put(s, 0, C.dragon.id, 'deck');
    const r = cast(s, C.launcher.id, 1, (c) => c);
    expect(r.s.cards[d].tapped).toBe(true);
    expect(r.s.cards[found].zone).toBe('battle');
  });

  it('キズナプラス：下のカードを墓地に置いて、シールドを多くブレイクする', () => {
    let s = newGame();
    const a = put(s, 0, C.kizuna.id, 'battle');
    const u = put(s, 0, C.plain.id, 'hand');
    s.players[0].zones.hand = s.players[0].zones.hand.filter((x) => x !== u);
    s.cards[u].zone = 'battle';
    s.cards[a].under = [u];
    for (let i = 0; i < 3; i++) put(s, 1, C.plain.id, 'shield');
    s = attack(s, a);
    expect(s.cards[u].zone).toBe('graveyard');
    expect(s.players[1].zones.shield.length).toBeLessThan(2 + 1);
  });
});
