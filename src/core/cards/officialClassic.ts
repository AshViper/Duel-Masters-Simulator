// 初期の商品（DM-01〜）の古い言い回し。ほかの読み方で読めない行だけに使う（textParser の parseAbilityText・findLineDef）。
// classicRewrite：今の言い回しに直す。照合先は normalizeText と officialRewrite の後の文
// classicLineDef：言い換えでは書けない文の定義。照合先は classicRewrite の後の文（文末の。なし）
import type { LineDef } from './lineDefs';
import type { Applies, CardFilter, Civilization, Condition, EffectDef, Keywords, ReplacementAbility, StaticAbility, TargetSpec, TriggeredAbility } from './types';

const C = '(?:光|水|闇|火|自然)';
const CIVS = `${C}(?:(?:と|または|か|・|、)${C})*`;
const GRANT = '((?:「[^「」]+」と?)+)';

const RULES: [RegExp, string][] = [
  [/とき/g, '時'],
  [/(?<=[てで])よい/g, 'もよい'],
  [/ブレーカー/g, 'ブレイカー'],
  [/そのあと/g, 'その後'],
  [/そうした(?:なら|場合)、/g, 'そうしたら、'],
  [/タップされている/g, 'タップしている'],
  [/(?:相手がブロックする前に|たとえ召喚酔いであったり)、/g, ''],
  [/自分の次のターンが始まるまで/g, '次の自分のターンのはじめまで'],
  [/このターンが終わるまで/g, 'このターン'],
  [/一番上の?カード/g, '上から1枚'],
  [/山札の1番上に/g, '山札の一番上に'],
  // 「バトルゾーンにある間」は書かなくても同じ
  [/^このクリーチャーがバトルゾーンにある間に?、/, ''],
  [/^バトルゾーンにある間、/, ''],
  [/バトルゾーンにある、?(?!間)/g, ''],
  [/^、/, ''],
  [/(?:バトルゾーンに)?(?:他に)?自分のクリーチャーが?(?:他に)?(\d+)体以上(?:出ている|ある)なら、/g, '自分の他のクリーチャーが$1体以上あれば、'],
  [/バトルゾーンに自分のクリーチャーが他に(\d+)体以上(?:出ている|ある)なら、/g, '自分の他のクリーチャーが$1体以上あれば、'],
  [/バトルゾーンに(?:他に自分のクリーチャーが|自分のクリーチャーが他に)なければ、/g, '自分の他のクリーチャーがなければ、'],
  [/バトルゾーンに自分のクリーチャーが1体以上あれば、その中から/g, '自分のクリーチャーを'],
  [/バトルゾーンに(自分の[^、。]+?)が(?:ある間|あれば|いれば)、/g, '$1があれば、'],
  [new RegExp(`自分のマナゾーンの?(?:にある)?カードがすべて(${C})(?:のカード)?で(?:ある間|あれば)、`, 'g'), '自分のマナゾーンに$1以外のカードがなければ、'],
  // 数え方・並べ方
  [/クリーチャーすべてを、?/g, 'クリーチャーをすべて、'],
  [/クリーチャーをすべて、(?=破壊|タップ)/g, 'クリーチャーをすべて'],
  [/各プレイヤーは、?(?=パワー\d+(?:以下)?のクリーチャーを)/g, ''],
  [/各プレイヤーは、?(?:自分|自身)の/g, '各プレイヤーは自身の'],
  [/(\d+(?:体|枚))ずつ選び/g, '$1選び'],
  [/すべての([ァ-ヶー・]+)[とまたは]+([ァ-ヶー・]+?)(?:・クリーチャー)?の(?=パワー)/g, '$1または$2すべての'],
  [/^すべての([ァ-ヶー・]+)(?=は|のパワー)/, '$1すべて'],
  [new RegExp(`(${C})と(${C})のクリーチャー`, 'g'), '$1または$2のクリーチャー'],
  // 破壊・捨てる
  [/バトルゾーンから(?:自分の)?墓地に置かれる時、(?=墓地に置くかわりに)/g, '破壊される時、'],
  [/バトルゾーンから(?:自分の)?墓地に置かれ(?:た|る)(?:時|たびに)/g, '破壊された時'],
  [/他のクリーチャーがバトルゾーンに置かれるたびに/g, '他のクリーチャーが出た時'],
  [new RegExp(`その${C}のクリーチャー`, 'g'), 'そのクリーチャー'],
  [/相手の手札が1枚以上あれば、その中から1枚見ないで選び、相手は、?それを/g, '相手の手札から1枚見ないで選び、'],
  [/相手の手札(?:から(?:カードを)?|を)(\d+)枚見ないで選び、(?:相手は、?それを)?持ち主の墓地に置く/g, '相手の手札を$1枚見ないで選び、捨てさせる'],
  [/。(?:相手の手札(?:の枚数)?がそれ以下の場合(?:には|は)|\d(?:枚|体)しかない場合は)、[^。]+/g, ''],
  [/相手は(?:自身の手札をすべて|手札すべてを)、?持ち主の墓地に置く/g, '相手は自身の手札をすべて捨てる'],
  [/相手の手札が1枚以上あれば、相手はその中から/g, '相手は自身の手札から'],
  [/相手は自身の手札から(\d+)枚選んで持ち主の墓地に置く/g, '相手は自身の手札を$1枚選んで捨てる'],
  [/相手の手札を見て、その中から1枚選ぶ。相手はそれを持ち主の墓地に置く/g, '相手の手札を見て1枚選び、捨てさせる'],
  [/相手はバトルゾーンから自身の/g, '相手は自身の'],
  [/クリーチャーを(\d+)体選び、(?:持ち主の|自分の|自身の|それぞれの)?墓地に置く/g, 'クリーチャーを$1体選び、破壊する'],
  [/クリーチャーを(\d+)体選び、(?:持ち主の|自分の|自身の)?墓地に置いてもよい/g, 'クリーチャーを$1体選び、破壊してもよい'],
  [/クリーチャー(\d+)体を(?:自分の|持ち主の)?墓地に置く/g, 'クリーチャーを$1体破壊する'],
  [/クリーチャーをすべて、(?:それぞれの|持ち主の|自身の)?墓地に置く/g, 'クリーチャーをすべて破壊する'],
  [/このクリーチャーを(?:自分の|持ち主の)?墓地に置く/g, 'このクリーチャーを破壊する'],
  [/それぞれの(?=(?:墓地|手札)に)/g, ''],
  // シールド
  [/。?その後、?(?:それ|これ|(?:その)?シールド)を元(?:の場所)?に戻す/g, ''],
  [/^(相手のシールドを)1枚選んで見る。これをあと2回まで行ってもよい/, '$13つまで選び、見る'],
  [/相手のシールドを(\d+)枚(?:選んで)?見/g, '相手のシールドを$1つ選び、見'],
  [/自分のシールドが1つ以上なら、(?:その中から)?(?:裏向きのまま1枚|1枚を裏向きのまま)選び/g, '自分のシールドを1つ選び'],
  [/相手のシールドが1つ以上なら、その中から1枚をブレイクする/g, '相手のシールドを1つブレイクする'],
  [/自分のシールドから好きな数を裏向きのまま選び、(?:表向きにして)?/g, '自分のシールドを好きな数選び、'],
  [/自分のシールドを(\d+)枚裏向きのまま選び/g, '自分のシールドを$1つ選び'],
  [/自分の手札からカードを1枚選び、裏向きにして(?:自分の)?シールドに加え(?=て)/g, '自分の手札を1枚シールド化し'],
  [/破壊された時、自分のマナゾーンに置く/g, '破壊された時、このクリーチャーをマナゾーンに置く'],
  [/破壊された時、裏向きにして自分のシールドに加える/g, '破壊された時、このクリーチャーをシールド化する'],
  [/を、?(?:裏向きのまま)?自分のシールドに加える/g, 'をシールド化する'],
  [/を、?(?:裏向きのまま)?自分のシールドに加えてもよい/g, 'をシールド化してもよい'],
  [/(選び、)自分の(?=手札に加え|マナゾーンに置|墓地に置)/g, '$1'],
  [/相手にシールドが1枚もなければ/g, '相手のシールドが1つもなければ'],
  // マナ
  [/自分の山札の上から1枚を(\d+)枚、?表に(?:して|し)、?(?:自分の)?マナゾーンに/g, '自分の山札の上から$1枚をマナゾーンに'],
  [/自分の山札の上から(\d+)枚を、?表に(?:して|し)、?(?:自分の)?マナゾーンに/g, '自分の山札の上から$1枚をマナゾーンに'],
  [/自分の山札からカードを1枚さがして表にし、自分のマナゾーンに置く/g, '自分の山札を見る。その中からカードを1枚選び、マナゾーンに置く'],
  [/自分のマナゾーンにカードが1枚以上あれば、その中から1枚選び/g, '自分のマナゾーンから1枚選び'],
  [/(マナゾーン|墓地)から(\d+枚(?:まで)?)選び/g, '$1からカードを$2選び'],
  [/自分の(マナゾーン|墓地)から([^。、]*?(?:クリーチャー|カード|呪文))を?(\d+(?:体|枚)(?:まで)?)選び、(?:自分の)?(手札|マナゾーン)に/g, '$2を$3、自分の$1から$4に'],
  [/自分の墓地にあるすべての([ァ-ヶー・]+)と([ァ-ヶー・]+)を自分の手札に/g, '自分の墓地にある$1または$2をすべて、手札に'],
  // コスト
  [/自分の([^。、]*?)を(?:召喚する|唱える)時、支払うコストは(\d+)少なくなる。ただし、コストが1の時は少なくならない/g, '自分の$1のコストを$2少なくする。ただし、コストは0以下にならない'],
  [/自分の([^。、]*?)を(?:召喚する|唱える)時、支払うコストは(\d+)少なくなる。ただし、コストが1以下になることはない/g, '自分の$1のコストを$2少なくする。ただし、コストは1以下にならない'],
  [/自分の呪文のコストを/g, '自分の呪文を唱えるコストを'],
  [/(自分の[^。、]*?)のコストを(?=\d+少なくする)/g, '$1の召喚コストを'],
  // カードを引く
  [/相手のクリーチャーと同じ枚数のカードを引/g, '相手のクリーチャー1体につき、カードを1枚引'],
  // パワー・能力を与える
  [/パワーは(?:それぞれ)?\+(\d+)される/g, 'パワーを+$1する'],
  [/パワーは(?:それぞれ)?\+(\d+)され、(?=「)/g, 'パワーを+$1し、'],
  [new RegExp(`(パワーを\\+\\d+し、)${GRANT}を得る`, 'g'), '$1$2を与える'],
  [new RegExp(`クリーチャーはすべて${GRANT}を得る`, 'g'), 'クリーチャーすべてに$1を与える'],
  [new RegExp(`([^。、]+?)は(?:それぞれ)?${GRANT}を得る`, 'g'), '$1に$2を与える'],
  [/このターンの攻撃中、(自分のクリーチャーすべて|そのクリーチャー)のパワーを\+(\d+)する/g, 'このターン、$1に「パワーアタッカー+$2」を与える'],
  [/このターンの攻撃中、自分のクリーチャーすべてのパワーを、(自分のマナゾーンにある[^。、]+?につき)\+(\d+)する/g, '$1、このターン、自分のクリーチャーすべてに「パワーアタッカー+$2」を与える'],
  [/攻撃中、(このクリーチャー|自分の他の[^。、]*?クリーチャー)のパワーを\+(\d+)する/g, '$1に「パワーアタッカー+$2」を与える'],
  // 攻撃
  [/このクリーチャーは、?(?:毎ターン攻撃しなければならない|攻撃可能であれば、必ず攻撃しなければならない)/g, 'このクリーチャーは可能なら毎ターン攻撃する'],
  [/相手の次のターンに、相手の攻撃できるクリーチャーはすべて、攻撃しなければならない/g, '次の相手のターン、相手のクリーチャーはすべて、可能なら攻撃する'],
  [/終わりに、これをアンタップする/g, '終わりに、このクリーチャーをアンタップする'],
  // 「かわりに」の後に手札から捨てる（《ギガスタンド》）
  [/破壊された時、自分の手札からカードを1枚選んで墓地に置いてもよい。その場合、このクリーチャーを破壊するかわりに手札に戻す/g, '破壊された時、自分の手札を1枚捨ててもよい。そうしたら、このクリーチャーを墓地から手札に戻す'],
  // ── DM-06〜 ──
  [/^ターンの終わりに、/, '各ターンの終わりに、'],
  [/([ァ-ヶー・]+)の数と同じ枚数のカードを引/g, '$11体につき、カードを1枚引'],
  [/バトルゾーンから(?:自分の)?墓地に置かれた場合、/g, '破壊された時、'],
  [/シールドをブレイクした時、相手はそのシールドを持ち主の墓地に置く/g, 'シールドをブレイクする時、相手はそのシールドを手札に加えるかわりに墓地に置く'],
  [/自分の山札のカードを上から(\d+)枚まで、自分のシールドに加える/g, '自分の山札の上から$1枚までをシールド化する'],
  [/相手のシールドを裏向きのまま(\d+)枚まで選び、表に(?:し|向きにし)て持ち主の墓地に置く/g, '相手のシールドを$1つまで選び、墓地に置く'],
  [/ブロックされる時/g, 'ブロックされた時'],
  [/^このターン、自分のクリーチャーの(?=パワーを)/, 'このターン、自分のクリーチャーすべての'],
  [/自分のターンが終わる時、/g, '自分のターンの終わりに、'],
  [/(自分のターンの終わりに、)(?:自分の)?クリーチャーがこのクリーチャーだけであれば、(?:自分の墓地に置く|破壊する)/g, '$1自分の他のクリーチャーがなければ、このクリーチャーを破壊する'],
  [/(自分のターンの終わりに、)このクリーチャーが(?:あれば|いれば)、(?:自分の)?手札に戻す/g, '$1このクリーチャーを手札に戻す'],
  [/各プレイヤーは自身の手札をすべて、?墓地に置く/g, '各プレイヤーは自身の手札をすべて捨てる'],
  [/^(自分のクリーチャーを好きな数選び、)墓地に置く。その後、そのクリーチャー1体につき(\d+)枚カードを引く/, '$1破壊する。その後、こうして破壊したクリーチャー1体につき、カードを$2枚引く'],
  [/^クルー・ブレイカー[:：]([ァ-ヶー・]+)$/, 'このクリーチャーは、自分の他の$11体につき、シールドをさらに1枚ブレイクする'],
  [/手札を見て、その中から([^。、]+?)をすべて選び出し、持ち主の墓地に置く/g, '手札を見て、その中から$1をすべて選び、捨てさせる'],
  [/相手のシールドが自分のより多い場合/g, '相手のシールドが自分のシールドより多ければ'],
  [new RegExp(`(?:バトルゾーンに)?自分の(${C})のクリーチャーが他に1体もなければ、`, 'g'), '自分の他の$1のクリーチャーがなければ、'],
  [new RegExp(`(?:バトルゾーンに)?自分の(${C})のクリーチャーが他に1体以上あれば、`, 'g'), '自分の他の$1のクリーチャーがあれば、'],
  // ── DM-07〜 ──
  [/^自分のターンのはじめにカードを1枚引く時、もう1枚余分に引いてもよい/, '自分のターンのはじめに、カードを1枚引いてもよい'],
  [new RegExp(`^(このターン、自分の${C}の?クリーチャーは)(?:すべて、)?次の能力を得る。「このクリーチャーは(.+?)」$`), '$1$2'],
  [/自分のシールドが1枚ブレイクされる時、かわりにこのクリーチャーを(?:自分の)?(?:墓地に置い|破壊し)てもよい/, '自分のシールドがブレイクされる時、かわりにこのクリーチャーを破壊してもよい'],
  [/^(相手のクリーチャーを、パワーの合計が\d+以下になるように好きな数)選ぶ。相手はそれを(?:持ち主の)?墓地に置く/, '$1選び、破壊する'],
  [/自分の手札から(\d+)枚まで選び、/g, '自分の手札を$1枚まで選び、'],
  [/^攻撃を受けた時、このクリーチャーはこのターン(「[^「」]+」)を得る/, 'このクリーチャーが攻撃された時、このターン、このクリーチャーに$1を与える'],
  [/(\d+)体につき(\d+)枚、カードを引/g, '$1体につき、カードを$2枚引'],
  [/このターンそのクリーチャーは/g, 'このターン、そのクリーチャーは'],
  [/他のクリーチャーがバトルゾーンに置かれた場合、(?:そのターンが終わるまで|このターン)、/g, '他のクリーチャーが出た時、このターン、'],
  [/自分の手札(?:から|を)1枚選び、裏向きにして(?:自分の)?シールドに加える/g, '自分の手札を1枚シールド化する'],
  [/自分の山札の上から(\d+)枚を見る。その中から1枚選んで(?:自分の)?手札に加え、他の\d+枚を好きな順で(?:自分の)?山札の一番下に戻す/g, '自分の山札の上から$1枚を見る。その中から1枚を手札に加え、残りを好きな順序で山札の下に置く'],
  // ── DM-10〜 ──
  [/^(自分の[^。、]+?)を(?:バトルゾーンに)?出した時、/, '$1が出た時、'],
  [/体バトルゾーンから選び/g, '体選び'],
  [/(?:そのターン|このターン)の終わりまで/g, 'このターン'],
  [/タップされてい(?=て|た|れば)/g, 'タップしてい'],
  [/自分の山札の上から1枚を裏向きのまま自分のシールドに加え、/g, '自分の山札の上から1枚をシールド化する。'],
  [/自分の次のターンのはじめまで/g, '次の自分のターンのはじめまで'],
  [/マナゾーンでタップしているカード/g, 'マナゾーンにあるタップしているカード'],
  [/自分と相手のシールドゾーンにあるカード/g, 'シールドゾーンにあるカード'],
  [/破壊される時、墓地に置くかわりに(?:自分の)?山札に(?:戻す|加える)。その後、山札をシャッフルする/, '破壊される時、墓地に置くかわりに山札に加えてシャッフルする'],
  [/このクリーチャーは、相手のシールドを(\d+)[枚つ]ブレイクする/, '相手のシールドを$1つブレイクする'],
  [/^このクリーチャーがタップしている間、/, 'このクリーチャーがタップしていれば、'],
  [/^相手のターン中、このクリーチャーがタップしてい(?:れば|たら)、相手のクリーチャーはすべて、可能なら攻撃する/, 'このクリーチャーがタップしていれば、相手のクリーチャーは可能なら毎ターン攻撃する'],
  [/^攻撃中、このクリーチャーのパワーを、(自分のマナゾーンにある[^。、]+?につき)\+(\d+)する/, '$1、このクリーチャーに「パワーアタッカー+$2」を与える'],
  [/バトルゾーンか、どちらかのプレイヤーのマナゾーンから/g, 'バトルゾーンまたはマナゾーンから'],
  [/^(自分のクリーチャー\d+体)は、このターン(「[^「」]+」)を得る/, 'このターン、$1に$2を与える'],
  [/^自分のクリーチャー(\d+)体のパワーは、このターン\+(\d+)される/, 'このターン、自分のクリーチャー$1体のパワーを+$2する'],
  [/「このクリーチャーは、?可能(?:なら|であれば)攻撃する」/g, '「このクリーチャーは可能なら毎ターン攻撃する」'],
  [/そのクリーチャーは、次の自分のターンのはじめまで「このクリーチャーは可能なら毎ターン攻撃する」を得る/, '次の自分のターンのはじめまで、そのクリーチャーは可能なら毎ターン攻撃する'],
  [/そのクリーチャーに、?次の自分のターンのはじめまで「このクリーチャーは可能なら毎ターン攻撃する」を与える/, '次の自分のターンのはじめまで、そのクリーチャーは可能なら毎ターン攻撃する'],
  [/相手は自身の攻撃できるクリーチャーを1体選ぶ。そのクリーチャーは、可能であれば(?:その|この)ターン攻撃する/, '相手は自身のクリーチャーを1体選ぶ。このターン、そのクリーチャーは可能なら攻撃する'],
  [/[、。]相手のシールドを1つ選び、見てから元の場所に戻す/, '。その後、相手のシールドを1つ見る'],
  [/^(このクリーチャーが(?:バトルゾーンに)?出た時、)相手のシールドを1つ選び、見て(?:それを元の場所に戻し)?、相手の手札を1枚見ないで選び、捨てさせる/, '$1相手のシールドを1つ見る。その後、相手の手札を1枚見ないで選び、捨てさせる'],
  [/自分の山札の上から1枚を(?:自分の)?マナゾーンに加え、その後さらにもう1枚をシールド化する/, '自分の山札の上から1枚をマナゾーンに置き、その後、自分の山札の上から1枚をシールド化する'],
  [/^相手のターン中、このクリーチャーが自分の手札から捨てられる時、/, '相手のターンにこのクリーチャーが手札から捨てられる時、'],
  // ── DM-11〜 ──
  [/相手は自身のクリーチャーを(\d+)体破壊する/g, '相手は自身のクリーチャーを$1体選んで破壊する'],
  [/相手の進化クリーチャーで(?:は)?ないクリーチャーを/g, '進化ではない相手のクリーチャーを'],
  [/持主の/g, '持ち主の'],
  // ── DM-18・19 ──
  [/^次の相手のターンに、相手のクリーチャーはすべて、可能であれば攻撃する/, '次の相手のターン、相手のクリーチャーはすべて、可能なら攻撃する'],
  [/^このターン、自分のクリーチャー1体は、?「パワーアタッカー\+(\d+)」と「W・ブレイカー」を得る/, 'このターン、自分のクリーチャー1体に「パワーアタッカー+$1」と「W・ブレイカー」を与える'],
  [/^このターン、自分のクリーチャーすべてのパワーは攻撃中\+(\d+)される/, 'このターン、自分のクリーチャーすべてに「パワーアタッカー+$1」を与える'],
  [/^このクリーチャーがタップしている時、自分の他の/, 'このクリーチャーがタップしていれば、自分の他の'],
  [/このクリーチャーの下にあるカードを1枚選んで墓地に置いてもよい/, 'このクリーチャーの下にあるカードを1枚選び、墓地に置いてもよい'],
  [/各プレイヤーは自身の、?ティラノ・ドレイク以外の種族のクリーチャーを1体選び/, '各プレイヤーは自身のティラノ・ドレイクではないクリーチャーを1体選び'],
  [/使うためにタップした自分のダイナモ1体につき1枚、シールドを余分にブレイクする/, '使うためにタップした自分のダイナモ1体につき1つ、シールドを追加でブレイクする'],
  [/^相手は、?火または自然のクリーチャーをバトルゾーンに出す時、そのクリーチャーをタップして置く/, '相手の火または自然のクリーチャーは、タップして出る'],
  [/^このクリーチャーが破壊された時、そのターン中、クリーチャーは攻撃できない/, 'このクリーチャーが破壊された時、このターン、クリーチャーは攻撃できない'],
  [/^バトルゾーン、またはいずれかのマナゾーンからカードを1枚選び/, 'バトルゾーンまたはマナゾーンからカードを1枚選び'],
  [/^このクリーチャーが攻撃する時、自分の他のクリーチャーはこのターン中、攻撃できない/, 'このクリーチャーが攻撃する時、このターン、自分の他のクリーチャーは攻撃できない'],
  [/^(このクリーチャーが出た時、自分の他のティラノ・ドレイク1体につき)1枚、相手は自身の手札を選び、捨てる/, '$1、相手は自身の手札を1枚選んで捨てる'],
  [/^このクリーチャーが攻撃したターン、自分の他のクリーチャーも、?可能であれば攻撃する/, 'このクリーチャーが攻撃する時、このターン、自分の他のクリーチャーは可能なら攻撃する'],
  [/^相手のターンにこのクリーチャーがタップしていれば、相手のクリーチャーはすべて、?可能であれば攻撃する/, '相手のターン中、このクリーチャーがタップしていれば、相手のクリーチャーは可能なら攻撃する'],
  [/^相手は、このクリーチャーがブレイクしたシールドの「S・トリガー」を使うことができない/, '誰も、このクリーチャーがブレイクしたシールドの「S・トリガー」を使うことはできない'],
  // ── DM-17 ──
  [/^S・バック-(光|水|闇|火|自然)/, 'S・バック:$1'],
  [/^このクロスギアはマナゾーンにタップして置かれる/, 'マナゾーンに置く時、このカードはタップして置く'],
  [/もクロスされていれば、そのクリーチャーのパワーは\+4000のかわりに\+12000される/, 'もクロスされていれば、そのクリーチャーのパワーを+4000のかわりに+12000する'],
  [/^これをクロスしたクリーチャーは「W・ブレイカー」を得、これをクロスしたクリーチャーより/, 'これをクロスしたクリーチャーは、「W・ブレイカー」を得、それより'],
  [/もクロスされていれば、そのクリーチャーはシールドをさらに2枚ブレイクする/, 'もクロスされていれば、そのクリーチャーはシールドをさらに2つブレイクする'],
  [/^自分のターンのはじめにアンタップする時、このクリーチャーはアンタップされない/, 'このクリーチャーは自分のターンのはじめにアンタップしない'],
  [/^バトルゾーンに他のクリーチャーが出た時/, '他のクリーチャーが出た時'],
  [/^(このクリーチャーが破壊された時)、?(《[^》]+》を1体、自分のマナゾーンから)バトルゾーンに置いてもよい/, '$1、$2出してもよい'],
  [/^自分の手札が1枚もない時、このクリーチャーに「スピードアタッカー」を与える/, '自分の手札が1枚もなければ、このクリーチャーは「スピードアタッカー」を得る'],
  // ── DM-15〜 ──
  [/^自分のクロスギアをジェネレートまたはクロスする時、支払うコストは1少なくなる。ただし、コストは1より少なくならない/, '自分のクロスギアをジェネレートしたりクロスするコストを1少なくする。ただしコストは0以下にならない'],
  [/^(これをクロスしたクリーチャーが攻撃する時、自分の山札の上から\d+枚を見)てもよい。そうしたら、その中から1枚を自分の手札に加え、他の\d+枚を好きな順番で自分の山札の一番下に戻す/, '$1る。その中から1枚を手札に加え、残りを好きな順序で山札の下に置く'],
  [/^このクリーチャーはタップしてバトルゾーンに置かれる/, 'このクリーチャーはタップして出る'],
  // ── DM-14〜 ──
  [/^自分のシールドが1枚もない時、/, '自分のシールドが1つもなければ、'],
  [/^相手クリーチャーはタップされた状態でバトルゾーンに出る/, '相手のクリーチャーはタップしてバトルゾーンに出る'],
  [/^このクリーチャーは、?タップされた状態でバトルゾーンに出る/, 'このクリーチャーはタップして出る'],
  [/^ターンのはじめにアンタップする時、このクリーチャーはアンタップしない/, '自分のターンのはじめに、このクリーチャーはアンタップしない'],
  [/^相手のクリーチャーが攻撃した時、/, '相手のクリーチャーが攻撃する時、'],
  [/^タップしている相手のクリーチャー/, '相手のタップしているクリーチャー'],
  [/^このクリーチャーが攻撃する時、パワーがこのクリーチャーより小さい相手のクリーチャーを/, 'このクリーチャーが攻撃する時、このクリーチャーよりパワーが小さい相手のクリーチャーを'],
  [/^バトルゾーンにクリーチャーが(\d+)体以上あれば、それら?をすべて破壊する/, 'バトルゾーンにクリーチャーが$1体以上あれば、クリーチャーをすべて破壊する'],
  [/^このターン、次に召喚するクリーチャー1体は支払うコストが(\d+)少なくなる。ただし、コストは1より少なくならない/, 'このターン、次に召喚する自分のクリーチャーのコストを$1少なくする'],
  // ── DM-13〜 ──
  [/^その後、その相手クリーチャーとバトルする[)）]/, ''],
  [/^種族に([ァ-ヶー]+)または([ァ-ヶー]+)とある自分のクリーチャーはすべて、タップされていないクリーチャーを攻撃できる/, '自分の$1または$2は「タップされていないクリーチャーを攻撃できる」'],
  [/^バトルゾーンにタップされていないクリーチャーが他に1体以上あれば/, 'バトルゾーンに他のアンタップしているクリーチャーがあれば'],
  [/^自分のマナゾーンのカードがすべてタップしている時、/, '自分のマナゾーンにアンタップしているカードがなければ、'],
  [/^この呪文を唱えた後、墓地に置くかわりにタップして自分のマナゾーンに置く/, 'この呪文を唱えた後、墓地に置くかわりにタップしてマナゾーンに置く'],
  [/そのクリーチャーよりパワーの小さいクリーチャーをすべて破壊する/, 'そのクリーチャーよりパワーが小さいクリーチャーをすべて破壊する'],
  // ── DM-12〜 ──
  [/ク リーチャー/g, 'クリーチャー'],
  [/墓地に置くかわりにバトルゾーンに置く/, '墓地に置くかわりにバトルゾーンに出す'],
  [/このクリーチャーが攻撃した時/g, 'このクリーチャーが攻撃する時'],
  [/^自分の([ァ-ヶー・]+)と([ァ-ヶー・]+)は(?:すべて)?(?=ブロックされない|「)/, '自分の$1または$2は'],
  [/^(自分の[ァ-ヶー・]+(?:または[ァ-ヶー・]+)?)は(「[^「」]+」)を得る/, '$1すべてに$2を与える'],
  [/^自分のターンの終わりに、自分の([ァ-ヶー・]+)と([ァ-ヶー・]+)を、?好きな数/, '自分のターンの終わりに、自分の$1または$2を好きな数'],
  [/呪文カードを1枚、/g, '呪文を1枚、'],
  [/このクリーチャーをバトルゾーンから(?:自分の)?手札に戻す/g, 'このクリーチャーを手札に戻す'],
];

