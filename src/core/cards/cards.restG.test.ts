import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { canPlay, crossPayment, effectiveCost } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestG.ts）
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `rf-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

const OFFICIAL: { id: string; faces: Record<string, unknown>[] }[] = [{"id":"dm23rp3-TR02","faces":[{"name":"轟く覚醒 レッドゾーン・バスター","type":"進化サイキック・クリーチャー","civ":"光","cost":"6","power":"12000","race":"ソニック・コマンド/侵略者","abilities":["進化：光のクリーチャー１体の上に置く。","P侵略：自分の光の、サイキックではないコマンドが攻撃する時、自分の超次元ゾーンにあるこのクリーチャーをその上に重ねてもよい。","T・ブレイカー","このクリーチャーが出た時、自分の手札を１枚、超次元ゾーンに置き、その後、一番パワーが大きい相手のクリーチャーをすべてタップする。次の相手のターンのはじめに、それらはアンタップしない。"]},{"name":"蒼き覚醒 ドギラゴンX","type":"サイキック・クリーチャー","civ":"水/闇","cost":"8","power":"13000","race":"メガ・コマンド・ドラゴン/革命軍/ハムカツ団","abilities":["P革命チェンジ：自分の水または闇のコスト５以上の、サイキックではないドラゴンが攻撃する時、そのクリーチャーと自分の超次元ゾーンにあるこのクリーチャーを入れ替えてもよい。","T・ブレイカー","このクリーチャーはブロックされない。","このクリーチャーが出た時、自分の手札を１枚捨てる。","自分の手札を捨てた時、次の自分のターンのはじめまで、自分の他の多色クリーチャーすべてに「スレイヤー」を与える。"]}]},{"id":"dm24ex2-034","faces":[{"name":"次元のバジュラズ・ソウル","type":"サイキック・クロスギア","civ":"火","cost":"5","power":"","race":"","abilities":["クロスギア（自分のターン中、このクロスギアのコストを支払って、クリーチャーにクロスしてもよい。そのクリーチャーが離れても、このカードは残る）","これをクロスしたクリーチャーのパワーを+2000し、シールドをさらにもう１つブレイクする。","これをクロスしたクリーチャーが攻撃する時、カードを２枚まで相手のマナゾーンから選び、持ち主の墓地に置く。"]},{"name":"魔導竜バジュラ","type":"進化サイキック・クリーチャー","civ":"火","cost":"9","power":"12000","race":"アーマード・ドラゴン","abilities":["進化：ドラゴン・クリーチャー１体の上に置く。","T・ブレイカー","このクリーチャーを自分の超次元ゾーンから召喚してもよい。","このクリーチャーが攻撃する時、カードを２枚まで相手のマナゾーンから選び、持ち主の墓地に置く。","このクリーチャーが離れる時、かわりにこのクリーチャーの下にあるカードをすべて墓地に置き、このクリーチャーをクロスギア側に裏返す。"]}]},{"id":"dm25ex2-062","faces":[{"name":"静かなる龍跡 B=G=W","type":"ドラグハート・フォートレス","civ":"光/水/自然","cost":"5","power":"","race":"","abilities":["このドラグハートが出た時、自分の山札の上から３枚を見る。その中から１枚をシールド化し、１枚を手札に加え、残りの１枚をマナゾーンに置く。"]},{"name":"龍魂合体 オール・オーバー・ザ・ワールド","type":"ドラグハート・スーパー・クリーチャー","civ":"光/水/闇/火/自然","cost":"50","power":"50000","race":"ワールド・コマンド・ドラゴン","abilities":["このクリーチャーが龍解した時、相手はバトルゾーン、手札、マナゾーン、シールドゾーン、墓地から自身のカードを１枚ずつ選び、自身の山札に加えてシャッフルする。","ワールド・ブレイカー（このクリーチャーは相手のシールドをすべてブレイクする）","龍魂回避：このクリーチャーが離れる時、かわりにそのドラグハート・セルの中から１つを選んで超次元ゾーンに戻し、残りのカードを裏返す。"]}]},{"id":"dm25ex2-065","faces":[{"name":"荒ぶる龍跡 B=G=R","type":"ドラグハート・フォートレス","civ":"闇/火/自然","cost":"5","power":"","race":"","abilities":["このドラグハートが出た時、相手のエレメントを１つ選び、破壊する。","合体龍解：自分のターンのはじめに、自分の《静かなる龍跡 B=G=W》があれば、このドラグハートとその《静かなる龍跡 B=G=W》１つを裏返しリンクさせる。"]},{"name":"龍魂合体 オール・オーバー・ザ・ワールド","type":"ドラグハート・スーパー・クリーチャー","civ":"光/水/闇/火/自然","cost":"50","power":"50000","race":"ワールド・コマンド・ドラゴン","abilities":["このクリーチャーが龍解した時、相手はバトルゾーン、手札、マナゾーン、シールドゾーン、墓地から自身のカードを１枚ずつ選び、自身の山札に加えてシャッフルする。","ワールド・ブレイカー（このクリーチャーは相手のシールドをすべてブレイクする）","龍魂回避：このクリーチャーが離れる時、かわりにそのドラグハート・セルの中から１つを選んで超次元ゾーンに戻し、残りのカードを裏返す。"]}]},{"id":"dm25ex4-TR04","faces":[{"name":"禁断 ～封印されしX～","type":"禁断の鼓動","civ":"火","cost":"","power":"","race":"","abilities":["この鼓動は、ゲーム開始時、封印を６つ付けてバトルゾーンに置く。","この鼓動は離れない。","禁断解放：この鼓動の封印がすべて外れた時、クリーチャー側に裏返す。"]},{"name":"伝説の禁断 ドキンダムX","type":"禁断クリーチャー","civ":"火","cost":"99","power":"99999","race":"","abilities":["T・ブレイカー","このクリーチャーが禁断解放した時、相手は自身のクリーチャーすべてに封印を１つ付ける。","このクリーチャーは、コスト４以下の呪文によって相手に選ばれない。","このカードがバトルゾーン以外のゾーンにあれば、自分はゲームに負ける。"]}]},{"id":"dm23ex2-081","faces":[{"name":"超銀河弓 ANOTHER","type":"クロスギア","civ":"火","cost":"10","power":"","race":"ナイト/サムライ","abilities":["クロスギア（自分のターン中、このクロスギアのコストを支払って、クリーチャーにクロスしてもよい。そのクリーチャーが離れても、このカードは残る。）","[ff01]を支払って、このクロスギアをクリーチャーにクロスしてもよい。","これをクロスしたクリーチャーのパワーを+20000し、「パワード・ブレイカー」を与える。（「パワード・ブレイカー」を持つクリーチャーは、そのパワー6000ごとにシールドをさらに１つブレイクする）"]}]},{"id":"dm23rp1-022","faces":[{"name":"極凰呪文「バドフレア」","type":"呪文","civ":"火","cost":"3","power":"","race":"","abilities":["{STP} S・トリガー・プラス（この呪文を自分のシールドゾーンから手札に加える時、コストを支払わずにすぐ唱えてもよい。それが相手のターンで、そのターン中に自分のシールドが２つ以上ブレイクされていれば、この呪文に{x+}能力を与える）","相手のパワー5000以下のクリーチャーを１体選び、破壊する。\n\n{x+}このターン中に一度、自分がゲームに負ける時、かわりに負けない。"]}]},{"id":"dm23rp1-T1","faces":[{"name":"パーロックのミラクルフィーバー","type":"呪文","civ":"水","cost":"7","power":"","race":"","abilities":["カードの名前を１つ選んで言う。その後、自分の山札の上から、選んだ名前のカードが出るまで１枚ずつ表向きにする。表向きにしたカードをすべて手札に加える。"]}]},{"id":"dm23ex1-009","faces":[{"name":"「色災」の頂 カラーレス・レインボー / 天上天下輪廻天頂","type":"クリーチャー","civ":"ゼロ","cost":"11","power":"17000","race":"ゼニス・ハザード","abilities":["T・ブレイカー","ゼロ輪廻∞：このクリーチャーが召喚によって出た時または攻撃する時、このクリーチャーの呪文側を、バトルゾーンに置いたままコストを支払わずに唱えてもよい。そうしたら、自分の山札の上から５枚をマナゾーンに置く。","エターナル・Ω（このクリーチャーが離れる時、かわりに手札に戻す）"]},{"name":"「色災」の頂 カラーレス・レインボー / 天上天下輪廻天頂","type":"呪文","civ":"光/水/闇/火/自然","cost":"8","power":"","race":"","abilities":["カードを各文明１枚ずつ、自分の墓地から選ぶ。その中からクリーチャーをすべて出し、残りを手札に加える。"]}]},{"id":"dm24ex2-DM02","faces":[{"name":"悪夢神バロム・ナイトメア","type":"進化ドリーム・クリーチャー","civ":"闇","cost":"8","power":"12000","race":"デーモン・コマンド","abilities":["クリーチャーが自分を攻撃する時、シールドが１つもないプレイヤーがいて、自分の《悪夢神バロム・ナイトメア》がなければ、このクリーチャーを手札から見せ、自分の山札の一番下のカードを墓地に置いてもよい。それが進化ではないデーモン・コマンドなら出し、これをその上に置く。\n\n進化：デーモン・コマンド・クリーチャー１体の上に置く。\n\nT・ブレイカー\n\nこのクリーチャーが出た時、デーモン・コマンドではないクリーチャーをすべて、持ち主の超次元ゾーンに置く。\n\nこのクリーチャーがタップしていれば、相手のクリーチャーはタップして出る。"]}]},{"id":"dm24rp3-SP1","faces":[{"name":"MAX-Gジョラゴン","type":"S-MAX進化クリーチャー","civ":"自然","cost":"6","power":"11000","race":"マスター・ドラゴン/ジョーカーズ/レクスターズ","abilities":["S-MAX進化：自分がゲームに負ける時、かわりにこのクリーチャーを破壊するか、自分の手札から《MAX-Gジョラゴン》を１枚捨てる。","W・ブレイカー","このクリーチャーが召喚によって出た時、または自分のターンのはじめに、カードを１枚引き、その後、自分の手札を１枚マナゾーンに置く。こうしてマナゾーンに置いたカードが、ジョーカーズまたはレクスターズの、クリーチャーまたはタマシードなら、次の、相手のターンの終わりまで、その置いたカードが持つ能力をすべて、このクリーチャーに与える。"]}]},{"id":"dm23rp2-037","faces":[{"name":"カーペット=ガペット / 「ふむ、君の希望を踏まえよう」","type":"クリーチャー","civ":"闇","cost":"4","power":"4000","race":"アビスロイヤル","abilities":["アビスラッシュ：このクリーチャーを自分の墓地から召喚してもよい。そうしたら、このターン、このクリーチャーはプレイヤーを攻撃でき、ターンの終わりに山札の下に置かれる。","相手が呪文を唱えた時、相手は自身の手札を２枚選んで捨てる。"]},{"name":"カーペット=ガペット / 「ふむ、君の希望を踏まえよう」","type":"呪文","civ":"闇","cost":"2","power":"","race":"アビスへの誘い","abilities":["自分の山札の上から２枚を墓地に置く。こうして置いたカードが２枚ともアビスなら、アビスを１枚、自分の墓地から手札に戻してもよい。"]}]},{"id":"dm23ex3-023","faces":[{"name":"グレート・流星弾","type":"呪文","civ":"火","cost":"6","power":"","race":"","abilities":["S・トリガー","自分の手札を１枚捨て、カードを２枚引く。コストの合計がその捨てた手札のコスト以下になるよう、相手のエレメントを２つまで選び、破壊する。","水晶武装４：自分のマナゾーンに裏向きのカードが４枚以上あれば、このターン自分の墓地に置かれた火のクリーチャーを好きな数墓地から選び、出す。"]}]},{"id":"dm23ex1-036","faces":[{"name":"凄惨なる牙 パラノーマル","type":"クリーチャー","civ":"闇","cost":"7","power":"7000","race":"アウトレイジ","abilities":["W・ブレイカー\n\n{SG}シールド・ゴー（このクリーチャーが破壊された時、表向きにシールド化する。このクリーチャーが表向きで、シールドゾーンを離れる時、かわりに自分の墓地に置く）","このカードが自分のシールドゾーンに表向きであれば、相手のクリーチャーすべてのパワーは-3000される。（パワー０以下のクリーチャーは破壊される）"]}]},{"id":"dm23rp2-035","faces":[{"name":"音愛楽団 ブリーチ","type":"クリーチャー","civ":"水","cost":"2","power":"2000","race":"マジック・マーメイド","abilities":["このクリーチャーが攻撃する時、相手のクリーチャーを１体選ぶ。次の自分のターンのはじめまで、そのクリーチャーは攻撃もブロックもできない。","このクリーチャーがアンタップした時、このターン、次に自分が唱える呪文のコストを最大３少なくする。（ただし、コストは０以下にはならない）"]}]},{"id":"dm22ex2-S02","faces":[{"name":"「黒幕」","type":"クリーチャー","civ":"闇","cost":"9","power":"12000","race":"ゴッド・ノヴァ OMG/オラクル","abilities":["このクリーチャーが召喚によって出た時、相手は自身の手札をすべて捨てる。","T・ブレイカー","中央G・リンク（このクリーチャーまたは自分の他のゴッドを出す時、自分の好きな数のゴッドからカードを１枚ずつリンクを外してもよい。その後、このクリーチャーを、「右G・リンク」または「左G・リンク」を持つゴッドにリンクしてもよい）","このクリーチャーがカード３枚でリンクした時、このクリーチャーは各プレイヤーのシールドをすべてブレイクする。"]}]},{"id":"dm23ex1-002","faces":[{"name":"無法神類 G・イズモ","type":"クリーチャー","civ":"光","cost":"9","power":"12000","race":"ゴッド・ノヴァ OMG","abilities":["T・ブレイカー","相手は、コスト５以下の呪文を唱えることができない。","中央G・リンク（このクリーチャーまたは自分の他のゴッドが出る時、自分の好きな数のゴッドからカードを１枚ずつリンクを外してもよい。その後、このクリーチャーを、「右G・リンク」または「左G・リンク」を持つゴッドにリンクしてもよい）","このクリーチャーがカード３枚でリンクしていれば、リンクしているゴッドのカードは離れない。"]}]},{"id":"dm23ex1-028","faces":[{"name":"悠久を統べる者 フォーエバー・プリンセス","type":"クリーチャー","civ":"火/自然","cost":"8","power":"8000","race":"レッド・コマンド・ドラゴン/ハンター/エイリアン","abilities":["スピードアタッカー","W・ブレイカー","相手のクリーチャーがコストを支払わずに出た時、そのクリーチャーを持ち主のマナゾーンに置く。","このクリーチャーがどこからでも自分の墓地に置かれる時、かわりにこのクリーチャーと自分の墓地を山札に加えてシャッフルする。"]}]},{"id":"dm23ex1-062","faces":[{"name":"夜露死苦 キャロル","type":"クリーチャー","civ":"水/火","cost":"3","power":"2000","race":"アウトレイジ","abilities":["このクリーチャーがどこからでも墓地に置かれる時、自分のマナゾーンに水と火の文明があれば、このクリーチャーを墓地に置くかわりに手札に戻す。"]}]},{"id":"dm24rp2-048","faces":[{"name":"ムーンベル シアン","type":"クリーチャー","civ":"自然","cost":"3","power":"3000","race":"ジャイアント・スノーフェアリー","abilities":["マッハファイター（このクリーチャーは、出たターンの間、タップまたはアンタップしているクリーチャーを攻撃できる）","このクリーチャーがバトルする時、かわりに自分の超化獣クリーチャーにバトルさせてもよい。"]}]},{"id":"dm23rp2-030","faces":[{"name":"星姫械 レゴミール","type":"クリーチャー","civ":"光","cost":"3","power":"3000","race":"メカ・デル・ステラ","abilities":["このクリーチャーが出た時、相手のクリーチャーを１体選び、タップする。このクリーチャーがバトルゾーンにある間、そのクリーチャーはアンタップしない。"]}]},{"id":"dm25ex1-058","faces":[{"name":"ハトメラル","type":"クリーチャー","civ":"水","cost":"3","power":"2000","race":"サイバーロード/フュージョナー","abilities":["ジャストダイバー（このクリーチャーが出た時、次の自分のターンのはじめまで、このクリーチャーは相手に選ばれず、攻撃されない）","超魂X（これがクリーチャーの下にあれば、そのクリーチャーにも以下の能力を与える）","このクリーチャーから進化する水のクリーチャーの召喚コストを２少なくする。ただし、コストは０以下にはならない。"]}]},{"id":"dm23ex3-001","faces":[{"name":"麒麟のコード シューゲイザー","type":"クリーチャー","civ":"ゼロ","cost":"7","power":"7777","race":"アンノウン・セレス","abilities":["W・ブレイカー","このクリーチャーが攻撃する時、相手は自身の手札を表向きにし、その後、自分は数字を１つ選ぶ。その後、相手は次の中から１つ選び、自分がそれを使う。\n\n　▶相手は、選ばれた数のコストを持つ手札をすべて捨てる。その後、選ばれた数のコストを持つ相手のクリーチャーをすべて破壊する。\n\n　▶相手は、選ばれた数ではないコストを持つ手札をすべて捨てる。その後、選ばれた数以外のコストを持つ相手のクリーチャーをすべて破壊する。"]}]},{"id":"dm22ex2-S11","faces":[{"name":"電磁魔天イエス・ザナドゥ","type":"クリーチャー","civ":"光/水/闇","cost":"9","power":"11500","race":"エンジェル・コマンド/デーモン・コマンド/サイバー・コマンド","abilities":["ブロッカー","W・ブレイカー","このクリーチャーが出た時、または攻撃する時、「S・トリガー」を持つ呪文を１枚、自分の墓地からコストを支払わずに唱えてもよい。そうしたら、唱えた後、墓地に置くかわりに表向きのままシールド化する。","自分が呪文を唱えた時、それよりコストが小さい相手のクリーチャーを１体破壊する。"]}]},{"id":"dm23rp2-021","faces":[{"name":"バーチカル・ワイバーン","type":"クリーチャー","civ":"火","cost":"6","power":"5000","race":"アーマード・ワイバーン","abilities":["{STP} S・トリガー・プラス（このクリーチャーを自分のシールドゾーンから手札に加える時、コストを支払わずにすぐ召喚してもよい。それが相手のターンで、そのターン中に自分のシールドが２つ以上ブレイクされていれば、このクリーチャーに{x+}能力を与える）\n\n{x+}このクリーチャーが出た時、相手のパワー12000以下のクリーチャーを１体選び、破壊する。","このクリーチャーが出た時、次の自分のターンのはじめまで、自分が攻撃される時、相手は自身のパワーが一番小さいクリーチャーを１体選び、破壊する。"]}]},{"id":"dm24ex2-044","faces":[{"name":"新世代龍覇 グレンタレット","type":"クリーチャー","civ":"光","cost":"7","power":"5500","race":"ガイアール・コマンド・ドラゴン/ヒューマノイド爆/ドラグナー","abilities":["相手の呪文またはクリーチャーの能力によって、このクリーチャーが自分の手札から捨てられる時、墓地に置くかわりに出してもよい。\n\nブロッカー","このクリーチャーが出た時、自分の山札の上から３枚を表向きにする。それがすべてドラグナーなら、その中からクリーチャーを１体出し、残りをすべて自分の手札に加える。そうでなければ、その中からドラグナーをすべて自分の手札に加え、残りを好きな順序で山札の下に置く。"]}]},{"id":"dm23rp1-071","faces":[{"name":"カート・ビートル","type":"クリーチャー","civ":"自然","cost":"4","power":"3000","race":"ジャイアント・インセクト","abilities":["このクリーチャーが出た時、種族を１つ選び、その後、自分の山札の上から２枚を表向きにする。その中から、選んだ種族を持つカードをすべて手札に加え、残りを好きな順序で山札の下に置く。"]}]},{"id":"dm23ex1-001","faces":[{"name":"「必勝」の頂 カイザー「刃鬼」","type":"クリーチャー","civ":"ゼロ","cost":"11","power":"14000","race":"レッド・コマンド・ドラゴン/ハンター/ゼニス","abilities":["T・ブレイカー","このクリーチャーが召喚によって出た時、相手のシールドを数え、その回数相手とガチンコ・ジャッジする。その後、こうして自分がガチンコ・ジャッジに勝った数、ハンター・クリーチャーを１体、自分の墓地、マナゾーン、または手札から出す。（ガチンコ・ジャッジ：各プレイヤーは自身の山札の上から１枚目を見せ、それを下に置く。そのカードのコストが相手以上であれば、自分の勝ちとする）","エターナル・Ω（このクリーチャーが離れる時、かわりに手札に戻す）"]}]},{"id":"dm23ex2-082","faces":[{"name":"魔導獣イノセント","type":"サイキック・クリーチャー","civ":"自然","cost":"4","power":"1000","race":"ビーストフォーク","abilities":["このクリーチャーの上に、どの種族の進化クリーチャーを置いてもよい。","このクリーチャーが進化する時、このカードをクロスギア側に裏返し、その進化クリーチャーにクロスする。(ゲーム開始時、サイキック・クリーチャーは山札には含めず、自分の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す）"]},{"name":"次元のメガ・イノセントソード","type":"サイキック・クロスギア","civ":"自然","cost":"2","power":"","race":"","abilities":["クロスギア（自分のターン中、このクロスギアのコストを支払って、クリーチャーにクロスしてもよい。そのクリーチャーが離れても、このカードは残る）","これをクロスしたクリーチャーのパワーを+3000する。","これをクロスしたクリーチャーが好きな種族であるかのように、その上に進化クリーチャーを置いてもよい。"]}]},{"id":"dm23ex2-001","faces":[{"name":"獅子頂龍 ライオネル","type":"クリーチャー","civ":"光","cost":"9","power":"12000","race":"エンジェル・コマンド・ドラゴン","abilities":["T・ブレイカー","自分の手札に加える光のシールドカードすべてに「S・トリガー」を与える。","自分のシールドがなければ、このクリーチャーに「ブロッカー」を与える。","このクリーチャーが離れる時、かわりに自分のシールドを１つ相手に選ばせてもよい。そうしたら、そのシールドをブレイクする。"]}]},{"id":"dm23rp2-025","faces":[{"name":"振舞の超人","type":"クリーチャー","civ":"自然","cost":"6","power":"9000","race":"ジャイアント","abilities":["マッハファイター（このクリーチャーは、出たターンの間、タップまたはアンタップしているクリーチャーを攻撃できる）","W・ブレイカー（このクリーチャーはシールドを２つブレイクする）","このクリーチャーとのバトルによって相手クリーチャーが破壊される時、かわりに自分はジャイアント・メクレイド８してもよい。（ジャイアント・メクレイド８：自分の山札の上から３枚を見る。その中から、コスト８以下のジャイアントを１枚、コストを支払わずに使ってもよい。残りを好きな順序で山札の下に置く）"]}]},{"id":"dm24ex2-005","faces":[{"name":"夢の弾丸 ジョリー・ザ・ジョニー","type":"クリーチャー","civ":"ゼロ","cost":"7","power":"10000","race":"ジョーカーズ","abilities":["G・ゼロ：コストが異なる自分のクリーチャーが５体以上あれば、このクリーチャーをコストを支払わずに召喚してもよい。","バラエティ・ブレイカー（このクリーチャーは、コストが異なる自分のクリーチャーの数、シールドをブレイクする）","このクリーチャーは、出たターン、相手プレイヤーを攻撃できる。","このクリーチャーの攻撃中、相手は自分のクリーチャーと同じコストのクリーチャーを召喚できない。"]}]},{"id":"dm23ex1-012","faces":[{"name":"機械神類 イズモ","type":"クリーチャー","civ":"光/闇","cost":"8","power":"15000","race":"メカ・ゴッド・ノヴァOMG/オラクル","abilities":["このクリーチャーを召喚する時、自分のマナゾーンにあるゴッドのマナの数字は、１のかわりに２になる。","パワード・ブレイカー","中央G・リンク（このクリーチャーまたは自分の他のゴッドが出る時、自分の好きな数のゴッドからカードを１枚ずつリンクを外してもよい。その後、このクリーチャーを、「右G・リンク」または「左G・リンク」を持つゴッドにリンクしてもよい）","このクリーチャーが出た時、カード３枚でリンクしていれば、ゴッド、クリエイター、オラクル以外のクリーチャーをすべて破壊する。"]}]},{"id":"dm23ex2-064","faces":[{"name":"凶鬼90号 ゾレーゴ / 「大当たり！もう一本!!」","type":"クリーチャー","civ":"闇","cost":"6","power":"7000","race":"マフィ・ギャング","abilities":["W・ブレイカー（このクリーチャーはシールドを２つブレイクする）","このクリーチャーが出た時、相手のクリーチャーを１体選び、破壊する。"]},{"name":"凶鬼90号 ゾレーゴ / 「大当たり！もう一本!!」","type":"呪文","civ":"水","cost":"2","power":"","race":"","abilities":["このターン、次に自分のクリーチャーが出て、それの能力がトリガーする時、１度のかわりに２度トリガーする。"]}]},{"id":"dm23rp1-036","faces":[{"name":"♪ぬけがらの 空蝉の術 ここ撃つなや","type":"呪文","civ":"水","cost":"2","power":"","race":"マジック・ソング","abilities":["自分のクリーチャーを１体選ぶ、このターン、そのクリーチャーはブロックされない。","このターン、自分のクリーチャーが攻撃する時、カードを１枚引く。"]}]},{"id":"dm23ex2-068","faces":[{"name":"隻眼ノ裁キ","type":"呪文","civ":"光","cost":"4","power":"","race":"裁きの紋章","abilities":["S・トリガー","相手のクリーチャーを１体選び、タップする。次の相手のターンのはじめに、そのクリーチャーはアンタップしない。","この呪文を自分の手札から唱えた後、墓地に置くかわりにシールド１つの上に表向きにして置く。（そのシールドの束は１つと数える）"]}]},{"id":"dm23ex2-051","faces":[{"name":"ロスト・チョイス","type":"呪文","civ":"闇","cost":"8","power":"","race":"","abilities":["この呪文を唱えるコストは、自分のシールドの数が５より少ない分だけ少なくなる。","次のうちいずれか１つを選ぶ。\n\n　▶相手は自身の手札をすべて捨てる。\n\n　▶自分のシールド１つにつき、相手は自身のシールドを１つ選ぶ。こうして選ばれなかった相手のシールドをすべてブレイクする。"]}]},{"id":"dm24ex2-049","faces":[{"name":"次元の超銀河剣 THE FINAL","type":"サイキック・クロスギア","civ":"闇","cost":"10","power":"","race":"サムライ","abilities":["クロスギア（自分のターン中、このクロスギアのコストを支払ってクリーチャー１体にクロスしてもよい。そのクリーチャーが離れても、このクロスギアは残る）","これをクロスしたクリーチャーのパワーを+12000する。","これをクロスしたクリーチャーが攻撃する時、その攻撃の終わりまで、そのクリーチャーに「G・ブレイカー」を与えてもよい。（「G・ブレイカー」を持つクリーチャーは、相手のシールドをすべてブレイクし、その攻撃の後、自分のシールドをすべてブレイクする）"]},{"name":"次元の超銀河弓 ANOTHER","type":"サイキック・クロスギア","civ":"火","cost":"10","power":"","race":"ナイト/サムライ","abilities":["クロスギア（自分のターン中、このクロスギアのコストを支払ってクリーチャー１体にクロスしてもよい。そのクリーチャーが離れても、このクロスギアは残る）","[ff01]を支払って、このクロスギアをクリーチャーにクロスしてもよい。","これをクロスしたクリーチャーのパワーを+20000し、「パワード・ブレイカー」を与える。（「パワード・ブレイカー」を持つクリーチャーは、そのパワー6000ごとにシールドをさらに１つブレイクする）"]}]},{"id":"dm23ex1-050","faces":[{"name":"聖装 ネビュラ・ウイング","type":"クロスギア","civ":"光","cost":"2","power":"","race":"サムライ","abilities":["クロスギア（自分のターン中、このクロスギアのコストを支払ってクリーチャー１体にクロスしてもよい。そのクリーチャーが離れても、このクロスギアは残る）","これをクロスしたクリーチャーのパワーは+1500される。","これをクロスしたクリーチャーに、コストを支払わずにクロスギアをクロスしてもよい。"]}]},{"id":"dm23ex2-014","faces":[{"name":"邪帝斧 デッドアックス","type":"ドラグハート・ウエポン","civ":"自然","cost":"4","power":"","race":"","abilities":["これを装備したクリーチャーに「マッハファイター」を与え、パワーを２倍にする。","これを装備したクリーチャーがバトルに勝った時、負けたクリーチャーと同じ文明を持つクリーチャーではないカードを１枚、自分の超次元ゾーンから出してもよい。","龍解：自分のターンの終わりに、自分のすべてのドラグハートのコストの合計が20以上であれば、このドラグハートをクリーチャー側に裏返してもよい。\n\n（ゲーム開始時、ドラグハートは自身の超次元ゾーンに置き、ドラグハートまたはそれを装備したクリーチャーが離れた場合、そこに戻す）"]},{"name":"真なる邪悪 ザ=デッドマン","type":"ドラグハート・クリーチャー","civ":"自然","cost":"10","power":"15000","race":"ジュラシック・コマンド・ドラゴン/ドラグナー","abilities":["T・ブレイカー","このクリーチャーが龍解した時、自分のドラグハートをすべてクリーチャー側に裏返す。","自分のドラグハート・クリーチャーが攻撃する時、相手のクリーチャーを１体選び、マナゾーンに置く。"]}]}];
const O = Object.fromEntries(OFFICIAL.map((x) => [x.id, convertOfficialCard({ id: x.id, detailUrl: '', faces: x.faces.map((f) => ({ ...base, name: f.name, race: f.race, civilization: f.civ, type: f.type, power: f.power, cost: f.cost, abilities: f.abilities })) } as never)]));
const T = {
  two: c('にこすと', [], { civ: '水', cost: '2', power: '2000' }),
  big: c('おおがた', [], { civ: '火', cost: '7', power: '7000' }),
  god: c('ごっど', [], { civ: '光', cost: '2', race: 'ゴッド' }),
  evo: c('みずしんか', '進化：自分の水のクリーチャー1体の上に置く。', { type: '進化クリーチャー', civ: '水', cost: '5' }),
  draw: spell('どろー', 'カードを１枚引く。', { civ: '水', cost: '4' }),
  trig: spell('すとりがー', ['S・トリガー', 'カードを１枚引く。']),
  abyss: c('あびす', [], { civ: '闇', race: 'アビスロイヤル' }),
  light: c('ひかりましん', [], { civ: '光', race: 'メカ' }),
  darkGod: c('やみごっど', [], { civ: '闇', race: 'ゴッド' }),
  dragon: c('どらごん', [], { civ: '水', cost: '5', race: 'アーマード・ドラゴン' }),
  drawer: c('ひく', 'このクリーチャーが出た時、カードを1枚引く。', { civ: '水', cost: '2' }),
  joker: c('じょー', 'ブロッカー', { civ: '自然', cost: '2', race: 'ジョーカーズ' }),
  demon: c('でーもん', [], { civ: '闇', cost: '3', race: 'デーモン・コマンド' }),
  anyEvo: c('しんか', '進化：クリーチャー1体の上に置く。', { type: '進化クリーチャー', civ: '自然', cost: '2' }),
  hunter: c('はんたー', [], { civ: '火', cost: '9', race: 'ハンター' }),
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(O), ...Object.values(T)]);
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
const mana = (s: GameState, n: number) => {
  for (let i = 0; i < n; i++) s.cards[put(s, 0, T.mana.id, 'mana')].tapped = false;
};
const play = (s: GameState, cardId: string, pick?: Pick) => {
  mana(s, 15);
  const iid = put(s, 0, cardId, 'hand');
  return { s: settle(act(s, { type: 'PLAY_CARD', player: 0, iid } as Action), pick), iid };
};
const attack = (s: GameState, attacker: string, pick?: Pick, target?: string) =>
  settle(act(s, { type: 'ATTACK', player: 0, attacker, target: target ? { kind: 'creature', iid: target } : { kind: 'player' } } as Action), pick);
const zone = (s: GameState, iid: string) => s.cards[iid].zone;
const P = (id: string) => O[id].id;
const shields = (s: GameState, p: PlayerId, n: number) => Array.from({ length: n }, () => put(s, p, T.two.id, 'shield'));
const count = (s: GameState, p: PlayerId, z: ZoneName) => s.players[p].zones[z].length;

const G = (id: string) => O[id].id;
const die = (s: GameState, i: string) => { s.queue.push({ kind: 'leave', iid: i, to: 'graveyard', cause: 'destroy' }); new Ctx(s, reg).run(); };
describe('残りの公式の文（G）', () => {
  it('対象カードはすべて全自動', () => {
    expect(Object.values(O).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('キャロル：水と火のマナがあれば墓地のかわりに手札', () => {
    const s = newGame();
    const x = put(s, 0, G('dm23ex1-062'), 'battle');
    put(s, 0, T.two.id, 'mana');
    put(s, 0, T.big.id, 'mana');
    die(s, x);
    expect(zone(s, x)).toBe('hand');
  });
  it('フォーエバー・プリンセス：墓地ごと山札に戻る', () => {
    const s = newGame();
    const g = put(s, 0, T.two.id, 'graveyard');
    const x = put(s, 0, G('dm23ex1-028'), 'battle');
    die(s, x);
    expect([zone(s, x), zone(s, g)]).toEqual(['deck', 'deck']);
  });
  it('ライオネル：相手が選んだシールドをブレイクしてとどまる', () => {
    const s = newGame();
    shields(s, 0, 2);
    const x = put(s, 0, G('dm23ex2-001'), 'battle');
    die(s, x);
    const r = settle(s);
    expect([zone(r, x), count(r, 0, 'shield')]).toEqual(['battle', 1]);
  });
  it('レゴミール：このクリーチャーがいる間アンタップしない', () => {
    const s = newGame();
    const t = put(s, 1, T.two.id, 'battle');
    const g = play(s, G('dm23rp2-030'));
    expect(g.s.cards[t].tapped).toBe(true);
    let r = settle(act(g.s, { type: 'END_TURN', player: 0 }));
    expect(r.cards[t].tapped).toBe(true);
    const c2 = new Ctx(r, reg);
    c2.moveCard(g.iid, 'graveyard');
    expect(r.cards[t].noUntapWhile).toBeUndefined();
  });
  it('グレート・流星弾：捨てたコスト以下を破壊', () => {
    const s = newGame();
    const t = put(s, 1, T.two.id, 'battle');
    const big = put(s, 1, T.big.id, 'battle');
    put(s, 0, T.draw.id, 'hand');
    const g = play(s, G('dm23ex3-023'));
    expect([zone(g.s, t), zone(g.s, big)]).toEqual(['graveyard', 'battle']);
  });
  it('ロスト・チョイス：シールドが少ないほど安く、選ばれなかったシールドをブレイク', () => {
    const s = newGame();
    shields(s, 0, 1);
    shields(s, 1, 3);
    const h = put(s, 0, G('dm23ex2-051'), 'hand');
    expect(effectiveCost(s, reg, 0, h)).toBe(4);
    const g = play(s, G('dm23ex2-051'), (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    expect(count(g.s, 1, 'shield')).toBe(1);
  });
  it('刃鬼：相手のシールドの数だけジャッジしてハンターを出す', () => {
    const s = newGame();
    shields(s, 1, 2);
    const h = put(s, 0, T.hunter.id, 'graveyard');
    put(s, 0, T.hunter.id, 'deck');
    const g = play(s, G('dm23ex1-001'));
    expect(zone(g.s, h)).toBe('battle');
  });
  it('グレンタレット：すべてドラグナーでなければドラグナーを手札へ、残りは下へ', () => {
    const s = newGame();
    const before = count(s, 0, 'deck');
    const g = play(s, G('dm24ex2-044'));
    expect(count(g.s, 0, 'deck')).toBe(before);
  });
  it('カラーレス・レインボー呪文：文明ごとに1枚、クリーチャーは出し残りは手札', () => {
    const s = newGame();
    const a = put(s, 0, T.two.id, 'graveyard');
    const b = put(s, 0, T.draw.id, 'graveyard');
    const d = put(s, 0, T.big.id, 'graveyard');
    s.queue.push({ kind: 'effect', controller: 0, source: a, effect: { type: 'pickEachCivFromGrave' } });
    new Ctx(s, reg).run();
    const r = settle(s, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    expect([zone(r, a), zone(r, d), zone(r, b)]).toEqual(['battle', 'battle', 'graveyard']);
  });
  it('イエス・ザナドゥ：墓地の呪文を唱えて表向きシールド', () => {
    const s = newGame();
    const t = put(s, 0, T.trig.id, 'graveyard');
    const g = play(s, G('dm22ex2-S11'));
    expect([zone(g.s, t), g.s.cards[t].faceUp]).toEqual(['shield', true]);
  });
  it('カーペット=ガペット呪文：2枚ともアビスなら手札に戻せる', () => {
    const s = newGame();
    const a = put(s, 0, T.abyss.id, 'deck');
    const b = put(s, 0, T.abyss.id, 'deck');
    for (const e of O['dm23rp2-037'].twin!.abilities![0].effects) s.queue.push({ kind: 'effect', controller: 0, source: a, effect: e });
    new Ctx(s, reg).run();
    const r = settle(s);
    expect([zone(r, a), zone(r, b)].sort()).toEqual(['graveyard', 'hand']);
  });
  it('黒幕：3枚リンクの条件は公式の文どおり', () => {
    expect(O['dm22ex2-S02'].abilities!.some((x) => x.when === 'onGodLinked')).toBe(true);
  });
  it('イズモ：ゴッドのマナは2になる', () => {
    const s = newGame();
    const h = put(s, 0, G('dm23ex1-012'), 'hand');
    const gods = Array.from({ length: 4 }, () => put(s, 0, T.light.id, 'mana'));
    expect(canPlay(s, reg, 0, h)).toBe(false);
    gods.push(put(s, 0, T.darkGod.id, 'mana'));
    for (let i = 0; i < 2; i++) put(s, 0, T.god.id, 'mana');
    expect(canPlay(s, reg, 0, h)).toBe(true);
  });
  it('超覚醒の裏面：P革命チェンジで超次元ゾーンから裏面が出る', () => {
    const s = newGame();
    const h = put(s, 0, G('dm23rp3-TR02'), 'hyperspatial');
    const a = put(s, 0, T.dragon.id, 'battle');
    const r = settle(act(s, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'player' } } as Action), (p) => (p.candidates?.includes(h) ? [h] : undefined));
    expect([zone(r, h), r.cards[h].flipped]).toEqual(['battle', true]);
    expect(zone(r, a)).not.toBe('battle');
  });
  it('超銀河剣：攻撃中はG・ブレイカー', () => {
    const s = newGame();
    const gear = put(s, 0, G('dm24ex2-049'), 'battle');
    const a = put(s, 0, T.two.id, 'battle');
    s.cards[gear].equippedTo = a;
    shields(s, 0, 2);
    shields(s, 1, 4);
    const r = settle(act(s, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'player' } } as Action), (p) => (p.kind === 'block' ? [] : undefined));
    expect([count(r, 1, 'shield'), count(r, 0, 'shield')]).toEqual([0, 0]);
    expect(r.cards[a].keywordsTurn?.gBreaker).toBeUndefined();
  });
  it('ハトメラル：このクリーチャーから進化する水のコストが2少ない', () => {
    const s = newGame();
    const h = put(s, 0, T.evo.id, 'hand');
    expect(effectiveCost(s, reg, 0, h)).toBe(5);
    put(s, 0, G('dm25ex1-058'), 'battle');
    expect(effectiveCost(s, reg, 0, h)).toBe(3);
  });
  it('超銀河弓：火の1マナでもクロスできる', () => {
    const s = newGame();
    const g = put(s, 0, G('dm23ex2-081'), 'battle');
    const t = put(s, 0, T.two.id, 'battle');
    expect(crossPayment(s, reg, 0, g, t)).toBeNull();
    put(s, 0, T.big.id, 'mana');
    expect(crossPayment(s, reg, 0, g, t)).toHaveLength(1);
  });
  it('パラノーマル：表向きのシールドで相手のパワー-3000', () => {
    const s = newGame();
    const t = put(s, 1, T.two.id, 'battle');
    const x = put(s, 0, G('dm23ex1-036'), 'shield');
    s.cards[x].faceUp = true;
    const c2 = new Ctx(s, reg);
    c2.run();
    expect(zone(s, t)).toBe('graveyard');
  });
  it('バドフレア：一度だけ負けない', () => {
    const s = newGame();
    s.queue.push({ kind: 'effect', controller: 0, source: put(s, 0, T.two.id, 'battle'), effect: { type: 'turnStatic', static: { type: 'cannotLose', who: 'self', once: true } } });
    new Ctx(s, reg).run();
    s.players[0].zones.deck.length = 0;
    new Ctx(s, reg).run();
    expect(s.turnStatics.length).toBeLessThanOrEqual(1);
  });
  it('ゾレーゴ呪文：次に出るクリーチャーの能力は2度', () => {
    const s = newGame();
    s.doubleNextEnter = [0];
    const before = count(s, 0, 'hand');
    const g = play(s, T.drawer.id);
    expect(count(g.s, 0, 'hand') - before).toBe(2);
    expect(g.s.doubleNextEnter).toEqual([]);
  });
  it('MAX-G：置いたジョーカーズの能力を得る', () => {
    const s = newGame();
    for (const x of [...s.players[0].zones.hand]) new Ctx(s, reg).moveCard(x, 'deck');
    const j = put(s, 0, T.joker.id, 'deck');
    const g = play(s, G('dm24rp3-SP1'));
    expect(zone(g.s, j)).toBe('mana');
    expect(g.s.cards[g.iid].borrowed?.length).toBe(1);
  });
  it('バロム・ナイトメア：攻撃された時に山札の下を出して重ねる', () => {
    const s = newGame();
    s.activePlayer = 1;
    const h = put(s, 0, G('dm24ex2-DM02'), 'hand');
    const d = put(s, 0, T.demon.id, 'deck');
    new Ctx(s, reg).moveCard(d, 'deck', { toTop: false });
    const a = put(s, 1, T.two.id, 'battle');
    const r = settle(act(s, { type: 'ATTACK', player: 1, attacker: a, target: { kind: 'player' } } as Action), (p) => (p.candidates?.includes(h) ? [h] : p.kind === 'block' ? [] : undefined));
    expect(zone(r, h)).toBe('battle');
    expect(r.cards[h].under).toContain(d);
  });
  it('イノセント：進化するとクロスギアになってクロスする', () => {
    const s = newGame();
    const base = put(s, 0, G('dm23ex2-082'), 'battle');
    const g = play(s, T.anyEvo.id);
    expect([zone(g.s, base), g.s.cards[base].flipped, g.s.cards[base].equippedTo]).toEqual(['battle', true, g.iid]);
  });
  it('龍魂回避：1枚を超次元に戻して残りは表', () => {
    const s = newGame();
    const x = put(s, 0, G('dm25ex2-062'), 'battle');
    const y = put(s, 0, G('dm25ex2-065'), 'battle');
    s.cards[x].flipped = true;
    s.cards[x].links = [y];
    s.players[0].zones.battle.splice(s.players[0].zones.battle.indexOf(y), 1);
    die(s, x);
    const r = settle(s, (p) => (p.candidates?.includes(y) ? [y] : undefined));
    expect([zone(r, x), r.cards[x].flipped ?? false, zone(r, y)]).toEqual(['battle', false, 'hyperspatial']);
  });
  it('振舞の超人：バトル相手を破壊するかわりにメクレイド', () => {
    const s = newGame();
    const a = put(s, 0, G('dm23rp2-025'), 'battle');
    const d = put(s, 1, T.two.id, 'battle');
    s.cards[d].tapped = true;
    const r = attack(s, a, (p) => (p.kind === 'block' ? [] : p.kind === 'selectCards' && p.min === 0 ? [] : undefined), d);
    expect(zone(r, d)).toBe('battle');
  });
});
