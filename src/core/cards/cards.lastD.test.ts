import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { keywords, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// officialLastD.ts の文

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { name: string; abilities: string[]; civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (f: F) => ({ ...base, name: f.name, race: f.race ?? 'テスト', civilization: f.civ ?? '闇', type: f.type ?? 'クリーチャー', power: f.power ?? '1000', cost: f.cost ?? '1', abilities: f.abilities });
let no = 0;
const mk = (...faces: F[]) => convertOfficialCard({ id: `of-${no++}`, detailUrl: '', faces: faces.map(face) } as never);

const c = (name: string, ability: string | string[], o: Partial<F> = {}) => mk({ name, abilities: [ability].flat(), ...o });
const spell = (name: string, ability: string | string[], o: Partial<F> = {}) => c(name, ability, { type: '呪文', power: '', ...o });

const C = {
  pika: spell('ぴか', 'このターン、自分のクリーチャー１体に「スピードアタッカー」を与える。そのクリーチャーのこのターン最初の攻撃の終わりにアンタップする。'),
  smaller: spell('ちいさい', 'このターン、クリーチャーが攻撃する時、そのクリーチャーよりパワーが小さい相手のクリーチャーを１体選び、破壊する。'),
  toll: c('るんば', '相手のクリーチャーが自分を攻撃する時、相手は自分自身のマナゾーンにない文明の数、マナゾーンのカードをタップしてもよい。そうしない場合、その攻撃を中止する。'),
  yaza: c('やざ', 'このクリーチャーをバトルゾーンに出した時、そのターン、バトルゾーンにある相手の進化ではないクリーチャーすべてのパワーは500になる。'),
  bal: c('ばる', 'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある自分と相手のクリーチャーを１体ずつ選ぶ。そのターン、その自分のクリーチャーに含まれるカード１枚につき、選んだ相手クリーチャーのパワーは-2000される。(パワーが０以下のクリーチャーは破壊される)'),
  aza: c('あざ', '他のクリーチャーをすべて破壊する。自分のシールドを１枚選び、その後、このクリーチャーは自分の残りのシールドをすべてブレイクする。相手のシールドを１枚選び、その後、このクリーチャーは相手の残りのシールドをすべてブレイクする。'),
  jester: spell('じぇすた', 'カードを３枚引く。その後、相手は自身のシールドを３枚まで選び、持ち主の手札に加えてもよい。こうして相手が手札に加えたシールド１枚につき、自分の手札を１枚、山札の一番下に置く。'),
  tonfa: spell('とんふぁ', 'このターン、バトルゾーンにある自分のクリーチャー１体のパワーは+6000され、シールドをさらに１枚ブレイクする。そのクリーチャーがこのターン攻撃する時、攻撃の後、そのクリーチャーを破壊してもよい。'),
  toudai: c('とうだい', 'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を見て、そのうちの１枚を見せる。見せた１枚か見せなかった２枚のどちらかを相手に選ばせる。選ばれた方を自分の手札に加え、残りを墓地に置く。'),
  maxim: c('まきしまむ', 'このクリーチャーがバトルゾーンに出た時、自分の山札の上から２枚を表向きにする。相手はそれらのカードと同じコストを持つ自身のクリーチャーをすべて、好きな順序で山札の下に置く。その後、自分は、表向きにしたカードを好きな順序で山札の下に置く。'),
  gaga: c('がが', 'このクリーチャーがアンタップされた時、自分の山札を一番下の２枚を残してすべて引く。その後、「S・トリガー」付き呪文を好きな枚数コストを支払わずに唱え、「S・トリガー」付きクリーチャーを好きな数コストを支払わずに召喚してもよい。'),
  bonsuke: c('ぼんすけ', 'このクリーチャーは、自分の他のクリーチャーを１体破壊しなければ、自分のターンのはじめにアンタップしない。'),
  intel: c('いんてり', '山札以外のゾーンから自分の手札に呪文が加えられた時、それをコストを支払わずに唱えてもよい。'),
  same: c('がろう', '自分のターン中、水または火の呪文を自分の手札から唱えた時、自分の山札を見る。その呪文と同じ名前の呪文を１枚選び、山札をシャッフルしてから、コストを支払わずに唱えてもよい。'),
  god: c('るなてぃっく', 'このクリーチャーを召喚する時、自分のマナゾーンにあるゴッドのマナの数字は、１のかわりに３になる。', { cost: '9' }),
  carrot: c('きゃろっと', 'このクリーチャーが出た時、このターン中にバトルゾーンから、墓地またはマナゾーンに置かれた自分のカードを好きな枚数、手札に戻す。'),
  megans: c('めがんす', '相手のターン中、相手のマナゾーンからカードが離れる時、相手のシールドをひとつ選び、持ち主の手札に加える。'),
  shinobiGuard: c('ふうた', 'バトルゾーンにある自分のシノビが山札の一番下に置かれる時、自分のマナゾーンのカードを１枚、かわりに墓地に置いてもよい。'),
  bottomer: spell('したへ', '自分のクリーチャーを１体選び、山札の一番下に置く。'),
  forever: c('ふぉーえばー', '極限ファイナル革命：このクリーチャーがバトルゾーンに出た時、このゲーム中に自分の他の「ファイナル革命」をまだ使っていなければ、ハムカツ団を好きな数、自分の手札からマナゾーンに置いてもよい。このクリーチャーは、こうしてマナゾーンに置いたカード１枚につきシールドをさらに１つブレイクする。'),
  shaba: c('しゃば', '自分のターンのはじめに、自分が負けるまでジャンケンする。５連勝以上したら、自分の山札を見る。その中から進化以外のクリーチャーを好きな数選んでバトルゾーンに出してもよい。その後、山札から好きな枚数のカードを選んで手札に加えてもよい。その後、山札をシャッフルする。'),
  tsura: c('つら', '自分の手札にあるアンノウン・クリーチャーすべてに「水晶ソウル２」を、自分の手札にあるゼニス・クリーチャーすべてに「水晶ソウル３」を与える。'),
  kaigen: c('かいげん', 'このタマシードが出た時、相手のクリーチャーを１体選び、持ち主の手札に戻す。それが多色クリーチャーなら、次の自分のターンのはじめまで、相手は戻したクリーチャーと同じ名前のクリーチャーを出せない。', { type: 'タマシード', power: '' }),
  maximilian: c('まくしみりあん', '自分が唱えたナイト呪文の能力を、追加でもう一度使ってもよい。'),
  shake: c('しゃけ', 'クリーチャーを自分の手札から捨てた時、NEOクリーチャー１体の下に置いてもよい。'),
  sapphire: c('さふぁいあ', '各ターン、クリーチャーがはじめて自分以外のプレイヤーを攻撃する時、自分の山札の上から１枚目をシールド化してもよい。その後、攻撃クリーチャーの持ち主はカードを１枚引いてもよい。'),
  chaos: spell('こんとん', '各プレイヤーは自身のマナゾーンにあるカードを１枚ずつ選ぶ。自分はそれらすべてを裏向きにしてもよい。'),
  pirorin: c('ぴろろん', ['シールド・フォース(このクリーチャーをバトルゾーンに出す時、自分のシールドを１枚選んでもよい。そのシールドがシールドゾーンにある間、このクリーチャーは次の能力を得る)', '自分がカードを引く時、かわりにその２倍の枚数のカードを引いてもよい。そうした場合、引いたカード２枚につき自分の手札を１枚、好きな順序で山札の一番下に置く。']),
  samo: c('さもにおん', 'このクリーチャーが攻撃する時、各プレイヤーは自身の山札の上から１枚目を表向きにする。そのカードが両方呪文で、コストが異なる場合、コストの大きい呪文を表向きにしたプレイヤーがコストを支払わずに唱えてもよい。表向きにしたカードが両方クリーチャーで、パワーが異なる場合、パワーの大きいクリーチャーを表向きにしたプレイヤーがコストを支払わずに召喚してもよい。'),
  kankuro: spell('かんくろう', 'このターン、自分のクリーチャーが相手を攻撃しブロックされた時、相手のシールドを１枚ブレイクする。'),
  ranja: c('らんじゃ', 'これをクリーチャーに付けた時、相手のクリーチャーを１体選ぶ。これを付けたクリーチャーに付いているオーラ１枚につき、そのターン、そのクリーチャーのパワーを－3000する。（パワー０以下のクリーチャーは破壊される）', { type: 'オレガ・オーラ', power: '' }),
  ryuzaku: c('りゅざーく', 'これをクリーチャーに付けた時、またはこれを付けたクリーチャーが攻撃する時、コスト５以下のオーラを１枚、自分の墓地から選び、そのクリーチャーに付ける。', { type: 'オレガ・オーラ', power: '', cost: '7' }),
  forbidden: c('ふういん', ['このカードから封印が外された時、そのターン、自分のクリーチャー１体に「パワーアタッカー+2222」を与える。', 'このカードから封印が外された時、そのターン、自分のクリーチャー１体に「スレイヤー」を与える。']),
  zeron: c('ぜろん', '零龍カードは離れない。', { type: '零龍の儀', power: '' }),
  shinki: spell('しんいき', 'バトルゾーンにある自分のクリーチャーをすべて、マナゾーンに置く。その後、進化ではないデーモン・コマンドと進化デーモン・コマンドを１体ずつ、自分のマナゾーンからバトルゾーンに出す。'),
  gyaku: c('ぎゃく', '極限ファイナル革命：このクリーチャーが出た時、このゲーム中に自分が他の「ファイナル革命」をまだ使っていなければ、次のターン、相手のパワー1000000以下のクリーチャーは、自分を攻撃できない。'),
  momo: c('ももきんぐ', 'このクリーチャーが出た時、相手のディスペクターを１体選んでもよい。そのクリーチャーの「EXライフ」シールドをすべて持ち主の墓地に置き、その後、その選んだクリーチャーとこのクリーチャーをバトルさせる。', { power: '9000' }),
  ageage: c('アゲアゲ実況 DJ ・ショー', 'このクリーチャーをバトルゾーンから自分の手札に戻した時、相手プレイヤーとジャンケンで勝敗を決める。自分が勝った場合、《アゲアゲ実況 DJ ・ショー》を自分の手札からバトルゾーンに出してもよい。'),
  mohito: c('もひーと', '自分のターンのはじめに、自分の手札を裏向きにして相手に１枚選ばせ、それをすべてのプレイヤーに見せる。そのカードが進化ではないクリーチャーであれば、自分のクリーチャーを１体、バトルゾーンから手札に戻してもよい。そうした場合、手札から見せたクリーチャーをバトルゾーンに出す。'),
  hydra: c('はいどら', '相手がコストを支払わずにクリーチャーを召喚した時または呪文を唱えた時、相手はカードを１枚、自身のマナゾーンから選んで墓地に置く。 (ゲーム開始時、サイキック・クリーチャーは山札には含めず、自分の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す)'),
  slot: c('すろっとん', 'このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を表向きにする。それらが３枚ともジョーカーズであれば、その中からクリーチャーを１体バトルゾーンに出してもよい。その後、残りの２枚の中から、それと同じコストのカードをすべて手札に加えてもよい。残りを好きな順序で自分の山札の一番下に置く。'),
  blockerFoe: c('ぶろっかー', 'ブロッカー'),
  zabaiku: mk({ name: 'ざば/ぶん', abilities: ['スピードアタッカー', '---', 'ぶん', '２', '呪文', '相手のパワー4000以下のクリーチャーを１体、破壊する。'] }, { name: 'ざば/ぶん', abilities: [], type: '', civ: '' }),
};
const T = {
  body: c('からだ', [], { power: '3000' }),
  big: c('おおきい', [], { power: '9000', cost: '7' }),
  god: c('ごっど', [], { race: 'ゴッド', civ: '闇' }),
  draw: spell('どろー', 'カードを１枚引く。', { civ: '水' }),
  kill: spell('はかい', '相手のクリーチャーを１体破壊する。', { civ: '火' }),
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  dark: c('やみ', [], {}),
  knight: spell('ないと', 'カードを１枚引く。', { race: 'ナイト' }),
  neo: c('ねお', [], { type: 'NEOクリーチャー' }),
  demon: c('でーもん', [], { race: 'デーモン・コマンド' }),
  joker: c('じょーかー', [], { race: 'ジョーカーズ', cost: '2' }),
  trigger: spell('とりがー', 'カードを１枚引く。', { cost: '1' }),
  costly: spell('たかい', 'カードを２枚引く。', { cost: '5' }),
  aura: c('おーら', [], { type: 'オレガ・オーラ', power: '' }),
  blocker: c('ぶろっく', 'ブロッカー', { power: '1000' }),
  selfDestroy: spell('じばく', '自分のクリーチャーを１体破壊する。'),
  selfBounce: spell('もどす', '自分のクリーチャーを１体、手札に戻す。'),
  disp: c('でぃすぺ', [], { race: 'ディスペクター' }),
  discard: spell('すてる', '自分の手札を１枚捨てる。'),
  shinobi: c('しのび', [], { race: 'シノビ' }),
  hamu: c('はむ', [], { race: 'ハムカツ団' }),
  unknown: c('あんのうん', [], { race: 'アンノウン', cost: '6' }),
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


const ids = (p: P, ...x: string[]) => (x.every((i) => p.candidates?.includes(i)) ? x : undefined);

const cast = (s: GameState, card: { id: string }, pick?: (p: P) => string[] | undefined) => play(s, card.id, {}, pick);
const onBoard = (s: GameState, p: PlayerId, card: { id: string }) => put(s, p, card.id, 'battle');
const zoneN = (s: GameState, p: PlayerId, z: 'shield' | 'mana' | 'battle' | 'hand' | 'deck') => s.players[p].zones[z].length;

describe('officialLastD', () => {
  it('手動が残らない', () => {
    for (const card of Object.values(C)) expect(JSON.stringify(card), card.name).not.toContain('"type":"manual"');
    for (const card of Object.values(C)) expect(card.support, card.name).toBe('full');
  });
  it('呪文側が能力欄に並んだツインパクトは2面になる', () => {
    expect(C.zabaiku.twin?.name).toBe('ぶん');
  });
  it('ピーカプ：最初の攻撃の終わりにアンタップする', () => {
    const s = newGame();
    const a = onBoard(s, 0, T.body);
    put(s, 1, T.dark.id, 'shield');
    let r = cast(s, C.pika).s;
    r = attack(r, a);
    expect(r.cards[a].tapped).toBe(false);
  });
  it('攻撃したクリーチャーより小さい相手を破壊する', () => {
    const s = newGame();
    const a = onBoard(s, 0, T.big);
    const foe = onBoard(s, 1, T.body);
    const r = attack(cast(s, C.smaller).s, a);
    expect(zone(r, foe)).toBe('graveyard');
  });
  it('ルンバ：マナを払わなければ攻撃中止', () => {
    const s = newGame();
    onBoard(s, 1, C.toll);
    const a = onBoard(s, 0, T.body);
    put(s, 1, T.dark.id, 'shield');
    const r = attack(s, a, () => []);
    expect(zoneN(r, 1, 'shield')).toBe(1);
  });
  it('パワー500になる', () => {
    const s = newGame();
    const foe = onBoard(s, 1, T.big);
    const r = cast(s, C.yaza).s;
    expect(power(r, reg, foe)).toBe(500);
  });
  it('含まれるカードの数だけ下がる', () => {
    const s = newGame();
    const foe = onBoard(s, 1, T.big);
    const me = onBoard(s, 0, T.body);
    const r = cast(s, C.bal, (p) => ids(p, me) ?? ids(p, foe)).s;
    expect(power(r, reg, foe)).toBe(7000);
  });
  it('アザファウスト：シールドを1枚ずつ残す', () => {
    const s = newGame();
    const foe = onBoard(s, 1, T.body);
    for (const p of [0, 1] as PlayerId[]) for (let i = 0; i < 3; i++) put(s, p, T.dark.id, 'shield');
    const r = cast(s, C.aza).s;
    expect(zone(r, foe)).toBe('graveyard');
    expect([zoneN(r, 0, 'shield'), zoneN(r, 1, 'shield')]).toEqual([1, 1]);
  });
  it('ジェスター：手札にした枚数だけ下に置く', () => {
    const s = newGame();
    for (let i = 0; i < 3; i++) put(s, 1, T.dark.id, 'shield');
    const r = cast(s, C.jester).s;
    expect(zoneN(r, 1, 'hand')).toBe(3);
    expect(zoneN(r, 0, 'hand')).toBe(0);
  });
  it('トンファー：攻撃の後に破壊できる', () => {
    const s = newGame();
    const a = onBoard(s, 0, T.body);
    for (let i = 0; i < 3; i++) put(s, 1, T.dark.id, 'shield');
    let r = cast(s, C.tonfa).s;
    expect(power(r, reg, a)).toBe(9000);
    expect(keywords(r, reg, a).extraBreak).toBe(1);
    r = attack(r, a);
    expect(zone(r, a)).toBe('graveyard');
  });
  it('東大：見せた1枚か残り2枚を相手が選ぶ', () => {
    const r = cast(newGame(), C.toudai).s;
    expect(zoneN(r, 0, 'hand')).toBe(1);
    expect(r.players[0].zones.graveyard.length).toBe(2);
  });
  it('マキシマム：同じコストを山札の下へ', () => {
    const s = newGame();
    const foe = onBoard(s, 1, T.body);
    top(s, 0, T.body.id);
    const r = cast(s, C.maxim).s;
    expect(zone(r, foe)).toBe('deck');
  });
  it('ガガ：アンタップで山札を2枚残して引く', () => {
    const s = newGame();
    const g = onBoard(s, 0, C.gaga);
    s.cards[g].tapped = true;
    const r = endTurn(endTurn(s));
    expect(zoneN(r, 0, 'deck')).toBeLessThanOrEqual(2);
  });
  it('シャバダバドゥー以外の置換：シノビは下に置かれる代わりにマナを墓地へ', () => {
    const s = newGame();
    onBoard(s, 0, C.shinobiGuard);
    const n = onBoard(s, 0, T.shinobi);
    const m = put(s, 0, T.dark.id, 'mana');
    new Ctx(s, reg).moveCard(put(s, 0, T.body.id, 'hand'), 'graveyard');
    const r = cast(s, C.bottomer, (p) => ids(p, n)).s;
    expect(zone(r, n)).toBe('battle');
    expect(r.players[0].zones.graveyard.filter((x) => r.cards[x].cardId === T.mana.id || x === m).length).toBe(1);
  });
  it('ハムカツ団をマナに置いた数だけシールドを多くブレイク', () => {
    const s = newGame();
    const h = put(s, 0, T.hamu.id, 'hand');
    const r = cast(s, C.forever, (p) => ids(p, h));
    expect(zone(r.s, h)).toBe('mana');
    expect(keywords(r.s, reg, r.iid).extraBreak).toBe(1);
  });
  it('ジャンケンに5連勝するまで何も起きず、負けたら終わる', () => {
    const s = newGame();
    onBoard(s, 0, C.shaba);
    const r = endTurn(endTurn(s));
    expect(r.pending).toBeFalsy();
  });
  it('水晶ソウル：裏向きのマナを2として数える', () => {
    const s = newGame();
    onBoard(s, 0, C.tsura);
    put(s, 0, T.dark.id, 'mana');
    for (let i = 0; i < 3; i++) s.cards[put(s, 0, T.dark.id, 'mana')].faceUp = false;
    const iid = put(s, 0, T.unknown.id, 'hand');
    expect(zone(settle(act(s, { type: 'PLAY_CARD', player: 0, iid })), iid)).toBe('battle');
  });
  it('多色を戻すと同じ名前は出せない', () => {
    const s = newGame();
    const foe = onBoard(s, 1, T.mana);
    const r = cast(s, C.kaigen).s;
    expect(zone(r, foe)).toBe('hand');
    giveMana(r, 5, 1);
    const t = endTurn(r);
    expect(() => act(t, { type: 'PLAY_CARD', player: 1, iid: foe })).toThrow('出せません');
  });
  it('ボンスケ：他を破壊した時だけアンタップする', () => {
    const s = newGame();
    const b = onBoard(s, 0, C.bonsuke);
    const other = onBoard(s, 0, T.body);
    s.cards[b].tapped = true;
    const r = endTurn(endTurn(s));
    expect([zone(r, other), r.cards[b].tapped]).toEqual(['graveyard', false]);
  });
  it('インテリエイル：シールドから手札の呪文を唱える', () => {
    const s = newGame();
    onBoard(s, 0, C.intel);
    const sp = put(s, 0, T.draw.id, 'shield');
    new Ctx(s, reg).moveCard(sp, 'hand');
    const r = cast(s, T.body).s;
    expect(zone(r, sp)).toBe('graveyard');
  });
  it('同じ名前の呪文を山札から唱える', () => {
    const s = newGame();
    onBoard(s, 0, C.same);
    const inDeck = put(s, 0, T.kill.id, 'deck');
    const r = cast(s, T.kill).s;
    expect(zone(r, inDeck)).toBe('graveyard');
  });
  it('ナイト呪文をもう一度使う', () => {
    const s = newGame();
    onBoard(s, 0, C.maximilian);
    const r = cast(s, T.knight).s;
    expect(zoneN(r, 0, 'hand')).toBe(2);
  });
  it('捨てたクリーチャーをNEOの下に置く', () => {
    const s = newGame();
    onBoard(s, 0, C.shake);
    const neo = onBoard(s, 0, T.neo);
    const d = put(s, 0, T.body.id, 'hand');
    const r = cast(s, T.discard, (p) => ids(p, d)).s;
    expect(r.cards[neo].under).toContain(d);
  });
  it('ゴッドのマナは3', () => {
    const s = newGame();
    for (let i = 0; i < 3; i++) put(s, 0, T.god.id, 'mana');
    const iid = put(s, 0, C.god.id, 'hand');
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid }));
    expect(zone(r, iid)).toBe('battle');
  });
  it('このターン離れたカードを手札に戻す', () => {
    const s = newGame();
    const a = onBoard(s, 0, T.body);
    new Ctx(s, reg).moveCard(a, 'graveyard');
    const r = cast(s, C.carrot).s;
    expect(zone(r, a)).toBe('hand');
  });
  it('メガンス：相手のマナが離れたらシールドを手札に', () => {
    const s = newGame();
    onBoard(s, 0, C.megans);
    put(s, 1, T.dark.id, 'shield');
    const m = put(s, 1, T.dark.id, 'mana');
    s.activePlayer = 1;
    new Ctx(s, reg).moveCard(m, 'graveyard');
    s.activePlayer = 1;
    const mine = put(s, 1, T.body.id, 'hand');
    giveMana(s, 3, 1);
    const r = settle(act(s, { type: 'PLAY_CARD', player: 1, iid: mine }));
    expect(zoneN(r, 1, 'shield')).toBe(0);
  });
  it('ペンダット：攻撃でシールドを足して引く', () => {
    const s = newGame();
    onBoard(s, 0, C.sapphire);
    const a = onBoard(s, 0, T.body);
    put(s, 1, T.dark.id, 'shield');
    const r = attack(s, a);
    expect([zoneN(r, 0, 'shield'), zoneN(r, 0, 'hand')]).toEqual([1, 1]);
  });
  it('各プレイヤーのマナを裏向きにする', () => {
    const s = newGame();
    put(s, 1, T.dark.id, 'mana');
    const r = cast(s, C.chaos).s;
    for (const p of [0, 1]) expect(r.players[p].zones.mana.filter((x) => r.cards[x].faceUp === false).length).toBe(1);
  });
  it('ピロロン：2倍引いて1枚下に置く', () => {
    const s = newGame();
    put(s, 0, T.dark.id, 'shield');
    const r = cast(s, C.pirorin).s;
    const r2 = cast(r, T.draw).s;
    expect(r2.players[0].zones.hand.length).toBe(1);
    expect(r2.players[0].zones.deck.length).toBe(r.players[0].zones.deck.length - 1);
  });
  it('サモニオン：コストの大きい呪文を唱える', () => {
    const s = newGame();
    const a = onBoard(s, 0, C.samo);
    put(s, 1, T.dark.id, 'shield');
    top(s, 0, T.costly.id);
    top(s, 1, T.trigger.id);
    const r = attack(s, a);
    expect(zoneN(r, 0, 'hand')).toBe(2);
  });
  it('カンクロウ：ブロックされたら1枚ブレイク', () => {
    const s = newGame();
    const a = onBoard(s, 0, T.big);
    const b = onBoard(s, 1, C.blockerFoe);
    for (let i = 0; i < 2; i++) put(s, 1, T.dark.id, 'shield');
    let r = cast(s, C.kankuro).s;
    r = settle(act(act(r, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'player' } }), { type: 'RESPOND', player: 1, selected: [b] }));
    expect([zone(r, b), zoneN(r, 1, 'shield')]).toEqual(['graveyard', 1]);
  });
  it('ランジャ：オーラ1枚につき-3000', () => {
    const s = newGame();
    onBoard(s, 0, T.body);
    const foe = onBoard(s, 1, T.big);
    const r = cast(s, C.ranja).s;
    expect(power(r, reg, foe)).toBe(6000);
  });
  it('リュザーク：墓地のオーラを付ける', () => {
    const s = newGame();
    const host = onBoard(s, 0, T.body);
    const g = put(s, 0, T.aura.id, 'graveyard');
    const r = cast(s, C.ryuzaku).s;
    expect(r.cards[g].equippedTo).toBe(host);
  });
  it('封印が外された時', () => {
    const s = newGame();
    const h = onBoard(s, 0, C.forbidden);
    const seal = put(s, 0, T.dark.id, 'hand');
    new Ctx(s, reg).moveCard(seal, 'deck');
    s.players[0].zones.deck = s.players[0].zones.deck.filter((x) => x !== seal);
    (s.cards[h].seals ??= []).push(seal);
    s.cards[seal].zone = 'seal' as never;
    const ctx = new Ctx(s, reg);
    ctx.moveCard(seal, 'graveyard');
    const r = settle(cast(s, T.body).s);
    expect(keywords(r, reg, h).slayer).toBe(true);
  });
  it('零龍カードは離れない', () => {
    const s = newGame();
    const z = onBoard(s, 0, C.zeron);
    const r = cast(s, T.selfDestroy, (p) => ids(p, z)).s;
    expect(zone(r, z)).toBe('battle');
  });
  it('大地と悪魔の神域', () => {
    const s = newGame();
    const a = onBoard(s, 0, T.body);
    const d = put(s, 0, T.demon.id, 'mana');
    const r = cast(s, C.shinki, (p) => ids(p, d)).s;
    expect([zone(r, a), zone(r, d)]).toEqual(['mana', 'battle']);
  });
  it('ファイナル革命：相手は自分を攻撃できない', () => {
    const s = newGame();
    const foe = onBoard(s, 1, T.body);
    const r = cast(s, C.gyaku).s;
    expect(keywords(r, reg, foe).cannotAttackPlayers).toBe(true);
  });
  it('ディスペクターのEXライフを外してバトルする', () => {
    const s = newGame();
    const foe = onBoard(s, 1, T.disp);
    const ex = put(s, 1, T.dark.id, 'shield');
    s.cards[foe].exLifeShield = ex;
    const r = cast(s, C.momo).s;
    expect([zone(r, ex), zone(r, foe)]).toEqual(['graveyard', 'graveyard']);
  });
  it('アゲアゲ：戻されたらジャンケン', () => {
    const s = newGame();
    const a = onBoard(s, 0, C.ageage);
    const r = cast(s, T.selfBounce, (p) => ids(p, a)).s;
    expect(r.log.some((l) => l.text.startsWith('ジャンケン'))).toBe(true);
  });
  it('モヒート：手札を見せて入れ替える', () => {
    const s = newGame();
    const m = onBoard(s, 0, C.mohito);
    const h = put(s, 0, T.body.id, 'hand');
    const r = endTurn(endTurn(s));
    expect([zone(r, m), zone(r, h)]).toEqual(['hand', 'battle']);
  });
  it('ハイドラ：コストを払わずに唱えた相手はマナを墓地へ', () => {
    const s = newGame();
    onBoard(s, 1, C.hydra);
    giveMana(s, 2);
    const sp = put(s, 0, T.trigger.id, 'hand');
    const ctx = new Ctx(s, reg);
    ctx.emit({ type: 'SPELL_CAST', player: 0, iid: sp, free: true });
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: put(s, 0, T.body.id, 'hand') }));
    expect(r.players[0].zones.graveyard.length).toBe(1);
  });
  it('スロットン：3枚ともジョーカーズなら出す', () => {
    const s = newGame();
    for (let i = 0; i < 3; i++) top(s, 0, T.joker.id);
    const r = cast(s, C.slot).s;
    expect([zoneN(r, 0, 'battle'), zoneN(r, 0, 'hand')]).toEqual([2, 2]);
  });
});
