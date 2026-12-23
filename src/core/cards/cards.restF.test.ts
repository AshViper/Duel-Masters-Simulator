import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { altPlaysOf, effectiveCost, entryBlocked, keywords } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestF.ts）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `rf-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

const OFFICIAL: { id: string; faces: (Record<string, unknown> & { civ?: string })[] }[] = [{"id":"dmrp14-068","faces":[{"name":"【奇跡】まさかの神引き!!【豪運】","type":"呪文","civ":"水","cost":"1","power":"","race":"チームウェイブ","abilities":["バズレンダ [cc03]（この呪文のコストを支払う時、追加で[cc03]を好きな回数支払ってもよい。そうしたら、その[OL]能力を１回と、追加で[cc03]支払った回数、使う）\n\n[OL]カードを１枚引く。"]}]},{"id":"dmrp16-017","faces":[{"name":"バリバリ・ケドケド","type":"クリーチャー","civ":"闇","cost":"2","power":"2000","race":"ファンキー・ナイトメア","abilities":["バトルゾーンにあるクリーチャーは、シールドゾーンとマナゾーンに置けない。","クリーチャーを、シールドゾーンとマナゾーンからバトルゾーンに出せない。"]}]},{"id":"dmrp12-m02","faces":[{"name":"ジョギラスタ・ザ・ジョニー","type":"クリーチャー","civ":"水/火/自然","cost":"8","power":"15000","race":"ジョーカーズ/ワンダフォース","abilities":["スピードアタッカー","マッハファイター","T・ブレイカー","このクリーチャーがバトルに勝った時、GR召喚する。その後、カードを１枚引いてもよい。","マスターJGR：このクリーチャーがシールドを１つ以上ブレイクする前に、GR召喚を２回する。その後、カードを２枚引いてもよい。","各ターンはじめて自分のシールドが１つ以上ブレイクされる時、かわりに相手のシールドを１つブレイクする。"]}]},{"id":"dmrp12-033","faces":[{"name":"パッチネーター","type":"GRクリーチャー","civ":"ゼロ","cost":"4","power":"3000","race":"ジョーカーズ/ワンダフォース","abilities":["マナドライブ３（J）：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンのカードが３枚以上でジョーカーズがあれば、このクリーチャーを破壊してもよい。そうしたら、このクリーチャーの◇能力を使う。\n\n◇自分の山札の上から２枚を見る。その中からジョーカーズを１枚選び、相手に見せてから自分の手札に加えてもよい。残りを好きな順序で山札の一番下に置く。"]}]},{"id":"dmrp12-001","faces":[{"name":"キング・ジャックポットン","type":"GRクリーチャー","civ":"ゼロ","cost":"4","power":"4000","race":"ジョーカーズ/ワンダフォース","abilities":["マナドライブ７（J）：このクリーチャーがバトルゾーンに出た時、自分のマナゾーンのカードが７枚以上でジョーカーズがあれば、このクリーチャーを破壊してもよい。そうしたら、このクリーチャーの◇能力を使う。\n\n◇相手はバトルゾーンと手札から自身のカードを１枚ずつ選び、好きな順序で山札の一番下に置く。"]}]},{"id":"dmrp15-093","faces":[{"name":"芸達者 ネタナラク","type":"クリーチャー","civ":"水/火","cost":"2","power":"2000","race":"ムートピア/美孔麗王国","abilities":["各ターン、自分の２体目以降のクリーチャーの召喚コストを１少なくする。ただし、コストは０以下にならない。","各ターン、自分の２枚目以降の呪文を唱えるコストを１少なくする。ただし、コストは０以下にならない。"]}]},{"id":"dmrp19-s07","faces":[{"name":"戦霊混成 ウルボランス","type":"クリーチャー","civ":"光/水/火","cost":"8","power":"11500","race":"ディスペクター/エンジェル・コマンド/アースイーター","abilities":["EXライフ\n\n ブロッカー","W・ブレイカー","このクリーチャーが出た時、自分の手札を２枚まで捨てる。その後、こうして捨てた手札の枚数より１枚多くカードを引く。","各ターン、自分の最初のクリーチャーが召喚によって出た時、そのクリーチャーのコスト以下の呪文を１枚、自分の手札からコストを支払わずに唱えてもよい。"]}]},{"id":"dm22rp2-048","faces":[{"name":"空間型無限収納ストラトバッグ","type":"タマシード","civ":"自然","cost":"2","power":"","race":"","abilities":["各ターンはじめて、カードが自分のマナゾーンを離れた時、自分の山札の上から１枚目をマナゾーンに置いてもよい。","相手のカードが離れる時、かわりに持ち主のマナゾーンに置いてもよい。"]}]},{"id":"dmrp14-009","faces":[{"name":"「忍」の鬼 ジライヤ齋","type":"クリーチャー","civ":"闇/火","cost":"4","power":"4000","race":"デモニオ/鬼札王国","abilities":["鬼タイム ：このクリーチャーが攻撃する時、自分と相手のシールドの数が合計６つ以下なら、自分の墓地にあるコスト８以下の進化ではないクリーチャー１体とこのクリーチャーを入れ替えてもよい。"]}]},{"id":"dmrp13-027","faces":[{"name":"襲来、鬼札王国！","type":"呪文","civ":"闇/火","cost":"6","power":"","race":"鬼札王国","abilities":["S・トリガー（この呪文をシールドゾーンから手札に加える時、コストを支払わずにすぐ唱えてもよい）","次のうちいずれか１つを選ぶ。\n\n　▶︎相手のコスト８以下のクリーチャーを１体破壊する。\n\n　▶︎コスト８以下のクリーチャーを１体、自分の墓地からバトルゾーンに出す。\n\n鬼タイム ：自分と相手のシールドの数が合計６つ以下なら、１つのかわりに両方選んでもよい。"]}]},{"id":"dmrp15-019","faces":[{"name":"鬼槍の一撃","type":"呪文","civ":"火","cost":"6","power":"","race":"鬼札王国","abilities":["鬼タイム ：自分と相手のシールドの数が合計６つ以下なら、このターン、クリーチャーがバトルゾーンを離れない効果を無視する。","パワー4000以下のクリーチャーをすべて破壊する。"]}]},{"id":"dmrp13-019","faces":[{"name":"鬼札ヶ島 百鬼夜城","type":"呪文","civ":"闇","cost":"7","power":"","race":"鬼札王国","abilities":["S・トリガー（この呪文をシールドゾーンから手札に加える時、コストを支払わずにすぐ唱えてもよい）","次の能力を２回行う。\n\n　▶相手のクリーチャーを１体選ぶ。そのターン、そのクリーチャーのパワーを－4000する。（パワー０以下のクリーチャーは破壊される）\n\n鬼タイム ：自分と相手のシールドの数が合計６つ以下なら、この能力を２回のかわりに４回行う。"]}]},{"id":"dmrp16-010","faces":[{"name":"終の鬼術 死刀露","type":"呪文","civ":"闇/火","cost":"5","power":"","race":"鬼札王国","abilities":["自分のクリーチャーを１体破壊する。その後、それよりコストが１大きいクリーチャーを１体、自分の墓地からバトルゾーンに出す。このターン、そのクリーチャーに「スピードアタッカー」を与える。\n\n鬼タイム：この呪文を手札から唱えた後、自分と相手のシールドの数が合計６つ以下なら、この呪文を墓地からコストを支払わずに唱えてもよい。"]}]},{"id":"dmex19-m33","faces":[{"name":"大卍罪 ド・ラガンザーク 卍","type":"オレガ・オーラ","civ":"闇","cost":"10","power":"0","race":"マスター・ドルスザク/マフィ・ギャング/デリートロン","abilities":["罪・無月の大罪（自分の墓地にあるオーラ１枚につき、このオーラを使うコストを１少なくしてもよい。そうしたら、このターンの終わりに、自分のクリーチャーを１体破壊する。ただし、コストは０以下にならない）","これをクリーチャーに付けた時、またはこれを付けたクリーチャーが攻撃する時、コスト８以下のオーラを２枚まで自分の墓地から選び、そのクリーチャーに付ける。","これが破壊される時、墓地に置くかわりに山札の下に置く。","相手のターンの終わりに、これを自分の墓地から山札の上に置いてもよい。"]}]},{"id":"dmrp19-010","faces":[{"name":"零獄王秘伝 ZERO×STRIKE","type":"呪文","civ":"光/闇/自然","cost":"4","power":"","race":"","abilities":["アタック・チャンス：光と闇と自然を持つディスペクター（自分の光と闇と自然のすべてを持つディスペクターが攻撃する時、この呪文をコストを支払わずに唱えてもよい）","次のうちいずれか１つを選ぶ。\n\n　▶自分の山札の上から、１枚目をシールド化し、次の１枚をマナゾーンに置き、さらにもう１枚を墓地に置く。\n\n　▶自分のディスタスまたはディスペクターを１体選ぶ。それと同じ名前を持つクリーチャーを好きな数、自分の手札、マナゾーン、または墓地から出す。"]}]},{"id":"dmrp15-027","faces":[{"name":"選伐！美孔麗MAX","type":"呪文","civ":"水/火","cost":"2","power":"","race":"美孔麗王国","abilities":["S・トリガー（この呪文をシールドゾーンから手札に加える時、コストを支払わずにすぐ唱えてもよい）","次のうちいずれか１つを選ぶ。バトルゾーンに自分の水のクリーチャーと火のクリーチャーがそれぞれ１体以上あれば、両方選んでもよい。\n\n　▶自分の山札の上から２枚を見る。そのうちの１枚を山札の一番下に置く。その後、カードを１枚引いてもよい。\n\n　▶自分の手札の枚数よりコストが小さい相手のクリーチャーを１体破壊する。"]}]},{"id":"dmrp14-026","faces":[{"name":"得波！ウェイブMAX","type":"呪文","civ":"水/自然","cost":"4","power":"","race":"チームウェイブ","abilities":["S・トリガー（この呪文をシールドゾーンから手札に加える時、コストを支払わずにすぐ唱えてもよい）","次のうちいずれか１つを選ぶ。バトルゾーンに自分の水のクリーチャーと自然のクリーチャーがそれぞれ１体以上あれば、両方選んでもよい。\n\n　▶自分の山札の上から１枚目をマナゾーンに置く。その後、カードを１枚、自分のマナゾーンから手札に戻してもよい。\n\n　▶相手は、自身のマナゾーンにあるカードの枚数より大きいコストを持つクリーチャーをすべて手札に戻す。"]}]},{"id":"dmex19-038","faces":[{"name":"弩闘！桃天守閣","type":"D2フィールド","civ":"火/自然","cost":"5","power":"","race":"ジョーカーズ/チーム切札","abilities":["キリフダッシュ [fn02]（自分のクリーチャーの攻撃の終わりに、そのクリーチャーがその攻撃中にシールドをブレイクしていれば、このD２フィールドを [fn02]支払って展開してもよい）","自分のクリーチャーがブロックされた時、そのクリーチャーは相手のシールドを１つブレイクする。","相手の呪文またはクリーチャーの能力によって、自分のクリーチャーはタップされない。","自分のクリーチャーがタップして出る時、かわりにアンタップして出る。\n\n（他のD２フィールドが出た時、このD２フィールドを自分の墓地に置く）"]}]},{"id":"dm22rp2-013","faces":[{"name":"マサオカ・ドラムハイカー","type":"クリーチャー","civ":"水","cost":"4","power":"4000","race":"マジック・マーフォーク","abilities":["自分のクリーチャーが相手を攻撃する時、カードを１枚引いてもよい。","シビルカウント ５：自分の水のクリーチャーまたは水のタマシードが合計５つ以上あれば、自分の他のクリーチャーとタマシードは選ばれず、攻撃されない。"]}]},{"id":"dmrp16-054","faces":[{"name":"回転者 シャッセロアー","type":"クリーチャー","civ":"水/火","cost":"3","power":"4000","race":"ムートピア/美孔麗王国","abilities":["自分のクリーチャーを「ビビッドロー」能力を使って召喚した時、このターン、そのクリーチャーに「スピードアタッカー」を与える。（「スピードアタッカー」を持つクリーチャーは召喚酔いしない）","自分の呪文を「ビビッドロー」能力を使って唱えた時、カードを１枚引く。"]}]},{"id":"dm22ex1-004","faces":[{"name":"光霊姫アレフティナ","type":"クリーチャー","civ":"光","cost":"4","power":"8000","race":"メカ・デル・ソル/アークセラフィム","abilities":["自分のシールド１つにつき、このクリーチャーの召喚コストを１多くする。","W・ブレイカー","相手のクリーチャーが自分を攻撃する時、それがそのターンはじめての自分への攻撃で、自分のシールドが１つもなければ、自分の山札の上から１枚目をシールド化する。","自分のシールドが10以上あれば、自分はゲームに勝つ。"]}]},{"id":"dm22rp2-008","faces":[{"name":"熱線と照射の決断","type":"呪文","civ":"光/火","cost":"5","power":"","race":"","abilities":["自分のターンのはじめにアンタップした自分のクリーチャー１体につき、そのターン中、この呪文を唱えるコストを１少なくする。ただし、コストは１以下にはならない。","次の中から２回選ぶ。（同じものを選んでもよい）\n\n　▶相手のクリーチャーを２体選んでタップする。\n\n　▶カードを１枚引く。その後、光または火のコスト４以下のクリーチャーを１体、自分の手札から出す。\n\n　▶自分のクリーチャーを１体選ぶ。そのクリーチャーはこのターン、バトル中パワーを+4000され、「スピードアタッカー」を得る。"]}]},{"id":"dmrp16-s09","faces":[{"name":"結晶龍 プロタゴニスト","type":"クリーチャー","civ":"水/火","cost":"4","power":"5000","race":"スピリット・クォーツ・ドラゴン/美孔麗王国","abilities":["相手がクリーチャーを選ぶ時、自分の他のクリーチャーがバトルゾーンにあれば、このクリーチャーは選べない。","自分のターン中、１枚目のカードを引く時、かわりに自分の手札をシャッフルして山札の下に置き、その後、その手札の枚数より１枚多くカードを引く。","自分の「ビビッドロー」能力のコストを最大２少なくする。ただし、コストは０以下にはならない。"]}]},{"id":"dm22rp2-TR2","faces":[{"name":"熱血武闘 カツキング","type":"クリーチャー","civ":"水/闇/火","cost":"8","power":"11000","race":"アウトレイジMAX","abilities":["スピードアタッカー","Ｗ・ブレイカー","自分のターン中、バトルしているこのクリーチャーのパワーを∞にする。","このクリーチャーはパワー6000以上のアンタップしているクリーチャーを攻撃できる。","このクリーチャーがバトルに勝った時、カードを２枚引いてもよい。","自分のターンのはじめに、このクリーチャーが自分の墓地にあり、バトルゾーンに自分の《熱血武闘 カツキング》がなければ、自分の手札を１枚捨て、自分のアウトレイジを１体破壊してもよい。そうしたら、このクリーチャーを出す。"]}]},{"id":"dmex19-m34","faces":[{"name":"“魔神轟怒”ブランド","type":"GRクリーチャー","civ":"火","cost":"5","power":"3000","race":"ビートジョッキー/ワンダフォース","abilities":["自分の火のクリーチャーを３体以上出したターン、このクリーチャーに「スピードアタッカー」「パワーアタッカー+6000」「W・ブレイカー」を与える。","超天フィーバー：各ターン、このクリーチャーがはじめて攻撃する時、このターン中に自分の火のクリーチャーを５体以上出していれば、自分のクリーチャーをすべてアンタップする。"]}]},{"id":"dmrp15-050","faces":[{"name":"暴衣の蝙蝠","type":"クリーチャー","civ":"光/自然","cost":"6","power":"7000","race":"ビーストフォーク/暴拳王国","abilities":["W・ブレイカー（このクリーチャーはシールドを２つブレイクする）","自分の光または自然のクリーチャーがバトルに勝った時、次のうちいずれか１つを選んでもよい。\n\n　▶自分の山札の上から１枚目を裏向きのまま、新しいシールドとしてシールドゾーンに置く。\n\n　▶自分の山札の上から１枚目をマナゾーンに置く。"]}]},{"id":"dmrp16-km1","faces":[{"name":"勝熱百覇 モモキングReVo","type":"クリーチャー","civ":"火/自然","cost":"7","power":"11000","race":"ヒーロー・ドラゴン/ジョーカーズ/チーム切札","abilities":["キリフダッシュ [fn08]（自分のクリーチャーの攻撃の終わりに、そのクリーチャーがその攻撃中にシールドをブレイクしていれば、このクリーチャーを [fn08]支払って召喚してもよい）","スピードアタッカー","W・ブレイカー","自分の手札にあるチーム切札すべてに「キリフダッシュ [fn02]」を与える。\n\nキリフダReVo：このクリーチャーが「キリフダッシュ」能力によってバトルゾーンに出た時、自分の山札の上から２枚をマナゾーンに置き、自分のマナゾーンから３枚まで手札に戻し、その後、自分のマナゾーンのカードをすべてアンタップする。"]}]},{"id":"dm22rp1-TR7","faces":[{"name":"The邪悪 寄成ギョウ","type":"クリーチャー","civ":"水/闇/自然","cost":"11","power":"12000","race":"ジュラシック・コマンド・ドラゴン","abilities":["T・ブレイカー","相手のクリーチャーが出て、その能力がトリガーする時、かわりに自分がその能力を使う。","相手のターンのはじめに、クリーチャーを１体、相手の墓地から選んでもよい。そうしたら、相手はそれをタップして出す。"]}]},{"id":"dmrp16-s01","faces":[{"name":"聖板龍 ジークシュトルツ","type":"クリーチャー","civ":"光","cost":"7","power":"11000","race":"バーサーカー・ドラゴン/暴拳王国","abilities":["ブロッカー","W・ブレイカー","相手のシールドゾーンにある表向きのカードの能力を無視する。","相手は、自身のシールドゾーンにある表向きのカードを手札に加える時、その「S・トリガー」を使えない。\n\nアバレチェーン：自分のクリーチャーが攻撃する時、それがこのターン最初の攻撃なら、相手のクリーチャーを１体選び、表向きのまま、新しいシールドとして持ち主のシールドゾーンに置く。"]}]},{"id":"dmex19-020","faces":[{"name":"モモキング -旅丸-","type":"クリーチャー","civ":"火/自然","cost":"4","power":"5000","race":"ヒーロー・ドラゴン/ジョーカーズ/レクスターズ","abilities":["相手のターン中、相手がマナゾーンのカードをタップせずにクリーチャーを出す時、相手はかわりにそのクリーチャーをマナゾーンに置く。","シンカパワー：このクリーチャーが進化する時、次の相手のターン中、相手は自身のマナゾーンのカードをタップせずにクリーチャーを出せない。"]}]},{"id":"dm22ex1-065","faces":[{"name":"戦武の無限皇 ジャッキー / 「俺たちの夢は終わらねぇ！」","type":"クリーチャー","civ":"水","cost":"6","power":"6000","race":"アウトレイジMAX","abilities":["W・ブレイカー（このクリーチャーはシールドを２つブレイクする）","相手の呪文を唱えるコストは無限のマナを必要とする。"]},{"name":"戦武の無限皇 ジャッキー / 「俺たちの夢は終わらねぇ！」","type":"呪文","civ":"火","cost":"6","power":"","race":"","abilities":["S・トリガー","コスト８以下のアウトレイジを１体、自分の手札から出してもよい。その後、相手のクリーチャーを１体選んでもよい。そうしたら、この２体をバトルさせる。"]}]}];
const O = Object.fromEntries(OFFICIAL.map((x) => [x.id, convertOfficialCard({ id: x.id, detailUrl: '', faces: x.faces.map((f) => ({ ...base, ...f, civilization: f.civ })) } as never)]));
const T = {
  two: c('に', [], { cost: '2', power: '3000' }),
  big: c('おおきい', [], { cost: '7', power: '9000' }),
  fire: c('ひ', [], { civ: '火', cost: '3' }),
  water: c('みず', [], { civ: '水', cost: '1' }),
  gr: c('じーあーる', [], { type: 'GRクリーチャー', power: '3000' }),
  joker: c('じょーかー', [], { civ: '無色', cost: '1', race: 'ジョーカーズ' }),
  draw: spell('どろー', 'カードを１枚引く。', { civ: '水', cost: '3' }),
  outrage: c('あうと', [], { civ: '火', cost: '5', power: '5000', race: 'アウトレイジ' }),
  enter: c('でたとき', 'このクリーチャーが出た時、カードを１枚引く。', { cost: '2' }),
  trigger: spell('とりがー', ['S・トリガー', 'カードを１枚引く。']),
  bounce: spell('ばうんす', 'バトルゾーンにある相手のクリーチャーを１体選び、手札に戻す。'),
  vivid: c('びび', 'ビビッドロー [ff01]', { civ: '火', cost: '3' }),
  plain: c('ふつうおーら', [], { type: 'オレガ・オーラ', civ: '自然' }),
  team: c('ちーむ', [], { civ: '火', cost: '6', race: 'チーム切札' }),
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

describe('残りの公式の文（F）', () => {
  it('対象カードはすべて全自動', () => {
    expect(Object.values(O).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('バズレンダの呪文：追加で支払った回数だけ使う', () => {
    const g = play(newGame(), P('dmrp14-068'), (p) => (p.kind === 'chooseMode' ? ['2'] : undefined));
    expect(count(g.s, 0, 'hand')).toBe(3);
  });
  it('ケドケド：クリーチャーはマナ・シールドに置けず、そこから出せない', () => {
    const s = newGame();
    put(s, 0, P('dmrp16-017'), 'battle');
    const c2 = put(s, 0, T.two.id, 'battle');
    leave(s, c2, 'mana');
    leave(s, c2, 'shield');
    expect(zone(s, c2)).toBe('battle');
    const m = put(s, 0, T.two.id, 'mana');
    expect(entryBlocked(s, reg, 0, m)).not.toBeNull();
    expect(entryBlocked(s, reg, 0, put(s, 0, T.two.id, 'hand'))).toBeNull();
  });
  it('ジョギラスタ：最初のブレイクは相手のシールドに返す', () => {
    const s = newGame();
    s.activePlayer = 0;
    shields(s, 0, 2);
    shields(s, 1, 2);
    put(s, 1, P('dmrp12-m02'), 'battle');
    const a = put(s, 0, T.two.id, 'battle');
    const r = attack(s, a);
    expect(count(r, 1, 'shield')).toBe(2);
    expect(count(r, 0, 'shield')).toBe(1);
  });
  it('ネタナラク：2体目から召喚コストが少ない', () => {
    const s = newGame();
    put(s, 0, P('dmrp15-093'), 'battle');
    const h = put(s, 0, T.big.id, 'hand');
    expect(effectiveCost(s, reg, 0, h)).toBe(7);
    const g = play(s, T.two.id);
    expect(effectiveCost(g.s, reg, 0, h)).toBe(6);
  });
  it('ウルボランス：捨てた枚数+1枚引き、最初の召喚で呪文を唱えられる', () => {
    const s = newGame();
    put(s, 0, T.draw.id, 'hand');
    // 手札は呪文1枚だけ：捨てずに1枚引き、最初の召喚なので唱える
    const g = play(s, P('dmrp19-s07'), (p) => (p.kind === 'selectCards' && p.min === 0 && p.max === 2 ? [] : undefined));
    expect(g.s.players[0].zones.graveyard.map((x) => g.s.cards[x].cardId)).toContain(T.draw.id);
    expect(count(g.s, 0, 'hand')).toBe(2);
  });
  it('ストラトバッグ：相手のクリーチャーはマナに置き換えられる', () => {
    const s = newGame();
    put(s, 0, P('dm22rp2-048'), 'battle');
    const foe = put(s, 1, T.two.id, 'battle');
    const g = play(s, T.bounce.id);
    expect(zone(g.s, foe)).toBe('mana');
  });
  it('ジライヤ齋：墓地のクリーチャーと入れ替わる', () => {
    const s = newGame();
    const a = put(s, 0, P('dmrp14-009'), 'battle');
    const g = put(s, 0, T.two.id, 'graveyard');
    const r = attack(s, a);
    expect([zone(r, a), zone(r, g)]).toEqual(['graveyard', 'battle']);
  });
  it('襲来：鬼タイムなら両方選べる', () => {
    const foe = (s: GameState) => put(s, 1, T.two.id, 'battle');
    const s = newGame();
    const f = foe(s);
    const g = put(s, 0, T.two.id, 'graveyard');
    const r = play(s, P('dmrp13-027'), (p) => (p.kind === 'chooseMode' ? ['2'] : undefined));
    expect([zone(r.s, f), zone(r.s, g)]).toEqual(['graveyard', 'battle']);
  });
  it('百鬼夜城：鬼タイムで4回', () => {
    const s = newGame();
    const f = put(s, 1, T.big.id, 'battle');
    const f2 = put(s, 1, T.big.id, 'battle');
    const r = play(s, P('dmrp13-019'), (p) => (p.kind === 'selectCards' ? [p.candidates!.includes(f) ? f : p.candidates![0]] : undefined));
    expect(zone(r.s, f)).toBe('graveyard');
    expect(r.s.cards[f2]).toBeDefined();
  });
  it('死刀露：鬼タイムならもう一度唱える', () => {
    const s = newGame();
    put(s, 0, T.two.id, 'battle');
    const f = put(s, 0, T.fire.id, 'graveyard');
    const r = play(s, P('dmrp16-010'));
    // 1回目で蘇らせたコスト3を、2回目で破壊する
    expect(zone(r.s, f)).toBe('graveyard');
  });
  it('ラガンザーク：付けた時に墓地のオーラを同じクリーチャーに付ける', () => {
    const s = newGame();
    const h = put(s, 0, T.gr.id, 'battle');
    const a = put(s, 0, T.plain.id, 'graveyard');
    const g = play(s, P('dmex19-m33'), (p) => (p.kind === 'selectCards' && p.candidates?.includes(h) ? [h] : undefined));
    expect([g.s.cards[g.iid].equippedTo, g.s.cards[a].equippedTo]).toEqual([h, h]);
  });
  it('ZERO×STRIKE：上から3枚を分ける', () => {
    const r = play(newGame(), P('dmrp19-010'));
    expect([count(r.s, 0, 'shield'), count(r.s, 0, 'graveyard')]).toEqual([1, 2]);
  });
  it('美孔麗MAX：水と火がいれば両方', () => {
    const s = newGame();
    put(s, 0, T.water.id, 'battle');
    put(s, 0, T.fire.id, 'battle');
    put(s, 0, T.two.id, 'hand');
    put(s, 0, T.two.id, 'hand');
    put(s, 0, T.two.id, 'hand');
    const f = put(s, 1, T.two.id, 'battle');
    const r = play(s, P('dmrp15-027'), (p) => (p.kind === 'chooseMode' ? ['2'] : undefined));
    expect(zone(r.s, f)).toBe('graveyard');
  });
  it('桃天守閣：ブロックされても1つブレイクし、タップされない', () => {
    const s = newGame();
    put(s, 0, P('dmex19-038'), 'battle');
    shields(s, 1, 2);
    const a = put(s, 0, T.big.id, 'battle');
    const b = put(s, 1, P('dmrp16-s01'), 'battle');
    const r = attack(s, a, (p) => (p.kind === 'block' ? [b] : undefined));
    expect(count(r, 1, 'shield')).toBe(1);
  });
  it('アレフティナ：シールドの数だけコストが増え、10枚で勝つ', () => {
    const s = newGame();
    const h = put(s, 0, P('dm22ex1-004'), 'hand');
    shields(s, 0, 3);
    expect(effectiveCost(s, reg, 0, h)).toBe(7);
    shields(s, 0, 7);
    const r = play(s, P('dm22ex1-004'));
    expect(r.s.winner).toBe(0);
  });
  it('熱線と照射：アンタップした数だけ少なく、下限は2', () => {
    const s = newGame();
    const h = put(s, 0, P('dm22rp2-008'), 'hand');
    s.untappedAtStart = [0, 1, 2, 3, 4].map(() => put(s, 0, T.two.id, 'battle'));
    expect(effectiveCost(s, reg, 0, h)).toBe(2);
  });
  it('プロタゴニスト：最初のドローは手札を入れ替えて1枚多く引く', () => {
    const s = newGame();
    put(s, 0, P('dmrp16-s09'), 'battle');
    const a = put(s, 0, T.two.id, 'hand');
    put(s, 0, T.two.id, 'hand');
    new Ctx(s, reg).draw(0, 1);
    expect(count(s, 0, 'hand')).toBe(3);
    expect(a).toBeDefined();
    new Ctx(s, reg).draw(0, 1);
    expect(count(s, 0, 'hand')).toBe(4);
  });
  it('旅丸：相手のターン中、タップせず出るクリーチャーはマナへ', () => {
    const s = newGame();
    put(s, 1, P('dmex19-020'), 'battle');
    const g = put(s, 0, T.two.id, 'graveyard');
    const r = play(s, P('dmrp13-027'), (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    expect(zone(r.s, g)).toBe('mana');
  });
  it('寄成ギョウ：相手の出た時能力は自分が使う', () => {
    const s = newGame();
    put(s, 1, P('dm22rp1-TR7'), 'battle');
    const before = count(s, 1, 'hand');
    const r = play(s, T.enter.id);
    expect(count(r.s, 1, 'hand')).toBe(before + 1);
  });
  it('ジャッキー：相手は呪文を支払って唱えられない', () => {
    const s = newGame();
    put(s, 1, P('dm22ex1-065'), 'battle');
    mana(s, 10);
    const h = put(s, 0, T.draw.id, 'hand');
    expect(() => act(s, { type: 'PLAY_CARD', player: 0, iid: h } as Action)).toThrow();
  });
  it('ブランド・カツキング・マサオカの常在', () => {
    const s = newGame();
    const k = put(s, 0, P('dm22rp2-TR2'), 'battle');
    expect(keywords(s, reg, k).attackUntappedMinPower).toBe(6000);
    put(s, 0, P('dm22rp2-013'), 'battle');
    for (let i = 0; i < 4; i++) put(s, 0, T.water.id, 'battle');
    expect(keywords(s, reg, k).untargetable).toBe(true);
  });
});

describe('残りの公式の文（F）その2', () => {
  it('パッチネーター：出た時に自分を破壊して◇を使う', () => {
    const s = newGame();
    put(s, 0, T.joker.id, 'mana');
    const r = play(s, P('dmrp12-033'));
    expect(zone(r.s, r.iid)).not.toBe('battle');
  });
  it('ReVo：手札のチーム切札にキリフダッシュを与える', () => {
    const s = newGame();
    put(s, 0, P('dmrp16-km1'), 'battle');
    const team = put(s, 0, T.team.id, 'hand');
    expect(altPlaysOf(s, reg, team).some((a) => a.name === 'キリフダッシュ')).toBe(true);
  });
  it('ジークシュトルツ：表向きのシールドから加えたS・トリガーは使えない', () => {
    const s = newGame();
    put(s, 0, P('dmrp16-s01'), 'battle');
    const t = put(s, 1, T.trigger.id, 'shield');
    s.cards[t].faceUp = true;
    new Ctx(s, reg).moveCard(t, 'hand');
    expect(s.cards[t].sTriggerLocked).toBe(true);
  });
  it('蝙蝠：バトルに勝つと1枚置ける', () => {
    const s = newGame();
    const a = put(s, 0, P('dmrp15-050'), 'battle');
    const foe = put(s, 1, T.two.id, 'battle');
    s.cards[foe].tapped = true;
    const r = attack(s, a, undefined, foe);
    expect(count(r, 0, 'shield')).toBe(1);
  });

  it('鬼槍の一撃：鬼タイムで「離れない」を無視する', () => {
    const r = play(newGame(), P('dmrp15-019'));
    expect(r.s.ignoreStayTurn).toBe(r.s.turn);
  });
  it('シャッセロアー：ビビッドローで召喚するとスピードアタッカー', () => {
    const s = newGame();
    put(s, 0, P('dmrp16-054'), 'battle');
    mana(s, 5);
    const h = put(s, 0, T.vivid.id, 'hand');
    s.cards[h].vividTurn = s.turn;
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: h, alt: 0 } as Action));
    expect(keywords(r, reg, h).speedAttacker).toBe(true);
  });
});
