import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { power, tapAbilitySources } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// officialHardF.ts の文

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { name: string; abilities: string[]; civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (f: F) => ({ ...base, name: f.name, race: f.race ?? 'テスト', civilization: f.civ ?? '闇', type: f.type ?? 'クリーチャー', power: f.power ?? '1000', cost: f.cost ?? '1', abilities: f.abilities });
let no = 0;
const c = (name: string, ability: string | string[], o: Partial<F> = {}) =>
  convertOfficialCard({ id: `hf-${no++}`, detailUrl: '', faces: [face({ name, abilities: [ability].flat(), ...o })] } as never);
const spell = (name: string, ability: string | string[], o: Partial<F> = {}) => c(name, ability, { type: '呪文', power: '', ...o });

const C = {
  danzai: spell('だんざい', '相手のクリーチャーを２体まで選ぶ。選んだクリーチャー１体につき、相手のシールドを１つ選ぶ。相手はそのクリーチャーを表向きのまま、選ばれたシールドの上に置く。'),
  shinobi: c('つちぐも', 'このクリーチャーをバトルゾーンに出した時、自分の山札を見る。その中からシノビを３体まで選び、相手に見せてもよい。相手に見せた後、そのうちの１体を相手に見せずに手札に加え、残りを山札に戻してシャッフルする。'),
  spergia: c('すぺるぎあ', 'このクリーチャーが攻撃する時、自分の山札の上から３枚を表向きにする。その中に呪文があれば、バトルゾーンにある相手のクリーチャーを１体選んで持ち主の手札に戻し、その後、表向きにした呪文のうち１枚を自分の手札に加えてもよい。表向きにした３枚の中にクロスギアがあれば、カードを１枚相手のマナゾーンから選んで持ち主の手札に戻し、その後、表向きにしたクロスギアのうち１枚を自分の手札に加えてもよい。その後、残りのカードを好きな順序で自分の山札の一番上に置く。'),
  soul: c('そうる', 'このクリーチャーが破壊される時、ファイアー・バード１体とアース・ドラゴン１体を自分のマナゾーンから自分の墓地に置いてもよい。そうした場合、このクリーチャーは墓地に置かれるかわりにバトルゾーンにとどまる。'),
  jaba: c('じゃばば', ['このクリーチャーが墓地に置かれた時、それが墓地に置かれる直前に進化クリーチャーだったら、このカードをバトルゾーンに戻す。'], { type: 'NEOクリーチャー' }),
  quark: c('くおーく', 'このクリーチャーがリンクしている時、自分のターンの終わりに、そのターン自分が手札に加えたシールド１枚につきカードを１枚引いてもよい。'),
  zephis: c('ぜふぃす', 'このクリーチャーが出た時、自分の山札を見る。その中から、バトルゾーンに出ているゴッドとリンクできるゴッドを１体選び、バトルゾーンに出してそのゴッドとリンクさせてもよい。その後、山札をシャッフルする。'),
  saber: c('さーべる', 'このクリーチャーで攻撃するかわりに、タップしてバトルゾーンにあるクリーチャー１体の t 能力を使ってもよい。'),
  brand: c('ぶらんど', ['スター進化：レクスターズまたは火のクリーチャー１体の上に置く。', 'このクリーチャーを、コストを３少なくし、さらに、このターン自分の他の火のクリーチャーを召喚していれば、追加で３少なくして召喚してもよい。そうしたら、このターンこのクリーチャーが攻撃する時、その攻撃の後でこのクリーチャーを破壊する。ただし、コストは０以下にはならない。'], { civ: '火', cost: '10', type: 'スター進化クリーチャー' }),
  suzaku: c('すざーく', ['スター進化：レクスターズまたは闇のクリーチャー１体の上に置く。', '自分の、手札、シールド、クリーチャー、タマシードを、最大１つずつ選び、墓地に置いてもよい。こうして選んだ数だけ、このクリーチャーの召喚コストを１少なくする。'], { cost: '3', type: 'スター進化クリーチャー' }),
  monarch: c('のわーる', '自分がゲームに負ける時または相手が勝つ時、自分のシールドが１つもなければ、かわりに自分の進化ではないクリーチャーを２体破壊する。'),
  jiisan: c('じーさん', '相手の攻撃クリーチャーによって、相手がゲームに勝つ時、かわりに自分はこのクリーチャーを破壊して「ターンをもう一回、やらせてくれ?！」と言ってもよい。そうしたら、相手はゲームに勝たず、クリーチャーはこのターン攻撃できず、次の自分のターンの終わりに自分はゲームに負ける。'),
  nemesis: c('ねめす', '各ターン、自分のシールドがはじめてブレイクされる時、かわりに自分の山札の上から１枚目を裏向きのまま、新しいシールドとして自分のシールドゾーンに置いてもよい。'),
  kindan: c('きんだん', 'このカードは、ゲーム開始時の５枚の手札に含める。'),
  dondon: spell('どんどん', 'バトルゾーンにある自分のクリーチャーを１体、タップする。次の自分のターンのはじめまで、相手のクリーチャーが攻撃するたび、そのクリーチャーは可能であればこのようにしてタップしたクリーチャーを攻撃する。このようにしてタップしたクリーチャーが水または闇のクリーチャーであれば、カードを１枚引いてもよい'),
  gotts: spell('ごっつぁん', '相手のクリーチャーが攻撃する時、バトルゾーンに自分の《横綱義留の富士》があれば、このカードを自分の手札から捨ててもよい。そうした場合、攻撃を中止し、そのターン《横綱義留の富士》のパワーは+3000され、攻撃していたクリーチャーとバトルする'),
  eichi: spell('えいち', '相手のエレメントを１つ選び、破壊する。その後、その相手は山札の上から１枚目をシールド化する。その相手は、この呪文を、コストを支払わずに唱えてもよい'),
  akashic: c('あかしっく', '各ターンはじめて、相手が呪文を唱えた時、その呪文を相手の墓地からコストを支払わずに唱えてもよい。そうしたら、呪文を唱えた後、墓地のかわりに相手の山札の下に置く。'),
  oyaji: spell('おやじ', 'O・ドライブ - 闇x１ と火x１:(この呪文を唱える時、自分のマナゾーンでさらに闇１枚と火１枚をタップしてもよい。そうした場合、次の能力を得る)\n\n相手は、このようにして墓地に置かれたカード１枚につき自分自身のシールドを１枚選び、墓地に置く。'),
  mirada: c('みらだ', '自分の他のオーラをクリーチャーに付けた時、このオーラを、これが付いているクリーチャーからそのクリーチャーに付けてもよい。', { type: 'オレガ・オーラ', power: '' }),
  gaiaru: c('がいある', 'このクリーチャーが相手のシールドをブレイクする時、相手はかわりにそのシールドを見せる。その中のカード１枚よりコストが小さいサイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出してもよい。その後、このクリーチャーはそのシールドをブレイクする。 （ゲーム開始時、サイキック・クリーチャーは山札には含めず、自身の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す）'),
  sidia: c('しでぃあ', 'このクリーチャーが攻撃する時、自分のシールド１つに重ねた表向きのカードを好きな枚数、コストを支払わずに使ってもよい。'),
  rasa: c('らーさ', 'このクリーチャーをバトルゾーンに出した時、次の自分のターンの終わりまで、バトルゾーンにある自分の「ホーリー・フィールド」を持つクリーチャーはすべて能力を持つ。'),
  holy: c('ほーりー', 'ホーリー・フィールド（自分のシールドの数が相手以上であれば、このクリーチャーは次の能力を得る） パワーアタッカー+4000'),
  kiriko: c('きりこ', ['自分のターン中にカードを引いた時、自分の山札の上から１枚目を見る。このターンの終わりまで、それを表向きにしてもよい。', '自分のターン中、自分の山札の一番上にある、表向きの進化クリーチャーを召喚してもよい。']),
  grander: c('ぐらんだー', ['フォートE：ブレイブ・スピリット(このクリーチャーをバトルゾーンに出した時、ブレイブ・スピリットを自分でマナゾーンでタップしてこのクリーチャーを召喚していた場合、このクリーチャーは次の能力を得る)', 'パワーアタッカー+4000(攻撃中、このクリーチャーのパワーは+4000される)']),
  zasha: c('ざしゃっく', '進化-自分のアーマード・ドラゴン１体の上に置く。  クルー・ブレイカー-アーマード・ドラゴン（各ターン、このクリーチャーがはじめてシールドをブレイクしたとき、バトルゾーンにある自分の他のアーマード・ドラゴン１体につき、さらにシールドをもう１枚ブレイクする）', { type: '進化クリーチャー' }),
  zabaiku: c('ざば/ぶん', ['スピードアタッカー\n\n---\n\nぶん\n\n２\n\n呪文', '相手のパワー4000以下のクリーチャーを１体、破壊する。']),
};
const kodo = convertOfficialCard({ id: 'hf-kodo', detailUrl: '', faces: [face({ name: '禁断の刻', type: '禁断の鼓動', power: '', civ: '火', abilities: ['このカードは、ゲーム開始時の５枚の手札に含める。', 'この鼓動は、封印を４つ付けてバトルゾーンに出す。'] }), face({ name: '禁断側', type: '禁断クリーチャー', civ: '火', power: '9999', abilities: [] })] } as never);
const gHead = c('あたま', '左G・リンク', { race: 'ゴッド' });
const gTail = c('しっぽ', '右G・リンク', { race: 'ゴッド' });
const T = {
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  body: c('からだ', [], { power: '3000' }),
  water: c('みず', [], { civ: '水' }),
  big: c('おおきい', [], { power: '9000', cost: '7' }),
  fuji: c('横綱 義留の富士', [], { power: '2000' }),
  bird: c('とり', [], { race: 'ファイアー・バード' }),
  dragon: c('りゅう', [], { race: 'アース・ドラゴン' }),
  fire: c('ひ', [], { civ: '火' }),
  draw: spell('どろー', 'カードを１枚引く。', { civ: '水' }),
  psychic: c('さいき', [], { type: 'サイキック・クリーチャー', cost: '3' }),
  evo: c('しんか', [], { type: '進化クリーチャー' }),
  shinobi: c('しのび', [], { race: 'シノビ' }),
  aura: c('おーら', [], { type: 'オレガ・オーラ', power: '' }),
  tapper: c('たっぱー', ['このクリーチャーで攻撃するかわりに、タップして次の能力を使ってもよい。', 'カードを１枚引く。']),
};
const REG = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), kodo, gHead, gTail]);

