import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { attackTargets, blockersFor, def, effectiveCost, evolutionBases, keywords, playRestriction, power } from '../engine/queries';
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
  convertOfficialCard({ id: `dm01-cl${no++}`, detailUrl: '', faces: [{ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) }] } as never);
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
  // DM-07
  kongo: c('金剛の超人', 'T(トリプル)・ブレイカー(シールドを攻撃したとき、このクリーチャーはシールドを３枚ブレイクする)\n\nこのクリーチャーは、パワー4000以下のクリーチャーにブロックされない。\n\n自分の手札を１枚自分の墓地に置かなければ、このクリーチャーは攻撃することができない。', { civ: '自然', race: 'ジャイアント', power: '14000' }),
  aquarius: c('キング・アクエリアス', 'W(ダブル)・ブレイカー\n\nこのクリーチャーで攻撃するかわりに、タップして次の能力を使ってもよい。\n\nこのターンが終わるまで、バトルゾーンにある自分の水のクリーチャーはすべて、次の能力を得る。「このクリーチャーはブロックされない」', { civ: '水', race: 'リヴァイアサン', power: '6000' }),
  senkan: c('戦艦男', 'このクリーチャーで攻撃するかわりに、タップして次の能力を使ってもよい。\n\nこのターンが終わるまで、バトルゾーンにある自分の闇のクリーチャーすべてのパワーは+4000され、「W(ダブル)・ブレイカー」を得る。このターンにバトルした自分の闇のクリーチャーは、バトルの後、勝っても自分の墓地に置かれる。', { race: 'ヘドリアン', power: '5000' }),
  bakuten: c('爆転の化身', 'このクリーチャーで攻撃するかわりに、タップして次の能力を使ってもよい。\n\nこのターン、バトルゾーンにある自分の自然クリーチャーが相手を攻撃してブロックされたとき、相手のシールドが１枚でもあれば、そのうち１枚をブレイクする。', { civ: '自然', race: 'ミステリー・トーテム', power: '4000' }),
  jamming: spell('ジャスティス・ジャミング', 'バトルゾーンにあるすべての闇のクリーチャーか、すべての火のクリーチャーどちらかをタップする。', { civ: '光' }),
  cavalier: c('キャバリア・シャーク', 'このクリーチャーがバトルゾーンに出たとき、自分の手札から２枚まで選び、裏向きにして自分のシールドに加えてもよい。そうした場合、同じ枚数の自分のシールドを裏向きのまま選び、自分の手札に加える。ただし、その「S(シールド)・トリガー」は使えない。', { civ: '水', race: 'ゲル・フィッシュ', power: '5000' }),
  vise: spell('地獄万力', 'バトルゾーンにある相手のクリーチャーを、パワーの合計が8000以下になるように好きな数選ぶ。相手はそれを持ち主の墓地に置く。', { civ: '火' }),
  tiara: c('ポイズン・ティアラ', '攻撃を受けたとき、このクリーチャーはこのターンが終わるまで「スレイヤー」を得る。(このクリーチャーとバトルした相手クリーチャーは、勝っても持ち主の墓地に置かれる)', { race: 'ブレインジャッカー', power: '2000' }),
  crater: c('クレーターザウルス', '自分のシールドが１枚もなければ、このクリーチャーは「パワーアタッカー+3000」を得、タップされていないクリーチャーを攻撃することができる。', { civ: '火', race: 'ロック・ビースト', power: '2000' }),
  fruit: spell('不死身の果実', 'S(シールド)・トリガー(この呪文をシールドゾーンから手札に加えるとき、コストを支払わずにすぐ唱えてよい)\n\nこのターン、自分のクリーチャー１体がバトルゾーンから自分の墓地の置かれるとき、墓地に置くかわりに自分のマナゾーンに置く。', { civ: '自然' }),
  portal: spell('ミラクル・ポータル', 'バトルゾーンにある自分のクリーチャーを１体選ぶ。このターン、そのクリーチャーはブロックされない。また、「このクリーチャーは攻撃することができない」または「このクリーチャーは相手プレイヤーを攻撃できない」と書かれていても、このターンそのクリーチャーは相手プレイヤーを攻撃することができる。', { civ: '光' }),
  galatia: c('ガラティアヌス', 'このクリーチャーで攻撃するかわりに、タップして次の能力を使ってもよい。\n\n自分の山札のカードを上から３枚見る。その後、これを好きな順番で元に戻す。', { civ: '水', race: 'シー・ハッカー', power: '2000' }),
  bandit: c('夢幻の影ダーク・バンディット', 'このクリーチャーがバトルゾーンから自分の墓地に置かれるとき、墓地に置くかわりに自分の手札に戻してもよい。そうした場合、自分の手札から１枚選び、自分の墓地に置く。', { race: 'ゴースト', power: '3000' }),
  // DM-08
  empAqua: c('エンペラー・アクア', 'ブロッカー\n\n進化-自分のサイバーロード１体の上に置く。\n\nこのクリーチャーがバトルゾーンにある間、相手が「S(シールド)・トリガー」を使ったとき、カードを２枚まで引く。', { civ: '水', type: '進化クリーチャー', race: 'サイバーロード', power: '5000' }),
  viras: c('超神龍バイラス・ゲイル', '進化-自分のドラゴン１体の上に置く。\n\nこのクリーチャーがバトルゾーンにある間、S(シールド)・トリガーを使って自分の呪文を唱えたとき、その呪文を墓地に置くかわりに自分の手札に戻す。\n\nW(ダブル)・ブレイカー(シールドを攻撃したとき、このクリーチャーはシールドを２枚ブレイクする)', { civ: '自然', type: '進化クリーチャー', race: 'アース・ドラゴン', power: '9000' }),
  katua: c('幻想妖精カチュア', 'このクリーチャーで攻撃するかわりに、タップして次の能力を使ってもよい。\n\n自分の山札を見る。その中からドラゴンを１体選び、バトルゾーンに出してもよい。その後、山札をシャッフルする。そのドラゴンは「スピードアタッカー」を得る。このターンが終わるとき、そのドラゴンを自分の墓地に置く。', { civ: '自然', race: 'スノーフェアリー', power: '3000' }),
  sasha: c('光器サーシャ', 'ドラゴン・ブロッカー(相手のドラゴンが攻撃するとき、このクリーチャーをタップして、その攻撃を阻止してよい。 その後、そのドラゴンとバトルする)\n\nドラゴンとバトルするとき、このクリーチャーのパワーは+6000される。\n\nW(ダブル)・ブレイカー', { civ: '光', race: 'メカ・デル・ソル', power: '9500' }),
  grappler: c('アクア・グラップラー', 'このクリーチャーが攻撃するとき、バトルゾーンにある自分の他のタップされたクリーチャー１体につき１枚、カードを引いてもよい。', { civ: '水', race: 'リキッド・ピープル', power: '3000' }),
  scream: c('恐怖の影スクリーム・アサシン', 'このクリーチャーがバトルゾーンにある間、自分のドラゴンまたはドラゴノイドがバトルゾーンに出たとき、バトルゾーンにあるパワーの一番小さいクリーチャーを１体選び、持ち主の墓地に置く。', { race: 'ゴースト', power: '4000' }),
  legend: spell('レジェンド・アタッカー', 'このターンが終わるまで、バトルゾーンにある自分のドラゴノイドはすべてドラゴンになり、パワーが+4000され、「W(ダブル)・ブレイカー」を得る。', { civ: '火' }),
  laricius: c('ラリシウス', 'このクリーチャーが攻撃するとき、相手の山札の上から１枚目と手札を見てもよい。', { civ: '水', race: 'シー・ハッカー', power: '4000' }),
  ryubu: c('竜舞の化身', 'このクリーチャーがバトルゾーンから自分の墓地に置かれるとき、自分のマナゾーンにドラゴンが１体でもあれば、このクリーチャーを墓地に置くかわりに自分のマナゾーンに置く。その後、自分のマナゾーンからドラゴンを１体、自分の手札に戻す。', { civ: '自然', race: 'ミステリー・トーテム', power: '1000' }),
  marsha: c('光器マーシャ', 'ドラゴンは、このクリーチャーを攻撃できない。', { civ: '光', race: 'メカ・デル・ソル', power: '5000' }),
  solgala: c('日輪の守護者ソル・ガーラ', 'ブロッカー\n\n誰かが呪文を唱えた場合、そのターンが終わるまで、このクリーチャーのパワーは+3000される。(呪文の効果を行ってからクリーチャーのパワーを増やす)', { civ: '光', race: 'ガーディアン', power: '1000' }),
  solarC: spell('ソーラー・チャージャー', 'バトルゾーンにある自分のクリーチャーを２体まで選ぶ。このターンの終わりに、そのクリーチャーをアンタップしてもよい。\n\nチャージャー(この呪文を唱えた後、墓地に置くかわりに自分のマナゾーンに置く)', { civ: '光' }),
  hinata: c('日向草', 'ターボラッシュ(自分の他のクリーチャーがシールドをブレイクした後、そのターンが終わるまで、このクリーチャーは次の能力を得る)\n\nこのクリーチャーが相手プレイヤーを攻撃してブロックされなかったとき、バトルゾーンにある、日向草以外の自分のクリーチャーをすべてアンタップする。', { civ: '光', race: 'スターライト・ツリー', power: '3000' }),
  ultimo: c('肉弾兵ウルティモ', 'ターボラッシュ(自分の他のクリーチャーがシールドをブレイクしたあと、そのターンが終わるまで、このクリーチャーは次の能力を得る)\n\nこのクリーチャーはタップされていないクリーチャーを攻撃でき、「パワーアタッカー+4000」を得る。', { civ: '火', race: 'ドラゴノイド', power: '2000' }),
  illusion: c('イリュージョン・フィッシュ', 'ターボラッシュ(自分の他のクリーチャーがシールドをブレイクしたあと、そのターンが終わるまで、このクリーチャーは次の能力を得る)\n\nこのクリーチャーはブロックされない。', { civ: '水', race: 'ゲル・フィッシュ', power: '3000' }),
  gachak: c('機怪人形ガチャック', 'ターボラッシュ(自分の他のクリーチャーがシールドをブレイクした後、そのターンが終わるまで、このクリーチャーは次の能力を得る)\n\nこのクリーチャーが相手プレイヤーを攻撃してブロックされなかったとき、バトルゾーンにあるクリーチャーを１体選び、持ち主の墓地に置いてもよい。', { race: 'デスパペット', power: '2000' }),
  // DM-09
  petrova: c('光器ペトローバ', 'このクリーチャーがバトルゾーンに出たとき、メカ・デル・ソル以外の種族を１つ選ぶ。バトルゾーンにある、その種族のクリーチャーのパワーは+4000される。\n\nこのクリーチャーがバトルゾーンにある間、相手がクリーチャーを選ぶとき、光器ペトローバを選ぶことはできない。', { civ: '光', race: 'メカ・デル・ソル', power: '3500' }),
  aquaMaster: c('アクア・マスター', 'このクリーチャーが相手プレイヤーを攻撃してブロックされなかったとき、相手のシールドを１枚選び、表向きにしてプレイする。', { civ: '水', race: 'リキッド・ピープル', power: '4000' }),
  grena: c('守護聖天グレナ・ビューレ', '進化-自分のガーディアン１体の上に置く。\n\nW・ブレイカー\n\nこのクリーチャーがバトルゾーンにある間、相手が「S・トリガー」を使ったとき、自分の山札の上から１枚目を裏向きのまま自分のシールドに加えてもよい。', { civ: '光', type: '進化クリーチャー', race: 'ガーディアン', power: '8500' }),
  sprite: c('マーチング・スプライト', 'このクリーチャーがバトルゾーンにある間、自分の他の「サイバー」と付く種族がバトルゾーンに出たとき、カードを１枚引いてもよい。', { civ: '水', race: 'サイバー・ウイルス', power: '2000' }),
  kobu: c('鼓舞の化身', 'このクリーチャーがバトルゾーンにある間、自分の他のクリーチャーがバトルゾーンに出るたび、このターンの終わりまで、バトルゾーンにあるビーストフォークのパワーは+2000され、「W・ブレイカー」を得る。', { civ: '自然', race: 'ミステリー・トーテム', power: '4000' }),
  mihail: c('天光の精霊ミハイル', 'このクリーチャーがバトルゾーンにある間、他のクリーチャーがバトルゾーンから墓地に置かれるとき、そのクリーチャーは墓地に置かれるかわりにバトルゾーンにとどまる。', { civ: '光', race: 'エンジェル・コマンド', power: '4000' }),
  marol: c('エンペラー・マロル', '進化-自分のサイバーロード１体の上に置く。\n\nこのクリーチャーがバトルゾーンにある間、自分の他のクリーチャーがバトルゾーンに出たとき、このクリーチャーを自分の手札に戻す。\n\nこのクリーチャーがブロックされたとき、バトルは行われない。ブロックしたクリーチャーを持ち主の手札に戻す。', { civ: '水', type: '進化クリーチャー', race: 'サイバーロード', power: '5000' }),
  tagia: c('崩壊の影デス・タギア', 'このクリーチャーがバトルゾーンにある間、相手は呪文を唱えたとき、自分自身の手札を１枚選び、持ち主の墓地に置く。その後、相手は自分自身のマナゾーンからカードを１枚選び、持ち主の墓地に置く。', { race: 'ゴースト', power: '1000' }),
  lost: spell('ロスト・チャージャー', '自分または相手の山札を見る。その中からカードを１枚選び、持ち主の墓地に置いてもよい。その後、そのカードの持ち主は山札をシャッフルする。\n\nチャージャー(この呪文を唱えた後、墓地に置くかわりに自分のマナゾーンに置く)'),
  tiger: c('大勇者「猛虎の怒り」', '進化-自分のビーストフォーク１体の上に置く。\n\nこのクリーチャーが攻撃するとき、相手の「ブロッカー」を持つクリーチャーを１体選んでもよい。このターン、そのクリーチャーは、可能であればこのクリーチャーの攻撃をブロックし、このクリーチャーは他のクリーチャーにブロックされない。\n\nこのクリーチャーがブロックされたとき、このターンの終わりまで、このクリーチャーのパワーは+3000される。', { civ: '自然', type: '進化クリーチャー', race: 'ビーストフォーク', power: '5000' }),
  fusion: spell('クリスタル・フュージョン', '自分のマナゾーンにあるカードと同じ枚数のカードを、自分の山札の上から取り、自分のマナゾーンにタップして置く。', { civ: '自然' }),
  noir: c('月虹の守護者アール・ノアール', 'このクリーチャーで攻撃するかわりに、タップして次の能力を使ってもよい。\n\n種族を１つ選ぶ。このターンの終わりに、バトルゾーンにあるその種族のクリーチャーをすべてアンタップする。', { civ: '光', race: 'ガーディアン', power: '5500' }),
  sentinel: spell('センチネル・ガード', 'S・トリガー\n\n種族を１つ選ぶ。次の自分のターンが始まるまで、バトルゾーンにあるその種族のクリーチャーはすべて「ブロッカー」を得る。', { civ: '光' }),
  pokira: c('ポキラ', 'このクリーチャーで攻撃するかわりに、タップして次の能力を使ってもよい。\n\n種族を１つ選ぶ。このターン、その種族のクリーチャーがバトルゾーンから自分の墓地に置かれるとき、墓地に置くかわりに自分の手札に戻す。', { civ: '水', race: 'サイバーロード', power: '3000' }),
  venom: c('毒牙虫ベノム・ワーム', 'このクリーチャーで攻撃するかわりに、タップして次の能力を使ってもよい。\n\n種族を１つ選ぶ。このターンが終わるまで、その種族のクリーチャーは「スレイヤー」を得る。(「スレイヤー」を持つクリーチャーとバトルした相手クリーチャーは、勝っても持ち主の墓地に置かれる)', { race: 'パラサイトワーム', power: '1000' }),
  drain: spell('生命剥奪', '相手は、バトルゾーンにある自分自身のクリーチャー１体か、自分自身のシールドを１枚選び、それを持ち主の墓地に置く。ただし、その「S・トリガー」は使えない。'),
  kuuza: c('鳥神兵クウザ', 'このクリーチャーは、クリーチャーを攻撃するときブロックされない。\n\nパワーアタッカー+3000(攻撃中、このクリーチャーのパワーは+3000される)', { civ: '火', race: 'アーマロイド', power: '1000' }),
  jijo: c('ジージョのトンカチ', 'このクリーチャーで攻撃するかわりに、タップして次の能力を使ってもよい。\n\n種族を１つ選ぶ。このターン、その種族のクリーチャーは、可能であれば攻撃し、「パワーアタッカー+4000」を得る。', { civ: '火', race: 'ゼノパーツ', power: '2000' }),
  mugen: spell('無限掌', 'バトルゾーンにある自分のクリーチャーを１体選ぶ。このターン、そのクリーチャーがバトルに勝ったとき、バトルの後でアンタップする。', { civ: '火' }),
  kairyu: c('双光の使徒カリュート', 'このクリーチャーがバトルゾーンから自分の墓地に置かれるとき、バトルゾーンに双光の使徒カリュートが他に１体でもあれば、このクリーチャーを墓地に置くかわりに自分の手札に戻す。', { civ: '光', race: 'イニシエート', power: '1000' }),
  scout: c('スカウト・クラスター', 'ブロッカー\n\nこのクリーチャーがバトルゾーンにある間、自分の他のクリーチャーがバトルゾーンに出たとき、このクリーチャーをバトルゾーンから自分の手札に戻す。', { civ: '水', race: 'サイバー・クラスター', power: '4000' }),
  carnival: spell('ゾンビ・カーニバル', 'S・トリガー(この呪文をシールドゾーンから手札に加えるとき、コストを支払わずにすぐ唱えてよい)\n\n種族を１つ選ぶ。自分の墓地から、その種族のクリーチャーを３体まで選び、自分の手札に加える。'),
  greed: spell('強欲の開拓', '種族を１つ選ぶ。その種族のクリーチャーを自分の手札から好きな枚数選び、自分のマナゾーンに置いてもよい。', { civ: '自然' }),
  jagal: c('紅神龍ジャガルザー', 'W(ダブル)・ブレイカー\n\nターボラッシュ(自分の他のクリーチャーがシールドをブレイクしたあと、そのターンが終わるまで、このクリーチャーは次の能力を得る)\n\nこのクリーチャーがバトルゾーンにある間、バトルゾーンにある自分のクリーチャーはすべて「スピードアタッカー」を得る。(「スピードアタッカー」を持つクリーチャーは召喚酔いしない)', { civ: '火', race: 'ボルケーノ・ドラゴン', power: '6000' }),
  dragonoid: c('ドラゴノイド', [], { race: 'ドラゴノイド', civ: '火' }),
  // DM-10
  elixia: c('聖断の精霊エリクシア', 'このクリーチャーのパワーは、自分のマナゾーンにあるカードの文明１つにつき+3000される。\n\nこのクリーチャーは、パワーが6000以上の時、「W・ブレイカー」を得る。\n\nこのクリーチャーは、パワーが15000以上の時、「T・ブレイカー」を得る。', { civ: '光', race: 'エンジェル・コマンド', power: '1000' }),
  crawler: c('ハリケーン・クロウラー', 'このクリーチャーをバトルゾーンに出した時、自分の手札をすべて自分のマナゾーンに置く。その後、同じ枚数のカードを自分のマナゾーンから自分の手札に戻す。', { civ: '水', race: 'アースイーター', power: '4000' }),
  furaku: c('不落の超人', 'W・ブレイカー(このクリーチャーはシールドを２枚ブレイクする)\n\n相手のターン中、このクリーチャーがタップされていて、そのターンにまだ攻撃を受けていない場合、相手のクリーチャーは可能ならこのクリーチャーを攻撃する。', { civ: '自然', race: 'ジャイアント', power: '12000' }),
  dakma: c('緑神龍ダクマバルガロウ', 'このクリーチャーのパワーは、自分と相手のシールド１枚につき+2000される。\n\nこのクリーチャーは、パワーが6000以上の時、「W・ブレイカー」を得る。\n\nこのクリーチャーは、パワーが15000以上の時、「T・ブレイカー」を得る。', { civ: '自然', race: 'アース・ドラゴン', power: '1000' }),
  melkis: c('陽炎の守護者ブルー・メルキス', 'マナゾーンに置く時、このカードはタップして置く。\n\nこのクリーチャーが相手のシールドをブレイクする時、相手はそのシールドを手札に加えるかわりに表向きにする。それが「S・トリガー」を持つ呪文なら、自分がコストを支払わずに唱え、その後持ち主の墓地に置く。それ以外のカードであれば、持ち主の手札に加える。\n\nW・ブレイカー', { civ: '光/水', race: 'ガーディアン', power: '8500' }),
  ryud: c('光器リュドミーラ', 'このクリーチャーのパワーは、バトルゾーンにある自分の他のタップされていないクリーチャー１体につき+2000される。\n\nこのクリーチャーが破壊される時、墓地に置くかわりに自分の山札に戻す。その後、山札をシャッフルする。', { civ: '光', race: 'メカ・デル・ソル', power: '2000' }),
  gejira: c('災厄秘宝ゲジラ', 'W・ブレイカー\n\nサイレントスキル(自分のターンのはじめに、このクリーチャーがタップされていたら、アンタップするかわりに次の能力を使ってもよい)\n\nこのクリーチャーは、相手のシールドを２枚ブレイクする。', { race: 'パンドラボックス', power: '6000' }),
  tendo: c('天動の化身', 'W・ブレイカー(このクリーチャーはシールドを２枚ブレイクする)\n\nこのクリーチャーをバトルゾーンに出した時、自分のマナゾーンにあるカードをすべて自分の手札に戻し、同時に、自分の手札をすべて自分のマナゾーンにタップして置く。', { civ: '自然', race: 'ミステリー・トーテム', power: '7000' }),
  tanza: c('覚醒のタンザナイト', 'マナゾーンに置く時、このカードはタップして置く。\n\nW・ブレイカー\n\nこのクリーチャーで攻撃するかわりに、タップして次の能力を使ってもよい。\n\n自分の墓地からクリーチャーを１体選ぶ。そのクリーチャーと同じ名前のクリーチャーをすべて、自分の墓地から自分の手札に戻す。', { civ: '水/闇', race: 'スピリット・クォーツ', power: '9000' }),
  bolbal: c('無双竜機ボルバルザーク', 'マナゾーンに置く時、このカードはタップして置く。\n\nこのクリーチャーをバトルゾーンに出した時、他のパワー6000のクリーチャーをすべて破壊する。その後、このターンの後にもう一度自分のターンを行う。そのターンの終わりに、自分はゲームに負ける。\n\nスピードアタッカー(このクリーチャーは召喚酔いしない)\n\nW・ブレイカー', { civ: '火/自然', race: 'アーマード・ドラゴン/アース・ドラゴン', power: '6000' }),
  grice: c('聖天使グライス・メジキューラ', '進化-自分のイニシエート１体の上に置く。\n\n自分のシールドがブレイクされる時、自分の手札を２枚捨ててもよい。そうした場合、そのシールドはブレイクされない。', { civ: '光', type: '進化クリーチャー', race: 'イニシエート', power: '5500' }),
  isaac: c('粛清者アイザク', 'ブロッカー\n\nこのクリーチャーは、相手プレイヤーを攻撃できない。　\n\nこのクリーチャーがブロックする時、バトルゾーンにある自分のクリーチャーを１体選んでもよい。このクリーチャーのバトルの後、選んだクリーチャーをアンタップする。', { civ: '光', race: 'ソルトルーパー', power: '4000' }),
  silentM: c('サイレント・マジシャン', '自分の「サイレントスキル」を持つクリーチャーは、タップしてバトルゾーンに置かれる。　\n\n自分の「サイレントスキル」を持つクリーチャーが破壊される時、墓地に置くかわりに自分の手札に戻す。', { civ: '水', race: 'マーフォーク', power: '3000' }),
  partan: c('パルタン', '自分のサイバー・ウイルスをバトルゾーンに出した時、自分の手札を２枚まで捨ててもよい。捨てたカード１枚につきクリーチャーを１体バトルゾーンから選び、持ち主の手札に戻す。', { civ: '水', race: 'サイバーロード', power: '3000' }),
  tensei10: spell('転生プログラム', 'S・トリガー\n\nクリーチャーを１体選び、破壊する。そうした場合、そのクリーチャーの持ち主は、自分自身の山札の上から進化クリーチャーでないクリーチャーが出るまでカードを表向きにする。そのプレイヤーは、出たクリーチャーをバトルゾーンに出し、表向きにしたそれ以外のカードを持ち主の墓地に置く。', { civ: '水' }),
  gigan: c('ギガンデュラ', 'このクリーチャーをバトルゾーンに出した時、相手の手札を見る。その中から１枚選び、持ち主のマナゾーンに置いてもよい。そうした場合、相手のマナゾーンからカードを１枚選び、持ち主の手札に戻す。', { race: 'キマイラ', power: '3000' }),
  maten: spell('魔天降臨', 'S・トリガー(この呪文をシールドゾーンから手札に加える時、コストを支払わずにすぐ唱えてもよい)　\n\n各プレイヤーは自分自身のマナゾーンにあるカードをすべてそれぞれの手札に戻し、同時に、自分自身の手札をすべてタップしてそれぞれのマナゾーンに置く。'),
  burnmelt: c('バーンメルト・リザード', 'バトルゾーンにある自分の「サイレントスキル」を持つクリーチャーは、「スピードアタッカー」を得る。(「スピードアタッカー」を持つクリーチャーは召喚酔いしない)', { civ: '火', race: 'メルト・ウォリアー', power: '4000' }),
  gatsun: c('砕神兵ガッツンダー', 'このクリーチャーは、タップされていないクリーチャーを攻撃できる。　\n\nこのクリーチャーがパワー6000以上のクリーチャーを攻撃する時、そのターンの終わりまで、このクリーチャーのパワーは+9000される。', { civ: '火', race: 'アーマロイド', power: '1000' }),
  eco: c('エコロバルーン・ビートル', '自分のクリーチャーが攻撃された時、自分の手札を１枚捨ててもよい。そうした場合、そのターンの終わりまで、そのクリーチャーのパワーは+3000される。', { civ: '自然', race: 'ジャイアント・インセクト', power: '4000' }),
  dolm: c('腐敗勇騎ドルマークス', 'マナゾーンに置く時、このカードはタップして置く。\n\nこのクリーチャーをバトルゾーンに出した時、バトルゾーンにある自分のクリーチャー１体と、自分のマナゾーンからカードを１枚選び、自分の墓地に置く。その後、相手はバトルゾーンにある自分自身のクリーチャー１体と、自分自身のマナゾーンからカードを１枚選び、持ち主の墓地に置く。', { civ: '闇/火', race: 'ゴースト/ヒューマノイド', power: '4000' }),
  colos: spell('バトル・コロシアム', '各プレイヤーは、バトルゾーンにある自分自身のクリーチャーを１体ずつ選ぶ。その後、バトルゾーンにあるその他のクリーチャーをすべてタップする。', { civ: '光' }),
  messa: c('雲海の守護者メッサ・バーナ', 'ブロッカー\n\nこのクリーチャーは、相手プレイヤーを攻撃できない。\n\n相手のクリーチャーが攻撃する時、このクリーチャーは可能ならブロックする。', { civ: '光', race: 'ガーディアン', power: '5000' }),
  possest: c('ポゼスト・マフラー', '相手のターンのはじめに、相手はバトルゾーンにある自分自身の攻撃できるクリーチャーを１体選ぶ。そのクリーチャーは、可能であればそのターン攻撃する。', { race: 'ブレインジャッカー', power: '2000' }),
  wyvern: c('バトルトラップ・ワイバーン', '相手のターン中、このクリーチャーがタップされていたら、相手のクリーチャーはすべて、可能なら攻撃する。', { civ: '火', race: 'アーマード・ワイバーン', power: '3000' }),
  uret: c('不屈のウレックス', 'マナゾーンに置く時、このカードはタップして置く。\n\n相手はこのクリーチャーをタップできない。', { civ: '闇/火', race: 'スピリット・クォーツ', power: '3000' }),
  sunfist: c('無頼聖者サンフィスト', 'ブロッカー　\n\nマナゾーンに置く時、このカードはタップして置く。\n\n相手のターン中、このクリーチャーが自分の手札から捨てられる時、墓地に置くかわりにバトルゾーンに出してもよい。', { civ: '光/自然', race: 'ビーストフォーク/イニシエート', power: '3000' }),
  analyzer: c('アクア・アナライザー', 'このクリーチャーをバトルゾーンに出した時、自分の山札の上から５枚まで見て、好きな順番で山札に戻す。', { civ: '水', race: 'リキッド・ピープル', power: '2000' }),
  broken: c('憔悴の影ブロークン・ヘッド', 'このクリーチャーで攻撃するかわりに、タップして次の能力を使ってもよい。\n\n各プレイヤーは、相手の手札を１枚見ないで選び、捨てさせる。', { race: 'ゴースト', power: '1000' }),
  tajmar: c('電脳聖者タージマル', 'ブロッカー\n\nマナゾーンに置く時、このカードはタップして置く。\n\nこのクリーチャーは、相手プレイヤーを攻撃できない。\n\n火のクリーチャーとバトルする時、このクリーチャーのパワーは+4000される。', { civ: '光/水', race: 'イニシエート/リキッド・ピープル', power: '4000' }),
  milporo: c('ミルポロ', 'サイレントスキル(自分のターンのはじめに、このクリーチャーがタップされていたら、アンタップするかわりに次の能力を使ってもよい)\n\nカードを１枚引く。', { civ: '水', race: 'サイバーロード', power: '3000' }),
  six: c('ろくせん', [], { power: '6000' }),
  fire10: c('ひのこ', [], { civ: '火', power: '5000' }),
  dark6: c('やみのこ', [], { power: '5000' }),
  tapAll: spell('たっぷ', '相手のクリーチャーをすべてタップする。'),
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

