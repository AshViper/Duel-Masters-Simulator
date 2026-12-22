import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { effectiveCost, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import { parseAbilityText } from './textParser';
import type { ZoneName } from './types';

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { name: string; abilities: string[]; civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (f: F) => ({ ...base, name: f.name, race: f.race ?? 'テスト', civilization: f.civ ?? '闇', type: f.type ?? 'クリーチャー', power: f.power ?? '1000', cost: f.cost ?? '1', abilities: f.abilities });
let no = 0;
const mk = (...faces: F[]) => convertOfficialCard({ id: `s28-${no++}`, detailUrl: '', faces: faces.map(face) } as never);
const spell = (name: string, text: string, o: Partial<F> = {}) => mk({ name, abilities: [text], type: '呪文', power: '', ...o });
const C = {
  mana: mk({ name: 'まな', civ: '光/水/闇/火/自然', abilities: [] }),
  dragon: mk({ name: 'りゅう', race: 'ドラゴン', power: '3000', abilities: [] }),
  doubler: mk({ name: 'ばい', abilities: ['自分のドラゴンがバトルする時、このターン、そのクリーチャーのパワーを２倍にする。'] }),
  big: mk({ name: 'おおもの', power: '5000', abilities: [] }),
  blocker: mk({ name: 'かべ', abilities: ['ブロッカー', 'このクリーチャーがブロックした時、このクリーチャーと攻撃しているクリーチャーを持ち主の手札に戻す。'] }),
  discount: mk({ name: 'しろ', abilities: ['自分のシールドゾーンに表向きのカードがあれば、このクリーチャーの召喚コストを２少なくする。'], cost: '5' }),
  bottom: mk({ name: 'そこ', race: 'ジョーカーズ', abilities: ['このクリーチャーが攻撃する時、自分の山札の下から３枚を表向きにする。その中からコスト８以下のジョーカーズ・クリーチャーを１体、出してもよい。残りを好きな順序で山札の上に置く。', 'スピードアタッカー'] }),
  joker: mk({ name: 'じょー', race: 'ジョーカーズ', cost: '3', abilities: [] }),
};
const T = { mana: C.mana };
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
    else s = act(s, { type: 'RESPOND', player: p.player, accept, ...(chosen ? { selected: chosen } : {}) });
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
const endTurn = (s: GameState) => settle(act(s, { type: 'END_TURN', player: s.activePlayer }));

describe('例文28：読み取り', () => {
  it('すべて全自動で読める', () => {
    expect([...Object.values(C), ...Object.values(T)].filter((c) => c.support !== 'full').map((c) => c.name)).toEqual([]);
  });
});

/** 相手のターンの終わりまで進めて、自分のターンを始める */
const nextOwnTurn = (s: GameState, pick?: (p: P) => string[] | undefined) => settle(act(endTurn(s), { type: 'END_TURN', player: 1 }), pick);

describe('2026-12-22 追加分（2回目）：文の読み取り', () => {
  const lines: [string, string][] = [
    ['creature', 'ジョーカーズ・クリーチャーを召喚する時、マナゾーンにあるこのカードをすべての文明を持つかのようにタップしてもよい。'],
    ['creature', '自分の、クリーチャーではないカードの実行コストを１少なくする。ただしコストは０以下にならない。'],
    ['creature', '自分のジョーカーズ・カードを実行する時、自分のマナゾーンにあるカードをすべての文明を持つかのようにタップしてもよい。'],
    ['creature', 'このカードが表向きで自分のシールドゾーンに置かれた時またはこのクリーチャーが出た時、相手のクリーチャーを１体選び、タップする。次の自分のターンのはじめまで、それはアンタップしない。'],
    ['creature', 'このクリーチャーが攻撃する時、自分の山札の下から３枚を表向きにする。その中からコスト８以下のジョーカーズ・クリーチャーを１体、出してもよい。残りを好きな順序で山札の上に置く。'],
    ['creature', 'このタマシードが出た時、各プレイヤーは自分の手札を１枚捨てる。'],
    ['creature', '自分のターンに１度、ディスペクター・クリーチャーを自分の墓地から召喚してもよい。'],
    ['spell', 'このタマシードが破壊された時、次の自分のターンのはじめまで、自分のクリーチャー１体は呪文によって相手に選ばれない。'],
    ['creature', '相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーをー3000する。（パワー０以下のクリーチャーは破壊される）'],
    ['creature', '相手のマナゾーンのカードの枚数よりコストが大きい相手のクリーチャーが出た時、そのクリーチャーを破壊する。'],
    ['spell', 'このクリーチャーが出た時、自分の山札の上から３枚を表向きにする。その中から、呪文とJack-Potカードをすべて手札に加え、残りを好きな順序で山札の下に置く。'],
    ['spell', '龍マナ武装 5：このクリーチャーが攻撃する時、自分のマナゾーンにドラゴン・クリーチャーが５体以上あれば、Jack-Potカードまたはコスト８以下の呪文を１枚、自分の手札からコストを支払わずに実行してもよい。'],
    ['creature', 'このクリーチャーが攻撃する時、自分の山札をシャッフルし、その後、上から１枚を表向きにする。それがドラゴンなら出してもよい。それ以外ならマナゾーンに置く。'],
    ['creature', 'このクリーチャーが攻撃する時、相手はバトルゾーンまたはマナゾーンにある自身の表向きのカードを合計３枚選び、墓地に置く。'],
    ['creature', 'このクリーチャーが出た時、相手のパワー6000のクリーチャーを１体選び、破壊する。'],
    ['spell', 'このクリーチャーは、呪文によって相手に選ばれない。'],
    ['creature', 'このクリーチャーを[ww03]支払って召喚してもよい。そうしたら、このクリーチャーが出た時、自分のクリーチャーを１体手札に戻す。'],
    ['creature', 'ドラゴンではないクリーチャーは、出たターンに攻撃できない。'],
    ['creature', '各ターン、自分の各アオハル組の最初の攻撃の終わりに、そのクリーチャーをアンタップする。'],
    ['spell', '好きな枚数の生徒会組カードを、自分の墓地からマナゾーンに置く。'],
    ['creature', '自分のクリーチャー１体の、攻撃する時にトリガーする能力を１つ使う。'],
    ['creature', '自分のターン中、自分の他の生徒会組１つにつき、このクリーチャーのパワーを+6000する。'],
    ['creature', '自分のドラゴンがバトルする時、このターン、そのクリーチャーのパワーを２倍にする。'],
    ['creature', '相手のターンのはじめに、相手の手札を見てクリーチャーを１体選ぶ。相手はそれを出してもよい。'],
    ['spell', 'コスト５以下の、タマシードとデモニオを最大１つずつ、自分のマナゾーンまたは墓地から出す。'],
    ['creature', 'このG城が表向きで自分のシールドゾーンを離れた時、自分の山札の上から１枚を表向きでシールド化する。'],
    ['creature', 'このクリーチャーがブロックした時、このクリーチャーと攻撃しているクリーチャーを持ち主の手札に戻す。'],
    ['creature', 'このクリーチャーが出た時、自分のシールドゾーンにあるカードを１枚表向きにしてもよい。'],
    ['creature', '自分のアーマード・ドラゴン・カードを実行するコストを１少なくする。自分のシールドゾーンに表向きのカードがあれば、追加で１少なくする。ただしコストは０以下にならない。'],
    ['creature', 'このクリーチャーが召喚によって出た時、各プレイヤーはバトルゾーンと墓地にある自身のカードをすべて超次元ゾーンに置く。その後、自分はカードを３枚まで引く。'],
    ['creature', '自分のシールドゾーンに表向きのカードがあれば、このクリーチャーの召喚コストを２少なくする。'],
    ['creature', '自分のシールドゾーンに表向きのカードがあれば、このクリーチャーの召喚コストを３少なくする。'],
    ['creature', '相手のターン中、自分の手札１枚につき、このクリーチャーのパワーを+1000する。'],
    ['creature', 'Dスイッチ：クリーチャーが自分を攻撃する時、このD2フィールドをゲーム中で１度上下逆さまにしてもよい。そうしたら、コスト５以下でその文明がすべて自分のマナゾーンにある、クリーチャーではないカードを１枚、自分の手札からコストを支払わずに実行してもよい。'],
    ['spell', 'カードがどこからでも相手の墓地に置かれた時、カードを１枚引いてもよい。'],
    ['creature', 'ファイナル革命：このクリーチャーが「革命チェンジ」によって出た時、そのターンに他の「ファイナル革命」を使っていなければ、数字を１つ選ぶ。その数字と同じコストの相手のエレメントをすべて破壊する。次の自分のターンのはじめまで、相手はその数字と同じコストのカードを実行できない。'],
    ['creature', 'バトル中、またはこれを山札で表向きにしている間、これのパワーを∞にする。'],
    ['creature', 'このクリーチャーが出た時、自分の山札の上から１枚を表向きでシールド化してもよい。その後、自分の表向きのシールド１つにつき、カードを１枚引いてもよい。'],
    ['creature', 'このクリーチャーが出た時、自分の山札の上から５枚を表向きにする。その中から、異なるカードタイプを持つカードを好きな数選び、手札に加える。残りを好きな順序で山札の下に置く。'],
    ['creature', 'このクリーチャーが破壊された時、相手とパワー・ガチンコ・ジャッジしてもよい。自分が勝ったら、このクリーチャーを自分の墓地からタップして出す。（パワー・ガチンコ・ジャッジ：自分と相手は自身の山札の上から１枚を表向きにし、それを下に置く。そのカードのパワーが相手以上なら、自分が勝つ。パワーがないカードは０として扱う）'],
    ['creature', '相手のクリーチャーが出た時またはアンタップした時、次の自分のターンのはじめまで、そのクリーチャーは攻撃できない。'],
    ['creature', 'ファイナル革命：このクリーチャーが「革命チェンジ」によって出た時、そのターンに他の「ファイナル革命」を使っていなければ、相手のクリーチャーをすべてタップする。その後、相手のタップしているクリーチャー１体につき、カードを１枚引いてもよい。'],
    ['creature', '各ターンに１度、自分の他のクリーチャーが出た時、そのクリーチャーのパワーを+4000し、「スピードアタッカー」と「パワード・ブレイカー」を与えてもよい。（「パワード・ブレイカー」を持つクリーチャーは、そのパワー6000ごとにシールドをもう１つブレイクする）'],
    ['creature', '革命０トリガー：クリーチャーが自分を攻撃する時、自分のシールドが１つもなければ、このクリーチャーを手札から表向きにしてもよい。そうしたら、自分の山札の上から１枚を表向きにする。それが闇の、進化ではないクリーチャーなら出し、このクリーチャーをその上に置く。'],
    ['creature', '革命０トリガー：クリーチャーが自分を攻撃する時、自分のシールドが１つもなければ、このクリーチャーを手札から表向きにしてもよい。そうしたら、自分の山札の上から１枚を表向きにする。それが火の、進化ではないクリーチャーなら出し、このクリーチャーをその上に置く。'],
    ['creature', '革命０トリガー：クリーチャーが自分を攻撃する時、自分のシールドが１つもなければ、このクリーチャーを手札から表向きにしてもよい。そうしたら、自分の山札の上から１枚を表向きにする。それが光の、進化ではないクリーチャーなら出し、このクリーチャーをその上に置く。'],
    ['creature', '革命０トリガー：クリーチャーが自分を攻撃する時、自分のシールドが１つもなければ、このクリーチャーを手札から表向きにしてもよい。そうしたら、自分の山札の上から１枚を表向きにする。それが自然の、進化ではないクリーチャーなら出し、このクリーチャーをその上に置く。'],
    ['creature', '革命０トリガー：クリーチャーが自分を攻撃する時、自分のシールドが１つもなければ、このクリーチャーを手札から表向きにしてもよい。そうしたら、自分の山札の上から１枚を表向きにする。それが水の、進化ではないクリーチャーなら出し、このクリーチャーをその上に置く。'],
    ['creature', '自分の「ガードマン」を持つクリーチャーすべてに「スピードアタッカー」と「パワード・ブレイカー」を与え、それらが持つ攻撃できない能力を無視する。（「パワード・ブレイカー」を持つクリーチャーは、そのパワー6000ごとにシールドをもう１つブレイクする）'],
    ['spell', '自分の山札の上から１枚を表向きでシールド化する。こうしてパワー6000以上のクリーチャーをシールド化したら、相手のクリーチャーを１体選び、シールド化してもよい。'],
  ];
  it.each(lines)('%s: %s', (kind, text) => {
    const p = parseAbilityText(text, kind as never);
    expect(p.manualLines).toEqual([]);
    expect(JSON.stringify(p.abilities)).not.toContain('"type":"manual"');
  });
});

describe('2026-12-22 追加分（2回目）：エンジン', () => {
  it('バトル中、ドラゴンのパワーが2倍になる', () => {
    const s = newGame();
    put(s, 0, C.doubler.id, 'battle');
    const d = put(s, 0, C.dragon.id, 'battle');
    const enemy = put(s, 1, C.big.id, 'battle');
    s.cards[enemy].tapped = true;
    expect(power(s, reg, d)).toBe(3000);
    const after = settle(act(s, { type: 'ATTACK', player: 0, attacker: d, target: { kind: 'creature', iid: enemy } } as Action));
    expect(zone(after, enemy)).toBe('graveyard');
    expect(zone(after, d)).toBe('battle');
  });

  it('ブロックした時、このクリーチャーと攻撃しているクリーチャーを手札に戻す', () => {
    const s = newGame();
    const attacker = put(s, 0, C.big.id, 'battle');
    const wall = put(s, 1, C.blocker.id, 'battle');
    put(s, 1, C.big.id, 'shield');
    const after = settle(act(s, { type: 'ATTACK', player: 0, attacker, target: { kind: 'player' } } as Action), (p) => (p.kind === 'block' ? [wall] : undefined));
    expect(zone(after, wall)).toBe('hand');
    expect(zone(after, attacker)).toBe('hand');
  });

  it('シールドに表向きのカードがある間だけ召喚コストが少なくなる', () => {
    const s = newGame();
    const c = put(s, 0, C.discount.id, 'hand');
    const shield = put(s, 0, C.big.id, 'shield');
    expect(effectiveCost(s, reg, 0, c)).toBe(5);
    s.cards[shield].faceUp = true;
    const t = structuredClone(s);
    expect(effectiveCost(t, reg, 0, c)).toBe(3);
  });

  it('山札の下から見て出し、残りは山札の上に置く', () => {
    const s = newGame();
    const a = put(s, 0, C.bottom.id, 'battle');
    const j = put(s, 0, C.joker.id, 'deck');
    s.players[0].zones.deck = [j, ...s.players[0].zones.deck.filter((x) => x !== j)];
    put(s, 1, C.big.id, 'shield');
    const after = attack(s, a, (p) => (p.candidates?.includes(j) ? [j] : undefined));
    expect(zone(after, j)).toBe('battle');
  });
});
