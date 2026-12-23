import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { def, keywords, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestE.ts）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { name: string; type: string; civilization: string; cost: string; power: string; race: string; abilities: string[] };
const FACES: Record<string, F[]> = {
  c4: [{"name": "復活の儀", "type": "零龍星雲", "civilization": "闇", "cost": "", "power": "", "race": "", "abilities": ["カードを自分の墓地からバトルゾーンに出した時、この零龍星雲を自分の《滅亡の起源 零無》にリンクしてもよい。そうしたら、自分の山札の上から２枚を墓地に置く。"]}, {"name": "零龍", "type": "零龍クリーチャー", "civilization": "闇", "cost": "0", "power": "0", "race": "マスター・ドラゴンZ", "abilities": ["ワールド・ブレイカー（このクリーチャーは相手のシールドをすべてブレイクする）", "このクリーチャーが零龍卍誕した時、そのターン、相手のクリーチャーすべてのパワーを０にする。", "このクリーチャーは、パワーが０以下の間バトルゾーンを離れず、すべてのバトルに勝つ。", "このカードがバトルゾーン以外のゾーンにあれば、自分はゲームに負ける。"]}],
  c5: [{"name": "墓地の儀", "type": "零龍星雲", "civilization": "闇", "cost": "", "power": "", "race": "", "abilities": ["カードを自分の墓地に置いた時、自分の墓地にカードが８枚以上あれば、この零龍星雲を自分の《滅亡の起源 零無》にリンクしてもよい。そうしたら、相手のクリーチャーを１体選ぶ。このターン、そのクリーチャーのパワーを－3000 する。"]}, {"name": "零龍", "type": "零龍クリーチャー", "civilization": "闇", "cost": "0", "power": "0", "race": "マスター・ドラゴンZ", "abilities": ["ワールド・ブレイカー（このクリーチャーは相手のシールドをすべてブレイクする）", "このクリーチャーが零龍卍誕した時、そのターン、相手のクリーチャーすべてのパワーを０にする。", "このクリーチャーは、パワーが０以下の間バトルゾーンを離れず、すべてのバトルに勝つ。", "このカードがバトルゾーン以外のゾーンにあれば、自分はゲームに負ける。"]}],
  c7: [{"name": "破壊の儀", "type": "零龍星雲", "civilization": "闇", "cost": "", "power": "", "race": "", "abilities": ["クリーチャーが破壊された時、このターン中、他に２体以上破壊されていたら、この零龍星雲を自分の《滅亡の起源 零無》にリンクしてもよい。そうしたら、闇のカードを１枚、自分の墓地から手札に戻す。"]}, {"name": "零龍", "type": "零龍クリーチャー", "civilization": "闇", "cost": "0", "power": "0", "race": "マスター・ドラゴンZ", "abilities": ["ワールド・ブレイカー（このクリーチャーは相手のシールドをすべてブレイクする）", "このクリーチャーが零龍卍誕した時、そのターン、相手のクリーチャーすべてのパワーを０にする。", "このクリーチャーは、パワーが０以下の間バトルゾーンを離れず、すべてのバトルに勝つ。", "このカードがバトルゾーン以外のゾーンにあれば、自分はゲームに負ける。"]}],
  c8: [{"name": "滅亡の起源 零無", "type": "零龍の儀", "civilization": "闇", "cost": "", "power": "", "race": "", "abilities": ["ゲーム開始時、このカードと、異なる４種類の零龍星雲を、リンクせずにバトルゾーンに置く。", "ゲーム開始時、相手はもう１枚カードを引く。", "零龍カードはバトルゾーンを離れない。", "零龍卍誕：自分の４枚目の零龍星雲をこのカードとリンクした時、５枚全部を裏返して、１体のリンクしたクリーチャーにする。"]}, {"name": "零龍", "type": "零龍クリーチャー", "civilization": "闇", "cost": "0", "power": "0", "race": "マスター・ドラゴンZ", "abilities": ["ワールド・ブレイカー（このクリーチャーは相手のシールドをすべてブレイクする）", "このクリーチャーが零龍卍誕した時、そのターン、相手のクリーチャーすべてのパワーを０にする。", "このクリーチャーは、パワーが０以下の間バトルゾーンを離れず、すべてのバトルに勝つ。", "このカードがバトルゾーン以外のゾーンにあれば、自分はゲームに負ける。"]}],
  c0: [{"name": "魔導器プロテクト", "type": "サイキック・クリーチャー", "civilization": "光", "cost": "2", "power": "3000", "race": "メカ・デル・ソル", "abilities": ["ブロッカー（このクリーチャーをタップして、相手クリーチャーの攻撃先をこのクリーチャーに変更してもよい）", "このクリーチャーは、相手プレイヤーを攻撃できない。", "自分の他のクリーチャーが出た時、このクリーチャーを《次元のクイーン・オブ・プロテクション》（ルビ：じげん）側に裏返し、そのクリーチャーにクロスしてもよい。"]}, {"name": "次元のクイーン・オブ・プロテクション", "type": "サイキック・クロスギア", "civilization": "光", "cost": "5", "power": "", "race": "", "abilities": ["クロスギア：このカードをバトルゾーンに置く。クリーチャーにクロスするには、このカードのコストをもう一度支払う。そのクリーチャーが離れても、このカードは残る。", "これをクロスしたクリーチャーのパワーを+4000し、「ブロッカー」を与える。", "これをクロスしたクリーチャーに《ロード・オブ・レジェンドソード》もクロスされていれば、そのクリーチャーのパワーを+4000のかわりに+12000する。"]}],
  c1: [{"name": "魔導の剣聖", "type": "サイキック・クリーチャー", "civilization": "自然", "cost": "3", "power": "5000", "race": "ビーストフォーク", "abilities": ["このクリーチャーは、このクリーチャーよりパワーが小さいクリーチャーにブロックされない。", "自分の他のクリーチャーが出た時、このクリーチャーを《次元のロード・オブ・レジェンドソード》（ルビ：じげん）側に裏返し、そのクリーチャーにクロスしてもよい。"]}, {"name": "次元のロード・オブ・レジェンドソード", "type": "サイキック・クロスギア", "civilization": "自然", "cost": "5", "power": "", "race": "", "abilities": ["クロスギア", "これをクロスしたクリーチャーは、「W・ブレイカー」を得、それよりパワーが小さいクリーチャーにブロックされない。（「W・ブレイカー」を持つクリーチャーは、シールドを２つブレイクする）", "これをクロスしたクリーチャーに《クイーン・オブ・プロテクション》もクロスされていれば、そのクリーチャーはシールドをさらに２つブレイクする。"]}],
  c2: [{"name": "天獄の正義 ヘブンズ・ヘブン", "type": "ドラグハート・フォートレス", "civilization": "光", "cost": "5", "power": "", "race": "", "abilities": ["自分のターンの終わりに、光の「ブロッカー」を持つクリーチャーを１体、自分の手札から出してもよい。", "光以外の呪文を唱えるコストは１多くなる。", "龍解：自分のターンのはじめに、自分の「ブロッカー」を持つクリーチャーが３体以上あれば、このドラグハートをクリーチャー側に裏返し、アンタップする。"]}, {"name": "天命讃華 ネバーラスト", "type": "ドラグハート・クリーチャー", "civilization": "光", "cost": "9", "power": "14500", "race": "エンジェル・コマンド・ドラゴン", "abilities": ["ブロッカー", "T・ブレイカー", "自分の光のクリーチャーは、すべてのバトルに勝つ。", "誰も光以外のコスト５以下の呪文を唱えることはできない。", "エスケープ（このクリーチャーが破壊される時、墓地に置くかわりに自分のシールドを１つ手札に加えてもよい。ただし、その「S・トリガー」は使えない）"]}],
  c3: [{"name": "次元の嵐 スコーラー", "type": "クリーチャー", "civilization": "水", "cost": "11", "power": "11000", "race": "ムートピア/スペシャルズ", "abilities": ["G・ゼロ：このターン中に自分の呪文を５枚以上唱えていれば、このクリーチャーをコストを支払わずに召喚してもよい。", "W・ブレイカー", "このクリーチャーが召喚によって出た時、それがこのゲーム中に出した最初の《次元の嵐 スコーラー》なら、このターンの後に自分のターンを追加する。"]}],
  c6: [{"name": "スパダチ ケントナークR", "type": "クリーチャー", "civilization": "火/自然", "cost": "5", "power": "6000", "race": "ジョーカーズ/チーム切札", "abilities": ["キリフダッシュ [fn10]（自分のクリーチャーの攻撃の終わりに、そのクリーチャーがその攻撃中にシールドをブレイクしていれば、このクリーチャーを [fn10]支払って召喚してもよい）", "スピードアタッカー", "マッハファイター", "W・ブレイカー", "このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚をマナゾーンにタップして置き、その後、自分のマナゾーンから３枚を好きな順序で山札の下に置く。\n\nキリフダReVo：このクリーチャーが「キリフダッシュ」能力によってバトルゾーンに出たターンの間、相手がクリーチャーをバトルゾーンに出す時、相手はかわりにそれをマナゾーンに置く。"]}],
  c9: [{"name": "地震", "type": "呪文", "civilization": "火", "cost": "1", "power": "", "race": "", "abilities": ["自分のマナゾーンのカードを好きな枚数タップする。", "こうしてタップした枚数を1000倍した数以下のパワーを持ち、「飛行」を持たないクリーチャーをすべて破壊する。", "こうしてタップした枚数４枚ごとに、各プレイヤーは自身のシールドを１つブレイクする。"]}],
  c10: [{"name": "キング・ザ・スロットン７ / 7777777", "type": "クリーチャー", "civilization": "ゼロ", "cost": "7", "power": "7777", "race": "ジョーカーズ", "abilities": ["W・ブレイカー", "このクリーチャーがバトルゾーンに出た時、自分の山札の上から３枚を表向きにする。それがすべてジョーカーズなら、その中からクリーチャーを１体、バトルゾーンに出す。そのターン、そのクリーチャーは、相手プレイヤーを攻撃できる。残りのカードを好きな順序で自分の山札の一番下に置く。"]}, {"name": "キング・ザ・スロットン７ / 7777777", "type": "呪文", "civilization": "ゼロ", "cost": "3", "power": "", "race": "", "abilities": ["S・トリガー", "相手は自身の山札の上から３枚を表向きにし、自分はその中から１枚を選ぶ。その選んだカードとコストが同じ相手のクリーチャーをすべてと、表向きにした３枚を、相手は好きな順序で自身の山札の一番下に置く。"]}],
  c11: [{"name": "「王宮の処罰者」", "type": "クリーチャー", "civilization": "光", "cost": "7", "power": "8000", "race": "メタリカ/チーム銀河", "abilities": ["ギャラクシールド [ll05]（このカードを使うコストの代わりに、[ll05]を支払ってもよい。そうしたら、このカードを表向きにし、新しいシールドとしてシールドゾーンに置く）", "自分のターンのはじめに、このクリーチャーが表向きで自分のシールドゾーンにあれば、コストを支払ったものとして召喚する。", "W・ブレイカー", "このクリーチャーがバトルゾーンを離れる時、かわりにカードを１枚、自分のシールドゾーンから墓地に置いてもよい。", "手札に加える自分の、表向きのシールドカードすべてに「S・トリガー」を与える。"]}],
  c12: [{"name": "凶鬼79号 ジュージュ", "type": "クリーチャー", "civilization": "闇", "cost": "6", "power": "2000", "race": "マフィ・ギャング", "abilities": ["S・トリガー（このクリーチャーをシールドゾーンから手札に加える時、コストを支払わずにすぐ召喚してもよい）\n\nブロッカー（このクリーチャーをタップして、相手クリーチャーの攻撃先をこのクリーチャーに変更してもよい）", "このクリーチャーがブロックした時、このターン、その相手クリーチャーのパワーを－9000する。（パワー０以下のクリーチャーは破壊される）", "このターンの終わりに、このクリーチャーがタップしていたら、破壊する。"]}],
  c13: [{"name": "零獄接続王 ロマノグリラ０世", "type": "クリーチャー", "civilization": "光/闇/自然", "cost": "11", "power": "17000", "race": "ディスペクター/ダークロード/ガーディアン/ナイト", "abilities": ["EXライフ", "マッハファイター", "T・ブレイカー", "このクリーチャーが出た時、自分の山札の上から３枚を見てもよい。そうしたら、その中から１枚を墓地に置き、残りをマナゾーンに置く。", "このクリーチャーが攻撃する時、コストの合計が、自分のマナゾーンにあるカードの枚数以下になるよう、自分のマナゾーンと墓地からクリーチャーを最大１体ずつ選び、出す。", "このクリーチャーがタップしていれば、自分は攻撃されない。"]}],
  c14: [{"name": "Drache der'Zen", "type": "タマシード/クリーチャー", "civilization": "水", "cost": "4", "power": "11000", "race": "マジック・コマンド・ドラゴン/ACE", "abilities": ["このタマシードが出た時、カードを３枚引いてもよい。そうしたら、自分の手札を２枚捨てる。", "自分の水のクリーチャーまたは水のタマシードが合計４つ以上なければ、バトルゾーンにあるこのタマシードはクリーチャーとして扱わない。\n\nブロッカー", "W・ブレイカー", "このクリーチャーが攻撃する時、次のうちいずれか１つを選ぶ。\n\n　▶コスト５以下のタマシードを１枚、自分の墓地からコストを支払わずに使う。\n\n　▶コスト５以下の呪文を１枚、自分の墓地からコストを支払わずに唱える。そうしたら、その呪文を唱えた後、墓地に置くかわりに山札の下に置く。"]}],
  c15: [{"name": "真・龍覇 ヘブンズロージア", "type": "クリーチャー", "civilization": "光", "cost": "7", "power": "5500", "race": "エンジェル・コマンド・ドラゴン/ジャスティス・ウイング/ドラグナー", "abilities": ["このクリーチャーが出た時、コスト３以下のドラグハートを１枚、または光のコスト５以下のドラグハートを１枚、自分の超次元ゾーンから出す。（それがウエポンであれば、このクリーチャーに装備して出す）", "マナ武装 ５：自分のマナゾーンに光のカードが５枚以上あれば、自分の光のクリーチャーすべてに「シールド・セイバー」を与える。（自分のシールドがブレイクされる時、かわりに「シールド・セイバー」を持つクリーチャーを１体破壊してもよい）"]}],
  c16: [{"name": "仙界一の天才 ミロク", "type": "クリーチャー", "civilization": "光/火", "cost": "5", "power": "5000", "race": "スターノイド/マシン・イーター", "abilities": ["このクリーチャーが出た時、または自分のターンのはじめに、自分のクリーチャーを１体選ぶ。その後、その選んだクリーチャーよりコストが小さいウエポンまたはクロスギアを１枚、自分の超次元ゾーンから、その選んだクリーチャーに装備またはクロスして出す。", "自分の他のクリーチャーに、クロスギアがクロスされているかウエポンが装備されていれば、このクリーチャーは相手の呪文によって選ばれない。"]}],
  c17: [{"name": "光器ペトローバ / ソーラー・コミューン", "type": "クリーチャー", "civilization": "光", "cost": "5", "power": "3500", "race": "メカ・デル・ソル", "abilities": ["このクリーチャーが出た時、メカ・デル・ソル以外の種族を１つ選ぶ。その種族を持つクリーチャーすべてのパワーを+4000する。", "相手がクリーチャーを選ぶ時、このクリーチャーは選べない。"]}, {"name": "光器ペトローバ / ソーラー・コミューン", "type": "呪文", "civilization": "光", "cost": "2", "power": "", "race": "", "abilities": ["S・トリガー（この呪文をシールドゾーンから手札に加える時、コストを支払わずにすぐ唱えてもよい）", "種族を１つ選ぶ。選んだ種族の自分のクリーチャー１体につき、相手のクリーチャーを１体選び、タップしてもよい。"]}],
  c18: [{"name": "アアルカイト ＜ペガサ.Star＞", "type": "スター進化クリーチャー", "civilization": "水/自然", "cost": "6", "power": "12000", "race": "トリックス/ペガサス/レクスターズ", "abilities": ["スター進化：レクスターズ、水のクリーチャー、または自然のクリーチャー１体の上に置く。（このクリーチャーが離れる時、かわりに一番上のカードが離れる）", "T・ブレイカー", "このクリーチャーが出た時、自分の山札の上から１枚目を表向きにする。それが進化ではないクリーチャーなら出し、それ以外なら手札に加える。", "このクリーチャーが攻撃する時、自分の他のクリーチャー１体の、そのクリーチャーが出ることによってトリガーする能力を使ってもよい。"]}],
  c19: [{"name": "不夜城艦 クランヴィア", "type": "クリーチャー", "civilization": "水", "cost": "4", "power": "4000", "race": "ムートピア", "abilities": ["このクリーチャーが出た時、自分の山札をシャッフルする。その後、上から３枚を表向きにし、その中の呪文をすべて、このクリーチャーの下に置く。残りを墓地に置く。", "自分の手札から呪文を唱えた時、唱えた後で墓地に置くかわりに、このクリーチャーの下に置いてもよい。", "このクリーチャーが攻撃する時、このクリーチャーの下から、自分のマナゾーンにあるカードと同じ文明を持つ呪文を１枚、コストを支払わずに唱えてもよい。"]}],
  c20: [{"name": "緑神龍ディルガベジーダ / 偶発と弾幕の要塞", "type": "クリーチャー", "civilization": "自然", "cost": "9", "power": "23000", "race": "アース・ドラゴン", "abilities": ["Q・ブレイカー（このクリーチャーはシールドを４つブレイクする）", "このクリーチャーが破壊される時、墓地に置くかわりに山札に加えてシャッフルする。"]}, {"name": "緑神龍ディルガベジーダ / 偶発と弾幕の要塞", "type": "呪文", "civilization": "水/火", "cost": "5", "power": "", "race": "", "abilities": ["自分の山札の上から、クリーチャーが出るまでカードを表向きにする。そのクリーチャーよりパワーが小さいクリーチャーをすべて破壊する。表向きにしたカードをすべて墓地に置く。"]}],
  c21: [{"name": "帝神龍装 ティーゾリス", "type": "クリーチャー", "civilization": "闇", "cost": "6", "power": "7000", "race": "ドラゴンギルド/マフィ・ギャング", "abilities": ["このクリーチャーの召喚コストを２少なくしてもよい。そうしたら、このターン、このクリーチャーがバトルゾーンに出た時、自分のクリーチャーを１体破壊する。", "W・ブレイカー", "自分のクリーチャーが破壊された時またはバトルゾーンを離れた時にトリガーする自分のクリーチャーの能力はすべて、１度のかわりに２度トリガーする。"]}],
  c22: [{"name": "ジョット・ガン・ジョラゴン", "type": "クリーチャー", "civilization": "ゼロ", "cost": "7", "power": "11000", "race": "マスター・ドラゴン/ジョーカーズ", "abilities": ["このクリーチャーを召喚する時、ジョーカーズを好きな数バトルゾーンから自分の手札に戻してもよい。こうして戻したジョーカーズ１枚につき、このクリーチャーの召喚コストを１少なくする。", "スピードアタッカー", "W・ブレイカー", "このクリーチャーが攻撃する時、カードを１枚引き、その後、自分の手札を１枚捨てる。", "ジョラゴン・ビッグ１：ジョーカーズを自分の手札から捨てた時、その「このクリーチャーが出た時」で始まる能力を１つ使ってもよい。"]}],
  c23: [{"name": "バークアステカA", "type": "クリーチャー", "civilization": "火/自然", "cost": "8", "power": "11000", "race": "ジョーカーズ/チーム切札", "abilities": ["キリフダッシュ [fn10]（自分のクリーチャーの攻撃の終わりに、そのクリーチャーがその攻撃中にシールドをブレイクしていれば、このクリーチャーを[fn10]支払って召喚してもよい）", "このターンにブレイクされたシールド１つにつき、このクリーチャーの「キリフダッシュ」コストを最大４少なくする。ただしコストは[fn02]より少なくならない。", "スピードアタッカー", "W・ブレイカー", "このクリーチャーがバトルゾーンに出た時、パワーの合計が7000以下になるよう、相手のクリーチャーを好きな数選び、持ち主の墓地またはマナゾーンに置く。"]}],
  c24: [{"name": "王家の秘宝", "type": "タマシード", "civilization": "光", "cost": "3", "power": "", "race": "", "abilities": ["このタマシードが出た時、相手の、クリーチャー１体またはタマシードを１枚選び、持ち主の超次元ゾーンに置く。", "このタマシードが離れた時、相手は、このタマシードの効果で超次元ゾーンに置いたクリーチャーまたはタマシードを、超次元ゾーンから出す。"]}],
  c25: [{"name": "熱血剣 ネビュラ・ホーン", "type": "ドラグハート・ウエポン", "civilization": "火", "cost": "1", "power": "", "race": "", "abilities": ["これを装備したクリーチャーは、攻撃中、破壊されない。", "龍解：自分のターンの終わりに、これを装備したクリーチャーがタップしていれば、このドラグハートをクリーチャー側に裏返し、アンタップする。\n\n（ゲーム開始時、ドラグハートは自身の超次元ゾーンに置き、ドラグハートまたはそれを装備したクリーチャーが離れた場合、そこに戻す）"]}, {"name": "熱血龍 クサリビッグ・ホーン", "type": "ドラグハート・クリーチャー", "civilization": "火", "cost": "5", "power": "5000", "race": "ガイアール・コマンド・ドラゴン", "abilities": ["このクリーチャーは、攻撃中、破壊されない。"]}],
  c26: [{"name": "煌終龍 サッヴァーク", "type": "クリーチャー", "civilization": "光", "cost": "7", "power": "11000", "race": "マスター・ドラゴン/メタリカ", "abilities": ["サバキZ（裁きの紋章が自分のシールドゾーンから手札に加えられた時、そのカードを捨ててもよい。そうしたら、このクリーチャーをコストを支払わずに召喚する）", "ドラゴン・W・ブレイカー（このクリーチャーはシールドを２つブレイクする。各ブレイクの前に、自分の山札の上から１枚目をシールド化するか、表向きにして自分のシールド１つの上に置く）", "自分のシールドゾーンに表向きのカードが３枚以上あれば、このクリーチャーは破壊されない。", "自分の、表向きのカードを含むシールドがブレイクされる時、かわりにそのシールドに含まれる表向きのカードをすべて裏返す。"]}],
  c27: [{"name": "不滅の精霊パーフェクト・ギャラクシー", "type": "クリーチャー", "civilization": "光", "cost": "7", "power": "9000", "race": "エンジェル・コマンド", "abilities": ["W・ブレイカー", "シールド・フォース（このクリーチャーを出す時、自分のシールドを１つ選んでもよい。そのシールドがシールドゾーンにある間、このクリーチャーは次のl 能力を得る）\n\nl このクリーチャーに「ブロッカー」を与える。\n\nl このクリーチャーが離れる時、離れるかわりにとどまる。"]}],
  c28: [{"name": "\"罰星怒\"ブランド", "type": "クリーチャー", "civilization": "火", "cost": "2", "power": "3000", "race": "ビートジョッキー/レクスターズ", "abilities": ["{GS} G・ストライク（このクリーチャーを自分のシールドゾーンから手札に加える時、相手に見せ、相手のクリーチャーを１体選んでもよい。このターン、そのクリーチャーは攻撃できない）", "シンカパワー：このクリーチャーが進化する時、進化した後、それよりコストが小さい相手のクリーチャーを１体破壊する。"]}],
  c29: [{"name": "Law儿-怪Hawk", "type": "タマシード/クリーチャー", "civilization": "水", "cost": "3", "power": "8000", "race": "マジック・コマンド/ACE", "abilities": ["W・ブレイカー", "タマシードが攻撃する時、そのタマシードが持つ「このタマシードが出た時」で始まる能力を使ってもよい。", "自分の水のクリーチャーまたは水のタマシードが合計４つ以上なければ、バトルゾーンにあるこのタマシードはクリーチャーとして扱わない。", "このクリーチャーが攻撃する時、このターン、自分の、クリーチャーではないタマシードはすべて、カードタイプに「クリーチャー」を追加し、「W・ブレイカー」を得、パワーが8000になる。"]}],
  c30: [{"name": "アクア・ウタッテミタ", "type": "クリーチャー", "civilization": "水", "cost": "3", "power": "2000", "race": "リキッド・ピープル/チームウェイブ", "abilities": ["バズレンダ [cc01]（このクリーチャーのコストを支払う時、追加で[cc01]を好きな回数支払ってもよい。このクリーチャーがバトルゾーンに出た時、その[OL]能力を１回と、追加で[cc01]支払った回数、使う）\n\n[OL]自分のクリーチャーを１体選ぶ。次の自分のターンのはじめまで、そのクリーチャーがバトルゾーンを離れる時、かわりにそれを手札に戻す。"]}],
  c31: [{"name": "キリンキンTV", "type": "クリーチャー", "civilization": "水/自然", "cost": "3", "power": "3000", "race": "トリックス/チームウェイブ", "abilities": ["バズレンダ [cc02]（このクリーチャーのコストを支払う時、追加で [cc02]を好きな回数支払ってもよい。このクリーチャーがバトルゾーンに出た時、その{OL} 能力を１回と、追加で [cc02]支払った回数、使う）\n\n{OL} 相手は自身のクリーチャーを１体選ぶ。自分はそのクリーチャーを持ち主のマナゾーンまたは手札に戻す。"]}],
  c32: [{"name": "キング・マニフェスト", "type": "クリーチャー", "civilization": "水/自然", "cost": "7", "power": "11000", "race": "トリックス/チームウェイブ", "abilities": ["バズレンダ [cc03]（このクリーチャーのコストを支払う時、追加で [cc03]を好きな回数支払ってもよい。このクリーチャーがバトルゾーンに出た時、その[OL]能力を１回と、追加で[cc03]支払った回数、使う）\n\n{OL}自分の山札をシャッフルし、上から１枚目を表向きにする。それがクリーチャーなら、コストを支払わずに召喚してもよい。呪文なら、コストを支払わずに唱えてもよい。", "マッハファイター", "W・ブレイカー"]}],
};
const make = (id: string, faces: F[]) => convertOfficialCard({ id, detailUrl: '', faces: faces.map((f) => ({ ...base, ...f })) } as never);
const C = Object.fromEntries(Object.entries(FACES).map(([k, f]) => [k, make(`re-${k}`, f)]));
const v = (name: string, o: Partial<F> = {}, ...abilities: string[]) => make(`re-t-${name}`, [{ name, type: 'クリーチャー', civilization: '闇', cost: '1', power: '1000', race: 'テスト', abilities, ...o }]);
const T = {
  two: v('に', { cost: '2', power: '3000' }),
  big: v('おおきい', { cost: '7', power: '9000' }),
  mana: v('まな', { civilization: '光/水/闇/火/自然' }),
  joker: v('じょーかー', { race: 'ジョーカーズ', civilization: 'ゼロ', cost: '2' }),
  drawer: v('どろわー', { cost: '2' }, 'このクリーチャーが出た時、カードを1枚引く。'),
  jokerDraw: v('じょどろ', { race: 'ジョーカーズ', civilization: 'ゼロ' }, 'このクリーチャーが出た時、カードを1枚引く。'),
  crest: v('もんしょう', { type: '呪文', power: '', civilization: '光', race: '裁きの紋章' }, 'カードを1枚引く。'),
  drawOnDeath: v('しぼう', {}, 'このクリーチャーが破壊された時、カードを1枚引く。'),
  draw: v('どろー', { type: '呪文', power: '' }, 'カードを1枚引く。'),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T)]);
