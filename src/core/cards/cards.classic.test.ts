import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { attackTargets, blockersFor, effectiveCost, evolutionBases, keywords, playRestriction, power } from '../engine/queries';
import { getLegalActions } from '../engine/legal';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 初期の商品（DM-01〜05）の古い言い回し（officialClassic.ts）。文は公式サイトの表記のまま
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const c = (name: string, ability: string | string[], o: F = {}) =>
  convertOfficialCard({ id: `cl-${no++}`, detailUrl: '', faces: [{ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) }] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });
const ST = 'S(シールド)・トリガー(このカードをシールドゾーンから手札に加えるとき、コストを支払わずにすぐ使ってよい)';

const T = {
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  fire: c('ひのまな', [], { civ: '火' }),
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000', cost: '7' }),
  light: c('ひかり', [], { civ: '光', power: '2000' }),
  lightBlk: c('ひかりぶろ', 'ブロッカー', { civ: '光', power: '4000' }),
  darkBlk: c('やみぶろ', 'ブロッカー', { power: '3000' }),
  wall: c('かべ', ['ブロッカー', 'このクリーチャーは攻撃することができない。']),
  st: spell('とりがー', [ST, 'カードを1枚引く。'], { civ: '光' }),
  // DM-01
  sylph: c('シルフィ', 'このクリーチャーがバトルゾーンに出たとき、各プレイヤーはバトルゾーンにあるパワー3000以下のクリーチャーすべてを、それぞれの墓地に置く。', { power: '5000' }),
  kirias: c('キリアス', 'このクリーチャーがバトルゾーンから自分の墓地に置かれるとき、墓地に置くかわりに自分の手札に戻す。'),
  giga: c('ギガベロス', 'このクリーチャーがバトルゾーンに出たとき、バトルゾーンにある自分の他のクリーチャー２体を自分の墓地に置く。 そうしなければ、このクリーチャーを自分の墓地に置く。'),
  black: spell('ブラック・スレイヤー', 'このターン、自分のクリーチャーをブロックした相手クリーチャーはすべて、バトルに勝っても持ち主の墓地に置かれる。'),
  chaos: spell('カオス・ストライク', 'バトルゾーンにある相手のクリーチャーを１体選ぶ。\n\nこのターン、選んだクリーチャーがタップされていなくても攻撃できる。'),
  // DM-02
  tatsumaki: c('竜巻草', ['ブロッカー', 'このクリーチャーをブロックのためにタップしたときは、バトルのあとでアンタップする。'], { power: '9000' }),
  diamond: spell('ダイヤモンド・カッター', 'このターン、バトルゾーンにある自分のクリーチャーはすべて、たとえ召喚酔いであったり、「このクリーチャーは攻撃することができない」または「このクリーチャーは相手プレイヤーを攻撃できない」と書かれていても、相手プレイヤーを攻撃することができる。'),
  bone: c('ボーン・スライム', 'このクリーチャーは相手プレイヤーを攻撃したあと、持ち主の墓地に置かれる。'),
  // DM-03
  chaosFish: c('混沌魚', 'このクリーチャーが攻撃するとき、自分の山札から好きな枚数のカードを引いてよい。ただし、その枚数は、バトルゾーンにある自分の他の水のクリーチャーの数までであること。', { civ: '水' }),
  boomerang: spell('ライト・ブーメラン', 'この呪文を、自分の墓地ではなく自分のマナゾーンに置く。その後、自分のマナゾーンからカードを１枚選び、自分の手札に戻す。', { civ: '光' }),
  poison: spell('魔流毒', ['バトルゾーンにある自分の闇のクリーチャーを１体選び、自分の墓地に置かなければ、この呪文を唱えることはできない。', '自分のマナゾーンからクリーチャーを１体選び、自分の手札に戻す。']),
  shell: c('シェル・ポーチ', 'このクリーチャーがバトルゾーンに出たとき、バトルゾーンにある相手の進化クリーチャーを１体選び、そのクリーチャーの一番上のカードを持ち主の墓地に置いてよい。'),
  evo: c('しんか', '進化：自分のテスト1体の上に置く。', { type: '進化クリーチャー', power: '8000' }),
  hop: c('チッチ・ホッピー', '自分のマナゾーンにあるカードがすべて火のカードである間、このクリーチャーのパワーは+2000される。', { civ: '火' }),
  // DM-04
  arcadias: c('アルカディアス', 'このクリーチャーがバトルゾーンにある間、誰も光以外の呪文を唱えることができない。', { civ: '光' }),
  bolva: c('ギガボルバ', 'このクリーチャーがバトルゾーンにある間、誰も光のカードの「S(シールド)・トリガー」を使えない。'),
  mega: spell('メガ・ブラスター', '自分の手札から好きな枚数を選び、自分の墓地に置く。その後、その枚数と同じ数の自分のクリーチャーをバトルゾーンから選ぶ。このターン、選ばれたクリーチャーは「W(ダブル)・ブレーカー」を得る。(シールドを攻撃したとき、シールドを２枚ブレイクする)'),
  gran: c('グラン・リエス', 'このクリーチャーは、闇のクリーチャーに攻撃またはブロックされない。', { civ: '光' }),
  contract: spell('悪魔の契約', '自分のマナゾーンから好きな枚数のカードを選び、自分の墓地に置く。その後、その枚数と同じ数のカードを引く。'),
  smoke: c('ヘル・スモーク', 'このクリーチャーがバトルゾーンにある間、光のクリーチャーを召喚するコストと光の呪文を唱えるコストは、それぞれ+２される。'),
  // DM-05
  beetle: c('オブシディアン・ビートル', 'このクリーチャーがバトルゾーンから自分の墓地に置かれたとき、自分のマナゾーンからオブシディアン・ビートルを１体選び、バトルゾーンに置いてもよい。'),
  shnork: c('シュノーク・ラー', 'このクリーチャーがバトルゾーンにある間、相手によって自分のマナゾーンのカードが自分の墓地に置かれるとき、そのカードを自分のマナゾーンに戻してもよい。'),
  burnMana: spell('マナやき', '相手のマナゾーンからカードを1枚選び、持ち主の墓地に置く。'),
  poco: c('ポコルル', 'このクリーチャーがシールドをブレイクし、相手が「S(シールド)・トリガー」を使った場合、このクリーチャーをアンタップしてもよい。'),
  beast: spell('ビースト・チャージ', 'このターンが終わるとき、自分の山札を見る。その中から、このターンにブレイクされた相手のシールド１枚につきクリーチャー１体を選び、相手に見せてから自分の手札に加えてもよい。その後、山札をシャッフルする。'),
  miracle: spell('ミラクル・サーチャー', 'このターン、自分のクリーチャーがシールドをブレイクするたびに、カードを２枚引いてもよい。'),
  gail: c('ギガゲイル', '自然・光スレイヤー(このクリーチャーとバトルした相手の自然または光のクリーチャーは、勝っても持ち主の墓地に置かれる)'),
  cyclone: spell('サイクロン・パニック', '各プレイヤーは自分自身の手札をそれぞれの山札に戻してシャッフルし、その枚数と同じ枚数のカードを引く。'),
  puff: c('フウセンアワダケ', 'このクリーチャーがバトルゾーンから自分の墓地に置かれたとき、自分のマナゾーンに置く。'),
  cargo: c('カルゴ', 'このクリーチャーは、パワー4000以上のクリーチャーにブロックされない。'),
  eel: c('バウンサー・イール', '火・自然ブロッカー(相手の火または自然のクリーチャーが攻撃するとき、このクリーチャーをタップして、その攻撃を阻止してよい。そのあと、その相手クリーチャーとバトルする)', { civ: '水' }),
  // DM-06
  lend: c('超幻獣グラザルド', '進化ー自分のキマイラ１体の上に置く。\n\nこのクリーチャーがバトルゾーンにある間、バトルゾーンにある自分の闇のクリーチャーをタップし、攻撃する代わりに次の能力を使ってもよい。\n\n相手の手札からカードを１枚見ないで選び、持ち主の墓地に置く。', { type: '進化クリーチャー', race: 'キマイラ', power: '5000' }),
  tapDraw: c('シャインシェル・クラスター', 'このクリーチャーで攻撃する代わりに、タップして次の能力を使ってもよい。\n\nカードを２枚引く。', { civ: '水', race: 'サイバー・クラスター', power: '4000' }),
  deathTrooper: c('戦車男', 'このクリーチャーで攻撃する代わりに、タップして次の能力を使ってもよい。\n\n相手はバトルゾーンにある自分自身のクリーチャーを１体選び、持ち主の墓地に置く。', { race: 'ヘドリアン', power: '6000' }),
  daidalos: c('憤怒の猛将ダイダロス', 'バトルゾーンにある、自分の他のクリーチャー１体を自分の墓地に置かなければ、 このクリーチャーは攻撃することができない。\n\nW(ダブル)・ブレイカー(シールドを攻撃したとき、このクリーチャーはシールドを２枚ブレイクする)', { race: 'デーモン・コマンド', power: '11000' }),
  mystic: c('神秘の超人', 'バトルゾーンにタップされていない自分のクリーチャーが他に１体でもあれば、このクリーチャーは攻撃することができない。\n\nW(ダブル)・ブレイカー(シールドを攻撃したとき、このクリーチャーはシールドを２枚ブレイクする)', { civ: '自然', race: 'ジャイアント', power: '7000' }),
  leLe: c('銀界の守護者ル・ギラ・レシール', 'ブロッカー(相手クリーチャーが攻撃するとき、このクリーチャーをタップして、その攻撃を阻止してよい。その後、その相手クリーチャーとバトルする)\n\nこのクリーチャーがバトルゾーンにある間、進化クリーチャーはタップされた状態でバトルゾーンに出る。\n\nこのクリーチャーは、相手プレイヤーを攻撃できない。', { civ: '光', race: 'ガーディアン', power: '4000' }),
  tech: spell('インビンシブル・テクノロジー', '自分の山札を見る。その中から好きな枚数のカードを選び、相手に見せてから自分の手札に加えてもよい。その後、山札をシャッフルする。', { civ: '水' }),
  garial: c('綺羅星の精霊ガリアル', '呪文を唱えたターンのみ、このクリーチャーを召喚できる。\n\nW(ダブル)・ブレイカー(シールドを攻撃したとき、このクリーチャーはシールドを２枚ブレイクする)', { civ: '光', race: 'エンジェル・コマンド', power: '7500' }),
  trafalgar: c('キング・トラファルガー', 'W(ダブル)・ブレイカー\n\n相手がクリーチャーを召喚するか呪文を唱えた場合、そのターンが終わるまで、このクリーチャーは「ブロッカー」を得る。(相手クリーチャーが攻撃するとき、このクリーチャーをタップして、その攻撃を阻止してよい。その後、その相手クリーチャーとバトルする)', { civ: '水', race: 'リヴァイアサン', power: '7000' }),
  raptor: c('ラプター・フィッシュ', 'このクリーチャーがバトルゾーンに出たとき、自分の手札を山札に戻してシャッフルし、その枚数と同じ枚数のカードを引く。', { civ: '水', race: 'ゲル・フィッシュ', power: '3000' }),
  kyuro: c('キュロロ', 'このクリーチャーがバトルゾーンにある間、自分のシールドが相手のクリーチャーにブレイクされるとき、ブレイクされるシールドを裏向きのまま自分で選ぶ。', { civ: '水', race: 'サイバーロード', power: '2000' }),
  aburin: c('戦慄の剛将アブリン', 'W(ダブル)・ブレイカー(シールドを攻撃したとき、このクリーチャーはシールドを２枚ブレイクする)\n\n自分のターンが終わるとき、バトルゾーンにある自分のクリーチャーがこのクリーチャーだけであれば、自分の墓地に置く。', { race: 'デーモン・コマンド', power: '8000' }),
  tensei: spell('邪魂転生', 'S(シールド)・トリガー(この呪文をシールドゾーンから手札に加えるとき、コストを支払わずにすぐ唱えてよい)\n\nバトルゾーンにある自分のクリーチャーを好きな数選び、自分の墓地に置く。その後、そのクリーチャー１体につき２枚カードを引く。'),
  sigma: c('シグマ・トゥレイト', '進化ー自分のサバイバー１体の上に置く。\n\nクルー・ブレイカー:サバイバー(シールドを攻撃したとき、バトルゾーンにある自分の他のサバイバー１体につき、シールドをさらにもう１枚ブレイクする)', { civ: '火', type: '進化クリーチャー', race: 'サバイバー', power: '9000' }),
  peakap: c('ピーカプ・リザード', 'パワーアタッカー +3000(攻撃中、このクリーチャーのパワーは+3000される)\n\nこのクリーチャーの攻撃がブロックされた場合、バトルは行われない。ただし、両クリーチャーはタップしたままである。', { civ: '火', race: 'デューンゲッコー', power: '3000' }),
  bowler: spell('クライシス・ボーラー', 'S(シールド)・トリガー(この呪文をシールドゾーンから手札に加えるとき、コストを支払わずにすぐ唱えてよい)\n\n相手は、バトルゾーンかマナゾーンから自分自身のカードを１枚選び、持ち主の墓地に置く。', { civ: '火' }),
  totem: c('戦いの化身', 'このクリーチャーがバトルゾーンにある間、相手の攻撃クリーチャーは、可能であればミステリー・トーテムを攻撃する。', { civ: '自然', race: 'ミステリー・トーテム', power: '4000' }),
  daba: c('飛雲の求道者ダバ・トーレ', '相手のターンに、このクリーチャーが自分の手札から自分の墓地に置かれた場合、このクリーチャーをバトルゾーンに置く。', { civ: '光', race: 'メカサンダー', power: '5500' }),
  hurricane: spell('ショック・ハリケーン', 'バトルゾーンにある自分のクリーチャーを好きな数選び、自分の手札に戻す。その後、バトルゾーンにある相手のクリーチャーを同じ数選び、持ち主の手札に戻してもよい。', { civ: '水' }),
  senotoko: c('戦男', 'このクリーチャーは、「ブロッカー」を持つクリーチャーだけを攻撃できる。\n\nこのクリーチャーは、相手プレイヤーを攻撃できない。', { race: 'ヘドリアン', power: '8000' }),
  innocent: c('無垢の宝剣', 'どんな種族の進化クリーチャーを、このクリーチャーの上に置いてもよい。', { civ: '自然', race: 'ビーストフォーク', power: '1000' }),
  willNature: spell('大自然の意志', 'S(シールド)・トリガー(この呪文をシールドゾーンから手札に加えるとき、コストを支払わずにすぐ唱えてよい)\n\nバトルゾーンにある、相手の進化クリーチャーを１体選び、一番上のカードを持ち主のマナゾーンに置く。', { civ: '自然' }),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(T)]);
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

