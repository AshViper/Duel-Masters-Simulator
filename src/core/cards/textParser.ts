// 公式カードの能力テキスト（日本語）を、エンジンが処理できる効果定義に変換する。
// よく使われる定型文だけを読み取り、読み取れない文が1つでもある能力は丸ごと「手動処理」にする
// （一部だけ自動処理すると、カードの処理が間違ったまま進んでしまうため）。
// 誘発のタイミングだけ分かる能力は、その時にログで手動処理を促す（manual 効果）。
import type {
  AltPlay,
  HandTrigger,
  ZoneGate,
  EvolveSpec,
  Applies,
  AttackSwap,
  CardFilter,
  Civilization,
  Condition,
  Quantity,
  ReplacementAbility,
  EffectDef,
  Keywords,
  MoveDest,
  StaticAbility,
  TargetSpec,
  TriggeredAbility,
  TriggerEvent,
} from './types';
import { readLabelFrame } from './labelFrames';
import { asMove, move } from './effects';
import { allLineDefs, type LineDef } from './lineDefs';
import { patternLineDef } from './linePatterns';
import { classicLineDef, classicRewrite } from './officialClassic';
import { RESTATE } from './officialRestate';
import { fixWording, officialCondition, officialLineDef, officialRewrite, officialSentence } from './officialPatterns';
import { diagnoseFirstSentence, parseByGrammar, parseSentenceByGrammar, probeGrammar, setSentenceFallback } from './grammar';

const OLD_WORDING: [RegExp, string][] = [
  [/このクリーチャーは、リンクしている(?:時|間|場合)、?/g, 'このクリーチャーがリンクしていれば、このクリーチャーは'],
  [/リンクしている(?:時|間|場合)、/g, 'リンクしていれば、'],
  [/可能であれば/g, '可能なら'],
  [/かわりに、(?=クロスギア側に)/g, 'かわりに'],
  [/このクリーチャーがバトルゾーンにあり、(?:タップされて|タップして)いれば/g, 'このクリーチャーがタップしていれば'],
  [/バトルゾーンに(?=自分の|相手の)/g, ''],
  [/山札の一番上のカードを(\d+)枚/g, '山札の上から$1枚を'],
  [/表にして/g, '表向きにして'],
  [/(加え|戻し|引い|置い)てよい/g, '$1てもよい'],
  [/そうしたなら/g, 'そうしたら'],
  [/(自分|相手)のターンが終わる(?:時|とき)/g, '$1のターンの終わりに'],
  [/置かれる(?:時|とき)、/g, '置く時、'],
  [/相手のシールドが1枚でもあれば、そのうちの1枚をブレイクする/g, '相手のシールドを1つブレイクする'],
  [/^自分の([^、。]+?1体の上に置く)/, '進化-自分の$1'],
  // 「このクリーチャーがバトルゾーンにある間」は常在能力そのもの
  [/このクリーチャーがバトルゾーンにある間、?/g, ''],
  [/持ち主の墓地に置かれる(?=。|$)/g, '持ち主の墓地に置く'],
  [/代わりに/g, 'かわりに'],
  [/そのあと/g, 'その後'],
  [/バトルのあと/g, 'バトルの後'],
  [/一番(下|上)/g, '$1'],
  [/置かれるかわりに/g, '置くかわりに'],
  [/タップされていない/g, 'アンタップしている'],
  [/ひとつ/g, '1つ'],
  [/このクリーチャーをバトルゾーンに出した(?:時|とき)/g, 'このクリーチャーが出た時'],
  [/バトルゾーンにある/g, ''],
  [/とき、/g, '時、'],
  [/そうした場合/g, 'そうしたら'],
  [/そうしない場合/g, 'そうしなければ'],
  [/自分自身の/g, '自身の'],
  [/上から1枚目/g, '上から1枚'],
  [/そのカードが/g, 'それが'],
  [/バトルゾーンを離れる/g, '離れる'],
  [/攻撃できる時/g, '攻撃する時'],
  [/バトルゾーンに出(る|た)時/g, '出$1時'],
  [/をバトルゾーンに出(す|し|してもよい)(?=[。、]|$)/g, 'を出$1'],
];
const modernWording = (text: string) => OLD_WORDING.reduce((t, [from, to]) => t.replace(from, to), text);

export interface ParsedAbilities {
  keywords: Keywords;
  abilities: TriggeredAbility[];
  statics: StaticAbility[];
  /** 進化元の条件 */
  evolvesFrom?: { race?: string; civilization?: Civilization; civilizations?: Civilization[] };
  /** NEO進化の進化元 */
  neoEvolution?: CardFilter;
  /** G・ゼロの条件 */
  gZero?: Condition;
  /** シールドゾーンにある時に「S・トリガー」を得る条件 */
  shieldTriggerIf?: Condition;
  foeCostCut?: boolean;
  /** このカード自身のコスト軽減 */
  selfCost?: { amount: number; per: Quantity; unit: number; min: number; perEvolveCost?: boolean; perEvolve?: boolean; perEvolveCards?: boolean; extra?: { amount: number; per: Quantity; unit: number }[] };
  /** ハイパー化のコスト */
  hyper?: { count: number; excludeSelf: boolean; filter?: CardFilter };
  /** 侵略・革命チェンジ */
  attackSwap?: AttackSwap;
  /** 置換効果（「破壊される時、かわりに〜」） */
  replacements: ReplacementAbility[];
  /** 条件つきの自分のコスト軽減 */
  condCost?: { amount: number; condition: Condition };
  /** 手札以外から召喚できる */
  summonFrom?: { zones: Array<'graveyard' | 'mana' | 'hyperspatial'>; condition?: Condition };
  /** 超魂X：このカードが下にあるクリーチャーにも与える能力 */
  soul?: Pick<ParsedAbilities, 'keywords' | 'abilities' | 'statics' | 'replacements'>;
  /** サバイバー：自分の他のサバイバーにも与える能力（{S} の付いた能力） */
  survivor?: Pick<ParsedAbilities, 'keywords' | 'abilities' | 'statics' | 'replacements' | 'altPlays' | 'galaxyReturn'>;
  /** 別のコストでの使い方（リサイクル・キリフダッシュ・ギャラクシールドなど） */
  altPlays?: AltPlay[];
  /** 自分のターンのはじめに、表向きで自分のシールドゾーンにあれば召喚する */
  galaxyReturn?: boolean;
  /** 進化元の指定（マナ進化・墓地進化・進化V/GV・スター進化など） */
  evolveSpec?: EvolveSpec;
  /** NEO進化クリーチャーとして召喚する時のコスト軽減 */
  neoCostReduce?: number;
  /** タマシード/クリーチャー：この条件を満たさなければ、バトルゾーンでクリーチャーとして扱わない */
  creatureIf?: { civilization: Civilization; min: number } | { graveyard: number };
  /** 手札にある間の誘発 */
  handTriggers?: HandTrigger[];
  /** 手札・墓地にある間の誘発でバトルゾーンに出る（無月の門など） */
  zoneGates?: ZoneGate[];
  /** 覚醒リンクの条件 */
  awakenLink?: { names: string[]; timing: 'turnStart' | 'always' };
  /** 自動処理できなかった能力の行 */
  manualLines: string[];
  /** 自動処理できた能力の行（キーワード以外） */
  parsedLines: string[];
}

/** 「パワーを－∞する」の数（パワーの最大より十分大きい） */
export const INFINITE_POWER = 999999999;

const CIV: Record<string, Civilization> = { 光: 'light', 水: 'water', 闇: 'darkness', 火: 'fire', 自然: 'nature' };

/** normalizeText の結果。同じ文を言い換えながら何度も読むので覚えておく */
const normalized = new Map<string, string>();

/** 全角→半角、空白除去、カッコ内の補足説明（リマインダー）を除く */
export function normalizeText(s: string): string {
  let t = normalized.get(s);
  if (t === undefined) {
    t = normalizeUncached(s);
    if (normalized.size >= 20000) normalized.clear();
    normalized.set(s, t);
  }
  return t;
}

function normalizeUncached(s: string): string {
  let t = s.normalize('NFKC').replace(/[\s　]+/g, '').replace(/[−‐－–―—]/g, '-').replace(/をー(?=\d)/g, 'を-').replace(/[︎️]/g, '');
  // 「次の中から2回選ぶ。（同じものを選んでもよい）」：カッコの中が大事な指定なので、カッコを消す前に文にする
  t = t.replace(/。?\(同じものを選んでもよい\)。?/g, (m: string, off: number, str: string) => `。同じものを選んでもよい${off + m.length < str.length ? '。' : ''}`);
  // 「自分のシールドを1つ選び、自分の手札に加える。（その「S・トリガー」を使ってもよい）」：カッコの中が大事な指定なので文にする
  t = t.replace(/。?\(その「S・トリガー」を使ってもよい\)。?/g, (m: string, off: number, str: string) => `。その「S・トリガー」を使ってもよい${off + m.length < str.length ? '。' : ''}`);
  // 入れ子のカッコにも対応して内側から消す
  for (let i = 0; i < 3; i++) t = t.replace(/\([^()]*\)/g, '');
  // 「G・ゼロ―」「S・バック-」「龍解?」：能力語の見出しの後の記号は「：」と同じ
  t = t.replace(/^(G・ゼロ|S・バック|セイバー|ウルトラ・セイバー|城|龍解|革命0トリガー)[-?]/, '$1:').replace(/^進化\?/, '進化-');
  return fixWording(t
    // 「罪・無月の大罪3」：能力語の前の「罪・」は分類の印
    .replace(/^罪・(?=無月の)/, '')
    // 「ファイナル革命-このクリーチャーが〜時、」：能力語の見出しの「-」は「：」と同じ（「革命チェンジ-火または〜」のような条件の「-」は変えない）
    .replace(/^([^、。:：\-「」]{2,12})-(?=(?:この|自分の|相手の)[^。]*?時、)/, '$1：')
    // 「こうして山札の下に置かれたカードの枚数以下のコストを持つ」：直前に動かしたカードの枚数
    .replace(/こうして(?:山札の(?:一番)?下に置かれた|山札に戻した|動かした)カードの(?:枚)?数以下のコスト(?:を持つ|の)/g, '【選んだカードの枚数以下】の')
    .replace(/することができない/g, 'できない')
    .replace(/_(?=\d)/g, '-')
    .replace(/そのターン、そのクリーチャー/g, 'このターン、そのクリーチャー')
    .replace(/^この(クリーチャー|ドラグハート)をバトルゾーンに出した時/, 'この$1が出た時')
    // 禁断フィールド：「禁断爆発：このフィールドから封印がすべて外された時、山札に加えてシャッフルする」（目的語のない文はこのカード）
    .replace(/^禁断爆発[:：]この(?:フィールド|カード)から封印がすべて外された時、(山札に加えて)?/, (_, d) => `このクリーチャーが禁断爆発した時、${d ? 'このクリーチャーを山札に加えて' : ''}`)
    // 《お清めシャラップ》「自身の山札の上から1枚目をマナゾーンに置く」：主語のない「自身の」は唱えたプレイヤー
    .replace(/^自身の山札の上から/, '自分の山札の上から')
    .replace(/ひとつ/g, '1つ')
    .replace(/ふたつ/g, '2つ')
    .replace(/みっつ/g, '3つ')
    .replace(/自分自身の/g, '自身の')
    // 言い方の違いをそろえる
    .replace(/バトルゾーンにある(?=自分の|相手の)/g, '')
    .replace(/バトルで勝った時/g, 'バトルに勝った時')
    .replace(/相手がこのクリーチャーを選んだ時/g, 'このクリーチャーが相手に選ばれた時')
    .replace(/パワーは、?([+-]\d+)される/g, 'パワーを$1する')
    .replace(/パワーは、?([^。]+?につき)、?([+-]\d+)される/g, 'パワーを、$1$2する')
    // 「このターン、自分の墓地にあるカード1枚につき、そのクリーチャーのパワーを-1000する」＝そのクリーチャーのパワーを、〜1枚につき-1000する
    .replace(/(このターン、)?([^。、]+?\d+(?:枚|体|つ)につき)、そのクリーチャーのパワーを([+-]\d+)する/g, '$1そのクリーチャーのパワーを、$2$3する')
    .replace(/全て/g, 'すべて')
    .replace(/(相手|自分)の、(?=クリーチャーではない)/g, '$1の')
    .replace(/クリーチャーではない表向きのカード/g, 'クリーチャーではないカード')
    .replace(/(下にあるカードを\d+枚)(?:選び)?、?墓地に/g, '$1墓地に')
    // 「相手のクリーチャーを1体選ぶ。（このターン、）その（選んだ）クリーチャーのパワーを〜」＝1つの文
    .replace(/を(\d+)体選ぶ。(このターン、)?その(?:選んだ)?クリーチャーの/g, 'を$1体選び、$2その')
    // 「このターン、自分のクリーチャー1体はパワーを+3000され、〜攻撃できる」＝選んだ1体に2つの効果（1文にまとめる）
    .replace(/このターン、(自分|相手)のクリーチャー(\d+)体は、?(パワーを[+-]\d+され、)/g, (_, who: string, n: string, rest: string) => `${who}のクリーチャーを${n}体選び、このターン、そのクリーチャーは、${rest}`)
    .replace(/^(鬼タイム|メテオバーン)[:：]/, '$1：')
    .replace(/真上の[▪■▫□◼◾・]+能力/g, '真上の能力')
    .replace(/^このクリーチャーを召喚するコストは、/, 'このクリーチャーの召喚コストは、')
    // 「種族にドラゴンとあるクリーチャー」＝ドラゴン・クリーチャー。「進化クリーチャーではない、種族にドラゴンとある自分のクリーチャー」
    .replace(/(進化(?:クリーチャー)?ではない)、種族に([^、。「」]+?)とある自分のクリーチャー/g, '自分の$1$2・クリーチャー')
    .replace(/種族に([^、。「」]+?)とある(クリーチャー|カード)/g, '$1・$2')
    // 「ドラゴン/ハンター」：どちらかの種族
    .replace(/([ァ-ヶー・]+)\/([ァ-ヶー・]+)/g, '$1または$2')
    // 「「パワーアタッカー+4000」「スピードアタッカー」を与える」：並んだ能力
    .replace(/」「/g, '」と「')
    // 出方の条件つきの誘発：「召喚以外の方法で出た時」「手札以外から出た時」「墓地から出した時」「召喚して出した時」
    .replace(/^(自分のターンに)?相手のクリーチャーが召喚以外の方法で(?:バトルゾーンに)?出た時、/, '相手のクリーチャーが出た時、そのクリーチャーが$1召喚以外の方法で出ていたら、')
    // 「コスト6以下の進化ではないアウトレイジまたはデスパペットを1体」：種族の後にクリーチャーを補う
    .replace(/進化ではない((?!クリーチャー|カード|クロスギア|ドラグハート|エレメント)[ァ-ヶー][ァ-ヶー・]*(?:または[ァ-ヶー][ァ-ヶー・]*)*)を/g, '進化ではない$1・クリーチャーを')
    .replace(/^相手の(クリーチャー|エレメント)が、?(?:相手の)?手札以外(?:のどこ)?から(?:でも)?(?:バトルゾーンに)?出た時、/, '相手の$1が出た時、そのクリーチャーが手札以外から出ていたら、')
    // 「自分の手札を1枚捨て、次の中から1回選ぶ」：捨ててから選ぶ2つの文
    .replace(/^(自分の手札を\d+枚)捨て、(次の(?:中から|うち))/, '$1捨てる。$2')
    .replace(/^このクリーチャーを(?:自分の)?(墓地|マナゾーン)から(?:バトルゾーンに)?出した時、/, 'このクリーチャーが出た時、このクリーチャーが$1から出ていたら、')
    .replace(/^このクリーチャーを召喚して(?:バトルゾーンに)?出した時、/, 'このクリーチャーが出た時、このクリーチャーが召喚によって出ていたら、')
    .replace(/^自分の他のクリーチャーをバトルゾーンに出す時、/, '自分の他のクリーチャーが出た時、')
    // 「新しいシールドとして自分のシールドゾーンに加える」＝シールド化する
    // 「自分の手札を1枚、裏向きのまま、新しいシールドとしてシールドゾーンに置いてもよい」：手札から置くシールドはもともと裏向き
    .replace(/を(\d+(?:枚|体|つ)(?:まで)?)、裏向きのまま、?新しいシールドとして/g, 'を$1、新しいシールドとして')
    .replace(/を、?裏向きのまま、?新しいシールドとして(?:自分の)?シールドゾーンに(?:加え|置)る/g, 'をシールド化する')
    .replace(/を、?裏向きのまま、?新しいシールドとして(?:自分の)?シールドゾーンに(?:加え|置い)てもよい/g, 'をシールド化してもよい')
    // 「〜を1体選び、裏向きにして持ち主のシールドゾーンに新しいシールドとして置く」「〜裏向きにして、新しいシールドとして持ち主のシールドゾーンに置く」
    .replace(/を(\d+(?:体|枚|つ)(?:まで)?選び)、?裏向きにして、?(?:(?:持ち主の|自分の)?シールドゾーンに新しいシールドとして|新しいシールドとして(?:持ち主の|自分の)?シールドゾーンに)置(く|いてもよい)/g, (_, c: string, e: string) => `を${c}、シールド化${e === 'く' ? 'する' : 'してもよい'}`)
    // 「それよりパワーの小さい相手のクリーチャー」＝相手の、それよりパワーの小さいクリーチャー
    .replace(/((?:それ|その呪文|そのクリーチャー)より(?:パワー|コスト)(?:の|が)小さい)(相手|自分)の/g, '$2の$1')
    // 「それよりコストが小さいハンターを1体」：種族の後にクリーチャーを補う
    .replace(/((?:それ|その呪文|そのクリーチャー)より(?:パワー|コスト)(?:の|が)小さい)((?!クリーチャー|カード)[ァ-ヶー][ァ-ヶー・]*)を/g, '$1$2・クリーチャーを')
    // 「相手の進化ではないクリーチャーを1体、表向きのまま、新しいシールドとして持ち主のシールドゾーンに置く」＝選び、表向きでシールド化する
    .replace(/を(\d+)体、?表向きのまま、?新しいシールドとして(?:持ち主の|自分の)?シールドゾーンに置(く|いてもよい)/g, (_, c: string, e: string) => `を${c}体選び、表向きでシールド化${e === 'く' ? 'する' : 'してもよい'}`)
    // 「進化元に含まれるカード1枚につき」＝進化元カード1枚につき
    .replace(/進化元に含まれるカード(\d+)枚につき/g, '進化元カード$1枚につき')
    // 「革命2：〜」：本文に条件が書いてあるので、見出しは外して読む
    .replace(/^革命\d+[:：]/, '')
    // Jトルネード：自分の他のジョーカーズ・クリーチャーを1体、手札に戻す
    .replace(/Jトルネードを(\d+)回までする/g, '自分の他のジョーカーズ・クリーチャーを$1体まで、手札に戻す')
    .replace(/Jトルネードしてもよい/g, '自分の他のジョーカーズ・クリーチャーを1体、手札に戻してもよい')
    .replace(/Jトルネードする/g, '自分の他のジョーカーズ・クリーチャーを1体、手札に戻す')
    .replace(/そのJトルネードされたクリーチャーのコストの合計以下のコスト(?:を持つ|の)/g, '【選んだカードのコストの合計以下】の')
    // 「山札の上から1枚をマナゾーンに置く。その後、そのカードよりコストが小さい」：直前に動かしたカードと比べる
    .replace(/そのカードよりコストが小さい、?/g, '【選んだカードのコスト未満】の')
    .replace(/そのJトルネードされたクリーチャー/g, 'その手札に戻したクリーチャー')
    // 「そのターンの終わりに自分の墓地から出す」（このクリーチャー）
    .replace(/(その|この)ターンの終わりに(?:、)?自分の墓地から(?:バトルゾーンに)?出す/g, '$1ターンの終わりに、このクリーチャーを自分の墓地から出す')
    // 「水または火のカードが合計7枚以上」
    .replace(/((?:光|水|闇|火|自然)(?:または(?:光|水|闇|火|自然))+のカードが)合計(\d+)枚以上/g, '$1$2枚以上')
    // 「そのターン、自分のクリーチャーを2体以上バトルゾーンに出していれば」＝自分のクリーチャーが2体以上出ていれば
    .replace(/(?:その|この)ターン、?自分のクリーチャーを(\d+)体以上(?:バトルゾーンに)?出していれば/g, 'そのターン、自分のクリーチャーが$1体以上出ていれば')
    // 「山札の上から1枚目を見る。それを表向きまたは裏向きにして、新しいシールドとしてシールドゾーンに置く」＝シールド化する（裏向きを選ぶ）
    .replace(/自分の山札の上から1枚目を見る。それを表向きまたは裏向きにして、?新しいシールドとして(?:自分の)?シールドゾーンに置く/g, '自分の山札の上から1枚目をシールド化する')
    // 「各ターン、はじめて相手のクリーチャーがタップした時」＝各ターンに1度（最初の1回で誘発する）
    .replace(/^各ターン、はじめて((?:相手|自分)の[^、。]*?クリーチャーが(?:タップした|攻撃する|出た|破壊された)時、)/, '各ターンに1度、$1')
    // 「自分のマナゾーンにあるカードの枚数以下のコストを持つ」：数えるゾーンの印にする（「自分のマナゾーンから」と取り違えない）
    .replace(/(自分|相手)の(マナゾーン|墓地)(?:にある(?:カード)?)?の(?:カードの)?枚?数以下のコスト(?:を持つ|の)/g, '【$1$2枚数以下】の')
    .replace(/(自分|相手)の(マナゾーン|墓地)にある(?:カード)?の枚数よりコストが小さい/g, '【$1$2枚数未満】の')
    // 「闇ではないクリーチャーの攻撃の終わりに」＝他のクリーチャーが攻撃を終えた時（「このクリーチャーの攻撃の終わりに」は別）
    .replace(/^(?!この)([^、。]*?クリーチャー)の攻撃の終わりに、/, '$1が攻撃を終えた時、')
    // 「相手が自分のクリーチャーを選ぶ時、そのクリーチャーは選べない」＝そのクリーチャーは相手に選ばれない
    .replace(/相手が(?:自分の)?クリーチャーを選ぶ時、そのクリーチャーは選べない/g, 'そのクリーチャーは相手に選ばれない')
    // 《消王ケシカス》「相手のクリーチャーが出て、その能力がトリガーする時、「ノーン!!」と叫びながらこのクリーチャーを破壊してもよい。そうしたら、その能力はトリガーしない」：叫ぶのは演出なので読まない
    .replace(/相手のクリーチャーが(?:バトルゾーンに)?出て、その能力がトリガーする時、(?:「[^」]*」と叫びながら、?)?このクリーチャーを破壊してもよい。そうしたら、その能力はトリガーしない。?(?:[（(]例えば[^）)]*[）)])?/g, '相手のクリーチャーが出て、その能力がトリガーする時、このクリーチャーを破壊して、その能力をトリガーさせなくてもよい')
    // 「このクリーチャーに含まれるカードが10枚以上あれば」＝このクリーチャーにカードが10枚以上含まれていれば
    .replace(/このクリーチャーに含まれるカードが(\d+)枚以上あれば/g, 'このクリーチャーにカードが$1枚以上含まれていれば')
    // 「相手の手札から1枚見ないで選ぶ。相手はそれを見せて、山札の下に置く」＝1文にまとめる（相手は見せて山札の下へ）
    .replace(/相手の手札から(\d+)枚見ないで選ぶ。相手はそれを見せて、山札の下に置く/g, '相手の手札を$1枚見ないで選び、山札の下に置く')
    // オーラ：「これをクリーチャーに付けた時」「このオーラが離れた時」
    .replace(/^これをクリーチャーに付けた時(?:また|、または)はこのオーラが(?:バトルゾーンを)?離れた時、/, 'このクリーチャーがクリーチャーに付けられた時またはバトルゾーンを離れた時、')
    .replace(/^これをクリーチャーに付けた時、/, 'このクリーチャーがクリーチャーに付けられた時、')
    // 「自分の呪文を唱えた時、またはオーラを使った時、」（《機動基盤 コア・キャリバー》）：主語をそろえて2つの誘発にする
    .replace(/^(自分|相手)の呪文を唱えた時、または(?:(?:自分|相手)が)?オーラを使った時、/, '$1が呪文を唱えた時、または$1がオーラを使った時、')
    // ジェネレート：クロスギアをバトルゾーンに出すこと（「自分の手札にあるクロスギアを1枚、コストを支払わずにジェネレートしてもよい」）
    .replace(/自分の手札にある(クロスギア)を(\d+)枚、コストを支払わずにジェネレート/g, '$1を$2枚、自分の手札からコストを支払わずにジェネレート')
    .replace(/ジェネレートしてもよい/g, 'バトルゾーンに出してもよい')
    .replace(/ジェネレートする/g, 'バトルゾーンに出す')
    // 「このクリーチャーにクロスギアをクロスする時」＝このクリーチャーにクロスされた時
    .replace(/^このクリーチャーにクロスギアをクロス(?:する|した)時、/, 'このクリーチャーがクロスされた時、')
    // 「相手に見せてから自分の手札に加える」「クリーチャー1体またはクロスギア1枚を選び」
    .replace(/その中からクリーチャー1体またはクロスギア1枚を選び、/, 'その中からクリーチャーまたはクロスギアを1枚選び、')
    // 「自分のクリーチャーを召喚する時支払うコストは1少なくなる」
    .replace(/を召喚する時(?:に)?支払うコストは(\d+)(少なく|多く)なる/, 'の召喚コストを$1$2する')
    .replace(/^バトルゾーンにある、?(これを(?:クロス|装備)したクリーチャーと同じ種族の)/, '$1')
    .replace(/(クリーチャーを\d+体)、バトルゾーンから(?:自分の)?手札に戻/g, '$1、手札に戻')
    .replace(/(\d+)(体|枚|つ)でもあれば/g, '$1$2以上あれば')
    .replace(/クリーチャー(\d+)体選び/g, 'クリーチャーを$1体選び')
    .replace(/墓地のかわりに/g, '墓地に置くかわりに')
    // 「自分のマナゾーンから、「S・トリガー」付きの呪文を1枚選ぶ。その呪文を、コストを支払わずに唱えてもよい」：選んだ後で使わなくても何も起きないので「〜を1枚、自分のマナゾーンからコストを支払わずに唱えてもよい」と同じ
    .replace(/自分の(マナゾーン|墓地|手札)から、?([^。]+?)を1(枚|体|つ)選ぶ。その(?:呪文|クリーチャー|カード)を、?コストを支払わずに(唱え|召喚し|使っ)てもよい/g, '$2を1$3、自分の$1からコストを支払わずに$4てもよい')
    .replace(/コストが(\d+)以(上|下)の/g, 'コスト$1以$2の')
    .replace(/このクリーチャーの「EXライフ」シールドが(?:自分の)?(?:シールドゾーンを)?離れた時/g, 'このクリーチャーがEXライフシールドを失った時')
    .replace(/(自分|相手)のマナゾーンに(\d+)枚以上カードがあれば/g, '$1のマナゾーンにカードが$2枚以上あれば')
    .replace(/を無限の数、?/g, 'をすべて')
    .replace(/カードをもう(\d+)枚/g, 'カードを$1枚')
    // 「攻撃またはブロックした時」＝「攻撃する時、またはブロックした時」（「あるいは」も同じ。「出した時、または、〜」の読点は除く）
    .replace(/が攻撃あるいはブロックした時/g, 'が攻撃またはブロックした時')
    .replace(/時、または、/g, '時、または')
    .replace(/が攻撃またはブロックした時/g, 'が攻撃する時、またはブロックした時')
    // 「相手がコストを支払わずにクリーチャーを出した時」「相手のクリーチャーが相手のマナゾーンのカードをタップせずに出た時」
    // ＝「相手のクリーチャーが出た時、そのクリーチャーがコストを支払わずに出ていたら」
    .replace(/^相手が(?:コストを支払わずに|マナゾーンのカードをタップせずに)クリーチャーを(?:バトルゾーンに)?出した時、/, '相手のクリーチャーが出た時、そのクリーチャーがコストを支払わずに出ていたら、')
    .replace(/^相手のクリーチャーが(?:(?:相手の)?マナゾーンのカードをタップせずに|コストを支払わずに)(?:バトルゾーンに)?出た時、/, '相手のクリーチャーが出た時、そのクリーチャーがコストを支払わずに出ていたら、')
    // 「自分の墓地にあるコスト7以下の呪文を1枚、コストを支払わずに唱える」＝「〜を1枚、自分の墓地からコストを支払わずに唱える」
    .replace(/^自分の(墓地|手札)にある([^、。]+?)を1(枚|体)、コストを支払わずに/, '$2を1$3、自分の$1からコストを支払わずに')
    // 「山札の上から3枚を、すべてのプレイヤーに見せる」＝表向きにする。「その中から光と闇のカード」＝光または闇のカード
    .replace(/を、?(?:すべてのプレイヤー|相手)に見せる/g, 'を表向きにする')
    .replace(/その中から((?:光|水|闇|火|自然)(?:と(?:光|水|闇|火|自然))+)のカード/g, (_, c: string) => `その中から${c.replace(/と/g, 'または')}のカード`)
    // 公式のテキストで「−」が「?」になっていることがある：「パワーを?2000する」
    .replace(/パワーを\?(\d+)/g, 'パワーを-$1')
    // 「パワーを－∞する」：パワーが必ず0以下になる大きな数として扱う
    .replace(/パワーを-∞する/g, `パワーを-${INFINITE_POWER}する`)
    // 「相手がカードを引いた時、それがそのターンに相手が引く1枚目でなければ、」＝「相手がそのターン2枚目以降のカードを引いた時、」
    .replace(/^(自分|相手)がカードを引いた時、それがそのターンに\1が引く1枚目でなければ、/, '$1がそのターン2枚目以降のカードを引いた時、')
    // 「各ターン、相手はクリーチャーを2体までしか出せない」＝「相手は各ターン2体までしかクリーチャーを出せない」
    .replace(/各ターン、(相手|自分)はクリーチャーを(\d+)体(?:まで)?しか(?:バトルゾーンに)?出せない/g, '$1は各ターン$2体までしかクリーチャーを出せない')
    // 「カードを3枚引き、その後、1枚捨てる」：何を捨てるか書いていない時は自分の手札
    .replace(/(^|、|。)(\d+)枚捨てる/g, '$1自分の手札を$2枚捨てる')
    // 「このクリーチャーが攻撃する時、攻撃の後、このクリーチャーを破壊する」＝攻撃の終わりに
    .replace(/^このクリーチャーが攻撃する時、攻撃の後、/, 'このクリーチャーの攻撃の終わりに、')
    .replace(/を(\d+)枚選んで捨てる/g, 'を$1枚選び、捨てる')
    // 「このクリーチャーは、進化クリーチャーである時しか攻撃できない」
    .replace(/^このクリーチャーは、?進化クリーチャーである時しか攻撃できない/, 'これが進化クリーチャーでなければ、このクリーチャーは攻撃できない')
    // 「自分のシールドが1つもなければ」＝0つ以下なら
    .replace(/(自分|相手)のシールドが1(?:つ|枚)もなければ、/g, '$1のシールドが0つ以下なら、')
    .replace(/(自分|相手)のシールドが0(?:つ|枚)なら、/g, '$1のシールドが0つ以下なら、')
    // 「〜時、山札の上から2枚を〜」：誰の山札か書いていない時は自分の山札
    .replace(/(^|。|時、)山札の上から/g, '$1自分の山札の上から')
    .replace(/^相手のターン中に、相手のクリーチャーが/, '相手のターンに相手のクリーチャーが')
    // 「バトルゾーンにある、コスト7以下のカードを1枚選び」：どちらのプレイヤーのものでも
    .replace(/^バトルゾーンにある、?([^、。]*?)カードを(\d+)(?:枚|つ)選び/, '$1エレメントを$2つ選び')
    // 「水のコスト3以下の、クリーチャーではないカードを1枚、コストを支払わずに使ってもよい」：場所の書いていないものは手札から
    // 「その中から、〜を1枚、コストを支払わずに唱えてもよい」は直前に置いたカードの中からなので手札にしない
    .replace(/(を1(?:枚|体|つ)、)コストを支払わずに(使|唱え|召喚し)/g, (m0, a: string, b: string, at: number, all: string) =>
      /その中から[^。]*$/.test(all.slice(0, at)) ? m0 : `${a}自分の手札からコストを支払わずに${b}`)
    .replace(/各プレイヤーは、?それぞれ(\d+)枚ずつ自身の手札を選び/g, '各プレイヤーは自身の手札を$1枚ずつ選び')
    .replace(/カードをさらに(\d+)枚引/g, 'カードを$1枚引')
    // 「相手のシールドが2枚以下ならば」＝「相手のシールドが2つ以下なら」
    .replace(/シールドが(\d+)(?:枚)?(以下|以上)/g, 'シールドが$1つ$2')
    // 「相手のシールドが5つ以上あれば」＝5つ以上なら
    .replace(/(自分|相手)のシールドが(\d+)つ以上あれば、/g, '$1のシールドが$2つ以上なら、')
    .replace(/ならば、/g, 'なら、')
    // 「コスト5以下のゴッドまたはコスト5以下のオリジン」＝「コスト5以下のゴッドまたはオリジン」（readByGrammar と同じ）
    .replace(/(コスト\d+(?:以下|以上)の)([^、。を]+?)または\1/g, '$1$2または')
    // 「どこからでも自分の墓地に置かれた時」＝墓地に置かれた時
    .replace(/^(この(?:カード|クリーチャー)が)どこからでも(?:自分の)?墓地に置かれた時、/, '$1墓地に置かれた時、')
    // 「このカードを墓地から手札に戻す」（このクリーチャーが破壊された時）
    .replace(/このカードを(?:自分の)?墓地から/g, 'このクリーチャーを自分の墓地から')
    // 「このクリーチャーは、出たターンの間、ブロックされない」：出たターンだけの条件
    .replace(/各プレイヤーは(\d+)枚ずつカードを引いてもよい/g, 'カードを$1枚引いてもよい。相手はカードを$1枚引いてもよい')
    .replace(/^このクリーチャーは、?(?:バトルゾーンに)?出たターンの間、/, 'このクリーチャーが出たターン、このクリーチャーは')
    // 「バトルゾーンにあるエイリアンはすべて〜」：両方のプレイヤーの
    .replace(/^バトルゾーンにある(?!自分|相手|他|、)([^、。]+?はすべて)/, 'すべての$1')
    // 「その数字と同じコストを持つ相手のクリーチャー」＝「相手の、その数字と同じコストを持つクリーチャー」
    .replace(/((?:その|選んだ)数字と同じコスト(?:の|を持つ))(相手|自分)の/g, '$2の、$1')
    // 「コストを支払わずに自分の手札から唱える」＝「自分の手札からコストを支払わずに唱える」
    .replace(/コストを支払わずに、?(自分の(?:手札|墓地|マナゾーン)(?:または(?:手札|墓地))?から)/g, '$1コストを支払わずに')
    // 「山札の上から10枚を表向きにし、その中から〜」「4枚を見て、そのうちの〜」は2つの文として読む
    .replace(/(山札(?:の上|を、?上)から\d+枚(?:目まで)?を)見て、(?=その)/g, '$1見る。')
    .replace(/表向きにし、(?=その(?:中|うち|\d+体))/g, '表向きにする。')
    .replace(/出るまで表向きにし、(?=それを)/g, '出るまで表向きにする。')
    // 「下のカードを墓地に置いてもよい。そのカードがクリーチャーなら、自分の墓地から出す」：置かなかった時は出さない
    .replace(/(下にあるカードを[0-9０-９]+枚、?墓地に置いてもよい。)(そのカードがクリーチャーなら、)(?=自分の墓地から)/g, '$1そうしたら、$2それを')
    // 「自分の〜はすべてパワーを+N」＝「自分の〜すべてのパワーを+N」
    .replace(/((?:自分|相手)の[^、。]+?)はすべて、?パワーを(?=[+＋-－])/g, '$1すべてのパワーを')
    // 「マナゾーンのカードが5枚以下であれば」＝「〜以下なら」。「こうして見せたカードが〜なら」＝「それが〜なら」
    .replace(/(\d+(?:枚|体|つ)(?:以下|以上))であれば、/g, '$1なら、')
    .replace(/こうして(?:見せた|表向きにした)カードが((?:光|水|闇|火|自然)(?:または(?:光|水|闇|火|自然))*)なら、/g, 'それが$1のカードなら、')
    // 「こうして墓地に置いたカードの中から、闇または火の、コスト6以下の、進化ではないクリーチャーを1体(選び、)出す。相手の…を選んでもよい」＝「その中から、…選び、バトルゾーンに出す。その後、…」
    .replace(/こうして墓地に置いたカードの中から、?/g, 'その中から、')
    .replace(/(その中から、[^。]*?)の、(コスト\d+以下)の、?(進化ではない)/g, '$1の$2の$3')
    .replace(/(その中から、[^。]*?クリーチャーを1体)(?:選び、)?出す。(?=相手のクリーチャーを1体選んでもよい)/g, '$1選び、バトルゾーンに出す。その後、')
    // 「山札の下から1枚を墓地に置く」＝「山札の一番下のカードを墓地に置く」。「〜クリーチャーなら出してもよい」＝「…なら、バトルゾーンに出してもよい」
    .replace(/山札の下から1枚を(墓地に置く)/g, '山札の一番下のカードを$1')
    .replace(/(それがコスト\d+以下のクリーチャーなら)、?出してもよい/g, '$1、バトルゾーンに出してもよい')
    .replace(/プレイヤー1人の墓地から選んでもよい/g, 'いずれかのプレイヤーの墓地から選んでもよい')
    // 「山札の上から、相手の人数と同じ枚数、見る」：このアプリは2人対戦なので相手は1人
    .replace(/山札の上から、?相手の人数と同じ枚数(?:を)?、?(見る|表向きにする)/g, '山札の上から1枚を$1')
    // 「相手のマナゾーンにあるカードの枚数よりコストが大きい相手のクリーチャー」：持ち主のマナの枚数と比べる修飾語にまとめる
    .replace(/(?:相手|自分)のマナゾーンにあるカードの枚数よりコストが大きい(相手|自分)の/g, '$1のコストがマナ枚数より大きい'));
}

/** 能力の文ごとの効果定義（lineDefs.ts）を、照合用にそろえたキーで引く表。定義が変わったら作り直す */
let lineDefTable: { revision: number; map: Map<string, LineDef>; loose: Map<string, LineDef> } | null = null;

/** 照合用のキー：全角・半角、空白、カッコの補足説明の違いをなくす。選択肢は「▶」でつなぐ */
export function lineDefKey(line: string, options: string[] = []): string {
  return [...line.split(/[▶►]/), ...options]
    .map((x) => stripIcons(normalizeText(x)).replace(/。$/, ''))
    .filter(Boolean)
    .join('▶');
}

/** 意味の変わらない書き方の違い（見出しの記号・ひとつ／1つ・▼／▶など）をならした照合用の文 */
const looseKey = (key: string): string =>
  key
    .replace(/▼/g, '▶')
    .replace(/このクリーチャーを(召喚して)?バトルゾーンに出した/g, (_m, c?: string) => `このクリーチャーが${c ? '召喚によって' : ''}バトルゾーンに出た`)
    .replace(/。?▶/g, '▶')
    .replace(/^((?:革命|マナ武装)\d+|メテオバーン)[-:：]/, '$1:')
    .replace(/ひとつ/g, '1つ')
    .replace(/このようにして/g, 'こうして')
    .replace(/バトルゾーンに(?=出)/g, '')
    .replace(/バトルゾーンを(?=離れ)/g, '')
    .replace(/バトルゾーンにある(?=自分の|相手の)/g, '')
    .replace(/そうした場合/g, 'そうしたら');

function findLineDef(line: string, options: string[], kind: 'creature' | 'spell' | 'other'): LineDef | undefined {
  const { defs, revision } = allLineDefs();
  if (!lineDefTable || lineDefTable.revision !== revision) {
    const entries = Object.entries(defs).map(([k, v]): [string, LineDef] => [lineDefKey(k), v]);
    lineDefTable = { revision, map: new Map(entries), loose: new Map(entries.map(([k, v]) => [looseKey(k), v])) };
  }
  const key = lineDefKey(line, options);
  // 表記ゆれの引き当ては、ほかの読み方で読めない時だけ（先にすると、正しく読める行を古い定義で上書きする）
  return lineDefTable.map.get(key) ?? patternLineDef(key, kind) ?? officialLineDef(key, kind, useOfficial) ?? (useOfficial ? (classicLineDef(key) ?? lineDefTable.loose.get(looseKey(key))) : undefined);
}

/** 1行まるごとの言い換え（officialRestate.ts）。なければ undefined */
let restateTable: Map<string, string> | undefined;
function restate(line: string): string | undefined {
  restateTable ??= new Map(Object.entries(RESTATE).map(([k, v]) => [lineDefKey(k), v]));
  const [head, ...options] = line.split('\n▶');
  return restateTable.get(lineDefKey(head, options));
}

/** 能力の頭に付くアイコン（{2W} W・ブレイカーなど、キーワードの名前と同じ意味のもの） */
const PLAIN_ICON = /\{(?:\d?[WTQ]|PP|GS|ST|SST|SG|STP)\}/g;
function stripIcons(t: string): string {
  return t.replace(PLAIN_ICON, '');
}

/** normalizeText と同じだが、語の区切りの空白を1つ残す（キーワードが並んだ行の判定用） */
function normalizeKeepSpace(s: string): string {
  let t = s.normalize('NFKC').replace(/[−‐－–]/g, '-').replace(/️/g, '');
  for (let i = 0; i < 3; i++) t = t.replace(/\([^()]*\)/g, '');
  return stripIcons(t).replace(/[\s　]+/g, ' ').trim();
}

/**
 * キーワード能力・決まった言い方の能力の表：言い方（完全一致の文字列・その候補・正規表現）→ 付く Keywords。
 * 言い方の揺れは候補を足し、新しいキーワードは1行足す（エンジンが Keywords を見て処理する）。
 * 「このクリーチャーは、」は「このクリーチャーは」にそろえてから引く
 */
const KEYWORD_LINES: [string | string[] | RegExp, Keywords | ((m: RegExpMatchArray | string[]) => Keywords)][] = [
  ['マッハファイター', { machFighter: true }],
  // S・バック：リキッド・ピープルまたはハンター（種族を指定する形）
  [/^S・バック[:：](?!光|水|闇|火|自然)([^（(]+?)(?:[（(].*[）)])?$/, (m) => ({ sBackRaces: m[1].split(/または|、/) })],
  // 「このクリーチャーは、出たターン、相手プレイヤーを攻撃できる」
  [/^このクリーチャーは出たターン、?相手プレイヤーを攻撃できる$/, { attackPlayersOnEnterTurn: true }],
  // S・バック：闇（闇のカードを自分のシールドゾーンから手札に加える時、そのカードを捨ててもよい。そうしたら、コストを支払わずにこの呪文を唱える）
  [/^S・バック[:：](光|水|闇|火|自然)(?:[（(].*)?$/, (m) => ({ sBack: CIV[m[1]] })],
  ['パワード・ブレイカー', { poweredBreaker: true }],
  ['チャージャー', { charger: true }],
  ['EXライフ', { exLife: true }],
  ['エクストラEXライフ', { extraExLife: true }],
  ['メガ・ラスト・バースト', { megaLastBurst: true }],
  ['シールド・ゴー', { shieldGo: true }],
  ['ガードマン', { guardman: true }],
  ['スーパーガードマン', { superGuardman: true }],
  ['マナゾーンに置く時、このカードはタップして置く', { manaTapped: true }],
  ['自分の山札の最後の1枚を引く時、ゲームに負けるかわりに勝つ', { winOnLastDraw: true }],
  ['ジャストダイバー', { justDiver: true }],
  [/^コスト(\d+)以下の呪文(?:の効果)?によって、相手がクリーチャーを選ぶ時、このクリーチャーは選べない$/, (m) => ({ untargetableBySpellCost: Number(m[1]) })],
  [['このカードがバトルゾーン以外のゾーンにあれば、自分はゲームに負ける', 'このカードがバトルゾーン以外のゾーンにあれば、クリーチャーをすべて破壊し、自分はゲームに負ける'], { loseIfNotInBattle: true }],
  ['相手は自身のクリーチャーに付いている封印を墓地に置けない', { lockOpponentSeals: true }],
  ['このクリーチャーに封印を付けることはできない', { cannotBeSealed: true }],
  ['G・ストライク', { gStrike: true }],
  ['このクリーチャーはブロックできない', { cannotBlock: true }],
  ['このクリーチャーは攻撃されない', { cannotBeAttacked: true }],
  [['相手はこのクリーチャーを選べない', 'このクリーチャーは相手に選ばれない', '相手がクリーチャーを選ぶ時、このクリーチャーは選べない'], { untargetable: true }],
  ['このクリーチャーは攻撃もブロックもできない', { cannotAttack: true, cannotBlock: true }],
  [/^このクリーチャーがシールドをブレイクする時、相手はそのシールドを手札に加えるかわりに、?(?:持ち主の|自身の)?墓地に置く$/, { shieldBurn: true }],
  [
    /^このクリーチャーが(?:相手の)?シールドをブレイクする時、(?:相手は)?そのシールドを手札に加えるかわりに(?:持ち主の)?山札の(?:一番)?下に置く(。その後、各プレイヤーはこうして置かれたシールドの数、カードを引く)?$/,
    (m) => ({ shieldBreakTo: 'deckBottom', ...(m[1] ? { shieldBreakEachDraws: true } : {}) }),
  ],
  ['ブロッカー', { blocker: true }],
  [['S・トリガー', 'S·トリガー', 'スーパー・S・トリガー', 'S・トリガー・プラス'], { shieldTrigger: true }],
  ['スピードアタッカー', { speedAttacker: true }],
  ['スレイヤー', { slayer: true }],
  ['W・ブレイカー', { breaker: 2 }],
  ['T・ブレイカー', { breaker: 3 }],
  ['Q・ブレイカー', { breaker: 4 }],
  ['ワールド・ブレイカー', { breaker: 99 }],
  [/^パワーアタッカー\+(\d+)$/, (m) => ({ powerAttacker: Number(m[1]) })],
  ['このクリーチャーは相手プレイヤーを攻撃できない', { cannotAttackPlayers: true }],
  ['このクリーチャーはクリーチャーを攻撃できない', { cannotAttackCreatures: true }],
  ['このクリーチャーは攻撃できない', { cannotAttack: true }],
  ['このクリーチャーはブロックされない', { unblockable: true }],
  [['このクリーチャーはアンタップしているクリーチャーを攻撃できる', 'このクリーチャーはアンタップされているクリーチャーを攻撃できる', 'このクリーチャーはタップまたはアンタップしているクリーチャーを攻撃できる'], { attackUntapped: true }],
  ['このクリーチャーはすべてのバトルに勝つ', { winsAllBattles: true }],
  ['このクリーチャーは自分のターンのはじめにアンタップしない', { noUntap: true }],
  ['ハンティング', { hunting: true }],
  [/^ササゲール(\d+)$/, (m) => ({ sasageru: Number(m[1]) })],
  [/^(?:バトル中、このクリーチャーのパワーを\+(\d+)する|このクリーチャーのパワーは、?バトル中、?\+(\d+)される)$/, (m) => ({ battlePower: Number(m[1] ?? m[2]) })],
  [['このクリーチャーはバトルに勝った時、破壊される', 'このクリーチャーがバトルに勝った時、このクリーチャーを破壊する'], { suicideOnWin: true }],
  ['相手がクリーチャーを選ぶなら、可能ならこのクリーチャーを選ぶ', { lure: true }],
  ['このクリーチャーの攻撃中、相手は「G・ストライク」を使えない', { noGStrikeAgainst: true }],
  ['水晶チャージャー', { crystalCharger: true }],
  ['ハイパーエナジー', { hyperEnergy: true }],
  ['Zラッシュ', { zRush: true }],
  // シールド・セイバー（補足説明の言い方）
  ['自分のシールドがブレイクされる時、かわりにこのクリーチャーを破壊してもよい', { shieldSaver: true }],
  ['シールド・セイバー', { shieldSaver: true }],
  ['自分のシールドがブレイクされる時、かわりにこのタマシードを破壊してもよい', { shieldSaver: true }],
  // ∞パワーアタッカー：攻撃中、パワーが無限大になる
  ['攻撃中、このクリーチャーのパワーは無限大になる', { powerAttacker: 1_000_000_000 }],
  // 補足説明の言い方：「このクリーチャーはシールドを6つブレイクする」（H・ブレイカーなど）、Evoチャージャー
  [/^このクリーチャーはシールドを(\d+)(?:つ|枚)?ブレイクする$/, (m) => ({ breaker: Number(m[1]) })],
  // 「自分の」が付かない書き方もある（「墓地に置くかわりに手札に戻す」）
  [/^この呪文を唱えた後、墓地に置くかわりに(?:自分の)?マナゾーンに置く$/, { charger: true }],
  [/^この呪文を唱えた後、墓地に置くかわりに(?:自分の)?超次元ゾーンに置く$/, { spellToHyperspatial: true }],
  [/^このクリーチャーの、?各ターン最初の攻撃の終わりに、このクリーチャーをアンタップする$/, { untapAtFirstAttackEnd: true }],
  [/^この呪文を唱えた後、墓地に置くかわりに(?:自分の)?手札に(?:戻す|加える)$/, { spellToHand: 'always' }],
  // サイクロン
  ['このターン、この呪文を唱える直前にクリーチャーを召喚していれば、この呪文を唱えた後、墓地に置くかわりに自分の手札に戻す', { spellToHand: 'afterSummon' }],
  // ∞ブレイカー：相手のシールドをすべてブレイクする
  [['∞ブレイカー', '「∞ブレイカー」を持つクリーチャーは、相手のシールドを好きな数ブレイクできる', 'このクリーチャーは、相手のシールドを好きな数ブレイクできる'], { breaker: 99 }],
  // フュリー・チャージ：出たターンにタップしているクリーチャーを攻撃できる（マッハファイターと同じ扱い）
  [/^(?:フュリー・チャージ[:：])?このクリーチャーは、?バトルゾーンに出たターンに、?タップしているクリーチャーを攻撃できる$/, () => ({ machFighter: true })],
  [/^相手のターンに相手のクリーチャーが出て、その(?:クリーチャーの)?能力がトリガーした時、自分もその能力を使ってもよい$/, { mimicEnemySummon: true }],
  [['相手が自分のクリーチャーを選ぶ時、相手は可能ならこのクリーチャーを選ぶ', '相手が自分のクリーチャーを選ぶ時、可能ならこのクリーチャーを選ぶ'], { lure: true }],
  [
    /^(?:相手のクリーチャーが攻撃する(?:なら|時)、|相手のクリーチャーは、?|このクリーチャーがタップされている間、相手の攻撃クリーチャーは)可能(?:なら|であれば)このクリーチャーを攻撃する$/,
    { attackLure: true },
  ],
  [/^このクリーチャーは(?:パワーがこのクリーチャーより小さい|このクリーチャーよりパワーが小さい)クリーチャーにブロックされない$/, { unblockableBySmaller: true }],
  ['このクリーチャーはこれよりコストが小さいクリーチャーに攻撃されない', { cannotBeAttackedBySmallerCost: true }],
  ['バトルゾーンに置く時、このカードはタップして置く', { entersTapped: true }],
  [/^このクリーチャーは、?(?:バトルゾーンに)?タップして(?:バトルゾーンに)?出る$/, { entersTapped: true }],
  [/^このクリーチャーは、?コスト(\d+)以下の、?クリーチャーの能力または呪文によって相手に選ばれない$/, (m) => ({ untargetableByCreatureCost: Number(m[1]), untargetableBySpellCost: Number(m[1]) })],
  [/^このクリーチャーは(?:バトルゾーンを)?離れない$/, { cannotLeave: true }],
  // クロスギアの種類だけを書いた行（クロスの仕方はエンジンが処理する）
  ['クロスギア', {}],
  ['このクリーチャーはクリーチャーを攻撃できない', { cannotAttackCreatures: true }],
  ['このクリーチャーがバトルする時、バトルの後、このクリーチャーを破壊する', { suicideOnWin: true }],
  [/^このクリーチャーは、?アンタップしている(光|水|闇|火|自然)(?:と(光|水|闇|火|自然))?のクリーチャーを攻撃できる$/, (m) => ({ attackUntappedCivs: m.slice(1).filter(Boolean).map((x) => ({ 光: 'light', 水: 'water', 闇: 'darkness', 火: 'fire', 自然: 'nature' } as const)[x as '光']) })],
  [/^このクリーチャーは、?パワー(\d+)以下のクリーチャーにブロックされない$/, (m) => ({ unblockableByPowerAtMost: Number(m[1]) })],
  [/^このクリーチャーはバトルに勝っても、?バトルの後、?(?:持ち主の)?墓地に置く$/, { suicideOnWin: true }],
  [/^このクリーチャーは、?パワー(\d+)以下のクリーチャーに攻撃(?:またはブロック|もブロックも)されない$/, (m) => ({ immuneToPowerAtMost: Number(m[1]) })],
  [/^このクリーチャーは、?クロスギアをクロスされた(?:タップされていない|アンタップしている)クリーチャーを攻撃できる$/, { attackUntappedCrossed: true }],
  [/^このクリーチャーは、?破壊以外の方法で(?:バトルゾーンを)?離れない$/, { cannotLeaveExceptDestroy: true }],
  [/^このクリーチャーは、?召喚以外の方法で(?:バトルゾーンに)?出ない$/, { summonOnly: true }],
  // 「可能なら毎ターン攻撃する」「可能なら毎ターン、クリーチャーを攻撃する」「可能なら攻撃する」（期間つきで与える時）
  [/^このクリーチャーは、?可能(?:なら|であれば)(?:毎ターン)?、?攻撃する$/, { mustAttack: true }],
  [/^このクリーチャーは、?可能(?:なら|であれば)(?:毎ターン)?、?クリーチャーを攻撃する$/, { mustAttack: true, attackCreaturesIfAble: true }],
  [/^(?:パワード・ブロッカー\+(\d+)|ブロック中、このクリーチャーのパワーを\+(\d+)する)$/, (m) => ({ blockPower: Number(m[1] ?? m[2]) })],
  [
    /^(?!このクリーチャー)(.+?)と(?:バトル中|バトルする時)、このクリーチャーのパワーを\+(\d+)する$/,
    (m) => {
      // 「デーモン・コマンドまたはドラゴン・クリーチャーとバトルする時」：どれかの種族
      const races = m[1].split('または').map((r) => r.replace(/・?クリーチャー$/, ''));
      const civs = races.map((r) => r.match(/^(光|水|闇|火|自然)の?$/)?.[1]).filter((x) => !!x);
      if (civs.length === races.length) return { battlePowerVs: { race: '', civilizations: civs.map((x) => CIV[x!]), amount: Number(m[2]) } };
      return { battlePowerVs: { race: races[0], ...(races.length > 1 ? { races } : {}), amount: Number(m[2]) } };
    },
  ],
  [/^このクリーチャーは、?パワーが0以下の間、?破壊されず、?すべてのバトルに勝つ$/, { immortalAtZeroPower: true }],
  [/^このクリーチャーは、?パワーが0以下の間、?(?:バトルゾーンを)?離れない$/, { stayAtZeroPower: true }],
  [/^各ターン、相手のクリーチャーがはじめて攻撃する(?:なら|時)、可能ならこのクリーチャーを攻撃する$/, { attackLureFirst: true }],
  [/^このクリーチャーは、?バトルゾーンに出した?ターン、?アンタップ(?:されて|して)いるクリーチャーを攻撃できる$/, { untappedTargetsOnEnterTurn: true }],
  [/^このクリーチャーは、?パワーが(\d+)以上の(?:時|間)、「(W|T|Q)・ブレイカー」を得る$/, (m) => ({ breakerAtPower: { min: Number(m[1]), breaker: m[2] === 'W' ? 2 : m[2] === 'T' ? 3 : 4 } })],
  [/^この(?:カード|タマシード|クリーチャー|フィールド)を(?:自分の)?手札からマナゾーンに置いた時、アンタップする$/, { manaUntapped: true }],
  [/^相手のターンにこのクリーチャーが(?:自分の)?手札から捨てられる時、墓地に置くかわりに(?:バトルゾーンに)?出す$/, { discardToBattle: 'always' }],
  [/^このクリーチャーがシールドをブレイクする時、そのシールドを、?かわりに持ち主の山札の一番上に置く$/, { shieldBreakTo: 'deckTop' }],
  [/^このクリーチャーは、?バトル中、?破壊されない$/, () => ({ battleImmuneVsPowerAtMost: 1e9 })],
  [/^このクリーチャーは、?パワー(\d+)以下のクリーチャーとのバトル中、?破壊されない$/, (m) => ({ battleImmuneVsPowerAtMost: Number(m[1]) })],
  [/^この呪文を唱えられなくする(?:効果|能力)を無視する$/, { ignoreCastLocksSelf: true }],
  // G・リンク：出す時、つながるゴッドにリンクしてもよい（補足説明の決まった文はエンジンが処理する）
  [/^(左|右|中央)G・リンク$/, (m) => ({ gLink: m[1] === '左' ? 'left' : m[1] === '右' ? 'right' : 'center' })],
  // 「G・リンク《邪神R・ロマノフ》または《邪神C・ロマノフ》の左横」：名前を指定したクリーチャーの横にリンクする
  [/^G・リンク((?:《[^《》]+》(?:または)?)+)の(左|右)横。?$/, (m) => ({ gLink: m[2] === '左' ? 'left' : 'right', gLinkNames: [...m[1].matchAll(/《([^《》]+)》/g)].map((x) => x[1]) })],
  [/^相手のターンにこのクリーチャーが(?:自分の)?手札から捨てられる時、墓地に置くかわりに(?:バトルゾーンに)?出してもよい$/, { discardToBattle: 'may' }],
  // ササゲールと同じ：「このクリーチャーを召喚する時、自分のクリーチャーを1体破壊してもよい。そうしたら、このクリーチャーの召喚コストを4少なくする」
  [/^このクリーチャーを召喚する時、自分のクリーチャーを1体破壊してもよい。そうしたら、このクリーチャーの召喚コストを(\d+)少なくする$/, (m) => ({ sasageru: Number(m[1]) })],
  ['呪文の効果によって、バトルゾーンにあるクリーチャーを相手が選ぶ時、このクリーチャーを選ぶことはできない', { untargetableBySpellCost: 99 }],
];

/** 能力1行がキーワード能力なら Keywords に反映して true を返す */
export function applyKeywordLine(line: string, kw: Keywords): boolean {
  const t = stripIcons(normalizeText(line)).replace(/。$/, '').replace(/^このクリーチャーは、/, 'このクリーチャーは');
  if (!t) return false;
  // 「ブロッカー W・ブレイカー」のように1行に並んだキーワード
  const words = normalizeKeepSpace(line).split(' ').filter(Boolean);
  if (words.length > 1) {
    const tmp: Keywords = {};
    if (words.every((w) => applyKeywordLine(w, tmp))) return !!Object.assign(kw, tmp);
  }
  for (const [match, value] of KEYWORD_LINES) {
    const m = typeof match === 'string' ? (t === match ? [t] : null) : Array.isArray(match) ? (match.includes(t) ? [t] : null) : t.match(match);
    if (m) return !!Object.assign(kw, typeof value === 'function' ? value(m) : value);
  }
  // 「このクリーチャーはブロックされず、相手に選ばれない」：「〜ず、」でつながった2つの能力
  const two = t.match(/^このクリーチャーは(.+?)ず、(.+)$/);
  if (two) {
    const tmp: Keywords = {};
    if (applyKeywordLine(`このクリーチャーは${two[1]}ない`, tmp) && applyKeywordLine(`このクリーチャーは${two[2]}`, tmp)) return !!Object.assign(kw, tmp);
  }
  return false;
}

// ───────────────────────── 誘発タイミング ─────────────────────────

/**
 * 誘発の出来事の表：言い方 → このクリーチャー自身に起きた時（self）／他のクリーチャーに起きた時（other）。
 * 新しいタイミングはここに1行足し、エンジンの emit でその出来事を誘発させるだけでよい。
 * ownIncludesSelf: 「自分のクリーチャーが〜時」（「他の」なし）はこのクリーチャー自身にも誘発する
 */
const EVENTS: { re: RegExp; self?: TriggerEvent; other?: TriggerEvent; ownIncludesSelf?: boolean }[] = [
  { re: /^(?:召喚によって)?(?:バトルゾーンに)?出た時/, self: 'onSummon', other: 'onOtherSummon', ownIncludesSelf: true },
  { re: /^攻撃する時/, self: 'onAttack', other: 'onOtherAttack', ownIncludesSelf: true },
  { re: /^破壊された時/, self: 'onDestroyed', other: 'onOtherDestroyed' },
  { re: /^このクリーチャーに破壊された時/, other: 'onDestroyedByThis' },
  { re: /^(?:バトルゾーンを)?離れた時/, self: 'onLeave', other: 'onOtherLeave' },
  { re: /^ブロック(?:した|する)時/, self: 'onBlock' },
  { re: /^進化する時/, self: 'onEvolved' },
  { re: /^(?:龍解|覚醒)した時/, self: 'onAwaken' },
  { re: /^相手プレイヤーを攻撃してブロックされなかった時/, self: 'onUnblocked' },
  { re: /^EXライフシールドを失った時/, self: 'onExLifeLeft' },
  { re: /^禁断(?:解放|爆発)した時/, self: 'onUnleash' },
  { re: /^バトルに勝った時/, self: 'onBattleWin', other: 'onOtherBattleWin' },
  { re: /^タップした時/, self: 'onTap', other: 'onOtherTap' },
  { re: /^アンタップした時/, self: 'onUntap', other: 'onOtherUntap' },
  { re: /^攻撃された時/, self: 'onAttacked' },
  { re: /^自分を攻撃する時/, other: 'onOtherAttackPlayer' },
  { re: /^相手に選ばれた時/, self: 'onTargeted' },
  { re: /^クロスされた時/, self: 'onCrossed' },
  { re: /^クリーチャーに付けられた時/, self: 'onAttached' },
  { re: /^攻撃を終えた時/, other: 'onOtherAttackEnd' },
  { re: /^(?:相手の)?シールドを(?:1つ以上)?ブレイクした時/, self: 'onBreak', other: 'onOtherBreak' },
];
/** 「このクリーチャーが」に続く1つの出来事 */
const SELF_EVENTS: [RegExp, TriggerEvent][] = EVENTS.filter((e) => e.self).map((e) => [e.re, e.self!]);
/** 主語なしで書ける出来事（「〜時または自分のターンのはじめに」） */
const TURN_EVENTS: [RegExp, TriggerEvent][] = [
  [/^自分のターンのはじめに/, 'onTurnStart'],
  [/^自分のターンの終わりに/, 'onTurnEnd'],
];

/** subject: 誘発の原因になったカードがある（本文の「そのクリーチャー」で指せる） */
type ParsedTrigger = { when: TriggerEvent[]; /** 「エレメントが出た時」：クリーチャー以外のエレメントが出た時も */ elements?: boolean; who?: TriggeredAbility['who']; filter?: CardFilter; minDrawCount?: number; nthEnter?: number; oncePerTurn?: boolean; subject?: boolean; duringTurn?: 'self' | 'opponent'; rest: string; /** 「このクリーチャーまたは自分の他の〜」：filter は他のクリーチャーの誘発（when の2つ目）だけにかける */ orSelf?: boolean };

/**
 * プレイヤーが主語の誘発：「相手がカードを実行した時」「相手が自身の手札を1枚捨てた時」「カードが自分のシールドゾーンに置かれた時」。
 * 新しい言い方はここに1行足し、エンジンの emit でその出来事を誘発させる。subject: 原因のカードを「それ」で指せる
 */
const PLAYER_EVENTS: { re: RegExp; when: TriggerEvent; filter?: CardFilter }[] = [
  { re: /^(自分|相手)がカードを(?:実行|使用)した時、/, when: 'onPlay' },
  { re: /^(自分|相手)が呪文を唱えた時、/, when: 'onSpellCast' },
  { re: /^(自分|相手)がオーラを使った時、/, when: 'onPlay', filter: { typeLabelIncludes: 'オーラ' } },
  { re: /^(自分|相手)の墓地に、?(?:どこからでも、?)?カードが置かれた時、/, when: 'onGravePut' },
  { re: /^(自分|相手)の超次元ゾーンにカードが置かれた時、/, when: 'onHyperPut' },
  { re: /^(自分|相手)がメクレイドした時、/, when: 'onMekuraid' },
  { re: /^(自分|相手)が(?:自身の)?手札を(?:1枚)?捨てた時、/, when: 'onDiscard' },
  { re: /^(自分|相手)の手札を(?:1枚)?捨てた時、/, when: 'onDiscard' },
  { re: /^(自分|相手)のシールドゾーンのカードが離れた時、/, when: 'onShieldLeft' },
  { re: /^カードが(自分)のマナゾーンに置かれた時、/, when: 'onManaPut' },
  { re: /^(自分|相手)が手札から呪文を捨てた時、/, when: 'onDiscard', filter: { cardType: 'spell' } },
  { re: /^カードが(自分|相手)のシールドゾーンに置かれた時、/, when: 'onShieldAdded' },
  { re: /^(自分|相手)のシールドゾーンにカードを置いた時、/, when: 'onShieldAdded' },
  { re: /^カードが(自分|相手)のシールドゾーンを離れた時、/, when: 'onShieldLeft' },
];

/**
 * 他のクリーチャーが主語の誘発：「自分の他のドラゴンが破壊された時、」「相手のクリーチャーが攻撃する時、」
 * 「このクリーチャーまたは自分のコスト6以上のクリーチャーが出た時、」（orSelf）
 */
function parseOtherTrigger(t: string): ParsedTrigger | null {
  // 「自分の他のエンジェル・コマンドをバトルゾーンに出した時」＝「〜が出た時」
  t = t.replace(/^((?:自分|相手)の[^、。]+?)を(?:バトルゾーンに)?出した時、/, '$1が出た時、');
  const orSelf = t.startsWith('このクリーチャーまたは');
  const body = orSelf ? t.slice('このクリーチャーまたは'.length) : t;
  const head = body.match(/^(?:(自分|相手)の)?(他の)?、?/)!;
  const owner = head[1];
  // 持ち主の書いていない「クリーチャーが破壊された時」「他のクリーチャーが離れた時」は両方のプレイヤーのクリーチャー
  if (!owner && !orSelf && !/^(?:他の)?[^、。この]*クリーチャーが/.test(body)) return null;
  for (let i = body.indexOf('が', head[0].length); i > 0; i = body.indexOf('が', i + 1)) {
    const after = body.slice(i + 1);
    const ev = EVENTS.find((e) => e.other && e.re.test(after));
    if (!ev) continue;
    const rest = after.slice(after.match(ev.re)![0].length);
    if (!rest.startsWith('、')) continue;
    const filter: CardFilter = {};
    const subj = body.slice(head[0].length, i);
    const elements = subj.endsWith('エレメント') && ev.other === 'onOtherSummon';
    const subjMods = elements ? subj.slice(0, -'エレメント'.length) : subj;
    if (subjMods && !parseSubject(subjMods, filter)) return null;
    if (head[2]) filter.excludeSelf = true;
    if (elements) return { when: [ev.other!], who: owner === '自分' ? 'self' : owner === '相手' ? 'opponent' : 'any', ...(Object.keys(filter).length ? { filter } : {}), elements: true, subject: true, rest: rest.slice(1) };
    const who: TriggeredAbility['who'] = owner === '自分' ? 'self' : owner === '相手' ? 'opponent' : 'any';
    const f = Object.keys(filter).length ? { filter } : {};
    if (orSelf) return { when: [ev.self!, ev.other!], who, ...f, subject: true, orSelf: true, rest: rest.slice(1) };
    // 「自分のクリーチャーが出た時」：このクリーチャー自身も含む。条件つきだと自身が合うか分からないので読まない
    if (ev.ownIncludesSelf && owner !== '相手' && !head[2]) {
      return { when: [ev.self!, ev.other!], who, ...f, subject: true, rest: rest.slice(1) };
    }
    return { when: [ev.other!], who, ...f, subject: true, rest: rest.slice(1) };
  }
  return null;
}

/** 文頭の誘発条件を読む。「このクリーチャーが出た時または攻撃する時、」のような組み合わせにも対応 */
function parseTrigger(t: string): ParsedTrigger | null {
  // 「各ターンに1度、〜時、」
  const once = t.match(/^各ターンに(?:1|一)度、(.+)$/);
  if (once) {
    const r = parseTrigger(once[1]);
    return r && { ...r, oncePerTurn: true };
  }
  // 「各ターン、このクリーチャーがはじめて攻撃する時、」「各ターン、はじめて相手のクリーチャーがタップした時、」
  const first = t.match(/^各ターン、(.*?)はじめて、?(.+)$/) ?? t.match(/^各ターン、(このクリーチャーの)最初の(攻撃の終わりに、.+)$/);
  if (first) {
    const r = parseTrigger(first[1] + first[2]);
    return r && { ...r, oncePerTurn: true };
  }
  // 「コスト5以下のクリーチャーがどこからでも自分の墓地に置かれた時、」
  const toGrave = t.match(/^([^、。]*?)クリーチャーが、?どこからでも、?(自分|相手)の墓地に置かれた時、(.+)$/);
  if (toGrave) {
    const filter: CardFilter = { cardType: 'creature' };
    if (!toGrave[1] || parseMods(toGrave[1], filter)) return { when: ['onGravePut'], who: toGrave[2] === '自分' ? 'self' : 'opponent', filter, subject: true, rest: toGrave[3] };
  }
  // 「カードがこのクリーチャーの下を離れた時、」「カードが自分のクリーチャーの下を離れた時、」
  const under = t.match(/^カードが(この|自分の)クリーチャーの下を離れた時、(.+)$/);
  if (under) return { when: [under[1] === 'この' ? 'onUnderLeft' : 'onOwnUnderLeft'], rest: under[2] };
  // 「このクリーチャーの各ブレイクの前に、」
  const bb = t.match(/^(?:このクリーチャーの)?各ブレイクの前に、(.+)$/);
  if (bb) return { when: ['onBeforeBreak'], rest: bb[1] };
  if (t.startsWith('このクリーチャーの攻撃の終わりに、')) return { when: ['onAttackEnd'], rest: t.slice('このクリーチャーの攻撃の終わりに、'.length) };
  // 「相手のターンにこのクリーチャーが出た時、」
  const turnOf = t.match(/^(自分|相手)のターン(?:中)?に、?(この(?:クリーチャー|タマシード)が.+)$/);
  if (turnOf) {
    const r = parseTrigger(turnOf[2]);
    return r && { ...r, duringTurn: turnOf[1] === '自分' ? 'self' : 'opponent' };
  }
  // 「光または水の呪文を自分の手札から唱えた時」：唱えた呪文の条件つき
  const castMods = t.match(/^(?:(自分|相手)が)?、?(.+?)の呪文を(?:(自分|相手)の手札から)?唱えた時、(.+)$/);
  if (castMods && (castMods[1] || castMods[3])) {
    const filter: CardFilter = { cardType: 'spell' };
    if (parseMods(`${castMods[2]}の`, filter)) return { when: ['onSpellCast'], who: (castMods[1] ?? castMods[3]) === '自分' ? 'self' : 'opponent', filter, subject: true, rest: castMods[4] };
  }
  // 「自分が、コスト5以上の、クリーチャーではないカードを実行した時、」：使ったカードの条件つき
  const played = t.match(/^(自分|相手)が、?(.+?)(カード|クリーチャー|呪文)を(?:実行|使用)した時、(.+)$/);
  if (played && played[2] !== '') {
    const filter: CardFilter = played[3] === 'カード' ? {} : { cardType: played[3] === '呪文' ? 'spell' : 'creature' };
    if (parseMods(played[2], filter)) return { when: ['onPlay'], who: played[1] === '自分' ? 'self' : 'opponent', filter, subject: true, rest: played[4] };
  }
  for (const pe of PLAYER_EVENTS) {
    const pm = t.match(pe.re);
    if (pm) return { when: [pe.when], who: pm[1] === '自分' ? 'self' : 'opponent', ...(pe.filter ? { filter: pe.filter } : {}), subject: true, rest: t.slice(pm[0].length) };
  }
  const other = parseOtherTrigger(t);
  if (other) return other;
  let m: RegExpMatchArray | null;
  // 「相手がそのターン2枚目以降のカードを引いた時」「自分がカードを引いた時」
  // 「相手のターン中、相手がそのターンで2枚目以降のカードを引いた時、自分もカードを1枚引いてもよい」（《歌舞音愛 ヒメカット》）
  m = t.match(/^(?:(自分|相手)のターン中に?、)?(自分|相手)が(?:そのターン[でに]?)?(?:(\d+)枚目以降の)?カードを引いた時、(.+)$/);
  if (m)
    return {
      when: ['onDraw'],
      who: m[2] === '自分' ? 'self' : 'opponent',
      ...(m[3] ? { minDrawCount: n(m[3]) } : {}),
      ...(m[1] ? { duringTurn: m[1] === '自分' ? 'self' : 'opponent' } : {}),
      rest: m[4].replace(/^自分も、?/, ''),
    };
  m = t.match(/^各ターン、自分の(\d+)体目のクリーチャーが(?:バトルゾーンに)?出た時、(.+)$/);
  if (m) return { when: ['onOwnNthEnter'], who: 'self', nthEnter: n(m[1]), rest: m[2] };
  m = t.match(/^相手のターンの(はじめ|終わり)に、(.+)$/);
  if (m) return { when: [m[1] === 'はじめ' ? 'onTurnStart' : 'onTurnEnd'], who: 'opponent', rest: m[2] };
  m = t.match(/^各ターンの(はじめ|終わり)に、(.+)$/);
  if (m) return { when: [m[1] === 'はじめ' ? 'onTurnStart' : 'onTurnEnd'], who: 'any', rest: m[2] };
  // 「このカードが墓地に置かれた時、その直前にバトルゾーンにあれば、」
  m = t.match(/^この(?:カード|クリーチャー)が(?:バトルゾーンから)?墓地に置かれた時、(?:その直前にバトルゾーンにあれば、)?(.+)$/);
  if (m && (t.includes('その直前にバトルゾーンにあれば') || t.includes('バトルゾーンから墓地'))) return { when: ['onToGraveFromBattle'], rest: m[1] };
  let rest = t;
  const when: TriggerEvent[] = [];
  let subject = false;
  for (;;) {
    if (!subject && when.length === 0) {
      // タマシードの「このタマシードが出た時」も同じ
      const sm = rest.match(/^この(?:クリーチャー|タマシード|ドラグハート|フィールド|D2フィールド|クロスギア)(?:が|を(?=バトルゾーンに出した時))?/);
      if (sm && SELF_EVENTS.some(([re]) => re.test(rest.slice(sm[0].length)))) {
        rest = rest.slice(sm[0].length);
        subject = true;
      }
    }
    const list = subject ? [...SELF_EVENTS, ...TURN_EVENTS] : TURN_EVENTS;
    const hit = list.find(([re]) => re.test(rest));
    if (!hit) return null;
    rest = rest.slice(rest.match(hit[0])![0].length);
    if (!when.includes(hit[1])) when.push(hit[1]);
    const sep = rest.match(/^、?または、?(?:このクリーチャーが)?/);
    if (sep) {
      rest = rest.slice(sep[0].length);
      continue;
    }
    if (!rest.startsWith('、')) return null;
    return { when, rest: rest.slice(1) };
  }
}

// ───────────────────────── 文の読み取り ─────────────────────────

/** 「〜てもよい」を普通の動詞に戻す */
function stripOptional(s: string): { text: string; optional: boolean } {
  const m = s.match(/^(.*?)(て|で)もよい$/);
  if (!m) return { text: s, optional: false };
  const body = m[1];
  const ends: [string, string][] = [
    ['とばし', 'とばす'], ['引い', '引く'], ['重ね', '重ねる'], ['置い', '置く'], ['戻し', '戻す'], ['出し', '出す'], ['加え', '加える'], ['捨て', '捨てる'],
    ['使っ', '使う'], ['し', 'する'], ['見', '見る'], ['選ん', '選ぶ'], ['唱え', '唱える'], ['させ', 'させる'],
  ];
  for (const [a, b] of ends) if (body.endsWith(a)) return { text: body.slice(0, -a.length) + b, optional: true };
  return { text: s, optional: false };
}

const n = (s: string) => Number(s);
// grammar から任される文は正規表現だけで読む（parseSentence は読めない時に grammar に戻すので、往復させない）
setSentenceFallback((x, ref) => {
  // 「その」「それ」の指す先（誘発の原因・選んだカード）を、この文を読む間だけ refCtx に入れる
  const saved = { ...refCtx };
  refCtx.event = ref.event;
  refCtx.chosen = ref.chosen;
  try {
    return parseSentenceByRegex(normalizeText(x));
  } finally {
    Object.assign(refCtx, saved);
  }
});

/** 対象の修飾語（「パワー3000以下の」「タップしている」など）を CardFilter にする。読めなければ null */
function parseMods(mods: string, filter: CardFilter): boolean {
  let m = civList(mods).replace(/、/g, '');
  const rules: [RegExp, (x: RegExpMatchArray) => void][] = [
    [/^他の/, () => (filter.excludeSelf = true)],
    [/^パワー(\d+)以下の/, (x) => (filter.maxPower = n(x[1]))],
    [/^パワー(\d+)以上の/, (x) => (filter.minPower = n(x[1]))],
    [/^コスト(\d+)以下の/, (x) => (filter.maxCost = n(x[1]))],
    [/^コスト(\d+)以上の/, (x) => (filter.minCost = n(x[1]))],
    [/^このクリーチャー以下のコスト(?:の|を持つ)/, () => (filter.relativeToSource = { stat: 'cost', cmp: 'le' })],
    [/^このクリーチャー以下のパワーを持つ/, () => (filter.relativeToSource = { stat: 'power', cmp: 'le' })],
    [/^コスト(\d+)の/, (x) => (filter.minCost = filter.maxCost = n(x[1]))],
    [/^タップしている/, () => (filter.tapped = true)],
    // 「NEOクリーチャー」：カードの種類
    [/^NEO(?=クリーチャー|$)/, () => (filter.typeLabelIncludes = 'NEO')],
    [/^クロスギアをクロス(?:している|されている|された)/, () => (filter.crossed = true)],
    [/^【選んだカードのコストの合計以下】の/, () => (filter.maxCostSumOfChosen = true)],
    [/^【選んだカードのコスト未満】の/, () => (filter.ltCostOfChosen = true)],
    [/^【選んだカードの枚数以下】の/, () => (filter.maxCostChosenCount = true)],
    // 誘発の原因と比べる：「こうして捨てたカード以下のコストの」「それよりパワーの小さい」「その呪文よりコストが小さい」「そのクリーチャーと同じ種族を持つ」
    [/^こうして捨てたカード以下のコストの/, () => (filter.subjectRel = { stat: 'cost', cmp: 'le' })],
    [/^(?:それ|その呪文|そのクリーチャー)より(パワー|コスト)(?:の|が)小さい/, (x) => (filter.subjectRel = { stat: x[1] === 'パワー' ? 'power' : 'cost', cmp: 'lt' })],
    [/^そのクリーチャーと同じ種族を持つ/, () => (filter.sameRaceAsSubject = true)],
    [/^【(自分|相手)(マナゾーン|墓地|シールドゾーン|手札)枚数以下】の/, (x) => (filter.maxCostCount = { who: x[1] === '自分' ? 'self' : 'opponent', zone: ZONE_WORD[x[2]] as Quantity['zone'] })],
    [/^【(自分|相手)(マナゾーン|墓地|シールドゾーン|手札)枚数未満】の/, (x) => (filter.costBelowCount = { who: x[1] === '自分' ? 'self' : 'opponent', zone: ZONE_WORD[x[2]] as Quantity['zone'] })],
    [/^これを(?:クロス|装備)したクリーチャーと同じ種族の/, () => (filter.sameRaceAsEquipped = true)],
    [/^これを(?:クロス|装備)したクリーチャーと同じ名前の/, () => (filter.sameNameAsEquipped = true)],
    [/^アンタップしている/, () => (filter.untapped = true)],
    [/^(光|水|闇|火|自然)と(光|水|闇|火|自然)を両方持つ/, (x) => (filter.civilizationsAll = [CIV[x[1]], CIV[x[2]]])],
    [/^(光|水|闇|火|自然)の/, (x) => (filter.civilization = CIV[x[1]])],
    [/^((?:光|水|闇|火|自然)(?:または(?:光|水|闇|火|自然))+)の/, (x) => (filter.civilizations = x[1].split('または').map((c) => CIV[c]))],
    [/^進化(?:クリーチャー)?で(?:は)?ない/, () => (filter.nonEvolution = true)],
    [/^クリーチャーではない/, () => (filter.not = { cardType: 'creature' })],
    [/^サイキックではない/, () => undefined],
    // 「闇ではない」「多色ではない」「ドラゴンではない」：その条件に合わないもの
    [/^クリーチャーではない/, () => (filter.not = { cardType: 'creature' })],
    [/^(光|水|闇|火|自然|無色|多色)ではない/, (x) => (filter.not = x[1] === '多色' ? { multicolor: true } : { civilization: x[1] === '無色' ? 'zero' : CIV[x[1]] })],
    // 「《再興王女プリン》ではない」：カード名で除く
    [/^《([^》]+)》ではない/, (x) => (filter.not = { nameIncludes: x[1] })],
    [/^([^、のをにがで「」《》]+?)ではない/, (x) => (filter.not = { race: x[1].replace(/・?クリーチャー$/, '') })],
    [/^種族に([^、のをにがで「」]+?)とある/, (x) => (filter.race = x[1])],
    [/^(?:その|選んだ)数字と同じコスト(?:の|を持つ)/, () => (filter.costIsChosenNumber = true)],
    [/^ツインパクト・?/, () => (filter.twinpact = true)],
    [/^超化獣・?/, () => (filter.hyperForm = true)],
    [/^ハイパーモードを解放している/, () => (filter.hyperMode = true)],
    [/^無色(?!では)の?/, () => (filter.civilization = 'zero')],
    [/^(光|水|闇|火|自然)以外の/, (x) => (filter.not = { civilization: CIV[x[1]] })],
    [/^サイキック以外の/, () => (filter.not = { typeLabelIncludes: 'サイキック' })],
    [/^「([^「」]+)」(?:を持つ|付きの|つきの)/, (x) => {
      const kw: Keywords = {};
      if (!applyKeywordLine(x[1], kw) || Object.keys(kw).length !== 1) throw new Error('unknown keyword');
      filter.hasKeyword = Object.keys(kw)[0] as keyof Keywords;
    }],
    [/^無色の/, () => (filter.civilization = 'zero')],
    [/^進化クリーチャー以外の/, () => (filter.nonEvolution = true)],
    [/^多色の?/, () => (filter.multicolor = true)],
    [/^進化(?=$)/, () => (filter.evolution = true)],
    [/^(?:一番パワーが|パワーが一番)(大きい|小さい)/, (x) => (filter.extremePower = x[1] === '大きい' ? 'highest' : 'lowest')],
    [/^これより(パワー|コスト)が(小さい|大きい)/, (x) => (filter.relativeToSource = { stat: x[1] === 'パワー' ? 'power' : 'cost', cmp: x[2] === '小さい' ? 'less' : 'greater' })],
    [/^この(?:クリーチャー|呪文)より(パワー|コスト)が(小さい|大きい)/,(x) => (filter.relativeToSource = { stat: x[1] === 'パワー' ? 'power' : 'cost', cmp: x[2] === '小さい' ? 'less' : 'greater' })],
    [/^名前に《([^》]+)》とある/, (x) => (filter.nameIncludes = x[1])],
    [/^コストがマナ枚数より大きい/, () => (filter.costAboveOwnerMana = true)],
    // 直前に選んだ（捨てた・戻した）カードと比べる
    [/^(?:その捨てたカード|それ|そのクリーチャー|そのカード)と(?:同じコストの|コストが同じ)/, () => (filter.refCost = 'eq')],
    [/^(?:その捨てたカード|それ|そのクリーチャー)以下のコストの/, () => (filter.refCost = 'le')],
    [/^(?:その捨てたカード|それ|そのクリーチャー)と同じ文明を持つ/, () => (filter.refCivs = true)],
    // 「サイキック・クリーチャー」：超次元ゾーンから出すクリーチャー（種族ではない）
    [/^サイキック・(?:スーパー・)?$/, () => (filter.typeLabelIncludes = 'サイキック')],
    // 「ドラゴン以外の」：その種族を持たない（文明・サイキック・進化クリーチャーは上の規則で読む）
    [/^(?!この|その|それ|自分|相手|他)([^、のをにがで「」《》]+?)以外の/, (x) => {
      if (/クリーチャー|カード|呪文|ゾーン/.test(x[1])) throw new Error('not a race');
      filter.not = { race: x[1] };
    }],
    // 種族：「ドラゴン・」「アビス・」（後ろに クリーチャー/カード が続く）。「AまたはB・」もある
    [/^([^、のをにがで「」・]+(?:・[^、のをにがで「」・]+)*?)・$/, (x) => setRaces(filter, x[1])],
  ];
  while (m) {
    const r = rules.find(([re]) => re.test(m));
    if (!r) return false;
    const x = m.match(r[0])!;
    try {
      r[1](x);
    } catch {
      return false;
    }
    m = m.slice(x[0].length);
  }
  return true;
}

/** 「水、闇、または火」→「水または闇または火」 */
function civList(s: string): string {
  return s.replace(/(光|水|闇|火|自然)、(?:または)?(?=光|水|闇|火|自然)/g, '$1または');
}

/** 種族の名前ではありえない語（読み違えて「シールドという種族」にしないため） */
const NOT_RACE = /[:：]|^(?:シールド|手札|マナ|山札|墓地|カード|エレメント|プレイヤー)$|^すべて|^(?:このターン|そのターン)/;

function setRaces(filter: CardFilter, text: string): void {
  const races = text.replace(/^、/, '').split('または').map((r) => r.replace(/・?(?:クリーチャー|カード)$/, ''));
  // 「クリーチャーまたはタマシード」「タマシードまたは呪文」：種族ではなくカードの種類
  if (races.some((r) => r in TYPE_WORD)) {
    const parts = races.map((r): CardFilter => TYPE_WORD[r] ?? { race: r });
    if (parts.length === 1) Object.assign(filter, parts[0]);
    else filter.anyOf = parts;
    return;
  }
  if (races.length === 1) filter.race = races[0];
  else filter.races = races;
}
/** 「タマシード」「クリーチャーまたはタマシード」のように、カードの種類がもう決まっている条件か（クリーチャーで上書きしない） */
const mixedTypes = (f: CardFilter) => !!f.cardType || f.typeLabelIncludes === 'オーラ' || !!f.anyOf?.some((x) => x.cardType && x.cardType !== 'creature');
const TYPE_WORD: Record<string, CardFilter> = { オーラ: { typeLabelIncludes: 'オーラ' }, '': { cardType: 'creature' }, クリーチャー: { cardType: 'creature' }, タマシード: { cardType: 'tamaseed' }, 呪文: { cardType: 'spell' }, フィールド: { cardType: 'field' }, NEO: { typeLabelIncludes: 'NEO' }, 進化: { cardType: 'evolution' }, 多色エレメント: { multicolor: true }, ドラグハート: { typeLabelIncludes: 'ドラグハート' } };

const ZONE_WORD: Record<string, TargetSpec['zone']> = { 墓地: 'graveyard', マナゾーン: 'mana', 手札: 'hand', シールドゾーン: 'shield', 山札: 'deck', 超次元ゾーン: 'hyperspatial' };

/** 移動元・場所の言い方 */
const FROM_RE = /(自分|相手)の(墓地|マナゾーン|手札|シールドゾーン|超次元ゾーン)(?:から|にある|の(?=[^、]*?(?:カード|クリーチャー|呪文)を))、?/;

/**
 * 対象の言い方（目的語）を読む：「相手の、パワー3000以下のクリーチャーを1体」「コスト5以下のドラゴンを2体まで、自分の墓地から」
 * 「自分のマナゾーンにあるカードを好きな数」など。残りの動詞部分も返す
 */
function parseObject(s: string): { target: TargetSpec; noun: string; filter: CardFilter; explicitOwner: boolean; verb: string } | null {
  let text = s.replace(/^(相手|自分)の、/, '$1の').replace(/^バトルゾーンにある、?/, '');
  let owner: TargetSpec['owner'] | undefined;
  let zone: Zone = 'battle';
  let fromZone = false;
  const from = text.match(FROM_RE);
  if (from && from.index! < text.search(/を/)) {
    owner = from[1] === '自分' ? 'self' : 'opponent';
    zone = ZONE_WORD[from[2]];
    fromZone = true;
    text = text.replace(from[0], '');
  }
  // 「クリーチャーすべてを、〜」は「クリーチャーをすべて、〜」と同じ
  text = text.replace(/(クリーチャー|エレメント)すべてを、?/, '$1をすべて、');
  const m = text.match(
    /^(相手の|自分の)?(好きな数の)?(.*?)(クリーチャー|エレメント|カード|シールド|呪文|手札|(?:ドラグハート・)?ウエポン|ドラグハート|クロスギア)?を、?(?:(\d+)(?:体|枚|つ)(まで)?|(すべて)|(好きな(?:数|枚数)))(?:選び|選んで)?、?(.+)$/,
  );
  if (!m) return null;
  const [, ownerWord, anyPrefix, mods, nounRaw, count, upTo, all, anyCount, verbRaw] = m;
  if (ownerWord === '相手の') owner = 'opponent';
  else if (ownerWord === '自分の') owner = 'self';
  const filter: CardFilter = {};
  let noun = nounRaw ?? '';
  if (!noun) {
    // 名詞のない「ドラゴンを1体」：種族のクリーチャー
    if (!mods || !parseSubject(mods, filter)) return null;
    noun = 'クリーチャー';
  } else if (!parseMods(mods ?? '', filter)) return null;
  // ドラグハート：カードの種類で絞る（クリーチャーではない）
  if (noun?.endsWith('ウエポン')) filter.typeLabelIncludes = 'ウエポン';
  else if (noun === 'ドラグハート' || noun === 'クロスギア') filter.typeLabelIncludes = noun;
  if (noun === 'シールド') {
    if (fromZone) return null;
    zone = 'shield';
  } else if (noun === 'クリーチャー' && zone !== 'battle' && !mixedTypes(filter)) filter.cardType = 'creature';
  else if (noun === '呪文') {
    filter.cardType = 'spell';
  } else if (noun === '手札') {
    if (fromZone || mods) return null;
    zone = 'hand';
  }
  let verb = verbRaw.replace(/^(?:それら?|そのクリーチャー|それらのクリーチャー)を、?/, '');
  const fromAfter = verb.match(/^(自分|相手)の、?(墓地|マナゾーン|手札|シールドゾーン|超次元ゾーン)(?:または(墓地|マナゾーン|手札))?から、?(?:選び、?)?/);
  let extraZones: TargetSpec['zone'][] | undefined;
  if (fromAfter && !fromZone) {
    owner = fromAfter[1] === '自分' ? 'self' : 'opponent';
    zone = ZONE_WORD[fromAfter[2]];
    if (fromAfter[3]) extraZones = [ZONE_WORD[fromAfter[3]]];
    if (noun === 'クリーチャー' && !mixedTypes(filter)) filter.cardType = 'creature';
    if (noun === '呪文') filter.cardType = 'spell';
    verb = verb.slice(fromAfter[0].length);
    fromZone = true;
  }
  // 「カード」はどこのカードか分からなければ読まない（バトルゾーンの「エレメント」は誰のものか書いてあれば読む）
  if (noun === 'カード' && zone === 'battle' && !ownerWord) return null;
  if (noun === '呪文' && zone === 'battle') return null;
  const many = !!(anyPrefix || anyCount);
  const target: TargetSpec = {
    owner: owner ?? (zone === 'battle' ? 'any' : 'self'),
    zone,
    count: all ? 'all' : many ? 99 : n(count),
    ...(upTo || many ? { upTo: true } : {}),
    ...(Object.keys(filter).length ? { filter } : {}),
    ...(extraZones ? { extraZones } : {}),
    ...((zone === 'battle' && (noun === 'カード' || noun === 'ドラグハート' || noun === 'クロスギア')) || noun === 'エレメント' ? { element: true } : {}),
  };
  // 手札・墓地などの「エレメント」：呪文以外のカード（クリーチャー・フィールド・タマシードなど）
  if (noun === 'エレメント' && zone !== 'battle')
    target.filter = { ...(target.filter ?? {}), not: target.filter?.not ? { anyOf: [target.filter.not, { cardType: 'spell' }] } : { cardType: 'spell' } };
  return { target, noun, filter, explicitOwner: !!ownerWord || fromZone, verb };
}

type Zone = TargetSpec['zone'];
type VerbRule = { re: RegExp; zones: Zone[]; build: (t: TargetSpec, m: RegExpMatchArray) => EffectDef | null };

/**
 * 移動の言い方の表：言い方 → 移動先と、動かせる元のゾーン。
 * 新しい言い方・新しい元のゾーンはこの表に1行（または from に1語）足すだけで、エンジンの変更はいらない
 * （エンジンは move 1つで全部の移動を処理する）。
 * tapped: この言い方が「タップして置く」を含む。creatureOnly: クリーチャーだけが対象（「出す」）
 */
const MOVE_VERBS: { re: RegExp; to: MoveDest; from: Zone[]; tapped?: RegExp; faceUp?: RegExp; creatureOnly?: boolean }[] = [
  { re: /^手札に(?:戻す|加える)$/, to: 'hand', from: ['battle', 'shield', 'graveyard', 'mana'] },
  { re: /^(?:タップして)?マナゾーンに(?:タップして)?置く$/, to: 'mana', from: ['battle', 'hand', 'graveyard', 'shield', 'deck'], tapped: /タップして/ },
  { re: /^墓地に置く$/, to: 'graveyard', from: ['battle', 'hand', 'mana', 'shield', 'deck'] },
  { re: /^捨てる$/, to: 'graveyard', from: ['hand'] },
  { re: /^(?:好きな順序で)?山札の(?:一番)?下に(?:置く|戻す)$/, to: 'deckBottom', from: ['battle', 'hand', 'mana', 'graveyard', 'shield'] },
  { re: /^(?:好きな順序で)?山札の(?:一番)?上に(?:置く|戻す)$/, to: 'deckTop', from: ['battle', 'hand', 'mana', 'graveyard', 'shield'] },
  {
    re: /^(?:裏向きにして|表向きで|表向きのまま、?)?(?:新しい)?シールド(?:化する|ゾーンに(?:裏向きにして)?置く|に加える|として(?:シールドゾーンに)?(?:置く|加える))$/,
    to: 'shield',
    faceUp: /^表向き/,
    from: ['battle', 'hand', 'graveyard', 'mana'],
  },
  { re: /^(?:バトルゾーンに)?出す$/, to: 'battle', from: ['hand', 'graveyard', 'mana', 'hyperspatial'], creatureOnly: true },
  { re: /^(?:表向きで|表向きにして|裏向きにして)?、?このクリーチャーの下に(?:重ねて置く|重ねる|置く)$/, to: 'under', from: ['hand', 'graveyard', 'mana'] },
];

/** 移動以外の動詞の一覧。どのゾーンのカードに使えるかと、作る効果 */
const VERBS: VerbRule[] = [
  { re: /^破壊する$/, zones: ['battle'], build: (t) => ({ type: 'destroy', target: t }) },
  { re: /^タップする$/, zones: ['battle', 'mana'], build: (t) => ({ type: 'tap', target: t }) },
  { re: /^アンタップする$/, zones: ['battle', 'mana'], build: (t) => ({ type: 'untap', target: t }) },
  { re: /^(?:それぞれ)?タップまたはアンタップする$/, zones: ['battle'], build: (t) => ({ type: 'tapOrUntap', target: t }) },
  { re: /^(?:相手は)?(?:それら?に|そのクリーチャーに)?封印を1つ(?:ずつ)?付ける$/, zones: ['battle'], build: (t) => ({ type: 'seal', target: t }) },
  ...MOVE_VERBS.map(
    (r): VerbRule => ({
      re: r.re,
      zones: r.from,
      build: (t, m) =>
        move(r.creatureOnly && !t.filter?.typeLabelIncludes && !t.element && !mixedTypes(t.filter ?? {}) ? { ...t, filter: { ...(t.filter ?? {}), cardType: 'creature' } } : t, r.to, {
          ...(r.tapped?.test(m[0]) ? { tapped: true } : {}),
          ...(r.faceUp?.test(m[0]) ? { faceUp: true } : {}),
        }),
    }),
  ),
];

/** 「このクリーチャーを〜」の動詞部分：移動の言い方の表（MOVE_VERBS）をそのまま使う */
function parseSelfVerb(verb: string): EffectDef | null {
  // 「（このクリーチャーを）自分の墓地から手札に戻す」：破壊された後の墓地のこのカード
  const v = verb.replace(/^(?:自分の)?墓地から、?/, '').replace(/^(?:持ち主の|自分の)/, '');
  if (v === '破壊する') return { type: 'selfAction', action: 'destroy' };
  if (v === 'タップする') return { type: 'selfAction', action: 'tap' };
  if (v === 'アンタップする') return { type: 'selfAction', action: 'untap' };
  for (const r of MOVE_VERBS) {
    if (r.to === 'battle' || r.to === 'under' || r.to === 'shieldTop' || !r.from.includes('battle')) continue;
    const m = v.match(r.re);
    if (m) return { type: 'selfAction', action: r.to, ...(r.tapped?.test(m[0]) ? { tapped: true } : {}) };
  }
  return null;
}

/** 「パワーを0にする」をパワー修正で表す時の下げ幅 */
const POWER_ZERO = 1_000_000;

/** 「〜を1体選び、破壊する」の形の文を読む */
function parseTargeted(s: string): EffectDef[] | null {
  const o = parseObject(s);
  if (!o) return null;
  const { target, verb } = o;
  const zone = target.zone;
  // 「このターン、そのクリーチャーはパワーを+2000され、相手プレイヤーを攻撃できない」
  const powAndKw = verb.match(/^(?:このターン、)?(?:その(?:クリーチャー)?|それ)は、?パワーを([+-]\d+)され、(.+)$/);
  if (powAndKw && zone === 'battle') {
    const kw = parseGrant(powAndKw[2]);
    // 2つ目の効果は1つ目で選んだカード（ref: 'chosen'）を指す：同じカードを二度選ばせない
    if (kw) return [{ type: 'powerMod', target, amount: n(powAndKw[1]) }, { type: 'grantKeyword', target: { ...target, ref: 'chosen' }, keywords: kw }];
  }
  // 「このターン、そのクリーチャーに「スピードアタッカー」を与える」「次の自分のターンのはじめまで、それは攻撃できない」
  const grant = verb.match(/^(このターン|次の自分のターンのはじめまで)、?(?:それら?|その(?:クリーチャー)?|選んだクリーチャー)?(?:に|は)、?(.+)$/);
  if (grant) {
    const kw = parseGrant(grant[2]);
    return kw && zone === 'battle' ? [{ type: 'grantKeyword', target, keywords: kw, ...(grant[1] !== 'このターン' ? { untilNextTurn: true } : {}) }] : null;
  }
  const lasting = verb.match(/^(?:その|それの|それらの)?パワーを、?バトルゾーンを離れるまで、?([+-]\d+)する$/);
  if (lasting) return zone === 'battle' ? [{ type: 'powerMod', target, amount: n(lasting[1]), untilLeave: true }] : null;
  const pow = verb.match(/^(?:(このターン|次の自分のターンのはじめまで)、)?(?:(?:その|それの|それらの)?パワーを)([+-]\d+)する$/);
  if (pow) return zone === 'battle' ? [{ type: 'powerMod', target, amount: n(pow[2]), ...(pow[1] === '次の自分のターンのはじめまで' ? { untilNextTurn: true } : {}) }] : null;
  // 「このターン、そのクリーチャーのパワーを、自分の墓地にあるクリーチャー1体につき-1000する」
  const powPer = verb.match(/^(?:このターン、)?(?:その|それの|それらの)パワーを、?(.+?につき)([+-]\d+)する$/);
  if (powPer && zone === 'battle') {
    const pp = parsePer(powPer[1]);
    if (pp && pp.unit === 1) return [{ type: 'powerMod', target, amount: n(powPer[2]), perCount: pp.per }];
  }
  // 「このターン、そのクリーチャーのパワーを0にする」：どれだけ大きく下げても0で止まるので、十分に大きく下げる
  if (/^(?:このターン、)?(?:その|それの|それらの)パワーを0にする$/.test(verb)) return zone === 'battle' ? [{ type: 'powerMod', target, amount: -POWER_ZERO }] : null;
  if (/^(?:その(?:選んだ)?クリーチャーと)?このクリーチャー(?:と|を)(?:その(?:選んだ)?クリーチャーと)?バトルさせる$/.test(verb)) return zone === 'battle' ? [{ type: 'fight', target }] : null;
  // 「裏向きにして持ち主のシールドに加える」：行き先の持ち主の書き方は、どこにあっても読み飛ばす
  const v = verb.replace(/(?:持ち主の|自分の|相手の|自身の)/g, '');
  for (const r of VERBS) {
    if (!r.zones.includes(zone) || (target.extraZones ?? []).some((z) => !r.zones.includes(z))) continue;
    const m = v.match(r.re);
    if (m) {
      const e = r.build(target, m);
      return e && [e];
    }
  }
  return null;
}

/** 「「A」と「B」を与える」「攻撃もブロックもできない」を Keywords にする */
function parseGrant(t: string): Keywords | null {
  if (t === '攻撃できない') return { cannotAttack: true };
  if (t === 'ブロックできない') return { cannotBlock: true };
  if (t === '攻撃もブロックもできない') return { cannotAttack: true, cannotBlock: true };
  if (t === 'アンタップしない') return { noUntap: true };
  const m = t.match(/^「([^「」]+)」((?:と「[^「」]+」)*)を与える$/);
  if (!m) {
    // 「（そのクリーチャーは）離れない」「可能なら攻撃する」「ブロックされない」：このクリーチャー自身の能力の言い方で読む
    const kw: Keywords = {};
    return applyKeywordLine(`このクリーチャーは${t}`, kw) ? kw : null;
  }
  const names = [m[1], ...[...m[2].matchAll(/「([^「」]+)」/g)].map((x) => x[1])];
  const kw: Keywords = {};
  for (const name of names) {
    // 「エスケープ」を与える：破壊される時、かわりに自分のシールドを1つ手札に加えてもよい（置換効果をキーワードとして持たせる）
    if (name === 'エスケープ') kw.escape = true;
    else if (!applyKeywordLine(name, kw)) return null;
  }
  return kw;
}

/** 「自分のドラゴン」「自分の多色クリーチャー」の主語部分を CardFilter にする */
export function parseSubject(t: string, filter: CardFilter): boolean {
  // 「自分のカードが破壊された時」：どのカードでも
  if (t === 'カード') return true;
  if (NOT_RACE.test(t)) return false;
  if (/超化獣$/.test(t)) t += 'クリーチャー';
  if (t === '多色エレメント') return !!Object.assign(filter, { multicolor: true });
  if (/^無色(?:クリーチャー|カード)?$/.test(t)) return !!Object.assign(filter, { civilization: 'zero' }, t.endsWith('クリーチャー') ? { cardType: 'creature' } : {});
  // 「自分の《弾丸超邪 クロスファイア》がなければ」：その名前のカード（名前に含むだけのカードは合わない）
  const named = t.match(/^《([^》]+)》$/);
  if (named) return !!(filter.nameEquals = named[1]);
  // 「闇のコマンド、火のコマンド、名前に《禁断》とあるクリーチャー」：どれかに合うもの
  if (t.includes('、') && !/[「」]/.test(t)) {
    const parts = t.split('、').map((x) => { const f: CardFilter = {}; return x && parseSubject(x, f) ? f : null; });
    if (parts.length > 1 && parts.every(Boolean)) return !!(filter.anyOf = parts as CardFilter[]);
  }
  if (t.endsWith('クリーチャー')) {
    const tmp: CardFilter = {};
    if (parseMods(t.slice(0, -'クリーチャー'.length), tmp)) return !!Object.assign(filter, tmp);
    // 「魔導具クリーチャー」「闇の魔導具クリーチャー」：種族＋クリーチャー
    if (!/^(?:[^、。「」]*の)?[^、のをにがで「」]+クリーチャー$/.test(t)) return false;
    t = t.slice(0, -'クリーチャー'.length);
  }
  // 「水のハンター」「コスト5以上のドラゴン」：修飾語＋種族
  const k = t.lastIndexOf('の');
  if (k > 0 && /^[^、のをにがで「」]+$/.test(t.slice(k + 1))) {
    const tmp: CardFilter = {};
    if (!parseMods(t.slice(0, k + 1), tmp)) return false;
    Object.assign(filter, tmp);
    setRaces(filter, t.slice(k + 1).replace(/・$/, ''));
    return true;
  }
  if (!/^[^、のをにがで「」]+$/.test(t)) return false;
  setRaces(filter, t.replace(/・$/, ''));
  return true;
}

/**
 * 「それ」「そのクリーチャー」が指すもの：同じ能力で前に選んだカードがあればそれ（chosen）、
 * なければ誘発の原因になったカード（event：「相手のクリーチャーが出た時、そのクリーチャーは〜」）
 */
const refCtx = { event: false, chosen: false };

function refTarget(): TargetSpec | null {
  const ref = refCtx.chosen ? 'chosen' : refCtx.event ? 'event' : null;
  return ref && { owner: 'any', zone: 'battle', count: 'all', ref };
}

/** 「その呪文」「選んだカード」：どのゾーンにあっても指す */
function refAnyZone(): TargetSpec | null {
  const t = refTarget();
  return t && { ...t, anyZone: true };
}

/** 効果がカードを選ぶ（動かす）か：後の文の「それ」が指せる */
function choosesCards(e: EffectDef): boolean {
  if (e.type === 'discardRandom' || e.type === 'discardUnder' || e.type === 'deckTopTo' || e.type === 'lookAtTop' || e.type === 'grSummon') return true;
  // 「〜1枚につき、相手のクリーチャーを1体選び、タップする」：くり返しの中で選んだカード（エンジンは選ぶ数を掛け算にして1回で選ぶ）
  if (e.type === 'repeat') return e.effects.some(choosesCards);
  return 'target' in e && typeof e.target === 'object' && !e.target.ref;
}

/** 「それ」「そのクリーチャー」が主語・目的語の文 */
function parseRefSentence(s: string): EffectDef[] | null {
  // 「そうしたら、そのカードをバトルゾーンに出す」：前の文で選んだ（墓地に置いた）カードを、どのゾーンからでも出す
  // 「それがコスト6以下のジョーカーズ・クリーチャーなら、バトルゾーンに出す」：目的語のない「バトルゾーンに出す」も前の文のカード
  if (/^(?:その(?:カード|クリーチャー)|それ)を、?(?:自分の)?(?:墓地から)?、?(?:バトルゾーンに)?出す$/.test(s) || /^バトルゾーンに出す$/.test(s)) {
    const target = refCtx.chosen ? refAnyZone() : null;
    return target && [{ type: 'move', target, to: 'battle' }];
  }
  // 「このターン、それらのGRクリーチャーに「スピードアタッカー」と「ブロッカー」を与える」
  const toThem = s.match(/^(このターン|次の自分のターンのはじめまで)、(?:それら|その|それらの|こうして出した)(?:GR)?(?:クリーチャー)?(?:すべて)?に、?((?:「[^「」]+」(?:と)?)+を与える)$/);
  if (toThem) {
    const target = refTarget();
    const kw = parseGrant(toThem[2].replace(/」(?!と)「/g, '」と「'));
    return target && kw && [{ type: 'grantKeyword', target, keywords: kw, ...(toThem[1] !== 'このターン' ? { untilNextTurn: true } : {}) }];
  }
  // 「このターン、自分の墓地にあるカード1枚につき、そのクリーチャーのパワーを-1000する」
  const perRef = s.match(/^(?:このターン、)?(.+?につき)、?(?:その(?:クリーチャー)?|それ)のパワーを([+-]\d+)する$/);
  if (perRef) {
    const target = refTarget();
    const p = parsePer(perRef[1]);
    return target && p && p.unit === 1 ? [{ type: 'powerMod', target, amount: n(perRef[2]), perCount: p.per }] : null;
  }
  // 「そのターン、そのクリーチャーはパワーを+2000され、相手プレイヤーを攻撃できない」
  const powAnd = s.match(/^(このターン|そのターン|次の自分のターンのはじめまで)、(?:その(?:クリーチャー)?|それ)は、?パワーを([+-]\d+)され、(.+)$/);
  if (powAnd) {
    const target = refTarget();
    const kw = parseGrant(powAnd[3]);
    const until = powAnd[1].startsWith('次') ? { untilNextTurn: true } : {};
    return target && kw && [{ type: 'powerMod', target, amount: n(powAnd[2]), ...until }, { type: 'grantKeyword', target, keywords: kw, ...until }];
  }
  let m = s.match(/^(このターン|次の自分のターンのはじめまで)、(?:その(?:クリーチャー)?|それ)は、?(.+)$/);
  if (m) {
    const target = refTarget();
    const kw = parseGrant(m[2]);
    return target && kw && [{ type: 'grantKeyword', target, keywords: kw, ...(m[1] !== 'このターン' ? { untilNextTurn: true } : {}) }];
  }
  // 「次の相手のターンのはじめに、それらはアンタップしない」
  if (/^(?:次の相手のターンのはじめに、(?:それら?|その(?:クリーチャー)?|それらのクリーチャー)は|(?:それら?|そのクリーチャー|それらのクリーチャー)は、?次の相手のターンのはじめに)アンタップ(?:し|され)ない$/.test(s)) {
    const target = refTarget();
    // タップしたマナゾーンのカードにも（「相手のマナゾーンにあるカードをすべてタップする。〜それらはアンタップしない」）
    return target && [{ type: 'grantKeyword', target: typeof target === 'object' && target.ref === 'chosen' ? { ...target, anyZone: true } : target, keywords: { noUntap: true }, untilNextTurn: true }];
  }
  // 「次の自分のターンのはじめまで、それらはアンタップしない」（吟弾の妖精：相手のクリーチャーを、次の自分のターンのはじめまで）
  if (/^(?:次の自分のターンのはじめまで、(?:それら?|その(?:クリーチャー)?|それらのクリーチャー)は|(?:それら?|そのクリーチャー|それらのクリーチャー)は、?次の自分のターンのはじめまで)アンタップ(?:し|され)ない$/.test(s)) {
    const target = refTarget();
    return target && [{ type: 'grantKeyword', target, keywords: { noUntap: true }, untilNextTurn: true }];
  }
  // 「次の自分のターンのはじめまで、そのクリーチャーのパワーを+4000し、「ブロッカー」を与える」
  m = s.match(/^(このターン|次の自分のターンのはじめまで)、(?:その(?:クリーチャー)?|それ)のパワーを([+-]\d+)し、(「.+」を与え)る$/);
  if (m) {
    const target = refTarget();
    const kw = parseGrant(`${m[3]}る`);
    const until = m[1] !== 'このターン' ? { untilNextTurn: true } : {};
    return target && kw && [{ type: 'powerMod', target, amount: n(m[2]), ...until }, { type: 'grantKeyword', target, keywords: kw, ...until }];
  }
  // 「このターン、そのクリーチャーのパワーを-3000する」「そのクリーチャーのパワーを0にする」
  m = s.match(/^(?:このターン、)?(?:その(?:クリーチャー)?|それ)のパワーを(?:([+-]\d+)する|(0)にする)$/);
  if (m) {
    const target = refTarget();
    return target && [{ type: 'powerMod', target, amount: m[2] ? -POWER_ZERO : n(m[1]) }];
  }
  m = s.match(/^(?:相手は、?)?(?:それ|そのクリーチャー)を、?(.+)$/);
  if (m) {
    const target = refTarget();
    if (!target) return null;
    const v = m[1].replace(/^(?:持ち主の|自分の|相手の|自身の)/, '');
    for (const r of VERBS) {
      if (!r.zones.includes('battle')) continue;
      const vm = v.match(r.re);
      if (vm) {
        const e = r.build(target, vm);
        return e && [e];
      }
    }
  }
  return null;
}

/** 1つの文を効果にする。読めなければ null */
/** 効果の1文を読む。表の読み取り（正規表現）で読めなければ語の組み立て（grammar）で読む（正規表現を消しても、どこから呼ばれても読めるように） */
function parseSentence(s: string): EffectDef[] | null {
  return parseSentenceByRegex(s) ?? parseSentenceByGrammar(s, { chosen: !!refCtx.chosen, event: !!refCtx.event });
}

function parseSentenceByRegex(s: string): EffectDef[] | null {
  const official = useOfficial ? officialSentence(s) : null;
  if (official) return official;
  let m: RegExpMatchArray | null;
  if ((m = s.match(/^このクリーチャーが《(.+?)》と《(.+?)》とリンクしていれば、相手のクリーチャーをすべて破壊する$/)))
    return [{ type: 'conditional', condition: { type: 'linkedWith', names: [m[1], m[2]] }, then: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature' } } }] }];
  if (/^コストの合計がその捨てたカードのコスト以下になるように、?相手のクリーチャーを(\d+)体まで選び、破壊する$/.test(s))
    return [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: Number(RegExp.$1), upTo: true, filter: { cardType: 'creature' }, maxTotalCostOfChosen: true } }];
  if ((m = s.match(/^攻撃しているクリーチャーよりコストが小さいクリーチャーを1体、自分の(手札|墓地|マナゾーン)から出(?:してもよい|す)$/)))
    return [{ type: 'move', target: { owner: 'self', zone: m[1] === '手札' ? 'hand' : m[1] === '墓地' ? 'graveyard' : 'mana', count: 1, upTo: true, filter: { cardType: 'creature', ltAttackerCost: true } }, to: 'battle' }];
  if ((m = s.match(/^相手のクリーチャーを(\d+)体(まで)?選び、深淵送りにする$/)))
    return [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: n(m[1]), ...(m[2] ? { upTo: true } : {}) }, to: 'abyss' }];
  if (/^相手は(?:自身の)?山札の上から1枚目?を墓地に置く$/.test(s)) return [{ type: 'deckTopTo', count: 1, to: 'graveyard', who: 'opponent' }];
  // 直前に墓地に置いた1枚のコストが上限
  if (/^そのカード以下のコストを持つ相手のエレメントを1つ選び、持ち主の手札に戻す$/.test(s))
    return [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, filter: { maxCostSumOfChosen: true } }, to: 'hand' }];
  if ((m = s.match(/^このクリーチャーから進化できるコスト(\d+)以下の、?NEOクリーチャーまたは進化クリーチャーを1体、自分の墓地からこのクリーチャーの上に置く$/)))
    return [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { maxCost: n(m[1]), evolvesOntoSource: true, anyOf: [{ neo: true }, { cardType: 'evolution' }] } }, to: 'battle', ontoSource: true }];
  s = s.replace(/^(一番パワーが(?:大きい|小さい)|このクリーチャーより(?:パワー|コスト)が(?:小さい|大きい)|(?:その捨てたカード|そのクリーチャー|それ)(?:と同じコストの|以下のコストの|と同じ文明を持つ、?))(相手|自分)の/, '$2の$1');
  s = s.replace(/^そのターン、/, 'このターン、');
  // 「このドラゴニック・フィールドを墓地に置く」「このタマシードを破壊する」：カードの種類の名前で書いた自分自身
  s = s.replace(/^この(?:ドラゴニック・フィールド|フィールド|タマシード|クロスギア|カード)を(?=、?(?:自分の|持ち主の)?(?:墓地に置|破壊する|手札に戻す|マナゾーンに置))/, 'このクリーチャーを');
  // 「それがドラゴンなら、〜。そうしたら、そのドラゴンを出す」：前の文で選んだカードを種族の名前で指す
  {
    const rm = refCtx.chosen ? s.match(/^その([^、。をのが「」《》]+)を/) : null;
    const rf: CardFilter = {};
    if (rm && !/クリーチャー|カード|呪文|エレメント|シールド|プレイヤー|数字|枚数|数|クロスギア|ドラグハート|フィールド|タマシード|ウエポン|フォートレス|オーラ|城|手札|山札|墓地|マナ/.test(rm[1]) && parseSubject(rm[1], rf)) s = `そのカードを${s.slice(rm[0].length)}`;
  }
  // 「相手はバトルゾーン、マナゾーン、手札から自身のカードを1枚ずつ選び、好きな順序で山札の一番下に置く」：ゾーンごとに持ち主が選んで動かす
  if ((m = s.match(/^(相手|自分)は、?((?:(?:バトルゾーン|マナゾーン|手札|墓地|シールドゾーン)(?:、|と|または)?)+)から自身の(カード|クリーチャー)を(\d+)(?:枚|体|つ)ずつ選び、(?:好きな順序で)?(山札の(?:一番)?下|山札の(?:一番)?上|墓地|手札|マナゾーン)に(?:置く|加える|戻す)$/))) {
    const zoneOf: Record<string, TargetSpec['zone']> = { バトルゾーン: 'battle', マナゾーン: 'mana', 手札: 'hand', 墓地: 'graveyard', シールドゾーン: 'shield' };
    const zones = m[2].split(/、|と|または/).filter(Boolean).map((z) => zoneOf[z]);
    const to: MoveDest = /下/.test(m[5]) ? 'deckBottom' : /上/.test(m[5]) ? 'deckTop' : (({ 墓地: 'graveyard', 手札: 'hand', マナゾーン: 'mana' }) as Record<string, MoveDest>)[m[5]];
    const owner = m[1] === '相手' ? 'opponent' : 'self';
    if (zones.every(Boolean) && new Set(zones).size === zones.length && !zones.includes(to as TargetSpec['zone']))
      return zones.map((zone) => ({
        type: 'move' as const,
        target: { owner, zone, count: n(m![4]), ...(m![3] === 'クリーチャー' ? { filter: { cardType: 'creature' as const } } : zone === 'battle' ? { element: true } : {}), ...(owner === 'opponent' ? { chooser: 'owner' as const } : {}) },
        to,
      }));
  }
  // 「AすべてとBをすべて〜する」：それぞれを読む
  if ((m = s.match(/^([^、]+?)すべてと、?(.+?)をすべて、?(.+)$/))) {
    const one = (x: string): EffectDef[] | null => {
      for (const v of [x, x.replace('をすべて', 'をすべて、')]) {
        const g = parseBody(v, []);
        if (g && g.every((gr) => !gr.optional && gr.effects.every(hasRealEffect))) return flattenGroups(g);
        const gr = readByGrammar(`${v}。`, [], 'spell');
        const ab = gr?.abilities ?? [];
        if (ab.length === 1 && ab[0].when === 'onCast' && !ab[0].optional && !ab[0].condition && ab[0].effects.every(hasRealEffect)) return ab[0].effects;
      }
      return null;
    };
    const a = one(`${m[1]}をすべて${m[3]}`);
    const b = one(`${m[2]}をすべて${m[3]}`);
    if (a && b) return [...a, ...b];
  }
  const ref = parseRefSentence(s);
  if (ref) return ref;
  if (s === '数字を1つ選ぶ') return [{ type: 'chooseNumber' }];
  // 「コスト4以下のオーラを1つ、自分の墓地からこのクリーチャーに付ける」（《リンネ 丙-三式》）
  if ((m = s.match(/^(?:コスト(\d+)以下の)?オーラを1つ、自分の(墓地|マナゾーン|手札)からこのクリーチャーに付ける$/)))
    return [{ type: 'move', target: { owner: 'self', zone: ZONE_WORD[m[2]], count: 1, filter: { typeLabelIncludes: 'オーラ', ...(m[1] ? { maxCost: n(m[1]) } : {}) } }, to: 'battle', attachToSource: true }];
  // 「相手は、自身のエレメント1つか自身の手札を1枚選び、墓地に置く」：相手が選ぶ
  if (/^相手は、?自身のエレメント1つか自身の手札を1枚選び、(?:持ち主の)?墓地に置く$/.test(s))
    return [{ type: 'move', target: { owner: 'opponent', zone: 'battle', element: true, extraZones: ['hand'], count: 1, chooser: 'owner' }, to: 'graveyard' }];
  // GR召喚：「GR召喚する」「GR召喚を3回する」
  if ((m = s.match(/^GR召喚(?:を(\d+)回)?する$/))) return [{ type: 'grSummon', count: m[1] ? n(m[1]) : 1 }];
  // シールド・プラス：「自分の山札の上から1枚を裏向きで自分のシールド1つの下に置く」「5枚まで、裏向きのまま、自分のシールドいずれか1枚の下に置く」「自分の各シールドの下に置く」
  if ((m = s.match(/^自分の山札の上から(\d+)枚(?:目)?(まで)?を?、?(?:裏向きで|裏向きのまま)?、?自分の(各シールド|シールド(?:いずれか)?1(?:つ|枚))の下に置く$/)))
    return [{ type: 'shieldPlus', count: n(m[1]), ...(m[2] ? { upTo: true } : {}), ...(m[3] === '各シールド' ? { each: true } : {}) }];
  // 「その攻撃の後、このクリーチャーをアンタップする」
  if ((m = s.match(/^その攻撃の後、(.+)$/))) {
    const inner = parseSentence(m[1]);
    return inner && [{ type: 'afterAttack', effects: inner }];
  }
  // 「次の自分のターンのはじめまで、自分の手札に加えるシールドカードすべてに「S・トリガー」を与える」（ツインパクトはどちらの面も）
  if ((m = s.match(/^(次の自分のターンのはじめまで|このターン)、?自分の(?:シールドゾーンから)?手札に加える(.+?)(?:すべて)?に「S・トリガー」を与える$/))) {
    const filter: CardFilter = {};
    if (!/^(?:シールド)?カード$/.test(m[2]) && !parseSubject(m[2], filter)) return null;
    return [{ type: 'turnStatic', static: { type: 'shieldTriggerGrant', filter, allSides: true }, ...(m[1].startsWith('次') ? { untilNextTurn: true } : {}) }];
  }
  // ツインパクトの呪文側：「クリーチャー側を出す」＝このカードをクリーチャーとしてバトルゾーンに出す
  if (/^(?:このカードの)?クリーチャー側を、?(?:バトルゾーンに)?出す$/.test(s)) return [{ type: 'putSelfIntoBattle' }];
  // 覚醒・龍解・解除・ループ覚醒：このカードを裏返す
  if (/^この(?:クリーチャー|ドラグハート)を、?(?:コスト(?:が|の)大きいほうに|クリーチャー側に)裏返す$/.test(s)) return [{ type: 'flipSelf', to: 'back' }];
  if (/^このドラグハートを、?クリーチャー側に裏返し、アンタップする$/.test(s)) return [{ type: 'flipSelf', to: 'back', untap: true }];
  if (/^この(?:クリーチャー|ドラグハート)を、?(?:コスト(?:が|の)小さいほうに|フォートレス側に|ウエポン側に)裏返す$/.test(s)) return [{ type: 'flipSelf', to: 'front' }];
  if (/^このクリーチャーを、?《[^》]+》のほうに裏返す$/.test(s)) return [{ type: 'flipSelf', to: 'toggle' }];
  // メテオバーン覚醒：「このクリーチャーの下にあるカードをすべて墓地に置く」
  if (/^このクリーチャーの下にあるカードをすべて、?(?:自分の)?墓地に置く$/.test(s)) return [{ type: 'discardUnder', count: 0 }];
  // メクレイド：「アビス・メクレイド5する」＝山札の上から3枚を見て、コスト5以下のアビスを1枚（W・メクレイドは6枚を見て2枚まで）、コストを支払わずに使ってもよい。残りは山札の下
  if ((m = s.match(/^(?:自分は)?([^、。]+?)・(W・)?メクレイド(\d+|∞)する$/))) {
    // 「火・メクレイド」「クリーチャー・メクレイド」「火のクリーチャー・メクレイド」は種族ではなく文明・カードの種類
    const kind = m[1].match(/^(?:(光|水|闇|火|自然)の?)?(クリーチャー)?$/);
    const what: CardFilter = kind && (kind[1] || kind[2]) ? { ...(kind[1] ? { civilization: CIV[kind[1]] } : {}), ...(kind[2] ? { cardType: 'creature' as const } : {}) } : { race: m[1] };
    const pickFilter: CardFilter = { ...what, ...(m[3] === '∞' ? {} : { maxCost: n(m[3]) }) };
    return [
      { type: 'lookAtTop', count: m[2] ? 6 : 3, pickCount: m[2] ? 2 : 1, pickFilter, pickTo: 'none', restTo: 'deckBottom', mekuraid: true },
      { type: 'playFree', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen', anyZone: true } },
      { type: 'mekuraidDone' },
    ];
  }
  // 「自分のツインパクトクリーチャー1体の呪文側を、バトルゾーンに置いたままコストを支払わずに唱える」
  if (/^自分のツインパクト・?クリーチャー1体の呪文側を、?バトルゾーンに置いたまま、?コストを支払わずに唱える$/.test(s))
    return [{ type: 'castOwnTwin', target: { owner: 'self', zone: 'battle', count: 1, filter: { twinpact: true } } }];
  // 「それの出た時にトリガーする能力を1つ使う」（離れた自分のクリーチャー）
  if (/^それの(?:バトルゾーンに)?出た時にトリガーする能力を1つ使う$/.test(s)) {
    const target = refAnyZone();
    return target && [{ type: 'useAbilityOf', target, when: 'onSummon' }];
  }
  // 「このターンに破壊された自分のエレメントをすべて、自分の墓地から出す」
  const revivedAll = s.match(/^このターンに破壊された自分の(エレメント|クリーチャー)をすべて、?(?:自分の)?墓地から(?:バトルゾーンに)?出(す|してもよい)$/);
  if (revivedAll) {
    const mv: EffectDef = { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', filter: { destroyedThisTurn: true, not: { cardType: 'spell' } } }, to: 'battle' };
    return revivedAll[2] === 'す' ? [mv] : [{ type: 'optional', effects: [mv] }];
  }
  // 「コストの合計が5以下になるように、下にあったクリーチャーを好きな数、自分の墓地から出す」「下にあった残りのカードを好きな数、自分の墓地から手札に戻す」
  const underBack = s.match(/^コストの合計が(\d+)以下になるように、?下にあったクリーチャーを好きな数、?(?:自分の)?墓地から(?:バトルゾーンに)?出す$/);
  if (underBack)
    return [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 99, upTo: true, maxTotalCost: n(underBack[1]), filter: { wasUnderSource: true, cardType: 'creature' } }, to: 'battle' }];
  if (/^下にあった残りのカードを好きな数、?(?:自分の)?墓地から(?:自分の)?手札に戻す$/.test(s))
    return [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 99, upTo: true, filter: { wasUnderSource: true } }, to: 'hand' }];
  // 「その手札に戻したクリーチャーの「このクリーチャーが出た時」で始まる能力を1つ使う」（Jトルネード）
  if (/^その手札に戻したクリーチャーの「このクリーチャーが(?:バトルゾーンに)?出た時」で始まる能力を1つ使う$/.test(s)) {
    const target = refAnyZone();
    return target && [{ type: 'useAbilityOf', target, when: 'onSummon' }];
  }
  // 「（こうして捨てたカードがジョーカーズなら、）そのカードの「このクリーチャーが出た時」で始まる能力を1つ使ってもよい」
  const usePrev = s.match(/^(?:その|こうして(?:捨てた|墓地に置いた|手札に戻した))(?:カード|クリーチャー)の「このクリーチャーが(?:バトルゾーンに)?出た時」で始まる能力を1つ使(う|ってもよい)$/);
  if (usePrev) {
    const target = refAnyZone();
    const eff: EffectDef[] | null = target && [{ type: 'useAbilityOf', target, when: 'onSummon' }];
    return eff && (usePrev[1] === 'う' ? eff : [{ type: 'optional', effects: eff }]);
  }
  // Jビッグ1：「自分の他のジョーカーズの、Jビッグ1以外の、出た時にトリガーする能力を1つ使う」
  if (/^Jビッグ1する$/.test(s))
    return [{ type: 'useAbilityOf', target: { owner: 'self', zone: 'battle', count: 1, filter: { race: 'ジョーカーズ', excludeSelf: true, hasOnSummonAbility: true } }, when: 'onSummon', jbig: true }];
  // 「コストの合計が7以下になるよう、水のサイキック・クリーチャーを2体まで選び、自分の超次元ゾーンからバトルゾーンに出す」
  const psyTotal = s.match(/^コストの合計が(\d+)以下になるよう(?:に)?、(.*?)サイキック・クリーチャーを(\d+)体まで選び、自分の超次元ゾーンから(?:バトルゾーンに)?出す$/);
  if (psyTotal) {
    const filter: CardFilter = { cardType: 'creature', typeLabelIncludes: 'サイキック' };
    if (!parseMods(psyTotal[2], filter)) return null;
    return [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: n(psyTotal[3]), upTo: true, maxTotalCost: n(psyTotal[1]), filter }, to: 'battle' }];
  }
  // 「このターン、このクリーチャーはブロックされず、このクリーチャーがシールドをブレイクする時、相手はそのシールドを手札に加えるかわりに自身の墓地に置く」
  if (/^このターン、このクリーチャーはブロックされず、このクリーチャーがシールドをブレイクする時、相手はそのシールドを手札に加えるかわりに(?:自身の|持ち主の)?墓地に置く$/.test(s))
    return [{ type: 'grantKeyword', target: 'self', keywords: { unblockable: true, shieldBurn: true } }];
  // 「そのクリーチャーを自分の墓地からこのクリーチャーの下に置く」（破壊されたクリーチャー）
  const toUnder = s.match(/^そのクリーチャーを(?:自分の)?墓地からこのクリーチャーの下に置(く|いてもよい)$/);
  if (toUnder) {
    const target = refAnyZone();
    if (!target) return null;
    const mv: EffectDef = { type: 'move', target, to: 'under' };
    return toUnder[1] === 'く' ? [mv] : [{ type: 'optional', effects: [mv] }];
  }
  // 「相手のゴッドのリンクを無限の数、外す」「すべてのゴッドのリンクを外す」
  const unlinkM = s.match(/^(相手の|自分の|すべての)ゴッドのリンクを(?:すべて|無限の数)?、?外す$/);
  if (unlinkM) return [{ type: 'godUnlink', who: unlinkM[1] === '相手の' ? 'opponent' : unlinkM[1] === '自分の' ? 'self' : 'any' }];
  // 「ターンの残りをとばす」
  if (/^(?:その)?ターンの残りをとばす$/.test(s)) return [{ type: 'skipRestOfTurn' }];
  if (/^(?:その)?ターンの残りをとばしてもよい$/.test(s)) return [{ type: 'optional', effects: [{ type: 'skipRestOfTurn' }] }];
  // 「このクリーチャーを自分の墓地から出す」（破壊された時など）
  const selfBack = s.match(/^このクリーチャーを(?:自分の)?(墓地|マナゾーン)から(?:バトルゾーンに)?出(す|してもよい)$/);
  if (selfBack) {
    const mv: EffectDef = { type: 'move', target: { owner: 'self', zone: ZONE_WORD[selfBack[1]], count: 1, filter: { selfOnly: true } }, to: 'battle' };
    return selfBack[2] === 'す' ? [mv] : [{ type: 'optional', effects: [mv] }];
  }
  // 「このクリーチャーとそのクリーチャーをバトルさせる」（誘発の原因になったクリーチャー）
  if (/^このクリーチャーとそのクリーチャーをバトルさせる$/.test(s)) {
    const target = refTarget();
    return target && [{ type: 'fight', target }];
  }
  // 「そのターン、このクリーチャーは「スピードアタッカー」を得、すべてのバトルに勝つ」
  const selfTurn = s.match(/^(?:この|その)ターン、このクリーチャーは、?((?:「[^「」]+」(?:と)?)+)を得、すべてのバトルに勝つ$/);
  if (selfTurn) {
    const kw = parseGrant(`${selfTurn[1].replace(/」(?!と)「/g, '」と「')}を与える`);
    return kw && [{ type: 'grantKeyword', target: 'self', keywords: { ...kw, winsAllBattles: true } }];
  }
  // 「自分のターンの終わりに、自分のクリーチャー1体に封印を1つ付ける」（選んで付ける）
  const sealOne = s.match(/^(自分|相手)の(.*?)クリーチャー(\d+)体に封印を1つ付ける$/);
  if (sealOne) {
    const filter: CardFilter = {};
    if (!parseMods(sealOne[2], filter)) return null;
    return [{ type: 'seal', target: { owner: sealOne[1] === '自分' ? 'self' : 'opponent', zone: 'battle', count: n(sealOne[3]), ...(Object.keys(filter).length ? { filter } : {}) } }];
  }
  // 「このクリーチャーはシールドを1つブレイクする」（攻撃していなくても、相手のシールドをブレイクする）
  const selfBreak = s.match(/^このクリーチャーは(?:相手の)?シールドを(\d+)つブレイクする$/);
  if (selfBreak) return [{ type: 'breakShields', count: n(selfBreak[1]) }];
  // 「このターン、自分のクリーチャー1体は、タップされていないクリーチャーを攻撃できる」
  const untapAtk = s.match(/^このターン、(自分|相手)のクリーチャー(\d+)体は、?(?:タップされていない|アンタップしている)クリーチャーを攻撃できる$/);
  if (untapAtk) return [{ type: 'grantKeyword', target: { owner: untapAtk[1] === '自分' ? 'self' : 'opponent', zone: 'battle', count: n(untapAtk[2]) }, keywords: { attackUntapped: true } }];
  // 「このターン、自分のクリーチャー1体に「スピードアタッカー」を与える」：選んだクリーチャーに与える
  const grantN = s.match(/^このターン、(自分|相手)の(.*?)クリーチャー(\d+)体に、?(「.+」を与え)る$/);
  if (grantN) {
    const filter: CardFilter = {};
    const kw = parseGrant(grantN[4] + 'る');
    if (!kw || !parseMods(grantN[2], filter)) return null;
    return [{ type: 'grantKeyword', target: { owner: grantN[1] === '自分' ? 'self' : 'opponent', zone: 'battle', count: n(grantN[3]), ...(Object.keys(filter).length ? { filter } : {}) }, keywords: kw }];
  }
  // 「このターン、バトルゾーンにあるクリーチャーすべてのパワーを、自分のマナゾーンにある闇のカード1枚につき-1000する」
  const perAll = s.match(/^このターン、(?:バトルゾーンにある)?クリーチャーすべてのパワーを、?(.+?につき)、?([+-]\d+)する$/);
  if (perAll) {
    const p = parsePer(perAll[1]);
    if (!p || p.unit !== 1) return null;
    return [{ type: 'turnStatic', static: { type: 'powerMod', amount: n(perAll[2]), appliesTo: { owner: 'any' }, perCount: p.per } }];
  }
  // 「相手はマナゾーンまたはシールドゾーンにある自身のカードを合計2枚選び、墓地に置く」
  const twoZones = s.match(/^相手は(マナゾーン|シールドゾーン|手札)または(マナゾーン|シールドゾーン|手札)にある自身のカードを合計(\d+)枚選び、(?:持ち主の)?墓地に置く$/);
  if (twoZones)
    return [{ type: 'move', target: { owner: 'opponent', zone: ZONE_WORD[twoZones[1]], extraZones: [ZONE_WORD[twoZones[2]]], count: n(twoZones[3]), chooser: 'owner' }, to: 'graveyard' }];
  // 「コストが同じカードが2枚出るまで、自分の山札の上からカードを表向きにする」
  const sameCost = s.match(/^コストが同じカードが(\d+)枚出るまで、?自分の山札の上から(?:カードを)?(?:1枚ずつ)?表向きにする$/);
  if (sameCost) return [{ type: 'revealUntilSameCost', count: n(sameCost[1]) }];
  // 「こうして自分の山札をすべて表向きにした場合、このターンの後に自分のターンを追加し、残りのゲーム中、〜」
  const wholeDeck = s.match(/^こうして自分の山札をすべて表向きにした場合、(.+)$/);
  if (wholeDeck) {
    const parts = wholeDeck[1].split(/(?<=追加)し、/);
    const then: EffectDef[] = [];
    for (const [i, p] of parts.entries()) {
      const e = parseSentence(i < parts.length - 1 ? `${p}する` : p);
      if (!e) return null;
      then.push(...e);
    }
    return [{ type: 'conditional', condition: { type: 'not', condition: { type: 'didNot' } }, then }];
  }
  // 「残りのゲーム中、自分の山札のカードが1枚もなくても、自分はゲームに負けない」
  if (/^残りのゲーム中、?自分の山札(?:の|に)カードが(?:1枚も)?なくても、?自分はゲームに負けない$/.test(s))
    return [{ type: 'turnStatic', static: { type: 'cannotLose', who: 'self', deckOutOnly: true }, forGame: true }];
  // 「表向きにしたカードをすべて手札に加える」：前の文で表向きにしたカード
  if (/^(?:こうして)?表向きにしたカードをすべて、?(?:自分の)?手札に加える$/.test(s))
    return [{ type: 'move', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen', anyZone: true }, to: 'hand' }];
  // 「そのクロスギアをこのクリーチャーに、コストを支払わずにクロスする」（前の文で出したクロスギア）
  if (/^(?:その|それらの)クロスギアを、?このクリーチャーに、?(?:コストを支払わずに)?クロスする$/.test(s)) {
    const target = refTarget();
    return target && [{ type: 'attachGear', target, to: 'self' }];
  }
  // 「自分のクロスギアを好きな数、コストを支払わずに自分のクリーチャーにクロスする」
  const gearsTo = s.match(/^自分の(?:バトルゾーンにある)?クロスギアを、?(?:(好きな数)|(\d+)つ(まで)?)、?(?:コストを支払わずに)?(自分のクリーチャー|このクリーチャー)にクロスする$/);
  if (gearsTo) {
    const count = gearsTo[1] ? 99 : n(gearsTo[2]);
    return [{ type: 'attachGear', target: { owner: 'self', zone: 'battle', count, ...(gearsTo[1] || gearsTo[3] ? { upTo: true } : {}), element: true, filter: { typeLabelIncludes: 'クロスギア' } }, to: gearsTo[4] === 'このクリーチャー' ? 'self' : 'choose' }];
  }
  // ストマック・ガーデン：「相手のクリーチャーを1体選び、そのクリーチャーとそれにクロスされているクロスギアをすべて持ち主のマナゾーンに置く」
  const withGears = s.match(/^(?:バトルゾーンにある)?(相手|自分)のクリーチャーを(\d+)体選び、そのクリーチャーとそれにクロスされているクロスギアをすべて持ち主の(マナゾーン|手札|墓地)に(?:置く|戻す)$/);
  if (withGears) {
    const to = withGears[3] === 'マナゾーン' ? 'mana' : withGears[3] === '手札' ? 'hand' : 'graveyard';
    return [{ type: 'move', target: { owner: withGears[1] === '相手' ? 'opponent' : 'self', zone: 'battle', count: n(withGears[2]) }, to, withGears: true }];
  }
  // ラスト・バースト：「このカードの呪文側をコストを支払わずに唱える」
  if (/^このカードの呪文側を、?コストを支払わずに唱える$/.test(s)) return [{ type: 'castSelfTwin' }];
  // フレンド・バーストなど：「このクリーチャーの呪文側を、バトルゾーンに置いたままコストを支払わずに唱える」
  if (/^この(?:クリーチャー|カード)の呪文側を、?バトルゾーンに置いたまま、?コストを支払わずに唱える$/.test(s)) return [{ type: 'castOwnTwin' }];
  // 「その呪文を相手の墓地からコストを支払わずに唱える」「選んだ呪文があればコストを支払わずに唱える」：前の文のカードを使う
  if (/^(?:その|選んだ|それらの)(?:呪文|クリーチャー|カード)(?:があれば、?|を)(?:(?:自分|相手)の(?:墓地|手札|マナゾーン|山札)から)?、?コストを支払わずに(?:唱える|実行する|召喚する|出す|使う)$/.test(s)) {
    const target = refAnyZone();
    return target && [{ type: 'playFree', target }];
  }
  // 「（それが呪文なら、）自分が墓地からコストを支払わずに唱えてもよい」：直前に捨てさせた呪文を自分が唱える
  if (/^自分が(?:その)?墓地からコストを支払わずに唱える$/.test(s)) {
    const target = refAnyZone();
    return target && [{ type: 'playFree', target }];
  }
  // 「それと同じ枚数のカードを自分のマナゾーンから手札に戻す」：前の文で動かした枚数だけ
  if ((m = s.match(/^(?:それ|その枚数|こうして[^、]*?の)と同じ(?:枚数|数)(?:の|だけ)、?(.+?)を、?(.+)$/))) {
    const one = refCtx.chosen ? (parseSentence(`${m[1]}を1枚、${m[2]}`) ?? parseSentence(`${m[1]}を1体、${m[2]}`)) : null;
    if (one) return [{ type: 'repeat', per: 'chosen', unit: 1, effects: one }];
  }
  // 「自分の山札の上から1枚を表向きにしてこのクリーチャーの下に置く」
  if ((m = s.match(/^自分の山札の上から(\d+)枚(?:目)?を、?(?:表向きにして|表向きにし|裏向きのまま)?、?このクリーチャーの下に置く$/))) return [{ type: 'deckTopTo', count: n(m[1]), to: 'under' }];
  // 「自分の手札を1枚表向きにして、新しいシールドとしてシールドゾーンに置く」
  if ((m = s.match(/^自分の手札を(\d+)枚、?表向きにして、?(?:新しい)?シールドとして(?:自分の)?シールドゾーンに(?:置く|加える)$/)))
    return [{ type: 'move', target: { owner: 'self', zone: 'hand', count: n(m[1]) }, to: 'shield', faceUp: true }];
  if (s === '相手の手札を見る') return [{ type: 'lookAtHand' }];
  // 「このターン、相手のクリーチャーが攻撃する時、〜」：このターンの間、攻撃のたびに起きる
  if ((m = s.match(/^このターン、相手のクリーチャーが攻撃する時、(.+)$/))) {
    const effects = parseSentence(m[1]);
    return effects ? [{ type: 'turnStatic', static: { type: 'onOpponentAttack', effects } }] : null;
  }
  // 「このターン、クリーチャーが攻撃する時、その攻撃の終わりにそのクリーチャーを破壊する」（どちらのクリーチャーも）
  if (/^このターン、クリーチャーが攻撃する時、その攻撃の終わりにそのクリーチャーを破壊する$/.test(s))
    return [{ type: 'turnStatic', static: { type: 'onOpponentAttack', anyPlayer: true, effects: [{ type: 'afterAttack', effects: [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'event' } }] }] } }];
  // 「こうして自分のエレメントを破壊したら、このクリーチャーをアンタップする」
  if (s === 'こうして自分のエレメントを破壊したら、このクリーチャーをアンタップする')
    return [{ type: 'conditional', condition: { type: 'chosenMatches', filter: {}, owner: 'self' }, then: [{ type: 'selfAction', action: 'untap' }] }];
  if (/^各プレイヤーはカードを(\d+)枚引く$/.test(s)) return [{ type: 'draw', count: n(s.match(/\d+/)![0]), who: 'both' }];
  // 「その中にある、選んだ数字と同じコストを持つカード1枚につき」：直前に見た相手の手札の中
  s = s.replace(/^その中にある、?(?=(?:その|選んだ)数字)/, '相手の手札にある');
  // 「進化クリーチャーではない、種族にドラゴンとある自分のクリーチャーを1体、〜」：持ち主より前に書かれた条件を後ろへ
  const pre = s.match(/^(.+?)、?(自分|相手)の(クリーチャー|カード|エレメント)を(.+)$/);
  if (pre && !/^(?:自分|相手|この|その|それ)/.test(pre[1]) && !/[をにがは]/.test(pre[1].replace(/種族に|名前に/g, '')) && parseMods(pre[1].replace(/、$/, ''), {})) s = `${pre[2]}の${pre[1]}${pre[3]}を${pre[4]}`;
  // 「パワーの合計が13000以下になるよう、相手のクリーチャーを好きな数選び、破壊する」
  if ((m = s.match(/^パワーの合計が(\d+)以下になるよう(?:に)?、?(.+)$/))) {
    const r = parseSentence(m[2]);
    const e = r?.length === 1 ? r[0] : null;
    if (!e || !('target' in e) || typeof e.target !== 'object' || e.target.count === 'all') return null;
    return [{ ...e, target: { ...e.target, maxTotalPower: n(m[1]) } } as EffectDef];
  }
  // 「クリーチャーすべてに封印を1つ付ける」「このクリーチャーに封印を3つ付ける」
  if (/^クリーチャーすべてに(?:、?それぞれ)?封印を1つ(?:ずつ)?付ける$/.test(s)) return [{ type: 'seal', target: { owner: 'any', zone: 'battle', count: 'all' } }];
  // 禁断フィールド「このフィールドが出た時、封印を4つ付ける」：目的語のない文はこのカード
  if ((m = s.match(/^(?:このクリーチャーに)?封印を(\d+)つ付ける$/)))
    return Array.from({ length: n(m[1]) }, (): EffectDef => ({ type: 'seal', target: { owner: 'self', zone: 'battle', count: 'all', element: true, filter: { selfOnly: true } } }));
  // 「このターン、このクリーチャーはアンタップしているクリーチャーを攻撃できる」：このクリーチャーにキーワードを与える
  if ((m = s.match(/^(このターン|次の自分のターンのはじめまで)、(このクリーチャーは.+)$/))) {
    const kw: Keywords = {};
    if (applyKeywordLine(m[2], kw)) return [{ type: 'grantKeyword', target: 'self', keywords: kw, ...(m[1] !== 'このターン' ? { untilNextTurn: true } : {}) }];
  }
  // 「各プレイヤーは自身のシールドを1枚ずつ選び、持ち主の墓地に置く」：それぞれ自分のカードを選ぶ
  if ((m = s.match(/^各プレイヤーは、?自身の(.+?)を(\d+)(枚|体|つ)(?:ずつ)?選び、(.+)$/))) {
    // 「各プレイヤーは自身のシールドゾーンにあるカードを3枚ずつ選び、残りを墓地に置く」：選んだものを残し、残りに行う
    const rest = m[4].match(/^残りを(?:すべて)?(.+)$/);
    if (rest) {
      const zone = m[1].replace(/ゾーンにあるカード$/, '').replace(/にあるカード$/, '');
      const all = (who: string) => parseTargeted(`${who}の${zone}をすべて${rest[1]}`);
      const keep = (es: EffectDef[] | null, chooser?: 'owner') =>
        es?.map((e) => ('target' in e && typeof e.target === 'object' ? ({ ...e, target: { ...e.target, keep: n(m![2]), ...(chooser ? { chooser } : {}) } } as EffectDef) : e));
      const a = keep(all('自分'));
      const b = keep(all('相手'), 'owner');
      return a && b ? [...a, ...b] : null;
    }
    const mine = parseTargeted(`自分の${m[1]}を${m[2]}${m[3]}選び、${m[4]}`);
    const theirs = parseTargeted(`相手の${m[1]}を${m[2]}${m[3]}選び、${m[4]}`);
    if (!mine || !theirs) return null;
    return [...mine, ...theirs.map((e) => ('target' in e && typeof e.target === 'object' ? ({ ...e, target: { ...e.target, chooser: 'owner' } } as EffectDef) : e))];
  }
  // 「各プレイヤー1人につき、そのプレイヤーのエレメントを1つまで選び、持ち主のマナゾーンに置く」：自分のものと相手のものをそれぞれ選ぶ
  if ((m = s.match(/^各プレイヤー1人につき、そのプレイヤーの(.+)$/))) {
    const mine = parseTargeted(`自分の${m[1]}`);
    const theirs = parseTargeted(`相手の${m[1]}`);
    return mine && theirs && [...mine, ...theirs];
  }
  // 「自分の手札を2枚まで捨て、その枚数より1枚多くカードを引く」
  if ((m = s.match(/^(.+)、その枚数より(\d+)枚多くカードを引く$/))) {
    const c = CONTINUATIVE.find(([a]) => m![1].endsWith(a));
    const left = c ? parseSentence(m[1].slice(0, -c[0].length) + c[1]) : null;
    return left && left.length === 1 && choosesCards(left[0]) ? [...left, { type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'draw', count: 1 }] }, { type: 'draw', count: n(m[2]) }] : null;
  }
  // 「こうして戻したのと同じ枚数のカードを、自分の山札の上からタップしてマナゾーンに置く」
  if ((m = s.match(/^こうして[^、]*?のと同じ(?:枚数|数)のカードを、?自分の山札の上から(タップして)?(?:自分の)?マナゾーンに(タップして)?置く$/))) {
    if (!refCtx.chosen) return null;
    return [{ type: 'repeat', per: 'chosen', unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'mana', ...(m[1] || m[2] ? { tapped: true } : {}) }] }];
  }
  // 「自分のタップしているクリーチャー1体につき、カードを1枚引く」「こうして破壊したクリーチャー1体につき、カードを2枚引く」
  if ((m = s.match(/^(こうして[^、]*?(?:カード|クリーチャー|シールド)1(?:枚|体|つ)につき|[^、]+?\d+(?:枚|体|つ)につき)、?(.+)$/))) {
    const chosen = m[1].startsWith('こうして');
    if (chosen && !refCtx.chosen) return null;
    const p = chosen ? null : parsePer(m[1]);
    const body = parseSentence(m[2].replace(/^(\d+)枚、カードを引く$/, 'カードを$1枚引く'));
    if (body && (chosen || p)) return [{ type: 'repeat', per: chosen ? 'chosen' : p!.per, unit: chosen ? 1 : p!.unit, effects: body }];
  }
  // 「各プレイヤーは、バトルゾーン、手札、シールドゾーン、墓地にある自身のカードをすべて山札に加えてシャッフルする」
  if ((m = s.match(/^各プレイヤーは、?((?:(?:バトルゾーン|手札|シールドゾーン|マナゾーン|墓地)(?:、|と|および)?)+)にある自身のカードをすべて(?:自身の)?山札に(?:加えて|戻して)シャッフルする$/))) {
    const Z: Record<string, TargetSpec['zone']> = { バトルゾーン: 'battle', 手札: 'hand', シールドゾーン: 'shield', マナゾーン: 'mana', 墓地: 'graveyard' };
    const zones = m[1].split(/、|と|および/).filter(Boolean).map((z) => Z[z]);
    if (!zones.length || zones.some((z) => !z)) return null;
    // 解決中の呪文（まだ手札にある）は含めない
    return [move({ owner: 'any', zone: zones[0], extraZones: zones.slice(1), count: 'all', allCards: true, filter: { excludeSelf: true } }, 'deckBottom'), { type: 'shuffleDeck', both: true }];
  }
  // 「こうして捨てた、名前に《ボルシャック》とあるカード1枚につき、相手のクリーチャーを1体選び、破壊してもよい」：合うカードの数だけくり返す
  if ((m = s.match(/^こうして捨てた、?(.+?)カード1枚につき、(.+)$/)) && refCtx.chosen) {
    const filter: CardFilter = {};
    const { text, optional } = stripOptional(m[2]);
    const inner = parseMods(m[1], filter) ? parseSentence(text) : null;
    if (inner && !optional) return [{ type: 'repeat', per: 'chosen', unit: 1, effects: inner, chosenFilter: filter }];
    if (inner && inner.length === 1 && 'target' in inner[0] && typeof inner[0].target === 'object' && typeof inner[0].target.count === 'number')
      return [{ type: 'repeat', per: 'chosen', unit: 1, effects: [{ ...inner[0], target: { ...inner[0].target, upTo: true } } as EffectDef], chosenFilter: filter }];
  }
  // 「こうして捨てたカード1枚につき、相手の手札を1枚見ないで選び、捨てさせる」
  if ((m = s.match(/^こうして捨てたカード1枚につき、相手の手札を(?:(\d+)枚見ないで|見ないで(\d+)枚)選び、捨てさせる$/))) return [{ type: 'discardRandom', count: n(m[1] ?? m[2]), perChosen: true }];
  // 「こうして墓地に置いたカード1枚につき、相手の手札を1枚見ないで選び、山札の下に置く」（相手は見せて山札の下へ）
  if ((m = s.match(/^こうして(?:墓地に置いた|捨てた)カード1枚につき、相手の手札を(?:(\d+)枚見ないで|見ないで(\d+)枚)選び、山札の下に置く$/))) return [{ type: 'discardRandom', count: n(m[1] ?? m[2]), perChosen: true, to: 'deckBottom' }];
  // 天使と悪魔の墳墓：「バトルゾーンに同じ名前のクリーチャーが2体以上あれば、それらをすべて破壊する」
  if (/^バトルゾーンに同じ名前のクリーチャーが2体以上あれば、それらをすべて破壊する$/.test(s)) return [{ type: 'destroyDuplicates', zone: 'battle' }];
  if (/^マナゾーンに同じ名前のカードが2枚以上あれば、それらをすべて(?:持ち主の)?墓地に置く$/.test(s)) return [{ type: 'destroyDuplicates', zone: 'mana' }];
  // 「このクリーチャーを山札に加えてシャッフルする」（禁断フィールドの禁断爆発）
  if (/^このクリーチャーを(?:自分の|持ち主の)?山札に(?:加えて|戻して)シャッフルする$/.test(s)) {
    return [{ type: 'selfAction', action: 'deckBottom' }, { type: 'shuffleDeck' }];
  }
  // 「自分の他のクリーチャーをすべて山札に加えてシャッフルする」
  if ((m = s.match(/^(.+?をすべて)、?(?:自分の|持ち主の)?山札に(?:加えて|戻して)シャッフルする$/))) {
    const r = parseTargeted(`${m[1]}山札の下に置く`);
    return r && [...r, { type: 'shuffleDeck' }];
  }
  // メテオバーン：「このクリーチャーの下にあるカードを1枚墓地に置く」
  if ((m = s.match(/^このクリーチャーの下にあるカードを(\d+)枚(?:選び、)?(?:自分の)?墓地に置く$/))) return [{ type: 'discardUnder', count: n(m[1]) }];
  // 「下にあったカードをすべて墓地から、自分のNEOクリーチャーまたは進化クリーチャー1体の下に置くか、表向きの1つのシールドとしてシールド化する」（カンツォーネ）
  if ((m = s.match(/^下にあったカードをすべて、?(?:自分の)?墓地から、?自分の(.+?)1体の下に置くか、表向きの1つのシールドとしてシールド化する$/))) {
    const parts = m[1].split('または').map((p): CardFilter | null => (p === 'NEOクリーチャー' ? { typeLabelIncludes: 'NEO' } : p === '進化クリーチャー' ? { cardType: 'evolution' } : parseSwapCondition(p)));
    if (parts.some((p) => !p)) return null;
    const host: CardFilter = parts.length === 1 ? parts[0]! : { anyOf: parts as CardFilter[] };
    return [{ type: 'underOrShieldPile', target: { owner: 'self', zone: 'graveyard', count: 'all', filter: { wasUnderSource: true } }, host }];
  }
  // 「コスト5以下のオーラを1枚またはコスト5以下の進化ではないクリーチャーを1体、自分の墓地からバトルゾーンに出す」（シュレー・ディンガー：どちらか1つを選ぶ）
  if ((m = s.match(/^コスト(\d+)以下のオーラを1枚またはコスト(\d+)以下の進化ではないクリーチャーを1体、自分の墓地からバトルゾーンに出す$/))) {
    return [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { anyOf: [{ typeLabelIncludes: 'オーラ', maxCost: n(m[1]) }, { cardType: 'creature', nonEvolution: true, maxCost: n(m[2]) }] } }, to: 'battle' }];
  }
  // 「自分の山札の上から1枚を見てもよい。それが手札の枚数以下のコストなら…」（parseBody で1文にまとめたもの）
  if (s === '山札の上を見て手札枚数以下なら使い、使わなければ手札に加える') return [{ type: 'peekTopUse' }];
  // 「このクリーチャーの下にあるカードを好きな数、墓地に置く」（0枚から全部まで選ぶ）
  if (/^このクリーチャーの下にあるカードを好きな数、?(?:自分の)?墓地に置く$/.test(s)) return [{ type: 'discardUnder', count: 1, upTo: true }];
  // 「このゲームに参加しているプレイヤー1人につき、カードを1枚引く」（2人対戦）
  if ((m = s.match(/^このゲームに参加しているプレイヤー1人につき、カードを(\d+)枚引く$/))) return [{ type: 'draw', count: 2 * n(m[1]) }];
  // 出た時の「アンタップする」：このクリーチャー
  if (s === 'アンタップする') return [{ type: 'selfAction', action: 'untap' }];
  const draw = (count: string, upTo?: string): EffectDef => ({ type: 'draw', count: n(count), ...(upTo ? { upTo: true } : {}) });
  // 「コストの合計が9以下になるように、相手のクリーチャーを2体まで選び、破壊する」
  if ((m = s.match(/^(.*?)コストの合計が(\d+)以下になるよう(?:に)?、?(.+)$/))) {
    const r = parseSentence(m[1].replace(/、$/, '') + m[3]);
    const e = r?.length === 1 ? r[0] : null;
    if (!e || !('target' in e) || typeof e.target !== 'object' || e.target.count === 'all') return null;
    return [{ ...e, target: { ...e.target, maxTotalCost: n(m[2]) } } as EffectDef];
  }
  if ((m = s.match(/^(?:自分の山札から)?カードを(\d+)枚(まで)?引(?:く|き)$/))) return [draw(m[1], m[2])];
  if ((m = s.match(/^(?:自分の山札から)?カードを(\d+)枚(まで)?引き、(.+)$/))) {
    const rest = parseSentence(m[3]);
    return rest && [draw(m[1], m[2]), ...rest];
  }
  if ((m = s.match(/^自分の手札を(\d+)枚、?(?:好きな順序で)?(?:自分の)?山札の上に(?:置く|戻す)$/))) return [move({ owner: 'self', zone: 'hand', count: n(m[1]) }, 'deckTop')];
  // 「自分の手札を2枚、好きな順序で山札の上か下に置く」：いったん山札の上に置き、そのうち下に置くカードを選ぶ（残りは上）
  if ((m = s.match(/^自分の手札を(\d+)枚、?好きな順序で(?:自分の)?山札の上(?:または|か)下に(?:置く|戻す)$/)))
    return [move({ owner: 'self', zone: 'hand', count: n(m[1]) }, 'deckTop'), { type: 'lookAtTop', count: n(m[1]), pickCount: n(m[1]), pickTo: 'deckBottom', restTo: 'top' }];
  if (/^自分の墓地にある(?:カードを)?すべて(?:の)?(?:カードを)?(?:自分の)?山札に(?:加え|戻し)、(?:山札を)?シャッフルする$/.test(s) || s === '自分の墓地にあるカードをすべて山札に加え、シャッフルする')
    return [{ type: 'graveyardToDeck' }];
  // 「自分の墓地にあるカードの枚数を数え、シャッフルして山札の下に置く」
  if ((m = s.match(/^(自分|相手)は?、?(?:自身|自分|相手)?の?墓地にある(?:カードの枚数を数え、|カードをすべて、?)シャッフルして(?:自分の|自身の)?山札の(?:一番)?下に置く$/)))
    return [{ type: 'graveToDeckBottom', who: m[1] === '相手' ? 'opponent' : 'self' }];
  if ((m = s.match(/^自分の手札を(\d+)枚捨て、(.+)$/))) {
    const rest = parseSentence(m[2]);
    return rest && [move({ owner: 'self', zone: 'hand', count: n(m[1]) }, 'graveyard'), ...rest];
  }
  if ((m = s.match(/^自分の山札の上から(\d+)枚(?:目)?(?:まで)?を?、?(タップして)?(?:自分の)?マナゾーンに(タップして)?置く$/)))
    return [{ type: 'deckTopTo', count: n(m[1]), to: 'mana', ...(m[2] || m[3] ? { tapped: true } : {}) }];
  // 「このターン、自分のクリーチャー1体は相手プレイヤーを攻撃できる」：選んだ1体は、このターン出たばかりでも相手プレイヤーを攻撃できる
  if ((m = s.match(/^このターン、自分のクリーチャー(\d+)体は相手プレイヤーを攻撃できる$/)))
    return [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: n(m[1]) }, keywords: { attackPlayersOnEnterTurn: true } }];
  // 「相手のクリーチャーを1体選ぶ。このターン、そのクリーチャーの能力をすべて無視する」（normalizeText で「〜選び、このターン、その能力〜」になる）
  if ((m = s.match(/^(自分|相手)のクリーチャーを(\d+)体選び、このターン、その(?:クリーチャーの)?能力を(?:すべて)?無視する$/)))
    return [
      { type: 'choose', target: { owner: m[1] === '自分' ? 'self' : 'opponent', zone: 'battle', count: n(m[2]) } },
      { type: 'turnStatic', static: { type: 'ignoreAbilities', who: m[1] === '自分' ? 'self' : 'opponent', chosenOnly: true } },
    ];
  // 「相手は自身の山札の上から1枚をシールド化してもよい」「相手はカードを1枚引いてもよい」：相手が選んで行う
  if ((m = s.match(/^相手は、?(.+(?:て|で)もよい)$/))) {
    const so = stripOptional(m[1].replace(/自身の/g, '自分の'));
    const inner = so.optional ? parseSentence(so.text) : null;
    return inner && [{ type: 'opponentMay', effects: inner }];
  }
  if ((m = s.match(/^(相手は自身|自分)の手札をすべて捨てる$/)))
    return [move({ owner: m[1] === '自分' ? 'self' : 'opponent', zone: 'hand', count: 'all' }, 'graveyard')];
  if ((m = s.match(/^(?:このターン、)?このクリーチャーに(「.+」を与える)$/))) {
    const kw = parseGrant(m[1]);
    return kw && [{ type: 'grantKeyword', target: 'self', keywords: kw }];
  }
  if ((m = s.match(/^自分の山札の上から(\d+)枚(?:目)?を墓地に置く$/))) return [{ type: 'deckTopTo', count: n(m[1]), to: 'graveyard' }];
  if (/^自分の山札の一番下のカードを墓地に置く$/.test(s)) return [{ type: 'deckTopTo', count: 1, to: 'graveyard', fromBottom: true }];
  if ((m = s.match(/^自分の山札の上から(\d+)枚(?:目)?を手札に加える$/))) return [{ type: 'deckTopTo', count: n(m[1]), to: 'hand' }];
  if ((m = s.match(/^自分の山札の上から(\d+)枚(?:目)?を(?:裏向きのまま、?)?(?:新しい)?シールド(?:として(?:自分の)?(?:シールドゾーンに置く|加える)|ゾーンに(?:置く|加える)|に加える|化する)$/)))
    return [{ type: 'deckTopTo', count: n(m[1]), to: 'shield' }];
  if ((m = s.match(/^相手の山札の上から(\d+)枚(?:目)?を墓地に置く$/))) return [{ type: 'deckTopTo', count: n(m[1]), to: 'graveyard', who: 'opponent' }];
  if ((m = s.match(/^相手の手札を(?:(\d+)枚見ないで|見ないで(\d+)枚)選び、捨てさせる$/))) return [{ type: 'discardRandom', count: n(m[1] ?? m[2]) }];
  if ((m = s.match(/^自分の手札を(\d+)枚相手に見ないで選ばせ、捨てる$/))) return [{ type: 'discardRandom', count: n(m[1]), self: true }];
  // 「このターン、自分のクリーチャー1体のパワーを+2000する」
  if ((m = s.match(/^(?:このターン、)?(自分|相手)の(.*?)クリーチャー(\d+)体のパワーを([+-]\d+)する$/))) {
    const filter: CardFilter = {};
    if (!parseMods(m[2], filter)) return null;
    return [{ type: 'powerMod', target: { owner: m[1] === '自分' ? 'self' : 'opponent', zone: 'battle', count: n(m[3]), ...(Object.keys(filter).length ? { filter } : {}) }, amount: n(m[4]) }];
  }
  // 「コスト5以下の呪文を1枚、自分の手札からコストを支払わずに唱える」
  if ((m = s.match(/^(.*?)(呪文|クリーチャー|カード|クロスギア)を1(?:枚|体|つ)、?自分の手札からコストを支払わずに(?:唱える|召喚する|使う|実行する|出す|バトルゾーンに出す)$/))) {
    const filter: CardFilter = m[2] === 'カード' ? {} : m[2] === 'クロスギア' ? { typeLabelIncludes: 'クロスギア' } : { cardType: m[2] === '呪文' ? 'spell' : 'creature' };
    if (!parseMods(m[1], filter)) return null;
    return [{ type: 'playFromHandFree', ...(Object.keys(filter).length ? { filter } : {}) }];
  }
  // 「相手は自身の手札をすべてマナゾーンに置く」
  if ((m = s.match(/^(相手|自分)は(?:自身|自分)の手札をすべて(マナゾーン|墓地|シールドゾーン)に置く$/)))
    return [move({ owner: m[1] === '相手' ? 'opponent' : 'self', zone: 'hand', count: 'all' }, m[2] === 'マナゾーン' ? 'mana' : m[2] === '墓地' ? 'graveyard' : 'shield')];
  if ((m = s.match(/^相手は自身の手札を(\d+)枚選び、捨てる$/)))
    return [move({ owner: 'opponent', zone: 'hand', count: n(m[1]), chooser: 'owner' }, 'graveyard')];
  if ((m = s.match(/^(?:自分の)?手札を(\d+)枚(?:選び、)?捨て(?:る)?$/))) return [move({ owner: 'self', zone: 'hand', count: n(m[1]) }, 'graveyard')];
  // 「相手は〜自身の〜クリーチャーをすべて、〜に置く」：選ばないので「相手の〜をすべて」と同じ。「シャッフルして」は置く順番を混ぜる
  if ((m = s.match(/^相手は、?([^、。]*?)自身の([^、。]*?クリーチャー)をすべて、?(シャッフルして)?(.+)$/))) {
    const r = parseSentence(`${m[1]}相手の${m[2]}をすべて、${m[4]}`);
    const shuffled = !!m[3];
    return r && r.map((e) => (shuffled && e.type === 'move' ? { ...e, shuffled } : e));
  }
  if ((m = s.match(/^跳次元召喚(\d+)(?:する)?$/))) return [{ type: 'warpSummon', maxCost: n(m[1]) }];
  // 「相手は自身のクリーチャーを1体選び、破壊する」：相手が選ぶ
  if ((m = s.match(/^相手は、?自身の([^、。]*?を\d+(?:体|つ|枚)(?:選び|選んで)、?.+)$/))) {
    const r = parseTargeted(`相手の${m[1]}`);
    return r && r.map((e) => ('target' in e && typeof e.target === 'object' ? ({ ...e, target: { ...e.target, chooser: 'owner' } } as EffectDef) : e));
  }
  // 「相手のシールドを2つブレイクする」「自分のシールドを2つブレイクする」「自分のシールドをすべてブレイクする」
  if ((m = s.match(/^(?:このクリーチャーは)?(相手|自分)のシールドを(?:(\d+)つ|(すべて))ブレイクする$/)))
    return [{ type: 'breakShields', count: m[3] ? 99 : n(m[2]), ...(m[1] === '自分' ? { self: true } : {}) }];
  // 「相手は自身のクリーチャーすべてに封印を1つ付ける」（ドキンダムX）
  if ((m = s.match(/^(?:相手は、?自身|(相手|自分))の(.*?)クリーチャーすべてに(?:、?それぞれ)?封印を1つ(?:ずつ)?付ける$/))) {
    const filter: CardFilter = {};
    if (!parseMods(m[2], filter)) return null;
    const owner = m[1] === '自分' ? 'self' : 'opponent';
    return [{ type: 'seal', target: { owner, zone: 'battle', count: 'all', ...(Object.keys(filter).length ? { filter } : {}) } }];
  }
  if ((m = s.match(/^(?:このターン、)?このクリーチャーのパワーを\+(\d+)する$/))) return [{ type: 'powerMod', target: 'self', amount: n(m[1]) }];
  if ((m = s.match(/^このクリーチャーを、?(.+)$/))) {
    const self = parseSelfVerb(m[1]);
    if (self) return [self];
  }
  if (/^このターンの後(?:に|、)?(?:もう一度)?自分のターンを(?:追加する|行う)$/.test(s)) return [{ type: 'extraTurn' }];
  if (s === '自分はゲームに勝つ' || s === 'ゲームに勝つ') return [{ type: 'winGame' }];
  // 次召喚軽減N下限M付与「X」：parseBody でまとめた「次に召喚する自分のクリーチャーのコストを少なくする」
  if ((m = s.match(/^次召喚軽減(\d+)下限(\d+)(?:付与(「[^」]+」))?$/))) {
    const grant = m[3] ? parseGrant(`${m[3]}を与える`) : null;
    if (m[3] && !grant) return null;
    return [{ type: 'nextSummonDiscount', amount: n(m[1]), min: n(m[2]), ...(grant ? { grant } : {}) }];
  }
  // 「こうして捨てた手札以下のコストを持つ相手のエレメントを1つ選び、破壊する」
  if ((m = s.match(/^こうして捨てた(?:手札|カード)(?:の)?(?:コスト)?以下のコストを持つ(.+)$/))) {
    const inner = parseSentence(m[1]);
    const t0 = inner?.[0] as { target?: unknown } | undefined;
    if (!inner || inner.length !== 1 || !t0?.target || typeof t0.target !== 'object') return null;
    return [{ ...inner[0], target: { ...(t0.target as TargetSpec), maxCostOfChosen: true } } as EffectDef];
  }
  // 「各プレイヤーは、自身のマナゾーンにあるカードの枚数以上のコストを持つクリーチャーをすべて、（好きな順序で）自身の山札の一番下に置く」
  if ((m = s.match(/^各プレイヤーは、?自身のマナゾーンにあるカードの枚数以上のコストを持つクリーチャーをすべて、?(?:好きな順序で)?自身の山札の(?:一番)?(下|上)に置く$/)))
    return [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 'all', filter: { cardType: 'creature' }, minCostOwnerMana: true }, to: m[1] === '下' ? 'deckBottom' : 'deckTop' }];
  // 「そのクリーチャーとこのクリーチャーを破壊する」：それぞれを読む
  if ((m = s.match(/^(そのクリーチャー|このクリーチャー)と(そのクリーチャー|このクリーチャー)を(.+)$/)) && m[1] !== m[2]) {
    const a = parseSentence(`${m[1]}を${m[3]}`);
    const b = parseSentence(`${m[2]}を${m[3]}`);
    return a && b ? [...a, ...b] : null;
  }
  // 「このターン、自分の墓地にあるアビスのコストを1少なくしてもよい」（少なくて損はしないので、そのまま少なくする）
  if ((m = s.match(/^このターン、自分の墓地にある(.+?)(?:・カード)?のコストを(\d+)少なく(?:する|してもよい)$/))) {
    const filter: CardFilter = {};
    if (!parseSubject(m[1], filter)) return null;
    return [{ type: 'turnStatic', static: { type: 'costMod', amount: -n(m[2]), appliesTo: { owner: 'self', filter }, fromZone: 'graveyard' } }];
  }
  if (/^このターン、その攻撃するクリーチャーを「スレイヤー」を得た自分のこのクリーチャーでブロックしなければならない$/.test(s))
    return [{ type: 'grantKeyword', target: 'self', keywords: { slayer: true } }, { type: 'forceBlock' }];
  // 「このターン、相手は呪文を唱えられない」「次の自分のターンのはじめまで、相手のクリーチャーは攻撃できない」
  if ((m = s.replace(/^次の、?相手のターンの終わりまで、/, '次の自分のターンのはじめまで、').match(/^(このターン|次の自分のターンのはじめまで)、(.+)$/))) {
    const st = parseStatic(m[2]);
    return st && st.map((x) => ({ type: 'turnStatic' as const, static: x, ...(m![1] !== 'このターン' ? { untilNextTurn: true } : {}) }));
  }
  // 「次の相手のターン中、相手はパワー5000以下のクリーチャーを出せない」：次の相手のターンの間だけ有効
  if ((m = s.match(/^次の(?:、)?相手のターン(?:中|の間)、(.+)$/))) {
    const st = parseStatic(m[1]);
    return st && st.map((x) => ({ type: 'turnStatic' as const, static: x, untilNextTurn: true, onlyOpponentTurn: true }));
  }
  if ((m = s.match(/^自分は、?(.+)$/))) return parseSentence(m[1]);
  const plain = parseTargeted(s) ?? splitClauses(s);
  if (plain) return plain;
  // 「〜してもよい」「〜させてもよい」：する／させるの文として読み、使うかどうかを聞く
  const may = s.match(/^(.+)(し|させ)てもよい$/);
  if (may) {
    const base = parseSentence(`${may[1]}${may[2] === 'し' ? 'する' : 'させる'}`);
    if (base) return [{ type: 'optional', effects: base }];
  }
  // 「このターンの終わりに、自分のクリーチャーを1体破壊する」：ターンの終わりに行う
  const later = s.match(/^(?:この|その)ターンの終わりに、(.+)$/);
  if (later) {
    const inner = parseSentence(later[1]);
    if (inner) return [{ type: 'atTurnEnd', effects: inner }];
  }
  return null;
}

/** 文中の「〜し、」「〜き、」で続く動詞の形（連用形）と、言い切りの形 */
const CONTINUATIVE: [string, string][] = [
  ['アンタップし', 'アンタップする'], ['タップし', 'タップする'], ['破壊し', '破壊する'], ['シャッフルし', 'シャッフルする'],
  ['引き', '引く'], ['置き', '置く'], ['戻し', '戻す'], ['出し', '出す'], ['加え', '加える'], ['捨て', '捨てる'],
  ['見せ', '見せる'], ['唱え', '唱える'], ['与え', '与える'], ['し', 'する'],
];

/**
 * 「AをBし、CをDする」を「AをBする」「CをDする」の2つに分けて読む。
 * 両方とも読めた時だけ使う（左から順に区切りを試す）
 */
function splitClauses(s: string): EffectDef[] | null {
  for (let i = s.indexOf('、'); i > 0; i = s.indexOf('、', i + 1)) {
    const left = s.slice(0, i);
    if (/(?:選び|選んで|見ないで)$/.test(left)) continue;
    const c = CONTINUATIVE.find(([a]) => left.endsWith(a));
    if (!c) continue;
    const l = parseSentence(left.slice(0, -c[0].length) + c[1]);
    if (!l) continue;
    const r = parseSentence(s.slice(i + 1));
    if (r) return [...l, ...r];
  }
  return null;
}

/** 最後に読めなかった文（explainManual 用） */
let failedAt: string | null = null;

interface Group {
  optional: boolean;
  effects: EffectDef[];
}

/** 文のまとまりを1列の効果にする。途中の「〜してもよい」は、聞いてから行う効果（optional）にする */
function flattenGroups(groups: Group[]): EffectDef[] {
  return groups.flatMap((g) => (g.optional ? [{ type: 'optional', effects: g.effects } as EffectDef] : g.effects));
}

/** 手動処理だけでない効果を含むか（部分的に読めた文を、読めた能力として扱うかの判定） */
function hasRealEffect(e: EffectDef): boolean {
  if (e.type === 'manual') return false;
  if (e.type === 'chooseOne') return e.options.some((o) => o.effects.some(hasRealEffect));
  if (e.type === 'conditional') return e.then.some(hasRealEffect) || (e.else ?? []).some(hasRealEffect);
  if (e.type === 'gachinko') return e.then.some(hasRealEffect) || (e.lose ?? []).some(hasRealEffect);
  if ('effects' in e && Array.isArray(e.effects)) return e.effects.some(hasRealEffect);
  return true;
}

/** 「〜があれば、両方選んでもよい」の条件 */
function parseBothCondition(text: string): Condition | null {
  // 「バトルゾーンに自分の闇のクリーチャーと火のクリーチャーがそれぞれ1体以上あれば」
  const one = text.match(/^(?:バトルゾーンに)?自分の([^と、]+?)があれば$/);
  if (one) {
    const filter: CardFilter = {};
    return parseSubject(one[1], filter) ? { type: 'compare', left: { who: 'self', zone: 'battle', filter }, op: '>=', right: 1 } : null;
  }
  const pair = text.match(/^(?:バトルゾーンに)?自分の(.+?)と(.+?)がそれぞれ(\d+)体以上あれば$/);
  if (pair) {
    const conds: Condition[] = [];
    for (const w of [pair[1], pair[2]]) {
      const filter: CardFilter = {};
      if (!parseSubject(w, filter)) return null;
      conds.push({ type: 'compare', left: { who: 'self', zone: 'battle', filter }, op: '>=', right: n(pair[3]) });
    }
    return { type: 'and', conditions: conds };
  }
  // 「自分のクリーチャーまたはタマシードの中に水と闇があれば」：バトルゾーンの自分のそれらの文明をすべて含む
  const civs = text.match(/^(?:バトルゾーンにある)?自分の(クリーチャー|タマシード|クリーチャーまたはタマシード|カード)の中に((?:(?:光|水|闇|火|自然)と?)+)(?:の(?:文明|カード))?があれば$/);
  if (civs) {
    const kinds = civs[1] === 'カード' ? undefined : civs[1].split('または').map((k) => ({ cardType: k === 'クリーチャー' ? 'creature' : 'tamaseed' }) as CardFilter);
    const list = civs[2].split('と').filter(Boolean);
    if (!list.every((c) => CIV[c])) return null;
    return {
      type: 'and',
      conditions: list.map((c): Condition => ({ type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true, filter: { civilization: CIV[c], ...(kinds ? (kinds.length > 1 ? { anyOf: kinds } : kinds[0]) : {}) } }, op: '>=', right: 1 })),
    };
  }
  const c = splitCondition(`${text}、x`);
  return c.condition && c.body === 'x' ? c.condition : null;
}

/**
 * 能力の本文（誘発条件を除いた部分）を読む。読めなければ null。
 * allowPartial: 文の途中まで読めた時、読めた文は自動処理し、残りだけを手動にする。
 * 前に書かれた文が読めていないのに、後ろの文だけを実行することはしない（順番の前提を壊さないため）。
 */
function parseBody(body: string, options: string[], allowPartial = false): Group[] | null {
  const sentences = body
    .replace(/シャッフルし、(?:その後|そのあと)、/g, 'シャッフルし、')
    // 「このターン、次に召喚する自分のクリーチャーのコストをN少なくする。ただし〜。そのクリーチャーに「X」を与える」＝1つの効果
    .replace(
      /このターン、次に召喚する自分のクリーチャーの(?:召喚)?コストを(?:最大)?(\d+)少なく(?:する|してもよい)(?:。ただし、?コストは(\d+)(以下には|以下に|より少なく)ならない)?(?:。(?:そのクリーチャーをバトルゾーンに出した時|このターン)、(?:このターンの終わりまで)?、?そのクリーチャー(?:は|に)(「[^」]+」)を(?:得る|与える))?/g,
      (_m, a, b, c, g) => `次召喚軽減${a}下限${b === undefined ? 1 : c === 'より少なく' ? b : Number(b) + 1}${g ? `付与${g}` : ''}`,
    )
    // 「AすべてとBをすべてタップする。次の相手のターンのはじめに、それらはアンタップしない」：それぞれに分ける
    .replace(/([^。]+?)すべてと、?([^。]+?)をすべて、?([^。]+?)。(次の相手のターンのはじめに、それら?はアンタップしない)/g, '$1をすべて$3。$4。$2をすべて$3。$4')
    // 「〜を2体まで自分の手札から出し、それらに「スピードアタッカー」を与える」：出す文と与える文に分ける
    .replace(/([^。]+?から(?:バトルゾーンに)?出)し、(?:それら|そのクリーチャー|それ)に(「[^」]+」(?:と「[^」]+」)*を与える)/g, '$1す。このターン、そのクリーチャーに$2')
    // 「自分の山札の上から1枚を見てもよい。それが…手札の枚数以下のコスト..使ってもよい。実行しないなら、手札に加える。」：3文を1つの文にまとめる（西方より来る激流の竜騎公）
    .replace(
      /自分の山札の上から1枚を見てもよい。それが自分の手札の枚数以下のコストを持つカードなら、コストを支払わずに実行してもよい。実行しないなら、自分の手札に加える。?/g,
      '山札の上を見て手札枚数以下なら使い、使わなければ手札に加える',
    )
    // 「クリーチャーを5体自分の墓地から選び」→「自分の墓地からクリーチャーを5体選び」
    .replace(/([^、。]+?)を(\d+(?:体|枚))((?:自分|相手)の(?:墓地|マナゾーン|手札|シールド))から選び/g, '$3から$1を$2選び')
    .split('。')
    .map((x) => x.trim())
    .filter(Boolean)
    .flatMap((x) => {
      // 「〜を墓地に置き、その後、〜」：前の部分は言い切りの形に直す
      const parts = x.split(/、?(?:その後|そのあと)、/).filter(Boolean);
      return parts.map((p, k) => {
        if (k === parts.length - 1) return p;
        const c = CONTINUATIVE.find(([a]) => p.endsWith(a));
        return c ? p.slice(0, -c[0].length) + c[1] : p;
      });
    });
  const groups: Group[] = [];
  const outerChosen = refCtx.chosen;
  for (let i = 0; i < sentences.length; i++) {
    let s = sentences[i];
    failedAt = s;
    refCtx.chosen = outerChosen || groups.some((g) => g.effects.some(choosesCards));
    // 「ただし、その「S・トリガー」は使えない」：シールドを手札に加える効果ではもともと使えない
    if (/^(?:ただし、)?その「S・トリガー」は使えない$/.test(s)) continue;
    // 「その「S・トリガー」を使ってもよい」：直前の、シールドを手札に加える効果で S・トリガーを使える
    if (s === 'その「S・トリガー」を使ってもよい') {
      const effs = groups[groups.length - 1]?.effects ?? [];
      const isShieldToHand = (e: EffectDef) => { const m = asMove(e); return !!m && m.target.zone === 'shield' && m.to === 'hand'; };
      const k = effs.length - 1 - [...effs].reverse().findIndex(isShieldToHand);
      if (k >= effs.length) return null;
      effs[k] = { ...asMove(effs[k])!, shieldTrigger: true };
      continue;
    }
    // 「このようにして山札を見た場合、シャッフルする」：山札を見る効果がシャッフルまで行う
    if (/^このようにして山札を見た場合、(?:山札を)?シャッフルする$/.test(s)) continue;
    // 「〜してもよい。そうしなければ、〜」：使わなかった時の効果
    const sn = s.match(/^(?:そうしなければ|そうしなかった場合|そうしなかったら)、(.+)$/);
    if (sn) {
      const last = groups[groups.length - 1];
      if (!last?.optional) return null;
      const alt = parseSentence(sn[1]);
      if (!alt) return null;
      groups[groups.length - 1] = { optional: false, effects: [{ type: 'optional', effects: last.effects, otherwise: alt }] };
      continue;
    }
    let chain = false;
    const so = s.match(/^(?:そうしたら|そしたら|そうした場合)、(.+)$/);
    if (so) {
      if (!groups.length || !groups[groups.length - 1].optional) return null;
      s = so[1];
      chain = true;
    }
    // 「山札の上から1枚を表向きにする。そのカードのコスト分まで、山札の上からマナゾーンに置いてもよい」
    if (
      /^(?:自分の)?山札(?:の上|の)?から[1一]枚目?を?表向きにする$/.test(s) &&
      /^そのカードのコスト分まで、?(?:自分の)?山札の上から(?:カードを)?マナゾーンに(?:置い|おい)てもよい$/.test(sentences[i + 1] ?? '')
    ) {
      i += 1;
      pushGroup(groups, false, [{ type: 'deckTopTo', count: 0, to: 'mana', upTo: true, topCost: true }], chain);
      continue;
    }
    // 山札を見て選ぶ（2〜3文で1つの効果）
    // 「自分の山札をシャッフルし、上から5枚を表向きにする」：シャッフルしてから見る
    const shuffled = s.match(/^自分の山札をシャッフルし、(上から(?!1枚)\d+枚を(?:見る|表向きにする))$/);
    if (shuffled) {
      pushGroup(groups, false, [{ type: 'shuffleDeck' }], chain);
      s = `自分の山札の${shuffled[1]}`;
    }
    // 「〜が3体出るまで表向きにする。その3体を出す。（その後、山札をシャッフルする）」
    const untilS = stripOptional(s);
    const until =
      untilS.text.match(/^自分の山札の上から、?(.+?)が(?:(\d+)体)?出るまで、?(?:カードを)?(?:表向きにする|すべてのプレイヤーに見せる)$/) ??
      untilS.text.match(/^(.+?)が(?:(\d+)体)?出るまで、自分の山札の上からカードを(?:表向きにする|すべてのプレイヤーに見せる)$/);
    if (until) {
      const filter: CardFilter = {};
      // 「〜をすべて破壊する。その後、それと同じ数の〜が出るまで」：数は直前に破壊した数
      const sameNum = until[1].match(/^それと同じ数の(.+)$/);
      const lastGU = groups[groups.length - 1];
      const prevU = lastGU?.effects[lastGU.effects.length - 1];
      if (sameNum && (until[2] || prevU?.type !== 'destroy')) return null;
      if (!parsePickWhat(sameNum ? sameNum[1] : until[1], filter)) return null;
      const then = (sentences[i + 1] ?? '').match(/^(?:その(?:\d+体|カード|クリーチャー)を|こうして(?:見せた|表向きにした).+?をすべて、?)(?:自分の)?(手札に加える|(?:バトルゾーンに)?出す|(?:バトルゾーンに)?出し、残りを(?:自分の)?墓地に置く)$/) ?? (sentences[i + 1] ?? '').match(/^それを(このクリーチャーの下に置く)$/);
      if (!then) return null;
      i++;
      let restTo: 'graveyard' | 'shuffle' | 'deckBottom' = then[1].includes('墓地') ? 'graveyard' : 'deckBottom';
      if (!then[1].includes('墓地')) {
        // 「その後、山札をシャッフルする」／「残りをシャッフルし、山札の下に置く」
        if (sentences[i + 1] === '山札をシャッフルする') restTo = 'shuffle';
        else if (/^残りを(?:シャッフルし、?|シャッフルして、?)?(?:自分の)?山札の(?:一番)?下に置く$/.test(sentences[i + 1] ?? '')) restTo = 'deckBottom';
        else return null;
        i++;
      }
      pushGroup(groups, untilS.optional, [{ type: 'revealUntil', filter, count: until[2] ? n(until[2]) : 1, to: then[1].startsWith('手札') ? 'hand' : then[1].startsWith('この') ? 'under' : 'battle', restTo, ...(sameNum ? { countChosen: true } : {}) }], chain);
      continue;
    }
    // 「次の能力を2回行う」：▶ の行がその能力。決まった回数、同じ効果を続けて行う
    const doTimes = s.match(/^次の能力を(\d+)回行う$/);
    if (doTimes && options.length === 1) {
      const g = parseBody(options[0], []);
      if (!g || g.some((x) => x.optional)) return null;
      const one = g.flatMap((x) => x.effects);
      pushGroup(groups, false, Array.from({ length: n(doTimes[1]) }, () => one).flat(), chain);
      options = [];
      continue;
    }
    // 「次の能力を3回まで使う」：▶ の行がその能力
    const upTo = s.match(/^次の能力を(\d+)回まで使う$/);
    if (upTo && options.length === 1) {
      const g = parseBody(options[0], []);
      if (!g || g.some((x) => x.optional)) return null;
      pushGroup(groups, false, [{ type: 'upToTimes', times: n(upTo[1]), effects: g.flatMap((x) => x.effects) }], chain);
      options = [];
      continue;
    }
    // 「山札の上から2枚を見る。その後、それらを好きな順序で山札の上または下に置く」：下に置くカードを選び、残りは上に残す
    const order = s.match(/^自分の山札の上から(\d+)枚(?:目まで)?を見る$/);
    if (order && /^(?:それら|そのカード)を、?好きな順序で(?:自分の)?山札の上(?:または|か)下に(?:置く|戻す)$/.test(sentences[i + 1] ?? '')) {
      i++;
      pushGroup(groups, false, [{ type: 'lookAtTop', count: n(order[1]), pickCount: n(order[1]), pickTo: 'deckBottom', restTo: 'top' }], chain);
      continue;
    }
    // 「自分の山札の上から1枚を見る。それをマナゾーンに置くか、シールド化してもよい」
    if (/^自分の山札の上から1枚(?:目)?を見る$/.test(s) && /^それを(?:自分の)?マナゾーンに置くか、?シールド化してもよい$/.test(sentences[i + 1] ?? '')) {
      i++;
      pushGroup(groups, false, [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'mana', pickToAlt: 'shield', restTo: 'top' }], chain);
      continue;
    }
    // 「自分の山札の上から1枚目を見る。そのカードを手札に加えるか、タップしてマナゾーンに置く」：手札に加えなければマナゾーンへ
    const lookOne = (sentences[i + 1] ?? '').match(/^(?:その|この)カードを(?:自分の)?手札に加えるか、?(タップして)?(?:自分の)?マナゾーンに置く$/);
    if (/^自分の山札の上から1枚(?:目)?を見る$/.test(s) && lookOne) {
      i++;
      pushGroup(groups, false, [{ type: 'lookAtTop', count: 1, pickCount: 1, pickTo: 'hand', restTo: 'mana', ...(lookOne[1] ? { restTapped: true } : {}) }], chain);
      continue;
    }
    // 「相手は自身の山札の上から2枚をすべてのプレイヤーに見せる。そのうちの1枚を選び、墓地に置かせる」
    const oppTop = s.match(/^相手は(?:自身の)?山札の上から(\d+)枚を表向きにする$/);
    const oppTopPick = oppTop ? (sentences[i + 1] ?? '').match(/^(?:その中から|そのうちの)(\d+)枚を選び、(?:持ち主の)?墓地に置かせる$/) : null;
    if (oppTop && oppTopPick) {
      i++;
      pushGroup(groups, false, [{ type: 'lookAtTop', count: n(oppTop[1]), pickCount: n(oppTopPick[1]), mustPick: true, pickTo: 'graveyard', restTo: 'top', deckOf: 'opponent' }], chain);
      continue;
    }
    // ギガザンダ：「相手の山札を見る。その中から1枚選び、持ち主の墓地に置いてもよい。その後、相手は山札をシャッフルする」
    const oppPick = s === '相手の山札を見る' ? (sentences[i + 1] ?? '').match(/^その中から(?:カードを)?(\d+)枚(?:まで)?選び、持ち主の(墓地|手札|マナゾーン)に(?:置|加え)(?:く|る|いてもよい|てもよい)$/) : null;
    if (oppPick && /^(?:その後、?)?相手は(?:自身の)?山札をシャッフルする$/.test(sentences[i + 2] ?? '')) {
      i += 2;
      const pickTo = oppPick[2] === '墓地' ? 'graveyard' : oppPick[2] === '手札' ? 'hand' : 'mana';
      pushGroup(groups, false, [{ type: 'lookAtTop', count: 99, pickCount: n(oppPick[1]), pickTo, restTo: 'shuffle', deckOf: 'opponent' }], chain);
      continue;
    }
    // 「自分の山札の上から5枚を表向きにする。その中からコスト9以下の各文明のカードを1枚ずつ、コストを支払わずに実行してもよい。残りを好きな順序で山札の下に置く」
    const civTop = s.match(/^自分の山札の上から(\d+)枚を表向きにする$/);
    const civUse = civTop ? (sentences[i + 1] ?? '').match(/^その中から、?(.*?)各文明のカードを1枚ずつ、?コストを支払わずに(?:実行|使用|使)(?:する|して(?:もよい)?|ってもよい)$/) : null;
    const civRest = civUse ? (sentences[i + 2] ?? '').match(/^残りを、?(?:好きな順序で)?(?:自分の)?(山札の(?:一番)?下|マナゾーン)に置く$/) : null;
    if (civTop && civUse && civRest) {
      const filter: CardFilter = {};
      if (civUse[1] && !parseMods(civUse[1], filter)) return null;
      i += 2;
      pushGroup(groups, false, [{ type: 'revealTopUse', count: n(civTop[1]), perCiv: true, ...(Object.keys(filter).length ? { filter } : {}), restTo: civRest[1] === 'マナゾーン' ? 'mana' : 'deckBottom' }], chain);
      continue;
    }
    const lookS = stripOptional(s);
    const look = lookS.text.match(/^(?:自分の)?山札(?:の上から|(?:のカード)?を、?上から)(\d+)枚(?:目まで|目)?を?(?:見る|表向きにする)$/);
    const search = s === '自分の山札を見る';
    if (look || search) {
      // 1枚だけ公開して「それが〜なら…」
      // 「山札の上から1枚目を見る。それが呪文であれば、コストを支払わずに唱えてもよい」
      if (look && look[1] === '1' && /^(?:それ|そのカード)が呪文(?:であれば|なら)、?コストを支払わずに唱えてもよい$/.test(sentences[i + 1] ?? '')) {
        i++;
        // 「呪文でなければ、手札に加える」
        const toHand = /^(?:それが|そのカードが)?呪文でなければ、?(?:それを)?(?:自分の)?手札に加える$/.test(sentences[i + 1] ?? '');
        if (toHand) i++;
        pushGroup(groups, false, [{ type: 'revealTopCard', ifSpell: 'cast', ...(toHand ? { otherwise: 'hand' as const } : {}) }], chain);
        continue;
      }
      // 「山札の上から3枚を表向きにする。それがすべて同じコストのクリーチャーなら出す。そうでなければ、好きな順序で山札の下に置く」
      const all = look && look[1] !== '1' ? parseRevealAll(n(look[1]), sentences.slice(i + 1)) : null;
      if (all) {
        i += all.used;
        pushGroup(groups, false, [all.effect], chain);
        continue;
      }
      const one = look && look[1] === '1' ? parseRevealIf(sentences.slice(i + 1)) : null;
      if (one) {
        i += one.used;
        pushGroup(groups, false, [one.effect], chain);
        continue;
      }
      const r = parseLook(look ? n(look[1]) : 99, sentences.slice(i + 1)) ?? (look ? parseLookMulti(n(look[1]), sentences.slice(i + 1)) : null);
      if (!r) return null;
      i += r.used;
      pushGroup(groups, r.optional || lookS.optional, [r.effect, ...(r.extra ?? [])], chain);
      continue;
    }
    // 「自分の山札から呪文を1枚さがして相手に見せ、自分の手札に加える。そのあと、山札をシャッフルする」
    const find = s.match(/^自分の山札から、?(.*?)を(\d+)(?:枚|体)(?:まで)?(?:さがして|探して|選び)、?(?:相手に見せ(?:てから)?、?)?(?:自分の)?手札に加え(?:る|てもよい)$/);
    if (find) {
      const pickFilter: CardFilter = {};
      if (!parsePickWhat(find[1], pickFilter)) return null;
      if (sentences[i + 1] === '山札をシャッフルする') i++;
      pushGroup(groups, false, [{ type: 'lookAtTop', count: 99, pickCount: n(find[2]), ...(Object.keys(pickFilter).length ? { pickFilter } : {}), pickTo: 'hand', restTo: 'shuffle' }], chain);
      continue;
    }
    // 「自分の山札をシャッフルし、上から1枚目をすべてのプレイヤーに見せる。そのカードがクリーチャーであれば、出してもよい…」
    if (/^自分の山札をシャッフルし、上から1枚目?を(?:すべてのプレイヤーに見せる|表向きにする)$/.test(s)) {
      const e: Extract<EffectDef, { type: 'revealTopCard' }> = { type: 'revealTopCard' };
      let j = i + 1;
      for (; j < sentences.length; j++) {
        const x = sentences[j];
        if (/^(?:そのカードが|それが)?クリーチャー(?:であれば|なら)、?(?:それを)?(?:バトルゾーンに)?出してもよい$/.test(x)) e.ifCreature = 'battle';
        // 「それがエレメントなら、出してもよい」：フィールド・タマシード・進化クリーチャーも出せる
        else if (/^(?:そのカードが|それが)?エレメント(?:であれば|なら)、?(?:それを)?(?:バトルゾーンに)?出してもよい$/.test(x)) {
          e.ifCreature = 'battle';
          e.elements = true;
        }
        // 「それがクリーチャーなら、バトルゾーンに出す。それ以外なら、自分のマナゾーンに置く」
        else if (/^(?:そのカードが|それが)?クリーチャー(?:であれば|なら)、?(?:それを)?(?:バトルゾーンに)?出す$/.test(x)) {
          e.ifCreature = 'battle';
          e.mustPlay = true;
        } else if (/^(?:そのカードが|それが)?(?:クリーチャーでなければ|それ以外なら)、(?:それを)?(?:自分の)?マナゾーンに置く$/.test(x) && e.ifCreature && !e.ifSpell) e.otherwise = 'mana';
        else if (/^(?:そのカードが|それが)?呪文(?:であれば|なら)、?コストを支払わずに唱えてもよい$/.test(x)) e.ifSpell = 'cast';
        else if (/^(?:そのカードが|それが)?呪文でなければ、?(?:それを)?(?:自分の)?手札に加える$/.test(x) && e.ifSpell && !e.ifCreature) e.otherwise = 'hand';
        else if (/^(?:そのカードが|それが)?クリーチャーでなければ、(?:それを)?(?:自分の)?マナゾーンに置く$/.test(x)) e.otherwise = 'mana';
        else break;
      }
      if (j === i + 1) return null;
      i = j - 1;
      pushGroup(groups, false, [{ type: 'shuffleDeck' }, e], chain);
      continue;
    }
    // ラッキー・ダーツ：「自分のシールドを1枚相手に選ばせ、見る。それが呪文であれば…唱えてもよい。唱えない場合や…元の場所に戻す」
    if (/^自分のシールドを1(?:枚|つ)相手に選ばせ、見る$/.test(s) && /^それが呪文であれば、?コストを支払わずに(?:すぐ)?唱えてもよい$/.test(sentences[i + 1] ?? '')) {
      i += /元の場所に戻す$/.test(sentences[i + 2] ?? '') ? 2 : 1;
      pushGroup(groups, false, [{ type: 'shieldGamble' }], chain);
      continue;
    }
    // 「自分の手札にあるカードの枚数以下のコストを持つ水のカードを1枚選んでもよい。そうしたら、そのカードを自分の手札からコストを支払わずに使う」
    const free = s.match(/^自分の手札にある(カードの枚数以下のコストを持つ)?(.*?)カードを1枚選んでもよい$/);
    if (free && /^そうしたら、そのカードを(?:自分の)?手札からコストを支払わずに(?:使う|使ってもよい)$/.test(sentences[i + 1] ?? '')) {
      const filter: CardFilter = {};
      if (!parseMods(free[2], filter)) return null;
      i++;
      pushGroup(groups, false, [{ type: 'playFromHandFree', ...(Object.keys(filter).length ? { filter } : {}), ...(free[1] ? { maxCostHandSize: true } : {}) }], chain);
      continue;
    }
    // 「コスト7以下の呪文を1枚、自分の手札または墓地からコストを支払わずに唱えてもよい。それを唱えた後、墓地のかわりに山札の下に置く」
    const freeZ = s.match(/^(.*?)(呪文|クリーチャー|カード)を1(?:枚|体|つ)、?自分の(手札|墓地|マナゾーン)(?:または(手札|墓地))?からコストを支払わずに(?:唱える|召喚する|使う|実行する|(?:唱え|召喚し|使っ|実行し)てもよい)$/);
    if (freeZ && (freeZ[3] !== '手札' || freeZ[4])) {
      const filter: CardFilter = freeZ[2] === 'カード' ? {} : { cardType: freeZ[2] === '呪文' ? 'spell' : 'creature' };
      if (!parseMods(freeZ[1], filter)) return null;
      const zones = [freeZ[3], freeZ[4]].filter(Boolean).map((z) => (z === '手札' ? 'hand' : z === '墓地' ? 'graveyard' : 'mana') as 'hand' | 'graveyard' | 'mana');
      // 「それを唱えた後、墓地のかわりに山札の下に置く」「そうした場合、唱えた後、墓地に置くかわりに自分の手札に加える」
      const am = (sentences[i + 1] ?? '').match(/^(?:こうして呪文を唱えたなら、|そうした場合、|そうしたら、)?(?:それを|その呪文を)?唱えた後、(?:その呪文を、?)?墓地(?:の|に置く)かわりに(?:自分の)?(山札の(?:一番)?下に置く|手札に(?:加える|戻す))$/);
      const after = am ? (am[1].startsWith('山札') ? ('deckBottom' as const) : ('hand' as const)) : null;
      if (after) i++;
      pushGroup(groups, false, [{ type: 'playFromHandFree', ...(Object.keys(filter).length ? { filter } : {}), zones, ...(after ? { spellAfter: after } : {}) }], chain);
      continue;
    }
    // 「山札の上から5枚を墓地に置く。その中から、コスト6以下の呪文を1枚、コストを支払わずに唱えてもよい」：直前に置いたカードの中から
    const freeRef = i > 0 ? s.match(/^その中から、?(.*?)(呪文|クリーチャー|カード)を1(?:枚|体|つ)、?コストを支払わずに(?:唱える|召喚する|使う|実行する|(唱え|召喚し|使っ|実行し)てもよい)$/) : null;
    if (freeRef) {
      const filter: CardFilter = freeRef[2] === 'カード' ? {} : { cardType: freeRef[2] === '呪文' ? 'spell' : 'creature' };
      if (!parseMods(freeRef[1], filter)) return null;
      const target: TargetSpec = { owner: 'self', zone: 'graveyard', count: 1, ref: 'chosen', refPick: true, anyZone: true, ...(freeRef[3] ? { upTo: true } : {}), ...(Object.keys(filter).length ? { filter } : {}) };
      pushGroup(groups, false, [{ type: 'playFree', target }], chain);
      continue;
    }
    // 「自分と相手のクリーチャーを1体ずつ選んでもよい。その2体をバトルさせる」
    // 「プレイヤーを1人選ぶ。そのプレイヤーは自身の墓地にあるカードの枚数を数え、シャッフルして山札の下に置く」
    // 「プレイヤーを1人選んでもよい。そのプレイヤーは自身の墓地をシャッフルし、山札の下に置く」（選ばなければ何もしない）
    if (/^プレイヤーを1人選(?:ぶ|んでもよい)$/.test(s) && /^そのプレイヤーは、?自身の墓地(?:にある(?:カードの枚数を数え、|カードをすべて、?)|を)シャッフル(?:して|し、)(?:自身の)?山札の(?:一番)?下に置く$/.test(sentences[i + 1] ?? '')) {
      i++;
      pushGroup(groups, s.endsWith('もよい'), [{ type: 'graveToDeckBottom', who: 'choose' }], chain);
      continue;
    }
    // 「プレイヤーを1人選ぶ。そのプレイヤーは、自身の山札の上から2枚をマナゾーンに置く」（《ラルド・ワースピーダ》）
    const chTop = s === 'プレイヤーを1人選ぶ' && (sentences[i + 1] ?? '').match(/^そのプレイヤーは、?自身の山札の上から(\d+)枚(?:目)?を、?(タップして)?マナゾーンに置く$/);
    if (chTop) {
      i++;
      const top = (who: 'self' | 'opponent'): EffectDef => ({ type: 'deckTopTo', count: n(chTop[1]), to: 'mana', who, ...(chTop[2] ? { tapped: true } : {}) });
      pushGroup(groups, false, [{ type: 'chooseOne', options: [{ label: `自分の山札の上から${chTop[1]}枚をマナゾーンに置く`, effects: [top('self')] }, { label: `相手の山札の上から${chTop[1]}枚をマナゾーンに置く`, effects: [top('opponent')] }] }], chain);
      continue;
    }
    // 「プレイヤーを1人選ぶ。そのプレイヤーは、自身の墓地のカードをすべて山札に加えてシャッフルする」
    // 「プレイヤーを1人選ぶ。そのプレイヤーはバトルゾーン、手札、墓地にある自身のカードをすべて山札に加えてシャッフルする」
    const pz = s === 'プレイヤーを1人選ぶ' ? (sentences[i + 1] ?? '').match(/^そのプレイヤーは、?((?:(?:バトルゾーン|手札|シールドゾーン|マナゾーン|墓地)(?:、|と|および)?){2,})にある自身のカードをすべて(?:自身の)?山札に(?:加えて|戻して)シャッフルする$/) : null;
    if (pz) {
      const Z: Record<string, TargetSpec['zone']> = { バトルゾーン: 'battle', 手札: 'hand', シールドゾーン: 'shield', マナゾーン: 'mana', 墓地: 'graveyard' };
      const zones = pz[1].split(/、|と|および/).filter(Boolean).map((z) => Z[z]);
      if (zones.some((z) => !z)) return null;
      const reset = (owner: 'self' | 'opponent'): EffectDef[] => [move({ owner, zone: zones[0], extraZones: zones.slice(1), count: 'all', allCards: true, filter: { excludeSelf: true } }, 'deckBottom'), { type: 'shuffleDeck', ...(owner === 'opponent' ? { who: 'opponent' as const } : {}) }];
      i++;
      pushGroup(groups, false, [{ type: 'chooseOne', options: [{ label: `自分（${pz[1]}のカードをすべて山札に加えてシャッフル）`, effects: reset('self') }, { label: `相手（${pz[1]}のカードをすべて山札に加えてシャッフル）`, effects: reset('opponent') }] }], chain);
      continue;
    }
    if (s === 'プレイヤーを1人選ぶ' && /^そのプレイヤーは、?自身の墓地(?:にある|の)カードをすべて、?(?:自身の)?山札に加え(?:て|、)(?:山札を)?シャッフルする$/.test(sentences[i + 1] ?? '')) {
      i++;
      pushGroup(groups, false, [{ type: 'graveyardToDeck', who: 'choose' }], chain);
      continue;
    }
    // 「カードを1枚以上、いずれかのプレイヤーの墓地から選んでもよい。そのプレイヤーは、それらを自身の山札に加えてシャッフルする」
    if (/^カードを1枚以上、?いずれかのプレイヤーの墓地から選んでもよい$/.test(s) && /^そのプレイヤーは、?それらを自身の山札に加え(?:て|、)(?:山札を)?シャッフルする$/.test(sentences[i + 1] ?? '')) {
      i++;
      pushGroup(groups, true, [{ type: 'graveyardToDeck', who: 'choose', pick: true }], chain);
      continue;
    }
    const eachS = stripOptional(s);
    if (/^自分と相手のクリーチャーを1体ずつ選ぶ$/.test(eachS.text) && sentences[i + 1] === 'その2体をバトルさせる') {
      i++;
      pushGroup(groups, eachS.optional, [{ type: 'fightPair', target: { owner: 'any', zone: 'battle', count: 2 }, eachSide: true }], chain);
      continue;
    }
    // 「クリーチャーを2体選ぶ（選んでもよい）。その2体をバトルさせる」
    const pair = eachS.text.match(/^(相手の|自分の)?(.*?)クリーチャーを2体選ぶ$/);
    if (pair && sentences[i + 1] === 'その2体をバトルさせる') {
      const filter: CardFilter = {};
      if (!parseMods(pair[2], filter)) return null;
      i++;
      const owner = pair[1] === '相手の' ? 'opponent' : pair[1] === '自分の' ? 'self' : 'any';
      pushGroup(groups, eachS.optional, [{ type: 'fightPair', target: { owner, zone: 'battle', count: 2, ...(Object.keys(filter).length ? { filter } : {}) } }], chain);
      continue;
    }
    // 「相手の手札を見る。その中から1枚選び、シールド化してもよい」
    const handShield = sentences[i - 1] === '相手の手札を見る' ? eachS.text.match(/^その中から(\d+)枚(?:を)?選び、シールド化する$/) : null;
    if (handShield) {
      pushGroup(groups, false, [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: n(handShield[1]), ...(eachS.optional ? { upTo: true } : {}) }, to: 'shield' }], chain);
      continue;
    }
    // 「次の中から1つ選ぶ」：▶ の行が選択肢
    const modes = s.match(/^次の(?:中から|うち)(?:いずれか)?(\d+(?:つ|回)|ひとつ|ふたつ|みっつ)を?選ぶ$/);
    if (modes) {
      // 爆進ダブル：進化クリーチャーがあれば両方選んでもよい
      const bakushin = options.some((o) => o.startsWith('爆進ダブル'));
      if (bakushin) options = options.filter((o) => !o.startsWith('爆進ダブル'));
      if (options.length < 2) return null;
      const times = ({ ひとつ: 1, ふたつ: 2, みっつ: 3 } as Record<string, number>)[modes[1]] ?? parseInt(modes[1], 10);
      const repeat = sentences[i + 1] === '同じものを選んでもよい';
      if (repeat) i++;
      // 「バトルゾーンに自分の闇のクリーチャーと火のクリーチャーがそれぞれ1体以上あれば、両方選んでもよい」
      const bothM = (sentences[i + 1] ?? '').match(/^(.+)、(?:かわりに)?(?:両方|すべて)選んでもよい$/);
      let bothIf: Condition | undefined = bakushin ? { type: 'compare', left: { who: 'self', zone: 'battle', filter: { cardType: 'creature', evolution: true } }, op: '>=', right: 1 } : undefined;
      if (bothM) {
        const c = parseBothCondition(bothM[1]);
        if (!c || times > 1) return null;
        bothIf = c;
        i++;
      }
      const opts: { label: string; effects: EffectDef[] }[] = [];
      for (const o of options) {
        const g = parseBody(o, []);
        if (!g) return null;
        opts.push({ label: o.replace(/。$/, ''), effects: flattenGroups(g) });
      }
      pushGroup(groups, false, [{ type: 'chooseOne', options: opts, ...(times > 1 ? { times, ...(repeat ? {} : { distinct: true }) } : {}), ...(bothIf ? { bothIf } : {}) }], chain);
      options = [];
      continue;
    }
    // 「相手のクリーチャーを1体選んでもよい。その選んだクリーチャーとこのクリーチャーをバトルさせる」
    const fight = s.match(/^(?:バトルゾーンにある)?(相手の)(.*?)クリーチャーを1体選(ぶ|んでもよい)$/);
    // 「その2体をバトルさせる」：前の文で出した（選んだ）クリーチャーと
    const withChosen = sentences[i + 1] === 'その2体をバトルさせる' && refCtx.chosen;
    if (fight && (withChosen || /^(?:そうしたら、)?(?:その(?:選んだ)?クリーチャーとこのクリーチャー|このクリーチャーとその(?:選んだ)?クリーチャー)をバトルさせる$/.test(sentences[i + 1] ?? ''))) {
      const filter: CardFilter = {};
      if (!parseMods(fight[2], filter)) return null;
      i++;
      pushGroup(groups, fight[3] !== 'ぶ', [{ type: 'fight', target: { owner: 'opponent', zone: 'battle', count: 1, ...(Object.keys(filter).length ? { filter } : {}) }, ...(withChosen ? { fighter: 'chosen' as const } : {}) }], chain);
      continue;
    }
    // 「相手とガチンコ・ジャッジする。自分が勝ったら、〜」
    const gj = stripOptional(s);
    if (gj.text === '相手とガチンコ・ジャッジする' || gj.text === '相手とパワー・ガチンコ・ジャッジする') {
      const won = (sentences[i + 1] ?? '').match(/^(?:自分が)?(勝った|負けた)(?:ら|場合)、(.+)$/);
      if (!won) return null;
      let result = parseSentence(won[2]);
      let used = 1;
      if (!result) {
        // 勝った時の処理がいくつもの文に分かれている：残りの文をまとめて読む
        const rest = parseBody([won[2], ...sentences.slice(i + 2)].join('。'), []);
        if (!rest || rest.some((g) => g.optional)) return null;
        result = rest.flatMap((g) => g.effects);
        used = sentences.length - i - 1;
      }
      i += used;
      const power = gj.text.includes('パワー') ? { power: true } : {};
      pushGroup(groups, gj.optional, [won[1] === '勝った' ? { type: 'gachinko', then: result, ...power } : { type: 'gachinko', then: [], lose: result, ...power }], chain);
      continue;
    }
    // 「自分の山札の上から1枚を表向きにする。それがドラゴンなら出す。それ以外なら山札の下に置く」
    const one = s.match(/^自分の山札の上から1枚目?を(?:表向きにする|見る)$/);
    if (one) {
      const r = parseRevealIf(sentences.slice(i + 1));
      if (r) {
        i += r.used;
        pushGroup(groups, false, [r.effect], chain);
        continue;
      }
    }
    // 「数字を1つ選ぶ」：カードを選ぶ文ではない
    if (s === '数字を1つ選ぶ') {
      pushGroup(groups, false, [{ type: 'chooseNumber' }], chain);
      continue;
    }
    // 「〜を1体選ぶ。このターン、そのクリーチャーのパワーを-3000する」：2文で1つの効果
    const pick = s.match(/^(.+を\d+(?:体|枚|つ)(?:まで)?)選ぶ$/);
    if (pick && sentences[i + 1]) {
      const verb = sentences[i + 1]
        .replace(/^(?:相手|自分)は、?(?=(?:その|それ))/, '')
        .replace(/^(このターン、)?(?:その|選んだ)(?:クリーチャー|カード|エレメント|シールド)(?:を|の)/, (_, turn) => (turn ? `${turn}その` : ''))
        .replace(/^それら?を/, '')
        .replace(/^(?:自身|持ち主)の/, '');
      const { text, optional } = stripOptional(verb);
      const effects = parseSentence(`${pick[1]}選び、${text}`);
      if (!effects) return null;
      i++;
      pushGroup(groups, optional, effects, chain);
      continue;
    }
    // 「〜を出す。次の自分のターンのはじめまで、そのクリーチャーに「ブロッカー」を与える」
    const give = s.match(/^(このターン|次の自分のターンのはじめまで)、(?:そのクリーチャー|それら(?:の[^、。「」]+)?)に(「.+」を与える)$/);
    const lastG = groups[groups.length - 1];
    const lastE = lastG?.effects[lastG.effects.length - 1];
    // 「その中から〜を出し、〜。このターン、それらのドラゴンに「スピードアタッカー」を与える」：山札から出したカードに与える
    if (give && give[1] === 'このターン' && lastE?.type === 'lookAtTop' && lastE.pickTo === 'battle' && !lastE.pickGrant) {
      const kw = parseGrant(give[2]);
      if (!kw) return null;
      lastE.pickGrant = { keywords: kw };
      continue;
    }
    if (give && lastE?.type === 'move' && lastE.to === 'battle') {
      const kw = parseGrant(give[2]);
      if (!kw) return null;
      lastE.grant = { keywords: kw, ...(give[1] !== 'このターン' ? { untilNextTurn: true } : {}) };
      continue;
    }
    // 「〜を出してもよい。このターン、それは相手プレイヤーを攻撃でき、このターンの終わりに山札の下に置かれる」
    if (/^このターン、(?:それ|そのクリーチャー)は相手プレイヤーを攻撃でき、このターンの終わりに山札の下に置かれる$/.test(s) && lastE?.type === 'move' && lastE.to === 'battle') {
      lastE.grant = { keywords: { attackPlayersOnEnterTurn: true } };
      lastE.endOfTurn = 'deckBottom';
      continue;
    }
    // 「〜を出す。そのクリーチャーに「スピードアタッカー」を与え、このターンの終わりに破壊する」
    const giveEot = s.match(/^(?:このターン、)?(?:そのクリーチャー|それ|それら)に(「.+」を与え)、このターンの終わりに(?:(破壊する)|(?:自分の)?山札の(?:一番)?下に置く)$/);
    if (giveEot && lastE?.type === 'move' && lastE.to === 'battle' && !lastE.endOfTurn) {
      const kw = parseGrant(`${giveEot[1]}る`);
      if (!kw) return null;
      lastE.grant = { keywords: kw };
      lastE.endOfTurn = giveEot[2] ? 'destroy' : 'deckBottom';
      continue;
    }
    // 「〜を出す。このターンの終わりに、それらを好きな順序で山札の下に置き、こうして下に置いたクリーチャー1体につき、カードを1枚引く」
    const eot = s.match(/^このターンの終わりに、(?:それら|その(?:\d+体の)?クリーチャー|それ)を(?:(?:好きな順序で)?(?:自分の)?山札の(?:一番)?下に置(く|き、こうして(?:山札の)?下に置いたクリーチャー1体につき、カードを1枚引く)|(破壊する))$/);
    if (eot && lastE?.type === 'move' && lastE.to === 'battle' && !lastE.endOfTurn) {
      lastE.endOfTurn = eot[2] ? 'destroy' : eot[1] === 'く' ? 'deckBottom' : 'deckBottomDraw';
      continue;
    }
    // 「条件なら、かわりに-6000する」：直前のパワーの増減を置き換える
    const instead = i > 0 && lastE?.type === 'powerMod' ? splitCondition(s) : null;
    const amount = instead?.condition && instead.body?.match(/^かわりに([+-]\d+)する$/);
    if (amount && lastE?.type === 'powerMod') {
      lastG!.effects[lastG!.effects.length - 1] = { type: 'conditional', condition: instead!.condition!, then: [{ ...lastE, amount: n(amount[1]) }], else: [lastE] };
      continue;
    }
    // 途中の文の条件：「その後、これが進化クリーチャーなら、〜する」
    if (i > 0) {
      const c = splitCondition(s);
      c.body = c.body?.replace(/^さらに/, '') ?? c.body;
      const cb = c.condition && c.body ? stripOptional(c.body) : null;
      const inner = cb ? parseSentence(cb.text) : null;
      // 「それが〜なら、このクリーチャーを破壊してもよい。そうしたら、そのドラゴンを出す」：条件の中の「〜てもよい。そうしたら、〜」
      const thenS = inner && cb!.optional ? (sentences[i + 1] ?? '').match(/^(?:そうしたら|そしたら|そうした場合)、(.+)$/) : null;
      if (thenS) {
        const wasChosen = refCtx.chosen;
        refCtx.chosen = true;
        const more = parseSentence(thenS[1]);
        refCtx.chosen = wasChosen;
        if (more) {
          const last = inner![inner!.length - 1];
          // 選ぶ効果の続きは、実際に選んだ時だけ（自分自身を動かす効果はそのまま続ける）
          const tail: EffectDef[] = choosesCards(last) ? [{ type: 'ifChosen', then: more }] : more;
          i++;
          pushGroup(groups, false, [{ type: 'conditional', condition: c.condition!, then: [{ type: 'optional', effects: [...inner!, ...tail] }] }], chain);
          continue;
        }
      }
      if (inner) {
        // 条件つきの「〜してもよい」は、条件を満たした時に使うかどうかを聞く
        pushGroup(groups, false, [{ type: 'conditional', condition: c.condition!, then: cb!.optional ? [{ type: 'optional', effects: inner }] : inner }], chain);
        continue;
      }
    }
    // 「相手は〜してもよい」：選ぶのは相手（自分の任意効果ではない）
    const oppMay = /^相手は、?.+(?:て|で)もよい$/.test(s) ? parseSentence(s) : null;
    if (oppMay) {
      pushGroup(groups, false, oppMay, chain);
      continue;
    }
    const { text, optional } = stripOptional(s);
    const effects = parseSentence(text);
    if (!effects) {
      // ここから先は読めない。読めた所までを自動処理し、残りは手動にする
      if (!allowPartial) return null;
      const rest = [...sentences.slice(i), ...options.map((o) => `▶${o}`)].join('。');
      pushGroup(groups, false, [{ type: 'manual', text: rest }], chain);
      i = sentences.length;
      break;
    }
    pushGroup(groups, optional, effects, chain);
  }
  if (options.length) {
    if (!allowPartial) return null;
    pushGroup(groups, false, [{ type: 'manual', text: options.map((o) => `▶${o}`).join('。') }], false);
  }
  refCtx.chosen = outerChosen;
  return groups;
}

function pushGroup(groups: Group[], optional: boolean, effects: EffectDef[], chain: boolean): void {
  const last = groups[groups.length - 1];
  // 「〜を1体破壊してもよい。そうしたら、〜」：カードを選ぶ（動かす）効果の続きは、実際に選んだ時だけ行う
  if (chain && choosesCards(last.effects[last.effects.length - 1])) effects = [{ type: 'ifChosen', then: effects }];
  if (chain || (last && !optional && !last.optional)) last.effects.push(...effects);
  else groups.push({ optional, effects });
}

/** 「山札の上からN枚を見る」に続く文を読む */
function parseLook(count: number, next: string[]): { effect: EffectDef; used: number; optional: boolean; extra?: EffectDef[] } | null {
  const first = next[0];
  if (!first) return null;
  const so = stripOptional(first);
  const optional = so.optional;
  let text = so.text;
  // 「手札に加えるかマナゾーンに置く」：行き先を選べる。1つ目の行き先だけの文に直して読む
  let pickToAlt: 'mana' | 'shield' | 'hand' | undefined;
  const alt = text.match(/^(.*?)(手札に加える|マナゾーンに置く)か、?(?:自分の)?(マナゾーンに置|シールド化|手札に加え)(き|く|し|する|る|)(、.+)?$/);
  if (alt) {
    const cont = alt[4] === 'き' || alt[4] === 'し' || alt[4] === '';
    const firstDest = alt[2] === '手札に加える' ? (cont ? '手札に加え' : '手札に加える') : cont ? 'マナゾーンに置き' : 'マナゾーンに置く';
    text = `${alt[1]}${firstDest}${alt[5] ?? ''}`;
    pickToAlt = alt[3].startsWith('マナ') ? 'mana' : alt[3].startsWith('シールド') ? 'shield' : 'hand';
  }
  // 「その中から呪文を1枚選び、相手に見せてもよい。その後山札をシャッフルし、その呪文を山札の一番上に置く」
  const toTop = count === 99 ? text.match(/^その中から、?(.+?)を(\d+)(?:枚|体)選び、?(?:相手に見せ(?:て|てもよい)?)?$/) : null;
  if (toTop && /^その後、?(?:自分の)?山札をシャッフルし、?(?:その(?:カード|呪文|クリーチャー)|選んだカード)を、?(?:自分の)?山札の(?:一番)?上に(?:置く|戻す)$/.test(next[1] ?? '')) {
    const f: CardFilter = {};
    if (!parsePickWhat(toTop[1], f)) return null;
    return { effect: { type: 'lookAtTop', count: 99, pickCount: n(toTop[2]), ...(Object.keys(f).length ? { pickFilter: f } : {}), pickTo: 'deckTop', restTo: 'shuffle', mustPick: true }, used: 2, optional: false };
  }
  const DEST = '(手札に加え(?:る)?|(?:バトルゾーンに)?出(?:し|す)|(?:タップして)?(?:自分の)?マナゾーンに置(?:き|く)|墓地に置(?:き|く)|(?:表向きで)?シールド化(?:し|する))';
  // 選ぶ時の決まり文句（「表向きにして」「相手に見せてから」）
  const SHOW = '(?:表向きにして(?:から)?|表向きにし|相手に見せて(?:から)?|相手に見せ)?';
  let pickAll = false;
  // 「好きな数」：0枚でもよい（必ず選ぶのではない）
  let anyNumber = false;
  let chooser: 'opponent' | undefined;
  let what: string, pc: string, dest: string, restInline: string | undefined;
  const keepM = text.match(/^(?:その中から|そのうちの|その中の)、?(.*?)を?(\d+)(?:枚|体|つ)(?:まで)?選ぶ$/);
  const keep = !!keepM;
  // 「その中の水のカードをすべて自分の手札に加え、それ以外のカードを自分の墓地に置く」
  const all = text.match(new RegExp(`^その中(?:の|から)、?(.*?)をすべて、?${SHOW}、?(?:自分の)?${DEST}(?:、(.+))?$`));
  const any = text.match(new RegExp(`^その中から、?(?:(.*?)を好きな(?:数|枚数)|好きな数の(.*?)を)、?(?:選んで)?${SHOW}、?(?:自分の)?${DEST}(?:、(.+))?$`));
  if (keepM) {
    [, what, pc] = keepM;
    dest = '';
  } else if (all) {
    [, what, dest, restInline] = all;
    pc = String(count);
    pickAll = true;
  } else if (any) {
    what = any[1] ?? any[2] ?? '';
    [, , , dest, restInline] = any;
    pc = String(count);
    anyNumber = true;
  } else {
    const m = text.match(new RegExp(`^(?:その中から|そのうちの|その中の)、?(.*?)(\\d+)(?:枚|体|つ)(?:まで)?(?:選び|選んで|を)?、?(相手に選ばせ、?)?${SHOW}、?(?:自分の)?${DEST}(?:、(.+))?$`));
    if (!m) return null;
    let opp: string | undefined;
    [, what, pc, opp, dest, restInline] = m;
    if (opp) chooser = 'opponent';
  }
  const pickFilter: CardFilter = {};
  if (!parsePickWhat(what.replace(/を$/, ''), pickFilter)) return null;
  // 選ぶだけの文（「その中から〜を1枚選んでもよい」）：次の文で残りを片付けてから、選んだカードを使う
  if (keep) {
    const rm = (next[1] ?? '').match(/^残りを(?:好きな順序で)?(?:自分の)?(山札の(?:一番)?下に(?:置き|戻し|置く|戻す)|墓地に置(?:き|く))(?:、(.+))?$/);
    // 続きの文の「選んだ呪文」は、ここで選んだカードを指す
    const wasChosen = refCtx.chosen;
    refCtx.chosen = true;
    const tail = rm?.[2] ? parseSentence(stripOptional(rm[2]).text) : [];
    refCtx.chosen = wasChosen;
    if (!rm || !tail) return null;
    return {
      effect: { type: 'lookAtTop', count, pickCount: n(pc), ...(Object.keys(pickFilter).length ? { pickFilter } : {}), pickTo: 'none', restTo: rm[1].startsWith('山札') ? 'deckBottom' : 'graveyard', ...(optional ? {} : { mustPick: true }) },
      used: 2,
      optional: false,
      ...(tail.length ? { extra: tail } : {}),
    };
  }
  const pickTo = dest.startsWith('手札') ? 'hand' : dest.startsWith('バトル') || dest.startsWith('出') ? 'battle' : dest.includes('マナ') ? 'mana' : dest.startsWith('墓地') ? 'graveyard' : 'shield';
  let used = 1;
  let restText: string | undefined = restInline;
  // 続きが「残りを〜」ではない時（「〜をマナゾーンに置き、自分のマナゾーンから1枚選んで墓地に置く」）は、別の効果として読む
  let extra: EffectDef[] | undefined;
  if (restText && !/^(?:残り|もう\d+枚|それ以外のカード|山札をシャッフルする)/.test(restText)) {
    const x = parseSentence(restText.replace(/^(自分|相手)の(マナゾーン|墓地|手札)から(\d+)枚(?:選んで|選び、?)/, '$1の$2からカードを$3枚選び、'));
    if (!x) return null;
    extra = x;
    restText = undefined;
  }
  if (!restText && next[1] && /^(?:残り(?:のカード)?|もう\d+枚|それ以外のカード)を/.test(next[1])) {
    restText = next[1];
    used = 2;
  }
  let restTo: Extract<EffectDef, { type: 'lookAtTop' }>['restTo'];
  const REST = '^(?:残り(?:の(?:\\d+枚|カード))?|もう\\d+枚|それ以外のカード)を(?:好きな順序で)?(?:シャッフルして)?(?:自分の)?';
  if (count === 99) {
    if (restText && !/^山札をシャッフルする$/.test(restText)) return null;
    if (!restText && next[1] === '山札をシャッフルする') used = 2;
    restTo = 'shuffle';
  } else if (!restText && next[used] === '山札をシャッフルする') {
    // 「山札の上から7枚を見る。その中から〜を出してもよい。その後、山札をシャッフルする」
    used += 1;
    restTo = 'shuffle';
  }
  // 残りの行き先が書いていなければ、山札の上に残る
  else if (!restText) restTo = 'top';
  else if (new RegExp(`${REST}山札の(?:一番)?下に(?:置く|戻す)$`).test(restText)) restTo = 'deckBottom';
  // 「残りを山札の上または下に置く」：1枚ずつ上か下かを選ぶ（下に置くカードを選び、残りは上）
  else if (new RegExp(`${REST}山札の(?:一番)?上(?:または|か)(?:一番)?下に(?:置く|戻す)$`).test(restText)) restTo = 'topOrBottom';
  else if (new RegExp(`${REST}墓地に置く$`).test(restText)) restTo = 'graveyard';
  else if (new RegExp(`${REST}(?:タップして)?マナゾーンに置く$`).test(restText)) restTo = 'mana';
  else if (new RegExp(`${REST}山札に戻して(?:山札を)?シャッフルする$`).test(restText)) restTo = 'shuffle';
  else return null;
  return {
    effect: {
      type: 'lookAtTop',
      count,
      pickCount: n(pc),
      ...(Object.keys(pickFilter).length ? { pickFilter } : {}),
      pickTo,
      restTo,
      ...(pickAll ? { pickAll: true } : !optional && !anyNumber && count !== 99 ? { mustPick: true } : {}),
      ...(restTo === 'mana' && /タップして/.test(restText ?? '') ? { restTapped: true } : {}),
      ...(chooser ? { chooser } : {}),
      ...(/タップして/.test(dest) ? { pickTapped: true } : {}),
      ...(/表向きで/.test(dest) ? { pickFaceUp: true } : {}),
      ...(pickToAlt && pickToAlt !== pickTo ? { pickToAlt } : {}),
    },
    used,
    optional: false,
    ...(extra ? { extra } : {}),
  };
}

/** 山札から選んだカードの行き先の言い方（言い切り・連用形） */
const LOOK_DEST: [RegExp, 'hand' | 'battle' | 'mana' | 'shield' | 'graveyard', boolean?][] = [
  [/^(?:自分の)?手札に加え(?:る)?$/, 'hand'],
  [/^(?:バトルゾーンに)?出(?:し|す)$/, 'battle'],
  [/^タップして(?:自分の)?マナゾーンに置(?:き|く)$/, 'mana', true],
  [/^(?:自分の)?マナゾーンに置(?:き|く)$/, 'mana'],
  [/^(?:自分の)?墓地に置(?:き|く)$/, 'graveyard'],
  [/^(?:表向きで|裏向きのまま、?)?(?:新しい)?シールド(?:化(?:し|する)|ゾーンに置(?:き|く)|に加え(?:る)?)$/, 'shield'],
];

/**
 * 「山札の上からN枚を見る」に続く、行き先がいくつもある文：
 * 「その中から1枚をシールド化し、1枚をマナゾーンに置き、残りの1枚を墓地に置く」
 * 「その中からパワー6000以上のクリーチャーを1体と、パワー5000以下のクリーチャーを1体手札に加え、残りを好きな順序で山札の下に置く」
 */
function parseLookMulti(count: number, next: string[]): { effect: EffectDef; used: number; optional: boolean; extra?: EffectDef[] } | null {
  let used = 1;
  // 「エレメントを最大1つ出し」＝「エレメントを1枚まで出し」
  let text = (next[0] ?? '').replace(/を最大(\d+)(?:つ|枚|体)/g, 'を$1枚まで');
  if (!text) return null;
  if (next[1] && /^(?:残り|もう\d+枚)/.test(next[1])) {
    text += `、${next[1]}`;
    used = 2;
  }
  // 「AとBをそれぞれ1枚まで」「AとBを1枚ずつ選び」→「Aを1枚までと、Bを1枚まで」
  text = text
    .replace(/^((?:その中から|そのうちの|その中の)?、?)(.+?)と(.+?)をそれぞれ(\d+)(枚|体)(まで)?/, '$1$2を$4$5$6と、$3を$4$5$6')
    .replace(/^((?:その中から|そのうちの|その中の)?、?)(.+?)と(.+?)を(\d+)(枚|体)ずつ(?:選び)?/, '$1$2を$4$5と、$3を$4$5');
  const { text: stripped, optional } = stripOptional(text.split('、残り')[0]);
  const body = (text.includes('、残り') ? `${stripped}、残り${text.split('、残り').slice(1).join('、残り')}` : stripped).replace(/^(?:その中から|そのうちの|その中の)、?/, '');
  type Step = { pickCount: number; pickFilter?: CardFilter; pickTo: 'hand' | 'battle' | 'mana' | 'shield' | 'graveyard'; mustPick?: boolean; pickTapped?: boolean };
  const steps: (Omit<Step, 'pickTo'> & { pickTo?: Step['pickTo'] })[] = [];
  let restTo: Extract<EffectDef, { type: 'lookAtTop' }>['restTo'] | null = null;
  for (const clause of body.split(/、(?=残り|もう\d+枚|\d+(?:枚|体)を|[^、]*?を?\d+(?:枚|体))/)) {
    const rest = clause.match(/^(?:残り(?:の\d+枚)?|もう\d+枚)を(?:好きな順序で)?(?:自分の)?(.+)$/);
    if (rest) {
      if (/^山札の(?:一番)?下に(?:置く|戻す)$/.test(rest[1])) restTo = 'deckBottom';
      else if (/^墓地に置く$/.test(rest[1])) restTo = 'graveyard';
      else if (/^(?:タップして)?マナゾーンに置く$/.test(rest[1])) restTo = 'mana';
      else if (/^山札に戻して(?:山札を)?シャッフルする$/.test(rest[1])) restTo = 'shuffle';
      else return null;
      continue;
    }
    if (restTo) return null;
    // 「Aを1体と」（行き先は次の句と同じ）／「Aを1枚、手札に加え」
    const cm = clause.match(/^(.*?)を?(\d+)(?:枚|体)(まで)?(と|を)?、?(?:表向きにして(?:から)?|相手に見せて(?:から)?)?、?(.*)$/);
    if (!cm) return null;
    const pickFilter: CardFilter = {};
    if (!parsePickWhat(cm[1], pickFilter)) return null;
    const step: (typeof steps)[number] = { pickCount: n(cm[2]), ...(Object.keys(pickFilter).length ? { pickFilter } : {}), ...(cm[3] || optional ? {} : { mustPick: true }) };
    if (cm[5]) {
      const d = LOOK_DEST.find(([re]) => re.test(cm[5]));
      if (!d) return null;
      step.pickTo = d[1];
      if (d[2]) step.pickTapped = true;
    } else if (cm[4] !== 'と') return null;
    steps.push(step);
  }
  // 行き先の書いていない句（「Aを1体と」）は、後ろの句と同じ行き先
  for (let k = steps.length - 1; k >= 0; k--) {
    if (!steps[k].pickTo) {
      const nx = steps[k + 1];
      if (!nx?.pickTo) return null;
      steps[k].pickTo = nx.pickTo;
      if (nx.pickTapped) steps[k].pickTapped = true;
    }
  }
  const total = steps.reduce((a, x) => a + x.pickCount, 0);
  if (steps.length < 2 || total > count) return null;
  // 残りの行き先が書いていなければ、全部を選び切る形だけ読む
  if (!restTo) {
    if (total !== count || steps.some((x) => !x.mustPick)) return null;
    restTo = 'top';
  }
  const [first, ...more] = steps as Step[];
  return { effect: { type: 'lookAtTop', count, ...first, restTo, more }, used, optional: false };
}

/** 山札の上から何枚か公開し「それがすべて〜なら…。そうでなければ〜」する文 */
function parseRevealAll(count: number, next: string[]): { effect: EffectDef; used: number } | null {
  const m = (next[0] ?? '').match(/^(?:それ|それら|そのカード)が(?:すべて)?(同じコストの)?(.+?)(?:なら|であれば)、?(?:それらを|それを|すべて)?(?:バトルゾーンに)?(出す|手札に加える)$/);
  if (!m) return null;
  const filter: CardFilter = {};
  if (!parsePickWhat(m[2], filter)) return null;
  let used = 1;
  let restTo: 'deckBottom' | 'graveyard' | 'top' = 'top';
  const rest = (next[1] ?? '').match(/^(?:そうでなければ|それ以外(?:なら|であれば)|そうでない場合)、?(?:それらを|表向きにしたカードを)?(?:好きな順序で)?(?:自分の)?(山札の(?:一番)?下に置く|墓地に置く|山札の上に戻す)$/);
  if (rest) {
    restTo = rest[1].startsWith('山札の上') ? 'top' : rest[1].startsWith('山札') ? 'deckBottom' : 'graveyard';
    used = 2;
  }
  return {
    effect: { type: 'revealTopAll', count, ...(Object.keys(filter).length ? { filter } : {}), ...(m[1] ? { sameCost: true } : {}), to: m[3] === '出す' ? 'battle' : 'hand', restTo },
    used,
  };
}

/** 山札の上1枚を公開し「それが〜なら…」する文 */
function parseRevealIf(next: string[]): { effect: EffectDef; used: number } | null {
  const m = (next[0] ?? '').match(/^(?:それ|そのカード)が(.+?)(?:なら|であれば)、?(?:それを|そのカードを)?(.+)$/);
  if (!m) return null;
  const filter: CardFilter = {};
  if (!parsePickWhat(m[1], filter) && !parseSubject(m[1], filter)) return null;
  const { text: body, optional } = stripOptional(m[2]);
  // 「バトルゾーンに出し、このクリーチャーをその上に置く」：出したクリーチャーの上に、手札にあるこのカードを置く（革命0トリガー）
  const onto = body.match(/^(.+?出)し、このクリーチャーをその上に置く$/);
  const text = onto ? `${onto[1]}す` : body;
  const TO: Record<string, 'hand' | 'battle' | 'mana' | null> = { 出す: 'battle', バトルゾーンに出す: 'battle', 手札に加える: 'hand', マナゾーンに置く: 'mana' };
  const pickTo = TO[text.replace(/^自分の/, '')];
  if (onto && pickTo !== 'battle') return null;
  if (!pickTo) return null;
  let used = 1;
  let restTo: Extract<EffectDef, { type: 'lookAtTop' }>['restTo'] = 'top';
  const rest = (next[1] ?? '').match(/^(?:それ以外(?:のカード)?(?:なら|であれば)|それ以外の場合|こうして(?:出さ|加え|置か)なければ)、?(?:表向きにしたカードを)?(?:自分の)?(山札の(?:一番)?下に置く|墓地に置く|マナゾーンに置く)$/);
  if (rest) {
    restTo = rest[1].startsWith('山札') ? 'deckBottom' : rest[1].startsWith('墓地') ? 'graveyard' : 'mana';
    used = 2;
  }
  return {
    effect: { type: 'lookAtTop', count: 1, pickCount: 1, ...(Object.keys(filter).length ? { pickFilter: filter } : {}), pickTo, restTo, ...(optional ? {} : { pickAll: true }), ...(onto ? { evolveSelfOnto: true } : {}) },
    used,
  };
}

/** 「水のカード」「進化クリーチャー以外のクリーチャー」など、選ぶカードの条件を読む（空なら条件なし） */
function parsePickWhat(w: string, filter: CardFilter): boolean {
  if (!w) return true;
  // 「アンノウン、ゼニス、無色のカード」：どれか1つに当たるもの
  const list = w.match(/^([^、の]+(?:、[^、の]+){2,})の?カード$/);
  if (list) {
    const fs = list[1].split('、').map((x) => {
      const f: CardFilter = {};
      return parsePickWhat(/^(光|水|闇|火|自然|無色)$/.test(x) ? `${x}のカード` : x, f) ? f : null;
    });
    if (fs.every(Boolean)) {
      filter.anyOf = fs as CardFilter[];
      return true;
    }
  }
  const wm = w.match(/^(.*?)(クリーチャー|呪文|カード|エレメント)$/);
  const tmp: CardFilter = {};
  if (wm && parseMods(wm[1], tmp)) {
    Object.assign(filter, tmp);
    if (wm[2] === 'クリーチャー') filter.cardType = 'creature';
    // エレメント：呪文以外のカード（クリーチャー・フィールド・タマシードなど）
    if (wm[2] === 'エレメント') filter.not = { cardType: 'spell' };
    if (wm[2] === '呪文') filter.cardType = 'spell';
    return true;
  }
  // 「コスト7以下の、NEOクリーチャーまたはデーモン・コマンド」：読点の前の条件は、どちらにもかかる
  const common = w.match(/^(.+?の)、(.+または.+)$/);
  if (common) {
    const base: CardFilter = {};
    const rest: CardFilter = {};
    if (parseMods(common[1], base) && parsePickWhat(common[2], rest)) {
      Object.assign(filter, base, rest);
      return true;
    }
  }
  // クロスギア・ドラグハート：カードの種類
  if (w === 'クロスギア' || w === 'ドラグハート') {
    filter.typeLabelIncludes = w;
    return true;
  }
  // 「進化ではないドラゴン」：名詞のない種族に、進化ではない条件がつく
  const nonEvo = w.match(/^進化(?:クリーチャー)?では(?:ない|なく)、?(.+)$/);
  if (nonEvo && !/クリーチャー|呪文|カード/.test(nonEvo[1])) {
    const r: CardFilter = {};
    if (parsePickWhat(nonEvo[1], r)) {
      Object.assign(filter, r, { nonEvolution: true });
      return true;
    }
  }
  // 名詞のない「ドラゴン」「ドラゴンまたはファイアー・バード」：その種族のカード
  const race: CardFilter = {};
  if (!/クリーチャー|呪文|カード/.test(w) && parseSubject(w, race)) {
    Object.assign(filter, race);
    return true;
  }
  // 「呪文または名前に《ボルメテウス》とあるカード」：どちらかに合うもの
  const parts = w.split('または');
  if (parts.length > 1) {
    const anyOf: CardFilter[] = [];
    for (const p of parts) {
      const f: CardFilter = {};
      if (!p || !parsePickWhat(p, f)) return false;
      anyOf.push(f);
    }
    filter.anyOf = anyOf;
    return true;
  }
  return false;
}

// ───────────────────────── 常在効果 ─────────────────────────

/** 「自分の墓地にある呪文1枚につき」「バトルゾーンにある他のクリーチャー1体につき」を数え方にする */
function parsePer(t: string): { per: Quantity; unit: number } | null {
  // 「コストが異なる自分のクリーチャー1体につき」：コストの種類の数
  if (t.startsWith('コストが異なる')) {
    const r = parsePer(t.slice('コストが異なる'.length));
    return r && { per: { ...r.per, distinctCost: true }, unit: r.unit };
  }
  // 「このクリーチャーに含まれるカード1枚につき」：この能力の発生源の下にあるカードの数（吟弾の妖精）
  const under = t.match(/^このクリーチャーに含まれるカード(\d+)枚につき$/);
  if (under) return { per: { who: 'self', zone: 'under', includeSource: true }, unit: n(under[1]) };
  const m = t.match(/^(自分の|相手の|すべての|バトルゾーンにある(?:自分の|相手の)?)?(?:(墓地|マナゾーン|手札|シールドゾーン)(?:にある|の))?(他の)?(.*?)(カード|クリーチャー|呪文|エレメント)?(\d+)(?:枚|体|つ)につき$/);
  if (!m) return null;
  const [, whoWord, zoneWord, other, mods, noun, unit] = m;
  const filter: CardFilter = {};
  if (!noun) {
    if (!mods || !parseSubject(mods, filter)) return null;
  } else if (!parseMods(mods ?? '', filter)) return null;
  if (other) filter.excludeSelf = true;
  const zone = zoneWord ? ZONE_WORD[zoneWord] : 'battle';
  if (noun === 'クリーチャー' && zone !== 'battle') filter.cardType = 'creature';
  if (noun === '呪文') filter.cardType = 'spell';
  const who: Quantity['who'] = whoWord?.includes('自分') ? 'self' : whoWord?.includes('相手') ? 'opponent' : 'any';
  return { per: { who, zone: zone as Quantity['zone'], ...(Object.keys(filter).length ? { filter } : {}), ...(zone === 'battle' && (noun === 'エレメント' || noun === 'カード') ? { withPermanents: true } : {}) }, unit: n(unit) };
}

/** 「このクリーチャーの召喚コストを、クリーチャー1体につき1少なくする。ただしコストは2以下にならない」 */
function parseSelfCost(t: string): ParsedAbilities['selfCost'] | null {
  // 「Aに1体につき3、Bに1体につき1、少なくする」：数え方が2つ以上（《切札勝舞&ボルメテウス》）
  const multi = t.match(/^この(?:クリーチャー|カード)の召喚コストを、((?:.+?につき\d+、)+)少なくする(?:。ただし、?コストは(\d+)(以下|より少なく)(?:には|に)?ならない)?$/);
  if (multi) {
    const parts = [...multi[1].matchAll(/(.+?につき)(\d+)、/g)].map((x) => {
      const p = parsePer(x[1].replace(/^(マナゾーン|墓地|手札|シールドゾーン)にある(自分|相手)の/, '$2の$1にある'));
      return p && { amount: n(x[2]), per: p.per, unit: p.unit };
    });
    if (parts.length < 2 || parts.some((x) => !x)) return null;
    const min = multi[2] === undefined ? 1 : multi[3] === '以下' ? n(multi[2]) + 1 : n(multi[2]);
    const [first, ...extra] = parts as { amount: number; per: Quantity; unit: number }[];
    return { ...first, min, extra };
  }
  const m =
    t.match(/^この(?:クリーチャー|カード)の(?:召喚|実行)コスト(?:を|は)、(.+?につき)(\d+)少なく(?:する|なる)(?:。ただし、?コストは(\d+)(以下|より少なく)(?:には|に)?ならない)?$/) ??
    t.match(/^(.+?につき)、?このクリーチャーの召喚コスト(?:は|を)(\d+)少なく(?:なる|する)(?:。ただし、?コストは(\d+)(以下|より少なく)(?:には|に)?ならない)?$/) ??
    t.match(/^(.+?につき)、?この呪文を唱えるコスト(?:は|を)(\d+)少なく(?:なる|する)(?:。ただし、?コストは(\d+)(以下|より少なく)(?:には|に)?ならない)?$/);
  if (!m) return null;
  const min = m[3] === undefined ? 1 : m[4] === '以下' ? n(m[3]) + 1 : n(m[3]);
  const pe = m[1].match(/^(?:このクリーチャーの)?進化元(クリーチャー|カード)(\d+)(?:体|枚)につき$/);
  if (pe) return { amount: n(m[2]), per: { who: 'self', zone: 'battle' }, unit: n(pe[2]), min, perEvolve: true, ...(pe[1] === 'カード' ? { perEvolveCards: true } : {}) };
  const p = parsePer(m[1]);
  if (!p) return null;
  return { amount: n(m[2]), per: p.per, unit: p.unit, min };
}

function parseStatic(t: string): StaticAbility[] | null {
  // 下にある（含まれる）カードの枚数で働く制限：「カードが6枚以上含まれていなければ、攻撃できず、相手に選ばれない」「下のカードが7枚以下なら、このクリーチャーは離れず、アンタップしない」
  const stack = t.match(/^(?:このクリーチャーは、)?(?:カードが(\d+)枚以上含まれていなければ|このクリーチャーの下のカードが(\d+)枚以下なら)、(?:このクリーチャーは、?)?(.+?)。?$/);
  if (stack) {
    const WORDS: Record<string, Keywords> = { 攻撃できず: { cannotAttack: true }, 攻撃できない: { cannotAttack: true }, 相手に選ばれず: { untargetable: true }, 相手に選ばれない: { untargetable: true }, 離れず: { cannotLeave: true }, 離れない: { cannotLeave: true }, アンタップしない: { noUntap: true } };
    const parts = stack[3].split('、');
    if (parts.every((p) => WORDS[p])) {
      // 「含まれる」カードは自身を含む枚数
      const min = stack[1] ? n(stack[1]) - 1 : n(stack[2]) + 1;
      return [{ type: 'grantKeyword', keywords: Object.assign({}, ...parts.map((p) => WORDS[p])), appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'not', condition: { type: 'underCount', min } } }];
    }
  }
  // 「自分のエイリアンはすべて「スレイヤー」を得る」＝「〜すべてに「スレイヤー」を与える」
  t = t.replace(/^(.+?)は、?すべて、?((?:「[^「」]+」と?)+)を得る$/, '$1すべてに$2を与える');
  // 「その数字と同じコストの相手のクリーチャーは〜」：持ち主より前に書かれた条件を後ろへ
  t = t.replace(/^((?:その|選んだ)数字と同じコストの)(相手|自分)の/, '$2の$1');
  // 「Aの能力を無視し、相手は〜」：2つの常在効果
  const ignAnd = t.match(/^(.+?の能力(?:すべて)?を無視)し、(.+)$/);
  if (ignAnd) {
    const a = parseStatic(ignAnd[1] + 'する');
    const b = parseStatic(ignAnd[2]);
    return a && b ? [...a, ...b] : null;
  }
  // 《∞龍 ゲンムエンペラー》「コスト5以下の、クリーチャーの能力と呪文の効果を無視する」（両者のカードに効く）
  const ignLow = t.match(/^コスト(\d+)以下の、?クリーチャーの能力と(?:コスト\d+以下の)?呪文の効果を無視する$/);
  if (ignLow) return [{ type: 'ignoreAbilities', who: 'both', filter: { maxCost: Number(ignLow[1]) }, spells: true }];
  // 「相手の、その数字と同じコストのエレメントの能力を無視する」
  const ign = t.match(/^(相手|自分)の、?(.*?)(エレメント|クリーチャー)の能力(?:すべて)?を無視する$/);
  if (ign) {
    const filter: CardFilter = {};
    if (!parseMods(ign[2], filter)) return null;
    return [{ type: 'ignoreAbilities', who: ign[1] === '自分' ? 'self' : 'opponent', ...(Object.keys(filter).length ? { filter } : {}), ...(ign[3] === 'エレメント' ? { elements: true } : {}) }];
  }
  // 「相手はクリーチャーで攻撃できない」＝相手のクリーチャーは攻撃できない
  const noAtk = t.match(/^(相手|自分)はクリーチャーで攻撃できない$/);
  if (noAtk) return [{ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: noAtk[1] === '自分' ? 'self' : 'opponent' } }];
  // 「相手のクリーチャーが攻撃する時、可能ならクリーチャーを攻撃する」：攻撃先を選べるならクリーチャーに限る（攻撃すること自体は強制しない）
  const atkCre = t.match(/^(?:(相手|自分)の)?クリーチャーが攻撃する時、(?:そのクリーチャーは、?)?可能(?:なら|であれば)クリーチャーを攻撃する$/);
  if (atkCre) return [{ type: 'grantKeyword', keywords: { attackCreaturesIfAble: true }, appliesTo: { owner: atkCre[1] === '自分' ? 'self' : atkCre[1] ? 'opponent' : 'any' } }];
  // 「相手は各ターン1体しかクリーチャーを出せない」「相手は自身のクリーチャーを各ターン2体しかバトルゾーンに出せない」
  const lim = t.match(/^(相手|自分)は、?(?:各ターン(\d+)体(?:まで)?しかクリーチャーを|(?:自身の)?クリーチャーを各ターン(\d+)体(?:まで)?しか)(?:バトルゾーンに)?出せない$/);
  if (lim) return [{ type: 'playLimit', who: lim[1] === '自分' ? 'self' : 'opponent', what: 'creature', max: n(lim[2] ?? lim[3]) }];
  // 「相手は多色ではないクリーチャーを出せない」「自分の他の、名前に《拳銃》とあるエグザイル・クリーチャーをバトルゾーンに出すことはできない」
  const noEnter =
    t.match(/^(相手|自分)は、?(?:自身の)?()(.+?)を(?:バトルゾーンに)?出せない$/) ?? t.match(/^(自分|相手)の(他の)?、?(.+?)を(?:バトルゾーンに)?出すことはできない$/);
  if (noEnter) {
    const filter: CardFilter = {};
    if (!parseSubject(noEnter[3], filter)) return null;
    return [{ type: 'cannotEnter', who: noEnter[1] === '自分' ? 'self' : 'opponent', ...(Object.keys(filter).length ? { filter } : {}) }];
  }
  // 「相手はその数字と同じコストを持つクリーチャーと呪文を召喚したり唱えたりできない」：召喚と呪文の両方を禁じる
  const noBoth = t.match(/^(誰も|相手は|自分は)、?(.*?)クリーチャーと呪文を(?:召喚したり唱えたり|召喚も唱えることも)できない$/);
  if (noBoth) {
    const filter: CardFilter = {};
    if (!parseMods(noBoth[2], filter)) return null;
    const who = noBoth[1] === '誰も' ? 'both' : noBoth[1] === '相手は' ? 'opponent' : 'self';
    return [
      { type: 'cannotSummon', who, filter: { ...filter, cardType: 'creature' } },
      { type: 'cannotCast', who, filter: { ...filter, cardType: 'spell' } },
    ];
  }
  // 「相手の光以外のクリーチャーと呪文は、召喚または唱えるコストが1多くなる」
  const both = t.match(/^(自分|相手)の(.*?)クリーチャーと呪文は、?召喚または唱えるコストが(\d+)(多く|少なく)なる(?:。ただし、?コストは0以下に(?:は)?ならない)?$/);
  if (both) {
    const filter: CardFilter = { anyOf: [{ cardType: 'creature' }, { cardType: 'spell' }] };
    if (!parseMods(both[2], filter)) return null;
    return [{ type: 'costMod', amount: both[4] === '多く' ? n(both[3]) : -n(both[3]), appliesTo: { owner: both[1] === '自分' ? 'self' : 'opponent', filter } }];
  }
  // 「自分のターンに一度、魔導具クリーチャーを1体、自分の墓地から召喚してもよい」
  // 「自分のターンに一度、自分の墓地からクリーチャーを召喚してもよい」「自分のマナゾーンからドラゴンを召喚してもよい」（回数の制限なし）
  const sfz =
    t.match(/^(自分のターンに(?:1|一)度、)?(.+?)を1体、自分の(墓地|マナゾーン)から召喚してもよい$/) ??
    t.match(/^(自分のターンに(?:1|一)度、)?自分の(?<z>墓地|マナゾーン)から(?<s>.+?)を(?:1体)?召喚してもよい$/);
  if (sfz) {
    const [subj, zone] = sfz.groups ? [sfz.groups.s, sfz.groups.z] : [sfz[2], sfz[3]];
    const filter: CardFilter = { cardType: 'creature' };
    if (!parseSubject(subj, filter)) return null;
    return [{ type: 'summonFromZone', zone: zone === '墓地' ? 'graveyard' : 'mana', filter, ...(sfz[1] ? { oncePerTurn: true } : {}) }];
  }
  // 卍 新世壊 卍
  const stu = t.match(/^自分の(.+?)呪文を唱えた時、唱えた後で墓地に置くかわりに、このフィールドの下に置いてカードを(\d+)枚引いてもよい$/);
  if (stu) {
    const filter: CardFilter = { cardType: 'spell' };
    setRaces(filter, stu[1]);
    return [{ type: 'spellToUnder', filter, draw: n(stu[2]) }];
  }
  const icl = t.match(/^自分の(.+?)呪文(?:または(.+?)呪文)?を唱えられなくする(?:能力|効果)を無視する$/);
  if (icl) {
    const filter: CardFilter = { cardType: 'spell' };
    setRaces(filter, [icl[1], icl[2]].filter(Boolean).join('または'));
    return [{ type: 'ignoreCastLocks', filter }];
  }
  // 「各ターン、相手が唱える1枚目の呪文のコストを1多くする」
  const first = t.match(/^各ターン、(相手|自分)が唱える1枚目の呪文のコストを(\d+)(多く|少なく)する$/);
  if (first) return [{ type: 'costMod', amount: first[3] === '多く' ? n(first[2]) : -n(first[2]), appliesTo: { owner: first[1] === '自分' ? 'self' : 'opponent', filter: { cardType: 'spell' } }, firstPerTurn: true }];
  // 「呪文の効果によって相手がクリーチャーを選ぶ時、このクリーチャーは選べない」
  if (t === '呪文の効果によって相手がクリーチャーを選ぶ時、このクリーチャーは選べない') return [{ type: 'grantKeyword', keywords: { untargetableBySpellCost: 99 }, appliesTo: { owner: 'self', onlySelf: true } }];
  // 「相手のクリーチャーはタップしてバトルゾーンに出る」「相手のクリーチャーは、バトルゾーンに出す時タップして置く」
  const oet = t.match(/^相手の(.*?)クリーチャーは(?:すべて)?、?(?:タップして(?:バトルゾーンに)?出る|バトルゾーンに出す時、?タップして置く)$/);
  if (oet) {
    const filter: CardFilter = {};
    if (!parseMods(oet[1], filter)) return null;
    return [{ type: 'opponentEntersTapped', ...(Object.keys(filter).length ? { filter } : {}) }];
  }
  if (/^自分は、?このクリーチャーよりパワーが小さいクリーチャーに攻撃されない$/.test(t)) return [{ type: 'protectFromWeaker' }];
  if (/^相手のクリーチャーが(?:バトルゾーンに)?出て、相手のクリーチャーの能力がトリガーする時、かわりにその能力はトリガーしない$/.test(t)) return [{ type: 'suppressEnterTriggers' }];
  if (/^相手のクリーチャーが出て、その能力がトリガーする時、このクリーチャーを破壊して、その能力をトリガーさせなくてもよい$/.test(t)) return [{ type: 'suppressEnterTriggers', destroySelf: true }];
  // 《終末縫合王 ザ=キラー・キーナリー》「相手のクリーチャーが出て、その能力がトリガーする時、かわりにその能力はトリガーしない」：出たクリーチャー自身の能力だけ
  if (/^相手のクリーチャーが(?:バトルゾーンに)?出て、その(?:クリーチャーの)?能力がトリガーする時、かわりにその能力はトリガーしない$/.test(t)) return [{ type: 'suppressEnterTriggers', subjectOnly: true }];
  // 「すべてのプレイヤーは、パワー5000以下のクリーチャーを召喚できず、サイキック・クリーチャーを出すことができない」
  const noSummonEnter = t.match(/^(誰も|すべてのプレイヤーは|相手は|自分は)、?(.+?)を召喚できず、(.+?)を(?:バトルゾーンに)?出す(?:こと)?ができない$/);
  if (noSummonEnter) {
    const f1: CardFilter = {};
    const f2: CardFilter = {};
    if (!parseSubject(noSummonEnter[2], f1) || !parseSubject(noSummonEnter[3], f2)) return null;
    const who = noSummonEnter[1] === '相手は' ? 'opponent' : noSummonEnter[1] === '自分は' ? 'self' : 'both';
    return [
      { type: 'cannotSummon', who, ...(Object.keys(f1).length ? { filter: f1 } : {}) },
      { type: 'cannotEnter', who, ...(Object.keys(f2).length ? { filter: f2 } : {}) },
    ];
  }
  // 「誰もゼニスを召喚できない」「相手は光のクリーチャーを召喚できない」
  const noSummon = t.match(/^(誰も|相手は|自分は)、?(.+?)を召喚できない$/);
  if (noSummon) {
    const filter: CardFilter = {};
    if (!parseSubject(noSummon[2], filter)) return null;
    return [{ type: 'cannotSummon', who: noSummon[1] === '誰も' ? 'both' : noSummon[1] === '相手は' ? 'opponent' : 'self', ...(Object.keys(filter).length ? { filter } : {}) }];
  }
  // 「このクリーチャーの下にあるカード1枚につき、このクリーチャーのパワーを+8000する」
  const perUnder = t.match(/^このクリーチャーの下にあるカード1枚につき、このクリーチャーのパワーを([+-]\d+)する$/);
  if (perUnder) return [{ type: 'powerMod', amount: n(perUnder[1]), appliesTo: { owner: 'self', onlySelf: true }, perCount: { who: 'self', zone: 'under' } }];
  // 「このクリーチャーのパワーを、自分の墓地にある呪文1枚につき+3000する」
  let per =
    t.match(/^このクリーチャーのパワーを、(.+?につき)([+-]\d+)する$/) ??
    t.match(/^このクリーチャーのパワーは、(.+?につき)([+-]\d+)される$/) ??
    t.match(/^(.+?につき)、?このクリーチャーのパワーを([+-]\d+)する$/);
  if (per) {
    const p = parsePer(per[1]);
    if (!p || p.unit !== 1) return null;
    return [{ type: 'powerMod', amount: n(per[2]), appliesTo: { owner: 'self', onlySelf: true }, perCount: p.per }];
  }
  // 「このクリーチャーのパワーを+4000し、「W・ブレイカー」を与える」「このクリーチャーのパワーは+2000され、「W・ブレイカー」を得る」
  const gained = t.match(/^このクリーチャーは、?((?:「[^「」]+」(?:と)?)+)を得る$/) ?? t.match(/^このクリーチャーのパワーは([+-]\d+)され、((?:「[^「」]+」(?:と)?)+)を得る$/);
  const selfBuff = gained
    ? ([gained[0], gained.length > 2 ? gained[1] : '', `${(gained.length > 2 ? gained[2] : gained[1]).replace(/」(?!と)「/g, '」と「')}を与え`] as RegExpMatchArray)
    : (t.match(/^このクリーチャーのパワーを([+-]\d+)(?:し、(「.+」を与え)る|する)$/) ??
      t.match(/^このクリーチャーのパワーは([+-]\d+)される$/) ??
      t.match(/^このクリーチャーに()(「.+」を与え)る$/));
  if (selfBuff) {
    const out: StaticAbility[] = [];
    const appliesTo: Applies = { owner: 'self', onlySelf: true };
    if (selfBuff[1]) out.push({ type: 'powerMod', amount: n(selfBuff[1]), appliesTo });
    if (selfBuff[2]) {
      const kw = parseGrant(selfBuff[2] + 'る');
      if (!kw) return null;
      out.push({ type: 'grantKeyword', keywords: kw, appliesTo });
    }
    return out;
  }
  // シビルカウント：「このクリーチャーは「スピードアタッカー」を得、バトル中パワーが+50000される」
  const battleBuff = t.match(/^このクリーチャーは、?((?:「[^「」]+」(?:と)?)+)を得、バトル中パワーが([+-]\d+)される$/) ?? t.match(/^このクリーチャーは、?()バトル中パワーが([+-]\d+)される$/);
  if (battleBuff) {
    const appliesTo: Applies = { owner: 'self', onlySelf: true };
    const out: StaticAbility[] = [{ type: 'powerMod', amount: n(battleBuff[2]), appliesTo, battleOnly: true }];
    if (battleBuff[1]) {
      const kw = parseGrant(battleBuff[1].replace(/」(?!と)「/g, '」と「') + 'を与える');
      if (!kw) return null;
      out.push({ type: 'grantKeyword', keywords: kw, appliesTo });
    }
    return out;
  }
  if (/^自分のターンに1枚目のカードを引く時、もう1枚余分に引いてもよい$/.test(t)) return [{ type: 'extraTurnDraw' }];
  // 「自分がメクレイドする時、山札の上から3枚のかわりに4枚を見る」「〜かわりに山札の上から5枚を見てもよい」
  const mekLook = t.match(/^自分がメクレイドする時、?(?:(?:自分の)?山札の上から3枚のかわりに|かわりに(?:自分の)?山札の上から)(\d+)枚を見(?:る|てもよい)$/);
  if (mekLook) return [{ type: 'mekuraidLook', count: n(mekLook[1]) }];
  // 「自分がカードを1枚引く時、1枚のかわりに2枚引いてもよい。そうした場合、自分の手札を1枚捨てる」
  if (/^自分がカードを1枚引く時、1枚のかわりに2枚引いてもよい。そう(?:した場合|したら)、自分の手札を1枚捨てる$/.test(t)) return [{ type: 'drawTwoDiscard' }];
  if (/^誰も、?(?:自分)?自身のマナゾーンの呪文カードをアンタップできない$/.test(t)) return [{ type: 'manaSpellsStayTapped' }];
  // 「エレメントが手札以外から出る時、かわりに持ち主の手札に戻す」
  if (/^(?:エレメント|クリーチャー)が、?手札以外(?:のどこ)?から(?:でも)?(?:バトルゾーンに)?出る時、かわりに(?:持ち主の)?手札に(?:戻す|加える)$/.test(t))
    return [{ type: 'enterInstead', who: 'both', to: 'hand', exceptFromHand: true }];
  // 「相手のコスト4以下のクリーチャーが、手札以外のどこからでもバトルゾーンに出る時、相手はかわりにそのクリーチャーを手札に加える」
  const notHand = t.match(/^相手の(.*?)クリーチャーが、?手札以外のどこからでも(?:バトルゾーンに)?出る時、(?:相手は)?かわりにそのクリーチャーを(?:自身の|持ち主の)?手札に(?:加える|戻す)$/);
  if (notHand) {
    const filter: CardFilter = {};
    if (!parseMods(notHand[1], filter)) return null;
    return [{ type: 'enterInstead', who: 'opponent', to: 'hand', exceptFromHand: true, ...(Object.keys(filter).length ? { filter } : {}) }];
  }
  // 「クリーチャーは攻撃1回につきシールドを1枚しかブレイクできない」
  const maxBreak = t.match(/^(?:すべての)?クリーチャーは、?攻撃1回につきシールドを(\d+)(?:枚|つ)しかブレイクできない$/);
  if (maxBreak) return [{ type: 'grantKeyword', keywords: { maxBreakPerAttack: n(maxBreak[1]) }, appliesTo: { owner: 'any' } }];
  // 「（バトルゾーンにある、）これをクロスしたクリーチャーと同じ種族のクリーチャーすべてのパワーを+1000する」
  const sameRace = t.match(/^これを(?:クロス|装備)したクリーチャーと同じ種族のクリーチャーすべてのパワーを([+-]\d+)する$/);
  if (sameRace) return [{ type: 'powerMod', amount: n(sameRace[1]), appliesTo: { owner: 'any', filter: { cardType: 'creature', sameRaceAsEquipped: true } } }];
  // 「相手の呪文の効果やクリーチャーの能力によって、自分の手札は捨てられない」
  if (/^相手の(?:呪文の効果|クリーチャーの能力)(?:や|または|と|か)(?:相手の)?(?:呪文の効果|クリーチャーの能力)によって、?自分の手札(?:のカード)?は捨てられない$/.test(t)) return [{ type: 'handProtected' }];
  // 「自分はゲームに負けない」「自分はゲームに負けず、相手はゲームに勝てない」「自分の山札にカードがなくなっても、自分はゲームに負けない」
  const noLose = t.match(/^(自分の山札(?:にカードがなくなって|が0枚で)も、)?(?:自分はゲームに負けない|相手はゲームに勝てない|自分はゲームに負けず、相手はゲームに勝てない)$/);
  if (noLose) return [{ type: 'cannotLose', who: 'self', ...(noLose[1] ? { deckOutOnly: true } : {}) }];
  // 「エレメントは、持ち主の手札以外から出ない」「相手のエレメントは、相手の手札または山札以外から出ない」
  const onlyFrom = t.match(/^(相手の|自分の)?(エレメント|クリーチャー)は、?(?:持ち主|相手|自分)の手札(または山札)?以外から(?:バトルゾーンに)?出ない$/);
  if (onlyFrom) {
    const who = onlyFrom[1] === '相手の' ? 'opponent' : onlyFrom[1] === '自分の' ? 'self' : 'both';
    return [{ type: 'entryOnlyFrom', who, zones: onlyFrom[3] ? ['hand', 'deck'] : ['hand'], ...(onlyFrom[2] === 'クリーチャー' ? { filter: { cardType: 'creature' } } : {}) }];
  }
  // マナ武装など：「このクリーチャーがバトル中、〜あれば、このクリーチャーのパワーを+13000する」＝バトル中だけのパワー
  const inBattle = t.match(/^このクリーチャーがバトル中、(.+)$/);
  if (inBattle) {
    const inner = parseStatic(inBattle[1]);
    if (!inner || inner.some((x) => x.type !== 'powerMod' || !('onlySelf' in x.appliesTo && x.appliesTo.onlySelf))) return null;
    return inner.map((x) => ({ ...x, battleOnly: true }));
  }
  // 「〜があれば、このクリーチャーは攻撃されない」：条件つきの常在効果
  const cond = splitCondition(t);
  if (cond.condition && cond.body) {
    const inner = parseStatic(cond.body) ?? selfKeywordStatic(cond.body);
    return inner && inner.map((x) => ({ ...x, condition: cond.condition }));
  }
  // 「自分のターン中、相手は呪文を唱えられない」
  const during = t.match(/^(自分|相手)のターン中に?、(.+)$/);
  if (during) {
    const inner = parseStatic(during[2]);
    return inner && inner.map((x) => ({ ...x, duringTurn: during[1] === '自分' ? 'self' : 'opponent' }));
  }
  const owner = (w: string | undefined): Applies['owner'] => (w === '自分' ? 'self' : w === '相手' ? 'opponent' : 'any');
  // 「自分の他のクリーチャーすべてのパワーを+5000し、「スピードアタッカー」を与える」「自分のドラゴンすべてに「スピードアタッカー」を与える」
  let g = t.match(/^(?:(自分|相手)の|すべての)?(他の)?(.+?)(?:すべて(?:のパワーを([+-]\d+)し、|に、?)|(?<!すべて)に、?)(「.+」を与え)(る|、それらは(?:すべて)?ブロックされない)$/);
  if (g) {
    const filter: CardFilter = {};
    if (!parseSubject(g[3], filter)) return null;
    const kw = parseGrant(g[5] + 'る');
    if (!kw) return null;
    if (g[6] !== 'る') kw.unblockable = true;
    const appliesTo: Applies = { owner: owner(g[1]), ...(g[2] ? { excludeSelf: true } : {}), ...(Object.keys(filter).length ? { filter } : {}) };
    return [...(g[4] ? [{ type: 'powerMod' as const, amount: n(g[4]), appliesTo }] : []), { type: 'grantKeyword', keywords: kw, appliesTo }];
  }
  // 「自分のリキッド・ピープルはブロックされない」「相手のクリーチャーは、出たターンに攻撃できない」
  g = t.match(/^(?:(自分|相手)の|すべての)(他の)?(.+?)は、?(?:すべて、?)?(ブロックされない|攻撃されない|攻撃もブロックもされない|攻撃もブロックもできない|攻撃できない|ブロックできない|自分を攻撃できない|相手プレイヤーを攻撃できない|出たターンに攻撃できない|出たターン、攻撃できない|ターンのはじめ以外、?アンタップしない|離れない|破壊以外の方法で離れない|可能(?:なら|であれば)(?:毎ターン)?、?攻撃する)$/);
  if (g) {
    const filter: CardFilter = {};
    // エレメント：条件なし（クリーチャー以外も含む、バトルゾーンのカードすべて）
    if (g[3] !== 'エレメント' && !parseSubject(g[3], filter)) return null;
    const KW: Record<string, Keywords> = {
      ブロックされない: { unblockable: true },
      攻撃されない: { cannotBeAttacked: true },
      攻撃もブロックもされない: { cannotBeAttacked: true, unblockable: true },
      攻撃できない: { cannotAttack: true },
      ブロックできない: { cannotBlock: true },
      攻撃もブロックもできない: { cannotAttack: true, cannotBlock: true },
      // 相手のクリーチャーが「自分（このカードの持ち主）を攻撃できない」＝プレイヤーを攻撃できない
      自分を攻撃できない: { cannotAttackPlayers: true },
      相手プレイヤーを攻撃できない: { cannotAttackPlayers: true },
      出たターンに攻撃できない: { noAttackOnEnterTurn: true },
      出たターン攻撃できない: { noAttackOnEnterTurn: true },
      ターンのはじめ以外アンタップしない: { untapOnlyAtTurnStart: true },
      離れない: { cannotLeave: true },
      破壊以外の方法で離れない: { cannotLeaveExceptDestroy: true },
    };
    if (g[4] === '自分を攻撃できない' && g[1] !== '相手') return null;
    const kw = /^可能/.test(g[4]) ? { mustAttack: true } : KW[g[4].replace(/、/g, '')];
    return [{ type: 'grantKeyword', keywords: kw, appliesTo: { owner: owner(g[1]), ...(g[2] ? { excludeSelf: true } : {}), ...(Object.keys(filter).length ? { filter } : {}) } }];
  }
  let m = t.match(/^(?:(自分|相手)の)?(他の)?(.+?)すべてのパワーを([+-]\d+)する$/);
  if (m) {
    const filter: CardFilter = {};
    if (!parseSubject(m[3], filter)) return null;
    return [{ type: 'powerMod', amount: n(m[4]), appliesTo: { owner: owner(m[1]), ...(m[2] ? { excludeSelf: true } : {}), ...(Object.keys(filter).length ? { filter } : {}) } }];
  }
  m = t.match(/^このクリーチャーのパワーは、?攻撃中、?\+(\d+)される$/);
  if (m) return null;
  if (t === '相手は呪文を唱えられない') return [{ type: 'cannotCast', who: 'opponent' }];
  // 「相手は各ターン1回までしか呪文を唱えられない」「相手は各ターン1体までしかクリーチャーを出せない」
  m = t.match(/^(相手|自分)は、?(?:自身の)?各ターン(?:に)?(\d+)(?:回|枚)(?:まで)?しか呪文を唱えられない$/);
  if (m) return [{ type: 'playLimit', who: m[1] === '自分' ? 'self' : 'opponent', what: 'spell', max: n(m[2]) }];
  m = t.match(/^(相手|自分)は各ターン(\d+)体までしかクリーチャーを(?:出せない|バトルゾーンに出せない)$/);
  if (m) return [{ type: 'playLimit', who: m[1] === '自分' ? 'self' : 'opponent', what: 'creature', max: n(m[2]) }];
  // 「相手は各ターン1度しか、クリーチャーで攻撃もブロックもできない」
  m = t.match(/^(相手|自分)は、?各ターン(\d+)(?:度|回)(?:まで)?しか、?クリーチャーで(攻撃もブロックも|攻撃|ブロック)できない$/);
  if (m) {
    const who = m[1] === '自分' ? 'self' : 'opponent';
    const whats: Array<'attack' | 'block'> = m[3] === '攻撃' ? ['attack'] : m[3] === 'ブロック' ? ['block'] : ['attack', 'block'];
    return whats.map((what) => ({ type: 'playLimit' as const, who, what, max: n(m![2]) }));
  }
  // 「相手のターンのはじめに、相手は自身のマナゾーンのカードを3枚までしかアンタップできない」
  m = t.match(/^(?:(?:相手|自分)のターンのはじめに、)?(相手|自分)は、?(?:自身の)?マナゾーンのカードを(\d+)枚(?:まで)?しかアンタップできない$/);
  if (m) return [{ type: 'manaUntapLimit', who: m[1] === '自分' ? 'self' : 'opponent', max: n(m[2]) }];
  // カレイコの黒像：「いずれかのプレイヤーの山札から、手札以外のゾーンにカードが置かれる時、かわりにそのプレイヤーは、そのカードを墓地に置く」
  m = t.match(/^(いずれかのプレイヤー|相手|自分)の山札から、?手札以外のゾーンにカードが置かれる時、かわりに(?:そのプレイヤーは、?)?そのカードを(?:持ち主の)?墓地に置く$/);
  if (m) return [{ type: 'deckToGraveInstead', who: m[1] === '自分' ? 'self' : m[1] === '相手' ? 'opponent' : 'both' }];
  // ボルメテウス・レッド：「相手のターンに相手のクリーチャーが召喚以外の方法で出る時、相手はかわりにそのクリーチャーを墓地に置く」
  if (/^相手のターンに相手のクリーチャーが召喚以外の方法で(?:バトルゾーンに)?出る時、相手はかわりにそのクリーチャーを墓地に置く$/.test(t))
    return [{ type: 'nonSummonEntryToGrave', who: 'opponent', duringTurn: 'opponent' }];
  // 「各ターンに一度、自分のアーマードを使うコストを1少なくしてもよい。ただし、コストは0以下にはならない」（《アシスター・コッピ》）：その能力ごとに各ターン1度
  // 「自分のアーマード・カードを実行するコスト」も同じ（新しい公式の言い方）
  t = t.replace(/^(各ターンに(?:一|1)度、自分の[ァ-ヶー・]+?)・カードを実行するコスト/, '$1を使うコスト');
  m = t.match(/^各ターンに(?:一|1)度、自分の([ァ-ヶー・]+)を使うコストを(\d+)少なくしてもよい(?:。ただし、?コストは0以下に(?:は)?ならない)?$/);
  if (m) return [{ type: 'costMod', amount: -n(m[2]), appliesTo: { owner: 'self', filter: { race: m[1] } }, oncePerTurn: true }];
  // 「自分のジャイアントを使うコストを1少なくする。ただし、コストは0以下にはならない」（《アシステスト・シネラリア》）：種族を持つカードすべて（クリーチャー以外も）
  m = t.match(/^自分の([ァ-ヶー・]+)を使うコストを(\d+)少なくする(?:。ただし、?コストは0以下に(?:は)?ならない)?$/);
  if (m && !/クリーチャー|カード|呪文|クロスギア|タマシード|フィールド/.test(m[1])) return [{ type: 'costMod', amount: -n(m[2]), appliesTo: { owner: 'self', filter: TYPE_WORD[m[1]] ?? { race: m[1] } } }];
  // 「各ターン、自分の闇のクリーチャー1体目の召喚コストを1少なくしてもよい」「各ターンに1度、自分の、名前に《X》とあるカードの実行コストを1少なくしてもよい」
  m = t.match(/^各ターン(?:に1度)?、(自分|相手)の、?(.+?)(?:1体目|1枚目)?の(?:召喚|実行|使用)コストを(\d+)少なく(?:してもよい|する)(?:。ただし、?コストは(\d+)(以下|より少なく)(?:には|に)?ならない)?$/);
  if (m) {
    const filter: CardFilter = {};
    const subj = m[2];
    if (subj.endsWith('カード')) {
      if (!parseMods(subj.slice(0, -'カード'.length), filter)) return null;
    } else if (subj.endsWith('呪文')) {
      if (!parseMods(subj.slice(0, -'呪文'.length), filter)) return null;
      filter.cardType = 'spell';
    } else {
      if (!parseSubject(subj, filter)) return null;
      filter.cardType = 'creature';
    }
    const min = m[4] === undefined ? undefined : m[5] === '以下' ? n(m[4]) + 1 : n(m[4]);
    return [{ type: 'costMod', amount: -n(m[3]), appliesTo: { owner: owner(m[1]), filter }, firstPerTurn: true, ...(min !== undefined && min > 1 ? { minCost: min } : {}) }];
  }
  if (/^相手は、?(?:自身の)?(?:カードを)?マナゾーンに(?:カードを)?置く時、タップして置く$/.test(t) ||t === '相手のカードはマナゾーンにタップして置かれる') return [{ type: 'manaEntersTapped', who: 'opponent' }];
  m = t.match(/^相手はコスト(\d+)(以下|以上)の呪文を唱えられない$/);
  if (m) return [{ type: 'cannotCast', who: 'opponent', filter: m[2] === '以下' ? { maxCost: n(m[1]) } : { minCost: n(m[1]) } }];
  // 「相手は光ではない呪文を唱えられない」「相手は闇の呪文を唱えられない」
  m = t.match(/^(相手|自分)は、?(.+?の|.+?ではない)呪文を唱えられない$/);
  if (m) {
    const filter: CardFilter = {};
    if (parseMods(m[2], filter) && Object.keys(filter).length) return [{ type: 'cannotCast', who: m[1] === '自分' ? 'self' : 'opponent', filter }];
  }
  m = t.match(/^(自分|相手)の(.*?)(クリーチャー|呪文|カード)(?:の召喚|を召喚する|の唱える|を唱える|を実行する|の)?コストを(?:最大)?(\d+)(多く|少なく)(?:する|してもよい)(?:。ただし、?コストは0以下に(?:は)?ならない)?$/);
  if (m) {
    const filter: CardFilter = m[3] === 'カード' ? {} : { cardType: m[3] === '呪文' ? 'spell' : 'creature' };
    // 「自分の魔導具クリーチャーを召喚するコスト」：修飾語でなければ種族
    const ok = parseMods(m[2], filter) || (/^[^、のをにがで「」]+$/.test(m[2]) && !NOT_RACE.test(m[2]) && (setRaces(filter, m[2].replace(/・$/, '')), true));
    // 読めなければ下の「〜の召喚コスト」（主語の並び）で読む
    if (ok) return [{ type: 'costMod', amount: m[5] === '多く' ? n(m[4]) : -n(m[4]), appliesTo: { owner: owner(m[1]), ...(Object.keys(filter).length ? { filter } : {}) } }];
  }
  // 「自分のマフィ・ギャングを召喚するコストを1少なくする。ただし、コストは0以下にならない」「自分のゼニスを召喚するコストは3少なくなる。ただし、コストは5より少なくならない」
  m = t.match(/^(自分|相手)の(.+?)(?:を召喚する|の召喚)コスト(?:を(?:最大)?(\d+)(多く|少なく)(?:する|してもよい)|は(\d+)(多く|少なく)なる)(?:。ただし、?コストは(\d+)(以下|より少なく)(?:には|に)?ならない)?$/);
  if (m) {
    const filter: CardFilter = {};
    if (!parseSubject(m[2], filter)) return null;
    filter.cardType = 'creature';
    const amount = n(m[3] ?? m[5]);
    const more = (m[4] ?? m[6]) === '多く';
    // minCost は「これより下がらない」コスト（「N以下にならない」→ N+1）
    const min = m[7] === undefined ? undefined : m[8] === '以下' ? n(m[7]) + 1 : n(m[7]);
    return [{ type: 'costMod', amount: more ? amount : -amount, appliesTo: { owner: owner(m[1]), filter }, ...(min !== undefined && min > 1 ? { minCost: min } : {}) }];
  }
  return null;
}

// ───────────────────────── 入口 ─────────────────────────

/**
 * 知らない能力語を、カッコの補足説明から読む。
 * 能力語の多くは、補足説明に効果がふつうの文で書いてある（「水ステルス（相手のマナゾーンに水のカードが1枚でもあれば、このクリーチャーはブロックされない）」）。
 * 補足説明がすべて読めた時だけ使う。
 * - 「能力語（補足説明）」「能力語：指定（補足説明）」：補足説明をそのまま能力として読む
 * - 「〜時、アビス・メクレイド5する。（アビス・メクレイド5：〜）」：文の中の能力語を、補足説明の内容に置き換えて読む
 */
function parseFromReminder(line: string, options: string[], kind: 'creature' | 'spell' | 'other', out: ParsedAbilities): boolean {
  if (kind === 'other') return false;
  const raw = line.normalize('NFKC').replace(/[\s　]+/g, '').replace(/[−‐－–]/g, '-');
  const tryParse = (text: string): boolean => {
    const tmp: ParsedAbilities = { keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] };
    if (!applyKeywordLine(text, tmp.keywords) && !parseLine(text, options, kind, tmp)) return false;
    // タイミングだけ分かって中身が手動、という読み方は使わない
    if (tmp.abilities.some((a) => a.effects.some((e) => e.type === 'manual'))) return false;
    Object.assign(out.keywords, tmp.keywords);
    out.abilities.push(...tmp.abilities);
    out.statics.push(...tmp.statics);
    out.replacements.push(...tmp.replacements);
    for (const k of ['selfCost', 'condCost', 'gZero', 'attackSwap', 'neoEvolution', 'evolvesFrom', 'summonFrom', 'neoCostReduce', 'evolveSpec', 'foeCostCut'] as const) if (tmp[k] !== undefined) (out as unknown as Record<string, unknown>)[k] = tmp[k];
    if (tmp.altPlays) (out.altPlays ??= []).push(...tmp.altPlays);
    if (tmp.handTriggers) (out.handTriggers ??= []).push(...tmp.handTriggers);
    return true;
  };
  // 文の中の能力語を、補足説明の定義に置き換える
  const macro = raw.match(/^(.+?)\(([^():。、]{2,24}):([^()]+)\)$/);
  if (macro && macro[1].includes(`${macro[2]}する`)) {
    const body = macro[3].replace(/。$/, '');
    return tryParse(macro[1].split(`${macro[2]}する`).join(body));
  }
  // 能力語だけの行：補足説明を能力として読む
  const label = raw.match(/^([^()。、]{1,28})\(([^()]+)\)。?$/);
  if (!label) return false;
  if (tryParse(label[2])) return true;
  // 「そうしたら、このクリーチャーのg能力を使う」：記号つきの行（▶g〜）の本文に置き換えて読む
  const markUse = label[2].match(/^(.+?)(?:この(?:クリーチャー|呪文|カード)の)?([a-zA-Z])能力を使う。?$/);
  if (markUse && options.length) {
    const opt = options.map((o) => o.normalize('NFKC').replace(/[\s　]+/g, '').replace(/[(（][^()（）]*[)）]/g, '')).find((o) => o.startsWith(markUse[2]));
    if (opt) {
      const saveOpts = options;
      options = [];
      const ok = tryParse(markUse[1] + opt.slice(1).replace(/。$/, ''));
      options = saveOpts;
      if (ok) return true;
    }
  }
  // 補足説明が、別々の能力を並べた文の時（「シールドを2つブレイクする。出たターン、各ブレイクの前に〜」）：1文ずつ読む。全部読めた時だけ使う
  const parts = label[2].split('。').filter(Boolean);
  if (parts.length < 2) return false;
  const all: ParsedAbilities = { keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] };
  const saved = out;
  for (const p of parts) {
    const one: ParsedAbilities = { keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] };
    if (!applyKeywordLine(p, one.keywords) && !parseLine(p, [], kind, one)) return false;
    if (one.abilities.some((a) => a.effects.some((e) => e.type === 'manual'))) return false;
    mergeParsed(all, one);
  }
  mergeParsed(saved, all);
  return true;
}

/** 読み取った能力のまとまりを、もう1つに足す */
function mergeParsed(out: ParsedAbilities, tmp: ParsedAbilities): void {
  Object.assign(out.keywords, tmp.keywords);
  out.abilities.push(...tmp.abilities);
  out.statics.push(...tmp.statics);
  out.replacements.push(...tmp.replacements);
  for (const k of ['selfCost', 'condCost', 'gZero', 'attackSwap', 'neoEvolution', 'evolvesFrom', 'summonFrom', 'neoCostReduce', 'evolveSpec', 'foeCostCut'] as const) if (tmp[k] !== undefined) (out as unknown as Record<string, unknown>)[k] = tmp[k];
  if (tmp.altPlays) (out.altPlays ??= []).push(...tmp.altPlays);
  if (tmp.handTriggers) (out.handTriggers ??= []).push(...tmp.handTriggers);
  if (tmp.zoneGates) (out.zoneGates ??= []).push(...tmp.zoneGates);
}

/** 無月の門などの誘発：「自分の魔導具をバトルゾーンに出した時」「自分の魔導具呪文を唱えた時」「各ターンの終わりに」 */
function parseGateTrigger(s: string): Pick<ZoneGate, 'on' | 'subject'> | null {
  const on: ZoneGate['on'] = [];
  let subject: CardFilter | undefined;
  for (const part of s.split(/、?または、?/)) {
    let m: RegExpMatchArray | null;
    if ((m = part.match(/^(各|自分の)ターンの終わりに$/))) on.push(m[1] === '各' ? 'turnEnd' : 'ownTurnEnd');
    else if (/^自分の「無月の門」能力を使った時$/.test(part)) on.push('gateUsed');
    else if ((m = part.match(/^自分の(.+?)(?:・?クリーチャー)?(?:を(?:バトルゾーンに)?(出した|召喚した)|が出た)時(?:とき)?$/))) {
      on.push(m[2] === '召喚した' ? 'summon' : 'enter');
      setRaces((subject = {}), m[1]);
    } else if ((m = part.match(/^(?:自分の)?(.+?)(?:を持つ)?呪文を唱えた時$/))) {
      on.push('spell');
      setRaces((subject = {}), m[1]);
    } else return null;
  }
  return on.length ? { on, ...(subject ? { subject } : {}) } : null;
}

/**
 * 手札・墓地からバトルゾーンに出る誘発：
 * 「無月の門：自分の魔導具をバトルゾーンに出した時、自分の魔導具をバトルゾーンと墓地から2つずつ選び、このクリーチャーを自分の手札または墓地からそれら4枚の上にコストを支払わずに召喚してもよい」
 * 「自分の魔導具クリーチャーを召喚した時または魔導具を持つ呪文を唱えた時、このクリーチャーを自分の墓地からバトルゾーンに出してもよい」
 */
function parseZoneGate(t: string): ZoneGate | null {
  const gate = t.match(/^([^:：、。]{0,6}無月の門(?:・[^:：]{1,3})?)[:：](.+?)、自分の([^、。]+?)をバトルゾーン(と|または)墓地から(?:(\d+)つずつ|合計(\d+)(?:つ|枚))選び、このクリーチャーを自分の手札または墓地からそれら\d+枚の上にコストを支払わずに召喚してもよい。?$/);
  if (gate) {
    const trig = parseGateTrigger(gate[2]);
    if (!trig) return null;
    const filter: CardFilter = {};
    setRaces(filter, gate[3]);
    const materials = gate[5] ? { filter, battle: n(gate[5]), graveyard: n(gate[5]) } : { filter, total: n(gate[6]) };
    return { label: gate[1], ...trig, zones: ['hand', 'graveyard'], materials, mugetsu: true };
  }
  // J無月の門：各ターンの終わりに、バトルゾーンと墓地から合わせて選び、その上に召喚する
  const jgate = t.match(/^(J無月の門)[:：]各ターンの終わりに、自分の、(.+?)と、墓地にある(.+?)を合計(\d+)(?:つ|枚)選び、その上にこのクリーチャーを、自分の手札または墓地からコストを支払わずに召喚してもよい。?$/);
  if (jgate) {
    const filter: CardFilter = {};
    setRaces(filter, jgate[2].replace(/カード|・クリーチャー/g, ''));
    return { label: jgate[1], on: ['turnEnd'], zones: ['hand', 'graveyard'], materials: { filter, total: n(jgate[4]) }, mugetsu: true };
  }
  const back = t.match(/^(.+?時(?:とき)?)、このクリーチャーを自分の(墓地|手札|手札または墓地)から(?:バトルゾーンに)?(タップして)?(?:バトルゾーンに)?出してもよい。?$/);
  if (back) {
    const trig = parseGateTrigger(back[1]);
    if (!trig) return null;
    return { label: '能力', ...trig, zones: back[2] === '手札または墓地' ? ['hand', 'graveyard'] : [back[2] === '墓地' ? 'graveyard' : 'hand'], ...(back[3] ? { tapped: true } : {}) };
  }
  return null;
}

/**
 * 「能力語（〜があれば、このクリーチャーは次の能力を得る）」の行：条件を返す（メタモーフ・ノー・チョイス・ウェーブストライカー）。
 * 次の行（頭に r・w などの印が付くこともある）が、その条件つきで得る能力になる
 */
function parseGrantFrame(line: string): { condition: Condition; label: string } | null {
  const raw = line.normalize('NFKC').replace(/[\s　]+/g, '');
  const m = raw.match(/^([^()。、:]{2,20})\((.+?)、?(?:(?:このクリーチャー|この呪文)(?:は次の.?能力を得る|に次の(?:\{[a-zA-Z]+\}|.)?能力を与える)|以下の能力が与えられる)\)$/);
  const fort = raw.match(/^フォートE:([^()]+?)(?:\(このクリーチャー(?:をバトルゾーンに出した|が出た)時、.*)?$/);
  if (fort) return { condition: { type: 'paidWithRace', race: fort[1] }, label: 'フォートE' };
  if (!m) return null;
  if (m[1] === 'アクセル') return { condition: { type: 'crossed' }, label: m[1] };
  if (m[1] === 'ターボラッシュ') return { condition: { type: 'otherBrokeThisTurn' }, label: m[1] };
  const c = splitCondition(`${normalizeText(m[2])}、x`);
  return c.condition && c.body === 'x' ? { condition: c.condition, label: m[1] } : null;
}

/** 古い書式のシールド・フォース：「次の能力を得る）」の後の「このクリーチャー〜」の行が、その能力 */
const OLD_SHIELD_FORCE = /(シールド・フォース\s*[（(][^()（）]*次の)能力を(?:得る|与える)。?[)）]\s*\n+([\s\S]*)$/;

/** 能力テキストの段落を、1つの能力ごとにまとめる（途中で改行された文をつなぎ、▶ の選択肢を前の能力に付ける） */
export function splitAbilityLines(text: string): { line: string; options: string[] }[] {
  // 「（補足説明）**Dスイッチ：〜」「（補足説明）Dスイッチ：〜」：改行がなくても、補足説明の後の能力語は別の行
  const paras = text
    // 「次の t 能力」「t バトルゾーンに…」：公式データに残った記号の印
    .replace(/次の\s*t\s*能力/g, '次の能力')
    .replace(/(^|\n|。)[ \t　]*t[ \t　]*(?=バトルゾーン)/g, '$1')
    // 公式データに残ったふりがなの印「覚醒 (ruby:サイキック)リンク」
    .replace(/\s*[(（](?:ruby|ルビ)[:：][^()（）]*[)）]\s*/g, '')
    // 「その後、こうして山札の下に置かれたカードの枚数…」は前の行の続き（分けると枚数が分からない）
    .replace(/。\s*\n+(?=その後、こうして山札の下に)/g, "。")
    // 「（…選んだカード4枚につき、このクリーチャーの能力を使う）」：次の行がその能力（記号のない古い書式）
    .replace(/(枚につき、このクリーチャーの能力を使う[)）])\s*\n+/g, '$1 ')
    // 「タップして次の能力を使ってもよい。　本文」：本文が同じ行に続いている
    .replace(/(タップして次の\s*能力を使ってもよい。)[ \t　]*(?=\S)/g, '$1\n')
    // 「コスト7以下のクリーチャーを（空行）1体、自分のマナゾーンから…」：公式データが文の途中で改行している
    .replace(/を[ \t　]*\n+(?=[１1]体、)/g, 'を')
    .replace(OLD_SHIELD_FORCE, (_, head: string, body: string) => {
      const lines = body.split(/\n+/);
      const end = lines.findIndex((l) => !/^\s*この/.test(l));
      const n = end < 0 ? lines.length : end;
      return `${head}{l}能力を得る)\n${lines.map((l, i) => (i < n ? `{l} ${l}` : l)).join('\n')}`;
    })
    // 「キズナ（補足説明）P本文」「本文。xB本文」：能力の印が前の文に続けて書かれている
    .replace(/(キズナ[^\n]*?[)）])[ \t　]*(?=P[^a-zA-Z\s])/g, '$1\n')
    .replace(/。[ \t　]*(?=xB[^a-zA-Z])/g, '。\n')
    .split(/\n+|\*{2,}|(?<=[)）])\s*(?=[^\s、。()（）:：]{1,12}[:：])/)
    .map((x) => x.trim())
    .filter(Boolean);
  const out: { line: string; options: string[] }[] = [];
  let plainOptions: { line: string; options: string[] } | undefined;
  for (const raw of paras) {
    const last = out[out.length - 1];
    // 「次のうちいずれかひとつを選ぶ。 ▼カードを1枚引く。 ▼…」のように同じ行に並んだ選択肢
    const parts = raw.split(/\s*(?:[▼▽]|__)\s*/).map((x) => x.trim()).filter(Boolean);
    const p = parts[0] ?? raw;
    // 「次のうちいずれか1つを選ぶ。」の後に、記号なしで選択肢が並ぶ古い書式
    if (last && /次のうち、?いずれか(?:1つ|ひとつ)を選ぶ。?$/.test(last.line.normalize('NFKC').trim()) && (!last.options.length || plainOptions === last) && parts.length === 1 && !/^[▶►■・▼▽→]/.test(raw.normalize('NFKC').trim()) && /[。)）]$/.test(raw)) {
      plainOptions = last;
      last.options.push(raw);
      continue;
    }
    // 「次の能力を3回行う。」の次の行に、▶ の記号なしで能力がある再録
    if (last && !last.options.length && /次の能力を\d回行う。?$/.test(last.line.normalize('NFKC').trim()) && /^相手の/.test(raw)) {
      last.options.push(raw);
      continue;
    }
    // 「→」：古い書式の選択肢（「次の中から2回選ぶ。」の後の行）
    const arrow = /^→/.test(raw.normalize('NFKC').trim()) && !!last && (last.options.length > 0 || /選(?:ぶ|んでもよい)。?(?:[(（][^()（）]*[)）])?$/.test(last.line.normalize('NFKC').trim()));
    if ((/^[▶►■・▼▽]/.test(raw.normalize('NFKC').replace(/[︎️]/g, '').trim()) || arrow) && last) {
      last.options.push(...(parts.length > 1 ? parts : [raw.replace(/^[\s▶►■・▼▽→︎️]+/, '')]));
      continue;
    }
    if (parts.length > 1) {
      out.push({ line: p, options: parts.slice(1) });
      continue;
    }
    // マーシャル・タッチ・返霊など：補足説明の「このクリーチャーのg能力を使う」が指す、記号で始まる次の行
    // キズナの「P…」の行は、独立の能力として読む
    const markRef = last && !last.options.length && !/^キズナ/.test(last.line) && last.line.normalize('NFKC').match(/の\s*([a-zA-Z])\s*能力を使う/);
    if (markRef && new RegExp(`^${markRef[1]}\\s*[^a-zA-Z\\s]`).test(raw.normalize('NFKC'))) {
      last.options.push(raw);
      continue;
    }
    // 「マナゾーンに置く時、このカードはタップして置く。このクリーチャーをバトルゾーンに出した時、〜」：決まった文と本文を2行に分ける
    const tapLine = p.match(/^(マナゾーンに置く時、このカードはタップして置く。)\s*(\S[\s\S]*)$/);
    if (tapLine) {
      out.push({ line: tapLine[1], options: [] }, { line: tapLine[2], options: [] });
      continue;
    }
    // 「S・トリガー(補足説明)カードを2枚まで引く。〜」：キーワードと本文が1行に続いている時は2行に分ける
    const kwBody = p.match(/^([^()（）、。]{2,24}?)\s*([(（][^()（）]*[)）])\s*([^()（）\s][\s\S]*)$/);
    if (kwBody && applyKeywordLine(kwBody[1], {})) {
      out.push({ line: kwBody[1] + kwBody[2], options: [] }, { line: kwBody[3], options: [] });
      continue;
    }
    if (last && !last.options.length && /[、,]$/.test(normalizeText(last.line))) {
      last.line += p;
      continue;
    }
    out.push({ line: p, options: [] });
  }
  return out;
}

/**
 * 能力テキストを読み取る。
 * @param kind creature: クリーチャー（誘発・常在） / spell: 呪文（誘発のない文は唱えた時の効果） / other: その他（キーワードのみ）
 */
/** 種族ではない語を種族として読んでしまった能力（読めていないのに自動と表示しないため、手動に戻す） */
const BOGUS_RACE = /"races?":\[?"(?:それら?|メテオバーン[^"]*|《[^"]*|[^"]*カードタイプ|[^"]*文明と[^"]*|[^"]*クリーチャー[^"]*|[^"]*[ァ-ヶー・][^"+]*と[ァ-ヶー・][^"]*|[^"]*いずれか|進化[^"]*|無色|エレメント|クロスギア|闇|光|火|水|自然|[^"]*モード状態|ゴッドクリエイター[^"]*|封印|シールドカード|残り|\d枚選び|(?:光|水|闇|火|自然)の|[^"]*以外|多色[^"]*|タップし[^"]*)"/;

const FIELD_RACE = /^(?:D2|禁断)フィールド$/;
/** 種族として読んだ語のうち、カードの種類・色などを正しい条件に直す（「D2フィールドを1枚」「多色ドラゴンを1体」など） */
function fixRaces<T>(x: T): T {
  if (Array.isArray(x)) return x.map(fixRaces) as T;
  if (!x || typeof x !== 'object') return x;
  const o = Object.fromEntries(Object.entries(x).map(([k, v]) => [k, fixRaces(v)])) as Record<string, unknown>;
  const race = typeof o.race === 'string' && !('amount' in o) && !('type' in o) ? o.race : '';
  if (race) {
    const psychic = race.match(/^(.+)・サイキック$/);
    const name = race.match(/^名前に《(.+?)》を持つクリーチャー$/);
    const multi = race.match(/^多色(.*)$/);
    const set = (r: string | undefined, more: object) => {
      if (r) o.race = r;
      else delete o.race;
      Object.assign(o, more);
    };
    if (FIELD_RACE.test(race)) {
      delete o.cardType;
      set(undefined, { typeLabelIncludes: race });
    } else if (race === 'エグザイル') set(undefined, { typeLabelIncludes: race });
    else if (psychic) set(psychic[1], { typeLabelIncludes: 'サイキック' });
    else if (name) set(undefined, { nameIncludes: name[1] });
    else if (multi) set(multi[1], { multicolor: true });
    else if (/^[ァ-ヶー・]+(?:か|または|および)[ァ-ヶー・]+$/.test(race)) set(race.replace(/か|または|および/, '+'), {});
  }
  // 数える時：フィールドはクリーチャーではないカードも含めて数える
  if (o.zone === 'battle' && 'who' in o && FIELD_RACE.test((o.filter as { typeLabelIncludes?: string } | undefined)?.typeLabelIncludes ?? '')) o.withPermanents = true;
  return o as T;
}

function dropMisread(r: ParsedAbilities, lines: string[], kind: 'creature' | 'spell' | 'other'): ParsedAbilities {
  const bad = (x: unknown) => BOGUS_RACE.test(JSON.stringify(x) ?? '');
  if (!bad(r)) return r;
  const out: ParsedAbilities = { ...r, abilities: r.abilities.filter((x) => !bad(x)), statics: r.statics.filter((x) => !bad(x)), replacements: r.replacements.filter((x) => !bad(x)) };
  if (bad(out.selfCost)) delete out.selfCost;
  const wrong = lines.filter((x) => r.parsedLines.includes(x) && bad(fixRaces(parseAbilityLines(x, kind))));
  return { ...out, parsedLines: r.parsedLines.filter((x) => !wrong.includes(x)), manualLines: [...r.manualLines, ...wrong] };
}

const GRAVE_EVENTS = /^on(?:Other|ShieldAdded|TurnStart|TurnEnd)/;
/** 「〜時、このクリーチャーを自分の墓地から出してもよい／手札に戻してもよい」：墓地にある間に誘発する。自分自身の出来事の分は要らない */
function markFromGrave(r: ParsedAbilities): ParsedAbilities {
  const toHand = r.parsedLines.some((x) => /このクリーチャーを、?自分の墓地から手札に戻/.test(x));
  const fromGrave = (ab: TriggeredAbility) =>
    ab.effects.some((e) => (e.type === 'move' && e.target.zone === 'graveyard' && !!e.target.filter?.selfOnly) || (toHand && e.type === 'selfAction' && e.action === 'hand'));
  const abilities = r.abilities.flatMap((ab) => {
    if (!fromGrave(ab)) return [ab];
    if (GRAVE_EVENTS.test(ab.when)) return [{ ...ab, fromGrave: true }];
    return (ab.when === 'onSummon' || ab.when === 'onAttack') && ab.who ? [] : [ab];
  });
  return { ...r, abilities };
}

/** 公式の言い回しの読み取り（officialPatterns.ts）を使っているか。ふつうに読めない行だけに使う */
let useOfficial = false;

const unread = (r: ParsedAbilities) => r.manualLines.length + (JSON.stringify([r.abilities, r.statics, r.handTriggers ?? []]).match(/"type":"manual"/g)?.length ?? 0);

/**
 * 能力の文を読む。まずふつうに読み、読めない行があれば、その行だけ officialPatterns.ts の言い換えと表も使って読み直す
 *（先に言い換えると、すでに読めている文の読み方まで変わってしまうため）。
 */
export function parseAbilityText(text: string, kind: 'creature' | 'spell' | 'other'): ParsedAbilities {
  // 古い公式データ：シールド・フォースの能力が改行で分かれ、「・」が無いものは1行にまとめる
  text = text.replace(/(シールド・フォース（[^）]*?能力を得る）)\s*\n\s*(このクリーチャーは「ブロッカー」を得る。)\s*\n\s*(このクリーチャーがバトルゾーンを離れる時、バトルゾーンから離れるかわりにとどまる。)/, (_m, a: string, b: string, c: string) => `${a.replace(/次の +能力/, '次の能力')}  ・${b}  ・${c}`);
  // 公式の誤記：「次の i 能力」の行は「l」
  text = text.replace(/次の *i *能力を(?=(?:得る|与える)）\s*l )/g, '次の l 能力を');
  // 古い公式データ：能力語の後ろに、アイコン（a・l・w…）の付いた能力が同じ行に続くものは行に分ける
  // ただし行まるごとの定義があれば分けない
  text = text.split('\n').map((l) => (!/能力を(?:得る|与える)）[^\n]/.test(l) || findLineDef(l, [], kind) ? l : l.replace(/(次の *\{?([a-zA-Z]+)\}? *能力を(?:得る|与える)）)([^\n]+)/g, (_all, head: string, icon: string, tail: string) => head + tail.replace(new RegExp(`[ 　]*(?=\\{?(?:${icon}|l)\\}?[ 　]*[^\\x00-\\x7F])`, 'g'), '\n')))).join('\n');
  text = text.replace(/[ 　]+(?=サバイバー（このクリーチャーが)/g, '\n');
  // アイコン文字が行の区切りを兼ねる（「W・ブレイカーoS このクリーチャー〜」）。ナイト・マジックの呪文の行頭の「k」は読み飛ばす
  text = text.replace(/(?<=[。ー)）])[ 　]*(?=oS[ 　]*[^\x00-\x7F])/g, '\n');
  if (/ナイト・マジック/.test(text)) text = text.replace(/^k[ 　]*(?=[^\x00-\x7F])/gm, '');
  // 「「サイバー」と種族にあるクリーチャー」＝種族にサイバーとあるクリーチャー
  text = text.replace(/「サイバー」と種族にあるクリーチャー/g, 'サイバー');
  // ◇能力：「このクリーチャーの◇能力を使う」の所に、◇の行の本文を入れて読む
  const diamond = text.match(/^◇(.+)$/m);
  if (diamond && text.includes('このクリーチャーの◇能力を使う')) {
    text = text.replace(diamond[0], '').replace(/このクリーチャーの◇能力を使う。?/g, () => diamond[1]).trim();
  }
  const outer = useOfficial;
  try {
    useOfficial = false;
    const linesOf = (t: string) => splitAbilityLines(t).map(({ line, options }) => [line, ...options.map((o) => `▶${o}`)].join('\n'));
    // 種族を読み違えた行は「読めない行」として数え、言い換えの対象にする
    const parse = (t: string) => markFromGrave(dropMisread(fixRaces(parseAbilityLines(t, kind)), linesOf(t), kind));
    let best = parse(text);
    const raw = linesOf(text);
    if (!unread(best)) return best;
    useOfficial = true;
    const lines = [...raw];
    const retry = (next: string[]) => {
      const r = parse(next.join('\n'));
      if (unread(r) >= unread(best)) return false;
      best = r;
      return true;
    };
    retry(lines);
    for (let i = 0; i < lines.length && unread(best); i++) {
      const alt = lines[i].split('\n').map((x) => officialRewrite(normalizeText(x))).join('\n');
      for (const to of [restate(lines[i]), alt, classicRewrite(alt)]) {
        if (to && to !== lines[i] && retry(lines.map((x, k) => (k === i ? to : x)))) lines[i] = to;
      }
    }
    // 画面に出す文は、言い換える前のもの
    const back = (x: string) => {
      const k = lines.indexOf(x);
      return k >= 0 ? raw[k] : x;
    };
    return { ...best, parsedLines: best.parsedLines.map(back), manualLines: best.manualLines.map(back) };
  } finally {
    useOfficial = outer;
  }
}

/** 能力語の次の行（w など）にある言い回しを、読める形の文に分ける */
function waveBodies(body: string): string[] {
  const t = body.replace('このクリーチャーを出した時', 'このクリーチャーが出た時');
  const both = t.match(/^このクリーチャーに、「(ブロッカー)」と「(スレイヤー)」を与える/);
  if (both) return [both[1], both[2]];
  const plus = t.match(/^このクリーチャーのパワーは\+(\d+)され、(.+)$/);
  return plus ? [`このクリーチャーのパワーを+${plus[1]}する。`, `このクリーチャーは${plus[2]}`] : [t];
}

function parseAbilityLines(text: string, kind: 'creature' | 'spell' | 'other'): ParsedAbilities {
  const result: ParsedAbilities = { keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] };
  // 超魂X：この行より後の能力は、このカードが下にあるクリーチャーにも与える
  let soul: ParsedAbilities | null = null;
  const empty = (): ParsedAbilities => ({ keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] });
  type Frame = { condition: Condition; line: string; sticky?: boolean; enter?: boolean };
  let pendingFrame: Frame | null = null;
  // バズレンダ：「バズレンダ [cc02]」の行と、[OL] で始まる能力の行を組にして読む
  let buzz: { cost: number; key: string } | null = null;
  let drive = false;
  let oldDrive: { amounts: (readonly [string, number])[]; key: string } | null = null;
  let pendingDrive: { amount: number; civs: Civilization[]; key: string } | null = null;
  let creatureDrive: { amount: number; civs: Civilization[] } | null = null;
  // 「（このクリーチャー／これをクロスしたクリーチャー）で攻撃するかわりに、タップして次の能力を使ってもよい」：次の行がその能力
  let chargeCivs: string | null = null;
  let pendingTap: { viaEquip: boolean; key: string; lendTo?: CardFilter; mana?: number } | null = null;
  // マーシャル・タッチ：次の行が、他のクリーチャーを戻した時に使う能力
  let pendingMartial: string | null = null;
  let pendingBreakBonus: string | null = null;
  // シールド・フォース：{l} で始まる行は、選んだシールドがある間だけ働く
  const labelConds: Record<string, Condition> = {};
  const lines = splitAbilityLines(text);
  // 「各ターンに一度」の任意の能力は、使った時だけ数える（公式Q&A 44212・41155）。「はじめて」は別で、誘発した時に数える
  let from = 0;
  let onceLine = false;
  const markOnce = () => {
    for (; from < result.abilities.length; from++) {
      const a = result.abilities[from];
      if (onceLine && a.oncePerTurn && a.optional) result.abilities[from] = { ...a, oncePerTurnOnUse: true };
    }
  };
  for (let li = 0; li < lines.length; li++) {
    // 「ホーリー・フィールド（…次の能力を得る） 本文」：1行まるごとの定義がなければ、能力語と本文に分けて読む
    const joined = lines[li].line.match(/^((?:ホーリー・フィールド|ノー・チョイス|マーシャル・タッチ|ブレイク・ボーナス)\s*[(（][^()（）]*(?:能力を得る|能力を使う|能力を[1１]回使ってもよい)[)）])[ \t　]*([^\s。].*)$/);
    if (joined && !findLineDef(lines[li].line, lines[li].options, kind)) lines.splice(li, 1, { line: joined[1], options: [] }, { line: joined[2], options: lines[li].options });
    const { line: rawLine, options } = lines[li];
    markOnce();
    onceLine = /(?:各|自分の)ターンに?[1一]度/.test(rawLine.normalize('NFKC'));
    const framed = readLabelFrame(lines, li, kind, result, { body: (b) => parseOverloadBody(b, []), grant: parseGrantFrame });
    if (framed) {
      li += framed - 1;
      continue;
    }
    const nfkc = rawLine.normalize('NFKC').trim();
    if (kind === 'creature' && /^マーシャル・タッチ\s*(?:[(（][\s\S]*クリーチャーの能力を使う[)）])?$/.test(nfkc)) {
      pendingMartial = rawLine;
      continue;
    }
    // ブレイク・ボーナス：攻撃の後、その攻撃中にブレイクしたシールド1枚につき、次の行の能力を1回使ってもよい
    if (kind === 'creature' && /^ブレイク・ボーナス\s*[(（][\s\S]*能力を1回使ってもよい[)）]$/.test(nfkc)) {
      pendingBreakBonus = rawLine;
      continue;
    }
    if (pendingBreakBonus) {
      const head = pendingBreakBonus;
      pendingBreakBonus = null;
      const effects = findLineDef(rawLine, options, kind)?.abilities?.[0].effects ?? parseOverloadBody(nfkc, options);
      if (effects) {
        result.abilities.push({ when: 'onAttackEnd', effects: [{ type: 'repeat', per: 'brokeThisAttack', unit: 1, effects: [{ type: 'optional', effects }] }] });
        result.parsedLines.push(head, rawLine);
      } else result.manualLines.push(head, rawLine);
      continue;
    }
    if (pendingMartial) {
      const head = pendingMartial;
      pendingMartial = null;
      const effects = findLineDef(rawLine, options, kind)?.abilities?.[0].effects ?? parseOverloadBody(nfkc, options);
      if (effects) {
        result.abilities.push({ when: 'onSummon', optional: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature', excludeSelf: true } }, to: 'hand' }, { type: 'ifChosen', then: effects }] });
        result.parsedLines.push(head, rawLine);
      } else result.manualLines.push(head, rawLine);
      continue;
    }
    if (pendingTap) {
      const tap = pendingTap;
      pendingTap = null;
      const key = [rawLine, ...options.map((o) => `▶${o}`)].join('\n');
      const own = findLineDef(rawLine, options, kind)?.abilities;
      if (own && own.every((a) => a.when !== 'onCast')) {
        result.abilities.push(...own.map((a) => (tap.viaEquip ? { ...a, viaEquip: true } : a)));
        result.parsedLines.push(tap.key, key);
        continue;
      }
      const effects = own?.length ? own.flatMap((a) => a.effects) : parseOverloadBody(nfkc.replace(/^(?:\{[a-zA-Z]+\}|[a-zA-Z](?![a-zA-Z]))\s*/, ''), options);
      if (effects) {
        result.abilities.push(tap.lendTo ? { when: 'onTapLent', filter: tap.lendTo, effects }
          : tap.mana ? { when: 'onTapAbility', condition: { type: 'compare', left: { who: 'self', zone: 'mana', filter: { tapped: false } }, op: '>=', right: tap.mana }, effects: [{ type: 'payMana', amount: tap.mana, then: effects }] }
          : { when: 'onTapAbility', effects, ...(tap.viaEquip ? { viaEquip: true } : {}) });
        result.parsedLines.push(tap.key, key);
      } else result.manualLines.push(tap.key, key);
      continue;
    }
    // キズナ：「このクリーチャーが出た時、自分のクリーチャーの[P]能力を1つ使う」。[P] で始まる行がその能力
    if (kind === 'creature' && /^キズナ\s*[（(]このクリーチャーが(?:バトルゾーンに)?出た時、自分のクリーチャー(?:[1１]体)?の(?:\[P\]|P|o[PB])\s*能力を(?:[1１]つ)?使う[）)]$/.test(nfkc)) {
      result.abilities.push({ when: 'onSummon', effects: [{ type: 'useAbilityOf', target: { owner: 'self', zone: 'battle', count: 1, filter: { hasAbilityWhen: 'onLabelP' } }, when: 'onLabelP' }] });
      result.parsedLines.push(rawLine);
      continue;
    }
    if (kind === 'creature' && /^キズナプラス\s*[（(].*このクリーチャーと自分の他のクリーチャー[1１]体の\s*(?:P|o[PB])\s*能力を使う[）)]$/.test(nfkc)) {
      const use = (self: boolean): EffectDef => ({ type: 'useAbilityOf', target: { owner: 'self', zone: 'battle', count: 1, filter: { hasAbilityWhen: 'onLabelP', ...(self ? { selfOnly: true } : { excludeSelf: true }) } }, when: 'onLabelP' });
      result.abilities.push({ when: 'onAttack', condition: { type: 'compare', left: { who: 'self', zone: 'under' }, op: '>=', right: 1 }, effects: [{ type: 'optional', effects: [{ type: 'discardUnder', count: 1 }, use(true), use(false)] }] });
      result.parsedLines.push(rawLine);
      continue;
    }
    if (kind === 'creature' && /^キズナコンプ\s*[（(]このクリーチャーが攻撃する時、好きな数の自分のクリーチャーの\s*P\s*能力を使う[）)]$/.test(nfkc)) {
      result.abilities.push({ when: 'onAttack', effects: [{ type: 'useAbilityOf', target: { owner: 'self', zone: 'battle', count: 99, upTo: true, filter: { hasAbilityWhen: 'onLabelP' } }, when: 'onLabelP' }] });
      result.parsedLines.push(rawLine);
      continue;
    }
    const pM = kind === 'creature' && !options.length ? nfkc.match((/キズナ|[PＰ]\s*能力/.test(text) ? /^(?:\[P\]|o[PB](?![a-zA-Z0-9])|P(?![a-zA-Z0-9]))\s*([\s\S]+)$/ : /^\[P\]\s*([\s\S]+)$/)) : null;
    if (pM) {
      const effects = findLineDef(pM[1], options, kind)?.abilities?.[0].effects ?? parseOverloadBody(pM[1], options);
      if (effects) {
        result.abilities.push({ when: 'onLabelP', effects });
        result.parsedLines.push(rawLine);
      } else result.manualLines.push(rawLine);
      continue;
    }
    // シールド・フォース：「このクリーチャーを出す時、自分のシールドを1つ選んでもよい。そのシールドがシールドゾーンにある間、このクリーチャーに次の{l}能力を与える」
    const sfM = kind === 'creature' ? nfkc.replace(/\s+/g, '').match(/^シールド・フォース[（(].*次の(?:\{([a-zA-Z]+)\}|([a-zA-Z]))能力を(?:与える|得る)。?[）)]$/) : null;
    if (sfM) {
      labelConds[sfM[1] ?? sfM[2]] = { type: 'shieldForce' };
      result.abilities.push({ when: 'onSummon', effects: [{ type: 'shieldForce' }] });
      result.parsedLines.push(rawLine);
      continue;
    }
    // 公式のアイコンが「{l}」でなく「l」だけで来ることもある
    const labeled = nfkc.match(/^(?:\{([a-zA-Z]+)\}|([a-zA-Z])(?=\s))\s*([\s\S]+)$/)?.filter((x) => x !== undefined);
    if (labeled && labelConds[labeled[1]]) {
      const cond = labelConds[labeled[1]];
      const and = (c?: Condition): Condition => (c ? { type: 'and', conditions: [cond, c] } : cond);
      const tmp = empty();
      const key = [rawLine, ...options.map((o) => `▶${o}`)].join('\n');
      const own = findLineDef(labeled[2], options, kind);
      if (own?.replacements) tmp.replacements.push(...own.replacements);
      if (own?.statics) tmp.statics.push(...own.statics);
      const ok = (own?.replacements || own?.statics || applyKeywordLine(labeled[2], tmp.keywords) || parseLine(labeled[2], options, kind, tmp)) && !JSON.stringify(tmp.abilities).includes('"type":"manual"');
      if (ok) {
        if (Object.keys(tmp.keywords).length) result.statics.push({ type: 'grantKeyword', keywords: tmp.keywords, appliesTo: { owner: 'self', onlySelf: true }, condition: cond });
        for (const st of tmp.statics) result.statics.push({ ...st, condition: and(st.condition) });
        for (const ab of tmp.abilities) result.abilities.push({ ...ab, condition: and(ab.condition) });
        for (const rp of tmp.replacements) result.replacements.push({ ...rp, condition: and(rp.condition) });
        result.parsedLines.push(key);
      } else result.manualLines.push(key);
      continue;
    }
    // ダイナモ：「攻撃できる時、このクリーチャーをタップしてもよい。そうしたら、そのターンの終わりまで、このクリーチャーのパワーと能力を自分の他のダイナモ1体に加える」
    if (kind === 'creature' && (rawLine.trim() === 'ダイナモ' || /^ダイナモ\s*[（(].*パワーと能力を、?(?:バトルゾーンにある)?自分の他のダイナモ[1１]体に加える/.test(nfkc))) {
      result.keywords.dynamo = true;
      result.abilities.push({ when: 'onTapAbility', effects: [{ type: 'dynamo' }] });
      // 古い文面は「バトルが始まる時」にも使える
      if (/バトルが始まる時/.test(nfkc)) result.abilities.push({ when: 'onOwnBattle', condition: { type: 'not', condition: { type: 'selfTapped' } }, optional: true, effects: [{ type: 'selfAction', action: 'tap' }, { type: 'dynamo' }] });
      result.parsedLines.push(rawLine);
      continue;
    }
    // スペース・チャージ：「自分のマナゾーンにカードが置かれた時、そのカードの文明に合うq能力を使ってもよい」。q 火：〜 の行がその能力。
    // 見出しに文明がある形（スペース・チャージ：光/水（…） q 本文）は、文明のない q 行も見出しの文明で読む
    const chargeM = kind === 'creature' ? rawLine.trim().match(/^スペース・チャージ\s*(?:[:：]\s*([光水闇火自然/／]+|多色)?)?\s*[（(][^（()）]*[）)]\s*([\s\S]*)$/) : null;
    if (chargeM) {
      chargeCivs = chargeM[1] ?? '';
      if (!chargeM[2]) {
        result.parsedLines.push(rawLine);
        continue;
      }
    }
    const qText = chargeM ? chargeM[2].normalize('NFKC') : nfkc;
    const qM = kind === 'creature' && !options.length ? qText.match(/^q\s*(?:(光|水|闇|火|自然)\s*[:：])?\s*([\s\S]+)$/) : null;
    if (qM && (qM[1] || chargeCivs !== null)) {
      const once = /この能力は、?各ターン1度しか使えない。?$/.test(normalizeText(qM[2]));
      const body = qM[2].replace(/この能力は、?各ターン[1１一]度しか使えない。?\s*$/, '').trim();
      const effects = findLineDef(body, options, kind)?.abilities?.[0].effects ?? parseOverloadBody(body, options);
      const civs = [...(qM[1] ?? chargeCivs ?? '')].flatMap((c) => CIV[c === '自' ? '自然' : c] ?? []);
      const filter = chargeCivs === '多色' && !qM[1] ? { multicolor: true } : civs.length > 1 ? { anyOf: civs.map((civilization) => ({ civilization })) } : civs.length ? { civilization: civs[0] } : undefined;
      if (effects) {
        result.abilities.push({ when: 'onManaPut', optional: true, spaceCharge: true, ...(filter ? { filter } : {}), effects, ...(once ? { oncePerTurn: true } : {}) });
        result.parsedLines.push(rawLine);
      } else result.manualLines.push(rawLine);
      continue;
    }
    const tapM = kind === 'creature' && !options.length ? modernWording(nfkc).replace(/\s+/g, '').match(/^(この|これをクロスした|これを装備した)クリーチャーで攻撃する[代か]わりに、?タップして(?:次の|その)(?:[a-zA-Z]|\{[a-zA-Z]+\})?能力を使ってもよい。?$/) : null;
    if (tapM) {
      pendingTap = { viaEquip: tapM[1] !== 'この', key: rawLine };
      continue;
    }
    const tapMana = kind === 'creature' && !options.length ? modernWording(nfkc).replace(/\s+/g, '').match(/^このクリーチャーで攻撃する[代か]わりに、このクリーチャーと自分のマナゾーンの、?(?:タップされていない|アンタップしている)カードを?(\d+)枚(?:を)?タップして、?次の能力を使ってもよい。?$/) : null;
    if (tapMana) {
      pendingTap = { viaEquip: false, key: rawLine, mana: Number(tapMana[1]) };
      continue;
    }
    // 「自分の闇のクリーチャーをタップし、攻撃する代わりに次の能力を使ってもよい」：次の行が、他のクリーチャーにも使わせる能力
    const lendM = kind === 'creature' && !options.length ? nfkc.replace(/\s+/g, '').match(/^(?:このクリーチャーがバトルゾーンにある間、)?(?:バトルゾーンにある)?自分の([光水闇火自])然?のクリーチャーをタップし、攻撃する[代か]わりに次の能力を使ってもよい。?$/) : null;
    if (lendM) {
      pendingTap = { viaEquip: false, key: rawLine, lendTo: { civilization: CIV[lendM[1] === '自' ? '自然' : lendM[1]] } };
      continue;
    }
    // クリーチャーの同じ見出し：次の行が出た時の能力だけなら、召喚で追加の支払いをした時に限る
    if (creatureDrive) {
      const d: { amount: number; civs: Civilization[] } = creatureDrive;
      creatureDrive = null;
      const body = parseAbilityText(rawLine, kind);
      if (body.abilities.length && !body.manualLines.length && !body.statics.length && body.abilities.every((a) => a.when === 'onSummon' && !a.condition)) {
        result.abilities.push(...body.abilities.map((a) => ({ ...a, condition: { type: 'entry' as const, self: true, summoned: true }, effects: [{ type: 'optional' as const, effects: [{ type: 'payMana' as const, amount: d.amount, civs: d.civs, then: a.effects }] }] })));
        result.parsedLines.push(rawLine);
        continue;
      }
    }
    // 呪文の O・ドライブ「O・ドライブ - 闇x1 と火x1:(…)」：次の行は、追加で支払った時だけ
    const spellDrive = kind === 'spell' && nfkc.match(/^O・ドライブ\s*-\s*((?:[光水闇火]|自然)x\d+(?:\s*と\s*(?:[光水闇火]|自然)x\d+)*)\s*:/);
    if (spellDrive) {
      const amounts = [...spellDrive[1].matchAll(/([光水闇火]|自然)x(\d+)/g)];
      pendingDrive = { amount: amounts.reduce((a, m) => a + Number(m[2]), 0), civs: amounts.map((m) => CIV[m[1]]), key: rawLine };
      continue;
    }
    if (pendingDrive) {
      const d: { amount: number; civs: Civilization[]; key: string } = pendingDrive;
      pendingDrive = null;
      const body = parseAbilityText(rawLine, kind);
      if (body.abilities.length && !body.manualLines.length && !body.statics.length && body.abilities.every((a) => a.when === 'onCast')) {
        result.abilities.push(...body.abilities.map((a) => ({ ...a, effects: [{ type: 'optional' as const, effects: [{ type: 'payMana' as const, amount: d.amount, civs: d.civs, then: a.effects }] }] })));
        result.parsedLines.push(d.key, rawLine);
      } else result.manualLines.push(d.key, rawLine);
      continue;
    }
    // 旧い書き方の O・ドライブ：見出し「O・ドライブ 水x4」の次の行が、追加で支払った時の能力
    const driveHead = nfkc.match(/^O・ドライブ\s*((?:(?:[光水闇火]|自然)x\d+[・、\s]*)+)/);
    if (driveHead) {
      oldDrive = { amounts: [...driveHead[1].matchAll(/([光水闇火]|自然)x(\d+)/g)].map((m) => [m[1], Number(m[2])] as const), key: rawLine };
      continue;
    }
    if (oldDrive) {
      // 文明が2つ以上の時は「光：〜」の行がそれぞれの能力。1つだけの時は次の行
      const d: { amounts: (readonly [string, number])[]; key: string } = oldDrive;
      const tagged = nfkc.match(/^([光水闇火]|自然)[:：]\s*(.+)$/);
      const hit = d.amounts.length > 1 ? d.amounts.find(([c]) => c === tagged?.[1]) : d.amounts[0];
      if (d.amounts.length === 1 || !hit) oldDrive = null;
      if (hit) {
        const body = parseAbilityText(tagged && d.amounts.length > 1 ? tagged[2] : rawLine, kind);
        if (body.abilities.length && !body.manualLines.length && !body.statics.length && body.abilities.every((a) => a.when === 'onCast' || a.when === 'onSummon')) {
          result.abilities.push(...body.abilities.map((a) => ({
            ...a,
            ...(a.when === 'onSummon' ? { condition: { type: 'entry' as const, self: true, summoned: true } } : {}),
            effects: [{ type: 'optional' as const, effects: [{ type: 'payMana' as const, amount: hit[1], civs: [CIV[hit[0]]], then: a.effects }] }],
          })));
          result.parsedLines.push(d.key, rawLine);
        } else result.manualLines.push(d.key, rawLine);
        continue;
      }
    }
    // O・ドライブ：「{o} [ll01] このクリーチャーが出た時、〜」の能力は、そのコストを追加で支払った時に得る
    // shortcut: 支払いは召喚時でなく誘発した時に行う（バズレンダと同じ）。支払いの画面を分けるなら召喚の操作に足す
    if (kind === 'creature' && /^O・ドライブ/.test(nfkc)) {
      drive = true;
      const head = [...(nfkc.match(/^O・ドライブ\s*-\s*((?:[光水闇火]|自然)x\d+(?:\s*と\s*(?:[光水闇火]|自然)x\d+)*)\s*:/)?.[1] ?? '').matchAll(/([光水闇火]|自然)x(\d+)/g)];
      if (head.length) creatureDrive = { amount: head.reduce((a, m) => a + Number(m[2]), 0), civs: head.map((m) => CIV[m[1]]) };
      result.parsedLines.push(rawLine);
      continue;
    }
    const driveM = drive ? nfkc.match(/^\{o\}\s*\[([lwdfn]+)0*(\d+)\]\s*([\s\S]+)$/) : null;
    if (driveM) {
      const effects = parseOverloadBody(driveM[3].replace(/^このクリーチャーが出た時、/, ''), options);
      if (effects) {
        const civs = [...new Set(driveM[1])].map((c) => ({ l: 'light', w: 'water', d: 'darkness', f: 'fire', n: 'nature' } as const)[c as 'l']);
        result.abilities.push({ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [{ type: 'optional', effects: [{ type: 'payMana', amount: Number(driveM[2]), civs, then: effects }] }] });
        result.parsedLines.push(rawLine);
      } else result.manualLines.push(rawLine);
      continue;
    }
    const buzzM = (kind === 'creature' || kind === 'spell') && !options.length ? nfkc.match(/^バズレンダ\s*\[cc0*(\d+)\]/) : null;
    if (buzzM) {
      if (buzz) result.manualLines.push(buzz.key);
      buzz = { cost: Number(buzzM[1]), key: rawLine };
      continue;
    }
    const olM = nfkc.match(/^[[{]OL?[\]}]\s*([\s\S]+)$/);
    if (olM) {
      const key = [rawLine, ...options.map((o) => `▶${o}`)].join('\n');
      const effects = buzz ? parseOverloadBody(olM[1], options) : null;
      if (buzz && effects) {
        result.abilities.push({ when: kind === 'spell' ? 'onCast' : 'onSummon', effects: [{ type: 'buzzRenda', cost: buzz.cost, effects }] });
        result.parsedLines.push(buzz.key, key);
      } else result.manualLines.push(...(buzz ? [buzz.key] : []), key);
      buzz = null;
      continue;
    }
    // 条件つきの能力のアイコン：{S} サバイバー、{x+} S・トリガー・プラス、{xB} スーパー・S・トリガー
    // （アイコンが文字になって「xB次の自分のターンの〜」のように本文の頭に付いていることもある）
    const iconM = rawLine.normalize('NFKC').trim().match(/^(?:\{(S|x\+|xB)\}|(x\+|xB)(?=\s*[^\x00-\x7F])|o(S)(?=\s|[^\x00-\x7F]))\s*([\s\S]*)$/)
      // 「oB」はスーパー・S・トリガーのアイコン。キズナのあるカードでは「oB」「oP」はキズナの能力の印
      ?? (/キズナ/.test(text) ? null : rawLine.normalize('NFKC').trim().match(/^()()()o([BS])(?=\s|[^\x00-\x7F])\s*([\s\S]*)$/));
    const icon = iconM ? [iconM[0], iconM.length > 5 ? 'xB' : iconM[1] ?? iconM[2] ?? iconM[3], iconM[iconM.length - 1]] : null;
    const line = icon ? modernWording(icon[2]) : rawLine;
    const t = stripIcons(normalizeText(line));
    // 補足説明（カッコ書き）だけの行は能力ではない
    if (!t && !options.length) continue;
    // 「〜があれば、このクリーチャーは次の能力を得る」：次の行を、その条件つきの能力として読む
    // G・リンクの行でアクセルの能力は終わり。ブレイカーは元から持つ能力
    if (pendingFrame?.sticky && /^G・リンク/.test(t)) pendingFrame = null;
    // フォートEで得るのがパワーアタッカーの時は、出た時の能力ではなく条件つきの常在能力
    const fortPA = pendingFrame?.enter ? rawLine.normalize('NFKC').match(/^パワーアタッカー\+(\d+)/) : null;
    if (fortPA) {
      result.statics.push({ type: 'grantKeyword', keywords: { powerAttacker: Number(fortPA[1]) }, appliesTo: { owner: 'self', onlySelf: true }, condition: pendingFrame!.condition });
      result.parsedLines.push(pendingFrame!.line, rawLine);
      pendingFrame = null;
      continue;
    }
    if (pendingFrame && !/^[WTQ]・ブレイカー/.test(t)) {
      const frame: Frame = pendingFrame;
      pendingFrame = null;
      const tmp = empty();
      const bodyLine = rawLine.normalize('NFKC').trim().replace(/^(?:\{[a-zA-Z]+\}|[a-zA-Z](?![a-zA-Z・]))\s*/, '');
      // 公式の文字データが「、」の前で改行している行（堅防の使徒アースラ）
      let body = bodyLine;
      const rest: string[] = [];
      while (lines[li + 1]?.line.startsWith('、')) rest.push(lines[++li].line);
      body += rest.join('');
      // フォートEで得る能力は、出た時に使う（文に「〜時」がない）
      if (frame.enter && !applyKeywordLine(body, {}) && !/^このクリーチャーが/.test(body)) body = `このクリーチャーが出た時、${body}`;
      const readable = () => kind !== 'other' && waveBodies(body).every((b) => applyKeywordLine(b, tmp.keywords) || parseLine(b, options, kind, tmp)) && !tmp.replacements.length && !tmp.abilities.some((a) => a.effects.some((e) => e.type === 'manual'));
      const key = [rawLine, ...rest, ...options.map((o) => `▶${o}`)].join('\n');
      let ok = readable();
      if (!ok) {
        // ふつうの1行の能力として読み直す
        const r = parseAbilityLines([body, ...options.map((o) => `▶${o}`)].join('\n'), kind);
        ok = !r.manualLines.length && !JSON.stringify(r.abilities).includes('"type":"manual"');
        if (ok) Object.assign(tmp, { keywords: r.keywords, abilities: r.abilities, statics: r.statics, replacements: r.replacements });
      }
      if (ok) {
        const and = (c?: Condition): Condition => (c ? { type: 'and', conditions: [frame.condition, c] } : frame.condition);
        if (Object.keys(tmp.keywords).length) result.statics.push({ type: 'grantKeyword', keywords: tmp.keywords, appliesTo: { owner: 'self', onlySelf: true }, condition: frame.condition });
        for (const st of tmp.statics) result.statics.push({ ...st, condition: and(st.condition) });
        // 呪文の「〜するかわりに、…」：前に読んだ効果と、条件で切り替える
        const prev = kind === 'spell' && /かわりに/.test(body) ? result.abilities.findIndex((ab) => ab.when === 'onCast') : -1;
        if (prev >= 0 && tmp.abilities.length === 1) result.abilities[prev] = { ...result.abilities[prev], effects: [{ type: 'conditional', condition: frame.condition, then: tmp.abilities[0].effects, else: result.abilities[prev].effects }] };
        else for (const ab of tmp.abilities) result.abilities.push({ ...ab, condition: and(ab.condition) });
        for (const rep of tmp.replacements) result.replacements.push({ ...rep, condition: and(rep.condition) });
        result.parsedLines.push(...(result.parsedLines.includes(frame.line) ? [] : [frame.line]), key);
      } else result.manualLines.push(...(result.manualLines.includes(frame.line) ? [] : [frame.line]), key);
      // 同じアイコンの行が続く間は、同じ条件
      if (frame.sticky || /^\s*(?:\{[a-zA-Z]+\}|[a-z](?![a-zA-Z]))/.test(lines[li + 1]?.line ?? '')) pendingFrame = frame;
      continue;
    }
    const frame = kind !== 'other' ? parseGrantFrame(rawLine) : null;
    if (frame) {
      if (frame.label === 'ウェーブストライカー') result.keywords.waveStriker = true;
      // メタモーフ・アクセルで得る能力は、その後の行すべて
      pendingFrame = { condition: frame.condition, line: rawLine, enter: frame.label === 'フォートE', sticky: frame.label === 'メタモーフ' || frame.label === 'アクセル' };
      continue;
    }
    // 能力の文ごとの効果定義があれば、読み取りより優先して使う
    const lineDef = findLineDef(rawLine, options, kind);
    if (lineDef) {
      for (const dst of soul ? [result, soul] : [result]) {
        Object.assign(dst.keywords, lineDef.keywords ?? {});
        dst.abilities.push(...(lineDef.abilities ?? []));
        dst.statics.push(...(lineDef.statics ?? []));
        dst.replacements.push(...(lineDef.replacements ?? []));
      }
      if (lineDef.altPlays?.length) (result.altPlays ??= []).push(...lineDef.altPlays);
      if (lineDef.handTriggers?.length) (result.handTriggers ??= []).push(...lineDef.handTriggers);
      if (lineDef.selfCost) result.selfCost = lineDef.selfCost;
      if (lineDef.condCost) result.condCost = lineDef.condCost;
      if (lineDef.gZero) result.gZero = lineDef.gZero;
      const dash = lineDef.dashPerBroken;
      if (dash) result.altPlays = result.altPlays?.map((a) => (a.timing === 'attackEndBreak' ? { ...a, reducePerBroken: dash.amount, min: dash.min } : a));
      if (lineDef.evolveSpec) result.evolveSpec = lineDef.evolveSpec;
      if (lineDef.attackSwap) result.attackSwap = lineDef.attackSwap;
      if (lineDef.neoEvolution) result.neoEvolution = lineDef.neoEvolution;
      if (lineDef.neoCostReduce) result.neoCostReduce = lineDef.neoCostReduce;
      if (lineDef.summonFrom) result.summonFrom = lineDef.summonFrom;
      if (lineDef.shieldTriggerIf) result.shieldTriggerIf = lineDef.shieldTriggerIf;
      if (lineDef.foeCostCut) result.foeCostCut = true;
      result.parsedLines.push([rawLine, ...options.map((o) => `▶${o}`)].join('\n'));
      continue;
    }
    if (t === 'サバイバー' && kind === 'creature') {
      const { breaker: _, ...keywords } = result.keywords;
      const { abilities, statics, replacements } = result;
      if (!result.survivor && (Object.keys(keywords).length || abilities.length || statics.length || replacements.length))
        result.survivor = { keywords, abilities: [...abilities], statics: [...statics], replacements: [...replacements] };
      result.parsedLines.push(rawLine);
      continue;
    }
    if (icon) {
      let tmp = empty();
      const key = [rawLine, ...options.map((o) => `▶${o}`)].join('\n');
      const lineDef = findLineDef(icon[2], options, kind) ?? findLineDef(line, options, kind);
      if (lineDef?.abilities) tmp.abilities = lineDef.abilities;
      let ok = !!lineDef?.abilities || applyKeywordLine(line, tmp.keywords) || parseLine(line, options, kind, tmp);
      if (!ok) {
        const g = readByGrammar(line, options, kind);
        if (g) {
          tmp = empty();
          mergeGrammar(tmp, g);
          ok = true;
        }
      }
      // {x+}・{xB} は誘発能力（出た時・唱えた時）に条件を足す。ほかの形の能力は読まない
      const onlyAbilities = !Object.keys(tmp.keywords).length && !tmp.statics.length && !tmp.replacements.length;
      if (!ok || (icon[1] !== 'S' && !onlyAbilities)) {
        result.manualLines.push(key);
        continue;
      }
      if (icon[1] === 'S') {
        result.survivor ??= { keywords: {}, abilities: [], statics: [], replacements: [] };
        for (const dst of [result, result.survivor]) {
          Object.assign(dst.keywords, tmp.keywords);
          dst.abilities.push(...tmp.abilities);
          dst.statics.push(...tmp.statics);
          dst.replacements.push(...tmp.replacements);
          if (tmp.altPlays) (dst.altPlays ??= []).push(...tmp.altPlays);
          if (tmp.galaxyReturn) dst.galaxyReturn = true;
        }
      } else {
        // S・トリガー・プラス：相手のターンで、そのターンに自分のシールドが2つ以上ブレイクされている
        // スーパー・S・トリガー：相手のターンで、自分のシールドが1つもない
        const extra: Condition =
          icon[1] === 'x+'
            ? { type: 'shieldsBrokenThisTurn', who: 'self', min: 2 }
            : { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '<=', right: 0 };
        for (const ab of tmp.abilities) {
          const conds: Condition[] = [{ type: 'opponentTurn' }, extra, ...(ab.condition ? [ab.condition] : [])];
          result.abilities.push({ ...ab, condition: { type: 'and', conditions: conds }, ...(icon[1] === 'xB' ? { superBack: true } : {}) });
        }
      }
      result.parsedLines.push(key);
      continue;
    }
    // サイキック・スーパー・クリーチャーのルールの文（エンジンが処理する／能力ではない）
    if (/^リンク解除$|^※覚醒リンクするために必要なカード/.test(t)) continue;
    if (t === '超魂X' && kind === 'creature') {
      soul = { keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] };
      result.parsedLines.push(line);
      continue;
    }
    if (t === '超魂レイド' && kind === 'creature') {
      result.abilities.push({ when: 'onSummon', effects: [{ type: 'soulRaid' }] });
      result.parsedLines.push(line);
      continue;
    }
    // 「この呪文の「ヨビニオン」で出したのが〜なら、この呪文を唱えた後、墓地のかわりに〜に置く」：ヨビニオンの効果に持たせる
    const after = kind === 'spell' ? t.match(/^この呪文の「ヨビニオン」で出したのが(.+?)なら、この呪文を唱えた後、墓地(?:の|に置く)かわりに(マナゾーン|手札|山札の(?:一番)?下)に(?:置く|加える|戻す)。?$/) : null;
    if (after) {
      const filter: CardFilter = {};
      const reveal = result.abilities.flatMap((a) => (a.when === 'onCast' ? a.effects : [])).find((e) => e.type === 'revealUntil');
      if (reveal?.type === 'revealUntil' && parseSubject(after[1], filter) && Object.keys(filter).length) {
        reveal.spellAfterIfHit = { filter, to: after[2] === 'マナゾーン' ? 'mana' : after[2] === '手札' ? 'hand' : 'deckBottom' };
        result.parsedLines.push(line);
        continue;
      }
    }
    // 合体龍解（進化）：装備先の攻撃で、もう1枚のウエポンとリンクして装備先から進化する
    const evo = t.match(/^合体龍解[:：]これを装備したクリーチャーが攻撃する時、(?:それが([^、。]+?)で)?自分の《([^》]+)》があれば、このドラグハートとその《\2》1つを裏返しリンクさせる。裏返してリンクしたクリーチャーは、これを装備していたクリーチャーから進化する。?$/);
    if (evo) {
      result.abilities.push({ when: 'onAttack', viaEquip: true, effects: [{ type: 'equipEvolveLink', name: evo[2], ...(evo[1] ? { race: evo[1] } : {}) }] });
      result.parsedLines.push(line);
      continue;
    }
    const link = kind === 'creature' || /^(?:合体|スーパー)龍解/.test(t) ? parseAwakenLink(t) : null;
    if (link) {
      result.awakenLink = link;
      // 「自分のターンのはじめに」はその時だけ。そうでなければ条件がそろった時（出た時・他が出た時・ターンのはじめ）に調べる
      const whens: TriggerEvent[] = link.timing === 'turnStart' ? ['onTurnStart'] : ['onSummon', 'onOtherSummon', 'onTurnStart'];
      for (const when of whens) result.abilities.push({ when, effects: [{ type: 'awakenLink' }], ...(when === 'onOtherSummon' ? { who: 'self' as const, elements: true } : {}) });
      result.parsedLines.push(line);
      continue;
    }
    // 昔の言い回しのキーワードの文は、今の言い方に直して読む
    const keywordLine = applyKeywordLine(line, {}) ? line : modernWording(line.normalize('NFKC'));
    if (applyKeywordLine(keywordLine, result.keywords)) {
      if (soul) applyKeywordLine(keywordLine, soul.keywords);
      continue;
    }
    const before = snapshot(result);
    const cardBefore = auditFile ? cardInfoOf(result) : null;
    // 語の組み立て（grammar.ts）を先に使う。読めなかった行だけ表の読み取り（parseLine）に回す（作り替えの段階3）。
    // audit の時は比べるために表の読み取りを先にする
    if (!auditFile) {
      const g = readByGrammar(line, options, kind);
      if (g) {
        mergeGrammar(result, g);
        if (soul && !parseLine(line, options, kind, soul)) parseFromReminder(line, options, kind, soul);
        result.parsedLines.push([line, ...options.map((o) => `▶${o}`)].join('\n'));
        continue;
      }
    }
    let ok = parseLine(line, options, kind, result);
    // 補足説明（カッコ書き）から読めたら、本文の読み取りが入れた手動処理（タイミングだけ分かったもの）を取り消す
    if (!ok) {
      const fromReminder = empty();
      if (parseFromReminder(line, options, kind, fromReminder)) {
        restore(result, before);
        mergeParsed(result, fromReminder);
        ok = true;
      }
    }
    // 今の読み取りで読めなかった行・一部が手動のまま残った行は、語の組み立て（grammar.ts）で読む。
    // 全部読めたら、手動処理として入れたものを取り消して置き換える
    const partial = ok && JSON.stringify(result.abilities.slice(before.abilities)).includes('"type":"manual"');
    if (!ok || partial) {
      const g = readByGrammar(line, options, kind);
      if (g) {
        restore(result, before);
        mergeGrammar(result, g);
        ok = true;
      }
    }
    // 古い言い回し（「バトルゾーンに出した時」「バトルゾーンにある」）は、今の言い方に直して読み直す
    const stillManual = !ok || JSON.stringify(result.abilities.slice(before.abilities)).includes('"type":"manual"');
    const modern = modernWording(line.normalize('NFKC'));
    if (stillManual && modern !== line.normalize('NFKC')) {
      const tmp = empty();
      const g = readByGrammar(modern, options, kind);
      if (g) mergeGrammar(tmp, g);
      if (g || (parseLine(modern, options, kind, tmp) && !JSON.stringify(tmp.abilities).includes('"type":"manual"'))) {
        restore(result, before);
        mergeParsed(result, tmp);
        ok = true;
      }
    }
    // npm run grammar:audit：textParser が読めた行を grammar だけでも読めるか記録する（作り替えの進み具合を測る。ブラウザでは何もしない）
    if (auditFile && cardBefore && ok && !partial) auditGrammar(auditFile, line, options, kind, result, before, cardBefore);
    if (soul && !parseLine(line, options, kind, soul)) parseFromReminder(line, options, kind, soul);
    (ok ? result.parsedLines : result.manualLines).push([line, ...options.map((o) => `▶${o}`)].join('\n'));
  }
  markOnce();
  // [OL] の行がなかったバズレンダ、次の行がなかった「タップして次の能力を使う」は手動
  if (buzz) result.manualLines.push(buzz.key);
  if (oldDrive && oldDrive.amounts.length === 1) result.manualLines.push(oldDrive.key);
  if (pendingTap) result.manualLines.push(pendingTap.key);
  if (pendingMartial) result.manualLines.push(pendingMartial);
  if (soul) result.soul = { keywords: soul.keywords, abilities: soul.abilities, statics: soul.statics, replacements: soul.replacements };
  return result;
}

/** [OL] 能力の本文を効果の列にする（出た時の能力として読み、手動の効果や条件が残れば null） */
function parseOverloadBody(body: string, options: string[]): EffectDef[] | null {
  const line = `このクリーチャーが出た時、${body}`;
  const lineDef = findLineDef(line, options, 'creature');
  let tmp: ParsedAbilities = { keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] };
  if (lineDef?.abilities) tmp.abilities = lineDef.abilities;
  else if (!parseLine(line, options, 'creature', tmp) || JSON.stringify(tmp.abilities).includes('"type":"manual"')) {
    const g = readByGrammar(line, options, 'creature');
    if (!g) {
      // 文が複数ある本文は、呪文の文章として読んで効果をつなげる
      const p = parseAbilityText(body, 'spell');
      const plain = !p.manualLines.length && !p.statics.length && !p.replacements.length && !Object.keys(p.keywords).length && p.abilities.length && p.abilities.every((a) => a.when === 'onCast' && !a.condition && !a.optional);
      return plain && !JSON.stringify(p.abilities).includes('"type":"manual"') ? p.abilities.flatMap((a) => a.effects) : null;
    }
    tmp = { keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] };
    mergeGrammar(tmp, g);
  }
  const ab = tmp.abilities;
  if (ab.length !== 1 || ab[0].when !== 'onSummon' || Object.keys(tmp.keywords).length || tmp.statics.length || tmp.replacements.length) return null;
  if (JSON.stringify(ab[0].effects).includes('"type":"manual"')) return null;
  // 「〜してもよい」の能力は、1回ごとに使うかどうかを聞く。「〜あれば、」の条件は使う時に調べる
  const effects: EffectDef[] = ab[0].optional ? [{ type: 'optional', effects: ab[0].effects }] : ab[0].effects;
  return ab[0].condition ? [{ type: 'conditional', condition: ab[0].condition, then: effects }] : effects;
}

/** 語の組み立て（grammar.ts）で1行を読む。選択肢（▶）のある行は読まない */
function readByGrammar(line: string, options: string[], kind: 'creature' | 'spell' | 'other'): ReturnType<typeof parseByGrammar> {
  if (kind === 'other' || options.length) return null;
  // 「（その「S・トリガー」を使ってもよい）」：grammar はカッコを読み捨てるので、行の読み取り（parseBody）に任せる
  if (/[（(]その「S[・·]トリガー」を使ってもよい[）)]/.test(line)) return null;
  // 「ファイナル革命-このクリーチャーが〜時、」：見出しの「-」は「：」と同じ（normalizeText と同じ読み替え）
  // 「メテオバーン - このクリーチャーが〜」のように「-」の前後に空白があることもある。「1枚選び墓地に置く」＝「選び、墓地に置く」
  const labeled = line
    .replace(/^(\s*[^、。:：\-−‐－–「」\s]{2,12})\s*[-−‐－–]\s*(?=(?:この|自分の|相手の)[^。]*?時、)/, '$1：')
    .replace(/選び(?=(?:自分の)?(?:墓地|手札|マナゾーン|山札)に)/g, '選び、')
    // 「自分の手札にあるソニック・コマンド・カードを1枚、表向きにしてもよい。そうしたら、このカードをアンタップする」：見せるだけで手札に残るので、手札にそのカードがあればアンタップする（不利にならないので必ず見せる扱い。decisions 2026-12-09）
    .replace(/、自分の手札にある([^、。]+?)カードを[1１]枚、?(?:表向きにして|相手に見せて)もよい。そうしたら、(この(?:カード|クリーチャー)をアンタップする)。?$/, '、自分の手札に$1カードが1枚以上あれば、$2')
    .replace(/コストを支払わずに、?(自分の(?:手札|墓地|マナゾーン)から)/g, '$1コストを支払わずに')
    // 「コスト5以下のゴッドまたはコスト5以下のオリジン」＝「コスト5以下のゴッドまたはオリジン」（同じ条件のくり返し）
    .replace(/(コスト[0-9０-９]+(?:以下|以上)の)([^、。を]+?)または\1/g, '$1$2または')
    // 「呪文を合計2枚まで、両プレイヤーの墓地から選ぶ」：「合計」は2人の墓地を合わせた数
    .replace(/を合計([0-9０-９]+枚)/g, 'を$1')
    // 「相手の手札を見て、その中から1枚選ぶ。相手はそれを自分自身の山札の一番下に戻した後、カードを1枚引く」
    .replace(/その中から([1-9１-９]枚)選ぶ。相手はそれを(?:自分自身|自身)の山札の一番下に戻した後、カードを([1-9１-９])枚引く/, 'その中から$1選び、持ち主の山札の一番下に置く。その後、その持ち主はカードを$2枚引く');
  return parseByGrammar(labeled, kind, applyKeywordLine);
}

/** 手動になった能力の1行の診断（どこまで読めて、どこで止まったか） */
export type ManualDiagnosis = {
  line: string;
  /** 読めた文（前から） */
  readText: string;
  /** はじめて読めなくなった文のうち、途中まで読み進めた部分 */
  partText: string;
  /** 読み取りが止まった部分（その文の残り） */
  stuckText: string;
  /** 止まった文より後ろ（まだ確かめていない） */
  restText: string;
  /** 止まった所：誘発（「〜時、」・常在効果の言い方）か本文か。文としては読めた時は null */
  stage: 'trigger' | 'body' | null;
  /** 辞書にない語（種族名・カード名・新しい言い回しの候補） */
  unknown: string[];
  /** 文ごとの診断ができない時・文としては読めた時の説明 */
  note?: string;
};

/** 手動処理の行（manualLines の1件）が、文のどこで読めなくなっているかを調べる */
export function diagnoseManualLine(entry: string, kind: 'creature' | 'spell' | 'other'): ManualDiagnosis {
  const [line, ...options] = entry.split('\n');
  const base: ManualDiagnosis = { line: entry, readText: '', partText: '', stuckText: entry, restText: '', stage: null, unknown: [] };
  if (options.length) return { ...base, note: '選択肢（▶）つきの能力は、選択肢ごとの読み取りに対応していない' };
  if (kind === 'other') return { ...base, note: 'クリーチャー・呪文以外のカード（城・クロスギアなど）の能力は、文の読み取りに対応していない' };
  const sents = line.split(/(?<=。)/).filter((x) => x.trim());
  let i = 0;
  while (i < sents.length && readByGrammar(sents.slice(0, i + 1).join(''), [], kind)) i++;
  if (i >= sents.length) return { ...base, readText: line, stuckText: '', note: '文としては読めるが、エンジンで処理できない効果（または別の読み取りとの組み合わせ）のため手動になっている' };
  const prefix = sents.slice(0, i + 1).join('');
  const labeled = prefix.replace(/^(\s*[^、。:：\-−‐－–「」\s]{2,12})[-−‐－–](?=(?:この|自分の|相手の)[^。]*?時、)/, '$1：');
  const pr = probeGrammar(labeled, kind, applyKeywordLine);
  const badStart = prefix.length - sents[i].length;
  const within = Math.min(sents[i].length, Math.max(0, pr.reachedEnd - badStart));
  const stage = i === 0 ? diagnoseFirstSentence(sents[0].trim(), kind).stage : 'body';
  return {
    line: entry,
    readText: line.slice(0, badStart),
    partText: sents[i].slice(0, within),
    stuckText: sents[i].slice(within),
    restText: sents.slice(i + 1).join(''),
    stage,
    unknown: [...new Set(pr.unknown)],
  };
}

/** grammar:audit の記録先（Node で環境変数 GRAMMAR_AUDIT があるときだけ） */
const auditFile = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.GRAMMAR_AUDIT;

/** 能力ではなくカード自体に付く読み取り結果（進化元・侵略など）。audit で行ごとの変化を比べる */
const CARD_INFO_KEYS = ['evolvesFrom', 'neoEvolution', 'gZero', 'shieldTriggerIf', 'selfCost', 'hyper', 'attackSwap', 'condCost', 'summonFrom', 'evolveSpec', 'altPlays', 'foeCostCut'] as const;
function cardInfoOf(r: ParsedAbilities): Record<string, string> {
  const rec = r as unknown as Record<string, unknown>;
  return Object.fromEntries(CARD_INFO_KEYS.map((k) => [k, JSON.stringify(rec[k] ?? null)]));
}

function auditGrammar(file: string, line: string, options: string[], kind: 'creature' | 'spell' | 'other', result: ParsedAbilities, before: Snapshot, cardBefore: Record<string, string>): void {
  const keywords = Object.fromEntries(Object.entries(result.keywords).filter(([k, v]) => JSON.stringify(before.keywords[k as keyof Keywords]) !== JSON.stringify(v)));
  const now = cardInfoOf(result);
  const card = Object.fromEntries(CARD_INFO_KEYS.filter((k) => now[k] !== cardBefore[k]).map((k) => [k, JSON.parse(now[k])]));
  const tp = { keywords, abilities: result.abilities.slice(before.abilities), statics: result.statics.slice(before.statics), replacements: result.replacements.slice(before.replacements), card };
  const g = readByGrammar(line, options, kind);
  const gr = g && { keywords: g.keywords, abilities: g.abilities, statics: g.statics, replacements: g.replacements, card: { ...(g.selfCost ? { selfCost: g.selfCost } : {}), ...(g.condCost ? { condCost: g.condCost } : {}), ...g.card } };
  // キーの順番は比べない
  const stable = (v: unknown): string =>
    Array.isArray(v) ? `[${v.map(stable).join(',')}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${k}:${stable((v as Record<string, unknown>)[k])}`).join(',')}}` : JSON.stringify(v);
  const st = !g ? 'null' : stable(gr) === stable(tp) ? 'same' : 'diff';
  // 読めない時：頭から1文ずつ足して、はじめて読めなくなる文（1文目なら誘発・条件を含む文）
  let bad: string | undefined;
  if (!g && !options.length) {
    const sents = line.split(/(?<=。)/).filter((x) => x.trim());
    for (let i = 1; i <= sents.length && !bad; i++) {
      if (readByGrammar(sents.slice(0, i).join(''), [], kind)) continue;
      const s = sents[i - 1].trim();
      if (i > 1) bad = s;
      else {
        const d = diagnoseFirstSentence(s, kind === 'other' ? 'creature' : kind);
        bad = d.stage === 'trigger' ? `[誘発] ${s}` : d.rest;
      }
    }
  }
  const rec = { st, kind, line, opt: options.length, ...(bad ? { bad } : {}), ...(st === 'diff' ? { tp, g: gr } : {}) };
  // fs は Node でだけ使う（getBuiltinModule は Node 22 以降）
  const proc = (globalThis as unknown as { process: { getBuiltinModule(m: 'fs'): { appendFileSync(f: string, s: string): void } } }).process;
  proc.getBuiltinModule('fs').appendFileSync(file, JSON.stringify(rec) + '\n');
}

function mergeGrammar(out: ParsedAbilities, g: NonNullable<ReturnType<typeof parseByGrammar>>): void {
  if (g.selfCost) out.selfCost = g.selfCost;
  if (g.condCost) out.condCost = g.condCost;
  Object.assign(out.keywords, g.keywords);
  out.abilities.push(...g.abilities);
  out.statics.push(...g.statics);
  out.replacements.push(...g.replacements);
  if (g.handTriggers.length) (out.handTriggers ??= []).push(...g.handTriggers);
  if (g.card) Object.assign(out, g.card);
}

type Snapshot = { keywords: Keywords; abilities: number; statics: number; replacements: number; handTriggers: number; altPlays: number };
function snapshot(r: ParsedAbilities): Snapshot {
  return { keywords: { ...r.keywords }, abilities: r.abilities.length, statics: r.statics.length, replacements: r.replacements.length, handTriggers: r.handTriggers?.length ?? 0, altPlays: r.altPlays?.length ?? 0 };
}
/** 読み取りの途中で入れたものを取り消す */
function restore(r: ParsedAbilities, s: Snapshot): void {
  r.keywords = { ...s.keywords };
  r.abilities.length = s.abilities;
  r.statics.length = s.statics;
  r.replacements.length = s.replacements;
  if (r.handTriggers) r.handTriggers.length = s.handTriggers;
  if (r.altPlays) r.altPlays.length = s.altPlays;
}

/**
 * 覚醒リンク：「覚醒リンク-自分のターンのはじめに、バトルゾーンに自分の《A》と《B》があれば、そのクリーチャーとこのクリーチャーを裏返しリンクさせる」
 * 「V覚醒リンク?バトルゾーンに自分の《A》と《B》がある時、〜」（いつでも）
 */
function parseAwakenLink(t: string): ParsedAbilities['awakenLink'] | null {
  const sup = t.match(/^スーパー龍解[:：]バトルゾーンに自分の((?:《[^》]+》)+)があれば、5枚すべてをそれぞれ1枚ずつ裏返し、このドラグハートとリンクして、タップしていない1体のクリーチャーとする。?$/);
  if (sup) return { names: [...sup[1].matchAll(/《([^》]+)》/g)].map((x) => x[1]), timing: 'always' };
  const m = t.match(/^[A-Z’']{0,3}覚醒リンク\s*[-?ー―:：]?\s*(自分のターンのはじめに、)?(?:または、自分の《[^》]+》が出た時、)?(?:バトルゾーンに)?自分の((?:《[^》]+》と?)+)(?:があれば|がある時)、(?:(?:その|それらの)クリーチャー|それら(?:を)?1体ずつ)とこのクリーチャーを(?:すべて)?裏返しリンクさせる。?$/);
  if (!m) {
    const g = t.match(/^合体龍解[:：]自分のターンのはじめに、自分の《([^》]+)》があれば、このドラグハートとその《[^》]+》1つを裏返しリンクさせる。?$/);
    return g ? { names: [g[1]], timing: 'turnStart' } : null;
  }
  const names = [...m[2].matchAll(/《([^》]+)》/g)].map((x) => x[1]);
  return { names, timing: m[1] ? 'turnStart' : 'always' };
}

/** 本文の先頭の「〜があれば、」「〜なら、」を条件にする */
function splitCondition(body: string): { body: string | null; condition?: Condition } {
  const who = (w: string) => (w === '自分' ? 'self' : 'opponent') as Quantity['who'];
  // シビルカウント：「自分の火のクリーチャーまたは火のタマシードが合計3つ以上あれば、」
  const civil = body.match(/^自分の(光|水|闇|火|自然)のクリーチャーまたは\1のタマシードが合計(\d+)(?:つ|体|枚)以上あれば、(.+)$/);
  if (civil)
    return {
      body: civil[3],
      condition: { type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true, filter: { civilization: CIV[civil[1]], anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } }, op: '>=', right: n(civil[2]) },
    };
  // 2つのゾーンを合わせて数える：「バトルゾーンまたはマナゾーンに自分のジョーカーズが4枚以上あれば、」
  // 「自分の、ジョーカーズとマナゾーンにあるジョーカーズ・カードが合計7つ以上なら、」（はじめの名詞はバトルゾーンにあるもの）
  const zw = (z: string) => (z === 'バトルゾーン' ? 'battle' : ZONE_WORD[z]) as Exclude<Quantity['zone'], 'under'>;
  const zpair = body.match(/^(バトルゾーン|マナゾーン|墓地|手札)または(バトルゾーン|マナゾーン|墓地|手札)に(自分|相手)の([^、。]+?)が(?:合計)?(\d+)(?:枚|体|つ)以上(あれば|なければ)、(.+)$/);
  const zsum = body.match(/^(自分|相手)の、?([^、。]+?)と(マナゾーン|墓地|手札)にある([^、。]+?)が合計(\d+)(?:枚|体|つ)以上(?:あれば|なら)、(.+)$/);
  if (zpair || zsum) {
    const [zones, w, nouns, count, neg, rest] = zpair
      ? [[zw(zpair[1]), zw(zpair[2])], zpair[3], [zpair[4]], zpair[5], zpair[6] === 'なければ', zpair[7]]
      : [['battle', zw(zsum![3])], zsum![1], [zsum![2], zsum![4]], zsum![5], false, zsum![6]];
    const filters = nouns.map((x) => {
      const f: CardFilter = {};
      return parseSubject(x.replace(/・?カード$/, ''), f) ? f : null;
    });
    if (filters.every((f) => f) && filters.every((f) => JSON.stringify(f) === JSON.stringify(filters[0]))) {
      const f = filters[0]!;
      const left: Quantity = { who: who(w as string), zone: zones[0] as Quantity['zone'], extraZones: zones.slice(1) as Quantity['extraZones'], withPermanents: true, ...(Object.keys(f).length ? { filter: f } : {}) };
      const cond: Condition = { type: 'compare', left, op: '>=', right: n(count as string) };
      return { body: rest as string, condition: neg ? { type: 'not', condition: cond } : cond };
    }
  }
  // 「こうして捨てたカードがジョーカーズなら、」：直前に選んだ（動かした）カードが条件に合う時だけ
  const chosenIs = body.match(/^(?:(?:こうして(?:捨てた|墓地に置いた|手札に(?:加えた|戻した)|マナゾーンに置いた|山札の(?:一番)?(?:上|下)に置いた)|その(?:捨てた)?)(?:カード|クリーチャー)が|それが)([^、。]+?)(?:なら|であれば)、(.+)$/);
  if (chosenIs) {
    const f: CardFilter = {};
    // 山札・墓地などのカードを指すので、「〜のクリーチャーなら」はクリーチャーであることも条件にする（呪文やフィールドは合わない）
    if ((parsePickWhat(chosenIs[1], f) || parseSubject(chosenIs[1], f)) && Object.keys(f).length) {
      if (/クリーチャー$/.test(chosenIs[1]) && !f.cardType) f.cardType = 'creature';
      return { body: chosenIs[2], condition: { type: 'chosenMatches', filter: f } };
    }
  }
  // 水晶武装：「自分のマナゾーンに裏向きのカードが4枚以上あれば、」
  const crystal = body.match(/^(自分|相手)のマナゾーンに裏向きのカードが(\d+)枚以上あれば、(.+)$/);
  if (crystal) return { body: crystal[3], condition: { type: 'compare', left: { who: who(crystal[1]), zone: 'mana', filter: { faceDown: true } }, op: '>=', right: n(crystal[2]) } };
  // マナドライブ：「自分のマナゾーンのカードが3枚以上で闇文明があれば、」
  const drive = body.match(/^自分のマナゾーンのカードが(\d+)枚以上で(光|水|闇|火|自然)文明があれば、(.+)$/);
  if (drive)
    return {
      body: drive[3],
      condition: {
        type: 'and',
        conditions: [
          { type: 'compare', left: { who: 'self', zone: 'mana' }, op: '>=', right: n(drive[1]) },
          { type: 'compare', left: { who: 'self', zone: 'mana', filter: { civilization: CIV[drive[2]] } }, op: '>=', right: 1 },
        ],
      },
    };
  // ノー・チョイス：「手札を1枚も持っていないプレイヤーがひとりでもいれば、」
  const noHand = body.match(/^手札を1枚も持っていないプレイヤーが(?:ひとり|1人)でもいれば、(.+)$/);
  if (noHand)
    return {
      body: noHand[1],
      condition: { type: 'or', conditions: [{ type: 'compare', left: { who: 'self', zone: 'hand' }, op: '<=', right: 0 }, { type: 'compare', left: { who: 'opponent', zone: 'hand' }, op: '<=', right: 0 }] },
    };
  // ウェーブストライカー：「「ウェーブストライカー」を持つクリーチャーが他に2体以上あれば、」
  const wave = body.match(/^(?:バトルゾーンに)?「ウェーブストライカー」を持つクリーチャーが他に(\d+)体以上あれば、(.+)$/);
  if (wave) return { body: wave[2], condition: { type: 'compare', left: { who: 'any', zone: 'battle', filter: { hasKeyword: 'waveStriker', excludeSelf: true } }, op: '>=', right: n(wave[1]) } };
  // 「このターンが自分のターンなら、」「相手のターン中なら、」
  const turnIs = body.match(/^(?:(?:この|その)ターンが(自分|相手)のターン|(自分|相手)のターン中)(なら|であれば|でなければ)、(.+)$/);
  if (turnIs) {
    const opp: Condition = { type: 'opponentTurn' };
    const isOpp = (turnIs[1] ?? turnIs[2]) === '相手';
    return { body: turnIs[4], condition: isOpp !== (turnIs[3] === 'でなければ') ? opp : { type: 'not', condition: opp } };
  }
  // 「そのターン、相手のクリーチャーがコストを支払わずに出ていたら、」
  const freeIn = body.match(/^(?:その|この)ターン、?(自分|相手)のクリーチャーがコストを支払わずに(?:バトルゾーンに)?出ていたら、(.+)$/);
  if (freeIn) return { body: freeIn[2], condition: { type: 'enteredFreeThisTurn', who: freeIn[1] === '自分' ? 'self' : 'opponent' } };
  // 「それがこのターン最初の攻撃なら、」「それがそのターン最初のクリーチャーによる攻撃でなければ、」
  const firstAtk = body.match(/^それが(?:この|その)ターン(?:最初の|はじめての)(?:クリーチャーによる)?攻撃(なら|であれば|でなければ)、(.+)$/);
  if (firstAtk) return { body: firstAtk[2], condition: firstAtk[1] === 'でなければ' ? { type: 'not', condition: { type: 'firstAttackThisTurn' } } : { type: 'firstAttackThisTurn' } };
  const sealed = body.match(/^(自分|相手)の封印があれば、(.+)$/);
  if (sealed) return { body: sealed[2], condition: { type: 'compare', left: { who: who(sealed[1]), zone: 'seal' }, op: '>=', right: 1 } };
  // 「自分のクリーチャーの数が自分のシールドの数以上なら、」（革命0・侵略者）
  const crowd = body.match(/^自分のクリーチャーの数が自分のシールドの数以上(?:なら|であれば)、(.+)$/);
  if (crowd) return { body: crowd[1], condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { cardType: 'creature' } }, op: '>=', right: { who: 'self', zone: 'shield' } } };
  // 出方：「そのクリーチャーが召喚以外の方法で出ていたら」「このクリーチャーが墓地から出ていたら」
  const entry = body.match(/^(その|この)クリーチャーが(自分のターンに)?(?:(召喚以外の方法で)|(召喚によって)|(手札以外から)|(墓地|マナゾーン|手札|山札|超次元ゾーン)から)出ていたら、(.+)$/);
  if (entry) {
    const from = entry[6] ? ({ 墓地: 'graveyard', マナゾーン: 'mana', 手札: 'hand', 山札: 'deck', 超次元ゾーン: 'hyperspatial' } as const)[entry[6] as '墓地'] : undefined;
    const cond: Condition = { type: 'entry', ...(entry[1] === 'この' ? { self: true } : {}), ...(entry[3] ? { summoned: false } : entry[4] ? { summoned: true } : {}), ...(entry[5] ? { notFrom: ['hand'] } : {}), ...(from ? { from: [from] } : {}) };
    return { body: entry[7], condition: entry[2] ? { type: 'and', conditions: [{ type: 'not', condition: { type: 'opponentTurn' } }, cond] } : cond };
  }
  // 「このクリーチャーにカードが3枚以上含まれていれば」：このクリーチャーと下のカードの合計
  const incl = body.match(/^このクリーチャーにカードが(\d+)枚以上含まれて(?:いれば|いたら)、(.+)$/);
  if (incl) return { body: incl[2], condition: { type: 'underCount', min: Math.max(0, n(incl[1]) - 1) } };
  // 「自分のクリーチャーの中に闇と火があり、自分のマナゾーンにカードが5枚以上あれば」
  const civAnd = body.match(/^自分のクリーチャーの中に((?:光|水|闇|火|自然)(?:と(?:光|水|闇|火|自然))+)が(あり|あれば)、(.+)$/);
  if (civAnd) {
    const civs: Condition[] = civAnd[1].split('と').map((c): Condition => ({ type: 'compare', left: { who: 'self', zone: 'battle', filter: { civilization: CIV[c] } }, op: '>=', right: 1 }));
    if (civAnd[2] === 'あれば') return { body: civAnd[3], condition: { type: 'and', conditions: civs } };
    const rest = splitCondition(civAnd[3]);
    if (!rest.condition) return { body: null };
    return { body: rest.body, condition: { type: 'and', conditions: [...civs, rest.condition] } };
  }
  // 「このクリーチャーがこのターン出ていて、自分のシールドが2つ以下なら」：2つの条件
  const enteredAnd = body.match(/^このクリーチャーが(?:この)?ターン(?:に)?(?:バトルゾーンに)?出ていて、(.+)$/);
  if (enteredAnd) {
    const rest = splitCondition(enteredAnd[1]);
    const ent: Condition = { type: 'selfEnteredThisTurn' };
    return { body: rest.body, condition: rest.condition ? { type: 'and', conditions: [ent, rest.condition] } : ent };
  }
  // 「これがタップされていて、追加ターン中でなければ」：2つの条件
  const tappedAnd = body.match(/^(?:これ|このクリーチャー)がタップされていて、(.+)$/);
  if (tappedAnd) {
    const rest = splitCondition(tappedAnd[1]);
    const tap: Condition = { type: 'selfTapped' };
    return { body: rest.body, condition: rest.condition ? { type: 'and', conditions: [tap, rest.condition] } : tap };
  }
  // 「そのパワーが0より大きければ」「このクリーチャーのパワーが0より大きく、〜あれば」
  const pw = body.match(/^(?:その|この(?:クリーチャーの)?)パワーが(\d+)より大き(ければ|く)、(.+)$/);
  if (pw) {
    const cond: Condition = { type: 'selfPower', op: '>', value: n(pw[1]) };
    if (pw[2] === 'ければ') return { body: pw[3], condition: cond };
    const rest = splitCondition(pw[3]);
    if (!rest.condition) return { body: null };
    return { body: rest.body, condition: { type: 'and', conditions: [cond, rest.condition] } };
  }
  // 「バトルゾーンに5文明すべてのカードがそろっていれば」
  const civs5 = body.match(/^バトルゾーンに5文明すべてのカードが(?:そろって|揃って)いれば、(.+)$/);
  if (civs5) return { body: civs5[1], condition: { type: 'civsInBattle', min: 5 } };
  // 「自分のマナゾーンにすべての文明が揃っていれば、さらにもう1枚、〜」：「さらにもう1枚、自分の山札の上からカードを」＝山札の上から1枚目を
  const manaCivs = body.match(/^(自分|相手)のマナゾーンに(?:すべての文明|5文明すべて)(?:のカード)?が(?:そろって|揃って)いれば、(.+)$/);
  if (manaCivs)
    return {
      body: manaCivs[2].replace(/^(?:さらに)?(?:もう)?(\d+)枚、?自分の山札の上からカードを/, '自分の山札の上から$1枚を'),
      condition: { type: 'civsInBattle', min: 5, manaOf: manaCivs[1] === '自分' ? 'self' : 'opponent' },
    };
  // 「9枚以上手札を持つプレイヤーがいれば」
  const bigHand = body.match(/^(\d+)枚以上手札を持つプレイヤーがいれば、(.+)$/);
  if (bigHand)
    return { body: bigHand[2], condition: { type: 'or', conditions: [{ type: 'compare', left: { who: 'self', zone: 'hand' }, op: '>=', right: n(bigHand[1]) }, { type: 'compare', left: { who: 'opponent', zone: 'hand' }, op: '>=', right: n(bigHand[1]) }] } };
  // 「相手の手札が1枚もなければ」
  const none = body.match(/^(自分|相手)の(手札|墓地|マナゾーン)(?:にカード|のカード)?が1枚もなければ、(.+)$/);
  if (none) return { body: none[3], condition: { type: 'compare', left: { who: who(none[1]), zone: ZONE_WORD[none[2]] as Quantity['zone'] }, op: '<=', right: 0 } };
  // クロスギア：「このカードがどのクリーチャーにもクロスされていない時、」。主語のない「クリーチャーは〜」はすべてのクリーチャー
  const unattached = body.match(/^この(?:カード|クロスギア)がどのクリーチャーにもクロスされていない時、(.+)$/);
  if (unattached) return { body: unattached[1].replace(/^((?:パワー\d+以(?:下|上)の)?クリーチャーは)/, 'すべての$1').replace(/^バトルゾーンにある(?!自分|相手|他|、)/, 'すべての'), condition: { type: 'not', condition: { type: 'gearAttached' } } };
  // 「このクリーチャーにクロスギアが4つ以上クロスされていれば、」
  const manyGears = body.match(/^このクリーチャーにクロスギアが(\d+)つ以上クロスされていれば、(.+)$/);
  if (manyGears) return { body: manyGears[2], condition: { type: 'crossed', min: n(manyGears[1]) } };
  // アクセル：「このクリーチャーにクロスギアがクロスされている時、」／スーパー・アクセル：「自分のクリーチャーにクロスギアがクロスされている時、」
  const crossed = body.match(/^(この|自分の)クリーチャーにクロスギアがクロスされている時、(.+)$/);
  if (crossed) return { body: crossed[2], condition: { type: 'crossed', ...(crossed[1] === '自分の' ? { any: true } : {}) } };
  // 「このクリーチャーがタップしていれば、」
  const tappedC = body.match(/^このクリーチャーがタップ(?:して|されて)い(れば|なければ)、(.+)$/);
  if (tappedC) return { body: tappedC[2], condition: tappedC[1] === 'なければ' ? { type: 'not', condition: { type: 'selfTapped' } } : { type: 'selfTapped' } };
  // 「相手の、コスト9以上またはパワー15000以上のクリーチャーがあれば、」：どちらかに合うクリーチャー
  const either = body.match(/^(自分|相手)の、?(.+?)または(.+?)のクリーチャーが(あれば|なければ)、(.+)$/);
  if (either) {
    const fa: CardFilter = {};
    const fb: CardFilter = {};
    if (parseMods(`${either[2]}の`, fa) && parseMods(`${either[3]}の`, fb)) {
      const cond: Condition = { type: 'compare', left: { who: who(either[1]), zone: 'battle', filter: { anyOf: [fa, fb] } }, op: '>=', right: 1 };
      return { body: either[5], condition: either[4] === 'なければ' ? { type: 'not', condition: cond } : cond };
    }
  }
  // 「このターン、自分のクリーチャーがバトルに勝っていれば、」
  const wonB = body.match(/^(?:この|その)ターン、?(自分|相手)のクリーチャーがバトルに勝っていれば、(.+)$/);
  if (wonB) return { body: wonB[2], condition: { type: 'wonBattleThisTurn', who: wonB[1] === '自分' ? 'self' : 'opponent' } };
  // 「このクリーチャーが出たターン、各ブレイクの前に、〜」：出たターンだけ
  const enteredTurn = body.match(/^このクリーチャーが(?:バトルゾーンに)?出たターン、(.+)$/);
  if (enteredTurn) return { body: enteredTurn[1], condition: { type: 'selfEnteredThisTurn' } };
  // 「そのクリーチャーがコストを支払わずに出ていたら、」（誘発の原因になったクリーチャー）
  const free = body.match(/^(?:その|それらの)クリーチャーがコストを支払わずに出ていたら、(.+)$/);
  if (free) return { body: free[1], condition: { type: 'subjectEnteredFree' } };
  // 「そのターン、クリーチャーが3体以上出ていれば、」
  const entered = body.match(/^(?:その|この)ターン、?(?:(自分|相手)の)?クリーチャーが(\d+)体以上(?:バトルゾーンに)?出ていれば、(.+)$/);
  if (entered) return { body: entered[3], condition: { type: 'enteredThisTurn', who: entered[1] === '自分' ? 'self' : entered[1] === '相手' ? 'opponent' : 'any', min: n(entered[2]) } };
  // 鬼エンド：「シールドが1つもないプレイヤーがいて、自分のマナゾーンに火、闇、自然の各文明があれば、」「シールドが1つもないプレイヤーがいれば、」
  // 「シールドが1つもないプレイヤーがいて、自分のマナゾーンに闇のカードと火のカードがそれぞれ1枚以上あれば、」
  const oniEnd = body.match(/^シールドが1つもないプレイヤーが(?:いて、(.+)|いれば、(.+))$/);
  if (oniEnd) {
    const noShield: Condition = { type: 'or', conditions: [{ type: 'compare', left: { who: 'self', zone: 'shield' }, op: '<=', right: 0 }, { type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '<=', right: 0 }] };
    if (oniEnd[2]) return { body: oniEnd[2], condition: noShield };
    const rest = splitCondition(oniEnd[1]);
    if (rest.condition && rest.body !== null) return { body: rest.body, condition: { type: 'and', conditions: [noShield, rest.condition] } };
  }
  // 「自分のマナゾーンに光、火、自然の各文明があれば、」「自分のマナゾーンに闇のカードと火のカードがそれぞれ1枚以上あれば、」
  const civEach =
    body.match(/^(自分|相手)のマナゾーンに((?:光|水|闇|火|自然)(?:、(?:光|水|闇|火|自然))*)の各文明があれば、(.+)$/) ??
    body.match(/^(自分|相手)のマナゾーンに((?:光|水|闇|火|自然)のカード(?:と(?:光|水|闇|火|自然)のカード)+)がそれぞれ1枚以上あれば、(.+)$/);
  if (civEach) {
    const who = civEach[1] === '自分' ? ('self' as const) : ('opponent' as const);
    const conds = civEach[2].split(/、|と/).map((c): Condition => ({ type: 'compare', left: { who, zone: 'mana', filter: { civilization: CIV[c.replace(/のカード$/, '')] } }, op: '>=', right: 1 }));
    return { body: civEach[3], condition: conds.length === 1 ? conds[0] : { type: 'and', conditions: conds } };
  }
  // バラバラエティ：「コストが異なる自分のエレメントが3つ以上あれば、」
  const vari = body.match(/^コストが異なる自分の(エレメント|クリーチャー)が(\d+)(?:つ|体)以上あれば、(.+)$/);
  if (vari) return { body: vari[3], condition: { type: 'compare', left: { who: 'self', zone: 'battle', distinctCost: true, ...(vari[1] === 'エレメント' ? { withPermanents: true } : {}) }, op: '>=', right: n(vari[2]) } };
  // ホーリー・フィールド：「自分のシールドの数が相手以上であれば、」
  // 「自分のシールドが相手より多ければ、」「自分のクリーチャーの数が相手のより多ければ、」も同じ形
  const holy = body.match(/^自分の(シールド|クリーチャー)(?:の数)?が相手(?:の(?:シールド|クリーチャー)?(?:の数)?)?(以上|より多)(?:であれば|なら|ければ)、(.+)$/);
  if (holy) {
    const zone = holy[1] === 'シールド' ? 'shield' : 'battle';
    return { body: holy[3], condition: { type: 'compare', ...(holy[1] === 'シールド' && holy[2] === '以上' ? { holy: true } : {}), left: { who: 'self', zone }, op: holy[2] === '以上' ? '>=' : '>', right: { who: 'opponent', zone } } };
  }
  // 鬼タイム：「自分と相手のシールドの数が合計6つ以下なら、」
  const oni = body.match(/^自分と相手のシールド(?:の数)?が合計(\d+)(?:つ|枚)以下なら、(.+)$/);
  if (oni) return { body: oni[2], condition: { type: 'compare', left: { who: 'any', zone: 'shield' }, op: '<=', right: n(oni[1]) } };
  // 「このクリーチャーの下に4枚以上カードがあれば、」「このクリーチャーの下にあるカードが4枚以上なら、」
  const under = body.match(/^このクリーチャーの下に(?:(\d+)枚以上カードがあれば|あるカードが(\d+)枚以上(?:あれば|なら))、(.+)$/);
  if (under) return { body: under[3], condition: { type: 'underCount', min: n(under[1] ?? under[2]) } };
  // 「追加ターン中でなければ、」
  const extra = body.match(/^追加ターン中で(なければ|あれば)、(.+)$/);
  if (extra) return { body: extra[2], condition: extra[1] === 'なければ' ? { type: 'not', condition: { type: 'inExtraTurn' } } : { type: 'inExtraTurn' } };
  // 「これが進化クリーチャーなら、」
  const evo = body.match(/^これが進化クリーチャーなら、(.+)$/);
  if (evo) return { body: evo[1], condition: { type: 'selfIsEvolution' } };
  const notEvo = body.match(/^これが進化クリーチャーでなければ、(.+)$/);
  if (notEvo) return { body: notEvo[1], condition: { type: 'not', condition: { type: 'selfIsEvolution' } } };
  // 「このターンに2つ以上自分のシールドがブレイクされていなければ、」
  const broken = body.match(/^(?:この|その)ターン(?:に|中)?、?(\d+)つ以上(自分|相手)のシールドがブレイクされて(いれば|いなければ)、(.+)$/);
  if (broken) {
    const cond: Condition = { type: 'shieldsBrokenThisTurn', who: broken[2] === '自分' ? 'self' : 'opponent', min: n(broken[1]) };
    return { body: broken[4], condition: broken[3] === 'いなければ' ? { type: 'not', condition: cond } : cond };
  }
  // 「このターン中に自分が呪文を唱え、クリーチャーを召喚していれば、」
  const castSum = body.match(/^(?:その|この)ターン(?:中)?(?:に)?、?(自分|相手)が呪文を唱え、クリーチャーを召喚していれば、(.+)$/);
  if (castSum) {
    const who = castSum[1] === '自分' ? 'self' : 'opponent';
    return { body: castSum[2], condition: { type: 'and', conditions: [{ type: 'castThisTurn', who }, { type: 'summonedThisTurn', who }] } };
  }
  const summoned = body.match(/^(?:その|この)ターン(?:中)?(?:に)?、?(自分|相手)がクリーチャーを召喚していれば、(.+)$/);
  if (summoned) return { body: summoned[2], condition: { type: 'summonedThisTurn', who: summoned[1] === '自分' ? 'self' : 'opponent' } };
  // 「このターンに他のクリーチャーが攻撃していなければ、」「このターンに自分がカードを2枚以上引いていなければ、」
  // 「このターンに自分がクリーチャーではないカードを実行していなければ、」
  const tally =
    body.match(/^(?:この|その)ターン(?:に|中)?、?(?<w>)他のクリーチャーが攻撃して(?<neg>いれば|いなければ)、(?<body>.+)$/) ??
    body.match(/^(?:この|その)ターン(?:中)?(?:に)?、?(?<w>自分|相手)がカードを(?<n>\d+)枚以上引いて(?<neg>いれば|いなければ)、(?<body>.+)$/) ??
    body.match(/^(?:この|その)ターン(?:に|中)?、?(?<w>自分|相手)が、?(?<f>[^、。]*?)カードを(?:実行|使用)して(?<neg>いれば|いなければ)、(?<body>.+)$/);
  if (tally?.groups) {
    const g = tally.groups;
    const filter: CardFilter = {};
    if (g.f !== undefined && !parseMods(g.f, filter)) return { body: null };
    const what = g.f !== undefined ? 'played' : g.n !== undefined ? 'draws' : 'attacks';
    const cond: Condition = { type: 'turnTally', what, who: g.w === '相手' ? 'opponent' : 'self', min: g.n ? n(g.n) : 1, ...(Object.keys(filter).length ? { filter } : {}) };
    return { body: g.body, condition: g.neg === 'いなければ' ? { type: 'not', condition: cond } : cond };
  }
  // 「そのターン自分が呪文を唱えていれば、」
  const cast = body.match(/^(?:その|この)ターン、?(自分|相手)が呪文を唱えていれば、(.+)$/);
  if (cast) return { body: cast[2], condition: { type: 'castThisTurn', who: cast[1] === '自分' ? 'self' : 'opponent' } };
  // 「クリーチャーが6体以上あれば、それらをすべて破壊する」（両方のプレイヤーのクリーチャー）
  const anyC = body.match(/^(?:バトルゾーンに)?クリーチャーが(\d+)体以上(あれば|なければ)、(.+)$/);
  if (anyC) {
    const cond: Condition = { type: 'compare', left: { who: 'any', zone: 'battle' }, op: '>=', right: n(anyC[1]) };
    return { body: anyC[3].replace(/^それらを/, 'クリーチャーを'), condition: anyC[2] === 'なければ' ? { type: 'not', condition: cond } : cond };
  }
  // 「バトルゾーンにエンジェル・コマンドが1体以上あれば、」（どちらのプレイヤーのものでも）
  const anyS = body.match(/^バトルゾーンに([^、。]+?)が(\d+)体以上(あれば|なければ)、(.+)$/);
  if (anyS && !/^(?:自分|相手)の/.test(anyS[1])) {
    const filter: CardFilter = {};
    if (parseSubject(anyS[1], filter)) {
      const cond: Condition = { type: 'compare', left: { who: 'any', zone: 'battle', filter }, op: '>=', right: n(anyS[2]) };
      return { body: anyS[4], condition: anyS[3] === 'なければ' ? { type: 'not', condition: cond } : cond };
    }
  }
  // 「そのターンこのクリーチャーが攻撃していたら、破壊する」（目的語のない動詞はこのクリーチャー）
  const atk = body.match(/^(?:その|この)ターン、?このクリーチャーが攻撃していたら、(.+)$/);
  if (atk) return { body: atk[1].replace(/^(破壊する|手札に戻す|マナゾーンに置く)(。?)$/, 'このクリーチャーを$1$2'), condition: { type: 'attackedThisTurn' } };
  // 「バトルゾーンに自分のフィールドがあれば」
  const fld = body.match(/^(?:バトルゾーンに)?(自分|相手)の(D2)?フィールドが(?:(\d+)つ以上)?(あれば|なければ|ある時)、(.+)$/);
  if (fld) {
    const cond: Condition = { type: 'compare', left: { who: who(fld[1]), zone: 'battle', filter: { cardType: 'field', ...(fld[2] ? { typeLabelIncludes: 'D2' } : {}) } }, op: '>=', right: fld[3] ? n(fld[3]) : 1 };
    return { body: fld[5], condition: fld[4] === 'なければ' ? { type: 'not', condition: cond } : cond };
  }
  let m = body.match(/^(?:バトルゾーンに)?(自分|相手)の(.+?)が(?:(\d+)(?:体|つ)以上)?(あれば|なければ)、(.+)$/);
  if (m && !/^(?:マナゾーン|墓地|手札|山札|シールド)/.test(m[2])) {
    const filter: CardFilter = {};
    // 「他の」はこのカード自身を数えない（エンジンが条件の判定に発生源を渡す）
    if (!parseSubject(m[2], filter)) return { body: null };
    const left: Quantity = { who: who(m[1]), zone: 'battle', ...(Object.keys(filter).length ? { filter } : {}), ...(/エレメント$/.test(m[2]) ? { withPermanents: true } : {}) };
    const cond: Condition = { type: 'compare', left, op: '>=', right: m[3] ? n(m[3]) : 1 };
    return { body: m[5], condition: m[4] === 'なければ' ? { type: 'not', condition: cond } : cond };
  }
  m = body.match(/^(自分|相手)のシールドが(\d+)つ(以下|以上)なら、(.+)$/);
  if (m) return { body: m[4], condition: { type: 'compare', left: { who: who(m[1]), zone: 'shield' }, op: m[3] === '以下' ? '<=' : '>=', right: n(m[2]) } };
  m = body.match(/^(自分|相手)の(マナゾーン|墓地|手札)に(.*?)(カード|クリーチャー|呪文)が(\d+)枚以上(あれば|なければ)、(.+)$/);
  if (m) {
    const filter: CardFilter = m[4] === 'カード' ? {} : { cardType: m[4] === '呪文' ? 'spell' : 'creature' };
    if (!parseMods(m[3], filter)) return { body: null };
    const left: Quantity = { who: who(m[1]), zone: ZONE_WORD[m[2]] as Quantity['zone'], ...(Object.keys(filter).length ? { filter } : {}) };
    const cond: Condition = { type: 'compare', left, op: '>=', right: n(m[5]) };
    return { body: m[7], condition: m[6] === 'なければ' ? { type: 'not', condition: cond } : cond };
  }
  m = body.match(/^(自分|相手)の(マナゾーン|墓地|手札)に(.*?)(カード|クリーチャー|呪文)が(あれば|なければ)、(.+)$/);
  if (m) {
    const filter: CardFilter = m[4] === 'カード' ? {} : { cardType: m[4] === '呪文' ? 'spell' : 'creature' };
    if (!parseMods(m[3], filter)) return { body: null };
    const cond: Condition = { type: 'compare', left: { who: who(m[1]), zone: ZONE_WORD[m[2]] as Quantity['zone'], ...(Object.keys(filter).length ? { filter } : {}) }, op: '>=', right: 1 };
    return { body: m[6], condition: m[5] === 'なければ' ? { type: 'not', condition: cond } : cond };
  }
  // 「自分の墓地にエンジェル・コマンドまたはドラゴンがあれば、」：種族などで数える
  m = body.match(/^(自分|相手)の(マナゾーン|墓地|手札)に([^、。]+?)が(?:(\d+)(?:枚|体)以上)?(あれば|なければ)、(.+)$/);
  if (m) {
    const filter: CardFilter = {};
    if (parseSubject(m[3], filter)) {
      // 墓地・マナ・手札の「クリーチャー」はクリーチャーのカードだけを数える（呪文などは数えない）
      if (m[3].endsWith('クリーチャー') && !filter.cardType) filter.cardType = 'creature';
      const cond: Condition = { type: 'compare', left: { who: who(m[1]), zone: ZONE_WORD[m[2]] as Quantity['zone'], filter }, op: '>=', right: m[4] ? n(m[4]) : 1 };
      return { body: m[6], condition: m[5] === 'なければ' ? { type: 'not', condition: cond } : cond };
    }
  }
  // 「自分の手札が3枚以下なら」「自分のマナゾーンのカードが5枚以下なら」
  m = body.match(/^(自分|相手)の(手札|(?:マナゾーン|墓地)(?:のカード|にカード))が(\d+)枚(以上|以下)(なら|あれば|でなければ)、(.+)$/);
  if (m) {
    const zone = m[2] === '手札' ? 'hand' : m[2].startsWith('マナ') ? 'mana' : 'graveyard';
    const cond: Condition = { type: 'compare', left: { who: who(m[1]), zone }, op: m[4] === '以下' ? '<=' : '>=', right: n(m[3]) };
    return { body: m[6], condition: m[5] === 'でなければ' ? { type: 'not', condition: cond } : cond };
  }
  return (useOfficial && officialCondition(body)) || { body };
}

function parseLine(line: string, options: string[], kind: 'creature' | 'spell' | 'other', out: ParsedAbilities): boolean {
  const t = normalizeText(line);
  const opts = options.map(normalizeText);
  if (kind === 'other') return false;
  const sub = (): ParsedAbilities => ({ keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] });
  const clean = (p: ParsedAbilities) => p.abilities.length > 0 && !p.statics.length && !p.replacements.length && !JSON.stringify(p.abilities).includes('"type":"manual"');
  // 禁断スター進化：進化元を必要としないスター進化。コロンの後は通常の能力
  const forbiddenStar = kind === 'creature' ? t.match(/^禁断スター進化[:：](.+)$/) : null;
  if (forbiddenStar) {
    const tmp = sub();
    if (!parseLine(forbiddenStar[1], options, kind, tmp) || !clean(tmp)) return false;
    out.evolveSpec = { zones: [], count: 0, optional: true };
    out.replacements.push({ event: 'leaveBattle', subject: 'self', instead: 'shedTop' });
    out.abilities.push(...tmp.abilities);
    return true;
  }
  // 「このクリーチャーに含まれるカードが6枚になった時」（自身を含む）・「このクリーチャーの下に8枚目のカードが置かれた時」
  const reach = kind === 'creature' ? t.match(/^このクリーチャー(?:に含まれるカードが(\d+)枚になった時|の下に(\d+)枚目のカードが置かれた時)、(.+)$/) : null;
  if (reach) {
    const tmp = sub();
    if (!parseLine(`このクリーチャーが出た時、${reach[3]}`, options, kind, tmp) || !clean(tmp)) return false;
    const underReach = reach[1] ? n(reach[1]) - 1 : n(reach[2]);
    out.abilities.push(...tmp.abilities.map((a) => ({ ...a, when: 'onUnderReach' as const, underReach })));
    return true;
  }
  // 「〜時または自分のターンのはじめに、〜」：同じ本文の能力2つにする
  const orStart = t.match(/^(.+?時)、?または、?((?:自分|相手)のターンのはじめに)、(.+)$/);
  if (orStart) {
    const tmp = sub();
    if (parseLine(`${orStart[1]}、${orStart[3]}`, options, kind, tmp) && parseLine(`${orStart[2]}、${orStart[3]}`, options, kind, tmp) && tmp.abilities.length >= 2 && clean(tmp)) {
      out.abilities.push(...tmp.abilities);
      return true;
    }
  }
  // 超次元ゾーンにある間の誘発：「自分のサイキック・クリーチャーが出た時、または覚醒した時、このクリーチャーを自分の超次元ゾーンから出してもよい」
  const fromHyper = kind === 'creature' ? t.match(/^自分の(サイキック・)?クリーチャーが(?:バトルゾーンに)?出た時(、?または覚醒した時)?、このクリーチャーを(?:自分の)?超次元ゾーンから(?:バトルゾーンに)?出してもよい。?$/) : null;
  if (fromHyper) {
    (out.handTriggers ??= []).push({ when: 'ownSummon', zones: ['hyperspatial'], filter: { cardType: 'creature', ...(fromHyper[1] ? { typeLabelIncludes: 'サイキック' } : {}) }, ...(fromHyper[2] ? { orAwaken: true } : {}) });
    return true;
  }
  // デッキを組む時のきまり（デッキの枚数の制限はデッキのルールで処理する）。ゲーム中の効果はない
  if (/^(?:このカード|《[^》]+》)は、?(?:4枚より多くデッキに入れることができる|デッキに何枚入れてもよい|\d+枚より多く超GRに入れることができる)。?$/.test(t)) return true;
  // バラエティ・ブレイカー：コストが異なる自分のクリーチャーの数だけシールドをブレイクする
  if (kind === 'creature' && /^(?:バラエティ・ブレイカー|このクリーチャーは、?コストが異なる自分のクリーチャーの数、?シールドをブレイクする)。?$/.test(t)) {
    out.keywords.breaker = 0;
    out.statics.push({ type: 'breakerBonus', amount: 1, perCount: { who: 'self', zone: 'battle', distinctCost: true }, unit: 1 });
    return true;
  }
  // 「このクリーチャーが出たターン、各ブレイクの前に、相手のクリーチャーを1体破壊する」：誘発に「出たターンだけ」の条件を付ける
  // 「このクリーチャーが出たターンに攻撃する時、〜」も同じ
  const turnTrig = t.match(/^このクリーチャーが(?:バトルゾーンに)?出たターン(?:、(各ブレイクの前に、.+)|に(攻撃する時、.+))$/);
  if (turnTrig && kind === 'creature') {
    const tmp: ParsedAbilities = { keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] };
    if (!parseLine(turnTrig[1] ?? `このクリーチャーが${turnTrig[2]}`, options, kind, tmp) || tmp.abilities.some((a) => a.effects.some((e) => e.type === 'manual'))) return false;
    for (const ab of tmp.abilities) out.abilities.push({ ...ab, condition: ab.condition ? { type: 'and', conditions: [{ type: 'selfEnteredThisTurn' }, ab.condition] } : { type: 'selfEnteredThisTurn' } });
    return true;
  }
  // 「相手のクリーチャーがバトルゾーンに出た時、または相手が呪文を唱えた時、〜」：主語の違う2つの誘発は、同じ本文の能力2つにする
  const orTrig = t.match(/^((?:自分|相手|このクリーチャー)[^、。]*?時)、または((?:自分|相手)[^、。]*?時)、(.+)$/);
  if (orTrig) {
    const tmp: ParsedAbilities = { keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] };
    const ok = parseLine(`${orTrig[1]}、${orTrig[3]}`, options, kind, tmp) && parseLine(`${orTrig[2]}、${orTrig[3]}`, options, kind, tmp);
    if (ok && tmp.abilities.length >= 2 && !tmp.statics.length && !tmp.replacements.length && !tmp.abilities.some((a) => a.effects.some((e) => e.type === 'manual'))) {
      out.abilities.push(...tmp.abilities);
      return true;
    }
  }
  // 「相手のターンのはじめに、相手は自身のマナゾーンのカードを3枚までしかアンタップできない」：誘発ではなく常在効果
  if (/^(?:相手|自分)のターンのはじめに、(?:相手|自分)は、?(?:自身の)?マナゾーンのカードを\d+枚(?:まで)?しかアンタップできない。?$/.test(t)) {
    const st = parseStatic(t.replace(/。$/, ''));
    if (st) {
      out.statics.push(...st);
      return true;
    }
  }
  // 「このクリーチャーをタップして出してもよい」：出た時に、タップするかを選ぶ
  if (/^このクリーチャーを、?タップして(?:バトルゾーンに)?出してもよい。?$/.test(t) && kind === 'creature') {
    out.abilities.push({ when: 'onSummon', optional: true, effects: [{ type: 'selfAction', action: 'tap' }] });
    return true;
  }
  // 「このクリーチャーが破壊された時、自分の墓地から手札に戻す」：目的語のない文はこのクリーチャー
  const bare = t.match(/^(このクリーチャーが(?:破壊された|離れた)時、)((?:自分の)?墓地から手札に戻(?:す|してもよい)。?)$/);
  if (bare && kind === 'creature') return parseLine(`${bare[1]}このクリーチャーを${bare[2].replace(/^(?!自分の)/, '自分の')}`, options, kind, out);
  // クルー・ブレイカー：「このクリーチャーは、自分の他のハンター1体につき、シールドをさらにもう1枚ブレイクする」
  const crew = t.match(/^このクリーチャーは、?(.+?につき)、?シールドをさらに(?:もう)?(\d+)(?:枚|つ)ブレイクする。?$/);
  if (crew && kind === 'creature') {
    const p = parsePer(crew[1]);
    if (!p) return false;
    out.statics.push({ type: 'breakerBonus', amount: n(crew[2]), perCount: p.per, unit: p.unit });
    return true;
  }
  // G・ブレイカー：「このクリーチャーは、相手のシールドをすべてブレイクし、その攻撃の後、自分のシールドをすべてブレイクする」
  if (/^このクリーチャーは、?相手のシールドをすべてブレイクし、その攻撃の後、自分のシールドをすべてブレイクする。?$/.test(t) && kind === 'creature') {
    out.keywords.breaker = 99;
    out.abilities.push({ when: 'onAttackEnd', effects: [{ type: 'breakShields', count: 99, self: true }] });
    return true;
  }
  // 「このクロスギアが出た時、またはこれをクロスしたクリーチャーが攻撃する時、〜」：2つの誘発に分けて読む
  const both = t.match(/^この(?:クロスギア|ドラグハート)が(?:バトルゾーンに)?出た時、?または、?これを(装備|クロス)したクリーチャーが(.+?時)、(.+)$/);
  if (both && kind === 'creature') {
    const tmp: ParsedAbilities = { keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] };
    if (!parseLine(`このクリーチャーが出た時、${both[3]}`, options, kind, tmp)) return false;
    if (!parseLine(`これを${both[1]}したクリーチャーが${both[2]}、${both[3]}`, options, kind, tmp)) return false;
    out.abilities.push(...tmp.abilities);
    out.statics.push(...tmp.statics);
    return !tmp.replacements.length;
  }
  // 「このクリーチャーが、進化して出た時、またはタップした時／進化元になる時、〜」：出た時は進化クリーチャーの時だけ
  const evoOrTap = t.match(/^このクリーチャーが、?進化して(?:バトルゾーンに)?出た時、?または、?(タップした時|進化元になる時)、(.+)$/);
  if (evoOrTap && kind === 'creature') {
    const tmp: ParsedAbilities = { keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] };
    if (!parseLine(`このクリーチャーが出た時、${evoOrTap[2]}`, options, kind, tmp) || tmp.abilities.length !== 1 || JSON.stringify(tmp.abilities).includes('"type":"manual"')) return false;
    const ab = tmp.abilities[0];
    const evo: Condition = { type: 'selfIsEvolution' };
    out.abilities.push({ ...ab, condition: ab.condition ? { type: 'and', conditions: [evo, ab.condition] } : evo }, { ...ab, when: evoOrTap[1] === 'タップした時' ? 'onTap' : 'onEvolved' });
    return true;
  }
  // 「自分の墓地にカードが7枚以上あれば、このクリーチャーの召喚コストを7少なくする。さらに、自分の墓地から召喚してもよい」
  const costAndFrom = t.match(/^(.+?(?:以上あれば|以下なら|以上なら))、このクリーチャーの召喚コストを(\d+)少なくする。さらに、(?:自分の)?(墓地|マナゾーン)から召喚してもよい。?$/);
  if (costAndFrom && kind === 'creature') {
    const c = splitCondition(`${costAndFrom[1]}、x`);
    if (!c.condition || c.body !== 'x') return false;
    out.condCost = { amount: n(costAndFrom[2]), condition: c.condition };
    out.summonFrom = { zones: [...(out.summonFrom?.zones ?? []), costAndFrom[3] === '墓地' ? 'graveyard' : 'mana'], condition: c.condition };
    return true;
  }
  // 「自分の他の自然のクリーチャー1体につき、このクリーチャーは「パワーアタッカー+4000」を得、シールドをさらに1枚ブレイクする」
  const perPA = t.match(/^(?:バトルゾーンにある)?自分の他の(.*?)クリーチャー1体につき、このクリーチャーは「パワーアタッカー\+(\d+)」を得、シールドをさらに(\d+)(?:枚|つ)ブレイクする。?$/);
  if (perPA && kind === 'creature') {
    const filter: CardFilter = { excludeSelf: true };
    if (!parseMods(perPA[1], filter)) return false;
    const per: Quantity = { who: 'self', zone: 'battle', filter };
    out.statics.push({ type: 'powerMod', amount: n(perPA[2]), appliesTo: { owner: 'self', onlySelf: true }, attackingOnly: true, perCount: per });
    out.statics.push({ type: 'breakerBonus', amount: n(perPA[3]), perCount: per, unit: 1 });
    return true;
  }
  // 「攻撃中、このクリーチャーのパワーを、自分の墓地にある火のカード1枚につき+1000する」
  const atkPer = t.match(/^(?:攻撃中|このクリーチャーの攻撃中)、このクリーチャーのパワーを、?(.+?につき)\+(\d+)する。?$/);
  if (atkPer && kind === 'creature') {
    const p = parsePer(atkPer[1]);
    if (!p || p.unit !== 1) return false;
    out.statics.push({ type: 'powerMod', amount: n(atkPer[2]), appliesTo: { owner: 'self', onlySelf: true }, attackingOnly: true, perCount: p.per });
    return true;
  }
  // 「自分のシールドゾーンから手札に加えるドラゴンすべてに「S・トリガー」を与える」
  const stGrant = t.match(/^自分のシールドゾーンから手札に加える(.+?)(?:すべて)?に「S・トリガー」を与える。?$/);
  if (stGrant && !/^この/.test(stGrant[1])) {
    const filter: CardFilter = {};
    if (!parseSubject(stGrant[1], filter)) return false;
    out.statics.push({ type: 'shieldTriggerGrant', filter });
    return true;
  }
  // 「このクリーチャーがリンクしていれば、シールドをさらに1枚ブレイクする」
  const linkedBreak = t.match(/^このクリーチャーが(?:G・)?リンクしていれば、(?:このクリーチャーは)?シールドをさらに(?:もう)?(\d+)(?:枚|つ)ブレイクする。?$/);
  if (linkedBreak && kind === 'creature') {
    out.statics.push({ type: 'grantKeyword', keywords: { extraBreak: n(linkedBreak[1]) }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'godLinked' } });
    return true;
  }
  if (/^このクリーチャーがリンクしていれば、相手のクリーチャーはこのクリーチャーを可能なら攻撃する。?$/.test(t) && kind === 'creature') {
    out.statics.push({ type: 'grantKeyword', keywords: { attackLure: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'godLinked' } });
    return true;
  }
  const crossLess = t.match(/^このクリーチャーにクロスギアをクロスする時、支払うコストは(\d+)少なくなる(?:。ただし、?コストは1より少なくならない)?。?$/);
  if (crossLess && kind === 'creature') {
    out.statics.push({ type: 'crossDiscount', on: 'target', amount: n(crossLess[1]) });
    return true;
  }
  // 「クリーチャーが攻撃する時、そのクリーチャーは可能であればクリーチャーを攻撃する」：すべてのクリーチャー
  if (/^クリーチャーが攻撃する時、そのクリーチャーは可能(?:であれば|なら)クリーチャーを攻撃する。?$/.test(t) && kind === 'creature') {
    out.statics.push({ type: 'grantKeyword', keywords: { attackCreaturesIfAble: true }, appliesTo: { owner: 'any' } });
    return true;
  }
  // 「このクリーチャーの攻撃中、相手はクリーチャーを出せない」
  const atkLock = t.match(/^このクリーチャーの攻撃中、(相手|自分)は(.*?)クリーチャーを(?:バトルゾーンに)?出せない。?$/);
  if (atkLock && kind === 'creature') {
    const filter: CardFilter = { cardType: 'creature' };
    if (!parseMods(atkLock[2], filter)) return false;
    out.statics.push({ type: 'cannotEnter', who: atkLock[1] === '相手' ? 'opponent' : 'self', filter, condition: { type: 'selfAttacking' } });
    return true;
  }
  // 「自分のスノーフェアリー・カードをマナゾーンに置いた時、それをアンタップする」
  const manaUp = t.match(/^自分の(.*?)カードをマナゾーンに置いた時、(?:それを)?アンタップする。?$/);
  if (manaUp && kind === 'creature') {
    const filter: CardFilter = {};
    if (!parseMods(manaUp[1], filter)) return false;
    out.statics.push({ type: 'manaEntersUntapped', ...(Object.keys(filter).length ? { filter } : {}) });
    return true;
  }
  // 「相手のクリーチャーが召喚以外の方法で出る時、かわりに墓地に置く」
  if (/^相手のクリーチャーが召喚以外の方法で(?:バトルゾーンに)?出る時、(?:相手は)?かわりに(?:そのクリーチャーを)?(?:持ち主の)?墓地に置く。?$/.test(t) && kind === 'creature') {
    out.statics.push({ type: 'nonSummonEntryToGrave', who: 'opponent' });
    return true;
  }
  // 「自分のターンのはじめに、〜あれば、このクリーチャーを自分の墓地から出してもよい」：墓地にある間の誘発
  const graveStart = t.match(/^自分のターンのはじめに、(?:(.+)、)?このクリーチャーを(?:自分の)?墓地から(?:バトルゾーンに)?出してもよい。?$/);
  if (graveStart && kind === 'creature') {
    let condition: Condition | undefined;
    if (graveStart[1]) {
      const c = splitCondition(`${graveStart[1]}、x`);
      if (!c.condition || c.body !== 'x') return false;
      condition = c.condition;
    }
    (out.handTriggers ??= []).push({ when: 'ownTurnStart', zones: ['graveyard'], ...(condition ? { condition } : {}) });
    return true;
  }
  // 「自分のコマンドまたはドラゴンが出た時、このクリーチャーを自分の手札から出してもよい」：手札にある間の誘発
  const hs = t.match(/^自分の(.+?)が(?:バトルゾーンに)?出た時、このクリーチャーを自分の手札から(?:バトルゾーンに)?出してもよい。?$/);
  if (hs && kind === 'creature') {
    const filter: CardFilter = {};
    if (!parseSubject(hs[1], filter)) return false;
    (out.handTriggers ??= []).push({ when: 'ownSummon', ...(Object.keys(filter).length ? { filter } : {}) });
    return true;
  }
  // コマンド・デバイス：「これをクロスしたクリーチャーと同じ種族のクリーチャーが攻撃する時、〜」：クロスギアから見た他のクリーチャーの攻撃
  const kinAtk = t.match(/^これを(?:クロス|装備)したクリーチャーと同じ種族のクリーチャーが攻撃する時、(.+)$/);
  if (kinAtk && kind === 'creature') {
    const tmp: ParsedAbilities = { keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] };
    if (!parseLine(`このクリーチャーが攻撃する時、${kinAtk[1]}`, options, kind, tmp)) return false;
    const ab = tmp.abilities;
    if (ab.length !== 1 || ab[0].when !== 'onAttack' || JSON.stringify(ab[0].effects).includes('"type":"manual"') || tmp.statics.length || tmp.replacements.length) return false;
    out.abilities.push({ ...ab[0], when: 'onOtherAttack', who: 'any', filter: { cardType: 'creature', sameRaceAsEquipped: true } });
    return true;
  }
  // 《大偽我罪 ド・ラグオンザーク》「これを付けたクリーチャーの攻撃の終わりに、そのクリーチャーに付いているオーラ1つにつき、〜」
  //（normalizeText で「〜の攻撃の終わりに」は「〜が攻撃を終えた時」になっている）
  const hostEnd = t.match(/^これを付けたクリーチャーが攻撃を終えた時、そのクリーチャーに付いているオーラ1つにつき、(.+?)。?$/);
  if (hostEnd && kind === 'creature') {
    const g = parseBody(hostEnd[1], []);
    if (!g || g.some((x) => x.optional) || g.some((x) => x.effects.some((e) => e.type === 'manual'))) return false;
    out.abilities.push({ when: 'onAttackEnd', viaEquip: true, effects: [{ type: 'repeat', per: 'hostAuras', unit: 1, effects: g.flatMap((x) => x.effects) }] });
    return true;
  }
  // 「これを装備したクリーチャーに〜／が〜時、〜」（ドラグハート・ウエポン）：「このクリーチャー」の文として読み、装備先にかかる形にする
  const eq = t.match(/^これを(?:装備|クロス|付け)したクリーチャー(?!と同じ種族)(.+)$/) ?? t.match(/^これを付けたクリーチャー(?!と同じ種族)(.+)$/);
  if (eq && kind === 'creature') {
    const tmp: ParsedAbilities = { keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] };
    const asSelf = `このクリーチャー${eq[1]}`;
    if (!applyKeywordLine(asSelf, tmp.keywords) && !parseLine(asSelf, options, kind, tmp)) return false;
    const selfRef = (e: EffectDef): boolean => e.type === 'selfAction' || (('target' in e) && e.target === 'self') || e.type === 'manual';
    // 置換効果は「このクリーチャーが〜時、かわりに〜」の形だけ、装備先にかかる置換にする（「かわりにこのクリーチャーを破壊する」などは読まない）
    if (tmp.replacements.some((r) => r.subject !== 'self' || r.instead === 'destroySelf' || r.instead === 'stay') || tmp.abilities.some((a) => a.effects.some(selfRef))) return false;
    if (tmp.statics.some((st) => !('appliesTo' in st) || !st.appliesTo?.onlySelf)) return false;
    for (const r of tmp.replacements) out.replacements.push({ ...r, subject: 'equipped' });
    const appliesTo: Applies = { owner: 'self', equipped: true };
    if (Object.keys(tmp.keywords).length) out.statics.push({ type: 'grantKeyword', keywords: tmp.keywords, appliesTo });
    for (const st of tmp.statics) out.statics.push({ ...st, appliesTo } as StaticAbility);
    for (const ab of tmp.abilities) out.abilities.push({ ...ab, viaEquip: true });
    return true;
  }
  // クロスギアのルールの文（エンジンが処理する）
  if (/^クロスギア[:：]このカードをバトルゾーンに置く。クリーチャーにクロスするには、このカードのコストをもう一度支払う。/.test(t)) return true;
  // シンカライズ：このタマシードがクリーチャーであるかのように、この上に進化クリーチャーを置いてもよい
  if (/^シンカライズ(?:[:：].*)?$/.test(t)) {
    out.keywords.shinkarize = true;
    return true;
  }
  // スマッシュ・バースト：攻撃する時、このカードの呪文側を、バトルゾーンに置いたままコストを支払わずに唱えてもよい
  if (/^スマッシュ・バースト。?$/.test(t) && kind === 'creature') {
    out.abilities.push({ when: 'onAttack', optional: true, effects: [{ type: 'castOwnTwin' }] });
    return true;
  }
  if (/^自分のクリーチャーは、?相手のカードによる攻撃できない効果を無視して攻撃できる。?$/.test(t)) {
    out.statics.push({ type: 'ignoreAttackLocks', appliesTo: { owner: 'self' } });
    return true;
  }
  if (/^このクリーチャーが相手のクリーチャーとバトルする時、かわりにそれを深淵送りにする。?$/.test(t) && kind === 'creature') {
    out.keywords.battleToAbyss = true;
    return true;
  }
  if (/^自分の墓地にカードが(\d+)枚以上なければ、バトルゾーンにあるこのタマシードはクリーチャーとして扱わない。?$/.test(t) && kind === 'creature') {
    out.creatureIf = { graveyard: n(t.match(/(\d+)枚以上/)![1]) };
    return true;
  }
  const civilSt = t.match(/^(?:シビルカウント\d+[:：])?この呪文が自分のシールドゾーンにあり、自分の(光|水|闇|火|自然)のクリーチャーまたは\1のタマシードが合計(\d+)つ以上あれば、この呪文に「S・トリガー」を与える。?$/);
  if (civilSt && kind === 'spell') {
    out.shieldTriggerIf = { type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true, filter: { civilization: CIV[civilSt[1]], anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } }, op: '>=', right: n(civilSt[2]) };
    return true;
  }
  // ステイ・バースト：このクリーチャーをタップし手札を1枚捨てて、呪文側をバトルゾーンに置いたまま唱える
  if (/^ステイ・バースト。?$/.test(t) && kind === 'creature') {
    (out.altPlays ??= []).push({
      name: 'ステイ・バースト',
      from: 'battle',
      twin: true,
      cost: 0,
      condition: { type: 'and', conditions: [{ type: 'not', condition: { type: 'selfTapped' } }, { type: 'compare', left: { who: 'self', zone: 'hand' }, op: '>=', right: 1 }] },
      payFirst: [{ type: 'selfAction', action: 'tap' }, { type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }],
    });
    return true;
  }
  if (/^マナゾーンのカードをタップせずに、誰かがクリーチャーまたはクロスギアをバトルゾーンに出した時または呪文を唱えた時、そのプレイヤーは(?:自分)?自身のクリーチャーを1体選んで破壊する。?$/.test(t)) {
    const effects: EffectDef[] = [{ type: 'ownerSacrifice' }];
    const filter: CardFilter = { anyOf: [{ cardType: 'creature' }, { typeLabelIncludes: 'クロスギア' }] };
    out.abilities.push(
      { when: 'onOtherSummon', who: 'any', freeEntryOnly: true, elements: true, filter, effects },
      { when: 'onSummon', condition: { type: 'subjectEnteredFree' }, effects },
      { when: 'onSpellCast', who: 'any', freeEntryOnly: true, effects },
    );
    return true;
  }
  // タマシード/クリーチャー：「自分の自然のクリーチャーまたは自然のタマシードが合計4つ以上なければ、バトルゾーンにあるこのタマシードはクリーチャーとして扱わない」
  const tc = t.match(/^自分の(光|水|闇|火|自然)のクリーチャーまたは(光|水|闇|火|自然)のタマシードが合計(\d+)つ以上なければ、バトルゾーンにあるこのタマシードはクリーチャーとして扱わない。?$/);
  if (tc && tc[1] === tc[2] && kind === 'creature') {
    out.creatureIf = { civilization: CIV[tc[1]], min: n(tc[3]) };
    return true;
  }
  const neoCost = t.match(/^NEO進化クリーチャーとして召喚するなら、このクリーチャーの召喚コストを(\d+)少なくする。?$/);
  if (neoCost && kind === 'creature') {
    out.neoCostReduce = n(neoCost[1]);
    return true;
  }
  // 手札にある間の誘発：「相手のターンの終わりに、そのターン、クリーチャーが3体以上出ていれば、この呪文をコストを支払わずに唱えてもよい」
  // ニンジャ・ストライクN／ウラ・ニンジャ・ストライクN（文明）：相手のクリーチャーが攻撃またはブロックした時、マナがN枚以上あれば召喚してもよい。ターンの終わりに山札の下へ
  const ninja = t.match(/^(ウラ・)?ニンジャ・ストライク(\d+)。?$/);
  if (ninja && kind === 'creature') {
    const conds: Condition[] = [{ type: 'compare', left: { who: 'self', zone: 'mana' }, op: '>=', right: n(ninja[2]) }];
    if (ninja[1]) {
      const civs = line.normalize('NFKC').match(/ウラ・ニンジャ・ストライク\s*\d+\s*\(([^()]+)\)/);
      if (!civs) return false;
      for (const c of civs[1].split(/[/／]/)) {
        if (!CIV[c.trim()]) return false;
        conds.push({ type: 'compare', left: { who: 'self', zone: 'mana', filter: { civilization: CIV[c.trim()] } }, op: '>=', right: 1 });
      }
    }
    (out.handTriggers ??= []).push({ when: 'opponentAttackOrBlock', condition: conds.length > 1 ? { type: 'and', conditions: conds } : conds[0], endOfTurn: 'deckBottom', oncePerAttack: true });
    return true;
  }
  // ニンジャ・チェンジN：相手のクリーチャーが攻撃またはブロックした時、この攻撃中に「ニンジャ」能力を使っていなければ、
  // 手札にあるこのクリーチャーと、自分のコストN以上の（補足説明の種族の）クリーチャー1体を入れ替えてもよい
  const nChange = t.match(/^ニンジャ・チェンジ(\d+)。?$/);
  if (nChange && kind === 'creature') {
    const rem = line.normalize('NFKC').replace(/\s/g, '').match(/自分のコスト(\d+)以上で(.+?)のクリーチャー1体を入れ替えてもよい/);
    const filter: CardFilter = { cardType: 'creature', minCost: n(nChange[1]) };
    if (rem) {
      if (n(rem[1]) !== n(nChange[1])) return false;
      setRaces(filter, rem[2]);
    }
    (out.handTriggers ??= []).push({ when: 'opponentAttackOrBlock', oncePerAttack: true, ninjaChange: filter });
    return true;
  }
  // 《幽忍 ハンゾウ》「自分のターンのはじめに、[dd02]支払って、手札にあるこのカードを捨ててもよい。そうしたら、〜」：手札にある間の誘発
  const payDiscard = t.match(/^自分のターンのはじめに、\[([a-z]+)(\d+)\]支払って、手札にあるこのカードを捨ててもよい。そうしたら、(.+?)。?$/);
  if (payDiscard) {
    const g = parseBody(payDiscard[3], []);
    if (!g || g.some((x) => x.optional) || g.some((x) => x.effects.some((e) => e.type === 'manual'))) return false;
    const mark = parseMark(payDiscard[1], payDiscard[2]);
    const pay = { amount: mark.cost, ...(mark.civilizations.length ? { civs: mark.civilizations } : {}) };
    (out.handTriggers ??= []).push({
      when: 'ownTurnStart',
      cutIn: '',
      payMana: pay,
      effects: [{ type: 'payMana', ...pay }, { type: 'selfAction', action: 'graveyard' }, ...g.flatMap((x) => x.effects)],
    });
    return true;
  }
  // 革命0トリガー：「クリーチャーが自分を攻撃する時、自分のシールドが1枚もなければ、このクリーチャーを手札から見せてもよい。そうしたら、〜」
  // 手札から見せて、このカードの効果を使う（効果の source は手札にあるこのカード）
  const rev0 = t.match(/^革命0トリガー[―ー—\-－:：]?クリーチャーが自分を攻撃する時、(?:(.+?)、)?この(?:クリーチャー|カード)を(?:自分の)?手札から(?:相手に)?(?:見せて|表向きにして)もよい。そうしたら、(.+?)。?$/);
  if (rev0) {
    let condition: Condition | undefined;
    if (rev0[1]) {
      const c = splitCondition(`${rev0[1]}、x`);
      if (!c.condition || c.body !== 'x') return false;
      condition = c.condition;
    }
    const g = parseBody(rev0[2], []);
    if (!g || g.some((x) => x.optional) || g.some((x) => x.effects.some((e) => e.type === 'manual'))) return false;
    (out.handTriggers ??= []).push({ when: 'attackedPlayer', ...(condition ? { condition } : {}), effects: g.flatMap((x) => x.effects) });
    return true;
  }
  // 逆転撃{N}：「クリーチャーが自分を攻撃する時、その攻撃中にまだ「逆転撃」を使っていなければ、この呪文を自分の手札からコストを支払わずに唱えてもよい。
  // そうしたら、次の自分のターンのはじめに{N}を支払う。支払えなければ、自分はゲームに負ける」
  const rev = t.match(
    /^([^:：{[]+?)(?:[{[][a-z]*(\d+)[}\]]|\d+)?[:：]クリーチャーが(自分|相手)を攻撃する時、(?:その攻撃中に(?:まだ)?「([^」]+)」を使っていなければ、)?この(?:呪文|クリーチャー|カード|タマシード)を自分の手札からコストを支払わずに(?:唱え|召喚し|使っ|実行し)てもよい(?:。そうしたら、次の自分のターンのはじめに[{[][a-z]*(\d+)[}\]]を支払う。支払えなければ、自分はゲームに負ける)?。?$/,
  );
  if (rev && rev[3] === '自分') {
    (out.handTriggers ??= []).push({ when: 'attackedPlayer', ...(rev[4] ? { onceKey: rev[4] } : {}), ...(rev[5] ? { debt: n(rev[5]) } : {}) });
    return true;
  }
  // 鬼エンドなど：「クリーチャーが攻撃する時、〜あれば、このタマシードを自分の手札からコストを支払わずに実行してもよい」
  const atkHand = t.match(/^クリーチャーが攻撃する時、(?:(.+)、)?この(?:タマシード|クリーチャー|呪文|カード)を自分の手札からコストを支払わずに(?:実行し|召喚し|唱え|使っ)てもよい。?$/);
  if (atkHand) {
    let condition: Condition | undefined;
    if (atkHand[1]) {
      const c = splitCondition(`${atkHand[1]}、x`);
      if (!c.condition || c.body !== 'x') return false;
      condition = c.condition;
    }
    (out.handTriggers ??= []).push({ when: 'anyAttack', ...(condition ? { condition } : {}) });
    return true;
  }
  // 「自分のクリーチャーが攻撃する時、このクリーチャーが自分の手札にあり、その攻撃がこのターンN度目のクリーチャーによる攻撃で、
  // このターン自分の《名》をバトルゾーンに出していなければ、攻撃の後、このクリーチャーをバトルゾーンに出してもよい」
  const afterAtk = t.match(/^自分の(.+?)が攻撃する時、このクリーチャーが自分の手札にあり、その攻撃がこのターン(\d+)度目のクリーチャーによる攻撃で(?:、(.+?)(?:出して)?いなければ)?、攻撃の後、このクリーチャーをバトルゾーンに出してもよい。?$/);
  if (afterAtk && kind === 'creature') {
    const filter: CardFilter = {};
    if (!parseSubject(afterAtk[1], filter)) return false;
    const conds: Condition[] = [{ type: 'nthAttackThisTurn', n: n(afterAtk[2]) }];
    if (afterAtk[3]) {
      const nm = afterAtk[3].match(/^このターン自分の《(.+?)》をバトルゾーンに$/);
      if (!nm) return false;
      conds.push({ type: 'not', condition: { type: 'enteredNamedThisTurn', who: 'self', name: nm[1] } });
    }
    (out.handTriggers ??= []).push({ when: 'ownAttack', ...(Object.keys(filter).length ? { filter } : {}), afterAttack: true, condition: conds.length === 1 ? conds[0] : { type: 'and', conditions: conds } });
    return true;
  }
  // アタック・チャンスR：自分の〜が攻撃する時、この呪文を手札または墓地からコストを支払わずに唱えてもよい。唱えた後は山札の下へ
  const acr = t.match(/^アタック・チャンスR[:：](.+?)。?$/);
  if (acr && kind === 'spell') {
    const filter = parseSwapCondition(acr[1]);
    if (!filter) return false;
    (out.handTriggers ??= []).push({ when: 'ownAttack', filter, zones: ['hand', 'graveyard'], spellAfter: 'deckBottom' });
    return true;
  }
  // アタック・チャンス-ドラゴン・ゾンビ（自分のドラゴン・ゾンビが攻撃する時、この呪文をコストを支払わずに唱えてもよい）：手札から唱える呪文（補足説明の種族を読む）
  // （補足説明は normalizeText で外れているので、残った種族名だけを読む）
  const acSpell = t.match(/^アタック・チャンス[-－]\s*([^（(]+?)\s*$/);
  if (acSpell && kind === 'spell') {
    const race = acSpell[1];
    const named = race.match(/^名前に《([^》]+)》(?:とある|を持つ)クリーチャー$/);
    (out.handTriggers ??= []).push({ when: 'ownAttack', filter: { ...(named ? { nameIncludes: named[1] } : { race }), cardType: 'creature' } });
    return true;
  }
  // マスターG・G・G：「自分の手札がこのカードだけなら、この呪文をコストを支払わずに唱えてもよい」
  if (/^自分の手札がこのカードだけなら、この(?:呪文|クリーチャー|カード)をコストを支払わずに(?:唱え|召喚し|使っ|実行し)てもよい。?$/.test(t)) {
    out.gZero = { type: 'compare', left: { who: 'self', zone: 'hand' }, op: '<=', right: 1 };
    return true;
  }
  // 「各ターンの終わりに、〜があれば、このクリーチャーをコストを支払わずに召喚してもよい」（リベンジ・チャンス・侵略ZERO）
  const htLine = t.replace(/^侵略ZERO[:：]/, '').replace(/このクリーチャーを自分の手札から(?:バトルゾーンに)?出してもよい/, 'このクリーチャーをコストを支払わずに召喚してもよい');
  const ht = htLine.match(/^(相手|自分|各)のターンの終わりに、(?:(.+)、)?この(?:呪文|クリーチャー|カード)を(?:自分の手札から)?コストを支払わずに(?:唱え|召喚し|使っ|実行し)てもよい。?$/) ?? htLine.match(/^(各)ターンの終わりに、(?:(.+)、)?この(?:呪文|クリーチャー|カード)を(?:自分の手札から)?コストを支払わずに(?:唱え|召喚し|使っ|実行し)てもよい。?$/);
  if (ht) {
    let condition: Condition | undefined;
    if (ht[2]) {
      const c = splitCondition(`${ht[2]}、x`);
      if (!c.condition || c.body !== 'x') return false;
      condition = c.condition;
    }
    (out.handTriggers ??= []).push({ when: ht[1] === '相手' ? 'opponentTurnEnd' : ht[1] === '自分' ? 'ownTurnEnd' : 'anyTurnEnd', ...(condition ? { condition } : {}), ...(/^侵略ZERO/.test(t) ? { invasionZero: true } : {}) });
    return true;
  }
  // 「自分のエグザイル・クリーチャーが破壊された時、このクリーチャーを自分の手札からバトルゾーンに出してもよい」（ドロン・ゴーの仲間）
  const hd = t.match(/^自分の(.+?)が破壊された時、このクリーチャーを自分の手札から(?:バトルゾーンに)?出してもよい。?$/);
  if (hd && kind === 'creature') {
    const filter: CardFilter = {};
    if (!parseSubject(hd[1], filter)) return false;
    (out.handTriggers ??= []).push({ when: 'ownDestroyed', ...(Object.keys(filter).length ? { filter } : {}) });
    return true;
  }
  // 鬼タイム：「自分と相手のシールドの数が合計6つ以下なら、真上の能力を無視する」＝直前の能力は、合計が7つ以上の時だけ働く
  const oniIgnore = t.match(/^鬼タイム[:：]自分と相手のシールド(?:の数)?が合計(\d+)つ以下なら、真上の(?:▪️)?能力を無視する。?$/);
  if (oniIgnore && out.abilities.length) {
    const last = out.abilities[out.abilities.length - 1];
    const active: Condition = { type: 'not', condition: { type: 'compare', left: { who: 'any', zone: 'shield' }, op: '<=', right: n(oniIgnore[1]) } };
    last.condition = last.condition ? { type: 'and', conditions: [last.condition, active] } : active;
    return true;
  }
  // ムゲンクライムN：「自分のクリーチャーをN体タップし、[wd02]支払って、このクリーチャーを自分の手札または墓地から召喚してもよい」
  const mugen = t.match(/^ムゲンクライム(\d+)。?$/);
  if (mugen) {
    const mk = line.normalize('NFKC').match(/\[([a-z]+)(\d+)\]/);
    if (!mk) return false;
    const k = n(mugen[1]);
    const base: AltPlay = {
      name: `ムゲンクライム${k}`,
      ...parseMark(mk[1], mk[2]),
      condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { untapped: true } }, op: '>=', right: k },
      payFirst: [{ type: 'tap', mugen: true, target: { owner: 'self', zone: 'battle', count: k, filter: { untapped: true } } }],
    };
    out.keywords.mugenCrime = true;
    (out.altPlays ??= []).push(base, { ...base, name: `ムゲンクライム${k}（墓地から）`, from: 'graveyard' });
    return true;
  }
  // 別のコストでの使い方（リサイクル・キリフダッシュ・ギャラクシールド・フシギバース・B・A・D など）
  const alt = parseAltPlay(t, line, kind);
  if (alt) {
    (out.altPlays ??= []).push(alt);
    return true;
  }
  // ギャラクシールドで置いたカード：「自分のターンのはじめに、このクリーチャーが表向きで自分のシールドゾーンにあれば、コストを支払ったものとして召喚する」
  if (/^自分のターンのはじめに、この(?:クリーチャー|カード)が表向きで自分のシールドゾーンにあれば、コストを支払ったものとして(?:召喚|実行)する。?$/.test(t) && kind === 'creature') {
    out.galaxyReturn = true;
    return true;
  }
  // 無月の門・手札や墓地からバトルゾーンに出る誘発
  const zg = kind === 'creature' ? parseZoneGate(t) : null;
  if (zg) {
    (out.zoneGates ??= []).push(zg);
    return true;
  }
  // 無月の門99（卍 新世壊 卍）：「自分のターンの終わりに、このフィールドの下に4枚以上カードがあれば、ゲーム中で一度、〜してもよい」
  const g99 = t.match(/^無月の門\d+[:：]自分のターンの終わりに、このフィールドの下に(\d+)枚以上カードがあれば、ゲーム中で一度、(.+?)。?$/);
  if (g99 && kind === 'creature') {
    const groups = parseBody(g99[2], opts);
    if (!groups || groups.length !== 1) return false;
    out.abilities.push({ when: 'onTurnEnd', effects: [{ type: 'useOnce' }, ...groups[0].effects], condition: { type: 'underCount', min: n(g99[1]) }, oncePerGame: true, optional: true });
    return true;
  }
  // 「バトルゾーンに自分のフィールドがあれば、このクリーチャーを自分の墓地から召喚してもよい」
  const from = t.match(/^(?:(.+)、)?このクリーチャーを、?(?:自分の)?(墓地|マナゾーン|超次元ゾーン)から召喚してもよい。?$/);
  if (from && kind === 'creature') {
    let condition: Condition | undefined;
    if (from[1]) {
      const c = splitCondition(`${from[1]}、x`);
      if (!c.condition || c.body !== 'x') return false;
      condition = c.condition;
    }
    const zone = from[2] === '墓地' ? 'graveyard' : from[2] === '超次元ゾーン' ? 'hyperspatial' : 'mana';
    out.summonFrom = { zones: [...(out.summonFrom?.zones ?? []), zone], ...(condition ? { condition } : {}) };
    return true;
  }
  // Dスイッチ：「自分のターンのはじめに、このD2フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、自分の封印を6枚まで墓地に置いてもよい」
  const dsw = t.match(/^Dスイッチ[:：]自分のターンのはじめに、このD2フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、自分の封印を(\d+)(?:枚|つ)まで墓地に置(?:く|いてもよい)。?$/);
  if (dsw) {
    out.abilities.push({ when: 'onTurnStart', effects: [{ type: 'removeOwnSeals', count: n(dsw[1]) }], optional: true, dSwitch: true });
    return true;
  }
  // Dスイッチ（一般）：「Dスイッチ：〜時、このD2フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、〜」
  const dsw2 = t.match(/^Dスイッチ[:：](.+?)、このD2フィールドをゲーム中で一度上下逆さまにしてもよい。そうしたら、(.+?)。?$/);
  if (dsw2) {
    const trig = parseTrigger(`${dsw2[1]}、x`);
    if (!trig || trig.rest !== 'x') return false;
    const groups = isUnsafe(dsw2[2]) ? null : parseBody(dsw2[2], opts);
    if (!groups) return false;
    const effects: EffectDef[] = [{ type: 'dSwitchFlip' }, ...flattenGroups(groups)];
    for (const when of trig.when) out.abilities.push({ when, effects, optional: true, dSwitch: true, ...(trig.who ? { who: trig.who } : {}), ...(trig.filter ? { filter: trig.filter } : {}) });
    return true;
  }
  // 「このクリーチャーを進化ではないクリーチャーの上に置いた時、〜」：進化元が進化ではなかった時の出た時
  const onNonEvo = t.match(/^このクリーチャーを進化ではないクリーチャーの上に置いた時、(.+)$/);
  if (onNonEvo && kind === 'creature') {
    const groups = isUnsafe(onNonEvo[1]) ? null : parseBody(onNonEvo[1], opts);
    if (!groups) return false;
    for (const g of groups) out.abilities.push({ when: 'onSummon', effects: g.effects, evolvedOnNonEvolution: true, ...(g.optional ? { optional: true } : {}) });
    return true;
  }
  // 「自分の墓地に呪文が2枚以上あれば、自分のシールドゾーンにあるこの呪文に「S・トリガー」を与える」
  // 「革命2：自分のシールドが2つ以下なら、自分のシールドゾーンから手札に加えるこのクリーチャーに「S・トリガー」を与える」も同じ（手札に加える時に調べる）
  // 「自分の闇または火のコマンドがあり、この呪文が自分のシールドゾーンにあれば、この呪文に「S・トリガー」を与える」（公式の文は末尾に余分な「」」が付くことがある）
  const stIf2 = t.match(/^(.+)があり、この(?:呪文|クリーチャー|カード)が自分のシールドゾーンにあれば、この(?:呪文|クリーチャー|カード)に「S・トリガー」を与える」?。?$/);
  if (stIf2) {
    const c = splitCondition(`${stIf2[1]}があれば、x`);
    if (!c.condition || c.body !== 'x') return false;
    out.shieldTriggerIf = c.condition;
    return true;
  }
  const stIf = t.match(/^(.+)、自分のシールドゾーン(?:にある|から手札に加える)この(?:呪文|クリーチャー|カード)に「S・トリガー」を与える。?$/);
  if (stIf) {
    const c = splitCondition(`${stIf[1]}、x`);
    if (!c.condition || c.body !== 'x') return false;
    out.shieldTriggerIf = c.condition;
    return true;
  }
  // 革命0：「このクリーチャーを自分のシールドゾーンから手札に加えた時、自分のシールドが1つもなければ、このクリーチャーを自分の手札からコストを支払わずに召喚してもよい」（《閃光の精霊カンビアーレ》）
  // S・トリガーと同じ時に使う。条件は使う時（シールドをすべて手札に加えた後）に調べる
  const rev0Summon = t.match(/^このクリーチャーを自分のシールドゾーンから手札に加えた時、(.+)、このクリーチャーを(?:自分の)?手札からコストを支払わずに召喚してもよい。?$/);
  if (rev0Summon && kind === 'creature') {
    const c = splitCondition(`${rev0Summon[1]}、x`);
    if (!c.condition || c.body !== 'x') return false;
    out.shieldTriggerIf = c.condition;
    return true;
  }
  // 「このクリーチャーを召喚する時、自分の手札から進化クリーチャーを1体、相手に見せてもよい。そうしたら、このクリーチャーの召喚コストを2少なくする」
  const show = t.match(/^このクリーチャーを召喚する時、自分の手札から(.+?)を1(?:体|枚)、?相手に見せてもよい。そうしたら、このクリーチャーの召喚コストを(\d+)少なくする(?:。ただし、?コストは0以下に(?:は)?ならない)?。?$/);
  if (show && kind === 'creature') {
    const filter: CardFilter = {};
    if (!parsePickWhat(show[1], filter)) return false;
    out.condCost = { amount: n(show[2]), condition: { type: 'compare', left: { who: 'self', zone: 'hand', filter }, op: '>=', right: 1 } };
    return true;
  }
  // 名前だけの能力語（「マナ武装5：」「鬼タイム：」など）。条件は後ろの文に書いてあるので外して読む
  const label = t.match(/^(?:マナ武装|龍マナ武装|鬼タイム|革命|マナドライブ|シンカパワー|メテオバーン)\d*[:：](.+)$/);
  if (label) return parseLine(label[1], options, kind, out);
  // 「バラバラエティ3：自分のクリーチャーすべてに〜を与える。（コストが異なる〜が3つ以上あれば、このクリーチャーにこの能力を与える）」
  {
    const raw = line.normalize('NFKC').replace(/[\s　]+/g, '');
    const given = raw.match(/^[^、。:：「」()]{2,14}?\d*[:：](.+?)。?\((.+?(?:あれば|なら))、このクリーチャー(?:にこの能力を与える|はこの能力を得る)\)。?$/);
    if (given) {
      const c = splitCondition(`${normalizeText(given[2])}、x`);
      if (!c.condition || c.body !== 'x') return false;
      const tmp: ParsedAbilities = { keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] };
      if (!parseLine(given[1], options, kind, tmp) || tmp.replacements.length || Object.keys(tmp.keywords).length) return false;
      if (tmp.abilities.some((a) => a.effects.some((e) => e.type === 'manual'))) return false;
      for (const ab of tmp.abilities) out.abilities.push({ ...ab, condition: ab.condition ? { type: 'and', conditions: [c.condition, ab.condition] } : c.condition });
      for (const st of tmp.statics) out.statics.push({ ...st, condition: st.condition ? { type: "and", conditions: [c.condition, st.condition] } : c.condition });
      return true;
    }
  }
  // 知らない能力語でも「能力語：本文」で、本文がふつうの能力としてすべて読めればそれを使う（シビルカウント3：〜、水晶武装4：〜）。
  // カッコの補足説明に条件が書いてある行（バラバラエティなど）は、本文だけでは条件が分からないので読まない
  // （補足説明があっても、条件や「この能力を与える」が書いていなければ読む）
  const condInReminder = /[(（][^()（）]*(?:あれば|なら、|この能力を与える)[^()（）]*[)）]/.test(line.normalize('NFKC'));
  const anyLabel = condInReminder
    ? null
    : (t.match(/^[^、。:：「」]{2,14}?\d*(?:\((?:光|水|闇|火|自然)\))?[:：](.{8,})$/) ?? t.match(/^[^、。:：「」-]{0,10}覚醒-(.{8,})$/) ?? t.match(/^[^、。:：「」-]{2,14}-((?:この|自分|相手|各ターン|バトルゾーン).{8,})$/));
  if (anyLabel && !/^(?:進化|NEO進化|G-NEO進化|侵略|革命チェンジ|シンパシー|G・ゼロ|アタック・チャンス|Dスイッチ|(?:OVER)?ハイパー化|ウルトラ・セイバー)[:：-]/.test(t)) {
    const tmp: ParsedAbilities = { keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] };
    if (parseLine(anyLabel[1], options, kind, tmp) && !tmp.abilities.some((a) => a.effects.some((e) => e.type === 'manual'))) {
      mergeParsed(out, tmp);
      return true;
    }
  }
  // G・ゼロ：「G・ゼロ：バトルゾーンに自分の〜があれば、このクリーチャーをコストを支払わずに召喚してもよい」
  const gz = t.match(/^G・ゼロ[:：\-](.+)、この(?:クリーチャー|呪文|カード)を(?:コストを支払わずに|コスト0で)(?:召喚し|唱え|使っ)てもよい。?$/);
  if (gz) {
    const c = splitCondition(`${gz[1]}、x`);
    if (c.condition && c.body === 'x') {
      out.gZero = c.condition;
      return true;
    }
    // 「自分のクリーチャーが4体以上あり、自分の《X》がなければ」：2つの条件の両方
    const two = gz[1].match(/^(.+?)あり、(.+)$/);
    const a = two && splitCondition(`${two[1]}あれば、x`);
    const b = two && splitCondition(`${two[2]}、x`);
    if (!a?.condition || a.body !== 'x' || !b?.condition || b.body !== 'x') return false;
    out.gZero = { type: 'and', conditions: [a.condition, b.condition] };
    return true;
  }
  // 「このクリーチャーを召喚する時、自分の手札にある他のコスト9のカードを好きな数、相手に見せてもよい。こうして見せたカード1枚につき、このクリーチャーの召喚コストを1少なくする」
  // 見せるカードは、条件に合う手札すべて（見せるほど軽くなるので、すべて見せたものとする）
  // 「自分の手札から好きな枚数のサイバー・カードを表向きにしてもよい。こうして表向きにしたカード1枚につき〜」も同じ（召喚するこのカード自身は数えない）
  const reveal =
    t.match(/^このクリーチャーを召喚する時、自分の手札にある(他の)?(.*?)カードを好きな数、相手に見せてもよい。こうして見せたカード1枚につき、このクリーチャーの召喚コストを(\d+)少なくする。ただし、コストは0以下に(?:は)?ならない。?$/) ??
    t.match(/^このクリーチャーを召喚する時、自分の手札から(他の)?好きな(?:数|枚数)の(.*?)カードを(?:表向きにして|相手に見せて)もよい。こうして(?:表向きにした|見せた)カード1枚につき、このクリーチャーの召喚コストを(\d+)少なくする。ただし、コストは0以下に(?:は)?ならない。?$/);
  if (reveal && kind === 'creature') {
    const filter: CardFilter = {};
    if (!parseMods(reveal[2], filter)) return false;
    if (reveal[1] || !reveal[0].includes('手札にある')) filter.excludeSelf = true;
    out.selfCost = { amount: n(reveal[3]), per: { who: 'self', zone: 'hand', filter }, unit: 1, min: 1 };
    return true;
  }
  // シンパシー：「シンパシー：自分のドラゴン・クリーチャー」その1体につき召喚コストを1（W・シンパシーは2）少なくする
  const sym = t.match(/^(W・)?シンパシー[:：](?:自分の)?(.+?)。?$/);
  if (sym && kind === 'creature' && !sym[2].startsWith('墓地') && !sym[2].startsWith('自分の墓地')) {
    const filter = parseSwapCondition(sym[2]);
    if (!filter) return false;
    out.selfCost = { amount: sym[1] ? 2 : 1, per: { who: 'self', zone: 'battle', ...(Object.keys(filter).length ? { filter } : {}) }, unit: 1, min: 1 };
    return true;
  }
  // アタック・チャンス：「アタック・チャンス：光のパワー4000以上のクリーチャー」
  const ac = t.match(/^アタック・チャンス[:：](.+?)。?$/);
  if (ac) {
    const three = ac[1].match(/^(光|水|闇|火|自然)と(光|水|闇|火|自然)と(光|水|闇|火|自然)を持つディスペクター/);
    const civs = { 光: 'light', 水: 'water', 闇: 'darkness', 火: 'fire', 自然: 'nature' } as const;
    const special: CardFilter | null = three ? { civilizationsAll: [1, 2, 3].map((i) => civs[three[i] as keyof typeof civs]), race: 'ディスペクター', cardType: 'creature' } : ac[1] === '無色クリーチャー' ? { civilization: 'zero', cardType: 'creature' } : ac[1] === 'ハイパーモード状態のクリーチャー' ? { hyperMode: true, cardType: 'creature' } : null;
    const filter = special ?? parseSwapCondition(ac[1]);
    if (!filter) return false;
    out.attackSwap = { kind: 'attackChance', filter };
    return true;
  }
  // G-NEO進化：NEO進化と同じく重ねてもよく、離れる時はかわりに下のカードすべてが離れる
  const gneo = t.match(/^G-NEO進化[:：](?:自分の)?(.+?)1体の上に置いてもよい。?$/);
  if (gneo && kind === 'creature') {
    const filter = parseSwapCondition(gneo[1]);
    if (!filter) return false;
    out.neoEvolution = filter;
    out.replacements.push({ event: 'leaveBattle', subject: 'self', instead: 'shedUnder' });
    return true;
  }
  // 進化元（「進化：自分の火のクリーチャー1体の上に置く」など）は語の組み立て（grammar.ts の parseEvolveHead）で読む
  // ハイパー化：「ハイパー化：自分の他のクリーチャーを1体タップする」
  const hy = t.match(/^(?:OVER)?ハイパー化[:：]自分の(他の)?(.*?)クリーチャーを(\d+)体タップする。?$/);
  if (hy && kind === 'creature') {
    const filter: CardFilter = {};
    if (!parseMods(hy[2], filter)) return false;
    out.hyper = { count: n(hy[3]), excludeSelf: !!hy[1], ...(Object.keys(filter).length ? { filter } : {}) };
    return true;
  }
  // NEO進化：「NEO進化：水、闇、または火のクリーチャー1体の上に置いてもよい」
  const neo = t.match(/^NEO進化[:：](?:自分の)?(.+?)1体の上に置いてもよい。?$/);
  if (neo && kind === 'creature') {
    const filter = parseSwapCondition(neo[1].replace(/^((?:(?:光|水|闇|火|自然)、)+)/, (x) => x));
    if (!filter) return false;
    out.neoEvolution = filter;
    return true;
  }
  // 進化の種類（マナ進化・墓地進化・手札進化・シールド進化・デッキ進化・進化V/GV・究極進化・スター進化・超無限進化など）
  const es = kind === 'creature' ? parseEvolveSpec(t) : null;
  if (es) {
    out.evolveSpec = es.spec;
    // スター進化：離れる時、かわりに一番上のカードが離れる／G-NEO進化：かわりに下のカードすべてが離れる
    if (es.star) out.replacements.push({ event: 'leaveBattle', subject: 'self', instead: 'shedTop' });
    if (es.gneo) out.replacements.push({ event: 'leaveBattle', subject: 'self', instead: 'shedUnder' });
    return true;
  }
  // S-MAX進化：進化元を必要としない（負ける時の置換は手動）
  if (/^[^:：]{0,6}S-MAX進化[:：]/.test(t) && kind === 'creature') {
    out.evolveSpec = { zones: [], count: 0, optional: true };
    out.keywords.sMax = true;
    // 「自分がゲームに負ける時、またはこのクリーチャーが離れる時、かわりに自分の表向きのカードを3枚破壊してもよい」
    const sm = t.match(/^[^:：]{0,6}S-MAX進化[:：]自分がゲームに負ける時、?またはこのクリーチャーが(?:バトルゾーンを)?離れる時、かわりに自分の表向きのカードを(\d+)(?:枚|つ)破壊してもよい。?$/);
    if (sm) {
      out.keywords.avertLoss = n(sm[1]);
      out.replacements.push({ event: 'leaveBattle', subject: 'self', instead: 'destroyOther', count: n(sm[1]), anyCard: true, optional: true });
      return true;
    }
    // 「自分がゲームに負ける時、かわりにこのクリーチャーを破壊するか、自分の手札から《名》を1枚捨てる」（《MAX・ザ・ジョニー》）
    const sj = t.match(/^[^:：]{0,6}S-MAX進化[:：]自分がゲームに負ける時、かわりにこのクリーチャーを破壊するか、自分の手札から《([^》]+)》を1枚捨てる。?$/);
    if (sj) {
      out.replacements.push({ event: 'lose', subject: 'self', instead: 'destroySelf', orDiscardName: sj[1] });
      return true;
    }
  }
  // エターナル・Ω：離れる時、かわりに手札に戻す
  if (/^エターナル・[ΩΩ]。?$/.test(t) && kind === 'creature') {
    out.replacements.push({ event: 'leaveBattle', subject: 'self', instead: 'toHand' });
    return true;
  }
  // マジボンバーN：攻撃する時、山札の上を見て、コストN以下のクリーチャーを手札または山札の上から出してもよい
  const magi = t.match(/^マジボンバー(\d+)。?$/);
  if (magi && kind === 'creature') {
    out.abilities.push({ when: 'onAttack', effects: [{ type: 'magibomber', maxCost: n(magi[1]) }] });
    return true;
  }
  if (t === 'エスケープ' && kind === 'creature') {
    out.replacements.push({ event: 'destroyed', subject: 'self', instead: 'escape', optional: true });
    return true;
  }
  // 侵略・革命チェンジ：「侵略：火のコマンド」「革命チェンジ：多色のコスト5以上のドラゴン」
  const swap = t.match(/^(侵略|革命チェンジ)[:：\-—―ー](.+?)。?$/);
  if (swap && kind === 'creature') {
    const filter = parseSwapCondition(swap[2]);
    if (!filter) return false;
    out.attackSwap = { kind: swap[1] === '侵略' ? 'invasion' : 'revolution', filter };
    return true;
  }
  // S級侵略：「S級侵略[不死]：闇のコマンド（自分の闇のコマンドが攻撃する時、自分の手札または墓地にあるこのクリーチャーをその上に重ねてもよい）」
  const sClass = t.match(/^S{1,3}級侵略[[「【]([^\]」】]+)[\]」】][:：\-—―ー](.+?)。?$/);
  if (sClass && kind === 'creature') {
    const filter = parseSwapCondition(sClass[2]);
    const from = sClassZones(line, sClass[1]);
    if (!filter || !from) return false;
    out.attackSwap = { kind: 'invasion', filter, zones: from.zones, ...(from.cardOnly ? { battleCardOnly: true } : {}) };
    return true;
  }
  // P革命チェンジ：「自分の水または闇のコスト5以上の、サイキックではないドラゴンが攻撃する時、そのクリーチャーと自分の超次元ゾーンにあるこのクリーチャーを入れ替えてもよい」
  const pRev = t.match(/^P革命チェンジ[:：](?:自分の)?(.+?)が攻撃する時、そのクリーチャーと自分の超次元ゾーンにあるこのクリーチャーを入れ替えてもよい。?$/);
  if (pRev && kind === 'creature') {
    const nonPsychic = /サイキックではない/.test(pRev[1]);
    const filter = parseSwapCondition(pRev[1].replace(/、/g, '').replace(/サイキックではない/, ''));
    if (!filter) return false;
    out.attackSwap = { kind: 'revolution', filter: nonPsychic ? { ...filter, not: { typeLabelIncludes: 'サイキック' } } : filter, zones: ['hyperspatial'] };
    return true;
  }
  // P侵略：「自分の闇の、コスト5以上の、サイキックではないコマンドが攻撃する時、自分の超次元ゾーンにあるこのクリーチャーをその上に置いてもよい」
  const pInv = t.match(/^P侵略[:：](?:自分の)?(.+?)が攻撃する時、自分の超次元ゾーンにあるこのクリーチャーをその上に(?:置|重ね)いてもよい。?$/) ?? t.match(/^P侵略[:：](?:自分の)?(.+?)が攻撃する時、自分の超次元ゾーンにあるこのクリーチャーをその上に重ねてもよい。?$/);
  if (pInv && kind === 'creature') {
    const nonPsychic = /サイキックではない/.test(pInv[1]);
    const filter = parseSwapCondition(pInv[1].replace(/、/g, '').replace(/サイキックではない/, ''));
    if (!filter) return false;
    out.attackSwap = { kind: 'invasion', filter: nonPsychic ? { ...filter, not: { typeLabelIncludes: 'サイキック' } } : filter, zones: ['hyperspatial'] };
    return true;
  }
  // ウルトラ・セイバー：「名前に《ボルメテウス》とあるクリーチャー」が離れる時、かわりにこのクリーチャーを破壊してもよい
  const us =t.match(/^ウルトラ・セイバー[:：]名前に《([^》]+)》とあるクリーチャー。?$/);
  if (us && kind === 'creature') {
    out.replacements.push({ event: 'leaveBattle', subject: 'otherOwn', filter: { nameIncludes: us[1] }, instead: 'destroySelf', optional: true });
    return true;
  }
  // 「セイバー：グランセクト（自分のグランセクト1体が破壊される時、このクリーチャーをかわりに破壊してもよい）」
  const saver = t.match(/^セイバー[:：]([^《》(（:：、。]+?)(?:[（(][^）)]*[）)])?。?$/);
  if (saver && kind === 'creature') {
    const filter = parseSwapCondition(saver[1]);
    if (!filter) return false;
    out.replacements.push({ event: 'destroyed', subject: 'otherOwn', filter: { ...filter, cardType: 'creature' }, instead: 'destroySelf', optional: true });
    return true;
  }
  // ラスト・バースト（補足説明なし）：このクリーチャーが破壊された時、呪文側をコストを支払わずに唱えてもよい
  if (/^ラスト・バースト。?$/.test(t) && kind === 'creature') return parseLine('このクリーチャーが破壊された時、このカードの呪文側をコストを支払わずに唱えてもよい', options, kind, out);
  // 「ウルトラ・セイバー：ジャイアント」：自分の他のジャイアントが離れる時、かわりにこのクリーチャーを破壊してもよい
  const usRace = t.match(/^ウルトラ・セイバー[:：]([^《》(（:：、。]+?)。?$/);
  if (usRace && kind === 'creature') {
    const filter = parseSwapCondition(usRace[1]);
    if (!filter) return false;
    out.replacements.push({ event: 'leaveBattle', subject: 'otherOwn', filter: { ...filter, cardType: 'creature' }, instead: 'destroySelf', optional: true });
    return true;
  }
  const cc2 = t.match(/^(.+?(?:以上あれば|以下なら|以上なら))、このクリーチャーの召喚コストを(\d+)少なくする。?$/);
  if (cc2 && kind === 'creature') {
    const c = splitCondition(`${cc2[1]}、x`);
    if (c.condition && c.body === 'x') {
      out.condCost = { amount: n(cc2[2]), condition: c.condition };
      return true;
    }
  }
  // 「自分のクリーチャーがなければ、このクリーチャーの召喚コストを3少なくする」
  const ccNo = t.match(/^(.+?(?:がなければ|がいなければ|が1体もなければ))、このクリーチャーの召喚コストを(\d+)少なくする。?$/);
  if (ccNo && kind === 'creature') {
    const c = splitCondition(`${ccNo[1]}、x`);
    if (c.condition && c.body === 'x') {
      out.condCost = { amount: n(ccNo[2]), condition: c.condition };
      return true;
    }
  }
  const cc = t.match(/^(.+?)(?:があれば|なら)、このクリーチャーの召喚コストを(\d+)少なくする。?$/);
  if (cc && kind === 'creature') {
    const c = splitCondition(cc[1] + (cc[0].includes('があれば、') ? 'があれば、x' : 'なら、x'));
    if (c.condition && c.body === 'x') {
      out.condCost = { amount: n(cc[2]), condition: c.condition };
      return true;
    }
  }
  // シンパシー：自分の墓地にあるクリーチャー（…1体につき、このクリーチャーの召喚コストを1少なくする）
  const symLine = kind === 'creature' ? t.match(/^シンパシー[:：](自分の[^（(]+)(?:[（(].*[）)])?。?$/) : null;
  const symLinePer = symLine ? parsePer(`${symLine[1]}1体につき`) : null;
  if (symLinePer) {
    out.selfCost = { amount: 1, per: symLinePer.per, unit: symLinePer.unit, min: 1 };
    return true;
  }
  const selfCost = parseSelfCost(t.replace(/。$/, ''));
  if (selfCost) {
    out.selfCost = selfCost;
    return true;
  }
  const replacement = parseReplacement(t.replace(/\*+$/, '').replace(/。$/, ''));
  if (replacement && kind === 'creature') {
    out.replacements.push(replacement);
    return true;
  }
  // 能力語（「鬼タイム：」など）や特殊な記号・カード名の指定を含む文は手動
  const unsafe = isUnsafe(t);
  const trig = kind === 'creature' ? parseTrigger(t) : null;
  if (trig || kind === 'spell') {
    const whens: TriggerEvent[] = trig ? trig.when : ['onCast'];
    const extra = {
      ...(trig?.who ? { who: trig.who } : {}),
      ...(trig?.filter ? { filter: trig.filter } : {}),
      ...(trig?.minDrawCount ? { minDrawCount: trig.minDrawCount } : {}),
      ...(trig?.nthEnter ? { nthEnter: trig.nthEnter } : {}),
      ...(trig?.elements ? { elements: true } : {}),
      ...(trig?.oncePerTurn ? { oncePerTurn: true } : {}),
      // 「各ターンに1度、自分の多色クリーチャーが出た時」：自分自身と他に分けた誘発を、合わせて1度にする
      ...(trig?.oncePerTurn && whens.length > 1 ? { onceKey: whens.join('+') } : {}),
      ...(trig?.duringTurn ? { duringTurn: trig.duringTurn } : {}),
    };
    const { body, condition } = splitCondition(trig ? trig.rest : t);
    refCtx.event = !!trig?.subject;
    refCtx.chosen = false;
    let parsedGroups = unsafe || body === null ? null : parseBody(body, opts, true);
    // 「墓地に置かれた時、それを出す」：「それ」は墓地にある置かれたカード1枚
    if (whens[0] === 'onGravePut')
      parsedGroups = parsedGroups?.map((g) => ({ ...g, effects: g.effects.map((e) => (e.type === 'move' && e.to === 'battle' && e.target.ref === 'event' ? { ...e, target: { owner: 'any' as const, zone: 'graveyard' as const, count: 1, ref: 'event' as const } } : e)) })) ?? null;
    // 手動処理の文だけになったら、読めた能力としては扱わない（補足説明や行定義の読み取りを試す）
    const groups = parsedGroups && parsedGroups.some((g) => g.effects.some(hasRealEffect)) ? parsedGroups : null;
    refCtx.event = false;
    for (const when of whens) {
      // 「このクリーチャーまたは自分の他のパワー12000以上のクリーチャーが出た時」：このクリーチャー自身の誘発には条件をかけない
      const ex = trig?.orSelf && when === whens[0] ? (({ filter: _f, ...rest }) => rest)(extra as typeof extra & { filter?: CardFilter }) : extra;
      if (!groups) {
        // タイミングは分かるので、その時にログで手動処理を促す
        const text = [line, ...options.map((o) => `▶${o}`)].join(' ').replace(/\s+/g, ' ');
        out.abilities.push({ when, effects: [{ type: 'manual', text }], ...ex });
        continue;
      }
      // カードに書かれた1つの能力は、1つの誘発にまとめる（「Aしてもよい。その後、Bしてもよい」は書かれた順に処理する）
      const merged: Group[] = groups.length > 1 ? [{ optional: false, effects: flattenGroups(groups) }] : groups;
      for (const g of merged) out.abilities.push({ when, effects: g.effects, ...(g.optional ? { optional: true } : {}), ...(condition ? { condition } : {}), ...ex });
    }
    return !!groups;
  }
  if (unsafe) return false;
  // 「〜が合計5つ以上あれば、このクリーチャーが攻撃する時、〜」：条件が誘発より前に書いてある形
  if (kind === 'creature' && !trig) {
    const c0 = splitCondition(t.replace(/。$/, ''));
    if (c0.condition && c0.body && parseTrigger(c0.body)) {
      const tmp: ParsedAbilities = { keywords: {}, abilities: [], statics: [], replacements: [], manualLines: [], parsedLines: [] };
      if (parseLine(c0.body, options, kind, tmp) && tmp.abilities.length && !tmp.abilities.some((a) => a.effects.some((e) => e.type === 'manual'))) {
        for (const ab of tmp.abilities) out.abilities.push({ ...ab, condition: ab.condition ? { type: 'and', conditions: [c0.condition, ab.condition] } : c0.condition });
        return true;
      }
    }
  }
  const st = parseStatic(t.replace(/。$/, ''));
  if (st) {
    out.statics.push(...st);
    return true;
  }
  return false;
}

/** 能力語・特殊な記号・カード名の指定など、読み取りの対象外の書き方を含むか（キーワードの「」は読む） */
function isUnsafe(t: string): boolean {
  return /[:：\[{「]/.test(t.replace(/「[^「」]+」(?:と「[^「」]+」)*を(?:与え|得)|「S・トリガー」は使えない|「S・トリガー」を使ってもよい|「[^「」]+」(?:を持つ|付きの|つきの)|「このクリーチャーが(?:バトルゾーンに)?出た時」で始まる能力/g, ''));
}

/** 「このクリーチャーは攻撃できない」などを、このクリーチャーだけにかかる常在効果にする（条件つきで使う） */
function selfKeywordStatic(t: string): StaticAbility[] | null {
  const kw: Keywords = {};
  // 「このクリーチャーに「スピードアタッカー」を与える」「このクリーチャーは「W・ブレイカー」を得る」
  const g = t.match(/^このクリーチャー(?:に|は)、?((?:「[^「」]+」と?)+)を(?:与える|得る)。?$/);
  if (g) {
    for (const k of g[1].match(/「[^「」]+」/g) ?? []) if (!applyKeywordLine(k.slice(1, -1), kw)) return null;
    return [{ type: 'grantKeyword', keywords: kw, appliesTo: { owner: 'self', onlySelf: true } }];
  }
  if (!applyKeywordLine(t, kw)) return null;
  return [{ type: 'grantKeyword', keywords: kw, appliesTo: { owner: 'self', onlySelf: true } }];
}

const MARK_CIV: Record<string, Civilization> = { l: 'light', w: 'water', d: 'darkness', f: 'fire', n: 'nature' };
/** マナの記号 [ww04]：文字が必要な文明、数字がコスト（c は文明を問わない） */
export function parseMark(letters: string, digits: string): { cost: number; civilizations: Civilization[] } {
  return { cost: n(digits), civilizations: [...new Set([...letters].map((c) => MARK_CIV[c]).filter(Boolean))] };
}

/**
 * 別のコストで使う能力語の表：言い方 → 使い方（AltPlay）。
 * 新しい能力語はここに1行足す（エンジンは AltPlay の項目を見て処理する）。m[1]・m[2] はマナの記号、または数字
 */
const ALT_PLAYS: { re: RegExp; kinds: ('creature' | 'spell')[]; build: (m: RegExpMatchArray, raw: string) => AltPlay }[] = [
  { re: /^リサイクル\[([a-z]+)(\d+)\]$/, kinds: ['spell'], build: (m) => ({ name: 'リサイクル', ...parseMark(m[1], m[2]), from: 'graveyard', spellAfter: 'deckBottom' }) },
  { re: /^ギャラクシールド\[([a-z]+)(\d+)\]$/, kinds: ['creature', 'spell'], build: (m) => ({ name: 'ギャラクシールド', ...parseMark(m[1], m[2]), toShield: true }) },
  { re: /^キリフダッシュ\[([a-z]+)(\d+)\]$/, kinds: ['creature', 'spell'], build: (m) => ({ name: 'キリフダッシュ', ...parseMark(m[1], m[2]), timing: 'attackEndBreak' }) },
  {
    re: /^フシギバース\[([a-z]+)(\d+)\]$/,
    kinds: ['creature'],
    build: (m, raw) => {
      // 「ただし、コストは[dn02]より少なくならない」
      const min = raw.match(/コストは\[[a-z]+(\d+)\]より少なくならない/);
      return { name: 'フシギバース', ...parseMark(m[1], m[2]), from: 'graveyard', fushigi: { min: min ? n(min[1]) : 1 } };
    },
  },
  // パンドラ・シフト：（このカードを使うコストの代わりに、[wf02]を支払ってもよい。そうしたら、このカードを自分の超次元ゾーンに置く。）
  {
    re: /^パンドラ・シフト(?:[:：].*)?$/,
    kinds: ['creature', 'spell'],
    build: (_, raw) => {
      const mk = raw.match(/\[([a-z]+)(\d+)\]/);
      return { name: 'パンドラ・シフト', ...(mk ? parseMark(mk[1], mk[2]) : { cost: 0 }), toHyperspatial: true };
    },
  },
  { re: /^D・D・D\[([a-z]+)(\d+)\]$/, kinds: ['creature', 'spell'], build: (m) => ({ name: 'D・D・D', ...parseMark(m[1], m[2]), timing: 'ownAttack' }) },
  {
    re: /^B・A・D・S(\d+)$/,
    kinds: ['spell'],
    // この呪文を、コストをN少なくして唱えてもよい。そうしたら、自分の手札を1枚捨てる
    build: (m) => ({ name: 'B・A・D・S', reduce: n(m[1]), then: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }] }),
  },
  // 「コストを支払うかわりに、クリーチャー1体とシールド1つ、そして手札1枚を自分の山札の一番下に置いて、このクリーチャーを召喚してもよい」
  {
    re: /^コストを支払うかわりに、?((?:(?:クリーチャー|シールド|手札|マナゾーンのカード|墓地のカード)\d+(?:体|つ|枚)(?:、そして|、|と|そして)?)+)を自分の山札の(?:一番)?(下|上)に置いて、?この(?:呪文を唱え|クリーチャーを召喚し|カードを使っ)てもよい$/,
    kinds: ['creature', 'spell'],
    build: (m) => {
      const zoneOf: Record<string, Quantity['zone']> = { クリーチャー: 'battle', シールド: 'shield', 手札: 'hand', マナゾーンのカード: 'mana', 墓地のカード: 'graveyard' };
      const items = [...m[1].matchAll(/(クリーチャー|シールド|手札|マナゾーンのカード|墓地のカード)(\d+)/g)].map((x) => ({ zone: zoneOf[x[1]] as Exclude<Quantity['zone'], 'under' | 'deck' | 'seal' | 'grZone'>, count: n(x[2]) }));
      const to: MoveDest = m[2] === '下' ? 'deckBottom' : 'deckTop';
      return {
        name: `${m[1]}を山札の${m[2]}に置く`,
        cost: 0,
        civilizations: [],
        // 手札から置くカードには、このカード自身を含めない
        condition: { type: 'and', conditions: items.map((it) => ({ type: 'compare' as const, left: { who: 'self' as const, zone: it.zone }, op: '>=' as const, right: it.count + (it.zone === 'hand' ? 1 : 0) })) },
        payFirst: items.map((it) => ({ type: 'move' as const, target: { owner: 'self' as const, zone: it.zone, count: it.count, ...(it.zone === 'hand' ? { filter: { excludeSelf: true } } : {}) }, to })),
      };
    },
  },
  // 「コストを支払うかわりに、自分の手札からスノーフェアリーを5体捨て、この呪文を唱えてもよい」
  {
    re: /^コストを支払うかわりに、?自分の手札から(.+?)を(\d+)(?:体|枚)捨て、?この(?:呪文を唱え|クリーチャーを召喚し|カードを使っ)てもよい$/,
    kinds: ['creature', 'spell'],
    build: (m) => {
      const filter: CardFilter = {};
      if (!parseSubject(m[1], filter)) filter.race = m[1].replace(/(?:・クリーチャー|・カード)$/, '');
      const k = n(m[2]);
      return {
        name: `${m[1]}を${k}枚捨てる`,
        cost: 0,
        civilizations: [],
        condition: { type: 'compare', left: { who: 'self', zone: 'hand', filter }, op: '>=', right: k + 0 },
        then: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: k, filter }, to: 'graveyard' }],
      };
    },
  },
  {
    re: /^ナイトラッシュ\[([a-z]+)(\d+)\](?:[(（]このクリーチャーを.+山札の下に置かれる[)）])?$/,
    kinds: ['creature'],
    build: (m) => ({ name: 'ナイトラッシュ', ...parseMark(m[1], m[2]), from: 'graveyard', speedPlayers: true, endOfTurn: 'deckBottom' }),
  },
  { re: /^B・A・D(\d+)$/, kinds: ['creature'], build: (m) => ({ name: 'B・A・D', reduce: n(m[1]), endOfTurn: 'destroy' }) },
  // 無月の大罪N：実行コストをN少なくしてもよい。そうしたら、このターンの終わりに、自分のクリーチャーを1体破壊する
  {
    re: /^無月の大罪(\d+)$/,
    kinds: ['creature'],
    build: (m) => ({ name: '無月の大罪', reduce: n(m[1]), then: [{ type: 'atTurnEnd', effects: [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: 1 } }] }] }),
  },
  { re: /^J・O・E(\d+)$/, kinds: ['creature'], build: (m) => ({ name: 'J・O・E', reduce: n(m[1]), endOfTurn: 'deckBottomDraw' }) },
  {
    re: /^アビスラッシュ(?:[:：]このクリーチャーを自分の墓地から召喚してもよい。そうしたら、このターン、このクリーチャーはプレイヤーを攻撃でき、ターンの終わりに山札の下に置かれる)?$/,
    kinds: ['creature'],
    build: () => ({ name: 'アビスラッシュ', from: 'graveyard', speed: true, endOfTurn: 'deckBottom' }),
  },
];

/** 別のコストで使う能力の行を読む。読めなければ null */
function parseAltPlay(t: string, rawLine: string, kind: 'creature' | 'spell'): AltPlay | null {
  const body = t.replace(/。$/, '');
  const raw = rawLine.normalize('NFKC').replace(/\s+/g, '');
  for (const r of ALT_PLAYS) {
    const m = body.match(r.re);
    if (m && r.kinds.includes(kind)) return r.build(m, raw);
  }
  // 《剣轟の団長 ドギラゴン王道》：「自分のマナゾーンに光、火、自然の各文明があれば、このカードに「D・D・D[cc08]」を与え、そのコストを攻撃中のクリーチャーのコストの数少なくする。ただし、コストは0以下にはならない」
  const ddd = body.match(/^(?:(.+?)、)?このカードに「D・D・D\[([a-z]+)(\d+)\]」を与え(?:、そのコストを攻撃中のクリーチャーのコストの数少なくする(?:。ただし、?コストは(\d+)(以下|より少なく)(?:には|に)?ならない)?)?$/);
  if (ddd) {
    let condition: Condition | undefined;
    if (ddd[1]) {
      const c = splitCondition(`${ddd[1]}、x`);
      if (!c.condition || c.body !== 'x') return null;
      condition = c.condition;
    }
    const reduce = body.includes('攻撃中のクリーチャーのコストの数少なく');
    const min = ddd[4] === undefined ? 1 : ddd[5] === '以下' ? n(ddd[4]) + 1 : n(ddd[4]);
    return { name: 'D・D・D', ...parseMark(ddd[2], ddd[3]), timing: 'ownAttack', ...(reduce ? { reduceByAttacker: true, min } : {}), ...(condition ? { condition } : {}) };
  }
  // リサイタル：「この呪文を墓地からコスト5を支払って唱えてもよい。そうして唱えた後、墓地に置くかわりに自分の山札の一番下に置く」
  // 無月の影罪（補足説明）：「自分の墓地にあるマフィ・ギャング1体につき、このクリーチャーの召喚コストを1少なくしてもよい。そうしたら、このターンの終わりに、自分のクリーチャーを1体破壊する。このクリーチャーのコストは0以下にはならない」
  // 無月の大罪（補足説明）：「このクリーチャーの召喚コストを3少なくしてもよい。そうしたら、このターンの終わりに、自分のクリーチャーを1体破壊する」
  const sin = kind === 'creature' ? body.match(/^(?:(.+?につき)、?)?このクリーチャーの召喚コストを(\d+)少なくしてもよい。そうしたら、このターンの終わりに、自分のクリーチャーを(\d+)体破壊する(?:。(?:ただし、?)?(?:このクリーチャーの)?コストは(\d+)(以下|より少なく)(?:には|に)?ならない)?$/) : null;
  if (sin) {
    const p = sin[1] ? parsePer(sin[1]) : null;
    if (!sin[1] || p) {
      const min = sin[4] === undefined ? 1 : sin[5] === '以下' ? n(sin[4]) + 1 : n(sin[4]);
      return {
        name: p ? '無月の影罪' : '無月の大罪',
        reduce: n(sin[2]),
        ...(p ? { reducePer: p, condition: { type: 'compare', left: p.per, op: '>=', right: p.unit } } : {}),
        ...(min !== 1 ? { min } : {}),
        then: [{ type: 'atTurnEnd', effects: [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: n(sin[3]) } }] }],
      };
    }
  }
  const recital = body.match(/^この呪文を(?:自分の)?墓地からコスト(\d+)を支払って唱えてもよい(。そうして唱えた後、墓地に置くかわりに(?:自分の)?山札の(?:一番)?下に置く)?$/);
  if (recital && kind === 'spell') return { name: `墓地からコスト${n(recital[1])}で唱える`, cost: n(recital[1]), from: 'graveyard', ...(recital[2] ? { spellAfter: 'deckBottom' as const } : {}) };
  // 「この呪文を、自分の墓地から唱えてもよい。そうしたら、唱えた後、墓地に置くかわりに自分の山札の一番下に置く」：コストはふつうに支払う
  const fromGrave = body.match(/^この呪文を、?(?:自分の)?(墓地|マナゾーン)から唱えてもよい(。(?:そうしたら|そうして唱えた|そうした場合)、?(?:唱えた後、?)?墓地に置くかわりに(?:自分の)?山札の(?:一番)?下に置く)?$/);
  if (fromGrave && kind === 'spell') return { name: `${fromGrave[1]}から唱える`, from: fromGrave[1] === '墓地' ? 'graveyard' : 'mana', ...(fromGrave[2] ? { spellAfter: 'deckBottom' as const } : {}) };
  // 輪廻∞：「このカードの呪文側を、バトルゾーンに置いたまま唱えてもよい」（能力語の前置きはここに来る前に外れているので、名前は輪廻∞にする）
  // 「このカードの呪文側を、バトルゾーンに置いたまま唱えてもよい（コストは支払う）。そうした時、〜」
  const rinne = kind === 'creature' ? body.match(/^(?:(.+?)：)?このカードの呪文側を、?バトルゾーンに置いたまま唱えてもよい(?:\(コストは支払う\))?(?:。(?:そうした時|そうしたら)、(.+))?$/) : null;
  if (rinne) {
    const alt: AltPlay = { name: rinne[1] ?? '輪廻∞', from: 'battle', twin: true };
    if (rinne[2]) {
      refCtx.event = refCtx.chosen = false;
      const groups = parseBody(rinne[2], []);
      if (!groups || groups.some((g) => g.optional)) return null;
      alt.then = groups.flatMap((g) => g.effects);
    }
    return alt;
  }
  // 「自分の墓地にカードが6枚以上あれば、この呪文を[wdf04]支払って唱えてもよい」「この呪文を[ll04]支払って唱えてもよい。そうしたら、〜」
  // 「自分のマナゾーンに光、水、自然の各文明があれば、このクリーチャーを[cc02]支払って召喚してもよい」（アカネ&アサギ&コハク）も同じ形
  const m = body.match(/^(?:(.+)、)?この(呪文|クリーチャー)を\[([a-z]+)(\d+)\]支払って(?:唱え|召喚し)てもよい(?:。そうしたら、(.+))?$/);
  if (!m || (kind === 'spell') !== (m[2] === '呪文')) return null;
  const alt: AltPlay = { name: `コスト${n(m[4])}で${m[2] === '呪文' ? '唱える' : '召喚'}`, ...parseMark(m[3], m[4]) };
  if (m[1]) {
    const c = splitCondition(`${m[1]}、x`);
    if (!c.condition || c.body !== 'x') return null;
    alt.condition = c.condition;
  }
  if (m[5]) {
    refCtx.event = refCtx.chosen = false;
    const groups = parseBody(m[5], []);
    if (!groups || groups.some((g) => g.optional)) return null;
    alt.then = groups.flatMap((g) => g.effects);
  }
  return alt;
}

/** 進化元の条件（「進化クリーチャー」「エイリアン」「火または自然のクリーチャー」「呪文」「カード」）を読む */
function evolveFilter(text: string): CardFilter | null {
  const w = text.replace(/^自分の/, '').replace(/、$/, '');
  if (!w || w === 'カード') return {};
  // 「進化ではない、コマンドまたはドラゴンいずれかのクリーチャー」：進化ではない＋残りの条件
  const nonEvo = w.match(/^進化ではない、?(.+)$/);
  if (nonEvo) {
    const f = evolveFilter(nonEvo[1].replace(/いずれかの(?=クリーチャー$)/, 'の'));
    return f && { ...f, nonEvolution: true };
  }
  // 「究極進化クリーチャー」：進化クリーチャーとして扱う
  if (w === '究極進化クリーチャー') return { evolution: true };
  const f: CardFilter = {};
  if (parsePickWhat(w, f)) return f;
  // 「デモニオ、闇、または自然の、クリーチャー」：種族か文明のどれかに合うもの
  const list = w.match(/^(.+?)の?、?クリーチャー$/);
  if (list && /、|または/.test(list[1])) {
    // 「レクスターズ、光のクリーチャー、または火のクリーチャー」：「光のクリーチャー」は文明
    const items = list[1].split(/、(?:または)?|または/).map((x) => x.replace(/の?クリーチャー$/, '').replace(/の$/, '')).filter(Boolean);
    if (items.every((x) => /^[^、のをにがで「」]+$/.test(x))) return { anyOf: items.map((x) => (CIV[x] ? { civilization: CIV[x] } : { race: x })) };
  }
  return parseSwapCondition(w);
}

const EVOLVE_ZONE: Record<string, EvolveSpec['zones'][number]> = { マナゾーン: 'mana', 墓地: 'graveyard', 手札: 'hand', シールドゾーン: 'shield' };

/**
 * 進化の種類の行を、進化元の指定（EvolveSpec）にする。
 * 能力語（マナ進化・墓地進化V…）ではなく、本文の書き方（どこから・何枚・どんなカード）で読むので、新しい名前の進化でも同じ書き方なら読める
 */
function parseEvolveSpec(t: string): { spec: EvolveSpec; star: boolean; gneo: boolean } | null {
  const lm = t.match(/^(.{0,12}?進化(?:V|GV)?(?:・Ω)?(?:MAX)?)[:：—―ー-](.+?)。?$/);
  if (!lm) return null;
  const label = lm[1];
  const optional = /もよい$/.test(lm[2]) || /NEO/.test(label);
  const body = lm[2].replace(/置いてもよい$/, '置く').replace(/出してもよい$/, '出す');
  const OUT = 'このクリーチャーをその上に重ねつつ(?:バトルゾーンに)?出す';
  const make = (zones: EvolveSpec['zones'], what: string, count: number, extra: Partial<EvolveSpec> = {}): EvolveSpec | null => {
    const f = evolveFilter(what);
    if (f && what.includes('サイキック')) f.typeLabelIncludes = 'サイキック';
    return f && { zones, ...(Object.keys(f).length ? { filter: f } : {}), count, ...extra, ...(optional ? { optional: true } : {}) };
  };
  let m: RegExpMatchArray | null;
  let spec: EvolveSpec | null = null;
  if (new RegExp(`^自分の山札の上から1枚目を表向きにする。そのカードがクリーチャーなら、${OUT}。クリーチャー以外なら、このクリーチャーを自分の手札に戻す$`).test(body)) spec = { zones: [], count: 1, deckTop: { count: 1, creatureOnly: true } };
  else if ((m = body.match(/^このクリーチャーを、自分の山札の上から(\d+)枚の上に重ねつつ(?:バトルゾーンに)?出す$/))) spec = { zones: [], count: n(m[1]), deckTop: { count: n(m[1]) } };
  // Mデッキ進化：山札の上から3枚を表向きにし、その中のクリーチャー1体に重ねる。残りは墓地。クリーチャーがなければ手札に戻り、すべて墓地
  else if ((m = body.match(new RegExp(`^自分の山札の上から(\\d+)枚を表向きにする。その中からクリーチャーを1体選び、${OUT}。表向きにした残りのカードを(?:自分の)?墓地に置く。表向きにしたカードの中にクリーチャーが1枚もない場合、このクリーチャーを(?:自分の)?手札に戻し、表向きにしたカードをすべて(?:自分の)?墓地に置く$`))))
    spec = { zones: [], count: 1, deckTop: { count: n(m[1]), pickCreature: true } };
  else if ((m = body.match(new RegExp(`^墓地、マナゾーン、バトルゾーンから自分の(.+?)を1(?:体|枚)ずつ選び、${OUT}$`)))) spec = make(['graveyard', 'mana', 'battle'], m[1], 3, { eachZone: true });
  else if ((m = body.match(new RegExp(`^自分の(.+?)を(\\d+)(?:体|枚)以上、墓地、マナゾーンまたはバトルゾーンから選び、${OUT}$`)))) spec = make(['graveyard', 'mana', 'battle'], m[1], n(m[2]), { atLeast: true });
  else if ((m = body.match(/^バトルゾーンまたは墓地の、?(.+?)(\d+)体の上に重ねつつ(?:バトルゾーンに)?出す$/))) spec = make(['battle', 'graveyard'], m[1], n(m[2]));
  else if ((m = body.match(new RegExp(`^自分のシールドを(\\d+)つ選び、${OUT}$`)))) spec = make(['shield'], '', n(m[1]));
  else if ((m = body.match(/^自分の(マナゾーン|墓地|手札)にある、?(.+?)(\d+)(?:体|枚)の上に重ねつつ(?:バトルゾーンに)?出す$/))) spec = make([EVOLVE_ZONE[m[1]]], m[2], n(m[3]));
  else if ((m = body.match(new RegExp(`^(.+?)を(\\d+)(?:体|枚)(以上)?自分の(マナゾーン|墓地|手札|シールドゾーン)から選び、${OUT}$`)))) spec = make([EVOLVE_ZONE[m[4]]], m[1], n(m[2]), m[3] ? { atLeast: true } : {});
  // 「闇のクリーチャーを2体墓地から選び、このクリーチャーをその上に重ねつつ出す」（墓地進化V：「自分の」を付けない書き方）
  else if ((m = body.match(new RegExp(`^(.+?)を(\\d+)(?:体|枚)(以上)?(マナゾーン|墓地|手札|シールドゾーン)から選び、${OUT}$`)))) spec = make([EVOLVE_ZONE[m[4]]], m[1], n(m[2]), m[3] ? { atLeast: true } : {});
  // 超無限進化：「コストの合計が20以上になるように、進化ではない、コマンドまたはドラゴンいずれかのクリーチャー1体以上の上に置く」
  else if ((m = body.match(/^コストの合計が(\d+)以上になるように、(?:自分の)?(.+?)1体以上の上に置く$/))) spec = make(['battle'], m[2], 1, { atLeast: true, minCostTotal: n(m[1]) });
  else if ((m = body.match(/^進化元のカードが\d+枚以上になるように、(?:自分の)?(.+?)1体以上の上に置く$/))) spec = make(['battle'], m[1], 1, { atLeast: true });
  else if ((m = body.match(/^(?:自分の)?(.+?)を(\d+)体以上重ねた上に置く$/))) spec = make(['battle'], m[1], n(m[2]), { atLeast: true });
  // 旧い進化V：「自分の光のクリーチャー1体と自然のクリーチャー1体を重ねた上に置く」
  else if ((m = body.match(/^自分の(.+?)1体と(.+?)1体を重ねた上に置く$/))) {
    const slots = [evolveFilter(m[1]), evolveFilter(m[2])];
    spec = slots[0] && slots[1] ? { zones: ['battle'], count: 2, slots: slots as CardFilter[] } : null;
  }
  else if ((m = body.match(/^(.+?)(?:いずれか)?(\d+)体を重ねた上に置く$/))) spec = make(['battle'], m[1], n(m[2]));
  else if ((m = body.match(/^(?:自分の)?(.+?)(\d+)体(以上)?の上に置く$/))) spec = make(['battle'], m[1], n(m[2]), m[3] ? { atLeast: true } : {});
  return spec && { spec, star: label.includes('スター'), gneo: label.includes('G-NEO') };
}

/** 補足説明がない時に使う、S級侵略の種類ごとの使えるゾーン */
const S_CLASS_ZONES: Record<string, { zones: NonNullable<AttackSwap['zones']>; cardOnly?: boolean }> = {
  宇宙: { zones: ['battle'], cardOnly: true },
  不死: { zones: ['graveyard'] },
  原始: { zones: ['mana'] },
  轟速: { zones: ['graveyard', 'battle'] },
  天災: { zones: ['battle', 'graveyard', 'mana'], cardOnly: true },
};

/**
 * S級侵略で手札のほかに使えるゾーンを、補足説明「自分の手札か墓地、またはバトルゾーンにあるこのクリーチャーを」から読む。
 * 補足説明がなければ種類名（[不死] など）から決める。どちらも分からなければ null（手動）
 */
function sClassZones(line: string, variant: string): { zones: NonNullable<AttackSwap['zones']>; cardOnly?: boolean } | null {
  const raw = line.normalize('NFKC').replace(/\s+/g, '');
  const m = raw.match(/\(([^()]*?)にあるこの(カード|クリーチャー)をその(?:クリーチャーの)?上に(?:重ね|置い)/);
  if (m) {
    const zones: NonNullable<AttackSwap['zones']> = [];
    if (m[1].includes('墓地')) zones.push('graveyard');
    if (m[1].includes('マナゾーン')) zones.push('mana');
    if (m[1].includes('バトルゾーン')) zones.push('battle');
    // 「このカードを」はカードだけ（下のカードは残る）、「このクリーチャーを」は下のカードごと移す
    return { zones, ...(m[2] === 'カード' && zones.includes('battle') ? { cardOnly: true } : {}) };
  }
  const v = variant.replace(/\(.*\)$/, '');
  return S_CLASS_ZONES[v] ?? null;
}

/** 侵略・革命チェンジの条件「火のコスト3以上の、コマンドまたはドラゴン」を読む */
function parseSwapCondition(text: string): CardFilter | null {
  // 「コスト3以上のアーマードまたはコスト3以上のメカ」：それぞれに条件が付いた2つ以上の条件のどれか
  const parts = text.split('または');
  if (parts.length >= 2 && parts.every((p) => /^(?:コスト|パワー)\d+以[上下]の.|^(?:光|水|闇|火|自然)の[^のをにがで]+$/.test(p))) {
    const anyOf = parts.map((p) => parseSwapCondition(p));
    if (anyOf.some((f) => !f)) return null;
    return { anyOf: anyOf as CardFilter[] };
  }
  // 「コスト7以上の名前に《ボルシャック》とある多色クリーチャー」：名前の条件を外して残りを読む
  const nm = text.match(/名前に《([^》]+)》とある/);
  if (nm) {
    const rest = text.replace(nm[0], '').replace(/、/g, '').replace(/・?クリーチャー$/, '');
    const filter: CardFilter = { nameIncludes: nm[1] };
    if (rest && !parseMods(rest.endsWith('の') ? rest : `${rest}の`, filter)) return null;
    return filter;
  }
  // 「ジャイアント、ミステリー・トーテム、またはスノーフェアリー」→「…または…または…」（「〜の、」の読点はそのまま消す）
  const t = civList(text).replace(/(?<!の)、(?:または)?/g, 'または').replace(/、/g, '').replace(/・?クリーチャー$/, '');
  const filter: CardFilter = {};
  const k = t.lastIndexOf('の');
  const mods = k >= 0 ? t.slice(0, k + 1) : '';
  const tail = k >= 0 ? t.slice(k + 1) : t;
  // 「ジョーカーズまたはレクスターズの、クリーチャー」
  const racesOnly = mods.match(/^([^のをにがで「」光水闇火自然]+)の$/);
  // 「パワー12000以上の」はパワーの条件（種族ではない）
  if (racesOnly && (!tail || tail === 'クリーチャー') && !/^(?:パワー|コスト)\d/.test(racesOnly[1])) {
    setRaces(filter, racesOnly[1]);
    return filter;
  }
  // 「ドラゴンまたは火の、クリーチャー」：種族か文明のどちらか
  const mixed = mods.match(/^([^のをにがで「」]+)の$/);
  if (mixed && (!tail || tail === 'クリーチャー') && mixed[1].includes('または') && mixed[1].split('または').some((x) => !CIV[x])) {
    const anyOf: CardFilter[] = mixed[1].split('または').map((x) => (CIV[x] ? { civilization: CIV[x] } : { race: x }));
    return { anyOf };
  }
  if (!parseMods(mods, filter)) return null;
  // 「進化コマンド」「進化クリーチャー」：進化であることと、残りの種族
  const race = tail.replace(/^進化/, '');
  if (race !== tail) filter.evolution = true;
  if (race && race !== 'クリーチャー') {
    if (!/^[^、のをにがで「」]+$/.test(race)) return null;
    setRaces(filter, race);
  }
  return filter;
}

/** 「このクリーチャーが破壊される時、墓地に置くかわりに自分のマナゾーンに置く」 */
function parseReplacement(t: string): ReplacementAbility | null {
  // 「自分のクリーチャーが離れる時、かわりにマナゾーンに置いてもよい」「自分のクリーチャーが破壊される時、〜あれば、そのクリーチャーを墓地に置くかわりに手札に戻す」
  const own = t.match(/^自分の(他の)?(.*?)クリーチャーが(破壊される|バトルゾーンを離れる|離れる)時、(?:(.+?(?:あれば|なら|いれば))、)?(?:そのクリーチャーを、?)?((?:墓地に置く|バトルゾーンを離れる)?かわりに.+)$/);
  if (own && !/封印|シールドを\d+つ手札/.test(own[5])) {
    const base = parseReplacement(`このクリーチャーが${own[3]}時、${own[5]}`);
    if (!base || base.instead === 'stay' || base.instead === 'destroySelf') return null;
    const filter: CardFilter = {};
    if (!parseMods(own[2], filter)) return null;
    let condition: Condition | undefined;
    if (own[4]) {
      const c = splitCondition(`${own[4]}、x`);
      if (!c.condition || c.body !== 'x') return null;
      condition = c.condition;
    }
    return { ...base, subject: own[1] ? 'otherOwn' : 'anyOwn', ...(Object.keys(filter).length ? { filter } : {}), ...(condition ? { condition } : {}) };
  }
  const abyssOwn = t.match(/^自分のアビスが(破壊される|バトルゾーンを離れる|離れる)時、(かわりに.+)$/);
  if (abyssOwn) {
    const base = parseReplacement(`このクリーチャーが${abyssOwn[1]}時、${abyssOwn[2]}`);
    return base && base.instead === 'payCards' ? { ...base, subject: 'anyOwn', filter: { race: 'アビス' } } : null;
  }
  // 真・エスケープ：「このクリーチャーが離れる時、かわりに自分のシールドを2つ手札に加えてもよい。ただし、その「S・トリガー」は使えない」
  // マナ武装：「自分のクリーチャーが離れる時、自分のマナゾーンに光のカードが5枚以上あれば、かわりに〜」
  const esc = t.match(/^(?:マナ武装\s?\d+[:：])?(この|自分の(他の)?)クリーチャーが(破壊される|バトルゾーンを離れる|離れる)時、(?:(.+?(?:あれば|なら))、)?かわりに、?自分のシールドを(\d+)つ手札に加え(てもよい|る)(?:。(?:ただし、)?その「S・トリガー」は使えない)?$/);
  if (esc) {
    let condition: Condition | undefined;
    if (esc[4]) {
      const c = splitCondition(`${esc[4]}、x`);
      if (!c.condition || c.body !== 'x') return null;
      condition = c.condition;
    }
    return {
      event: esc[3] === '破壊される' ? 'destroyed' : 'leaveBattle',
      subject: esc[1] === 'この' ? 'self' : esc[2] ? 'otherOwn' : 'anyOwn',
      instead: 'escape',
      count: n(esc[5]),
      ...(esc[6] === 'てもよい' ? { optional: true } : {}),
      ...(condition ? { condition } : {}),
    };
  }
  if (/^このクリーチャーが(?:バトルゾーンを)?離れる時、かわりにこのクリーチャーの禁断コアを2枚、このカードの下に置いてもよい。そうしたら、自分のシールドを1つ墓地に置く$/.test(t)) return { event: 'leaveBattle', subject: 'self', instead: 'forbiddenCores', optional: true };
  const seal = t.match(/^自分の(他の)?(.*?)クリーチャーが(破壊される|バトルゾーンを離れる|離れる)時、かわりに(?:そのクリーチャーに)?封印を(?:1つ)?付ける$/);
  if (seal) {
    const filter: CardFilter = {};
    if (!parseMods(seal[2], filter)) return null;
    return { event: seal[3] === '破壊される' ? 'destroyed' : 'leaveBattle', subject: seal[1] ? 'otherOwn' : 'anyOwn', instead: 'seal', ...(Object.keys(filter).length ? { filter } : {}) };
  }
  // 《大魔王 ウラギリダムス》：離れる時または自分がゲームに負ける時、かわりにこのクリーチャーの下に重ねたカードを5枚、山札の下に置いてもよい
  const underBack = t.match(/^このクリーチャーが(?:バトルゾーンを)?離れる時(または自分がゲームに負ける時)?、かわりにこのクリーチャーの下に重ねたカードを(\d+)枚、?(?:好きな順序で)?(?:自分の)?山札の(?:一番)?下に置(?:く|いてもよい)$/);
  if (underBack) return { event: 'leaveBattle', subject: 'self', instead: 'underToDeckBottom', count: n(underBack[2]), optional: true, ...(underBack[1] ? { alsoLose: true } : {}) };
  // 「自分のジョーカーズが離れる時、かわりに自分のシールドを1つ手札に加えてもよい。その「S・トリガー」は使えない」
  const escR = t.match(/^自分の(他の)?([^、。]+?)が(破壊される|バトルゾーンを離れる|離れる)時、かわりに、?自分のシールドを(\d+)つ手札に加え(てもよい|る)(?:。(?:ただし、)?その「S・トリガー」は使えない)?$/);
  if (escR && !/クリーチャー$/.test(escR[2])) {
    const filter: CardFilter = {};
    if (!parseSubject(escR[2], filter)) return null;
    return { event: escR[3] === '破壊される' ? 'destroyed' : 'leaveBattle', subject: escR[1] ? 'otherOwn' : 'anyOwn', filter, instead: 'escape', count: n(escR[4]), ...(escR[5] === 'てもよい' ? { optional: true } : {}) };
  }
  // 《インフィニティ・ドラゴン》「自分のドラゴンがバトルゾーンを離れる時、自分の山札の1枚目を墓地に置く。そのカードがドラゴンまたはファイアー・バードであれば、自分のドラゴンはバトルゾーンを離れずにとどまる」
  const mill = t.match(/^自分の(他の)?([^、。]+?)が(破壊される|バトルゾーンを離れる|離れる)時、自分の山札の(?:1枚目|上から1枚目|一番上のカード)を墓地に置く。そのカードが(.+?)であれば、(?:自分の)?\2は(?:バトルゾーンを)?離れずに(?:バトルゾーンに)?とどまる。?$/);
  if (mill) {
    const filter: CardFilter = {};
    const millFilter: CardFilter = {};
    if (!parseSubject(mill[2], filter) || !parseSubject(mill[4], millFilter)) return null;
    delete millFilter.cardType;
    return { event: mill[3] === '破壊される' ? 'destroyed' : 'leaveBattle', subject: mill[1] ? 'otherOwn' : 'anyOwn', filter, instead: 'millCheck', millFilter };
  }
  // 「各ターンに一度、このクリーチャーが離れる時、かわりに〜」
  const once = t.match(/^各ターンに(?:1|一)度、(.+)$/);
  if (once) {
    const inner = parseReplacement(once[1]);
    return inner && { ...inner, oncePerTurn: true };
  }
  const m = t.match(/^このクリーチャーが(破壊される|バトルゾーンを離れる|離れる)時、(?:(.+?(?:ければ|あれば|なら))、)?(?:墓地に置く|バトルゾーンを離れる)?かわりに、?(.+)$/);
  if (!m) return null;
  let midCond: Condition | undefined;
  if (m[2]) {
    const c = splitCondition(`${m[2]}、x`);
    if (!c.condition || c.body !== 'x') return null;
    midCond = c.condition;
  }
  const { text, optional } = stripOptional(m[3].replace(/^(?:自分の|持ち主の)/, ''));
  const event = m[1] === '破壊される' ? 'destroyed' : 'leaveBattle';
  const withCond = (r: ReplacementAbility): ReplacementAbility => (midCond ? { ...r, condition: midCond } : r);
  // かわりに自分のカードを動かす
  // 「名前に《ボルシャック》とあるカードを3枚、自分のマナゾーンから墓地に置く」：条件つきも
  let pm = text.match(/^(.*?)カードを(\d+)枚、?(?:自分の)?(マナゾーン|手札|墓地)から(?:自分の)?(墓地|山札の(?:一番)?下)に置く$/);
  if (pm) {
    const filter: CardFilter = {};
    if (!parseMods(pm[1], filter)) return null;
    return withCond({ event, subject: 'self', instead: 'payCards', pay: { from: ZONE_WORD[pm[3]] as 'mana', count: n(pm[2]), ...(Object.keys(filter).length ? { filter } : {}), to: pm[4] === '墓地' ? 'graveyard' : 'deckBottom' }, ...(optional ? { optional: true } : {}) });
  }
  pm = text.match(/^(?:自分の)?手札を(\d+)枚捨てる$/);
  if (pm) return withCond({ event, subject: 'self', instead: 'payCards', pay: { from: 'hand', count: n(pm[1]), to: 'graveyard' }, ...(optional ? { optional: true } : {}) });
  pm = text.match(/^(?:自分の)?手札にある(.*?)(クリーチャー|呪文|カード)を(\d+)(?:体|枚)捨てる$/);
  if (pm) {
    const filter: CardFilter = pm[2] === 'カード' ? {} : { cardType: pm[2] === '呪文' ? 'spell' : 'creature' };
    if (!parseMods(pm[1], filter)) return null;
    return withCond({ event, subject: 'self', instead: 'payCards', pay: { from: 'hand', count: n(pm[3]), ...(Object.keys(filter).length ? { filter } : {}), to: 'graveyard' }, ...(optional ? { optional: true } : {}) });
  }
  pm = text.match(/^(.*?)(呪文|クリーチャー|カード)を(\d+)枚、?(?:自分の)?墓地から(?:自分の)?山札の(?:一番)?下に置く$/);
  if (pm) {
    const filter: CardFilter = pm[2] === 'カード' ? {} : { cardType: pm[2] === '呪文' ? 'spell' : 'creature' };
    if (!parseMods(pm[1], filter)) return null;
    return withCond({ event, subject: 'self', instead: 'payCards', pay: { from: 'graveyard', count: n(pm[3]), ...(Object.keys(filter).length ? { filter } : {}), to: 'deckBottom' }, ...(optional ? { optional: true } : {}) });
  }
  pm = text.match(/^(?:自分の)?手札を(\d+)枚、?(?:自分の)?山札に加えてシャッフルする$/);
  if (pm) return withCond({ event, subject: 'self', instead: 'payCards', pay: { from: 'hand', count: n(pm[1]), to: 'deckShuffle' }, ...(optional ? { optional: true } : {}) });
  pm = text.match(/^(?:自分の)?山札の上から(\d+)枚を(?:自分の)?墓地に置く$/);
  if (pm) return withCond({ event, subject: 'self', instead: 'payCards', pay: { from: 'deckTop', count: n(pm[1]), to: 'graveyard' }, ...(optional ? { optional: true } : {}) });
  const INSTEAD: Record<string, ReplacementAbility['instead']> = {
    手札に戻す: 'toHand',
    手札に加える: 'toHand',
    マナゾーンに置く: 'toMana',
    山札の下に置く: 'toDeckBottom',
    山札の一番下に置く: 'toDeckBottom',
    山札の上に置く: 'toDeckTop',
    山札の一番上に置く: 'toDeckTop',
    シールド化する: 'toShield',
    裏向きにして自分のシールドに加える: 'toShield',
    裏向きにしてシールドに加える: 'toShield',
    シールドゾーンに裏向きにして置く: 'toShield',
    バトルゾーンにとどまる: 'stay',
    とどまる: 'stay',
    他のクリーチャーを1体破壊する: 'destroyOther',
    コストが小さいほうに裏返す: 'unflip',
    フォートレス側に裏返す: 'unflip',
    クロスギア側に裏返す: 'unflip',
  };
  const instead = INSTEAD[text];
  if (!instead) return null;
  return withCond({ event, subject: 'self', instead, ...(optional ? { optional: true } : {}) });
}

/** 能力の行が手動になる理由（読み取りの改良のための調査用） */
export function explainManual(line: string, kind: 'creature' | 'spell' | 'other', options: string[] = []): string {
  const t = normalizeText(line);
  if (kind === 'other') return 'other-type';
  const label = t.match(/^([^、。:：]{1,20})[:：]/);
  if (label) return `label:${label[1].replace(/\d+/g, 'N')}`;
  if (isUnsafe(t)) return 'mark';
  const trig = kind === 'creature' ? parseTrigger(t) : null;
  if (!trig && kind === 'creature') return `static:${t}`;
  const { body } = splitCondition(trig ? trig.rest : t);
  if (body === null) return 'condition';
  failedAt = null;
  refCtx.event = !!trig?.subject;
  refCtx.chosen = false;
  const g = parseBody(body, options.map(normalizeText));
  refCtx.event = false;
  return g ? 'ok' : `sentence:${failedAt ?? '?'}`;
}
