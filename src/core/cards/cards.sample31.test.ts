import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { effectiveCost, keywords, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 例文31：2026-12-23 の3回の依頼（手動だった文）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { name: string; abilities: string[]; civ: string; type: string; power: string; cost: string; race: string };
let no = 0;
const face = (f: Partial<F>) => ({ ...base, name: `て${++no}`, abilities: [] as string[], civ: '闇', type: 'クリーチャー', power: '1000', cost: '1', race: 'テスト', ...f, civilization: f.civ ?? '闇' });
const mk = (f: Partial<F>, twin?: Partial<F>) => convertOfficialCard({ id: `s31-${no}`, detailUrl: '', faces: [face(f), ...(twin ? [face(twin)] : [])] } as never);
const spell = (text: string, more: Partial<F> = {}) => mk({ type: '呪文', power: '', abilities: [text], ...more });
const cr = (abilities: string[], more: Partial<F> = {}) => mk({ abilities, ...more });
const T = {
  plain: mk({}),
  big: mk({ power: '13000', cost: '9' }),
  mana: mk({ civ: '光/水/闇/火/自然' }),
  joker: mk({ race: 'ジョーカーズ', cost: '4' }),
  cheap: mk({ cost: '2' }),
  kill: spell('クリーチャーを１体選び、破壊する。'),
  draw: spell('カードを１枚引く。', { cost: '2' }),
  twin: mk({ cost: '3' }, { type: '呪文', power: '', cost: '3', abilities: ['カードを１枚引く。'] }),
};
const C = {
  zenon: cr(['このクリーチャーが破壊された時、コスト７以下のツインパクトクリーチャーを１体、自分の手札から出してもよい。']),
  minogami: cr(['このクリーチャーが出た時、各プレイヤーのマナゾーンから、そのプレイヤーのマナゾーンの枚数以下のコストを持つツインパクト呪文をそれぞれ１枚まで選ぶ。自分は選んだ呪文を、好きな順序でコストを支払わずに唱える。すべて唱えた後、その持ち主は自身の墓地からそのエレメント側を出す。']),
  zadan: cr(['このクリーチャーが出た時または攻撃する時、自分の墓地にあるカードの枚数以下のコストを持つ闇のカードを１枚、自分の墓地からコストを支払わずに実行してもよい。それが「スーパー・S・トリガー」を持つなら、自分のシールドがないものとしてその{xB}能力を使ってもよい。こうして呪文を唱えたなら、それを唱えた後、墓地のかわりに山札の下に置く。']),
  superSpell: spell('スーパー・S・トリガー\n{xB} カードを２枚引く。', { cost: '1' }),
  jack: spell('相手のクリーチャーを１体選び、持ち主の手札に戻す。その後、相手の手札を１枚見ないで選び、捨てさせる。その捨てたカードが手札に戻したクリーチャーと同じ名前なら、相手のシールドを１つ選び、持ち主の墓地に置く。'),
  bolt: cr(['自分のクリーチャーが攻撃する時、カードを１枚引いてもよい。その後、攻撃しているクリーチャーよりコストが小さいクリーチャーを１体、自分の手札から出してもよい。'], { cost: '8' }),
  justice: cr(['EXライフ', '自分の「EXライフ」シールドすべてに「S・トリガー」を与える。']),
  decision: spell('自分のエレメントを２つ破壊し、[ldn05]支払ってこの呪文を唱えてもよい。\nカードを１枚引く。', { civ: '光/闇/自然', cost: '9' }),
  forest: mk({ type: 'ヒストリック・フィールド', power: '', abilities: ['自分のクリーチャーが破壊された時、次の中から、このターンにこのフィールドの効果で選んでいないものを１回選ぶ。\n▶自分の山札の上から１枚をマナゾーンに置く。\n▶相手の手札を１枚見ないで選び、捨てさせる。'] }),
  fuji: cr(['自分のターンの終わりに、このクリーチャーが自分の手札にあれば、自分のジョーカーズ・クリーチャーをコストの合計が７以上になるように好きな数手札に戻してもよい。そうしたら、このクリーチャーを出す。'], { race: 'ジョーカーズ' }),
  king: cr(['自分のターンの終わりに、自分の山札をシャッフルし、上から自分のエレメントの数だけ見る。その中からカードを１枚、コストを支払わずに実行してもよい。残りを好きな順序で山札の下に置く。']),
  reveal: spell('自分の山札の上から２枚を表向きにする。その中のツインパクトカード１枚につき、それを手札に加えるかマナゾーンに置く。残りを好きな順序で山札の下に置く。'),
  drama: cr(['自分のターン中、ジョーカーズ・クリーチャーを自分の山札の上から召喚してもよい。（コストは支払う）', '自分の手札または山札の上にあるジョーカーズ・クリーチャーすべてに「Ｊ・Ｏ・Ｅ ２」を与える。 (「Ｊ・Ｏ・Ｅ ２」を持つクリーチャーを、コストを２少なくして召喚してもよい。こうして出したら、このターンの終わりに、それを自分の山札の下に置く。そうしたら、カードを１枚引く)']),
};
const D = {
  buzz: cr(['バズレンダ [cc02]（このクリーチャーのコストを支払う時、追加で [cc02]を好きな回数支払ってもよい。このクリーチャーが出た時、その{O} 能力を１回と、追加で [cc02]支払った回数、使う）', '{O} 自分の山札の上から１枚を見る。そのカードを手札に加えるか、タップしてマナゾーンに置く。']),
  grimoire: spell('スーパー・S・トリガー\n{xB} コスト９以下の呪文を１枚、いずれかのプレイヤーの墓地からコストを支払わずに唱える。それを唱えた後、墓地のかわりに持ち主の山札の下に置く。'),
  dodonga: spell('スーパー・S・トリガー\n{xB} このターン、相手のクリーチャーが破壊された時、シールドを１つ選び、持ち主の墓地に置いてもよい。'),
  sum: spell('自分の手札を１枚捨てる。その後、コストの合計がその捨てたカードのコスト以下になるように、相手のクリーチャーを２体まで選び、破壊する。'),
  best: cr(['このクリーチャーが攻撃する時、自分の山札の下から３枚を表向きにする。その中からコスト８以下のジョーカーズ・クリーチャーを１体、出してもよい。残りを好きな順序で山札の上に置く。']),
  jbig: cr(['このクリーチャーが出た時、次の中から１回選ぶ。\n▶自分のクリーチャーを１体選ぶ。次の自分のターンのはじめまで、そのクリーチャーはバトル中破壊されない。\n▶Jビッグ１する。（自分の他のジョーカーズの、Jビッグ１以外の、出た時にトリガーする能力を１つ使う）']),
  leave: cr(['このクリーチャーが離れた時、次の自分のターンのはじめまで、自分のクリーチャー１体に「ブロッカー」を与える。（「ブロッカー」を持つクリーチャーをタップして、相手クリーチャーの攻撃先をそのクリーチャーに変更してもよい）']),
  guard: cr(['このクリーチャーをアンタップして、相手クリーチャーの攻撃先をこのクリーチャーまたは自分のタップしているクリーチャーに変更してもよい。']),
  konda: cr(['ディスタス・カードまたはディスペクター・カードを自分のマナゾーンに置いた時、そのカードをアンタップする。']),
  vivid: cr(['ビビッドロー [wf02]（自分のターン中、攻撃の前にこのカードをドローした時、表向きにしてもよい。そうしたら、このターンこのカードを[wf02]支払って実行してもよい）'], { civ: '水/火', cost: '9' }),
  alone: cr(['自分のクリーチャーがこのクリーチャーだけなら、このクリーチャーは離れない。']),
  minus: spell('相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーをー3000する。（パワー０以下のクリーチャーは破壊される）'),
};
const distas = mk({ race: 'ディスタス' });
const dragon = mk({ race: 'アーマード・ドラゴン', cost: '6', power: '5000' });
const jack = mk({ race: 'アーマード・ドラゴン/Jack-Pot', cost: '6' });
const jack2 = mk({ race: 'Jack-Pot', cost: '2' });
const seito = mk({ race: '生徒会組', cost: '3' });
const crusader = mk({ civ: '水', race: 'ロスト・クルセイダー', cost: '1' });
const strong = mk({ power: '8000' });
const E = {
  drive: cr(['O・ドライブ (このカードを実行する時、次のコストを追加で支払ってもよい。支払ったコストに合う{o}能力を得る）', '{o} [ll01] このクリーチャーが出た時、コスト４以下の呪文を１枚、自分の手札からコストを支払わずに唱える。', '{o} [dd01] このクリーチャーが出た時、コスト４以下のクリーチャーを１体、自分の墓地から出す。']),
  apollo: cr(['このクリーチャーが出た時、コスト７以下のゴッドを２つまで、自分の墓地から出す。その後、このクリーチャーが《龍神ヘヴィ》と《龍神メタル》とリンクしていれば、相手のクリーチャーをすべて破壊する。']),
  suisho: cr(['龍マナ武装 5：このクリーチャーが攻撃する時、自分のマナゾーンにドラゴン・クリーチャーが５体以上あれば、Jack-Potカードまたはコスト８以下の呪文を１枚、自分の手札からコストを支払わずに実行してもよい。']),
  kugo: cr(['このクリーチャーが攻撃する時、相手の墓地にある呪文を１枚、自分がコストを支払わずに唱えてもよい。そうしたら、唱えた後、相手はそれを墓地のかわりに山札の下に置く。']),
  mouja: cr(['このクリーチャーが出た時、相手の、シールド１つとクリーチャー１体を選ぶ。その後、相手の手札を１枚見ないで選ぶ。相手はそれらをすべて墓地に置く。']),
  kuebiko: cr(['このクリーチャーが出た時または自分のターンのはじめに、相手は自身の山札の上から３枚を表向きにする。自分はその中から呪文を１枚選んでもよい。相手は残りを好きな順序で山札の下に置き、自分は選んだ呪文をコストを支払わずに唱える。']),
  encore: cr(['龍マナ武装 5：このクリーチャーが破壊された時、自分のマナゾーンにドラゴン・クリーチャーが５体以上あり、これが追加ターンでなければ、Jack-Potカードを合計５枚、自分のマナゾーンまたは墓地から好きな順序で山札の下に置いてもよい。そうしたら、このターンの後に自分のターンを追加する。']),
  return_: cr(['このクリーチャーの攻撃の終わりに、このカードを手札に戻してもよい。そうしたら、それを自分の手札から、進化元になれるドラゴン１つの上に置いてもよい。']),
  stars: cr(['このクリーチャーが攻撃する時、カードを１枚引いてもよい。そうしたら、自分の手札を１枚、超次元ゾーンに置く。こうして置いたカードがドラゴン・クリーチャーなら、次の自分のターンのはじめまで、このクリーチャーはそのクリーチャーになる。']),
  land: cr(['このクリーチャーが攻撃する時、自分の山札の上から２枚を見る。その中からこのクリーチャー以下のコストのクリーチャーを１体出してもよい。このターン、そのクリーチャーに「スピードアタッカー」を与える。その後、残りを好きな順序で山札の下に置く。'], { cost: '5' }),
  hottare: cr(['自分の、ジョーカーズとマナゾーンにあるジョーカーズ・カードが合計５つ以上なければ、このクリーチャーは攻撃できない。'], { race: 'ジョーカーズ' }),
  mega: cr(['自分のターン中、自分の他の生徒会組１つにつき、このクリーチャーのパワーを+6000する。']),
  teitetsu: cr(['自分のドラゴンがバトルする時、このターン、そのクリーチャーのパワーを２倍にする。']),
  seizou: cr(['このクリーチャーが出た時、自分の山札の上から１枚をタップしてマナゾーンに置く。その後、自分のマナゾーンにJack-Potカードが３枚以上あれば、自分の山札の上からもう１枚、タップしてマナゾーンに置く。']),
  cheese: spell('龍マナ武装７：自分のマナゾーンにドラゴン・クリーチャーが７体以上あれば、異なる名前のJack-Potを好きな数、自分の手札またはマナゾーンから出してもよい。'),
  zana: cr(['このクリーチャーが出た時、カードを２枚まで引く。その後、自分の手札からJack-Potカードを１枚表向きにしてもよい。そうしたら、次の自分のターンのはじめまで、こうして表向きにしたカード以下のコストの相手のクリーチャーは攻撃できない。']),
  zanaTrigger: cr(['龍マナ武装 5：自分のマナゾーンにドラゴン・クリーチャーが５体以上あれば、自分のシールドゾーンにあるこのクリーチャーに「S・トリガー」を与える。']),
  ashu: cr(['自分の手札にある生徒会組カードすべてに「シンパシー：自分のドラゴン」を与える。（その実行コストを、自分のドラゴン１つにつき１少なくする。ただしコストは０以下にならない）']),
  fukafuchi: cr(['相手のターンに１度、相手がカードを実行した時、自分の手札の枚数以下のコストを持つ水のロスト・クルセイダーを１つ、自分の手札から出してもよい。']),
};
const dragonMana = (s: GameState, n: number) => Array.from({ length: n }, () => put(s, 0, dragon.id, 'mana'));
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(T), ...Object.values(C), ...Object.values(D), ...Object.values(E), distas, dragon, jack, jack2, seito, crusader, strong]);
const filler = Array.from({ length: 40 }, () => 'S01-043');