const mana = (s: GameState, n: number) =>
  Array.from({ length: n }, () => {
    const x = put(s, 0, T.mana.id, 'mana');
    s.cards[x].tapped = false; // 多色はタップして置かれる
    return x;
  });


const cast = (s: GameState, id: string, pick?: Pick) => settle(act(s, { type: 'PLAY_CARD', player: 0, iid: put(s, 0, id, 'hand') }), pick);
const attack = (s: GameState, iid: string, target?: string, pick?: Pick) => settle(act(s, { type: 'ATTACK', player: 0, attacker: iid, target: target ? { kind: 'creature', iid: target } : { kind: 'player' } }), pick);
const setup = (n = 5) => {
  const s = newGame();
  mana(s, n);
  return s;
};
const zone = (s: GameState, ...x: string[]) => x.map((i) => s.cards[i].zone);
const hits = (s: GameState, iid: string) => attackTargets(s, reg, 0, iid).map((t) => (t.kind === 'player' ? 'player' : t.iid));
const kill = (s: GameState, iid: string, pick?: Pick) => {
  const x = new Ctx(s, reg);
  x.s.queue.push({ kind: 'leave', iid, to: 'graveyard', cause: 'destroy' });
  x.run();
  return settle(x.s, pick);
};

describe('古い言い回しの読み取り', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('両方のプレイヤーのクリーチャーをまとめて破壊する', () => {
    const s0 = setup();
    const x = [put(s0, 0, T.body.id, 'battle'), put(s0, 1, T.body.id, 'battle'), put(s0, 1, T.big.id, 'battle')];
    expect(zone(cast(s0, T.sylph.id), ...x)).toEqual(['graveyard', 'graveyard', 'battle']);
  });
  it('破壊される時：手札に戻る・マナに置く・同じ名前をマナから出す', () => {
    const s0 = newGame();
    const [a, b, d, e] = [T.kirias, T.puff, T.beetle, T.beetle].map((t, i) => put(s0, 0, t.id, i === 3 ? 'mana' : 'battle'));
    expect(kill(s0, a).cards[a].zone).toBe('hand');
    expect(kill(s0, b).cards[b].zone).toBe('mana');
    expect(zone(kill(s0, d), d, e)).toEqual(['graveyard', 'battle']);
  });
  it('他のクリーチャーを2体破壊できなければ自分を破壊する', () => {
    for (const n of [1, 2]) {
      const s0 = setup();
      const own = Array.from({ length: n }, () => put(s0, 0, T.body.id, 'battle'));
      const s = cast(s0, T.giga.id);
      expect(zone(s, ...own)).toEqual(own.map(() => (n === 2 ? 'graveyard' : 'battle')));
      expect(s.players[0].zones.battle.some((x) => s.cards[x].cardId === T.giga.id)).toBe(n === 2);
    }
  });
  it('ブロックしたクリーチャーだけをスレイヤーで破壊する', () => {
    const s0 = setup();
    const a = put(s0, 0, T.body.id, 'battle');
    const [blk, tapped] = [put(s0, 1, T.lightBlk.id, 'battle'), put(s0, 1, T.big.id, 'battle')];
    s0.cards[tapped].tapped = true;
    const s1 = cast(s0, T.black.id);
    expect(zone(attack(s1, a, undefined, (p) => (p.kind === 'block' ? [blk] : undefined)), a, blk)).toEqual(['graveyard', 'graveyard']);
    expect(zone(attack(s1, a, tapped), a, tapped)).toEqual(['graveyard', 'battle']);
  });
  it('選んだアンタップしているクリーチャーを攻撃できる', () => {
    const s0 = setup();
    const a = put(s0, 0, T.body.id, 'battle');
    const [x, y] = [put(s0, 1, T.big.id, 'battle'), put(s0, 1, T.big.id, 'battle')];
    expect(hits(cast(s0, T.chaos.id, (p) => (p.candidates?.includes(x) ? [x] : undefined)), a)).toEqual(['player', x]);
    expect(hits(s0, a)).not.toContain(y);
  });
  it('ブロックしてバトルした後でアンタップする', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.body.id, 'battle');
    const b = put(s0, 1, T.tatsumaki.id, 'battle');
    const s = attack(s0, a, undefined, (p) => (p.kind === 'block' ? [b] : undefined));
    expect(s.cards[a].zone).toBe('graveyard');
    expect(s.cards[b].tapped).toBe(false);
  });
  it('攻撃できないクリーチャーも召喚酔いでも、プレイヤーだけは攻撃できる', () => {
    const s0 = setup();
    const w = put(s0, 0, T.wall.id, 'battle');
    const sick = put(s0, 0, T.body.id, 'battle');
    s0.cards[sick].enteredTurn = s0.turn;
    s0.cards[put(s0, 1, T.big.id, 'battle')].tapped = true;
    expect([hits(s0, w), hits(s0, sick)]).toEqual([[], []]);
    const s = cast(s0, T.diamond.id);
    expect([hits(s, w), hits(s, sick)]).toEqual([['player'], ['player']]);
  });
  it('プレイヤーを攻撃した後で破壊される（ブレイクはする）', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.bone.id, 'battle');
    const sh = put(s0, 1, T.body.id, 'shield');
    expect(zone(attack(s0, a), a, sh)).toEqual(['graveyard', 'hand']);
  });
  it('他の水のクリーチャーの数まで引く', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.chaosFish.id, 'battle');
    put(s0, 0, T.chaosFish.id, 'battle');
    put(s0, 0, T.chaosFish.id, 'battle');
    put(s0, 1, T.body.id, 'shield');
    const drawn = (k: string) => attack(s0, a, undefined, (p) => (p.kind === 'chooseMode' ? [k] : undefined)).players[0].zones.hand.length;
    expect(['0', '1', '2'].map(drawn).sort()).toEqual([0, 1, 2]);
  });
  it('マナに置いた呪文自身も手札に戻せる', () => {
    const s0 = setup(2);
    const x = put(s0, 0, T.boomerang.id, 'hand');
    const s = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: x }), (p) => (p.candidates?.includes(x) ? [x] : undefined));
    expect(s.cards[x].zone).toBe('hand');
    const y = put(s0, 0, T.boomerang.id, 'hand');
    const s2 = settle(act(s0, { type: 'PLAY_CARD', player: 0, iid: y }), (p) => [p.candidates!.find((k) => k !== y)!]);
    expect(s2.cards[y].zone).toBe('mana');
  });
  it('闇のクリーチャーがいなければ唱えられない', () => {
    const s0 = setup();
    const x = put(s0, 0, T.poison.id, 'hand');
    put(s0, 0, T.light.id, 'battle');
    expect(playRestriction(s0, reg, 0, x)).not.toBeNull();
    const d = put(s0, 0, T.body.id, 'battle');
    expect(playRestriction(s0, reg, 0, x)).toBeNull();
    expect(cast(s0, T.poison.id).cards[d].zone).toBe('graveyard');
  });
  it('相手の進化クリーチャーの一番上だけを墓地に置く', () => {
    const s0 = setup();
    const e = put(s0, 1, T.evo.id, 'battle');
    const under = put(s0, 1, T.body.id, 'battle');
    s0.players[1].zones.battle = s0.players[1].zones.battle.filter((x) => x !== under);
    s0.cards[e].under = [under];
    const s = cast(s0, T.shell.id);
    expect(zone(s, e, under)).toEqual(['graveyard', 'battle']);
    expect(s.players[1].zones.battle).toEqual([under]);
  });
  it('マナがすべて火の間だけパワーが上がる（多色は火を含めばよい）', () => {
    const s = newGame();
    const a = put(s, 0, T.hop.id, 'battle');
    mana(s, 1);
    put(s, 0, T.fire.id, 'mana');
    expect(power(structuredClone(s), reg, a)).toBe(3000);
    put(s, 0, T.body.id, 'mana');
    expect(power(structuredClone(s), reg, a)).toBe(1000);
  });
  it('誰も光以外の呪文を唱えられない・光のカードのコストが上がる（両方のプレイヤー）', () => {
    for (const p of [0, 1] as PlayerId[]) {
      const s = newGame();
      put(s, 0, T.arcadias.id, 'battle');
      put(s, 0, T.smoke.id, 'battle');
      const [dark, light, dc] = [T.contract, T.boomerang, T.body].map((t) => put(s, p, t.id, 'hand'));
      expect(playRestriction(s, reg, p, dark)).not.toBeNull();
      expect(playRestriction(s, reg, p, light)).toBeNull();
      expect([light, dc].map((x) => effectiveCost(s, reg, p, x))).toEqual([3, 1]);
    }
  });
  it('光の「S・トリガー」だけ使えない／使われたらアンタップする', () => {
    for (const lock of [false, true]) {
      const s0 = newGame();
      const a = put(s0, 0, T.poco.id, 'battle');
      if (lock) put(s0, 0, T.bolva.id, 'battle');
      const sh = put(s0, 1, T.st.id, 'shield');
      const s = attack(s0, a);
      expect(s.cards[sh].zone).toBe(lock ? 'hand' : 'graveyard');
      expect(s.cards[a].tapped).toBe(lock);
    }
  });
  it('捨てた枚数と同じ数だけ W・ブレイカーを与える／置いた枚数だけ引く', () => {
    const s0 = setup();
    const own = [1, 2, 3].map(() => put(s0, 0, T.body.id, 'battle'));
    put(s0, 0, T.body.id, 'hand');
    put(s0, 0, T.body.id, 'hand');
    const s = cast(s0, T.mega.id);
    expect(own.filter((x) => keywords(s, reg, x).breaker === 2)).toHaveLength(2);
    const s2 = cast(setup(4), T.contract.id);
    expect([s2.players[0].zones.mana.length, s2.players[0].zones.hand.length]).toEqual([0, 4]);
  });
  it('条件に合うクリーチャーにだけ攻撃・ブロックされない', () => {
    const s = newGame();
    const [blkD, blkL] = [put(s, 1, T.darkBlk.id, 'battle'), put(s, 1, T.lightBlk.id, 'battle')];
    const [gran, cargo] = [put(s, 0, T.gran.id, 'battle'), put(s, 0, T.cargo.id, 'battle')];
    expect(blockersFor(s, reg, 1, gran)).toEqual([blkL]);
    expect(blockersFor(s, reg, 1, cargo)).toEqual([blkD]);
    const foe = put(s, 1, T.gran.id, 'battle');
    s.cards[foe].tapped = true;
    const lightAtk = put(s, 0, T.light.id, 'battle');
    expect(hits(s, cargo)).not.toContain(foe);
    expect(hits(s, lightAtk)).toContain(foe);
  });
  it('火・自然ブロッカーと自然・光スレイヤーは、その文明だけに働く', () => {
    const s0 = newGame();
    const eel = put(s0, 1, T.eel.id, 'battle');
    const [f, d] = [put(s0, 0, T.hop.id, 'battle'), put(s0, 0, T.gail.id, 'battle')];
    expect(blockersFor(s0, reg, 1, f)).toEqual([eel]);
    expect(blockersFor(s0, reg, 1, d)).toEqual([]);
    const [l, b] = [put(s0, 1, T.lightBlk.id, 'battle'), put(s0, 1, T.big.id, 'battle')];
    s0.cards[l].tapped = s0.cards[b].tapped = true;
    expect(zone(attack(s0, d, l), d, l)).toEqual(['graveyard', 'graveyard']);
    expect(zone(attack(s0, d, b), d, b)).toEqual(['graveyard', 'battle']);
  });
  it('相手に墓地へ置かれたマナを戻す', () => {
    const s0 = setup();
    put(s0, 1, T.shnork.id, 'battle');
    const m = put(s0, 1, T.body.id, 'mana');
    expect(cast(s0, T.burnMana.id).cards[m].zone).toBe('mana');
    expect(cast(s0, T.burnMana.id, (p) => (p.player === 1 ? false : undefined)).cards[m].zone).toBe('graveyard');
  });
  it('シールドをブレイクするたびに引く・ターンの終わりにブレイクした数だけ探す', () => {
    const s0 = setup();
    const a = put(s0, 0, T.body.id, 'battle');
    put(s0, 1, T.body.id, 'shield');
    put(s0, 1, T.body.id, 'shield');
    expect(attack(cast(s0, T.miracle.id), a).players[0].zones.hand).toHaveLength(2);
    const s = attack(cast(s0, T.beast.id), a);
    const before = s.players[0].zones.hand.length;
    expect(settle(act(s, { type: 'END_TURN', player: 0 })).players[0].zones.hand).toHaveLength(before + 1);
  });
  it('お互いの手札を同じ枚数引き直す', () => {
    const s0 = setup();
    for (const [p, n] of [[0, 2], [1, 3]] as [PlayerId, number][]) for (let i = 0; i < n; i++) put(s0, p, T.big.id, 'hand');
    const s = cast(s0, T.cyclone.id);
    expect(s.players.map((p) => p.zones.hand.length)).toEqual([2, 3]);
    expect(s.players[0].zones.graveyard).toHaveLength(1);
  });
});

