import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { altPlaysOf, attackTargets, breakerCount, canAttackWith, canPlay, canPlayAlt, effectiveCost, keywords, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 例文27：手動だった39文（linePatterns.ts）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { name: string; abilities: string[]; civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (f: F) => ({ ...base, name: f.name, race: f.race ?? 'テスト', civilization: f.civ ?? '闇', type: f.type ?? 'クリーチャー', power: f.power ?? '1000', cost: f.cost ?? '1', abilities: f.abilities });
let no = 0;
const mk = (...faces: F[]) => convertOfficialCard({ id: `s27-${no++}`, detailUrl: '', faces: faces.map(face) } as never);
const spell = (name: string, text: string, o: Partial<F> = {}) => mk({ name, abilities: [text], type: '呪文', power: '', ...o });

const STP = '{STP} S・トリガー・プラス（このカードを自分のシールドゾーンから手札に加える時、コストを支払わずにすぐ実行してもよい。それが相手のターンで、そのターン中に自分のシールドが２つ以上ブレイクされていれば、このカードに {x+} 能力を与える）';
const dark3 = '自分の闇の、クリーチャーまたはタマシードが合計３つ以上あれば、';

const C = {
  starfes: mk({ name: 'スタルフェシー', civ: '無色', cost: '10', power: '12321', race: 'ゼニス・セレス', abilities: ['D・D・D：自分のマナゾーンにある裏向きのカードを３枚タップする（自分のクリーチャーが攻撃する時、このカードを、自分のマナゾーンにある裏向きのカードを３枚タップして、自分の手札から実行してもよい）', 'T・ブレイカー', 'このクリーチャーは、出たターンに相手プレイヤーを攻撃できる。', 'このクリーチャーが出た時、自分のマナゾーンにあるカードを３枚まで裏向きにする。', 'このクリーチャーが攻撃する時、自分のマナゾーンにある裏向きのカードの枚数以下のコストを持つ相手のクリーチャーをすべて、持ち主のマナゾーンに裏向きで置く。'] }),
  daidara: mk({ name: 'ダイダラ', civ: '闇/自然', cost: '21', power: '25000', race: 'ジャイアント・ドラゴン/ヴェールアビス', abilities: ['シンパシー：自分の墓地またはマナゾーンにあるカード', 'ワールド・ブレイカー', 'このクリーチャーが出た時、相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーを－25000する。', 'カードは相手の墓地またはマナゾーンを離れず、呪文は相手の墓地またはマナゾーンから唱えられない。', 'このクリーチャーが攻撃する時または破壊された時、コストの合計が20以下になるように、クリーチャーを３体まで、自分の墓地またはマナゾーンから出す。'] }),
  nagu: mk({ name: 'ナグリアイ', civ: '水/闇', cost: '3', power: '5000', abilities: ['ブロッカー', 'カードを１枚以上自分の山札から墓地に置いた時、その中から１枚を墓地から手札に戻してもよい。'] }),
  flame: mk({ name: 'フレイム', civ: '闇/火', cost: '5', power: '4000', abilities: [STP, '{x+} このクリーチャーが出た時、このターン、相手のクリーチャーは可能なら攻撃する。このターン、相手のクリーチャーが攻撃する時、相手は自身のアンタップしているクリーチャーを１体選んで破壊する。', 'このクリーチャーが攻撃する時、このターン、自分のクリーチャー１体に「スピードアタッカー」を与え、そのクリーチャーの最初の攻撃の終わりにアンタップする。'] }),
  hane: mk({ name: 'ハネ', cost: '7', power: '9000', race: 'アビスロイヤル', abilities: ['W・ブレイカー', 'このクリーチャーが出た時、または自分の手札から捨てられた時、このターン、相手のクリーチャーすべてのパワーを－2000する。（パワーが０以下のクリーチャーは破壊される）', '自分の墓地にあるアビス・クリーチャーすべてに「ナイトラッシュ [dd04] 」を与える。（「ナイトラッシュ」を持つクリーチャーを [dd04] 支払って自分の墓地から召喚してもよい。そうしたら、このターン、そのクリーチャーはプレイヤーを攻撃でき、このターンの終わりに山札の下に置かれる）'] }),
  mondo: mk(
    { name: 'モンド', civ: '水', cost: '5', power: '5000', abilities: ['ブロッカー', 'ジャストダイバー（このクリーチャーが出た時、次の自分のターンのはじめまで、このクリーチャーは相手に選ばれず、攻撃されない）', 'このクリーチャーが出た時、相手のエレメントを１つ選ぶ。相手はそれを山札の上か下に置く。'] },
    { name: 'ユメノアト', civ: '水', cost: '6', type: '呪文', power: '', abilities: ['S・トリガー', '相手のコスト３以下のクリーチャーをすべて、持ち主の手札に戻す。', 'このカードを出す。'] },
  ),
  goldran: mk({ name: 'ゴルドラン', civ: '光', cost: '11', power: '11000', abilities: ['このクリーチャーの召喚コストを、自分の墓地にあるコストが異なるクリーチャー１体につき２少なくする。ただしコストは０以下にならない。', 'W・ブレイカー', 'このクリーチャーが出た時、相手は自分のシールドを２つ選ぶ。それらを墓地に置き、こうして墓地に置いたクリーチャーをすべて出す。', '自分のターンの終わりに、自分の山札の上から２枚をシールド化してもよい。'] }),
  utagoe: mk({ name: 'ウタゴエ', civ: '水/闇', cost: '5', power: '7000', abilities: ['ナイトラッシュ [wd04] （このクリーチャーを [wd04] 支払って自分の墓地から召喚してもよい。そうしたら、このターン、このクリーチャーはプレイヤーを攻撃でき、このターンの終わりに山札の下に置かれる）', 'ジャストダイバー', 'スレイヤー', 'W・ブレイカー', 'このクリーチャーが出た時または攻撃する時、カードの名前を１つ選び、自分の山札の上から４枚を表向きにしてもよい。その中から選んだ名前を持つカードをすべて手札に加え、残りを墓地に置く。'] }),
  yonk: mk({ name: 'ヨンク', civ: '光', cost: '5', power: '7500', abilities: ['ブロッカー', 'W・ブレイカー', 'このクリーチャーが出た時または攻撃する時、自分の山札の上から２枚を見てもよい。その中から１枚をシールド化し、もう１枚を手札に加える。', '自分が「S・トリガー」を持つカードを実行した時、このクリーチャーをアンタップし、次の自分のターンのはじめまで、このクリーチャーは離れない。'] }),
  nahvi: mk({ name: 'ナーヴィ', cost: '5', power: '7000', race: 'アビスロイヤル/アビス・コマンド', abilities: ['ブロッカー', 'W・ブレイカー', 'このクリーチャーが出た時、自分の手札を１枚捨ててもよい。そうしたら、相手のクリーチャーを１体選び、破壊する。', '自分のターンに１度、名前に《ジャシン》とあるカードを自分の手札から捨てた時、コスト７以下のアビスを１つ、自分の墓地から出してもよい。このターン、それは相手プレイヤーを攻撃でき、このターンの終わりに山札の下に置かれる。', 'このクリーチャーが離れる時、かわりに自分の他のアビスを１つ破壊してもよい。'] }),
  golf: mk({ name: 'ゴルフ', civ: '自然', cost: '8', power: '17000', abilities: ['自分の墓地にカードが５枚以上あれば、このクリーチャーを [nn06] 支払って自分のマナゾーンから召喚してもよい。', 'スーパーガードマン', 'T・ブレイカー', 'このクリーチャーが出た時、自分の墓地にあるカードを好きな枚数、タップしてマナゾーンに置いてもよい。', '各ターンに１度、クリーチャーを自分のマナゾーンから召喚してもよい。', 'このクリーチャーが離れる時または自分がゲームに負ける時、かわりに自分のマナゾーンにあるカードを５枚、墓地に置いてもよい。'] }),
  enyas: mk({ name: 'エンヤス', civ: '光/闇', cost: '5', power: '5000', abilities: ['このクリーチャーを [ll04] 支払って召喚してもよい。そうしたら、このクリーチャーが出た時、自分のシールドを１つ手札に加える。その「S・トリガー」は使えない。', 'ブロッカー', '自分のターンの終わりに、このターン、シールドが離れていれば、このクリーチャーをアンタップし、次の自分のターンのはじめまで、このクリーチャーは破壊されない。'] }),
  memotta: mk({ name: 'メモッタ', civ: '光', cost: '5', power: '5500', abilities: ['このクリーチャーを出す時、自分の山札の上から１枚を表向きでシールド化する。こうして進化ではないクリーチャーをシールド化したら、このクリーチャーはそのクリーチャーになり、さらに下の３つの能力を持った状態で出る。', 'ブロッカー', '自分のターンの終わりに、このクリーチャーをアンタップする。', 'これを出す時にシールド化したシールドが離れた時、このクリーチャーを手札に戻す。'] }),
  genshi: mk({ name: '決断', civ: '水/闇/自然', cost: '6', type: '呪文', power: '', abilities: ['このターン、相手のクリーチャーが相手のマナゾーンのカードをタップせずに出ていたら、自分のシールドゾーンにあるこの呪文に「S・トリガー」を与える。', '次の中から２回選ぶ。同じものを選んでもよい。\n▶自分の山札の上から４枚を見る。その中から１枚をマナゾーンに、残りを墓地に置く。\n▶このターン、相手のクリーチャーすべてのパワーを、自分の墓地にあるカード１枚につき－1000する。\n▶自分のマナゾーンにあるカードの枚数以下のコストのクリーチャーを１体、自分の墓地から出す。'] }),
  koban: mk({ name: 'コバーン', cost: '5', power: '3000', abilities: ['ブロッカー', 'シビルカウント２：このクリーチャーが自分の山札から墓地に置かれた時、自分の闇の、クリーチャーまたはタマシードが合計２つ以上あれば、このクリーチャーを自分の墓地から出してもよい。'] }),
  kotodama: mk({ name: 'コトダマ', civ: '水/闇', cost: '5', power: '7000', abilities: ['W・ブレイカー', `シビルカウント３：自分がカードを引いた時、${dark3}相手は自身の手札を１枚選び、捨てる。`] }),
  dome: mk({ name: 'ドメチアーレ', civ: '光/闇', cost: '5', power: '6000', abilities: ['W・ブレイカー', `シビルカウント３：自分のシールドが離れた時、${dark3}このクリーチャーは相手のシールドを１つブレイクしてもよい。`] }),
  blaster: mk({ name: 'ブラスター', civ: '闇/火', cost: '4', power: '6000', abilities: [`シビルカウント３：${dark3}相手のクリーチャーはタップして出る。`] }),
  wanyu: mk({ name: 'ワニュウ', civ: '闇/自然', cost: '8', power: '12000', abilities: [`シビルカウント３：${dark3}相手のタップしているクリーチャーすべてのパワーを－5000し、それらはシールドを１つ少なくブレイクする。（パワー０以下のクリーチャーは破壊される）`] }),
  cobra: mk({ name: 'コブラ', civ: '光/闇', cost: '4', power: '4000', abilities: [STP, '{x+} このクリーチャーが出た時、相手のクリーチャーをすべてタップする。', '各ターンに１度、クリーチャーを自分の墓地から召喚してもよい。'] }),
  zeshiki: mk(
    { name: 'ゼーシキ', civ: '光', cost: '4', power: '4500', abilities: ['このクリーチャーが出た時、自分の山札の上から１枚をシールド化する。'] },
    { name: 'メカ巻きの術', civ: '光', cost: '3', type: '呪文', power: '', abilities: ['S・トリガー', '次の自分のターンのはじめまで、自分のシールドゾーンにあるカードすべてに「S・トリガー」を与える。'] },
  ),
  wild: mk({ name: 'ガラワルド', civ: '闇/火', cost: '8', power: '9000', abilities: ['W・ブレイカー', '自分のターンに他のエレメントが離れた時、このクリーチャーをアンタップし、相手は自身の手札を１枚選んで捨てる。その後、自分はカードを１枚引いてもよい。'] }),
  chris: mk({ name: 'クリス', civ: '無色', cost: '15', power: '24842', abilities: ['ワールド・ブレイカー', '自分のマナゾーンにある裏向きのカードの枚数以下のコストを持つ相手のクリーチャーは、自分または自分のクリーチャーを攻撃できない。'] }),
  jaden: mk({ name: 'ジャデンカ', cost: '4', power: '5000', abilities: ['手札がないプレイヤー１人につき、このクリーチャーのパワーを+5000する。', '相手のエレメントが破壊された時または相手が自身の手札を１枚捨てた時、自分はカードを１枚引いてもよい。'] }),
  hack: mk(
    { name: 'ハック', civ: '光', cost: '2', power: '2500', abilities: ['相手の、クリーチャーの能力または呪文によって、自分の手札は捨てられない。'] },
    { name: 'スチーム', civ: '光/闇', cost: '3', type: '呪文', power: '', abilities: ['相手の手札を見る。その中から１枚選び、シールド化してもよい。'] },
  ),
  bara: mk({ name: 'バラ', civ: '闇/火', cost: '5', power: '5000', abilities: ['ブロッカー', 'スピードアタッカー', 'このクリーチャーが出た時、クリーチャーを２体選んでもよい。その２体をバトルさせる。'] }),
  sukuna: mk({ name: 'スクナ', civ: '闇/自然', cost: '5', power: '5000', abilities: [STP, '相手のクリーチャーの「ブレイカー」能力を無視する。', '{x+} このクリーチャーが出た時、相手のクリーチャーを３体まで選ぶ。このターン、それらのクリーチャーは自分を攻撃できない。'] }),
};

const T = {
  dark: mk({ name: 'やみ', abilities: [] }),
  abyss: mk({ name: 'あびす', race: 'アビスロイヤル', abilities: [], cost: '3' }),
  jashin: mk({ name: '邪神ジャシン帝', abilities: [] }),
  big: mk({ name: 'おおきい', cost: '9', power: '9000', abilities: ['W・ブレイカー'] }),
  mana: mk({ name: 'まな', civ: '光/水/闇/火/自然', abilities: [] }),
  mill: spell('みる', '自分の山札の上から２枚を墓地に置く。'),
  draw: spell('どろー', 'カードを１枚引く。'),
  kill: spell('はかい', '自分のクリーチャーを１体破壊する。'),
  oppKill: spell('あいてはかい', '相手のクリーチャーを１体破壊する。'),
  discard: spell('すてる', '自分の手札を１枚捨てる。'),
  oppDiscard: spell('すてさせる', '相手は自身の手札を１枚選び、捨てる。'),
};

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
const attack = (s: GameState, attacker: string, pick?: (p: P) => string[] | undefined, player: PlayerId = 0) => settle(act(s, { type: 'ATTACK', player, attacker, target: { kind: 'player' } } as Action), pick);
const zone = (s: GameState, iid: string) => s.cards[iid].zone;
const darks = (s: GameState, n: number) => Array.from({ length: n }, () => put(s, 0, T.dark.id, 'battle'));
const faceDown = (s: GameState, n: number) =>
  giveMana(s, n).map((m) => {
    s.cards[m].faceUp = false;
    return m;
  });
const endTurn = (s: GameState) => settle(act(s, { type: 'END_TURN', player: s.activePlayer }));

describe('例文27', () => {
  it('すべて全自動で読める', () => {
    expect(Object.values(C).filter((c) => c.support !== "full").map((c) => c.name)).toEqual([]);
  });

  it('D・D・D：攻撃する時、裏向きのマナを3枚タップして手札から出せる', () => {
    let s = newGame();
    const a = put(s, 0, T.dark.id, 'battle');
    const mana = faceDown(s, 3);
    const star = put(s, 0, C.starfes.id, 'hand');
    s = attack(s, a, (p) => (p.prompt?.includes('裏向き') ? [] : undefined));
    expect(zone(s, star)).toBe('battle');
    expect(mana.every((m) => s.cards[m].tapped)).toBe(true);
  });

  it('D・D・D：裏向きのマナが足りなければ使えない', () => {
    let s = newGame();
    const a = put(s, 0, T.dark.id, 'battle');
    faceDown(s, 2);
    const star = put(s, 0, C.starfes.id, 'hand');
    s = attack(s, a);
    expect(zone(s, star)).toBe('hand');
  });

  it('出た時に裏向きにし、攻撃する時に裏向きの数以下の相手を裏向きでマナへ、出たターンに攻撃できる', () => {
    let r = play(newGame(), C.starfes.id);
    let s = r.s;
    expect(s.players[0].zones.mana.filter((m) => s.cards[m].faceUp === false)).toHaveLength(3);
    const small = put(s, 1, T.dark.id, 'battle');
    const big = put(s, 1, T.big.id, 'battle');
    expect(attackTargets(s, reg, 0, r.iid).some((t) => t.kind === 'player')).toBe(true);
    s = attack(s, r.iid);
    expect(zone(s, small)).toBe('mana');
    expect(s.cards[small].faceUp).toBe(false);
    expect(zone(s, big)).toBe('battle');
  });

  it('相手の墓地・マナゾーンのカードは離れない', () => {
    const s = newGame();
    put(s, 0, C.daidara.id, 'battle');
    const g = put(s, 1, T.dark.id, 'graveyard');
    const m = put(s, 1, T.dark.id, 'mana');
    const mine = put(s, 0, T.dark.id, 'graveyard');
    for (const x of [g, m, mine]) new Ctx(s, reg).moveCard(x, 'hand');
    expect([zone(s, g), zone(s, m), zone(s, mine)]).toEqual(['graveyard', 'mana', 'hand']);
  });

  it('墓地またはマナゾーンのシンパシー', () => {
    const s = newGame();
    const d = put(s, 0, C.daidara.id, 'hand');
    put(s, 0, T.dark.id, 'graveyard');
    giveMana(s, 2);
    expect(effectiveCost(s, reg, 0, d)).toBe(21 - 3);
  });

  it('山札から墓地に置いた時、まとめて1回、1枚を手札に戻せる', () => {
    let s = newGame();
    put(s, 0, C.nagu.id, 'battle');
    const a = top(s, 0, T.dark.id);
    const b = top(s, 0, T.abyss.id);
    let asked = 0;
    s = play(s, T.mill.id, {}, (p) => {
      if (p.candidates?.includes(a)) asked++;
      return undefined;
    }).s;
    expect([a, b].filter((x) => zone(s, x) === 'hand')).toHaveLength(1);
    expect(asked).toBeLessThanOrEqual(1);
  });

  it('攻撃する時、1体にスピードアタッカーと最初の攻撃の終わりのアンタップを与える', () => {
    let s = newGame();
    const f = put(s, 0, C.flame.id, 'battle');
    const o = put(s, 0, T.dark.id, 'battle');
    s = attack(s, f, (p) => (p.candidates?.includes(o) ? [o] : undefined));
    expect(keywords(s, reg, o)).toMatchObject({ speedAttacker: true, untapAtFirstAttackEnd: true });
  });

  it('出た時も、手札から捨てられた時も、相手全体を-2000', () => {
    const s0 = newGame();
    const small = put(s0, 1, T.dark.id, 'battle');
    expect(zone(play(s0, C.hane.id).s, small)).toBe('graveyard');
    const s1 = newGame();
    const small2 = put(s1, 1, T.dark.id, 'battle');
    const h = put(s1, 0, C.hane.id, 'hand');
    const r = play(s1, T.discard.id, {}, (p) => (p.candidates?.includes(h) ? [h] : undefined));
    expect(zone(r.s, h)).toBe('graveyard');
    expect(zone(r.s, small2)).toBe('graveyard');
  });

  it('墓地のアビスにナイトラッシュを与える', () => {
    const s = newGame();
    const g = put(s, 0, T.abyss.id, 'graveyard');
    giveMana(s, 4);
    expect(altPlaysOf(s, reg, g)).toHaveLength(0);
    put(s, 0, C.hane.id, 'battle');
    expect(altPlaysOf(s, reg, g)[0]?.name).toBe('ナイトラッシュ');
    expect(canPlayAlt(s, reg, 0, g, 0)).toBe(true);
  });

  it('相手のエレメントを、持ち主が山札の下に置く', () => {
    const s0 = newGame();
    const o = put(s0, 1, T.dark.id, 'battle');
    const { s } = play(s0, C.mondo.id, {}, (p) => (p.options?.[1] === '山札の下' ? ['1'] : undefined));
    expect(s.players[1].zones.deck[0]).toBe(o);
  });

  it('相手が選んだ自分のシールド2つを墓地に置き、クリーチャーを出す', () => {
    const s0 = newGame();
    const c = put(s0, 0, T.dark.id, 'shield');
    const sp = put(s0, 0, T.draw.id, 'shield');
    const keep = put(s0, 0, T.big.id, 'shield');
    let chooser: PlayerId | undefined;
    const { s } = play(s0, C.goldran.id, {}, (p) => {
      if (!p.candidates?.includes(c)) return undefined;
      chooser = p.player;
      return [c, sp];
    });
    expect(chooser).toBe(1);
    expect(zone(s, c)).toBe('battle');
    expect(zone(s, sp)).toBe('graveyard');
    expect(zone(s, keep)).toBe('shield');
  });

  it('墓地のコストが異なるクリーチャー1体につき2少なくする', () => {
    const s = newGame();
    const g = put(s, 0, C.goldran.id, 'hand');
    put(s, 0, T.dark.id, 'graveyard');
    put(s, 0, T.dark.id, 'graveyard');
    put(s, 0, T.big.id, 'graveyard');
    expect(effectiveCost(s, reg, 0, g)).toBe(11 - 4);
  });

  it('名前を選び、上から4枚のその名前を手札に、残りを墓地に', () => {
    const s0 = newGame();
    const rest = [top(s0, 0, T.dark.id), top(s0, 0, T.dark.id)];
    const hit = [top(s0, 0, T.abyss.id), top(s0, 0, T.abyss.id)];
    const { s } = play(s0, C.utagoe.id, {}, (p) => (p.options?.includes('あびす') ? [String(p.options.indexOf('あびす'))] : undefined));
    expect(hit.map((x) => zone(s, x))).toEqual(['hand', 'hand']);
    expect(rest.map((x) => zone(s, x))).toEqual(['graveyard', 'graveyard']);
  });

  it('上から2枚を見て、1枚をシールド化、もう1枚を手札に', () => {
    const s0 = newGame();
    const x = [top(s0, 0, T.dark.id), top(s0, 0, T.abyss.id)];
    const { s } = play(s0, C.yonk.id);
    expect(x.map((i) => zone(s, i)).sort()).toEqual(['hand', 'shield']);
  });

  it('離れる時、かわりに他のアビスを破壊してもよい', () => {
    const s0 = newGame();
    const n = put(s0, 0, C.nahvi.id, 'battle');
    const other = put(s0, 0, T.abyss.id, 'battle');
    const { s } = play(s0, T.kill.id, {}, (p) => (p.candidates?.includes(n) ? [n] : undefined));
    expect(zone(s, n)).toBe('battle');
    expect(zone(s, other)).toBe('graveyard');
  });

  it('《ジャシン》を捨てた時、墓地のアビスを出す', () => {
    const s0 = newGame();
    put(s0, 0, C.nahvi.id, 'battle');
    const a = put(s0, 0, T.abyss.id, 'graveyard');
    const j = put(s0, 0, T.jashin.id, 'hand');
    const { s } = play(s0, T.discard.id, {}, (p) => (p.candidates?.includes(j) ? [j] : undefined));
    expect(zone(s, a)).toBe('battle');
    expect(keywords(s, reg, a).attackPlayersOnEnterTurn).toBe(true);
    expect(s.cards[a].leaveAtTurnEnd?.how).toBe('deckBottom');
  });

  it('離れる時、かわりにマナを5枚墓地に置く', () => {
    const s0 = newGame();
    const g = put(s0, 0, C.golf.id, 'battle');
    const { s } = play(s0, T.kill.id);
    expect(zone(s, g)).toBe('battle');
    expect(s.players[0].zones.mana).toHaveLength(20);
  });

  it('ゲームに負ける時、かわりにマナを5枚墓地に置く（山札がないままなら、払える間くり返す）', () => {
    const s0 = newGame();
    put(s0, 0, C.golf.id, 'battle');
    for (const x of s0.players[0].zones.deck.slice(1)) new Ctx(s0, reg).moveCard(x, 'graveyard');
    const { s } = play(s0, T.draw.id);
    expect(s.winner).toBeNull();
    expect(s.players[0].zones.mana.length).toBeLessThan(25);
    expect(s.players[0].zones.mana.length % 5).toBe(0);
  });

  it('各ターンに1度、マナゾーン・墓地から召喚できる。墓地5枚ならマナから[nn06]', () => {
    const s = newGame();
    put(s, 0, C.golf.id, 'battle');
    giveMana(s, 8);
    const inMana = put(s, 0, T.dark.id, 'mana');
    const inGrave = put(s, 0, T.dark.id, 'graveyard');
    expect(canPlay(s, reg, 0, inMana)).toBe(true);
    expect(canPlay(s, reg, 0, inGrave)).toBe(false);
    put(s, 0, C.cobra.id, 'battle');
    expect(canPlay(structuredClone(s), reg, 0, inGrave)).toBe(true);
    const golf2 = put(s, 0, C.golf.id, 'mana');
    s.cards[golf2].tapped = false;
    expect(canPlayAlt(structuredClone(s), reg, 0, golf2, 0)).toBe(false);
    for (let i = 0; i < 5; i++) put(s, 0, T.dark.id, 'graveyard');
    expect(canPlayAlt(structuredClone(s), reg, 0, golf2, 0)).toBe(true);
  });

  it('[ll04]で召喚すると、シールドを1つ手札に加える', () => {
    const s0 = newGame();
    const sh = put(s0, 0, T.draw.id, 'shield');
    const { s, iid } = play(s0, C.enyas.id, { alt: 0 });
    expect(zone(s, iid)).toBe('battle');
    expect(zone(s, sh)).toBe('hand');
  });

  it('ターンの終わりに、シールドが離れていればアンタップして破壊されない', () => {
    let s = newGame();
    const e = put(s, 0, C.enyas.id, 'battle');
    s.cards[e].tapped = true;
    const sh = put(s, 1, T.dark.id, 'shield');
    const a = put(s, 0, T.dark.id, 'battle');
    s = endTurn(attack(s, a));
    expect(zone(s, sh)).toBe('hand');
    expect(s.cards[e].tapped).toBe(false);
    expect(keywords(s, reg, e).indestructible).toBe(true);
  });

  it('メモッタ：シールド化したクリーチャーになり、そのシールドが離れると手札に戻る', () => {
    const s0 = newGame();
    const t = top(s0, 0, T.big.id);
    const r = play(s0, C.memotta.id);
    let s = r.s;
    expect(zone(s, t)).toBe('shield');
    expect(power(s, reg, r.iid)).toBe(9000);
    expect(keywords(s, reg, r.iid)).toMatchObject({ blocker: true, breaker: 2 });
    s = endTurn(s);
    const a = put(s, 1, T.dark.id, 'battle');
    s = attack(s, a, (p) => (p.prompt?.includes('ブロック') ? [] : undefined), 1);
    expect(zone(s, t)).toBe('hand');
    expect(zone(s, r.iid)).toBe('hand');
  });

  it('メモッタ：クリーチャー以外をシールド化したら能力を持たない', () => {
    const s0 = newGame();
    top(s0, 0, T.draw.id);
    const { s, iid } = play(s0, C.memotta.id);
    expect(power(s, reg, iid)).toBe(5500);
    expect(keywords(s, reg, iid).blocker).toBeFalsy();
  });

  it('相手がタップせずに出していたら、この呪文はS・トリガーを持つ', () => {
    for (const free of [1, 0]) {
      let s = newGame();
      const g = put(s, 1, C.genshi.id, 'shield');
      const a = put(s, 0, T.dark.id, 'battle');
      s.players[0].freeEntriesThisTurn = free;
      let asked = false;
      s = settle(act(s, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'player' } } as Action), (p) => {
        if (p.player === 1) asked = true;
        return undefined;
      }, false);
      expect(asked, String(free)).toBe(!!free);
      expect(zone(s, g)).toBe('hand');
    }
  });

  it('2回選ぶ：上から4枚でマナと墓地、墓地の枚数ぶん相手全体を下げる', () => {
    const s0 = newGame();
    const o = put(s0, 1, T.dark.id, 'battle');
    let n = 0;
    const { s } = play(s0, C.genshi.id, {}, (p) => (p.kind === 'chooseMode' ? [String(n++)] : undefined));
    expect(s.players[0].zones.graveyard.length).toBeGreaterThanOrEqual(3);
    expect(zone(s, o)).toBe('graveyard');
  });

  it('シビルカウント2：山札から墓地に置かれたら出せる', () => {
    const s0 = newGame();
    darks(s0, 2);
    const k = top(s0, 0, C.koban.id);
    expect(zone(play(s0, T.mill.id).s, k)).toBe('battle');
    const s1 = newGame();
    darks(s1, 1);
    const k1 = top(s1, 0, C.koban.id);
    expect(zone(play(s1, T.mill.id).s, k1)).toBe('graveyard');
  });

  it('シビルカウント3：引いた時、相手が手札を捨てる', () => {
    const s0 = newGame();
    darks(s0, 2);
    put(s0, 0, C.kotodama.id, 'battle');
    const h = put(s0, 1, T.dark.id, 'hand');
    expect(zone(play(s0, T.draw.id).s, h)).toBe('graveyard');
  });

  it('シビルカウント3：自分のシールドが離れたら相手のシールドをブレイク', () => {
    let s = newGame();
    darks(s, 2);
    put(s, 0, C.dome.id, 'battle');
    put(s, 0, T.dark.id, 'shield');
    const theirs = put(s, 1, T.dark.id, 'shield');
    s = endTurn(s);
    const a = put(s, 1, T.big.id, 'battle');
    s = attack(s, a, (p) => (p.prompt?.includes('ブロック') ? [] : undefined), 1);
    expect(zone(s, theirs)).toBe('hand');
  });

  it('シビルカウント3：相手はタップして出る／タップしているクリーチャーは-5000でブレイクが1つ少ない', () => {
    const s = newGame();
    darks(s, 2);
    put(s, 0, C.blaster.id, 'battle');
    const o = put(s, 1, T.big.id, 'battle');
    expect(s.cards[o].tapped).toBe(true);
    expect(breakerCount(s, reg, o)).toBe(2);
    put(s, 0, C.wanyu.id, 'battle');
    const t = structuredClone(s);
    expect(power(t, reg, o)).toBe(4000);
    expect(breakerCount(t, reg, o)).toBe(1);
  });

  it('シールドのカードすべてにS・トリガーを与える', () => {
    const s0 = newGame();
    const { s } = play(s0, C.zeshiki.id, { side: 'twin' });
    expect(s.turnStatics?.some((x) => x.static.type === 'shieldTriggerGrant')).toBe(true);
  });

  it('他のエレメントが離れたらアンタップし、相手が捨てる', () => {
    const s0 = newGame();
    const w = put(s0, 0, C.wild.id, 'battle');
    s0.cards[w].tapped = true;
    put(s0, 1, T.dark.id, 'battle');
    const h = put(s0, 1, T.dark.id, 'hand');
    const { s } = play(s0, T.oppKill.id);
    expect(s.cards[w].tapped).toBe(false);
    expect(zone(s, h)).toBe('graveyard');
  });

  it('裏向きの枚数以下のコストの相手は攻撃できない', () => {
    let s = newGame();
    put(s, 0, C.chris.id, 'battle');
    faceDown(s, 3);
    s = endTurn(s);
    const small = put(s, 1, T.dark.id, 'battle');
    const big = put(s, 1, T.big.id, 'battle');
    expect(canAttackWith(s, reg, 1, small)).toBe(false);
    expect(canAttackWith(s, reg, 1, big)).toBe(true);
  });

  it('手札がないプレイヤー1人につき+5000、相手の破壊・手札を捨てた時に引ける', () => {
    const s = newGame();
    const j = put(s, 0, C.jaden.id, 'battle');
    expect(power(s, reg, j)).toBe(15000);
    put(s, 1, T.dark.id, 'hand');
    expect(power(structuredClone(s), reg, j)).toBe(10000);
    put(s, 1, T.dark.id, 'battle');
    const before = s.players[0].zones.deck.length;
    const r = play(s, T.oppKill.id);
    expect(r.s.players[0].zones.deck.length).toBe(before - 1);
    const s2 = newGame();
    put(s2, 0, C.jaden.id, 'battle');
    put(s2, 1, T.dark.id, 'hand');
    const n = s2.players[0].zones.deck.length;
    expect(play(s2, T.oppDiscard.id).s.players[0].zones.deck.length).toBe(n - 1);
  });

  it('相手の呪文で手札を捨てられない', () => {
    let s = newGame();
    put(s, 1, C.hack.id, 'battle');
    const h = put(s, 1, T.dark.id, 'hand');
    s = play(s, T.oppDiscard.id).s;
    expect(zone(s, h)).toBe('hand');
  });

  it('このターン、相手が攻撃するたび、相手はアンタップしているクリーチャーを選んで破壊する', () => {
    let s = newGame();
    s.activePlayer = 1;
    s.players[0].shieldsBrokenThisTurn = 1;
    const f = put(s, 0, C.flame.id, 'shield');
    const first = put(s, 1, T.big.id, 'battle');
    const second = put(s, 1, T.big.id, 'battle');
    const idle = put(s, 1, T.dark.id, 'battle');
    const idle2 = put(s, 1, T.abyss.id, 'battle');
    s = attack(s, first, undefined, 1);
    expect(zone(s, f)).toBe('battle');
    let chooser: PlayerId | undefined;
    s = attack(s, second, (p) => {
      if (p.prompt?.includes('ブロック')) return [];
      if (!p.candidates?.includes(idle)) return undefined;
      chooser = p.player;
      expect(p.candidates).not.toContain(second);
      return [idle];
    }, 1);
    expect(chooser).toBe(1);
    expect(zone(s, idle)).toBe('graveyard');
    expect(zone(s, idle2)).toBe('battle');
  });

  it('クリーチャーを2体選んでもよい。その2体をバトルさせる', () => {
    const s0 = newGame();
    const small = put(s0, 1, T.dark.id, 'battle');
    const big = put(s0, 1, T.big.id, 'battle');
    const { s } = play(s0, C.bara.id, {}, (p) => (p.candidates?.includes(small) ? [small, big] : undefined));
    expect(zone(s, small)).toBe('graveyard');
    expect(zone(s, big)).toBe('battle');
  });

  it('相手の手札を見て、1枚をシールド化してもよい', () => {
    for (const take of [true, false]) {
      const s0 = newGame();
      const h = put(s0, 1, T.dark.id, 'hand');
      const { s } = play(s0, C.hack.id, { side: 'twin' }, (p) => (p.candidates?.includes(h) ? (take ? [h] : []) : undefined));
      expect(zone(s, h)).toBe(take ? 'shield' : 'hand');
    }
  });

  it('相手のブレイカー能力を無視する', () => {
    const s = newGame();
    put(s, 0, C.sukuna.id, 'battle');
    const o = put(s, 1, T.big.id, 'battle');
    expect(breakerCount(s, reg, o)).toBe(1);
  });
});
