import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { attackTargets, canSummonFromZone, def } from '../engine/queries';
import { manualLines } from '../../ui/components/CardDetail';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// officialLastE.ts の文

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { name: string; abilities: string[]; civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (f: F) => ({ ...base, name: f.name, race: f.race ?? 'テスト', civilization: f.civ ?? '闇', type: f.type ?? 'クリーチャー', power: f.power ?? '1000', cost: f.cost ?? '1', abilities: f.abilities });
let no = 0;
const mk = (...faces: F[]) => convertOfficialCard({ id: `of-${no++}`, detailUrl: '', faces: faces.map(face) } as never);

const c = (name: string, ability: string | string[], o: Partial<F> = {}) => mk({ name, abilities: [ability].flat(), ...o });
const spell = (name: string, ability: string | string[], o: Partial<F> = {}) => c(name, ability, { type: '呪文', power: '', ...o });

const C = {
  tate: c('たて', ['タマシードから進化するなら、このクリーチャーの召喚コストを２少なくする。', 'スター進化：レクスターズまたは光のクリーチャー１体の上に置く。'], { type: 'スター進化クリーチャー', civ: '光', cost: '6' }),
  wagen: c('わーげん', 'このカードが自分のシールドゾーンに表向きであれば、相手のクリーチャーが攻撃する場合、可能であれば自分を攻撃してこのシールドをブレイクする。'),
  future: c('ふゅーちゃー', 'このクリーチャーが自分の山札にあり、バトルゾーンに自分の《セブ・コアクマン》があれば、このクリーチャーの文明に光を追加する。', { civ: '水' }),
  coak: c('セブ・コアクマン', []),
  riarite: spell('りあり', '文明を１つ選ぶ。その文明を持つクリーチャーを全てタップする。次の自分のターンのはじめまで、自分と自分のクリーチャーはその文明を持つ呪文で選ばれない。', { civ: '光' }),
  zenis: c('だすにぜす', 'このクリーチャーが出た時、自分の山札の上から３枚を見る。その中から、コスト18以下のゼニス・クリーチャーを１体、コストを支払わずに召喚してもよい。残りを好きな順序で山札の下に置く。自分のゼニス・クリーチャー１体と相手のクリーチャーを１体選ぶ。その２体をバトルさせる。その後、こうして出したクリーチャーを破壊する。'),
  zz: c('ぜにす', [], { race: 'ゼニス', power: '9000', cost: '9' }),
  belphe: c('べるふぇ', 'クリーチャーがアンタップする時、そのクリーチャーの持ち主は、アンタップさせなくてもよい。'),
  nine: c('ないんえっじ', 'このクリーチャーをバトルゾーンに出した時、自分の山札を見る。バトルゾーンにある自分のドラゴン１体につき、山札の中からコスト３以下の進化ではないクロスギアを１枚選び、バトルゾーンに出してそのドラゴンにクロスしてもよい。その後、山札をシャッフルする。', { race: 'アーマード・ドラゴン' }),
  gear: c('ぎあ', 'これをクロスしたクリーチャーのパワーは+1000される。', { type: 'クロスギア', power: '', cost: '2' }),
  kabuto: c('かぶと', '自分のクロスギアをサムライ・クリーチャーにクロスする時、このカードを自分のマナゾーンからバトルゾーンに出してもよい。そうした場合、このカードをそのサムライ・クリーチャーに、コストを支払わずにクロスする。', { type: 'クロスギア', power: '', cost: '3', race: 'サムライ' }),
  samurai: c('さむらい', [], { race: 'サムライ' }),
  ugu: c('うぐいす', 'このターン、自分がはじめて呪文を唱えた時、自分の山札の上から１枚目をマナゾーンにタップして置いてもよい。'),
  noop: spell('のおぷ', 'カードを１枚引く。'),
  zekka: c('じえんど', '罪・無月の∞罪：自分のターンのはじめに、これが自分の墓地にあれば、自分のクリーチャーを２体破壊してもよい。そうしたら、このオーラをバトルゾーンに出す。'),
  akashic: c('あかしっく', '各ターンはじめて、相手のクリーチャーが出て、そのクリーチャーの能力がトリガーした時、自分もその能力を使ってもよい。'),
  drawer: c('どろー', 'このクリーチャーがバトルゾーンに出た時、カードを１枚引く。', { cost: '2' }),
  zabi: c('ざび', '自分のエイリアンが相手の呪文によって破壊された場合、相手は自身のクリーチャーを１体選び、破壊する。', { race: 'エイリアン' }),
  alien: c('えいりあん', [], { race: 'エイリアン' }),
  kill: spell('きる', '相手のクリーチャーを１体破壊する。'),
  boomerang: spell('ぶーめ', 'このターン、バトルゾーンにある自分のクリーチャー１体のパワーは+5000され、「W・ブレイカー」を得る。このターン、そのクリーチャーがバトルに勝った時、このカードを墓地から手札に戻す。(「W・ブレイカー」を得たクリーチャーはシールドを２枚ブレイクする)'),
  posei: c('ぽせ', ['スペース・チャージ：（自分のマナゾーンにカードが置かれた時、このクリーチャーの q 能力を使ってもよい）', 'このクリーチャーは、バトルゾーンにある自分の、名前が《スペース・セブ・ポセイドン》ではないエイリアンの q 能力をすべて得る。'], { race: 'エイリアン', civ: '水' }),
  disar: c('でぃす', ['スペース・チャージ：多色（自分のマナゾーンに多色カードが置かれた時、このクリーチャーの q 能力を使ってもよい） q 自分のシールドと、相手のシールドをひとつずつ選んで見る。その後、そのどちらかを選び、持ち主の山札の一番下に置いてもよい。そうした場合、そのプレイヤーは自身の山札の上から１枚目を裏向きのまま、新しいシールドとしてシールドゾーンに加える。'], { race: 'エイリアン', civ: '光' }),
  batta: c('べじた', 'このクリーチャーがバトルする時、これがNEO進化クリーチャーなら、バトルのかわりにその２体をそれぞれの持ち主のマナゾーンに置いてもよい。', { type: 'NEOクリーチャー', power: '1000' }),
  hiyoku: c('ひよく', 'このカードを自分の手札から捨てる時、墓地に置くかわりに自分のNEOクリーチャー１体の下に置いてもよい。'),
  discard: spell('すてる', '自分の手札をすべて捨てる。'),
  minogami: c('みのがみ', ['G・ストライク', 'このクリーチャーを「G・ストライク」で相手に見せた時、自分の山札の上から１枚目を表向きにする。それが進化ではないレクスターズなら出してもよい。そうしたら、このクリーチャーをその上に置く。'], { type: 'スター進化クリーチャー' }),
  rex: c('れっくす', [], { race: 'レクスターズ' }),
  kiriko: c('きりこ', ['このタマシードが出た時、カードを１枚引く。', '自分のターン中にカードを引いた時、自分の山札の上から１枚目を見る。このターンの終わりまで、それを表向きにしてもよい。', '自分のターン中、自分の山札の一番上にある、表向きの進化クリーチャーを召喚してもよい。'], { type: 'タマシード', power: '' }),
  ushi: c('うしみつ', '自分のタマシードが出た時、そのタマシードから進化できるコスト４以下の進化クリーチャーを１体、自分の墓地からその上に置いてもよい。'),
  tama: c('たましー', ['シンカライズ：このタマシードがクリーチャーであるかのように、この上に進化クリーチャーを置いてもよい。', 'このタマシードが出た時、カードを１枚引く。'], { type: 'タマシード', power: '', race: 'レクスターズ', cost: '2' }),
  star: c('すたー', 'スター進化：レクスターズ１体の上に置く。', { type: 'スター進化クリーチャー', cost: '3', race: 'レクスターズ' }),
  oyaji: spell('おやじ', ['相手は、自分自身のマナゾーンからカードを２枚選んで墓地に置いてもよい。相手がそうしなければ、バトルゾーンにある相手のクリーチャーを１体破壊する。', 'O・ドライブ - 闇x１ と火x１:(この呪文を唱える時、自分のマナゾーンでさらに闇１枚と火１枚をタップしてもよい。そうした場合、次の能力を得る)', '相手は、このようにして墓地に置かれたカード１枚につき自分自身のシールドを１枚選び、墓地に置く。'], { civ: '闇/火', cost: '5' }),
  dragland: c('どらぐ', ['フォートE：ブレイブ・スピリット(このクリーチャーをバトルゾーンに出した時、ブレイブ・スピリットを自分でマナゾーンでタップしてこのクリーチャーを召喚していた場合、このクリーチャーは次の能力を得る)', 'パワーアタッカー+4000(攻撃中、このクリーチャーのパワーは+4000される)']),
  zuzu: c('ずず', 'このクリーチャーがバトルゾーンに出た時、相手の手札を見ないで１枚選び、捨てさせる。oB このクリーチャーがバトルゾーンに出た時、相手は自身のアンタップしているクリーチャーを２体選び、破壊する。'),
  zabaiku: c('ざばいく/ぶん', 'スピードアタッカー\n\n---\n\nぶん\n\n２\n\n呪文\n\n相手のパワー4000以下のクリーチャーを１体、破壊する。'),
  kodou: mk(
    { name: 'めざめ', type: '禁断の鼓動', power: '', cost: '4', civ: '火', abilities: ['このカードは、ゲーム開始時の５枚の手札に含める。', 'この鼓動は、封印を４つ付けてバトルゾーンに出す。', '禁断解放―この鼓動の封印がすべてなくなった時、クリーチャー側に裏返す。'] },
    { name: 'どきんだむ', type: '禁断クリーチャー', cost: '9', civ: '火', abilities: ['W・ブレイカー'] },
  ),
};
const T = { mana: c('まな', [], { civ: '光/水/闇/火/自然' }), weak: c('よわい', [], { power: '1000', cost: '1' }), strong: c('つよい', [], { power: '8000' }) };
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
const endTurn = (s: GameState) => settle(act(s, { type: 'END_TURN', player: s.activePlayer }));


const ids = (p: P, ...x: string[]) => (x.every((i) => p.candidates?.includes(i)) ? x : undefined);

const cast = (s: GameState, card: { id: string }, pick?: (p: P) => string[] | undefined) => play(s, card.id, {}, pick);
const onBoard = (s: GameState, p: PlayerId, card: { id: string }) => put(s, p, card.id, 'battle');
const zoneN = (s: GameState, p: PlayerId, z: 'shield' | 'mana' | 'battle' | 'hand' | 'deck') => s.players[p].zones[z].length;


describe('officialLastE', () => {
  it('手動が残らない', () => {
    for (const card of Object.values(C)) expect(JSON.stringify(card), card.name).not.toContain('"type":"manual"');
    for (const card of Object.values(C)) expect(manualLines(card), card.name).toEqual([]);
  });
  it('ツインパクトは2面になる', () => expect(C.zabaiku.twin?.name).toBe('ぶん'));
  it('ワーゲン：表向きのシールドがあると相手はプレイヤーしか攻撃できない', () => {
    const s = newGame();
    const a = onBoard(s, 0, T.strong);
    const b = onBoard(s, 1, T.weak);
    s.cards[b].tapped = true;
    const w = put(s, 1, C.wagen.id, 'shield');
    s.cards[w].faceUp = true;
    expect(attackTargets(s, reg, 0, a).map((t) => t.kind)).toEqual(['player']);
    const other = put(s, 1, T.weak.id, 'shield');
    const r = settle(act(s, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'player' } }), (p) => ids(p, other));
    expect([zone(r, w), zone(r, other)]).toEqual(['hand', 'shield']);
  });
  it('フューチャー：山札にある間だけ光が足される', () => {
    const s = newGame();
    const f = put(s, 0, C.future.id, 'deck');
    expect(def(s, reg, f).civilizations).toEqual(['water']);
    onBoard(s, 0, C.coak);
    new Ctx(s, reg).moveCard(put(s, 0, T.weak.id, 'hand'), 'deck');
    expect(def(structuredClone(s), reg, f).civilizations).toEqual(['water', 'light']);
  });
  it('リアリテル：選んだ文明をタップし、その呪文で選ばれない', () => {
    const s = newGame();
    const mineC = onBoard(s, 0, T.weak);
    const foe = onBoard(s, 1, T.strong);
    const r = cast(s, C.riarite, (p) => (p.kind === 'chooseMode' ? ['2'] : undefined)).s;
    expect([r.cards[mineC].tapped, r.cards[foe].tapped]).toEqual([true, true]);
  });
  it('ダスニゼス：召喚してバトルし、出したものを破壊する', () => {
    const s = newGame();
    const foe = onBoard(s, 1, T.strong);
    const z = top(s, 0, C.zz.id);
    const r = cast(s, C.zenis).s;
    expect([zone(r, z), zone(r, foe)]).toEqual(['graveyard', 'graveyard']);
  });
  it('ベルフェギウス：アンタップしないことを選べる', () => {
    let s = newGame();
    onBoard(s, 1, C.belphe);
    const a = onBoard(s, 0, T.weak);
    s.cards[a].tapped = true;
    s = settle(act(s, { type: 'END_TURN', player: 0 }));
    s = settle(act(s, { type: 'END_TURN', player: 1 }), undefined, false);
    expect(s.cards[a].tapped).toBe(true);
  });
  it('ナインエッジ：ドラゴンにクロスギアを出して付ける', () => {
    const s = newGame();
    const g = put(s, 0, C.gear.id, 'deck');
    const { s: r, iid } = cast(s, C.nine);
    expect(r.cards[g].equippedTo).toBe(iid);
  });
  it('イナズマ・カブト：クロスする時にマナから出て付く', () => {
    const s = newGame();
    const host = onBoard(s, 0, C.samurai);
    const g = onBoard(s, 0, C.gear);
    const k = put(s, 0, C.kabuto.id, 'mana');
    giveMana(s);
    const r = settle(act(s, { type: 'CROSS', player: 0, iid: g, target: host } as Action));
    expect([zone(r, k), r.cards[k].equippedTo]).toEqual(['battle', host]);
  });
  it('ウグイス：最初の呪文でマナに置く', () => {
    const s = newGame();
    onBoard(s, 0, C.ugu);
    const x = top(s, 0, T.weak.id);
    const r = cast(s, C.noop).s;
    expect(['mana', 'hand']).toContain(zone(r, x));
    expect(r.players[0].zones.mana.length).toBe(26);
  });
  it('ジ・エンデザーク：2体破壊して墓地から出る', () => {
    let s = newGame();
    const a = onBoard(s, 0, T.weak);
    const b = onBoard(s, 0, T.weak);
    const z = put(s, 0, C.zekka.id, 'graveyard');
    s = endTurn(endTurn(s));
    expect([zone(s, a), zone(s, b), zone(s, z)]).toEqual(['graveyard', 'graveyard', 'battle']);
  });
  it('アカシック・ゼット：相手の出た時を自分も使う', () => {
    const s = newGame();
    onBoard(s, 1, C.akashic);
    const before = zoneN(s, 1, 'hand');
    const r = cast(s, C.drawer).s;
    expect(r.players[1].zones.hand.length).toBe(before + 1);
  });
  it('ザビ・リゲル：呪文で破壊されると相手も1体破壊する', () => {
    const s = newGame();
    onBoard(s, 1, C.zabi);
    const al = onBoard(s, 1, C.alien);
    const mineC = onBoard(s, 0, T.weak);
    const r = cast(s, C.kill, (p) => ids(p, al)).s;
    expect([zone(r, al), zone(r, mineC)]).toEqual(['graveyard', 'graveyard']);
  });
  it('ブーメラン：バトルに勝つと手札に戻る', () => {
    const s = newGame();
    const a = onBoard(s, 0, T.weak);
    const b = onBoard(s, 1, T.weak);
    s.cards[b].tapped = true;
    const { s: r, iid } = cast(s, C.boomerang);
    const after = settle(act(r, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'creature', iid: b } }));
    expect(zone(after, iid)).toBe('hand');
  });
  it('ディス・アル・マーズ／ポセイドン：q能力で相手のシールドを山札の下へ', () => {
    const s = newGame();
    onBoard(s, 0, C.posei);
    onBoard(s, 0, C.disar);
    const sh = put(s, 1, T.weak.id, 'shield');
    const m = put(s, 0, T.mana.id, 'hand');
    s.phase = 'charge';
    const r = settle(act(s, { type: 'CHARGE_MANA', player: 0, iid: m } as unknown as Action), (p) => ids(p, sh));
    expect(zone(r, sh)).toBe('deck');
    expect(r.players[1].zones.shield.length).toBe(1);
  });
  it('ベジタバッタ：バトルのかわりにマナへ', () => {
    const s = newGame();
    const v = onBoard(s, 0, C.batta);
    const under = put(s, 0, T.weak.id, 'hand');
    s.cards[v].under = [under];
    s.players[0].zones.hand = s.players[0].zones.hand.filter((x) => x !== under);
    const foe = onBoard(s, 1, T.strong);
    s.cards[foe].tapped = true;
    const r = settle(act(s, { type: 'ATTACK', player: 0, attacker: v, target: { kind: 'creature', iid: foe } }));
    expect([zone(r, v), zone(r, foe)]).toEqual(['mana', 'mana']);
  });
  it('ヒヨク：捨てる時にNEOの下へ', () => {
    const s = newGame();
    const neo = onBoard(s, 0, C.batta);
    const h = put(s, 0, C.hiyoku.id, 'hand');
    const r = cast(s, C.discard).s;
    expect(r.cards[neo].under).toContain(h);
  });
  it('ウシミツ：タマシードの上に墓地から進化する', () => {
    const s = newGame();
    onBoard(s, 0, C.ushi);
    const st = put(s, 0, C.star.id, 'graveyard');
    const { s: r, iid } = cast(s, C.tama);
    expect(zone(r, st)).toBe('battle');
    expect(r.cards[st].under).toContain(iid);
  });
  it('キリコ：引いた時に山札の上を表向きにし、進化なら召喚できる', () => {
    const s = newGame();
    const st = top(s, 0, C.star.id);
    top(s, 0, T.weak.id);
    const r = cast(s, C.kiriko).s;
    expect(r.cards[st].shownTurn).toBe(r.turn);
    expect(canSummonFromZone(r, reg, 0, st)).toBe(true);
  });
  it('雷親父：マナを墓地に置かれたら追加支払いでシールドも', () => {
    const s = newGame();
    giveMana(s, 2, 1);
    put(s, 1, T.weak.id, 'shield');
    put(s, 1, T.weak.id, 'shield');
    const r = cast(s, C.oyaji).s;
    expect([r.players[1].zones.mana.length, r.players[1].zones.shield.length]).toEqual([0, 0]);
  });
  it('禁断の鼓動：手札に含め、出す時に封印4つ', () => {
    const g = createGame({ players: [{ name: 'A', deck: [C.kodou.id, ...filler] }, { name: 'B', deck: filler }], seed: 1, firstPlayer: 0 }, reg);
    const k = g.players[0].zones.hand.find((x) => g.cards[x].cardId === C.kodou.id)!;
    expect(g.players[0].zones.hand.length).toBe(5);
    g.phase = 'main';
    giveMana(g);
    const r = settle(act(g, { type: 'PLAY_CARD', player: 0, iid: k }));
    expect([zone(r, k), r.cards[k].seals?.length]).toEqual(['battle', 4]);
  });
});
