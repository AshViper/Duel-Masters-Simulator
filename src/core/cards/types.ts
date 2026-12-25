// カードの基本情報（カードデータ）の型定義。
// 対戦中の個体情報は engine/types.ts の CardInstance で別に管理する。

export const CIVILIZATIONS = ['light', 'water', 'darkness', 'fire', 'nature', 'zero'] as const;
export type Civilization = (typeof CIVILIZATIONS)[number];

export const CIV_LABEL: Record<Civilization, string> = {
  light: '光',
  water: '水',
  darkness: '闇',
  fire: '火',
  nature: '自然',
  zero: '無色',
};

/** field：D2フィールドなど。唱えるとバトルゾーンに置かれ、クリーチャーではない */
/** cell：ディメンジョン・セル。単独では使えず、合体した時だけクリーチャーになる面 */
/** tamaseed：タマシード。呪文でもクリーチャーでもない独自の種類で、使うとバトルゾーンに置かれる */
export const CARD_TYPES = ['creature', 'evolution', 'spell', 'field', 'tamaseed', 'cell'] as const;
export type CardType = (typeof CARD_TYPES)[number];

export const CARD_TYPE_LABEL: Record<CardType, string> = {
  creature: 'クリーチャー',
  evolution: '進化クリーチャー',
  spell: '呪文',
  field: 'フィールド',
  tamaseed: 'タマシード',
  cell: 'ディメンジョン・セル',
};

/** 効果の自動処理対応状況。manual のカードはエンジンが勝手に処理しない。 */
export type SupportLevel = 'full' | 'real' | 'partial' | 'manual';

export const SUPPORT_LABEL: Record<SupportLevel, string> = {
  full: '自動処理対応',
  real: '実物が必要',
  partial: '一部手動',
  manual: '手動処理',
};

/** 実物（未開封パック・本・体の動き・会場）がないと解決できない文。手動には数えない */
export const isRealWorldText = (text: string): boolean =>
  /未開封|sealed Duel Masters|叫びながら|」と叫んで|頭の上|この会場にいる|DUEL MASTERS CARD CHRONICLE|自分の孫/.test(text);

/** 手動の印が要るカードか（実物だけが残るカードは手動ではない） */
export const needsManual = (c: { support: SupportLevel }): boolean => c.support === 'partial' || c.support === 'manual';

export type ZoneName = 'deck' | 'hand' | 'mana' | 'shield' | 'battle' | 'graveyard' | 'hyperspatial' | 'grZone' | 'seal' | 'abyss';

export const ZONE_LABEL: Record<ZoneName, string> = {
  deck: '山札',
  hand: '手札',
  mana: 'マナゾーン',
  shield: 'シールドゾーン',
  battle: 'バトルゾーン',
  graveyard: '墓地',
  hyperspatial: '超次元ゾーン',
  abyss: '深淵ゾーン',
  grZone: '超GRゾーン',
  seal: '封印',
};

/** カードの絞り込み条件（効果の対象・常在効果の範囲などで共用） */
export interface CardFilter {
  /** 効果の発生源に付いているオーラ */
  attachedToSource?: boolean;
  /** 付いているオーラがこの枚数以上 */
  minAuras?: number;
  /** 発生源（クロスギア）をクロスしたクリーチャー以下のパワー */
  atMostHostPower?: boolean; /** 付けた先のオーラのコストの合計より小さい */ ltHostAuraCost?: boolean;
  /** このターン、持ち主のクリーチャーで最初に破壊された */
  firstDestroyedOfTurn?: boolean;
  sameNameAsChosen?: boolean;
  /** 持ち主の墓地にあるクリーチャーと同じ名前 */
  nameInOwnerGrave?: boolean;
  /** 【○・ソウル】を持つ（ドッペルは全ソウルを持つので「同じソウル」もこれで足りる） */
  soul?: boolean;
  /** extremePower をタップしているクリーチャーの中で比べる */
  extremeAmongTapped?: boolean;
  /** 発生源（クロスギア）と同じクリーチャーにクロスされている（発生源自身も含む） */
  crossedBesideSource?: boolean;
  maxPower?: number;
  /** パワーの最後の三桁がこの値 */
  powerLast3?: number;
  minPower?: number;
  maxCost?: number;
  minCost?: number;
  civilization?: Civilization;
  /** いずれかの文明を持つ（「光または自然の」） */
  civilizations?: Civilization[];
  cardType?: CardType;
  /** NEOクリーチャー（NEO進化を持つ） */
  neo?: boolean;
  /** 効果の発生源を進化元にできる（「このクリーチャーから進化できる」） */
  evolvesOntoSource?: boolean;
  /** race に加えて、この種族も持つ */
  alsoRace?: string;
  /** 直前に選んだカードよりコストが小さい */
  ltChosenCost?: boolean;
  /** 直前に選んだカードよりパワーが小さい */
  ltChosenPower?: boolean;
  /** 発生源よりパワーが小さい */
  ltSourcePower?: boolean;
  race?: string;
  /** いずれかの種族を持つ（「AまたはB」） */
  races?: string[];
  /** 進化ではない */
  nonEvolution?: boolean;
  /** 表向きのカード：バトルゾーンのカード、表向きのシールド、裏向きでないマナ */
  openCard?: boolean;
  /** 直前に選んだカードのいずれかと同じコスト */
  costInChosen?: boolean;
  /** 持ち主のクリーチャーの中でコストが一番小さい */
  lowestCost?: boolean;
  /** そのゾーンにある持ち主のカードの中でコストが一番大きい（手札を見て選ぶ時） */
  highestCostInZone?: boolean;
  /** そのゾーンにあるカードの中で、コストが一番大きい */
  highestCost?: boolean;
  /** 「EXライフ」でシールド化したシールド */
  exShieldOnly?: boolean;
  /** 効果の発生源と同じ種族を持つ */
  raceOfSource?: boolean;
  /** 発生源のカードと同じ文明を持つ */
  sharesCivSource?: boolean;
  /** 発生源の持ち主のバトルゾーンのいずれかのクリーチャーと同じ文明を持つ（発生源自身を除く） */
  sharesCivSourceSide?: boolean;
  /** コストが奇数（1）か偶数（0） */
  costParity?: 0 | 1;
  /** 同じコストを持つ自分の他のクリーチャーがバトルゾーンにない */
  uniqueCostInBattle?: boolean;
  /** ツインパクト */
  twinpact?: boolean;
  /** ツインパクトで、クリーチャー側のコストが呪文側のコスト以上 */
  creatureCostGeSpell?: boolean;
  /** 超化獣（ハイパーモードを持つクリーチャー） */
  hyperForm?: boolean;
  /** ハイパーモードを解放している */
  hyperMode?: boolean;
  /** 指定のキーワード能力を持つ（「「ブロッカー」を持つ」） */
  hasKeyword?: keyof Keywords;
  /** ビクトリー・アイコンを持つ（公式データのレアリティが VIC・WVC） */
  victoryIcon?: boolean;
  /** 多色 */
  multicolor?: boolean;
  tapped?: boolean;
  untapped?: boolean;
  /** このターンのアンタップ・ステップでアンタップした */
  untappedAtStart?: boolean;
  /** このターンにアンタップした */
  untappedThisTurn?: boolean;
  /** 効果の発生源自身を除く */
  excludeSelf?: boolean;
  /** 進化クリーチャー */
  evolution?: boolean;
  /** 持ち主のクリーチャーの中で一番パワーが大きい（highest）／小さい（lowest） */
  /** extremePower をアンタップしているクリーチャーの中で比べる */
  extremeAmongUntapped?: boolean;
  /** extremePower を両者のクリーチャーの中で比べる（targetCandidates が owner: 'any' の時に付ける） */
  extremeAmongBoth?: boolean;
  extremePower?: 'highest' | 'lowest';
  /** 効果の発生源（このクリーチャー）とパワー・コストを比べる（「このクリーチャーよりパワーが小さい」） */
  relativeToSource?: { stat: 'power' | 'cost'; cmp: 'less' | 'greater' | 'le' | 'eq' };
  /** 効果の発生源の持ち主のバトルゾーンにあるクリーチャーと同じコスト */
  sameCostAsSourceSide?: boolean;
  /** 名前にこの文字列を含む（「名前に《ボルメテウス》とある」） */
  nameIncludes?: string;
  /** コストが持ち主のマナゾーンのカードの枚数より大きい（「相手のマナゾーンにあるカードの枚数よりコストが大きい相手のクリーチャー」） */
  costAboveOwnerMana?: boolean;
  /** コストが、自分のマナゾーンの枚数＋この値と同じ */
  costIsOwnManaPlus?: number;
  /** このイラストレーターの絵のカード */
  illustratorIs?: string;
  /** 効果の発生源（オーラ）を付けているクリーチャー */
  hostOfSource?: boolean;
  /** 直前に選んだ（動かした）カードとコストを比べる：eq 同じ／le 以下（「その捨てたカードと同じコストの」「そのクリーチャー以下のコストの」） */
  refCost?: 'eq' | 'le' | 'lt';
  /** 自分のバトルゾーンのどのクリーチャーともコストが異なる */
  costNotInOwnBattle?: boolean;
  /** 直前に選んだ（動かした）カードのコスト＋N と同じコスト（「それよりコストが1大きい」） */
  refCostPlus?: number;
  /** 直前に選んだ（動かした）カードと同じ文明を持つ（「その捨てたカードと同じ文明を持つ」） */
  refCivs?: boolean;
  /** 選んだ数字と同じコスト（「数字を1つ選ぶ。その数字と同じコストの〜」） */
  costIsChosenNumber?: boolean;
  /** 効果の発生源自身だけ（「このクリーチャーに封印を付ける」） */
  selfOnly?: boolean;
  /** 裏向きのカード（マナゾーンの裏向きのカード、裏向きのシールド） */
  faceDown?: boolean;
  /** 表向きのカード（バトルゾーンのカード、表向きのシールドなど） */
  faceUp?: boolean;
  /** カードの種類名にこの文字列を含む（「ミリオン・フレイム」など、エンジンの種類にない種類） */
  typeLabelIncludes?: string;
  /** このうちのどれかに合うもの（「呪文または名前に《X》とあるカード」） */
  anyOf?: CardFilter[];
  /** この条件に合わないもの（「闇ではない」「ドラゴンではない」「多色ではない」） */
  not?: CardFilter;
  /** このターンにバトルゾーンに出た（「出たターン」） */
  enteredThisTurn?: boolean;
  /** このターン攻撃したクリーチャー */
  attackedThisTurn?: boolean;
  /** いまブロックしているクリーチャー */
  blocking?: boolean;
  /** 「このクリーチャーがバトルゾーンに出た時」で始まる能力（出た時の誘発）を持つ */
  hasOnSummonAbility?: boolean;
  /** クロスギアがクロスされている（「クロスギアをクロスしているクリーチャー」） */
  crossed?: boolean;
  /** 効果の発生源（クロスギア）をクロスしたクリーチャーと同じ種族を持つ */
  sameRaceAsEquipped?: boolean;
  /** 効果の発生源（クロスギア）をクロスしたクリーチャーと同じ名前 */
  sameNameAsEquipped?: boolean;
  /** コストが、発生源の持ち主から数えた数以下（「自分のマナゾーンにあるカードの枚数以下のコストを持つ」） */
  maxCostCount?: Quantity;
  /** maxCostCount を「より小さい」にする */
  maxCostStrict?: boolean;
  /** いま攻撃しているクリーチャーよりコストが小さい（攻撃中でなければ合うものはない） */
  ltAttackerCost?: boolean;
  /** いま攻撃しているクリーチャー */
  isAttacker?: boolean;
  /** コストが、発生源の持ち主から数えた数より小さい（「自分のマナゾーンにあるツインパクトカードの枚数よりコストの小さい」） */
  costBelowCount?: Quantity;
  /** 効果の発生源（このクリーチャー）がバトルゾーンを離れた時に、その下にあったカード（「下にあったカード」） */
  wasUnderSource?: boolean;
  /** コストが、直前に選んだカードのコストの合計以下（「そのJトルネードされたクリーチャーのコストの合計以下のコストを持つ」） */
  maxCostSumOfChosen?: boolean;
  /** 「そのカードよりコストが小さい」：直前に動かした・選んだカード（lastChosen）よりコストが小さい */
  ltCostOfChosen?: boolean;
  /** 直前に選んだ（表向きにした）カードよりパワーが小さい */
  ltPowerOfChosen?: boolean;
  /** 直前に選んだカードのどれか以上のコスト */
  geCostOfChosen?: boolean;
  /** 直前に選んだカードの一番大きいコスト以上 */
  geMaxCostOfChosen?: boolean;
  /** 攻撃しているクリーチャーと同じコスト */
  costOfAttacker?: boolean;
  /** 下のカードがこの枚数以上 */
  minUnder?: number;
  /** その出来事の能力を持つ（キズナ：[P] 能力を持つクリーチャー） */
  hasAbilityWhen?: TriggerEvent;
  /**
   * 誘発の原因になったカードと比べる（「こうして捨てたカード以下のコストの」「それよりパワーの小さい」）。
   * エンジンが誘発の時に maxCost / maxPower に置き換える（置き換えられなければ何にも合わない）
   */
  subjectRel?: { stat: 'cost' | 'power'; cmp: 'le' | 'lt' | 'oneLess' | 'oneMore' | 'eq' };
  /** 誘発の原因になったクリーチャーと同じ種族を持つ（エンジンが races に置き換える） */
  sameRaceAsSubject?: boolean;
  /** エンジン内部用：このカードは除く */
  notIids?: string[];
  /** このターンに墓地に置かれた */
  putToGraveThisTurn?: boolean;
  /** このターンに破壊された */
  destroyedThisTurn?: boolean;
  /** そのゾーンからバトルゾーンに出た（「自分の山札からクリーチャーが出た時」） */
  enteredFrom?: ZoneName;
  /** この文明をすべて持つ */
  civilizationsAll?: Civilization[];
  /** カードの種類名にこの文字列を含まない */
  typeLabelExcludes?: string;
  /** 自分のマナゾーンにあるクリーチャーと同じ名前 */
  nameInOwnMana?: boolean;
  /** 持ち主のシールドゾーンの表向きのクリーチャーと同じ名前 */
  nameInOwnerFaceUpShield?: boolean;
  /** 誘発したクリーチャーと同じ名前（エンジンが nameIncludes に置き換える） */
  sameNameAsSubject?: boolean;
  /** コストが、直前に選んだ（動かした）カードの枚数以下（「こうして山札の下に置かれたカードの枚数以下のコストを持つ」） */
  maxCostChosenCount?: boolean;
  /** その名前を含む別の使い方（「B・A・D」「J・O・E」）を持つ */
  altPlayName?: string;
  /** その使い方（ビビッドローなど）で出た・唱えた */
  enteredByAlt?: string;
  /** バトルゾーンにあるカードと同じ名前 */
  nameInBattle?: boolean;
  /** 文明がすべて、持ち主のマナゾーンにある */
  civsInOwnerMana?: boolean;
  /** 持ち主のマナゾーンのカードと、同じ文明を1つでも持つ */
  sharesCivOwnerMana?: boolean;
  /** 名前がこの文字列と同じ（「《ボルメテウス・武者・ドラゴン》に」。名前に含むだけのカードは合わない） */
  nameEquals?: string;
  /** 発生源が「選んだ名前」のカード */
  nameIsChosen?: boolean;
  /** この種族（部分一致）のクリーチャーから進化する進化クリーチャー */
  evolvesFromRace?: string;
  /** 発生源のクリーチャーにクロスしているクロスギア */
  crossedToSource?: boolean;
  /** 発生源が選んだ種族を持つ */
  raceIsChosen?: boolean;
  /** 種族の名前がちょうどこれ（エンジン内部用：raceIsChosen を、選んだ種族に決めたもの） */
  raceEquals?: string;
  /** 発生源が出る時にシールド化したカード（《秘王邪伏 メモッタ》） */
  copyShield?: boolean;
  /** シールド：下に重ねたカードも含めて、表向きのカードがない */
  noFaceUpShield?: boolean;
  /** 発生源にクロスされているギア */
  crossedOnSource?: boolean;
  /** G・リンクしているゴッド（代表のカード） */
  godLinked?: boolean;
  /** 直前に選んだカードと同じ文明を持つ */
  civOfChosen?: boolean;
  /** 使う面のテキストにこの言葉がある（「「ナイト・マジック」を持つ呪文」） */
  textIncludes?: string;
  /** 「次にアンタップしない」がまだ付いていない */
  willUntap?: boolean;
  /** バトルゾーンのクリーチャーの中で、パワーが一番小さい */
  lowestPower?: boolean;
  /** 直前に選んだカードではない */
  notLastChosen?: boolean;
  /** レアリティ（「ベリーレアとスーパーレアのカード」） */
  rarities?: string[];
  /** 持ち主の墓地にある呪文のどれかと同じ文明を持つ（《超電磁マクスウェル Z》） */
  sharesCivOwnerGraveSpell?: boolean;
  /** カードに能力が書かれていない */
  vanilla?: boolean;
  /** コストが、発生源の呪文を唱える時にタップしたマナの枚数以下 */
  maxCostPaidMana?: boolean;
  /** 名前が互いに異なるように選ぶ */
  distinctNames?: boolean;
}

/** 効果の対象指定 */
export interface TargetSpec {
  sameNameAsChosen?: boolean;
  maxPowerOfChosen?: boolean;
  /** パワーが、直前に選んだクリーチャーのパワーの合計以下 */
  maxPowerSumOfChosen?: boolean;
  /** マナゾーンでタップして召喚したこの種族のいずれかより、パワーが小さい */
  maxPowerBelowPaid?: string;
  /** パワーが、発生源より小さい */
  maxPowerBelowSource?: boolean;
  /** パワーの合計が、効果の発生源（このクリーチャー）のパワー以下になるように選ぶ */
  maxTotalPowerOfSource?: boolean;
  /** 合計パワーが、直前に選んだクリーチャーのパワー以下 */
  maxTotalPowerOfChosen?: boolean;
  owner: 'self' | 'opponent' | 'any';
  zone: 'battle' | 'mana' | 'shield' | 'graveyard' | 'hand' | 'deck' | 'hyperspatial' | 'abyss';
  /** 「自身のカードをすべて」：そのゾーンのカードを例外なく（バトルゾーンの禁断の鼓動・封印されたクリーチャー・フィールドも。付いている封印も一緒に動かす） */
  allCards?: boolean;
  /** 'all' は条件に合うものすべて（選択なし） */
  count: number | 'all';
  /** 選んだカードのコストの合計の上限（「コストの合計がN以下になるように」） */
  maxTotalCost?: number;
  /** 選んだカードのコストの合計がこれに満たなければ、何も選ばなかったことにする（「コストの合計が7以上になるように好きな数」） */
  minTotalCost?: number;
  /** 選んだカードのコストの合計が、直前に選んだ（捨てた）カードのコスト以下になるように */
  maxTotalCostOfChosen?: boolean;
  /** コスト合計の上限を数で決める */
  maxTotalCostCount?: Quantity;
  /** 直前に選んだ（捨てた）カードのコスト以下だけ（「こうして捨てた手札以下のコストを持つ〜」） */
  maxCostOfChosen?: boolean;
  /** 直前に選んだ枚数まで選ぶ */
  countOfChosen?: boolean;
  /** countOfChosen の数に足す（足した分は必ず選ぶ：「1体選ぶ。その後、〜1枚につき他の1体を選んでもよい」） */
  countPlus?: number;
  /** countOfChosen の数を「ちょうど」選ぶ（省略時は最大） */
  countExact?: boolean;
  /** パワーの合計が、誘発の原因のクリーチャーのパワー未満になるように */
  maxTotalPowerBelowEvent?: boolean;
  /** maxTotalPowerOfSource を「未満」にする（「合計パワーの方が、このクリーチャーのパワーより小さければ」） */
  totalPowerBelowSource?: boolean;
  powerBelowIid?: string;
  /** maxCostOfChosen の上限に足す数 */
  chosenCostPlus?: number;
  /** 持ち主のマナゾーンのカードの枚数以上のコストを持つものだけ（「自身のマナゾーンにあるカードの枚数以上のコストを持つ」） */
  minCostOwnerMana?: boolean;
  /** 選んだカードのコストがすべて異なるように（「コストが異なるクリーチャーを好きな数」） */
  distinctCost?: boolean;
  /** 選んだカードのパワーの合計の上限（「パワーの合計がN以下になるよう」） */
  maxTotalPower?: number;
  /** true なら 0〜count 枚の範囲で選べる（「〜まで」） */
  upTo?: boolean;
  filter?: CardFilter;
  /** 誰が選ぶか。owner は「相手は自分の〜を選ぶ」 */
  chooser?: 'controller' | 'owner' | 'opponent';
  /**
   * 選ばずに決まった相手を指す：event は誘発の原因になったカード（「相手のクリーチャーが出た時、そのクリーチャーは〜」）、
   * chosen は同じ能力で直前に選んだ（動かした）カード（「〜を1体選び、タップする。それはアンタップしない」）
   */
  ref?: 'event' | 'chosen';
  /** 直前に選んだカードを候補から外す（「選ばなかった相手のクリーチャーすべて」） */
  exceptChosen?: boolean;
  /** 誘発の原因になったカードは除く（「自身の他のクリーチャー」） */
  exceptEvent?: boolean;
  /** エンジン内部用：ref: 'event' を誘発の時に決めたカード */
  iids?: string[];
  /** ref で指すカードの中から選ぶ（「その中からカードを1枚」）。選んでも「直前に選んだカード」は変えない */
  refPick?: boolean;
  /** 「それ」などで決まった相手でも、選んだ（動かした）カードとして覚える */
  remember?: boolean;
  /** ref で指すカードが、どのゾーンにあってもよい（「その呪文を相手の墓地から唱える」「選んだ呪文を唱える」） */
  anyZone?: boolean;
  /** zone のほかに選べるゾーン（「自分の手札または墓地から」） */
  extraZones?: TargetSpec['zone'][];
  /** エレメント（バトルゾーンのクリーチャー以外のカード＝フィールド・タマシード・クロスギア・ドラグハートなども含む）から選ぶ */
  element?: boolean;
  /** 候補からこの数だけ選んで残し、残りすべてに行う（「3枚ずつ選び、残りを墓地に置く」）。count は 'all' にする */
  keep?: number;
}

/** 数を数える式（条件判定用） */
export interface Quantity {
  playedThisTurn?: boolean;
  /** zone の代わりに、要塞化している城の枚数を数える */
  castles?: boolean;
  /** このターンにバトルゾーンに出た（entered）／召喚した（summoned）カードを数える（今はいなくても数える） */
  thisTurnLog?: 'entered' | 'summoned';
  /** thisTurnLog で、発生源自身を数えない（「他の」） */
  exceptSource?: boolean;
  /** any: 両方のプレイヤー */
  who: 'self' | 'opponent' | 'any';
  /** under: 効果の発生源（このクリーチャー）の下にあるカード */
  /** seal: 封印（そのプレイヤーのカードに付いている封印） */
  zone: 'battle' | 'mana' | 'shield' | 'graveyard' | 'hand' | 'deck' | 'under' | 'seal' | 'hyperspatial' | 'abyss' | 'grZone';
  /** zone の代わりに、このターンに引いた枚数を数える */
  drawnThisTurn?: boolean;
  /** このターンに唱えた、ほかの呪文の数（解決中の呪文は数えない） */
  otherSpellsThisTurn?: boolean;
  /** このターン捨てた手札の枚数 */
  discardedThisTurn?: boolean;
  /** このターンにブレイクされたシールドの数 */
  shieldsBrokenThisTurn?: boolean;
  /** zone のほかに合わせて数えるゾーン（「バトルゾーンまたはマナゾーンに自分のジョーカーズが4枚以上」「ジョーカーズとマナゾーンにあるジョーカーズ・カードが合計7つ以上」） */
  extraZones?: Array<'battle' | 'mana' | 'shield' | 'graveyard' | 'hand' | 'deck'>;
  filter?: CardFilter;
  /** バトルゾーンを数える時、クリーチャー以外（タマシード・フィールド）も数える */
  withPermanents?: boolean;
  /** 枚数ではなく、異なるコストの種類を数える（「コストが異なる自分のクリーチャー1体につき」） */
  distinctCost?: boolean;
  /** 枚数ではなく、カードタイプの種類を数える */
  distinctTypes?: boolean;
  /** 枚数ではなく、コストの合計 */
  sumCost?: boolean;
  /** このターンに攻撃した回数 */
  attacksThisTurn?: boolean;
  /** 枚数ではなく、文明の種類を「カードごと」でなく全体で数える（「相手のエレメントの文明1つにつき」） */
  distinctCivs?: boolean;
  /** 種族の種類の数（exceptRace は数えない） */
  distinctRaces?: { exceptRace?: string };
  /** zone が under の時、発生源自身も1枚として数える（「このクリーチャーに含まれるカード」＝このクリーチャーと下のカード） */
  includeSource?: boolean;
  /** 直前に選んだクリーチャーに含まれるカードの枚数（クリーチャー自身も数える） */
  inChosen?: boolean;
  /** 発生源にリンクしているカードの枚数（自身は数えない） */
  linkedCards?: boolean;
  /** このターン中に攻撃したクリーチャーの数（2回攻撃しても1体） */
  attackedCreatures?: boolean;
  /** この数に足りない分を数える（「シールドの数が5より少ない分」） */
  shortOf?: number;
}