describe('DM-06 の古い言い回し', () => {
  it('自分のクリーチャーをタップして、能力を使わせるクリーチャーの能力を使う', () => {
    const s0 = newGame();
    const l = put(s0, 0, T.lend.id, 'battle');
    const [dark, light, both] = [put(s0, 0, T.body.id, 'battle'), put(s0, 0, T.light.id, 'battle'), put(s0, 0, T.deathTrooper.id, 'battle')];
    put(s0, 1, T.body.id, 'hand');
    const foe = put(s0, 1, T.body.id, 'battle');
    const uses = (x: string) => getLegalActions(s0, reg, 0).flatMap((a) => (a.type === 'TAP_ABILITY' && a.iid === x ? [a.via ?? 'own'] : []));
    expect([uses(l), uses(dark), uses(light), uses(both)]).toEqual([['own'], [l], [], ['own', l]]);
    const s = settle(act(s0, { type: 'TAP_ABILITY', player: 0, iid: dark, via: l }));
    expect([s.players[1].zones.hand.length, s.cards[dark].tapped, s.cards[l].tapped]).toEqual([0, true, false]);
    expect(settle(act(s0, { type: 'TAP_ABILITY', player: 0, iid: l })).players[1].zones.hand).toHaveLength(0);
    const s2 = settle(act(s0, { type: 'TAP_ABILITY', player: 0, iid: both }));
    expect([s2.cards[foe].zone, s2.players[1].zones.hand.length]).toEqual(['graveyard', 1]);
    expect(() => act(s0, { type: 'TAP_ABILITY', player: 0, iid: light, via: l })).toThrow();
  });
  it('攻撃するかわりにタップしてカードを引く', () => {
    const s0 = newGame();
    const s = settle(act(s0, { type: 'TAP_ABILITY', player: 0, iid: put(s0, 0, T.tapDraw.id, 'battle') }));
    expect(s.players[0].zones.hand).toHaveLength(2);
  });
  it('他のクリーチャーを破壊しなければ攻撃できない', () => {
    const s0 = newGame();
    const d = put(s0, 0, T.daidalos.id, 'battle');
    expect(hits(s0, d)).toEqual([]);
    const x = put(s0, 0, T.body.id, 'battle');
    const sh = put(s0, 1, T.body.id, 'shield');
    expect(zone(attack(s0, d), d, x, sh)).toEqual(['battle', 'graveyard', 'hand']);
  });
  it('タップしていない自分のクリーチャーが他にいれば攻撃できない', () => {
    const s0 = newGame();
    const m = put(s0, 0, T.mystic.id, 'battle');
    const x = put(s0, 0, T.body.id, 'battle');
    expect(hits(s0, m)).toEqual([]);
    const s = newGame();
    const m2 = put(s, 0, T.mystic.id, 'battle');
    s.cards[put(s, 0, T.body.id, 'battle')].tapped = true;
    expect(hits(s, m2)).toEqual(['player']);
    expect(x).toBeTruthy();
  });
  it('進化クリーチャーはどちらもタップして出る', () => {
    for (const p of [0, 1] as PlayerId[]) {
      const s = newGame();
      put(s, 0, T.leLe.id, 'battle');
      expect([T.evo, T.body].map((t) => s.cards[put(s, p, t.id, 'battle')].tapped)).toEqual([true, false]);
    }
  });
  it('山札から好きな数を手札に加える', () => {
    const s = cast(setup(8), T.tech.id, (p) => (p.kind === 'selectCards' ? p.candidates!.slice(0, 5) : undefined));
    expect(s.players[0].zones.hand).toHaveLength(5);
  });
  it('呪文を唱えたターンだけ召喚できる', () => {
    const s0 = setup();
    const g = put(s0, 0, T.garial.id, 'hand');
    expect(playRestriction(s0, reg, 0, g)).not.toBeNull();
    expect(playRestriction(cast(s0, T.contract.id), reg, 0, g)).toBeNull();
  });
  it('相手がカードを使ったターンだけブロッカーになる', () => {
    for (const t of [T.contract, T.body]) {
      const s0 = setup();
      const x = put(s0, 1, T.trafalgar.id, 'battle');
      expect(!!keywords(s0, reg, x).blocker).toBe(false);
      const s = cast(s0, t.id);
      expect(!!keywords(s, reg, x).blocker).toBe(true);
      expect(!!keywords(settle(act(s, { type: 'END_TURN', player: 0 })), reg, x).blocker).toBe(false);
    }
  });
  it('ブレイクされるシールドを自分で選ぶ', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.body.id, 'battle');
    put(s0, 1, T.kyuro.id, 'battle');
    put(s0, 1, T.body.id, 'shield');
    const y = put(s0, 1, T.big.id, 'shield');
    const by: PlayerId[] = [];
    const s = attack(s0, a, undefined, (p) => (p.kind === 'selectCards' && p.candidates?.includes(y) ? (by.push(p.player), [y]) : undefined));
    expect([by, s.cards[y].zone]).toEqual([[1], 'hand']);
  });
  it('ターンの終わりに自分のクリーチャーがほかにいなければ破壊する', () => {
    for (const n of [0, 1]) {
      const s0 = newGame();
      const a = put(s0, 0, T.aburin.id, 'battle');
      if (n) put(s0, 0, T.body.id, 'battle');
      expect(settle(act(s0, { type: 'END_TURN', player: 0 })).cards[a].zone).toBe(n ? 'battle' : 'graveyard');
    }
  });
  it('破壊した数の2倍引く', () => {
    const s0 = setup();
    for (let i = 0; i < 3; i++) put(s0, 0, T.body.id, 'battle');
    const s = cast(s0, T.tensei.id, (p) => (p.kind === 'selectCards' ? p.candidates!.slice(0, 2) : undefined));
    expect([s.players[0].zones.hand.length, s.players[0].zones.battle.length]).toEqual([4, 1]);
  });
  it('他のサバイバーの数だけさらにブレイクする', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.sigma.id, 'battle');
    put(s0, 0, T.sigma.id, 'battle');
    put(s0, 0, T.sigma.id, 'battle');
    for (let i = 0; i < 5; i++) put(s0, 1, T.body.id, 'shield');
    expect(attack(s0, a).players[1].zones.shield).toHaveLength(2);
  });
  it('ブロックされてもバトルをしない（次の攻撃では普通にバトルする）', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.peakap.id, 'battle');
    const b = put(s0, 1, T.lightBlk.id, 'battle');
    const s = attack(s0, a, undefined, (p) => (p.kind === 'block' ? [b] : undefined));
    expect(zone(s, a, b)).toEqual(['battle', 'battle']);
    expect([s.cards[a].tapped, s.cards[b].tapped]).toEqual([true, true]);
    const next = put(s, 0, T.big.id, 'battle');
    expect(attack(s, next, b).cards[b].zone).toBe('graveyard');
  });
  it('相手がバトルゾーンかマナゾーンから自分で選んで墓地に置く', () => {
    const s0 = setup();
    const [x, m] = [put(s0, 1, T.body.id, 'battle'), put(s0, 1, T.body.id, 'mana')];
    for (const k of [x, m]) {
      const s = cast(s0, T.bowler.id, (p) => (p.candidates?.includes(k) ? (expect(p.player).toBe(1), [k]) : undefined));
      expect(zone(s, x, m).map((z, i) => z === 'graveyard' && [x, m][i]).filter(Boolean)).toEqual([k]);
    }
  });
  it('相手のクリーチャーはミステリー・トーテムを攻撃する', () => {
    const s = newGame();
    const [t, o] = [put(s, 1, T.totem.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    const a = put(s, 0, T.body.id, 'battle');
    expect(hits(s, a)).toEqual(['player']);
    s.cards[t].tapped = s.cards[o].tapped = true;
    const s2 = structuredClone(s);
    expect(hits(s2, a)).toEqual([t]);
  });
  it('相手のターンに捨てられたらバトルゾーンに出る', () => {
    const s0 = newGame();
    put(s0, 0, T.lend.id, 'battle');
    const a = put(s0, 0, T.body.id, 'battle');
    const d = put(s0, 1, T.daba.id, 'hand');
    expect(settle(act(s0, { type: 'TAP_ABILITY', player: 0, iid: a })).cards[d].zone).toBe('battle');
  });
  it('戻した数と同じ数だけ相手のクリーチャーを戻す', () => {
    const s0 = setup();
    const own = [1, 2, 3].map(() => put(s0, 0, T.body.id, 'battle'));
    const foe = [1, 2, 3].map(() => put(s0, 1, T.body.id, 'battle'));
    const pick: Pick = (p) => (p.candidates?.includes(own[0]) ? own.slice(0, 2) : undefined);
    const s = cast(s0, T.hurricane.id, pick);
    expect([own, foe].map((l) => zone(s, ...l).filter((z) => z === 'hand').length)).toEqual([2, 2]);
    const s2 = cast(s0, T.hurricane.id, (p, g) => (p.kind === 'selectCards' ? pick(p, g) : false));
    expect(zone(s2, ...foe)).toEqual(['battle', 'battle', 'battle']);
  });
  it('ブロッカーを持つクリーチャーだけを攻撃できる', () => {
    const s = newGame();
    const a = put(s, 0, T.senotoko.id, 'battle');
    const [b, o] = [put(s, 1, T.lightBlk.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    s.cards[b].tapped = s.cards[o].tapped = true;
    expect(hits(s, a)).toEqual([b]);
  });
  it('どの種族の進化クリーチャーも上に置ける', () => {
    const s = newGame();
    const [i, o] = [put(s, 0, T.innocent.id, 'battle'), put(s, 0, T.big.id, 'battle')];
    expect(evolutionBases(s, reg, 0, put(s, 0, T.lend.id, 'hand'))).toEqual([i]);
    expect(o).toBeTruthy();
  });
  it('進化クリーチャーの一番上をマナゾーンに置く', () => {
    const s0 = setup();
    const e = put(s0, 1, T.evo.id, 'battle');
    const under = put(s0, 1, T.body.id, 'battle');
    s0.players[1].zones.battle = s0.players[1].zones.battle.filter((x) => x !== under);
    s0.cards[e].under = [under];
    expect(zone(cast(s0, T.willNature.id), e, under)).toEqual(['mana', 'battle']);
  });
  it('出た時に手札を引き直す', () => {
    const s0 = setup();
    for (let i = 0; i < 3; i++) put(s0, 0, T.big.id, 'hand');
    expect(cast(s0, T.raptor.id).players[0].zones.hand).toHaveLength(3);
  });
});