function put(s: GameState, player: PlayerId, cardId: string, zone: ZoneName, faceUp = false): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  new Ctx(s, reg).moveCard(iid, zone);
  s.cards[iid].enteredTurn = 0;
  if (faceUp) s.cards[iid].faceUp = true;
  return iid;
}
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
type Pick = (p: P) => string[] | undefined;
function settle(s: GameState, pick?: Pick, accept = true): GameState {
  for (let i = 0; i < 60 && s.pending; i++) {
    const p = s.pending as P;
    const chosen = pick?.(p);
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: chosen ?? (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: chosen ?? ['0'] });
    else if (p.kind === 'block') s = act(s, { type: 'RESPOND', player: p.player, selected: chosen ?? (p as P & { blockers: string[] }).blockers.slice(0, 1) });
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
const giveMana = (s: GameState, n = 30, player: PlayerId = 0) => {
  // 準備で置くマナは「このターンに置いた枚数」に数えない
  const put0 = s.players[player].manaPutThisTurn;
  const out = Array.from({ length: n }, () => {
    const m = put(s, player, T.mana.id, 'mana');
    s.cards[m].tapped = false;
    return m;
  });
  s.players[player].manaPutThisTurn = put0;
  return out;
};
/** 手札に置いて召喚する・唱える */
const play = (s: GameState, cardId: string, extra: Record<string, unknown> = {}, pick?: Pick) => {
  giveMana(s);
  const iid = put(s, 0, cardId, 'hand');
  return { s: settle(act(s, { type: 'PLAY_CARD', player: 0, iid, ...extra } as Action), pick), iid };
};
const attack = (s: GameState, attacker: string, pick?: Pick, player: PlayerId = 0) => settle(act(s, { type: 'ATTACK', player, attacker, target: { kind: 'player' } } as Action), pick);
const zone = (s: GameState, iid: string) => s.cards[iid].zone;
const endTurn = (s: GameState, pick?: Pick) => settle(act(s, { type: 'END_TURN', player: s.activePlayer }), pick);
const size = (s: GameState, p: PlayerId, z: ZoneName) => s.players[p].zones[z].length;
const shields = (s: GameState, p: PlayerId, n: number) => Array.from({ length: n }, () => put(s, p, T.plain.id, 'shield'));
const move = (s: GameState, iid: string, to: ZoneName) => {
  new Ctx(s, reg).moveCard(iid, to);
};

const full = (list: { name: string; support?: string }[]) => list.filter((c) => c.support !== 'full').map((c) => c.name);

describe('例文31：読み取り', () => {
  it('すべて全自動で読める', () => expect(full([...Object.values(C), ...Object.values(D), ...Object.values(E)])).toEqual([]));
});

describe('例文31：挙動（依頼1）', () => {
  it('破壊された時、手札のツインパクトクリーチャーだけ出せる', () => {
    const s0 = newGame();
    const z = put(s0, 0, C.zenon.id, 'battle');
    const tw = put(s0, 0, T.twin.id, 'hand');
    const pl = put(s0, 0, T.plain.id, 'hand');
    const { s } = play(s0, T.kill.id, {}, (p) => (p.candidates?.includes(z) ? [z] : undefined));
    expect([zone(s, tw), zone(s, pl)]).toEqual(['battle', 'hand']);
  });
  it('各プレイヤーのマナのツインパクト呪文を唱え、持ち主がエレメント側を出す', () => {
    const s0 = newGame();
    const mine = put(s0, 0, T.twin.id, 'mana');
    const theirs = put(s0, 1, T.twin.id, 'mana');
    for (let i = 0; i < 3; i++) put(s0, 1, T.mana.id, 'mana');
    const hand = size(s0, 0, 'hand');
    const { s } = play(s0, C.minogami.id);
    expect([zone(s, mine), zone(s, theirs)]).toEqual(['battle', 'battle']);
    expect(size(s, 0, 'hand')).toBe(hand + 2);
  });
  it('墓地の闇の呪文を実行し、{xB}能力も使えて山札の下へ', () => {
    const s0 = newGame();
    shields(s0, 0, 1);
    const sp = put(s0, 0, C.superSpell.id, 'graveyard');
    const hand = size(s0, 0, 'hand');
    const { s } = play(s0, C.zadan.id);
    expect(size(s, 0, 'hand')).toBe(hand + 2);
    expect(s.players[0].zones.deck[0]).toBe(sp);
  });
  it.each([true, false])('捨てたカードが同じ名前（%s）の時だけシールドを墓地に置く', (same) => {
    const s0 = newGame();
    put(s0, 1, T.plain.id, 'battle');
    if (!same) for (const x of [...s0.players[1].zones.hand]) move(s0, x, 'deck');
    shields(s0, 1, 1);
    // 手札に戻る1枚だけが手札：同じ名前になる。違う名前は、戻した後に残る別のカードを置く
    if (!same) put(s0, 1, T.big.id, 'hand');
    const { s } = play(s0, C.jack.id);
    if (same) expect(size(s, 1, 'shield')).toBe(0);
    else expect(size(s, 1, 'shield')).toBe(size(s, 1, 'graveyard') && s.players[1].zones.graveyard.some((x) => s.cards[x].cardId === T.plain.id) ? 0 : 1);
  });
  it('攻撃しているクリーチャーよりコストが小さいものだけ出せる', () => {
    const s0 = newGame();
    const b = put(s0, 0, C.bolt.id, 'battle');
    const small = put(s0, 0, T.cheap.id, 'hand');
    const big = put(s0, 0, T.big.id, 'hand');
    let offered: string[] = [];
    const s = attack(s0, b, (p) => {
      if (p.candidates?.includes(small)) offered = p.candidates;
      return undefined;
    });
    expect(offered).not.toContain(big);
    expect(zone(s, small)).toBe('battle');
  });
  it('EXライフのシールドはS・トリガーを持つ', () => {
    const s0 = newGame();
    const { s } = play(s0, C.justice.id);
    const sh = s.players[0].zones.shield.at(-1)!;
    expect(s.cards[sh].exShield).toBe(true);
    expect(new Ctx(s, reg)['hasShieldTrigger'](0, sh)).toBe(true);
  });
  it('エレメントを2つ破壊して5マナで唱える', () => {
    const s0 = newGame();
    giveMana(s0, 5);
    const a = put(s0, 0, T.plain.id, 'battle');
    const b = put(s0, 0, T.plain.id, 'battle');
    const d = put(s0, 0, C.decision.id, 'hand');
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: d, alt: 0 } as Action));
    expect([zone(s, a), zone(s, b), zone(s, d)]).toEqual(['graveyard', 'graveyard', 'graveyard']);
  });
  it('このターンに選んでいないものだけ選べる', () => {
    const s0 = newGame();
    put(s0, 0, C.forest.id, 'battle');
    const [a, b] = [put(s0, 0, T.plain.id, 'battle'), put(s0, 0, T.plain.id, 'battle')];
    const counts: number[] = [];
    let s = s0;
    for (const x of [a, b]) s = play(s, T.kill.id, {}, (p) => {
      if (p.options) counts.push(p.options.length);
      return p.candidates?.includes(x) ? [x] : undefined;
    }).s;
    expect(counts.filter((n) => n === 2)).toHaveLength(1);
  });
  it('ターンの終わりに手札から：合計7以上を戻して出る', () => {
    const s0 = newGame();
    const f = put(s0, 0, C.fuji.id, 'hand');
    const [a, b] = [put(s0, 0, T.joker.id, 'battle'), put(s0, 0, T.joker.id, 'battle')];
    const s = endTurn(s0);
    expect([zone(s, a), zone(s, b), zone(s, f)]).toEqual(['hand', 'hand', 'battle']);
  });
  it('ターンの終わりにエレメントの数だけ見て1枚を実行する', () => {
    const s0 = newGame();
    put(s0, 0, C.king.id, 'battle');
    put(s0, 0, T.plain.id, 'battle');
    let seen = 0;
    const before = size(s0, 0, 'battle');
    const s = endTurn(s0, (p) => {
      if (p.candidates) seen = Math.max(seen, p.candidates.length);
      return undefined;
    });
    expect(seen).toBe(2);
    expect(size(s, 0, 'battle')).toBeGreaterThanOrEqual(before);
  });
  it('表向きにしたツインパクトは1枚ずつ手札かマナへ', () => {
    const s0 = newGame();
    const x = top(s0, 0, T.twin.id);
    const y = top(s0, 0, T.twin.id);
    let k = 0;
    const { s } = play(s0, C.reveal.id, {}, (p) => (p.options ? [String(k++ % 2)] : undefined));
    expect([zone(s, x), zone(s, y)].sort()).toEqual(['hand', 'mana']);
  });
  it('山札の上のジョーカーズもJ・O・Eで召喚できる', () => {
    const s0 = newGame();
    put(s0, 0, C.drama.id, 'battle');
    const j = top(s0, 0, T.joker.id);
    giveMana(s0, 2);
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: j, alt: 0 } as Action));
    expect(zone(s, j)).toBe('battle');
  });
});