export type Condition =
  /** このターン、自分のマナゾーンからカードが離れた */
  | { type: 'manaLeftThisTurn' }
  /** このターンに、そのプレイヤーのクリーチャーが min 体以上バトルゾーンを離れた */
  /** このターン、このプレイヤーが攻撃されたのはこれが1回目 */
  | { type: 'firstAttackOnMe' }
  /** このクリーチャーは、このターンまだ攻撃されていない */
  | { type: 'selfUnattackedThisTurn' }
  | { type: 'olCrossed'; n: number } // [OL] 能力の今回の使用が、このターンの n 回目をまたいだ
  | { type: 'hasAura'; min?: number; /** この能力のオーラを付けたクリーチャーを数える */ host?: boolean } // このクリーチャーにオーラが付いている
  | { type: 'leftBattleThisTurn'; who: 'self' | 'opponent'; min: number }
  /** rightPlus: 右辺に足す数（「相手のクリーチャーが自分より4体以上多く」） */
  | { type: 'compare'; /** ホーリー・フィールドの条件 */ holy?: boolean; left: Quantity; op: '>' | '>=' | '<' | '<=' | '=='; right: Quantity | number; rightPlus?: number }
  /** 直前に選んだ（動かした）カードが、すべて異なる名前 */
  | { type: 'chosenDistinctNames' }
  /** このターン、どちらかのシールドがシールドゾーンを離れた */
  | { type: 'shieldLeftThisTurn'; who?: 'self' | 'opponent'; min?: number }
  /** このターン、墓地にカードが置かれた（who の墓地） */
  /** このターン、条件に合うカードがシールドから墓地に置かれた */
  | { type: 'shieldBuriedThisTurn'; filter?: CardFilter }
  | { type: 'gravePutThisTurn'; who: 'self' | 'opponent' | 'any'; min?: number }
  /** 直前の「その中から選ぶ」効果で、何も選ばなかった（「こうして実行しなければ」） */
  | { type: 'didNot' }
  | { type: 'not'; condition: Condition }
  | { type: 'and'; conditions: Condition[] }
  | { type: 'or'; conditions: Condition[] }
  /** このクリーチャーがこのターンに攻撃していた */
  | { type: 'attackedThisTurn' }
  /** このカード自身が進化クリーチャー（「これが進化クリーチャーなら」） */
  | { type: 'selfIsEvolution' }
  /** このクリーチャーが、この名前のすべてとゴッドリンクしている */
  | { type: 'linkedWith'; names: string[] }
  /** いまのターンが追加ターン */
  | { type: 'extraTurnNow' }
  /** このターンにそのプレイヤーが呪文を唱えていた（「そのターン自分が呪文を唱えていれば」） */
  | { type: 'castThisTurn'; who: 'self' | 'opponent' }
  /** このターン、自分の他のクリーチャーがシールドをブレイクした（ターボラッシュ） */
  | { type: 'otherBrokeThisTurn' }
  /**
   * このターンに、そのプレイヤーが min 回以上〜した（attacks: クリーチャーが攻撃した、draws: カードを引いた、played: filter に合うカードを使った）
   * 「このターンに他のクリーチャーが攻撃していなければ」「このターンに自分がカードを2枚以上引いていなければ」は not で包む
   */
  | { type: 'turnTally'; what: 'attacks' | 'draws' | 'played' | 'fromHyper' | 'summons' | 'spells'; who: 'self' | 'opponent'; min: number; filter?: CardFilter }
  /** このターン、クリーチャーを召喚していれば */
  | { type: 'summonedThisTurn'; who: 'self' | 'opponent' }
  /** このターンにそのプレイヤーのシールドが min 個以上ブレイクされた */
  | { type: 'shieldsBrokenThisTurn'; who: 'self' | 'opponent' | 'any'; min: number }
  /** このクリーチャーが、このターンに出た（「このクリーチャーが出たターン、〜」） */
  | { type: 'selfEnteredThisTurn' }
  /** 誘発の原因になったクリーチャーが、コストを支払わずに出ていた（iid はエンジンが誘発の時に入れる） */
  | { type: 'subjectEnteredFree'; iid?: string }
  /** このターンに出たクリーチャーの数が min 以上（who: 誰のクリーチャーか） */
  | { type: 'enteredThisTurn'; who: 'self' | 'opponent' | 'any'; min: number }
  /** 自分がこのターンに、この種族のどれかを出した */
  | { type: 'enteredRaceThisTurn'; races: string[] }
  /** このターン、両プレイヤー合わせて min 体以上、その種族のクリーチャーが出ていた */
  | { type: 'enteredRaceCountThisTurn'; races: string[]; min: number }
  /** 自分の山札の上から count 枚が、すべて条件に合う */
  | { type: 'deckTopAll'; count: number; filter: CardFilter }
  /** このターンに、そのプレイヤーのクリーチャーがコストを支払わずに出ていた */
  | { type: 'enteredFreeThisTurn'; who: 'self' | 'opponent' }
  /** いまの攻撃が、このターン最初の攻撃（ターンプレイヤーのクリーチャーによる攻撃の1回目） */
  | { type: 'firstAttackThisTurn' }
  /** いまの攻撃が、このターンのN回目の攻撃（ターンプレイヤーのクリーチャーによる） */
  | { type: 'nthAttackThisTurn'; n: number }
  /** このターン、そのプレイヤーが名前に name を含むクリーチャーをバトルゾーンに出した */
  | { type: 'enteredNamedThisTurn'; who: 'self' | 'opponent'; name: string }
  /** このクリーチャーにクロスギアがクロスされている（any: 自分のクリーチャーのどれかにクロスされている。min: クロスされている数） */
  | { type: 'crossed'; any?: boolean; min?: number }
  /** このクロスギアのクロス先に、名前に nameIncludes を含む別のカードもクロス（装備）されている */
  | { type: 'hostAlsoGear'; nameIncludes: string }
  /** このクリーチャーは、持ち主がこのゲーム中に最初にバトルゾーンに出したこの名前のカード */
  | { type: 'firstOfName' }
  /** 自分の他のクリーチャーに、クロスギアかウエポンが付いている */
  | { type: 'otherEquipped' }
  /** このカード（クロスギア）がクリーチャーにクロスされている（「このカードがどのクリーチャーにもクロスされていない時」は not で包む） */
  /** hostFilter: クロスしているクリーチャーがこの条件に合う時だけ（「このカードがドラゴンまたはサムライにクロスされている時」） */
  | { type: 'gearAttached'; hostFilter?: CardFilter }
  /**
   * クリーチャーの出方：self ならこのクリーチャー、そうでなければ誘発の原因になったクリーチャー（iid はエンジンが誘発の時に入れる）。
   * summoned: 召喚で出た／from: そのゾーンから出た（notFrom: そのゾーン以外から出た）
   */
  | { type: 'entry'; self?: boolean; iid?: string; summoned?: boolean; from?: ZoneName[]; notFrom?: ZoneName[] }
  /** 攻撃中のクリーチャーがプレイヤーを攻撃している（「相手プレイヤーを攻撃する時」） */
  | { type: 'attackingPlayer'; /** ブロックされる前の攻撃先を見る（ブロックされると、攻撃先はブロックしたクリーチャーに変わる） */ beforeBlock?: boolean }
  /** このクリーチャーが、その能力（D・D・D など。AltPlay.name）で出た */
  /** このクリーチャー自身が条件に合う（「このクリーチャーの名前が《〜》であれば」） */
  | { type: 'selfMatches'; filter: CardFilter }
  /** このターン、そのプレイヤーのシールドゾーンにカードが置かれた */
  | { type: 'shieldAddedThisTurn'; who: 'self' | 'opponent'; min?: number; /** このターンではなく、そのプレイヤーの前の自身のターン */ lastTurn?: boolean }
  | { type: 'discardedThisTurn'; who: 'self' | 'opponent'; min: number }
  /** このターン、破壊されたエレメントの数が min 以上 */
  | { type: 'destroyedThisTurn'; min: number; who?: 'opponent' | 'self'; /** who がある時だけ効く */ filter?: CardFilter }
  /** このターンの自分の攻撃の回数がちょうど／以上。host: 発生源を装備したクリーチャーの攻撃、civ: その文明のクリーチャーの攻撃 */
  | { type: 'attackCount'; host?: boolean; civ?: Civilization; min: number; exact?: boolean }
  /** このターン、自分のクリーチャーがバトルに勝った回数がちょうど count */
  | { type: 'battleWinCount'; count: number }
  /** このクリーチャーが攻撃中 */
  | { type: 'attackingCreature'; /** どのクリーチャーの攻撃でも（手札にある間の誘発など） */ anyAttacker?: boolean; filter: CardFilter }
  /** アバレチェーンの攻撃（このターン最初の攻撃。《剛力羅王 ゴリオ・ブゴリ》がいれば2度目も） */
  | { type: 'abareAttack' }
  /** このターン、自分のクリーチャーが破壊されたのがこれで1体目 */
  | { type: 'firstOwnDestroyed' }
  /** このクリーチャーが攻撃中 */
  | { type: 'selfAttacking' }
  /** 離れる直前に、下にこのコストのカードがあった */
  | { type: 'hadUnderCost'; cost: number }
  /** この枚数以上がリンクしている自分のゴッドがいる */
  | { type: 'godLinkCount'; min: number; /** このクリーチャーのリンクだけを数える */ self?: boolean }
  /** この種族のカードをマナゾーンでタップして召喚していた（フォートE） */
  | { type: 'paidWithRace'; race: string }
  | { type: 'leftAsEvolution' }
  | { type: 'selfNotBrokeThisTurn' }
  | { type: 'deckTopFaceUp' }
  | { type: 'summonedCivThisTurn'; civ: Civilization }
  | { type: 'suzakuZones'; min: number }
  /** バトルゾーンにあるカード（両方のプレイヤー）の文明の種類が min 以上（「バトルゾーンに5文明すべてのカードがそろっていれば」） */
  /** manaOf: バトルゾーンのかわりに、そのプレイヤーのマナゾーンのカードの文明を数える（「自分のマナゾーンにすべての文明が揃っていれば」） */
  /** バトルゾーンのクリーチャーの文明の数が、相手より多い */
  | { type: 'moreCivsThanFoe' }
  | { type: 'civsInBattle'; min: number; manaOf?: 'self' | 'opponent'; /** そのプレイヤーの墓地の文明の数 */ graveOf?: 'self' | 'opponent' }
  /** シールド・フォースで選んだシールドが、まだシールドゾーンにある */
  | { type: 'shieldForce' }
  /** このクリーチャーがG・リンクしている */
  | { type: 'godLinked' }
  /** このターン、name を含むカードの能力でこのカードが唱えられた */
  | { type: 'castByName'; name: string }
  /** このクリーチャーのパワーを比べる（「そのパワーが0より大きければ」） */
  | { type: 'selfPower'; op: '>' | '>=' | '<='; value: number }
  /** このクリーチャーがタップしている */
  | { type: 'selfTapped' }
  | { type: 'brokeShieldThisTurn' }
  /** いまの攻撃で、このクリーチャーがシールドをブレイクした */
  | { type: 'brokeThisAttack' }
  /** 自分の最初のターン */
  | { type: 'ownFirstTurn' }
  /** 自分が後攻 */
  | { type: 'goingSecond' }
  /** このクリーチャーが、この前の自分のターンに出た */
  | { type: 'enteredLastOwnTurn' }
  /** 相手の呪文またはバトルゾーンにある相手のクリーチャーの能力で離れた */
  | { type: 'leftByFoeEffect' }
  /** 直前に選んだ（動かした）カードのコストの合計が min 以上 */
  | { type: 'chosenTotalCost'; min: number }
  /** 自分の他のサイキック・クリーチャーが、このターンに覚醒した */
  | { type: 'otherAwokeThisTurn' }
  /** このターン、自分のクリーチャーがバトルに勝った回数がちょうどこの数 */
  | { type: 'battleWinsThisTurn'; count: number }
  /** 自分のバトルゾーンに、同じ名前のクリーチャーが min 体以上ある */
  | { type: 'sameNameCount'; min: number; who?: 'opponent' }
  /** 下のカードの異なる【○・ソウル】の種類数 */
  | { type: 'soulKinds'; min: number }
  /** バトルゾーンを離れた時、タップしていた */
  | { type: 'leftTapped' }
  /** 直前のバトルで、選んだクリーチャーが負けた */
  | { type: 'chosenLostBattle' }
  /** 自分のマナゾーンのカードが相手より多い */
  | { type: 'manaMoreThanFoe' }
  /** 自分のクリーチャーのパワーが一番大きい（同じ値でもよい） */
  | { type: 'ownPowerLargest'; /** 同じパワーは含まない */ strict?: boolean }
  /** このクリーチャーの下に条件に合うカードがある */
  | { type: 'underHas'; filter: CardFilter }
  /** このターンに、そのプレイヤーのクリーチャーがバトルに勝っていた */
  | { type: 'wonBattleThisTurn'; who: 'self' | 'opponent' }
  /** いまが相手のターン（S・トリガーで使った時の追加能力の判定用） */
  | { type: 'opponentTurn' }
  /** いまが追加ターン（「追加ターン中でなければ」） */
  | { type: 'inExtraTurn' }
  /** このクリーチャーの下に min 枚以上カードがある */
  | { type: 'underCount'; min: number }
  /** このターンに、そのプレイヤーがマナゾーンのカードをタップせずにクリーチャーを出すか呪文を唱えていた */
  | { type: 'playedFreeThisTurn'; who: 'self' | 'opponent' }
  /** このクリーチャーが「革命チェンジ」で出ていた */
  | { type: 'enteredByRevolution' }
  /** このターンに、その名前の能力をすでに使っていた（「そのターン中に他の「ファイナル革命」をまだ使っていなければ」は not で包む） */
  | { type: 'usedThisTurn'; key: string }
  /** 直前に選んだ（動かした）カードが条件に合う（「自分の山札の上から1枚目をマナゾーンに置く。それがドラゴンなら、〜」） */
  /** owner self: 選んだカードがすべて自分のもの（「こうして自分のエレメントを破壊したら」） */
  | { type: 'chosenMatches'; filter: CardFilter; owner?: 'self'; /** 1枚でも合えばよい */ any?: boolean; /** 選んだ枚数がちょうどこの数の時だけ */ count?: number }
  /** このクリーチャーが、このターンのはじめにアンタップした */
  | { type: 'selfUntappedAtStart' }
  /** このクリーチャーがハイパーモード */
  | { type: 'selfHyper' }
  /** このタマシード・クリーチャーに封印が付いている */
  | { type: 'selfHasWeapon' } // このクリーチャーにウエポンが装備されている
  | { type: 'selfFirstTap'; /** max 回目まで（省略時は1回目だけ） */ max?: number; host?: boolean } // このクリーチャー（host: 装備先）がこのターンにタップしたのが1回目
  | { type: 'selfAttackCount'; min: number; host?: boolean } // このクリーチャー（host: 装備先）がこのターンに min 回以上攻撃した
  | { type: 'selfSealed' }
  /** このターン、そのプレイヤーがマナゾーンにカードを min 枚以上置いた */
  | { type: 'manaPutThisTurn'; min: number; who?: 'opponent' }
  /** このクリーチャーがその名前の使い方（D・D・Dなど）で出た */
  | { type: 'selfEnteredByAlt'; name: string }
  /** このターンにタップした自分の（filter に合う）クリーチャーが、いまタップしたものだけ（「各ターン、はじめて自分の〜をタップした時」） */
  | { type: 'firstTapThisTurn'; filter?: CardFilter }
  /** このターン、そのプレイヤーのクリーチャーがパワー min 以上で攻撃していた（攻撃した時のパワー。《ヴァム・ウィングダム》） */
  | { type: 'attackedWithPower'; who: 'self' | 'opponent'; min: number };

/** バトルゾーンに出したカードを、このターンの終わりにどうするか（deckBottomIfAttacked: そのターン中に攻撃していれば山札の下へ） */
export type EndOfTurnLeave = 'destroyDraw' | 'mana' | 'destroy' | 'deckBottom' | 'deckBottomDraw' | 'deckBottomIfAttacked' | 'destroyIfAttacked' | 'hyperspatial' | 'hand';

/** 効果でカードを動かす先（deckTop / deckBottom は山札の上 / 下） */
/** under: 効果の発生源（このクリーチャー）の下に置く */
/** shieldTop: 表向きにして、持ち主のシールド1つの上に置く（シールドがなければ表向きの新しいシールドにする） */
export type MoveDest = 'hand' | 'mana' | 'graveyard' | 'shield' | 'deckTop' | 'deckBottom' | 'battle' | 'under' | 'shieldTop' | 'hyperspatial' | 'abyss';

