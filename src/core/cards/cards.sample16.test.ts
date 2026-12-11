import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { attackTargets, keywords } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 例文16：墓地の枚数の「より少なければ」・どこからでも墓地に置かれた時・メテオバーンでマナから唱える・相手の手札を山札の下へ・両プレイヤーの墓地から唱える・それよりコストが1大きい

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type O = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
const mk = (id: string, name: string, abilities: string[], o: O = {}) =>
  convertOfficialCard({ id, detailUrl: '', faces: [{ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities }] } as never);
const spell = (id: string, text: string, cost = '1') => mk(id, id, [text], { type: '呪文', power: '', race: '', cost });

const C = {
  bruce: mk('s16-1', 'ぶるーす', ['自分の墓地にあるカードが13枚より少なければ、このクリーチャーは攻撃できない。']),
  cube: mk('s16-2', 'きゅーぶ', ['このクリーチャーがどこからでも自分の墓地に置かれた時、自分のマナゾーンに水のカードが３枚以上あれば、バトルゾーンにあるクリーチャーを１体選び、持ち主の手札に戻してもよい。'], { civ: '水' }),
  romanoff: mk('s16-3', 'ろまのふ', ['メテオバーン - このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを１枚選び墓地に置いてもよい。そうした場合、火か闇のコスト６以下の呪文を１枚、コストを支払わずに自分のマナゾーンから唱える。']),
  babylonia: mk('s16-4', 'ばびろにあ', ['このクリーチャーをバトルゾーンに出した時、相手の手札を見て、その中から１枚選ぶ。相手はそれを自分自身の山札の一番下に戻した後、カードを１枚引く。'], { civ: '水' }),
  woz: mk('s16-5', 'うぉず', ['このクリーチャーがバトルゾーンに出た時、コスト３以下の呪文を合計２枚まで、両プレイヤーの墓地から選ぶ。それらをコストを支払わずに唱え、その後、持ち主の山札の一番下に置く。']),
  feast: spell('s16-6', '自分のクリーチャーを1体破壊する。その後、それよりコストが1大きいクリーチャーを1体、自分の墓地からバトルゾーンに出す。'),
  saga: mk('s16-7', 'さが', ['このクリーチャーが攻撃する時、自分の墓地にクリーチャーが3体以上あれば、コスト5以下のゴッドまたはコスト5以下のオリジンを1体、自分の墓地から出してもよい。そうしたら、このクリーチャーを破壊する。']),
  draw: spell('s16-8', 'カードを1枚引く。'),
  discard: spell('s16-13', '自分の手札をすべて捨てる。'),
  mdeck: mk('s16-14', 'えむでっき', ['Mデッキ進化-自分の山札の上から３枚を表向きにする。その中からクリーチャーを１体選び、このクリーチャーをその上に重ねつつバトルゾーンに出す。表向きにした残りのカードを自分の墓地に置く。表向きにしたカードの中にクリーチャーが１枚もない場合、このクリーチャーを手札に戻し、表向きにしたカードをすべて墓地に置く。'], { type: '進化クリーチャー' }),
  vbab: mk('s16-15', 'ばびろにあ2', ['自分がカードを１枚引く時、１枚のかわりに２枚引いてもよい。そうした場合、自分の手札を１枚捨てる。'], { civ: '水' }),
  romR: mk('s16-16', '邪神R・ロマノフ', []),
  glink: mk('s16-17', 'じゃしんM', ['G・リンク《邪神R・ロマノフ》または《邪神C・ロマノフ》の左横。']),
  nspell: spell('s16-18', 'カードを1枚引く。'),
  saga2: mk('s16-19', '絶望神サガ', ['このクリーチャーが出た時、または自分のターンのはじめに、カードを1枚引き、自分の手札を1枚捨てる。その後、自分の墓地にクリーチャーが3体以上あれば、コスト5以下のゴッドまたはコスト5以下のオリジンを1体、自分の墓地から出してもよい。そうしたら、このクリーチャーを破壊する。'], { civ: '水/闇', race: 'ゴッド/オリジン', cost: '3' }),
  god: mk('s16-20', 'ごっど', [], { race: 'ゴッド', cost: '5' }),
  revealSpell: spell('s16-25', '自分の山札の上から1枚目を表向きにする。それが呪文なら、コストを支払わずに唱えてもよい。'),
  cotton: mk('s16-24', 'こっとん', ['相手のクリーチャーが出た時、カードを1枚引く。']),
  twice: mk('s16-21', 'にかい', ['次の中から２回選ぶ。（同じものを選んでもよい）\n▶バトルゾーンにある、コスト３以下のカードを１枚選び、持ち主の山札の下に置く。\n▶このターン、自分のクリーチャー１体は相手プレイヤーを攻撃できる。\n▶相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーの能力をすべて無視する。'], { type: '呪文', power: '', race: '' }),
  blk: mk('s16-22', 'ぶろっかー', ['ブロッカー'], { cost: '6' }),
  c2: mk('s16-9', 'こすと2', [], { cost: '2' }),
  c3: mk('s16-10', 'こすと3', [], { cost: '3' }),
  water: mk('s16-11', 'みず', [], { civ: '水' }),
  dark: mk('s16-12', 'やみ', []),
  dantal: convertOfficialCard({
    id: 's16-23',
    detailUrl: '',
    faces: [
      { ...base, name: 'しょっきんぐ・だんたる', race: 'テスト', civilization: '闇', type: 'クリーチャー', power: '1000', cost: '5', abilities: [] },
      { ...base, name: 'ぶるーす', race: '', civilization: '闇', type: '呪文', power: '', cost: '2', abilities: ['カードを1枚引く。'] },
    ],
  } as never),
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
function settle(s: GameState, accept = true): GameState {
  for (let i = 0; i < 30 && s.pending; i++) {
    const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number };
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'block') s = act(s, { type: 'RESPOND', player: p.player, selected: [] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept });
  }
  return s;
}
const newGame = () => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  return s;
};
function play(s: GameState, cardId: string, mana = 1, civ = C.dark.id): GameState {
  for (let i = 0; i < mana; i++) put(s, 0, civ, 'mana');
  const iid = put(s, 0, cardId, 'hand');
  return settle(act(s, { type: 'PLAY_CARD', player: 0, iid }));
}
const noManual = (c: { support: string }) => expect(c.support).toBe('full');

