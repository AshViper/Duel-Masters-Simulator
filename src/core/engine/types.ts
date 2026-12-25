import type { Civilization, EffectDef, EndOfTurnLeave, Keywords, StaticAbility, ZoneName } from '../cards/types';

export type PlayerId = 0 | 1;
export const other = (p: PlayerId): PlayerId => (p === 0 ? 1 : 0);

/** 対戦中のカード個体。同名カードでも iid で個別に識別する。 */
export interface CardInstance {
  /** このターンにバトルに勝ったら、墓地から手札に戻る呪文 */
  returnOnWin?: { iid: string; turn: number }[];
  /** このゲームで持ち主が最初に出した、この名前のカード */
  firstOfName?: boolean;
  /** 「種族を1つ選ぶ」で選んだ種族 */
  chosenRace?: string;
  /** 超次元ゾーンに置いて覚えているカード */
  heldIid?: string;
  /** 零無にリンクした零龍星雲 */
  zeronLinked?: boolean;
  /** foeCostCut の呪文を唱える時に選んだ、相手のクリーチャー */
  costFoe?: string;
  olUses?: { turn: number; before: number; after: number };
  destroyOrder?: number;
  /** 唱えた呪文が、墓地のかわりに手札に戻る */
  returnSpell?: boolean;
  returnSpellToDeckTop?: boolean;
  /** バトルゾーンを離れた時にタップしていたか・下にあったカード */
  leftTapped?: boolean;
  /** 相手の呪文・バトルゾーンにある相手のクリーチャーの能力でバトルゾーンを離れた */
  leftByFoe?: boolean;
  /** 唱える時にマナゾーンでタップしたカードの枚数 */
  paidMana?: number;
  iid: string;
  cardId: string;
  owner: PlayerId;
  zone: ZoneName;
  tapped: boolean;
  /** 召喚酔い判定用：バトルゾーンに出たターン番号 */
  enteredTurn: number;
  /** このターンの印（markCreature）。値は付けたターン */
  marks?: { untapOnTap?: number; untapAfterAttack?: number; destroyAfterAttack?: number; untapOnFirstAttack?: number };
  /** 最後に墓地に置かれたターン */
  graveTurn?: number;
  /** 次の持ち主のターンのはじめに1回だけアンタップしない */
  skipUntap?: boolean;
  /** このカードがバトルゾーンにある間、アンタップしない */
  noUntapWhile?: string;
  /** 借りている能力（カードの id）と、その期限のターン番号 */
  borrowed?: { cardId: string; until: number }[];
  /** その攻撃の終わりに消える能力 */
  attackGrant?: (keyof import('../cards/types').Keywords)[];
  /** ターン終了時に消えるパワー修正 */
  powerModTurn: number;
  /** 今のバトルの終わりまでのパワー */
  battleMod?: number;
  /** バトルゾーンを離れるまで続くパワーの増減（プラチナ・ドライブ） */
  powerModLasting?: number;
  /** このターンだけ追加された種族 */
  racesTurn?: string[];
  /** このターンだけ追加する文明 */
  civsTurn?: Civilization[];
  /** バトルゾーンを離れるまで続く能力 */
  keywordsLasting?: Keywords;
  /** ターン終了時に消えるキーワード能力 */
  keywordsTurn?: Keywords;
  /** 進化クリーチャーの下にあるカード */
  under: string[];
  /** 出ることで起こる能力をすべて無視して出る（出た時に消える） */
  silentEntry?: boolean;
  /** 自身の「出た時」の能力はトリガーしない */
  muteOwnEntry?: boolean;
  /** この発生源がバトルゾーンにある間アンタップしない */
  heldBy?: string;
  /** heldBy のカードがタップしている間だけ */
  heldWhileTapped?: boolean;
  /** lockPair：このカードと組の相手がバトルゾーンにある間、攻撃もブロックもできない */
  lockPartners?: string[];
  /** このターン、アンタップ状態でも except 以外の相手から攻撃される */
  attackOpen?: { turn: number; except: string };
  /** このターン「S・トリガー」を得ている */
  breakTrigger?: number;
  /** シールドが表向きかどうか（公開情報） */
  faceUp: boolean;
  /** 山札に横向きに刺したカード（《Q.Q.QX.》。山札を離れたら消える） */
  sideways?: boolean;
  /** このカードが「EXライフ」で置かれたシールド */
  exShield?: boolean;
  /** キング・セルが合体してキング・クリーチャーになっている */
  king?: boolean;
  /** 超次元ゾーンに置き換えられた。次の持ち主のターンのはじめに出す */
  returnFromHyper?: boolean;
  /** このターン、攻撃の前にドローしたターン番号（ビビッドロー） */
  vividTurn?: number;
  /** 次に使う時、{xB}能力を使ってもよい */
  superBack?: boolean;
  /** このクリーチャーになっている別のカード（player の次のターンのはじめまで） */
  becomes?: { cardId: string; player: PlayerId; thisTurn?: boolean };
  /** シールドをブレイクしたターン */
  brokeShieldTurn?: number;
  /** EXライフで置いたシールド */
  exLifeShield?: string;
  /** エクストラEXライフで置いたシールド（2つ目以降） */
  exLifeShields?: string[];
  /** ハイパーモード中（次の持ち主のターンのはじめまで） */
  hyper?: boolean;
  /** 次の player のターンのはじめまで有効なキーワード能力 */
  keywordsUntil?: { keywords: Keywords; player: PlayerId };
  /** 「ゲーム中で一度」の能力を使った */
  usedOnce?: boolean;
  /** 無月の門で選んでいる途中の素材（step: 何番目の選択か） */
  gateProgress?: { step: number; picks: string[] };
  /** 次の player のターンのはじめまでのパワー修正 */
  powerModUntil?: Partial<Record<PlayerId, number>>;
  /** このカードに付いている封印（seal ゾーンのカード。最後が一番上） */
  seals?: string[];
  /** 禁断の鼓動がクリーチャー側に裏返った（禁断解放した）／サイキック・クリーチャーが裏返った（覚醒リンク） */
  flipped?: boolean;
  /** 3面のドラグハートが3面目になっている（flipped も true） */
  third?: boolean;
  /** psychic.fronts のうち何番目の表面か（1から。なければ1面目） */
  front?: number;
  /** 禁断解放した（クリーチャーになった）禁断のカードがバトルゾーンを離れた（「バトルゾーン以外にあれば負ける」はこの時だけ。鼓動のまま離れても負けない） */
  forbiddenLeft?: boolean;
  /** 直前にバトルゾーンを離れた時、禁断クリーチャーの面だった */
  leftAsForbidden?: boolean;
  /** 最終禁断フィールドの四隅の封印（隅ごと。外れた隅は null） */
  cornerSeals?: (string | null)[];
  /** 禁断爆発したクリーチャーの禁断コアの残り枚数 */
  forbiddenCores?: number;
  /** 最後に攻撃したターン（「そのターンこのクリーチャーが攻撃していたら」） */
  attackedTurn?: number;
  /** このターン番号の間、攻撃による能力が2度トリガーする */
  doubleAttackTurn?: number;
  /** 召喚する時にタップしたマナのカードの種族（フォートE） */
  paidRaces?: string[];
  /** 召喚でタップしたカード */
  paidCards?: string[];
  /** バトルゾーンを離れる直前に下にあったカードのコスト */
  underCosts?: number[];
  /** バトルゾーンを離れる直前に進化クリーチャーだった */
  leftEvolved?: boolean;
  /** 直前にマナゾーンから墓地に置かれた */
  buriedFromMana?: boolean;
  /** 今の攻撃でブレイクしたシールドの数（攻撃を始めると0に戻す） */
  brokeThisAttack?: number;
  /** 進化ではないクリーチャーの上に置いて（進化して）出た */
  evolvedOnNonEvolution?: boolean;
  /** Dスイッチを使った（D2フィールドを上下逆さまにした） */
  dSwitched?: boolean;
  /** このカード（ドラグハート・ウエポン）を装備しているクリーチャー */
  equippedTo?: string;
  /** コストを支払わずに出た（「そのクリーチャーがコストを支払わずに出ていたら」） */
  enteredFree?: boolean;
  /** 表向きで手札に加わり「S・トリガー」を使えない */
  sTriggerLocked?: boolean;
  enteredByInvasionZero?: boolean;
  /** 召喚で出た（「召喚以外の方法で出た時」） */
  enteredBySummon?: boolean;
  /** シールド・フォースで選んだシールド */
  shieldForce?: string;
  /** 出た時に選んだクリーチャーの名前（chooseName） */
  chosenName?: string;
  /** このカードになっている（《秘王邪伏 メモッタ》がシールド化したクリーチャーの cardId） */
  copyOf?: string;
  /** 出る時にシールド化したシールド */
  copyShield?: string;
  /** バトルゾーンを離れた時に下にあったカード（「下にあったカード」） */
  formerUnder?: string[];
  /** バトルゾーンを離れた時に付いていたオーラ */
  formerAuras?: string[];
  /** バトルゾーンを離れた時にクロスされていたクロスギア */
  formerGears?: string[];
  /** オーラがバトルゾーンを離れた時に付いていたクリーチャー */
  formerHost?: string;
  /** 破壊されたターン */
  destroyedTurn?: number;
  /** 相手の呪文でパワーを減らされたターン */
  foeSpellWeakened?: number;
  /** その減少で0以下になって破壊される */
  zeroedByFoeSpell?: boolean;
  /** このターンに破壊された時、持ち主が引く枚数 */
  drawWhenDestroyed?: { turn: number; player: PlayerId; draw: number };
  /** G・リンクしているゴッド（このカードが1体のクリーチャーの代表。ここに入ったカードはバトルゾーンの一覧に入らない） */
  godLinks?: string[];
  /** バトルゾーンに出る前にあったゾーン（「手札以外から出た時」「墓地から出した時」） */
  enteredFrom?: ZoneName;
  /** 「革命チェンジ」で出た */
  enteredByRevolution?: boolean;
  /** この別の使い方（AltPlay.name）で出た */
  enteredByAlt?: string;
  /** このターン（turn）の終わりにバトルゾーンを離れる（B・A・D・J・O・E・アビスラッシュ） */
  leaveAtTurnEnd?: { turn: number; how: EndOfTurnLeave };
  /** 覚醒リンクでこのクリーチャーとリンクしているサイキック・セル（バトルゾーンの一覧には入らない） */
  links?: string[];
}