/** 呪文を、{xB}能力を使ってもよい状態で唱える */
const xb = (s: GameState, cardId: string) => {
  giveMana(s);
  const iid = put(s, 0, cardId, 'hand');
  s.cards[iid].superBack = true;
  return settle(act(s, { type: 'PLAY_CARD', player: 0, iid } as Action));
};

describe('例文31：挙動（依頼2）', () => {
  it('バズレンダの{O}能力：見たカードを手札かマナへ', () => {
    const s0 = newGame();
    const x = top(s0, 0, T.plain.id);
    const { s } = play(s0, D.buzz.id, {}, (p) => (p.kind === 'selectCards' ? p.candidates?.slice(0, 1) : ['0']));
    expect(['hand', 'mana']).toContain(zone(s, x));
  });
  it('コストの合計が捨てたカードのコスト以下になるように破壊する', () => {
    const s0 = newGame();
    const cheap = put(s0, 1, T.cheap.id, 'battle');
    const big = put(s0, 1, T.big.id, 'battle');
    const d = put(s0, 0, T.joker.id, 'hand');
    const { s } = play(s0, D.sum.id, {}, (p) => (p.candidates?.includes(d) ? [d] : p.candidates));
    expect([zone(s, cheap), zone(s, big)]).toEqual(['graveyard', 'battle']);
  });
  it('山札の下の3枚からジョーカーズを出し、残りは上へ', () => {
    const s0 = newGame();
    const b = put(s0, 0, D.best.id, 'battle');
    const j = put(s0, 0, T.joker.id, 'deck');
    new Ctx(s0, reg)['moveTo'](j, 'deck', 0, false);
    const rest = s0.players[0].zones.deck.slice(1, 3);
    const s = attack(s0, b);
    expect(zone(s, j)).toBe('battle');
    expect(s.players[0].zones.deck.slice(-2).sort()).toEqual([...rest].sort());
  });
  it('選んだクリーチャーはバトル中破壊されない', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.plain.id, 'battle');
    const { s } = play(s0, D.jbig.id, {}, (p) => (p.options ? ['0'] : p.candidates?.includes(a) ? [a] : undefined));
    expect(s.cards[a].keywordsUntil?.keywords.battleImmuneVsPowerAtMost).toBe(1e9);
  });
  it('離れた時にブロッカーを与える', () => {
    const s0 = newGame();
    const l = put(s0, 0, D.leave.id, 'battle');
    const a = put(s0, 0, T.plain.id, 'battle');
    const { s } = play(s0, T.kill.id, {}, (p) => (p.candidates?.includes(l) ? [l] : undefined));
    expect(s.cards[a].keywordsUntil?.keywords.blocker).toBe(true);
  });
  it('タップしていればアンタップして攻撃先を変える', () => {
    const s0 = newGame();
    shields(s0, 0, 1);
    s0.activePlayer = 1;
    s0.phase = 'attack';
    const g = put(s0, 0, D.guard.id, 'battle');
    s0.cards[g].tapped = true;
    const foe = put(s0, 1, T.plain.id, 'battle');
    const s = attack(s0, foe, (p) => (p.kind === 'block' ? [g] : undefined), 1);
    expect(size(s, 0, 'shield')).toBe(1);
    expect(zone(s, g)).toBe('graveyard');
  });
  it('ディスタスをマナゾーンに置いたらアンタップ', () => {
    const s0 = newGame();
    put(s0, 0, D.konda.id, 'battle');
    s0.phase = 'charge';
    const m = put(s0, 0, distas.id, 'hand');
    s0.cards[m].tapped = false;
    const s = settle(act(s0, { type: 'CHARGE_MANA', player: 0, iid: m } as Action));
    expect(s.cards[m].tapped).toBe(false);
  });
  it('攻撃の前にドローしたカードは別のコストで使える', () => {
    const s0 = newGame();
    const v = top(s0, 0, D.vivid.id);
    giveMana(s0, 2);
    new Ctx(s0, reg)['draw'](0, 1);
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: v, alt: 0 } as Action));
    expect(zone(s, v)).toBe('battle');
  });
  it('このクリーチャーだけなら離れない', () => {
    const s0 = newGame();
    const a = put(s0, 0, D.alone.id, 'battle');
    const { s } = play(s0, T.kill.id, {}, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect(zone(s, a)).toBe('battle');
  });
  it('パワー-3000で破壊する', () => {
    const s0 = newGame();
    const a = put(s0, 1, T.plain.id, 'battle');
    const { s } = play(s0, D.minus.id);
    expect(zone(s, a)).toBe('graveyard');
  });
  it('{xB}：いずれかの墓地の呪文を唱えて山札の下へ', () => {
    const s0 = newGame();
    const sp = put(s0, 1, T.draw.id, 'graveyard');
    const s = xb(s0, D.grimoire.id);
    expect(s.players[1].zones.deck[0]).toBe(sp);
  });
  it('{xB}：このターン相手のクリーチャーが破壊された時にシールドを墓地へ', () => {
    const s0 = newGame();
    shields(s0, 1, 2);
    const a = put(s0, 1, T.plain.id, 'battle');
    let s = xb(s0, D.dodonga.id);
    s = play(s, T.kill.id, {}, (p) => (p.candidates?.includes(a) ? [a] : undefined)).s;
    expect(size(s, 1, 'shield')).toBe(1);
  });
});