export const classicRewrite = (s: string): string =>
  RULES.reduce((t, [re, to]) => t.replace(re, to), s)
    // 「進化ー自分の〜1体の上に置く。このクリーチャーが〜」：進化元の指定と能力が1行に書いてある
    .replace(/^進化ー(自分の[^。]+?の上に置く)。(?=.)/, '進化－$1\n');

const CIV: Record<string, Civilization> = { 光: 'light', 水: 'water', 闇: 'darkness', 火: 'fire', 自然: 'nature' };
const civFilter = (text: string): CardFilter => {
  const civs = (text.match(new RegExp(C, 'g')) ?? []).map((c) => CIV[c]);
  return civs.length === 1 ? { civilization: civs[0] } : { civilizations: civs };
};

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const thisTurn = (keywords: Keywords): EffectDef => ({ type: 'turnStatic', static: { type: 'grantKeyword', keywords, appliesTo: { owner: 'self' } } });
const own = (count: number | 'all', filter?: CardFilter): TargetSpec => ({ owner: 'self', zone: 'battle', count, ...(filter ? { filter } : {}) });
const all = (owner: 'self' | 'opponent', zone: TargetSpec['zone']): TargetSpec => ({ owner, zone, count: 'all' });
const foeHasMore = (zone: 'mana' | 'shield' | 'battle'): Condition => ({ type: 'compare', left: { who: 'opponent', zone }, op: '>', right: { who: 'self', zone } });
/** このターン、条件に合うクリーチャーにキーワード（とパワー）を与える */
const turn = (keywords: Keywords, owner: 'self' | 'any', filter: CardFilter, amount?: number): EffectDef[] => [
  ...(amount ? [{ type: 'turnStatic', static: { type: 'powerMod', amount, appliesTo: { owner, filter } } } as EffectDef] : []),
  { type: 'turnStatic', static: { type: 'grantKeyword', keywords, appliesTo: { owner, filter } } },
];
const grantTurn = (appliesTo: Applies, grant: { abilities?: TriggeredAbility[]; replacements?: ReplacementAbility[]; addRace?: string }): EffectDef => ({ type: 'turnStatic', static: { type: 'turnGrant', appliesTo, ...grant } });
/** 「種族を1つ選ぶ」で選んだ種族（使う時に決まった種族に置きかわる） */
const CHOSEN: CardFilter = { raceIsChosen: true };
const GEAR: CardFilter = { typeLabelIncludes: 'クロスギア' };
const CHOSEN_ALL: TargetSpec = { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' };
const event: TargetSpec = { owner: 'any', zone: 'graveyard', count: 'all', ref: 'event', anyZone: true };

const civList = (text: string) => Object.entries(CIV).filter(([k]) => text.includes(k)).map(([, v]) => v);
const DRAW1 = { label: 'カードを1枚引く', effects: [{ type: 'draw' as const, count: 1 }] };
const MANA1 = { label: '山札の上から1枚をマナゾーンに置く', effects: [{ type: 'addManaFromDeck' as const, count: 1 }] };
const UNTAP2 = { label: '自分のクリーチャーを2体までアンタップ', effects: [{ type: 'untap' as const, target: { owner: 'self' as const, zone: 'battle' as const, count: 2, upTo: true } }] };
const LINES: [RegExp, (m: RegExpMatchArray) => LineDef][] = [
  // DM-24
  [/^このクリーチャーが出た時、相手の山札の上から1枚を表向きにする。それが呪文であれば、コストを支払わずに自分が唱え、その後持ち主の墓地に置く。そのカードが呪文でなければ、相手はそれを山札の一番下に戻す$/, () => on({ when: 'onSummon', effects: [{ type: 'revealTopCard', foe: true, ifSpell: 'cast' }] })],
  [/^このクリーチャーが出た時、自分の山札の上から1枚を表向きにする。それが多色でなければ、自分のシールドを1枚選び、墓地に置く$/, () => on({ when: 'onSummon', effects: [{ type: 'ifTopAll', count: 1, filter: { multicolor: true }, then: [], else: [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'graveyard' }] }] })],
  [/^このクリーチャーが出た時、文明を1つ選ぶ。その後、相手の手札を見て、その中から選んだ文明のカードを1枚選び、捨てさせる$/, () => on({ when: 'onSummon', effects: [{ type: 'chooseOne', options: Object.entries(CIV).map(([label, civilization]) => ({ label, effects: [{ type: 'lookAtHand' }, { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, filter: { civilization } }, to: 'graveyard' }] })) }] })],
  [/^このクリーチャーが出た時、相手の次のターン、相手のクリーチャーはクリーチャーを攻撃できない$/, () => on({ when: 'onSummon', effects: [{ type: 'turnStatic', untilNextTurn: true, onlyOpponentTurn: true, static: { type: 'grantKeyword', keywords: { cannotAttackCreatures: true }, appliesTo: { owner: 'opponent' } } }] })],
  [/^このクリーチャーが出た時、自分の手札から好きな数の([光水闇火自然、または]+)のカードを見せてもよい。このターン、自分のクリーチャーすべてのパワーを、その見せたカード1枚につき\+(\d+)する$/, (m) => on({ when: 'onSummon', effects: [{ type: 'choose', target: { owner: 'self', zone: 'hand', count: 99, upTo: true, filter: { civilizations: civList(m[1]) } }, reveal: true }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'powerMod', target: own('all'), amount: +m[2] }] }] })],
  [/^このクリーチャーが出た時、自分の手札にある([光水闇火自然、または]+)のカードをどれでも好きな数見せる。その見せた枚数1枚につき、カードを1枚引く$/, (m) => on({ when: 'onSummon', effects: [{ type: 'choose', target: { owner: 'self', zone: 'hand', count: 99, upTo: true, filter: { civilizations: civList(m[1]) } }, reveal: true }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 1 }] }] })],
  [/^このクリーチャーが出た時、自分の山札の上から(\d+)枚を見て、好きな順序で元に戻す$/, (m) => on({ when: 'onSummon', effects: [{ type: 'lookAtTop', count: +m[1], pickCount: 0, pickTo: 'none', restTo: 'top' }] })],
  [/^このクリーチャーが攻撃する時、自分のマナゾーンの、(?:タップされていない|アンタップしている)([光水闇火]|自然)または([光水闇火]|自然)のカードを(\d+)枚タップしてもよい。そうしなければ、このクリーチャーを破壊する$/, (m) => on({ when: 'onAttack', effects: [{ type: 'payMana', amount: +m[3], civs: [CIV[m[1]], CIV[m[2]]], else: [{ type: 'selfAction', action: 'destroy' }] }] })],
  [/^このクリーチャーが([光水闇火]|自然)または([光水闇火]|自然)のクリーチャーを攻撃する時、このターン、このクリーチャーのパワーは\+(\d+)され、ターンの終わりにアンタップされる$/, (m) => on({ when: 'onAttack', condition: { type: 'attackingCreature', filter: { civilizations: [CIV[m[1]], CIV[m[2]]] } }, effects: [{ type: 'powerMod', target: 'self', amount: +m[3] }, { type: 'atTurnEnd', effects: [{ type: 'selfAction', action: 'untap' }] }] })],
  [/^このクリーチャーが攻撃する時、バトルゾーンに相手のゴッドまたはフェニックスが1体もなければ、相手は自身のタップされていないクリーチャーを1体選び、破壊する$/, () => on({ when: 'onAttack', condition: { type: 'compare', left: { who: 'opponent', zone: 'battle', filter: { races: ['ゴッド', 'フェニックス'] } }, op: '<=', right: 0 }, effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, chooser: 'opponent', filter: { untapped: true } } }] })],
  [/^このクリーチャーがブロックしている時、このクリーチャーのパワーを\+(\d+)する$/, (m) => on({ when: 'onBlock', effects: [{ type: 'powerMod', thisBattle: true, target: 'self', amount: +m[1] }] })],
  [/^自分のクリーチャーを1体選ぶ。このターンの終わりに、そのクリーチャーをアンタップする$/, () => cast({ type: 'choose', target: own(1) }, { type: 'atTurnEnd', effects: [{ type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' } }] })],
  [/^このターン、そのクリーチャーはさらに「パワーアタッカー\+(\d+)」を得る$/, (m) => cast({ type: 'grantKeyword', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { powerAttacker: +m[1] } })],
  [/^相手は、自身の手札を1枚捨てる。手札を捨てることができない場合、相手は自身のクリーチャーを1体選んで破壊するか、マナゾーンから自身のカードを1枚選んで墓地に置く$/, () => cast({ type: 'conditional', condition: { type: 'compare', left: { who: 'opponent', zone: 'hand' }, op: '>', right: 0 }, then: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'opponent' }, to: 'graveyard' }], else: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', extraZones: ['mana'], count: 1, chooser: 'opponent' } }] })],
  [/^文明を1つ選ぶ。相手は、自身の次のターンの終わりまで、その文明の呪文を唱えられない$/, () => cast({ type: 'chooseOne', options: Object.entries(CIV).map(([label, civilization]) => ({ label, effects: [{ type: 'turnStatic', untilNextTurnEnd: true, static: { type: 'cannotCast', who: 'opponent', filter: { civilization } } }] })) })],
  [/^シールドゾーンにカードが加えられた時、そのプレイヤーは自身のシールドの中から1枚選び、墓地に置く$/, () => on(...(['self', 'opponent'] as const).map((owner): TriggeredAbility => ({ when: 'onShieldAdded', who: owner, effects: [{ type: 'move', target: { owner, zone: 'shield', count: 1, chooser: 'owner' }, to: 'graveyard' }] })))],
  [/^自分のマナゾーンにある多色クリーチャーを召喚してもよい$/, () => statics({ type: 'summonFromZone', zone: 'mana', filter: { multicolor: true, cardType: 'creature' } })],
  [/^自分が多色の呪文を唱えた時、または多色クリーチャーを召喚した時、カードを1枚引いてもよい$/, () => on(
    { when: 'onSpellCast', who: 'self', filter: { multicolor: true }, optional: true, effects: [{ type: 'draw', count: 1 }] },
    { when: 'onOtherSummon', who: 'self', filter: { multicolor: true, cardType: 'creature' }, optional: true, effects: [{ type: 'draw', count: 1 }] })],
  [/^(?:自分の)?([光水闇火自然、または]+)のクリーチャーを召喚した時、あるいは、(?:自分の)?[光水闇火自然、または]+の呪文を唱えた時、このターン、このクリーチャーのパワーを\+(\d+)する$/, (m) => {
    const civs = Object.entries(CIV).filter(([k]) => m[1].includes(k)).map(([, v]) => v);
    const effects: EffectDef[] = [{ type: 'powerMod', target: 'self', amount: +m[2] }];
    return on({ when: 'onOtherSummon', who: 'self', filter: { civilizations: civs, cardType: 'creature' }, effects }, { when: 'onSpellCast', who: 'self', filter: { civilizations: civs }, effects });
  }],
  [/^自分の([光水闇火]|自然)のクリーチャーと([光水闇火]|自然)のクリーチャーはすべて、([光水闇火]|自然)のクリーチャーでもある$/, (m) => statics({ type: 'addCiv', civ: CIV[m[3]], from: [CIV[m[1]], CIV[m[2]]] })],
  [/^自分の([光水闇火]|自然)のクリーチャーと([光水闇火]|自然)のクリーチャーを召喚するコストを(\d+)少なくしてもよい。ただし、?コストは1より少なくならない$/, (m) =>
    statics({ type: 'costMod', amount: -m[3], minCost: 1, appliesTo: { owner: 'self', filter: { cardType: 'creature', civilizations: [CIV[m[1]], CIV[m[2]]] } } })],
  [/^このクリーチャーが破壊された時、自分のクリーチャーを2体までアンタップするか、カードを1枚引く$/, () => on({ when: 'onDestroyed', effects: [{ type: 'chooseOne', options: [UNTAP2, DRAW1] }] })],
  [/^このクリーチャーが破壊された時、自分の山札の上から1枚をマナゾーンに置くか、自分のクリーチャーを2体までアンタップする$/, () => on({ when: 'onDestroyed', effects: [{ type: 'chooseOne', options: [MANA1, UNTAP2] }] })],
  [/^このクリーチャーが破壊された時、カードを1枚引くか、相手に手札を1枚捨てさせる$/, () => on({ when: 'onDestroyed', effects: [{ type: 'chooseOne', options: [DRAW1, { label: '相手の手札を1枚捨てさせる', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'opponent' }, to: 'graveyard' }] }] }] })],
  [/^このクリーチャーが破壊された時、相手のパワー(\d+)以下のクリーチャーを1体破壊するか、自分の山札の上から1枚をマナゾーンに置く$/, (m) => on({ when: 'onDestroyed', effects: [{ type: 'chooseOne', options: [{ label: `パワー${m[1]}以下を破壊`, effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { maxPower: +m[1] } } }] }, MANA1] }] })],
  [/^相手のパワー(\d+)以下のクリーチャー1体か、相手のパワー(\d+)以下のクリーチャーを2体破壊する$/, (m) => cast({ type: 'chooseOne', options: [[1, +m[1]], [2, +m[2]]].map(([count, maxPower]) => ({ label: `パワー${maxPower}以下を${count}体破壊`, effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count, filter: { maxPower } } }] })) })],
  [/^バトルゾーンに自分の([光水闇火自然、または]+)のクリーチャーが1体もなければ、このクリーチャーは相手プレイヤーを攻撃できない$/, (m) => statics({ type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { civilizations: Object.entries(CIV).filter(([k]) => m[1].includes(k)).map(([, v]) => v) } }, op: '<=', right: 0 } })],
  [/^バトルゾーンに相手のクリーチャーが1体もなければ、このクリーチャーは攻撃できない$/, () => statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'compare', left: { who: 'opponent', zone: 'battle' }, op: '<=', right: 0 } })],
  [/^自分の手札が1枚もない時、このクリーチャーのパワーを\+(\d+)する$/, (m) => statics({ type: 'powerMod', amount: +m[1], appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'compare', left: { who: 'self', zone: 'hand' }, op: '<=', right: 0 } })],
  [/^このクリーチャーは、パワーが(\d+)以上の時、「W・ブレイカー」のかわりに「T・ブレイカー」を得る$/, (m) => statics({ type: 'grantKeyword', keywords: { breaker: 3 }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'selfPower', op: '>=', value: +m[1] } })],
  [/^このクリーチャーは、リンクしていない時、相手プレイヤーを攻撃できない$/, () => statics({ type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'not', condition: { type: 'godLinked' } } })],
  [/^このクリーチャーがリンクしていれば、自分のターンの終わりにこのクリーチャーをアンタップしてもよい$/, () => on({ when: 'onTurnEnd', optional: true, condition: { type: 'godLinked' }, effects: [{ type: 'selfAction', action: 'untap' }] })],
  [/^このクリーチャーがリンクしていて、自分がカードを引いた時、引いた枚数と同じ数の手札を相手は選んで捨てる$/, () => on({ when: 'onDraw', who: 'self', condition: { type: 'godLinked' }, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'opponent' }, to: 'graveyard' }] })],
  [/^自分のクリーチャーで、すべての文明が揃っている時、相手は自身の「S・トリガー」を使えない$/, () => statics({ type: 'noShieldTrigger', who: 'opponent', condition: { type: 'civsInBattle', min: 5 } })],
  [/^パワー(\d+)以下のタップしているクリーチャーすべて、または、パワー(\d+)以下のタップされていないクリーチャーをすべて破壊する$/, (m) => cast(
    { type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { anyOf: [{ tapped: true, maxPower: +m[1] }, { untapped: true, maxPower: +m[2] }] } } })],
  [/^このクリーチャーが破壊された時、自分の山札の上から1枚を、裏向きのままシールドに加える。その後、相手のシールドを1枚選び、持ち主の墓地に置く$/, () => on({ when: 'onDestroyed', effects: [{ type: 'addShieldFromDeck', count: 1 }, { type: 'move', target: { owner: 'opponent', zone: 'shield', count: 1 }, to: 'graveyard' }] })],
  [/^相手の手札を見て、その中から1枚選び、捨てさせる$/, () => cast({ type: 'lookAtHand' }, { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1 }, to: 'graveyard' })],
  [/^自分のクリーチャーを1体選び、このターン、そのパワーを\+(\d+)し、「W・ブレイカー」を与える$/, (m) => cast({ type: 'choose', target: own(1) }, { type: 'powerMod', target: { ...own('all'), ref: 'chosen' }, amount: +m[1] }, { type: 'grantKeyword', target: { ...own('all'), ref: 'chosen' }, keywords: { breaker: 2 } })],
  [/^プレイヤーをひとり選ぶ。そのプレイヤーは、バトルゾーンまたはマナゾーンから自身のカードを1枚選び、持ち主の山札の一番上に置く$/, () => cast({ type: 'chooseOne', options: (['self', 'opponent'] as const).map((owner) => ({ label: owner === 'self' ? '自分' : '相手', effects: [{ type: 'move', target: { owner, zone: 'battle', extraZones: ['mana'], count: 1, chooser: 'owner' }, to: 'deckTop' }] })) })],
  [/^文明を1つ選ぶ。それ以外の文明を持つクリーチャーをすべてタップする$/, () => cast({ type: 'chooseOne', options: Object.entries(CIV).map(([label, c]) => ({ label: `${label}以外をタップ`, effects: [{ type: 'tap', target: { owner: 'any', zone: 'battle', count: 'all', filter: { not: { civilization: c } } } }] })) })],
  [/^自分の山札を見る。その中からクリーチャーを1体選び、手札に加えてもよい。その後、山札をシャッフルする$/, () => cast({ type: 'move', target: { owner: 'self', zone: 'deck', count: 1, upTo: true, filter: { cardType: 'creature' } }, to: 'hand' }, { type: 'shuffleDeck' })],
  [/^自分の山札を見る。その中から多色カードを1枚選び、相手に見せてもよい。その後、自分の山札をシャッフルし、そのカードを山札の一番上に置く$/, () => cast({ type: 'choose', target: { owner: 'self', zone: 'deck', count: 1, upTo: true, filter: { multicolor: true } }, reveal: true }, { type: 'shuffleDeck' }, { type: 'move', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen' }, to: 'deckTop' })],
  [/^([光水闇火]|自然)以外の文明を1つ選び、自分の山札の上から(\d+)枚を表向きにする。その中から、選んだ文明のカードを手札に加え、残りのカードを好きな順序で山札の一番下に戻す$/, (m) => cast({ type: 'chooseOne', options: Object.entries(CIV).filter(([k]) => k !== (m[1])).map(([label, c]) => ({ label, effects: [{ type: 'lookAtTop', count: +m[2], pickCount: +m[2], pickFilter: { civilization: c }, pickTo: 'hand', restTo: 'deckBottom' }] })) })],
  // ── 条件つきのブロック・攻撃・スレイヤー ──
  [new RegExp(`^このクリーチャーは、?(${CIVS})のクリーチャーに(攻撃または)?ブロックされない$`), (m) => ({ keywords: { unblockableBy: civFilter(m[1]), ...(m[2] ? { notAttackedBy: civFilter(m[1]) } : {}) } })],
  [/^このクリーチャーは、?パワー(\d+)(以上|以下)のクリーチャーにブロックされない$/, (m) => ({ keywords: { unblockableBy: m[2] === '以上' ? { minPower: +m[1] } : { maxPower: +m[1] } } })],
  [new RegExp(`^(${CIVS})のクリーチャーは、?このクリーチャーを攻撃できない$`), (m) => ({ keywords: { notAttackedBy: civFilter(m[1]) } })],
  [new RegExp(`^(${CIVS})スレイヤー$`), (m) => ({ keywords: { slayerVs: civFilter(m[1]) } })],
  [new RegExp(`^(${CIVS})ブロッカー$`), (m) => ({ keywords: { blockerVs: civFilter(m[1]) } })],
  // ── 両方のプレイヤーへの制限・コスト ──
  [new RegExp(`^誰も(${C})以外の呪文を唱えられない$`), (m) => statics({ type: 'cannotCast', who: 'both', filter: { not: civFilter(m[1]) } })],
  [new RegExp(`^誰も(${C})のカードの「S・トリガー」を使えない$`), (m) => statics({ type: 'noShieldTrigger', who: 'both', filter: civFilter(m[1]) })],
  [
    new RegExp(`^(${C})のクリーチャーを召喚するコストと\\1の呪文を唱えるコストは、?それぞれ\\+(\\d+)される$`),
    (m) => statics(...(['creature', 'spell'] as const).map((cardType): StaticAbility => ({ type: 'costMod', amount: +m[2], appliesTo: { owner: 'any', filter: { ...civFilter(m[1]), cardType } } }))),
  ],
  [/^相手のクリーチャーの数が自分のクリーチャーの数より多い時、このクリーチャーは攻撃できない$/, () => statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: foeHasMore('battle') })],
  // ── 攻撃・ブロックの後 ──
  [/^このクリーチャー(?:がブロックした時、バトルの後(?:で|、)(?:このクリーチャーを)?|をブロックのためにタップした時は、バトルの(?:あと|後)で)アンタップする$/, () => on({ when: 'onBlock', effects: [{ type: 'afterAttack', effects: [{ type: 'selfAction', action: 'untap' }] }] })],
  [/^このクリーチャーは相手プレイヤーを攻撃した(?:あと|後)、持ち主の墓地に置かれる$/, () => on({ when: 'onAttack', condition: { type: 'attackingPlayer' }, effects: [{ type: 'afterAttack', effects: [{ type: 'selfAction', action: 'destroy' }] }] })],
  [/^このクリーチャーがシールドをブレイクし、相手が「S・トリガー」を使った場合、このクリーチャーをアンタップしてもよい$/, () => on({ when: 'onBrokenTriggerUsed', optional: true, effects: [{ type: 'selfAction', action: 'untap' }] })],
  // ── このターンの間 ──
  [/^このターン、自分のクリーチャーをブロックした相手クリーチャーはすべて、バトルに勝っても持ち主の墓地に置かれる$/, () => cast(thisTurn({ slayerVsBlocker: true }))],
  [/^このターン、選んだクリーチャーがタップされていなくても攻撃できる$/, () => cast({ type: 'grantKeyword', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { attackableUntapped: true } })],
  [/^このターン、自分のクリーチャーはすべて、「このクリーチャーは攻撃できない」または「このクリーチャーは相手プレイヤーを攻撃できない」と書かれていても、相手プレイヤーを攻撃(?:することが)?できる$/, () => cast(thisTurn({ attackPlayersAnyway: true }))],
  [/^このターン、自分のクリーチャーすべてのパワーは\+(\d+)され、タップされていないクリーチャーを攻撃できる$/, (m) => cast({ type: 'powerMod', target: own('all'), amount: +m[1] }, { type: 'grantKeyword', target: own('all'), keywords: { attackUntapped: true } })],
  [new RegExp(`^このターン、自分の(${C})のクリーチャー1体につき、自分のクリーチャーすべてのパワーを\\+(\\d+)する$`), (m) => cast({ type: 'powerMod', target: own('all'), amount: +m[2], perCount: { who: 'self', zone: 'battle', filter: civFilter(m[1]) } })],
  [/^このターン、自分のクリーチャーがシールドをブレイクするたびに、カードを(\d+)枚引いてもよい$/, (m) => cast({ type: 'turnStatic', static: { type: 'onBreakThisTurn', effects: [{ type: 'optional', effects: [{ type: 'draw', count: +m[1] }] }] } })],
  // ── 1枚だけの文 ──
  [/^このクリーチャーが(?:バトルゾーンに)?出た時、自分の他のクリーチャーを(\d+)体破壊する。そうしなければ、このクリーチャーを破壊する$/, (m) =>
    on({ when: 'onSummon', effects: [{ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { excludeSelf: true } }, op: '>=', right: +m[1] }, then: [{ type: 'destroy', target: own(+m[1], { excludeSelf: true }) }], else: [{ type: 'selfAction', action: 'destroy' }] }] })],
  // マナゾーンから自分と同じ名前のクリーチャーを出す（名前を種族と読み違えないように、ここで読む）
  [/^このクリーチャーが破壊された時、自分のマナゾーンから([^。、]+?)を1体選び、バトルゾーンに置いてもよい$/, (m) =>
    on({ when: 'onDestroyed', optional: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, filter: { nameIncludes: m[1], cardType: 'creature' } }, to: 'battle' }] })],
  [new RegExp(`^自分の(${C})のクリーチャー1体につき、相手のマナゾーンからカードを1枚選び、持ち主の(手札に戻し|墓地に置い)てもよい$`), (m) =>
    cast({ type: 'repeat', per: { who: 'self', zone: 'battle', filter: civFilter(m[1]) }, unit: 1, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1, upTo: true }, to: m[2] === '手札に戻し' ? 'hand' : 'graveyard' }] })],
  [/^自分の手札から好きな数を選び、墓地に置く。その後、その枚数と同じ数の自分のクリーチャーをバトルゾーンから選ぶ。このターン、選ばれたクリーチャーに「W・ブレイカー」を与える$/, () =>
    cast({ type: 'move', target: { owner: 'self', zone: 'hand', count: 99, upTo: true }, to: 'graveyard' }, { type: 'grantKeyword', target: { ...own(99), countOfChosen: true, countExact: true }, keywords: { breaker: 2 } })],
  [/^自分のマナゾーンからカードを好きな数選び、墓地に置く。その後、その枚数と同じ数のカードを引く$/, () => cast({ type: 'move', target: { owner: 'self', zone: 'mana', count: 99, upTo: true }, to: 'graveyard' }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 1 }] })],
  [new RegExp(`^このクリーチャーが攻撃する時、自分の山札からカードを好きな数引いてもよい。ただし、その枚数は、自分の他の(${C})のクリーチャーの数までであること$`), (m) =>
    on({ when: 'onAttack', effects: [{ type: 'repeat', per: { who: 'self', zone: 'battle', filter: { ...civFilter(m[1]), excludeSelf: true } }, unit: 1, effects: [{ type: 'draw', count: 1, upTo: true }] }] })],
  [new RegExp(`^自分の(${C})のクリーチャーを1体選び、墓地に置かなければ、この呪文を唱えることはできない$`), (m) => ({ keywords: { castRequires: civFilter(m[1]) }, abilities: [{ when: 'onCast', effects: [{ type: 'destroy', target: own(1, civFilter(m[1])) }] }] })],
  [/^この呪文を、自分の墓地ではなく自分のマナゾーンに置く。その後、カードを1枚、自分のマナゾーンから手札に戻す$/, () => cast({ type: 'selfAction', action: 'toMana' }, { type: 'move', target: { owner: 'self', zone: 'mana', count: 1 }, to: 'hand' })],
  [/^相手の手札とシールドを見る$/, () => cast({ type: 'lookAtHand' }, { type: 'choose', target: all('opponent', 'shield'), reveal: true })],
  [/^このクリーチャーが(?:バトルゾーンに)?出た時、相手の進化クリーチャーを1体選び、そのクリーチャーの上から1枚を持ち主の墓地に置いてもよい$/, () => on({ when: 'onSummon', optional: true, effects: [{ type: 'destroyTopCard', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { evolution: true } } }] })],
  [/^相手によって自分のマナゾーンのカードが自分の墓地に置かれる時、そのカードを自分のマナゾーンに戻してもよい$/, () => on({ when: 'onManaBuriedByFoe', optional: true, effects: [{ type: 'move', target: event, to: 'mana' }] })],
  [/^(このクリーチャーが(?:バトルゾーンに)?出た時、)?相手のマナゾーンにあるカードの数が自分のより多い場合、自分の山札の上から(\d+)枚を、?自分のマナゾーンに置く$/, (m) => on({ when: m[1] ? 'onSummon' : 'onCast', condition: foeHasMore('mana'), effects: [{ type: 'addManaFromDeck', count: +m[2] }] })],
  [/^各プレイヤーは自身のマナゾーンにあるカードをすべて、手札に戻す$/, () => cast({ type: 'move', target: { owner: 'any', zone: 'mana', count: 'all' }, to: 'hand' })],
  [/^各プレイヤーは自身の手札をそれぞれの山札に戻してシャッフルし、その枚数と同じ枚数のカードを引く$/, () => cast({ type: 'redrawHand', who: 'both' })],
  [/^このターンが終わる時、自分の山札を見る。その中から、このターンにブレイクされた相手のシールド.*?1枚につきクリーチャー(?:を)?1体(?:を)?選び、相手に見せてから(?:自分の)?手札に加えてもよい。その後、山札をシャッフルする$/, () =>
    cast({ type: 'atTurnEnd', effects: [{ type: 'repeat', per: { who: 'opponent', zone: 'shield', shieldsBrokenThisTurn: true }, unit: 1, effects: [{ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { cardType: 'creature' }, pickTo: 'hand', restTo: 'shuffle' }] }] })],
  // ── DM-06 ──
  [/^自分の他のクリーチャー(\d+)体を(?:自分の墓地に置か|破壊し)なければ、このクリーチャーは攻撃できない$/, (m) => ({ keywords: { destroyOthersToAttack: +m[1] } })],
  [/^(?:バトルゾーンに)?(?:タップされていない|タップしていない)自分のクリーチャーが他に(\d+)体以上あれば、このクリーチャーは攻撃できない$/, (m) =>
    statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { excludeSelf: true, cardType: 'creature', untapped: true } }, op: '>=', right: +m[1] } })],
  [/^進化クリーチャーは(?:タップされた|タップした)状態でバトルゾーンに出る$/, () => statics({ type: 'opponentEntersTapped', both: true, filter: { evolution: true } })],
  [/^自分の山札を見る。その中から(?:カードを好きな数|好きな枚数のカードを)選び、相手に見せてから(?:自分の)?手札に加えてもよい。その後、山札をシャッフルする$/, () => cast({ type: 'lookAtTop', count: 99, pickCount: 99, pickTo: 'hand', restTo: 'shuffle' })],
  [/^相手がクリーチャーを召喚するか呪文を唱えた場合、(?:そのターンが終わるまで|このターン)、このクリーチャーに「ブロッカー」を与える$/, () =>
    on({ when: 'onPlay', who: 'opponent', filter: { anyOf: [{ cardType: 'creature' }, { cardType: 'spell' }] }, effects: [{ type: 'grantKeyword', target: 'self', keywords: { blocker: true } }] })],
  [/^呪文を唱えたターンのみ、このクリーチャーを召喚(?:することが)?できる$/, () => ({ keywords: { summonNeedsSpellCast: true } })],
  [/^「ブロッカー」以外のクリーチャーをすべてタップする$/, () => cast({ type: 'tap', target: { owner: 'any', zone: 'battle', count: 'all', filter: { cardType: 'creature', not: { hasKeyword: 'blocker' } } } })],
  [/^このクリーチャーが(?:バトルゾーンに)?出た時、自分の手札を山札に戻してシャッフルし、その枚数と同じ枚数のカードを引く$/, () => on({ when: 'onSummon', effects: [{ type: 'redrawHand', who: 'self' }] })],
  [/^自分のシールドが相手のクリーチャーにブレイクされる時、ブレイクされるシールドを裏向きのまま自分で選ぶ$/, () => statics({ type: 'chooseOwnShields' })],
  [/^このクリーチャー(の攻撃がブロックされた場合|が攻撃をブロックした時)、バトルは行われない。ただし、両クリーチャーはタップしたままである$/, (m) => on({ when: m[1].startsWith('の') ? 'onBlocked' : 'onBlock', effects: [{ type: 'skipBattle' }] })],
  [/^相手は、?バトルゾーンかマナゾーンから自身のカードを1枚選び、持ち主の墓地に置く$/, () =>
    cast({ type: 'choose', target: { owner: 'opponent', zone: 'battle', extraZones: ['mana'], count: 1, chooser: 'opponent' } }, { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'chosen' } }, { type: 'move', target: { owner: 'opponent', zone: 'mana', count: 'all', ref: 'chosen' }, to: 'graveyard' })],
  [/^相手の攻撃クリーチャーは、可能(?:であれば|なら)([ァ-ヶー・]+)を攻撃する$/, (m) => statics({ type: 'grantKeyword', keywords: { attackLure: true }, appliesTo: { owner: 'self', filter: { race: m[1] } } })],
  [/^相手のターンに、このクリーチャーが(?:自分の)?手札から(?:自分の)?墓地に置かれた場合、このクリーチャーをバトルゾーンに置く$/, () => ({ keywords: { discardToBattle: 'always' } })],
  [/^自分のクリーチャーを好きな数選び、(?:自分の)?手札に戻す。その後、相手のクリーチャーを同じ数選び、(?:持ち主の)?手札に戻してもよい$/, () =>
    cast({ type: 'move', target: { ...own(99), upTo: true }, to: 'hand' }, { type: 'optional', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 99, countOfChosen: true, countExact: true }, to: 'hand' }] })],
  [/^このクリーチャーは、?「ブロッカー」を持つクリーチャーだけを攻撃できる$/, () => ({ keywords: { attackOnly: { hasKeyword: 'blocker' } } })],
  [/^どんな種族の進化クリーチャーを、?このクリーチャーの上に置いてもよい$/, () => ({ keywords: { anyRaceEvolutionBase: true } })],
  [/^相手の進化クリーチャーを1体選び、上から1枚を持ち主のマナゾーンに置く$/, () => cast({ type: 'destroyTopCard', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { evolution: true } }, to: 'mana' })],
  // ── DM-07 ──
  [/^自分の手札を(\d+)枚、(?:自分の)?墓地に置かなければ、このクリーチャーは攻撃できない$/, (m) => ({ keywords: { discardToAttack: +m[1] } })],
  [new RegExp(`^このターン、自分の(${C})のクリーチャーすべてのパワーを\\+(\\d+)し、「W・ブレイカー」を与える。このターンにバトルした自分の\\1のクリーチャーは、バトルの後、勝っても(?:自分の)?墓地に置かれる$`), (m) =>
    cast(...turn({ breaker: 2, suicideOnWin: true }, 'self', civFilter(m[1]), +m[2]))],
  [new RegExp(`^このターン、自分の(${C})のクリーチャーは(?:アンタップしている|タップされていない|タップしていない)クリーチャーを攻撃(?:することが)?できる$`), (m) => cast(...turn({ attackUntapped: true }, 'self', civFilter(m[1])))],
  [new RegExp(`^このターン、自分の(${C})の?クリーチャーが相手を攻撃してブロックされた時、相手のシールドを(\\d+)つブレイクする$`), (m) =>
    cast(grantTurn({ owner: 'self', filter: civFilter(m[1]) }, { abilities: [{ when: 'onBlocked', condition: { type: 'attackingPlayer', beforeBlock: true }, effects: [{ type: 'breakShields', count: +m[2] }] }] }))],
  [new RegExp(`^すべての(${C})のクリーチャーか、すべての(${C})のクリーチャーどちらかをタップする$`), (m) =>
    cast({ type: 'chooseOne', options: [m[1], m[2]].map((c) => ({ label: `${c}のクリーチャーをすべてタップする`, effects: [{ type: 'tap', target: { owner: 'any', zone: 'battle', count: 'all', filter: { ...civFilter(c), cardType: 'creature' } } }] })) })],
  [/^このクリーチャーが(?:バトルゾーンに)?出た時、自分の手札(?:から|を)(\d+)枚まで選び、裏向きにして(?:自分の)?シールドに加えてもよい。そうしたら、同じ枚数の自分のシールドを裏向きのまま選び、手札に加える。ただし、その「S・トリガー」は使えない$/, (m) =>
    on({ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: +m[1], upTo: true }, to: 'shield' }, { type: 'move', target: { owner: 'self', zone: 'shield', count: 99, countOfChosen: true, countExact: true }, to: 'hand' }] })],
  [/^自分のシールドが0つ以下なら、このクリーチャーは「パワーアタッカー\+(\d+)」を得、(?:アンタップしている|タップされていない)クリーチャーを攻撃(?:することが)?できる$/, (m) =>
    statics({ type: 'grantKeyword', keywords: { powerAttacker: +m[1], attackUntapped: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '<=', right: 0 } })],
  [/^このターン、自分のクリーチャー(?:1体)?が(?:破壊される時|バトルゾーンから自分の墓地の置かれる時)、墓地に置くかわりに(?:自分の)?マナゾーンに置く$/, () =>
    cast(grantTurn({ owner: 'self' }, { replacements: [{ event: 'destroyed', subject: 'self', instead: 'toMana' }] }))],
  [/^自分のクリーチャーを1体選ぶ。このターン、そのクリーチャーはブロックされない。また、「このクリーチャーは攻撃できない」または「このクリーチャーは相手プレイヤーを攻撃できない」と書かれていても、このターン、?そのクリーチャーは相手プレイヤーを攻撃(?:することが)?できる$/, () =>
    cast({ type: 'grantKeyword', target: own(1), keywords: { unblockable: true, attackPlayersAnyway: true } })],
  [/^自分の山札のカードを上から(\d+)枚見る。その後、これを好きな順番で元に戻す$/, (m) => cast({ type: 'lookAtTop', count: +m[1], pickCount: +m[1], pickTo: 'deckTop', restTo: 'top', ordered: true })],
  [/^このクリーチャーが破壊される時、墓地に置くかわりに(?:自分の)?手札に戻してもよい。そうしたら、自分の手札から1枚選び、墓地に置く$/, () =>
    ({ replacements: [{ event: 'destroyed', subject: 'self', instead: 'toHand', optional: true, then: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }] }] })],
  // ── DM-08 ──
  [/^相手が「S・トリガー」を使った時、(?:カードを(\d+)枚まで引く|自分の山札の上から1枚をシールド化してもよい)$/, (m) =>
    on({ when: 'onShieldTriggerUsed', who: 'opponent', ...(m[1] ? { effects: [{ type: 'draw', count: +m[1], upTo: true }] } : { optional: true, effects: [{ type: 'deckTopTo', count: 1, to: 'shield' }] }) })],
  [/^S・トリガーを使って自分の呪文を唱えた時、その呪文を墓地に置くかわりに(?:自分の)?手札に戻す$/, () => statics({ type: 'triggerSpellToHand' })],
  [/^自分の山札を見る。その中から([ァ-ヶー・]+)を1体選び、バトルゾーンに出してもよい。その後、山札をシャッフルする。その\1に「スピードアタッカー」を与える。このターンが終わる時、そのクリーチャーを(?:自分の)?墓地に置く$/, (m) =>
    cast({ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { race: m[1], cardType: 'creature' }, pickTo: 'battle', restTo: 'shuffle', pickGrant: { keywords: { speedAttacker: true } }, pickEndOfTurn: 'destroy' })],
  [/^([ァ-ヶー・]+)・ブロッカー$/, (m) => ({ keywords: { blockerVs: { race: m[1] } } })],
  [/^自分の([ァ-ヶー・]+)または([ァ-ヶー・]+)が(?:バトルゾーンに)?出た時、パワーの一番小さいクリーチャーを1体選び、破壊する$/, (m) =>
    on({ when: 'onOtherSummon', who: 'self', filter: { races: [m[1], m[2]] }, effects: [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 1, filter: { extremePower: 'lowest' } } }] })],
  [/^このターン、自分の([ァ-ヶー・]+)はすべて([ァ-ヶー・]+)になり、パワーが\+(\d+)され、「W・ブレイカー」を得る$/, (m) =>
    cast(...turn({ breaker: 2 }, 'self', { race: m[1] }, +m[3]), grantTurn({ owner: 'self', filter: { race: m[1] } }, { addRace: m[2] }))],
  [/^このクリーチャーが相手プレイヤーを攻撃してブロックされた時、相手のシールドを(\d+)つブレイクする$/, (m) => on({ when: 'onBlocked', condition: { type: 'attackingPlayer', beforeBlock: true }, effects: [{ type: 'breakShields', count: +m[1] }] })],
  [/^このクリーチャーが攻撃する時、相手の山札の上から1枚目と手札を見てもよい$/, () => on({ when: 'onAttack', optional: true, effects: [{ type: 'lookAtHand' }, { type: 'lookAtTop', count: 1, pickCount: 0, pickTo: 'none', restTo: 'top', deckOf: 'opponent' }] })],
  [/^このクリーチャーが破壊された時、自分のマナゾーンに([ァ-ヶー・]+)が1体以上あれば、このクリーチャーを破壊するかわりに(?:自分の)?マナゾーンに置く。その後、自分のマナゾーンから\1を1体、(?:自分の)?手札に戻す$/, (m) =>
    ({ replacements: [{ event: 'destroyed', subject: 'self', instead: 'toMana', condition: { type: 'compare', left: { who: 'self', zone: 'mana', filter: { race: m[1] } }, op: '>=', right: 1 }, then: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, filter: { race: m[1] } }, to: 'hand' }] }] })],
  [/^([ァ-ヶー・]+)は、?このクリーチャーを攻撃できない$/, (m) => ({ keywords: { notAttackedBy: { race: m[1] } } })],
  [/^誰かが呪文を唱えた場合、(?:そのターンが終わるまで|このターン)、このクリーチャーのパワーを\+(\d+)する$/, (m) => on({ when: 'onSpellCast', who: 'any', effects: [{ type: 'powerMod', target: 'self', amount: +m[1] }] })],
  [/^自分のクリーチャーを(\d+)体まで選ぶ。このターンの終わりに、そのクリーチャーをアンタップしてもよい$/, (m) =>
    cast({ type: 'choose', target: { ...own(+m[1]), upTo: true } }, { type: 'atTurnEnd', effects: [{ type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' } }] })],
  [/^このクリーチャーは(?:アンタップしている|タップされていない|タップしていない)クリーチャーを攻撃でき、「パワーアタッカー\+(\d+)」を得る$/, (m) => ({ keywords: { attackUntapped: true, powerAttacker: +m[1] } })],
  // ── DM-09 ──
  [/^このクリーチャーが(?:バトルゾーンに)?出た時、([ァ-ヶー・]+)以外の種族を1つ選ぶ。その種族のクリーチャーのパワーを\+(\d+)する$/, (m) =>
    ({ abilities: [{ when: 'onSummon', effects: [{ type: 'chooseRace', except: m[1] }] }], statics: [{ type: 'powerMod', amount: +m[2], appliesTo: { owner: 'any', filter: { raceIsChosen: true } } }] })],
  // 「光器ペトローバを選ぶことはできない」：自分自身の名前
  [/^相手がクリーチャーを選ぶ時、[^。、]+?を選ぶことはできない$/, () => ({ keywords: { untargetable: true } })],
  [/^このクリーチャーが相手プレイヤーを攻撃してブロックされなかった時、相手のシールドを1枚選び、表向きにしてプレイする$/, () =>
    on({ when: 'onUnblocked', effects: [{ type: 'flipShieldFace', target: { owner: 'opponent', zone: 'shield', count: 1, filter: { faceDown: true } } }] })],
  [/^自分の他の「([ァ-ヶー・]+)」と付く種族が(?:バトルゾーンに)?出た時、カードを1枚引いてもよい$/, (m) =>
    on({ when: 'onOtherSummon', who: 'self', optional: true, filter: { race: m[1], excludeSelf: true }, effects: [{ type: 'draw', count: 1 }] })],
  [/^自分の他のクリーチャーが(?:バトルゾーンに)?出るたび、このターン、([ァ-ヶー・]+)のパワーを\+(\d+)し、「W・ブレイカー」を与える$/, (m) =>
    on({ when: 'onOtherSummon', who: 'self', filter: { excludeSelf: true }, effects: turn({ breaker: 2 }, 'any', { race: m[1] }, +m[2]) })],
  [/^他のクリーチャーが破壊された時、そのクリーチャーは墓地に置かれるかわりにバトルゾーンにとどまる$/, () => ({ replacements: [{ event: 'destroyed', subject: 'anyOther', instead: 'stay' }] })],
  [/^このクリーチャーがブロックされた時、バトルは行われない。ブロックしたクリーチャーを持ち主の手札に戻す$/, () => on({ when: 'onBlocked', effects: [{ type: 'skipBattle' }, { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'event' }, to: 'hand' }] })],
  [/^相手は呪文を唱えた時、自身の手札を1枚選び、(?:持ち主の)?墓地に置く。その後、相手は自身のマナゾーンからカードを1枚選び、(?:持ち主の)?墓地に置く$/, () =>
    on({ when: 'onSpellCast', who: 'opponent', effects: (['hand', 'mana'] as const).map((zone): EffectDef => ({ type: 'move', target: { owner: 'opponent', zone, count: 1, chooser: 'opponent' }, to: 'graveyard' })) })],
  [/^自分または相手の山札を見る。その中からカードを1枚選び、持ち主の墓地に置いてもよい。その後、そのカードの持ち主は山札をシャッフルする$/, () =>
    cast({ type: 'chooseOne', options: (['自分', '相手'] as const).map((who) => ({ label: `${who}の山札を見る`, effects: [{ type: 'lookAtTop', count: 99, pickCount: 1, pickTo: 'graveyard', restTo: 'shuffle', ...(who === '相手' ? { deckOf: 'opponent' as const } : {}) }] })) })],
  [/^このクリーチャーが攻撃する時、相手の「ブロッカー」を持つクリーチャーを1体選んでもよい。このターン、そのクリーチャーは、可能(?:であれば|なら)このクリーチャーの攻撃をブロックし、このクリーチャーは他のクリーチャーにブロックされない$/, () =>
    on({ when: 'onAttack', effects: [{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { hasKeyword: 'blocker' } } }, { type: 'forceBlock', chosen: true }] })],
  [/^自分のマナゾーンにあるカードと同じ枚数のカードを、自分の山札の上から取り、(?:自分の)?マナゾーンにタップして置く$/, () =>
    cast({ type: 'repeat', per: { who: 'self', zone: 'mana' }, unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'mana', tapped: true }] })],
  [/^相手は、?自身のクリーチャー1体か、自身のシールドを1枚選び、それを(?:持ち主の)?墓地に置く。ただし、その「S・トリガー」は使えない$/, () =>
    cast({ type: 'choose', target: { owner: 'opponent', zone: 'battle', extraZones: ['shield'], count: 1, chooser: 'opponent' } }, { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'chosen' } }, { type: 'move', target: { owner: 'opponent', zone: 'shield', count: 'all', ref: 'chosen' }, to: 'graveyard' })],
  [/^このクリーチャーは、?クリーチャーを攻撃する時ブロックされない$/, () => ({ keywords: { unblockableVsCreature: true } })],
  [/^自分のクリーチャーを1体選ぶ。このターン、そのクリーチャーがバトルに勝った時、バトルの後でアンタップする$/, () =>
    cast({ type: 'choose', target: own(1) }, { type: 'turnStatic', static: { type: 'turnGrant', chosenOnly: true, appliesTo: { owner: 'self' }, abilities: [{ when: 'onBattleWin', effects: [{ type: 'selfAction', action: 'untap' }] }] } })],
  // 名前を種族と読み違えないように、ここで読む
  [/^このクリーチャーが(?:バトルゾーンに)?出た時、自分の山札を見る。その中から([^。、]+?の[^。、]+?)を1体選び、相手に見せてから(?:自分の)?手札に加えてもよい。その後、山札をシャッフルする$/, (m) =>
    on({ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { nameIncludes: m[1] }, pickTo: 'hand', restTo: 'shuffle' }] })],
  [/^このクリーチャーが破壊された時、バトルゾーンに([^。、]+?)が他に1体以上あれば、このクリーチャーを破壊するかわりに(?:自分の)?手札に戻す$/, (m) =>
    ({ replacements: [{ event: 'destroyed', subject: 'self', instead: 'toHand', condition: { type: 'compare', left: { who: 'any', zone: 'battle', filter: { nameIncludes: m[1], excludeSelf: true } }, op: '>=', right: 1 } }] })],
  [/^自分の他のクリーチャーが(?:バトルゾーンに)?出た時、このクリーチャーをバトルゾーンから(?:自分の)?手札に戻す$/, () => on({ when: 'onOtherSummon', who: 'self', filter: { excludeSelf: true }, effects: [{ type: 'selfAction', action: 'hand' }] })],
  // ── DM-10 ──
  [/^このクリーチャーのパワーを、自分のマナゾーンにあるカードの文明1つにつき\+(\d+)する$/, (m) =>
    statics({ type: 'powerMod', amount: +m[1], appliesTo: { owner: 'self', onlySelf: true }, perCount: { who: 'self', zone: 'mana', distinctCivs: true } })],
  [/^このクリーチャーが出た時、自分の手札をすべて(?:自分の)?マナゾーンに置く。その後、同じ枚数のカードを自分のマナゾーンから(?:自分の)?手札に戻す$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'move', target: all('self', 'hand'), to: 'mana' }, { type: 'move', target: { owner: 'self', zone: 'mana', count: 99, countOfChosen: true, countExact: true }, to: 'hand' }] })],
  [/^相手のターン中、このクリーチャーがタップしていて、(?:その|この)ターンにまだ攻撃を受けていない場合、相手のクリーチャーは可能ならこのクリーチャーを攻撃する$/, () =>
    ({ statics: [{ type: 'grantKeyword', keywords: { attackLure: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'and', conditions: [{ type: 'selfTapped' }, { type: 'selfUnattackedThisTurn' }] }, duringTurn: 'opponent' }] })],
  [/^このクリーチャーが相手のシールドをブレイクする時、相手はそのシールドを手札に加えるかわりに表向きにする。それが「S・トリガー」を持つ呪文なら、自分がコストを支払わずに唱え、その後(?:持ち主の)?墓地に置く。それ以外のカードであれば、持ち主の手札に加える$/, () => ({ keywords: { stealTriggerSpell: true } })],
  [/^(このクリーチャーが出た時|各プレイヤーは).*マナゾーンにあるカードをすべて(?:自分の)?手札に戻し、同時に、自[分身]の手札をすべて.*タップして.*置く$/, (m) =>
    on({ when: m[1] === '各プレイヤーは' ? 'onCast' : 'onSummon', effects: [{ type: 'swapHandMana', who: m[1] === '各プレイヤーは' ? 'both' : 'self' }] })],
  [/^自分の墓地からクリーチャーを1体選ぶ。そのクリーチャーと同じ名前のクリーチャーをすべて、自分の墓地から(?:自分の)?手札に戻す$/, () =>
    cast({ type: 'choose', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { cardType: 'creature' } } }, { type: 'move', target: { ...all('self', 'graveyard'), sameNameAsChosen: true, filter: { cardType: 'creature' } }, to: 'hand' })],
  [/^このクリーチャーが出た時、他のパワー(\d+)のクリーチャーをすべて破壊する。その後、このターンの後にもう一度自分のターンを行う。、?(?:その|この)ターンの終わりに、自分はゲームに負ける$/, (m) =>
    on({ when: 'onSummon', effects: [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { cardType: 'creature', minPower: +m[1], maxPower: +m[1], excludeSelf: true } } }, { type: 'extraTurn' }, { type: 'atNextTurnStart', effects: [{ type: 'atTurnEnd', effects: [{ type: 'loseGame' }] }] }] })],
  [/^自分のシールドがブレイクされる時、自分の手札を(\d+)枚捨ててもよい。そうしたら、そのシールドはブレイクされない$/, (m) => statics({ type: 'discardInsteadOfBreak', cost: +m[1] })],
  [/^このクリーチャーがブロックする時、自分のクリーチャーを1体選んでもよい。このクリーチャーのバトルの後、選んだクリーチャーをアンタップする$/, () =>
    on({ when: 'onBlock', effects: [{ type: 'choose', target: { ...own(1), upTo: true } }, { type: 'afterAttack', effects: [{ type: 'untap', target: { ...own('all'), ref: 'chosen' } }] }] })],
  [/^自分の「サイレントスキル」を持つクリーチャーは、?タップしてバトルゾーンに(?:置かれる|出る)$/, () => statics({ type: 'opponentEntersTapped', ownOnly: true, filter: { hasKeyword: 'silentSkill' } })],
  [/^自分の「サイレントスキル」を持つクリーチャーが破壊される時、墓地に置くかわりに(?:自分の)?手札に戻す$/, () => ({ replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: { hasKeyword: 'silentSkill' }, instead: 'toHand' }] })],
  [/^自分の「サイレントスキル」を持つクリーチャー(?:は、?「スピードアタッカー」を得る|(?:すべて)?に「スピードアタッカー」を与える)$/, () => statics({ type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', filter: { hasKeyword: 'silentSkill' } } })],
  [/^自分の([ァ-ヶー・]+)が(?:バトルゾーンに)?出た時、自分の手札を(\d+)枚まで捨ててもよい。捨てたカード1枚につき、?クリーチャーを1体(?:バトルゾーンから)?選び、持ち主の手札に戻す$/, (m) =>
    on({ when: 'onOtherSummon', who: 'self', filter: { race: m[1] }, effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: +m[2], upTo: true }, to: 'graveyard' }, { type: 'move', target: { owner: 'any', zone: 'battle', count: 99, countOfChosen: true, countExact: true }, to: 'hand' }] })],
  [/^クリーチャーを1体選び、破壊する。そうしたら、そのクリーチャーの持ち主は、自身の山札の上から進化クリーチャーでないクリーチャーが出るまでカードを表向きにする。そのプレイヤーは、出たクリーチャーをバトルゾーンに出し、表向きにしたそれ以外のカードを(?:持ち主の)?墓地に置く$/, () =>
    cast({ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 1 } }, { type: 'revealUntil', who: 'chosenOwner', filter: { cardType: 'creature', evolution: false }, count: 1, to: 'battle', restTo: 'graveyard' })],
  [/^このクリーチャーが出た時、相手の手札を見る。その中から1枚選び、(?:持ち主の)?マナゾーンに置いてもよい。そうしたら、相手のマナゾーンからカードを1枚選び、(?:持ち主の)?手札に戻す$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'lookAtHand' }, { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, upTo: true }, to: 'mana' }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1 }, to: 'hand' }] }] })],
  [/^このクリーチャーがパワー(\d+)以上のクリーチャーを攻撃する時、このターン、このクリーチャーのパワーを\+(\d+)する$/, (m) =>
    on({ when: 'onAttack', condition: { type: 'attackingCreature', filter: { minPower: +m[1] } }, effects: [{ type: 'powerMod', target: 'self', amount: +m[2] }] })],
  [/^自分のクリーチャーが攻撃された時、自分の手札を1枚捨ててもよい。そうしたら、このターン、そのクリーチャーのパワーを\+(\d+)する$/, (m) =>
    on({ when: 'onAnyAttacked', who: 'self', optional: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }, { type: 'powerMod', target: { ...own('all'), ref: 'event' }, amount: +m[1] }] })],
  [/^このクリーチャーが出た時、自分のクリーチャー1体と、自分のマナゾーンからカードを1枚選び、墓地に置く。その後、相手は自身のクリーチャー1体と、自身のマナゾーンからカードを1枚選び、(?:持ち主の)?墓地に置く$/, () =>
    on({ when: 'onSummon', effects: (['self', 'opponent'] as const).flatMap((owner): EffectDef[] => {
      const by = owner === 'opponent' ? { chooser: 'opponent' as const } : {};
      return [{ type: 'destroy', target: { owner, zone: 'battle', count: 1, ...by } }, { type: 'move', target: { owner, zone: 'mana', count: 1, ...by }, to: 'graveyard' }];
    }) })],
  [/^各プレイヤーは自身のクリーチャーを1体(?:ずつ)?選ぶ。その後、その他のクリーチャーをすべてタップする$/, () =>
    cast(...(['self', 'opponent'] as const).flatMap((owner): EffectDef[] => [
      { type: 'choose', target: { owner, zone: 'battle', count: 1, ...(owner === 'opponent' ? { chooser: 'opponent' as const } : {}) } },
      { type: 'tap', target: { ...all(owner, 'battle'), exceptChosen: true } },
    ]))],
  [/^相手のクリーチャーが攻撃する時、このクリーチャーは可能(?:であれば|なら)ブロックする$/, () => ({ keywords: { mustBlock: true } })],
  [/^相手はこのクリーチャーをタップできない$/, () => statics({ type: 'tapProtected', onlySelf: true })],
  [/^このクリーチャーが出た時、自分の山札の上から(\d+)枚まで見て、好きな順[番序]で山札に戻す$/, (m) => on({ when: 'onSummon', effects: [{ type: 'lookAtTop', count: +m[1], pickCount: +m[1], pickTo: 'deckTop', restTo: 'top', ordered: true }] })],
  [/^各プレイヤーは、?相手の手札を1枚見ないで選び、捨てさせる$/, () => cast({ type: 'discardRandom', count: 1 }, { type: 'discardRandom', count: 1, self: true })],
  // ── DM-11 ──
  [/^このクリーチャーが出た時、各プレイヤーは自身の「ウェーブストライカー」を持つクリーチャー1体につき1枚カードを引く$/, () => {
    const wave = (who: 'self' | 'opponent'): EffectDef => ({ type: 'repeat', per: { who, zone: 'battle', filter: { hasKeyword: 'waveStriker' } }, unit: 1, effects: [{ type: 'draw', count: 1, ...(who === 'opponent' ? { who } : {}) }] });
    return on({ when: 'onSummon', effects: [wave('self'), wave('opponent')] });
  }],
  // 選んだ2つのうち、相手が1つを手札に戻し、残りを墓地に置く
  [/^相手のクリーチャーを2体選ぶ。相手はその中から1体選んで自身の手札に戻し、もう1体を破壊する。その後、自分は相手のマナゾーンからカードを2枚選ぶ。相手はその中から1枚選んで自身の手札に戻し、もう1枚を(?:持ち主の)?墓地に置く$/, () =>
    cast(...(['battle', 'mana'] as const).flatMap((zone): EffectDef[] => [
      { type: 'choose', target: { owner: 'opponent', zone, count: 2 } },
      { type: 'move', keepChosen: true, target: { owner: 'opponent', zone, count: 1, ref: 'chosen', refPick: true, chooser: 'opponent' }, to: 'hand' },
      zone === 'battle' ? { type: 'destroy', target: { ...all('opponent', zone), ref: 'chosen' } } : { type: 'move', target: { ...all('opponent', zone), ref: 'chosen' }, to: 'graveyard' },
    ]))],
  [/^相手のシールドが自分のシールドより多ければ、この呪文を唱えることができる$/, () => ({ keywords: { castCondition: foeHasMore('shield') } })],
  [/^自分のシールドと同じ枚数のシールドを、相手は自身のシールドゾーンから選ぶ。相手は残りのシールドを(?:持ち主の)?手札に加える/, () =>
    cast({ type: 'choose', target: all('self', 'shield') }, { type: 'choose', target: { owner: 'opponent', zone: 'shield', count: 99, countOfChosen: true, countExact: true, chooser: 'opponent' } }, { type: 'move', target: { ...all('opponent', 'shield'), exceptChosen: true }, to: 'hand', shieldTrigger: true })],
  [/^相手がそのクリーチャーを墓地に置いた時、自分の山札を見る。その中から、墓地に置かれた相手のクリーチャーとコストが同じクリーチャーを1体選び、バトルゾーンに出してもよい。その後、山札をシャッフルする$/, () =>
    cast({ type: 'conditional', condition: { type: 'chosenMatches', any: true, filter: {} }, then: [{ type: 'numberFromChosen' }, { type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { cardType: 'creature', costIsChosenNumber: true }, pickTo: 'battle', restTo: 'shuffle' }] })],
  [/^各プレイヤーは自身のターンのはじめに、自身のクリーチャーを1体破壊する$/, () =>
    on(...(['self', 'opponent'] as const).map((who): TriggeredAbility => ({ when: 'onTurnStart', who, effects: [{ type: 'destroy', target: { owner: who, zone: 'battle', count: 1, chooser: 'owner' } }] })))],
  [/^相手のタップしているクリーチャーを2体まで選ぶ。選んだクリーチャーの合計パワーの方が、このクリーチャーのパワーより小さければ、選んだクリーチャーを破壊する$/, () =>
    cast({ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 2, upTo: true, filter: { tapped: true }, totalPowerBelowSource: true } })],
  [/^文明を1つ選ぶ。次の自分のターンのはじめまで、その文明のクリーチャーは自分を攻撃できない$/, () =>
    cast({ type: 'chooseOne', options: Object.entries(CIV).map(([label, civilization]) => ({ label, effects: [{ type: 'turnStatic', untilNextTurn: true, static: { type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'opponent', filter: { civilization } } } }] })) })],
  [/^相手のターン中に自分のクリーチャーが破壊された時、カードを1枚引いてもよい$/, () =>
    on(...(['onDestroyed', 'onOtherDestroyed'] as const).map((when): TriggeredAbility => ({ when, ...(when === 'onOtherDestroyed' ? { who: 'self' as const } : {}), condition: { type: 'opponentTurn' }, optional: true, effects: [{ type: 'draw', count: 1 }] })))],
  [/^クリーチャーは、?ターンのはじめにアンタップされない$/, () => statics({ type: 'grantKeyword', keywords: { noUntap: true }, appliesTo: { owner: 'any' } })],
  [/^各プレイヤーは自身のターンのはじめにカードをアンタップした時、自身のマナゾーンのカードを好きな数タップしてもよい。このようにしてタップしたカード2枚につき、自身のクリーチャー1体をアンタップする$/, () =>
    on(...(['self', 'opponent'] as const).map((who): TriggeredAbility => ({ when: 'onTurnStart', who, effects: [
      { type: 'tap', target: { owner: who, zone: 'mana', count: 99, upTo: true, filter: { untapped: true }, chooser: 'owner' } },
      { type: 'repeat', per: 'chosen', unit: 2, effects: [{ type: 'untap', target: { owner: who, zone: 'battle', count: 1, filter: { tapped: true }, chooser: 'owner' } }] },
    ] })))],
  [/^数字を(?:1つ|ひとつ)選ぶ。自分の手札を相手に見せ、その中から選んだ数字と同じコストのカードをすべて捨てる。その後、相手は自身の手札を見せ、その中から選んだ数字と同じコストのカードをすべて捨てる$/, () =>
    cast({ type: 'chooseNumber' }, ...(['self', 'opponent'] as const).map((owner): EffectDef => ({ type: 'move', target: { ...all(owner, 'hand'), filter: { costIsChosenNumber: true } }, to: 'graveyard' })))],
  // 「能力」＝タップして使う能力（公式データでは [T] の印が落ちている）
  [/^誰も、?自身のクリーチャーの能力を使うことはできない$/, () => statics({ type: 'noTapAbilities' })],
  [/^このクリーチャーが出た時、すべての進化クリーチャーの上から1枚を、?持ち主のマナゾーンに置く$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'destroyTopCard', target: { owner: 'any', zone: 'battle', count: 'all', filter: { evolution: true } }, to: 'mana' }] })],
  [/^自分の山札の上から4枚を表向きにする。その中から「ブロッカー」を持つカードを(?:自分の)?手札に加え、他の3枚を好きな順番で(?:自分の)?山札の一番下に戻す$/, () =>
    cast({ type: 'lookAtTop', count: 4, pickCount: 4, pickAll: true, pickFilter: { hasKeyword: 'blocker' }, pickTo: 'hand', restTo: 'deckBottom' })],
  [/^このターン、相手のクリーチャーが破壊された時、相手は自身のマナゾーンからカードを1枚選び、(?:持ち主の)?墓地に置く。その後、相手は自身のシールドを1[枚つ]選び、(?:持ち主の)?墓地に置く$/, () =>
    cast({ type: 'turnStatic', static: { type: 'onDestroyedThisTurn', who: 'opponent', effects: (['mana', 'shield'] as const).map((zone): EffectDef => ({ type: 'move', target: { owner: 'opponent', zone, count: 1, chooser: 'opponent' }, to: 'graveyard' })) } })],
  [/^このターン、自分のクリーチャーを召喚した時、自分の山札を見る。その中から、?召喚したクリーチャーと同じ名前のクリーチャーを1体選び、バトルゾーンに出してもよい。その後、山札をシャッフルする$/, () =>
    cast({ type: 'turnStatic', static: { type: 'onPlayThisTurn', filter: { cardType: 'creature' }, effects: [{ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { cardType: 'creature', sameNameAsSubject: true }, pickTo: 'battle', restTo: 'shuffle' }] } })],
  [/^このクリーチャーのパワーを\+(\d+)する。このクリーチャーが破壊される時、墓地に置くかわりに(?:自分の)?手札に戻す$/, (m) =>
    ({ statics: [{ type: 'powerMod', amount: +m[1], appliesTo: { owner: 'self', onlySelf: true } }], replacements: [{ event: 'destroyed', subject: 'self', instead: 'toHand' }] })],
  [/^このクリーチャーのパワーは\+(\d+)され、(?:タップされていない|アンタップしている)クリーチャーを攻撃できる$/, (m) =>
    statics({ type: 'powerMod', amount: +m[1], appliesTo: { owner: 'self', onlySelf: true } }, { type: 'grantKeyword', keywords: { attackUntapped: true }, appliesTo: { owner: 'self', onlySelf: true } })],
  [/^このクリーチャーが出た時、相手の山札の上から1枚(?:目)?を見る$/, () => on({ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 1, pickCount: 0, pickTo: 'none', restTo: 'top', deckOf: 'opponent' }] })],
  [/^このクリーチャーがクリーチャーを攻撃する時、このターン、このクリーチャーのパワーを\+(\d+)する$/, (m) =>
    on({ when: 'onAttack', condition: { type: 'attackingCreature', filter: {} }, effects: [{ type: 'powerMod', target: 'self', amount: +m[1] }] })],
  // ── DM-23 ──
  [/^このクリーチャーが出た時、進化クリーチャーの下にあるカードをすべて、持ち主の墓地に置く$/, () => on({ when: 'onSummon', effects: [{ type: 'stripAllUnder' }] })],
  [/^自分の山札を見る。その中から好きなカードを1枚、自分の手札に加えてもよい。その後、山札をシャッフルする$/, () => cast({ type: 'move', target: { owner: 'self', zone: 'deck', count: 1, upTo: true }, to: 'hand' }, { type: 'shuffleDeck' })],
  [/^このクリーチャーがブロックする時、バトルの後、このクリーチャーをアンタップする$/, () => ({ abilities: [{ when: 'onBlock', effects: [{ type: 'atAttackEnd', effects: [{ type: 'selfAction', action: 'untap' }] }] }] })],
  [/^(?:メテオバーン[:：-])?このクリーチャーがバトルゾーンを離れる時、かわりにこのクリーチャーの下にあるカードを1枚(?:選び)?墓地に置いてもよい。そうしたら、このクリーチャーはバトルゾーンに(?:留まる|とどまる)$/, () =>
    ({ replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'payCards', pay: { from: 'under', count: 1, to: 'graveyard' }, optional: true }] })],
  [/^このクリーチャーが出た時、(ティラノ・ドレイク)の上に置いた場合、相手の手札を見てその中から1枚選び、捨てさせる$/, (m) =>
    on({ when: 'onSummon', condition: { type: 'underHas', filter: { race: m[1] } }, effects: [{ type: 'lookAtHand' }, { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'controller' }, to: 'graveyard' }] })],
  [/^このクリーチャーが攻撃する時、このクリーチャーの下にあるカードをすべて見せてもよい。その中にドラゴンがあれば、相手のアンタップしているクリーチャーを1体破壊する$/, () =>
    on({ when: 'onAttack', optional: true, condition: { type: 'underHas', filter: { race: 'ドラゴン' } }, effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { tapped: false } } }] })],
  [/^このクリーチャーが出た時、自分の(.+?)1体につき相手のクリーチャーを1体選んでもよい$/, (m) =>
    on({ when: 'onSummon', effects: [{ type: 'repeat', per: { who: 'self', zone: 'battle', filter: { race: m[1] } }, unit: 1, effects: [{ type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { tapped: false } } }] }] })],
  [/^選んだクリーチャーをすべてタップする$/, () => cast({ type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'chosen' } })],
  [/^このクリーチャーが出た時、自分の(.+?)と同じ数だけ、自分の山札の上にあるカードを見る。その中から1枚を自分の手札に加え、残りを好きな順序で山札の一番下に戻す$/, (m) =>
    on({ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 0, countOf: { who: 'self', zone: 'battle', filter: { race: m[1] } }, pickCount: 1, mustPick: true, pickTo: 'hand', restTo: 'deckBottom', ordered: true }] })],
  [/^相手が「S・トリガー」を使った時、カードを2枚まで引いてもよい$/, () => on({ when: 'onShieldTriggerUsed', who: 'opponent', effects: [{ type: 'draw', count: 2, upTo: true }] })],
  [/^相手が「S・トリガー」を使った時、自分の山札の上から1枚をマナゾーンに置いてもよい$/, () => on({ when: 'onShieldTriggerUsed', who: 'opponent', optional: true, effects: [{ type: 'addManaFromDeck', count: 1 }] })],
  [/^相手は、自身のシールドの「S・トリガー」を使った時、手札を1枚選び、捨てる$/, () => on({ when: 'onShieldTriggerUsed', who: 'opponent', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'graveyard' }] })],
  [/^このクリーチャーが出た時、ターンの終わりまで、相手のタップしているクリーチャーすべてのパワーを、自分の(.+?)1体につき-(\d+)する$/, (m) =>
    on({ when: 'onSummon', effects: [{ type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { tapped: true } }, amount: -Number(m[2]), perCount: { who: 'self', zone: 'battle', filter: { race: m[1] } } }] })],
  [/^このクリーチャーが出た時、相手は種族を1つ選ぶ。選ばれた種族以外のクリーチャーとバトルする時、自分のクリーチャーのパワーを\+(\d+)する$/, (m) =>
    ({ abilities: [{ when: 'onSummon', effects: [{ type: 'chooseRace', byOpponent: true }] }], statics: [{ type: 'powerMod', amount: +m[1], battleOnly: true, vsNotChosenRace: true, appliesTo: { owner: 'self' } }] })],
  [/^このクリーチャーが出た時、自分のシールドを3枚まで見る$/, () => on({ when: 'onSummon', effects: [] })],
  [/^その中から、コスト(\d+)以下の(.+?)を1体、バトルゾーンに出してもよい。そうしたら、自分の山札の上から1枚を、裏向きにして自分のシールドに加える$/, (m) =>
    cast({ type: 'move', target: { owner: 'self', zone: 'shield', count: 1, upTo: true, filter: { maxCost: +m[1], race: m[2], cardType: 'creature' } }, to: 'battle' }, { type: 'ifChosen', then: [{ type: 'deckTopTo', count: 1, to: 'shield' }] })],
  [/^自分のマナゾーンのカードが、相手によって墓地に置かれる時、そのカードをマナゾーンに戻してもよい$/, () =>
    on({ when: 'onManaBuriedByFoe', optional: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'event' }, to: 'mana' }] })],
  [/^このクリーチャーが出た時、自分の山札の上から3枚を見る。その中から、コスト(\d+)以下の(.+?)を1体バトルゾーンに出し、残りを好きな順序で山札の上に戻してもよい$/, (m) =>
    on({ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: { maxCost: +m[1], race: m[2], cardType: 'creature' }, pickTo: 'battle', restTo: 'top', ordered: true }] })],
  [/^相手のターン中、自分の他の(.+?)が破壊された時、相手は自身のシールドを1枚選び、持ち主の墓地に置く$/, (m) =>
    on({ when: 'onOtherDestroyed', who: 'self', filter: { race: m[1] }, condition: { type: 'opponentTurn' }, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 1, chooser: 'owner' }, to: 'graveyard' }] })],
  [/^このクリーチャーが出た時、コスト(\d+)以下の(.+?)の中から1体を破壊してもよい$/, (m) =>
    on({ when: 'onSummon', effects: [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, filter: { maxCost: +m[1], anyOf: m[2].split('、').map((race) => ({ race })) } } }] })],
  [/^このクリーチャーが出た時、各プレイヤーは自身の山札の上から1枚を、それぞれのマナゾーンに置く$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'addManaFromDeck', count: 1 }, { type: 'deckTopTo', count: 1, to: 'mana', who: 'opponent' }] })],
  [/^自分の(.+?)または(.+?)が攻撃してブロックされなかった時、相手は自身の手札を1枚選び、捨てる$/, (m) =>
    on({ when: 'onOwnUnblocked', filter: { anyOf: [{ race: m[1] }, { race: m[2] }] }, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'graveyard' }] })],
  [/^自分の(.+?)または(.+?)が破壊される時、墓地に置くかわりに自分のマナゾーンに置いてもよい$/, (m) =>
    ({ replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: { anyOf: [{ race: m[1] }, { race: m[2] }] }, instead: 'toMana', optional: true }] })],
  // ── DM-22 ──
  [/^自分の(ドリームメイト)の召喚コストを(\d+)少なくしてもよい。ただし、コストは1より小さくならない$/, (m) => statics({ type: 'costMod', amount: -Number(m[2]), minCost: 1, appliesTo: { owner: 'self', filter: { race: m[1], cardType: 'creature' } } })],
  [/^進化クリーチャーを1体選び、その下にあるカードをすべて、持ち主の手札に戻す$/, () => cast({ type: 'choose', target: { owner: 'any', zone: 'battle', count: 1, filter: { cardType: 'evolution' } } }, { type: 'returnUnderOfChosen' })],
  [/^いずれかのマナゾーンからカードを1枚選び、持ち主の山札の一番上に置く$/, () => cast({ type: 'move', target: { owner: 'any', zone: 'mana', count: 1 }, to: 'deckTop' })],
  [/^自分の他のクリーチャーが破壊される時、墓地に置くかわりにこのクリーチャーの下に置いてもよい$/, () => ({ replacements: [{ event: 'destroyed', subject: 'otherOwn', instead: 'underSource', optional: true }] })],
  [/^(?:メガ)?(?:メテオバーン6[:：-])?このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを6枚、墓地に置いてもよい。そうしたら、相手は自身のクリーチャーすべてとマナゾーンにあるカードすべてを手札に戻す$/, () =>
    on({ when: 'onAttack', condition: { type: 'underCount', min: 6 }, optional: true, effects: [{ type: 'discardUnder', count: 6 }, { type: 'move', target: all('opponent', 'battle'), to: 'hand' }, { type: 'move', target: all('opponent', 'mana'), to: 'hand' }] })],
  [/^このクリーチャーが攻撃する時、自分の山札の上から1枚を表向きにする。そのカードがコスト(\d+)以下の呪文であれば、コストを支払わずにすぐに唱えてもよい。それ以外のカードの場合は墓地に置く$/, (m) =>
    on({ when: 'onAttack', effects: [{ type: 'revealTopUse', count: 1, filter: { cardType: 'spell', maxCost: +m[1] }, restTo: 'graveyard' }] })],
  [/^このクリーチャーが出た時、プレイヤーをひとり選ぶ。そのプレイヤーのクリーチャーを1体破壊してもよい。そうしたら、そのプレイヤーの墓地から、《(.+?)》以外の進化ではないクリーチャーを1体選び、バトルゾーンに出す$/, (m) =>
    on({ when: 'onSummon', effects: [{ type: 'chooseOne', options: (['self', 'opponent'] as const).map((owner) => ({ label: owner === 'self' ? '自分' : '相手', effects: [{ type: 'destroy', target: { owner, zone: 'battle', count: 1, upTo: true } }, { type: 'ifChosen', then: [{ type: 'move', target: { owner, zone: 'graveyard', count: 1, filter: { cardType: 'creature', nonEvolution: true, not: { nameIncludes: m[1] } } }, to: 'battle' }] }] })) }] })],
  [/^このクリーチャーが出た時、(ティラノ・ドレイク)の上に置いた場合、相手のパワー(\d+)以下のクリーチャーを1体破壊する$/, (m) =>
    on({ when: 'onSummon', condition: { type: 'underHas', filter: { race: m[1] } }, effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { maxPower: +m[2] } } }] })],
  [/^このクリーチャーが攻撃する時、このクリーチャーの下にあるカードをすべて見せてもよい。その中にドラゴンがあれば、(.+?)か(.+?)以外の、このクリーチャーよりパワーが小さい相手のクリーチャーを1体破壊する$/, (m) =>
    on({ when: 'onAttack', optional: true, condition: { type: 'underHas', filter: { race: 'ドラゴン' } }, effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, maxPowerBelowSource: true, filter: { not: { anyOf: [{ race: m[1] }, { race: m[2] }] } } } }] })],
  [/^このクリーチャーが攻撃またはブロックする時、カードを1枚、自分のマナゾーンから手札に戻してもよい$/, () =>
    ({ abilities: (['onAttack', 'onBlock'] as const).map((when) => ({ when, effects: [{ type: 'move' as const, target: { owner: 'self' as const, zone: 'mana' as const, count: 1, upTo: true }, to: 'hand' as const }] })) })],
  [/^このクリーチャーが出た時、自分の進化クリーチャーを1体選ぶ。そうしたら、自分の山札を見てその中からクリーチャーを(\d+)体まで選び、相手に見せてから、選んだ進化クリーチャーの下に置いてもよい。その後、山札をシャッフルする$/, (m) =>
    on({ when: 'onSummon', effects: [{ type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'evolution' } } }, { type: 'deckUnderChosen', count: +m[1] }] })],
  [/^このクリーチャーが攻撃する時、相手の手札を見てその中から1枚選んでもよい。相手はそれを捨てる$/, () =>
    on({ when: 'onAttack', effects: [{ type: 'lookAtHand' }, { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, upTo: true, chooser: 'controller' }, to: 'graveyard' }] })],
  [/^各プレイヤーは、墓地のクリーチャーをすべて、持ち主の手札に戻す$/, () => cast(...(['self', 'opponent'] as const).map((owner): EffectDef => ({ type: 'move', target: { owner, zone: 'graveyard', count: 'all', filter: { cardType: 'creature' } }, to: 'hand' })))],
  [/^相手のクリーチャーを1体破壊する。その後、自分の(ドラゴン)または(フェニックス)1体につき、相手のクリーチャーを1体、追加で破壊する$/, (m) =>
    cast({ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1 } }, { type: 'repeat', per: { who: 'self', zone: 'battle', filter: { anyOf: [{ race: m[1] }, { race: m[2] }] } }, unit: 1, effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1 } }] })],
  [/^自分の(ドラゴン)がバトルゾーンを離れる時、自分の山札の一枚目を墓地に置く。そのカードが\1または(ファイアー・バード)であれば、自分の\1はバトルゾーンを離れずにとどまる$/, (m) =>
    ({ replacements: [{ event: 'leaveBattle', subject: 'anyOwn', filter: { race: m[1] }, instead: 'millCheck', millFilter: { anyOf: [{ race: m[1] }, { race: m[2] }] } }] })],
  [/^攻撃中、タップしている自分の他のクリーチャーすべてのパワーを、このクリーチャーのパワーに加える$/, () =>
    statics({ type: 'powerMod', amount: 0, addOtherTapped: true, attackingOnly: true, appliesTo: { owner: 'self', onlySelf: true } })],
  [/^相手が(?:バトルゾーンの)?クリーチャーを選ぶ時、このクリーチャーは選べない$/, () => ({ keywords: { untargetable: true } })],
  [/^このターン、自分のクリーチャーが破壊される時、墓地に置かれるかわりにバトルゾーンにとどまる$/, () =>
    cast({ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { indestructible: true }, appliesTo: { owner: 'self', filter: { cardType: 'creature' } } } })],
  [/^呪文を唱えるコストは(\d+)多くなる$/, (m) => statics({ type: 'costMod', amount: +m[1], appliesTo: { owner: 'any', filter: { cardType: 'spell' } } })],
  [/^自分の山札の上から3枚を表向きにする。その中にドラゴンがあれば1体手札に加え、残りを好きな順序で自分の山札の一番下に戻す。3枚ともドラゴンでない場合、この呪文を唱えた後、墓地に置くかわりに自分の手札に戻す$/, () =>
    cast({ type: 'lookAtTop', count: 3, pickCount: 1, pickFilter: { race: 'ドラゴン' }, mustPick: true, pickTo: 'hand', restTo: 'deckBottom', ordered: true }, { type: 'ifChosen', then: [], else: [{ type: 'selfAction', action: 'toHand' }] })],
  [/^自分のシールドをすべて裏向きにし、シャッフルして並べる$/, () => cast({ type: 'shuffleShields' })],
  [/^相手のパワー(\d+)以下のクリーチャーを1体、または、相手のタップしているパワー(\d+)以下のクリーチャーを1体、破壊する$/, (m) =>
    cast({ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { anyOf: [{ maxPower: +m[1] }, { tapped: true, maxPower: +m[2] }] } } })],
  [/^このクリーチャーがブロックされた時、このクリーチャーは相手のシールドを1枚ブレイクする$/, () => on({ when: 'onBlocked', effects: [{ type: 'breakShields', count: 1 }] })],
  [/^自分の光の呪文を唱える時、カードを1枚引いてもよい$/, () => on({ when: 'onSpellCast', who: 'self', filter: { civilization: 'light' }, optional: true, effects: [{ type: 'draw', count: 1 }] })],
  [/^このクリーチャーが破壊された時、自分のクリーチャー1体をアンタップする$/, () => on({ when: 'onDestroyed', effects: [{ type: 'untap', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature', tapped: true } } }] })],
  [/^(ドラゴン)をバトルゾーンに出した時、カードを1枚引いてもよい$/, (m) => on({ when: 'onOtherSummon', who: 'self', filter: { race: m[1] }, optional: true, effects: [{ type: 'draw', count: 1 }] })],
  [/^このクリーチャーは、進化クリーチャーまたは(ドラゴン)をブロックできない$/, (m) => ({ keywords: { cannotBlockFilter: { anyOf: [{ cardType: 'evolution' }, { race: m[1] }] } } })],
  [/^自分の山札の上から(\d+)枚を見る。その中から好きな数を好きな順序で山札の上に戻し、残りを好きな順序で山札の下に戻す$/, (m) =>
    cast({ type: 'lookAtTop', count: +m[1], pickCount: +m[1], pickTo: 'deckTop', restTo: 'deckBottom', ordered: true })],
  [/^このクリーチャーが出た時、自分の山札の上から2枚を表向きにする。その中から1枚を山札の一番上に裏向きにして置き、残りを墓地に置く$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 2, pickCount: 1, mustPick: true, pickTo: 'deckTop', restTo: 'graveyard' }] })],
  [/^クリーチャーを1体、自分の墓地から手札に戻す。そのクリーチャーが(ドラゴン)であれば、クリーチャーをもう1体、自分の墓地から手札に戻してもよい$/, (m) => {
    const back = (upTo: boolean): EffectDef => ({ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo, filter: { cardType: 'creature' } }, to: 'hand' });
    return cast(back(false), { type: 'ifChosen', then: [], else: [] }, { type: 'conditional', condition: { type: 'chosenMatches', filter: { race: m[1] } }, then: [back(true)] });
  }],
  [/^このクリーチャーは出た時|^このターン、このクリーチャーはシールドをもう1枚ブレイクする$/, () => cast({ type: 'grantKeyword', target: 'self', keywords: { extraBreak: 1 } })],
  // ── DM-21 ──
  [/^(.+?)と(.+?)以外のクリーチャーは、ブロックできない$/, (m) => statics({ type: 'grantKeyword', keywords: { cannotBlock: true }, appliesTo: { owner: 'any', filter: { not: { anyOf: [{ race: m[1] }, { race: m[2] }] } } } })],
  [/^すべての(.+?)と(.+?)はすべて「ブロッカー」を得る$/, (m) => statics({ type: 'grantKeyword', keywords: { blocker: true }, appliesTo: { owner: 'any', filter: { anyOf: [{ race: m[1] }, { race: m[2] }] } } })],
  [/^バトルゾーンと墓地にある自分の(.+?)はすべて、種族にデーモン・コマンドを追加する$/, (m) => statics({ type: 'addRace', race: 'デーモン・コマンド', ofRace: m[1], alsoGrave: true })],
  [/^このクリーチャーが破壊される時、自分の他の(.+?)1体をかわりに破壊してもよい$/, (m) => ({ replacements: [{ event: 'destroyed', subject: 'self', instead: 'destroyOther', byFilter: { race: m[1] }, optional: true }] })],
  [/^自分のターンのはじめに、バトルゾーンに自分の《(.+?)》が1体もなければ、カードを2枚、自分のマナゾーンから墓地に置く$/, (m) =>
    on({ when: 'onTurnStart', who: 'self', condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { nameIncludes: m[1] } }, op: '<', right: 1 }, effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 2 }, to: 'graveyard' }] })],
  [/^自分の(.+?)と(.+?)はすべて、「W・ブレイカー」を得る$/, (m) => statics({ type: 'grantKeyword', keywords: { breaker: 2 }, appliesTo: { owner: 'self', filter: { anyOf: [{ race: m[1] }, { race: m[2] }] } } })],
  [/^自分の手札またはマナゾーンのカードを1枚、裏向きにして自分のシールドゾーンに加える$/, () => cast({ type: 'move', target: { owner: 'self', zone: 'hand', extraZones: ['mana'], count: 1 }, to: 'shield' })],
  [/^相手のクリーチャーが自分のシールドをブレイクする時、そのシールドを手札に加えるかわりに墓地に置いてもよい。そうしたら、そのシールドをブレイクしたクリーチャーを破壊する$/, () => statics({ type: 'foeBreakMayBurn' })],
  [/^相手のターン中にこのクリーチャーが手札から捨てられる時、墓地に置くかわりにバトルゾーンに出してもよい$/, () => ({ keywords: { discardToBattle: 'may' } })],
  [/^相手に種族を1つ選ばせる。相手の、選ばれた種族以外のクリーチャーをすべてタップする$/, () => cast({ type: 'chooseRace', byOpponent: true, tapOthers: true })],
  [/^このクリーチャーが出た時、タップした(.+?)のいずれかよりパワーが小さい相手のクリーチャーを1体、バトルゾーンから選ぶ。そのクリーチャーを持ち主の手札に戻す$/, (m) =>
    on({ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, maxPowerBelowPaid: m[1] }, to: 'hand' }] })],
  [/^このクリーチャーが出た時、タップした(.+?)のいずれかよりパワーが小さい相手のクリーチャーを1体破壊する$/, (m) =>
    on({ when: 'onSummon', effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, maxPowerBelowPaid: m[1] } }] })],
  [/^クリーチャーを1体選び、そのコスト1体につき、カードを1枚引く$/, () => cast({ type: 'choose', target: { owner: 'any', zone: 'battle', count: 1 } }, { type: 'repeat', per: 'chosenCost', unit: 1, effects: [{ type: 'draw', count: 1 }] })],
  [/^相手は、次の自身のターンにクリーチャーを召喚できず、呪文を唱えることもできない$/, () =>
    cast(...(['cannotSummon', 'cannotCast'] as const).map((type): EffectDef => ({ type: 'turnStatic', static: { type, who: 'opponent' }, untilNextTurn: true, onlyOpponentTurn: true })))],
  [/^相手のシールドを1枚選び、表向きにする。そのカードが「S・トリガー」付きであれば、持ち主の墓地に置く。それ以外なら、裏向きにする$/, () =>
    cast({ type: 'flipShieldFace', target: { owner: 'opponent', zone: 'shield', count: 1 } }, { type: 'move', keepChosen: true, target: { owner: 'opponent', zone: 'shield', count: 'all', ref: 'chosen', filter: { hasKeyword: 'shieldTrigger' } }, to: 'graveyard' }, { type: 'flipShieldFace', target: { owner: 'opponent', zone: 'shield', count: 'all', ref: 'chosen', filter: { faceUp: true } } })],
  [/^このクリーチャーがバトルを始める時、自分の他の(.+?)をかわりにバトルさせてもよい$/, (m) => ({ keywords: { battleProxy: m[1] } })],
  [/^相手がクリーチャーを選ぶ時、バトルゾーンに自分の(.+?)が1体以上あれば、相手はこのクリーチャーは選べない$/, (m) =>
    statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { race: m[1] } }, op: '>=', right: 1 } })],
  [/^種族を1つ選ぶ。自分の山札を見る。その中から選んだ種族を持ち名前が異なるクリーチャーを3体選んで相手に見せる。山札をシャッフルしてからその3体を好きな順序で山札の一番上に戻す$/, () =>
    cast({ type: 'chooseRace' }, { type: 'choose', target: { owner: 'self', zone: 'deck', count: 3, upTo: true, filter: { cardType: 'creature', raceIsChosen: true, distinctNames: true } }, reveal: true }, { type: 'shuffleDeck' }, { type: 'move', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen' }, to: 'deckTop' })],
  [/^このクリーチャーが出た時、相手のシールドを1つ選び、見る。それを持ち主の墓地に置いてもよい。そうしたら、相手は自身の山札の上から1枚を裏向きのままシールドに加える$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'choose', target: { owner: 'opponent', zone: 'shield', count: 1 }, reveal: true }, { type: 'optional', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 'all', ref: 'chosen' }, to: 'graveyard' }, { type: 'deckTopTo', count: 1, to: 'shield', who: 'opponent' }] }] })],
  [/^自分の(.+?)がブロックされた時、バトルの後、ブロックしたクリーチャーを破壊する$/, (m) => statics({ type: 'grantKeyword', keywords: { destroysBlocker: true }, appliesTo: { owner: 'self', filter: { race: m[1] } } })],
  [/^このクリーチャーが出た時、自分の山札の上から(\d+)枚を表向きにする。その中にあるすべての(.+?)と(.+?)を自分の(手札に加え|墓地に置き)、残りを好きな順序で山札の一番下に戻す(。表向きにしたカードの中に.+?がなければ、このクリーチャーを破壊する)?$/, (m) =>
    on({ when: 'onSummon', effects: [{ type: 'lookAtTop', count: +m[1], pickCount: +m[1], pickAll: true, pickFilter: { anyOf: [{ race: m[2] }, { race: m[3] }] }, pickTo: m[4] === '手札に加え' ? 'hand' : 'graveyard', restTo: 'deckBottom' }, ...(m[5] ? [{ type: 'ifChosen', then: [], else: [{ type: 'selfAction', action: 'destroy' }] } as EffectDef] : [])] })],
  // ── DM-20 ──
  [/^(このクリーチャーが出た時、)このターン、このクリーチャーがブレイクしたシールドの「S・トリガー」を相手は使えない$/, () => on({ when: 'onSummon', effects: [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { breakNoTrigger: true }, appliesTo: { owner: 'self', onlySelf: true } } }] })],
  [/^このクリーチャーが出た時、各プレイヤーは手札をすべて捨てる$/, () => on({ when: 'onSummon', effects: (['self', 'opponent'] as const).map((owner): EffectDef => ({ type: 'move', target: all(owner, 'hand'), to: 'graveyard' })) })],
  [/^このクリーチャーが出た時、プレイヤーをひとり選ぶ。そのプレイヤーは自身の手札を数え、山札に加えてシャッフルし、その後、同じ枚数のカードを引く$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'chooseOne', options: (['self', 'opponent'] as const).map((owner) => ({ label: owner === 'self' ? '自分' : '相手', effects: [{ type: 'move', target: all(owner, 'hand'), to: 'deckTop' }, { type: 'shuffleDeck', ...(owner === 'opponent' ? { who: owner } : {}) }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 1, ...(owner === 'opponent' ? { who: owner } : {}) }] }] })) }] })],
  [/^このクリーチャーが出た時、シールドを2枚選び、表向きにする$/, () => on({ when: 'onSummon', effects: [{ type: 'flipShieldFace', target: { owner: 'any', zone: 'shield', count: 2 } }] })],
  [/^このクリーチャーが出た時、各プレイヤーは自身のクリーチャー1体につき、カードを1枚引いてもよい$/, () =>
    on({ when: 'onSummon', effects: (['self', 'opponent'] as const).map((who): EffectDef => ({ type: 'repeat', per: { who, zone: 'battle', filter: { cardType: 'creature' } }, unit: 1, effects: [{ type: 'draw', count: 1, upTo: true, ...(who === 'opponent' ? { who } : {}) }] })) })],
  [/^相手が自身のシールドの「S・トリガー」を使う時、自分の山札を見る。その中から「S・トリガー」を持つ呪文を1枚選び、山札をシャッフルした後、その呪文をコストを支払わずに唱えてもよい$/, () =>
    on({ when: 'onShieldTriggerUsed', who: 'opponent', effects: [{ type: 'choose', target: { owner: 'self', zone: 'deck', count: 1, upTo: true, filter: { cardType: 'spell', hasKeyword: 'shieldTrigger' } } }, { type: 'shuffleDeck' }, { type: 'optional', effects: [{ type: 'playFree', as: 'spell', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen' } }] }] })],
  [/^このクリーチャーが攻撃する時、自分の山札の上から(\d+)枚を表向きにしてもよい。その中から([ァ-ヶー・]+)1体と([ァ-ヶー・]+)1体を手札に加え、残りを好きな順序で山札の一番下に戻す$/, (m) =>
    on({ when: 'onAttack', optional: true, effects: [{ type: 'lookAtTop', count: +m[1], pickCount: 1, pickFilter: { race: m[2] }, pickTo: 'hand', more: [{ pickCount: 1, pickFilter: { race: m[3] }, pickTo: 'hand' }], restTo: 'deckBottom', ordered: true }] })],
  [/^相手がカードを引く時、それと同じ枚数のカードを引いてもよい$/, () => on({ when: 'onDraw', who: 'opponent', optional: true, effects: [{ type: 'draw', count: 1 }] })],
  [/^このクリーチャーがタップしている時、相手のクリーチャーはすべて、可能であれば攻撃する$/, () =>
    statics({ type: 'grantKeyword', keywords: { mustAttack: true }, appliesTo: { owner: 'opponent' }, condition: { type: 'selfTapped' } })],
  [/^相手のクリーチャーが攻撃する時、そのクリーチャーのパワーが(\d+)以下であれば破壊する$/, (m) =>
    on({ when: 'onAnyAttacked', who: 'opponent', effects: [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'event', filter: { maxPower: +m[1] } } }] })],
  [/^クリーチャーが、このクリーチャーとのバトルに負けて破壊される時、そのクリーチャーは破壊されずバトルゾーンに留まる$/, () => ({ keywords: { loserStays: true } })],
  [/^相手のクリーチャーが自分を攻撃してブロックされなかった時、このクリーチャーをアンタップしてもよい$/, () => on({ when: 'onFoeUnblockedAtMe', optional: true, effects: [{ type: 'selfAction', action: 'untap' }] })],
  [/^自分のマナゾーンにカードを置いた時、そのカードを墓地に置く$/, () => on({ when: 'onManaPut', who: 'self', effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 'all', ref: 'event' }, to: 'graveyard' }] })],
  [/^このクリーチャーがクリーチャーを攻撃する時、そのクリーチャーを破壊する$/, () => on({ when: 'onAttack', effects: [{ type: 'destroyAttackTarget' }] })],
  [/^自分の墓地にあるカードの枚数と、コストが同じかそれ以下の相手のクリーチャーを1体破壊する$/, () => cast({ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { maxCostCount: { who: 'self', zone: 'graveyard' } } } })],
  [/^自分の([ァ-ヶー・]+)がバトルに勝った時、自分のクリーチャー1体は、このターン「スピードアタッカー」と「W・ブレイカー」を得る$/, (m) => {
    const effects: EffectDef[] = [{ type: 'grantKeyword', target: own(1), keywords: { speedAttacker: true, breaker: 2 } }];
    return { abilities: [{ when: 'onBattleWin', condition: { type: 'selfMatches', filter: { race: m[1] } }, effects }, { when: 'onOtherBattleWin', filter: { race: m[1] }, effects }] };
  }],
  [/^このクリーチャーがタップしている時、誰も呪文を唱えることはできない$/, () => statics({ type: 'cannotCast', who: 'both', filter: {}, condition: { type: 'selfTapped' } })],
  [/^このクリーチャーが破壊された時、相手は進化ではないクリーチャーを1体、自身のマナゾーンから選び、バトルゾーンに出す$/, () =>
    on({ when: 'onDestroyed', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1, chooser: 'owner', filter: { cardType: 'creature', nonEvolution: true } }, to: 'battle' }] })],
  [/^種族を1つ選ぶ。このターン、自分のクリーチャーはすべて、その種族を追加する$/, () => cast({ type: 'chooseRace' }, { type: 'turnStatic', static: { type: 'addRace', race: '{chosen}' } })],
  [/^このクリーチャーのパワーを、相手のクリーチャーの種族1つにつき\+(\d+)する$/, (m) =>
    statics({ type: 'powerMod', amount: +m[1], perCount: { who: 'opponent', zone: 'battle', distinctRaces: {} }, appliesTo: { owner: 'self', onlySelf: true } })],
  [/^このクリーチャーは、パワー(\d+)以下のクリーチャーをブロックできない$/, (m) => ({ keywords: { cannotBlockFilter: { maxPower: +m[1] } } })],
  [/^自分の([ァ-ヶー・]+)を?マナゾーンに置いた時、このターンこのクリーチャーのパワーを\+(\d+)する$/, (m) =>
    on({ when: 'onManaPut', who: 'self', filter: { race: m[1] }, effects: [{ type: 'turnStatic', static: { type: 'powerMod', amount: +m[2], appliesTo: { owner: 'self', onlySelf: true } } }] })],
  [/^このクリーチャーが「ブロッカー」を持つクリーチャーとバトルする時、このクリーチャーのパワーを\+(\d+)する$/, (m) => ({ keywords: { battlePowerVs: { race: '', hasKeyword: 'blocker', amount: +m[1] } } })],
  [/^自分の([ァ-ヶー・]+)がバトルに勝った時、このクリーチャーをタップしてもよい。そうし(?:た場合|たら)、その勝った\1をアンタップする$/, (m) =>
    on({ when: 'onOtherBattleWin', who: 'self', filter: { race: m[1] }, optional: true, condition: { type: 'not', condition: { type: 'selfTapped' } }, effects: [{ type: 'selfAction', action: 'tap' }, { type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'event' } }] })],
  [/^自分のターン中に自分の([ァ-ヶー・]+)か([ァ-ヶー・]+)をバトルゾーンに出していなければ、(?:この|その)ターンの終わりに、このクリーチャーを破壊する$/, (m) =>
    on({ when: 'onTurnEnd', who: 'self', condition: { type: 'not', condition: { type: 'enteredRaceThisTurn', races: [m[1], m[2]] } }, effects: [{ type: 'selfAction', action: 'destroy' }] })],
  [/^自分の([ァ-ヶー・]+)がこのターン攻撃していなければ、このクリーチャーは攻撃できない$/, (m) =>
    statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { race: m[1], attackedThisTurn: true } }, op: '<', right: 1 } })],
  // ── DM-18・19 ──
  [/^(?:自分の)?他のクリーチャーが出た時、このターン、ビーストフォークのパワーを\+(\d+)し、「W・ブレイカー」を与える$/, (m) =>
    on({ when: 'onOtherSummon', who: 'self', effects: [{ type: 'turnStatic', static: { type: 'powerMod', amount: +m[1], appliesTo: { owner: 'any', filter: { race: 'ビーストフォーク' } } } }, ...turn({ breaker: 2 }, 'any', { race: 'ビーストフォーク' })] })],
  [/^このクリーチャーが出た時、自分の手札を(\d+)枚まで、裏向きにして(?:自分の)?シールドに加える。その後、同じ枚数の自分のシールドを選び、(?:自分の)?手札に加える。ただし、その「S・トリガー」は使えない$/, (m) =>
    on({ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: +m[1], upTo: true }, to: 'shield' }, { type: 'move', target: { owner: 'self', zone: 'shield', count: 99, countOfChosen: true, countExact: true }, to: 'hand' }] })],
  [/^このターン、相手プレイヤーを攻撃できない効果はすべて無効になる$/, () => cast(...turn({ attackPlayersAnyway: true }, 'self', {}))],
  [/^各プレイヤーは自身の手札を数え、それぞれの山札に戻してシャッフルし、戻した手札と同じ枚数のカードを引く$/, () =>
    cast(...(['self', 'opponent'] as const).flatMap((owner): EffectDef[] => {
      const who = owner === 'opponent' ? { who: owner } : {};
      return [{ type: 'move', target: all(owner, 'hand'), to: 'deckTop' }, { type: 'shuffleDeck', ...who }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 1, ...who }] }];
    }))],
  [/^(?:メテオバーン[:：-])?このクリーチャーが(?:バトルゾーンを)?離れる時、かわりにこのクリーチャーの下にあるカードを1枚、?(?:選び、)?墓地に置いてもよい$/, () =>
    ({ replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'payCards', pay: { from: 'under', count: 1, to: 'graveyard' }, optional: true }] })],
  [/^自分の、?タップしているクリーチャーのパワーは、攻撃していない時、\+(\d+)される$/, (m) =>
    statics({ type: 'powerMod', amount: +m[1], appliesTo: { owner: 'self', filter: { tapped: true } } }, { type: 'powerMod', amount: -m[1], attackingOnly: true, appliesTo: { owner: 'self', filter: { tapped: true } } })],
  [/^自分のクリーチャーがブロックされた時、その攻撃を中止してもよい。そうしたら、バトルは行われない。ただし、両クリーチャーはタップしたままである$/, () =>
    ({ abilities: (['onBlocked', 'onOwnBlocked'] as const).map((when) => ({ when, optional: true, effects: [{ type: 'cancelAttack' }] })) })],
  [/^(?:メテオバーン[:：-])?呪文の効果が実行される時、このクリーチャーの下にあるカードを1枚、?(?:選び、?)?墓地に置いてもよい。そうしたら、その呪文は効果を失い、持ち主の墓地に置かれる$/, () => statics({ type: 'meteorCounterSpell' })],
  [/^相手のクリーチャーを2体選び、その2体にバトルさせる$/, () => cast({ type: 'fightPair', target: { owner: 'opponent', zone: 'battle', count: 2 } })],
  [/^自分のティラノ・ドレイクは、?パワーが(\d+)以上の時、「W・ブレイカー」を得る$/, (m) => statics({ type: 'grantKeyword', keywords: { breaker: 2 }, appliesTo: { owner: 'self', filter: { minPower: +m[1], race: 'ティラノ・ドレイク' } } })],
  [/^メテオバーン[:：-]クリーチャーが攻撃する時、このクリーチャーの下にあるカードを1枚、?(?:選び、?)?墓地に置いてもよい。そうしたら、(?:バトルゾーンにある)?コスト(\d+)以下のカードを1枚選び、持ち主の手札に戻す$/, (m) =>
    ({ abilities: (['onAttack', 'onOtherAttack'] as const).map((when) => ({ when, ...(when === 'onAttack' ? {} : { who: 'any' as const }), optional: true, effects: [{ type: 'discardUnder', count: 1 }, { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 1, element: true, filter: { maxCost: +m[1] } }, to: 'hand' }] }] })) })],
  [/^自分のティラノ・ドレイクすべてのパワーは2倍される$/, () => statics({ type: 'powerMod', amount: 0, double: true, appliesTo: { owner: 'self', filter: { race: 'ティラノ・ドレイク' } } })],
  [/^自分のドリームメイトが破壊された時、そのドリームメイトと同じ名前のクリーチャーを1体、自分のマナゾーンからバトルゾーンに出してもよい$/, () =>
    ({ abilities: (['onDestroyed', 'onOtherDestroyed'] as const).map((when) => ({ when, ...(when === 'onDestroyed' ? { condition: { type: 'selfMatches' as const, filter: { race: 'ドリームメイト' } } } : { who: 'self' as const, filter: { race: 'ドリームメイト' } }), optional: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1, filter: { cardType: 'creature', sameNameAsSubject: true } }, to: 'battle' }] })) })],
  [/^このクリーチャーが相手プレイヤーを攻撃してブロックされなかった時、グランド・デビルまたはディープ・マリーンを1体、自分の墓地からバトルゾーンに出してもよい。ただし、進化クリーチャーは選べない$/, () =>
    on({ when: 'onUnblocked', optional: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { cardType: 'creature', races: ['グランド・デビル', 'ディープ・マリーン'], nonEvolution: true } }, to: 'battle' }] })],
  [/^このクリーチャーが出た時、シールドを多く持っている方のプレイヤーは自身のシールドを1枚選び、墓地に置く。両プレイヤーのシールドが同じ枚数であれば、それぞれが自身のシールドを1枚選び、(?:持ち主の)?墓地に置く$/, () => {
    const lose = (owner: 'self' | 'opponent'): EffectDef => ({ type: 'move', target: { owner, zone: 'shield', count: 1, chooser: 'owner' }, to: 'graveyard' });
    const cmp = (op: '>' | '<'): Condition => ({ type: 'compare', left: { who: 'self', zone: 'shield' }, op, right: { who: 'opponent', zone: 'shield' } });
    return on({ when: 'onSummon', effects: [{ type: 'conditional', condition: cmp('>'), then: [lose('self')], else: [{ type: 'conditional', condition: cmp('<'), then: [lose('opponent')], else: [lose('self'), lose('opponent')] }] }] });
  }],
  [/^(?:メテオバーン[:：-])?このクリーチャーが攻撃する時、このクリーチャーの下にある、?進化クリーチャーではないカードを1枚選び、バトルゾーンに出してもよい$/, () => on({ when: 'onAttack', optional: true, effects: [{ type: 'discardUnder', count: 1, to: 'battle', nonEvolution: true }] })],
  [/^(?:メテオバーン[:：-])?このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを1枚、自分の手札に加えてもよい$/, () => on({ when: 'onAttack', optional: true, effects: [{ type: 'discardUnder', count: 1, to: 'hand' }] })],
  [/^このクリーチャーが出た時、([ァ-ヶー・]+)と([ァ-ヶー・]+)をすべて、自分の墓地からマナゾーンに置いてもよい$/, (m) =>
    on({ when: 'onSummon', optional: true, effects: [{ type: 'move', target: { ...all('self', 'graveyard'), filter: { races: [m[1], m[2]] } }, to: 'mana' }] })],
  [/^相手のクリーチャーが自分を攻撃してブロックされなかった時、(自分の手札をすべて捨てる|このクリーチャーを破壊する)$/, (m) =>
    on({ when: 'onFoeUnblockedAtMe', effects: [m[1][0] === '自' ? { type: 'move', target: all('self', 'hand'), to: 'graveyard' } : { type: 'selfAction', action: 'destroy' }] })],
  [/^自分が唱える呪文はすべて「サイクロン」を得る$/, () => statics({ type: 'ownSpellsCyclone' })],
  [/^自分のグランド・デビルがシールドをブレイクする時、シールドをブレイクするかわりに、?カード名を1つ選んで言う。その後、相手のシールドを1つ選び、見る。それが選んだカード名と同じカードであれば、(?:持ち主の)?墓地に置く。それ以外のカードであれば、(?:持ち主の)?手札に(?:加える|戻す)$/, () =>
    statics({ type: 'breakBecomes', filter: { race: 'グランド・デビル' }, effects: [{ type: 'chooseName', anyCard: true }, { type: 'choose', target: { owner: 'opponent', zone: 'shield', count: 1 }, reveal: true }, { type: 'conditional', condition: { type: 'chosenMatches', filter: { nameIsChosen: true } }, then: [{ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 'all', ref: 'chosen' }, to: 'graveyard' }], else: [{ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 'all', ref: 'chosen' }, to: 'hand' }] }] })],
  [/^このクリーチャーが攻撃する時、相手の山札の上から1枚(?:目)?を見る。そのカードを、?(?:持ち主の)?山札の一番下に戻してもよい$/, () =>
    on({ when: 'onAttack', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, deckOf: 'opponent', pickTo: 'deckBottom', restTo: 'top' }] })],
  [/^種族を1つ選ぶ。選んだ種族の自分のクリーチャーを、?好きな数破壊する。その後、その数以下の相手のクリーチャーを選び、破壊する$/, () =>
    cast({ type: 'chooseRace' }, { type: 'destroy', target: { ...own(99, CHOSEN), upTo: true } }, { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 99, countOfChosen: true, upTo: true } })],
  [/^種族を1つ選ぶ。選んだ種族の自分のクリーチャーを好きな数、バトルゾーンから自分の手札に戻す。その後、その数以下の相手のクリーチャーをバトルゾーンから選び、持ち主の手札に戻す$/, () =>
    cast({ type: 'chooseRace' }, { type: 'move', target: { ...own(99, CHOSEN), upTo: true }, to: 'hand' }, { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 99, countOfChosen: true, upTo: true }, to: 'hand' })],
  [/^種族を1つ選ぶ。選んだ種族の自分のクリーチャー1体につき、相手の「ブロッカー」を持つクリーチャーを1体、?破壊してもよい$/, () =>
    cast({ type: 'chooseRace' }, { type: 'choose', target: own('all', CHOSEN) }, { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 99, countOfChosen: true, upTo: true, filter: { hasKeyword: 'blocker' } } })],
  [/^種族を1つ選ぶ。このターン、選んだ種族の自分のクリーチャーすべてのパワーは\+(\d+)され、パワーが(\d+)以下のクリーチャーにブロックされない$/, (m) =>
    cast({ type: 'chooseRace' }, { type: 'turnStatic', static: { type: 'powerMod', amount: +m[1], appliesTo: { owner: 'self', filter: CHOSEN } } }, ...turn({ unblockableBy: { maxPower: +m[2] } }, 'self', CHOSEN))],
  [/^自分のブレイブ・スピリットが1体でも(?:ある|いる)?時、自分のティラノ・ドレイクとブレイブ・スピリットは攻撃されない$/, () =>
    statics({ type: 'grantKeyword', keywords: { cannotBeAttacked: true }, appliesTo: { owner: 'self', filter: { races: ['ティラノ・ドレイク', 'ブレイブ・スピリット'] } }, condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { race: 'ブレイブ・スピリット' } }, op: '>=', right: 1 } })],
  [/^このクリーチャーが出た時、相手のマナゾーンにある進化クリーチャーではないクリーチャーを1体選ぶ。相手は、そのクリーチャーと同じカード名の自身のクリーチャーをすべて、バトルゾーンからマナゾーンに置く$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'choose', target: { owner: 'opponent', zone: 'mana', count: 1, filter: { cardType: 'creature', nonEvolution: true } } }, { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { sameNameAsChosen: true } }, to: 'mana' }] }] })],
  [/^このクリーチャーが出た時、このターン、自分のアーク・セラフィムと自分の他のビーストフォークすべてのパワーを\+(\d+)し、「W・ブレイカー」を与える$/, (m) =>
    on({ when: 'onSummon', effects: [{ type: 'choose', target: own('all', { races: ['アーク・セラフィム', 'ビーストフォーク'], excludeSelf: true }) }, { type: 'powerMod', target: CHOSEN_ALL, amount: +m[1] }, { type: 'grantKeyword', target: CHOSEN_ALL, keywords: { breaker: 2 } }] })],
  [/^このクリーチャーが出た時、自分のクリーチャーの数と同じ枚数のカードを自分の山札の上から表向きにする。その中から呪文をすべて手札に加え、それ以外のカードをすべて好きな順番で山札の上に戻す$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'lookAtTop', count: 0, countOf: { who: 'self', zone: 'battle' }, pickCount: 99, pickAll: true, pickFilter: { cardType: 'spell' }, pickTo: 'hand', restTo: 'top' }] })],
  [/^このクリーチャーが出た時、それぞれのマナゾーンからカードを1枚選び、持ち主の山札の一番上に置く$/, () =>
    on({ when: 'onSummon', effects: (['self', 'opponent'] as const).map((owner): EffectDef => ({ type: 'move', target: { owner, zone: 'mana', count: 1 }, to: 'deckTop' })) })],
  [/^自分のグランド・デビルすべてのパワーは\+(\d+)され、ブロックされない$/, (m) =>
    statics({ type: 'powerMod', amount: +m[1], appliesTo: { owner: 'self', filter: { race: 'グランド・デビル' } } }, { type: 'grantKeyword', keywords: { unblockable: true }, appliesTo: { owner: 'self', filter: { race: 'グランド・デビル' } } })],
  [/^自分のグランド・デビルが破壊される時、墓地に置くかわりに自分の手札に戻してもよい$/, () => ({ replacements: [{ event: 'destroyed', subject: 'anyOwn', filter: { race: 'グランド・デビル' }, instead: 'toHand', optional: true }] })],
  [/^このクリーチャーが出た時、カード名を1つ選んで言う。その後、相手の手札を見る。相手は、?その中から、?選ばれたカードと同じ名前のカードをすべて捨てる$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'chooseName', anyCard: true }, { type: 'lookAtHand' }, { type: 'move', target: { ...all('opponent', 'hand'), filter: { nameIsChosen: true } }, to: 'graveyard' }] })],
  [/^このクリーチャーが出た時、自分の《([^》]+)》と《([^》]+)》があれば、(自分の山札を見る。その中から)?《([^》]+)》を1体(取り出して相手に見せ、自分の手札に加える。その後、山札をシャッフルする|、自分の(?:マナゾーン|墓地)から手札に戻してもよい)$/, (m) => {
    const have = (nameEquals: string): Condition => ({ type: 'compare', left: { who: 'self', zone: 'battle', filter: { nameEquals } }, op: '>=', right: 1 });
    const pick: CardFilter = { nameEquals: m[4] };
    return on({ when: 'onSummon', condition: { type: 'and', conditions: [have(m[1]), have(m[2])] }, ...(m[3] ? {} : { optional: true }), effects: [m[3] ? { type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: pick, pickTo: 'hand', restTo: 'shuffle' } : { type: 'move', target: { owner: 'self', zone: m[5].includes('墓地') ? 'graveyard' : 'mana', count: 1, filter: pick }, to: 'hand' }] });
  }],
  [/^サイクロン$/, () => ({ keywords: { spellToHand: 'afterSummon' } })],
  [/^自分の手札を1枚、裏向きのまま(?:自分の)?シールドに加える$/, () => cast({ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'shield' })],
  [/^相手のシールドが1枚もない時、このクリーチャーはブロックされない$/, () =>
    statics({ type: 'grantKeyword', keywords: { unblockable: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '<=', right: 0 } })],
  [/^このクリーチャーが破壊される時、バトルゾーンに自分の([ァ-ヶー・]+)が1体以上あれば、このクリーチャーを破壊するかわりに自分の手札に戻す$/, (m) =>
    ({ replacements: [{ event: 'destroyed', subject: 'self', instead: 'toHand', condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { race: m[1] } }, op: '>=', right: 1 } }] })],
  [/^自分の他の([ァ-ヶー・]+)または([ァ-ヶー・]+)が進化した時、カードを1枚引いてもよい$/, (m) =>
    on({ when: 'onOtherSummon', who: 'self', filter: { evolution: true, races: [m[1], m[2]] }, optional: true, effects: [{ type: 'draw', count: 1 }] })],
  [/^このクリーチャーが出た時、バトルゾーンに自分の([ァ-ヶー・]+)が1体もなければ、自分の手札を1枚捨てる$/, (m) =>
    on({ when: 'onSummon', condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { race: m[1] } }, op: '<=', right: 0 }, effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }] })],
  [/^バトルゾーンに自分の([ァ-ヶー・]+)が他に1体以上あれば、このクリーチャー(?:のパワーを\+(\d+)する|に「ブロッカー」を与える)$/, (m) => {
    const condition: Condition = { type: 'compare', left: { who: 'self', zone: 'battle', filter: { race: m[1], excludeSelf: true } }, op: '>=', right: 1 };
    const appliesTo = { owner: 'self', onlySelf: true } as const;
    return statics(m[2] ? { type: 'powerMod', amount: +m[2], appliesTo, condition } : { type: 'grantKeyword', keywords: { blocker: true }, appliesTo, condition });
  }],
  [/^バトルゾーンに相手のほうが自分より多くクリーチャーを持っている時、このクリーチャーに「パワーアタッカー\+(\d+)」を与える$/, (m) =>
    statics({ type: 'grantKeyword', keywords: { powerAttacker: +m[1] }, appliesTo: { owner: 'self', onlySelf: true }, condition: foeHasMore('battle') })],
  // ── DM-17 ──
  [/^相手の呪文の効果でこのクリーチャーがバトルゾーンから離れる時、バトルゾーンから離れずにとどまる$/, () => statics({ type: 'cannotLeaveByFoeSpell', filter: { selfOnly: true } })],
  [new RegExp(`^進化-自分の(${C})または(${C})のクロスギア1枚の上に置く$`), (m) =>
    ({ evolveSpec: { zones: ['battle'], gear: true, count: 1, filter: { ...GEAR, ...civFilter(`${m[1]}または${m[2]}`) } } })],
  [/^これをクロスしたクリーチャーが攻撃する時、自分の山札の上から(\d+)枚を表向きにする。その中から、「S・トリガー」付き呪文を好きなだけ選び、コストを支払わずに唱えてもよい。その後、唱えなかったカードを自分の山札の一番下に好きな順番で戻す$/, (m) =>
    on({ when: 'onAttack', viaEquip: true, effects: [{ type: 'revealTopUse', count: +m[1], filter: { cardType: 'spell', hasKeyword: 'shieldTrigger' }, restTo: 'deckBottom' }] })],
  [/^これをクロスしたクリーチャーが破壊される時、そのクリーチャーは墓地に置かれるかわりにバトルゾーンにとどまる$/, () => ({ replacements: [{ event: 'destroyed', subject: 'equipped', instead: 'stay' }] })],
  [/^自分のターンの終わりに、これをクロスしたクリーチャーをアンタップする$/, () => on({ when: 'onTurnEnd', who: 'self', viaEquip: true, effects: [{ type: 'untap', target: event }] })],
  [/^これをクロスしたクリーチャーがバトルに勝った時、相手の手札を見る。相手は自身の手札、マナゾーン、墓地、バトルゾーンから、このバトルで負けたクリーチャーと同じ名前の自身のカードをすべて(?:自身の)?山札の一番下に置く$/, () =>
    on({ when: 'onBattleWin', viaEquip: true, subjectFromEvent: true, effects: [{ type: 'lookAtHand' }, ...(['hand', 'mana', 'graveyard', 'battle'] as const).map((zone): EffectDef => ({ type: 'move', target: { owner: 'opponent', zone, count: 'all', filter: { sameNameAsSubject: true } }, to: 'deckBottom' }))] })],
  [/^これをクロスしたクリーチャーが進化クリーチャーではないアーマード・ドラゴンの場合、そのクリーチャーが攻撃する時、自分の山札を見る。その中から同じ名前のクリーチャーを1体、バトルゾーンにタップして出してもよい。その後、山札をシャッフルする$/, () =>
    on({ when: 'onAttack', viaEquip: true, condition: { type: 'gearAttached', hostFilter: { nonEvolution: true, race: 'アーマード・ドラゴン' } }, effects: [{ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { cardType: 'creature', sameNameAsEquipped: true }, pickTo: 'battle', pickTapped: true, restTo: 'shuffle' }] })],
  [/^クロスギアを1枚選び、持ち主の墓地に置く。そのプレイヤーは自身の山札を見る。その中から進化ではないクロスギアを1枚、そのプレイヤー自身が選び、コストを支払わずにバトルゾーンに出してもよい。その後、山札をシャッフルする$/, () =>
    cast({ type: 'chooseOne', options: (['opponent', 'self'] as const).map((owner) => ({ label: owner === 'self' ? '自分のクロスギア' : '相手のクロスギア', effects: [{ type: 'move', target: { owner, zone: 'battle', count: 1, element: true, filter: GEAR }, to: 'graveyard' }, { type: 'ifChosen', then: [{ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { ...GEAR, nonEvolution: true }, pickTo: 'battle', restTo: 'shuffle', ...(owner === 'opponent' ? { deckOf: owner, chooser: owner } : {}) }] }] })) })],
  [/^各プレイヤーは、山札の上から1枚(?:目)?を表向きにしてプレイする$/, () => statics({ type: 'openDeckTops' })],
  [/^プレイヤーを1人選ぶ。そのプレイヤーは自身の山札の上から1枚(?:目)?を、一番下に置く$/, () =>
    cast({ type: 'chooseOne', options: (['opponent', 'self'] as const).map((owner) => ({ label: owner === 'self' ? '自分' : '相手', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickTo: 'deckBottom', restTo: 'top', ...(owner === 'opponent' ? { deckOf: owner } : {}) }] })) })],
  [/^このクリーチャーが出た時、クリーチャーにクロスしてあるクロスギアをすべて、クリーチャーから外す$/, () => on({ when: 'onSummon', effects: [{ type: 'uncrossAll' }] })],
  [/^クロスギアが破壊された時、カードを1枚引いてもよい$/, () => on({ when: 'onGravePut', who: 'any', movedFrom: 'battle', filter: GEAR, optional: true, effects: [{ type: 'draw', count: 1 }] })],
  [/^自分の山札の上から1枚目を(?:自分の)?墓地に置く。そのカードよりコストの低いクロスギアをすべて、バトルゾーンから持ち主の墓地に置く$/, () =>
    cast({ type: 'deckTopTo', count: 1, to: 'graveyard' }, { type: 'move', target: { owner: 'any', zone: 'battle', count: 'all', element: true, filter: { ...GEAR, ltCostOfChosen: true } }, to: 'graveyard' })],
  [/^このクリーチャーが出た時、自分のマナゾーンにある文明を数える。その後、その文明の数と同じ枚数のカードを、自分の山札の上からマナゾーンに置く$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'repeat', per: { who: 'self', zone: 'mana', distinctCivs: true }, unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'mana' }] }] })],
  [/^自分のクリーチャーを1体選ぶ。自分の山札を見て、そのクリーチャーと同じ名前のクリーチャーを(\d+)体まで選び、手札に加える。その後、山札をシャッフルする$/, (m) =>
    cast({ type: 'choose', target: own(1) }, { type: 'ifChosen', then: [{ type: 'lookAtTop', count: 99, pickCount: +m[1], pickFilter: { cardType: 'creature', sameNameAsChosen: true }, pickTo: 'hand', restTo: 'shuffle' }] })],
  [/^クロスギアをこのクリーチャーにクロスする時、支払うコストは最大(\d+)少なくなる。ただし、コストは1より少なくならない$/, (m) => statics({ type: 'crossDiscount', on: 'target', amount: +m[1] })],
  [/^進化クリーチャーを召喚する時、支払うコストは最大(\d+)少なくなる。ただし、コストは1より少なくならない$/, (m) => statics({ type: 'costMod', amount: -m[1], minCost: 1, appliesTo: { owner: 'any', filter: { cardType: 'creature', evolution: true } } })],
  [new RegExp(`^他の(${C})のクリーチャーを召喚する時、支払うコストは(\\d+)多くなる$`), (m) => statics({ type: 'costMod', amount: +m[2], appliesTo: { owner: 'any', filter: { cardType: 'creature', excludeSelf: true, civilization: CIV[m[1]] } } })],
  [/^カードがマナゾーンから墓地に置かれた時、このターン、このクリーチャーに「パワーアタッカー\+(\d+)」を与える$/, (m) =>
    on({ when: 'onGravePut', who: 'any', movedFrom: 'mana', effects: [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { powerAttacker: +m[1] }, appliesTo: { owner: 'self', onlySelf: true } } }] })],
  [/^(?:バトルゾーンにある)?相手のクリーチャーを1体選ぶ。その後、自分の山札の上から1枚目を墓地に置く。選んだクリーチャーのコストが、墓地に置いたカードのコストより小さければ、そのクリーチャーを破壊する$/, () => cast({ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1 } }, { type: 'millDestroyCheaper' })],
  [/^このクリーチャーが破壊された時、このクリーチャーにクロスされていたクロスギアの数と同じ枚数、カードを引いてもよい$/, () =>
    on({ when: 'onDestroyed', optional: true, effects: [{ type: 'repeat', per: 'formerGears', unit: 1, effects: [{ type: 'draw', count: 1 }] }] })],
  [/^このクリーチャーが出た時、相手の手札の枚数が自分より多ければ、カードを1枚引いてもよい$/, () =>
    on({ when: 'onSummon', condition: { type: 'compare', left: { who: 'opponent', zone: 'hand' }, op: '>', right: { who: 'self', zone: 'hand' } }, optional: true, effects: [{ type: 'draw', count: 1 }] })],
  [/^このクリーチャーが出た時、自分のシールドを1枚見る。その後、自分の山札の上から1枚(?:目)?を、裏向きのままシールドに加えてもよい。そうし(?:た場合|たら)、見たシールドを山札の一番上に置く$/, () => on({ when: 'onSummon', effects: [{ type: 'swapShieldDeckTop' }] })],
  [/^このクリーチャーが出た時、カードを2枚まで引く。その後、引いたカードの数と同じ枚数の手札を自分の山札の上に好きな順番で置く$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'chooseOne', options: [2, 1, 0].map((n) => ({ label: `${n}枚`, effects: n ? [{ type: 'draw', count: n }, { type: 'move', target: { owner: 'self', zone: 'hand', count: n }, to: 'deckTop' }] : [] })) }] })],
  [/^自分の山札の上から(\d+)枚を見て、好きな順番で元に戻す$/, (m) => cast({ type: 'lookAtTop', count: +m[1], pickCount: +m[1], pickTo: 'deckTop', restTo: 'top', ordered: true })],
  [/^自分のシールドをすべて見る。その中から好きな(?:枚)?数を自分の山札の一番下に好きな順序で置く。その後、同じ枚数のカードを山札の上から取り、裏向きのままシールドに加える$/, () =>
    cast({ type: 'choose', target: all('self', 'shield'), reveal: true }, { type: 'move', target: { owner: 'self', zone: 'shield', count: 99, upTo: true }, to: 'deckBottom' }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'shield' }] })],
  // ── DM-15・16 ──
  [new RegExp(`^誰も、(${C})以外のクリーチャーを召喚したり、(${C})以外の呪文を唱えることはできない$`), (m) =>
    statics({ type: 'cannotSummon', who: 'both', filter: { not: { civilization: CIV[m[1]] } } }, { type: 'cannotCast', who: 'both', filter: { not: { civilization: CIV[m[2]] } } })],
  [/^プレイヤーを一人選ぶ。そのプレイヤーは、自身のマナゾーンからカードを(\d+)枚選び、手札に戻す$/, (m) =>
    cast({ type: 'chooseOne', options: (['opponent', 'self'] as const).map((owner) => ({ label: owner === 'self' ? '自分' : '相手', effects: [{ type: 'move', target: { owner, zone: 'mana', count: +m[1], chooser: 'owner' }, to: 'hand' }] })) })],
  [/^これをクロスしたクリーチャーのパワーは\+(\d+)され、シールドをさらにもう1枚ブレイクする$/, (m) =>
    statics({ type: 'powerMod', amount: +m[1], appliesTo: { owner: 'self', equipped: true } }, { type: 'grantKeyword', keywords: { extraBreak: 1 }, appliesTo: { owner: 'self', equipped: true } })],
  [/^このクリーチャーが攻撃する時、自分の山札を見る。その中から「S・トリガー」付き呪文を1枚選び、山札をシャッフルした後、その呪文をコストを支払わずに唱えてもよい$/, () =>
    on({ when: 'onAttack', optional: true, effects: [{ type: 'choose', target: { owner: 'self', zone: 'deck', count: 1, upTo: true, filter: { cardType: 'spell', hasKeyword: 'shieldTrigger' } } }, { type: 'shuffleDeck' }, { type: 'playFree', as: 'spell', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen' } }] })],
  [/^このクリーチャーが出た時、プレイヤーをひとり選ぶ。そのプレイヤーは自身のシールドの枚数を数え、それを山札に入れてシャッフルし、その後、山札の上から同じ枚数のカードを裏向きのまま自身のシールドゾーンに置く$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'chooseOne', options: (['opponent', 'self'] as const).map((owner) => ({ label: owner === 'self' ? '自分' : '相手', effects: [{ type: 'move', target: all(owner, 'shield'), to: 'deckTop' }, { type: 'shuffleDeck', ...(owner === 'opponent' ? { who: owner } : {}) }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'shield', ...(owner === 'opponent' ? { who: owner } : {}) }] }] })) }] })],
  [new RegExp(`^(${C})以外のクリーチャーを召喚する時、支払うコストは(\\d+)多くなる$`), (m) =>
    statics({ type: 'costMod', amount: +m[2], appliesTo: { owner: 'any', filter: { cardType: 'creature', not: { civilization: CIV[m[1]] } } } })],
  [/^このクリーチャーがこのターンはじめて攻撃する時、攻撃の後、このクリーチャーをアンタップする$/, () =>
    on({ when: 'onAttack', condition: { type: 'not', condition: { type: 'selfAttackCount', min: 2 } }, effects: [{ type: 'afterAttack', effects: [{ type: 'selfAction', action: 'untap' }] }] })],
  [/^自分のクロスギアをジェネレートした時、カードを1枚引いてもよい$/, () => on({ when: 'onOtherSummon', who: 'self', elements: true, filter: GEAR, optional: true, effects: [{ type: 'draw', count: 1 }] })],
  [/^クロスギアをバトルゾーンに出した時、カードを1枚、自分のマナゾーンから(?:自分の)?手札に戻してもよい$/, () =>
    on({ when: 'onOtherSummon', who: 'self', elements: true, filter: GEAR, optional: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1 }, to: 'hand' }] })],
  [/^相手のクリーチャーを、1体のかわりにすべてタップする$/, () => cast({ type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 'all' } })],
  [/^相手のクロスギアを、1枚のかわりに(\d+)枚まで選び、(?:持ち主の)?墓地に置く$/, (m) => cast({ type: 'move', target: { owner: 'opponent', zone: 'battle', count: +m[1], upTo: true, element: true, filter: GEAR }, to: 'graveyard' })],
  [/^相手がバトルゾーンのクリーチャーを1体選ぶ時、これをクロスしてあるクリーチャーを選ぶことはできない$/, () => statics({ type: 'grantKeyword', keywords: { untargetable: true }, appliesTo: { owner: 'self', equipped: true } })],
  [/^相手がクロスギアを1枚選ぶ時、このクリーチャーにクロスしてあるクロスギアを選ぶことはできない$/, () => ({ keywords: { gearsUntargetable: true } })],
  [/^このクリーチャーが破壊される時、かわりに、このクリーチャーにクロスしてあるクロスギアを1枚墓地に置いてもよい$/, () =>
    ({ replacements: [{ event: 'destroyed', subject: 'self', instead: 'payCards', pay: { from: 'battle', count: 1, filter: { ...GEAR, crossedToSource: true }, to: 'graveyard' }, optional: true }] })],
  [/^自分のクロスギアを1枚、コストを支払わずに自分のクリーチャー1体にクロスする$/, () => cast({ type: 'attachGear', target: { ...own(1, GEAR), element: true }, to: 'choose' })],
  [/^これをクロスしたクリーチャーとパワーが同じかそれより小さいクリーチャーをすべて破壊する$/, () =>
    cast({ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { cardType: 'creature', subjectRel: { stat: 'power', cmp: 'le' } } } })],
  [/^そのカードがクリーチャーであれば、パワーがそのクリーチャーより小さい相手のクリーチャーを1体破壊する。そのカードがクロスギアであれば、それをバトルゾーンに出してもよい$/, () =>
    cast(
      { type: 'conditional', condition: { type: 'chosenMatches', filter: GEAR }, then: [{ type: 'optional', effects: [{ type: 'playFree', target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'chosen' } }] }], else: [{ type: 'conditional', condition: { type: 'chosenMatches', filter: { cardType: 'creature' } }, then: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { ltPowerOfChosen: true } } }] }] },
    )],
  [/^このクリーチャーがシールドをブレイクする時、相手はそのシールドを手札ではなく(?:持ち主の)?マナゾーンに置く$/, () => ({ keywords: { shieldBreakTo: 'mana' } })],
  [/^このクリーチャーが攻撃する時、相手のタップしているクリーチャーを1体選ぶ。相手は次の自身のターンのはじめに、そのクリーチャーをアンタップできない$/, () =>
    on({ when: 'onAttack', effects: [{ type: 'grantKeyword', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { tapped: true } }, keywords: { noUntap: true }, untilNextTurn: true }] })],
  [/^セイバー:クロスギア$/, () => ({ replacements: [{ event: 'leaveBattle', subject: 'otherOwn', onlyTo: 'graveyard', anyCard: true, filter: GEAR, instead: 'destroySelf', optional: true }] })],
  [/^これをクロスしたクリーチャーが破壊された時、自分のクリーチャー1体に、コストを支払わずにこれをクロスしてもよい$/, () =>
    on({ when: 'onDestroyed', viaEquip: true, optional: true, effects: [{ type: 'attachGear', target: { ...own(1, { selfOnly: true }), element: true }, to: 'choose' }] })],
  [/^このクリーチャーが出た時、相手の手札を見る。その中から1枚選び、裏向きにして相手のシールドに加えてもよい$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'lookAtHand' }, { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, upTo: true }, to: 'shield' }] })],
  [/^このクリーチャーが破壊された時、このクリーチャーにクロスしてあったクロスギアをすべて、自分の他のクリーチャー1体に、コストを支払わずにクロスしてもよい$/, () => on({ when: 'onDestroyed', effects: [{ type: 'crossFormerGears' }] })],
  [/^このクリーチャーのパワーは\+(\d+)され、種族に([ァ-ヶー・]+)を追加する$/, (m) => statics({ type: 'powerMod', amount: +m[1], appliesTo: { owner: 'self', onlySelf: true } }, { type: 'addRace', race: m[2], onlySelf: true })],
  [/^次の自分のターンのはじめまで、相手は自身の手札をマナゾーンに置くことができない$/, () => cast({ type: 'turnStatic', untilNextTurn: true, static: { type: 'noHandToMana', who: 'opponent' } })],
  [/^相手のターン中、自分の手札を捨てる時、その手札のかわりにこのクリーチャーを破壊すれば1枚も捨てなくても?よい$/, () => statics({ type: 'discardShield' })],
  [/^文明を1つ選ぶ。相手の、選んだ文明と同じ文明のクリーチャー1体につき、カードを1枚引く$/, () =>
    cast({ type: 'chooseOne', options: Object.entries(CIV).map(([label, civilization]) => ({ label, effects: [{ type: 'repeat', per: { who: 'opponent', zone: 'battle', filter: { civilization } }, unit: 1, effects: [{ type: 'draw', count: 1 }] }] })) })],
  [/^このクリーチャーが出た時、自分のマナゾーンからカードを(\d+)枚選び、それ以外を自分の墓地に置く。その後、相手は自身のマナゾーンからカードを\d+枚選び、それ以外を(?:持ち主の)?墓地に置く$/, (m) =>
    on({ when: 'onSummon', effects: (['self', 'opponent'] as const).flatMap((owner): EffectDef[] => [{ type: 'choose', target: { owner, zone: 'mana', count: +m[1], chooser: 'owner' } }, { type: 'move', target: { owner, zone: 'mana', count: 'all', exceptChosen: true }, to: 'graveyard' }]) })],
  [new RegExp(`^(${C})のクリーチャーはタップしてバトルゾーンに置かれる$`), (m) => statics({ type: 'opponentEntersTapped', both: true, filter: civFilter(m[1]) })],
  [/^カードを1枚、自分のマナゾーンから(?:自分の)?墓地に置く。その後、相手はカードを1枚、自身のマナゾーンから選び、(?:持ち主の)?墓地に置く$/, () =>
    cast(...(['self', 'opponent'] as const).map((owner): EffectDef => ({ type: 'move', target: { owner, zone: 'mana', count: 1, chooser: 'owner' }, to: 'graveyard' })))],
  // ── DM-14 ──
  // 補足説明が途中で改行された残り
  [/^(?:タップして、その攻撃を阻止してもよい。その後、両クリーチャーはバトルする[)）]|バトルゾーンを離れても、このカードはバトルゾーンに残る)$/, () => ({})],
  [/^このクリーチャーはブロックされない。T・ブレイカー$/, () => ({ keywords: { unblockable: true, breaker: 3 } })],
  [/^このクリーチャーが出た時、闇以外のクリーチャーをすべて破壊する。その後、各プレイヤーは闇以外のカードをすべて、(?:自身の|自分の)?マナゾーンから(?:持ち主の)?墓地に置く$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { cardType: 'creature', not: { civilization: 'darkness' } } } }, { type: 'move', target: { owner: 'any', zone: 'mana', count: 'all', filter: { not: { civilization: 'darkness' } } }, to: 'graveyard' }] })],
  [/^これをクロスしたクリーチャーは「パワーアタッカー\+(\d+)」を得、シールドをもう1枚ブレイクし、種族に([ァ-ヶー・]+)を追加する$/, (m) =>
    statics({ type: 'grantKeyword', keywords: { powerAttacker: +m[1], extraBreak: 1 }, appliesTo: { owner: 'self', equipped: true } }, { type: 'addRace', race: m[2], equipped: true })],
  [/^誰も、このクリーチャーがブレイクしたシールドの「S・トリガー」を使うことはできない$/, () => ({ keywords: { breakNoTrigger: true } })],
  [/^これをクロスしたクリーチャーのパワーは2倍になる$/, () => statics({ type: 'powerMod', amount: 0, double: true, appliesTo: { owner: 'self', equipped: true } })],
  [/^これをクロスしたクリーチャーのパワーは\+(\d+)され、ブロックされない$/, (m) =>
    statics({ type: 'powerMod', amount: +m[1], appliesTo: { owner: 'self', equipped: true } }, { type: 'grantKeyword', keywords: { unblockable: true }, appliesTo: { owner: 'self', equipped: true } })],
  [/^これをクロスしたクリーチャーがブロックされた時、相手のシールドを(\d+)枚ブレイクする$/, (m) => on({ when: 'onBlocked', viaEquip: true, effects: [{ type: 'breakShields', count: +m[1] }] })],
  [/^自分のターンの終わりに、これをクロスしたクリー(?:チャ|ャ)ーをアンタップしてもよい$/, () => on({ when: 'onTurnEnd', who: 'self', viaEquip: true, optional: true, effects: [{ type: 'untap', target: { ...own('all'), ref: 'event' } }] })],
  [/^このクリーチャーが出た時、相手は自身のクリーチャーを1体選び、(?:持ち主の)?手札に戻してもよい。そうしたら、このクリーチャーを(?:自分の)?手札に戻す$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, chooser: 'opponent' }, to: 'hand' }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'selfAction', action: 'toHand' }] }] })],
  [/^「スピードアタッカー」を持つクリーチャーは、バトルゾーンに出たターン、攻撃できない$/, () =>
    statics({ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'any', filter: { enteredThisTurn: true, hasKeyword: 'speedAttacker' } } })],
  [/^相手が自身の手札を捨てた時、その捨てられたカードと同じ枚数のカードを引いてもよい$/, () => on({ when: 'onDiscard', who: 'opponent', optional: true, effects: [{ type: 'draw', count: 1 }] })],
  [/^このクリーチャーが出た時、自分の、([ァ-ヶー・]+)以外の種族1種類につき1枚、カードを引いてもよい$/, (m) =>
    on({ when: 'onSummon', optional: true, effects: [{ type: 'repeat', per: { who: 'self', zone: 'battle', distinctRaces: { exceptRace: m[1] } }, unit: 1, effects: [{ type: 'draw', count: 1 }] }] })],
  [/^このクリーチャーまたは自分の他のクリーチャーをバトルゾーンに出した時、相手のクリーチャーを1体選び、タップする$/, () => {
    const effects: EffectDef[] = [{ type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 1 } }];
    return on({ when: 'onSummon', effects }, { when: 'onOtherSummon', who: 'self', filter: { excludeSelf: true }, effects });
  }],
  [new RegExp(`^このクリーチャーが出た時、相手の手札を見て、その中から(${C})と(${C})の呪文をすべて捨てさせる$`), (m) =>
    on({ when: 'onSummon', effects: [{ type: 'lookAtHand' }, { type: 'move', target: { ...all('opponent', 'hand'), filter: { cardType: 'spell', civilizations: [CIV[m[1]], CIV[m[2]]] } }, to: 'graveyard' }] })],
  [/^誰も山札を見ることはできない$/, () => statics({ type: 'deckLocked', who: 'self' }, { type: 'deckLocked', who: 'opponent' })],
  [/^相手の手札が自分の手札より多ければ、相手の手札と同じ枚数になるまでカードを引く$/, () =>
    cast({ type: 'repeat', per: { who: 'opponent', zone: 'hand' }, unit: 1, effects: [{ type: 'conditional', condition: { type: 'compare', left: { who: 'opponent', zone: 'hand' }, op: '>', right: { who: 'self', zone: 'hand' } }, then: [{ type: 'draw', count: 1 }] }] })],
  [/^ターンのはじめにカードを引く時、2枚まで余分に引く$/, () => on({ when: 'onTurnStart', who: 'self', effects: [{ type: 'draw', count: 2, upTo: true }] })],
  [/^このクリーチャーがブロックした時、進化クリーチャーではない、「ブロッカー」を持つクリーチャーを1体、自分の手札からバトルゾーンにタップして置いてもよい。そうしたら、このクリーチャーを(?:自分の)?手札に戻し、かわりに、タップして置いたクリーチャーが攻撃クリーチャーとバトルする$/, () =>
    on({ when: 'onBlock', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'creature', nonEvolution: true, hasKeyword: 'blocker' } }, to: 'battle', tapped: true }, { type: 'swapBlocker' }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'selfAction', action: 'toHand' }] }] })],
  [new RegExp(`^相手は、自身の墓地にある(${C})または(${C})の呪文と同じ名前の呪文を唱えることはできない$`), (m) =>
    statics({ type: 'cannotCast', who: 'opponent', namedInGrave: { cardType: 'spell', civilizations: [CIV[m[1]], CIV[m[2]]] } })],
  [/^相手のカードは、?タップされた状態でマナゾーンに置かれる$/, () => statics({ type: 'manaEntersTapped', who: 'opponent' })],
  [/^このクリーチャーがタップしている時、自分のクリーチャーすべてに「パワーアタッカー\+(\d+)」と「W・ブレイカー」を与える$/, (m) =>
    statics({ type: 'grantKeyword', keywords: { powerAttacker: +m[1], breaker: 2 }, appliesTo: { owner: 'self' }, condition: { type: 'selfTapped' } })],
  [/^クリーチャー(?:すべて)?はすべて、タップされていない多色クリーチャーを攻撃できる$/, () =>
    statics({ type: 'grantKeyword', keywords: { attackUntappedFilter: { multicolor: true } }, appliesTo: { owner: 'any' } })],
  [/^ドラゴン・クリーチャーはすべて、タップされていないクリーチャーを攻撃できる$/, () => statics({ type: 'grantKeyword', keywords: { attackUntapped: true }, appliesTo: { owner: 'any', filter: { race: 'ドラゴン' } } })],
  [new RegExp(`^(${C})または(${C})の呪文を唱える時、支払うコストは(\\d+)多くなる$`), (m) =>
    statics({ type: 'costMod', amount: +m[3], appliesTo: { owner: 'any', filter: { cardType: 'spell', civilizations: [CIV[m[1]], CIV[m[2]]] } } })],
  [/^パワーがこのクリーチャーより大きい他のクリーチャーがバトルゾーンに出た時、このクリーチャーを(?:自分の)?マナゾーンに置く$/, () =>
    on({ when: 'onOtherSummon', who: 'any', filter: { excludeSelf: true, relativeToSource: { stat: 'power', cmp: 'greater' } }, effects: [{ type: 'selfAction', action: 'toMana' }] })],
  [/^プレイヤーがターンのはじめにカードを引いた時、そのプレイヤーは自身の手札を1枚、(?:持ち主の)?マナゾーンに置いてもよい$/, () => {
    const put: EffectDef = { type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'mana' };
    return on({ when: 'onDraw', who: 'self', firstDrawOwnTurn: true, optional: true, effects: [put] }, { when: 'onDraw', who: 'opponent', firstDrawOwnTurn: true, effects: [{ type: 'opponentMay', effects: [put] }] });
  }],
  [/^相手のマナゾーンのカードが自分のマナゾーンのカードより多ければ、自分の山札の上から1枚を自分のマナゾーンに置く$/, () =>
    cast({ type: 'conditional', condition: foeHasMore('mana'), then: [{ type: 'deckTopTo', count: 1, to: 'mana' }] })],
  [/^このクリーチャーの「このクリーチャーは攻撃できない」という効果を無効にする$/, () => ({ keywords: { ignoreCannotAttack: true } })],
  [/^自分の山札の上から1枚目のかわりに、上から(\d+)枚を自分のマナゾーンに置く$/, (m) => cast({ type: 'deckTopTo', count: +m[1], to: 'mana' })],
  [/^パワー\d+以下のクリーチャーのかわりに、相手のパワー(\d+)以下のクリーチャーを1体破壊する$/, (m) => cast({ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { maxPower: +m[1] } } })],
  [/^相手の手札を相手自身が選んで捨てるかわりに、自分が相手の手札を見て1枚選び、捨てさせる$/, () =>
    cast({ type: 'lookAtHand' }, { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1 }, to: 'graveyard' })],
  [/^相手のクロスギアを1枚選び、(?:持ち主の)?墓地に置く。その後、選んだクロスギアをクロスしていたクリーチャーのパワーが(\d+)以下なら、そのクリーチャーも破壊する$/, (m) =>
    cast({ type: 'gearAndHost', owner: 'opponent', to: 'graveyard', maxPower: +m[1] })],
  [/^(?:バトルゾーンにある)?クロスギアを1枚選び、(?:持ち主の)?手札に戻す。そのクロスギアをクロスしていたクリーチャーも(?:持ち主の)?手札に戻す$/, () => cast({ type: 'gearAndHost', owner: 'any', to: 'hand' })],
  [/^自分のマナゾーンに自然以外のカードがなければ、このクリーチャーのパワーを\+(\d+)し、「W・ブレイカー」を得、パワー(\d+)以下のクリーチャーにブロックされない$/, (m) => {
    const condition: Condition = { type: 'compare', left: { who: 'self', zone: 'mana', filter: { not: { civilization: 'nature' } } }, op: '<=', right: 0 };
    const appliesTo: Applies = { owner: 'self', onlySelf: true };
    return statics({ type: 'powerMod', amount: +m[1], appliesTo, condition }, { type: 'grantKeyword', keywords: { breaker: 2, unblockableByPowerAtMost: +m[2] }, appliesTo, condition });
  }],
  [/^このターン、自分のクリーチャーが攻撃する時、相手のアンタップしている「ブロッカー」を持つクリーチャーを1体選んでもよい。そのクリーチャーは可能であればブロックし、自分のクリーチャーは他のクリーチャーにブロックされない$/, () =>
    cast(grantTurn({ owner: 'self', filter: { cardType: 'creature' } }, { abilities: [{ when: 'onAttack', effects: [{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { hasKeyword: 'blocker', untapped: true } } }, { type: 'forceBlock', chosen: true }] }] }))],
  [/^このクリーチャーが出た時、プレイヤー1人のシールドをすべて見てもよい$/, () =>
    on({ when: 'onSummon', optional: true, effects: [{ type: 'chooseOne', options: (['opponent', 'self'] as const).map((owner) => ({ label: owner === 'self' ? '自分のシールド' : '相手のシールド', effects: [{ type: 'choose', target: all(owner, 'shield'), reveal: true }] })) }] })],
  [new RegExp(`^このクリーチャーは、?(${C})または(${C})のクリーチャーから攻撃されない$`), (m) => ({ keywords: { notAttackedBy: { civilizations: [CIV[m[1]], CIV[m[2]]] } } })],
  [/^自分のクリーチャー1体は、このターン「スピードアタッカー」と「パワーアタッカー\+(\d+)」を得る$/, (m) => cast({ type: 'grantKeyword', target: own(1), keywords: { speedAttacker: true, powerAttacker: +m[1] } })],
  // ── DM-13 ──
  [/^自分の([ァ-ヶー]+)または([ァ-ヶー]+)は「タップされていないクリーチャーを攻撃できる」$/, (m) =>
    statics({ type: 'grantKeyword', keywords: { attackUntapped: true }, appliesTo: { owner: 'self', filter: { races: [m[1], m[2]] } } })],
  [/^このクリーチャーが攻撃する時、このターン、誰も「S・トリガー」を使うことはできない$/, () => on({ when: 'onAttack', effects: [{ type: 'turnStatic', static: { type: 'noShieldTrigger', who: 'both' } }] })],
  [/^このクリーチャーがブロックした時、バトルの後でこのクリーチャーをアンタップする$/, () => on({ when: 'onBlock', effects: [{ type: 'afterAttack', effects: [{ type: 'selfAction', action: 'untap' }] }] })],
  [/^このクリーチャーがブロックしてバトルに勝った時、そのバトルで破壊されたクリーチャーと同じ種族のクリーチャーをすべて破壊する$/, () =>
    on({ when: 'onBattleWin', asBlockerKill: true, effects: [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { cardType: 'creature', sameRaceAsSubject: true } } }] })],
  [/^このクリーチャーが攻撃する時、自分の手札を1枚、自分のマナゾーンか自分のシールドゾーンに置いてもよい$/, () => {
    const put = (to: 'mana' | 'shield'): EffectDef[] => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to }];
    return on({ when: 'onAttack', optional: true, effects: [{ type: 'chooseOne', options: [{ label: 'マナゾーンに置く', effects: put('mana') }, { label: 'シールドゾーンに置く', effects: put('shield') }] }] });
  }],
  [/^相手のターン中、自分の手札を捨てた時、捨てた枚数と同じ数のカードを引く$/, () => on({ when: 'onDiscard', who: 'self', duringTurn: 'opponent', effects: [{ type: 'draw', count: 1 }] })],
  [/^ターンのはじめにカードを引く時以外に、相手がカードを引いた時、同じ枚数のカードを引く$/, () => on({ when: 'onDraw', who: 'opponent', exceptTurnDraw: true, effects: [{ type: 'draw', count: 1 }] })],
  [/^このターン、自分のクリーチャーが攻撃する時、カードを1枚引いてもよい$/, () =>
    cast(grantTurn({ owner: 'self', filter: { cardType: 'creature' } }, { abilities: [{ when: 'onAttack', optional: true, effects: [{ type: 'draw', count: 1 }] }] }))],
  [/^このクリーチャーは、?進化クリーチャーではないクリーチャー(から攻撃|にブロック)されない$/, (m) => ({ keywords: m[1] === 'から攻撃' ? { notAttackedBy: { nonEvolution: true } } : { unblockableBy: { nonEvolution: true } } })],
  [/^他のクリーチャーがバトルゾーンに出た時、そのクリーチャーの持ち主は自身のマナゾーンからカードを1枚選び、墓地に置く$/, () =>
    on(...(['self', 'opponent'] as const).map((who): TriggeredAbility => ({ when: 'onOtherSummon', who, filter: { excludeSelf: true, cardType: 'creature' }, effects: [{ type: 'move', target: { owner: who, zone: 'mana', count: 1, ...(who === 'opponent' ? { chooser: who } : {}) }, to: 'graveyard' }] })))],
  [/^このクリーチャーが出た時、自分の山札を見る。その中から、([ァ-ヶー]+)・クリーチャーから進化するクリーチャーを1体選び、手札に加えてもよい。その後、山札をシャッフルする$/, (m) =>
    on({ when: 'onSummon', optional: true, effects: [{ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { evolvesFromRace: m[1] }, pickTo: 'hand', restTo: 'shuffle' }] })],
  [/^このクリーチャーがシールドをブレイクした時、このターンの終わりに、このクリーチャーを破壊し、各プレイヤーは自身のマナゾーンからカードを1枚選んで(?:持ち主の)?墓地に置く$/, () =>
    on({ when: 'onBreak', effects: [{ type: 'atTurnEnd', effects: [{ type: 'selfAction', action: 'destroy' }, { type: 'move', target: { owner: 'self', zone: 'mana', count: 1 }, to: 'graveyard' }, { type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1, chooser: 'opponent' }, to: 'graveyard' }] }] })],
  [/^バトルゾーンに同じ名前のクリーチャーが2体以上あれば、それらをすべて破壊する。その後、すべてのマナゾーンを見て、同じ名前のカードが2枚以上あれば、それらをすべて(?:持ち主の)?墓地に置く$/, () => cast({ type: 'destroyDuplicates', zone: 'battle' }, { type: 'destroyDuplicates', zone: 'mana' })],
  [/^自分の山札の上から、クリーチャーが出るまでカードを表向きにする。そのクリーチャーよりパワーが小さいクリーチャーをすべて破壊する。表向きにしたカードをすべて(?:自分の)?墓地に置く$/, () => cast({ type: 'revealUntilDestroySmaller' })],
  [/^このクリーチャーがバトルする時、自分の山札の上から、クリーチャーが出るまでカードを表向きにする。このターン、このクリーチャーは、表向きにされたクリーチャーになる。表向きにしたカードをすべて(?:自分の)?墓地に置く$/, () => ({ keywords: { battleBecomeTop: true } })],
  [/^自分のクリーチャーが攻撃された時、そのクリーチャーのパワーを\+(\d+)する$/, (m) => on({ when: 'onAnyAttacked', who: 'self', effects: [{ type: 'powerMod', target: { ...own('all'), ref: 'event' }, amount: +m[1] }] })],
  [/^このターン、自分の他のクリーチャーは、タップされていないクリーチャーを攻撃できる$/, () => cast({ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { attackUntapped: true }, appliesTo: { owner: 'self', excludeSelf: true } } })],
  [/^このターン、自分のクリーチャーすべてのパワーを\+(\d+)し、「このクリーチャーが相手プレイヤーを攻撃してブロックされた時、相手のシールドを(\d+)枚ブレイクする」を与える$/, (m) =>
    cast({ type: 'powerMod', target: own('all'), amount: +m[1] }, grantTurn({ owner: 'self', filter: { cardType: 'creature' } }, { abilities: [{ when: 'onBlocked', condition: { type: 'attackingPlayer', beforeBlock: true }, effects: [{ type: 'breakShields', count: +m[2] }] }] }))],
  [/^自分のシールドを相手のクリーチャーがブレイクした時、このターンの終わりに、このクリーチャーを破壊する$/, () => on({ when: 'onShieldBroken', who: 'self', effects: [{ type: 'atTurnEnd', effects: [{ type: 'selfAction', action: 'destroy' }] }] })],
  [/^パワー(\d+)以下のクリーチャーをすべて破壊する。その後、破壊したクリーチャー1体につき1枚カードを引いてもよい$/, (m) => cast({ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { cardType: 'creature', maxPower: +m[1] } } }, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'optional', effects: [{ type: 'draw', count: 1 }] }] })],
  [/^このクリーチャーが出た時、カード名を1つ選んで言う。自分の山札の上から1枚を表向きにする。それが選んだカードであれば、(?:自分の)?手札に加える。それ以外のカードであれば、(?:自分の)?マナゾーンに置く$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'chooseName', anyCard: true }, { type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickFilter: { nameIsChosen: true }, pickTo: 'hand', restTo: 'mana' }] })],
  [/^このクリーチャーがバトルに負ける時、このクリーチャーを破壊するかわりに、そのバトルをしているクリーチャーを2体とも持ち主のマナゾーンに置く$/, () => ({ keywords: { loseBothToMana: true } })],
  [/^このターン、このカード以外のカードが自分の墓地に置かれる時、そのカードを墓地に置くかわりにタップして自分のマナゾーンに置く$/, () => cast({ type: 'turnStatic', static: { type: 'graveToMana' } })],
  [/^自分のクリーチャーがブレイクしたシールドを、相手は見せる$/, () => statics({ type: 'revealBroken' })],
  [/^このクリーチャーが出た時、自分の山札の上から(\d+)枚を見る。その後、それを好きな順番で元に戻す$/, (m) => on({ when: 'onSummon', effects: [{ type: 'lookAtTop', count: +m[1], pickCount: +m[1], pickTo: 'deckTop', restTo: 'top', ordered: true }] })],
  [/^このクリーチャーが攻撃された時、バトルの後、攻撃クリーチャーを持ち主の手札に戻す$/, () =>
    on({ when: 'onAttacked', effects: [{ type: 'afterAttack', effects: [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 1, ref: 'event' }, to: 'hand' }] }] })],
  // ── DM-12 ──
  [/^進化V[ー－-]自分の([ァ-ヶー・]+)1体と([ァ-ヶー・]+)1体を重ねた上に置く$/, (m) =>
    ({ evolveSpec: { zones: ['battle'], count: 2, filter: { cardType: 'creature' }, slots: [{ race: m[1] }, { race: m[2] }] } })],
  [/^このクリーチャーが攻撃する時またはバトルゾーンを離れた時、自分の山札の上から1枚を表向きにする。それが進化クリーチャー以外のクリーチャーであれば、バトルゾーンに出す。それ以外のカードであれば、(?:自分の)?手札に加える$/, () =>
    on(...(['onAttack', 'onLeave'] as const).map((when): TriggeredAbility => ({ when, effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickFilter: { cardType: 'creature', nonEvolution: true }, pickTo: 'battle', restTo: 'hand' }] })))],
  [/^このクリーチャーがブロックした時、バトルの後で?、?このクリーチャーを破壊する$/, () => on({ when: 'onBlock', effects: [{ type: 'afterAttack', effects: [{ type: 'selfAction', action: 'destroy' }] }] })],
  [/^このクリーチャーが出た時、パワーの一番小さいクリーチャーを1体(?:選び、)?破壊する$/, () => on({ when: 'onSummon', effects: [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 1, filter: { extremePower: 'lowest' } } }] })],
  [/^このクリーチャーがバトルゾーンを離れる時、上から1枚だけがバトルゾーンから離れる$/, () => ({ replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'shedTop' }] })],
  [/^このクリーチャーが出た時、自分のクリーチャー1体につきシールドを1[枚つ]選び、表向きにしてもよい$/, () =>
    on({ when: 'onSummon', effects: [{ type: 'repeat', per: { who: 'self', zone: 'battle' }, unit: 1, effects: [{ type: 'flipShieldFace', target: { owner: 'any', zone: 'shield', count: 1, upTo: true, filter: { faceDown: true } } }] }] })],
  [new RegExp(`^このクリーチャーは、?(${CIVS})のクリーチャーに攻撃されない$`), (m) => ({ keywords: { notAttackedBy: civFilter(m[1]) } })],
  [/^(自分|相手)のシールドを(?:相手|自分)が選ぶ時、(?:相手|自分)が選ぶかわりに(?:自分|相手自身)が選ぶ$/, (m) => statics({ type: 'chooseOwnShields', ...(m[1] === '相手' ? { foe: true } : {}) })],
  [/^相手(?:プレイヤー)?は、カードを(\d+)枚以上引いたターンの終わりに、自身の手札をすべて捨てる$/, (m) =>
    on({ when: 'onTurnEnd', who: 'any', condition: { type: 'compare', left: { who: 'opponent', zone: 'hand', drawnThisTurn: true }, op: '>=', right: +m[1] }, effects: [{ type: 'move', target: all('opponent', 'hand'), to: 'graveyard' }] })],
  [/^(\d+)以下の数字を1つ選ぶ。その数字と同じパワーを持つクリーチャーをすべて破壊する$/, (m) =>
    cast({ type: 'chooseOne', options: Array.from({ length: +m[1] / 500 + 1 }, (_, i) => i * 500).map((n) => ({ label: `${n}`, effects: [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { cardType: 'creature', minPower: n, maxPower: n } } }] })) })],
  [/^自分の([ァ-ヶー・]+)または([ァ-ヶー・]+)がブロックした時、カードを1枚引いてもよい$/, (m) => {
    const filter = { races: [m[1], m[2]] };
    const effects: EffectDef[] = [{ type: 'draw', count: 1 }];
    return on({ when: 'onOtherBlock', who: 'self', filter, optional: true, effects }, { when: 'onBlock', condition: { type: 'selfMatches', filter }, optional: true, effects });
  }],
  [/^自分の([ァ-ヶー・]+)または([ァ-ヶー・]+)が相手(?:プレイヤー)?を攻撃してブロックされなかった時、相手は自身のマナゾーンからカードを1枚選び、(?:持ち主の)?墓地に置く$/, (m) =>
    on({ when: 'onOwnUnblocked', filter: { races: [m[1], m[2]] }, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1, chooser: 'opponent' }, to: 'graveyard' }] })],
  // クローン呪文：すべての墓地にある同じ名前のカードの数だけ、追加で選べる
  [/^(相手の(?:パワー(\d+)以下の)?)?クリーチャーを1体選ぶ。その後、すべての墓地にある《([^》]+)》1枚につき、(?:相手の)?他の(?:パワー\d+以下の)?クリーチャーを1体選んでもよい。選んだクリーチャーをすべて(タップする|破壊する|、?(?:持ち主の)?手札に戻す)$/, (m) => {
    const target: TargetSpec = { owner: m[1] ? 'opponent' : 'any', zone: 'battle', count: 99, countOfChosen: true, countPlus: 1, ...(m[2] ? { filter: { maxPower: +m[2] } } : {}) };
    return cast({ type: 'choose', target: { owner: 'any', zone: 'graveyard', count: 'all', filter: { nameEquals: m[3] } } }, m[4] === 'タップする' ? { type: 'tap', target } : m[4] === '破壊する' ? { type: 'destroy', target } : { type: 'move', target, to: 'hand' });
  }],
  // 見ないで選ぶので、追加の分（選んでもよい）を先に捨てさせても同じ
  [/^相手の手札を1枚見ないで選ぶ。その後、すべての墓地にある《([^》]+)》1枚につき、相手の手札から他の1枚を見ないで選んでもよい。選んだ手札をすべて捨てさせる$/, (m) =>
    cast({ type: 'repeat', per: { who: 'any', zone: 'graveyard', filter: { nameEquals: m[1] } }, unit: 1, effects: [{ type: 'optional', effects: [{ type: 'discardRandom', count: 1 }] }] }, { type: 'discardRandom', count: 1 })],
  [/^自分のターンのはじめにカードを1枚引く時、自分の一番パワーの大きいクリーチャーが相手のどのクリーチャーよりも大きければ、もう1枚余分に引いてもよい$/, () =>
    on({ when: 'onTurnStart', who: 'self', condition: { type: 'ownPowerLargest', strict: true }, optional: true, effects: [{ type: 'draw', count: 1 }] })],
  [/^他のクリーチャーが進化した時、このクリーチャーを破壊する$/, () => on({ when: 'onOtherSummon', who: 'any', filter: { evolution: true, excludeSelf: true }, effects: [{ type: 'selfAction', action: 'destroy' }] })],
  [/^相手が(?:自身のシールドの)?「S・トリガー」を使った時、自分の山札を見る。その中からクリーチャーを1体選び、(?:自分の)?手札に加えてもよい。その後、山札をシャッフルする$/, () =>
    on({ when: 'onShieldTriggerUsed', who: 'opponent', optional: true, effects: [{ type: 'lookAtTop', count: 99, pickCount: 1, pickFilter: { cardType: 'creature' }, pickTo: 'hand', restTo: 'shuffle' }] })],
  [/^各プレイヤーはクリーチャーを召喚する時、支払うコストが(\d+)少なくなる。ただし、コストが1の時は少なくならない$/, (m) =>
    statics({ type: 'costMod', amount: -m[1], minCost: 1, appliesTo: { owner: 'any', filter: { cardType: 'creature' } } })],
  // ── 種族を1つ選ぶ（DM-09） ──
  [/^種族を1つ選ぶ。このターンの終わりに、その種族のクリーチャーをすべてアンタップする$/, () => cast({ type: 'chooseRace' }, { type: 'atTurnEnd', effects: [{ type: 'untap', target: { owner: 'any', zone: 'battle', count: 'all', filter: CHOSEN } }] })],
  [/^種族を1つ選ぶ。次の自分のターン(?:が始まるまで|のはじめまで)、その種族のクリーチャーすべてに「ブロッカー」を与える$/, () =>
    cast({ type: 'chooseRace' }, { type: 'turnStatic', untilNextTurn: true, static: { type: 'grantKeyword', keywords: { blocker: true }, appliesTo: { owner: 'any', filter: CHOSEN } } })],
  [/^種族を1つ選ぶ。このターン、その種族のクリーチャーが破壊される時、墓地に置くかわりに(?:自分の)?手札に戻す$/, () =>
    cast({ type: 'chooseRace' }, grantTurn({ owner: 'self', filter: CHOSEN }, { replacements: [{ event: 'destroyed', subject: 'self', instead: 'toHand' }] }))],
  [/^種族を1つ選ぶ。このターン、その種族のクリーチャーに「スレイヤー」を与える$/, () => cast({ type: 'chooseRace' }, ...turn({ slayer: true }, 'any', CHOSEN))],
  [/^種族を1つ選ぶ。このターン、その種族のクリーチャーは、可能(?:であれば|なら)攻撃し、「パワーアタッカー\+(\d+)」を得る$/, (m) => cast({ type: 'chooseRace' }, ...turn({ mustAttack: true, powerAttacker: +m[1] }, 'any', CHOSEN))],
  [/^種族を1つ選ぶ。このターン、その種族のクリーチャーは、?(?:パワー(\d+)以下のクリーチャーに)?ブロックされない$/, (m) => cast({ type: 'chooseRace' }, ...turn(m[1] ? { unblockableByPowerAtMost: +m[1] } : { unblockable: true }, 'any', CHOSEN))],
  [/^種族を1つ選ぶ。このターン、その種族のクリーチャーは、アンタップしているクリーチャーを攻撃(?:することが)?でき、クリーチャーを攻撃する時ブロックされない$/, () => cast({ type: 'chooseRace' }, ...turn({ attackUntapped: true, unblockableVsCreature: true }, 'any', CHOSEN))],
  [/^種族を1つ選ぶ。自分の墓地から、?その種族のクリーチャーを(\d+)体まで選び、手札に加える$/, (m) => cast({ type: 'chooseRace' }, { type: 'move', target: { owner: 'self', zone: 'graveyard', count: +m[1], upTo: true, filter: { ...CHOSEN, cardType: 'creature' } }, to: 'hand' })],
  [/^種族を1つ選ぶ。その種族のクリーチャーを自分の手札から好きな数選び、マナゾーンに置いてもよい$/, () => cast({ type: 'chooseRace' }, { type: 'move', target: { owner: 'self', zone: 'hand', count: 99, upTo: true, filter: { ...CHOSEN, cardType: 'creature' } }, to: 'mana' })],
];