/** 構造化された効果定義 */
type PlayerIndex = 0 | 1;
export type EffectDef =
  // ── officialLastE の効果 ──
  | { type: 'summonFromTopThenDie'; count: number; filter: CardFilter }
  | { type: 'gearPerDragon'; done?: string[] }
  | { type: 'bottomIfNamed' }
  | { type: 'forceUntap'; iid: string }
  | { type: 'crossFromMana'; host: string }
  | { type: 'underNeoSelf' }
  | { type: 'returnSelfOnWin' }
  | { type: 'peekShieldPair'; picks?: string[] }
  | { type: 'topThenSelfOnIt'; filter: CardFilter; asked?: string }
  | { type: 'evolveEventFromGrave'; maxCost: number; target?: TargetSpec; host?: string }
  /** 手札のこのオーラを、攻撃しているクリーチャーに付ける（コストは支払わない） */
  | { type: 'attachSelfToAttacker' }
  /** 山札の上から2枚を見て、オーラを1枚、オーラの付いていない自分のGRクリーチャーに付けてもよい。残りは山札の下 */
  | { type: 'lookAttachAura'; count: number; aura?: string }
  /** 付けたクリーチャーの他のオーラ1枚につきGR召喚し、そのオーラを付け替える */
  | { type: 'grPerOtherAura' }
  | { type: 'moveAura'; aura: string; host: string }
  /** 相手のクリーチャーが自分より多い数だけGR召喚する */
  | { type: 'grPerExcess' }
  /** この呪文を手札から唱えた後、もう一度、自分の墓地から唱える */
  | { type: 'recastSelf'; /** 先に、この条件のカードを自分の手札からちょうど count 枚捨ててもよい（捨てたら唱える） */ discard?: { count: number; filter: CardFilter } }
  /** 山札の上から呪文が count 枚出るまで表向きにし、残りは山札に混ぜ、その呪文を唱える */
  | { type: 'kirikoSpells'; count: number; found?: string[] }
  /** 自分のクリーチャーを数え、1体はその数だけ追加でブレイクし、攻撃中は相手が呪文を唱えられない */
  | { type: 'jojoMax' }
  /** マジボンバーで出したクリーチャー iid と、選んだ相手のクリーチャーをバトルさせてもよい */
  | { type: 'magiFight'; iid: string }
  /** このターン、いま墓地にあるオーラを使ってもよい */
  | { type: 'auraFromGrave' }
  // ── officialLastD の効果 ──
  /** このターン、条件に合う相手クリーチャーの基本パワーが value になる */
  | { type: 'setFoePower'; value: number; filter?: CardFilter }
  /** 直前に選んだ自分のクリーチャーに含まれるカード1枚につき、相手クリーチャー1体を -amount */
  | { type: 'downByChosenCards'; amount: number }
  | { type: 'downByHostAuras'; amount: number }
  /** side のシールドを1枚選び、残りを発生源がすべてブレイクする */
  | { type: 'breakAllButOne'; side: 'self' | 'opponent' }
  | { type: 'destroyBelowEvent' }
  | { type: 'showOneFoeChooses'; /** 見せたカード（エンジン内部用） */ shown?: string }
  | { type: 'sameCostBottom' }
  | { type: 'jokersSlot' }
  | { type: 'randomHandSwap' }
  | { type: 'jankenStreak'; wins?: number }
  | { type: 'extraBreakPerChosen' }
  | { type: 'attackToll' }
  | { type: 'repeatSpell'; target: TargetSpec }
  | { type: 'auraFromGraveToHost'; maxCost: number }
  | { type: 'eventUnderNeo'; target: TargetSpec }
  | { type: 'castSameNameFromDeck'; target: TargetSpec }
  | { type: 'spellRevealDuel' }
  // ── officialHardF の効果 ──
  | { type: 'creaturesOntoShields'; max: number; /** エンジン内部用 */ picks?: string[] }
  | { type: 'searchShowKeepOne'; filter: CardFilter; max: number; shown?: string[] }
  | { type: 'spergia' }
  | { type: 'orderDeckTop'; iids: string[]; done?: string[] }
  | { type: 'drawPerShieldTaken' }
  | { type: 'paySuzaku'; count: number; paid?: string[]; keep?: string }
  | { type: 'discardToCounter'; name: string; amount: number }
  | { type: 'foeMayCastThis'; shielded?: boolean }
  | { type: 'castEventSpell'; iid?: string }
  | { type: 'foeShieldPerBuried' }
  | { type: 'auraFollow'; iid?: string }
  | { type: 'useShieldFaceUps'; iids?: string[] }
  | { type: 'mayFaceUpDeckTop' }
  | { type: 'stripExLifeBattle' }
  | { type: 'returnLeftThisTurn' }
  | { type: 'eachPickManaFaceDown'; /** エンジン内部用 */ asked?: boolean; picks?: string[] }
  | { type: 'lockNameIfMulti' }
  /** 直前に選んだカードの枚数だけ、手札を山札の下に置く */
  | { type: 'handBottomPerChosen' }
  /** 山札の下の keep 枚を残してすべて引く */
  | { type: 'drawAllButBottom'; keep: number }
  /** 相手のカードを各文明1枚ずつ選び、持ち主が好きな順序で山札の下に置く */
  | { type: 'civBury'; step?: number; picked?: string[] }
  // ── officialRestE の効果 ──
  /** 山札の上3枚を表向き。すべて race を持てば、その中のクリーチャー1体を出し（そのターン相手プレイヤーを攻撃できる）、残りを山札の下へ */
  | { type: 'revealAllRacePutOne'; count: number; race: string; picked?: string }
  /** 相手のクリーチャー1体かタマシード1枚を超次元ゾーンに置き、このカードに覚えておく */
  | { type: 'holdInHyperspatial' }
  /** holdInHyperspatial で置いたカードを、持ち主が超次元ゾーンから出す */
  | { type: 'returnHeld' }
  /** 自分のクリーチャーを1体選び、それよりコストが小さいウエポンかクロスギアを超次元ゾーンから装備（クロス）して出す */
  | { type: 'equipFromHyper'; host?: string }
  /** 種族を1つ選び、このカードに覚える。tap: 選んだ種族の自分のクリーチャー1体につき相手を1体タップしてもよい */
  | { type: 'chooseRace'; except?: string; tap?: boolean; /** 選ぶのは相手 */ byOpponent?: boolean; /** 選ばれた種族でない相手のクリーチャーをすべてタップする */ tapOthers?: boolean }
  /** 山札をシャッフルし、上から count 枚を表向き。呪文はこのクリーチャーの下へ、残りは墓地へ */
  | { type: 'revealSpellsUnderSelf'; count: number }
  /** このクリーチャーの下の、自分のマナにある文明を持つ呪文を1枚、コストを支払わずに唱えてもよい */
  | { type: 'castSpellUnderSelf' }
  /** サバキZ：手札に加えた裁きの紋章（iid）を捨て、このクリーチャーをコストを支払わずに召喚する */
  | { type: 'sabakiZ'; iid?: string }
  /** このターン、自分のクリーチャーではないタマシードはクリーチャー（W・ブレイカー、パワー8000）でもある */
  | { type: 'tamaseedsBecomeCreatures' }
  /** この零龍星雲を《滅亡の起源 零無》にリンクする（そうしたら then）。4枚目なら零龍卍誕 */
  | { type: 'zeronLink'; then: EffectDef[] }
  | { type: 'zeronBirth' }
  /** このターン、相手のクリーチャーすべてのパワーを0にする */
  | { type: 'zeroFoePower' }
  /** ブロックした相手（攻撃中のクリーチャー）のパワーをこのターン下げる */
  | { type: 'blockedFoeDown'; amount: number }
  /** 山札の上からクリーチャーが出るまで表向き。それよりパワーが小さいクリーチャーをすべて破壊し、表向きのカードは墓地へ */
  | { type: 'revealUntilDestroySmaller' }
  /** 自分のマナを好きな枚数タップ。枚数×1000以下の飛行なしを破壊し、4枚ごとに各プレイヤーが自分のシールドを1つブレイク */
  | { type: 'tapManaQuake' }
  /** 相手が山札の上3枚を表向き、自分が1枚選ぶ。同じコストの相手クリーチャーと3枚を、相手が好きな順で山札の下へ */
  | { type: 'revealFoePickBury' }
  /** コストの合計がマナの枚数以下で、マナと墓地からクリーチャーを最大1体ずつ出す */
  | { type: 'budgetPutFromManaGrave'; budget?: number; step?: number; picked?: string[] }
  /** owner が iids を好きな順序で山札の下に置く */
  | { type: 'buryOrdered'; iids: string[]; /** 山札にあるカード（表向きにしたカード）も含めて並べ直す */ deckToo?: boolean; /** 山札に残っているものだけ */ deckOnly?: boolean }
  /** 《夢幻の無》 */
  | { type: 'voidChoice'; refused?: boolean; picked?: string[] }
  /** このターン、このクリーチャーは可能なら攻撃し、その攻撃の後で破壊する */
  | { type: 'mustAttackDestroy' }
  | { type: 'voidPut'; iids: string[] }
  /** このクロスギアを自分のクリーチャー1体にクロスする */
  | { type: 'crossSelf' }
  /** 自分の山札の上から1枚目を、裏向きのままそのシールドの下に置く */
  | { type: 'underShield'; target: TargetSpec; /** 山札の上ではなく、唱えた呪文（発生源）を表向きでシールドの束に重ねる */ spellSelf?: boolean; card?: string }
  /** 対象は、発生源がバトルゾーンにある間アンタップしない */
  | { type: 'noUntapWhileSource'; target: TargetSpec }
  /** 山札の下の1枚を墓地に置き、それが filter に合えば出して、手札のこのクリーチャーをその上に置く */
  | { type: 'bottomThenEvolveSelf'; filter: CardFilter }
  /** このターン、次に自分のクリーチャーが出て能力がトリガーする時、2度トリガーする */
  | { type: 'doubleNextEnterTrigger' }
  /** 直前に選んだ（マナに置いた）カードが filter に合えば、次の相手のターンの終わりまで、その能力をすべてこのクリーチャーに与える */
  | { type: 'borrowAbilities'; filter: CardFilter }
  /** 墓地から各文明1枚ずつ選び、選んだクリーチャーをすべて出して残りを手札に加える。picked・rest はエンジン内部用 */
  | { type: 'pickEachCivFromGrave'; picked?: string[]; rest?: Civilization[] }
  /** 山札の上から count 枚を表向きにする。合うカードを手札に加え、残りは好きな順序で山札の下。
   * allBonus: すべて合えばクリーチャーを1体出し、残りを手札に加える */
  | { type: 'revealMatching'; count: number; filter: CardFilter; allBonus?: boolean; /** 表向きにしたカードがすべて filter に合えば行う */ allThen?: { filter: CardFilter; effects: EffectDef[] } }
  /** upTo: 0〜count 枚の範囲で引く枚数を選ぶ（「N枚まで引く」） */
  /** who: chosenOwner は直前に選んだカードの持ち主が引く（「その持ち主は、それを山札の下に置き、カードを1枚引く」） */
  /** 山札の上 count 枚を表向きにし、filter に合う1枚につき、このターン自分のパワーを amount 上げる。その後、好きな順で上に戻す */
  | { type: 'powerPerTop'; count: number; filter: CardFilter; amount: number }
  | { type: 'draw'; count: number; /** 相手の手札と同じ枚数になるまで引く */ toFoeHand?: boolean; upTo?: boolean; /** both: 各プレイヤー（ターンプレイヤーから） */ who?: 'chosenOwner' | 'both' | 'opponent'; noReplace?: boolean }
  | { type: 'addManaFromDeck'; count: number }
  | { type: 'addShieldFromDeck'; count: number; faceUp?: boolean }
  /** 山札の上から N 枚を指定ゾーンへ（墓地肥やし・マナ加速など） */
  /** who: chosenOwner は直前に選んだカードの持ち主の山札（「そのプレイヤーは自身の山札の上から〜」）。shieldTop は表向きにして自分のシールド1つの上に置く */
  /** fromBottom: 山札の一番下から（「自分の山札の一番下のカードを墓地に置く」） */
  /** countUnder: 枚数の代わりに、この能力の発生源に含まれるカード（自身と下のカード）の枚数（「このクリーチャーに含まれるカードの枚数まで」）。upTo: 0 枚から、その枚数までを選ぶ */
  | { type: 'deckTopTo'; /** 下からこの枚数を残して、ほかをすべて */ keepBottom?: number; /** shieldTop: 直前に置いたシールドの上に、裏向きで重ねる */ ontoChosen?: boolean; /** 選んだ数字の枚数（count のかわり） */ chosenNumber?: boolean; /** このカードのコストの枚数（count のかわり） */ target?: TargetSpec; /** シールドを表向きで置く */ faceUp?: boolean; count: number; to: 'graveyard' | 'mana' | 'shield' | 'hand' | 'under' | 'shieldTop' | 'hyperspatial'; who?: 'self' | 'opponent' | 'chosenOwner'; tapped?: boolean; fromBottom?: boolean; countUnder?: boolean; upTo?: boolean; /** 山札の上1枚を表向きにし、そのコストを枚数の上限にする */ topCost?: boolean; /** 枚数は、直前に選んだ（捨てた）カードのコストの合計 */ chosenCost?: boolean; /** マナゾーンに裏向きで置く */ faceDown?: boolean }
  /** カードを選ぶだけ（動かさない）。選んだカードは後の文の「それ」「その2体」で指す。reveal: 選んだカードを見る（シールドなど） */
  | { type: 'choose'; target: TargetSpec; reveal?: boolean }
  /** その名前の能力をこのターンに使ったことを記録する（usedThisTurn で調べる） */
  | { type: 'markUsed'; key: string }
  /** キング・セルの合体：名前の違うキング・セルを手札・マナから下に重ねる */
  | { type: 'kingCombine'; cells?: string[] }
  /** キング・セルの合体呪文を唱え終わった：使ったセルのうち手札にあるものを墓地へ */
  | { type: 'kingSpellDone'; cells: string[] }
  /** クリーチャーを1体、自分の手札からコストを支払って召喚してもよい */
  | { type: 'paidSummon'; oncePerTurn?: boolean; /** 手札のほかに墓地からも */ fromGrave?: boolean; /** クリーチャーの召喚のかわりに呪文を唱えてもよい */ spells?: boolean; /** エンジン内部用：選んだカード（どちらの面で使うか聞く間） */ picked?: string }
  /** 捨てるかわりに出すかを聞く（エンジン内部用） */
  | { type: 'discardSwap'; iids: string[]; maxCost: number; by?: { player: 0 | 1; source: string } }
  /** 山札を見て条件に合うクリーチャーを1体選び、発生源から進化できるなら上に置く。そうでなければ手札へ */
  | { type: 'searchEvolveOntoSource'; filter: CardFilter }
  /** ロスト・プリズム：山札の上を表向きにし、多色なら手札に加える */
  | { type: 'revealTopMulticolor' }
  /** 「G・ストライク」を使った（onGStrike を誘発する） */
  | { type: 'gStrikeUsed' }
  /** 山札の上から1枚を見て、条件に合えば出してもよい（出さなければ上に残る） */
  | { type: 'peekTopPlay'; filter: CardFilter; endOfTurn?: EndOfTurnLeave }
  /** 引くかわりに2枚引く能力の追加の1枚（置き換えはもう起きない） */
  | { type: 'drawExtra' }
  | { type: 'returnThisSpell'; /** 手札のかわりに山札の一番上 */ to?: 'deckTop' }
  /** このドラグハートをウエポン側に裏返して、条件に合う自分のクリーチャーに装備する */
  | { type: 'soulRelease'; filter: CardFilter }
  /** 表向きにした2枚がクリーチャーでコストの合計が捨てたカード以下なら出す。違えば手札へ */
  | { type: 'revealPairByDiscard' }
  /** 自分の zone のクリーチャーを1体、host の下に置く（event: 誘発させたクリーチャー、evolution: 自分の進化クリーチャーを選ぶ） */
  | { type: 'tuckUnder'; from: 'mana' | 'graveyard'; host: 'event' | 'evolution'; iid?: string; /** 発生源を置く */ self?: boolean }
  /** 自分の（filter に合う）両面カードをすべて裏返す */
  | { type: 'flipAll'; filter?: CardFilter }
  /** サイキック・クリーチャーを1体選んで裏返す */
  | { type: 'flipChosenPsychic' }
  /** 選んだクリーチャーと同じコストのクリーチャーを、次の自分のターンのはじめまで相手は出せない */
  | { type: 'lockCostOfChosen'; /** 出せないのではなく、攻撃もブロックもできない */ attackBlock?: boolean }
  /** 直前に墓地に置いたカード1枚につき、そのコスト以下のサイキックを超次元ゾーンから出す */
  | { type: 'hyperPerChosenCost' }
  /** 直前に出したウエポンを装備する（self: このクリーチャー／choose: 自分のクリーチャーを選ぶ） */
  | { type: 'equipChosenWeapon'; to: 'self' | 'choose'; /** 選んだウエポンをすべて */ all?: boolean }
  /** 相手は山札の上からクリーチャーが出るまで表向きにして墓地に置き、シャッフル。その「出た時」の能力を使ってもよい */
  | { type: 'millFoeUntilCreature'; chosen?: string }
  /** 山札の上5枚：文明を選んで1体、召喚で出ていれば他の文明を1体ずつ */
  | { type: 'civPick'; count: number; maxCost: number; top?: string[]; civs?: Civilization[] }
  /** 相手の手札1枚を超次元へ置き、呪文なら唱えてもよく、クリーチャーならそのクリーチャーになる */
  | { type: 'echoFoeHand'; iid?: string }
  /** 墓地のカードを好きな枚数超次元へ */
  | { type: 'popcorn'; top?: string[]; index?: number; picked?: string[] }
  /** マナゾーンの文明の数だけ引いてもよく、同じ枚数を手札から山札の下に置く */
  | { type: 'drawPerManaCivThenBottom' }
  /** クリーチャーを1体選んで持ち主のマナに置き、その持ち主はシャッフルして山札の上を表向きにし、クリーチャーなら出してもよい */
  | { type: 'manaThenReveal'; chosenOwner?: 0 | 1 }
  /** 相手と times 回ガチンコ・ジャッジする。表向きにして勝ったクリーチャーは出し、呪文は唱える */
  | { type: 'gachinkoPlay'; times: number }
  /** 山札の上から count 枚を表向きにし、ツインパクトの呪文側を唱えてもよい（唱えた後は出す）。残りはマナ */
  | { type: 'twinSpellsThenEnter'; count: number; iids?: string[] }
  /** エレメントを1つと、その持ち主のマナのコストが小さいエレメント・クリーチャーを選んで入れ替える */
  | { type: 'swapElementMana'; chosen?: string }
  /** このカード自身（フィールドなど）に封印を付ける */
  | { type: 'sealSelf'; count: number }
  /** このカードに付いている封印を1つ、持ち主の山札の下に置く */
  | { type: 'sealToDeckBottom' }
  /** 山札の上から1枚を表向きにし、選んだ名前（chooseName）のカードならコストを支払わずに使ってもよい */
  | { type: 'useTopIfNamed' }
  /** 相手の超GRの上から4枚目を横向きにする（G.R.D.） */
  /** deck: 超GR ではなく相手の山札の上から4枚目 */
  | { type: 'grSideways'; deck?: boolean }
  /** 相手の超GRの上から1枚目を持ち主のマナゾーンに置く */
  | { type: 'grTopToMana' }
  /** 「このターン、次に召喚する自分のクリーチャーのコストをN少なくする」。grant はそのクリーチャーがこのターン得る能力 */
  | { type: 'nextSummonDiscount'; amount: number; min: number; /** このクリーチャーだけ */ filter?: CardFilter; grant?: Partial<Keywords>; /** そのクリーチャーを召喚した時に、そのクリーチャー自身の能力として行う */ then?: EffectDef[] }
  /** 「相手は〜してもよい」：相手が選んで、相手が行う（effects は相手から見た効果） */
  | { type: 'opponentMay'; effects: EffectDef[]; otherwise?: EffectDef[]; /** 使うか聞かずに相手が行う（中の効果で選ばなければ使わなかったことになる） */ noAsk?: boolean }
  /** keepChosen: 「直前に選んだカード」を変えない（後の「こうして捨てたら」が指し続ける） */
  | { type: 'destroy'; target: TargetSpec; keepChosen?: boolean }
  /**
   * カードを動かす共通の効果：対象（どこの・どのカードを・何枚）を移動先へ。
   * 手札に戻す・マナ送り・墓地送り・シールド化・山札の上/下・バトルゾーンに出す はすべてこれで表す。
   * tapped: タップして置く。faceUp: 表向きで置く（シールドゾーン）。grant: バトルゾーンに出したクリーチャーに与える能力
   */
  /** withGears: そのクリーチャーにクロスされているクロスギアも同じところへ（「そのクリーチャーとそれにクロスされているクロスギアをすべて」） */
  /** endOfTurn: バトルゾーンに出したクリーチャーを、このターンの終わりに破壊する／山札の下に置く／山札の下に置いて1枚引く（「このターンの終わりに、それらを山札の下に置き、〜1体につき、カードを1枚引く」） */
  /** deckPos: to が deckTop の時、持ち主の山札の上から何枚目の位置に置くか。sideways: 横向きに刺す（《Q.Q.QX.》） */
  /** endOfTurn: deckBottomIfAttacked は「そのターン中に攻撃したら、ターンの終わりに山札の下に置く」（《邪幽 ジャガイスト》） */
  | { type: 'move'; /** 「直前に選んだカード」を変えない */ keepChosen?: boolean; target: TargetSpec; to: MoveDest; tapped?: boolean; faceUp?: boolean; /** マナゾーンに裏向きで置く */ faceDown?: boolean; grant?: { keywords: Keywords; untilNextTurn?: boolean }; withGears?: boolean; endOfTurn?: EndOfTurnLeave; /** バトルゾーンに出す時、効果の発生源の上に重ねる */ ontoSource?: boolean; deckPos?: number; sideways?: boolean; /** バトルゾーンに出すオーラを、効果の発生源（このクリーチャー）に付ける（「〜からこのクリーチャーに付ける」） */ attachToSource?: boolean; /** 発生源のオーラを付けたクリーチャーに付ける（「そのクリーチャーに付ける」） */ attachToHost?: boolean; /** 対象（すべて）の順番を混ぜて置く（「シャッフルして山札の下に置く」） */ shuffled?: boolean; /** シールドを手札に加えた時、その「S・トリガー」を使ってもよい */ shieldTrigger?: boolean; /** 出ることで起こる能力をすべて無視する */ silent?: boolean; /** 出たクリーチャー自身の「出た時」の能力はトリガーしない */ muteOwnEntry?: boolean }
  /** 跳次元召喚N：コストN以下で文明がすべて自分のマナゾーンにあるクリーチャーを1体、超次元ゾーンから召喚してもよい */
  | { type: 'warpSummon'; maxCost: number }
  /**
   * 選んだクロスギアを、コストを支払わずにクロスする。to: self はこのクリーチャーに、choose は自分のクリーチャーを1つずつ選んで。
   * iids: エンジン内部用（クロス先を聞いているクロスギア）
   */
  | { type: 'attachGear'; target: TargetSpec; to: 'self' | 'choose'; iids?: string[] }
  /** 名前に names がすべてある自分のゴッドのリンクを外してもよい（外したら lastChosen に入る） */
  | { type: 'unlinkGod'; names: string[] }
  | { type: 'tap'; target: TargetSpec; /** ムゲンクライムでタップする */ mugen?: boolean }
  | { type: 'untap'; target: TargetSpec }
  /** マナゾーンのカードを裏向きにする */
  | { type: 'turnFaceDown'; target: TargetSpec }
  /** @deprecated 旧形式（保存済みのデータ用）。エンジンが move に読み替える */
  | { type: 'bounce' | 'toHand' | 'toGraveyard' | 'toShield' | 'toDeckBottom' | 'toDeckTop' | 'shieldToHand' | 'graveyardToHand'; target: TargetSpec }
  /** @deprecated 旧形式。move（to: 'mana'）に読み替える */
  | { type: 'toMana'; target: TargetSpec; tapped?: boolean }
  /** @deprecated 旧形式。move（to: 'battle'）に読み替える */
  | { type: 'putIntoBattle'; target: TargetSpec; grant?: { keywords: Keywords; untilNextTurn?: boolean } }
  /** ツインパクトの呪文側を唱えた後、このカードをバトルゾーンに出す（「このカードを出す」） */
  | { type: 'putSelfIntoBattle' }
  /** 手札を見ないで選んで捨てさせる（self: 自分の手札を相手に選ばせる。perChosen: 直前に選んだ（捨てた）カード1枚につき count 枚） */
  /** to: deckBottom なら捨てずに山札の下に置く（「相手はそれを見せて、山札の下に置く」） */
  | { type: 'discardRandom'; count: number; self?: boolean; /** 捨てたカードを、後の文の「そのカード」にする */ remember?: boolean; perChosen?: boolean; to?: 'deckBottom' | 'mana'; /** 捨てたカードが直前に選んだ（動かした）カードと同じ名前なら行う */ sameNameThen?: EffectDef[] }
  /** 山札の上から count 枚を見て、条件に合うものを pickCount 枚まで pickTo へ。残りは restTo へ */
  | {
      type: 'lookAtTop';
      count: number;
      /** count のかわりに、この数だけ見る（「自分のエレメントの数だけ見る」） */
      countOf?: Quantity;
      /** メクレイドで見る（「メクレイドする時、3枚のかわりに4枚を見る」の対象） */
      mekuraid?: boolean;
      /** 出したカードがターンの終わりに離れる先 */
      pickEndOfTurn?: EndOfTurnLeave;
      /** この文明のカードを選んだら、唱えた呪文は墓地のかわりに手札に戻る */
      returnSpellIfCiv?: Civilization;
      pickCount: number;
      pickFilter?: CardFilter;
      /** none: 選ぶだけで動かさない（後の文の「選んだ呪文を唱える」で使う） */
      /** deckTop: 残りをシャッフルしてから、選んだカードを山札の一番上に置く */
      pickTo: 'hand' | 'battle' | 'mana' | 'shield' | 'graveyard' | 'deckBottom' | 'deckTop' | 'none' | 'under' | 'hyperspatial';
      /** 選んだカードをタップして置く（マナゾーン） */
      pickTapped?: boolean;
      /** 選んだカードを表向きで置く（シールドゾーン） */
      pickFaceUp?: boolean;
      /** 行き先をもう1つから選べる（「手札に加えるかマナゾーンに置く」） */
      pickToAlt?: 'hand' | 'mana' | 'shield';
      /** 続けて選ぶ分（「1枚をシールド化し、1枚をマナゾーンに置き、残りを〜」の2つ目以降） */
      more?: { pickCount: number; pickFilter?: CardFilter; pickTo: 'hand' | 'battle' | 'mana' | 'shield' | 'graveyard' | 'deckBottom' | 'under' | 'hyperspatial'; mustPick?: boolean; pickTapped?: boolean }[];
      /** 異なる種族を持つものだけを選べる */
      pickDistinctRaces?: boolean;
      /** エンジン内部用：見ているカード（続けて選ぶ時の残り） */
      from?: string[];
      /** エンジン内部用：from のカードをすべて、選んだ順に山札の下へ置く（「残りを好きな順序で山札の下に置く」） */
      ordered?: boolean;
      /** 山札の下から見る */
      fromBottom?: boolean;
      /** top: 山札の上に残す。topOrBottom: 山札の下に置くカードを選び、残りは上に残す */
      restTo: 'deckBottom' | 'graveyard' | 'mana' | 'shuffle' | 'top' | 'topOrBottom' | 'hand' | 'shield';
      /** 相手の山札を見る（「相手の山札を見る。その中から1枚選び、持ち主の墓地に置いてもよい」） */
      deckOf?: 'opponent';
      /** 条件に合うものをすべて選ぶ（選択なし） */
      pickAll?: boolean;
      /** 見る枚数がすべて同じコストの時だけ行う */
      onlyIfSameCost?: boolean;
      /** 選んだカードのコストの合計の上限（「コストの合計が6以下になるように好きな数選び」） */
      pickMaxTotalCost?: number;
      /** 見たカードのコストの合計がこれを超える時は、1枚も選べない */
      onlyIfTotalCost?: number;
      /** 選べるなら必ず pickCount 枚選ぶ（「〜てもよい」でない） */
      mustPick?: boolean;
      /** opponent：相手に選ばせる */
      chooser?: 'opponent';
      /** 残りをタップして置く（「残りをタップしてマナゾーンに置く」） */
      restTapped?: boolean;
      /** 出したカードに与える能力（「このターン、それらのドラゴンに「スピードアタッカー」を与える」） */
      pickGrant?: { keywords: Keywords; untilNextTurn?: boolean };
      /** 出したクリーチャーの上に、手札にあるこのカードを進化として置く（「バトルゾーンに出し、このクリーチャーをその上に置く」） */
      evolveSelfOnto?: boolean;
    }
  /** 山札をシャッフルする（both: 両方のプレイヤー） */
  /** who: opponent は相手の山札（「相手は自身の山札をシャッフルする」） */
  | { type: 'shuffleDeck'; both?: boolean; who?: 'opponent' }
  /**
   * 自分の墓地のカードをすべて山札に加えてシャッフルする。
   * who: choose はプレイヤーを1人選び、そのプレイヤーの墓地で行う。pick: 墓地からカードを1枚以上好きな数選び、それらだけを加える
   */
  | { type: 'graveyardToDeck'; who?: 'self' | 'opponent' | 'choose'; pick?: boolean; /** pick の時、0枚からこの枚数まで */ max?: number }
  /**
   * 墓地のカードをすべてシャッフルして山札の下に置く。who: choose はプレイヤーを1人選ぶ（「プレイヤーを1人選ぶ。そのプレイヤーは自身の墓地にあるカードの枚数を数え、シャッフルして山札の下に置く」）。
   * 置いたカードは後の文の「こうして山札の下に置かれたカード」で指せる（lastChosen）
   */
  | { type: 'graveToDeckBottom'; who: 'self' | 'opponent' | 'choose' }
  /**
   * 各プレイヤーは自身のクリーチャーとタマシードを最大1つずつ選び、残りをすべて山札に加えてシャッフルする。その後、こうして山札に加えたカード1枚につき、
   * 自身の山札の上から1枚目をシールド化する（《ジョーカーズの心絵》）。step・kept・moved はエンジン内部用
   */
  | { type: 'keepOneEachToDeck'; /** 残さなかったカードは破壊する */ destroy?: boolean; step?: number; kept?: string[]; moved?: string[] }
  /** 山札の上から1枚目を公開し、クリーチャーなら出してもよい／呪文なら唱えてもよい／それ以外は otherwise へ */
  /** mustPlay: クリーチャーなら確認せずに出す（「それがクリーチャーなら、バトルゾーンに出す」） */
  | { type: 'revealTopCard'; /** 相手の山札の上を使う。呪文なら自分が唱え、そうでなければ山札の下 */ foe?: boolean; /** elseHand：進化クリーチャーは出さず手札へ */ nonEvolutionOnly?: boolean; ifCreature?: 'battle'; ifSpell?: 'cast'; /** mana：クリーチャーでなければ。hand：呪文でなければ */ otherwise?: 'mana' | 'hand'; mustPlay?: boolean; /** この種族なら出してもよい、違えばマナゾーンへ */ ifRace?: string; /** ifRace に合わない時の行き先（既定はマナゾーン） */ ifRaceElse?: 'hand'; /** クリーチャーでなければ手札に加える */ elseHand?: boolean; /** ifCreature をエレメント（フィールド・タマシード・進化も）に広げる */ elements?: boolean }
  /** 相手に自分のシールドを1つ選ばせて見る。呪文ならコストを支払わずに唱えてもよい（ラッキー・ダーツ） */
  | { type: 'shieldGamble' }
  /** 超魂レイド：山札の上から3枚を表向きにし、このクリーチャーの進化元になれるカードを1枚この下に置いてもよい。残りは山札の下へ */
  | { type: 'soulRaid' }
  /** このカード（タマシードなど）を、下にあるカードごと、host に合う自分のクリーチャー1体の下に置く */
  | { type: 'selfUnder'; host: CardFilter }
  /** 覚醒リンク：条件のクリーチャーがそろっていれば、このクリーチャーと裏返してリンクする */
  | { type: 'awakenLink' }
  /** 合体龍解（進化）：装備先が race なら、このドラグハートと自分の《name》を裏返しリンクさせ、装備先から進化させる */
  | { type: 'equipEvolveLink'; name: string; race?: string }
  /** 合体龍解（進化）：装備先が race なら、このドラグハートと自分の《name》を裏返しリンクさせ、装備先から進化させる */
  | { type: 'equipEvolveLink'; name: string; race?: string }
  /** 自分の封印を count 枚まで墓地に置く（封印の付いたカードを選び、その封印から外す） */
  /** self: この能力の発生源に付いている封印だけ */
  | { type: 'removeOwnSeals'; count: number; self?: boolean; /** 「〜まで」ではない（必ず外す） */ must?: boolean }
  /**
   * 手札から条件に合うカードを1枚、コストを支払わずに使ってもよい（maxCostHandSize: コストが手札の枚数以下）。
   * zones: 手札以外からも使える（「自分の手札または墓地から」）。spellAfter: 唱えた呪文を墓地のかわりに置く場所（山札の下・手札）
   */
  | { type: 'playFromHandFree'; /** 使わなかった時に行う効果（「そうしなければ、〜」） */ otherwise?: EffectDef[]; filter?: CardFilter; maxCostHandSize?: boolean | 'less'; /** less: 手札の枚数より小さい */ zones?: Array<'hand' | 'graveyard' | 'mana' | 'hyperspatial'>; spellAfter?: 'deckBottom' | 'hand' | 'hyperspatial' | 'mana'; /** 実行されたカードと同じカードタイプだけ */ sameTypeAsSubject?: boolean; subjectIid?: string; /** 使うカードの{xB}能力を、自分のシールドがないものとして使ってもよい */ superBack?: boolean; /** 相手の墓地などからも選ぶ（「いずれかのプレイヤーの墓地から」） */ anyOwner?: boolean; /** 相手の墓地などだけから選ぶ */ opponentOwner?: boolean }
  /** 同じ名前のカードが2枚以上あるものをすべて、バトルゾーンなら破壊し、マナゾーンなら持ち主の墓地に置く */
  | { type: 'destroyDuplicates'; zone: 'battle' | 'mana' }
  /** エンジン内部用：公開したカードを出す／唱える（てもよい）。しなければそのまま */
  | { type: 'playRevealed'; invasionZero?: boolean; iid: string; as: 'creature' | 'spell'; /** 呪文と呪文のツインパクトで、唱える面を決めた */ face?: 'main' | 'twin'; confirmed?: boolean; after?: 'deckBottom' | 'hand' | 'hyperspatial' | 'mana' | 'shield'; /** 進化クリーチャーを効果で出す：進化元を選んで重ねる */ evolve?: boolean; /** evolve：出る時に付ける条件 */ enter?: { endOfTurn?: EndOfTurnLeave; grant?: { keywords: Keywords; untilNextTurn?: boolean; by: 0 | 1 }; summoned?: boolean; paid?: boolean } }
  /** 相手のシールドをブレイクする（S・トリガー可） */
  /** self: 自分のシールドをブレイクする（G・ブレイカーの「その攻撃の後、自分のシールドをすべてブレイクする」） */
  | { type: 'breakShields'; count: number; /** 直前に選んだクリーチャーがブレイクする */ chosenBreaker?: boolean; /** 誘発の原因のクリーチャーがブレイクする（breakerIid はエンジン内部用） */ eventBreaker?: boolean; breakerIid?: string; /** 好きな数（0〜count） */ upTo?: boolean; self?: boolean; /** 発生源のシールド以外 */ excludeSource?: boolean; /** どのシールドかは持ち主が選ぶ */ ownerPicks?: boolean; /** 直前に選んだシールドだけ */ onlyChosen?: boolean; /** 直前に選んだシールド以外すべて */ exceptChosen?: boolean }
  | { type: 'extraTurn'; who?: 'opponent' }
  /** 直前に選んだ山札のカードを、好きな順序で山札の上に置く */
  | { type: 'chosenOnTop' }
  /** 相手の山札の上から1枚目を表向きにして山札の一番下に置き、そのカードのコストが min 以上かで分かれる */
  | { type: 'foeTopCost'; min: number; then: EffectDef[]; else?: EffectDef[] }
  /** このターン、種族を追加する */
  /** このターン、直前に選んだクリーチャーに文明を追加する */
  | { type: 'addCivTurn'; civ: Civilization }
  | { type: 'addRaceTurn'; target: TargetSpec | 'self'; race: string }
  /** 自分のドラグハートとサイキック・クリーチャーを好きな数、裏返す */
  | { type: 'flipAnyOwn' }
  /** 山札の上から count 枚がすべて filter に合えば then（表向きにするだけで動かさない） */
  | { type: 'ifTopAll'; /** 1枚でも合えば then */ any?: boolean; count: number; filter: CardFilter; then: EffectDef[]; else?: EffectDef[] }
  /** ターンの残りをとばす（攻撃・ターンの終わりの処理をせず、すぐに次のターンを始める） */
  | { type: 'skipRestOfTurn' }
  /** そのプレイヤー（効果の持ち主）がゲームに勝つ */
  | { type: 'winGame' }
  /** 自分のクリーチャー1体につき、同じコストのクリーチャーを1体、手札から出す（《Dの悪意 ワルスラー研究所》） */
  | { type: 'putPerOwnCost' }
  /** 自分のクリーチャー1体につき、filter に合う進化クリーチャーを1体、マナゾーンからその上にタップして置いてもよい */
  | { type: 'evolvePerOwn'; filter: CardFilter; hosts?: string[] }
  /** イラストレーターを1人選び、その人が描いた自分のクリーチャー1体につき draw 枚まで引く */
  | { type: 'drawByIllustrator'; draw: number }
  /** Dスイッチ：このD2フィールドを上下逆さまにする（ゲーム中に一度） */
  | { type: 'dSwitchFlip' }
  /** シールドの表向き・裏向きを入れ替える（「そのシールドに含まれるカードを1枚、表向きまたは裏向きにしてもよい」は optional で包む） */
  | { type: 'flipShieldFace'; target: TargetSpec }
  /** いま攻撃しているクリーチャーを破壊する */
  | { type: 'destroyAttackTarget' }
  /** 手札・墓地にあるこのカードの「ゾーンからの誘発」（zoneGates の gate 番目）を処理する */
  | { type: 'zoneGate'; gate: number }
  /** 「ゲーム中で一度」の能力を使ったことを記録する */
  /** name: その名前の能力を、このプレイヤーがゲーム中に使ったことを記録する（「終極宣言」。カードが違っても合わせて一度） */
  | { type: 'useOnce'; name?: string }
  /** このカード以外のクリーチャーの名前を1つ選び、このカードに覚えさせる（ignoreNamed で使う） */
  | { type: 'chooseName'; anyCard?: boolean }
  /** 直前に選んだカードの持ち主が、山札の上か下に置く */
  | { type: 'ownerTopOrBottom' }
  /** 山札の上から1枚を表向きにし、コストを払わず使うか、手札かマナに置く（ゴルギーネクスト） */
  | { type: 'revealTopUseOr'; iid?: string }
  /** iid（出たクリーチャー・クロスギア・唱えた呪文）の持ち主が、自分のクリーチャーを1体選んで破壊する（《百発人形マグナム》） */
  | { type: 'ownerSacrifice'; iid?: string }
  /** マナゾーンに置くのを選ばなかったカードを墓地へ（from は元のゾーン） */
  | { type: 'graveFrom'; iid: string; from: ZoneName }
  /**
   * 効果の発生源（このクリーチャー）自身に対する処理。移動先（MoveDest）なら move と同じ移動をする。
   * 'toHand' / 'toMana' は旧形式（'hand' / 'mana' と同じ）。tapped: タップして置く
   */
  /** 「このターン、そのクリーチャーが攻撃することによる能力は2度トリガーする」 */
  | { type: 'doubleAttackTriggers'; target: TargetSpec }
  | { type: 'selfAction'; action: 'destroy' | 'tap' | 'untap' | 'toHand' | 'toMana' | Exclude<MoveDest, 'battle' | 'under' | 'shieldTop'>; tapped?: boolean }
  /** ターン終了時まで、パワーを変更する */
  /** perChosen: 直前に選んだ（動かした）カードのうち、これに合う枚数を amount に掛ける。double: 今のパワーの分だけ足す（2倍） */
  /** そのプレイヤーのタップしているクリーチャーすべてを、表向きの新しい1つのシールドにまとめる */
  | { type: 'foeTappedToPile' }
  | { type: 'powerMod'; /** いまのバトルの終わりまで */ thisBattle?: boolean; /** 直前に選んだ（捨てた）カードのパワーだけ下げる */ lessChosenPower?: boolean; /** 直前に選んだカードのパワーを加える */ addChosenPower?: boolean; target: TargetSpec | 'self'; amount: number; untilNextTurn?: boolean; untilLeave?: boolean; perCount?: Quantity; perChosen?: CardFilter; double?: boolean; /** 誘発したクリーチャーのパワーを加える */ addSubjectPower?: boolean; subjectIid?: string }
  /** ターン終了時まで、キーワード能力を与える */
  /** untilNextTurn: 次の自分のターンのはじめまで（省略時はこのターン） */
  | { type: 'grantKeyword'; target: TargetSpec | 'self'; keywords: Keywords; untilNextTurn?: boolean; /** バトルゾーンを離れるまで */ untilLeave?: boolean; /** その攻撃の終わりまで */ thisAttack?: boolean }
  /** ターン終了時まで有効な常在効果（例：このターン、相手のクリーチャーは攻撃できない） */
  /** onlyOpponentTurn: 相手のターンの間だけ有効（「次の相手のターン中、」） */
  /** untilNextTurnEnd: 次の自分のターンの終わりまで */
  /** forGame: 残りのゲーム中ずっと有効（「残りのゲーム中、〜」） */
  /** 一番パワーの大きいクリーチャー2体をバトルさせる */
  | { type: 'battleStrongest'; first?: string }
  | { type: 'turnStatic'; static: StaticAbility; untilNextTurn?: boolean; untilNextTurnEnd?: boolean; onlyOpponentTurn?: boolean; forGame?: boolean }
  /**
   * コストが同じカードが count 枚出るまで、自分の山札の上からカードを表向きにする。表向きにしたカードは山札の上に残り、
   * 後の文の「表向きにしたカード」で指せる（lastChosen）。山札をすべて表向きにした（そろわなかった）時は lastDid が true
   */
  | { type: 'revealUntilSameCost'; count: number }
  | { type: 'conditional'; condition: Condition; then: EffectDef[]; else?: EffectDef[] }
  /** 今の攻撃を、このクリーチャーでブロックする（「ブロッカー」がなくてもよい） */
  /** chosen: 直前に選んだクリーチャーがこの攻撃をブロックし、ほかのクリーチャーはブロックできない */
  | { type: 'forceBlock'; chosen?: boolean }
  /** 直前に選んだ（出した）クリーチャーが、このクリーチャーのかわりにブロックしてバトルする */
  | { type: 'swapBlocker' }
  /** このクリーチャーにクロスしてあったクロスギアをすべて、自分のクリーチャー1体にクロスする */
  | { type: 'crossFormerGears' }
  /** すべてのクロスギアをクリーチャーから外す */
  | { type: 'uncrossAll' }
  /** 山札の上から1枚目を墓地に置き、直前に選んだクリーチャーのコストのほうが小さければ破壊する */
  | { type: 'millDestroyCheaper' }
  /** discardShield を使うか聞く（使わなければ effect を行う） */
  | { type: 'askDiscardShield'; effect: EffectDef; by: { controller: 0 | 1; source: string } }
  /** クロスギアを1枚選んで動かし、それをクロスしていた（パワー maxPower 以下の）クリーチャーも動かす */
  | { type: 'gearAndHost'; owner: 'opponent' | 'any'; to: 'graveyard' | 'hand'; maxPower?: number }
  /** モード選択（「次の中から1つ選ぶ」） */
  /** times: 選ぶ回数（「次の中から2回選ぶ」）。distinct: 同じものは選べない */
  /** bothIf: この条件を満たしていれば、すべての選択肢を選んでもよい（「〜があれば、両方選んでもよい」） */
  | { type: 'chooseOne'; options: { label: string; effects: EffectDef[]; /** unchosenThisTurn 用の番号（エンジン内部用） */ id?: number }[]; times?: number; distinct?: boolean; bothIf?: Condition; /** このターンにこの能力で選んでいないものからだけ選ぶ */ unchosenThisTurn?: boolean; /** このゲーム中にまだ選んでいないものから選ぶ */ unchosenThisGame?: boolean; /** 相手がどれか選ぶ（使うのは自分） */ chooser?: 'opponent' }
  /** 各プレイヤーのマナゾーンから、その枚数以下のコストのツインパクト呪文を1枚まで選び、唱えた後、持ち主が墓地からエレメント側を出す。picked・asked はエンジン内部用 */
  | { type: 'castManaTwins'; picked?: string[]; asked?: number }
  /** エンジン内部用：墓地にあるカードを、持ち主がバトルゾーンに出す */
  | { type: 'enterFromGrave'; iids: string[] }
  /** 効果の途中の「〜してもよい」：使うかどうかを聞いてから行う（選択肢の中など） */
  /**
   * 「そのプレイヤーは自身の手札をすべて山札の一番下に置き、その枚数と同じ数、カードを引く。その後、自身のシールドゾーンにあるカードをすべて山札の一番下に置き、
   * その枚数と同じ数のカードを山札の上から新しいシールドとして置く」（《Vチャロン》。choose: プレイヤーを1人選ぶ）
   */
  | { type: 'refreshHandShields'; who: 'self' | 'opponent' | 'choose' }
  | { type: 'optional'; effects: EffectDef[]; /** 「そうしなければ、〜」：使わなかった時に行う効果 */ otherwise?: EffectDef[]; /** 使った時に出すカットインの文字（革命0トリガー） */ cutIn?: string }
  /**
   * このクリーチャーと選んだクリーチャーをバトルさせる。
   * fighter: chosen なら、このクリーチャーのかわりに直前に選んだ（出した）クリーチャーがバトルする
   */
  | { type: 'fight'; target: TargetSpec; fighter?: 'chosen' | 'event' | 'equipHost'; iid?: string }
  /** 選んだ2体をバトルさせる（「クリーチャーを2体選ぶ。その2体をバトルさせる」） */
  /** eachSide: 自分と相手のクリーチャーを1体ずつ選ぶ（mine: エンジン内部用、選んだ自分のクリーチャー） */
  | { type: 'fightPair'; target: TargetSpec; eachSide?: boolean; /** eachSide で選ぶ自分のクリーチャーの条件 */ ownFilter?: CardFilter; mine?: string }
  /** ガチンコ・ジャッジ：互いに山札の上を公開し、自分のコストが相手以上なら勝ち（then を処理）。公開したカードは山札の下へ */
  /** power: パワー・ガチンコ・ジャッジ（パワーを比べる）。lose: 負けた時の処理（「自分が負けたら、〜」） */
  | { type: 'gachinko'; then: EffectDef[]; power?: boolean; lose?: EffectDef[]; /** 勝ったら、公開したクリーチャーを召喚してもよく、召喚したら自身は手札に戻る */ winPlay?: boolean; /** 勝ったら、公開したカードを山札の下に置くかわりに出す／唱える */ winUse?: boolean }
  /** エンジンでは処理しない。ログに出してプレイヤーの手動操作に委ねる */
  /** 封印を1つ付ける（封印は、付けられるカードの持ち主の山札の上から1枚目を裏向きで重ねる） */
  | { type: 'seal'; target: TargetSpec; /** 付ける封印の数（省略時は1） */ count?: number }
  /** メテオバーン：このクリーチャーの下にあるカードを count 枚墓地に置く（置いたカードを「選んだカード」として覚える） */
  /** upTo: 下にあるカードを0枚から好きな数まで選んで墓地に置く（「好きな数、墓地に置いてもよい」） */
  /** 下にあるカードを1枚相手に見ないで選ばせ墓地に置く。火のクリーチャーなら墓地から出す（愛銀河マーズ） */
  | { type: 'underRandomToGrave' }
  | { type: 'discardUnder'; /** 見ないで選ぶ（無作為） */ random?: boolean; count: number; upTo?: boolean; /** 墓地のかわりに置く先（battle: 出す） */ to?: 'hand' | 'battle' | 'shield' | 'deckBottom'; /** 進化クリーチャーではないカードだけ */ nonEvolution?: boolean }
  /** 捨てた下のカードが最後の1枚で、この種族なら勝つ */
  | { type: 'winIfLastUnder'; race: string }
  /** 墓地か自分の下のカードを好きな数、選んだクリーチャーの下に置く */
  | { type: 'moveUnderMany'; from: 'graveyard' | 'self'; host: CardFilter; picked?: string[] }
  /** 山札の上3枚のうち、この種族のクリーチャー1体につき追加ターン */
  | { type: 'extraTurnPerTop'; count: number; race: string }
  /** シャッフルして上を表向き。パワー以上のクリーチャーならタップして出してもよく、攻撃を引きつける */
  | { type: 'revealTopLure'; minPower: number; iid?: string }
  /** 種族を選び、名前の違うクリーチャーを最大count体、山札の上に置く */
  | { type: 'raceTopThree'; count: number; race?: string; /** 山札の上ではなく、墓地から手札に戻す */ graveToHand?: boolean }
  /** 直前の効果でカードを1枚以上選んだ（動かした）時だけ続きを処理する（「〜してもよい。そうしたら、〜」）。n: エンジン内部用（選んだ枚数） */
  | { type: 'ifChosen'; then: EffectDef[]; n?: number; /** いまこのゾーンにあるカードだけ数える */ nowIn?: ZoneName; /** この数以上選んでいた時（既定1） */ min?: number; else?: EffectDef[] }
  /** 自分のシールドを1つ見て、山札の上から1枚目と入れ替えてもよい */
  | { type: 'swapShieldDeckTop'; iid?: string }
  /** 選んだクリーチャーが次にタップした時・次の攻撃の終わりに行う印（このターン） */
  | { type: 'markCreature'; target: TargetSpec; mark: 'untapOnTap' | 'untapAfterAttack' | 'destroyAfterAttack' | 'untapOnFirstAttack' }
  /** 山札の上から count 枚を表向きにし、相手が2つの束に分ける。自分は一方を手札に、もう一方を墓地に */
  | { type: 'splitPiles'; count: number; pile?: string[]; cards?: string[] }
  /** エンジン内部用：S・バック（shield: シールドから手札に加えたカード、spell: S・バックを持つ呪文）。両方が手札にあれば、shield を捨てて spell をコストを支払わずに唱える */
  | { type: 'sBack'; shield: string; spell: string }
  /** マジボンバーN：山札の上から1枚目を見て、コストN以下のクリーチャーを1体、手札または山札の上から出してもよい */
  | { type: 'magibomber'; maxCost: number; /** W・マジボンバー：山札の上2枚と手札から2体まで */ count?: number }
  /**
   * シールド・プラス：自分の山札の上から count 枚を、裏向きのまま自分のシールド1つの下に置く（重ねた束を1つのシールドと数える）。
   * upTo: count 枚まで。each: 自分の各シールドの下に1枚ずつ（スーパー・シールド・プラス）
   */
  | { type: 'shieldPlus'; count: number; upTo?: boolean; each?: boolean }
  /** エンジン内部用：手札（墓地）にあるカードを、コストを支払わずに使うか聞く（手札にある間の誘発） */
  | { type: 'handPlay'; iid: string; tapFaceDown?: number; endOfTurn?: 'deckBottom'; ninja?: boolean; spellAfter?: 'deckBottom'; onceKey?: string; debt?: number }
  /** エンジン内部用：ニンジャ・チェンジ（手札の iid と、自分の filter に合うクリーチャー1体を入れ替えてもよい） */
  | { type: 'ninjaChange'; iid: string; filter: CardFilter }
  /** GR召喚：自分の超GRゾーンの上から count 枚を、1枚ずつ召喚する */
  /** tapped: タップして出る。speed: 「スピードアタッカー」を与える。endOfTurn: そのターンの終わりに離れる */
  | { type: 'grSummon'; count: number; tapped?: boolean; speed?: boolean; endOfTurn?: EndOfTurnLeave }
  /** 「その攻撃の後、〜」：いまの攻撃が終わった後に行う */
  | { type: 'afterAttack'; effects: EffectDef[] }
  /** 数字を1つ選ぶ（後の文の「その数字と同じコストの」で使う） */
  | { type: 'chooseNumber'; min?: number; max?: number }
  /** 直前に選んだカードのコストを「選んだ数字」にする（後の costIsChosenNumber で使う） */
  | { type: 'numberFromChosen' }
  /**
   * このカードを裏返す（覚醒・龍解・解除・ループ覚醒）。
   * to: back は裏面（コストの大きいほう・クリーチャー側）、front は表面、toggle はいまと反対の面。untap: 裏返した後アンタップする
   */
  | { type: 'flipSelf'; to: 'back' | 'front' | 'toggle'; untap?: boolean }
  /** 攻撃を中止する（ブロック・バトル・ブレイクをしない。攻撃の終わりは行う） */
  | { type: 'cancelAttack' }
  /** このクリーチャーの一番上のカードを破壊する（下のカードがクリーチャーとして残る） */
  /** target があれば、選んだクリーチャーの一番上のカードを to に置く（to がなければ破壊） */
  | { type: 'destroyTopCard'; target?: TargetSpec; iid?: string; to?: 'mana' | 'hand' }
  /** 手札をすべて山札に加えてシャッフルし、同じ枚数を引く */
  | { type: 'redrawHand'; who: 'self' | 'both' }
  /** 手札とマナゾーンのカードをすべて、同時に入れ替える（マナゾーンにはタップして置く） */
  | { type: 'swapHandMana'; who: 'self' | 'both' }
  /** この攻撃では、ブロックしてもバトルをしない（両方タップしたまま） */
  | { type: 'skipBattle' }
  /**
   * 選んだカードの中から、持ち主が1枚選んで手札に戻し、残りを破壊する（マナゾーンのカードは墓地に置く）。
   * picked: エンジン内部用（選んだカード）
   */
  | { type: 'splitFate'; target: TargetSpec; picked?: string[] }
  /** このカードの呪文側を、コストを支払わずに唱える（ラスト・バースト：破壊された後、墓地などにあるこのカード） */
  | { type: 'castSelfTwin' }
  /** このカードの呪文側を、バトルゾーンに置いたままコストを支払わずに唱える（スマッシュ・バースト） */
  /** target: 「自分のツインパクトクリーチャー1体の呪文側を」：選んだクリーチャーの呪文側（なければこのクリーチャー） */
  | { type: 'castOwnTwin'; target?: TargetSpec }
  /** 対象のカードを、コストを支払わずに使う（唱える・出す）。「その呪文を」「選んだ呪文を」は target.ref で指す。as: 'spell' は「唱える」（クリーチャー側では使わない） */
  | { type: 'playFree'; target: TargetSpec; as?: 'spell'; after?: 'deckBottom' | 'shield' | 'hand'; /** カードの持ち主が使う */ asOwner?: boolean }
  /** 相手の手札を見る */
  | { type: 'lookAtHand' }
  /** エレメントを1つ選び、持ち主の山札に混ぜて上1枚を表向きにする。エレメントなら出し、違えば山札の下へ */
  | { type: 'shuffleElement' }
  /** 山札の上から同じ名前のカードが2枚出るまで表向きにし、その2枚を手札に加えてシャッフルする */
  | { type: 'revealUntilPair' }
  /** 各プレイヤーは exceptRace 以外のクリーチャーをすべて山札に加えてシャッフルし、1体につき1枚引く（moved はエンジン内部用） */
  | { type: 'shuffleInAndDraw'; exceptRace: string; moved?: string[] }
  /** このクリーチャーは、次の自分のターンのはじめにアンタップしない */
  | { type: 'skipNextUntap'; target?: TargetSpec }
  /** 自分のシールドゾーンの表向きのカード（束の下も）を count 枚選んで裏向きにする */
  | { type: 'faceDownShieldCards'; count: number }
  /** 自分の山札の上から1枚目を見て、コストを支払って召喚する・唱えることができる（《ハタモチ・チュリス》） */
  | { type: 'payTopCard'; /** コストを支払わずに使う */ free?: boolean; /** この条件のカードだけ使える */ filter?: CardFilter }
  /** 直前に手札に加えたシールドの「S・トリガー」を使ってもよい */
  | { type: 'offerTrigger' }
  /** 自分の山札の上から2枚を見て、1枚を裏向きの新しいシールドにし、もう1枚を表向きでその上に置く（《フッキード・リカバリー》） */
  | { type: 'topTwoAsShield' }
  /** 自分のクリーチャー1体につき相手のクリーチャーを1体選び、その2体をバトルさせる */
  | { type: 'fightEach'; iids?: string[] }
  /** 山札から呪文を2枚まで選び、相手が選んだ1枚を墓地に置き、残りをコストを支払わずに唱える */
  | { type: 'deckSpellDuel'; maxCost: number; picked?: string[] }
  /** 相手のシールドか手札を見ないで count 枚選び、呪文は自分が唱えてもよい。残りは相手の墓地へ */
  | { type: 'stealSpells'; count: number; rest?: string[] }
  /** 選んだクリーチャーを、それぞれタップまたはアンタップする。iid: エンジン内部用（どちらにするか聞いているクリーチャー） */
  | { type: 'tapOrUntap'; target: TargetSpec; iid?: string }
  /** エンジン内部用：山札から選んだカードの行き先を、1枚ずつ2つの中から選ぶ */
  | { type: 'chooseDest'; iids: string[]; options: ('hand' | 'battle' | 'mana' | 'shield' | 'graveyard')[]; /** マナゾーンに置く時はタップする */ tapped?: boolean }
  /** エンジン内部用：攻撃先を、このクリーチャーか自分のタップしているクリーチャーに変える */
  | { type: 'redirectAttack'; iid: string }
  /** 相手の攻撃の攻撃先（プレイヤーかタップしているクリーチャー）を選び直す */
  | { type: 'pickAttackTarget' }
  /** 相手はバトルゾーン・シールドゾーン・マナゾーンの表向きのカードを合計 count 枚選んで墓地に置く */
  | { type: 'foeBuryFaceUp'; count: number }
  /** 離れる前に下にあったカードをすべて手札に加える */
  | { type: 'formerUnderToHand'; /** 手札に加えた「S・トリガー」を使ってもよい */ trigger?: boolean } | { type: 'formerAurasToHand'; /** 手札のかわりにマナゾーンへ */ to?: 'mana' } | { type: 'grPickSummon'; count: number; budget: number }
  /** 相手の手札を無作為に count 枚選び、相手のクリーチャー1体の下に置く */
  | { type: 'handUnderCreature'; count: number }
  /** 山札の上から見て、コストの合計が budget 以下・または全部違うコストになるように好きな数選ぶ */
  | { type: 'revealPick'; count: number; filter?: CardFilter; budget?: number; distinctCost?: boolean; to: 'battle' | 'hand'; restTo: 'hand' | 'mana' | 'deckBottom'; restFaceDown?: boolean; picked?: string[] }
  /** 選んだシールド以外の相手のシールドをすべてブレイクする */
  | { type: 'breakAllButChosen' }
  /** このターン中に攻撃したら、ターンの終わりに選んだクリーチャーを山札の下に置く */
  | { type: 'markLeaveIfAttacked'; /** 山札の下に置くかわりに破壊する */ destroy?: boolean }
  /** 直前に選んだクリーチャーと自分が両方いる間、どちらも攻撃もブロックもできない */
  | { type: 'lockPair' }
  /** 直前に選んだクリーチャーは、このターン、自分の他のクリーチャーがアンタップ状態でも攻撃できる */
  | { type: 'openToAttack' }
  /** そのプレイヤーのクリーチャーを1体まで選んで山札の下に置き、選んだら持ち主はクリーチャーが出るまで表向きにして出す */
  | { type: 'bottomAndRevive'; who: 'self' | 'opponent'; chosen?: boolean }
  /** 山札の上から3枚を表向きにし、無色の数だけ自分のクリーチャーを選んで追加ブレイクを与える */
  | { type: 'colorlessExtraBreak' }
  /** ドギラゴン／ドキンダム・ガチャを回し、出た目の能力を使う（times 回） */
  | { type: 'gacha'; kind: 'dogiragon' | 'dokindam'; times: number }
  /** 次の自分のターンのはじめまで、相手のマナゾーンのカードのマナの数字は0 */
  | { type: 'foeManaZero' }
  /** 名前の違う同じ種族のデュエルメイトが3枚そろったら、裏返してリンクする */
  | { type: 'duelistLink'; race: string }
  /** 自分はゲームに負ける */
  /** コスト maxCost 以下のドラグハート・クリーチャー（裏面）を1体、自分の超次元ゾーンから裏面で出す */
  | { type: 'putDragheartCreature'; maxCost: number; keywords?: Keywords }
  /** そのプレイヤーは、filter に合うカードが count 枚出るまで、自身の山札の上からカードを墓地に置く */
  | { type: 'millUntil'; who: 'self' | 'opponent'; count: number; filter: CardFilter }
  | { type: 'announce'; text: string } // ゲームの処理がない文（握手を求める等）をログに出す
  | { type: 'loseGame' }
  /** 手札にあるこのカードをバトルゾーンに出す（フィールド） */
  | { type: 'putSelfFromHand' }
  // ── 公式カードの残り（restC）──
  /** 超GRの上から count 枚を見て、好きな順序で戻す */
  | { type: 'reorderGr'; count: number }
  /** 山札の上から1枚を見る。ビビッドローを持つならコストを支払わずに使ってもよい。そうしないなら手札に加える */
  | { type: 'peekTopVivid'; iid?: string }
  /** このターン、次に使う自分のカード（civ の文明／altName の能力）のコストを少なくする。min: 支払うコストの下限 */
  | { type: 'nextUseDiscount'; amount: number; min: number; civ?: Civilization; altName?: string; spellOnly?: boolean }
  /** 自分のマナゾーンのコスト max 以下のオーラを1枚選び、このオーラが付いているクリーチャーに付けてもよい */
  | { type: 'auraFromMana'; max: number }
  /** バトルゾーンの自分のオーラを好きな枚数選び、このクリーチャーに付けてもよい */
  | { type: 'gatherAuras' }
  /** このターン、「クリーチャーがバトルゾーンを離れない」効果を無視する */
  | { type: 'ignoreStayThisTurn' }
  /** 相手とジャンケンする（あいこはやり直し）。times: 続けてすべて勝ったら win、1度でも負けたら lose */
  | { type: 'janken'; win?: EffectDef[]; lose?: EffectDef[]; times?: number; /** 自分が出した手・あいこの回数（エンジン内部用） */ mine?: number; ties?: number }
  /** 直前に選んだカード1枚ごとに、それを「直前に選んだカード」にして effects を行う */
  | { type: 'eachChosen'; effects: EffectDef[]; iids?: string[] }
  /** 未開封の拡張パックを開ける：登録されているカードから5枚を無作為に出す。board: GRクリーチャーは出し、残りはシールドに。pick: マナの枚数以下のクリーチャー1体を出す */
  | { type: 'openPack'; use: 'board' | 'pick'; pack?: string[] }
  /** 自分のシールドを1つの束にして、山札と入れ替える */
  | { type: 'swapShieldsDeck' }
  /** シールドを要塞化している城を1枚選び、持ち主の手札に戻す */
  | { type: 'castleToHand' }
  /** 直前にシールド・プラスした束を見る。toDeckTop：下のカードを1枚選び、山札の一番上に置く */
  | { type: 'shieldStack'; toDeckTop?: boolean }
  /** 直前に選んだクリーチャーを、zones から max 枚まで選んだカードの上に重ねて出す */
  | { type: 'enterOnCards'; max: number; filter: CardFilter; zones: Array<'deck' | 'hand' | 'graveyard'>; iid?: string }
  /** このオーラを、自分の他のGRクリーチャー1体に付けてもよい */
  | { type: 'moveAuraToOtherGr' }
  /** このオーラが付いているクリーチャーを、このブロックの後で破壊する */
  | { type: 'destroyHostAfterBlock' }
  /** 山札の上から count 枚を表向きにし、種族がすべて異なるようにクリーチャーを好きな数選んで手札に加える。残りは山札の下 */
  | { type: 'revealDistinctRaces'; count: number }
  /** 超バズレンダ等の再使用の印（内部用） */
  | { type: 'countOlUse' }
  /** ターンのはじめのアンタップに上限がある時の選択（内部用） */
  | { type: 'chooseUntap'; candidates: string[]; max: number }
  /**
   * 条件に合うカードが count 枚出るまで、山札の上から表向きにする。出たカードを to へ、残りを restTo へ
   * （「ファイアー・バードが3体出るまで表向きにし、その3体を出す。その後、山札をシャッフルする」）
   */
  /**
   * countChosen: 数は直前の効果で選んだカードのうち、実際にバトルゾーンを離れた数（「〜をすべて破壊する。その後、それと同じ数の〜が出るまで」）。
   * chosen: エンジン内部用（直前に選んだカード）
   */
  | { type: 'revealUntil'; /** 出してもよい（出さなければ山札に残る） */ mayPut?: boolean; /** コストが直前に選んだカードのコスト+この数のものを探す */ costPlusChosen?: number; /** 直前に選んだカードの持ち主／相手が自身の山札で行う */ who?: 'chosenOwner' | 'opponent'; filter: CardFilter; count: number; /** 直前に選んだ名前（chooseName）のカードが出るまで */ chosenName?: boolean; /** 表向きにしたカードをすべて手札に加える */ allToHand?: boolean; to: 'hand' | 'battle' | 'under' | 'mana' | 'graveyard'; restTo: 'graveyard' | 'shuffle' | 'deckBottom' | 'mana' | 'battle'; countChosen?: boolean; chosen?: string[];
      /** こうして出したクリーチャーが filter に合えば、この呪文を唱えた後、墓地のかわりに to に置く */
      spellAfterIfHit?: { filter: CardFilter; to: 'deckBottom' | 'hand' | 'mana' } }
  /**
   * 山札の上から count 枚を表向きにし、それがすべて filter に合えば（sameCost: さらに全部同じコストなら）すべて to へ。
   * そうでなければ全部を restTo へ（「それがすべて同じコストのクリーチャーなら出す。そうでなければ、好きな順序で山札の下に置く」）
   */
  | { type: 'revealTopAll'; count: number; filter?: CardFilter; sameCost?: boolean; to: 'hand' | 'battle'; restTo: 'deckBottom' | 'graveyard' | 'top' }
  /**
   * 山札の上から count 枚を表向きにし（distinctCost: それらがすべて異なるコストなら）、その中から filter に合うカードを好きな数、コストを支払わずに使ってもよい。
   * 残りをすべて restTo に置く（《五輪の求道者 清永》。ツインパクトは両方のコストを持つものとして比べる）。from・rest はエンジン内部用
   */
  | { type: 'revealTopUse'; count: number; distinctCost?: boolean; /** 各文明のカードを1枚ずつ（選んだカードに別々の文明を割り当てられること） */ perCiv?: boolean; filter?: CardFilter; restTo: 'mana' | 'deckBottom' | 'graveyard' | 'hand'; from?: string[]; rest?: string[]; /** 処理中：選んだカードと、ツインパクトで使う面 */ picked?: string[]; sides?: Record<string, 'main' | 'twin'> }
  /**
   * 「自分の山札の上から1枚を見てもよい。それが手札の枚数以下のコストなら、コストを支払わずに使ってもよい。実行しないなら、手札に加える」（西方より来る激流の竜騎公）。
   * iid はエンジン内部用（見た後の確認の段階）
   */
  | { type: 'peekTopUse'; iid?: string }
  /**
   * 「下にあったカードをすべて墓地から、自分のNEOクリーチャーまたは進化クリーチャー1体の下に置くか、表向きの1つのシールドとしてシールド化する」（華謡の精霊カンツォーネ）。
   * target: 動かすカード（自分の墓地の、条件に合うものすべて）。host: 下に置く先のクリーチャーの条件（下に置けるクリーチャーがなければシールド化だけ）。mode はエンジン内部用
   */
  | { type: 'underOrShieldPile'; target: TargetSpec; host: CardFilter; mode?: 'under' | 'shield' }
  /** 「次の能力をN回まで使う」：使うかどうかを1回ずつ聞く */
  | { type: 'upToTimes'; times: number; effects: EffectDef[] }
  /**
   * バズレンダ：出た時に [OL] 能力（effects）を1回と、追加で cost を支払った回数使う。
   * 追加の支払いは、コストを支払って出た時だけ、この効果を処理する時に回数を選んでマナをタップする
   */
  | { type: 'buzzRenda'; cost: number; effects: EffectDef[] }
  /** ダイナモ：自分の他のダイナモ1体を選び、そのターンの終わりまで、このクリーチャーのパワーと能力を加える */
  | { type: 'dynamo' }
  /** シールド・フォース：自分のシールドを1つ選んでもよい（選んだシールドがある間、{l} 能力が働く） */
  | { type: 'shieldForce' }
  /** 自分の墓地にあるカードすべてと、マナゾーンにあるカードすべてを入れ替える */
  | { type: 'swapGraveMana' }
  /** G・リンク：このクリーチャーを、つながる自分のゴッドにリンクしてもよい */
  | { type: 'godLink' }
  /** ゴッドのリンクをすべて外す（who: そのゴッドの持ち主） */
  | { type: 'godUnlink'; who: 'self' | 'opponent' | 'any' }
  /** このターンの終わりに effects を行う（「このターンの終わりに、自分のクリーチャーを1体破壊する」） */
  | { type: 'atTurnEnd'; effects: EffectDef[] }
  /** 「次の自分のターンのはじめに、〜」：次に自分のターンが始まる時に1度だけ行う */
  | { type: 'atNextTurnStart'; effects: EffectDef[]; /** 相手のターンのはじめに */ who?: 'opponent' }
  /**
   * 選んだクリーチャーの能力を1つ使う（「その〜の「このクリーチャーが出た時」で始まる能力を1つ使う」、キズナの [P] 能力、Jビッグ）。
   * jbig: 「Jビッグ」の能力は使わない
   */
  /** thenDeckBottom: その後、選んだカードを持ち主の山札の下に置く（能力がなくても置く。《深淵の壊炉 マーダン=ロウ》） */
  /** メクレイドし終えた：「自分がメクレイドした時」を誘発させる（パーサーがメクレイドの後ろに足す） */
  | { type: 'mekuraidDone' }
  | { type: 'useAbilityOf'; /** その能力の「このクリーチャー」を、能力を使う側にする */ asSelf?: boolean; target: TargetSpec; when: TriggerEvent; /** 選んだカードそれぞれの能力をすべて（1つずつ、使うか選ぶ） */ all?: boolean; jbig?: boolean; thenDeckBottom?: boolean }
  /**
   * 「〜1体につき、〜する」：数えた数だけ effects を行う（引く枚数・選ぶ数は掛け算にする）。
   * per: 'chosen' は直前の効果で選んだ（動かした）カードの数（「こうして破壊したクリーチャー1体につき」）。n: エンジン内部用
   */
  /** per 'hostAuras'：発生源のオーラを付けたクリーチャーに付いているオーラの数（「そのクリーチャーに付いているオーラ1つにつき」） */
  | { type: 'repeat'; /** くり返す前に1度だけ行う（0回でも行う） */ first?: EffectDef[]; per: Quantity | 'chosen' | /** 直前に選んだカードの文明の数 */ 'chosenCivs' | /** 直前に選んだカードのコストの合計 */ 'chosenCost' | /** 直前に選んだクリーチャーに含まれるカードの枚数 */ 'chosenStack' | 'hostAuras' | 'formerAuras' | 'formerGears' | 'brokeThisAttack' | 'foeBrokenThisTurn' | /** 離れる前にこのクリーチャーの下にあった枚数 */ 'formerUnder'; /** 回数に足す */ plus?: number; unit: number; effects: EffectDef[]; n?: number; /** per: 'chosen' で数えるカードの条件（「こうして捨てた、名前に《ボルシャック》とあるカード1枚につき」） */ chosenFilter?: CardFilter }
  /** マナを支払う（タップする）。払えなければ何もしない（「[dd02]支払って」） */
  | { type: 'payMana'; amount: number; civs?: Civilization[]; /** 支払えた時だけ行う */ then?: EffectDef[]; /** 支払えなかった時に行う */ else?: EffectDef[] }
  /** 「そのクリーチャーは進化元になれる〜の上に置く」：手札にあるこのカードを、条件に合う自分のクリーチャーの上に置いてもよい */
  | { type: 'putSelfOnto'; filter: CardFilter; /** 誘発の原因になったクリーチャーの上だけ */ event?: boolean; iid?: string }
  /** 直前に置いたカードが filter に合えば、次の自分のターンのはじめまで、このクリーチャーはそのクリーチャーになる */
  | { type: 'becomeChosen'; filter: CardFilter; thisTurn?: boolean }
  /** 直前に表向きにしたカード以下のコストの相手のクリーチャーは、次の自分のターンのはじめまで攻撃できない */
  | { type: 'lockAttackUpToChosenCost' }
  | { type: 'crossToEvent'; target: TargetSpec }
  | { type: 'recross' }
  | { type: 'yobinionFor'; race?: string; iid?: string; forced?: boolean }
  | { type: 'evolveOntoSelf'; count: number; nameIncludes: string; /** 山札の上ではなく、手札のこのコスト以下の進化できるクリーチャーから選ぶ */ fromHandMaxCost?: number; fromZone?: 'graveyard'; filter?: CardFilter; ignoreBase?: boolean; destroyAtEnd?: boolean }
  /** 文明を1つ選ぶ。このターン、相手はその文明の呪文を唱えられない */
  | { type: 'lockSpellCiv'; /** 呪文ではなく、その文明のクリーチャーが次の自分のターンのはじめまで自分を攻撃できない */ attack?: boolean }
  /** 自分の墓地のオーラを1枚選ぶ。直前に破壊したクリーチャーよりコストが小さければ出し、そうでなければ手札に加える */
  | { type: 'graveAuraByDestroyedCost' }
  /** 自分の超GRの上から1枚目を見て、一番下に置いてもよい */
  | { type: 'grTopToBottom' }
  /** 奇数か偶数を選ぶ。次の自分のターンのはじめまで、その側のコストの相手のクリーチャーは攻撃もブロックもできない */
  | { type: 'parityLock' }
  /** 数字を1つ選ぶ。次の自分のターンのはじめまで、相手はそのコストの呪文を唱えられない */
  | { type: 'lockSpellCost' }
  /** 負けるまで相手とガチンコ・ジャッジする。勝った回数だけ、シールドをブレイクする／相手がクリーチャーかシールドをマナに置く */
  | { type: 'gachinkoRepeat'; power?: boolean; per: 'break' | 'foeToMana' | 'handBlockers' | 'huntersOut' | 'each'; /** per: each の時、勝った回数だけ行う */ effects?: EffectDef[]; /** 負けても、この回数だけジャッジする */ times?: number; /** per: each で、勝った回数ごとの効果（なければ effects をその回数） */ byWins?: Record<number, EffectDef[]>; /** 負けるまでではなく、相手のシールドの数だけ行う */ foeShieldTimes?: boolean }
  /** 山札の上から count 枚を表向きにし、カードタイプが異なるものを好きな数手札に加える。残りは山札の下 */
  | { type: 'revealDistinctTypes'; count: number }
  /** このターン、その名前の能力を使ったことを覚える */
  | { type: 'markUsed'; key: string }
  /** zone（mill なら山札の上から墓地に置いたカード）のゴッドを、リンクできる自分のゴッドにリンクして出す。max 体まで。toChosen は直前に出したゴッドにだけ */
  | { type: 'linkGods'; zone: 'hand' | 'graveyard' | 'deck'; max: number; mill?: number; pool?: string[]; toChosen?: boolean; hosts?: string[] }
  /** 各プレイヤーのクリーチャーを2体選び、1体をもう1体の下に置く */
  | { type: 'stackTwo'; player?: PlayerIndex; who?: 'opponent' }
  /** 出たクリーチャー（ref: event）の「出た時」の能力をもう1度使う（Dの機関 オール・フォー・ワン） */
  | { type: 'repeatSummonTriggers'; target: TargetSpec }
  /** 離れたこのクリーチャーの下にあったクリーチャーをアンタップする */
  | { type: 'untapFormerUnder' }
  /** 山札の上から3枚を表向きにして、指定の種族1体につき1回 then を行ってもよい（残りは下へ） */
  | { type: 'thrillingThree'; races: string[]; then: EffectDef[] }
  /** 山札から、直前に選んだクリーチャーの下に最大 count 体置いて、山札をシャッフルする */
  | { type: 'deckUnderChosen'; count: number }
  /** 自分のシールドをすべて裏向きにしてシャッフルする */
  | { type: 'shuffleShields' }
  /** いまバトルを始めた2体を手札に戻す */
  | { type: 'returnBattlers' }
  /** バトルゾーンの全クリーチャーの下のカードを墓地に置く */
  | { type: 'stripAllUnder' }
  /** 直前に選んだ進化クリーチャーの下のカードをすべて、持ち主の手札に戻す */
  | { type: 'returnUnderOfChosen' }
  | { type: 'launcherE'; race: string; tapped?: number; step?: number; /** タップしたクリーチャーを「選んだ」ものにして続ける */ then?: EffectDef[] }
  | { type: 'lockAllBut'; mine?: string; step?: number }
  /** 自分（または対象）のクリーチャーのハイパーモードを解放する */
  | { type: 'unlockHyper'; target: TargetSpec }
  /** このターン、選んだクリーチャーが破壊された時、自分はカードを draw 枚引く */
  | { type: 'drawWhenDestroyed'; target: TargetSpec; draw: number }
  /** 次の自分のターンのはじめまで、直前に選んだクリーチャーよりパワーが小さいクリーチャーに攻撃されない */
  | { type: 'protectBelowChosen' }
  /** 選んだカードの持ち主が、options の1つを選んで行う */
  | { type: 'ownerChoose'; options: { label: string; effects: EffectDef[] }[]; iid?: string }
  // ── officialRestH の効果 ──
  /** 山札の上から count 枚を表向きにし、filter に合う1枚につき effects を1回行う。その後、表向きにしたカードを好きな順序で山札の下へ */
  | { type: 'revealPerHit'; count: number; filter: CardFilter; effects: EffectDef[]; /** 好きな順序で山札の上か下へ（省略時は下） */ restTo?: 'topOrBottom' }
  /** 直前に選んだクリーチャーは、この能力の発生源がバトルゾーンにある間アンタップしない */
  | { type: 'holdTappedBySource' }
  /** このターン「ダイナモ」を使った回数だけ、このクリーチャーは追加でブレイクする */
  | { type: 'unblockedDynamoBreak' }
  /** filter の呪文が出るまで表向きにし、残りをシャッフル。その呪文を唱えてもよい（唱えなければ山札の下） */
  | { type: 'revealSpellToCast'; filter: CardFilter }
  /** 自分の手札を count 枚、相手に見ないで選ばせて表向きにする（後の文の「その中から」は ref: chosen） */
  | { type: 'foePicksMyHand'; count: number }
  /** 直前に選んだカード1枚につき、同じ名前のクリーチャーを1体まで山札から出し、シャッフルする */
  | { type: 'deckSameNameForChosen' }
  | { type: 'manual'; text: string };

