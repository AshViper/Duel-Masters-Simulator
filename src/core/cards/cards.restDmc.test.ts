import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { canAttackWith, effectiveCost, keywords, playRestriction, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_DMC } from './officialRestDmc';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestDmc.ts）
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `rd-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

/** 定義の文を、含まれる語で探す */
const L = (part: string): string => {
  const hit = Object.keys(REST_DMC).filter((k) => k.includes(part));
  if (hit.length !== 1) throw new Error(`${part}: ${hit.length}件`);
  return hit[0];
};
const CROSS = { type: 'クロスギア', power: '' };
const EVO = { type: '進化クリーチャー' };
const T = {
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000', cost: '7' }),
  angel: c('てんし', [], { race: 'エンジェル・コマンド', power: '2000' }),
  dragon: c('りゅう', [], { race: 'アーマード・ドラゴン', power: '5000' }),
  bird: c('とり', [], { race: 'ファイアー・バード' }),
  rupia: c('ルピアのとり', [], { race: 'ファイアー・バード', power: '1000' }),
  shiden: c('紫電', [], { race: 'アーマード・ドラゴン', power: '6000' }),
  nex: c('NEXりゅう', [], { race: 'アーマード・ドラゴン', power: '2000' }),
  block: c('ぶろっく', 'ブロッカー', { power: '1000' }),
  wall: c('うごけない', 'このクリーチャーは攻撃することができない。'),
  sp: spell('ひくじゅもん', 'カードを１枚引く。'),
  trig: spell('とりがー', ['S・トリガー', 'カードを１枚引く。']),
  kill: spell('はかい', '自分のクリーチャーを１体選び、破壊する。'),
  gear: c('ひのぎあ', 'これをクロスしたクリーチャーのパワーは+1000される。', { ...CROSS, civ: '火' }),
  dias: c('ディアス', ['殲滅返霊４(このクリーチャーが攻撃する時、自分または相手の墓地からカードを４枚選んでもよい。あるいは両方の墓地からカードを４枚ずつ選んでもよい。選んだカードを好きな順序で持ち主の山札の一番下に置く。こうした選んだカード４枚につき、このクリーチャーの能力を使う)', '相手は、バトルゾーンまたは手札から自身のカードを１枚選び、山札の一番下に置く。']),
  aldra: c('アルドラ', L('出した後でしか')),
  fern: c('フェルナンド', [L('自分の墓地にある呪文１枚につき１少なく'), L('自分の墓地にある呪文１枚につき-1000')], { cost: '7' }),
  bal: c('バルホルス', ['ブロッカー', L('このクリーチャーがブロックした時')], { power: '9000' }),
  sword: spell('ソード', 'このターン、自分のクリーチャーが相手プレイヤーを攻撃することができない効果はすべて無効になる。(召喚酔いや、「このクリーチャーは攻撃することができない」または「このクリーチャーは、相手プレイヤーを攻撃できない」などの効果が無効になる。ただし、この効果でクリーチャーを攻撃することはできない)'),
  haven: c('ヘヴン', L('進化ではないクリーチャーを１体選び、裏向き'), { race: 'エンジェル・コマンド' }),
  kid: c('キッド', [L('シールド・プラス-'), 'シールド・フォース(このクリーチャーをバトルゾーンに出す時、自分のシールドを１枚選んでもよい。そのシールドがシールドゾーンにある間、このクリーチャーは次の能力を得る)', 'このクリーチャーのパワーは+5500され、「W・ブレイカー」を得る。'], { power: '5500' }),
  shiny: spell('シャイニー', ['次のうちいずれかひとつを選ぶ。', 'カードを１枚引く。', '自分の山札の上から１枚目を自分のマナゾーンに置く。']),
  bega: c('ベガ', L('新しいシールドとして自分のシールドゾーンに加える。その後、相手の手札')),
  mebius: c('メビウス', L('はじめてタップされた時')),
  bolnex: c('ボルシャック・NEX', 'このクリーチャーは、自分の墓地にあるファイアー・バード１体につき「パワーアタッカー+1000」を得る。'),
  gshiden: c('G紫電', [L('このクリーチャーの下に置いてもよい'), L('名前に《紫電》とあるドラゴンを自分の墓地に置いた場合')], { ...EVO, race: 'アーマード・ドラゴン', power: '9000' }),
  star: c('スターダスト', L('このクリーチャーまたは、自分の、名前に《ルピア》')),
  soul: c('ソウルバーン', L('《超竜サンバースト・NEX》'), { race: 'アーマード・ドラゴン', power: '9000' }),
  sunburst: c('超竜サンバースト・NEX', '進化-自分のファイアー・バード１体の上に置く。', { ...EVO, race: 'アーマード・ドラゴン', power: '12000' }),
  topper: c('トッパ・ルピア', L('バトルに勝たせる')),
  rapia: c('ルピア・ラピア', L('ドラゴンを１体、自分のマナゾーンから手札に')),
  venus: c('ヴィーナス', L('メテオバーン-このクリーチャーがバトルゾーンを離れる時'), { power: '5000' }),
  skull: c('スカル・ムーン', L('かわりに相手のクリーチャーを１体破壊')),
  galaxy: c('ギャラクシー', ['シールド・フォース（このクリーチャーをバトルゾーンに出す時、自分のシールドを１枚選んでもよい。そのシールドがシールドゾーンにある間、このクリーチャーは次の能力を得る）', 'このクリーチャーは「ブロッカー」を得る。', L('このクリーチャーがバトルゾーンを離れる時、バトルゾーンから離れずにとどまる'), 'W・ブレイカー']),
  castle: spell('無敵城', [L('城-自分のシールド'), '自分のクリーチャーはすべてのバトルに勝つ。', L('他の城によって')], { type: '城' }),
  melkis: c('メルキス', [L('「S・トリガー」を持つ呪文をすべて'), 'W・ブレイカー']),
  siden: c('シデン', L('メテオバーン-このクリーチャーがこのターンはじめて'), { ...EVO, power: '15000' }),
  birth: spell('誕生の神殿', L('墓地に置かれた相手のクリーチャーと')),
  vio: c('バイオレンス', L('カードを３枚引き')),
  prom: c('プロミネンス', [L('火または自然のクロスギア'), L('同じ名前のクリーチャーを１体、バトルゾーンにタップ')], { type: '進化クロスギア', power: '', civ: '火' }),
  emeral: c('エメラル', 'このクリーチャーをバトルゾーンに出した時、自分の手札を１枚裏向きにして、新しいシールドとしてシールドゾーンに加えてもよい。そうした場合、自分のシールドを１枚、手札に戻す。ただし、その「S・トリガー」は使えない。'),
  kongo: c('金剛', L('攻撃のたびに')),
  zark: c('ザークピッチ', [L('相手のターン中に、このクリーチャーが自分の手札から捨てられる時'), L('見せたカードがすべてドラゴン')]),
  romanoff: c('ロマノフ', L('好きな数、自分の墓地に置いてもよい')),
  ken: c('ケンゲキオージャ', L('クリーチャーの能力によって、このクリーチャーがバトルゾーンを離れる時')),
  katua: c('カチュア', ['このクリーチャーで攻撃するかわりに、タップして次の  能力を使ってもよい。', '自分の山札を見る。その中からドラゴンを１体選び、バトルゾーンに出してもよい。その後、山札をシャッフルする。そのクリーチャーは「スピードアタッカー」を得る。このターンの終わりに、そのクリーチャーを破壊する。']),
  mizu: c('ケングレンオー', ['このクリーチャーで攻撃するかわりに、タップして次の  能力を使ってもよい。', '自分の山札を見る。その中から名前に《ワンケングレンオー》とあるカードを１枚選び、バトルゾーンにあるこのクリーチャーの上に置いてもよい。その後、山札をシャッフルする。']),
  wanken: c('ワンケングレンオー', '進化-バトルゾーンにある自分の、名前に《ケングレンオー》とあるクリーチャー１体の上に置く。', { ...EVO, power: '4000' }),
  sergeant: c('サージェント', ['このクリーチャーで攻撃するかわりに、タップして次の  能力を使ってもよい。', 'バトルゾーンにある自分のクロスギアを１枚、コストを支払わずにバトルゾーンにある自分のクリーチャー１体にクロスする。']),
  goken: c('ゴウケンオー', ['進化-自分のクリーチャー１体の上に置く。', 'ソウルシフト'], { ...EVO, cost: '17' }),
  peryton: c('ペリュトン', [L('デッキ進化-自分の山札'), L('下に重ねたカードを１枚、墓地から')], { type: '進化クリーチャー(デッキ進化)', cost: '5' }),
  deathrom: c('デス・ロマノフ', L('「ナイト・マジック」を持つ呪文を'), { cost: '7' }),
  knightsp: spell('騎士の呪文', ['カードを１枚引く。', 'ナイト・マジック(この呪文を唱える時、バトルゾーンに自分のナイトがあれば、この呪文の効果をもう一度使ってもよい)']),
  wing: c('カイザーウイング', ['W・ブレイカー', L('ブレイク・ボーナス(')], { race: 'アーマード・ドラゴン' }),
  world: c('チェンジ・ザ・ワールド', L('自分の手札の枚数を数えてから')),
  deathdra: c('デス・ドラゲリオン', L('クリーチャーすべてのパワーは-3000'), { ...EVO, power: '11000' }),
  treasure: spell('英知と追撃の宝剣', 'バトルゾーンにある相手のクリーチャーを２体選ぶ。相手はその中から１体選んで自身の手札に戻し、もう１体を破壊する。その後、自分は相手のマナゾーンからカードを２枚選ぶ。相手はその中から１枚選んで自身の手札に戻し、もう１枚を墓地に置く。'),
  aju: c('神帝アージュ', [L('《神帝アナ》または《神帝スヴァ》の左横'), L('他のゴッド３体とリンク')], { race: 'ゴッド/オリジン', power: '4000' }),
  ana: c('神帝アナ', [L('《神帝アージュ》の右横、《神帝マニ》'), L('相手にバトルゾーンにある自身のクリーチャーを')], { race: 'ゴッド/オリジン', power: '4000' }),
  mani: c('神帝マニ', [L('《神帝ムーラ》の右横'), L('ゴッドとリンクした時、カードを１枚引いて')], { race: 'ゴッド/オリジン', power: '4000' }),
  mura: c('神帝ムーラ', L('《神帝ヴィシュ》の左横'), { race: 'ゴッド/オリジン', power: '4000' }),
  suva: c('神帝スヴァ', [L('《神帝アージュ》の右横、《神帝マニ》'), L('自分はゲームに負ける')], { race: 'ゴッド/オリジン', power: '6000' }),
  master: c('マスター・ルピア', L('自分のドラゴンの召喚コストを１少なくして'), { race: 'ファイアー・バード' }),
  psynex: c('サイキック・NEX', [L('クリーチャー１体につきさらに１枚シールドを'), L('《ルピア》とあるクリーチャーを選ぶことはできない')], { race: 'アーマード・ドラゴン' }),
  spear: c('スピア・ルピア', L('▶自分の山札を見て、その中からドラゴンを').split('▶')),
  mach: c('マッハ・ルピア', L('進化ではないアーマード・ドラゴンをすべて手札に')),
  fortress: spell('フォートレス・NEX', [L('城-自分のシールド'), L('タップされていないゴッドを攻撃'), L('そのドラゴンのパワーは+5000')], { type: '城' }),
  urufeus: c('ウルフェウス', L('「S・トリガー」付きの呪文を１枚、コスト')),
  gool: c('黒神龍グールジェネレイド', '自分の、 《黒神龍グールジェネレイド》以外のドラゴンが破壊された時、このクリーチャーが自分の墓地にあれば、このクリーチャーをバトルゾーンに戻してもよい。', { race: 'ドラゴン・ゾンビ', power: '6000' }),
  musha: c('ボルメテウス・武者・ドラゴン', 'このクリーチャーをバトルゾーンに出した時、相手のパワー6000以下のクリーチャーを１体破壊する。', { race: 'アーマード・ドラゴン' }),
  yamato: c('ボルシャック・大和・ドラゴン', '《ボルメテウス・武者・ドラゴン》の能力によって、相手のパワー6000以下のクリーチャーを１体破壊する時、かわりに相手のパワー12000以下のクリーチャーを１体破壊する。'),
  babel: c('魔龍バベルギヌス', L('クリーチャーを１体選び、それをバトルゾーンに出す')),
  infinity: c('インフィニティ', L('自分の墓地またはマナゾーンから火の'), { civ: '火' }),
  kuchi: c('口寄の化身', 'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある自分の、ミステリー・トーテム以外の種族１種類につき１枚、カードを引いてもよい。', { race: 'ミステリー・トーテム' }),
  jio: c('ジオ・マスターチャ', L('アポロニア・ドラゴンとアース・ドラゴンを追加')),
  tyler: c('タイラーのライター', '自分のマナゾーンのカードがすべて火のカードであれば、このクリーチャーのパワーは+1000され、「スピードアタッカー」を得る。(「スピードアタッカー」を得たクリーチャーは召喚酔いしない)', { power: '2000' }),
  kiryu: c('キリュー・ジルヴェス', L('「スピードアタッカー」と「スレイヤー」を得る')),
  clock: spell('クロックタワー', '自分の山札の上から３枚を見る。その中から１枚を手札に加え、１枚を山札の一番下に戻し、残りの１枚を山札の一番上に置く。'),
  analyzer: c('アナライザー', 'このクリーチャーをバトルゾーンに出した時、自分の山札の上から５枚まで見て、好きな順序で山札に戻す。'),
  balrom: c('ドルバロム', 'このクリーチャーをバトルゾーンに出した時、闇以外のクリーチャーをすべて破壊する。その後、各プレイヤーは闇以外のカードをすべて、自身のマナゾーンから持ち主の墓地に置く。'),
  gaul: c('ガウル', L('山札をシャッフルした後、上から１枚目')),
  demon: c('あくま', [], { race: 'デーモン・コマンド' }),
  anima: c('死神ギガアニマ', L('そのクリーチャーよりコストが小さく')),
  shinigami: c('死神のしもべ', [], { cost: '2' }),
  shinigami1: c('死神のこども', [], { cost: '1' }),
  balan: c('バラン', [L('ナイト、サムライ、シノビ'), L('このクリーチャーが攻撃できる時')], { power: '11000' }),
  knight: c('きし', [], { race: 'ナイト' }),
  light: c('ひかり', [], { civ: '光' }),
  firec: c('ひ', [], { civ: '火' }),
  ishin: c('維新', L('このクリーチャーにクロスされたクロスギア１枚につき'), { race: 'サムライ' }),
  bazaga: c('バザガ', L('コストを支払わずにこのクリーチャーにクロスしてもよい'), { race: 'ドラゴン' }),
  gokumon: spell('獄門', [L('この呪文を唱えることができる'), L('自分のシールドと同じ数のシールドを')]),
  monshou: spell('母なる', L('文明をひとつ選ぶ。バトルゾーンにある')),
  natcre: c('自然の虫', [], { civ: '自然', cost: '3' }),
  natbig: c('自然の大虫', [], { civ: '自然', cost: '30' }),
  zen: c('超絶神ゼン', [L('このクリーチャーは、リンクしている時「Q・ブレイカー」')], { race: 'ゴッド', power: '8000' }),
  bring: spell('ブリンガー', L('バトルゾーンにある自分のゴッドを数える')),
  pipi: c('ピピッピ', L('進化クリーチャー以外のカードであれば、山札の一番下に戻す'), { power: '3000' }),
  pharaoh: c('ファラオ', [L('このカードにリンクしているカード１枚につき、シールドをさらに１枚ブレイクする'), L('《炎神フレイム・アゴン》の右横または《天神')], { race: 'ゴッド' }),
  agon: c('炎神フレイム・アゴン', [L('リンクしているカード１枚につき「パワーアタッカー'), L('《黒神ダーク・インドラ》の右横')], { race: 'ゴッド', power: '2000' }),
  saga: c('創造神サガ', L('名前に《ゼン》と《アク》とある'), { race: 'クリエイター' }),
  zenx: c('超絶神ゼン', L('《地神エメラルド・ファラオ》の右横'), { race: 'ゴッド' }),
  akux: c('究極神アク', [], { race: 'ゴッド' }),
  violence: spell('バイオレンス・ヘヴン', ['ゴッド以外のクリーチャーをすべて破壊する。']),
  vil: c('ヴィルジニア', L('戻す。そのクリーチャーが進化クリーチャーで'), { race: 'パラサイトワーム' }),
  evow: c('進化ワーム', '進化-自分のパラサイトワーム１体の上に置く。', { ...EVO, race: 'パラサイトワーム' }),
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
const attack = (s: GameState, iid: string, target?: string, pick?: Pick, player: PlayerId = 0) =>
  settle(act(s, { type: 'ATTACK', player, attacker: iid, target: target ? { kind: 'creature', iid: target } : { kind: 'player' } }), pick);
const setup = (n = 8) => {
  const s = newGame();
  mana(s, n);
  return s;
};
const some = (s: GameState, player: PlayerId, id: string, zone: ZoneName, n: number) => Array.from({ length: n }, () => put(s, player, id, zone));
const zone = (s: GameState, ...x: string[]) => x.map((i) => s.cards[i].zone);
/** host の下にカードを入れる */
const under = (s: GameState, host: string, ...ids: string[]) =>
  ids.map((id) => {
    const x = put(s, s.cards[host].owner, id, 'hand');
    const h = s.players[s.cards[host].owner].zones.hand;
    h.splice(h.indexOf(x), 1);
    s.cards[x].zone = 'battle';
    s.cards[host].under.push(x);
    return x;
  });
const top = (s: GameState, player: PlayerId, id: string) => {
  const x = put(s, player, id, 'hand');
  new Ctx(s, reg).moveCard(x, 'deck');
  return x;
};
const cards = (p: P, s: GameState, id: string) => (p.candidates ?? []).filter((x) => s.cards[x].cardId === id);

describe('DMC の旧カード', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('返霊：墓地4枚につき、相手はカードを1枚山札の下に置く', () => {
    const s = setup(0);
    const a = put(s, 0, T.dias.id, 'battle');
    some(s, 0, T.body.id, 'graveyard', 4);
    const foe = put(s, 1, T.body.id, 'battle');
    const r = attack(s, a);
    expect(zone(r, foe)).toEqual(['deck']);
    expect(r.players[0].zones.graveyard).toHaveLength(0);
  });
  it('ブロッカーを出すまで相手プレイヤーを攻撃できない', () => {
    const s = setup();
    const a = put(s, 0, T.aldra.id, 'battle');
    expect(keywords(s, reg, a).cannotAttackPlayers).toBe(true);
    expect(keywords(cast(s, T.block.id), reg, a).cannotAttackPlayers).toBeFalsy();
  });
  it('墓地の呪文の数だけコストとパワーが下がる', () => {
    const s = setup();
    const a = put(s, 0, T.fern.id, 'battle');
    some(s, 0, T.sp.id, 'graveyard', 3);
    expect(effectiveCost(s, reg, 0, put(s, 0, T.fern.id, 'hand'))).toBe(4);
    const foe = put(s, 1, T.body.id, 'battle');
    expect(zone(attack(s, a), foe)).toEqual(['graveyard']);
  });
  it('ブロックした後でアンタップする', () => {
    const s = setup();
    const a = put(s, 0, T.body.id, 'battle');
    const b = put(s, 1, T.bal.id, 'battle');
    put(s, 1, T.body.id, 'shield');
    const r = attack(s, a, undefined, (p) => (p.kind === 'block' ? [b] : undefined));
    expect(zone(r, a, b)).toEqual(['graveyard', 'battle']);
    expect(r.cards[b].tapped).toBe(false);
  });
  it('相手プレイヤーを攻撃できない効果だけ無効になる', () => {
    const s = cast(setup(), T.sword.id);
    const w = put(s, 0, T.wall.id, 'battle');
    const fresh = put(s, 0, T.body.id, 'battle');
    s.cards[fresh].enteredTurn = s.turn;
    const foe = put(s, 1, T.body.id, 'battle');
    s.cards[foe].tapped = true;
    for (const x of [w, fresh]) {
      expect(canAttackWith(s, reg, 0, x)).toBe(true);
      expect(applyAction(s, { type: 'ATTACK', player: 0, attacker: x, target: { kind: 'creature', iid: foe } }, reg).error).toBeTruthy();
      expect(applyAction(s, { type: 'ATTACK', player: 0, attacker: x, target: { kind: 'player' } }, reg).error).toBeFalsy();
    }
  });
  it('他のエンジェル・コマンドがいれば相手のクリーチャーをシールドにする', () => {
    const s = setup();
    const foe = put(s, 1, T.body.id, 'battle');
    expect(zone(cast(s, T.haven.id), foe)).toEqual(['battle']);
    put(s, 0, T.angel.id, 'battle');
    expect(zone(cast(s, T.haven.id), foe)).toEqual(['shield']);
  });
  it('古い書式のシールド・フォース：選んだシールドがある間だけ強くなる', () => {
    const s = setup();
    const sh = put(s, 0, T.body.id, 'shield');
    const r = cast(s, T.kid.id);
    const k = r.players[0].zones.battle[0];
    expect(r.cards[sh].under).toHaveLength(1);
    expect([power(r, reg, k), keywords(r, reg, k).breaker]).toEqual([11000, 2]);
    new Ctx(r, reg).moveCard(sh, 'hand');
    expect(power(r, reg, k)).toBe(5500);
  });
  it('記号のない選択肢から1つ選ぶ', () => {
    const s = setup();
    expect(cast(s, T.shiny.id, (p) => (p.kind === 'chooseMode' ? ['0'] : undefined)).players[0].zones.hand).toHaveLength(1);
    expect(cast(setup(), T.shiny.id, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined)).players[0].zones.mana).toHaveLength(9);
  });
  it('各ターン、最初の攻撃の後だけアンタップする', () => {
    const s = setup();
    some(s, 1, T.body.id, 'shield', 3);
    const a = put(s, 0, T.mebius.id, 'battle');
    const r = attack(s, a);
    expect(r.cards[a].tapped).toBe(false);
    expect(attack(r, a).cards[a].tapped).toBe(true);
  });
  it('G・紫電：山札の上を下に置き、3枚墓地に置いて破壊・アンタップ', () => {
    const s = setup();
    const a = put(s, 0, T.gshiden.id, 'battle');
    under(s, a, T.bird.id, T.bird.id);
    top(s, 0, T.shiden.id);
    under(s, a, T.shiden.id);
    const foe = some(s, 1, T.body.id, 'battle', 4);
    const r = attack(s, a, undefined, (p, st) => (p.candidates?.includes(foe[0]) ? foe.slice(0, 3) : p.candidates?.length === 4 && p.min === 3 ? cards(p, st, T.shiden.id).concat(cards(p, st, T.bird.id)).slice(0, 3) : undefined));
    expect(zone(r, ...foe).filter((z) => z === 'battle')).toHaveLength(1);
    expect(r.cards[a].tapped).toBe(false);
  });
  it('ルピアが出た時も相手をタップする', () => {
    const s = setup();
    put(s, 0, T.star.id, 'battle');
    const foe = put(s, 1, T.body.id, 'battle');
    expect(cast(s, T.rupia.id).cards[foe].tapped).toBe(true);
  });
  it('ソウルバーン：山札の上がサンバースト・NEXなら上に重ねる', () => {
    const s = setup();
    const a = put(s, 0, T.soul.id, 'battle');
    const foe = put(s, 1, T.body.id, 'battle');
    const sun = top(s, 0, T.sunburst.id);
    const r = attack(s, a);
    expect(zone(r, sun, foe)).toEqual(['battle', 'graveyard']);
    expect(r.cards[sun].under).toEqual([a]);
    const s2 = setup();
    const a2 = put(s2, 0, T.soul.id, 'battle');
    const f2 = put(s2, 1, T.body.id, 'battle');
    const b = top(s2, 0, T.bird.id);
    expect(zone(attack(s2, a2), b, f2)).toEqual(['battle', 'battle']);
  });
  it('トッパ・ルピア：破壊してNEXをバトルに勝たせる', () => {
    const s = setup();
    const t = put(s, 0, T.topper.id, 'battle');
    const a = put(s, 0, T.nex.id, 'battle');
    const foe = put(s, 1, T.big.id, 'battle');
    s.cards[foe].tapped = true;
    const r = attack(s, a, foe);
    expect(zone(r, t, a, foe)).toEqual(['graveyard', 'battle', 'graveyard']);
    expect(r.cards[a].tapped).toBe(false);
    expect(zone(attack(s, a, foe, () => false), t, a, foe)).toEqual(['battle', 'graveyard', 'battle']);
  });
  it('破壊される時の置き換えと、その後の効果', () => {
    const s = setup();
    const x = put(s, 0, T.rapia.id, 'battle');
    const d = put(s, 0, T.dragon.id, 'mana');
    expect(zone(cast(s, T.kill.id), x, d)).toEqual(['mana', 'hand']);
    const s2 = setup();
    const k = put(s2, 0, T.skull.id, 'battle');
    const foe = put(s2, 1, T.body.id, 'battle');
    const r = cast(s2, T.kill.id);
    expect(zone(r, k, foe)).toEqual(['battle', 'graveyard']);
    expect(zone(cast(r, T.kill.id), k)).toEqual(['graveyard']);
    const s3 = setup();
    const v = put(s3, 0, T.venus.id, 'battle');
    const [u1, u2] = under(s3, v, T.body.id, T.body.id);
    const r3 = cast(s3, T.kill.id);
    expect(zone(r3, v)).toEqual(['battle']);
    expect(zone(r3, u1, u2).filter((z) => z === 'graveyard')).toHaveLength(1);
  });
  it('シールド・フォースで離れない', () => {
    const s = setup();
    const sh = put(s, 0, T.body.id, 'shield');
    const r = cast(s, T.galaxy.id);
    const g = r.players[0].zones.battle[0];
    expect([keywords(r, reg, g).blocker, keywords(r, reg, g).breaker]).toEqual([true, 2]);
    const r2 = cast(r, T.kill.id);
    expect(zone(r2, g)).toEqual(['battle']);
    new Ctx(r2, reg).moveCard(sh, 'hand');
    expect(zone(cast(r2, T.kill.id), g)).toEqual(['graveyard']);
  });
  it('城：シールドに付き、離れたら墓地に置かれる', () => {
    const s = setup();
    const [a] = some(s, 0, T.body.id, 'shield', 2);
    const r = cast(s, T.castle.id, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    const cs = r.cards[a].under[0];
    expect(r.cards[cs].cardId).toBe(T.castle.id);
    expect(r.players[0].zones.shield).toHaveLength(2);
    const me = put(r, 0, T.body.id, 'battle');
    expect(keywords(r, reg, me).winsAllBattles).toBe(true);
    // 相手のブレイク：かわりにシールドを1枚手札に加えられる
    r.activePlayer = 1;
    const foe = put(r, 1, T.body.id, 'battle');
    const kept = attack(r, foe, undefined, (p) => (p.candidates?.includes(a) ? (p.player === 1 ? [a] : [p.candidates.find((x) => x !== a)!]) : undefined), 1);
    expect(zone(kept, a, cs)).toEqual(['shield', 'shield']);
    expect(kept.players[0].zones.hand).toHaveLength(1);
    const broken = attack(r, foe, undefined, (p) => (p.kind === 'confirm' ? false : p.candidates?.includes(a) ? [a] : undefined), 1);
    expect(zone(broken, a, cs)).toEqual(['hand', 'graveyard']);
    // シールドがなければ墓地へ
    const s2 = setup();
    expect(cast(s2, T.castle.id).players[0].zones.graveyard).toHaveLength(1);
  });
  it('ブレイクしたシールドのS・トリガー呪文を自分が唱える', () => {
    const s = setup();
    const a = put(s, 0, T.melkis.id, 'battle');
    const t = put(s, 1, T.trig.id, 'shield');
    const b = put(s, 1, T.body.id, 'shield');
    const r = attack(s, a);
    expect(zone(r, t, b)).toEqual(['graveyard', 'hand']);
    expect(r.players[0].zones.hand).toHaveLength(1);
    expect(r.cards[t].owner).toBe(1);
  });
  it('シデン：墓地に置いた種族で効果が変わる（2枚まで）', () => {
    const s = setup();
    const a = put(s, 0, T.siden.id, 'battle');
    under(s, a, T.dragon.id, T.angel.id, T.body.id);
    put(s, 1, T.body.id, 'shield');
    let max = 0;
    const r = attack(s, a, undefined, (p) => ((max = p.kind === 'selectCards' && p.candidates?.length === 3 ? p.max! : max), undefined));
    expect(max).toBe(2);
    expect(r.cards[a].tapped).toBe(false);
    r.phase = 'main';
    expect(zone(cast(r, T.kill.id), a)).toEqual(['battle']);
  });
  it('破壊したクリーチャーと同じコストを山札から出す', () => {
    const s = setup();
    const foe = put(s, 1, T.mebius.id, 'battle');
    const d = put(s, 0, T.dragon.id, 'deck');
    const r = cast(s, T.birth.id, (p) => (p.candidates?.includes(d) ? [d] : undefined));
    expect(zone(r, foe, d)).toEqual(['graveyard', 'battle']);
  });
  it('進化クロスギア：クロスギアの上に置き、クロス先を引き継ぐ', () => {
    const s = setup();
    const p0 = put(s, 0, T.prom.id, 'hand');
    expect(playRestriction(s, reg, 0, p0)).toBeTruthy();
    const g = put(s, 0, T.gear.id, 'battle');
    const d = put(s, 0, T.dragon.id, 'battle');
    s.cards[g].equippedTo = d;
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: p0 }));
    expect([r.cards[p0].equippedTo, r.cards[p0].under]).toEqual([d, [g]]);
    const d2 = put(r, 0, T.dragon.id, 'deck');
    const r2 = attack(r, d, undefined, (p) => (p.candidates?.includes(d2) ? [d2] : undefined));
    expect([r2.cards[d2].zone, r2.cards[d2].tapped]).toEqual(['battle', true]);
  });
  it('手札とシールドの入れ替えではS・トリガーを使えない', () => {
    const s = setup();
    const t = put(s, 0, T.trig.id, 'shield');
    const h = put(s, 0, T.body.id, 'hand');
    const r = cast(s, T.emeral.id, (p) => (p.candidates?.includes(t) ? [t] : undefined));
    expect(zone(r, t, h)).toEqual(['hand', 'shield']);
  });
  it('手札がなければ攻撃できず、攻撃のたびに1枚捨てる', () => {
    const s = setup();
    const a = put(s, 0, T.kongo.id, 'battle');
    expect(canAttackWith(s, reg, 0, a)).toBe(false);
    const h = put(s, 0, T.body.id, 'hand');
    expect(zone(attack(s, a), h)).toEqual(['graveyard']);
  });
  it('ザークピッチ：3枚ともドラゴンならスピードアタッカー', () => {
    const s = setup();
    for (let i = 0; i < 3; i++) top(s, 0, T.dragon.id);
    const r = cast(s, T.zark.id);
    expect(r.players[0].zones.hand).toHaveLength(3);
    expect(keywords(r, reg, r.players[0].zones.battle[0]).speedAttacker).toBe(true);
    const s2 = setup();
    top(s2, 0, T.dragon.id);
    top(s2, 0, T.bird.id);
    top(s2, 0, T.body.id);
    const r2 = cast(s2, T.zark.id);
    expect(r2.players[0].zones.hand).toHaveLength(2);
    expect(keywords(r2, reg, r2.players[0].zones.battle[0]).speedAttacker).toBeFalsy();
  });
  it('ロマノフ：墓地に置いた枚数だけ相手の手札を山札の下へ', () => {
    const s = setup();
    const a = put(s, 0, T.romanoff.id, 'battle');
    under(s, a, T.body.id, T.body.id);
    some(s, 1, T.body.id, 'hand', 3);
    const r = attack(s, a);
    expect([r.players[1].zones.hand.length, r.players[1].zones.graveyard.length]).toEqual([1, 0]);
  });
  it('相手の効果で離れた時だけ勝利する', () => {
    const s = setup();
    const a = put(s, 1, T.ken.id, 'battle');
    const s2 = structuredClone(s);
    expect(cast(s, T.treasure.id).winner).toBe(1);
    new Ctx(s2, reg).moveCard(a, 'graveyard');
    expect(settle(s2).winner ?? null).toBeNull();
  });
  it('タップ能力でドラゴンを出し、ターンの終わりに破壊する', () => {
    const s = setup();
    const a = put(s, 0, T.katua.id, 'battle');
    const d = top(s, 0, T.dragon.id);
    const r = settle(act(s, { type: 'TAP_ABILITY', player: 0, iid: a }), (p) => (p.candidates?.includes(d) ? [d] : undefined));
    expect([r.cards[a].tapped, r.cards[d].zone, keywords(r, reg, d).speedAttacker]).toEqual([true, 'battle', true]);
    expect(zone(settle(act(r, { type: 'END_TURN', player: 0 })), d)).toEqual(['graveyard']);
  });
  it('タップ能力で山札のカードを自身の上に置く', () => {
    const s = setup();
    const a = put(s, 0, T.mizu.id, 'battle');
    const w = top(s, 0, T.wanken.id);
    const r = settle(act(s, { type: 'TAP_ABILITY', player: 0, iid: a }), (p) => (p.candidates?.includes(w) ? [w] : undefined));
    expect([r.players[0].zones.battle, r.cards[w].under]).toEqual([[w], [a]]);
  });
  it('タップ能力でクロスギアをクロスする', () => {
    const s = setup();
    const a = put(s, 0, T.sergeant.id, 'battle');
    const b = put(s, 0, T.body.id, 'battle');
    const g = put(s, 0, T.gear.id, 'battle');
    const r = settle(act(s, { type: 'TAP_ABILITY', player: 0, iid: a }), (p) => (p.candidates?.includes(b) ? [b] : undefined));
    expect(r.cards[g].equippedTo).toBe(b);
  });
  it('ソウルシフト：進化元のコストだけ少なくなる', () => {
    const s = setup(10);
    const b = put(s, 0, T.big.id, 'battle');
    const g = put(s, 0, T.goken.id, 'hand');
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: g, evolveOn: b }));
    expect([r.cards[g].zone, r.players[0].zones.mana.filter((x) => r.cards[x].tapped).length]).toEqual(['battle', 10]);
  });
  it('ペリュトン：デッキ進化し、破壊されたら下のカードが出る', () => {
    const s = setup();
    const b = top(s, 0, T.body.id);
    const r = cast(s, T.peryton.id);
    const a = r.players[0].zones.battle[0];
    expect(r.cards[a].under).toEqual([b]);
    r.phase = 'main';
    expect(zone(cast(r, T.kill.id), a, b)).toEqual(['graveyard', 'battle']);
  });
  it('デス・ロマノフ：置いた枚数だけ呪文を戻し、ナイト・マジックを唱える', () => {
    const s = setup();
    const h = some(s, 0, T.body.id, 'hand', 2);
    const k = put(s, 0, T.knightsp.id, 'mana');
    const n = put(s, 0, T.sp.id, 'mana');
    const r = cast(s, T.deathrom.id, (p, st) => (p.candidates?.includes(h[0]) ? h : p.candidates?.includes(k) && st.cards[k].zone === 'hand' ? (expect(p.candidates).toEqual([k]), [k]) : undefined));
    expect(zone(r, ...h, k, n)).toEqual(['mana', 'mana', 'graveyard', 'hand']);
    expect(r.players[0].zones.hand).toHaveLength(2);
  });
  it('ブレイク・ボーナス：ブレイクした数だけ、鳥なら出し違えば墓地', () => {
    const s = setup();
    some(s, 1, T.body.id, 'shield', 3);
    const a = put(s, 0, T.wing.id, 'battle');
    const x = top(s, 0, T.body.id);
    const b = top(s, 0, T.bird.id);
    expect(zone(attack(s, a), b, x)).toEqual(['battle', 'graveyard']);
  });
  it('チェンジ・ザ・ワールド：手札とシールドを入れ替える', () => {
    const s = setup();
    const h = some(s, 0, T.body.id, 'hand', 3);
    const sh = some(s, 0, T.trig.id, 'shield', 2);
    const r = cast(s, T.world.id);
    expect(zone(r, ...h, ...sh)).toEqual(['graveyard', 'graveyard', 'graveyard', 'hand', 'hand']);
    expect([r.players[0].zones.shield.length, r.players[0].zones.hand.length]).toEqual([3, 2]);
    const e = setup();
    const s2 = put(e, 0, T.body.id, 'shield');
    expect(zone(cast(e, T.world.id), s2)).toEqual(['hand']);
  });
  it('墓地に置いた枚数だけ全体のパワーを下げる', () => {
    const s = setup();
    const a = put(s, 0, T.deathdra.id, 'battle');
    under(s, a, T.body.id, T.body.id);
    const f = put(s, 1, T.big.id, 'battle');
    const g = put(s, 1, T.body.id, 'battle');
    const r = attack(s, a);
    expect([power(r, reg, a), power(r, reg, f), r.cards[g].zone]).toEqual([5000, 3000, 'graveyard']);
  });
  it('英知と追撃の宝剣：2枚のうち1枚は手札、もう1枚は墓地', () => {
    const s = setup();
    const f = some(s, 1, T.body.id, 'battle', 2);
    const m = some(s, 1, T.body.id, 'mana', 2);
    const r = cast(s, T.treasure.id);
    expect(zone(r, ...f).sort()).toEqual(['graveyard', 'hand']);
    expect(zone(r, ...m).sort()).toEqual(['graveyard', 'hand']);
  });
  it('神帝：4枚がG・リンクし、攻撃しても起き上がる', () => {
    let s = setup();
    const foe = some(s, 1, T.body.id, 'battle', 5);
    some(s, 1, T.body.id, 'shield', 5);
    for (const id of [T.aju.id, T.ana.id, T.mani.id, T.mura.id]) {
      s = cast(s, id);
      s.phase = 'main';
    }
    const [h, ...rest] = s.players[0].zones.battle;
    expect(rest).toEqual([]);
    expect(s.cards[h].godLinks).toHaveLength(3);
    expect(power(s, reg, h)).toBe(16000);
    expect(foe.filter((x) => s.cards[x].zone === 'hand')).toHaveLength(3);
    s.cards[h].enteredTurn = 0;
    expect(attack(s, h).cards[h].tapped).toBe(false);
  });
  it('神帝：同じ位置には2枚リンクできない', () => {
    let s = cast(setup(), T.aju.id);
    s.phase = 'main';
    s = cast(s, T.ana.id);
    s.phase = 'main';
    expect(cast(s, T.suva.id).players[0].zones.battle).toHaveLength(2);
  });
  it('神帝スヴァ：バトルゾーンを離れたら負ける', () => {
    const s = setup();
    put(s, 0, T.suva.id, 'battle');
    expect(cast(s, T.kill.id).winner).toBe(1);
  });
  it('ルピアの数だけドラゴンのコストが下がり、ブレイク数が増える', () => {
    const s = setup();
    put(s, 0, T.master.id, 'battle');
    const n = put(s, 0, T.psynex.id, 'battle');
    some(s, 0, T.rupia.id, 'battle', 2);
    expect(effectiveCost(s, reg, 0, put(s, 0, T.wing.id, 'hand'))).toBe(1);
    expect(effectiveCost(s, reg, 0, put(s, 0, T.big.id, 'hand'))).toBe(7);
    some(s, 1, T.body.id, 'shield', 5);
    expect(attack(s, n).players[1].zones.shield).toHaveLength(1);
  });
  it('破壊された時の選択：アンタップしているクリーチャーを攻撃できる', () => {
    const s = setup();
    const a = put(s, 0, T.body.id, 'battle');
    const b = put(s, 0, T.spear.id, 'battle');
    const r = cast(s, T.kill.id, (p) => (p.kind === 'chooseMode' ? ['1'] : p.candidates?.includes(b) ? [b] : undefined));
    expect([r.cards[b].zone, power(r, reg, a), keywords(r, reg, a).attackUntapped]).toEqual(['graveyard', 5000, true]);
  });
  it('このターン出したアーマード・ドラゴンだけ手札に戻る', () => {
    const s = setup();
    put(s, 0, T.mach.id, 'battle');
    const old = put(s, 0, T.dragon.id, 'battle');
    const d = put(s, 0, T.dragon.id, 'hand');
    const r = settle(act(settle(act(s, { type: 'PLAY_CARD', player: 0, iid: d })), { type: 'END_TURN', player: 0 }));
    expect(zone(r, old, d)).toEqual(['battle', 'hand']);
  });
  it('フォートレス・NEX：ドラゴンはアンタップしているゴッドを攻撃でき、バトルで+5000', () => {
    const s = setup();
    put(s, 0, T.body.id, 'shield');
    const r = cast(s, T.fortress.id);
    const d = put(r, 0, T.dragon.id, 'battle');
    const g = put(r, 1, T.suva.id, 'battle');
    const b = put(r, 1, T.body.id, 'battle');
    expect(applyAction(r, { type: 'ATTACK', player: 0, attacker: d, target: { kind: 'creature', iid: b } }, reg).error).toBeTruthy();
    expect(zone(attack(r, d, g), d, g)).toEqual(['battle', 'graveyard']);
  });
  it('墓地にドラゴンがいれば手札のS・トリガー呪文を唱える', () => {
    const s = setup();
    const t = put(s, 0, T.trig.id, 'hand');
    const n = put(s, 0, T.sp.id, 'hand');
    put(s, 0, T.dragon.id, 'graveyard');
    expect(zone(cast(s, T.urufeus.id), t, n)).toEqual(['graveyard', 'hand']);
  });
  it('グールジェネレイド：他のドラゴンが破壊されたら墓地から出る', () => {
    const s = setup();
    const g = some(s, 0, T.gool.id, 'graveyard', 1)[0];
    put(s, 0, T.dragon.id, 'battle');
    expect(zone(cast(s, T.kill.id), g)).toEqual(['battle']);
    const s2 = setup();
    const g2 = put(s2, 0, T.gool.id, 'graveyard');
    put(s2, 0, T.gool.id, 'battle');
    expect(zone(cast(s2, T.kill.id), g2)).toEqual(['graveyard']);
  });
  it('大和：武者の破壊できるパワーが12000以下になる', () => {
    const s = setup();
    const foe = put(s, 1, T.big.id, 'battle');
    expect(zone(cast(s, T.musha.id), foe)).toEqual(['battle']);
    put(s, 0, T.yamato.id, 'battle');
    expect(zone(cast(s, T.musha.id), foe)).toEqual(['graveyard']);
  });
  it('バベルギヌス：選んだプレイヤーのクリーチャーを破壊し、墓地から出す', () => {
    const s = setup();
    const f = put(s, 1, T.big.id, 'battle');
    const g = put(s, 1, T.body.id, 'graveyard');
    const r = cast(s, T.babel.id, (p) => (p.kind === 'chooseMode' ? ['1'] : p.candidates?.includes(g) ? [g] : undefined));
    expect(zone(r, f, g)).toEqual(['graveyard', 'battle']);
    expect(r.players[1].zones.battle).toContain(g);
  });
  it('インフィニティ：離れるかわりに山札に戻り、火のクリーチャーを手札に戻す', () => {
    const s = setup(0);
    const a = put(s, 0, T.infinity.id, 'battle');
    const f = [put(s, 0, T.firec.id, 'graveyard'), put(s, 0, T.firec.id, 'mana')];
    mana(s, 1);
    expect(zone(cast(s, T.kill.id), a, ...f)).toEqual(['deck', 'hand', 'hand']);
  });
  it('口寄の化身：トーテム以外の種族の数だけ引く', () => {
    const s = setup();
    put(s, 0, T.angel.id, 'battle');
    some(s, 0, T.dragon.id, 'battle', 2);
    expect(cast(s, T.kuchi.id).players[0].zones.hand).toHaveLength(2);
  });
  it('コスト4以上のクリーチャーだけパワーと種族が加わる', () => {
    const s = setup();
    put(s, 0, T.jio.id, 'battle');
    put(s, 0, T.master.id, 'battle');
    const b = put(s, 0, T.big.id, 'battle');
    const n = put(s, 0, T.body.id, 'battle');
    expect([power(s, reg, b), power(s, reg, n)]).toEqual([12000, 3000]);
    const m = put(s, 0, T.mach.id, 'battle');
    expect(power(s, reg, m)).toBe(1000);
  });
  it('マナがすべて火ならパワーとスピードアタッカー', () => {
    const s = setup(0);
    const a = put(s, 0, T.tyler.id, 'battle');
    // 本体の仕様：マナが0枚なら「すべて火」とみなす
    expect(power(s, reg, a)).toBe(3000);
    put(s, 0, T.firec.id, 'mana');
    expect([power(s, reg, a), keywords(s, reg, a).speedAttacker]).toEqual([3000, true]);
    put(s, 0, T.light.id, 'mana');
    expect(power(s, reg, a)).toBe(2000);
  });
  it('キリュー：このターン破壊される自分のクリーチャーはマナへ', () => {
    const s = setup();
    const b = put(s, 0, T.body.id, 'battle');
    const r = cast(s, T.kiryu.id);
    r.phase = 'main';
    expect(keywords(r, reg, b).slayer).toBe(true);
    expect(zone(cast(r, T.kill.id, (p) => (p.candidates?.includes(b) ? [b] : undefined)), b)).toEqual(['mana']);
  });
  it('3枚を手札・山札の下・山札の上に分ける', () => {
    const s = setup();
    const [z, y, x] = [top(s, 0, T.body.id), top(s, 0, T.big.id), top(s, 0, T.bird.id)];
    const r = cast(s, T.clock.id, (p) => (p.candidates?.includes(x) ? [x] : p.candidates?.includes(y) ? [y] : undefined));
    const d = r.players[0].zones.deck;
    expect([r.cards[x].zone, d[0], d[d.length - 1]]).toEqual(['hand', y, z]);
  });
  it('山札の上5枚を好きな順序で戻す', () => {
    const s = setup();
    const t = some(s, 0, T.body.id, 'deck', 5);
    const order = [t[2], t[0], t[4], t[1], t[3]];
    expect(cast(s, T.analyzer.id, (p) => (p.candidates?.length === 5 ? order : undefined)).players[0].zones.deck.slice(-5)).toEqual(order);
  });
  it('ドルバロム：闇以外のクリーチャーとマナがなくなる', () => {
    const s = setup();
    const [l, b] = [put(s, 1, T.light.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    const [m, n] = [put(s, 1, T.light.id, 'mana'), put(s, 1, T.body.id, 'mana')];
    expect(zone(cast(s, T.balrom.id), l, b, m, n)).toEqual(['graveyard', 'battle', 'graveyard', 'mana']);
  });
  it('ガウル：相手が破壊されたら山札の上を出すか手札に加える', () => {
    const s = setup();
    put(s, 0, T.gaul.id, 'battle');
    put(s, 1, T.body.id, 'battle');
    s.players[0].zones.deck = [];
    const d = put(s, 0, T.demon.id, 'deck');
    expect(zone(cast(s, T.birth.id, (p) => (p.min === 0 ? [] : undefined)), d)).toEqual(['battle']);
  });
  it('ギガアニマ：出た死神より小さい死神だけ手札に戻る', () => {
    const s = setup();
    put(s, 0, T.anima.id, 'battle');
    const a = put(s, 0, T.shinigami.id, 'graveyard');
    const b = put(s, 0, T.shinigami1.id, 'graveyard');
    expect(zone(cast(s, T.shinigami.id), a, b)).toEqual(['graveyard', 'hand']);
  });
  it('バラン：ナイトは攻撃でき、他のクリーチャーを破壊すると進化以外も攻撃できる', () => {
    const s = setup();
    const a = put(s, 0, T.balan.id, 'battle');
    const b = put(s, 0, T.body.id, 'battle');
    const [k, f] = [put(s, 1, T.knight.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    const can = (st: GameState, iid?: string) => !applyAction(st, { type: 'ATTACK', player: 0, attacker: a, target: iid ? { kind: 'creature', iid } : { kind: 'player' } }, reg).error;
    expect([can(s), can(s, k), can(s, f)]).toEqual([false, true, false]);
    const r = settle(act(s, { type: 'TAP_ABILITY', player: 0, iid: a }));
    expect([r.cards[b].zone, r.cards[a].tapped, can(r, f)]).toEqual(['graveyard', false, true]);
  });
  it('クロスしたギア1枚につき追加でブレイクし、出た時に無料でクロスできる', () => {
    const s = setup();
    const g = put(s, 0, T.gear.id, 'battle');
    const r = cast(s, T.bazaga.id, (p) => (p.candidates?.includes(g) ? [g] : undefined));
    expect(r.cards[g].equippedTo).toBe(r.players[0].zones.battle.find((x) => x !== g));
    const s2 = setup();
    some(s2, 1, T.body.id, 'shield', 4);
    const a = put(s2, 0, T.ishin.id, 'battle');
    s2.cards[put(s2, 0, T.gear.id, 'battle')].equippedTo = a;
    expect(attack(s2, a).players[1].zones.shield).toHaveLength(2);
  });
  it('獄門：相手のシールドが多い時だけ唱えられ、同じ数になる', () => {
    const s = setup();
    some(s, 0, T.body.id, 'shield', 1);
    some(s, 1, T.body.id, 'shield', 4);
    const r = cast(s, T.gokumon.id);
    expect([r.players[1].zones.shield.length, r.players[1].zones.hand.length]).toEqual([1, 3]);
    const e = setup();
    const h = put(e, 0, T.gokumon.id, 'hand');
    expect(playRestriction(e, reg, 0, h, 'main')).toBeTruthy();
  });
  it('母なる紋章：マナに置いたクリーチャーと同じ文明を出す', () => {
    const s = setup();
    const a = put(s, 0, T.natcre.id, 'battle');
    const [ok, big] = [put(s, 0, T.natcre.id, 'mana'), put(s, 0, T.natbig.id, 'mana')];
    const r = cast(s, T.monshou.id, (p) => (p.candidates?.includes(ok) ? (expect(p.candidates).not.toContain(big), [ok]) : p.candidates?.includes(a) ? [a] : undefined));
    expect(zone(r, a, ok, big)).toEqual(['mana', 'battle', 'mana']);
  });
  it('ゴッド・ブリンガー：ゴッドの数だけシールドを増やし、ゴッドを出せる', () => {
    const s = setup();
    put(s, 0, T.zen.id, 'battle');
    const d = top(s, 0, T.zen.id);
    const r = cast(s, T.bring.id);
    expect(r.cards[d].zone).toBe('battle');
  });
  it('ピピッピ：進化でなければ山札の下', () => {
    const s = setup();
    const a = put(s, 0, T.pipi.id, 'battle');
    const x = top(s, 0, T.body.id);
    expect(attack(s, a).players[0].zones.deck[0]).toBe(x);
  });
  it('リンクしているカードの数だけブレイクとパワーが増える', () => {
    let s = cast(setup(), T.agon.id);
    s.phase = 'main';
    s = cast(s, T.pharaoh.id);
    s.phase = 'main';
    const [h, ...rest] = s.players[0].zones.battle;
    expect(rest).toEqual([]);
    expect(s.cards[h].godLinks).toHaveLength(1);
    some(s, 1, T.body.id, 'shield', 5);
    s.cards[h].enteredTurn = 0;
    expect(attack(s, h).players[1].zones.shield).toHaveLength(3);
  });
  it('サガ：ゼンとアクのリンクを外すと山札の呪文を唱える', () => {
    const s = setup();
    const z = put(s, 0, T.zenx.id, 'battle');
    const a = put(s, 0, T.akux.id, 'battle');
    s.players[0].zones.battle = s.players[0].zones.battle.filter((x) => x !== a);
    s.cards[z].godLinks = [a];
    const v = put(s, 0, T.violence.id, 'deck');
    const r = cast(s, T.saga.id, (p) => (p.candidates?.includes(v) ? [v] : undefined));
    expect([r.cards[z].godLinks?.length ?? 0, r.cards[v].zone]).toEqual([0, 'graveyard']);
  });
  it('ヴィルジニア：同じ種族の進化を戻したら出せる', () => {
    const s = setup();
    const b = put(s, 0, T.evow.id, 'graveyard');
    expect(zone(cast(s, T.vil.id), b)).toEqual(['battle']);
  });
});