/** 読む前に直す表記：公式データの誤字と、種族と読み違える「タップされた」 */
export const classicText = (s: string): string =>
  s.replace(/クリ―チャー/g, 'クリーチャー').replace(/ツリー・フォーク/g, 'ツリーフォーク').replace(/タップされた(?=クリーチャー)/g, 'タップしている');

/**
 * DM-01〜09 の「（持ち主の）墓地に置く」は「破壊する」の旧表記。バトルゾーンから墓地に置く効果を、破壊として読む。
 * 自分の名前を種族と読み違えた条件（「日向草以外の自分のクリーチャー」）も、名前の条件に直す。
 */
export function classicFix<V>(v: V, name: string): V {
  if (Array.isArray(v)) return v.map((x) => classicFix(x, name)) as V;
  if (!v || typeof v !== 'object') return v;
  const o = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, classicFix(x, name)])) as Record<string, unknown>;
  if (o.race === name) {
    delete o.race;
    o.nameIncludes = name;
  }
  if (o.type === 'move' && o.to === 'graveyard' && (o.target as TargetSpec).zone === 'battle' && !(o.target as TargetSpec).extraZones) return { type: 'destroy', target: o.target } as V;
  if (o.type === 'selfAction' && o.action === 'graveyard') return { ...o, action: 'destroy' } as V;
  return o as V;
}

export function classicLineDef(key: string): LineDef | undefined {
  const text = classicRewrite(key);
  const direct = findLine(text);
  if (direct) return direct;
  // タップして使う能力などの本文は「このクリーチャーが出た時、」を付けて読まれる：呪文の文として読む
  const body = text.match(/^このクリーチャーが出た時、(.+)$/);
  const def = body ? findLine(body[1]) : undefined;
  return def?.abilities?.length === 1 && def.abilities[0].when === 'onCast' && Object.keys(def).length === 1 ? on({ ...def.abilities[0], when: 'onSummon' }) : undefined;
}

function findLine(text: string): LineDef | undefined {
  for (const [re, build] of LINES) {
    const m = text.match(re);
    if (m) return build(m);
  }
  return undefined;
}