export const TRIGGER_EVENTS = [
  /** このカードを「G・ストライク」で相手に見せた時 */
  'onSelfGStrike',
  'onSummon',
  /** 自分のクリーチャーの攻撃の終わりに、その攻撃中にシールドをブレイクしていた */
  'onAllyAttackBrokeEnd',
  /** 自分のカード（filter）の効果で相手のクリーチャーが破壊された時 */
  'onFoeDestroyedByMyCard',
  /** 相手が自分のクリーチャーまたはタマシードを選んだ時 */
  'onOwnTargeted',
  /** 各ターン、自分のN体目のクリーチャー（このクリーチャー自身を含む）が出た時 */
  'onOwnNthEnter',
  /** 自分（または相手）の他のクリーチャーがバトルに勝った時 */
  'onOtherBattleWin',
  'onDestroyed',
  'onAttack',
  'onCast',
  'onTurnStart',
  'onTurnEnd',
  'onBlock',
  'onBattleWin',
  'onBattle',
  /** 自分のカードが墓地から手札に戻った */
  'onGraveReturn',
  /** このクリーチャーの [OL] 能力（バズレンダ）を使った時 */
  'onBuzzRenda',
  /** 「ムゲンクライム」でこのクリーチャーをタップした時 */
  'onMugenTap',
  /** このクリーチャーがバトルに負けた時（event は相手クリーチャー） */
  'onBattleLose',
  /** 自身がバトルに負けて墓地に置かれた後（「墓地から出す」用。onBattleLose は破壊より先に解決される） */
  'onSelfBattleDestroyed',
  'onOtherSummon',
  /** クリーチャーがアンタップした時（who で誰のクリーチャーか） */
  'onOtherUntap',
  'onLeave',
  'onShieldBroken',
  /** カードを引いた時（who で誰が引いたか、minDrawCount でそのターン何枚目以降か） */
  'onDraw',
  /** このカードを引いた時 */
  'onSelfDrawn',
  /** 「ムゲンクライム」能力を使ってこのクリーチャーをタップした時 */
  'onMugenTap',
  /** 他のクリーチャーがブロックした時 */
  'onOtherBlock',
  /** 他のクリーチャーが攻撃する時・破壊された時・離れた時（who・filter で絞る） */
  'onOtherAttack',
  /** 他のクリーチャーがプレイヤーを攻撃する時（「相手のクリーチャーが自分を攻撃する時」） */
  'onOtherAttackPlayer',
  /** 他のクリーチャーがこのクリーチャーに破壊された時（バトル・このクリーチャーの能力。who・filter で絞る） */
  'onDestroyedByThis',
  'onOtherDestroyed',
  'onOtherLeave',
  /** このクリーチャーの攻撃の終わりに */
  'onAttackEnd',
  /** このクリーチャーが禁断解放した時 */
  'onUnleash',
  /** このクリーチャーがタップした時（攻撃・効果） */
  'onTap',
  /** このクリーチャーが攻撃された時 */
  'onAttacked',
  /** クリーチャーが攻撃された時（who で持ち主を絞る。自分自身も含む。event は攻撃されたクリーチャー） */
  'onAnyAttacked',
  /** このクリーチャーが相手に選ばれた時（相手の能力の対象として選ばれた） */
  'onTargeted',
  /** カードがシールドゾーンに置かれた時（who で誰のシールドゾーンか） */
  'onShieldAdded',
  /** 自分が「シールド・プラス」を使った（who がなければ、その能力の持ち主が使った時だけ） */
  'onShieldPlus',
  /** 自分の城をシールドゾーンに置いた */
  'onCastlePlaced',
  /** このクリーチャーが表向きでシールドゾーンに加えられた時 */
  'onSelfFaceUpShield',
  /** 手札を捨てた時（who で誰が捨てたか） */
  'onDiscard',
  /** カードを使った（実行した）時（who で誰が使ったか） */
  'onPlay',
  /** 呪文を唱えた時（who で誰が唱えたか） */
  'onSpellCast',
  /** 呪文が山札以外から自分の手札に加えられた（event はその呪文） */
  'onSpellToHand',
  /** このカードの上の封印が外された */
  'onSelfSealRemoved',
  /** 相手のマナゾーンからカードが離れた（1枚ごと） */
  'onFoeManaLeft',
  /** 自分が「G・ストライク」を使った時 */
  'onGStrike',
  /** シンカパワー：このクリーチャーが進化する時（上に進化クリーチャーが置かれた時。効果は進化した後のクリーチャーが使う） */
  'onEvolved',
  /** カードがこのクリーチャーの下を離れた時（メテオバーンなどで、下のカードだけが離れた時） */
  'onUnderLeft',
  /** カードが自分のクリーチャーの下を離れた時（このクリーチャー自身も含む） */
  'onOwnUnderLeft',
  /** カードがシールドゾーンを離れた時（who で誰のシールドゾーンか） */
  'onShieldLeft',
  /** このクリーチャーがシールドをブレイクした時（1回のブレイクで1度） */
  'onBreak',
  /** 他のクリーチャーがシールドをブレイクした時（who・filter で絞る） */
  'onOtherBreak',
  /** このクリーチャーがバトルゾーンから墓地に置かれた時（「このカードが墓地に置かれた時、その直前にバトルゾーンにあれば」） */
  'onToGraveFromBattle',
  /** このクリーチャーが覚醒した時・龍解した時（裏返ってクリーチャー側・コストの大きい側になった時） */
  'onAwaken',
  /** このクリーチャーが相手プレイヤーを攻撃してブロックされなかった時 */
  'onUnblocked',
  /** このクリーチャーにクロスギアをクロスした時 */
  'onCrossed',
  /** 「（このクリーチャーで）攻撃するかわりに、タップして次の能力を使ってもよい」の能力（TAP_ABILITY で使う） */
  'onTapAbility',
  /** 「自分の（filter の）クリーチャーをタップし、攻撃するかわりに次の能力を使ってもよい」：他のクリーチャーにも使わせる能力（TAP_ABILITY の via で使う） */
  'onTapLent',
  /** このクリーチャーの各ブレイクの前に（攻撃によるブレイクを1つずつに分け、その前に誘発する） */
  'onBeforeBreak',
  /** このクリーチャーの「EXライフ」シールドが離れた時 */
  'onExLifeLeft',
  /** このカード自身がゾーンを移った時（movedFrom → movedTo。「手札からマナゾーンに置いた時」「超次元ゾーンに置かれた時」）。移った先のゾーンにある間に誘発する */
  'onSelfMoved',
  /** 相手の呪文・クリーチャーの能力で、このカードが自分の手札から捨てられた時 */
  'onSelfDiscardedByFoe',
  /** 相手の呪文・クリーチャーの能力で、自分のカードが山札の一番下に置かれた時 */
  'onDeckBottomByFoe',
  /** 相手のクリーチャーが自分を攻撃してブロックされなかった時 */
  'onFoeUnblockedAtMe',
  /** 自分のクリーチャー（このクリーチャーも）が相手プレイヤーを攻撃してブロックされなかった時 */
  'onOwnUnblocked',
  /** 相手のクリーチャーが（クリーチャーかプレイヤーを）攻撃してブロックされなかった時 */
  'onGachinkoShown', // ガチンコ・ジャッジでこのカードを見せた時
  'onFoeJanken', // 相手がジャンケンで手を出した時（jankenHand）
  'onGachinkoWon', // 自分がこのカードを見せてガチンコ・ジャッジに勝った時
  'onOwnGachinkoWin', // 自分の攻撃中のガチンコ・ジャッジに勝った時（対象は攻撃クリーチャー）
  'onFoeUnblocked',
  /** 自分のマナゾーンにカードが置かれた時（スペース・チャージ。filter は置かれたカード） */
  'onManaPut',
  /** 他のクリーチャーの攻撃の終わりに */
  'onOtherAttackEnd',
  /** 他のクリーチャーがタップした時 */
  'onOtherTap',
  /** カードが墓地を離れた時（who で誰の墓地か） */
  'onGraveLeft',
  /** これ（オーラ）をクリーチャーに付けた時 */
  'onAttached',
  /** 自分のクリーチャーにオーラが付いた時 */
  'onOwnAuraAttached',
  /** このオーラと同じクリーチャーに、このオーラか他のオーラが付いた時（原因はそのクリーチャー） */
  'onHostAuraAttached',
  /** [P] 能力（キズナで使う。出来事では誘発しない） */
  'onLabelP',
  /** このクリーチャーを別のクリーチャーの上に重ねた時（進化・侵略。バトルゾーンから重ねるS級侵略も含む） */
  'onStacked',
  /** カードが墓地に置かれた時（who で誰の墓地か。どこからでも、1枚ごとに誘発する） */
  'onGravePut',
  /** このクリーチャーがどこからでも墓地に置かれた時 */
  'onSelfGravePut',
  /** 自分の（filter に合う）カードの「ニンジャ・ストライク」能力を使った時（使うと決めた時。そのカードはまだ手札にある） */
  'onNinjaStrike',
  /** このクリーチャーの下のカードが underReach 枚になった時（下に置かれた時） */
  'onUnderReach',
  /** カードが超次元ゾーンに置かれた時（who で誰の超次元ゾーンか） */
  'onHyperPut',
  'onMekuraid',
  'onMilled',
  /** このクリーチャーがアンタップした時 */
  'onUntap',
  /** このクリーチャーがブロックされた時 */
  'onBlocked',
  /** 自分の他のクリーチャーがブロックされた時 */
  'onOwnBlocked',
  /** 自分のクリーチャーがバトルする時（このクリーチャー自身も。バトルの前） */
  'onOwnBattle',
  /** 自分の他の進化クリーチャーを、クリーチャーの上に置いた時（侵略なども含む） */
  'onOwnStacked',
  /** 相手の呪文・能力によって、自分のクリーチャーがタップした時 */
  'onOwnTappedByFoe',
  /** 相手がジャンケンでグーを出した時 */
  /** このクリーチャーがシールドを1つ以上ブレイクする前（1回のブレイクにつき1度） */
  'onBeforeShieldBreak',
  /** カードが自分のマナゾーンを離れた時 */
  'onOwnManaLeft',
  /** このカードの封印がすべて外れた時 */
  'onSealsCleared',
  /** 自分のクリーチャーがバトル中に破壊された時 */
  'onBattleDestroyed',
  /** このクリーチャーが零龍卍誕した時 */
  /** 自分のカードに付いていた封印が墓地に置かれた時 */
  'onOwnSealToGrave',
  'onZeronBirth', 'onGodLinked',
  /** 相手によって、自分のマナゾーンのカードが墓地に置かれた時（event はそのカード） */
  'onManaBuriedByFoe',
  /** このクリーチャーがブレイクしたシールドの「S・トリガー」を相手が使った時 */
  'onBrokenTriggerUsed',
  /** 「S・トリガー」が使われた時（who で誰が使ったか） */
  'onShieldTriggerUsed',
] as const;
export type TriggerEvent = (typeof TRIGGER_EVENTS)[number];