const filler = Array.from({ length: 40 }, () => T.body.id);
function put(s: GameState, player: PlayerId, cardId: string, zone: ZoneName): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  new Ctx(s, REG).moveCard(iid, zone);
  s.cards[iid].enteredTurn = 0;
  return iid;
}
const top = (s: GameState, player: PlayerId, cardId: string) => {
  const iid = put(s, player, cardId, 'hand');
  new Ctx(s, REG).moveCard(iid, 'deck');
  return iid;
};
function raw(s: GameState, a: Action): GameState {
  const r = applyAction(s, a, REG);
  if (r.error) throw new Error(r.error);
  return r.state;
}
type P = { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number; prompt?: string };
type Pick_ = (p: P) => string[] | undefined;
function settle(s: GameState, pick?: Pick_): GameState {
  for (let i = 0; i < 40 && s.pending; i++) {
    const p = s.pending as P;
    const chosen = pick?.(p);
    if (p.kind === 'selectCards') s = raw(s, { type: 'RESPOND', player: p.player, selected: chosen ?? (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) } as Action);
    else if (p.kind === 'chooseMode') s = raw(s, { type: 'RESPOND', player: p.player, selected: chosen ?? ['0'] } as Action);
    else if (p.kind === 'block') s = raw(s, { type: 'RESPOND', player: p.player, selected: [] } as Action);
    else s = raw(s, { type: 'RESPOND', player: p.player, accept: true } as Action);
  }
  return s;
}
const act = (s: GameState, a: Action, pick?: Pick_) => settle(raw(s, a), pick);
const newGame = () => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, REG);
  s.phase = 'main';
  for (const p of [0, 1] as PlayerId[]) {
    for (const x of [...s.players[p].zones.hand]) new Ctx(s, REG).moveCard(x, 'deck');
    for (const x of [...s.players[p].zones.shield]) new Ctx(s, REG).moveCard(x, 'deck');
  }
  return s;
};
function play(s: GameState, card: { id: string }, pick?: Pick_): { s: GameState; iid: string } {
  for (const m of [T.fire, T.water, ...Array.from({ length: 12 }, () => T.mana)]) s.cards[put(s, s.activePlayer, m.id, 'mana')].tapped = false;
  const iid = put(s, s.activePlayer, card.id, 'hand');
  return { s: act(s, { type: 'PLAY_CARD', player: s.activePlayer, iid } as Action, pick), iid };
}
const attack = (s: GameState, attacker: string, pick?: Pick_) => act(s, { type: 'ATTACK', player: s.cards[attacker].owner, attacker, target: { kind: 'player' } } as Action, pick);
const zone = (s: GameState, iid: string) => s.cards[iid].zone;

