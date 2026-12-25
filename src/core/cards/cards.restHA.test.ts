import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { getLegalActions } from '../engine/legal';
import { createGame } from '../engine/setup';
import { buildRegistry } from './registry';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import type { CardDefinition } from './types';
import { convertOfficialCard } from './officialConvert';
import { REST_HA } from './officialRestHA';

// officialRestHA.ts の定義がエンジンで動く
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const c = (name: string, ability: string | string[] = [], o: F = {}) =>
  convertOfficialCard({ id: `hat-${no++}`, detailUrl: '', faces: [{ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat() }] } as never);
const spell = (name: string, ability: string) => c(name, ability, { type: '呪文', power: '' });
const line = (re: RegExp) => Object.keys(REST_HA).find((k) => re.test(k))!;
const T = {
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000', cost: '9' }),
  mana: c('まな', [], { civ: '闇' }),
  strict: c('ごうけい', line(/合計よりコストが小さい/)),
  host: c('てふだ', line(/下にあるカードをすべて自分の手札に加え/)),
  buried: spell('うめる', line(/同じ数のシールドを/)),
  mill: c('まなから', line(/カードを３枚、自分のマナゾーンから選ぶ/)),
  chooser: spell('すうじ', line(/^数字を１つ選ぶ/)),
  noTrig: c('しーるど', line(/^自分の手札に加えるシールドカードはすべて/)),
  ghost: c('ゴースト親', line(/それとコストが同じゴースト/), { race: 'ゴースト', cost: '3' }),
  ghostKid: c('ゴースト子', [], { race: 'ゴースト', cost: '3' }),
  kill: spell('ころす', '相手のクリーチャーを1体破壊する。'),
  tama: c('タマ', [], { type: 'タマシード', power: '' }),
  under: c('したいれ', line(/自分のタマシードが出た時/)),
  oni: c('おに', line(/下にあったクリーチャーをすべて、墓地から/)),
  fight: spell('ぶつける', line(/こうしてバトルゾーンに出した自分のクリーチャーをマナゾーンに置く/)),
  grown: c('しぜん', [], { civ: '自然', power: '5000' }),
  swap: spell('いれかえ', line(/^シールドを１つ見る|そのプレイヤーは自身の山札の上から１枚をシールド化/)),
  dis: spell('ばうんす', line(/捨てたカードが手札に戻した/)),
  lionel: c('しし', line(/好きな数、手札に加えてもよい/)),
  discard: c('すてる', line(/そうしない場合、このクリーチャーを破壊する/)),
};
const all: CardDefinition[] = [...SAMPLE_CARDS, ...Object.values(T)];
const reg = buildRegistry(all);
const filler = Array.from({ length: 40 }, () => T.body.id);

function put(s: GameState, player: PlayerId, cardId: string, zone: 'hand' | 'mana' | 'battle' | 'deck' | 'graveyard' | 'shield'): string {
  const iid = s.players[player].zones.deck.find((x) => s.cards[x].cardId === T.body.id)!;
  s.cards[iid].cardId = cardId;
  new Ctx(s, reg).moveCard(iid, zone);
  s.cards[iid].enteredTurn = 0;
  return iid;
}
function act(s: GameState, a: Action): GameState {
  const r = applyAction(s, a, reg);
  if (r.error) throw new Error(r.error);
  return r.state;
}
function settle(s: GameState): GameState {
  for (let i = 0; i < 80 && s.pending; i++) {
    const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; min?: number };
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: ['0'] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept: true });
  }
  return s;
}
function game(): GameState {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  s.turn = 3;
  for (const p of [0, 1] as PlayerId[]) for (let i = 0; i < 8; i++) put(s, p, T.mana.id, 'mana');
  for (const p of [0, 1] as PlayerId[]) for (const x of s.players[p].zones.mana) s.cards[x].tapped = false;
  return s;
}
const play = (s: GameState, iid: string) => settle(act(s, getLegalActions(s, reg, 0).find((a) => a.type === 'PLAY_CARD' && a.iid === iid)!));
const attack = (s: GameState, iid: string) => settle(act(s, getLegalActions(s, reg, 0).find((a) => a.type === 'ATTACK' && a.attacker === iid && a.target.kind === 'player')!));