export interface TriggeredAbility {
  /** このターン最初の自分の呪文だけ */
  firstSpellThisTurn?: boolean;
  /** 相手の呪文で破壊された時だけ */
  byFoeSpell?: boolean;
  /** スペース・チャージの q 能力 */
  spaceCharge?: boolean;
  /** 表向きで自分のシールドゾーンにある時だけ誘発する */
  inShield?: boolean;
  /** onFoeJanken：相手が出した手（0 グー・1 チョキ・2 パー） */
  jankenHand?: 0 | 1 | 2;
  /** onOwnBattle：そのクリーチャーがバトルに負ける時だけ */
  ifLosing?: boolean;
  /** 「各ターン、はじめてカードが自分のシールドゾーンに置かれた時」 */
  firstShieldOfTurn?: boolean;
  /** onManaPut：手札以外から置かれた時だけ */
  notFromHand?: boolean;
  /** onDiscard：相手の呪文か能力で捨てられた時だけ */
  byFoe?: boolean;
  /** 引いたプレイヤー自身のターンの、最初のドローの時だけ（onDraw） */
  firstDrawOwnTurn?: boolean;
  /** onDraw：自分のターンのはじめに引くカードは除く */
  exceptTurnDraw?: boolean;
  /** onBattleWin：ブロックしたバトルで相手を破壊した時だけ */
  asBlockerKill?: boolean;
  /** {xB} の能力（スーパー・S・トリガー）。シールドがないものとして使う時は条件を無視する */
  superBack?: boolean;
  when: TriggerEvent;
  /** バトルゾーンではなく、墓地にある間だけ誘発する（「〜時、このクリーチャーを自分の墓地から出してもよい」） */
  fromGrave?: boolean;
  /** マナゾーンにある間だけ誘発する */
  fromMana?: boolean;
  effects: EffectDef[];
  /** 任意効果（「〜してもよい」） */
  optional?: boolean;
  /** onOtherSummon / onShieldBroken の対象プレイヤー（既定は self） */
  who?: 'self' | 'opponent' | 'any';
  /** onOtherSummon で出たクリーチャーの条件 */
  filter?: CardFilter;
  /** 各ターンに1度だけ */
  oncePerTurn?: boolean;
  /** oncePerTurn を数える名前：同じ名前の能力は合わせて各ターンに1度（「自分の多色クリーチャーが出た時」を自分自身と他に分けた2つの誘発） */
  onceKey?: string;
  /** onDraw：そのターンに引いた枚数がこれ以上の時だけ（「2枚目以降のカードを引いた時」） */
  minDrawCount?: number;
  /** onOwnNthEnter：そのターンの何体目のクリーチャーが出た時か */
  nthEnter?: number;
  /** onUnderReach：下のカードがこの枚数になった時 */
  underReach?: number;
  /** 発動条件（「〜なら」） */
  condition?: Condition;
  /** viaEquip：ref: 'event' を装備先ではなく出来事の相手（バトルで負けたクリーチャー）にする */
  subjectFromEvent?: boolean;
  /** onManaPut：相手が、手札以外から自身のマナゾーンに置いた時 */
  foeNonHand?: boolean;
  /** onSelfMoved：移る前・移った後のゾーン（どちらも省略できる） */
  movedFrom?: ZoneName;
  /** onShieldLeft：EXライフでシールド化したシールドが離れた時だけ */
  exShieldOnly?: boolean;
  movedTo?: ZoneName;
  /** onTapAbility：タップせずに使う（「このクリーチャーが攻撃できる時、〜してもよい」） */
  noTap?: boolean;
  /** onTapAbility：このクリーチャーが攻撃できなくても、自分の攻撃できるクリーチャーがいれば使える（「自分のクリーチャーが攻撃できる時」） */
  anyAttacker?: boolean;
  /** 相手の呪文でパワーを減らされ、0以下になって破壊された時だけ */
  byFoeSpellZero?: boolean;
  /** onSelfMoved：表向きのシールドとして置かれた（movedTo）／表向きのまま離れた（movedFrom）時だけ */
  faceUp?: boolean;
  /** onOtherSummon：召喚以外の方法（効果など）で出た時だけ（「相手が召喚以外の方法でクリーチャーを出した時」） */
  byEffect?: boolean;
  /** onOtherSummon：マナゾーンのカードをタップせずに（コストを支払わずに）出た時だけ（「相手がマナゾーンのカードをタップせずにクリーチャーを出した時」） */
  freeEntryOnly?: boolean;
  /** onOtherSummon：召喚して出た時だけ */
  summonedOnly?: boolean;
  /** onOtherSummon：クリーチャー以外のエレメント（フィールド・タマシード・ドラグハートなど）が出た時も誘発する（「相手のエレメントが出た時」） */
  elements?: boolean;
  /** onSummon：進化ではないクリーチャーの上に置いた（進化した）時だけ */
  evolvedOnNonEvolution?: boolean;
  /** Dスイッチ：ゲーム中に一度だけ（使ったら二度と聞かない） */
  dSwitch?: boolean;
  /** ゲーム中に一度だけ（使ったら二度と誘発しない。effects の useOnce で使ったことを記録する） */
  oncePerGame?: boolean;
  /** このターンの時だけ誘発する（「相手のターンにこのクリーチャーが出た時」は opponent） */
  duringTurn?: 'self' | 'opponent';
  /** 「これを装備したクリーチャーが〜時」：装備先のクリーチャーに起きた出来事で誘発する（ドラグハート・ウエポン） */
  viaEquip?: boolean;
  /** onSpellCast：そのゾーンから唱えた時だけ（「自分の手札から呪文を唱えた時」） */
  castFrom?: ZoneName;
  /** oncePerTurn を、使った時だけ数える（「この能力は各ターン1度しか使えない」：使わなければ、そのターンにもう一度使える） */
  oncePerTurnOnUse?: boolean;
  /** 呪文：条件を満たせば、ほかの「唱えた時」の能力のかわりにこの能力を行う */
  insteadOfOthersIf?: Condition;
  /** 呪文：ほかの能力の後、条件を満たせばもう一度行ってもよい（ナイト・マジック） */
  repeatOthersIf?: Condition;
  /** ゲーム中に一度（プレイヤーごと、この名前の能力すべてで合わせて）。effects の useOnce（name つき）で使ったことを記録する（「終極宣言」） */
  onceName?: string;
}

/** 常在効果がかかる範囲 */
export interface Applies {
  owner: 'self' | 'opponent' | 'any';
  excludeSelf?: boolean;
  /** このクリーチャー自身だけ */
  onlySelf?: boolean;
  /** これ（ドラグハート・ウエポン）を装備したクリーチャーだけ */
  /** 攻撃中の間だけ */ attacking?: boolean; equipped?: boolean;
  filter?: CardFilter;
}