describe('officialHardF', () => {
  it('手動が残らない', () => {
    for (const card of [...Object.values(C), T.tapper]) {
      expect(JSON.stringify(card), card.name).not.toContain('"type":"manual"');
      expect(card.support, card.name).toBe('full');
    }
    expect(C.zabaiku.twin?.name).toBe('ぶん');
  });
  it('断罪：クリーチャーがシールドの上に置かれる', () => {
    const s = newGame();
    const foe = put(s, 1, T.body.id, 'battle');
    const sh = put(s, 1, T.body.id, 'shield');
    const r = play(s, C.danzai).s;
    expect(zone(r, foe)).toBe('shield');
    expect(r.cards[foe].faceUp).toBe(true);
    expect([r.cards[foe].under, r.cards[sh].under].flat().length).toBe(1);
  });
  it('土隠雲：シノビを手札に加える', () => {
    const s = newGame();
    const x = top(s, 0, T.shinobi.id);
    expect(zone(play(s, C.shinobi).s, x)).toBe('hand');
  });
  it('スペルギア：呪文があれば戻して加える', () => {
    const s = newGame();
    const a = put(s, 0, C.spergia.id, 'battle');
    const foe = put(s, 1, T.body.id, 'battle');
    put(s, 1, T.body.id, 'shield');
    const d = top(s, 0, T.draw.id);
    const r = attack(s, a);
    expect(zone(r, foe)).toBe('hand');
    expect(zone(r, d)).toBe('hand');
  });
  it('ソウルガルダス：マナ2枚を墓地に置いてとどまる', () => {
    const s = newGame();
    const x = put(s, 0, C.soul.id, 'battle');
    const b = put(s, 0, T.bird.id, 'mana');
    const d = put(s, 0, T.dragon.id, 'mana');
    const ctx = new Ctx(s, REG);
    s.queue.push({ kind: 'leave', iid: x, to: 'graveyard', cause: 'destroy' });
    ctx.run();
    const r = settle(s);
    expect([zone(r, x), zone(r, b), zone(r, d)]).toEqual(['battle', 'graveyard', 'graveyard']);
  });
  it('ジャババ：進化クリーチャーで墓地に置かれたら戻る', () => {
    const s = newGame();
    const x = put(s, 0, C.jaba.id, 'battle');
    const u = put(s, 0, T.body.id, 'hand');
    s.players[0].zones.hand.pop();
    s.cards[u].zone = 'battle';
    s.cards[x].under = [u];
    const ctx = new Ctx(s, REG);
    s.queue.push({ kind: 'leave', iid: x, to: 'graveyard', cause: 'destroy' });
    ctx.run();
    expect(zone(settle(s), x)).toBe('battle');
  });
  it('サーベルフィーリ：相手のクリーチャーのタップ能力も使える', () => {
    const s = newGame();
    const a = put(s, 0, C.saber.id, 'battle');
    const t = put(s, 1, T.tapper.id, 'battle');
    expect(tapAbilitySources(s, REG, 0, a)).toEqual([t]);
    const hand = s.players[0].zones.hand.length;
    const r = act(s, { type: 'TAP_ABILITY', player: 0, iid: a, via: t } as never);
    expect(r.players[0].zones.hand.length).toBe(hand + 1);
  });
  it('ブランド：安く召喚できて、攻撃の後に破壊される', () => {
    const s = newGame();
    const { s: r, iid } = (() => {
      const x = put(s, 0, C.brand.id, 'hand');
      const base = put(s, 0, T.fire.id, 'battle');
      for (let i = 0; i < 7; i++) s.cards[put(s, 0, T.fire.id, 'mana')].tapped = false;
      return { s: act(s, { type: 'PLAY_CARD', player: 0, iid: x, alt: 0, evolveOn: base } as never), iid: x };
    })();
    expect(zone(r, iid)).toBe('battle');
    put(r, 1, T.body.id, 'shield');
    expect(zone(attack(r, iid), iid)).toBe('graveyard');
  });
  it('テラ・スザーク：墓地に置いた数だけ少なく', () => {
    const s = newGame();
    const x = put(s, 0, C.suzaku.id, 'hand');
    const h = put(s, 0, T.body.id, 'hand');
    const sh = put(s, 0, T.body.id, 'shield');
    s.cards[put(s, 0, T.body.id, 'mana')].tapped = false;
    const base = put(s, 0, T.body.id, 'battle');
    const r = act(s, { type: 'PLAY_CARD', player: 0, iid: x, alt: 1, evolveOn: base } as never);
    expect([zone(r, x), zone(r, h), zone(r, sh)]).toEqual(['battle', 'graveyard', 'graveyard']);
  });
  it('ノワールモナーク：負けるかわりに2体破壊', () => {
    const s = newGame();
    const m = put(s, 1, C.monarch.id, 'battle');
    const b = put(s, 1, T.body.id, 'battle');
    const a = put(s, 0, T.body.id, 'battle');
    const r = attack(s, a);
    expect(r.gameOverReason).toBeNull();
    expect([zone(r, m), zone(r, b)]).toEqual(['graveyard', 'graveyard']);
  });
  it('じーさん：いったん負けず、次の自分のターンの終わりに負ける', () => {
    const s = newGame();
    const j = put(s, 1, C.jiisan.id, 'battle');
    const a = put(s, 0, T.body.id, 'battle');
    let r = attack(s, a);
    expect(r.gameOverReason).toBeNull();
    expect(zone(r, j)).toBe('graveyard');
    r = act(r, { type: 'END_TURN', player: 0 } as never);
    r = act(r, { type: 'END_TURN', player: 1 } as never);
    expect(r.winner).toBe(0);
  });
  it('ネメス・テーベ：ブレイクのかわりにシールドを足す', () => {
    const s = newGame();
    put(s, 1, C.nemesis.id, 'battle');
    const sh = put(s, 1, T.body.id, 'shield');
    const a = put(s, 0, T.body.id, 'battle');
    const r = attack(s, a);
    expect(zone(r, sh)).toBe('shield');
    expect(r.players[1].zones.shield.length).toBe(2);
  });
  it('禁断：最初の手札に含む', () => {
    const deck = [C.kindan.id, ...Array.from({ length: 39 }, () => T.body.id)];
    for (const seed of [1, 2, 3]) {
      const s = createGame({ players: [{ name: 'A', deck }, { name: 'B', deck }], seed, firstPlayer: 0 }, REG);
      for (const p of s.players) {
        expect(p.zones.hand.some((x) => s.cards[x].cardId === C.kindan.id)).toBe(true);
        expect(p.zones.hand.length).toBe(5);
      }
    }
  });
  it('禁断の鼓動：最初の手札にあり、使うと封印4つで出る', () => {
    const deck = [kodo.id, ...filler.slice(1)];
    const g = createGame({ players: [{ name: 'A', deck }, { name: 'B', deck }], seed: 2, firstPlayer: 0 }, REG);
    expect(g.players[0].zones.battle).toEqual([]);
    expect(g.players[0].zones.hand.some((x) => g.cards[x].cardId === kodo.id)).toBe(true);
    const { s: r, iid } = play(newGame(), kodo);
    expect([zone(r, iid), r.cards[iid].seals?.length]).toEqual(['battle', 4]);
  });
  it('ざしゃっく：はじめてのブレイクだけ追加', () => {
    expect(JSON.stringify(C.zasha.statics)).toContain('selfNotBrokeThisTurn');
  });
  it('クォーク：手札に加えたシールドの数だけ引く', () => {
    const s = newGame();
    const q = put(s, 0, C.quark.id, 'battle');
    const sh = put(s, 0, T.body.id, 'shield');
    new Ctx(s, REG).moveCard(sh, 'hand');
    s.queue.push({ kind: 'effect', controller: 0, source: q, effect: { type: 'drawPerShieldTaken' } } as never);
    new Ctx(s, REG).run();
    const n = s.players[0].zones.hand.length;
    expect(settle(s).players[0].zones.hand.length).toBe(n + 1);
  });
  it('ゼフィス：山札のゴッドをリンクして出す', () => {
    const s = newGame();
    const h = put(s, 0, gHead.id, 'battle');
    const x = put(s, 0, gTail.id, 'deck');
    const r = play(s, C.zephis).s;
    expect([zone(r, x), r.cards[h].godLinks]).toEqual(['battle', [x]]);
  });
  it('ドンドン：タップしたクリーチャーしか攻撃できない', () => {
    const s = newGame();
    const w = put(s, 0, T.water.id, 'battle');
    const r = play(s, C.dondon).s;
    expect(r.cards[w].tapped).toBe(true);
    expect(r.players[0].zones.hand.length).toBe(1);
  });
  it('ごっつぁん：攻撃を中止してバトルする', () => {
    const s = newGame();
    const fuji = put(s, 1, T.fuji.id, 'battle');
    const g = put(s, 1, C.gotts.id, 'hand');
    const sh = put(s, 1, T.body.id, 'shield');
    const a = put(s, 0, T.body.id, 'battle');
    const r = attack(s, a);
    expect([zone(r, g), zone(r, a), zone(r, fuji), zone(r, sh)]).toEqual(['graveyard', 'graveyard', 'battle', 'shield']);
  });
  it('英知の防壁：相手もシールドを足して唱え返せる', () => {
    const s = newGame();
    const mine = put(s, 0, T.body.id, 'battle');
    const foe = put(s, 1, T.body.id, 'battle');
    const r = play(s, C.eichi).s;
    expect([zone(r, foe), zone(r, mine)]).toEqual(['graveyard', 'graveyard']);
    expect([r.players[0].zones.shield.length, r.players[1].zones.shield.length]).toEqual([1, 1]);
  });
  it('アカシック・ゼット：相手の呪文を唱えて山札の下へ', () => {
    const s = newGame();
    put(s, 1, C.akashic.id, 'battle');
    const hand = s.players[1].zones.hand.length;
    const { s: r, iid } = play(s, T.draw);
    expect(r.players[1].zones.hand.length).toBe(hand + 1);
    expect(r.players[0].zones.deck[0]).toBe(iid);
  });
  it('雷親父：マナから置いた数だけシールドを墓地へ', () => {
    const s = newGame();
    const m = [put(s, 1, T.body.id, 'mana'), put(s, 1, T.body.id, 'mana')];
    put(s, 1, T.body.id, 'shield');
    put(s, 1, T.body.id, 'shield');
    put(s, 1, T.body.id, 'shield');
    const ctx = new Ctx(s, REG);
    for (const x of m) ctx.moveCard(x, 'graveyard');
    s.lastChosen = m;
    s.queue.push({ kind: 'effect', controller: 0, source: put(s, 0, C.oyaji.id, 'hand'), effect: { type: 'foeShieldPerBuried' } } as never);
    ctx.run();
    expect(settle(s).players[1].zones.shield.length).toBe(1);
  });
  it('雷親父：O・ドライブの支払いは任意', () => {
    expect(JSON.stringify(C.oyaji.abilities)).toContain('payMana');
  });
  it('ミラダゲンム：新しく付けたクリーチャーへ移る', () => {
    const s = newGame();
    const a = put(s, 0, T.body.id, 'battle');
    const b = put(s, 0, T.body.id, 'battle');
    const m = put(s, 0, C.mirada.id, 'battle');
    s.cards[m].equippedTo = a;
    const r = play(s, T.aura, (p) => (p.kind === 'selectCards' ? [b] : undefined)).s;
    expect(r.cards[m].equippedTo).toBe(b);
  });
  it('ガイアール・ゼロ：シールドより小さいサイキックを出す', () => {
    const s = newGame();
    const a = put(s, 0, C.gaiaru.id, 'battle');
    const sh = put(s, 1, T.big.id, 'shield');
    const x = put(s, 0, T.psychic.id, 'hyperspatial');
    const r = attack(s, a);
    expect([zone(r, x), zone(r, sh)]).toEqual(['battle', 'hand']);
  });
  it('オヴ・シディア：シールドに重ねた表向きの呪文を使う', () => {
    const s = newGame();
    const a = put(s, 0, C.sidia.id, 'battle');
    put(s, 1, T.body.id, 'shield');
    const sh = put(s, 0, T.draw.id, 'shield');
    s.cards[sh].faceUp = true;
    const hand = s.players[0].zones.hand.length;
    const r = attack(s, a);
    expect(zone(r, sh)).toBe('graveyard');
    expect(r.players[0].zones.hand.length).toBe(hand + 1);
  });
  it('ラーサ：シールドが少なくてもホーリー・フィールドが使える', () => {
    const s = newGame();
    const h = put(s, 0, C.holy.id, 'battle');
    put(s, 1, T.body.id, 'shield');
    const foe = put(s, 1, T.body.id, 'battle');
    s.cards[foe].tapped = true;
    const r = play(s, C.rasa).s;
    r.combat = { attacker: h, attackingPlayer: 0, target: { kind: 'creature', iid: foe } } as never;
    expect(power(r, REG, h)).toBe(5000);
  });
  it('キリコ：引いたら山札の上を表向きにして召喚できる', () => {
    const s = newGame();
    put(s, 0, C.kiriko.id, 'battle');
    const base = put(s, 0, T.body.id, 'battle');
    top(s, 0, T.body.id);
    const e = top(s, 0, T.evo.id);
    s.players[0].zones.deck.splice(-2, 2, ...s.players[0].zones.deck.slice(-2).reverse());
    let r = play(s, T.draw).s;
    expect(r.cards[e].faceUp).toBe(true);
    r = act(r, { type: 'PLAY_CARD', player: 0, iid: e, evolveOn: base } as never);
    expect(zone(r, e)).toBe('battle');
  });
  it('フォートE：種族を支払っていればパワーアタッカー', () => {
    expect(JSON.stringify(C.grander.statics)).toContain('paidWithRace');
    expect(JSON.stringify(C.zasha)).toContain('breakerBonus');
  });
});