export interface PlayerState {
  /** このゲーム中にバトルゾーンに出したカードの名前 */
  enteredNames?: string[];
  /** このターン番号の間、タマシードがクリーチャーになっている */
  tamaseedCreatureTurn?: number;
  /** このターン番号の間、このプレイヤーのクリーチャーのパワーを0にする */
  powerZeroTurn?: number;
  ownDestroyedThisTurn?: number;
  id: PlayerId;
  name: string;
  isCpu: boolean;
  /** 誘発した能力を1つずつ確認しながら解決する（「残りはまとめて」を選ぶと false に戻る） */
  stepTriggers?: boolean;
  zones: Record<ZoneName, string[]>;
  chargedThisTurn: boolean;
  /** このターン、次に召喚するクリーチャーのコスト軽減（召喚したら消える） */
  /** このターン、次に使うカードの軽減（重ねがけする。使ったら消える） */
  useDiscounts?: { amount: number; min: number; civ?: import('../cards/types').Civilization; altName?: string; spellOnly?: boolean; turn: number }[];
  nextSummonDiscount?: { amount: number; min: number; filter?: import('../cards/types').CardFilter; grant?: Partial<import('../cards/types').Keywords>; then?: import('../cards/types').EffectDef[]; turn: number };
  /** 残りの追加ターン数 */
  /** とばすターンの残り */
  skipTurns?: number;
  extraTurns: number;
  /** ゲーム中に一度だけ使える能力のうち、もう使ったものの名前（「終極宣言」） */
  usedOnceNames?: string[];
  /** このターンに引いたカードの枚数 */
  drawnThisTurn?: number;
  /** このターンにマナゾーンに置いた枚数 */
  manaPutThisTurn?: number;
  /** このターンに捨てた手札の枚数 */
  discardedThisTurn?: number;
  /** このターンに唱えた呪文の数 */
  spellsThisTurn?: number;
  /** このターンに出したクリーチャーの数 */
  creaturesThisTurn?: number;
  /** このターンにバトルゾーンに出したクリーチャーの名前 */
  enteredNamesThisTurn?: string[];
  /** 次の自分のターンのはじめに支払うマナ（逆転撃。支払えなければ負ける） */
  debts?: { amount: number; source: string }[];
  /** このターンに召喚したクリーチャーの数 */
  summonsThisTurn?: number;
  /** このターンに使ったカード（「各ターン、1体目の」の判定用） */
  playedThisTurn?: string[];
  /** このターンに、このプレイヤーのクリーチャーがコストを支払わずに出た数 */
  freeEntriesThisTurn?: number;
  /** このターンに、このプレイヤーのクリーチャーがバトルゾーンを離れた数 */
  leftBattleThisTurn?: number;
  /** このターンにマナゾーンのカードをタップせずに唱えた呪文の数 */
  freeSpellsThisTurn?: number;
  /** このターンに、このプレイヤーのクリーチャーが攻撃した回数 */
  attacksThisTurn?: number;
  /** このターンに、このプレイヤーのクリーチャーがブロックした回数（ガードマンは数えない） */
  blocksThisTurn?: number;
  /** このターンに、このプレイヤーのクリーチャーがバトルに勝った回数 */
  battleWinsThisTurn?: number;
  /** このターンにブレイクされたこのプレイヤーのシールドの数 */
  shieldsBrokenThisTurn?: number;
  /** このターン以降の自分のターンの終わりにゲームに負ける（値は指定したターン） */
  loseAtOwnTurnEnd?: number;
  /** このターンにシールドゾーンを離れたカードの枚数 */
  shieldsLeftThisTurn?: number;
  /** このターンにシールドゾーンに置かれたカードの枚数 */
  shieldsAddedThisTurn?: number;
  /** 直前の自分のターンにシールドゾーンに置かれた枚数 */
  shieldsAddedLastOwnTurn?: number;
  /** このターンに墓地に置かれたカードの数 */
  gravePutThisTurn?: number;
  shieldBuriedThisTurn?: string[];
  /** いま（直近）の自分のターンの番号と、その前の自分のターンの番号 */
  ownTurn?: number;
  prevOwnTurn?: number;
  /** このターンに使った「ダイナモ」の回数 */
  dynamoUsedThisTurn?: number;
  /** このターンに超次元ゾーンから出たカードの数 */
  fromHyperThisTurn?: number;
}