const filler = Array.from({ length: 40 }, () => 'S01-043');
function put(s: GameState, player: PlayerId, cardId: string, zone: ZoneName): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  if (zone === 'deck') return iid;
  new Ctx(s, reg).moveCard(iid, zone);
  s.cards[iid].enteredTurn = 0;
  return iid;
}
function act(s: GameState, a: Action): GameState {
  const r = applyAction(s, a, reg);
  if (r.error) throw new Error(r.error);
  return r.state;
}
type P = { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number; options?: string[] };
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
const mana = (s: GameState, n: number, p: PlayerId = 0) => {
  for (let i = 0; i < n; i++) s.cards[put(s, p, T.mana.id, 'mana')].tapped = false;
};
const play = (s: GameState, cardId: string, pick?: Pick) => {
  mana(s, 12);
  const iid = put(s, 0, cardId, 'hand');
  return { s: settle(act(s, { type: 'PLAY_CARD', player: 0, iid } as Action), pick), iid };
};
const attack = (s: GameState, attacker: string, pick?: Pick, target?: string) =>
  settle(act(s, { type: 'ATTACK', player: 0, attacker, target: target ? { kind: 'creature', iid: target } : { kind: 'player' } } as Action), pick);
const zone = (s: GameState, iid: string) => s.cards[iid].zone;

