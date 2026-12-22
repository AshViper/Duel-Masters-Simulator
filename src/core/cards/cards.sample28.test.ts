import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { canAttackWith, canPlay, canPlayAlt, effectiveCost, keywords } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 例文28：手動だった能力（linePatterns.ts）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { name: string; abilities: string[]; civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (f: F) => ({ ...base, name: f.name, race: f.race ?? 'テスト', civilization: f.civ ?? '闇', type: f.type ?? 'クリーチャー', power: f.power ?? '1000', cost: f.cost ?? '1', abilities: f.abilities });
let no = 0;
const mk = (...faces: F[]) => convertOfficialCard({ id: `s28-${no++}`, detailUrl: '', faces: faces.map(face) } as never);
const spell = (name: string, text: string, o: Partial<F> = {}) => mk({ name, abilities: [text], type: '呪文', power: '', ...o });
const STP = '{STP} S・トリガー・プラス（このカードを自分のシールドゾーンから手札に加える時、コストを支払わずにすぐ実行してもよい。それが相手のターンで、そのターン中に自分のシールドが２つ以上ブレイクされていれば、このカードに {x+} 能力を与える）';

const C = {
  ryuen: mk({ name: '竜炎', civ: '火', cost: '1', type: '呪文', power: '', abilities: [STP, '相手のパワー4000以下のクリーチャーを１体選び、破壊する。', '{x+} このターン、クリーチャーが攻撃する時、その攻撃の終わりにそのクリーチャーを破壊する。'] }),
  roast: mk({ name: 'ロースト', civ: '闇/火', cost: '5', power: '7000', abilities: ['このクリーチャーが攻撃する時、他のエレメントを１つ選び、破壊する。こうして自分のエレメントを破壊したら、このクリーチャーをアンタップする。'] }),
  scorch: mk({ name: 'スコーチ', civ: '火', cost: '3', power: '2000', abilities: ['自分のターンのはじめに、このクリーチャーを破壊してもよい。そうしたら、自分の山札の上から１枚を見る。それがコスト５以下のクリーチャーなら出してもよい。こうして出さなければ、それを手札に加える。'] }),
  picador: mk({ name: 'ピカドール', civ: '光/闇', cost: '3', power: '3000', abilities: ['このクリーチャーが出た時、自分のシールドゾーンにあるカードを１枚見る。それがコスト３以下のクリーチャーなら出してもよい。こうして出さなければ、手札に加える。その「S・トリガー」は使えない。'] }),
  senritsu: mk({ name: 'センリツ', civ: '水/闇', cost: '5', power: '7000', abilities: ['コストを支払うかわりに、呪文を６枚、自分の墓地から好きな順序で山札の下に置いて、このクリーチャーを召喚してもよい。'] }),
  gokusotsu: mk({ name: 'ゴクソツ', civ: '闇/自然', cost: '6', power: '12000', abilities: ['ナイトラッシュ [dn03] （このクリーチャーを [dn03] 支払って自分の墓地から召喚してもよい。そうしたら、このターン、このクリーチャーはプレイヤーを攻撃でき、このターンの終わりに山札の下に置かれる）', 'このクリーチャーが自分の墓地から出た時、自分のクリーチャーを１体マナゾーンに置く。'] }),
  amarashiki: mk({ name: 'アマラシキ', civ: '無色', cost: '2', power: '1000', abilities: ['このクリーチャーが出た時、自分のマナゾーンにあるカードを１枚裏向きにし、その後、自分の山札の上から１枚を表向きにする。それがゼニス・カードまたは無色カードなら手札に加える。それ以外なら山札の下に置く。'] }),
  malpia: mk({ name: 'マルピア', civ: '闇/火', cost: '3', power: '12000', abilities: ['スピードアタッカー', 'このターンにエレメントが破壊されていなければ、このクリーチャーは攻撃できない。'] }),
  totoro: mk({ name: '深像', civ: '水/闇', cost: '4', power: '', type: 'タマシード', abilities: ['このタマシードが出た時または離れた時、相手のクリーチャーを２体選ぶ。相手はその中から１体を破壊し、もう１体を手札に戻す。'] }),
  gamma: mk({ name: 'ガンマ', civ: '光/闇', cost: '2', power: '1500', abilities: ['各ターンに１度、自分のクリーチャーを召喚する時、自分のシールドを１つ墓地に置いてもよい。そうしたら、そのクリーチャーの召喚コストを２少なくする。ただしコストは０以下にならない。'] }),
  ranran: mk({ name: 'ランラン', civ: '水/闇', cost: '3', power: '3000', abilities: ['このクリーチャーが出た時、相手の手札を見て１枚選び、捨てさせる。その後、各プレイヤーはカードを１枚引く。'] }),
  zetter: mk({ name: 'ゼッテル', civ: '闇', cost: '2', power: '1000', abilities: ['自分のアビス・クリーチャーを召喚する時、コストを２少なくしてもよい。そうしたら、このクリーチャーを破壊する。そのアビスのコストは０以下にならない。'] }),
  getsumen: mk({ name: '月面', civ: '無色', cost: '2', power: '', type: 'フィールド', abilities: ['自分のマナゾーンにあるツインパクトカードは、すべての文明を持つ。'] }),
  karakasa: spell('傘打', '自分の墓地またはマナゾーンにあるクリーチャーを１体選ぶ。このターン、そのクリーチャーをそのゾーンから召喚してもよい。'),
  suisen: mk({ name: 'スイセン', civ: '闇/自然', cost: '2', power: '2000', abilities: ['自分は、マナチャージステップのマナチャージを墓地から行ってもよい。'] }),
  manji: mk({ name: 'マンジー', civ: '闇', cost: '8', power: '10000', abilities: ['J無月の門：各ターンの終わりに、自分の、魔導具またはジョーカーズと、墓地にある魔導具カードまたはジョーカーズ・カードを合計６つ選び、その上にこのクリーチャーを、自分の手札または墓地からコストを支払わずに召喚してもよい。'] }),
  headgirl: mk({ name: 'ヘッドガール', civ: '水', cost: '3', power: '2000', race: 'リキッド・ピープル', abilities: ['S・バック：リキッド・ピープルまたはハンター（指定のカードを自分のシールドゾーンから手札に加える時、そのカードを捨ててもよい。そうしたら、コストを支払わずにこのカードを実行する）'] }),
  jorando: mk({ name: 'ジョランド', civ: '火', cost: '7', power: '10000', abilities: ['このクリーチャーが攻撃する時、カードを１枚引き、自分の手札を１枚捨てる。その後、相手のパワー9000以下のクリーチャーを１体選び、破壊する。こうしてジョーカーズ・クリーチャーまたはビートジョッキー・クリーチャーを捨てたら、そのカードの「このクリーチャーが出た時」で始まる能力を１つ使ってもよい。'] }),
  elite: mk({ name: 'エリート', civ: '水', cost: '4', power: '1000', race: 'リキッド・ピープル', abilities: ['このクリーチャーが出た時、カードを１枚引く。その後、このクリーチャーから進化できる、水のコスト５以下のクリーチャーを１体、自分の手札からこの上に置いてもよい。'] }),
  dias: mk({ name: 'ディアス', civ: '闇', cost: '3', power: '18000', abilities: ['このクリーチャーが攻撃する時、プレイヤー１人の墓地からカードを４枚選んでもよい。その持ち主は、それを好きな順序で山札の下に置く。そうしたら、相手は、バトルゾーンまたは手札にある自身のカードを１枚選び、山札の下に置く。'] }),
  balom: mk({ name: 'ドールバロム', civ: '闇', cost: '10', power: '15000', abilities: ['このクリーチャーが出た時またはこのクリーチャーの「EXライフ」シールドが離れた時、次の中から１回選ぶ。\n▶相手は自身の手札を表向きにし、その中から闇ではないカードをすべて捨てる。\n▶闇ではないクリーチャーをすべて破壊する。\n▶相手のマナゾーンにある闇ではないカードはすべて、次の自分のターンのはじめまでアンタップしない。'] }),
  kusabira: mk({ name: 'クサビラ', civ: '自然', cost: '6', power: '12000', abilities: ['このクリーチャーが召喚によって出た時、または自分のターンのはじめにアンタップした時、自分の山札の上から２枚までマナゾーンに置く。その後、自分のマナゾーンにカードが12枚以上あれば、相手は自身のクリーチャーを２体選んでマナゾーンに置き、自分はクリーチャーを２体まで自分のマナゾーンから出す。'] }),
  wedding: mk({ name: 'ウェディング', civ: '無色', cost: '13', power: '13000', abilities: ['このクリーチャーの召喚コストを、相手のエレメントの文明１つにつき２少なくする。', 'このクリーチャーが召喚によって出た時、無色ではないクリーチャーをすべてシールド化する。その後、自分の無色クリーチャー１体につき、相手は自身の手札を１枚選び、シールド化する。'] }),
  dream: spell('逆転撃', 'コスト７以下のエレメントを１つ、自分の超次元ゾーンから出す。それがウエポンなら、自分のクリーチャーに装備する。その後、自分と相手のクリーチャーを１体ずつ選んでもよい。その２体をバトルさせる。'),
  apophis: mk({ name: 'アポフィス', civ: '火', cost: '5', power: '8000', abilities: ['このクリーチャーが召喚によって出た時または自分のターンのはじめに、カードを２枚引き、自分の手札を１枚相手に見ないで選ばせ、捨てる。それが火のクリーチャーなら、自分の墓地から出す。このターン、そのクリーチャーに「スピードアタッカー」を与え、このターンの終わりに破壊する。'] }),
  vulcan: mk({ name: 'ヴァルカン', civ: '自然', cost: '6', power: '12600', abilities: ['メテオバーン：相手のクリーチャーが出て、その能力がトリガーする時、かわりにこのクリーチャーの下にあるカードを１枚墓地に置く。（その能力はトリガーしない）'] }),
  jS: mk({ name: 'jS', civ: '水/闇', cost: '5', power: '6000', abilities: ['各ターンに１度、自分の墓地から呪文を唱えてもよい。そうしたら、それを唱えた後、墓地のかわりに山札の下に置く。', '自分の墓地にあるカードの実行コストを２少なくする。ただしコストは０以下にならない。'] }),
  noir: mk({ name: 'ノワール', civ: '闇/火', cost: '2', power: '2000', abilities: ['自分のフェニックス・クリーチャーの召喚コストを１少なくする。そのコストが６以上なら、追加で１少なくする。ただしコストは０以下にならない。'] }),
  platinum: mk({ name: 'プラチナム', civ: '水', cost: '3', power: '1000', abilities: ['自分の手札が13枚以上あれば、自分のターンに１度、水のカードを自分の手札からコストを支払わずに実行してもよい。'] }),
  agony: mk({ name: 'アゴニー', civ: '闇/自然', cost: '10', power: '15000', abilities: ['このクリーチャーが出た時、クリーチャーを好きな数、自分の墓地から出す。その後、相手はクリーチャーを好きな数、自身の墓地から出す。これらのクリーチャーが出ることによって起こる効果やルールはすべて無視する。'] }),
  momomugen: mk({ name: 'モモ', civ: '水/闇/火/自然', cost: '99', power: '99', abilities: ['多色ではない、クリーチャーの能力と呪文の効果を無視する。'] }),
  dondon: spell('ドンドン', '自分の山札の上から５枚を見る。その中から１枚を表向きにして手札に加え、残りを好きな順序で山札の下に置く。こうして火または自然のカードを表向きにしたら、クリーチャーを１体選び、持ち主の手札に戻してもよい。'),
  scotch: mk({ name: 'スコッチ', civ: '火', cost: '8', power: '8000', abilities: ['このクリーチャーが出た時、自分のマナゾーンにあるカードと同じ文明を持つ、コスト４以下のドラグハート・ウエポンを１つ、自分の超次元ゾーンから出し、このクリーチャーに装備する。'] }),
  pandora: mk({ name: 'パンドラ', civ: '水/自然', cost: '3', power: '', type: 'フィールド', abilities: ['各ターンに１度、自分の超次元ゾーンからカードを実行してもよい。それがウエポンなら、自分のクリーチャーに装備する。（コストは支払う）', '自分の超次元ゾーンからカードを実行する時、自分のマナゾーンにあるカードをすべての文明を持つかのようにタップしてもよい。'] }),
  purin: mk({ name: 'プリン', civ: '光/水/闇/火/自然', cost: '6', power: '8000', abilities: ['自分のクリーチャーを [lwdfn05]支払って召喚してもよい。そうしたら、このターンの終わりに、そのクリーチャーをバトルゾーンから自分の超次元ゾーンに置く。'] }),
  aito: spell('勝負', '自分のクリーチャーを１体選ぶ。次の自分のターンのはじめまで、そのクリーチャーに「ブロッカー」と「スピードアタッカー」を与え、それは破壊されない。このターン、そのクリーチャーの最初の攻撃の終わりに、そのクリーチャーをアンタップする。'),
  balomraise: mk({ name: 'レイズ', civ: '闇/火', cost: '8', power: '12000', abilities: ['自分のコスト２以上の進化クリーチャーが攻撃する時、このクリーチャーを [ff01]支払って召喚してもよい。'] }),
};
const T = {
  dark: mk({ name: 'やみ', abilities: [] }),
  fire: mk({ name: 'ひ', civ: '火', abilities: [] }),
  water: mk({ name: 'みず', civ: '水', cost: '2', abilities: [] }),
  abyss: mk({ name: 'あびす', race: 'アビスロイヤル', abilities: [], cost: '3' }),
  joker: mk({ name: 'じょー', civ: '火', race: 'ジョーカーズ', abilities: ['このクリーチャーが出た時、カードを１枚引く。'] }),
  hunter: mk({ name: 'はんたー', race: 'ハンター', abilities: [] }),
  onEnter: mk({ name: 'どろい', abilities: ['このクリーチャーが出た時、カードを１枚引く。'] }),
  twin: mk({ name: 'ついん', civ: '火', abilities: [] }, { name: 'じゅもん', civ: '火', cost: '2', type: '呪文', power: '', abilities: ['カードを１枚引く。'] }),
  kill: spell('はかい', '自分のクリーチャーを１体破壊する。'),
  evo: mk({ name: 'しんか', civ: '水', cost: '3', type: '進化クリーチャー', race: 'リキッド・ピープル', abilities: ['進化：自分のリキッド・ピープル１体の上に置く。'] }),
  phoenix6: mk({ name: 'ふぇに6', civ: '火', cost: '6', race: 'ファイアー・バード/フェニックス', abilities: [] }),
  phoenix7: mk({ name: 'ふぇに7', civ: '火', cost: '7', race: 'フェニックス', abilities: [] }),
  big: mk({ name: 'おおきい', power: '9000', abilities: [] }),
  bolt: spell('どろー', 'カードを１枚引く。', { civ: '闇', cost: '3' }),
  mana: mk({ name: 'まな', civ: '光/水/闇/火/自然', abilities: [] }),
  weapon: mk({ name: 'うえぽん', civ: '火', cost: '2', type: 'ドラグハート・ウエポン', power: '', abilities: [] }),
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
const endTurn = (s: GameState) => settle(act(s, { type: 'END_TURN', player: s.activePlayer }));

describe('例文28：読み取り', () => {
  it('すべて全自動で読める', () => {
    expect([...Object.values(C), ...Object.values(T)].filter((c) => c.support !== 'full').map((c) => c.name)).toEqual([]);
  });
});

/** 相手のターンの終わりまで進めて、自分のターンを始める */
const nextOwnTurn = (s: GameState, pick?: (p: P) => string[] | undefined) => settle(act(endTurn(s), { type: 'END_TURN', player: 1 }), pick);
const ids = (p: P, ...x: string[]) => (x.every((i) => p.candidates?.includes(i)) ? x : undefined);

describe('例文28：挙動', () => {
  it('S・トリガー・プラス：このターン、攻撃したクリーチャーは攻撃の終わりに破壊される', () => {
    let s = newGame();
    s.activePlayer = 1;
    s.players[0].shieldsBrokenThisTurn = 1;
    const t = put(s, 0, C.ryuen.id, 'shield');
    put(s, 0, T.water.id, 'shield');
    const first = put(s, 1, T.water.id, 'battle');
    const second = put(s, 1, T.water.id, 'battle');
    const spare = put(s, 1, T.water.id, 'battle');
    s = attack(s, first, (p) => ids(p, t) ?? ids(p, spare), 1);
    expect(zone(s, t)).toBe('graveyard');
    s = attack(s, second, undefined, 1);
    expect(zone(s, second)).toBe('graveyard');
  });
  it('こうして自分のエレメントを破壊したらアンタップする（相手のなら、しない）', () => {
    for (const owner of [0, 1] as PlayerId[]) {
      let s = newGame();
      const r = put(s, 0, C.roast.id, 'battle');
      const v = put(s, owner, T.dark.id, 'battle');
      s = attack(s, r, (p) => ids(p, v));
      expect(zone(s, v)).toBe('graveyard');
      expect(s.cards[r].tapped).toBe(owner === 1);
    }
  });
  it('こうして出さなければ、それを手札に加える', () => {
    let s = newGame();
    const c = put(s, 0, C.scorch.id, 'battle');
    const card = top(s, 0, T.bolt.id);
    top(s, 1, T.dark.id);
    s = nextOwnTurn(s);
    expect(zone(s, c)).toBe('graveyard');
    expect(zone(s, card)).toBe('hand');
  });
  it('こうして出さなければ、シールドは手札に加える（S・トリガーは使えない）／出せば手札に来ない', () => {
    for (const cardId of [T.bolt.id, T.dark.id]) {
      const s0 = newGame();
      const sh = put(s0, 0, cardId, 'shield');
      const { s } = play(s0, C.picador.id);
      expect(zone(s, sh)).toBe(cardId === T.dark.id ? 'battle' : 'hand');
      expect(s.pending).toBeFalsy();
    }
  });
  it('墓地の呪文6枚を山札の下に置いて召喚できる', () => {
    const s = newGame();
    const c = put(s, 0, C.senritsu.id, 'hand');
    const spells = Array.from({ length: 6 }, () => put(s, 0, T.bolt.id, 'graveyard'));
    expect(canPlayAlt(s, reg, 0, c, 0)).toBe(true);
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: c, alt: 0 }));
    expect(zone(r, c)).toBe('battle');
    expect(spells.every((x) => zone(r, x) === 'deck')).toBe(true);
  });
  it('墓地から出た時、自分のクリーチャーをマナゾーンに置く', () => {
    const s = newGame();
    const c = put(s, 0, C.gokusotsu.id, 'graveyard');
    const v = put(s, 0, T.dark.id, 'battle');
    giveMana(s);
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: c, alt: 0 }), (p) => ids(p, v));
    expect(zone(r, v)).toBe('mana');
  });
  it('マナを裏向きにし、山札の上が無色なら手札に加える', () => {
    const s = newGame();
    const card = top(s, 0, C.amarashiki.id);
    const { s: r } = play(s, C.amarashiki.id);
    expect(r.players[0].zones.mana.filter((m) => r.cards[m].faceUp === false).length).toBe(1);
    expect(zone(r, card)).toBe('hand');
  });
  it('このターンにエレメントが破壊されていなければ攻撃できない', () => {
    const s = newGame();
    const m = put(s, 0, C.malpia.id, 'battle');
    expect(canAttackWith(s, reg, 0, m)).toBe(false);
    const v = put(s, 0, T.dark.id, 'battle');
    const r = play(s, T.kill.id, {}, (p) => ids(p, v)).s;
    expect(canAttackWith(r, reg, 0, m)).toBe(true);
  });
  it('2体選び、相手が1体を破壊して1体を手札に戻す', () => {
    const s = newGame();
    const a = put(s, 1, T.dark.id, 'battle');
    const b = put(s, 1, T.water.id, 'battle');
    const { s: r } = play(s, C.totoro.id);
    expect([zone(r, a), zone(r, b)].sort()).toEqual(['graveyard', 'hand']);
  });
  it('シールドを墓地に置いて2少なく召喚（各ターンに1度）', () => {
    const s = newGame();
    put(s, 0, C.gamma.id, 'battle');
    const sh = put(s, 0, T.dark.id, 'shield');
    put(s, 0, T.dark.id, 'shield');
    giveMana(s, 1);
    const a = put(s, 0, T.abyss.id, 'hand');
    const b = put(s, 0, T.abyss.id, 'hand');
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: a, alt: 0 }), (p) => ids(p, sh));
    expect(zone(r, a)).toBe('battle');
    expect(zone(r, sh)).toBe('graveyard');
    giveMana(r, 1);
    expect(canPlayAlt(r, reg, 0, b, 0)).toBe(false);
  });
  it('各プレイヤーは引く', () => {
    const s = newGame();
    put(s, 1, T.dark.id, 'hand');
    const n = [s.players[0].zones.deck.length, s.players[1].zones.deck.length];
    const { s: r } = play(s, C.ranran.id);
    expect([r.players[0].zones.deck.length, r.players[1].zones.deck.length]).toEqual([n[0] - 1, n[1] - 1]);
  });
  it('このクリーチャーを破壊して2少なく召喚', () => {
    const s = newGame();
    const z = put(s, 0, C.zetter.id, 'battle');
    giveMana(s, 1);
    const a = put(s, 0, T.abyss.id, 'hand');
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: a, alt: 0 }));
    expect(zone(r, a)).toBe('battle');
    expect(zone(r, z)).toBe('graveyard');
  });
  it('ツインパクトのマナはすべての文明を持つ', () => {
    const s = newGame();
    const m = put(s, 0, T.twin.id, 'mana');
    const m2 = put(s, 0, T.twin.id, 'mana');
    s.cards[m].tapped = s.cards[m2].tapped = false;
    const c = put(s, 0, T.bolt.id, 'hand');
    const c2 = put(s, 0, T.water.id, 'hand');
    expect(canPlay(s, reg, 0, c2)).toBe(false);
    put(s, 0, C.getsumen.id, 'battle');
    expect(canPlay(structuredClone(s), reg, 0, c2)).toBe(true);
    expect(c).toBeTruthy();
  });
  it('選んだ墓地のクリーチャーを召喚できる', () => {
    const s = newGame();
    const g = put(s, 0, T.dark.id, 'graveyard');
    const { s: r } = play(s, C.karakasa.id, {}, (p) => ids(p, g));
    expect(canPlay(r, reg, 0, g)).toBe(true);
  });
  it('墓地からマナチャージできる', () => {
    const s = newGame();
    s.phase = 'charge';
    const g = put(s, 0, T.dark.id, 'graveyard');
    expect(() => act(s, { type: 'CHARGE_MANA', player: 0, iid: g })).toThrow();
    put(s, 0, C.suisen.id, 'battle');
    expect(zone(act(structuredClone(s), { type: 'CHARGE_MANA', player: 0, iid: g }), g)).toBe('mana');
  });
  it('J無月の門：各ターンの終わりに、合計6つ選んだ上に召喚する', () => {
    const s = newGame();
    const c = put(s, 0, C.manji.id, 'graveyard');
    const mats = Array.from({ length: 6 }, (_, i) => put(s, 0, T.joker.id, i < 3 ? 'battle' : 'graveyard'));
    const r = endTurn(s);
    expect(zone(r, c)).toBe('battle');
    expect(r.cards[c].under.length).toBe(mats.length);
  });
  it('S・バック：種族を指定する形（クリーチャーを出す）', () => {
    let s = newGame();
    s.activePlayer = 1;
    const sh = put(s, 0, T.hunter.id, 'shield');
    const h = put(s, 0, C.headgirl.id, 'hand');
    const a = put(s, 1, T.dark.id, 'battle');
    s = attack(s, a, undefined, 1);
    expect(zone(s, sh)).toBe('graveyard');
    expect(zone(s, h)).toBe('battle');
  });
  it('こうしてジョーカーズを捨てたら、その出た時の能力を使う', () => {
    let s = newGame();
    const j = put(s, 0, C.jorando.id, 'battle');
    const card = put(s, 0, T.joker.id, 'hand');
    const v = put(s, 1, T.dark.id, 'battle');
    const n = s.players[0].zones.deck.length;
    s = attack(s, j, (p) => ids(p, card) ?? ids(p, v));
    expect(zone(s, card)).toBe('graveyard');
    expect(s.players[0].zones.deck.length).toBe(n - 2);
  });
  it('このクリーチャーから進化できるクリーチャーを手札から上に置ける', () => {
    const s = newGame();
    const e = put(s, 0, T.evo.id, 'hand');
    const { s: r, iid } = play(s, C.elite.id, {}, (p) => ids(p, e));
    expect(zone(r, e)).toBe('battle');
    expect(r.cards[e].under).toContain(iid);
  });
  it('墓地の4枚を山札の下に置いたら、相手は自身のカードを1枚山札の下に置く', () => {
    let s = newGame();
    const d = put(s, 0, C.dias.id, 'battle');
    const g = Array.from({ length: 4 }, () => put(s, 1, T.dark.id, 'graveyard'));
    const h = put(s, 1, T.water.id, 'hand');
    s = attack(s, d, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    expect(g.every((x) => zone(s, x) === 'deck')).toBe(true);
    expect(zone(s, h)).toBe('deck');
  });
  it('3つから1回選ぶ（闇ではないクリーチャーをすべて破壊）', () => {
    const s = newGame();
    const dark = put(s, 1, T.dark.id, 'battle');
    const water = put(s, 1, T.water.id, 'battle');
    const { s: r } = play(s, C.balom.id, {}, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    expect(zone(r, water)).toBe('graveyard');
    expect(zone(r, dark)).toBe('battle');
  });
  it('召喚で出た時：マナに置き、12枚以上なら相手の2体をマナに、自分は2体まで出す', () => {
    const s = newGame();
    const a = put(s, 1, T.dark.id, 'battle');
    const b = put(s, 1, T.water.id, 'battle');
    const n = s.players[0].zones.deck.length;
    const { s: r } = play(s, C.kusabira.id);
    expect(r.players[0].zones.deck.length).toBe(n - 2);
    expect([zone(r, a), zone(r, b)]).toEqual(['mana', 'mana']);
  });
  it('自分のターンのはじめにアンタップした時だけ', () => {
    for (const tapped of [true, false]) {
      let s = newGame();
      const c = put(s, 0, C.kusabira.id, 'battle');
      s.cards[c].tapped = tapped;
      top(s, 1, T.dark.id);
      const before = s.players[0].zones.mana.length;
      s = nextOwnTurn(s);
      expect(s.players[0].zones.mana.length - before).toBe(tapped ? 2 : 0);
    }
  });
  it('相手のエレメントの文明1つにつき2少ない', () => {
    const s = newGame();
    const c = put(s, 0, C.wedding.id, 'hand');
    put(s, 1, T.dark.id, 'battle');
    put(s, 1, T.water.id, 'battle');
    expect(effectiveCost(s, reg, 0, c)).toBe(9);
  });
  it('無色クリーチャー1体につき、相手は手札を1枚シールド化する', () => {
    const s = newGame();
    const h = put(s, 1, T.dark.id, 'hand');
    const { s: r } = play(s, C.wedding.id);
    expect(zone(r, h)).toBe('shield');
  });
  it('ウエポンなら装備し、選んで2体をバトルさせる', () => {
    const s = newGame();
    const w = put(s, 0, T.weapon.id, 'hyperspatial');
    const mine = put(s, 0, T.big.id, 'battle');
    const opp = put(s, 1, T.dark.id, 'battle');
    const { s: r } = play(s, C.dream.id, {}, (p) => ids(p, w) ?? ids(p, mine) ?? ids(p, opp));
    expect(r.cards[w].equippedTo).toBe(mine);
  });
  it('捨てたのが火のクリーチャーなら墓地から出し、終わりに破壊する', () => {
    const s = newGame();
    top(s, 0, T.fire.id);
    top(s, 0, T.fire.id);
    const { s: r, iid } = play(s, C.apophis.id);
    const back = r.players[0].zones.battle.filter((x) => x !== iid);
    expect(back.length).toBe(1);
    expect(keywords(r, reg, back[0]).speedAttacker).toBe(true);
    expect(zone(endTurn(r), back[0])).toBe('graveyard');
  });
  it('メテオバーン：下のカードを墓地に置いて、相手の出た時の能力を止める', () => {
    let s = newGame();
    const v = put(s, 1, C.vulcan.id, 'battle');
    const u = put(s, 1, T.dark.id, 'hand');
    new Ctx(s, reg).moveCard(u, 'deck');
    s.players[1].zones.deck.splice(s.players[1].zones.deck.indexOf(u), 1);
    s.cards[u].zone = 'battle';
    s.cards[v].under = [u];
    const n = s.players[0].zones.deck.length;
    s = play(s, T.onEnter.id).s;
    expect(zone(s, u)).toBe('graveyard');
    expect(s.players[0].zones.deck.length).toBe(n);
  });
  it('墓地の呪文を2少なく唱え、山札の下に置く（各ターンに1度）', () => {
    const s = newGame();
    put(s, 0, C.jS.id, 'battle');
    giveMana(s, 2);
    const a = put(s, 0, T.bolt.id, 'graveyard');
    const b = put(s, 0, T.bolt.id, 'graveyard');
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: a, alt: 0 }));
    expect(zone(r, a)).toBe('deck');
    expect(r.players[0].zones.mana.filter((m) => r.cards[m].tapped).length).toBe(1);
    expect(canPlayAlt(r, reg, 0, b, 0)).toBe(false);
  });
  it('フェニックスは1少なく、元が7以上ならさらに1少ない', () => {
    const s = newGame();
    put(s, 0, C.noir.id, 'battle');
    const six = put(s, 0, T.phoenix6.id, 'hand');
    const seven = put(s, 0, T.phoenix7.id, 'hand');
    expect([effectiveCost(s, reg, 0, six), effectiveCost(s, reg, 0, seven)]).toEqual([5, 5]);
  });
  it('手札13枚以上なら、水のカードを支払わずに実行できる', () => {
    const s = newGame();
    put(s, 0, C.platinum.id, 'battle');
    const c = put(s, 0, T.water.id, 'hand');
    for (let i = 0; i < 11; i++) put(s, 0, T.dark.id, 'hand');
    expect(canPlayAlt(s, reg, 0, c, 0)).toBe(false);
    put(s, 0, T.dark.id, 'hand');
    expect(zone(settle(act(s, { type: 'PLAY_CARD', player: 0, iid: c, alt: 0 })), c)).toBe('battle');
  });
  it('好きな数を墓地から出し、出た時の能力は無視する', () => {
    const s = newGame();
    const mine = put(s, 0, T.onEnter.id, 'graveyard');
    const theirs = put(s, 1, T.onEnter.id, 'graveyard');
    const n = [s.players[0].zones.deck.length, s.players[1].zones.deck.length];
    const { s: r } = play(s, C.agony.id);
    expect([zone(r, mine), zone(r, theirs)]).toEqual(['battle', 'battle']);
    expect([r.players[0].zones.deck.length, r.players[1].zones.deck.length]).toEqual(n);
  });
  it('多色ではないクリーチャーの能力を無視する', () => {
    const s = newGame();
    put(s, 0, C.momomugen.id, 'battle');
    const n = s.players[0].zones.deck.length;
    const { s: r } = play(s, T.onEnter.id);
    expect(r.players[0].zones.deck.length).toBe(n);
  });
  it('表向きにしたのが火か自然なら、クリーチャーを手札に戻してもよい', () => {
    const s = newGame();
    const v = put(s, 1, T.dark.id, 'battle');
    const card = top(s, 0, T.fire.id);
    const { s: r } = play(s, C.dondon.id, {}, (p) => ids(p, card) ?? ids(p, v));
    expect(zone(r, card)).toBe('hand');
    expect(zone(r, v)).toBe('hand');
  });
  it('超次元ゾーンから同じ文明のウエポンを出して装備する', () => {
    const s = newGame();
    const w = put(s, 0, T.weapon.id, 'hyperspatial');
    const { s: r, iid } = play(s, C.scotch.id);
    expect(r.cards[w].equippedTo).toBe(iid);
  });
  it('超次元ゾーンから、すべての文明扱いで支払って実行し、ウエポンは装備する', () => {
    const s = newGame();
    put(s, 0, C.pandora.id, 'battle');
    const host = put(s, 0, T.dark.id, 'battle');
    const w = put(s, 0, T.weapon.id, 'hyperspatial');
    const m = Array.from({ length: 2 }, () => put(s, 0, T.water.id, 'mana'));
    m.forEach((x) => (s.cards[x].tapped = false));
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: w, alt: 0 }), (p) => ids(p, host));
    expect(r.cards[w].equippedTo).toBe(host);
  });
  it('5コストで召喚し、ターンの終わりに超次元ゾーンに置く', () => {
    const s = newGame();
    put(s, 0, C.purin.id, 'battle');
    giveMana(s, 5);
    const c = put(s, 0, T.dark.id, 'hand');
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: c, alt: 0 }));
    expect(zone(r, c)).toBe('battle');
    expect(zone(endTurn(r), c)).toBe('hyperspatial');
  });
  it('選んだクリーチャーはブロッカーとスピードアタッカーを得て、破壊されない', () => {
    const s = newGame();
    const c = put(s, 0, T.dark.id, 'battle');
    const { s: r } = play(s, C.aito.id);
    expect(keywords(r, reg, c)).toMatchObject({ blocker: true, speedAttacker: true, indestructible: true, untapAtFirstAttackEnd: true });
  });
  it('進化クリーチャーが攻撃する時、1マナ支払って召喚できる', () => {
    let s = newGame();
    const e = put(s, 0, T.evo.id, 'battle');
    const c = put(s, 0, C.balomraise.id, 'hand');
    giveMana(s, 1);
    s = attack(s, e);
    expect(zone(s, c)).toBe('battle');
  });
});