export type Phase = 'start' | 'draw' | 'charge' | 'main' | 'attack' | 'end';

export const PHASE_LABEL: Record<Phase, string> = {
  start: 'ターン開始',
  draw: 'ドロー',
  charge: 'マナチャージ',
  main: 'メイン',
  attack: '攻撃',
  end: 'ターン終了',
};

/** プレイヤーが操作するフェイズ（それ以外は自動で進む） */
export const INTERACTIVE_PHASES: Phase[] = ['charge', 'main', 'attack'];

export interface GameConfig {
  /** ターン進行の順序。能力やフォーマットで差し替えられるようハードコードしない */
  phaseOrder: Phase[];
  initialShields: number;
  initialHand: number;
  /** 先攻1ターン目のドローを行うか */
  firstPlayerDrawsOnFirstTurn: boolean;
}

export const DEFAULT_CONFIG: GameConfig = {
  phaseOrder: ['start', 'draw', 'charge', 'main', 'attack', 'end'],
  initialShields: 5,
  initialHand: 5,
  firstPlayerDrawsOnFirstTurn: false,
};

/** ゲーム内イベント。誘発能力の検出やログ・UI演出に使う */
export type GameEvent =
  | { type: 'TURN_STARTED'; player: PlayerId; turn: number }
  | { type: 'TURN_ENDED'; player: PlayerId; turn: number }
  | { type: 'PHASE_CHANGED'; phase: Phase }
  | { type: 'CARD_DRAWN'; player: PlayerId; iid: string }
  | { type: 'MANA_CHARGED'; player: PlayerId; iid: string }
  | { type: 'CARD_PLAYED'; player: PlayerId; iid: string; /** 使った元のゾーン（省略時はいまのゾーン） */ from?: ZoneName }
  /** 画面にカットインを出す見せ場（S・トリガー・G・ストライク・革命チェンジ・侵略・ニンジャ・ストライクなど）。処理には使わない */
  | { type: 'CUT_IN'; player: PlayerId; iid: string; label: string }
  /** 山札の上から表向きにしたカードを見せる（条件に合うものをすべて取る効果は選ぶ画面が出ないため）。picked: 取ったカード、toLabel: その行き先（「手札へ」など）。処理には使わない */
  | { type: 'CARDS_REVEALED'; player: PlayerId; source: string; iids: string[]; picked: string[]; toLabel: string }
  /** バトルゾーンに出た（召喚・効果で出した両方） */
  | { type: 'CREATURE_SUMMONED'; player: PlayerId; iid: string; summoned?: boolean }
  /** from: 唱えた時にカードがあったゾーン（手札・墓地・シールドなど。わからなければ省略） */
  | { type: 'SPELL_CAST'; player: PlayerId; iid: string; from?: ZoneName; side?: 'main' | 'twin'; /** マナゾーンのカードをタップせずに唱えた */ free?: boolean }
  | { type: 'CREATURE_DESTROYED'; player: PlayerId; iid: string; by?: string; /** 効果で破壊した時、その効果の発生源 */ effectSource?: string }
  | { type: 'CREATURE_LEFT'; player: PlayerId; iid: string; to: ZoneName; byFoe?: boolean }
  | { type: 'ATTACK_DECLARED'; player: PlayerId; attacker: string; target: AttackTarget }
  | { type: 'BLOCKED'; blocker: string; attacker: string }
  /** バトルゾーンのクリーチャーがタップした（攻撃・効果） */
  | { type: 'CREATURE_TAPPED'; iid: string; byFoe?: boolean }
  /** バトルゾーンのクリーチャーが相手の能力で選ばれた（by: 選んだ能力の持ち主） */
  | { type: 'CARD_TARGETED'; iid: string; by: PlayerId }
  | { type: 'BATTLE_WON'; winner: string; loser: string; blocked?: boolean }
  /** ガチンコ・ジャッジ（player がした側。mine/theirs: めくったカード、山札が無ければ null。value: 比べたコスト・パワー） */
  | { type: 'GACHINKO_JUDGE'; player: PlayerId; power?: boolean; mine: string | null; theirs: string | null; myValue: number; theirValue: number; win: boolean }
  | { type: 'SHIELD_BROKEN'; player: PlayerId; iid: string }
  /** クリーチャー iid がシールドをブレイクした（1回のブレイクで1度。player はそのクリーチャーの持ち主） */
  | { type: 'BROKE_SHIELDS'; player: PlayerId; iid: string; count: number }
  /** カードがシールドゾーンに置かれた（player: そのシールドゾーンの持ち主） */
  | { type: 'SHIELD_ADDED'; player: PlayerId; iid: string }
  /** 手札を捨てた（効果で手札から墓地へ） */
  /** by: 捨てさせた効果を使ったプレイヤーとそのカード（効果で捨てた時） */
  | { type: 'CARD_DISCARDED'; player: PlayerId; iid: string; by?: { player: PlayerId; source: string } }
  | { type: 'CARD_MOVED'; iid: string; from: ZoneName; to: ZoneName; /** 表向きのままシールドゾーンを離れた */ wasFaceUp?: boolean }
  /** カードがシールドゾーンを離れた（player: そのシールドゾーンの持ち主） */
  | { type: 'SHIELD_LEFT'; player: PlayerId; iid: string }
  /** クリーチャー（iid）の下にあったカード（card）が、その下を離れた */
  | { type: 'UNDER_LEFT'; iid: string; card: string }
  | { type: 'GAME_OVER'; winner: PlayerId | null; reason: string };