/** 「種族を1つ選ぶ」で race を選ぶ */
const chooseRace = (race: string): Pick => (p) => {
  const o = (p as { options?: string[] }).options;
  return p.kind === 'chooseMode' && o?.includes(race) ? [String(o.indexOf(race))] : undefined;
};
const tap = (s: GameState, iid: string, pick?: Pick) => settle(act(s, { type: 'TAP_ABILITY', player: 0, iid }), pick);
const block = (b: string): Pick => (p) => (p.kind === 'block' ? [b] : undefined);
const endTurn = (s: GameState) => settle(act(s, { type: 'END_TURN', player: 0 }));

describe('DM-07 の古い言い回し', () => {
  it('手札を捨てなければ攻撃できない', () => {
    const s = newGame();
    const a = put(s, 0, T.kongo.id, 'battle');
    expect(hits(s, a)).toEqual([]);
    const h = put(s, 0, T.body.id, 'hand');
    put(s, 1, T.body.id, 'shield');
    expect(attack(s, a).cards[h].zone).toBe('graveyard');
  });
  it('このターン、闇のクリーチャーはバトルに勝っても破壊される', () => {
    const s0 = newGame();
    const u = put(s0, 0, T.senkan.id, 'battle');
    const [a, l] = [put(s0, 0, T.big.id, 'battle'), put(s0, 0, T.light.id, 'battle')];
    const f = put(s0, 1, T.body.id, 'battle');
    s0.cards[f].tapped = true;
    const s = tap(s0, u);
    expect([power(s, reg, a), keywords(s, reg, a).breaker, power(s, reg, l)]).toEqual([13000, 2, 2000]);
    expect(zone(attack(s, a, f), a, f)).toEqual(['graveyard', 'graveyard']);
    const e = endTurn(s);
    expect([power(e, reg, a), !!keywords(e, reg, a).suicideOnWin]).toEqual([9000, false]);
  });
  it('このターン、自然のクリーチャーがブロックされたらブレイクする', () => {
    const s0 = newGame();
    const u = put(s0, 0, T.bakuten.id, 'battle');
    const [n, d] = [put(s0, 0, T.kongo.id, 'battle'), put(s0, 0, T.body.id, 'battle')];
    put(s0, 0, T.body.id, 'hand');
    const b = put(s0, 1, T.lightBlk.id, 'battle');
    put(s0, 1, T.body.id, 'shield');
    const s = tap(s0, u);
    expect(attack(s, n, undefined, block(b)).players[1].zones.shield).toHaveLength(0);
    expect(attack(s, d, undefined, block(b)).players[1].zones.shield).toHaveLength(1);
  });
  it('手札をシールドに加え、同じ数のシールドを手札に加える', () => {
    const s0 = setup();
    const h = [1, 2, 3].map(() => put(s0, 0, T.body.id, 'hand'));
    const sh = put(s0, 0, T.big.id, 'shield');
    const s = cast(s0, T.cavalier.id, (p) => (p.candidates?.includes(sh) ? [sh, h[0]] : p.candidates?.includes(h[0]) ? h.slice(0, 2) : undefined));
    expect(zone(s, ...h, sh)).toEqual(['hand', 'shield', 'hand', 'hand']);
  });
  it('このターン、破壊されるかわりにマナゾーンに置く', () => {
    const s0 = setup();
    const a = put(s0, 0, T.body.id, 'battle');
    const s = cast(s0, T.fruit.id);
    expect(kill(structuredClone(s), a).cards[a].zone).toBe('mana');
    expect(kill(structuredClone(endTurn(s)), a).cards[a].zone).toBe('graveyard');
  });
  it('上から3枚を好きな順番で戻す', () => {
    const s0 = newGame();
    const g = put(s0, 0, T.galatia.id, 'battle');
    const [a, b, d] = [1, 2, 3].map(() => {
      const x = put(s0, 0, T.body.id, 'hand');
      new Ctx(s0, reg).moveCard(x, 'deck', { toTop: true });
      return x;
    });
    const s = tap(s0, g, (p) => (p.candidates?.includes(a) ? [b, d, a] : undefined));
    const deck = s.players[0].zones.deck;
    expect(deck.slice(-3)).toEqual([b, d, a]);
  });
  it('破壊されるかわりに手札に戻し、手札を1枚捨てる', () => {
    const s0 = newGame();
    const b = put(s0, 0, T.bandit.id, 'battle');
    const h = put(s0, 0, T.body.id, 'hand');
    const s = kill(structuredClone(s0), b, (p) => (p.candidates?.includes(h) ? [h] : undefined));
    expect(zone(s, b, h)).toEqual(['hand', 'graveyard']);
    expect(zone(kill(structuredClone(s0), b, (p) => (p.kind === 'selectCards' ? undefined : false)), b, h)).toEqual(['graveyard', 'hand']);
  });
  it('攻撃できないクリーチャーを、ブロックされずに攻撃させる', () => {
    const s0 = setup();
    const w = put(s0, 0, T.wall.id, 'battle');
    put(s0, 1, T.lightBlk.id, 'battle');
    const s = cast(s0, T.portal.id);
    expect([hits(s, w), blockersFor(s, reg, 1, w)]).toEqual([['player'], []]);
  });
  it('シールドがない間だけ、アンタップしているクリーチャーを攻撃できる', () => {
    const s = newGame();
    const a = put(s, 0, T.crater.id, 'battle');
    const f = put(s, 1, T.body.id, 'battle');
    expect(hits(structuredClone(s), a)).toContain(f);
    put(s, 0, T.body.id, 'shield');
    expect(hits(structuredClone(s), a)).not.toContain(f);
  });
});

