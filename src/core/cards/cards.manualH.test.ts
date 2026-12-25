import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { manualLines } from '../../ui/components/CardDetail';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { CardDefinition, ZoneName } from './types';

// officialManualH.ts の文
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { name: string; abilities: string[]; civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const c = (name: string, ability: string | string[], o: Partial<F> = {}) =>
  convertOfficialCard({
    id: `of-h${no++}`,
    detailUrl: '',
    faces: [{ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat() }],
  } as never);

const maysama = c('眠りの森のメイ様', 'このクリーチャーをアンタップする時、かわりに自分の山札の上から１枚目をすべてのプレイヤーに見せる。それがドリームメイトであれば、バトルゾーンに出してもよい。それ以外であれば、自分のマナゾーンに置く。', { race: 'ドリームメイト' });
const balc = c('龍装者 バルチュリス', '自分のクリーチャーが攻撃する時、このクリーチャーが自分の手札にあり、その攻撃がこのターン２度目のクリーチャーによる攻撃で、このターン自分の《龍装者 バルチュリス》が出ていなければ、攻撃の後、このクリーチャーを出してもよい。');
const dandal = c('無限合体 ダンダルダBB', 'このクリーチャーが攻撃する時、Jトルネードを最大２回する。そのJトルネードされたクリーチャーのコストの合計以下のコストを持つ呪文を１枚、自分の手札または墓地から選び、コストを支払わずに唱えてもよい。その呪文を唱えた後、墓地に置くかわりに山札の下に置く。（Jトルネード：自分の他のジョーカーズを１体、手札に戻す）');
const magnum = c('百発人形マグナム', 'プレイヤーが、自身のマナゾーンのカードをタップせずに、クリーチャーまたはクロスギアを出した時または呪文を唱えた時、そのプレイヤーは自身のクリーチャーを１体選んで破壊する。');
const jora = c('MAX-Gジョラゴン', 'このクリーチャーが召喚によって出た時、または自分のターンのはじめに、カードを１枚引き、その後、自分の手札を１枚マナゾーンに置く。こうしてマナゾーンに置いたカードが、ジョーカーズまたはレクスターズの、クリーチャーまたはタマシードなら、次の相手のターンの終わりまで、その置いたカードが持つ能力をすべて、このクリーチャーに与える。', { race: 'ジョーカーズ' });
const dorado = c('大河聖霊エル・ドラード', '相手のターンに、相手のクリーチャーがそのターンまだ一度も攻撃していなければ、相手のクリーチャーは可能であれば攻撃する。相手のクリーチャーが自分を攻撃してブロックされなかった時、カードを１枚引く。その後、コストを支払わずに、手札から「S・トリガー」付き呪文を１枚唱えるか、「S・トリガー」付きクリーチャーを１体召喚してもよい。');
const zetaOld = c('時空の封殺ディアス Ζ', '殲滅返霊４（このクリーチャーが攻撃する時、自分または相手の墓地からカードを４枚選んでもよい。あるいは両方の墓地からカードを４枚ずつ選んでもよい。選んだカードを好きな順序で持ち主の山札の一番下に置く。こうした選んだカード４枚につき、このクリーチャーの能力を使う） ・相手は、バトルゾーンまたは手札から自身のカードを１枚選び、山札の一番下に置く。');
const eschalot = c('剛勇霊騎エシャロット', 'このターン、自分のカードを手札またはバトルゾーンから墓地に置く時、墓地に置くかわりにマナゾーンに置いてもよい。');

const grunt = c('雑兵', 'W・ブレイカー', { race: 'ジョーカーズ', cost: '2' });
const draw = c('どろー', 'カードを１枚引く。', { type: '呪文', power: '', civ: '水', cost: '2' });
const ALL: CardDefinition[] = [maysama, balc, dandal, magnum, jora, dorado, zetaOld, eschalot, grunt, draw];
const registry = buildRegistry([...SAMPLE_CARDS, ...ALL]);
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

const reg = registry;
const attack = (s: GameState, attacker: string, pick?: Pick) => settle(act(s, { type: 'ATTACK', player: 0, attacker, target: { kind: 'player' } } as Action), pick);
const zone = (s: GameState, iid: string) => s.cards[iid].zone;
const die = (s: GameState, iid: string) => {
  s.queue.push({ kind: 'leave', iid, to: 'graveyard', cause: 'destroy' });
  new Ctx(s, reg).run();
};

describe('H担当：公式の文の自動処理', () => {
  it('手動の行が残らない', () => {
    for (const card of ALL) expect([card.name, manualLines(card)]).toEqual([card.name, []]);
  });

  it('エシャロット：O・ドライブの追加支払いをした時だけ', () => {
    const card = c('剛勇霊騎エシャロット', ['O・ドライブ - 光x１ と自然x１:(このクリーチャーを召喚する時、自分のマナゾーンでさらに光１枚と自然１枚をタップしてもよい。そうした場合、次の能力を得る)', 'このターン、自分のカードを手札またはバトルゾーンから墓地に置く時、墓地に置くかわりにマナゾーンに置いてもよい。']);
    expect(card.abilities?.[0]).toMatchObject({ condition: { type: 'entry', summoned: true }, effects: [{ type: 'optional', effects: [{ type: 'payMana', amount: 2, civs: ['light', 'nature'] }] }] });
  });

  const ward = (s: GameState) => s.turnStatics.push({ controller: 0, source: put(s, 0, grunt.id, 'battle'), static: { type: 'graveToMana', optional: true }, turn: s.turn } as never);
  it('エシャロット：選べばマナゾーン、断れば墓地', () => {
    for (const yes of [true, false]) {
      const g = newGame();
      ward(g);
      const x = put(g, 0, grunt.id, 'battle');
      die(g, x);
      const s = settle(g, () => yes);
      expect(zone(s, x)).toBe(yes ? 'mana' : 'graveyard');
    }
  });
  it('メイ様：アンタップのかわりに山札の上を見せ、ドリームメイト以外はマナへ', () => {
    const g = newGame();
    const m = put(g, 0, maysama.id, 'battle');
    g.cards[m].tapped = true;
    const top = put(g, 0, grunt.id, 'deck');
    g.queue.push({ kind: 'effect', controller: 0, source: m, effect: { type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all', iids: [m] } } } as never);
    new Ctx(g, reg).run();
    const s = settle(g);
    expect([s.cards[m].tapped, zone(s, top)]).toEqual([true, 'mana']);
  });
  it('マグナム：タップせずに出たら、出したプレイヤーが自分のクリーチャーを破壊', () => {
    const g = newGame();
    put(g, 0, magnum.id, 'battle');
    const x = put(g, 1, grunt.id, 'hand');
    g.queue.push({ kind: 'enterBattle', player: 1, iid: x, paid: false } as never);
    new Ctx(g, reg).run();
    const s = settle(g);
    expect(zone(s, x)).toBe('graveyard');
  });
  it('MAX-Gジョラゴン：マナに置いたジョーカーズの能力を借りる', () => {
    const g = newGame();
    const j = put(g, 0, jora.id, 'hand');
    for (const x of [...g.players[0].zones.hand]) if (x !== j) new Ctx(g, reg).moveCard(x, 'deck');
    const top = put(g, 0, grunt.id, 'deck');
    g.queue.push({ kind: 'enterBattle', player: 0, iid: j, paid: true, summoned: true } as never);
    new Ctx(g, reg).run();
    const s = settle(g);
    expect(zone(s, top)).toBe('mana');
    expect(s.cards[j].borrowed?.length).toBe(1);
  });
  it('エル・ドラード：ブロックされずに攻撃されたら1枚引く', () => {
    const g = newGame();
    put(g, 1, dorado.id, 'battle');
    const a = put(g, 0, grunt.id, 'battle');
    for (let i = 0; i < 3; i++) put(g, 1, grunt.id, 'shield');
    const before = g.players[1].zones.deck.length;
    const s = attack(g, a);
    expect(s.players[1].zones.deck.length).toBe(before - 1);
  });
  it('ダンダルダ：戻したコストの合計以下の呪文を唱え、山札の下へ', () => {
    const g = newGame();
    const d = put(g, 0, dandal.id, 'battle');
    const j = put(g, 0, grunt.id, 'battle');
    const sp = put(g, 0, draw.id, 'graveyard');
    const s = attack(g, d, (p) => (p.candidates?.includes(j) ? [j] : p.candidates?.includes(sp) ? [sp] : undefined));
    expect([zone(s, j), zone(s, sp), s.players[0].zones.deck[0] === sp]).toEqual(['hand', 'deck', true]);
  });
  it('バルチュリス：2回目の攻撃の後に手札から出せる', () => {
    const g = newGame();
    const b = put(g, 0, balc.id, 'hand');
    const a1 = put(g, 0, grunt.id, 'battle');
    const a2 = put(g, 0, grunt.id, 'battle');
    for (let i = 0; i < 6; i++) put(g, 1, grunt.id, 'shield');
    let s = attack(g, a1);
    expect(zone(s, b)).toBe('hand');
    s = attack(s, a2);
    expect(zone(s, b)).toBe('battle');
  });
});