describe('残りの公式の文（E）', () => {
  it('対象のカードはすべて全自動', () => {
    expect(Object.values(C).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });

  const top = (s: GameState, p: PlayerId, ...ids: string[]) => {
    const made = ids.map((id) => put(s, p, id, 'deck')).reverse();
    const deck = s.players[p].zones.deck;
    s.players[p].zones.deck = [...deck.filter((x) => !made.includes(x)), ...made];
    return [...made].reverse();
  };
  const gear = (s: GameState, id: string, host: string) => {
    const g = put(s, 0, id, 'battle');
    s.cards[g].flipped = true;
    s.cards[g].equippedTo = host;
    return g;
  };

  it('クロスギア2枚がそろうとパワーとブレイク数が増える', () => {
    const s = newGame();
    const h = put(s, 0, T.two.id, 'battle');
    gear(s, C.c0.id, h);
    expect(power(s, reg, h)).toBe(7000);
    gear(s, C.c1.id, h);
    expect(power(s, reg, h)).toBe(15000);
    expect(keywords(s, reg, h).extraBreak).toBe(2);
  });

  it('地震：タップした枚数以下を破壊し、4枚ごとに双方がシールドを1つブレイク', () => {
    const s = newGame();
    const a = put(s, 0, T.two.id, 'battle');
    const b = put(s, 1, T.big.id, 'battle');
    const sh = [put(s, 0, 'S01-043', 'shield'), put(s, 1, 'S01-043', 'shield')];
    const r = play(s, C.c9.id, (p) => p.candidates?.slice(0, 4));
    expect([zone(r.s, a), zone(r.s, b)]).toEqual(['graveyard', 'battle']);
    expect(sh.map((x) => zone(r.s, x))).toEqual(['hand', 'hand']);
  });

  it('スコーラー：最初の1体だけ追加ターン', () => {
    const s = newGame();
    const r = play(s, C.c3.id);
    expect(r.s.players[0].extraTurns).toBe(1);
  });

  it('スロットン：すべてジョーカーズなら1体出して残りは山札の下', () => {
    const s = newGame();
    const [a, b, c] = top(s, 0, T.joker.id, T.joker.id, T.joker.id);
    const r = play(s, C.c10.id);
    expect(zone(r.s, a)).toBe('battle');
    expect(r.s.players[0].zones.deck.slice(0, 2).sort()).toEqual([b, c].sort());
  });

  it('ロマノグリラ：マナと墓地から合計コストの範囲で出す／タップしていれば攻撃されない', () => {
    const s = newGame();
    const r0 = put(s, 0, C.c13.id, 'battle');
    mana(s, 4);
    const g = put(s, 0, T.two.id, 'graveyard');
    const res = attack(s, r0, (p) => p.candidates?.slice(0, 1));
    expect(zone(res, g)).toBe('battle');
    expect(res.players[0].zones.battle.length).toBe(3);
  });

  it('王家の秘宝：超次元に置き、離れたら戻る', () => {
    const s = newGame();
    const foe = put(s, 1, T.two.id, 'battle');
    const r = play(s, C.c24.id);
    expect(zone(r.s, foe)).toBe('hyperspatial');
    const x = structuredClone(r.s);
    new Ctx(x, reg).moveCard(r.iid, 'graveyard');
    expect(x.cards[r.iid].heldIid).toBe(foe);
  });

  it('ミロク：コストの小さいクロスギアを超次元から装備して出す', () => {
    const s = newGame();
    const g = put(s, 0, C.c0.id, 'hyperspatial');
    s.cards[g].flipped = true;
    const big = put(s, 0, T.big.id, 'battle');
    const r = play(s, C.c16.id, (p) => (p.candidates?.includes(big) ? [big] : undefined));
    expect([zone(r.s, g), r.s.cards[g].equippedTo]).toEqual(['battle', big]);
  });

  it('クランヴィア：呪文を下に置き、攻撃の時に下から唱える', () => {
    const s = newGame();
    s.players[0].zones.deck = [];
    const draws = Array.from({ length: 5 }, () => put(s, 0, T.draw.id, 'deck'));
    const r = play(s, C.c19.id);
    expect(r.s.cards[r.iid].under.length).toBe(3);
    r.s.cards[r.iid].enteredTurn = 0;
    const hand = r.s.players[0].zones.hand.length;
    const a = attack(r.s, r.iid);
    expect(draws.filter((x) => zone(a, x) === 'graveyard').length).toBe(1);
    expect(a.players[0].zones.hand.length).toBe(hand + 1);
  });

  it('ティーゾリス：離れた時の能力は2度トリガーする', () => {
    const s = newGame();
    put(s, 0, C.c21.id, 'battle');
    const w = put(s, 0, T.drawOnDeath.id, 'battle');
    const hand = s.players[0].zones.hand.length;
    const foe = put(s, 1, T.big.id, 'battle');
    s.cards[foe].tapped = true;
    const r = attack(s, w, undefined, foe);
    expect(r.players[0].zones.hand.length).toBe(hand + 2);
  });

  it('ジョラゴン：ジョーカーズを戻してコストを下げる', () => {
    const s = newGame();
    const j = put(s, 0, T.joker.id, 'battle');
    mana(s, 6);
    const h = put(s, 0, C.c22.id, 'hand');
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: h, alt: 0 } as Action));
    expect([zone(r, h), zone(r, j)]).toEqual(['battle', 'hand']);
  });

  it('サッヴァーク：表向きのシールドは裏返るだけでブレイクされない', () => {
    const s = newGame();
    put(s, 1, C.c26.id, 'battle');
    const sh = put(s, 1, 'S01-043', 'shield');
    s.cards[sh].faceUp = true;
    const a = put(s, 0, T.two.id, 'battle');
    const r = attack(s, a);
    expect([zone(r, sh), r.cards[sh].faceUp]).toEqual(['shield', false]);
  });

  it('Law：タマシードがクリーチャーになる', () => {
    const s = newGame();
    const law = put(s, 0, C.c29.id, 'battle');
    const t = put(s, 0, C.c24.id, 'battle');
    s.players[0].tamaseedCreatureTurn = s.turn;
    expect([def(s, reg, t).type, power(s, reg, t), zone(s, law)]).toEqual(['creature', 8000, 'battle']);
  });

  it('ディルガベジーダの呪文：出たクリーチャーより小さいものを破壊', () => {
    const s = newGame();
    const small = put(s, 1, T.two.id, 'battle');
    const [shown] = top(s, 0, T.big.id);
    const h = put(s, 0, C.c20.id, 'hand');
    mana(s, 6);
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: h, side: 'twin' } as Action));
    expect([zone(r, small), zone(r, shown)]).toEqual(['graveyard', 'graveyard']);
  });

  it('ジョラゴン・ビッグ1：手札から捨てたジョーカーズの「出た時」を使う', () => {
    const s = newGame();
    const j = put(s, 0, C.c22.id, 'battle');
    put(s, 0, T.jokerDraw.id, 'hand');
    const n = s.players[0].zones.deck.length;
    const r = attack(s, j, (p, st) => p.candidates?.filter((x) => st.cards[x].cardId === T.jokerDraw.id).slice(0, 1));
    expect(n - r.players[0].zones.deck.length).toBeGreaterThanOrEqual(2);
  });

  it('ペトローバ：選んだ種族を+4000', () => {
    const s = newGame();
    const t = put(s, 0, T.two.id, 'battle');
    const r = play(s, C.c17.id, (p) => (p.kind === 'chooseMode' ? [String(p.options!.indexOf('テスト'))] : undefined));
    expect(power(r.s, reg, t)).toBe(7000);
  });

  it('サバキZ：シールドから来た裁きの紋章を捨てて召喚する', () => {
    const s = newGame();
    const boss = put(s, 1, C.c26.id, 'hand');
    const crest = put(s, 1, T.crest.id, 'shield');
    const a = put(s, 0, T.two.id, 'battle');
    const r = attack(s, a);
    expect([zone(r, crest), zone(r, boss)]).toEqual(['graveyard', 'battle']);
  });

  it('バークアステカ：ブレイクされた数だけキリフダッシュが安くなる', () => {
    expect((C.c23.altPlays ?? []).find((x) => x.timing === 'attackEndBreak')).toMatchObject({ reducePerBroken: 4, min: 2 });
  });

  it('零龍：開始時に置き、相手は1枚多く引き、4枚リンクすると卍誕して相手を全滅させる', () => {
    const fourth = v('よんばんめ', { type: '零龍星雲', cost: '' }, 'カードを自分の墓地に置いた時、自分の墓地にカードが8枚以上あれば、この零龍星雲を自分の《滅亡の起源 零無》にリンクしてもよい。そうしたら、相手のクリーチャーを1体選ぶ。このターン、そのクリーチャーのパワーを－3000する。');
    const zreg = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T), { ...C.c5, id: 're-z4', name: 'よんばんめ' }, fourth]);
    const deck = [C.c8.id, C.c4.id, C.c5.id, C.c7.id, 're-z4', ...filler.slice(5)];
    let s = createGame({ players: [{ name: 'A', deck }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, zreg);
    const bz = s.players[0].zones.battle;
    expect(bz.length).toBe(5);
    expect(s.players[1].zones.hand.length).toBe(6);
    const origin = bz.find((x) => s.cards[x].cardId === C.c8.id)!;
    const ctx = new Ctx(s, zreg);
    const foe = `z1`;
    s.cards[foe] = { iid: foe, cardId: T.big.id, owner: 1, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
    s.players[1].zones.deck.push(foe);
    ctx.moveCard(foe, 'battle');
    for (const x of bz.filter((x) => x !== origin)) s.queue.push({ kind: 'effect', controller: 0, source: x, effect: { type: 'zeronLink', then: [] } });
    ctx.run();
    s = settle(s);
    expect([s.cards[origin].king, s.cards[origin].under.length]).toEqual([true, 4]);
    expect([zone(s, foe), def(s, zreg, origin).name, power(s, zreg, origin)]).toEqual(['graveyard', '零龍', 0]);
    expect(s.winner).toBeNull();
  });

  it('零龍星雲：墓地に置いた時（8枚以上）に自分でリンクし、零龍カードは離れない', () => {
    const deck = [C.c8.id, C.c4.id, C.c5.id, C.c7.id, C.c5.id, ...filler.slice(5)];
    let s = createGame({ players: [{ name: 'A', deck }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
    // 星雲が3種類だけなら置かない
    expect(s.players[0].zones.battle.length).toBe(0);
    s = newGame();
    const origin = put(s, 0, C.c8.id, 'battle');
    const neb = put(s, 0, C.c5.id, 'battle');
    for (let i = 0; i < 7; i++) put(s, 0, T.two.id, 'graveyard');
    const [x] = top(s, 0, T.two.id);
    s.queue.push({ kind: 'effect', controller: 0, source: origin, effect: { type: 'deckTopTo', count: 1, to: 'graveyard' } });
    s.queue.push({ kind: 'effect', controller: 0, source: origin, effect: { type: 'move', target: { owner: 'self', zone: 'battle', count: 'all', iids: [neb] }, to: 'hand' } });
    new Ctx(s, reg).run();
    s = settle(s);
    expect([zone(s, x), s.cards[neb].zeronLinked, zone(s, neb)]).toEqual(['graveyard', true, 'battle']);
  });
});