describe('例文31：挙動（依頼3）', () => {
  it('O・ドライブ：支払ったコストの能力だけ使う', () => {
    const s0 = newGame();
    const g = put(s0, 0, T.plain.id, 'graveyard');
    const { s } = play(s0, E.drive.id, {}, (p) => (p.kind === 'selectCards' ? p.candidates?.slice(0, 1) : undefined));
    expect(zone(s, g)).toBe('battle');
  });
  it('リンクしていなければ相手は破壊されない', () => {
    const s0 = newGame();
    const foe = put(s0, 1, T.plain.id, 'battle');
    const { s } = play(s0, E.apollo.id);
    expect(zone(s, foe)).toBe('battle');
  });
  it.each([5, 4])('龍マナ武装：ドラゴン%i体の時', (n) => {
    const s0 = newGame();
    const a = put(s0, 0, E.suisho.id, 'battle');
    dragonMana(s0, n);
    const j = put(s0, 0, jack2.id, 'hand');
    const s = attack(s0, a);
    expect(zone(s, j)).toBe(n >= 5 ? 'battle' : 'hand');
  });
  it('相手の墓地の呪文を唱えて、相手の山札の下へ', () => {
    const s0 = newGame();
    const a = put(s0, 0, E.kugo.id, 'battle');
    const sp = put(s0, 1, T.draw.id, 'graveyard');
    const s = attack(s0, a);
    expect(s.players[1].zones.deck[0]).toBe(sp);
  });
  it('シールドとクリーチャーと手札を墓地へ', () => {
    const s0 = newGame();
    const foe = put(s0, 1, T.plain.id, 'battle');
    const h = put(s0, 1, T.big.id, 'hand');
    shields(s0, 1, 2);
    const { s } = play(s0, E.mouja.id);
    expect([zone(s, foe), zone(s, h), size(s, 1, 'shield')]).toEqual(['graveyard', 'graveyard', 1]);
  });
  it('相手の山札の上の呪文を唱える', () => {
    const s0 = newGame();
    const sp = top(s0, 1, T.draw.id);
    const hand = size(s0, 0, 'hand');
    const { s } = play(s0, E.kuebiko.id);
    expect(zone(s, sp)).toBe('graveyard');
    expect(size(s, 0, 'hand')).toBe(hand + 1);
  });
  it('破壊された時、Jack-Pot5枚を戻して追加ターン', () => {
    const s0 = newGame();
    const a = put(s0, 0, E.encore.id, 'battle');
    Array.from({ length: 5 }, () => put(s0, 0, jack.id, 'mana'));
    const { s } = play(s0, T.kill.id, {}, (p) => (p.candidates?.includes(a) ? [a] : p.candidates?.slice(0, p.max)));
    expect(s.players[0].extraTurns).toBe(1);
  });
  it('攻撃の終わりに手札に戻してドラゴンの上に置く', () => {
    const s0 = newGame();
    const a = put(s0, 0, E.return_.id, 'battle');
    const d = put(s0, 0, dragon.id, 'battle');
    shields(s0, 1, 1);
    const s = attack(s0, a, (p) => (p.candidates?.includes(d) ? [d] : undefined));
    expect(zone(s, a)).toBe('battle');
    expect(s.cards[a].under).toContain(d);
  });
  it('超次元に置いたドラゴンになる', () => {
    const s0 = newGame();
    const a = put(s0, 0, E.stars.id, 'battle');
    const d = put(s0, 0, dragon.id, 'hand');
    shields(s0, 1, 1);
    const s = attack(s0, a, (p) => (p.candidates?.includes(d) ? [d] : undefined));
    expect(s.cards[a].becomes?.cardId).toBe(dragon.id);
    expect(power(structuredClone(s), reg, a)).toBe(5000);
  });
  it('見た残りは山札の下へ', () => {
    const s0 = newGame();
    const a = put(s0, 0, E.land.id, 'battle');
    const x = top(s0, 0, T.big.id);
    const y = top(s0, 0, T.big.id);
    shields(s0, 1, 1);
    const s = attack(s0, a);
    expect(s.players[0].zones.deck.slice(0, 2).sort()).toEqual([x, y].sort());
  });
  it.each([3, 4])('ジョーカーズの合計が%i+1の時の攻撃可否', (n) => {
    const s0 = newGame();
    const a = put(s0, 0, E.hottare.id, 'battle');
    Array.from({ length: n }, () => put(s0, 0, T.joker.id, 'mana'));
    expect(keywords(structuredClone(s0), reg, a).cannotAttack ?? false).toBe(n + 1 < 5);
  });
  it('生徒会組の数だけパワーが上がる', () => {
    const s0 = newGame();
    const a = put(s0, 0, E.mega.id, 'battle');
    put(s0, 0, seito.id, 'battle');
    put(s0, 0, seito.id, 'battle');
    expect(power(structuredClone(s0), reg, a)).toBe(13000);
  });
  it('ドラゴンがバトルする時パワー2倍', () => {
    const s0 = newGame();
    put(s0, 0, E.teitetsu.id, 'battle');
    const d = put(s0, 0, dragon.id, 'battle');
    const foe = put(s0, 1, strong.id, 'battle');
    s0.cards[foe].tapped = true;
    const s = settle(act(s0, { type: 'ATTACK', player: 0, attacker: d, target: { kind: 'creature', iid: foe } } as Action));
    // 5000が2倍で、8000に勝つ
    expect([zone(s, d), zone(s, foe)]).toEqual(['battle', 'graveyard']);
  });
  it('Jack-Potが3枚あればもう1枚', () => {
    const s0 = newGame();
    Array.from({ length: 3 }, () => put(s0, 0, jack.id, 'mana'));
    const before = size(s0, 0, 'mana');
    const { s } = play(s0, E.seizou.id);
    expect(size(s, 0, 'mana')).toBe(before + 30 + 2);
  });
  it('ドラゴン7体なら異なる名前のJack-Potを出す', () => {
    const s0 = newGame();
    dragonMana(s0, 7);
    const a = put(s0, 0, jack.id, 'hand');
    const b = put(s0, 0, jack2.id, 'mana');
    const { s } = play(s0, E.cheese.id);
    expect([zone(s, a), zone(s, b)]).toEqual(['battle', 'battle']);
  });
  it('表向きにしたコスト以下は攻撃できない', () => {
    const s0 = newGame();
    const j = put(s0, 0, jack2.id, 'hand');
    const small = put(s0, 1, T.cheap.id, 'battle');
    const big = put(s0, 1, T.big.id, 'battle');
    const { s } = play(s0, E.zana.id, {}, (p) => (p.candidates?.includes(j) ? [j] : undefined));
    const c = structuredClone(s);
    expect([!!keywords(c, reg, small).cannotAttack, !!keywords(c, reg, big).cannotAttack]).toEqual([true, false]);
  });
  it('龍マナ武装で自分のS・トリガー', () => {
    const s0 = newGame();
    const x = put(s0, 0, E.zanaTrigger.id, 'hand');
    expect(new Ctx(s0, reg)['hasShieldTrigger'](0, x)).toBe(false);
    dragonMana(s0, 5);
    expect(new Ctx(s0, reg)['hasShieldTrigger'](0, x)).toBe(true);
  });
  it('生徒会組はドラゴンの数だけコストが下がる', () => {
    const s0 = newGame();
    put(s0, 0, E.ashu.id, 'battle');
    put(s0, 0, dragon.id, 'battle');
    const x = put(s0, 0, seito.id, 'hand');
    expect(effectiveCost(structuredClone(s0), reg, 0, x)).toBe(2);
  });
  it('相手がカードを使った時、手札の枚数以下の水のロスト・クルセイダーを出す', () => {
    const s0 = newGame();
    s0.activePlayer = 1;
    put(s0, 0, E.fukafuchi.id, 'battle');
    const x = put(s0, 0, crusader.id, 'hand');
    giveMana(s0, 30, 1);
    const sp = put(s0, 1, T.draw.id, 'hand');
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 1, iid: sp } as Action));
    expect(zone(s, x)).toBe('battle');
  });
});