export type AttackTarget = { kind: 'player' } | { kind: 'creature'; iid: string };

/** バトルゾーンを離れる理由 */
export type LeaveCause = 'destroy' | 'effect';

/** 効果処理キューのタスク。ここに積まれたものを順に解決し、入力待ちで中断・再開する */
/** 誘発した能力1つ分の処理 */
export interface TriggerGroup {
  controller: PlayerId;
  source: string;
  tasks: Task[];
  /** 「各ターンに1度」の能力の名前（同時に起きた分をまとめる） */
  onceKey?: string;
}

export type Task =
  | { kind: 'effect'; controller: PlayerId; source: string; effect: EffectDef; /** discardShield を使うかもう聞いた */ shieldAsked?: boolean }
  /** 《消王ケシカス》：source を破壊して、subject（出た相手のクリーチャー）の誘発した能力 groups をトリガーさせないか聞く。使わなければ groups は解決を待つ */
  | { kind: 'denyTriggers'; player: PlayerId; source: string; subject: string; groups: TriggerGroup[] }
  /** 任意効果の実行確認（承認されたら effects をキュー先頭に積む） */
  | { kind: 'confirmOptional'; controller: PlayerId; source: string; effects: EffectDef[]; otherwise?: EffectDef[]; /** 使った時に出すカットインの文字 */ cutIn?: string }
  | { kind: 'blockStep'; attacker: string; defender: PlayerId }
  | { kind: 'attackResolve'; attacker: string }
  | { kind: 'directAttack'; attacker: string; player: PlayerId }
  /** byAttack: 攻撃によるブレイク（効果のブレイクではない） */
  | { kind: 'breakShields'; swapAsked?: boolean; peeked?: boolean; addShieldAsked?: boolean; /** 墓地に置くか聞いた後 */ burnAsked?: boolean; /** 手札に加えるかわりに墓地に置くシールド */ toGrave?: string[]; preBreak?: boolean; triedMarked?: boolean; breaker: PlayerId; source: string; defender: PlayerId; count: number; byAttack?: boolean; split?: boolean; chosen?: string[]; saverAsked?: boolean; keeperAsked?: boolean; upTo?: boolean; castleAsked?: boolean; castlesAsked?: string[]; openAsked?: boolean; tapAsked?: boolean; discardAsked?: boolean; /** このシールド以外 */ exclude?: string; /** どのシールドかは持ち主が選ぶ */ ownerPicks?: boolean }
  /** 「各ブレイクの前に」の能力を誘発させる */
  | { kind: 'beforeBreak'; source: string; defender: PlayerId }
  | { kind: 'shieldTrigger'; player: PlayerId; iid: string; /** そのシールドをブレイクしたクリーチャー */ by?: string }
  /** ブレイクされたシールドのS・トリガーが2枚以上ある時、使う順番をそのプレイヤーが選ぶ（1枚選ぶごとに使うかを聞く） */
  | { kind: 'orderShieldTriggers'; player: PlayerId; iids: string[]; by?: string }
  /** subChecked: 「かわりにこのクリーチャーにバトルさせてもよい」をもう確かめた */
  | { kind: 'battle'; manaAsked?: boolean; /** 身代わりを聞いた後 */ proxied?: boolean; /** onOwnBattle を誘発した */ announced?: boolean; attacker: string; defender: string; subChecked?: boolean; /** battleBecomeTop を行った */ becameTop?: boolean; /** sacrificeToWin を聞いた発生源と、勝つと決まったクリーチャー */ winAsked?: string[]; forceWin?: string }
  | { kind: 'battleWon'; winner: string; loser: string; /** 勝った側と負けた側のパワーの差 */ margin?: number; /** 勝ったのがブロックしたクリーチャー */ blocked?: boolean }
  /** after: 唱えた後、墓地のかわりに置く場所 */
  /** paid: マナゾーンのカードをタップして唱えた */
  /** from: 唱える前にカードがあったゾーン（「自分の手札から呪文を唱えた時」「自分の墓地から呪文を唱えた時」） */
  | { kind: 'castSpell'; byAlt?: string; player: PlayerId; iid: string; side: 'main' | 'twin'; after?: 'deckBottom' | 'hand' | 'hyperspatial' | 'mana' | 'shield'; paid?: boolean; from?: ZoneName; counterAsked?: boolean; /** 「呪文の効果が実行される時」を聞いたクリーチャー */ meteorAsked?: string[]; eaterAsked?: boolean; guardAsked?: boolean }
  /** summoned: 召喚で出る（効果で「出す」のではない） */
  /** godLinkTo: G・リンクするゴッド（'' はリンクしない。未定なら出る前に選ぶ） */
  | { kind: 'enterBattle'; /** 両面カードを裏面で出す */ asBack?: boolean; godLinkTo?: string; player: PlayerId; iid: string; evolveFrom?: string[]; evolveDeck?: { gr?: boolean; count: number; creatureOnly?: boolean; pickCreature?: boolean; shuffle?: boolean }; evolveOn?: string; tapped?: boolean; replaceAttacker?: boolean; summoned?: boolean; paid?: boolean; byAlt?: string; byRevolution?: boolean; byInvasionZero?: boolean; insteadAsked?: boolean; equipTo?: string; auraGrAsked?: boolean; endOfTurn?: EndOfTurnLeave; grant?: { keywords: Keywords; untilNextTurn?: boolean; by: PlayerId } }
  /** 呪文を解決し終えたら墓地へ */
  | { kind: 'spellToGrave'; iid: string; side?: 'main' | 'twin'; after?: 'deckBottom' | 'hand' | 'hyperspatial' | 'mana' | 'shield'; from?: ZoneName }
  | { kind: 'hyperize'; player: PlayerId; iid: string }
  /** リンク解除：表に戻ったセルのうち1枚を選んで超次元ゾーンに戻す */
  | { kind: 'linkRelease'; player: PlayerId; name: string; cells: string[]; destroyed: boolean }
  /** コマンドが出た時、その持ち主は同じ文明を持つ自身のカードから封印を1つ墓地に置く */
  | { kind: 'commandUnseal'; player: PlayerId; command: string; summoned?: boolean; /** 封印を外すカード（選んだ後） */ pick?: string }
  /** 攻撃の終わり */
  | { kind: 'attackEnd'; attacker: string; broke?: boolean }
  /** 侵略・革命チェンジを使うか聞く */
  | { kind: 'attackSwap'; player: PlayerId; ordered?: boolean }
  /** 侵略・革命チェンジなどと「攻撃する時」の能力が同時にある時、どちらを先にするかターンプレイヤーが選ぶ */
  | { kind: 'attackSwapOrder'; player: PlayerId }
  /** 解決を待っている誘発能力のうち、player のものを1つ選んで解決を始める（2つ以上あれば順番を選ぶ） */
  | { kind: 'pickTrigger'; player: PlayerId }
  | { kind: 'stepTrigger'; player: PlayerId; source: string; label: string; /** 連鎖が長く続いた時の確認（続ける／引き分けにする） */ chain?: boolean }
  /** 能力（呪文）1つの解決の終わりの印。これがキューにある間は、新しく誘発した能力は解決を待つ */
  | { kind: 'abilityEnd' }
  /** キリフダッシュを使うか聞く（攻撃の終わり、その攻撃でシールドをブレイクしていた時） */
  /** timing: 聞くタイミング（省略時はキリフダッシュ。ownAttack は D・D・D） */
  | { kind: 'kirifudash'; player: PlayerId; timing?: 'ownAttack' }
  /** バトルゾーンから離れる（置換効果をここで適用） */
  /** chosen: 置換効果が2つ以上ある時に、離れるカードの持ち主が選んだもの（'ex' は EXライフ） */
  /** confirmed: 使うと答えた任意の置換効果（続けて対象を選ぶ時に、もう一度聞かない） */
  /** shieldTop: 表向きにして持ち主のシールド1つの上に置く（to は 'shield'） */
  /** by: 破壊したクリーチャー（バトルの相手・破壊する能力の持ち主） */
  /** deckPos・sideways: 山札の上から何枚目の位置に置くか・横向きに刺すか（to は 'deck'） */
  | { kind: 'leave'; payPicks?: string[]; effectSource?: string; spareAsked?: boolean; /** 「かわりにマナに置くか」を聞いた */ foeManaAsked?: boolean; by?: string; /** 効果で離れる時、その効果を使ったプレイヤー */ byPlayer?: PlayerId; tapped?: boolean; faceDown?: boolean; faceUp?: boolean; shieldTop?: boolean; /** これらのうちシールドゾーンにあるカードの上に重ねる（なければ新しいシールド） */ pile?: string[]; iid: string; to: ZoneName; cause: LeaveCause; toTop?: boolean; replaced?: string[]; confirmed?: string; chosen?: string; deckPos?: number; sideways?: boolean; /** バトルの結果で破壊される */ inBattle?: boolean; /** 身代わり能力で破壊される */ substitute?: boolean }
  /** 自動フェイズを進める（開始時誘発などを解決してから次へ） */
  | { kind: 'phase'; phase: Phase }
  /** ターン終了時の後片付けと手番の交代（追加ターンを含む） */
  | { kind: 'costPick'; player: PlayerId; iid: string; side: 'main' | 'twin'; manaIids?: string[] }
  /** 「かわりにバトルゾーンに出す」が行えなかった時は、マナゾーンに置く */
  | { kind: 'elseMana'; iid: string }
  | { kind: 'turnSwitch' };