/** 常在効果（バトルゾーンにある間、または turnStatic でターン終了まで有効） */
export type StaticAbility = (
  | { type: 'optionalUntap' }
  | { type: 'copyFoeEnter' }
  /** 相手が自分のシールドを選ぶ時、かわりに自分が選ぶ */
  | { type: 'chooseOwnShields'; /** 相手のシールドを、かわりに相手自身が選ぶ */ foe?: boolean }
  /** turnStatic で使う：このターン、合うクリーチャーは能力・置換効果・種族を得る。chosenOnly: 直前に選んだカードだけ（iids はエンジン内部用） */
  | { type: 'turnGrant'; appliesTo: Applies; abilities?: TriggeredAbility[]; replacements?: ReplacementAbility[]; addRace?: string; chosenOnly?: boolean; iids?: string[] }
  /** 自分が「S・トリガー」を使って唱えた呪文は、墓地のかわりに手札に戻る */
  | { type: 'triggerSpellToHand' }
  /** 自分の表向きのカードを含むシールドがブレイクされる時、かわりに表向きのカードをすべて裏返す */
  | { type: 'faceUpFlipInsteadOfBreak' }
  /** 自分のクリーチャーの「破壊された時」「離れた時」の能力は2度トリガーする */
  | { type: 'doubleLeaveTriggers'; /** 「破壊された時」の能力だけ */ destroyedOnly?: boolean }
  // ── officialRestH の常在 ──
  /** 条件に合う自分のクリーチャーに置換能力を与える（与えられた「セイバー」） */
  | { type: 'grantReplacement'; race: string; /** race のかわりに文明で選ぶ（race は ''） */ civilization?: Civilization; excludeSelf?: boolean; replacement: ReplacementAbility }
  /** 自分の進化フェニックスは、墓地のクリーチャーの上にも重ねられる */
  | { type: 'evolveBaseFromGrave'; race: string }
  /** 条件に合うカードを使うコストは cost になる（軽減はその後） */
  | { type: 'costSet'; cost: number; appliesTo: Applies }
  /** 相手のクリーチャーがそのターンはじめて自分のシールドをブレイクした時、その光のカードに「S・トリガー」 */
  | { type: 'firstBreakLightTrigger' }
  /** 手札から唱えたツインパクトの呪文側のコストがクリーチャー側以上なら、唱えた後に出す */
  | { type: 'bigTwinSpellEnters' }
  /** 手札のツインパクトに「S・バック：ツインパクト」 */
  | { type: 'twinSBack' }
  /** 手札以外からマナゾーンに置かれる時、かわりにバトルゾーンに出す（バトルゾーンからならとどまる） */
  | { type: 'manaToBattle' }
  /** 相手の呪文・クリーチャーの能力では、自分の山札からカードが離れない */
  | { type: 'deckHeld' }
  /** 自分がマジボンバーでクリーチャーを出した時、相手のクリーチャー1体とバトルさせてもよい */
  | { type: 'magibomberFight' }
  /** perCount: amount を「〜1枚につき」の数だけ掛ける */
  | { type: 'drawSecondToMana' } // 相手が引く、そのターン2枚目以降はかわりにマナゾーンへ
  | { type: 'creatureUntapLimit'; who: 'self' | 'opponent' | 'both'; max: number }
  | { type: 'powerMod'; /** 自分の他のタップしているクリーチャーのパワーを足す */ addOtherTapped?: boolean; /** このクリーチャーの下に重ねたカードのパワーの合計を足す */ addUnderPower?: boolean; /** バトル相手が、発生源が選ばせた種族でない時だけ */ vsNotChosenRace?: boolean; addFoeMaxPrinted?: boolean; /** amount を、そのクリーチャーが持つ文明の数だけ掛ける */ perOwnCiv?: boolean; amount: number; appliesTo: Applies; attackingOnly?: boolean; perCount?: Quantity; battleOnly?: boolean; /** この条件を満たす間だけ */ condition?: Condition; /** パワーを2倍にする（amount は使わない） */ double?: boolean }
  | { type: 'grantKeyword'; keywords: Keywords; appliesTo: Applies }
  /**
   * 手札のカードのコストを増減する。コストは minCost（既定1）未満にならない。
   * firstPerTurn: 各ターン、条件に合うカードを使うまでの1枚目だけ（「各ターン、自分の闇のクリーチャー1体目の」）
   */
  /**
   * oncePerTurn: 各ターンに一度（この能力ごと）。使った（そのカードのコストが少なくなった）時に数える（「各ターンに一度、自分のアーマードを使うコストを1少なくしてもよい」）
   */
  /** perCount: amount を数えた数だけ掛ける。handOnly: 手札にあるカードだけ（与えた「W・シンパシー」。《天風のゲイル・ヴェスパー》） */
  | { type: 'costMod'; amount: number; /** コストを支払わない（0にする） */ free?: boolean; /** amount に、使う面の文明の数を掛ける */ perCiv?: boolean; appliesTo: Applies; minCost?: number; firstPerTurn?: boolean; /** このターン2体目（2枚目）以降だけ */ afterFirstPerTurn?: boolean; /** このターンN体目（N枚目）だけ */ nthPerTurn?: number; oncePerTurn?: boolean; /** 同じ発生源の別々の「各ターンに1度」を分ける名前 */ onceKey?: string; perCount?: Quantity; handOnly?: boolean; /** このゾーンにあるカードだけ */ fromZone?: 'graveyard'; /** この条件を満たす間だけ */ condition?: Condition }
  /** 自分のターンに1枚目のカードを引く時、もう1枚余分に引いてもよい */
  | { type: 'extraTurnDraw' }
  /** 「自分がカードを1枚引く時、1枚のかわりに2枚引いてもよい。そうした場合、自分の手札を1枚捨てる」 */
  | { type: 'drawTwoDiscard'; /** 各ターン最初のドローだけ */ firstOfTurn?: boolean }
  /** 「自分がメクレイドする時、山札の上から3枚のかわりに4枚を見る」（W・メクレイドの6枚には効かない） */
  | { type: 'mekuraidLook'; count: number }
  /** 誰も、自身のマナゾーンの呪文カードをアンタップできない */
  | { type: 'manaSpellsStayTapped' }
  /** どのプレイヤーの山札からも、手札以外にカードを置けない（かわりに山札をシャッフルする） */
  | { type: 'deckStays' }
  /** 自分のクリーチャーがブレイクするシールドの数を2倍にする */
  | { type: 'breakDouble' }
  /** シールド・ゴーの表向きカードが付いたシールドがブレイクされる時、かわりに他のシールドを手札に加えてもよい */
  | { type: 'sgShieldSwap' }
  /** 相手のクリーチャーが出て、相手のクリーチャーの能力がトリガーする時、かわりにその能力はトリガーしない */
  /**
   * destroySelf: このクリーチャーを破壊してもよい。そうしたら、出たクリーチャー自身の能力（出たことで誘発したもの）だけがトリガーしない（《消王ケシカス》）。
   * 指定がなければ、出たクリーチャーの持ち主のクリーチャーの能力すべてが、かわりにトリガーしない（《ブラキオ龍樹》）
   * subjectOnly: 出たクリーチャー自身の能力（出たことで誘発したもの）だけが、かわりにトリガーしない（《終末縫合王 ザ=キラー・キーナリー》）
   */
  /** underCost: かわりにこのクリーチャーの下のカードを1枚墓地に置く（メテオバーン。下になければ働かない） */
  | { type: 'suppressEnterTriggers'; destroySelf?: boolean; subjectOnly?: boolean; underCost?: boolean; /** 出たクリーチャーの条件 */ filter?: CardFilter }
  /** 相手は超次元ゾーンからクリーチャーを出せず、そこにある同名のクリーチャーも出せない */
  | { type: 'noHyperspatialEntry' }
  /** 自分はマナチャージを墓地から行ってもよい */
  | { type: 'chargeFromGrave' }
  /** 自分は、このクリーチャーよりパワーが小さいクリーチャーに攻撃されない（プレイヤーへの攻撃を防ぐ） */
  /** below: このパワー未満（省略時は発生源のパワー） */
  | { type: 'protectFromWeaker'; below?: number }
  | { type: 'cannotSummon'; who: 'self' | 'opponent' | 'both'; filter?: CardFilter; /** コストを支払わずに召喚する時だけ */ freeOnly?: boolean }
  | { type: 'cannotCast'; who: 'self' | 'opponent' | 'both'; filter?: CardFilter; /** コストを支払わずに唱える時だけ */ freeOnly?: boolean; /** 唱える人の墓地にある、この条件に合うカードと同じ名前の呪文だけ */ namedInGrave?: CardFilter }
  /** カードをマナゾーンにタップして置く（「相手はカードをマナゾーンに置く時、タップして置く」） */
  | { type: 'manaEntersTapped'; who: 'self' | 'opponent' | 'both' }
  /** 各ターンに使える（出せる）数の上限（「相手は各ターン1回までしか呪文を唱えられない」「各ターン1体までしかクリーチャーを出せない」） */
  /** what: attack/block は「各ターン1度しか、クリーチャーで攻撃もブロックもできない」（ガードマンはブロックに数えない） */
  | { type: 'playLimit'; ownTurnOnly?: boolean; who: 'self' | 'opponent' | 'both'; /** play: 使ったクリーチャーと呪文の合計 */ what: 'spell' | 'creature' | 'attack' | 'block' | 'play'; max: number }
  /** 自分のターンのはじめに、マナゾーンのカードを max 枚までしかアンタップできない（卍月 ガ・リュザーク 卍） */
  | { type: 'manaUntapLimit'; who: 'self' | 'opponent' | 'both'; max: number }
  /** 召喚以外の方法でクリーチャーが出る時、かわりに墓地に置く（who: そのクリーチャーを出すプレイヤー） */
  | { type: 'nonSummonEntryToGrave'; who: 'self' | 'opponent' | 'both' }
  /** 山札から手札以外のゾーンに置かれる時、かわりに墓地に置く（カレイコの黒像） */
  | { type: 'deckToGraveInstead'; who: 'self' | 'opponent' | 'both' }
  /** 条件に合うクリーチャーを出せない（召喚も、効果で出すこともできない。「相手は多色ではないクリーチャーを出せない」） */
  | { type: 'cannotEnter'; /** このゾーンからだけ */ fromZones?: ZoneName[]; /** マナゾーンのカードをタップせずに出る時だけ */ freeOnly?: boolean; exceptSummon?: boolean; ownTurnOnly?: boolean; who: 'self' | 'opponent' | 'both'; filter?: CardFilter }
  /** 相手のカードによる「攻撃できない」効果を無視して攻撃できる */
  | { type: 'ignoreAttackLocks'; /** 外すのは相手プレイヤーへの攻撃の分だけ（「攻撃できない」クリーチャーは、クリーチャーを攻撃できないまま） */ playersOnly?: boolean; strip?: ('cannotAttack' | 'cannotAttackPlayers')[]; needsBlocker?: boolean; condition?: Condition; appliesTo: Applies }
  /** このクリーチャーは、数えた数 unit ごとに amount だけ多くシールドをブレイクする（クルー・ブレイカー） */
  | { type: 'breakerBonus'; amount: number; perCount: Quantity; unit: number; /** このクリーチャーのかわりに、これに合うクリーチャーすべて */ appliesTo?: Applies }
  /** 条件に合うクリーチャーを、そのゾーンから召喚してもよい（「自分のターンに一度、魔導具クリーチャーを1体、自分の墓地から召喚してもよい」） */
  /** zone: deck は山札の上から1枚目（「自分の山札の上から1枚目をいつでも見てもよい。それがクリーチャーなら、召喚してもよい」） */
  /** then: この能力で召喚したら、続けて行う効果（「そうしたら、自分の山札の上から1枚目をマナゾーンに置く」。《チアスカーレット アカネ》） */
  /** chosenOnly: turnStatic で使い、直前に選んだカードだけ召喚できる（「〜を1体選ぶ。このターン、そのクリーチャーをマナゾーンから召喚してもよい」）。iids はエンジン内部用 */
  /** 各ターンに一度、コスト maxCost 以下のクリーチャーを手札から捨てる時、かわりにすべて出してもよい */
  | { type: 'discardToBattle'; maxCost: number }
  | { type: 'summonFromZone'; zone: 'graveyard' | 'mana' | 'deck' | 'hyperspatial'; /** 召喚に限らず「カードを使う」 */ anyCard?: boolean; /** こうして出したウエポンは発生源に装備する */ equipSource?: boolean; /** 山札の上からの革命チェンジも許す */ revolution?: boolean; free?: boolean; /** これに合うカードはコストを支払わない */ freeFilter?: CardFilter; filter?: CardFilter; oncePerTurn?: boolean; then?: EffectDef[]; chosenOnly?: boolean; iids?: string[] }
  /** 自分がカードを引く時、山札が0枚なら、かわりに effects を行う（引く1枚ごと。《不死鳥縫合 ブラック・ビッグバン》） */
  | { type: 'emptyDrawInstead'; effects: EffectDef[] }
  /** そのプレイヤーは、自身の山札の横向きのカードを手札に加えた時、ゲームに負ける（《Q.Q.QX.》） */
  | { type: 'sidewaysToHandLoses'; who: 'self' | 'opponent' }
  /** そのプレイヤーは、自身の山札を見たり、順番を入れ替えたりできない（シャッフルしない・山札を見る効果は何もしない） */
  | { type: 'deckLocked'; who: 'self' | 'opponent' }
  /** 自分の（filter に合う）呪文を唱えた後、墓地に置くかわりにこのフィールドの下に置いて draw 枚引いてもよい（卍 新世壊 卍） */
  /** 自分の呪文を唱えた後、墓地に置くかわりにマナゾーンに置いてもよい */
  | { type: 'spellToMana'; filter?: CardFilter }
  | { type: 'spellToUnder'; /** 手札から唱えた呪文だけ */ fromHandOnly?: boolean; filter?: CardFilter; draw: number }
  /** 自分の（filter に合う）呪文を唱えられなくする効果を無視する */
  | { type: 'ignoreCastLocks'; filter?: CardFilter }
  /** 自分の墓地から唱えた呪文は、唱えた後、墓地のかわりに山札の下に置く（《龍素記号ｗD サイクルペディア》） */
  | { type: 'graveCastToDeckBottom' }
  /** 条件に合う相手のクリーチャーはタップしてバトルゾーンに出る。firstPerTurn: 各ターン、はじめて出る相手のクリーチャーだけ */
  | { type: 'opponentEntersTapped'; /** 自分のクリーチャーもタップして出る */ both?: boolean; /** 自分のクリーチャーだけがタップして出る */ ownOnly?: boolean; filter?: CardFilter; firstPerTurn?: boolean; /** マナゾーンのカードをタップせずに出る時だけ */ freeOnly?: boolean }
  /** 各ターン、はじめて自分のクリーチャーがバトルする時、そのクリーチャーはそのバトルに勝つ（《輝く革命 ボルシャック・フレア》） */
  | { type: 'winFirstBattle' }
  /**
   * 条件に合うクリーチャーがバトルゾーンに出る時、かわりに持ち主の to に置く（召喚でも効果でも）。
   * who: そのクリーチャーの持ち主（「相手の〜クリーチャーが出る時、相手はかわりにマナゾーンに置く」）
   */
  /** exceptFromHand: 手札から出る時は置き換えない（「手札以外のどこからでもバトルゾーンに出る時」） */
  /** anyCard: クリーチャー以外のカード（タマシード・クロスギア・フィールドなど）にも効く（「相手が自身の手札以外からカードを出す時」） */
  /** thenSelfTo: 置き換えた後、このクリーチャーをそこに置く（「その後、自分はこのクリーチャーをマナゾーンに置く」《ベイB セガーレ》） */
  /** 相手のカードを使うコストを少なくする能力は無効 */
  | { type: 'noOpponentCostReduction' }
  /** シールドがブレイクされる時、かわりに自分のクリーチャーを1体タップしてもよい */
  | { type: 'tapInsteadOfBreak' }
  /** シールドがブレイクされるかわりに、手札を1枚捨ててもよい（シールド1つにつき1枚） */
  | { type: 'discardInsteadOfBreak'; /** シールド1つを守るのに捨てる枚数（既定1） */ cost?: number }
  /** アバレチェーンの「最初の攻撃」を「最初または2度目の攻撃」にする */
  | { type: 'abareSecondAttack' }
  /** 相手のマナゾーンのカードは離れない */
  | { type: 'manaLocked' }
  /** 相手は手札以外から呪文を唱えられない */
  | { type: 'castOnlyFromHand' }
  /** 自分のクリーチャーの「攻撃する時」の能力は2度トリガーする */
  | { type: 'doubleAttackTriggers' }
  /** クリーチャーはパワーではなくコストを比べてバトルする */
  | { type: 'compareCostInBattle' }
  /** 自分のその文明のクリーチャーすべてに種族を追加する */
  | { type: 'addRace'; /** このコスト以上のクリーチャーだけ */ minCost?: number; /** 自分の、これに合うカードがこの数以上ある間だけ（パワーは元の値で見る） */ ifCount?: { zone: 'battle' | 'graveyard'; civilization: Civilization; min: number; minPower?: number; others?: boolean }; /** 相手のシールドがこの数以下の間だけ */ foeShieldsMax?: number; /** このクリーチャー自身にだけ */ onlySelf?: boolean; /** バトルゾーンに自分のこのカードがある間だけ */ ifOwn?: { civilization?: Civilization; typeLabelIncludes?: string }; /** これを装備したクリーチャーにだけ */ equipped?: boolean; civilization?: Civilization; maxCost?: number; /** 相手のクリーチャーにも */ both?: boolean; race: string; ofRace?: string; alsoGrave?: boolean; /** すべてのゾーンの自分のクリーチャー */ allZones?: boolean; /** allZones でも、手札とシールドゾーンは除く */ notHidden?: boolean }
  /** 自分のシールドがブレイクされる時、手札に加えるかわりに墓地に置いてもよい。置いたカードのどれかと同じコストの filter に合うカードを、超次元ゾーンから1体出す */
  | { type: 'brokenToGraveSummon'; filter: CardFilter }
  /** 相手は「Dスイッチ」を使えない */
  | { type: 'noDSwitch' }
  /** 「スピードアタッカー」を持つクリーチャーは、出たターン攻撃できない（両方のプレイヤー） */
  | { type: 'speedAttackersWait' }
  /** 誰もシールドゾーンにカードを置けない */
  | { type: 'noShieldEntry'; condition?: Condition; /** 相手のカードだけ */ who?: 'opponent'; /** 置けないかわりにマナゾーンに置く */ toMana?: boolean }
  /** 相手は自身の墓地の呪文を手札に戻せない */
  | { type: 'noGraveSpellReturn' }
  /** 自分が唱える呪文に、各ターンに1度「ハイパーエナジー」を与える */
  | { type: 'spellHyperEnergy'; /** コスト違いを問わず、タップ1体につきこの数だけ少なくする */ perTap?: number } | { type: 'shieldsOnlyToHand' }
  /** シールドが墓地か山札に置かれる時、かわりに持ち主の手札に加える */
  | { type: 'shieldLossToHand' }
  /** 相手は {xB}（スーパー・S・トリガー）能力を使えない */
  | { type: 'noSuperTrigger' }
  /** 自分の、from のいずれかの文明を持つクリーチャーに、文明を追加する */
  | { type: 'addCiv'; civ: Civilization; from: Civilization[] }
  /** このゲームで使うカードはすべて文明を失う */
  | { type: 'allColorless' }
  /** 自分の「鬼タイム」（自分と相手のシールドが合計6つ以下）を満たしているものとして扱う */
  | { type: 'oniTimeNow' }
  /** このターン、自分のホーリー・フィールドは条件を満たしたものとする */
  | { type: 'holyNow' }
  /** 各ターンはじめて自分のシールドがブレイクされる時、かわりに山札の上をシールドに加えてもよい */
  | { type: 'firstBreakAddShield' }
  /** 「各ターンに一度、自分のクリーチャーが出てその能力がトリガーする時、2度トリガーしてもよい」。firstOnly：「各ターンはじめて」 */
  | { type: 'doubleEnterTriggers'; filter: CardFilter; firstOnly?: boolean }
  /** ガチンコ・ジャッジで自分が見せる（filter に合う）カードのコストを amount 多くする */
  | { type: 'gachinkoCostUp'; amount: number; filter?: CardFilter }
  /** ガチンコ・ジャッジで見せたカードを、山札の下に置くかわりにマナゾーンに置いてもよい */
  | { type: 'gachinkoToMana' }
  | { type: 'enterInstead'; who: 'self' | 'opponent' | 'both'; filter?: CardFilter; to: 'graveyard' | 'mana' | 'hand' | 'deck' | 'hyperspatial'; exceptFromHand?: boolean; anyCard?: boolean; thenSelfTo?: 'mana' | 'deckBottom'; nonSummonOnly?: boolean; nonCreatureOnly?: boolean; optional?: boolean; oncePerTurn?: boolean; /** コストを支払わずに出る時だけ */ freeOnly?: boolean; /** 発生源の持ち主から見た条件 */ condition?: Condition }
  /** そのプレイヤーが手札以外から（exceptFromHand）マナゾーンにカードを置く時、かわりに to に置く（《星空に浮かぶニンギョ》。置くプレイヤーはカードの持ち主で見る） */
  | { type: 'manaInstead'; who: 'self' | 'opponent' | 'both'; to: 'graveyard'; exceptFromHand?: boolean }
  /** シールドゾーンから自分の手札に加えられる呪文はすべて「S・トリガー」を得る（《天雷龍姫エリザベス》。ツインパクトは呪文側） */
  | { type: 'shieldSpellsTrigger' }
  /** 山札からバトルゾーン・マナゾーンに置かれるカードは、かわりに山札の下に置く（両方のプレイヤー） */
  | { type: 'deckEntryToBottom'; opponentOnly?: boolean; anyZone?: boolean }
  /** 相手は自身の山札から手札以外のゾーンにカードを置けない */
  | { type: 'deckOnlyToHand'; /** 自分の山札にも適用する */ both?: boolean; /** 置くかわりに山札をシャッフルする */ shuffle?: boolean }
  /** 相手のクリーチャーの攻撃先は、この能力の持ち主が選ぶ */
  | { type: 'chooseAttackTarget' }
  /** 相手はターンを追加できない */
  | { type: 'cannotExtraTurn'; /** 自分も */ both?: boolean }
  /** 常在の条件を満たせばゲームに勝つ */
  | { type: 'winWhen' }
  /** turnStatic：iids のシールドは、発生源がタップしていれば離れない（iids はエンジン内部用） */
  | { type: 'shieldsStay'; iids?: string[]; /** 自分のシールドゾーンのカードすべて */ allOwn?: boolean }
  /** このターン、自分が filter に合うカードを使った時 */
  /** turnStatic で与える誘発（「次の自分のターンのはじめまで、〜が出た時・タップした時」）。能力は when・who・filter だけを見る */
  | { type: 'turnTrigger'; ability: TriggeredAbility & { when: 'onOtherSummon' | 'onOtherTap' | 'onOtherAttack' | 'onOwnBlocked' | 'onSpellCast' } }
  | { type: 'onPlayThisTurn'; filter: CardFilter; effects: EffectDef[] }
  /** 自分の墓地に置かれるカード（発生源以外）は、かわりにタップしてマナゾーンに置く */
  /** optional：手札・バトルゾーンから墓地に置く時だけ、置くかわりにマナゾーンに置いてもよい（《剛勇霊騎エシャロット》） */
  | { type: 'graveToMana'; optional?: boolean }
  /** 手札をマナゾーンに置けない */
  | { type: 'noHandToMana'; who: 'self' | 'opponent' }
  /** 相手のターン中、自分の手札を捨てる時、かわりにこのクリーチャーを破壊してもよい */
  | { type: 'discardShield' }
  /** 各プレイヤーは山札の上から1枚目を表向きにしておく（公開情報にするだけ） */
  | { type: 'openDeckTops' }
  /** 呪文の効果が実行される時、このクリーチャーの下のカードを1枚墓地に置いて、その効果を失わせてもよい */
  | { type: 'meteorCounterSpell' }
  /** 自分が唱える呪文はすべて「サイクロン」を持つ */
  | { type: 'ownSpellsCyclone' }
  /** 自分の（条件に合う）クリーチャーは、シールドをブレイクするかわりに effects を行う */
  /** 相手のクリーチャーがブレイクする時、手札に加えるかわりに墓地に置いて、そのクリーチャーを破壊してもよい */
  | { type: 'foeBreakMayBurn' }
  | { type: 'breakBecomes'; filter?: CardFilter; effects: EffectDef[] }
  /** 自分のクリーチャーがブレイクしたシールドを、相手は見せる */
  | { type: 'revealBroken' }
  | { type: 'onBreakThisTurn'; effects: EffectDef[]; chosenOnly?: boolean; iids?: string[]; /** 相手のクリーチャーが自分のシールドをブレイクした時 */ foe?: boolean }
  /** 自分のクリーチャーはすべての文明を持つかのように、その上に進化できる */
  | { type: 'evolveAnyCiv' }
  /** 相手のターンに相手のクリーチャーが超次元ゾーン以外から出る時、かわりに超次元ゾーンに置き、次の相手のターンのはじめに出す */
  | { type: 'entryToHyperspace' }
  /** 相手のドラグハートは龍解できない */
  | { type: 'cannotDragonSolve' }
  /** 自分がカードを引く時、かわりに2枚引いてもよい */
  | { type: 'drawDouble'; /** 「そうした場合、引いたカード2枚につき手札1枚を山札の下に置く」 */ thenBottom?: boolean; condition?: Condition }
  /** 自分の手札の race を持つクリーチャーに「水晶ソウル amount」を与える */
  | { type: 'grantCrystalSoul'; race: string; amount: number }
  /** 引くかわりに墓地のカードを手札に戻してもよい（山札が maxDeck 枚以下の時） */
  | { type: 'drawInsteadRecover'; maxDeck: number }
  /** 名前が name の代替コストを amount 少なくする */
  | { type: 'altCostMod'; name: string; amount: number }
  /** 相手のクリーチャーの攻撃で誘発する能力は誘発しない */
  | { type: 'suppressAttackTriggers' }
  /** 相手のカードの効果で相手がシールドゾーンに置くカードは、かわりに墓地へ */
  | { type: 'shieldInstead'; who: 'opponent' }
  /** 相手の墓地のカードは墓地を離れない */
  | { type: 'graveLocked'; who: 'opponent' | 'both' }
  /** 相手は墓地から呪文を唱えられない */
  /** 自分のマナゾーンのカードは、相手によって墓地に置かれるかわりにとどまる */
  | { type: 'manaStays' }
  /** 自分のマナをタップした時、そのカードを墓地に置く */
  | { type: 'tappedManaToGrave' }
  | { type: 'cannotCastFromGrave'; who: 'opponent' | 'both' }
  /** 自分のクリーチャーは封印されない */
  | { type: 'cannotBeSealed'; who: 'self' }
  /** 条件に合う自分のカードは超次元ゾーンに置かれない */
  | { type: 'noHyperspatial'; who: 'self'; filter?: CardFilter }
  /** 条件に合う自分のクリーチャーはバトルゾーンから手札に戻らない */
  | { type: 'noBounce'; filter?: CardFilter }
  /** 相手が自身の山札を見る・表向きにするかわりに、上から1枚を表向きにする */
  | { type: 'deckLookReplace' }
  /** 自分のシールドゾーンにある、条件に合うカードに「G・ストライク」を与える */
  | { type: 'gStrikeGrant'; filter: CardFilter }
  /** 自分の要塞化された（城が付いた）シールドはブレイクされない */
  | { type: 'fortifiedUnbreakable'; /** 要塞化に限らず、すべてのシールド */ all?: boolean }
  /** 横向きのカードが相手の超GRから離れた時、相手はゲームに負ける */
  | { type: 'grSidewaysLoses' }
  /** 「自分のシールドゾーンから手札に加えるドラゴンすべてに「S・トリガー」を与える」：filter に合うカード（表の面）が S・トリガーを得る */
  /** このターンの間の誘発（「このターン、相手のクリーチャーが破壊された時、〜」） */
  | { type: 'onDestroyedThisTurn'; who: 'self' | 'opponent'; effects: EffectDef[] }
  /** 条件に合う自分のクリーチャーがバトルする時、そのパワーをこのターン2倍にする */
  | { type: 'doubleOnBattle'; filter: CardFilter; /** 2倍にするかわりに、この数を足す */ amount?: number }
  | { type: 'shieldTriggerGrant'; /** 表向きのシールドだけ */ faceUpOnly?: boolean; filter: CardFilter; /** 「EXライフ」で置いたシールドだけ */ exOnly?: boolean; /** ツインパクトの呪文側にも与える（「手札に加えるシールドカードすべてに」） */ allSides?: boolean; /** turnStatic で使い、直前に選んだ（シールド化した）カードだけ（iids はエンジン内部用） */ chosenOnly?: boolean; iids?: string[] }
  /** 自分のマナゾーンにあるカードは、すべての文明を持つ（《怪盗妖精カサブランカ》。裏向きのカードも） */
  /** filter: そのカードを実行する（支払う）時だけ（「自分の生徒会組カードを実行する時、〜すべての文明を持つかのようにタップしてもよい」） */
  /** which: マナゾーンのカードのうち、これに合うものだけ（「自分のマナゾーンにあるツインパクトカードを、すべての文明のカードとして扱う」） */
  /** zone: そのゾーンのカードを実行する時だけ */
  | { type: 'manaAllCivs'; /** すべてではなく、この文明だけを足す */ only?: Civilization[]; filter?: CardFilter; which?: CardFilter; /** マナゾーンにあるこのカードだけ（このカード自身の能力） */ inMana?: boolean; zone?: 'hyperspatial' }
  /** このクリーチャーが出た時に選んだ名前（chooseName）を持つクリーチャーの能力をすべて無視する（《神聖龍 エモーショナル・ハードコア》） */
  | { type: 'ignoreNamed' }
  /** 相手のクリーチャーがシールドを1つ以上ブレイクする時、かわりにこの（城の）シールドをブレイクさせてもよい（《我竜塔第一層 セイント・キャッスル》） */
  | { type: 'takeBreakInstead' }
  /** この城だけが付いているシールドが相手のクリーチャーにブレイクされる時、かわりに自分のシールドを1枚手札に加えてもよい */
  | { type: 'castleShieldToHand' }
  /** この城を付けたシールドから手札に加えるカードは「S・トリガー」を得る */
  | { type: 'castleShieldTrigger' }
  /** 条件に合う自分のクリーチャーがバトルする時、このクリーチャーを破壊してもよい。そうしたら、それをアンタップしてバトルに勝たせる */
  | { type: 'sacrificeToWin'; filter: CardFilter }
  /**
   * そのプレイヤーはゲームに負けない（「自分はゲームに負けない」「相手はゲームに勝てない」はどちらも who: self）。
   * deckOutOnly: 山札がなくなった時だけ（「自分の山札にカードがなくなっても、自分はゲームに負けない」）
   */
  | { type: 'cannotLose'; who: 'self' | 'opponent' | 'both'; /** 一度だけ（「このターン中に一度、〜かわりに負けない」） */ once?: boolean; /** ダイレクトアタックでは負ける */ exceptAttack?: boolean; deckOutOnly?: boolean }
  /** 相手の呪文の効果やクリーチャーの能力によって、自分の手札は捨てられない */
  | { type: 'handProtected' }
  /** 相手の墓地・マナゾーンのカードは離れない（そこから唱えることもできない） */
  | { type: 'graveManaLocked' }
  /** 相手のクリーチャーの「ブレイカー」能力を無視する */
  | { type: 'ignoreBreakers'; all?: boolean; }
  /** 相手のクリーチャーが攻撃する時に起きる効果（期限つきで turnStatic に積む） */
  /** anyPlayer: 自分のクリーチャーが攻撃する時にも */
  | { type: 'onOpponentAttack'; effects: EffectDef[]; /** 攻撃するクリーチャーの条件 */ filter?: CardFilter; anyPlayer?: boolean; /** 自分のクリーチャーが攻撃する時だけ */ ownOnly?: boolean; /** 自分（プレイヤー）が攻撃される時だけ */ atPlayer?: boolean; /** turnStatic で使い、直前に選んだクリーチャーが攻撃する時だけ */ chosenOnly?: boolean; iids?: string[] }
  /** 「各ターン、はじめて自分の[OL]能力を使った時、それをもう一度使ってもよい」 */
  | { type: 'repeatFirstOl' }
  /** 「相手の呪文によって、自分の（filter に合う）クリーチャーは離れない」 */
  | { type: 'cannotLeaveByFoeSpell'; filter?: CardFilter }
  /** 自分の墓地（alt.from を省くと手札）の条件に合うカードに、別の使い方（ナイトラッシュ）を与える */
  /** oncePerTurn: この能力は各ターンに1度。destroySelf: 使ったら、この能力のクリーチャーを破壊する */
  | { type: 'grantAltPlay'; filter?: CardFilter; alt: AltPlay; oncePerTurn?: boolean; destroySelf?: boolean }
  /** 条件に合う自分のカードは、マナゾーンにアンタップして置かれる（「自分のスノーフェアリー・カードをマナゾーンに置いた時、それをアンタップする」） */
  /** fromHand: 手札からマナゾーンに置いた時だけ（「カードを自分の手札からマナゾーンに置いた時、そのカードをアンタップする」《怪盗妖精カサブランカ》） */
  | { type: 'manaEntersUntapped'; filter?: CardFilter; fromHand?: boolean }
  /** 持ち主の zones 以外からはバトルゾーンに出ない（「相手のエレメントは、相手の手札以外から出ない」。who: カードの持ち主） */
  | { type: 'entryOnlyFrom'; who: 'self' | 'opponent' | 'both'; filter?: CardFilter; zones: Array<'hand' | 'deck'> }
  /** そのプレイヤーは「S・トリガー」を使えない（「このクリーチャーがタップしていれば、相手は「S・トリガー」を使えない」は condition: selfTapped） */
  | { type: 'noShieldTrigger'; who: 'self' | 'opponent' | 'both'; filter?: CardFilter }
  /** そのプレイヤーのバトルゾーンのクリーチャーが元から持つ能力をすべて無視する（「このターン、相手のクリーチャーの能力すべてを無視する」） */
  /** filter: 条件に合うものだけ。elements: クリーチャー以外のエレメントも（「その数字と同じコストの相手のエレメントの能力を無視し」） */
  /** chosenOnly: turnStatic で使い、直前に選んだカードだけ（iids はエンジン内部用） */
  | { type: 'ignoreAbilities'; who: 'self' | 'opponent' | 'both'; filter?: CardFilter; elements?: boolean; chosenOnly?: boolean; iids?: string[]; spells?: boolean }
  /**
   * そのプレイヤーは条件に合うカードを使えない（呪文を唱える・タマシードやクロスギアなどを使う。コストを支払わずに使う時も）。
   * nonCreature: クリーチャーではないカードだけ（「相手はコスト5以下の、クリーチャーではないカードを使えない」。ツインパクトは使う面で見る）
   */
  | { type: 'cannotUse'; who: 'self' | 'opponent' | 'both'; filter?: CardFilter; nonCreature?: boolean }
  /** 自分の他の（filter に合う）クリーチャーが相手のクリーチャーとバトルする時、かわりにこのクリーチャーにバトルさせてもよい（《銀河竜 ゴルファンタジスタ》） */
  | { type: 'battleSubstitute'; /** かわりにバトルするには、このクリーチャーをタップする（タップしていると使えない） */ tap?: boolean; filter?: CardFilter; /** このクリーチャーのかわりに、条件に合う自分の他のクリーチャーにバトルさせてもよい */ delegate?: CardFilter; /** 「かわりにバトルする」：確認しない */ forced?: boolean }
  /** このクロスギアを、条件に合う自分のクリーチャーにコストを支払わずにクロスしてもよい */
  | { type: 'freeCross'; /** 自分のクロスギアすべてを、自分のどのクリーチャーにも */ allOwn?: boolean; filter?: CardFilter; /** これをクロスしたクリーチャーに、ほかの自分のクロスギアを */ onHost?: boolean; /** このクリーチャーにだけ、自分のクロスギアを */ onlySelf?: boolean }
  /** クロスするコストを少なくする（1より少なくならない）。on='gear' はこのクロスギアを、'target' はこのクリーチャーへクロスする時 */
  | { type: 'crossDiscount'; on: 'gear' | 'target'; amount: number; filter?: CardFilter; /** 自分のすべてのクロスギア */ allOwn?: boolean }
  /** 相手がクリーチャーを選ぶ時、かわりに自分が選ぶ（《ジ・オリジナル》） */
  | { type: 'chooseForOpponent' }
  /** そのプレイヤーのエレメントは、実行（召喚・唱える）以外の方法で出ない */
  | { type: 'entryOnlyPlayed'; who: 'self' | 'opponent' | 'both' }
  /** 自分のマナゾーンにあるカードのマナの数字を amount にする */
  | { type: 'manaNumber'; spellOnly?: boolean; amount: number; /** 各ターン、はじめてマナをタップして呪文を唱える時だけ */ firstSpellOnly?: boolean }
  /** 自分の無色のマナは、マナの数字を2にしてもよい */
  | { type: 'zeroManaDouble'; /** 無色ではなく多色のマナ */ multicolor?: boolean }
  /** 相手のターン中、相手がそのターン2枚目以降にマナゾーンに置くカードは、かわりに山札の下に置く */
  | { type: 'secondManaToDeckBottom' }
  /** 自分の墓地にカードが置かれる時、かわりに超次元ゾーンに置く */
  | { type: 'graveToHyperspatial' }
  /** 各ターン、相手のクリーチャーがはじめて攻撃する時、可能ならクリーチャーを攻撃する */
  | { type: 'firstAttackCreature' }
  /** 自分の山札の上から1枚目をいつでも見てもよい */
  | { type: 'peekTop' }
  /** バトルゾーンにある自分のカードは、すべての文明を持つ */
  | { type: 'ownAllCivs' }
  /** 誰も、クリーチャーの直接攻撃以外ではゲームに負けない */
  | { type: 'lossOnlyByAttack' }
  /** 自分が唱える呪文は「チャージャー」を得る */
  | { type: 'spellsCharger' }
  /** 自分の手札にある呪文はすべて「S・バック-同文明」を得る */
  | { type: 'sBackSameCiv' }
  /** 名前が name のカードの「パワー from 以下を破壊する」を、パワー to 以下にする（《ボルシャック・大和・ドラゴン》） */
  | { type: 'raiseDestroyPower'; name: string; from: number; to: number }
  /** クリーチャーはシールドゾーンとマナゾーンに置けない */
  | { type: 'creaturesStayOutOfShieldMana' }
  /** バトルゾーンのクリーチャーはシールドゾーンに置けない */
  | { type: 'noCreatureToShield' }
  /** 各ターンはじめて自分のシールドがブレイクされる時、かわりに相手のシールドを1つブレイクする */
  | { type: 'reflectFirstBreak' }
  /** 相手のクリーチャーの「出た時」の能力は、かわりに自分が使う */
  | { type: 'stealEnterTriggers' }
  /** 相手のシールドゾーンにある表向きのカードの能力を無視する */
  | { type: 'ignoreFoeFaceUpShields' }
  /** 相手は表向きのシールドを手札に加える時、「S・トリガー」を使えない */
  | { type: 'foeFaceUpShieldNoTrigger' }
  /** 相手は呪文をコストを支払って唱えられない（唱えるコストは無限のマナが必要） */
  | { type: 'spellsUnpayable' }
  /** 相手の呪文・能力によって、自分のクリーチャーはタップされない */
  /** 誰も「攻撃するかわりにタップして使う能力」を使えない */
  | { type: 'noTapAbilities' }
  | { type: 'tapProtected'; /** このクリーチャーだけ */ onlySelf?: boolean }
  /** 自分のクリーチャーがタップして出る時、かわりにアンタップして出る */
  | { type: 'entersUntapped' }
  /** 自分のターン中の1枚目のドローは、かわりに手札を山札の下に置き、その枚数+1枚引く */
  | { type: 'firstDrawReshuffle' }
  /** バトルゾーンと山札にある自分のカードを、すべての文明のカードとして扱う */
  | { type: 'allCivsBattleDeck' }
  /** 相手のカードがバトルゾーンを離れる時、かわりに持ち主のマナゾーンに置いてもよい */
  | { type: 'foeLeaveToMana' }
) & {
  /** 表向きで自分のシールドゾーンにあっても有効（shieldOnly ならシールドゾーンだけ） */
  inShield?: boolean;
  shieldOnly?: boolean;
  /** 有効なターン（「自分のターン中」= self）。省略時は常に有効 */
  duringTurn?: 'self' | 'opponent';
  /** 有効になる条件（「〜があれば」） */
  condition?: Condition;
};

/** 置換効果（「〜する時、かわりに…」） */
export interface ReplacementAbility {
  /** バトルに負けて破壊される時だけ */
  inBattle?: boolean;
  /** 手札にある間に使う身代わり（instead: discardSelf） */
  fromHand?: boolean;
  /** 置き換えた後に行う効果 */
  after?: EffectDef[];
  /** instead が toShield の時、表向きのまま置く */
  faceUp?: boolean;
  /** instead が toShield の時、新しいシールドにせず、自分のシールド1つの上に表向きで置く */
  ontoShield?: boolean;
  /** destroyOther：身代わりにできるカードの条件 */
  byFilter?: CardFilter;
  /** destroyed: 破壊される時 / leaveBattle: バトルゾーンを離れる時（破壊・バウンス・マナ送りなど） */
  /** loseFromHand: 自分がゲームに負ける時（相手がゲームに勝つ時）、このカードが手札にあれば（instead は toDeckBottom：手札にあるこのカードを見せ、山札の下に置く） */
  /** lose: 自分がゲームに負ける時、または相手が勝つ時（instead は destroySelf：かわりにこのクリーチャーを破壊する。《不敗のダイハード・リュウセイ》） */
  event: 'destroyed' | 'leaveBattle' | 'loseFromHand' | 'lose' | 'toGrave';
  /** toGrave: このクリーチャーと一緒に、自分の墓地も山札に加える */
  withGrave?: boolean;
  /** self: このクリーチャー / otherOwn: 自分の他のクリーチャー / anyOwn: 自分のクリーチャー / equipped: これ（クロスギア・ウエポン）をクロス・装備したクリーチャー */
  /** anyOther: 他のクリーチャー（相手のものも） */
  subject: 'self' | 'otherOwn' | 'anyOwn' | 'equipped' | 'anyOther';
  filter?: CardFilter;
  /** destroySelf: かわりにこのクリーチャーを破壊する（セイバー） / stay: とどまる */
  /** escape: かわりに自分のシールドを1つ手札に加える（エスケープ）。shedUnder: かわりに下のカードすべてが離れる（G-NEO進化） */
  /** seal: かわりにそのクリーチャーに封印を付ける（Dの禁断 ドキンダムエリア） */
  /** destroyOther: かわりに自分の他のクリーチャーを1体破壊する */
  /** unflip: かわりに表面（コストの小さいほう・フォートレス側）に裏返してとどまる（解除・龍回避） */
  /** shedTop: かわりに一番上のカードが離れる（スター進化。下のカードがクリーチャーとして残る） */
  /** faceUpShieldToGrave: かわりにいずれかのシールドゾーンにある表向きのカードを1枚、持ち主の墓地に置く */
  /** avertCost: かわりに自分の表向きのカードを count 枚破壊するか、自分のシールドを shieldAlt 個墓地に置く（CRY-S-MAX進化） */
  /** payCards: かわりに自分のカードを動かす（pay。「かわりにカードを3枚、自分のマナゾーンから墓地に置いてもよい」） */
  /** shieldToGrave: かわりに自分のシールドを count 枚（既定1）墓地に置く（「かわりに自分のシールドを1枚墓地に置いてもよい」） */
  /** forbiddenCores: かわりに禁断コアを2枚このカードの下に置き、自分のシールドを1つ墓地に置く（《終焉の禁断 ドルマゲドンX》） */
  /** destroyOwn: かわりに自分の（filter に合う）カードを1つ破壊する。このクリーチャー自身も選べる（event: lose。「かわりに自分のハンターを1つ破壊してもよい」） */
  /** toGrave：このゾーンから墓地に置かれる時だけ */
  onlyFrom?: ZoneName;
  /** 離れる先がこのゾーンの時だけ（「手札に戻される時」） */
  onlyTo?: ZoneName;
  /** 山札の一番下に置かれる時だけ */
  onlyBottom?: boolean;
  /** revealOdd（event: lose）：山札の上を表向きにし、コストが奇数なら負けるかわりに5枚引く */
  instead: 'toBattle' | 'foeTopParity' | 'effects' | 'discardSelf' | 'revealOdd' | 'gearBack' | 'toDeckShuffle' | 'toHand' | 'toMana' | 'toShield' | 'toDeckBottom' | 'toDeckTop' | 'destroySelf' | 'stay' | 'escape' | 'shedUnder' | 'seal' | 'destroyOther' | 'shedTop' | 'unflip' | 'faceUpShieldToGrave' | 'faceUpShieldDown' | 'awakenSelf' | 'detachGear' | 'avertCost' | 'underToDeckBottom' | 'payCards' | 'destroyOwn' | 'discardAllUnder' | 'evolveFromHand' | 'forbiddenCores' | 'shieldToGrave' | 'foeBreaksShield' | 'releaseCellToHyper' | 'millCheck' | 'retryTurn' | 'selfToMana' | 'tapSelf' | 'tapSource' | 'flipSource' | 'underSource';
  /** unflip: 下のカードをすべて墓地に置いてから裏返す */
  discardUnder?: boolean;
  /** 離れる代わりの移動の前に、下のカードをこのゾーンに置く */
  underTo?: 'mana';
  /** instead: 'toMana'：タップして置く */
  tapped?: boolean;
  /** millCheck：山札の上から1枚を墓地に置き、それが millFilter に合えばバトルゾーンにとどまる（《インフィニティ・ドラゴン》） */
  millFilter?: CardFilter;
  /** millCheck：墓地に置かず、表向きにするだけ */
  millKeep?: boolean;
  /** instead: 'toMana' の時、裏向きで置く */
  faceDown?: boolean;
  pay?: { from: 'mana' | 'hand' | 'graveyard' | 'deckTop' | 'shield' | 'battle' | 'under'; count: number; filter?: CardFilter; /** 条件ごとに1枚ずつ */ each?: CardFilter[]; to: 'graveyard' | 'deckBottom' | 'deckShuffle' | 'deckBottomShuffled' | 'hand' | 'faceUp' | 'hyperspatial' | 'under' };
  /** payCards：支払った後、このカードを山札の一番下に置く */
  thenSelf?: 'deckBottom';
  /** 手札・マナゾーンなどに置いた後の効果（「そうしたら、自分の手札を1枚捨てる」） */
  then?: EffectDef[];
  /** 各ターンに1度だけ */
  oncePerTurn?: boolean;
  /** avertCost：かわりに墓地に置いてもよいシールドの数 */
  shieldAlt?: number;
  optional?: boolean;
  /** escape：手札に加えるシールドの数（既定1。足りなければ置換しない） */
  count?: number;
  /** destroyOther：クリーチャー以外の自分のカード（タマシード・フィールドなど）も選べる（「自分の表向きのカード」） */
  anyCard?: boolean;
  /** instead: 'toShield'：下のカードごと、裏向きの1つのシールドにする */
  withUnder?: boolean;
  /** underToDeckBottom：自分がゲームに負ける時にも、かわりに使う（《大魔王 ウラギリダムス》） */
  alsoLose?: boolean;
  /** この条件を満たす時だけ置換する（マナ武装：「自分のマナゾーンに光のカードが5枚以上あれば」） */
  condition?: Condition;
  /** instead: 'awakenSelf'：裏返した後アンタップする */
  untap?: boolean;
  /** 相手の能力・呪文で離れる時だけ */
  byOpponentEffect?: boolean;
  /** event: lose・instead: destroySelf：このクリーチャーを破壊するかわりに、手札からこの名前のカードを1枚捨ててもよい（《MAX・ザ・ジョニー》） */
  orDiscardName?: string;
  /** instead: 'effects'：かわりに行う効果（離れずにとどまる） */
  effects?: EffectDef[];
  /** event: lose：クリーチャーの攻撃で負ける時だけ */
  onlyAttack?: boolean;
  /** event: loseFromHand：ダイレクトアタックで負ける時は使えない */
  exceptAttack?: boolean;
}

