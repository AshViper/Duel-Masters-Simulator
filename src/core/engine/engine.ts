// ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、
// 内部では効果処理キュー（state.queue）を順に解決し、プレイヤー入力が必要になったら
// state.pending を立てて中断する。RESPOND アクションで再開する。
// 自動フェイズ（開始・ドロー・終了）もキューのタスクとして進めるので、
// 「ターンのはじめに」などの誘発能力が次のフェイズより先に解決される。
import { applyLoop } from './loop';
import type { CardRegistry } from '../cards/registry';
import { asMove, MOVE_DEST, type MoveEffect } from '../cards/effects';
import {
  type AltPlay,
  type HandTrigger,
  type Condition,
  type CardFilter,
  type Civilization,
  type ZoneGate,
  type CardDefinition,
  CIV_LABEL,
  isCreatureType,
  isNonCreaturePermanent,
  manaCivilizations,
  playFace,
  ZONE_LABEL,
  type EffectDef,
  type ReplacementAbility,
  type TargetSpec,
  type TriggeredAbility,
  type StaticAbility,
  type ZoneName,
} from '../cards/types';
import {
  attackTargets,
  blockersFor,
  cannotLeaveNow,
  castleShields,
  isCastleDef,
  isFortified,
  canTapAbility,
  tapAbilitySources,
  godLinkKinds,
  handProtected,
  altPlaysOf,
  graveManaLocked,
  oncePerTurnCostMods,
  gearsOn,
  cannotLose,
  forcedAttackers,
  breakerCount,
  choosePayment,
  def,
  effectiveCost,
  evalCondition,
  countQuantity,
  cuteness,
  entryBlocked,
  canCross,
  crossPayment,
  useBlocked,
  isCrossGear,
  gearEvolutionBases,
  isAura,
  foeCutCandidates,
  payMana,
  isGrCard,
  multiEvolveSpec,
  validEvolveSources,
  defaultEvolveSources,
  evolveCount, evolveSourceCandidates,
  ignoresAttackLocks,
  abilitiesIgnored,
  spellEffectsIgnored,
  shieldTriggerLocked, shieldTriggerIgnored, cardLabel,
  withoutAttackLocks,
  altCost,
  altPayment,
  altUsable,
  canPlayAlt,
  evolutionBases,
  isIdle,
  isUntargetable,
  hyperizeCandidates,
  activeStatics,
  attackSwapCandidates,
  swapOf,
  canBeEvolutionSource,
  battleAndFields,
  canSummonFromZone,
  canChargeCard,
  zoneSummonSource,
  sasageruCandidates,
  usesHyperEnergy,
  tapDiscount,
  sClassCards,
  battleCards,
  isIgnored,
  keywords,
  matchFace,
  matchFilter,
  matchTwinSpellSide,
  faceUpShieldCards,
  playLimitReached,
  playRestriction,
  freeCastLocked,
  power,
  targetCandidates,
  handCards,
  zoneList,
} from './queries';
import { nextRandom } from './rng';
import { GACHA } from './gacha';
import {
  INTERACTIVE_PHASES,
  other,
  type Action,
  type AttackTarget,
  type GameEvent,
  type GameState,
  type LeaveCause,
  type Phase,
  type PlayerId,
  type Task,
  type TriggerGroup,
} from './types';

export interface ApplyResult {
  state: GameState;
  error?: string;
}

export function applyAction(state: GameState, action: Action, reg: CardRegistry): ApplyResult {
  return applyLoop(state, action, (s, a) => applyOne(s, a, reg));
}

function applyOne(state: GameState, action: Action, reg: CardRegistry): ApplyResult {
  const ctx = new Ctx(structuredClone(state), reg);
  try {
    ctx.handle(action);
  } catch (e) {
    if (e instanceof IllegalAction) return { state, error: e.message };
    throw e;
  }
  ctx.s.lastEvents = ctx.events;
  // このターンにアンタップしたカードを覚える
  for (const c of Object.values(ctx.s.cards))
    if (c.zone === 'battle' && !c.tapped && state.cards[c.iid]?.tapped && !ctx.s.untappedThisTurn?.includes(c.iid)) (ctx.s.untappedThisTurn ??= []).push(c.iid);
  return { state: ctx.s };
}

export class IllegalAction extends Error {}

interface Response {
  selected?: string[];
  accept?: boolean;
}

const INSTEAD_LABEL: Record<ReplacementAbility['instead'], string> = {
  toBattle: 'かわりに出す', foeTopParity: '相手の山札の上のコストの偶奇を当てる',
  revealOdd: '山札の上を表向きにする',
  effects: 'とどまって別の効果を行う',
  discardSelf: '手札から捨てる',
  awakenSelf: 'このドラグハートを裏返す',
  toHand: '手札に戻す',
  payCards: '自分のカードを動かす',
  retryTurn: 'ゲームに負けるのを1ターン遅らせる',
  toMana: 'マナゾーンに置く',
  selfToMana: 'このクリーチャーをマナゾーンに置く',
  toShield: 'シールドに加える',
  toDeckBottom: '山札の下に置く',
  toDeckTop: '山札の上に置く',
  destroySelf: 'このクリーチャーを破壊する',
  discardAllUnder: '下のカードをすべて墓地に置く',
  evolveFromHand: '手札の進化クリーチャーを上に置く',
  shedTop: '一番上のカードだけを離す',
  unflip: '表面に裏返してとどまる',
  stay: 'バトルゾーンにとどまる',
  gearBack: 'クロスギアに裏返す',
  toDeckShuffle: '山札に加えてシャッフルする',
  flipSource: 'フィールドを裏返す',
  underSource: '下に置く',
  tapSelf: 'タップする',
  tapSource: 'このクリーチャーをタップする',
  escape: '自分のシールドを1つ手札に加える',
  shedUnder: '下のカードすべてを離す',
  seal: '封印を付ける',
  destroyOther: '自分の他のクリーチャーを1体破壊する',
  detachGear: 'クロスギアを外す',
  faceUpShieldDown: '表向きのシールドを裏向きにする',
  faceUpShieldToGrave: 'シールドゾーンにある表向きのカードを1枚墓地に置く',
  avertCost: '表向きのカードを破壊するか、シールドを墓地に置く',
  underToDeckBottom: '下に重ねたカードを山札の下に置く',
  destroyOwn: '自分のカードを1つ破壊する',
  forbiddenCores: '禁断コアを2枚このカードの下に置き、自分のシールドを1つ墓地に置く',
  shieldToGrave: '自分のシールドを墓地に置く',
  foeBreaksShield: '相手が選んだ自分のシールドをブレイクする',
  releaseCellToHyper: 'セルを1枚超次元ゾーンに戻し、残りを裏返す',
  millCheck: '山札の上から1枚を墓地に置き、条件に合えばとどまる',
};

/** 効果の中の「誘発の原因になったカード」（ref: 'event'）を、実際のカードに決める */
/** カードを選ぶ（動かす）効果：後に続く「そうしたら」が、選んだかどうかを見る */
const CHOOSING_EFFECTS = new Set<EffectDef['type']>(['move', 'destroy', 'tap', 'untap', 'discardUnder', 'discardRandom', 'bounce', 'toHand', 'toGraveyard', 'toMana', 'toShield', 'toDeckBottom', 'toDeckTop', 'shieldToHand', 'graveyardToHand', 'putIntoBattle', 'seal', 'choose']);

/** 山札を見て選んだカードの行き先（選ぶ時の説明用） */
const LOOK_DEST_LABEL = { hand: '手札へ', battle: 'バトルゾーンへ', mana: 'マナゾーンへ', shield: 'シールドゾーンへ', graveyard: '墓地へ', deckBottom: '山札の下へ', deckTop: '山札の一番上へ（シャッフルの後）', none: 'この後の効果で使う', under: 'このクリーチャーの下へ', hyperspatial: '超次元ゾーンへ' } as const;

/** 順番を選ぶ時に出す、能力のかんたんな説明 */
const EFFECT_HINT: Partial<Record<EffectDef['type'], string>> = {
  draw: 'カードを引く',
  destroy: '破壊する',
  move: 'カードを動かす',
  tap: 'タップする',
  untap: 'アンタップする',
  powerMod: 'パワーを変える',
  grantKeyword: '能力を与える',
  lookAtTop: '山札を見る',
  deckTopTo: '山札の上から置く',
  discardRandom: '手札を捨てさせる',
  breakShields: 'シールドをブレイクする',
  chooseOne: '次の中から選ぶ',
  fight: 'バトルさせる',
  seal: '封印を付ける',
  playFromHandFree: 'コストを支払わずに使う',
  extraTurn: '追加ターン',
};
export function describeTrigger(g: TriggerGroup): string {
  const t = g.tasks[0];
  if (t.kind === 'commandUnseal') return '封印を外す';
  const e = t.kind === 'effect' ? t.effect : t.kind === 'confirmOptional' ? t.effects[0] : undefined;
  if (!e) return '能力';
  if (e.type === 'manual') return e.text.slice(0, 24);
  return `${EFFECT_HINT[e.type] ?? '能力'}${t.kind === 'confirmOptional' ? '（使ってもよい）' : ''}`;
}

/** 待っている効果の一覧の1行（画面に出す） */
export interface PendingEffectItem {
  source: string;
  controller: PlayerId;
  /** 同じ名前のカードと見分けられるカード名 */
  label: string;
  what: string;
  status: 'resolving' | 'trigger' | 'waiting';
  /** 同じ能力が続けて待っている数（ループで大量にたまった時にまとめて出す） */
  count: number;
}

/** いま処理中・処理を待っている効果を、処理する順に並べる（キューの能力 → S・トリガー → 誘発して待っている能力） */
export function pendingEffectList(state: GameState, reg: CardRegistry, viewer?: PlayerId): PendingEffectItem[] {
  const out: PendingEffectItem[] = [];
  const seen = new Set<string>();
  const push = (source: string, controller: PlayerId, what: string, status: PendingEffectItem['status']) => {
    if (!state.cards[source]) return;
    const key = `${status}|${source}|${what}`;
    if (status === 'resolving' && seen.has(key)) return;
    seen.add(key);
    const label = cardLabel(state, reg, source, viewer);
    const last = out[out.length - 1];
    if (last && status !== 'resolving' && last.status === status && last.controller === controller && last.label === label && last.what === what) {
      last.count++;
      return;
    }
    out.push({ source, controller, label, what, status, count: 1 });
  };
  for (const t of state.queue) {
    if (t.kind === 'effect' || t.kind === 'confirmOptional') push(t.source, t.controller, describeTrigger({ controller: t.controller, source: t.source, tasks: [t] }), 'resolving');
    else if (t.kind === 'shieldTrigger') push(t.iid, t.player, 'S・トリガー', 'trigger');
    else if (t.kind === 'orderShieldTriggers') for (const x of t.iids) push(x, t.player, 'S・トリガー', 'trigger');
  }
  for (const g of state.waiting ?? []) push(g.source, g.controller, describeTrigger(g), 'waiting');
  return out;
}

/** カードごとの文明の候補から、どのカードにも別々の文明を1つずつ割り当てられるか（二部マッチング） */
function civAssignable(cards: string[][]): boolean {
  const owner: Record<string, number> = {};
  const tryAssign = (i: number, seen: Set<string>): boolean => {
    for (const c of cards[i]) {
      if (seen.has(c)) continue;
      seen.add(c);
      if (owner[c] === undefined || tryAssign(owner[c], seen)) {
        owner[c] = i;
        return true;
      }
    }
    return false;
  };
  return cards.every((_, i) => tryAssign(i, new Set()));
}

/** 効果の対象の条件の中の「誘発の原因と比べる」部分を、そのカードの値に置き換える */
function bindSubjectFilters<T>(x: T, subjectDef: CardDefinition | undefined, subjectPower: number): T {
  if (Array.isArray(x)) return x.map((y) => bindSubjectFilters(y, subjectDef, subjectPower)) as unknown as T;
  if (!x || typeof x !== 'object') return x;
  const o = x as Record<string, unknown>;
  // 「このターン、召喚した時」の中身は、置いた時ではなく召喚した時に入れる
  if (o.type === 'onPlayThisTurn') return x;
  if ('subjectRel' in o || 'sameRaceAsSubject' in o || 'sameNameAsSubject' in o) {
    const { subjectRel, sameRaceAsSubject, ...rest } = o as CardFilter & Record<string, unknown>;
    const out: CardFilter = { ...(rest as CardFilter) };
    if (!subjectDef) return { ...out, maxCost: -1 } as unknown as T;
    if (subjectRel) {
      const v = subjectRel.stat === 'cost' ? subjectDef.cost : subjectPower;
      const lim = subjectRel.cmp === 'lt' ? v - 1 : v;
      if (subjectRel.cmp === 'oneLess') out.minCost = out.maxCost = v - 1;
      else if (subjectRel.cmp === 'oneMore') out.minCost = out.maxCost = v + 1;
      else if (subjectRel.cmp === 'eq') {
        if (subjectRel.stat === 'cost') out.minCost = out.maxCost = v;
        else out.minPower = out.maxPower = v;
      }
      else if (subjectRel.stat === 'cost') out.maxCost = lim;
      else out.maxPower = lim;
    }
    if (out.sameNameAsSubject) {
      delete out.sameNameAsSubject;
      out.nameEquals = subjectDef.name;
    }
    if (sameRaceAsSubject) {
      if (subjectDef.races.length) out.races = subjectDef.races;
      else out.maxCost = -1;
    }
    return out as unknown as T;
  }
  const r: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(o)) r[k] = bindSubjectFilters(v, subjectDef, subjectPower);
  return r as T;
}

/** 条件の中の「そのクリーチャー（誘発の原因）」に、誘発したクリーチャーを入れる */
function bindCondition(c: Condition, subject: string | undefined): Condition {
  if (c.type === 'subjectEnteredFree' || (c.type === 'entry' && !c.self)) return { ...c, iid: subject };
  if (c.type === 'not') return { ...c, condition: bindCondition(c.condition, subject) };
  if (c.type === 'and' || c.type === 'or') return { ...c, conditions: c.conditions.map((x) => bindCondition(x, subject)) };
  return c;
}

function bindEvent(effects: EffectDef[], subject: string | undefined): EffectDef[] {
  return effects.map((e): EffectDef => {
    let out = e;
    if ('target' in out && typeof out.target === 'object' && out.target.ref === 'event') out = { ...out, target: { ...out.target, iids: subject ? [subject] : [] } } as EffectDef;
    if ('target' in out && typeof out.target === 'object' && out.target.exceptEvent && subject) out = { ...out, target: { ...out.target, filter: { ...out.target.filter, notIids: [subject] } } } as EffectDef;
    if ('target' in out && typeof out.target === 'object' && out.target.maxTotalPowerBelowEvent) out = { ...out, target: { ...out.target, powerBelowIid: subject } } as EffectDef;
    if (out.type === 'tuckUnder' && out.host === 'event') out = { ...out, iid: subject };
    if (out.type === 'powerMod' && out.addSubjectPower) out = { ...out, subjectIid: subject };
    if (out.type === 'playFromHandFree' && out.sameTypeAsSubject && subject) out = { ...out, subjectIid: subject };
    if (out.type === 'auraFollow' || out.type === 'castEventSpell') out = { ...out, iid: subject };
    if (out.type === 'yobinionFor' || out.type === 'ownerSacrifice') out = { ...out, iid: subject };
    if (out.type === 'fight' && out.fighter === 'event') out = { ...out, iid: subject };
    if (out.type === 'moveAura' && out.aura === 'event') out = { ...out, aura: subject ?? '' };
    if (out.type === 'breakShields' && out.eventBreaker) out = { ...out, breakerIid: subject };
    if (out.type === 'putSelfOnto' && out.event) out = { ...out, iid: subject };
  if (out.type === 'atTurnEnd' && subject) out = { ...out, effects: out.effects.map((x) => ('target' in x && typeof x.target === 'object' && x.target.ref === 'event' ? ({ ...x, target: { ...x.target, ref: undefined, iids: [subject], anyZone: true } } as EffectDef) : x)) };
    if (out.type === 'janken') out = { ...out, ...(out.win ? { win: bindEvent(out.win, subject) } : {}), ...(out.lose ? { lose: bindEvent(out.lose, subject) } : {}) };
    if (out.type === 'conditional')
      out = {
        ...out,
        condition: bindCondition(out.condition, subject),
        then: bindEvent(out.then, subject),
        ...(out.else ? { else: bindEvent(out.else, subject) } : {}),
      };
    if (out.type === 'optional') out = { ...out, effects: bindEvent(out.effects, subject), ...(out.otherwise ? { otherwise: bindEvent(out.otherwise, subject) } : {}) };
    if (out.type === 'chooseOne') out = { ...out, options: out.options.map((o) => ({ ...o, effects: bindEvent(o.effects, subject) })) };
    if (out.type === 'gachinko') out = { ...out, then: bindEvent(out.then, subject) };
    if (out.type === 'ifChosen') out = { ...out, then: bindEvent(out.then, subject), ...(out.else ? { else: bindEvent(out.else, subject) } : {}) };
    if (out.type === 'afterAttack') out = { ...out, effects: bindEvent(out.effects, subject) };
    return out;
  });
}

/** 処理が止まらずにこれより多く誘発が続いたら、1つずつ確認する */
const CHAIN_PAUSE = 30;

/** 後で行う効果の「そのクリーチャー」を、いま選んでいるカードに決めておく */
function bindChosen(list: EffectDef[], chosen: string[] | undefined): EffectDef[] {
  return list.map((x) => {
    let y = x;
    if ('target' in y && typeof y.target === 'object' && y.target.ref === 'chosen') y = { ...y, target: { ...y.target, ref: undefined, iids: [...(chosen ?? [])], anyZone: true } } as EffectDef;
    if (y.type === 'optional') y = { ...y, effects: bindChosen(y.effects, chosen) };
    return y;
  });
}

export class Ctx {
  events: GameEvent[] = [];
  private response: Response | null = null;

  constructor(
    public s: GameState,
    public reg: CardRegistry,
  ) {
    s.turnStatics ??= [];
    for (const p of s.players) p.extraTurns ??= 0;
  }

  // ───────────────────────── 入口 ─────────────────────────
  handle(a: Action): void {
    const s = this.s;
    if (s.gameOverReason !== null && a.type !== 'MANUAL_LOG') throw new IllegalAction('対戦は終了しています');
    switch (a.type) {
      case 'RESPOND':
        return this.respond(a.player, { selected: a.selected, accept: a.accept });
      case 'CROSS': {
        if (!canCross(s, this.reg, a.player, a.iid, a.target)) throw new IllegalAction('クロスできません');
        // 「このクロスギアをコストを支払わずに〜にクロスしてもよい」
        const pay = crossPayment(s, this.reg, a.player, a.iid, a.target, a.manaIids);
        if (!pay) throw new IllegalAction('マナが足りません');
        if (s.phase === 'charge') {
          s.phase = 'main';
          this.emit({ type: 'PHASE_CHANGED', phase: 'main' });
        }
        this.tapPay(pay);
        this.crossGear(a.iid, a.target, a.player, `（${pay.length}マナ）`);
        return this.run();
      }
      case 'HYPERIZE': {
        if (!hyperizeCandidates(s, this.reg, a.player, a.iid)) throw new IllegalAction('ハイパー化できません');
        if (s.phase === 'charge') {
          s.phase = 'main';
          this.emit({ type: 'PHASE_CHANGED', phase: 'main' });
        }
        s.queue.push({ kind: 'hyperize', player: a.player, iid: a.iid });
        return this.run();
      }
      case 'CANCEL_EFFECT': {
        const src = cancelableSource(s);
        if (!src || s.pending!.player !== a.player) throw new IllegalAction('やめられる効果がありません');
        // 同じ能力の残りの効果を取り除く（abilityEnd・呪文を墓地に置く処理は残す）
        while (s.queue.length && (s.queue[0].kind === 'effect' || s.queue[0].kind === 'confirmOptional') && s.queue[0].source === src) s.queue.shift();
        s.pending = null;
        s.manualResume = false;
        this.log(`${s.players[a.player].name} が ${this.name(src)} の効果の使用をやめました`, a.player);
        return this.run();
      }
      case 'CONCEDE':
        this.log(`${s.players[a.player].name} が投了しました`, a.player);
        return this.gameOver(other(a.player), '投了');
      case 'MANUAL_MOVE':
        if (!a.raw && this.manualMoveByRule(a.player, a.iid, a.to, a.toTop ?? true)) return;
        return this.manual(a.player, () => {
          const from = s.cards[a.iid]?.zone;
          if (!from) throw new IllegalAction('カードがありません');
          // 名前は動かす前に取る（リンクしたサイキックは裏返った名前）。移動先は実際の行き先（サイキックは超次元ゾーンに戻る）
          const name = this.name(a.iid);
          this.moveCard(a.iid, a.to, { toTop: a.toTop ?? true });
          const to = s.cards[a.iid].zone;
          return `${name} を ${ZONE_LABEL[from]} → ${ZONE_LABEL[to]} に移動${to !== a.to ? `（${ZONE_LABEL[a.to]}のかわりに）` : ''}`;
        });
      case 'MANUAL_TAP':
        return this.manual(a.player, () => {
          s.cards[a.iid].tapped = a.tapped;
          return `${this.name(a.iid)} を${a.tapped ? 'タップ' : 'アンタップ'}`;
        });
      case 'MANUAL_DRAW':
        return this.manual(a.player, () => {
          this.draw(a.target, 1);
          return `${s.players[a.target].name} がカードを1枚引く`;
        });
      case 'MANUAL_SHUFFLE':
        return this.manual(a.player, () => {
          this.shuffle(a.target);
          return `${s.players[a.target].name} の山札をシャッフル`;
        });
      case 'MANUAL_POWER':
        return this.manual(a.player, () => {
          s.cards[a.iid].powerModTurn += a.amount;
          return `${this.name(a.iid)} のパワー ${a.amount >= 0 ? '+' : ''}${a.amount}（ターン終了まで）`;
        });
      case 'MANUAL_LOG':
        s.log.push({ turn: s.turn, player: a.player, text: a.text, manual: true });
        return;
    }

    // ここから先はターンプレイヤーの通常アクション
    if (a.player !== s.activePlayer) throw new IllegalAction('自分のターンではありません');
    if (!isIdle(s)) throw new IllegalAction('処理中の効果があります');

    switch (a.type) {
      case 'NEXT_PHASE':
        if (s.phase === 'attack') this.checkForcedAttack(a.player);
        return this.enterPhase(this.nextPhase(s.phase));
      case 'END_TURN':
        this.checkForcedAttack(a.player);
        return this.enterPhase('end');
      case 'CHARGE_MANA':
        return this.chargeMana(a.player, a.iid);
      case 'PLAY_CARD':
        if (a.alt !== undefined) return this.playAlt(a.player, a.iid, a.alt, a.manaIids, a.sacrifice ?? [], a.evolveOn);
        return this.playCard(a.player, a.iid, a.evolveOn, a.manaIids, a.side ?? 'main', a.sacrifice ?? [], a.evolveFrom);
      case 'ATTACK':
        return this.attack(a.player, a.attacker, a.target);
      case 'TAP_ABILITY': {
        if (!['charge', 'main', 'attack'].includes(s.phase) || !canTapAbility(s, this.reg, a.player, a.iid)) throw new IllegalAction('この能力は使えません');
        if (s.cards[a.iid].zone === 'mana') {
          s.cards[a.iid].tapped = true;
          this.log(`${this.name(a.iid)} をタップして能力を使う`, a.player);
          this.triggerFrom(a.iid, 'onTapAbility');
          return this.run();
        }
        const sources = tapAbilitySources(s, this.reg, a.player, a.iid);
        const via = a.via ?? sources[0];
        if (!sources.includes(via)) throw new IllegalAction('この能力は使えません');
        if (s.phase !== 'attack') {
          s.phase = 'attack';
          this.emit({ type: 'PHASE_CHANGED', phase: 'attack' });
        }
        if (def(s, this.reg, a.iid).abilities?.some((x) => x.when === 'onTapAbility' && x.noTap)) this.log(`${this.name(a.iid)} の能力を使う`, a.player);
        else {
          s.cards[a.iid].tapped = true;
          this.emit({ type: 'CREATURE_TAPPED', iid: a.iid });
          this.log(`${this.name(a.iid)} は攻撃するかわりにタップして能力を使う`, a.player);
        }
        if (via === a.iid) this.triggerFrom(a.iid, 'onTapAbility');
        else if (def(s, this.reg, a.iid).keywords?.borrowAnyTap)
          for (const ab of def(s, this.reg, via).abilities ?? []) if (ab.when === 'onTapAbility') this.addTrigger(a.player, a.iid, this.abilityTasks(ab, a.player, a.iid));
        this.triggerFrom(via, 'onTapLent', (ab) => matchFilter(s, this.reg, a.iid, ab.filter), a.iid);
        return this.run();
      }
    }
  }

  /**
   * 手動移動をルールどおりの処理として行う（バトルゾーンに出す・破壊する・手札に戻す・捨てるなど）。
   * 「出た時」「破壊された時」などが誘発し、置換効果も使われる。誘発した能力は、手動で処理中の能力が終わってから解決する。
   * 能力が関わらない移動（マナ→シールドなど）や、ほかの入力待ちの途中は false を返し、そのまま置き直す。
   */
  private manualMoveByRule(player: PlayerId, iid: string, to: ZoneName, toTop: boolean): boolean {
    const s = this.s;
    const inst = s.cards[iid];
    if (!inst) throw new IllegalAction('カードがありません');
    if (s.pending && s.pending.kind !== 'manualStep') return false;
    const from = inst.zone;
    const d = def(s, this.reg, iid);
    let tasks: Task[] = [];
    let text = '';
    if (from === 'battle' && to !== 'battle') {
      const cause: LeaveCause = to === 'graveyard' ? 'destroy' : 'effect';
      tasks = [{ kind: 'leave', iid, to, cause, toTop }];
      text = `${this.name(iid)} を${to === 'graveyard' ? '破壊' : `${ZONE_LABEL[to]}に置く`}`;
    } else if (to === 'battle' && from !== 'battle') {
      // 進化クリーチャーは進化元を選べないので、そのまま置き直す
      if (d.type === 'evolution' || !(isCreatureType(d.type) || isNonCreaturePermanent(d.type))) return false;
      // 手札から出す時は、通常の出し方と同じくコストのマナを払う（足りなければ出せない）
      if (from === 'hand') {
        const pay = choosePayment(s, this.reg, player, iid);
        if (!pay) throw new IllegalAction(`マナが足りません（コスト${effectiveCost(s, this.reg, player, iid)}）`);
        this.tapPay(pay);
      }
      tasks = [{ kind: 'enterBattle', player: inst.owner, iid }];
      text = `${this.name(iid)} をバトルゾーンに出す`;
    } else if (from === 'hand' && to === 'graveyard') {
      this.moveCard(iid, 'graveyard');
      this.emit({ type: 'CARD_DISCARDED', player: inst.owner, iid });
      text = `${d.name} を捨てる`;
    } else return false;
    s.log.push({ turn: s.turn, player, text: `［手動］${text}`, manual: true });
    if (s.pending) {
      // 手動処理の能力の途中：入力待ちを外して先に処理し、そのあと同じ能力の入力待ちに戻る
      s.pending = null;
      s.manualResume = true;
    }
    this.insertFront(...tasks);
    this.run();
    return true;
  }

  private manual(player: PlayerId, fn: () => string): void {
    const text = fn();
    this.s.log.push({ turn: this.s.turn, player, text: `［手動］${text}`, manual: true });
    // 山札切れ・パワー0以下の破壊を確認する（入力待ち中は処理を進めない）
    this.run();
  }

  // ───────────────────────── ターン進行 ─────────────────────────
  nextPhase(p: Phase): Phase {
    const order = this.s.config.phaseOrder;
    const i = order.indexOf(p);
    return order[(i + 1) % order.length];
  }

  /** フェイズに入る。自動フェイズはキュー経由で順に進む */
  enterPhase(phase: Phase): void {
    this.s.queue.push({ kind: 'phase', phase });
    this.run();
  }

  /** フェイズの処理。自動フェイズなら次に進むタスクを積む */
  private runPhase(phase: Phase): void {
    const s = this.s;
    const pl = s.activePlayer;
    s.phase = phase;
    this.emit({ type: 'PHASE_CHANGED', phase });
    if (INTERACTIVE_PHASES.includes(phase)) return;
    switch (phase) {
      case 'start': {
        const P = s.players[pl];
        P.prevOwnTurn = P.ownTurn;
        P.ownTurn = s.turn;
        s.untappedAtStart = [];
        s.untappedThisTurn = [];
        // 「次の自分のターンのはじめまで」の効果はここで終わる
        s.turnStatics = s.turnStatics.filter((t) => t.untilNextTurnOf !== pl);
        for (const c of Object.values(s.cards)) if (c.becomes && (c.becomes.player === pl || c.becomes.thisTurn)) delete c.becomes;
        for (const c of Object.values(s.cards)) {
          if (c.keywordsUntil?.player === pl) delete c.keywordsUntil;
          if (c.powerModUntil) delete c.powerModUntil[pl];
          // ハイパーモードは次の自分のターンのはじめまで
          if (c.hyper && c.owner === pl) delete c.hyper;
        }
        // 「次の相手のターンのはじめに、それらはアンタップしない」マナもタップしたまま
        // 「誰も、自身のマナゾーンの呪文カードをアンタップできない」
        const spellsStay = activeStatics(s, this.reg).some((a) => a.static.type === 'manaSpellsStayTapped');
        // 「相手のターンのはじめに、相手は自身のマナゾーンのカードを3枚までしかアンタップできない」
        let untapMax = Infinity;
        for (const a of activeStatics(s, this.reg)) {
          const st = a.static;
          if (st.type === 'manaUntapLimit' && (st.who === 'both' || (st.who === 'self') === (a.controller === pl))) untapMax = Math.min(untapMax, st.max);
        }
        const toUntap = P.zones.mana.filter((iid) => s.cards[iid].tapped && !s.cards[iid].skipUntap && !s.cards[iid].keywordsUntil?.keywords.noUntap && !(spellsStay && this.reg[s.cards[iid].cardId]?.type === 'spell'));
        for (const iid of P.zones.mana) delete s.cards[iid].skipUntap;
        for (const iid of untapMax < toUntap.length ? this.pickManaToUntap(toUntap, untapMax) : toUntap) s.cards[iid].tapped = false;
        if (untapMax < toUntap.length) this.log(`マナゾーンのカードを${untapMax}枚までしかアンタップできない`, pl);
        // 「自分のターンのはじめにアンタップしない」クリーチャーはタップしたまま
        // 「相手は自身のターンのはじめに、クリーチャーを2体までしかアンタップできない」
        let creatureMax = Infinity;
        for (const a of activeStatics(s, this.reg)) {
          const st = a.static;
          if (st.type === 'creatureUntapLimit' && (st.who === 'both' || (st.who === 'self') === (a.controller === pl))) creatureMax = Math.min(creatureMax, st.max);
        }
        // 上限より多くタップしていれば、どれをアンタップするかは後で選ぶ
        const tappedCreatures = creatureMax === Infinity ? [] : P.zones.battle.filter((iid) => s.cards[iid].tapped && !s.cards[iid].skipUntap && !s.cards[iid].noUntapWhile && isCreatureType(def(s, this.reg, iid).type) && !keywords(s, this.reg, iid).noUntap && !keywords(s, this.reg, iid).silentSkill);
        const later = tappedCreatures.length > creatureMax ? tappedCreatures : [];
        if (later.length) s.queue.unshift({ kind: 'effect', controller: pl, source: later[0], effect: { type: 'chooseUntap', candidates: later, max: creatureMax } });
        for (const iid of P.zones.battle) {
          if (later.includes(iid)) continue;
          const kw = keywords(s, this.reg, iid);
          if (s.cards[iid].skipUntap) {
            delete s.cards[iid].skipUntap;
            continue;
          }
          if (!kw.noUntap && !s.cards[iid].noUntapWhile && !kw.silentSkill && s.cards[iid].tapped) {
            this.untapCreature(iid);
            s.untappedAtStart.push(iid);
          }
        }
        P.chargedThisTurn = false;
        // 逆転撃など：「次の自分のターンのはじめに{N}を支払う。支払えなければ、自分はゲームに負ける」
        for (const debt of P.debts ?? []) {
          const free = P.zones.mana.filter((m) => !s.cards[m].tapped);
          if (free.length < debt.amount) {
            this.log(`${debt.source}：${debt.amount}マナを支払えなかった`, pl);
            delete P.debts;
            return this.gameOver(other(pl), `${debt.source} の支払いができなかった`);
          }
          for (const m of free.slice(0, debt.amount)) s.cards[m].tapped = true;
          this.log(`${debt.source}：マナを${debt.amount}枚タップして支払った`, pl);
        }
        delete P.debts;
        this.log(`── ターン${s.turn}：${P.name} ──`, pl);
        this.emit({ type: 'TURN_STARTED', player: pl, turn: s.turn });
        for (const x of s.players[pl].zones.hyperspatial.filter((c) => s.cards[c].returnFromHyper)) {
          delete s.cards[x].returnFromHyper;
          this.insertFront({ kind: 'enterBattle', player: pl, iid: x });
        }
        // 「次の自分のターンのはじめに、〜」
        const due = (s.delayed ?? []).filter((x) => x.nextStart && (x.turnOf ?? x.player) === pl && x.turn < s.turn);
        if (due.length) {
          s.delayed = s.delayed!.filter((x) => !due.includes(x));
          for (const d of due) this.addTrigger(d.player, d.source, this.effectTasks(d.player, d.source, d.effects));
        }
        // 墓地にある間の誘発：「自分のターンのはじめに、〜あれば、このクリーチャーを自分の墓地から出してもよい」
        this.offerHandTriggers(pl, (ht) => ht.when === 'ownTurnStart');
        // ギャラクシールド：表向きで自分のシールドゾーンにあれば、コストを支払ったものとして召喚する
        for (const sh of [...P.zones.shield]) {
          const sd = def(s, this.reg, sh);
          if (!s.cards[sh].faceUp || !sd.galaxyReturn || sd.type === 'spell' || sd.type === 'evolution') continue;
          this.log(`${sd.name} をシールドゾーンから召喚する（コストを支払ったものとして）`, pl);
          s.queue.push({ kind: 'enterBattle', player: pl, iid: sh, paid: true, ...(isCreatureType(sd.type) ? { summoned: true } : {}) });
        }
        break;
      }
      case 'draw': {
        const skip = s.turn === 1 && pl === s.firstPlayer && !s.config.firstPlayerDrawsOnFirstTurn;
        if (!skip) {
          this.draw(pl, 1);
          // 「自分のターンに1枚目のカードを引く時、もう1枚余分に引いてもよい」
          const extra = activeStatics(s, this.reg).find((a) => a.static.type === 'extraTurnDraw' && a.controller === pl);
          if (extra) this.addTrigger(pl, extra.source, [{ kind: 'confirmOptional', controller: pl, source: extra.source, effects: [{ type: 'draw', count: 1 }] }]);
        }
        break;
      }
      case 'end':
        // 「このターンの終わりに、〜」
        for (const d of (s.delayed ?? []).filter((x) => !x.nextStart && x.turn === s.turn)) this.addTrigger(d.player, d.source, this.effectTasks(d.player, d.source, d.effects));
        s.delayed = (s.delayed ?? []).filter((x) => x.nextStart || x.turn !== s.turn);
        this.emit({ type: 'TURN_ENDED', player: pl, turn: s.turn });
        // 無月の門・絶など：「各ターンの終わりに」「自分のターンの終わりに」（ターンプレイヤーから）
        this.fireZoneGates(pl, 'turnEnd');
        this.fireZoneGates(pl, 'ownTurnEnd');
        this.fireZoneGates(other(pl), 'turnEnd');
        // 手札にある間の誘発：「相手のターンの終わりに、〜していれば、この呪文をコストを支払わずに唱えてもよい」
        for (const hp of [pl, other(pl)]) {
          for (const h of [...handCards(s, hp), ...s.players[hp].zones.graveyard]) {
            const hd = def(s, this.reg, h);
            for (const ht of hd.handTriggers ?? []) {
              if (!(ht.zones ?? ['hand']).includes(s.cards[h].zone as 'hand' | 'graveyard')) continue;
              const timing = ht.when === 'anyTurnEnd' || (ht.when === 'opponentTurnEnd' && hp !== pl) || (ht.when === 'ownTurnEnd' && hp === pl);
              if (!timing || (ht.condition && !evalCondition(s, this.reg, hp, ht.condition, false, h))) continue;
              if (ht.effects) {
                this.addTrigger(hp, h, this.effectTasks(hp, h, [{ type: 'optional', effects: ht.effects }]));
                continue;
              }
              this.addTrigger(hp, h, this.effectTasks(hp, h, [{ type: 'playRevealed', iid: h, as: isCreatureType(hd.type) ? 'creature' : 'spell', ...(ht.invasionZero ? { invasionZero: true } : {}) }]));
            }
          }
        }
        // 「このターンの終わりに破壊する／山札の下に置く」（B・A・D・J・O・E・アビスラッシュ）
        for (const b of [...s.players[0].zones.battle, ...s.players[1].zones.battle]) {
          const l = s.cards[b].leaveAtTurnEnd;
          if (!l || l.turn !== s.turn) continue;
          // 「そのターン中に攻撃したら、ターンの終わりに山札の下に置く」：攻撃していなければそのまま
          if ((l.how === 'deckBottomIfAttacked' || l.how === 'destroyIfAttacked') && !(s.usedThisTurn ?? []).includes(`atk:${b}`)) continue;
          if (l.how === 'destroy' || l.how === 'destroyDraw' || l.how === 'destroyIfAttacked') s.queue.push({ kind: 'leave', iid: b, to: 'graveyard', cause: 'destroy' });
          else if (l.how === 'mana') s.queue.push({ kind: 'leave', iid: b, to: 'mana', cause: 'effect' });
          else if (l.how === 'hand') s.queue.push({ kind: 'leave', iid: b, to: 'hand', cause: 'effect' });
          else if (l.how === 'hyperspatial') s.queue.push({ kind: 'leave', iid: b, to: 'hyperspatial', cause: 'effect' });
          else s.queue.push({ kind: 'leave', iid: b, to: 'deck', cause: 'effect', toTop: false });
          if (l.how === 'deckBottomDraw' || l.how === 'destroyDraw') s.queue.push(...this.effectTasks(s.cards[b].owner, b, [{ type: 'draw', count: 1 }]));
        }
        // 終了時の誘発を解決してからターンを渡す
        s.queue.push({ kind: 'turnSwitch' });
        return;
    }
    s.queue.push({ kind: 'phase', phase: this.nextPhase(phase) });
  }

  private turnSwitch(): void {
    const debtor = this.s.players[this.s.activePlayer];
    if (debtor.loseAtOwnTurnEnd !== undefined && this.s.turn > debtor.loseAtOwnTurnEnd) {
      this.gameOver(other(debtor.id), 'ターンの終わりの敗北');
      if (this.s.gameOverReason !== null) return;
    }
    const s = this.s;
    s.players[s.activePlayer].shieldsAddedLastOwnTurn = s.players[s.activePlayer].shieldsAddedThisTurn ?? 0;
    for (const c of Object.values(s.cards)) {
      c.powerModTurn = 0;
      delete c.keywordsTurn;
      delete c.racesTurn;
      delete c.civsTurn;
      if (c.becomes?.thisTurn) delete c.becomes;
    }
    // 「次の自分のターンの終わりまで」は、効果を使ったターンより後の、そのプレイヤーのターンの終わりで終わる
    s.turnStatics = s.turnStatics.filter(
      (t) => t.forGame || t.untilNextTurnOf !== undefined || (t.untilTurnEndOf !== undefined && !(t.untilTurnEndOf === s.activePlayer && s.turn > (t.fromTurn ?? 0))),
    );
    s.usedThisTurn = [];
    for (const p of s.players) for (const x of p.zones.deck) s.cards[x].faceUp = false;
    s.destroyedCount = 0;
    for (const p of s.players) p.ownDestroyedThisTurn = 0;
    for (const p of s.players) {
      p.drawnThisTurn = 0;
      p.discardedThisTurn = 0;
      p.spellsThisTurn = 0;
      p.creaturesThisTurn = 0;
      p.enteredNamesThisTurn = [];
      p.summonsThisTurn = 0;
      p.playedThisTurn = [];
      p.shieldsBrokenThisTurn = 0;
      p.shieldsLeftThisTurn = 0;
      p.gravePutThisTurn = 0;
      p.shieldBuriedThisTurn = [];
      p.dynamoUsedThisTurn = 0;
      p.shieldsAddedThisTurn = 0;
      p.fromHyperThisTurn = 0;
      p.battleWinsThisTurn = 0;
      p.freeEntriesThisTurn = 0;
      p.leftBattleThisTurn = 0;
      p.freeSpellsThisTurn = 0;
      p.attacksThisTurn = 0;
      p.manaPutThisTurn = 0;
      p.blocksThisTurn = 0;
    }
    const P = s.players[s.activePlayer];
    s.inExtraTurn = P.extraTurns > 0;
    if (P.extraTurns > 0) {
      P.extraTurns -= 1;
      this.log(`${P.name} の追加ターン`, P.id);
    } else {
      s.activePlayer = other(s.activePlayer);
    }
    const skipped = s.players[s.activePlayer];
    if (skipped.skipTurns) {
      skipped.skipTurns -= 1;
      this.log(`${skipped.name} のターンをとばす`, skipped.id);
      s.activePlayer = other(s.activePlayer);
    }
    s.turn += 1;
    delete s.doubleNextEnter;
    for (const c of Object.values(s.cards)) if (c.borrowed) c.borrowed = c.borrowed.filter((b) => b.until >= s.turn);
    s.queue.push({ kind: 'phase', phase: s.config.phaseOrder[0] });
  }

  // ───────────────────────── 基本アクション ─────────────────────────
  private chargeMana(player: PlayerId, iid: string): void {
    const s = this.s;
    if (s.phase !== 'charge') throw new IllegalAction('マナチャージはマナチャージステップで行います');
    if (s.players[player].chargedThisTurn) throw new IllegalAction('このターンは既にマナチャージしています');
    const inst = s.cards[iid];
    if (!inst || inst.owner !== player || !canChargeCard(s, this.reg, player, iid)) throw new IllegalAction('手札のカードを選んでください');
    this.moveCard(iid, 'mana');
    s.players[player].chargedThisTurn = true;
    this.log(`${this.name(iid)} をマナチャージ`, player);
    this.emit({ type: 'MANA_CHARGED', player, iid });
    this.run();
  }

  private auraAttached(aura: string): void {
    const s = this.s;
    this.triggerFrom(aura, 'onAttached');
    const host = s.cards[aura].equippedTo;
    for (const b of [...s.players[s.cards[aura].owner].zones.battle]) {
      this.triggerFrom(b, 'onOwnAuraAttached', undefined, aura);
      if (host && s.cards[b].equippedTo === host) this.triggerFrom(b, 'onHostAuraAttached', undefined, host);
    }
  }

  private playCard(player: PlayerId, iid: string, evolveOn: string | undefined, manaIids: string[] | undefined, side: 'main' | 'twin', sacrifice: string[] = [], evolveFrom?: string[], picked = false): void {
    const s = this.s;
    const inst = s.cards[iid];
    if (!inst || inst.owner !== player || (inst.zone !== 'hand' && !(side === 'main' && canSummonFromZone(s, this.reg, player, iid)))) throw new IllegalAction('手札のカードを選んでください');
    // 「自分のターンに一度、〜を自分の墓地から召喚してもよい」：使ったことを記録する（カード自身の能力で召喚できる時は使わない）
    const ownSf = def(s, this.reg, iid).summonFrom;
    // 「そうしたら、〜」のある能力（《チアスカーレット アカネ》）は、カード自身の能力で召喚できる時もそちらを使う（得なので）
    const zsAny = inst.zone !== 'hand' ? zoneSummonSource(s, this.reg, player, iid) : null;
    const zsThen = zsAny ? activeStatics(s, this.reg).find((a) => a.source === zsAny && a.static.type === 'summonFromZone' && a.static.zone === inst.zone && a.static.then?.length) : undefined;
    const zoneSrc = zsAny && (zsThen || !(ownSf && (ownSf.zones as string[]).includes(inst.zone))) ? zsAny : null;
    const zoneThen = zoneSrc && zsThen?.static.type === 'summonFromZone' ? zsThen.static.then : undefined;
    if (zoneThen) s.lastChosen = [iid];
    if (s.phase !== 'charge' && s.phase !== 'main') throw new IllegalAction('カードはメインステップで使います');
    const d = def(s, this.reg, iid);
    if (side === 'twin' && !d.twin) throw new IllegalAction('ツインパクトではありません');
    const face = playFace(d, side);
    const restricted = playRestriction(s, this.reg, player, iid, side);
    if (restricted) throw new IllegalAction(restricted);
    if (zoneSrc) (s.usedThisTurn ??= []).push(`sfz:${zoneSrc}`);
    // マナ進化・墓地進化・進化V/GV・デッキ進化など：進化元を何枚も、バトルゾーン以外からも選ぶ
    const mspec = side === 'main' ? multiEvolveSpec(d) : undefined;
    if (mspec) {
      evolveOn = undefined;
      if (mspec.deckTop) {
        evolveFrom = undefined;
        if (s.players[player].zones[mspec.deckTop.gr ? 'grZone' : 'deck'].length < mspec.deckTop.count) throw new IllegalAction(mspec.deckTop.gr ? '超GRが足りません' : '山札が足りません');
      } else if (evolveFrom?.length) {
        if (!validEvolveSources(s, this.reg, player, iid, evolveFrom)) throw new IllegalAction('その進化元には重ねられません');
      } else if (!mspec.optional) {
        // 選ぶ余地がなければ自動で決める
        const auto = defaultEvolveSources(s, this.reg, player, iid);
        if (!auto) throw new IllegalAction('進化元がそろっていません');
        if (mspec.atLeast || evolveSourceCandidates(s, this.reg, player, iid).length > auto.length) throw new IllegalAction('進化元を選んでください');
        evolveFrom = auto;
      }
    } else evolveFrom = undefined;
    if (mspec) {
      // 進化元は上で確かめた
    } else if (face.type !== 'evolution' && evolveOn) {
      // NEO進化：重ねて召喚する
      if (side !== 'main' || !evolutionBases(s, this.reg, player, iid).includes(evolveOn)) throw new IllegalAction('そのクリーチャーには進化できません');
    } else if (face.type === 'evolution') {
      const bases = evolutionBases(s, this.reg, player, iid);
      if (bases.length === 0) throw new IllegalAction('進化元のクリーチャーがいません');
      if (!evolveOn) {
        if (bases.length > 1) throw new IllegalAction('進化元を選んでください');
        evolveOn = bases[0];
      }
      if (!bases.includes(evolveOn)) throw new IllegalAction('そのクリーチャーには進化できません');
    }
    // ササゲール：破壊するクリーチャーは、ササゲールを持つ自分のクリーチャー（進化元にはできない）
    // ハイパーエナジー：タップするクリーチャーは、コストが異なるアンタップの自分のクリーチャー
    const hyperEnergy = usesHyperEnergy(s, this.reg, iid, side);
    if (sacrifice.length) {
      const cands = sasageruCandidates(s, this.reg, player, iid, side);
      const what = hyperEnergy ? 'ハイパーエナジーでタップ' : 'ササゲールで破壊';
      if (new Set(sacrifice).size !== sacrifice.length || sacrifice.some((x) => !cands.includes(x) || x === evolveOn)) throw new IllegalAction(`${what}できないクリーチャーが含まれています`);
      if (hyperEnergy && !tapDiscount(s, this.reg, iid) && new Set(sacrifice.map((x) => def(s, this.reg, x).cost)).size !== sacrifice.length) throw new IllegalAction('ハイパーエナジーでは、コストが異なるクリーチャーをタップします');
    }
    // NEO進化クリーチャーとして（重ねて）召喚する
    const neo = (!!evolveOn || !!evolveFrom?.length) && face.type !== 'evolution';
    // 「進化元1体につきコストを少なくする」：選んだ進化元の数でコストを決める
    if (d.selfCost?.perEvolve) s.evolveCountHint = (evolveFrom ?? (evolveOn ? [evolveOn] : [])).reduce((a, x) => a + evolveCount(s, x, d.selfCost?.perEvolveCards), 0);
    if (evolveOn || evolveFrom?.length) s.evolveBaseHint = evolveFrom ?? [evolveOn!];
    if (d.selfCost?.perEvolveCost) s.evolveCostHint = (evolveFrom ?? (evolveOn ? [evolveOn] : [])).reduce((a, x) => a + def(s, this.reg, x).cost, 0);
    if (!picked && side === 'main' && d.foeCostCut && foeCutCandidates(s, this.reg, player).length) {
      if (!choosePayment(s, this.reg, player, iid, undefined, side)) throw new IllegalAction('マナが足りません');
      delete inst.costFoe;
      s.queue.push({ kind: 'costPick', player, iid, side, ...(manaIids ? { manaIids } : {}) });
      this.run();
      return;
    }
    const cost = effectiveCost(s, this.reg, player, iid, side, sacrifice, neo);
    const pay = choosePayment(s, this.reg, player, iid, manaIids, side, sacrifice, neo);
    delete s.evolveCountHint;
    delete s.evolveCostHint;
    delete s.evolveBaseHint;
    if (!pay) throw new IllegalAction(`マナが足りません（コスト${cost}・${face.civilizations.map((c) => CIV_LABEL[c]).join('/')}）`);
    if (s.phase === 'charge') {
      s.phase = 'main';
      this.emit({ type: 'PHASE_CHANGED', phase: 'main' });
    }
    delete s.cards[iid].costFoe;
    this.tapPay(pay);
    inst.paidMana = pay.length;
    if (face.type === 'spell' && pay.length) (s.usedThisTurn ??= []).push(`paidspell:${player}`);
    s.cards[iid].paidRaces = pay.flatMap((m) => def(s, this.reg, m).races);
    s.cards[iid].paidCards = [...pay];
    // 「各ターンに一度、〜を使うコストを1少なくしてもよい」：使ったことを記録する
    for (const src of oncePerTurnCostMods(s, this.reg, player, iid, side)) (s.usedThisTurn ??= []).push(`cmod:${src}`);
    if (sacrifice.length && hyperEnergy) {
      this.log(`ハイパーエナジー：${sacrifice.map((x) => this.name(x)).join('・')} をタップして、${face.name} のコストを${(tapDiscount(s, this.reg, iid) ?? 2) * sacrifice.length}少なくする`, player);
      for (const x of sacrifice) this.setTapped(x, player);
    } else if (sacrifice.length) {
      const total = sacrifice.reduce((a, b) => a + (keywords(s, this.reg, b).sasageru ?? 0), 0);
      this.log(`ササゲール：${sacrifice.map((x) => this.name(x)).join('・')} を破壊して、${face.name} のコストを${total}少なくする`, player);
      // コストの支払いとして破壊する（召喚より先に）
      s.queue.push(...sacrifice.map((x): Task => ({ kind: 'leave', iid: x, to: 'graveyard', cause: 'destroy' })));
    }
    const sasageruGrant = !hyperEnergy && sacrifice.some((x) => keywords(s, this.reg, x).sasageruGrant);
    const verb = face.type === 'spell' ? '唱える' : face.type === 'field' ? 'バトルゾーンに出す' : face.type === 'tamaseed' ? '使う' : inst.zone === 'hand' ? '召喚' : `${inst.zone === 'graveyard' ? '墓地' : inst.zone === 'deck' ? '山札の上' : inst.zone === 'hyperspatial' ? '超次元ゾーン' : 'マナゾーン'}から召喚`;
    this.log(`${face.name} を${verb}（${cost}マナ）`, player);
    this.emit({ type: 'CARD_PLAYED', player, iid });
    const playedFrom = inst.zone;
    // 手札以外（墓地など）から唱える呪文も、唱え終わったら墓地（または山札の下）へ置くため、いったん手札を経由する
    if (face.type === 'spell' && playedFrom !== 'hand') this.moveCard(iid, 'hand');
    s.queue.push(face.type === 'spell' ? { kind: 'castSpell', player, iid, side, paid: cost > 0, from: playedFrom } : { kind: 'enterBattle', player, iid, evolveOn, ...(evolveFrom?.length ? { evolveFrom } : {}), ...(mspec?.deckTop ? { evolveDeck: mspec.deckTop } : {}), paid: cost > 0, ...(isCreatureType(face.type) ? { summoned: true } : {}), ...(sasageruGrant ? { grant: { keywords: { speedAttacker: true, machFighter: true }, by: player } } : {}) });
    // こうして出したウエポンは、使えるようにしたクリーチャーに装備する
    const equipper = zoneSrc && activeStatics(s, this.reg).some((a) => a.source === zoneSrc && a.static.type === 'summonFromZone' && a.static.equipSource) && /ウエポン/.test(d.typeLabel ?? '') ? zoneSrc : undefined;
    const last = s.queue.at(-1);
    if (equipper && last?.kind === 'enterBattle') last.equipTo = equipper;
    if (zoneSrc && zoneThen) s.queue.push(...this.effectTasks(player, zoneSrc, zoneThen));
    this.run();
  }

  private picksOwnShields(player: PlayerId): boolean {
    return activeStatics(this.s, this.reg).some((a) => a.static.type === 'chooseOwnShields' && (a.controller === player) === !a.static.foe);
  }

  /** バトル中だけ加わるパワー（「バトル中、パワーを+N」・ハンティング） */
  /** 別のコストでカードを使う（リサイクル・ギャラクシールド・フシギバース・B・A・D など） */
  private playAlt(player: PlayerId, iid: string, idx: number, manaIids: string[] | undefined, sacrifice: string[], evolveOn?: string): void {
    const s = this.s;
    const inst = s.cards[iid];
    const alt = inst && inst.owner === player ? altPlaysOf(s, this.reg, iid)[idx] : undefined;
    if (!alt) throw new IllegalAction('その使い方はできません');
    if (!canPlayAlt(s, this.reg, player, iid, idx, sacrifice)) throw new IllegalAction(`${alt.name}は今は使えません`);
    if (s.phase === 'charge') {
      s.phase = 'main';
      this.emit({ type: 'PHASE_CHANGED', phase: 'main' });
    }
    if (alt.evolve) {
      const bases = evolutionBases(s, this.reg, player, iid);
      evolveOn ??= bases[0];
      if (!bases.includes(evolveOn)) throw new IllegalAction('そのクリーチャーには進化できません');
    }
    this.payAlt(player, iid, alt, manaIids, sacrifice, false, alt.evolve ? evolveOn : undefined);
    this.run();
  }

  /** 別のコストを支払い、カードを使う処理をキューに積む */
  private payAlt(player: PlayerId, iid: string, alt: AltPlay, manaIids: string[] | undefined, sacrifice: string[], front = false, evolveOn?: string): void {
    const s = this.s;
    const inst = s.cards[iid];
    const d = def(s, this.reg, iid);
    const pay = altPayment(s, this.reg, player, iid, alt, manaIids, sacrifice);
    if (!pay) throw new IllegalAction(`マナが足りません（${alt.name}）`);
    const cost = altCost(s, this.reg, player, iid, alt, sacrifice);
    this.tapPay(pay);
    inst.paidMana = pay.length;
    if (pay.length && (alt.twin || alt.kingSpell || d.type === 'spell')) (s.usedThisTurn ??= []).push(`paidspell:${player}`);
    const P = s.players[player];
    if (P.useDiscounts) P.useDiscounts = P.useDiscounts.filter((u) => u.altName !== alt.name);
    if (alt.onceKey) (s.usedThisTurn ??= []).push(alt.onceKey);
    if (alt.cost === undefined) for (const src of oncePerTurnCostMods(s, this.reg, player, iid, alt.twin ? 'twin' : 'main')) (s.usedThisTurn ??= []).push(`cmod:${src}`);
    this.log(`${alt.twin && d.twin ? d.twin.name : d.name} を${alt.name}で使う（${cost}マナ）`, player);
    const tasks: Task[] = [];
    // フシギバース：自分のクリーチャーを1体タップしてマナゾーンに置く
    if (alt.fushigi && sacrifice[0]) tasks.push({ kind: 'leave', iid: sacrifice[0], to: 'mana', cause: 'effect', tapped: true });
    // マナのかわりのコスト：カードを動かしてから出す（唱える）
    if (alt.payFirst) tasks.push(...this.effectTasks(player, iid, alt.payFirst.map((e) => (e.type === 'paySuzaku' && evolveOn ? { ...e, keep: evolveOn } : e))));
    this.emit({ type: 'CARD_PLAYED', player, iid });
    if (alt.twin) {
      // 輪廻∞：呪文側を、バトルゾーンに置いたまま唱える
      tasks.push(...this.effectTasks(player, iid, [{ type: 'castOwnTwin' }]));
    } else if (alt.toShield) {
      // ギャラクシールド：表向きでシールドゾーンに置く
      this.moveCard(iid, 'shield', { faceUp: true });
      this.log(`${d.name} を表向きでシールドゾーンに置いた`, player);
    } else if (alt.toHyperspatial) {
      // パンドラ・シフト：超次元ゾーンに置く（「超次元ゾーンに置かれた時」の能力が誘発する）
      this.moveCard(iid, 'hyperspatial');
      this.log(`${d.name} を超次元ゾーンに置いた`, player);
    } else if (alt.kingSpell) {
      // 合体呪文：もう1種のセルはマナゾーンのものを優先する（唱えた後もマナに残る）
      const own = [...P.zones.mana, ...handCards(s, player)];
      const cells = [iid, ...alt.kingSpell.filter((n) => n !== d.name).map((n) => own.find((x) => x !== iid && def(s, this.reg, x).name === n)!)];
      this.noteUse(player, iid);
      this.emit({ type: 'SPELL_CAST', player, iid });
      tasks.push(...(d.twin?.abilities ?? []).filter((ab) => ab.when === 'onCast').flatMap((ab) => this.abilityTasks(ab, player, iid)), ...this.effectTasks(player, iid, [{ type: 'kingSpellDone', cells }]));
    } else if (alt.king) {
      inst.king = true;
      tasks.push({ kind: 'enterBattle', player, iid, summoned: true, paid: true, byAlt: alt.name }, ...this.effectTasks(player, iid, [{ type: 'kingCombine', cells: alt.cells }]));
    } else if (d.type === 'spell') {
      // 唱え終わったら墓地（または山札の下）へ置くため、いったん手札を経由する
      const from = inst.zone;
      if (inst.zone !== 'hand') this.moveCard(iid, 'hand');
      // ワンダブル：呪文側の効果も使う
      if (alt.both) tasks.push(...(d.twin?.abilities ?? []).filter((ab) => ab.when === 'onCast').flatMap((ab) => this.abilityTasks(ab, player, iid)));
      tasks.push({ kind: 'castSpell', player, iid, side: 'main', from, ...(pay.length ? { paid: true } : {}), byAlt: alt.name, ...(alt.spellAfter ? { after: alt.spellAfter } : {}) });
    } else {
      tasks.push({
        kind: 'enterBattle',
        player,
        iid,
        ...(isCreatureType(d.type) ? { summoned: true } : {}),
        paid: true,
        byAlt: alt.name,
        ...(evolveOn ? { evolveOn } : {}),
        ...(alt.tapped ? { tapped: true } : {}),
        ...(alt.endOfTurn ? { endOfTurn: alt.endOfTurn } : {}),
        ...(alt.speed ? { grant: { keywords: { speedAttacker: true }, by: player } } : {}),
        ...(alt.speedPlayers ? { grant: { keywords: { attackPlayersOnEnterTurn: true }, by: player } } : {}),
      });
    }
    if (alt.then) tasks.push(...this.effectTasks(player, iid, alt.then));
    if (front) this.insertFront(...tasks);
    else s.queue.push(...tasks);
  }

  /** 「自分の他のジャイアントが相手のクリーチャーとバトルする時、かわりにこのクリーチャーにバトルさせてもよい」：かわりにバトルできるクリーチャーと、置き換える側 */
  private battleSubstitute(attacker: string, defender: string): { source: string; side: 'attacker' | 'defender'; forced?: boolean; choices?: string[]; tap?: boolean } | null {
    const s = this.s;
    for (const [side, me, opp] of [['attacker', attacker, defender], ['defender', defender, attacker]] as const) {
      const owner = s.cards[me].owner;
      if (s.cards[opp].owner === owner) continue;
      // このクリーチャー自身のバトルを、他のクリーチャーに任せる
      const d = activeStatics(s, this.reg).find((x) => x.static.type === 'battleSubstitute' && !!x.static.delegate && x.source === me);
      if (d && d.static.type === 'battleSubstitute') {
        const filter = d.static.delegate;
        const choices = battleCards(s, this.reg, owner).filter((c) => c !== me && c !== opp && matchFilter(s, this.reg, c, filter, me));
        if (choices.length) return { source: me, side, choices };
      }
      const a = activeStatics(s, this.reg).find(
        (x) => x.static.type === 'battleSubstitute' && !x.static.delegate && x.controller === owner && x.source !== me && x.source !== opp && !(x.static.tap && s.cards[x.source]?.tapped) && s.cards[x.source]?.zone === 'battle' && matchFilter(s, this.reg, me, x.static.filter, x.source),
      );
      if (a && a.static.type === 'battleSubstitute') return { source: a.source, side, forced: !!a.static.forced, tap: !!a.static.tap };
    }
    return null;
  }

  private battleBonus(iid: string, opp: string): number {
    const kw = keywords(this.s, this.reg, iid);
    let bonus = kw.battlePower ?? 0;
    const times = kw.battlePowerTimesVsMulti && def(this.s, this.reg, opp).civilizations.length > 1 ? kw.battlePowerTimesVsMulti : 1;
    // パワード・ブロッカー：ブロック中だけ
    if (kw.blockPower && this.s.combat?.blocker === iid) bonus += kw.blockPower;
    // 「ゼニスとバトル中、パワーを+N」
    if (kw.battlePowerVs?.hasKeyword && keywords(this.s, this.reg, opp)[kw.battlePowerVs.hasKeyword]) bonus += kw.battlePowerVs.amount;
    else if (kw.battlePowerVs?.notMulticolor) {
      if (def(this.s, this.reg, opp).civilizations.length < 2) bonus += kw.battlePowerVs.amount;
    } else if (kw.battlePowerVs?.civilizations) {
      if (def(this.s, this.reg, opp).civilizations.some((c) => kw.battlePowerVs!.civilizations!.includes(c))) bonus += kw.battlePowerVs.amount;
    } else if (kw.battlePowerVs && !kw.battlePowerVs.hasKeyword && def(this.s, this.reg, opp).races.some((r) => (kw.battlePowerVs!.races ?? [kw.battlePowerVs!.race]).some((x) => r.includes(x)))) bonus += kw.battlePowerVs.amount;
    if (kw.hunting) {
      const owner = this.s.cards[iid].owner;
      bonus += 1000 * battleCards(this.s, this.reg, owner).filter((b) => def(this.s, this.reg, b).races.some((r) => r.includes('ハンター'))).length;
    }
    if (times > 1) bonus += (power(this.s, this.reg, iid) + bonus) * (times - 1);
    return bonus;
  }

  private attack(player: PlayerId, attacker: string, target: AttackTarget): void {
    const s = this.s;
    const legal = attackTargets(s, this.reg, player, attacker);
    const ok = legal.some((t) => t.kind === target.kind && (t.kind === 'player' || (target.kind === 'creature' && t.iid === target.iid)));
    if (!ok) throw new IllegalAction('その攻撃はできません');
    if (s.phase !== 'attack') {
      s.phase = 'attack';
      this.emit({ type: 'PHASE_CHANGED', phase: 'attack' });
    }
    s.cards[attacker].tapped = true;
    s.cards[attacker].attackedTurn = s.turn;
    s.cards[attacker].brokeThisAttack = 0;
    // このクリーチャーがこのターンに攻撃した回数（「最初の攻撃の終わりに」）
    (s.usedThisTurn ??= []).push(`atk:${attacker}`);
    // 攻撃した時のパワー（「このターン、パワー12000以上で攻撃していた自分のクリーチャーがいなければ」）
    s.usedThisTurn.push(`atkpow:${player}:${power(s, this.reg, attacker)}`, `atkn:${player}:${attacker}`);
    if (target.kind === 'player') s.usedThisTurn.push(`atme:${other(player)}:${attacker}:${s.usedThisTurn.length}`);
    s.players[player].attacksThisTurn = (s.players[player].attacksThisTurn ?? 0) + 1;
    this.emit({ type: 'CREATURE_TAPPED', iid: attacker });
    const sClass = sClassCards(s, this.reg, player);
    if (keywords(s, this.reg, attacker).attackSilence) s.usedThisTurn.push(`silence:${other(player)}`);
    // 「自分の他のアンタップしているクリーチャーを2体タップしなければ、攻撃できない」
    const tapCost = keywords(s, this.reg, attacker).tapOthersToAttack;
    if (tapCost) s.queue.push(...this.effectTasks(player, attacker, [{ type: 'tap', target: { owner: 'self', zone: 'battle', count: tapCost, filter: { cardType: 'creature', excludeSelf: true, untapped: true } } }]));
    const discardCost = keywords(s, this.reg, attacker).discardToAttack;
    if (discardCost) s.queue.push(...this.effectTasks(player, attacker, [{ type: 'move', target: { owner: 'self', zone: 'hand', count: discardCost }, to: 'graveyard' }]));
    const killCost = keywords(s, this.reg, attacker).destroyOthersToAttack;
    if (killCost) s.queue.push(...this.effectTasks(player, attacker, [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: killCost, filter: { cardType: 'creature', excludeSelf: true } } }]));
    s.combat = { attacker, attackingPlayer: player, target, ...(sClass.length ? { sClassEligible: sClass } : {}) };
    const tname = target.kind === 'player' ? s.players[other(player)].name : this.name(target.iid);
    this.log(`${this.name(attacker)} が ${tname} を攻撃`, player);
    this.emit({ type: 'ATTACK_DECLARED', player, attacker, target });
    const picker = activeStatics(s, this.reg).find((a) => a.static.type === 'chooseAttackTarget' && a.controller === other(player));
    if (picker) s.queue.push(...this.effectTasks(picker.controller, picker.source, [{ type: 'pickAttackTarget' }]));
    s.queue.push({ kind: 'attackSwap', player }, { kind: 'kirifudash', player, timing: 'ownAttack' }, { kind: 'blockStep', attacker, defender: other(player) }, { kind: 'attackResolve', attacker }, { kind: 'attackEnd', attacker });
    this.run();
  }

  private respond(player: PlayerId, r: Response): void {
    const p = this.s.pending;
    if (!p) throw new IllegalAction('選択待ちではありません');
    if (p.player !== player) throw new IllegalAction('相手の選択待ちです');
    if (p.kind === 'selectCards') {
      const sel = r.selected ?? [];
      if (new Set(sel).size !== sel.length || sel.some((x) => !p.candidates.includes(x))) throw new IllegalAction('選択できないカードが含まれています');
      if (sel.length < p.min || sel.length > p.max) throw new IllegalAction(p.min === p.max ? `${p.min}枚選んでください` : `${p.min}〜${p.max}枚選んでください`);
    } else if (p.kind === 'block') {
      const sel = r.selected ?? [];
      if (sel.length > 1 || sel.some((x) => !p.blockers.includes(x))) throw new IllegalAction('ブロックできないクリーチャーです');
    } else if (p.kind === 'chooseMode') {
      const i = Number(r.selected?.[0]);
      if (!Number.isInteger(i) || i < 0 || i >= p.options.length) throw new IllegalAction('選択肢を選んでください');
    } else if (r.accept === undefined) {
      throw new IllegalAction('はい／いいえを選んでください');
    }
    this.s.pending = null;
    this.response = r;
    this.run();
  }

  // ───────────────────────── 効果処理キュー ─────────────────────────
  run(): void {
    const s = this.s;
    this.flushTriggers();
    // ルール：止められない処理が無限に繰り返されたら引き分け。例外で止めると画面が操作できなくなるので、対戦を終わらせる
    let guard = 0;
    const loop = (): boolean => {
      if (++guard <= 2000) return false;
      s.queue = [];
      s.waiting = [];
      this.gameOver(null, '終わらない処理の繰り返し（引き分け）');
      return true;
    };
    for (;;) {
      while (!s.pending && s.gameOverReason === null && s.queue.length > 0) {
        if (loop()) break;
        const task = s.queue.shift()!;
        const waiting = this.exec(task);
        if (waiting) {
          s.queue.unshift(task);
          break;
        }
        this.flushTriggers();
        this.checkStateBased();
      }
      this.response = null;
      this.checkStateBased();
      // パワー0以下で破壊が積まれたら続けて処理する
      if (!s.pending && s.gameOverReason === null && s.queue.length > 0 && s.queue[0].kind === 'leave' && !loop()) {
        this.flushTriggers();
        continue;
      }
      break;
    }
    if (!s.pending && !s.queue.length) delete s.chained;
  }

  private insertFront(...tasks: Task[]): void {
    this.s.queue.unshift(...tasks);
  }

  private flushTriggers(): void {
    const s = this.s;
    if (!s.waiting?.length) return;
    // ルール：解決中の能力（呪文）が終わるまで、次の能力は解決しない。S・トリガーは待っている能力より先に使う
    if (s.queue.some((t) => t.kind === 'abilityEnd' || t.kind === 'shieldTrigger' || t.kind === 'orderShieldTriggers' || t.kind === 'pickTrigger')) return;
    // ルール：カードを使う処理（呪文を唱える・バトルゾーンに出す）の途中でも割り込まない。「唱えた時」などは呪文の解決後
    if (s.queue[0]?.kind === 'castSpell' || s.queue[0]?.kind === 'enterBattle') return;
    // ルール：侵略・革命チェンジなども「攻撃する時」の能力と同じタイミング。どちらを先にするかはターンプレイヤーが選ぶ
    const head = s.queue[0];
    if (s.combat?.swapFirst || s.queue.some((t) => t.kind === 'attackSwapOrder')) return;
    if (head?.kind === 'attackSwap' && !head.ordered && s.combat && attackSwapCandidates(s, this.reg, head.player, s.combat.attacker).length) {
      if (s.waiting.some((g) => g.controller === s.activePlayer)) this.insertFront({ kind: 'attackSwapOrder', player: head.player });
      else s.combat.swapFirst = true;
      return;
    }
    // ルール：ターンプレイヤーの能力をすべて解決してから、相手の能力を解決する
    const player = s.waiting.some((g) => g.controller === s.activePlayer) ? s.activePlayer : other(s.activePlayer);
    this.insertFront({ kind: 'pickTrigger', player });
  }

  /** 手札（墓地）にある間の誘発：条件に合うカードごとに、使うか聞く処理を解決待ちに加える */
  private faceDownUntapped(player: PlayerId): string[] {
    return this.s.players[player].zones.mana.filter((m) => !this.s.cards[m].tapped && this.s.cards[m].faceUp === false);
  }

  private offerHandTriggers(player: PlayerId, match: (ht: HandTrigger, iid: string) => boolean, eventIid?: string): void {
    const s = this.s;
    for (const z of ['hand', 'graveyard', 'mana', 'shield', 'hyperspatial'] as const) {
      for (const h of [...s.players[player].zones[z]]) {
        for (const ht of def(s, this.reg, h).handTriggers ?? []) {
          // 超次元ゾーンのその他の誘発は fireHyperspatialTriggers で見る
          if (z === 'hyperspatial' && ht.when !== 'ownTurnStart') continue;
          if (!(ht.zones ?? ['hand']).includes(z) || !match(ht, h)) continue;
          if (ht.condition && !evalCondition(s, this.reg, player, ht.condition, false, h)) continue;
          if (ht.oncePerAttack && s.combat?.ninjaUsed?.includes(player)) continue;
          if (ht.onceKey && s.combat?.usedKeys?.includes(`${player}:${ht.onceKey}`)) continue;
          if (graveManaLocked(s, this.reg, h)) continue;
          if (ht.tapFaceDown && this.faceDownUntapped(player).length < ht.tapFaceDown) continue;
          if (ht.payMana && !payMana(s, this.reg, player, ht.payMana.amount, ht.payMana.civs ?? [])) continue;
          if (ht.afterAttack) {
            // 攻撃の後：その攻撃の「攻撃の終わり」のあとに、出す処理を積む
            s.afterAttackPlays = [...(s.afterAttackPlays ?? []), { player, iid: h }];
            continue;
          }
          // ニンジャ・チェンジ：入れ替えられる自分のクリーチャーがいる時だけ
          if (ht.ninjaChange) {
            const f = ht.ninjaChange;
            if (battleCards(s, this.reg, player).some((b) => matchFilter(s, this.reg, b, f))) this.addTrigger(player, h, this.effectTasks(player, h, [{ type: 'ninjaChange', iid: h, filter: f }]));
            continue;
          }
          // 革命0トリガー：手札から見せて、このカードの効果を使ってもよい
          if (ht.effects && ht.forced) {
            this.addTrigger(player, h, this.effectTasks(player, h, bindEvent(ht.effects, eventIid)));
            continue;
          }
          if (ht.effects) {
            const cutIn = ht.cutIn ?? '革命0トリガー';
            this.addTrigger(player, h, this.effectTasks(player, h, [{ type: 'optional', effects: bindEvent(ht.effects, eventIid).map((x) => (x.type === 'sabakiZ' ? { ...x, iid: eventIid } : x)), ...(cutIn ? { cutIn } : {}) }]));
            continue;
          }
          this.addTrigger(
            player,
            h,
            this.effectTasks(player, h, [
              {
                type: 'handPlay',
                iid: h,
                ...(ht.tapFaceDown ? { tapFaceDown: ht.tapFaceDown } : {}),
                ...(ht.endOfTurn ? { endOfTurn: ht.endOfTurn } : {}),
                ...(ht.oncePerAttack ? { ninja: true } : {}),
                ...(ht.spellAfter ? { spellAfter: ht.spellAfter } : {}),
                ...(ht.onceKey ? { onceKey: ht.onceKey } : {}),
                ...(ht.debt ? { debt: ht.debt } : {}),
              },
            ]),
          );
        }
      }
    }
  }

  /** アンタップできる枚数に上限がある時、どのマナをアンタップするか（文明がばらけるように選ぶ） */
  private pickManaToUntap(cands: string[], max: number): string[] {
    const out: string[] = [];
    const seen = new Set<string>();
    const civs = (iid: string) => this.reg[this.s.cards[iid].cardId]?.civilizations ?? [];
    for (const iid of cands) {
      if (out.length >= max) break;
      if (civs(iid).some((c) => !seen.has(c))) {
        out.push(iid);
        civs(iid).forEach((c) => seen.add(c));
      }
    }
    for (const iid of cands) if (out.length < max && !out.includes(iid)) out.push(iid);
    return out;
  }

  /** 無月の門などの素材の候補：自分のバトルゾーン（フィールドを含む）・墓地の、条件に合うカード */
  private gateCandidates(player: PlayerId, self: string, filter: CardFilter, zone: 'battle' | 'graveyard'): string[] {
    const s = this.s;
    const list = zone === 'battle' ? battleAndFields(s, this.reg, player) : s.players[player].zones.graveyard;
    return list.filter((x) => x !== self && matchFilter(s, this.reg, x, filter));
  }

  /** pending: これから墓地に置かれるカード（唱えている呪文。誘発を解決する時には墓地にある） */
  private gateReady(player: PlayerId, iid: string, g: ZoneGate, pending?: string): boolean {
    const m = g.materials;
    if (!m) return true;
    const b = this.gateCandidates(player, iid, m.filter, 'battle').length;
    const extra = pending && this.s.cards[pending]?.zone !== 'graveyard' && matchFilter(this.s, this.reg, pending, m.filter) ? 1 : 0;
    const gr = this.gateCandidates(player, iid, m.filter, 'graveyard').length + extra;
    return m.total !== undefined ? b + gr >= m.total : b >= (m.battle ?? 0) && gr >= (m.graveyard ?? 0);
  }

  /** 手札・墓地にあるカードの「ゾーンからの誘発」（無月の門・ドゥベルなど）を、出来事に合わせて解決待ちに加える */
  private fireZoneGates(player: PlayerId, on: ZoneGate['on'][number], subject?: string): void {
    const s = this.s;
    for (const z of ['hand', 'graveyard'] as const) {
      for (const h of [...s.players[player].zones[z]]) {
        if (h === subject) continue;
        (def(s, this.reg, h).zoneGates ?? []).forEach((g, gate) => {
          if (!g.on.includes(on) || !g.zones.includes(z)) return;
          if (subject && g.subject && !matchFilter(s, this.reg, subject, g.subject)) return;
          if (!this.gateReady(player, h, g, on === 'spell' ? subject : undefined)) return;
          this.addTrigger(player, h, this.effectTasks(player, h, [{ type: 'optional', effects: [{ type: 'zoneGate', gate }] }]));
        });
      }
    }
  }

  /** 無月の門：素材を選び、その上にこのクリーチャーを重ねて召喚する。素材がなければそのまま出す */
  private execZoneGate(controller: PlayerId, source: string, gate: number): boolean {
    const s = this.s;
    const inst = s.cards[source];
    const g = def(s, this.reg, source).zoneGates?.[gate];
    if (!inst || !g || !(g.zones as string[]).includes(inst.zone)) return false;
    const m = g.materials;
    if (!m) {
      this.insertFront({ kind: 'enterBattle', player: controller, iid: source, ...(g.tapped ? { tapped: true } : {}) });
      this.log(`${this.name(source)} の能力：${inst.zone === 'graveyard' ? '墓地' : '手札'}からバトルゾーンに出す`, controller);
      return false;
    }
    const steps: { zones: ('battle' | 'graveyard')[]; n: number }[] =
      m.total !== undefined ? [{ zones: ['battle', 'graveyard'], n: m.total }] : [{ zones: ['battle'], n: m.battle ?? 0 }, { zones: ['graveyard'], n: m.graveyard ?? 0 }];
    const prog = (inst.gateProgress ??= { step: 0, picks: [] });
    while (prog.step < steps.length) {
      const st = steps[prog.step];
      const cands = st.zones.flatMap((z) => this.gateCandidates(controller, source, m.filter, z)).filter((x) => !prog.picks.includes(x));
      if (cands.length < st.n) {
        delete inst.gateProgress;
        this.log(`${this.name(source)}：重ねるカードが足りない`, controller);
        return false;
      }
      if (cands.length > st.n) {
        const r = this.takeResponse();
        const sel = r?.selected?.filter((x) => cands.includes(x)) ?? [];
        if (!r || sel.length !== st.n) {
          const where = st.zones.length > 1 ? 'バトルゾーンと墓地' : st.zones[0] === 'battle' ? 'バトルゾーン' : '墓地';
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${g.label}：${this.name(source)} の下に重ねるカードを${where}から${st.n}枚選んでください`, candidates: cands, min: st.n, max: st.n };
          return true;
        }
        prog.picks.push(...sel);
      } else prog.picks.push(...cands);
      prog.step++;
    }
    const picks = prog.picks;
    delete inst.gateProgress;
    this.log(`${this.name(source)} の${g.label}：${picks.length}枚の上に重ねて召喚`, controller);
    this.insertFront({ kind: 'enterBattle', player: controller, iid: source, evolveFrom: picks, summoned: true, paid: true });
    if (g.mugetsu) this.fireZoneGates(controller, 'gateUsed', source);
    return false;
  }

  /** 誘発した能力を、解決待ちに加える */
  /** ガチンコ・ジャッジで見せるカードのコスト（gachinkoCostUp を足す） */
  private gachinkoCost(p: PlayerId, iid: string): number {
    return activeStatics(this.s, this.reg).reduce((n, a) => (a.static.type === 'gachinkoCostUp' && a.controller === p && (!a.static.filter || matchFilter(this.s, this.reg, iid, a.static.filter, a.source)) ? n + a.static.amount : n), def(this.s, this.reg, iid).cost);
  }

  /** 見せたカードを山札の下に置く。gachinkoToMana があれば、マナゾーンに置くか聞く */
  private gachinkoBottom(p: PlayerId, iid: string): void {
    this.moveCard(iid, 'deck', { toTop: false });
    const a = activeStatics(this.s, this.reg).find((x) => x.static.type === 'gachinkoToMana' && x.controller === p);
    if (a) this.insertFront(...this.effectTasks(p, a.source, [{ type: 'optional', effects: [{ type: 'move', target: { owner: 'self', zone: 'deck', count: 'all', iids: [iid] }, to: 'mana' }] }]));
  }

  private addTrigger(controller: PlayerId, source: string, tasks: Task[]): void {
    if (tasks.length) (this.s.waiting ??= []).push({ controller, source, tasks });
  }

  /** 解決待ちの能力から1つ選んで解決を始める。同時に待っている自分の能力が2つ以上あれば、その持ち主が順番を選ぶ */
  private execPickTrigger(player: PlayerId): boolean {
    const s = this.s;
    const all = s.waiting ?? [];
    const mine = all.filter((g) => g.controller === player);
    if (!mine.length) return false;
    let pick = mine[0];
    // 同じカードの同じ能力どうしは、どれから処理しても同じなので聞かない
    const key = (g: TriggerGroup) => `${s.cards[g.source]?.cardId}|${JSON.stringify(g.tasks).split(g.source).join('#')}`;
    if (new Set(mine.map(key)).size > 1) {
      const r = this.takeResponse();
      if (!r) {
        const labels = mine.map((g) => `${cardLabel(s, this.reg, g.source, player)}：${describeTrigger(g)}`);
        const options = labels.map((l, i) => (labels.filter((x) => x === l).length > 1 ? `${l}（${labels.slice(0, i + 1).filter((x) => x === l).length}つ目）` : l));
        s.pending = { kind: 'chooseMode', player, source: mine[0].source, prompt: '同時に誘発した能力があります。先に処理する能力を選んでください', options };
        return true;
      }
      pick = mine[Number(r.selected?.[0])] ?? pick;
    }
    s.waiting = all.filter((g) => g !== pick);
    this.insertFront(...pick.tasks, { kind: 'abilityEnd' });
    // 連鎖が長く続いたら、止まって1つずつ確認する（終わらない連鎖でも画面が固まらない）。CPU は確認せず、上限で引き分け
    const chain = (s.chained = (s.chained ?? 0) + 1) > CHAIN_PAUSE && !s.players[player].isCpu;
    if (s.players[player].stepTriggers || chain) this.insertFront({ kind: 'stepTrigger', player, source: pick.source, label: `${cardLabel(s, this.reg, pick.source, player)}：${describeTrigger(pick)}`, ...(chain ? { chain } : {}) });
    return false;
  }

  private takeResponse(): Response | null {
    const r = this.response;
    this.response = null;
    return r;
  }

  /** 「捨てるかわりに出してもよい」に当たるカードは、手札に残して後で聞く */
  private holdDiscard(player: PlayerId, iid: string, by: { player: PlayerId; source: string }): boolean {
    const s = this.s;
    const d = def(s, this.reg, iid);
    if (!isCreatureType(d.type)) return false;
    for (const a of activeStatics(s, this.reg)) {
      if (a.controller !== player || a.static.type !== 'discardToBattle' || d.cost > a.static.maxCost || s.usedThisTurn?.includes(`discardSwap:${a.source}`)) continue;
      (s.discardHold ??= { player, iids: [], maxCost: a.static.maxCost, by }).iids.push(iid);
      return true;
    }
    return false;
  }

  /** このターンに、そのプレイヤーがはじめて使ったカードを覚える */
  private noteUse(player: PlayerId, iid: string): void {
    const used = (this.s.usedThisTurn ??= []);
    if (!used.some((k) => k.startsWith(`first:${player}:`))) used.push(`first:${player}:${iid}`);
  }

  private effectTasks(controller: PlayerId, source: string, effects: EffectDef[]): Task[] {
    return effects.map((effect): Task => ({ kind: 'effect', controller, source, effect }));
  }

  /** 入力待ちになったら true */
  private exec(task: Task): boolean {
    const s = this.s;
    switch (task.kind) {
      case 'phase':
        this.runPhase(task.phase);
        return false;

      case 'elseMana':
        // shortcut: manaToBattle で出せなかった時だけ残っている。深淵から直接マナへ置く
        if (s.cards[task.iid]?.zone === 'abyss') {
          const owner = s.cards[task.iid].owner;
          s.players[owner].zones.abyss.splice(s.players[owner].zones.abyss.indexOf(task.iid), 1);
          s.cards[task.iid].zone = 'mana';
          s.players[owner].zones.mana.push(task.iid);
        }
        return false;

      case 'costPick': {
        const cands = foeCutCandidates(s, this.reg, task.player).filter((x) => {
          s.cards[task.iid].costFoe = x;
          const ok = !!choosePayment(s, this.reg, task.player, task.iid, undefined, task.side);
          delete s.cards[task.iid].costFoe;
          return ok;
        });
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: task.player, source: task.iid, prompt: `${this.name(task.iid)}：コストを少なくする相手のクリーチャーを選んでください`, candidates: cands, min: 1, max: 1, harmful: false };
          return true;
        }
        const foe = r.selected?.[0];
        if (!foe || !cands.includes(foe)) return false;
        s.cards[task.iid].costFoe = foe;
        this.triggerFrom(foe, 'onTargeted');
        const manual = task.manaIids && choosePayment(s, this.reg, task.player, task.iid, task.manaIids, task.side) ? task.manaIids : undefined;
        this.playCard(task.player, task.iid, undefined, manual, task.side, [], undefined, true);
        return false;
      }

      case 'turnSwitch':
        this.turnSwitch();
        return false;

      case 'effect': {
        const loser = task.shieldAsked ? null : this.discardingPlayer(task.controller, task.effect);
        if (loser !== null && loser !== s.activePlayer && handCards(s, loser).length) {
          const guard = activeStatics(s, this.reg).find((a) => a.static.type === 'discardShield' && a.controller === loser);
          if (guard) {
            this.insertFront({ kind: 'effect', controller: loser, source: guard.source, effect: { type: 'askDiscardShield', effect: task.effect, by: { controller: task.controller, source: task.source } } });
            return false;
          }
        }
        const before = new Set(s.queue);
        this.acting = task.controller;
        const waiting = this.execEffect(task.controller, task.source, task.effect);
        this.acting = undefined;
        // 効果で離れるカードに、その効果を使ったプレイヤーを覚えさせる（「相手のカードの効果によって離れない」）
        for (const t of s.queue) if (!before.has(t) && t.kind === 'leave') {
          if (t.byPlayer === undefined) t.byPlayer = task.controller;
          if (t.cause === 'destroy') t.effectSource ??= task.source;
        }
        if (s.discardHold) {
          const { player, iids, maxCost, by } = s.discardHold;
          delete s.discardHold;
          this.insertFront(...this.effectTasks(player, iids[0], [{ type: 'discardSwap', iids, maxCost, ...(by ? { by } : {}) }]));
        }
        // 「〜してもよい。そうしたら、〜」：選んだ枚数を、続きの効果（ifChosen）にこの時点で覚えさせる
        // （間に他の誘発が入って「直前に選んだカード」が変わっても影響しないように）
        if (!waiting && CHOOSING_EFFECTS.has(task.effect.type)) {
          const bound = (x: EffectDef) => (x.type === 'ifChosen' || (x.type === 'repeat' && x.per === 'chosen')) && x.n !== undefined;
          const next = s.queue.find((t) => t.kind === 'effect' && t.source === task.source && t.controller === task.controller && !bound(t.effect));
          if (next?.kind === 'effect' && (next.effect.type === 'ifChosen' || (next.effect.type === 'repeat' && next.effect.per === 'chosen')))
            next.effect = { ...next.effect, n: this.chosenCount(next.effect) };
          // 「それと同じ数の〜が出るまで」：選んだカードを覚える（離れたかどうかは表向きにする時に調べる）
          else if (next?.kind === 'effect' && next.effect.type === 'revealUntil' && next.effect.countChosen && !next.effect.chosen)
            next.effect = { ...next.effect, chosen: [...(s.lastChosen ?? [])] };
        }
        return waiting;
      }

      case 'denyTriggers': {
        const keep = () => (s.waiting ??= []).push(...task.groups);
        const src = s.cards[task.source];
        if (!src || src.zone !== 'battle' || src.owner !== task.player) {
          keep();
          return false;
        }
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'confirm', player: task.player, source: task.source, prompt: `${this.name(task.source)} を破壊して、${this.name(task.subject)} の能力をトリガーさせませんか？` };
          return true;
        }
        if (!r.accept) {
          keep();
          return false;
        }
        this.log(`「ノーン!!」${this.name(task.source)} を破壊して、${this.name(task.subject)} の能力をトリガーさせない`, task.player);
        this.insertFront({ kind: 'leave', iid: task.source, to: 'graveyard', cause: 'destroy' });
        return false;
      }
      case 'confirmOptional': {
        // もう使った「各ターンに一度」の能力は、聞かない
        const only = task.effects[0];
        if (only?.type === 'conditional' && only.condition.type === 'not' && only.condition.condition.type === 'usedThisTurn' && !evalCondition(s, this.reg, task.controller, only.condition, false, task.source)) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'confirm', player: task.controller, source: task.source, prompt: `${this.name(task.source)} の能力を使いますか？` };
          return true;
        }
        if (r.accept) {
          if (task.cutIn) this.emit({ type: 'CUT_IN', player: task.controller, iid: task.source, label: task.cutIn });
          this.insertFront(...this.effectTasks(task.controller, task.source, task.effects));
        } else {
          this.log(`${this.name(task.source)} の能力を使わなかった`, task.controller);
          // 「そうしなければ、〜」
          if (task.otherwise) this.insertFront(...this.effectTasks(task.controller, task.source, task.otherwise));
        }
        return false;
      }

      case 'castSpell': {
        this.noteUse(task.player, task.iid);
        const face = playFace(def(s, this.reg, task.iid), task.side);
        const swap = task.guardAsked ? undefined : activeStatics(s, this.reg).find((a) => a.static.type === 'enterInstead' && a.static.nonCreatureOnly && (a.static.who === 'both' || (a.static.who === 'self') === (a.controller === task.player)) && !(a.static.oncePerTurn && (s.usedThisTurn ?? []).includes(`instead:${a.source}`)));
        if (swap && swap.static.type === 'enterInstead') {
          const r = swap.static.optional ? this.takeResponse() : { accept: true };
          if (!r) {
            s.pending = { kind: 'confirm', player: swap.controller, source: swap.source, prompt: `${this.name(swap.source)}：${face.name} を${ZONE_LABEL[swap.static.to]}に置きますか？` };
            return true;
          }
          if (r.accept) {
            if (swap.static.oncePerTurn) (s.usedThisTurn ??= []).push(`instead:${swap.source}`);
            this.moveCard(task.iid, swap.static.to);
            this.log(`${face.name} は ${this.name(swap.source)} の能力で${ZONE_LABEL[swap.static.to]}に置かれた`, swap.controller);
            return false;
          }
        }
        // メテオバーン（ギガブリザード）：下のカードを1枚墓地に置いて、実行される呪文を墓地に置いてもよい
        const eater = task.eaterAsked ? undefined : [task.player, other(task.player)].flatMap((p) => battleCards(s, this.reg, p)).find((b) => keywords(s, this.reg, b).spellEater && s.cards[b].under.length);
        if (eater) {
          const owner = s.cards[eater].owner;
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'chooseMode', player: owner, source: eater, prompt: `${this.name(eater)}：${face.name} を墓地に置きますか？（下のカードを1枚墓地に置く）`, options: ['使わない', '墓地に置く'] };
            return true;
          }
          task.eaterAsked = true;
          if (Number(r.selected?.[0]) === 1) {
            const u = s.cards[eater].under[s.cards[eater].under.length - 1];
            s.cards[eater].under = s.cards[eater].under.filter((x) => x !== u);
            s.cards[u].zone = 'battle';
            this.moveCard(u, 'graveyard');
            this.emit({ type: 'UNDER_LEFT', iid: eater, card: u });
            this.moveCard(task.iid, 'graveyard');
            this.log(`${face.name} は ${this.name(eater)} の能力で墓地に置かれた`, owner);
            return false;
          }
        }
        // ヒカリスマ：表向きのシールドを裏向きにして、実行される呪文を墓地に置いてもよい
        const guard = task.guardAsked ? undefined : battleCards(s, this.reg, other(task.player)).find((b) => keywords(s, this.reg, b).shieldEater);
        const faceUpShield = guard ? s.players[other(task.player)].zones.shield.find((x) => s.cards[x].faceUp) : undefined;
        if (guard && faceUpShield) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'chooseMode', player: other(task.player), source: guard, prompt: `${this.name(guard)}：${face.name} を墓地に置きますか？（表向きのシールドを1枚裏向きにする）`, options: ['使わない', '墓地に置く'] };
            return true;
          }
          task.guardAsked = true;
          if (Number(r.selected?.[0]) === 1) {
            s.cards[faceUpShield].faceUp = false;
            this.moveCard(task.iid, 'graveyard');
            this.log(`${face.name} は ${this.name(guard)} の能力で墓地に置かれた`, other(task.player));
            return false;
          }
        }
        // 呪文の打ち消し：相手は同じコストのカードを捨てて、この呪文の効果を失わせてよい
        const foe = other(task.player);
        const race = battleCards(s, this.reg, foe).map((b) => keywords(s, this.reg, b).spellCounter).find(Boolean);
        const costs = race && !task.counterAsked ? s.players[foe].zones.hand.filter((h) => def(s, this.reg, h).cost === face.cost && def(s, this.reg, h).races.some((r) => r.includes(race))) : [];
        if (costs.length) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: foe, source: task.iid, prompt: `${face.name}：同じコストの${race}を捨てて、この呪文の効果を失わせますか？`, candidates: costs, min: 0, max: 1 };
            return true;
          }
          task.counterAsked = true;
          const thrown = r.selected?.[0];
          if (thrown && costs.includes(thrown)) {
            this.moveCard(thrown, 'graveyard');
            this.emit({ type: 'CARD_DISCARDED', player: foe, iid: thrown });
            this.moveCard(task.iid, 'graveyard');
            this.log(`${face.name} は効果を失った`, foe);
            return false;
          }
        }
        // メテオバーン：呪文の効果が実行される時、下のカードを1枚墓地に置いて効果を失わせてもよい
        for (const a of activeStatics(s, this.reg)) {
          if (a.static.type !== 'meteorCounterSpell' || task.meteorAsked?.includes(a.source) || !s.cards[a.source].under.length) continue;
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'confirm', player: a.controller, source: a.source, prompt: `${this.name(a.source)}：下のカードを1枚墓地に置いて、${face.name} の効果を失わせますか？`, ...(a.controller === task.player ? { avoid: true } : {}) };
            return true;
          }
          (task.meteorAsked ??= []).push(a.source);
          if (!r.accept) continue;
          this.insertFront(...this.effectTasks(a.controller, a.source, [{ type: 'discardUnder', count: 1 }]));
          this.moveCard(task.iid, 'graveyard');
          this.log(`${face.name} は効果を失った`, a.controller);
          return false;
        }
        // マナゾーンのカードをタップせずに唱えた呪文を数える（「マナゾーンのカードをタップせずに、〜呪文を唱えていて」）
        // 城（G城）は実行しても呪文を唱えたことにならない（「呪文を唱えた時」は誘発せず、唱えた数にも入らない）
        const castle = isCastleDef(this.reg[s.cards[task.iid].cardId]);
        s.cards[task.iid].enteredFree = !task.paid;
        if (!task.paid) delete s.cards[task.iid].paidMana;
        s.cards[task.iid].enteredByAlt = task.byAlt;
        if (!task.paid && !castle) s.players[task.player].freeSpellsThisTurn = (s.players[task.player].freeSpellsThisTurn ?? 0) + 1;
        if (!castle) this.emit({ type: 'SPELL_CAST', player: task.player, iid: task.iid, side: task.side, ...(task.paid ? {} : { free: true }), ...(task.from ? { from: task.from } : {}) });
        const tasks: Task[] = [];
        const ignBy = castle ? null : spellEffectsIgnored(s, this.reg, task.iid, task.side);
        if (ignBy) this.log(`${face.name} の効果は ${cardLabel(s, this.reg, ignBy)} によって無視される`, task.player);
        // 「〜なら、〜」の文は、その文を処理する時に条件を調べる（前の文で置いたカードも数える：「1枚目をマナゾーンに置く。マナゾーンにすべての文明が揃っていれば、さらにもう1枚」）
        const xb = !!s.cards[task.iid].superBack;
        delete s.cards[task.iid].superBack;
        const casts = face.abilities.filter((a) => a.when === 'onCast');
        const holds = (c: Condition) => evalCondition(s, this.reg, task.player, c, false, task.iid);
        const instead = casts.find((a) => a.insteadOfOthersIf && holds(a.insteadOfOthersIf));
        const repeat = casts.find((a) => a.repeatOthersIf);
        const main = instead ? [instead] : casts.filter((a) => !a.insteadOfOthersIf && !a.repeatOthersIf);
        const usable = this.superTriggerLocked(task.player) ? main.filter((a) => !a.superBack) : main;
        if (!ignBy) for (const ab of usable.map((a) => (a.superBack && xb ? { ...a, condition: undefined, optional: true } : a)))
            tasks.push(...(ab.condition && !ab.optional ? this.effectTasks(task.player, task.iid, [{ type: 'conditional', condition: ab.condition, then: ab.effects }]) : this.abilityTasks(ab, task.player, task.iid)));
        if (!ignBy && repeat?.repeatOthersIf) tasks.push(...this.effectTasks(task.player, task.iid, [{ type: 'conditional', condition: repeat.repeatOthersIf, then: [{ type: 'optional', effects: main.flatMap((a) => a.effects) }] }]));
        // 呪文の効果をすべて処理し終えるまで、途中で誘発した能力は解決を待つ
        this.insertFront(...tasks, { kind: 'spellToGrave', iid: task.iid, side: task.side, ...(task.after ? { after: task.after } : {}), ...(task.from ? { from: task.from } : {}) }, { kind: 'abilityEnd' });
        return false;
      }

      case 'spellToGrave': {
        if (s.cards[task.iid]?.zone !== 'hand') return false;
        // 城：自分のシールドを1つ選び、その束に表向きで重ねて要塞化する（シールドがなければ墓地へ）
        if (def(s, this.reg, task.iid).typeLabel === '城') {
          const p = s.cards[task.iid].owner;
          if (s.players[p].zones.shield.length) this.insertFront(...this.effectTasks(p, task.iid, [{ type: 'underShield', target: { owner: 'self', zone: 'shield', count: 1 }, card: task.iid }]));
          else this.moveCard(task.iid, 'graveyard');
          return false;
        }
        // 城（G城）：実行したら、表向きでシールド化される
        if (isCastleDef(this.reg[s.cards[task.iid].cardId])) {
          // 旧「城」：自分のシールドを1つ選び、表向きで付けて要塞化する（シールドがなければ墓地へ）
          if (!this.reg[s.cards[task.iid].cardId].typeLabel?.includes('G城')) {
            const castleOwner = s.cards[task.iid].owner;
            if (!s.players[castleOwner].zones.shield.length) this.moveCard(task.iid, 'graveyard');
            else this.insertFront(...this.effectTasks(castleOwner, task.iid, [{ type: 'underShield', target: { owner: 'self', zone: 'shield', count: 1 }, card: task.iid }]));
            return false;
          }
          this.moveCard(task.iid, 'shield', { faceUp: true });
          this.log(`${this.name(task.iid)} を表向きでシールド化した`, s.cards[task.iid].owner);
          this.castlePlaced(s.cards[task.iid].owner);
          return false;
        }
        // 唱えた後の「墓地のかわりに〜」（置換効果）。2つ以上あてはまる時は、持ち主がどれを使うか選ぶ
        const owner = s.cards[task.iid].owner;
        const d = def(s, this.reg, task.iid);
        const kw = task.side === 'twin' ? d.twin?.keywords : d.keywords;
        const charger = kw?.charger || kw?.crystalCharger || kw?.chargerTapped || activeStatics(s, this.reg).some((a) => a.static.type === 'spellsCharger' && a.controller === owner);
        const opts: { label: string; optional?: boolean; apply: () => void }[] = [];
        const duelist = kw?.spellUnderName ? battleAndFields(s, this.reg, owner).find((x) => this.name(x).includes(kw.spellUnderName!)) : undefined;
        if (duelist)
          opts.push({
            label: 'デュエリストの下に置く',
            apply: () => {
              this.putUnder(task.iid, duelist, owner);
              this.log(`${this.name(task.iid)} を ${this.name(duelist)} の下に置いた`, owner);
              const race = def(s, this.reg, task.iid).races.find((r) => kw!.spellUnderName!.includes(r));
              if (race) this.insertFront(...this.effectTasks(owner, duelist, [{ type: 'duelistLink', race }]));
            },
          });
        if (kw?.spellToBattle) {
          this.insertFront({ kind: 'enterBattle', player: owner, iid: task.iid });
          return false;
        }
        if (kw?.spellToShieldDown) {
          this.moveCard(task.iid, 'shield');
          this.log(`${this.name(task.iid)} を裏向きでシールドに加えた`, owner);
          this.insertFront(...this.effectTasks(owner, task.iid, [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'graveyard' }]));
          return false;
        }
        if (kw?.spellToShieldTop && (task.from ?? 'hand') === 'hand' && s.players[owner].zones.shield.length)
          opts.push({
            label: 'シールドの上に置く',
            apply: () => this.insertFront(...this.effectTasks(owner, task.iid, [{ type: 'underShield', target: { owner: 'self', zone: 'shield', count: 1 }, card: task.iid }])),
          });
        if (kw?.spellToShield && (task.from ?? 'hand') === 'hand')
          opts.push({
            label: 'シールドに置く',
            apply: () => {
              this.moveCard(task.iid, 'shield', { faceUp: true });
              this.log(`${this.name(task.iid)} を表向きでシールドに置いた`, owner);
            },
          });
        // 「それを唱えた後、墓地のかわりに山札の下に置く」
        // 「唱えた後、墓地に置くかわりに自分の手札に加える」（唱えている間は手札を経由しているので、そのまま残す）
        // shortcut: S・トリガー以外でシールドから唱えた呪文も区別しない。区別が必要になったら castSpell に印を足す
        if (task.from === 'shield' && activeStatics(s, this.reg).some((a) => a.static.type === 'triggerSpellToHand' && a.controller === owner)) opts.push({ label: '手札に戻す', apply: () => this.log(`${this.name(task.iid)} を手札に戻した`, owner) });
        if (task.after === 'hand') opts.push({ label: '手札に加える', apply: () => this.log(`${this.name(task.iid)} を手札に加えた`, owner) });
        if (task.after === 'shield') opts.push({ label: '表向きでシールドに置く', apply: () => { this.moveCard(task.iid, 'shield', { faceUp: true }); this.log(`${this.name(task.iid)} を表向きでシールドに置いた`, owner); } });
        if (task.after === 'mana') opts.push({ label: 'マナゾーンに置く', apply: () => { this.moveCard(task.iid, 'mana'); this.log(`${this.name(task.iid)} をマナゾーンに置いた`, owner); } });
        if (task.after === 'deckBottom')
          opts.push({
            label: '山札の下に置く',
            apply: () => {
              this.moveCard(task.iid, 'deck', { toTop: false });
              this.log(`${this.name(task.iid)} を山札の下に置いた`, owner);
            },
          });
        // 《龍素記号ｗD サイクルペディア》：「自分の墓地から呪文を唱えた時、唱えた後で、墓地のかわりに山札の下に置く」
        if (task.from === 'graveyard' && task.after !== 'deckBottom') {
          const by = activeStatics(s, this.reg).find((a) => a.static.type === 'graveCastToDeckBottom' && a.controller === owner && s.cards[a.source]?.zone === 'battle');
          if (by)
            opts.push({
              label: `山札の下に置く（${this.name(by.source)}）`,
              apply: () => {
                this.moveCard(task.iid, 'deck', { toTop: false });
                this.log(`${this.name(task.iid)} を、墓地に置くかわりに山札の下に置いた（${this.name(by.source)}）`, owner);
              },
            });
        }
        // 卍 新世壊 卍：「自分の魔導具呪文を唱えた時、唱えた後で墓地に置くかわりに、このフィールドの下に置いてカードを1枚引いてもよい」
        const host = activeStatics(s, this.reg).find((a) => a.static.type === 'spellToUnder' && a.controller === owner && s.cards[a.source]?.zone === 'battle' && (!a.static.fromHandOnly || (task.from ?? 'hand') === 'hand') && matchFilter(s, this.reg, task.iid, a.static.filter));
        const castUnder = this.reg[s.cards[task.iid].cardId].keywords?.castUnderName;
        const under = castUnder ? battleAndFields(s, this.reg, owner).find((x) => def(s, this.reg, x).name === castUnder) : undefined;
        const bigTwin = this.reg[s.cards[task.iid].cardId];
        if (task.side === 'twin' && (task.from ?? 'hand') === 'hand' && bigTwin.twin && bigTwin.twin.cost >= bigTwin.cost && activeStatics(s, this.reg).some((a) => a.static.type === 'bigTwinSpellEnters' && a.controller === owner)) {
          this.insertFront({ kind: 'enterBattle', player: owner, iid: task.iid });
          return false;
        }
        if (under) {
          const list = s.players[owner].zones.hand;
          const k = list.indexOf(task.iid);
          if (k >= 0) list.splice(k, 1);
          s.cards[task.iid].zone = 'battle';
          s.cards[task.iid].faceUp = true;
          s.cards[under].under.push(task.iid);
          this.log(`${this.name(task.iid)} を ${this.name(under)} の下に置いた`, owner);
          this.underPlaced(under);
          return false;
        }
        if (host && host.static.type === 'spellToUnder') {
          const draw = host.static.draw;
          opts.push({
            label: draw ? `${this.name(host.source)} の下に置いて、カードを${draw}枚引く` : `${this.name(host.source)} の下に置く`,
            optional: true,
            apply: () => {
              const list = s.players[owner].zones.hand;
              const k = list.indexOf(task.iid);
              if (k >= 0) list.splice(k, 1);
              s.cards[task.iid].zone = 'battle';
              s.cards[task.iid].faceUp = true;
              s.cards[host.source].under.push(task.iid);
              this.log(`${this.name(task.iid)} を ${this.name(host.source)} の下に置いた`, owner);
              this.underPlaced(host.source);
              this.draw(owner, draw);
            },
          });
        }
        // サイクロンなど：唱えた後、墓地のかわりに手札に戻す（afterSummon：この呪文の直前に使ったカードが召喚したクリーチャー）
        const cyclone = activeStatics(s, this.reg).some((a) => a.static.type === 'ownSpellsCyclone' && a.controller === owner);
        if (kw?.spellToHand || cyclone || s.cards[task.iid].returnSpell) {
          const played = s.players[owner].playedThisTurn ?? [];
          const before = played[played.lastIndexOf(task.iid) - 1];
          const ok = s.cards[task.iid].returnSpell || kw?.spellToHand === 'always' || (!!before && s.cards[before]?.zone === 'battle' && isCreatureType(def(s, this.reg, before).type));
          if (ok)
            opts.push({
              label: '手札に戻す',
              apply: () => {
                const top = !!s.cards[task.iid].returnSpellToDeckTop;
                this.moveCard(task.iid, top ? 'deck' : 'hand', top ? { toTop: true } : {});
                this.log(`${this.name(task.iid)} を、唱えた後に${top ? '山札の一番上に置いた' : '手札に戻した'}`, owner);
              },
            });
        }
        if (kw?.spellToDeck)
          opts.push({
            label: kw.spellToDeck === 'bottom' ? '山札の下に置く' : '山札に加えてシャッフルする',
            apply: () => {
              this.moveCard(task.iid, 'deck', { toTop: false });
              if (kw.spellToDeck === 'shuffle') this.shuffle(owner);
              this.log(`${this.name(task.iid)} を、唱えた後に${kw.spellToDeck === 'bottom' ? '山札の下に置いた' : '山札に加えてシャッフルした'}`, owner);
            },
          });
        if (kw?.spellToHyperspatial && (kw.spellToHyperspatial !== 'fromHand' || (task.from ?? 'hand') === 'hand'))
          opts.push({
            label: '超次元ゾーンに置く',
            apply: () => {
              this.moveCard(task.iid, 'hyperspatial');
              this.log(`${this.name(task.iid)} を、唱えた後に超次元ゾーンに置いた`, owner);
            },
          });
        const toMana = activeStatics(s, this.reg).find((a) => a.static.type === 'spellToMana' && a.controller === owner && matchFilter(s, this.reg, task.iid, a.static.filter));
        if (toMana)
          opts.push({
            label: `マナゾーンに置く（${this.name(toMana.source)}）`,
            optional: true,
            apply: () => {
              this.moveCard(task.iid, 'mana', { resolving: true });
              this.log(`${this.name(task.iid)} をマナゾーンに置いた`, owner);
            },
          });
        // チャージャー：墓地のかわりにマナゾーンに置く（水晶チャージャーは裏向き＝文明を持たないマナ）
        if (charger)
          opts.push({
            label: `${kw?.crystalCharger ? '裏向きで' : ''}マナゾーンに置く（${kw?.crystalCharger ? '水晶' : ''}チャージャー）`,
            apply: () => {
              this.moveCard(task.iid, 'mana', { resolving: true });
              if (kw?.crystalCharger) s.cards[task.iid].faceUp = false;
              if (kw?.chargerTapped) s.cards[task.iid].tapped = true;
              this.log(`${this.name(task.iid)} を${kw?.crystalCharger ? '裏向きにして' : ''}マナゾーンに置いた（${kw?.crystalCharger ? '水晶' : ''}チャージャー）`, owner);
            },
          });
        const toGrave = { label: '墓地に置く', apply: () => this.moveCard(task.iid, 'graveyard', { resolving: true }) };
        // 「〜てもよい」だけなら、使わずに墓地に置くこともできる
        const choices = opts.length && opts.every((o) => o.optional) ? [...opts, toGrave] : opts;
        if (opts.length === 1 && opts[0].optional) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'confirm', player: owner, source: task.iid, prompt: `${this.name(task.iid)} を墓地に置くかわりに、${opts[0].label}？` };
            return true;
          }
          (r.accept ? opts[0] : toGrave).apply();
          return false;
        }
        if (choices.length > 1) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'chooseMode', player: owner, source: task.iid, prompt: `${this.name(task.iid)} を唱えた後の置き場所を選んでください（墓地のかわりに置く効果が複数あります）`, options: choices.map((o) => o.label) };
            return true;
          }
          (choices[Number(r.selected?.[0])] ?? choices[0]).apply();
          return false;
        }
        (choices[0] ?? toGrave).apply();
        return false;
      }

      case 'enterBattle': {
        if (task.summoned || task.paid) this.noteUse(task.player, task.iid);
        const inst = s.cards[task.iid];
        if (!inst || inst.zone === 'battle') return false;
        const fromZone = inst.zone;
        // ディメンジョン・セルは単独では出せない
        if (def(s, this.reg, task.iid).type === 'cell') return false;
        // クリーチャーだけを数える（ウエポン・フォートレスは「クリーチャーを出した」にならない）
        if (fromZone === 'hyperspatial' && (task.asBack || isCreatureType(def(s, this.reg, task.iid).type))) s.players[inst.owner].fromHyperThisTurn = (s.players[inst.owner].fromHyperThisTurn ?? 0) + 1;
        if (
          s.activePlayer === inst.owner &&
          fromZone !== 'hyperspatial' &&
          isCreatureType(this.reg[inst.cardId]?.type) &&
          activeStatics(s, this.reg).some((a) => a.static.type === 'entryToHyperspace' && a.controller !== inst.owner)
        ) {
          this.moveCard(task.iid, 'hyperspatial');
          inst.returnFromHyper = true;
          this.log(`${this.name(task.iid)} は出るかわりに超次元ゾーンに置かれた`, inst.owner);
          return false;
        }
        // 「出す時、山札の上から1枚目を表向きでシールド化する。進化ではないクリーチャーならそれになる」（一度だけ）
        if (this.reg[inst.cardId]?.keywords?.shieldCopy && !inst.copyShield) {
          const top = this.topOfDeck(task.player);
          if (top) {
            this.moveCard(top, 'shield', { faceUp: true });
            if (s.cards[top].zone === 'shield') {
              const d = this.reg[s.cards[top].cardId];
              inst.copyShield = top;
              if (d.type === 'creature' && !d.keywords?.shieldCopy) inst.copyOf = s.cards[top].cardId;
              this.log(`${this.name(task.iid)}：${d.name} を表向きでシールド化した${inst.copyOf ? '（このクリーチャーになる）' : ''}`, task.player);
            }
          }
        }
        // G・リンク：出す時、つながる自分のゴッドを選ぶ（リンクしなくてもよい）
        if (task.godLinkTo === undefined && this.reg[inst.cardId]?.keywords?.gLink && !task.evolveOn && !task.evolveFrom) {
          const heads = this.godLinkHeads(task.player, task.iid);
          if (!heads.length) task.godLinkTo = '';
          else {
            const r = this.takeResponse();
            if (!r) {
              s.pending = { kind: 'selectCards', player: task.player, source: task.iid, prompt: `${this.name(task.iid)}：G・リンクするゴッドを選んでください（リンクしないなら何も選ばない）`, candidates: heads, min: 0, max: 1, harmful: false };
              return true;
            }
            task.godLinkTo = r.selected?.[0] && heads.includes(r.selected[0]) ? r.selected[0] : '';
          }
        }
        // パラレル解除のカード：超次元から出す時、どの表面で出すかを選ぶ
        if (fromZone === 'hyperspatial' && !task.asBack && this.reg[inst.cardId]?.psychic?.fronts && !this.chooseFront(task.player, task.iid)) return true;
        // 進化クロスギア：上に置く自分のクロスギアを選ぶ
        const gearBase = this.reg[inst.cardId]?.keywords?.gearEvolve;
        if (gearBase && !task.evolveOn) {
          const bases = gearEvolutionBases(s, this.reg, task.player, task.iid, gearBase);
          const r = bases.length > 1 ? this.takeResponse() : undefined;
          if (bases.length > 1 && !r) {
            s.pending = { kind: 'selectCards', player: task.player, source: task.iid, prompt: `${this.name(task.iid)} を上に置くクロスギアを選んでください`, candidates: bases, min: 1, max: 1, harmful: false };
            return true;
          }
          task.evolveOn = bases.find((x) => x === r?.selected?.[0]) ?? bases[0];
          if (!task.evolveOn) return false;
        }
        // オーラ：付ける自分のクリーチャーを選ぶ（いなければ墓地へ）
        if (isAura(this.reg[inst.cardId]) && (!task.equipTo || s.cards[task.equipTo]?.zone !== 'battle')) {
          const auraHost = task.byAlt ? def(s, this.reg, task.iid).altPlays?.find((a) => a.name === task.byAlt)?.auraHost : undefined;
          const hosts = battleCards(s, this.reg, task.player).filter((b) => matchFilter(s, this.reg, b, auraHost, task.iid));
          // オーラは、GR召喚をしてそのGRクリーチャーに付けてもよい（付けるクリーチャーがいなければ必ずGR召喚する）
          const gz = s.players[task.player].zones.grZone;
          if (!task.auraGrAsked && !auraHost && gz.length) {
            let useGr = !hosts.length;
            if (!useGr) {
              const r = this.takeResponse();
              if (!r) {
                s.pending = { kind: 'confirm', player: task.player, source: task.iid, prompt: `${this.name(task.iid)}：GR召喚をして、そのGRクリーチャーに付けますか？（しないなら自分のクリーチャーを選んで付ける）` };
                return true;
              }
              useGr = !!r.accept;
            }
            if (useGr) {
              const gr = gz[gz.length - 1];
              this.log('GR召喚をする', task.player);
              this.insertFront({ kind: 'enterBattle', player: task.player, iid: gr, summoned: true }, { ...task, auraGrAsked: true, equipTo: gr });
              return false;
            }
            task.auraGrAsked = true;
          }
          if (!hosts.length) {
            this.moveCard(task.iid, 'graveyard');
            this.log(`${this.name(task.iid)} を付けるクリーチャーがいないので墓地に置いた`, task.player);
            return false;
          }
          if (hosts.length === 1) task.equipTo = hosts[0];
          else {
            const r = this.takeResponse();
            if (!r) {
              s.pending = { kind: 'selectCards', player: task.player, source: task.iid, prompt: `${this.name(task.iid)} を付ける自分のクリーチャーを選んでください`, candidates: hosts, min: 1, max: 1, harmful: false };
              return true;
            }
            task.equipTo = r.selected?.[0] && hosts.includes(r.selected[0]) ? r.selected[0] : hosts[0];
          }
        }
        const entering = def(s, this.reg, task.iid);
        if (task.summoned && !task.paid) {
          const locked = freeCastLocked(s, this.reg, task.player, task.iid, 'main');
          if (locked) {
            this.log(`${entering.name}：${locked}`, task.player);
            return false;
          }
        }
        // 「相手のエレメントは、実行以外の方法で出ない」
        if (!task.summoned && task.paid === undefined) {
          const only = activeStatics(s, this.reg).find((a) => a.static.type === 'entryOnlyPlayed' && (a.static.who === 'both' || (a.static.who === 'self') === (a.controller === inst.owner)));
          if (only) {
            this.log(`${def(s, this.reg, only.source).name} の効果：${entering.name} はバトルゾーンに出ない`, inst.owner);
            return false;
          }
        }
        // 「山札から手札以外のゾーンに置かれる時、かわりに墓地に置く」
        if (inst.zone === 'deck' && this.deckToGrave(inst.owner)) {
          this.moveCard(task.iid, 'graveyard');
          this.log(`${entering.name} はバトルゾーンに出るかわりに墓地に置かれた`, inst.owner);
          return false;
        }
        // 「このクリーチャーは、召喚以外の方法で出ない」「相手のエレメントは、相手の手札以外から出ない」：元の場所に残る
        if (!task.summoned && entering.keywords?.summonOnly) {
          this.log(`${entering.name} は召喚以外の方法では出ない`, inst.owner);
          return false;
        }
        const onlyFrom = activeStatics(s, this.reg).find(
          (a) =>
            a.static.type === 'entryOnlyFrom' &&
            (a.static.who === 'both' || (a.static.who === 'self') === (a.controller === inst.owner)) &&
            !(a.static.zones as string[]).includes(inst.zone) &&
            matchFilter(s, this.reg, task.iid, a.static.filter, a.source, true),
        );
        if (onlyFrom) {
          this.log(`${def(s, this.reg, onlyFrom.source).name} の効果：${entering.name} はバトルゾーンに出ない`, inst.owner);
          return false;
        }
        if (isCreatureType(entering.type) && !task.summoned) {
          // 「各ターン1体までしかクリーチャーを出せない」（召喚は使う前に確かめている）
          const limit = playLimitReached(s, this.reg, task.player, 'creature');
          if (limit) {
            this.log(`${entering.name}：${limit}`, task.player);
            return false;
          }
          // 「〜を出せない」：出せないクリーチャーは元の場所に残る
          const blocked = entryBlocked(s, this.reg, task.player, task.iid, task.summoned, !task.paid);
          if (blocked) {
            this.log(`${entering.name}：${blocked}`, task.player);
            return false;
          }
          // 「召喚以外の方法で出る時、かわりに墓地に置く」
          const grave = activeStatics(s, this.reg).find(
            (a) => a.static.type === 'nonSummonEntryToGrave' && (a.static.who === 'both' || (a.static.who === 'self') === (a.controller === task.player)),
          );
          if (grave) {
            this.moveCard(task.iid, 'graveyard');
            this.log(`${def(s, this.reg, grave.source).name} の効果：${entering.name} はバトルゾーンに出るかわりに墓地に置かれた`, grave.controller);
            return false;
          }
        }
        // 「〜クリーチャーがバトルゾーンに出る時、かわりに持ち主の墓地（マナゾーン）に置く」（召喚でも効果でも）
        // anyCard：「相手が自身の手札以外からカードを出す時」はクリーチャー以外のカードにも
        {
          const creature = isCreatureType(entering.type);
          const ins = activeStatics(s, this.reg).find(
            (a) =>
              a.static.type === 'enterInstead' &&
              (creature || !!a.static.anyCard) &&
              !(a.static.nonCreatureOnly && creature) &&
              !(a.static.oncePerTurn && (s.usedThisTurn ?? []).includes(`instead:${a.source}`)) &&
              !(a.static.optional && task.insteadAsked) &&
              !(a.static.exceptFromHand && fromZone === 'hand') &&
              !(a.static.nonSummonOnly && task.summoned) &&
              !(a.static.freeOnly && task.paid) &&
              (!a.static.condition || evalCondition(s, this.reg, a.controller, a.static.condition, false, a.source)) &&
              (a.static.who === 'both' || (a.static.who === 'self') === (a.controller === inst.owner)) &&
              matchFilter(s, this.reg, task.iid, a.static.filter, a.source),
          );
          let use = !!ins;
          if (ins && ins.static.type === 'enterInstead' && ins.static.optional) {
            const r = this.takeResponse();
            if (!r) {
              s.pending = { kind: 'confirm', player: ins.controller, source: ins.source, prompt: `${this.name(ins.source)}：${entering.name} を出すかわりに${ZONE_LABEL[ins.static.to]}に置きますか？` };
              return true;
            }
            task.insteadAsked = true;
            use = !!r.accept;
          }
          if (use && ins && ins.static.type === 'enterInstead') {
            if (ins.static.oncePerTurn) (s.usedThisTurn ??= []).push(`instead:${ins.source}`);
            const to = ins.static.to;
            this.moveCard(task.iid, to, to === 'deck' ? { toTop: false } : {});
            this.log(`${def(s, this.reg, ins.source).name} の効果：${entering.name} はバトルゾーンに出るかわりに${ZONE_LABEL[to]}に置かれた`, ins.controller);
            // 「その後、自分はこのクリーチャーをマナゾーンに置く」
            if (ins.static.thenSelfTo && s.cards[ins.source]?.zone === 'battle') {
              if (ins.static.thenSelfTo === 'deckBottom') this.moveCard(ins.source, 'deck', { toTop: false });
              else this.insertFront(...this.effectTasks(ins.controller, ins.source, [{ type: 'selfAction', action: ins.static.thenSelfTo }]));
            }
            return false;
          }
        }
        if (task.evolveFrom?.length || task.evolveDeck) {
          // 進化元を何枚も・バトルゾーン以外からも重ねる進化
          let sources = (task.evolveFrom ?? []).filter((x) => s.cards[x] && x !== task.iid);
          if (task.evolveDeck) {
            if (task.evolveDeck.shuffle) this.shuffle(task.player);
            if (task.evolveDeck.gr) {
              // 超無限GR進化：超GRの上から何枚重ねるかを選ぶ
              const n = s.players[inst.owner].zones.grZone.length;
              const r = this.takeResponse();
              if (!r) {
                s.pending = { kind: 'chooseMode', player: task.player, source: task.iid, prompt: `${this.name(task.iid)}：超GRの上から何枚重ねますか？`, options: Array.from({ length: n }, (_, i) => `${i + 1}枚`) };
                return true;
              }
              task.evolveDeck = { count: Math.min(n, Number(r.selected?.[0] ?? 0) + 1) };
              for (const x of s.players[inst.owner].zones.grZone.slice(-task.evolveDeck.count)) this.moveCard(x, 'deck');
            }
            const deckNow = s.players[inst.owner].zones.deck;
            sources = deckNow.slice(-task.evolveDeck.count).reverse();
            if (task.evolveDeck.creatureOnly) {
              const top = sources[0];
              this.log(`山札の上から ${top ? this.name(top) : 'なし'} を表向きにした`, task.player);
              if (!top || !isCreatureType(def(s, this.reg, top).type)) {
                this.log(`クリーチャーではないので、${this.name(task.iid)} は出せずに手札に残る`, task.player);
                return false;
              }
            }
            // Mデッキ進化：表向きにした中からクリーチャーを1体選んで重ねる。残りは墓地。クリーチャーがなければ手札に戻り、すべて墓地
            if (task.evolveDeck.pickCreature) {
              const revealed = sources;
              const creatures = revealed.filter((x) => isCreatureType(def(s, this.reg, x).type));
              if (!creatures.length) {
                this.log(`山札の上から ${revealed.map((x) => this.name(x)).join('・') || 'なし'} を表向きにした。クリーチャーがないので、${this.name(task.iid)} は手札に戻る`, task.player);
                for (const x of revealed) this.moveCard(x, 'graveyard');
                if (inst.zone !== 'hand') this.moveCard(task.iid, 'hand');
                return false;
              }
              let pick = creatures[0];
              if (creatures.length > 1) {
                const r = this.takeResponse();
                if (!r) {
                  s.pending = { kind: 'selectCards', player: task.player, source: task.iid, prompt: `${this.name(task.iid)}：表向きにした ${revealed.map((x) => this.name(x)).join('・')} の中から、重ねるクリーチャーを1体選んでください`, candidates: creatures, min: 1, max: 1, harmful: false };
                  return true;
                }
                pick = r.selected?.[0] && creatures.includes(r.selected[0]) ? r.selected[0] : creatures[0];
              }
              this.log(`山札の上から ${revealed.map((x) => this.name(x)).join('・')} を表向きにし、${this.name(pick)} を選んだ`, task.player);
              for (const x of revealed) if (x !== pick) this.moveCard(x, 'graveyard');
              sources = [pick];
            }
          }
          if (!sources.length) {
            this.log(`進化元がないため ${this.name(task.iid)} は出せなかった`, task.player);
            return false;
          }
          const under: string[] = [];
          let tapped = false;
          const evolvedDefs: CardDefinition[] = [];
          const gearHost = def(s, this.reg, task.iid).evolveSpec?.gear ? s.cards[sources[0]].equippedTo : undefined;
          for (const x of sources) {
            const xi = s.cards[x];
            delete xi.equippedTo;
            if (xi.zone === 'battle') {
              evolvedDefs.push(def(s, this.reg, x));
              const bz = s.players[xi.owner].zones.battle;
              const k = bz.indexOf(x);
              if (k >= 0) bz.splice(k, 1);
              tapped ||= xi.tapped;
              under.push(x, ...xi.under);
              xi.under = [];
            } else {
              const list = s.players[xi.owner].zones[xi.zone];
              const k = list.indexOf(x);
              if (k >= 0) list.splice(k, 1);
              // 下にあるカードは、ゾーンの一覧には入れずにクリーチャーに持たせる
              xi.zone = 'battle';
              under.push(x);
            }
            xi.tapped = false;
          }
          this.moveCard(task.iid, 'battle');
          inst.under = under;
          inst.tapped = tapped;
          if (gearHost) inst.equippedTo = gearHost;
          this.log(`${this.name(task.iid)} を、進化元${sources.length}枚の上に重ねて出した`, task.player);
          // 「このクリーチャーを別のクリーチャーの上に重ねた時」（バトルゾーンのクリーチャーの上に重ねた時だけ）
          if (evolvedDefs.length) {
            this.gearFromUnder(task.iid);
            this.stacked(task.iid);
          }
          for (const ed of evolvedDefs) for (const ab of ed.abilities ?? []) if (ab.when === 'onEvolved') this.addTrigger(inst.owner, task.iid, this.abilityTasks(ab, inst.owner, task.iid));
        } else if (task.evolveOn) {
          const base = s.cards[task.evolveOn];
          if (!base || base.zone !== 'battle') {
            this.log(`進化元がいないため ${this.name(task.iid)} は出せなかった`, task.player);
            return false;
          }
          const bz = s.players[base.owner].zones.battle;
          bz.splice(bz.indexOf(task.evolveOn), 1);
          const baseTapped = base.tapped;
          const baseNonEvo = def(s, this.reg, task.evolveOn).type !== 'evolution' && base.under.length === 0;
          const evolvedDef = def(s, this.reg, task.evolveOn);
          const under = [task.evolveOn, ...base.under];
          base.under = [];
          base.tapped = false;
          this.moveCard(task.iid, 'battle');
          inst.under = under;
          // 進化クリーチャーは進化元のタップ状態を引き継ぐ
          inst.tapped = baseTapped;
          // 進化クロスギアは、クロスしている相手も引き継ぐ
          if (base.equippedTo) {
            inst.equippedTo = base.equippedTo;
            delete base.equippedTo;
          }
          if (baseNonEvo) inst.evolvedOnNonEvolution = true;
          this.log(`${this.name(task.evolveOn)} が ${this.name(task.iid)} に進化`, task.player);
          // 「このクリーチャーを別のクリーチャーの上に重ねた時」
          this.gearFromUnder(task.iid);
          this.stacked(task.iid);
          // 装備していたウエポンは、進化したクリーチャーが引き継ぐ
          for (const w of s.players[inst.owner].zones.battle) if (s.cards[w].equippedTo === task.evolveOn) s.cards[w].equippedTo = task.iid;
          // シンカパワー：「このクリーチャーが進化する時」。進化した後のクリーチャーが使う
          for (const ab of evolvedDef.abilities ?? []) if (ab.when === 'onEvolved') this.addTrigger(inst.owner, task.iid, this.abilityTasks(ab, inst.owner, task.iid));
        } else {
          this.moveCard(task.iid, 'battle');
        }
        if (task.asBack) inst.flipped = true;
        if (task.tapped) inst.tapped = true;
        if (task.endOfTurn) inst.leaveAtTurnEnd = { turn: s.turn, how: task.endOfTurn };
        inst.enteredFree = !task.paid;
        // 「マナゾーンにあるカードをタップせずに出る相手のクリーチャーは、タップして出る」
        if (!task.paid && activeStatics(s, this.reg).some((a) => a.static.type === 'opponentEntersTapped' && a.static.freeOnly && a.controller !== inst.owner)) inst.tapped = true;
        if (inst.tapped && isCreatureType(def(s, this.reg, task.iid).type) && activeStatics(s, this.reg).some((a) => a.static.type === 'entersUntapped' && a.controller === inst.owner)) inst.tapped = false;
        inst.enteredBySummon = !!task.summoned;
        inst.enteredFrom = fromZone;
        inst.enteredByRevolution = !!task.byRevolution;
        inst.enteredByAlt = task.byAlt;
        inst.enteredByInvasionZero = !!task.byInvasionZero;
        if (!task.paid && isCreatureType(def(s, this.reg, task.iid).type)) s.players[inst.owner].freeEntriesThisTurn = (s.players[inst.owner].freeEntriesThisTurn ?? 0) + 1;
        // 出したクリーチャーに能力を与える
        if (task.grant) {
          if (task.grant.untilNextTurn) inst.keywordsUntil = { keywords: { ...(inst.keywordsUntil?.keywords ?? {}), ...task.grant.keywords }, player: task.grant.by };
          else inst.keywordsTurn = { ...(inst.keywordsTurn ?? {}), ...task.grant.keywords };
        }
        // 攻撃された・ブロックしたクリーチャーの上に置いた時は、上のクリーチャーがその続きを行う
        if (task.evolveOn && s.combat && s.combat.attacker !== task.iid) {
          if (s.combat.blocker === task.evolveOn) s.combat.blocker = task.iid;
          if (s.combat.target.kind === 'creature' && s.combat.target.iid === task.evolveOn) s.combat.target = { kind: 'creature', iid: task.iid };
        }
        // 侵略・革命チェンジで出たクリーチャーが攻撃を続ける
        if (task.replaceAttacker && s.combat) {
          if (task.evolveOn) this.carryAttackCount(task.evolveOn, task.iid);
          s.combat.attacker = task.iid;
          for (const t of s.queue) if (t.kind === 'blockStep' || t.kind === 'attackResolve' || t.kind === 'attackEnd') t.attacker = task.iid;
        }
        // EXライフ：山札の上から1枚をシールド化する
        const deck = s.players[inst.owner].zones.deck;
        const exKw = def(s, this.reg, task.iid).keywords;
        const exCount = exKw?.extraExLife ? 2 : exKw?.exLife ? 1 : 0;
        for (let i = 0; i < exCount && deck.length; i++) {
          const top = deck[deck.length - 1];
          this.moveCard(top, 'shield');
          s.cards[top].exShield = true;
          if (!inst.exLifeShield) inst.exLifeShield = top;
          else inst.exLifeShields = [...(inst.exLifeShields ?? []), top];
        }
        if (exCount) this.log(`${this.name(task.iid)} の${exCount > 1 ? 'エクストラ' : ''}EXライフ：山札の上から${exCount}枚をシールド化`, inst.owner);
        const enteredDef = def(s, this.reg, task.iid);
        if (enteredDef.type === 'field') {
          // D2フィールド：他のD2フィールドがバトルゾーンに出たら、前のものを持ち主の墓地に置く
          if (enteredDef.typeLabel?.includes('D2')) {
            for (const p of [0, 1] as PlayerId[]) {
              for (const b of [...s.players[p].zones.battle]) {
                if (b === task.iid) continue;
                const bd = def(s, this.reg, b);
                if (bd.type === 'field' && bd.typeLabel?.includes('D2')) {
                  this.moveCard(b, 'graveyard');
                  this.log(`${bd.name} を墓地に置いた（新しいD2フィールドが出たため）`, s.cards[b].owner);
                }
              }
            }
          }
        if (task.equipTo && s.cards[task.equipTo]?.zone === 'battle') {
            inst.equippedTo = task.equipTo;
            this.log(`${enteredDef.name} を ${this.name(task.equipTo)} に${isAura(enteredDef) ? '付けた' : '装備した'}`, task.player);
            // 「これをクリーチャーに付けた時」
            if (isAura(enteredDef)) this.auraAttached(task.iid);
          }
          // 「このドラグハートが出た時」「このフィールドが出た時」
          this.triggerFrom(task.iid, 'onSummon');
          this.fireElementEntered(task.iid, task.player);
          return false;
        }
        // タマシードはクリーチャーではないので、召喚としては扱わない（「このタマシードが出た時」だけ誘発する）
        if (enteredDef.type === 'tamaseed') {
          this.triggerFrom(task.iid, 'onSummon');
          this.fireElementEntered(task.iid, task.player);
          return false;
        }
        // G・リンク：選んだゴッドとリンクして1体になる（出た時の能力はこの後）
        if (task.godLinkTo && s.cards[task.godLinkTo]?.zone === 'battle') this.linkGod(task.godLinkTo, task.iid, task.player);
        this.emit({ type: 'CREATURE_SUMMONED', player: task.player, iid: task.iid, ...(task.summoned ? { summoned: true } : {}) });
        return false;
      }

      case 'leave': {
        // 誰の効果で離れるかを、移動先の誘発（山札の下に置かれた時）に伝える
        this.acting = task.byPlayer;
        const waiting = this.execLeave(task);
        this.acting = undefined;
        return waiting;
      }

      case 'commandUnseal':
        return this.execCommandUnseal(task);

      case 'attackSwap':
        return this.execAttackSwap(task.player);

      case 'attackSwapOrder': {
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: task.player, prompt: '侵略・革命チェンジなどと「攻撃する時」の能力、どちらを先に処理しますか？', options: ['侵略・革命チェンジなどを先に使う', '「攻撃する時」の能力を先に解決する'] };
          return true;
        }
        const head = s.queue[0];
        if (r.selected?.[0] === '0') {
          if (s.combat) s.combat.swapFirst = true;
        } else if (head?.kind === 'attackSwap') head.ordered = true;
        return false;
      }

      case 'pickTrigger':
        return this.execPickTrigger(task.player);

      case 'stepTrigger': {
        // 誘発を1つずつ確認する：解決する前に止まる。「残りはまとめて」で確認をやめる
        if (task.chain) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'chooseMode', player: task.player, source: task.source, prompt: `能力の連鎖が続いています。次の能力：${task.label}`, options: ['この能力を解決して続ける', 'ここで止める（終わらない連鎖なら引き分け）'] };
            return true;
          }
          if (Number(r.selected?.[0]) === 1) {
            s.queue = [];
            s.waiting = [];
            this.gameOver(null, '終わらない能力の連鎖（引き分け）');
          }
          return false;
        }
        if (!s.players[task.player].stepTriggers) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: task.player, source: task.source, prompt: `次の能力を解決します：${task.label}`, options: ['この能力を解決する', '残りはまとめて自動で解決する'] };
          return true;
        }
        if (Number(r.selected?.[0]) === 1) s.players[task.player].stepTriggers = false;
        return false;
      }

      case 'abilityEnd':
        return false;

      case 'kirifudash': {
        const usable = (iid: string) => (def(s, this.reg, iid).altPlays ?? []).findIndex((a, i) => a.timing === (task.timing ?? 'attackEndBreak') && altUsable(s, this.reg, task.player, iid, i));
        const extraZones = (task.timing === 'ownAttack' ? (['graveyard', 'mana'] as const) : []).flatMap((z) => s.players[task.player].zones[z].filter((iid) => def(s, this.reg, iid).keywords?.dddFrom?.includes(z)));
        const cands = [...handCards(s, task.player), ...extraZones].filter((iid) => usable(iid) >= 0);
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: task.player, prompt: task.timing === 'ownAttack' ? 'D・D・D：コストを支払って使うカードを1枚選べます' : 'キリフダッシュ：コストを支払って召喚するクリーチャーを1体選べます', candidates: cands, min: 0, max: 1, reveal: true };
          return true;
        }
        const pick = r.selected?.[0];
        if (!pick || !cands.includes(pick)) return false;
        this.payAlt(task.player, pick, def(s, this.reg, pick).altPlays![usable(pick)], undefined, [], true);
        return false;
      }

      case 'attackEnd': {
        s.usedThisTurn = (s.usedThisTurn ?? []).filter((k) => !k.startsWith('silence:'));
        // 「攻撃の後、このクリーチャーをバトルゾーンに出してもよい」（手札にある間の誘発）
        const afters = s.afterAttackPlays ?? [];
        if (afters.length) {
          s.afterAttackPlays = [];
          for (const a of [...afters].reverse()) if (s.cards[a.iid]?.zone === 'hand') this.insertFront(...this.effectTasks(a.player, a.iid, [{ type: 'handPlay', iid: a.iid }]));
        }
        if (task.broke) this.insertFront({ kind: 'kirifudash', player: s.cards[task.attacker]?.owner ?? s.activePlayer });
        {
          const m = s.cards[task.attacker]?.zone === 'battle' ? s.cards[task.attacker].marks : undefined;
          if (m?.untapAfterAttack === s.turn) {
            delete m.untapAfterAttack;
            this.untapCreature(task.attacker);
          }
          if (m?.destroyAfterAttack === s.turn) {
            delete m.destroyAfterAttack;
            this.insertFront({ kind: 'leave', iid: task.attacker, to: 'graveyard', cause: 'destroy' });
          }
        }
        // 「自分のクリーチャーの攻撃の終わりに、その攻撃中にシールドをブレイクしていれば」
        if (task.broke && s.cards[task.attacker]) {
          for (const b of battleCards(s, this.reg, s.cards[task.attacker].owner)) this.triggerFrom(b, 'onAllyAttackBrokeEnd');
        }
        // 「このクリーチャーの攻撃の終わりに」
        if (s.cards[task.attacker]?.zone === 'battle') {
          this.triggerFrom(task.attacker, 'onAttackEnd');
          // 「このターン、そのクリーチャーの最初の攻撃の終わりに、そのクリーチャーをアンタップする」
          const atk = task.attacker;
          if (keywords(s, this.reg, atk).mayDieAfterAttack)
            this.addTrigger(s.cards[atk].owner, atk, [{ kind: 'confirmOptional', controller: s.cards[atk].owner, source: atk, effects: [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: 'all', iids: [atk] } }] }]);
          if (keywords(s, this.reg, atk).untapAtFirstAttackEnd && (s.usedThisTurn ?? []).filter((k) => k === `atk:${atk}`).length <= 1)
            this.addTrigger(s.cards[atk].owner, atk, this.effectTasks(s.cards[atk].owner, atk, [{ type: 'selfAction', action: 'untap' }]));
          // 与えられた「G・ブレイカー」：その攻撃の後、自分のシールドをすべてブレイクする（元から G・ブレイカーを持つクリーチャーは、その能力で行う）
          const selfG = (def(s, this.reg, atk).abilities ?? []).some((ab) => ab.when === 'onAttackEnd' && ab.effects.some((x) => x.type === 'breakShields' && x.self));
          if (keywords(s, this.reg, atk).gBreaker && (!selfG || abilitiesIgnored(s, this.reg, atk)))
            this.addTrigger(s.cards[atk].owner, atk, this.effectTasks(s.cards[atk].owner, atk, [{ type: 'breakShields', count: 99, self: true }]));
          for (const k of s.cards[atk].attackGrant ?? []) delete s.cards[atk].keywordsTurn?.[k];
          delete s.cards[atk].attackGrant;
          if (s.cards[task.attacker]) this.triggerOthers(task.attacker, 'onOtherAttackEnd', s.cards[task.attacker].owner);
          this.flushTriggers();
        }
        return false;
      }

      case 'linkRelease': {
        const cells = task.cells.filter((c) => s.cards[c]?.zone === 'battle');
        if (!cells.length) return false;
        let back = cells[0];
        if (cells.length > 1) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: task.player, prompt: `${task.name} のリンク解除：超次元ゾーンに戻すサイキック・セルを1枚選ぶ（残りはバトルゾーンに残る）`, candidates: cells, min: 1, max: 1 };
            return true;
          }
          if (r.selected?.[0] && cells.includes(r.selected[0])) back = r.selected[0];
        }
        this.log(`${task.name} が${task.destroyed ? '破壊され' : '離れ'}、リンク解除：${this.name(back)} を超次元ゾーンに戻した`, task.player);
        this.moveCard(back, 'hyperspatial');
        this.emit({ type: 'CREATURE_LEFT', player: task.player, iid: back, to: 'hyperspatial' });
        return false;
      }

      case 'hyperize': {
        const inst = s.cards[task.iid];
        const h = this.reg[inst?.cardId]?.hyper;
        if (!inst || inst.zone !== 'battle' || !h) return false;
        const cands = battleCards(s, this.reg, task.player).filter((b) => !s.cards[b].tapped && !(h.excludeSelf && b === task.iid) && matchFilter(s, this.reg, b, h.filter, task.iid));
        if (cands.length < h.count) return false;
        let chosen = cands;
        if (cands.length > h.count) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: task.player, source: task.iid, prompt: `${this.name(task.iid)} をハイパー化：タップするクリーチャーを${h.count}体選んでください`, candidates: cands, min: h.count, max: h.count };
            return true;
          }
          chosen = r.selected ?? [];
        }
        for (const b of chosen) s.cards[b].tapped = true;
        inst.hyper = true;
        this.log(`${this.name(task.iid)} がハイパーモードになった（${chosen.map((b) => this.name(b)).join('・')}をタップ）`, task.player);
        return false;
      }

      case 'blockStep': {
        const blockers = blockersFor(s, this.reg, task.defender, task.attacker);
        const forced = s.combat?.forcedBlocker;
        const eager = blockers.find((x) => keywords(s, this.reg, x).mustBlock || keywords(s, this.reg, task.attacker).mustBeBlocked);
        const must = forced && blockersFor(s, this.reg, task.defender, task.attacker, forced).includes(forced) ? forced : undefined;
        if (!s.combat || (!must && (blockers.length === 0 || s.combat.onlyForced))) return false;
        const r = must ? { selected: [must] } : this.takeResponse();
        if (!r) {
          s.pending = { kind: 'block', player: task.defender, attacker: task.attacker, blockers };
          return true;
        }
        const b = r.selected?.[0] ?? eager;
        if (b && s.cards[b].tapped && (keywords(s, this.reg, b).untapGuard || keywords(s, this.reg, b).untapGuardOthers)) {
          s.cards[b].tapped = false;
          this.log(`${this.name(b)} をアンタップして、攻撃先を変える`, task.defender);
          this.insertFront(...this.effectTasks(task.defender, b, [{ type: 'redirectAttack', iid: keywords(s, this.reg, b).untapGuard ? b : '' }]));
          return false;
        }
        if (b) {
          s.cards[b].tapped = true;
          s.combat.playerBlocked = s.combat.target.kind === 'player';
          s.combat.target = { kind: 'creature', iid: b };
          s.combat.blocker = b;
          if (keywords(s, this.reg, b).blocker) s.players[task.defender].blocksThisTurn = (s.players[task.defender].blocksThisTurn ?? 0) + 1;
          this.log(`${this.name(b)} がブロック`, task.defender);
          this.emit({ type: 'CREATURE_TAPPED', iid: b });
          this.emit({ type: 'BLOCKED', blocker: b, attacker: task.attacker });
        }
        return false;
      }

      case 'attackResolve': {
        const c = s.combat;
        s.combat = null;
        if (!c || s.cards[task.attacker]?.zone !== 'battle') return false;
        const defender = other(c.attackingPlayer);
        if (!c.blocker) for (const iid of battleCards(s, this.reg, defender)) this.triggerFrom(iid, 'onFoeUnblocked', undefined, task.attacker);
        if (c.target.kind === 'creature') {
          if (s.cards[c.target.iid]?.zone === 'battle') {
            // バトル中はパワーアタッカーを有効にするため combat を戻す
            s.combat = c;
            this.insertFront({ kind: 'battle', attacker: task.attacker, defender: c.target.iid });
          }
          return false;
        }
        if (s.players[defender].zones.shield.length === 0 || keywords(s, this.reg, task.attacker).directAttack) {
          this.insertFront({ kind: 'directAttack', attacker: task.attacker, player: c.attackingPlayer });
          // 「攻撃を中止する」はダイレクトアタックも止める
          if (def(s, this.reg, task.attacker).abilities?.some((ab) => ab.when === 'onUnblocked')) this.triggerFrom(task.attacker, 'onUnblocked');
          return false;
        }
        this.insertFront({ kind: 'breakShields', breaker: c.attackingPlayer, source: task.attacker, defender, count: breakerCount(s, this.reg, task.attacker), byAttack: true });
        // 「このクリーチャーが相手プレイヤーを攻撃してブロックされなかった時」：ブレイクの前に解決する
        this.triggerFrom(task.attacker, 'onUnblocked');
        for (const iid of battleCards(s, this.reg, defender)) this.triggerFrom(iid, 'onFoeUnblockedAtMe', undefined, task.attacker);
        for (const iid of battleCards(s, this.reg, c.attackingPlayer)) this.triggerFrom(iid, 'onOwnUnblocked', (ab) => !ab.filter || matchFilter(s, this.reg, task.attacker, ab.filter, iid), task.attacker);
        if (s.cards[task.attacker]) this.offerHandTriggers(s.cards[task.attacker].owner, (ht) => ht.when === 'ownUnblocked' && matchFilter(s, this.reg, task.attacker, ht.filter), task.attacker);
        return false;
      }

      case 'directAttack':
        if (s.cards[task.attacker]?.zone !== 'battle') return false;
        this.log(`${this.name(task.attacker)} のダイレクトアタック！`, task.player);
        this.gameOver(task.player, 'ダイレクトアタック');
        return false;

      case 'battle': {
        if (s.combat?.noBattle) {
          s.combat = null;
          return false;
        }
        if ([task.attacker, task.defender].some((x) => s.cards[x]?.zone === 'battle' && keywords(s, this.reg, x).noBattle)) return false;
        for (const side of ['attacker', 'defender'] as const) {
          const me = task[side];
          const race = !task.proxied && s.cards[me]?.zone === 'battle' ? keywords(s, this.reg, me).battleProxy : undefined;
          if (!race) continue;
          const player = s.cards[me].owner;
          const cands = battleCards(s, this.reg, player).filter((x) => x !== me && def(s, this.reg, x).races.some((r) => r.includes(race)));
          if (!cands.length) continue;
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player, source: me, prompt: `${this.name(me)}：かわりにバトルするクリーチャー`, candidates: cands, min: 0, max: 1 };
            return true;
          }
          task.proxied = true;
          if (cands.includes(r.selected?.[0] ?? '')) task[side] = r.selected![0];
        }
        const alive = (i: string) => s.cards[i]?.zone === 'battle';
        const endBoost = () => {
          for (const x of [task.attacker, task.defender]) delete s.cards[x]?.battleMod;
        };
        if (!alive(task.attacker) || !alive(task.defender)) {
          endBoost();
          s.combat = null;
          return false;
        }
        // 《ベジタバッタ・パンツァー》：バトルのかわりに2体をマナゾーンに置いてもよい
        const manaSide = [task.attacker, task.defender].find((x) => keywords(s, this.reg, x).battleToMana && s.cards[x].under.length > 0 && def(s, this.reg, x).typeLabel?.includes('NEO'));
        if (manaSide && !task.manaAsked) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: s.cards[manaSide].owner, source: manaSide, prompt: `${this.name(manaSide)}：バトルのかわりにマナゾーンに置くなら選んでください`, candidates: [manaSide], min: 0, max: 1 };
            return true;
          }
          task.manaAsked = true;
          if (r.selected?.length) {
            endBoost();
            s.combat = null;
            this.insertFront(...this.effectTasks(s.cards[manaSide].owner, manaSide, [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 'all', iids: [task.attacker, task.defender] }, to: 'mana' }]));
            return false;
          }
        }
        // 「自分の他のジャイアントが相手のクリーチャーとバトルする時、かわりにこのクリーチャーにバトルさせてもよい」
        if (!task.subChecked) {
          const sub = this.battleSubstitute(task.attacker, task.defender);
          if (sub?.choices) {
            const r = this.takeResponse();
            if (!r) {
              s.pending = { kind: 'selectCards', player: s.cards[sub.source].owner, source: sub.source, prompt: `${this.name(sub.source)}：かわりにバトルするクリーチャーを選べます`, candidates: sub.choices, min: 0, max: 1, harmful: false };
              return true;
            }
            const pick = r.selected?.[0];
            if (pick && sub.choices.includes(pick)) {
              this.log(`${this.name(pick)} が ${this.name(sub.source)} のかわりにバトルする`, s.cards[pick].owner);
              task[sub.side] = pick;
            }
          } else if (sub) {
            const r = sub.forced ? { accept: true } : this.takeResponse();
            if (!r) {
              s.pending = { kind: 'confirm', player: s.cards[sub.source].owner, source: sub.source, prompt: `${this.name(sub.source)}：${this.name(task[sub.side])} のかわりにバトルさせますか？` };
              return true;
            }
            if (r.accept) {
              this.log(`${this.name(sub.source)} が ${this.name(task[sub.side])} のかわりにバトルする`, s.cards[sub.source].owner);
              task[sub.side] = sub.source;
              if (sub.tap) s.cards[sub.source].tapped = true;
            }
          }
          task.subChecked = true;
        }
        // 「自分のクリーチャーがバトルする時」：能力を使ってからバトルする
        if (!task.announced) {
          task.announced = true;
          const watch = [task.attacker, task.defender].flatMap((x) => battleAndFields(s, this.reg, s.cards[x].owner).filter((b) => def(s, this.reg, b).abilities?.some((ab) => ab.when === 'onOwnBattle')).map((b) => [b, x]));
          const attacking = s.combat?.attacker === task.attacker;
          const own = [task.attacker, task.defender].filter((x) => def(s, this.reg, x).abilities?.some((ab) => ab.when === 'onBattle'));
          if (watch.length || attacking || own.length) {
            this.insertFront(task);
            const losing = (x: string) => {
              const y = x === task.attacker ? task.defender : task.attacker;
              const [kx, ky] = [keywords(s, this.reg, x), keywords(s, this.reg, y)];
              if (kx.winsAllBattles || ky.winsAllBattles) return !!ky.winsAllBattles;
              const total = (a: string, b: string, k: ReturnType<typeof keywords>) => (k.infinitePower ? Infinity : power(s, this.reg, a) + this.battleBonus(a, b));
              return total(x, y, kx) <= total(y, x, ky);
            };
            // バイオ・T：自分のクリーチャーが攻撃してバトルが始まった時
            if (attacking) this.offerHandTriggers(s.cards[task.attacker].owner, (ht) => ht.when === 'ownBattle' && matchFilter(s, this.reg, task.attacker, ht.filter), task.attacker);
            for (const x of own) {
              const vs = x === task.attacker ? task.defender : task.attacker;
              this.triggerFrom(x, 'onBattle', (ab) => !ab.filter || matchFilter(s, this.reg, vs, ab.filter, x), vs);
            }
            for (const [b, x] of watch) this.triggerFrom(b, 'onOwnBattle', (ab) => matchFilter(s, this.reg, x, ab.filter, b) && (!ab.ifLosing || losing(x)), x);
            this.flushTriggers();
            return false;
          }
        }
        // 龍解：装備したクリーチャーがバトルする時に裏返り、そのクリーチャーから進化する（進化した方がバトルを続ける）
        for (const side of ['attacker', 'defender'] as const) {
          const host = task[side];
          const owner = s.cards[host].owner;
          const gear = battleAndFields(s, this.reg, owner).find((x) => s.cards[x].equippedTo === host && !s.cards[x].flipped && def(s, this.reg, x).keywords?.battleAwaken);
          if (!gear || activeStatics(s, this.reg).some((a) => a.static.type === 'cannotDragonSolve' && a.controller !== owner)) continue;
          s.cards[gear].flipped = true;
          delete s.cards[gear].equippedTo;
          this.stackFromBattle(gear, host, false);
          this.carryAttackCount(host, gear);
          task[side] = gear;
          this.log(`龍解！ ${this.name(gear)}`, owner);
          this.triggerFrom(gear, 'onAwaken');
          this.fireHyperspatialTriggers(owner, gear, true);
        }
        if (!task.becameTop) {
          task.becameTop = true;
          for (const x of [task.attacker, task.defender]) if (keywords(s, this.reg, x).battleBecomeTop) this.becomeTopCreature(x);
        }
        const { attacker, defender } = task;
        for (const a of activeStatics(s, this.reg)) {
          const st = a.static;
          if (st.type !== 'sacrificeToWin' || task.winAsked?.includes(a.source) || s.cards[a.source]?.zone !== 'battle') continue;
          const ally = [attacker, defender].find((x) => x !== a.source && s.cards[x].owner === a.controller && matchFilter(s, this.reg, x, st.filter, a.source));
          if (!ally) continue;
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'confirm', player: a.controller, source: a.source, prompt: `${this.name(a.source)} を破壊して、${this.name(ally)} をアンタップし、バトルに勝たせますか？` };
            return true;
          }
          (task.winAsked ??= []).push(a.source);
          if (!r.accept) continue;
          s.cards[ally].tapped = false;
          this.insertFront({ kind: 'leave', iid: a.source, to: 'graveyard', cause: 'destroy' }, { ...task, forceWin: ally });
          return false;
        }
        // 「バトルする時、相手クリーチャーのパワーを-N」：パワー0以下になれば、破壊されてバトルは起きない
        for (const [me, foe] of [[attacker, defender], [defender, attacker]] as const) {
          const down = keywords(s, this.reg, me).battleFoeTurnDown;
          if (down) s.cards[foe].powerModTurn -= down;
          s.cards[me].powerModTurn += keywords(s, this.reg, me).battleTurnUp ?? 0;
        }
        const zeroed = [attacker, defender].filter((x) => power(s, this.reg, x) <= 0 && (keywords(s, this.reg, attacker).battleFoeTurnDown || keywords(s, this.reg, defender).battleFoeTurnDown));
        if (zeroed.length) {
          s.combat = null;
          this.insertFront(...zeroed.map((x): Task => ({ kind: 'leave', iid: x, to: 'graveyard', cause: 'destroy' })));
          return false;
        }
        const toMana = [attacker, defender].find((x) => keywords(s, this.reg, x).battleBothToMana);
        if (toMana) {
          this.log(`${this.name(toMana)}：バトルするかわりに2体をマナゾーンに置く`, s.cards[toMana].owner);
          this.insertFront(...[attacker, defender].map((iid): Task => ({ kind: 'leave', iid, to: 'mana', cause: 'effect', by: toMana, byPlayer: s.cards[toMana].owner })));
          return false;
        }
        const bouncer = [attacker, defender].find((x) => keywords(s, this.reg, x).battleBounce);
        if (bouncer) {
          this.log(`${this.name(bouncer)}：バトルするかわりに相手クリーチャーを手札に戻す`, s.cards[bouncer].owner);
          s.cards[bouncer].tapped = false;
          this.insertFront({ kind: 'leave', iid: bouncer === attacker ? defender : attacker, to: 'hand', cause: 'effect', by: bouncer, byPlayer: s.cards[bouncer].owner });
          return false;
        }
        // 「このクリーチャーがバトルする時、かわりに〜」
        const swap = [attacker, defender].find((x) => keywords(s, this.reg, x).battleInstead);
        if (swap) {
          this.log(`${this.name(swap)}：バトルするかわりに効果を行う`, s.cards[swap].owner);
          this.insertFront(...this.effectTasks(s.cards[swap].owner, swap, bindEvent(keywords(s, this.reg, swap).battleInstead!, swap === attacker ? defender : attacker)));
          return false;
        }
        // 「自分のドラゴンがバトルする時、このターン、そのクリーチャーのパワーを2倍にする」
        for (const a of activeStatics(s, this.reg)) {
          if (a.static.type !== 'doubleOnBattle') continue;
          for (const x of [attacker, defender]) {
            if (s.cards[x].owner !== a.controller || !matchFilter(s, this.reg, x, a.static.filter, a.source)) continue;
            s.cards[x].powerModTurn += a.static.amount ?? power(s, this.reg, x);
            this.log(`${this.name(a.source)}：${this.name(x)} のパワーを${a.static.amount ? `+${a.static.amount}` : '2倍に'}した`, a.controller);
          }
        }
        // 「相手のクリーチャーとバトルする時、かわりにそれを深淵送りにする」
        if (s.cards[attacker].owner !== s.cards[defender].owner) {
          const sent = [
            ...(keywords(s, this.reg, attacker).battleToAbyss ? [defender] : []),
            ...(keywords(s, this.reg, defender).battleToAbyss ? [attacker] : []),
          ];
          if (sent.length) {
            s.combat = null;
            for (const iid of sent) {
              const owner = s.cards[iid].owner;
              this.moveCard(iid, 'abyss');
              this.emit({ type: 'CREATURE_LEFT', player: owner, iid, to: 'abyss' });
              this.log(`${this.name(iid)} を深淵送りにした`, other(owner));
            }
            return false;
          }
        }
        // 「バトル中、パワーを+N」はバトルの時だけ加える
        const byCost = activeStatics(s, this.reg).some((a) => a.static.type === 'compareCostInBattle');
        let pa = keywords(s, this.reg, attacker).infinitePower || (keywords(s, this.reg, attacker).infiniteInOwnBattle && s.activePlayer === s.cards[attacker].owner) ? Infinity : power(s, this.reg, attacker) + (s.cards[attacker].battleMod ?? 0) + this.battleBonus(attacker, defender) - (keywords(s, this.reg, defender).battleFoeDown ?? 0);
        let pd = keywords(s, this.reg, defender).infinitePower || (keywords(s, this.reg, defender).infiniteInOwnBattle && s.activePlayer === s.cards[defender].owner) ? Infinity : power(s, this.reg, defender) + (s.cards[defender].battleMod ?? 0) + this.battleBonus(defender, attacker) - (keywords(s, this.reg, attacker).battleFoeDown ?? 0);
        if (byCost) {
          pa = def(s, this.reg, attacker).cost;
          pd = def(s, this.reg, defender).cost;
        }
        endBoost();
        // 「攻撃中は破壊されない」は、攻撃の情報を消す前に調べる
        const safe = [attacker, defender].filter((x) => keywords(s, this.reg, x).indestructible);
        const blocker = s.combat?.blocker;
        s.combat = null;
        this.log(`バトル：${this.name(attacker)}(${pa}) vs ${this.name(defender)}(${pd})`, s.cards[attacker].owner);
        const losers: string[] = [];
        // 「すべてのバトルに勝つ」：片方だけが持っていればパワーに関係なくそちらが勝つ（両方なら相打ち）
        // 「パワーが0以下の間、すべてのバトルに勝つ」
        const winsAll = (x: string) => !!keywords(s, this.reg, x).winsAllBattles || (!!keywords(s, this.reg, x).immortalAtZeroPower && power(s, this.reg, x) <= 0);
        // 「各ターン、はじめて自分のクリーチャーがバトルする時、そのクリーチャーはそのバトルに勝つ」：このターンのはじめてのバトルか（バトルした事を記録する）
        const firstWin = (x: string) => {
          const p = s.cards[x].owner;
          const first = !(s.usedThisTurn ?? []).includes(`battled:${p}`);
          return first && activeStatics(s, this.reg).some((a) => a.static.type === 'winFirstBattle' && a.controller === p);
        };
        const fwA = firstWin(attacker);
        const fwD = firstWin(defender);
        for (const x of [attacker, defender]) if (!(s.usedThisTurn ?? []).includes(`battled:${s.cards[x].owner}`)) (s.usedThisTurn ??= []).push(`battled:${s.cards[x].owner}`);
        const winsA = winsAll(attacker) || fwA || task.forceWin === attacker;
        const winsD = winsAll(defender) || fwD || task.forceWin === defender;
        if (winsA || winsD) {
          if (winsA) losers.push(defender);
          if (winsD) losers.push(attacker);
        } else {
          if (pa >= pd) losers.push(defender);
          if (pd >= pa) losers.push(attacker);
        }
        const byResult = [...losers];
        s.lastBattleLosers = byResult;
        for (const x of [attacker, defender]) delete s.cards[x].battleMod;
        // スレイヤー：負けた時、相手も破壊 ／ 勝ったら自壊
        const kw = (i: string) => keywords(s, this.reg, i);
        for (const [me, opp] of [[attacker, defender], [defender, attacker]] as const) {
          if (losers.includes(me) && !losers.includes(opp) && (kw(me).slayer || (kw(me).slayerVsBlocker && blocker === opp) || (kw(me).slayerVs && matchFilter(s, this.reg, opp, kw(me).slayerVs)))) losers.push(opp);
          if (!losers.includes(opp) && blocker === opp && kw(me).destroysBlocker) losers.push(opp);
          // ゴッドスレイヤー：ゴッドとバトルした後、そのゴッドを破壊する
          if (!losers.includes(opp) && kw(me).godSlayer && def(s, this.reg, opp).races.some((r) => r.includes('ゴッド'))) losers.push(opp);
          if (!losers.includes(me) && losers.includes(opp) && kw(me).suicideOnWin) losers.push(me);
          if (!losers.includes(me) && kw(me).destroyAfterBattle) losers.push(me);
        }
        // 「パワー5500以下のクリーチャーとのバトル中、破壊されない」
        for (const [me, opp] of [[attacker, defender], [defender, attacker]] as const) {
          const cap = keywords(s, this.reg, me).battleImmuneVsPowerAtMost;
          const vs = keywords(s, this.reg, me).battleImmuneVs;
          if (losers.includes(me) && ((cap !== undefined && power(s, this.reg, opp) <= cap) || (vs && matchFilter(s, this.reg, opp, vs)) || keywords(s, this.reg, opp).loserStays)) losers.splice(losers.indexOf(me), 1);
        }
        // 「バトルに負ける時、破壊されるかわりに、2体とも持ち主のマナゾーンに置く」
        if (losers.some((l) => keywords(s, this.reg, l).loseBothToMana)) {
          this.insertFront(...[attacker, defender].map((iid): Task => ({ kind: 'leave', iid, to: 'mana', cause: 'effect' })));
          return false;
        }
        const leaves = losers.filter((l) => !safe.includes(l)).map((l): Task => ({ kind: 'leave', iid: l, to: 'graveyard', cause: 'destroy', by: l === attacker ? defender : attacker, ...(byResult.includes(l) ? { inBattle: true } : {}) }));
        // 「バトルに勝った時」は負けた側の破壊を処理してから誘発させる
        const winner = winsA !== winsD ? (winsA ? attacker : defender) : winsA ? null : pa > pd ? attacker : pd > pa ? defender : null;
        // 「このクリーチャーがバトルに負けた時」：引き分けは両方が負け。event は相手クリーチャー
        for (const l of losers) this.triggerFrom(l, 'onBattleLose', undefined, l === attacker ? defender : attacker);
        for (const l of losers)
          if (keywords(s, this.reg, l).battleDeathBreak) this.addTrigger(s.cards[l].owner, l, this.effectTasks(s.cards[l].owner, l, [{ type: 'optional', effects: [{ type: 'breakShields', count: 1 }] }]));
        this.insertFront(...leaves, ...(winner && !losers.includes(winner) ? [{ kind: 'battleWon', winner, loser: winner === attacker ? defender : attacker, blocked: winner === blocker, margin: winner === attacker ? pa - pd : pd - pa } as Task] : []));
        return false;
      }

      case 'battleWon':
        if (s.cards[task.winner]?.zone === 'battle') {
          const need = keywords(s, this.reg, task.winner).winMarginBreak;
          const owner = s.cards[task.winner].owner;
          if (need && (task.margin ?? 0) >= need) this.addTrigger(owner, task.winner, this.effectTasks(owner, task.winner, [{ type: 'breakShields', count: 1 }]));
        }
        if (s.cards[task.winner]?.zone === 'battle') this.emit({ type: 'BATTLE_WON', winner: task.winner, loser: task.loser, blocked: task.blocked });
        return false;

      case 'beforeBreak':
        // 「このクリーチャーの各ブレイクの前に」：ブレイクするシールドが残っている時だけ
        if (s.cards[task.source]?.zone === 'battle' && s.players[task.defender].zones.shield.length > 0) {
          this.triggerFrom(task.source, 'onBeforeBreak');
          if (keywords(s, this.reg, task.source).destroyBeforeBreak) {
            const owner = s.cards[task.source].owner;
            this.addTrigger(owner, task.source, this.effectTasks(owner, task.source, [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } }]));
          }
          this.flushTriggers();
        }
        return false;

      case 'breakShields': {
        const shields = s.players[task.defender].zones.shield;
        if (task.byAttack && s.cards[task.source]?.zone === 'battle' && keywords(s, this.reg, task.source).breakShieldizes) {
          this.insertFront(...this.effectTasks(task.breaker, task.source, [{ type: 'deckTopTo', count: 1, to: 'shield' }]));
          return false;
        }
        const become = activeStatics(s, this.reg).find((a) => a.static.type === 'breakBecomes' && a.controller === task.breaker && s.cards[task.source]?.zone === 'battle' && matchFilter(s, this.reg, task.source, a.static.filter, a.source));
        if (become?.static.type === 'breakBecomes') {
          this.insertFront(...this.effectTasks(become.controller, become.source, become.static.effects));
          return false;
        }
        const mills = task.byAttack && s.cards[task.source]?.zone === 'battle' ? keywords(s, this.reg, task.source).breakMills : undefined;
        if (mills) {
          this.insertFront(...this.effectTasks(task.breaker, task.source, [{ type: 'deckTopTo', count: mills, to: 'graveyard', who: 'opponent' }]));
          return false;
        }
        // 「自分の要塞化されたシールドはブレイクされない」
        const burner = task.byAttack && !task.burnAsked && s.cards[task.source]?.zone === 'battle' && activeStatics(s, this.reg).find((a) => a.static.type === 'foeBreakMayBurn' && a.controller === task.defender);
        if (burner && shields.length) {
          // shortcut: 何枚ブレイクしても1回だけ聞き、まとめて墓地に置く
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'confirm', player: task.defender, source: burner.source, prompt: `${this.name(burner.source)}：ブレイクされるシールドを墓地に置いて、攻撃クリーチャーを破壊しますか？` };
            return true;
          }
          task.burnAsked = true;
          if (r.accept) {
            for (const x of shields.slice(0, task.count)) this.moveCard(x, 'graveyard');
            this.insertFront({ kind: 'leave', iid: task.source, to: 'graveyard', cause: 'destroy' });
            return false;
          }
        }
        const guarded = activeStatics(s, this.reg).some((a) => a.static.type === 'fortifiedUnbreakable' && a.controller === task.defender);
        const sealedOff = activeStatics(s, this.reg).some((a) => a.static.type === 'fortifiedUnbreakable' && a.static.all && a.controller === task.defender);
        const breakable = sealedOff ? [] : shields.filter((x) => !guarded || !isFortified(s, this.reg, x));
        const n = Math.min(task.count, breakable.length);
        if (n === 0) return false;
        if (!task.split && !task.preBreak && task.byAttack && s.cards[task.source]?.zone === 'battle' && (def(s, this.reg, task.source).abilities ?? []).some((ab) => ab.when === 'onBeforeShieldBreak')) {
          task.preBreak = true;
          this.insertFront(task);
          this.triggerFrom(task.source, 'onBeforeShieldBreak');
          this.flushTriggers();
          return false;
        }
        // このターンはじめてのブレイクは、かわりに相手のシールドを1つブレイクする
        const triedKey = `breaktried:${task.defender}`;
        if (!task.split && !task.triedMarked) {
          task.triedMarked = true;
          const first = !(s.usedThisTurn ??= []).includes(triedKey);
          if (first) s.usedThisTurn.push(triedKey);
          const mirror = first ? activeStatics(s, this.reg).find((a) => a.static.type === 'reflectFirstBreak' && a.controller === task.defender) : undefined;
          if (mirror) {
            this.log(`${this.name(mirror.source)}：自分のシールドがブレイクされるかわりに、相手のシールドを1つブレイクする`, task.defender);
            this.insertFront({ kind: 'breakShields', breaker: task.defender, source: mirror.source, defender: other(task.defender), count: 1 });
            return false;
          }
        }
        if (!task.addShieldAsked && !task.split && s.cards[task.source]?.owner !== task.defender && s.players[task.defender].zones.deck.length) {
          const key = `addshield:${task.defender}`;
          const guard = !s.usedThisTurn?.includes(key) && activeStatics(s, this.reg).find((a) => a.static.type === 'firstBreakAddShield' && a.controller === task.defender);
          if (guard) {
            const r = this.takeResponse();
            if (!r) {
              s.pending = { kind: 'confirm', player: task.defender, source: guard.source, prompt: `${this.name(guard.source)}：ブレイクされるかわりに、山札の上の1枚を新しいシールドにしますか？` };
              return true;
            }
            (s.usedThisTurn ??= []).push(key);
            task.addShieldAsked = true;
            if (r.accept) {
              // shortcut: 同時ブレイクでも、かわりにするのは1つ分だけとして扱う
              this.insertFront(...this.effectTasks(task.defender, guard.source, [{ type: 'deckTopTo', count: 1, to: 'shield' }]), ...(task.count > 1 ? [{ ...task, count: task.count - 1 }] : []));
              return false;
            }
          }
          (s.usedThisTurn ??= []).push(key);
        }
        // 「各ブレイクの前に」の能力を持つクリーチャーの攻撃：1つずつブレイクし、その前に能力を誘発させる
        if (task.byAttack && !task.split && s.cards[task.source]?.zone === 'battle' && ((def(s, this.reg, task.source).abilities ?? []).some((ab) => ab.when === 'onBeforeBreak') || keywords(s, this.reg, task.source).destroyBeforeBreak)) {
          const seq: Task[] = [];
          for (let i = 0; i < n; i++) seq.push({ kind: 'beforeBreak', source: task.source, defender: task.defender }, { ...task, count: 1, split: true });
          this.insertFront(...seq);
          return false;
        }
        let chosen: string[];
        if (task.chosen) chosen = task.chosen.filter((x) => breakable.includes(x));
        else if (!task.upTo && breakable.filter((x) => x !== task.exclude).length <= n) chosen = breakable.filter((x) => x !== task.exclude);
        else {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: task.ownerPicks || this.picksOwnShields(task.defender) ? task.defender : task.breaker, prompt: `ブレイクするシールドを${n}枚${task.upTo ? 'まで' : ''}選んでください`, candidates: breakable.filter((x) => x !== task.exclude), min: task.upTo ? 0 : n, max: n, harmful: true };
            return true;
          }
          chosen = r.selected ?? [];
        }
        if (!task.peeked && task.byAttack && chosen.length && s.cards[task.source]?.zone === 'battle' && keywords(s, this.reg, task.source).peekShieldSummon) {
          const cards = chosen.flatMap((x) => [x, ...s.cards[x].under]);
          const top = Math.max(...cards.map((x) => def(s, this.reg, x).cost));
          this.log(`${this.name(task.source)}：シールドを見せた（${cards.map((x) => this.name(x)).join('、')}）`, task.defender);
          task.peeked = true;
          task.chosen = chosen;
          this.insertFront(...this.effectTasks(task.breaker, task.source, [{ type: 'optional', effects: [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter: { typeLabelIncludes: 'サイキック', cardType: 'creature', maxCost: top - 1 } }, to: 'battle' }] }]), task);
          return false;
        }
        // 《焔の下の力持ち ワーゲン》：攻撃のブレイクには、表向きのこのシールドが含まれる
        const lure = task.byAttack ? breakable.filter((x) => s.cards[x].faceUp && def(s, this.reg, x).keywords?.shieldLure && !chosen.includes(x)) : [];
        if (lure.length && chosen.length) chosen = [...lure, ...chosen].slice(0, chosen.length);
        if (s.cards[task.source] && s.cards[task.source].owner !== task.defender && chosen.length && !s.usedThisTurn?.includes(`firstbreak:${task.defender}`)) {
          (s.usedThisTurn ??= []).push(`firstbreak:${task.defender}`);
          if (activeStatics(s, this.reg).some((a) => a.static.type === 'firstBreakLightTrigger' && a.controller === task.defender))
            for (const x of chosen) for (const c of [x, ...s.cards[x].under]) if (def(s, this.reg, c).civilizations.includes('light')) s.cards[c].breakTrigger = s.turn;
        }
        // 《我竜塔第一層 セイント・キャッスル》：相手のクリーチャーがシールドをブレイクする時、かわりにこの（城の）シールドをブレイクさせてもよい
        if (!task.castleAsked && chosen.length && s.cards[task.source]?.zone === 'battle' && s.cards[task.source].owner !== task.defender) {
          const castle = activeStatics(s, this.reg).find((a) => a.static.type === 'takeBreakInstead' && a.controller === task.defender && s.cards[a.source]?.zone === 'shield');
          if (castle && !(chosen.length === 1 && chosen[0] === castle.source)) {
            const r = this.takeResponse();
            if (!r) {
              task.chosen = chosen;
              s.pending = { kind: 'confirm', player: task.defender, source: castle.source, prompt: `シールドが${chosen.length}つブレイクされる。かわりに ${this.name(castle.source)} だけをブレイクさせますか？` };
              return true;
            }
            task.castleAsked = true;
            if (r.accept) {
              chosen = [castle.source];
              this.log(`${this.name(castle.source)}：かわりにこのシールドをブレイクさせた`, task.defender);
            }
          }
        }
        if (chosen.length && s.cards[task.source]?.zone === 'battle' && s.cards[task.source].owner !== task.defender) {
          for (const a of activeStatics(s, this.reg)) {
            if ((a.static.type !== 'castleShieldToHand' && a.static.type !== 'sgShieldSwap') || a.controller !== task.defender || task.castlesAsked?.includes(a.source)) continue;
            const host = a.static.type === 'sgShieldSwap' ? chosen.find((x) => s.cards[x].faceUp && !!def(s, this.reg, x).keywords?.shieldGo) : chosen.find((x) => s.cards[x].under.includes(a.source));
            if (!host || (a.static.type === 'castleShieldToHand' && s.cards[host].under.filter((x) => s.cards[x].faceUp && isCastleDef(this.reg[s.cards[x].cardId])).length > 1)) continue;
            const r = this.takeResponse();
            if (!r) {
              task.chosen = chosen;
              s.pending = { kind: 'confirm', player: task.defender, source: a.source, prompt: `${this.name(a.source)}：このシールドがブレイクされるかわりに、自分のシールドを1枚手札に加えますか？` };
              return true;
            }
            (task.castlesAsked ??= []).push(a.source);
            if (!r.accept) continue;
            const left = chosen.filter((x) => x !== host);
            this.insertFront(
              ...this.effectTasks(task.defender, a.source, [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'hand', shieldTrigger: true }]),
              ...(left.length ? [{ ...task, chosen: left, count: left.length }] : []),
            );
            return false;
          }
        }
        // ブレイクのかわりに自分のクリーチャーをタップする（1体でシールド1つ）
        if (!task.tapAsked && chosen.length && activeStatics(s, this.reg).some((a) => a.static.type === 'tapInsteadOfBreak' && a.controller === task.defender)) {
          const cands = battleCards(s, this.reg, task.defender).filter((b) => !s.cards[b].tapped);
          if (cands.length) {
            const r = this.takeResponse();
            if (!r) {
              task.chosen = chosen;
              s.pending = { kind: 'selectCards', player: task.defender, prompt: 'ブレイクのかわりにタップするクリーチャーを選んでください（1体でシールド1つを守る）', candidates: cands, min: 0, max: Math.min(cands.length, chosen.length) };
              return true;
            }
            task.tapAsked = true;
            for (const b of r.selected ?? []) s.cards[b].tapped = true;
            chosen = chosen.slice((r.selected ?? []).length);
          }
        }
        // ブレイクのかわりに手札を捨てる（1枚でシールド1つ）
        const guard = task.discardAsked ? undefined : activeStatics(s, this.reg).find((a) => a.static.type === 'discardInsteadOfBreak' && a.controller === task.defender)?.static;
        if (guard?.type === 'discardInsteadOfBreak' && chosen.length) {
          const cost = guard.cost ?? 1;
          const hand = s.players[task.defender].zones.hand;
          if (hand.length >= cost) {
            const r = this.takeResponse();
            if (!r) {
              task.chosen = chosen;
              s.pending = { kind: 'selectCards', player: task.defender, prompt: `ブレイクのかわりに捨てる手札を選んでください（${cost}枚でシールド1つを守る）`, candidates: [...hand], min: 0, max: Math.min(Math.floor(hand.length / cost), chosen.length) * cost };
              return true;
            }
            task.discardAsked = true;
            const saved = Math.floor((r.selected ?? []).length / cost);
            for (const c of (r.selected ?? []).slice(0, saved * cost)) {
              this.moveCard(c, 'graveyard');
              this.emit({ type: 'CARD_DISCARDED', player: task.defender, iid: c });
            }
            chosen = chosen.slice(saved);
          }
        }
        // シールド・セイバー：ブレイクされるシールド1つのかわりに、そのクリーチャーを破壊してもよい
        const saver = task.saverAsked ? undefined : battleAndFields(s, this.reg, task.defender).find((b) => keywords(s, this.reg, b).shieldSaver);
        if (saver && chosen.length) {
          const r = this.takeResponse();
          if (!r) {
            // 選んだシールドを覚えて、答えを待つ
            task.chosen = chosen;
            s.pending = { kind: 'confirm', player: task.defender, source: saver, prompt: `シールドがブレイクされる。かわりに ${this.name(saver)} を破壊しますか？（シールド1つを守る）` };
            return true;
          }
          task.saverAsked = true;
          if (r.accept) {
            this.log(`${this.name(saver)} を破壊して、シールド1つを守った`, task.defender);
            this.insertFront({ kind: 'leave', iid: saver, to: 'graveyard', cause: 'destroy' }, { ...task, chosen: chosen.slice(1), count: chosen.length - 1 });
            return false;
          }
        }
        // 下にあるカードをすべて墓地に置いて、シールド1つを守る
        const keeper = task.keeperAsked ? undefined : battleCards(s, this.reg, task.defender).find((b) => keywords(s, this.reg, b).shieldSaveByUnder && s.cards[b].under.length);
        if (keeper && chosen.length) {
          const r = this.takeResponse();
          if (!r) {
            task.chosen = chosen;
            s.pending = { kind: 'confirm', player: task.defender, source: keeper, prompt: `シールドがブレイクされる。かわりに ${this.name(keeper)} の下のカードをすべて墓地に置きますか？（シールド1つを守る）` };
            return true;
          }
          task.keeperAsked = true;
          if (r.accept) {
            for (const u of [...s.cards[keeper].under]) {
              s.cards[keeper].under = s.cards[keeper].under.filter((x) => x !== u);
              s.cards[u].zone = 'battle';
              this.moveCard(u, 'graveyard');
              this.emit({ type: 'UNDER_LEFT', iid: keeper, card: u });
            }
            this.insertFront({ ...task, chosen: chosen.slice(1), count: chosen.length - 1 });
            return false;
          }
        }
        const call = activeStatics(s, this.reg).find((a) => a.static.type === 'brokenToGraveSummon' && a.controller === task.defender);
        if (call && chosen.length && !task.toGrave) {
          const pile = chosen.flatMap((x) => [x, ...s.cards[x].under]);
          const r = this.takeResponse();
          if (!r) {
            task.chosen = chosen;
            s.pending = { kind: 'selectCards', player: task.defender, source: call.source, prompt: `${this.name(call.source)}：手札に加えるかわりに墓地に置くシールドを選んでください（置かないなら選ばずに決定）`, candidates: pile, min: 0, max: pile.length, reveal: true };
            return true;
          }
          task.toGrave = r.selected ?? [];
        }
        // ネクスト・ブレイカー：表向きのないシールドは、ブレイクするかわりに表向きにする
        if (s.cards[task.source]?.zone === 'battle' && keywords(s, this.reg, task.source).nextBreaker) {
          chosen = chosen.filter((sh) => {
            const pile = [sh, ...s.cards[sh].under];
            if (pile.some((x) => s.cards[x].faceUp)) return true;
            for (const x of pile) s.cards[x].faceUp = true;
            this.log(`${this.name(task.source)}：シールドをブレイクするかわりに表向きにした`, task.defender);
            return false;
          });
        }
        // 数字を1つ選び、そのコストのカードは手札に加えるかわりに墓地に置く
        let burnCost: number | undefined;
        if (chosen.length && s.cards[task.source]?.zone === 'battle' && keywords(s, this.reg, task.source).breakNumberBurn) {
          const r = this.takeResponse();
          if (!r) {
            task.chosen = chosen;
            s.pending = { kind: 'chooseMode', player: task.breaker, source: task.source, prompt: `${this.name(task.source)}：数字を1つ選んでください（ブレイクするシールドの中の、同じコストのカードを墓地に置く）`, options: Array.from({ length: 16 }, (_, i) => String(i)) };
            return true;
          }
          burnCost = Number(r.selected?.[0] ?? 0);
          this.log(`${this.name(task.source)}：数字「${burnCost}」を選んだ`, task.breaker);
        }
        if (activeStatics(s, this.reg).some((a) => a.static.type === 'faceUpFlipInsteadOfBreak' && a.controller === task.defender)) {
          chosen = chosen.filter((sh) => {
            const up = [sh, ...s.cards[sh].under].filter((x) => s.cards[x].faceUp);
            for (const x of up) s.cards[x].faceUp = false;
            if (up.length) this.log(`シールドをブレイクするかわりに、表向きのカードを裏返した`, task.defender);
            return !up.length;
          });
        }
        // シールドを表向きにし、その中の呪文を（1つにつき1枚まで）唱えてもよい。残りはふつうにブレイクする
        // shortcut: 下にカードが重なったシールドは対象外（束の中身の選択が必要になったら広げる）
        if (!task.openAsked && s.cards[task.source]?.zone === 'battle' && s.cards[task.source].owner !== task.defender && keywords(s, this.reg, task.source).breakOpenSpell) {
          const spells = chosen.filter((x) => !s.cards[x].under.length && !this.shieldStays(x) && (def(s, this.reg, x).type === 'spell' || !!def(s, this.reg, x).twin));
          if (spells.length) {
            const r = this.takeResponse();
            if (!r) {
              task.chosen = chosen;
              for (const x of chosen) this.log(`シールドを表向きにした：${this.name(x)}`, task.defender);
              s.pending = { kind: 'selectCards', player: s.cards[task.source].owner, source: task.source, prompt: `${this.name(task.source)}：コストを支払わずに唱える呪文を選んでください（唱えないなら選ばずに決定）`, candidates: spells, min: 0, max: spells.length, harmful: false, reveal: true };
              return true;
            }
            task.openAsked = true;
            const picks = (r.selected ?? []).filter((x) => spells.includes(x));
            if (picks.length) {
              const rest = chosen.filter((x) => !picks.includes(x));
              if (!rest.length) this.emit({ type: 'BROKE_SHIELDS', player: s.cards[task.source].owner, iid: task.source, count: picks.length });
              for (const x of picks) this.emit({ type: 'SHIELD_BROKEN', player: task.defender, iid: x });
              this.insertFront(...picks.flatMap((x) => this.effectTasks(s.cards[task.source].owner, task.source, [{ type: 'playFree', as: 'spell', target: { owner: 'opponent', zone: 'shield', count: 'all', iids: [x] } }])), ...(rest.length ? [{ ...task, chosen: rest, count: rest.length }] : []));
              return false;
            }
          }
        }
        // 城の身代わり：ブレイクされるかわりに、他の自分のシールドを1つ手札に加えてもよい
        // shortcut: 1回のブレイクで身代わりは1枚。城が複数付いたシールドでは使えない（公式どおり）
        if (!task.swapAsked && s.cards[task.source]?.zone === 'battle' && s.cards[task.source].owner !== task.defender) {
          const castled = chosen.find((sh) => {
            const c = s.cards[sh].under.filter((u) => s.cards[u].faceUp && isCastleDef(this.reg[s.cards[u].cardId]));
            return c.length === 1 && !!def(s, this.reg, c[0]).keywords?.breakSwap;
          });
          const others = s.players[task.defender].zones.shield.filter((x) => !chosen.includes(x));
          if (castled && others.length) {
            const r = this.takeResponse();
            if (!r) {
              task.chosen = chosen;
              s.pending = { kind: 'selectCards', player: task.defender, source: task.source, prompt: 'かわりに手札に加えるシールドを選んでください（加えないなら選ばずに決定）', candidates: others, min: 0, max: 1 };
              return true;
            }
            task.swapAsked = true;
            const y = (r.selected ?? []).find((x) => others.includes(x));
            if (y) {
              chosen = chosen.filter((x) => x !== castled);
              task.chosen = chosen;
              this.moveCard(y, 'hand');
              this.log('城の身代わりに、別のシールドを手札に加えた', task.defender);
            }
          }
        }
        // シールド・プラス：束になったシールドは、下のカードもすべて一緒にブレイクされる
        // 要塞化した城はシールドではない：シールドが離れたら墓地に置く
        const castles: string[] = [];
        chosen = chosen.flatMap((sh) => {
          const isCastle = (u: string) => s.cards[u].faceUp && isCastleDef(this.reg[s.cards[u].cardId]);
          castles.push(...s.cards[sh].under.filter(isCastle));
          if (s.cards[sh].under.some((u) => isCastle(u) && this.reg[s.cards[u].cardId]?.statics?.some((a) => a.type === 'castleShieldTrigger'))) {
            for (const x of [sh, ...s.cards[sh].under]) s.cards[x].breakTrigger = s.turn;
          }
          const under = s.cards[sh].under.filter((u) => !isCastle(u));
          s.cards[sh].under = [];
          for (const u of under) {
            s.cards[u].zone = 'shield';
            shields.push(u);
          }
          return [sh, ...under];
        });
        // 「このクリーチャーがシールドをブレイクした時」：1回のブレイクで1度
        if (chosen.length && s.cards[task.source]?.zone === 'battle') this.emit({ type: 'BROKE_SHIELDS', player: s.cards[task.source].owner, iid: task.source, count: chosen.length });
        const triggers: Task[] = [];
        // ブレイクしたシールドを手札に加えるかわりに墓地に置く
        const srcKw = s.cards[task.source]?.zone === 'battle' ? keywords(s, this.reg, task.source) : undefined;
        const burn = !!srcKw?.shieldBurn;
        // 「そのシールドを手札に加えるかわりに持ち主の山札の下に置く」
        const toBottom = srcKw?.shieldBreakTo === 'deckBottom';
        let bottomed = 0;
        const stolen: string[] = [];
        for (const sh of chosen) {
          if (this.shieldStays(sh)) continue;
          if (task.toGrave?.includes(sh)) {
            this.moveCard(sh, 'graveyard');
            this.emit({ type: 'SHIELD_BROKEN', player: task.defender, iid: sh });
            continue;
          }
          if (burnCost !== undefined) {
            const c = def(s, this.reg, sh);
            this.log(`シールドを表向きにした：${this.name(sh)}`, task.defender);
            if (c.cost === burnCost || c.twin?.cost === burnCost) {
              this.moveCard(sh, 'graveyard');
              continue;
            }
          }
          if (srcKw?.breakToGraveIfFoeNoHand && !s.players[s.cards[sh].owner].zones.hand.length) {
            this.moveCard(sh, 'graveyard');
            continue;
          }
          // 「そのシールドをかわりに持ち主の山札の一番上に置く」
          if (srcKw?.shieldBreakTo === 'deckTop') {
            this.moveCard(sh, 'deck', { toTop: true });
            continue;
          }
          // 5.S.D.：「相手はそのシールドのカードを手札に加えるかわりに、自身の山札の上から4枚目の位置に、横向きに刺す」
          if (srcKw?.shieldBreakTo === 'deckFourthSideways') {
            this.moveCard(sh, 'deck', { deckPos: 4, sideways: true });
            continue;
          }
          if (srcKw?.shieldBreakTo === 'mana') {
            this.moveCard(sh, 'mana');
            continue;
          }
          if (toBottom) {
            this.moveCard(sh, 'deck', { toTop: false });
            bottomed++;
            continue;
          }
          if (srcKw?.breakCastsTriggers && def(s, this.reg, sh).type === 'spell' && def(s, this.reg, sh).keywords?.shieldTrigger) {
            this.log(`シールドを見せた：${this.name(sh)}`, task.defender);
            stolen.push(sh);
            continue;
          }
          // 「それが「S・トリガー」を持つ呪文なら、自分がコストを支払わずに唱える」
          if (srcKw?.stealTriggerSpell && def(s, this.reg, sh).type === 'spell' && this.hasShieldTrigger(task.defender, sh)) {
            s.cards[sh].faceUp = true;
            this.log(`シールドを表向きにした：${this.name(sh)}`, task.defender);
            this.emit({ type: 'SHIELD_BROKEN', player: task.defender, iid: sh });
            triggers.push(...this.effectTasks(task.breaker, task.source, [{ type: 'playFree', target: { owner: 'any', zone: 'shield', count: 'all', iids: [sh], anyZone: true } }]));
            continue;
          }
          // シールド・ゴーで表向きのシールドは、手札に加えるかわりに墓地へ
          const goDown = s.cards[sh].faceUp && !!def(s, this.reg, sh).keywords?.shieldGo;
          this.moveCard(sh, burn || goDown || (srcKw?.breakBurnTrigger && this.hasShieldTrigger(task.defender, sh)) || (srcKw?.breakBurnNonTrigger && !this.hasShieldTrigger(task.defender, sh)) ? 'graveyard' : 'hand');
          if (activeStatics(s, this.reg).some((a) => a.static.type === 'revealBroken' && a.controller === task.breaker)) this.log(`ブレイクされたシールドを見せた：${this.name(sh)}`, task.defender);
          if (goDown) continue;
          this.emit({ type: 'SHIELD_BROKEN', player: task.defender, iid: sh });
          // 表向きの城は手札に加わらず墓地に置かれる
          if (burn || s.cards[sh].zone !== 'hand') continue;
          const d = def(s, this.reg, sh);
          if (this.hasShieldTrigger(task.defender, sh) && !srcKw?.breakNoTrigger) triggers.push({ kind: 'shieldTrigger', player: task.defender, iid: sh, by: task.source });
          // S・バック：「（その文明の）カードを自分のシールドゾーンから手札に加える時、そのカードを捨ててもよい。そうしたら、コストを支払わずにこの呪文を唱える」
          for (const h of handCards(s, task.defender)) {
            const kw = h === sh ? undefined : def(s, this.reg, h).keywords;
            if (kw?.sBackIf && !evalCondition(s, this.reg, task.defender, kw.sBackIf, false, h)) continue;
            const sameCiv = def(s, this.reg, h).type === 'spell' && def(s, this.reg, h).civilizations.some((c) => d.civilizations.includes(c)) && activeStatics(s, this.reg).some((a) => a.static.type === 'sBackSameCiv' && a.controller === task.defender);
            const hit = (sameCiv && h !== sh) || (!!kw?.sBack && ([] as string[]).concat(kw.sBack).some((c) => (d.civilizations as string[]).includes(c))) || (!!kw?.sBackMulti && d.civilizations.length > 1) || !!kw?.sBackRaces?.some((r) => d.races.some((x) => x.includes(r)));
            if (!hit || (kw?.sBackCost !== undefined && d.cost !== kw.sBackCost)) continue;
            triggers.push({
              kind: 'confirmOptional',
              controller: task.defender,
              source: h,
              effects: [{ type: 'sBack', shield: sh, spell: h }],
            });
          }
          if (d.twin && activeStatics(s, this.reg).some((a) => a.static.type === 'twinSBack' && a.controller === task.defender))
            triggers.push({ kind: 'confirmOptional', controller: task.defender, source: sh, effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 'all', filter: { selfOnly: true } }, to: 'graveyard' }, { type: 'playFromHandFree', filter: { twinpact: true } }] });
          // 多色マナ武装5のスーパー・S・バック：手札に加わったこのカードを捨てて、コストを支払わずに実行する
          const mana = s.players[task.defender].zones.mana;
          if (d.keywords?.superSBackArmed && mana.length >= 5 && new Set(mana.flatMap((x) => def(s, this.reg, x).civilizations)).size >= 5) {
            triggers.push({ kind: 'confirmOptional', controller: task.defender, source: sh, effects: [{ type: 'playFree', target: { owner: 'self', zone: 'hand', count: 1, filter: { selfOnly: true } } }], cutIn: 'S・バック' });
          }
          // G・ストライク：相手のクリーチャーを1体選んでもよい。このターン、そのクリーチャーは攻撃できない
          // 「このクリーチャーの攻撃中、相手は「G・ストライク」を使えない」
          const noG = task.byAttack && s.cards[task.source]?.zone === 'battle' && !!keywords(s, this.reg, task.source).noGStrikeAgainst;
          const granted = activeStatics(s, this.reg).some((a) => a.static.type === 'gStrikeGrant' && a.controller === task.defender && matchFilter(s, this.reg, sh, a.static.filter, a.source));
          if ((d.keywords?.gStrike || granted) && !noG) {
            triggers.push({
              kind: 'confirmOptional',
              controller: task.defender,
              source: sh,
              effects: [{ type: 'gStrikeUsed' }, { type: 'grantKeyword', target: { owner: 'opponent', zone: 'battle', count: 1 }, keywords: { cannotAttack: true } }],
              cutIn: 'G・ストライク',
            });
          }
        }
        for (const x of castles) this.moveCard(x, 'graveyard');
        this.log(`シールドを${chosen.length}枚ブレイク（残り${shields.length}枚）${burn ? '：墓地に置いた' : toBottom ? '：山札の下に置いた' : ''}`, task.breaker);
        // 「その後、各プレイヤーはこうして置かれたシールドの数、カードを引く」
        if (bottomed && srcKw?.shieldBreakEachDraws) {
          for (const p of [task.breaker, task.defender]) this.draw(p, bottomed);
          this.log(`各プレイヤーはカードを${bottomed}枚引く`, task.breaker);
        }
        // キリフダッシュ：この攻撃でシールドをブレイクしたことを、攻撃の終わりの処理に伝える
        if (task.byAttack && chosen.length) for (const t of s.queue) if (t.kind === 'attackEnd') t.broke = true;
        // ルール：S・トリガーが2枚以上あれば、ブレイクされたプレイヤーが使う順番を選ぶ
        const st = triggers.filter((t): t is Extract<Task, { kind: 'shieldTrigger' }> => t.kind === 'shieldTrigger');
        const rest = triggers.filter((t) => t.kind !== 'shieldTrigger');
        this.insertFront(...(st.length > 1 ? [{ kind: 'orderShieldTriggers', player: task.defender, iids: st.map((t) => t.iid), by: task.source } as Task] : st), ...rest);
        if (stolen.length) this.insertFront(...this.effectTasks(task.breaker, task.source, stolen.map((iid) => ({ type: 'playRevealed' as const, iid, as: 'spell' as const, confirmed: true }))));
        const buried = (task.toGrave ?? []).filter((x) => s.cards[x].zone === 'graveyard');
        if (call?.static.type === 'brokenToGraveSummon' && buried.length)
          this.insertFront(...this.effectTasks(task.defender, call.source, [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, filter: { ...call.static.filter, anyOf: buried.map((x) => ({ minCost: def(s, this.reg, x).cost, maxCost: def(s, this.reg, x).cost })) } }, to: 'battle' }]));
        return false;
      }

      case 'shieldTrigger':
        return this.execShieldTrigger(task.player, task.iid, task.by);

      case 'orderShieldTriggers': {
        // まだ手札にあるS・トリガーだけ（先に使った能力で手札から離れたものは使えない）
        const left = task.iids.filter((x) => s.cards[x]?.zone === 'hand');
        if (left.length <= 1) {
          this.insertFront(...left.map((iid): Task => ({ kind: 'shieldTrigger', player: task.player, iid, by: task.by })));
          return false;
        }
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: task.player, prompt: 'S・トリガーが2枚以上あります。先に処理するカードを選んでください（選んだカードから、使うかどうかを聞きます）', options: left.map((x) => this.name(x)) };
          return true;
        }
        const first = left[Number(r.selected?.[0])] ?? left[0];
        this.insertFront({ kind: 'shieldTrigger', player: task.player, iid: first, by: task.by }, { kind: 'orderShieldTriggers', player: task.player, iids: left.filter((x) => x !== first), by: task.by });
        return false;
      }
    }
  }

  /** 手札に加えたシールドのカードが「S・トリガー」を持つか（ツインパクトはどちらかの面・条件つき・与えられたものも） */
  private hasShieldTrigger(player: PlayerId, iid: string): boolean {
    const d = def(this.s, this.reg, iid);
    if (this.s.cards[iid].sTriggerLocked) return false;
    return !!(d.keywords?.shieldTrigger || d.twin?.keywords?.shieldTrigger || this.conditionalTrigger(player, iid) || this.spellTriggerGranted(player, iid));
  }

  private execShieldTrigger(player: PlayerId, iid: string, by?: string): boolean {
    const s = this.s;
    const inst = s.cards[iid];
    if (!inst || inst.zone !== 'hand') return false;
    const d = def(s, this.reg, iid);
    // 「シールドゾーンから自分の手札に加えられる呪文はすべて、「S・トリガー」を得る」：呪文の面（ツインパクトは呪文側）
    const granted = this.spellTriggerGranted(player, iid);
    const sides = (['main', 'twin'] as const).filter((side) =>
      side === 'main' ? d.keywords?.shieldTrigger || this.conditionalTrigger(player, iid) || (granted && d.type === 'spell') : d.twin?.keywords?.shieldTrigger || ((granted || this.conditionalTrigger(player, iid, true)) && !!d.twin),
    );
    // 「相手のエレメントの能力を無視する」：無視される面の「S・トリガー」は使えない
    const usable = sides.filter((x) => !shieldTriggerIgnored(s, this.reg, iid, x));
    if (!usable.length) {
      const by = sides.map((x) => shieldTriggerIgnored(s, this.reg, iid, x)).find(Boolean);
      this.log(`${by ? this.name(by) : '効果'} の能力により、${this.name(iid)} の能力は無視され「S・トリガー」は使えない`, player);
      return false;
    }
    sides.splice(0, sides.length, ...usable);
    // 「相手は「S・トリガー」を使えない」
    const card = def(s, this.reg, iid);
    const lockedBy = sides.map((x) => shieldTriggerLocked(s, this.reg, player, playFace(card, x), card));
    const locked = lockedBy.every(Boolean) ? lockedBy[0] : null;
    if (!locked) sides.splice(0, sides.length, ...sides.filter((_, k) => !lockedBy[k]));
    if (locked) {
      this.log(`${this.name(locked)} の能力により、${this.name(iid)} の「S・トリガー」は使えない`, player);
      return false;
    }
    const r = this.takeResponse();
    if (!r) {
      if (sides.length === 1) s.pending = { kind: 'confirm', player, source: iid, prompt: `S・トリガー「${playFace(d, sides[0]).name}」を使いますか？` };
      else s.pending = { kind: 'chooseMode', player, source: iid, prompt: 'S・トリガーを使いますか？', options: [...sides.map((x) => `${playFace(d, x).name}を使う`), '使わない'] };
      return true;
    }
    const side = sides.length === 1 ? (r.accept ? sides[0] : null) : (sides[Number(r.selected?.[0])] ?? null);
    if (!side) return false;
    const face = playFace(d, side);
    const restricted = playRestriction(s, this.reg, player, iid, side) ?? freeCastLocked(s, this.reg, player, iid, side);
    if (restricted) {
      this.log(`${face.name}：${restricted}`, player);
      return false;
    }
    let evolveOn: string | undefined;
    if (face.type === 'evolution') {
      evolveOn = evolutionBases(s, this.reg, player, iid)[0];
      if (!evolveOn) {
        this.log(`${face.name}：進化元がいないため使えません`, player);
        return false;
      }
    }
    this.log(`S・トリガー！ ${face.name}`, player);
    this.emit({ type: 'CUT_IN', player, iid, label: 'S・トリガー' });
    this.emit({ type: 'CARD_PLAYED', player, iid, from: 'shield' });
    if (by && s.cards[by]?.zone === 'battle' && s.cards[by].owner !== player) this.triggerFrom(by, 'onBrokenTriggerUsed');
    for (const x of [...battleCards(s, this.reg, 0), ...battleCards(s, this.reg, 1)]) this.triggerFrom(x, 'onShieldTriggerUsed', (ab) => this.whoMatches(ab.who, s.cards[x].owner, player));
    if (d.keywords?.crossOnTrigger) this.insertFront(...this.effectTasks(player, iid, [{ type: 'attachGear', target: { owner: 'self', zone: 'battle', count: 1 }, to: 'choose', iids: [iid] }]));
    this.insertFront(face.type === 'spell' ? { kind: 'castSpell', player, iid, side, from: 'shield' } : { kind: 'enterBattle', player, iid, evolveOn, summoned: true });
    return false;
  }

  /** 「シールドゾーンから自分の手札に加えられる呪文はすべて、「S・トリガー」を得る」がこのカードに効くか（呪文か、呪文側のあるツインパクト） */
  private spellTriggerGranted(player: PlayerId, iid: string): boolean {
    const d = def(this.s, this.reg, iid);
    if (d.type !== 'spell' && !d.twin) return false;
    return activeStatics(this.s, this.reg).some((a) => a.static.type === 'shieldSpellsTrigger' && a.controller === player);
  }

  private shieldPlusUsed(player: PlayerId, source: string, shields: string[]): void {
    this.s.lastChosen = shields;
    for (const iid of this.s.players[player].zones.battle) this.triggerFrom(iid, 'onShieldPlus', (ab) => ab.who === 'self' || iid === source);
  }

  private castlePlaced(player: PlayerId): void {
    for (const iid of this.s.players[player].zones.battle) this.triggerFrom(iid, 'onCastlePlaced', () => true);
  }

  /** 直前に選んだ（動かした）カードの数。repeat の chosenFilter があれば合うものだけ */
  private chosenCount(e: EffectDef): number {
    const chosen = this.s.lastChosen ?? [];
    const f = e.type === 'repeat' ? e.chosenFilter : undefined;
    return f ? chosen.filter((x) => this.s.cards[x] && matchFilter(this.s, this.reg, x, f, undefined, true)).length : chosen.length;
  }

  /** 「〜があれば、自分のシールドゾーンにあるこの呪文に「S・トリガー」を与える」の条件を満たすか */
  private conditionalTrigger(player: PlayerId, iid: string, twinSide = false): boolean {
    const cond = def(this.s, this.reg, iid).shieldTriggerIf;
    if (!twinSide && cond && evalCondition(this.s, this.reg, player, cond, false, iid)) return true;
    // twinSide：ツインパクトの呪文側にも与える効果（「手札に加えるシールドカードすべてに」）だけを見る
    if (this.s.cards[iid].breakTrigger === this.s.turn && !twinSide) return true;
    return activeStatics(this.s, this.reg).some((a) => a.static.type === 'shieldTriggerGrant' && (!a.static.faceUpOnly || this.s.cards[iid].faceUp === true) && (!a.static.exOnly || !!this.s.cards[iid].exShield) && (!twinSide || a.static.allSides) && (!a.static.chosenOnly || !!a.static.iids?.includes(iid)) && a.controller === player && matchFilter(this.s, this.reg, iid, a.static.filter, a.source));
  }

  /** 侵略・革命チェンジ：攻撃中のクリーチャーが条件に合えば、手札のカードを使ってもよい（何度でも） */
  private execAttackSwap(player: PlayerId): boolean {
    const s = this.s;
    const c = s.combat;
    if (c && !this.response && !attackSwapCandidates(s, this.reg, player, c.attacker).length) c.swapFirst = false;
    if (!c || s.cards[c.attacker]?.zone !== 'battle') {
      if (c) c.swapFirst = false;
      return false;
    }
    const candidates = attackSwapCandidates(s, this.reg, player, c.attacker);
    if (!candidates.length) return false;
    const r = this.takeResponse();
    if (!r) {
      s.pending = {
        kind: 'selectCards',
        player,
        source: c.attacker,
        prompt: `${this.name(c.attacker)} の攻撃時に、侵略・革命チェンジ・アタック・チャンスで使うカードを選んでください（使わないなら選ばずに決定）`,
        candidates,
        min: 0,
        max: 1,
      };
      return true;
    }
    const pick = r.selected?.[0];
    if (!pick) {
      c.swapFirst = false;
      return false;
    }
    // 一度使おうとしたカードは、この攻撃中はもう聞かない（出られなかった時に聞き続けない）
    (c.swapTried ??= []).push(pick);
    // 使い終わるまで（もう一度使えるか聞き終わるまで）、待っている能力は解決しない
    c.swapFirst = true;
    const d = def(s, this.reg, pick);
    const old = c.attacker;
    if (d.attackSwap?.kind === 'attackChance') {
      // アタック・チャンス：コストを支払わずに使う
      this.log(`アタック・チャンス！ ${d.name}`, player);
      this.emit({ type: 'CUT_IN', player, iid: pick, label: 'アタック・チャンス' });
      // 使い終わってから、もう一度使えるカードがないか聞く（insertFront は前に積むので先に積む）
      this.insertFront({ kind: 'attackSwap', player });
      // アタック・チャンスは呪文の能力なので、ツインパクトは呪文側を唱える
      this.playFree(player, pick, isCreatureType(d.type) && !d.twin ? 'creature' : 'spell');
    } else if (swapOf(s, this.reg, pick, old)?.kind === 'revolution') {
      // 革命チェンジ：攻撃中のクリーチャーを手札に戻し、このクリーチャーを出して攻撃を続ける
      c.revolutionUsed = true;
      this.log(`革命チェンジ！ ${this.name(old)} を手札に戻し、${d.name} を出す`, player);
      this.emit({ type: 'CUT_IN', player, iid: pick, label: '革命チェンジ' });
      this.emit({ type: 'CARD_PLAYED', player, iid: pick });
      this.insertFront(
        // 山札の上から入れ替えた時、戻るクリーチャーは手札ではなく山札の上へ
        { kind: 'leave', iid: old, ...(s.cards[pick].zone === 'deck' ? { to: 'deck' as const, toTop: true } : { to: 'hand' as const }), cause: 'effect' },
        { kind: 'enterBattle', player, iid: pick, tapped: true, replaceAttacker: true, byRevolution: true, ...(d.psychic && swapOf(s, this.reg, pick, old) === d.psychic.back.attackSwap ? { asBack: true } : {}) },
        { kind: 'attackSwap', player },
      );
    } else if (s.cards[pick].zone === 'battle') {
      // S級侵略[宇宙]・[轟速]：バトルゾーンのこのクリーチャーを攻撃中のクリーチャーの上に重ねる（新たに出たことにはならない）
      this.log(`S級侵略！ バトルゾーンの ${d.name} を ${this.name(old)} の上に重ねる`, player);
      this.emit({ type: 'CUT_IN', player, iid: pick, label: 'S級侵略' });
      this.stackFromBattle(pick, old, !!d.attackSwap?.battleCardOnly);
      this.carryAttackCount(old, pick);
      // 「このクリーチャーを別のクリーチャーの上に重ねた時」（新たに出たことにはならないが、重ねたことにはなる）
      this.stacked(pick);
      this.insertFront({ kind: 'attackSwap', player });
    } else {
      // 侵略：攻撃中のクリーチャーの上に重ねて進化し、攻撃を続ける
      const from = s.cards[pick].zone;
      const fromText = from === 'graveyard' ? '墓地から' : from === 'mana' ? 'マナゾーンから' : '';
      if (from === 'hyperspatial') {
        // P侵略：超次元ゾーンから攻撃中のクリーチャーの上に重ねる
        this.log(`P侵略！ ${this.name(old)} の上に超次元ゾーンから ${d.name} を重ねる`, player);
        this.emit({ type: 'CUT_IN', player, iid: pick, label: 'P侵略' });
        this.emit({ type: 'CARD_PLAYED', player, iid: pick });
        this.insertFront({ kind: 'enterBattle', player, iid: pick, evolveOn: old, replaceAttacker: true }, { kind: 'attackSwap', player });
        return false;
      }
      this.log(`${fromText ? 'S級' : ''}侵略！ ${this.name(old)} の上に ${fromText}${d.name} を重ねる`, player);
      this.emit({ type: 'CUT_IN', player, iid: pick, label: `${fromText ? 'S級' : ''}侵略` });
      this.emit({ type: 'CARD_PLAYED', player, iid: pick });
      this.insertFront({ kind: 'enterBattle', player, iid: pick, evolveOn: old, replaceAttacker: true }, { kind: 'attackSwap', player });
    }
    return false;
  }

  /** 攻撃中に重ねた（入れ替わった）クリーチャーに、このターンの攻撃回数を引き継ぐ（「各ターン最初の攻撃」） */
  private carryAttackCount(from: string, to: string): void {
    const used = (this.s.usedThisTurn ??= []);
    for (let i = used.filter((k) => k === `atk:${from}`).length; i > 0; i--) used.push(`atk:${to}`);
  }

  /**
   * S級侵略：バトルゾーンにある top を、攻撃中の attacker の上に重ねて攻撃を続けさせる。
   * cardOnly なら top のカードだけを移し、下にあったカードはバトルゾーンに残る（[宇宙]）。そうでなければ下のカードごと移す（[轟速]）
   */
  private stackFromBattle(top: string, attacker: string, cardOnly: boolean): void {
    const s = this.s;
    const inst = s.cards[top];
    const base = s.cards[attacker];
    const bz = s.players[inst.owner].zones.battle;
    let carried = inst.under;
    if (cardOnly && carried.length) {
      // 下にあったカードの一番上が、そのままバトルゾーンに残る
      const [next, ...rest] = carried;
      s.cards[next].under = rest;
      s.cards[next].tapped = inst.tapped;
      bz.splice(bz.indexOf(top), 1, next);
      carried = [];
    } else {
      bz.splice(bz.indexOf(top), 1);
    }
    // 攻撃中のクリーチャーの位置に、重ねたカードを置く（攻撃中なのでタップ状態を引き継ぐ）
    bz.splice(bz.indexOf(attacker), 1, top);
    inst.under = [...carried, attacker, ...base.under];
    base.under = [];
    inst.tapped = base.tapped;
    if (s.combat) {
      s.combat.attacker = top;
      for (const t of s.queue) if (t.kind === 'blockStep' || t.kind === 'attackResolve' || t.kind === 'attackEnd') t.attacker = top;
    }
  }

  /** バトルゾーンを離れる処理。置換効果があればここで適用する */
  // ───────────────────────── 封印・禁断解放 ─────────────────────────

  /** コマンドが出た時：その持ち主は、コマンドと同じ文明を持つ自身のカードから封印を1つ墓地に置く */
  private execCommandUnseal(task: Extract<Task, { kind: 'commandUnseal' }>): boolean {
    const s = this.s;
    const { player, command } = task;
    const cd = s.cards[command] ? def(s, this.reg, command) : undefined;
    const civs = cd?.civilizations ?? [];
    // 最終禁断フィールド：自分の封印は各ターン1つだけ、条件に合うコマンドの召喚でしか外せない（封印の文明は問わない）
    const final = this.finalField(player);
    if (final) {
      const u = this.reg[s.cards[final].cardId].forbidden!.final!.unseal;
      if (!(task.summoned || s.cards[command]?.enteredByInvasionZero) || !cd || cd.cost < u.minCost || !civs.some((c) => u.civilizations.includes(c)) || (s.usedThisTurn ?? []).includes(`unseal:${player}`)) return false;
    }
    const candidates = s.players[player].zones.battle.filter((iid) => s.cards[iid].seals?.length && (final || def(s, this.reg, iid).civilizations.some((c) => civs.includes(c))));
    if (candidates.length === 0 || this.sealsLocked(player)) return false;
    let pick = task.pick ?? candidates[0];
    if (!task.pick && candidates.length > 1) {
      const r = this.takeResponse();
      if (!r) {
        s.pending = {
          kind: 'selectCards',
          player,
          source: command,
          prompt: `${this.name(command)}（コマンド）：封印を1つ外すカードを選んでください`,
          candidates,
          min: 1,
          max: 1,
        };
        return true;
      }
      pick = r.selected?.[0] ?? pick;
    }
    task.pick = pick;
    const seals = s.cards[pick].seals!;
    let seal = seals[seals.length - 1];
    // 最終禁断フィールドは、どの隅の封印を外すか選ぶ（隅ごとに「封印が外された時」の効果が違う）
    const corners = s.cards[pick].cornerSeals;
    if (corners) {
      const left = corners.map((x, k) => (x ? k : -1)).filter((k) => k >= 0);
      const final_ = this.reg[s.cards[pick].cardId].forbidden!.final!;
      const label = (k: number) => (final_.labels[k] || '禁断爆発の隅（効果なし）');
      let k = left[0];
      if (left.length > 1) {
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player, source: pick, prompt: `${this.name(pick)}：外す封印（隅）を選んでください`, options: left.map(label) };
          return true;
        }
        k = left[Number(r.selected?.[0])] ?? k;
      }
      seal = corners[k]!;
    }
    if (final) (s.usedThisTurn ??= []).push(`unseal:${player}`);
    this.log(`${this.name(command)}（コマンド）が出たので、${this.name(pick)} の封印を1つ墓地に置く（残り${seals.length - 1}）`, player);
    this.moveCard(seal, 'graveyard');
    return false;
  }

  /** 裏返る前の最終禁断フィールド（自分のバトルゾーンにあれば） */
  private finalField(player: PlayerId): string | undefined {
    const s = this.s;
    return s.players[player].zones.battle.find((b) => !s.cards[b].flipped && !!this.reg[s.cards[b].cardId]?.forbidden?.final);
  }

  /** 相手の《終焉の禁断 ドルマゲドンX》：player は自身のクリーチャーに付いている封印を墓地に置けない */
  private sealsLocked(player: PlayerId, by?: string): boolean {
    const s = this.s;
    if ((!by || isCreatureType(def(s, this.reg, by).type)) && s.players.some((p) => p.zones.battle.some((b) => !isIgnored(s, this.reg, b) && keywords(s, this.reg, b).creaturesKeepSeals))) return true;
    const lock = s.players[other(player)].zones.battle.find((b) => !isIgnored(s, this.reg, b) && keywords(s, this.reg, b).lockOpponentSeals);
    if (lock) this.log(`${this.name(lock)} の能力により、封印を墓地に置けない`, player);
    return !!lock;
  }

  /** カードに封印を1つ付ける（持ち主の山札の上から1枚目を裏向きで重ねる） */
  sealCard(iid: string, silent = false): boolean {
    const s = this.s;
    const inst = s.cards[iid];
    if (inst.zone === 'battle' && keywords(s, this.reg, iid).cannotBeSealed) {
      if (!silent) this.log(`${this.name(iid)} に封印は付けられない`, inst.owner);
      return false;
    }
    const top = this.topOfDeck(inst.owner);
    if (!top) {
      if (!silent) this.log(`山札がないため ${this.name(iid)} に封印を付けられない`, inst.owner);
      return false;
    }
    this.moveCard(top, 'seal');
    (inst.seals ??= []).push(top);
    if (!silent) this.log(`${this.name(iid)} に封印を1つ付けた`, inst.owner);
    return true;
  }

  /** 封印が外れた後の処理：禁断の鼓動なら禁断解放、封印されていたクリーチャーなら元に戻る */
  private afterSealRemoved(holder: string): void {
    const s = this.s;
    const inst = s.cards[holder];
    if (!inst || inst.zone !== 'battle' || inst.seals?.length) return;
    delete inst.seals;
    this.triggerFrom(holder, 'onSealsCleared');
    const d = this.reg[inst.cardId];
    if (d?.forbidden?.final && !inst.flipped) {
      // 禁断爆発：四隅（禁断コア）と1体のクリーチャーとして合体する
      inst.flipped = true;
      inst.forbiddenCores = 4;
      delete inst.cornerSeals;
      this.log(`${d.name} の封印がすべてなくなった。禁断爆発！ ${d.forbidden.creature.name} に裏返る`, inst.owner);
      this.triggerFrom(holder, 'onUnleash');
    } else if (d?.forbidden && !inst.flipped) {
      inst.flipped = true;
      this.log(`${d.name} の封印がすべてなくなった。禁断解放！ ${d.forbidden.creature.name} に裏返る`, inst.owner);
      this.triggerFrom(holder, 'onUnleash');
    } else if (d?.type === 'field' && d.typeLabel?.includes('フィールド')) {
      // 禁断フィールド（FORBIDDEN SUNRISE）：「このフィールドから封印がすべて外された時」＝禁断爆発
      this.log(`${this.name(holder)} の封印がすべてなくなった。禁断爆発！`, inst.owner);
      this.triggerFrom(holder, 'onUnleash');
    } else {
      this.log(`${this.name(holder)} の封印がすべてなくなった`, inst.owner);
    }
  }

  /** クロスギアをクリーチャーにクロスする（付け替えもこれ）。「このクリーチャーにクロスギアをクロスする時」を誘発させる */
  private crossGear(gear: string, host: string, player: PlayerId, note = ''): void {
    this.s.cards[gear].equippedTo = host;
    this.log(`${this.name(gear)} を ${this.name(host)} に${isCrossGear(this.reg[this.s.cards[gear].cardId]) ? 'クロス' : '装備'}した${note}`, player);
    this.triggerFrom(host, 'onCrossed');
    if (!isCrossGear(this.reg[this.s.cards[gear].cardId]) || this.s.cards[gear].owner !== player) return;
    for (const x of this.s.players[player].zones.mana) {
      const race = def(this.s, this.reg, x).keywords?.crossFromMana;
      if (!race || !def(this.s, this.reg, host).races.some((r) => r.includes(race))) continue;
      this.addTrigger(player, x, [{ kind: 'confirmOptional', controller: player, source: x, effects: [{ type: 'crossFromMana', host }] }]);
    }
  }

  /** G・リンク：このカードがつながる自分のゴッド（左は中央か右に、右は中央か左に、中央は左か右に。同じ種類はひとつまで） */
  private godLinkHeads(player: PlayerId, iid: string): string[] {
    const s = this.s;
    const kind = this.reg[s.cards[iid].cardId]?.keywords?.gLink;
    if (!kind) return [];
    const names = this.reg[s.cards[iid].cardId]?.keywords?.gLinkNames;
    return battleCards(s, this.reg, player).filter((h) => {
      if (h === iid) return false;
      // 名前の指定があれば、その名前のクリーチャー（まだ同じ側にリンクしていないもの）にだけつながる
      // 4枚のG・リンク：リンクしているどれかの名前が合い、自分の位置が空いていればよい
      if (names && /^(top|bottom)/.test(kind)) return [h, ...(s.cards[h].godLinks ?? [])].some((g) => names.includes(this.reg[s.cards[g].cardId].name)) && !godLinkKinds(s, this.reg, h).includes(kind);
      if (names && !this.reg[s.cards[iid].cardId]?.keywords?.gLinkAny) return names.includes(def(s, this.reg, h).name) && !(s.cards[h].godLinks ?? []).some((g) => this.reg[s.cards[g].cardId]?.keywords?.gLink === kind);
      if (names?.includes(def(s, this.reg, h).name)) return true;
      const kinds = godLinkKinds(s, this.reg, h);
      if (!kinds.length || kinds.includes(kind)) return false;
      return kind === 'center' ? kinds.some((k) => k !== 'center') : kinds.some((k) => k === 'center' || k !== kind);
    });
  }

  /** G・リンク：god を head のゴッドにリンクして1体のクリーチャーにする */
  private linkGod(head: string, god: string, player: PlayerId): void {
    const s = this.s;
    const bz = s.players[s.cards[god].owner].zones.battle;
    const at = bz.indexOf(god);
    if (at >= 0) bz.splice(at, 1);
    s.cards[head].godLinks = [...(s.cards[head].godLinks ?? []), god];
    this.log(`G・リンク：${this.reg[s.cards[god].cardId].name} が ${this.reg[s.cards[head].cardId].name} にリンクした`, player);
    this.triggerFrom(head, 'onGodLinked');
  }

  /** 「可能なら毎ターン攻撃する」クリーチャーが攻撃できるうちは、攻撃を終われない */
  private checkForcedAttack(player: PlayerId): void {
    const forced = forcedAttackers(this.s, this.reg, player);
    if (forced.length) throw new IllegalAction(`${this.name(forced[0])} は可能なら攻撃しなければなりません`);
  }

  /** 「このクリーチャーが進化する時、このカードをクロスギア側に裏返し、その進化クリーチャーにクロスする」 */
  private gearFromUnder(top: string): void {
    const s = this.s;
    const inst = s.cards[top];
    for (const u of [...inst.under]) {
      if (!this.reg[s.cards[u].cardId]?.keywords?.gearOnEvolve) continue;
      inst.under.splice(inst.under.indexOf(u), 1);
      const g = s.cards[u];
      g.zone = 'battle';
      g.flipped = true;
      g.tapped = false;
      g.equippedTo = top;
      s.players[g.owner].zones.battle.push(u);
      this.log(`${this.name(u)} はクロスギアになって ${this.name(top)} にクロスした`, g.owner);
    }
  }

  /** G・リンクしているゴッドは代表（リンク先）と1体のクリーチャー */
  private godHead(iid: string): string {
    return Object.values(this.s.cards).find((c) => c.godLinks?.includes(iid))?.iid ?? iid;
  }

  private execLeave(task: Extract<Task, { kind: 'leave' }>): boolean {
    const s = this.s;
    // リンク中の1枚が指された時も、1体が離れるものとして扱う
    const head = this.godHead(task.iid);
    if (head !== task.iid) {
      this.insertFront({ ...task, iid: head });
      return false;
    }
    const inst = s.cards[task.iid];
    if (!inst || inst.zone !== 'battle') return false;
    // G・リンクしたゴッド：離れるのはその中の1枚だけ（持ち主が選ぶ）。残りはバトルゾーンに残る
    if (inst.godLinks?.length) {
      // 「リンクしているゴッドのカードは離れない」
      if (s.ignoreStayTurn !== s.turn && cannotLeaveNow(s, this.reg, task.iid, task.cause === 'destroy', task.to)) return false;
      const group = [task.iid, ...inst.godLinks];
      const r = this.takeResponse();
      if (!r) {
        s.pending = { kind: 'selectCards', player: inst.owner, source: task.iid, prompt: 'リンクしているゴッドが離れる時、離れる1枚を選んでください', candidates: group, min: 1, max: 1, harmful: false, reveal: true };
        return true;
      }
      const pick = r.selected?.[0] && group.includes(r.selected[0]) ? r.selected[0] : task.iid;
      const bz = s.players[inst.owner].zones.battle;
      const rest = group.filter((x) => x !== pick);
      const newHead = rest[0];
      const at = bz.indexOf(task.iid);
      // 残ったゴッドを1体にまとめ直す（代表が離れる時は、残りの先頭が代表になる）
      if (pick === task.iid) {
        bz.splice(at + 1, 0, newHead);
        s.cards[newHead].tapped = inst.tapped;
        s.cards[newHead].enteredTurn = inst.enteredTurn;
        if (rest.length > 1) s.cards[newHead].godLinks = rest.slice(1);
        delete inst.godLinks;
      } else {
        inst.godLinks = inst.godLinks.filter((x) => x !== pick);
        if (!inst.godLinks.length) delete inst.godLinks;
        bz.splice(at + 1, 0, pick);
        s.cards[pick].tapped = inst.tapped;
      }
      this.insertFront({ ...task, iid: pick });
      return false;
    }
    // 「このクリーチャーは離れない」「破壊以外の方法で離れない」
    const bySpell = !!task.by && !!s.cards[task.by] && (def(s, this.reg, task.by).type === 'spell' || s.queue.some((t) => t.kind === 'spellToGrave' && t.iid === task.by));
    const spellGuard = bySpell && task.byPlayer !== undefined && task.byPlayer !== inst.owner && inst.zone === 'battle' && activeStatics(s, this.reg).some((a) => a.static.type === 'cannotLeaveByFoeSpell' && a.controller === inst.owner && matchFilter(s, this.reg, task.iid, a.static.filter, a.source));
    const guarded = s.ignoreStayTurn !== s.turn || !isCreatureType(def(s, this.reg, task.iid).type);
    if (guarded && (spellGuard || cannotLeaveNow(s, this.reg, task.iid, task.cause === 'destroy', task.to) || (task.cause === 'destroy' && keywords(s, this.reg, task.iid).stayOnDestroy) || (task.byPlayer !== undefined && task.byPlayer !== inst.owner && keywords(s, this.reg, task.iid).cannotLeaveByOpponent) || (!task.inBattle && keywords(s, this.reg, task.iid).leaveOnlyByBattle))) {
      this.log(`${this.name(task.iid)} はバトルゾーンを離れない`, inst.owner);
      return false;
    }
    const toManaBy = task.to !== 'mana' && !task.foeManaAsked ? activeStatics(s, this.reg).find((a) => a.static.type === 'foeLeaveToMana' && a.controller !== inst.owner) : undefined;
    if (toManaBy) {
      const r = this.takeResponse();
      if (!r) {
        s.pending = { kind: 'confirm', player: toManaBy.controller, source: toManaBy.source, prompt: `${this.name(toManaBy.source)}：${this.name(task.iid)} を、かわりに持ち主のマナゾーンに置きますか？` };
        return true;
      }
      task.foeManaAsked = true;
      if (r.accept) task.to = 'mana';
    }
    // 「このクリーチャーとのバトルによって相手クリーチャーが破壊される時、かわりに自分は〜してもよい」
    // 「このクリーチャーとバトルして破壊される時、墓地に置くかわりに山札の一番下に置く」
    if (task.inBattle && task.to === 'graveyard' && task.by && s.cards[task.by]?.zone === 'battle' && s.cards[task.by].owner !== inst.owner && keywords(s, this.reg, task.by).battleFoeToDeck) {
      task.to = 'deck';
      task.toTop = false;
    }
    if (task.inBattle && task.to === 'graveyard' && task.by && s.cards[task.by]?.zone === 'battle' && s.cards[task.by].owner !== inst.owner && keywords(s, this.reg, task.by).battleFoeToMana) task.to = 'mana';
    const spare = task.inBattle && task.by && !task.spareAsked && s.cards[task.by]?.zone === 'battle' && !abilitiesIgnored(s, this.reg, task.by) ? keywords(s, this.reg, task.by).spareInBattle : undefined;
    if (spare && s.cards[task.by!].owner !== inst.owner) {
      const r = this.takeResponse();
      if (!r) {
        s.pending = { kind: 'confirm', player: s.cards[task.by!].owner, source: task.by!, prompt: `${this.name(task.by!)}：${this.name(task.iid)} を破壊するかわりに、${spare.name}しますか？` };
        return true;
      }
      if (r.accept) {
        this.insertFront(...this.effectTasks(s.cards[task.by!].owner, task.by!, spare.effects));
        return false;
      }
      task.spareAsked = true;
    }
    if (task.inBattle && task.by && s.cards[task.by]?.zone === 'battle' && s.cards[task.by].owner !== inst.owner) {
      const winner = keywords(s, this.reg, task.by);
      if (winner.battleLoserTaps) {
        inst.tapped = true;
        inst.skipUntap = true;
        this.log(`${this.name(task.iid)} は破壊されるかわりにタップされた`, s.cards[task.by].owner);
        return false;
      }
      if (winner.battleLoserMayReturn && task.to === 'graveyard') {
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'confirm', player: s.cards[task.by].owner, source: task.by, prompt: `${this.name(task.by)}：${this.name(task.iid)} を墓地に置くかわりに手札に戻しますか？` };
          return true;
        }
        this.insertFront({ ...task, inBattle: false, ...(r.accept ? { to: 'hand' as const, cause: 'effect' as const } : {}) });
        return false;
      }
    }
    const replaced = task.replaced ?? [];
    const exShields = [inst.exLifeShield, ...(inst.exLifeShields ?? [])].filter((x): x is string => !!x && s.cards[x]?.zone === 'shield');
    const reps = this.findReplacements(task.iid, task.cause, replaced, task.substitute, task.inBattle).filter((x) => !x.ability.byOpponentEffect || (task.byPlayer !== undefined && task.byPlayer !== s.cards[task.iid].owner)).filter((x) => (!x.ability.onlyTo || x.ability.onlyTo === task.to) && (!x.ability.onlyBottom || task.toTop === false));
    // ルール：置換効果が2つ以上ある時は、影響を受けるカードの持ち主がどれを適用するか選ぶ
    const opts = [
      ...(exShields.length ? [{ key: 'ex', label: 'EXライフ：かわりにそのシールドを墓地に置く' }] : []),
      ...reps.map((x) => ({ key: x.key, label: `${this.name(x.source)}：かわりに${INSTEAD_LABEL[x.ability.instead]}${x.ability.optional ? '（使ってもよい）' : ''}` })),
    ];
    let chosen = opts.find((o) => o.key === task.chosen)?.key;
    if (!chosen && opts.length > 1) {
      // どれも「〜してもよい」なら、使わないことも選べる
      const allOptional = !exShields.length && reps.every((x) => x.ability.optional);
      const r = this.takeResponse();
      if (!r) {
        s.pending = {
          kind: 'chooseMode',
          player: inst.owner,
          source: task.iid,
          prompt: `${this.name(task.iid)} が${task.cause === 'destroy' ? '破壊される' : 'バトルゾーンを離れる'}。かわりに行う効果が${opts.length}つあります。適用するものを選んでください`,
          options: [...opts.map((o) => o.label), ...(allOptional ? ['どれも使わない'] : [])],
        };
        return true;
      }
      const idx = Number(r.selected?.[0]);
      if (allOptional && idx === opts.length) {
        this.insertFront({ ...task, chosen: undefined, replaced: [...replaced, ...reps.map((x) => x.key)] });
        return false;
      }
      chosen = (opts[idx] ?? opts[0]).key;
      task.chosen = chosen;
      // 選んだ「〜してもよい」の効果は、使うかどうかをもう一度聞かない
      if (chosen !== 'ex') task.confirmed = chosen;
    }
    // EXライフ：離れるかわりに、そのシールドを墓地に置く
    if (exShields.length && (!chosen || chosen === 'ex')) {
      const sh = exShields[0];
      inst.exLifeShield = exShields[1];
      inst.exLifeShields = exShields.slice(2);
      this.moveCard(sh, 'graveyard');
      this.log(`${this.name(task.iid)} はEXライフのシールドを墓地に置いて、バトルゾーンにとどまった`, inst.owner);
      this.triggerFrom(task.iid, 'onExLifeLeft');
      return false;
    }
    const rep = (chosen ? reps.find((x) => x.key === chosen) : reps[0]) ?? null;
    if (rep) {
      const { source, ability, key } = rep;
      const owner = s.cards[source].owner;
      if (ability.optional && task.confirmed !== key) {
        const r = this.takeResponse();
        if (!r) {
          s.pending = {
            kind: 'confirm',
            player: owner,
            source,
            prompt: `${this.name(task.iid)} が${task.cause === 'destroy' ? '破壊される' : 'バトルゾーンを離れる'}。${this.name(source)} の能力で、かわりに${INSTEAD_LABEL[ability.instead]}？`,
          };
          return true;
        }
        if (!r.accept) {
          this.insertFront({ ...task, replaced: [...replaced, key] });
          return false;
        }
      }
      this.log(`${this.name(source)} の置換効果：${this.name(task.iid)} は${task.cause === 'destroy' ? '破壊されるかわりに' : 'かわりに'}${INSTEAD_LABEL[ability.instead]}`, owner);
      switch (ability.instead) {
        case 'stay':
          if (ability.then) this.insertFront(...this.effectTasks(inst.owner, task.iid, ability.then));
          return false;
        case 'foeTopParity': {
          // 偶数か奇数を選び、相手の山札の上から1枚目を表向きにして山札の一番下に置く。選んだ側ならとどまる
          const r = this.takeResponse();
          if (!r) {
            task.confirmed = key;
            s.pending = { kind: 'chooseMode', player: owner, source, prompt: `${this.name(source)}：偶数か奇数を選んでください`, options: ['偶数', '奇数'] };
            return true;
          }
          const top = this.topOfDeck(other(owner));
          const hit = !!top && def(s, this.reg, top).cost % 2 === Number(r.selected?.[0] ?? 0);
          if (top) {
            this.log(`相手の山札の上：${this.name(top)}（コスト${def(s, this.reg, top).cost}）`, owner);
            this.moveCard(top, 'deck', { toTop: false });
          }
          if (hit) this.log(`${this.name(source)} はバトルゾーンにとどまる`, owner);
          else this.insertFront({ ...task, replaced: [...(task.replaced ?? []), key] });
          return false;
        }
        case 'discardSelf':
          this.moveCard(source, 'graveyard');
          return false;
        case 'effects':
          this.insertFront(...this.effectTasks(owner, source, ability.effects ?? []));
          return false;
        case 'flipSource': {
          const x = s.cards[source];
          if (x) x.flipped = true;
          this.insertFront({ ...task, replaced: [...(task.replaced ?? []), key] });
          return false;
        }
        case 'foeBreaksShield':
          // とどまり、相手が選んだ自分のシールドを1つブレイクする
          this.insertFront(...this.effectTasks(other(owner), source, [{ type: 'breakShields', count: 1 }]));
          return false;
        case 'releaseCellToHyper': {
          // 合体を解いて表面（フォートレス側）に戻し、そのうち1枚を超次元ゾーンへ
          const cells = [task.iid, ...(inst.links ?? [])];
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: owner, source, prompt: '超次元ゾーンに戻すドラグハート・セルを選んでください', candidates: cells, min: 1, max: 1, harmful: false, reveal: true };
            return true;
          }
          const pick = r.selected?.[0] && cells.includes(r.selected[0]) ? r.selected[0] : task.iid;
          this.unlink(task.iid);
          this.moveCard(pick, 'hyperspatial');
          return false;
        }
        case 'tapSource':
          this.setTapped(source, owner);
          return false;
        case 'tapSelf':
          s.cards[task.iid].tapped = true;
          return false;
        case 'underSource':
          this.putUnder(task.iid, source, owner);
          return false;
        case 'millCheck': {
          // 山札の上から1枚を墓地に置く。それが条件に合えばとどまり、合わなければそのまま離れる
          const deck = s.players[owner].zones.deck;
          const top = deck[deck.length - 1];
          if (top) {
            if (!ability.millKeep) this.moveCard(top, 'graveyard');
            this.log(ability.millKeep ? `山札の上の ${this.name(top)} を見せた` : `${this.name(top)} を山札の上から墓地に置いた`, owner);
          }
          if (top && matchFilter(s, this.reg, top, ability.millFilter, source, true)) return false;
          this.insertFront({ ...task, replaced: [...replaced, key] });
          return false;
        }
        case 'shedUnder': {
          if (!inst.under.length) {
            this.insertFront({ ...task, replaced: [...replaced, key] });
            return false;
          }
          // G-NEO進化：かわりに下のカードすべてが離れる
          const shed = [...inst.under];
          for (const u of shed) {
            s.cards[u].zone = 'battle';
            this.moveCard(u, task.to);
          }
          inst.under = [];
          for (const u of shed) this.emit({ type: 'UNDER_LEFT', iid: task.iid, card: u });
          return false;
        }
        case 'underToDeckBottom': {
          // 《大魔王 ウラギリダムス》：かわりに下に重ねたカードを山札の下に置き、バトルゾーンにとどまる
          const need = ability.count ?? 5;
          if (inst.under.length < need) {
            this.insertFront({ ...task, replaced: [...replaced, key] });
            return false;
          }
          this.sendUnderToDeckBottom(task.iid, need);
          return false;
        }
        case 'gearBack': {
          // クロスギア側に裏返してから、自分のクリーチャー1体にクロスする
          if (inst.flipped) {
            this.insertFront({ ...task, chosen: undefined, replaced: [...replaced, key] });
            return false;
          }
          inst.flipped = true;
          this.insertFront(...this.effectTasks(inst.owner, task.iid, [{ type: 'crossSelf' }]));
          return false;
        }
        case 'awakenSelf':
          this.insertFront(...this.effectTasks(s.cards[source].owner, source, [{ type: 'flipSelf', to: 'back', ...(ability.untap ? { untap: true } : {}) }]));
          return false;
        case 'unflip': {
          // 解除・龍回避：裏面の時だけ。表面に裏返してバトルゾーンにとどまる
          if (!inst.flipped) {
            this.insertFront({ ...task, chosen: undefined, replaced: [...replaced, key] });
            return false;
          }
          if (ability.discardUnder) for (const u of [...inst.under]) {
            inst.under.splice(inst.under.indexOf(u), 1);
            s.cards[u].zone = 'graveyard';
            s.players[s.cards[u].owner].zones.graveyard.push(u);
          }
          // パラレル解除：戻る表面を3つから選ぶ
          if (this.reg[inst.cardId]?.psychic?.fronts && !this.chooseFront(inst.owner, task.iid)) return true;
          // 3面目の龍回避は、1つ前の面（フォートレス側）に戻る
          if (inst.third) delete inst.third;
          else inst.flipped = false;
          return false;
        }
        case 'shedTop': {
          // スター進化：かわりに一番上のカードが離れ、下のカードがクリーチャーとして残る
          if (!inst.under.length) {
            this.insertFront({ ...task, chosen: undefined, replaced: [...replaced, key] });
            return false;
          }
          this.popTop(task.iid);
          const linked = inst.links?.length ? this.unlink(task.iid).slice(1) : [];
          this.moveCard(task.iid, task.to, { toTop: task.toTop ?? true });
          for (const c of linked) this.moveCard(c, 'hyperspatial');
          if (task.cause === 'destroy') this.emit({ type: 'CREATURE_DESTROYED', player: inst.owner, iid: task.iid, ...(task.by ? { by: task.by } : {}), ...(task.effectSource ? { effectSource: task.effectSource } : {}) });
          this.emit({ type: 'CREATURE_LEFT', player: inst.owner, iid: task.iid, to: task.to });
          return false;
        }
        case 'seal': {
          // かわりに封印を付ける：山札の上から1枚を封印にし、バトルゾーンにとどまる（封印中は両プレイヤーが無視する）
          if (!s.players[s.cards[task.iid].owner].zones.deck.length) {
            this.insertFront({ ...task, replaced: [...replaced, key] });
            return false;
          }
          this.sealCard(task.iid);
          return false;
        }
        case 'escape': {
          const shields = s.players[owner].zones.shield;
          if (!shields.length) {
            this.insertFront({ ...task, replaced: [...replaced, key] });
            return false;
          }
          // シールドを手札に加える（S・トリガーは使えない）
          for (let k = 0; k < (ability.count ?? 1) && shields.length; k++) this.moveCard(shields[shields.length - 1], 'hand');
          return false;
        }
        case 'selfToMana':
          this.insertFront({ kind: 'leave', iid: source, to: 'mana', cause: 'effect', replaced: [...replaced, key] });
          return false;
        case 'destroySelf':
          this.insertFront({ kind: 'leave', iid: source, to: 'graveyard', cause: 'destroy', replaced: [...replaced, key], substitute: true });
          return false;
        case 'shieldToGrave': {
          // かわりに自分のシールドを墓地に置く（どのシールドかは選ばず、後ろから）
          const shields = s.players[owner].zones.shield;
          if (shields.length < (ability.count ?? 1)) {
            this.insertFront({ ...task, replaced: [...replaced, key] });
            return false;
          }
          for (let k = 0; k < (ability.count ?? 1); k++) {
            const sh = shields[shields.length - 1];
            this.removeFromShield(sh);
            this.moveCard(sh, 'graveyard');
          }
          this.log(`${this.name(task.iid)}：かわりにシールドを${ability.count ?? 1}つ墓地に置いた`, owner);
          return false;
        }
        case 'forbiddenCores': {
          // かわりに禁断コアを2枚このカードの下に置き（禁断コアではなくなる）、自分のシールドを1つ墓地に置く
          const shields = s.players[owner].zones.shield;
          s.cards[source].forbiddenCores = (s.cards[source].forbiddenCores ?? 0) - 2;
          const sh = shields[shields.length - 1];
          this.removeFromShield(sh);
          this.moveCard(sh, 'graveyard');
          this.log(`${this.name(source)}：禁断コアを2枚下に置き（残り${s.cards[source].forbiddenCores}枚）、シールドを1つ墓地に置いて、バトルゾーンにとどまった`, owner);
          return false;
        }
        case 'detachGear': {
          delete s.cards[source].equippedTo;
          this.log(`${this.name(task.iid)} はかわりに ${this.name(source)} を外して、バトルゾーンにとどまった`, owner);
          return false;
        }
        case 'faceUpShieldDown': {
          // かわりに、自分の表向きのシールドを1枚、裏向きにする
          const up = s.players[owner].zones.shield.find((x) => s.cards[x].faceUp);
          if (!up) {
            this.insertFront({ ...task, replaced: [...replaced, key] });
            return false;
          }
          s.cards[up].faceUp = false;
          this.log(`${this.name(task.iid)} はかわりに表向きのシールドを裏向きにして、バトルゾーンにとどまった`, owner);
          return false;
        }
        case 'faceUpShieldToGrave': {
          // かわりに、いずれかのシールドゾーンにある表向きのカードを1枚、持ち主の墓地に置く
          const cands = this.faceUpShields();
          let pick = cands[0];
          if (cands.length > 1) {
            const r = this.takeResponse();
            if (!r) {
              task.confirmed = key;
              s.pending = { kind: 'selectCards', player: owner, source, prompt: `${this.name(task.iid)} のかわりに墓地に置く、シールドゾーンの表向きのカードを1枚選んでください`, candidates: cands, min: 1, max: 1 };
              return true;
            }
            pick = r.selected?.[0] ?? pick;
          }
          this.removeFromShield(pick);
          this.moveCard(pick, 'graveyard');
          this.log(`${this.name(pick)} をシールドゾーンから墓地に置いた`, owner);
          return false;
        }
        case 'avertCost': {
          // CRY-S-MAX進化：かわりに自分の表向きのカードを count 枚破壊するか、自分のシールドを shieldAlt 個墓地に置く
          const need = ability.count ?? 3;
          const faceUp = battleAndFields(s, this.reg, owner).filter((x) => x !== task.iid);
          const shields = s.players[owner].zones.shield;
          // 離れようとしているこのクリーチャー自身は数えない
          const canDestroy = faceUp.length >= need;
          const canShield = !!ability.shieldAlt && shields.length >= ability.shieldAlt;
          let mode: 'destroy' | 'shield' | null = canShield && !canDestroy ? 'shield' : canDestroy && !canShield ? 'destroy' : null;
          if (!canDestroy && !canShield) {
            this.insertFront({ ...task, replaced: [...replaced, key] });
            return false;
          }
          if (!mode) {
            const r = this.takeResponse();
            if (!r) {
              task.confirmed = key;
              s.pending = { kind: 'chooseMode', player: owner, source, prompt: `${this.name(task.iid)}：かわりに行うことを選んでください`, options: [`自分の表向きのカードを${need}枚破壊する`, `自分のシールドを${ability.shieldAlt}つ墓地に置く`] };
              return true;
            }
            mode = Number(r.selected?.[0]) === 1 ? 'shield' : 'destroy';
          }
          if (mode === 'shield') {
            for (let k = 0; k < (ability.shieldAlt ?? 1) && shields.length; k++) this.moveCard(shields[shields.length - 1], 'graveyard');
            this.log(`${this.name(task.iid)}：かわりに自分のシールドを${ability.shieldAlt}つ墓地に置いた`, owner);
            return false;
          }
          // 破壊するカードは、コストの小さいものから自動で選ぶ（負ける時の置換 avertLoss と同じ）
          const picks = faceUp.sort((a, b) => def(s, this.reg, a).cost - def(s, this.reg, b).cost).slice(0, need);
          this.log(`${this.name(task.iid)}：かわりに自分の表向きのカードを${need}枚破壊する`, owner);
          this.insertFront(...picks.map((x): Task => ({ kind: 'leave', iid: x, to: 'graveyard', cause: 'destroy', replaced: [...replaced, key] })));
          return false;
        }
        case 'payCards': {
          // かわりに自分のカードを動かす（マナゾーンから墓地・手札を捨てる・墓地から山札の下・山札の上から墓地など）
          const pay = ability.pay!;
          let cands = this.payCandidates(owner, pay, source);
          if (pay.each) {
            // 条件ごとに1枚ずつ選ぶ
            const done = (task.payPicks ??= []);
            while (done.length < pay.each.length) {
              const c = cands.filter((x) => !done.includes(x) && matchFilter(s, this.reg, x, pay.each![done.length], source));
              if (!c.length) {
                this.insertFront({ ...task, payPicks: undefined, replaced: [...replaced, key] });
                return false;
              }
              if (c.length === 1) done.push(c[0]);
              else {
                const r = this.takeResponse();
                if (!r) {
                  task.confirmed = key;
                  s.pending = { kind: 'selectCards', player: owner, source, prompt: `${this.name(task.iid)} のかわりに墓地に置くカードを選んでください`, candidates: c, min: 1, max: 1, harmful: true };
                  return true;
                }
                done.push(r.selected?.[0] ?? c[0]);
              }
            }
            cands = done;
          }
          if (cands.length < pay.count) {
            this.insertFront({ ...task, replaced: [...replaced, key] });
            return false;
          }
          let picks = pay.from === 'deckTop' ? cands.slice(0, pay.count) : cands.slice(0, pay.count);
          if (pay.from !== 'deckTop' && cands.length > pay.count) {
            const r = this.takeResponse();
            if (!r) {
              task.confirmed = key;
              s.pending = { kind: 'selectCards', player: owner, source, prompt: `${this.name(task.iid)} のかわりに動かすカードを${pay.count}枚選んでください`, candidates: cands, min: pay.count, max: pay.count, harmful: true, ...(pay.from === 'hand' ? { reveal: true } : {}) };
              return true;
            }
            picks = r.selected?.length ? r.selected : picks;
          }
          if (pay.to === 'deckBottomShuffled') picks = this.shuffled(picks);
          if (ability.oncePerTurn) (s.usedThisTurn ??= []).push(`rep:${key}`);
          for (const p of picks) {
            const fromHand = s.cards[p].zone === 'hand';
            if (pay.from === 'under') s.cards[source].under = s.cards[source].under.filter((x) => x !== p);
            if (pay.to === 'graveyard') {
              this.moveCard(p, 'graveyard');
              if (fromHand) this.emit({ type: 'CARD_DISCARDED', player: owner, iid: p });
            } else if (pay.to === 'hand') this.moveCard(p, 'hand');
            else if (pay.to === 'faceUp') s.cards[p].faceUp = true;
            else if (pay.to === 'hyperspatial') this.moveCard(p, 'hyperspatial');
            else if (pay.to === 'under') this.putUnder(p, task.iid, owner);
            else this.moveCard(p, 'deck', { toTop: false });
          }
          if (pay.to === 'deckShuffle') this.shuffle(owner);
          this.log(`${this.name(task.iid)} はかわりにカードを${picks.length}枚動かした`, owner);
          if (ability.thenSelf) {
            this.moveCard(task.iid, 'deck', { toTop: false });
            this.emit({ type: 'CREATURE_LEFT', player: inst.owner, iid: task.iid, to: 'deck' });
          }
          return false;
        }
        case 'destroyOther': {
          // かわりに自分の他のクリーチャーを1体（N枚）破壊する（足りなければ置換しない）
          const need = ability.count ?? 1;
          const cands = (ability.anyCard ? battleAndFields(s, this.reg, owner) : battleCards(s, this.reg, owner)).filter((x) => x !== task.iid && (!ability.byFilter || matchFilter(s, this.reg, x, ability.byFilter, source)))
            // 身代わりになって破壊を待っているクリーチャーは選べない
            .filter((x) => !s.queue.some((q) => q.kind === 'leave' && q.iid === x));
          if (cands.length < need) {
            this.insertFront({ ...task, replaced: [...replaced, key] });
            return false;
          }
          let picks = cands.slice(0, need);
          if (cands.length > need) {
            const r = this.takeResponse();
            if (!r) {
              // 使うと答えた後に選ぶ：このタスクをもう一度処理する時は確認を飛ばす
              task.confirmed = key;
              const what = ability.anyCard ? `カードを${need}枚` : `クリーチャーを${need}体`;
              s.pending = { kind: 'selectCards', player: owner, source, prompt: `${this.name(task.iid)} のかわりに破壊する自分の${what}選んでください`, candidates: cands, min: need, max: need, harmful: true };
              return true;
            }
            picks = r.selected?.length ? r.selected : picks;
          }
          this.insertFront(...picks.map((pick): Task => ({ kind: 'leave', iid: pick, to: 'graveyard', cause: 'destroy', replaced: [...replaced, key], substitute: true })));
          return false;
        }
        default: {
          if (ability.ontoShield) {
            this.placeOnShield(task.iid);
            this.emit({ type: 'CREATURE_LEFT', player: inst.owner, iid: task.iid, to: 'shield' });
            return false;
          }
          if (ability.withUnder) {
            const under = [...inst.under];
            inst.under = [];
            this.moveCard(task.iid, 'shield');
            if (s.cards[task.iid].zone === 'shield') {
              for (const u of under) s.cards[u].zone = 'shield';
              s.cards[task.iid].under = under;
              s.cards[task.iid].faceUp = false;
            } else for (const u of under) {
              s.cards[u].zone = 'graveyard';
              s.players[s.cards[u].owner].zones.graveyard.push(u);
            }
            this.emit({ type: 'CREATURE_LEFT', player: inst.owner, iid: task.iid, to: s.cards[task.iid].zone });
            return false;
          }
          if (ability.underTo) for (const u of [...inst.under]) {
            inst.under.splice(inst.under.indexOf(u), 1);
            s.cards[u].zone = ability.underTo;
            s.players[s.cards[u].owner].zones[ability.underTo].push(u);
          }
          const to: ZoneName = ability.instead === 'toHand' ? 'hand' : ability.instead === 'toMana' ? 'mana' : ability.instead === 'toShield' ? 'shield' : 'deck';
          this.moveCard(task.iid, to, { toTop: ability.instead !== 'toDeckBottom' });
          if (ability.after) this.insertFront(...this.effectTasks(owner, source, ability.after));
          if (ability.instead === 'toDeckShuffle') this.shuffle(inst.owner);
          if (ability.faceDown && to === 'mana') s.cards[task.iid].faceUp = false;
          if (ability.faceUp && to === 'shield') s.cards[task.iid].faceUp = true;
          if (ability.tapped) s.cards[task.iid].tapped = true;
          this.emit({ type: 'CREATURE_LEFT', player: inst.owner, iid: task.iid, to });
          if (ability.then) this.insertFront(...this.effectTasks(inst.owner, task.iid, ability.then));
          return false;
        }
      }
    }
    // リンク解除：セルのうち1枚を選んで超次元ゾーンに戻し、残りは裏返してバトルゾーンに残る
    if (inst.links?.length) {
      // 先に表へ戻してから選ばせる（選ぶ時にセルの名前が見えるように）
      const name = this.name(task.iid);
      const cells = this.unlink(task.iid);
      this.insertFront({ kind: 'linkRelease', player: inst.owner, name, cells, destroyed: task.cause === 'destroy' });
      return false;
    }
    if (task.cause === 'destroy') this.log(`${this.name(task.iid)} は破壊された`, inst.owner);
    if (task.shieldTop && task.pile) {
      const onto = task.pile.find((x) => s.players[inst.owner].zones.shield.includes(x));
      if (onto) this.placeOnShield(task.iid, onto);
      else {
        this.moveCard(task.iid, 'shield', { faceUp: true });
        inst.faceUp = true;
      }
      this.emit({ type: 'CREATURE_LEFT', player: inst.owner, iid: task.iid, to: 'shield' });
      return false;
    }
    if (task.shieldTop) {
      this.placeOnShield(task.iid);
      this.emit({ type: 'CREATURE_LEFT', player: inst.owner, iid: task.iid, to: 'shield' });
      return false;
    }
    const by = task.by && task.byPlayer !== undefined && task.byPlayer !== inst.owner ? s.cards[task.by] : undefined;
    inst.leftByFoe = !!by && (bySpell || (by.zone === 'battle' && isCreatureType(def(s, this.reg, by.iid).type)));
    this.moveCard(task.iid, task.to, { toTop: task.toTop ?? true, ...(task.deckPos !== undefined ? { deckPos: task.deckPos, sideways: task.sideways } : {}) });
    if (task.tapped && task.to === 'mana') inst.tapped = true;
    if (task.faceDown && task.to === 'mana') inst.faceUp = false;
    if (task.inBattle && (s.cards[task.iid].zone as string) === 'graveyard') this.triggerFrom(task.iid, 'onSelfBattleDestroyed');
    if (task.faceUp && task.to === 'shield') inst.faceUp = true;
    if (task.inBattle && (s.cards[task.iid].zone as string) === 'graveyard') for (const x of battleAndFields(s, this.reg, inst.owner)) this.triggerFrom(x, 'onBattleDestroyed', undefined, task.iid);
    if (task.cause === 'destroy') this.emit({ type: 'CREATURE_DESTROYED', player: inst.owner, iid: task.iid, ...(task.by ? { by: task.by } : {}), ...(task.effectSource ? { effectSource: task.effectSource } : {}) });
    this.emit({ type: 'CREATURE_LEFT', player: inst.owner, iid: task.iid, to: task.to, ...(task.byPlayer !== undefined && task.byPlayer !== inst.owner ? { byFoe: true } : {}) });
    return false;
  }

  /** いま適用できる置換効果すべて（自分自身のもの、次に自分の他のカードのものの順） */
  /** 置換で支払うカードの候補（「かわりにカードを3枚、自分のマナゾーンから墓地に置いてもよい」） */
  private payCandidates(owner: PlayerId, pay: NonNullable<ReplacementAbility['pay']>, source: string): string[] {
    const s = this.s;
    if (pay.from === 'deckTop') return s.players[owner].zones.deck.slice(-pay.count).reverse();
    if (pay.from === 'under') return [...(s.cards[source]?.under ?? [])];
    return s.players[owner].zones[pay.from].filter((x) => (x !== source || pay.filter?.selfOnly) && matchFilter(s, this.reg, x, pay.filter, source, true));
  }

  private findReplacements(iid: string, cause: LeaveCause, used: string[], substitute?: boolean, inBattle?: boolean): { source: string; ability: ReplacementAbility; key: string }[] {
    const out: { source: string; ability: ReplacementAbility; key: string }[] = [];
    const s = this.s;
    const owner = s.cards[iid].owner;
    // 自分自身の置換効果を優先し、次に自分の他のクリーチャーのもの
    const foes = battleAndFields(s, this.reg, other(owner));
    const inHand = s.players[owner].zones.hand.filter((x) => def(s, this.reg, x).replacements?.some((r) => r.fromHand));
    const sources = [iid, ...battleAndFields(s, this.reg, owner).filter((x) => x !== iid), ...foes, ...inHand];
    for (const src of sources) {
      if (abilitiesIgnored(s, this.reg, src)) continue;
      const reps = def(s, this.reg, src).replacements ?? [];
      for (let i = 0; i < reps.length; i++) {
        const ab = reps[i];
        const key = `${src}:${i}`;
        if (used.includes(key) || (ab.subject !== 'anyOther' && foes.includes(src))) continue;
        if (!!ab.fromHand !== (s.cards[src].zone === 'hand')) continue;
        if (ab.event === 'destroyed' && cause !== 'destroy') continue;
        if (ab.inBattle && !inBattle) continue;
        if (ab.event === 'loseFromHand' || ab.event === 'lose' || ab.event === 'toGrave') continue;
        const subjectOk = ab.subject === 'self' ? src === iid : ab.subject === 'otherOwn' || ab.subject === 'anyOther' ? src !== iid : ab.subject === 'equipped' ? s.cards[src].equippedTo === iid : true;
        if (!subjectOk || !matchFilter(s, this.reg, iid, ab.filter, src)) continue;
        if (ab.instead === 'destroySelf' && src === iid) continue;
        // 身代わりとして破壊されるクリーチャーには、ほかの身代わりは反応しない
        if ((ab.instead === 'destroySelf' || ab.instead === 'destroyOther') && substitute) continue;
        // 身代わりになって破壊を待っているクリーチャーは、もう一度身代わりにできない
        if (ab.instead === 'destroySelf' && s.queue.some((q) => q.kind === 'leave' && q.iid === src)) continue;
        if (ab.condition && !evalCondition(s, this.reg, s.cards[src].owner, ab.condition, false, src)) continue;
        // 真・エスケープ・マナ武装：シールドが足りなければ置換しない
        if (ab.instead === 'escape' && s.players[s.cards[src].owner].zones.shield.length < (ab.count ?? 1)) continue;
        if (ab.instead === 'faceUpShieldToGrave' && !this.faceUpShields().length) continue;
        if (ab.instead === 'faceUpShieldDown' && !s.players[s.cards[src].owner].zones.shield.some((x) => s.cards[x].faceUp)) continue;
        if (ab.instead === 'shieldToGrave' && s.players[s.cards[src].owner].zones.shield.length < (ab.count ?? 1)) continue;
        if (ab.instead === 'releaseCellToHyper' && !s.cards[src].links?.length) continue;
        if (ab.instead === 'foeBreaksShield' && !s.players[s.cards[src].owner].zones.shield.length) continue;
        if (ab.instead === 'forbiddenCores' && ((s.cards[src].forbiddenCores ?? 0) < 2 || !s.players[s.cards[src].owner].zones.shield.length)) continue;
        if (ab.oncePerTurn && (s.usedThisTurn ?? []).includes(`rep:${key}`)) continue;
        if (ab.instead === 'payCards' && ab.pay && this.payCandidates(s.cards[src].owner, ab.pay, src).length < ab.pay.count) continue;
        out.push({ source: src, ability: ab, key });
      }
    }
    const handKey = `${iid}:kw-leaveToHand`;
    if (!used.includes(handKey) && keywords(s, this.reg, iid).leaveToHand) out.push({ source: iid, ability: { event: 'leaveBattle', subject: 'self', instead: 'toHand' }, key: handKey });
    const manaKey = `${iid}:kw-destroyToMana`;
    if (cause === 'destroy' && !used.includes(manaKey) && keywords(s, this.reg, iid).destroyToMana) out.push({ source: iid, ability: { event: 'destroyed', subject: 'self', instead: 'toMana' }, key: manaKey });
    // 他のカードから与えられた「エスケープ」
    const kwKey = `${iid}:kw-escape`;
    if (cause === 'destroy' && !used.includes(kwKey) && keywords(s, this.reg, iid).escape && s.players[owner].zones.shield.length > 0 && !out.some((x) => x.source === iid && x.ability.instead === 'escape'))
      out.push({ source: iid, ability: { event: 'destroyed', subject: 'self', instead: 'escape', optional: true }, key: kwKey });
    return out;
  }

  // ───────────────────────── 効果 ─────────────────────────
  /** 今、効果を処理しているプレイヤー */
  private acting?: PlayerId;

  /** この効果で手札を捨てるプレイヤー（捨てる効果でなければ null） */
  private discardingPlayer(controller: PlayerId, e: EffectDef): PlayerId | null {
    if (e.type === 'discardRandom') return e.to === 'deckBottom' ? null : e.self ? controller : other(controller);
    if (e.type !== 'move' || e.to !== 'graveyard' || e.target.zone !== 'hand' || e.target.owner === 'any') return null;
    return e.target.owner === 'self' ? controller : other(controller);
  }

  private execEffect(controller: PlayerId, source: string, e: EffectDef): boolean {
    const s = this.s;
    const opp = other(controller);
    // 移動系の効果（旧形式を含む）は move 1つで処理する
    // 「種族を1つ選ぶ。このターン、その種族の〜」：後で発生源が離れても変わらないように、選んだ種族をこの時点で決める
    const race = s.cards[source]?.chosenRace;
    if (race && (e.type === 'turnStatic' || e.type === 'atTurnEnd')) e = JSON.parse(JSON.stringify(e).split('"raceIsChosen":true').join(`"raceEquals":${JSON.stringify(race)}`).split('"race":"{chosen}"').join(`"race":${JSON.stringify(race)}`)) as EffectDef;
    const mv = asMove(e);
    if (mv) e = mv;
    switch (e.type) {
      case 'draw': {
        let count = e.toFoeHand ? Math.max(0, handCards(s, opp).length - handCards(s, controller).length) : e.count;
        if (e.who === 'both') {
          for (const p of [s.activePlayer, other(s.activePlayer)]) this.draw(p, count);
          this.log(`各プレイヤーはカードを${count}枚引く`, controller);
          return false;
        }
        if (e.who === 'opponent') {
          this.draw(opp, count);
          this.log(`${s.players[opp].name} はカードを${count}枚引く`, controller);
          return false;
        }
        // 「その持ち主は、カードを1枚引く」：直前に選んだカードの持ち主が引く（選んでいなければ何もしない）
        if (e.who === 'chosenOwner') {
          const owner = (s.lastChosen ?? []).map((x) => s.cards[x]?.owner).find((x) => x !== undefined);
          if (owner === undefined) return false;
          this.draw(owner, count);
          this.log(`${s.players[owner].name} はカードを${count}枚引く`, controller);
          return false;
        }
        if (e.upTo) {
          const r = this.takeResponse();
          if (!r) {
            const options = Array.from({ length: e.count + 1 }, (_, i) => `${e.count - i}枚引く`);
            s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：カードを何枚引きますか？（山札残り${s.players[controller].zones.deck.length}枚）`, options };
            return true;
          }
          count = e.count - Number(r.selected?.[0] ?? 0);
        }
        this.draw(controller, count, e.noReplace);
        this.log(`カードを${count}枚引く`, controller);
        return false;
      }
      case 'addManaFromDeck':
        return this.execEffect(controller, source, { type: 'deckTopTo', count: e.count, to: 'mana' });
      case 'addShieldFromDeck':
        {
          const before = new Set(s.players[controller].zones.shield);
          const waiting = this.execEffect(controller, source, { type: 'deckTopTo', count: e.count, to: 'shield' });
          // 表向きでシールド化する
          if (e.faceUp) for (const x of s.players[controller].zones.shield) if (!before.has(x)) s.cards[x].faceUp = true;
          return waiting;
        }
      case 'choose':
        // 選ぶだけ（動かさない）。選んだカードは後の文の「それ」「その2体」で指す
        return this.withTargets(controller, source, e.target, e.reveal ? '見る' : '選ぶ', false, (iid) => {
          if (e.reveal) this.log(`${this.name(source)}：${this.name(iid)} を見た`, controller);
        });
      case 'nextSummonDiscount':
        // 「次に召喚するクリーチャーに〜」だけの文は、前の軽減に足す
        if (!e.amount && !e.filter && s.players[controller].nextSummonDiscount?.turn === s.turn) {
          const now = s.players[controller].nextSummonDiscount!;
          now.grant = { ...now.grant, ...e.grant };
          now.then = [...(now.then ?? []), ...(e.then ?? [])];
          return false;
        }
        s.players[controller].nextSummonDiscount = { amount: e.amount, min: e.min, ...(e.filter ? { filter: e.filter } : {}), ...(e.grant ? { grant: e.grant } : {}), ...(e.then ? { then: e.then } : {}), turn: s.turn };
        this.log(`このターン、次に召喚するクリーチャーのコストを${e.amount}少なくする`, controller);
        return false;
      case 'sealSelf':
        if (s.cards[source]?.zone === 'battle') for (let i = 0; i < e.count; i++) this.sealCard(source);
        return false;
      case 'sealToDeckBottom': {
        const x = s.cards[source]?.seals?.at(-1);
        if (!x || this.sealsLocked(controller, source)) return false;
        this.moveCard(x, 'deck', { toTop: false });
        this.log(`${this.name(source)} の封印を1つ、山札の下に置いた`, controller);
        return false;
      }
      case 'useTopIfNamed': {
        if (this.deckLookReplaced(controller)) return false;
        const top = this.topOfDeck(controller);
        if (!top) return false;
        const hit = this.name(top) === s.cards[source]?.chosenName;
        const r = hit ? this.takeResponse() : undefined;
        if (!r) this.log(`山札の上から1枚目を表向きにした：${this.name(top)}`, controller);
        if (!hit) return false;
        if (!r) {
          s.pending = { kind: 'confirm', player: controller, source, prompt: `${this.name(source)}：${this.name(top)} をコストを支払わずに使いますか？` };
          return true;
        }
        if (r.accept) this.useFree(controller, top);
        return false;
      }
      case 'eachChosen': {
        const [head, ...rest] = e.iids ?? s.lastChosen ?? [];
        if (!head) return false;
        s.lastChosen = [head];
        this.insertFront(...this.effectTasks(controller, source, [...e.effects, ...(rest.length ? [{ ...e, iids: rest }] : [])]));
        return false;
      }
      case 'openPack': {
        // shortcut: パックの中身は、登録されているカード全体から無作為に5枚。実物の封入率は再現しない
        if (!e.pack) {
          const pool = Object.values(this.reg).filter((d) => !!d && !d.psychic && !d.forbidden && !/サイキック|ドラグハート|零龍/.test(d.typeLabel ?? '')).map((d) => d!.id);
          e.pack = Array.from({ length: Math.min(5, pool.length) }, () => pool[Math.floor(this.random() * pool.length)]);
          this.log(`パックを開けた：${e.pack.map((x) => this.reg[x]!.name).join('・')}`, controller);
        }
        const add = (cardId: string) => {
          const iid = `c${s.nextIid++}`;
          s.cards[iid] = { iid, cardId, owner: controller, zone: 'hand', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
          s.players[controller].zones.hand.push(iid);
          return iid;
        };
        if (e.use === 'board') {
          const made = e.pack.map(add);
          const gr = made.filter((x) => def(s, this.reg, x).typeLabel?.includes('GR'));
          for (const x of made) if (!gr.includes(x)) this.moveCard(x, 'shield');
          this.insertFront(...gr.map((iid): Task => ({ kind: 'enterBattle', player: controller, iid })));
          return false;
        }
        const mana = s.players[controller].zones.mana.length;
        const fits = e.pack.filter((x) => isCreatureType(this.reg[x]!.type) && this.reg[x]!.type !== 'evolution' && this.reg[x]!.cost <= mana);
        if (!fits.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：出すクリーチャーを選んでください`, options: fits.map((x) => this.reg[x]!.name) };
          return true;
        }
        this.insertFront({ kind: 'enterBattle', player: controller, iid: add(fits[Number(r.selected?.[0] ?? 0)] ?? fits[0]) });
        return false;
      }
      case 'swapShieldsDeck': {
        const z = s.players[controller].zones;
        const deck = [...z.deck];
        const shields = z.shield.flatMap((x) => [x, ...s.cards[x].under]);
        for (const x of shields) Object.assign(s.cards[x], { under: [], zone: 'deck', faceUp: false });
        z.shield = [];
        z.deck = shields;
        if (deck.length) {
          const top = deck.at(-1)!;
          for (const x of deck) Object.assign(s.cards[x], { zone: 'shield', faceUp: false, sideways: undefined });
          s.cards[top].under = deck.slice(0, -1).reverse();
          z.shield = [top];
        }
        this.shuffle(controller);
        this.log('シールドの束と山札を入れ替えた', controller);
        return false;
      }
      case 'castleToHand': {
        const hosts = ([0, 1] as PlayerId[]).flatMap((p) => s.players[p].zones.shield).flatMap((sh) => s.cards[sh].under.filter((u) => s.cards[u].faceUp && isCastleDef(this.reg[s.cards[u].cardId])).map((u) => ({ sh, u })));
        if (!hosts.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, reveal: true, prompt: `${this.name(source)}：手札に戻す城を選んでください`, candidates: hosts.map((h) => h.u), min: 1, max: 1 };
          return true;
        }
        const hit = hosts.find((h) => h.u === r.selected?.[0]) ?? hosts[0];
        s.cards[hit.sh].under = s.cards[hit.sh].under.filter((x) => x !== hit.u);
        s.cards[hit.u].zone = 'battle';
        this.moveCard(hit.u, 'hand');
        this.log(`${this.name(hit.u)} を手札に戻した`, controller);
        return false;
      }
      case 'enterOnCards': {
        const iid = e.iid ?? s.lastChosen?.[0];
        if (!iid || !s.cards[iid] || s.cards[iid].zone === 'battle') return false;
        const cands = e.zones.flatMap((z) => s.players[controller].zones[z]).filter((x) => x !== iid && x !== source && matchFilter(s, this.reg, x, e.filter, source));
        const r = cands.length ? this.takeResponse() : { selected: [] };
        if (!r) {
          // 選んでいる間に「直前に選んだカード」が変わっても、出すクリーチャーを見失わないように覚える
          e.iid = iid;
          s.pending = { kind: 'selectCards', player: controller, source, reveal: true, prompt: `${this.name(iid)} の下に重ねるカードを${e.max}枚まで選んでください`, candidates: cands, min: 0, max: Math.min(e.max, cands.length) };
          return true;
        }
        const picks = (r.selected ?? []).filter((x) => cands.includes(x)).slice(0, e.max);
        this.insertFront({ kind: 'enterBattle', player: controller, iid, ...(picks.length ? { evolveFrom: picks } : {}) });
        return false;
      }
      case 'grSideways': {
        const x = s.players[opp].zones[e.deck ? 'deck' : 'grZone'].at(-4);
        if (!x) return false;
        s.cards[x].sideways = true;
        this.log(`${s.players[opp].name} の${e.deck ? '山札' : '超GR'}の上から4枚目を横向きにした`, controller);
        return false;
      }
      case 'grTopToMana': {
        const x = s.players[opp].zones.grZone.at(-1);
        if (!x) return false;
        this.moveCard(x, 'mana');
        this.log(`${s.players[opp].name} の超GRの上から ${this.name(x)} をマナゾーンに置いた`, controller);
        return false;
      }
      case 'drawPerManaCivThenBottom': {
        const count = new Set(s.players[controller].zones.mana.flatMap((x) => def(s, this.reg, x).civilizations)).size;
        if (!count) return false;
        this.draw(controller, count);
        this.log(`カードを${count}枚引く`, controller);
        this.insertFront(...this.effectTasks(controller, source, [{ type: 'move', target: { owner: 'self', zone: 'hand', count }, to: 'deckBottom' }]));
        return false;
      }
      case 'drawExtra':
        this.draw(controller, 1, true);
        return false;
      case 'peekTopPlay': {
        if (this.deckLookReplaced(controller)) return false;
        const top = this.topOfDeck(controller);
        if (!top || !matchFilter(s, this.reg, top, e.filter, source)) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：山札の上の ${this.name(top)} を出しますか？`, options: ['出さない', '出す'] };
          return true;
        }
        if (Number(r.selected?.[0]) === 1) this.insertFront({ kind: 'enterBattle', player: controller, iid: top, ...(e.endOfTurn ? { endOfTurn: e.endOfTurn } : {}) });
        return false;
      }
      case 'manaThenReveal': {
        if (e.chosenOwner === undefined) {
          const cands = [0, 1].flatMap((p) => battleCards(s, this.reg, p as PlayerId));
          if (!cands.length) return false;
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：マナゾーンに置くクリーチャーを選んでください`, candidates: cands, min: 1, max: 1 };
            return true;
          }
          const x = r.selected?.[0];
          if (x && cands.includes(x)) this.insertFront({ kind: 'leave', iid: x, to: 'mana', cause: 'effect' }, ...this.effectTasks(controller, source, [{ type: 'manaThenReveal', chosenOwner: s.cards[x].owner }]));
          return false;
        }
        const p = e.chosenOwner;
        this.insertFront(...this.effectTasks(p, source, [{ type: 'shuffleDeck' }, { type: 'peekTopPlay', filter: { cardType: 'creature' } }]));
        return false;
      }
      case 'gStrikeUsed':
        this.triggerFrom(source, 'onSelfGStrike');
        for (const iid of battleCards(s, this.reg, controller)) this.triggerFrom(iid, 'onGStrike');
        return false;
      case 'kingCombine': {
        const host = s.cards[source];
        if (host?.zone !== 'battle') {
          // 出せなかった時は合体していない
          if (host) delete host.king;
          return false;
        }
        const names = new Set([this.reg[host.cardId].name]);
        for (const x of e.cells ? [...s.players[controller].zones.graveyard] : [...handCards(s, controller), ...s.players[controller].zones.mana]) {
          const c = this.reg[s.cards[x].cardId];
          if ((e.cells ? !e.cells.includes(c.name) : c.typeLabel !== 'キング・セル') || names.has(c.name)) continue;
          names.add(c.name);
          this.putUnder(x, source, controller);
        }
        return false;
      }
      case 'gachinkoPlay': {
        if (e.times <= 0) return false;
        const reveal = (p: PlayerId): [string | null, number] => {
          const top = this.topOfDeck(p);
          if (!top) return [null, -1];
          this.log(`ガチンコ・ジャッジ：${s.players[p].name} は ${this.name(top)}（コスト${def(s, this.reg, top).cost}）を公開`, controller);
          return [top, this.gachinkoCost(p, top)];
        };
        const [mine, a] = reveal(controller);
        const [theirs, b] = reveal(other(controller));
        for (const x of [mine, theirs]) if (x) this.triggerFrom(x, 'onGachinkoShown');
        if (theirs) this.gachinkoBottom(other(controller), theirs);
        const next = this.effectTasks(controller, source, [{ type: 'gachinkoPlay', times: e.times - 1 }]);
        if (mine && a >= b) {
          const spell = def(s, this.reg, mine).type === 'spell';
          this.insertFront(...this.effectTasks(controller, source, [{ type: 'playRevealed', iid: mine, as: spell ? 'spell' : 'creature', confirmed: true }]), ...next);
        } else {
          this.insertFront(...next);
          if (mine) this.gachinkoBottom(controller, mine);
        }
        return false;
      }
      case 'twinSpellsThenEnter': {
        const top = e.iids ?? s.players[controller].zones.deck.slice(-e.count).reverse();
        const twins = top.filter((x) => s.cards[x].zone === 'deck' && def(s, this.reg, x).twin);
        if (twins.length) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：呪文側を唱えるツインパクトを選んでください`, candidates: twins, min: 0, max: 1 };
            return true;
          }
          const pick = r.selected?.[0];
          if (pick && twins.includes(pick)) {
            this.insertFront(
              ...this.effectTasks(controller, source, [{ type: 'playRevealed', iid: pick, as: 'spell', face: 'twin', confirmed: true }]),
              { kind: 'enterBattle', player: controller, iid: pick },
              ...this.effectTasks(controller, source, [{ ...e, iids: top.filter((x) => x !== pick) }]),
            );
            return false;
          }
        }
        for (const x of top) if (s.cards[x].zone === 'deck') this.moveCard(x, 'mana');
        return false;
      }
      case 'swapElementMana': {
        if (!e.chosen) {
          const cheaper = (x: string) => s.players[s.cards[x].owner].zones.mana.filter((m) => isCreatureType(def(s, this.reg, m).type) && def(s, this.reg, m).cost < def(s, this.reg, x).cost);
          const cands = [0, 1].flatMap((p) => battleAndFields(s, this.reg, p as PlayerId)).filter((x) => cheaper(x).length);
          if (!cands.length) return false;
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：入れ替えるエレメントを選んでください`, candidates: cands, min: 0, max: 1 };
            return true;
          }
          const x = r.selected?.[0];
          if (x && cands.includes(x)) this.insertFront(...this.effectTasks(controller, source, [{ type: 'swapElementMana', chosen: x }]));
          return false;
        }
        const x = e.chosen;
        const owner = s.cards[x].owner;
        const mana = s.players[owner].zones.mana.filter((m) => isCreatureType(def(s, this.reg, m).type) && def(s, this.reg, m).cost < def(s, this.reg, x).cost);
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: owner === controller ? controller : owner, source, prompt: `${this.name(source)}：マナから出すクリーチャーを選んでください`, candidates: mana, min: 1, max: 1 };
          return true;
        }
        const m = r.selected?.[0];
        if (!m || !mana.includes(m)) return false;
        this.insertFront({ kind: 'leave', iid: x, to: 'mana', cause: 'effect' }, { kind: 'enterBattle', player: owner, iid: m });
        return false;
      }
      case 'markUsed':
        (s.usedThisTurn ??= []).push(`${controller}:${e.key}`);
        // 「このゲーム中に他の「ファイナル革命」を使っていなければ」でも数える
        (s.players[controller].usedOnceNames ??= []).push(e.key);
        return false;
      case 'deckTopTo': {
        // 「そのプレイヤーは自身の山札の上から〜」：直前に選んだカードの持ち主
        const chosenOwner = (s.lastChosen ?? []).map((x) => s.cards[x]?.owner).find((x) => x !== undefined);
        const who = e.who === 'opponent' ? opp : e.who === 'chosenOwner' ? (chosenOwner ?? controller) : controller;
        // 「このクリーチャーに含まれるカードの枚数まで」：このクリーチャーと下のカードの合計を上限に、0枚から好きな数を選ぶ
        let count = e.count;
        if (e.keepBottom !== undefined) count = Math.max(0, s.players[e.who === 'opponent' ? other(controller) : controller].zones.deck.length - e.keepBottom);
        if (e.countUnder) count = s.cards[source]?.zone === 'battle' ? s.cards[source].under.length + 1 : 0;
        if (e.target) count = (e.target.iids ?? []).reduce((a, x) => a + (s.cards[x] ? def(s, this.reg, x).cost : 0), 0);
        if (e.chosenNumber) count = s.chosenNumber ?? 0;
        if (e.chosenCost) count = (s.lastChosen ?? []).filter((x) => s.cards[x]).reduce((a, x) => a + def(s, this.reg, x).cost, 0);
        let shownTop = '';
        if (e.topCost) {
          const top = this.topOfDeck(who);
          if (!top) return false;
          const d = def(s, this.reg, top);
          count = d.cost;
          shownTop = `《${d.name}》（コスト${d.cost}）を表向き。`;
          if (!s.cards[top].faceUp) this.log(`山札の上から ${d.name} を公開`, controller);
          s.cards[top].faceUp = true;
        }
        if (e.upTo && count > 0) {
          const r = this.takeResponse();
          if (!r) {
            // 多い順に並べる（CPU は先頭を選ぶので、置けるだけ置く）。返ってくるのは選択肢の番号
            s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：${shownTop}山札の上から置く枚数を選んでください（0〜${count}枚）`, options: Array.from({ length: count + 1 }, (_, i) => String(count - i)) };
            return true;
          }
          count = Math.max(0, count - Number(r.selected?.[0] ?? 0));
        }
        // 1枚も置かない時は、表向きにしたカードを裏に戻す
        if (e.topCost && count === 0) {
          const top = this.topOfDeck(who);
          if (top) s.cards[top].faceUp = false;
        }
        // 動かしたカードは、後の文の「そのカード」で指せる
        const prevChosen = s.lastChosen ?? [];
        s.lastChosen = [];
        for (let i = 0; i < count; i++) {
          // 「自分の山札の一番下のカードを墓地に置く」
          const top = e.fromBottom ? s.players[who].zones.deck[0] : this.topOfDeck(who);
          if (!top) break;
          s.lastChosen.push(top);
          if (e.to === 'under' && !this.deckToGrave(who)) {
            if (e.faceDown && s.cards[source]?.zone !== 'battle') break;
            if (e.faceDown) {
              // 裏向きのまま置く（中身は公開しない）
              s.players[who].zones.deck.pop();
              s.cards[top].zone = 'battle';
              s.cards[top].faceUp = false;
              s.cards[source].under.push(top);
              this.log(`山札の上から1枚を裏向きのまま ${this.name(source)} の下に置いた`, controller);
              this.underPlaced(source);
              continue;
            }
            this.putUnder(top, source, controller);
            continue;
          }
          if (e.to === 'shieldTop') {
            const onto = e.ontoChosen ? prevChosen.find((x) => s.cards[x]?.zone === 'shield') : undefined;
            if (e.ontoChosen && !onto) break;
            this.placeOnShield(top, onto, !e.ontoChosen);
            continue;
          }
          this.moveCard(top, e.to === 'under' ? 'graveyard' : e.to);
          const to = s.cards[top].zone as keyof typeof ZONE_LABEL;
          if (e.tapped && to === 'mana') s.cards[top].tapped = true;
          if (e.faceDown && to === 'mana') s.cards[top].faceUp = false;
          const shown = to === 'shield' || to === 'hand' ? '1枚' : this.name(top);
          this.log(`${s.players[who].name} の山札の${e.fromBottom ? '一番下' : '上'}から${shown}を${ZONE_LABEL[to] ?? '墓地'}へ`, controller);
          if (e.faceUp && to === 'shield') s.cards[top].faceUp = true;
        }
        return false;
      }
      case 'revealUntilSameCost': {
        if (this.deckLookReplaced(controller)) return false;
        const deck = s.players[controller].zones.deck;
        const revealed: string[] = [];
        const counts = new Map<number, number>();
        let matched = false;
        for (let i = deck.length - 1; i >= 0; i--) {
          const iid = deck[i];
          revealed.push(iid);
          const c = def(s, this.reg, iid).cost;
          counts.set(c, (counts.get(c) ?? 0) + 1);
          if ((counts.get(c) ?? 0) >= e.count) {
            matched = true;
            break;
          }
        }
        this.log(`山札の上から${revealed.length}枚を表向きにした：${revealed.map((x) => this.name(x)).join('、') || 'なし'}${matched ? '' : '（山札をすべて表向きにした）'}`, controller);
        // 後の文の「表向きにしたカード」「こうして山札をすべて表向きにした場合」で使う
        s.lastChosen = revealed;
        s.lastDid = !matched;
        return false;
      }
      case 'discardRandom': {
        const who = e.self ? controller : opp;
        // 「相手の〜によって、自分の手札は捨てられない」
        if (who !== controller && handProtected(s, this.reg, who)) {
          this.log(`${this.name(handProtected(s, this.reg, who)!)} の効果：手札は捨てられない`, who);
          return false;
        }
        const picked: string[] = [];
        // 「こうして捨てたカード1枚につき」
        const times = e.perChosen ? e.count * (s.lastChosen ?? []).length : e.count;
        for (let i = 0; i < times; i++) {
          const hand = handCards(s, who).filter((x) => !s.discardHold?.iids.includes(x));
          if (hand.length === 0) break;
          const pick = hand[Math.floor(this.random() * hand.length)];
          // 「相手の手札から1枚見ないで選ぶ。相手はそれを見せて、山札の下に置く」：捨てずに山札の下へ
          if (e.to === 'deckBottom') {
            this.moveTo(pick, 'deck', who, false);
            picked.push(pick);
            this.log(`${s.players[who].name} は ${this.name(pick)} を見せて、山札の下に置いた`, controller);
            continue;
          }
          if (e.to === 'mana') {
            this.moveCard(pick, 'mana');
            picked.push(pick);
            continue;
          }
          if (this.holdDiscard(who, pick, { player: controller, source })) {
            picked.push(pick);
            continue;
          }
          this.moveCard(pick, 'graveyard');
          picked.push(pick);
          this.log(`${s.players[who].name} の手札から ${this.name(pick)} を捨てさせた`, controller);
          this.emit({ type: 'CARD_DISCARDED', player: who, iid: pick, by: { player: controller, source } });
        }
        if (e.remember) s.lastChosen = picked;
        // 「その捨てたカードが手札に戻したクリーチャーと同じ名前なら」
        if (e.sameNameThen) {
          const names = new Set((s.lastChosen ?? []).filter((x) => s.cards[x]).map((x) => def(s, this.reg, x).name));
          if (picked.some((x) => names.has(def(s, this.reg, x).name))) this.insertFront(...this.effectTasks(controller, source, e.sameNameThen));
        }
        // 「その捨てたカード」で指す
        s.lastChosen = picked;
        return false;
      }
      case 'discardSwap': {
        const held = e.iids.filter((x) => s.cards[x]?.zone === 'hand');
        const src = activeStatics(s, this.reg).find((a) => a.controller === controller && a.static.type === 'discardToBattle' && !s.usedThisTurn?.includes(`discardSwap:${a.source}`))?.source;
        if (!held.length) return false;
        let accept = false;
        if (src) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'confirm', player: controller, source: src, prompt: `${this.name(src)}：${held.map((x) => this.name(x)).join('・')} を捨てるかわりに出しますか？` };
            return true;
          }
          accept = !!r.accept;
        }
        const tasks: Task[] = [];
        for (const iid of held) {
          const d = def(s, this.reg, iid);
          if (accept && (d.type !== 'evolution' || evolutionBases(s, this.reg, controller, iid).length)) {
            const t = d.type === 'evolution' ? this.evolveTask(controller, iid, { grant: { keywords: { speedAttacker: true }, by: controller } }) : { kind: 'enterBattle' as const, player: controller, iid, grant: { keywords: { speedAttacker: true }, by: controller } };
            tasks.push(t);
          } else this.moveCard(iid, 'graveyard');
          this.emit({ type: 'CARD_DISCARDED', player: controller, iid, ...(e.by ? { by: e.by } : {}) });
        }
        if (accept && src) (s.usedThisTurn ??= []).push(`discardSwap:${src}`);
        this.insertFront(...tasks);
        return false;
      }
      case 'faceDownShieldCards': {
        const up = faceUpShieldCards(s, controller);
        const r = up.length > e.count ? this.takeResponse() : { selected: up };
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：裏向きにするシールドゾーンのカードを${e.count}枚選んでください`, candidates: up, min: e.count, max: e.count, harmful: false };
          return true;
        }
        for (const x of (r.selected ?? []).filter((y) => up.includes(y))) s.cards[x].faceUp = false;
        return false;
      }
      case 'topTwoAsShield': {
        if (this.deckLookReplaced(controller)) return false;
        const top = s.players[controller].zones.deck.slice(-2).reverse();
        if (!top.length) return false;
        const r = top.length > 1 ? this.takeResponse() : { selected: top };
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：裏向きで新しいシールドにするカードを選んでください（もう1枚は表向きでその上に置く）`, candidates: top, min: 1, max: 1, harmful: false };
          return true;
        }
        const down = r.selected?.[0] && top.includes(r.selected[0]) ? r.selected[0] : top[0];
        const up = top.find((x) => x !== down);
        this.moveCard(down, 'shield');
        if (up && s.cards[down].zone === 'shield') this.placeOnShield(up, down);
        return false;
      }
      case 'fightEach': {
        const [me, ...rest] = e.iids ?? battleCards(s, this.reg, controller);
        if (!me) return false;
        this.insertFront(
          ...this.effectTasks(controller, source, [
            { type: 'fight', fighter: 'event', iid: me, target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
            ...(rest.length ? [{ type: 'fightEach', iids: rest } as EffectDef] : []),
          ]),
        );
        return false;
      }
      case 'offerTrigger':
        this.insertFront(...(s.lastChosen ?? []).filter((x) => s.cards[x]?.zone === 'hand' && this.hasShieldTrigger(s.cards[x].owner, x)).map((iid): Task => ({ kind: 'shieldTrigger', player: s.cards[iid].owner, iid })));
        return false;
      case 'payTopCard': {
        if (this.deckLookReplaced(controller)) return false;
        const top = this.topOfDeck(controller);
        if (!top) return false;
        const d = def(s, this.reg, top);
        if (e.filter && !matchFilter(s, this.reg, top, e.filter, source)) return false;
        const can = (side: 'main' | 'twin') => !playRestriction(s, this.reg, controller, top, side) && (!!e.free || !!choosePayment(s, this.reg, controller, top, undefined, side));
        const options: { label: string; side?: 'main' | 'twin' }[] = [{ label: `${d.name} を使わない（山札の上に戻す）` }];
        if (d.type === 'spell' ? can('main') : isCreatureType(d.type) && (d.type !== 'evolution' || evolutionBases(s, this.reg, controller, top).length > 0) && can('main'))
          options.push({ label: d.type === 'spell' ? `${d.name} を唱える` : `${d.name} を召喚する`, side: 'main' });
        if (d.twin && !d.twin.missing && d.type !== 'spell' && can('twin')) options.push({ label: `${d.twin.name} を唱える`, side: 'twin' });
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：山札の上は ${d.name} です（使うならコストは支払う）`, options: options.map((o) => o.label) };
          return true;
        }
        const side = options[Number(r.selected?.[0])]?.side;
        if (!side) return false;
        const cost = e.free ? 0 : effectiveCost(s, this.reg, controller, top, side);
        if (!e.free) this.tapPay(choosePayment(s, this.reg, controller, top, undefined, side)!);
        this.noteUse(controller, top);
        if (d.type === 'spell' || side === 'twin') {
          this.log(`${side === 'twin' ? d.twin!.name : d.name} を唱える（${cost}マナ）`, controller);
          this.moveCard(top, 'hand');
          this.insertFront({ kind: 'castSpell', player: controller, iid: top, side, from: 'deck', paid: true });
        } else {
          this.log(`${this.name(top)} を召喚（${cost}マナ）`, controller);
          this.emit({ type: 'CARD_PLAYED', player: controller, iid: top });
          this.insertFront(d.type === 'evolution' ? this.evolveTask(controller, top, { summoned: true, paid: true }) : { kind: 'enterBattle', player: controller, iid: top, summoned: true, paid: true });
        }
        return false;
      }
      case 'paidSummon': {
        const key = `paidSummon:${source}`;
        if (e.oncePerTurn && s.usedThisTurn?.includes(key)) return false;
        // そのカードを使える面（呪文も唱えられる時は、ツインパクトの呪文側も）
        const sidesOf = (x: string) =>
          (['main', 'twin'] as const).filter((side) => {
            const d = def(s, this.reg, x);
            if (side === 'twin' && (!e.spells || !d.twin)) return false;
            const type = playFace(d, side).type;
            if (!isCreatureType(type) && !(e.spells && type === 'spell' && !isCastleDef(d))) return false;
            return !playRestriction(s, this.reg, controller, x, side) && (type !== 'evolution' || evolutionBases(s, this.reg, controller, x).length > 0) && !!choosePayment(s, this.reg, controller, x, undefined, side);
          });
        const cands = [...handCards(s, controller), ...(e.fromGrave ? s.players[controller].zones.graveyard.filter((x) => !graveManaLocked(s, this.reg, x)) : [])].filter((x) => sidesOf(x).length);
        if (!cands.length) return false;
        if (!e.picked) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：${e.spells ? '唱える呪文か、' : ''}召喚するクリーチャーを選んでください（コストは支払う）`, candidates: cands, min: 0, max: 1, harmful: false };
            return true;
          }
          e.picked = r.selected?.[0];
        }
        const pick = e.picked;
        if (!pick || !cands.includes(pick)) return false;
        const sides = sidesOf(pick);
        let side = sides[0];
        if (sides.length > 1) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'chooseMode', player: controller, source: pick, prompt: `${this.name(pick)}：どちらの面で使いますか？`, options: sides.map((x) => playFace(def(s, this.reg, pick), x).name) };
            return true;
          }
          side = sides[Number(r.selected?.[0])] ?? side;
        }
        const cost = effectiveCost(s, this.reg, controller, pick, side);
        const pay = choosePayment(s, this.reg, controller, pick, undefined, side)!;
        this.tapPay(pay);
        s.cards[pick].paidMana = pay.length;
        if (e.oncePerTurn) (s.usedThisTurn ??= []).push(key);
        const face = playFace(def(s, this.reg, pick), side);
        if (face.type === 'spell') {
          if (pay.length) (s.usedThisTurn ??= []).push(`paidspell:${controller}`);
          const from = s.cards[pick].zone;
          this.log(`${face.name} を唱える（${cost}マナ）`, controller);
          this.emit({ type: 'CARD_PLAYED', player: controller, iid: pick });
          if (from !== 'hand') this.moveCard(pick, 'hand');
          this.insertFront({ kind: 'castSpell', player: controller, iid: pick, side, paid: cost > 0, from });
          return false;
        }
        this.log(`${this.name(pick)} を召喚（${cost}マナ）`, controller);
        this.emit({ type: 'CARD_PLAYED', player: controller, iid: pick });
        this.noteUse(controller, pick);
        this.insertFront(def(s, this.reg, pick).type === 'evolution' ? this.evolveTask(controller, pick, { summoned: true, paid: true }) : { kind: 'enterBattle', player: controller, iid: pick, summoned: true, paid: true });
        return false;
      }
      case 'searchEvolveOntoSource': {
        const cands = s.players[controller].zones.deck.filter((x) => isCreatureType(def(s, this.reg, x).type) && matchFilter(s, this.reg, x, e.filter, source));
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：山札からクリーチャーを1体選べます`, candidates: cands, min: 0, max: 1, harmful: false };
          return true;
        }
        const pick = r.selected?.[0];
        const shuffle = this.effectTasks(controller, source, [{ type: 'shuffleDeck' }]);
        if (pick && cands.includes(pick)) {
          this.log(`${this.name(pick)} を相手に見せた`, controller);
          if (def(s, this.reg, pick).type === 'evolution' && s.cards[source]?.zone === 'battle' && evolutionBases(s, this.reg, controller, pick).includes(source)) {
            this.insertFront({ kind: 'enterBattle', player: controller, iid: pick, evolveOn: source }, ...shuffle);
            return false;
          }
          this.moveCard(pick, 'hand');
        }
        this.insertFront(...shuffle);
        return false;
      }
      case 'revealTopMulticolor': {
        const top = s.players[controller].zones.deck.at(-1);
        if (!top) return false;
        this.log(`山札の上から1枚目を表向きにした：${this.name(top)}`, controller);
        if (def(s, this.reg, top).civilizations.length > 1) this.moveCard(top, 'hand');
        return false;
      }
      case 'kingSpellDone': {
        for (const x of e.cells) if (s.cards[x]?.zone === 'hand') this.moveCard(x, 'graveyard');
        return false;
      }
      case 'destroyDuplicates': {
        // 同じ名前のカードが2枚以上あるものをすべて
        const all = ([0, 1] as PlayerId[]).flatMap((p) => (e.zone === 'battle' ? battleCards(s, this.reg, p) : [...s.players[p].zones.mana]));
        const byName = new Map<string, string[]>();
        for (const iid of all) byName.set(this.name(iid), [...(byName.get(this.name(iid)) ?? []), iid]);
        const hit = [...byName.values()].filter((l) => l.length >= 2).flat();
        if (!hit.length) {
          this.log(`${this.name(source)}：同じ名前の${e.zone === 'battle' ? 'クリーチャー' : 'カード'}はなかった`, controller);
          return false;
        }
        if (e.zone === 'battle') this.insertFront(...hit.map((iid): Task => ({ kind: 'leave', iid, to: 'graveyard', cause: 'destroy' })));
        else
          for (const iid of hit) {
            this.moveCard(iid, 'graveyard');
            this.log(`${this.name(iid)} をマナゾーンから墓地へ`, controller);
          }
        return false;
      }
      case 'seal':
        return this.withTargets(controller, source, e.target, '封印を付ける', true, (iid) => {
          for (let i = 0; i < (e.count ?? 1); i++) this.sealCard(iid);
        });
      case 'repeatSummonTriggers': {
        for (const iid of e.target.iids ?? []) {
          if (s.cards[iid]?.zone !== 'battle') continue;
          for (const ab of def(s, this.reg, iid).abilities ?? []) if (ab.when === 'onSummon') this.addTrigger(s.cards[iid].owner, iid, this.abilityTasks(ab, s.cards[iid].owner, iid));
        }
        return false;
      }
      case 'parityLock': {
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：奇数か偶数を選んでください`, options: ['奇数', '偶数'] };
          return true;
        }
        const costParity = Number(r.selected?.[0]) === 1 ? 0 : 1;
        this.insertFront(...this.effectTasks(controller, source, [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotAttack: true, cannotBlock: true }, appliesTo: { owner: 'opponent', filter: { costParity } } }, untilNextTurn: true }]));
        return false;
      }
      case 'stackTwo': {
        const player = e.who === 'opponent' ? other(controller) : (e.player ?? controller);
        const cands = battleCards(s, this.reg, player);
        if (cands.length >= 2) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：2体選んでください（最初の1体を2体目の下に置く）`, candidates: cands, min: 0, max: 2 };
            return true;
          }
          const [low, host] = r.selected ?? [];
          if (low && host) {
            const bz = s.players[player].zones.battle;
            bz.splice(bz.indexOf(low), 1);
            s.cards[low].tapped = false;
            s.cards[host].under.push(low);
            this.log(`${this.name(low)} を ${this.name(host)} の下に置いた`, controller);
            this.underPlaced(host);
          }
        }
        if (e.player === undefined) this.insertFront(...this.effectTasks(controller, source, [{ type: 'stackTwo', player: other(controller) }]));
        return false;
      }
      case 'linkGods': {
        const zone = e.zone;
        let pool = e.pool;
        // 墓地に置くのは最初の1回だけ（選択を待って実行し直しても、もう一度は置かない）
        if (e.mill && !pool) {
          pool = s.players[controller].zones.deck.slice(-e.mill).reverse();
          for (const x of pool) this.moveCard(x, 'graveyard');
          this.insertFront(...this.effectTasks(controller, source, [{ ...e, mill: undefined, pool }]));
          return false;
        }
        const hosts = e.toChosen ? (e.hosts ?? [...(s.lastChosen ?? [])]) : undefined;
        const headsOf = (x: string) => this.godLinkHeads(controller, x).filter((h) => !hosts || hosts.includes(h));
        const cands = s.players[controller].zones[zone].filter((x) => (!pool || pool.includes(x)) && headsOf(x).length);
        if (e.max <= 0 || !cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：リンクして出すゴッドを選んでください`, candidates: cands, min: 0, max: 1 };
          return true;
        }
        const pick = r.selected?.[0];
        if (!pick || !cands.includes(pick)) return false;
        this.insertFront({ kind: 'enterBattle', player: controller, iid: pick, godLinkTo: headsOf(pick)[0] }, ...this.effectTasks(controller, source, [{ ...e, max: e.max - 1, mill: undefined, pool, hosts }]));
        return false;
      }
      case 'lockSpellCost': {
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：数字を選んでください`, options: Array.from({ length: 15 }, (_, i) => String(i + 1)) };
          return true;
        }
        const cost = Number(r.selected?.[0] ?? 0) + 1;
        this.insertFront(...this.effectTasks(controller, source, [{ type: 'turnStatic', static: { type: 'cannotCast', who: 'opponent', filter: { minCost: cost, maxCost: cost } }, untilNextTurn: true }]));
        return false;
      }
      case 'gachinkoRepeat': {
        let wins = 0;
        const reveal = (p: PlayerId): number => {
          const top = this.topOfDeck(p);
          if (!top) return -1;
          const td = def(s, this.reg, top);
          const value = !e.power ? this.gachinkoCost(p, top) : td.keywords?.infinitePower ? Infinity : isCreatureType(td.type) ? (td.power ?? 0) : 0;
          this.log(`${e.power ? 'パワー・' : ''}ガチンコ・ジャッジ：${s.players[p].name} は ${this.name(top)}（${value}）を公開`, controller);
          this.triggerFrom(top, 'onGachinkoShown');
          this.gachinkoBottom(p, top);
          return value;
        };
        // 相手の山札が空だと勝ち続けるので、山札の枚数で打ち切る
        const times = e.times ?? (e.foeShieldTimes ? s.players[other(controller)].zones.shield.length : Infinity);
        for (let i = Math.min(times, s.players[controller].zones.deck.length); i > 0; i--) {
          const mine = reveal(controller);
          if (mine < 0) break;
          const shown = s.players[controller].zones.deck[0];
          if (mine >= reveal(other(controller))) {
            wins++;
            this.triggerFrom(shown, 'onGachinkoWon');
            this.gachinkoWonBy(controller);
          }
          else if (!e.foeShieldTimes && !e.times) break;
        }
        this.log(`ガチンコ・ジャッジに${wins}回勝った`, controller);
        const foe = other(controller);
        if (e.per === 'each') this.insertFront(...this.effectTasks(controller, source, e.byWins ? (e.byWins[wins] ?? []) : Array.from({ length: wins }, () => e.effects ?? []).flat()));
        else if (e.per === 'break') this.insertFront(...Array.from({ length: wins }, (): Task => ({ kind: 'breakShields', breaker: controller, source, defender: foe, count: 1 })));
        else if (e.per === 'foeToMana') this.insertFront(...this.effectTasks(controller, source, Array.from({ length: wins }, (): EffectDef => ({ type: 'move', target: { owner: 'opponent', zone: 'battle', extraZones: ['shield'], count: 1, chooser: 'owner' }, to: 'mana' }))));
        else if (wins && e.per === 'huntersOut') this.insertFront(...this.effectTasks(controller, source, [{ type: 'move', target: { owner: 'self', zone: 'graveyard', extraZones: ['mana', 'hand'], count: wins, filter: { cardType: 'creature', race: 'ハンター' } }, to: 'battle' }]));
        else if (wins) this.insertFront(...this.effectTasks(controller, source, [{ type: 'move', target: { owner: 'self', zone: 'hand', count: wins, upTo: true, filter: { civilization: 'light', cardType: 'creature', hasKeyword: 'blocker' } }, to: 'battle' }]));
        return false;
      }
      case 'revealDistinctTypes': {
        if (this.deckLookReplaced(controller)) return false;
        const top = s.players[controller].zones.deck.slice(-e.count).reverse();
        if (!top.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：カードタイプが異なるように選んで手札に加えます`, candidates: top, min: 0, max: top.length };
          return true;
        }
        const seen = new Set<string>();
        for (const x of r.selected ?? []) {
          const type = def(s, this.reg, x).type;
          if (top.includes(x) && !seen.has(type)) {
            seen.add(type);
            this.moveCard(x, 'hand');
          }
        }
        for (const x of top) if (s.cards[x].zone === 'deck') this.moveCard(x, 'deck', { toTop: false });
        this.log(`公開した${top.length}枚から${seen.size}枚を手札に加え、残りを山札の下に置いた`, controller);
        return false;
      }
      case 'markUsed':
        (s.usedThisTurn ??= []).push(e.key);
        return false;
      case 'lockSpellCiv': {
        const civs = ['light', 'water', 'darkness', 'fire', 'nature'] as const;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：文明を選んでください`, options: ['光', '水', '闇', '火', '自然'] };
          return true;
        }
        const civ = civs[Number(r.selected?.[0]) || 0];
        this.insertFront(
          ...this.effectTasks(controller, source, [
            e.attack
              ? { type: 'turnStatic', untilNextTurn: true, static: { type: 'grantKeyword', keywords: { cannotAttackPlayers: true }, appliesTo: { owner: 'opponent', filter: { cardType: 'creature', civilization: civ } } } }
              : { type: 'turnStatic', static: { type: 'cannotCast', who: 'opponent', filter: { civilization: civ } } },
          ]),
        );
        return false;
      }
      case 'graveAuraByDestroyedCost': {
        const cands = s.players[controller].zones.graveyard.filter((x) => isAura(def(s, this.reg, x)));
        if (!cands.length) return false;
        const r = cands.length > 1 ? this.takeResponse() : { selected: cands };
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：墓地からオーラを1枚選んでください`, candidates: cands, min: 1, max: 1, harmful: false };
          return true;
        }
        const pick = r.selected?.[0] && cands.includes(r.selected[0]) ? r.selected[0] : cands[0];
        const dead = (s.lastChosen ?? []).find((x) => s.cards[x] && s.cards[x].zone !== 'battle');
        if (dead && def(s, this.reg, pick).cost < def(s, this.reg, dead).cost) this.insertFront({ kind: 'enterBattle', player: controller, iid: pick });
        else {
          this.moveCard(pick, 'hand');
          this.log(`${this.name(pick)} を手札に加えた`, controller);
        }
        return false;
      }
      case 'grTopToBottom': {
        const gz = s.players[controller].zones.grZone;
        const top = gz.at(-1);
        if (!top) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：超GRの上の ${this.name(top)} をどうしますか？`, options: ['そのまま上に残す', '一番下に置く'] };
          return true;
        }
        if (r.selected?.[0] === '1') gz.unshift(gz.pop()!);
        return false;
      }
      case 'untapFormerUnder': {
        for (const u of s.cards[source]?.formerUnder ?? []) if (s.cards[u]?.zone === 'battle') s.cards[u].tapped = false;
        return false;
      }
      case 'underRandomToGrave': {
        const inst = s.cards[source];
        if (inst?.zone !== 'battle' || !inst.under.length) return false;
        const u = inst.under[Math.floor(this.random() * inst.under.length)];
        inst.under = inst.under.filter((x) => x !== u);
        s.cards[u].zone = 'battle';
        this.moveCard(u, 'graveyard');
        this.emit({ type: 'UNDER_LEFT', iid: source, card: u });
        if (matchFilter(s, this.reg, u, { civilization: 'fire', cardType: 'creature' })) {
          const t = this.putIntoBattle(u, controller);
          if (t) this.insertFront(t);
        }
        return false;
      }
      case 'discardUnder': {
        // メテオバーン：下にあるカードを墓地に置く。足りなければ何もしない（続きの「そうしたら」も行わない）
        const inst = s.cards[source];
        const under = (inst?.zone === 'battle' ? inst.under : []).filter((x) => !e.nonEvolution || def(s, this.reg, x).type !== 'evolution');
        // count 0：下にあるカードをすべて（メテオバーン覚醒）
        if (e.count === 0) {
          for (const u of [...under]) {
            s.cards[u].zone = 'battle';
            this.moveCard(u, e.to === 'hand' ? 'hand' : 'graveyard');
            this.emit({ type: 'UNDER_LEFT', iid: source, card: u });
          }
          if (inst) inst.under = [];
          s.lastChosen = [...under];
          return false;
        }
        // 「下にあるカードを好きな数、墓地に置いてもよい」：0枚から全部まで選ぶ（upTo）
        if (e.upTo) {
          if (!under.length) {
            s.lastChosen = [];
            return false;
          }
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：墓地に置く下のカードを好きな数選んでください`, candidates: [...under], min: 0, max: e.count > 1 ? Math.min(e.count, under.length) : under.length, reveal: true };
            return true;
          }
          const chosen = (r.selected ?? []).filter((x) => under.includes(x));
          for (const u of chosen) {
            inst.under = inst.under.filter((x) => x !== u);
            s.cards[u].zone = 'battle';
            this.moveCard(u, 'graveyard');
            this.log(`${this.name(source)} の下の ${this.name(u)} を墓地に置いた`, controller);
            this.emit({ type: 'UNDER_LEFT', iid: source, card: u });
          }
          s.lastChosen = chosen;
          return false;
        }
        if (under.length < e.count) {
          this.log(`${this.name(source)}：下にあるカードが足りません`, controller);
          s.lastChosen = [];
          return false;
        }
        let picked = e.random ? this.shuffled(under).slice(0, e.count) : under.slice(0, e.count);
        if (under.length > e.count && !e.random) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：下にあるカードを${e.count}枚選んで${e.to === 'battle' ? 'バトルゾーンに出す' : e.to === 'hand' ? '手札に加える' : '墓地に置く'}`, candidates: [...under], min: e.count, max: e.count, reveal: true };
            return true;
          }
          picked = (r.selected ?? picked).filter((x) => under.includes(x));
        }
        // 山札の下に置く時はシャッフルしてから
        if (e.to === 'deckBottom') picked = this.shuffled(picked);
        for (const u of picked) {
          inst.under = inst.under.filter((x) => x !== u);
          s.cards[u].zone = 'battle';
          // 出す時は、どのゾーンからでもない扱いにするため abyss を通す
          this.moveCard(u, e.to === 'hand' ? 'hand' : e.to === 'battle' ? 'abyss' : e.to === 'shield' ? 'shield' : e.to === 'deckBottom' ? 'deck' : 'graveyard', { toTop: e.to !== 'deckBottom' });
          if (e.to === 'battle') {
            const t = this.putIntoBattle(u, controller);
            if (t) this.insertFront(t);
          }
          this.log(`${this.name(source)} の下の ${this.name(u)} を${e.to === 'hand' ? '手札に加えた' : e.to === 'battle' ? 'バトルゾーンに出した' : e.to === 'shield' ? 'シールドゾーンに加えた' : '墓地に置いた'}`, controller);
          this.emit({ type: 'UNDER_LEFT', iid: source, card: u });
        }
        s.lastChosen = picked;
        return false;
      }
      case 'optional': {
        // 「〜を1体選び、〜に戻してもよい」：選ぶ画面で0体（戻さない）も選べるようにする（確認を挟むと「はい」の後に取り消せない）
        const only = e.effects.length === 1 && !e.otherwise ? e.effects[0] : undefined;
        if (only?.type === 'move' && only.target.zone === 'battle' && typeof only.target.count === 'number' && !only.target.iids && !only.target.countExact && !only.target.ref && only.target.chooser !== 'owner') {
          this.insertFront(...this.effectTasks(controller, source, [{ ...only, target: { ...only.target, upTo: true } }]));
          return false;
        }
      }
        this.insertFront({ kind: 'confirmOptional', controller, source, effects: e.effects, ...(e.otherwise ? { otherwise: e.otherwise } : {}), ...(e.cutIn ? { cutIn: e.cutIn } : {}) });
        return false;
      case 'opponentMay':
        // 「相手は〜してもよい」：相手に聞いて、相手が行う
        this.insertFront(...(e.noAsk ? this.effectTasks(opp, source, e.effects) : [{ kind: 'confirmOptional', controller: opp, source, effects: e.effects, ...(e.otherwise ? { otherwise: e.otherwise } : {}) } as Task]));
        return false;
      case 'sBack': {
        // S・バック：シールドから手札に加えたカードと、この呪文がまだ手札にあれば、そのカードを捨て、この呪文をコストを支払わずに唱える
        if (s.cards[e.shield]?.zone !== 'hand' || s.cards[e.spell]?.zone !== 'hand') return false;
        this.emit({ type: 'CUT_IN', player: controller, iid: e.spell, label: 'S・バック' });
        // 手札にある呪文自身は「手札の対象」から外れるので、唱える効果の発生源は捨てたカードにする
        this.insertFront(
          ...this.effectTasks(controller, source, [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 'all', iids: [e.shield] }, to: 'graveyard' }]),
          ...this.effectTasks(controller, e.shield, [{ type: 'playFree', target: { owner: 'self', zone: 'hand', count: 'all', iids: [e.spell] } }]),
        );
        return false;
      }
      case 'ifChosen': {
        const count = e.nowIn ? (s.lastChosen ?? []).filter((x) => s.cards[x]?.zone === e.nowIn).length : (e.n ?? (s.lastChosen ?? []).length);
        this.insertFront(...this.effectTasks(controller, source, count >= (e.min ?? 1) ? e.then : (e.else ?? [])));
        return false;
      }
      case 'repeat': {
        const host = s.cards[source]?.equippedTo;
        const total =
          e.per === 'formerAuras'
            ? (s.cards[s.cards[source]?.formerHost ?? source]?.formerAuras?.length ?? 0)
            : e.per === 'foeBrokenThisTurn'
            ? (s.players[other(controller)].shieldsBrokenThisTurn ?? 0)
            : e.per === 'brokeThisAttack'
            ? (s.cards[host ?? source]?.brokeThisAttack ?? 0)
            : e.per === 'formerGears'
            ? (s.cards[source]?.formerGears?.length ?? 0)
            : e.per === 'formerUnder'
            ? (s.cards[source]?.formerUnder?.length ?? 0)
            : e.per === 'chosenCost'
            ? (s.lastChosen ?? []).reduce((a, c) => a + (s.cards[c] ? def(s, this.reg, c).cost : 0), 0)
            : e.per === 'chosenStack'
            ? (s.lastChosen ?? []).reduce((a, c) => a + (s.cards[c] ? 1 + (s.cards[c].under?.length ?? 0) : 0), 0)
            : e.per === 'chosenCivs'
            ? (s.lastChosen ?? []).reduce((a, c) => a + (s.cards[c] ? def(s, this.reg, c).civilizations.filter((x) => x !== 'zero').length : 0), 0)
            : e.per === 'chosen'
            ? (e.n ?? this.chosenCount(e))
            : e.per === 'hostAuras'
              ? host && s.cards[host]?.zone === 'battle'
                ? s.players[s.cards[host].owner].zones.battle.filter((b) => s.cards[b].equippedTo === host && isAura(this.reg[s.cards[b].cardId])).length
                : 0
              : countQuantity(s, this.reg, controller, e.per, false, source);
        const times = Math.floor(total / e.unit) + (e.plus ?? 0);
        if (times <= 0) {
          if (e.first) this.insertFront(...this.effectTasks(controller, source, e.first));
          return false;
        }
        // 引く枚数・選ぶ数は掛け算にし、それ以外の効果は回数だけくり返す
        const scaled: EffectDef[] = [...(e.first ?? [])];
        for (const x of e.effects) {
          if (x.type === 'draw' || x.type === 'deckTopTo' || x.type === 'discardRandom' || x.type === 'breakShields') scaled.push({ ...x, count: x.count * times });
          else if ('target' in x && typeof x.target === 'object' && typeof x.target.count === 'number' && !x.target.ref) scaled.push({ ...x, target: { ...x.target, count: x.target.count * times } } as EffectDef);
          else if (x.type === 'powerMod') scaled.push({ ...x, amount: x.amount * times });
          // 「1つにつき1枚を表向きにし、その中から〜をすべて」：まとめて表向きにする
          else if (x.type === 'lookAtTop' && x.pickAll) scaled.push({ ...x, count: x.count * times, pickCount: x.pickCount * times });
          else for (let i = 0; i < times; i++) scaled.push(x);
        }
        this.insertFront(...this.effectTasks(controller, source, scaled));
        return false;
      }
      case 'chooseDest': {
        const [iid, ...rest] = e.iids;
        if (!iid || s.cards[iid]?.zone !== 'deck') return false;
        const label = (z: (typeof e.options)[number]) => (z === 'hand' ? '手札に加える' : z === 'battle' ? 'バトルゾーンに出す' : z === 'shield' ? 'シールド化する' : `${ZONE_LABEL[z]}に置く`);
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：${this.name(iid)} をどうしますか？`, options: e.options.map(label) };
          return true;
        }
        const to = e.options[Number(r.selected?.[0])] ?? e.options[0];
        const next = rest.length ? this.effectTasks(controller, source, [{ ...e, iids: rest }]) : [];
        const t = to === 'battle' ? this.putIntoBattle(iid, controller) : undefined;
        if (to !== 'battle') {
          this.moveCard(iid, to);
          if (e.tapped && to === 'mana') s.cards[iid].tapped = true;
          this.log(`山札から ${this.name(iid)} を${ZONE_LABEL[to]}へ`, controller);
        }
        this.insertFront(...(t ? [t] : []), ...next);
        return false;
      }
      case 'revealTopAll': {
        const top = s.players[controller].zones.deck.slice(-e.count).reverse();
        if (!top.length) return false;
        this.log(`山札の上から${top.length}枚を表向きにした：${top.map((x) => this.name(x)).join('、')}`, controller);
        const costs = new Set(top.map((x) => def(s, this.reg, x).cost));
        const ok = top.every((x) => matchFilter(s, this.reg, x, e.filter, source)) && (!e.sameCost || costs.size === 1);
        if (ok) {
          const tasks: Task[] = [];
          for (const iid of top) {
            const t = e.to === 'battle' ? this.putIntoBattle(iid, controller) : undefined;
            if (t) tasks.push(t);
            else if (e.to === 'hand') {
              this.moveCard(iid, 'hand');
              this.log(`${this.name(iid)} を手札に加えた`, controller);
            }
          }
          this.insertFront(...tasks);
          return false;
        }
        // 条件に合わない：すべて残りの行き先へ（順序は表向きにした順）
        if (e.restTo === 'top') for (const iid of top) s.cards[iid].faceUp = false;
        else {
          for (const iid of top) this.moveCard(iid, e.restTo === 'graveyard' ? 'graveyard' : 'deck', { toTop: false });
          this.log(`${top.length}枚を${e.restTo === 'graveyard' ? '墓地' : '山札の下'}へ`, controller);
        }
        return false;
      }
      case 'revealUntil': {
        if (e.who) {
          const owner = e.who === 'opponent' ? opp : (s.lastChosen ?? []).map((x) => s.cards[x]?.owner).find((x) => x !== undefined);
          if (owner !== undefined) this.insertFront({ kind: 'effect', controller: owner, source, effect: { ...e, who: undefined } });
          return false;
        }
        // 条件に合うカードが count 枚出るまで、山札の上から表向きにする
        const deck = s.players[controller].zones.deck;
        const revealed: string[] = [];
        const hits: string[] = [];
        // 「それと同じ数」：直前に選んだカードのうち、バトルゾーンを離れた数（破壊が置き換えられて残ったものは数えない）
        const count = e.countChosen ? (e.chosen ?? []).filter((x) => s.cards[x] && s.cards[x].zone !== 'battle').length : e.count;
        if (count <= 0) {
          this.log(`${this.name(source)}：表向きにするカードはない`, controller);
          return false;
        }
        const named = e.chosenName ? s.cards[source]?.chosenName : undefined;
        for (let i = deck.length - 1; i >= 0 && hits.length < count; i--) {
          revealed.push(deck[i]);
          if ((e.chosenName ? this.reg[s.cards[deck[i]].cardId]?.name === named : matchFilter(s, this.reg, deck[i], e.filter, source)) && (e.costPlusChosen === undefined || def(s, this.reg, deck[i]).cost === (s.lastChosen ?? []).reduce((a, x) => a + (s.cards[x] ? def(s, this.reg, x).cost : 0), 0) + e.costPlusChosen)) hits.push(deck[i]);
        }
        this.log(`山札の上から${revealed.length}枚を表向きにした：${revealed.map((x) => this.name(x)).join('、') || 'なし'}`, controller);
        if (e.allToHand) {
          for (const iid of revealed) this.moveCard(iid, 'hand');
          return false;
        }
        // 出た目当てのカードを墓地に置く（後の文の「その呪文」で指せる）
        if (e.to === 'graveyard') {
          for (const iid of hits) this.moveCard(iid, 'graveyard');
          if (e.restTo === 'shuffle') this.shuffle(controller);
          s.lastChosen = hits;
          return false;
        }
        // 「表向きにしたカードをすべてマナゾーンに置く」
        if (e.to === 'mana') {
          for (const iid of revealed) this.moveCard(iid, 'mana');
          return false;
        }
        const tasks: Task[] = [];
        for (const iid of hits) {
          // 「それをこのクリーチャーの下に置く」
          if (e.to === 'under') {
            if (this.deckToGrave(controller)) this.moveCard(iid, 'graveyard');
            else this.putUnder(iid, source, controller);
            continue;
          }
          if (e.mayPut) {
            tasks.push({ kind: 'confirmOptional', controller, source, effects: [{ type: 'move', target: { owner: 'self', zone: 'deck', count: 'all', iids: [iid] }, to: 'battle' }] });
            continue;
          }
          const t = e.to === 'battle' ? this.putIntoBattle(iid, controller) : undefined;
          if (t && e.spellAfterIfHit && matchFilter(s, this.reg, iid, e.spellAfterIfHit.filter, source)) {
            for (const q of s.queue) if (q.kind === 'spellToGrave' && q.iid === source) q.after = e.spellAfterIfHit.to;
          }
          if (t) tasks.push(t);
          else {
            this.moveCard(iid, 'hand');
            this.log(`${this.name(iid)} を手札に加えた`, controller);
          }
        }
        const rest = revealed.filter((x) => !hits.includes(x));
        if (e.restTo === 'shuffle') this.shuffle(controller);
        else if (e.restTo === 'battle') for (const iid of rest) { const t = this.putIntoBattle(iid, controller); if (t) tasks.push(t); }
        else for (const iid of rest) this.moveCard(iid, e.restTo === 'graveyard' ? 'graveyard' : 'deck', { toTop: false });
        if (rest.length && e.restTo !== 'shuffle') this.log(`残り${rest.length}枚を${e.restTo === 'graveyard' ? '墓地' : '山札の下'}へ`, controller);
        this.insertFront(...tasks);
        return false;
      }
      case 'revealPairByDiscard': {
        const discarded = s.lastChosen?.[0];
        const top = s.players[controller].zones.deck.slice(-2);
        if (!top.length) return false;
        const fits = !!discarded && top.length === 2 && top.every((x) => isCreatureType(def(s, this.reg, x).type)) && top.reduce((a, x) => a + def(s, this.reg, x).cost, 0) <= def(s, this.reg, discarded).cost;
        this.log(`${top.map((x) => this.name(x)).join('・')} を表向きにした`, controller);
        if (fits) this.insertFront(...this.effectTasks(controller, source, [{ type: 'move', target: { owner: 'self', zone: 'deck', count: 2, iids: top }, to: 'battle' }]));
        else for (const x of top) this.moveCard(x, 'hand');
        return false;
      }
      case 'returnThisSpell':
        if (s.cards[source]) {
          s.cards[source].returnSpell = true;
          s.cards[source].returnSpellToDeckTop = e.to === 'deckTop';
        }
        return false;
      case 'soulRelease': {
        const inst = s.cards[source];
        if (inst?.zone !== 'battle' || !inst.flipped) return false;
        const cands = battleCards(s, this.reg, controller).filter((x) => x !== source && matchFilter(s, this.reg, x, e.filter));
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: '龍魂解放：装備するクリーチャーを選んでください（選ばなければ裏返さない）', candidates: cands, min: 0, max: 1 };
          return true;
        }
        const host = r.selected?.[0];
        if (host) {
          inst.flipped = false;
          delete inst.third;
          inst.equippedTo = host;
          this.log(`${this.name(source)} を ${this.name(host)} に装備した`, controller);
        }
        return false;
      }
      case 'winIfLastUnder': {
        const last = s.lastChosen?.[0];
        if (last && s.cards[source]?.zone === 'battle' && !s.cards[source].under.length && def(s, this.reg, last).races.some((r) => r.includes(e.race))) {
          this.log(`${this.name(source)} の効果でゲームに勝利`, controller);
          this.gameOver(controller, `${this.name(source)} の効果`);
        }
        return false;
      }
      case 'extraTurnPerTop': {
        const top = s.players[controller].zones.deck.slice(-e.count);
        const hits = top.filter((x) => isCreatureType(def(s, this.reg, x).type) && def(s, this.reg, x).races.some((r) => r.includes(e.race))).length;
        this.log(`山札の上から ${top.map((x) => this.name(x)).join('・')} を表向きにした`, controller);
        if (hits) this.insertFront(...this.effectTasks(controller, source, Array.from({ length: hits }, (): EffectDef => ({ type: 'extraTurn' }))));
        return false;
      }
      case 'moveUnderMany': {
        const self = s.cards[source];
        const from = e.from === 'self' ? (self?.under ?? []) : s.players[controller].zones.graveyard.filter((x) => isCreatureType(def(s, this.reg, x).type));
        const hosts = battleCards(s, this.reg, controller).filter((x) => (e.from !== 'self' || x !== source) && matchFilter(s, this.reg, x, e.host, source));
        if (!e.picked) {
          if (!from.length || !hosts.length) return false;
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：下に置くカードを選んでください`, candidates: [...from], min: 0, max: from.length, reveal: true };
            return true;
          }
          const picked = (r.selected ?? []).filter((x) => from.includes(x));
          if (picked.length) this.insertFront(...this.effectTasks(controller, source, [{ ...e, picked }]));
          return false;
        }
        let host = hosts[0];
        if (hosts.length > 1) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：下に置く先を選んでください`, candidates: hosts, min: 1, max: 1 };
            return true;
          }
          host = r.selected?.[0] ?? host;
        }
        if (!host) return false;
        for (const x of e.picked) {
          if (e.from === 'graveyard') this.putUnder(x, host, controller);
          else if (self) {
            self.under = self.under.filter((u) => u !== x);
            s.cards[host].under.push(x);
          }
        }
        // 墓地からは、残りを別のクリーチャーの下にも置ける
        if (e.from === 'graveyard') this.insertFront(...this.effectTasks(controller, source, [{ type: 'moveUnderMany', from: e.from, host: e.host }]));
        return false;
      }
      case 'revealTopLure': {
        const iid = e.iid ?? this.topOfDeck(controller);
        if (!iid) return false;
        if (!e.iid) {
          this.shuffle(controller);
          const top = this.topOfDeck(controller)!;
          e.iid = top;
          s.cards[top].faceUp = true;
          this.log(`山札の上から ${this.name(top)} を表向きにした`, controller);
        }
        const card = e.iid!;
        const d = def(s, this.reg, card);
        if (!isCreatureType(d.type) || (d.power ?? 0) < e.minPower) {
          s.cards[card].faceUp = false;
          return false;
        }
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'confirm', player: controller, source, prompt: `${d.name} をタップして出しますか？` };
          return true;
        }
        if (!r.accept) {
          s.cards[card].faceUp = false;
          return false;
        }
        this.insertFront({ kind: 'enterBattle', player: controller, iid: card, tapped: true, grant: { keywords: { attackLure: true }, untilNextTurn: true, by: controller } });
        return false;
      }
      case 'markCreature':
        return this.withTargets(controller, source, e.target, '選ぶ', false, (iid) => {
          if (s.cards[iid]) (s.cards[iid].marks ??= {})[e.mark] = s.turn;
        });
      case 'swapShieldDeckTop': {
        const shields = s.players[controller].zones.shield;
        if (!e.iid) {
          if (!shields.length) return false;
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: '見るシールドを1つ選んでください', candidates: [...shields], min: 1, max: 1 };
            return true;
          }
          const iid = r.selected?.[0];
          if (iid && shields.includes(iid)) this.insertFront(...this.effectTasks(controller, source, [{ ...e, iid }]));
          return false;
        }
        const top = this.topOfDeck(controller);
        if (!top || !shields.includes(e.iid)) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'confirm', player: controller, source, prompt: `見たシールドは ${this.name(e.iid)} です。山札の上から1枚目と入れ替えますか？` };
          return true;
        }
        if (r.accept) {
          this.moveCard(top, 'shield');
          this.moveCard(e.iid, 'deck', { toTop: true });
          this.log('シールドと山札の上から1枚目を入れ替えた', controller);
        }
        return false;
      }
      case 'splitPiles': {
        const cards = e.cards ?? s.players[controller].zones.deck.slice(-e.count).reverse();
        if (!cards.length) return false;
        const names = (xs: string[]) => xs.map((x) => this.name(x)).join('、') || 'なし';
        const r = this.takeResponse();
        if (!e.pile) {
          if (!r) {
            this.log(`山札の上から${cards.length}枚を表向きにした：${names(cards)}`, controller);
            s.pending = { kind: 'selectCards', player: other(controller), source, prompt: '2つの束に分けます。一方の束にするカードを選んでください', candidates: cards, min: 0, max: cards.length, harmful: false };
            return true;
          }
          this.insertFront({ kind: 'effect', controller, source, effect: { ...e, cards, pile: (r.selected ?? []).filter((x) => cards.includes(x)) } });
          return false;
        }
        const piles = [e.pile, cards.filter((x) => !e.pile!.includes(x))];
        if (!r) {
          s.pending = { kind: 'chooseMode', player: controller, source, prompt: '手札に加える束を選んでください（もう一方は墓地に置く）', options: piles.map(names) };
          return true;
        }
        const k = Number(r.selected?.[0]) === 1 ? 1 : 0;
        for (const x of piles[k]) this.moveCard(x, 'hand');
        for (const x of piles[1 - k]) this.moveCard(x, 'graveyard');
        return false;
      }
      case 'raceTopThree': {
        const deck = s.players[controller].zones[e.graveToHand ? 'graveyard' : 'deck'];
        const creatures = deck.filter((x) => isCreatureType(def(s, this.reg, x).type));
        if (!e.race) {
          const races = [...new Set(creatures.flatMap((x) => def(s, this.reg, x).races))].sort();
          if (!races.length) return false;
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'chooseMode', player: controller, source, prompt: '種族を選んでください', options: races };
            return true;
          }
          const race = races[Number(r.selected?.[0])];
          if (race) this.insertFront(...this.effectTasks(controller, source, [{ ...e, race }]));
          return false;
        }
        const cands = creatures.filter((x) => def(s, this.reg, x).races.includes(e.race!));
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: e.graveToHand ? `手札に戻すクリーチャーを${e.count}体まで選んでください` : `名前の違うクリーチャーを${e.count}体まで選んでください（後に選んだものが上）`, candidates: cands, min: 0, max: Math.min(e.count, cands.length) };
          return true;
        }
        if (e.graveToHand) {
          for (const x of (r.selected ?? []).filter((y) => cands.includes(y)).slice(0, e.count)) this.moveCard(x, 'hand');
          return false;
        }
        const picked = (r.selected ?? []).filter((x, i, a) => cands.includes(x) && a.findIndex((y) => this.name(y) === this.name(x)) === i).slice(0, e.count);
        this.shuffle(controller);
        for (const x of picked) this.moveCard(x, 'deck', { toTop: true });
        return false;
      }
      case 'tuckUnder': {
        const hosts = e.host === 'event' ? (e.iid && s.cards[e.iid]?.zone === 'battle' ? [e.iid] : []) : battleCards(s, this.reg, controller).filter((x) => def(s, this.reg, x).type === 'evolution');
        if (e.self) {
          if (hosts.length && s.cards[source]?.zone === e.from) this.putUnder(source, hosts[0], controller);
          return false;
        }
        const cands = s.players[controller].zones[e.from].filter((x) => isCreatureType(def(s, this.reg, x).type));
        if (!hosts.length || !cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: '下に置くクリーチャーを選んでください（進化クリーチャーが複数いる時は、先頭の1体の下）', candidates: cands, min: 0, max: 1 };
          return true;
        }
        const pick = r.selected?.[0];
        if (pick) this.putUnder(pick, hosts[0], controller);
        return false;
      }
      case 'flipAll': {
        for (const iid of battleCards(s, this.reg, controller)) {
          const d = def(s, this.reg, iid);
          if (!d.psychic || s.cards[iid].flipped || !matchFilter(s, this.reg, iid, e.filter)) continue;
          s.cards[iid].flipped = true;
          this.log(`${d.name} を裏返した：${this.name(iid)}`, controller);
          if (d.typeLabel?.includes('サイキック')) (s.usedThisTurn ??= []).push(`awake:${iid}`);
          this.triggerFrom(iid, 'onAwaken');
        }
        return false;
      }
      case 'flipChosenPsychic': {
        const cands = [...battleCards(s, this.reg, controller), ...battleCards(s, this.reg, other(controller))].filter((x) => this.reg[s.cards[x].cardId].psychic && !s.cards[x].links?.length);
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: '裏返すサイキック・クリーチャーを選んでください', candidates: cands, min: 0, max: 1 };
          return true;
        }
        const pick = r.selected?.[0];
        if (pick) {
          s.cards[pick].flipped = !s.cards[pick].flipped;
          this.log(`${this.name(pick)} に裏返した`, controller);
        }
        return false;
      }
      case 'lockCostOfChosen': {
        const x = s.lastChosen?.[0];
        if (!x) return false;
        const cost = def(s, this.reg, x).cost;
        if (e.attackBlock) {
          this.insertFront(...this.effectTasks(controller, source, [{ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { cannotAttack: true, cannotBlock: true }, appliesTo: { owner: 'opponent', filter: { cardType: 'creature', minCost: cost, maxCost: cost } } }, untilNextTurn: true }]));
          return false;
        }
        this.insertFront(...this.effectTasks(controller, source, [{ type: 'turnStatic', static: { type: 'cannotEnter', who: 'opponent', filter: { cardType: 'creature', minCost: cost, maxCost: cost } }, untilNextTurn: true }]));
        return false;
      }
      case 'hyperPerChosenCost': {
        const costs = (s.lastChosen ?? []).map((x) => def(s, this.reg, x).cost);
        this.insertFront(...this.effectTasks(controller, source, costs.map((c): EffectDef => ({ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, upTo: true, filter: { typeLabelIncludes: 'サイキック', cardType: 'creature', maxCost: c } }, to: 'battle' }))));
        return false;
      }
      case 'equipChosenWeapon': {
        if (e.all) {
          if (s.cards[source]?.zone === 'battle') for (const w of battleAndFields(s, this.reg, controller)) if (def(s, this.reg, w).typeLabel?.includes('ウエポン') && !s.cards[w].equippedTo) s.cards[w].equippedTo = source;
          return false;
        }
        const weapon = (s.lastChosen ?? []).find((x) => s.cards[x]?.zone === 'battle' && def(s, this.reg, x).typeLabel?.includes('ウエポン'));
        if (!weapon) return false;
        let host = s.cards[source]?.zone === 'battle' && isCreatureType(def(s, this.reg, source).type) ? source : undefined;
        if (host && keywords(s, this.reg, host).noSameNameWeapon && battleAndFields(s, this.reg, controller).some((x) => x !== weapon && s.cards[x].equippedTo === host && this.name(x) === this.name(weapon))) host = undefined;
        if (e.to === 'choose') {
          const cands = battleCards(s, this.reg, controller).filter((x) => x !== weapon);
          if (!cands.length) return false;
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: 'ウエポンを装備するクリーチャーを選んでください', candidates: cands, min: 1, max: 1 };
            return true;
          }
          host = r.selected?.[0];
        }
        if (host) {
          s.cards[weapon].equippedTo = host;
          this.log(`${this.name(weapon)} を ${this.name(host)} に装備した`, controller);
        }
        return false;
      }
      case 'attachGear': {
        // クロス先を1つずつ選ぶ（選んだクロスギアの残りは iids）
        if (e.iids) {
          const [gear, ...rest] = e.iids.filter((g) => s.cards[g]?.zone === 'battle');
          if (!gear) return false;
          const hosts = battleCards(s, this.reg, controller);
          if (!hosts.length) return false;
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(gear)} をクロスするクリーチャーを選んでください`, candidates: hosts, min: 1, max: 1, harmful: false };
            return true;
          }
          const host = r.selected?.[0];
          if (host && hosts.includes(host)) this.crossGear(gear, host, controller);
          if (rest.length) this.insertFront(...this.effectTasks(controller, source, [{ ...e, iids: rest }]));
          return false;
        }
        const picked: string[] = [];
        const waiting = this.withTargets(controller, source, e.target, 'クロスする', false, (iid) => {
          if (s.cards[iid]?.zone === 'battle' && (isCrossGear(this.reg[s.cards[iid].cardId]) || /ウエポン/.test(def(s, this.reg, iid).typeLabel ?? ''))) picked.push(iid);
        });
        if (waiting) return true;
        if (e.to === 'self') {
          if (s.cards[source]?.zone !== 'battle') return false;
          for (const g of picked) this.crossGear(g, source, controller);
          return false;
        }
        if (picked.length) this.insertFront(...this.effectTasks(controller, source, [{ ...e, iids: picked }]));
        return false;
      }
      case 'buzzRenda': {
        const inst = s.cards[source];
        // 追加の支払いは、コストを支払って出た時だけ（コストを支払わずに出た時は [OL] 能力を1回だけ使う）
        const paid = !!inst && !inst.enteredFree && (inst.zone === 'hand' ? def(s, this.reg, source).type === 'spell' : inst.zone === 'battle' && inst.enteredTurn === s.turn);
        const untapped = s.players[controller].zones.mana.filter((m) => !s.cards[m].tapped);
        const max = paid ? Math.min(20, Math.floor(untapped.length / e.cost)) : 0;
        let extra = 0;
        if (max > 0) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = {
              kind: 'chooseMode',
              player: controller,
              source,
              prompt: `${this.name(source)}：バズレンダ。追加で[${e.cost}]を何回支払いますか？（アンタップしているマナ${untapped.length}枚）`,
              options: Array.from({ length: max + 1 }, (_, i) => (i === 0 ? '追加で支払わない' : `${i}回（マナを${i * e.cost}枚タップ）→ 能力を${i + 1}回使う`)),
            };
            return true;
          }
          extra = Math.max(0, Math.min(max, Number(r.selected?.[0] ?? 0)));
          for (const m of untapped.slice(0, extra * e.cost)) s.cards[m].tapped = true;
          if (extra) this.log(`${this.name(source)}：バズレンダで追加で[${e.cost}]を${extra}回支払った`, controller);
        }
        this.log(`${this.name(source)}：[OL]能力を${extra + 1}回使う`, controller);
        if (inst) {
          // 「[OL]能力を使った時、それがこのターン中N回目なら」：このターンの何回目から何回目までを使ったか
          const used = inst.olUses?.turn === s.turn ? inst.olUses.after : 0;
          inst.olUses = { turn: s.turn, before: used, after: used + extra + 1 };
          this.triggerFrom(source, 'onBuzzRenda');
        }
        const all: EffectDef[] = [];
        for (let i = 0; i <= extra; i++) all.push(...e.effects);
        const olKey = `ol:${controller}`;
        if (!(s.usedThisTurn ??= []).includes(olKey)) {
          s.usedThisTurn.push(olKey);
          for (const a of activeStatics(s, this.reg)) if (a.static.type === 'repeatFirstOl' && a.controller === controller) all.push({ type: 'optional', effects: [{ type: 'countOlUse' }, ...e.effects] });
        }
        this.insertFront(...this.effectTasks(controller, source, all));
        return false;
      }
      case 'upToTimes': {
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'confirm', player: controller, source, prompt: `${this.name(source)} の能力を使いますか？（あと${e.times}回まで）` };
          return true;
        }
        if (!r.accept) return false;
        this.insertFront(...this.effectTasks(controller, source, [...e.effects, ...(e.times > 1 ? [{ ...e, times: e.times - 1 }] : [])]));
        return false;
      }
      case 'magibomber': {
        const max = e.count ?? 1;
        const tops = max > 1 ? s.players[controller].zones.deck.slice(-max).reverse() : [this.topOfDeck(controller)].filter((x): x is string => !!x);
        const fits = (iid: string) => {
          const d = def(s, this.reg, iid);
          return isCreatureType(d.type) && d.type !== 'evolution' && d.cost <= e.maxCost;
        };
        const cands = [...handCards(s, controller).filter(fits), ...tops.filter(fits)];
        if (!cands.length) {
          this.log(`${this.name(source)} のマジボンバー：出せるクリーチャーがありません`, controller);
          return false;
        }
        const r = this.takeResponse();
        if (!r) {
          s.pending = {
            kind: 'selectCards',
            player: controller,
            source,
            prompt: `${this.name(source)} のマジボンバー：山札の上は ${tops.map((x) => this.name(x)).join('・') || 'なし'}。コスト${e.maxCost}以下のクリーチャーを${max}体まで出してもよい`,
            candidates: cands,
            min: 0,
            max,
            reveal: true,
          };
          return true;
        }
        const picked = (r.selected ?? []).filter((x) => cands.includes(x)).slice(0, max);
        this.insertFront(...picked.map((x) => this.putIntoBattle(x, controller)).filter((t): t is Task => !!t));
        for (const a of activeStatics(s, this.reg)) {
          if (a.static.type !== 'magibomberFight' || a.controller !== controller) continue;
          for (const x of picked) this.addTrigger(controller, a.source, this.effectTasks(controller, a.source, [{ type: 'magiFight', iid: x }]));
        }
        return false;
      }
      case 'attachSelfToAttacker': {
        const host = s.combat?.attacker;
        if (host && s.cards[host]?.zone === 'battle' && s.cards[source]?.zone === 'hand') this.insertFront({ kind: 'enterBattle', player: controller, iid: source, equipTo: host });
        return false;
      }
      case 'lookAttachAura': {
        const deck = s.players[controller].zones.deck;
        const top = deck.slice(-e.count).reverse();
        const hosts = battleCards(s, this.reg, controller).filter((h) => isGrCard(this.reg[s.cards[h].cardId]) && !Object.values(s.cards).some((x) => x.zone === 'battle' && x.equippedTo === h && isAura(this.reg[x.cardId])));
        const bottom = (keep?: string) => { for (const x of top) if (x !== keep) this.moveCard(x, 'deck', { toTop: false }); };
        const auras = top.filter((x) => isAura(this.reg[s.cards[x].cardId]));
        let aura = e.aura;
        if (!aura) {
          if (!auras.length || !hosts.length) {
            this.log(`${this.name(source)}：付けられるオーラがないので、${top.length}枚を山札の下に置く`, controller);
            bottom();
            return false;
          }
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：山札の上は ${top.map((x) => this.name(x)).join('・')}。付けるオーラを1枚選んでもよい`, candidates: auras, min: 0, max: 1, harmful: false, reveal: true };
            return true;
          }
          aura = r.selected?.[0];
          if (!aura || !auras.includes(aura)) {
            bottom();
            return false;
          }
          this.insertFront(...this.effectTasks(controller, source, [{ ...e, aura }]));
          return false;
        }
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(aura)} を付けるGRクリーチャーを選んでください`, candidates: hosts, min: 1, max: 1, harmful: false };
          return true;
        }
        const host = r.selected?.[0];
        bottom(aura);
        if (host && hosts.includes(host)) this.insertFront({ kind: 'enterBattle', player: controller, iid: aura, equipTo: host });
        return false;
      }
      case 'grPerOtherAura': {
        const host = s.cards[source]?.equippedTo;
        if (!host || s.cards[host]?.zone !== 'battle') return false;
        const auras = s.players[s.cards[host].owner].zones.battle.filter((x) => x !== source && s.cards[x].equippedTo === host && isAura(this.reg[s.cards[x].cardId]));
        const grs = s.players[controller].zones.grZone.slice(-auras.length).reverse();
        if (!auras.length || !grs.length) return false;
        this.insertFront(...grs.flatMap((gr, i): Task[] => [{ kind: 'enterBattle', player: controller, iid: gr, summoned: true }, ...this.effectTasks(controller, source, [{ type: 'moveAura', aura: auras[i], host: gr }])]));
        return false;
      }
      case 'moveAura':
        const host = e.host === 'self' ? source : e.host;
        if (s.cards[e.aura]?.zone === 'battle' && s.cards[host]?.zone === 'battle') {
          s.cards[e.aura].equippedTo = host;
          this.log(`${this.name(e.aura)} を ${this.name(host)} に付けた`, controller);
        }
        return false;
      case 'grPerExcess': {
        const n = battleCards(s, this.reg, opp).length - battleCards(s, this.reg, controller).length;
        if (n > 0) this.insertFront(...this.effectTasks(controller, source, [{ type: 'grSummon', count: n }]));
        return false;
      }
      case 'recastSelf': {
        const i = s.queue.findIndex((t) => t.kind === 'spellToGrave' && t.iid === source);
        const t = s.queue[i];
        if (e.discard) {
          const { count, filter } = e.discard;
          const hand: TargetSpec = { owner: 'self', zone: 'hand', count, filter: { ...filter, excludeSelf: true } };
          if (t?.kind === 'spellToGrave' && (t.from ?? 'hand') === 'hand' && s.players[controller].zones.hand.filter((x) => x !== source && matchFilter(s, this.reg, x, filter)).length >= count)
            this.insertFront(...this.effectTasks(controller, source, [{ type: 'optional', effects: [{ type: 'move', target: hand, to: 'graveyard' }, { type: 'recastSelf' }] }]));
          return false;
        }
        if (t?.kind === 'spellToGrave' && (t.from ?? 'hand') === 'hand') s.queue.splice(i + 1, 0, ...this.effectTasks(controller, source, [{ type: 'playFree', target: { owner: 'self', zone: 'graveyard', count: 'all', iids: [source] }, as: 'spell' }]));
        return false;
      }
      case 'kirikoSpells': {
        let found = e.found;
        if (!found) {
          const deck = s.players[controller].zones.deck;
          const shown: string[] = [];
          found = [];
          for (let i = deck.length - 1; i >= 0 && found.length < e.count; i--) {
            const x = deck[i];
            shown.push(x);
            const d = def(s, this.reg, x);
            if (d.type === 'spell' || d.twin) found.push(x);
          }
          this.log(`山札の上から表向きにした：${shown.map((x) => this.name(x)).join('、')}`, controller);
          // 唱える呪文は、解決するまで別の場所に置く（残りの山札を混ぜる間に引かれないように）
          for (const x of found) {
            this.moveCard(x, 'abyss');
          }
          found = found.filter((x) => s.cards[x].zone === 'abyss');
          this.shuffle(controller);
        }
        const left = found.filter((x) => s.cards[x]?.zone === 'abyss');
        if (!left.length) return false;
        let next = left[0];
        if (left.length > 1) {
          const r = this.takeResponse();
          if (!r) {
            e.found = left;
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：次に唱える呪文を選んでください`, candidates: left, min: 1, max: 1, harmful: false, reveal: true };
            return true;
          }
          if (r.selected?.[0] && left.includes(r.selected[0])) next = r.selected[0];
        }
        this.insertFront(
          ...this.effectTasks(controller, source, [
            { type: 'playFree', target: { owner: 'self', zone: 'abyss', count: 'all', iids: [next] }, as: 'spell' },
            { type: 'kirikoSpells', count: e.count, found: left.filter((x) => x !== next) },
          ]),
        );
        return false;
      }
      case 'jojoMax': {
        const n = battleCards(s, this.reg, controller).length;
        return this.withTargets(controller, source, { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, '追加でブレイクする', false, (iid) => {
          const c = s.cards[iid];
          c.keywordsTurn = { ...c.keywordsTurn, extraBreak: (c.keywordsTurn?.extraBreak ?? 0) + n, attackSilence: true };
          this.log(`${this.name(iid)}：このターン、シールドを追加で${n}つブレイクし、攻撃中は相手が呪文を唱えられない`, controller);
        });
      }
      case 'magiFight': {
        if (s.cards[e.iid]?.zone !== 'battle') return false;
        return this.withTargets(controller, source, { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } }, 'バトルさせる', true, (foe) => {
          this.insertFront({ kind: 'battle', attacker: e.iid, defender: foe });
        });
      }
      // ── officialLastD の効果 ──
      case 'setFoePower': {
        for (const x of [...battleCards(s, this.reg, other(controller))]) if (matchFilter(s, this.reg, x, e.filter, source)) s.cards[x].powerModTurn += e.value - power(s, this.reg, x);
        return false;
      }
      case 'downByChosenCards': {
        const n = (s.lastChosen ?? []).filter((x) => s.cards[x]?.zone === 'battle').reduce((a, x) => a + 1 + s.cards[x].under.length, 0);
        if (n) this.insertFront(...this.effectTasks(controller, source, [{ type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 1 }, amount: -e.amount * n }]));
        return false;
      }
      case 'downByHostAuras': {
        const host = s.cards[source]?.equippedTo;
        const n = host ? [0, 1].flatMap((p) => s.players[p as PlayerId].zones.battle).filter((x) => s.cards[x].equippedTo === host && isAura(this.reg[s.cards[x].cardId])).length : 0;
        if (n) this.insertFront(...this.effectTasks(controller, source, [{ type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 1 }, amount: -e.amount * n }]));
        return false;
      }
      case 'breakAllButOne': {
        const side = e.side === 'self' ? controller : other(controller);
        const shields = s.players[side].zones.shield;
        if (!shields.length) return false;
        const r = this.takeResponse();
        if (!r && shields.length > 1) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${side === controller ? '自分' : '相手'}の残すシールドを1枚選んでください`, candidates: [...shields], min: 1, max: 1, harmful: false };
          return true;
        }
        const keep = r?.selected?.[0] ?? shields[0];
        const rest = shields.filter((x) => x !== keep);
        if (rest.length) this.insertFront({ kind: 'breakShields', breaker: controller, source, defender: side, count: rest.length, chosen: rest });
        return false;
      }
      case 'destroyBelowEvent': {
        const ev = s.combat?.attacker;
        if (!ev || s.cards[ev]?.zone !== 'battle') return false;
        const limit = power(s, this.reg, ev);
        const cands = battleCards(s, this.reg, other(controller)).filter((x) => power(s, this.reg, x) < limit);
        if (cands.length) this.insertFront(...this.effectTasks(controller, source, [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, iids: cands } }]));
        return false;
      }
      case 'showOneFoeChooses': {
        const top = s.players[controller].zones.deck.slice(-3).reverse();
        if (!top.length) return false;
        const r = this.takeResponse();
        if (!e.shown) {
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: '相手に見せるカードを1枚選んでください', candidates: top, min: 1, max: 1, harmful: false };
            return true;
          }
          this.log(`${this.name(r.selected?.[0] ?? top[0])} を見せた`, controller);
          this.insertFront(...this.effectTasks(controller, source, [{ type: 'showOneFoeChooses', shown: r.selected?.[0] ?? top[0] }]));
          return false;
        }
        if (!r) {
          s.pending = { kind: 'chooseMode', player: other(controller), source, prompt: `${this.name(e.shown)} を見せられました。相手の手札に加えるほうを選んでください`, options: ['見せた1枚', '見せなかった2枚'] };
          return true;
        }
        const shownSide = Number(r.selected?.[0] ?? 0) === 0;
        for (const x of top) this.moveCard(x, (x === e.shown) === shownSide ? 'hand' : 'graveyard');
        return false;
      }
      case 'sameCostBottom': {
        const top = s.players[controller].zones.deck.slice(-2).reverse();
        if (!top.length) return false;
        this.log(`表向きにした：${top.map((x) => this.name(x)).join('、')}`, controller);
        const costs = new Set(top.map((x) => def(s, this.reg, x).cost));
        const foe = other(controller);
        const hit = battleCards(s, this.reg, foe).filter((x) => costs.has(def(s, this.reg, x).cost));
        this.insertFront(
          ...hit.map((x): Task => ({ kind: 'leave', iid: x, to: 'deck', cause: 'effect', toTop: false })),
          ...this.effectTasks(controller, source, [{ type: 'move', target: { owner: 'self', zone: 'deck', count: 'all', iids: top }, to: 'deckBottom' }]),
        );
        return false;
      }
      case 'jokersSlot': {
        const top = s.players[controller].zones.deck.slice(-3).reverse();
        if (!top.length) return false;
        this.log(`表向きにした：${top.map((x) => this.name(x)).join('、')}`, controller);
        const bottom = (ids: string[]): EffectDef => ({ type: 'move', target: { owner: 'self', zone: 'deck', count: 'all', iids: ids }, to: 'deckBottom' });
        const creatures = top.filter((x) => isCreatureType(def(s, this.reg, x).type));
        const jokers = top.length === 3 && top.every((x) => def(s, this.reg, x).races.some((r) => r.includes('ジョーカーズ')));
        if (!jokers || !creatures.length) {
          this.insertFront(...this.effectTasks(controller, source, [bottom(top)]));
          return false;
        }
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: 'バトルゾーンに出すクリーチャーを1体まで選んでください', candidates: creatures, min: 0, max: 1, harmful: false };
          return true;
        }
        const put = r.selected?.[0];
        if (!put) {
          this.insertFront(...this.effectTasks(controller, source, [bottom(top)]));
          return false;
        }
        const same = top.filter((x) => x !== put && def(s, this.reg, x).cost === def(s, this.reg, put).cost);
        const rest = top.filter((x) => x !== put && !same.includes(x));
        this.insertFront(
          { kind: 'enterBattle', player: controller, iid: put },
          ...this.effectTasks(controller, source, [
            ...(same.length ? [{ type: 'optional', effects: [{ type: 'move', target: { owner: 'self', zone: 'deck', count: 'all', iids: same }, to: 'hand' }] } as EffectDef] : []),
            ...(same.length + rest.length ? [bottom([...same, ...rest])] : []),
          ]),
        );
        return false;
      }
      case 'randomHandSwap': {
        const hand = handCards(s, controller);
        if (!hand.length) return false;
        const pick = hand[Math.floor(this.random() * hand.length)];
        const d = def(s, this.reg, pick);
        this.log(`相手が選んで見せたカード：${d.name}`, controller);
        if (d.type !== 'creature') return false;
        const own = battleCards(s, this.reg, controller);
        if (!own.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `手札に戻すクリーチャーを選んでください（戻すと ${d.name} を出す）`, candidates: own, min: 0, max: 1, harmful: false };
          return true;
        }
        const back = r.selected?.[0];
        if (back) this.insertFront({ kind: 'leave', iid: back, to: 'hand', cause: 'effect' }, { kind: 'enterBattle', player: controller, iid: pick });
        return false;
      }
      case 'jankenStreak': {
        const wins = e.wins ?? 0;
        // shortcut: 100勝で打ち切る（無限に続かないように）
        const done: EffectDef[] = wins < 5 ? [] : [
          { type: 'move', target: { owner: 'self', zone: 'deck', count: 99, upTo: true, filter: { cardType: 'creature' } }, to: 'battle' },
          { type: 'move', target: { owner: 'self', zone: 'deck', count: 99, upTo: true }, to: 'hand' },
          { type: 'shuffleDeck' },
        ];
        if (wins >= 100) this.insertFront(...this.effectTasks(controller, source, done));
        else this.insertFront(...this.effectTasks(controller, source, [{ type: 'janken', win: [{ type: 'jankenStreak', wins: wins + 1 }], lose: done }]));
        return false;
      }
      case 'extraBreakPerChosen': {
        const n = (s.lastChosen ?? []).length;
        const inst = s.cards[source];
        if (n && inst?.zone === 'battle') inst.keywordsLasting = { ...inst.keywordsLasting, extraBreak: (inst.keywordsLasting?.extraBreak ?? 0) + n };
        return false;
      }
      case 'attackToll': {
        const attacker = s.combat?.attacker;
        if (!attacker) return false;
        const foe = s.cards[attacker].owner;
        const mana = s.players[foe].zones.mana;
        const n = 5 - new Set(mana.flatMap((m) => def(s, this.reg, m).civilizations.filter((c) => c !== 'zero'))).size;
        if (n <= 0) return false;
        const untapped = mana.filter((m) => !s.cards[m].tapped);
        const r = this.takeResponse();
        if (!r && untapped.length >= n) {
          s.pending = { kind: 'selectCards', player: foe, source, prompt: `攻撃するにはマナを${n}枚タップしてください（選ばなければ攻撃は中止）`, candidates: untapped, min: 0, max: n, harmful: true };
          return true;
        }
        if (r?.selected?.length === n) for (const m of r.selected) s.cards[m].tapped = true;
        else this.insertFront(...this.effectTasks(controller, source, [{ type: 'cancelAttack' }]));
        return false;
      }
      case 'repeatSpell': {
        const spell = e.target.iids?.[0];
        if (!spell) return false;
        const effects = (def(s, this.reg, spell).abilities ?? []).filter((a) => a.when === 'onCast').flatMap((a) => a.effects);
        this.insertFront(...this.effectTasks(controller, spell, effects));
        return false;
      }
      case 'auraFromGraveToHost': {
        const holder = s.cards[source];
        const host = holder?.equippedTo ?? source;
        const iids = s.players[controller].zones.graveyard.filter((x) => isAura(this.reg[s.cards[x].cardId]) && def(s, this.reg, x).cost <= e.maxCost);
        if (!iids.length || s.cards[host]?.zone !== 'battle') return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(host)} に付けるオーラを墓地から選んでください`, candidates: iids, min: 1, max: 1, harmful: false };
          return true;
        }
        const aura = r.selected?.[0];
        if (aura) this.insertFront({ kind: 'enterBattle', player: controller, iid: aura, equipTo: host });
        return false;
      }
      case 'eventUnderNeo': {
        const card = e.target.iids?.[0];
        const hosts = battleCards(s, this.reg, controller).filter((x) => matchFilter(s, this.reg, x, { neo: true }));
        if (!card || s.cards[card]?.zone !== 'graveyard' || !hosts.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(card)} を下に置くNEOクリーチャーを選んでください`, candidates: hosts, min: 0, max: 1, harmful: false };
          return true;
        }
        if (r.selected?.[0]) this.putUnder(card, r.selected[0], controller);
        return false;
      }
      case 'castSameNameFromDeck': {
        const spell = e.target.iids?.[0];
        if (!spell) return false;
        const name = def(s, this.reg, spell).name;
        const iids = s.players[controller].zones.deck.filter((x) => def(s, this.reg, x).name === name);
        const r = this.takeResponse();
        if (!r && iids.length) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `山札から唱える《${name}》を選んでください`, candidates: iids, min: 0, max: 1, harmful: false };
          return true;
        }
        const pick = r?.selected?.[0];
        this.insertFront(...this.effectTasks(controller, source, [{ type: 'shuffleDeck' }, ...(pick ? [{ type: 'playFree', target: { owner: 'self', zone: 'deck', count: 'all', iids: [pick] } } as EffectDef] : [])]));
        return false;
      }
      case 'spellRevealDuel': {
        const [a, b] = [controller, other(controller)].map((p) => ({ p, x: this.topOfDeck(p) }));
        for (const t of [a, b]) if (t.x) this.log(`${s.players[t.p].name}の表向き：${this.name(t.x)}`, controller);
        if (!a.x || !b.x) return false;
        const [da, db] = [def(s, this.reg, a.x), def(s, this.reg, b.x)];
        const spells = da.type === 'spell' && db.type === 'spell';
        const creatures = isCreatureType(da.type) && isCreatureType(db.type);
        const diff = spells ? da.cost - db.cost : creatures ? (da.power ?? 0) - (db.power ?? 0) : 0;
        if (!diff) return false;
        const w = diff > 0 ? a : b;
        this.insertFront({ kind: 'confirmOptional', controller: w.p, source, effects: [{ type: 'playFree', target: { owner: 'self', zone: 'deck', count: 'all', iids: [w.x!] } }] });
        return false;
      }
      case 'stripExLifeBattle': {
        const cands = battleCards(s, this.reg, other(controller)).filter((x) => def(s, this.reg, x).races.includes('ディスペクター'));
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: 'ディスペクターを1体まで選んでください', candidates: cands, min: 0, max: 1, harmful: true };
          return true;
        }
        const foe = r.selected?.[0];
        if (!foe) return false;
        const inst = s.cards[foe];
        const shields = [...(inst.exLifeShield ? [inst.exLifeShield] : []), ...(inst.exLifeShields ?? [])];
        delete inst.exLifeShield;
        delete inst.exLifeShields;
        for (const x of shields) if (s.cards[x]?.zone === 'shield') this.moveCard(x, 'graveyard');
        this.insertFront(...this.effectTasks(controller, source, [{ type: 'fight', target: { owner: 'opponent', zone: 'battle', count: 'all', iids: [foe] } }]));
        return false;
      }
      case 'returnLeftThisTurn': {
        const left = new Set((s.usedThisTurn ?? []).filter((k) => k.startsWith('leftBattle:')).map((k) => k.slice('leftBattle:'.length)));
        const cands = [...left].filter((x) => s.cards[x]?.owner === controller && (s.cards[x].zone === 'graveyard' || s.cards[x].zone === 'mana'));
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: '手札に戻すカードを選んでください', candidates: cands, min: 0, max: cands.length, harmful: false };
          return true;
        }
        for (const x of r.selected ?? []) this.moveCard(x, 'hand');
        return false;
      }
      // ── officialLastE ──
      case 'forceUntap':
        if (s.cards[e.iid]?.zone === 'battle') this.untapCreature(e.iid, true);
        return false;
      case 'crossFromMana':
        if (s.cards[source]?.zone !== 'mana' || s.cards[e.host]?.zone !== 'battle') return false;
        this.moveCard(source, 'battle');
        this.crossGear(source, e.host, controller);
        return false;
      case 'underNeoSelf': {
        if (s.cards[source]?.zone !== 'graveyard') return false;
        const hosts = battleCards(s, this.reg, controller).filter((x) => def(s, this.reg, x).typeLabel?.includes('NEO'));
        if (!hosts.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：下に置くNEOクリーチャーを選んでください（置かなければ墓地）`, candidates: hosts, min: 0, max: 1 };
          return true;
        }
        const host = r.selected?.[0];
        if (host && hosts.includes(host)) this.putUnder(source, host, controller);
        return false;
      }
      case 'returnSelfOnWin': {
        const c = s.cards[s.lastChosen?.[0] ?? ''];
        if (c) c.returnOnWin = [...(c.returnOnWin ?? []).filter((x) => x.turn === s.turn), { iid: source, turn: s.turn }];
        return false;
      }
      case 'bottomIfNamed': {
        const bottom = s.players[controller].zones.deck[0];
        if (!bottom) return false;
        const hit = def(s, this.reg, bottom).name === s.cards[source]?.chosenName;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `山札の一番下は《${this.name(bottom)}》${hit ? '（当たり）' : '（はずれ）'}`, candidates: [bottom], min: 0, max: 1 };
          return true;
        }
        if (!hit) return false;
        this.log(`山札の一番下は《${this.name(bottom)}》。手札に加える`, controller);
        this.moveCard(bottom, 'hand');
        this.shuffle(controller);
        this.insertFront(...this.effectTasks(controller, source, [{ type: 'optional', effects: [{ type: 'flipSelf', to: 'back' }] }]));
        return false;
      }
      case 'summonFromTopThenDie': {
        const top = s.players[controller].zones.deck.slice(-e.count).reverse();
        if (!top.length) return false;
        const cands = top.filter((x) => matchFilter(s, this.reg, x, e.filter, source));
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `山札の上：${top.map((x) => this.name(x)).join('、')}。召喚するカードを選んでください`, candidates: cands, min: 0, max: 1 };
          return true;
        }
        const pick = r.selected?.find((x) => cands.includes(x));
        const rest = top.filter((x) => x !== pick);
        // shortcut: 残りを下に置く順は見えた順。順番を選ぶ画面が要るならここに足す
        this.insertFront(
          ...(rest.length ? this.effectTasks(controller, source, [{ type: 'move', target: { owner: 'self', zone: 'deck', count: 'all', iids: rest }, to: 'deckBottom' }]) : []),
          ...(pick ? this.effectTasks(controller, source, [{ type: 'playRevealed', iid: pick, as: 'creature' }]) : []),
          ...this.effectTasks(controller, source, [
            { type: 'fightPair', target: { owner: 'any', zone: 'battle', count: 2 }, eachSide: true, ownFilter: { race: 'ゼニス' } },
            ...(pick ? [{ type: 'destroy' as const, target: { owner: 'self' as const, zone: 'battle' as const, count: 'all' as const, iids: [pick] } }] : []),
          ]),
        );
        return false;
      }
      case 'gearPerDragon': {
        const done = e.done ?? [];
        const dragon = battleCards(s, this.reg, controller).find((x) => !done.includes(x) && def(s, this.reg, x).races.some((r) => r.includes('ドラゴン')));
        const gears = s.players[controller].zones.deck.filter((x) => {
          const gd = def(s, this.reg, x);
          return isCrossGear(gd) && gd.cost <= 3 && !gd.typeLabel?.includes('進化');
        });
        if (!dragon || !gears.length) {
          this.shuffle(controller);
          return false;
        }
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(dragon)} にクロスするクロスギアを選んでください`, candidates: gears, min: 0, max: 1 };
          return true;
        }
        const gear = r.selected?.find((x) => gears.includes(x));
        this.insertFront(...this.effectTasks(controller, source, [{ type: 'gearPerDragon', done: [...done, dragon] }]));
        if (gear) {
          this.moveCard(gear, 'battle');
          this.crossGear(gear, dragon, controller);
        }
        return false;
      }
      case 'peekShieldPair': {
        const picks = e.picks ?? [];
        const sides = [controller, other(controller)].filter((p) => s.players[p].zones.shield.length);
        if (picks.length < sides.length) {
          const p = sides[picks.length];
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${s.players[p].name} のシールドを1つ選んで見る`, candidates: [...s.players[p].zones.shield], min: 1, max: 1 };
            return true;
          }
          this.insertFront(...this.effectTasks(controller, source, [{ type: 'peekShieldPair', picks: [...picks, r.selected?.[0] ?? s.players[p].zones.shield[0]] }]));
          return false;
        }
        if (!picks.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `見たシールド：${picks.map((x) => `${s.players[s.cards[x].owner].name}の《${this.name(x)}》`).join('、')}。山札の下に置くなら選んでください`, candidates: picks, min: 0, max: 1 };
          return true;
        }
        const x = r.selected?.find((y) => picks.includes(y));
        if (!x) return false;
        const owner = s.cards[x].owner;
        this.moveCard(x, 'deck', { deckPos: s.players[owner].zones.deck.length + 1 });
        const top = this.topOfDeck(owner);
        if (top) this.moveCard(top, 'shield');
        return false;
      }
      case 'topThenSelfOnIt': {
        const top = e.asked ?? this.topOfDeck(controller);
        if (!top || s.cards[source]?.zone !== 'hand') return false;
        if (!e.asked) this.log(`山札の上の《${this.name(top)}》を表向きにした`, controller);
        if (!matchFilter(s, this.reg, top, e.filter, source)) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `《${this.name(top)}》を出すなら選んでください`, candidates: [top], min: 0, max: 1 };
          return true;
        }
        if (r.selected?.includes(top)) this.insertFront({ kind: 'enterBattle', player: controller, iid: top }, { kind: 'enterBattle', player: controller, iid: source, evolveOn: top });
        return false;
      }
      case 'evolveEventFromGrave': {
        if (!e.host) return this.withTargets(controller, source, e.target!, '上に進化させる', false, (host) => this.insertFront(...this.effectTasks(controller, source, [{ type: 'evolveEventFromGrave', maxCost: e.maxCost, host }])));
        const host = e.host;
        const cands = s.players[controller].zones.graveyard.filter((x) => {
          const xd = def(s, this.reg, x);
          return xd.type === 'evolution' && xd.cost <= e.maxCost && evolutionBases(s, this.reg, controller, x).includes(host);
        });
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(host)} の上に置く進化クリーチャーを選んでください`, candidates: cands, min: 0, max: 1 };
          return true;
        }
        const pick = r.selected?.find((x) => cands.includes(x));
        if (pick) this.insertFront({ kind: 'enterBattle', player: controller, iid: pick, evolveOn: host });
        return false;
      }
      case 'eachPickManaFaceDown': {
        // 自分→相手の順に、それぞれ自身のマナを1枚選ぶ
        const picks = [...(e.picks ?? [])];
        const who = e.asked ? other(controller) : controller;
        const mana = s.players[who].zones.mana;
        const r = this.takeResponse();
        if (!r && mana.length > 1) {
          s.pending = { kind: 'selectCards', player: who, source, prompt: '自分のマナを1枚選んでください', candidates: [...mana], min: 1, max: 1, harmful: false };
          return true;
        }
        const pick = r?.selected?.[0] ?? mana[0];
        if (pick) picks.push(pick);
        if (!e.asked) this.insertFront(...this.effectTasks(controller, source, [{ ...e, asked: true, picks }]));
        else if (picks.length) this.insertFront({ kind: 'confirmOptional', controller, source, effects: [{ type: 'turnFaceDown', target: { owner: 'any', zone: 'mana', count: 'all', iids: picks } }] });
        return false;
      }
      case 'lockNameIfMulti': {
        const x = s.lastChosen?.[0];
        if (!x || def(s, this.reg, x).civilizations.length < 2) return false;
        this.insertFront(...this.effectTasks(controller, source, [{ type: 'turnStatic', static: { type: 'cannotEnter', filter: { nameEquals: def(s, this.reg, x).name } }, untilNextTurn: true } as EffectDef]));
        return false;
      }
      case 'handBottomPerChosen': {
        const n = (s.lastChosen ?? []).filter((x) => s.cards[x]?.zone === 'hand' && s.cards[x].owner !== controller).length;
        if (n) this.insertFront(...this.effectTasks(controller, source, [{ type: 'move', target: { owner: 'self', zone: 'hand', count: n }, to: 'deckBottom' }]));
        return false;
      }
      case 'drawAllButBottom': {
        const n = s.players[controller].zones.deck.length - e.keep;
        if (n > 0) this.draw(controller, n);
        return false;
      }
      case 'auraFromGrave': {
        const iids = s.players[controller].zones.graveyard.filter((x) => isAura(this.reg[s.cards[x].cardId]));
        if (iids.length) s.turnStatics.push({ controller, source, static: { type: 'summonFromZone', zone: 'graveyard', chosenOnly: true, iids } as StaticAbility });
        return false;
      }
      // ── officialRestE の効果 ──
      case 'blockedFoeDown': {
        const foe = s.combat?.attacker;
        if (foe && s.cards[foe]?.zone === 'battle') this.insertFront(...this.effectTasks(controller, source, [{ type: 'powerMod', target: { owner: 'any', zone: 'battle', count: 'all', iids: [foe] }, amount: -e.amount }]));
        return false;
      }
      case 'revealUntilDestroySmaller': {
        const deck = [...s.players[controller].zones.deck].reverse();
        const at = deck.findIndex((x) => isCreatureType(def(s, this.reg, x).type));
        const shown = at < 0 ? [...deck] : deck.slice(0, at + 1);
        if (!shown.length) return false;
        this.log(`山札の上から表向きにした：${shown.map((x) => this.name(x)).join('、')}`, controller);
        const limit = at < 0 ? 0 : (def(s, this.reg, shown[at]).power ?? 0);
        for (const x of shown) this.moveCard(x, 'graveyard');
        if (limit) this.insertFront(...this.effectTasks(controller, source, [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', filter: { cardType: 'creature', maxPower: limit - 1 } } }]));
        return false;
      }
      case 'tapManaQuake': {
        const free = s.players[controller].zones.mana.filter((x) => !s.cards[x].tapped);
        let picked: string[] = [];
        if (free.length) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：タップするマナを好きな枚数選んでください`, candidates: free, min: 0, max: free.length, harmful: false };
            return true;
          }
          picked = (r.selected ?? []).filter((x) => free.includes(x));
        }
        for (const x of picked) s.cards[x].tapped = true;
        const n = picked.length;
        this.log(`マナを${n}枚タップした`, controller);
        const broken = Math.floor(n / 4);
        const ids = [...s.players[controller].zones.battle, ...s.players[other(controller)].zones.battle].filter((x) => isCreatureType(def(s, this.reg, x).type) && power(s, this.reg, x) <= n * 1000 && !keywords(s, this.reg, x).flying);
        this.insertFront(
          ...this.effectTasks(controller, source, [
            ...(ids.length ? [{ type: 'destroy' as const, target: { owner: 'any' as const, zone: 'battle' as const, count: 'all' as const, iids: ids } }] : []),
            ...(broken ? [{ type: 'breakShields' as const, count: broken, self: true }, { type: 'breakShields' as const, count: broken, ownerPicks: true }] : []),
          ]),
        );
        return false;
      }
      case 'revealFoePickBury': {
        const shown = s.players[opp].zones.deck.slice(-3).reverse();
        if (!shown.length) return false;
        const r = this.takeResponse();
        if (!r) {
          this.log(`相手の山札の上から表向きにした：${shown.map((x) => this.name(x)).join('、')}`, controller);
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：表向きにしたカードを1枚選んでください`, candidates: shown, min: 1, max: 1, harmful: false, reveal: true };
          return true;
        }
        const pick = r.selected?.[0] && shown.includes(r.selected[0]) ? r.selected[0] : shown[0];
        const cost = def(s, this.reg, pick).cost;
        const foes = s.players[opp].zones.battle.filter((x) => isCreatureType(def(s, this.reg, x).type) && def(s, this.reg, x).cost === cost);
        this.insertFront(...this.effectTasks(controller, source, [{ type: 'buryOrdered', iids: [...foes, ...shown], deckToo: true }]));
        return false;
      }
      case 'budgetPutFromManaGrave': {
        const P = s.players[controller];
        const budget = e.budget ?? P.zones.mana.length;
        const picked = [...(e.picked ?? [])];
        let step = e.step ?? 0;
        for (; step < 2; step++) {
          const left = budget - picked.reduce((a, x) => a + def(s, this.reg, x).cost, 0);
          const zone = step === 0 ? 'mana' : 'graveyard';
          const cands = P.zones[zone].filter((x) => isCreatureType(def(s, this.reg, x).type) && def(s, this.reg, x).cost <= left);
          if (!cands.length) continue;
          const r = this.takeResponse();
          if (!r) {
            e.budget = budget;
            e.step = step;
            e.picked = picked;
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：${zone === 'mana' ? 'マナゾーン' : '墓地'}から出すクリーチャーを選んでください（コストの合計${budget}以下）`, candidates: cands, min: 0, max: 1, harmful: false };
            return true;
          }
          const got = r.selected?.[0];
          if (got && cands.includes(got)) picked.push(got);
        }
        this.insertFront(...picked.map((x) => this.putIntoBattle(x, controller)).filter((t): t is Task => !!t));
        return false;
      }
      case 'revealAllRacePutOne': {
        const shown = s.players[controller].zones.deck.slice(-e.count).reverse();
        if (!shown.length) return false;
        const all = shown.every((x) => def(s, this.reg, x).races.includes(e.race));
        const cands = all ? shown.filter((x) => isCreatureType(def(s, this.reg, x).type) && (def(s, this.reg, x).type !== 'evolution' || evolutionBases(s, this.reg, controller, x).length > 0)) : [];
        if (e.picked === undefined) this.log(`山札の上から表向きにした：${shown.map((x) => this.name(x)).join('、')}`, controller);
        let pick = e.picked || (cands.length === 1 ? cands[0] : '');
        if (!pick && cands.length) {
          const r = this.takeResponse();
          if (!r) {
            e.picked = '';
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：出すクリーチャーを選んでください`, candidates: cands, min: 1, max: 1, harmful: false, reveal: true };
            return true;
          }
          pick = r.selected?.[0] && cands.includes(r.selected[0]) ? r.selected[0] : cands[0];
        }
        const rest = shown.filter((x) => x !== pick);
        if (pick) {
          const t = this.putIntoBattle(pick, controller);
          s.cards[pick].keywordsTurn = { ...s.cards[pick].keywordsTurn, attackPlayersOnEnterTurn: true };
          s.lastChosen = [pick];
          this.insertFront(...(t ? [t] : []), ...this.effectTasks(controller, source, [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all', iids: [pick] }, keywords: { attackPlayersOnEnterTurn: true } }, ...(rest.length ? [{ type: 'buryOrdered' as const, iids: rest, deckToo: true }] : [])]));
        } else if (rest.length) this.insertFront(...this.effectTasks(controller, source, [{ type: 'buryOrdered', iids: rest, deckToo: true }]));
        return false;
      }
      case 'holdInHyperspatial':
        return this.withTargets(controller, source, { owner: 'opponent', zone: 'battle', count: 1, element: true, filter: { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'tamaseed' }] } }, '超次元ゾーンに置く', true, (iid) => {
          if (s.cards[source]) s.cards[source].heldIid = iid;
          return { kind: 'leave', iid, to: 'hyperspatial', cause: 'effect', by: source };
        });
      case 'returnHeld': {
        const held = s.cards[source]?.heldIid;
        if (!held || s.cards[held]?.zone !== 'hyperspatial') return false;
        delete s.cards[source].heldIid;
        const t = this.putIntoBattle(held, s.cards[held].owner);
        if (t) this.insertFront(t);
        return false;
      }
      case 'equipFromHyper': {
        const P = s.players[controller];
        const gears = (host: string) => P.zones.hyperspatial.filter((x) => /ウエポン|クロスギア/.test(def(s, this.reg, x).typeLabel ?? '') && def(s, this.reg, x).cost < def(s, this.reg, host).cost);
        if (!e.host) {
          const hosts = P.zones.battle.filter((x) => isCreatureType(def(s, this.reg, x).type));
          if (!hosts.length) return false;
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：装備・クロスするクリーチャーを選んでください`, candidates: hosts, min: 1, max: 1, harmful: false };
            return true;
          }
          const host = r.selected?.[0] && hosts.includes(r.selected[0]) ? r.selected[0] : hosts[0];
          if (gears(host).length) this.insertFront(...this.effectTasks(controller, source, [{ type: 'equipFromHyper', host }]));
          return false;
        }
        const cands = gears(e.host);
        if (!cands.length || s.cards[e.host]?.zone !== 'battle') return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：出すウエポン・クロスギアを選んでください`, candidates: cands, min: 1, max: 1, harmful: false, reveal: true };
          return true;
        }
        const gear = r.selected?.[0] && cands.includes(r.selected[0]) ? r.selected[0] : cands[0];
        this.insertFront({ kind: 'enterBattle', player: controller, iid: gear, equipTo: e.host });
        return false;
      }
      case 'chooseRace': {
        const races = [...new Set(Object.values(s.cards).flatMap((c) => this.reg[c.cardId]?.races ?? []))].filter((x) => x !== e.except).sort();
        if (!races.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: e.byOpponent ? other(controller) : controller, source, prompt: `${this.name(source)}：種族を1つ選ぶ`, options: races };
          return true;
        }
        const race = races[Number(r.selected?.[0])] ?? races[0];
        this.log(`${this.name(source)}：「${race}」を選んだ`, controller);
        if (e.tapOthers) {
          for (const x of battleCards(s, this.reg, other(controller))) if (!def(s, this.reg, x).races.includes(race)) s.cards[x].tapped = true;
          return false;
        }
        if (!e.tap) {
          if (s.cards[source]) s.cards[source].chosenRace = race;
          return false;
        }
        const n = s.players[controller].zones.battle.filter((x) => isCreatureType(def(s, this.reg, x).type) && def(s, this.reg, x).races.includes(race)).length;
        if (n) this.insertFront(...this.effectTasks(controller, source, [{ type: 'tap', target: { owner: 'opponent', zone: 'battle', count: n, upTo: true, filter: { cardType: 'creature' } } }]));
        return false;
      }
      case 'revealSpellsUnderSelf': {
        this.shuffle(controller);
        const shown = s.players[controller].zones.deck.slice(-e.count).reverse();
        if (!shown.length) return false;
        this.log(`山札の上から表向きにした：${shown.map((x) => this.name(x)).join('、')}`, controller);
        for (const x of shown) {
          const d = def(s, this.reg, x);
          if ((d.type === 'spell' || d.twin) && s.cards[source]?.zone === 'battle') this.putUnder(x, source, controller);
          else this.moveCard(x, 'graveyard');
        }
        return false;
      }
      case 'castSpellUnderSelf': {
        const civs = new Set(s.players[controller].zones.mana.flatMap((m) => def(s, this.reg, m).civilizations));
        const cands = (s.cards[source]?.zone === 'battle' ? s.cards[source].under : []).filter((x) => {
          const d = def(s, this.reg, x);
          return (d.type === 'spell' || !!d.twin) && (d.type === 'spell' ? d.civilizations : d.twin!.civilizations).some((c) => c !== 'zero' && civs.has(c));
        });
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：下にある呪文を1枚、コストを支払わずに唱えてもよい`, candidates: cands, min: 0, max: 1, harmful: false, reveal: true };
          return true;
        }
        const pick = r.selected?.[0];
        if (!pick || !cands.includes(pick)) return false;
        s.cards[source].under = s.cards[source].under.filter((x) => x !== pick);
        this.playFree(controller, pick, 'spell');
        return false;
      }
      case 'sabakiZ': {
        if (!e.iid || s.cards[e.iid]?.zone !== 'hand' || s.cards[source]?.zone !== 'hand') return false;
        this.moveCard(e.iid, 'graveyard');
        this.playFree(controller, source, 'creature');
        return false;
      }
      case 'tamaseedsBecomeCreatures':
        s.players[controller].tamaseedCreatureTurn = s.turn;
        return false;
      case 'zeronLink': {
        const me = s.cards[source];
        const origin = s.players[controller].zones.battle.find((x) => def(s, this.reg, x).typeLabel === '零龍の儀');
        if (!me || me.zone !== 'battle' || me.zeronLinked || !origin) return false;
        me.zeronLinked = true;
        this.log(`${this.name(source)} を ${this.name(origin)} にリンクした`, controller);
        this.insertFront(...this.effectTasks(controller, source, [...e.then, { type: 'zeronBirth' }]));
        return false;
      }
      case 'zeronBirth': {
        const bz = s.players[controller].zones.battle;
        const origin = bz.find((x) => def(s, this.reg, x).typeLabel === '零龍の儀');
        const linked = bz.filter((x) => s.cards[x].zeronLinked);
        if (!origin || linked.length < 4) return false;
        for (const x of linked) {
          bz.splice(bz.indexOf(x), 1);
          s.cards[origin].under.push(x);
        }
        s.cards[origin].king = true;
        this.log('零龍卍誕！', controller);
        this.triggerFrom(origin, 'onZeronBirth');
        return false;
      }
      case 'zeroFoePower':
        s.players[other(controller)].powerZeroTurn = s.turn;
        return false;
      case 'civBury': {
        const civs = ['light', 'water', 'darkness', 'fire', 'nature'] as const;
        const picked = [...(e.picked ?? [])];
        let step = e.step ?? 0;
        const count = (z: string[]) => z.filter((x) => def(s, this.reg, x).races.includes('ジョーカーズ')).length;
        if (!e.step && !e.picked && count(battleAndFields(s, this.reg, controller)) + count(s.players[controller].zones.mana) < 5) return false;
        for (; step < civs.length; step++) {
          const cands = battleAndFields(s, this.reg, opp).filter((x) => !picked.includes(x) && def(s, this.reg, x).civilizations.includes(civs[step]));
          if (!cands.length) continue;
          if (cands.length === 1) {
            picked.push(cands[0]);
            continue;
          }
          const r = this.takeResponse();
          if (!r) {
            e.step = step;
            e.picked = picked;
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：${CIV_LABEL[civs[step]]}文明のカードを1枚選んでください`, candidates: cands, min: 1, max: 1, harmful: true };
            return true;
          }
          picked.push(r.selected?.[0] && cands.includes(r.selected[0]) ? r.selected[0] : cands[0]);
        }
        if (picked.length) this.insertFront(...this.effectTasks(controller, source, [{ type: 'buryOrdered', iids: picked }]));
        return false;
      }
      case 'buryOrdered': {
        const iids = e.iids.filter((x) => s.cards[x] && (e.deckToo || s.cards[x].zone !== 'deck') && (!e.deckOnly || s.cards[x].zone === 'deck'));
        let order = iids;
        if (iids.length > 1) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: s.cards[iids[0]].owner, source, prompt: '山札の下に置く順に選んでください（先に選んだものほど上になる）', candidates: iids, min: iids.length, max: iids.length, harmful: false, reveal: true };
            return true;
          }
          const sel = (r.selected ?? []).filter((x) => iids.includes(x));
          order = [...sel, ...iids.filter((x) => !sel.includes(x))];
        }
        this.insertFront(...order.map((x) => this.moveTo(x, 'deck', controller, false)).filter((t): t is Task => !!t));
        return false;
      }
      case 'voidChoice': {
        if (!e.refused) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'confirm', player: opp, source, prompt: `${this.name(source)}：次の自分のターンをとばしますか？（とばさないなら、手札1枚とクリーチャー1体を山札の下に置く）` };
            return true;
          }
          if (r.accept) {
            s.players[opp].skipTurns = (s.players[opp].skipTurns ?? 0) + 1;
            this.log(`${s.players[opp].name} は次のターンをとばす`, opp);
            return false;
          }
          e.refused = true;
        }
        const hand = s.players[opp].zones.hand;
        const card = hand.length ? hand[Math.floor(this.random() * hand.length)] : undefined;
        const foes = battleCards(s, this.reg, opp).filter((x) => !keywords(s, this.reg, x).untargetable);
        let foe: string | undefined = foes.length === 1 ? foes[0] : undefined;
        if (foes.length > 1) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：相手のクリーチャーを1体選んでください`, candidates: foes, min: 1, max: 1, harmful: true };
            return true;
          }
          foe = r.selected?.[0] && foes.includes(r.selected[0]) ? r.selected[0] : foes[0];
        }
        if (foe) this.triggerFrom(foe, 'onTargeted');
        const iids = [card, foe].filter((x): x is string => !!x);
        const mine: TargetSpec['filter'] = { anyOf: [{ civilization: 'water' }, { civilization: 'darkness' }] };
        const fits = [...s.players[controller].zones.hand, ...s.players[controller].zones.graveyard].filter((x) => isCreatureType(def(s, this.reg, x).type) && matchFilter(s, this.reg, x, mine));
        this.insertFront(
          ...(iids.length ? this.effectTasks(controller, source, [{ type: 'buryOrdered', iids }]) : []),
          ...(fits.length ? this.effectTasks(controller, source, [{ type: 'voidPut', iids: fits } as EffectDef]) : []),
        );
        return false;
      }
      case 'voidPut': {
        const cands = e.iids.filter((x) => ['hand', 'graveyard'].includes(s.cards[x]?.zone));
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：バトルゾーンに出すクリーチャーを選んでもよい`, candidates: cands, min: 0, max: 1, harmful: false, reveal: true };
          return true;
        }
        const pick = r.selected?.[0];
        const t = pick && cands.includes(pick) ? this.putIntoBattle(pick, controller) : undefined;
        if (t) this.insertFront(t);
        return false;
      }
      case 'crossSelf':
        return this.withTargets(controller, source, { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, 'クロスする', false, (iid) => this.crossGear(source, iid, controller));
      case 'mustAttackDestroy': {
        const c = s.cards[source];
        if (c?.zone !== 'battle') return false;
        c.marks = { ...c.marks, destroyAfterAttack: s.turn };
        c.keywordsTurn = { ...c.keywordsTurn, mustAttack: true };
        return false;
      }
      case 'underShield':
        return this.withTargets(controller, source, e.target, e.card ? 'シールドの上に置く' : 'シールドの下に置く', false, (shield) => {
          if (e.card) {
            if (s.cards[shield]?.zone !== 'shield') return;
            this.putUnder(e.card, shield, controller);
            s.cards[e.card].faceUp = true;
            this.log(`${this.name(e.card)} を表向きでシールドの上に置いた`, controller);
            if (isCastleDef(this.reg[s.cards[e.card].cardId])) this.castlePlaced(controller);
            return;
          }
          const top = this.topOfDeck(controller);
          if (!top || s.cards[shield]?.zone !== 'shield') return;
          const deck = s.players[controller].zones.deck;
          deck.splice(deck.indexOf(top), 1);
          s.cards[top].zone = 'shield';
          s.cards[top].faceUp = false;
          s.cards[shield].under.push(top);
          this.log('山札の上から1枚を、そのシールドの下に置いた', controller);
        });
      case 'crossToEvent':
        return this.withTargets(controller, source, e.target, 'クロスする', false, (iid) => {
          if (s.cards[iid]?.zone === 'battle' && s.cards[source]?.zone === 'battle') this.crossGear(source, iid, controller);
        });
      case 'recross': {
        // クロスしたクリーチャーが攻撃する時：クロスギアを自分の他のクリーチャーにクロスし直す
        const gear = s.cards[source]?.equippedTo ? source : battleAndFields(s, this.reg, controller).find((g) => s.cards[g].equippedTo === source);
        if (!gear) return false;
        const hosts = battleCards(s, this.reg, controller).filter((h) => h !== s.cards[gear].equippedTo);
        if (!hosts.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(gear)} をクロスするクリーチャーを選んでください`, candidates: hosts, min: 0, max: 1 };
          return true;
        }
        const host = r.selected?.[0];
        if (host && hosts.includes(host)) this.crossGear(gear, host, controller);
        return false;
      }
      case 'yobinionFor': {
        // 与えられた「ドラゴン・ヨビニオン」：出たクリーチャーを基準に、より小さいコストのドラゴンを出す
        const subject = e.iid;
        if (!subject || s.cards[subject]?.zone !== 'battle') return false;
        this.insertFront(
          ...this.effectTasks(controller, subject, [
            ...(e.forced ? [{ type: 'revealUntil', filter: { ...(e.race ? { race: e.race } : {}), cardType: 'creature', relativeToSource: { stat: 'cost', cmp: 'less' } }, count: 1, to: 'battle', restTo: 'shuffle' } as EffectDef] : [{ type: 'optional' as const, effects: [{ type: 'revealUntil', filter: { ...(e.race ? { race: e.race } : {}), cardType: 'creature', relativeToSource: { stat: 'cost', cmp: 'less' } }, count: 1, to: 'battle', restTo: 'shuffle' } as EffectDef] }]),
          ]),
        );
        return false;
      }
      case 'evolveOntoSelf': {
        if (e.fromHandMaxCost !== undefined) {
          const host = s.cards[source];
          if (host?.zone !== 'battle') return false;
          const cands = s.players[controller].zones[e.fromZone ?? 'hand'].filter((x) => isCreatureType(def(s, this.reg, x).type) && def(s, this.reg, x).cost <= e.fromHandMaxCost! && (!e.filter || matchFilter(s, this.reg, x, e.filter, source)) && (e.ignoreBase || evolutionBases(s, this.reg, controller, x).includes(source)));
          if (!cands.length) return false;
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：上に置くクリーチャーを選んでください`, candidates: cands, min: 0, max: 1 };
            return true;
          }
          const pick = r.selected?.[0];
          if (pick && cands.includes(pick)) this.insertFront({ kind: 'enterBattle', player: controller, iid: pick, evolveOn: source, ...(e.destroyAtEnd ? { endOfTurn: 'destroy' as const } : {}) });
          return false;
        }
        const top = s.players[controller].zones.deck.slice(-e.count).reverse();
        const cands = top.filter((x) => isCreatureType(def(s, this.reg, x).type) && def(s, this.reg, x).name.includes(e.nameIncludes));
        const r = cands.length ? this.takeResponse() : undefined;
        if (cands.length && !r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：上に置くクリーチャーを選んでください`, candidates: cands, min: 0, max: 1, reveal: true };
          return true;
        }
        const pick = r?.selected?.[0];
        this.shuffle(controller);
        if (pick && cands.includes(pick) && s.cards[source]?.zone === 'battle') this.insertFront({ kind: 'enterBattle', player: controller, iid: pick, evolveOn: source });
        return false;
      }
      case 'launcherE': {
        const cands = battleCards(s, this.reg, controller).filter((x) => {
          const d = def(s, this.reg, x);
          return !s.cards[x].tapped && d.type !== 'evolution' && d.races.some((r) => r.includes(e.race));
        });
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: 'ランチャーE：タップするクリーチャーを選んでください', candidates: cands, min: 0, max: cands.length };
          return true;
        }
        const used = new Set<string>();
        const tasks: Task[] = [];
        if (e.then) {
          s.lastChosen = (r.selected ?? []).filter((v) => cands.includes(v));
          for (const x of s.lastChosen) s.cards[x].tapped = true;
          this.insertFront(...this.effectTasks(controller, source, e.then));
          return false;
        }
        for (const x of (r.selected ?? []).filter((v) => cands.includes(v))) {
          s.cards[x].tapped = true;
          const found = s.players[controller].zones.deck.find((c) => !used.has(c) && def(s, this.reg, c).name === def(s, this.reg, x).name);
          if (!found) continue;
          used.add(found);
          const t = this.putIntoBattle(found, controller);
          if (t) tasks.push(t);
        }
        this.shuffle(controller);
        this.insertFront(...tasks);
        return false;
      }
      case 'returnBattlers': {
        const c = s.combat;
        const foe = c?.blocker ?? (c?.target.kind === 'creature' ? c.target.iid : undefined);
        for (const x of [c?.attacker, foe]) if (x && s.cards[x]?.zone === 'battle') this.insertFront({ kind: 'leave', iid: x, to: 'hand', cause: 'effect' });
        return false;
      }
      case 'stripAllUnder': {
        for (const p of [0, 1] as PlayerId[])
          for (const h of s.players[p].zones.battle) {
            const inst = s.cards[h];
            const under = inst.under;
            inst.under = [];
            for (const x of under) this.moveCard(x, 'graveyard');
          }
        return false;
      }
      case 'shuffleShields': {
        const shields = s.players[controller].zones.shield;
        for (const x of shields) s.cards[x].faceUp = false;
        for (let i = shields.length - 1; i > 0; i--) {
          const [v, next] = nextRandom(s.rngState);
          s.rngState = next;
          const j = Math.floor(v * (i + 1));
          [shields[i], shields[j]] = [shields[j], shields[i]];
        }
        this.log('シールドを裏向きにしてシャッフルした', controller);
        return false;
      }
      case 'returnUnderOfChosen': {
        for (const h of s.lastChosen ?? []) {
          const inst = s.cards[h];
          if (inst?.zone !== 'battle') continue;
          const under = inst.under;
          inst.under = [];
          for (const x of under) this.moveCard(x, 'hand');
        }
        return false;
      }
      case 'deckUnderChosen': {
        const host = (s.lastChosen ?? []).find((x) => s.cards[x]?.zone === 'battle');
        const cands = s.players[controller].zones.deck.filter((x) => isCreatureType(def(s, this.reg, x).type));
        if (!host) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: '進化クリーチャーの下に置くカードを選んでください', candidates: cands, min: 0, max: Math.min(e.count, cands.length) };
          return true;
        }
        for (const x of (r.selected ?? []).filter((v) => cands.includes(v)).slice(0, e.count)) this.putUnder(x, host, controller);
        this.shuffle(controller);
        return false;
      }
      case 'thrillingThree': {
        const top = s.players[controller].zones.deck.slice(0, 3);
        const n = top.filter((c) => def(s, this.reg, c).races.some((r) => e.races.some((x) => r.includes(x)))).length;
        this.log(`山札の上から${top.map((c) => this.name(c)).join('、')}を表向きにした`, controller);
        for (const c of top) this.moveCard(c, 'deck');
        this.insertFront(...this.effectTasks(controller, source, Array.from({ length: n }, (): EffectDef => ({ type: 'optional', effects: e.then }))));
        return false;
      }
      case 'lockAllBut': {
        // 自分と相手が1体ずつ選び、それ以外はこのターンと次のターン攻撃できない
        const step = e.step ?? 0;
        const chooser = step === 0 ? controller : other(controller);
        const cands = battleCards(s, this.reg, chooser);
        const r = cands.length ? this.takeResponse() : undefined;
        if (cands.length && !r) {
          s.pending = { kind: 'selectCards', player: chooser, source, prompt: `${this.name(source)}：攻撃できるままにする自分のクリーチャーを1体選んでください`, candidates: cands, min: 1, max: 1 };
          return true;
        }
        const pick = r?.selected?.[0];
        if (step === 0) {
          this.insertFront(...this.effectTasks(controller, source, [{ type: 'lockAllBut', step: 1, mine: pick }]));
          return false;
        }
        for (const p of [controller, other(controller)]) for (const x of battleCards(s, this.reg, p)) if (x !== pick && x !== e.mine) s.cards[x].keywordsUntil = { keywords: { cannotAttack: true }, player: controller };
        return false;
      }
      case 'manual': {
        // 自動処理できない能力：判断パネルで手動処理してもらい、「処理完了」まで止める
        const r = this.takeResponse();
        if (!r) {
          if (!s.manualResume) s.log.push({ turn: s.turn, player: controller, text: `［要手動処理］${this.name(source)}：${e.text}`, manual: true });
          s.manualResume = false;
          s.pending = { kind: 'manualStep', player: controller, source, prompt: `${this.name(source)} の能力を手動で処理してください`, text: e.text };
          return true;
        }
        this.log(`${this.name(source)} の能力を手動で処理した`, controller);
        return false;
      }
      case 'extraTurn': {
        const who = e.who ? opp : controller;
        if (activeStatics(s, this.reg).some((a) => a.static.type === 'cannotExtraTurn' && (a.static.both || a.controller !== who))) return false;
        s.players[who].extraTurns += 1;
        this.log(e.who ? 'このターンの後、相手は追加のターンを得る' : 'このターンの後、もう一度自分のターンを行う', controller);
        return false;
      }
      case 'foeTopCost': {
        const top = this.topOfDeck(opp);
        if (!top) return false;
        const cost = def(s, this.reg, top).cost;
        this.log(`相手の山札の上：${this.name(top)}（コスト${cost}）`, controller);
        this.moveCard(top, 'deck', { toTop: false });
        this.insertFront(...this.effectTasks(controller, source, cost >= e.min ? e.then : (e.else ?? [])));
        return false;
      }
      case 'addCivTurn': {
        for (const x of s.lastChosen ?? []) if (s.cards[x]?.zone === 'battle') (s.cards[x].civsTurn ??= []).push(e.civ);
        return false;
      }
      case 'addRaceTurn': {
        const add = (iid: string) => {
          (s.cards[iid].racesTurn ??= []).push(e.race);
          this.log(`${this.name(iid)} はこのターン、種族に${e.race}を追加した`, controller);
        };
        if (e.target === 'self') {
          if (s.cards[source]?.zone === 'battle') add(source);
          return false;
        }
        return this.withTargets(controller, source, e.target, '種族を追加する', false, add);
      }
      case 'ifTopAll': {
        const top = s.players[controller].zones.deck.slice(-e.count);
        this.log(`山札の上を表向きにした：${top.map((x) => this.name(x)).join('、')}`, controller);
        if (top.length === e.count && (e.any ? top.some((x) => matchFilter(s, this.reg, x, e.filter, source)) : top.every((x) => matchFilter(s, this.reg, x, e.filter, source)))) this.insertFront(...this.effectTasks(controller, source, e.then));
        else if (e.else) this.insertFront(...this.effectTasks(controller, source, e.else));
        return false;
      }
      case 'flipAnyOwn': {
        const cands = s.players[controller].zones.battle.filter((x) => (this.reg[s.cards[x].cardId].psychic || def(s, this.reg, x).typeLabel?.includes('ドラグハート')) && !s.cards[x].links?.length);
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：裏返すカードを好きな数選んでください`, candidates: cands, min: 0, max: cands.length, harmful: false };
          return true;
        }
        this.insertFront(...(r.selected ?? []).filter((x) => cands.includes(x)).flatMap((x) => this.effectTasks(controller, x, [{ type: 'flipSelf', to: 'toggle' }])));
        return false;
      }
      case 'chosenOnTop': {
        const from = (s.lastChosen ?? []).filter((x) => s.cards[x]?.zone === 'deck');
        if (from.length) this.insertFront(...this.effectTasks(controller, source, [{ type: 'lookAtTop', count: from.length, pickCount: from.length, from, ordered: true, pickTo: 'deckTop', restTo: 'top' }]));
        return false;
      }
      case 'skipRestOfTurn': {
        // 攻撃・フェイズの続きをやめて、ターンの終わりの処理をせずに次のターンを始める
        this.log('ターンの残りをとばす', controller);
        const stop = new Set(['phase', 'attackSwap', 'attackSwapOrder', 'kirifudash', 'blockStep', 'attackResolve', 'attackEnd', 'turnSwitch']);
        s.queue = s.queue.filter((t) => !stop.has(t.kind));
        s.combat = null;
        s.queue.push({ kind: 'turnSwitch' });
        return false;
      }
      case 'ownerTopOrBottom': {
        const iid = s.lastChosen?.[0];
        const inst = iid ? s.cards[iid] : undefined;
        if (!iid || inst?.zone !== 'battle') return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: inst.owner, source, prompt: `${this.name(iid)} を山札のどこに置きますか？`, options: ['山札の上', '山札の下'] };
          return true;
        }
        const t = this.moveTo(iid, 'deck', controller, r.selected?.[0] !== '1');
        if (t) this.insertFront(t);
        return false;
      }
      case 'chooseName': {
        // 名前の候補：このゲームに出ているカード（両方のプレイヤーのすべてのゾーン）のクリーチャーの名前
        const own = e.anyCard ? '' : def(s, this.reg, source).name;
        // 相手のバトルゾーンにあるクリーチャーの名前を先に並べる
        const oppBattle = s.players[opp].zones.battle.map((x) => def(s, this.reg, x).name);
        const names = [...new Set([...oppBattle, ...Object.values(s.cards).map((c) => this.reg[c.cardId]?.name ?? '').sort()])].filter((nm) => {
          const d = Object.values(this.reg).find((x) => x?.name === nm);
          return !!nm && nm !== own && !!d && (!!e.anyCard || isCreatureType(d.type));
        });
        if (!names.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：${e.anyCard ? 'カード' : 'クリーチャー'}の名前を1つ選ぶ`, options: names };
          return true;
        }
        const name = names[Number(r.selected?.[0])] ?? names[0];
        if (s.cards[source]) s.cards[source].chosenName = name;
        this.log(`${this.name(source)}：《${name}》を選んだ`, controller);
        return false;
      }
      case 'useOnce':
        // 「終極宣言」：このプレイヤーは、その名前の能力をもう使えない
        if (e.name) (s.players[controller].usedOnceNames ??= []).push(e.name);
        else if (s.cards[source]) s.cards[source].usedOnce = true;
        return false;
      case 'zoneGate':
        return this.execZoneGate(controller, source, e.gate);
      case 'dSwitchFlip': {
        const inst = s.cards[source];
        if (inst) inst.dSwitched = true;
        this.log(`${this.name(source)} を上下逆さまにした（Dスイッチ）`, controller);
        return false;
      }
      case 'janken': {
        const hands = ['グー', 'チョキ', 'パー'];
        const r = this.takeResponse();
        const asks = e.mine === undefined ? controller : opp;
        if (!r) {
          s.pending = { kind: 'chooseMode', player: asks, source, prompt: `ジャンケン：出す手を選んでください${e.ties ? '（あいこ）' : ''}${e.times && e.times > 1 ? `（あと${e.times}回勝つ）` : ''}`, options: hands };
          return true;
        }
        const pick = Number(r.selected?.[0] ?? 0) % 3;
        if (e.mine === undefined) {
          this.insertFront(...this.effectTasks(controller, source, [{ ...e, mine: pick }]));
          return false;
        }
        const mine = e.mine;
        this.log(`ジャンケン：${s.players[controller].name}は${hands[mine]}、${s.players[opp].name}は${hands[pick]}`, controller);
        for (const [p, theirs] of [[controller, pick], [opp, mine]] as const) for (const b of [...battleCards(s, this.reg, p)]) this.triggerFrom(b, 'onFoeJanken', (ab) => ab.jankenHand === theirs);
        // あいこが5回続いたら、くじで決める（CPU同士で終わらなくなるのを防ぐ）
        let diff = (pick - mine + 3) % 3;
        if (diff === 0 && (e.ties ?? 0) >= 4) diff = this.random() < 0.5 ? 2 : 1;
        if (!diff) {
          this.log('あいこ', controller);
          this.insertFront(...this.effectTasks(controller, source, [{ ...e, mine: undefined, ties: (e.ties ?? 0) + 1 }]));
          return false;
        }
        let win = diff === 1;
        // 「負ける時、かわりに勝ったことにしてもよい」：勝つほうが必ず得なので確認しない
        const loser = win ? opp : controller;
        const saver = battleCards(s, this.reg, loser).find((b) => keywords(s, this.reg, b).jankenSave && !s.usedThisTurn?.includes(`janken:${b}`));
        if (saver) {
          (s.usedThisTurn ??= []).push(`janken:${saver}`);
          this.log(`${this.name(saver)}：ジャンケンに負けるかわりに勝ったことにする`, loser);
          win = !win;
        }
        this.log(`ジャンケンに${win ? '勝った' : '負けた'}`, controller);
        if ((win ? mine : pick) === 1) this.offerHandTriggers(win ? controller : opp, (ht) => ht.when === 'jankenScissors');
        const next: EffectDef[] = win && (e.times ?? 1) > 1 ? [{ ...e, mine: undefined, ties: 0, times: e.times! - 1 }] : ((win ? e.win : e.lose) ?? []);
        this.insertFront(...this.effectTasks(controller, source, next));
        return false;
      }
      case 'evolvePerOwn': {
        const hosts = (e.hosts ?? battleCards(s, this.reg, controller)).filter((x) => s.cards[x]?.zone === 'battle');
        if (!hosts.length) return false;
        const cands = s.players[controller].zones.mana.filter((x) => def(s, this.reg, x).type === 'evolution' && matchFilter(s, this.reg, x, e.filter, source) && evolutionBases(s, this.reg, controller, x).includes(hosts[0]));
        if (cands.length) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(hosts[0])} の上に置く進化クリーチャーを選んでください（置かないなら選ばずに決定）`, candidates: cands, min: 0, max: 1, harmful: false };
            return true;
          }
          const x = r.selected?.[0];
          this.insertFront(...(x ? [{ kind: 'enterBattle' as const, player: controller, iid: x, evolveOn: hosts[0], tapped: true }] : []), ...this.effectTasks(controller, source, [{ ...e, hosts: hosts.slice(1) }]));
          return false;
        }
        this.insertFront(...this.effectTasks(controller, source, [{ ...e, hosts: hosts.slice(1) }]));
        return false;
      }
      case 'drawByIllustrator': {
        const mine = battleCards(s, this.reg, controller).map((x) => def(s, this.reg, x).illustrator || '（不明）');
        const names = [...new Set(mine)];
        if (!names.length) return false;
        const r = names.length > 1 ? this.takeResponse() : { selected: ['0'] };
        if (!r) {
          s.pending = { kind: 'chooseMode', player: controller, source, prompt: 'イラストレーターを1人選んでください', options: names.map((x) => `${x}（${mine.filter((y) => y === x).length}体）`) };
          return true;
        }
        const name = names[Number(r.selected?.[0] ?? 0)];
        this.log(`イラストレーター：${name}`, controller);
        this.insertFront(...this.effectTasks(controller, source, [{ type: 'draw', count: e.draw * mine.filter((y) => y === name).length, upTo: true }]));
        return false;
      }
      case 'putPerOwnCost': {
        const costs = battleCards(s, this.reg, controller).map((x) => def(s, this.reg, x).cost);
        this.insertFront(
          ...[...new Set(costs)].flatMap((c) =>
            this.effectTasks(controller, source, [{ type: 'move', target: { owner: 'self', zone: 'hand', count: costs.filter((x) => x === c).length, upTo: true, filter: { cardType: 'creature', minCost: c, maxCost: c } }, to: 'battle' }]),
          ),
        );
        return false;
      }
      case 'winGame':
        this.log(`${this.name(source)} の効果でゲームに勝利`, controller);
        this.gameOver(controller, `${this.name(source)} の効果`);
        return false;
      case 'breakShields':
        this.insertFront({ kind: 'breakShields', breaker: controller, source: (e.chosenBreaker ? s.lastChosen?.[0] : e.breakerIid) ?? source, defender: e.self ? controller : opp, count: e.count, ...(e.upTo ? { upTo: true } : {}), ...(e.excludeSource ? { exclude: source } : {}), ...(e.ownerPicks ? { ownerPicks: true } : {}), ...(e.onlyChosen ? { chosen: [...(s.lastChosen ?? [])] } : {}), ...(e.exceptChosen ? { chosen: s.players[e.self ? controller : opp].zones.shield.filter((x) => !(s.lastChosen ?? []).includes(x)) } : {}) });
        return false;
      case 'doubleAttackTriggers':
        return this.withTargets(controller, source, e.target, '攻撃時の能力を2度トリガーするクリーチャー', false, (iid) => {
          s.cards[iid].doubleAttackTurn = s.turn;
        });
      case 'selfAction': {
        const inst = s.cards[source];
        // 「このクリーチャーが破壊された時、このクリーチャーを（墓地から）手札に戻す」：墓地にあるこのカードを動かす
        if (inst?.zone === 'graveyard' && e.action !== 'destroy' && e.action !== 'tap' && e.action !== 'untap' && e.action !== 'graveyard') {
          const dest = e.action === 'toHand' ? 'hand' : e.action === 'toMana' ? 'mana' : e.action;
          this.moveCard(source, dest === 'deckTop' || dest === 'deckBottom' ? 'deck' : dest, { toTop: dest !== 'deckBottom' });
          if (dest === 'mana' && e.tapped) inst.tapped = true;
          this.log(`${this.name(source)} を墓地から${ZONE_LABEL[dest === 'deckTop' || dest === 'deckBottom' ? 'deck' : dest] ?? dest}へ`, controller);
          return false;
        }
        // 「この呪文を裏向きにしてシールドに加える」：唱えている呪文（手札を経由している）を動かす
        if (inst?.zone === 'hand' && e.action === 'toMana' && playFace(def(s, this.reg, source), 'main').type === 'spell') {
          this.moveCard(source, 'mana');
          // この後で手札に戻っても（《ライト・ブーメラン》）、唱え終わりの処理で墓地に置かない
          s.queue = s.queue.filter((t) => !(t.kind === 'spellToGrave' && t.iid === source));
          this.log(`${this.name(source)} をマナゾーンに置いた`, controller);
          return false;
        }
        if (inst?.zone === 'hand' && e.action === 'shield' && playFace(def(s, this.reg, source), 'main').type === 'spell') {
          this.moveCard(source, 'shield');
          inst.faceUp = false;
          this.log(`${this.name(source)} を裏向きにしてシールドに加えた`, controller);
          return false;
        }
        // 「このタマシードを手札からマナゾーンに置いた時、アンタップする」：マナゾーンにあるこのカードを動かす
        if (inst?.zone === 'mana' && e.action === 'untap') {
          inst.tapped = false;
          this.log(`${this.name(source)} をアンタップ`, controller);
          return false;
        }
        // 「自分のターンのはじめに、このクリーチャーを自分のマナゾーンから手札に戻してもよい」：マナゾーンにあるこのカードを動かす
        if (inst?.zone === 'mana' && (e.action === 'hand' || e.action === 'toHand')) {
          this.moveCard(source, 'hand');
          this.log(`${this.name(source)} をマナゾーンから手札に戻した`, controller);
          return false;
        }
        // 「手札にあるこのカードを捨てる」
        if (inst?.zone === 'hand' && e.action === 'graveyard') {
          this.moveCard(source, 'graveyard');
          this.log(`${this.name(source)} を手札から捨てた`, controller);
          return false;
        }
        if (inst?.zone !== 'battle') return false;
        if (e.action === 'tap') {
          this.setTapped(source, controller);
          return false;
        }
        if (e.action === 'untap') {
          if (!keywords(s, this.reg, source).untapOnlyAtTurnStart) this.untapCreature(source);
          this.log(`${this.name(source)} をアンタップ`, controller);
          return false;
        }
        const dest = e.action === 'toHand' ? 'hand' : e.action === 'toMana' ? 'mana' : e.action === 'destroy' ? 'graveyard' : e.action;
        const to: ZoneName = dest === 'deckTop' || dest === 'deckBottom' ? 'deck' : dest;
        this.insertFront({
          kind: 'leave',
          iid: source,
          to,
          cause: e.action === 'destroy' ? 'destroy' : 'effect',
          ...(dest === 'deckBottom' ? { toTop: false } : {}),
          ...(e.tapped ? { tapped: true } : {}),
        });
        return false;
      }
      case 'graveFrom':
        if (s.cards[e.iid]?.zone === 'abyss') this.moveCard(e.iid, 'graveyard', { fromAs: e.from });
        return false;
      case 'turnStatic': {
        // 「その数字と同じコストの」：選んだ数字をこの時点で決める（後で別の数字を選んでも変わらないように）
        const num = s.chosenNumber ?? -1;
        const chosenName = (s.lastChosen ?? []).find((c) => s.cards[c]);
        const bound = JSON.parse(
          JSON.stringify(e.static)
            .split('"nameIsChosen":true').join(s.cards[source]?.chosenName ? `"nameEquals":${JSON.stringify(s.cards[source].chosenName)}` : '"nameIsChosen":true')
            .split('"costIsChosenNumber":true').join(`"minCost":${num},"maxCost":${num}`)
            .split('"sameNameAsChosen":true').join(`"nameEquals":${JSON.stringify(chosenName ? def(s, this.reg, chosenName).name : '')}`),
        ) as StaticAbility;
        // 「そのクリーチャーを〜から召喚してもよい」：選んだカードをこの時点で決める
        if ((bound.type === 'turnGrant' || bound.type === 'summonFromZone' || bound.type === 'ignoreAbilities' || bound.type === 'shieldTriggerGrant' || bound.type === 'onBreakThisTurn' || bound.type === 'onOpponentAttack') && bound.chosenOnly) bound.iids = [...(s.lastChosen ?? [])];
        if (bound.type === 'shieldsStay') bound.iids = s.players[controller].zones.shield.flatMap((x) => [x, ...s.cards[x].under]);
        if (bound.type === 'powerMod' && bound.perCount) {
          bound.amount *= countQuantity(s, this.reg, controller, bound.perCount, true, source);
          delete bound.perCount;
        }
        s.turnStatics.push({
          controller,
          source,
          static: bound,
          ...(e.untilNextTurn ? { untilNextTurnOf: controller } : {}),
          ...(e.untilNextTurnEnd ? { untilTurnEndOf: controller, fromTurn: s.turn } : {}),
          ...(e.onlyOpponentTurn ? { onlyDuringTurnOf: other(controller) } : {}),
          ...(e.forGame ? { forGame: true } : {}),
        });
        this.log(`${this.name(source)} の効果が${e.forGame ? '残りのゲーム中' : e.untilNextTurn ? '次の自分のターンのはじめまで' : e.untilNextTurnEnd ? '次の自分のターンの終わりまで' : 'このターンの間'}有効`, controller);
        return false;
      }
      case 'unlinkGod': {
        const head = battleCards(s, this.reg, controller).find((h) => {
          const inst = s.cards[h];
          return !!inst.godLinks?.length && e.names.every((n) => [h, ...inst.godLinks!].some((x) => this.reg[s.cards[x].cardId].name.includes(n)));
        });
        // shortcut: 条件に合うリンクが2組あれば先の組を外す。2組持つデッキが出たら選ばせる
        s.lastChosen = [];
        if (!head) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'confirm', player: controller, source, prompt: `${this.name(head)} のリンクを外しますか？` };
          return true;
        }
        if (r.accept) {
          this.splitGodLink(head);
          s.lastChosen = [head];
        }
        return false;
      }
      case 'playFree':
        // 「《邪眼皇ロマノフI世》の能力で唱えた場合」のために、どのカードが使わせたかを残す（同じターンの唱え直しは区別しない）
        if (s.cards[source]?.zone === 'battle' && e.target.zone === 'graveyard') for (const x of s.players[controller].zones.graveyard) (s.usedThisTurn ??= []).push(`castby:${x}:${source}`);
        // 選んだカードを2枚以上使う時は、先に使うカードを選ぶ（ウォズレックで唱える順など）
        if (e.target.ref === 'chosen' && !e.target.refPick && !e.target.filter) {
          const live = (s.lastChosen ?? []).filter((x) => s.cards[x] && s.cards[x].zone !== 'battle');
          if (live.length > 1) {
            const r = this.takeResponse();
            if (!r) {
              s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：先に使うカードを選んでください`, candidates: live, min: 1, max: 1, harmful: false, reveal: true };
              return true;
            }
            const first = r.selected?.[0];
            if (first && live.includes(first)) s.lastChosen = [first, ...(s.lastChosen ?? []).filter((x) => x !== first)];
          }
        }
        return this.withTargets(controller, source, e.target, 'コストを支払わずに使う', false, (iid) => {
          this.useFree(e.asOwner ? s.cards[iid].owner : controller, iid, e.after, e.target.filter, e.as === 'spell');
        });
      case 'creaturesOntoShields': {
        const foe = other(controller);
        const shields = s.players[foe].zones.shield;
        if (!e.picks) {
          const cands = battleCards(s, this.reg, foe).filter((x) => isCreatureType(def(s, this.reg, x).type) && !this.selfUntargetable(x, controller, source));
          if (!cands.length || !shields.length) return false;
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: '相手のクリーチャーを選んでください', candidates: cands, min: 0, max: e.max, harmful: true };
            return true;
          }
          if (r.selected?.length) this.insertFront(...this.effectTasks(controller, source, [{ ...e, picks: r.selected }]));
          return false;
        }
        const r = this.takeResponse();
        const n = Math.min(e.picks.length, shields.length);
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `クリーチャーを置くシールドを${n}つ選んでください`, candidates: [...shields], min: n, max: n, harmful: true };
          return true;
        }
        (r.selected ?? []).forEach((shield, i) => {
          if (s.cards[e.picks![i]]?.zone !== 'battle') return;
          this.log(`${this.name(e.picks![i])} をシールドの上に表向きで置いた`, foe);
          this.placeOnShield(e.picks![i], shield);
        });
        return false;
      }
      case 'searchShowKeepOne': {
        const deck = s.players[controller].zones.deck;
        if (!e.shown) {
          const cands = deck.filter((x) => matchFilter(s, this.reg, x, e.filter));
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `相手に見せるカードを${e.max}枚まで選んでください`, candidates: cands, min: 0, max: Math.min(e.max, cands.length) };
            return true;
          }
          if (r.selected?.length) {
            this.log(`相手に見せた：${r.selected.map((x) => this.name(x)).join('、')}`, controller);
            this.insertFront(...this.effectTasks(controller, source, [{ ...e, shown: r.selected }]));
          } else this.insertFront(...this.effectTasks(controller, source, [{ type: 'shuffleDeck' }]));
          return false;
        }
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: '手札に加えるカードを1枚選んでください（相手には見せない）', candidates: e.shown, min: 1, max: 1 };
          return true;
        }
        this.moveCard(r.selected?.[0] ?? e.shown[0], 'hand');
        this.log('1枚を手札に加えた', controller);
        this.insertFront(...this.effectTasks(controller, source, [{ type: 'shuffleDeck' }]));
        return false;
      }
      case 'spergia': {
        const top = s.players[controller].zones.deck.slice(-3).reverse();
        if (!top.length) return false;
        this.log(`山札の上を表向きにした：${top.map((x) => this.name(x)).join('、')}`, controller);
        const spells = top.filter((x) => def(s, this.reg, x).type === 'spell' || def(s, this.reg, x).twin !== undefined);
        const gears = top.filter((x) => isCrossGear(def(s, this.reg, x)));
        const take = (ids: string[]): EffectDef => ({ type: 'move', target: { owner: 'self', zone: 'deck', count: 1, iids: ids, upTo: true }, to: 'hand' });
        const steps: EffectDef[] = [];
        if (spells.length) steps.push({ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, to: 'hand' }, take(spells));
        if (gears.length) steps.push({ type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1 }, to: 'hand' }, take(gears));
        steps.push({ type: 'orderDeckTop', iids: top });
        this.insertFront(...this.effectTasks(controller, source, steps));
        return false;
      }
      case 'orderDeckTop': {
        // 上に置く順：一番上にしたいものから選ぶ（done は上から順）
        const done = e.done ?? [];
        const left = e.iids.filter((x) => s.cards[x]?.zone === 'deck' && !done.includes(x));
        if (left.length > 1) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `山札の上に置くカードを、上から順に選んでください（${done.length + 1}枚目）`, candidates: left, min: 1, max: 1 };
            return true;
          }
          this.insertFront(...this.effectTasks(controller, source, [{ ...e, done: [...done, r.selected?.[0] ?? left[0]] }]));
          return false;
        }
        for (const x of [...done, ...left].reverse()) this.moveCard(x, 'deck', { toTop: true });
        return false;
      }
      case 'drawPerShieldTaken': {
        const n = (s.usedThisTurn ?? []).filter((k) => k.startsWith(`shieldtaken:${controller}:`)).length;
        if (n) this.insertFront(...this.effectTasks(controller, source, Array.from({ length: n }, (): EffectDef => ({ type: 'optional', effects: [{ type: 'draw', count: 1 }] }))));
        return false;
      }
      case 'paySuzaku': {
        const z = s.players[controller].zones;
        const paid = e.paid ?? [];
        if (paid.length >= e.count) return false;
        const kind = (x: string) => (s.cards[x].zone !== 'battle' ? s.cards[x].zone : def(s, this.reg, x).type === 'tamaseed' ? 'tamaseed' : isCreatureType(def(s, this.reg, x).type) ? 'creature' : '');
        const used = paid.map((x) => x.split(':')[0]);
        const cands = [...z.hand, ...z.shield, ...z.battle].filter((x) => x !== source && x !== e.keep && kind(x) && !used.includes(kind(x)));
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `墓地に置くカードを選んでください（${paid.length + 1}/${e.count}）`, candidates: cands, min: 1, max: 1 };
          return true;
        }
        const pick = r.selected?.[0] ?? cands[0];
        const mark = `${kind(pick)}:${pick}`;
        this.moveCard(pick, 'graveyard');
        this.insertFront(...this.effectTasks(controller, source, [{ ...e, paid: [...paid, mark] }]));
        return false;
      }
      case 'discardToCounter': {
        const attacker = s.combat?.attacker;
        const guard = battleCards(s, this.reg, controller).find((x) => def(s, this.reg, x).name.replace(/\s/g, '').includes(e.name));
        if (s.cards[source]?.zone !== 'hand' || !attacker || !guard) return false;
        this.moveCard(source, 'graveyard');
        this.emit({ type: 'CARD_DISCARDED', player: controller, iid: source });
        s.lastChosen = [guard];
        this.insertFront(...this.effectTasks(controller, source, [
          { type: 'cancelAttack' },
          { type: 'powerMod', target: { owner: 'self', zone: 'battle', count: 'all', iids: [guard] }, amount: e.amount },
          { type: 'fight', target: { owner: 'opponent', zone: 'battle', count: 'all', iids: [attacker] }, fighter: 'chosen' },
        ]));
        return false;
      }
      case 'foeMayCastThis': {
        const foe = other(controller);
        const spell = def(s, this.reg, source);
        // 破壊する相手がいなければ「その相手」もいない
        if (!e.shielded) {
          if (!s.lastChosen?.some((x) => s.cards[x]?.owner === foe)) return false;
          this.insertFront(...this.effectTasks(controller, source, [{ type: 'deckTopTo', count: 1, to: 'shield', who: 'opponent' }, { ...e, shielded: true }]));
          return false;
        }
        if (playRestriction(s, this.reg, foe, source, 'main')) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'confirm', player: foe, source, prompt: `${spell.name} を、コストを支払わずに唱えますか？` };
          return true;
        }
        if (!r.accept) return false;
        this.log(`${spell.name} をコストを支払わずに唱えた`, foe);
        // shortcut: カードは移動せず、呪文の効果だけを相手が使う
        this.emit({ type: 'SPELL_CAST', player: foe, iid: source });
        s.lastChosen = [];
        this.insertFront(...(spell.abilities ?? []).filter((ab) => ab.when === 'onCast').flatMap((ab) => this.abilityTasks(ab, foe, source)));
        return false;
      }
      case 'castEventSpell': {
        const iid = e.iid;
        if (!iid || s.cards[iid]?.zone !== 'graveyard') return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'confirm', player: controller, source, prompt: `${this.name(iid)} を、コストを支払わずに唱えますか？` };
          return true;
        }
        if (r.accept) this.useFree(controller, iid, 'deckBottom', undefined, true);
        return false;
      }
      case 'foeShieldPerBuried': {
        const foe = other(controller);
        const n = (s.lastChosen ?? []).filter((x) => s.cards[x]?.owner === foe && s.cards[x].zone === 'graveyard' && s.cards[x].buriedFromMana).length;
        const count = Math.min(n, s.players[foe].zones.shield.length);
        if (!count) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: foe, source, prompt: `墓地に置くシールドを${count}つ選んでください`, candidates: [...s.players[foe].zones.shield], min: count, max: count, harmful: true };
          return true;
        }
        for (const x of r.selected ?? []) this.moveCard(x, 'graveyard');
        return false;
      }
      case 'auraFollow': {
        const host = e.iid ? s.cards[e.iid]?.equippedTo : undefined;
        const me = s.cards[source];
        if (!host || e.iid === source || me?.zone !== 'battle' || !me.equippedTo || me.equippedTo === host) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'confirm', player: controller, source, prompt: `${this.name(source)} を ${this.name(host)} に付け替えますか？` };
          return true;
        }
        if (r.accept) me.equippedTo = host;
        return false;
      }
      case 'useShieldFaceUps': {
        const faceUps = (x: string) => [x, ...s.cards[x].under].filter((c) => s.cards[c].faceUp);
        const r = this.takeResponse();
        if (!e.iids) {
          const cands = s.players[controller].zones.shield.filter((x) => faceUps(x).length);
          if (!cands.length) return false;
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: '表向きのカードを使うシールドを選んでください', candidates: cands, min: 0, max: 1 };
            return true;
          }
          const pick = r.selected?.[0];
          if (pick) this.insertFront(...this.effectTasks(controller, source, [{ ...e, iids: faceUps(pick) }]));
          return false;
        }
        const left = e.iids.filter((x) => s.cards[x]?.zone === 'shield');
        if (!left.length) return false;
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: 'コストを支払わずに使うカードを選んでください', candidates: left, min: 0, max: 1 };
          return true;
        }
        const pick = r.selected?.[0];
        if (!pick) return false;
        // 重ねたカードは、束から抜き出して使う
        const shield = s.players[controller].zones.shield;
        const host = shield.find((x) => s.cards[x].under.includes(pick));
        if (host) {
          s.cards[host].under = s.cards[host].under.filter((x) => x !== pick);
          shield.unshift(pick);
        }
        this.insertFront(...this.effectTasks(controller, source, [{ ...e, iids: left.filter((x) => x !== pick) }]));
        this.useFree(controller, pick);
        return false;
      }
      case 'mayFaceUpDeckTop': {
        const top = s.players[controller].zones.deck.at(-1);
        if (!top || s.cards[top].faceUp) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'confirm', player: controller, source, prompt: `山札の一番上は ${this.name(top)}。このターン、表向きにしますか？` };
          return true;
        }
        if (r.accept) {
          s.cards[top].faceUp = true;
          this.log(`山札の一番上の ${this.name(top)} を表向きにした`, controller);
        }
        return false;
      }
      case 'cancelAttack': {
        // ブロック・バトル・ブレイクの段階を取り除く（攻撃の終わりの処理は残す）
        const before = s.queue.length;
        s.queue = s.queue.filter((t) => t.kind !== 'blockStep' && t.kind !== 'attackResolve' && t.kind !== 'directAttack' && !(t.kind === 'breakShields' && t.byAttack));
        if (s.queue.length !== before) {
          s.combat = null;
          this.log(`${this.name(source)}：攻撃を中止した`, controller);
        }
        return false;
      }
      case 'flipSelf': {
        const inst = s.cards[source];
        const d0 = inst && this.reg[inst.cardId];
        // 両面のあるカード（サイキック・クリーチャー、ドラグハート）だけ。リンク中は裏返さない
        if (!inst || inst.zone !== 'battle' || !d0?.psychic || inst.links?.length) return false;
        const want = e.to === 'toggle' ? !inst.flipped : e.to === 'back';
        // 3面のドラグハートは、裏面からもう一度裏返すと3面目になる
        const toThird = e.to === 'back' && !!inst.flipped && !inst.third && !!d0.psychic.third;
        if (!!inst.flipped === want && !toThird) return false;
        // 相手のドラグハートは龍解できない
        if (want && d0.typeLabel?.includes('ドラグハート') && activeStatics(s, this.reg).some((a) => a.static.type === 'cannotDragonSolve' && a.controller !== inst.owner)) return false;
        const before = this.name(source);
        inst.flipped = want;
        if (toThird) inst.third = true;
        else if (!want) delete inst.third;
        if (e.untap) inst.tapped = false;
        this.log(`${before} を裏返した：${this.name(source)}`, controller);
        // 龍解したウエポンは、装備から外れてクリーチャーになる
        if (want) delete inst.equippedTo;
        if (want) {
          // 表がクリーチャーでないカード（ドラグハート）は、裏返ってクリーチャーになる。このターンに出たものとして扱う
          if (!isCreatureType(d0.type)) inst.enteredTurn = s.turn;
          if (d0.typeLabel?.includes('サイキック')) (s.usedThisTurn ??= []).push(`awake:${source}`);
          this.triggerFrom(source, 'onAwaken');
          this.fireHyperspatialTriggers(inst.owner, source, true);
        }
        return false;
      }
      case 'destroyTopCard': {
        if (e.target) return this.withTargets(controller, source, e.target, '一番上のカードを取り除く', true, (iid) => ({ kind: 'effect', controller, source, effect: { type: 'destroyTopCard', iid, ...(e.to ? { to: e.to } : {}) } }));
        const top = e.iid ?? source;
        const to = e.to ?? 'graveyard';
        const inst = s.cards[top];
        if (inst?.zone !== 'battle') return false;
        // 下にカードがなければ、このクリーチャーが破壊される
        if (!inst.under.length) {
          this.insertFront({ kind: 'leave', iid: top, to, cause: e.to ? 'effect' : 'destroy' });
          return false;
        }
        const next = this.popTop(top);
        this.log(`${this.name(top)} の一番上のカードを${e.to === 'hand' ? '手札に戻した' : e.to ? 'マナゾーンに置いた' : '破壊した'}（${next ? this.name(next) : ''} が残る）`, controller);
        this.moveCard(top, to);
        if (!e.to) this.emit({ type: 'CREATURE_DESTROYED', player: inst.owner, iid: top });
        this.emit({ type: 'CREATURE_LEFT', player: inst.owner, iid: top, to });
        return false;
      }
      case 'skipBattle':
        if (s.combat) s.combat.noBattle = true;
        return false;
      case 'swapHandMana': {
        for (const p of e.who === 'both' ? [controller, opp] : [controller]) {
          const hand = handCards(s, p).filter((x) => x !== source);
          for (const x of [...s.players[p].zones.mana]) this.moveCard(x, 'hand');
          for (const x of hand) {
            this.moveCard(x, 'mana');
            if (s.cards[x].zone === 'mana') s.cards[x].tapped = true;
          }
          this.log(`${s.players[p].name} は手札とマナゾーンのカードをすべて入れ替えた`, p);
        }
        return false;
      }
      case 'redrawHand': {
        for (const p of e.who === 'both' ? [controller, opp] : [controller]) {
          const hand = handCards(s, p).filter((x) => x !== source);
          for (const x of hand) this.moveCard(x, 'deck', { toTop: true });
          this.shuffle(p);
          this.draw(p, hand.length);
          this.log(`${s.players[p].name} は手札を山札に加えてシャッフルし、${hand.length}枚引いた`, p);
        }
        return false;
      }
      case 'splitFate': {
        if (!e.picked) {
          // まず、効果を使うプレイヤーが選ぶ
          if (this.withTargets(controller, source, e.target, '選ぶ', true, () => undefined)) return true;
          this.insertFront(...this.effectTasks(controller, source, [{ ...e, picked: [...(s.lastChosen ?? [])] }]));
          return false;
        }
        const zones: ZoneName[] = [e.target.zone, ...(e.target.extraZones ?? [])];
        const picked = e.picked.filter((x) => s.cards[x] && zones.includes(s.cards[x].zone));
        if (!picked.length) return false;
        // 次に、持ち主がその中から手札に戻す1枚を選ぶ。残りは破壊（マナゾーンのカードは墓地）
        let keep = picked[0];
        if (picked.length > 1) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: s.cards[picked[0]].owner, source, prompt: `${this.name(source)}：手札に戻すカードを1枚選んでください（残りは${e.target.zone === 'battle' ? '破壊される' : '墓地に置かれる'}）`, candidates: picked, min: 1, max: 1 };
            return true;
          }
          keep = r.selected?.[0] ?? keep;
        }
        const tasks: Task[] = [];
        for (const iid of picked) {
          if (s.cards[iid].zone === 'battle') tasks.push({ kind: 'leave', iid, to: iid === keep ? 'hand' : 'graveyard', cause: iid === keep ? 'effect' : 'destroy' });
          else {
            this.moveCard(iid, iid === keep ? 'hand' : 'graveyard');
            this.log(`${this.name(iid)} を${iid === keep ? '手札に戻した' : '墓地に置いた'}`, controller);
          }
        }
        this.insertFront(...tasks);
        return false;
      }
      case 'castSelfTwin': {
        const d = def(s, this.reg, source);
        if (d.twin && s.cards[source]?.zone !== 'battle') this.playFree(controller, source, 'spell');
        return false;
      }
      case 'castOwnTwin': {
        const castFrom = (iid: string): void => {
          const d = def(s, this.reg, iid);
          if (!d.twin || s.cards[iid]?.zone !== 'battle') return;
          const restricted = playRestriction(s, this.reg, controller, iid, 'twin') ?? freeCastLocked(s, this.reg, controller, iid, 'twin');
          if (restricted) {
            this.log(`${d.twin.name}：${restricted}`, controller);
            return;
          }
          this.log(`${d.twin.name} を、バトルゾーンに置いたままコストを支払わずに唱える`, controller);
          this.emit({ type: 'SPELL_CAST', player: controller, iid, free: true });
          if (spellEffectsIgnored(s, this.reg, iid, 'twin')) return this.log(`${d.twin.name} の効果は無視される`, controller);
          this.insertFront(...(d.twin.abilities ?? []).filter((ab) => ab.when === 'onCast').flatMap((ab) => this.abilityTasks(ab, controller, iid)));
        };
        // 「自分のツインパクトクリーチャー1体の呪文側を」：選んだクリーチャーの呪文側
        if (e.target) return this.withTargets(controller, source, e.target, '呪文側を唱える', false, (iid) => castFrom(iid));
        castFrom(source);
        return false;
      }
      case 'atNextTurnStart':
      case 'atTurnEnd': {
        (s.delayed ??= []).push({ player: controller, source, turn: s.turn, effects: bindChosen(e.effects, s.lastChosen), ...(e.type === 'atNextTurnStart' ? { nextStart: true, ...(e.who ? { turnOf: other(controller) } : {}) } : {}) });
        return false;
      }
      case 'useAbilityOf': {
        const picked: string[] = [];
        const waiting = this.withTargets(controller, source, e.target, '能力を使う', false, (iid) => {
          picked.push(iid);
        });
        if (waiting) return true;
        if (e.all) {
          // それぞれの能力をすべて、自分のクリーチャーのものとして使う（条件は能力ごとに見る）
          for (const x of picked)
            for (const a of def(s, this.reg, x).abilities ?? [])
              if (a.when === e.when) this.addTrigger(controller, x, this.abilityTasks({ ...a, optional: true }, controller, x, x));
          return false;
        }
        const iid = picked[0];
        if (!iid || !s.cards[iid]) return false;
        // 「好きな数の自分のクリーチャーの能力を使う」：2体目以降は、それぞれの最初の能力を使う
        const others = picked.slice(1).flatMap((x) => {
          const extra = (def(s, this.reg, x).abilities ?? []).find((a) => a.when === e.when);
          return extra ? this.abilityTasks({ ...extra, condition: undefined }, controller, e.asSelf ? source : x) : [];
        });
        // 「その後、相手はそのカードを山札の下に置く」：能力を使った後（使える能力がなくても）
        const tail: Task[] = e.thenDeckBottom
          ? this.effectTasks(controller, source, [{ type: 'move', target: { owner: 'any', zone: 'graveyard', count: 'all', iids: [iid], anyZone: true }, to: 'deckBottom' }])
          : [];
        const usesJbig = (ab: TriggeredAbility) => JSON.stringify(ab.effects).includes('"jbig":true');
        const usable = (def(s, this.reg, iid).abilities ?? []).filter((a) => a.when === e.when && !a.effects.some((x) => x.type === 'manual') && !(e.jbig && usesJbig(a)));
        let ab = usable[0];
        // 使える能力が2つ以上あれば、どれを使うか選ぶ（「能力を1つ使う」）
        if (usable.length > 1) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(iid)} のどの能力を使いますか？`, options: usable.map((a, i) => `${i + 1}つ目の能力：${a.effects.map((x) => EFFECT_HINT[x.type] ?? '能力').join('・')}`) };
            return true;
          }
          ab = usable[Number(r.selected?.[0])] ?? ab;
        }
        if (!ab) {
          this.log(`${this.name(iid)}：使える能力がない`, controller);
          this.insertFront(...tail);
          return false;
        }
        this.log(`${this.name(iid)} の能力を使う`, controller);
        this.insertFront(...this.abilityTasks({ ...ab, condition: undefined }, controller, e.asSelf ? source : iid), ...others, ...tail);
        return false;
      }
      case 'godLink': {
        const me = s.cards[source];
        if (!me || me.zone !== 'battle' || me.godLinks?.length) return false;
        const heads = this.godLinkHeads(controller, source);
        if (!heads.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：G・リンクするゴッドを選んでください（リンクしないなら何も選ばない）`, candidates: heads, min: 0, max: 1, harmful: false };
          return true;
        }
        const head = r.selected?.[0];
        if (!head || !heads.includes(head)) return false;
        this.linkGod(head, source, controller);
        return false;
      }
      case 'godUnlink': {
        for (const p of [0, 1] as PlayerId[]) {
          if (e.who !== 'any' && (e.who === 'self') !== (p === controller)) continue;
          for (const h of [...s.players[p].zones.battle]) {
            if (!s.cards[h].godLinks?.length) continue;
            this.splitGodLink(h);
            this.log(`${this.name(h)} のG・リンクを外した`, controller);
          }
        }
        return false;
      }
      case 'swapGraveMana': {
        const P = s.players[controller];
        const grave = [...P.zones.graveyard];
        const manaZ = [...P.zones.mana];
        for (const g of grave) this.moveCard(g, 'mana');
        for (const m of manaZ) this.moveCard(m, 'graveyard');
        this.log(`墓地の${grave.length}枚とマナゾーンの${manaZ.length}枚を入れ替えた`, controller);
        return false;
      }
      case 'shieldForce': {
        const inst = s.cards[source];
        const shields = s.players[controller].zones.shield;
        if (!inst || inst.zone !== 'battle' || !shields.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：シールド・フォース。シールドを1つ選んでもよい（そのシールドがある間、能力が働く）`, candidates: [...shields], min: 0, max: 1, harmful: false };
          return true;
        }
        const pick = r.selected?.[0];
        if (pick && shields.includes(pick)) {
          inst.shieldForce = pick;
          this.log(`${this.name(source)}：シールド・フォースでシールドを1つ選んだ`, controller);
        }
        return false;
      }
      case 'dynamo': {
        if (s.cards[source]?.zone !== 'battle') return false;
        s.players[controller].dynamoUsedThisTurn = (s.players[controller].dynamoUsedThisTurn ?? 0) + 1;
        const amount = power(s, this.reg, source);
        const { dynamo: _d, ...kw } = def(s, this.reg, source).keywords ?? {};
        return this.withTargets(controller, source, { owner: 'self', zone: 'battle', count: 1, filter: { hasKeyword: 'dynamo', excludeSelf: true } }, 'パワーと能力を加える', false, (iid) => {
          const target: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', iids: [iid] };
          this.log(`ダイナモ：${this.name(source)} のパワー${amount}と能力を ${this.name(iid)} に加える`, controller);
          this.insertFront(...this.effectTasks(controller, source, [{ type: 'powerMod', target, amount }, ...(Object.keys(kw).length ? [{ type: 'grantKeyword' as const, target, keywords: kw }] : [])]));
        });
      }
      case 'shieldStack': {
        const stack = (s.lastChosen ?? []).filter((x) => s.cards[x]?.zone === 'shield');
        const cards = stack.flatMap((sh) => [...(e.toDeckTop ? [] : [sh]), ...s.cards[sh].under.filter((u) => !isCastleDef(this.reg[s.cards[u].cardId]))]);
        if (!cards.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：${e.toDeckTop ? '山札の一番上に置くカードを1枚選んでください' : '重ねたシールドの束'}`, candidates: cards, min: e.toDeckTop ? 1 : 0, max: 1 };
          return true;
        }
        const picked = e.toDeckTop ? r.selected?.[0] : undefined;
        if (!picked) return false;
        // shortcut: 一番上のシールドそのものは選べない。選べるようにするなら束の繰り上げがいる
        for (const sh of stack) s.cards[sh].under = s.cards[sh].under.filter((u) => u !== picked);
        s.cards[picked].zone = 'deck';
        s.players[controller].zones.deck.push(picked);
        this.log('束の中の1枚を、山札の一番上に置いた', controller);
        return false;
      }
      case 'shieldPlus': {
        const shields = s.players[controller].zones.shield;
        const deck = s.players[controller].zones.deck;
        if (!shields.length || !deck.length) return false;
        const under = (shield: string) => {
          const top = this.topOfDeck(controller);
          if (!top) return;
          deck.splice(deck.indexOf(top), 1);
          // 束の下のカードは、シールドゾーンの一覧には入れずにシールドに持たせる（1つのシールドと数える）
          s.cards[top].zone = 'shield';
          s.cards[top].faceUp = false;
          s.cards[shield].under.push(top);
        };
        if (e.each) {
          for (const sh of shields) under(sh);
          this.log(`山札の上から1枚ずつを、自分の各シールドの下に置いた`, controller);
          this.shieldPlusUsed(controller, source, [...shields]);
          return false;
        }
        // 「5枚まで」：先に枚数を選ぶ
        if (e.upTo && e.count > 1) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：シールドの下に置く枚数を選んでください`, options: Array.from({ length: e.count + 1 }, (_, i) => `${e.count - i}枚`) };
            return true;
          }
          const count = e.count - Number(r.selected?.[0] ?? 0);
          if (count > 0) this.insertFront(...this.effectTasks(controller, source, [{ type: 'shieldPlus', count }]));
          return false;
        }
        let target = shields[0];
        if (shields.length > 1) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：カードを下に置くシールドを1つ選んでください`, candidates: [...shields], min: 1, max: 1 };
            return true;
          }
          target = r.selected?.[0] ?? target;
        }
        for (let i = 0; i < e.count; i++) under(target);
        this.log(`山札の上から${e.count}枚を、シールド1つの下に置いた`, controller);
        this.shieldPlusUsed(controller, source, [target]);
        return false;
      }
      case 'handPlay': {
        const inst = s.cards[e.iid];
        if (!inst || (inst.zone !== 'hand' && inst.zone !== 'graveyard')) return false;
        if (e.ninja && s.combat?.ninjaUsed?.includes(controller)) return false;
        const key = e.onceKey ? `${controller}:${e.onceKey}` : undefined;
        if (key && s.combat?.usedKeys?.includes(key)) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'confirm', player: controller, source: e.iid, prompt: `${this.name(e.iid)} を、コストを支払わずに使いますか？` };
          return true;
        }
        if (!r.accept) return false;
        if (e.tapFaceDown) {
          const mana = this.faceDownUntapped(controller);
          if (mana.length < e.tapFaceDown) return false;
          for (const m of mana.slice(0, e.tapFaceDown)) s.cards[m].tapped = true;
        }
        if (e.ninja && s.combat) s.combat.ninjaUsed = [...(s.combat.ninjaUsed ?? []), controller];
        // 「自分のシノビの「ニンジャ・ストライク」能力を使った時」
        if (e.ninja) this.triggerOthers(e.iid, 'onNinjaStrike', controller);
        if (e.ninja || e.onceKey) this.emit({ type: 'CUT_IN', player: controller, iid: e.iid, label: e.ninja ? 'ニンジャ・ストライク' : e.onceKey! });
        if (key && s.combat) s.combat.usedKeys = [...(s.combat.usedKeys ?? []), key];
        // 逆転撃：次の自分のターンのはじめにマナを支払う
        if (e.debt) {
          const P = s.players[controller];
          P.debts = [...(P.debts ?? []), { amount: e.debt, source: this.name(e.iid) }];
          this.log(`次の自分のターンのはじめに${e.debt}マナを支払う（支払えなければ負ける）`, controller);
        }
        const d = def(s, this.reg, e.iid);
        if (isCreatureType(d.type) && d.type !== 'evolution') {
          this.log(`${d.name} をコストを支払わずに召喚する`, controller);
          this.emit({ type: 'CARD_PLAYED', player: controller, iid: e.iid });
          this.insertFront({ kind: 'enterBattle', player: controller, iid: e.iid, summoned: true, ...(e.endOfTurn ? { endOfTurn: e.endOfTurn } : {}) });
        } else this.useFree(controller, e.iid, e.spellAfter);
        return false;
      }
      case 'revealTopUse': {
        if (this.deckLookReplaced(controller)) return false;
        // 残りをすべてマナゾーンに置く（使ったカードの処理の後）
        if (e.rest) {
          const left = e.rest.filter((x) => s.cards[x]?.zone === 'deck');
          // 「残りを好きな順序で山札の下に置く」：2枚以上なら順序を選ぶ
          if (e.restTo === 'deckBottom' && left.length >= 2) {
            this.insertFront(...this.effectTasks(controller, source, [{ type: 'lookAtTop', count: left.length, pickCount: left.length, pickTo: 'deckBottom', restTo: 'deckBottom', from: left, ordered: true }]));
            return false;
          }
          for (const x of left) {
            if (e.restTo === 'deckBottom') this.moveCard(x, 'deck', { toTop: false });
            else this.moveCard(x, e.restTo);
          }
          if (left.length) this.log(`残りの${left.length}枚（${left.map((x) => this.name(x)).join('・')}）を${e.restTo === 'deckBottom' ? '山札の下' : ZONE_LABEL[e.restTo]}に置いた`, controller);
          return false;
        }
        const shown = e.from ?? s.players[controller].zones.deck.slice(-e.count).reverse();
        if (!e.from) this.log(`山札の上から${shown.length}枚を表向きにした：${shown.map((x) => this.name(x)).join('・') || 'なし'}`, controller);
        const costs = shown.map((x) => {
          const d = def(s, this.reg, x);
          return d.twin ? [d.cost, d.twin.cost] : [d.cost];
        });
        const distinct = !e.distinctCost || costs.every((c, i) => costs.every((c2, j) => i === j || !c.some((v) => c2.includes(v))));
        if (!distinct) this.log('コストが同じカードがあるので、使えない', controller);
        // ツインパクトで使う面（選んだ後に聞く）。決まった面の文明で「各文明1枚ずつ」を数える
        const sides = (e.sides ??= {});
        // 各文明のカードを1枚ずつ：文明を持たないカードは選べない
        const civsOf = (x: string) => {
          const d = def(s, this.reg, x);
          const side = sides[x];
          const civs = d.twin && side ? (side === 'twin' ? d.twin.civilizations : d.civilizations) : [...d.civilizations, ...(d.twin?.civilizations ?? [])];
          return [...new Set(civs)].filter((c) => c !== 'zero');
        };
        const cands = distinct ? shown.filter((x) => s.cards[x]?.zone === 'deck' && matchFilter(s, this.reg, x, e.filter, source) && (!e.perCiv || civsOf(x).length > 0)) : [];
        let picked: string[] = e.picked ?? [];
        if (cands.length && !e.picked) {
          const r = this.takeResponse();
          if (!r) {
            e.from = shown;
            const restLabel = e.restTo === 'deckBottom' ? '山札の下' : 'マナゾーン';
            const what = e.perCiv ? '各文明のカードを1枚ずつ（多色のカードはどれか1つの文明として数える）' : 'カードを好きな数';
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：コストを支払わずに使う${what}選んでください（残りは${restLabel}に置く）`, candidates: cands, min: 0, max: e.perCiv ? Math.min(cands.length, 5) : cands.length, harmful: false };
            return true;
          }
          picked = (r.selected ?? []).filter((x) => cands.includes(x));
          e.from = shown;
          e.picked = picked;
        }
        if (picked.length) {
          // 選んだツインパクトは、どちらの面で使うかを先に聞く（両方の面が条件に合う時だけ）
          for (const x of picked) {
            const d = def(s, this.reg, x);
            if (!d.twin || sides[x]) continue;
            const civOk = (civs: Civilization[]) => !e.perCiv || civs.some((c) => c !== 'zero');
            const mainOk = matchFilter(s, this.reg, x, e.filter ? ({ ...e.filter, twinMainOnly: true } as CardFilter) : undefined, source) && civOk(d.civilizations);
            const spellOk = !d.twin.missing && matchTwinSpellSide(s, this.reg, x, e.filter, source) && civOk(d.twin.civilizations);
            if (!(mainOk && spellOk)) {
              sides[x] = spellOk ? 'twin' : 'main';
              continue;
            }
            const r = this.takeResponse();
            if (!r) {
              const civ = (cs: Civilization[]) => (e.perCiv ? `・${cs.map((c) => CIV_LABEL[c]).join('/')}` : '');
              const mainLabel = isCreatureType(d.type) ? 'クリーチャー側' : '通常面';
              s.pending = {
                kind: 'chooseMode',
                player: controller,
                source: x,
                prompt: `${this.name(source)}：ツインパクト《${d.name}》をどちらの面で使いますか？`,
                options: [`${d.name}（${mainLabel}${civ(d.civilizations)}）`, `${d.twin.name}（呪文側${civ(d.twin.civilizations)}）`],
              };
              return true;
            }
            sides[x] = r.selected?.[0] === '1' ? 'twin' : 'main';
            this.log(`${d.name}：${sides[x] === 'twin' ? `呪文側（${d.twin.name}）` : 'クリーチャー側'}で使う`, controller);
          }
          // 選んだカードに別々の文明を割り当てられる分だけ使う（割り当てられないカードは使わない）
          if (e.perCiv) {
            const ok: string[] = [];
            for (const x of picked) if (civAssignable([...ok, x].map(civsOf))) ok.push(x);
            const dropped = picked.filter((x) => !ok.includes(x));
            if (dropped.length) this.log(`文明が重なるので使えない：${dropped.map((x) => this.name(x)).join('・')}`, controller);
            picked = ok;
          }
        }
        this.insertFront({ kind: 'effect', controller, source, effect: { ...e, picked: undefined, sides: undefined, from: shown, rest: shown.filter((x) => !picked.includes(x)) } });
        for (const x of [...picked].reverse()) this.useFree(controller, x, undefined, e.filter, false, sides[x]);
        return false;
      }
      case 'ninjaChange': {
        // ニンジャ・チェンジ：手札にあるこのクリーチャーと、自分のクリーチャー1体を入れ替えてもよい（バトルゾーンのクリーチャーは手札に戻り、このクリーチャーは同じタップの状態で出る）
        const inst = s.cards[e.iid];
        if (!inst || inst.zone !== 'hand' || s.combat?.ninjaUsed?.includes(controller)) return false;
        const cands = battleCards(s, this.reg, controller).filter((b) => matchFilter(s, this.reg, b, e.filter));
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source: e.iid, prompt: `ニンジャ・チェンジ：${this.name(e.iid)} と入れ替えるクリーチャーを選んでください（使わないなら選ばない）`, candidates: cands, min: 0, max: 1, harmful: false };
          return true;
        }
        const pick = r.selected?.[0];
        if (!pick || !cands.includes(pick)) return false;
        if (s.combat) s.combat.ninjaUsed = [...(s.combat.ninjaUsed ?? []), controller];
        this.log(`ニンジャ・チェンジ！ ${this.name(pick)} を手札に戻し、${this.name(e.iid)} を出す`, controller);
        this.emit({ type: 'CUT_IN', player: controller, iid: e.iid, label: 'ニンジャ・チェンジ' });
        this.emit({ type: 'CARD_PLAYED', player: controller, iid: e.iid });
        this.insertFront({ kind: 'leave', iid: pick, to: 'hand', cause: 'effect' }, { kind: 'enterBattle', player: controller, iid: e.iid, ...(s.cards[pick].tapped ? { tapped: true } : {}) });
        return false;
      }
      case 'payMana': {
        const pay = payMana(s, this.reg, controller, e.amount, e.civs ?? []);
        if (!pay) {
          this.log(`${this.name(source)}：${e.amount}マナを支払えない`, controller);
          if (e.else) this.insertFront(...this.effectTasks(controller, source, e.else));
          return false;
        }
        this.tapPay(pay);
        this.log(`${this.name(source)}：マナを${e.amount}枚タップして支払った`, controller);
        if (e.then) this.insertFront(...this.effectTasks(controller, source, e.then));
        return false;
      }
      case 'nextUseDiscount':
        (s.players[controller].useDiscounts ??= []).push({ amount: e.amount, min: e.min, ...(e.spellOnly ? { spellOnly: true } : {}), ...(e.civ ? { civ: e.civ } : {}), ...(e.altName ? { altName: e.altName } : {}), turn: s.turn });
        return false;
      case 'reorderGr': {
        const gz = s.players[controller].zones.grZone;
        const top = gz.slice(-e.count).reverse();
        if (top.length < 2) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, reveal: true, ordered: true, prompt: `${this.name(source)}：超GRの上に置く順に${top.length}枚すべて選ぶ（最後に選んだカードが一番上）`, candidates: top, min: top.length, max: top.length };
          return true;
        }
        const sel = (r.selected ?? []).filter((x) => top.includes(x));
        gz.splice(gz.length - top.length, top.length, ...top.filter((x) => !sel.includes(x)), ...sel);
        return false;
      }
      case 'peekTopVivid': {
        const iid = e.iid ?? this.topOfDeck(controller);
        if (!iid || s.cards[iid]?.zone !== 'deck') return false;
        if (def(s, this.reg, iid).altPlays?.some((a) => a.vivid)) {
          const r = this.takeResponse();
          if (!r) {
            e.iid = iid;
            s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：山札の上の ${this.name(iid)} をどうしますか？`, options: ['コストを支払わずに使う', '手札に加える'] };
            return true;
          }
          if (Number(r.selected?.[0]) === 0) {
            this.useFree(controller, iid);
            return false;
          }
        }
        this.moveCard(iid, 'hand');
        return false;
      }
      case 'auraFromMana': {
        const host = s.cards[source]?.equippedTo;
        if (!host || s.cards[host]?.zone !== 'battle') return false;
        const cands = s.players[controller].zones.mana.filter((x) => isAura(def(s, this.reg, x)) && def(s, this.reg, x).cost <= e.max);
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：マナゾーンから ${this.name(host)} に付けるオーラを選ぶ（選ばなくてもよい）`, candidates: cands, min: 0, max: 1 };
          return true;
        }
        const pick = r.selected?.[0];
        if (pick && cands.includes(pick)) this.insertFront({ kind: 'enterBattle', player: controller, iid: pick, equipTo: host, auraGrAsked: true });
        return false;
      }
      case 'gatherAuras':
      case 'moveAuraToOtherGr': {
        if (s.cards[source]?.zone !== 'battle') return false;
        const gather = e.type === 'gatherAuras';
        const cands = gather
          ? s.players[controller].zones.battle.filter((x) => isAura(def(s, this.reg, x)) && s.cards[x].equippedTo !== source)
          : battleCards(s, this.reg, controller).filter((x) => x !== s.cards[source].equippedTo && def(s, this.reg, x).typeLabel?.includes('GR'));
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：${gather ? 'このクリーチャーに付けるオーラを好きな枚数' : 'このオーラを付けるGRクリーチャーを'}選ぶ（選ばなくてもよい）`, candidates: cands, min: 0, max: gather ? cands.length : 1 };
          return true;
        }
        for (const x of (r.selected ?? []).filter((x) => cands.includes(x))) {
          const [aura, host] = gather ? [x, source] : [source, x];
          s.cards[aura].equippedTo = host;
          this.log(`${this.name(aura)} を ${this.name(host)} に付けた`, controller);
          this.auraAttached(aura);
        }
        return false;
      }
      case 'destroyHostAfterBlock': {
        const host = s.cards[source]?.equippedTo;
        if (!host) return false;
        const k = s.queue.findIndex((t) => t.kind === 'attackEnd');
        const leave: Task = { kind: 'leave', iid: host, to: 'graveyard', cause: 'destroy' };
        if (k >= 0) s.queue.splice(k, 0, leave);
        else this.insertFront(leave);
        return false;
      }
      case 'revealDistinctRaces': {
        if (this.deckLookReplaced(controller)) return false;
        const top = s.players[controller].zones.deck.slice(-e.count).reverse();
        if (!top.length) return false;
        const cands = top.filter((x) => isCreatureType(def(s, this.reg, x).type) && def(s, this.reg, x).races.length);
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, reveal: true, prompt: `${this.name(source)}：種族が異なるクリーチャーを好きな数選ぶ（公開：${top.map((x) => this.name(x)).join('、')}）`, candidates: cands, min: 0, max: cands.length };
          return true;
        }
        // 1体につき種族を1つ割り当て、すべて違う種族になる組だけを認める
        const fits = (ids: string[], used: string[] = []): boolean => !ids.length || def(s, this.reg, ids[0]).races.some((race) => !used.includes(race) && fits(ids.slice(1), [...used, race]));
        const picked: string[] = [];
        for (const x of r.selected ?? []) if (cands.includes(x) && fits([...picked, x])) picked.push(x);
        this.emit({ type: 'CARDS_REVEALED', player: controller, source, iids: top, picked, toLabel: '手札' });
        for (const x of picked) this.moveCard(x, 'hand');
        const rest = top.filter((x) => !picked.includes(x));
        if (rest.length) this.insertFront(...this.effectTasks(controller, source, [{ type: 'lookAtTop', count: rest.length, pickCount: rest.length, pickTo: 'deckBottom', restTo: 'deckBottom', from: rest, ordered: true }]));
        return false;
      }
      case 'chooseUntap': {
        const cands = e.candidates.filter((x) => s.cards[x]?.zone === 'battle' && s.cards[x].tapped);
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, prompt: `アンタップするクリーチャーを${e.max}体選んでください`, candidates: cands, min: Math.min(e.max, cands.length), max: Math.min(e.max, cands.length) };
          return true;
        }
        for (const x of (r.selected ?? []).filter((x) => cands.includes(x)).slice(0, e.max)) {
          this.untapCreature(x);
          s.untappedAtStart?.push(x);
        }
        return false;
      }
      case 'countOlUse': {
        const inst = s.cards[source];
        if (inst?.olUses?.turn === s.turn) {
          inst.olUses = { turn: s.turn, before: inst.olUses.after, after: inst.olUses.after + 1 };
          this.triggerFrom(source, 'onBuzzRenda');
        }
        return false;
      }
      case 'grSummon': {
        // 超GRゾーンの上から1枚ずつ召喚する（GRクリーチャーがなければ何もしない）
        const gz = s.players[controller].zones.grZone;
        const tasks: Task[] = [];
        for (const iid of gz.slice(-e.count).reverse()) tasks.push({ kind: 'enterBattle', player: controller, iid, summoned: true, ...(e.tapped ? { tapped: true } : {}), ...(e.endOfTurn ? { endOfTurn: e.endOfTurn } : {}), ...(e.speed ? { grant: { keywords: { speedAttacker: true }, by: controller } } : {}) });
        if (!tasks.length) this.log(`${this.name(source)}：超GRゾーンにカードがありません`, controller);
        else this.log(`GR召喚を${tasks.length}回する`, controller);
        s.lastChosen = tasks.map((t) => (t.kind === 'enterBattle' ? t.iid : ''));
        this.insertFront(...tasks);
        return false;
      }
      case 'afterAttack': {
        // 「その攻撃の後、〜」：攻撃の終わりの処理の直後に行う。攻撃中でなければすぐ行う
        const k = s.queue.findIndex((t) => t.kind === 'attackEnd');
        const tasks = this.effectTasks(controller, source, bindChosen(e.effects, s.lastChosen));
        if (k >= 0) s.queue.splice(k + 1, 0, ...tasks);
        else this.insertFront(...tasks);
        return false;
      }
      case 'unlockHyper':
        return this.withTargets(controller, source, e.target, 'ハイパーモードを解放する', false, (iid) => {
          s.cards[iid].hyper = true;
          this.log(`${this.name(iid)} のハイパーモードを解放`, controller);
        });
      case 'drawWhenDestroyed':
        return this.withTargets(controller, source, e.target, '破壊された時にカードを引く能力を与える', false, (iid) => {
          s.cards[iid].drawWhenDestroyed = { turn: s.turn, player: controller, draw: e.draw };
        });
      case 'protectBelowChosen': {
        const pick = (s.lastChosen ?? []).find((x) => s.cards[x]?.zone === 'battle');
        if (!pick) return false;
        s.turnStatics.push({ controller, source, static: { type: 'protectFromWeaker', below: power(s, this.reg, pick) }, untilNextTurnOf: controller });
        this.log(`${s.players[controller].name}は ${this.name(pick)} よりパワーが小さいクリーチャーに攻撃されない`, controller);
        return false;
      }
      case 'ownerChoose': {
        const target = e.iid ?? (s.lastChosen ?? [])[0];
        if (!target || s.cards[target]?.zone !== 'battle') return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: s.cards[target].owner, source, prompt: `${this.name(source)}：${this.name(target)} をどうしますか`, options: e.options.map((o) => o.label) };
          return true;
        }
        const opt = e.options[Number(r.selected?.[0] ?? 0)] ?? e.options[0];
        this.insertFront(...this.effectTasks(controller, source, opt.effects.map((x) => ('target' in x && typeof x.target === 'object' ? { ...x, target: { ...x.target, ref: undefined, iids: [target] } } : x)) as EffectDef[]));
        return false;
      }
      case 'deckSpellDuel': {
        const deck = s.players[controller].zones.deck;
        const spells = deck.filter((x) => def(s, this.reg, x).type === 'spell' && def(s, this.reg, x).cost <= e.maxCost);
        const r = this.takeResponse();
        if (!e.picked) {
          if (!spells.length) {
            this.shuffle(controller);
            return false;
          }
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: '表向きにする呪文を2枚まで選んでください', candidates: spells, min: 0, max: 2, harmful: false, reveal: true };
            return true;
          }
          const picked = r.selected ?? [];
          this.shuffle(controller);
          if (!picked.length) return false;
          this.insertFront(...this.effectTasks(controller, source, [{ ...e, picked }]));
          return false;
        }
        if (!r) {
          s.pending = { kind: 'selectCards', player: other(controller), source, prompt: '墓地に置く呪文を1枚選んでください', candidates: e.picked, min: 1, max: 1, harmful: false, reveal: true };
          return true;
        }
        const out = r.selected?.[0] ?? e.picked[0];
        this.moveCard(out, 'graveyard');
        const rest = e.picked.find((x) => x !== out);
        if (rest) this.playFree(controller, rest, 'spell');
        return false;
      }
      case 'stealSpells': {
        const foe = other(controller);
        const z = s.players[foe].zones;
        const cands = [...z.shield, ...z.hand];
        if (e.rest) {
          for (const x of e.rest) if (cands.includes(x)) this.moveCard(x, 'graveyard');
          return false;
        }
        const n = Math.min(e.count, cands.length);
        if (!n) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `相手のシールドか手札を${n}枚選んでください`, candidates: cands, min: n, max: n, harmful: true };
          return true;
        }
        const picks = r.selected ?? [];
        for (const x of picks) this.log(`${this.name(x)} を見せた`, foe);
        const spells = picks.filter((x) => def(s, this.reg, x).type === 'spell');
        for (const x of picks) if (!spells.includes(x)) this.moveCard(x, 'graveyard');
        this.insertFront(...this.effectTasks(controller, source, [...spells.map((x) => ({ type: 'playRevealed' as const, iid: x, as: 'spell' as const })), { ...e, rest: spells }]));
        return false;
      }
      case 'noUntapWhileSource':
        if (s.cards[source]?.zone !== 'battle') return false;
        return this.withTargets(controller, source, e.target, 'アンタップしないようにする', true, (iid) => {
          if (s.cards[iid]?.zone === 'battle') s.cards[iid].noUntapWhile = source;
        });
      case 'pickEachCivFromGrave': {
        const picked = (e.picked ??= []);
        const rest = (e.rest ??= ['light', 'water', 'darkness', 'fire', 'nature']);
        while (rest.length) {
          const cands = s.players[controller].zones.graveyard.filter((x) => !picked.includes(x) && def(s, this.reg, x).civilizations.includes(rest[0]));
          if (cands.length) {
            const r = this.takeResponse();
            if (!r) {
              s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：${CIV_LABEL[rest[0]]}のカードを1枚選んでください`, candidates: cands, min: 1, max: 1, harmful: false, reveal: true };
              return true;
            }
            picked.push(r.selected?.[0] && cands.includes(r.selected[0]) ? r.selected[0] : cands[0]);
          }
          rest.shift();
        }
        const creatures = picked.filter((x) => isCreatureType(def(s, this.reg, x).type));
        for (const x of picked) if (!creatures.includes(x)) this.moveCard(x, 'hand');
        if (creatures.length) this.insertFront(...this.effectTasks(controller, source, [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', iids: creatures }, to: 'battle' }]));
        return false;
      }
      case 'revealMatching': {
        if (this.deckLookReplaced(controller)) return false;
        const top = s.players[controller].zones.deck.slice(-e.count).reverse();
        if (!top.length) return false;
        this.log(`山札の上から${top.length}枚を表向きにした：${top.map((x) => this.name(x)).join('、')}`, controller);
        const hits = top.filter((x) => matchFilter(s, this.reg, x, e.filter, source));
        const others = top.filter((x) => !hits.includes(x));
        const allThen = e.allThen && top.every((x) => matchFilter(s, this.reg, x, e.allThen!.filter, source)) ? e.allThen.effects : [];
        const creatures = e.allBonus && !others.length ? hits.filter((x) => isCreatureType(def(s, this.reg, x).type)) : [];
        let out: string | undefined;
        if (creatures.length) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：出すクリーチャーを1体選んでください`, candidates: creatures, min: 1, max: 1, harmful: false, reveal: true };
            return true;
          }
          out = r.selected?.[0] && creatures.includes(r.selected[0]) ? r.selected[0] : creatures[0];
        }
        for (const x of hits) if (x !== out) this.moveCard(x, 'hand');
        const tasks = out ? this.effectTasks(controller, source, [{ type: 'move' as const, target: { owner: 'self' as const, zone: 'deck' as const, count: 'all' as const, iids: [out] }, to: 'battle' as const }]) : [];
        if (others.length) tasks.push(...this.effectTasks(controller, source, [{ type: 'buryOrdered' as const, iids: others, deckToo: true }]));
        tasks.push(...this.effectTasks(controller, source, allThen));
        this.insertFront(...tasks);
        return false;
      }
      case 'doubleNextEnterTrigger':
        s.doubleNextEnter = [...(s.doubleNextEnter ?? []).filter((p) => p !== controller), controller];
        return false;
      case 'borrowAbilities': {
        const x = s.lastChosen?.[0];
        if (!x || s.cards[source]?.zone !== 'battle' || s.cards[x]?.zone !== 'mana' || !matchFilter(s, this.reg, x, e.filter, source)) return false;
        const until = s.turn + (s.activePlayer === s.cards[source].owner ? 1 : 2);
        (s.cards[source].borrowed ??= []).push({ cardId: s.cards[x].cardId, until });
        this.log(`${this.name(source)} は ${this.name(x)} の能力を得た`, controller);
        return false;
      }
      case 'bottomThenEvolveSelf': {
        const bottom = s.players[controller].zones.deck[0];
        if (!bottom) return false;
        this.moveCard(bottom, 'graveyard');
        this.log(`山札の一番下の ${this.name(bottom)} を墓地に置いた`, controller);
        if (s.cards[bottom].zone === 'graveyard' && s.cards[source]?.zone === 'hand' && matchFilter(s, this.reg, bottom, e.filter, source)) {
          this.insertFront({ kind: 'enterBattle', player: controller, iid: bottom }, { kind: 'enterBattle', player: controller, iid: source, evolveOn: bottom });
        }
        return false;
      }
      case 'skipNextUntap':
        if (e.target)
          return this.withTargets(controller, source, e.target, '次にアンタップしない', true, (iid) => {
            s.cards[iid].skipUntap = true;
          });
        if (s.cards[source]?.zone === 'battle') s.cards[source].skipUntap = true;
        return false;
      case 'shuffleElement':
        return this.withTargets(controller, source, { owner: 'any', zone: 'battle', count: 1, element: true }, '山札に加える', true, (iid) => {
          const owner = s.cards[iid].owner;
          this.moveCard(iid, 'deck');
          this.shuffle(owner);
          const top = this.topOfDeck(owner);
          if (!top) return;
          const d = def(s, this.reg, top);
          s.cards[top].faceUp = true;
          this.log(`山札の上から ${d.name} を公開`, controller);
          if (d.type === 'spell') this.moveCard(top, 'deck', { toTop: false });
          else this.moveCard(top, 'battle');
        });
      case 'chooseNumber': {
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：数字を1つ選んでください`, options: Array.from({ length: e.max !== undefined ? e.max - (e.min ?? 0) + 1 : 16 }, (_, i) => String(i + (e.min ?? 0))) };
          return true;
        }
        s.chosenNumber = Number(r.selected?.[0] ?? 0) + (e.min ?? 0);
        this.log(`${this.name(source)}：数字「${s.chosenNumber}」を選んだ`, controller);
        return false;
      }
      case 'numberFromChosen': {
        const x = s.lastChosen?.[0];
        s.chosenNumber = x ? def(s, this.reg, x).cost : -1;
        return false;
      }
      case 'lookAtHand': {
        const hand = handCards(s, opp);
        this.log(`${s.players[opp].name} の手札を見た：${hand.map((x) => `${this.name(x)}（コスト${def(s, this.reg, x).cost}）`).join('、') || 'なし'}`, controller);
        return false;
      }
      case 'tapOrUntap': {
        // 選んだ後、1体ずつタップするかアンタップするかを聞く
        if (!e.iid)
          return this.withTargets(controller, source, e.target, 'タップまたはアンタップする', false, (iid) => ({ kind: 'effect', controller, source, effect: { ...e, iid } }));
        const inst = s.cards[e.iid];
        if (inst?.zone !== 'battle') return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：${this.name(e.iid)} をどうしますか？`, options: ['タップする', 'アンタップする'] };
          return true;
        }
        if (Number(r.selected?.[0]) === 0) this.setTapped(e.iid, controller);
        else if (!keywords(s, this.reg, e.iid).untapOnlyAtTurnStart) {
          this.untapCreature(e.iid);
          this.log(`${this.name(e.iid)} をアンタップ`, controller);
        }
        return false;
      }
      case 'millFoeUntilCreature': {
        const foe = other(controller);
        if (!e.chosen) {
          const deck = s.players[foe].zones.deck;
          let hit: string | undefined;
          for (let i = deck.length - 1; i >= 0 && !hit; i--) if (isCreatureType(def(s, this.reg, deck[i]).type)) hit = deck[i];
          if (hit) this.moveCard(hit, 'graveyard');
          this.shuffle(foe);
          if (!hit) return false;
          this.log(`${this.name(hit)} を墓地に置いた`, controller);
          e.chosen = hit;
        }
        const abs = (def(s, this.reg, e.chosen).abilities ?? []).filter((ab) => ab.when === 'onSummon' && !ab.who);
        if (!abs.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'confirm', player: controller, source, prompt: `${this.name(e.chosen)} の「出た時」の能力を使いますか？` };
          return true;
        }
        if (r.accept) this.insertFront(...abs.flatMap((ab) => this.abilityTasks(ab, controller, source)));
        return false;
      }
      case 'civPick': {
        const top = e.top ?? s.players[controller].zones.deck.slice(-e.count);
        e.top = top;
        const all: Civilization[] = ['light', 'water', 'darkness', 'fire', 'nature'];
        if (!e.civs) {
          this.log(`山札の上から ${top.map((x) => this.name(x)).join('・')} を見た`, controller);
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'chooseMode', player: controller, source, prompt: `文明を選んでください（${top.map((x) => this.name(x)).join('・')}）`, options: ['光', '水', '闇', '火', '自然'] };
            return true;
          }
          const first = all[Number(r.selected?.[0])] ?? 'light';
          e.civs = [first, ...(s.cards[source]?.zone === 'battle' && s.cards[source].enteredBySummon ? all.filter((c) => c !== first) : [])];
        }
        const civ = e.civs[0];
        const left = top.filter((x) => s.cards[x]?.zone === 'deck');
        if (!civ) {
          // 残りは好きな順序で山札の下（見た順）
          for (const x of left) this.moveCard(x, 'deck', { toTop: false });
          return false;
        }
        const cands = left.filter((x) => { const d = def(s, this.reg, x); return isCreatureType(d.type) && d.cost <= e.maxCost && d.civilizations.includes(civ); });
        let pick: string | undefined;
        if (cands.length) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：出すクリーチャーを選んでください`, candidates: cands, min: 0, max: 1, reveal: true };
            return true;
          }
          pick = r.selected?.[0];
        }
        const next: EffectDef = { ...e, civs: e.civs.slice(1) };
        this.insertFront(...(pick ? [{ kind: 'enterBattle', player: controller, iid: pick } as Task] : []), ...this.effectTasks(controller, source, [next]));
        return false;
      }
      case 'echoFoeHand': {
        const foe = other(controller);
        let iid = e.iid;
        if (!iid) {
          const hand = handCards(s, foe);
          if (!hand.length) return false;
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'chooseMode', player: controller, source, prompt: '相手の手札を見ないで1枚選んでください', options: hand.map((_, i) => `${i + 1}枚目`) };
            return true;
          }
          iid = hand[Number(r.selected?.[0])] ?? hand[0];
          this.moveCard(iid, 'hyperspatial');
          this.log(`${this.name(iid)} を超次元ゾーンに置いた`, controller);
          e.iid = iid;
        }
        const d = def(s, this.reg, iid);
        if (isCreatureType(d.type)) {
          if (s.cards[source]?.zone === 'battle') s.cards[source].becomes = { cardId: s.cards[iid].cardId, player: controller };
          return false;
        }
        if (d.type !== 'spell') return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'confirm', player: controller, source, prompt: `${d.name} をコストを支払わずに唱えますか？` };
          return true;
        }
        if (r.accept) this.useFree(controller, iid);
        return false;
      }
      case 'popcorn': {
        const foe = other(controller);
        if (!e.top) {
          e.top = s.players[foe].zones.deck.slice(-3).reverse();
          e.index = 0;
          e.picked = [];
          if (e.top.length) this.log(`${e.top.map((x) => this.name(x)).join('・')} を表向きにした`, foe);
        }
        while (e.index! < e.top.length) {
          const cost = def(s, this.reg, e.top[e.index!]).cost;
          const cands = battleCards(s, this.reg, foe).filter((x) => !e.picked!.includes(x) && def(s, this.reg, x).cost === cost);
          if (cands.length) {
            const r = this.takeResponse();
            if (!r) {
              s.pending = { kind: 'selectCards', player: controller, source, prompt: `コスト${cost}の相手のクリーチャーを選んでください`, candidates: cands, min: 0, max: 1 };
              return true;
            }
            if (r.selected?.[0]) e.picked!.push(r.selected[0]);
          }
          e.index!++;
        }
        for (const x of e.top) this.moveCard(x, 'deck', { toTop: false });
        this.insertFront(...e.picked!.map((x): Task => ({ kind: 'leave', iid: x, to: 'deck', cause: 'effect', toTop: false, byPlayer: controller })));
        return false;
      }
      case 'duelistLink': {
        const isMate = (x: string) => { const d = def(s, this.reg, x); return !!d.psychic && !!d.typeLabel?.includes('デュエルメイト') && d.races.includes(e.race); };
        const bz = s.players[controller].zones.battle;
        const holders = bz.filter((x) => s.cards[x].under.some(isMate));
        const pool = [...bz.filter((x) => !s.cards[x].flipped && isMate(x)), ...holders.flatMap((h) => s.cards[h].under.filter(isMate))];
        const cells: string[] = [];
        for (const x of pool) if (!cells.some((c) => this.reg[s.cards[c].cardId].name === this.reg[s.cards[x].cardId].name)) cells.push(x);
        if (cells.length < 3) return false;
        cells.length = 3;
        const top = cells.find((x) => bz.includes(x)) ?? cells[0];
        for (const h of holders) s.cards[h].under = s.cards[h].under.filter((u) => !cells.includes(u));
        const rest = cells.filter((c) => c !== top);
        for (const c of rest) {
          const k = bz.indexOf(c);
          if (k >= 0) bz.splice(k, 1);
          s.cards[c].zone = 'battle';
        }
        const inst = s.cards[top];
        if (!bz.includes(top)) {
          bz.push(top);
          inst.zone = 'battle';
          inst.enteredTurn = s.turn;
        }
        inst.links = rest;
        inst.flipped = true;
        this.log(`デュエリスト・リンク！ ${def(s, this.reg, top).name}`, controller);
        return false;
      }
      case 'foeManaZero':
        (s.manaZero ??= []).push({ player: other(controller), until: controller });
        return false;
      case 'breakAllButChosen': {
        const keep = s.lastChosen ?? [];
        const rest = s.players[other(controller)].zones.shield.filter((x) => !keep.includes(x));
        if (rest.length) this.insertFront({ kind: 'breakShields', breaker: controller, source, defender: other(controller), count: rest.length, chosen: rest });
        return false;
      }
      case 'markLeaveIfAttacked':
        for (const x of s.lastChosen ?? []) if (s.cards[x]?.zone === 'battle') s.cards[x].leaveAtTurnEnd = { turn: s.turn, how: e.destroy ? 'destroyIfAttacked' : 'deckBottomIfAttacked' };
        return false;
      case 'openToAttack':
        for (const x of s.lastChosen ?? []) if (s.cards[x]?.zone === 'battle') s.cards[x].attackOpen = { turn: s.turn, except: source };
        return false;
      case 'lockPair':
        for (const x of s.lastChosen ?? []) {
          if (s.cards[x]?.zone !== 'battle' || s.cards[source]?.zone !== 'battle') continue;
          (s.cards[x].lockPartners ??= []).push(source);
          (s.cards[source].lockPartners ??= []).push(x);
        }
        return false;
      case 'bottomAndRevive': {
        const who = e.who === 'self' ? controller : other(controller);
        const cands = battleCards(s, this.reg, who);
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${who === controller ? '自分' : '相手'}のクリーチャーを1体まで選んで山札の下に置く`, candidates: cands, min: 0, max: 1 };
          return true;
        }
        const pick = r.selected?.[0];
        if (!pick) return false;
        this.insertFront(
          { kind: 'leave', iid: pick, to: 'deck', cause: 'effect', toTop: false },
          ...this.effectTasks(who, source, [{ type: 'revealUntil', filter: { cardType: 'creature' }, count: 1, to: 'battle', restTo: 'shuffle' }]),
        );
        return false;
      }
      case 'revealPerHit': {
        const top = s.players[controller].zones.deck.slice(-e.count).reverse();
        const hits = top.filter((x) => matchFilter(s, this.reg, x, e.filter, source)).length;
        this.log(`${top.map((x) => this.name(x)).join('・')} を表向きにした`, controller);
        this.insertFront(...this.effectTasks(controller, source, [...Array.from({ length: hits }, () => e.effects).flat(), e.restTo ? { type: 'lookAtTop', count: top.length, pickCount: 0, pickTo: 'none', restTo: e.restTo } : { type: 'buryOrdered', iids: top, deckToo: true, deckOnly: true }]));
        return false;
      }
      case 'holdTappedBySource':
        for (const x of s.lastChosen ?? []) if (s.cards[x]?.zone === 'battle' && s.cards[source]?.zone === 'battle') s.cards[x].heldBy = source;
        return false;
      case 'unblockedDynamoBreak':
        // ブレイクの枚数は先に決まっているので、待っているブレイクに足す
        for (const t of s.queue) if (t.kind === 'breakShields' && t.byAttack && t.source === source) t.count += s.players[controller].dynamoUsedThisTurn ?? 0;
        return false;
      case 'revealSpellToCast': {
        const deck = s.players[controller].zones.deck;
        const found = [...deck].reverse().find((x) => matchFilter(s, this.reg, x, e.filter, source));
        if (found) deck.splice(deck.indexOf(found), 1);
        for (let i = deck.length - 1; i > 0; i--) {
          const [r, seed] = nextRandom(s.rngState);
          s.rngState = seed;
          const j = Math.floor(r * (i + 1));
          [deck[i], deck[j]] = [deck[j], deck[i]];
        }
        if (!found) return false;
        deck.unshift(found);
        this.log(`${this.name(found)} を表向きにした`, controller);
        s.lastChosen = [found];
        this.insertFront(...this.effectTasks(controller, source, [{ type: 'playFree', as: 'spell', target: { owner: 'self', zone: 'deck', count: 1, upTo: true, ref: 'chosen', anyZone: true } }]));
        return false;
      }
      case 'foePicksMyHand': {
        const hand = s.players[controller].zones.hand.filter((x) => x !== source);
        const picked: string[] = [];
        while (hand.length && picked.length < e.count) {
          const [r, seed] = nextRandom(s.rngState);
          s.rngState = seed;
          picked.push(...hand.splice(Math.floor(r * hand.length), 1));
        }
        s.lastChosen = picked;
        this.log(`${picked.map((x) => this.name(x)).join('・')} を表向きにした`, controller);
        return false;
      }
      case 'revealUntilPair': {
        const shown: string[] = [];
        let pair: string[] = [];
        for (const x of [...s.players[controller].zones.deck].reverse()) {
          const same = shown.find((y) => def(s, this.reg, y).name === def(s, this.reg, x).name);
          shown.push(x);
          if (same) {
            pair = [same, x];
            break;
          }
        }
        this.log(`山札の上から表向きにした：${shown.map((x) => this.name(x)).join('、')}`, controller);
        for (const x of pair) this.moveCard(x, 'hand');
        this.shuffle(controller);
        return false;
      }
      case 'shuffleInAndDraw': {
        if (!e.moved) {
          const moved = ([controller, other(controller)] as PlayerId[])
            .flatMap((p) => battleCards(s, this.reg, p))
            .filter((x) => !matchFilter(s, this.reg, x, { race: e.exceptRace }));
          if (moved.length)
            this.insertFront(...this.effectTasks(controller, source, [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 'all', iids: moved }, to: 'deckBottom' }, { ...e, moved }]));
          return false;
        }
        for (const p of [s.activePlayer, other(s.activePlayer)]) {
          const n = e.moved.filter((x) => s.cards[x]?.owner === p && s.cards[x].zone === 'deck').length;
          if (!n) continue;
          this.shuffle(p);
          this.draw(p, n);
        }
        return false;
      }
      case 'deckSameNameForChosen': {
        const names = (s.lastChosen ?? []).map((x) => def(s, this.reg, x).name);
        this.insertFront(...this.effectTasks(controller, source, [...names.map((nm): EffectDef => ({ type: 'move', target: { owner: 'self', zone: 'deck', count: 1, upTo: true, filter: { nameEquals: nm, cardType: 'creature' } }, to: 'battle' })), { type: 'shuffleDeck' }]));
        return false;
      }
      case 'gacha': {
        if (e.times <= 0) return false;
        const face = Math.floor(this.random() * 6);
        const [label, effects] = GACHA[e.kind][face];
        this.log(`${e.kind === 'dogiragon' ? 'ドギラゴン' : 'ドキンダム'}・ガチャ：${face + 1}.${label}`, controller);
        this.insertFront(...this.effectTasks(controller, source, effects), ...this.effectTasks(controller, source, [{ ...e, times: e.times - 1 }]));
        return false;
      }
      case 'colorlessExtraBreak': {
        const top = s.players[controller].zones.deck.slice(-3);
        const n = top.filter((x) => def(s, this.reg, x).civilizations.every((c) => c === 'zero')).length;
        this.log(`${top.map((x) => this.name(x)).join('・')} を表向きにした（無色${n}枚）`, controller);
        if (n) this.insertFront(...this.effectTasks(controller, source, [{ type: 'choose', target: { owner: 'self', zone: 'battle', count: n, filter: { cardType: 'creature' } } }, { type: 'grantKeyword', target: { ref: 'chosen', owner: 'self', zone: 'battle', count: 'all' }, keywords: { extraBreak: 1 } }]));
        return false;
      }
      case 'revealPick': {
        const top = s.players[controller].zones.deck.slice(-e.count).reverse();
        const picked = e.picked ?? [];
        const costOf = (x: string) => def(s, this.reg, x).cost;
        const spent = picked.reduce((a, x) => a + costOf(x), 0);
        const cands = top.filter((x) => !picked.includes(x) && (!e.filter || matchFilter(s, this.reg, x, e.filter, source)) && (e.budget === undefined || spent + costOf(x) <= e.budget) && (!e.distinctCost || !picked.some((y) => costOf(y) === costOf(x))));
        if (cands.length) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：${e.to === 'battle' ? '出す' : '手札に加える'}カードを1枚ずつ選んでください（選ばなければ終了）`, candidates: cands, min: 0, max: 1 };
            return true;
          }
          const x = r.selected?.[0];
          if (x) {
            this.insertFront(...this.effectTasks(controller, source, [{ ...e, picked: [...picked, x] }]));
            return false;
          }
        }
        for (const x of top)
          if (!picked.includes(x)) {
            if (e.restTo === 'deckBottom') this.moveCard(x, 'deck', { toTop: false });
            else this.moveCard(x, e.restTo);
            if (e.restFaceDown) s.cards[x].faceUp = false;
          }
        for (const x of picked) {
          if (e.to === 'hand') this.moveCard(x, 'hand');
          else this.insertFront({ kind: 'enterBattle', player: controller, iid: x });
        }
        return false;
      }
      case 'handUnderCreature': {
        const foe = other(controller);
        const cands = battleCards(s, this.reg, foe);
        const hand = s.players[foe].zones.hand;
        if (!cands.length || !hand.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: '手札をその下に置く相手のクリーチャーを選んでください', candidates: cands, min: 1, max: 1 };
          return true;
        }
        const host = r.selected?.[0];
        if (host) for (let i = 0; i < e.count && hand.length; i++) this.putUnder(hand[Math.floor(Math.random() * hand.length)], host, foe);
        return false;
      }
      case 'formerAurasToHand':
        for (const a of s.cards[s.cards[source]?.formerHost ?? source]?.formerAuras ?? []) if (s.cards[a] && s.cards[a].zone !== (e.to ?? 'hand')) this.moveCard(a, e.to ?? 'hand');
        return false;
      case 'grPickSummon': {
        const gz = s.players[controller].zones.grZone;
        const top = gz.slice(-e.count).reverse();
        if (!top.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：コストの合計が${e.budget}以下になるように召喚するクリーチャーを選ぶ`, candidates: top, min: 0, max: top.length };
          return true;
        }
        let left = e.budget;
        const picked = (r.selected ?? []).filter((x) => top.includes(x) && (left -= def(s, this.reg, x).cost) >= 0);
        // shortcut: 残りは元の順で下に置く。並べ替えを選ばせる必要が出たら buryOrdered のように問う
        for (const x of top.filter((x) => !picked.includes(x))) {
          gz.splice(gz.indexOf(x), 1);
          gz.unshift(x);
        }
        this.insertFront(...picked.map((iid): Task => ({ kind: 'enterBattle', player: controller, iid, summoned: true })));
        return false;
      }
      case 'formerUnderToHand':
        for (const u of s.cards[source]?.formerUnder ?? []) if (s.cards[u] && s.cards[u].zone !== 'hand') this.moveCard(u, 'hand');
        if (e.trigger) this.insertFront(...(s.cards[source]?.formerUnder ?? []).filter((u) => s.cards[u]?.zone === 'hand' && this.hasShieldTrigger(s.cards[u].owner, u)).map((iid): Task => ({ kind: 'shieldTrigger', player: s.cards[iid].owner, iid })));
        return false;
      case 'foeBuryFaceUp': {
        const foe = other(controller);
        const z = s.players[foe].zones;
        const cands = [...battleAndFields(s, this.reg, foe), ...z.shield.filter((x) => s.cards[x].faceUp), ...z.mana.filter((x) => s.cards[x].faceUp !== false)];
        const n = Math.min(e.count, cands.length);
        if (!n) return false;
        let picks = cands;
        if (cands.length > n) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: foe, source, prompt: `墓地に置く自分の表向きのカードを${n}枚選んでください`, candidates: cands, min: n, max: n, harmful: true };
            return true;
          }
          picks = r.selected ?? [];
        }
        this.insertFront(...picks.filter((x) => s.cards[x].zone === 'battle').map((x): Task => ({ kind: 'leave', iid: x, to: 'graveyard', cause: 'effect' })));
        for (const x of picks) if (s.cards[x].zone !== 'battle') this.moveCard(x, 'graveyard');
        return false;
      }
      case 'putDragheartCreature': {
        const cands = s.players[controller].zones.hyperspatial.filter((x) => {
          const back = this.reg[s.cards[x].cardId]?.psychic?.back;
          return !!back?.typeLabel?.includes('ドラグハート・クリーチャー') && back.cost <= e.maxCost;
        });
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：出すドラグハート・クリーチャーを選んでください`, candidates: cands, min: 1, max: 1, harmful: false, reveal: true };
          return true;
        }
        const iid = r.selected?.[0] ?? cands[0];
        s.lastChosen = [iid];
        this.insertFront({ kind: 'enterBattle', player: controller, iid, asBack: true, ...(e.keywords ? { grant: { keywords: e.keywords, by: controller } } : {}) });
        return false;
      }
      case 'announce':
        this.log(`${this.name(source)}：${e.text}`, controller);
        return false;
      case 'loseGame':
        this.gameOver(other(controller), `${this.name(source)} の効果`);
        return false;
      case 'putSelfFromHand':
        if (s.cards[source]?.zone === 'hand') this.insertFront({ kind: 'enterBattle', player: controller, iid: source });
        return false;
      case 'fight': {
        // 「その2体をバトルさせる」：直前に出した（選んだ）クリーチャーがこのクリーチャーのかわりにバトルする
        const fighter = e.fighter === 'chosen' ? (s.lastChosen ?? []).find((x) => s.cards[x]?.zone === 'battle') : e.fighter === 'event' ? e.iid : e.fighter === 'equipHost' ? s.cards[source]?.equippedTo : source;
        if (!fighter || s.cards[fighter]?.zone !== 'battle') return false;
        const attacker = this.godHead(fighter);
        return this.withTargets(controller, source, e.target, 'バトルさせる', true, (iid) => {
          if (iid !== attacker) this.insertFront({ kind: 'battle', attacker, defender: iid });
        });
      }
      case 'fightPair': {
        // 「自分と相手のクリーチャーを1体ずつ選ぶ。その2体をバトルさせる」
        if (e.eachSide) {
          const side = e.mine ? opp : controller;
          const cands = battleCards(s, this.reg, side).filter((x) => side === controller ? matchFilter(s, this.reg, x, e.ownFilter, source) : !isUntargetable(s, this.reg, x));
          if (!cands.length || (e.mine && s.cards[e.mine]?.zone !== 'battle')) return false;
          let pick = cands[0];
          if (cands.length > 1) {
            const r = this.takeResponse();
            if (!r) {
              s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：バトルさせる${side === controller ? '自分' : '相手'}のクリーチャーを1体選んでください`, candidates: cands, min: 1, max: 1 };
              return true;
            }
            pick = r.selected?.[0] ?? pick;
          }
          if (!e.mine) this.insertFront(...this.effectTasks(controller, source, [{ ...e, mine: pick }]));
          else this.insertFront({ kind: 'battle', attacker: e.mine, defender: pick });
          return false;
        }
        // 2体を選んでバトルさせる（1体しかいなければバトルしない）
        const r = this.takeResponse();
        const cands = targetCandidates(s, this.reg, controller, e.target, source);
        if (cands.length < 2) {
          this.log(`${this.name(source)}：バトルさせるクリーチャーが2体いません`, controller);
          return false;
        }
        let pair = cands.slice(0, 2);
        if (cands.length > 2) {
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：バトルさせるクリーチャーを2体選んでください`, candidates: cands, min: 2, max: 2 };
            return true;
          }
          pair = r.selected ?? pair;
        }
        this.insertFront({ kind: 'battle', attacker: pair[0], defender: pair[1] });
        return false;
      }
      case 'gachinko': {
        // 互いに山札の上を公開してコストを比べ、公開したカードは山札の下へ
        const reveal = (p: PlayerId): [string | null, number] => {
          const top = this.topOfDeck(p);
          if (!top) return [null, -1];
          const td = def(s, this.reg, top);
          const cost = e.power ? (isCreatureType(td.type) ? (td.power ?? 0) : 0) : this.gachinkoCost(p, top);
          this.log(`${e.power ? 'パワー・' : ''}ガチンコ・ジャッジ：${s.players[p].name} は ${this.name(top)}（${e.power ? 'パワー' : 'コスト'}${cost}）を公開`, controller);
          this.triggerFrom(top, 'onGachinkoShown');
          this.gachinkoBottom(p, top);
          return [top, cost];
        };
        const [myCard, mine] = reveal(controller);
        const [theirCard, theirs] = reveal(opp);
        const win = mine >= 0 && mine >= theirs;
        if (win && e.winPlay && myCard && isCreatureType(def(s, this.reg, myCard).type))
          this.insertFront(...this.effectTasks(controller, source, [{ type: 'optional', effects: [{ type: 'playRevealed', iid: myCard, as: 'creature', confirmed: true }, { type: 'selfAction', action: 'toHand' }] }]));
        if (win && e.winUse && myCard) {
          const d = def(s, this.reg, myCard);
          if (isCreatureType(d.type) || d.type === 'spell') this.insertFront(...this.effectTasks(controller, source, [{ type: 'playRevealed', iid: myCard, as: d.type === 'spell' ? 'spell' : 'creature', confirmed: true }]));
        }
        if (win && myCard) this.triggerFrom(myCard, 'onGachinkoWon');
        if (win) this.gachinkoWonBy(controller);
        this.log(`ガチンコ・ジャッジに${win ? '勝った' : '負けた'}`, controller);
        this.emit({ type: 'GACHINKO_JUDGE', player: controller, power: e.power, mine: myCard, theirs: theirCard, myValue: mine, theirValue: theirs, win });
        if (win) this.insertFront(...this.effectTasks(controller, source, e.then));
        else if (e.lose) this.insertFront(...this.effectTasks(controller, source, e.lose));
        return false;
      }
      case 'flipShieldFace':
        return this.withTargets(controller, source, e.target, '表向き・裏向きを入れ替える', false, (iid) => {
          if (s.cards[iid]?.zone !== 'shield' && s.cards[iid]?.zone !== 'mana') return;
          s.cards[iid].faceUp = !s.cards[iid].faceUp;
          this.log(`${ZONE_LABEL[s.cards[iid].zone]}のカードを${s.cards[iid].faceUp ? '表向き' : '裏向き'}にした`, controller);
        });
      case 'destroyAttackTarget': {
        const t = s.combat?.target;
        if (t?.kind === 'creature') this.insertFront(...this.effectTasks(controller, source, [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', iids: [t.iid] } }]));
        return false;
      }
      case 'uncrossAll':
        for (const p of s.players) for (const b of p.zones.battle) if (s.cards[b].equippedTo && isCrossGear(this.reg[s.cards[b].cardId])) delete s.cards[b].equippedTo;
        this.log('クロスギアをすべてクリーチャーから外した', controller);
        return false;
      case 'millDestroyCheaper': {
        const target = s.lastChosen?.[0];
        const top = this.topOfDeck(controller);
        if (!top) return false;
        this.moveCard(top, 'graveyard');
        this.log(`${this.name(top)} を山札の上から墓地へ`, controller);
        if (target && s.cards[target]?.zone === 'battle' && def(s, this.reg, target).cost < def(s, this.reg, top).cost) this.insertFront(...this.effectTasks(controller, source, [{ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', iids: [target] } }]));
        return false;
      }
      case 'crossFormerGears': {
        const gears = (s.cards[source]?.formerGears ?? []).filter((g) => s.cards[g]?.zone === 'battle');
        if (!gears.length) return false;
        return this.withTargets(controller, source, { owner: 'self', zone: 'battle', count: 1, upTo: true }, 'クロスする', false, (iid) => {
          for (const g of gears) this.crossGear(g, iid, controller);
        });
      }
      case 'askDiscardShield': {
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'confirm', player: controller, source, prompt: `${this.name(source)}：手札を捨てるかわりに、このクリーチャーを破壊しますか？` };
          return true;
        }
        this.insertFront(r.accept && s.cards[source]?.zone === 'battle' ? { kind: 'leave', iid: source, to: 'graveyard', cause: 'destroy' } : { kind: 'effect', controller: e.by.controller, source: e.by.source, effect: e.effect, shieldAsked: true });
        return false;
      }
      case 'swapBlocker': {
        const b = s.lastChosen?.find((x) => s.cards[x]?.zone === 'battle' && s.cards[x].owner === controller);
        if (!s.combat || !b) return false;
        s.combat.target = { kind: 'creature', iid: b };
        s.combat.blocker = b;
        this.log(`${this.name(b)} がかわりにバトルする`, controller);
        return false;
      }
      case 'gearAndHost': {
        let host: string | undefined;
        const target: TargetSpec = { owner: e.owner, zone: 'battle', count: 1, element: true, filter: { typeLabelIncludes: 'クロスギア' } };
        return this.withTargets(controller, source, target, e.to === 'hand' ? '手札に戻す' : '墓地に置く', e.to === 'graveyard', (iid) => {
          host = s.cards[iid].equippedTo;
          const hit = host && s.cards[host]?.zone === 'battle' && (e.maxPower === undefined || power(s, this.reg, host) <= e.maxPower) ? host : undefined;
          this.insertFront({ kind: 'leave', iid, to: e.to, cause: 'effect' });
          return hit ? { kind: 'leave', iid: hit, to: e.to, cause: e.to === 'hand' ? 'effect' : 'destroy' } : undefined;
        });
      }
      case 'forceBlock': {
        if (e.chosen) {
          const b = s.lastChosen?.[0];
          if (s.combat && b) Object.assign(s.combat, { forcedBlocker: b, onlyForced: true });
          return false;
        }
        if (s.combat && s.cards[source]?.zone === 'battle' && s.cards[source].owner !== s.combat.attackingPlayer) s.combat.forcedBlocker = source;
        return false;
      }
      case 'conditional': {
        const ok = evalCondition(s, this.reg, controller, e.condition, false, source);
        this.insertFront(...this.effectTasks(controller, source, ok ? e.then : (e.else ?? [])));
        return false;
      }
      case 'chooseOne': {
        // 「このターンにこの能力で選んでいないもの」：選んだものは番号で覚える
        const usedKey = (i: number) => `opt:${source}:${i}`;
        if (e.unchosenThisTurn || e.unchosenThisGame) {
          const used = e.unchosenThisGame ? s.usedThisGame : s.usedThisTurn;
          const options = e.options.map((o, i) => ({ ...o, id: o.id ?? i })).filter((o) => !used?.includes(usedKey(o.id)));
          if (!options.length) return false;
          e.options = options;
        }
        const r = this.takeResponse();
        if (!r) {
          const times = e.times && e.times > 1 ? `（あと${e.times}回）` : '';
          // 「〜があれば、両方選んでもよい」：条件を満たしている時だけ、すべて選ぶ選択肢を足す
          const bothIf: Condition | undefined = e.bothIf ?? (s.cards[source] && def(s, this.reg, source).keywords?.oniTimeChooseBoth ? { type: 'compare', left: { who: 'any', zone: 'shield' }, op: '<=', right: 6 } : undefined);
          const both = bothIf && evalCondition(s, this.reg, controller, bothIf, false, source) ? [e.options.length === 2 ? '両方選ぶ' : 'すべて選ぶ'] : [];
          s.pending = { kind: 'chooseMode', player: e.chooser === 'opponent' ? other(controller) : controller, source, prompt: `${this.name(source)}：次の中から1つ選ぶ${times}`, options: [...e.options.map((o) => o.label), ...both] };
          return true;
        }
        const idx = Number(r.selected?.[0]);
        if (idx === e.options.length) {
          this.log(`${this.name(source)}：すべての選択肢を選んだ`, controller);
          this.insertFront(...this.effectTasks(controller, source, e.options.flatMap((o) => o.effects)));
          return false;
        }
        const opt = e.options[idx];
        if (e.unchosenThisTurn) (s.usedThisTurn ??= []).push(usedKey(opt.id!));
        if (e.unchosenThisGame) (s.usedThisGame ??= []).push(usedKey(opt.id!));
        this.log(`${this.name(source)}：「${opt.label}」を選んだ`, controller);
        const left = (e.times ?? 1) - 1;
        const options = e.distinct ? e.options.filter((_, i) => i !== idx) : e.options;
        const again: EffectDef[] = left > 0 && options.length ? [{ ...e, options, times: left, bothIf: undefined }] : [];
        this.insertFront(...this.effectTasks(controller, source, [...opt.effects, ...again]));
        return false;
      }
      case 'lookAtTop':
        if (this.deckLookReplaced(controller)) return false;
        return this.lookAtTop(controller, source, e.countOf ? { ...e, countOf: undefined, count: countQuantity(s, this.reg, controller, e.countOf, true, source) } : e);
      case 'pickAttackTarget': {
        if (!s.combat) return false;
        const cands = battleCards(s, this.reg, controller).filter((x) => s.cards[x].tapped && isCreatureType(def(s, this.reg, x).type));
        if (!cands.length) {
          s.combat.target = { kind: 'player' };
          return false;
        }
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: '攻撃先を選んでください（選ばなければ自分への攻撃）', candidates: cands, min: 0, max: 1 };
          return true;
        }
        const to = r.selected?.[0];
        s.combat.target = to && cands.includes(to) ? { kind: 'creature', iid: to } : { kind: 'player' };
        return false;
      }
      case 'redirectAttack': {
        if (!s.combat) return false;
        const cands = s.players[controller].zones.battle.filter((x) => x === e.iid || (s.cards[x].tapped && isCreatureType(def(s, this.reg, x).type)));
        const r = cands.length > 1 ? this.takeResponse() : { selected: cands };
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：新しい攻撃先を選んでください`, candidates: cands, min: 1, max: 1, harmful: false };
          return true;
        }
        const to = r.selected?.[0];
        if (to && cands.includes(to)) {
          s.combat.target = { kind: 'creature', iid: to };
          this.log(`攻撃先を ${this.name(to)} に変えた`, controller);
        }
        return false;
      }
      case 'putSelfOnto': {
        if (s.cards[source]?.zone !== 'hand') return false;
        const cands = s.players[controller].zones.battle.filter((x) => (!e.event || x === e.iid) && isCreatureType(def(s, this.reg, x).type) && matchFilter(s, this.reg, x, e.filter, source));
        if (!cands.length) return false;
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：上に置くクリーチャーを選んでください（置かないなら選ばずに決定）`, candidates: cands, min: 0, max: 1, harmful: false };
          return true;
        }
        const on = r.selected?.[0];
        if (on && cands.includes(on)) this.insertFront({ kind: 'enterBattle', player: controller, iid: source, evolveOn: on, paid: false });
        return false;
      }
      case 'becomeChosen': {
        const pick = (s.lastChosen ?? []).find((x) => s.cards[x] && matchFilter(s, this.reg, x, e.filter, source));
        const inst = s.cards[source];
        if (!pick || inst?.zone !== 'battle') return false;
        const name = def(s, this.reg, pick).name;
        inst.becomes = { cardId: s.cards[pick].cardId, player: controller, ...(e.thisTurn ? { thisTurn: true } : {}) };
        this.log(`${this.reg[inst.cardId].name} は${e.thisTurn ? 'ターンの終わりまで' : `次の${s.players[controller].name}のターンのはじめまで`}《${name}》になった`, controller);
        return false;
      }
      case 'lockAttackUpToChosenCost': {
        const pick = (s.lastChosen ?? []).find((x) => s.cards[x]);
        if (!pick) return false;
        s.turnStatics.push({ controller, source, static: { type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'opponent', filter: { cardType: 'creature', maxCost: def(s, this.reg, pick).cost } } }, untilNextTurnOf: controller });
        this.log(`${this.name(pick)} 以下のコストの相手のクリーチャーは、次の${s.players[controller].name}のターンのはじめまで攻撃できない`, controller);
        return false;
      }
      case 'enterFromGrave':
        this.insertFront(...e.iids.filter((x) => s.cards[x]?.zone === 'graveyard' && isCreatureType(def(s, this.reg, x).type)).map((x): Task => ({ kind: 'enterBattle', player: s.cards[x].owner, iid: x, paid: false })));
        return false;
      case 'castManaTwins': {
        const picked = (e.picked ??= []);
        for (let k = e.asked ?? 0; k < 2; k++) {
          const who = k === 0 ? controller : other(controller);
          const mana = s.players[who].zones.mana;
          const cands = mana.filter((x) => {
            const d = def(s, this.reg, x);
            return !!d.twin && !d.twin.missing && d.twin.cost <= mana.length;
          });
          if (!cands.length) continue;
          const r = this.takeResponse();
          if (!r) {
            e.asked = k;
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：${s.players[who].name}のマナゾーンから唱える呪文を1枚まで選んでください`, candidates: cands, min: 0, max: 1, harmful: false, reveal: true };
            return true;
          }
          const pick = r.selected?.[0];
          if (pick && cands.includes(pick)) picked.push(pick);
          e.asked = k + 1;
        }
        if (!picked.length) return false;
        // 2枚なら唱える順を選ぶ
        if (picked.length > 1) {
          const r = this.takeResponse();
          if (!r) {
            e.asked = 2;
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：先に唱える呪文を選んでください`, candidates: [...picked], min: 1, max: 1, harmful: false, reveal: true };
            return true;
          }
          if (r.selected?.[0] === picked[1]) picked.reverse();
        }
        // 後ろから積む（唱え終わった後に、墓地からエレメント側を出す）
        this.insertFront(...this.effectTasks(controller, source, [{ type: 'enterFromGrave', iids: [...picked] }]));
        for (const x of [...picked].reverse()) this.useFree(controller, x, undefined, undefined, true, 'twin');
        return false;
      }
      case 'mekuraidDone': {
        const s = this.s;
        const all = [...s.players[0].zones.battle, ...s.players[1].zones.battle, ...castleShields(s, this.reg, 0), ...castleShields(s, this.reg, 1)];
        for (const b of all) this.triggerFrom(b, 'onMekuraid', (ab) => this.whoMatches(ab.who, s.cards[b].owner, controller), source);
        return false;
      }
      case 'powerMod': {
        // 「自分の墓地にあるクリーチャー1体につき-1000」：使った時の数で決める
        let base = e.perCount ? e.amount * countQuantity(s, this.reg, controller, e.perCount, true, source) : e.amount;
        if (e.lessChosenPower) base = -(s.lastChosen ?? []).filter((x) => s.cards[x]).reduce((a, x) => a + (def(s, this.reg, x).power ?? 0), 0);
        if (e.addChosenPower) base = (s.lastChosen ?? []).filter((x) => s.cards[x]).reduce((a, x) => a + power(s, this.reg, x), 0);
        // 「こうして墓地に置いた魔導具カード1枚につき」
        if (e.perChosen) base = e.amount * (s.lastChosen ?? []).filter((x) => s.cards[x] && matchFilter(s, this.reg, x, e.perChosen, source, true)).length;
        const apply = (iid: string) => {
          const inst = s.cards[iid];
          const amount = e.double ? power(s, this.reg, iid) : base;
          if (amount < 0 && inst.owner !== controller && (def(s, this.reg, source).type === 'spell' || s.queue.some((t) => t.kind === 'spellToGrave' && t.iid === source))) inst.foeSpellWeakened = s.turn;
          if (e.thisBattle) inst.battleMod = (inst.battleMod ?? 0) + amount;
          else if (e.untilLeave) inst.powerModLasting = (inst.powerModLasting ?? 0) + amount;
          else if (e.untilNextTurn) {
            inst.powerModUntil = { ...inst.powerModUntil, [controller]: (inst.powerModUntil?.[controller] ?? 0) + amount };
          } else inst.powerModTurn += amount;
          this.log(`${this.name(iid)} のパワー${amount >= 0 ? '+' : ''}${amount}`, controller);
        };
        if (e.target === 'self') {
          if (s.cards[source]?.zone === 'battle') apply(source);
          return false;
        }
        return this.withTargets(controller, source, e.target, `パワー${e.amount >= 0 ? '+' : ''}${e.amount}する`, e.amount < 0, apply);
      }
      case 'grantKeyword': {
        const apply = (iid: string) => {
          const inst = s.cards[iid];
          if (e.thisAttack) inst.attackGrant = Object.keys(e.keywords) as (keyof typeof e.keywords)[];
          if (e.untilLeave) {
            inst.keywordsLasting = { ...inst.keywordsLasting, ...e.keywords };
            this.log(`${this.name(iid)} は能力を得た`, controller);
          } else if (e.untilNextTurn) {
            const prev = inst.keywordsUntil?.player === controller ? inst.keywordsUntil.keywords : {};
            inst.keywordsUntil = { keywords: { ...prev, ...e.keywords }, player: controller };
            this.log(`${this.name(iid)} は次の${s.players[controller].name}のターンのはじめまで能力を得た`, controller);
          } else {
            // 「相手のカードによる攻撃できない効果を無視して攻撃できる」クリーチャーには、攻撃の制限を与えない
            const add = controller !== inst.owner && inst.zone === 'battle' && ignoresAttackLocks(s, this.reg, iid) ? withoutAttackLocks(e.keywords) : e.keywords;
            // 「シールドをさらに1つブレイクする」は、重ねて得た分だけ増える
            const extra = (inst.keywordsTurn?.extraBreak ?? 0) + (add.extraBreak ?? 0);
            inst.keywordsTurn = { ...(inst.keywordsTurn ?? {}), ...add, ...(extra ? { extraBreak: extra } : {}) };
            this.log(`${this.name(iid)} はこのターン能力を得た`, controller);
          }
        };
        if (e.target === 'self') {
          if (s.cards[source]?.zone === 'battle') apply(source);
          return false;
        }
        return this.withTargets(controller, source, e.target, '能力を与える', false, apply);
      }
      case 'move': {
        const prev = s.lastChosen;
        const waiting = this.execMove(controller, source, e);
        if (!waiting && e.keepChosen) s.lastChosen = prev;
        return waiting;
      }
      case 'foeTappedToPile': {
        const pile = battleCards(s, this.reg, other(controller)).filter((x) => s.cards[x].tapped);
        this.insertFront(...pile.map((iid): Task => ({ kind: 'leave', iid, to: 'shield', cause: 'effect', by: source, byPlayer: controller, shieldTop: true, pile })));
        if (pile.length) this.log(`${this.name(source)}：タップしているクリーチャー${pile.length}体を1つのシールドにまとめる`, controller);
        return false;
      }
      case 'millUntil': {
        const p = e.who === 'self' ? controller : opp;
        for (let hits = 0; hits < e.count; ) {
          const top = this.topOfDeck(p);
          if (!top) break;
          if (matchFilter(s, this.reg, top, e.filter, source)) hits++;
          this.moveCard(top, 'graveyard');
        }
        return false;
      }
      case 'ownerSacrifice': {
        const owner = e.iid ? s.cards[e.iid]?.owner : undefined;
        return owner === undefined ? false : this.execEffect(owner, source, { type: 'destroy', target: { owner: 'self', zone: 'battle', count: 1 } });
      }
      // 旧形式の移動系は上の asMove で move に読み替え済み
      case 'bounce':
      case 'toHand':
      case 'shieldToHand':
      case 'graveyardToHand':
      case 'toMana':
      case 'toGraveyard':
      case 'toShield':
      case 'toDeckBottom':
      case 'toDeckTop':
      case 'putIntoBattle':
        return false;
      case 'battleStrongest': {
        const pool = [...battleCards(s, this.reg, 0), ...battleCards(s, this.reg, 1)].filter((x) => x !== e.first);
        const top = Math.max(...pool.map((x) => power(s, this.reg, x)));
        const cands = pool.filter((x) => power(s, this.reg, x) === top);
        if (!cands.length) return false;
        let pick = cands[0];
        if (cands.length > 1) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: '一番パワーの大きいクリーチャーを選んでください', candidates: cands, min: 1, max: 1 };
            return true;
          }
          pick = r.selected?.[0] ?? pick;
        }
        if (!e.first) this.insertFront(...this.effectTasks(controller, source, [{ type: 'battleStrongest', first: pick }]));
        else if (s.cards[e.first]?.zone === 'battle') this.insertFront({ kind: 'battle', attacker: e.first, defender: pick });
        return false;
      }
      case 'destroy': {
        // 「《X》の能力によってパワー6000以下を破壊する時、かわりにパワー12000以下を破壊する」
        const prev = s.lastChosen;
        const up = e.target.filter?.maxPower === undefined ? undefined : activeStatics(s, this.reg).find((a) => a.static.type === 'raiseDestroyPower' && a.controller === controller && a.static.from === e.target.filter!.maxPower && def(s, this.reg, source).name === a.static.name);
        const target = up?.static.type === 'raiseDestroyPower' ? { ...e.target, filter: { ...e.target.filter, maxPower: up.static.to } } : e.target;
        const waiting = this.withTargets(controller, source, target, '破壊する', true, (iid) =>
          s.cards[iid].zone === 'battle' ? { kind: 'leave', iid, to: 'graveyard', cause: 'destroy', by: source } : this.moveCard(iid, 'graveyard'),
        );
        if (!waiting && e.keepChosen) s.lastChosen = prev;
        return waiting;
      }
      case 'ignoreStayThisTurn':
        s.ignoreStayTurn = s.turn;
        return false;
      case 'tap':
        return this.withTargets(controller, source, e.target, 'タップする', true, (iid) => {
          this.setTapped(iid, controller);
          if (s.cards[iid].zone === 'battle' && s.cards[iid].owner !== controller && keywords(s, this.reg, source).holdTapChosen) Object.assign(s.cards[iid], { heldBy: source, heldWhileTapped: true });
          // 「「ムゲンクライム」能力を使ってこのクリーチャーをタップした時」
          if (e.mugen) this.triggerFrom(iid, 'onMugenTap');
        });
      case 'untap':
        return this.withTargets(controller, source, e.target, 'アンタップする', false, (iid) => {
          // 「ターンのはじめ以外、アンタップしない」
          if (s.cards[iid].zone === 'battle' && keywords(s, this.reg, iid).untapOnlyAtTurnStart) return;
          this.untapCreature(iid);
          this.log(`${this.name(iid)} をアンタップ`, controller);
        });
      case 'turnFaceDown':
        return this.withTargets(controller, source, e.target, '裏向きにする', false, (iid) => {
          s.cards[iid].faceUp = false;
          this.log(`${this.name(iid)} を裏向きにした`, controller);
        });
      case 'putSelfIntoBattle': {
        // ツインパクトの呪文側を唱えた後、このカードをクリーチャーとしてバトルゾーンに出す（墓地には置かない）
        const inst = s.cards[source];
        if (!inst || inst.zone === 'battle' || !isCreatureType(def(s, this.reg, source).type)) return false;
        this.insertFront({ kind: 'enterBattle', player: inst.owner, iid: source });
        return false;
      }
      case 'warpSummon':
        return this.withTargets(controller, source, { owner: 'self', zone: 'hyperspatial', count: 1, upTo: true, filter: { cardType: 'creature', maxCost: e.maxCost, civsInOwnerMana: true } }, '召喚する', false, (iid) => {
          const restricted = playRestriction(s, this.reg, controller, iid, 'main');
          if (restricted) {
            this.log(`${this.name(iid)}：${restricted}`, controller);
            return;
          }
          this.log(`跳次元召喚：${this.name(iid)} を超次元ゾーンから召喚する`, controller);
          this.emit({ type: 'CARD_PLAYED', player: controller, iid });
          if (def(s, this.reg, iid).type === 'evolution') return this.evolveTask(controller, iid, { summoned: true, paid: true });
          return { kind: 'enterBattle', player: controller, iid, summoned: true, paid: true };
        });
      case 'shuffleDeck':
        for (const p of e.both ? [controller, other(controller)] : [e.who === 'opponent' ? opp : controller]) {
          const locked = this.deckLockedBy(p);
          this.shuffle(p);
          if (!locked) this.log('山札をシャッフル', p);
        }
        return false;
      case 'graveToDeckBottom': {
        // 「プレイヤーを1人選ぶ。そのプレイヤーは自身の墓地にあるカードの枚数を数え、シャッフルして山札の下に置く」
        let who: PlayerId = e.who === 'opponent' ? opp : controller;
        if (e.who === 'choose') {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：プレイヤーを1人選ぶ（そのプレイヤーの墓地のカードをすべて、シャッフルして山札の下に置く）`, options: [`自分（墓地${s.players[controller].zones.graveyard.length}枚）`, `相手（墓地${s.players[opp].zones.graveyard.length}枚）`] };
            return true;
          }
          who = r.selected?.[0] === '1' ? opp : controller;
        }
        const grave = [...s.players[who].zones.graveyard];
        // シャッフルしてから山札の下へ（並びは乱数で決める）
        for (let i = grave.length - 1; i > 0; i--) {
          const j = Math.floor(this.random() * (i + 1));
          [grave[i], grave[j]] = [grave[j], grave[i]];
        }
        for (const iid of grave) this.moveCard(iid, 'deck', { toTop: false });
        // 後の文の「こうして山札の下に置かれたカードの枚数」で数える
        s.lastChosen = grave;
        this.log(`${s.players[who].name} の墓地のカード${grave.length}枚をシャッフルして山札の下に置いた`, controller);
        return false;
      }
      case 'keepOneEachToDeck': {
        // 《ジョーカーズの心絵》：各プレイヤーは自身のクリーチャーとタマシードを最大1つずつ選び、残りをすべて山札に加えてシャッフルする。
        // その後、各プレイヤーは、こうして山札に加えたカード1枚につき、自身の山札の上から1枚目をシールド化する
        const isCre = (x: string) => isCreatureType(def(s, this.reg, x).type);
        const isTama = (x: string) => def(s, this.reg, x).type === 'tamaseed';
        const step = e.step ?? 0;
        if (step < 2) {
          // ターンプレイヤーから順に選ぶ
          const first = e.destroy ? controller : s.activePlayer;
          const p: PlayerId = step === 0 ? first : other(first);
          const cands = battleAndFields(s, this.reg, p).filter((x) => isCre(x) || isTama(x));
          let picks: string[] = [];
          if (cands.length) {
            const r = this.takeResponse();
            if (!r) {
              s.pending = { kind: 'selectCards', player: p, source, prompt: `${this.name(source)}：残すクリーチャーとタマシードを1つずつまで選んでください（残りは山札に加えてシャッフルし、その数だけシールド化する）`, candidates: cands, min: 0, max: 2, harmful: false };
              return true;
            }
            const sel = (r.selected ?? []).filter((x) => cands.includes(x));
            // 破壊する方式は「クリーチャー1体とタマシードを1枚」を必ず選ぶ
            picks = [sel.find(isCre) ?? (e.destroy ? cands.find(isCre) : undefined), sel.find(isTama) ?? (e.destroy ? cands.find(isTama) : undefined)].filter((x): x is string => !!x);
          }
          this.insertFront({ kind: 'effect', controller, source, effect: { ...e, step: step + 1, kept: [...(e.kept ?? []), ...picks] } });
          return false;
        }
        if (step === 2) {
          const kept = new Set(e.kept ?? []);
          const leaving = [...battleAndFields(s, this.reg, s.activePlayer), ...battleAndFields(s, this.reg, other(s.activePlayer))].filter((x) => (isCre(x) || isTama(x)) && !kept.has(x));
          if (e.destroy) {
            this.insertFront(...leaving.map((iid): Task => ({ kind: 'leave', iid, to: 'graveyard', cause: 'destroy' })));
            return false;
          }
          // 重なっている下のカードも一緒に山札に加わる
          const moved = leaving.flatMap((x) => [x, ...s.cards[x].under]);
          this.insertFront(...leaving.map((iid): Task => ({ kind: 'leave', iid, to: 'deck', cause: 'effect' })), { kind: 'effect', controller, source, effect: { ...e, step: 3, moved } });
          return false;
        }
        for (const p of [s.activePlayer, other(s.activePlayer)]) {
          const n = (e.moved ?? []).filter((x) => s.cards[x]?.owner === p && s.cards[x].zone === 'deck').length;
          this.shuffle(p);
          let added = 0;
          for (let i = 0; i < n; i++) {
            const top = this.topOfDeck(p);
            if (!top) break;
            this.moveCard(top, 'shield');
            added++;
          }
          this.log(`${s.players[p].name} は${n}枚を山札に加えてシャッフルし、山札の上から${added}枚をシールド化した`, controller);
        }
        return false;
      }
      case 'graveyardToDeck': {
        // 「プレイヤーを1人選ぶ。そのプレイヤーは、自身の墓地のカードをすべて山札に加えてシャッフルする」
        if (e.who === 'choose') {
          const r = this.takeResponse();
          if (!r) {
            const what = e.pick ? '墓地からカードを1枚以上選び、山札に加えてシャッフルする' : '墓地のカードをすべて山札に加えてシャッフルする';
            s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：プレイヤーを1人選ぶ（${what}）`, options: [`自分（墓地${s.players[controller].zones.graveyard.length}枚）`, `相手（墓地${s.players[opp].zones.graveyard.length}枚）`] };
            return true;
          }
          this.insertFront({ kind: 'effect', controller, source, effect: { ...e, who: r.selected?.[0] === '1' ? 'opponent' : 'self' } });
          return false;
        }
        const who: PlayerId = e.who === 'opponent' ? opp : controller;
        let grave = [...s.players[who].zones.graveyard];
        // 「カードを1枚以上、いずれかのプレイヤーの墓地から選ぶ。そのプレイヤーは、それらを自身の山札に加えてシャッフルする」
        if (e.pick) {
          if (!grave.length) return false;
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：${s.players[who].name} の墓地から、山札に加えるカードを${e.max ? `${e.max}枚まで` : '1枚以上'}選んでください`, candidates: grave, min: e.max ? 0 : 1, max: Math.min(e.max ?? grave.length, grave.length), harmful: who !== controller };
            return true;
          }
          const picked = (r.selected ?? []).filter((x) => grave.includes(x));
          grave = picked.length || e.max ? picked : grave.slice(0, 1);
          if (!grave.length) return false;
        }
        for (const iid of grave) this.moveCard(iid, 'deck');
        this.shuffle(who);
        this.log(`${s.players[who].name} の墓地のカード${grave.length}枚を山札に加えてシャッフル`, controller);
        return false;
      }
      case 'refreshHandShields': {
        if (e.who === 'choose') {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：プレイヤーを1人選ぶ（手札とシールドを入れかえる）`, options: [`自分（手札${handCards(s, controller).length}枚・シールド${s.players[controller].zones.shield.length}つ）`, `相手（手札${handCards(s, opp).length}枚・シールド${s.players[opp].zones.shield.length}つ）`] };
            return true;
          }
          this.insertFront({ kind: 'effect', controller, source, effect: { ...e, who: r.selected?.[0] === '1' ? 'opponent' : 'self' } });
          return false;
        }
        const who: PlayerId = e.who === 'opponent' ? opp : controller;
        const P = s.players[who];
        const hand = [...handCards(s, who)];
        for (const iid of hand) this.moveCard(iid, 'deck', { toTop: false });
        this.log(`${P.name} は手札${hand.length}枚を山札の一番下に置き、${hand.length}枚引く`, controller);
        this.draw(who, hand.length);
        if (s.gameOverReason !== null) return false;
        // シールドの束（重なったカード）は1枚ずつ数える
        const shields = [...P.zones.shield];
        const count = shields.reduce((a, sh) => a + 1 + s.cards[sh].under.length, 0);
        for (const sh of shields) this.moveCard(sh, 'deck', { toTop: false });
        let added = 0;
        for (let i = 0; i < count; i++) {
          const top = this.topOfDeck(who);
          if (!top) break;
          this.moveCard(top, 'shield');
          added++;
        }
        this.log(`${P.name} はシールド${count}枚を山札の一番下に置き、山札の上から${added}枚を新しいシールドにした`, controller);
        return false;
      }
      case 'selfUnder':
        return this.withTargets(controller, source, { owner: 'self', zone: 'battle', count: 1, filter: e.host }, 'の下に置く', false, (host) => {
          const me = s.cards[source];
          if (me?.zone !== 'battle' || host === source) return;
          const bz = s.players[me.owner].zones.battle;
          bz.splice(bz.indexOf(source), 1);
          s.cards[host].under.push(source, ...me.under);
          me.under = [];
          me.tapped = false;
          this.log(`${this.name(source)} を ${this.name(host)} の下に置いた`, controller);
          this.underPlaced(host);
        });

      case 'underOrShieldPile': {
        // 「下にあったカードをすべて墓地から、〜1体の下に置くか、表向きの1つのシールドとしてシールド化する」
        const cards = s.players[controller].zones.graveyard.filter((x) => matchFilter(s, this.reg, x, e.target.filter, source));
        if (!cards.length) return false;
        const hosts = battleCards(s, this.reg, controller).filter((b) => b !== source && matchFilter(s, this.reg, b, e.host, source));
        let mode = e.mode ?? (hosts.length ? undefined : 'shield');
        if (!mode) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：下にあったカード${cards.length}枚をどうするか選んでください`, options: ['クリーチャー1体の下に置く', '表向きの1つのシールドとしてシールド化する'] };
            return true;
          }
          mode = Number(r.selected?.[0]) === 1 ? 'shield' : 'under';
          // 下に置く先は、次の段階で選ぶ
          if (mode === 'under' && hosts.length > 1) {
            this.insertFront(...this.effectTasks(controller, source, [{ ...e, mode }]));
            return false;
          }
        }
        if (mode === 'under') {
          let host = hosts[0];
          if (!host) return false;
          if (hosts.length > 1) {
            const r = this.takeResponse();
            if (!r) {
              s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：下にあったカードを置くクリーチャーを1体選んでください`, candidates: hosts, min: 1, max: 1 };
              return true;
            }
            host = r.selected?.find((x) => hosts.includes(x)) ?? host;
          }
          for (const x of cards) this.putUnder(x, host, controller);
          return false;
        }
        // 表向きの1つのシールド：1枚目を表向きの新しいシールドにし、残りをその下に重ねる（シールドの重なりと同じ持ち方）
        const [top, ...rest] = cards;
        this.moveCard(top, 'shield');
        s.cards[top].faceUp = true;
        for (const x of rest) {
          const list = s.players[s.cards[x].owner].zones.graveyard;
          const k = list.indexOf(x);
          if (k >= 0) list.splice(k, 1);
          s.cards[x].zone = 'shield';
          s.cards[x].faceUp = true;
          s.cards[top].under.push(x);
        }
        this.log(`${cards.map((x) => this.name(x)).join('・')} を表向きの1つのシールドにした`, controller);
        return false;
      }
      case 'revealTopUseOr': {
        const iid = e.iid ?? this.topOfDeck(controller);
        if (!iid || s.cards[iid]?.zone !== 'deck') return false;
        const d = def(s, this.reg, iid);
        const r = this.takeResponse();
        if (!r) {
          s.cards[iid].faceUp = true;
          this.log(`山札の上から ${d.name} を表向きにした`, controller);
          e.iid = iid;
          s.pending = { kind: 'chooseMode', player: controller, source, prompt: `${this.name(source)}：${d.name} をどうしますか？`, options: ['コストを支払わずに使う', '手札に加える', 'マナゾーンに置く'] };
          return true;
        }
        const n = Number(r.selected?.[0]);
        if (n === 0) this.useFree(controller, iid);
        else this.moveCard(iid, n === 2 ? 'mana' : 'hand');
        return false;
      }
      case 'peekTopUse': {
        // 「山札の上から1枚を見てもよい。それが手札の枚数以下のコストなら、コストを支払わずに使ってもよい。実行しないなら、手札に加える」
        if (!e.iid) {
          const top = this.topOfDeck(controller);
          if (!top) return false;
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'confirm', player: controller, source, prompt: `${this.name(source)}：山札の一番上のカードを見ますか？` };
            return true;
          }
          if (r.accept) this.insertFront(...this.effectTasks(controller, source, [{ type: 'peekTopUse', iid: top }]));
          return false;
        }
        const iid = e.iid;
        if (s.cards[iid]?.zone !== 'deck') return false;
        const d = def(s, this.reg, iid);
        s.cards[iid].faceUp = true;
        this.log(`山札の上から ${d.name} を見た`, controller);
        if (d.cost <= handCards(s, controller).length) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'confirm', player: controller, source: iid, prompt: `${this.name(source)}：${d.name} をコストを支払わずに使いますか？（使わなければ手札に加えます）` };
            return true;
          }
          if (r.accept) {
            s.cards[iid].faceUp = false;
            this.useFree(controller, iid);
            return false;
          }
        }
        s.cards[iid].faceUp = false;
        this.moveCard(iid, 'hand');
        this.log(`${d.name} を手札に加えた`, controller);
        return false;
      }
      case 'powerPerTop': {
        const tops = s.players[controller].zones.deck.slice(-e.count);
        const hit = tops.filter((x) => matchFilter(s, this.reg, x, e.filter, source)).length;
        this.log(`山札の上から ${tops.map((x) => this.name(x)).join('、')} を公開`, controller);
        this.insertFront(...this.effectTasks(controller, source, [{ type: 'powerMod', target: 'self', amount: e.amount * hit }, { type: 'lookAtTop', count: e.count, pickCount: 0, pickTo: 'none', restTo: 'top' }]));
        return false;
      }
      case 'revealTopCard': {
        const top = this.topOfDeck(e.foe ? other(controller) : controller);
        if (!top) return false;
        const d = def(s, this.reg, top);
        s.cards[top].faceUp = true;
        this.log(`山札の上から ${d.name} を公開`, controller);
        if (e.foe) {
          if (d.type === 'spell') this.playFree(controller, top, 'spell');
          else this.moveCard(top, 'deck');
          return false;
        }
        if (e.elseHand) {
          if (isCreatureType(d.type) && !(e.nonEvolutionOnly && d.type === 'evolution')) {
            this.playFree(controller, top, 'creature');
            s.lastChosen = [top];
          } else this.moveCard(top, 'hand');
          return false;
        }
        if (e.ifRace) {
          if (d.races.some((r) => r.includes(e.ifRace!))) this.insertFront(...this.effectTasks(controller, source, [{ type: 'optional', effects: [{ type: 'playRevealed', iid: top, as: 'creature', confirmed: true }] }]));
          else this.moveCard(top, e.ifRaceElse ?? 'mana');
          return false;
        }
        // elements：呪文以外ならすべて出せる（進化は進化元に重ねる。playFree が扱う）
        // 進化クリーチャーは進化元がいる時だけ出せる（ツインパクトの進化クリーチャー側も選べるように）
        const creature = e.elements ? d.type !== 'spell' : isCreatureType(d.type) && (d.type !== 'evolution' || evolutionBases(s, this.reg, controller, top).length > 0);
        const spell = d.type === 'spell' || !!d.twin;
        // ツインパクト：出すか唱えるかを選ぶ（どちらもしなくてよい）。クリーチャー側だけを確認すると呪文側を使えない
        if (d.twin && creature && e.ifCreature && e.ifSpell && !d.twin.missing) {
          s.cards[top].faceUp = false;
          this.insertFront(
            ...this.effectTasks(controller, source, [
              {
                type: 'chooseOne',
                options: [
                  { label: `${d.name} を出す`, effects: [{ type: 'playRevealed', iid: top, as: 'creature', confirmed: true }] },
                  { label: `${d.twin!.name} をコストを支払わずに唱える`, effects: [{ type: 'playRevealed', iid: top, as: 'spell', confirmed: true }] },
                  // 「クリーチャーなら、出す」（mustPlay）はどちらかを使う
                  ...(e.mustPlay ? [] : [{ label: 'どちらもしない', effects: [] }]),
                ],
              },
            ]),
          );
          return false;
        }
        // 「それがクリーチャーなら、バトルゾーンに出す」：確認せずに出す
        if (isCreatureType(d.type) && e.ifCreature && e.mustPlay) {
          // 進化元がいなければ山札の上に残る（クリーチャーなので「それ以外なら」にもならない）
          s.cards[top].faceUp = false;
          this.playFree(controller, top, 'creature');
        } else if (creature && e.ifCreature) this.insertFront(...this.effectTasks(controller, source, [{ type: 'playRevealed', iid: top, as: 'creature' }]));
        else if (spell && e.ifSpell) this.insertFront(...this.effectTasks(controller, source, [{ type: 'playRevealed', iid: top, as: 'spell' }]));
        else if (!spell && e.otherwise === 'hand') {
          // 「呪文でなければ、手札に加える」
          this.moveCard(top, 'hand');
          this.log(`${d.name} を手札に加えた`, controller);
        } else if (!creature && e.otherwise === 'mana') {
          this.moveCard(top, 'mana');
          this.log(`${d.name} をマナゾーンに置いた`, controller);
        } else s.cards[top].faceUp = false;
        return false;
      }
      case 'playRevealed': {
        const inst = s.cards[e.iid];
        if (!inst) return false;
        if (e.evolve) return this.putEvolutionFree(controller, e.iid, e.enter);
        if (e.confirmed) {
          this.playFree(controller, e.iid, e.as, e.after, undefined, e.face);
          return false;
        }
        const r = this.takeResponse();
        const what = e.as === 'creature' ? 'バトルゾーンに出します' : 'コストを支払わずに唱えます';
        if (!r) {
          // ツインパクトの呪文側を唱える時は、呪文側の名前で聞く（クリーチャー側の名前だとクリーチャーを出すように見える）
          const pd = def(s, this.reg, e.iid);
          const twinSpell = e.as === 'spell' && !!pd.twin && (pd.type !== 'spell' || e.face === 'twin');
          const shown = twinSpell ? `${pd.twin!.name}（呪文側）` : this.name(e.iid);
          s.pending = { kind: 'confirm', player: controller, source: e.iid, prompt: `${this.name(source)}：${shown} を${what}か？`, ...(twinSpell ? { side: 'twin' as const } : {}) };
          return true;
        }
        if (inst.zone === 'deck' || inst.zone === 'shield') inst.faceUp = false;
        if (!r.accept) return false;
        if (isNonCreaturePermanent(def(s, this.reg, e.iid).type)) this.useFree(controller, e.iid);
        else this.playFree(controller, e.iid, e.as, undefined, e.invasionZero, e.face);
        return false;
      }
      case 'soulRaid':
        return this.soulRaid(controller, source);
      case 'removeOwnSeals':
        return this.removeOwnSeals(controller, source, e.count, e.self, e.must);
      case 'equipEvolveLink':
        this.equipEvolveLink(controller, source, e.name, e.race);
        return false;
      case 'awakenLink':
        this.awakenLink(controller, source);
        return false;
      case 'shieldGamble': {
        const shields = s.players[controller].zones.shield;
        if (!shields.length) {
          this.log(`${this.name(source)}：シールドがありません`, controller);
          return false;
        }
        let chosen = shields[0];
        if (shields.length > 1) {
          const r = this.takeResponse();
          if (!r) {
            s.pending = { kind: 'selectCards', player: opp, source, prompt: `${this.name(source)}：相手のシールドを1つ選んでください`, candidates: [...shields], min: 1, max: 1 };
            return true;
          }
          chosen = r.selected?.[0] ?? chosen;
        }
        const d = def(s, this.reg, chosen);
        if (d.type === 'spell' || d.twin) this.insertFront(...this.effectTasks(controller, source, [{ type: 'playRevealed', iid: chosen, as: 'spell' }]));
        else this.log(`${this.name(source)}：シールドは呪文ではなかった（元に戻す）`, controller);
        return false;
      }
      case 'playFromHandFree': {
        const hand = handCards(s, controller);
        const limit = e.maxCostHandSize ? hand.length - (e.maxCostHandSize === 'less' ? 1 : 0) : Infinity;
        const owners: PlayerId[] = e.anyOwner ? [controller, other(controller)] : [e.opponentOwner ? other(controller) : controller];
        const pool = (e.zones ?? ['hand']).flatMap((z) => owners.flatMap((p) => zoneList(s, p, z)));
        const candidates = pool.filter((iid) => iid !== source && matchFilter(s, this.reg, iid, e.filter, source) && def(s, this.reg, iid).cost <= limit && (!e.subjectIid || def(s, this.reg, iid).type === def(s, this.reg, e.subjectIid).type));
        if (!candidates.length) {
          if (e.otherwise) this.insertFront(...this.effectTasks(controller, source, e.otherwise));
          return false;
        }
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：コストを支払わずに使うカードを選んでください（使わないなら選ばずに決定）`, candidates, min: 0, max: 1, reveal: true };
          return true;
        }
        const pick = r.selected?.[0];
        if (pick) {
          if (e.superBack) s.cards[pick].superBack = true;
          this.useFree(controller, pick, e.spellAfter, e.filter);
        } else if (e.otherwise) this.insertFront(...this.effectTasks(controller, source, e.otherwise));
        return false;
      }
    }
  }

  /** カードの種類に合わせて、コストを支払わずに使う（クリーチャーは出す、呪文は唱える、それ以外はバトルゾーンに置く） */
  private useFree(controller: PlayerId, iid: string, after?: 'deckBottom' | 'hand' | 'hyperspatial' | 'mana' | 'shield', filter?: CardFilter, asSpell = false, side?: 'main' | 'twin'): void {
    const d = def(this.s, this.reg, iid);
    // 「唱える」（asSpell）は呪文側だけ。ツインパクトはクリーチャー側を選ばせない。面を先に選んだ時（side）はその面で使う
    if (((asSpell && d.type !== 'spell') || side === 'twin') && d.twin && this.s.cards[iid].zone !== 'battle') {
      this.playFree(controller, iid, 'spell', after, undefined, 'twin');
      return;
    }
    // ツインパクト：選ぶ条件（「コスト3以下の呪文」など）に呪文側だけが合うなら、呪文側を唱える
    if (d.twin && !side && this.s.cards[iid].zone !== 'battle') {
      const mainOk = !filter || matchFilter(this.s, this.reg, iid, { ...filter, twinMainOnly: true } as CardFilter);
      if (!mainOk) {
        this.playFree(controller, iid, 'spell', after, undefined, 'twin');
        return;
      }
      // 両方の面が使える：どちらで使うかを選ぶ
      if (!d.twin.missing && matchTwinSpellSide(this.s, this.reg, iid, filter)) {
        const main = isCreatureType(d.type) ? 'creature' : 'spell';
        this.insertFront(
          ...this.effectTasks(controller, iid, [
            {
              type: 'chooseOne',
              options: [
                { label: `${d.name}（${main === 'creature' ? 'クリーチャー側' : '呪文側'}）`, effects: [{ type: 'playRevealed', iid, as: main, face: 'main', confirmed: true, ...(after ? { after } : {}) }] },
                { label: `${d.twin.name}（呪文側）`, effects: [{ type: 'playRevealed', iid, as: 'spell', face: 'twin', confirmed: true, ...(after ? { after } : {}) }] },
              ],
            },
          ]),
        );
        return;
      }
    }
    if (isNonCreaturePermanent(d.type)) {
      // 「相手はコスト5以下の、クリーチャーではないカードを使えない」
      const blocked = useBlocked(this.s, this.reg, controller, iid);
      if (blocked) {
        this.log(blocked, controller);
        return;
      }
      this.log(`${d.name} をコストを支払わずに使う`, controller);
      this.emit({ type: 'CARD_PLAYED', player: controller, iid });
      this.insertFront({ kind: 'enterBattle', player: this.s.cards[iid].owner, iid, paid: false });
      return;
    }
    this.playFree(controller, iid, isCreatureType(d.type) ? 'creature' : 'spell', after, undefined, side ?? 'main');
  }

  /** コストを支払わずにクリーチャーを出す／呪文を唱える（山札・シールド・手札から） */
  private playFree(controller: PlayerId, iid: string, as: 'creature' | 'spell', after?: 'deckBottom' | 'hand' | 'hyperspatial' | 'mana' | 'shield', invasionZero?: boolean, face?: 'main' | 'twin'): void {
    const s = this.s;
    const d = def(s, this.reg, iid);
    s.cards[iid].faceUp = true;
    // 「次に使うカード」の軽減は、コストを支払わずに使った時も使い切る
    if (as === 'creature') {
      // 進化クリーチャー：進化元を選んで重ねて出す（超無限進化など）
      if (d.type === 'evolution') {
        this.insertFront(...this.effectTasks(controller, iid, [{ type: 'playRevealed', iid, as: 'creature', evolve: true }]));
        return;
      }
      const t = this.putIntoBattle(iid, controller);
      if (t) this.insertFront(t.kind === 'enterBattle' && invasionZero ? { ...t, byInvasionZero: true } : t);
      return;
    }
    // 呪文と呪文のツインパクト：まだ面が決まっていなければ、どちらを唱えるか選ぶ
    if (!face && d.type === 'spell' && d.twin && !d.twin.missing) {
      const option = (label: string, f: 'main' | 'twin') => ({ label, effects: [{ type: 'playRevealed' as const, iid, as, face: f, confirmed: true, ...(after ? { after } : {}) }] });
      this.insertFront(...this.effectTasks(controller, iid, [{ type: 'chooseOne', options: [option(d.name, 'main'), option(d.twin.name, 'twin')] }]));
      return;
    }
    const side: 'main' | 'twin' = d.type === 'spell' ? (face ?? 'main') : 'twin';
    const restricted = playRestriction(s, this.reg, controller, iid, side) ?? freeCastLocked(s, this.reg, controller, iid, side);
    if (restricted) {
      this.log(`${playFace(d, side).name}：${restricted}`, controller);
      return;
    }
    // 唱え終わったら墓地へ置くため、いったん手札を経由する
    const from = s.cards[iid].zone;
    if (from !== 'hand') this.moveCard(iid, 'hand');
    this.log(`${playFace(d, side).name} をコストを支払わずに唱える`, controller);
    this.emit({ type: 'CARD_PLAYED', player: controller, iid });
    this.insertFront({ kind: 'castSpell', player: controller, iid, side, from, ...(after ? { after } : {}) });
  }

  /** 山札の上から、クリーチャーが出るまで表向きにする。そのターンの終わりまでそのクリーチャーになり、表向きにしたカードは墓地に置く */
  private becomeTopCreature(iid: string): void {
    const s = this.s;
    const owner = s.cards[iid].owner;
    if (this.deckLookReplaced(owner)) return;
    const deck = s.players[owner].zones.deck;
    const shown: string[] = [];
    for (let i = deck.length - 1; i >= 0; i--) {
      shown.push(deck[i]);
      if (isCreatureType(def(s, this.reg, deck[i]).type)) break;
    }
    if (!shown.length) return;
    this.log(`${this.name(iid)}：山札の上から ${shown.map((x) => this.name(x)).join('・')} を表向きにした`, owner);
    const last = shown[shown.length - 1];
    if (isCreatureType(def(s, this.reg, last).type)) s.cards[iid].becomes = { cardId: s.cards[last].cardId, player: owner, thisTurn: true };
    for (const x of shown) this.moveCard(x, 'graveyard');
  }

  /** ゾーン移動。バトルゾーンから離れる場合は置換効果を通すタスクにする */
  /** カードを動かす共通の効果。移動先ごとの違いはここだけに書く */
  private execMove(controller: PlayerId, source: string, e: MoveEffect): boolean {
    const s = this.s;
    // 「相手の〜によって、自分の手札は捨てられない」：相手の手札を捨てさせる効果は何もしない
    if (e.to === 'graveyard' && e.target.zone === 'hand' && e.target.owner === 'opponent') {
      const guard = handProtected(s, this.reg, other(controller));
      if (guard) {
        this.log(`${this.name(guard)} の効果：手札は捨てられない`, other(controller));
        return false;
      }
    }
    // 「自身のカードをすべて山札に加える」：バトルゾーンのカードに付いている封印も、持ち主の山札へ（封印もバトルゾーンにあるカード）。
    // FORBIDDEN STAR の「封印は〜によってのみ外せる」はこの効果を止めない。
    // ここは一緒に山札に入るカード（封印されたクリーチャーなど）の封印。裏返る前の禁断のカードは対象に入らず、後でまとめて外す
    if (e.target.allCards && e.target.count === 'all' && (e.to === 'deckBottom' || e.to === 'deckTop') && [e.target.zone, ...(e.target.extraZones ?? [])].includes('battle')) {
      for (const h of targetCandidates(s, this.reg, controller, e.target, source)) {
        const inst = s.cards[h];
        if (inst.zone !== 'battle' || !inst.seals?.length) continue;
        const seals = [...inst.seals];
        delete inst.seals;
        delete inst.cornerSeals;
        for (const x of seals) if (s.cards[x]?.zone === 'seal') this.moveCard(x, 'deck', { toTop: e.to === 'deckTop' });
        this.log(`${this.name(h)} の封印${seals.length}枚を山札に加えた（${this.name(h)} も山札に入る）`, inst.owner);
      }
    }
    const info = MOVE_DEST[e.to];
    // 「シャッフルして山札の下に置く」：動かすカードの順番を混ぜる
    if (e.shuffled && e.to === 'deckBottom' && e.target.count === 'all') {
      const ids = targetCandidates(s, this.reg, controller, e.target, source);
      for (let i = ids.length - 1; i > 0; i--) {
        const j = Math.floor(this.random() * (i + 1));
        [ids[i], ids[j]] = [ids[j], ids[i]];
      }
      s.lastChosen = [...ids];
      this.insertFront(...ids.map((id) => this.moveTo(id, 'deck', controller, false)).filter((t): t is Task => !!t));
      return false;
    }
    const r = this.withTargets(controller, source, e.target, info.verb, info.harmful(e.target.zone), (iid) => {
      // 「そのクリーチャーとそれにクロスされているクロスギアをすべて」：クロスギアも同じところへ
      if (e.withGears && s.cards[iid]?.zone === 'battle') {
        const gearTasks = gearsOn(s, this.reg, iid)
          .map((g) => this.moveTo(g, e.to as ZoneName, controller))
          .filter((t): t is Task => !!t);
        this.insertFront(...gearTasks);
      }
      switch (e.to) {
        case 'abyss': {
          // 深淵送り：この移動は妨げられない（置換効果を通さない）
          const from = s.cards[iid].zone;
          const owner = s.cards[iid].owner;
          this.moveCard(iid, 'abyss');
          if (from === 'battle') this.emit({ type: 'CREATURE_LEFT', player: owner, iid, to: 'abyss' });
          this.log(`${this.name(iid)} を深淵送りにした`, controller);
          return;
        }
        case 'battle': {
          if (e.silent) s.cards[iid].silentEntry = true;
          if (e.muteOwnEntry) s.cards[iid].muteOwnEntry = true;
          if (e.ontoSource) {
            if (s.cards[source]?.zone !== 'battle') return;
            return { kind: 'enterBattle', player: controller, iid, evolveOn: source };
          }
          let t = this.putIntoBattle(iid, controller);
          if (t && t.kind === 'effect' && (e.endOfTurn || e.grant))
            return this.evolveTask(controller, iid, { ...(e.endOfTurn ? { endOfTurn: e.endOfTurn } : {}), ...(e.grant ? { grant: { ...e.grant, by: controller } } : {}) });
          // ドラグハート・ウエポン：クリーチャーの能力で出した時は、そのクリーチャーに装備して出す
          const host = s.cards[source];
          if (t && t.kind === 'enterBattle' && /ウエポン/.test(def(s, this.reg, iid).typeLabel ?? '') && host?.zone === 'battle' && isCreatureType(def(s, this.reg, source).type)) t = { ...t, equipTo: source };
          if (t && t.kind === 'enterBattle' && e.endOfTurn) t = { ...t, endOfTurn: e.endOfTurn };
          if (t && t.kind === 'enterBattle' && e.tapped) t = { ...t, tapped: true };
          // 「〜からこのクリーチャーに付ける」：オーラを効果の発生源に付けて出す
          if (t && t.kind === 'enterBattle' && e.attachToSource && host?.zone === 'battle') t = { ...t, equipTo: source };
          if (t && t.kind === 'enterBattle' && e.attachToHost && host?.equippedTo) t = { ...t, equipTo: host.equippedTo };
          return t && e.grant && t.kind === 'enterBattle' ? { ...t, grant: { ...e.grant, by: controller } } : t;
        }
        case 'under':
          this.putUnder(iid, source, controller);
          return;
        case 'deckTop':
          // 「山札の上から4枚目の位置に、横向きに刺す」
          if (e.deckPos !== undefined) {
            if (s.cards[iid].zone === 'battle') return { kind: 'leave', iid, to: 'deck', cause: 'effect', deckPos: e.deckPos, ...(e.sideways ? { sideways: true } : {}) };
            this.moveCard(iid, 'deck', { deckPos: e.deckPos, sideways: e.sideways });
            this.log(`${this.name(iid)} を山札の上から${e.deckPos}枚目に${e.sideways ? '横向きに刺した' : '置いた'}`, controller);
            return;
          }
          if (s.cards[iid].zone === 'battle') return this.moveTo(iid, 'deck', controller);
          this.moveCard(iid, 'deck');
          this.log(`${e.target.zone === 'hand' ? 'カード1枚' : this.name(iid)} を山札の上に置いた`, controller);
          return;
        case 'deckBottom':
          return this.moveTo(iid, 'deck', controller, false);
        case 'shieldTop':
          if (s.cards[iid].zone === 'battle') return { kind: 'leave', iid, to: 'shield', cause: 'effect', shieldTop: true };
          this.placeOnShield(iid);
          return;
        default: {
          const fromHand = s.cards[iid].zone === 'hand';
          const fromShield = s.cards[iid].zone === 'shield';
          if (fromHand && e.to === 'graveyard' && this.holdDiscard(s.cards[iid].owner, iid, { player: controller, source })) return;
          this.placingFaceUp = !!e.faceUp && e.to === 'shield';
          const t = this.moveTo(iid, e.to, controller);
          this.placingFaceUp = false;
          // 「（その「S・トリガー」を使ってもよい）」
          const owner = s.cards[iid].owner;
          if (e.shieldTrigger && fromShield && s.cards[iid].zone === 'hand' && this.hasShieldTrigger(owner, iid)) return { kind: 'shieldTrigger', player: owner, iid };
          if (fromHand && e.to === 'graveyard') this.emit({ type: 'CARD_DISCARDED', player: s.cards[iid].owner, iid, by: { player: controller, source } });
          if (e.faceUp && e.to === 'shield') {
            if (t && t.kind === 'leave') return { ...t, faceUp: true };
            if (s.cards[iid].zone === 'shield') s.cards[iid].faceUp = true;
          }
          if (e.faceDown && e.to === 'mana') {
            if (t && t.kind === 'leave') return { ...t, faceDown: true };
            if (s.cards[iid].zone === 'mana') s.cards[iid].faceUp = false;
          }
          if (!e.tapped) return t;
          if (t && t.kind === 'leave') return { ...t, tapped: true };
          s.cards[iid].tapped = true;
          return t;
        }
      }
    });
    // 裏返る前の禁断の鼓動・最終禁断フィールドは離れない（対象に入らない）。封印だけ持ち主の山札へ入り、すべて外れれば禁断解放・禁断爆発する。
    // 動かすカードを決めた後で外す（裏返ったクリーチャーは、この効果では動かない）
    if (e.target.allCards && e.target.count === 'all' && (e.to === 'deckBottom' || e.to === 'deckTop') && [e.target.zone, ...(e.target.extraZones ?? [])].includes('battle')) {
      const owners: PlayerId[] = e.target.owner === 'any' ? [0, 1] : [e.target.owner === 'self' ? controller : other(controller)];
      for (const o of owners) {
        for (const h of [...s.players[o].zones.battle]) {
          const inst = s.cards[h];
          if (!this.reg[inst.cardId]?.forbidden || inst.flipped || !inst.seals?.length) continue;
          const seals = [...inst.seals];
          this.log(`${this.name(h)} の封印${seals.length}枚を山札に加えた（${this.name(h)} はバトルゾーンを離れない）`, inst.owner);
          for (const x of seals) if (s.cards[x]?.zone === 'seal') this.moveCard(x, 'deck', { toTop: e.to === 'deckTop' });
        }
      }
    }
    return r;
  }

  /**
   * 重なったクリーチャーの一番上のカードを外す：すぐ下のカードが、残りのカードを下に持つクリーチャーとして残る（タップの状態は引き継ぐ）。
   * 外したカードはバトルゾーンの一覧から抜けるだけなので、呼んだ側で移動する。残ったカードを返す
   */
  private popTop(top: string): string | null {
    const s = this.s;
    const inst = s.cards[top];
    if (!inst.under.length) return null;
    const [next, ...rest] = inst.under;
    const zone = s.players[inst.owner].zones.battle;
    const k = zone.indexOf(top);
    const n = s.cards[next];
    inst.under = [];
    n.under = rest;
    n.tapped = inst.tapped;
    if (inst.marks?.destroyAfterAttack === s.turn) {
      n.marks = { ...inst.marks };
      n.keywordsTurn = { ...n.keywordsTurn, mustAttack: true };
    }
    n.zone = 'battle';
    if (k >= 0) zone.splice(k, 1, next);
    else zone.push(next);
    return next;
  }

  /** カードを、バトルゾーンのクリーチャー（host）の下に置く */
  /** いずれかのシールドゾーンにある表向きのカード（シールドの上に重ねたものを含む） */
  private faceUpShields(): string[] {
    const s = this.s;
    return [...s.players[0].zones.shield, ...s.players[1].zones.shield].filter((x) => s.cards[x]?.faceUp === true);
  }

  /** シールドゾーンの一覧からカードを外す。下に重なっていたカードがあれば、それが新しいシールドになる */
  private removeFromShield(iid: string): void {
    const s = this.s;
    const inst = s.cards[iid];
    const list = s.players[inst.owner].zones.shield;
    const k = list.indexOf(iid);
    if (k < 0) return;
    const [next, ...rest] = inst.under;
    if (next) {
      list[k] = next;
      s.cards[next].under = rest;
      inst.under = [];
    } else list.splice(k, 1);
  }

  /**
   * 表向きにして、持ち主のシールド1つの上に置く（シールドがなければ表向きの新しいシールドにする）。
   * 上に置いたカードがシールドとして数えられ、元のシールドはその下に入る。どのシールドの上に置くかは、重なりが一番少ないものを選ぶ
   */
  /** 「すべてのプレイヤーは」：自分のカードの効果でも選べない */
  private selfUntargetable(iid: string, controller: PlayerId, source: string): boolean {
    const inst = this.s.cards[iid];
    if (inst?.zone !== 'battle' || inst.owner !== controller) return false;
    const kw = keywords(this.s, this.reg, iid);
    return !!kw.untargetableBySourceAll && !!kw.untargetableBySource && matchFilter(this.s, this.reg, source, kw.untargetableBySource, iid);
  }

  private placeOnShield(iid: string, onto?: string, faceUp = true): void {
    const s = this.s;
    const inst = s.cards[iid];
    const shields = s.players[inst.owner].zones.shield;
    const host = onto ?? [...shields].sort((a, b) => s.cards[a].under.length - s.cards[b].under.length)[0];
    if (inst.zone === 'battle') {
      // バトルゾーンを離れる時は、下のカードを墓地に置く
      for (const u of inst.under) this.moveCard(u, 'graveyard');
      inst.under = [];
    }
    this.moveCard(iid, 'shield', { faceUp });
    if (!host) {
      this.log(`${this.name(iid)} を表向きにして新しいシールドとして置いた`, inst.owner);
      return;
    }
    // 一覧の末尾に入ったカードを、元のシールドの場所に入れ替える
    shields.splice(shields.indexOf(iid), 1);
    shields[shields.indexOf(host)] = iid;
    inst.under = [host, ...s.cards[host].under];
    s.cards[host].under = [];
    this.log(faceUp ? `${this.name(iid)} を表向きにしてシールド1つの上に置いた` : '1枚を裏向きでシールド1つの上に置いた', inst.owner);
  }

  private putUnder(iid: string, host: string, controller: PlayerId): void {
    const s = this.s;
    const h = s.cards[host];
    const inst = s.cards[iid];
    if ((h?.zone !== 'battle' && h?.zone !== 'shield') || !inst || iid === host) return;
    const list = s.players[inst.owner].zones[inst.zone];
    const k = list.indexOf(iid);
    if (inst.zone === 'battle' && k < 0) return; // すでにほかのカードの下にある
    if (k >= 0) list.splice(k, 1);
    if (inst.zone === 'battle') h.under.push(...inst.under.splice(0));
    // 下にあるカードは、ゾーンの一覧には入れずにクリーチャーに持たせる（進化元と同じ扱い）
    inst.tapped = false;
    h.under.push(iid);
    if (h.zone === 'shield') {
      // シールドの下には裏向きで置く
      inst.zone = 'shield';
      inst.faceUp = false;
      this.log('シールドの下にカードを1枚置いた', controller);
      return;
    }
    inst.zone = 'battle';
    inst.faceUp = true;
    this.log(`${this.name(iid)} を ${this.name(host)} の下に置いた`, controller);
    this.underPlaced(host);
  }

  /** 「このクリーチャーの下にN枚目のカードが置かれた時」 */
  /** 3面の表から1つを選んで inst.front に入れる。返事待ちなら false */
  private chooseFront(player: PlayerId, iid: string): boolean {
    const d = this.reg[this.s.cards[iid].cardId];
    const r = this.takeResponse();
    if (!r) {
      this.s.pending = { kind: 'chooseMode', player, source: iid, prompt: 'どのクリーチャーにするか選んでください', options: [d.name, ...d.psychic!.fronts!.map((f) => f.name)] };
      return false;
    }
    this.s.cards[iid].front = Number(r.selected?.[0]) || 0;
    return true;
  }

  /** 飛ベル津バサ「曲通風」：山札を見る・表向きにするかわりに、上から1枚を表向きにするだけになる */
  private deckLookReplaced(player: PlayerId): boolean {
    if (!activeStatics(this.s, this.reg).some((a) => a.static.type === 'deckLookReplace' && a.controller !== player)) return false;
    const top = this.s.players[player].zones.deck.at(-1);
    if (top) this.log(`かわりに山札の上の ${this.name(top)} を表向きにした`, player);
    return true;
  }

  private underPlaced(host: string): void {
    const count = this.s.cards[host].under.length;
    this.triggerFrom(host, 'onUnderReach', (ab) => ab.underReach === count);
  }

  /** 超次元ゾーンにある間の誘発：「自分の〜が出た時、または覚醒した時、このクリーチャーを自分の超次元ゾーンから出してもよい」 */
  private fireHyperspatialTriggers(player: PlayerId, subject: string, awakened: boolean): void {
    const s = this.s;
    for (const h of [...s.players[player].zones.hyperspatial]) {
      const d = def(s, this.reg, h);
      for (const ht of d.handTriggers ?? []) {
        if (ht.when !== 'ownSummon' || !ht.zones?.includes('hyperspatial') || (awakened && !ht.orAwaken)) continue;
        if (!matchFilter(s, this.reg, subject, ht.filter)) continue;
        // 進化元がそろわない時は聞かない
        if (multiEvolveSpec(d) && !defaultEvolveSources(s, this.reg, player, h)) continue;
        this.addTrigger(player, h, this.effectTasks(player, h, [{ type: 'playRevealed', iid: h, as: 'creature' }]));
      }
    }
  }

  /** タップする（効果・攻撃以外）。アンタップ状態からタップした時だけ「タップした時」を誘発させる */
  private setTapped(iid: string, controller: PlayerId): void {
    const inst = this.s.cards[iid];
    if (inst.zone === 'battle' && inst.owner !== controller && isCreatureType(def(this.s, this.reg, iid).type) && activeStatics(this.s, this.reg).some((a) => a.static.type === 'tapProtected' && a.controller === inst.owner && (!a.static.onlySelf || a.source === iid))) return;
    const was = inst.tapped;
    inst.tapped = true;
    this.log(`${this.name(iid)} をタップ`, controller);
    if (!was && inst.zone === 'battle') this.emit({ type: 'CREATURE_TAPPED', iid, ...(inst.owner !== controller ? { byFoe: true } : {}) });
  }

  private moveTo(iid: string, to: ZoneName, controller: PlayerId, toTop = true): Task | void {
    const inst = this.s.cards[iid];
    if (inst.zone === 'battle') return { kind: 'leave', iid, to, cause: 'effect', toTop };
    const from = inst.zone;
    const hidden = from === 'shield' || from === 'deck' || to === 'shield';
    this.moveCard(iid, to, { toTop });
    this.log(`${hidden ? 'カード1枚' : this.name(iid)} を${ZONE_LABEL[from]}から${ZONE_LABEL[to]}へ`, controller);
  }

  /** 効果で進化クリーチャーを出す：進化元を選び（1通りなら自動）、その上に重ねて出す。進化元がなければ出せない */
  private putEvolutionFree(controller: PlayerId, iid: string, enter?: Extract<EffectDef, { type: 'playRevealed' }>['enter']): boolean {
    const s = this.s;
    const name = this.name(iid);
    const spec = multiEvolveSpec(def(s, this.reg, iid));
    if (spec) {
      const auto = spec.deckTop ? null : defaultEvolveSources(s, this.reg, controller, iid);
      if (!auto) {
        this.log(`${name}：進化元がそろっていないので出せない`, controller);
        return false;
      }
      const cands = evolveSourceCandidates(s, this.reg, controller, iid);
      let picks = auto;
      if (spec.atLeast ? cands.length > auto.length || auto.length > spec.count : spec.upTo ? cands.length > 1 : cands.length > spec.count) {
        const r = this.takeResponse();
        if (!r) {
          const cond = spec.minCostTotal ? `（コストの合計${spec.minCostTotal}以上）` : '';
          s.pending = { kind: 'selectCards', player: controller, source: iid, prompt: `${name}：進化元を選んでください${cond}`, candidates: cands, min: spec.upTo ? 1 : spec.count, max: spec.atLeast ? cands.length : spec.count };
          return true;
        }
        // 条件に合わない選び方（コストの合計が足りない等）は、選び直させず自動で選ぶ（CPU が同じ選び方を繰り返して止まらないように）
        if (validEvolveSources(s, this.reg, controller, iid, r.selected ?? [])) picks = r.selected!;
        else this.log(`${name}：選んだ進化元では条件に合わないので、自動で選んだ`, controller);
      }
      this.log(`${name} を${picks.length}枚の上に重ねて出す`, controller);
      this.insertFront({ kind: 'enterBattle', player: controller, iid, evolveFrom: picks, ...enter });
      return false;
    }
    const bases = evolutionBases(s, this.reg, controller, iid);
    if (!bases.length) {
      this.log(`${name}：進化元がいないので出せない`, controller);
      return false;
    }
    let on = bases[0];
    if (bases.length > 1) {
      const r = this.takeResponse();
      const sel = r?.selected?.[0];
      if (!sel || !bases.includes(sel)) {
        s.pending = { kind: 'selectCards', player: controller, source: iid, prompt: `${name}：進化元を1体選んでください`, candidates: bases, min: 1, max: 1 };
        return true;
      }
      on = sel;
    }
    this.log(`${name} を ${this.name(on)} の上に重ねて出す`, controller);
    this.insertFront({ kind: 'enterBattle', player: controller, iid, evolveOn: on, ...enter });
    return false;
  }

  private evolveTask(controller: PlayerId, iid: string, enter?: Extract<EffectDef, { type: 'playRevealed' }>['enter']): Task {
    return { kind: 'effect', controller, source: iid, effect: { type: 'playRevealed', iid, as: 'creature', evolve: true, ...(enter ? { enter } : {}) } };
  }

  private putIntoBattle(iid: string, controller: PlayerId): Task | void {
    const d = def(this.s, this.reg, iid);
    // ドラグハート（ウエポン・フォートレス）は、クリーチャーではないがバトルゾーンに出せる
    if (isNonCreaturePermanent(d.type) && /ドラグハート/.test(d.typeLabel ?? '')) {
      this.log(`${d.name} をバトルゾーンに出す`, controller);
      return { kind: 'enterBattle', player: this.s.cards[iid].owner, iid };
    }
    // エレメントを出す効果：フィールド・タマシードもバトルゾーンに出せる
    if (isNonCreaturePermanent(d.type)) {
      this.log(`${d.name} をバトルゾーンに出す`, controller);
      return { kind: 'enterBattle', player: this.s.cards[iid].owner, iid };
    }
    if (!isCreatureType(d.type)) {
      this.log(`${d.name} はバトルゾーンに出せない`, controller);
      return;
    }
    // 進化クリーチャー：進化元を選んで重ねて出す（進化元がいなければ出ない）
    if (d.type === 'evolution') return this.evolveTask(controller, iid);
    this.log(`${d.name} をバトルゾーンに出す`, controller);
    return { kind: 'enterBattle', player: this.s.cards[iid].owner, iid };
  }

  private lookAtTop(controller: PlayerId, source: string, e: Extract<EffectDef, { type: 'lookAtTop' }>): boolean {
    const s = this.s;
    if (e.onlyIfSameCost && new Set(s.players[controller].zones.deck.slice(0, e.count).map((x) => def(s, this.reg, x).cost)).size !== 1) return false;
    // 「相手の山札を見る」：見る山札の持ち主
    const deckOwner = e.deckOf === 'opponent' ? other(controller) : controller;
    const deck = s.players[deckOwner].zones.deck;
    // 「相手は、自身の山札を見たり〜できない」：自分の山札を見る効果は何もしない
    const lock = !e.from && deckOwner === (e.chooser === 'opponent' ? other(controller) : controller) ? this.deckLockedBy(deckOwner) : null;
    if (lock) {
      this.log(`${this.name(lock)} の能力：${s.players[deckOwner].name} は自身の山札を見られない`, deckOwner);
      return false;
    }
    // 「自分がメクレイドする時、3枚のかわりに4枚を見る」：一番多いものを使う
    const count = e.mekuraid && e.count === 3 ? Math.max(3, ...activeStatics(s, this.reg).flatMap((a) => (a.static.type === 'mekuraidLook' && a.controller === controller ? [a.static.count] : []))) : e.count;
    const top = e.from ? e.from.filter((iid) => s.cards[iid]?.zone === 'deck' && s.cards[iid].owner === deckOwner) : e.fromBottom ? deck.slice(0, count) : deck.slice(-count).reverse();
    if (top.length === 0) return false;
    const tooDear = e.onlyIfTotalCost !== undefined && top.reduce((a, x) => a + def(s, this.reg, x).cost, 0) > e.onlyIfTotalCost;
    const candidates = tooDear ? [] : top.filter((iid) => matchFilter(s, this.reg, iid, e.pickFilter, source));
    let picked: string[] = [];
    const max = Math.min(e.pickCount, candidates.length);
    if (e.pickAll) {
      picked = candidates;
      this.emit({ type: 'CARDS_REVEALED', player: controller, source, iids: top, picked, toLabel: LOOK_DEST_LABEL[e.pickTo] });
    } else if (e.ordered && !e.pickFilter && (e.pickTo === 'deckTop' || e.pickTo === 'deckBottom')) {
      // 見たカードをすべて並べ替える（選んで別の場所へ動かすものは、残りの順番を下で選ぶ）
      const r = this.takeResponse();
      if (!r) {
        s.pending = {
          kind: 'selectCards',
          player: controller,
          source,
          reveal: true,
          ordered: true,
          prompt: `${this.name(source)}：山札の${e.pickTo === 'deckTop' ? '上' : '下'}に置く順に${top.length}枚すべて選ぶ（最後に選んだカードが一番${e.pickTo === 'deckTop' ? '上' : '下'}）`,
          candidates: top,
          min: top.length,
          max: top.length,
        };
        return true;
      }
      // 選ばなかったカードは、表向きにした順で後ろに足す
      const sel = (r.selected ?? []).filter((iid) => top.includes(iid));
      for (const iid of [...sel, ...top.filter((iid) => !sel.includes(iid))]) this.moveCard(iid, 'deck', { toTop: e.pickTo === 'deckTop' });
      this.log(`残り${top.length}枚を好きな順序で山札の${e.pickTo === 'deckTop' ? '上' : '下'}へ`, controller);
      return false;
    } else if (candidates.length > 0) {
      const r = this.takeResponse();
      if (!r) {
        const chooser = e.chooser === 'opponent' ? other(controller) : controller;
        s.pending = {
          kind: 'selectCards',
          player: chooser,
          source,
          reveal: true,
          prompt: `${this.name(source)}：${chooser === controller ? '' : '相手の'}山札の上から${top.length}枚${e.chooser === 'opponent' ? 'の中' : 'を見て'}から、${e.pickMaxTotalCost !== undefined ? `コストの合計が${e.pickMaxTotalCost}以下になるように` : ''}${max}枚${e.mustPick ? '' : 'まで'}選ぶ（選んだカードは${LOOK_DEST_LABEL[e.pickTo]}${e.pickToAlt ? `か${LOOK_DEST_LABEL[e.pickToAlt]}` : ''}）`,
          candidates,
          min: e.mustPick ? max : 0,
          max,
        };
        return true;
      }
      picked = r.selected ?? [];
    }
    // 「コストの合計がN以下になるように」：選んだ順に、合計を超えるカードは外す
    if (e.pickMaxTotalCost !== undefined) {
      let sum = 0;
      picked = picked.filter((iid) => {
        const c = def(s, this.reg, iid).cost;
        if (sum + c > e.pickMaxTotalCost!) return false;
        sum += c;
        return true;
      });
    }
    if (e.pickDistinctRaces) {
      const seen = new Set<string>();
      picked = picked.filter((iid) => {
        const races = def(s, this.reg, iid).races;
        if (races.some((r) => seen.has(r))) return false;
        races.forEach((r) => seen.add(r));
        return true;
      });
    }
    const followUps: Task[] = [];
    // 「手札に加えるかマナゾーンに置く」：行き先は1枚ずつ後で選ぶ
    if (e.pickToAlt && picked.length) followUps.push(...this.effectTasks(controller, source, [{ type: 'chooseDest', iids: picked, options: [e.pickTo === 'deckBottom' || e.pickTo === 'deckTop' || e.pickTo === 'none' || e.pickTo === 'under' || e.pickTo === 'hyperspatial' ? 'hand' : e.pickTo, e.pickToAlt], ...(e.pickTapped ? { tapped: true } : {}) }]));
    // 選んだカードは、後の文の「選んだ呪文」「そのカード」で指せる
    s.lastChosen = [...picked];
    if (e.returnSpellIfCiv && s.cards[source] && picked.some((x) => matchFilter(s, this.reg, x, { civilization: e.returnSpellIfCiv }))) s.cards[source].returnSpell = true;
    for (const iid of e.pickToAlt ? [] : picked) {
      // 出したカードがターンの終わりに離れる
      const leaving = e.pickEndOfTurn ? { endOfTurn: e.pickEndOfTurn } : {};
      if (e.pickTo === 'none' || e.pickTo === 'deckTop') continue;
      if (e.pickTo === 'under') {
        if (s.cards[source]?.zone === 'battle') this.putUnder(iid, source, controller);
        continue;
      }
      if (e.pickTo === 'deckBottom') {
        this.moveCard(iid, 'deck', { toTop: false });
        this.log('カード1枚を山札の下に置いた', controller);
        continue;
      }
      if (e.pickTo === 'battle') {
        const t = this.putIntoBattle(iid, controller);
        if (t?.kind === 'enterBattle' && e.pickTapped) t.tapped = true;
        if (t) {
          // 出すまでは手札を経由しないよう、山札から直接出す
          followUps.push(e.pickGrant && t.kind === 'effect' ? this.evolveTask(controller, iid, { grant: { ...e.pickGrant, by: controller } }) : e.pickGrant && t.kind === 'enterBattle' ? { ...t, ...leaving, grant: { ...e.pickGrant, by: controller } } : t);
          // 「このクリーチャーをその上に置く」：手札にあるこのカードを、出したクリーチャーの上に進化として置く
          if (e.evolveSelfOnto && t.kind === 'enterBattle' && s.cards[source]?.zone === 'hand') {
            followUps.push({ kind: 'enterBattle', player: controller, iid: source, evolveOn: iid });
            this.log(`${this.name(source)} を ${this.name(iid)} の上に置く`, controller);
          }
          continue;
        }
      }
      this.moveCard(iid, e.pickTo === 'battle' ? 'hand' : e.pickTo);
      if (e.pickTapped && e.pickTo === 'mana') s.cards[iid].tapped = true;
      if (e.pickFaceUp && e.pickTo === 'shield') s.cards[iid].faceUp = true;
      this.log(`山札から${e.pickTo === 'shield' ? 'カード1枚' : this.name(iid)}を${ZONE_LABEL[e.pickTo === 'battle' ? 'hand' : e.pickTo]}へ`, controller);
    }
    const rest = top.filter((iid) => !picked.includes(iid));
    // 続けて選ぶ分がある：残りのカードから、次の条件で選ぶ
    if (e.more?.length && rest.length) {
      const [next, ...more] = e.more;
      this.insertFront(...followUps, ...this.effectTasks(controller, source, [{ type: 'lookAtTop', count: rest.length, ...next, restTo: e.restTo, from: rest, ...(more.length ? { more } : {}) }]));
      return false;
    }
    if (e.restTo === 'shuffle') {
      this.shuffle(deckOwner);
      // 「その後山札をシャッフルし、その呪文を山札の一番上に置く」：選んだカードを山札の一番上（配列の末尾）へ
      if (e.pickTo === 'deckTop' && picked.length) {
        const deck = s.players[deckOwner].zones.deck;
        for (const iid of picked) {
          const k = deck.indexOf(iid);
          if (k < 0) continue;
          deck.splice(k, 1);
          deck.push(iid);
          s.cards[iid].faceUp = false;
        }
        this.log(`${picked.map((x) => this.name(x)).join('・')} を山札の一番上に置いた`, controller);
      }
    } else if (e.restTo === 'top') {
      for (const iid of rest) s.cards[iid].faceUp = false;
      // 下から見た残りは、好きな順序で山札の上に置く
      if (e.fromBottom && rest.length >= 2) followUps.push(...this.effectTasks(controller, source, [{ type: 'lookAtTop', count: rest.length, pickCount: rest.length, pickTo: 'deckTop', restTo: 'top', from: rest, ordered: true }]));
      else if (e.fromBottom) for (const iid of rest) this.moveCard(iid, 'deck');
    } else if (e.restTo === 'topOrBottom') {
      // 「残りを山札の上または下に置く」：残りから山札の下に置くカードを選ぶ（選ばなかったカードは上に残る）
      for (const iid of rest) s.cards[iid].faceUp = false;
      if (rest.length) followUps.push(...this.effectTasks(controller, source, [{ type: 'lookAtTop', count: rest.length, pickCount: rest.length, pickTo: 'deckBottom', restTo: 'top', from: rest, ...(e.deckOf ? { deckOf: e.deckOf } : {}) }]));
    } else if (e.restTo === 'deckBottom' && rest.length >= 2) {
      // 「残りを好きな順序で山札の下に置く」：順序を選ぶ（ほかの続きより先に。残りはそれまで山札の上にある）
      followUps.unshift(...this.effectTasks(controller, source, [{ type: 'lookAtTop', count: rest.length, pickCount: rest.length, pickTo: 'deckBottom', restTo: 'deckBottom', from: rest, ordered: true, ...(e.deckOf ? { deckOf: e.deckOf } : {}) }]));
    } else {
      for (const iid of rest) {
        if (e.restTo === 'deckBottom') this.moveCard(iid, 'deck', { toTop: false });
        else this.moveCard(iid, e.restTo);
        if (e.restTapped && e.restTo === 'mana') s.cards[iid].tapped = true;
      }
      if (rest.length) this.log(`残り${rest.length}枚を${e.restTo === 'deckBottom' ? '山札の下' : ZONE_LABEL[e.restTo]}へ`, controller);
    }
    this.insertFront(...followUps);
    return false;
  }

  /**
   * 覚醒リンク：バトルゾーンに自分の条件のクリーチャー（名前で指定）がそろっていれば、このクリーチャーと裏返してリンクする。
   * リンクしたクリーチャーは1体のサイキック・スーパー・クリーチャーになり、ほかのセルは links に入る
   */
  private awakenLink(controller: PlayerId, source: string): void {
    const s = this.s;
    const inst = s.cards[source];
    const d = inst && this.reg[inst.cardId];
    const link = d?.psychic?.link;
    if (!inst || inst.zone !== 'battle' || inst.flipped || !link || inst.owner !== controller) return;
    if (d.typeLabel?.includes('ドラグハート') && activeStatics(s, this.reg).some((a) => a.static.type === 'cannotDragonSolve' && a.controller !== inst.owner)) return;
    const bz = s.players[controller].zones.battle;
    const norm = (x: string) => x.normalize('NFKC').replace(/[\s　]+/g, '');
    const cells: string[] = [];
    for (const name of link.names) {
      const want = norm(name);
      // ドラグハート（フォートレス・ウエポン）はクリーチャーではないので battleAndFields から探す
      const hit = battleAndFields(s, this.reg, controller).find(
        (b) => b !== source && !cells.includes(b) && !s.cards[b].flipped && !!this.reg[s.cards[b].cardId]?.psychic && norm(def(s, this.reg, b).name).startsWith(want),
      );
      if (!hit) return;
      cells.push(hit);
    }
    for (const c of cells) {
      bz.splice(bz.indexOf(c), 1);
      // リンクしたセルはバトルゾーンにあるが、一覧には入らず上のクリーチャーの一部になる
      s.cards[c].zone = 'battle';
    }
    // セルのうち1枚でも召喚酔いしていなければ、リンクしたクリーチャーも召喚酔いしない
    inst.enteredTurn = Math.min(inst.enteredTurn, ...cells.map((c) => s.cards[c].enteredTurn));
    inst.tapped = inst.tapped && cells.every((c) => s.cards[c].tapped);
    if (!isCreatureType(d.type)) {
      // 合体龍解・スーパー龍解：装備から外れ、このターンに出たクリーチャーとして扱う
      inst.enteredTurn = s.turn;
      inst.tapped = false;
      for (const c of [source, ...cells]) delete s.cards[c].equippedTo;
    }
    inst.links = cells;
    inst.flipped = true;
    this.triggerFrom(source, 'onAwaken');
    this.fireHyperspatialTriggers(controller, source, true);
    this.log(`覚醒リンク！ ${[source, ...cells].map((c) => this.reg[s.cards[c].cardId].name).join('・')} が ${def(s, this.reg, source).name} になった`, controller);
  }

  /**
   * 合体龍解（進化）：ドラグハート・ウエポン source と自分の《name》を裏返してリンクし、source を装備していたクリーチャーから進化する。
   * 進化元の状態（タップ・召喚酔い・攻撃中・他の装備）は引き継ぐ
   */
  private equipEvolveLink(controller: PlayerId, source: string, name: string, race?: string): void {
    const s = this.s;
    const inst = s.cards[source];
    const host = inst?.equippedTo;
    if (!host || inst.zone !== 'battle' || inst.flipped || !this.reg[inst.cardId].psychic || s.cards[host]?.zone !== 'battle') return;
    if (race && !def(s, this.reg, host).races.some((r) => r.includes(race))) return;
    const norm = (x: string) => x.normalize('NFKC').replace(/[\s　]+/g, '');
    const bz = s.players[controller].zones.battle;
    const partner = bz.find((b) => b !== source && !s.cards[b].flipped && !!this.reg[s.cards[b].cardId].psychic && norm(def(s, this.reg, b).name) === norm(name));
    if (!partner) return;
    const base = s.cards[host];
    delete inst.equippedTo;
    delete s.cards[partner].equippedTo;
    bz.splice(bz.indexOf(partner), 1);
    bz.splice(bz.indexOf(source), 1);
    bz.splice(bz.indexOf(host), 1, source);
    inst.under = [host, ...base.under];
    base.under = [];
    inst.links = [partner];
    inst.flipped = true;
    inst.tapped = base.tapped;
    // ドラグハート・スーパー・クリーチャーは召喚酔いしない（総合ルール 808.1a）
    inst.enteredTurn = 0;
    for (const w of bz) if (s.cards[w].equippedTo === host) s.cards[w].equippedTo = source;
    this.fireHyperspatialTriggers(controller, source, true);
    this.log(`合体龍解！ ${this.name(host)} が ${def(s, this.reg, source).name} に進化`, controller);
    if (s.combat?.attacker === host) {
      this.carryAttackCount(host, source);
      s.combat.attacker = source;
      for (const t of s.queue) if (t.kind === 'blockStep' || t.kind === 'attackResolve' || t.kind === 'attackEnd') t.attacker = source;
    }
    this.stacked(source);
  }

  /** リンク解除：リンクしているセルをすべてバトルゾーンに戻して表に返す（keep 以外は残る）。戻したセルの一覧を返す */
  /** G・リンクを外して、1枚ずつのクリーチャーに戻す */
  private splitGodLink(head: string) {
    const s = this.s;
    const cells = s.cards[head].godLinks ?? [];
    delete s.cards[head].godLinks;
    const bz = s.players[s.cards[head].owner].zones.battle;
    let at = bz.indexOf(head) + 1;
    for (const c of cells) {
      s.cards[c].tapped = s.cards[head].tapped;
      bz.splice(at++, 0, c);
    }
  }

  private unlink(top: string): string[] {
    const s = this.s;
    const inst = s.cards[top];
    const cells = inst.links ?? [];
    const bz = s.players[inst.owner].zones.battle;
    delete inst.links;
    delete inst.flipped;
    delete inst.third;
    let at = bz.indexOf(top) + 1;
    for (const c of cells) {
      const ci = s.cards[c];
      ci.zone = 'battle';
      ci.tapped = inst.tapped;
      delete ci.flipped;
      bz.splice(at++, 0, c);
    }
    return [top, ...cells];
  }

  /**
   * 自分の封印を count 枚まで墓地に置く（Dスイッチ）。封印の付いた自分のカードを選び、選んだ順にその封印をすべて外す。
   * 禁断の鼓動の封印がなくなれば禁断解放する
   */
  private removeOwnSeals(controller: PlayerId, source: string, count: number, self?: boolean, must?: boolean): boolean {
    const s = this.s;
    const src = s.cards[source];
    // Dスイッチ：上下逆さまにする（ゲーム中に一度）
    if (src && this.reg[src.cardId]?.abilities?.some((a) => a.dSwitch)) src.dSwitched = true;
    if (this.sealsLocked(controller, source)) return false;
    const final = this.finalField(controller);
    if (final) {
      this.log(`${this.name(final)} の能力により、コマンドの召喚でしか封印を外せない`, controller);
      return false;
    }
    const holders = s.players[controller].zones.battle.filter((b) => s.cards[b].seals?.length && (!self || b === source));
    if (!holders.length) {
      this.log(`${this.name(source)}：封印の付いたカードがありません`, controller);
      return false;
    }
    const r = this.takeResponse();
    if (!r) {
      s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：封印を外すカードを選ぶ（選んだ順に、合わせて${count}枚${must ? '' : 'まで'}墓地に置く）`, candidates: holders, min: must ? 1 : 0, max: holders.length };
      return true;
    }
    let left = count;
    for (const h of r.selected ?? []) {
      if (!holders.includes(h)) continue;
      while (left > 0 && s.cards[h].seals?.length) {
        const top = s.cards[h].seals![s.cards[h].seals!.length - 1];
        this.moveCard(top, 'graveyard');
        left--;
      }
    }
    this.log(`${this.name(source)}：封印を${count - left}枚墓地に置いた`, controller);
    return false;
  }

  /** 超魂レイド：山札の上から3枚を表向きにし、進化元になれるカードを1枚この下に置いてもよい。残りは好きな順序で山札の下へ */
  private soulRaid(controller: PlayerId, source: string): boolean {
    const s = this.s;
    const src = s.cards[source];
    if (!src || src.zone !== 'battle') return false;
    const deck = s.players[controller].zones.deck;
    const top = deck.slice(-3).reverse();
    if (!top.length) return false;
    const candidates = top.filter((iid) => canBeEvolutionSource(s, this.reg, iid, source));
    let picked: string | undefined;
    if (candidates.length) {
      const r = this.takeResponse();
      if (!r) {
        s.pending = { kind: 'selectCards', player: controller, source, reveal: true, prompt: `${this.name(source)}：超魂レイド。山札の上から${top.length}枚のうち、この下に置くカードを1枚まで選ぶ`, candidates, min: 0, max: 1 };
        return true;
      }
      picked = r.selected?.[0];
    }
    this.log(`${this.name(source)} の超魂レイド：山札の上から${top.length}枚を表向きにした（${top.map((i) => this.name(i)).join('・')}）`, controller);
    if (picked) {
      deck.splice(deck.indexOf(picked), 1);
      const p = s.cards[picked];
      p.zone = 'battle';
      p.faceUp = true;
      p.tapped = false;
      src.under.push(picked);
      this.log(`${this.name(picked)} を ${this.name(source)} の下に置いた`, controller);
      this.underPlaced(source);
    }
    for (const iid of top) if (iid !== picked) this.moveCard(iid, 'deck', { toTop: false });
    return false;
  }

  /** クリーチャーを別のクリーチャーの上に重ねた時 */
  private stacked(iid: string): void {
    const s = this.s;
    this.triggerFrom(iid, 'onStacked');
    if (def(s, this.reg, iid).type !== 'evolution') return;
    for (const b of [...s.players[s.cards[iid].owner].zones.battle]) if (b !== iid) this.triggerFrom(b, 'onOwnStacked', undefined, iid);
  }

  /** 対象を選んで fn を適用する。選択が必要なら pending を立てて true を返す */
  private withTargets(controller: PlayerId, source: string, spec: TargetSpec, verb: string, harmful: boolean, fn: (iid: string) => Task | void): boolean {
    const s = this.s;
    if (spec.exceptChosen) {
      const out = s.lastChosen ?? [];
      spec = { ...spec, exceptChosen: undefined, filter: { ...(spec.filter ?? {}), notIids: out } };
    }
    if (spec.maxTotalCostCount) spec = { ...spec, maxTotalCostCount: undefined, maxTotalCost: countQuantity(s, this.reg, controller, spec.maxTotalCostCount, true, source) };
    if (spec.maxTotalCostOfChosen) spec = { ...spec, maxTotalCostOfChosen: undefined, maxTotalCost: (s.lastChosen ?? []).filter((x) => s.cards[x]).reduce((a, x) => a + def(s, this.reg, x).cost, 0) + (spec.chosenCostPlus ?? 0) };
    if (spec.totalPowerBelowSource) spec = { ...spec, totalPowerBelowSource: undefined, maxTotalPower: s.cards[source]?.zone === 'battle' ? power(s, this.reg, source) - 1 : 0 };
    if (spec.maxTotalPowerOfSource) spec = { ...spec, maxTotalPowerOfSource: undefined, maxTotalPower: s.cards[source]?.zone === 'battle' ? power(s, this.reg, source) : 0 };
    if (spec.countOfChosen) spec = { ...spec, countOfChosen: undefined, count: (s.lastChosen ?? []).length + (spec.countPlus ?? 0), upTo: !spec.countExact };
    if (spec.maxTotalPowerOfChosen) spec = { ...spec, maxTotalPowerOfChosen: undefined, maxTotalPower: Math.max(0, ...(s.lastChosen ?? []).filter((x) => s.cards[x]?.zone === 'battle').map((x) => power(s, this.reg, x))) };
    if (spec.maxTotalPowerBelowEvent) {
      const x = spec.powerBelowIid ?? source;
      spec = { ...spec, maxTotalPowerBelowEvent: undefined, maxTotalPower: s.cards[x] ? power(s, this.reg, x) - 1 : 0 };
    }
    if (spec.sameNameAsChosen) {
      const x = (s.lastChosen ?? []).find((c) => s.cards[c]);
      spec = { ...spec, sameNameAsChosen: undefined, filter: { ...(spec.filter ?? {}), nameEquals: x ? def(s, this.reg, x).name : '' } };
    }
    if (spec.maxPowerBelowSource) spec = { ...spec, maxPowerBelowSource: undefined, filter: { ...(spec.filter ?? {}), maxPower: power(s, this.reg, source) - 1 } };
    if (spec.maxPowerBelowPaid) {
      const race = spec.maxPowerBelowPaid;
      const paid = (s.cards[source]?.paidCards ?? []).map((c) => def(s, this.reg, c)).filter((d) => d.races.some((r) => r.includes(race)));
      spec = { ...spec, maxPowerBelowPaid: undefined, filter: { ...(spec.filter ?? {}), maxPower: Math.max(0, ...paid.map((d) => d.power ?? 0)) - 1 } };
    }
    if (spec.maxPowerSumOfChosen) {
      const sum = (s.lastChosen ?? []).filter((c) => s.cards[c]?.zone === 'battle').reduce((a, c) => a + power(s, this.reg, c), 0);
      spec = { ...spec, maxPowerSumOfChosen: undefined, filter: { ...(spec.filter ?? {}), maxPower: sum || -1 } };
    }
    if (spec.maxPowerOfChosen) {
      const x = (s.lastChosen ?? []).find((c) => ['battle', 'deck'].includes(s.cards[c]?.zone)); // deck：山札から見せて選んだカード
      spec = { ...spec, maxPowerOfChosen: undefined, filter: { ...(spec.filter ?? {}), maxPower: x ? power(s, this.reg, x) : -1 } };
    }
    if (spec.maxCostOfChosen) {
      const costs = (s.lastChosen ?? []).filter((x) => s.cards[x]).map((x) => def(s, this.reg, x).cost);
      spec = { ...spec, maxCostOfChosen: undefined, filter: { ...(spec.filter ?? {}), maxCost: costs.length ? Math.max(...costs) + (spec.chosenCostPlus ?? 0) : -1 } };
    }
    // 唱えている呪文のコスト（「コスト4以下の呪文によって選べない」の判定用）
    const src = s.cards[source];
    const srcDef = src && src.zone === 'hand' ? def(s, this.reg, source) : undefined;
    const spellCost = srcDef ? (srcDef.type === 'spell' ? srcDef.cost : srcDef.twin?.cost) : undefined;
    // 能力を使っているクリーチャーのコスト（「コスト5以下のクリーチャーの能力によって選べない」の判定用）
    const creatureCost = src && src.zone !== 'hand' && isCreatureType(def(s, this.reg, source).type) ? def(s, this.reg, source).cost : undefined;
    const candidates = targetCandidates(s, this.reg, controller, spec, source).filter(
      (c) =>
        // 解決中の呪文（手札にある）は、手札を含む選択（extraZones も）の候補にしない。「それ」などで決まった相手は除外しない
        (c !== source || s.cards[c].zone !== 'hand' || !!spec.ref || !!spec.iids || !!spec.filter?.selfOnly) &&
        (!spec.minCostOwnerMana || def(s, this.reg, c).cost >= s.players[s.cards[c].owner].zones.mana.length) &&
        // 「相手に選ばれない」クリーチャーは、相手が選ぶ効果の候補にしない（「すべて」は選ばないので対象になる）
        !(spec.count !== 'all' && spec.chooser !== 'owner' && s.cards[c].owner !== controller && isUntargetable(s, this.reg, c, spellCost, creatureCost, source)) &&
        !this.selfUntargetable(c, controller, source) &&
        // 「多色ではない呪文の効果、または、多色ではないクリーチャーの能力によって選べない」
        !(spec.count !== 'all' && spec.chooser !== 'owner' && s.cards[c].owner !== controller && keywords(s, this.reg, c).untargetableByMono && src && def(s, this.reg, source).civilizations.length === 1) &&
        // 「火の呪文または火のクリーチャーの能力によって選べない」
        !(spec.count !== 'all' && spec.chooser !== 'owner' && s.cards[c].owner !== controller && ((civ) => civ && (spellCost !== undefined && srcDef!.type !== 'spell' ? srcDef!.twin! : def(s, this.reg, source)).civilizations.includes(civ))(keywords(s, this.reg, c).untargetableByCiv)) &&
        // 「光以外の呪文によって選べない」
        !(spec.count !== 'all' && spec.chooser !== 'owner' && s.cards[c].owner !== controller && spellCost !== undefined && ((civ) => civ && !(srcDef!.type === 'spell' ? srcDef! : srcDef!.twin!).civilizations.includes(civ))(keywords(s, this.reg, c).untargetableBySpellNotCiv)),
    );
    if (candidates.length === 0 && spec.refPick) s.lastDid = false;
    if (candidates.length === 0) {
      // 決まった相手（それ・そのクリーチャー）がもういない時は何もしない
      if (!spec.ref && !spec.iids) {
        this.log(`${this.name(source)}：対象がいません`, controller);
        s.lastChosen = [];
      }
      return false;
    }
    let chosen: string[];
    // 「3枚ずつ選び、残りを〜」：残すカードを選び、それ以外に行う
    if (spec.keep !== undefined) {
      if (candidates.length <= spec.keep) {
        s.lastChosen = [];
        return false;
      }
      const r = this.takeResponse();
      if (!r) {
        const chooser = spec.chooser === 'owner' ? s.cards[candidates[0]].owner : spec.chooser === 'opponent' ? other(controller) : controller;
        s.pending = { kind: 'selectCards', player: chooser, source, prompt: `${this.name(source)}：残すカードを${spec.keep}枚選んでください（残りを${verb}）`, candidates, min: spec.keep, max: spec.keep, harmful: false };
        return true;
      }
      const kept = r.selected ?? [];
      const tasks: Task[] = [];
      chosen = candidates.filter((c) => !kept.includes(c));
      s.lastChosen = [...chosen];
      for (const iid of chosen) {
        const t = fn(iid);
        if (t) tasks.push(t);
      }
      this.insertFront(...tasks);
      return false;
    }
    // 「可能ならこのクリーチャーを選ぶ」：相手が選ぶ時、そのクリーチャーを先に選ぶ
    const lures =
      spec.count === 'all' || spec.ref || spec.iids || spec.zone !== 'battle'
        ? []
        : candidates.filter((c) => s.cards[c].owner !== (spec.chooser === 'owner' ? s.cards[c].owner : controller) && keywords(s, this.reg, c).lure);
    // 「可能ならカワイさが一番のクリーチャーを選ぶ」
    if (!lures.length && spec.count !== 'all' && !spec.ref && !spec.iids && spec.zone === 'battle') {
      const foes = candidates.filter((c) => s.cards[c].owner !== (spec.chooser === 'owner' ? s.cards[c].owner : controller));
      if (foes.length && battleCards(s, this.reg, s.cards[foes[0]].owner).some((b) => keywords(s, this.reg, b).cuteLure)) {
        const top = Math.max(...foes.map((c) => cuteness(s, this.reg, c)));
        lures.push(...foes.filter((c) => cuteness(s, this.reg, c) === top));
      }
    }
    if (((spec.ref || spec.iids) && !spec.refPick) || spec.count === 'all') chosen = candidates;
    else if (lures.length >= Math.min(spec.count, candidates.length)) {
      if (lures.length > spec.count) {
        const r = this.takeResponse();
        if (!r) {
          s.pending = { kind: 'selectCards', player: controller, source, prompt: `${this.name(source)}：${spec.count}枚選んで${verb}`, candidates: lures, min: spec.count, max: spec.count, harmful };
          return true;
        }
        chosen = r.selected ?? [];
      } else chosen = lures;
    } else {
      const n = Math.min(spec.count, candidates.length);
      const fitsTotal =
        (spec.maxTotalCost === undefined || candidates.reduce((a, c) => a + def(s, this.reg, c).cost, 0) <= spec.maxTotalCost) &&
        (spec.maxTotalPower === undefined || candidates.reduce((a, c) => a + power(s, this.reg, c), 0) <= spec.maxTotalPower);
      if (!spec.upTo && candidates.length <= spec.count && fitsTotal) chosen = candidates;
      else {
        const r = this.takeResponse();
        if (!r) {
          let chooser = spec.chooser === 'owner' ? s.cards[candidates[0]].owner : spec.chooser === 'opponent' ? other(controller) : controller;
          // 「相手がクリーチャーを選ぶ時、かわりに自分が選ぶ」
          if (spec.zone === 'battle' && activeStatics(s, this.reg).some((a) => a.static.type === 'chooseForOpponent' && a.controller === other(chooser))) chooser = other(chooser);
          if (spec.zone === 'shield' && s.cards[candidates[0]].owner !== chooser && this.picksOwnShields(s.cards[candidates[0]].owner)) chooser = s.cards[candidates[0]].owner;
          s.pending = {
            kind: 'selectCards',
            player: chooser,
            source,
            prompt: `${this.name(source)}：${spec.distinctCost ? 'コストがすべて異なるように' : ''}${spec.maxTotalPower !== undefined ? `パワーの合計が${spec.maxTotalPower}以下になるように` : ''}${spec.maxTotalCost !== undefined ? `コストの合計が${spec.maxTotalCost}以下になるように` : ''}${spec.upTo ? `${n}枚まで` : `${n}枚`}選んで${verb}`,
            candidates,
            min: spec.upTo ? Math.min(spec.countPlus ?? 0, n) : n,
            max: n,
            harmful,
            // 手札から選ぶ時は中身を見て選ぶ（「相手の手札を見て1枚選び」）
            ...(spec.zone === 'hand' ? { reveal: true } : {}),
          };
          return true;
        }
        chosen = r.selected ?? [];
      }
    }
    // 「コストが異なるクリーチャーを好きな数」：選んだ順に、同じコストのカードは外す
    if (spec.distinctCost) {
      const costs = new Set<number>();
      chosen = chosen.filter((iid) => !costs.has(def(s, this.reg, iid).cost) && !!costs.add(def(s, this.reg, iid).cost));
    }
    // 「名前が異なる〜」：同じ名前は選んだ順に1枚だけ
    if (spec.filter?.distinctNames) {
      const seen = new Set<string>();
      chosen = chosen.filter((iid) => !seen.has(def(s, this.reg, iid).name) && !!seen.add(def(s, this.reg, iid).name));
    }
    // 「コストの合計がN以下になるように」：選んだ順に、合計を超えるカードは外す
    if (spec.maxTotalCost !== undefined) {
      let sum = 0;
      chosen = chosen.filter((iid) => {
        const c = def(s, this.reg, iid).cost;
        if (sum + c > spec.maxTotalCost!) return false;
        sum += c;
        return true;
      });
    }
    // 「パワーの合計がN以下になるよう」：選んだ順に、合計を超えるカードは外す
    if (spec.maxTotalPower !== undefined) {
      let sum = 0;
      chosen = chosen.filter((iid) => {
        const p = power(s, this.reg, iid);
        if (sum + p > spec.maxTotalPower!) return false;
        sum += p;
        return true;
      });
    }
    // 「可能ならこのクリーチャーを選ぶ」：選べる数より少なければ、残りを選んだものに加える
    if (lures.length && spec.count !== 'all' && lures.length < spec.count && !lures.every((l) => chosen.includes(l))) {
      chosen = [...lures, ...chosen.filter((c) => !lures.includes(c))].slice(0, Math.max(chosen.length, lures.length));
    }
    // 「コストの合計がN以上になるように」：足りなければ選ばなかったことにする
    if (spec.minTotalCost !== undefined && chosen.reduce((a, c) => a + def(s, this.reg, c).cost, 0) < spec.minTotalCost) chosen = [];
    // 「それ」「その捨てたカード」で指すために覚える
    if ((!spec.ref && !spec.iids) || spec.remember) s.lastChosen = [...chosen];
    // 「その中から選ぶ」：選んだかどうかを覚える（「こうして実行しなければ」）
    if (spec.refPick) s.lastDid = chosen.length > 0;
    // 「相手に選ばれた時」：相手の能力で選ばれたバトルゾーンのクリーチャー（「すべて」は選んでいない）
    if (spec.count !== 'all' && !spec.ref && !spec.iids) {
      for (const iid of chosen) if (s.cards[iid].zone === 'battle' && s.cards[iid].owner !== controller) this.emit({ type: 'CARD_TARGETED', iid, by: controller });
    }
    const tasks: Task[] = [];
    for (const iid of chosen) {
      const t = fn(iid);
      if (t) tasks.push(t);
    }
    this.insertFront(...tasks);
    return false;
  }

  // ───────────────────────── 誘発 ─────────────────────────
  private abilityTasks(ab: TriggeredAbility, controller: PlayerId, source: string, subject?: string): Task[] {
    if (ab.condition && !evalCondition(this.s, this.reg, controller, bindCondition(ab.condition, subject), false, source)) return [];
    // 「こうして捨てたカード以下のコスト」「それよりパワーの小さい」：誘発の原因のカードの値にする
    // 誘発の原因がない（このクリーチャー自身が出た時など）なら、原因は能力を持つカード
    const subj = subject && this.s.cards[subject] ? subject : this.s.cards[source] ? source : undefined;
    const effects = bindSubjectFilters(
      bindEvent(ab.effects, subject),
      subj ? def(this.s, this.reg, subj) : undefined,
      subj ? (this.s.cards[subj].zone === 'battle' ? power(this.s, this.reg, subj) : (def(this.s, this.reg, subj).power ?? 0)) : 0,
    );
    if (ab.optional) return [{ kind: 'confirmOptional', controller, source, effects }];
    return this.effectTasks(controller, source, effects);
  }

  /** subject: 誘発の原因になったカード（「そのクリーチャー」） */
  /** クリーチャー以外のエレメントが出た時：「〜エレメントが出た時」（elements）の誘発だけを起こす（クリーチャーは CREATURE_SUMMONED で起こす） */
  private fireElementEntered(iid: string, player: PlayerId): void {
    const s = this.s;
    for (const p of [0, 1] as PlayerId[]) {
      for (const x of [...s.players[p].zones.battle]) {
        if (x === iid) continue;
        this.triggerFrom(x, 'onOtherSummon', (ab) => !!ab.elements && this.whoMatches(ab.who, s.cards[x].owner, player) && matchFilter(s, this.reg, iid, ab.filter), iid);
      }
    }
  }

  private doublesLeave(iid: string, when: TriggeredAbility['when']): boolean {
    if (!['onDestroyed', 'onLeave', 'onOtherDestroyed', 'onOtherLeave', 'onBattleDestroyed'].includes(when)) return false;
    const c = this.s.cards[iid];
    return !!c && isCreatureType(def(this.s, this.reg, iid).type) && activeStatics(this.s, this.reg).some((a) => a.static.type === 'doubleLeaveTriggers' && a.controller === c.owner && (!a.static.destroyedOnly || (when !== 'onLeave' && when !== 'onOtherLeave')));
  }

  /** turnStatic で与えた誘発（turnTrigger） */
  private turnTriggers(when: 'onOtherSummon' | 'onOtherTap' | 'onOtherAttack' | 'onOwnBlocked' | 'onSpellCast', iid: string): void {
    const s = this.s;
    for (const a of activeStatics(s, this.reg)) {
      if (a.static.type !== 'turnTrigger') continue;
      const ab = a.static.ability;
      if (ab.when === when && this.whoMatches(ab.who, a.controller, s.cards[iid].owner) && matchFilter(s, this.reg, iid, ab.filter, a.source)) this.addTrigger(a.controller, a.source, this.abilityTasks(ab, a.controller, a.source, iid));
    }
  }

  /** 相手の「{xB}能力を使えない」が効いているか */
  private superTriggerLocked(player: PlayerId): boolean {
    return activeStatics(this.s, this.reg).some((a) => a.static.type === 'noSuperTrigger' && a.controller !== player);
  }

  /** いま処理している破壊が、相手の呪文によるもの */
  private foeSpellKill = false;
  private foeSpellZero = false;

  private triggerFrom(iid: string, when: TriggeredAbility['when'], extra?: (ab: TriggeredAbility) => boolean, subject?: string, again?: boolean, wrap?: (effects: EffectDef[]) => EffectDef[]): void {
    if (!again && this.doublesLeave(iid, when)) this.triggerFrom(iid, when, extra, subject, true);
    const s = this.s;
    const inst = s.cards[iid];
    if (!inst || isIgnored(s, this.reg, iid)) return;
    if (inst.muteOwnEntry && (when === 'onSummon' || (when === 'onOtherSummon' && !!subject && s.cards[subject]?.muteOwnEntry))) return;
    // 「このターン、相手のクリーチャーの能力すべてを無視する」
    if (abilitiesIgnored(s, this.reg, iid)) return;
    const front = def(s, this.reg, iid);
    const d = when === 'onLeave' && inst.zone !== 'battle' && inst.leftAsForbidden ? { ...front, type: 'creature' as const, abilities: front.forbidden!.creature.abilities } : front;
    // 城と、表向きの裁きの紋章（呪文）はシールドゾーンで働く
    const castle = (isCastleDef(d) || d.races.includes('裁きの紋章')) && inst.zone === 'shield' && inst.faceUp;
    // 「次に出る自分のクリーチャーの能力は、1度のかわりに2度トリガーする」
    if (!again && when === 'onSummon' && isCreatureType(d.type) && s.doubleNextEnter?.includes(inst.owner)) {
      const size = () => s.queue.length + (s.waiting?.length ?? 0);
      const before = size();
      this.triggerFrom(iid, when, extra, subject, true);
      if (size() > before) s.doubleNextEnter = s.doubleNextEnter.filter((p) => p !== inst.owner);
    }
    if (!again && when === 'onAttack' && inst.doubleAttackTurn === s.turn) this.triggerFrom(iid, when, extra, subject, true);
    // 「出てその能力がトリガーする時、2度トリガーする」（doubleEnterTriggers）
    if (!again && when === 'onSummon') {
      const a = activeStatics(s, this.reg).find((x) => x.static.type === 'doubleEnterTriggers' && x.controller === inst.owner && matchFilter(s, this.reg, iid, x.static.filter, x.source) && !(s.usedThisTurn ?? []).includes(`double:${x.source}`));
      if (a && a.static.type === 'doubleEnterTriggers') {
        const size = () => s.queue.length + (s.waiting?.length ?? 0);
        const before = size();
        this.triggerFrom(iid, when, extra, subject, true);
        if (size() === before) return;
        const key = `double:${a.source}`;
        // 「はじめて」は使わなくても数える。「一度」は使った時に数える
        if (a.static.firstOnly) (s.usedThisTurn ??= []).push(key);
        const used: Condition = { type: 'usedThisTurn', key };
        this.triggerFrom(iid, when, extra, subject, true, (effects) => [{ type: 'optional', effects: a.static.type === 'doubleEnterTriggers' && a.static.firstOnly ? effects : [{ type: 'conditional', condition: { type: 'not', condition: used }, then: [{ type: 'markUsed', key }, ...effects] }] }]);
        return;
      }
    }
    // 《スペース・セブ・ポセイドン》：味方の「スペース・チャージ」の能力を、自分のチャージとして使う
    const gain = !again && when === 'onManaPut' && inst.zone === 'battle' ? keywords(s, this.reg, iid).gainSpaceCharge : undefined;
    if (gain) {
      for (const x of s.players[inst.owner].zones.battle) {
        const xd = def(s, this.reg, x);
        if (x === iid || xd.name === d.name || !xd.races.some((r) => r.includes(gain))) continue;
        for (const ab of xd.abilities ?? []) {
          const mineAb = { ...ab, filter: undefined };
          if (ab.spaceCharge && (!extra || extra(mineAb))) this.addTrigger(inst.owner, iid, this.abilityTasks(mineAb, inst.owner, iid, subject));
        }
      }
    }
    // 《アカシック・ゼット》：相手のクリーチャーの「出た時」を、各ターンはじめての1体分だけ自分も使う
    if (!again && when === 'onSummon' && inst.zone === 'battle' && isCreatureType(d.type)) {
      const own = (d.abilities ?? []).filter((ab) => ab.when === 'onSummon' && !ab.who && !ab.effects.some((x) => x.type === 'manual'));
      for (const a of own.length ? activeStatics(s, this.reg) : []) {
        const key = `copyEnter:${a.source}`;
        if (a.static.type !== 'copyFoeEnter' || a.controller === inst.owner || s.usedThisTurn?.includes(key)) continue;
        (s.usedThisTurn ??= []).push(key);
        for (const ab of own) this.addTrigger(a.controller, a.source, this.abilityTasks({ ...ab, optional: true }, a.controller, a.source));
      }
    }
    // 呪文も「このカードを手札からマナゾーンに置いた時」（自身がゾーンを移った時）は誘発する
    if (!isCreatureType(d.type) && !isNonCreaturePermanent(d.type) && !castle && when !== 'onSelfMoved') return;
    // 「相手のクリーチャーが出て、その能力がトリガーする時、かわりに自分がその能力を使う」
    const user = when === 'onSummon' && isCreatureType(d.type) && activeStatics(s, this.reg).some((a) => a.static.type === 'stealEnterTriggers' && a.controller !== inst.owner) ? other(inst.owner) : inst.owner;
    (d.abilities ?? []).forEach((own, i) => {
      const ab = wrap ? { ...own, effects: wrap(own.effects) } : own;
      // 「これを装備したクリーチャーが〜時」は、装備先の出来事でだけ誘発する（下で処理）
      if (ab.viaEquip) return;
      if (ab.inShield && !(inst.zone === 'shield' && inst.faceUp)) return;
      if (ab.when !== when || (extra && !extra(ab))) return;
      if (ab.superBack && this.superTriggerLocked(inst.owner)) return;
      // 「進化ではないクリーチャーの上に置いた時」
      if (ab.evolvedOnNonEvolution && !inst.evolvedOnNonEvolution) return;
      // Dスイッチはゲーム中に一度だけ
      if (ab.dSwitch && (inst.dSwitched || activeStatics(s, this.reg).some((a) => a.static.type === 'noDSwitch' && a.controller !== inst.owner))) return;
      if (ab.oncePerGame && inst.usedOnce) return;
      if (ab.byFoeSpell && !this.foeSpellKill) return;
      if (ab.byFoeSpellZero && !this.foeSpellZero) return;
      if (ab.firstSpellThisTurn && s.players[inst.owner].spellsThisTurn !== 1) return;
      if (ab.onceName && s.players[inst.owner].usedOnceNames?.includes(ab.onceName)) return;
      // 「相手のターンにこのクリーチャーが出た時」
      if (ab.duringTurn && (s.activePlayer === inst.owner) !== (ab.duringTurn === 'self')) return;
      // 「各ターンに1度」
      if (ab.oncePerTurn) {
        const key = `${iid}:${ab.onceKey ?? i}`;
        s.usedThisTurn ??= [];
        // 「この能力は各ターン1度しか使えない」：使った時に数える（解決する時にもう一度確かめる）
        if (ab.oncePerTurnOnUse) {
          const used: Condition = { type: 'usedThisTurn', key: `once:${key}` };
          if (evalCondition(s, this.reg, inst.owner, used, false, iid)) return;
          const effects: EffectDef[] = [{ type: 'conditional', condition: { type: 'not', condition: used }, then: [{ type: 'markUsed', key: `once:${key}` }, ...ab.effects] }];
          this.addTrigger(inst.owner, iid, this.abilityTasks({ ...ab, effects }, inst.owner, iid, subject));
          return;
        }
        if (s.usedThisTurn.includes(key)) {
          if (subject) this.addSimultaneousSubject(key, subject);
          return;
        }
        s.usedThisTurn.push(key);
        const tasks = this.abilityTasks(ab, user, iid, subject);
        if (tasks.length) (s.waiting ??= []).push({ controller: user, source: iid, tasks, onceKey: key });
        return;
      }
      this.addTrigger(user, iid, this.abilityTasks(ab, user, iid, subject));
    });
    // 装備しているドラグハート・ウエポンの「これを装備したクリーチャーが〜時」
    // 付けていたクリーチャーが離れると、オーラも先に離れている：付いていたオーラの分も見る
    const gone = when === 'onDestroyed' || when === 'onLeave' ? [...(inst.formerAuras ?? []).filter((w) => s.cards[w]?.formerHost === iid), ...(inst.zone === 'battle' ? [] : (inst.formerGears ?? []).filter((w) => s.cards[w]?.zone === 'battle'))] : [];
    for (const w of new Set([...s.players[inst.owner].zones.battle, ...gone])) {
      if (s.cards[w].equippedTo !== iid && !gone.includes(w)) continue;
      for (const ab of def(s, this.reg, w).abilities ?? []) {
        if (ab.viaEquip && ab.when === when) this.addTrigger(s.cards[w].owner, w, this.abilityTasks(ab, s.cards[w].owner, w, ab.subjectFromEvent ? subject : iid));
      }
    }
  }

  /** 「各ターンに1度、〜が置かれた時、それを…」：まだ解決していなければ、同時に起きた分も「それ」に選べるようにする */
  private addSimultaneousSubject(key: string, subject: string): void {
    for (const g of this.s.waiting ?? []) {
      if (g.onceKey !== key) continue;
      for (const t of g.tasks) {
        if (t.kind !== 'confirmOptional') continue;
        t.effects = t.effects.map((e) => (e.type === 'move' && e.target.ref === 'event' ? { ...e, target: { ...e.target, iids: [...(e.target.iids ?? []), subject], refPick: true } } : e));
      }
    }
  }

  /** 他のクリーチャー（subject）に起きた出来事で、バトルゾーンの他のクリーチャーの能力を誘発させる */
  /** アンタップする。バトルゾーンのタップしていたカードなら「アンタップした時」が誘発する */
  private untapCreature(iid: string, forced = false): void {
    const c = this.s.cards[iid];
    const was = c.tapped && c.zone === 'battle';
    const race = was ? keywords(this.s, this.reg, iid).untapReveal : undefined;
    if (race) {
      // アンタップのかわりに山札の上を表向きにする（タップしたまま）
      this.addTrigger(c.owner, iid, this.effectTasks(c.owner, iid, [{ type: 'revealTopCard', ifRace: race }]));
      return;
    }
    if (was && !forced && activeStatics(this.s, this.reg).some((x) => x.static.type === 'optionalUntap')) {
      this.addTrigger(c.owner, iid, [{ kind: 'confirmOptional', controller: c.owner, source: iid, effects: [{ type: 'forceUntap', iid }] }]);
      return;
    }
    c.tapped = false;
    if (!was) return;
    this.triggerFrom(iid, 'onUntap');
    this.triggerOthers(iid, 'onOtherUntap', c.owner);
  }

  /** 墓地にある間に誘発する能力を持つカード */
  private graveWatchers(): string[] {
    return this.s.players.flatMap((p) => [...p.zones.graveyard.filter((iid) => def(this.s, this.reg, iid).abilities?.some((ab) => ab.fromGrave)), ...p.zones.mana.filter((iid) => def(this.s, this.reg, iid).abilities?.some((ab) => ab.fromMana))]);
  }

  private awake(iid: string, ab: TriggeredAbility): boolean {
    const zone = this.s.cards[iid].zone;
    return (zone === 'graveyard') === !!ab.fromGrave && (zone === 'mana') === !!ab.fromMana;
  }

  private triggerOthers(subject: string, when: TriggeredAbility['when'], player: PlayerId): void {
    const s = this.s;
    for (const iid of [...s.players[0].zones.battle, ...s.players[1].zones.battle, ...castleShields(s, this.reg, 0), ...castleShields(s, this.reg, 1), ...this.graveWatchers()]) {
      if (iid === subject) continue;
      this.triggerFrom(iid, when, (ab) => this.awake(iid, ab) && this.whoMatches(ab.who, s.cards[iid].owner, player) && (when !== 'onOtherLeave' || !ab.movedTo || s.cards[subject]?.zone === ab.movedTo) && matchFilter(s, this.reg, subject, ab.filter, iid), subject);
    }
  }

  private whoMatches(who: TriggeredAbility['who'], abilityOwner: PlayerId, player: PlayerId): boolean {
    const w = who ?? 'self';
    return w === 'any' || (w === 'self') === (abilityOwner === player);
  }

  emit(e: GameEvent): void {
    this.events.push(e);
    const s = this.s;
    // 表向きでシールドゾーンにある城（G城）の能力も誘発する
    const battleAll = () => [...s.players[0].zones.battle, ...s.players[1].zones.battle, ...castleShields(s, this.reg, 0), ...castleShields(s, this.reg, 1)];
    switch (e.type) {
      case 'CARD_DRAWN': {
        const drawn = s.players[e.player].drawnThisTurn ?? 1;
        if (s.cards[e.iid]?.zone === 'hand') this.triggerFrom(e.iid, 'onSelfDrawn');
        for (const iid of battleAll()) this.triggerFrom(iid, 'onDraw', (ab) => this.whoMatches(ab.who, s.cards[iid].owner, e.player) && drawn >= (ab.minDrawCount ?? 1) && (!ab.firstDrawOwnTurn || (drawn === 1 && e.player === s.activePlayer)) && !(ab.exceptTurnDraw && drawn === 1 && e.player === s.activePlayer), e.iid);
        break;
      }
      case 'CREATURE_SUMMONED':
        // 「これらのクリーチャーが出ることによって起こる効果やルールはすべて無視する」
        if ('iid' in e && s.cards[e.iid]?.silentEntry) {
          delete s.cards[e.iid].silentEntry;
          break;
        }
        // 無月の門など：「自分の魔導具をバトルゾーンに出した時」「自分の魔導具クリーチャーを召喚した時」
        (s.usedThisTurn ??= []).push(`in:${e.player}:${e.iid}`, ...(e.summoned ? [`smn:${e.player}:${e.iid}`] : []));
        // 「次に召喚する自分のクリーチャー」の軽減は、召喚したら使い切る（与える能力はそのクリーチャーに）
        if (e.summoned && s.players[e.player].nextSummonDiscount && matchFilter(s, this.reg, e.iid, s.players[e.player].nextSummonDiscount!.filter)) {
          const nsd = s.players[e.player].nextSummonDiscount!;
          delete s.players[e.player].nextSummonDiscount;
          if (nsd.turn === s.turn && nsd.grant && s.cards[e.iid]) s.cards[e.iid].keywordsTurn = { ...(s.cards[e.iid].keywordsTurn ?? {}), ...nsd.grant };
          if (nsd.turn === s.turn && nsd.then && s.cards[e.iid]) this.insertFront(...this.effectTasks(e.player, e.iid, nsd.then));
        }
        // 手札にある間の誘発：「自分のコマンドまたはドラゴンが出た時、このクリーチャーを自分の手札から出してもよい」
        if (s.cards[e.iid] && s.cards[e.iid].owner === e.player) {
          for (const h of [...handCards(s, e.player)]) {
            for (const ht of def(s, this.reg, h).handTriggers ?? []) {
              if (ht.when !== 'ownSummon' || (ht.zones && !ht.zones.includes('hand')) || !matchFilter(s, this.reg, e.iid, ht.filter)) continue;
              if (ht.condition && !evalCondition(s, this.reg, e.player, ht.condition, false, h)) continue;
              const effects: EffectDef[] = ht.effects?.map((x) => (x.type === 'putSelfOnto' && x.event ? { ...x, iid: e.iid } : x)) ?? [{ type: 'playRevealed', iid: h, as: 'creature' }];
              this.addTrigger(e.player, h, this.effectTasks(e.player, h, effects));
            }
          }
        }
        if (s.cards[e.iid]?.owner === e.player) {
          this.fireHyperspatialTriggers(e.player, e.iid, false);
          this.fireZoneGates(e.player, 'enter', e.iid);
          if (e.summoned) this.fireZoneGates(e.player, 'summon', e.iid);
        }
        // コマンドが出たら、その持ち主は同じ文明の自身のカードから封印を1つ外す
        if (s.cards[e.iid] && def(s, this.reg, e.iid).races.some((r) => r.includes('コマンド'))) {
          const owner = s.cards[e.iid].owner;
          if (s.players[owner].zones.battle.some((b) => s.cards[b].seals?.length)) this.addTrigger(owner, e.iid, [{ kind: 'commandUnseal', player: owner, command: e.iid, ...(e.summoned ? { summoned: true } : {}) }]);
        }
        // 相手の《ブラキオ龍樹》：相手のクリーチャーが出て、その相手のクリーチャーの能力がトリガーする時、かわりにトリガーしない
        const suppressed = activeStatics(s, this.reg).some((a) => a.static.type === 'suppressEnterTriggers' && !a.static.destroySelf && !a.static.subjectOnly && !a.static.underCost && a.controller === other(e.player) && (!a.static.filter || matchFilter(s, this.reg, e.iid, a.static.filter, a.source)));
        // 相手の《終末縫合王 ザ=キラー・キーナリー》：出た相手のクリーチャー自身の能力（出たことで誘発するもの）は、かわりにトリガーしない
        const subjectSuppressed =
          suppressed || activeStatics(s, this.reg).some((a) => a.static.type === 'suppressEnterTriggers' && a.static.subjectOnly && s.cards[e.iid] && a.controller === other(s.cards[e.iid].owner));
        // 「自分のパワー6000以上のクリーチャーが出た時」は、条件に合えばこのクリーチャー自身にも誘発する
        const before = s.waiting?.length ?? 0;
        if (!subjectSuppressed) this.triggerFrom(e.iid, 'onSummon', (ab) => !ab.filter || matchFilter(s, this.reg, e.iid, ab.filter, e.iid));
        // 《消王ケシカス》：出た相手のクリーチャー自身の能力が誘発したら、このクリーチャーを破壊してトリガーさせないか聞く
        {
          const owner = s.cards[e.iid]?.owner;
          const groups = (s.waiting ?? []).slice(before).filter((g) => g.source === e.iid);
          const denier =
            owner !== undefined && groups.length
              ? activeStatics(s, this.reg).find((a) => a.static.type === 'suppressEnterTriggers' && a.static.destroySelf && a.controller === other(owner) && s.cards[a.source]?.zone === 'battle')
              : undefined;
          // 《超神星ヴァルカン・アンチャンス》：かわりに下のカードを1枚墓地に置き、出たクリーチャーの能力はトリガーしない
          const meteor =
            !denier && owner !== undefined && groups.length
              ? activeStatics(s, this.reg).find((a) => a.static.type === 'suppressEnterTriggers' && a.static.underCost && a.controller === other(owner) && s.cards[a.source]?.zone === 'battle' && s.cards[a.source].under.length > 0)
              : undefined;
          if (meteor) {
            s.waiting = (s.waiting ?? []).filter((g) => !groups.includes(g));
            this.insertFront(...this.effectTasks(meteor.controller, meteor.source, [{ type: 'discardUnder', count: 1 }]));
            this.log(`${this.name(meteor.source)} の効果：${this.name(e.iid)} の能力はトリガーしない`, meteor.controller);
          }
          if (denier) {
            s.waiting = (s.waiting ?? []).filter((g) => !groups.includes(g));
            this.insertFront({ kind: 'denyTriggers', player: denier.controller, source: denier.source, subject: e.iid, groups });
          }
        }
        // 「相手のターンに相手のクリーチャーが出て、その能力がトリガーした時、自分もその能力を使ってもよい」
        {
          const summoner = s.cards[e.iid]?.owner;
          if (summoner !== undefined && s.activePlayer === summoner && !subjectSuppressed) {
            const copier = s.players[other(summoner)].zones.battle.find((x) => !isIgnored(s, this.reg, x) && keywords(s, this.reg, x).mimicEnemySummon);
            if (copier) {
              for (const ab of def(s, this.reg, e.iid).abilities ?? []) {
                if (ab.when !== 'onSummon' || ab.effects.some((x) => x.type === 'manual')) continue;
                if (ab.condition && !evalCondition(s, this.reg, summoner, ab.condition, false, e.iid)) continue;
                this.addTrigger(other(summoner), copier, [{ kind: 'confirmOptional', controller: other(summoner), source: e.iid, effects: bindEvent(ab.effects, e.iid) }]);
              }
            }
          }
        }
        s.players[e.player].creaturesThisTurn = (s.players[e.player].creaturesThisTurn ?? 0) + 1;
        for (const other_ of [...battleAll(), ...this.graveWatchers()]) {
          if (other_ === e.iid || (suppressed && s.cards[other_].owner === e.player)) continue;
          this.triggerFrom(other_, 'onOtherSummon', (ab) => this.awake(other_, ab) && this.whoMatches(ab.who, s.cards[other_].owner, e.player) && (!ab.summonedOnly || !!e.summoned) && (!ab.byEffect || !e.summoned) && (!ab.freeEntryOnly || !!s.cards[e.iid]?.enteredFree) && matchFilter(s, this.reg, e.iid, ab.filter, other_), e.iid);
        }
        this.turnTriggers('onOtherSummon', e.iid);
        (s.players[e.player].enteredNamesThisTurn ??= []).push(def(s, this.reg, e.iid).name);
        // 「各ターン、自分のN体目のクリーチャーが出た時」（出たクリーチャー自身の能力も含む）
        {
          const count = s.players[e.player].creaturesThisTurn ?? 0;
          for (const b of s.players[e.player].zones.battle) if (b !== e.iid || !subjectSuppressed) this.triggerFrom(b, 'onOwnNthEnter', (ab) => ab.nthEnter === count, e.iid);
        }
        if (e.summoned) s.players[e.player].summonsThisTurn = (s.players[e.player].summonsThisTurn ?? 0) + 1;
        if (e.summoned && s.cards[e.iid]) for (const civ of def(s, this.reg, e.iid).civilizations) (s.usedThisTurn ??= []).push(`summonedciv:${e.player}:${civ}`);
        break;
      case 'CREATURE_DESTROYED':
        if (s.cards[e.iid]) s.cards[e.iid].destroyedTurn = s.turn;
        this.foeSpellKill = !!e.by && !!s.cards[e.by] && s.cards[e.by].owner !== e.player && (def(s, this.reg, e.by).type === 'spell' || s.queue.some((t) => t.kind === 'spellToGrave' && t.iid === e.by));
        this.foeSpellZero = !!s.cards[e.iid]?.zeroedByFoeSpell;
        delete s.cards[e.iid]?.zeroedByFoeSpell;
        s.destroyedCount = (s.destroyedCount ?? 0) + 1;
        if (s.cards[e.iid]) {
          const owner = s.players[s.cards[e.iid].owner];
          s.cards[e.iid].destroyOrder = owner.ownDestroyedThisTurn = (owner.ownDestroyedThisTurn ?? 0) + 1;
        }
        {
          // 「このターン、そのクリーチャーが破壊された時、自分はカードを2枚引く」
          const dw = s.cards[e.iid]?.drawWhenDestroyed;
          if (dw?.turn === s.turn) {
            delete s.cards[e.iid].drawWhenDestroyed;
            this.addTrigger(dw.player, e.iid, this.effectTasks(dw.player, e.iid, [{ type: 'draw', count: dw.draw }]));
          }
        }
        // 「このターン、相手のクリーチャーが破壊された時、〜」
        for (const a of activeStatics(s, this.reg)) {
          if (a.static.type !== 'onDestroyedThisTurn' || (a.static.who === 'self') !== (a.controller === e.player)) continue;
          this.addTrigger(a.controller, a.source, this.effectTasks(a.controller, a.source, a.static.effects));
        }
        // シールド・ゴー：墓地から表向きでシールド化する
        if (s.cards[e.iid]?.zone === 'graveyard' && def(s, this.reg, e.iid).keywords?.shieldGo) {
          this.moveCard(e.iid, 'shield');
          s.cards[e.iid].faceUp = true;
          this.log(`${this.name(e.iid)} のシールド・ゴー：表向きでシールド化`, s.cards[e.iid].owner);
          // shortcut: 「表向きでシールドに加えた時」はシールド・ゴーだけで誘発する。ほかの表向きに置く効果も要るなら同じ呼び出しを足す
          this.triggerFrom(e.iid, 'onSelfFaceUpShield');
        }
        // 「このクリーチャーまたは他のクリーチャーが破壊された時、それより〜」：誘発の原因はこのクリーチャー自身
        this.triggerFrom(e.iid, 'onDestroyed', undefined, e.iid);
        this.triggerOthers(e.iid, 'onOtherDestroyed', e.player);
        // 「自分の《〜》とあるカードの効果によって相手のクリーチャーが破壊された時」
        if (e.effectSource && s.cards[e.effectSource]) {
          const by = e.effectSource;
          const owner = s.cards[by].owner;
          if (owner !== e.player) for (const b of battleCards(s, this.reg, owner)) this.triggerFrom(b, 'onFoeDestroyedByMyCard', (ab) => matchFilter(s, this.reg, by, ab.filter), e.iid);
        }
        // 「相手のクリーチャーがこのクリーチャーに破壊された時」：破壊したクリーチャーがバトルゾーンにある時
        if (e.by && e.by !== e.iid && s.cards[e.by]?.zone === 'battle') {
          const by = e.by;
          this.triggerFrom(by, 'onDestroyedByThis', (ab) => this.whoMatches(ab.who, s.cards[by].owner, e.player) && matchFilter(s, this.reg, e.iid, ab.filter, by), e.iid);
        }
        // 手札にある間の誘発：「自分のエグザイル・クリーチャーが破壊された時、このクリーチャーを自分の手札から出してもよい」（下の CREATURE_SUMMONED にも同じ形）
        for (const h of [...handCards(s, e.player)]) {
          for (const ht of def(s, this.reg, h).handTriggers ?? []) {
            if (ht.when !== 'ownDestroyed' || !s.cards[e.iid] || !matchFilter(s, this.reg, e.iid, ht.filter)) continue;
            if (ht.condition && !evalCondition(s, this.reg, e.player, ht.condition, false, h)) continue;
            this.addTrigger(e.player, h, this.effectTasks(e.player, h, ht.effects ? [{ type: 'optional', effects: ht.effects, ...(ht.cutIn ? { cutIn: ht.cutIn } : {}) }] : [{ type: 'playRevealed', iid: h, as: 'creature' }]));
          }
        }
        break;
      case 'CARD_MOVED':
        // 「相手の墓地に、どこからでもカードが置かれた時」：置かれたカード1枚ごとに誘発する
        if (e.to === 'graveyard' && e.from !== 'graveyard' && s.cards[e.iid]?.zone === 'graveyard') {
          const gOwner = s.cards[e.iid].owner;
          this.triggerFrom(e.iid, 'onSelfGravePut');
          for (const b of battleAll()) this.triggerFrom(b, 'onGravePut', (ab) => this.whoMatches(ab.who, s.cards[b].owner, gOwner) && (!ab.movedFrom || ab.movedFrom === e.from) && matchFilter(s, this.reg, e.iid, ab.filter, b), e.iid);
        }
        if (e.from === 'graveyard' && e.to !== 'graveyard' && s.cards[e.iid]) {
          const gOwner = s.cards[e.iid].owner;
          for (const b of battleAll()) this.triggerFrom(b, 'onGraveLeft', (ab) => this.whoMatches(ab.who, s.cards[b].owner, gOwner) && (!ab.movedTo || e.to === ab.movedTo), e.iid);
        }
        if (e.to === 'hyperspatial' && e.from !== 'hyperspatial' && s.cards[e.iid]?.zone === 'hyperspatial') {
          const hOwner = s.cards[e.iid].owner;
          for (const b of battleAll()) this.triggerFrom(b, 'onHyperPut', (ab) => this.whoMatches(ab.who, s.cards[b].owner, hOwner), e.iid);
        }
        // 「カードを1枚以上自分の山札から墓地に置いた時」：まとめて1回。解決する前に置かれた分は選ぶ候補に足す
        if (e.from === 'deck' && e.to === 'graveyard' && s.cards[e.iid]?.zone === 'graveyard') {
          const mOwner = s.cards[e.iid].owner;
          for (const b of [...s.players[mOwner].zones.battle]) {
            const key = `milled:${b}`;
            if (s.waiting?.some((g) => g.onceKey === key)) this.addSimultaneousSubject(key, e.iid);
            else
              for (const ab of def(s, this.reg, b).abilities ?? []) {
                if (ab.when !== 'onMilled' || abilitiesIgnored(s, this.reg, b)) continue;
                const tasks = this.abilityTasks(ab, mOwner, b, e.iid);
                if (tasks.length) (s.waiting ??= []).push({ controller: mOwner, source: b, tasks, onceKey: key });
              }
          }
        }
        // このカード自身が移った時（「手札からマナゾーンに置いた時」「超次元ゾーンに置かれた時」）：移った先のゾーンにある間の誘発
        if (s.cards[e.iid]?.zone === e.to)
          this.triggerFrom(e.iid, 'onSelfMoved', (ab) => (!ab.movedTo || ab.movedTo === e.to) && (!ab.movedFrom || ab.movedFrom === e.from) && (!ab.faceUp || (ab.movedFrom === 'shield' ? !!e.wasFaceUp : !!s.cards[e.iid].faceUp)));
        // スペース・チャージ：「自分のマナゾーンにカードが置かれた時、そのカードの文明に合うq能力を使ってもよい」
        if (e.to === 'mana' && e.from !== 'mana' && s.cards[e.iid]?.zone === 'mana') {
          const owner = s.cards[e.iid].owner;
          for (const b of [...s.players[owner].zones.battle]) this.triggerFrom(b, 'onManaPut', (ab) => !ab.foeNonHand && ab.who !== 'opponent' && !(ab.notFromHand && e.from === 'hand') && (!ab.movedFrom || ab.movedFrom === e.from) && matchFilter(s, this.reg, e.iid, ab.filter, b), e.iid);
          if (e.from !== 'hand') for (const b of [...s.players[other(owner)].zones.battle]) this.triggerFrom(b, 'onManaPut', (ab) => !!ab.foeNonHand, e.iid);
          for (const b of [...s.players[other(owner)].zones.battle]) this.triggerFrom(b, 'onManaPut', (ab) => ab.who === 'opponent' && !(ab.notFromHand && e.from === 'hand') && (!ab.movedFrom || ab.movedFrom === e.from) && matchFilter(s, this.reg, e.iid, ab.filter, b), e.iid);
        }
        break;
      case 'CREATURE_LEFT': {
        s.players[e.player].leftBattleThisTurn = (s.players[e.player].leftBattleThisTurn ?? 0) + 1;
        // メガ・ラスト・バースト：呪文側をコストを支払わずに唱えてもよい
        const ld = def(s, this.reg, e.iid);
        if (ld.keywords?.megaLastBurst && ld.twin && (e.to === 'hand' || e.to === 'mana' || e.to === 'graveyard') && s.cards[e.iid]?.zone === e.to) {
          this.addTrigger(s.cards[e.iid].owner, e.iid, this.effectTasks(s.cards[e.iid].owner, e.iid, [{ type: 'playRevealed', iid: e.iid, as: 'spell' }]));
        }
        this.triggerFrom(e.iid, 'onLeave', (ab) => (!ab.movedTo || ab.movedTo === e.to) && (!ab.byFoe || !!e.byFoe));
        this.triggerOthers(e.iid, 'onOtherLeave', e.player);
        if (e.to === 'graveyard' && s.cards[e.iid]?.zone === 'graveyard') this.triggerFrom(e.iid, 'onToGraveFromBattle');
        break;
      }
      case 'ATTACK_DECLARED':
        // 「このターン、相手のクリーチャーが攻撃する時、〜」
        for (const a of activeStatics(s, this.reg)) {
          if (a.static.type === 'onOpponentAttack' && (a.static.iids ? a.static.iids.includes(e.attacker) : a.static.ownOnly ? a.controller === s.cards[e.attacker]?.owner : a.static.anyPlayer || a.controller !== s.cards[e.attacker]?.owner) && (!a.static.filter || matchFilter(s, this.reg, e.attacker, a.static.filter, a.source)) && (!a.static.atPlayer || (s.combat?.target.kind === 'player'))) this.addTrigger(a.controller, a.source, this.effectTasks(a.controller, a.source, bindEvent(a.static.effects, e.attacker)));
        }
        // 「自分のドラゴンが攻撃する時」は、条件に合えばこのクリーチャー自身の攻撃でも誘発する
        if (!activeStatics(s, this.reg).some((a) => a.static.type === 'suppressAttackTriggers' && a.controller !== e.player)) {
          this.triggerFrom(e.attacker, 'onAttack', (ab) => !ab.filter || matchFilter(s, this.reg, e.attacker, ab.filter, e.attacker));
          // 「このターン、そのクリーチャーがはじめて攻撃する時、そのクリーチャーをアンタップする」
          const atkMarks = s.cards[e.attacker]?.marks;
          if (atkMarks?.untapOnFirstAttack === s.turn) {
            delete atkMarks.untapOnFirstAttack;
            if ((s.usedThisTurn ?? []).filter((k) => k === `atk:${e.attacker}`).length <= 1)
              this.addTrigger(s.cards[e.attacker].owner, e.attacker, this.effectTasks(s.cards[e.attacker].owner, e.attacker, [{ type: 'selfAction', action: 'untap' }]));
          }
          if (activeStatics(s, this.reg).some((a) => a.static.type === 'doubleAttackTriggers' && a.controller === s.cards[e.attacker].owner))
            this.triggerFrom(e.attacker, 'onAttack', (ab) => !ab.oncePerTurn && (!ab.filter || matchFilter(s, this.reg, e.attacker, ab.filter, e.attacker)));
          this.triggerOthers(e.attacker, 'onOtherAttack', e.player);
          this.turnTriggers('onOtherAttack', e.attacker);
          if (e.target.kind === 'player') this.triggerOthers(e.attacker, 'onOtherAttackPlayer', e.player);
        }
        if (e.target.kind === 'creature') {
          const hit = e.target.iid;
          (s.usedThisTurn ??= []).push(`attacked:${hit}`);
          this.triggerFrom(hit, 'onAttacked', undefined, e.attacker);
          for (const x of battleAll()) this.triggerFrom(x, 'onAnyAttacked', (ab) => this.whoMatches(ab.who, s.cards[x].owner, s.cards[hit].owner), hit);
          if (s.cards[hit]) this.offerHandTriggers(s.cards[hit].owner, (ht) => ht.when === 'ownBlockOrAttacked' && matchFilter(s, this.reg, hit, ht.filter), hit);
        }
        // 手札にある間の誘発：ニンジャ・ストライク（相手の攻撃）、鬼エンド（クリーチャーの攻撃）、アタック・チャンスR（自分の攻撃）
        this.offerHandTriggers(other(e.player), (ht) => ht.when === 'opponentAttack' || ht.when === 'opponentAttackOrBlock' || ht.when === 'anyAttack' || (ht.when === 'attackedPlayer' && e.target.kind === 'player'));
        this.offerHandTriggers(e.player, (ht) => ht.when === 'anyAttack' || (ht.when === 'ownAttack' && matchFilter(s, this.reg, e.attacker, ht.filter)), e.attacker);
        break;
      case 'CREATURE_TAPPED':
        // 「各ターン、はじめて自分の〜をタップした時」のために、このターンにタップしたクリーチャーを記録する
        (s.usedThisTurn ??= []).push(`tap:${e.iid}`);
        this.triggerFrom(e.iid, 'onTap');
        if (e.byFoe) for (const x of [...s.players[s.cards[e.iid].owner].zones.battle]) this.triggerFrom(x, 'onOwnTappedByFoe', undefined, e.iid);
        if (s.cards[e.iid]?.marks?.untapOnTap === s.turn) {
          delete s.cards[e.iid].marks!.untapOnTap;
          this.untapCreature(e.iid);
        }
        if (s.cards[e.iid]) {
          this.triggerOthers(e.iid, 'onOtherTap', s.cards[e.iid].owner);
          this.turnTriggers('onOtherTap', e.iid);
        }
        break;
      // 「カードが自分のシールドゾーンを離れた時」「このクリーチャーの「EXライフ」シールドが離れた時」
      case 'SHIELD_LEFT':
        s.players[e.player].shieldsLeftThisTurn = (s.players[e.player].shieldsLeftThisTurn ?? 0) + 1;
        // サバキZ：指定のカードがシールドから手札に加わった時
        if (s.cards[e.iid]?.zone === 'hand') this.offerHandTriggers(e.player, (ht, h) => ht.when === 'ownShieldToHand' && h !== e.iid && matchFilter(s, this.reg, e.iid, ht.filter), e.iid);
        for (const iid of battleAll()) {
          this.triggerFrom(iid, 'onShieldLeft', (ab) => this.whoMatches(ab.who, s.cards[iid].owner, e.player) && (!ab.movedTo || s.cards[e.iid]?.zone === ab.movedTo) && (!ab.exShieldOnly || !!s.cards[e.iid]?.exShield), e.iid);
          const bi = s.cards[iid];
          if (bi.exLifeShield === e.iid || bi.exLifeShields?.includes(e.iid)) {
            if (bi.exLifeShield === e.iid) bi.exLifeShield = bi.exLifeShields?.shift();
            else bi.exLifeShields = bi.exLifeShields!.filter((x) => x !== e.iid);
            this.triggerFrom(iid, 'onExLifeLeft');
          }
        }
        break;
      // 「カードがこのクリーチャーの下を離れた時」「カードが自分のクリーチャーの下を離れた時」
      case 'UNDER_LEFT': {
        const host = s.cards[e.iid];
        if (host?.zone !== 'battle') break;
        this.triggerFrom(e.iid, 'onUnderLeft', undefined, e.card);
        for (const b of [...s.players[host.owner].zones.battle]) this.triggerFrom(b, 'onOwnUnderLeft', (ab) => (!ab.movedTo || s.cards[e.card]?.zone === ab.movedTo) && (!ab.filter || matchFilter(s, this.reg, e.iid, ab.filter, b)), e.card);
        break;
      }
      case 'CARD_TARGETED':
        this.triggerFrom(e.iid, 'onTargeted');
        if (s.cards[e.iid]?.zone === 'battle' && s.cards[e.iid].owner !== e.by) {
          const d = def(s, this.reg, e.iid);
          if (isCreatureType(d.type) || d.typeLabel?.includes('タマシード')) for (const w of [...s.players[s.cards[e.iid].owner].zones.battle]) this.triggerFrom(w, 'onOwnTargeted', undefined, e.iid);
        }
        break;
      case 'BLOCKED':
        this.triggerFrom(e.blocker, 'onBlock');
        this.triggerFrom(e.attacker, 'onBlocked', undefined, e.blocker);
        this.triggerOthers(e.attacker, 'onOwnBlocked', s.cards[e.attacker].owner);
        this.turnTriggers('onOwnBlocked', e.attacker);
        if (s.cards[e.blocker]) this.triggerOthers(e.blocker, 'onOtherBlock', s.cards[e.blocker].owner);
        if (s.cards[e.blocker]) this.offerHandTriggers(s.cards[e.blocker].owner, (ht) => ht.when === 'ownBlockOrAttacked' && matchFilter(s, this.reg, e.blocker, ht.filter), e.blocker);
        // ニンジャ・ストライク：相手のクリーチャーがブロックした時
        if (s.cards[e.blocker]) this.offerHandTriggers(other(s.cards[e.blocker].owner), (ht) => ht.when === 'opponentAttackOrBlock');
        break;
      case 'BATTLE_WON': {
        if (s.cards[e.winner]) (s.usedThisTurn ??= []).push(`bwin:${s.cards[e.winner].owner}:${(s.usedThisTurn ?? []).length}`);
        if (s.cards[e.winner]) {
          const wp = s.players[s.cards[e.winner].owner];
          wp.battleWinsThisTurn = (wp.battleWinsThisTurn ?? 0) + 1;
        }
        if (s.cards[e.winner]?.zone === 'battle' && keywords(s, this.reg, e.winner).untapOnBattleWin) s.cards[e.winner].tapped = false;
        if (s.cards[e.winner]?.zone === 'battle' && keywords(s, this.reg, e.winner).untapOnWin) s.cards[e.winner].tapped = false;
        for (const back of s.cards[e.winner]?.returnOnWin ?? [])
          if (back.turn === s.turn && s.cards[back.iid]?.zone === 'graveyard') this.moveCard(back.iid, 'hand');
        this.triggerFrom(e.winner, 'onBattleWin', (ab) => !ab.asBlockerKill || (!!e.blocked && s.cards[e.loser]?.zone !== 'battle'), e.loser);
        if (keywords(s, this.reg, e.winner).battleWinBreak) this.addTrigger(s.cards[e.winner].owner, e.winner, this.effectTasks(s.cards[e.winner].owner, e.winner, [{ type: 'breakShields', count: 1 }]));
        // 「自分のクリーチャーがバトルに勝った時」：他のクリーチャーと、「他の」でなければ勝ったクリーチャー自身も
        const wOwner = s.cards[e.winner].owner;
        this.triggerOthers(e.winner, 'onOtherBattleWin', wOwner);
        this.offerHandTriggers(wOwner, (ht) => ht.when === 'ownBattleWin' && matchFilter(s, this.reg, e.winner, ht.filter), e.winner);
        this.triggerFrom(e.winner, 'onOtherBattleWin', (ab) => this.whoMatches(ab.who, wOwner, wOwner) && !ab.filter?.excludeSelf && matchFilter(s, this.reg, e.winner, ab.filter, e.winner));
        break;
      }
      // 「自分のターンのはじめに」(who: self) と「相手のターンのはじめに」(who: opponent)
      case 'TURN_STARTED':
        for (const iid of [...battleAll(), ...this.graveWatchers()]) this.triggerFrom(iid, 'onTurnStart', (ab) => this.awake(iid, ab) && this.whoMatches(ab.who, s.cards[iid].owner, e.player));
        break;
      case 'TURN_ENDED':
        for (const iid of [...battleAll(), ...this.graveWatchers()]) this.triggerFrom(iid, 'onTurnEnd', (ab) => this.awake(iid, ab) && this.whoMatches(ab.who, s.cards[iid].owner, e.player));
        break;
      case 'BROKE_SHIELDS':
        if (s.cards[e.iid]) s.cards[e.iid].brokeThisAttack = (s.cards[e.iid].brokeThisAttack ?? 0) + e.count;
        if (s.cards[e.iid]) s.cards[e.iid].brokeShieldTurn = s.turn;
        (s.usedThisTurn ??= []).push(`broke:${e.player}:${e.iid}`);
        this.triggerFrom(e.iid, 'onBreak');
        this.triggerOthers(e.iid, 'onOtherBreak', e.player);
        for (const a of activeStatics(s, this.reg)) if (a.static.type === 'onBreakThisTurn' && (a.static.foe ? s.cards[e.iid]?.owner !== a.controller : a.static.iids ? a.static.iids.includes(e.iid) : e.player === a.controller)) s.queue.push(...this.effectTasks(a.controller, a.source, a.static.effects));
        break;
      case 'SHIELD_BROKEN':
        s.players[e.player].shieldsBrokenThisTurn = (s.players[e.player].shieldsBrokenThisTurn ?? 0) + 1;
        for (const iid of battleAll()) this.triggerFrom(iid, 'onShieldBroken', (ab) => this.whoMatches(ab.who, s.cards[iid].owner, e.player));
        break;
      // 「カードが自分のシールドゾーンに置かれた時」
      case 'SHIELD_ADDED':
        s.players[e.player].shieldsAddedThisTurn = (s.players[e.player].shieldsAddedThisTurn ?? 0) + 1;
        if (s.cards[e.iid]?.faceUp) this.offerHandTriggers(e.player, (ht) => ht.when === 'ownFaceUpShield');
        this.offerHandTriggers(e.player, (ht) => ht.when === 'ownShieldAdded');
        for (const iid of [...battleAll(), ...this.graveWatchers()]) this.triggerFrom(iid, 'onShieldAdded', (ab) => this.awake(iid, ab) && (!ab.firstShieldOfTurn || s.players[e.player].shieldsAddedThisTurn === 1) && this.whoMatches(ab.who, s.cards[iid].owner, e.player) && matchFilter(s, this.reg, e.iid, ab.filter, iid), e.iid);
        break;
      // 「相手が自身の手札を1枚捨てた時」
      case 'CARD_DISCARDED': {
        s.players[e.player].discardedThisTurn = (s.players[e.player].discardedThisTurn ?? 0) + 1;
        // shortcut: 「捨てられた時」は同じカードの効果につき1ターンに1度とみなす（まとめて捨てた時に1回だけ誘発させるため）
        const batch = (iid: string) => {
          const key = `disc:${iid}:${e.by?.source}`;
          if (!e.by || e.by.player === e.player || s.usedThisTurn?.includes(key)) return false;
          (s.usedThisTurn ??= []).push(key);
          return true;
        };
        for (const iid of battleAll()) this.triggerFrom(iid, 'onDiscard', (ab) => (!ab.byFoe || (this.whoMatches(ab.who, s.cards[iid].owner, e.player) && batch(iid))) && this.whoMatches(ab.who, s.cards[iid].owner, e.player) && matchFilter(s, this.reg, e.iid, ab.filter), e.iid);
        // 「相手のターンにこのクリーチャーが自分の手札から捨てられる時、墓地に置くかわりに出す」
        // 「相手の呪文の効果または相手のクリーチャーの能力によって、このクリーチャーが自分の手札から捨てられる時」（discardToBattleCause）
        const dkw = s.cards[e.iid]?.zone === 'graveyard' ? def(s, this.reg, e.iid).keywords : undefined;
        const dtb = dkw?.discardToBattle;
        if (dkw?.discardUnderNeo) this.addTrigger(e.player, e.iid, this.effectTasks(e.player, e.iid, [{ type: 'underNeoSelf' }]));
        if (s.cards[e.iid]?.zone === 'graveyard' && e.by && e.by.player !== e.player) this.triggerFrom(e.iid, 'onSelfDiscardedByFoe');
        const byOpp = () => {
          if (!e.by || e.by.player === e.player || !s.cards[e.by.source]) return false;
          const st = def(s, this.reg, e.by.source).type;
          return st === 'spell' || isCreatureType(st) || isNonCreaturePermanent(st);
        };
        if (dtb && (dkw?.discardToBattleCause === 'opponentEffect' ? byOpp() : s.activePlayer !== e.player)) {
          const back: EffectDef[] = [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } }, to: 'battle' }, ...(dkw?.discardToBattleThen ?? [])];
          this.addTrigger(e.player, e.iid, dtb === 'may' ? [{ kind: 'confirmOptional', controller: e.player, source: e.iid, effects: back }] : this.effectTasks(e.player, e.iid, back));
        }
        break;
      }
      // 「相手がカードを実行した時」
      case 'CARD_PLAYED': {
        const P = s.players[e.player];
        P.playedThisTurn = [...(P.playedThisTurn ?? []), e.iid];
        if (P.useDiscounts) P.useDiscounts = P.useDiscounts.filter((u) => u.altName || (u.civ && !def(s, this.reg, e.iid).civilizations.includes(u.civ)));
        for (const iid of battleAll()) if (iid !== e.iid) this.triggerFrom(iid, 'onPlay', (ab) => (!ab.castFrom || ab.castFrom === (e.from ?? s.cards[e.iid]?.zone)) && this.whoMatches(ab.who, s.cards[iid].owner, e.player) && matchFilter(s, this.reg, e.iid, ab.filter), e.iid);
        for (const a of activeStatics(s, this.reg)) if (a.static.type === 'onPlayThisTurn' && a.controller === e.player && matchFilter(s, this.reg, e.iid, a.static.filter))
          s.queue.push(...this.effectTasks(a.controller, a.source, bindSubjectFilters(bindEvent(a.static.effects, e.iid), def(s, this.reg, e.iid), def(s, this.reg, e.iid).power ?? 0)));
        break;
      }
      // 「相手が呪文を唱えた時」
      case 'SPELL_CAST': {
        const P = s.players[e.player];
        P.spellsThisTurn = (P.spellsThisTurn ?? 0) + 1;
        this.offerHandTriggers(e.player, (ht) => ht.when === 'ownSpellCast' && matchFilter(s, this.reg, e.iid, ht.filter) && (!ht.firstThisTurn || !(P.playedThisTurn ?? []).some((x) => x !== e.iid && matchFilter(s, this.reg, x, ht.filter))));
        // 唱えた呪文の条件（「名前に《トラップ》とある呪文を唱えた時」）は、唱えた面（ツインパクトなら呪文側）で調べる
        const sd = def(s, this.reg, e.iid);
        const face = playFace(sd, e.side ?? (sd.twin && sd.type !== 'spell' ? 'twin' : 'main'));
        for (const iid of battleAll())
          this.triggerFrom(iid, 'onSpellCast', (ab) => this.whoMatches(ab.who, s.cards[iid].owner, e.player) && (!ab.castFrom || ab.castFrom === e.from) && (!ab.freeEntryOnly || !!e.free) && matchFace(face, sd, ab.filter), e.iid);
        this.turnTriggers('onSpellCast', e.iid);
        // 虚無月の門など：「自分の魔導具呪文を唱えた時」
        this.fireZoneGates(e.player, 'spell', e.iid);
        break;
      }
    }
  }

  // ───────────────────────── 低レベル操作 ─────────────────────────
  random(): number {
    const [v, next] = nextRandom(this.s.rngState);
    this.s.rngState = next;
    return v;
  }

  shuffle(player: PlayerId): void {
    // 「相手は、自身の山札を見たり、順番を入れ替えたりできない」（《Q.Q.QX.》）
    const lock = this.deckLockedBy(player);
    if (lock) {
      this.log(`${this.name(lock)} の能力：${this.s.players[player].name} の山札はシャッフルできない`, player);
      return;
    }
    const deck = this.s.players[player].zones.deck;
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
  }

  /** 並びを乱数で入れ替えた新しい配列 */
  private shuffled(iids: string[]): string[] {
    const a = [...iids];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /** 山札の上は配列の末尾 */
  topOfDeck(player: PlayerId): string | undefined {
    const deck = this.s.players[player].zones.deck;
    return deck[deck.length - 1];
  }

  draw(player: PlayerId, n: number, noReplace = false): void {
    const twice = noReplace ? undefined : activeStatics(this.s, this.reg).find((a) => a.static.type === 'drawDouble' && a.controller === player);
    if (twice) for (let i = 0; i < n; i++) this.addTrigger(player, twice.source, [{ kind: 'confirmOptional', controller: player, source: twice.source, effects: [{ type: 'drawExtra' }, ...(twice.static.type === 'drawDouble' && twice.static.thenBottom ? [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'deckBottom' } as EffectDef] : [])] }]);
    // 「1枚のかわりに2枚引いてもよい。そうした場合、手札を1枚捨てる」：引いた1枚ごとに、もう1枚引いて1枚捨てるかを聞く（追加で引く分には効かない）
    const dbl = noReplace ? undefined : activeStatics(this.s, this.reg).find((a) => a.static.type === 'drawTwoDiscard' && a.controller === player);
    const recover = noReplace ? undefined : activeStatics(this.s, this.reg).find((a) => a.static.type === 'drawInsteadRecover' && a.controller === player);
    for (let i = 0; i < n; i++) {
      const P = this.s.players[player];
      const notFirst = dbl?.static.type === 'drawTwoDiscard' && dbl.static.firstOfTurn && !!P.drawnThisTurn;
      if (!noReplace && player === this.s.activePlayer && !P.drawnThisTurn && !this.s.usedThisTurn?.includes(`reshuffle:${player}`) && activeStatics(this.s, this.reg).some((a) => a.static.type === 'firstDrawReshuffle' && a.controller === player)) {
        (this.s.usedThisTurn ??= []).push(`reshuffle:${player}`);
        const hand = [...P.zones.hand];
        n += hand.length;
        while (hand.length) {
          const [r, seed] = nextRandom(this.s.rngState);
          this.s.rngState = seed;
          this.moveCard(hand.splice(Math.floor(r * hand.length), 1)[0], 'deck', { toTop: false });
        }
        this.log('手札を山札の下に置き、その枚数より1枚多く引く', player);
      }
      if (recover && recover.static.type === 'drawInsteadRecover' && this.s.players[player].zones.deck.length <= recover.static.maxDeck && this.s.players[player].zones.graveyard.length) {
        this.addTrigger(player, recover.source, this.effectTasks(player, recover.source, [{ type: 'chooseOne', options: [{ label: '墓地から手札に戻す', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1 }, to: 'hand' }] }, { label: 'そのまま引く', effects: [{ type: 'drawExtra' }] }] }]));
        continue;
      }
      const top = this.topOfDeck(player);
      if (!top) {
        // 「自分がカードを引く時、自分の山札が0枚なら、かわりに〜」：引けなかった1枚ごとに置き換える
        const rep = activeStatics(this.s, this.reg).find((a) => a.static.type === 'emptyDrawInstead' && a.controller === player);
        if (rep && rep.static.type === 'emptyDrawInstead') {
          const tasks: Task[] = [];
          for (let k = i; k < n; k++) tasks.push(...this.effectTasks(player, rep.source, rep.static.effects));
          this.log(`${this.name(rep.source)} の能力：山札が0枚なので、カードを引くかわりに`, player);
          this.insertFront(...tasks);
        }
        break;
      }
      // 「相手がカードを引く時、そのターンに引く1枚目でなければ、手札のかわりにマナゾーンに置く」
      if (this.s.players[player].drawnThisTurn && activeStatics(this.s, this.reg).some((a) => a.static.type === 'drawSecondToMana' && a.controller !== player)) {
        this.moveCard(top, 'mana');
        continue;
      }
      this.moveCard(top, 'hand');
      if (this.s.gameOverReason !== null) return;
      // 山札から離れなかった（《ドラグ変怪》）
      if (this.s.cards[top].zone === 'deck') break;
      this.s.players[player].drawnThisTurn = (this.s.players[player].drawnThisTurn ?? 0) + 1;
      // ビビッドロー：自分のターン中、攻撃の前にドローした
      if (player === this.s.activePlayer && !this.s.usedThisTurn?.some((k) => k.startsWith('atk:'))) this.s.cards[top].vividTurn = this.s.turn;
      this.emit({ type: 'CARD_DRAWN', player, iid: top });
      if (dbl && !notFirst) this.addTrigger(player, dbl.source, [{ kind: 'confirmOptional', controller: player, source: dbl.source, effects: [{ type: 'draw', count: 1, noReplace: true }, { type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'graveyard' }] }]);
      // 山札の最後の1枚を引く時、負けるかわりに勝つ（シャコガイルなど）
      if (this.s.players[player].zones.deck.length === 0 && this.s.gameOverReason === null) {
        const winner = battleCards(this.s, this.reg, player).find((iid) => keywords(this.s, this.reg, iid).winOnLastDraw);
        if (winner) {
          this.gameOver(player, `${this.name(winner)} の能力で山札の最後の1枚を引いた`);
          return;
        }
      }
    }
  }

  /** 「山札から手札以外のゾーンにカードが置かれる時、かわりに墓地に置く」が、このプレイヤーの山札に効いているか */
  private deckToGrave(player: PlayerId): boolean {
    return activeStatics(this.s, this.reg).some(
      (a) => a.static.type === 'deckToGraveInstead' && (a.static.who === 'both' || (a.static.who === 'self') === (a.controller === player)),
    );
  }

  /** 表向きでシールドゾーンに置く移動の最中（誘発を調べる時点で表向きにする） */
  private placingFaceUp = false;

  /** resolving: 唱え終わった呪文を置く（手札を経由しているが、手札から置いたのではない） */
  private shieldStays(iid: string): boolean {
    return activeStatics(this.s, this.reg).some((a) => a.static.type === 'shieldsStay' && (a.static.allOwn ? a.controller === this.s.cards[iid].owner : !!a.static.iids?.includes(iid) && this.s.cards[a.source]?.zone === 'battle' && this.s.cards[a.source].tapped && !abilitiesIgnored(this.s, this.reg, a.source)));
  }

  private gachinkoWonBy(player: PlayerId): void {
    const attacker = this.s.combat?.attacker;
    if (!attacker || this.s.cards[attacker]?.owner !== player) return;
    for (const b of [...this.s.players[player].zones.battle]) this.triggerFrom(b, 'onOwnGachinkoWin', undefined, attacker);
  }

  /** 支払いでマナをタップする */
  private tapPay(pay: string[]): void {
    for (const m of pay) {
      const inst = this.s.cards[m];
      inst.tapped = true;
      if (activeStatics(this.s, this.reg).some((a) => a.static.type === 'tappedManaToGrave' && a.controller === inst.owner)) this.moveCard(m, 'graveyard');
    }
  }

  moveCard(iid: string, to: ZoneName, opts: { toTop?: boolean; deckPos?: number; sideways?: boolean; resolving?: boolean; faceUp?: boolean; fromAs?: ZoneName } = {}): void {
    const leaving = this.s.cards[iid];
    if (leaving?.zone === 'deck' && to !== 'hand' && to !== 'deck' && activeStatics(this.s, this.reg).some((a) => a.static.type === 'deckStays')) {
      this.log(`${this.name(iid)} は山札から置けないので、山札をシャッフルする`, leaving.owner);
      this.shuffle(leaving.owner);
      return;
    }
    if (leaving?.zone === 'battle' && to !== 'battle') {
      leaving.leftTapped = leaving.tapped;
    }
    if (leaving?.zone === 'battle' && to !== 'battle') {
      const d0 = def(this.s, this.reg, iid);
      leaving.leftEvolved = d0.type === 'evolution' || ((!!d0.neoEvolution || !!d0.typeLabel?.includes('NEO')) && leaving.under.length > 0);
    }
    if (leaving) leaving.buriedFromMana = leaving.zone === 'mana' && to === 'graveyard';
    if (leaving?.zone === 'shield' && to === 'hand') (this.s.usedThisTurn ??= []).push(`shieldtaken:${leaving.owner}:${iid}`);
    if (leaving?.zone === 'battle' && to !== 'battle') leaving.underCosts = leaving.under.map((u) => def(this.s, this.reg, u).cost);
    const s = this.s;
    const inst = s.cards[iid];
    const from = inst.zone;
    const wasFaceUp = from === 'shield' && !!inst.faceUp;
    if (from === 'graveyard' && to === 'hand') for (const b of s.players[inst.owner].zones.battle) this.triggerFrom(b, 'onGraveReturn');
    if (from === 'battle' && (to === 'shield' || to === 'mana') && isCreatureType(def(s, this.reg, iid).type) && activeStatics(s, this.reg).some((a) => a.static.type === 'creaturesStayOutOfShieldMana')) {
      this.log(`${this.name(iid)} は${ZONE_LABEL[to]}に置けない`, inst.owner);
      return;
    }
    if (to === 'shield' && from !== 'shield') {
      const lock = activeStatics(s, this.reg).find((a) => a.static.type === 'noShieldEntry' && (a.static.who !== 'opponent' || a.controller !== inst.owner));
      if (lock?.static.type === 'noShieldEntry') {
        if (lock.static.toMana) this.moveCard(iid, 'mana', opts);
        return;
      }
    }
    if (from === 'graveyard' && to === 'hand' && this.reg[inst.cardId]?.type === 'spell' && activeStatics(s, this.reg).some((a) => a.static.type === 'noGraveSpellReturn' && a.controller !== inst.owner)) return;
    if (to === 'shield' && from === 'battle' && isCreatureType(def(s, this.reg, iid).type) && activeStatics(s, this.reg).some((a) => a.static.type === 'noCreatureToShield')) return;
    if (from === 'shield' && to !== 'shield' && this.shieldStays(iid)) return;
    if (from === 'mana' && to === 'graveyard' && this.acting !== undefined && this.acting !== inst.owner && activeStatics(s, this.reg).some((a) => a.static.type === 'manaStays' && a.controller === inst.owner)) return;
    if (from === 'shield' && (to === 'graveyard' || to === 'deck') && activeStatics(s, this.reg).some((a) => a.static.type === 'shieldLossToHand')) to = 'hand';
    if (from === 'shield' && to !== 'shield' && to !== 'hand' && activeStatics(s, this.reg).some((a) => a.static.type === 'shieldsOnlyToHand' && a.controller === inst.owner)) return;
    // 山札から出る・マナに置かれるかわりに山札の下へ
    if (
      from === 'deck' &&
      to !== 'deck' &&
      to !== 'hand' &&
      activeStatics(s, this.reg).some((a) => a.static.type === 'deckEntryToBottom' && (!a.static.opponentOnly || a.controller !== inst.owner) && (a.static.anyZone || to === 'battle' || to === 'mana'))
    ) {
      to = 'deck';
      opts = { ...opts, toTop: false };
    }
    // バトルゾーンから手札に戻らない
    if (from === 'battle' && to === 'hand' && activeStatics(s, this.reg).some((a) => a.static.type === 'noBounce' && a.controller === inst.owner && matchFilter(s, this.reg, iid, a.static.filter, a.source))) return;
    if (from === 'deck' && to !== 'deck' && this.acting !== undefined && this.acting !== inst.owner && activeStatics(s, this.reg).some((a) => a.static.type === 'deckHeld' && a.controller === inst.owner)) return;
    // 「相手は自身の山札から手札以外のゾーンにカードを置けない」
    if (from === 'deck' && to !== 'deck' && to !== 'hand') {
      const only = activeStatics(s, this.reg).find((a) => a.static.type === 'deckOnlyToHand' && (a.static.both || a.controller !== inst.owner));
      if (only) {
        if (only.static.type === 'deckOnlyToHand' && only.static.shuffle) this.shuffle(inst.owner);
        return;
      }
    }
    // 「自分の墓地にカードが置かれる時、かわりに超次元ゾーンに置く」
    if (from === 'graveyard' && to !== 'graveyard' && activeStatics(s, this.reg).some((a) => a.static.type === 'graveLocked' && (a.static.who === 'both' || a.controller !== inst.owner))) return;
    if (to === 'hyperspatial' && activeStatics(s, this.reg).some((a) => a.static.type === 'noHyperspatial' && a.controller === inst.owner && matchFilter(s, this.reg, iid, a.static.filter, a.source))) return;
    if (from === 'graveyard' && to !== 'graveyard' && activeStatics(s, this.reg).some((a) => a.static.type === 'graveLocked' && (a.static.who === 'both' || a.controller !== inst.owner))) return;
    if (to === 'hyperspatial' && activeStatics(s, this.reg).some((a) => a.static.type === 'noHyperspatial' && a.controller === inst.owner && matchFilter(s, this.reg, iid, a.static.filter, a.source))) return;
    // 《ザビ・ポリマ》：相手の効果で相手自身のカードがシールドに置かれるなら墓地へ
    if (to === 'shield' && this.acting === inst.owner && activeStatics(s, this.reg).some((a) => a.static.type === 'shieldInstead' && a.controller !== inst.owner)) to = 'graveyard';
    if (from === 'battle' && to !== 'battle') {
      delete inst.noUntapWhile;
      for (const c of Object.values(s.cards)) if (c.noUntapWhile === iid) delete c.noUntapWhile;
    }
    if (to === 'graveyard' && from !== 'graveyard' && activeStatics(s, this.reg).some((a) => a.static.type === 'graveToMana' && !a.static.optional && a.controller === inst.owner && a.source !== iid)) {
      this.log(`${this.name(iid)} は墓地に置かれるかわりにマナゾーンへ`, inst.owner);
      this.moveCard(iid, 'mana', opts);
      if (inst.zone === 'mana') inst.tapped = true;
      return;
    }
    // 「このクリーチャーがどこからでも墓地に置かれる時、かわりに〜」
    if (to === 'graveyard' && from !== 'graveyard' && !(from === 'battle' && abilitiesIgnored(s, this.reg, iid))) {
      const rep = this.reg[inst.cardId]?.replacements?.find((r) => r.event === 'toGrave' && (!r.onlyFrom || r.onlyFrom === from) && (!r.byOpponentEffect || (this.acting !== undefined && this.acting !== inst.owner)) && (!r.condition || evalCondition(s, this.reg, inst.owner, r.condition, false, iid)));
      if (rep && (rep.instead === 'toBattle' || rep.instead === 'toMana')) {
        // 「墓地に置くかわりに出す／マナゾーンに置く」：選ぶ間と出す処理の間は、いったん深淵に置く
        const list = s.players[inst.owner].zones[from];
        list.splice(list.indexOf(iid), 1);
        inst.zone = 'abyss';
        s.players[inst.owner].zones.abyss.push(iid);
        const go = (to: 'battle' | 'mana' | 'graveyard'): EffectDef => ({ type: 'move', target: { owner: 'self', zone: 'abyss', count: 'all', iids: [iid] }, to });
        const effects: EffectDef[] = [go(rep.instead === 'toBattle' ? 'battle' : 'mana')];
        // 使わなければ墓地へ（手札から捨てる場合だけの定義なので、ここでは置換し直されない）
        this.insertFront(...this.effectTasks(inst.owner, iid, rep.optional ? [{ type: 'optional', effects, otherwise: [go('graveyard')] }] : effects));
        return;
      }
      if (rep) {
        this.log(`${this.name(iid)} は墓地に置かれるかわりに${rep.instead === 'toHand' ? '手札に戻る' : '山札に加える'}`, inst.owner);
        this.moveCard(iid, rep.instead === 'toHand' ? 'hand' : 'deck', rep.instead === 'toDeckBottom' ? { ...opts, toTop: false } : opts);
        if (rep.withGrave) for (const g of [...s.players[inst.owner].zones.graveyard]) this.moveCard(g, 'deck');
        if (rep.instead === 'toDeckShuffle') this.shuffle(inst.owner);
        return;
      }
    }
    if (to === 'graveyard' && from !== 'graveyard' && activeStatics(s, this.reg).some((a) => a.static.type === 'graveToHyperspatial' && a.controller === inst.owner)) to = 'hyperspatial';
    if (to === 'mana' && from !== 'mana') {
      const P = s.players[inst.owner];
      // 「相手のターン中、そのターンはじめてマナゾーンに置くカードでなければ、かわりに山札の下に置く」
      if ((P.manaPutThisTurn ?? 0) >= 1 && s.activePlayer === inst.owner && from !== 'deck' && activeStatics(s, this.reg).some((a) => a.static.type === 'secondManaToDeckBottom' && a.controller !== inst.owner)) {
        this.log(`${this.name(iid)} はマナゾーンに置かれるかわりに山札の下に置かれた`, inst.owner);
        to = 'deck';
        opts = { ...opts, toTop: false };
      } else if ((P.manaPutThisTurn ?? 0) >= 1 && s.activePlayer === inst.owner && from === 'deck' && activeStatics(s, this.reg).some((a) => a.static.type === 'secondManaToDeckBottom' && a.controller !== inst.owner)) {
        to = 'deck';
        opts = { ...opts, toTop: false };
      } else P.manaPutThisTurn = (P.manaPutThisTurn ?? 0) + 1;
    }
    if (to !== from && graveManaLocked(s, this.reg, iid)) {
      this.log(`${this.name(iid)} は${ZONE_LABEL[from]}を離れない`, inst.owner);
      return;
    }
    // 城（G城）：表向きで自分のシールドゾーンを離れる時、かわりに墓地に置く
    if (from === 'shield' && to !== 'shield' && to !== 'graveyard' && inst.faceUp && isCastleDef(this.reg[inst.cardId])) {
      this.log(`${this.name(iid)}（城）はシールドゾーンを離れるかわりに墓地に置かれた`, inst.owner);
      to = 'graveyard';
    }
    const fromHand = from === 'hand' && !opts.resolving;
    if (to === 'mana' && from !== 'mana' && !fromHand && (def(s, this.reg, iid).statics ?? []).some((x) => x.type === 'manaToBattle') && !abilitiesIgnored(s, this.reg, iid)) {
      // バトルゾーンからなら、とどまる（出し直さないので「出た時」は誘発しない。公式Q&A）
      if (from === 'battle') return;
      if (from === 'abyss') return;
      const list = s.players[inst.owner].zones[from];
      list.splice(list.indexOf(iid), 1);
      // 山札の上などから取り出して、いったん別の場所に置いてから出す
      inst.zone = 'abyss';
      s.players[inst.owner].zones.abyss.push(iid);
      this.log(`${this.name(iid)} はマナゾーンに置かれるかわりにバトルゾーンに出る`, inst.owner);
      this.insertFront({ kind: 'enterBattle', player: inst.owner, iid }, { kind: 'elseMana', iid });
      return;
    }
    // 「相手が自身の手札以外からマナゾーンにカードを置く時、かわりに墓地に置く」（《星空に浮かぶニンギョ》。置くプレイヤーはカードの持ち主で見る）
    if (to === 'mana' && from !== 'mana' && !fromHand) {
      const ins = activeStatics(s, this.reg).find((a) => a.static.type === 'manaInstead' && (a.static.who === 'both' || (a.static.who === 'self') === (a.controller === inst.owner)));
      if (ins && ins.static.type === 'manaInstead') {
        this.log(`${this.name(ins.source)} の効果：${this.name(iid)} はマナゾーンに置かれるかわりに墓地に置かれた`, ins.controller);
        to = ins.static.to;
      }
    }
    // 横向きに刺したカードが山札を離れる：手札に加えたなら「ゲームに負ける」（《Q.Q.QX.》）
    const wasSideways = from === 'deck' && !!inst.sideways;
    const wasGrSideways = from === 'grZone' && to !== 'grZone' && !!inst.sideways;
    if (from === 'deck' || wasGrSideways) delete inst.sideways;
    // 山札からマナ・シールド・バトルゾーン・超次元ゾーンへ：「かわりに墓地に置く」
    if (from === 'deck' && (to === 'mana' || to === 'shield' || to === 'battle' || to === 'hyperspatial') && this.deckToGrave(inst.owner)) to = 'graveyard';
    let underTo = to; // 下のカードは、上のサイキックやGRが戻る先ではなく本来の行き先へ
    // サイキック・クリーチャーはバトルゾーン以外に行く時、超次元ゾーンに戻る
    if (from === 'battle' && to !== 'battle' && this.reg[inst.cardId]?.psychic) {
      // 選ばずに離れた時のリンク解除：このカードだけが戻り、残りのセルはバトルゾーンに残る
      if (inst.links?.length) this.unlink(iid);
      to = 'hyperspatial';
    }
    // GRクリーチャーはバトルゾーン以外に行く時、超GRゾーンの下に戻る
    if (from === 'battle' && to !== 'battle' && isGrCard(this.reg[inst.cardId])) to = 'grZone';
    // 「墓地に置くかわりにマナゾーンに置いてもよい」：選ぶ間はいったん深淵へ。下のカードは1枚ずつ選ぶ
    if (to === 'graveyard' && (from === 'hand' || from === 'battle') && !opts.resolving && !opts.fromAs && activeStatics(s, this.reg).some((a) => a.static.type === 'graveToMana' && a.static.optional && a.controller === inst.owner)) {
      to = 'abyss';
      underTo = 'graveyard';
      const effects: EffectDef[] = [{ type: 'move', target: { owner: 'self', zone: 'abyss', count: 'all', iids: [iid] }, to: 'mana' }];
      this.insertFront(...this.effectTasks(inst.owner, iid, [{ type: 'optional', effects, otherwise: [{ type: 'graveFrom', iid, from }] }]));
    }
    const owner = s.players[inst.owner];
    const fromList = owner.zones[from];
    const idx = fromList.indexOf(iid);
    if (idx >= 0) fromList.splice(idx, 1);
    // 進化元、またはシールドの束の下のカードは、一緒に動く
    const under = (from === 'battle' && to !== 'battle') || (from === 'shield' && to !== 'shield') ? inst.under : [];
    // 「下にあったカード」で指せるように覚える
    if (under.length && from === 'battle') inst.formerUnder = [...under];
    if (from === 'battle' && to !== 'battle') {
      inst.formerAuras = owner.zones.battle.filter((b) => s.cards[b].equippedTo === iid && isAura(this.reg[s.cards[b].cardId]));
      inst.formerGears = gearsOn(s, this.reg, iid);
      inst.formerHost = inst.equippedTo;
    }
    if (to === 'graveyard' && from !== 'graveyard') inst.graveTurn = s.turn;
    if (under.length) inst.under = [];
    // バトルゾーンを離れたカードの封印は墓地へ
    if (to === 'graveyard' && from !== 'graveyard') s.players[inst.owner].gravePutThisTurn = (s.players[inst.owner].gravePutThisTurn ?? 0) + 1;
    if (to === 'graveyard' && from === 'shield') (s.players[inst.owner].shieldBuriedThisTurn ??= []).push(iid);
    const seals = from === 'battle' && to !== 'battle' ? (inst.seals ?? []) : [];
    if (from === 'battle' && to !== 'battle') {
      if (inst.flipped && this.reg[inst.cardId]?.forbidden) inst.forbiddenLeft = true;
      // 「離れた時」は、表に戻る前の禁断クリーチャーの能力で調べる
      inst.leftAsForbidden = !!inst.flipped && !!this.reg[inst.cardId]?.forbidden;
      delete inst.muteOwnEntry;
      delete inst.heldBy;
      delete inst.heldWhileTapped;
      delete inst.lockPartners;
      delete inst.attackOpen;
      for (const c of Object.values(s.cards)) if (c.lockPartners) c.lockPartners = c.lockPartners.filter((x) => x !== iid);
      for (const c of Object.values(s.cards)) if (c.heldBy === iid) delete c.heldBy;
      delete inst.seals;
      delete inst.flipped;
      delete inst.third;
      delete inst.front;
      delete inst.cornerSeals;
      delete inst.forbiddenCores;
      delete inst.copyOf;
      delete inst.copyShield;
    }
    // 封印が外れたら、付いていたカードから取り除く
    let sealHolder: string | undefined;
    if (from === 'seal' && to !== 'seal') {
      for (const b of [...s.players[0].zones.battle, ...s.players[1].zones.battle]) {
        const list = s.cards[b].seals;
        const k = list?.indexOf(iid) ?? -1;
        if (k >= 0) {
          list!.splice(k, 1);
          sealHolder = b;
          // 最終禁断フィールド：外れた隅の「このカードから封印が外された時」
          const corners = s.cards[b].cornerSeals;
          const c = corners?.indexOf(iid) ?? -1;
          if (c >= 0) {
            corners![c] = null;
            const effs = this.reg[s.cards[b].cardId].forbidden?.final?.corners[c] ?? [];
            if (effs.length) this.addTrigger(s.cards[b].owner, b, this.effectTasks(s.cards[b].owner, b, effs));
          }
          break;
        }
      }
    }
    inst.zone = to;
    inst.tapped = false;
    inst.powerModTurn = 0;
    delete inst.keywordsTurn;
    delete inst.keywordsUntil;
    delete inst.borrowed;
    delete inst.powerModUntil;
    delete inst.powerModLasting;
    delete inst.keywordsLasting;
    delete inst.racesTurn;
    delete inst.civsTurn;
    delete inst.skipUntap;
    delete inst.hyper;
    // 合体召喚では、出す前に付けた印をバトルゾーンに残す
    if (to !== 'battle') delete inst.king;
    delete inst.exLifeShield;
    delete inst.exLifeShields;
    // 「EXライフ」で置いたシールドの印は、手札に加わるまで残す（S・トリガーを与える時に使う）
    if (inst.zone !== 'shield') delete inst.exShield;
    delete inst.leaveAtTurnEnd;
    delete inst.becomes;
    inst.faceUp = to !== 'shield' && to !== 'deck' && to !== 'seal';
    if (to === 'shield' && (opts.faceUp || this.placingFaceUp)) inst.faceUp = true;
    if (to === 'battle' && def(s, this.reg, iid).forbidden?.inHand) for (let k = def(s, this.reg, iid).forbidden!.seals; k > 0; k--) this.sealCard(iid);
    if (to === 'battle') inst.enteredTurn = s.turn;
    if (to === 'battle') {
      const seen = (s.players[inst.owner].enteredNames ??= []);
      const name = def(s, this.reg, iid).name;
      delete inst.chosenRace;
      inst.firstOfName = !seen.includes(name);
      if (inst.firstOfName) seen.push(name);
    }
    // 「バトルゾーンに置く時、このカードはタップして置く」
    if (to === 'battle' && def(s, this.reg, iid).keywords?.entersTapped) inst.tapped = true;
    // 「相手のクリーチャーはタップしてバトルゾーンに出る」
    if (to === 'battle' && isCreatureType(def(s, this.reg, iid).type)) {
      for (const a of activeStatics(s, this.reg)) {
        if (a.static.type !== 'opponentEntersTapped' || a.static.freeOnly || (a.controller === inst.owner ? !a.static.both && !a.static.ownOnly : a.static.ownOnly) || !matchFilter(s, this.reg, iid, a.static.filter, a.source)) continue;
        // 「各ターン、はじめて相手のクリーチャーが出る時」
        if (a.static.firstPerTurn && (s.usedThisTurn ?? []).includes(`entered:${inst.owner}`)) continue;
        inst.tapped = true;
      }
      // このターンにクリーチャーが出たことを記録する（「各ターン、はじめて出る」）
      if (!(s.usedThisTurn ?? []).includes(`entered:${inst.owner}`)) (s.usedThisTurn ??= []).push(`entered:${inst.owner}`);
    }
    // 多色カードはタップしてマナゾーンに置かれる（「マナゾーンに置いた時、アンタップする」カードは除く）
    const untapIn =
      (fromHand && def(s, this.reg, iid).keywords?.manaUntapped) ||
      activeStatics(s, this.reg).some((a) => a.static.type === 'manaEntersUntapped' && a.controller === inst.owner && !(a.static.fromHand && !fromHand) && matchFilter(s, this.reg, iid, a.static.filter, a.source, true));
    if (to === 'mana' && !untapIn && manaCivilizations(def(s, this.reg, iid)).length > 1) inst.tapped = true;
    // 「マナゾーンに置く時、このカードはタップして置く」
    const md = def(s, this.reg, iid);
    if (to === 'mana' && (md.keywords?.manaTapped || md.twin?.keywords?.manaTapped)) inst.tapped = true;
    // 「相手はカードをマナゾーンに置く時、タップして置く」
    if (to === 'mana' && !inst.tapped) {
      for (const a of activeStatics(s, this.reg)) {
        if (a.static.type === 'manaEntersTapped' && (a.static.who === 'both' || (a.static.who === 'self') === (a.controller === inst.owner))) inst.tapped = true;
      }
    }
    // 《怪盗妖精カサブランカ》「カードを自分の手札からマナゾーンに置いた時、そのカードをアンタップする」：タップして置かれても、置いた後でアンタップする
    if (to === 'mana' && fromHand && inst.tapped && activeStatics(s, this.reg).some((a) => a.static.type === 'manaEntersUntapped' && a.static.fromHand && a.controller === inst.owner)) inst.tapped = false;
    if (to === 'deck' && opts.deckPos !== undefined) {
      // 山札の上から N 枚目の位置（山札が足りなければ一番下）
      const deck = owner.zones.deck;
      deck.splice(Math.max(0, deck.length - (opts.deckPos - 1)), 0, iid);
      if (opts.sideways) inst.sideways = true;
    } else if (to === 'deck' && opts.toTop === false) owner.zones.deck.unshift(iid);
    else if (to === 'grZone' && from === 'battle') owner.zones.grZone.unshift(iid);
    else owner.zones[to].push(iid);
    inst.sTriggerLocked = wasFaceUp && to === 'hand' && activeStatics(s, this.reg).some((a) => a.static.type === 'foeFaceUpShieldNoTrigger' && a.controller !== inst.owner);
    this.emit({ type: 'CARD_MOVED', iid, from: opts.fromAs ?? from, to, ...(wasFaceUp ? { wasFaceUp: true } : {}) });
    if (to === 'deck' && opts.toTop === false && this.acting !== undefined && this.acting !== inst.owner)
      for (const b of [...s.players[inst.owner].zones.battle]) this.triggerFrom(b, 'onDeckBottomByFoe');
    if (from === 'mana' && to !== 'mana') {
      const P = s.players[inst.owner];
      for (const b of [...s.players[other(inst.owner)].zones.battle]) this.triggerFrom(b, 'onFoeManaLeft', undefined, iid);
      if (to === 'graveyard' && this.acting !== undefined && this.acting !== inst.owner) for (const b of [...P.zones.battle]) this.triggerFrom(b, 'onManaBuriedByFoe', undefined, iid);
      const key = `manaleft:${inst.owner}`;
      if (!(s.usedThisTurn ??= []).includes(key)) {
        s.usedThisTurn.push(key);
        for (const b of [...P.zones.battle]) this.triggerFrom(b, 'onOwnManaLeft');
      }
    }
    if (to === 'shield' && from !== 'shield') this.emit({ type: 'SHIELD_ADDED', player: inst.owner, iid });
    // 装備：装備先のクリーチャーが離れたら、ウエポンは超次元ゾーンに戻る
    if (from === 'battle' && to !== 'battle') {
      delete inst.equippedTo;
      for (const w of [...s.players[0].zones.battle, ...s.players[1].zones.battle]) {
        if (s.cards[w].equippedTo !== iid) continue;
        delete s.cards[w].equippedTo;
        // クロスギアは、クロスしていたクリーチャーが離れてもバトルゾーンに残る
        if (isCrossGear(this.reg[s.cards[w].cardId])) continue;
        // オーラは、付けていたクリーチャーが離れたら墓地に置く
        if (isAura(this.reg[s.cards[w].cardId])) {
          this.log(`${this.name(w)} は付けていたクリーチャーが離れたので墓地に置いた`, s.cards[w].owner);
          this.moveCard(w, 'graveyard');
          s.cards[w].formerHost = iid;
          this.triggerFrom(w, 'onLeave');
          continue;
        }
        this.log(`${this.name(w)} は装備先が離れたので超次元ゾーンに戻った`, s.cards[w].owner);
        this.moveCard(w, 'hyperspatial');
      }
    }
    if (from === 'shield' && to !== 'shield') this.emit({ type: 'SHIELD_LEFT', player: inst.owner, iid });
    // Zラッシュ：シールドが離れたら、次の自分のターンのはじめまでハイパーモードになる
    if (from === 'shield' && to !== 'shield') {
      for (const b of [...s.players[0].zones.battle, ...s.players[1].zones.battle]) {
        const bi = s.cards[b];
        if (!bi.hyper && this.reg[bi.cardId]?.keywords?.zRush) {
          bi.hyper = true;
          this.log(`${this.name(b)} のZラッシュ：ハイパーモードを解放`, bi.owner);
        }
      }
    }
    // 進化元のカードも同じゾーンへ
    for (const u of under) {
      s.cards[u].zone = from === 'shield' ? 'shield' : 'battle';
      this.moveCard(u, underTo, opts);
    }
    for (const x of seals) {
      if (s.cards[x].zone === 'seal') this.moveCard(x, 'graveyard');
    }
    if (sealHolder && to === 'graveyard') this.triggerFrom(sealHolder, 'onSelfSealRemoved');
    if (from === 'battle' && (to === 'graveyard' || to === 'mana')) (s.usedThisTurn ??= []).push(`leftBattle:${iid}`);
    if (to === 'hand' && from !== 'deck' && def(s, this.reg, iid).type === 'spell')
      for (const b of [...s.players[inst.owner].zones.battle]) this.triggerFrom(b, 'onSpellToHand', undefined, iid);
    if (sealHolder && to === 'graveyard') for (const b of [...s.players[s.cards[sealHolder].owner].zones.battle]) this.triggerFrom(b, 'onOwnSealToGrave', undefined, iid);
    if (sealHolder) this.afterSealRemoved(sealHolder);
    if (wasGrSideways && s.gameOverReason === null) {
      const rule = activeStatics(s, this.reg).find((a) => a.static.type === 'grSidewaysLoses' && a.controller !== inst.owner);
      if (rule) {
        this.log(`${s.players[inst.owner].name} の超GRから横向きのカードが離れた（${this.name(rule.source)}）`, inst.owner);
        this.gameOver(other(inst.owner), `${this.name(rule.source)} の能力`);
      }
    }
    if (wasSideways && to === 'hand' && s.gameOverReason === null) {
      const rule = activeStatics(s, this.reg).find((a) => a.static.type === 'sidewaysToHandLoses' && (a.static.who === 'self') === (a.controller === inst.owner));
      if (rule) {
        this.log(`${s.players[inst.owner].name} は山札の横向きのカードを手札に加えた（${this.name(rule.source)}）`, inst.owner);
        this.gameOver(other(inst.owner), `${this.name(rule.source)} の能力`);
      }
    }
  }

  /** 「自身の山札を見たり、順番を入れ替えたりできない」が、このプレイヤーに効いているか（効かせている発生源） */
  private deckLockedBy(player: PlayerId): string | null {
    const a = activeStatics(this.s, this.reg).find((x) => x.static.type === 'deckLocked' && (x.static.who === 'self') === (x.controller === player));
    return a?.source ?? null;
  }

  checkStateBased(): void {
    const s = this.s;
    if (s.gameOverReason !== null) return;
    // 「山札がなくなっても、自分はゲームに負けない」
    const out = ([0, 1] as PlayerId[]).filter((p) => s.players[p].zones.deck.length === 0 && !cannotLose(s, this.reg, p, true));
    const byCondition = activeStatics(s, this.reg).find((a) => a.static.type === 'winWhen');
    if (byCondition) {
      this.gameOver(byCondition.controller, `${this.name(byCondition.source)} の効果`);
      return;
    }
    // 山札がなくなって負ける時、かわりに勝つ
    const winner = out.find((p) => battleCards(s, this.reg, p).some((b) => keywords(s, this.reg, b).winOnDeckOut));
    if (winner !== undefined) {
      this.gameOver(winner, '山札切れ（かわりに勝利）');
      return;
    }
    if (out.length === 1) {
      this.log(`${s.players[out[0]].name} の山札が0枚になった`, out[0]);
      this.gameOver(other(out[0]), '山札切れ');
    } else if (out.length === 2) {
      this.gameOver(null, '両者山札切れ（引き分け）');
    }
    if (s.gameOverReason !== null) return;
    // 「このカードがバトルゾーン以外のゾーンにあれば、自分はゲームに負ける」（ドキンダムXなど）
    const losers = new Set<PlayerId>();
    for (const inst of Object.values(s.cards)) {
      if (inst.zone === 'battle') continue;
      const d = this.reg[inst.cardId];
      // 禁断のカードは、クリーチャーとして（禁断解放した後で）バトルゾーンを離れた時だけ
      if (d?.forbidden && !inst.forbiddenLeft) continue;
      const kw = d?.forbidden?.creature.keywords ?? d?.keywords;
      if (kw?.onlyBattleGraveHand && inst.zone !== 'graveyard' && inst.zone !== 'hand') {
        this.log(`${d!.forbidden?.creature.name ?? d!.name} は墓地に置かれる`, inst.owner);
        this.moveCard(inst.iid, 'graveyard');
      }
      if (kw?.loseIfNotInBattle) {
        if (!losers.has(inst.owner)) this.log(`${d.forbidden?.creature.name ?? d.name} がバトルゾーン以外のゾーンにある`, inst.owner);
        losers.add(inst.owner);
      }
    }
    if (losers.size === 1) return this.gameOver(other([...losers][0]), `${s.players[[...losers][0]].name} の敗北条件`);
    if (losers.size === 2) return this.gameOver(null, '両者の敗北条件（引き分け）');
    // ルール：ルール処理（パワー0以下の破壊など）は、能力・呪文の解決が終わってから行う（「-3000し、その後+3000」の途中で破壊しない）
    if (s.pending || s.queue.some((t) => t.kind === 'abilityEnd')) return;
    // パワー0以下のクリーチャーは破壊される（入力待ちの間は、中断中のタスクより前に割り込ませない）
    // パワーが分からないカード（古い版で保存した禁断クリーチャーなど）は、0とみなして破壊しない
    const queued = new Set(s.queue.flatMap((t) => (t.kind === 'leave' ? [t.iid] : [])));
    const dead = [...battleCards(s, this.reg, 0), ...battleCards(s, this.reg, 1)].filter(
      (iid) => !queued.has(iid) && def(s, this.reg, iid).power !== undefined && (power(s, this.reg, iid) <= 0 || (keywords(s, this.reg, iid).destroyAtPower ?? Infinity) <= power(s, this.reg, iid)) && (s.ignoreStayTurn === s.turn || (!cannotLeaveNow(s, this.reg, iid, true) && !keywords(s, this.reg, iid).leaveOnlyByBattle)),
    );
    // shortcut: 呪文の powerMod だけを見る（呪文が置く継続的な修整は数えない）
    for (const x of dead) if (s.cards[x].foeSpellWeakened === s.turn && power(s, this.reg, x) <= 0) s.cards[x].zeroedByFoeSpell = true;
    if (dead.length) this.insertFront(...dead.map((iid): Task => ({ kind: 'leave', iid, to: 'graveyard', cause: 'destroy' })));
    // 「自分のマナゾーンまたは墓地に、同じ名前を持つカードが2枚以上あれば、このクリーチャーを破壊する」
    const twinNamed = (p: PlayerId) => (['mana', 'graveyard'] as const).some((z) => { const names = s.players[p].zones[z].map((x) => def(s, this.reg, x).name); return new Set(names).size < names.length; });
    const doomed = ([0, 1] as PlayerId[]).flatMap((p) => battleCards(s, this.reg, p).filter((iid) => !queued.has(iid) && !dead.includes(iid) && keywords(s, this.reg, iid).suicideOnTwins && !cannotLeaveNow(s, this.reg, iid, true) && twinNamed(p)));
    for (const p of [0, 1] as PlayerId[])
      for (const iid of battleCards(s, this.reg, p)) {
        const cond = keywords(s, this.reg, iid).destroyIf;
        if (cond && !queued.has(iid) && !dead.includes(iid) && !cannotLeaveNow(s, this.reg, iid, true) && evalCondition(s, this.reg, p, cond, false, iid)) doomed.push(iid);
      }
    if (doomed.length) this.insertFront(...doomed.map((iid): Task => ({ kind: 'leave', iid, to: 'graveyard', cause: 'destroy' })));
    // S-MAX進化：自分のS-MAX進化クリーチャーが2体以上あれば、最後に出た1体を残し、残りを手札に戻す
    for (const p of [0, 1] as PlayerId[]) {
      const smax = battleCards(s, this.reg, p).filter((iid) => !queued.has(iid) && !dead.includes(iid) && keywords(s, this.reg, iid).sMax);
      if (smax.length < 2) continue;
      this.log('S-MAX進化クリーチャーが2体以上あるので、1体を残して手札に戻す', p);
      this.insertFront(...smax.slice(0, -1).map((iid): Task => ({ kind: 'leave', iid, to: 'hand', cause: 'effect' })));
    }
  }

  gameOver(winner: PlayerId | null, reason: string): void {
    const s = this.s;
    if (s.gameOverReason !== null) return;
    // 「誰もクリーチャーで攻撃される以外の方法でゲームに負けない」
    if (reason !== '投了' && reason !== 'ダイレクトアタック' && activeStatics(s, this.reg).some((a) => a.static.type === 'lossOnlyByAttack')) return;
    // 鬼S-MAX進化：「自分がゲームに負ける時、かわりに自分の表向きのカードを3枚破壊してもよい」（投了は除く）
    if (winner !== null && reason !== '投了' && (this.avertLoss(other(winner)) || this.avertLossUnder(other(winner)) || this.avertLossFromHand(other(winner), reason === 'ダイレクトアタック') || this.avertLossDestroyOwn(other(winner)))) return;
    // 「自分はゲームに負けない」「相手はゲームに勝てない」
    if (winner !== null && reason !== '投了' && cannotLose(s, this.reg, other(winner), reason === '山札切れ', reason === 'ダイレクトアタック')) {
      // 「このターン中に一度、負けない」は使ったら消える
      const loser = other(winner);
      const once = s.turnStatics.findIndex((t) => t.static.type === 'cannotLose' && !!t.static.once && t.controller === loser);
      if (once >= 0) s.turnStatics.splice(once, 1);
      return;
    }
    // 「自分がゲームに負ける時、または相手が勝つ時、かわりにこのクリーチャーを破壊する」
    if (winner !== null && reason !== '投了' && this.avertLossDestroySelf(other(winner), reason === 'ダイレクトアタック')) return;
    s.winner = winner;
    s.gameOverReason = reason;
    s.pending = null;
    s.queue = [];
    s.waiting = [];
    s.combat = null;
    this.log(winner === null ? `引き分け（${reason}）` : `${s.players[winner].name} の勝利！（${reason}）`, winner);
    this.emit({ type: 'GAME_OVER', winner, reason });
  }

  /** このクリーチャーの下に重ねたカードを、古い順に count 枚、山札の下に置く */
  private sendUnderToDeckBottom(iid: string, count: number): void {
    const inst = this.s.cards[iid];
    const moved = inst.under.splice(0, count);
    for (const u of moved) {
      this.s.cards[u].zone = 'battle';
      this.moveCard(u, 'deck', { toTop: false });
      this.emit({ type: 'UNDER_LEFT', iid, card: u });
    }
    this.log(`${this.name(iid)} の下のカードを${moved.length}枚、山札の下に置いた`, inst.owner);
  }

  /**
   * 《一王二命三眼槍》：自分がゲームに負ける時（相手がゲームに勝つ時）、条件を満たしていれば、かわりに手札にあるこのカードを相手に見せ、山札の下に置く。
   * 負けないほうが必ず得なので確認しない
   */
  private avertLossFromHand(loser: PlayerId, byAttack: boolean): boolean {
    const s = this.s;
    for (const iid of [...handCards(s, loser)]) {
      const rep = (def(s, this.reg, iid).replacements ?? []).find((r) => r.event === 'loseFromHand' && !(r.exceptAttack && byAttack) && (!r.condition || evalCondition(s, this.reg, loser, r.condition, false, iid)));
      if (!rep) continue;
      if (rep.instead === 'discardSelf' || rep.instead === 'toMana') {
        this.log(`${this.name(iid)}：ゲームに負けるかわりに、手札から${rep.instead === 'toMana' ? 'マナゾーンに置いた' : '捨てた'}`, loser);
        this.moveCard(iid, rep.instead === 'toMana' ? 'mana' : 'graveyard');
        if (rep.instead === 'discardSelf') this.emit({ type: 'CARD_DISCARDED', player: loser, iid });
        return true;
      }
      this.log(`${this.name(iid)} を相手に見せ、ゲームに負けるかわりに山札の下に置いた`, loser);
      this.moveCard(iid, 'deck', { toTop: false });
      return true;
    }
    return false;
  }

  /**
   * 《不敗のダイハード・リュウセイ》：自分がゲームに負ける時（相手が勝つ時）、かわりにこのクリーチャーを破壊する（任意ではない）。
   * 破壊してから「破壊された時」の能力（そのターン負けない）を解決するまでの間に、同じ理由（山札切れなど）でもう一度負けないよう、
   * そのターンにこの置換で破壊した（破壊を待っている）ものがあれば、負けるかわりにそのままにする
   */
  private avertLossDestroySelf(loser: PlayerId, byAttack: boolean): boolean {
    const s = this.s;
    const queued = new Set(s.queue.flatMap((t) => (t.kind === 'leave' ? [t.iid] : [])));
    const used = (s.usedThisTurn ?? []).filter((k) => k.startsWith(`diehard:${loser}:`)).map((k) => k.split(':')[2]);
    if (used.some((iid) => queued.has(iid) || s.cards[iid]?.zone !== 'battle')) return true;
    for (const iid of battleCards(s, this.reg, loser)) {
      const rep = queued.has(iid) || abilitiesIgnored(s, this.reg, iid) ? undefined : (def(s, this.reg, iid).replacements ?? []).find((r) => r.event === 'lose' && (r.instead === 'destroySelf' || r.instead === 'retryTurn' || r.instead === 'toMana' || r.instead === 'revealOdd' || r.instead === 'effects') && !(r.onlyAttack && !byAttack));
      if (!rep) continue;
      if (rep.instead === 'effects') {
        // 効果を行い終えるまでの間に、もう一度負けないようにする
        const key = `avert:${iid}`;
        if (s.usedThisTurn?.includes(key)) return true;
        (s.usedThisTurn ??= []).push(key);
        this.log(`${this.name(iid)} の能力：ゲームに負けるかわりに効果を使う`, loser);
        this.insertFront(...this.effectTasks(loser, iid, rep.effects ?? []));
        return true;
      }
      if (rep.instead === 'revealOdd') {
        const top = s.players[loser].zones.deck.at(-1);
        if (!top) continue;
        const odd = def(s, this.reg, top).cost % 2 === 1;
        this.log(`${this.name(iid)} の能力：ゲームに負けるかわりに ${this.name(top)} を表向きにした（コストは${odd ? '奇数' : '偶数'}）`, loser);
        if (!odd) continue;
        this.insertFront(...this.effectTasks(loser, iid, [{ type: 'draw', count: 5 }]));
        return true;
      }
      if (rep.instead === 'retryTurn') {
        // shortcut: 「〜してもよい」は、使うほうが必ず得なので確認しない
        this.log(`${this.name(iid)} の能力：「ターンをもう一回、やらせてくれ?！」`, loser);
        s.players[loser].loseAtOwnTurnEnd = s.turn;
        s.turnStatics.push({ controller: loser, source: iid, static: { type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'any' } } });
        this.insertFront({ kind: 'leave', iid, to: 'graveyard', cause: 'destroy' });
        return true;
      }
      if (rep.instead === 'toMana') {
        this.log(`${this.name(iid)} の能力：ゲームに負けるかわりに、このクリーチャーをマナゾーンに置く`, loser);
        this.moveCard(iid, 'mana');
        this.emit({ type: 'CREATURE_LEFT', player: s.cards[iid].owner, iid, to: 'mana' });
        return true;
      }
      // 《MAX・ザ・ジョニー》：「かわりにこのクリーチャーを破壊するか、自分の手札から《MAX・ザ・ジョニー》を1枚捨てる」。
      // バトルゾーンのクリーチャーを残せるので、捨てられるなら手札から捨てる
      const nm = rep.orDiscardName?.replace(/\s/g, '');
      const copy = nm ? handCards(s, loser).find((h) => def(s, this.reg, h).name.replace(/\s/g, '') === nm) : undefined;
      if (copy) {
        this.log(`${this.name(iid)} の能力：ゲームに負けるかわりに、手札から ${this.name(copy)} を捨てる`, loser);
        this.moveCard(copy, 'graveyard');
        this.emit({ type: 'CARD_DISCARDED', player: loser, iid: copy });
        return true;
      }
      this.log(`${this.name(iid)} の能力：ゲームに負けるかわりに、このクリーチャーを破壊する`, loser);
      // 「そのターン負けない」を持つ《ダイハード・リュウセイ》だけ、破壊を待つ間・破壊した後も負けないようにする（ジョニーは記録しない）
      if (!rep.orDiscardName) (s.usedThisTurn ??= []).push(`diehard:${loser}:${iid}`);
      this.insertFront({ kind: 'leave', iid, to: 'graveyard', cause: 'destroy' });
      return true;
    }
    return false;
  }

  /**
   * 《「必然」の頂 リュウセイ》：各ターンに一度、自分がゲームに負ける時、かわりに自分のハンターを1つ破壊してもよい。
   * 負けないほうが必ず得なので確認しない。破壊するカードはコストの小さいものから（同じならこのクリーチャー以外を先に）自動で選ぶ
   */
  private avertLossDestroyOwn(loser: PlayerId): boolean {
    const s = this.s;
    const queued = new Set(s.queue.flatMap((t) => (t.kind === 'leave' ? [t.iid] : [])));
    for (const iid of battleCards(s, this.reg, loser)) {
      if (queued.has(iid) || abilitiesIgnored(s, this.reg, iid)) continue;
      const reps = def(s, this.reg, iid).replacements ?? [];
      for (let i = 0; i < reps.length; i++) {
        const r = reps[i];
        if (r.event !== 'lose' || (r.instead !== 'destroyOwn' && r.instead !== 'discardAllUnder' && r.instead !== 'evolveFromHand')) continue;
        if (r.condition && !evalCondition(s, this.reg, loser, r.condition, true, iid)) continue;
        if (r.instead === 'discardAllUnder') {
          const under = [...s.cards[iid].under];
          if (!under.length) continue;
          s.cards[iid].under = [];
          for (const u of under) {
            s.cards[u].zone = 'battle';
            this.moveCard(u, 'graveyard');
          }
          this.log(`${this.name(iid)} の能力：ゲームに負けるかわりに、下のカードをすべて墓地に置く`, loser);
          return true;
        }
        if (r.instead === 'evolveFromHand') {
          const pick = handCards(s, loser)
            .filter((h) => matchFilter(s, this.reg, h, r.filter, iid))
            .sort((a, b) => def(s, this.reg, a).cost - def(s, this.reg, b).cost)[0];
          if (!pick) continue;
          this.log(`${this.name(iid)} の能力：ゲームに負けるかわりに、${this.name(pick)} を上に置く`, loser);
          this.insertFront({ kind: 'enterBattle', player: loser, iid: pick, evolveOn: iid });
          return true;
        }
        const key = `rep:${iid}:${i}`;
        if (r.oncePerTurn && (s.usedThisTurn ?? []).includes(key)) continue;
        const cands = battleAndFields(s, this.reg, loser)
          .filter((x) => !queued.has(x) && matchFilter(s, this.reg, x, r.filter, iid))
          .sort((a, b) => def(s, this.reg, a).cost - def(s, this.reg, b).cost || (a === iid ? 1 : 0) - (b === iid ? 1 : 0));
        const need = r.instead === 'destroyOwn' ? (r.count ?? 1) : 1;
        if (cands.length < need) continue;
        if (r.oncePerTurn) (s.usedThisTurn ??= []).push(key);
        if (need > 1) this.insertFront(...cands.slice(1, need).map((x): Task => ({ kind: 'leave', iid: x, to: 'graveyard', cause: 'destroy' })));
        this.log(`${this.name(iid)} の能力：ゲームに負けるかわりに、${this.name(cands[0])} を破壊する`, loser);
        this.insertFront({ kind: 'leave', iid: cands[0], to: 'graveyard', cause: 'destroy' });
        return true;
      }
    }
    return false;
  }

  /** 《大魔王 ウラギリダムス》：自分がゲームに負ける時、かわりに下に重ねたカードを山札の下に置く */
  private avertLossUnder(loser: PlayerId): boolean {
    const s = this.s;
    for (const iid of battleCards(s, this.reg, loser)) {
      const rep = abilitiesIgnored(s, this.reg, iid) ? undefined : (def(s, this.reg, iid).replacements ?? []).find((r) => r.instead === 'underToDeckBottom' && r.alsoLose && s.cards[iid].under.length >= (r.count ?? 5));
      if (!rep) continue;
      this.log(`${this.name(iid)} の能力：ゲームに負けるかわりに`, loser);
      this.sendUnderToDeckBottom(iid, rep.count ?? 5);
      return true;
    }
    return false;
  }

  /**
   * 負ける時の置換：バトルゾーンにある「自分がゲームに負ける時、かわりに〜を破壊してもよい」を持つクリーチャーで、表向きのカードを破壊する。
   * 破壊するカードは、そのクリーチャー以外のコストの小さいものから自動で選ぶ（負けないほうが必ず得なので確認しない）
   */
  private avertLoss(loser: PlayerId): boolean {
    const s = this.s;
    const queued = new Set(s.queue.flatMap((t) => (t.kind === 'leave' ? [t.iid] : [])));
    const own = battleAndFields(s, this.reg, loser).filter((x) => !queued.has(x));
    // 「ゲームに負ける時、かわりに自分のマナゾーンにあるカードをN枚、墓地に置いてもよい」
    for (const iid of battleCards(s, this.reg, loser)) {
      if (queued.has(iid) || abilitiesIgnored(s, this.reg, iid)) continue;
      for (const r of def(s, this.reg, iid).replacements ?? []) {
        if (r.event !== 'lose' || r.instead !== 'payCards' || !r.pay) continue;
        const cands = this.payCandidates(loser, r.pay, iid).filter((x) => !graveManaLocked(s, this.reg, x));
        if (cands.length < r.pay.count) continue;
        this.log(`${this.name(iid)} の能力：ゲームに負けるかわりに、カードを${r.pay.count}枚墓地に置く`, loser);
        const paid = cands.slice(0, r.pay.count);
        if (r.pay.to === 'deckBottomShuffled') {
          for (const p of this.shuffled(paid)) this.moveCard(p, 'deck', { toTop: false });
        } else for (const p of paid) this.moveCard(p, r.pay.to === 'graveyard' ? 'graveyard' : 'hand');
        return true;
      }
    }
    for (const iid of battleCards(s, this.reg, loser)) {
      const need = keywords(s, this.reg, iid).avertLoss;
      if (!need || queued.has(iid)) continue;
      // CRY-S-MAX進化：かわりに自分のシールドを墓地に置いてもよい（表向きのカードを残せるので、置けるならこちらを使う）
      const shieldAlt = keywords(s, this.reg, iid).avertLossShield;
      const shields = s.players[loser].zones.shield;
      if (shieldAlt && shields.length >= shieldAlt) {
        this.log(`${this.name(iid)} の能力：ゲームに負けるかわりに、自分のシールドを${shieldAlt}つ墓地に置く`, loser);
        for (let k = 0; k < shieldAlt; k++) this.moveCard(shields[shields.length - 1], 'graveyard');
        return true;
      }
      const others = own.filter((x) => x !== iid).sort((a, b) => def(s, this.reg, a).cost - def(s, this.reg, b).cost);
      const picks = [...others, iid].slice(0, need);
      if (picks.length < need) continue;
      this.log(`${this.name(iid)} の能力：ゲームに負けるかわりに、表向きのカードを${need}枚破壊する`, loser);
      this.insertFront(...picks.map((x): Task => ({ kind: 'leave', iid: x, to: 'graveyard', cause: 'destroy' })));
      return true;
    }
    return false;
  }

  name(iid: string): string {
    const inst = this.s.cards[iid];
    if (!inst) return iid;
    const d = this.reg[inst.cardId];
    if (inst.flipped && d?.forbidden) return d.forbidden.creature.name;
    return d?.name ?? inst.cardId;
  }

  log(text: string, player: PlayerId | null): void {
    this.s.log.push({ turn: this.s.turn, player, text });
  }
}

/** 判断パネルで「効果の使用をやめる」が使える時、その能力の発生源 */
export function cancelableSource(s: GameState): string | null {
  const t = s.queue[0];
  if (!s.pending || s.pending.kind === 'block' || !t || (t.kind !== 'effect' && t.kind !== 'confirmOptional')) return null;
  return t.source;
}