describe('DM-08 の古い言い回し', () => {
  it('ターボラッシュ：自分の他のクリーチャーがブレイクした後だけ働く', () => {
    const s0 = newGame();
    const [i, a] = [put(s0, 0, T.illusion.id, 'battle'), put(s0, 0, T.body.id, 'battle')];
    for (let k = 0; k < 3; k++) put(s0, 1, T.body.id, 'shield');
    const on = (s: GameState) => !!keywords(s, reg, i).unblockable;
    expect(on(s0)).toBe(false);
    expect(on(attack(s0, i))).toBe(false);
    const s = attack(s0, a);
    expect(on(s)).toBe(true);
    expect(on(endTurn(s))).toBe(false);
  });
  it('相手が「S・トリガー」を使ったら引く・シールドを増やす', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.body.id, 'battle');
    put(s0, 0, T.empAqua.id, 'battle');
    put(s0, 0, T.grena.id, 'battle');
    put(s0, 1, T.st.id, 'shield');
    const s = attack(s0, a);
    expect([s.players[0].zones.hand.length, s.players[0].zones.shield.length]).toEqual([2, 1]);
    const no = attack(s0, a, undefined, (p) => (p.kind === 'confirm' && p.player === 1 ? false : undefined));
    expect([no.players[0].zones.hand.length, no.players[0].zones.shield.length]).toEqual([0, 0]);
  });
  it('S・トリガーで唱えた自分の呪文は手札に戻る', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.body.id, 'battle');
    put(s0, 1, T.viras.id, 'battle');
    const sh = put(s0, 1, T.st.id, 'shield');
    expect(attack(s0, a).cards[sh].zone).toBe('hand');
    const s1 = setup();
    put(s1, 0, T.viras.id, 'battle');
    expect(cast(s1, T.st.id).players[0].zones.graveyard).toHaveLength(1);
  });
  it('山札からドラゴンを出し、ターンの終わりに破壊する', () => {
    const s0 = newGame();
    const k = put(s0, 0, T.katua.id, 'battle');
    const d = put(s0, 0, T.viras.id, 'deck');
    const d2 = put(s0, 0, T.jagal.id, 'deck');
    const s = tap(s0, k, (p) => (p.candidates?.includes(d2) ? [d2] : undefined));
    expect([s.cards[d2].zone, hits(s, d2)]).toEqual(['battle', ['player']]);
    expect(endTurn(s).cards[d2].zone).toBe('graveyard');
    expect(s.cards[d].zone).toBe('deck');
  });
  it('ドラゴンだけをブロックでき、ドラゴンには攻撃されない', () => {
    const s = newGame();
    const [b, m] = [put(s, 1, T.sasha.id, 'battle'), put(s, 1, T.marsha.id, 'battle')];
    s.cards[m].tapped = true;
    const [dr, o] = [put(s, 0, T.jagal.id, 'battle'), put(s, 0, T.big.id, 'battle')];
    expect([blockersFor(s, reg, 1, dr), blockersFor(s, reg, 1, o)]).toEqual([[b], []]);
    expect([hits(s, dr), hits(s, o)]).toEqual([['player'], ['player', m]]);
  });
  it('ドラゴンが出たらパワーの一番小さいクリーチャーを破壊する', () => {
    const s0 = newGame();
    put(s0, 0, T.scream.id, 'battle');
    const [x, y] = [put(s0, 1, T.body.id, 'battle'), put(s0, 1, T.light.id, 'battle')];
    const c = new Ctx(structuredClone(s0), reg);
    c.s.queue.push({ kind: 'enterBattle', player: 0, iid: put(c.s, 0, T.jagal.id, 'hand') });
    c.run();
    const s = settle(c.s);
    expect(zone(s, x, y, ...s0.players[0].zones.battle)).toEqual(['battle', 'graveyard', 'battle']);
  });
  it('このターン、ドラゴノイドはドラゴンになる', () => {
    const s0 = setup();
    const a = put(s0, 0, T.dragonoid.id, 'battle');
    const s = cast(s0, T.legend.id);
    expect([def(s, reg, a).races.includes('ドラゴン'), power(s, reg, a), keywords(s, reg, a).breaker]).toEqual([true, 5000, 2]);
    expect(def(endTurn(s), reg, a).races).not.toContain('ドラゴン');
  });
  it('ドラゴンがマナにあれば、破壊されるかわりにマナに置き、ドラゴンを手札に戻す', () => {
    const s0 = newGame();
    const r = put(s0, 0, T.ryubu.id, 'battle');
    expect(kill(structuredClone(s0), r).cards[r].zone).toBe('graveyard');
    const d = put(s0, 0, T.jagal.id, 'mana');
    expect(zone(kill(structuredClone(s0), r), r, d)).toEqual(['mana', 'hand']);
  });
  it('ターンの終わりに選んだクリーチャーをアンタップする', () => {
    const s0 = setup();
    const x = [1, 2, 3].map(() => put(s0, 0, T.body.id, 'battle'));
    x.forEach((i) => (s0.cards[i].tapped = true));
    const s = endTurn(cast(s0, T.solarC.id, (p) => (p.candidates?.includes(x[0]) ? x.slice(0, 2) : undefined)));
    expect(x.map((i) => s.cards[i].tapped)).toEqual([false, false, true]);
  });
  it('誰が呪文を唱えてもパワーが上がる・タップしているクリーチャーの数だけ引く', () => {
    const s0 = setup();
    const g = put(s0, 1, T.solgala.id, 'battle');
    const before = power(s0, reg, g);
    expect(power(cast(s0, T.contract.id), reg, g)).toBe(before + 3000);
    const s1 = newGame();
    const a = put(s1, 0, T.grappler.id, 'battle');
    const [p, q] = [put(s1, 0, T.body.id, 'battle'), put(s1, 0, T.body.id, 'battle')];
    s1.cards[p].tapped = true;
    expect(q).toBeTruthy();
    expect(attack(s1, a).players[0].zones.hand).toHaveLength(1);
  });
});