/** プレイヤーの入力待ち */
export type Pending =
  | {
      kind: 'selectCards';
      player: PlayerId;
      prompt: string;
      candidates: string[];
      min: number;
      max: number;
      /** 対象にとって不利な効果か（CPU の選び方に使う） */
      harmful?: boolean;
      /** 効果の発生源（判断パネルに表示する） */
      source?: string;
      /** 選ぶ本人に中身を見せる非公開のカード（山札・相手が選ぶ自分のシールドなど） */
      reveal?: boolean;
      /** 選んだ順に意味がある（画面で選んだ順の番号を出す） */
      ordered?: boolean;
    }
  /** side: 'twin' は発生源のツインパクトの呪文側について聞いている（判断パネルで呪文側を見せる） */
  | { kind: 'confirm'; player: PlayerId; prompt: string; /** 自分が損をする使い方（CPU は使わない） */ avoid?: boolean; source?: string; side?: 'twin' }
  | { kind: 'chooseMode'; player: PlayerId; prompt: string; options: string[]; source?: string }
  | { kind: 'block'; player: PlayerId; attacker: string; blockers: string[] }
  /** 自動処理できない能力。プレイヤーが手動で処理して「処理完了」を押すまで止まる */
  | { kind: 'manualStep'; player: PlayerId; prompt: string; text: string; source?: string };