export interface Keywords {
  // ── officialLastE ──
  /** タマシードから進化して召喚する時のコスト軽減 */
  tamaseedEvoDiscount?: number;
  /** 自分のシールドゾーンに表向きである間、相手のクリーチャーはこのシールドを攻撃する */
  shieldLure?: boolean;
  /** 自分の山札にある間、name がバトルゾーンにあれば文明を足す */
  deckCivIf?: { name: string; civ: Civilization };
  /** この文明を持つ呪文では、相手に選ばれない */
  untargetableBySpellCiv?: Civilization;
  /** この種族にクロスギアをクロスする時、マナゾーンから出してクロスできる */
  crossFromMana?: string;
  /** この種族の味方の「スペース・チャージ」の能力をすべて得る */
  gainSpaceCharge?: string;
  battleToMana?: boolean;
  discardUnderNeo?: boolean;
  /** カワイさ（このクリーチャー自身の値） */
  cute?: number;
  /** 下に重ねたカード1枚につき、カワイさ+1 */
  cutePerUnder?: boolean;
  /** 相手が自分のクリーチャーを選ぶ時、可能ならカワイさが一番のクリーチャーを選ぶ */
  cuteLure?: boolean;
  /** 各ターンに一度、ジャンケンで負ける時、かわりに勝つ */
  jankenSave?: boolean;
  /** 可能ならブロックされる */
  mustBeBlocked?: boolean;
  /** 唱えた後、墓地に置くかわりにタップしてマナゾーンに置く */
  chargerTapped?: boolean;
  /** 「ムゲンクライム」能力を持つ */
  mugenCrime?: boolean;
  /** 攻撃する時、可能なら相手プレイヤーを攻撃する */
  attackPlayersIfAble?: boolean;
  /** 多色ではない呪文・クリーチャーの能力で、相手はこのクリーチャーを選べない */
  untargetableByMono?: boolean;
  /** この文明を持たない呪文では、相手はこのクリーチャーを選べない */
  untargetableBySpellNotCiv?: Civilization;
  /** この種族のクリーチャーだけが、このクリーチャーを攻撃できる */
  attackedOnlyByRace?: string;
  /** アンタップしていても、この種族のクリーチャーは攻撃できる */
  attackUntappedRace?: string;
  /** このクリーチャーがバトルする時、バトルするかわりに相手クリーチャーを持ち主の手札に戻し、これをアンタップする */
  battleBounce?: boolean;
  /** このクリーチャーがバトルする時、このターン、自身のパワーをこの数だけ上げる */
  battleTurnUp?: number;
  blocker?: boolean;
  shieldTrigger?: boolean;
  speedAttacker?: boolean;
  /** シールドをブレイクする枚数（W・ブレイカー=2、T・ブレイカー=3） */
  breaker?: number;
  cannotAttackPlayers?: boolean;
  /** アンタップしていても、この文明のクリーチャーは攻撃できる */
  attackUntappedCivs?: Civilization[];
  /** アンタップしていても、これに合うクリーチャーは攻撃できる（「タップされていないゴッドを攻撃できる」） */
  attackUntappedMatch?: CardFilter;
  cannotAttack?: boolean;
  /** クリーチャーを攻撃できない（プレイヤーは攻撃できる） */
  cannotAttackCreatures?: boolean;
  /** 自分のターンのはじめにアンタップしない */
  noUntap?: boolean;
  /** サイレントスキル：ターンのはじめにタップしていればアンタップしない（誘発した能力で、使わなければアンタップする） */
  silentSkill?: boolean;
  /** 攻撃中のみパワー加算 */
  powerAttacker?: number;
  /** エスケープ（他のカードから与えられた時）：破壊される時、かわりに自分のシールドを1つ手札に加えてもよい */
  escape?: boolean;
  /** 相手のクリーチャーとバトルする時、かわりにそれを深淵送りにする */
  battleToAbyss?: boolean;
  /** バトルゾーンを離れる時、かわりに手札に戻る */
  leaveToHand?: boolean;
  /** 破壊される時、かわりにマナゾーンに置く（他のカードから与えられた時） */
  destroyToMana?: boolean;
  /** バトルに負けた場合、相手も破壊する */
  slayer?: boolean;
  /** S・トリガーX：S・トリガーで出したら、自分のクリーチャーにクロスする */
  crossOnTrigger?: boolean;
  /** 手札から唱えた後、墓地のかわりにシールドゾーンに表向きで置く */
  spellToShield?: boolean;
  /** 唱えた後、裏向きで自分のシールドに加え、その後シールドを1つ墓地に置く */
  spellToShieldDown?: boolean;
  /** この城のシールドがブレイクされる時、かわりに他の自分のシールド1つを手札に加えてもよい（城が1枚の時） */
  breakSwap?: boolean;
  /** 手札から唱えた後、表向きで自分のシールド1つの上に置く */
  spellToShieldTop?: boolean;
  /** 手札から召喚できない */
  noSummonFromHand?: boolean;
  /** 召喚できない（召喚以外の方法では出せる） */
  cannotBeSummoned?: boolean;
  /** バトル中、相手クリーチャーのパワーを下げる */
  battleFoeDown?: number;
  /** このクリーチャーがバトルする時、このターン、相手クリーチャーのパワーをこの数だけ下げる */
  battleFoeTurnDown?: number;
  /** このクリーチャーの攻撃中、相手は呪文を唱えられない */
  attackSilence?: boolean;
  /** このクリーチャーの「ササゲール」を使ったディスペクターに、このターン「スピードアタッカー」と「マッハファイター」を与える */
  sasageruGrant?: boolean;
  /** バトル中に破壊された時、相手のシールドを1つブレイクしてもよい */
  battleDeathBreak?: boolean;
  /** このクリーチャーとのバトルで破壊される相手クリーチャーは、墓地に置くかわりに山札の下に置く */
  battleFoeToDeck?: boolean;
  /** このクリーチャーとのバトルで破壊される相手は、墓地のかわりにマナゾーンへ */
  battleFoeToMana?: boolean;
  /** バトルに勝った時、相手のシールドを1つブレイクする（他のカードから与えられた時） */
  battleWinBreak?: boolean;
  /** 自分の他のアンタップしているクリーチャーをこの数タップしなければ、攻撃できない */
  tapOthersToAttack?: number;
  /** 自分の手札をこの数捨てなければ、攻撃できない */
  discardToAttack?: number;
  /** クリーチャーを攻撃する時、ブロックされない */
  unblockableVsCreature?: boolean;
  /** 自分の他のクリーチャーをこの数破壊しなければ、攻撃できない */
  destroyOthersToAttack?: number;
  /** 条件に合うクリーチャーだけを攻撃できる（プレイヤーは攻撃できない） */
  attackOnly?: CardFilter;
  /** 指定以外のクリーチャーは攻撃できない（プレイヤーは攻撃できる） */
  creatureTargetOnly?: CardFilter;
  /** 可能なら、条件に合う相手のクリーチャーを攻撃する（攻撃できるものがいる時は攻撃先をそれに限る） */
  attackPreferred?: CardFilter;
  /** 可能なら、パワーがこの数以下のクリーチャーを攻撃する */
  attackPowerAtMostIfAble?: number;
  /** バトルゾーンか墓地にある間、すべての文明を持つ */
  allCivsInBattleAndGrave?: boolean;
  /** アンタップするかわりに、山札の上から1枚を表向きにし、この種族なら出してもよい。違えばマナへ */
  untapReveal?: string;
  /** 相手のクリーチャーが自分のクリーチャーを攻撃する時、可能ならこのクリーチャーを攻撃する */
  attackLureCreature?: boolean;
  /** シールドをブレイクするかわりに、自分の山札の上から1枚をシールド化する */
  breakShieldizes?: boolean;
  /** 唱えた後、この名前のデュエリストの下に置く */
  spellUnderName?: string;
  /** S・バックを持つのは、この条件を満たす間だけ */
  sBackIf?: Condition;
  /** S・バックで捨てられるのは、このコストのカードを手札に加える時だけ */
  sBackCost?: number;
  /** 唱えた後、墓地に置くかわりにバトルゾーンに出す */
  spellToBattle?: boolean;
  /** 相手が呪文を唱えた時、同じコストのこの種族のカードを捨てて効果を失わせてよい */
  spellCounter?: string;
  /** メテオバーン：呪文が実行される時、下のカードを1枚墓地に置いてその呪文を墓地に置いてもよい */
  spellEater?: boolean;
  /** 相手のクリーチャーではないカードの実行を、表向きシールドを裏向きにして墓地に置いてもよい */
  shieldEater?: boolean;
  /** このターン、破壊されるかわりにとどまる */
  stayOnDestroy?: boolean;
  /** 攻撃するなら、可能な限り相手プレイヤーを攻撃する */
  mustTargetPlayer?: boolean;
  /** 「相手プレイヤーを攻撃できない」を無視する */
  ignoreCannotAttackPlayers?: boolean;
  /** バトル中、または山札から公開している間、パワーは∞ */
  infinitePower?: boolean;
  /** このクリーチャーがブレイクするかわりに、相手の山札の上からこの枚数を墓地に置く */
  breakMills?: number;
  /** 自分のマナに5枚以上・全文明があれば「スーパー・S・バック」 */
  superSBackArmed?: boolean;
  /** 相手は手札を表向きにしてプレイする */
  foeHandOpen?: boolean;
  /** 山札がなくなって負ける時、かわりに勝つ（《水上第九院 シャコガイル》） */
  winOnDeckOut?: boolean;
  /** 追加ターンにこのカードを使えない */
  noCastInExtraTurn?: boolean;
  /** このクリーチャーがバトルに勝つたびアンタップする */
  untapOnBattleWin?: boolean;
  /** 相手は、相手のターンに可能なら1度は攻撃する */
  foeMustAttackOnce?: boolean;
  /** 水晶ソウルN：このクリーチャーを召喚する時、裏向きのマナはN */
  crystalSoul?: number;
  /** ネクスト・ブレイカー：表向きのないシールドは、ブレイクするかわりに表向きにする */
  nextBreaker?: boolean;
  /** ゴッドスレイヤー：ゴッドとバトルした後、そのゴッドを破壊する */
  godSlayer?: boolean;
  /** バトルに勝ったら破壊される */
  suicideOnWin?: boolean;
  /** バトルした後、このクリーチャーを破壊する */
  destroyAfterBattle?: boolean;
  /** このクリーチャーがタップした相手は、このクリーチャーがタップしている間アンタップしない */
  holdTapChosen?: boolean;
  /** パワーがこの値以上になったら破壊される */
  destroyAtPower?: number;
  /** 自分のマナゾーンか墓地に同じ名前のカードが2枚以上あれば、このクリーチャーを破壊する */
  suicideOnTwins?: boolean;
  /** すべてのバトルに勝つ */
  winsAllBattles?: boolean;
  /** ブレイクするシールドを表向きにし、その中の呪文を1枚、自分がコストを支払わずに唱えてもよい（残りは手札に加わる） */
  breakOpenSpell?: boolean;
  /** クリーチャーは封印を外せない（《禁断》） */
  creaturesKeepSeals?: boolean;
  /** 相手は、この文明の呪文・この文明のクリーチャーの能力で、このクリーチャーを選べない */
  untargetableByCiv?: Civilization;
  /** このクリーチャーを召喚する時、この種族のマナの数字を2にしてもよい */
  raceManaDouble?: string;
  /** このクリーチャーがバトルする時、バトルするかわりに行う効果（ref: event は相手のクリーチャー） */
  battleInstead?: EffectDef[];
  /** この条件を満たしたら、このクリーチャーを破壊する（「自分のマナゾーンに水のカードがなければ」） */
  destroyIf?: Condition;
  /** 自分のエグザイル・クリーチャーの「エグザイル・クリーチャーを出せない」能力を無視する（手札かバトルゾーンにある間） */
  ignoreExileLock?: boolean;
  /** S・バック：多色 */
  sBackMulti?: boolean;
  /** バトル中だけパワーに加える */
  battlePower?: number;
  /** 多色クリーチャーとのバトル中、パワーをこの倍にする */
  battlePowerTimesVsMulti?: number;
  /** 禁断解放した後、バトルゾーン・墓地・手札以外のゾーンにあれば墓地に置く */
  onlyBattleGraveHand?: boolean;
  /** ハンティング：バトル中、自分のハンター1体につきパワー+1000 */
  hunting?: boolean;
  /** ササゲールN：ディスペクターを召喚する時、このクリーチャーを破壊してコストをN少なくしてもよい */
  sasageru?: number;
  /** ハイパーエナジー：このカードを使う時、コストが異なる自分のクリーチャーを好きな数タップし、1体につきコストを2少なくする */
  hyperEnergy?: boolean;
  /** ブロックされない */
  unblockable?: boolean;
  /** アンタップされているクリーチャーも攻撃できる */
  attackUntapped?: boolean;
  /** このパワー以上のアンタップしているクリーチャーを攻撃できる */
  attackUntappedMinPower?: number;
  /** 自分のターン中、バトルしているこのクリーチャーのパワーは∞ */
  infiniteInOwnBattle?: boolean;
  /** 鬼タイム：シールドが合計6つ以下なら、1つのかわりに両方選んでもよい */
  oniTimeChooseBoth?: boolean;
  /** このターン、このクリーチャーの最初の攻撃の終わりに、このクリーチャーをアンタップする（与えられる能力。そのターンにすでに攻撃していれば使わない） */
  untapAtFirstAttackEnd?: boolean;
  /** 攻撃の後、このクリーチャーを破壊してもよい */
  mayDieAfterAttack?: boolean;
  /** このクリーチャーを召喚する時、自分のマナゾーンのゴッドのマナの数字はこの値になる */
  godManaSelf?: number;
  /** ブロックできない */
  cannotBlock?: boolean;
  /** この条件のクリーチャーはブロックできない */
  cannotBlockFilter?: CardFilter;
  /** このクリーチャーにバトルで負けたクリーチャーは破壊されない */
  loserStays?: boolean;
  /** このクリーチャーとのバトルで相手が破壊される時、かわりにタップする（次のアンタップもしない） */
  battleLoserTaps?: boolean;
  /** このクリーチャーとのバトルに負けたクリーチャーを、墓地のかわりに手札に戻してもよい */
  battleLoserMayReturn?: boolean;
  /** バトルに勝った時、負けた側よりパワーがこれ以上大きければ、相手のシールドを1つブレイクする */
  winMarginBreak?: number;
  /** この条件に合うカードの効果では選べない */
  untargetableBySource?: CardFilter;
  /** untargetableBySource が自分のカードの効果にも効く（「すべてのプレイヤーは」） */
  untargetableBySourceAll?: boolean;
  /** バトルを始める時、自分の他のこの種族を代わりにバトルさせてもよい */
  battleProxy?: string;
  /** このクリーチャーをブロックしたクリーチャーは、バトルの後、破壊される */
  destroysBlocker?: boolean;
  /** マッハファイター：出たターンでも相手のクリーチャー（アンタップ含む）を攻撃できる */
  machFighter?: boolean;
  /** パワード・ブレイカー：パワー6000ごとにブレイク数+1 */
  poweredBreaker?: boolean;
  /** チャージャー：唱えた後、墓地のかわりにマナゾーンに置く */
  charger?: boolean;
  /** 唱えた後、墓地のかわりに手札に戻す（afterSummon：サイクロン。この呪文の直前にクリーチャーを召喚していれば） */
  spellToHand?: 'always' | 'afterSummon';
  /** S-MAX進化クリーチャー（2体以上あれば1体を残して手札に戻す） */
  sMax?: boolean;
  /** 自分がゲームに負ける時、かわりに自分の表向きのカードをこの数だけ破壊してもよい（鬼S-MAX進化） */
  avertLoss?: number;
  /** avertLoss のかわりに、自分のシールドをこの数だけ墓地に置いてもよい（CRY-S-MAX進化） */
  avertLossShield?: number;
  /** ブレイクしたシールドを手札に加えるかわりに置く場所（墓地は shieldBurn） */
  /** deckFourthSideways: 持ち主の山札の上から4枚目の位置に横向きに刺す（《Q.Q.QX.》の 5.S.D.） */
  shieldBreakTo?: 'deckBottom' | 'deckTop' | 'deckFourthSideways' | 'mana';
  /** すべての文明を持つ（バトルゾーンにある間） */
  allCivsInBattle?: boolean;
  /** バトルするかわりに、その2体を持ち主のマナゾーンに置く */
  battleBothToMana?: boolean;
  /** 超サバイバー：すべてのゾーンの自分のサバイバーは、このクリーチャーの oS 能力を得る */
  superSurvivor?: boolean;
  /** shieldBreakTo の後、各プレイヤーはその数だけカードを引く */
  shieldBreakEachDraws?: boolean;
  /** 唱えた後、墓地のかわりに自分の超次元ゾーンに置く */
  /** fromHand：手札から唱えた時だけ */
  spellToHyperspatial?: boolean | 'fromHand';
  /** バトルする時、山札の上からクリーチャーが出るまで表向きにし、ターンの終わりまでそのクリーチャーになる（表向きのカードは墓地へ） */
  battleBecomeTop?: boolean;
  /** バトルに負ける時、破壊されるかわりに、バトルしている2体とも持ち主のマナゾーンに置く */
  loseBothToMana?: boolean;
  /** 唱えた後、墓地のかわりに山札の下に置く／山札に加えてシャッフルする */
  spellToDeck?: 'bottom' | 'shuffle';
  /** 水晶チャージャー：唱えた後、墓地のかわりに裏向きでマナゾーンに置く */
  crystalCharger?: boolean;
  /** 相手に選ばれない */
  untargetable?: boolean;
  /** バトルゾーンにある間、この名前も持つ */
  alsoName?: string;
  /** 攻撃されない */
  cannotBeAttacked?: boolean;
  /** ジャストダイバー：出た時から次の自分のターンのはじめまで、相手に選ばれず攻撃されない */
  justDiver?: boolean;
  /** G・ストライク：シールドから手札に加える時、相手のクリーチャーを1体選んでもよい。このターンそれは攻撃できない */
  gStrike?: boolean;
  /** ブレイクしたシールドが「S・トリガー」を持つ呪文なら、相手が使うかわりに、自分がコストを支払わずに唱える */
  stealTriggerSpell?: boolean;
  /** 相手のクリーチャーが攻撃する時、可能ならブロックする */
  mustBlock?: boolean;
  /** ブレイクしたシールドを、相手は手札に加えるかわりに墓地に置く */
  shieldBurn?: boolean;
  /** ブレイクしたシールドに「S・トリガー」があれば、手札に加えるかわりに墓地に置く */
  breakBurnTrigger?: boolean;
  /** このクリーチャーを攻撃できるクリーチャーは、持ち主を攻撃できない */
  attackShelter?: boolean;
  /** このクリーチャーの上にカードを置けない */
  cannotBeEvolvedOnto?: boolean;
  /** EXライフ：出る時に山札の上から1枚（エクストラEXライフは2枚）をシールド化し、離れる時かわりにそのシールドを1つ墓地に置く */
  exLife?: boolean;
  extraExLife?: boolean;
  /** メガ・ラスト・バースト：離れて手札・マナ・墓地に置かれた時、呪文側をコストを支払わずに唱えてもよい */
  megaLastBurst?: boolean;
  /** シールド・ゴー：破壊された時、墓地から表向きでシールド化する。表向きでシールドゾーンを離れる時、かわりに墓地に置く */
  shieldGo?: boolean;
  /** マナゾーンにタップして置かれる */
  manaTapped?: boolean;
  /** 相手のクリーチャーの攻撃先を、アンタップして自分かタップしている自分のクリーチャーに変えられる */
  untapGuard?: boolean;
  /** untapGuard と同じ。ただし攻撃先は、タップしている自分のほかのクリーチャーだけ */
  untapGuardOthers?: boolean;
  /** このクリーチャーよりパワーが大きいクリーチャーに攻撃されない */
  notAttackedByStronger?: boolean;
  /** ガードマン：相手のクリーチャーが自分の他のクリーチャーを攻撃する時、攻撃先をこのクリーチャーに変更できる */
  guardman?: boolean;
  /** スーパーガードマン：相手のクリーチャーが攻撃する時、攻撃先をこのクリーチャーに変更できる */
  superGuardman?: boolean;
  /** 山札の最後の1枚を引く時、ゲームに負けるかわりに勝つ */
  winOnLastDraw?: boolean;
  /** コストN以下の呪文によって、相手がクリーチャーを選ぶ時、このクリーチャーは選べない */
  untargetableBySpellCost?: number;
  /** このカードがバトルゾーン以外のゾーンにあれば、持ち主はゲームに負ける */
  loseIfNotInBattle?: boolean;
  /** 相手は自身のクリーチャーに付いている封印を墓地に置けない（《終焉の禁断 ドルマゲドンX》） */
  lockOpponentSeals?: boolean;
  /** このクリーチャーに封印を付けることはできない */
  cannotBeSealed?: boolean;
  /** コストN以下のクリーチャーの能力によって、相手がクリーチャーを選ぶ時、このクリーチャーは選べない（呪文は untargetableBySpellCost） */
  untargetableByCreatureCost?: number;
  /** 相手のクリーチャーの能力によって選ばれない */
  untargetableByCreatureAbility?: boolean;
  /** 各ターン、相手がはじめて使ったカードの効果で選ばれない（《偽りの名 リベルラ》） */
  untargetableByFirstUsed?: boolean;
  /** 龍解：これを装備したクリーチャーがバトルする時に裏返り、装備していたクリーチャーから進化する */
  battleAwaken?: boolean;
  /** 唱えた後、墓地に置くかわりに、この名前の自分のカードの下に置く */
  castUnderName?: string;
  noSameNameWeapon?: boolean;
  soulFlipOnly?: boolean;
  /** 相手に直接攻撃できる */
  directAttack?: boolean;
  /** 「D・D・D」を手札のほかに使えるゾーン */
  dddFrom?: Array<'graveyard' | 'mana'>;
  /** バトルを行えない */
  noBattle?: boolean;
  /** これよりコストが小さいカードの効果で相手に選ばれない */
  untargetableByLowerCost?: boolean;
  /** このクリーチャー以下のコストのカードによって相手に選ばれない */
  untargetableByLeCost?: boolean;
  /** バトルに負けた時以外、離れない */
  leaveOnlyByBattle?: boolean;
  /** どの文明・種族でもあるかのように、フェニックスの進化元にできる */
  anyEvolutionBase?: boolean;
  /** このクリーチャーの各ブレイクの前に、相手のクリーチャーを1体破壊する */
  destroyBeforeBreak?: boolean;
  /** どの種族の進化クリーチャーでも上に置ける */
  anyRaceEvolutionBase?: boolean;
  /** 自分のシールドが離れる時、下のカードをすべて墓地に置いて守ってもよい */
  shieldSaveByUnder?: boolean;
  /** このターン、クリーチャーではないカードを実行していなければ召喚できない */
  summonNeedsNonCreaturePlayed?: boolean;
  /** このターン、呪文を唱えていなければ召喚できない */
  summonNeedsSpellCast?: boolean;
  /** このカードをデッキに入れるなら、デッキの枚数を増やす */
  deckPlus?: number;
  /** 【B・ソウル】（それ自体は効果のない目印。ほかのカードが参照する） */
  bSoul?: boolean;
  /** 出たターンに攻撃できない（スピードアタッカー・マッハファイターがあっても） */
  noAttackOnEnterTurn?: boolean;
  /** ターンのはじめ以外ではアンタップしない（効果でアンタップされない） */
  untapOnlyAtTurnStart?: boolean;
  /** 相手がクリーチャーを選ぶなら、可能ならこのクリーチャーを選ぶ */
  lure?: boolean;
  /** このクリーチャーは攻撃するかわりに、バトルゾーンのクリーチャー1体の「タップして使う能力」を使える */
  borrowAnyTap?: boolean;
  /** ブレイクするシールドを見せ、その中のカードよりコストが小さいサイキックを出してもよい */
  peekShieldSummon?: boolean;
  /** このクリーチャーの攻撃中、相手は「G・ストライク」を使えない */
  noGStrikeAgainst?: boolean;
  /** シールド・セイバー：自分のシールドがブレイクされる時、かわりにこのクリーチャーを破壊してもよい */
  shieldSaver?: boolean;
  /** バトルに勝った時、アンタップする */
  untapOnWin?: boolean;
  /** ウェーブストライカーを持つ（数えるための印） */
  waveStriker?: boolean;
  /** シンカライズ：クリーチャーであるかのように、この上に進化クリーチャーを置いてもよい（タマシード） */
  shinkarize?: boolean;
  /** Zラッシュ：シールドが離れたら、次の自分のターンのはじめまでハイパーモードになる */
  zRush?: boolean;
  /** 相手のターンに相手のクリーチャーが出て、その能力がトリガーした時、自分もその能力を使ってもよい */
  mimicEnemySummon?: boolean;
  /** 相手のクリーチャーが攻撃するなら、可能ならこのクリーチャーを攻撃する */
  attackLure?: boolean;
  /** このクリーチャーよりパワーが小さいクリーチャーにブロックされない */
  unblockableBySmaller?: boolean;
  /** このクリーチャーよりコストが小さいクリーチャーに攻撃されない */
  cannotBeAttackedBySmallerCost?: boolean;
  /** バトルゾーンにタップして置かれる */
  entersTapped?: boolean;
  /** ブロック中だけパワーに加える（パワード・ブロッカー） */
  blockPower?: number;
  /** 条件（種族）に合うクリーチャーとのバトル中だけパワーに加える（「ゼニスとバトル中、パワーを+N」） */
  /** 支払いに使えるのは自分のマナゾーンの無色カードだけ */
  zeroManaOnly?: boolean;
  /** 出たターン、シールドが偶数のプレイヤーか偶数コストのクリーチャーを攻撃できる */
  attackEvenOnEnterTurn?: boolean;
  battlePowerVs?: { race: string; /** race の代わりに、この文明のどれかのクリーチャー */ civilizations?: Civilization[]; races?: string[]; amount: number; hasKeyword?: 'blocker'; notMulticolor?: boolean };
  /** バトルゾーンを離れない（破壊・手札に戻すなど、どの方法でも。パワー0以下でも破壊されない） */
  cannotLeave?: boolean;
  /** このクリーチャーから進化する civ のクリーチャーの召喚コストを amount 少なくする */
  evolveFromDiscount?: { amount: number; civ?: Civilization };
  /** このクリーチャーを召喚する時、自分のマナゾーンにあるゴッドのマナの数字は2になる */
  godManaDouble?: boolean;
  /** このクリーチャーが進化する時、このカードをクロスギア側に裏返し、進化クリーチャーにクロスする */
  gearOnEvolve?: boolean;
  /** このクリーチャーとのバトルで相手クリーチャーが破壊される時、かわりに effects をしてもよい */
  spareInBattle?: { name: string; effects: EffectDef[] };
  /** このクロスギアは、この文明を含む cost マナでもクロスできる */
  crossAltCost?: { cost: number; civ: Civilization };
  /** 相手のカードの効果によってバトルゾーンを離れない */
  cannotLeaveByOpponent?: boolean;
  /** 墓地以外のゾーンに置かれる時、かわりにバトルゾーンにとどまる */
  stayUnlessGrave?: boolean;
  /** ブレイクしたシールドの「S・トリガー」を持つ呪文を、相手が手札に加えるかわりに、自分がコストを支払わずに唱える */
  breakCastsTriggers?: boolean;
  /** 進化クロスギア：この条件に合う自分のクロスギア1枚の上に置く */
  gearEvolve?: CardFilter;
  /** ブレイクする時に数字を1つ選び、そのコストのカードを手札に加えるかわりに墓地に置く */
  breakNumberBurn?: boolean;
  /** 破壊以外の方法でバトルゾーンを離れない */
  cannotLeaveExceptDestroy?: boolean;
  /** 可能なら毎ターン攻撃する（攻撃できる間はターンを終われない） */
  mustAttack?: boolean;
  /** 攻撃するなら、可能ならクリーチャーを攻撃する */
  attackCreaturesIfAble?: boolean;
  /** 召喚以外の方法でバトルゾーンに出ない */
  summonOnly?: boolean;
  /** 攻撃1回にブレイクできるシールドの数の上限（「クリーチャーは攻撃1回につきシールドを1枚しかブレイクできない」） */
  maxBreakPerAttack?: number;
  /** パワーN以下のクリーチャーに攻撃もブロックもされない */
  immuneToPowerAtMost?: number;
  /** このパワー以下のクリーチャーにはブロックされない（攻撃はされる） */
  unblockableByPowerAtMost?: number;
  /** 自分よりパワーの小さいクリーチャーにブロックされない */
  unblockableByLowerPower?: boolean;
  /** ブレイクする時、相手の手札がなければ、そのシールドは墓地に置かれる */
  breakToGraveIfFoeNoHand?: boolean;
  /** 条件に合うクリーチャーにブロックされない（「闇のクリーチャーにブロックされない」「パワー4000以上のクリーチャーにブロックされない」） */
  unblockableBy?: CardFilter;
  /** 条件に合うクリーチャーに攻撃されない */
  notAttackedBy?: CardFilter;
  /** 「自然・光スレイヤー」：条件に合うクリーチャーとバトルした時だけスレイヤーになる */
  slayerVs?: CardFilter;
  /** 「火・自然ブロッカー」：条件に合うクリーチャーの攻撃だけブロックできる */
  blockerVs?: CardFilter;
  /** 攻撃をブロックしたクリーチャーに対してだけスレイヤーになる */
  slayerVsBlocker?: boolean;
  /** アンタップしていても攻撃される */
  attackableUntapped?: boolean;
  /** 召喚酔いや「攻撃できない」があっても、相手プレイヤーは攻撃できる */
  attackPlayersAnyway?: boolean;
  /** 条件に合う自分のクリーチャーがいなければ、この呪文を唱えられない */
  castRequires?: CardFilter;
  /** この条件を満たす時だけ唱えられる */
  castCondition?: Condition;
  /** パワーN以下のクリーチャーとのバトル中、破壊されない */
  battleImmuneVsPowerAtMost?: number;
  /** 条件に合うクリーチャーとのバトル中、破壊されない */
  battleImmuneVs?: CardFilter;
  /** クロスギアがクロスされた、タップされていないクリーチャーを攻撃できる */
  attackUntappedCrossed?: boolean;
  /** 条件に合う、タップしていないクリーチャーを攻撃できる */
  attackUntappedFilter?: CardFilter;
  /** このクリーチャーがブレイクしたシールドの「S・トリガー」は、誰も使えない */
  breakNoTrigger?: boolean;
  /** ブレイクしたシールドのうち、「S・トリガー」を持たないカードは墓地に置く */
  breakBurnNonTrigger?: boolean;
  /** このクリーチャーにクロスしてあるクロスギアを、相手は選べない */
  gearsUntargetable?: boolean;
  /** 「このクリーチャーは攻撃できない」を無効にする */
  ignoreCannotAttack?: boolean;
  /** パワーが0以下の間、破壊されず、すべてのバトルに勝つ */
  immortalAtZeroPower?: boolean;
  /** パワーが0以下の間、バトルゾーンを離れない */
  stayAtZeroPower?: boolean;
  /** 各ターン、相手のクリーチャーがはじめて攻撃するなら、可能ならこのクリーチャーを攻撃する */
  attackLureFirst?: boolean;
  /** 出したターン、アンタップしているクリーチャーを攻撃できる */
  untappedTargetsOnEnterTurn?: boolean;
  /** パワーが min 以上の時、シールドを breaker 枚ブレイクする（「パワーが6000以上の時、「W・ブレイカー」を得る」） */
  breakerAtPower?: { min: number; breaker: number };
  /** マナゾーンにアンタップして置かれる（「このカードを自分の手札からマナゾーンに置いた時、アンタップする」） */
  manaUntapped?: boolean;
  /** ダイナモ：タップして、このクリーチャーのパワーと能力を自分の他のダイナモ1体に加える */
  dynamo?: boolean;
  /** この呪文を唱えられなくする効果を無視する */
  ignoreCastLocksSelf?: boolean;
  /** G・リンク：出す時、つながるゴッドにリンクしてもよい（左・右・中央） */
  gLink?: 'left' | 'right' | 'center' | 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight' | 'bottom';
  /** 名前を指定したG・リンク：この名前のクリーチャーにだけリンクできる（「G・リンク《A》または《B》の左横」） */
  gLinkNames?: string[];
  /** 名前の指定に加えて、「G・リンク」を持つゴッドにもつながる */
  gLinkAny?: boolean;
  /** シールドをさらに N 枚ブレイクする（「このクリーチャーがリンクしていれば、シールドをさらに1枚ブレイクする」） */
  extraBreak?: number;
  /** 相手のターンに手札から捨てられる時、墓地に置くかわりにバトルゾーンに出す（may: 出してもよい） */
  /** このクリーチャーの攻撃先は変更されない */
  fixedTarget?: boolean;
  discardToBattle?: 'always' | 'may';
  /** discardToBattle の条件：opponentEffect は「相手の呪文の効果または相手のクリーチャーの能力によって」捨てられる時（相手のターンでなくてもよい） */
  discardToBattleCause?: 'opponentEffect';
  /** discardToBattle で出した後の効果（「そうした場合、〜」。このカードの持ち主が使う） */
  discardToBattleThen?: EffectDef[];
  /** 出たターンでも、相手プレイヤーを攻撃できる（クリーチャーは攻撃できない） */
  attackPlayersOnEnterTurn?: boolean;
  indestructible?: boolean;
  /** シールドをブレイクする枚数を減らす */
  lessBreak?: number;
  /** 出る時に山札の上をシールド化し、進化ではないクリーチャーならそれになる */
  shieldCopy?: boolean;
  /** G・ブレイカー（与えられた時）：シールドをすべてブレイクし、その攻撃の後、自分のシールドをすべてブレイクする（breaker: 99 と合わせて与える） */
  gBreaker?: boolean;
  /** S・バック：この文明のカードを自分のシールドゾーンから手札に加える時、そのカードを捨ててもよい。そうしたら、コストを支払わずにこの呪文を唱える */
  sBack?: Civilization | Civilization[];
  /** S・バック：種族を指定する形（「リキッド・ピープルまたはハンター」） */
  sBackRaces?: string[];
  /** 飛行：「飛行」を持たないクリーチャーから攻撃もブロックもされない */
  flying?: boolean;
  /** このクリーチャーを、自分のマナゾーンにあり、すべての文明を持つかのようにタップしてもよい（コストの支払いに使える。《極楽鳥》） */
  tapAsMana?: boolean;
  /** tapAsMana と同じ。ただし出せるのは自身の文明のマナだけ */
  tapAsOwnMana?: boolean;
}

