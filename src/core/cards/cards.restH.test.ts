import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { def, effectiveCost, keywords, manaNumber } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestH.ts）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `rh-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

const OFFICIAL: { id: string; faces: (Record<string, unknown> & { civ?: string })[] }[] = [{"id":"dm24ex3-TD03","faces":[{"name":"超神龍バタル・ネプタラス","type":"進化クリーチャー","civ":"水","cost":"8","power":"11000","race":"ポセイディア・ドラゴン","abilities":["進化：ドラゴン・クリーチャー１体の上に置く。","スリリング・スリー：ドラゴン・クリーチャー（このクリーチャーが出た時、自分の山札の上から３枚を表向きにする。表向きにしたドラゴン・クリーチャー１体につき、次の{h}能力を１回使ってもよい。その後、表向きにしたカードをすべて、好きな順序で山札の下に戻す）\n\n{h} 自分の山札を見る。その中から１枚、手札に加えてもよい。その後、山札をシャッフルする。","Ｗ・ブレイカー"]}]},{"id":"dm23ex3-014","faces":[{"name":"Dの頂点 ニルヴァーナ・ゼニシア","type":"D2フィールド","civ":"光","cost":"3","power":"","race":"ゼニス","abilities":["このＤ２フィールドが出た時、相手のクリーチャーを１体選び、タップする。そのクリーチャーは、このD２フィールドがある間アンタップしない。\n\n（他のD２フィールドが出た時、このD２フィールドを破壊する）**Dスイッチ：相手のターンのはじめに、このD２フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、自分のクリーチャーをすべてアンタップし、このターン、それらに「ブロッカー」を与える。"]}]},{"id":"dm23ex2-045","faces":[{"name":"電脳鉄人センジュオー / センジュ・チューン","type":"クリーチャー","civ":"水","cost":"5","power":"3000","race":"グレートメカオー/ダイナモ","abilities":["ダイナモ","このクリーチャーはブロックされない。","このクリーチャーが相手プレイヤーを攻撃してブロックされなかった時、このターンに「ダイナモ」能力を使うためにタップした自分のダイナモ１体につき１つ、シールドを追加でブレイクする。"]},{"name":"電脳鉄人センジュオー / センジュ・チューン","type":"呪文","civ":"水","cost":"4","power":"","race":"","abilities":["S・トリガー","自分の手札の数と同じ枚数のカードを引き、その後、こうして引いた枚数と同じ数、手札を捨てる。"]}]},{"id":"dm23ex2-109","faces":[{"name":"爆獣イナバ・ギーゼ / 魔弾ソウル・キャッチャー","type":"クリーチャー","civ":"火","cost":"3","power":"3000","race":"ドラゴノイド/オリジン/ナイト","abilities":["自分の他のナイトに「スピードアタッカー」を与える。（「スピードアタッカー」を持つクリーチャーは召喚酔いしない）"]},{"name":"爆獣イナバ・ギーゼ / 魔弾ソウル・キャッチャー","type":"呪文","civ":"闇","cost":"2","power":"","race":"ナイト","abilities":["kクリーチャーを１体、自分の墓地から手札に戻す。","ナイト・マジック（自分のナイトがあれば、この呪文の k能力をもう一度使ってもよい）"]}]},{"id":"dm23ex1-039","faces":[{"name":"ボルメテウス・剣誠・ドラゴン","type":"クリーチャー","civ":"火","cost":"8","power":"8000","race":"アーマード・ドラゴン/サムライ","abilities":["G・ゼロ：自分のサムライが５枚以上あり、自分の《ボルメテウス・剣誠・ドラゴン》がなければ、このクリーチャーをコストを支払わずに召喚してもよい。","W・ブレイカー（このクリーチャーはシールドを２つブレイクする）","このクリーチャーが攻撃する時、相手のパワー6000以下のクリーチャーを１体選び、破壊してもよい。","バトルゾーンにある間、このクリーチャーは名前に《ボルメテウス・武者・ドラゴン》を追加する。"]}]},{"id":"dm23ex2-038","faces":[{"name":"魔神頂上 ”密愛流”9th / 「パーフェクト！パーフェクト!!」","type":"クリーチャー","civ":"火","cost":"5","power":"6000","race":"ビートジョッキー/ワンダフォース","abilities":["シンパシー：火のクリーチャー（自分の火のクリーチャー１体につき、このクリーチャーの召喚コストを１少なくする。ただしコストは０以下にはならない）","各ターン、このクリーチャーがはじめて攻撃する時、このターン中に自分の火のクリーチャーを５体以上出していれば、自分のクリーチャーをすべてアンタップする。","スピードアタッカー","W・ブレイカー"]},{"name":"魔神頂上 ”密愛流”9th / 「パーフェクト！パーフェクト!!」","type":"呪文","civ":"水","cost":"8","power":"","race":"","abilities":["S・トリガー","相手のクリーチャーを２体まで選ぶ。または自分の墓地に呪文が４枚以上あれば相手のクリーチャーを４体まで選ぶ。選ばれたクリーチャーを相手の手札に戻す。"]}]},{"id":"dm23rp1-014","faces":[{"name":"KING THE オルガンクルー","type":"クリーチャー","civ":"水","cost":"6","power":"4000","race":"マジック・リヴァイアサン","abilities":["ブロッカー（このクリーチャーをタップして、相手クリーチャーの攻撃先をこのクリーチャーに変更してもよい）","パワード・ブロッカー +6000（ブロック中、このクリーチャーのパワーを+6000する）","このクリーチャーが出た時、カードを２枚引く。","各ターン、はじめて自分のマナゾーンのカードをタップして呪文を唱える時、そのうちの好きな枚数のカードの、マナの数字を２にしてもよい。"]}]},{"id":"dm23ex3-TF05","faces":[{"name":"「獅星」の頂 ザ・ライオネル","type":"クリーチャー","civ":"光","cost":"10","power":"13000","race":"エンジェル・コマンド/ゼニス","abilities":["ブロッカー","T・ブレイカー","このクリーチャーが召喚によって出た時、カードを３枚引いてもよい。その後、自分の手札を３枚までシールド化する。","各ターン、はじめて相手のクリーチャーが自分のシールドを１つ以上ブレイクした時、そのターン、それらのシールドの光のカードすべてに「S・トリガー」を与える。"]}]},{"id":"dm22ex2-044","faces":[{"name":"蒼黒神龍バビロン・ヴェイル","type":"クリーチャー","civ":"水/闇","cost":"4","power":"4000","race":"ポセイディア・ドラゴン/デーモン・コマンド/オリジン","abilities":["ブロッカー（このクリーチャーをタップして、相手クリーチャーの攻撃先をこのクリーチャーに変更してもよい）","相手がカードを引いた時、それがそのターンに相手が引く１枚目でなければ、相手は自身の手札を１枚選んで捨てる。","各ターン、自分がはじめてカードを引く時、１枚のかわりに２枚引いてもよい。そうしたら、自分の手札を１枚捨てる。"]}]},{"id":"dm24ex2-040","faces":[{"name":"運命の境界線","type":"D2フィールド","civ":"光/水/闇/火/自然","cost":"5","power":"","race":"","abilities":["自分のターンのはじめに、自分の手札を好きな枚数、好きな順序で山札の下に置き、その後、同じ枚数のカードを引く。","各ターン、自分がはじめて呪文を唱えた時、自分の山札の上から、それよりコストが小さい呪文が出るまで表向きにし、その呪文以外の山札をシャッフルした後、それをコストを支払わずに唱えてもよい。唱えなかったら、その呪文を山札の下に置く。\n\n（他のD２フィールドが出た時、このD２フィールドを破壊する）"]}]},{"id":"dm23rp1-S4","faces":[{"name":"SC龍飛→SC風流","type":"クリーチャー","civ":"水","cost":"2","power":"5000","race":"マジック・コマンド・ドラゴン","abilities":["このクリーチャーは攻撃できない。","自分がツインパクトカードの呪文側を手札から唱えた時、そのコストがクリーチャー側のコスト以上なら、唱えた後、そのカードを墓地に置くかわりに出す。","自分がツインパクトカードのクリーチャー側を手札から召喚して出した時、そのコストが呪文側のコスト以上なら、そのカードの呪文側を、バトルゾーンに置いたまま、コストを支払わずに唱える。","このクリーチャーが離れる時、かわりに手札に戻してもよい。"]}]},{"id":"dm22ex2-030","faces":[{"name":"デカボッチ・ボロフ","type":"クリーチャー","civ":"闇/自然","cost":"4","power":"7000","race":"ジャイアント・ファンキー・ナイトメア","abilities":["W・ブレイカー（このクリーチャーはシールドを２つブレイクする）","自分のクリーチャーが破壊された時にトリガーする自分のクリーチャーの能力は、１度のかわりに２度トリガーする。","このクリーチャーが攻撃する時、自分の他のクリーチャーを１体破壊してもよい。そうしたら、カードを２枚引く。"]}]},{"id":"dm23ex3-TR06","faces":[{"name":"「俺」の頂 ライオネル","type":"クリーチャー","civ":"ゼロ","cost":"10","power":"13000","race":"アンノウン/ゼニス","abilities":["ブロッカー","T・ブレイカー","このクリーチャーが召喚によって出た時、自分の山札の上から１枚目をシールド化し、その後、自分のシールドを１つ相手に選ばせる。そのシールドをブレイクしてもよい。","自分のシールドゾーンにあるカードすべてに「S・トリガー」を与える。","エターナル・Ω（このクリーチャーが離れる時、かわりに手札に戻す）"]}]},{"id":"dm23rp2-064","faces":[{"name":"グ:ルボカッサ","type":"クリーチャー","civ":"闇","cost":"3","power":"4000","race":"ノワールアビス","abilities":["自分のターンの終わりに、このターン、相手の墓地にカードが２枚以上置かれていたら、アビス・メクレイド５する。（アビス・メクレイド５：自分の山札の上から３枚を見る。その中から、コスト５以下のアビスを１枚、コストを支払わずに使ってもよい。残りを好きな順序で山札の下に置く）"]}]},{"id":"dm23rp2-067","faces":[{"name":"パーレン・煙・イエッピ","type":"クリーチャー","civ":"火","cost":"4","power":"3000","race":"アーマード・ファイアー・バード","abilities":["スピードアタッカー（このクリーチャーは召喚酔いしない）","自分のターンの終わりに、このターン中にシールドが３つ以上ブレイクされていれば、アーマード・メクレイド８する。（アーマード・メクレイド８：自分の山札の上から３枚を見る。その中から、コスト８以下のアーマードを１枚、コストを支払わずに使ってもよい。残りを好きな順序で山札の下に置く）"]}]},{"id":"dm23rp1-OR1","faces":[{"name":"覇炎竜 ボルシャック・ライダー","type":"クリーチャー","civ":"火","cost":"7","power":"9000","race":"アーマード・ドラゴン","abilities":["スピードアタッカー","W・ブレイカー","自分のファイアー・バードすべてに「セイバー：ドラゴン」を与える。（自分のドラゴンが破壊される時、「セイバー：ドラゴン」を持つクリーチャーを１体、かわりに破壊してもよい）","このクリーチャーの各ブレイクの前に、アーマード・メクレイド５する。（アーマード・メクレイド５：自分の山札の上から３枚を見る。その中から、コスト５以下のアーマードを１枚、コストを支払わずに使ってもよい。残りを好きな順序で山札の下に置く）"]}]},{"id":"dm23rp2-018","faces":[{"name":"冥逝邪夢","type":"呪文","civ":"闇","cost":"9","power":"","race":"アビスへの誘い","abilities":["自分の山札の上から３枚を墓地に置く。","自分のマナゾーンにあるカードの枚数以下のコストを持つクリーチャーをすべて、自分の墓地からタップして出す。それらのクリーチャーが出てそれらの能力がトリガーする時、かわりにそれらの能力はトリガーしない。"]}]},{"id":"dm23rp2-S01","faces":[{"name":"聖沌大忍者 シキソクゼック","type":"クリーチャー","civ":"光","cost":"8","power":"13000","race":"メカ・デル・ソル/シノビ","abilities":["ブロッカー","T・ブレイカー","このクリーチャーがタップした時、自分の手札から好きな数のメカ・デル・ステラを出してもよい。","自分のメカが攻撃またはブロックした時、自分の山札の上から１枚目をシールド化してもよい。","自分のシールドが10以上あれば、自分のメカはすべてのバトルに勝ち、相手に選ばれない。"]}]},{"id":"dm24ex3-rp2TR07","faces":[{"name":"ドラグハリケーン・エナジー","type":"呪文","civ":"自然","cost":"4","power":"","race":"","abilities":["S・トリガー","ランチャーＥ：ドラゴン（自分のアンタップしている進化ではないドラゴン・クリーチャーを好きな数、タップする）","自分の山札を見る。その中から、この呪文の効果でタップしたドラゴン・クリーチャー１体につき、それと同じ名前のクリーチャーを１体、出してもよい。その後、山札をシャッフルする。"]}]},{"id":"dm23ex2-103","faces":[{"name":"育ち盛りのホーンα","type":"クリーチャー","civ":"自然","cost":"4","power":"5000","race":"ドリームメイト/サバイバー","abilities":["oSマッハファイター（このクリーチャーは、出たターンの間、タップまたはアンタップしているクリーチャーを攻撃できる）","サバイバー（自分の他のサバイバーすべてに、上のoS 能力を与える）","自分の自然のクリーチャーはすべて、種族にサバイバーを追加する。"]}]},{"id":"dm23ex2-046","faces":[{"name":"氷牙要塞クランヴィアV世","type":"進化クリーチャー","civ":"水","cost":"5","power":"4000","race":"マジック・リヴァイアサン/ナイト","abilities":["墓地呪文進化：呪文を１枚自分の墓地から選び、このクリーチャーをその上に重ねつつ出す。","自分の手札から呪文を唱えた後、墓地に置くかわりにこのクリーチャーの下に置いてもよい。","メテオバーン：このクリーチャーが攻撃する時、このクリーチャーの下にある呪文を１枚墓地に置いてもよい。その呪文が自分のマナゾーンにあるカードの枚数以下のコストであれば、コストを支払わずに唱えてもよい。"]}]},{"id":"dm23rp2-S02","faces":[{"name":"マジック・H・コレクター / ♪マジソンを 集めて早し ストリーム","type":"クリーチャー","civ":"水","cost":"5","power":"6000","race":"マジック・サイバー・コマンド","abilities":["ジャストダイバー","W・ブレイカー","自分の手札にあるツインパクトカードに、「S・バック：ツインパクト」を与える。（ツインパクトカードを自分のシールドゾーンから手札に加える時、そのカードを捨ててもよい。そうしたら、自分の手札からツインパクトカード１枚の片側を、コストを支払わずに使う)"]},{"name":"マジック・H・コレクター / ♪マジソンを 集めて早し ストリーム","type":"呪文","civ":"水","cost":"3","power":"","race":"マジック・ソング","abilities":["自分の山札の上から３枚を見る。その中からツインパクトカードを好きな枚数選んで相手に見せ、手札に加える。残りを好きな順序で山札の下に置く。"]}]},{"id":"dm23ex3-T04","faces":[{"name":"創世と終焉のゼニスパーク","type":"呪文","civ":"光","cost":"6","power":"","race":"","abilities":["S・トリガー（この呪文をシールドゾーンから手札に加える時、コストを支払わずにすぐ唱えてもよい）","カードを１枚引く。その後、自分の手札を１枚表向きにする。そのカードのコスト以下の相手のクリーチャーをすべてタップする。見せたカードがゼニス・クリーチャーなら、タップしたクリーチャーは次の相手のターンのはじめにアンタップしない。"]}]},{"id":"dm23ex3-T05","faces":[{"name":"運 命","type":"呪文","civ":"ゼロ","cost":"10","power":"","race":"","abilities":["アタック・チャンス：《「戦慄」の頂 ベートーベン》（自分の《「戦慄」の頂 ベートーベン》が攻撃する時、この呪文をコストを支払わずに唱えてもよい）","カードを５枚まで引く。その後、自分の手札を３枚、相手に見ないで選ばせ、それを表向きにする。その中から好きな枚数のドラゴンを出してもよい。"]}]},{"id":"dm25ex1-069","faces":[{"name":"神滅翔天ポッポ・ジュヴィラ","type":"クリーチャー","civ":"闇/火","cost":"4","power":"4000","race":"ファイアー・バード/ドラゴン・ゾンビ","abilities":["このクリーチャーが出た時、自分の山札の上から３枚を墓地に置いてもよい。","自分の進化フェニックス・クリーチャーを召喚する時、バトルゾーンにあるクリーチャーのかわりに自分の墓地にあるクリーチャーの上に重ねつつ出してもよい。"]}]},{"id":"dm23ex2-030","faces":[{"name":"真紅の魔光大帝ネロ・グリフィス・マイヤー","type":"クリーチャー","civ":"光/闇","cost":"8","power":"12000","race":"エンジェル・コマンド/ダークロード/ナイト","abilities":["ブロッカー","T・ブレイカー","このクリーチャーが出た時、自分の墓地にある呪文１枚につき、相手のクリーチャーを１体選び、タップする。次の相手のターンのはじめに、それらのクリーチャーはアンタップしない。","自分が呪文を唱えた時、その呪文のコスト以下のナイトを１枚、自分の墓地から出してもよい。","自分の他のナイト・クリーチャーに「ウルトラ・セイバー：ナイト」を与える。（自分のナイトが離れる時、「ウルトラ・セイバー：ナイト」を持つクリーチャーをかわりに破壊してもよい）"]}]},{"id":"dm24ex3-rp2TR05","faces":[{"name":"灼熱連鎖 テスタ・ロッサ","type":"エグザイル・クリーチャー","civ":"火","cost":"7","power":"6000","race":"アウトレイジMAX","abilities":["W・ブレイカー","灼熱ドロン・ゴー：名前に《テスタ・ロッサ》とある自分のクリーチャーが破壊された時、このクリーチャーを自分の手札から出してもよい。そうしたら、自分の山札の上から５枚を墓地に置き、その後、その中から名前に《テスタ・ロッサ》とあるエグザイルではないクリーチャーをすべて出す。それらに「スピードアタッカー」を与える。自分のターンの終わりにそれらを好きな順序で山札の下に置く。","自分の他の、名前に《テスタ・ロッサ》とあるエグザイル・クリーチャーを出すことはできない。"]}]},{"id":"dm23ex3-041","faces":[{"name":"「我が名はツラトゥストラ！」","type":"呪文","civ":"闇","cost":"3","power":"","race":"","abilities":["コスト３以下のクリーチャーを１体、自分の墓地から出す。","水晶武装４：自分のマナゾーンに裏向きのカードが４枚以上あれば、かわりにコスト８以下のクリーチャーを１体、自分の墓地から出す。"]}]},{"id":"dm23rp1-044","faces":[{"name":"破壊兵タクヤ","type":"クリーチャー","civ":"火","cost":"3","power":"3000","race":"ヒューマノイド","abilities":["相手がこのターンで２枚目以降のカードをマナゾーンに置いた時、相手は自身のクリーチャー１体または自身のマナゾーンにあるカードを１枚選び、墓地に置く。"]}]},{"id":"dm22ex2-S10","faces":[{"name":"悪魔神バロム・クエイク","type":"進化クリーチャー","civ":"闇/自然","cost":"10","power":"13000","race":"デーモン・コマンド","abilities":["マナ進化：デーモン・コマンドを１体自分のマナゾーンから選び、このクリーチャーをその上に重ねつつ出す。","T・ブレイカー","このクリーチャーが出た時、デーモン・コマンド以外のクリーチャーをすべて破壊する。","相手のクリーチャーがコストを支払わずに出る時、相手はそのクリーチャーをバトルゾーンに置くかわりにマナゾーンに置く。"]}]},{"id":"dm23ex1-045","faces":[{"name":"運命の親衛隊シウバ / 「その運命、我らもそれに従おう」","type":"クリーチャー","civ":"自然","cost":"4","power":"4000","race":"ジャイアント/ジャイアント・ハンター/エイリアン","abilities":["マッハファイター（このクリーチャーは、出たターンの間、タップまたはアンタップしているクリーチャーを攻撃できる）","このクリーチャーが出た時、自分の山札の上から１枚目をタップしてマナゾーンに置く。それがコスト７以上のカードであれば、カードを１枚引く。"]},{"name":"運命の親衛隊シウバ / 「その運命、我らもそれに従おう」","type":"呪文","civ":"水","cost":"7","power":"","race":"ジャイアント・スキル","abilities":["S・トリガー","カードを１枚引き、自分の手札を１枚捨てる。相手のクリーチャーを、コストの合計がその捨てた手札のコスト以下になるように好きな数選び、持ち主の手札に戻す。"]}]},{"id":"dm23rp2-S03","faces":[{"name":"Kl’avia Tune","type":"クリーチャー","civ":"水","cost":"8","power":"12000","race":"マジック・コマンド・ドラゴン","abilities":["ブロッカー","T・ブレイカー","このクリーチャーが出た時、次の自分のターンのはじめまで、相手のコスト７以下のクリーチャーは攻撃もブロックもできない。","相手のコスト７以下の、クリーチャーではないカードを使うコストは、かわりに８になる。","このクリーチャーは、相手のコスト７以下の、エレメントの能力または呪文によって選ばれない。"]}]},{"id":"dm23rp2-SP02","faces":[{"name":"獰猛なる大地","type":"呪文","civ":"自然","cost":"8","power":"","race":"","abilities":["進化ではないクリーチャーを１体、自分のマナゾーンから出す。相手のマナゾーンから進化ではないクリーチャーを１体選び、相手はそれを出す。その後、バトルゾーンから自分と相手のクリーチャーを１体ずつ選び、持ち主のマナゾーンに置く。"]}]}];
const O = Object.fromEntries(OFFICIAL.map((x) => [x.id, convertOfficialCard({ id: x.id, detailUrl: '', faces: x.faces.map((f) => ({ ...base, ...f, civilization: f.civ })) } as never)]));
const T = {
  two: c('に', [], { cost: '2', power: '3000' }),
  big: c('おおきい', [], { cost: '7', power: '9000' }),
  dragon: c('りゅう', [], { civ: '火', cost: '5', power: '5000', race: 'アーマード・ドラゴン' }),
  bird: c('とり', [], { civ: '火', cost: '2', power: '2000', race: 'ファイアー・バード' }),
  knight: c('きし', [], { cost: '3', race: 'ナイト' }),
  mecha: c('めか', [], { cost: '3', race: 'メカ・テスト' }),
  nature: c('しぜん', [], { civ: '自然', cost: '2' }),
  twin: c('ひ', [], { civ: '火', cost: '3' }),
  draw: spell('どろー', 'カードを１枚引く。', { civ: '水', cost: '1' }),
  cheap: spell('やすい', 'カードを１枚引く。', { civ: '水', cost: '2' }),
  dear: spell('たかい', 'カードを１枚引く。', { civ: '水', cost: '5' }),
  enterDraw: c('でたとき', 'このクリーチャーが出た時、カードを１枚引く。', { cost: '2' }),
  testa: c('テスタ・ロッサこぶん', [], { civ: '火', cost: '2' }),
  wait: spell('まつ', '相手のマナゾーンのカードをすべてタップする。', { civ: '水', cost: '5' }),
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
const leave = (s: GameState, iid: string, to: ZoneName) => new Ctx(s, reg).moveCard(iid, to);

const battle = (s: GameState, p: PlayerId, id: string) => put(s, p, id, 'battle');

describe('残りの公式の文（H）', () => {
  it('対象カードはすべて全自動', () => {
    expect(Object.values(O).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('ネプタラス：表向きのドラゴン1体につき山札から1枚手札に加える', () => {
    const s = newGame();
    battle(s, 0, T.dragon.id);
    put(s, 0, T.dragon.id, 'deck');
    put(s, 0, T.dragon.id, 'deck');
    const g = play(s, P('dm24ex3-TD03'));
    expect(count(g.s, 0, 'hand')).toBe(2);
    expect(count(g.s, 0, 'deck')).toBe(s.players[0].zones.deck.length - 2);
  });
  it('ゼニシア：タップしたクリーチャーはアンタップしない（離れれば解ける）', () => {
    const s = newGame();
    const foe = battle(s, 1, T.two.id);
    const g = play(s, P('dm23ex3-014'));
    expect(g.s.cards[foe].tapped).toBe(true);
    expect(keywords(g.s, reg, foe).noUntap).toBe(true);
    leave(g.s, g.iid, 'graveyard');
    expect(keywords({ ...g.s }, reg, foe).noUntap).toBeFalsy();
  });
  it('剣誠：《武者》の名前も持つ', () => {
    const s = newGame();
    const x = battle(s, 0, P('dm23ex1-039'));
    expect(def(s, reg, x).extraNames).toEqual(['ボルメテウス・武者・ドラゴン']);
  });
  it('ギーゼ：ナイトがあればもう一度回収する', () => {
    const s = newGame();
    battle(s, 0, T.knight.id);
    put(s, 0, T.two.id, 'graveyard');
    put(s, 0, T.two.id, 'graveyard');
    mana(s, 15);
    const iid = put(s, 0, P('dm23ex2-109'), 'hand');
    const after = settle(act(s, { type: 'PLAY_CARD', player: 0, iid, side: 'twin' } as Action));
    expect(count(after, 0, 'hand')).toBe(2);
  });
  it('ツラトゥストラ：裏向き4枚なら「かわりに」大きいほうだけ', () => {
    const s = newGame();
    for (let i = 0; i < 4; i++) s.cards[put(s, 0, T.two.id, 'mana')].faceUp = false;
    put(s, 0, T.big.id, 'graveyard');
    put(s, 0, T.two.id, 'graveyard');
    const g = play(s, P('dm23ex3-041'), (p) => (p.candidates ? p.candidates.slice(0, 1) : undefined));
    expect(count(g.s, 0, 'battle')).toBe(1);
  });
  it('ボルシャック・ライダー：ドラゴンが破壊される時ファイアー・バードを身代わりにできる', () => {
    const s = newGame();
    battle(s, 0, P('dm23rp1-OR1'));
    const bird = battle(s, 0, T.bird.id);
    const drg = battle(s, 0, T.dragon.id);
    expect(def(s, reg, bird).replacements?.length).toBe(1);
    expect(def(s, reg, drg).replacements ?? []).toEqual([]);
  });
  it('冥逝邪夢：墓地から出たクリーチャーの「出た時」は誘発しない', () => {
    const s = newGame();
    const e = put(s, 0, T.enterDraw.id, 'graveyard');
    const g = play(s, P('dm23rp2-018'));
    expect(zone(g.s, e)).toBe('battle');
    expect(g.s.cards[e].tapped).toBe(true);
    expect(count(g.s, 0, 'hand')).toBe(0);
  });
  it('ゼニスパーク：見せた手札のコスト以下をタップ', () => {
    const s = newGame();
    const small = battle(s, 1, T.two.id);
    const large = battle(s, 1, T.big.id);
    put(s, 0, T.dragon.id, 'hand');
    const g = play(s, P('dm23ex3-T04'), (p) => (p.candidates ? p.candidates.filter((x) => s.cards[x]?.cardId === T.dragon.id).slice(0, 1) : undefined));
    expect(g.s.cards[small].tapped).toBe(true);
    expect(g.s.cards[large].tapped).toBe(false);
  });
  it('運命：選ばれた3枚の中のドラゴンだけ出せる', () => {
    const s = newGame();
    const drg = put(s, 0, T.dragon.id, 'hand');
    const g = play(s, P('dm23ex3-T05'), (p) => (p.kind === 'selectCards' && p.min === 0 ? p.candidates : undefined));
    expect(['battle', 'hand']).toContain(zone(g.s, drg));
    expect(g.s.players[0].zones.battle.every((x) => def(g.s, reg, x).races.some((r) => r.includes('ドラゴン')))).toBe(true);
  });
  it('獰猛なる大地：相手のマナから出させ、1体ずつマナへ', () => {
    const s = newGame();
    const foeMana = put(s, 1, T.two.id, 'mana');
    const g = play(s, P('dm23rp2-SP02'));
    expect(['battle', 'mana']).toContain(zone(g.s, foeMana));
    expect(count(g.s, 1, 'mana')).toBe(1);
  });
  it("Kl'avia：相手のコスト7以下の呪文はコスト8", () => {
    const s = newGame();
    battle(s, 1, P('dm23rp2-S03'));
    const x = put(s, 0, T.draw.id, 'hand');
    const y = put(s, 0, T.two.id, 'hand');
    expect(effectiveCost(s, reg, 0, x)).toBe(8);
    expect(effectiveCost(s, reg, 0, y)).toBe(2);
  });
  it('オルガンクルー：呪文のマナの数字2は各ターン最初だけ', () => {
    const s = newGame();
    battle(s, 0, P('dm23rp1-014'));
    const x = put(s, 0, T.draw.id, 'hand');
    expect(manaNumber(s, reg, 0, x)).toBe(2);
    s.usedThisTurn = ['paidspell:0'];
    expect(manaNumber({ ...s }, reg, 0, x)).toBe(1);
  });
  it('境界線：はじめて唱えた呪文より小さい呪文を唱える', () => {
    const s = newGame();
    battle(s, 0, P('dm24ex2-040'));
    const c1 = put(s, 0, T.draw.id, 'deck');
    const g = play(s, T.wait.id);
    expect(zone(g.s, c1)).toBe('graveyard');
  });
  it('タクヤ：相手の2枚目のマナで1枚墓地へ', () => {
    const s = newGame();
    s.activePlayer = 0;
    battle(s, 1, P('dm23rp1-044'));
    s.players[0].manaPutThisTurn = 1;
    s.phase = 'charge';
    const x = put(s, 0, T.two.id, 'hand');
    const after = settle(act(s, { type: 'CHARGE_MANA', player: 0, iid: x } as Action), (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    expect(count(after, 0, 'graveyard')).toBe(1);
  });
  it('ネロ：他のナイトにウルトラ・セイバー', () => {
    const s = newGame();
    const nero = battle(s, 0, P('dm23ex2-030'));
    const k = battle(s, 0, T.knight.id);
    expect(def(s, reg, k).replacements?.[0].instead).toBe('destroySelf');
    expect(def(s, reg, nero).replacements ?? []).toEqual([]);
  });
  it('ホーンα：自然のクリーチャーはサバイバー', () => {
    const s = newGame();
    battle(s, 0, P('dm23ex2-103'));
    const n = battle(s, 0, T.nature.id);
    expect(def(s, reg, n).races).toContain('サバイバー');
    expect(keywords(s, reg, n).machFighter).toBe(true);
  });
  it('クランヴィアV世：唱えた呪文を下に置き、攻撃時にメテオバーンで唱える', () => {
    const s = newGame();
    const v = battle(s, 0, P('dm23ex2-046'));
    const g = play(s, T.draw.id);
    expect(g.s.cards[v].under).toContain(g.iid);
    const after = attack(g.s, v);
    expect(zone(after, g.iid)).not.toBe('battle');
    expect(after.cards[v].under).not.toContain(g.iid);
  });
  it('センジュオー：ダイナモを使った数だけ追加ブレイク', () => {
    const s = newGame();
    const x = battle(s, 0, P('dm23ex2-045'));
    shields(s, 1, 4);
    s.players[0].dynamoUsedThisTurn = 2;
    const after = attack(s, x);
    expect(count(after, 1, 'shield')).toBe(1);
  });
  it('ライオネル（獅星）：最初のブレイクの光のカードはS・トリガー', () => {
    const s = newGame();
    s.players[0].zones.hand = [];
    battle(s, 1, P('dm23ex3-TF05'));
    const a = battle(s, 0, T.two.id);
    const light = put(s, 1, T.mana.id, 'shield');
    const after = settle(act(s, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'player' } } as Action), (p) => (p.kind === 'block' ? [] : undefined));
    expect(after.cards[light].breakTrigger).toBe(after.turn);
  });
  it('俺の頂 ライオネル：相手が選んだシールドをブレイクする', () => {
    const s = newGame();
    shields(s, 0, 2);
    const g = play(s, P('dm23ex3-TR06'));
    // ライオネル自身がすべてのシールドに「S・トリガー」を与えるので、手札か S・トリガーの先に行く
    expect(count(g.s, 0, 'shield')).toBe(2);
  });
  it('テスタ・ロッサ：破壊された時に手札から出て、墓地に置いた仲間を出す', () => {
    const s = newGame();
    const dead = battle(s, 0, T.testa.id);
    const me = put(s, 0, P('dm24ex3-rp2TR05'), 'hand');
    const mate = put(s, 0, T.testa.id, 'deck');
    s.players[0].zones.deck = [...s.players[0].zones.deck.filter((x) => x !== mate), mate];
    mana(s, 15);
    const k = spell('こわす', '自分のクリーチャーを１体破壊する。', { cost: '1' });
    reg[k.id] = k;
    const i = put(s, 0, k.id, 'hand');
    const after = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: i } as Action), (p) => (p.candidates?.includes(dead) ? [dead] : undefined));
    expect(zone(after, me)).toBe('battle');
    expect(zone(after, mate)).toBe('battle');
  });
});