export interface LogEntry {
  turn: number;
  player: PlayerId | null;
  text: string;
  manual?: boolean;
}

export interface CombatState {
  /** この攻撃中に「ニンジャ・ストライク」の仲間を使ったプレイヤー */
  ninjaUsed?: PlayerId[];
  /** 侵略・革命チェンジなどを先に使っている間は、待っている「攻撃する時」の能力を解決しない */
  swapFirst?: boolean;
  /** この攻撃で、侵略・革命チェンジなどに使おうとしたカード */
  swapTried?: string[];
  /** この攻撃中にすでに革命チェンジを使った（1回の攻撃につき1回まで） */
  revolutionUsed?: boolean;
  /** この攻撃中に使った「〜を使っていなければ」の能力（「プレイヤー:能力名」） */
  usedKeys?: string[];
  attacker: string;
  attackingPlayer: PlayerId;
  target: AttackTarget;
  /** ブロックしたクリーチャー */
  blocker?: string;
  /** プレイヤーへの攻撃がブロックされた */
  playerBlocked?: boolean;
  /** ブロックしてもバトルをしない（skipBattle） */
  noBattle?: boolean;
  /** 必ずこのクリーチャーがブロックする */
  forcedBlocker?: string;
  /** forcedBlocker のほかにはブロックされない */
  onlyForced?: boolean;
  /** S級侵略：攻撃する時に墓地・マナゾーン・バトルゾーンにあったS級侵略のカード */
  sClassEligible?: string[];
}