describe('DM-09 の古い言い回し', () => {
  it('選んだ種族のパワーを上げる・相手に選ばれない', () => {
    const s0 = setup(8);
    const [t, l] = [put(s0, 0, T.body.id, 'battle'), put(s0, 1, T.body.id, 'battle')];
    const s = cast(s0, T.petrova.id, chooseRace('テスト'));
    const p = s.players[0].zones.battle.find((x) => s.cards[x].cardId === T.petrova.id)!;
    expect([power(s, reg, t), power(s, reg, l), power(s, reg, p)]).toEqual([7000, 7000, 3500]);
    expect(keywords(s, reg, p).untargetable).toBe(true);
  });
  it('相手のシールドを表向きにする', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.aquaMaster.id, 'battle');
    const sh = [put(s0, 1, T.body.id, 'shield'), put(s0, 1, T.body.id, 'shield')];
    const s = attack(s0, a, undefined, (p) => (p.candidates?.includes(sh[1]) ? [sh[p.candidates.includes(sh[0]) && s0.cards[sh[0]].faceUp ? 1 : 0]] : undefined));
    expect(s.cards[sh[0]].zone === 'hand' || s.cards[sh[0]].faceUp).toBe(true);
  });
  it('他のクリーチャーは敵も味方も破壊されずにとどまる', () => {
    const s0 = newGame();
    const m = put(s0, 0, T.mihail.id, 'battle');
    const [a, b] = [put(s0, 0, T.body.id, 'battle'), put(s0, 1, T.body.id, 'battle')];
    expect([a, b, m].map((x) => kill(structuredClone(s0), x).cards[x].zone)).toEqual(['battle', 'battle', 'graveyard']);
  });
  it('ブロックしたクリーチャーを手札に戻し、バトルしない', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.marol.id, 'battle');
    const b = put(s0, 1, T.tatsumaki.id, 'battle');
    expect(zone(attack(s0, a, undefined, block(b)), a, b)).toEqual(['battle', 'hand']);
  });
  it('相手が呪文を唱えたら、相手は手札とマナを1枚ずつ墓地に置く', () => {
    const s0 = setup(4);
    put(s0, 1, T.tagia.id, 'battle');
    put(s0, 0, T.big.id, 'hand');
    const seen: PlayerId[] = [];
    const s = cast(s0, T.st.id, (p) => (p.kind === 'selectCards' && seen.push(p.player), undefined));
    expect([s.players[0].zones.mana.length, s.players[0].zones.graveyard.length, seen.every((p) => p === 0)]).toEqual([3, 3, true]);
  });
  it('どちらかの山札から1枚を墓地に置く', () => {
    for (const k of ['0', '1']) {
      const s = cast(setup(), T.lost.id, (p) => (p.kind === 'chooseMode' ? [k] : undefined));
      expect(s.players.map((p) => p.zones.graveyard.length)).toEqual(k === '0' ? [1, 0] : [0, 1]);
    }
  });
  it('選んだブロッカーだけがブロックする', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.tiger.id, 'battle');
    const [x, y] = [put(s0, 1, T.lightBlk.id, 'battle'), put(s0, 1, T.darkBlk.id, 'battle')];
    const s = attack(s0, a, undefined, (p) => (p.kind === 'selectCards' && p.candidates?.includes(y) ? [y] : undefined));
    expect(s.cards[x].tapped).toBe(false);
    expect(s.cards[y].tapped || s.cards[y].zone === 'graveyard').toBe(true);
    s0.cards[y].tapped = true;
    put(s0, 1, T.body.id, 'shield');
    expect(attack(s0, a, undefined, (p) => (p.kind === 'selectCards' && p.candidates?.includes(y) ? [y] : p.kind === 'block' ? [x] : undefined)).cards[x].zone).toBe('battle');
  });
  it('マナの枚数だけ山札からタップしてマナに置く', () => {
    const s = cast(setup(8), T.fusion.id);
    expect(s.players[0].zones.mana).toHaveLength(16);
    expect(s.players[0].zones.mana.filter((x) => !s.cards[x].tapped).length).toBeLessThan(8);
  });
  it('種族を選ぶ：ターンの終わりにアンタップ・ブロッカー・手札に戻す・スレイヤー・攻撃する', () => {
    const pick = chooseRace('テスト');
    const s0 = setup();
    const [a, o] = [put(s0, 0, T.body.id, 'battle'), put(s0, 0, T.sigma.id, 'battle')];
    const u = (t: { id: string }) => put(s0, 0, t.id, 'battle');
    const [noir, pokira, venom, jijo] = [u(T.noir), u(T.pokira), u(T.venom), u(T.jijo)];
    s0.cards[a].tapped = s0.cards[o].tapped = true;
    const n = endTurn(tap(s0, noir, pick));
    expect([n.cards[a].tapped, n.cards[o].tapped]).toEqual([false, true]);
    s0.cards[a].tapped = s0.cards[o].tapped = false;
    const g = cast(s0, T.sentinel.id, pick);
    expect([!!keywords(endTurn(g), reg, a).blocker, !!keywords(endTurn(g), reg, o).blocker]).toEqual([true, false]);
    const p = tap(s0, pokira, pick);
    expect([kill(structuredClone(p), a).cards[a].zone, kill(structuredClone(p), o).cards[o].zone]).toEqual(['hand', 'graveyard']);
    const v = tap(s0, venom, pick);
    expect([!!keywords(v, reg, a).slayer, !!keywords(v, reg, o).slayer]).toEqual([true, false]);
    const j = tap(s0, jijo, pick);
    expect([keywords(j, reg, a).mustAttack, keywords(j, reg, a).powerAttacker]).toEqual([true, 4000]);
  });
  it('種族を選ぶ：墓地から回収・手札からマナへ', () => {
    const s0 = setup();
    const g = [1, 2, 3, 4].map(() => put(s0, 0, T.body.id, 'graveyard'));
    const h = [put(s0, 0, T.body.id, 'hand'), put(s0, 0, T.sigma.id, 'hand')];
    expect(zone(cast(s0, T.carnival.id, chooseRace('テスト')), ...g).filter((z) => z === 'hand')).toHaveLength(3);
    expect(zone(cast(s0, T.greed.id, chooseRace('テスト')), ...h)).toEqual(['mana', 'hand']);
  });
  it('相手がクリーチャーかシールドを自分で選んで墓地に置く（S・トリガーは使えない）', () => {
    const s0 = setup();
    const [x, sh] = [put(s0, 1, T.body.id, 'battle'), put(s0, 1, T.st.id, 'shield')];
    for (const k of [x, sh]) {
      const s = cast(s0, T.drain.id, (p) => (p.candidates?.includes(k) ? [k] : undefined));
      expect([s.cards[k].zone, s.cards[k === x ? sh : x].zone]).toEqual(['graveyard', k === x ? 'shield' : 'battle']);
    }
  });
  it('クリーチャーを攻撃する時だけブロックされない', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.kuuza.id, 'battle');
    const [b, t] = [put(s0, 1, T.lightBlk.id, 'battle'), put(s0, 1, T.body.id, 'battle')];
    s0.cards[t].tapped = true;
    const asked: string[] = [];
    const spy: Pick = (p) => (p.kind === 'block' ? (asked.push('b'), []) : undefined);
    attack(s0, a, t, spy);
    expect(asked).toEqual([]);
    attack(s0, a, undefined, spy);
    expect([asked, b.length > 0]).toEqual([['b'], true]);
  });
  it('バトルに勝ったらアンタップする（選んだクリーチャーだけ）', () => {
    const s0 = setup();
    const [a, c] = [put(s0, 0, T.big.id, 'battle'), put(s0, 0, T.big.id, 'battle')];
    const f = [put(s0, 1, T.body.id, 'battle'), put(s0, 1, T.body.id, 'battle')];
    f.forEach((x) => (s0.cards[x].tapped = true));
    let s = cast(s0, T.mugen.id, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    s = attack(attack(s, a, f[0]), c, f[1]);
    expect([s.cards[a].tapped, s.cards[c].tapped]).toEqual([false, true]);
  });
  it('同じ名前がもう1体いれば、破壊されるかわりに手札に戻る', () => {
    const s0 = newGame();
    const a = put(s0, 0, T.kairyu.id, 'battle');
    expect(kill(structuredClone(s0), a).cards[a].zone).toBe('graveyard');
    put(s0, 0, T.kairyu.id, 'battle');
    expect(kill(structuredClone(s0), a).cards[a].zone).toBe('hand');
  });
  it('他のクリーチャーが出たら：自分を手札に戻す・サイバーなら引く・ビーストフォークを強化する', () => {
    const s0 = setup();
    const [sc, bf] = [put(s0, 0, T.scout.id, 'battle'), put(s0, 0, T.tiger.id, 'battle')];
    put(s0, 0, T.sprite.id, 'battle');
    put(s0, 0, T.kobu.id, 'battle');
    const before = power(s0, reg, bf);
    const s = cast(structuredClone(s0), T.body.id);
    expect([s.cards[sc].zone, power(s, reg, bf), s.players[0].zones.hand.length]).toEqual(['hand', before + 2000, 1]);
    expect(cast(structuredClone(s0), T.sprite.id).players[0].zones.hand).toHaveLength(2);
    expect(cast(setup(), T.sprite.id).players[0].zones.hand).toHaveLength(0);
  });
});