/** 禁断の鼓動の裏側（禁断クリーチャー） */
export interface ForbiddenSide {
  /** ゲーム開始時の手札に含め、手札から出す時に封印を付ける */
  inHand?: boolean;
  /** ゲーム開始時に付ける封印の数 */
  seals: number;
  /**
   * 最終禁断フィールド（FORBIDDEN STAR）：四隅に封印を1つずつ付ける。corners[i] は i 番目の封印（隅）が外された時の効果
   * （最後の隅は禁断爆発だけで効果なし）。自分の封印は各ターン1つだけ、unseal の条件に合うコマンドを召喚した時にしか外せない。
   * 裏返る前は、自分はコマンド・イニシャルズ・名前に《禁断》とあるクリーチャーでしか攻撃できない
   */
  final?: { corners: EffectDef[][]; /** 隅ごとの効果の文（選ぶ時に表示する） */ labels: string[]; unseal: { civilizations: Civilization[]; minCost: number } };
  creature: Pick<CardDefinition, 'name' | 'cost' | 'civilizations' | 'races' | 'power' | 'text' | 'typeLabel' | 'keywords' | 'abilities' | 'statics' | 'replacements'>;
}

/** ツインパクトの呪文側 */
export interface TwinSide {
  /** オリジナルカード：呪文の面の絵（data URL。あれば斜めの区切りの下に出す） */
  imageUrl?: string;
  name: string;
  /** 公式サイトに呪文側のデータ（コスト・本文）がない（《レレディ・バ・グーバ / ツインパクト・マップ》の一部の版）。唱えられない */
  missing?: boolean;
  cost: number;
  civilizations: Civilization[];
  text: string;
  keywords?: Pick<Keywords, 'shieldTrigger' | 'charger' | 'crystalCharger' | 'chargerTapped' | 'manaTapped' | 'spellToHand' | 'spellToHyperspatial' | 'spellToShield' | 'spellToShieldDown' | 'breakSwap' | 'spellToBattle' | 'spellToShieldTop' | 'spellUnderName' | 'noSummonFromHand' | 'battleFoeDown' | 'battleDeathBreak' | 'allCivsInBattleAndGrave' | 'untapReveal' | 'attackLureCreature' | 'breakShieldizes' | 'spellToDeck'>;
  abilities?: TriggeredAbility[];
  /** この呪文を唱えるコストを少なくする（「相手のクリーチャー1体につき、この呪文を唱えるコストを1少なくする」） */
  selfCost?: CardDefinition['selfCost'];
}

/** 侵略・革命チェンジ・アタック・チャンス（攻撃する時に使う） */
export interface AttackSwap {
  kind: 'invasion' | 'revolution' | 'attackChance';
  filter: CardFilter;
  /** S級侵略：手札のほかに使えるゾーン（[不死]は墓地、[原始]はマナゾーン、[宇宙]・[轟速]はバトルゾーンなど） */
  zones?: Array<'graveyard' | 'mana' | 'battle' | 'hyperspatial' | 'shield'>;
  /** S級侵略：バトルゾーンから重ねる時、このカードだけを移す（[宇宙]。指定がなければ下のカードごと移す） */
  battleCardOnly?: boolean;
}

/**
 * 別のコストでの使い方（リサイクル・キリフダッシュ・ギャラクシールド・フシギバース・B・A・D・J・O・E など）。
 * 新しい能力語は、この形に読み替える1行を読み取り側（ALT_PLAYS）に足す。エンジンは項目を見て処理する
 */
export interface AltPlay {
  /** キング・セルの合体召喚（カードがキング・クリーチャーになって出る） */
  king?: boolean;
  /** 合体に使うセルの名前（king と一緒に使う。from のゾーンから集める）。省略時はキング・セル */
  cells?: string[];
  /** キング・セルの合体呪文（呪文側を唱え、手札にあったセルだけ墓地へ置く）。値は必要なセルの名前 */
  kingSpell?: string[];
  /** 画面に出す名前（「リサイクル」など） */
  name: string;
  /** ワンダブル：両方の面のコストを支払って、両方唱える */
  both?: boolean;
  /** 決まったコスト（マナの記号 [ww04] の数字）。なければ元のコストから reduce を引く */
  cost?: number;
  /** 支払いに必要な文明（マナの記号の文字）。なければカードの文明 */
  civilizations?: Civilization[];
  /** 元のコストから少なくする数（B・A・D、J・O・E） */
  reduce?: number;
  /** オーラ：付けられる自分のクリーチャーの条件 */
  auraHost?: CardFilter;
  /** 進化クリーチャーをこの使い方で召喚できる（進化元の上に重ねる） */
  evolve?: boolean;
  /** 条件を満たせば、さらに amount 少なくする */
  reduceIf?: { condition: Condition; amount: number };
  /** reduce を「〜unit体につき」で掛ける（無月の影罪：自分の墓地にあるマフィ・ギャング1体につき1少なく） */
  reducePer?: { per: Quantity; unit: number; /** 数に足す（マスターB・A・D の最初の1回分） */ plus?: number };
  /** このターンに捨てた手札の枚数＋今回の1枚を reduce に掛ける（マスターG・O・D・S） */
  perDiscarded?: boolean;
  /** 少なくした後のコストの下限（省略時は1） */
  min?: number;
  /** 使う時にカードがあるゾーン（省略時は手札） */
  from?: 'graveyard' | 'battle' | 'mana' | 'hyperspatial' | 'deck';
  /** ツインパクトの呪文側を、バトルゾーンに置いたまま唱える（輪廻∞。from: 'battle'） */
  twin?: boolean;
  /** 使える条件（「自分の墓地にカードが6枚以上あれば」） */
  condition?: Condition;
  /** ビビッドロー：このターン、攻撃の前にドローしたカードだけ */
  vivid?: boolean;
  /** 各ターンに1度だけ使える（この名前で数える） */
  onceKey?: string;
  /** 呪文：唱えた後、墓地のかわりに置く場所 */
  spellAfter?: 'deckBottom';
  /** ギャラクシールド：出す（唱える）かわりに、表向きでシールドゾーンに置く */
  toShield?: boolean;
  /** パンドラ・シフト：出す（唱える）かわりに、自分の超次元ゾーンに置く */
  toHyperspatial?: boolean;
  /** このターンの終わりに：破壊する／山札の下に置く／山札の下に置いてカードを1枚引く */
  endOfTurn?: 'destroy' | 'destroyDraw' | 'deckBottom' | 'deckBottomDraw' | 'hyperspatial';
  /** 出したターンにも攻撃できる（アビスラッシュ） */
  speed?: boolean;
  /** 出したターン、プレイヤーを攻撃できる（ナイトラッシュ） */
  speedPlayers?: boolean;
  /** 使った後に行う効果（「そうしたら、〜」） */
  then?: EffectDef[];
  /** 出す（唱える）前に支払う、マナのかわりのコスト（「コストを支払うかわりに、クリーチャー1体とシールド1つ、そして手札1枚を自分の山札の一番下に置いて」） */
  payFirst?: EffectDef[];
  /** タップしてバトルゾーンに出る */
  tapped?: boolean;
  /** フシギバース：自分のクリーチャーを1体タップしてマナゾーンに置き、そのコストだけ少なくする（min より少なくならない） */
  fushigi?: { min: number };
  /** 使えるタイミング（省略時は自分のメインステップ）。attackEndBreak: 自分のクリーチャーの攻撃の終わりに、その攻撃でシールドをブレイクしていれば（キリフダッシュ） */
  /** ownAttack: 自分のクリーチャーが攻撃する時（D・D・D） */
  timing?: 'attackEndBreak' | 'ownAttack';
  /** 攻撃中のクリーチャーのコストの数だけ少なくする（min より少なくならない。「そのコストを攻撃中のクリーチャーのコストの数少なくする」） */
  reduceByAttacker?: boolean;
  /** このターンにブレイクされたシールド1つにつき、cost を少なくする数（下限は min） */
  reducePerBroken?: number;
}

/**
 * 手札にある間の誘発：その時に条件を満たしていれば、このカードをコストを支払わずに使ってもよい。
 * when: opponentTurnEnd 相手のターンの終わり／ownTurnEnd 自分のターンの終わり／anyTurnEnd 各ターンの終わり／
 *       ownDestroyed 自分のクリーチャー（filter に合うもの）が破壊された時
 */
/**
 * 手札・墓地にある間の誘発で、このカードをバトルゾーンに出す（無月の門・ドゥベルなど）。
 * on: enter=自分の（subject に合う）クリーチャーが出た時 / summon=召喚した時 / spell=呪文を唱えた時 /
 *     turnEnd=各ターンの終わりに / ownTurnEnd=自分のターンの終わりに / gateUsed=自分の「無月の門」能力を使った時
 * materials があれば、そのカードを選んで、その上に重ねて召喚する（無月の門）。なければそのまま出す
 */
export interface ZoneGate {
  label: string;
  on: ('enter' | 'summon' | 'spell' | 'turnEnd' | 'ownTurnEnd' | 'gateUsed')[];
  subject?: CardFilter;
  zones: ('hand' | 'graveyard')[];
  /** battle と graveyard は各ゾーンから選ぶ数（「2つずつ」）、total は2つのゾーンから合計で選ぶ数 */
  materials?: { filter: CardFilter; battle?: number; graveyard?: number; total?: number };
  tapped?: boolean;
  /** 無月の門の能力（使った時に gateUsed を誘発する） */
  mugetsu?: boolean;
}

export interface HandTrigger {
  /** 「裏向きのマナをN枚タップして実行してもよい」（D・D・D） */
  tapFaceDown?: number;
  /**
   * opponentAttackOrBlock: 相手のクリーチャーが攻撃またはブロックした時（ニンジャ・ストライク）
   * anyAttack: クリーチャーが攻撃する時（鬼エンド）／ownAttack: 自分のクリーチャー（filter に合うもの）が攻撃する時（アタック・チャンスR）
   */
  when: 'opponentAttack' | 'opponentTurnEnd' | 'ownTurnEnd' | 'anyTurnEnd' | 'ownDestroyed' | 'ownSummon' | 'ownTurnStart' | 'opponentAttackOrBlock' | 'anyAttack' | 'ownAttack' | 'attackedPlayer' | 'ownUnblocked' | 'ownBattle' | 'ownShieldToHand' | 'ownFaceUpShield' | 'ownShieldAdded' | 'ownSpellCast' /** カードの効果のジャンケンにチョキで勝った時 */ | 'jankenScissors' /** 自分のクリーチャー（filter）がブロックした時・攻撃された時 */ | 'ownBlockOrAttacked' /** 自分のクリーチャー（filter）がバトルに勝った時 */ | 'ownBattleWin';
  /** ownSpellCast：このターン、はじめて filter に合うカードを使った時だけ */
  firstThisTurn?: boolean;
  condition?: Condition;
  filter?: CardFilter;
  /** 手札のほかに使えるゾーン（アタック・チャンスR は墓地からも） */
  zones?: ('hand' | 'graveyard' | 'mana' | 'hyperspatial' | 'shield')[];
  /** zones が超次元ゾーンの ownSummon：出た時に加えて、覚醒した時にも */
  orAwaken?: boolean;
  /** 侵略ZERO で出す（最終禁断の封印を外せる） */
  invasionZero?: boolean;
  /** 出したクリーチャーを、そのターンの終わりに山札の下に置く（ニンジャ・ストライク） */
  endOfTurn?: 'deckBottom';
  /** 攻撃の後（攻撃の終わりに）出す。攻撃の最中には出さない */
  afterAttack?: boolean;
  /** 1回の攻撃につき、1人1回だけ（「その攻撃中にニンジャ・ストライクを使っていなければ」） */
  oncePerAttack?: boolean;
  /** 唱えた呪文を墓地のかわりに置く場所 */
  spellAfter?: 'deckBottom';
  /** 1回の攻撃につき、この名前の能力は1人1回だけ（「その攻撃中にまだ「逆転撃」を使っていなければ」） */
  onceKey?: string;
  /** 使ったら、次の自分のターンのはじめにこの数のマナを支払う。支払えなければ負ける（逆転撃） */
  debt?: number;
  /** 出す・唱えるかわりに、手札にあるこのカードを source としてこの効果を使う（革命0トリガー：「このクリーチャーを手札から見せてもよい。そうしたら、〜」） */
  effects?: EffectDef[];
  /** ニンジャ・チェンジ：手札にあるこのクリーチャーと、自分のバトルゾーンの（この条件に合う）クリーチャー1体を入れ替えてもよい */
  ninjaChange?: CardFilter;
  /** effects を「〜してもよい」と聞かずに必ず使う */
  forced?: boolean;
  /** effects を使う時のカットインの文字（省略時は「革命0トリガー」。空文字なら出さない） */
  cutIn?: string;
  /** 使う時に支払うマナ。払えない時は使えない（《幽忍 ハンゾウ》「[dd02]支払って、手札にあるこのカードを捨ててもよい」） */
  payMana?: { amount: number; civs?: Civilization[] };
}

/**
 * 進化元の指定（マナ進化・墓地進化・手札進化・シールド進化・デッキ進化・進化V/GV・究極進化・スター進化・超無限進化 など）。
 * 「どのゾーンの・どんなカードを・何枚」を1つの形で表す。新しい進化の種類は、読み取りでこの形にするだけでよい
 */
export interface EvolveSpec {
  /** 進化元にできるカードのあるゾーン */
  zones: ('battle' | 'mana' | 'graveyard' | 'hand' | 'shield')[];
  /** 進化クロスギア：バトルゾーンの自分のクロスギアに重ねる（クロスされていれば、そのままクロスされる） */
  gear?: boolean;
  /** 進化元の条件 */
  filter?: CardFilter;
  /** 必要な枚数（進化V は2、進化GV は3） */
  count: number;
  /** count 枚以上（超無限進化） */
  atLeast?: boolean;
  /** count 枚まで（1枚以上） */
  upTo?: boolean;
  /** 別々の1枚ずつがこの条件に合う（文明の違う進化V） */
  slots?: CardFilter[];
  /** 進化元のコストの合計がこの数以上（「コストの合計が20以上になるように」） */
  minCostTotal?: number;
  /** 進化元の文明を合わせて、これがすべて揃う（超無限進化「光・水・闇・火・自然がすべて揃うように」） */
  allCivs?: Civilization[];
  /** 各ゾーンから1枚ずつ選ぶ（進化GV・Ω） */
  eachZone?: boolean;
  /** 重ねずに出してもよい（NEO進化の仲間） */
  optional?: boolean;
  /** 山札の上から count 枚を進化元にする（デッキ進化）。creatureOnly: クリーチャーでなければ出せずに手札に戻る。
   *  pickCreature: count 枚を表向きにしてクリーチャー1体だけに重ね、残りは墓地（Mデッキ進化） */
  deckTop?: { /** 山札ではなく超GRの上から、count 枚以上を選んで重ねる */ gr?: boolean; count: number; creatureOnly?: boolean; pickCreature?: boolean; /** 重ねる前に山札をシャッフルする */ shuffle?: boolean };
}

export interface CardDefinition {
  /** 名前に加わっている名前（alsoName。バトルゾーンでだけ def() が入れる） */
  extraNames?: string[];
  id: string;
  name: string;
  /** 読み仮名（検索用、任意） */
  reading?: string;
  imageUrl?: string;
  /** ブラウザに保存した画像のキー（IndexedDB の images テーブル） */
  imageRef?: string;
  cost: number;
  civilizations: Civilization[];
  type: CardType;
  /** 元のカードの種類名（エンジンの CardType にない種類を表示するため） */
  typeLabel?: string;
  races: string[];
  power?: number;
  text: string;
  set?: string;
  rarity?: string;
  illustrator?: string;
  keywords?: Keywords;
  abilities?: TriggeredAbility[];
  statics?: StaticAbility[];
  replacements?: ReplacementAbility[];
  /** ツインパクトの呪文側 */
  twin?: TwinSide;
  /** オリジナルカードの枠（無ければ全面絵） */
  frame?: 'standard' | 'gold' | 'image' | 'whole';
  /** 枠の上に重ねる装飾（枠とは別に選ぶ） */
  ornament?: 'thorn';
  /** frame が 'image' の時の枠の画像（data URL。絵の窓は透明） */
  frameUrl?: string;
  /** 進化元の条件（種族名 or 文明） */
  /** civilizations: いずれかの文明を持つ（「自分の水、闇、または自然いずれかのクリーチャー1体の上に置く」） */
  evolvesFrom?: { race?: string; civilization?: Civilization; civilizations?: Civilization[] };
  /** 侵略（invasion）・革命チェンジ（revolution）：攻撃中の自分のクリーチャーが filter に合えば、手札から使える */
  attackSwap?: AttackSwap;
  /** G・ゼロ：条件を満たしていればコストを支払わずに使える */
  gZero?: Condition;
  /** 条件を満たしていれば、シールドゾーンにあるこのカードは「S・トリガー」を持つ */
  shieldTriggerIf?: Condition;
  /** このカード自身の召喚コストを「〜1枚につきN」少なくする。コストは min 未満にならない */
  /** 唱える時、相手のクリーチャーを1体選び、そのコストの数少なくする（0以下にはならない） */
  foeCostCut?: boolean;
  selfCost?: { amount: number; per: Quantity; unit: number; min: number; /** 進化元のコストの合計を数える（ソウルシフト） */ perEvolveCost?: boolean; /** 進化元にするクリーチャーの数を数える（「進化元クリーチャー1体につき」） */ perEvolve?: boolean; /** perEvolve で、進化元の下にあるカードも数える（「進化元に含まれるカード1枚につき」） */ perEvolveCards?: boolean; /** 2つ目以降の数え方（「Aに1体につき3、Bに1体につき1」） */ extra?: { amount: number; per: Quantity; unit: number }[] };
  /** 条件を満たす時、このカード自身のコストを amount 少なくする（「〜があれば、このクリーチャーの召喚コストを3少なくする」） */
  condCost?: { amount: number; condition: Condition };
  /** ハイパー化：自分のクリーチャーを count 体タップして、次の自分のターンのはじめまでハイパーモードになる */
  hyper?: { count: number; excludeSelf: boolean; filter?: CardFilter };
  /** ハイパーモードの面にだけある能力の文（公式の2面目から） */
  hyperText?: string;
  /** ハイパーモードで加わる能力（hyperText を読み取ったもの） */
  hyperForm?: Pick<CardDefinition, 'keywords' | 'abilities' | 'statics' | 'replacements'>;
  /** 進化元の指定（バトルゾーンのクリーチャー1体以外の進化）。あれば evolvesFrom より優先する */
  evolveSpec?: EvolveSpec;
  /** NEO進化クリーチャーとして召喚する（重ねて召喚する）なら、召喚コストをこの数だけ少なくする */
  neoCostReduce?: number;
  /**
   * タマシード/クリーチャー：自分のその文明のクリーチャーまたはタマシードが合計 min 以上なければ、バトルゾーンにあるこのカードはクリーチャーとして扱わない（タマシードとして扱う）。
   * 「自分の自然のクリーチャーまたは自然のタマシードが合計4つ以上なければ、バトルゾーンにあるこのタマシードはクリーチャーとして扱わない」
   */
  creatureIf?: { civilization: Civilization; min: number } | { graveyard: number };
  /** NEO進化：このクリーチャーを、条件に合う自分のクリーチャーの上に重ねて召喚してもよい */
  neoEvolution?: CardFilter;
  /** 禁断の鼓動：ゲーム開始時に封印を付けてバトルゾーンに置き、封印がすべてなくなったら creature 側に裏返す（禁断解放） */
  forbidden?: ForbiddenSide;
  /** キング・セル：合体して出た時のキング・クリーチャー */
  kingForm?: ForbiddenSide['creature'];
  /** 手札以外から召喚できる（「このクリーチャーを自分の墓地から召喚してもよい」）。condition を満たす時だけ */
  summonFrom?: { zones: Array<'graveyard' | 'mana' | 'hyperspatial'>; condition?: Condition };
  /** 超魂X：これがクリーチャーの下にあれば、そのクリーチャーにも与える能力 */
  soul?: Pick<CardDefinition, 'keywords' | 'abilities' | 'statics' | 'replacements'>;
  /** 別のコストでの使い方 */
  altPlays?: AltPlay[];
  /** 手札にある間の誘発：相手のターンの終わりに、条件を満たしていれば、コストを支払わずに使ってもよい */
  handTriggers?: HandTrigger[];
  /** 手札・墓地にある間の誘発でバトルゾーンに出る（無月の門など） */
  zoneGates?: ZoneGate[];
  /** 自分のターンのはじめに、表向きで自分のシールドゾーンにあれば、コストを支払ったものとして召喚する（ギャラクシールド） */
  galaxyReturn?: boolean;
  /** サバイバー：自分の他のサバイバーすべてにも与える能力（{S} の付いた能力） */
  survivor?: Pick<CardDefinition, 'keywords' | 'abilities' | 'statics' | 'replacements' | 'altPlays' | 'galaxyReturn'>;
  /** サイキック・クリーチャー：裏面（覚醒・覚醒リンクした後のクリーチャー）と覚醒リンクの条件 */
  psychic?: PsychicSide;
  support: SupportLevel;
  /** 実物が必要な文を持つ */
  realWorld?: boolean;
}

/** サイキック・クリーチャーの裏面 */
export interface PsychicSide {
  back: ForbiddenSide['creature'] & { attackSwap?: AttackSwap };
  /** 3面のドラグハート（ウエポン→フォートレス→クリーチャー）の3面目 */
  third?: ForbiddenSide['creature'] & { attackSwap?: AttackSwap };
  /** パラレル解除のある3面の表：1面目のほかに選べる表面 */
  fronts?: ForbiddenSide['creature'][];
  /** 覚醒リンク：バトルゾーンに自分のこれらの名前のクリーチャーがあれば、このクリーチャーと裏返してリンクする */
  link?: { names: string[]; timing: 'turnStart' | 'always' };
}

export function isCreatureType(t: CardType): boolean {
  return t === 'creature' || t === 'evolution';
}

/** バトルゾーンに置かれるが、クリーチャーではないカード（フィールド・タマシード） */
export function isNonCreaturePermanent(t: CardType): boolean {
  return t === 'field' || t === 'tamaseed';
}

/** マナゾーンに置いた時の文明（ツインパクトは両面の文明を持つ） */
export function manaCivilizations(d: CardDefinition): Civilization[] {
  return d.twin ? [...new Set([...d.civilizations, ...d.twin.civilizations])] : d.civilizations;
}

/** 使うカードの面（通常面 or ツインパクトの呪文側） */
export interface PlayFace {
  name: string;
  cost: number;
  civilizations: Civilization[];
  type: CardType;
  abilities: TriggeredAbility[];
  side: 'main' | 'twin';
}

export function playFace(d: CardDefinition, side: 'main' | 'twin' = 'main'): PlayFace {
  if (side === 'twin' && d.twin) {
    return { name: d.twin.name, cost: d.twin.cost, civilizations: d.twin.civilizations, type: 'spell', abilities: d.twin.abilities ?? [], side };
  }
  return { name: d.name, cost: d.cost, civilizations: d.civilizations, type: d.type, abilities: d.abilities ?? [], side: 'main' };
}