/** ターン終了まで有効な常在効果 */
export interface TurnStatic {
  controller: PlayerId;
  source: string;
  static: StaticAbility;
  /** 次のこのプレイヤーのターンのはじめまで有効（省略時はターン終了まで） */
  untilNextTurnOf?: PlayerId;
  /** このプレイヤーのターンの間だけ有効（「次の相手のターン中」） */
  onlyDuringTurnOf?: PlayerId;
  /** 次のこのプレイヤーのターンの終わりまで有効（fromTurn: 効果を使ったターン） */
  untilTurnEndOf?: PlayerId;
  fromTurn?: number;
  /** 残りのゲーム中ずっと有効 */
  forGame?: boolean;
}

export interface GameState {
  /** ループ証明の記録中・承認待ち */
  loop?: LoopState;
  /** 手動処理の能力の途中で手動移動をした時、再び入力待ちに戻る（ログの「要手動処理」を重ねて出さない） */
  /** 攻撃の後に出す手札のカード（「攻撃の後、このクリーチャーをバトルゾーンに出してもよい」） */
  /** 進化クリーチャーを使う時に選んだ進化元の数（「進化元1体につきコストを少なくする」の計算に使う。使う処理の間だけ入る） */
  evolveCountHint?: number;
  /** 召喚する進化元のコストの合計（ソウルシフト） */
  evolveCostHint?: number;
  evolveBaseHint?: string[];
  /** 「次に出る自分のクリーチャーの能力は2度トリガーする」を持つプレイヤー */
  doubleNextEnter?: PlayerId[];
  afterAttackPlays?: { player: PlayerId; iid: string }[];
  manualResume?: boolean;
  config: GameConfig;
  rngState: number;
  nextIid: number;
  turn: number;
  activePlayer: PlayerId;
  firstPlayer: PlayerId;
  phase: Phase;
  players: [PlayerState, PlayerState];
  cards: Record<string, CardInstance>;
  queue: Task[];
  /** 誘発して、解決を待っている能力（ターンプレイヤーのものから、1つずつキューに移して解決する） */
  waiting?: TriggerGroup[];
  /** 処理が終わるまでに続けて解決した誘発の数（連鎖が長いと1つずつ確認する） */
  chained?: number;
  pending: Pending | null;
  combat: CombatState | null;
  /** このターンに破壊されたエレメントの数 */
  destroyedCount?: number;
  turnStatics: TurnStatic[];
  /** このターンの終わりに行う効果（「このターンの終わりに、〜」） */
  /** nextStart: turn より後の、player のターンのはじめに行う */
  delayed?: { player: PlayerId; source: string; turn: number; effects: EffectDef[]; nextStart?: boolean; /** nextStart：このプレイヤーのターンのはじめに（既定は player） */ turnOf?: PlayerId }[];
  /** このターンに使った「各ターンに1度」の能力（カードID:能力の番号） */
  usedThisTurn?: string[];
  /** 捨てるかわりに出せるので手札に残しているカード（効果の処理が終わると聞く） */
  discardHold?: { player: PlayerId; iids: string[]; maxCost: number; by?: { player: PlayerId; source: string } };
  /** ゲーム中に1度だけ選べる選択肢の記録 */
  usedThisGame?: string[];
  /** マナの数字が0になっているプレイヤー（until のプレイヤーのターンのはじめまで） */
  manaZero?: { player: PlayerId; until: PlayerId }[];
  /** このターンのはじめにアンタップしたクリーチャー */
  untappedAtStart?: string[];
  /** このターンの番号なら「離れない」効果を無視する */
  ignoreStayTurn?: number;
  untappedThisTurn?: string[];
  /** 直前の「その中から選ぶ」効果で、1枚以上選んだか（「こうして実行しなければ」の判定用） */
  lastDid?: boolean;
  /** 効果で選んだ数字（「数字を1つ選ぶ」） */
  chosenNumber?: number;
  /** いまのターンが追加ターン */
  inExtraTurn?: boolean;
  /** 効果で直前に選んだ（動かした）カード（「それ」「その捨てたカード」で指す） */
  lastChosen?: string[];
  /** 直前のバトルの結果で負けたクリーチャー */
  lastBattleLosers?: string[];
  log: LogEntry[];
  winner: PlayerId | null;
  gameOverReason: string | null;
  /** 直近の action で発生したイベント（UI演出用） */
  lastEvents: GameEvent[];
}

