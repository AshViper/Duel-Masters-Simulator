// 公式カード検索で見つかった「まだ読めない言い回し」を足す場所。
// FIXES・FIRST_LINES 以外は、ふつうの読み方で読めない行だけに使う（parseAbilityText）。
// REWRITES：読める言い回しに言い換える（いちばん多くのカードに効く） / SENTENCES：効果の1文 / LINES：1つの能力の文
// 照合する文は normalizeText の後の形（空白・カッコの補足なし、半角）。
import { parseAbilityText, parseMark, parseSubject } from './textParser';
import { BUILT_IN_LINE_DEFS, type LineDef } from './lineDefs';
import { REST_B } from './officialRestB';
import { REST_D } from './officialRestD';
import { lastD } from './officialLastD';
import { hardF } from './officialHardF';
import { lastE } from './officialLastE';
import { manualG } from './officialManualG';
import { manualH } from './officialManualH';
import { manualI } from './officialManualI';
import { restE } from './officialRestE';
import { CIV, X_LINES, X_REWRITES, X_SENTENCES } from './officialRestX';
import { CIVILIZATIONS } from './types';
import type { CardFilter, Civilization, Condition, EffectDef, TriggerEvent, MoveDest, Quantity, StaticAbility, TargetSpec, TriggeredAbility } from './types';

type Kind = 'creature' | 'spell' | 'other';
type M = RegExpMatchArray;
type ZoneWord = keyof typeof ZONE;
const ZONE = { 墓地: 'graveyard', マナゾーン: 'mana', 手札: 'hand' } as const;
const n = Number;

/** 種族などに読み違えやすい言い回しの言い換え。いつもかける */
const FIXES: [RegExp, string][] = [
  [/クリ[-ー]チャ[-ー]/g, 'クリーチャー'],
  [/タップしてその\s*\{TT\}\s*能力を使ってもよい/g, 'タップして次の能力を使ってもよい'],
  [/\{t\}\s*/g, ''],
  [/そのドラゴン(?=に「|を破壊)/g, 'そのクリーチャー'],
  [/\{k\}\s*/g, ''],
  // 公式の文字データの乱れ（アイコンの文字が残っているもの、誤字）
  [/^oS(?=[ァ-ヶ「])/, '{S}'],
  [/^k(?=クリーチャー)/, ''],
  [/1体を選び/g, '1体選び'],
  [/\s*\*\*(?=Dスイッチ[:：])/g, '\n'],
  [/マナドライブ(\d+)[:：]このクリーチャーが出た時、自分のマナゾーンのカードが\1枚以上で(光|水|闇|火|自然)文明があれば、このクリーチャーを破壊してもよい。そうしたら、このクリーチャーの(?:\[d\]|◇)能力を使う。[\s\S]*?(?:\[d\]|◇)\s*/g, 'このクリーチャーが出た時、自分のマナゾーンにカードが$1枚以上あり、$2文明があれば、このクリーチャーを破壊してもよい。そうしたら、'],
  [/[\uFE0E\uFE0F]/g, ''],
  [/その中から([^。、]+?)・カードと([^。、]+?)・カードをすべて/g, 'その中から$1または$2・カードをすべて'],
  [/マナゾーンに(光|水|闇|火|自然)文明と(光|水|闇|火|自然)文明があれば/g, 'マナゾーンに$1、$2の各文明があれば'],
  [/NEOクリーチャーと進化クリーチャーすべて/g, 'NEOクリーチャーまたは進化クリーチャーすべて'],
  [/((?:自分|相手)の)シールド(\d+)(?:つ|枚)につき/g, '$1シールドゾーンにあるカード$2枚につき'],
  [/((?:自分|相手)の)手札(\d+)枚につき/g, '$1手札にあるカード$2枚につき'],
  [/クリーチャーかタマシードを/g, 'クリーチャーまたはタマシードを'],
  [/(その中から[^。]*?)・クリーチャーと([^。、]+?・クリーチャーを)/g, '$1または$2'],
  [/それ(?:ら)?がすべて([^、。]+?)なら、/g, 'それが$1なら、'],
  [/(こうして捨てたカード)以下のコストの/g, '$1のコスト以下のコストを持つ'],
];

/** ふつうに読めない行だけにかける言い換え */
const REWRITES: [RegExp, string][] = [
  [/その(?:2|２)体の上に重ねつつ/g, 'その上に重ねつつ'],
  [/クリーチャー([1一\d]+)体を(?=破壊する)/g, 'クリーチャーを$1体'],
  [/タップされている/g, 'タップしている'],
  [/バトルゾーンにある、/g, ''],
  [/^いずれかのプレイヤーが、マナゾーンのカードをタップせずに、クリーチャーまたはクロスギア/, 'マナゾーンのカードをタップせずに、誰かがクリーチャーまたはクロスギア'],
  [/自分の超次元ゾーンから好きな数のサイキック・クリーチャーをコストの合計が(\d+)以下になるように選び、(?:バトルゾーンに)?出す/g, 'コストの合計が$1以下になるよう、サイキック・クリーチャーを99体まで選び、自分の超次元ゾーンからバトルゾーンに出す'],
  ...X_REWRITES,
  [/(その中から[^。]*?クリーチャーを1体)選んで出す/g, '$1出す'],
  [/名前に《([^》]+)》とある自分のクリーチャーがあれば/g, '自分の名前に《$1》とあるクリーチャーがあれば'],
  [/クリーチャーをすべて持ち主の/g, 'クリーチャーをすべて、持ち主の'],
  [/コストが次に大きいほうに裏返す/g, 'コストが大きいほうに裏返す'],
  [/自分の、フレイム・コマンド・クリーチャーまたは名前に/g, '自分のフレイム・コマンドまたは名前に'],
  [/(メカまたはシノビ)のクリーチャーを1体、出して/g, '$1を1体出して'],
  [/(夢幻無月の門[:：]自分の魔導具クリーチャー)が出た時/g, '$1をバトルゾーンに出した時'],
  [/自分の、魔導具と墓地にある魔導具カードを合計(\d+)つ選び、その上にこのクリーチャーを、自分の、?手札または墓地からコストを支払わずに召喚してもよい/g, '自分の魔導具をバトルゾーンと墓地から合計$1つ選び、このクリーチャーを自分の手札または墓地からそれら$1枚の上にコストを支払わずに召喚してもよい'],
  [/自分の「無月の門」使った時/g, '自分の「無月の門」能力を使った時'],
  [/ドラゴンまたはエンジェル・コマンドいずれかの/g, 'ドラゴンまたはエンジェル・コマンドの'],
  [/次に召喚する自分のクリーチャーのコストを(\d+)少なくする。ただし、?コストは0以下にならない。そのクリーチャーが出た時、このターン、そのクリーチャーに「スピードアタッカー」を与える/g, '次に召喚する自分のクリーチャーのコストを$1少なくし、出たら「スピードアタッカー」を与える'],
  [/(始まる能力を持つクリーチャーが出る時、相手はかわりに)それを/g, '$1そのクリーチャーを'],
  [/山札に加えてシャッフルし、相手はカードを(\d+)枚引く/g, '山札に加えてシャッフルする。相手はカードを$1枚引く'],
  [/山札をシャッフルし、(?:その後、)?(?:自分の山札の)?上から/g, '山札をシャッフルする。自分の山札の上から'],
  [/(?<!自分の)次のターンのはじめまで/g, '次の自分のターンのはじめまで'],
  [/自分の([ァ-ヶー・]+?)(?:・クリーチャー)?と([ァ-ヶー・]+?)(?:・クリーチャー)?の召喚コスト/g, '自分の$1または$2・クリーチャーの召喚コスト'],
  [/([ァ-ヶー・]+)と([ァ-ヶー・]+)(?=すべて|をすべて手札)/g, '$1または$2'],
  [/捨てた(カード|手札)が(光|水|闇|火|自然)または(光|水|闇|火|自然)なら/g, '捨てた$1が$2または$3のカードなら'],
  [/ハイパーモード状態の/g, 'ハイパーモードを解放している'],
  [/進化ジョーカーズ・クリーチャー/g, 'ジョーカーズの進化クリーチャー'],
  [/([ァ-ヶー]+(?:・[ァ-ヶー]+)*)・サイキック・クリーチャー/g, '$1のサイキック・クリーチャー'],
  [/(いずれかのクリーチャー\d+体)を重ねた上に置く/g, '$1の上に重ねつつ出す'],
  [/([^。、]+)、([^。、]+)、([^。、]+)以外のクリーチャーをすべて破壊する/g, '$1でも$2でも$3でもないクリーチャーをすべて破壊する'],
  [
    /(自分の山札の上から\d+枚を表向きに)する。その中から、?([^。、]+?)1(?:体|枚)と([^。、]+?)を1枚、?手札に加え(?:る。その後、|る。|、)残りを([^。]+)/g,
    '$1し、$2を1枚と$3を1枚手札に加え、残りを$4',
  ],
  [/^相手がクリーチャーを召喚した時または呪文を唱えた時、/, '相手がクリーチャーまたは呪文を実行した時、'],
  [/(次に召喚する自分の[^。]*?クリーチャーの)召喚コスト/g, '$1コスト'],
  [/^このカードがどこからでも墓地に/, 'このクリーチャーがどこからでも墓地に'],
  [/唱えることができない/g, '唱えられない'],
  [/(クロス|リンク)(されて|して)い(?:る間|る時)、/g, '$1$2いれば、'],
  [/クロスされていない時、/g, 'クロスされていなければ、'],
  [/のシールドが10以上あれば/g, 'のシールドが10個以上あれば'],
  [/^このDGフィールドが出た時/, 'このD2フィールドが出た時'],
  [/どこからでも自分の墓地に置かれた時/g, 'どこからでも墓地に置かれた時'],
  [/次に自分が召喚する([^。]+?クリーチャー)のコストを最大(\d+)少なくしてもよい/g, '次に召喚する自分の$1のコストを$2少なくする'],
  [/(次に召喚する自分の[^。]*?クリーチャーのコストを)最大(?=\d)/g, '$1'],
  [/(その中から[^。]+?手札に加え)る。残りを/g, '$1、残りを'],
  [/(\d+体まで)選んでタップする/g, '$1選び、タップする'],
  [/すべてのパワーは\+(\d+)され、「([^」]+)」を得る/g, 'すべてのパワーを+$1し、「$2」を与える'],
  [/^カードが自分のシールドゾーンから離れた時/, '自分のシールドが離れた時'],
  [/離れる時、離れるかわりに、/g, '離れる時、かわりに'],
  [/を1体選ぶ、このターン/g, 'を1体選ぶ。このターン'],
  [/裏向きのままマナゾーンに/g, '裏向きでマナゾーンに'],
  [/([ァ-ヶー]+ではない)相手のエレメント/g, '相手の$1エレメント'],
  [/すべてに、(?=「S・トリガー」)/g, 'すべてに'],
  [/相手のクリーチャーを1体(?:選ぶ。相手は、?(?:それ|そのクリーチャー)|選び、相手はそれ)を(?:自身の)?山札に加えてシャッフルする/g, '相手のクリーチャーを1体、持ち主の山札に加えてシャッフルする'],
  [/プレイヤーを1人選ぶ。そのプレイヤーはカードを(\d+)枚引き、その後、自身/g, 'プレイヤーを1人選ぶ。そのプレイヤーはカードを$1枚引き、自身'],
  [/クリーチャーではないカードを(\d+)枚まで選ぶ。それらを持ち主のマナゾーンにタップして置く/g, 'クリーチャーではないカードを$1枚まで選び、持ち主のマナゾーンにタップして置く'],
  [/(?:その)?持ち主は、?それを山札の上(?:か|または)下に置く/g, 'それを持ち主が山札の上か下に置く'],
  [/自分の手札にあるこのクリーチャーを表向きにしてもよい。そうしたら、/g, 'このクリーチャーを手札から見せてもよい。そうしたら、'],
  [/なら出し、このクリーチャーをその上に置く/g, 'なら、バトルゾーンに出し、このクリーチャーをその上に置く'],
  [/し、このターン、?それらに(?=「)/g, 'する。このターン、それらに'],
  [/上から1枚目を/g, '上から1枚を'],
  [/(?:そのうち|その中)の?(\d+)枚を/g, 'その中から$1枚を'],
  [/(その中から1枚を[^。]*?、)もう1枚を/g, '$1残りを'],
  [/(を見る。)(?:その中の|そのうち)/g, '$1その中から'],
  // 1つの能力の後ろに続けて書かれたキーワード
  [/([。」])(ブロッカー|S・トリガー|W・ブレイカー|スピードアタッカー|スレイヤー)$/g, '$1\n$2'],
  [/^(ブロッカー|S・トリガー|W・ブレイカー)(?=鬼タイム|鬼エンド)/, '$1\n'],
  [/([。])(鬼エンド[:：])/g, '$1\n$2'],
  [/(?:そうでなければ|それ以外なら)、?(?=(?:自分の)?(?:手札|山札|マナゾーン|タップして))/g, 'それ以外なら'],
  [/それ以外なら、カードを/g, 'そうでなければ、カードを'],
  [/自分の山札の上から1枚を表向きに(?:する|してもよい)。それが([^。]+?)なら、?手札に加える。それ以外なら山札の下に置く/g, '自分の山札の上から1枚を表向きにし、それが$1なら手札に加え、合わなければ山札の下に置く'],
  [/自分の山札の上から1枚を表向きに(?:する|してもよい)。それが([^。]+?)なら、?手札に加える。それ以外なら山札の下に置いてもよい/g, '自分の山札の上から1枚を表向きにし、それが$1なら手札に加え、合わなければ山札の上か下に置く'],
  [/自分の山札の上から1枚を見る。それが([^。]+?)なら、?表向きに(?:して|し、)(?:自分の)?手札に加えてもよい/g, '自分の山札の上から1枚を見て、それが$1なら手札に加えてもよい'],
  [/自分の山札の上から1枚を見(?:る。(?:それ|そのカード)を|て、)手札に加えるかマナゾーンに置く/g, '自分の山札の上から1枚を手札に加えるかマナゾーンに置く'],
  [/合計(\d+)つになるよう/g, '$1つになるよう'],
  [/自分のシールドが\d+つ以下なら、(?=\d+つになるよう)/g, ''],
  [/自分の手札が\d+枚より少なければ、(?=\d+枚になるまで)/g, ''],
  [/選ぶ。それらを(?:すべて)?破壊する/g, '選び、破壊する'],
  [/枚につき、(?=[-+]\d+する)/g, '枚につき'],
  [/好きな枚数の([^。、]+?)を/g, '$1を好きな数'],
  [/好きな枚数/g, '好きな数'],
  [/自分のシールドの数以下のコストを持つ/g, '【自分シールドゾーン枚数以下】の'],
  [/自分のシールドゾーンにあるカードの枚数よりコストが小さい/g, '【自分シールドゾーン枚数未満】の'],
  [/クリーチャー1体またはタマシードを?1(?:枚|つ)選び/g, 'クリーチャーまたはタマシードを1つ選び'],
  [/(自分の)、(光|水|闇|火|自然)のクリーチャーまたは\2のタマシードが/g, '$1$2のクリーチャーまたは$2のタマシードが'],
  [/がバトルゾーンにあれば/g, 'があれば'],
  [/時、または、?(?=相手プレイヤーを|自分のターンのはじめに)/g, '時または'],
  [/各相手は/g, '相手は'],
  [/プレイヤーを攻撃する時、そのプレイヤーの手札/g, '相手プレイヤーを攻撃する時、相手の手札'],
  [/超次元ゾーンに置く/g, '超次元ゾーンに置く'],
  [/(手札を\d+枚)、超次元ゾーンに/g, '$1超次元ゾーンに'],
  [/「([^」]+)」能力を使って出た時/g, '「$1」によって出た時'],
  [/(?:その|こうして)?選んだクリーチャー以下のコスト(?:を持つ|の)、?/g, 'それ以下のコストの'],
  [/その選んだクリーチャーよりコストが小さい/g, '【選んだカードのコスト未満】の'],
  [/し、そのクリーチャーはシールドをさらに1つブレイクする/g, 'する。このターン、そのクリーチャーはシールドをさらに1つブレイクする'],
  [/^(このターン、)自分のクリーチャー1体に「([^」]+)」を与え、そのクリーチャーは/, '自分のクリーチャーを1体選ぶ。$1そのクリーチャーに「$2」を与える。$1そのクリーチャーは'],
  [/このクリーチャーはブロックされず、パワーを\+(\d+)する/g, 'このクリーチャーのパワーを+$1する。このターン、このクリーチャーはブロックされない'],
  // 「相手のクリーチャーを1体選んでもよい。その2体をバトルさせる」
  [/^((?:各ターンに[1一]度、)?自分の[^。]*?(?:出た|攻撃する)時、)相手のクリーチャーを1体選んでもよい。その2体をバトルさせる/, '$1そのクリーチャーと相手のクリーチャー1体をバトルさせてもよい'],
  [/相手のクリーチャーを1体選んでもよい。その2体をバトルさせる/g, '選んだクリーチャーと相手のクリーチャー1体をバトルさせてもよい'],
  [/(?:自分の(.*?クリーチャー)と相手のクリーチャー|自分と相手のクリーチャー)を1体ずつ選んでもよい。その2体をバトルさせる/g, '自分の$1と相手のクリーチャーを1体ずつバトルさせてもよい'],
  [/自分の、(手札|墓地|マナゾーン)または/g, '自分の$1または'],
  [/、上から1枚を表向きに/g, '、自分の山札の上から1枚を表向きに'],
  // 「その中からXをコストの合計がN以下になるように2体まで出す」：1つの文にまとめて読む
  [
    /自分の山札の上から(\d+)枚を(?:見る|表向きにする)。その中から、?([^。]+?)を、?コストの合計が(\d+)以下になるよう(?:に、?|、)(好きな数|\d+(?:体|つ|枚)まで)(?:出す|出してもよい)。残りを(好きな順序で山札の下に置く|(?:すべて)?墓地に置く|手札に加える)/g,
    '自分の山札の上から$1枚の中から合計コスト$3まで$2を$4出し、残りを$5',
  ],
  [
    /自分の山札の上から(\d+)枚を(?:見る|表向きにする|見て、|表向きにし、)(?:。)?その中から、?([^。、]*?(?:、[^。]*?)?)を(\d+(?:体|つ|枚)(?:まで)?|好きな数|すべて)、?(手札に加える|手札に加えてもよい|手札に加え|出す|出してもよい|出し)[。、]残りを(好きな順序で山札の下に置く|(?:すべて)?墓地に置く|マナゾーンに置く|手札に加える)/g,
    '自分の山札の上から$1枚の中から$2を$3$4、残りを$5',
  ],
  // 山札を見て、選んだカードを山札の上に置く
  [/自分の山札を見る。その中から、?([^。]+?)を1(?:枚|体)、?表向きに(?:する|してもよい)。その後、(?:自分の)?山札をシャッフルし、そのカードを山札の上に置く/g, '自分の山札から$1を1枚選んで山札の上に置く'],
  [/自分の山札の上から3枚を見てもよい。そうしたら、その中から1枚をマナゾーンに置き、1枚を手札に加え、残りの1枚をシールド化する/g, '自分の山札の上から3枚をマナゾーンと手札とシールドゾーンに1枚ずつ置いてもよい'],
  [/タップしてマナゾーンに置いてもよい$/g, 'タップしてマナゾーンに置いてもよい'],
  [/光のカードと闇のカードをすべて/g, '光または闇のカードをすべて'],
  [/光のカードと水のカードをすべて/g, '光または水のカードをすべて'],
  [/自分の山札をシャッフルし、(?:その後、)?自分の山札の上から1枚を表向きにする。/g, '自分の山札をシャッフルする。自分の山札の上から1枚を表向きにする。'],
  [
    /自分の山札の上から1枚を表向きにする。それがクリーチャーなら(出す|出してもよい)。(?:それ以外なら|そうでなければ|クリーチャーでなければ)、?マナゾーンに置く/g,
    '自分の山札の上から1枚を表向きにし、クリーチャーなら$1、それ以外ならマナゾーンに置く',
  ],
  [/自分の山札の上から(\d+)枚を見る。その中から1枚をシールド化し、残りを手札に加える/g, '自分の山札の上から$1枚のうち1枚をシールド化し、残りを手札に加える'],
  [/自分の山札の上からもう1枚(?:を)?シールド化/g, '自分の山札の上から1枚をシールド化'],
  [/その後、自分はカードを/g, 'その後、カードを'],
  [/そのドラゴン(に|を)/g, 'そのクリーチャー$1'],
  [/重ねつつに出す/g, '重ねつつ出す'],
  [/超次元ゾーンに、置く/g, '超次元ゾーンに置く'],
  [/プレイヤーを1人選んでもよい。そのプレイヤーは、?自身の墓地にあるカードをすべて山札に加えてシャッフルする/g, 'プレイヤー1人の墓地にあるカードをすべて山札に加えてシャッフルしてもよい'],
  [/プレイヤーを1人選ぶ。そのプレイヤーはカードを(\d+)枚引き、自身の手札を(\d+)枚(?:選んで|選び、)捨てる/g, 'プレイヤー1人はカードを$1枚引き、手札を$2枚選んで捨てる'],
  [
    /(次に召喚する自分の.*?クリーチャーのコストを\d+少なくする)。ただし、?コストは0以下に(?:は)?ならない(?:。そのクリーチャーが出た時、(?:そのターン|このターンの終わりまで|このターン)、そのクリーチャーに(「[^」]+」)を与える)?/g,
    '$1$2',
  ],
  [/シールドを1つ選び、ブレイク(する|してもよい)/g, 'シールドを1つブレイク$1'],
  [/(を手札に加える)。ただし、その「S・トリガー」は使えない/g, '$1。ただし、その「S・トリガー」は使えない'],
  [/^(相手の)ターン中に(このクリーチャーが自分の手札から捨てられる時)/, '$1ターンに$2'],
  [/(各|自分の)ターンに一度/g, '$1ターンに1度'],
  [/([^、。▶]+)または([^、。▶]+?)の、クリーチャーを/g, '$1または$2・クリーチャーを'],
  [/手札から表向きにしてもよい。そうしたら、/g, '手札から見せてもよい。そうしたら、'],
  [/、?そのターンの終わりに、?/g, '、このターンの終わりに、'],
  [/、そのターン、/g, '、このターン、'],
  [/このターンそれらに/g, 'このターン、それらに'],
  [/、自分はカードを(\d+)枚引/g, '、カードを$1枚引'],
  [/相手は自身の手札を(\d+)枚捨てる/g, '相手は自身の手札を$1枚選び、捨てる'],
  [/(その中から[^。]*?クリーチャー)と(タマシード)を好きな数/g, '$1または$2を好きな数'],
  [/これが進化クリーチャーなら、/g, 'このクリーチャーが進化クリーチャーなら、'],
  [/自分の山札をシャッフルし、(?:その後、)?上から/g, '自分の山札をシャッフルする。その後、自分の山札の上から'],
  [/シャッフルする。その後、山札の上から/g, 'シャッフルする。その後、自分の山札の上から'],
  // 1枚を表向きにして、合えば出す・合わなければ別の場所へ：1つの文にまとめて読む
  [/自分の山札の上から1枚を表向きに(?:する|してもよい)。それが([^。]+?)なら出(す|してもよい)。それ以外なら(タップして)?(マナゾーンに置く|手札に加える)/g, '自分の山札の上から1枚を表向きにし、それが$1なら出$2、合わなければ$3$4'],
  [/次のうちいずれか1つを選ぶ/g, '次の中から1回選ぶ'],
  // ウエポンを出すと、エンジンがその場で装備する
  [/。それがウエポン(?:なら|であれば)、このクリーチャーに装備する/g, ''],
  [/から出し、このクリーチャーに装備(する|してもよい)/g, 'から出$1'],
  [/から出する/g, 'から出す'],
  [/(\d+)(枚|つ)自分の(?=超次元|手札|墓地|マナ)/g, '$1$2、自分の'],
  [/だだし/g, 'ただし'],
  [/の実行コストを(\d+)少なくする/g, 'を実行するコストを$1少なくする'],
  [/(\[[a-z]+\d+\])を支払って/g, '$1支払って'],
  [/(光|水|闇|火|自然)のカードと(光|水|闇|火|自然)のカードをすべて/g, '$1または$2のカードをすべて'],
  [/自分の、名前に/g, '自分の名前に'],
  [/^このターン、自分のクリーチャー1体のパワーを/, '自分のクリーチャーを1体選ぶ。このターン、そのクリーチャーのパワーを'],
  [/^このターン、自分のクリーチャー1体に(「[^」]+」)を与え/, '自分のクリーチャーを1体選ぶ。このターン、そのクリーチャーに$1を与え'],
  [/(\d+)枚をマナゾーンに、(?:残り|もう1枚)を墓地に置く/g, '$1枚をマナゾーンに置き、残りを墓地に置く'],
  [/(\d+枚をタップしてマナゾーンに置き、)もう1枚を/g, '$1残りを'],
  [/自分の山札を見て、その中から/g, '自分の山札を見る。その中から'],
  [/光のカードと闇のカードをすべて/g, '光または闇のカードをすべて'],
  [/各ターン、クリーチャーを(\d+)体までしか出せない/g, '各ターン$1体までしかクリーチャーを出せない'],
  [/すべてのプレイヤーは、(コスト\d+以下の.*?クリーチャーを召喚できない)/g, '誰も$1'],
  [/その中から、名前に/g, 'その中から名前に'],
  [/プレイヤー1人の山札の上から1枚を見る。それを持ち主の墓地に置いてもよい/g, 'プレイヤー1人の山札の上から1枚を見て墓地に置いてもよい'],
  // 「自分の闇の、クリーチャーまたはタマシードが合計4つ以上」
  [/(自分の(光|水|闇|火|自然)の)、?クリーチャーまたはタマシードが合計/g, '$1クリーチャーまたは$2のタマシードが合計'],
  [/カードと同じ枚数、自分の山札の上からマナゾーンに置いてもよい/g, 'カードと同じ枚数のカードを、自分の山札の上からマナゾーンに置いてもよい'],
  [/^相手のコストがマナ枚数より大きいクリーチャーが出る時、相手はかわりにそのクリーチャーをマナゾーンに置く/, '相手のコストがマナ枚数より大きいクリーチャーが出る時、かわりにマナゾーンに置く'],
  [/このターンの終わりまで、/g, 'このターン、'],
  [/そのうちの(\d+)枚を/g, 'その中から$1枚を'],
  [/(^|[、。])山札の上から(\d+)枚を見る/g, '$1自分の山札の上から$2枚を見る'],
  // アイコンつきの能力が同じ行に続くもの（条件はアイコンから読む）
  [/。\{(x\+|xB)\}/g, '。\n{$1}'],
  [/^(?:\{STP\})?(S・トリガー・プラス)(ブロッカー)(?=\{x\+\})/, '$1\n$2\n'],
  [/自分よりシールドの数が多い相手(?:プレイヤー)?1人につき、/g, '相手のシールドが自分より多ければ、'],
  [/(?:その|こうして)捨てた(?:手札|カード)よりコストが小さい/g, '【選んだカードのコスト未満】の'],
  [/こうして捨てた手札/g, 'こうして捨てたカード'],
  [/カードをもう1枚引/g, 'カードを1枚引'],
  [/ただしコストは/g, 'ただし、コストは'],
  [/自分の山札の上から1枚を見る。(?:それを|そのカードを)墓地に置いてもよい/g, '自分の山札の上から1枚を見て墓地に置いてもよい'],
  [/自分の山札の上から1枚を見て、シールド化する/g, '自分の山札の上から1枚をシールド化する'],
  [/自分の山札の上から1枚を表向きにする。それが([^。]+?)なら、?(出す|出してもよい)。(?:それ以外なら|そうでなければ)、?(?:自分の)?(手札に加える|マナゾーンに置く|墓地に置く|山札の下に置く)/g, '自分の山札の上から1枚を表向きにし、それが$1なら$2、合わなければ$3'],
  [/自分の山札の上から(\d)枚を見る。(?:そのうち|その中から)1枚ずつ、?([^。]+?)に置く/g, '自分の山札の上から$1枚を1枚ずつ$2に置く'],
  [/自分の山札の上から(\d+)枚を見る。その中から好きな数を?墓地に置き、残りを好きな順序で山札の上に戻してもよい/g, '自分の山札の上から$1枚を見て好きな数墓地に置き残りを山札の上に戻す'],
  [/残りの1枚を/g, '残りを'],
  [/自分の山札の上から2枚を見る。その中から1枚をマナゾーンに置き、残りを手札に加える/g, '自分の山札の上から2枚のうち1枚をマナゾーンに置き残りを手札に加える'],
  [/自分の山札の上から(\d+)枚を見る。その中から(\d+)枚をマナゾーンに置き、残りを手札に加える/g, '自分の山札の上から$1枚のうち$2枚をマナゾーンに置き残りを手札に加える'],
  [/このターン中に出た自分のクリーチャーを1体選/g, '自分のこのターンに出たクリーチャーを1体選'],
  [/相手に見せてから手札に加え/g, '手札に加え'],
  [/可能なら、このクリーチャーを攻撃する/g, '可能ならこのクリーチャーを攻撃する'],
  [/相手によって選ばれない/g, '相手に選ばれない'],
  [/^相手のクリーチャーが、召喚以外/, '相手のクリーチャーが召喚以外'],
  [/そうしたら、自身の手札を/g, 'そうしたら、自分の手札を'],
  [/^(相手のターン中に、このクリーチャーが破壊された時、)自分の墓地からタップして出す/, '$1このクリーチャーを自分の墓地からタップして出す'],
  [/^このクリーチャーをタップした時/, 'このクリーチャーがタップした時'],
  [/次の相手ターン/g, '次の相手のターン'],
  [/その多色クリーチャーよりコスト/g, 'それよりコスト'],
  [/それよりもコスト/g, 'それよりコスト'],
  [/(?:その|こうして)捨てた(?:手札|カード)と同じコスト/g, 'それと同じコスト'],
  [/進化でない、?(コスト\d+以下の)、?クリーチャー/g, '$1進化ではないクリーチャー'],
  [/それらのクリーチャーを(?:持ち主の)?手札に戻す/g, 'それらを手札に戻す'],
  [/相手のクリーチャーの能力または相手の呪文によって、?このクリーチャーが/g, '相手の、クリーチャーの能力または呪文によって、このクリーチャーが'],
  [/(^|、)すべてのプレイヤーは(、?[^。]*?(?:唱えられない|召喚できない|出せない))/g, '$1誰も$2'],
  [/自分の山札の上から1枚を見る。それが([^。]+?)なら、?出してもよい/g, '自分の山札の上から1枚を見て、それが$1なら出してもよい'],
  [/その選んだクリーチャーを相手の手札に戻/g, 'そのクリーチャーを持ち主の手札に戻'],
  [/自分と相手のクリーチャーを1体ずつ選ぶ。その(?:2体|選んだクリーチャー)をバトルさせる/g, '自分と相手のクリーチャーを1体ずつ選んでバトルさせる'],
  [/(コスト\d+以下のクリーチャーを1体、自分の手札から)出し、相手のクリーチャーを1体選ぶ。[こそ]の2体をバトルさせる/g, '$1出す。そのクリーチャーと相手のクリーチャー1体をバトルさせる'],
  [/こうして出した自分のクリーチャーのコストが、自分のマナゾーンにあるカードの枚数より大きければ、そのクリーチャーを破壊する/g, '自分のマナゾーンにあるカードの枚数よりそのコストが大きければ破壊する'],
  [/自分の山札の上から(\d+)枚を見る。その中から、?コストの合計が(\d+)以下になるよう(?:に)?、?([^。、]+?)を(好きな数|\d+体まで)出す。残りを/g, '自分の山札の上から$1枚の中から合計コスト$2まで$3を$4出し、残りを'],
  [/^カードが自分のシールドゾーンに置かれた時または離れた時/, 'カードが自分のシールドゾーンに置かれた時または自分のシールドが離れた時'],
  [/バラバラエティ(\d+)[:：]/g, 'コストが異なる自分のエレメントが$1つ以上あれば、'],
  [/(カードを\d+枚引く。)こうして捨てたカードのコストが/g, '$1直前に捨てたカードのコストが'],
  [/(なら、出してもよい)。そうしたら、このターンの終わりに、そのクリーチャーを破壊する/g, '$1。このターンの終わりに、それを破壊する'],
  [/^(G・ゼロ[:：])((?:[^、。自相]+)があれば、)/, '$1バトルゾーンに$2'],
  [/ハイパーモード状態の/g, 'ハイパーモードを解放している'],
  [/^相手はこのクリーチャーを呪文で選べない/, '相手は呪文によってこのクリーチャーを選べない'],
  [/をすべて、表向きにシールド化する/g, 'をすべて表向きでシールド化する'],
  [/、名前に《([^》]+)》とある自分のクリーチャーがあれば/g, '、自分の、名前に《$1》とあるクリーチャーがあれば'],
  [/両方を選んでもよい/g, '両方選んでもよい'],
  [/同じコストを持つ(?=相手の)/g, '同じコストの'],
  [/クリーチャーをもう1体選/g, 'クリーチャーを1体選'],
  [/下に重ねたカード/g, '下にあるカード'],
  [/が、相手の手札以外から出る時、その持ち主は、?かわりに/g, 'が、相手の手札以外から出る時、かわりに'],
  [/このクリーチャーの召喚コストを(\[[a-z]+\d+\])にしてもよい/g, 'このクリーチャーを$1支払って召喚してもよい'],
  [/^(自分の.+?が破壊された時、)このクリーチャーが自分の墓地にあれば出す/, '$1このクリーチャーを自分の墓地から出す'],
  [/名前が《([^》]+)》ではない/g, '《$1》ではない'],
  [/次に自分が召喚する([^。]+?クリーチャー)のコストを最大(\d+)少なくしてもよい/g, '次に召喚する自分の$1のコストを$2少なくする'],
  [/相手の墓地からカードを1枚以上選んでもよい。そうしたら、相手はそれを山札に加えてシャッフルする/g, '相手の墓地のカードを好きな数山札に加えてシャッフルする'],
  [/自分の手札を好きな数、好きな順序で山札の下に置/g, '自分の手札を好きな数、山札の下に置'],
  [/自分の山札の上から(\d+)枚を見る。その中から好きな数を?山札の下に置き、残りを好きな順序で山札の上に置く/g, '自分の山札の上から$1枚を見て好きな数山札の下に置き残りを山札の上に戻す'],
  [/(する|し)(?=「[^」]+」を与える。?$)/g, '$1、'],
  [/^誰も、手札以外からカードを出せない/, 'プレイヤーは手札以外からエレメントを出せない'],
  [/^(各ターンの(?:終わり|はじめ)に)(?=自分の)/, '$1、'],
  [/自分の手札から好きな数の([^。、]+?)を出/g, '$1を好きな数、自分の手札から出'],
  [/自分の墓地にあるカードを数える。それと同じ枚数のカードを、自分の山札の上から墓地に置いてもよい/g, '自分の墓地にあるカードと同じ枚数、自分の山札の上から墓地に置いてもよい'],
  [/自分の山札の上から1枚を表向きにする。それが([^。]+?)なら、手札に加えてもよい。[^。]+?ではない場合、または、手札に加えない場合は、墓地に置く/g, '自分の山札の上から1枚を表向きにし、それが$1なら手札に加えてもよく、残りは墓地に置く'],
  [/相手がコストを支払わずにエレメントを出した時/g, '相手のエレメントがコストを支払わずに出た時'],
  // 公式の文字データの乱れ（「進化；」、箇条書きの記号の l、閉じかっこだけの残り）
  [/^進化[;；]/g, '進化-'],
  [/^[lｌ] ?(?=このクリーチャー)/g, ''],
  [/とばす。[)）]/g, 'とばす。'],
];

const replaceAll = (table: [RegExp, string][]) => (t: string) => table.reduce((x, [re, to]) => x.replace(re, to), t);
/** normalizeText の最後にかける言い換え */
export const fixWording = replaceAll(FIXES);
export const officialRewrite = replaceAll(REWRITES);

/** 名詞句（「コスト5以下の進化ではないアビス・クリーチャー」）を条件にする。読めなければ null */
function np(text: string): CardFilter | null {
  const both = text.match(/^、?([^。、]+?)と([^。、]+?)両方を種族に持つクリーチャー$/);
  if (both) {
    const [a, b] = [np(`${both[1]}・カード`), np(`${both[2]}・カード`)];
    return a?.race && b?.race ? { cardType: 'creature', race: a.race, anyOf: [{ race: b.race }] } : null;
  }
  const mixed = text.match(/^(.*の)?、?クリーチャーまたはタマシード$/);
  if (mixed) {
    const common = mixed[1] ? np(mixed[1].replace(/、$/, '') + 'クリーチャー') : {};
    return common && { ...common, cardType: undefined, anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] };
  }
  // 「〜クリーチャーまたは名前に《X》とあるクリーチャー」：条件ごとに分ける
  const parts = text.split(/、?または/);
  if (parts.length > 1 && /[《「]|パワー|コスト/.test(text) && parts.slice(0, -1).every((x) => /(?:クリーチャー|カード|呪文|タマシード|ドラゴン)$/.test(x))) {
    const fs = parts.map(np);
    return fs.every(Boolean) ? { anyOf: fs as CardFilter[] } : null;
  }
  // 「火のカード」「多色カード」「コスト6以上のカード」：カードの種類は問わない
  const any = text.match(/^((?:光|水|闇|火|自然)(?:または(?:光|水|闇|火|自然))*の|多色|無色|コスト\d+(?:以上|以下)?の)・?カード$/);
  if (any) {
    const f = np(`${any[1]}クリーチャー`);
    if (f) delete f.cardType;
    return f;
  }
  const element = text.match(/^(コスト\d+以[上下]の)エレメント$/);
  if (element) {
    const f = np(`${element[1]}カード`);
    return f && { ...f, not: { cardType: 'spell' } };
  }
  const t = text.replace(/の、/g, 'の').replace(/(》とある)(?=[^クカ名])/, '$1').replace(/・?カード$/, '');
  const f: CardFilter = {};
  if (!t) return f;
  if (!parseSubject(t, f)) return null;
  return /クリーチャー$/.test(t) && !f.anyOf ? { ...f, cardType: 'creature' } : f;
}
const count = (who: Quantity['who'], zone: Quantity['zone'], min: number, filter?: CardFilter): Condition => ({ type: 'compare', left: { who, zone, ...(filter ? { filter } : {}) }, op: '>=', right: min });

/** 「自分のNEOクリーチャーまたは進化クリーチャー」 */
const NEO_OR_EVO: CardFilter = { anyOf: [{ cardType: 'evolution' }, { typeLabelIncludes: 'NEO' }] };

/** 効果の1文 */
const cmp = (who: Quantity['who'], zone: Quantity['zone'], op: '>=' | '<=', right: number, filter?: CardFilter): Condition => ({ type: 'compare', left: { who, zone, ...(filter ? { filter } : {}) }, op, right });
const not = (condition: Condition): Condition => ({ type: 'not', condition });
const NON_CREATURE: CardFilter = { not: { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }] } };
const who = (w: string) => (w === '自分' ? 'self' : 'opponent') as 'self' | 'opponent';
const eitherAttacked = (min: number): Condition => ({ type: 'or', conditions: (['self', 'opponent'] as const).map((w) => ({ type: 'turnTally', what: 'attacks', who: w, min })) });
const THIS_TURN = '(?:(?:この|その)ターン中?に?、?)';

/** 「〜なら、」「〜あれば、」：文の頭の条件（1つ） */
const permanent = (maxCost: number): CardFilter => ({ maxCost, anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'tamaseed' }] });
const CONDITIONS: [RegExp, (m: M) => Condition | null][] = [
  // シビルカウント
  [/^(?:シビルカウント\d+[:：])?自分の(光|水|闇|火|自然)のクリーチャーまたは\1のタマシードが合計(\d+)つ以上(あれば|なければ)$/, (m) => {
    const c: Condition = { type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true, filter: { civilization: CIV_JA[m[1]], anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'tamaseed' }] } }, op: '>=', right: n(m[2]) };
    return m[3] === 'あれば' ? c : not(c);
  }],
  [/^自分の山札が(\d+)枚以下なら$/, (m) => cmp('self', 'deck', '<=', n(m[1]))],
  [
    /^自分の([^。、]+?の)エレメントが(\d+)つ以上あれば$/,
    (m) => {
      const filter = np(`${m[1]}カード`);
      return filter && Object.keys(filter).length ? { type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true, filter }, op: '>=', right: n(m[2]) } : null;
    },
  ],
  [/^このターン、?(?:自分のシールドゾーンにカードが|カードが自分のシールドゾーンに)置かれて(?:いれば|いたら)$/, () => ({ type: 'shieldAddedThisTurn', who: 'self' })],
  [/^このターン、?自分が呪文を唱えて(?:いれば|いたら)$/, () => ({ type: 'castThisTurn', who: 'self' })],
  [/^このターン、?相手が(?:自身の)?手札を捨てて(?:いれば|いたら)$/, () => ({ type: 'compare', left: { who: 'opponent', zone: 'hand', discardedThisTurn: true }, op: '>=', right: 1 })],
  [/^このターン、?自分のシールドがシールドゾーンを離れて(?:いれば|いたら)$/, () => ({ type: 'shieldLeftThisTurn', who: 'self' })],
  [/^自分のマナゾーンに裏向きのカードが(\d+)枚以上なければ$/, (m) => not(cmp('self', 'mana', '>=', n(m[1]), { faceDown: true }))],
  [/^自分のマナゾーンにカードが(\d+)枚以上あり$/, (m) => cmp('self', 'mana', '>=', n(m[1]))],
  [/^(光|水|闇|火|自然)文明があれば$/, (m) => { const f = np(`${m[1]}のカード`); return f && count('self', 'mana', 1, f); }],
  [/^自分のシールドが(\d+)個以上あれば$/, (m) => cmp('self', 'shield', '>=', n(m[1]))],
  [/^相手のシールドもクリーチャーもなければ$/, () => ({ type: 'and', conditions: [cmp('opponent', 'shield', '<=', 0), cmp('opponent', 'battle', '<=', 0, { cardType: 'creature' })] })],
  [/^(?:このクリーチャーが)?カード(\d+)枚でリンクして(?:いれば)$/, (m) => ({ type: 'godLinkCount', min: n(m[1]) })],
  [/^このクリーチャーがリンクして(いれば|いなければ)$/, (m) => (m[1] === 'いれば' ? { type: 'godLinked' } : not({ type: 'godLinked' }))],
  [/^(?:このクロスギア|これ)がクロスされて(いれば|いなければ)$/, (m) => (m[1] === 'いれば' ? { type: 'crossed' } : not({ type: 'crossed' }))],
  [
    /^(?:このクロスギア|これ)が([^。、]+?)にクロスされていれば$/,
    (m) => {
      const hostFilter = np(`${m[1]}・カード`);
      return hostFilter && (hostFilter.race || hostFilter.races) ? { type: 'gearAttached', hostFilter } : null;
    },
  ],
  [new RegExp(`^${THIS_TURN}クリーチャーが攻撃していれば$`), () => eitherAttacked(1)],
  [new RegExp(`^${THIS_TURN}クリーチャーが攻撃していなければ$`), () => not(eitherAttacked(1))],
  [new RegExp(`^${THIS_TURN}クリーチャーが(\\d+)回以上攻撃していれば$`), (m) => eitherAttacked(n(m[1]))],
  [new RegExp(`^${THIS_TURN}自分が呪文を唱えていなければ$`), () => not({ type: 'castThisTurn', who: 'self' })],
  [new RegExp(`^${THIS_TURN}自分がクリーチャーではないカードを(\\d+)枚以上実行していれば$`), (m) => ({ type: 'turnTally', what: 'played', who: 'self', min: n(m[1]), filter: NON_CREATURE })],
  [new RegExp(`^${THIS_TURN}自分がカードを(\\d+)枚以上引いてい(?:れば|て)$`), (m) => ({ type: 'turnTally', what: 'draws', who: 'self', min: n(m[1]) })],
  [new RegExp(`^${THIS_TURN}?自分の、?《(.+?)》が出ていなければ$`), (m) => not({ type: 'enteredNamedThisTurn', who: 'self', name: m[1] })],
  [new RegExp(`^${THIS_TURN}カードが自分のシールドゾーンを離れていなければ$`), () => not({ type: 'shieldLeftThisTurn' })],
  [/^相手がそのターン中、マナゾーンのカードをタップせずに、?クリーチャーを出すか呪文を唱えていて$/, () => ({ type: 'playedFreeThisTurn', who: 'opponent' })],
  [/^(?:この(?:クリーチャー|エレメント)|これ)がタップして(?:いれば|いたら)$/, () => ({ type: 'selfTapped' })],
  [/^(?:この(?:クリーチャー|エレメント)|これ)がアンタップして(?:いれば|いたら)$/, () => not({ type: 'selfTapped' })],
  [/^(?:このクリーチャー|これ)が進化クリーチャーなら$/, () => ({ type: 'selfIsEvolution' })],
  [/^このクリーチャーにカードが(\d+)枚以上含まれていなければ$/, (m) => not({ type: 'underCount', min: n(m[1]) - 1 })],
  [/^カードがこのクリーチャーの下にあれば$/, () => ({ type: 'underCount', min: 1 })],
  [/^自分のマナゾーンに((?:光|水|闇|火|自然)文明(?:と(?:光|水|闇|火|自然)文明)*)が(?:あれば|あり)$/, (m) => ({ type: 'and', conditions: m[1].split('と').map((c) => count('self', 'mana', 1, { civilization: np(`${c.replace('文明', '')}のクリーチャー`)!.civilization })) })],
  [/^自分と相手のシールドの数が合計(\d+)つ以下なら$/, (m) => cmp('any', 'shield', '<=', n(m[1]))],
  [/^シールドが1つもないプレイヤーがいれば$/, () => ({ type: 'or', conditions: [cmp('self', 'shield', '<=', 0), cmp('opponent', 'shield', '<=', 0)] })],
  [/^手札が(\d+)枚以上あるプレイヤーがいれば$/, (m) => ({ type: 'or', conditions: [cmp('self', 'hand', '>=', n(m[1])), cmp('opponent', 'hand', '>=', n(m[1]))] })],
  [/^相手の(手札|マナゾーンにあるカード)が自分のより多ければ$/, (m) => ({ type: 'compare', left: { who: 'opponent', zone: m[1] === '手札' ? 'hand' : 'mana' }, op: '>', right: { who: 'self', zone: m[1] === '手札' ? 'hand' : 'mana' } })],
  [/^(自分|相手)の超次元ゾーンに(カード|呪文)があれば$/, (m) => cmp(who(m[1]), 'hyperspatial', '>=', 1, m[2] === '呪文' ? { cardType: 'spell' } : undefined)],
  [/^相手のシールドが自分(?:のシールド)?より多ければ$/, () => ({ type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '>', right: { who: 'self', zone: 'shield' } })],
  [/^コストが異なる自分のエレメントが(\d+)つ以上(あれば|なければ)$/, (m) => ((c: Condition) => (m[2] === 'あれば' ? c : not(c)))({ type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true, distinctCost: true }, op: '>=', right: n(m[1]) })],
  [/^直前に捨てたカードのコストが(\d+)以上なら$/, (m) => ({ type: 'chosenMatches', filter: { minCost: n(m[1]) } })],
  [/^このターンにシールドが離れていなければ$/, () => not({ type: 'shieldLeftThisTurn' })],
  [/^自分のクリーチャーが相手のより多ければ$/, () => ({ type: 'compare', left: { who: 'self', zone: 'battle' }, op: '>', right: { who: 'opponent', zone: 'battle' } })],
  [/^自分のマナゾーンに無色カードがあれば$/, () => cmp('self', 'mana', '>=', 1, { civilization: 'zero' as never })],
  [/^自分のマナゾーンに(光|水|闇|火|自然)と(光|水|闇|火|自然)の文明が(あれば|なければ)$/, (m) => ((c: Condition) => (m[3] === 'あれば' ? c : not(c)))({ type: 'and', conditions: [m[1], m[2]].map((x) => cmp('self', 'mana', '>=', 1, np(`${x}のカード`)!)) })],
  [/^これがNEO進化クリーチャーなら$/, () => ({ type: 'selfIsEvolution' })],
  [
    /^自分の他の、?(.+?)が(?:(?:合計)?(\d+)(?:体|つ)以上)?あれば$/,
    (m) => {
      const fs = m[1].split('クリーチャーまたは').map((x, i, a) => np(i < a.length - 1 ? `${x}クリーチャー` : x));
      if (!fs.every((f) => f && Object.keys(f).length)) return null;
      return count('self', 'battle', n(m[2] ?? 1), { ...(fs.length > 1 ? { anyOf: fs as CardFilter[] } : fs[0]!), excludeSelf: true });
    },
  ],
  [/^クリーチャーが1体もないプレイヤーがいれば$/, () => ({ type: 'or', conditions: [cmp('self', 'battle', '<=', 0), cmp('opponent', 'battle', '<=', 0)] })],
  [/^自分のシールドがなければ$/, () => cmp('self', 'shield', '<=', 0)],
  [/^それがこのターンの(\d+)回目の攻撃であれば$/, (m) => ({ type: 'nthAttackThisTurn', n: n(m[1]) })],
  [new RegExp(`^${THIS_TURN}自分のクリーチャーが出ていれば$`), () => ({ type: 'enteredThisTurn', who: 'self', min: 1 })],
  [
    /^自分の(墓地|マナゾーン|手札)に(.+?カード)が(\d+)枚以上あれば$/,
    (m) => {
      const f = np(m[2]);
      return f && Object.keys(f).length ? count('self', ZONE[m[1] as ZoneWord], n(m[3]), f) : null;
    },
  ],
  [/^自分のクリーチャーで、?すべての文明が揃っていれば$/, () => ({ type: 'civsInBattle', min: 5 })],
  [/^今のターンが(自分|相手)のターンなら$/, (m) => (m[1] === '相手' ? { type: 'opponentTurn' } : not({ type: 'opponentTurn' }))],
  [/^自分のマナゾーンにあるカードの枚数が相手以下なら$/, () => ({ type: 'compare', left: { who: 'self', zone: 'mana' }, op: '<=', right: { who: 'opponent', zone: 'mana' } })],
  [/^自分のマナゾーンと墓地に合計(\d+)枚以上カードがあれば$/, (m) => ({ type: 'compare', left: { who: 'self', zone: 'mana', extraZones: ['graveyard'] }, op: '>=', right: n(m[1]) })],
  [/^(?:水晶武装\d+[:：])?自分のマナゾーンに裏向きのカードが(\d+)枚以上あれば$/, (m) => cmp('self', 'mana', '>=', n(m[1]), { faceDown: true })],
  [/^自分の山札にカードがなければ$/, () => cmp('self', 'deck', '<=', 0)],
  [/^自分の手札が(\d+)枚(以下|以上)(?:なら|で)$/, (m) => cmp('self', 'hand', m[2] === '以下' ? '<=' : '>=', n(m[1]))],
  [/^自分の手札がこのカードだけなら$/, () => cmp('self', 'hand', '<=', 1)],
  [/^自分のマナゾーンにカードが(\d+)枚以上あれば$/, (m) => cmp('self', 'mana', '>=', n(m[1]))],
  [/^自分のエレメントが1つもなければ$/, () => ({ type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true }, op: '<=', right: 0 })],
  [/^(.+?・カード)が(\d+)枚以上自分の墓地にあれば$/, (m) => (np(m[1]) ? count('self', 'graveyard', n(m[2]), np(m[1])!) : null)],
  [/^自分の、?《(.+?)》がなければ$/, (m) => not({ type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true, filter: { nameEquals: m[1] } }, op: '>=', right: 1 })],
  [
    /^(自分の、?|バトルゾーンに)([^、。]+(?:、[^、。]*とある[^、。]+)?)が(?:(\d+)(?:体|つ|枚)以上)?(?:あれば|あり)$/,
    (m) => {
      const f = !/ゾーン|手札|墓地|シールド|山札|《/.test(m[2].replace(/名前に《[^》]+》/, '')) && np(m[2]);
      return f && Object.keys(f).length ? count(m[1].startsWith('自分') ? 'self' : 'any', 'battle', n(m[3] ?? 1), f) : null;
    },
  ],
];

/** 文の頭の「〜なら、」（「〜あり、〜なければ、」とつながったものも）を条件にする */
export function officialCondition(text: string): { body: string; condition: Condition } | null {
  const conditions: Condition[] = [];
  let rest = text.replace(/^その後、/, '');
  for (;;) {
    let hit = false;
    for (let i = rest.indexOf('、'); i > 0 && !hit; i = rest.indexOf('、', i + 1)) {
      const head = rest.slice(0, i);
      if (/。/.test(head)) break;
      if (!/(?:ば|なら|あり|いて|で|たら)$/.test(head)) continue;
      for (const [re, build] of CONDITIONS) {
        const m = head.match(re);
        const c = m && build(m);
        if (!c) continue;
        conditions.push(c);
        rest = rest.slice(i + 1);
        hit = true;
        // 「〜あり、」のように続くものだけ、次の条件も読む
        if (/(?:ば|なら|たら)$/.test(head)) return { body: rest, condition: conditions.length > 1 ? { type: 'and', conditions } : conditions[0] };
        break;
      }
    }
    if (!hit) return null;
  }
}

/** 「2体まで」「好きな数」「すべて」 */
const picks = (w: string, max: number): { pickCount: number; pickAll?: boolean } => (w === 'すべて' ? { pickCount: max, pickAll: true } : w === '好きな数' ? { pickCount: max } : { pickCount: n(w.match(/\d+/)![0]) });
const REST = (w: string) => (/山札の下/.test(w) ? 'deckBottom' : /墓地/.test(w) ? 'graveyard' : /マナ/.test(w) ? 'mana' : 'hand') as 'deckBottom' | 'graveyard' | 'mana' | 'hand';
const CHOSEN: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' };
const FOE: TargetSpec = { owner: 'opponent', zone: 'battle', count: 1 };
const DEST: Record<string, MoveDest> = { 出す: 'battle', 手札に戻す: 'hand', 手札に加える: 'hand', マナゾーンに置く: 'mana' };

const SENTENCES: [RegExp, (m: M) => EffectDef[] | null][] = [
  ...X_SENTENCES,
[/^相手もカードを1枚、自身のマナゾーンから手札に戻す$/, () => [{ type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1, chooser: 'opponent' }, to: 'hand' }]],
[/^パワーが(\d+)より大きい相手のクリーチャーを1体選び、持ち主の手札に戻す$/, (m) => [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { minPower: +m[1] + 1 } }, to: 'hand' }]],
// single2
// US パンク
[/^こうして破壊した数だけ、カードを引き、手札からエグザイル・クリーチャーを出す$/, () => [
  { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 1 }] },
  { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { typeLabelIncludes: 'エグザイル' } }, to: 'battle' }] }]],
// グレンモルト剣
[/^(?:そうしたら、)?コスト(\d+)以下の進化ではないクリーチャー1体またはオーラを1枚、自分の墓地からバトルゾーンに出す$/, (m) => [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { anyOf: [{ cardType: 'creature', maxCost: n(m[1]) }, { typeLabelIncludes: 'オーラ', maxCost: n(m[1]) }] } }, to: 'battle' }]],
[/^それがドラゴンなら、このクリーチャーを《[^《》]+》側に裏返す$/, () => [{ type: 'conditional', condition: { type: 'chosenMatches', filter: { race: 'ドラゴン' } }, then: [{ type: 'flipSelf', to: 'back' }] }]],
// 深淵の手紙
[/^このターン中に自分のクリーチャーが1体でも離れていたら、カードを1枚引く$/, () => [{ type: 'conditional', condition: { type: 'leftBattleThisTurn', who: 'self', min: 1 }, then: [{ type: 'draw', count: 1 }] }]],
// 祝え！この物語の終幕を！
[/^そのクリーチャーに「スピードアタッカー」を与える$/, () => [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { speedAttacker: true } }]],
[/^このターンの終わりに、そのクリーチャーを山札の上に置く$/, () => [{ type: 'atTurnEnd', effects: [{ type: 'move', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, to: 'deckTop' }] }]],
// 防羅の意志 ベンリーニ
[/^自分の手札を1枚裏向きのまま、新しいシールドとして自分のシールドゾーンに置く$/, () => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'shield' }]],
// 黙示録、それはラグナロク（前の「自分のシールドをすべて墓地に置く」で選んだ枚数を使う）
[/^このようにして墓地に置いたカードの枚数より(\d+)枚多く、自分の山札の上から裏向きのまま、それぞれ新しいシールドとしてシールドゾーンに置く$/, (m) => [{ type: 'repeat', per: 'chosen', plus: n(m[1]), unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'shield' }] }]],
// 密かで華麗なるカイタイ
[/^その中から1枚選んで表向きにし、新しいシールドとして持ち主のシールドゾーンに置いてもよい$/, () => [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, upTo: true }, to: 'shield', faceUp: true }]],
// 王来英雄 モモキングRX
[/^このクリーチャーから進化できるコスト(\d+)以下のクリーチャーを1体、自分の手札からこのクリーチャーの上に置く$/, (m) => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { maxCost: n(m[1]), evolvesOntoSource: true } }, to: 'battle', ontoSource: true }]],
// テ・ラ・スザーク（墓地に置かなかった時は何もしない）
[/^それが進化クリーチャーなら手札に加え、そうでなければカードを1枚引く$/, () => [{ type: 'conditional', condition: { type: 'chosenMatches', filter: {}, any: true }, then: [
  { type: 'conditional', condition: { type: 'chosenMatches', filter: { cardType: 'evolution' } },
    then: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'chosen', anyZone: true }, to: 'hand' }],
    else: [{ type: 'draw', count: 1 }] }] }]],
// ゲット・ザ・フューチャー
[/^その捨てたカード以下のコストを持つ相手のクリーチャーを1体破壊する$/, () => [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', refCost: 'le' } } }]],
// 悪魔神ドルバロム
[/^各プレイヤーは闇以外のカードをすべて、自身のマナゾーンから墓地に置く$/, () => [{ type: 'move', target: { owner: 'any', zone: 'mana', count: 'all', filter: { not: { civilization: 'darkness' } } }, to: 'graveyard' }]],
// single1
[/^クリーチャーを1体、自分のマナゾーンから、自分の進化クリーチャーの下に置いてもよい$/,
  () => [{ type: 'optional', effects: [{ type: 'tuckUnder', from: 'mana', host: 'evolution' }] }]],
[/^【自分マナゾーン枚数以下】の、クリーチャー1体またはタマシードを1枚、自分のマナゾーンから出してもよい$/,
  () => [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: { maxCostCount: { who: 'self', zone: 'mana' }, anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } }, to: 'battle' }]],
[/^自分のターン中にこの呪文を唱えたなら、このターン、自分は呪文を唱えられない$/,
  () => [{ type: 'conditional', condition: { type: 'not', condition: { type: 'opponentTurn' } }, then: [{ type: 'turnStatic', static: { type: 'cannotCast', who: 'self' } }] }]],
[/^自分のクリーチャーを1体選(?:ぶ。このターン、そのクリーチャーのパワーを|び、このターン、そのパワーを)\+6000し、「パワード・ブレイカー」を与える$/,
  () => [{ type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
    { type: 'powerMod', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, amount: 6000 },
    { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { poweredBreaker: true } }]],
[/^自分のクリーチャーを1体選ぶ。このターン、そのクリーチャーがバトルに勝った時、アンタップする$/,
  () => [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, keywords: { untapOnBattleWin: true } }]],
[/^このようにして見せたカードが光または闇のカードなら、クリーチャーを1体選び、持ち主の手札に戻してもよい$/,
  () => [{ type: 'conditional', condition: { type: 'chosenMatches', filter: { civilizations: ['light', 'darkness'] } }, then: [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } }, to: 'hand' }] }]],
[/^自分の手札を1枚、表向きにし、新しいシールドとしてシールドゾーンに置く$/,
  () => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'shield', faceUp: true }]],
[/^そのカードとコストが同じ相手のクリーチャーをすべて破壊する$/,
  () => [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature', costInChosen: true } } }]],
[/^クリーチャー以外のエレメントを1つ選び、持ち主の墓地に置く$/,
  () => [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 1, element: true, filter: { not: { cardType: 'creature' } } }, to: 'graveyard' }]],
[/^自分の手札が(\d+)枚以下なら、攻撃を中止する$/,
  (m) => [{ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'hand' }, op: '<=', right: Number(m[1]) }, then: [{ type: 'cancelAttack' }] }]],
[/^このターン、自分のクリーチャー1体はブロックされない$/,
  () => [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, keywords: { unblockable: true } }]],
[/^このターン、自分のクリーチャー1体のパワーを2倍にし、「パワード・ブレイカー」を与える$/,
  () => [{ type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
    { type: 'powerMod', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, amount: 0, double: true },
    { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { poweredBreaker: true } }]],
// rp12
[/^相手のクリーチャーを好きな数、パワーの合計が(\d+)以下になるように選び、破壊する$/,
  (m) => [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 99, upTo: true, maxTotalPower: n(m[1]) } }]],
[/^相手のパワー(\d+)以下のクリーチャーを1体選んで裏向きにし、新しいシールドとして持ち主のシールドゾーンに置く$/,
  (m) => [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { maxPower: n(m[1]), cardType: 'creature' } }, to: 'shield' }]],
[/^相手のパワー(\d+)以下のクリーチャーはすべて、次の相手のターンのはじめにアンタップしない$/,
  (m) => [{ type: 'grantKeyword', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { maxPower: n(m[1]), cardType: 'creature' } }, keywords: { noUntap: true }, untilNextTurn: true }]],
[/^クリーチャーを1体選び、このターン、そのパワーは\+(\d+)され、次の自分のターンのはじめまで、相手プレイヤーを攻撃できない$/,
  (m) => [{ type: 'choose', target: { owner: 'any', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
    { type: 'powerMod', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' }, amount: n(m[1]) },
    { type: 'grantKeyword', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { cannotAttackPlayers: true }, untilNextTurn: true }]],
// rp13
[/^自分のシールドを1つ選ぶ。次の自分のターンのはじめまで、そのシールドのカードすべてに「S・トリガー」を与える$/,
  () => [{ type: 'choose', target: { owner: 'self', zone: 'shield', count: 1 } }, { type: 'turnStatic', static: { type: 'shieldTriggerGrant', filter: {}, allSides: true, chosenOnly: true }, untilNextTurn: true }]],
  [/^コスト(\d+)以下のクリーチャー1体またはタマシードを1枚、自分の手札から出(す|してもよい)$/,
    (m) => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, ...(m[2] === 'す' ? {} : { upTo: true }), filter: permanent(n(m[1])) }, to: 'battle' }]],
  [/^相手の、?コスト(\d+)以下のクリーチャー1体またはタマシードを1枚、シールド化する$/,
    (m) => [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, filter: permanent(n(m[1])) }, to: 'shield' }]],
  [/^相手の、?コスト(\d+)以下のクリーチャー1体またはタマシードを1枚、持ち主の手札に戻す$/,
    (m) => [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, filter: permanent(n(m[1])) }, to: 'hand' }]],
  [/^相手の、?コスト(\d+)以下のクリーチャー1体またはタマシードを1枚選ぶ。相手はそれをマナゾーンに置く$/,
    (m) => [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, filter: permanent(n(m[1])) }, to: 'mana' }]],
  [/^このターン、次に出た自分のクリーチャーに、このターンの終わりまで「(スピードアタッカー|マッハファイター)」を与える$/,
    (m) => [{ type: 'nextSummonDiscount', amount: 0, min: 1, grant: m[1] === 'マッハファイター' ? { machFighter: true } : { speedAttacker: true } }]],
  [/^自分のクリーチャーとタマシードをすべてアンタップする$/, () => [{ type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all', element: true } }]],
  [/^相手のコスト(\d+)以下の、クリーチャー1体またはタマシードを1枚、破壊する$/, (m) => [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, filter: { maxCost: n(m[1]), anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'tamaseed' }] } } }]],
  [/^クリーチャーを2体選ぶ。この2体をバトルさせる$/, () => [{ type: 'fightPair', target: { owner: 'any', zone: 'battle', count: 2, filter: { cardType: 'creature' } } }]],
  [/^自分のシールドが(\d+)以上あれば、自分はゲームに勝つ$/, (m) => [{ type: 'conditional', condition: count('self', 'shield', n(m[1])), then: [{ type: 'winGame' }] }]],
  [/^自分の墓地のカードをシャッフルし、山札の下に置く$/, () => [{ type: 'graveToDeckBottom', who: 'self' }]],
// S04 漆黒の深淵 ジャシン帝
[/^(?:その後、)?【自分墓地枚数以下】の相手のクリーチャー1体またはタマシードを1枚、破壊する$/,
  () => [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }], maxCostCount: { who: 'self', zone: 'graveyard' } } } }]],
// S06 アポロデス（直前の discardUnder が lastChosen を残す）
[/^このターン、こうして墓地に置いたカード1枚につき、相手のクリーチャーすべてのパワーを-4000する$/,
  () => [{ type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature' } }, amount: -4000 }] }]],
// 042 アウゼスの天黒筺
[/^そのクリーチャーの持ち主は、自身の山札の上から1枚目をシールド化する$/,
  () => [{ type: 'deckTopTo', count: 1, to: 'shield', who: 'chosenOwner' }]],
// 輝跡の大地（直前の「マナゾーンから出す」が lastChosen を残す）
[/^(?:その後、)?このようにして出したのがクリーチャーなら、選んだクリーチャーと相手のクリーチャー1体をバトルさせてもよい$/,
  () => [{ type: 'conditional', condition: { type: 'chosenMatches', filter: { cardType: 'creature' } }, then: [
    { type: 'optional', effects: [{ type: 'fight', fighter: 'chosen', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }] }] }]],
// 039 喜望
[/^こうしてタップしたクリーチャー1体につき1回、GR召喚する$/, () => [{ type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'grSummon', count: 1 }] }]],
// 050 ガンナー=パトローラー（前の文で動かしたシールドが chosen に残るか要確認）
[/^(?:その後、)?こうして墓地に置いたシールドと同じ数、自分の山札の上からシールド化する$/, () => [{ type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'addShieldFromDeck', count: 1 }] }]],
// 033 グレンモルト剣（裏面がクロスギア。to の向きは要確認）
[/^それがドラゴンなら、このクリーチャーをクロスギア側に裏返す$/, () => [{ type: 'conditional', condition: { type: 'chosenMatches', filter: { race: 'ドラゴン' } }, then: [{ type: 'flipSelf', to: 'back' }] }]],
// 054 ミステリー・キューブ
// 084 デモンズ・ライト
[/^自分の手札(?:にあるカード)?1枚につき、このターン、そのクリーチャーのパワーを-1000する$/, () => [{ type: 'powerMod', target: CHOSEN, amount: -1000, perCount: { who: 'self', zone: 'hand' } }]],
// 099 オンソク童子
[/^このクリーチャーがタマシードから進化していれば、カードを1枚引く$/, () => [{ type: 'conditional', condition: { type: 'underHas', filter: { typeLabelIncludes: 'タマシード' } }, then: [{ type: 'draw', count: 1 }] }]],

// 45 タブラサ（Dスイッチ一般形 textParser 4775行が受ける）
[/^自分のマナゾーンにある裏向きのカードをすべてアンタップする$/, () => [{ type: 'untap', target: { owner: 'self', zone: 'mana', count: 'all', filter: { faceDown: true } } }]],
// 47 ブリティッシュ・パビリオン
[/^このターン破壊された自分のクリーチャーをすべて、自分の墓地から手札に戻す$/, () => [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', filter: { destroyedThisTurn: true, cardType: 'creature' } }, to: 'hand' }]],
// 34 アルケミスト・ヒルズ
[/^自分の墓地と手札を山札に加えてシャッフルし、カードを5枚引く$/, () => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 'all' }, to: 'deckBottom' }, { type: 'graveyardToDeck' }, { type: 'draw', count: 5 }]],
// 057 選択肢2の後半（前半の「1枚を手札に加えるかマナゾーンに置く」は読める）
[/^このクリーチャーから進化できる、【自分マナゾーン枚数以下】のクリーチャーを1体、自分の手札またはマナゾーンから選び、このクリーチャーの上に置く$/,
  () => [{ type: 'move', target: { owner: 'self', zone: 'hand', extraZones: ['mana'], count: 1, filter: { cardType: 'creature', evolvesOntoSource: true, maxCostCount: { who: 'self', zone: 'mana' } } }, to: 'battle', ontoSource: true }]],
// 086（直前の lookAtTop が lastChosen を残すことは未確認）
[/^このようにして表向きにしたカードが多色なら、クリーチャーを1体選び、持ち主の手札に戻してもよい$/,
  () => [{ type: 'conditional', condition: { type: 'chosenMatches', filter: { multicolor: true } }, then: [{ type: 'optional', effects: [{ type: 'bounce', target: { owner: 'any', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }] }] }]],
// 023（前半のマナ送りは既存。perCount が turnStatic で効くか未確認）
[/^このターン、無色ではないクリーチャーすべてのパワーを、自分のマナゾーンにある裏向きのカード1枚につき-2000する$/,
  () => [{ type: 'turnStatic', static: { type: 'powerMod', amount: -2000, perCount: { who: 'self', zone: 'mana', filter: { faceDown: true } }, appliesTo: { owner: 'any', filter: { not: { civilization: 'zero' } } } } }]],
  [/^このターン中に攻撃したら、ターンの終わりにそのクリーチャーを山札の下に置く$/, () => [{ type: 'markLeaveIfAttacked' }]],
  [/^自分は、?その中でコストが一番大きいクリーチャー以上のコストを持つクリーチャーを1体、?自分の手札からコストを支払わずに召喚(?:してもよい|する)$/, () => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'creature', geMaxCostOfChosen: true } }, to: 'battle' }]],
// 052 魔誕の死神ベル・ヘル・デ・スカル：SENTENCES に追加。
// 1文目は choose（upTo・element・maxTotalCost:6）として読めていて、残るのは2文目だけ
[/^それらをすべて、持ち主のマナゾーンに置くか破壊する$/, () => [{ type: 'chooseOne', options: [
  { label: 'マナゾーンに置く', effects: [{ type: 'move', target: CHOSEN, to: 'mana' }] },
  { label: '破壊する', effects: [{ type: 'destroy', target: CHOSEN }] } ] }]],
  [/^このクリーチャーから進化できるコスト(\d+)以下のクリーチャーを1体、自分の墓地からこのクリーチャーの上に(?:置いてもよい|置く)$/, (m) => [{ type: 'evolveOntoSelf', count: 1, nameIncludes: '', fromHandMaxCost: n(m[1]), fromZone: 'graveyard' }]],
  [/^それがこのクリーチャーの下にあった最後の1枚でフェニックス・カードなら、自分はゲームに勝つ$/, () => [{ type: 'winIfLastUnder', race: 'フェニックス' }]],
  [/^選んだクリーチャーをすべてタップする$/, () => [{ type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'chosen' } }]],
  [/^そのカードが最後の1枚でフェニックスなら、自分はゲームに勝利する$/, () => [{ type: 'winIfLastUnder', race: 'フェニックス' }]],
  [/^次の自分のターンのはじめまで、その捨てたカードと同じコストの相手のクリーチャーはすべて、攻撃もブロックもできない$/, () => [{ type: 'lockCostOfChosen', attackBlock: true }]],
  [/^自分のマナゾーンにある.{0,4}ドラゴン.{0,8}の枚数以下のコストを持つエレメントを1つ、自分の超次元ゾーンから(?:出してもよい|出す)$/, () => [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, upTo: true, element: true, filter: { maxCostCount: { who: 'self', zone: 'mana', filter: { race: 'ドラゴン' } } } }, to: 'battle' }]],
  // ウエポンの装備はエンジンが自動で行う
  [/^それがウエポンなら、このクリーチャーに装備する$/, () => []],
// T06 ボスカツ（SENTENCES。discardRandom は捨てたカードを lastChosen に残す）
[/^その捨てた(?:手札|カード)と同じ文明を持つ、コスト8以下の多色クリーチャーを1体、自分の手札から出(?:す|してもよい)$/, () => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'creature', maxCost: 8, multicolor: true, refCivs: true } }, to: 'battle' }]],
  [/^引いた枚数より1枚少ない枚数、自分の手札を捨てる$/, () => [{ type: 'repeat', per: { who: 'opponent', zone: 'hand' }, unit: 1, plus: -1, effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }] }]],
[/^こうして手札に加えたカードが火で、自分のマナゾーンに水文明があれば、相手のエレメントを1つ選び、持ち主の手札に戻す$/, () => [{ type: 'conditional', condition: { type: 'and', conditions: [{ type: 'chosenMatches', filter: { civilization: 'fire' } }, { type: 'compare', left: { who: 'self', zone: 'mana', filter: { civilization: 'water' } }, op: '>=', right: 1 }] }, then: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true }, to: 'hand' }] }]],
[/^こうして破壊したエレメントのコストの合計以下のコストを持つクリーチャーを1体、自分の手札からコストを支払わずに召喚(?:してもよい|する)$/, () => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'creature', maxCostSumOfChosen: true } }, to: 'battle' }]],
  [/^それがドラゴン・カードなら、この呪文を、唱えた後で墓地に置くかわりに手札に(?:加える|戻す)$/, () => [{ type: 'conditional', condition: { type: 'chosenMatches', filter: { race: 'ドラゴン' } }, then: [{ type: 'returnThisSpell' }] }]],
  [/^その選んだクリーチャーとこれを装備したクリーチャーをバトルさせる$/, () => [{ type: 'fight', target: CHOSEN, fighter: 'equipHost' }]],
  [/^自分の墓地にあるクリーチャーを1体、その下に(?:置く|置いてもよい)$/, () => [{ type: 'tuckUnder', from: 'graveyard', host: 'event' }]],
  [/^クリーチャーを1体、自分のマナゾーンから自分の進化クリーチャーの下に(?:置く|置いてもよい)$/, () => [{ type: 'tuckUnder', from: 'mana', host: 'evolution' }]],
  [/^そのクリーチャーに「スピードアタッカー」を与え、このターンの終わりに破壊(?:する|してもよい)$/, () => [{ type: 'grantKeyword', target: CHOSEN, keywords: { speedAttacker: true } }, { type: 'atTurnEnd', effects: [{ type: 'destroy', target: CHOSEN }] }]],
  [/^自分の山札をシャッフルする。そのクリーチャーに「スピードアタッカー」を与え、このターンの終わりに破壊(?:する|してもよい)$/, () => [{ type: 'shuffleDeck' }, { type: 'grantKeyword', target: CHOSEN, keywords: { speedAttacker: true } }, { type: 'atTurnEnd', effects: [{ type: 'destroy', target: CHOSEN }] }]],
  [/^次の自分のターンのはじめに、そのクリーチャーをマナゾーンに(?:置く|置いてもよい)$/, () => [{ type: 'atNextTurnStart', effects: [{ type: 'move', target: CHOSEN, to: 'mana' }] }]],
  [/^こうして加えたシールドと同じ数、相手は自身の手札を選び、捨て(?:る|てもよい)$/, () => [{ type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'graveyard' }] }]],
  [/^このターン、こうして捨てたカード以上のコストを持つ相手のクリーチャーは、攻撃もブロックもできない$/, () => [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotAttack: true, cannotBlock: true }, appliesTo: { owner: 'opponent', filter: { geCostOfChosen: true } } } }]],
  [/^サイキック・クリーチャー(?:1体を|を1体選び、それを)次に大きいか小さいコストの面に裏返(?:す|してもよい)$/, () => [{ type: 'flipChosenPsychic' }]],
  [/^次の自分のターンのはじめまで、相手はその選んだクリーチャーと同じコストのクリーチャーを出せない$/, () => [{ type: 'lockCostOfChosen' }]],
  [/^こうして墓地に置いたカード1枚につき、そのカードのコスト以下のサイキック・クリーチャーを1体、自分の超次元ゾーンから出(?:す|してもよい)$/, () => [{ type: 'hyperPerChosenCost' }]],
  [/^こうして捨てたカードのいずれかと同じコストを持つ相手のクリーチャーを1体選び、持ち主の手札に戻す$/, () => [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', costInChosen: true } }, to: 'hand' }]],
  [/^相手の、?クリーチャー1体またはシールドを1つ選び、持ち主のマナゾーンに置く$/, () => [{ type: 'move', target: { owner: 'opponent', zone: 'battle', extraZones: ['shield'], count: 1, filter: { anyOf: [{ cardType: 'creature' }, { not: { cardType: 'creature' } }] } }, to: 'mana' }]],
  [/^コスト(\d+)以下の闇の、?クリーチャー(?:1体)?または(?:コスト\d+以下の)?(?:闇の)?オーラを1[つ枚]、自分の墓地から出す$/, (m) => [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { civilization: 'darkness', maxCost: n(m[1]), anyOf: [{ cardType: 'creature' }, { typeLabelIncludes: 'オーラ' }] } }, to: 'battle' }]],
  [/^自分の山札の上から1枚を表向きでシールド化する$/, () => [{ type: 'deckTopTo', count: 1, to: 'shield', faceUp: true }]],
  [/^(?:このターン、)?次に召喚する自分のクリーチャーのコストを(\d+)少なくし、出たら「スピードアタッカー」を与える$/, (m) => [{ type: 'nextSummonDiscount', amount: n(m[1]), min: 1, grant: { speedAttacker: true } }]],
  [/^《[^》]+》以外のクリーチャーの名前を1つ選ぶ$/, () => [{ type: 'chooseName' }]],
  [/^コストの合計が(\d+)以下になるように、(ディスタス)を好きな数、自分の手札、墓地、?またはマナゾーンから出す$/, (m) => [{ type: 'move', target: { owner: 'self', zone: 'hand', extraZones: ['graveyard', 'mana'], count: 99, upTo: true, maxTotalCost: n(m[1]), filter: { race: m[2], cardType: 'creature' } }, to: 'battle' }]],
  [/^自分の山札をシャッフルし、上から1枚を表向きにする。それがクリーチャーまたは呪文なら、コストを支払わずに実行してもよい$/, () => [{ type: 'shuffleDeck' }, { type: 'revealTopCard', ifCreature: 'battle', ifSpell: 'cast' }]],
  [/^次の自分のターンのはじめまで、相手のクリーチャーすべての能力を無視する$/, () => [{ type: 'turnStatic', static: { type: 'ignoreAbilities', who: 'opponent', filter: { cardType: 'creature' } }, untilNextTurn: true }]],
  [/^裁きの紋章呪文を1枚、自分の手札からコストを支払わずに唱えてもよい$/, () => [{ type: 'playFree', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { race: '裁きの紋章', cardType: 'spell' } }, as: 'spell' }]],
  [/^自分の山札をシャッフルする$/, () => []],
  [/^コストが異なる呪文を好きな数、自分の墓地から手札に戻(?:す|してもよい)$/, () => [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 99, upTo: true, distinctCost: true, filter: { cardType: 'spell' } }, to: 'hand' }]],
  [/^「S・トリガー」を持つ、?呪文またはクリーチャーを1つ、自分の手札からコストを支払わずに実行してもよい$/, () => [{ type: 'playFree', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { hasKeyword: 'shieldTrigger', anyOf: [{ cardType: 'spell' }, { cardType: 'creature' }, { cardType: 'evolution' }] } } }]],
  [/^このターンの攻撃中、そのクリーチャーのパワーは\+(\d+)される$/, (m) => [{ type: 'powerMod', target: CHOSEN, amount: n(m[1]) }]],
  [/^自分の山札からカードを1枚さがして表向きにし、自分のマナゾーンに置く$/, () => [{ type: 'lookAtTop', count: 99, pickCount: 1, pickTo: 'mana', restTo: 'shuffle' }]],
  [/^このクリーチャーと相手のクリーチャー(?:を)?1体を?バトルさせる$/, () => [{ type: 'fight', target: FOE }]],
  [/^(?:進化の後、)?(?:その)?選んだクリーチャーとこのクリーチャーをバトルさせる$/, () => [{ type: 'fight', target: CHOSEN }]],
  [/^このクリーチャーと(?:その)?選んだクリーチャーをバトルさせる$/, () => [{ type: 'fight', target: CHOSEN }]],
  [/^(?:その後、)?山札をシャッフルする$/, () => [{ type: 'shuffleDeck' }]],
  [/^自分のシールドが1(?:枚|つ)でもあれば、裏向きのまま1(?:枚|つ)選び、自分の墓地に置く$/, () => [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'graveyard' }]],
  [/^相手の、?クリーチャーとマナゾーンにあるカードをすべてタップする$/, () => [{ type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 'all' } }, { type: 'tap', target: { owner: 'opponent', zone: 'mana', count: 'all' } }]],
  [
    /^自分の(マナゾーンと墓地|墓地とマナゾーン)から好きな数の([^。、]+?)を出す$/,
    (m) => {
      const f = np(m[2]);
      return f && Object.keys(f).length ? [{ type: 'move', target: { owner: 'self', zone: 'mana', extraZones: ['graveyard'], count: 99, upTo: true, filter: { ...f, cardType: 'creature' } }, to: 'battle' }] : null;
    },
  ],
  [/^次の相手のターン(?:中)?、?相手はクリーチャーを(\d+)体しか出せない$/, (m) => [{ type: 'turnStatic', static: { type: 'playLimit', who: 'opponent', what: 'creature', max: n(m[1]) }, untilNextTurn: true, onlyOpponentTurn: true }]],
  [/^(?:その後、)?各プレイヤーはカードを(\d+)枚まで引く$/, (m) => [{ type: 'draw', count: n(m[1]), upTo: true, who: 'both' }]],
  [/^(?:その後、)?裁きの紋章を1枚、?自分の手札からコストを支払わずに唱える$/, () => [{ type: 'playFromHandFree', filter: { race: '裁きの紋章', cardType: 'spell' } }]],
  [
    /^自分のマナゾーンの枚数以下のコストを持つ([^。、]+?)を1(?:枚|体)、?マナゾーンから出す$/,
    (m) => {
      const f = np(m[1]);
      return f && [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, filter: { ...f, maxCostCount: { who: 'self', zone: 'mana' } } }, to: 'battle' }];
    },
  ],
  [/^このターン中に出た相手のクリーチャーをすべて破壊する$/, () => [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { enteredThisTurn: true } } }]],
  [
    /^次の自分のターンのはじめまで、そのクリーチャーに「ブロッカー」を与え、そのクリーチャーは離れない$/,
    () => [{ type: 'grantKeyword', target: CHOSEN, keywords: { blocker: true, cannotLeave: true }, untilNextTurn: true }],
  ],
  [/^次の自分のターンのはじめまで、自分のクリーチャーは破壊されない$/, () => [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { indestructible: true }, appliesTo: { owner: 'self' } }, untilNextTurn: true }]],
  [
    /^各プレイヤーは自身のクリーチャーを1体選び、残りの自身のクリーチャーをすべて持ち主のマナゾーンに置く$/,
    () => (['self', 'opponent'] as const).map((owner): EffectDef => ({ type: 'move', target: { owner, zone: 'battle', count: 'all', keep: 1, chooser: 'owner' }, to: 'mana' })),
  ],
  [
    /^自分の山札の上から(\d+)枚を表向きにし、(.+?)を1枚と(.+?)を1枚手札に加え、残りを(.+)$/,
    (m) => {
      const [a, b] = [m[2], m[3]].map((x) => (x === '呪文' ? ({ cardType: 'spell' } as CardFilter) : x === '進化クリーチャー' ? ({ cardType: 'evolution' } as CardFilter) : x === 'タマシード' ? ({ cardType: 'tamaseed' } as CardFilter) : np(x)));
      if (!a || !b || !Object.keys(a).length || !Object.keys(b).length) return null;
      return [{ type: 'lookAtTop', count: n(m[1]), pickCount: 1, pickFilter: a, pickTo: 'hand', mustPick: true, more: [{ pickCount: 1, pickFilter: b, pickTo: 'hand', mustPick: true }], restTo: REST(m[4]) }];
    },
  ],
  [
    /^([^。、]+?)でも([^。、]+?)でも([^。、]+?)でもないクリーチャーをすべて破壊する$/,
    (m) => [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { not: { races: [m[1], m[2], m[3]] } } } }],
  ],
  [
    /^相手の(手札|マナゾーンのカード|シールド)が自分のより多ければ、(.+)$/,
    (m) => {
      const b = body(m[2]);
      const zone = m[1] === '手札' ? 'hand' : m[1] === 'シールド' ? 'shield' : 'mana';
      return b && !b.optional ? [{ type: 'conditional', condition: { type: 'compare', left: { who: 'opponent', zone }, op: '>', right: { who: 'self', zone } }, then: b.effects }] : null;
    },
  ],
  [/^自分の山札の上から1枚目?を、?裏向き(?:のまま|で)、?タップしてマナゾーンに置く$/, () => [{ type: 'deckTopTo', count: 1, to: 'mana', faceDown: true, tapped: true }]],
  [/^自分の山札の上から(\d+)枚目?を、裏向き(?:のまま|で)、?マナゾーンに置く$/, (m) => [{ type: 'deckTopTo', count: n(m[1]), to: 'mana', faceDown: true }]],
  [
    /^([^。、]+?)を1体または([^。、]+?)を1枚、自分の(手札|墓地|マナゾーン)から出す$/,
    (m) => {
      const [a, b] = [np(m[1]), np(m[2])];
      return a && b && Object.keys(a).length && Object.keys(b).length ? [{ type: 'move', target: { owner: 'self', zone: ZONE[m[3] as keyof typeof ZONE], count: 1, filter: { anyOf: [a, b] } }, to: 'battle' }] : null;
    },
  ],
  [/^このクリーチャーのコスト以下の相手のクリーチャーを1体選び、破壊する$/, () => [{ type: 'destroy', target: { ...FOE, filter: { relativeToSource: { stat: 'cost', cmp: 'le' } } } }]],
  [/^このクリーチャーのコスト以下のクリーチャーを1体、自分の墓地から出す$/, () => [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { cardType: 'creature', relativeToSource: { stat: 'cost', cmp: 'le' } } }, to: 'battle' }]],
  [/^相手のクリーチャーを1体、持ち主の山札に加えてシャッフルする$/, () => [{ type: 'move', target: FOE, to: 'deckBottom', shuffled: true }]],
  [/^(エレメント|クリーチャー)を1(?:つ|体)選ぶ$/, (m) => [{ type: 'choose', target: { owner: 'any', zone: 'battle', count: 1, ...(m[1] === 'エレメント' ? { element: true } : {}) } }]],
  [/^それを持ち主が山札の上か下に置く$/, () => [{ type: 'ownerTopOrBottom' }]],
  [/^バトルゾーンにある、?クリーチャーではないカードを(\d+)枚まで選び、持ち主のマナゾーンにタップして置く$/, (m) => [{ type: 'move', target: { owner: 'any', zone: 'battle', count: n(m[1]), upTo: true, element: true, filter: NON_CREATURE }, to: 'mana', tapped: true }]],
  [/^自分のマナゾーン(?:の|にある)カードを(\d+)枚、?裏向きにする$/, (m) => [{ type: 'turnFaceDown', target: { owner: 'self', zone: 'mana', count: n(m[1]), filter: { not: { faceDown: true } } } }]],
  [/^バトルゾーンにある自分のクリーチャー1体の呪文側を、?バトルゾーンに置いたままコストを支払わずに唱える$/, () => [{ type: 'castOwnTwin', target: { owner: 'self', zone: 'battle', count: 1, filter: { twinpact: true } } }]],
  [/^相手は自身のクリーチャーを(\d+)体選び、残りの自身のクリーチャーをすべて(マナゾーンに置く|破壊する)$/, (m) => ((target: TargetSpec): EffectDef[] => [m[2] === '破壊する' ? { type: 'destroy', target } : { type: 'move', target, to: 'mana' }])({ owner: 'opponent', zone: 'battle', count: 'all', keep: n(m[1]), chooser: 'owner' })],
  [
    /^このターン、そのクリーチャーのパワーを2倍にし、「([^」]+)」を与える$/,
    (m) => {
      const keywords = sub(m[1], 'creature')?.keywords;
      return keywords && Object.keys(keywords).length ? [{ type: 'powerMod', target: CHOSEN, amount: 0, double: true }, { type: 'grantKeyword', target: CHOSEN, keywords }] : null;
    },
  ],
  [/^次の自分のターンのはじめまで、そのクリーチャーのパワーは\+(\d+)され、プレイヤーを攻撃できない$/, (m) => [{ type: 'powerMod', target: CHOSEN, amount: n(m[1]), untilNextTurn: true }, { type: 'grantKeyword', target: CHOSEN, keywords: { cannotAttackPlayers: true }, untilNextTurn: true }]],
  [/^このターン、自分のクリーチャーはすべてのバトルに勝つ$/, () => [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { winsAllBattles: true }, appliesTo: { owner: 'self' } } }]],
  [/^このターン、自分のクリーチャーは破壊されない$/, () => [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { indestructible: true }, appliesTo: { owner: 'self' } } }]],
  [/^その攻撃の後で?、?このクリーチャーを破壊する$/, () => [{ type: 'afterAttack', effects: [{ type: 'selfAction', action: 'destroy' }] }]],
  [/^その攻撃を中止する$/, () => [{ type: 'cancelAttack' }]],
  [/^残りのターンをとばす$/, () => [{ type: 'skipRestOfTurn' }]],
  [/^次の相手のターン(?:中)?、相手のクリーチャーはすべて、?可能なら攻撃する$/, () => [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { mustAttack: true }, appliesTo: { owner: 'opponent' } }, untilNextTurn: true, onlyOpponentTurn: true }]],
  [
    /^自分の山札の上から1枚を表向きにし、それが(.+?)なら手札に加えてもよく、残りは墓地に置く$/,
    (m) => {
      const f = np(m[1]);
      return f && [{ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: f, pickTo: 'hand', restTo: 'graveyard' }];
    },
  ],
  [/^自分の墓地にあるカードと同じ枚数、自分の山札の上から墓地に置く$/, () => [{ type: 'repeat', per: { who: 'self', zone: 'graveyard' }, unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'graveyard' }] }]],
  [/^自分の墓地と手札からカードを最大1枚ずつ、?タップしてマナゾーンに置(?:く|いてもよい)$/, () => (['graveyard', 'hand'] as const).map((zone) => ({ type: 'move', target: { owner: 'self', zone, count: 1, upTo: true }, to: 'mana', tapped: true }))],
  [/^自分の手札を1枚、?相手に見ないで選ばせ、捨てる$/, () => [{ type: 'discardRandom', count: 1, self: true }]],
  [/^バトルゾーンにあるクリーチャーではないカードを1枚選び、持ち主の墓地に置く$/, () => [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 1, element: true, filter: NON_CREATURE }, to: 'graveyard' }]],
  [
    /^相手は、?自身の(マナゾーンにあるカードの枚数よりコストが大きい自身のクリーチャー|[^。]+?エレメント)をすべて、?好きな順序で山札の下に置く$/,
    (m) => {
      const element = m[1].endsWith('エレメント');
      const filter = element ? np(m[1].replace('の無色ではないエレメント', 'の無色ではないクリーチャー').replace(/エレメント$/, 'カード')) : { costAboveOwnerMana: true };
      if (!filter || !Object.keys(filter).length) return null;
      delete (filter as CardFilter).cardType;
      return [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', ...(element ? { element: true } : {}), filter }, to: 'deckBottom' }];
    },
  ],
  // 「〜枚を墓地に置く。その中からアビスを1枚、手札に戻す」：直前に墓地に置いたカードから選ぶ
  [
    /^その中から、?([^。、]+?)を(\d+)(?:体|枚|つ)(まで)?、?(?:自分の墓地から)?(手札に戻す|手札に加える|出す)$/,
    (m) => {
      const f = np(m[1]);
      return f && [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: n(m[2]), ...(m[3] ? { upTo: true } : {}), filter: f, ref: 'chosen', refPick: true }, to: m[4] === '出す' ? 'battle' : 'hand' }];
    },
  ],
  [
    /^それが(.+?)なら、自分の墓地から手札に戻す$/,
    (m) => {
      const f = np(m[1]);
      return f && [{ type: 'conditional', condition: { type: 'chosenMatches', filter: f }, then: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'chosen', anyZone: true }, to: 'hand' }] }];
    },
  ],
  [/^同じ枚数のカードを引く$/, () => [{ type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 1 }] }]],
  [/^同じ数の自分のシールドをブレイクする$/, () => [{ type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'breakShields', count: 1, self: true }] }]],
  [
    /^それらのクリーチャーに「([^」]+)」を与え、このターンの終わりに破壊する$/,
    (m) => {
      const keywords = sub(m[1], 'creature')?.keywords;
      return keywords && Object.keys(keywords).length ? [{ type: 'grantKeyword', target: CHOSEN, keywords }, { type: 'atTurnEnd', effects: [{ type: 'destroy', target: CHOSEN }] }] : null;
    },
  ],
  [
    /^各プレイヤーは、?自身の山札の上から(\d+)枚を(墓地|マナゾーン)に置く$/,
    (m) => (['self', 'opponent'] as const).map((w) => ({ type: 'deckTopTo', count: n(m[1]), to: ZONE[m[2] as ZoneWord], who: w })),
  ],
  [/^各プレイヤーは自身の手札をすべて、?超次元ゾーンに置く$/, () => [{ type: 'move', target: { owner: 'any', zone: 'hand', count: 'all' }, to: 'hyperspatial' }]],
  [/^各プレイヤーは自身のマナゾーンにあるクリーチャーをすべて、?手札に戻す$/, () => [{ type: 'move', target: { owner: 'any', zone: 'mana', count: 'all', filter: { cardType: 'creature' } }, to: 'hand' }]],
  [/^自分の手札を(\d+)枚、?超次元ゾーンに置く$/, (m) => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: n(m[1]) }, to: 'hyperspatial' }]],
  [/^相手の墓地のカードを好きな数山札に加えてシャッフルする$/, () => [{ type: 'graveyardToDeck', who: 'opponent', pick: true }]],
  [
    /^次の自分のターンのはじめまで、そのクリーチャーは攻撃もブロックもされず、相手の呪文によって選ばれない$/,
    () => [{ type: 'grantKeyword', target: CHOSEN, keywords: { cannotBeAttacked: true, unblockable: true, untargetableBySpellCost: 999 }, untilNextTurn: true }],
  ],
  [
    /^自分の山札の上から(\d+)枚のうち(\d+)枚をマナゾーンに置き残りを手札に加える$/,
    (m) => [{ type: 'lookAtTop', count: n(m[1]), pickCount: n(m[2]), pickTo: 'mana', mustPick: true, restTo: 'hand' }],
  ],
  [
    /^自分の山札の上から1枚を見て、それが(.+?)なら出してもよい$/,
    (m) => {
      const f = np(m[1]);
      return f && [{ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: f, pickTo: 'battle', restTo: 'top' }];
    },
  ],
  [/^自分のこのターンに出たクリーチャーを1体選(?:ぶ|んでもよい)$/, () => [{ type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, filter: { enteredThisTurn: true, cardType: 'creature' } } }]],
  [/^自分と相手のクリーチャーを1体ずつ選んでバトルさせる$/, () => [{ type: 'fightPair', target: { owner: 'any', zone: 'battle', count: 2, filter: { cardType: 'creature' } }, eachSide: true }]],
  [/^自分のマナゾーンにあるカードの枚数よりそのコストが大きければ破壊する$/, () => [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen', filter: { costAboveOwnerMana: true } } }]],
  [/^このクリーチャーを自分の墓地からタップして出す$/, () => [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } }, to: 'battle', tapped: true }]],
  [/^相手は自身の墓地をシャッフルし、山札の下に置く$/, () => [{ type: 'graveToDeckBottom', who: 'opponent' }]],
  [/^次の自分のターンのはじめまで、自分の超化獣(?:・?クリーチャー)?1体のハイパーモードを解放する$/, () => [{ type: 'unlockHyper', target: { owner: 'self', zone: 'battle', count: 1, filter: { hyperForm: true } } }]],
  [/^それが超化獣であれば、次の自分のターンのはじめまで、そのハイパーモードを解放する$/, () => [{ type: 'unlockHyper', target: { ...CHOSEN, filter: { hyperForm: true } } }]],
  [/^このターン中に捨てた自分の手札と同じ枚数のカードを引く$/, () => [{ type: 'repeat', per: { who: 'self', zone: 'hand', discardedThisTurn: true }, unit: 1, effects: [{ type: 'draw', count: 1 }] }]],
  [
    /^次の自分のターンのはじめまで、相手はその数字と同じコストを持つ呪文を唱えられず、同じコストを持つ相手のクリーチャーは攻撃もブロックもできない$/,
    () => [
      { type: 'turnStatic', untilNextTurn: true, static: { type: 'cannotCast', who: 'opponent', filter: { costIsChosenNumber: true } } },
      { type: 'turnStatic', untilNextTurn: true, static: { type: 'grantKeyword', keywords: { cannotAttack: true, cannotBlock: true }, appliesTo: { owner: 'opponent', filter: { costIsChosenNumber: true } } } },
    ],
  ],
  [
    /^このターン、(?:その|それらの)クリーチャーに(「[^」]+」)を与え、パワーを\+(\d+)する$/,
    (m) => {
      const keywords = sub(m[1].slice(1, -1), 'creature')?.keywords;
      return keywords && Object.keys(keywords).length ? [{ type: 'grantKeyword', target: CHOSEN, keywords }, { type: 'powerMod', target: CHOSEN, amount: n(m[2]) }] : null;
    },
  ],
  [
    /^自分の山札の上から1枚を表向きにし、それが(.+?)なら(出す|出してもよい)、合わなければ(.+)$/,
    (m) => {
      const f = m[3].startsWith('タップして') ? null : np(m[1]);
      return f && [{ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: f, pickTo: 'battle', restTo: REST(m[3]), ...(m[2] === '出す' ? { pickAll: true, mustPick: true } : {}) }];
    },
  ],
  [/^自分の山札の上から1枚を見て墓地に置(?:く|いてもよい)$/, () => [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'graveyard', restTo: 'top' }]],
  [/^自分の山札の上から(\d+)枚を見て好きな数(墓地|山札の下)に置き残りを山札の上に戻す$/, (m) => [{ type: 'lookAtTop', count: n(m[1]), pickCount: n(m[1]), pickTo: m[2] === '墓地' ? 'graveyard' : 'deckBottom', restTo: 'top' }]],
  [
    /^自分の山札の上から(\d)枚を1枚ずつ(.+)に置く$/,
    (m) => {
      const at = m[2].split('、');
      if (at.length !== n(m[1]) || !at.includes('山札の上') || !at.includes('山札の下')) return null;
      const more = at.filter((x) => !x.startsWith('山札')).map((x) => ({ 手札: 'hand', マナゾーン: 'mana', 墓地: 'graveyard', シールドゾーン: 'shield' })[x] as 'hand' | 'mana' | 'graveyard' | 'shield' | undefined);
      return more.every(Boolean) ? [{ type: 'lookAtTop', count: n(m[1]), pickCount: 1, pickTo: 'deckBottom', mustPick: true, more: more.map((x) => ({ pickCount: 1, pickTo: x!, mustPick: true })), restTo: 'top' }] : null;
    },
  ],
  [
    /^自分の(.+?(?:クリーチャー|エレメント))の数以下のコストを持つ相手の(クリーチャー|エレメント)を1(?:体|つ)選び、(破壊する|持ち主の手札に戻す|持ち主の山札の下に置く)$/,
    (m) => {
      const f = np(m[1].replace('エレメント', 'カード'));
      if (!f) return null;
      const target: TargetSpec = { ...FOE, ...(m[2] === 'エレメント' ? { element: true } : {}), filter: { maxCostCount: { who: 'self', zone: 'battle', ...(/エレメント/.test(m[1]) ? { withPermanents: true } : {}), filter: f } } };
      return [m[3] === '破壊する' ? { type: 'destroy', target } : { type: 'move', target, to: /手札/.test(m[3]) ? 'hand' : 'deckBottom' }];
    },
  ],
  // 「自分の〜1体につき、カードを1枚引く」「〜1体につき1枚、自分の山札の上から墓地に置く」
  [
    /^自分の(.+?(?:クリーチャー|エレメント))1(?:体|つ)につき(?:、カードを1枚引く|1枚、自分の山札の上から(墓地|マナゾーン)に置く)$/,
    (m) => {
      const f = np(m[1].replace('エレメント', 'カード'));
      const effects: EffectDef[] = [m[2] ? { type: 'deckTopTo', count: 1, to: ZONE[m[2] as ZoneWord] } : { type: 'draw', count: 1 }];
      return f && [{ type: 'repeat', per: { who: 'self', zone: 'battle', ...(/エレメント/.test(m[1]) ? { withPermanents: true } : {}), filter: f }, unit: 1, effects }];
    },
  ],
  [/^すべてのクリーチャーをタップする$/, () => [{ type: 'tap', target: { owner: 'any', zone: 'battle', count: 'all' } }]],
  [/^次の相手のターン中、相手は(?:一度|1度|1回)しかクリーチャーで攻撃できない$/, () => [{ type: 'turnStatic', static: { type: 'playLimit', who: 'opponent', what: 'attack', max: 1 }, untilNextTurn: true, onlyOpponentTurn: true }]],
  [/^次の自分のターンのはじめまで、そのクリーチャーは破壊されない$/, () => [{ type: 'grantKeyword', target: CHOSEN, keywords: { indestructible: true }, untilNextTurn: true }]],
  [
    /^次の自分のターンのはじめまで、(その|この)クリーチャーのハイパーモードを解放(?:する|し、(「[^」]+」)を与える)$/,
    (m) => {
      const target: TargetSpec = m[1] === 'その' ? CHOSEN : { owner: 'self', zone: 'battle', count: 'all', filter: { selfOnly: true } };
      const k = m[2] ? sub(m[2].slice(1, -1), 'creature')?.keywords : undefined;
      return m[2] && !k ? null : [{ type: 'unlockHyper', target }, ...(k ? [{ type: 'grantKeyword' as const, target, keywords: k, untilNextTurn: true }] : [])];
    },
  ],
  [
    /^タップしているクリーチャーとアンタップしているクリーチャーを最大1体ずつ選び、持ち主の手札に戻す$/,
    () => [{ tapped: true }, { untapped: true }].map((filter) => ({ type: 'move', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, filter }, to: 'hand' })),
  ],
  [/^自分の手札を1枚、表向きにシールド化する$/, () => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'shield', faceUp: true }]],
  [/^(?:その|この)ターン中、自分はゲームに負けない$/, () => [{ type: 'turnStatic', static: { type: 'cannotLose', who: 'self' } }]],
  [
    /^自分の山札の上から1枚を表向きにし、それが(.+?)なら手札に加え、合わなければ山札の(下|上か下)に置く$/,
    (m) => {
      const f = np(m[1]);
      return f && [{ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: f, pickTo: 'hand', restTo: m[2] === '下' ? 'deckBottom' : 'topOrBottom', pickAll: true }];
    },
  ],
  [
    /^自分の山札の上から1枚を見て、それが(.+?)なら手札に加えてもよい$/,
    (m) => {
      const f = np(m[1]);
      return f && [{ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: f, pickTo: 'hand', restTo: 'top' }];
    },
  ],
  [/^自分の山札の上から1枚を手札に加えるかマナゾーンに置く$/, () => [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'hand', pickToAlt: 'mana', restTo: 'top', pickAll: true }]],
  [
    /^自分の山札の上から(\d+)枚の中から合計コスト(\d+)まで(.+)を(好きな数|\d+(?:体|つ|枚)まで)出し、残りを(.+)$/,
    (m) => {
      const f = np(m[3]);
      return f && [{ type: 'lookAtTop', count: n(m[1]), ...picks(m[4], n(m[1])), pickFilter: f, pickTo: 'battle', pickMaxTotalCost: n(m[2]), restTo: REST(m[5]) }];
    },
  ],
  [
    /^自分の山札の上から(\d+)枚の中から(.+)を(\d+(?:体|つ|枚)(?:まで)?|好きな数|すべて)(手札に加え|出)(る|てもよい|す|してもよい|し)?、残りを(.+)$/,
    (m) => {
      const f = np(m[2]);
      if (!f) return null;
      const must = !/まで|好きな数/.test(m[3]) && !/もよい/.test(m[5] ?? '');
      return [{ type: 'lookAtTop', count: n(m[1]), ...picks(m[3], n(m[1])), ...(must ? { mustPick: true } : { pickAll: undefined }), ...(Object.keys(f).length ? { pickFilter: f } : {}), pickTo: m[4] === '出' ? 'battle' : 'hand', restTo: REST(m[6]) }];
    },
  ],
  [
    /^自分の山札から(.+)を1枚選んで山札の上に置く$/,
    (m) => {
      const f = np(m[1]);
      return f && [{ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: f, pickTo: 'deckTop', restTo: 'shuffle' }];
    },
  ],
  [
    /^自分の山札の上から3枚をマナゾーンと手札とシールドゾーンに1枚ずつ置く$/,
    () => [{ type: 'lookAtTop', count: 3, pickCount: 1, pickTo: 'mana', mustPick: true, more: [{ pickCount: 1, pickTo: 'hand', mustPick: true }, { pickCount: 1, pickTo: 'shield', mustPick: true }], restTo: 'deckBottom' }],
  ],
  [
    /^プレイヤー1人の山札の上から1枚を見て墓地に置く$/,
    () => [{ type: 'chooseOne', options: [false, true].map((opp) => ({ label: `${opp ? '相手' : '自分'}の山札`, effects: [{ type: 'lookAtTop' as const, count: 1, pickCount: 1, pickTo: 'graveyard' as const, restTo: 'top' as const, ...(opp ? { deckOf: 'opponent' as const } : {}) }] })) }],
  ],
  [/^自分の山札の上から1枚を表向きにし、クリーチャーなら(出す|出してもよい)、それ以外ならマナゾーンに置く$/, (m) => [{ type: 'revealTopCard', ifCreature: 'battle', otherwise: 'mana', ...(m[1] === '出す' ? { mustPlay: true } : {}) }]],
  [/^自分の山札の上から(\d+)枚のうち1枚をシールド化し、残りを手札に加える$/, (m) => [{ type: 'lookAtTop', count: n(m[1]), pickCount: 1, pickTo: 'shield', mustPick: true, restTo: 'hand' }]],
  [/^プレイヤー1人の墓地にあるカードをすべて山札に加えてシャッフルする$/, () => [{ type: 'graveyardToDeck', who: 'choose' }]],
  [
    /^プレイヤー1人はカードを(\d+)枚引き、手札を(\d+)枚(?:選んで|選び、)捨てる$/,
    (m) => [{ type: 'chooseOne', options: (['self', 'opponent'] as const).map((o) => ({ label: o === 'self' ? '自分' : '相手', effects: [{ type: 'draw' as const, count: n(m[1]), ...(o === 'opponent' ? { who: o } : {}) }, { type: 'move' as const, target: { owner: o, zone: 'hand' as const, count: n(m[2]), ...(o === 'opponent' ? { chooser: 'owner' as const } : {}) }, to: 'graveyard' as const }] })) }],
  ],
  [/^相手は(?:それ|そのクリーチャー)を山札の上か下に置く$/, () => [{ type: 'ownerTopOrBottom' }]],
  [
    /^このターン、次に召喚する自分の、?(.*?クリーチャー)のコストを(\d+)少なくする(?:「(.+)」)?$/,
    (m) => {
      const f = np(m[1]);
      const grant = m[3] ? sub(`${m[3]}`, 'creature')?.keywords : undefined;
      return f && (!m[3] || (grant && Object.keys(grant).length)) ? [{ type: 'nextSummonDiscount', amount: n(m[2]), min: 1, ...(m[1] === 'クリーチャー' ? {} : { filter: f }), ...(grant ? { grant } : {}) }] : null;
    },
  ],
  [/^(?:このクリーチャーは、?)?シールドを1つブレイクする$/, () => [{ type: 'chooseOne', options: [{ label: '相手のシールド', effects: [{ type: 'breakShields', count: 1 }] }, { label: '自分のシールド', effects: [{ type: 'breakShields', count: 1, self: true }] }] }]],
  [/^次の自分のターンのはじめに、自分のシールドを1つ、?(マナゾーンに置く|手札に加える)$/, (m) => [{ type: 'atNextTurnStart', effects: [m[1][0] === 'マ' ? { type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'mana' } : { type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'hand' }] }]],
  [/^このターンの終わりに、それらをアンタップしてもよい$/, () => [{ type: 'atTurnEnd', effects: [{ type: 'optional', effects: [{ type: 'untap', target: CHOSEN }] }] }]],
  [
    /^このターン、自分のクリーチャー1体のパワーを\+(\d+)し、「([^」]+)」を与える$/,
    (m) => {
      const keywords = sub(m[2], 'creature')?.keywords;
      return keywords && Object.keys(keywords).length ? [{ type: 'choose', target: { owner: 'self', zone: 'battle', count: 1 } }, { type: 'powerMod', target: CHOSEN, amount: n(m[1]) }, { type: 'grantKeyword', target: CHOSEN, keywords }] : null;
    },
  ],
  [/^自分のマナゾーンにある(光|水|闇|火|自然)のカードと(光|水|闇|火|自然)のカードを1枚ずつアンタップする$/, (m) => [m[1], m[2]].map((c) => ({ type: 'untap', target: { owner: 'self', zone: 'mana', count: 1, filter: { civilization: np(`${c}のクリーチャー`)!.civilization, tapped: true } } }))],
  [
    /^(?:自分の手札の枚数以下のコストを持つ|【自分手札枚数以下】の)、?(.+?)を1枚、?自分の手札からコストを支払わずに(?:使う|実行する)$/,
    (m) => {
      const filter = np(m[1]);
      return filter && [{ type: 'playFromHandFree', maxCostHandSize: true, filter }];
    },
  ],
  // バトル：選んだ・出したクリーチャー／誘発の原因のクリーチャーと、相手のクリーチャー
  [/^選んだクリーチャーと相手のクリーチャー1体をバトルさせる$/, () => [{ type: 'fight', target: FOE, fighter: 'chosen' }]],
  [/^そのクリーチャーと相手のクリーチャー1体をバトルさせる$/, () => [{ type: 'fight', target: FOE, fighter: 'event' }]],
  [
    /^自分の(.*?)と相手のクリーチャーを1体ずつバトルさせる$/,
    (m) => {
      const f = np(m[1]);
      return f && [{ type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, ...(Object.keys(f).length ? { filter: f } : {}) } }, { type: 'fight', target: FOE, fighter: 'chosen' }];
    },
  ],
  // 「水のクリーチャーと火のクリーチャーを最大1体ずつ、自分の墓地から手札に戻す」
  [
    /^(.+?)を最大1(?:体|つ|枚)ずつ、?自分の、?(手札|墓地|マナゾーン)(?:と(手札|墓地|マナゾーン))?から(出す|手札に戻す)$/,
    (m) => {
      const civs = m[1].match(/^((?:光|水|闇|火|自然)(?:と(?:光|水|闇|火|自然))+)の、?(.+)$/);
      const fs = (civs ? civs[1].split('と').map((c) => `${c}の${civs[2]}`) : m[1].split('と')).map(np);
      if (!fs.every(Boolean) || (m[3] && fs.length > 1)) return null;
      const zones = [m[2], m[3]].filter(Boolean) as ZoneWord[];
      return zones.flatMap((z) => fs.map((f): EffectDef => ({ type: 'move', target: { owner: 'self', zone: ZONE[z], count: 1, upTo: true, filter: f! }, to: DEST[m[4]] })));
    },
  ],
  [
    /^(.*?の、?クリーチャーまたはタマシード)を1つ、?自分の(手札|墓地|マナゾーン)から(出す|手札に戻す)$/,
    (m) => {
      const f = np(m[1]);
      return f && [{ type: 'move', target: { owner: 'self', zone: ZONE[m[2] as ZoneWord], count: 1, filter: f }, to: DEST[m[3]] }];
    },
  ],
  [/^自分のクリーチャーまたはタマシードを合計(\d+)つ破壊する$/, (m) => [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: n(m[1]), filter: { anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } } }]],
  [
    /^相手の、?(.+または.+)を(\d+)体選び、破壊する$/,
    (m) => {
      const f = np(m[1]);
      return f && [{ type: 'destroy', target: { ...FOE, count: n(m[2]), filter: f } }];
    },
  ],
  [
    /^相手のクリーチャーを1体選び、破壊するか、?持ち主のマナゾーンに置くか、?手札に戻す$/,
    () => [{ type: 'chooseOne', options: [{ label: '破壊する', effects: [{ type: 'destroy', target: FOE }] }, { label: 'マナゾーンに置く', effects: [{ type: 'move', target: FOE, to: 'mana' }] }, { label: '手札に戻す', effects: [{ type: 'move', target: FOE, to: 'hand' }] }] }],
  ],
  [/^パワー(\d+)のクリーチャーをすべて破壊する$/, (m) => [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { minPower: n(m[1]), maxPower: n(m[1]) } } }]],
  [/^(\d+)枚になるまでカードを引く$/, (m) => Array.from({ length: n(m[1]) }, (): EffectDef => ({ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'hand' }, op: '<', right: n(m[1]) }, then: [{ type: 'draw', count: 1 }] }))],
  [/^自分の山札の上から1枚を表向きにし、?自分のシールド1つの上に置く$/, () => [{ type: 'deckTopTo', count: 1, to: 'shieldTop' }]],
  [/^相手は自身の山札の上から(\d+)枚を(墓地に置く|シールド化する)$/, (m) => [{ type: 'deckTopTo', count: n(m[1]), to: m[2].startsWith('墓地') ? 'graveyard' : 'shield', who: 'opponent' }]],
  [/^選んだクリーチャーのコストと同じ枚数、?自分の山札の上から墓地に置く$/, () => [{ type: 'deckTopTo', count: 0, chosenCost: true, to: 'graveyard' }]],
  [/^こうして選んだクリーチャーのコストと同じ枚数、?自分の山札の上から墓地に置く$/, () => [{ type: 'deckTopTo', count: 0, chosenCost: true, to: 'graveyard' }]],
  [
    /^(?:その中から|そのうちのどちらか)1枚を手札に戻す$/,
    () => [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, ref: 'chosen', refPick: true }, to: 'hand' }],
  ],
  [/^自分の山札の上から、?自分のクリーチャーの数だけマナゾーンに置く$/, () => [{ type: 'repeat', per: { who: 'self', zone: 'battle' }, unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'mana' }] }]],
  [/^自分のマナゾーンにあるカードと同じ枚数のカードを、自分の山札の上からマナゾーンにタップして置く$/, () => [{ type: 'repeat', per: { who: 'self', zone: 'mana' }, unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'mana', tapped: true }] }]],
  [/^自分のクリーチャーの、異なるコスト1つにつき、カードを1枚引く$/, () => [{ type: 'repeat', per: { who: 'self', zone: 'battle', distinctCost: true }, unit: 1, effects: [{ type: 'draw', count: 1 }] }]],
  [/^(自分|相手)の手札(?:にあるカード)?1枚につき、カードを1枚引く$/, (m) => [{ type: 'repeat', per: { who: m[1] === '自分' ? 'self' : 'opponent', zone: 'hand' }, unit: 1, effects: [{ type: 'draw', count: 1 }] }]],
  [/^自分の手札(?:にあるカード)?1枚につき、相手のクリーチャーを1体選び、タップする$/, () => [{ type: 'repeat', per: { who: 'self', zone: 'hand' }, unit: 1, effects: [{ type: 'tap', target: { ...FOE, filter: { untapped: true } } }] }]],
  [/^それが「ブロッカー」を持つなら、破壊する$/, () => [{ type: 'conditional', condition: { type: 'chosenMatches', filter: { hasKeyword: 'blocker' } }, then: [{ type: 'destroy', target: CHOSEN }] }]],
  [/^(?:このターン、)?そのクリーチャーはシールドをさらに1つブレイクする$/, () => [{ type: 'grantKeyword', target: CHOSEN, keywords: { extraBreak: 1 } }]],
  [/^(?:このターン、)?そのクリーチャーは相手プレイヤーを攻撃できる$/, () => [{ type: 'grantKeyword', target: CHOSEN, keywords: { attackPlayersOnEnterTurn: true } }]],
  [/^(?:このターン、)?そのクリーチャーは相手プレイヤーを攻撃できない$/, () => [{ type: 'grantKeyword', target: CHOSEN, keywords: { cannotAttackPlayers: true } }]],
  [/^次の自分のターンのはじめまで、相手のクリーチャーが攻撃する時、可能ならそのクリーチャーを攻撃する$/, () => [{ type: 'grantKeyword', target: CHOSEN, keywords: { attackLure: true }, untilNextTurn: true }]],
  [
    /^次の自分のターンのはじめまで、自分の手札の枚数以下のコストを持つ相手のクリーチャーはすべて、?攻撃もブロックもできない$/,
    () => [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotAttack: true, cannotBlock: true }, appliesTo: { owner: 'opponent', filter: { maxCostCount: { who: 'self', zone: 'hand' } } } }, untilNextTurn: true }],
  ],
  [
    /^次の自分のターンのはじめまで、このクリーチャーに「ブロッカー」を与え、相手の([^。、]+?)は攻撃できない$/,
    (m) => {
      const f = np(m[1]);
      return f && [{ type: 'grantKeyword', target: 'self', keywords: { blocker: true }, untilNextTurn: true }, { type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'opponent', filter: f } }, untilNextTurn: true }];
    },
  ],
  [
    /^このターン、自分のクリーチャーすべてのパワーを2倍にし、「パワード・ブレイカー」を与え、それらはすべてのバトルに勝つ$/,
    () => [{ type: 'powerMod', target: { owner: 'self', zone: 'battle', count: 'all' }, amount: 0, double: true }, { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all' }, keywords: { poweredBreaker: true, winsAllBattles: true } }],
  ],
  [/^次の相手のターンのはじめに、相手は自身のマナゾーンにあるカードを(\d+)枚までしかアンタップできない$/, (m) => [{ type: 'turnStatic', static: { type: 'manaUntapLimit', who: 'opponent', max: n(m[1]) }, untilNextTurn: true }]],
  [/^残りのゲーム中、自分の山札にカードがなくなっても、自分はゲームに負けない$/, () => [{ type: 'turnStatic', static: { type: 'cannotLose', who: 'self', deckOutOnly: true }, forGame: true }]],
  [
    /^(自分は|相手は)?自身?の?自?分?のマナゾーンにあるカードを(\d+)枚選び、残りを墓地に置く$/,
    (m) => [{ type: 'move', target: m[1] === '相手は' ? { owner: 'opponent', zone: 'mana', count: 'all', keep: n(m[2]), chooser: 'owner' } : { owner: 'self', zone: 'mana', count: 'all', keep: n(m[2]) }, to: 'graveyard' }],
  ],
  [
    /^相手は自身の、シールドを(\d+)つ、手札を(\d+)枚、クリーチャーを(\d+)体選び、自身の残りのシールドと手札、クリーチャーをすべて墓地に置く$/,
    (m) => (['shield', 'hand', 'battle'] as const).map((zone, i) => ({ type: 'move', target: { owner: 'opponent', zone, count: 'all', keep: n(m[i + 1]), chooser: 'owner' }, to: 'graveyard' })),
  ],
  [
    /^各プレイヤーは(?:自身のマナゾーンにある)?(.+?)(?:ではないカードをすべて|以外をすべて、自身のマナゾーンから)墓地に置く$/,
    (m) => {
      const f = np(/^(?:光|水|闇|火|自然)$/.test(m[1]) ? `${m[1]}のクリーチャー` : m[1]);
      if (!f) return null;
      delete f.cardType;
      return [{ type: 'move', target: { owner: 'any', zone: 'mana', count: 'all', filter: { not: f } }, to: 'graveyard' }];
    },
  ],
  [/^自分の墓地にあるカードを好きな数選び、山札に加えてシャッフルする$/, () => [{ type: 'graveyardToDeck', who: 'self', pick: true }]],
  [/^自分の墓地にあるカードをすべて山札に加えてシャッフルする$/, () => [{ type: 'graveyardToDeck', who: 'self' }]],
  [/^自分の墓地を山札に加えてシャッフルする$/, () => [{ type: 'graveyardToDeck', who: 'self' }]],
  [
    /^各プレイヤーは自身の手札と墓地にあるカードをすべて山札に加えてシャッフルし、カードを(\d+)枚引く$/,
    (m) => [
      ...(['self', 'opponent'] as const).map((owner): EffectDef => ({ type: 'move', target: { owner, zone: 'hand', count: 'all' }, to: 'deckBottom', silent: true })),
      ...(['self', 'opponent'] as const).map((who): EffectDef => ({ type: 'graveyardToDeck', who })),
      { type: 'shuffleDeck', both: true },
      { type: 'draw', count: n(m[1]), who: 'both' },
    ],
  ],
  [
    /^相手のエレメントを、?コストの合計が(\d+)以下になるように好きな数選ぶ。それらをすべて、持ち主のマナゾーンに置くか破壊する$/,
    (m) => {
      const target: TargetSpec = { ...FOE, count: 99, upTo: true, element: true, maxTotalCost: n(m[1]) };
      return [{ type: 'chooseOne', options: [{ label: 'マナゾーンに置く', effects: [{ type: 'move', target, to: 'mana' }] }, { label: '破壊する', effects: [{ type: 'destroy', target }] }] }];
    },
  ],
  [
    /^自分のマナゾーンにあるカードと同じ文明を持つ、コスト(\d+)以下のドラグハート・ウエポンを1(?:つ|枚)、?自分の超次元ゾーンから出す$/,
    (m) => [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, element: true, filter: { typeLabelIncludes: 'ウエポン', maxCost: n(m[1]), sharesCivOwnerMana: true } }, to: 'battle' }],
  ],
  [
    /^(.+?)を好きな数、自分の手札からコストを支払わずに召喚する$/,
    (m) => {
      const f = np(m[1]);
      return f && [{ type: 'playFree', target: { owner: 'self', zone: 'hand', count: 99, upTo: true, filter: f } }];
    },
  ],
  [
    /^(.*?)コストが異なる(.*?クリーチャー)を好きな数、?自分の(墓地|マナゾーン|手札)から(?:バトルゾーンに)?出す$/,
    (m) => {
      const filter = np(m[1] + m[2]);
      return filter && [{ type: 'move', target: { owner: 'self', zone: ZONE[m[3] as ZoneWord], count: 99, upTo: true, distinctCost: true, filter }, to: 'battle' }];
    },
  ],
  [/^このタマシードを自分のNEOクリーチャーまたは進化クリーチャー1体の下に置く$/, () => [{ type: 'selfUnder', host: NEO_OR_EVO }]],
  [/^自分の山札の上から(\d+)枚を裏向きで?(?:にして)?マナゾーンに置く$/, (m) => [{ type: 'deckTopTo', count: n(m[1]), to: 'mana', faceDown: true }]],
  [
    /^自分の山札の上から1枚を表向きにし、それが(.+?)なら出(す|してもよい)、合わなければ(タップして)?(マナゾーンに置く|手札に加える)$/,
    (m) => {
      const f = np(m[1]);
      if (!f) return null;
      const rest = m[4].startsWith('マナ') ? ('mana' as const) : ('hand' as const);
      const put: EffectDef = { type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: f, pickTo: 'battle', restTo: rest, ...(m[3] ? { restTapped: true } : {}), pickAll: true };
      // 「出してもよい」：合うカードを出さない時は山札の上に残る
      return m[2] === 'す' ? [put] : f.cardType === 'creature' && Object.keys(f).length === 1 && !m[3] ? [{ type: 'revealTopCard', ifCreature: 'battle', otherwise: rest }] : null;
    },
  ],
  [/^相手はカードを(\d+)枚引く$/, (m) => [{ type: 'draw', count: n(m[1]), who: 'opponent' }]],
  [/^各プレイヤーは自身の山札の上から(\d+)枚をシールド化する$/, (m) => (['self', 'opponent'] as const).map((who) => ({ type: 'deckTopTo', count: n(m[1]), to: 'shield', who }))],
  [/^各プレイヤーは自身の手札をすべて捨てる$/, () => (['self', 'opponent'] as const).map((owner) => ({ type: 'move', target: { owner, zone: 'hand', count: 'all' }, to: 'graveyard' }))],
  [
    /^相手のクリーチャーを、?パワーの合計が(\d+)以下になるように好きな数(?:選び、破壊する|選ぶ。それらをすべて破壊する)$/,
    (m) => [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 99, upTo: true, maxTotalPower: n(m[1]) } }],
  ],
  [/^このターン、次に召喚する自分のクリーチャーのコストを(\d+)少なくする$/, (m) => [{ type: 'nextSummonDiscount', amount: n(m[1]), min: 1 }]],
  [
    /^(\d+)つになるよう、自分の山札の上からシールド化する$/,
    (m) => Array.from({ length: n(m[1]) }, (): EffectDef => ({ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '<', right: n(m[1]) }, then: [{ type: 'deckTopTo', count: 1, to: 'shield' }] })),
  ],
  [/^次の相手のターン中、相手はクリーチャーを(\d+)体までしか出せない$/, (m) => [{ type: 'turnStatic', static: { type: 'playLimit', who: 'opponent', what: 'creature', max: n(m[1]) }, untilNextTurn: true, onlyOpponentTurn: true }]],
  [/^相手のエレメントと手札をすべて深淵送りにする$/, () => [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', element: true }, to: 'abyss' }, { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all' }, to: 'abyss' }]],
  [/^このクリーチャーに含まれるカードと同じ枚数のカードを引く$/, () => [{ type: 'repeat', per: { who: 'self', zone: 'under', includeSource: true }, unit: 1, effects: [{ type: 'draw', count: 1 }] }]],
  [
    /^(.*?クリーチャー)を(\d+)体と、(.*?クリーチャー)を(\d+)体、自分の(墓地|マナゾーン)から手札に戻す$/,
    (m) => {
      const [a, b] = [np(m[1]), np(m[3])];
      const mv = (filter: CardFilter, c: string): EffectDef => ({ type: 'move', target: { owner: 'self', zone: ZONE[m[5] as ZoneWord], count: n(c), filter }, to: 'hand' });
      return a && b && [mv(a, m[2]), mv(b, m[4])];
    },
  ],
  [
    /^プレイヤー1人の墓地にあるカードを(\d+)枚選び、好きな順序で(?:持ち主の)?山札の下に置く$/,
    (m) => [{ type: 'chooseOne', options: (['self', 'opponent'] as const).map((o) => ({ label: `${o === 'self' ? '自分' : '相手'}の墓地`, effects: [{ type: 'move', target: { owner: o, zone: 'graveyard', count: n(m[1]) }, to: 'deckBottom' }] })) }],
  ],
  [/^相手のカードを1枚選び、表向きで持ち主のシールド1つの上に置く$/, () => [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true }, to: 'shieldTop' }]],
  // 「クリーチャーを1体、自分の〜から出してもよい」のうち、手札の枚数以下のコスト
  [
    /^自分の手札の枚数以下のコストを持つ相手の(クリーチャー|エレメント)を(\d+)(?:体|つ)選び、破壊する$/,
    (m) => [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: n(m[2]), ...(m[1] === 'エレメント' ? { element: true } : {}), filter: { maxCostCount: { who: 'self', zone: 'hand' } } } }],
  ],
  [
    /^このターンに出た相手のクリーチャーをすべて、?持ち主の(手札に戻す|マナゾーンに置く)$/,
    (m) => [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { enteredThisTurn: true } }, to: m[1].startsWith('手札') ? 'hand' : 'mana' }],
  ],
  [
    /^各プレイヤーは、?自身のマナゾーンにあるカードの枚数以上のコストを持つ自身のクリーチャーをすべて、?好きな順序で山札の下に置く$/,
    () => [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 'all', minCostOwnerMana: true, filter: { cardType: 'creature' } }, to: 'deckBottom' }],
  ],
  // 「自分の手札を2枚まで、好きな順序で山札の下に置く」「その後、その枚数より1枚多くカードを引く」
  [/^自分の手札を(\d+)枚まで、?好きな順序で山札の下に置く$/, (m) => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: n(m[1]), upTo: true }, to: 'deckBottom' }]],
  [/^(?:その|置いた)枚数より(\d+)枚多くカードを引く$/, (m) => [{ type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 1 }] }, { type: 'draw', count: n(m[1]) }]],
  [/^その捨てたカードのコストと同じ枚数、?自分の山札の上から墓地に置く$/, () => [{ type: 'deckTopTo', count: 0, chosenCost: true, to: 'graveyard' }]],
  [
    /^(【(?:自分|相手)(?:墓地|マナゾーン)枚数以下】の)?相手の、?クリーチャーまたはタマシードを(\d+)つ(?:選び、)?破壊する$/,
    (m) => [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: n(m[2]), filter: { ...(m[1] ? np(`${m[1]}クリーチャー`) : {}), cardType: undefined, anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } } }],
  ],
  [
    /^次の自分のターンのはじめまで、そのシールド(?:カード)?に「S・トリガー」を与える$/,
    () => [{ type: 'turnStatic', static: { type: 'shieldTriggerGrant', filter: {}, allSides: true, chosenOnly: true }, untilNextTurn: true }],
  ],
  [
    /^(.*?の)、?タマシードまたは呪文を1つ、?自分の(手札|墓地)からコストを支払わずに(?:実行|使用?)する$/,
    (m) => {
      const f = np(m[1] + 'クリーチャー');
      return f && [{ type: 'playFree', target: { owner: 'self', zone: ZONE[m[2] as ZoneWord], count: 1, filter: { ...f, cardType: undefined, anyOf: [{ cardType: 'tamaseed' }, { cardType: 'spell' }] } } }];
    },
  ],
];

SENTENCES.push(
  [/^これをクロスしたクリーチャー以下のパワーを持つクリーチャーをすべて破壊する$/, () => [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { cardType: 'creature', atMostHostPower: true } } }]],
);

export function officialSentence(s: string): EffectDef[] | null {
  for (const [re, build] of SENTENCES) {
    const m = s.match(re);
    const r = m && build(m);
    if (r) return r;
  }
  return null;
}

// ───────────────────────── 1つの能力の文 ─────────────────────────

function sub(text: string, kind: Kind) {
  const r = parseAbilityText(text, kind);
  return r.manualLines.length || JSON.stringify(r.abilities).includes('"type":"manual"') ? null : r;
}
/** 本文だけを読む（仮の誘発を付ける） */
function body(text: string): Pick<TriggeredAbility, 'effects' | 'optional'> | null {
  const r = sub(`このクリーチャーが攻撃する時、${text.replace(/▶/g, '\n▶')}${text.includes('▶') ? '' : '。'}`, 'creature');
  return r?.abilities.length === 1 && !r.abilities[0].condition ? { effects: r.abilities[0].effects, ...(r.abilities[0].optional ? { optional: true } : {}) } : null;
}
/** 後の行の「このようにして出したら」のために、選んだカードを変えない */
const keepChosen = (e: EffectDef): EffectDef => (e.type === 'move' ? { ...e, keepChosen: true } : e.type === 'optional' ? { ...e, effects: e.effects.map(keepChosen) } : e);
const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });

type LineRule = [RegExp, (m: M, kind: Kind) => LineDef | null | undefined];

/** ほかの読み方では読み違える文。いつも使う */
const FIRST_LINES: LineRule[] = [
  [
    /^自分のシールドゾーンにある(.+?)すべてに「S・トリガー」を与える$/,
    (m) => {
      const parts = m[1].split(/、または|または/);
      const common = m[1].match(/^(.+?の)、(.+)または(.+)$/);
      const fs = (common ? [common[1] + common[2], common[1] + common[3]] : parts).map(np);
      return fs.every((f) => f && Object.keys(f).length) ? statics(...fs.map((f): StaticAbility => ({ type: 'shieldTriggerGrant', filter: f!, allSides: true }))) : null;
    },
  ],
];

/** 誘発の頭（自分のクリーチャーが〜時）と、その時の誘発 */
const OTHER_EVENTS: Record<string, TriggeredAbility['when']> = { 攻撃する: 'onOtherAttack', 出た: 'onOtherSummon', 離れた: 'onOtherLeave', バトルに勝った: 'onOtherBattleWin', 相手プレイヤーを攻撃する: 'onOtherAttackPlayer' };
const EVENT: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref: 'event' };
const DESTROY_FLIP: EffectDef[] = [{ type: 'flipSelf', to: 'back' }];

/** 26sd1：公式の言い回しを、同じ意味の定義済みの行に合わせるもの（正規表現を使わない行） */
const SD1: Record<string, LineDef> = {
  // 終末縫合王 ザ=キラー・キーナリー (dm26sd1-a002F)
  "このクリーチャーが出た時、相手のクリーチャーを1体選ぶ。その選んだクリーチャーを持ち主の手札に戻してもよい。その後、その選んだクリーチャー以下のコストのクリーチャーを1体、自分の墓地から出す": BUILT_IN_LINE_DEFS["このクリーチャーが出た時、相手のクリーチャーを1体選ぶ。その選んだクリーチャーを相手の手札に戻してもよい。その後、その選んだクリーチャーのコスト以下のクリーチャーを1体、自分の墓地から出す。"],
  // 深淵の壊炉 マーダン=ロウ (dm26sd1-m005)
  "シビルカウント3:このクリーチャーが攻撃する時、自分の闇の、クリーチャーまたはタマシードが合計3つ以上あれば、相手の墓地にあるカードを1枚選んでもよい。そのカードの、出た時にトリガーする能力を、自分が1つ使ってもよい。その後、そのカードを持ち主の山札の下に置く": BUILT_IN_LINE_DEFS["シビルカウント3：このクリーチャーが攻撃する時、自分の闇のクリーチャーまたは闇のタマシードが合計3つ以上あれば、相手の墓地にあるカードを1枚選んでもよい。そのカードの、出た時にトリガーする能力を、自分が1つ使ってもよい。その後、相手はそのカードを山札の下に置く。"],
  // ア:エヌ:マクア (dm26sd1-m007)
  "このクリーチャーが出た時、次の中から1回選ぶ▶自分の山札の上から2枚をタップしてマナゾーンに置く。その後、カードを1枚、自分のマナゾーンから手札に戻す▶プレイヤーを1人選ぶ。そのプレイヤーは、自身の墓地をシャッフルし、山札の下に置く▶相手は、自身のコスト5以下の、クリーチャーではないエレメントをすべてマナゾーンに置く": BUILT_IN_LINE_DEFS["このクリーチャーが出た時、次のうちいずれか1つを選ぶ。▶自分の山札の上から2枚を、タップしてマナゾーンに置く。その後、カードを1枚、自分のマナゾーンから手札に戻す。▶プレイヤーを1人選ぶ。そのプレイヤーは、自身の墓地をシャッフルし、山札の下に置く。▶相手は、自身のコスト5以下の、クリーチャーではないエレメントをすべてマナゾーンに置く。"],
  // 超球の超人 / 父なるタッチダウン (dm26sd1-q004)
  "相手はコスト5以下の、クリーチャーではないカードを実行できない": BUILT_IN_LINE_DEFS["相手はコスト5以下の、クリーチャーではないカードを使えない。"],
  // 銀河竜 ゴルファンタジスタ (dm26sd1-q007)
  "自分の他のジャイアントが相手のクリーチャーとバトルする時、かわりにこのクリーチャーがバトルしてもよい": BUILT_IN_LINE_DEFS["自分の他のジャイアントが相手のクリーチャーとバトルする時、かわりにこのクリーチャーにバトルさせてもよい。"],
  // シェケダン・ドメチアーレ (dm26sd1-s003)
  "このクリーチャーが出た時、自分の光の、クリーチャーまたはタマシード1つにつき、カードを1枚引いてもよい": BUILT_IN_LINE_DEFS["このクリーチャーが出た時、自分の光のクリーチャーまたは光のタマシード1つにつき、カードを1枚引いてもよい。"],
  // シェケダン・ドメチアーレ (dm26sd1-s003)
  "自分の光の、クリーチャーとタマシードを実行するコストを2少なくする。ただしコストは0以下にならない": BUILT_IN_LINE_DEFS["自分の光のクリーチャーと光のタマシードを使うコストを2少なくする。ただし、コストは0以下にはならない。"],
  // シェケダン・ドメチアーレ (dm26sd1-s003)
  "シビルカウント5:自分の光の、クリーチャーまたはタマシードが合計5つ以上あれば、このクリーチャーのパワーを+10000し、「T・ブレイカー」と「このクリーチャーが攻撃する時、相手のクリーチャーを1体選び、シールド化してもよい」を与える": BUILT_IN_LINE_DEFS["シビルカウント5：自分の光のクリーチャーまたは光のタマシードが合計5つ以上あれば、このクリーチャーのパワーを+10000し、「T・ブレイカー」と「このクリーチャーが攻撃する時、相手のクリーチャーを1体選んでもよい。相手はそれをシールド化する」を与える。"],
  // 不死鳥縫合 ブラック・ビッグバン (dm26sd1-j008)
  "自分がカードを引く時、自分の山札にカードがなければ、かわりにクリーチャーを1体、墓地から出してもよい": BUILT_IN_LINE_DEFS["自分がカードを引く時、自分の山札が0枚なら、かわりにクリーチャーを1体、墓地から出してもよい。"],
  // MMM-ジョーキング (dm26sd1-n002)
  "相手のクリーチャーが自分を攻撃する時、自分のシールドが1つもなく、自分のマナゾーンに光と自然文明があれば、このクリーチャーを自分の手札から出してもよい": BUILT_IN_LINE_DEFS["相手のクリーチャーが自分を攻撃する時、自分のシールドが1つもなく、自分のマナゾーンに光と自然のカードがあれば、このクリーチャーを手札から出してもよい。"],
  // 天風のゲイル・ヴェスパー (dm26sd1-p001)
  "自分の手札にあるクリーチャーすべてに「W・シンパシー:自分のパワー12000以上のクリーチャー」を与える": BUILT_IN_LINE_DEFS["自分の手札にあるクリーチャーすべてに、「W・シンパシー：パワー12000以上のクリーチャー」を与える。"],
  // ヴァルキリアス・武者・ムサシ「弐天」 (dm26sd1-r002)
  "このクリーチャーが攻撃する時、自分の手札から、自分の手札の枚数以下のコストを持つ、進化ではない、サムライ・カードまたはアーマード・カードを1枚、コストを支払わずに実行してもよい": BUILT_IN_LINE_DEFS["このクリーチャーが攻撃する時、自分の手札から、自分の手札の枚数以下のコストを持つ進化ではない、サムライまたはアーマードを1枚、コストを支払わずに使ってもよい。"],
  // 五輪の求道者 清永 (dm26sd1-u001)
  "このクリーチャーが攻撃する時、自分の山札の上から3枚を表向きにする。それが異なるコストなら、その中からコスト9以下のエレメントを好きな数、コストを支払わずに実行してもよい。残りをすべてマナゾーンに置く": BUILT_IN_LINE_DEFS["このクリーチャーが攻撃する時、自分の山札の上から3枚を表向きにする。それらがすべて異なるコストなら、その中から、コスト9以下のエレメントを好きな数、コストを支払わずに使ってもよい。残りをすべてマナゾーンに置く。"],
  // アカシック・ゼノン (dm26sd1-u005)
  "各ターンに1度、自分のツインパクトクリーチャーが攻撃する時、そのクリーチャーの呪文側を、バトルゾーンに置いたままコストを支払わずに唱えてもよい": BUILT_IN_LINE_DEFS["各ターンに一度、自分のツインパクト・クリーチャーが攻撃する時、そのクリーチャーの呪文側を、バトルゾーンに置いたままコストを支払わずに唱えてもよい。"],
  // 瞬閃と疾駆と双撃の決断 (dm26sd1-i004)
  "次の中から2回選ぶ。同じものを選んでもよい▶コスト3以下のクリーチャーを1体、自分の手札から出す▶このターン、自分のクリーチャー1体に「スピードアタッカー」を与える▶自分のクリーチャーを1体選び、このターン、その最初の攻撃の終わりに、そのクリーチャーをアンタップする": BUILT_IN_LINE_DEFS["次の中から2回選ぶ。（同じものを選んでもよい）▶コスト3以下のクリーチャーを1体、自分の手札からバトルゾーンに出す。▶このターン、自分のクリーチャー1体に「スピードアタッカー」を与える。▶自分のクリーチャーを1体選ぶ。このターン、そのクリーチャーの最初の攻撃の終わりに、そのクリーチャーをアンタップする。"],
  // Vチャロン (dm26sd1-f004)
  "このクリーチャーが出た時、プレイヤーを1人選ぶ。そのプレイヤーは自身の手札をすべて好きな順序で山札の下に置き、同じ枚数のカードを引く。その後、そのプレイヤーは自身のシールドゾーンにあるカードをすべて好きな順序で山札の下に置き、同じ枚数のカードを、自身の山札の上からシールド化する": BUILT_IN_LINE_DEFS["このクリーチャーがバトルゾーンに出た時、プレイヤーを1人選ぶ。そのプレイヤーは自身の手札をすべて、好きな順序で山札の一番下に置き、その後、その枚数と同じ数、カードを引く。その後、そのプレイヤーは自身のシールドゾーンにあるカードをすべて好きな順序で山札の一番下に置き、その枚数と同じ数のカードを、山札の上から裏向きのまま、それぞれ新しいシールドとしてシールドゾーンに置く。"],
  // 界王類咆哮目 ジュラノキル / ジュラスティック・ハウル (dm26sd1-p006)
  "相手は、自身のマナゾーンにあるカードの枚数よりコストが大きい自身のクリーチャーをすべて、自身のマナゾーンに置く": BUILT_IN_LINE_DEFS["相手は、自身のマナゾーンにあるカードの枚数よりコストが大きいクリーチャーをすべて、自身のマナゾーンに置く。"],
  // 頂上印鑑 パラキン8th / 「魔物が居るな……」 (dm26sd1-g006)
  "このクリーチャーの召喚コストを1少なくしてもよい。そうしたら、このターンの終わりにこのクリーチャーを破壊する": BUILT_IN_LINE_DEFS["このクリーチャーの召喚コストを1少なくしてもよい。そうしたら、このターンの終わりに、このクリーチャーを破壊する。"],
  // めっちゃ！デンヂャラスG３ / ケッシング・ゼロ (dm26sd1-n008)
  "このクリーチャーが出た時、「シールドいらねえー!」と言ってもよい。そうしたら、そのターン、自分のクリーチャー3体に「G・ブレイカー」を与える": BUILT_IN_LINE_DEFS["このクリーチャーがバトルゾーンに出た時、「シールドいらねえー！」と言ってもよい。そうしたら、そのターン、自分のクリーチャー3体に「G・ブレイカー」を与える。"],
  // めっちゃ！デンヂャラスG３ / ケッシング・ゼロ (dm26sd1-n008)
  "「気に入らねぇやつは消す」と言ってもよい。そうしたら、このターン、相手のクリーチャーすべての能力を無視する": BUILT_IN_LINE_DEFS["「気に入らねぇやつは消す」と言ってもよい。そうしたら、このターン、相手のクリーチャーの能力すべてを無視する。"],
  // ヴァム・ウィングダム / ソニック・ダンス (dm26sd1-p008)
  "このターン、自分のパワー12000以上のクリーチャーが攻撃していなければ、このクリーチャーは攻撃できない": BUILT_IN_LINE_DEFS["このターン、パワー12000以上で攻撃していた自分のクリーチャーがいなければ、このクリーチャーは攻撃できない。"],
  // 全虹帝 ミノガミ / ハザード・パクト (dm26sd1-u008)
  "このクリーチャーが攻撃する時、自分のマナゾーンにあるツインパクトカードの枚数よりコストが小さいクリーチャーを1体、自分のマナゾーンから出してもよい": BUILT_IN_LINE_DEFS["このクリーチャーが攻撃する時、自分のマナゾーンにあるツインパクトカードの枚数よりコストの小さいクリーチャーを1体、自分のマナゾーンから出してもよい。"],
  // ジョーカーズの心絵 (dm26sd1-o006)
  "このタマシードが出た時、各プレイヤーは自身のクリーチャーとタマシードを最大1つずつ選び、残りをすべて山札に加えてシャッフルする。その後、各プレイヤーは、こうして山札に加えたカード1枚につき、自身の山札の上から1枚をシールド化する": BUILT_IN_LINE_DEFS["このタマシードが出た時、各プレイヤーは自身のクリーチャーとタマシードを最大1つずつ選び、残りをすべて山札に加えてシャッフルする。その後、各プレイヤーは、こうして山札に加えたカード1枚につき、自身の山札の上から1枚目をシールド化する。"],
  // コーライルの海幻 (dm26sd1-o009)
  "このタマシードが出た時、クリーチャーまたはタマシードを1つ選ぶ。その持ち主は、それを山札の下に置き、カードを1枚引く": BUILT_IN_LINE_DEFS["このタマシードが出た時、クリーチャー1体またはタマシードを1枚選ぶ。その持ち主は、それを山札の下に置き、カードを1枚引く。"],
  // キャディ・ビートル (dm26sd1-q012)
  "相手のターン中に、相手のマナゾーンのカードの枚数よりコストが大きい相手のクリーチャーが出る時、かわりにマナゾーンに置く": BUILT_IN_LINE_DEFS["相手のターン中、相手が、自身のマナゾーンのカードの枚数よりコストが大きいクリーチャーを出す時、かわりにマナゾーンに置く。"],
  // ヴェネラック-F5 (dm26sd1-s011)
  "相手のターンに、相手のクリーチャーが相手のマナゾーンにあるカードをタップせずに出た時、それをシールド化してもよい": BUILT_IN_LINE_DEFS["相手のターン中に、相手のクリーチャーが相手のマナゾーンのカードをタップせずに出た時、それをシールド化してもよい。"],
  // デスマッチ・ビートル (dm26sd1-p009)
  "相手のターンに相手のクリーチャーがコストを支払わずに出た時、このクリーチャーとそのクリーチャーをバトルさせてもよい": BUILT_IN_LINE_DEFS["相手のターン中に、相手がコストを支払わずにクリーチャーをバトルゾーンに出した時、このクリーチャーとそのクリーチャーをバトルさせてもよい。"],
  // ベイB セガーレ (dm26sd1-v010)
  "相手が、自身のマナゾーンにあるカードの枚数よりコストが大きいクリーチャーを出す時、相手はかわりにそれをマナゾーンに置き、その後、自分はこのクリーチャーをマナゾーンに置く": BUILT_IN_LINE_DEFS["相手が、自身のマナゾーンのカードの枚数よりコストが大きいクリーチャーを出す時、相手はそれをかわりにマナゾーンに置き、その後、自分はこのクリーチャーをマナゾーンに置く。"],
  // 星空に浮かぶニンギョ (dm26sd1-y007)
  "相手のターン中に相手が自身の手札以外から自身のマナゾーンにカードを置く時、かわりに墓地に置く": BUILT_IN_LINE_DEFS["相手のターン中、相手が自身の手札以外からマナゾーンにカードを置く時、かわりに墓地に置く。"],
  // Q.Q.QX. / 終葬 5.S.D. (dm26sd1-k003)
  "5.S.D.:このクリーチャーがシールドをブレイクする時、相手はそのシールドを手札に加えるかわりに、自身の山札の上から4枚目の位置に横向きに刺す": BUILT_IN_LINE_DEFS["5.S.D.：このクリーチャーがシールドをブレイクする時、相手はそのシールドのカードを手札に加えるかわりに、自身の山札の上から4枚目の位置に、横向きに刺す。"],
  // Q.Q.QX. / 終葬 5.S.D. (dm26sd1-k003)
  "相手は自身の山札の横向きのカードを手札に加えた時、ゲームに負ける": BUILT_IN_LINE_DEFS["相手は、自身の山札の横向きのカードを手札に加えた時、ゲームに負ける。"],
  // Q.Q.QX. / 終葬 5.S.D. (dm26sd1-k003)
  "このクリーチャーが離れた時、相手は自身の山札をシャッフルする": BUILT_IN_LINE_DEFS["このクリーチャーがバトルゾーンを離れた時、相手は自身の山札をシャッフルする。"],
  // Q.Q.QX. / 終葬 5.S.D. (dm26sd1-k003)
  "相手のクリーチャーを1体選ぶ。相手はそれを自身の山札の上から4枚目の位置に横向きに刺す": BUILT_IN_LINE_DEFS["相手のクリーチャーを1体選ぶ。相手はそれを、自身の山札の上から4枚目の位置に、横向きに刺す。"],
  // 邪幽 ジャガイスト (dm26sd1-m002F)
  "各ターンに1度、自分の山札からクリーチャーが出た時、そのクリーチャー以下のコストのアビス・クリーチャーを1体、自分の墓地から出してもよい。そのターン、そのアビスは相手プレイヤーを攻撃でき、そのターン中に攻撃したら、そのターンの終わりに山札の下に置く": BUILT_IN_LINE_DEFS["各ターンに一度、自分の山札からクリーチャーが出た時、そのクリーチャーのコスト以下のアビス・クリーチャーを1体、自分の墓地から出してもよい。そのターン、そのアビスは相手プレイヤーを攻撃でき、そのターン中に攻撃したら、ターンの終わりに山札の下に置く。"],
  // Q.Q.QX. / 終葬 5.S.D. (dm26sd1-k003)
  "相手は自身の山札を見れず、表向きにできず、順序を変えられない": BUILT_IN_LINE_DEFS["相手は、自身の山札を見たり、順番を入れ替えたりできない。"],
  // 五番龍 レイクポーチャー ParZero (dm26sd1-q003)
  "このクリーチャーが出た時、自分の山札の上から6枚を見る。その中から2枚を手札に加え、残りを好きな順序で山札の下に置く。その後、自分の手札を1枚表向きにしてもよい。そうしたら、その表向きにしたカードと同じコストの相手のクリーチャーを1体選び、持ち主の手札に戻す": {"abilities":[{"when":"onSummon","effects":[{"type":"lookAtTop","count":6,"pickCount":2,"mustPick":true,"pickTo":"hand","restTo":"deckBottom"},{"type":"choose","target":{"owner":"self","zone":"hand","count":1,"upTo":true},"reveal":true},{"type":"ifChosen","then":[{"type":"move","target":{"owner":"opponent","zone":"battle","count":1,"filter":{"cardType":"creature","refCost":"eq"}},"to":"hand"}]}]}]},
  // SSS級天災 デッドダムド (dm26sd1-b004)
  "このクリーチャーを他のクリーチャーの上に重ねた時、相手のクリーチャーを1体選び、破壊するか、持ち主のマナゾーンに置くか、手札に戻す": {"abilities":[{"when":"onStacked","effects":[{"type":"choose","target":{"owner":"opponent","zone":"battle","count":1}},{"type":"ifChosen","then":[{"type":"chooseOne","options":[{"label":"破壊する","effects":[{"type":"destroy","target":{"owner":"opponent","zone":"battle","count":1,"ref":"chosen"}}]},{"label":"持ち主のマナゾーンに置く","effects":[{"type":"move","target":{"owner":"opponent","zone":"battle","count":1,"ref":"chosen"},"to":"mana"}]},{"label":"持ち主の手札に戻す","effects":[{"type":"move","target":{"owner":"opponent","zone":"battle","count":1,"ref":"chosen"},"to":"hand"}]}]}]}]}]},
  // 卍月 ガ・リュザーク 卍 / 「すべて見えているぞ！」 (dm26sd1-d003)
  "相手のターンのはじめに、相手は自身のマナゾーンにあるカードを3枚までしかアンタップできない": {"statics":[{"type":"manaUntapLimit","who":"opponent","max":3}]},
  // ガル・ラガンザーク (dm26sd1-d005)
  "相手のターンに相手のクリーチャーが召喚以外の方法で出る時、かわりにそのクリーチャーを墓地に置く": {"statics":[{"type":"nonSummonEntryToGrave","who":"opponent","duringTurn":"opponent"}]},
  // 大魔王 ウラギリダムス (dm26sd1-x006)
  "このクリーチャーが離れる時または自分がゲームに負ける時、かわりにこのクリーチャーの下にあるカードを5枚、好きな順序で山札の下に置いてもよい": {"replacements":[{"event":"leaveBattle","subject":"self","instead":"underToDeckBottom","count":5,"optional":true,"alsoLose":true}]},
  // 「必然」の頂 リュウセイ / 「オレの勝利だオフコース！」 (dm26sd1-l004)
  "この呪文を唱えるコストを、相手のクリーチャー1体につき1少なくする。ただしコストは0以下にならない": {"selfCost":{"amount":1,"per":{"who":"opponent","zone":"battle"},"unit":1,"min":1}},
  // ジョギラゴン＆ジョニー ～Jの旅路～ (dm26sd1-n001)
  "相手は、自身のターンに1回までしか呪文を唱えられない": {"statics":[{"type":"playLimit","who":"opponent","what":"spell","max":1,"duringTurn":"opponent"}]},
  // 魔誕と光喜と楽識と炎怒と哀樹の決断 (dm26sd1-b005)
  "次の中から2回選ぶ。同じものを選んでもよい。自分のエレメントにすべての文明が揃っていれば、かわりにすべてを1回ずつ使ってもよい▶自分の山札の上から1枚をシールド化する▶カードを2枚引く▶相手の手札を1枚見ないで選び、捨てさせる▶相手のコスト6以下のエレメントを1つ選び、破壊する▶自分の山札の上から1枚をマナゾーンに置く。その後、カードを1枚、自分のマナゾーンから手札に戻してもよい": {"abilities":[{"when":"onCast","effects":[{"type":"chooseOne","times":2,"bothIf":{"type":"compare","left":{"who":"self","zone":"battle","withPermanents":true,"distinctCivs":true},"op":">=","right":5},"options":[{"label":"自分の山札の上から1枚をシールド化する","effects":[{"type":"deckTopTo","count":1,"to":"shield"}]},{"label":"カードを2枚引く","effects":[{"type":"draw","count":2}]},{"label":"相手の手札を1枚見ないで選び、捨てさせる","effects":[{"type":"discardRandom","count":1}]},{"label":"相手のコスト6以下のエレメントを1つ選び、破壊する","effects":[{"type":"destroy","target":{"owner":"opponent","zone":"battle","count":1,"filter":{"maxCost":6},"element":true}}]},{"label":"山札の上から1枚をマナゾーンに置き、マナゾーンから1枚を手札に戻してもよい","effects":[{"type":"deckTopTo","count":1,"to":"mana"},{"type":"optional","effects":[{"type":"move","target":{"owner":"self","zone":"mana","count":1},"to":"hand"}]}]}]}]}]},
  // 卍 新世壊 卍 (dm26sd1-d006)
  "自分の魔導具呪文を唱えた後、墓地に置くかわりにこのフィールドの下に置いて、カードを1枚引いてもよい": {"statics":[{"type":"spellToUnder","filter":{"cardType":"spell","race":"魔導具"},"draw":1}]},
  // 卍 新世壊 卍 (dm26sd1-d006)
  "自分は呪文を唱えられなくする効果を無視して、魔導具呪文またはドルスザク呪文を唱えてもよい": {"statics":[{"type":"ignoreCastLocks","filter":{"cardType":"spell","races":["魔導具","ドルスザク"]}}]},
  // 卍 新世壊 卍 (dm26sd1-d006)
  "無月の門99:自分のターンの終わりに、このフィールドの下に4枚以上カードがあれば、ゲーム中に1度、水のコスト99以下の呪文を1枚、自分の手札または墓地からコストを支払わずに唱えてもよい": {"abilities":[{"when":"onTurnEnd","effects":[{"type":"useOnce"},{"type":"playFromHandFree","filter":{"cardType":"spell","civilization":"water","maxCost":99},"zones":["hand","graveyard"]}],"condition":{"type":"underCount","min":4},"oncePerGame":true,"optional":true}]},
  // カツラデランス / 「アフロ行きま～す!!」 (dm26sd1-n006)
  "このクリーチャーが出た時、自分の山札の一番下のカードを墓地に置く。それがコスト6以下のジョーカーズ・クリーチャーなら出す": {"abilities":[{"when":"onSummon","effects":[{"type":"deckTopTo","count":1,"to":"graveyard","fromBottom":true},{"type":"conditional","condition":{"type":"chosenMatches","filter":{"maxCost":6,"race":"ジョーカーズ","cardType":"creature"}},"then":[{"type":"move","target":{"owner":"any","zone":"battle","count":"all","ref":"chosen","anyZone":true},"to":"battle"}]}]}]},
  // 超神羅ギュンター・ペガサス (dm26sd1-y004)
  "このクリーチャーが攻撃する時、自分の山札の上から3枚までマナゾーンに置く。その後、クリーチャーを好きな数、自分のマナゾーンから出す。これらのクリーチャーが出ることによって起こる効果やルールはすべて無視する": {"abilities":[{"when":"onAttack","effects":[{"type":"deckTopTo","count":3,"upTo":true,"to":"mana"},{"type":"move","target":{"owner":"self","zone":"mana","count":99,"upTo":true,"filter":{"cardType":"creature"}},"to":"battle","silent":true}]}]},
  // キングダム・オウ禍武斗 / 轟破天九十九語 (dm26sd1-u002F)
  "各プレイヤーは、クリーチャーをすべて、自身のマナゾーンから出す。これらのクリーチャーが出ることによって起こる効果やルールはすべて無視する": {"abilities":[{"when":"onCast","effects":[{"type":"move","target":{"owner":"any","zone":"mana","count":"all","filter":{"cardType":"creature"}},"to":"battle","silent":true}]}]},
  // 調律師ピーカプ / ♪音速で 本番中に チューニング (dm26sd1-i010)
  "このターン、自分のクリーチャー1体に「スピードアタッカー」を与え、そのクリーチャーの最初の攻撃の終わりにそのクリーチャーをアンタップする": {"abilities":[{"when":"onCast","effects":[{"type":"grantKeyword","target":{"owner":"self","zone":"battle","count":1},"keywords":{"speedAttacker":true,"untapAtFirstAttackEnd":true}}]}]},
  // 単騎連射 マグナム (dm26sd1-i011)
  "自分のターンに相手のクリーチャーが出る時、かわりにそのクリーチャーを墓地に置く": {"statics":[{"type":"enterInstead","who":"opponent","to":"graveyard","duringTurn":"self"}]},
  // ドアノッカ＝ノアドッカ / 「…開けるか？」 (dm26sd1-x010)
  "このクリーチャーが出た時、次の能力を2回使う▶相手のクリーチャーを1体選び、このターン、そのパワーを-4000する": {"abilities":[{"when":"onSummon","effects":[{"type":"powerMod","target":{"owner":"opponent","zone":"battle","count":1},"amount":-4000},{"type":"powerMod","target":{"owner":"opponent","zone":"battle","count":1},"amount":-4000}]}]},
  // 戦術の天才 マロク (dm26sd1-r008)
  "自分のターンのはじめに、このクリーチャーにクロスギアがクロスされていれば、サムライ・メクレイド5する。こうしてクロスギアを出したら、それを自分のクリーチャー1体にコストを支払わずにクロスしてもよい": {"abilities":[{"when":"onTurnStart","effects":[{"type":"lookAtTop","count":3,"mekuraid":true,"pickCount":1,"pickFilter":{"maxCost":5,"race":"サムライ"},"pickTo":"battle","restTo":"deckBottom"},{"type":"conditional","condition":{"type":"chosenMatches","filter":{"typeLabelIncludes":"クロスギア"}},"then":[{"type":"optional","effects":[{"type":"attachGear","target":{"owner":"self","zone":"battle","count":"all","ref":"chosen"},"to":"choose"}]}]},{"type":"mekuraidDone"}],"condition":{"type":"crossed"}}]},
  // 超七極 Gio / 巨大設計図 (dm26sd1-t012)
  "このクリーチャーを召喚する時、自分の手札にある他のコスト9のカードを好きな数、表向きにしてもよい。こうして表向きにしたカード1枚につき、このクリーチャーの召喚コストを1少なくする。ただしコストは0以下にならない": {"selfCost":{"amount":1,"per":{"who":"self","zone":"hand","filter":{"minCost":9,"maxCost":9,"excludeSelf":true}},"unit":1,"min":1}},
  // 竜装 ゴウソク・タキオンアーマー (dm26sd1-r010)
  "自分のクロスギアをジェネレートしたりクロスするコストを1少なくする。ただしコストは0以下にならない": {"statics":[{"type":"costMod","amount":-1,"appliesTo":{"owner":"self","filter":{"typeLabelIncludes":"クロスギア"}},"minCost":1},{"type":"crossDiscount","on":"gear","amount":1,"allOwn":true}]},
  // 龍装者 バルチュリス (dm26sd1-w010)
  "自分のクリーチャーが攻撃する時、このクリーチャーが自分の手札にあり、それがこのターン2度目の攻撃であれば、攻撃の後、このターン自分の《龍装者バルチュリス》が出ていなければ、このクリーチャーを出してもよい": {"handTriggers":[{"when":"ownAttack","afterAttack":true,"condition":{"type":"and","conditions":[{"type":"nthAttackThisTurn","n":2},{"type":"not","condition":{"type":"enteredNamedThisTurn","who":"self","name":"龍装者バルチュリス"}}]}}]},
  // 特攻の忠剣ハチ公 (dm26sd1-k001)
  "このカードをデッキに何枚入れてもよい": {"keywords":{},"note":"枚数制限は deck/rules.ts の anyCopiesAllowed"},
  // MAX・ザ・ジョニー (dm26sd1-o003)
  "自分の他の、ジョーカーズまたはレクスターズ1つにつき、このクリーチャーのパワーを+2000する": {"statics":[{"type":"powerMod","amount":2000,"appliesTo":{"owner":"self","onlySelf":true},"perCount":{"who":"self","zone":"battle","withPermanents":true,"filter":{"races":["ジョーカーズ","レクスターズ"],"excludeSelf":true}}}]},
  // 暴走龍 5000GT (dm26sd1-x003)
  "プレイヤーは、パワー5000以下のクリーチャーを召喚できず、サイキック・クリーチャーを出せない": {"statics":[{"type":"cannotSummon","who":"both","filter":{"maxPower":5000,"cardType":"creature"}},{"type":"cannotEnter","who":"both","filter":{"typeLabelIncludes":"サイキック"}}]},
};

/** 25ex4：覚醒・龍解（このカードを裏返す） */
const flipIf = (when: TriggeredAbility['when'], extra: Partial<TriggeredAbility> = {}): LineDef => ({ abilities: [{ when, effects: DESTROY_FLIP, ...extra }] });
const CIV_JA: Record<string, 'light' | 'water' | 'darkness' | 'fire' | 'nature'> = { 光: 'light', 水: 'water', 闇: 'darkness', 火: 'fire', 自然: 'nature' };
/** 25ex3 の下書き用 */
const SPELL = (effects: EffectDef[]): LineDef => ({ abilities: [{ when: 'onCast', effects }] });
const LINES: LineRule[] = [
  ...X_LINES,
  // 「自分のクリーチャーすべてのパワーを+5000する」（フィールドの常在能力）
  [/^自分のクリーチャーすべてのパワーを\+(\d+)する$/, (m, kind) => (kind === 'other' ? { statics: [{ type: 'powerMod', amount: Number(m[1]), appliesTo: { owner: 'self', filter: { cardType: 'creature' } } }] } : null)],
  // 「自分の手札を2枚まで相手に見せてもよい。それらのカードの文明にAとBがあれば、〜」
  [
    /^このクリーチャーが(?:バトルゾーンに)?出た時、自分の手札を(\d+)枚まで相手に見せてもよい。それらのカードの文明に(光|水|闇|火|自然)と(光|水|闇|火|自然)があれば、(.+)$/,
    (m) => {
      const b = body(m[4]);
      const has = (c: string): Condition => ({ type: 'chosenMatches', any: true, filter: { civilization: CIV_JA[c] } });
      return b && { abilities: [{ when: 'onSummon', effects: [{ type: 'choose', reveal: true, target: { owner: 'self', zone: 'hand', count: Number(m[1]), upTo: true } }, { type: 'conditional', condition: { type: 'and', conditions: [has(m[2]), has(m[3])] }, then: b.effects }] }] };
    },
  ],
  // 呪文の「マナ武装 4：〜枚以上あれば、（さらに）〜」
  [
    /^(?:マナ武装\s*\d+[:：])?自分のマナゾーンに多色カードが(\d+)枚以上あれば、(.+)$/,
    (m, kind) => {
      const b = kind === 'spell' ? body(m[2].replace(/さらに/, '')) : null;
      const then: EffectDef[] = !b ? [] : b.optional ? [{ type: 'optional', effects: b.effects }] : b.effects;
      return b && { abilities: [{ when: 'onCast', effects: [{ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'mana', filter: { multicolor: true } }, op: '>=', right: Number(m[1]) }, then }] }] };
    },
  ],
  // 超次元の呪文：「このようにして光のサイキック・クリーチャーを出したら、〜」
  [
    /^(?:このように|こう)して(光|水|闇|火|自然)のサイキック・クリーチャーを(?:バトルゾーンに)?出し(?:たら|た場合)、(.+)$/,
    (m) => {
      const b = body(m[2]);
      if (!b) return null;
      const then: EffectDef[] = b.optional ? [{ type: 'optional', effects: b.effects }] : b.effects;
      return { abilities: [{ when: 'onCast', effects: [{ type: 'conditional', condition: { type: 'chosenMatches', any: true, filter: { civilization: CIV[m[1]] } }, then: then.map(keepChosen) }] }] };
    },
  ],
// single2
// 正義全帝
[/^このクリーチャーを表向きでシールドゾーンに置いた時、カードを(\d+)枚引いてもよい$/,
  (m) => ({ abilities: [{ when: 'onSelfMoved', movedTo: 'shield', faceUp: true, optional: true, effects: [{ type: 'draw', count: n(m[1]) }] }] })],
// ボルベルグ・龍覇・ドラゴン
[/^このクリーチャーが出た時、名前が異なるクロスギアを好きな数、自分の手札または超次元ゾーンから出してもよい$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', extraZones: ['hyperspatial'], count: 99, upTo: true, filter: { typeLabelIncludes: 'クロスギア', distinctNames: true } }, to: 'battle' }] }] })],
// キキの海幻
[/^各プレイヤーのターンのはじめに、そのプレイヤーはカードを1枚引いてもよい$/,
  () => ({ abilities: [
    { when: 'onTurnStart', who: 'self', optional: true, effects: [{ type: 'draw', count: 1 }] },
    { when: 'onTurnStart', who: 'opponent', effects: [{ type: 'opponentMay', effects: [{ type: 'draw', count: 1 }] }] }] })],
// 漂流大陸の復活
[/^各プレイヤーは、「ウェーブストライカー」を持つクリーチャー、サバイバー、ダイナモをすべて、自身の墓地から出す$/,
  () => SPELL([{ type: 'move', target: { owner: 'any', zone: 'graveyard', count: 'all', filter: { anyOf: [{ hasKeyword: 'waveStriker' }, { race: 'サバイバー' }, { hasKeyword: 'dynamo' }] } }, to: 'battle' }])],
// キング・シビレアシダケ
[/^自分の山札を見る。その中から好きな枚数を選び、相手に見せてから手札に加えてもよい。その後、山札をシャッフルする$/,
  () => SPELL([{ type: 'lookAtTop', count: 99, countOf: { who: 'self', zone: 'deck' }, pickCount: 99, pickTo: 'hand', restTo: 'shuffle' }])],
// 魔導器プロテクト・魔導の剣聖
[/^自分の他のクリーチャーが出た時、このクリーチャーを《[^《》]+》側に裏返し、そのクリーチャーにクロスしてもよい$/,
  () => ({ abilities: [{ when: 'onOtherSummon', who: 'self', optional: true, effects: [{ type: 'flipSelf', to: 'back' }, { type: 'crossToEvent', target: EVENT }] }] })],
// オンセン・ガロウズ（自分自身が召喚で出た時も対象）
[/^自分のターン中、自分の水または火の、進化ではないクリーチャーが召喚によって出た時、そのクリーチャーを表向きにして山札の上に置いてもよい。そうしたら、そのクリーチャーを山札の上から出す$/,
  () => {
    const effects: EffectDef[] = [{ type: 'move', target: EVENT, to: 'deckTop' }, { type: 'revealTopCard', ifCreature: 'battle', mustPlay: true }];
    return { abilities: [
      { when: 'onOtherSummon', who: 'self', duringTurn: 'self', optional: true, filter: { civilizations: ['water', 'fire'], nonEvolution: true, cardType: 'creature' }, condition: { type: 'entry', summoned: true }, effects },
      { when: 'onSummon', duringTurn: 'self', optional: true, condition: { type: 'and', conditions: [{ type: 'entry', self: true, summoned: true }, { type: 'selfMatches', filter: { civilizations: ['water', 'fire'], nonEvolution: true } }] }, effects: [{ type: 'selfAction', action: 'deckTop' }, effects[1]] }] };
  }],
// デカベッタ
[/^シビルカウント(\d+):自分の水のクリーチャーまたは水のタマシードが合計\d+つ以上あれば、このクリーチャーのパワーは\+(\d+)され、「W・ブレイカー」を得、相手に選ばれない$/,
  (m) => {
    const condition = count('self', 'battle', n(m[1]), { civilization: 'water', anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'tamaseed' }] });
    (condition as { left: Quantity }).left.withPermanents = true;
    return statics(
      { type: 'powerMod', amount: n(m[2]), appliesTo: { owner: 'self', onlySelf: true }, condition },
      { type: 'grantKeyword', keywords: { breaker: 2, untargetable: true }, appliesTo: { owner: 'self', onlySelf: true }, condition });
  }],
// リャンジャオ
[/^このクリーチャーが出た時、相手のクリーチャーをコストの合計が(\d+)以下になるように好きな数選び、持ち主のマナゾーンに置く\.?$/,
  (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 99, upTo: true, maxTotalCost: n(m[1]), filter: { cardType: 'creature' } }, to: 'mana' }] }] })],
// 強振の超人
[/^自分のターン中に一度、クリーチャーを1体、自分のマナゾーンから召喚してもよい$/,
  () => statics({ type: 'summonFromZone', zone: 'mana', oncePerTurn: true, duringTurn: 'self' })],
// フリズン
[/^相手のクリーチャー1体またはタマシードを1枚選ぶ。相手はそれを山札の上または下に置く$/,
  () => SPELL([{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, filter: { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'tamaseed' }] } } }, { type: 'ownerTopOrBottom' }])],
// レコード・エレキギター
[/^自分の呪文または他のタマシードを使った時、(カードを1枚引いてもよい。そうしたら、.+)$/,
  (m) => {
    const rest = body(m[1]);
    return rest && { abilities: [{ when: 'onPlay', who: 'self', filter: { anyOf: [{ cardType: 'spell' }, { cardType: 'tamaseed', excludeSelf: true }] }, ...rest }] };
  }],
// 闇々人形アイビー
[/^このクリーチャーが破壊される時、墓地に置くかわりに、カードを(\d+)枚、自分の墓地から好きな順序で山札の下に置いてもよい$/,
  (m) => ({ replacements: [{ event: 'destroyed', subject: 'self', instead: 'payCards', pay: { from: 'graveyard', count: n(m[1]), to: 'deckBottom' }, optional: true }] })],
// マッテ・ルピア
[/^相手の多色クリーチャーが出た時、このクリーチャーとバトルさせてもよい$/,
  () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', filter: { multicolor: true }, optional: true, effects: [{ type: 'fight', target: { ...EVENT, owner: 'opponent' } }] }] })],
// アル・ハコブ
[/^このクリーチャーが出た時、自分の、アンタップしている光のクリーチャー1体またはアンタップしている光のタマシードを1枚、タップしてもよい。そうしたら、カードを1枚引く$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [
    { type: 'tap', target: { owner: 'self', zone: 'battle', count: 1, upTo: true, element: true, filter: { civilization: 'light', untapped: true, anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'tamaseed' }] } } },
    { type: 'ifChosen', then: [{ type: 'draw', count: 1 }] }] }] })],
// ひみつのフィナーレ！
[/^相手は、自身の山札の上から1枚目を墓地に置く。そのカードがクリーチャーなら、相手のクリーチャーを1体破壊する。呪文なら、自分がコストを支払わずに唱えてから持ち主の墓地に置いてもよい。クリーチャーでも呪文でもない場合、クリーチャーを1体、自分の墓地から出してもよい$/,
  () => SPELL([
    { type: 'deckTopTo', count: 1, to: 'graveyard', who: 'opponent' },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }] } },
      then: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }],
      else: [{ type: 'conditional', condition: { type: 'chosenMatches', filter: { cardType: 'spell' } },
        then: [{ type: 'optional', effects: [{ type: 'playFree', as: 'spell', target: { owner: 'opponent', zone: 'graveyard', count: 'all', ref: 'chosen', anyZone: true } }] }],
        else: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { cardType: 'creature' } }, to: 'battle' }] }] }])],
// グレンモルト「王」
[/^同じ名前のウエポンを2枚以上、このクリーチャーに装備することはできない$/,
  () => statics({ type: 'grantKeyword', keywords: { noSameNameWeapon: true }, appliesTo: { owner: 'self', onlySelf: true } })],
// 回板の化身
[/^このクリーチャーが攻撃する時、自分の他のクリーチャーを1体選び、このターン、そのパワーを\+(\d+)し、「マッハファイター」と「パワード・ブレイカー」を与える$/,
  (m) => {
    const it: TargetSpec = { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' };
    return { abilities: [{ when: 'onAttack', effects: [
      { type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature', excludeSelf: true } } },
      { type: 'powerMod', target: it, amount: n(m[1]) },
      { type: 'grantKeyword', target: it, keywords: { machFighter: true, poweredBreaker: true } }] }] };
  }],
// 神の裏技ゴッド・ウォール
[/^自分のクリーチャーを1体選ぶ。それがゴッドなら、次の自分のターンのはじめまで離れない。ゴッドでなければ、次の自分のターンのはじめまで破壊されない$/,
  () => {
    const it: TargetSpec = { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' };
    return SPELL([
      { type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
      { type: 'conditional', condition: { type: 'chosenMatches', filter: { race: 'ゴッド' } },
        then: [{ type: 'grantKeyword', target: it, untilNextTurn: true, keywords: { cannotLeave: true } }],
        else: [{ type: 'grantKeyword', target: it, untilNextTurn: true, keywords: { indestructible: true } }] }]);
  }],
// コバヤシ・ジアマリン
[/^自分のタマシードを使った時または呪文を唱えた時、このクリーチャーを手札に戻してもよい$/,
  () => ({ abilities: [{ when: 'onPlay', who: 'self', filter: { anyOf: [{ cardType: 'spell' }, { cardType: 'tamaseed' }] }, optional: true, effects: [{ type: 'selfAction', action: 'hand' }] }] })],
// 迅雷の鬼 ライジン天
[/^鬼タイム[:：]相手がクリーチャーを選ぶ時、自分と相手のシールドの数が合計(\d+)つ以下なら、相手のかわりに自分が選ぶ$/,
  (m) => statics({ type: 'chooseForOpponent', condition: { type: 'compare', left: { who: 'any', zone: 'shield' }, op: '<=', right: n(m[1]) } })],
// 闇の破王 デス・キング
[/^自分のターンのはじめに、このクリーチャーが自分の墓地にあり、自分のマナゾーンに光のカードと闇のカードがそれぞれ1枚以上あれば、自分のクリーチャーを1体破壊してもよい。そうしたら、このクリーチャーをバトルゾーンに出し、自分のシールドを1つ墓地に置く$/,
  () => ({ abilities: [{ when: 'onTurnStart', fromGrave: true, condition: { type: 'and', conditions: [count('self', 'mana', 1, { civilization: 'light' }), count('self', 'mana', 1, { civilization: 'darkness' })] }, effects: [
    { type: 'destroy', target: { owner: 'self', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } },
    { type: 'ifChosen', then: [
      { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } }, to: 'battle' },
      { type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'graveyard' }] }] }] })],
// 那由多 アストロ宙ノ
[/^このクリーチャーがバトルゾーンに出た時、(?:バトルゾーンにある)?自分のタップしているクリーチャー1体につき、カードを1枚引く。その後、こうして引いたカード1枚につき、自分の手札を1枚捨てる$/,
  () => {
    const per: Quantity = { who: 'self', zone: 'battle', filter: { cardType: 'creature', tapped: true } };
    return { abilities: [{ when: 'onSummon', effects: [
      { type: 'repeat', per, unit: 1, effects: [{ type: 'draw', count: 1 }] },
      { type: 'repeat', per, unit: 1, effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }] }] }] };
  }],
// 定めの月を待つセイジャ
[/^このクリーチャーはタップしてバトルゾーンに置かれ、自分のターンのはじめにアンタップしない$/,
  () => statics({ type: 'grantKeyword', keywords: { entersTapped: true, noUntap: true }, appliesTo: { owner: 'self', onlySelf: true } })],
// U・S・A・CAPTEEEN
[/^このターン中に自分の他のクリーチャーが攻撃していなければ、このクリーチャーは攻撃できない$/,
  () => statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: not({ type: 'turnTally', what: 'attacks', who: 'self', min: 1 }) })],
// 驚愕の鉄人
[/^このクリーチャーが表向きで自分のシールドゾーンに置かれた時、自分の山札の上から4枚を表向きにする。その中から光のカードと水のカードを1枚ずつ選び、手札に加える。残りを好きな順序で山札の一番下に置く$/,
  () => ({ abilities: [{ when: 'onSelfMoved', movedTo: 'shield', faceUp: true, effects: [{ type: 'lookAtTop', count: 4, pickCount: 1, pickFilter: { civilization: 'light' }, pickTo: 'hand', mustPick: true, more: [{ pickCount: 1, pickFilter: { civilization: 'water' }, pickTo: 'hand', mustPick: true }], restTo: 'deckBottom' }] }] })],
// 月極の番兵
[/^このクリーチャーが表向きで自分のシールドゾーンに置かれた時、自分の他のシールドを1つ見る。そのシールドカードをすべて表向きにしてもよい$/,
  () => ({ abilities: [{ when: 'onSelfMoved', movedTo: 'shield', faceUp: true, effects: [
    { type: 'choose', reveal: true, target: { owner: 'self', zone: 'shield', count: 1, filter: { excludeSelf: true } } },
    { type: 'optional', effects: [{ type: 'flipShieldFace', target: { owner: 'self', zone: 'shield', count: 'all', ref: 'chosen', filter: { faceDown: true } } }] }] }] })],
// U・S・A・VEGAS
[/^自分のクリーチャーがバトルゾーンに出た時、自分の山札の上から1枚目を見る。そのカードを山札の一番下に置いてもよい$/,
  () => {
    const effects: EffectDef[] = [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'deckBottom', restTo: 'top' }];
    return { abilities: [{ when: 'onSummon', effects }, { when: 'onOtherSummon', who: 'self', effects }] };
  }],
// 血誓怪人ザミザニン（バトルに勝っても破壊される。負け・引き分けは元々破壊）
[/^このクリーチャーがバトルする時、バトルの後、破壊する$/,
  () => statics({ type: 'grantKeyword', keywords: { suicideOnWin: true }, appliesTo: { owner: 'self', onlySelf: true } })],
// 仮面のマジン・クロスノーム
[/^相手のカードの効果によって、このクリーチャーが攻撃できない時、その効果を無視する$/,
  () => statics({ type: 'ignoreAttackLocks', appliesTo: { owner: 'self', onlySelf: true } })],
// トラノルデ1Q
[/^このクリーチャーは、これよりパワーが小さいクリーチャーにブロックされない$/,
  () => statics({ type: 'grantKeyword', keywords: { unblockableBySmaller: true }, appliesTo: { owner: 'self', onlySelf: true } })],
// 飛べない翼、それは堕ちたケモノ
[/^このクリーチャーが攻撃する時、自分のシールドを1つ見る。そのシールドカードを好きな順序で山札の一番下に置いてもよい。そうしたら、自分の山札の上から1枚目を裏向きのまま、新しいシールドとしてシールドゾーンに置く$/,
  () => ({ abilities: [{ when: 'onAttack', effects: [
    { type: 'choose', reveal: true, target: { owner: 'self', zone: 'shield', count: 1 } },
    { type: 'optional', effects: [
      { type: 'move', target: { owner: 'self', zone: 'shield', count: 'all', ref: 'chosen' }, to: 'deckBottom' },
      { type: 'deckTopTo', count: 1, to: 'shield' }] }] }] })],
// サイノ・ブサイ
[/^各ターン、相手がはじめてクリーチャーで攻撃する時、可能ならクリーチャーを攻撃する$/,
  () => statics({ type: 'firstAttackCreature' })],
// スパダチ モンキッドR
[/^キリフダReVo[:：]このクリーチャーが「キリフダッシュ」能力によってバトルゾーンに出た時、相手のクリーチャーをすべて、持ち主のマナゾーンに置く$/,
  () => ({ abilities: [{ when: 'onSummon', condition: { type: 'selfEnteredByAlt', name: 'キリフダッシュ' }, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature' } }, to: 'mana' }] }] })],
// 暴投の針棺
[/^このクリーチャーがバトルゾーンを離れる時、そのパワーが0より大きければ、離れるかわりにとどまる$/,
  () => ({ replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'stay', condition: { type: 'selfPower', op: '>', value: 0 } }] })],
// Disは対象外。海族 パシフィオ-1
[/^このクリーチャーが出た時、相手のクリーチャーを1体選ぶ。そのクリーチャーは、次の自分のターンのはじめまで攻撃もブロックもできない$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'grantKeyword', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, untilNextTurn: true, keywords: { cannotAttack: true, cannotBlock: true } }] }] })],
// U・S・A・BOX
[/^シンカパワー:このクリーチャーが進化する時、このターン、バトル中、このクリーチャーのパワーを\+(\d+)する$/,
  (m) => ({ abilities: [{ when: 'onEvolved', effects: [{ type: 'turnStatic', static: { type: 'powerMod', amount: n(m[1]), battleOnly: true, appliesTo: { owner: 'self', onlySelf: true } } }] }] })],
// ゴルドーザ
[/^このクリーチャーが攻撃する時、その攻撃の終わりまで、このクリーチャーのパワーを\+(\d+)してもよい。そうしたら、その攻撃の後、このクリーチャーを破壊する$/,
  (m) => ({ abilities: [{ when: 'onAttack', optional: true, effects: [{ type: 'powerMod', target: 'self', amount: n(m[1]) }, { type: 'afterAttack', effects: [{ type: 'selfAction', action: 'destroy' }] }] }] })],
// バルガ・アリタ
[/^このクリーチャーが出た時または攻撃する時、自分の山札の上から1枚目を表向きにする。それがコスト(\d+)以下のクリーチャーかコスト\d+以下の呪文なら、コストを支払わずに使ってもよい。そうしなければ、そのカードを墓地に置く$/,
  (m) => {
    const effects: EffectDef[] = [{ type: 'revealTopUse', count: 1, filter: { maxCost: n(m[1]), anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'spell' }] }, restTo: 'graveyard' }];
    return { abilities: [{ when: 'onSummon', effects }, { when: 'onAttack', effects }] };
  }],
// ディスタス・ゲート
[/^コストの合計が(\d+)以下になるよう、ディスタスを好きな数、自分の墓地、手札、またはマナゾーンから選び、出す$/,
  (m) => SPELL([{ type: 'move', target: { owner: 'self', zone: 'graveyard', extraZones: ['hand', 'mana'], count: 99, upTo: true, maxTotalCost: n(m[1]), filter: { race: 'ディスタス' } }, to: 'battle' }])],
// 収納の達人
[/^このクリーチャーが出た時、自分のクリーチャーを1体選ぶ。このターン、そのクリーチャーは破壊されない$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, keywords: { indestructible: true } }] }] })],
// "不愛闘"倶楽部
[/^相手のクリーチャーを1体選ぶ。次の自分のターンのはじめまで、そのクリーチャーは可能であれば攻撃し、可能であればクリーチャーを攻撃する$/,
  () => SPELL([{ type: 'grantKeyword', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, untilNextTurn: true, keywords: { mustAttack: true, attackCreaturesIfAble: true } }])],
// ジョギラゴン＆ジョニー
[/^相手は、自身のターンに1枚しか呪文を唱えられない$/,
  () => statics({ type: 'playLimit', who: 'opponent', what: 'spell', max: 1, duringTurn: 'opponent' })],
// モモスター キャンベロ
[/^このクリーチャーが出た時、または「G・ストライク」能力で相手に見せた時、相手の「ブロッカー」を持つクリーチャーを1体破壊する$/,
  () => {
    const effects: EffectDef[] = [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', hasKeyword: 'blocker' } } }];
    return { abilities: [{ when: 'onSummon', effects }, { when: 'onGStrike', effects }] };
  }],
// エターナルプレミアムズ
[/^コスト(\d+)以下のクリーチャーを1体、いずれかのプレイヤーのマナゾーンから選ぶ。そのプレイヤーはそのクリーチャーを出し、その後、自身の山札の上から1枚目をマナゾーンに置く$/,
  (m) => SPELL([
    { type: 'move', target: { owner: 'any', zone: 'mana', count: 1, filter: { cardType: 'creature', maxCost: n(m[1]) } }, to: 'battle' },
    { type: 'deckTopTo', count: 1, to: 'mana', who: 'chosenOwner' }])],
// 零魔幻争
[/^相手のクリーチャーを1体選び、このターン、そのパワーを-(\d+)する。バトルゾーンに自分のパワー(\d+)以上のクリーチャーがあれば、このターン、選んだクリーチャーのパワーを-\d+のかわりに-(\d+)する$/,
  (m) => {
    const it: TargetSpec = { owner: 'opponent', zone: 'battle', count: 'all', ref: 'chosen' };
    return SPELL([
      { type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
      { type: 'conditional', condition: count('self', 'battle', 1, { minPower: n(m[2]), cardType: 'creature' }),
        then: [{ type: 'powerMod', target: it, amount: -n(m[3]) }],
        else: [{ type: 'powerMod', target: it, amount: -n(m[1]) }] }]);
  }],
// ジャストアイデア・ステートメント
[/^相手の手札を見る。その中から、クリーチャーを1体選んでもよい。そうしたら、相手はそれをバトルゾーンに出し、自分はカードを(\d+)枚引く。そのクリーチャーがバトルゾーンに出ることによって起こる効果はすべて無視する$/,
  (m) => SPELL([
    { type: 'lookAtHand' },
    { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'creature' } }, to: 'battle', silent: true },
    { type: 'ifChosen', then: [{ type: 'draw', count: n(m[1]) }] }])],
// single1
[/^シールドが1つ、自分のシールドゾーンを離れた時、光のコスト4以下のクリーチャーを1体、自分の手札から出してもよい$/,
  () => ({ abilities: [{ when: 'onShieldLeft', who: 'self', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { civilization: 'light', maxCost: 4, cardType: 'creature' } }, to: 'battle' }] }] })],
[/^攻撃中、このクリーチャーは、相手のコスト4以下の呪文によって選ばれない$/,
  () => ({ statics: [{ type: 'grantKeyword', keywords: { untargetableBySpellCost: 4 }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'selfAttacking' } }] })],
[/^自分のクリーチャーを1体マナゾーンに置く。そうしたら、【自分マナゾーン枚数以下】のクリーチャーを1体、自分の手札から出す$/,
  () => SPELL([{ type: 'move', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, to: 'mana' },
    { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { cardType: 'creature', maxCostCount: { who: 'self', zone: 'mana' } } }, to: 'battle' }] }])],
[/^このクリーチャーが攻撃する時、自分が負けるか中止するまで、相手とガチンコ・ジャッジする。その後、こうして自分がガチンコ・ジャッジに勝った回数、このクリーチャーは相手のシールドを1つブレイクする$/,
  () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'gachinkoRepeat', per: 'break' }] }] })],
[/^このクリーチャーが出た時、各プレイヤーは自身の山札の上から2枚を、それぞれのマナゾーンにタップして置く$/,
  () => ({ abilities: [{ when: 'onSummon', effects: (['self', 'opponent'] as const).map((who): EffectDef => ({ type: 'deckTopTo', count: 2, to: 'mana', who, tapped: true })) }] })],
[/^このクリーチャーが出た時、好きな数のアウトレイジと無色呪文を自分の墓地から手札に戻す$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 99, upTo: true, filter: { anyOf: [{ race: 'アウトレイジ', cardType: 'creature' }, { civilization: 'zero', cardType: 'spell' }] } }, to: 'hand' }] }] })],
[/^自分の山札の上から4枚を見る。その中からコスト8以下のドラグナーを1体出してもよい。残りを好きな順番で山札の下に置く。こうしてドラグナーを出したら、相手のクリーチャーを1体選んでもよい。その2体をバトルさせる$/,
  () => SPELL([{ type: 'lookAtTop', count: 4, pickCount: 1, pickFilter: { maxCost: 8, race: 'ドラグナー', cardType: 'creature' }, pickTo: 'battle', restTo: 'deckBottom' },
    { type: 'ifChosen', then: [{ type: 'fight', fighter: 'chosen', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } }] }])],
[/^自分の山札を見る。その中から呪文を1枚、相手に見せてもよい。その後、自分の山札をシャッフルし、その呪文を山札の上に置く$/,
  () => SPELL([{ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { cardType: 'spell' }, pickTo: 'deckTop', restTo: 'shuffle' }])],
[/^水のコスト7以下のサイキック・クリーチャーを1体、または、コストの合計が5以下になるように好きな数のサイキック・クリーチャーを選び、自分の超次元ゾーンから出す$/,
  () => {
    const out = (label: string, t: Partial<TargetSpec>) => ({ label, effects: [{ type: 'move' as const, target: { owner: 'self' as const, zone: 'hyperspatial' as const, count: 1, ...t }, to: 'battle' as const }] });
    return SPELL([{ type: 'chooseOne', options: [
      out('水のコスト7以下を1体', { filter: { civilization: 'water', maxCost: 7, typeLabelIncludes: 'サイキック' } }),
      out('コストの合計が5以下', { count: 99, upTo: true, maxTotalCost: 5, filter: { typeLabelIncludes: 'サイキック' } })] }]);
  }],
[/^自分のターン中、このタマシードは破壊以外の方法で離れない$/,
  () => ({ statics: [{ type: 'grantKeyword', keywords: { cannotLeaveExceptDestroy: true }, appliesTo: { owner: 'self', onlySelf: true }, duringTurn: 'self' }] })],
[/^各ターンの終わりに、自分がそのターン中、コスト5以上の呪文またはタマシードを使っていたら、このクリーチャーを手札から出してもよい$/,
  () => ({ handTriggers: [{ when: 'anyTurnEnd', condition: { type: 'turnTally', what: 'played', who: 'self', min: 1, filter: { minCost: 5, anyOf: [{ cardType: 'spell' }, { cardType: 'tamaseed' }] } } }] })],
[/^自分のクリーチャーが攻撃する時、自分の山札の上から1枚目を表向きにする。それが攻撃しているクリーチャーと同じコストの、クリーチャーまたはタマシードなら出す。そうでなければ、手札に加える$/,
  () => ({ abilities: [{ when: 'onOtherAttack', who: 'self', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickFilter: { costOfAttacker: true, anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] }, pickTo: 'battle', restTo: 'hand' }] }] })],
[/^(このクリーチャーが出た時、相手の、コスト3以下のクリーチャー1体またはタマシードを1枚、持ち主の手札に戻す)。その後、自分のタマシードがあれば、カードを1枚引いてもよい$/,
  (m) => {
    const bounce = officialSentence(m[1].replace('このクリーチャーが出た時、', ''));
    return bounce && { abilities: [{ when: 'onSummon', effects: [...bounce, { type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true, filter: { cardType: 'tamaseed' } }, op: '>=', right: 1 }, then: [{ type: 'optional', effects: [{ type: 'draw', count: 1 }] }] }] }] };
  }],
[/^相手のクリーチャーが、出たターンに攻撃する時、その攻撃の後、そのクリーチャーを破壊する$/,
  () => ({ abilities: [{ when: 'onOtherAttack', who: 'opponent', filter: { enteredThisTurn: true }, effects: [{ type: 'afterAttack', effects: [{ type: 'destroy', target: EVENT }] }] }] })],
[/^各ターン、自分のクリーチャーがはじめて攻撃する時、そのクリーチャーよりコストが小さいクリーチャー1体またはタマシードを1枚、自分の墓地から出してもよい$/,
  () => ({ abilities: [{ when: 'onOtherAttack', who: 'self', condition: { type: 'firstAttackThisTurn' }, effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { ltAttackerCost: true, anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } }, to: 'battle' }] }] })],
[/^侵略ZERO:相手のターンの終わりに、そのターン相手がコストを支払わずにクリーチャーを出していたら、このクリーチャーを自分の手札から出してもよい$/,
  () => ({ handTriggers: [{ when: 'opponentTurnEnd', invasionZero: true, condition: { type: 'enteredFreeThisTurn', who: 'opponent' } }] })],
[/^自分がコスト4以下の、クリーチャーまたはタマシードを使う時、コストのかわりに\[([a-z]+)(\d+)\]を支払ってもよい$/,
  (m) => ({ statics: [{ type: 'grantAltPlay', filter: { maxCost: 4, anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] }, alt: { name: 'コストのかわりに支払う', ...parseMark(m[1], m[2]) } }] })],
[/^シビルカウント5:自分の自然のクリーチャーまたは自然のタマシードが合計5つ以上あれば、自分のマナゾーンにあるカードのマナの数字を2にする$/,
  () => ({ statics: [{ type: 'manaNumber', amount: 2, condition: { type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true, filter: { civilization: 'nature', anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } }, op: '>=', right: 5 } }] })],
[/^このクリーチャーが出た時、自分のクリーチャーを1体選び、残りを手札に戻す。その後、相手は自身のクリーチャーを1体選び、残りを手札に戻す$/,
  () => ({ abilities: [{ when: 'onSummon', effects: (['self', 'opponent'] as const).map((owner): EffectDef => ({ type: 'move', target: { owner, zone: 'battle', count: 'all', keep: 1, ...(owner === 'opponent' ? { chooser: 'owner' as const } : {}), filter: { cardType: 'creature' } }, to: 'hand' })) }] })],
[/^相手のターン中、相手のクリーチャーまたはタマシードがコストを支払わずに出た時、このタマシードを破壊してもよい。そうしたら、カードを1枚引き、火のコスト5以下のクリーチャーを1体、自分の手札から出してもよい$/,
  () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', elements: true, filter: { anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] }, condition: { type: 'and', conditions: [{ type: 'opponentTurn' }, { type: 'subjectEnteredFree' }] },
    effects: [{ type: 'optional', effects: [{ type: 'selfAction', action: 'destroy' }, { type: 'draw', count: 1 }, { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { civilization: 'fire', maxCost: 5, cardType: 'creature' } }, to: 'battle' }] }] }] })],
[/^相手のクリーチャーが出たターンに攻撃する時、相手はそのクリーチャーを自身のマナゾーンに置く$/,
  () => ({ abilities: [{ when: 'onOtherAttack', who: 'opponent', filter: { enteredThisTurn: true }, effects: [{ type: 'move', target: EVENT, to: 'mana' }] }] })],
[/^相手のクリーチャーが召喚以外の方法で持ち主の手札から出た時、そのクリーチャーのコスト以下の、光のクリーチャー1体または光のタマシードを1枚、自分の手札から出してもよい$/,
  () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', byEffect: true, condition: { type: 'entry', from: ['hand'] }, effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { civilization: 'light', subjectRel: { stat: 'cost', cmp: 'le' }, anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } }, to: 'battle' }] }] })],
[/^自分のタマシードまたは呪文を使った時、次の自分のターンのはじめまで、このクリーチャーは選ばれない$/,
  () => ({ abilities: [{ when: 'onPlay', who: 'self', filter: { anyOf: [{ cardType: 'tamaseed' }, { cardType: 'spell' }] }, effects: [{ type: 'grantKeyword', target: 'self', untilNextTurn: true, keywords: { untargetable: true } }] }] })],
[/^このクリーチャーが出た時、相手はバトルゾーンにある自身のカードを1枚選ぶ。その後、自分は相手の残りのカードの中から1枚選んで破壊する$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, allCards: true, chooser: 'owner' } }, { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, allCards: true, exceptChosen: true } }] }] })],
[/^自分のクリーチャーはすべて、種族にジョーカーズを追加する$/,
  () => ({ statics: CIVILIZATIONS.map((civilization) => ({ type: 'addRace' as const, civilization, race: 'ジョーカーズ' })) })],
[/^自分のシールドを1つ選ぶ。次の自分のターンのはじめまで、そのシールドのカードすべてに「S・トリガー」を与える$/,
  () => SPELL([{ type: 'choose', target: { owner: 'self', zone: 'shield', count: 1 } }, { type: 'turnStatic', untilNextTurn: true, static: { type: 'shieldTriggerGrant', filter: {}, allSides: true, chosenOnly: true } }])],
[/^このクリーチャーがバトルゾーンに出た時、自分の手札を1枚、表向きまたは裏向きにして、新しいシールドとしてシールドゾーンに置いてもよい。そうしたら、自分のシールドを1つ選び、手札に加える。ただし、その「S・トリガー」は使えない$/,
  () => {
    const put = (faceUp: boolean): EffectDef[] => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true }, to: 'shield', faceUp }, { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'hand' }] }];
    return { abilities: [{ when: 'onSummon', effects: [{ type: 'chooseOne', options: [{ label: '表向きで置く', effects: put(true) }, { label: '裏向きで置く', effects: put(false) }] }] }] };
  }],
[/^自分のターンのはじめに、この呪文が表向きで自分のシールドゾーンにあれば、コストを支払ったものとして唱える$/,
  () => ({ handTriggers: [{ when: 'ownTurnStart', zones: ['shield'], condition: { type: 'compare', left: { who: 'self', zone: 'shield', filter: { faceUp: true } }, op: '>=', right: 1 }, effects: [{ type: 'playFree', target: { owner: 'self', zone: 'shield', count: 1, filter: { selfOnly: true, faceUp: true } }, as: 'spell' }], cutIn: '' }] })],
[/^このクリーチャーがバトルゾーンに出た時または攻撃する時、自分の山札をシャッフルし、上から5枚を表向きにする。その中からコストの合計が10以下になるように呪文を3枚まで選んで墓地に置き、残りを好きな順序で山札の下に置く。その後、選んだ呪文をコストを支払わずに墓地から唱える$/,
  () => {
    const effects: EffectDef[] = [{ type: 'shuffleDeck' }, { type: 'lookAtTop', count: 5, pickCount: 3, pickMaxTotalCost: 10, pickFilter: { cardType: 'spell' }, pickTo: 'graveyard', restTo: 'deckBottom' },
      { type: 'playFree', target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'chosen' }, as: 'spell' }];
    return { abilities: [{ when: 'onSummon', effects }, { when: 'onAttack', effects }] };
  }],
[/^このクリーチャーがバトルゾーンに出た時または攻撃する時、相手のクリーチャーを1体選ぶ。相手はそのクリーチャーを、自身の山札の上または下のどちらかを選んで置く$/,
  () => {
    const effects: EffectDef[] = [{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }, { type: 'ownerTopOrBottom' }];
    return { abilities: [{ when: 'onSummon', effects }, { when: 'onAttack', effects }] };
  }],
[/^自分のクリーチャーすべての、バトル中のパワーを\+2000する$/,
  () => ({ statics: [{ type: 'powerMod', amount: 2000, battleOnly: true, appliesTo: { owner: 'self', filter: { cardType: 'creature' } } }] })],
[/^水または火のクリーチャーを召喚によって自分の手札からバトルゾーンに出した時、自分の手札を1枚捨て、その後、カードを1枚引く$/,
  () => {
    const civs: CardFilter = { civilizations: ['water', 'fire'], cardType: 'creature' };
    const effects: EffectDef[] = [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }, { type: 'draw', count: 1 }];
    return { abilities: [
      { when: 'onSummon', condition: { type: 'and', conditions: [{ type: 'entry', self: true, summoned: true, from: ['hand'] }, { type: 'selfMatches', filter: civs }] }, effects },
      { when: 'onOtherSummon', who: 'self', filter: civs, condition: { type: 'entry', summoned: true, from: ['hand'] }, effects }] };
  }],
[/^このクリーチャーがバトルゾーンに出た時、自分の山札の上から3枚を見る。その後、それらを好きな順序で戻す$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 3, pickCount: 3, mustPick: true, ordered: true, pickTo: 'deckTop', restTo: 'top' }] }] })],
[/^自分のターンの終わりに、このクリーチャーがバトルゾーンにあれば、名前に《(.+?)》とあるクリーチャーをすべて、自分の墓地からバトルゾーンに出す$/,
  (m) => ({ abilities: [{ when: 'onTurnEnd', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', filter: { nameIncludes: m[1], cardType: 'creature' } }, to: 'battle' }] }] })],
[/^このクリーチャーの攻撃中、自分の手札の枚数以下のコストを持つクリーチャーを、相手はバトルゾーンに出せない$/,
  () => ({ statics: [{ type: 'cannotEnter', who: 'opponent', filter: { cardType: 'creature', maxCostCount: { who: 'self', zone: 'hand' } }, condition: { type: 'selfAttacking' } }] })],
[/^自分のクリーチャーが攻撃できない効果をすべて無視する$/,
  () => ({ statics: [{ type: 'ignoreAttackLocks', appliesTo: { owner: 'self' } }] })],
[/^クリーチャーが攻撃する時、自分のマナゾーンに闇のカードと火のカードがそれぞれ1枚以上あれば、このクリーチャーを自分の手札から相手に見せ、山札の下に置いてもよい。そうしたら、相手のパワー3000以下のクリーチャーを1体破壊する$/,
  () => ({ handTriggers: [{ when: 'anyAttack', condition: { type: 'and', conditions: [count('self', 'mana', 1, { civilization: 'darkness' }), count('self', 'mana', 1, { civilization: 'fire' })] },
    effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { selfOnly: true } }, to: 'deckBottom' }, { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { maxPower: 3000, cardType: 'creature' } } }] }] })],
[/^このクリーチャーが攻撃する時、自分の手札の枚数以下のコストを持つ相手のクリーチャーを1体破壊する$/,
  () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', maxCostCount: { who: 'self', zone: 'hand' } } } }] }] })],
[/^アバレチェーン:自分のクリーチャーが攻撃する時、それがこのターン最初の攻撃なら、このターン、そのクリーチャーはそれよりパワーが小さいクリーチャーにブロックされない$/,
  () => {
    const rest = { condition: { type: 'abareAttack' } as Condition };
    const grant = (target: TargetSpec | 'self'): EffectDef[] => [{ type: 'grantKeyword', target, keywords: { unblockableBySmaller: true } }];
    return { abilities: [{ when: 'onAttack', ...rest, effects: grant('self') }, { when: 'onOtherAttack', who: 'self', ...rest, effects: grant(EVENT) }] };
  }],
[/^このクリーチャーが出た時、クリーチャーを1体選び、このターン、そのパワーは\+2000され、相手プレイヤーを攻撃できない$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'choose', target: { owner: 'any', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
    { type: 'powerMod', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' }, amount: 2000 },
    { type: 'grantKeyword', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { cannotAttackPlayers: true } }] }] })],
[/^このクリーチャーが出た時、自分の山札の上から4枚を表向きにする。その中から、このクリーチャーから進化できるコスト6以下のクリーチャーを1体、このクリーチャーの上に置いてもよい。残りを好きな順序で山札の下に置く$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 4, pickCount: 1, pickFilter: { evolvesOntoSource: true, maxCost: 6, cardType: 'creature' }, pickTo: 'none', restTo: 'deckBottom' },
    { type: 'move', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen', anyZone: true }, to: 'battle', ontoSource: true }] }] })],
[/^このクリーチャーが破壊された時、自分の山札の上からカードを2枚表向きにする。そのうちの1枚をマナゾーンに置く。もう1枚がクリーチャーなら手札に加え、それ以外なら墓地に置く$/,
  () => ({ abilities: [{ when: 'onDestroyed', effects: [{ type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'mana', more: [{ pickCount: 1, pickFilter: { cardType: 'creature' }, pickTo: 'hand', mustPick: true }], restTo: 'graveyard' }] }] })],
[/^シンカパワー:このクリーチャーが進化する時、次の自分のターンのはじめまで、相手のクリーチャーが攻撃する時、可能ならこのクリーチャーを攻撃する$/,
  () => ({ abilities: [{ when: 'onEvolved', effects: [{ type: 'grantKeyword', target: 'self', untilNextTurn: true, keywords: { attackLure: true } }] }] })],
[/^このクリーチャーが攻撃する時、相手のクリーチャーをコストの合計が自分の手札の枚数以下になるよう2体まで選び、破壊する$/,
  () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 2, upTo: true, maxTotalCostCount: { who: 'self', zone: 'hand' }, filter: { cardType: 'creature' } } }] }] })],
[/^このクリーチャーは、出たターン、離れない$/,
  () => ({ statics: [{ type: 'grantKeyword', keywords: { cannotLeave: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'selfEnteredThisTurn' } }] })],
[/^このクリーチャーが出た時、プレイヤーを1人選んでもよい。そのプレイヤーは自身の墓地のカードをすべて山札に加えてシャッフルする$/,
  () => ({ abilities: [{ when: 'onSummon', optional: true, effects: [{ type: 'graveyardToDeck', who: 'choose' }] }] })],
[/^次の自分のターンのはじめまで、相手はパワー5000以下のクリーチャーで攻撃できない$/,
  () => SPELL([{ type: 'turnStatic', untilNextTurn: true, static: { type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'opponent', filter: { maxPower: 5000, cardType: 'creature' } } } }])],
[/^このクリーチャーから進化できるコスト(\d+)以下のクリーチャーを1体、自分の手札からこの上に置いてもよい$/,
  (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { evolvesOntoSource: true, maxCost: n(m[1]), cardType: 'creature' } }, to: 'battle', ontoSource: true }] }] })],
// アバレチェーン
[/^アバレチェーン:自分のクリーチャーが攻撃する時、それがこのターン最初の攻撃なら、(.+)$/, (m) => {
  const effects: EffectDef[] | null = /^このターンの終わりにそのクリーチャーをアンタップする$/.test(m[1])
    ? [{ type: 'atTurnEnd', effects: [{ type: 'untap', target: EVENT }] }]
    : /^自分の山札の上から2枚見てもよい。そうしたら、そのうちの1枚を裏向きにして、新しいシールドとしてシールドゾーンに置き、もう1枚をマナゾーンに置く$/.test(m[1])
      ? [{ type: 'optional', effects: [{ type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'shield', restTo: 'mana' }] }]
      : /^相手のクリーチャーを1体選んでもよい。その選んだクリーチャーと、攻撃しているクリーチャーをバトルさせる$/.test(m[1])
        ? [{ type: 'fight', fighter: 'event', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } }]
        : null;
  const rest = { condition: { type: 'abareAttack' } as Condition, effects: effects ?? [] };
  // 自分自身が攻撃した時の「そのクリーチャー」はこのクリーチャー
  const own: EffectDef[] = JSON.parse(JSON.stringify(rest.effects).replaceAll(JSON.stringify(EVENT), JSON.stringify({ owner: 'self', zone: 'battle', count: 'all', filter: { selfOnly: true } })));
  return effects && { abilities: [{ when: 'onAttack', ...rest, effects: own }, { when: 'onOtherAttack', who: 'self', ...rest }] };
}],
// シンカパワー
[/^(?:シンカパワー:)?このクリーチャーが進化する時、次の自分のターンのはじめまで、このクリーチャーは(ブロックされず|攻撃されず)、相手がクリーチャーを選ぶ時、(?:このクリーチャーは)?選(?:べない|ばれない)$/,
  (m) => ({ abilities: [{ when: 'onEvolved', effects: [{ type: 'grantKeyword', target: 'self', untilNextTurn: true, keywords: { untargetable: true, ...(m[1] === '攻撃されず' ? { cannotBeAttacked: true } : { unblockable: true }) } }] }] })],
// rp12
[/^相手が呪文の効果でクリーチャーを選ぶ時、このクリーチャーは選べない$/,
  () => statics({ type: 'grantKeyword', keywords: { untargetableBySpellCost: 999 }, appliesTo: { owner: 'self', onlySelf: true } })],
[/^このクリーチャーが攻撃する時、Jトルネードを(\d+)回してもよい。そうしたら、このターンの後にもう一度自分のターンを行う。この能力は、追加ターンでは使えない$/,
  (m) => {
    const filter: CardFilter = { race: 'ジョーカーズ', cardType: 'creature', excludeSelf: true };
    return { abilities: [{ when: 'onAttack', condition: { type: 'and', conditions: [not({ type: 'extraTurnNow' }), count('self', 'battle', n(m[1]), filter)] }, optional: true,
      effects: [{ type: 'move', target: { owner: 'self', zone: 'battle', count: n(m[1]), filter }, to: 'hand' }, { type: 'extraTurn' }] }] };
  }],
[/^このクリーチャーがバトルゾーンに出た時、自分の他のGRクリーチャーを1体破壊する$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: 1, filter: { typeLabelIncludes: 'GR', cardType: 'creature', excludeSelf: true } } }] }] })],
[/^バトルゾーンに自分のGRクリーチャーが(\d+)体以上あれば、このクリーチャーの攻撃先は変更できない$/,
  (m) => statics({ type: 'grantKeyword', keywords: { fixedTarget: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: count('self', 'battle', n(m[1]), { typeLabelIncludes: 'GR', cardType: 'creature' }) })],
// 公式の表記は「--6000」（原文は「-－6000」）
[/^このクリーチャーがバトルゾーンに出た時、相手のクリーチャーを1体選び、このターン、そのパワーを-{1,2}(\d+)する$/,
  (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, amount: -n(m[1]) }] }] })],
[/^このクリーチャーが破壊される時、自分のマナゾーンに闇のカードが1枚以上あれば、かわりに自分のシールドを1つ墓地に置いてもよい$/,
  () => ({ replacements: [{ event: 'destroyed', subject: 'self', instead: 'payCards', pay: { from: 'shield', count: 1, to: 'graveyard' }, optional: true, condition: count('self', 'mana', 1, { civilization: 'darkness' }) }] })],
[/^相手がクリーチャーを選ぶ時、バトルゾーンに自分のGRクリーチャーが(\d+)体以上あれば、相手はこれを付けたクリーチャーを選べない$/,
  (m) => statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: { owner: 'self', equipped: true }, condition: count('self', 'battle', n(m[1]), { typeLabelIncludes: 'GR', cardType: 'creature' }) })],
[/^バトルゾーンに自分のGRクリーチャーが(\d+)体以上あれば、このクリーチャーに「スピードアタッカー」、「パワーアタッカー\+(\d+)」、「W・ブレイカー」を与える$/,
  (m) => statics({ type: 'grantKeyword', keywords: { speedAttacker: true, powerAttacker: n(m[2]), breaker: 2 }, appliesTo: { owner: 'self', onlySelf: true }, condition: count('self', 'battle', n(m[1]), { typeLabelIncludes: 'GR', cardType: 'creature' }) })],
[/^自分のターンの終わりに、自分のGRクリーチャーが(\d+)体以下なら、このクリーチャーを自分のマナゾーンに置く$/,
  (m) => ({ abilities: [{ when: 'onTurnEnd', condition: cmp('self', 'battle', '<=', n(m[1]), { typeLabelIncludes: 'GR', cardType: 'creature' }), effects: [{ type: 'selfAction', action: 'toMana' }] }] })],
[/^このクリーチャーが破壊される時、墓地に置くかわりに裏向きにして、新しいシールドとして自分のシールドゾーンに置く$/,
  () => ({ replacements: [{ event: 'destroyed', subject: 'self', instead: 'toShield' }] })],
[/^自分のコスト(\d+)以下のクリーチャーは「ブロッカー」を得、相手プレイヤーを攻撃できない$/,
  (m) => statics({ type: 'grantKeyword', keywords: { blocker: true, cannotAttackPlayers: true }, appliesTo: { owner: 'self', filter: { maxCost: n(m[1]), cardType: 'creature' } } })],
[/^バトルゾーンに自分のGRクリーチャーが(\d+)体以上あれば、自分のクリーチャーの攻撃できない効果はすべて無効になる$/,
  (m) => statics({ type: 'ignoreAttackLocks', appliesTo: { owner: 'self' }, condition: count('self', 'battle', n(m[1]), { typeLabelIncludes: 'GR', cardType: 'creature' }) })],
[/^このクリーチャーがバトルゾーンに出た時、相手は自身のマナゾーンにあるカードの枚数よりコストの大きい自身のクリーチャーをすべて、好きな順序で山札の一番下に置く$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature', costAboveOwnerMana: true } }, to: 'deckBottom' }] }] })],
[/^このクリーチャーが攻撃する時、それがそのターンはじめての攻撃でなければ、GR召喚する$/,
  () => ({ abilities: [{ when: 'onAttack', condition: not({ type: 'firstAttackThisTurn' }), effects: [{ type: 'grSummon', count: 1 }] }] })],
[/^このクリーチャーが攻撃する時、自分の他のジョーカーズ・クリーチャーを1体、手札に戻してもよい。そうしなかったら、この攻撃を中止する$/,
  () => {
    const filter: CardFilter = { race: 'ジョーカーズ', cardType: 'creature', excludeSelf: true };
    return { abilities: [{ when: 'onAttack', effects: [{ type: 'conditional', condition: count('self', 'battle', 1, filter),
      then: [{ type: 'optional', effects: [{ type: 'move', target: { owner: 'self', zone: 'battle', count: 1, filter }, to: 'hand' }], otherwise: [{ type: 'cancelAttack' }] }],
      else: [{ type: 'cancelAttack' }] }] }] };
  }],
[/^このクリーチャーがバトルゾーンに出た時、相手の墓地からカードを(\d+)枚まで選ぶ。相手はそれを、好きな順序で自身の山札の一番下に置く$/,
  (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'graveyard', count: n(m[1]), upTo: true }, to: 'deckBottom' }] }] })],
[/^このクリーチャーが破壊された時、相手は自身のクリーチャーを1体破壊する$/,
  () => ({ abilities: [{ when: 'onDestroyed', effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, chooser: 'owner', filter: { cardType: 'creature' } } }] }] })],
[/^これを付けたクリーチャーは「ブロッカー」を得、相手プレイヤーを攻撃できない$/,
  () => statics({ type: 'grantKeyword', keywords: { blocker: true, cannotAttackPlayers: true }, appliesTo: { owner: 'self', equipped: true } })],
[/^このクリーチャーがクリーチャーに付けられた時、自分の山札の上から(\d+)枚を墓地に置く。その後、クリーチャー1体またはオーラを1枚、自分の墓地から手札に戻す$/,
  (m) => ({ abilities: [{ when: 'onAttached', effects: [{ type: 'deckTopTo', count: n(m[1]), to: 'graveyard' }, { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { anyOf: [{ cardType: 'creature' }, { typeLabelIncludes: 'オーラ' }] } }, to: 'hand' }] }] })],
[/^このクリーチャーが攻撃する時、それがそのターンはじめての攻撃でなければ、相手の、コスト(\d+)以下のカードを1枚選び、持ち主の墓地に置いてもよい$/,
  (m) => ({ abilities: [{ when: 'onAttack', condition: not({ type: 'firstAttackThisTurn' }), effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, allCards: true, filter: { maxCost: n(m[1]) } }, to: 'graveyard' }] }] })],
[/^このクリーチャーがバトルゾーンに出た時、自分と相手のクリーチャーを1体ずつ選び、その2体をバトルさせる$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'fightPair', target: { owner: 'any', zone: 'battle', count: 2, filter: { cardType: 'creature' } }, eachSide: true }] }] })],
[/^このオーラがバトルゾーンから自分の墓地に置かれた時、マナゾーンに置く$/,
  () => ({ abilities: [{ when: 'onSelfMoved', movedFrom: 'battle', movedTo: 'graveyard', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } }, to: 'mana' }] }] })],
// rp13
[/^このクリーチャーが表向きでシールドゾーンに置かれた時、あるいは(?:バトルゾーンに)?出た時または攻撃する時、自分の山札の上から2枚を見る。(?:そのうちの1枚を手札に加え、もう1枚|その中から1枚を手札に加え、残り)を表向きにして、新しいシールドとしてシールドゾーンに置く$/,
  () => {
    const effects: EffectDef[] = [{ type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'shield', pickFaceUp: true, restTo: 'hand' }];
    return { abilities: [{ when: 'onSelfMoved', movedTo: 'shield', faceUp: true, effects }, { when: 'onSummon', effects }, { when: 'onAttack', effects }] };
  }],
[/^このクリーチャーの攻撃の終わりに、このターン中にシールドが1つもブレイクされていなければ、このクリーチャーをアンタップする$/,
  () => ({ abilities: [{ when: 'onAttackEnd', condition: not({ type: 'or', conditions: (['self', 'opponent'] as const).map((w): Condition => ({ type: 'shieldsBrokenThisTurn', who: w, min: 1 })) }), effects: [{ type: 'selfAction', action: 'untap' }] }] })],
// シールドに表向きで置かれた時／出た時。本文は今の読み方に任せる
[/^このクリーチャーが表向きでシールドゾーンに置かれた時、または(?:バトルゾーンに)?出た時、(.+)$/,
  (m) => { const b = body(m[1]); return b && { abilities: [{ when: 'onSelfMoved', movedTo: 'shield', faceUp: true, ...b }, { when: 'onSummon', ...b }] }; }],
[/^このクリーチャーがバトルゾーンに出た時、自分の山札の上から1枚目?を見る。そのカードを、山札の一番下に置いてもよい$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'deckBottom', restTo: 'top' }] }] })],
[/^このクリーチャーがバトルゾーンに出た時、自分の山札の上から4枚を表向きにする。(?:そのうちの|その中から)1枚をマナゾーンにタップして置き、残りを墓地に置く$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 4, pickCount: 1, mustPick: true, pickTo: 'mana', pickTapped: true, restTo: 'graveyard' }] }] })],
[/^このクリーチャーが自分の手札からバトルゾーンに出た時、破壊する$/,
  () => ({ abilities: [{ when: 'onSummon', condition: { type: 'entry', self: true, from: ['hand'] }, effects: [{ type: 'selfAction', action: 'destroy' }] }] })],
[/^このクリーチャーがバトルゾーンに出た時、自分の手札を1枚、表向きにし、新しいシールドとしてシールドゾーンに置いてもよい$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true }, to: 'shield', faceUp: true }] }] })],
[/^自分のクリーチャーがバトルゾーンに出た時、それがこのターン自分がバトルゾーンに出した(\d+)体目のクリーチャーなら、(.+)$/,
  (m) => { const b = body(m[2]); return b && { abilities: [{ when: 'onOwnNthEnter', who: 'self', nthEnter: n(m[1]), ...b }] }; }],
[/^このクリーチャーがタップしている間、自分はゲームに負けず、相手は勝てない$/,
  () => statics({ type: 'cannotLose', who: 'self', condition: { type: 'selfTapped' } })],
[/^クリーチャーはすべて、可能なら攻撃する$/,
  () => statics({ type: 'grantKeyword', keywords: { mustAttack: true }, appliesTo: { owner: 'any', filter: { cardType: 'creature' } } })],
[/^相手のコスト(\d+)以下のクリーチャーが、手札以外のどこからでもバトルゾーンに出る時、相手はかわりにそのクリーチャーを墓地に置く$/,
  (m) => statics({ type: 'enterInstead', who: 'opponent', filter: { maxCost: n(m[1]), cardType: 'creature' }, to: 'graveyard', exceptFromHand: true })],
[/^相手のクリーチャーがバトルゾーンに出る時、(?:その|この)ターン、相手が自身の他のクリーチャーを(\d+)体以上バトルゾーンに出していれば、相手はかわりにそれをマナゾーンに置く$/,
  (m) => statics({ type: 'enterInstead', who: 'opponent', to: 'mana', condition: { type: 'enteredThisTurn', who: 'opponent', min: n(m[1]) } })],
[/^このクリーチャーが破壊された時、表向きのまま、新しいシールドとしてシールドゾーンに置く$/,
  () => ({ abilities: [{ when: 'onDestroyed', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } }, to: 'shield', faceUp: true }] }] })],
[/^自分の(光|水|闇|火|自然)または(光|水|闇|火|自然)のクリーチャーが破壊される時、墓地に置くかわりにタップしてマナゾーンに置く$/,
  (m) => ({ replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: { cardType: 'creature', anyOf: [{ civilization: CIV_JA[m[1]] }, { civilization: CIV_JA[m[2]] }] }, instead: 'toMana', tapped: true }] })],
[/^鬼タイム[:：]自分のターン中、自分と相手のシールドの数が合計(\d+)つ以下なら、このクリーチャーは破壊されない$/,
  (m) => statics({ type: 'grantKeyword', keywords: { indestructible: true }, appliesTo: { owner: 'self', onlySelf: true }, duringTurn: 'self', condition: cmp('any', 'shield', '<=', n(m[1])) })],
[/^ギャラクシールド\{([a-z]+)(\d+)\}$/,
  (m) => ({ altPlays: [{ name: 'ギャラクシールド', ...parseMark(m[1], m[2]), toShield: true }] })],
[/^自分のターンのはじめに、この呪文が表向きでシールドゾーンにあれば、コストを支払ったものとして唱える$/,
  () => ({ handTriggers: [{ when: 'ownTurnStart', zones: ['shield'], condition: { type: 'compare', left: { who: 'self', zone: 'shield', filter: { faceUp: true } }, op: '>=', right: 1 }, effects: [{ type: 'playFree', target: { owner: 'self', zone: 'shield', count: 1, filter: { selfOnly: true, faceUp: true } }, as: 'spell' }], cutIn: '' }] })],
[/^このクリーチャーは、召喚されたターン、バトルゾーンを離れない$/,
  () => statics({ type: 'grantKeyword', keywords: { cannotLeave: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'and', conditions: [{ type: 'selfEnteredThisTurn' }, { type: 'entry', self: true, summoned: true }] } })],
// ex19
[/^このクリーチャーは、出たターン、相手プレイヤーに攻撃できる$/,
  () => ({ keywords: { attackPlayersOnEnterTurn: true } })],
[/^自分のGRクリーチャーが(\d+)体以上あれば、このクリーチャーの攻撃先は変更できない$/,
  (m) => ({ statics: [{ type: 'grantKeyword', keywords: { fixedTarget: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { typeLabelIncludes: 'GR', cardType: 'creature' } }, op: '>=', right: n(m[1]) } }] })],
[/^相手は呪文を唱えたりフィールドを展開できない$/,
  () => ({ statics: [{ type: 'cannotUse', who: 'opponent', filter: { anyOf: [{ cardType: 'spell' }, { cardType: 'field' }] } }] })],
[/^コストを支払うかわりに、自分の墓地にある闇または火のカードを合計(\d+)枚、シャッフルしてから山札の下に置いて、このクリーチャーを召喚してもよい$/,
  (m) => {
    const filter: CardFilter = { civilizations: ['darkness', 'fire'] };
    return { altPlays: [{ name: '代替コスト', cost: 0, min: 0, civilizations: [],
      condition: { type: 'compare', left: { who: 'self', zone: 'graveyard', filter }, op: '>=', right: n(m[1]) },
      payFirst: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: n(m[1]), filter }, to: 'deckBottom', shuffled: true }] }] };
  }],
[/^各ターンに一度、クリーチャーを1体、自分のマナゾーンから召喚してもよい。それがディスタスならコストを支払わずに召喚する$/,
  () => ({ statics: [{ type: 'summonFromZone', zone: 'mana', filter: { cardType: 'creature' }, freeFilter: { race: 'ディスタス' }, oncePerTurn: true }] })],
[/^キズナ$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'useAbilityOf', target: { owner: 'self', zone: 'battle', count: 1, filter: { hasAbilityWhen: 'onLabelP' } }, when: 'onLabelP' }] }] })],
[/^自分のシールドゾーンに表向きのカードが(\d+)枚以上あれば、このクリーチャーは(破壊されない|離れない)$/,
  (m) => ({ statics: [{ type: 'grantKeyword', keywords: m[2] === '離れない' ? { cannotLeave: true } : { indestructible: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'compare', left: { who: 'self', zone: 'shield', filter: { faceUp: true } }, op: '>=', right: n(m[1]) } }] })],
[/^自分のムートピアが(\d+)体以上あれば、このクリーチャーをコストを支払わずに召喚してもよい。そうしたら、自分の進化ではないクリーチャーをすべて手札に戻す$/,
  (m) => ({ altPlays: [{ name: '無料召喚', cost: 0, min: 0, civilizations: [],
    condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { race: 'ムートピア', cardType: 'creature' } }, op: '>=', right: n(m[1]) },
    then: [{ type: 'move', target: { owner: 'self', zone: 'battle', count: 'all', filter: { cardType: 'creature', nonEvolution: true } }, to: 'hand' }] }] })],
[/^これがNEO進化クリーチャーなら、パワーを\+(\d+)し、「ワールド・ブレイカー」を与える$/,
  (m) => ({ statics: [
    { type: 'powerMod', amount: n(m[1]), appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'selfIsEvolution' } },
    { type: 'grantKeyword', keywords: { breaker: 99 }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'selfIsEvolution' } }] })],
[/^自分のクリーチャーすべてに「セイバー:闇のドラゴン」を与える$/,
  () => ({ replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: { cardType: 'creature', civilization: 'darkness', race: 'ドラゴン' }, instead: 'destroyOther', byFilter: { cardType: 'creature' }, optional: true }] })],
[/^闇または火の、コスト(\d+)以下のクリーチャーを1体、自分の手札から出してもよい。そのクリーチャーに「スピードアタッカー」を与える。このターンの終わりに、そのクリーチャーを破壊する$/,
  (m) => SPELL([{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'creature', civilizations: ['darkness', 'fire'], maxCost: n(m[1]) } }, to: 'battle', grant: { keywords: { speedAttacker: true } }, endOfTurn: 'destroy' }])],
[/^このクリーチャーが攻撃する時、相手のパワー(\d+)以下のクリーチャーを1体破壊する。その後、自分のマナゾーンに火のドラゴンが(\d+)体以上あれば、カードを1枚引いてもよい。そうしたら、自分の手札からドラゴンを1体出してもよい$/,
  (m) => ({ abilities: [{ when: 'onAttack', effects: [
    { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', maxPower: n(m[1]) } } },
    { type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'mana', filter: { civilization: 'fire', race: 'ドラゴン' } }, op: '>=', right: n(m[2]) }, then: [{ type: 'optional', effects: [
      { type: 'draw', count: 1 },
      { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'creature', race: 'ドラゴン' } }, to: 'battle' }] }] }] }] })],
[/^このクリーチャーが出た時、自分の山札の上から1枚目を見る。そのカードを、山札の下に置いてもよい$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 1, pickCount: 0, pickTo: 'none', restTo: 'topOrBottom' }] }] })],
[/^このクリーチャーが出た時、自分のタップしているクリーチャー1体につき、カードを1枚引く。その後、こうして引いたカード1枚につき、自分の手札を1枚捨てる$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'repeat', per: { who: 'self', zone: 'battle', filter: { cardType: 'creature', tapped: true } }, unit: 1, effects: [
    { type: 'draw', count: 1 },
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }] }] }] })],
[/^これがNEO進化クリーチャーなら、このクリーチャーに「パワード・ブレイカー」を与え、自分の文明1つにつき、このクリーチャーのパワーを\+(\d+)する$/,
  (m) => ({ statics: [
    { type: 'grantKeyword', keywords: { poweredBreaker: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'selfIsEvolution' } },
    { type: 'powerMod', amount: n(m[1]), appliesTo: { owner: 'self', onlySelf: true }, perCount: { who: 'self', zone: 'battle', withPermanents: true, distinctCivs: true }, condition: { type: 'selfIsEvolution' } }] })],
[/^このクリーチャーが攻撃する時、自分の山札の上から2枚を見てもよい。そうしたら、そのうちの1枚をシールド化し、もう1枚を手札に加える$/,
  () => ({ abilities: [{ when: 'onAttack', optional: true, effects: [{ type: 'lookAtTop', count: 2, pickCount: 1, pickTo: 'shield', mustPick: true, more: [{ pickCount: 1, pickTo: 'hand', mustPick: true }], restTo: 'top' }] }] })],
[/^この呪文を自分の手札から唱えた後、墓地に置くかわりに、表向きのままシールド1つの上に置く$/,
  () => ({ keywords: { spellToShieldTop: true } })],
[/^G・ゼロ:このターン、自分が呪文を(\d+)枚以上唱えていれば、このクリーチャーをコストを支払わずに召喚してもよい$/,
  (m) => ({ gZero: { type: 'turnTally', what: 'played', who: 'self', min: n(m[1]), filter: { cardType: 'spell' } } })],
[/^このクリーチャーがクリーチャーに付けられた時、各プレイヤーはそれぞれ自身のクリーチャーを1体選んで破壊する$/,
  () => ({ abilities: [{ when: 'onAttached', effects: (['self', 'opponent'] as const).map((owner): EffectDef => ({ type: 'destroy', target: { owner, zone: 'battle', count: 1, chooser: 'owner', filter: { cardType: 'creature' } } })) }] })],
[/^自分の山札の上から(\d+)枚を表向きにする。その中から光のカードをすべて手札に加え、その後、残りをすべて墓地に置く$/,
  (m) => SPELL([{ type: 'lookAtTop', count: n(m[1]), pickCount: n(m[1]), pickAll: true, pickFilter: { civilization: 'light' }, pickTo: 'hand', restTo: 'graveyard' }])],
[/^自分のターン中、相手が呪文を唱えた時、GR召喚する$/,
  () => ({ abilities: [{ when: 'onSpellCast', who: 'opponent', duringTurn: 'self', effects: [{ type: 'grSummon', count: 1 }] }] })],
[/^GR召喚を2回する。それらのGRクリーチャーすべてに「スピードアタッカー」を与える。このターンの終わりに、それらのクリーチャーを破壊する$/,
  () => {
    const chosen: TargetSpec = { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' };
    return SPELL([{ type: 'grSummon', count: 2 }, { type: 'grantKeyword', target: chosen, keywords: { speedAttacker: true } }, { type: 'atTurnEnd', effects: [{ type: 'destroy', target: chosen }] }]);
  }],
[/^この呪文がどこからでも墓地に置かれた時、自分の墓地をシャッフルし、山札の下に置いてもよい$/,
  () => ({ abilities: [{ when: 'onSelfMoved', movedTo: 'graveyard', optional: true, effects: [{ type: 'graveToDeckBottom', who: 'self' }] }] })],
[/^(?:シンカパワー:)?このクリーチャーが進化する時、このターン、このクリーチャーがバトルに勝つたびアンタップする$/,
  () => ({ abilities: [{ when: 'onEvolved', effects: [{ type: 'grantKeyword', target: 'self', keywords: { untapOnBattleWin: true } }] }] })],
[/^このクリーチャーが出た時、次の自分のターンのはじめまで、相手のクリーチャーの能力をすべて無視する$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'turnStatic', static: { type: 'ignoreAbilities', who: 'opponent', filter: { cardType: 'creature' } }, untilNextTurn: true }] }] })],
[/^相手のターン中、相手がコスト(\d+)以下のクリーチャーを召喚した時またはコスト\1以下の呪文を唱えた時、自分はカードを1枚引いてもよい。その後、コスト\1以下の呪文を1枚、自分の手札からコストを支払わずに唱えてもよい$/,
  (m) => {
    const effects: EffectDef[] = [{ type: 'draw', count: 1, upTo: true }, { type: 'playFromHandFree', filter: { cardType: 'spell', maxCost: n(m[1]) } }];
    return { abilities: [
      { when: 'onOtherSummon', who: 'opponent', duringTurn: 'opponent', filter: { maxCost: n(m[1]) }, condition: { type: 'entry', summoned: true }, effects },
      { when: 'onSpellCast', who: 'opponent', duringTurn: 'opponent', filter: { maxCost: n(m[1]) }, effects }] };
  }],
[/^このクリーチャーの攻撃中、自分の手札の枚数以下のコストを持つクリーチャーを、相手は出せない$/,
  () => ({ statics: [{ type: 'cannotEnter', who: 'opponent', filter: { cardType: 'creature', maxCostCount: { who: 'self', zone: 'hand' } }, condition: { type: 'selfAttacking' } }] })],
[/^このクリーチャーは、召喚されたターン、離れない$/,
  () => ({ statics: [{ type: 'grantKeyword', keywords: { cannotLeave: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'and', conditions: [{ type: 'selfEnteredThisTurn' }, { type: 'entry', self: true, summoned: true }] } }] })],
[/^超天フィーバー:バトルゾーンまたはマナゾーンに自分のジョーカーズが合計(\d+)枚以上あれば、このクリーチャーのパワーを\+(\d+)し、「W・ブレイカー」を与え、このクリーチャーが攻撃する時、好きな枚数のジョーカーズ・クリーチャーを自分の手札から捨てる。こうして捨てたジョーカーズ1体につき、相手のパワー(\d+)以下のクリーチャーを1体破壊する$/,
  (m) => {
    const condition: Condition = { type: 'compare', left: { who: 'self', zone: 'battle', extraZones: ['mana'], filter: { race: 'ジョーカーズ' } }, op: '>=', right: n(m[1]) };
    return {
      statics: [
        { type: 'powerMod', amount: n(m[2]), appliesTo: { owner: 'self', onlySelf: true }, condition },
        { type: 'grantKeyword', keywords: { breaker: 2 }, appliesTo: { owner: 'self', onlySelf: true }, condition }],
      abilities: [{ when: 'onAttack', condition, effects: [
        { type: 'move', target: { owner: 'self', zone: 'hand', count: 99, upTo: true, filter: { cardType: 'creature', race: 'ジョーカーズ' } }, to: 'graveyard' },
        { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', maxPower: n(m[3]) } } }] }] }] };
  }],
[/^バトルゾーンまたはマナゾーンに自分のジョーカーズが(\d+)枚以上あれば、このクリーチャーはブロックされず、攻撃の後、相手のシールドもクリーチャーもなければ、自分はゲームに勝つ$/,
  (m) => {
    const condition: Condition = { type: 'compare', left: { who: 'self', zone: 'battle', extraZones: ['mana'], filter: { race: 'ジョーカーズ' } }, op: '>=', right: n(m[1]) };
    const none = (zone: 'shield' | 'battle'): Condition => ({ type: 'compare', left: { who: 'opponent', zone, ...(zone === 'battle' ? { filter: { cardType: 'creature' as const } } : {}) }, op: '<=', right: 0 });
    return {
      statics: [{ type: 'grantKeyword', keywords: { unblockable: true }, appliesTo: { owner: 'self', onlySelf: true }, condition }],
      abilities: [{ when: 'onAttackEnd', condition: { type: 'and', conditions: [condition, none('shield'), none('battle')] }, effects: [{ type: 'winGame' }] }] };
  }],
[/^自分のターンの終わりに、自分の手札から裁きの紋章を1枚、自分の手札からコストを支払わずに唱えてもよい$/,
  () => ({ abilities: [{ when: 'onTurnEnd', effects: [{ type: 'playFromHandFree', filter: { cardType: 'spell', race: '裁きの紋章' } }] }] })],
[/^自分のターンの終わりに、すべてのシールドゾーンにある表向きのカードの合計が(\d+)枚以上なら、このクリーチャーを破壊してもよい。そうしたら、光のドラゴンを1体、自分の手札から出す$/,
  (m) => ({ abilities: [{ when: 'onTurnEnd', optional: true, condition: { type: 'compare', left: { who: 'any', zone: 'shield', filter: { faceUp: true } }, op: '>=', right: n(m[1]) },
    effects: [{ type: 'selfAction', action: 'destroy' }, { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { civilization: 'light', race: 'ドラゴン', cardType: 'creature' } }, to: 'battle' }] }] })],
[/^(?:バトルゾーンに)?自分のメタリカが(\d+)体以上あれば、自分の他のメタリカすべてに「ウルトラ・セイバー:マスター・ドラゴン」を与える$/,
  (m) => ({ replacements: [{ event: 'leaveBattle', subject: 'anyOwn', filter: { cardType: 'creature', race: 'マスター・ドラゴン' }, instead: 'destroyOther', byFilter: { cardType: 'creature', race: 'メタリカ', excludeSelf: true }, optional: true,
    condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { cardType: 'creature', race: 'メタリカ' } }, op: '>=', right: n(m[1]) } }] })],
[/^超天フィーバー:(?:バトルゾーンに)?自分のメタリカが(\d+)体以上あれば、このクリーチャーのパワーを\+(\d+)し、「ブロッカー」と「W・ブレイカー」を与え、自分のターンの終わりにアンタップする$/,
  (m) => {
    const condition: Condition = { type: 'compare', left: { who: 'self', zone: 'battle', filter: { cardType: 'creature', race: 'メタリカ' } }, op: '>=', right: n(m[1]) };
    return {
      statics: [
        { type: 'powerMod', amount: n(m[2]), appliesTo: { owner: 'self', onlySelf: true }, condition },
        { type: 'grantKeyword', keywords: { blocker: true, breaker: 2 }, appliesTo: { owner: 'self', onlySelf: true }, condition }],
      abilities: [{ when: 'onTurnEnd', condition, effects: [{ type: 'selfAction', action: 'untap' }] }] };
  }],
[/^マスター・ラビリンス:このクリーチャーが攻撃する時、自分のシールドまたはクリーチャーの数が相手より多ければ、自分の手札をすべて、シールド化してもよい$/,
  () => ({ abilities: [{ when: 'onAttack', optional: true, condition: { type: 'or', conditions: [
    { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '>', right: { who: 'opponent', zone: 'shield' } },
    { type: 'compare', left: { who: 'self', zone: 'battle', filter: { cardType: 'creature' } }, op: '>', right: { who: 'opponent', zone: 'battle', filter: { cardType: 'creature' } } }] },
    effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 'all' }, to: 'shield' }] }] })],
[/^クリーチャーの能力によって、相手がクリーチャーを選ぶ時、このクリーチャーは選べない$/,
  () => ({ keywords: { untargetableByCreatureAbility: true } })],
[/^すべての墓地にあるカードの合計が(\d+)枚以上で、この呪文が自分のシールドゾーンにあれば、この呪文に「S・トリガー」を与える$/,
  (m) => ({ shieldTriggerIf: { type: 'compare', left: { who: 'any', zone: 'graveyard' }, op: '>=', right: n(m[1]) } })],
[/^これが破壊される時、墓地に置くかわりに山札の下に置く$/,
  () => ({ replacements: [{ event: 'destroyed', subject: 'self', instead: 'toDeckBottom' }] })],
[/^相手のターンの終わりに、これを自分の墓地から山札の上に置いてもよい$/,
  () => ({ abilities: [{ when: 'onTurnEnd', who: 'opponent', fromGrave: true, optional: true, effects: [{ type: 'selfAction', action: 'deckTop' }] }] })],
[/^自分のターンのはじめに、このカードを自分のマナゾーンから手札に戻してもよい$/,
  () => ({ abilities: [{ when: 'onTurnStart', who: 'self', fromMana: true, optional: true, effects: [{ type: 'selfAction', action: 'hand' }] }] })],
[/^罠金乱舞:クリーチャーが攻撃する時、それがこのターン最初の攻撃なら、自分の手札から《トラップ》と名前にある呪文を1枚、自分の手札からコストを支払わずに唱えてもよい$/,
  () => {
    const rest = { condition: { type: 'firstAttackThisTurn' } as Condition, effects: [{ type: 'playFromHandFree', filter: { cardType: 'spell', nameIncludes: 'トラップ' } }] as EffectDef[] };
    return { abilities: [{ when: 'onAttack', ...rest }, { when: 'onOtherAttack', who: 'any', ...rest }] };
  }],
[/^相手のクリーチャー1体または相手のシールドを1つ選び、持ち主のマナゾーンに置く$/,
  () => SPELL([{ type: 'chooseOne', options: [
    { label: '相手のクリーチャー', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, to: 'mana' }] },
    { label: '相手のシールド', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 1 }, to: 'mana' }] }] }])],
[/^このクリーチャーが攻撃する時、自分の山札の上から(\d+)枚を表向きにしてもよい。そうしたら、その中のツインパクトカードをすべてマナゾーンに置き、残りを好きな順序で山札の下に置く。こうしてマナゾーンに置いたカード1枚につき、このターン、このクリーチャーのパワーを\+(\d+)する$/,
  (m) => ({ abilities: [{ when: 'onAttack', optional: true, effects: [
    { type: 'lookAtTop', count: n(m[1]), pickCount: n(m[1]), pickAll: true, pickFilter: { twinpact: true }, pickTo: 'mana', restTo: 'deckBottom' },
    { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'powerMod', target: 'self', amount: n(m[2]) }] }] }] })],
// xB の文：textParser がアイコンを外して条件を足すので、xB を除いた本文で照合する
[/^相手は、バトルゾーンまたは手札にある自身のカードを合計(\d+)枚選び、墓地に置く$/,
  (m) => SPELL([{ type: 'move', target: { owner: 'opponent', zone: 'battle', extraZones: ['hand'], element: true, count: n(m[1]), chooser: 'owner' }, to: 'graveyard' }])],
[/^自分の山札の上から(\d+)枚を見る。その中から、火の進化ではないクリーチャーを1体出してもよい。そうしたら、相手のクリーチャーを1体選び、その2体をバトルさせる。残りを好きな順序で山札の下に置く$/,
  (m) => SPELL([{ type: 'lookAtTop', count: n(m[1]), pickCount: 1, pickFilter: { civilization: 'fire', cardType: 'creature', nonEvolution: true }, pickTo: 'battle', restTo: 'deckBottom' },
    { type: 'ifChosen', then: [{ type: 'fight', fighter: 'chosen', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }] }])],
// rp15・rp14
[/^相手の呪文を唱えるコストは(\d+)多くなる$/,
  (m) => ({ statics: [{ type: 'costMod', amount: n(m[1]), appliesTo: { owner: 'opponent', filter: { cardType: 'spell' } } }] })],
[/^自分の手札を1枚、裏向きにして、新しいシールドとしてシールドゾーンに置いてもよい$/,
  () => SPELL([{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true }, to: 'shield' }])],
[/^このクリーチャーがバトルゾーンに出た時または攻撃した時、コスト(\d+)以下のクリーチャーを1体、自分の墓地からバトルゾーンに出す$/,
  (m) => ({ abilities: (['onSummon', 'onAttack'] as const).map((when) => ({ when, effects: [{ type: 'move' as const, target: { owner: 'self' as const, zone: 'graveyard' as const, count: 1, filter: { maxCost: n(m[1]), cardType: 'creature' as const } }, to: 'battle' as const }] })) })],
[/^各ターンの終わりに、このクリーチャーがタップしていた(?:ら|れば)破壊する$/,
  () => ({ abilities: [{ when: 'onTurnEnd', who: 'any', condition: { type: 'selfTapped' }, effects: [{ type: 'selfAction', action: 'destroy' }] }] })],
[/^各ターンの終わりに、このクリーチャーがタップしていれば破壊する$/,
  () => ({ abilities: [{ when: 'onTurnEnd', who: 'any', condition: { type: 'selfTapped' }, effects: [{ type: 'selfAction', action: 'destroy' }] }] })],
[/^ターンの終わりに、このクリーチャーを破壊する$/,
  () => ({ abilities: [{ when: 'onTurnEnd', who: 'any', effects: [{ type: 'selfAction', action: 'destroy' }] }] })],
[/^自分のターンの終わりに、そのターン、このクリーチャーがシールドをブレイクしていれば、手札に戻す$/,
  () => ({ abilities: [{ when: 'onTurnEnd', condition: { type: 'brokeShieldThisTurn' }, effects: [{ type: 'move', target: { owner: 'self', zone: 'battle', count: 1, filter: { selfOnly: true } }, to: 'hand' }] }] })],
[/^自分のマナゾーンに(光|水|闇|火|自然)のカードと(光|水|闇|火|自然)のカードがそれぞれ1枚以上なければ、このクリーチャーは攻撃できない$/,
  (m) => ({ statics: [{ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: not({ type: 'and', conditions: [m[1], m[2]].map((c) => count('self', 'mana', 1, { civilization: CIV_JA[c] })) }) }] })],
[/^このクリーチャーがバトルゾーンに出た時、自分の山札の上から(\d+)枚を裏向きのまま、それぞれ新しいシールドとしてシールドゾーンに置く$/,
  (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'addShieldFromDeck', count: n(m[1]) }] }] })],
[/^このクリーチャーがバトルゾーンに出た時、相手は自身の手札を1枚と、バトルゾーンにある自身のクリーチャーを1体選び、マナゾーンに置く$/,
  () => ({ abilities: [{ when: 'onSummon', effects: (['hand', 'battle'] as const).map((zone): EffectDef => ({ type: 'move', target: { owner: 'opponent', zone, count: 1, chooser: 'owner', ...(zone === 'battle' ? { filter: { cardType: 'creature' as const } } : {}) }, to: 'mana' })) }] })],
// rp16
[/^自分のターンの終わりに、バトルゾーンと墓地に自分のクリーチャーがそれぞれ(\d+)体以上あれば、自分はゲームに勝つ$/,
  (m) => ({ abilities: [{ when: 'onTurnEnd', condition: { type: 'and', conditions: [count('self', 'battle', n(m[1]), { cardType: 'creature' }), count('self', 'graveyard', n(m[1]), { cardType: 'creature' })] }, effects: [{ type: 'winGame' }] }] })],
[/^相手がクリーチャーを選ぶ時、自分の他のクリーチャーがバトルゾーンにあれば、このクリーチャーは選べない$/,
  () => ({ statics: [{ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: count('self', 'battle', 1, { cardType: 'creature', excludeSelf: true }) }] })],
[/^自分のクリーチャーはすべて「スピードアタッカー」を得、アンタップしているクリーチャーを攻撃できる$/,
  () => ({ statics: [{ type: 'grantKeyword', keywords: { speedAttacker: true, attackUntapped: true }, appliesTo: { owner: 'self', filter: { cardType: 'creature' } } }] })],
[/^自分の山札の上から2枚を裏向きのまま、それぞれ新しいシールドとしてシールドゾーンに置く。その後、自分のシールドを1つ手札に加える(?:。その「S・トリガー」を使ってもよい)?$/,
  () => SPELL([{ type: 'addShieldFromDeck', count: 2 }, { type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'hand', shieldTrigger: true }])],
[/^バトルゾーンに自分のクリーチャーが1体もなければ、このクリーチャーの召喚コストを(\d+)少なくする$/,
  (m) => ({ condCost: { amount: n(m[1]), condition: not(count('self', 'battle', 1, { cardType: 'creature' })) } })],
[/^相手のクリーチャーがバトルゾーンに出た時、それが相手がこのターンバトルゾーンに出した1体目のクリーチャーでなければ、自分の山札の上から1枚目をマナゾーンに置いてもよい$/,
  () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', optional: true, condition: { type: 'enteredThisTurn', who: 'opponent', min: 2 }, effects: [{ type: 'addManaFromDeck', count: 1 }] }] })],
[/^自分の(光|水|闇|火|自然)のクリーチャーがバトルゾーンになければ、このクリーチャーは攻撃できない$/,
  (m) => ({ statics: [{ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: not(count('self', 'battle', 1, { civilization: CIV_JA[m[1]], cardType: 'creature' })) }] })],
// rp17
[/^自分のコスト(\d+)以下のクリーチャーはすべて「ブロッカー」を得、自分のターンの終わりにアンタップする$/,
  (m) => ({ statics: [{ type: 'grantKeyword', keywords: { blocker: true }, appliesTo: { owner: 'self', filter: { maxCost: n(m[1]), cardType: 'creature' } } }],
    abilities: [{ when: 'onTurnEnd', effects: [{ type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all', filter: { maxCost: n(m[1]), cardType: 'creature' } } }] }] })],
[/^自分の墓地に(\d+)枚以上カードがあれば、このクリーチャーの召喚コストを(\d+)少なくする$/,
  (m) => ({ condCost: { amount: n(m[2]), condition: cmp('self', 'graveyard', '>=', n(m[1])) } })],
[/^相手のターン中に、相手がコストを支払わずにクリーチャーを出した時、相手はそれを山札の下に置く$/,
  () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', condition: { type: 'and', conditions: [{ type: 'opponentTurn' }, { type: 'subjectEnteredFree' }] }, effects: [{ type: 'move', target: EVENT, to: 'deckBottom' }] }] })],
[/^このクリーチャーを「G・ストライク」能力で相手に見せた時、相手のクリーチャーを1体選(?:ぶ。このターン、そのクリーチャーの|び、このターン、その)パワーを\s*-(\d+)する$/,
  (m) => ({ abilities: [{ when: 'onGStrike', effects: [{ type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, amount: -n(m[1]) }] }] })],
[/^相手が自身のターン中に呪文を唱えた時、相手のクリーチャーを1体選び、持ち主の手札に戻してもよい$/,
  () => ({ abilities: [{ when: 'onSpellCast', who: 'opponent', optional: true, condition: { type: 'opponentTurn' }, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, to: 'hand' }] }] })],
[/^自分のクリーチャーを1体選び、表向きにシールド化する。その後、相手のクリーチャーを1体選び、表向きにシールド化する$/,
  () => SPELL((['self', 'opponent'] as const).map((owner): EffectDef => ({ type: 'move', target: { owner, zone: 'battle', count: 1, filter: { cardType: 'creature' } }, to: 'shield', faceUp: true })))],
[/^このクリーチャーが破壊される時、バトルゾーンに自分のパワー(\d+)以上のクリーチャーがあれば、このクリーチャーを墓地に置くかわりに手札に戻す$/,
  (m) => ({ replacements: [{ event: 'destroyed', subject: 'self', instead: 'toHand', condition: count('self', 'battle', 1, { minPower: n(m[1]), cardType: 'creature' }) }] })],
[/^バトルゾーンに自分のパワー(\d+)以上のクリーチャーがいなければ、このクリーチャーはプレイヤーを攻撃できない$/,
  (m) => ({ statics: [{ type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: not(count('self', 'battle', 1, { minPower: n(m[1]), cardType: 'creature' })) }] })],
// rp18
[/^(?:相手がこのクリーチャーを選んだ|このクリーチャーが相手に選ばれた)時、相手は自分の手札をすべて捨てる$/,
  () => ({ abilities: [{ when: 'onTargeted', effects: [{ type: 'discardRandom', count: 99 }] }] })],
[/^このクリーチャーを「G・ストライク」能力で相手に見せた時、相手のクリーチャーを1体選び、タップする$/,
  () => ({ abilities: [{ when: 'onGStrike', effects: [{ type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }] }] })],
[/^このクリーチャーが攻撃する時、自分の山札の上から1枚目を表向きにシールド化してもよい$/,
  () => ({ abilities: [{ when: 'onAttack', optional: true, effects: [{ type: 'deckTopTo', count: 1, to: 'shield', faceUp: true }] }] })],
[/^相手のターン中に、相手が召喚以外の方法でクリーチャーを出した時、そのクリーチャーを(破壊する|手札に戻してもよい)$/,
  (m) => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', ...(m[1] === '破壊する' ? {} : { optional: true }),
    condition: { type: 'and', conditions: [{ type: 'opponentTurn' }, not({ type: 'entry', summoned: true })] },
    effects: [{ type: 'move', target: EVENT, to: m[1] === '破壊する' ? 'graveyard' : 'hand' }] }] })],
[/^自分のクリーチャー1体と相手のクリーチャーを1体選ぶ。その2体をバトルさせる$/,
  () => SPELL([{ type: 'fightPair', target: { owner: 'any', zone: 'battle', count: 2, filter: { cardType: 'creature' } }, eachSide: true }])],
[/^自分のマナゾーンにすべての文明が揃っていれば、さらにもう1枚、自分の山札の上からマナゾーンに置く$/,
  () => SPELL([{ type: 'conditional', condition: { type: 'civsInBattle', min: 5, manaOf: 'self' }, then: [{ type: 'addManaFromDeck', count: 1 }] }])],
[/^このカードが離れた時、自分のクリーチャーをすべてアンタップし、このターンそれらに「スピードアタッカー」を与える$/,
  () => ({ abilities: [{ when: 'onLeave', effects: [
    { type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all', filter: { cardType: 'creature' } } },
    { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all', filter: { cardType: 'creature' } }, keywords: { speedAttacker: true } }] }] })],
// rp19
[/^このクリーチャーが出た時、コストが異なるクリーチャーを好きな数、自分の墓地から手札に戻す$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 99, upTo: true, distinctCost: true, filter: { cardType: 'creature' } }, to: 'hand' }] }] })],
[/^自分が手札を捨てる時、墓地に置くかわりにマナゾーンに置いてもよい$/,
  () => ({ replacements: [{ event: 'loseFromHand', subject: 'anyOwn', instead: 'toMana', optional: true }] })],
[/^相手のクリーチャーを1体選び、表向きにシールド化する$/,
  () => SPELL([{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, to: 'shield', faceUp: true }])],
[/^自分のターンの終わりに、このターン中に破壊された自分の(.+?)をすべて、墓地から出す$/,
  (m) => ({ abilities: [{ when: 'onTurnEnd', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', filter: { destroyedThisTurn: true, race: m[1], cardType: 'creature' } }, to: 'battle' }] }] })],
[/^このクリーチャーが出た時、自分と相手のクリーチャーを1体ずつ選び、その2体をバトルさせる$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'fightPair', target: { owner: 'any', zone: 'battle', count: 2, filter: { cardType: 'creature' } }, eachSide: true }] }] })],
[/^クリーチャーを2体選び、バトルさせる$/,
  () => SPELL([{ type: 'fightPair', target: { owner: 'any', zone: 'battle', count: 2, filter: { cardType: 'creature' } } }])],
[/^このクリーチャーが出た時、自分の山札の上から4枚を表向きにする。その中から(光|水|闇|火|自然)、(光|水|闇|火|自然)、(光|水|闇|火|自然)のカードを1枚ずつ手札に加える。残りを好きな順序で山札の下に置く$/,
  (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 4, pickCount: 1, pickFilter: { civilization: CIV_JA[m[1]] }, pickTo: 'hand', mustPick: true, more: [m[2], m[3]].map((c) => ({ pickCount: 1, pickFilter: { civilization: CIV_JA[c] }, pickTo: 'hand' as const, mustPick: true })), restTo: 'deckBottom' }] }] })],
[/^相手が、自身のマナゾーンのカードの枚数よりコストが大きいクリーチャーを出した時、相手はそのクリーチャーを山札の下に置く$/,
  () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', filter: { costAboveOwnerMana: true }, effects: [{ type: 'move', target: EVENT, to: 'deckBottom' }] }] })],
[/^このクリーチャーを自分の墓地またはマナゾーンから召喚してもよい$/,
  () => ({ summonFrom: { zones: ['graveyard', 'mana'] } })],
[/^このクリーチャーが出た時、自分の山札の上から3枚を見てもよい。そうしたら、その中から1枚を墓地に置き、残りをマナゾーンに置く$/,
  () => ({ abilities: [{ when: 'onSummon', optional: true, effects: [{ type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickTo: 'graveyard', restTo: 'mana' }] }] })],
// 22rp1
[/^このクリーチャーが攻撃する時、(相手の、コスト\d+以下のクリーチャー1体またはタマシードを1枚選ぶ。相手はそれをマナゾーンに置く)$/, (m) => {
  const effects = officialSentence(m[1]);
  return effects && { abilities: [{ when: 'onAttack', effects }] };
}],
// 「または」を含む呪文の1文は、行全体で読む
[/^(?:相手の、?)?コスト\d+以下のクリーチャー1体またはタマシードを1枚(?:選ぶ。相手はそれをマナゾーンに置く|、(?:自分の手札から出す|シールド化する|持ち主の手札に戻す))$/, (m) => {
  const effects = officialSentence(m[0]);
  return effects && SPELL(effects);
}],
[/^このタマシードまたは、名前に《(.+?)》とある自分の他のタマシードが出た時、(.+)$/, (m) => {
  const p = parseAbilityText('このクリーチャーが出た時、' + m[2] + '。', 'creature');
  if (p.manualLines.length || p.abilities.length !== 1) return null;
  const { effects, optional } = p.abilities[0];
  const rest = { effects, ...(optional ? { optional } : {}) };
  return { abilities: [{ when: 'onSummon', ...rest }, { when: 'onOtherSummon', who: 'self', filter: { cardType: 'tamaseed', nameIncludes: m[1] }, ...rest }] };
}],
[/^自分のマナゾーンにカードが(\d+)枚以上あれば、このクリーチャーを\s*\[ff(\d+)\]支払って召喚してもよい。そうしたら、このターンの終わりにこのクリーチャーを破壊し、(?:その後、)?カードを1枚引く$/,
  (m) => ({ altPlays: [{ name: '軽減召喚', cost: n(m[2]), condition: cmp('self', 'mana', '>=', n(m[1])), endOfTurn: 'destroyDraw' }] })],
// 22rp2
[/^このクリーチャーが出た時、自分の手札が4枚以下なら、5枚になるようカードを引く$/,
  () => ({ abilities: [{ when: 'onSummon', effects: Array.from({ length: 5 }, (): EffectDef => ({ type: 'conditional', condition: cmp('self', 'hand', '<=', 4), then: [{ type: 'draw', count: 1 }] })) }] })],
[/^相手のターンのはじめに、自分のシールドが相手よりも多ければ、相手のクリーチャーを2体選んでタップする$/,
  () => ({ abilities: [{ when: 'onTurnStart', who: 'opponent', condition: { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '>', right: { who: 'opponent', zone: 'shield' } }, effects: [{ type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 2 } }] }] })],
[/^自分の手札を捨てた時、このクリーチャーが自分の墓地にあれば、手札に戻してもよい$/,
  () => ({ abilities: [{ when: 'onDiscard', who: 'self', fromGrave: true, optional: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } }, to: 'hand' }] }] })],
[/^各ターンの終わりに、そのターン中に破壊されたドラゴンを1体、自分の墓地から手札に戻してもよい$/,
  () => ({ abilities: [{ when: 'onTurnEnd', who: 'any', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { destroyedThisTurn: true, race: 'ドラゴン', cardType: 'creature' } }, to: 'hand' }] }] })],
[/^相手のターンの終わりに、そのターン、クリーチャーが1体も攻撃していなければ、カードを1枚引いてもよい$/,
  () => ({ abilities: [{ when: 'onTurnEnd', who: 'opponent', optional: true, condition: { type: 'compare', left: { who: 'opponent', zone: 'battle', attacksThisTurn: true }, op: '==', right: 0 }, effects: [{ type: 'draw', count: 1 }] }] })],
[/^このターン中に自分のクリーチャーが1体でも離れていたら、カードを1枚引いてもよい$/,
  () => SPELL([{ type: 'conditional', condition: { type: 'leftBattleThisTurn', who: 'self', min: 1 }, then: [{ type: 'optional', effects: [{ type: 'draw', count: 1 }] }] }])],
[/^自分のクリーチャーが離れる時、かわりにタップしてマナゾーンに置いてもよい。この能力は、各ターン1度しか使えない$/,
  () => ({ replacements: [{ event: 'leaveBattle', subject: 'anyOwn', filter: { cardType: 'creature' }, instead: 'toMana', tapped: true, optional: true, oncePerTurn: true }] })],
[/^自分のクリーチャーまたはタマシードが破壊される時、墓地に置くかわりにシールド化してもよい。この能力は各ターン1度しか使えない$/,
  () => ({ replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'tamaseed' }] }, instead: 'toShield', optional: true, oncePerTurn: true }] })],
[/^このクリーチャーが出た時、クリーチャーを2体選ぶ。この2体をバトルさせる$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'fightPair', target: { owner: 'any', zone: 'battle', count: 2, filter: { cardType: 'creature' } } }] }] })],
[/^(?:シビルカウント\d+[:：])?(自分の.+?タマシードが合計\d+つ以上あれば)、この呪文をコストを支払わずに唱えてもよい$/, (m) => {
  const c = officialCondition(m[1] + '、x');
  return c ? { altPlays: [{ name: 'シビルカウント', cost: 0, civilizations: [], condition: c.condition }] } : null;
}],
[/^(?:シビルカウント\d+[:：])?(自分の.+?タマシードが合計\d+つ以上あれば)、このクリーチャーを召喚するコストは(\d+)少なくなる$/, (m) => {
  const c = officialCondition(m[1] + '、x');
  return c ? { condCost: { amount: n(m[2]), condition: c.condition } } : null;
}],
[/^自分のタマシードを使うコストを(\d+)少なくする。ただし、コストは0以下にはならない$/,
  (m) => ({ statics: [{ type: 'costMod', amount: -n(m[1]), minCost: 1, appliesTo: { owner: 'self', filter: { cardType: 'tamaseed' } } }] })],
[/^相手の呪文またはクリーチャーではないタマシードを使うコストを(\d+)多くする$/,
  (m) => ({ statics: [{ type: 'costMod', amount: n(m[1]), appliesTo: { owner: 'opponent', filter: { anyOf: [{ cardType: 'spell' }, { cardType: 'tamaseed' }] } } }] })],
[/^光以外の呪文を唱えるコストは(\d+)多くなる$/,
  (m) => ({ statics: [{ type: 'costMod', amount: n(m[1]), appliesTo: { owner: 'any', filter: { cardType: 'spell', not: { civilization: 'light' } } } }] })],
[/^自分のターンの終わりに、自分のシールドが相手よりも少なければ、自分の山札の上から1枚目をシールド化してもよい$/,
  () => ({ abilities: [{ when: 'onTurnEnd', optional: true, condition: { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '<', right: { who: 'opponent', zone: 'shield' } }, effects: [{ type: 'addShieldFromDeck', count: 1 }] }] })],
// 22ex1
[/^自分の他の、名前に《(.+?)》とあるエグザイル・クリーチャーは出せない$/,
  (m) => ({ statics: [{ type: 'cannotEnter', who: 'self', filter: { nameIncludes: m[1], typeLabelIncludes: 'エグザイル' } }] })],
[/^このターン、次に召喚する自然のパワー12000以上のクリーチャーのコストを最大8少なくしてもよい。ただし、コストは0以下にはならない$/,
  () => SPELL([{ type: 'nextSummonDiscount', amount: 8, min: 1, filter: { civilization: 'nature', minPower: 12000, cardType: 'creature' } }])],
[/^このクリーチャーが出た時、自分の手札を好きな枚数、表向きにシールド化する$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 99, upTo: true }, to: 'shield', faceUp: true }] }] })],
[/^コスト2以下のサイキック・クリーチャー1体、または、コスト4以下の、?(光|水|闇|火|自然)または(光|水|闇|火|自然)のサイキック・クリーチャーを1体、自分の超次元ゾーンから出す$/,
  (m) => {
    const out = (label: string, filter: CardFilter) => ({ label, effects: [{ type: 'move' as const, target: { owner: 'self' as const, zone: 'hyperspatial' as const, count: 1, filter }, to: 'battle' as const }] });
    return SPELL([{ type: 'chooseOne', options: [
      out('コスト2以下を1体', { maxCost: 2, typeLabelIncludes: 'サイキック' }),
      out('コスト4以下の' + m[1] + 'か' + m[2] + 'を1体', { maxCost: 4, typeLabelIncludes: 'サイキック', civilizations: [CIV_JA[m[1]], CIV_JA[m[2]]] })] }]);
  }],
[/^このクリーチャーが出た時、自分の手札または超次元ゾーンにあるクロスギアを1枚出してもよい$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'chooseOne', options: (['hand', 'hyperspatial'] as const).map((zone) => ({
    label: zone === 'hand' ? '手札から' : '超次元ゾーンから',
    effects: [{ type: 'move' as const, target: { owner: 'self' as const, zone, count: 1, upTo: true, filter: { typeLabelIncludes: 'クロスギア' } }, to: 'battle' as const }] })) }] }] })],
[/^自分の山札の上から9枚を見る。その中からコスト9のカードを1枚、手札に加えてもよい。残りをシャッフルし、山札の下に置く$/,
  () => SPELL([{ type: 'lookAtTop', count: 9, pickCount: 1, pickFilter: { minCost: 9, maxCost: 9 }, pickTo: 'hand', restTo: 'deckBottom' }])],
[/^自分の山札の上から5枚を見る。その中から、コスト3以下のクリーチャーを2体まで出す。残りを好きな順番で山札の下に置く$/,
  () => SPELL([{ type: 'lookAtTop', count: 5, pickCount: 2, pickFilter: { maxCost: 3, cardType: 'creature' }, pickTo: 'battle', restTo: 'deckBottom' }])],
[/^このクリーチャーが攻撃する時、自分の山札の上から3枚を見てもよい。そうしたら、そのうちの1枚を自分の手札に加え、残りを墓地に置く$/,
  () => ({ abilities: [{ when: 'onAttack', optional: true, effects: [{ type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickTo: 'hand', restTo: 'graveyard' }] }] })],
[/^自分のターンの終わりに、このクリーチャーがタップしていて、自分の手札が(\d+)枚以上あれば、自分はゲームに勝つ$/,
  (m) => ({ abilities: [{ when: 'onTurnEnd', condition: { type: 'and', conditions: [{ type: 'selfTapped' }, count('self', 'hand', n(m[1]))] }, effects: [{ type: 'winGame' }] }] })],
[/^自分のドラゴンが破壊される時、墓地に置くかわりに自分の手札に戻す$/,
  () => ({ replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: { race: 'ドラゴン', cardType: 'creature' }, instead: 'toHand' }] })],
// S06 アポロデス
[/^(?:相手がこのクリーチャーを選んだ|このクリーチャーが相手に選ばれた)時、相手のシールドを2つ選び、相手はそれを墓地に置く$/,
  () => ({ abilities: [{ when: 'onTargeted', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 2 }, to: 'graveyard' }] }] })],
// S12 ヴィルジャベリン（3か所を順に選んで置く。本来の「同時」ではない）
[/^このクリーチャーが出た時、相手のカードをバトルゾーンから1枚、マナゾーンから1枚、さらに相手の手札から見ないで1枚、?選ぶ。相手はそれらを自身の墓地に置く$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [
    { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true }, to: 'graveyard' },
    { type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1 }, to: 'graveyard' },
    { type: 'discardRandom', count: 1 }] }] })],
[/^自分のターンの終わりに、プレイヤーを1人選ぶ。そのプレイヤーはカードを2枚引く$/,
  () => ({ abilities: [{ when: 'onTurnEnd', effects: [{ type: 'chooseOne', options: [
    { label: '自分が2枚引く', effects: [{ type: 'draw', count: 2 }] },
    { label: '相手が2枚引く', effects: [{ type: 'draw', count: 2, who: 'opponent' }] }] }] }] })],
// S14 ヴィルヘルム
[/^相手のカードがどこからでも墓地(?:へ|に)置かれた時、自分の山札の上から1枚目をマナゾーンに置いてもよい$/,
  () => ({ abilities: [{ when: 'onGravePut', who: 'opponent', optional: true, effects: [{ type: 'addManaFromDeck', count: 1 }] }] })],
// S15 ロマティックダム
[/^「EXライフ」シールドが自分のシールドゾーンを離れた時、このクリーチャーの下にあるカードを1枚、?墓地に置く。それが進化ではないクリーチャーなら、自分の墓地から出す$/,
  () => ({ abilities: [{ when: 'onShieldLeft', who: 'self', exShieldOnly: true, effects: [
    { type: 'discardUnder', count: 1 },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: { cardType: 'creature', nonEvolution: true } }, then: [
      { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'chosen' }, to: 'battle' }] }] }] })],
// 007 グランド・アルカディアス
[/^このクリーチャーが攻撃する時、または、?相手のターンのはじめに、相手のクリーチャーを1体選んでもよい。そうしたら、(?:そのターン|このターン)、そのクリーチャーの能力を無視する$/,
  () => {
    const effects: EffectDef[] = [
      { type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } },
      { type: 'ifChosen', then: [{ type: 'turnStatic', static: { type: 'ignoreAbilities', who: 'opponent', chosenOnly: true } }] }];
    return { abilities: [{ when: 'onAttack', effects }, { when: 'onTurnStart', who: 'opponent', effects }] };
  }],
// 011 パーフェクト・ワールド（1つ目で出なければ墓地に残るので2つ目で手札へ。手札・山札へ行った場合は両方不発）
[/^カードが自分のシールドゾーンから墓地に置かれた時、それが(?:自分のマナゾーンの枚数以下のコストを持つ|【自分マナゾーン枚数以下】の)ディスタスまたはディスペクターなら、出す。そうでなければ、手札に加える$/,
  () => ({ abilities: [{ when: 'onShieldLeft', who: 'self', effects: [
    { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, ref: 'event', filter: { races: ['ディスタス', 'ディスペクター'], maxCostCount: { who: 'self', zone: 'mana' } } }, to: 'battle' },
    { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, ref: 'event' }, to: 'hand' }] }] })],
// 012 ジュラ=デッドマン（攻撃必須＋クリーチャー攻撃不可で「自分を攻撃」を表す）
[/^相手のターンのはじめに、相手のクリーチャーを1体選ぶ。このターン、そのクリーチャーは可能なら自分を攻撃する$/,
  () => ({ abilities: [{ when: 'onTurnStart', who: 'opponent', effects: [
    { type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
    { type: 'grantKeyword', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { mustAttack: true, cannotAttackCreatures: true } }] }] })],
// 015 トリノ・アトム（選ばなければ残り＝そのカードがマナへ）
[/^自分のターンのはじめに、自分の山札の上から1枚目を表向きにする。そのカードのコストが、?自分のマナゾーンの枚数以下なら、コストを支払わずに使ってもよい。そのカードのコストが自分のマナゾーンの枚数より大きい場合、または、?使わない場合、そのカードをマナゾーンに置く$/,
  () => ({ abilities: [{ when: 'onTurnStart', effects: [
    { type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: { maxCostCount: { who: 'self', zone: 'mana' } }, pickTo: 'none', restTo: 'mana' },
    { type: 'playFree', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen', anyZone: true } }] }] })],
// 022 ヨミとイズモの計画
[/^クリーチャー1体、自分の墓地から出してもよい。その後、それにリンクできる好きな数のゴッドを、自分の墓地からリンクして出してもよい$/,
  () => ({ abilities: [{ when: 'onCast', effects: [
    { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { cardType: 'creature' } }, to: 'battle' },
    { type: 'ifChosen', then: [{ type: 'linkGods', zone: 'graveyard', max: 99, toChosen: true }] }] }] })],
// 026 ダーク・鎌・ルピア
[/^各ターンに一度、自分の墓地からドラゴンを1体召喚してもよい$/,
  () => ({ statics: [{ type: 'summonFromZone', zone: 'graveyard', oncePerTurn: true, filter: { cardType: 'creature', race: 'ドラゴン' }, duringTurn: 'self' }] })],
// 027 キラー・ザ・キルの黒像
[/^このタマシードが出た時、相手のクリーチャー1体またはタマシードを1枚、?破壊する$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } } }] }] })],
// 029 百鬼の邪王門（refPick は lastChosen=墓地に置いた4枚を保つので、その中で場に出た1体が fighter になる）
[/^自分の山札の上から4枚を墓地に置く。(?:こうして墓地に置いたカードの中から|その中から)、闇または火のコスト6以下の進化ではないクリーチャーを1体選び、出す。(?:その後、)?相手のクリーチャーを1体選んでもよい。その2体をバトルさせる$/,
  () => ({ abilities: [{ when: 'onCast', effects: [
    { type: 'deckTopTo', count: 4, to: 'graveyard' },
    { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, ref: 'chosen', refPick: true, filter: { cardType: 'creature', nonEvolution: true, maxCost: 6, anyOf: [{ civilization: 'darkness' }, { civilization: 'fire' }] } }, to: 'battle' },
    { type: 'fight', fighter: 'chosen', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } }] }] })],
// 034 Disジルコン
[/^このクリーチャーを、自分のマナゾーンまたは墓地から召喚してもよい$/, () => ({ summonFrom: { zones: ['mana', 'graveyard'] } })],
// 035 天災秘伝デッド・ディザスター
[/^(?:バトルゾーンにある)?相手のカードを1枚選び、相手の手札を1枚見ないで選ぶ。相手はそれらを墓地に置く$/,
  () => ({ abilities: [{ when: 'onCast', effects: [
    { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true }, to: 'graveyard' },
    { type: 'discardRandom', count: 1 }] }] })],
// 039 ドレッド・ブラッド（ifChosen の n は閾値ではないので、2体いるかは先に判定）
[/^自分のターンのはじめに、このクリーチャーが自分の墓地にあれば、自分のクリーチャーを2体破壊してもよい。そうしたら、このクリーチャーを自分の墓地から出す$/,
  () => ({ abilities: [{ when: 'onTurnStart', fromGrave: true, condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { cardType: 'creature' } }, op: '>=', right: 2 }, effects: [
    { type: 'optional', effects: [
      { type: 'destroy', target: { owner: 'self', zone: 'battle', count: 2, filter: { cardType: 'creature' } } },
      { type: 'putSelfIntoBattle' }] }] }] })],
// 056 闇鍋男
[/^このクリーチャーと同じ種族を1つでも持つ自分のクリーチャー1体につき、このクリーチャーの召喚コストを1少なくする。ただし、コストは0以下にはならない$/,
  () => ({ selfCost: { amount: 1, per: { who: 'self', zone: 'battle', filter: { cardType: 'creature', raceOfSource: true } }, unit: 1, min: 1 } })],
// 068 ギガゲドー
[/^このクリーチャーは、?プレイヤーを攻撃できない$/, () => ({ keywords: { cannotAttackPlayers: true } })],
// 069 ダックス奮闘（呪文側）
[/^自分のクリーチャーを1体選ぶ[、。]次の自分のターンのはじめまで、そのクリーチャーは攻撃されず、相手に選ばれない$/,
  () => ({ abilities: [{ when: 'onCast', effects: [
    { type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
    { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { cannotBeAttacked: true, untargetable: true }, untilNextTurn: true }] }] })],
// ラゼル＝ズバイラル（自分が2つ＝6通りから1つ、その中から相手が1つ）
[/^このクリーチャーが出た時、またはタップした時、もしくは離れた時、自分は次の中から2つ選び、その後、相手は選ばれた2つのうちの1つを選び、自分がそれを使う▶(相手は自身の手札をすべて捨てる)▶(相手は自身のクリーチャーをすべて破壊する)▶(次の相手のターンのはじめに、相手は自身のマナゾーンのカードを3枚までしかアンタップできない)▶(相手のシールドを2つブレイクする)$/,
  (m) => {
    const opts = [1, 2, 3, 4].map((i) => ({ label: m[i], effects: i === 3
      ? [{ type: 'turnStatic', static: { type: 'manaUntapLimit', who: 'opponent', max: 3 }, untilNextTurn: true, onlyOpponentTurn: true }] as EffectDef[]
      : body(m[i])?.effects }));
    if (opts.some((o) => !o.effects)) return null;
    const pairs = opts.flatMap((a, i) => opts.slice(i + 1).map((b) => ({ label: `${a.label}／${b.label}`,
      effects: [{ type: 'chooseOne', chooser: 'opponent', options: [a, b].map((o) => ({ label: o.label, effects: o.effects! })) }] as EffectDef[] })));
    const effects: EffectDef[] = [{ type: 'chooseOne', options: pairs }];
    return { abilities: (['onSummon', 'onTap', 'onLeave'] as const).map((when) => ({ when, effects })) };
  }],
// D-Jealousy-灰撫
[/^このクリーチャーが攻撃する時、自分のクリーチャー1体の呪文側を、バトルゾーンに置いたままコストを支払わずに唱えてもよい$/,
  () => ({ abilities: [{ when: 'onAttack', optional: true, effects: [{ type: 'castOwnTwin', target: { owner: 'self', zone: 'battle', count: 1, filter: { twinpact: true } } }] }] })],
// 極輪の妖精
[/^このクリーチャーが攻撃する時、次のうちいずれか1つを選ぶ▶自分のクリーチャーを1体選び、このターン、そのパワーを2倍にし、「パワード・ブレイカー」を与える▶(自分の山札の上から1枚目をマナゾーンに置く)▶(コスト3以下のクリーチャーを1体、自分のマナゾーンから出す)$/,
  (m) => {
    const double = officialSentence('このターン、そのクリーチャーのパワーを2倍にし、「パワード・ブレイカー」を与える');
    const mana = body(m[1]); const put = body(m[2]);
    if (!double || !mana || !put) return null;
    return { abilities: [{ when: 'onAttack', effects: [{ type: 'chooseOne', options: [
      { label: 'パワー2倍', effects: [{ type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }, ...double] },
      { label: m[1], effects: mana.effects }, { label: m[2], effects: put.effects }] }] }] };
  }],
// 20thSP じーさん（「孫」はゲーム上に存在しないので何もしない）
[/^自分の孫がゲームに負ける時、かわりにこのクリーチャーを破壊する$/, () => ({})],
// T・T・T
[/^次のうちいずれか1つを選ぶ▶相手のクリーチャーを3体まで選んでタップする▶カードを3枚引く▶このターン、次に召喚する自分のクリーチャーのコストを最大3少なくする。ただし、コストは0以下にはならない。そのクリーチャーが出た時、このターン、そのクリーチャーに「スピードアタッカー」を与える$/,
  () => ({ abilities: [{ when: 'onCast', effects: [{ type: 'chooseOne', options: [
    { label: '3体までタップ', effects: [{ type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 3, upTo: true, filter: { cardType: 'creature' } } }] },
    { label: '3枚引く', effects: [{ type: 'draw', count: 3 }] },
    { label: '次の召喚コスト-3', effects: [{ type: 'nextSummonDiscount', amount: 3, min: 1, grant: { speedAttacker: true } }] }] }] }] })],
// グ:ルナグーシ
[/^このクリーチャーが出た時または自分のターンのはじめに、自分の墓地のカードが4枚以下なら、5枚になるよう、自分の山札の上から墓地にカードを置いてもよい$/,
  () => {
    // 枚数の式がないので、墓地 k 枚（0〜4）ごとに分ける。上の枝で枚数が増えても下の枝に入らないよう多い順に並べる
    const effects: EffectDef[] = [4, 3, 2, 1, 0].map((k) => ({ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'graveyard' }, op: '==', right: k }, then: [{ type: 'deckTopTo', count: 5 - k, to: 'graveyard' }] }));
    return { abilities: [{ when: 'onSummon', optional: true, effects }, { when: 'onTurnStart', who: 'self', optional: true, effects }] };
  }],
// クック・轟・ブルッチ（非クリーチャーのアーマードには効かない）
[/^このクリーチャーが出た時、このターン次に使うアーマードのコストを6少なくする。ただし、?コストは0以下にはならない$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'nextSummonDiscount', amount: 6, min: 1, filter: { race: 'アーマード' } }] }] })],
// タイダル＆バーン
[/^プレイヤーが呪文を唱えた時、次のうちいずれか1つを選ぶ▶カードを1枚引く▶相手のシールドを1つブレイクする$/,
  () => ({ abilities: [{ when: 'onSpellCast', who: 'any', effects: [{ type: 'chooseOne', options: [
    { label: '1枚引く', effects: [{ type: 'draw', count: 1 }] },
    { label: 'ブレイク', effects: [{ type: 'breakShields', count: 1 }] }] }] }] })],
// 柳生・ドラゴン
[/^自分の《ボルメテウス・武者・ドラゴン》または名前に《NEX》とあるドラゴンがあれば、このクリーチャー以外の自分のドラゴンはすべて「パワーアタッカー\+4000」を得、シールドをさらに1つブレイクする$/,
  () => statics({ type: 'grantKeyword', keywords: { powerAttacker: 4000, extraBreak: 1 }, appliesTo: { owner: 'self', excludeSelf: true, filter: { race: 'ドラゴン' } },
    condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { anyOf: [{ nameEquals: 'ボルメテウス・武者・ドラゴン' }, { nameIncludes: 'NEX', race: 'ドラゴン' }] } }, op: '>=', right: 1 } })],
// 星姫械 リゲート
[/^このクリーチャーが出た時、バトルゾーンのメカを3つタップしてもよい。そうしたら、メカ・メクレイド8する$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'conditional', condition: { type: 'compare', left: { who: 'any', zone: 'battle', filter: { race: 'メカ', untapped: true } }, op: '>=', right: 3 }, then: [{ type: 'optional', effects: [
    { type: 'tap', target: { owner: 'any', zone: 'battle', count: 3, filter: { race: 'メカ', untapped: true } } },
    { type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: { race: 'メカ', maxCost: 8 }, pickTo: 'none', restTo: 'deckBottom', mekuraid: true },
    { type: 'playFree', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen', anyZone: true } },
    { type: 'mekuraidDone' }] }] }] }] })],
// ヴァイナル＝ヴィランド（「どこからでも」は言い換えで消える）
[/^このカードが(?:どこからでも)?墓地に置かれた時、自分のアビスがあれば、自分の山札の上から1枚目を墓地に置いてもよい$/,
  () => ({ abilities: [{ when: 'onSelfMoved', movedTo: 'graveyard', optional: true, condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { race: 'アビス' } }, op: '>=', right: 1 }, effects: [{ type: 'deckTopTo', count: 1, to: 'graveyard' }] }] })],
[/^(?:その後、)?相手のマナゾーンから進化ではないクリーチャーを1体選び、相手はそれを出す$/,
  () => [{ type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1, filter: { cardType: 'creature', nonEvolution: true } }, to: 'battle' }]],
[/^(?:その後、)?バトルゾーンから自分と相手のクリーチャーを1体ずつ選び、持ち主のマナゾーンに置く$/,
  () => [
    { type: 'move', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, to: 'mana' },
    { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, to: 'mana' }]],
// 直前の「山札の上から2枚を墓地に置く」(deckTopTo は lastChosen を残す)
[/^こうして置いたカードが2枚ともアビスなら、アビスを1枚、自分の墓地から手札に戻してもよい$/,
  () => [{ type: 'conditional', condition: { type: 'chosenMatches', filter: { race: 'アビス' } }, then: [
    { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { race: 'アビス' } }, to: 'hand' }] }]],

// シキソクゼック（2行目）
[/^自分のシールドが10(?:つ)?以上(?:あれば|なら)、自分のメカはすべてのバトルに勝ち、相手に選ばれない$/,
  () => ({ statics: [{ type: 'grantKeyword', keywords: { winsAllBattles: true, untargetable: true }, appliesTo: { owner: 'self', filter: { race: 'メカ' } },
    condition: { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '>=', right: 10 } }] })],
// アンブレラ＝イザベラ
[/^このクリーチャーが出た時または攻撃する時、次の中から1回選ぶ▶相手のエレメントを1つ選び、破壊する。その後、そのエレメントのコストと同じ枚数のカードを自分の山札の上から墓地に置いてもよい▶自分の墓地にあるカードを13枚、シャッフルして山札の下に置いてもよい。そうしたら、相手は手札とバトルゾーンから自身のカードを13枚選び、シャッフルして山札の下に置く$/,
  () => {
    const effects: EffectDef[] = [{ type: 'chooseOne', options: [
      { label: 'エレメントを破壊', effects: [
        { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, element: true } },
        { type: 'optional', effects: [{ type: 'deckTopTo', count: 0, chosenCost: true, to: 'graveyard' }] }] },
      { label: '墓地13枚を山札の下へ', effects: [{ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'graveyard' }, op: '>=', right: 13 }, then: [
        { type: 'optional', effects: [
          { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 13 }, to: 'deckBottom', shuffled: true },
          { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', extraZones: ['hand'], count: 13, chooser: 'owner', allCards: true }, to: 'deckBottom', shuffled: true }] }] }] }] }] }];
    return { abilities: [{ when: 'onSummon', effects }, { when: 'onAttack', effects }] };
  }],
// 「敬虔なる警官」
[/^このクリーチャーが表向きで自分のシールドゾーンに置かれた時、相手のコスト2以下のクリーチャーを1体選び、持ち主の手札に戻す。次の相手のターン中、相手はコスト2以下のクリーチャーを召喚できない$/,
  () => ({ abilities: [{ when: 'onSelfMoved', movedTo: 'shield', faceUp: true, effects: [
    { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', maxCost: 2 } }, to: 'hand' },
    { type: 'turnStatic', static: { type: 'cannotSummon', who: 'opponent', filter: { maxCost: 2 } }, untilNextTurn: true, onlyOpponentTurn: true }] }] })],
// ミントジュバ（呪文側）
[/^自分のクリーチャー1体につき、次の中から1回選ぶ▶相手のクリーチャーを1体選び、タップする▶カードを1枚引く$/,
  () => ({ abilities: [{ when: 'onCast', effects: [{ type: 'repeat', per: { who: 'self', zone: 'battle' }, unit: 1, effects: [{ type: 'chooseOne', options: [
    { label: 'タップ', effects: [{ type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }] },
    { label: '1枚引く', effects: [{ type: 'draw', count: 1 }] }] }] }] }] })],
// エルナリク
[/^各ターンの終わりに、このターン自分のシールドゾーンにカードが2枚以上置かれていたら、メカ・メクレイド8する$/,
  () => ({ abilities: [{ when: 'onTurnEnd', who: 'any', condition: { type: 'shieldAddedThisTurn', who: 'self', min: 2 }, effects: [
    { type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: { race: 'メカ', maxCost: 8 }, pickTo: 'none', restTo: 'deckBottom', mekuraid: true },
    { type: 'playFree', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen', anyZone: true } },
    { type: 'mekuraidDone' }] }] })],
// 推出の超人（同時に2枚以上置くと3枚目扱いになり誘発しない可能性。要テスト）
[/^各ターン2枚目のカードを自分のマナゾーンに置いた時、ジャイアント・メクレイド5する$/,
  () => ({ abilities: [{ when: 'onManaPut', condition: { type: 'and', conditions: [{ type: 'manaPutThisTurn', min: 2 }, { type: 'not', condition: { type: 'manaPutThisTurn', min: 3 } }] }, effects: [
    { type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: { race: 'ジャイアント', maxCost: 5 }, pickTo: 'none', restTo: 'deckBottom', mekuraid: true },
    { type: 'playFree', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen', anyZone: true } },
    { type: 'mekuraidDone' }] }] })],
// 罰打の妖精
[/^相手の、このターン2体目以降のクリーチャーが出た時、このクリーチャーをマナゾーンに置いてもよい。そうしたら、相手のそのクリーチャーを持ち主のマナゾーンに置く$/,
  () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', condition: { type: 'enteredThisTurn', who: 'opponent', min: 2 }, optional: true, effects: [
    { type: 'move', target: { owner: 'self', zone: 'battle', count: 1, filter: { selfOnly: true } }, to: 'mana' },
    { type: 'move', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'event' }, to: 'mana' }] }] })],
// ゲンジ・天・パワッチ（呪文側。言い換え後は「それ以外なら」「1枚を見る」）
[/^自分のファイアー・バードがあれば、自分の山札の上から4枚を見る。それ以外なら自分の山札の上から1枚を見る。その中からアーマードを1枚、手札に加えてもよい。残りを好きな順序で山札の下に置く$/,
  () => {
    const look = (count: number): EffectDef => ({ type: 'lookAtTop', count, pickCount: 1, pickFilter: { race: 'アーマード' }, pickTo: 'hand', restTo: 'deckBottom' });
    return { abilities: [{ when: 'onCast', effects: [{ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { race: 'ファイアー・バード' } }, op: '>=', right: 1 }, then: [look(4)], else: [look(1)] }] }] };
  }],
// 33 マロク（既存の dm26sd1-r008 は「出したら」。同じ定義を「出したなら」でも引く）
[/^自分のターンのはじめに、このクリーチャーにクロスギアがクロスされていれば、サムライ・メクレイド5する。こうしてクロスギアを出したなら、それを自分のクリーチャー1体にコストを支払わずにクロスしてもよい$/,
  () => ({ abilities: [{ when: 'onTurnStart', condition: { type: 'crossed' }, effects: [
    { type: 'lookAtTop', count: 3, mekuraid: true, pickCount: 1, pickFilter: { maxCost: 5, race: 'サムライ' }, pickTo: 'battle', restTo: 'deckBottom' },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: { typeLabelIncludes: 'クロスギア' } }, then: [{ type: 'optional', effects: [{ type: 'attachGear', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, to: 'choose' }] }] },
    { type: 'mekuraidDone' }] }] })],
// 34 アリス（1枚ずつ上か下かを選ぶので分けて置ける）
[/^このクリーチャーが出た時、カードを3枚引いてもよい。そうしたら、自分の手札を2枚、?山札の上または下に好きな順序で置く$/,
  () => {
    const put: EffectDef = { type: 'chooseOne', options: (['deckTop', 'deckBottom'] as const).map((to) => ({ label: to === 'deckTop' ? '山札の上' : '山札の下', effects: [{ type: 'move' as const, target: { owner: 'self' as const, zone: 'hand' as const, count: 1 }, to }] })) };
    return { abilities: [{ when: 'onSummon', effects: [{ type: 'optional', effects: [{ type: 'draw', count: 3 }, put, put] }] }] };
  }],
// 43 ジャッキー呪文面（出したクリーチャーと選んだ相手をバトル）
[/^コスト8以下のアウトレイジ・クリーチャーを1体、自分の手札から出してもよい。その後、相手のクリーチャーを1体選んでもよい。そうしたら、この2体をバトルさせる$/,
  () => ({ abilities: [{ when: 'onCast', effects: [
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'creature', race: 'アウトレイジ', maxCost: 8 } }, to: 'battle' },
    { type: 'fight', fighter: 'chosen', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } }] }] })],
// 53 プロジェクト・ゴッド（既存の linkGods+mill）
[/^自分の山札の上から5枚を墓地に置く。その中にゴッドがあり、自分のゴッドとリンクできるなら、そのカードを出してリンクしてもよい$/,
  () => ({ abilities: [{ when: 'onCast', effects: [{ type: 'linkGods', zone: 'graveyard', max: 1, mill: 5 }] }] })],
// 60 エル・セミファイナルのマスク
[/^自分のターン中、自分の手札が1枚もなければ、クリーチャーを1体、自分の墓地から召喚してもよい$/,
  () => ({ statics: [{ type: 'summonFromZone', zone: 'graveyard', duringTurn: 'self', filter: { cardType: 'creature' }, condition: { type: 'compare', left: { who: 'self', zone: 'hand' }, op: '==', right: 0 } }] })],
// 61 世露詞駆 キャロル
[/^このクリーチャーが自分の手札から捨てられた時、自分のマナゾーンに水と火の文明があり、バトルゾーンに自分の《世露詞駆\s*キャロル》がいなければ、このクリーチャーを出してもよい$/,
  () => ({ abilities: [{ when: 'onSelfMoved', movedFrom: 'hand', movedTo: 'graveyard', optional: true, condition: { type: 'and', conditions: [
    { type: 'compare', left: { who: 'self', zone: 'mana', filter: { civilization: 'water' } }, op: '>=', right: 1 },
    { type: 'compare', left: { who: 'self', zone: 'mana', filter: { civilization: 'fire' } }, op: '>=', right: 1 },
    { type: 'compare', left: { who: 'self', zone: 'battle', filter: { nameIncludes: '世露詞駆 キャロル' } }, op: '==', right: 0 }] },
    effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } }, to: 'battle' }] }] })],
// 65 アシガ・ルピア
[/^カードが自分のシールドゾーンから墓地に置かれた時、自分の山札の上から1枚目をシールド化する$/,
  () => ({ abilities: [{ when: 'onGravePut', who: 'self', movedFrom: 'shield', effects: [{ type: 'addShieldFromDeck', count: 1 }] }] })],
// 77 ヨイチ（ジェネレートのみ。クロスは下げない。「ジェネレートする」は言い換え後「バトルゾーンに出す」）
[/^自分のクロスギアを(?:ジェネレートする|バトルゾーンに出す)コストを1少なくする。ただし、?コストは0以下にはならない$/,
  () => ({ statics: [{ type: 'costMod', amount: -1, appliesTo: { owner: 'self', filter: { typeLabelIncludes: 'クロスギア' } }, minCost: 1 }] })],
// 84 テスタ・ロッサ（引く枚数 0〜2 の選択で表す）
[/^このクリーチャーが出た時、カードを2枚まで引く。その後、こうして引いた枚数と同じ数、自分の手札を捨てる$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'chooseOne', options: [0, 1, 2].map((c) => ({ label: `${c}枚引いて${c}枚捨てる`, effects: c ? [{ type: 'draw' as const, count: c }, { type: 'move' as const, target: { owner: 'self' as const, zone: 'hand' as const, count: c }, to: 'graveyard' as const }] : [] })) }] }] })],
  [/^自分の(.)のクリーチャーはすべて、種族にサバイバーを追加する。?$/, (m) => CIV_JA[m[1]] ? statics({ type: 'addRace', civilization: CIV_JA[m[1]], race: 'サバイバー' }) : null],
  [/^多色ではないクリーチャーとバトルする間、このクリーチャーのパワーを\+(\d+)する。?$/, (m) => ({ keywords: { battlePowerVs: { race: '', notMulticolor: true, amount: n(m[1]) } } })],
  [/^自分の手札の数と同じ枚数のカードを引き、その後、こうして引いた枚数と同じ数、手札を捨てる。?$/, () => SPELL([{ type: 'repeat', per: { who: 'self', zone: 'hand' }, unit: 1, effects: [{ type: 'draw', count: 1 }] }, { type: 'repeat', per: { who: 'self', zone: 'hand' }, unit: 2, effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }] }])],
  [/^自分のターンの終わりに、相手は次のうち、このゲーム中、このカードの効果でまだ選んでいないものを1つ選び、自分がそれを使う▶GR召喚を3回する▶サイキック・クリーチャーを1体、自分の超次元ゾーンから出す▶自分の山札を見る。その中からクリーチャーを1体出す。その後、山札をシャッフルする▶クリーチャーを1体、自分の墓地から出す。?$/, () => ({ abilities: [{ when: 'onTurnEnd', who: 'self', effects: [{ type: 'chooseOne', chooser: 'opponent', unchosenThisGame: true, options: [
    { label: 'GR召喚を3回', effects: [{ type: 'grSummon', count: 3 }] },
    { label: '超次元からサイキックを出す', effects: [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter: { cardType: 'creature', typeLabelIncludes: 'サイキック' } }, to: 'battle' }] },
    { label: '山札からクリーチャーを出す', effects: [{ type: 'move', target: { owner: 'self', zone: 'deck', count: 1, upTo: true, filter: { cardType: 'creature' } }, to: 'battle' }, { type: 'shuffleDeck' }] },
    { label: '墓地からクリーチャーを出す', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { cardType: 'creature' } }, to: 'battle' }] },
  ] }] }] })],
  [/^相手がクリーチャーまたは呪文を実行した時、相手は自身の手札を2枚選び、捨てる。そうしなければ、相手は自身のエレメント1つまたは自身のマナゾーンにあるカード1枚を選び、墓地に置く。?$/, () => {
    const effects: EffectDef[] = [{ type: 'conditional', condition: { type: 'compare', left: { who: 'opponent', zone: 'hand' }, op: '>=', right: 2 },
      then: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 2, chooser: 'owner' }, to: 'graveyard' }],
      else: [{ type: 'chooseOne', chooser: 'opponent', options: [
        { label: 'エレメントを墓地に置く', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, chooser: 'owner' }, to: 'graveyard' }] },
        { label: 'マナのカードを墓地に置く', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1, chooser: 'owner' }, to: 'graveyard' }] },
      ] }] }];
    return { abilities: [{ when: 'onOtherSummon', who: 'opponent', condition: { type: 'entry', summoned: true }, effects }, { when: 'onSpellCast', who: 'opponent', effects }] };
  }],
  [/^このクリーチャーが攻撃する時、このクリーチャーは次の自分のターンのはじめにアンタップしない。?$/, () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'skipNextUntap' }] }] })],
  [/^自分は呪文をコストを支払わずに唱えてもよい。?$/, () => statics({ type: 'grantAltPlay', filter: { cardType: 'spell' }, alt: { name: 'コストを支払わない', cost: 0, civilizations: [] } })],
  [/^相手のクリーチャーを1体選ぶ。自分の手札にあるカード1枚につき、このターン、そのクリーチャーのパワーを-1000する。?$/, () => SPELL([{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1 } }, { type: 'powerMod', amount: -1000, target: CHOSEN, perCount: { who: 'self', zone: 'hand' } }])],
  [/^クリーチャーを1体選ぶ。自分のシールドが0つ以下なら、クリーチャーを好きな数選ぶ。次の自分のターンのはじめまで、選ばれたクリーチャーのパワーは\+(\d+)され、プレイヤーを攻撃できない。?$/, (m) => SPELL([{ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '<=', right: 0 },
    then: [{ type: 'choose', target: { owner: 'any', zone: 'battle', count: 99, upTo: true } }],
    else: [{ type: 'choose', target: { owner: 'any', zone: 'battle', count: 1 } }] },
    { type: 'powerMod', amount: n(m[1]), target: CHOSEN, untilNextTurn: true }, { type: 'grantKeyword', target: CHOSEN, keywords: { cannotAttackPlayers: true }, untilNextTurn: true }])],
// 054
[/^自分の山札をシャッフルする。自分の山札の上から1枚を表向きにする。そのカードがクリーチャーなら、出してもよい。クリーチャーでなければマナゾーンに置く$/,
  () => ({ abilities: [{ when: 'onCast', effects: [{ type: 'shuffleDeck' }, { type: 'revealTopCard', ifCreature: 'battle', otherwise: 'mana' }] }] })],
// 014 龍解（コスト合計20以上）
[/^龍解:自分のターンの終わりに、自分のすべてのドラグハートのコストの合計が20以上であれば、このドラグハートをクリーチャー側に裏返してもよい$/,
  () => ({ abilities: [{ when: 'onTurnEnd', optional: true, condition: { type: 'compare', left: { who: 'self', zone: 'battle', sumCost: true, withPermanents: true, filter: { typeLabelIncludes: 'ドラグハート' } }, op: '>=', right: 20 }, effects: [{ type: 'flipSelf', to: 'back' }] }] })],
// 018 多色呪文を回収（oncePerTurn の置き場所は types.ts 1054 行を確認）
[/^各ターンに1度、自分が多色の呪文を唱えた時、それを墓地から手札に戻してもよい$/,
  () => ({ abilities: [{ when: 'onSpellCast', who: 'self', filter: { multicolor: true }, oncePerTurn: true, optional: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, ref: 'event' }, to: 'hand' }] }] })],
// 018 ファイナル革命
[/^ファイナル革命:このクリーチャーが「革命チェンジ」によって出た時、そのターン中に他の「ファイナル革命」をまだ使っていなければ、コスト6以下の多色の呪文を1枚、自分の手札またはマナゾーンからコストを支払わずに唱えてもよい$/,
  () => ({ abilities: [{ when: 'onSummon', condition: { type: 'and', conditions: [{ type: 'enteredByRevolution' }, { type: 'not', condition: { type: 'usedThisTurn', key: 'ファイナル革命' } }] }, effects: [
    { type: 'markUsed', key: 'ファイナル革命' },
    { type: 'playFree', target: { owner: 'self', zone: 'hand', extraZones: ['mana'], count: 1, upTo: true, filter: { cardType: 'spell', multicolor: true, maxCost: 6 } }, as: 'spell' }] }] })],
// 020 ジョルト
[/^各ターン、このクリーチャーがはじめてタップした時、自分のマナゾーンにドラゴンまたはジョーカーズが合計5枚以上あれば、このクリーチャーをアンタップする$/,
  () => ({ abilities: [{ when: 'onTap', condition: { type: 'and', conditions: [{ type: 'firstTapThisTurn' }, { type: 'compare', left: { who: 'self', zone: 'mana', filter: { anyOf: [{ race: 'ドラゴン' }, { race: 'ジョーカーズ' }] } }, op: '>=', right: 5 }] }, effects: [{ type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all', filter: { selfOnly: true } } }] }] })],
// 024 シンパシー
[/^シンパシー:自分のシールドゾーンにある表向きのカード$/,
  () => ({ selfCost: { amount: 1, per: { who: 'self', zone: 'shield', filter: { faceUp: true } }, unit: 1, min: 1 } })],
// 028 デス・マリッジ
[/^このクリーチャーが出た時、デーモン・コマンドでもエンジェル・コマンドでもないクリーチャーをすべて破壊する。その後、各プレイヤーはマナゾーンにある呪文をすべて手札に戻す$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [
    { type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { cardType: 'creature', not: { anyOf: [{ race: 'デーモン・コマンド' }, { race: 'エンジェル・コマンド' }] } } } },
    { type: 'move', target: { owner: 'any', zone: 'mana', count: 'all', filter: { cardType: 'spell' } }, to: 'hand' }] }] })],
// 029 ネロ・グリフィスⅡ世
[/^このクリーチャーが出た時、自分の山札の上から5枚を表向きにしてもよい。そうしたら、その中から呪文をすべて手札に加え、残りを墓地に置く$/,
  () => ({ abilities: [{ when: 'onSummon', optional: true, effects: [{ type: 'lookAtTop', count: 5, pickCount: 5, pickAll: true, pickFilter: { cardType: 'spell' }, pickTo: 'hand', restTo: 'graveyard' }] }] })],
[/^自分のナイトが破壊された時、自分の手札からナイト呪文または「S・トリガー」を持つ呪文を1枚、(?:自分の手札から)?コストを支払わずに唱えてもよい$/,
  () => ({ abilities: [{ when: 'onOtherDestroyed', who: 'self', filter: { race: 'ナイト' }, effects: [{ type: 'playFree', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'spell', anyOf: [{ race: 'ナイト' }, { hasKeyword: 'shieldTrigger' }] } }, as: 'spell' }] }] })], // 自身もナイトなら onDestroyed も要る
// 030 マイヤー
[/^自分が呪文を唱えた時、その呪文のコスト以下のナイトを1枚、自分の墓地から出してもよい$/,
  () => ({ abilities: [{ when: 'onSpellCast', who: 'self', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { race: 'ナイト', subjectRel: { stat: 'cost', cmp: 'le' } } }, to: 'battle' }] }] })],
// 033
[/^自分のドラグハートまたはクロスギアがなければ、このクリーチャーは攻撃できない$/,
  () => statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: not(cmp('self', 'battle', '>=', 1, { anyOf: [{ typeLabelIncludes: 'ドラグハート' }, { typeLabelIncludes: 'クロスギア' }] })) })], // ギア・ウエポンも数える（withPermanents が要るか確認）
// 036 ロイヤル・エイリアン（ブレイクが1枚ずつになる近似。同時ブレイクにするなら B）
[/^このクリーチャーが攻撃する時、自分の手札から好きな数のエイリアンを超次元ゾーンに置いてもよい。こうして置かれたエイリアンの数、カードを引き、その後、相手のシールドを同じ数ブレイクする$/,
  () => ({ abilities: [{ when: 'onAttack', effects: [
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 99, upTo: true, filter: { race: 'エイリアン' } }, to: 'hyperspatial' },
    { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 1 }] },
    { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'breakShields', count: 1 }] }] }] })],
// 038 密愛流（呪文面）
[/^相手のクリーチャーを2体まで選ぶ。または自分の墓地に呪文が4枚以上あれば相手のクリーチャーを4体まで選ぶ。選ばれたクリーチャーを相手の手札に戻す$/,
  () => ({ abilities: [{ when: 'onCast', effects: [{ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'graveyard', filter: { cardType: 'spell' } }, op: '>=', right: 4 },
    then: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 4, upTo: true, filter: { cardType: 'creature' } }, to: 'hand' }],
    else: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 2, upTo: true, filter: { cardType: 'creature' } }, to: 'hand' }] }] }] })], // conditional の else の有無を確認
// 047 アマテラス（3行に分かれる場合は normalize 後の1行キーを lineDefKey で再確認）
[/^このクリーチャーが出た時、次のうちいずれか1つを選んでもよい。? ?▶コスト4以下のエレメントを1枚、自分の超次元ゾーンから出す。? ?▶コスト4以下の呪文を1枚、自分の超次元ゾーンからコストを支払わずに唱える$/,
  () => ({ abilities: [{ when: 'onSummon', optional: true, effects: [{ type: 'chooseOne', options: [
    { label: 'エレメントを出す', effects: [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, element: true, filter: { maxCost: 4 } }, to: 'battle' }, { type: 'equipChosenWeapon', to: 'self' }] },
    { label: '呪文を唱える', effects: [{ type: 'playFree', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter: { cardType: 'spell', maxCost: 4 } }, as: 'spell' }] }] }] }] })],
// 065 クロコギア
[/^このクリーチャーを出す時、自分のクロスギアを好きな(?:枚)?数これにクロスする$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'attachGear', target: { owner: 'self', zone: 'battle', count: 99, upTo: true, filter: { typeLabelIncludes: 'クロスギア' } }, to: 'self' }] }] })],
// 070 魔導プログラム
[/^自分のクロスギアを1つ破壊してもよい。そうしたら、自分の山札の上から、進化ではないクロスギアが出るまで、カードを表向きにする。そのクロスギアを出し、こうして表向きにした残りのカードをすべてシャッフルし、山札の下に置く$/,
  () => ({ abilities: [{ when: 'onCast', effects: [
    { type: 'destroy', target: { owner: 'self', zone: 'battle', count: 1, upTo: true, filter: { typeLabelIncludes: 'クロスギア' } } },
    { type: 'ifChosen', then: [{ type: 'revealUntil', filter: { typeLabelIncludes: 'クロスギア', nonEvolution: true }, count: 1, to: 'battle', restTo: 'deckBottom' }] }] }] })],
// 073 ラビリピト（onPlay は召喚・詠唱のどちらでも1回）
[/^自分のターン中に、コスト8以上のクリーチャーを召喚した時またはコスト8以上の呪文を唱えた時、相手は自身の手札をすべて捨てる$/,
  () => ({ abilities: [{ when: 'onPlay', who: 'self', filter: { minCost: 8, anyOf: [{ cardType: 'creature' }, { cardType: 'spell' }] }, condition: { type: 'not', condition: { type: 'opponentTurn' } }, effects: [{ type: 'discardRandom', count: 99 }] }] })],
// 076 メルゲイト
[/^自分のターン中に、自分の他のアビスが出た時、自分の手札からカードを1枚捨ててもよい。そうしたら、自分の墓地からアビスを1枚手札に戻してもよい$/,
  () => ({ abilities: [{ when: 'onOtherSummon', who: 'self', filter: { race: 'アビス' }, condition: { type: 'not', condition: { type: 'opponentTurn' } }, effects: [
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true }, to: 'graveyard' },
    { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { race: 'アビス' } }, to: 'hand' }] }] }] })], // 手札から墓地への move が「捨てた」扱いか要確認
// 091 ジゲンガエシ
[/^このクリーチャーが出た時、自分の手札または超次元ゾーンにあるクロスギアを1枚、出してもよい$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', extraZones: ['hyperspatial'], count: 1, upTo: true, filter: { typeLabelIncludes: 'クロスギア' } }, to: 'battle' }] }] })],
// 096 爆撃男（「どこからでも」）
[/^このクリーチャーが墓地に置かれた時、相手のクリーチャーを1体選び、このターン、そのパワーを-2000する$/,
  () => ({ abilities: [{ when: 'onSelfMoved', movedTo: 'graveyard', effects: [{ type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, amount: -2000 }] }] })],
  [/^終極宣言:自分のターンのはじめに、次の能力を使ってもよい.*?▶このターン、自分のマジックを使うコストを(\d+)少なくする。ただし、コストは0以下にはならない。.*?マジックを使った時、(?:カードを)?1枚引いてもよい。?$/s, (m) => ({ abilities: [{ when: 'onTurnStart', optional: true, oncePerGame: true, onceName: '終極宣言', effects: [{ type: 'useOnce', name: '終極宣言' },
    { type: 'turnStatic', static: { type: 'costMod', amount: -n(m[1]), minCost: 1, appliesTo: { owner: 'self', filter: { race: 'マジック' } } } },
    { type: 'turnStatic', static: { type: 'onPlayThisTurn', filter: { race: 'マジック' }, effects: [{ type: 'optional', effects: [{ type: 'draw', count: 1 }] }] } }] }] })],
  [/^各ターン、はじめて自分の水またはマジックの呪文を唱えた時、このクリーチャーを自分の手札から出してもよい。?$/, () => ({ handTriggers: [{ when: 'ownSpellCast', filter: { cardType: 'spell', anyOf: [{ civilization: 'water' }, { race: 'マジック' }] }, firstThisTurn: true }] })],
  [/^自分の山札をシャッフルする。自分の山札の上から1枚を表向きにする。そのカードがクリーチャーでなければ手札に加える。クリーチャーなら出し.*?「スピードアタッカー」.*?次の相手のターンのはじめに.*?手札に戻す。?$/s, () => SPELL([{ type: 'shuffleDeck' }, { type: 'revealTopCard', elseHand: true },
    { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1, ref: 'chosen' }, keywords: { speedAttacker: true } },
    { type: 'atNextTurnStart', who: 'opponent', effects: [{ type: 'move', target: { owner: 'self', zone: 'battle', count: 1, ref: 'chosen' }, to: 'hand' }] }])],
// SP1 「絶対の楯騎士」。「1枚を手札・もう1枚をシールド」は、シールドにする1枚を選んで残りを手札にするのと同じ
[/^このクリーチャーが表向きでシールドゾーンに置かれた時、あるいは出た時または攻撃する時、自分の山札の上から2枚を見る。その中から1枚を手札に加え、残りを表向きにシールド化する$/,
  () => {
    const effects: EffectDef[] = [{ type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'shield', pickFaceUp: true, restTo: 'hand' }];
    return { abilities: [{ when: 'onSelfMoved', movedTo: 'shield', faceUp: true, effects }, { when: 'onSummon', effects }, { when: 'onAttack', effects }] };
  }],
// 026 ボルシャックの古代神殿
[/^このタマシードが破壊された時、相手のクリーチャーを1体選び、タップする。その後、このターン、自分のクリーチャー1体に「スピードアタッカー」を与え、バトル中のパワーを\+1000000する$/,
  () => ({ abilities: [{ when: 'onDestroyed', effects: [
    { type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 1 } },
    { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1 }, keywords: { speedAttacker: true, battlePower: 1000000 } },
  ] }] })],
  [/^終極宣言:自分のターンのはじめに、アビス・クリーチャーを好きな数、自分の墓地またはマナゾーンからコストを支払わずに召喚してもよい。ただし、それらが出た時にトリガーする能力は、トリガーしない。このターン、それらのクリーチャーは相手プレイヤーを攻撃できる。?$/, () => ({ abilities: [{ when: 'onTurnStart', optional: true, oncePerGame: true, onceName: '終極宣言', effects: [{ type: 'useOnce', name: '終極宣言' }, { type: 'move', target: { owner: 'self', zone: 'graveyard', extraZones: ['mana'], count: 99, upTo: true, filter: { race: 'アビス', cardType: 'creature' } }, to: 'battle', silent: true, grant: { keywords: { speedAttacker: true }, untilNextTurn: false } }] }] })],
  [/^このクリーチャーのコストを支払う時、自分のマナゾーンにある無色カードのみタップできる。?$/, () => ({ keywords: { zeroManaOnly: true } })],
  [/^自分のマナゾーンにある無色カードをタップする時、そのうちのカードのマナの数字を好きな数2にしてもよい。?$/, () => ({ statics: [{ type: 'zeroManaDouble' }] })],
  [/^このクリーチャーが出たターン、このクリーチャーはシールドの数が偶数のプレイヤーまたは偶数のコストを持つクリーチャーを攻撃できる。?$/, () => ({ keywords: { attackEvenOnEnterTurn: true } })],
  [/^このクリーチャーが召喚によって出た時、自分の山札を見る。その中からコスト(\d+)以下の呪文を2枚まで、表向きにしてもよい。その後、山札をシャッフルする。表向きにした呪文のうち1枚を相手に選ばせて墓地に置く。もう1枚をコストを支払わずに唱える。?$/, (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'deckSpellDuel', maxCost: n(m[1]) }] }] })],
  [/^このクリーチャーが召喚によって出た時、相手のシールドゾーンまたは手札からカードを(\d+)枚見ないで選ぶ。相手はそれを見せる。その中の呪文を、自分がコストを支払わずに唱え、持ち主の墓地に置いてもよい。その後、相手は見せたカードの残りを墓地に置く。?$/, (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'stealSpells', count: n(m[1]) }] }] })],
  [/^自分の、アンノウンとゼニス両方を種族に持つクリーチャーを1体、自分の手札からコストを支払わずに召喚してもよい。、このターンの終わりに、そのクリーチャーを手札に戻す。?$/, () => SPELL([{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { race: 'アンノウン', anyOf: [{ race: 'ゼニス' }], cardType: 'creature' } }, to: 'battle', endOfTurn: 'hand' }])],
  [/^水晶武装(\d+):自分のマナゾーンに裏向きのカードが\d+枚以上あれば、このターン、この呪文の効果によって選ばなかった相手のクリーチャーすべてのパワーを-(\d+)する。?$/, (m) => SPELL([{ type: 'conditional', condition: count('self', 'mana', n(m[1]), { faceDown: true }), then: [{ type: 'powerMod', amount: -n(m[2]), target: { owner: 'opponent', zone: 'battle', count: 'all', exceptChosen: true } }] }])],
  [/^水晶武装(\d+):自分のマナゾーンに裏向きのカードが\d+枚以上あれば、このターン自分の墓地に置かれた(.)のクリーチャーを好きな数墓地から選び、出す。?$/, (m) => CIV_JA[m[2]] ? SPELL([{ type: 'conditional', condition: count('self', 'mana', n(m[1]), { faceDown: true }), then: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 99, upTo: true, filter: { cardType: 'creature', civilization: CIV_JA[m[2]], putToGraveThisTurn: true } }, to: 'battle' }] }]) : null],
  [/^水晶武装(\d+):自分が(.)の呪文を唱えた時、自分のマナゾーンに裏向きのカードが\d+枚以上あれば、このクリーチャーをコストを支払わずに召喚してもよい。?$/, (m) => CIV_JA[m[2]] ? { handTriggers: [{ when: 'ownSpellCast', filter: { civilization: CIV_JA[m[2]] }, condition: count('self', 'mana', n(m[1]), { faceDown: true }) }] } : null],
  [/^このクリーチャーが攻撃する時、相手は自身の手札を表向きにし、その後、自分は数字を1つ選ぶ。その後、相手は次の中から1つ選び、自分がそれを使う。▶相手は、選ばれた数のコストを持つ手札をすべて捨てる。その後、選ばれた数のコストを持つ相手のクリーチャーをすべて破壊する。▶相手は、選ばれた数ではないコストを持つ手札をすべて捨てる。その後、選ばれた数以外のコストを持つ相手のクリーチャーをすべて破壊する。?$/, () => {
    const wipe = (label: string, filter: CardFilter) => ({ label, effects: [{ type: 'move' as const, target: { owner: 'opponent' as const, zone: 'hand' as const, count: 'all' as const, filter }, to: 'graveyard' as const }, { type: 'destroy' as const, target: { owner: 'opponent' as const, zone: 'battle' as const, count: 'all' as const, filter } }] });
    return { abilities: [{ when: 'onAttack', effects: [{ type: 'lookAtHand' }, { type: 'chooseNumber' }, { type: 'chooseOne', chooser: 'opponent', options: [wipe('選ばれた数のコストを捨てて破壊', { costIsChosenNumber: true }), wipe('選ばれた数以外のコストを捨てて破壊', { not: { costIsChosenNumber: true } })] }] }] };
  }],
  [/^エレメントを1つ選ぶ。その持ち主はそれを山札に加えてシャッフルし、その後、自身の山札の上から1枚を表向きにする。それがエレメントなら出し、それ以外なら山札の下に置く。?$/, () => SPELL([{ type: 'shuffleElement' }])],
  [/^自分の山札をシャッフルする。自分の山札の上から1枚を表向きにする。そのカードがゼニス・クリーチャーなら、コストを支払わずに召喚してもよい。ゼニス・クリーチャーでなければ、手札に加える。?$/, () => SPELL([{ type: 'shuffleDeck' }, { type: 'revealTopCard', ifRace: 'ゼニス', ifRaceElse: 'hand' }])],
  [/^各ターンに1度、自分のマナゾーンにカードを置いた時、それを裏向きにしてもよい。?$/, () => ({ abilities: [{ when: 'onManaPut', oncePerTurn: true, optional: true, effects: [{ type: 'turnFaceDown', target: { owner: 'self', zone: 'mana', count: 1, ref: 'event' } }] }] })],
  [/^プレイヤーがクリーチャーを召喚した時または呪文を唱えた時、そのプレイヤーにカードを1枚引かせてもよい。?$/, () => ({ abilities: (['self', 'opponent'] as const).flatMap((who): TriggeredAbility[] => {
    const effects: EffectDef[] = [{ type: 'optional', effects: [{ type: 'draw', count: 1, ...(who === 'opponent' ? { who } : {}) }] }];
    return [{ when: 'onOtherSummon', who, condition: { type: 'entry', summoned: true }, effects }, { when: 'onSpellCast', who, effects }];
  }) })],
  [/^水晶武装(\d+):自分のマナゾーンに裏向きのカードが\d+枚以上あれば、自分の呪文を唱える時、自分のマナゾーンにある無色カードをすべての文明のカードとして扱い、自分の呪文を唱えるコストを(\d+)少なくする。ただし、コストは0以下にはならない。?$/, (m) => {
    const condition = count('self', 'mana', n(m[1]), { faceDown: true });
    return { statics: [{ type: 'manaAllCivs', filter: { cardType: 'spell' }, which: { civilization: 'zero' }, condition }, { type: 'costMod', amount: -n(m[2]), minCost: 1, appliesTo: { owner: 'self', filter: { cardType: 'spell' } }, condition }] };
  }],
  [/^超無限進化・Ω:バトルゾーン、墓地、またはマナゾーンから、自分の(.+?)を1体以上選び、このクリーチャーをその上に重ねつつ出す。?$/, (m) => {
    const filter = np(m[1]);
    return filter && { evolveSpec: { zones: ['graveyard', 'mana', 'battle'], filter, count: 1, atLeast: true } };
  }],
  [/^このクリーチャーが召喚によって出た時、相手と3回ガチンコ・ジャッジする。クリーチャーを見せて自分が勝つたび、そのクリーチャーを山札の下に置くかわりに出す。呪文を見せて自分が勝つたび、その呪文を山札の下に置くかわりにコストを支払わずに唱える。?$/, () => ({ abilities: [{ when: 'onSummon', effects: [1, 2, 3].map(() => ({ type: 'gachinko' as const, then: [], winUse: true })) }] })],
  [/^各ターンの終わりに、すべてのクリーチャーの中で自分のクリーチャーのパワーが一番大きければ、自分のマナゾーンのカードを1枚、裏向きにしてもよい。?$/, () => ({ abilities: [{ when: 'onTurnEnd', who: 'any', condition: { type: 'ownPowerLargest' }, effects: [{ type: 'turnFaceDown', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: { not: { faceDown: true } } } }] }] })],
  [/^水晶武装(\d+):自分のマナゾーンに裏向きのカードが\d+枚以上あれば、ブロック中のこのクリーチャーのパワーを\+(\d+)する。?$/, (m) => ({ statics: [{ type: 'grantKeyword', keywords: { blockPower: n(m[2]) }, appliesTo: { owner: 'self', filter: { selfOnly: true } }, condition: count('self', 'mana', n(m[1]), { faceDown: true }) }] })],
  [/^このクリーチャーが攻撃する時、相手はバトルゾーン、シールドゾーン、マナゾーンにある自身の表向きのカードを合計(\d+)枚選び、墓地に置く。?$/, (m) => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'foeBuryFaceUp', count: n(m[1]) }] }] })],
  [/^自分の他のクリーチャーが相手のクリーチャーとバトルする時、かわりにこのクリーチャーがバトルする。?$/, () => ({ statics: [{ type: 'battleSubstitute', forced: true, filter: { cardType: 'creature' } }] })],
  [/^自分のクリーチャーが離れる時、かわりに自分のシールドを2つ、手札に戻してもよい。ただし、その「S・トリガー」は使えない。?$/, () => ({ replacements: [{ event: 'leaveBattle', subject: 'anyOwn', filter: { cardType: 'creature' }, instead: 'payCards', pay: { from: 'shield', count: 2, to: 'hand' }, optional: true }] })],
  [/^水晶武装(\d+):このクリーチャーがタップした時、自分のマナゾーンに裏向きのカードが\d+枚以上あれば、自分のシールドを2つまでブレイクし、その後、自分の手札を2枚までシールド化する。?$/, (m) => ({ abilities: [{ when: 'onTap', condition: count('self', 'mana', n(m[1]), { faceDown: true }), effects: [{ type: 'breakShields', count: 2, upTo: true, self: true }, { type: 'move', target: { owner: 'self', zone: 'hand', count: 2, upTo: true }, to: 'shield' }] }] })],
  [/^クリーチャーは、パワーではなくコストの大きさを比べてバトルする。?$/, () => ({ statics: [{ type: 'compareCostInBattle' }] })],
  [/^このクリーチャーがシールドをブレイクする時またはバトルに勝つ時、かわりに相手の山札の上から(\d+)枚を墓地に置く。?$/, (m) => ({ keywords: { breakMills: n(m[1]) }, abilities: [{ when: 'onBattleWin', effects: [{ type: 'deckTopTo', count: n(m[1]), to: 'graveyard', who: 'opponent' }] }] })],
  [/^相手のマナゾーンにあるカードの枚数より大きいコストを持つ相手のエレメントを1つ選ぶ。相手はそれを山札の下に置く。?$/, () => SPELL([{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, filter: { costAboveOwnerMana: true } }, to: 'deckBottom' }])],
  [/^相手が、自身の手札以外からマナゾーンにカードを置いた時、相手は自身の手札を1枚選び、捨てる。?$/, () => ({ abilities: [{ when: 'onManaPut', foeNonHand: true, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'graveyard' }] }] })],
  [/^水晶武装(\d+):このクリーチャーがシールドをブレイクする時、自分のマナゾーンに裏向きのカードが\d+枚以上あれば、相手はそのシールドをかわりに墓地に置く。?$/, (m) => ({ statics: [{ type: 'grantKeyword', keywords: { shieldBurn: true }, appliesTo: { owner: 'self', filter: { selfOnly: true } }, condition: count('self', 'mana', n(m[1]), { faceDown: true }) }] })],
  [/^このクリーチャーが破壊される時、墓地に置くかわりに裏向きにしてマナゾーンに置く。?$/, () => ({ replacements: [{ event: 'destroyed', subject: 'self', instead: 'toMana', faceDown: true }] })],
  [/^「ブロッカー」を持つクリーチャーとのバトル中、このクリーチャーのパワーを\+(\d+)する。?$/, (m) => ({ keywords: { battlePowerVs: { race: '', hasKeyword: 'blocker', amount: n(m[1]) } } })],
  [/^このクリーチャーが召喚によって出た時、自分の山札の上から3枚を見る。その中から、好きな数のクリーチャーを相手に見せ、手札に加えてもよい。残りを裏向きにして、マナゾーンに置く。?$/, () => ({ abilities: [{ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true } as Condition, effects: [{ type: 'revealPick', count: 3, filter: { cardType: 'creature' }, to: 'hand', restTo: 'mana', restFaceDown: true }] }] })],
  [/^水晶武装(\d+):自分のマナゾーンに裏向きのカードが\d+枚以上あれば、自分のクリーチャーはバトルに負けた時以外、離れない。?$/, (m) => ({ statics: [{ type: 'grantKeyword', keywords: { leaveOnlyByBattle: true }, appliesTo: { owner: 'self' }, condition: count('self', 'mana', n(m[1]), { faceDown: true }) }] })],
  [/^水晶武装(\d+):自分のマナゾーンに裏向きのカードが\d+枚以上あれば、相手のクリーチャーの「このクリーチャーが出た時」で始まる能力がトリガーする時、かわりにトリガーしない。?$/, (m) => ({ statics: [{ type: 'suppressEnterTriggers', condition: count('self', 'mana', n(m[1]), { faceDown: true }) }] })],
  [/^アタック・チャンス:《(.+?)》$/, (m) => ({ handTriggers: [{ when: 'ownAttack', filter: { nameIncludes: m[1], cardType: 'creature' } }] })],
  [/^自分の、アンノウンとゼニス両方を種族に持つクリーチャー1体につき、この呪文を唱えるコストを最大(\d+)少なくする。ただし、コストは0以下にはならない。?$/, (m) => ({ selfCost: { amount: n(m[1]), per: { who: 'self', zone: 'battle', filter: { race: 'アンノウン', anyOf: [{ race: 'ゼニス' }] } }, unit: 1, min: 1 } })],
  [/^このクリーチャーが出た時、自分の山札の上から4枚を見る。その中からオラクル、アンノウン、またはゼニスを最大1枚ずつ表向きにし、手札に加えてもよい。残りを好きな順序で山札の下に置く。その後、自分のマナゾーンにあるカードを1枚、裏向きにしてもよい。?$/, () => ({ abilities: [{ when: 'onSummon', effects: [
    { type: 'lookAtTop', count: 4, pickCount: 1, pickTo: 'hand', pickFilter: { race: 'オラクル' }, more: [{ pickCount: 1, pickTo: 'hand', pickFilter: { race: 'アンノウン' } }, { pickCount: 1, pickTo: 'hand', pickFilter: { race: 'ゼニス' } }], restTo: 'deckBottom' },
    { type: 'turnFaceDown', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: { not: { faceDown: true } } } },
  ] }] })],
  [/^水晶武装(\d+):自分のマナゾーンに裏向きのカードが\d+枚以上あれば、自分の山札の上から3枚を見る。その中からアンノウンまたはゼニスを1枚出してもよい。それをタップしてもよい。残りを好きな順序で山札の下に置く。?$/, (m) => ({ abilities: [{ when: 'onCast', effects: [{ type: 'conditional', condition: count('self', 'mana', n(m[1]), { faceDown: true }), then: [{ type: 'lookAtTop', count: 3, pickCount: 1, pickTo: 'battle', pickFilter: { races: ['アンノウン', 'ゼニス'], cardType: 'creature' }, restTo: 'deckBottom' }] }] }] })],
// OR1 終極宣言（同じものを選べるので distinct なし）
[/^終極宣言:自分のターンのはじめに、次の中から4回選んでもよい▶相手のクリーチャーを1体選び、破壊する。その後、カードを1枚引く▶自分の山札の上から1枚目?をシールド化する。その後、カードを1枚、自分の墓地から手札に戻す$/,
  () => ({ abilities: [{ when: 'onTurnStart', optional: true, oncePerGame: true, onceName: '終極宣言', effects: [{ type: 'useOnce', name: '終極宣言' }, { type: 'chooseOne', times: 4, options: [
    { label: '破壊して1枚引く', effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1 } }, { type: 'draw', count: 1 }] },
    { label: 'シールド化して墓地回収', effects: [{ type: 'deckTopTo', count: 1, to: 'shield' }, { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1 }, to: 'hand' }] },
  ] }] }] })],
// S04 ア:ニーオ:マクア。oncePerTurn は使った時だけ数える
[/^各ターンに(?:一|1)度、相手の「このクリーチャーが出た時」で始まる能力を持つクリーチャーが出る時、かわりに、そのクリーチャーを持ち主のマナゾーンに置かせてもよい$/,
  () => statics({ type: 'enterInstead', who: 'opponent', filter: { hasOnSummonAbility: true }, to: 'mana', optional: true, oncePerTurn: true })],
// 007 表。「いずれかのプレイヤー」は先に墓地の持ち主を選ぶ
[/^このクリーチャーが出た時、いずれかのプレイヤーの墓地からカードを3枚選び、そのプレイヤーはそれらを好きな順序で山札の下に置く。その後、コスト3以下の相手のエレメントを1つ選び、破壊する$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [
    { type: 'chooseOne', options: (['self', 'opponent'] as const).map((owner) => ({ label: owner === 'self' ? '自分の墓地' : '相手の墓地', effects: [{ type: 'move' as const, target: { owner, zone: 'graveyard' as const, count: 3 }, to: 'deckBottom' as const }] })) },
    { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { maxCost: 3 }, element: true } } ] }] })],
// 007 裏。2文目は単独なら読めるが、行全体では手動になる
[/^自分のクリーチャーを1体選ぶ。次の自分のターンのはじめまで、そのクリーチャーは攻撃もブロックもされず、相手の呪文によって選ばれない$/,
  () => SPELL([{ type: 'choose', target: { owner: 'self', zone: 'battle', count: 1 } }, { type: 'grantKeyword', target: CHOSEN, keywords: { cannotBeAttacked: true, unblockable: true, untargetableBySpellCost: 999 }, untilNextTurn: true }])],
// 036 ピッピ・修・ピヨッコ（duringTurn は全 static 共通）
[/^相手のターン中に、相手が自身のシールドゾーンにカードを置く時、かわりに墓地に置く$/,
  () => statics({ type: 'shieldInstead', who: 'opponent', duringTurn: 'opponent' })],
// 040 ルベル・ゴル・ゲルス
[/^このクリーチャーが出た時、相手のエレメント1つと、相手のマナゾーンにあるカードを1枚選ぶ。次の相手のターンのはじめに、それらのカードはアンタップしない$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [
    { type: 'grantKeyword', target: { owner: 'opponent', zone: 'battle', count: 1, element: true }, keywords: { noUntap: true }, untilNextTurn: true },
    { type: 'grantKeyword', target: { owner: 'opponent', zone: 'mana', count: 1, anyZone: true }, keywords: { noUntap: true }, untilNextTurn: true } ] }] })],
// 062 タンクリオ-L8（destroySelf は先払い。alt.min 省略で最低1）
[/^自分のメカ・クリーチャーを召喚する時、そのコストを2少なくしてもよい。そうしたら、このクリーチャーを破壊する。ただし、そのメカのコストは0以下にはならない$/,
  () => statics({ type: 'grantAltPlay', filter: { race: 'メカ', cardType: 'creature' }, alt: { name: 'タンクリオ-L8', reduce: 2 }, destroySelf: true })],
// 070 マブシコワ・チャージャー
[/^各プレイヤーのシールドを最大1つずつ選び、持ち主の墓地に置いてもよい。その後、こうしてシールドを選ばれたプレイヤーは、自身の山札の上から1枚目?をシールド化する$/,
  () => SPELL((['self', 'opponent'] as const).map((who) => ({ type: 'optional' as const, effects: [
    { type: 'move' as const, target: { owner: who, zone: 'shield' as const, count: 1 }, to: 'graveyard' as const },
    { type: 'ifChosen' as const, then: [{ type: 'deckTopTo' as const, count: 1, to: 'shield' as const, who }] } ] })))],
// 7 グレイテスト
[/^このクリーチャーが召喚によって出た時、自分のマナゾーンまたは墓地から好きな数のクリーチャーをコストの合計が7になるように選び、出す$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', extraZones: ['graveyard'], count: 99, upTo: true, minTotalCost: 7, maxTotalCost: 7, filter: { cardType: 'creature' } }, to: 'battle' }] }] })],
// 16 水晶の祈り（アンノウンまたはゼニス）
[/^自分の手札からアンノウン・クリーチャーまたはゼニス・クリーチャーを好きな数、コストを支払わずに召喚する$/,
  () => ({ abilities: [{ when: 'onCast', effects: [{ type: 'playFree', target: { owner: 'self', zone: 'hand', count: 99, upTo: true, filter: { races: ['アンノウン', 'ゼニス'], cardType: 'creature' } } }] }] })],
// 31 ライオネル・ゲート
[/^水晶武装4:自分のマナゾーンに裏向きのカードが4枚以上あれば、光または無色の「ブロッカー」を持つクリーチャーを1体、自分の手札から出してもよい$/,
  () => ({ abilities: [{ when: 'onCast', effects: [{ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'mana', filter: { faceDown: true } }, op: '>=', right: 4 }, then: [
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'creature', hasKeyword: 'blocker', anyOf: [{ civilization: 'light' }, { civilization: 'zero' }] } }, to: 'battle' }] }] }] })],
// 41 ベートーベン・キューブ（タップは任意。pickTapped は「出す時にタップ」で代用）
//    任意タップを分けるなら B。まずは既存の lookAtTop（{ races:['アンノウン','ゼニス'] } pickTo:'battle'）で読める。
// 56 「戦慄」ベートーベン（合計3枚は必須）
[/^このクリーチャーが召喚によって出た時、ドラゴンまたは無色呪文を合計3枚、自分の墓地またはマナゾーンから手札に戻す。自分の山札の上から3枚をマナゾーンに置いてもよい。その後、このクリーチャーをタップしてもよい$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [
    { type: 'move', target: { owner: 'self', zone: 'graveyard', extraZones: ['mana'], count: 3, filter: { anyOf: [{ race: 'ドラゴン' }, { civilization: 'zero', cardType: 'spell' }] } }, to: 'hand' },
    { type: 'optional', effects: [{ type: 'addManaFromDeck', count: 3 }] },
    { type: 'optional', effects: [{ type: 'tap', target: { owner: 'self', zone: 'battle', count: 1, filter: { selfOnly: true } } }] }] }] })],
// 54 / 57 エターナル・Ω付与（注釈は normalizeText で消える）
[/^自分のハンターまたはエイリアンすべてに「エターナル・Ω」を与える$/,
  () => ({ replacements: [{ event: 'leaveBattle', subject: 'anyOwn', filter: { anyOf: [{ race: 'ハンター' }, { race: 'エイリアン' }] }, instead: 'toHand' }] })],
[/^自分のドラゴンまたはコマンドすべてに「エターナル・Ω」を与える$/,
  () => ({ replacements: [{ event: 'leaveBattle', subject: 'anyOwn', filter: { anyOf: [{ race: 'ドラゴン' }, { race: 'コマンド' }] }, instead: 'toHand' }] })],
// TR05 “B-我”ライザ。subjectRel は誘発の原因（攻撃しているクリーチャー）のコストと比べる。自身の攻撃では自分のコスト
[/^自分のクリーチャーが攻撃する時、自分の山札の上から1枚を表向きにし、それがビートジョッキーまたはドラゴンで、攻撃しているクリーチャーのコスト以下なら出す、合わなければ山札の下に置く。?$/, () => {
  const effects: EffectDef[] = [{ type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickTo: 'battle', pickFilter: { anyOf: [{ race: 'ビートジョッキー' }, { race: 'ドラゴン' }], subjectRel: { stat: 'cost', cmp: 'le' } }, restTo: 'deckBottom' }];
  return { abilities: [{ when: 'onAttack', who: 'self', effects }, { when: 'onOtherAttack', who: 'self', effects }] };
}],
  [/^相手のターン(?:中)?に、?相手のクリーチャーが召喚以外の方法で出た時、このクリーチャーとそのクリーチャーをバトルさせてもよい。?$/, () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', byEffect: true, duringTurn: 'opponent', optional: true, effects: [{ type: 'fight', target: EVENT }] }] })],
  [/^このクリーチャーをアンタップする時、かわりに自分の山札の上から1枚を表向きにし、それがドリームメイトなら.*$/, () => ({ keywords: { untapReveal: 'ドリームメイト' } })],
  [/^このクリーチャーは、?バトルゾーンまたは自分の墓地にある間、すべての文明を持つ。?$/, () => ({ keywords: { allCivsInBattleAndGrave: true } })],
// 009 マーシャル・プリンセス（自身もスプラッシュ・クイーン）
[/^自分のスプラッシュ・クイーン・クリーチャーが出た時、次の自分のターンのはじめまで、そのクリーチャーは選ばれない。?$/, () => {
  const effects: EffectDef[] = [{ type: 'grantKeyword', target: EVENT, keywords: { untargetable: true }, untilNextTurn: true }];
  return { abilities: [{ when: 'onSummon', effects }, { when: 'onOtherSummon', who: 'self', filter: { race: 'スプラッシュ・クイーン' }, effects }] };
}],
// 021 ステージュラ（3308行の既存ルールは「クリーチャー」が無いと合わない）
[/^自分のスノーフェアリーが相手のクリーチャーとバトルする時、かわりにこのクリーチャーにバトルさせてもよい。?$/,
  () => statics({ type: 'battleSubstitute', filter: { race: 'スノーフェアリー', cardType: 'creature' } })],
// 025 キール・ロワイヤル
[/^このクリーチャーが出た時、自分のシールドを1つ見る。それを手札に加えてもよい。ただし、その「S・トリガー」は使えない。そうしたら、自分の山札の上から1枚をシールド化する。見たシールドを手札に加えなかったら、カードを1枚引く。?$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [
    { type: 'choose', target: { owner: 'self', zone: 'shield', count: 1 }, reveal: true },
    { type: 'optional', effects: [{ type: 'move', target: CHOSEN, to: 'hand' }, { type: 'deckTopTo', count: 1, to: 'shield' }], otherwise: [{ type: 'draw', count: 1 }] } ] }] })],
// 033 条件は破壊より先に判定する（破壊すると lastChosen が入れ替わる）
[/^自分の手札を1枚捨てる。その後、コストの合計がその捨てた手札のコスト以下になるように相手のクリーチャーを2体まで選び、破壊する。捨てた手札がファイアー・バードなら、コスト5以下のクリーチャーを1体、自分の墓地から出してもよい。?$/, () => {
  const kill: EffectDef = { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 2, upTo: true, filter: { cardType: 'creature' }, maxTotalCostOfChosen: true } };
  return { abilities: [{ when: 'onCast', effects: [
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: { race: 'ファイアー・バード' } },
      then: [kill, { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { cardType: 'creature', maxCost: 5 } }, to: 'battle' }], else: [kill] } ] }] };
}],
// 035 ハラグロX（呪文。onSelfDiscardedByFoe は相手による捨てだけ）
[/^相手の、呪文またはクリーチャーの能力によって、この呪文が自分の手札から捨てられた時、この呪文を自分の墓地からコストを支払わずに唱えてもよい。?$/,
  () => ({ abilities: [{ when: 'onSelfDiscardedByFoe', optional: true, effects: [{ type: 'playFree', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } } }] }] })],
// 049 エールX（「もう1体」は言い換えで「1体」になる）
[/^このクリーチャーが出た時、相手のパワー6000以下のクリーチャーを1体選び、破壊する。その後、自分の他のスノーフェアリーがあれば、相手のパワー6000以下のクリーチャーを1体選び、破壊してもよい。?$/, () => {
  const t = { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', maxPower: 6000 } } as const;
  return { abilities: [{ when: 'onSummon', effects: [{ type: 'destroy', target: t },
    { type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { race: 'スノーフェアリー', excludeSelf: true } }, op: '>=', right: 1 },
      then: [{ type: 'destroy', target: { ...t, upTo: true } }] }] }] };
}],
// 058 ロッカ・マグナム（textParser.ts 4549行の「誰か」版と同じ組み立て）
[/^相手のターン中に、相手のマナゾーンのカードをタップせずに、相手のエレメントが出た時または相手が呪文を唱えた時、相手は自身のエレメントを1つ選び、破壊する。?$/, () => {
  const effects: EffectDef[] = [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, chooser: 'owner' } }];
  return { abilities: [
    { when: 'onOtherSummon', who: 'opponent', freeEntryOnly: true, elements: true, duringTurn: 'opponent', effects },
    { when: 'onSpellCast', who: 'opponent', freeEntryOnly: true, duringTurn: 'opponent', effects } ] };
}],
  [/^このクリーチャーが離れた時、下に重ねてあったカードをすべて手札に加える。?$/, () => ({ abilities: [{ when: 'onLeave', effects: [{ type: 'formerUnderToHand' }] }] })],
  [/^このクリーチャーを召喚する時、自分のクリーチャーを好きな数破壊してもよい。こうして破壊したクリーチャー1体につき、このクリーチャーの召喚コストを(\d+)少なくする。ただし、コストは(\d+)以下にはならない。?$/, (m) => ({ altPlays: [1, 2, 3, 4, 5, 6, 7].map((k) => ({ name: k + '体破壊して召喚', reduce: k * n(m[1]), min: n(m[2]), condition: count('self', 'battle', k, { cardType: 'creature' }), payFirst: [{ type: 'destroy' as const, target: { owner: 'self' as const, zone: 'battle' as const, count: k, filter: { cardType: 'creature' as const } } }] })) })],
  [/^このタマシードから進化するクリーチャーのコストを(\d+)少なくする。ただし、?コストは0以下にはならない。?$/, (m) => ({ statics: [{ type: 'costMod', amount: -n(m[1]), minCost: 1, appliesTo: { owner: 'self', filter: { cardType: 'evolution' } } }] })],
  [/^この(?:タマシード|クリーチャー)の上に、どの種族の進化クリーチャーを置いてもよい。?$/, () => ({ keywords: { anyEvolutionBase: true } })],
  [/^このクリーチャーが出た時、自分の山札の上から5枚を見る。その中から1枚を表向きにしてから手札に加え、残りを好きな順序で山札の下に置く。このようにして表向きにしたカードが多色なら、クリーチャーを1体選び、持ち主の手札に戻してもよい。?$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 5, pickCount: 1, pickTo: 'hand', mustPick: true, restTo: 'deckBottom' }, { type: 'conditional', condition: { type: 'chosenMatches', filter: { multicolor: true } }, then: [{ type: 'optional', effects: [{ type: 'bounce', target: { owner: 'any', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }] }] }] }] })],
// 009（「ドラゴンの数」はマナのドラゴン・カード。1560行と同じ形）
[/^このクリーチャーが出た時、火のドラグハートを、コストの合計が自分のマナゾーンにあるドラゴンの数以下になるように好きな数、自分の超次元ゾーンから出す。?$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 99, upTo: true, element: true, maxTotalCostCount: { who: 'self', zone: 'mana', filter: { race: 'ドラゴン' } }, filter: { civilization: 'fire', typeLabelIncludes: 'ドラグハート' } }, to: 'battle' }] }] })],
// 025（「表向きのカードを含むシールドが10以上」＝自分のシールドが10以上）
[/^各ターンの終わりに、表向きのカードを含むシールドが10(?:つ)?以上あれば、自分はゲームに勝つ。?$/,
  () => ({ abilities: [{ when: 'onTurnEnd', who: 'any', condition: { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '>=', right: 10 }, effects: [{ type: 'winGame' }] }] })],
// 028（1422行と同じ onGStrike）
[/^このクリーチャーの「G・ストライク」を使った時、相手のクリーチャーを1体選び、このターン、そのパワーを-6000する。?$/,
  () => ({ abilities: [{ when: 'onGStrike', effects: [{ type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, amount: -6000 }] }] })],
// 035 2行（onGravePut は置かれたカードが event。playFree が ref:'event' + anyZone で墓地の呪文を唱えられるかは要確認）
[/^各ターンに[1一]度、呪文がどこからでも相手の墓地へ置かれた時、自分がその呪文をコストを支払わずに唱えてもよい。?$/,
  () => ({ abilities: [{ when: 'onGravePut', who: 'opponent', filter: { cardType: 'spell' }, oncePerTurn: true, optional: true, effects: [{ type: 'playFree', target: { owner: 'opponent', zone: 'graveyard', count: 1, ref: 'event', anyZone: true }, as: 'spell' }] }] })],
[/^各ターンに[1一]度、クリーチャーがどこからでも相手の墓地へ置かれた時、(?:自分は)?カードを1枚引いてもよい。?$/,
  () => ({ abilities: [{ when: 'onGravePut', who: 'opponent', filter: { cardType: 'creature' }, oncePerTurn: true, optional: true, effects: [{ type: 'draw', count: 1 }] }] })],
// 041（「選び」は各2枚まで。どちらも効果の持ち主が選ぶ）
[/^このクリーチャーが出た時、各プレイヤーのマナゾーンにあるカードをそれぞれ2枚まで選び、裏向きにする。?$/,
  () => ({ abilities: [{ when: 'onSummon', effects: (['self', 'opponent'] as const).map((owner) => ({ type: 'turnFaceDown' as const, target: { owner, zone: 'mana' as const, count: 2, upTo: true, filter: { not: { faceDown: true } } } })) }] })],
// DM01（クリーチャーの進化判定は nonEvolution。山札の下に置いてから切る）
[/^このクリーチャーが出た時、自分の進化ではないクリーチャーをすべてと、自分の手札と墓地を山札に加えてシャッフルする。その後、(?:自分の)?山札の上から6枚を見る。その中から、クリーチャーを3体まで出し、残りを手札に加える。?$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [
    { type: 'move', target: { owner: 'self', zone: 'battle', count: 'all', filter: { cardType: 'creature', nonEvolution: true } }, to: 'deckBottom' },
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 'all', extraZones: ['graveyard'] }, to: 'deckBottom' },
    { type: 'shuffleDeck' },
    { type: 'lookAtTop', count: 6, pickCount: 3, pickFilter: { cardType: 'creature' }, pickTo: 'battle', restTo: 'hand' }] }] })],
// DM03（マナから進化クリーチャーを出す時の進化元選びが動くかは要確認）
[/^このクリーチャーが出た時、コスト8以下のジョーカーズの進化クリーチャーを2体まで、自分のマナゾーンから出す。その後、自分の山札の上から2枚をタップしてマナゾーンに置く。?$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [
    { type: 'move', target: { owner: 'self', zone: 'mana', count: 2, upTo: true, filter: { cardType: 'evolution', race: 'ジョーカーズ', maxCost: 8 } }, to: 'battle' },
    { type: 'deckTopTo', count: 2, to: 'mana', tapped: true }] }] })],
// 070 ハイパー・キャストオフ（文ごとなら読めるが、行全体では手動になる）
[/^自分のクリーチャーを1体選ぶ。それが超化獣であれば、次の自分のターンのはじめまで、そのハイパーモードを解放する。その後、選んだクリーチャーと相手のクリーチャー1体をバトルさせてもよい。?$/,
  () => ({ abilities: [{ when: 'onCast', effects: [
    { type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
    { type: 'unlockHyper', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen', filter: { hyperForm: true } } },
    { type: 'fight', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } }, fighter: 'chosen' } ] }] })],
// S05 ブラックXENARCH（タップしたクリーチャーが3体ない時は聞かない）
[/^各ターンの終わりに、このクリーチャーが自分の墓地にあり、自分のマナゾーンに闇のカードがあれば、自分のタップしているクリーチャーを3体破壊してもよい。そうしたら、このクリーチャーを自分の墓地から出す。?$/,
  () => ({ abilities: (['self', 'opponent'] as const).map((w): TriggeredAbility => ({ when: 'onTurnEnd', who: w, fromGrave: true, optional: true,
    condition: { type: 'and', conditions: [
      { type: 'compare', left: { who: 'self', zone: 'mana', filter: { civilization: 'darkness' } }, op: '>=', right: 1 },
      { type: 'compare', left: { who: 'self', zone: 'battle', filter: { cardType: 'creature', tapped: true } }, op: '>=', right: 3 } ] },
    effects: [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: 3, filter: { cardType: 'creature', tapped: true } } }, { type: 'putSelfIntoBattle' }] })) })],
// S04 Drache der'Zen（ハイパー面）
[/^自分の手札から呪文を唱えた時、その呪文を自分の墓地からもう一度、コストを支払わずに唱えてもよい。?$/,
  () => ({ abilities: [{ when: 'onSpellCast', who: 'self', castFrom: 'hand', optional: true, effects: [
    { type: 'playFree', target: { owner: 'self', zone: 'graveyard', count: 1, ref: 'event', filter: { cardType: 'spell' } }, as: 'spell' } ] }] })],
  [/^次の自分のターンのはじめまで、相手のクリーチャーが自分のシールドをブレイクした時、相手のシールドを1つ選んで墓地に置く。?$/, () => ({ abilities: [{ when: 'onCast', effects: [{ type: 'turnStatic', untilNextTurn: true, static: { type: 'onBreakThisTurn', foe: true, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 1 }, to: 'graveyard' }] } }] }] })],
  [/^相手のクリーチャーが自分のクリーチャーを攻撃する時、可能ならこのクリーチャーを攻撃する。?$/, () => ({ keywords: { attackLureCreature: true } })],
  [/^自分のクリーチャーが攻撃することによって、攻撃クリーチャー自身の能力がトリガーする時、1度のかわりに2度トリガーする。?$/, () => ({ statics: [{ type: 'doubleAttackTriggers' }] })],
  [/^このクリーチャーが攻撃する時、相手の手札を(\d+)枚見ないで選び、相手のクリーチャー1体を選ぶ。相手は選ばれた手札を好きな順序で、選ばれたクリーチャーの下に表向きで置く。?$/, (m) => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'handUnderCreature', count: n(m[1]) }] }] })],
  [/^このクリーチャーが攻撃する時、自分のマナゾーンにあるクリーチャーと同じ名前を持つクリーチャーを1体、自分の手札から出してもよい。?$/, () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'creature', nameInOwnMana: true } }, to: 'battle' }] }] })],
  [/^このクリーチャーが出た時、自分の手札の枚数以下のコストを持つ、水または火のカードを1枚、自分の手札から選んでもよい。そうしたら、そのカードをコストを支払わずに使う。?$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'playFromHandFree', maxCostHandSize: true, filter: { civilizations: ['water', 'fire'] } }] }] })],
  [/^このクリーチャーが攻撃する時、自分の山札の上から3枚を墓地に置く。その後、コストの合計が自分の墓地にあるカードの枚数以下になるよう、相手のクリーチャーを2体まで選び、破壊する。?$/, () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'deckTopTo', count: 3, to: 'graveyard' }, { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 2, upTo: true, filter: { cardType: 'creature' }, maxTotalCostCount: { who: 'self', zone: 'graveyard' } } }] }] })],
  [/^このクリーチャーが(?:相手)?プレイヤーを攻撃する時、自分の山札の上から3枚の中からコストの合計が(\d+)以下になるよう、超化獣を好きな数出す、残りを手札に加える。?$/, (m) => ({ abilities: [{ when: 'onAttack', condition: { type: 'attackingPlayer' }, effects: [{ type: 'revealPick', count: 3, filter: { race: '超化獣', cardType: 'creature' }, budget: n(m[1]), to: 'battle', restTo: 'hand' }] }] })],
  [/^このクリーチャーが出た時、自分の山札の上から3枚を表向きにする。?その中からコストが異なるクリーチャーを好きな数、?手札に加え、残りをマナゾーンに置く。?$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'revealPick', count: 3, filter: { cardType: 'creature' }, distinctCost: true, to: 'hand', restTo: 'mana' }] }] })],
  [/^このクリーチャーが攻撃する時、次の自分のターンのはじめまで、自分の超化獣クリーチャーすべてのハイパーモードを解放する。?$/, () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'unlockHyper', target: { owner: 'self', zone: 'battle', count: 'all', filter: { race: '超化獣' } } }] }] })],
  [/^自分のクリーチャーがバトルに勝った時、そのクリーチャーは相手のシールドを1つブレイクする。その後、自分の山札の上から1枚をシールド化する。?$/, () => ({ abilities: (['onBattleWin', 'onOtherBattleWin'] as const).map((when) => ({ when: when as TriggerEvent, who: 'self' as const, effects: [{ type: 'breakShields' as const, count: 1 }, { type: 'deckTopTo' as const, count: 1, to: 'shield' as const }] })) })],
  [/^このクリーチャーが出た時、相手のクリーチャーを2体選び、そのうち1体をもう1体の下に置く。?$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'stackTwo', who: 'opponent' }] }] })],
  [/^相手のクリーチャーが出る時、このターン、相手が自身の他のクリーチャーを2体以上出していれば、相手はかわりにそれをマナゾーンに置く。?$/, () => ({ statics: [{ type: 'enterInstead', who: 'opponent', to: 'mana', condition: count('opponent', 'battle', 2, { cardType: 'creature', enteredThisTurn: true }) }] })],
  [/^自分の墓地から出たクリーチャーはすべて、出たターンの間、相手プレイヤーを攻撃できる。?$/, () => ({ statics: [{ type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', filter: { enteredFrom: 'graveyard', enteredThisTurn: true } } }] })],
  [/^各ターンに1度、自分の他のクリーチャーが召喚によって出た時、それと同じ名前のクリーチャーを1体、自分のマナゾーンから出してもよい。?$/, () => ({ abilities: [{ when: 'onOtherSummon', who: 'self', oncePerTurn: true, condition: { type: 'entry', summoned: true } as Condition, effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: { cardType: 'creature', sameNameAsSubject: true } }, to: 'battle' }] }] })],
  [/^相手のクリーチャーの能力によって、このクリーチャーは離れない。?$/, () => ({ keywords: { cannotLeaveByOpponent: true } })],
  [/^シビルカウント(\d+)[:：]自分の光のクリーチャーまたは光のタマシードが合計\d+つ以上あれば、このクリーチャーのパワーを\+(\d+)し、「T・ブレイカー」と「このクリーチャーが攻撃する時、相手のクリーチャーを1体選び、シールド化してもよい」を与える。?$/, (m) => {
    const enough = count('self', 'battle', n(m[1]), { civilization: 'light', anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] });
    return { statics: [{ type: 'powerMod', amount: n(m[2]), appliesTo: { owner: 'self', filter: { selfOnly: true } }, condition: enough }, { type: 'grantKeyword', keywords: { breaker: 3 }, appliesTo: { owner: 'self', filter: { selfOnly: true } }, condition: enough }], abilities: [{ when: 'onAttack', condition: enough, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } }, to: 'shield' }] }] };
  }],
  [/^自分のクリーチャーが出た時または離れた時、相手は自身のクリーチャーを1体選び、破壊する。そうしなければ、相手は自身の手札を1枚選び、捨てる。?$/, () => {
    const effects: EffectDef[] = [{ type: 'conditional', condition: { type: 'compare', left: { who: 'opponent', zone: 'battle', filter: { cardType: 'creature' } }, op: '>=', right: 1 }, then: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, chooser: 'owner', filter: { cardType: 'creature' } } }], else: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'graveyard' }] }];
    return { abilities: (['onSummon', 'onOtherSummon', 'onLeave', 'onOtherLeave'] as const).map((when) => ({ when: when as TriggerEvent, effects })) };
  }],
  [/^このターンアンタップしたクリーチャー1体につき、このクリーチャーの召喚コストを(\d+)少なくする。ただし、コストは0以下にはならない。?$/, (m) => ({ selfCost: { amount: n(m[1]), per: { who: 'any', zone: 'battle', filter: { cardType: 'creature', untappedThisTurn: true } }, unit: 1, min: 1 } })],
  [/^このクリーチャーがシールドをブレイクする時、かわりに自分の山札の上から1枚をシールド化する。?$/, () => ({ keywords: { breakShieldizes: true } })],
  [/^コストを支払うかわりに水のカードを2枚自分の手札から捨て、このクリーチャーを召喚してもよい。?$/, () => ({ altPlays: [{ name: '水のカードを2枚捨てて召喚', cost: 0, condition: count('self', 'hand', 2, { civilization: 'water' }), payFirst: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 2, filter: { civilization: 'water' } }, to: 'graveyard' }] }] })],
  [/^自分のターン中、自分の他のクリーチャーすべてに「パワード・ブレイカー」を与え、自分の手札(?:にあるカード)?1枚につき、それらのパワーを\+(\d+)する。?$/, (m) => ({ statics: [
    { type: 'grantKeyword', keywords: { poweredBreaker: true }, appliesTo: { owner: 'self', filter: { excludeSelf: true } }, condition: not({ type: 'opponentTurn' }) },
    { type: 'powerMod', amount: n(m[1]), perCount: { who: 'self', zone: 'hand' }, appliesTo: { owner: 'self', filter: { excludeSelf: true } }, condition: not({ type: 'opponentTurn' }) },
  ] })],
  [/^各プレイヤーのターンの終わりに、そのターン、クリーチャーが攻撃していれば、そのプレイヤーはシールドを1つ選ぶ。そのシールドをブレイクする。?$/, () => ({ abilities: [
    { when: 'onTurnEnd', who: 'self', condition: { type: 'turnTally', what: 'attacks', who: 'self', min: 1 }, effects: [{ type: 'breakShields', count: 1, self: true }] },
    { when: 'onTurnEnd', who: 'opponent', condition: { type: 'turnTally', what: 'attacks', who: 'opponent', min: 1 }, effects: [{ type: 'breakShields', count: 1, ownerPicks: true }] },
  ] })],
  [/^このクリーチャーが出た時、自分のクリーチャー1体につき、次の効果を使ってもよい。?\s*▶相手のクリーチャーを1体選ぶ。その選んだクリーチャーとこのクリーチャーをバトルさせる。?$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'repeat', per: { who: 'self', zone: 'battle', filter: { cardType: 'creature' } }, unit: 1, effects: [{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } }, { type: 'fight', target: CHOSEN }] }] }] })],
// TD09 パーフェクト・アース
[/^自分のシールドゾーンにあるカードすべてに「S・トリガー」を与える。?$/, () => statics({ type: 'shieldTriggerGrant', filter: {} })],
// TF37 ベイB セガーレ（thenSelfTo:'mana' が自分をマナに置くことを確認）
[/^相手が、自身のマナゾーンにあるカードの枚数よりコストが大きいクリーチャーを出す時、相手はそれをかわりにマナゾーンに置き、その後、自分はこのクリーチャーをマナゾーンに置く。?$/, () => statics({ type: 'enterInstead', who: 'opponent', filter: { costAboveOwnerMana: true }, to: 'mana', thenSelfTo: 'mana' })],
  [/^このクリーチャーが出た時、自分の山札を見る。その中から3枚選び、残りをすべて墓地に置き、その後、選んだ3枚を好きな順序で山札に置く。?$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 99, pickCount: 3, pickTo: 'deckTop', mustPick: true, restTo: 'graveyard' }] }] })],
// TR06 フィオナ・フォレスト（excludeSelf が appliesTo で効くか確認）
[/^相手が自分のクリーチャーを選ぶ時、自分の他のドリームメイトは選ばれない$/,
  () => statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: { owner: 'self', filter: { race: 'ドリームメイト', excludeSelf: true } } })],
// TD01 サスペンス。原文は「全部唱えた後にまとめて相手が順番を決めて下へ」。after は1枚ずつ下に置くので順番選びは省略になる
[/^このクリーチャーが攻撃する時、相手の墓地にある呪文を3枚まで、自分がコストを支払わずに唱える。それらの呪文をすべて唱えた後、相手は好きな順序で山札の下に置く$/,
  () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'playFree', target: { owner: 'opponent', zone: 'graveyard', count: 3, upTo: true, filter: { cardType: 'spell' } }, as: 'spell', after: 'deckBottom' }] }] })],
// DM1 ハイパー・ザ・ジョニー。condition は前半・後半の両方にかける
[/^バトルゾーンまたはマナゾーンに自分のジョーカーズが合計5枚以上あれば、このクリーチャーはブロックされず、このクリーチャーの攻撃の後、相手のシールドとクリーチャーがなければ、自分はゲームに勝つ$/,
  () => {
    const jokers: Condition = { type: 'compare', left: { who: 'self', zone: 'battle', extraZones: ['mana'], withPermanents: true, filter: { race: 'ジョーカーズ' } }, op: '>=', right: 5 };
    return { statics: [{ type: 'grantKeyword', keywords: { unblockable: true }, condition: jokers }], abilities: [{ when: 'onAttackEnd', condition: { type: 'and', conditions: [jokers,
      { type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '==', right: 0 }, { type: 'compare', left: { who: 'opponent', zone: 'battle', filter: { cardType: 'creature' } }, op: '==', right: 0 }] }, effects: [{ type: 'winGame' }] }] };
  }],
  [/^自分のクリーチャーが攻撃する時、自分の山札の上から1枚をシールド化してもよい。その後、自分のシールドが10(?:つ|枚)以上なら、自分のシールドを好きな数(?:選び、)?表向きにする。?その中からクリーチャーをすべて出し、残りを手札に加える。ただし、その「S・トリガー」は使えない。?$/, () => ({ abilities: (['onAttack', 'onOtherAttack'] as const).map((when) => ({ when, effects: [{ type: 'optional' as const, effects: [{ type: 'deckTopTo' as const, count: 1, to: 'shield' as const }] }, { type: 'conditional' as const, condition: count('self', 'shield', 10), then: [
    { type: 'choose', target: { owner: 'self', zone: 'shield', count: 99, upTo: true } },
    { type: 'move', target: { ref: 'chosen', owner: 'self', zone: 'shield', count: 'all', filter: { cardType: 'creature' } }, to: 'battle' },
    { type: 'move', target: { ref: 'chosen', owner: 'self', zone: 'shield', count: 'all' }, to: 'hand' },
  ] }] })) })],
  [/^このクリーチャーが出た時、相手のシールドを2つ選ぶ。このクリーチャーは、相手のそれ以外のシールドをすべてブレイクする。その後、自分の手札を1枚捨ててもよい。そうしたら、次のターン、相手は2体以上クリーチャーを出せない。?$/, () => ({ abilities: [{ when: 'onSummon', effects: [
    { type: 'choose', target: { owner: 'opponent', zone: 'shield', count: 2 } },
    { type: 'breakAllButChosen' },
    { type: 'choose', target: { owner: 'self', zone: 'hand', count: 1, upTo: true } },
    { type: 'ifChosen', then: [{ type: 'move', target: { ref: 'chosen', owner: 'self', zone: 'hand', count: 'all' }, to: 'graveyard' }, { type: 'turnStatic', static: { type: 'playLimit', who: 'opponent', what: 'creature', max: 1 }, untilNextTurn: true, onlyOpponentTurn: true }] },
  ] }] })],
  [/^自分の手札を捨てた時、捨てた手札と同じコストを持つ相手のエレメントをすべて、?持ち主の手札に戻す。?$/, () => ({ abilities: [{ when: 'onDiscard', who: 'self', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { subjectRel: { stat: 'cost', cmp: 'eq' } } }, to: 'hand' }] }] })],
  [/^自分のシールドがブレイクされる時、かわりに自分のクリーチャーを1体タップしてもよい。?$/, () => ({ statics: [{ type: 'tapInsteadOfBreak' }] })],
  [/^このクリーチャーが召喚によって出た時、各プレイヤーのクリーチャーを最大1体ずつ選び.*シャッフルする。?$/, () => ({ abilities: [{ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true } as Condition, effects: [{ type: 'bottomAndRevive', who: 'self' }, { type: 'bottomAndRevive', who: 'opponent' }] }] })],
  [/^相手のクリーチャーが自分または自分のクリーチャーを攻撃する時、相手は自身のアンタップしているクリーチャーの中で、?パワーが一番小さいクリーチャーを1体選び、破壊する。?$/, () => ({ abilities: [{ when: 'onOtherAttack', who: 'opponent', effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, chooser: 'owner', filter: { cardType: 'creature', extremePower: 'lowest', extremeAmongUntapped: true } } }] }] })],
  [/^このターン、クリーチャーを1体、?自分のマナゾーンから召喚してもよい。そうしたら、このターン、そのクリーチャーに「マッハファイター」を与える。?$/, () => ({ abilities: [{ when: 'onCast', effects: [{ type: 'turnStatic', static: { type: 'summonFromZone', zone: 'mana', oncePerTurn: true, then: [{ type: 'grantKeyword', target: { ref: 'chosen', owner: 'self', zone: 'battle', count: 'all' }, keywords: { machFighter: true } }] } }] }] })],
  [/^自分の山札の上から3枚を表向きにする。こうして表向きにした無色カード1枚につき、このターン、自分のクリーチャー1体はシールドをさらに1つブレイクする。表向きにしたカードをすべて、?好きな順序で自分の山札の上か下のどちらかに置く。?$/, () => ({ abilities: [{ when: 'onCast', effects: [{ type: 'colorlessExtraBreak' }] }] })],
  [/^このクリーチャーを召喚する時、自分の手札を1枚捨ててもよい。こうして捨てた(?:手札|カード)のコストの数だけ、このクリーチャーの召喚コストを少なくする。ただし、コストは1以下にはならない。?$/, () => ({ altPlays: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => ({ name: 'コスト' + k + 'の手札を捨てて軽減', reduce: k, min: 1, condition: count('self', 'hand', 1, { minCost: k, maxCost: k }), payFirst: [{ type: 'move' as const, target: { owner: 'self' as const, zone: 'hand' as const, count: 1, filter: { minCost: k, maxCost: k } }, to: 'graveyard' as const }] })) })],
  [/^(?:鬼タイム[:：])?自分と相手のシールドの数が合計6つ以下なら、誰もシールドゾーンにカードを置けない。?$/, () => ({ statics: [{ type: 'noShieldEntry', condition: { type: 'compare', left: { who: 'any', zone: 'shield' }, op: '<=', right: 6 } }] })],
  [/^(?:バラバラエティ\d+[:：])?コストが異なる自分のエレメントが(\d+)つ以上あれば、クリーチャーがプレイヤーを攻撃する時、自分のクリーチャーをすべてアンタップする。?$/, (m) => {
    const enough: Condition = { type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true, distinctCost: true }, op: '>=', right: n(m[1]) };
    const effects: EffectDef[] = [{ type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all', filter: { cardType: 'creature' } } }];
    return { abilities: [{ when: 'onAttack', condition: { type: 'and', conditions: [{ type: 'attackingPlayer' }, enough] }, effects }, { when: 'onOtherAttackPlayer', who: 'any', condition: enough, effects }] };
  }],
  [/^相手のカードを使うコストを少なくする能力は無効になる。?$/, () => ({ statics: [{ type: 'noOpponentCostReduction' }] })],
  [/^自分のスノーフェアリー・?(?:クリーチャー)?すべてに「セイバー:スノーフェアリー」を与える。?$/, () => ({ replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: { race: 'スノーフェアリー', cardType: 'creature' }, instead: 'destroyOther', byFilter: { race: 'スノーフェアリー' }, optional: true }] })],
// 005 ペルフェクト（置換の filter はこのクリーチャー自身にも効く。パワー0以下は対象外）
[/^このクリーチャーが離れる時、そのパワーが0より大きければ、離れるかわりにとどまる$/, () => ({ replacements: [{ event: 'leaveBattle', subject: 'self', filter: { minPower: 1 }, instead: 'stay' }] })],
// 011 軽減。「出した」が離れたカードは数えられない（enteredThisTurn はバトルゾーンのみ）
[/^このターン中に出した自分の、自然のクリーチャー1体または自然のタマシード1つにつき、このクリーチャーの召喚コストを3少なくする。ただし、コストは0以下にはならない$/,
  () => ({ selfCost: { amount: 3, per: { who: 'self', zone: 'battle', withPermanents: true, filter: { civilization: 'nature', enteredThisTurn: true, anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } }, unit: 1, min: 1 } })],
// 013 アルカディアスP'S。oncePerTurn は発生源ごと（原文は同名すべてで1回なので、2体並ぶとずれる）
[/^相手の、?多色ではないクリーチャーが出る時、このターン中に相手のクリーチャーが1体も《聖鎧亜キング・アルカディアスP'S》の能力によって墓地に置かれていなければ、かわりにそのクリーチャーを墓地に置く$/,
  () => ({ statics: [{ type: 'enterInstead', who: 'opponent', filter: { multicolor: false }, to: 'graveyard', oncePerTurn: true }] })],
// 052 彼方の絆の前半。後半（手札から出してブロッカー）は既存の読み取りで通る。行全体が1行なので両方書く
[/^自分の山札の上から3枚を表向きにする。その中から光のクリーチャー、自然のクリーチャーを1体ずつ手札に加えてもよい。残りを好きな順序で山札の下に置く。その後、光または自然の、コスト3以下のクリーチャーを1体、自分の手札から出してもよい。次の自分のターンのはじめまで、そのクリーチャーに「ブロッカー」を与える$/,
  () => ({ abilities: [{ when: 'onCast', effects: [
    { type: 'lookAtTop', count: 3, pickCount: 1, pickTo: 'hand', pickFilter: { civilization: 'light', cardType: 'creature' }, more: [{ pickCount: 1, pickTo: 'hand', pickFilter: { civilization: 'nature', cardType: 'creature' } }], restTo: 'deckBottom' },
    { type: 'optional', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { civilizations: ['light', 'nature'], maxCost: 3, cardType: 'creature' } }, to: 'battle', grant: { keywords: { blocker: true }, untilNextTurn: true } }] } ] }] })],
// 072 バルチュリス。1178行の dm26sd1 版と同じ定義を、この言い回し（「その攻撃がこのターン2度目のクリーチャーによる攻撃」）にも当てる
[/^自分のクリーチャーが攻撃する時、このクリーチャーが自分の手札にあり、その攻撃がこのターン2度目のクリーチャーによる攻撃であれば、攻撃の後、このターン自分の《龍装者 ?バルチュリス》が出ていなければ、このクリーチャーを出してもよい$/,
  () => ({ handTriggers: [{ when: 'ownAttack', afterAttack: true, condition: { type: 'and', conditions: [{ type: 'nthAttackThisTurn', n: 2 }, { type: 'not', condition: { type: 'enteredNamedThisTurn', who: 'self', name: '龍装者バルチュリス' } }] } }] })],
// 081 テレポート・チャージャー
[/^自分の山札の上から5枚を見る。その中からカードを1枚、?自分の超次元ゾーンに置き、残りを好きな順序で山札の下に置く$/,
  () => ({ abilities: [{ when: 'onCast', effects: [{ type: 'lookAtTop', count: 5, pickCount: 1, pickTo: 'hyperspatial', mustPick: true, restTo: 'deckBottom' }] }] })],
  [/^相手がクリーチャーを選ぶ時、自分の他のオラクルがあれば、このクリーチャーは選べない。?$/, () => ({ statics: [{ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: { owner: 'self', filter: { selfOnly: true } }, condition: count('self', 'battle', 2, { race: 'オラクル' }) }] })],
  [/^各ターンに1度、クリーチャーがプレイヤーを攻撃する時、そのクリーチャー以下のコストのクリーチャーを1体、自分の手札から出してもよい$/, () => {
    const a = { optional: true, oncePerTurn: true, onceKey: 'gajirabute', effects: [{ type: 'move' as const, target: { owner: 'self' as const, zone: 'hand' as const, count: 1, upTo: true, filter: { cardType: 'creature' as const, subjectRel: { stat: 'cost' as const, cmp: 'le' as const } } }, to: 'battle' as const }] };
    return { abilities: [{ when: 'onAttack', condition: { type: 'attackingPlayer' }, ...a }, { when: 'onOtherAttackPlayer', who: 'any', ...a }] };
  }],
  [/^クリーチャーがプレイヤーを攻撃する時、自分のクリーチャーをすべてアンタップする$/, () => {
    const effects: EffectDef[] = [{ type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all', filter: { cardType: 'creature' } } }];
    return { abilities: [{ when: 'onAttack', condition: { type: 'attackingPlayer' }, effects }, { when: 'onOtherAttackPlayer', who: 'any', effects }] };
  }],
  [/^このクリーチャーが攻撃する時、自分の山札の上から3枚の中からコスト6以下で、自分のどのクリーチャーともコストが異なるクリーチャーを好きな数出してもよい、残りをすべて墓地に置く$/, () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'revealTopAll', count: 3, filter: { cardType: 'creature', maxCost: 6, costNotInOwnBattle: true }, to: 'battle', restTo: 'graveyard' }] }] })],
  [/^このクリーチャーが出た時、相手のシールドを1つ選び、持ち主のマナゾーンに置く。その後、こうしてマナゾーンに置いたカードのいずれかよりコストが小さいクリーチャーを1体、自分のマナゾーンから出してもよい$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 1 }, to: 'mana' }, { type: 'move', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: { cardType: 'creature', refCost: 'lt' } }, to: 'battle' }] }] })],
  [/^各ターン、はじめて自分の手札から召喚して出した他のクリーチャーに、そのターン「ヨビニオン」を与える$/, () => ({ abilities: [{ when: 'onOtherSummon', who: 'self', oncePerTurn: true, filter: { cardType: 'creature' }, effects: [{ type: 'yobinionFor', forced: true }] }] })],
  [/^各ターンに1度、自分が唱える呪文に「ハイパーエナジー」を与えてもよい。?$/, () => ({ statics: [{ type: 'spellHyperEnergy' }] })],
  [/^相手のターン中に、相手がマナゾーンにカードを置いた時またはカードを使った時、ターンの残りをとばす$/, () => ({ abilities: ['onManaPut', 'onPlay'].map((when) => ({ when: when as 'onManaPut' | 'onPlay', who: 'opponent' as const, condition: { type: 'opponentTurn' as const }, effects: [{ type: 'skipRestOfTurn' as const }] })) })],
  [/^クリーチャーが攻撃する時、自分のマナゾーンに闇、火の各文明があれば、自分の手札にあるこのクリーチャーを表向きにし、山札の下に置いてもよい。そうしたら、相手のパワー3000以下のクリーチャーを1体選び、破壊する$/, () => ({ handTriggers: [{ when: 'anyAttack', condition: { type: 'and', conditions: [count('self', 'mana', 1, { civilization: 'darkness' }), count('self', 'mana', 1, { civilization: 'fire' })] }, effects: [{ type: 'selfAction', action: 'deckBottom' }, { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', maxPower: 3000 } } }] }] })],
  [/^各ターンの終わりに、このターン、クリーチャーが攻撃していれば、そのプレイヤーはシールドを1つ選ぶ。そのシールドをブレイクする$/, () => ({ abilities: [
    { when: 'onTurnEnd', who: 'self', condition: { type: 'turnTally', what: 'attacks', who: 'self', min: 1 }, effects: [{ type: 'breakShields', count: 1, self: true }] },
    { when: 'onTurnEnd', who: 'opponent', condition: { type: 'turnTally', what: 'attacks', who: 'opponent', min: 1 }, effects: [{ type: 'breakShields', count: 1, ownerPicks: true }] },
  ] })],
  [/^鬼タイム:自分と相手のシールドの数が合計6つ以下なら、誰もシールドゾーンにカードを置けない$/, () => ({ statics: [{ type: 'noShieldEntry', condition: { type: 'compare', left: { who: 'any', zone: 'shield' }, op: '<=', right: 6 } }] })],
  [/^このクリーチャーを召喚する時、自分の手札またはシールドゾーンのカードを、最大1枚ずつ墓地に置いてもよい。こうして墓地に置いたカード1枚につき、このクリーチャーの召喚コストを1少なくする$/, () => ({ altPlays: ([['手札', ['hand']], ['シールド', ['shield']], ['手札とシールド', ['hand', 'shield']]] as const).map(([name, zones]) => ({ name: name + 'を墓地に置いて軽減', reduce: zones.length, payFirst: zones.map((zone) => ({ type: 'move' as const, target: { owner: 'self' as const, zone, count: 1 }, to: 'graveyard' as const })) })) })],
  [/^自分のコスト6以上のクリーチャーが出た時、次の自分のターンのはじめまで、そのクリーチャーのパワーをこのクリーチャーのパワーに加える$/, () => ({ abilities: (['onSummon', 'onOtherSummon'] as const).map((when) => ({ when, filter: { minCost: 6 }, effects: [{ type: 'powerMod' as const, target: 'self' as const, amount: 0, untilNextTurn: true, addSubjectPower: true }] })) })],
  [/^このクリーチャーがバトルする時、そのバトルの終わりまで、バトルしている相手クリーチャーのパワーを-(\d+)する。?$/, (m) => ({ keywords: { battleFoeDown: n(m[1]) } })],
  [/^バトル中、このクリーチャーが破壊された時、相手のシールドを1つブレイクしてもよい$/, () => ({ keywords: { battleDeathBreak: true } })],
  [/^このクリーチャーは、自分の手札から召喚できない$/, () => ({ keywords: { noSummonFromHand: true } })],
  [/^このクリーチャーが出た時、3枚以上のカードの上に進化していれば、相手は自身の手札をすべて捨てる。5枚以上のカードの上に進化していれば、次の自分のターンのはじめまで、相手のマナゾーンにあるすべてのカードのマナの数字を0にする$/, () => ({ abilities: [{ when: 'onSummon', effects: [
    { type: 'conditional', condition: { type: 'underCount', min: 3 }, then: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all' }, to: 'graveyard' }] },
    { type: 'conditional', condition: { type: 'underCount', min: 5 }, then: [{ type: 'foeManaZero' }] },
  ] }] })],
  [/^このクリーチャーが攻撃する時、文明を1つ選び、その文明を持つ相手のエレメントをすべて破壊する$/, () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'chooseOne', options: (['light', 'water', 'darkness', 'fire', 'nature'] as const).map((civ, i) => ({ label: '光水闇火自然'.slice(i, i === 4 ? 6 : i + 1), effects: [{ type: 'destroy' as const, target: { owner: 'opponent' as const, zone: 'battle' as const, count: 'all' as const, filter: { civilization: civ } } }] })) }] }] })],
  [/^デュエリスト(?:・リンク)?:?$/, () => ({})],
  [/^(シュタイン|バンキッシュ|キサラギ|ミロク|フィオナ)$/, (m) => ({ abilities: [{ when: 'onOtherSummon', who: 'self', effects: [{ type: 'duelistLink', race: m[1] }] }] })],
  [/^この呪文を唱えた後、墓地(?:に置く|の)?かわりに、?自分の《([^》]+)》1つの下に置く。?$/, (m) => ({ keywords: { spellUnderName: m[1] } })],
  [/^相手がカードを実行した時、自分は同じカードタイプのカードを1枚、?自分の手札からコストを支払わずに実行してもよい$/, () => ({ abilities: [{ when: 'onPlay', who: 'opponent', effects: [{ type: 'playFromHandFree', sameTypeAsSubject: true }] }] })],
  [/^自分のターンの終わりに、次のうち、このゲーム中、このタマシードの効果でまだ選んでいないものを1つ選ぶ.*自分はゲームに負ける。?$/, () => ({ abilities: [{ when: 'onTurnEnd', who: 'self', effects: [{ type: 'chooseOne', unchosenThisGame: true, options: [
    { label: '相手のシールドを1つ墓地に置く', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 1 }, to: 'graveyard' }] },
    { label: '相手は手札を2枚捨てる', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 2, chooser: 'owner' }, to: 'graveyard' }] },
    { label: '自分のシールドを2つ手札に加える', effects: [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 2 }, to: 'hand' }] },
    { label: '自分はゲームに負ける', effects: [{ type: 'loseGame' }] },
  ] }] }] })],
  [/^このクリーチャーが出た時、自分の山札の上から5枚を表向きに(?:し、|する。)その中から名前が異なるフィールドを好きな数手札に加える。その後、残りの中から1枚を自分の超次元ゾーンに、それ以外を好きな順序で山札の下に置く$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 5, pickCount: 5, pickTo: 'hand', pickFilter: { cardType: 'field' }, more: [{ pickCount: 1, pickTo: 'hyperspatial', mustPick: true }], restTo: 'deckBottom' }] }] })],
  [/^自分のクリーチャーが破壊される時、かわりにこのフィールドを《支配の邪道.?獄鬼夜城》側にしてもよい$/, () => ({ replacements: [{ event: 'leaveBattle', subject: 'anyOwn', filter: { cardType: 'creature' }, instead: 'flipSource', optional: true }] })],
  [/^この呪文を唱える時、自分の墓地にあるカードを好きな枚数、?超次元ゾーンに置いてもよい。こうして超次元ゾーンに置いたカード1枚につき、この呪文を唱えるコストを1少なくする。ただし、?コストは1以下にならない$/, () => ({ altPlays: [1, 2, 3, 4, 5, 6, 7, 8].map((k) => ({ name: '墓地' + k + '枚を超次元へ', reduce: k, min: 2, condition: count('self', 'graveyard', k), payFirst: [{ type: 'move' as const, target: { owner: 'self' as const, zone: 'graveyard' as const, count: k }, to: 'hyperspatial' as const }] })) })],
  [/^自分の最初のターンのはじめに、このフィールドが自分の手札にあれば、自分の手札にある他の(光|水|闇|火)または(光|水|闇|火)のカードを1枚表向きにしてもよい。そうしたら、このフィールドを出す$/, (m) => ({ handTriggers: [{ when: 'ownTurnStart', condition: { type: 'ownFirstTurn' }, cutIn: '', effects: [{ type: 'choose', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { civilizations: [CIV_JA[m[1]], CIV_JA[m[2]]] } }, reveal: true }, { type: 'ifChosen', then: [{ type: 'putSelfFromHand' }] }] }] })],
  [/^このカードが自分の手札にあり、相手のクリーチャーが3体以上あれば、この呪文に「S・バック:水または闇」を与える。?$/, () => ({ keywords: { sBack: ['water', 'darkness'], sBackIf: count('opponent', 'battle', 3, { cardType: 'creature' }) } })],
  [/^龍解:自分のクリーチャーがバトルに勝った時、それがそのターン中、自分のクリーチャーがバトルに勝った2度目なら、このドラグハートをクリーチャー側に裏返す$/, () => ({ abilities: [{ when: 'onOtherBattleWin', who: 'self', condition: { type: 'battleWinsThisTurn', count: 2 }, effects: DESTROY_FLIP }] })],
  [/^この呪文を自分の手札から唱えた後、墓地(?:に置く|の)かわりに、?表向きのまま自分のシールド1つの上に置く。?$/, () => ({ keywords: { spellToShieldTop: true } })],
  // 25ex2
  [/^このクリーチャーが出た時または自分のターンのはじめに、相手は自身の山札の上からクリーチャーが出るまで表向きにし、そのクリーチャーを墓地に置き、山札をシャッフルする。自分はこうして墓地に置いたクリーチャーの「このクリーチャーが出た時」で始まる能力をすべて使ってもよい$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'millFoeUntilCreature' }] }, { when: 'onTurnStart', who: 'self', effects: [{ type: 'millFoeUntilCreature' }] }] })],
  [/^相手のクリーチャーが攻撃するなら、その攻撃先は自分が選ぶ$/, () => statics({ type: 'chooseAttackTarget' })],
  [/^このクリーチャーが出た時、自分の山札の上から5枚を見て、文明を1つ選ぶ。その中から、選んだ文明を持つコスト10以下のクリーチャーを1体出してもよい。その後、このクリーチャーが召喚によって出ていたら、残りの中から選ばなかった各文明を持つコスト10以下のクリーチャーを1体ずつ出してもよい。残りを好きな順序で山札の下に置く$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'civPick', count: 5, maxCost: 10 }] }] })],
  [/^このクリーチャーが出た時、このクリーチャーの下にあるカード1枚につき、コスト3以下のドラグハートを1つ、自分の超次元ゾーンから出す。その中のウエポンはすべてこのクリーチャーに装備する$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'repeat', per: { who: 'self', zone: 'under' }, unit: 1, effects: [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, element: true, filter: { typeLabelIncludes: 'ドラグハート', maxCost: 3 } }, to: 'battle' }] }, { type: 'equipChosenWeapon', to: 'self', all: true }] }] })],
  [/^このクリーチャーが出た時、相手の手札を1枚見ないで選び、持ち主の超次元ゾーンに置く。その後、次のうちいずれか1つを選ぶ.*それが超次元ゾーンを離れるまで、このクリーチャーはそのクリーチャーになる$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'echoFoeHand' }] }] })],
  [/^自分は、?その中でコストが一番大きいクリーチャー以上のコストを持つクリーチャーを1体、自分の手札からコストを支払わずに召喚してもよい$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'creature', geMaxCostOfChosen: true } }, to: 'battle' }] }] })],
  [/^相手のクリーチャーが攻撃する時、自分の山札の上から2枚を超次元ゾーンに置いてもよい。その中にそのクリーチャーと同じコストのカードがあれば、その攻撃を中止する$/, () => ({ abilities: [{ when: 'onOtherAttack', who: 'opponent', optional: true, effects: [{ type: 'deckTopTo', count: 2, to: 'hyperspatial' }, { type: 'conditional', condition: { type: 'chosenMatches', filter: { costOfAttacker: true }, any: true }, then: [{ type: 'cancelAttack' }] }] }] })],
  [/^このクリーチャーが(?:バトルゾーンに)?出た時、相手は自身の山札の上から3枚を表向きにする。こうして表向きにしたカード1枚につき、自分はそのカードと同じコストの相手のクリーチャーを1体選んでもよい。相手は表向きにしたカードと選ばれたクリーチャーを、好きな順序で山札の下に置く$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'popcorn' }] }] })],
  [/^この呪文を自分の手札から唱えた後、墓地(?:に置く|の)かわりに、?表向きのまま自分のシールド1つの上に置く。?$/, () => ({ keywords: { spellToShieldTop: true } })],
  [/^このクリーチャーが出た時、自分の山札の上から6枚を見る。その中から2枚を手札に加え、残りを好きな順序で山札の下に置く。その後、自分の手札を1枚、(?:表向きにして|相手に見せて)もよい。そうしたら、その(?:表向きにした|見せた)カードと同じコストの相手のクリーチャーを1体選び、持ち主の手札に戻す$/, () => ({ abilities: [{ when: 'onSummon', effects: [
    { type: 'lookAtTop', count: 6, pickCount: 2, pickTo: 'hand', mustPick: true, restTo: 'deckBottom' },
    { type: 'choose', target: { owner: 'self', zone: 'hand', count: 1, upTo: true }, reveal: true },
    { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', refCost: 'eq' } }, to: 'hand' }] },
  ] }] })],
// 011 ジャックポット・エントリー（呪文。LINES）。言い換えで「ドラゴン・クリーチャー・クリーチャー」が出る
[/^自分の山札の上から、自分のマナゾーンにあるドラゴン(?:・クリーチャー)+の数と同じ枚数見る。その中からコスト8以下の進化ではないドラゴン(?:・クリーチャー)+を1体出してもよい。残りを好きな順序で山札の下に置く$/,
  () => ({ abilities: [{ when: 'onCast', effects: [{ type: 'lookAtTop', count: 0, countOf: { who: 'self', zone: 'mana', filter: { cardType: 'creature', race: 'ドラゴン' } }, pickCount: 1, pickTo: 'battle', pickFilter: { cardType: 'creature', nonEvolution: true, maxCost: 8, race: 'ドラゴン' }, restTo: 'deckBottom' }] }] })],
// 007 カチコミ入道
[/^このクリーチャーが出た時、タマシードから進化していれば、相手のクリーチャーを1体選んでもよい。その選んだクリーチャーとこのクリーチャーをバトルさせる$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'conditional', condition: { type: 'underHas', filter: { cardType: 'tamaseed' } }, then: [
    { type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } },
    { type: 'fight', target: CHOSEN }] }] }] })],
[/^自分のターンの終わりに、このターン、このクリーチャーがシールドをブレイクしていたら、このクリーチャーを手札に戻す$/,
  () => ({ abilities: [{ when: 'onTurnEnd', who: 'self', effects: [{ type: 'conditional', condition: { type: 'brokeShieldThisTurn' }, then: [{ type: 'selfAction', action: 'hand' }] }] }] })],
// 002 アビスベル=ジャシン帝（costMod の fromZone:'graveyard' は既存）
[/^自分の墓地にあるクリーチャーの召喚コストを(\d+)少なくする。ただし、コストは0以下にはならない$/,
  (m) => statics({ type: 'costMod', amount: -n(m[1]), minCost: 1, fromZone: 'graveyard', appliesTo: { owner: 'self', filter: { cardType: 'creature' } } })],
  [/^進化V:闇のクリーチャー1体と火のクリーチャー1体の上に重ねつつ置く$/, () => ({ evolveSpec: { zones: ['battle'], count: 2, filter: { cardType: 'creature', civilizations: ['darkness', 'fire'] }, slots: [{ cardType: 'creature', civilization: 'darkness' }, { cardType: 'creature', civilization: 'fire' }] } })],
  [/^相手は自身の超次元ゾーンからクリーチャーを出せず、自身の超次元ゾーンにあるクリーチャーと同じ名前のクリーチャーを出せない$/, () => statics({ type: 'noHyperspatialEntry' })],
  [/^このクリーチャーが離れた時、相手の超次元ゾーンにある、?コストが一番小さいクリーチャーを1体選ぶ。相手はそれを出してもよい$/, () => ({ abilities: [{ when: 'onLeave', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hyperspatial', count: 1, upTo: true, chooser: 'opponent', filter: { cardType: 'creature', lowestCost: true } }, to: 'battle' }] }] })],
  [/^このクリーチャーが出た時、コスト(\d+)以下の進化フェニックス・(?:クリーチャー)+を1体、進化条件を無視して自分の手札からこのクリーチャーの上に置いてもよい。そうしたら、このターンの終わりにこのクリーチャーを破壊する$/, (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'evolveOntoSelf', count: 1, nameIncludes: '', fromHandMaxCost: n(m[1]), filter: { cardType: 'evolution', race: 'フェニックス' }, ignoreBase: true, destroyAtEnd: true }] }] })],
  [/^このクリーチャーから進化できるコスト(\d+)以下のクリーチャーを1体、自分の墓地からこのクリーチャーの上に置いてもよい$/, (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'evolveOntoSelf', count: 1, nameIncludes: '', fromHandMaxCost: n(m[1]), fromZone: 'graveyard' }] }] })],
  [/^相手のパワーが12000より小さいクリーチャーが出て、その能力がトリガーする時、これが進化クリーチャーなら、かわりにその能力はトリガーしない$/, () => statics({ type: 'suppressEnterTriggers', filter: { maxPower: 11999 }, condition: { type: 'selfIsEvolution' } })],
  [/^自分の墓地にある好きな数のクリーチャーを、好きな数のフェニックス・(?:クリーチャー)+の下に置いてもよい$/, () => SPELL([{ type: 'moveUnderMany', from: 'graveyard', host: { race: 'フェニックス', cardType: 'creature' } }])],
  [/^このクリーチャーの攻撃の終わりに、このクリーチャーの下にあるカードを好きな数、自分の他のNEOクリーチャーまたは進化クリーチャー1体の下に置いてもよい$/, () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'afterAttack', effects: [{ type: 'moveUnderMany', from: 'self', host: NEO_OR_EVO }] }] }] })],
  [/^自分の、?NEOクリーチャーまたは進化クリーチャーが出た時、このクリーチャーを、自分の墓地からそのクリーチャーの下に置いてもよい$/, () => ({ abilities: [{ when: 'onOtherSummon', who: 'self', filter: NEO_OR_EVO, fromGrave: true, optional: true, effects: [{ type: 'tuckUnder', from: 'graveyard', host: 'event', self: true }] }] })],
  [/^自分のパワー12000以上の(?:クリーチャー)+は、バトルに負けた時以外、?離れない$/, () => statics({ type: 'grantKeyword', keywords: { leaveOnlyByBattle: true }, appliesTo: { owner: 'self', filter: { cardType: 'creature', minPower: 12000 } } })],
  [/^自分の山札の上から3枚を表向きにする。こうして表向きにしたフェニックス・(?:クリーチャー)+1体につき1ターン、このターンの後に自分のターンを追加する$/, () => SPELL([{ type: 'extraTurnPerTop', count: 3, race: 'フェニックス' }])],
  [/^自分の山札をシャッフルし、上から1枚を表向きにする。それがパワー12000以上のクリーチャーなら、タップして出してもよい。次の自分のターンのはじめまで、相手のクリーチャーが攻撃する時、可能ならそのクリーチャーを攻撃する$/, () => SPELL([{ type: 'revealTopLure', minPower: 12000 }])],
  [/^次の自分のターンのはじめまで、その捨てたカードと同じコストの相手のクリーチャーはすべて、攻撃もブロックもできない$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lockCostOfChosen', attackBlock: true }] }] })],
  [/^種族を1つ選び、自分の山札を見る。その中から、選んだ種族を持ち名前が異なるクリーチャーを3体まで表向きにする。その後、自分の山札をシャッフルし、それらを好きな順序で山札の上に置く$/, () => SPELL([{ type: 'raceTopThree', count: 3 }])],
  [/^このクリーチャーが、好きな文明の好きな種族であるかのように、このクリーチャーからフェニックス・(?:クリーチャー)+を進化させてもよい$/, () => ({ keywords: { anyEvolutionBase: true } })],
  [/^それがこのクリーチャーの下にあった最後の1枚でフェニックス・カードなら、自分はゲームに勝つ$/, () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'winIfLastUnder', race: 'フェニックス' }] }] })],
  [/^自分のクリーチャーが出た時、自然の、?パワーが12000以上で、そのクリーチャーよりコストが1小さいクリーチャーを1体、自分のマナゾーンから出してもよい$/, () => {
    const effects: EffectDef[] = [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: { cardType: 'creature', civilization: 'nature', minPower: 12000, subjectRel: { stat: 'cost', cmp: 'oneLess' } } }, to: 'battle' }];
    return { abilities: [{ when: 'onSummon', effects }, { when: 'onOtherSummon', who: 'self', effects }] };
  }],
  [/^このクリーチャーが出た時、自分の手札から好きな枚数のシノビ・カードを表向きにしてもよい。こうして表向きにしたカードと自分のシノビそれぞれにつき、このターン、相手のクリーチャーすべてのパワーを-1000する$/, () => ({ abilities: [{ when: 'onSummon', effects: [
    { type: 'choose', target: { owner: 'self', zone: 'hand', count: 99, upTo: true, filter: { race: 'シノビ' } }, reveal: true },
    { type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature' } }, amount: -1000, perChosen: {} },
    { type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature' } }, amount: -1000, perCount: { who: 'self', zone: 'battle', filter: { race: 'シノビ', cardType: 'creature' } } },
  ] }] })],
  // 25ex1
  [/^各ターンに[1一]度、相手がクリーチャーではないカードを実行する時、かわりにそのカードを持ち主のマナゾーンに置いてもよい。?$/, () => statics({ type: 'enterInstead', who: 'opponent', to: 'mana', anyCard: true, nonCreatureOnly: true, optional: true, oncePerTurn: true })],
  [/^相手はターンを追加できない$/, () => statics({ type: 'cannotExtraTurn' })],
  [/^自分の水のクリーチャーが(\d+)体以上あれば、自分はゲームに勝つ$/, (m) => statics({ type: 'winWhen', condition: count('self', 'battle', n(m[1]), { civilization: 'water', cardType: 'creature' }) })],
  [/^このクリーチャーが出た時、自分の山札の上から5枚を見る。その中から1枚をシールド化し、1枚を手札に加え、残りを1枚ずつ、?マナゾーン、墓地、このクリーチャーの下に置く$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 5, pickCount: 1, pickTo: 'shield', mustPick: true, more: [{ pickCount: 1, pickTo: 'hand', mustPick: true }, { pickCount: 1, pickTo: 'mana', mustPick: true }, { pickCount: 1, pickTo: 'graveyard', mustPick: true }, { pickCount: 1, pickTo: 'under', mustPick: true }], restTo: 'deckBottom' }] }] })],
  [/^このクリーチャーが出た時、自分の山札の上から3枚を見る。そのうちの1枚をシールド化し、残りを1枚ずつマナゾーンとこのクリーチャーの下に置く$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 3, pickCount: 1, pickTo: 'shield', mustPick: true, more: [{ pickCount: 1, pickTo: 'mana', mustPick: true }, { pickCount: 1, pickTo: 'under', mustPick: true }], restTo: 'graveyard' }] }] })],
  [/エンジェル・コマンド.*こうして出さなければ、それをシールド化する$/, () => ({ abilities: [{ when: 'onTurnStart', who: 'self', optional: true, effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'battle', pickFilter: { race: 'エンジェル・コマンド' }, restTo: 'shield' }] }] })],
  [/^このクリーチャーが、?進化して出た時、?または進化元になる時、相手のクリーチャーを1体選んでもよい。そのクリーチャーを持ち主の手札に戻すか、マナゾーンに置くか、シールド化する$/, () => {
    const effects: EffectDef[] = [{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } }, { type: 'chooseOne', options: (['hand', 'mana', 'shield'] as const).map((to) => ({ label: to === 'hand' ? '手札に戻す' : to === 'mana' ? 'マナゾーンに置く' : 'シールド化する', effects: [{ type: 'move' as const, target: CHOSEN, to }] })) }];
    return { abilities: [{ when: 'onSummon', condition: { type: 'selfIsEvolution' }, effects }, { when: 'onEvolved', effects }] };
  }],
// 009 超神星ライラ・ボルストーム（相手マナの選択者は能力の持ち主）
[/^(?:メテオバーン[:：])?このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを1枚、?墓地に置いてもよい。そうしたら、進化ではないドラゴン(?:・クリーチャー)+を1体、自分の手札から出し、相手のパワー5000以下のクリーチャーを1体選んで破壊し、相手のマナゾーンにあるカードを1枚選んで持ち主の墓地に置く$/,
  () => ({ abilities: [{ when: 'onAttack', optional: true, effects: [{ type: 'discardUnder', count: 1 }, { type: 'ifChosen', then: [
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { nonEvolution: true, race: 'ドラゴン', cardType: 'creature' } }, to: 'battle' },
    { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { maxPower: 5000 } } },
    { type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1 }, to: 'graveyard' } ] }] }] })],
// 015 ハッポウマントラ。「バトル中破壊されない」は既存の battleImmuneVsPowerAtMost。このターン限りで付く
[/^自分のシノビがクリーチャーを攻撃する時、このターン、その攻撃クリーチャーに「スレイヤー」を与え、そのクリーチャーはバトル中、破壊されない$/, () => {
  const k = { slayer: true, battleImmuneVsPowerAtMost: 999_999_999 };
  const condition: Condition = { type: 'not', condition: { type: 'attackingPlayer' } };
  return { abilities: [
    { when: 'onAttack', filter: { race: 'シノビ' }, condition, effects: [{ type: 'grantKeyword', target: 'self', keywords: k }] },
    { when: 'onOtherAttack', filter: { race: 'シノビ' }, condition, effects: [{ type: 'grantKeyword', target: EVENT, keywords: k }] } ] };
}],
// 019 ムクジュメッド
[/^各ターンに[1一]度、自分のシノビが離れる時、かわりにとどまらせてもよい$/, () => ({ replacements: [{ event: 'leaveBattle', subject: 'anyOwn', filter: { race: 'シノビ' }, instead: 'stay', optional: true, oncePerTurn: true }] })],
// 022 アストラル・ハート
[/^このクリーチャーが出た時、カードを3枚引く。その後、このクリーチャーがサイバー・カードから進化していなければ、自分の手札を3枚、好きな順序で山札の上に置く$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'draw', count: 3 }, { type: 'conditional', condition: { type: 'not', condition: { type: 'underHas', filter: { race: 'サイバー' } } }, then: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 3 }, to: 'deckTop' }] }] }] })],
// 024 激流連鎖（注釈文つきで来るならキーを合わせる）。「残りを好きな順序で上に」は restTo 'top'
[/^激流連鎖(?:[（(].*[）)])?$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 2, pickCount: 2, pickTo: 'battle', pickFilter: { cardType: 'creature', relativeToSource: { stat: 'cost', cmp: 'less' } }, restTo: 'top', ordered: true }] }] })],
// 032 献身の決闘
[/^この呪文の「G・ストライク」を使った時、相手のパワー3000以下のクリーチャーをすべて、持ち主のマナゾーンに置いてもよい$/,
  () => ({ abilities: [{ when: 'onGStrike', optional: true, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature', maxPower: 3000 } }, to: 'mana' }] }] })],
// 045 マキビシマントラ。onShieldBroken は1枚ごとに出るので、1回のブレイクにつき1度の onOtherBreak を使う
[/^相手のクリーチャーが自分のシールドを1つ以上ブレイクした時、相手は自身のアンタップしているクリーチャーを1体選んで破壊する$/,
  () => ({ abilities: [{ when: 'onOtherBreak', who: 'opponent', effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, chooser: 'owner', filter: { cardType: 'creature', untapped: true } } }] }] })],
// 027（discardUnder が lastChosen を残すかは要確認。残すなら conditional で見られる）
[/^(?:メテオバーン[:：])?このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを1枚、?墓地に置いてもよい。それが進化ではないクリーチャーなら自分の墓地から出す。このターン、そのクリーチャーに「スピードアタッカー」を与える。このターンの終わりに、そのクリーチャーを破壊する$/,
  () => ({ abilities: [{ when: 'onAttack', optional: true, effects: [{ type: 'discardUnder', count: 1 }, { type: 'conditional', condition: { type: 'chosenMatches', filter: { cardType: 'creature', nonEvolution: true } }, then: [
    { type: 'putIntoBattle', target: CHOSEN, grant: { keywords: { speedAttacker: true } } },
    { type: 'atTurnEnd', effects: [{ type: 'destroy', target: CHOSEN }] } ] }] }] })],
// SP5 Disメイデン：「そのターン最初の多色」は oncePerTurn で近似（このクリーチャーが出る前に多色を置いた場合はずれる）
[/^各ターン、はじめて自分が多色カードを自分のマナゾーンに置いた時、そのカードをアンタップする$/,
  () => ({ abilities: [{ when: 'onManaPut', filter: { multicolor: true }, oncePerTurn: true, effects: [{ type: 'untap', target: { owner: 'self', zone: 'mana', count: 'all', ref: 'event' } }] }] })],
// 049 タテロール。textParser 4345行の evoOrTap が先に拾うので、本文だけの形で足す（出た時・進化元になる時の両方に使われる）
[/^このクリーチャーが出た時、相手のクリーチャーを1体選んでもよい。そのクリーチャーを持ち主の手札に戻すか、マナゾーンに置くか、シールド化する$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } }, { type: 'chooseOne', options: (['hand', 'mana', 'shield'] as const).map((to) => ({ label: to === 'hand' ? '手札に戻す' : to === 'mana' ? 'マナゾーンに置く' : 'シールド化する', effects: [{ type: 'move' as const, target: CHOSEN, to }] })) }] }] })],
// 062 ♪甘くなき
[/^相手のクリーチャーを1体選ぶ。相手はそれを山札の上か下に置く$/,
  () => SPELL([{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }, { type: 'ownerTopOrBottom' }])],
  [
    /^自分のクリーチャーを(\d+)体まで選ぶ。このターンの終わりに、それらをアンタップしてもよい$/,
    (m) => SPELL([
      { type: 'choose', target: { owner: 'self', zone: 'battle', count: n(m[1]), upTo: true, filter: { cardType: 'creature' } } },
      { type: 'atTurnEnd', effects: [{ type: 'optional', effects: [{ type: 'untap', target: CHOSEN }] }] },
    ]),
  ],
  [
    /^このクリーチャーが出た時、次の自分のターンのはじめまで、自分のシールドは、このクリーチャーがタップしていれば離れない$/,
    () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'turnStatic', static: { type: 'shieldsStay' }, untilNextTurn: true }] }] }),
  ],
  [
    /^各ターンに(?:一|1)度、名前に《([^》]+)》とある自分のクリーチャーの召喚コストを(\d+)少なくしてもよい。ただし、?コストは(\d+)以下に(?:は)?ならない$/,
    (m) => statics({ type: 'costMod', amount: -n(m[2]), minCost: n(m[3]) + 1, oncePerTurn: true, appliesTo: { owner: 'self', filter: { cardType: 'creature', nameIncludes: m[1] } } }),
  ],
// 25rp3 / 25rp4 / 25sp2
  [/^自分のターンのはじめに、このターンにアンタップした自分のクリーチャー1体につき、相手は自身のアンタップしているクリーチャーを1体選び、タップする。その後、相手のアンタップしているクリーチャーがなければ、自分の山札の上から2枚をシールド化してもよい$/, () => ({ abilities: [{ when: 'onTurnStart', who: 'self', effects: [
    { type: 'choose', target: { owner: 'self', zone: 'battle', count: 'all', filter: { cardType: 'creature', untappedAtStart: true } } },
    { type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 1, countOfChosen: true, countExact: true, chooser: 'owner', filter: { cardType: 'creature', untapped: true } } },
    { type: 'conditional', condition: cmp('opponent', 'battle', '<=', 0, { cardType: 'creature', untapped: true }), then: [{ type: 'optional', effects: [{ type: 'addShieldFromDeck', count: 2 }] }] },
  ] }] })],
  [/^このクリーチャーが出た時、相手のクリーチャーを3体まで選ぶ。相手はそのうち1体をシールド化し、1体をマナゾーンに置き、1体を手札に戻す$/, () => ({ abilities: [{ when: 'onSummon', effects: [
    { type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 3, upTo: true, filter: { cardType: 'creature' } } },
    { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, chooser: 'owner', ref: 'chosen', refPick: true }, to: 'shield' },
    { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, chooser: 'owner', ref: 'chosen', refPick: true }, to: 'mana' },
    { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'chosen' }, to: 'hand' },
  ] }] })],
  [/^自分のシールドが離れる時、カードがこのクリーチャーの下にあれば、かわりに下にあるカードをすべて墓地に置いてもよい$/, () => ({ keywords: { shieldSaveByUnder: true } })],
  [/^相手は、?自身の山札から手札以外のゾーンにカードを置けない$/, () => statics({ type: 'deckOnlyToHand' })],
  [/^自分のクリーチャーを1体選ぶ。このターン、そのクリーチャーがシールドをブレイクした時、カードを1枚、自分の、?手札または山札の上からシールド化する$/, () => SPELL([
    { type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
    { type: 'turnStatic', static: { type: 'onBreakThisTurn', chosenOnly: true, effects: [{ type: 'chooseOne', options: [
      { label: '手札から', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'shield' }] },
      { label: '山札の上から', effects: [{ type: 'addShieldFromDeck', count: 1 }] },
    ] }] } },
  ])],
  [/^このクリーチャーは、?このターン自分がクリーチャーではないカードを実行していなければ召喚できない$/, () => ({ keywords: { summonNeedsNonCreaturePlayed: true } })],
  [/^自分のドラゴンが出た時、パワーの合計がそのドラゴンより少なくなるように相手のクリーチャーを好きな数選び、破壊する$/, () => {
    const effects: EffectDef[] = [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 99, upTo: true, maxTotalPowerBelowEvent: true } }];
    const filter = { race: 'ドラゴン' };
    return { abilities: [{ when: 'onSummon', who: 'self', filter, effects }, { when: 'onOtherSummon', who: 'self', filter, effects }] };
  }],
  // テラ・スザーク：4つのゾーンから最大1枚ずつ。組み合わせを別のコストとして並べる
  [/^このクリーチャーを召喚する時、自分の、手札、クリーチャー、タマシード、シールドを、最大1つずつ選び、墓地に置いてもよい。こうして選んだ数だけ、このクリーチャーの召喚コストを1少なくする$/, () => {
    const parts = [
      { label: '手札', zone: 'hand' as const, min: 2, filter: undefined },
      { label: 'クリーチャー', zone: 'battle' as const, min: 1, filter: { cardType: 'creature' } as CardFilter },
      { label: 'タマシード', zone: 'battle' as const, min: 1, filter: { cardType: 'tamaseed' } as CardFilter },
      { label: 'シールド', zone: 'shield' as const, min: 1, filter: undefined },
    ];
    return { altPlays: Array.from({ length: 15 }, (_, i) => parts.filter((_p, k) => (i + 1) & (1 << k))).map((use) => ({
      name: use.map((p) => p.label).join('・') + 'を墓地', reduce: use.length, min: 1,
      condition: { type: 'and' as const, conditions: use.map((p) => count('self', p.zone, p.min, p.filter)) },
      payFirst: use.map((p) => ({ type: 'move' as const, target: { owner: 'self' as const, zone: p.zone, count: 1, ...(p.filter ? { filter: p.filter } : {}) }, to: 'graveyard' as const })),
    })) };
  }],
  [/^自分のターンに1度、相手のクリーチャーが出る時、自分の手札が1枚以下なら、かわりにそのクリーチャーを墓地に置いてもよい$/, () => statics({ type: 'enterInstead', who: 'opponent', to: 'graveyard', optional: true, oncePerTurn: true, duringTurn: 'self', condition: cmp('self', 'hand', '<=', 1) })],
  [/^各ターンに1度、相手がクリーチャーではないカードを実行する時、このエレメントがタップしていれば、かわりにそのカードを持ち主のマナゾーンに置いてもよい$/, () => statics({ type: 'enterInstead', who: 'opponent', to: 'mana', anyCard: true, nonCreatureOnly: true, optional: true, oncePerTurn: true, condition: { type: 'selfTapped' } })],
  [/^このクリーチャーが出る時、相手のクリーチャーを1体選んでもよい。そうしたら、このクリーチャーはそのクリーチャーとして出る。このターンの終わりまで、このクリーチャーはその選んだクリーチャーである$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } }, { type: 'becomeChosen', filter: { cardType: 'creature' }, thisTurn: true }] }] })],
  [/^自分のターンのはじめに、相手のクリーチャーを1体選んでもよい。そうしたら、このターンの終わりまで、このクリーチャーはその選んだクリーチャーになる$/, () => ({ abilities: [{ when: 'onTurnStart', who: 'self', effects: [{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } }, { type: 'becomeChosen', filter: { cardType: 'creature' }, thisTurn: true }] }] })],
  [/このクリーチャーの名前が《究極の虚.{0,12}》で、これが3つの異なるソウルを持っていれば/, () => ({ abilities: [{ when: 'onAttack', condition: { type: 'and', conditions: [{ type: 'selfMatches', filter: { nameEquals: '究極の虚ジャシン=ヴリドガルド' } }, { type: 'soulKinds', min: 3 }] }, effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature' } } }, { type: 'breakShields', count: 5, upTo: true }] }] })],
  [/^このクリーチャーが「D・D・D」によって出た時、自分の山札をシャッフルし、上から1枚を表向きにする。それをコストを支払わずに実行してもよい。そうしなければ、手札に加えるかマナゾーンに置く$/, () => ({ abilities: [{ when: 'onSummon', condition: { type: 'selfEnteredByAlt', name: 'D・D・D' }, effects: [{ type: 'shuffleDeck' }, { type: 'revealTopUseOr' }] }] })],
  [/^自分のクリーチャーがすべての文明を持つかのように、その上に進化クリーチャーを置いてもよい$/, () => statics({ type: 'evolveAnyCiv' })],
  [/^このエレメントが離れる時、これがアンタップしていれば、かわりにこれをタップしてもよい$/, () => ({ replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'tapSelf', optional: true, condition: { type: 'not', condition: { type: 'selfTapped' } } }] })],
  [/^このエレメントが離れる時、かわりにタップしてマナゾーンに置いてもよい$/, () => ({ replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'toMana', tapped: true, optional: true }] })],
  [/^このクリーチャーは、このクリーチャー以下のコストのカードによって相手に選ばれない$/, () => ({ keywords: { untargetableByLeCost: true } })],
  [
    /^このクリーチャーが出た時または攻撃する時、カードを1枚、自分の墓地から、?自分の、?NEOクリーチャーまたは進化クリーチャーの下に置く$/,
    () => ({ abilities: (['onSummon', 'onAttack'] as const).map((when) => ({ when, effects: [{ type: 'move' as const, target: { owner: 'self' as const, zone: 'graveyard' as const, count: 1 }, to: 'under' as const, host: NEO_OR_EVO }] })) }),
  ],
[/^このクリーチャーが出た時、相手のクリーチャーを1体選ぶ。その選んだクリーチャーを持ち主の手札に戻してもよい。その後、その選んだクリーチャー以下のコストを持つクリーチャーを1体、自分の墓地から出す$/, () => BUILT_IN_LINE_DEFS['このクリーチャーが出た時、相手のクリーチャーを1体選ぶ。その選んだクリーチャーを相手の手札に戻してもよい。その後、その選んだクリーチャーのコスト以下のクリーチャーを1体、自分の墓地から出す。']],
// SP3 チェインレックス（自身はコスト10固定→8。他はイベントのクリーチャーを選んで refCostPlus:-2）
[/^このクリーチャーまたは自分の他の自然のクリーチャーが出た時、その出たクリーチャーよりコストが2小さい自然のクリーチャーを1体、自分のマナゾーンから出(?:す|してもよい)$/, () => ({ abilities: [
  { when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: { civilization: 'nature', cardType: 'creature', minCost: 8, maxCost: 8 } }, to: 'battle' }] },
  { when: 'onOtherSummon', filter: { civilization: 'nature', cardType: 'creature' }, effects: [{ type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, ref: 'event' } }, { type: 'move', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: { civilization: 'nature', cardType: 'creature', refCostPlus: -2 } }, to: 'battle' }] },
] })],
// 016 グレートブルーの海幻
[/^このタマシードが出た時、自分の山札の上から3枚を表向きにする。その中からクリーチャーとクリーチャーではないカードを最大1枚ずつ手札に加え(?:る|てもよい)。残りを好きな順序で山札の下に置く$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: { cardType: 'creature' }, pickTo: 'hand', more: [{ pickCount: 1, pickFilter: { not: { cardType: 'creature' } }, pickTo: 'hand' }], restTo: 'deckBottom' }] }] })],
// 033 アクア・ナイト（onOwnUnderLeft の subject＝離れたカード）
[/^カードが自分のクリーチャーの下から墓地に置かれた時、そのカードを自分の墓地から手札に戻(?:す|してもよい)$/, () => ({ abilities: [{ when: 'onOwnUnderLeft', optional: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, ref: 'event' }, to: 'hand' }] }] })],
// 035 ブリザド＝ザルド（捨てる枚数ごとの altPlay。count() は officialPatterns の既存ヘルパー）
[/^このクリーチャーを召喚する時、自分の手札を3枚まで捨て(?:る|てもよい)。こうして捨てたカード1枚につき、このクリーチャーの召喚コストを2少なくする。ただし、?コストは0以下にはならない$/, () => ({ altPlays: [1, 2, 3].map((k) => ({ name: `手札${k}枚捨て`, reduce: 2 * k, min: 1, condition: count('self', 'hand', k + 1), payFirst: [{ type: 'move' as const, target: { owner: 'self' as const, zone: 'hand' as const, count: k }, to: 'graveyard' as const }] })) })],
// 036 ツインヘッドの海幻
[/^このタマシードが出た時、相手のエレメントを1つ選ぶ。相手はそれを山札の上か下に置く。その後、このタマシードを自分のNEOクリーチャーまたは進化クリーチャー1体の下に置いてもよい$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, element: true } }, { type: 'ownerTopOrBottom' }, { type: 'optional', effects: [{ type: 'selfUnder', host: NEO_OR_EVO }] }] }] })],
// 077 スマッシュ・ホーンの地版（onEvolved＝進化元側の能力を進化後のクリーチャーが使う）
[/^このエレメントが進化元になる時、このターン、それに「マッハファイター」を与える$/, () => ({ abilities: [{ when: 'onEvolved', effects: [{ type: 'grantKeyword', target: 'self', keywords: { machFighter: true } }] }] })],
[/^自分の、ジョーカーズとマナゾーンにあるジョーカーズ・カード1つにつき、このクリーチャーの召喚コストを1少なくする。ただし、コストは0以下にはならない$/, () => ({ selfCost: { amount: 1, per: { who: 'self', zone: 'battle', extraZones: ['mana'], filter: { race: 'ジョーカーズ' } }, unit: 1, min: 1 } })],
[/^自分の手札にある火のジョーカーズ・クリーチャーすべてに「J・O・E2」を与える$/, () => statics({ type: 'grantAltPlay', filter: { civilization: 'fire', race: 'ジョーカーズ', cardType: 'creature' }, alt: { name: 'J・O・E', reduce: 2, endOfTurn: 'deckBottomDraw' } })],
[/^このクリーチャーの召喚コストを、自分のマナゾーンにあるカードタイプ1つにつき7少なくする。ただし、コストは4以下にはならない$/, () => ({ selfCost: { amount: 7, per: { who: 'self', zone: 'mana', distinctTypes: true }, unit: 1, min: 5 } })],
[/^このクリーチャーが出た時、次のうちいずれか1つを選ぶ▶相手のクリーチャーを1体選ぶ。相手はそれを山札の上か下に置く▶カードを3枚引く$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'chooseOne', options: [
  { label: '相手のクリーチャーを山札の上か下へ', effects: [{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }, { type: 'ownerTopOrBottom' }] },
  { label: 'カードを3枚引く', effects: [{ type: 'draw', count: 3 }] }] }] }] })],
[/^相手のターン中、相手のコストがマナ枚数より大きいクリーチャーが出た時、そのクリーチャーを持ち主のマナゾーンに置く$/, () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', duringTurn: 'opponent', filter: { cardType: 'creature', costAboveOwnerMana: true }, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'event' }, to: 'mana' }] }] })],
[/^自分のクリーチャーすべてに「ウルトラ・セイバー[:：]多色クリーチャー」を与える$/, () => ({ replacements: [{ event: 'leaveBattle', subject: 'anyOwn', filter: { cardType: 'creature', multicolor: true }, instead: 'destroyOther', optional: true }] })],
[/^Dスイッチ[:：]自分のターンのはじめに、このD2フィールドをゲーム中で1度上下逆さまにしてもよい。そうしたら、各プレイヤーは自身のクリーチャーをすべて好きな順序で山札の下に置き、その後、進化ではないクリーチャーをすべて自身の墓地から出す$/, () => ({ abilities: [{ when: 'onTurnStart', who: 'self', optional: true, dSwitch: true, effects: [{ type: 'dSwitchFlip' },
  { type: 'move', target: { owner: 'any', zone: 'battle', count: 'all', filter: { cardType: 'creature' } }, to: 'deckBottom' },
  { type: 'move', target: { owner: 'any', zone: 'graveyard', count: 'all', filter: { cardType: 'creature', nonEvolution: true } }, to: 'battle' }] }] })],
[/^自分のターンのはじめに、自分のシールドを1つ墓地に置いてもよい。そうしたら、カードを1枚引き、このターン、次に召喚する自分のクリーチャーのコストを2少なくする。ただし、コストは0以下にはならない$/, () => ({ abilities: [{ when: 'onTurnStart', who: 'self', effects: [
  { type: 'move', target: { owner: 'self', zone: 'shield', count: 1, upTo: true }, to: 'graveyard' },
  { type: 'ifChosen', then: [{ type: 'draw', count: 1 }, { type: 'nextSummonDiscount', amount: 2, min: 1 }] }] }] })],
[/^自分のシールドが離れた時、このフィールドを《欲望の邪道ニガ=アブシューム》側にしてもよい$/, () => ({ abilities: [{ when: 'onShieldLeft', who: 'self', optional: true, effects: [{ type: 'flipSelf', to: 'front' }] }] })],
[/^自分のドラゴンが破壊された時、このフィールドを《心の王道龍王武陣》側にする$/, () => ({ abilities: [{ when: 'onOtherDestroyed', who: 'self', filter: { race: 'ドラゴン' }, effects: DESTROY_FLIP }] })],
[/^相手のシールドが離れた時、このフィールドを《自由の王道桃天守閣》側にする$/, () => ({ abilities: [{ when: 'onShieldLeft', who: 'opponent', effects: [{ type: 'flipSelf', to: 'front' }] }] })],
[/^Dスイッチ[:：]自分のターンのはじめに、このD2フィールドをゲーム中で1度上下逆さまにしてもよい。そうしたら、コスト7以下のカードを1枚、自分の超次元ゾーンからコストを支払わずに実行してもよい$/, () => ({ abilities: [{ when: 'onTurnStart', who: 'self', optional: true, dSwitch: true, effects: [{ type: 'dSwitchFlip' }, { type: 'playFromHandFree', zones: ['hyperspatial'], filter: { maxCost: 7 } }] }] })],
[/^鬼タイム[:：]自分がゲームに負ける時、自分と相手のシールドの数が合計6つ以下なら、かわりにこのクリーチャーを破壊してもよい$/, () => ({ replacements: [{ event: 'lose', subject: 'self', instead: 'destroyOwn', filter: { selfOnly: true }, optional: true, condition: { type: 'compare', left: { who: 'any', zone: 'shield' }, op: '<=', right: 6 } }] })],
[/^このクリーチャーが龍解した時、相手はバトルゾーン、手札、マナゾーン、シールドゾーン、墓地から自身のカードを1枚ずつ選び、自身の山札に加えてシャッフルする$/, () => ({ abilities: [{ when: 'onAwaken', effects: [
  ...(['battle', 'hand', 'mana', 'shield', 'graveyard'] as const).map((zone): EffectDef => ({ type: 'move', target: { owner: 'opponent', zone, count: 1, chooser: 'owner' }, to: 'deckTop' })),
  { type: 'shuffleDeck', who: 'opponent' }] }] })],
[/^自分の、イニシャルズ・クリーチャーと名前に《禁断》とあるクリーチャーの召喚コストを2少なくする$/, () => statics({ type: 'costMod', amount: -2, appliesTo: { owner: 'self', filter: { cardType: 'creature', anyOf: [{ race: 'イニシャルズ' }, { nameIncludes: '禁断' }] } } })],
[/^相手のパワー3000以下のクリーチャーをすべて表向きにシールド化する。こうしてシールド化したカード1枚につき、自分はカードを1枚引く$/, () => SPELL([{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature', maxPower: 3000 } }, to: 'shield', faceUp: true }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 1 }] }])],
[/^各プレイヤー1人につき、そのプレイヤーのクリーチャーを2体選び、そのうち1体をもう1体の下に置いてもよい$/, () => SPELL([{ type: 'stackTwo' }])],
[/^これを装備したクリーチャーが光なら「ブロッカー」を、闇なら「スレイヤー」を与え、火ならバトル中のパワーを\+2000する$/, () => statics(
  { type: 'grantKeyword', keywords: { blocker: true }, appliesTo: { owner: 'self', equipped: true, filter: { civilization: 'light' } } },
  { type: 'grantKeyword', keywords: { slayer: true }, appliesTo: { owner: 'self', equipped: true, filter: { civilization: 'darkness' } } },
  { type: 'powerMod', amount: 2000, battleOnly: true, appliesTo: { owner: 'self', equipped: true, filter: { civilization: 'fire' } } })],
[/^龍解[:：]自分のターンの終わりに、そのターン、自分の他のドラグハートが出ていれば、このドラグハートをクリーチャー側に裏返す$/, () => flipIf('onTurnEnd', { who: 'self', condition: { type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true, filter: { typeLabelIncludes: 'ドラグハート', enteredThisTurn: true, excludeSelf: true } }, op: '>=', right: 1 } })],
[/^このクリーチャーが攻撃する時、またはブロックした時、自分のタマシードがなければ、その攻撃の終わりにこのクリーチャーを破壊する$/, () => ({ abilities: (['onAttack', 'onBlock'] as const).map((when) => ({ when, condition: { type: 'compare' as const, left: { who: 'self' as const, zone: 'battle' as const, withPermanents: true, filter: { cardType: 'tamaseed' as const } }, op: '==' as const, right: 0 }, effects: [{ type: 'afterAttack' as const, effects: [{ type: 'selfAction' as const, action: 'destroy' as const }] }] })) })],
[/^このタマシードが出た時、自分の山札の上から3枚を見る。その中からジョーカーズ・カードまたはレクスターズ・カードを1枚表向きにし、手札またはマナゾーンに置く。残りを好きな順序で山札の下に置く$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: { anyOf: [{ race: 'ジョーカーズ' }, { race: 'レクスターズ' }] }, pickTo: 'hand', pickToAlt: 'mana', restTo: 'deckBottom' }] }] })],
  [/^これを装備したクリーチャーに「スピードアタッカー」を与え、攻撃中、そのクリーチャーは破壊されない$/, () => statics({ type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', equipped: true } }, { type: 'grantKeyword', keywords: { indestructible: true }, appliesTo: { owner: 'self', equipped: true, attacking: true } })],
  [/^このクリーチャーが出た時、コストの合計が自分のマナゾーンにあるドラゴン・カードの枚数以下になるように、火のドラグハートを好きな数、自分の超次元ゾーンから出す。それがウエポンなら、このクリーチャーに装備する$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 99, upTo: true, element: true, maxTotalCostCount: { who: 'self', zone: 'mana', filter: { race: 'ドラゴン' } }, filter: { civilization: 'fire', typeLabelIncludes: 'ドラグハート' } }, to: 'battle' }] }] })],
  [/^同じ名前のウエポンを2(?:つ|枚)以上、このクリーチャーに装備できない$/, () => ({ keywords: { noSameNameWeapon: true } })],
  [/^龍解:相手の、クリーチャーの能力または呪文によって、これを装備したクリーチャーが離れる時、かわりにこのドラグハートをクリーチャー側に裏返す$/, () => ({ replacements: [{ event: 'leaveBattle', subject: 'equipped', instead: 'awakenSelf', byOpponentEffect: true }] })],
  [/^このカードは、龍魂解放以外の方法で裏返されない$/, () => ({ keywords: { soulFlipOnly: true } })],
  [/^龍魂解放:名前に《モルト》とある自分のドラグナー・クリーチャーが出た時、自分の、ドラグナーとマナゾーンにあるドラグナー・カードが合計(\d+)以上なら、このドラグハートをウエポン側に裏返し、名前に《モルト》とある自分のクリーチャーに装備してもよい$/, (m) => ({ abilities: [{ when: 'onOtherSummon', who: 'self', filter: { nameIncludes: 'モルト', race: 'ドラグナー', cardType: 'creature' }, condition: { type: 'compare', left: { who: 'self', zone: 'battle', extraZones: ['mana'], filter: { race: 'ドラグナー' } }, op: '>=', right: n(m[1]) }, effects: [{ type: 'soulRelease', filter: { nameIncludes: 'モルト', cardType: 'creature' } }] }] })],
  [/^これを装備したクリーチャーは、パワーを\+(\d+)され、相手に直接攻撃できる$/, (m) => statics({ type: 'powerMod', amount: n(m[1]), appliesTo: { owner: 'self', equipped: true } }, { type: 'grantKeyword', keywords: { directAttack: true }, appliesTo: { owner: 'self', equipped: true } })],
[/^龍マナ武装5:自分のマナゾーンに火のドラゴン・クリーチャーが(\d+)体以上あれば、このクリーチャーはブロックされず、このクリーチャーが各ターンはじめて攻撃する時、その攻撃の後、このクリーチャーをアンタップする$/, (m) => ({ statics: [{ type: 'grantKeyword', keywords: { unblockable: true, untapAtFirstAttackEnd: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: cmp('self', 'mana', '>=', n(m[1]), { civilization: 'fire', race: 'ドラゴン', cardType: 'creature' }) }] })],
[/^(?:マナ武装7:)?このクリーチャーが攻撃する時、自分のマナゾーンに火のカードが(\d+)枚以上あれば、その攻撃の終わりに、自分のドラグハートをすべてクリーチャー側に裏返し、アンタップする$/, (m) => ({ abilities: [{ when: 'onAttack', condition: cmp('self', 'mana', '>=', n(m[1]), { civilization: 'fire' }), effects: [{ type: 'afterAttack', effects: [{ type: 'flipAll', filter: { typeLabelIncludes: 'ドラグハート' } }, { type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all', element: true, filter: { typeLabelIncludes: 'ドラグハート' } } }] }] }] })],
[/^このクリーチャーが召喚によって出た時、または、?相手のカードによってこのクリーチャーを自分の手札から捨てた時、自分の山札の上から(\d+)枚(?:を表向きにする。そ)?の中から.{0,6}クリーチャーを1体出し、残りを好きな順序で山札の下に置く$/, (m) => {
  const effects: EffectDef[] = [{ type: 'lookAtTop', count: n(m[1]), pickCount: 1, pickFilter: { race: 'ドラゴン', cardType: 'creature' }, pickTo: 'battle', restTo: 'deckBottom', mustPick: true }];
  return { abilities: [{ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects }, { when: 'onSelfDiscardedByFoe', effects }] };
}],
[/^このクリーチャーが出た時、自分の山札の上から1枚をタップしてマナゾーンに置く。それがドラグナー・カードなら、自分の山札の上からもう1枚、タップしてマナゾーンに置く。それ以外なら、カードを1枚引く$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'deckTopTo', count: 1, to: 'mana', tapped: true }, { type: 'conditional', condition: { type: 'chosenMatches', filter: { race: 'ドラグナー' } }, then: [{ type: 'deckTopTo', count: 1, to: 'mana', tapped: true }], else: [{ type: 'draw', count: 1 }] }] }] })],
[/^自分のマナゾーンにドラグナー・カードがあれば、自分の超次元ゾーンにあるこのカードを実行してもよい$/, () => ({ summonFrom: { zones: ['hyperspatial'], condition: cmp('self', 'mana', '>=', 1, { race: 'ドラグナー' }) } })],
  [/^自分がカードを引く時、自分の山札が3枚以下なら、かわりにカードを1枚、自分の墓地から手札に戻してもよい$/, () => statics({ type: 'drawInsteadRecover', maxDeck: 3 })],
  [/^このクリーチャーの「D・D・D」を墓地から使ってもよい$/, () => ({ keywords: { dddFrom: ['graveyard'] } })],
  [/^この呪文の「D・D・D」をマナゾーンから使ってもよい$/, () => ({ keywords: { dddFrom: ['mana'] } })],
  [/^自分の「D・D・D」コストを2少なくする。ただし、コストは0以下にはならない$/, () => statics({ type: 'altCostMod', name: 'D・D・D', amount: 2 })],
  [/^相手のクリーチャーが出るか攻撃することによってその能力がトリガーする時、これが進化クリーチャーなら、かわりにその能力はトリガーしない$/, () => statics({ type: 'suppressEnterTriggers', condition: { type: 'selfMatches', filter: { cardType: 'evolution' } } }, { type: 'suppressAttackTriggers', condition: { type: 'selfMatches', filter: { cardType: 'evolution' } } })],
  [/^自分のエレメントが出た時、そのターン、自分のエレメントが4つ以上出ていて、自分のマナゾーンに光文明があれば、このクリーチャーを自分の手札から出してもよい$/, () => ({ handTriggers: [{ when: 'ownSummon', condition: { type: 'and', conditions: [{ type: 'enteredThisTurn', who: 'self', min: 4 }, count('self', 'mana', 1, { civilization: 'light' })] } }] })],
  [/^このクリーチャーが出た時、自分の手札を1枚捨て、その後、自分の山札の上から2枚を表向きにする。こうして表向きにしたカードがすべてクリーチャーで、コストの合計がその捨てたカードのコスト以下なら、表向きにした2体を出す。そうでなければ、表向きにした2枚を手札に加える$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }, { type: 'revealPairByDiscard' }] }] })],
  [/^自分のターンのはじめに、この呪文が自分のマナゾーンにあれば、手札に戻してもよい$/, () => ({ abilities: [{ when: 'onTurnStart', fromMana: true, optional: true, effects: [{ type: 'selfAction', action: 'hand' }] }] })],
  [/^このクリーチャーが攻撃する時、バトルゾーンにあるエレメントを1つと、その持ち主のマナゾーンにある、それよりコストが小さいエレメント(?:・クリーチャー)*を1つ選び、それらを入れ替えてもよい$/, () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'swapElementMana' }] }] })],
  [/^バラバラエティ3:この呪文が、このゲーム中はじめて自分が唱えた《♪ハックより一時ずらしてじゅうとなな》なら、このターンの後に自分のターンを追加する$/, () => SPELL([{ type: 'conditional', condition: { type: 'not', condition: { type: 'usedThisTurn', key: 'ハックより' } }, then: [{ type: 'extraTurn' }, { type: 'markUsed', key: 'ハックより' }] }])],
  [/^自分の山札の上から5枚を見る。その中から、コスト9以下のクリーチャーを各文明1体ずつ出してもよい。その後、残りを手札に加える。次の自分のターンのはじめまで、こうして出したクリーチャーに「スピードアタッカー」と「スレイヤー」と「ブロッカー」を与える$/, () => SPELL([{ type: 'revealTopUse', count: 5, perCiv: true, filter: { cardType: 'creature', maxCost: 9 }, restTo: 'hand' }, { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { speedAttacker: true, slayer: true, blocker: true }, untilNextTurn: true }])],
  [/^自分のNEO進化クリーチャーは、カードが3枚以上含まれていて、そのパワーが0より大きければ離れない$/, () => statics({ type: 'grantKeyword', keywords: { cannotLeave: true }, appliesTo: { owner: 'self', filter: { typeLabelIncludes: 'NEO', minUnder: 2 } } })],
  [/^各ターンの終わりに、そのターン、シールドが離れていれば、カードを1枚引く。その後、そのターン、シールドが3つ以上離れていれば、コスト6以下のカードを3枚まで、自分の手札からコストを支払わずに実行してもよい$/, () => ({ abilities: [{ when: 'onTurnEnd', who: 'any', condition: { type: 'shieldLeftThisTurn' }, effects: [{ type: 'draw', count: 1 }, { type: 'conditional', condition: { type: 'shieldLeftThisTurn', min: 3 }, then: [0, 1, 2].map((): EffectDef => ({ type: 'playFromHandFree', filter: { maxCost: 6 } })) }] }] })],
  [/^このクリーチャーが「D・D・D」によって出た時、コスト(\d+)以下のクリーチャーを1体、自分の、手札または墓地からコストを支払わずに召喚してもよい。そのクリーチャーの、出た時にトリガーする能力は、1度のかわりに2度トリガーする$/, (m) => ({ abilities: [{ when: 'onSummon', condition: { type: 'selfEnteredByAlt', name: 'D・D・D' }, effects: [{ type: 'playFromHandFree', zones: ['hand', 'graveyard'], filter: { cardType: 'creature', maxCost: n(m[1]) } }, { type: 'repeatSummonTriggers', target: { owner: 'self', zone: 'battle', count: 1, ref: 'chosen' } }] }] })],
  [/^このクリーチャーの下のカードが6枚以下なら、このクリーチャーはバトルを行えず、離れない$/, () => statics({ type: 'grantKeyword', keywords: { cannotLeave: true, noBattle: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: not({ type: 'underCount', min: 7 }) })],
  [/^このクリーチャーは、これよりコストが小さいカードの効果によって、相手に選ばれない$/, () => ({ keywords: { untargetableByLowerCost: true } })],
  [/^このクリーチャーが出た時、コスト(\d+)以下の呪文を1枚、自分の、手札または墓地からコストを支払わずに唱えてもよい。そうしたら、それを唱えた後、墓地に置くかわりにマナゾーンに置く$/, (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'playFromHandFree', zones: ['hand', 'graveyard'], spellAfter: 'mana', filter: { cardType: 'spell', maxCost: n(m[1]) } }] }] })],
  [/^このターン中に、カードがいずれかのプレイヤーの墓地に置かれていたら、この呪文を唱えるコストを2少なくする$/, () => ({ altPlays: [{ name: 'コストを2少なくして唱える', reduce: 2, condition: { type: 'gravePutThisTurn', who: 'any' } }] })],
  [/^各プレイヤーのターンの終わりに、そのターン、カードがどこからでもそのプレイヤーの墓地に置かれていれば、自分はカードを1枚引いてもよい$/, () => ({ abilities: (['self', 'opponent'] as const).map((w): TriggeredAbility => ({ when: 'onTurnEnd', who: w, condition: { type: 'gravePutThisTurn', who: w }, effects: [{ type: 'draw', count: 1, upTo: true }] })) })],
  [/^このターン攻撃したクリーチャー1体につき、このクリーチャーの召喚コストを2少なくする。ただし、コストは0以下にはならない$/, () => ({ selfCost: { amount: 2, per: { who: 'any', zone: 'battle', attacksThisTurn: true }, unit: 1, min: 1 } })],
  [/^このクリーチャーから進化するクリーチャーのコストを2少なくする。ただし、コストは0以下にはならない$/, () => statics({ type: 'costMod', amount: -2, minCost: 1, appliesTo: { owner: 'self', filter: { evolvesOntoSource: true } } })],
  [/^自分の、闇または火のコマンド・クリーチャー、名前に《禁断》とあるクリーチャーの召喚コストを2少なくする。ただし、コストは0以下にはならない$/, () => statics({ type: 'costMod', amount: -2, minCost: 1, appliesTo: { owner: 'self', filter: { anyOf: [{ cardType: 'creature', race: 'コマンド', anyOf: [{ civilization: 'darkness' }, { civilization: 'fire' }] }, { nameIncludes: '禁断' }] } } })],
  [/^13までの数字を1つ選び、自分の山札の上からその枚数のカードを墓地に置く。その後、クリーチャーを1体、自分の墓地から出す$/, () => SPELL([{ type: 'chooseNumber', min: 1 }, { type: 'deckTopTo', count: 0, chosenNumber: true, to: 'graveyard' }, { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { cardType: 'creature' } }, to: 'battle' }])],
[/^自分の山札の上から6枚を見る。その中から、名前に《ボルシャック》とあるドラゴンを好きな数出してもよい。残りを好きな順序で山札の下に置く$/, () => SPELL([{ type: 'lookAtTop', count: 6, pickCount: 6, pickFilter: { race: 'ドラゴン', nameIncludes: 'ボルシャック' }, pickTo: 'battle', restTo: 'deckBottom', ordered: true }])],
[/^自分の山札をシャッフルする。そのクリーチャーに「スピードアタッカー」を与え、このターンの終わりに破壊する$/, () => SPELL([
  { type: 'shuffleDeck' },
  { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { speedAttacker: true } },
  { type: 'atTurnEnd', effects: [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' } }] },
])],
[/^このクリーチャーが出た時、相手のエレメントを2つまで選ぶ。そのうちの1つを持ち主のマナゾーンに置き、もう1つをシールド化する$/, () => ({ abilities: [{ when: 'onSummon', effects: [
  { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true }, to: 'mana' },
  { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true }, to: 'shield' },
] }] })],
[/^各ターン、はじめてカードが自分の墓地から離れた時、相手は自身のエレメントを1つ選び、破壊する。そうしなければ、このクリーチャーは相手のシールドを1つブレイクする$/, () => ({ abilities: [{ when: 'onGraveLeft', who: 'self', oncePerTurn: true, effects: [
  { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, chooser: 'owner' } },
  { type: 'conditional', condition: { type: 'didNot' }, then: [{ type: 'breakShields', count: 1 }] },
] }] })],
[/^自分の他の手札(\d+)枚につき、このクリーチャーの召喚コストを(\d+)多くする$/, (m) => ({ selfCost: { amount: -n(m[2]), per: { who: 'self', zone: 'hand' }, unit: n(m[1]), min: 0 } })],
[/^相手のターンに相手のクリーチャーが相手のマナゾーンにあるカードをタップせずに出た時、それをシールド化してもよい$/, () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', freeEntryOnly: true, duringTurn: 'opponent', optional: true, effects: [{ type: 'move', target: EVENT, to: 'shield' }] }] })],
[/^相手のクリーチャーが出る時、このターン、相手の他のクリーチャーが(\d+)体以上出ていれば、相手はかわりにそのクリーチャーをマナゾーンに置く$/, (m) => statics({ type: 'enterInstead', who: 'opponent', to: 'mana', filter: { cardType: 'creature' }, condition: { type: 'enteredThisTurn', who: 'opponent', min: n(m[1]) } })],
[/^G・ゼロ:自分の、名前に《ボルシャック》とあるドラゴンがあれば、このクリーチャーをコストを支払わずに召喚してもよい$/, () => ({ altPlays: [{ name: 'G・ゼロ', cost: 0, civilizations: [], condition: count('self', 'battle', 1, { race: 'ドラゴン', nameIncludes: 'ボルシャック' }) }] })],
[/^G・G・G:自分の手札が(\d+)枚以下で、自分の《([^》]+)》がなければ、このクリーチャーをコストを支払わずに召喚してもよい$/, (m) => ({ altPlays: [{ name: 'G・G・G', cost: 0, civilizations: [], condition: { type: 'and', conditions: [cmp('self', 'hand', '<=', n(m[1])), not(count('self', 'battle', 1, { nameEquals: m[2] }))] } }] })],
[/^このクリーチャーが攻撃する時、自分の(.+?)・クリーチャー1体につき、そのクリーチャーの出た時にトリガーする能力を1つ使ってもよい$/, (m) => ({ abilities: [{ when: 'onAttack', optional: true, effects: [{ type: 'useAbilityOf', when: 'onSummon', target: { owner: 'self', zone: 'battle', count: 99, upTo: true, filter: { race: m[1], cardType: 'creature', hasOnSummonAbility: true } } }] }] })],
[/^このクリーチャーが攻撃する時、このクリーチャーの「このクリーチャーが出た時」で始まる能力を1つ使ってもよい$/, () => ({ abilities: [{ when: 'onAttack', optional: true, effects: [{ type: 'useAbilityOf', when: 'onSummon', target: { owner: 'self', zone: 'battle', count: 1, filter: { selfOnly: true } } }] }] })],
[/^シビルカウント(\d+):このクリーチャーが攻撃する時、自分の、闇のクリーチャーまたは闇のタマシードが合計\d+つ以上あれば、相手の墓地にあるカードを1枚選んでもよい。そのカードの、出た時にトリガーする能力を、自分が1つ使ってもよい。その後、そのカードを持ち主の山札の下に置く$/, (m) => ({ abilities: [{ when: 'onAttack', condition: count('self', 'battle', n(m[1]), { civilization: 'darkness' }), effects: [{ type: 'useAbilityOf', when: 'onSummon', thenDeckBottom: true, target: { owner: 'opponent', zone: 'graveyard', count: 1, upTo: true } }] }] })],
[/^このクリーチャーが攻撃する時、コスト(\d+)以下の、クリーチャーではないカードを1枚、自分の、手札またはマナゾーンからコストを支払わずに実行してもよい$/, (m) => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'playFromHandFree', zones: ['hand', 'mana'], filter: { maxCost: n(m[1]), not: { cardType: 'creature' } } }], optional: true }] })],
[/^自分のクリーチャーすべてのパワーを\+(\d+)し、「スピードアタッカー」と「パワード・ブレイカー」を与え、自分のクリーチャーが持つ、攻撃できない能力を無視する$/, (m) => SPELL([
  { type: 'powerMod', target: { owner: 'self', zone: 'battle', count: 'all' }, amount: n(m[1]) },
  { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all' }, keywords: { speedAttacker: true, poweredBreaker: true } },
  { type: 'turnStatic', static: { type: 'ignoreAttackLocks', appliesTo: { owner: 'self' } } },
])],
[/^自分の山札の上から1枚をシールド化する。この呪文を「D・D・D」で唱えたなら、次の自分のターンのはじめまで、自分のシールドゾーンにあるカードすべてに「S・トリガー」を与える$/, () => SPELL([
  { type: 'addShieldFromDeck', count: 1 },
  { type: 'conditional', condition: { type: 'selfEnteredByAlt', name: 'D・D・D' }, then: [{ type: 'turnStatic', untilNextTurn: true, static: { type: 'shieldTriggerGrant', filter: {}, allSides: true } }] },
])],
[/^この呪文を「D・D・D」で唱えたなら、【自分マナゾーン枚数未満】の、クリーチャーまたはタマシードを1つ、自分のマナゾーンから出してもよい$/, () => SPELL([{ type: 'conditional', condition: { type: 'selfEnteredByAlt', name: 'D・D・D' }, then: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: { costBelowCount: { who: 'self', zone: 'mana' }, anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } }, to: 'battle' }] }])],
[/^次の中から2回選ぶ。この呪文を「D・D・D」で唱えたなら、かわりに3回選んでもよい。同じものを選んでもよい▶カードを2枚引き、.+$/, () => {
  const options = [
    { label: '2枚引き、手札1枚を山札の上か下へ', effects: [{ type: 'draw', count: 2 }, { type: 'choose', target: { owner: 'self', zone: 'hand', count: 1 } }, { type: 'ownerTopOrBottom' }] },
    { label: 'コスト3以下を実行', effects: [{ type: 'playFromHandFree', filter: { maxCost: 3 } }] },
    { label: 'コスト6以下のエレメントをマナへ', effects: [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 1, element: true, filter: { maxCost: 6 } }, to: 'mana' }] },
  ] as { label: string; effects: EffectDef[] }[];
  return SPELL([{ type: 'conditional', condition: { type: 'selfEnteredByAlt', name: 'D・D・D' }, then: [{ type: 'chooseOne', options, times: 3 }], else: [{ type: 'chooseOne', options, times: 2 }] }]);
}],
[/^次の中から2回選ぶ。同じものを選んでもよい。この呪文を「D・D・D」で唱えたなら、かわりにすべてを1回ずつ使ってもよい▶自分のクリーチャーを1体選び、このターン、その最初の攻撃の終わりに、そのクリーチャーをアンタップする▶.+$/, () => {
  const a: EffectDef[] = [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1 }, keywords: { untapAtFirstAttackEnd: true } }];
  const b: EffectDef[] = [{ type: 'untap', target: { owner: 'self', zone: 'mana', count: 4, upTo: true } }];
  const c: EffectDef[] = [{ type: 'deckTopTo', count: 3, to: 'graveyard' }, { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { cardType: 'creature' } }, to: 'hand' }];
  const options = [{ label: '最初の攻撃の後アンタップ', effects: a }, { label: 'マナ4枚アンタップ', effects: b }, { label: '墓地肥やしと回収', effects: c }];
  return SPELL([{ type: 'conditional', condition: { type: 'selfEnteredByAlt', name: 'D・D・D' }, then: [...a, ...b, ...c], else: [{ type: 'chooseOne', options, times: 2 }] }]);
}],
[/^自分のクリーチャーが出たターンに攻撃する時、次のうちいずれか1つを選ぶ▶相手の手札を1枚見ないで選び、捨てさせる▶このクリーチャーは相手のシールドを1つブレイクする$/, () => {
  const effects: EffectDef[] = [{ type: 'chooseOne', options: [{ label: '手札を捨てさせる', effects: [{ type: 'discardRandom', count: 1 }] }, { label: 'シールドを1つブレイク', effects: [{ type: 'breakShields', count: 1 }] }] }];
  return { abilities: [{ when: 'onOtherAttack', who: 'self', filter: { enteredThisTurn: true }, effects }, { when: 'onAttack', condition: { type: 'selfEnteredThisTurn' }, effects }] };
}],
[/^このクリーチャーが攻撃する時、このクリーチャーの下にあるカードと同じ枚数、自分の山札の上から表向きにする。その中からコスト(\d+)以下のデーモン・コマンドを好きな数出し、残りを墓地に置く$/, (m) => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'lookAtTop', count: 0, countOf: { who: 'self', zone: 'under' }, pickCount: 99, pickFilter: { race: 'デーモン・コマンド', maxCost: n(m[1]) }, pickTo: 'battle', restTo: 'graveyard' }] }] })],
[/^このクリーチャーが攻撃する時、このクリーチャーのコストと同じ枚数、自分の山札の上から墓地に置いてもよい$/, () => ({ abilities: [{ when: 'onAttack', optional: true, effects: [{ type: 'deckTopTo', count: 0, to: 'graveyard', target: { owner: 'self', zone: 'battle', count: 1, filter: { selfOnly: true } } }] }] })],
[/^このタマシードが出た時、自分のシールドゾーンにあるカード1枚につき、自分の山札の上から1枚をそのシールドの上に表向きで置いてもよい$/, () => ({ abilities: [{ when: 'onSummon', optional: true, effects: [{ type: 'deckTopTo', count: 1, to: 'shieldTop', each: true }] }] })],
[/^このクリーチャーが「D・D・D」によって出た時、このクリーチャーから進化できるコスト(\d+)以下のクリーチャーを1体、自分の手札または山札の上から、このクリーチャーの上に置いてもよい$/, (m) => ({ abilities: [{ when: 'onSummon', condition: { type: 'selfEnteredByAlt', name: 'D・D・D' }, effects: [{ type: 'evolveOntoSelf', count: 1, nameIncludes: '', fromHandMaxCost: n(m[1]) }] }] })],
[/^自分のターン中、デーモン・コマンド・カードを1枚、自分のマナゾーンから実行してもよい$/, () => statics({ type: 'summonFromZone', zone: 'mana', filter: { race: 'デーモン・コマンド' }, oncePerTurn: true, duringTurn: 'self' })],
[/^自分のターン中、タマシードを1つ、自分のマナゾーンから実行してもよい。そうしたら、自分の山札の上から1枚をタップしてマナゾーンに置いてもよい$/, () => statics({ type: 'summonFromZone', zone: 'mana', filter: { cardType: 'tamaseed' }, oncePerTurn: true, duringTurn: 'self', then: [{ type: 'optional', effects: [{ type: 'deckTopTo', count: 1, to: 'mana', tapped: true }] }] })],
[/^自分のタマシードが出た時、それを自分のNEOクリーチャーまたは進化クリーチャー1体の下に置いてもよい$/, () => ({ abilities: [{ when: 'onOtherSummon', who: 'self', elements: true, filter: { cardType: 'tamaseed' }, optional: true, effects: [{ type: 'move', target: EVENT, to: 'under', host: NEO_OR_EVO }] }] })],
[/^自分の墓地にあるクリーチャーを1体、その下に置いてもよい$/, () => ({ abilities: [{ when: 'onOtherSummon', who: 'self', filter: NEO_OR_EVO, effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { cardType: 'creature' } }, to: 'under', host: { eventOnly: true } }] }] })],
[/^革命0トリガー:クリーチャーが自分を攻撃する時、自分のシールドが0つ以下なら、この呪文をコストを支払わずに唱えてもよい$/, () => ({ handTriggers: [{ when: 'attackedPlayer', condition: cmp('self', 'shield', '<=', 0), cutIn: '革命0トリガー' }] })],
[/^次の自分のターンのはじめに、そのクリーチャーをマナゾーンに置く$/, () => SPELL([{ type: 'atNextTurnStart', effects: [{ type: 'move', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, to: 'mana' }] }])],
[/^こうして加えたシールドと同じ数、相手は自身の手札を選び、捨てる$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'graveyard' }] }] }] })],
[/^ドラゴンではないクリーチャーをすべて、持ち主の手札に戻す$/, () => SPELL([{ type: 'move', target: { owner: 'any', zone: 'battle', count: 'all', filter: { cardType: 'creature', not: { race: 'ドラゴン' } } }, to: 'hand' }])],
[/^自分のマナゾーンと墓地から好きな数のドラゴンを出す。次の自分のターンのはじめまで、それらに「スピードアタッカー」と「ブロッカー」を与える$/, () => SPELL([{ type: 'move', target: { owner: 'self', zone: 'mana', extraZones: ['graveyard'], count: 99, upTo: true, filter: { race: 'ドラゴン', cardType: 'creature' } }, to: 'battle', grant: { keywords: { speedAttacker: true, blocker: true }, untilNextTurn: true } }])],
[/^プレイヤーが手札を1枚捨てた時、または自分のターンのはじめに、自分の山札の上から1枚を表向きにし、このクリーチャーの下に置いてもよい$/, () => ({ abilities: (['onDiscard', 'onTurnStart'] as const).map((when) => ({ when, ...(when === 'onDiscard' ? { who: 'any' as const } : {}), optional: true, effects: [{ type: 'deckTopTo' as const, count: 1, to: 'under' as const }] })) })],
[/^このクリーチャーが攻撃する時、カードが7枚以上これの下にあれば、下にあるカードをすべて手札に戻してもよい。そうしたら、このターン、このクリーチャーに「ワールド・ブレイカー」を与える。その後、コスト9以下のカードを1枚、自分の手札からコストを支払わずに実行してもよい$/, () => ({ abilities: [{ when: 'onAttack', condition: { type: 'underCount', min: 7 }, optional: true, effects: [{ type: 'discardUnder', count: 99, to: 'hand' }, { type: 'grantKeyword', target: 'self', keywords: { breaker: 99 } }, { type: 'playFromHandFree', filter: { maxCost: 9 } }] }] })],
[/^このクリーチャーを他のクリーチャーの上に重ねた時、相手のクリーチャーを1体選び、破壊するか、持ち主のマナゾーンに置くか、手札に戻す$/, () => {
  const t = { owner: 'opponent' as const, zone: 'battle' as const, count: 1, filter: { cardType: 'creature' as const } };
  return { abilities: [{ when: 'onStacked', effects: [{ type: 'chooseOne', options: [{ label: '破壊する', effects: [{ type: 'destroy', target: t }] }, { label: 'マナに置く', effects: [{ type: 'move', target: t, to: 'mana' }] }, { label: '手札に戻す', effects: [{ type: 'move', target: t, to: 'hand' }] }] }] }] };
}],
[/^このクリーチャーが「D・D・D」によって出た時、クリーチャーを(\d+)体まで、自分のマナゾーンから出す。これらのクリーチャーが出ることによって起こる効果やルールはすべて無視する$/, (m) => ({ abilities: [{ when: 'onSummon', condition: { type: 'selfEnteredByAlt', name: 'D・D・D' }, effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: n(m[1]), upTo: true, filter: { cardType: 'creature' } }, to: 'battle', silent: true }] }] })],
[/^このクリーチャーが「D・D・D」によって出た時、コスト(\d+)以下のエレメントを、自分の、墓地とマナゾーンから最大1つずつ出してもよい$/, (m) => ({ abilities: [{ when: 'onSummon', condition: { type: 'selfEnteredByAlt', name: 'D・D・D' }, effects: (['graveyard', 'mana'] as const).map((zone): EffectDef => ({ type: 'move', target: { owner: 'self', zone, count: 1, upTo: true, element: true, filter: { maxCost: n(m[1]) } }, to: 'battle' })) }] })],
[/^このクリーチャーがバトルゾーンからマナゾーンに置かれた時、そのターン、自分はゲームに負けない$/, () => ({ abilities: [{ when: 'onSelfMoved', movedFrom: 'battle', movedTo: 'mana', effects: [{ type: 'turnStatic', static: { type: 'cannotLose', who: 'self' } }] }] })],
[/^このタマシードが出た時、このタマシードから進化できるコスト(\d+)以下のNEOクリーチャーを1体、自分の手札からこの上に置いてもよい$/, (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'evolveOntoSelf', count: 1, nameIncludes: '', fromHandMaxCost: n(m[1]) }] }] })],
  [/^相手のカードの効果によって、相手が自身のカードをシールドゾーンに置く時、かわりに墓地に置く$/, () => statics({ type: 'shieldInstead', who: 'opponent' })],
  [/^自分は、デッキの枚数を5枚増やしてゲームを開始する$/, () => ({ keywords: { deckPlus: 5 } })],
  // 封印の数は forbidden.seals としてゲーム開始時に処理する
  [/^この鼓動は、ゲーム開始時、封印を6つ付けてバトルゾーンに置く$/, () => ({})],
  [/^このクリーチャーが攻撃する時、カードを1枚引く。その後、サイキック・クリーチャーを1体選び、それを次に大きいか小さいコストの面に裏返してもよい$/, () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'draw', count: 1 }, { type: 'flipChosenPsychic' }] }] })],
  [
    /^各ターンに1度、自分の(光|水|闇|火|自然)または(光|水|闇|火|自然)のカードを実行するコストを(\d+)少なくしてもよい。ただし、?コストは0以下にならない$/,
    (m) => statics({ type: 'costMod', amount: -n(m[3]), minCost: 1, oncePerTurn: true, appliesTo: { owner: 'self', filter: { anyOf: [{ civilization: CIV_JA[m[1]] }, { civilization: CIV_JA[m[2]] }] } } }),
  ],
  [
    /^覚醒:自分のクリーチャーが攻撃する時、それがこのターン3度目の攻撃なら、.+裏返す$/,
    () => ({ abilities: (['onAttack', 'onOtherAttack'] as const).map((when): TriggeredAbility => ({ when, who: 'self', condition: { type: 'turnTally', what: 'attacks', who: 'self', min: 3 }, effects: DESTROY_FLIP })) }),
  ],
  [
    /^覚醒:自分のターンの終わりに、自分のクリーチャーのコストの合計が30以上なら、.+裏返す$/,
    () => flipIf('onTurnEnd', { who: 'self', condition: { type: 'compare', left: { who: 'self', zone: 'battle', sumCost: true }, op: '>=', right: 30 } }),
  ],
  [/^各ターン、相手がはじめて、クリーチャーまたは呪文を実行した時、相手は自身の手札を1枚選び、捨てる$/, () => ({ abilities: [{ when: 'onPlay', who: 'opponent', oncePerTurn: true, filter: { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'spell' }] }, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'graveyard' }] }] })],
  [/^ファイナル・ドロン:このクリーチャーが覚醒した時、.+自分の墓地にあるカードをすべて手札に戻してもよい$/, () => ({ abilities: [{ when: 'onAwaken', oncePerGame: true, optional: true, effects: [{ type: 'useOnce' }, { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all' }, to: 'hand' }] }] })],
  [/^ファイナル・ドロン:このクリーチャーが覚醒した時、.+自分のクリーチャーをすべてアンタップしてもよい。そうしたら、このターン、それらに「スピードアタッカー」を与える$/, () => ({ abilities: [{ when: 'onAwaken', oncePerGame: true, optional: true, effects: [{ type: 'useOnce' }, { type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all' } }, { type: 'turnStatic', static: { type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self' } } }] }] })],
  [/^ファイナル・ドロン:このクリーチャーが覚醒した時、.+相手のエレメントをすべて持ち主のマナゾーンに置いてもよい$/, () => ({ abilities: [{ when: 'onAwaken', oncePerGame: true, optional: true, effects: [{ type: 'useOnce' }, { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', element: true }, to: 'mana' }] }] })],
  [/^相手のクリーチャーが自分を攻撃する時、可能なら自分のクリーチャーを攻撃する$/, () => statics({ type: 'grantKeyword', keywords: { attackCreaturesIfAble: true }, appliesTo: { owner: 'opponent' } })],
  [
    /^各ターン、自分の水の、1体目のクリーチャーと1枚目の呪文を、それぞれコストを支払わずに実行してもよい$/,
    () => statics(...(['creature', 'spell'] as const).map((k): StaticAbility => ({ type: 'costMod', amount: -99, minCost: 0, oncePerTurn: true, onceKey: k, appliesTo: { owner: 'self', filter: k === 'spell' ? { civilization: 'water', cardType: 'spell' } : { civilization: 'water', anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }] } } }))),
  ],
  [/^このクリーチャーが龍解した時、自分のドラグハートをすべてクリーチャー側に裏返す$/, () => ({ abilities: [{ when: 'onAwaken', effects: [{ type: 'flipAll', filter: { typeLabelIncludes: 'ドラグハート' } }] }] })],
  [
    /^このクリーチャーが攻撃する時、相手のクリーチャーを各文明1体ずつ選び、破壊する$/,
    () => ({ abilities: [{ when: 'onAttack', effects: (['light', 'water', 'darkness', 'fire', 'nature'] as const).map((civilization): EffectDef => ({ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', civilization } } })) }] }),
  ],
  [
    /^このクリーチャーが出た時、相手の、?コストが一番小さいクリーチャーをすべて破壊する$/,
    () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature', lowestCost: true } } }] }] }),
  ],
  [
    /^このクリーチャーが出た時、自分の山札の上から2枚を見る。その中から1枚をタップしてマナゾーンに、もう1枚を墓地に置く$/,
    () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'mana', pickTapped: true, restTo: 'graveyard' }] }] }),
  ],
  [
    /^このクリーチャーが出た時、自分の山札の上から1枚を見る。それを手札に加えるかマナゾーンに置いてもよい$/,
    () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'optional', effects: [{ type: 'chooseOne', options: [{ label: '手札に加える', effects: [{ type: 'deckTopTo', count: 1, to: 'hand' }] }, { label: 'マナゾーンに置く', effects: [{ type: 'deckTopTo', count: 1, to: 'mana' }] }] }] }] }] }),
  ],
  [
    /^相手が自分のクリーチャーを選んだ時、相手は自身のクリーチャーを1体選び、破壊する$/,
    () => ({ abilities: [{ when: 'onTargeted', effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, chooser: 'owner', filter: { cardType: 'creature' } } }] }] }),
  ],
[/^覚醒:自分のターンのはじめに、.*フレイム・コマンド.*《NEX》.*合計2体以上あれば、このクリーチャーをコストが大きいほうに裏返す$/, () => flipIf('onTurnStart', { who: 'self', condition: cmp('self', 'battle', '>=', 2, { cardType: 'creature', anyOf: [{ race: 'フレイム・コマンド' }, { nameIncludes: 'NEX' }] }) })],
[/^覚醒:各ターンの終わりに、そのターン、自分のシールドゾーンにカードが2枚以上置かれていれば、.+裏返す$/, () => flipIf('onTurnEnd', { who: 'any', condition: { type: 'shieldAddedThisTurn', who: 'self', min: 2 } })],
[/^覚醒:自分が各ターン4枚目のカードを引いた時、.+裏返す$/, () => flipIf('onDraw', { who: 'self', minDrawCount: 4, oncePerTurn: true })],
[/^覚醒:相手が各ターン自身の2枚目の手札を捨てた時、.+裏返す$/, () => flipIf('onDiscard', { who: 'opponent', oncePerTurn: true, condition: { type: 'discardedThisTurn', who: 'opponent', min: 2 } })],
[/^覚醒:自分のターンの終わりに、このターン自分のコスト6以上の、サイキックではないクリーチャーを召喚していれば、.+裏返す$/, () => flipIf('onTurnEnd', { who: 'self', condition: { type: 'turnTally', what: 'played', who: 'self', min: 1, filter: { cardType: 'creature', minCost: 6, not: { typeLabelIncludes: 'サイキック' } } } })],
[/^覚醒:自分のターンのはじめに、バトルゾーンまたはマナゾーンから自分のカードを3枚選び、山札に加えてシャッフルしてもよい。そうしたら、.+裏返す$/, () => flipIf('onTurnStart', { who: 'self', optional: true, effects: [
  { type: 'move', target: { owner: 'self', zone: 'battle', count: 3, extraZones: ['mana'] }, to: 'deckTop' }, { type: 'shuffleDeck' }, { type: 'ifChosen', n: 3, then: DESTROY_FLIP }] })],
[/^龍解:自分のターンの終わりに、そのターン、自分の水の、クリーチャーまたは呪文を合計3枚以上実行していれば、このドラグハートをクリーチャー側に裏返す$/, () => flipIf('onTurnEnd', { who: 'self', condition: { type: 'turnTally', what: 'played', who: 'self', min: 3, filter: { civilization: 'water', anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'spell' }] } } })],
[/^龍解:自分のターンの終わりに、このドラグハートをクリーチャー側に裏返してもよい。そうしたら、自分のクリーチャーを4体破壊する$/, () => flipIf('onTurnEnd', { who: 'self', optional: true, effects: [...DESTROY_FLIP, { type: 'destroy', target: { owner: 'self', zone: 'battle', count: 4, filter: { cardType: 'creature', excludeSelf: true } } }] })],
[/^龍解:自分のターン中に自分のドラゴンが出た時、それがそのターンに出た最初の(?:自分の)?ドラゴンでなければ、このドラグハートをクリーチャー側に裏返してもよい$/, () => flipIf('onOtherSummon', { who: 'self', duringTurn: 'self', optional: true, filter: { cardType: 'creature', race: 'ドラゴン' }, condition: cmp('self', 'battle', '>=', 2, { race: 'ドラゴン', enteredThisTurn: true }) })], // 注: 出て離れたドラゴンは数えない（近似）。厳密には ◆ turnTally 'entered'
// SP5 デッドアックス：コスト合計20以上 ◆ Quantity に sumCost?: boolean（queries.ts countQuantity）
[/^龍解:自分のターンの終わりに、自分のドラグハートのコストの合計が20以上なら、このドラグハートをクリーチャー側に裏返してもよい$/, () => flipIf('onTurnEnd', { who: 'self', optional: true, condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { typeLabelIncludes: 'ドラグハート' }, sumCost: true }, op: '>=', right: 20 } })],
[/^自分のターンのはじめに、自分のサイキック・クリーチャーのコストの合計が100以上なら、自分はゲームに勝つ$/, () => ({ abilities: [{ when: 'onTurnStart', who: 'self', condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { typeLabelIncludes: 'サイキック', cardType: 'creature' }, sumCost: true }, op: '>=', right: 100 }, effects: [{ type: 'winGame' }] }] })],
[/^自分のターンの終わりに、自分のカードがバトルゾーンとマナゾーンに合計40枚以上あれば、自分はゲームに勝つ$/, () => ({ abilities: [{ when: 'onTurnEnd', who: 'self', condition: { type: 'compare', left: { who: 'self', zone: 'battle', extraZones: ['mana'], withPermanents: true }, op: '>=', right: 40 }, effects: [{ type: 'winGame' }] }] })],
[/^各ターンに1度、自分の(光|水|闇|火|自然)のカードを実行するコストを(\d+)少なくしてもよい。ただし、?コストは0以下にならない$/, (m) => statics({ type: 'costMod', amount: -n(m[2]), minCost: 1, oncePerTurn: true, appliesTo: { owner: 'self', filter: { civilization: ({ 光: 'light', 水: 'water', 闇: 'darkness', 火: 'fire', 自然: 'nature' } as const)[m[1] as '光'] } } })],
[/^相手のサイキック・クリーチャーは、?プレイヤーを攻撃できない$/, () => statics({ type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'opponent', filter: { typeLabelIncludes: 'サイキック' } } })],
[/^このクリーチャーは、自分の、?サイキック・クリーチャーまたはデュエルメイト・クリーチャーがなければ攻撃できない$/, () => statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: not(cmp('self', 'battle', '>=', 1, { anyOf: [{ typeLabelIncludes: 'サイキック' }, { typeLabelIncludes: 'デュエルメイト' }], excludeSelf: true })) })],
[/^攻撃中、このクリーチャーのパワーを、?自分の超次元ゾーンにある火のカード1枚につき\+(\d+)する$/, (m) => statics({ type: 'powerMod', amount: n(m[1]), attackingOnly: true, appliesTo: { owner: 'self', onlySelf: true }, perCount: { who: 'self', zone: 'hyperspatial', filter: { civilization: 'fire' } } })],
[/^このクリーチャーが出た時、自分の超次元ゾーンに火のクリーチャーがなければ、このクリーチャーを超次元ゾーンに置く$/, () => ({ abilities: [{ when: 'onSummon', condition: not(cmp('self', 'hyperspatial', '>=', 1, { civilization: 'fire', cardType: 'creature' })), effects: [{ type: 'selfAction', action: 'hyperspatial' }] }] })],
[/^このクリーチャーが離れる時、かわりに自分の《([^》]+)》1つを破壊する$/, (m) => ({ replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'destroyOther', filter: { nameEquals: m[1] } }] })],
[/^相手のターンに、相手のクリーチャーがコストを支払わずに出た時、そのクリーチャーを(持ち主の手札に戻してもよい|破壊する)$/, (m) => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', duringTurn: 'opponent', filter: { cardType: 'creature' }, condition: { type: 'subjectEnteredFree' }, optional: m[1].endsWith('よい'), effects: [m[1] === '破壊する' ? { type: 'destroy', target: EVENT } : { type: 'move', target: EVENT, to: 'hand' }] }] })],
[/^自分のファイアー・バードが破壊された時、相手は自身のシールドを1つ選ぶ。このクリーチャーはそのシールドをブレイクする$/, () => ({ abilities: [{ when: 'onOtherDestroyed', who: 'self', filter: { race: 'ファイアー・バード' }, effects: [{ type: 'breakShields', count: 1, ownerPicks: true }] }] })],
[/^このクリーチャーが攻撃する時、【自分マナゾーン枚数未満】のクリーチャーを1体、自分のマナゾーンから出してもよい$/, () => ({ abilities: [{ when: 'onAttack', optional: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, filter: { cardType: 'creature', costBelowCount: { who: 'self', zone: 'mana' } } }, to: 'battle' }] }] })],
[/^このクリーチャーが出た時、自分の山札の上から1枚を見る。それがクリーチャー、デュエリスト、または名前に《ホール》とあるカードなら、表向きにし、手札に加えてもよい$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { typeLabelIncludes: 'デュエリスト' }, { nameIncludes: 'ホール' }] }, pickTo: 'hand', restTo: 'top' }] }] })],
[/^このクリーチャーが出た時、またはこのクリーチャーが破壊された時、相手の手札を1枚見ないで選び、表向きにする。そのカードと同じ文明を持つ、コスト8以下のハンター・サイキック・クリーチャーを1体、自分の超次元ゾーンから出す$/, () => { const effects: EffectDef[] = [{ type: 'choose', reveal: true, target: { owner: 'opponent', zone: 'hand', count: 1 /* ◆ random: true */ } }, { type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter: { maxCost: 8, race: 'ハンター', typeLabelIncludes: 'サイキック', refCivs: true } }, to: 'battle' }]; return { abilities: [{ when: 'onSummon', effects }, { when: 'onDestroyed', effects }] }; }],
[/^このクリーチャーが出た時、コスト6以下のエレメントを1つ、自分の超次元ゾーンから出してもよい。そうしたら、自分の山札の上から5枚を裏向きのままこのクリーチャーの「EXライフ」シールドの下に置いてもよい$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, upTo: true, element: true, filter: { maxCost: 6 } }, to: 'battle' }, { type: 'ifChosen', then: [{ type: 'optional', effects: [{ type: 'deckTopTo', count: 5, to: 'under' /* ◆ EXライフシールドの下: to: 'exShieldUnder' */ }] }] }] }] })],
[/^このクリーチャーが出た時、異なる名前のクロスギアを好きな数、自分の手札または超次元ゾーンから出してもよい$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', extraZones: ['hyperspatial'], count: 99, upTo: true, filter: { typeLabelIncludes: 'クロスギア', distinctNames: true } }, to: 'battle' }] }] })],
[/^自分のクロスギアを、コストを支払わずにこのクリーチャーにクロスしてもよい$/, () => statics({ type: 'freeCross', onlySelf: true })],
[/^このクリーチャーが出た時、水または闇の、コスト7以下の呪文を1枚、自分の手札または墓地からコストを支払わずに唱えてもよい。そうしたら、それを唱えた後、墓地に置くかわりに(?:自分の)?超次元ゾーンに置く$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'playFromHandFree', zones: ['hand', 'graveyard'], spellAfter: 'hyperspatial', filter: { cardType: 'spell', maxCost: 7, anyOf: [{ civilization: 'water' }, { civilization: 'darkness' }] } }] }] })],
[/^このクリーチャーが攻撃する時、呪文を1枚、自分の超次元ゾーンからコストを支払わずに唱えてもよい。そうしたら、それを唱えた後、墓地に置くかわりに山札の下に置く$/, () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'playFromHandFree', zones: ['hyperspatial'], spellAfter: 'deckBottom', filter: { cardType: 'spell' } }] }] })],
[/^自分のエイリアンが出た時、このクリーチャーを超次元ゾーンから出してもよい$/, () => ({ handTriggers: [{ when: 'ownSummon', zones: ['hyperspatial'], filter: { race: 'エイリアン' } }] })],
[/^このクリーチャーが攻撃する時、自分の手札から好きな数のエイリアン・カードを超次元ゾーンに置いてもよい。こうして置かれたエイリアン・カードの数、カードを引き、その後、このクリーチャーは相手のシールドを同じ数ブレイクする$/, () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 99, upTo: true, filter: { race: 'エイリアン' } }, to: 'hyperspatial' }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 1 }] }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'breakShields', count: 1 }] }] }] })],
[/^このクリーチャーが出た時、次の中から1回選んでもよい▶コスト4以下のエレメントを1つ、自分の超次元ゾーンから出す。それがウエポンなら、このクリーチャーに装備する▶コスト4以下の呪文を1枚、自分の超次元ゾーンからコストを支払わずに唱える$/, () => ({ abilities: [{ when: 'onSummon', optional: true, effects: [{ type: 'chooseOne', options: [
  { label: 'エレメントを出す', effects: [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, element: true, filter: { maxCost: 4 } }, to: 'battle' }, { type: 'equipChosenWeapon', to: 'self' }] },
  { label: '呪文を唱える', effects: [{ type: 'playFree', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter: { cardType: 'spell', maxCost: 4 } }, as: 'spell' }] }] }] }] })],
[/^コスト5以下のエレメントを1つ、自分の超次元ゾーンから出す。それがウエポンなら、自分のクリーチャーに装備する$/, () => ({ abilities: [{ when: 'onCast', effects: [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, element: true, filter: { maxCost: 5 } }, to: 'battle' }, { type: 'equipChosenWeapon', to: 'choose' }] }] })],
[/^これを装備したクリーチャーがバトルに勝った時、負けたクリーチャーと同じ文明を持つ、クリーチャーではないエレメントを1つ、自分の超次元ゾーンから出してもよい。こうしてウエポンを出したら、これを装備したクリーチャーに装備する$/, () => ({ abilities: [{ when: 'onBattleWin', viaEquip: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, upTo: true, element: true, filter: { ...NON_CREATURE, refCivs: true } }, to: 'battle' }, { type: 'equipChosenWeapon', to: 'self' }] }] })],
[/^火のコスト7以下のクリーチャーを1体、自分の超次元ゾーンから出す。そのクリーチャーは、相手のシールドを1つブレイクする$/, () => ({ abilities: [{ when: 'onCast', effects: [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter: { cardType: 'creature', civilization: 'fire', maxCost: 7 } }, to: 'battle' }, { type: 'breakShields', count: 1 }] }] })],
[/^G・ゼロ:相手のシールドが自分のより4つ以上多ければ、この呪文をコストを支払わずに唱えてもよい$/, () => ({ gZero: { type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '>=', right: { who: 'self', zone: 'shield' }, rightPlus: 4 } })],
[/^このタマシードが出た時、相手のクリーチャーを1体選ぶ。その選んだクリーチャー以下のコストを持つクリーチャーを1体、自分の墓地から出してもよい。その後、相手は選んだクリーチャーに封印を1つ付ける$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'choose', target: FOE }, { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { cardType: 'creature', refCost: 'le' } }, to: 'battle' }, { type: 'seal', target: CHOSEN }] }] })],
[/^このクリーチャーが出た時、自分の山札の上から1枚を見る。それがコスト2以下のクリーチャーなら、バトルゾーンに出してもよい。こうして出さなければ、跳次元召喚2する$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: { cardType: 'creature', maxCost: 2 }, pickTo: 'battle', restTo: 'top' }, { type: 'conditional', condition: { type: 'didNot' }, then: [{ type: 'warpSummon', maxCost: 2 }] }] }] })],
[/^コスト2以下のサイキック・クリーチャー1体、または、(火|光)または(自然|水)の、コスト4以下のサイキック・クリーチャーを1体、自分の超次元ゾーンから出す$/, (m) => { const civ = { 火: 'fire', 自然: 'nature', 光: 'light', 水: 'water' } as const; const mv = (filter: CardFilter): EffectDef[] => [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter: { typeLabelIncludes: 'サイキック', cardType: 'creature', ...filter } }, to: 'battle' }]; return { abilities: [{ when: 'onCast', effects: [{ type: 'chooseOne', options: [{ label: 'コスト2以下', effects: mv({ maxCost: 2 }) }, { label: `${m[1]}/${m[2]}のコスト4以下`, effects: mv({ maxCost: 4, anyOf: [{ civilization: civ[m[1] as '火'] }, { civilization: civ[m[2] as '水'] }] }) }] }] }] }; }],
[/^水のコスト7以下のサイキック・クリーチャーを1体、または、コストの合計が5以下になるようにサイキック・クリーチャーを好きな数、自分の超次元ゾーンから出す$/, () => ({ abilities: [{ when: 'onCast', effects: [{ type: 'chooseOne', options: [{ label: '水のコスト7以下', effects: [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter: { typeLabelIncludes: 'サイキック', civilization: 'water', maxCost: 7 } }, to: 'battle' }] }, { label: 'コスト合計5以下', effects: [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 99, upTo: true, maxTotalCost: 5, filter: { typeLabelIncludes: 'サイキック' } }, to: 'battle' }] }] }] }] })],
[/^相手のクリーチャーを1体選び、持ち主の超次元ゾーンに置く。このターンの終わりに、その持ち主はそのクリーチャーを自身の超次元ゾーンから出す$/, () => ({ abilities: [{ when: 'onCast', effects: [{ type: 'choose', target: FOE }, { type: 'move', target: CHOSEN, to: 'hyperspatial' }, { type: 'atTurnEnd', effects: [{ type: 'move', target: CHOSEN, to: 'battle' }] }] }] })],
[/^クリーチャーが自分の超次元ゾーンから出た時、このクリーチャーを自分の墓地から出してもよい$/, () => ({ abilities: [{ when: 'onOtherSummon', fromGrave: true, who: 'self', filter: { enteredFrom: 'hyperspatial' }, optional: true, effects: [{ type: 'putSelfIntoBattle' }] }] })],
[/^相手のクリーチャーを1体選び、このターン、そのパワーを、相手の超次元ゾーンにあるカード1枚につき-1000する$/, () => ({ abilities: [{ when: 'onCast', effects: [{ type: 'powerMod', target: FOE, amount: -1000, perCount: { who: 'opponent', zone: 'hyperspatial' } }] }] })],
[/^このクリーチャーが攻撃する時、自分のツインパクトクリーチャーを1体選んでもよい。そのカードの呪文側のコストが、自分のマナゾーンにあるカードの枚数以下なら、バトルゾーンに置いたままコストを支払わずに唱えてもよい$/, () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'castOwnTwin', target: { owner: 'self', zone: 'battle', count: 1, upTo: true, filter: { twinpact: true, twinCostWithinMana: true } } }] }] })],
[/^このクリーチャーは、相手のクリーチャーの能力によって相手に選ばれない$/, () => ({ keywords: { untargetableByCreatureAbility: true } })],
[/^【ESouls】$/, () => ({})],
[/^(カード|呪文)は、相手の墓地(を離れない|から唱えられない)$/, (m) => statics(m[1] === 'カード' ? { type: 'graveLocked', who: 'opponent' } : { type: 'cannotCastFromGrave', who: 'opponent' })],
[/^自分のクリーチャーは封印されない$/, () => statics({ type: 'cannotBeSealed', who: 'self' })],
[/^自分の、サイキックではないクリーチャーは、超次元ゾーンに置かれない$/, () => statics({ type: 'noHyperspatial', who: 'self', filter: { not: { typeLabelIncludes: 'サイキック' } } })],
[/^リベンジ・チャンス:各ターンの終わりに、そのターン、相手のクリーチャーが超次元ゾーンから出ていれば、このクリーチャーをコストを支払わずに召喚してもよい$/, () => ({ handTriggers: [{ when: 'anyTurnEnd', zones: ['hand'], condition: { type: 'turnTally', what: 'fromHyper', who: 'opponent', min: 1 } }] })],
[/^Dスイッチ:自分のターンの終わりに、このD2フィールドをゲーム中で1度上下逆さまにしてもよい。そうしたら、闇または火の、コスト6以下のコマンド・クリーチャーを1体、自分の墓地または超次元ゾーンからコストを支払わずに召喚する$/, () => ({ abilities: [{ when: 'onTurnEnd', who: 'self', dSwitch: true, optional: true, effects: [{ type: 'dSwitchFlip' }, { type: 'move', target: { owner: 'self', zone: 'graveyard', extraZones: ['hyperspatial'], count: 1, filter: { cardType: 'creature', maxCost: 6, race: 'コマンド', anyOf: [{ civilization: 'darkness' }, { civilization: 'fire' }] } }, to: 'battle' }] }] })], // 'summoned' 扱いにするなら ◆
// T03-1 デッキ+5 ◆ デッキ構築/開始処理（新しい CardDefinition フラグ extraDeck: 5）
// TR04 禁断 ◆ 「ゲーム開始時、封印6つで置く」「封印が全て外れたら裏返す」
[/^禁断解放:この鼓動の封印がすべて外れた時、クリーチャー側に裏返す$/, () => ({ abilities: [{ when: 'onSealsCleared', effects: DESTROY_FLIP }] })],
[/^この呪文を唱えた後、墓地に置くかわりに自分の《([^》]+)》1つの下に置く$/, (m) => ({ keywords: { castUnderName: m[1] } })],
[/^名前に《禁断》とある自分のクリーチャーは、コスト5以下の、クリーチャーの能力または呪文によって相手に選ばれない$/, () => statics({ type: 'grantKeyword', keywords: { untargetableBySpellCost: 5 /* ◆ 能力側も */ }, appliesTo: { owner: 'self', filter: { nameIncludes: '禁断' } } })],
[/^自分のシールドがブレイクされた時、相手のコスト5以下のエレメントを1つ選び、シールド化または破壊する$/, () => ({ abilities: [{ when: 'onShieldBroken', who: 'self', effects: [{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, filter: { maxCost: 5 } } }, { type: 'chooseOne', options: [{ label: 'シールド化', effects: [{ type: 'move', target: CHOSEN, to: 'shield' }] }, { label: '破壊', effects: [{ type: 'destroy', target: CHOSEN }] }] }] }] })],
[/^自分のターン中、クリーチャーを1体、自分のマナゾーンまたは墓地から召喚してもよい$/, () => statics({ type: 'summonFromZone', zone: 'mana', oncePerTurn: true }, { type: 'summonFromZone', zone: 'graveyard', oncePerTurn: true })],
[/^このクリーチャーが離れる時、このカードの下にカードがあれば、かわりに下のカードをすべて墓地に置き、このクリーチャーをクロスギア側に裏返す$/, () => ({ replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'unflip', condition: { type: 'underCount', min: 1 } }] })],
[/^このクリーチャーがバトルする時、カードを1枚引いてもよい$/, () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'draw', count: 1, upTo: true }] }] })], // ◆ 正しくは 'onBattle'（攻撃・ブロック・被攻撃の全部）。TriggerEvent 追加
// 021
[/^このクリーチャーが出た時、エレメントを1つまたは自分の手札を1枚選び、シールド化してもよい$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, element: true /* ◆ 自分の手札も候補: extraZones は owner 共通のため 'any' だと相手の手札も入る。chooseOne で分ける */ }, to: 'shield' }] }] })],
[/^このクリーチャーが攻撃する時、クリーチャーを合計3体まで、自分の手札、マナゾーン、または墓地から出す$/, () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', extraZones: ['mana', 'graveyard'], count: 3, upTo: true, filter: { cardType: 'creature' } }, to: 'battle' }] }] })],
[/^自分のハンターがバトルに勝った時、相手は自身のシールドを1つ選ぶ。このクリーチャーはそのシールドをブレイクする$/, () => ({ abilities: [{ when: 'onOtherBattleWin', who: 'self', filter: { race: 'ハンター' }, effects: [{ type: 'breakShields', count: 1, ownerPicks: true }] }] })],
[/^自分の光のクリーチャーは、すべてのバトルに勝つ$/, () => statics({ type: 'grantKeyword', keywords: { winsAllBattles: true }, appliesTo: { owner: 'self', filter: { civilization: 'light' } } })],
[/^すべてのプレイヤーは、光ではない、コスト5以下の呪文を唱えられない$/, () => statics({ type: 'cannotCast', who: 'both', filter: { cardType: 'spell', maxCost: 5, not: { civilization: 'light' } } })],
  ...Object.entries(SD1).map(([k, d]): LineRule => [new RegExp(`^${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), () => d]),
  [
    /^このクリーチャーが攻撃する時、自分の山札の上から1枚を見る。それがコスト(\d+)以下のクリーチャーなら、(?:バトルゾーンに)?出してもよい。そうしたら、このターンの終わりに、そのクリーチャーを破壊する$/,
    (m) => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'peekTopPlay', filter: { cardType: 'creature', maxCost: n(m[1]) }, endOfTurn: 'destroy' }] }] }),
  ],
  [
    /^(?:終極宣言[:：])?自分のターンのはじめに、「ブロッカー」を持つクリーチャーを好きな数、自分の手札から出してもよい。この効果を使った後、自分の「ブロッカー」を持つクリーチャーが(\d+)体以上あれば、このターンの後に自分のターンを追加する$/,
    (m) => ({ abilities: [{ when: 'onTurnStart', effects: [
      { type: 'move', target: { owner: 'self', zone: 'hand', count: 99, upTo: true, filter: { cardType: 'creature', hasKeyword: 'blocker' } }, to: 'battle' },
      { type: 'conditional', condition: count('self', 'battle', n(m[1]), { cardType: 'creature', hasKeyword: 'blocker' }), then: [{ type: 'extraTurn' }] },
    ] }] }),
  ],
  [
    /^このクリーチャーが出た時、ゼニス・カードまたは無色カードを1枚、自分の墓地から手札に戻す$/,
    () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { anyOf: [{ race: 'ゼニス' }, { colorless: true }] } }, to: 'hand' }] }] }),
  ],
  [
    /^このクリーチャーが攻撃する時、(?:【自分手札枚数以下】の|自分の手札の枚数以下のコストを持つ、)クリーチャーではないカードを1枚、自分の手札からコストを支払わずに実行してもよい$/,
    () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'playFree', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { maxCostCount: { who: 'self', zone: 'hand' }, not: { cardType: 'creature' } } } }] }] }),
  ],
  [
    /^各ターンはじめて、カードがどこからでも相手の墓地に置かれた時、自分はカードを(\d+)枚引いてもよい$/,
    (m) => ({ abilities: [{ when: 'onGravePut', who: 'opponent', oncePerTurn: true, optional: true, effects: [{ type: 'draw', count: n(m[1]) }] }] }),
  ],
  [/^相手のカードは、マナゾーンにタップして置かれ、バトルゾーンにタップして出る$/, () => statics({ type: 'manaEntersTapped', who: 'opponent' }, { type: 'opponentEntersTapped' })],
  [
    /^このクリーチャーが破壊された時、自分の墓地からタップして出してもよい$/,
    () => ({ abilities: [{ when: 'onDestroyed', optional: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } }, to: 'battle', tapped: true }] }] }),
  ],
  [
    /^このクリーチャーが出た時、相手のクリーチャーを1体選んでもよい。その選んだクリーチャーとこのクリーチャーをバトルさせる$/,
    () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'fight', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } }] }] }),
  ],
  [/^このクリーチャーが相手に選ばれた時、このクリーチャーはその相手のシールドを(\d+)つブレイクしてもよい$/, (m) => ({ abilities: [{ when: 'onTargeted', optional: true, effects: [{ type: 'breakShields', count: n(m[1]) }] }] })],
  [
    /^このクリーチャーが出た時、クリーチャーを1体選び、持ち主のマナゾーンに置く。その後、そのプレイヤーは自身の山札をシャッフル(?:し、|する。(?:自分の山札の)?)上から1枚を表向きにする。それがクリーチャーなら、そのプレイヤーはそれを出してもよい$/,
    () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'manaThenReveal' }] }] }),
  ],
  [
    /^このクリーチャーが攻撃する時、このクリーチャーの「EXライフ」シールドを墓地に置いてもよい。そうしたら、次の自分のターンのはじめまで、相手は呪文を唱えられない$/,
    () => ({ abilities: [{ when: 'onAttack', optional: true, effects: [
      { type: 'move', target: { owner: 'self', zone: 'shield', count: 1, filter: { exShieldOnly: true } }, to: 'graveyard' },
      { type: 'conditional', condition: { type: 'chosenMatches', filter: {} }, then: [{ type: 'turnStatic', static: { type: 'cannotCast', who: 'opponent' }, untilNextTurn: true }] },
    ] }] }),
  ],
  [
    /^このクリーチャーが(?:バトルゾーンに)?出た時、自分の手札を(\d+)枚、表向きまたは裏向きでシールド化してもよい。そうしたら、自分のシールドを1つ手札に加える。その「S・トリガー」は使えない$/,
    (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'optional', effects: [{ type: 'chooseOne', options: [true, false].map((faceUp) => ({ label: faceUp ? '表向きでシールド化' : '裏向きでシールド化', effects: [
      { type: 'move' as const, target: { owner: 'self' as const, zone: 'hand' as const, count: n(m[1]) }, to: 'shield' as const, faceUp },
      { type: 'move' as const, target: { owner: 'self' as const, zone: 'shield' as const, count: 1 }, to: 'hand' as const },
    ] })) }] }] }] }),
  ],
  [
    /^このクリーチャーが出た時、自分のシールドを1つ手札に加えてもよい。その「S・トリガー」は使えない。そうしたら、自分の山札の上から(\d+)枚を墓地に置く$/,
    (m) => ({ abilities: [{ when: 'onSummon', effects: [
      { type: 'move', target: { owner: 'self', zone: 'shield', count: 1, upTo: true }, to: 'hand' },
      { type: 'conditional', condition: { type: 'chosenMatches', filter: {} }, then: [{ type: 'deckTopTo', count: n(m[1]), to: 'graveyard' }] },
    ] }] }),
  ],
  [
    /^各ターンに1度、自分のクリーチャーが破壊される時、かわりにカードを(\d+)枚、自分の墓地から好きな順序で山札の下に置いてもよい$/,
    (m) => ({ replacements: [{ event: 'destroyed', subject: 'anyOwn', instead: 'payCards', pay: { from: 'graveyard', count: n(m[1]), to: 'deckBottom' }, optional: true, oncePerTurn: true }] }),
  ],
  [
    /^自分のターンの終わりに、自分のクリーチャーのパワーが一番大きければ、カードを(\d+)枚引く$/,
    (m) => ({ abilities: [{ when: 'onTurnEnd', condition: { type: 'ownPowerLargest' }, effects: [{ type: 'draw', count: n(m[1]) }] }] }),
  ],
  [
    /^自分の他のクリーチャーすべてに「ブロッカー」を与え、それらを自分のターンの終わりにアンタップする$/,
    () => ({
      statics: [{ type: 'grantKeyword', keywords: { blocker: true }, appliesTo: { owner: 'self', excludeSelf: true, filter: { cardType: 'creature' } } }],
      abilities: [{ when: 'onTurnEnd', effects: [{ type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all', filter: { cardType: 'creature', excludeSelf: true } } }] }],
    }),
  ],
  [/^自分がカードを引く時、かわりにカードを2枚引いてもよい$/, () => statics({ type: 'drawDouble' })],
  [
    /^このクリーチャーが出た時、自分のマナゾーンにある文明1つにつき、カードを1枚引いてもよい。その後、引いたのと同じ枚数のカードを、自分の手札から好きな順序で山札の下に置く$/,
    () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'optional', effects: [{ type: 'drawPerManaCivThenBottom' }] }] }] }),
  ],
  [
    /^自分の、ドラゴン(?:・クリーチャー)+と超化獣(?:・)?クリーチャーの召喚コストを(\d+)少なくする。ただしコストは0以下にならない$/,
    (m) => statics({ type: 'costMod', amount: -n(m[1]), appliesTo: { owner: 'self', filter: { cardType: 'creature', anyOf: [{ race: 'ドラゴン' }, { race: '超化獣' }] } }, minCost: 1 }),
  ],
  [
    /^自分の、ドラゴンと他の超化獣すべてに「スピードアタッカー」を与える$/,
    () => statics({ type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', filter: { race: 'ドラゴン' } } }, { type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', excludeSelf: true, filter: { race: '超化獣' } } }),
  ],

  [/^このクリーチャーが攻撃する時、自分の手札(?:にあるカード)?がなければカードを(\d+)枚引く$/, (m) => ({ abilities: [{ when: 'onAttack', condition: { type: 'compare', left: { who: 'self', zone: 'hand' }, op: '<=', right: 0 }, effects: [{ type: 'draw', count: n(m[1]) }] }] })],
  [
    /^自分の手札またはマナゾーンに3種のキング・セル《新世界王の権威》《新世界王の思想》《新世界王の闘気》が揃っていれば、合体させ、コストを支払ってこのキング・クリーチャーを召喚してもよい$/,
    () => ({ altPlays: [{ name: 'キング・セル合体召喚', king: true, cost: 9, condition: { type: 'and', conditions: ['新世界王の権威', '新世界王の思想', '新世界王の闘気'].map((name): Condition => ({ type: 'or', conditions: [count('self', 'hand', 1, { nameIncludes: name }), count('self', 'mana', 1, { nameIncludes: name })] })) } }] }),
  ],
  [
    /^自分の墓地に((?:《[^》]+》、?)+)が揃っていれば、合体させ、\[dd01\]支払って《[^》]+》を召喚してもよい$/,
    (m) => {
      const cells = [...m[1].matchAll(/《([^》]+)》/g)].map((x) => x[1]);
      return { altPlays: [{ name: 'ディメンジョン・セル合体召喚', from: 'graveyard', king: true, cells, cost: 1, civilizations: ['darkness'], condition: { type: 'and', conditions: cells.map((name) => count('self', 'graveyard', 1, { nameEquals: name })) } }] };
    },
  ],
  [/^このクリーチャーは、出たターンの間ブロックされない$/, () => statics({ type: 'grantKeyword', keywords: { unblockable: true }, appliesTo: { owner: 'self', onlySelf: true, filter: { enteredThisTurn: true } } })],
  [
    /^自分が「G・ストライク」を使った時、自分の山札の上から1枚目をマナゾーンに置き、相手のクリーチャーを1体選んでタップしてもよい$/,
    () => ({ abilities: [{ when: 'onGStrike', optional: true, effects: [{ type: 'deckTopTo', count: 1, to: 'mana' }, { type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }] }] }),
  ],
  [
    /^自分のコスト(\d+)以下のクリーチャーすべてに「ブロッカー」を与え、自分のターンの終わりにそれらをアンタップする$/,
    (m) => ({
      statics: [{ type: 'grantKeyword', keywords: { blocker: true }, appliesTo: { owner: 'self', filter: { cardType: 'creature', maxCost: n(m[1]) } } }],
      abilities: [{ when: 'onTurnEnd', effects: [{ type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all', filter: { cardType: 'creature', maxCost: n(m[1]) } } }] }],
    }),
  ],
  [
    /^相手のターン中にはじめて、相手のエレメントが出た時または相手が呪文を唱えた時、自分はカードを1枚引いてもよい。その後、そのエレメントまたは呪文以下のコストのクリーチャーを1体、自分の手札から出してもよい$/,
    () => ({
      abilities: (['onOtherSummon', 'onSpellCast'] as const).map((when) => ({
        when,
        who: 'opponent' as const,
        condition: { type: 'and' as const, conditions: [{ type: 'opponentTurn' as const }, { type: 'not' as const, condition: { type: 'usedThisTurn' as const, key: 'gerusu' } }] },
        effects: [
          { type: 'markUsed' as const, key: 'gerusu' },
          { type: 'optional' as const, effects: [{ type: 'draw' as const, count: 1 }] },
          { type: 'choose' as const, target: { owner: 'any' as const, zone: 'battle' as const, count: 'all' as const, ref: 'event' as const } },
          { type: 'move' as const, target: { owner: 'self' as const, zone: 'hand' as const, count: 1, upTo: true, maxCostOfChosen: true, filter: { cardType: 'creature' as const } }, to: 'battle' as const },
        ],
      })),
    }),
  ],
  [
    /^自分のクリーチャーが出た時、そのクリーチャーと同じコストを持つ自分の他のクリーチャーがなければ、相手のクリーチャーを1体選ぶ。次の自分のターンのはじめまで、その選んだクリーチャーは攻撃もブロックもできない。その後、カードを1枚引く$/,
    () => ({
      abilities: (['onSummon', 'onOtherSummon'] as const).map((when) => ({
        when,
        who: 'self' as const,
        filter: { uniqueCostInBattle: true },
        effects: [
          { type: 'grantKeyword' as const, target: { owner: 'opponent' as const, zone: 'battle' as const, count: 1, filter: { cardType: 'creature' as const } }, keywords: { cannotAttack: true, cannotBlock: true }, untilNextTurn: true },
          { type: 'draw' as const, count: 1 },
        ],
      })),
    }),
  ],
  [/^自分の墓地から出たクリーチャーはすべて、出たターンに相手プレイヤーを攻撃できる$/, () => statics({ type: 'grantKeyword', keywords: { attackPlayersOnEnterTurn: true }, appliesTo: { owner: 'self', filter: { enteredFrom: 'graveyard' } } })],
  [/^この鼓動が出た時、これに封印を(\d+)つ付け、その後、カードを(\d+)枚引く$/, (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'sealSelf', count: n(m[1]) }, { type: 'draw', count: n(m[2]) }] }] })],
  [/^この鼓動は離れない$/, () => ({ keywords: { cannotLeave: true } })],
  [
    /^(?:禁断解放[:：]この鼓動の封印がすべて外れた時、|このクリーチャーが禁断解放した時、)自分の山札を見る。クリーチャーを1体、自分の山札、マナゾーン、または墓地から出してもよい。その後、山札をシャッフルする$/,
    () => ({ abilities: [{ when: 'onUnleash', effects: [{ type: 'move', target: { owner: 'self', zone: 'deck', extraZones: ['mana', 'graveyard'], count: 1, upTo: true, filter: { cardType: 'creature' } }, to: 'battle' }, { type: 'shuffleDeck' }] }] }),
  ],
  [
    /^このクリーチャーが攻撃する時、バトルゾーンにあるエレメントを1つと、その持ち主のマナゾーンにある、それよりコストが小さいエレメント(?:・クリーチャー)*を1つ選んでもよい。選ばれたエレメントの持ち主は、それらを入れ替える$/,
    () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'swapElementMana' }] }] }),
  ],
  [
    /^このターン中に出した自分の、自然のクリーチャー1体または自然のタマシード1つにつき、このクリーチャーの召喚コストを(\d+)少なくする。ただしコストは0以下にならない$/,
    (m) => ({ selfCost: { amount: n(m[1]), per: { who: 'self', zone: 'battle', filter: { civilization: 'nature', enteredThisTurn: true } }, unit: 1, min: 1 } }),
  ],
  [
    /^シビルカウント(\d+)[:：]自分の、?自然の、?クリーチャーまたは(?:自然の)?タマシードが合計\d+つ以上あれば、相手のターン中、相手の、?クリーチャーまたはタマシードが出てその能力がトリガーする時、かわりにその能力はトリガーしない$/,
    (m) => statics({ type: 'suppressEnterTriggers', condition: { type: 'and', conditions: [{ type: 'opponentTurn' }, count('self', 'battle', n(m[1]), { civilization: 'nature' })] } }),
  ],
  [
    /^(?:メテオバーン[:：])?各ターン、はじめてこのクリーチャーが攻撃する時、このクリーチャーの下にあるカードを(\d+)枚まで墓地に置いてもよい。こうしてドラゴン・カードを置いたら、このクリーチャーをアンタップする。こうしてエンジェル・コマンド・カードを置いたら、このクリーチャーがこのターンに破壊される時、かわりにとどまる$/,
    (m) => ({ abilities: [{ when: 'onAttack', oncePerTurn: true, effects: [
      { type: 'discardUnder', count: n(m[1]), upTo: true },
      { type: 'conditional', condition: { type: 'chosenMatches', filter: { race: 'ドラゴン' } }, then: [{ type: 'selfAction', action: 'untap' }] },
      { type: 'conditional', condition: { type: 'chosenMatches', filter: { race: 'エンジェル・コマンド' } }, then: [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1, filter: { selfOnly: true } }, keywords: { stayOnDestroy: true } }] },
    ] }] }),
  ],
  [
    /^各ターン、このクリーチャーがはじめてタップした時、自分のマナゾーンにドラゴン・カードまたはジョーカーズ・カードが合計(\d+)枚以上あれば、このクリーチャーをアンタップする$/,
    (m) => ({ abilities: [{ when: 'onTap', oncePerTurn: true, condition: count('self', 'mana', n(m[1]), { anyOf: [{ race: 'ドラゴン' }, { race: 'ジョーカーズ' }] }), effects: [{ type: 'selfAction', action: 'untap' }] }] }),
  ],
  [/^このクリーチャーが出たターンの間、クリーチャーを1体、自分のマナゾーンから召喚してもよい$/, () => statics({ type: 'summonFromZone', zone: 'mana', oncePerTurn: true, filter: { cardType: 'creature' }, condition: { type: 'selfEnteredThisTurn' } })],
  [
    /^自分の山札の上から(\d+)枚を見る。その中からコスト(\d+)のカードを1枚、表向きにしてから手札に加えてもよい。残りをシャッフルし、山札の下に置く$/,
    (m, kind) => ({ abilities: [{ when: kind === 'spell' ? 'onCast' : 'onSummon', effects: [{ type: 'lookAtTop', count: n(m[1]), pickCount: 1, pickFilter: { minCost: n(m[2]), maxCost: n(m[2]) }, pickTo: 'hand', restTo: 'deckBottom' }] }] }),
  ],
  [
    /^このクリーチャーが出た時、進化ではない(サムライ)(?:・クリーチャー)+を(\d+)体まで、自分の手札から出してもよい。そのクリーチャーに「スピードアタッカー」を与える。そのターンの終わりに、それらを破壊する$/,
    (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: n(m[2]), upTo: true, filter: { race: m[1], cardType: 'creature', nonEvolution: true } }, to: 'battle', grant: { keywords: { speedAttacker: true } }, endOfTurn: 'destroy' }] }] }),
  ],
  [
    /^このクリーチャーが出た時、または相手のターンのはじめに、自分の山札の上から1枚を見てもよい。そうしたら、それを手札に加えるか、タップしてマナゾーンに置く$/,
    () => {
      const effects: EffectDef[] = [{ type: 'optional', effects: [{ type: 'chooseOne', options: [
        { label: '手札に加える', effects: [{ type: 'deckTopTo', count: 1, to: 'hand' }] },
        { label: 'タップしてマナゾーンに置く', effects: [{ type: 'deckTopTo', count: 1, to: 'mana', tapped: true }] },
      ] }] }];
      return { abilities: [{ when: 'onSummon', effects }, { when: 'onTurnStart', who: 'opponent', effects }] };
    },
  ],
  [
    /^このタマシードが出た時、自分の山札の上から1枚を見る。それをシールド化するか、手札に加えるか、あるいは、?マナゾーンに置く$/,
    () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'chooseOne', options: (['shield', 'hand', 'mana'] as const).map((to) => ({ label: to === 'shield' ? 'シールド化する' : to === 'hand' ? '手札に加える' : 'マナゾーンに置く', effects: [{ type: 'deckTopTo' as const, count: 1, to }] })) }] }] }),
  ],
  [
    /^このタマシードが出た時、次の中から1回選ぶ。?▶プレイヤー1人の墓地(?:にある|の)カードを好きな(?:枚)?数選ぶ。その持ち主は、それらのカードをシャッフルし、山札の下に置く。?▶コスト(\d+)以下のエレメントを1つ、またはマナゾーンにあるカードを1枚選び、持ち主の山札の下に置く。そのカードの持ち主は、自身の山札の上から1枚をマナゾーンに置く$/,
    (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'chooseOne', options: [
      { label: '墓地のカードを山札の下に置く', effects: [{ type: 'chooseOne', options: (['opponent', 'self'] as const).map((owner) => ({ label: owner === 'self' ? '自分の墓地' : '相手の墓地', effects: [{ type: 'move' as const, target: { owner, zone: 'graveyard' as const, count: 99, upTo: true }, to: 'deckBottom' as const, shuffled: true }] })) }] },
      { label: `コスト${m[1]}以下のエレメントかマナを山札の下へ`, effects: [
        { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, extraZones: ['mana'], filter: { maxCost: n(m[1]) } }, to: 'deckBottom' },
        { type: 'deckTopTo', count: 1, to: 'mana', who: 'opponent' },
      ] },
    ] }] }] }),
  ],
  [
    /^このクリーチャーが召喚によって出た時、相手と(\d+)回ガチンコ・ジャッジする。自分がクリーチャーを表向きにして勝つたび、そのクリーチャーを山札の下に置くかわりに出す。自分が呪文を表向きにして勝つたび、その呪文を山札の下に置くかわりにコストを支払わずに唱える$/,
    (m) => ({ abilities: [{ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [{ type: 'gachinkoPlay', times: n(m[1]) }] }] }),
  ],
  [
    /^(?:虹帝双極∞[:：])?自分の山札の上から(\d+)枚を表向きにする。こうして表向きにしたツインパクトカードの呪文側を、コストを支払わずに唱えてもよい。そうしたら、その呪文を唱えた後、墓地に置くかわりに出す。残りをマナゾーンに置く$/,
    (m) => ({ abilities: [{ when: 'onCast', effects: [{ type: 'twinSpellsThenEnter', count: n(m[1]) }] }] }),
  ],
  [/^このクリーチャーがシールドをブレイクする時、かわりに相手の山札の上から(\d+)枚を、?(?:持ち主の)?墓地に置く$/, (m) => ({ keywords: { breakMills: n(m[1]) } })],
  [/^相手のターン(?:中)?に、?相手のクリーチャーが超次元ゾーン以外から出る時、かわりにそれを相手の超次元ゾーンに置く。次の相手のターンのはじめに、相手はそのクリーチャーを超次元ゾーンから出す$/, () => statics({ type: 'entryToHyperspace' })],
  [
    /^このクリーチャーが出た時、自分の山札の上から(\d+)枚を表向きにする。その中から、異なるカードタイプを持つカードを好きな数選び、手札に加える。残りを好きな順序で山札の下に置く$/,
    (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'revealDistinctTypes', count: n(m[1]) }] }] }),
  ],
  [/^バトル中、またはこれを山札で表向きにしている間、これのパワーを∞にする$/, () => ({ keywords: { infinitePower: true } })],
  [/^相手が(ドラゴン)(?:・クリーチャー)*を出す時、相手はかわりにそれを墓地に置く$/, (m) => statics({ type: 'enterInstead', who: 'opponent', to: 'graveyard', filter: { race: m[1] } })],
  [
    /^ファイナル革命[:：]このクリーチャーが「革命チェンジ」によって出た時、そのターン中?に他の「ファイナル革命」を(?:まだ)?使っていなければ、相手のクリーチャーを1体選び、持ち主の手札に戻す。その後、コストの合計がその選んだクリーチャーのコスト以下になるように?、進化ではない多色クリーチャーを(\d+)体まで、自分の手札から出す$/,
    (m) => ({ abilities: [{ when: 'onSummon', condition: { type: 'and', conditions: [{ type: 'enteredByRevolution' }, { type: 'not', condition: { type: 'usedThisTurn', key: 'ファイナル革命' } }] }, effects: [
      { type: 'markUsed', key: 'ファイナル革命' },
      { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, to: 'hand' },
      { type: 'move', target: { owner: 'self', zone: 'hand', count: n(m[1]), upTo: true, maxTotalCostOfChosen: true, filter: { cardType: 'creature', multicolor: true, nonEvolution: true } }, to: 'battle' },
    ] }] }),
  ],
  [/^多色マナ武装5[:：]このカードが自分の手札にあり、自分のマナゾーンにカードが5枚以上あってすべての文明が揃っていれば、このクリーチャーに「スーパー・S・バック」を与える$/, () => ({ keywords: { superSBackArmed: true } })],
  [/^相手のドラグハートは龍解できない$/, () => statics({ type: 'cannotDragonSolve' })],
  [
    /^このクリーチャーが攻撃する時、自分が負けるか中止するまで、相手とガチンコ・ジャッジする。その後、こうして自分が勝った回数、このクリーチャーは相手のシールドを1つブレイクする$/,
    () => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'gachinkoRepeat', per: 'break' }] }] }),
  ],
  [
    /^このクリーチャーの攻撃の終わりに、自分が負けるか中止するまで、相手とパワー・ガチンコ・ジャッジする。その後、こうして自分が勝った回数、次の効果を使う。?▶相手は自身の、?クリーチャーまたはシールドを1つ選び、持ち主のマナゾーンに置く$/,
    () => ({ abilities: [{ when: 'onAttackEnd', effects: [{ type: 'gachinkoRepeat', power: true, per: 'foeToMana' }] }] }),
  ],
  [
    /^このクリーチャーが召喚によって出た時、自分の山札の上から(\d+)枚を墓地に置く。その後、コストの合計が(\d+)以下になるように、進化ではないクリーチャーを(\d+)体まで、封印を1つずつ付けて自分の墓地から出す$/,
    (m) => ({ abilities: [{ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [
      { type: 'deckTopTo', count: n(m[1]), to: 'graveyard' },
      { type: 'move', target: { owner: 'self', zone: 'graveyard', count: n(m[3]), upTo: true, maxTotalCost: n(m[2]), filter: { cardType: 'creature', nonEvolution: true } }, to: 'battle' },
      { type: 'seal', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' } },
    ] }] }),
  ],
  [
    /^次の中から(\d+)回選ぶ。同じものを選んでもよい▶数字を1つ選ぶ。次の自分のターンのはじめまで、相手はその数字と同じコストの呪文を唱えられない▶相手のパワー(\d+)以下のクリーチャーを1体選び、破壊する▶自分のクリーチャーを1体選び、このターン、そのパワーを2倍にし、「パワード・ブレイカー」を与える$/,
    (m) => ({ abilities: [{ when: 'onCast', effects: Array.from({ length: n(m[1]) }, (): EffectDef => ({ type: 'chooseOne', options: [
      { label: '数字を選んで呪文を封じる', effects: [{ type: 'lockSpellCost' }] },
      { label: `パワー${m[2]}以下を破壊`, effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', maxPower: n(m[2]) } } }] },
      { label: 'パワー2倍とパワード・ブレイカー', effects: [{ type: 'powerMod', target: { owner: 'self', zone: 'battle', count: 1 }, amount: 0, double: true }, { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1, ref: 'chosen' }, keywords: { poweredBreaker: true } }] },
    ] })) }] }),
  ],
  [
    /^このクリーチャーが出た時、アウトレイジ・カードと無色呪文を好きな数、自分の墓地から手札に戻す$/,
    () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 99, upTo: true, filter: { anyOf: [{ race: 'アウトレイジ' }, { cardType: 'spell', colorless: true }] } }, to: 'hand' }] }] }),
  ],
  [
    /^Dスイッチ[:：]クリーチャーが自分を攻撃する時、このD2フィールドをゲーム中で(?:1|一)度上下逆さまにしてもよい。そうしたら、コスト(\d+)以下でその文明がすべて自分のマナゾーンにある、クリーチャーではないカードを1枚、自分の手札からコストを支払わずに実行してもよい$/,
    (m) => ({ abilities: [{ when: 'onOtherAttackPlayer', who: 'any', optional: true, dSwitch: true, effects: [{ type: 'dSwitchFlip' }, { type: 'playFree', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { maxCost: n(m[1]), civsInOwnerMana: true, not: { cardType: 'creature' } } } }] }] }),
  ],
  [/^相手の山札から、手札以外のゾーンにカードが置かれる時、かわりにそのカードを持ち主の山札の下に置く$/, () => statics({ type: 'deckEntryToBottom', opponentOnly: true, anyZone: true })],
  [/^このフィールドが出た時、これに封印を(\d+)つ付ける$/, (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'sealSelf', count: n(m[1]) }] }] })],
  [
    /^自分の、闇または火のコマンド(?:・クリーチャー)+、名前に《禁断》とあるクリーチャーの召喚コストを(\d+)少なくする。ただしコストは0以下にならない$/,
    (m) => statics({ type: 'costMod', amount: -n(m[1]), appliesTo: { owner: 'self', filter: { cardType: 'creature', anyOf: [{ race: 'コマンド', civilization: 'darkness' }, { race: 'コマンド', civilization: 'fire' }, { nameIncludes: '禁断' }] } }, minCost: 1 }),
  ],
  [
    /^(?:禁断爆発[:：])?このクリーチャーが禁断爆発した時、(?:このクリーチャー|これ)を山札に加えてシャッフルする。その後、カードを(\d+)枚、自分の墓地から手札に戻す$|^禁断爆発[:：]このフィールドから封印がすべて外れた時、これを山札に加えてシャッフルする。その後、カードを(\d+)枚、自分の墓地から手札に戻す$/,
    (m) => ({ abilities: [{ when: 'onUnleash', effects: [{ type: 'selfAction', action: 'deckBottom' }, { type: 'shuffleDeck' }, { type: 'move', target: { owner: 'self', zone: 'graveyard', count: n(m[1] ?? m[2]) }, to: 'hand' }] }] }),
  ],
  [
    /^自分のターンの終わりに、このターン、クリーチャーが(\d+)体以上破壊されていれば、このターンの後に自分のターンを追加する$/,
    (m) => ({ abilities: [{ when: 'onTurnEnd', condition: { type: 'destroyedThisTurn', min: n(m[1]) }, effects: [{ type: 'extraTurn' }] }] }),
  ],
  [
    /^このクリーチャーが召喚または「ドロン・ゴー」によって出た時、コスト(\d+)以下の、オラクルとアウトレイジとデスパペットをすべて、自分の墓地から出す$/,
    (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', filter: { cardType: 'creature', maxCost: n(m[1]), anyOf: [{ race: 'オラクル' }, { race: 'アウトレイジ' }, { race: 'デスパペット' }] } }, to: 'battle' }] }] }),
  ],
  [
    /^このクリーチャーを召喚する時、自分のシールドを2つまで選ぶ。選んだシールド1つにつき、このクリーチャーの召喚コストを(\d+)少なくする。このクリーチャーが出た時、選んだシールドを手札に加える。その「S・トリガー」は使えない$/,
    (m) => ({
      altPlays: [1, 2].map((k) => ({
        name: `シールド${k}つを手札に加えて召喚`,
        reduce: n(m[1]) * k,
        condition: count('self', 'shield', k),
        then: Array.from({ length: k }, (): EffectDef => ({ type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'hand' })),
      })),
    }),
  ],
  [
    /^メテオバーン[:：]このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを(\d+)枚まで、墓地に置いてもよい。こうして墓地に置いたカード1枚につき、闇または火の、コスト(\d+)以下の呪文を1枚自分の墓地からコストを支払わずに唱え、山札の下に置く$|^このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを(\d+)枚まで、墓地に置いてもよい。こうして墓地に置いたカード1枚につき、闇または火の、コスト(\d+)以下の呪文を1枚自分の墓地からコストを支払わずに唱え、山札の下に置く$/,
    (m) => ({
      abilities: [
        {
          when: 'onAttack',
          effects: [
            { type: 'discardUnder', count: n(m[1] ?? m[3]), upTo: true },
            { type: 'playFree', target: { owner: 'self', zone: 'graveyard', count: 1, countOfChosen: true, filter: { cardType: 'spell', maxCost: n(m[2] ?? m[4]), anyOf: [{ civilization: 'darkness' }, { civilization: 'fire' }] } }, as: 'spell', after: 'deckBottom' },
          ],
        },
      ],
    }),
  ],
  [
    /^進化GV・Ω[:：]自分の墓地、マナゾーン、バトルゾーンからクリーチャーを1体ずつ選び、このクリーチャーをその上に重ねつつ出す$/,
    () => ({ evolveSpec: { zones: ['graveyard', 'mana', 'battle'], filter: { cardType: 'creature' }, count: 3, eachZone: true } }),
  ],
  [
    /^自分の「EXライフ」シールドが離れた時、このクリーチャーの下にあるカードを1枚墓地に置く。それが進化ではないクリーチャーなら、自分の墓地から出す$/,
    () => ({
      abilities: [
        {
          when: 'onShieldLeft',
          who: 'self',
          exShieldOnly: true,
          effects: [
            { type: 'discardUnder', count: 1 },
            { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, ref: 'chosen', refPick: true, filter: { cardType: 'creature', nonEvolution: true } }, to: 'battle' },
          ],
        },
      ],
    }),
  ],
  [/^いずれかのプレイヤーの山札から、バトルゾーンまたはマナゾーンにカードが置かれる時、かわりにそのプレイヤーはそのカードを山札の下に置く$/, () => statics({ type: 'deckEntryToBottom' })],
  [
    /^カードが自分のシールドゾーンに表向きで置かれた時、自分のマナゾーンにあるカードが(\d+)枚以上なら、このクリーチャーを自分の手札から出してもよい$/,
    (m) => ({ handTriggers: [{ when: 'ownFaceUpShield', condition: count('self', 'mana', n(m[1])), effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { selfOnly: true } }, to: 'battle' }], cutIn: '' }] }),
  ],
  [/^このクリーチャーが出た時、各プレイヤー1人につき、そのプレイヤーのクリーチャーを2体選び、そのうち1体をもう1体の下に置いてもよい$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'stackTwo' }] }] })],
  [
    /^自分がゲームに負ける時、これが進化クリーチャーなら、かわりにこのクリーチャーの下にあるカードをすべて墓地に置いてもよい$/,
    () => ({ replacements: [{ event: 'lose', subject: 'self', instead: 'discardAllUnder', optional: true }] }),
  ],
  [
    /^自分がゲームに負ける時、かわりにこのタマシードから進化できるコスト(\d+)以下の(デモニオ)・クリーチャーを1体、自分の手札からこの上に置いてもよい$/,
    (m) => ({ replacements: [{ event: 'lose', subject: 'self', instead: 'evolveFromHand', filter: { maxCost: n(m[1]), race: m[2], evolution: true }, optional: true }] }),
  ],
  [
    /^(?:W・ブレイカー)?鬼タイム[:：]自分がゲームに負ける時、自分と相手のシールドが合計(\d+)つ以下なら、かわりにこのクリーチャーを破壊してもよい$|^自分がゲームに負ける時、自分と相手のシールドが合計(\d+)つ以下なら、かわりにこのクリーチャーを破壊してもよい$/,
    (m) => ({ replacements: [{ event: 'lose', subject: 'self', instead: 'destroyOwn', filter: { selfOnly: true }, optional: true, condition: { type: 'compare', left: { who: 'any', zone: 'shield' }, op: '<=', right: n(m[1] ?? m[2]) } }] }),
  ],
  [
    /^自分の山札の上から(\d+)枚を見る。その中から1枚を表向きでシールド化し、残りを1枚ずつ、手札と墓地に置く。こうして墓地に置いたカード以下のコストの相手のクリーチャーを1体選び、破壊する$/,
    (m) => ({ abilities: [{ when: 'onCast', effects: [
      { type: 'lookAtTop', count: n(m[1]), pickCount: 1, mustPick: true, pickTo: 'shield', pickFaceUp: true, restTo: 'deckBottom', more: [{ pickCount: 1, mustPick: true, pickTo: 'hand' }, { pickCount: 1, mustPick: true, pickTo: 'graveyard' }] },
      { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, maxCostOfChosen: true, filter: { cardType: 'creature' } } },
    ] }] }),
  ],
  [
    /^自分の山札の上から(\d+)枚を見る。その中から1枚をマナゾーンに置き、1枚を手札に加え、残りの1枚を墓地に置く。こうして墓地に置いたカード以下のコストの相手のクリーチャーを1体選び、破壊する$/,
    (m) => ({ abilities: [{ when: 'onCast', effects: [
      { type: 'lookAtTop', count: n(m[1]), pickCount: 1, mustPick: true, pickTo: 'mana', restTo: 'deckBottom', more: [{ pickCount: 1, mustPick: true, pickTo: 'hand' }, { pickCount: 1, mustPick: true, pickTo: 'graveyard' }] },
      { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, maxCostOfChosen: true, filter: { cardType: 'creature' } } },
    ] }] }),
  ],
  [
    /^相手のクリーチャーを1体選び、破壊する。その選んだクリーチャーよりコストが小さいゴッドを1つ、自分の墓地から出してもよい。こうして出さなければ、カードを(\d+)枚引いてもよい$/,
    (m) => ({ abilities: [{ when: 'onCast', effects: [
      { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
      { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, maxCostOfChosen: true, chosenCostPlus: -1, filter: { race: 'ゴッド' } }, to: 'battle' },
      { type: 'conditional', condition: { type: 'not', condition: { type: 'chosenMatches', filter: { race: 'ゴッド' }, owner: 'self' } }, then: [{ type: 'optional', effects: [{ type: 'draw', count: n(m[1]) }] }] },
    ] }] }),
  ],
  [
    /^相手のターンの終わりに、そのターン自分のクリーチャーが破壊されていて、自分のマナゾーンに(闇)と(火)文明があれば、この呪文をコストを支払わずに唱えてもよい$/,
    () => ({ handTriggers: [{ when: 'opponentTurnEnd', condition: { type: 'and', conditions: [{ type: 'destroyedThisTurn', min: 1 }, count('self', 'mana', 1, { civilization: 'darkness' }), count('self', 'mana', 1, { civilization: 'fire' })] } }] }),
  ],
  [
    /^自分の山札をシャッフル(?:し、|する。自分の山札の)上から(\d+)枚を見る。その中から、(ロスト・クルセイダー)(?:・クリーチャー)+を1体、コストを支払わずに召喚してもよい。残りを好きな順序で山札の下に置く。このターン、そのクリーチャーに「ブロッカー」を与える。次の自分のターンのはじめに、そのクリーチャーを手札に戻す$/,
    (m) => ({ abilities: [{ when: 'onCast', effects: [
      { type: 'shuffleDeck' },
      { type: 'lookAtTop', count: n(m[1]), pickCount: 1, pickFilter: { race: m[2], cardType: 'creature' }, pickTo: 'battle', restTo: 'deckBottom', pickGrant: { keywords: { blocker: true } } },
      { type: 'atNextTurnStart', effects: [{ type: 'move', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' }, to: 'hand' }] },
    ] }] }),
  ],
  [
    /^自分の山札の上から(\d+)枚を見る。その中からコスト(\d+)以下のゴッド(?:・クリーチャー)+を1体出してもよい。残りを好きな順序で山札の下に置く。その後、そのゴッドにリンクできるゴッド(?:・クリーチャー)+を1体、自分の手札からコストを支払わずに召喚してもよい$/,
    (m) => ({ abilities: [{ when: 'onCast', effects: [
      { type: 'lookAtTop', count: n(m[1]), pickCount: 1, pickFilter: { race: 'ゴッド', cardType: 'creature', maxCost: n(m[2]) }, pickTo: 'battle', restTo: 'deckBottom' },
      { type: 'linkGods', zone: 'hand', max: 1, toChosen: true },
    ] }] }),
  ],
  [
    /^(ビートジョッキー)(?:・クリーチャー)+を1体、自分の手札から出してもよい。そうしたら、相手のクリーチャーを1体選ぶ。その2体をバトルさせる。そのターンの終わりに、そのビートジョッキーを破壊する$/,
    (m) => ({ abilities: [{ when: 'onCast', effects: [
      { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { race: m[1], cardType: 'creature' } }, to: 'battle', endOfTurn: 'destroy' },
      { type: 'conditional', condition: { type: 'chosenMatches', filter: { race: m[1] } }, then: [{ type: 'fight', fighter: 'chosen', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }] },
    ] }] }),
  ],
  [/^シンパシー[:：]自分の墓地にあるゴッド・カード$/, () => ({ selfCost: { amount: 1, per: { who: 'self', zone: 'graveyard', filter: { race: 'ゴッド' } }, unit: 1, min: 1 } })],
  [
    /^クリーチャーを1体、自分の墓地から出してもよい。その後、それにリンクできる好きな数のゴッドを、自分の墓地からリンクして出してもよい$/,
    () => ({ abilities: [{ when: 'onCast', effects: [
      { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { cardType: 'creature' } }, to: 'battle' },
      { type: 'linkGods', zone: 'graveyard', max: 40, toChosen: true },
    ] }] }),
  ],
  [/^パラレル解除(?:\(.*\))?$/, () => ({ replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'unflip' }] })],
  // shortcut: 3枚を下に置く順番は相手に聞かない（表向きにした順）。順番が勝敗に関わる場面が出たら選ばせる
  [/^このクリーチャーが(?:バトルゾーンに)?出た時、相手は自身の山札の上から3枚を表向きにする。そのうちの1枚のコスト以下のコストを持つ相手のクリーチャーを1体破壊する。その後、相手は表向きにした3枚を好きな順序で山札の一番下に置く$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', deckOf: 'opponent', count: 3, pickCount: 3, pickAll: true, pickTo: 'deckBottom', restTo: 'deckBottom' }, { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, maxCostOfChosen: true, filter: { cardType: 'creature' } } }] }] })],
  [/^覚醒 ?[:：]自分のターンのはじめに、(?:バトルゾーンに)?自分の(水)と(火|自然)のサイキック・クリーチャーがそれぞれ1体以上あれば、このクリーチャーをコストの大きいほうに裏返す$/, (m) => ({ abilities: [{ when: 'onTurnStart', who: 'self', condition: { type: 'and', conditions: [m[1], m[2]].map((c): Condition => ({ type: 'compare', left: { who: 'self', zone: 'battle', filter: { cardType: 'creature', typeLabelIncludes: 'サイキック', civilization: c === '水' ? 'water' : c === '火' ? 'fire' : 'nature' } }, op: '>=', right: 1 })) }, effects: [{ type: 'flipSelf', to: 'toggle' }] }] })],
  [/^相手が自身の山札を1枚以上見る時または表向きにする時、かわりに相手の山札の上から1枚目?を表向きにする$/, () => statics({ type: 'deckLookReplace' })],
  [/^進化-このクリーチャーと同じソウルを(?:ひとつ|1つ)でも持つ自分のクリーチャー1体の上に置く$/, () => ({ evolveSpec: { zones: ['battle'], filter: { cardType: 'creature', soul: true }, count: 1 } })],
  [/^このクリーチャーが攻撃する時、このクリーチャーと同じソウルを(?:ひとつ|1つ)でも持つクリーチャーを2体、自分の手札から捨ててもよい。そうした場合、このクリーチャーをアンタップする$/, () => ({ abilities: [{ when: 'onAttack', optional: true, condition: { type: 'compare', left: { who: 'self', zone: 'hand', filter: { cardType: 'creature', soul: true } }, op: '>=', right: 2 }, effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 2, filter: { cardType: 'creature', soul: true } }, to: 'graveyard' }, { type: 'ifChosen', then: [{ type: 'selfAction', action: 'untap' }] }] }] })],
  [/^このクリーチャー(?:をバトルゾーンに出した|が出た)時、自分の山札の上から3枚をすべてのプレイヤーに見せてもよい。その中から、このクリーチャーと同じソウルを(?:ひとつ|1つ)でも持つクリーチャーをすべて自分の手札に加え、残りを墓地に置く$/, () => ({ abilities: [{ when: 'onSummon', optional: true, effects: [{ type: 'lookAtTop', count: 3, pickCount: 3, pickAll: true, pickFilter: { cardType: 'creature', soul: true }, pickTo: 'hand', restTo: 'graveyard' }] }] })],
  [/^相手が自身の山札を1枚以上見る時または表向きにする時、相手はかわりに自身の山札の上から1枚を表向きにする$/, () => statics({ type: 'deckLookReplace' })],
  [
    /^自分の山札の上から(\d+)枚を墓地に置く。その中から、(?:バトルゾーンにある)?自分のゴッドとリンクできるゴッドを、好きな数リンクして出してもよい$/,
    (m) => ({ abilities: [{ when: 'onCast', effects: [{ type: 'linkGods', zone: 'graveyard', max: n(m[1]), mill: n(m[1]) }] }] }),
  ],
  [/^自分の(ソニック・コマンド)はバトルゾーンから手札に戻らない$/, (m) => statics({ type: 'noBounce', filter: { race: m[1] } })],
  [
    /^このタマシードが出た時、自分のシールドゾーンにあるカードを1枚マナゾーンに置く。そうしたら、【自分マナゾーン枚数以下】の進化(デモニオ)(?:・クリーチャー)+を1体、自分のマナゾーンから出す$/,
    (m) => ({ abilities: [{ when: 'onSummon', effects: [
      { type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'mana' },
      { type: 'conditional', condition: { type: 'chosenMatches', filter: {} }, then: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, filter: { race: m[1], evolution: true, cardType: 'creature', maxCostCount: { who: 'self', zone: 'mana' } } }, to: 'battle' }] },
    ] }] }),
  ],
  [
    /^このクリーチャーが出た時、クリーチャーを1体、自分の墓地から手札に戻す。それがこのクリーチャーと同じ種族を持つ進化クリーチャーなら、自分の手札から出してもよい$/,
    () => ({ abilities: [{ when: 'onSummon', effects: [
      { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { cardType: 'creature' } }, to: 'hand' },
      { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, ref: 'chosen', refPick: true, filter: { evolution: true, raceOfSource: true } }, to: 'battle' },
    ] }] }),
  ],
  [
    /^このクリーチャーが出た時、自分の手札を1枚捨て、カードを1枚引く。このクリーチャーがタマシードから進化していれば、カードを1枚引く$/,
    () => ({ abilities: [{ when: 'onSummon', effects: [
      { type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' },
      { type: 'draw', count: 1 },
      { type: 'conditional', condition: { type: 'underHas', filter: { cardType: 'tamaseed' } }, then: [{ type: 'draw', count: 1 }] },
    ] }] }),
  ],
  [/^相手がクリーチャーではないカードを実行する時、かわりに自分のシールドゾーンにある表向きのカードを1枚裏向きにし、その実行するカードを持ち主の墓地に置いてもよい$/, () => ({ keywords: { shieldEater: true } })],
  [
    /^このクリーチャーが出た時、自分の山札の上から(\d+)枚を見る。その中から進化クリーチャーまたはタマシードを1つ表向きにしてから手札に加えてもよい。残りを好きな順序で山札の下に置く。その後、こうして表向きにしたカード以下のコストの相手のクリーチャーまたはタマシードを1つ選び、破壊する$/,
    (m) => ({ abilities: [{ when: 'onSummon', effects: [
      { type: 'lookAtTop', count: n(m[1]), pickCount: 1, pickFilter: { anyOf: [{ cardType: 'evolution' }, { cardType: 'tamaseed' }] }, pickTo: 'hand', restTo: 'deckBottom' },
      { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, maxCostOfChosen: true, element: true, filter: { anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } } },
    ] }] }),
  ],
  [
    /^自分のターンなら、光のコスト(\d+)以下のクリーチャーを1体、自分の手札から出してもよい$/,
    (m, kind) => ({ abilities: [{ when: kind === 'spell' ? 'onCast' : 'onSummon', condition: { type: 'not', condition: { type: 'opponentTurn' } }, effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { civilization: 'light', maxCost: n(m[1]), cardType: 'creature' } }, to: 'battle' }] }] }),
  ],
  [/^このクリーチャーがリンクしていれば、このクリーチャーはシールドをもう1つブレイクする$/, () => statics({ type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'godLinked' } })],
  [
    /^(?:(左|右)G・リンク(?:・ガルド|OMG)|(トライ)・G・リンク):((?:《[^》]+》[^《「]*)+).*$/,
    (m) => ({ keywords: { gLink: m[2] ? 'center' : m[1] === '左' ? 'left' : 'right', gLinkNames: [...m[3].matchAll(/《([^》]+)》/g)].map((x) => x[1]), gLinkAny: true } }),
  ],
  [
    /^このクリーチャーが攻撃する時、相手はバトルゾーン、シールドゾーン、マナゾーンから自身の表向きのカードを合計(\d+)枚選び、墓地に置く$/,
    (m) => ({ abilities: [{ when: 'onAttack', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', extraZones: ['shield', 'mana'], count: n(m[1]), chooser: 'owner', filter: { openCard: true } }, to: 'graveyard' }] }] }),
  ],
  [/^S・バック[:：](闇)または(火)$/, () => ({ keywords: { sBack: ['darkness', 'fire'] } })],
  [
    /^相手のターンに、?相手のクリーチャーが召喚以外の方法で出た時、そのクリーチャーを破壊する$/,
    () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', byEffect: true, condition: { type: 'opponentTurn' }, effects: [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'event' } }] }] }),
  ],
  [
    /^相手のターンに相手が召喚以外の方法でクリーチャーを出した時、そのクリーチャーを持ち主の手札に戻してもよい$/,
    () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', byEffect: true, optional: true, condition: { type: 'opponentTurn' }, effects: [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'event' }, to: 'hand' }] }] }),
  ],
  [/^名前に《DG》とある自分の他のクリーチャーすべてのパワーを\+(\d+)する$/, (m) => statics({ type: 'powerMod', amount: n(m[1]), appliesTo: { owner: 'self', excludeSelf: true, filter: { nameIncludes: 'DG' } } })],
  [/^自分のシールドゾーンにある(ディスペクター|デモニオ)・カードすべてに「G・ストライク」を与える$/, (m) => statics({ type: 'gStrikeGrant', filter: { race: m[1] } })],
  [
    /^このクリーチャーが出た時または攻撃する時、奇数または偶数を選ぶ。次の自分のターンのはじめまで、選んだ側のコストの相手のクリーチャーは攻撃もブロックもできない$/,
    () => ({ abilities: (['onSummon', 'onAttack'] as const).map((when) => ({ when, effects: [{ type: 'parityLock' } as const] })) }),
  ],
  [
    /^相手の、?クリーチャーの能力または呪文によって、このクリーチャーが自分の手札から捨てられた時、このクリーチャーを自分の墓地から出してもよい$/,
    () => ({ abilities: [{ when: 'onSelfDiscardedByFoe', optional: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } }, to: 'battle' }] }] }),
  ],
  [/^相手のターン中、自分の手札(?:にあるカード)?1枚につき、このクリーチャーのパワーを\+(\d+)する$/, (m) => statics({ type: 'powerMod', amount: n(m[1]), appliesTo: { owner: 'self', onlySelf: true }, perCount: { who: 'self', zone: 'hand' }, condition: { type: 'opponentTurn' } })],
  [/^相手は、?自身の手札または山札以外からカードを(?:実行できない|使えない)$/, () => statics({ type: 'entryOnlyFrom', who: 'opponent', zones: ['hand', 'deck'] })],
  [
    /^自分の山札の上から(\d+)枚を見る。その中からコスト(\d+)以下の呪文を1枚、コストを支払わずに唱えてもよい。残りを墓地に置く$|^このクリーチャーが出た時、自分の山札の上から(\d+)枚を見る。その中からコスト(\d+)以下の呪文を1枚、コストを支払わずに唱えてもよい。残りを墓地に置く$/,
    (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'revealTopUse', count: n(m[1] ?? m[3]), filter: { cardType: 'spell', maxCost: n(m[2] ?? m[4]) }, restTo: 'graveyard' }] }] }),
  ],
  [
    /^このクリーチャーが出た時、相手のマナゾーンにあるカード1枚と、(?:バトルゾーンにある)?相手の、?クリーチャーではないカードを1枚選び、持ち主の墓地に置いてもよい$/,
    () => ({ abilities: [{ when: 'onSummon', optional: true, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1 }, to: 'graveyard' }, { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, filter: { not: { cardType: 'creature' } } }, to: 'graveyard' }] }] }),
  ],
  [
    /^このクリーチャーがブロックした時、このクリーチャーと攻撃しているクリーチャーを持ち主の手札に戻す$/,
    () => ({ abilities: [{ when: 'onBlock', effects: [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'event' }, to: 'hand' }, { type: 'selfAction', action: 'toHand' }] }] }),
  ],
  [
    /^このクリーチャーが(「革命チェンジ」によって出た時または攻撃する時)、自分の山札の上から2枚を見る。その中から1枚を表向きでシールド化し、もう1枚を手札に加える$/,
    () => {
      const effects: EffectDef[] = [{ type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'shield', pickFaceUp: true, restTo: 'deckBottom', more: [{ pickCount: 1, mustPick: true, pickTo: 'hand' }] }];
      return { abilities: [{ when: 'onSummon', condition: { type: 'enteredByRevolution' }, effects }, { when: 'onAttack', effects }] };
    },
  ],
  [
    /^このクリーチャーが召喚によって出た時、相手は自身のクリーチャーをすべて山札に加えてシャッフルする。こうして相手が(\d+)体以上山札に加えたら、自分はゲームに勝つ$/,
    (m) => ({
      abilities: [
        {
          when: 'onSummon',
          condition: { type: 'entry', self: true, summoned: true },
          effects: [
            { type: 'conditional', condition: { type: 'compare', left: { who: 'opponent', zone: 'battle', filter: { cardType: 'creature' } }, op: '>=', right: n(m[1]) }, then: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature' } }, to: 'deckBottom', shuffled: true }, { type: 'winGame' }] },
            { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature' } }, to: 'deckBottom', shuffled: true },
          ],
        },
      ],
    }),
  ],
  [
    /^このクリーチャーが離れた時、種族にオラクル、アンノウン、またはゼニスを持つカードを1枚、自分のマナゾーンから手札に戻してもよい$/,
    () => ({ abilities: [{ when: 'onLeave', optional: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, filter: { anyOf: [{ race: 'オラクル' }, { race: 'アンノウン' }, { race: 'ゼニス' }] } }, to: 'hand' }] }] }),
  ],
  [
    /^相手のターンなら、ターンの残りをとばす。$|^相手のターンなら、ターンの残りをとばす$/,
    (_, kind) => ({ abilities: [{ when: kind === 'spell' ? 'onCast' : 'onSummon', condition: { type: 'opponentTurn' }, effects: [{ type: 'skipRestOfTurn' }] }] }),
  ],
  [/^各ターンに1度、名前に《ボルシャック》とある自分のクリーチャーの召喚コストを(\d+)少なくしてもよい。ただし、?コストは1以下にならない$/, (m) => statics({ type: 'costMod', amount: -n(m[1]), appliesTo: { owner: 'self', filter: { cardType: 'creature', nameIncludes: 'ボルシャック' } }, minCost: 2, oncePerTurn: true })],
  [/^自分のターンに1度、デモニオ・カードを自分の墓地から実行してもよい$/, () => statics({ type: 'summonFromZone', zone: 'graveyard', oncePerTurn: true, filter: { race: 'デモニオ' } })],
  [
    /^このクリーチャーがバトルに勝った時、負けたクリーチャーのコストと同じ枚数まで、自分の山札の上からカードをマナゾーンに置いてもよい$/,
    () => ({ abilities: [{ when: 'onBattleWin', optional: true, effects: [{ type: 'deckTopTo', count: 0, to: 'mana', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'event' } }] }] }),
  ],
  [/^自分のドラゴン(?:・クリーチャー)*は、呪文によって相手に選ばれない$/, () => statics({ type: 'grantKeyword', keywords: { untargetableBySpellCost: 999 }, appliesTo: { owner: 'self', filter: { race: 'ドラゴン' } } })],
  [/^自分のシノビの「ニンジャ・ストライク」を使った時、カードを(\d+)枚引いてもよい$/, (m) => ({ abilities: [{ when: 'onNinjaStrike', optional: true, effects: [{ type: 'draw', count: n(m[1]) }] }] })],
  [/^相手のクリーチャーは、出たターンに自分を攻撃できない$/, () => statics({ type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'opponent', filter: { enteredThisTurn: true } } })],
  [/^このクリーチャーが出た時、《[^》]+》以外のクリーチャーの名前を1つ選ぶ$/, () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'chooseName' }] }] })],
  [/^自分のドラゴン(?:・クリーチャー)+は、すべてのバトルに勝つ$/, () => statics({ type: 'grantKeyword', keywords: { winsAllBattles: true }, appliesTo: { owner: 'self', filter: { race: 'ドラゴン' } } })],
  [
    /^このクリーチャーが出た時、自分の山札の上から(\d+)枚を見る。その中から、コスト(\d+)以下の各文明のクリーチャーを1体ずつ選び、出してもよい。その後、残りを好きな順序で山札の下に置く$/,
    (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'revealTopUse', count: n(m[1]), perCiv: true, filter: { cardType: 'creature', maxCost: n(m[2]) }, restTo: 'deckBottom' }] }] }),
  ],
  [/^追加ターンにこの呪文を唱えられない$/, () => ({ keywords: { noCastInExtraTurn: true } })],
  [
    /^各ターンに1度、クリーチャーを(?:1体、)?自分のマナゾーンから召喚してもよい。それが(ディスタス)・クリーチャーならコストを支払わずに召喚する$/,
    (m) => statics({ type: 'summonFromZone', zone: 'mana', oncePerTurn: true, filter: { cardType: 'creature' }, freeFilter: { race: m[1] } }),
  ],
  [/^バトルゾーンから自分のマナゾーンにカードが置かれた時、カードを(\d+)枚引く$/, (m) => ({ abilities: [{ when: 'onManaPut', movedFrom: 'battle', effects: [{ type: 'draw', count: n(m[1]) }] }] })],
  [
    /^自分の山札をシャッフル(?:し、その後、|する。自分の山札の)上から(\d+)枚を表向きにする。その中からドラゴン(?:・クリーチャー)+またはNEOクリーチャーを1体出し、残りを好きな順序で山札の下に置く。このターン、そのクリーチャーに「ブロッカー」と「スピードアタッカー」を与え、このターンの終わりにマナゾーンに置く$/,
    (m) => ({
      abilities: [
        {
          when: 'onCast',
          effects: [
            { type: 'shuffleDeck' },
            { type: 'lookAtTop', count: n(m[1]), pickCount: 1, mustPick: true, pickFilter: { anyOf: [{ race: 'ドラゴン', cardType: 'creature' }, { typeLabelIncludes: 'NEO', cardType: 'creature' }] }, pickTo: 'battle', restTo: 'deckBottom', pickGrant: { keywords: { blocker: true, speedAttacker: true } }, pickEndOfTurn: 'mana' },
          ],
        },
      ],
    }),
  ],
  [/^プレイヤーは、各ターン、クリーチャーを(\d+)体までしか出せない$/, (m) => statics({ type: 'playLimit', who: 'both', what: 'creature', max: n(m[1]) })],
  [/^プレイヤーは、各ターン、呪文を(\d+)回までしか唱えられない$/, (m) => statics({ type: 'playLimit', who: 'both', what: 'spell', max: n(m[1]) })],
  [
    /^このクリーチャーが出た時、カードを(\d+)枚引く。その後、自分の手札の枚数以下のコストを持つ相手のクリーチャーをすべて、持ち主の手札に戻す$/,
    (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'draw', count: n(m[1]) }, { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature', maxCostCount: { who: 'self', zone: 'hand' } } }, to: 'hand' }] }] }),
  ],
  [
    /^自分のターンの終わりに、自分のクリーチャーを1体破壊してもよい。そうしたら、そのクリーチャーよりコストが最大(\d+)大きい、(水)の、進化ではないクリーチャーを1体、自分の手札から出す$/,
    (m) => ({
      abilities: [
        {
          when: 'onTurnEnd',
          who: 'self',
          optional: true,
          effects: [
            { type: 'destroy', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
            { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, maxCostOfChosen: true, chosenCostPlus: n(m[1]), filter: { civilization: 'water', nonEvolution: true, cardType: 'creature' } }, to: 'battle' },
          ],
        },
      ],
    }),
  ],
  [
    /^Dスイッチ:自分のクリーチャーが出て、その能力がトリガーする時、このD2フィールドをゲーム中で1度上下逆さまにしてもよい。そうしたら、その能力は1度のかわりに2度トリガーする$/,
    () => ({ abilities: [{ when: 'onOtherSummon', who: 'self', filter: { hasOnSummonAbility: true }, dSwitch: true, optional: true, effects: [{ type: 'dSwitchFlip' }, { type: 'repeatSummonTriggers', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'event' } }] }] }),
  ],
  [
    /^Dスイッチ:自分のターンのはじめに、このD2フィールドをゲーム中で1度上下逆さまにしてもよい。そうしたら、【自分マナゾーン枚数以下】のクリーチャーを1体、自分のマナゾーンから出す$/,
    () => ({ abilities: [{ when: 'onTurnStart', dSwitch: true, optional: true, effects: [{ type: 'dSwitchFlip' }, { type: 'move', target: { owner: 'self', zone: 'mana', count: 1, filter: { cardType: 'creature', maxCostCount: { who: 'self', zone: 'mana' } } }, to: 'battle' }] }] }),
  ],
  [
    /^このクリーチャーが出た時、自分の、ドラゴンではないクリーチャーをすべて破壊する。その後、自分の山札の上から、こうして破壊したクリーチャーと同じ数の、進化ではないドラゴンが出るまで表向きにする。こうして表向きにした進化ではないドラゴン(?:・クリーチャー)*をすべて出し、残りを墓地に置く$/,
    () => ({
      abilities: [
        {
          when: 'onSummon',
          effects: [
            { type: 'destroy', target: { owner: 'self', zone: 'battle', count: 'all', filter: { cardType: 'creature', not: { race: 'ドラゴン' } } } },
            { type: 'revealUntil', filter: { race: 'ドラゴン', cardType: 'creature', nonEvolution: true }, count: 1, countChosen: true, to: 'battle', restTo: 'graveyard' },
          ],
        },
      ],
    }),
  ],
  [/^ゲーム開始時に2人以上の相手がいたなら、自分のシールドゾーンにあるこの呪文に「S・トリガー」を与える$/, () => ({ statics: [] })],
  [
    /^自分の、進化ではないクリーチャーを1体、マナゾーンに置く。そうしたら、【自分マナゾーン枚数以下】の進化クリーチャーを1体、自分のマナゾーンから出す$/,
    () => ({
      abilities: [
        {
          when: 'onCast',
          effects: [
            { type: 'move', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature', nonEvolution: true } }, to: 'mana' },
            { type: 'conditional', condition: { type: 'chosenMatches', filter: {} }, then: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, filter: { evolution: true, cardType: 'creature', maxCostCount: { who: 'self', zone: 'mana' } } }, to: 'battle' }] },
          ],
        },
      ],
    }),
  ],
  [
    /^このクリーチャーが出た時、自分の山札をシャッフル(?:し、|する。自分の山札の)上から1枚を表向きにする。それがクリーチャーまたは呪文なら、コストを支払わずに実行してもよい$/,
    () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'shuffleDeck' }, { type: 'revealTopCard', ifCreature: 'battle', ifSpell: 'cast' }] }] }),
  ],
  [/^自分の山札の最後の1枚を引いたことによって自分がゲームに負ける時、かわりに勝つ$/, () => ({ keywords: { winOnDeckOut: true } })],
  [/^このクリーチャーが破壊された時、これがタップされていれば、このターンの後に自分のターンを追加する$/, () => ({ abilities: [{ when: 'onDestroyed', condition: { type: 'leftTapped' }, effects: [{ type: 'extraTurn' }] }] })],
  [/^相手のクリーチャーが出る時、自分のマナゾーンのカードが相手のより多ければ、相手はかわりにそのクリーチャーをマナゾーンに置く$/, () => statics({ type: 'enterInstead', who: 'opponent', to: 'mana', condition: { type: 'manaMoreThanFoe' } })],
  [
    /^相手のターン(?:中)?に、?相手の(?:マナゾーンにあるカードの枚数よりコストが大きい相手の|コストがマナ枚数より大きい)クリーチャーが出る時、(?:自分の、?|バトルゾーンまたはマナゾーンに自分の)(ジョーカーズ)(?:とマナゾーンにあるジョーカーズ・カード)?が合計(\d+)(?:つ以上なら|枚以上あれば)、相手はかわりにそのクリーチャーを山札の下に置き、その後、このクリーチャーを山札の下に置く$/,
    (m) => statics({ type: 'enterInstead', who: 'opponent', filter: { costAboveOwnerMana: true }, to: 'deck', thenSelfTo: 'deckBottom', condition: { type: 'and', conditions: [{ type: 'opponentTurn' }, { type: 'compare', left: { who: 'self', zone: 'battle', extraZones: ['mana'], withPermanents: true, filter: { race: m[1] } }, op: '>=', right: n(m[2]) }] } }),
  ],
  [
    /^自分の、?(ジョーカーズ)とマナゾーンにあるジョーカーズ・カード1つにつき、このクリーチャーの召喚コストを(\d+)少なくする。ただし、?コストは0以下にならない$/,
    (m) => ({ selfCost: { amount: n(m[2]), per: { who: 'self', zone: 'battle', extraZones: ['mana'], withPermanents: true, filter: { race: m[1] } }, unit: 1, min: 1 } }),
  ],
  [
    /^このクリーチャーが出た時、自分の、?(ジョーカーズ)とマナゾーンにあるジョーカーズ・カードが合計(\d+)つ以上なら、文明を1つ選ぶ。このターン、相手はその文明を持つ呪文を唱えられない$/,
    (m) => ({ abilities: [{ when: 'onSummon', condition: { type: 'compare', left: { who: 'self', zone: 'battle', extraZones: ['mana'], withPermanents: true, filter: { race: m[1] } }, op: '>=', right: n(m[2]) }, effects: [{ type: 'lockSpellCiv' }] }] }),
  ],
  [/^このカードを表向きでシールドゾーンに置いた時、カードを(\d+)枚引いてもよい$/, (m) => ({ abilities: [{ when: 'onSelfMoved', movedTo: 'shield', faceUp: true, optional: true, effects: [{ type: 'draw', count: n(m[1]) }] }] })],
  [
    /^自分のターンのはじめに、このクリーチャーが表向きでシールドゾーンにあれば、コストを支払ったものとして召喚する$/,
    () => ({ handTriggers: [{ when: 'ownTurnStart', zones: ['shield'], condition: { type: 'compare', left: { who: 'self', zone: 'shield', filter: { faceUp: true } }, op: '>=', right: 1 }, effects: [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 1, filter: { selfOnly: true, faceUp: true } }, to: 'battle' }], cutIn: '' }] }),
  ],
  [
    /^コストを支払うかわりに、自分のクリーチャーとシールドと手札を1つずつ山札の下に置いて、このクリーチャーを召喚してもよい$/,
    () => ({
      altPlays: [
        {
          name: '山札の下に置いて召喚',
          cost: 0,
          condition: { type: 'and', conditions: [count('self', 'battle', 1), count('self', 'shield', 1), count('self', 'hand', 2)] },
          payFirst: (['battle', 'shield', 'hand'] as const).map((zone): EffectDef => ({ type: 'move', target: { owner: 'self', zone, count: 1 }, to: 'deckBottom' })),
        },
      ],
    }),
  ],
  [
    /^このクリーチャーが攻撃する時、相手のパワー(\d+)以下のクリーチャーを1体選び、破壊する。その後、自分のマナゾーンに火のドラゴン・クリーチャー(?:・クリーチャー)?が(\d+)体以上あれば、カードを1枚引いてもよい。そうしたら、自分の手札からドラゴン・クリーチャー(?:・クリーチャー)?を1体出してもよい$/,
    (m) => ({
      abilities: [
        {
          when: 'onAttack',
          effects: [
            { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', maxPower: n(m[1]) } } },
            {
              type: 'conditional',
              condition: count('self', 'mana', n(m[2]), { civilization: 'fire', race: 'ドラゴン', cardType: 'creature' }),
              then: [{ type: 'optional', effects: [{ type: 'draw', count: 1 }, { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { race: 'ドラゴン', cardType: 'creature' } }, to: 'battle' }] }],
            },
          ],
        },
      ],
    }),
  ],
  [/^この(?:クリーチャー|カード)が離れた時、(?:その)?下にあったクリーチャーをアンタップする$/, () => ({ abilities: [{ when: 'onLeave', effects: [{ type: 'untapFormerUnder' }] }] })],
  [
    /^このクリーチャーが出た時、自分の手札を1枚捨て、カードを(\d+)枚引く。その後、このクリーチャーから進化できるコスト(\d+)以下のクリーチャーを1体、自分の手札からこのクリーチャーの上に置いてもよい$/,
    (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }, { type: 'draw', count: n(m[1]) }, { type: 'evolveOntoSelf', count: 0, nameIncludes: '', fromHandMaxCost: n(m[2]) }] }] }),
  ],
  [/^(?:シンカパワー:)?このクリーチャーが進化元になる時、このターン、このクリーチャーがバトルに勝つたびアンタップする$/, () => ({ abilities: [{ when: 'onEvolved', effects: [{ type: 'grantKeyword', target: 'self', keywords: { untapOnBattleWin: true } }] }] })],
  [
    /^相手のターンに相手がコスト(\d+)以下の、?クリーチャーまたは呪文を実行した時、(?:自分は)?カードを1枚引いてもよい。その後、コスト(\d+)以下の呪文を1枚、自分の手札からコストを支払わずに唱えてもよい$/,
    (m) => ({
      abilities: [
        {
          when: 'onPlay',
          who: 'opponent',
          filter: { maxCost: n(m[1]), anyOf: [{ cardType: 'creature' }, { cardType: 'spell' }] },
          condition: { type: 'opponentTurn' },
          effects: [
            { type: 'optional', effects: [{ type: 'draw', count: 1 }] },
            { type: 'playFree', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'spell', maxCost: n(m[2]) } }, as: 'spell' },
          ],
        },
      ],
    }),
  ],
  [
    /^自分のターンの終わりに、すべてのシールドゾーンにある表向きのカードの合計が(\d+)枚以上なら、このクリーチャーを破壊してもよい。そうしたら、光のドラゴン・クリーチャー(?:・クリーチャー)?を1体、自分の手札から出す$/,
    (m) => ({
      abilities: [
        {
          when: 'onTurnEnd',
          who: 'self',
          optional: true,
          condition: { type: 'compare', left: { who: 'any', zone: 'shield', filter: { faceUp: true } }, op: '>=', right: n(m[1]) },
          effects: [{ type: 'selfAction', action: 'destroy' }, { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { civilization: 'light', race: 'ドラゴン', cardType: 'creature' } }, to: 'battle' }],
        },
      ],
    }),
  ],
  [
    /^このクリーチャーが出た時、自分の山札の上から(\d+)枚を表向きにする。その中から(メタリカ)・カードと(ドラゴン)・カードと呪文をすべて手札に加え、残りを好きな順序で山札の下に置く$/,
    (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: n(m[1]), pickCount: n(m[1]), pickAll: true, pickFilter: { anyOf: [{ race: m[2] }, { race: m[3] }, { cardType: 'spell' }] }, pickTo: 'hand', restTo: 'deckBottom' }] }] }),
  ],
  [
    /^このクリーチャーが出た時、自分の山札を見る。その中から(ドラゴン)(?:・クリーチャー)+を1体出してもよい。その後、自分の山札をシャッフルする。その(?:ドラゴン|クリーチャー)に「スピードアタッカー」を与える。このターンの終わりに、その(?:ドラゴン|クリーチャー)を破壊する$/,
    (m) => ({
      abilities: [
        {
          when: 'onSummon',
          effects: [
            { type: 'move', target: { owner: 'self', zone: 'deck', count: 1, upTo: true, filter: { race: m[1], cardType: 'creature' } }, to: 'battle', grant: { keywords: { speedAttacker: true } }, endOfTurn: 'destroy' },
            { type: 'shuffleDeck' },
          ],
        },
      ],
    }),
  ],
  [
    /^相手が手札以外から自身のマナゾーンにカードを置いた時、(.+)$/,
    (m) => {
      const b = body(m[1]);
      return b && { abilities: [{ when: 'onManaPut', foeNonHand: true, ...b }] };
    },
  ],
  [
    /^自分の山札の上から(\d+)枚を見る。その中から(\d+)枚をタップしてマナゾーンに置き、もう\d+枚を山札の下に置く。こうして(光|水|闇|火|自然)のカードをマナゾーンに置いたら、この呪文を唱えた後、墓地に置くかわりに手札に戻す$/,
    (m) => ({ abilities: [{ when: 'onCast', effects: [{ type: 'lookAtTop', count: n(m[1]), pickCount: n(m[2]), pickTo: 'mana', pickTapped: true, restTo: 'deckBottom', returnSpellIfCiv: np(`${m[3]}のカード`)!.civilization as Civilization }] }] }),
  ],
  [
    /^自分の山札の上から、自分のマナゾーンにある(ドラゴン)・クリーチャーの数と同じ枚数見る。その中からコスト(\d+)以下の、進化ではないドラゴン・クリーチャー(?:・クリーチャー)?を1体出してもよい。残りを好きな順序で山札の下に置く$/,
    (m) => ({ abilities: [{ when: 'onCast', effects: [{ type: 'lookAtTop', count: 0, countOf: { who: 'self', zone: 'mana', filter: { race: m[1], cardType: 'creature' } }, pickCount: 1, pickFilter: { race: m[1], cardType: 'creature', maxCost: n(m[2]), nonEvolution: true }, pickTo: 'battle', restTo: 'deckBottom' }] }] }),
  ],
  [
    /^このクリーチャーが出た時、相手のクリーチャーを(\d+)体まで選ぶ。相手はその中から1体をシールド化し、1体をマナゾーンに置き、1体を手札に戻す$/,
    (m) => ({
      abilities: [
        {
          when: 'onSummon',
          effects: [
            { type: 'choose', target: { owner: 'opponent', zone: 'battle', count: n(m[1]), upTo: true, filter: { cardType: 'creature' } } },
            ...(['shield', 'mana', 'hand'] as const).map((to): EffectDef => ({ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, ref: 'chosen', refPick: true, chooser: 'owner' }, to })),
          ],
        },
      ],
    }),
  ],
  [
    /^このクリーチャーが出た時、または、?相手の、?クリーチャーの能力または呪文によって、このクリーチャーが自分の手札から捨てられた時、(.+)$/,
    (m) => {
      const b = body(m[1]);
      return b && { abilities: [{ when: 'onSummon', ...b }, { when: 'onSelfDiscardedByFoe', ...b }] };
    },
  ],
  [
    /^自分のクリーチャーが出た時、(?:それ|そのクリーチャー)と同じコストを持つ自分の他のクリーチャーがなければ、相手のクリーチャーを1体選ぶ。次の自分のターンのはじめまで、(?:その)?選んだクリーチャーは攻撃もブロックもできない。その後、カードを(\d+)枚引く$/,
    (m) => {
      const effects: EffectDef[] = [
        { type: 'grantKeyword', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, keywords: { cannotAttack: true, cannotBlock: true }, untilNextTurn: true },
        { type: 'draw', count: n(m[1]) },
      ];
      return { abilities: (['onSummon', 'onOtherSummon'] as const).map((when) => ({ when, filter: { uniqueCostInBattle: true }, effects })) };
    },
  ],
  [
    /^メテオバーン[:：]このクリーチャーが攻撃する時、これの下にあるカードを1枚相手に見ないで選ばせ、墓地に置いてもよい。それが火のクリーチャーなら、墓地から出す$|^このクリーチャーが攻撃する時、これの下にあるカードを1枚相手に見ないで選ばせ、墓地に置いてもよい。それが火のクリーチャーなら、墓地から出す$/,
    () => ({ abilities: [{ when: 'onAttack', optional: true, effects: [{ type: 'underRandomToGrave' }] }] }),
  ],
  [/^(?:メテオバーン[:：])?プレイヤーが呪文を実行する時、かわりにこのクリーチャーの下にあるカードを1枚墓地に置き、その実行するカードを持ち主の墓地に置いてもよい$/, () => ({ keywords: { spellEater: true } })],
  [/^相手は、?手札を表向きにしてプレイする$/, () => ({ keywords: { foeHandOpen: true } })],
  [/^相手のターンに、相手は可能なら1度は攻撃する$/, () => ({ keywords: { foeMustAttackOnce: true } })],
  [
    /^相手のクリーチャーが自分を攻撃してブロックされなかった時、(.+?)。その後、(.+)$/,
    (m) => {
      const [a, b] = [body(m[1]), body(m[2])];
      return a && b && { abilities: [{ when: 'onFoeUnblockedAtMe', effects: [...a.effects, ...b.effects] }] };
    },
  ],
  // ─── 唱えた後の置き場所
  [/^この呪文を唱えた後、墓地(?:に置く)?(?:の)?かわりに山札の下に置く$/, () => ({ keywords: { spellToDeck: 'bottom' } })],
  [/^(?:この呪文を唱えた後、墓地(?:に置く)?(?:の)?かわりに|このカードを)山札に加えてシャッフルする$/, (_, kind) => (kind === 'spell' ? { keywords: { spellToDeck: 'shuffle' } } : null)],
  // ─── 手札から捨てられる時
  [
    /^相手の、?(?:(?:クリーチャー|エレメント)の能力または呪文|呪文または(?:クリーチャー|エレメント)の能力)によって、このクリーチャーが(?:自分の)?手札から捨てられる時、墓地に置くかわりに出してもよい$/,
    () => ({ keywords: { discardToBattle: 'may', discardToBattleCause: 'opponentEffect' } }),
  ],
  [
    /^相手のターンに?このクリーチャーが自分の手札から捨てられる時、墓地に置くかわりに出してもよい。そうしたら、クリーチャーを1体選び、持ち主の手札に戻してもよい$/,
    () => ({ keywords: { discardToBattle: 'may', discardToBattleThen: [{ type: 'optional', effects: [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 1 }, to: 'hand' }] }] } }),
  ],
  // ─── 別のコスト
  [/^(?:このクリーチャー|この呪文)を、?[{[]([a-z]+)(\d+)[}\]]を?支払って(?:召喚して|唱えて)もよい。そうしたら、このクリーチャーが出た時、相手は自身の山札の上から(\d+)枚をシールド化してもよい$/, (m) => ({ altPlays: [{ name: `${n(m[2])}コストで召喚`, ...parseMark(m[1], m[2]), then: [{ type: 'opponentMay', effects: [{ type: 'deckTopTo', count: n(m[3]), to: 'shield' }] }] }] })],
  [
    /^(?:このクリーチャー|この呪文)を、?[{[]([a-z]+)(\d+)[}\]]を?支払って(?:召喚して|唱えて)もよい。そうしたら、このクリーチャーが出た時、(.+)$/,
    (m) => {
      const b = body(m[3]);
      return b && { altPlays: [{ name: `${n(m[2])}コストで召喚`, ...parseMark(m[1], m[2]), then: b.optional ? [{ type: 'optional', effects: b.effects }] : b.effects }] };
    },
  ],
  [/^この呪文を、?[{[]([a-z]+)(\d+)[}\]]を?支払い、自分のシールドを1つ墓地に置いて唱えてもよい$/, (m) => ({ altPlays: [{ name: 'シールドを1つ墓地に置いて唱える', ...parseMark(m[1], m[2]), condition: cmp('self', 'shield', '>=', 1), payFirst: [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'graveyard' }] }] })],
  [/^このクリーチャーの召喚コストを1少なくしてもよい。そうしたら、このクリーチャーが出た時、このクリーチャーは自分のシールドを1つブレイクする$/, () => ({ altPlays: [{ name: 'コストを1少なくして召喚', reduce: 1, then: [{ type: 'breakShields', count: 1, self: true }] }] })],
  [
    /^(.+?)、(?:このクリーチャー|この呪文)を[{[]([a-z]+)(\d+)[}\]]を?支払って(自分のマナゾーンから)?(?:召喚して|唱えて)もよい$/,
    (m) => {
      const c = officialCondition(`${m[1]}、x`);
      return c?.body === 'x' ? { altPlays: [{ name: `${n(m[3])}コストで使う`, ...parseMark(m[2], m[3]), condition: c.condition, ...(m[4] ? { from: 'mana' } : {}) }] } : null;
    },
  ],
  [
    /^(?:(.+?)、)?コストを支払うかわりに、?(.+?)(?:捨てて?|置いて|破壊して|タップして)、この(?:呪文を唱えて|クリーチャーを召喚して)もよい$/,
    (m) => {
      const c = m[1] ? officialCondition(`${m[1]}、x`) : undefined;
      if (m[1] && c?.body !== 'x') return null;
      const conditions: Condition[] = c ? [c.condition] : [];
      const payFirst: EffectDef[] = [];
      // shortcut: 水と火の両方を持つカード1枚だけでも条件を満たす扱いになる。問題になったら組み合わせを確かめる
      const pay = (zone: 'hand' | 'battle', what: string, k: number, to: MoveDest): boolean => {
        const f = np(what);
        if (!f) return false;
        const filter = zone === 'hand' ? { ...f, excludeSelf: true } : f;
        conditions.push(cmp('self', zone, '>=', k, filter));
        payFirst.push(zone === 'battle' ? { type: 'destroy', target: { owner: 'self', zone, count: k, filter } } : { type: 'move', target: { owner: 'self', zone, count: k, filter }, to });
        return true;
      };
      let x = m[2].match(/^自分の手札から(.+?カード)を(\d+)枚捨て、自分の(.+?クリーチャー)を(\d+)体$/);
      if (x) return pay('hand', x[1], n(x[2]), 'graveyard') && pay('battle', x[3], n(x[4]), 'graveyard') ? { altPlays: [{ name: m[2], cost: 0, civilizations: [], condition: { type: 'and', conditions }, payFirst }] } : null;
      x = m[2].match(/^自分の(.*?クリーチャー)を(\d+)体$/);
      if (x && /破壊して、この/.test(m[0])) return pay('battle', x[1], n(x[2]), 'graveyard') ? { altPlays: [{ name: `${m[2]}破壊`, cost: 0, civilizations: [], condition: { type: 'and', conditions }, payFirst }] } : null;
      const tapFilter = x && /タップして、この/.test(m[0]) ? np(x[1]) : null;
      if (x && tapFilter) {
        const filter = { ...tapFilter, untapped: true };
        return { altPlays: [{ name: `${m[2]}タップ`, cost: 0, civilizations: [], condition: { type: 'and', conditions: [...conditions, cmp('self', 'battle', '>=', n(x[2]), filter)] }, payFirst: [{ type: 'tap', target: { owner: 'self', zone: 'battle', count: n(x[2]), filter } }] }] };
      }
      x = m[2].match(/^((?:.+?のカード)1枚)と(.+?のカード)1枚を自分の手札から$/);
      if (x) return pay('hand', x[1].replace(/1枚$/, ''), 1, 'graveyard') && pay('hand', x[2], 1, 'graveyard') ? { altPlays: [{ name: m[2], cost: 0, civilizations: [], condition: { type: 'and', conditions }, payFirst }] } : null;
      x = m[2].match(/^(.+?カード)を1枚、?自分の手札から超次元ゾーンに$/);
      if (x) return pay('hand', x[1], 1, 'hyperspatial') ? { altPlays: [{ name: `${x[1]}を超次元ゾーンに置く`, cost: 0, civilizations: [], condition: { type: 'and', conditions }, payFirst }] } : null;
      return null;
    },
  ],
  [
    /^D・D・D[:：](?:(.+?カード)(\d+)枚を自分の手札から捨てる|自分の墓地にあるカードを(\d+)枚、シャッフルして山札の下に置く)$/,
    (m) => {
      const f = m[1] ? np(m[1]) : {};
      if (!f) return null;
      const filter = m[1] ? { ...f, excludeSelf: true } : undefined;
      const [zone, k] = m[1] ? (['hand', n(m[2])] as const) : (['graveyard', n(m[3])] as const);
      return { altPlays: [{ name: 'D・D・D', cost: 0, civilizations: [], timing: 'ownAttack', condition: cmp('self', zone, '>=', k, filter), payFirst: [{ type: 'move', target: { owner: 'self', zone, count: k, ...(filter ? { filter } : {}) }, to: m[1] ? 'graveyard' : 'deckBottom', ...(m[1] ? {} : { shuffled: true }) }] }] };
    },
  ],
  [/^このクリーチャーを、自分の墓地またはマナゾーンから召喚してもよい$/, () => ({ summonFrom: { zones: ['graveyard', 'mana'] } })],
  // ─── 進化
  [
    /^進化GV[:：](.+?)いずれかのクリーチャー(\d+)体の上に重ねつつ出す$/,
    (m) => ({ evolveSpec: { zones: ['battle'], filter: { races: m[1].split('、') }, count: n(m[2]) } }),
  ],
  [
    /^超無限進化・Ω[:：](.+?)を1体以上、自分の墓地、マナゾーンまたはバトルゾーンから選び、このクリーチャーをその上に重ねつつ出す$/,
    (m) => {
      const filter = np(m[1]);
      return filter && { evolveSpec: { zones: ['graveyard', 'mana', 'battle'], filter, count: 1, atLeast: true } };
    },
  ],
  // ─── 負ける・離れるかわり
  [
    /^自分の他の([^。、]+?)が離れる時、かわりに(?:そのクリーチャーを)?マナゾーンに置(?:く|(い)てもよい)$/,
    (m) => {
      const filter = np(m[1]);
      return filter && Object.keys(filter).length ? { replacements: [{ event: 'leaveBattle', subject: 'otherOwn', filter, instead: 'toMana', ...(m[2] ? { optional: true } : {}) }] } : null;
    },
  ],
  [
    /^自分の(他の)?([^。、]+?)が破壊される時、(?:墓地に置く)?かわりに(?:そのクリーチャーを)?(マナゾーンに置|手札に戻|山札の下に置)(?:く|す|(い|し)てもよい)$/,
    (m) => {
      const any = m[2] === 'エレメント';
      const filter = any ? {} : np(m[2]);
      return filter && (any || Object.keys(filter).length) ? { replacements: [{ event: 'destroyed', ...(any ? { anyCard: true } : {}), subject: m[1] ? 'otherOwn' : 'anyOwn', filter, instead: m[3].startsWith('マナ') ? 'toMana' : m[3].startsWith('手札') ? 'toHand' : 'toDeckBottom', ...(m[4] ? { optional: true } : {}) }] } : null;
    },
  ],
  [
    /^このクリーチャーが(破壊される|離れる)時、かわりに自分の他の([^。、]+?)を1(?:つ|体)破壊してもよい$/,
    (m) => {
      const f = np(m[2]);
      return f && Object.keys(f).length ? { replacements: [{ event: m[1] === '破壊される' ? 'destroyed' : 'leaveBattle', subject: 'self', instead: 'destroyOwn', filter: { ...f, excludeSelf: true }, optional: true }] } : null;
    },
  ],
  [/^自分がゲームに負ける時、かわりにこのクリーチャーを破壊する$/, () => ({ replacements: [{ event: 'lose', subject: 'self', instead: 'destroySelf' }] })],
  [
    /^各ターンに1度、自分がゲームに負ける時、かわりに自分の(.+?)を1つ破壊してもよい$/,
    (m) => {
      const filter = np(m[1]);
      return filter && { replacements: [{ event: 'lose', subject: 'self', instead: 'destroyOwn', filter, optional: true, oncePerTurn: true }] };
    },
  ],
  [/^自分は攻撃される以外の方法でゲームに負けない$/, () => statics({ type: 'cannotLose', who: 'self', exceptAttack: true })],
  [/^このクリーチャーが離れる時、カードがこれの下にあれば、かわりに下にあるカードをすべて墓地に置く$/, () => ({ replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'shedUnder' }] })],
  [
    /^(このクリーチャー|自分の[^。、]+?)が離れる時(または自分がゲームに負ける時)?、かわりに(?:カードを(\d+)枚自分の墓地から選び|自分の(墓地|マナゾーン)にあるカードを(\d+)枚)、(シャッフルして|好きな順序で)山札の下に置いてもよい$/,
    (m) => {
      const own = m[1] !== 'このクリーチャー';
      const filter = own ? np(m[1].slice(3)) : undefined;
      if (own && !filter) return null;
      const pay = { from: m[4] === 'マナゾーン' ? ('mana' as const) : ('graveyard' as const), count: n(m[3] ?? m[5]), to: m[6] === 'シャッフルして' ? ('deckBottomShuffled' as const) : ('deckBottom' as const) };
      const events = m[2] ? (['leaveBattle', 'lose'] as const) : (['leaveBattle'] as const);
      return { replacements: events.map((event) => ({ event, subject: own ? 'anyOwn' : 'self', ...(filter ? { filter } : {}), instead: 'payCards', pay, optional: true })) };
    },
  ],
  // ─── 常に働く制限
  [/^相手は、?自身の山札を見れず、表向きにできな(?:い|ず、順序を変えられない)$/, () => statics({ type: 'deckLocked', who: 'opponent' })],
  [/^相手は各ターン合計(\d+)回までしか、?クリーチャー(?:と呪文を実行できない|を召喚したり呪文を唱えたりできない)$/, (m) => statics({ type: 'playLimit', who: 'opponent', what: 'play', max: n(m[1]) })],
  [/^相手のカードは、?墓地またはマナゾーンを離れない$/, () => statics({ type: 'graveManaLocked' })],
  [/^相手は、?墓地またはマナゾーンから呪文を唱えられない$/, () => statics({ type: 'graveManaLocked' })],
  [/^相手のターン中、相手が自身の手札以外から自身のマナゾーンにカードを置く時、かわりに墓地に置く$/, () => statics({ type: 'manaInstead', who: 'opponent', to: 'graveyard', exceptFromHand: true, duringTurn: 'opponent' })],
  [/^プレイヤーは手札以外からエレメントを出せない$/, () => statics({ type: 'entryOnlyFrom', who: 'both', zones: ['hand'] })],
  [/^このクリーチャーがタップしていれば、相手は(?:自身の)?「S・トリガー」を使えない$/, () => statics({ type: 'noShieldTrigger', who: 'opponent', condition: { type: 'selfTapped' } })],
  [/^自分のクリーチャーが持つ、攻撃できない能力を(?:すべて)?無視する$/, () => statics({ type: 'ignoreAttackLocks', appliesTo: { owner: 'self' } })],
  [/^このクリーチャーよりパワーが小さい相手のクリーチャーは、?タップして出る$/, () => statics({ type: 'opponentEntersTapped', filter: { relativeToSource: { stat: 'power', cmp: 'less' } } })],
  [/^相手は呪文によってこのクリーチャーを選べない$/, () => ({ keywords: { untargetableBySpellCost: 999 } })],
  [/^このクリーチャーは、?攻撃もブロックもされない$/, () => ({ keywords: { cannotBeAttacked: true, unblockable: true } })],
  [/^相手のクリーチャーが攻撃する時、可能ならクリーチャーを攻撃する$/, () => statics({ type: 'grantKeyword', keywords: { attackCreaturesIfAble: true }, appliesTo: { owner: 'opponent' } })],
  [/^相手の超次元ゾーンにあるカード1枚につき、このクリーチャーのパワーを\+(\d+)する$/, (m) => statics({ type: 'powerMod', amount: n(m[1]), appliesTo: { owner: 'self', onlySelf: true }, perCount: { who: 'opponent', zone: 'hyperspatial' } })],
  [/^自分のターン中、自分の他のクリーチャーすべてに「パワード・ブレイカー」を与え、自分の手札1枚につき、それらのパワーを\+(\d+)する$/, (m) => statics({ type: 'grantKeyword', keywords: { poweredBreaker: true }, appliesTo: { owner: 'self', excludeSelf: true }, duringTurn: 'self' }, { type: 'powerMod', amount: n(m[1]), appliesTo: { owner: 'self', excludeSelf: true }, perCount: { who: 'self', zone: 'hand' }, duringTurn: 'self' })],
  [
    /^自分の(.*?クリーチャー)すべてのパワーを2倍にし、「パワード・ブレイカー」を与える。それらは、?それよりパワーが小さいクリーチャーにブロックされない$/,
    (m) => {
      const filter = np(m[1]);
      return filter && statics({ type: 'powerMod', amount: 0, double: true, appliesTo: { owner: 'self', filter } }, { type: 'grantKeyword', keywords: { poweredBreaker: true, unblockableBySmaller: true }, appliesTo: { owner: 'self', filter } });
    },
  ],
  [/^このクリーチャーは、?カードが(\d+)枚以上含まれていなければ攻撃できない$/, (m) => statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: not({ type: 'underCount', min: n(m[1]) - 1 }) })],
  [/^自分のクリーチャーすべてに「ブロッカー」を与え、それらを自分のターンの終わりにアンタップする$/, () => ({ statics: [{ type: 'grantKeyword', keywords: { blocker: true }, appliesTo: { owner: 'self' } }], abilities: [{ when: 'onTurnEnd', who: 'self', effects: [{ type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all' } }] }] })],
  [/^相手の「このクリーチャーが出た時」で始まる能力を持つクリーチャーが出る時、相手はかわりにそのクリーチャーをマナゾーンに置く$/, () => statics({ type: 'enterInstead', who: 'opponent', filter: { hasOnSummonAbility: true }, to: 'mana' })],
  [
    /^自分のターン中に、相手のクリーチャーが出る時、自分の他の(.+?)があれば、その相手のクリーチャーはかわりに持ち主の墓地に置かれる$/,
    (m) => {
      const f = np(m[1]);
      return f && statics({ type: 'enterInstead', who: 'opponent', to: 'graveyard', duringTurn: 'self', condition: count('self', 'battle', 1, { ...f, excludeSelf: true }) });
    },
  ],
  [/^相手の、?(?:呪文(?:または|や)(?:クリーチャー|エレメント)の能力|(?:クリーチャー|エレメント)の能力(?:または|や)呪文)によって、自分の手札は捨てられない$/, () => statics({ type: 'handProtected' })],
  [/^(?:誰も|すべてのプレイヤーは)、クリーチャーで攻撃する以外の方法でゲームに勝たず、負けない$/, () => statics({ type: 'cannotLose', who: 'both', exceptAttack: true })],
  [/^クリーチャーが自分を攻撃する時、このクリーチャーをタップしてその攻撃を中止してもよい$/, () => ({ abilities: [{ when: 'onOtherAttackPlayer', who: 'opponent', optional: true, condition: not({ type: 'selfTapped' }), effects: [{ type: 'selfAction', action: 'tap' }, { type: 'cancelAttack' }] }] })],
  [/^バトル中、このクリーチャーは破壊されない$/, () => ({ keywords: { battleImmuneVsPowerAtMost: 999999 } })],
  [/^このクリーチャーがタップしていれば、相手は(?:自身の)?クリーチャーの「S・トリガー」を使えない$/, () => statics({ type: 'noShieldTrigger', who: 'opponent', filter: { cardType: 'creature' }, condition: { type: 'selfTapped' } })],
  [/^このクリーチャーがタップしていれば、誰も呪文を唱えられない$/, () => statics({ type: 'cannotCast', who: 'both', condition: { type: 'selfTapped' } })],
  [/^自分のクリーチャーを召喚する時、自分のマナゾーンにあるカードをすべての文明を持つかのようにタップしてもよい$/, () => statics({ type: 'manaAllCivs', filter: { cardType: 'creature' } })],
  [/^自分のシールドを1つ手札に加え、[{[]([a-z]+)(\d+)[}\]]を?支払ってこのクリーチャーを召喚してもよい。ただし、その「S・トリガー」は使えない$/, (m) => ({ altPlays: [{ name: 'シールドを1つ手札に加えて召喚', ...parseMark(m[1], m[2]), condition: cmp('self', 'shield', '>=', 1), payFirst: [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'hand' }] }] })],
  [/^プレイヤーが召喚以外の方法でクリーチャーを出す時、その持ち主はかわりにそのクリーチャーを墓地に置く$/, () => statics({ type: 'nonSummonEntryToGrave', who: 'both' })],
  [/^自分のターンのはじめに、このクリーチャーはアンタップしない$/, () => ({ keywords: { noUntap: true } })],
  [/^誰も、コスト(\d+)以下のカードの効果によって、このクリーチャーを選べない$/, (m) => ({ keywords: { untargetableBySpellCost: n(m[1]), untargetableByCreatureCost: n(m[1]) } })],
  [
    /^各ターンに[1一]度、自分の(墓地|マナゾーン)から(.*?クリーチャー)を1体、?召喚してもよい$/,
    (m) => {
      const filter = np(m[2]);
      return filter && statics({ type: 'summonFromZone', zone: ZONE[m[1] as ZoneWord] as 'graveyard' | 'mana', filter, oncePerTurn: true });
    },
  ],
  [
    /^(.+?)、このクリーチャーのパワーを\+(\d+)し、「(.+?)」を与える$/,
    (m, kind) => {
      const c = officialCondition(`${m[1]}、x`);
      const keywords = sub(m[3], kind)?.keywords;
      const self = { owner: 'self', onlySelf: true } as const;
      return c?.body === 'x' && keywords && Object.keys(keywords).length ? statics({ type: 'powerMod', amount: n(m[2]), appliesTo: self, condition: c.condition }, { type: 'grantKeyword', keywords, appliesTo: self, condition: c.condition }) : null;
    },
  ],
  [
    /^(.+?)、このクリーチャーの召喚コストを(\d+)少なくし、このクリーチャーは出たターンに相手プレイヤーを攻撃できる$/,
    (m) => {
      const c = officialCondition(`${m[1]}、x`);
      return c?.body === 'x' ? { condCost: { amount: n(m[2]), condition: c.condition }, statics: [{ type: 'grantKeyword', keywords: { attackPlayersOnEnterTurn: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: c.condition }] } : null;
    },
  ],
  [
    /^このクリーチャーを召喚する時、自分の([^。、]+?)を(\d+)(?:つ|体)破壊してもよい。そうしたら、このクリーチャーの召喚コストを[{[]([a-z]+)(\d+)[}\]]にする$/,
    (m) => {
      const filter = np(m[1]);
      return filter && { altPlays: [{ name: `${m[1]}を${m[2]}つ破壊して召喚`, ...parseMark(m[3], m[4]), condition: cmp('self', 'battle', '>=', n(m[2]), filter), payFirst: [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: n(m[2]), filter } }] }] };
    },
  ],
  // 「手札を1枚捨てる。その後、A。捨てた手札がXなら、B」：Aで選び直す前に、捨てたカードを調べる
  [
    /^自分の手札を1枚捨てる。その後、(.+?)。捨てた(?:手札|カード)が([^。、]+?)なら、(.+)$/,
    (m, kind) => {
      const [f, a, b] = [np(m[2]), body(m[1]), body(m[3])];
      if (kind !== 'spell' || !f || !a || !b || a.optional) return null;
      const more: EffectDef[] = b.optional ? [{ type: 'optional', effects: b.effects }] : b.effects;
      return { abilities: [{ when: 'onCast', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }, { type: 'conditional', condition: { type: 'chosenMatches', filter: f }, then: [...a.effects, ...more], else: a.effects }] }] };
    },
  ],
  [
    /^自分の(他の)?([^。「」]+?)(?:すべて)?のパワーを\+(\d+)し、「([^」]+)」を与える$/,
    (m, kind) => {
      const [filter, keywords] = [np(m[2]), sub(m[4], kind)?.keywords];
      const appliesTo = { owner: 'self' as const, ...(m[1] ? { excludeSelf: true } : {}), ...(filter && Object.keys(filter).length ? { filter } : {}) };
      return filter && keywords && Object.keys(keywords).length ? statics({ type: 'powerMod', amount: n(m[3]), appliesTo }, { type: 'grantKeyword', keywords, appliesTo }) : null;
    },
  ],
  [
    /^自分の([^。、]+?)すべては、?バトル中、?パワーを\+(\d+)する$/,
    (m) => {
      const filter = np(m[1]);
      return filter && statics({ type: 'powerMod', amount: n(m[2]), battleOnly: true, appliesTo: { owner: 'self', filter } });
    },
  ],
  [/^すべてのプレイヤーの手札(?:にあるカード)?1枚につき、このクリーチャーのパワーを\+(\d+)する$/, (m) => statics({ type: 'powerMod', amount: n(m[1]), appliesTo: { owner: 'self', onlySelf: true }, perCount: { who: 'any', zone: 'hand' } })],
  [/^自分の手札に加えるシールドカードすべてに「S・トリガー」を与える$/, () => statics({ type: 'shieldTriggerGrant', filter: {}, allSides: true })],
  [/^このクリーチャーは、?相手のコスト(\d+)以下の、?(?:エレメント|クリーチャー)の能力または呪文によって選ばれない$/, (m) => ({ keywords: { untargetableBySpellCost: n(m[1]), untargetableByCreatureCost: n(m[1]) } })],
  [
    /^相手のターン中、相手のマナゾーンの(?:にある)?カードの枚数よりコストが大きい相手のクリーチャーが出る時、かわりにマナゾーンに置く$/,
    () => statics({ type: 'enterInstead', who: 'opponent', to: 'mana', duringTurn: 'opponent', filter: { costAboveOwnerMana: true, cardType: 'creature' } }),
  ],
  [
    /^(.+?)、自分のシールドゾーンにあるこの(?:呪文|クリーチャー)に「S・トリガー」を与える$/,
    (m) => {
      const c = officialCondition(`${m[1]}、x`);
      return c?.body === 'x' ? { shieldTriggerIf: c.condition } : null;
    },
  ],
  [/^水晶ソウル(\d+)$/, (m) => ({ keywords: { crystalSoul: n(m[1]) } })],
  [/^自分の山札の最後の1枚を引いたことによってゲームに負ける時、かわりに勝つ$/, () => ({ keywords: { winOnLastDraw: true } })],
  [
    /^相手のタップしているクリーチャーはすべて、?パワーを-(\d+)され、シールドを(\d+)つ少なくブレイクする$/,
    (m) => {
      const appliesTo = { owner: 'opponent' as const, filter: { tapped: true } };
      return statics({ type: 'powerMod', amount: -n(m[1]), appliesTo }, { type: 'grantKeyword', keywords: { lessBreak: n(m[2]) }, appliesTo });
    },
  ],
  [/^相手のターン中、相手はクリーチャーを(\d+)体までしか出せない$/, (m) => statics({ type: 'playLimit', who: 'opponent', what: 'creature', max: n(m[1]), duringTurn: 'opponent' })],
  [/^自分のクリーチャーは、?出たターンに(?:相手)?プレイヤーを攻撃できる$/, () => statics({ type: 'grantKeyword', keywords: { attackPlayersOnEnterTurn: true }, appliesTo: { owner: 'self' } })],
  [/^バトル中、?自分のクリーチャーは破壊されない$/, () => statics({ type: 'grantKeyword', keywords: { battleImmuneVsPowerAtMost: 999_999_999 }, appliesTo: { owner: 'self' } })],
  [/^相手のカードは、?マナゾーンとバトルゾーンにタップして置かれる$/, () => statics({ type: 'manaEntersTapped', who: 'opponent' }, { type: 'opponentEntersTapped' })],
  [/^相手は(?:自身の)?「S・トリガー」を使えない$/, () => statics({ type: 'noShieldTrigger', who: 'opponent' })],
  [
    /^相手(?:の、?([^。、]+?)が出る時、|が([^。、]+?)・?エレメントを出す時、相手は)かわりに(?:それを)?墓地に置く$/,
    (m) => {
      const f = np(m[1]?.replace(/の?クリーチャー$/, '・クリーチャー') ?? `${m[2]}・カード`);
      return f && (f.race || f.races) ? statics({ type: 'enterInstead', who: 'opponent', to: 'graveyard', filter: f, ...(m[2] ? { anyCard: true } : {}) }) : null;
    },
  ],
  [
    /^相手は、?自分の手札の枚数以下のコストを持つ(クリーチャーを召喚できない|呪文を唱えられない)$/,
    (m) => statics({ type: m[1].startsWith('呪文') ? 'cannotCast' : 'cannotSummon', who: 'opponent', filter: { maxCostCount: { who: 'self', zone: 'hand' } } }),
  ],
  [/^相手のクリーチャーは、?出たターン、?プレイヤーを攻撃できない$/, () => statics({ type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'opponent', filter: { enteredThisTurn: true } } })],
  [/^相手の進化クリーチャーは、?出たターン、?攻撃できない$/, () => statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'opponent', filter: { evolution: true, enteredThisTurn: true } } })],
  [/^すべてのプレイヤーは、?各ターン、?(クリーチャー|呪文)を(\d+)(?:体|枚)までしか(?:出せない|唱えられない)$/, (m) => statics({ type: 'playLimit', who: 'both', what: m[1] === '呪文' ? 'spell' : 'creature', max: n(m[2]) })],
  [/^すべてのプレイヤーは、?手札からしかクリーチャーを出せない$/, () => statics({ type: 'entryOnlyFrom', who: 'both', filter: { cardType: 'creature' }, zones: ['hand'] })],
  [/^このクリーチャーは、?リンクしていなければ、?攻撃できない$/, () => statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: not({ type: 'godLinked' }) })],
  [/^自分のマナゾーンの裏向きのカード1枚につき、このクリーチャーのパワーを\+(\d+)する$/, (m) => statics({ type: 'powerMod', amount: n(m[1]), appliesTo: { owner: 'self', onlySelf: true }, perCount: { who: 'self', zone: 'mana', filter: { faceDown: true } } })],
  [
    /^これを装備したクリーチャーに「([^」]+)」を与え、パワーを2倍にする$/,
    (m) => {
      const keywords = sub(m[1], 'creature')?.keywords;
      const appliesTo = { owner: 'self' as const, equipped: true };
      return keywords && Object.keys(keywords).length ? statics({ type: 'grantKeyword', keywords, appliesTo }, { type: 'powerMod', amount: 0, double: true, appliesTo }) : null;
    },
  ],
  [
    /^自分の(他の)?([^。「」]*?)(?:すべて)?に((?:「[^」]+」、){2,}「[^」]+」)を与える$/,
    (m) => {
      const filter = np(m[2]);
      if (!filter || !Object.keys(filter).length) return null;
      let keywords = {};
      for (const [, w] of m[3].matchAll(/「([^」]+)」/g)) {
        const k = sub(w, 'creature')?.keywords;
        if (!k || !Object.keys(k).length) return null;
        keywords = { ...keywords, ...k };
      }
      return statics({ type: 'grantKeyword', keywords, appliesTo: { owner: 'self', ...(m[1] ? { excludeSelf: true } : {}), filter } });
    },
  ],
  [
    /^自分の(?:手札に加える([^。、「」]+?)のシールドカード|シールドゾーンにある([^。「」]+?))(?:すべて)に「S・トリガー」を与える$/,
    (m) => {
      const fs = m[1] ? [np(`${m[1]}のカード`)] : m[2].split('、').map((x) => np(`${x}・カード`));
      return fs.every((f) => f && (f.race || f.races || f.civilization || f.civilizations)) ? statics(...fs.map((f): StaticAbility => ({ type: 'shieldTriggerGrant', filter: f!, allSides: true }))) : null;
    },
  ],
  [
    /^自分の([^。、]+?クリーチャー)の召喚コストを(\d+)、([^。、]+?クリーチャー)の召喚コストを(\d+)少なく(?:する|してもよい)(?:。ただし、コストは0以下に(?:は)?ならない)?$/,
    (m) => {
      const [a, b] = [np(m[1]), np(m[3])];
      const mod = (amount: number, filter: CardFilter): StaticAbility => ({ type: 'costMod', amount: -amount, minCost: 1, appliesTo: { owner: 'self', filter } });
      return a && b && (a.race || a.races) && (b.race || b.races) ? statics(mod(n(m[2]), a), mod(n(m[4]), b)) : null;
    },
  ],
  [/^自分のマナゾーンにある([^。、]+?)は、?すべての文明を持つ$/, (m) => {
    const which = np(`${m[1]}・カード`);
    return which && (which.race || which.races) ? statics({ type: 'manaAllCivs', which }) : null;
  }],
  [/^([^。、]+?)ではないクリーチャーはアンタップしない$/, (m) => statics({ type: 'grantKeyword', keywords: { noUntap: true }, appliesTo: { owner: 'any', filter: { not: { race: m[1] }, cardType: 'creature' } } })],
  [
    /^これをクロスしたクリーチャー(?:のパワーを\+(\d+)し、|は、?)シールドをさらに(?:もう)?(\d+)(?:枚|つ)ブレイクする$/,
    (m) => statics(...(m[1] ? [{ type: 'powerMod' as const, amount: n(m[1]), appliesTo: { owner: 'self' as const, equipped: true } }] : []), { type: 'grantKeyword', keywords: { extraBreak: n(m[2]) }, appliesTo: { owner: 'self', equipped: true } }),
  ],
  [
    /^(?:このクロスギアを、?コストを支払わずに(.+?)に|(.+?)に、?このカードをコストを支払わずに)クロスしてもよい$/,
    (m) => {
      const f = np(m[1] ?? m[2]);
      return f && Object.keys(f).length ? statics({ type: 'freeCross', filter: { ...f, cardType: 'creature' } }) : null;
    },
  ],
  [
    /^このクリーチャーにクロスギアをクロスする時、支払うコストは(\d+)少なくなる(?:。ただし、?コストは1より少なくならない)?$/,
    (m) => statics({ type: 'crossDiscount', on: 'target', amount: n(m[1]) }),
  ],
  [
    /^このカードを(.+?)にクロスする時、そのコストを(?:最大)?(\d+)少なくしてもよい(?:。ただし、?コストは1より少なくならない)?$/,
    (m) => {
      const f = np(m[1]);
      return f && statics({ type: 'crossDiscount', on: 'gear', amount: n(m[2]), filter: f });
    },
  ],
  // ─── コスト
  [
    /^(.+?)、この呪文を唱えるコストを(\d+)少なくする(?:。ただし、コストは0以下に(?:は)?ならない)?$/,
    (m) => {
      const c = officialCondition(`${m[1]}、x`);
      return c?.body === 'x' ? { condCost: { amount: n(m[2]), condition: c.condition } } : null;
    },
  ],
  // 「このクリーチャーを召喚する時、自分のクリーチャーを1体タップしてもよい。そうしたら、召喚コストを2少なくする」
  [
    /^このクリーチャーを召喚する時、自分の([^。、]+?)を(\d+)(?:つ|体|枚)、?(タップし|手札に戻し|墓地に置い|マナゾーンに置い|破壊し)てもよい。そうしたら、このクリーチャーの召喚コストを(\d+)少なくする(?:。ただし、コストは0以下に(?:は)?ならない)?$/,
    (m) => {
      const shield = m[1] === 'シールド';
      const element = /エレメント/.test(m[1]);
      const f = shield ? {} : np(m[1].replace('エレメント', 'カード'));
      if (!f || (m[3] === '墓地に置い') !== shield) return null;
      const filter: CardFilter | undefined = m[3] === 'タップし' ? { ...f, untapped: true } : Object.keys(f).length ? f : undefined;
      const target: TargetSpec = { owner: 'self', zone: shield ? 'shield' : 'battle', count: n(m[2]), ...(filter ? { filter } : {}), ...(element ? { element: true } : {}) };
      const pay: EffectDef = m[3] === 'タップし' ? { type: 'tap', target } : m[3] === '破壊し' ? { type: 'destroy', target } : { type: 'move', target, to: shield ? 'graveyard' : m[3].startsWith('手札') ? 'hand' : 'mana' };
      const condition: Condition = { type: 'compare', left: { who: 'self', zone: shield ? 'shield' : 'battle', ...(filter ? { filter } : {}), ...(element ? { withPermanents: true } : {}) }, op: '>=', right: n(m[2]) };
      return { altPlays: [{ name: `${m[1]}を${m[3]}て${m[4]}軽減`, reduce: n(m[4]), condition, payFirst: [pay] }] };
    },
  ],
  [/^すべての墓地にあるカードの数だけ、このクリーチャーの召喚コストを1少なくする。ただし、コストは(\d+)以下に(?:は)?ならない$/, (m) => ({ selfCost: { amount: 1, per: { who: 'any', zone: 'graveyard' }, unit: 1, min: n(m[1]) + 1 } })],
  [
    /^(.+?)、このクリーチャーの召喚コストを(\d+)少なくする(?:。ただし、コストは0以下に(?:は)?ならない)?$/,
    (m) => {
      const c = officialCondition(`${m[1]}、x`);
      return c?.body === 'x' ? { condCost: { amount: n(m[2]), condition: c.condition } } : null;
    },
  ],
  [/^このターン中に捨てた自分の手札(?:にあるカード)?1枚につき、このクリーチャーの召喚コストを(\d+)少なくする(?:。ただし、コストは0以下に(?:は)?ならない)?$/, (m) => ({ selfCost: { amount: n(m[1]), per: { who: 'self', zone: 'hand', discardedThisTurn: true }, unit: 1, min: 1 } })],
  [
    /^自分の(.+?カード)を使うコストを(\d+)少なくする(?:。ただし、コストは0以下に(?:は)?ならない)?$/,
    (m) => {
      const filter = np(m[1]);
      return filter && Object.keys(filter).length ? statics({ type: 'costMod', amount: -n(m[2]), minCost: 1, appliesTo: { owner: 'self', filter } }) : null;
    },
  ],
  [/^各ターン、自分が唱える1枚目の呪文のコストを(\d+)少なくする(?:。ただし、コストは0以下に(?:は)?ならない)?$/, (m) => statics({ type: 'costMod', amount: -n(m[1]), minCost: 1, firstPerTurn: true, appliesTo: { owner: 'self', filter: { cardType: 'spell' } } })],
  [/^このクリーチャーの召喚コストを、このターン自分が引いたカード1枚につき(\d+)少なくする(?:。ただし、コストは0以下に(?:は)?ならない)?$/, (m) => ({ selfCost: { amount: n(m[1]), per: { who: 'self', zone: 'hand', drawnThisTurn: true }, unit: 1, min: 1 } })],
  [
    /^シンパシー[:：](.+)$/,
    (m, kind) => {
      const filter = np(m[1]);
      return kind === 'spell' && filter ? { selfCost: { amount: 1, per: { who: 'self', zone: 'battle', ...(m[1] === 'クリーチャー' ? {} : { filter }) }, unit: 1, min: 1 } } : null;
    },
  ],
  // ─── 誘発
  [
    /^各ターンの終わりに、(.+)$/,
    (m) => {
      const c = officialCondition(m[1]);
      const b = c && body(c.body);
      return b && { abilities: [{ when: 'onTurnEnd', who: 'any', condition: c.condition, ...b }] };
    },
  ],
  [
    /^自分のターン中、はじめて(?:自分の墓地からカードが|カードが自分の墓地から)離れた時、(.+)$/,
    (m) => {
      const b = body(m[1]);
      return b && { abilities: [{ when: 'onGraveLeft', oncePerTurn: true, duringTurn: 'self', ...b }] };
    },
  ],
  [
    /^(各ターンに[1一]度、)?相手のエレメントが(離れた|コストを支払わずに出た)時、(.+)$/,
    (m) => {
      const b = body(m[3]);
      return b && { abilities: [{ when: m[2] === '離れた' ? 'onOtherLeave' : 'onOtherSummon', who: 'opponent', elements: true, ...(m[2] === '離れた' ? {} : { freeEntryOnly: true }), ...(m[1] ? { oncePerTurn: true } : {}), ...b }] };
    },
  ],
  // 「Aした時、またはBした時、〜」：それぞれの誘発として読み、「各ターンに1度」は合わせて1度にする
  [
    /^(各ターンに[1一]度、)?((?:自分|相手|カード|この)[^。、]*?時)、?または、?((?:自分|相手|カード|この|クリーチャー)[^。、]*?時|自分のターンの(?:はじめ|終わり)に)、(.+)$/,
    (m) => {
      const parts = [m[2], m[3]].map((t) => sub(`${m[1] ?? ''}${t}、${m[4]}`, 'creature'));
      if (!parts.every((r) => r?.abilities.length && !r.statics.length && !r.replacements.length && !Object.keys(r.keywords).length)) return null;
      const abilities = parts.flatMap((r) => r!.abilities);
      return { abilities: m[1] ? abilities.map((a) => ({ ...a, oncePerTurn: true, onceKey: m[0].slice(0, 40) })) : abilities };
    },
  ],
  [
    /^自分のハイパーモードを解放しているクリーチャーが攻撃する時、このクリーチャーを自分の墓地から出してもよい$/,
    () => ({ handTriggers: [{ when: 'ownAttack', zones: ['graveyard'], filter: { hyperMode: true }, effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } }, to: 'battle' }] }] }),
  ],
  [/^自分のターンの終わりに、このクリーチャーがアンタップしていたら、手札に戻す$/, () => ({ abilities: [{ when: 'onTurnEnd', who: 'self', condition: not({ type: 'selfTapped' }), effects: [{ type: 'selfAction', action: 'toHand' }] }] })],
  // 「召喚以外の方法で出た時」は、前処理で「出た時、そのクリーチャーが召喚以外の方法で出ていたら」になっている
  [/^相手のクリーチャーが出た時、そのクリーチャーが召喚以外の方法で出ていたら、相手はそれを山札の上か下に置く$/, () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', byEffect: true, effects: [{ type: 'choose', target: EVENT }, { type: 'ownerTopOrBottom' }] }] })],
  [/^相手のターン中、相手のマナゾーンにあるカードの枚数よりコストが大きい相手のクリーチャーが出た時、そのクリーチャーを持ち主のマナゾーンに置く$/, () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', filter: { costAboveOwnerMana: true }, duringTurn: 'opponent', effects: [{ type: 'move', target: EVENT, to: 'mana' }] }] })],
  [/^相手のターン中に、相手のクリーチャーが召喚以外の方法で出た時、そのクリーチャーを破壊する$/, () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', byEffect: true, duringTurn: 'opponent', effects: [{ type: 'destroy', target: EVENT }] }] })],
  [/^相手のターン中に、相手のクリーチャーが(?:コストを支払わずに出た時|召喚以外の方法で出た時|出た時、そのクリーチャーが召喚以外の方法で出ていたら)、このクリーチャーとそのクリーチャーをバトルさせてもよい$/, (m) => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', ...(/召喚以外/.test(m[0]) ? { byEffect: true } : { freeEntryOnly: true }), duringTurn: 'opponent', optional: true, effects: [{ type: 'fight', target: EVENT }] }] })],
  [/^相手のターン中に、相手のクリーチャーが相手のマナゾーンにあるカードをタップせずに出た時、それをシールド化してもよい$/, () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', freeEntryOnly: true, duringTurn: 'opponent', optional: true, effects: [{ type: 'move', target: EVENT, to: 'shield' }] }] })],
  [/^相手のクリーチャーが出たターンに攻撃する時、このクリーチャーとバトルさせてもよい$/, () => ({ abilities: [{ when: 'onOtherAttack', who: 'opponent', filter: { enteredThisTurn: true }, optional: true, effects: [{ type: 'fight', target: EVENT }] }] })],
  [/^自分の他のクリーチャーが相手プレイヤーを攻撃する時、このターン、そのクリーチャーのパワーを\+(\d+)し、「パワード・ブレイカー」を与える$/, (m) => ({ abilities: [{ when: 'onOtherAttackPlayer', who: 'self', filter: { excludeSelf: true }, effects: [{ type: 'powerMod', target: EVENT, amount: n(m[1]) }, { type: 'grantKeyword', target: EVENT, keywords: { poweredBreaker: true } }] }] })],
  [
    /^(?:自分のターン中に、)?(?:各ターン、)?自分が(最初|\d+枚目)のカードを引いた時、(.+)$/,
    (m) => {
      const b = body(m[2].replace('カードをもう1枚引', 'カードを1枚引'));
      return b && { abilities: [{ when: 'onDraw', who: 'self', minDrawCount: m[1] === '最初' ? 1 : n(m[1].replace('枚目', '')), oncePerTurn: true, ...(m[0].startsWith('自分のターン中') ? { duringTurn: 'self' as const } : {}), ...b }] };
    },
  ],
  [
    /^(自分|相手|プレイヤー)が(クリーチャーではないカード|カード)を実行した時、(.+)$/,
    (m) => {
      const c = officialCondition(m[3]);
      const b = body(c?.body ?? m[3]);
      return b && { abilities: [{ when: 'onPlay', who: m[1] === 'プレイヤー' ? 'any' : who(m[1]), ...(m[2] === 'カード' ? {} : { filter: NON_CREATURE }), ...(c ? { condition: c.condition } : {}), ...b }] };
    },
  ],
  [
    /^自分が(名前に《[^》]+》とある|[^。、「」]+?)呪文を唱えた時、(.+)$/,
    (m) => {
      const filter = m[1].startsWith('名前') ? { nameIncludes: m[1].match(/《(.+?)》/)![1] } : np(`${m[1]}・クリーチャー`);
      const b = body(m[2]);
      if (!filter || !b) return null;
      delete filter.cardType;
      return { abilities: [{ when: 'onSpellCast', who: 'self', filter, ...b }] };
    },
  ],
  [
    /^(龍解[:：])?自分の(他の)?(、?[^。]*?)が(攻撃する|出た|離れた|バトルに勝った|相手プレイヤーを攻撃する)時、(.+)$/,
    (m) => {
      const entered = m[3] === 'クリーチャー' && m[4] === '攻撃する';
      const filter = np(m[3].replace(/^、/, ''));
      const flip = /^このドラグハートをクリーチャー側に裏返す$/.test(m[5]);
      const b = flip ? { effects: DESTROY_FLIP } : body(m[5]);
      if (!filter || !b || entered || !!m[1] !== flip || /その(?:クリーチャー|攻撃|2体)/.test(m[5])) return null;
      // このクリーチャー自身が出た時・攻撃する時も誘発する
      const own: TriggeredAbility[] = flip || m[2] || !/攻撃する$|^出た$/.test(m[4]) ? [] : [{ when: m[4] === '出た' ? 'onSummon' : 'onAttack', filter, ...(m[4] === '相手プレイヤーを攻撃する' ? { condition: { type: 'attackingPlayer' } } : {}), ...b }];
      return { abilities: [...own, { when: OTHER_EVENTS[m[4]], who: 'self', filter: { ...filter, ...(m[2] ? { excludeSelf: true } : {}) }, ...b }] };
    },
  ],
  [/^龍解[:：]自分のターンの終わりに、これを装備したクリーチャーがタップしていれば、このドラグハートをクリーチャー側に裏返す$/, () => ({ abilities: [{ when: 'onTurnEnd', who: 'self', condition: { type: 'gearAttached', hostFilter: { tapped: true } }, effects: DESTROY_FLIP }] })],
  // ─── 手札・墓地・マナゾーンから出る
  [
    /^自分の(.+?クリーチャー)が召喚によって出た時、(?:(.+?)、)?この呪文を自分の手札から、?コストを支払わずに唱えてもよい$/,
    (m) => {
      const filter = np(m[1]);
      const c = m[2] ? officialCondition(`${m[2]}、x`) : null;
      return filter && (!m[2] || c?.body === 'x') ? { handTriggers: [{ when: 'ownSummon', filter, ...(c ? { condition: c.condition } : {}) }] } : null;
    },
  ],
  [
    /^(自分のターンの終わりに|相手のターンの終わりに|自分のターンのはじめに|相手のクリーチャーが攻撃する時|自分のクリーチャーが攻撃する時)、(?:このクリーチャーが自分の(?:墓地|手札)にあり、)?(.+)、このクリーチャーを(?:自分の(手札|墓地|マナゾーン)から)?(タップして出して|手札に戻して|出して|コストを支払わずに召喚して)もよい$/,
    (m) => {
      const nth = m[2].match(/^そのターン(\d+)度目のクリーチャーの攻撃で、(.+)$/);
      const c = officialCondition(`${nth?.[2] ?? m[2]}、x`);
      if (c?.body !== 'x') return null;
      const zone = ZONE[(m[3] ?? '手札') as ZoneWord];
      const when = ({ 自分のターンの終わりに: 'ownTurnEnd', 相手のターンの終わりに: 'opponentTurnEnd', 自分のターンのはじめに: 'ownTurnStart', 相手のクリーチャーが攻撃する時: 'opponentAttack', 自分のクリーチャーが攻撃する時: 'ownAttack' } as const)[m[1] as '自分のターンの終わりに'];
      const condition: Condition = nth ? { type: 'and', conditions: [{ type: 'nthAttackThisTurn', n: n(nth[1]) }, c.condition] } : c.condition;
      const special = m[4].startsWith('タップ') || m[4].startsWith('手札');
      if (zone === 'graveyard' && !special) return null;
      return { handTriggers: [{ when, zones: [zone], condition, ...(special ? { effects: [{ type: 'move', target: { owner: 'self', zone, count: 1, filter: { selfOnly: true } }, to: m[4].startsWith('手札') ? 'hand' : 'battle', ...(m[4].startsWith('タップ') ? { tapped: true } : {}) }], cutIn: '' } : {}) }] };
    },
  ],
  // 「〜した時、これが〜なら、A。そうでなければ、B」
  [
    /^(.+?時、)(.+?)。そうでなければ、(.+)$/,
    (m) => {
      const c = officialCondition(m[2]);
      const [a, b] = [c && body(c.body), body(m[3])];
      const wrap = (x: NonNullable<typeof a>): EffectDef[] => (x.optional ? [{ type: 'optional', effects: x.effects }] : x.effects);
      const r = c && a && b && sub(`${m[1]}カードを1枚引く。`, 'creature');
      return r && r.abilities.length ? { abilities: r.abilities.map((x) => ({ ...x, effects: [{ type: 'conditional', condition: c.condition, then: wrap(a), else: wrap(b) }] })) } : null;
    },
  ],
  // 「〜なら、このクリーチャーは〜できない」「〜あれば、このクリーチャーに「〜」を与え、このクリーチャーは〜」：条件つきのキーワード
  [
    /^(?:(?:鬼タイム|鬼エンド)[:：])?(.+)$/,
    (m, kind) => {
      const c = kind === 'creature' ? officialCondition(m[1]) : null;
      if (!c) return null;
      const both = c.body.match(/^このクリーチャーに(「[^」]+」(?:と「[^」]+」)*)を与え、(このクリーチャーは.+)$/);
      const parts = both ? [...both[1].matchAll(/「([^」]+)」/g)].map((x) => x[1]).concat(both[2]) : [c.body];
      const keywords: Record<string, unknown> = {};
      const only = sub(c.body, kind);
      if (only?.statics.length && !Object.keys(only.keywords).length && !only.abilities.length && !only.replacements.length && !only.altPlays?.length && only.statics.every((x) => !x.condition))
        return statics(...only.statics.map((x) => ({ ...x, condition: c.condition })));
      for (const p of parts) {
        const r = sub(p, kind);
        if (!r || !Object.keys(r.keywords).length || r.abilities.length || r.statics.length || r.replacements.length) return null;
        Object.assign(keywords, r.keywords);
      }
      return statics({ type: 'grantKeyword', keywords, appliesTo: { owner: 'self', onlySelf: true }, condition: c.condition });
    },
  ],
  [/^このクリーチャーは、?呪文によって相手に選ばれない$/, () => ({ keywords: { untargetableBySpellCost: 999 } })],
  // 「このクリーチャーが出た時またはこのカードが自分の超次元ゾーンに置かれた時、〜」
  [
    /^このクリーチャーが出た時または、?このカードが自分の超次元ゾーンに置かれた時、(.+)$/,
    (m) => {
      const b = body(m[1]);
      return b && { abilities: [{ when: 'onSummon', ...b }, { when: 'onSelfMoved', movedTo: 'hyperspatial', ...b }] };
    },
  ],
  [
    /^カードが(自分|相手)の超次元ゾーンに置かれた時、(.+)$/,
    (m) => {
      const b = body(m[2]);
      return b && { abilities: [{ when: 'onHyperPut', who: m[1] === '自分' ? 'self' : 'opponent', ...b }] };
    },
  ],
  // 「（このクリーチャーが出た時、または）各ターンはじめてカードが自分の墓地から離れた時、〜」
  [
    /^(このクリーチャーが出た時、?または、?)?各ターン、?はじめてカードが(自分|相手)の墓地から離れた時、(.+)$/,
    (m) => {
      const b = body(m[3]);
      return b && { abilities: [...(m[1] ? [{ when: 'onSummon' as const, ...b }] : []), { when: 'onGraveLeft', who: m[2] === '自分' ? 'self' : 'opponent', oncePerTurn: true, ...b }] };
    },
  ],
  [
    /^(自分|相手)のシールドが(ブレイクされた|離れた)時、(.+)$/,
    (m) => {
      const b = body(m[3]);
      return b && { abilities: [{ when: m[2] === '離れた' ? 'onShieldLeft' : 'onShieldBroken', who: m[1] === '自分' ? 'self' : 'opponent', ...b }] };
    },
  ],
  [
    /^(相手|自分)がクリーチャーまたは呪文を実行した時、(?:自分は)?(.+)$/,
    (m) => {
      const b = body(m[2]);
      return b && { abilities: [{ when: 'onPlay', who: m[1] === '自分' ? 'self' : 'opponent', filter: { anyOf: [{ cardType: 'creature' }, { cardType: 'spell' }] }, ...b }] };
    },
  ],
  [
    /^相手は、自分の手札の枚数以下のコストを持つクリーチャーまたは呪文を実行できない$/,
    () => {
      const filter: CardFilter = { maxCostCount: { who: 'self', zone: 'hand' } };
      return statics({ type: 'cannotSummon', who: 'opponent', filter }, { type: 'cannotCast', who: 'opponent', filter });
    },
  ],
  // 「自分のドラゴンが攻撃する時、それがそのターン2度目のドラゴンによる攻撃なら、〜」
  [
    /^((?:龍解[:：])?自分の([^。、]+?)が攻撃する時、)それがそのターン(\d+)度目の\2による攻撃なら、(.+)$/,
    (m, kind) => {
      const r = sub(`${m[1]}${m[4]}。`, kind);
      const filter = np(m[2]);
      return r?.abilities.length && filter ? { abilities: r.abilities.map((a) => ({ ...a, condition: { type: 'and', conditions: [{ type: 'turnTally', what: 'attacks', who: 'self', min: n(m[3]), filter }, { type: 'not', condition: { type: 'turnTally', what: 'attacks', who: 'self', min: n(m[3]) + 1, filter } }] } })) } : null;
    },
  ],
  // 「これを装備したクリーチャーが水なら「ブロッカー」を、火なら「スピードアタッカー」を与える」
  [
    /^これを装備したクリーチャーが((?:(?:光|水|闇|火|自然)なら「[^」]+」を、?)+)与える$/,
    (m, kind) => {
      const out: StaticAbility[] = [];
      for (const [, civ, kw] of m[1].matchAll(/(光|水|闇|火|自然)なら「([^」]+)」/g)) {
        const st = sub(`これを装備したクリーチャーに「${kw}」を与える。`, kind)?.statics[0];
        if (st?.type !== 'grantKeyword') return null;
        out.push({ ...st, appliesTo: { ...st.appliesTo, filter: { civilization: np(`${civ}のクリーチャー`)!.civilization } } });
      }
      return { statics: out };
    },
  ],
  [/^バトル中、これを装備したクリーチャーのパワーを\+(\d+)する$/, (m) => statics({ type: 'powerMod', amount: n(m[1]), appliesTo: { owner: 'self', equipped: true }, battleOnly: true })],
  [
    /^このクリーチャーが(破壊される|離れる)時、かわりにカードを(\d+)枚、自分の墓地から(?:好きな順序で)?山札の下に(?:好きな順序で)?置いてもよい$/,
    (m) => ({ replacements: [{ event: m[1] === '離れる' ? 'leaveBattle' : 'destroyed', subject: 'self', instead: 'payCards', pay: { from: 'graveyard', count: n(m[2]), to: 'deckBottom' }, optional: true }] }),
  ],
  [/^このクリーチャーは破壊されない$/, () => ({ keywords: { indestructible: true } })],
  [/^(?:バトル中、?このクリーチャーは|このクリーチャーは、?バトル中、?)破壊されない$/, () => ({ keywords: { battleImmuneVsPowerAtMost: 999_999_999 } })],
  [/^自分のマナゾーンにあるカードを、?すべての文明のカードとして扱う$/, () => statics({ type: 'manaAllCivs' })],
  // 「自分のマナゾーンにあるカードとエレメントが、合計5つ以上、種族に〜または〜を持っていれば、このクリーチャーを[ff03]支払って召喚してもよい」
  [
    /^自分のマナゾーンにあるカードとエレメントが、合計(\d+)つ以上、種族に(.+?)を持っていれば、このクリーチャーを\[([a-z]+)(\d+)\]支払って召喚してもよい$/,
    (m) => ({
      altPlays: [{ name: `${n(m[4])}コストで召喚`, ...parseMark(m[3], m[4]), condition: { type: 'compare', left: { who: 'self', zone: 'battle', extraZones: ['mana'], withPermanents: true, filter: { races: m[2].split('または') } }, op: '>=', right: n(m[1]) } }],
    }),
  ],
  // 「〜クリーチャーが（召喚以外の方法で・手札以外から）出る時、かわりにそれを持ち主の〜に置く」
  [
    /^(相手の)?([^。]*?クリーチャー)が、?(相手の手札以外から|召喚以外の方法で)?出る時、(?:相手は)?かわりに(?:それ|そのクリーチャー)を(?:持ち主の)?(墓地に置く|マナゾーンに置く|手札に加える|手札に戻す)$/,
    (m) => {
      const filter = m[2] === 'コストがマナ枚数より大きいクリーチャー' ? { costAboveOwnerMana: true } : np(m[2]);
      return filter && statics({ type: 'enterInstead', who: m[1] ? 'opponent' : 'both', filter, to: m[4].startsWith('墓地') ? 'graveyard' : m[4].startsWith('マナ') ? 'mana' : 'hand', ...(m[3]?.startsWith('相手') ? { exceptFromHand: true } : m[3] ? { nonSummonOnly: true } : {}) });
    },
  ],
  [
    /^相手のクリーチャーが、?召喚以外の方法で出た時、そのクリーチャーを破壊する$/,
    () => ({ abilities: [{ when: 'onOtherSummon', who: 'opponent', byEffect: true, effects: [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'event' } }] }] }),
  ],
  [
    /^(自分のターン中、)?自分の山札の上から1枚をいつでも見てもよい。それが(.*?クリーチャー)なら、召喚してもよい$/,
    (m) => {
      const filter = np(m[2]);
      return filter && statics({ type: 'summonFromZone', zone: 'deck', filter, ...(m[1] ? { duringTurn: 'self' as const } : {}) });
    },
  ],
  // 「自分の山札をシャッフルする。その後、〜」：シャッフルを前に付けて、残りをふつうに読む
  [
    /^((?:[^。]*?(?:時|はじめに|終わりに)、)?)自分の山札をシャッフルする。(?:その後、)?(.+)$/,
    (m, kind) => {
      const r = sub(`${m[1]}${m[2]}。`, kind);
      return r?.abilities.length && !r.statics.length && !r.replacements.length
        ? { abilities: r.abilities.map(({ optional, ...a }) => ({ ...a, effects: [{ type: 'shuffleDeck' }, ...(optional ? [{ type: 'optional' as const, effects: a.effects }] : a.effects)] })) }
        : null;
    },
  ],
  [/^(?:(?:\{[^}]+\})?【[^】]+・ソウル】)+$/, () => ({ note: '目印（それ自体は効果のない）' })],
  [/^(?:自分のターン中、)?自分の山札の上から1枚をいつでも見てもよい$/, () => ({ note: '見てもよいだけ（使える時は summonFromZone が見せる）' })],
  [
    /^自分のターン(?:に|中、)自分の(\d+)体目のクリーチャーが出た時、(.+)$/,
    (m) => {
      const b = body(m[2]);
      return b && { abilities: [{ when: 'onOwnNthEnter', who: 'self', nthEnter: n(m[1]), duringTurn: 'self', ...b }] };
    },
  ],
  [/^自分のターンのバトル中、このクリーチャーのパワーを\+(\d+)する$/, (m) => statics({ type: 'powerMod', amount: n(m[1]), appliesTo: { owner: 'self', onlySelf: true }, battleOnly: true, duringTurn: 'self' })],
  [
    /^(【(?:自分|相手)マナゾーン枚数未満】の)相手のクリーチャーは、?タップして出る$/,
    (m) => {
      const filter = np(`${m[1]}クリーチャー`);
      return filter && statics({ type: 'opponentEntersTapped', filter });
    },
  ],
  [/^相手のコストがマナ枚数より大きいクリーチャーが出る時、(?:相手は)?かわりに(?:そのクリーチャーを)?マナゾーンに置く$/, () => statics({ type: 'enterInstead', who: 'opponent', filter: { costAboveOwnerMana: true }, to: 'mana' })],
  [
    /^相手のコストがマナ枚数より大きいクリーチャーがあれば、(?:自分の)?シールドゾーンにあるこの呪文に「S・トリガー」を与える$/,
    () => ({ shieldTriggerIf: count('opponent', 'battle', 1, { cardType: 'creature', costAboveOwnerMana: true }) }),
  ],
  [
    /^バトルゾーンとマナゾーンに、自分の(.*?クリーチャー)が合計(\d+)体以上あれば、自分のシールドゾーンにあるこの呪文に「S・トリガー」を与える$/,
    (m) => {
      const filter = np(m[1]);
      return filter && { shieldTriggerIf: { type: 'compare', left: { who: 'self', zone: 'battle', extraZones: ['mana'], filter: { ...filter, cardType: 'creature' } }, op: '>=', right: n(m[2]) } };
    },
  ],
  // ヨビニオン（召喚によって出た時、自分よりコストが小さいクリーチャーが出るまで山札を表向きにして出す）
  [
    /^ヨビニオン$/,
    () => ({ abilities: [{ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [{ type: 'revealUntil', filter: { cardType: 'creature', relativeToSource: { stat: 'cost', cmp: 'less' } }, count: 1, to: 'battle', restTo: 'deckBottom' }] }] }),
  ],
  // ドラゴン・W・ブレイカー：各ブレイクの前に、山札の上から1枚をシールド化するか、表向きで自分のシールド1つの上に置く
  [
    /^ドラゴン・(W|T)・ブレイカー$/,
    (m) => ({
      keywords: { breaker: m[1] === 'W' ? 2 : 3 },
      abilities: [{ when: 'onBeforeBreak', effects: [{ type: 'chooseOne', options: [{ label: '山札の上から1枚をシールド化する', effects: [{ type: 'deckTopTo', count: 1, to: 'shield' }] }, { label: '山札の上から1枚を表向きで自分のシールド1つの上に置く', effects: [{ type: 'deckTopTo', count: 1, to: 'shieldTop' }] }] }] }],
    }),
  ],
  [
    /^このクリーチャーが攻撃する時、自分の墓地にカードが(\d+)枚以上あり、このクリーチャーの名前が《([^》]+)》であれば、(.+)$/,
    (m) => {
      const b = body(m[3]);
      return b && { abilities: [{ when: 'onAttack', condition: { type: 'and', conditions: [count('self', 'graveyard', n(m[1])), { type: 'selfMatches', filter: { nameEquals: m[2] } }] }, ...b }] };
    },
  ],
  [/^自分のタマシードを実行するコストを(\d+)少なくする(?:。ただし、?コストは0以下に(?:は)?ならない)?$/, (m) => statics({ type: 'costMod', amount: -n(m[1]), appliesTo: { owner: 'self', filter: { cardType: 'tamaseed' } }, minCost: 1 })],
  [
    /^自分の(?:他の)?([^。]*?クリーチャー)が(?:相手のクリーチャーと)?バトルする時、かわりにこのクリーチャーにバトルさせてもよい$/,
    (m) => {
      const filter = np(m[1]);
      return filter && statics({ type: 'battleSubstitute', filter });
    },
  ],
  [/^相手は、?呪文またはフィールドを実行できない$/, () => statics({ type: 'cannotCast', who: 'opponent' }, { type: 'cannotUse', who: 'opponent', filter: { cardType: 'field' } })],
  [
    /^すべてのプレイヤーは、(光|水|闇|火|自然)ではない、クリーチャーまたは呪文を実行できない$/,
    (m) => {
      const civilization = np(`${m[1]}のクリーチャー`)?.civilization;
      return statics({ type: 'cannotSummon', who: 'both', filter: { not: { civilization } } }, { type: 'cannotCast', who: 'both', filter: { not: { civilization } } });
    },
  ],
  // 「〜1枚につき（自分のクリーチャーすべて）に「パワーアタッカー+N」を与える」：攻撃中だけのパワー修正
  [
    /^(?:自分のクリーチャー(すべて)に、)?(.+?1(?:枚|体)につき)、?(?:このクリーチャーに)?「パワーアタッカー\+(\d+)」を与える$/,
    (m, kind) => {
      const st = sub(`${m[2]}、このクリーチャーのパワーを+${m[3]}する。`, kind)?.statics[0];
      return st?.type === 'powerMod' && st.perCount ? statics({ ...st, attackingOnly: true, appliesTo: m[1] ? { owner: 'self' } : { owner: 'self', onlySelf: true } }) : null;
    },
  ],
  [
    /^自分がゲームに負ける時、かわりにカードを(\d+)枚、自分の墓地から好きな順序で山札の下に置いてもよい$/,
    (m) => ({ replacements: [{ event: 'lose', subject: 'self', instead: 'payCards', pay: { from: 'graveyard', count: n(m[1]), to: 'deckBottom' }, optional: true }] }),
  ],
  // 「このクリーチャーが「D・D・D」によって出た時、〜」
  [
    /^このクリーチャーが「([^」]+)」によって出た時、(.+)$/,
    (m, kind) => {
      const b = kind === 'creature' && body(m[2]);
      return b ? { abilities: [{ when: 'onSummon', condition: { type: 'selfEnteredByAlt', name: m[1] }, ...b }] } : null;
    },
  ],
  // 「自分の他の〜すべてに「〜」を与え、（それらの）パワーを+Nする」：2つに分けて読む
  [
    /^(自分の(?:他の)?.+?)すべてに(「[^」]+」)を与え、(?:それらの)?パワーを\+(\d+)する$/,
    (m, kind) => {
      const a = sub(`${m[1]}すべてに${m[2]}を与える。`, kind);
      const b = sub(`${m[1]}すべてのパワーを+${m[3]}する。`, kind);
      return a?.statics.length && b?.statics.length ? { statics: [...a.statics, ...b.statics] } : null;
    },
  ],
  [
    /^(自分の(?:他の)?.+?)すべてのパワーを\+(\d+)し、(「.+」)を与える$/,
    (m, kind) => {
      const a = sub(`${m[1]}すべてに${m[3]}を与える。`, kind);
      const b = sub(`${m[1]}すべてのパワーを+${m[2]}する。`, kind);
      return a?.statics.length && b?.statics.length ? { statics: [...b.statics, ...a.statics] } : null;
    },
  ],
  [
    /^バトル中、このクリーチャーに含まれるカード1枚につき、このクリーチャーのパワーを\+(\d+)する$/,
    (m) => statics({ type: 'powerMod', amount: n(m[1]), appliesTo: { owner: 'self', onlySelf: true }, battleOnly: true, perCount: { who: 'self', zone: 'under', includeSource: true } }),
  ],
  [/^自分がゲームに負ける時、かわりにこのクリーチャーをマナゾーンに置く$/, () => ({ replacements: [{ event: 'lose', subject: 'self', instead: 'toMana' }] })],
  // 「各ターンに1度、〜時、〜」：残りが読めれば、回数の制限を足す
  [
    /^各ターンに1度、((?:自分|相手)の(?:シールド|手札)が[^。]+?時、.+)$/,
    (m, kind) => {
      const r = sub(`${m[1]}。`, kind);
      return r?.abilities.length && !r.statics.length && !r.replacements.length ? { abilities: r.abilities.map((a) => ({ ...a, oncePerTurn: true, ...(r.abilities.length > 1 ? { onceKey: m[0].slice(0, 40) } : {}) })) } : null;
    },
  ],
  // 「このクリーチャーが召喚によって出た時または相手プレイヤーを攻撃する時、〜」
  [
    /^このクリーチャーが(?:(召喚によって)?出た時または、?)?相手プレイヤーを攻撃する時、(.+)$/,
    (m, kind) => {
      const b = kind === 'creature' && body(m[2]);
      if (!b) return null;
      const attack: TriggeredAbility = { when: 'onAttack', condition: { type: 'attackingPlayer' }, ...b };
      if (!/出た時/.test(m[0].slice(0, m[0].length - m[2].length))) return { abilities: [attack] };
      return { abilities: [{ when: 'onSummon', ...(m[1] ? { condition: { type: 'entry', self: true, summoned: true } as const } : {}), ...b }, attack] };
    },
  ],
  [
    /^自分の墓地にある(.+?)(?:すべて)?に「アビスラッシュ」を与える$/,
    (m) => {
      const filter = np(m[1]);
      return filter && statics({ type: 'grantAltPlay', filter, alt: { name: 'アビスラッシュ', from: 'graveyard', speed: true, endOfTurn: 'deckBottom' } });
    },
  ],
  [
    /^自分の墓地にある(.+?)の召喚コストを(\d+)少なくする(?:。ただし、?コストは0以下にならない)?$/,
    (m) => {
      const filter = np(m[1]);
      return filter && statics({ type: 'costMod', amount: -n(m[2]), appliesTo: { owner: 'self', filter }, minCost: 1, fromZone: 'graveyard' });
    },
  ],
  // 「（自分のターンに1度、）〜を自分のマナゾーンから召喚してもよい」
  [
    /^(?:(自分のターンに1度|各ターンに1度|自分のターン中)、)?((?!この)[^。]*?クリーチャー)を(?:1体、?)?自分の(墓地|マナゾーン|山札の上)から召喚してもよい(?:。そうしたら、(.+))?$/,
    (m) => {
      const filter = np(m[2]);
      const then = m[4] ? body(m[4]) : undefined;
      if (!filter || then === null || then?.optional) return null;
      const zone = m[3] === '墓地' ? 'graveyard' : m[3] === 'マナゾーン' ? 'mana' : 'deck';
      return statics({ type: 'summonFromZone', zone, filter, ...(m[1]?.endsWith('1度') ? { oncePerTurn: true } : {}), ...(m[1]?.startsWith('自分') ? { duringTurn: 'self' } : {}), ...(then ? { then: then.effects } : {}) });
    },
  ],
  // 「〜に「ブロッカー」を与え、破壊される時、かわりに手札に戻す」
  [
    /^(?:シビルカウント\d+[:：])?(.+?あれば、このクリーチャーに「[^」]+」を与え)、破壊される時、かわりに手札に戻す$/,
    (m, kind) => {
      const r = sub(`${m[1]}る。`, kind);
      const condition = r?.statics[0]?.condition;
      return r && condition && { statics: r.statics, replacements: [{ event: 'destroyed', subject: 'self', instead: 'toHand', condition }] };
    },
  ],
  // 自分のターンのはじめに、条件を満たせば手札・墓地から出す（《幽幻人形キヨ＆ヨン＆シー》）
  [
    /^自分のターンのはじめに、自分のマナゾーンに(光|水|闇|火|自然)文明があり、相手の手札または相手のシールドゾーン(?:のどちらか)?にカードが(\d+)枚以上あり、このターン(?:中)?に自分の《(.+?)》が出ていなければ、このクリーチャーを自分の手札または墓地から出してもよい$/,
    (m) => ({
      handTriggers: [
        {
          when: 'ownTurnStart',
          zones: ['hand', 'graveyard'],
          condition: {
            type: 'and',
            conditions: [
              count('self', 'mana', 1, { civilization: np(`${m[1]}のクリーチャー`)?.civilization }),
              { type: 'or', conditions: [count('opponent', 'hand', n(m[2])), count('opponent', 'shield', n(m[2]))] },
              { type: 'not', condition: { type: 'enteredNamedThisTurn', who: 'self', name: m[3] } },
            ],
          },
        },
      ],
    }),
  ],
  // 「各ターンの終わりに、このターン、カードが自分のシールドゾーンに置かれていたら、〜」
  [
    /^(各|自分の|相手の)ターンの終わりに、このターン、?カードが自分のシールドゾーンに置かれていたら、(.+)$/,
    (m) => {
      const b = body(m[2]);
      return b && { abilities: [{ when: 'onTurnEnd', who: m[1] === '各' ? 'any' : m[1] === '自分の' ? 'self' : 'opponent', condition: { type: 'shieldAddedThisTurn', who: 'self' }, ...b }] };
    },
  ],
  [
    /^(.+?時、|(?:各|自分の|相手の)ターンの終わりに、)このターン、エレメントが(\d+)つ以上破壊されていれば、(.+)$/,
    (m, kind) => {
      const r = sub(`${m[1]}${m[3]}。`, kind);
      return r?.abilities.length && !r.abilities.some((a) => a.condition) ? { abilities: r.abilities.map((a) => ({ ...a, condition: { type: 'destroyedThisTurn', min: n(m[2]) } })) } : null;
    },
  ],
  // 「プレイヤー1人の墓地にあるカードを好きな数選ぶ。〜山札の下に置く。その後、選ばれたカードの枚数以下のコストの相手のクリーチャーを破壊してもよい」
  [
    /^このクリーチャーが(出た時または攻撃する時|出た時|攻撃する時)、プレイヤー1人の墓地にあるカードを好きな(?:数|枚数)選ぶ。その持ち主は選ばれたカードを好きな順序で山札の下に置く。その後、(?:自分は)?選ばれたカードの枚数以下のコストを持つ相手のクリーチャーを1体選び、破壊してもよい$/,
    (m) => {
      const effects: EffectDef[] = [{ type: 'chooseOne', options: (['self', 'opponent'] as const).map((o) => ({ label: `${o === 'self' ? '自分' : '相手'}の墓地`, effects: [{ type: 'move', target: { owner: o, zone: 'graveyard', count: 99, upTo: true }, to: 'deckBottom' }, { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature', maxCostChosenCount: true } } }] })) }];
      return { abilities: [...(m[1].startsWith('出た') ? [{ when: 'onSummon' as const, effects }] : []), ...(m[1].endsWith('攻撃する時') ? [{ when: 'onAttack' as const, effects }] : [])] };
    },
  ],
// 残りの手動カード（restA）
[/^。?$/, () => ({})],
[/^「ブレイカー」能力を無視する$/, () => statics({ type: 'ignoreBreakers', all: true })],
[/^「ムゲンクライム」能力を使ってこのクリーチャーをタップした時、自分の山札の上から1枚目を墓地に置く。その後、カードを1枚、自分の墓地から手札に戻す$/,
  () => ({ abilities: [{ when: 'onMugenTap', effects: [{ type: 'deckTopTo', count: 1, to: 'graveyard' }, { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1 }, to: 'hand' }] }] })],
[/^いずれかのプレイヤーが自身のターンに最初のカードを引いた時、そのプレイヤーは自身の手札を1枚、マナゾーンに置いてもよい$/,
  () => {
    const put: EffectDef = { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true }, to: 'mana' };
    return { abilities: [
      { when: 'onDraw', who: 'self', firstDrawOwnTurn: true, effects: [put] },
      { when: 'onDraw', who: 'opponent', firstDrawOwnTurn: true, effects: [{ type: 'opponentMay', effects: [put] }] }] };
  }],
[/^オーラが付いている間、このクリーチャーのパワーを\+(\d+)する$/,
  (m) => statics({ type: 'powerMod', amount: n(m[1]), appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'hasAura' } })],
[/^カードが自分のシールドゾーンから墓地に置かれた時、(次のうちいずれか1つを選ぶ.+)$/,
  (m, kind) => {
    const r = sub(`このクリーチャーが出た時、${m[1].split('▶').join('\n▶')}。`, kind);
    return r?.abilities.length ? { abilities: r.abilities.map((a) => ({ ...a, when: 'onShieldLeft', who: 'self', movedTo: 'graveyard' })) } : null;
  }],
[/^各ターンはじめて自分のタマシードが出た時、(次のうちいずれか1つを選ぶ.+)$/,
  (m, kind) => {
    const r = sub(`このクリーチャーが出た時、${m[1].split('▶').join('\n▶')}。`, kind);
    if (!r?.abilities.length) return null;
    const a = r.abilities[0];
    const shared = { oncePerTurn: true, onceKey: 'firstTamaseed' };
    return { abilities: [{ ...a, ...shared }, { ...a, ...shared, when: 'onOtherSummon', who: 'self', elements: true, filter: { typeLabelIncludes: 'タマシード' } }] };
  }],
[/^キリフダReVo:このクリーチャーが「キリフダッシュ」能力によってバトルゾーンに出たターンの間、自分のクリーチャーが攻撃する時、自分のチーム切札をすべてアンタップする$/,
  () => {
    const condition: Condition = { type: 'and', conditions: [{ type: 'selfEnteredByAlt', name: 'キリフダッシュ' }, { type: 'selfEnteredThisTurn' }] };
    const effects: EffectDef[] = [{ type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all', filter: { race: 'チーム切札' } } }];
    return { abilities: [{ when: 'onAttack', condition, effects }, { when: 'onOtherAttack', who: 'self', condition, effects }] };
  }],
[/^自分の山札の上から1枚目をマナゾーンに置く。その後、クリーチャーを1体、自分のマナゾーンから、自分の進化クリーチャーの下に置いてもよい$/,
  () => SPELL([{ type: 'addManaFromDeck', count: 1 }, { type: 'tuckUnder', from: 'mana', host: 'evolution' }])],
[/^クリーチャーを1体選ぶ。そのクリーチャーと、同じ名前を持つ他のクリーチャーをすべて、バトルゾーンから持ち主の手札に戻す$/,
  () => SPELL([
    { type: 'choose', target: { owner: 'any', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
    { type: 'bounce', target: { owner: 'any', zone: 'battle', count: 'all', filter: { cardType: 'creature' }, sameNameAsChosen: true } }])],
[/^このクリーチャーが攻撃する時、自分の山札の上から1枚目をマナゾーンに置き、その後、【自分マナゾーン枚数以下】の、クリーチャー1体またはタマシードを1枚、自分のマナゾーンから出してもよい$/,
  () => {
    const maxCostCount: Quantity = { who: 'self', zone: 'mana' };
    return { abilities: [{ when: 'onAttack', effects: [{ type: 'addManaFromDeck', count: 1 },
      { type: 'move', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: { anyOf: [{ cardType: 'creature', maxCostCount }, { typeLabelIncludes: 'タマシード', maxCostCount }] } }, to: 'battle' }] }] };
  }],
[/^(自分の山札の上から3枚を見る。そのうちの1枚をマナゾーンに置き、1枚を手札に加え、残りの1枚を墓地に置く)。こうして墓地に置いたカード以下のコストを持つ相手のクリーチャーを1体破壊する$/,
  (m, kind) => {
    const r = sub(`${m[1]}。`, kind);
    return r?.abilities.length ? SPELL([...r.abilities[0].effects, { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' }, maxCostOfChosen: true } }]) : null;
  }],
[/^(自分の山札の上から5枚を見る。そのうちの1枚を相手に見せてから手札に加え、残りを好きな順序で山札の一番下に置く)。このようにして見せたカードが光または闇のカードなら、クリーチャーを1体選び、持ち主の手札に戻してもよい$/,
  (m, kind) => {
    const r = sub(`${m[1]}。`, kind);
    return r?.abilities.length ? SPELL([...r.abilities[0].effects, { type: 'conditional', condition: { type: 'chosenMatches', filter: { anyOf: [{ civilization: 'light' }, { civilization: 'darkness' }] } },
      then: [{ type: 'bounce', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } }] }]) : null;
  }],
[/^このクリーチャーが(?:バトルゾーンに)?出た時、自分の山札の上から5枚を見る。その中から「ムゲンクライム」能力を持つカードを好きな枚数墓地に置く。残りを好きな順序で山札の下に置く$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 5, pickCount: 5, pickFilter: { hasKeyword: 'mugenCrime' }, pickTo: 'graveyard', restTo: 'deckBottom', ordered: true }] }] })],
[/^このクリーチャーがバトルに負けた時、相手クリーチャーを持ち主のマナゾーンに置く$/,
  () => ({ abilities: [{ when: 'onBattleLose', effects: [{ type: 'toMana', target: { owner: 'opponent', zone: 'battle', count: 1, ref: 'event' } }] }] })],
[/^このクリーチャーが攻撃する時、可能なら相手プレイヤーを攻撃する$/,
  () => statics({ type: 'grantKeyword', keywords: { attackPlayersIfAble: true }, appliesTo: { owner: 'self', onlySelf: true } })],
[/^このクリーチャーは、可能なら毎ターン相手プレイヤーを攻撃する$/,
  () => statics({ type: 'grantKeyword', keywords: { mustAttack: true, attackPlayersIfAble: true }, appliesTo: { owner: 'self', onlySelf: true } })],
[/^このクリーチャーが出た時、相手のクリーチャーの数と同じ枚数、自分の山札の上からカードを表向きにしてもよい。その中から、コスト(\d+)以下のメタリカをすべてタップ状態で出し、残りを好きな順序で山札の下に置く$/,
  (m) => ({ abilities: [{ when: 'onSummon', optional: true, effects: [{ type: 'lookAtTop', count: 0, countOf: { who: 'opponent', zone: 'battle', filter: { cardType: 'creature' } }, pickCount: 99, pickAll: true, pickFilter: { race: 'メタリカ', maxCost: n(m[1]), cardType: 'creature' }, pickTo: 'battle', pickTapped: true, restTo: 'deckBottom', ordered: true }] }] })],
[/^このクリーチャーが出た時、多色ではないカードが出るまで、自分の山札の上からカードを表向きにする。表向きにしたカードをすべてマナゾーンに置く$/,
  () => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'revealUntil', filter: { not: { multicolor: true } }, count: 1, to: 'mana', restTo: 'mana' }] }] })],
[/^このクリーチャーが出た時または攻撃する時、数字を1つ言う。次の自分のターンのはじめまで、相手はその数字と同じコストを持つ呪文を唱えられず、同じコストを持つ相手のクリーチャーは攻撃もブロックもできない$/,
  () => {
    const effects: EffectDef[] = [{ type: 'chooseNumber', min: 1 },
      { type: 'turnStatic', static: { type: 'cannotCast', who: 'opponent', filter: { costIsChosenNumber: true } }, untilNextTurn: true },
      { type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotAttack: true, cannotBlock: true }, appliesTo: { owner: 'opponent', filter: { costIsChosenNumber: true } } }, untilNextTurn: true }];
    return { abilities: [{ when: 'onSummon', effects }, { when: 'onAttack', effects }] };
  }],
[/^このクリーチャーが破壊される時、墓地に置くかわりに、表向きのまま新しいシールドとしてシールドゾーンに置く$/,
  () => ({ replacements: [{ event: 'destroyed', subject: 'self', instead: 'toShield', faceUp: true }] })],
[/^このタマシードが出た時、または各ターンはじめて自分の呪文または他のタマシードを使った時、相手のクリーチャーを1体選ぶ。次の自分のターンのはじめまで、そのクリーチャーは攻撃もブロックもできない$/,
  () => {
    const effects: EffectDef[] = [{ type: 'grantKeyword', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, keywords: { cannotAttack: true, cannotBlock: true }, untilNextTurn: true }];
    return { abilities: [{ when: 'onSummon', effects },
      { when: 'onPlay', who: 'self', oncePerTurn: true, filter: { anyOf: [{ cardType: 'spell' }, { typeLabelIncludes: 'タマシード' }], excludeSelf: true }, effects }] };
  }],
[/^GR召喚する。その後、相手のクリーチャーを1体選んでもよい。そのGRクリーチャーと、選んだ相手のクリーチャーをバトルさせる$/,
  () => SPELL([{ type: 'grSummon', count: 1 }, { type: 'fight', fighter: 'chosen', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } }])],
[/^GR召喚する。その後、そのクリーチャー以下のパワーを持つクリーチャーを1体選び、持ち主の手札に戻してもよい$/,
  () => SPELL([{ type: 'grSummon', count: 1 }, { type: 'bounce', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' }, maxPowerOfChosen: true } }])],
[/^(このクリーチャーが攻撃する時、自分の手札を1枚捨てる)。それができなければ、このクリーチャーを破壊する$/,
  (m, kind) => {
    const r = sub(`${m[1]}。`, kind);
    return r?.abilities.length ? { abilities: r.abilities.map((a) => ({ ...a, effects: [...a.effects, { type: 'conditional', condition: { type: 'didNot' }, then: [{ type: 'selfAction', action: 'destroy' }] } as EffectDef] })) } : null;
  }],
[/^バトルゾーンと墓地にある自分のマフィ・ギャングはすべて、種族に魔導具を追加する$/,
  () => statics({ type: 'addRace', race: '魔導具', ofRace: 'マフィ・ギャング', alsoGrave: true })],
[/^バトルゾーンに自分のGRクリーチャーが(\d+)体以上あれば、相手は自身のターンのはじめに、クリーチャーを(\d+)体までしかアンタップできない$/,
  (m) => statics({ type: 'creatureUntapLimit', who: 'opponent', max: n(m[2]), condition: count('self', 'battle', n(m[1]), { typeLabelIncludes: 'GR' }) })],
[/^各ターン、自分が最初のクリーチャーを召喚した時、そのターン、このクリーチャーのパワーを\+(\d+)し、「W・ブレイカー」を与える$/,
  (m) => {
    const condition: Condition = { type: 'and', conditions: [{ type: 'turnTally', what: 'summons', who: 'self', min: 1 }, { type: 'not', condition: { type: 'turnTally', what: 'summons', who: 'self', min: 2 } }] };
    const effects: EffectDef[] = [{ type: 'powerMod', target: 'self', amount: n(m[1]) }, { type: 'grantKeyword', target: 'self', keywords: { breaker: 2 } }];
    return { abilities: [{ when: 'onSummon', condition, effects }, { when: 'onOtherSummon', who: 'self', condition, effects }] };
  }],
[/^(このクリーチャーが出た時、カードを1枚引く。その後、相手のクリーチャーを1体選び、持ち主の手札に戻す)。次の自分のターンのはじめまで、こうして相手の手札に戻したカードと同じ名前のクリーチャーを、相手は出せない$/,
  (m, kind) => {
    const r = sub(`${m[1]}。`, kind);
    return r?.abilities.length ? { abilities: r.abilities.map((a) => ({ ...a, effects: [...a.effects, { type: 'turnStatic', static: { type: 'cannotEnter', who: 'opponent', filter: { cardType: 'creature', sameNameAsChosen: true } }, untilNextTurn: true } as EffectDef] })) } : null;
  }],
[/^自分の「ブロッカー」を持つクリーチャーの、攻撃できない能力を無効にする$/,
  () => statics({ type: 'ignoreAttackLocks', strip: ['cannotAttack', 'cannotAttackPlayers'], needsBlocker: true, appliesTo: { owner: 'self' } })],
[/^自分のクリーチャーが持つ、攻撃できない能力を無効にする$/,
  () => statics({ type: 'ignoreAttackLocks', strip: ['cannotAttack', 'cannotAttackPlayers'], appliesTo: { owner: 'self' } })],
[/^鬼タイム[:：]自分と相手のシールドの数が合計(\d+)つ以下なら、真上の能力を無視する$/,
  (m) => statics({ type: 'ignoreAttackLocks', strip: ['cannotAttack'], appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'compare', left: { who: 'any', zone: 'shield' }, op: '<=', right: n(m[1]) } })],
[/^シビルカウント3:自分の光のクリーチャーまたは光のタマシードが合計3つ以上あれば、自分の「ブロッカー」を持つクリーチャーは、そのクリーチャーが持つ相手プレイヤーを攻撃できない能力を無視する。また、それらのクリーチャーのパワーを\+(\d+)し、「パワード・ブレイカー」を与える$/,
  (m) => {
    const condition = count('self', 'battle', 3, { anyOf: [{ civilization: 'light', cardType: 'creature' }, { civilization: 'light', typeLabelIncludes: 'タマシード' }] });
    const appliesTo = { owner: 'self' as const, filter: { hasKeyword: 'blocker' as const } };
    return statics(
      { type: 'ignoreAttackLocks', strip: ['cannotAttackPlayers'], needsBlocker: true, appliesTo: { owner: 'self' }, condition },
      { type: 'powerMod', amount: n(m[1]), appliesTo, condition },
      { type: 'grantKeyword', keywords: { poweredBreaker: true }, appliesTo, condition });
  }],
[/^自分のクリーチャーがバトルする時、そのバトル中、そのクリーチャーのパワーを2倍にする$/,
  () => statics({ type: 'powerMod', amount: 0, double: true, battleOnly: true, appliesTo: { owner: 'self' } })],
[/^このカードがシールドゾーンに表向きであれば、自分は、裁きの紋章を唱えられなくする効果を無視する$/,
  () => statics({ type: 'ignoreCastLocks', filter: { race: '裁きの紋章' } })],
[/^自分のクリーチャーが攻撃する時、このカードが自分のシールドゾーンで表向きなら、光のコスト(\d+)以下のクリーチャーを1体、自分の手札から出してもよい。そうしなければ、カードを1枚引く$/,
  (m) => ({ abilities: [{ when: 'onOtherAttack', who: 'self', effects: [{ type: 'optional', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { cardType: 'creature', civilization: 'light', maxCost: n(m[1]) } }, to: 'battle' }], otherwise: [{ type: 'draw', count: 1 }] }] }] })],
[/^自分のターン中、呪文またはタマシードを自分の山札の上から使ってもよい$/,
  () => statics({ type: 'summonFromZone', zone: 'deck', filter: { anyOf: [{ cardType: 'spell' }, { typeLabelIncludes: 'タマシード' }] }, condition: { type: 'not', condition: { type: 'opponentTurn' } } })],
[/^自分のマナゾーンのカードをタップして呪文を唱える時、そのうちの好きな枚数のカードの、マナの数字を2にしてもよい$/,
  () => statics({ type: 'manaNumber', amount: 2, spellOnly: true })],
[/^自分の手札から呪文を唱えた時、このクリーチャーを破壊してもよい。そうしたら、その呪文をもう一度、墓地からコストを支払わずに唱える$/,
  () => ({ abilities: [{ when: 'onSpellCast', who: 'self', castFrom: 'hand', effects: [{ type: 'optional', effects: [
    { type: 'selfAction', action: 'destroy' },
    { type: 'playFree', as: 'spell', target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'event', anyZone: true } }] }] }] })],
[/^自分はGR召喚できない$/, () => statics({ type: 'cannotEnter', who: 'self', filter: { typeLabelIncludes: 'GR' } })],
[/^呪文またはタマシードを1枚、自分の墓地から選ぶ。このターン中、そのカードを使ってもよい$/,
  () => SPELL([
    { type: 'choose', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { anyOf: [{ cardType: 'spell' }, { typeLabelIncludes: 'タマシード' }] } } },
    { type: 'turnStatic', static: { type: 'summonFromZone', zone: 'graveyard', chosenOnly: true } }])],
[/^相手がカードを引く時、それがそのターンに相手が引く1枚目でなければ、相手はそれを手札に加えるかわりにマナゾーンに置く$/,
  () => statics({ type: 'drawSecondToMana' })],
[/^相手のクリーチャーの、カードに書かれた一番大きいパワーを、このクリーチャーのパワーに追加する$/,
  () => statics({ type: 'powerMod', addFoeMaxPrinted: true, amount: 0, appliesTo: { owner: 'self', onlySelf: true } })],
[/^相手は、自身のターンにクリーチャーを召喚するか呪文を唱えたら、そのターンの間、召喚も唱えることもできない$/,
  () => statics({ type: 'playLimit', who: 'opponent', what: 'play', max: 1, ownTurnOnly: true })],
[/^相手は、自身のターン中、召喚以外の方法でクリーチャーを出せない$/,
  () => statics({ type: 'cannotEnter', who: 'opponent', filter: { cardType: 'creature' }, exceptSummon: true, ownTurnOnly: true })],
[/^多色ではない呪文の効果、または、多色ではないクリーチャーの能力によって、相手がクリーチャーを選ぶ時、このクリーチャーは選べない$/,
  () => statics({ type: 'grantKeyword', keywords: { untargetableByMono: true }, appliesTo: { owner: 'self', onlySelf: true } })],
[/^この呪文を唱えた後、墓地に置くかわりにタップしてマナゾーンに置く$/, () => ({ keywords: { chargerTapped: true } })],
[/^このクリーチャーが(?:バトルゾーンに)?出た時、その\{OL\}能力を(\d+)回以上使った場合、このターンの後にもう一度自分のターンを行う$/,
  (m) => ({ abilities: [{ when: 'onBuzzRenda', condition: { type: 'olCrossed', n: n(m[1]) }, effects: [{ type: 'extraTurn' }] }] })],
[/^このクリーチャーの\[OL\]能力を使った時、それがこのターン中(\d+)回目なら、コストの合計が(\d+)以下になるよう、呪文を2枚まで自分の手札から選び、コストを支払わずに唱えてもよい$/,
  (m) => ({ abilities: [{ when: 'onBuzzRenda', condition: { type: 'olCrossed', n: n(m[1]) }, effects: [{ type: 'playFree', as: 'spell', target: { owner: 'self', zone: 'hand', count: 2, upTo: true, maxTotalCost: n(m[2]), filter: { cardType: 'spell' } } }] }] })],
[/^このクリーチャーを召喚する時、自分のシールドを1つ手札に加えてもよい。そうしたら、このクリーチャーの召喚コストを(\d+)少なくする。ただし、その「S・トリガー」は使えない$/,
  (m) => ({ altPlays: [{ name: 'シールドを手札に加えて召喚', reduce: n(m[1]), condition: count('self', 'shield', 1), payFirst: [{ type: 'shieldToHand', target: { owner: 'self', zone: 'shield', count: 1 } }] }] })],
[/^無月の大罪(\d+)$/,
  (m) => ({ altPlays: [{ name: `無月の大罪${m[1]}`, reduce: n(m[1]), payFirst: [{ type: 'atTurnEnd', effects: [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }] }] }] })],
[/^このターンに使った自分の呪文またはタマシード1枚につき、このクリーチャーの召喚コストを(\d+)少なくする。ただしコストは0以下にはならない$/,
  (m) => ({ selfCost: { amount: n(m[1]), per: { who: 'self', zone: 'battle', playedThisTurn: true, filter: { anyOf: [{ cardType: 'spell' }, { typeLabelIncludes: 'タマシード' }] } }, unit: 1, min: 1 } })],
[/^自分の光または闇のクリーチャーが破壊された時、それがこのターン破壊された自分の1体目のクリーチャーなら、自分のシールドを1つ墓地に置いてもよい。そうしたら、そのクリーチャーを墓地からバトルゾーンに出す$/,
  () => {
    const filter: CardFilter = { anyOf: [{ civilization: 'light' }, { civilization: 'darkness' }], firstDestroyedOfTurn: true };
    const revive = (target: TargetSpec): EffectDef[] => [{ type: 'optional', effects: [{ type: 'toGraveyard', target: { owner: 'self', zone: 'shield', count: 1 } }, { type: 'move', target, to: 'battle' }] }];
    return { abilities: [
      { when: 'onOtherDestroyed', who: 'self', filter, effects: revive({ owner: 'self', zone: 'graveyard', count: 1, ref: 'event' }) },
      // このクリーチャー自身が破壊された時
      { when: 'onDestroyed', condition: { type: 'selfMatches', filter }, effects: revive({ owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } }) }] };
  }],
];

let everyLine: typeof LINES | undefined;
/** all: ふつうに読めなかった行（LINES も使う） */
export function officialLineDef(key: string, kind: Kind, all: boolean): LineDef | undefined {
  const restB = manualI(key) ?? manualG(key) ?? manualH(key) ?? hardF(key) ?? lastD(key) ?? lastE(key) ?? restE(key) ?? REST_D[key] ?? REST_B[key];
  if (restB) return typeof restB === 'function' ? restB() : restB;
  for (const [re, build] of all ? (everyLine ??= [...FIRST_LINES, ...LINES]) : FIRST_LINES) {
    const m = key.match(re);
    const def = m && build(m, kind);
    if (def) return def;
  }
  return undefined;
}