/** 手札から、コストを支払わずにバトルゾーンに出す */
const enter = (s: GameState, id: string, pick?: Pick) => {
  const x = new Ctx(structuredClone(s), reg);
  x.s.queue.push({ kind: 'enterBattle', player: 0, iid: put(x.s, 0, id, 'hand') });
  x.run();
  return settle(x.s, pick);
};
/** 相手のターンにして、相手のクリーチャーで攻撃する */
const foeTurn = (s: GameState) => endTurn(s);
const foeAttack = (s: GameState, iid: string, target?: string, pick?: Pick) =>
  settle(act(s, { type: 'ATTACK', player: 1, attacker: iid, target: target ? { kind: 'creature', iid: target } : { kind: 'player' } }), pick);
const foeHits = (s: GameState, iid: string) => attackTargets(s, reg, 1, iid).map((t) => (t.kind === 'player' ? 'player' : t.iid));

describe('DM-10 の古い言い回し', () => {
  it('マナゾーンの文明・タップしているカード・シールドの数でパワーが変わる', () => {
    const s = newGame();
    const [e, d] = [put(s, 0, T.elixia.id, 'battle'), put(s, 0, T.dakma.id, 'battle')];
    const [e0, d0] = [power(s, reg, e), power(s, reg, d)];
    put(s, 0, T.body.id, 'mana');
    put(s, 0, T.body.id, 'mana');
    put(s, 0, T.light.id, 'mana');
    put(s, 0, T.body.id, 'shield');
    put(s, 1, T.body.id, 'shield');
    expect([power(s, reg, e) - e0, power(s, reg, d) - d0]).toEqual([6000, 4000]);
  });
  it('手札をすべてマナに置き、同じ数をマナから手札に戻す', () => {
    const s0 = setup(6);
    const h = [put(s0, 0, T.big.id, 'hand'), put(s0, 0, T.big.id, 'hand')];
    const s = cast(s0, T.crawler.id);
    expect([s.players[0].zones.hand.length, s.players[0].zones.mana.length, h.length]).toEqual([2, 6, 2]);
  });
  it('手札とマナゾーンのカードを同時に入れ替える', () => {
    const s0 = setup(7);
    const m = [...s0.players[0].zones.mana];
    const h = put(s0, 0, T.big.id, 'hand');
    const f = [put(s0, 1, T.big.id, 'hand'), put(s0, 1, T.big.id, 'mana')];
    const s = cast(structuredClone(s0), T.maten.id);
    expect([...zone(s, h, ...f), s.cards[h].tapped, s.players[0].zones.hand.sort()]).toEqual(['mana', 'mana', 'hand', true, m.sort()]);
    const t = cast(structuredClone(s0), T.tendo.id);
    expect(zone(t, h, ...f)).toEqual(['mana', 'hand', 'mana']);
  });
  it('このターンまだ攻撃されていない間だけ、相手はこのクリーチャーを攻撃する', () => {
    let s = newGame();
    const f = put(s, 0, T.furaku.id, 'battle');
    const [a, b] = [put(s, 1, T.light.id, 'battle'), put(s, 1, T.light.id, 'battle')];
    s.cards[f].tapped = true;
    s = foeTurn(s);
    s.cards[f].tapped = true;
    expect(foeHits(s, a)).toEqual([f]);
    s = foeAttack(s, a, f);
    expect(foeHits(s, b)).toContain('player');
  });
  it('ブレイクしたS・トリガー呪文を、自分が唱える', () => {
    const s0 = newGame();
    const m = put(s0, 0, T.melkis.id, 'battle');
    const [st, x] = [put(s0, 1, T.st.id, 'shield'), put(s0, 1, T.body.id, 'shield')];
    const s = attack(s0, m);
    expect([...zone(s, st, x), s.players[0].zones.hand.length, s.players[1].zones.hand.length]).toEqual(['graveyard', 'hand', 1, 1]);
  });
  it('破壊されると山札に戻る', () => {
    const s0 = newGame();
    const r = put(s0, 0, T.ryud.id, 'battle');
    expect(kill(s0, r).cards[r].zone).toBe('deck');
  });
  it('サイレントスキル：アンタップするかわりにブレイクする・引く', () => {
    let s = newGame();
    const [g, m] = [put(s, 0, T.gejira.id, 'battle'), put(s, 0, T.milporo.id, 'battle')];
    for (let i = 0; i < 3; i++) put(s, 1, T.body.id, 'shield');
    s.cards[g].tapped = s.cards[m].tapped = true;
    s = settle(act(foeTurn(s), { type: 'END_TURN', player: 1 }));
    expect([s.players[1].zones.shield.length, s.cards[g].tapped, s.cards[m].tapped, s.players[0].zones.hand.length]).toEqual([1, true, true, 2]);
  });
  it('サイレントスキルを持つクリーチャーだけ、タップして出て、手札に戻り、すぐ攻撃できる', () => {
    const s0 = setup(4);
    put(s0, 0, T.silentM.id, 'battle');
    put(s0, 0, T.burnmelt.id, 'battle');
    const s = cast(s0, T.milporo.id);
    const m = s.players[0].zones.battle.find((x) => s.cards[x].cardId === T.milporo.id)!;
    expect([s.cards[m].tapped, !!keywords(s, reg, m).speedAttacker, kill(structuredClone(s), m).cards[m].zone]).toEqual([true, true, 'hand']);
    const t = cast(setup(4), T.body.id);
    expect(t.players[0].zones.battle.every((x) => !t.cards[x].tapped)).toBe(true);
    const u = put(s0, 1, T.milporo.id, 'battle');
    expect(kill(structuredClone(s0), u).cards[u].zone).toBe('graveyard');
  });
  it('墓地の同じ名前のクリーチャーをすべて手札に戻す', () => {
    const s0 = newGame();
    const t = put(s0, 0, T.tanza.id, 'battle');
    const g = [T.body, T.body, T.light].map((x) => put(s0, 0, x.id, 'graveyard'));
    const s = tap(s0, t, (p) => (p.candidates?.includes(g[0]) ? [g[0]] : undefined));
    expect(zone(s, ...g)).toEqual(['hand', 'hand', 'graveyard']);
  });
  it('ボルバルザーク：パワー6000を破壊し、追加ターンの終わりに負ける', () => {
    const s0 = setup(7);
    const [six, b] = [put(s0, 1, T.six.id, 'battle'), put(s0, 1, T.body.id, 'battle')];
    const s = enter(s0, T.bolbal.id);
    expect(zone(s, six, b)).toEqual(['graveyard', 'battle']);
    const t = endTurn(s);
    expect([t.activePlayer, t.winner ?? null]).toEqual([0, null]);
    expect(endTurn(t).winner).toBe(1);
  });
  it('手札を2枚捨てるごとにシールド1つを守る', () => {
    let s = newGame();
    put(s, 0, T.grice.id, 'battle');
    const sh = put(s, 0, T.body.id, 'shield');
    const h = [put(s, 0, T.body.id, 'hand'), put(s, 0, T.body.id, 'hand')];
    const a = put(s, 1, T.body.id, 'battle');
    s = foeTurn(s);
    expect(zone(foeAttack(structuredClone(s), a), sh, ...h)).toEqual(['shield', 'graveyard', 'graveyard']);
    expect(zone(foeAttack(structuredClone(s), a, undefined, (p) => (p.kind === 'selectCards' && p.candidates?.includes(h[0]) ? [h[0]] : undefined)), sh, ...h)).toEqual(['hand', 'hand', 'hand']);
  });
  it('ブロックしたバトルの後、選んだクリーチャーをアンタップする', () => {
    let s = newGame();
    const [i, b] = [put(s, 0, T.isaac.id, 'battle'), put(s, 0, T.body.id, 'battle')];
    const a = put(s, 1, T.light.id, 'battle');
    s = foeTurn(s);
    s.cards[b].tapped = true;
    s = foeAttack(s, a, undefined, (p) => (p.kind === 'block' ? [i] : p.candidates?.includes(b) ? [b] : undefined));
    expect(s.cards[b].tapped).toBe(false);
  });
  it('捨てた枚数だけクリーチャーを手札に戻す', () => {
    const s0 = setup();
    put(s0, 0, T.partan.id, 'battle');
    const h = [put(s0, 0, T.big.id, 'hand'), put(s0, 0, T.big.id, 'hand')];
    const f = [1, 2, 3].map(() => put(s0, 1, T.body.id, 'battle'));
    const s = cast(s0, T.sprite.id, (p) => (p.candidates?.includes(f[0]) ? f.slice(0, 2) : undefined));
    expect(zone(s, ...h, ...f)).toEqual(['graveyard', 'graveyard', 'hand', 'hand', 'battle']);
  });
  it('破壊したクリーチャーの持ち主が、山札から次のクリーチャーを出す', () => {
    const s0 = setup();
    const x = put(s0, 1, T.big.id, 'battle');
    const [k, sp] = [put(s0, 1, T.light.id, 'hand'), put(s0, 1, T.st.id, 'hand')];
    for (const y of [k, sp]) new Ctx(s0, reg).moveCard(y, 'deck', { toTop: true });
    const s = cast(s0, T.tensei10.id, (p) => (p.candidates?.includes(x) ? [x] : undefined));
    expect(zone(s, x, sp, k)).toEqual(['graveyard', 'graveyard', 'battle']);
    expect(cast(setup(), T.tensei10.id).players[0].zones.graveyard).toHaveLength(1);
  });
  it('相手の手札とマナを1枚入れ替える', () => {
    const s0 = setup(5);
    const [h, m] = [put(s0, 1, T.big.id, 'hand'), put(s0, 1, T.body.id, 'mana')];
    const s = cast(s0, T.gigan.id, (p) => (p.candidates?.includes(h) && !p.candidates.includes(m) ? [h] : p.candidates?.includes(m) ? [m] : undefined));
    expect(zone(s, h, m)).toEqual(['mana', 'hand']);
    const n = cast(setup(5), T.gigan.id);
    expect(n.pending).toBeFalsy();
  });
  it('パワー6000以上を攻撃する時だけ+9000', () => {
    const s0 = newGame();
    const g = put(s0, 0, T.gatsun.id, 'battle');
    const [b, w] = [put(s0, 1, T.big.id, 'battle'), put(s0, 1, T.body.id, 'battle')];
    const p0 = power(s0, reg, g);
    expect(power(attack(s0, g, b), reg, g)).toBe(p0 + 9000);
    expect(power(attack(s0, g, w), reg, g)).toBe(p0);
  });
  it('自分のクリーチャーが攻撃されたら、手札を捨てて強化する', () => {
    let s = newGame();
    put(s, 0, T.eco.id, 'battle');
    const [b, h] = [put(s, 0, T.body.id, 'battle'), put(s, 0, T.body.id, 'hand')];
    const a = put(s, 1, T.lightBlk.id, 'battle');
    s = foeTurn(s);
    s.cards[b].tapped = true;
    expect(zone(foeAttack(structuredClone(s), a, b), b, a, h)).toEqual(['battle', 'graveyard', 'graveyard']);
    expect(zone(foeAttack(structuredClone(s), a, b, (p) => (p.kind === 'confirm' ? false : undefined)), b, a, h)).toEqual(['graveyard', 'battle', 'hand']);
  });
  it('お互いにクリーチャーとマナを1つずつ失う', () => {
    const s0 = setup(6);
    put(s0, 0, T.body.id, 'battle');
    const [x, m] = [put(s0, 1, T.body.id, 'battle'), put(s0, 1, T.body.id, 'mana')];
    const s = enter(s0, T.dolm.id);
    expect([...zone(s, x, m), s.players[0].zones.battle.length, s.players[0].zones.mana.length]).toEqual(['graveyard', 'graveyard', 1, 5]);
  });
  it('1体ずつ選び、残りをすべてタップする', () => {
    const s0 = setup();
    const mine = [1, 2, 3].map(() => put(s0, 0, T.body.id, 'battle'));
    const his = [1, 2].map(() => put(s0, 1, T.body.id, 'battle'));
    const s = cast(s0, T.colos.id, (p) => (p.candidates?.includes(mine[1]) ? [mine[1]] : p.candidates?.includes(his[1]) ? [his[1]] : undefined));
    expect([...mine, ...his].map((x) => s.cards[x].tapped)).toEqual([true, false, true, true, false]);
  });
  it('可能ならブロックする・相手にタップされない', () => {
    let s = newGame();
    const m = put(s, 0, T.messa.id, 'battle');
    const a = put(s, 1, T.light.id, 'battle');
    s = foeAttack(foeTurn(s), a);
    expect(s.cards[m].tapped || s.cards[m].zone === 'graveyard').toBe(true);
    const s1 = setup();
    const [u, b] = [put(s1, 1, T.uret.id, 'battle'), put(s1, 1, T.body.id, 'battle')];
    const t = cast(s1, T.tapAll.id);
    expect([t.cards[u].tapped, t.cards[b].tapped]).toEqual([false, true]);
  });
  it('相手に攻撃させる', () => {
    let s = newGame();
    const w = put(s, 0, T.wyvern.id, 'battle');
    const [x, y] = [put(s, 1, T.body.id, 'battle'), put(s, 1, T.body.id, 'battle')];
    const on = (g: GameState) => [x, y].map((i) => !!keywords(g, reg, i).mustAttack);
    s = foeTurn(s);
    expect(on(s)).toEqual([false, false]);
    s.cards[w].tapped = true;
    expect(on(s)).toEqual([true, true]);
    const p = newGame();
    put(p, 0, T.possest.id, 'battle');
    const [q, r] = [put(p, 1, T.body.id, 'battle'), put(p, 1, T.body.id, 'battle')];
    const t = settle(act(p, { type: 'END_TURN', player: 0 }), (k) => (k.candidates?.includes(r) ? [r] : undefined));
    expect([q, r].map((i) => !!keywords(t, reg, i).mustAttack)).toEqual([false, true]);
  });
  it('相手のターンに捨てられたら場に出る・お互いに手札を捨てる', () => {
    const s0 = setup();
    const [sf, h] = [put(s0, 1, T.sunfist.id, 'hand'), put(s0, 0, T.big.id, 'hand')];
    const b = put(s0, 0, T.broken.id, 'battle');
    const s = tap(s0, b);
    expect(zone(s, sf, h)).toEqual(['battle', 'graveyard']);
  });
  it('山札の上から5枚を並べ替える', () => {
    const s0 = setup(6);
    let top: string[] = [];
    const s = cast(s0, T.analyzer.id, (p) => (p.candidates?.length === 5 ? (top = [...p.candidates].reverse()) : undefined));
    expect(s.players[0].zones.deck.slice(-5)).toEqual(top);
  });
  it('火のクリーチャーとバトルする時だけパワーが上がる・攻撃中のマナ', () => {
    let s = newGame();
    const j = put(s, 0, T.tajmar.id, 'battle');
    const [f, d] = [put(s, 1, T.fire10.id, 'battle'), put(s, 1, T.dark6.id, 'battle')];
    s = foeTurn(s);
    s.cards[j].tapped = true;
    expect(zone(foeAttack(structuredClone(s), f, j), f, j)).toEqual(['graveyard', 'battle']);
    expect(zone(foeAttack(structuredClone(s), d, j), d, j)).toEqual(['battle', 'graveyard']);
  });
});