describe('例文16', () => {
  it('すべて全自動で読める', () => {
    for (const c of [C.bruce, C.cube, C.romanoff, C.babylonia, C.woz, C.feast, C.saga]) noManual(c);
    expect(C.bruce.statics?.[0]).toEqual(expect.objectContaining({ condition: { type: 'compare', left: { who: 'self', zone: 'graveyard' }, op: '<=', right: 12 } }));
    expect(C.cube.abilities?.[0]).toEqual(expect.objectContaining({ when: 'onSelfMoved', movedTo: 'graveyard' }));
    expect(C.romanoff.abilities?.[0].effects).toEqual([
      { type: 'discardUnder', count: 1 },
      { type: 'ifChosen', then: [{ type: 'playFree', as: 'spell', target: { owner: 'self', zone: 'mana', count: 1, filter: { civilizations: ['fire', 'darkness'], maxCost: 6, cardType: 'spell' } } }] },
    ]);
    expect(C.woz.abilities?.[0].effects[0]).toEqual(expect.objectContaining({ type: 'choose', target: expect.objectContaining({ owner: 'any', zone: 'graveyard', count: 2, upTo: true }) }));
    expect(C.saga.abilities?.[0].effects[0]).toEqual(expect.objectContaining({ target: expect.objectContaining({ filter: { maxCost: 5, races: ['ゴッド', 'オリジン'], cardType: 'creature' } }) }));
  });
  it('相手の手札を1枚山札の一番下に置かせ、相手は1枚引く（ヴェール・バビロニア）', () => {
    let s = newGame();
    const before = [...s.players[1].zones.hand];
    s = play(s, C.babylonia.id, 1, C.water.id);
    expect(before).toContain(s.players[1].zones.deck[0]);
    expect(s.players[1].zones.hand.length).toBe(before.length);
  });
  it('破壊したクリーチャーよりコストが1大きいクリーチャーを墓地から出す（蝕王の晩餐）', () => {
    let s = newGame();
    const g3 = put(s, 0, C.c3.id, 'graveyard');
    put(s, 0, C.c2.id, 'battle');
    s = play(s, C.feast.id);
    expect(s.cards[g3].zone).toBe('battle');
  });
  it('両プレイヤーの墓地の呪文を唱え、山札の一番下に置く（ウォズレック）', () => {
    let s = newGame();
    const sp = put(s, 1, C.draw.id, 'graveyard');
    const hand = s.players[0].zones.hand.length;
    s = play(s, C.woz.id);
    expect(s.players[0].zones.hand.length).toBe(hand + 1);
    expect(s.cards[sp].zone).toBe('deck');
    expect(s.players[1].zones.deck[0]).toBe(sp);
  });
  it('ツインパクトの呪文側を唱える（ショッキング・ダンタル／ブルース）。クリーチャー側は出ない', () => {
    let s = newGame();
    const sp = put(s, 1, C.dantal.id, 'graveyard');
    const hand = s.players[0].zones.hand.length;
    s = play(s, C.woz.id);
    expect(s.pending).toBeNull();
    expect(s.players[0].zones.hand.length).toBe(hand + 1);
    expect(s.cards[sp].zone).toBe('deck');
    expect(s.players[1].zones.deck[0]).toBe(sp);
    expect(s.players[0].zones.battle.some((x) => s.cards[x].cardId === C.dantal.id)).toBe(false);
  });
  it('山札の上のツインパクトの呪文側を唱える時は、呪文側の名前で聞く（クリーチャー側の名前で聞かない）', () => {
    let s = newGame();
    const tw = put(s, 0, C.dantal.id, 'deck');
    const deck = s.players[0].zones.deck;
    deck.splice(deck.indexOf(tw), 1);
    deck.push(tw);
    put(s, 0, C.dark.id, 'mana');
    const iid = put(s, 0, C.revealSpell.id, 'hand');
    s = act(s, { type: 'PLAY_CARD', player: 0, iid });
    const p = s.pending as { kind: string; prompt: string; side?: string };
    expect(p.kind).toBe('confirm');
    expect(p.prompt).toContain('ぶるーす（呪文側） をコストを支払わずに唱えますか');
    expect(p.prompt).not.toContain('しょっきんぐ・だんたる');
    expect(p.side).toBe('twin');
    s = act(s, { type: 'RESPOND', player: 0, accept: true });
    s = settle(s);
    expect(s.cards[tw].zone).toBe('graveyard');
    expect(s.players[0].zones.battle.some((x) => s.cards[x].cardId === C.dantal.id)).toBe(false);
  });
  it('2枚唱える時は先に唱えるカードを選ぶ（ウォズレック）', () => {
    let s = newGame();
    const a = put(s, 1, C.dantal.id, 'graveyard');
    const b = put(s, 0, C.draw.id, 'graveyard');
    put(s, 0, C.dark.id, 'mana');
    const iid = put(s, 0, C.woz.id, 'hand');
    s = act(s, { type: 'PLAY_CARD', player: 0, iid });
    const p = s.pending as { kind: string; candidates: string[] };
    expect(p.kind).toBe('selectCards');
    s = act(s, { type: 'RESPOND', player: 0, selected: [a, b] });
    expect((s.pending as { prompt?: string })?.prompt).toMatch(/先に使う/);
    s = act(s, { type: 'RESPOND', player: 0, selected: [b] });
    s = settle(s);
    const casts = s.log.map((l) => (typeof l === 'string' ? l : l.text)).filter((t) => /唱え/.test(t));
    const ib = casts.findIndex((t) => t.includes(s.cards[b] && reg[s.cards[b].cardId].name));
    const ia = casts.findIndex((t) => t.includes('ぶるーす'));
    expect(ib).toBeGreaterThanOrEqual(0);
    expect(ib).toBeLessThan(ia);
  });
  it('手札から捨てられても誘発する（どこからでも墓地に置かれた時）', () => {
    let s = newGame();
    for (let i = 0; i < 3; i++) put(s, 0, C.water.id, 'mana');
    const t = put(s, 1, C.dark.id, 'battle');
    put(s, 0, C.cube.id, 'hand');
    s = play(s, C.discard.id);
    expect(s.cards[t].zone).toBe('hand');
  });
  it('Mデッキ進化：3枚の中のクリーチャー1体に重ね、残りは墓地。クリーチャーがなければ手札に戻る', () => {
    expect(C.mdeck.support).toBe('full');
    let s = newGame();
    put(s, 0, C.nspell.id, 'deck');
    const cr = put(s, 0, C.c2.id, 'deck');
    put(s, 0, C.nspell.id, 'deck');
    const grave = s.players[0].zones.graveyard.length;
    s = play(s, C.mdeck.id);
    const m = s.players[0].zones.battle.find((x) => s.cards[x].cardId === C.mdeck.id)!;
    expect(s.cards[m].under).toEqual([cr]);
    expect(s.players[0].zones.graveyard.length).toBe(grave + 2);
    s = newGame();
    for (let i = 0; i < 3; i++) put(s, 0, C.nspell.id, 'deck');
    s = play(s, C.mdeck.id);
    expect(s.players[0].zones.hand.some((x) => s.cards[x].cardId === C.mdeck.id)).toBe(true);
    expect(s.players[0].zones.graveyard.filter((x) => s.cards[x].cardId === C.nspell.id).length).toBe(3);
  });
  it('1枚のかわりに2枚引いてもよい。そうしたら1枚捨てる（ヴェール・バビロニア）', () => {
    expect(C.vbab.support).toBe('full');
    let s = newGame();
    put(s, 0, C.vbab.id, 'battle');
    const hand = s.players[0].zones.hand.length;
    const grave = s.players[0].zones.graveyard.length;
    s = play(s, C.nspell.id);
    expect(s.players[0].zones.hand.length).toBe(hand + 1);
    expect(s.players[0].zones.graveyard.length).toBe(grave + 2);
    expect(s.players[0].drawnThisTurn).toBe(2);
  });
  it('名前を指定したG・リンク：その名前のクリーチャーにだけリンクする（邪神M・ロマノフ）', () => {
    expect(C.glink.keywords?.gLinkNames).toEqual(['邪神R・ロマノフ', '邪神C・ロマノフ']);
    let s = newGame();
    const r = put(s, 0, C.romR.id, 'battle');
    put(s, 0, C.c2.id, 'battle');
    s = play(s, C.glink.id);
    expect(s.cards[r].godLinks?.length).toBe(1);
  });
  it('絶望神サガ：墓地のクリーチャーが3体以上なら、ゴッドを墓地から出してこのクリーチャーを破壊する（呪文は数えない）', () => {
    expect(C.saga2.support).toBe('full');
    const run = (creatures: number) => {
      let s = newGame();
      for (let i = 0; i < 3; i++) put(s, 0, C.nspell.id, 'graveyard');
      for (let i = 1; i < creatures; i++) put(s, 0, C.c2.id, 'graveyard');
      const g = put(s, 0, C.god.id, 'graveyard');
      s.players[0].zones.hand.splice(0);
      put(s, 0, C.nspell.id, 'deck'); // 引いて捨てるのは呪文
      put(s, 0, C.water.id, 'mana');
      s = play(s, C.saga2.id, 2);
      return { s, g };
    };
    const yes = run(3);
    expect(yes.s.cards[yes.g].zone).toBe('battle');
    expect(yes.s.players[0].zones.graveyard.some((x) => yes.s.cards[x].cardId === C.saga2.id)).toBe(true);
    const no = run(2);
    expect(no.s.cards[no.g].zone).toBe('graveyard');
  });
  it('サガループ：2体のサガが互いを墓地から出し続け、止めると相手の「出た時」（待機）がすべて処理される', () => {
    let s = newGame();
    for (let i = 0; i < 3; i++) put(s, 0, C.c2.id, 'graveyard');
    put(s, 0, C.saga2.id, 'graveyard');
    put(s, 1, C.cotton.id, 'battle');
    const deck1 = s.players[1].zones.deck.length;
    put(s, 0, C.water.id, 'mana');
    for (let i = 0; i < 2; i++) put(s, 0, C.dark.id, 'mana');
    const iid = put(s, 0, C.saga2.id, 'hand');
    s = act(s, { type: 'PLAY_CARD', player: 0, iid });
    let loops = 0;
    let maxWaiting = 0;
    for (let i = 0; i < 500 && s.pending && !s.winner; i++) {
      maxWaiting = Math.max(maxWaiting, (s.waiting?.length ?? 0));
      const p = s.pending as { kind: string; player: PlayerId; candidates?: string[] };
      if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: [p.candidates![0]] });
      else {
        if (p.kind === 'confirm') loops++;
        // 10回でループをやめる
        s = act(s, { type: 'RESPOND', player: p.player, accept: loops <= 10 });
      }
    }
    expect(s.winner ?? null).toBeNull();
    expect(s.pending).toBeNull();
    expect(loops).toBe(11);
    // 出たサガは最初の1体＋墓地から10回。相手はそのたびに1枚引く（ループ中は待機し、止めた後にまとめて処理）
    expect(deck1 - s.players[1].zones.deck.length).toBe(11);
    expect(maxWaiting).toBeGreaterThanOrEqual(10);
    expect(s.waiting?.length ?? 0).toBe(0);
  });
  it('次の中から2回選ぶ：出たばかりのクリーチャーが相手プレイヤーを攻撃でき、選んだ相手のクリーチャーの能力を無視する', () => {
    expect(C.twice.support).toBe('full');
    const eff = C.twice.abilities?.[0].effects[0] as { type: string; times?: number; options: unknown[] };
    expect(eff).toEqual(expect.objectContaining({ type: 'chooseOne', times: 2 }));
    expect(eff.options).toHaveLength(3);
    let s = newGame();
    const b = put(s, 1, C.blk.id, 'battle');
    const mine = put(s, 0, C.c2.id, 'battle');
    s.cards[mine].enteredTurn = s.turn;
    for (let i = 0; i < 2; i++) put(s, 0, C.dark.id, 'mana');
    const iid = put(s, 0, C.twice.id, 'hand');
    s = act(s, { type: 'PLAY_CARD', player: 0, iid });
    const modes = ['1', '2'];
    for (let i = 0; i < 20 && s.pending; i++) {
      const p = s.pending as { kind: string; player: PlayerId; candidates?: string[] };
      if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: [modes.shift() ?? '1'] });
      else if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: (p.candidates ?? []).slice(0, 1) });
      else s = act(s, { type: 'RESPOND', player: p.player, accept: true });
    }
    expect(attackTargets(s, reg, 0, mine).some((t) => t.kind === 'player')).toBe(true);
    expect(keywords(s, reg, b).blocker).toBeFalsy();
  });
});
