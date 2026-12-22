// 公式カード検索で見つかった「まだ読めない言い回し」を足す場所。
// FIXES・FIRST_LINES 以外は、ふつうの読み方で読めない行だけに使う（parseAbilityText）。
// REWRITES：読める言い回しに言い換える（いちばん多くのカードに効く） / SENTENCES：効果の1文 / LINES：1つの能力の文
// 照合する文は normalizeText の後の形（空白・カッコの補足なし、半角）。
import { parseAbilityText, parseMark, parseSubject } from './textParser';
import type { LineDef } from './lineDefs';
import type { CardFilter, Condition, EffectDef, MoveDest, Quantity, StaticAbility, TargetSpec, TriggeredAbility } from './types';

type Kind = 'creature' | 'spell' | 'other';
type M = RegExpMatchArray;
type ZoneWord = keyof typeof ZONE;
const ZONE = { 墓地: 'graveyard', マナゾーン: 'mana', 手札: 'hand' } as const;
const n = Number;

/** 種族などに読み違えやすい言い回しの言い換え。いつもかける */
const FIXES: [RegExp, string][] = [
  [/\{k\}\s*/g, ''],
  // 公式の文字データの乱れ（アイコンの文字が残っているもの、誤字）
  [/^oS(?=[ァ-ヶ「])/, '{S}'],
  [/^k(?=クリーチャー)/, ''],
  [/1体を選び/g, '1体選び'],
  [/\s*\*\*(?=Dスイッチ[:：])/g, '\n'],
  [/マナドライブ(\d+)[:：]このクリーチャーが出た時、自分のマナゾーンのカードが\1枚以上で(光|水|闇|火|自然)文明があれば、このクリーチャーを破壊してもよい。そうしたら、このクリーチャーの\[d\]能力を使う。[\s\S]*?\[d\]\s*/g, 'このクリーチャーが出た時、自分のマナゾーンにカードが$1枚以上あり、$2文明があれば、このクリーチャーを破壊してもよい。そうしたら、'],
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
  [/プレイヤーを1人選ぶ。そのプレイヤーはカードを(\d+)枚引き、自身の手札を(\d+)枚選んで捨てる/g, 'プレイヤー1人はカードを$1枚引き、手札を$2枚選んで捨てる'],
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
const CONDITIONS: [RegExp, (m: M) => Condition | null][] = [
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
  [/^このターンの攻撃中、そのクリーチャーのパワーは\+(\d+)される$/, (m) => [{ type: 'powerMod', target: CHOSEN, amount: n(m[1]) }]],
  [/^自分の山札からカードを1枚さがして表向きにし、自分のマナゾーンに置く$/, () => [{ type: 'lookAtTop', count: 99, pickCount: 1, pickTo: 'mana', restTo: 'shuffle' }]],
  [/^このクリーチャーと相手のクリーチャー(?:を)?1体を?バトルさせる$/, () => [{ type: 'fight', target: FOE }]],
  [/^(?:その)?選んだクリーチャーとこのクリーチャーをバトルさせる$/, () => [{ type: 'fight', target: CHOSEN }]],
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
  [/^次の相手のターン、?相手はクリーチャーを(\d+)体しか出せない$/, (m) => [{ type: 'turnStatic', static: { type: 'playLimit', who: 'opponent', what: 'creature', max: n(m[1]) }, untilNextTurn: true, onlyOpponentTurn: true }]],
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
    /^プレイヤー1人はカードを(\d+)枚引き、手札を(\d+)枚選んで捨てる$/,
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
    /^次の自分のターンのはじめまで、そのシールドカードに「S・トリガー」を与える$/,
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

const LINES: LineRule[] = [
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
    /^(このクリーチャー|自分の[^。、]+?)が離れる時(または自分がゲームに負ける時)?、かわりに(?:カードを(\d+)枚自分の墓地から選び|自分の(墓地|マナゾーン)にあるカードを(\d+)枚)、(?:シャッフルして|好きな順序で)山札の下に置いてもよい$/,
    (m) => {
      const own = m[1] !== 'このクリーチャー';
      const filter = own ? np(m[1].slice(3)) : undefined;
      if (own && !filter) return null;
      const pay = { from: m[4] === 'マナゾーン' ? ('mana' as const) : ('graveyard' as const), count: n(m[3] ?? m[5]), to: 'deckBottom' as const };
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
  [/^誰も、クリーチャーで攻撃する以外の方法でゲームに勝たず、負けない$/, () => statics({ type: 'cannotLose', who: 'both', exceptAttack: true })],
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
  [/^(?:\{[^}]+\})?【[^】]+・ソウル】$/, () => ({ note: '目印（それ自体は効果のない）' })],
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
    /^自分のターンのはじめに、自分のマナゾーンに(光|水|闇|火|自然)文明があり、相手の手札または相手のシールドゾーンにカードが(\d+)枚以上あり、このターンに自分の《(.+?)》が出ていなければ、このクリーチャーを自分の手札または墓地から出してもよい$/,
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
];

/** all: ふつうに読めなかった行（LINES も使う） */
export function officialLineDef(key: string, kind: Kind, all: boolean): LineDef | undefined {
  for (const [re, build] of all ? [...FIRST_LINES, ...LINES] : FIRST_LINES) {
    const m = key.match(re);
    const def = m && build(m, kind);
    if (def) return def;
  }
  return undefined;
}