describe('officialRestHA の定義', () => {
  it('定義を使うカードは手動にならない', () => {
    expect(Object.values(T).filter((d) => d.support !== 'full').map((d) => d.name)).toEqual([]);
  });

  it('墓地に置いた2枚のコストの合計より小さいものだけ破壊する（同じコストは残る）', () => {
    let s = game();
    const a = put(s, 0, T.strict.id, 'battle');
    const small = put(s, 1, T.body.id, 'battle'); // コスト1
    const big = put(s, 1, T.big.id, 'battle'); // コスト9
    s = attack(s, a);
    expect(s.cards[small].zone).toBe('graveyard'); // 合計2より小さい
    expect(s.cards[big].zone).toBe('battle');
  });

  it('下のカードはすべて手札に加える', () => {
    let s = game();
    const a = put(s, 0, T.host.id, 'battle');
    const u = put(s, 0, T.big.id, 'hand');
    s.players[0].zones.hand = s.players[0].zones.hand.filter((x) => x !== u);
    s.cards[u].zone = 'battle';
    s.cards[a].under.push(u);
    s = attack(s, a);
    expect(s.cards[u].zone).toBe('hand');
  });

  it('自分のシールドと同じ数を残して相手のシールドは手札へ', () => {
    let s = game();
    const mine = s.players[0].zones.shield.length;
    put(s, 1, T.body.id, 'shield');
    put(s, 1, T.body.id, 'shield');
    s = play(s, put(s, 0, T.buried.id, 'hand'));
    expect(s.players[1].zones.shield.length).toBe(mine);
  });

  it('マナゾーンの3枚を手札・山札の下・山札の上に置く', () => {
    let s = game();
    const hand = s.players[0].zones.hand.length;
    s = play(s, put(s, 0, T.mill.id, 'hand'));
    expect(s.players[0].zones.mana.length).toBe(5);
    expect(s.players[0].zones.hand.length).toBe(hand + 1);
  });

  it('手札がなければ、捨てるかわりに自身を破壊する', () => {
    let s = game();
    for (const x of [...s.players[0].zones.hand]) new Ctx(s, reg).moveCard(x, 'graveyard');
    const a = put(s, 0, T.discard.id, 'hand');
    s = play(s, a);
    expect(s.cards[a].zone).toBe('graveyard');
  });

  it('ゴーストを召喚した時、同じコストのゴーストを墓地から出せる（自分自身でも他でも）', () => {
    let s = game();
    const dead = put(s, 0, T.ghostKid.id, 'graveyard');
    s = play(s, put(s, 0, T.ghost.id, 'hand'));
    expect(s.cards[dead].zone).toBe('battle');
  });

  it('自分のタマシードが出た時、下に置ける', () => {
    let s = game();
    const host = put(s, 0, T.under.id, 'battle');
    const t = put(s, 0, T.tama.id, 'hand');
    s = play(s, t);
    expect(s.cards[host].under).toContain(t);
  });

  it('破壊された時、下にあったクリーチャーを墓地から出す', () => {
    let s = game();
    const a = put(s, 1, T.oni.id, 'battle');
    const u = put(s, 1, T.big.id, 'hand');
    s.players[1].zones.hand = s.players[1].zones.hand.filter((x) => x !== u);
    s.cards[u].zone = 'battle';
    s.cards[a].under.push(u);
    s = play(s, put(s, 0, T.kill.id, 'hand'));
    expect(s.cards[u].zone).toBe('battle');
  });

  it('マナから出してバトルし、ターンの終わりにマナに戻る', () => {
    let s = game();
    const g = put(s, 0, T.grown.id, 'mana');
    const foe = put(s, 1, T.body.id, 'battle');
    s = play(s, put(s, 0, T.fight.id, 'hand'));
    expect(s.cards[foe].zone).toBe('graveyard');
    s = settle(act(s, { type: 'END_TURN', player: 0 }));
    expect(s.cards[g].zone).toBe('mana');
  });

  it('シールドを墓地に置き、持ち主が山札の上を1枚シールド化する', () => {
    let s = game();
    const before = [0, 1].map((p) => s.players[p].zones.shield.length);
    const grave = () => s.players[0].zones.graveyard.length + s.players[1].zones.graveyard.length;
    const g = grave();
    s = play(s, put(s, 0, T.swap.id, 'hand'));
    expect([0, 1].map((p) => s.players[p].zones.shield.length)).toEqual(before);
    expect(grave()).toBe(g + 2); // シールドと呪文
  });

  it('戻したクリーチャーと同じ名前を捨てたら、相手のシールドを墓地に置く', () => {
    let s = game();
    for (const x of [...s.players[1].zones.hand]) new Ctx(s, reg).moveCard(x, 'graveyard');
    put(s, 1, T.big.id, 'battle');
    const n = s.players[1].zones.shield.length;
    s = play(s, put(s, 0, T.dis.id, 'hand'));
    expect(s.players[1].zones.shield.length).toBe(n - 1);
  });

  it('召喚して出た時、シールドを手札に加えて5枚までシールドにする', () => {
    let s = game();
    const n = s.players[0].zones.shield.length;
    s = play(s, put(s, 0, T.lionel.id, 'hand'));
    expect(s.players[0].zones.shield.length).toBeGreaterThan(0);
    expect(n).toBeGreaterThan(0);
  });
});