export type Action =
  | { type: 'NEXT_PHASE'; player: PlayerId }
  | { type: 'END_TURN'; player: PlayerId }
  | { type: 'CHARGE_MANA'; player: PlayerId; iid: string }
  /** sacrifice：ササゲールで破壊する／ハイパーエナジーでタップする自分のクリーチャー（コストを少なくする） */
  /** alt: 別のコストでの使い方（カード定義の altPlays の番号）。フシギバースは sacrifice[0] がマナゾーンに置くクリーチャー */
  /** evolveFrom: 進化元にするカード（マナ進化・墓地進化・進化V/GV など、バトルゾーンの1体以外を進化元にする時） */
  | { type: 'PLAY_CARD'; player: PlayerId; iid: string; evolveFrom?: string[]; evolveOn?: string; manaIids?: string[]; side?: 'main' | 'twin'; sacrifice?: string[]; alt?: number }
  | { type: 'ATTACK'; player: PlayerId; attacker: string; target: AttackTarget }
  | { type: 'RESPOND'; player: PlayerId; selected?: string[]; accept?: boolean }
  /** 手動処理：任意のカードを任意のゾーンへ移動 */
  /** 手動移動。raw なら能力を誘発させずに置き直す（間違いの修正用）。ふだんはルールどおり「出す」「破壊する」「捨てる」などとして扱い、能力が誘発する */
  | { type: 'MANUAL_MOVE'; player: PlayerId; iid: string; to: ZoneName; toTop?: boolean; raw?: boolean }
  | { type: 'MANUAL_TAP'; player: PlayerId; iid: string; tapped: boolean }
  | { type: 'MANUAL_DRAW'; player: PlayerId; target: PlayerId }
  | { type: 'MANUAL_SHUFFLE'; player: PlayerId; target: PlayerId }
  | { type: 'MANUAL_POWER'; player: PlayerId; iid: string; amount: number }
  | { type: 'MANUAL_LOG'; player: PlayerId; text: string }
  /** 処理中の能力の残りの効果をやめる（判断パネルの「効果の使用をやめる」） */
  | { type: 'CANCEL_EFFECT'; player: PlayerId }
  | { type: 'CONCEDE'; player: PlayerId }
  /** ハイパー化する（タップするクリーチャーは判断パネルで選ぶ） */
  | { type: 'HYPERIZE'; player: PlayerId; iid: string }
  /** クロスギアを、コストを支払って自分のクリーチャーにクロスする（付け替える） */
  | { type: 'CROSS'; player: PlayerId; iid: string; target: string; manaIids?: string[] }
  /** 「攻撃するかわりに、タップして次の能力を使ってもよい」：このクリーチャー（またはクロスしたクロスギア）の能力を使う */
  | { type: 'TAP_ABILITY'; player: PlayerId; iid: string; /** 能力を使わせるカード（省略：自分かクロスギアの能力。なければ使わせてくれる最初のカード） */ via?: string }
  /** ループ証明（loop.ts）：記録開始 → 1周分を操作 → 証明 → 相手の承認 → 勝敗がつくまでくり返す */
  | { type: 'LOOP_START'; player: PlayerId }
  | { type: 'LOOP_PROVE'; player: PlayerId }
  | { type: 'LOOP_ANSWER'; player: PlayerId; accept: boolean }
  | { type: 'LOOP_CANCEL'; player: PlayerId };

export interface LoopStep {
  action: Action;
  refs: Record<string, { cardId: string; owner: PlayerId; zone: ZoneName; tapped: boolean }>;
}

export interface LoopState {
  player: PlayerId;
  /** 記録を始めた時の枚数 */
  base: Record<string, number>;
  steps: LoopStep[];
  proposal?: { delta: string[] };
}
