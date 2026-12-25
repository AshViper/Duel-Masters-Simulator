// ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。
// 常在効果（パワー修正・キーワード付与・コスト増減・召喚制限）はここで計算する。
import type { CardRegistry } from '../cards/registry';
import {
  isCreatureType,
  isNonCreaturePermanent,
  manaCivilizations,
  playFace,
  ZONE_LABEL,
  type AltPlay,
  type Applies,
  type EvolveSpec,
  type CardDefinition, type ForbiddenSide,
  type CardFilter,
  type Civilization,
  type Condition,
  type Keywords,
  type PlayFace,
  type Quantity,
  type StaticAbility,
  type AttackSwap,
  type TargetSpec,
  EffectDef,
} from '../cards/types';
import { other, type AttackTarget, type CardInstance, type GameState, type PlayerId } from './types';

// ───────────────────────── 問い合わせのキャッシュ ─────────────────────────
// 画面の描画では、同じ盤面に対して同じ問い合わせ（パワー・コスト・使えるか・攻撃先）を何度もする。
// 盤面（GameState）はアクションのたびに新しく作られるので、「もう変更しない」と印を付けた状態に限り結果を覚える。
// エンジンの処理中の状態（その場で書き換える）には印がないので、1つの問い合わせを計算している間だけ覚える
//（問い合わせは盤面を書き換えない。中で同じ常在効果・カード定義を何百回も調べるため）。
const sealedStates = new WeakSet<GameState>();
const queryCaches = new WeakMap<GameState, Map<string, unknown>>();

/** この状態はもう書き換えないと宣言し、問い合わせの結果を覚えるようにする（対戦画面・CPU 用） */
export function sealForQueries(state: GameState): void {
  sealedStates.add(state);
}

/** 計算中の問い合わせの控え（印のない状態用）。いちばん外側の問い合わせが終わったら捨てる */
let running: { state: GameState; map: Map<string, unknown> } | null = null;

function cached<T>(state: GameState, name: string, fn: () => T): T {
  let m: Map<string, unknown> | undefined;
  if (sealedStates.has(state)) {
    m = queryCaches.get(state);
    if (!m) queryCaches.set(state, (m = new Map()));
  } else if (running?.state === state) m = running.map;
  else {
    const outer = running;
    running = { state, map: new Map() };
    try {
      return fn();
    } finally {
      running = outer;
    }
  }
  // 循環を避けるために一部を見ない間の結果は、ふつうの結果と分けて覚える
  const key = grantDepth || inStaticPower ? `${grantDepth ? 'g' : ''}${inStaticPower ? 'p' : ''}!${name}` : name;
  const hit = m.get(key);
  if (hit !== undefined || m.has(key)) return hit as T;
  const v = fn();
  m.set(key, v);
  return v;
}

/** バトルゾーンのカードに印刷された、文明を変える常在能力。なければ undefined */
function civStatics(state: GameState, reg: CardRegistry): { st: StaticAbility; owner: PlayerId }[] | undefined {
  let out: { st: StaticAbility; owner: PlayerId }[] | undefined;
  for (const p of state.players)
    for (const b of p.zones.battle) {
      const statics = reg[state.cards[b].cardId]?.statics;
      if (!statics) continue;
      for (const st of statics) if (st.type === 'allColorless' || st.type === 'addCiv') (out ??= []).push({ st, owner: state.cards[b].owner });
    }
  return out;
}

export function def(state: GameState, reg: CardRegistry, iid: string): CardDefinition {
  return cached(state, `def:${iid}`, () => defImpl(state, reg, iid));
}

function defImpl(state: GameState, reg: CardRegistry, iid: string): CardDefinition {
  let found = baseDef(state, reg, iid);
  const zone = state.cards[iid].zone;
  // def は何度も呼ばれるので、文明を変える常在能力を持つカードがある時だけ調べる
  const civs = civStatics(state, reg);
  if (civs?.some((x) => x.st.type === 'allColorless')) {
    const zero: Civilization[] = ['zero'];
    found = { ...found, civilizations: zero, ...(found.twin ? { twin: { ...found.twin, civilizations: zero } } : {}), ...(found.altPlays ? { altPlays: found.altPlays.map((a) => (a.civilizations ? { ...a, civilizations: [] } : a)) } : {}) };
  } else if (zone === 'battle' && isCreatureType(found.type)) {
    for (const { st, owner } of civs ?? []) if (st.type === 'addCiv' && owner === state.cards[iid].owner && !found.civilizations.includes(st.civ) && st.from.some((c) => found.civilizations.includes(c))) found = { ...found, civilizations: [...found.civilizations, st.civ] };
  }
  const civIf = zone === 'deck' ? found.keywords?.deckCivIf : undefined;
  if (civIf && state.players[state.cards[iid].owner].zones.battle.some((b) => baseDef(state, reg, b).name === civIf.name) && !found.civilizations.includes(civIf.civ))
    found = { ...found, civilizations: [...found.civilizations, civIf.civ] };
  if (zone === 'battle' && found.keywords?.alsoName) found = { ...found, extraNames: [found.keywords.alsoName] };
  if (zone === 'battle' && isCreatureType(found.type)) {
    // 与えられた置換能力（セイバーなど）
    const given = state.players[state.cards[iid].owner].zones.battle.flatMap((b) => (baseDef(state, reg, b).statics ?? []).flatMap((st) => (st.type === 'grantReplacement' && (!st.excludeSelf || b !== iid) && (st.civilization ? found.civilizations.includes(st.civilization) : found.races.some((r) => r.includes(st.race))) ? [st.replacement] : [])));
    if (given.length) found = { ...found, replacements: [...(found.replacements ?? []), ...given] };
    for (const g of turnGrants(state, reg, iid)) {
      found = { ...found, abilities: [...(found.abilities ?? []), ...(g.abilities ?? [])], replacements: [...(found.replacements ?? []), ...(g.replacements ?? [])], races: g.addRace && !found.races.includes(g.addRace) ? [...found.races, g.addRace] : found.races };
    }
  }
  // 墓地のクリーチャーも進化元にできる
  if (zone === 'hand' && found.type === 'evolution' && state.players[state.cards[iid].owner].zones.battle.some((b) => (baseDef(state, reg, b).statics ?? []).some((st) => st.type === 'evolveBaseFromGrave' && found.races.some((r) => r.includes(st.race))))) {
    const spec = found.evolveSpec ?? (found.evolvesFrom ? { zones: ['battle' as const], count: 1, filter: { ...found.evolvesFrom, cardType: 'creature' as const } } : undefined);
    if (spec && !spec.zones.includes('graveyard')) found = { ...found, evolveSpec: { ...spec, zones: [...spec.zones, 'graveyard'] } };
  }
  if (found.keywords?.allCivsInBattleAndGrave && (zone === 'battle' || zone === 'graveyard')) return { ...found, civilizations: ALL_CIVS };
  if (zone === 'battle' && state.players[state.cards[iid].owner].zones.battle.some((b) => (baseDef(state, reg, b).statics ?? []).some((st) => st.type === 'ownAllCivs'))) found = { ...found, civilizations: ALL_CIVS };
  if ((zone === 'battle' || zone === 'mana') && state.turnStatics?.some((t) => t.static.type === 'ownAllCivs' && t.controller === state.cards[iid].owner)) found = { ...found, civilizations: ALL_CIVS };
  if (found.keywords?.allCivsInBattle && zone === 'battle') return { ...found, civilizations: ALL_CIVS };
  if ((zone === 'battle' || zone === 'deck') && state.players[state.cards[iid].owner].zones.battle.some((b) => reg[state.cards[b].cardId]?.statics?.some((st) => st.type === 'allCivsBattleDeck'))) found = { ...found, civilizations: ALL_CIVS };
  if (found.races.includes('サバイバー') && isCreatureType(found.type)) {
    const granter = state.players[state.cards[iid].owner].zones.battle.map((b) => baseDef(state, reg, b)).find((d) => d.keywords?.superSurvivor);
    // oS能力＝サバイバーの能力。手札などでも意味があるのは、出し方とシールドゾーンから召喚する能力
    const add = granter?.survivor;
    if (add) return { ...found, altPlays: [...(found.altPlays ?? []), ...(add.altPlays ?? []).filter((a) => !found.altPlays?.some((b) => b.name === a.name))], galaxyReturn: found.galaxyReturn || add.galaxyReturn };
  }
  if (zone !== 'battle' && isCreatureType(found.type)) {
    for (const b of state.players[state.cards[iid].owner].zones.battle)
      for (const st of reg[state.cards[b].cardId]?.statics ?? []) if (st.type === 'addRace' && st.allZones && !(st.notHidden && (zone === 'hand' || zone === 'shield')) && !found.races.includes(st.race)) found = { ...found, races: [...found.races, st.race] };
  }
  // 「自分の〜のクリーチャーはすべて、種族に〜を追加する」（def を呼び直さないように baseDef で見る）
  // 「バトルゾーンと墓地にある」種族の追加は、墓地のカードにも働く
  if (zone === 'graveyard') {
    const inGrave = state.players[state.cards[iid].owner].zones.battle.flatMap((b) => (baseDef(state, reg, b).statics ?? []).flatMap((st) => (st.type === 'addRace' && st.alsoGrave && (!st.ofRace || found.races.includes(st.ofRace)) ? [st.race] : [])));
    if (inGrave.length) return { ...found, races: [...found.races, ...inGrave] };
  }
  if (zone === 'battle' && isCreatureType(found.type)) {
    const added = state.players.flatMap((p) => p.zones.battle).flatMap((b) => (baseDef(state, reg, b).statics ?? []).flatMap((st) => (st.type === 'addRace' && (!st.onlySelf || b === iid) && (st.condition?.type !== 'crossed' || gearsOn(state, reg, b).length > 0) && (!st.ifCount || raceCount(state, reg, b, st.ifCount) >= st.ifCount.min) && (st.foeShieldsMax === undefined || state.players[other(state.cards[b].owner)].zones.shield.length <= st.foeShieldsMax) && (!st.ifOwn || ownHas(state, reg, state.cards[b].owner, st.ifOwn)) && (!st.equipped || state.cards[b].equippedTo === iid) && (st.both || state.cards[b].owner === state.cards[iid].owner) && (st.maxCost === undefined || found.cost <= st.maxCost) && (!st.civilization || found.civilizations.includes(st.civilization)) && (!st.ofRace || found.races.includes(st.ofRace)) && found.cost >= (st.minCost ?? 0) ? [st.race] : [])));
    added.push(...(state.cards[iid].racesTurn ?? []));
    const civs = state.cards[iid].civsTurn?.filter((c) => !found.civilizations.includes(c));
    if (civs?.length) found = { ...found, civilizations: [...found.civilizations.filter((c) => c !== 'zero'), ...civs] };
    if (added.length) return { ...found, races: [...found.races, ...added] };
  }
  return found;
}

/** 種族の追加の条件に合うカードの数（def を呼び直さないように baseDef で見る） */
const raceCount = (state: GameState, reg: CardRegistry, source: string, f: { zone: 'battle' | 'graveyard'; civilization: CardDefinition['civilizations'][number]; minPower?: number; others?: boolean }): number =>
  state.players[state.cards[source].owner].zones[f.zone].filter((x) => {
    const d = baseDef(state, reg, x);
    return isCreatureType(d.type) && d.civilizations.includes(f.civilization) && (d.power ?? 0) >= (f.minPower ?? 0) && !(f.others && x === source);
  }).length;

function ownHas(state: GameState, reg: CardRegistry, owner: PlayerId, f: { civilization?: CardDefinition['civilizations'][number]; typeLabelIncludes?: string }): boolean {
  return state.players[owner].zones.battle.some((b) => {
    const d = baseDef(state, reg, b);
    return (!f.civilization || (isCreatureType(d.type) && d.civilizations.includes(f.civilization))) && (!f.typeLabelIncludes || !!d.typeLabel?.includes(f.typeLabelIncludes));
  });
}

let grantDepth = 0;
/** このターンの間に与えられた能力（turnGrant）。条件を調べる時に def を呼び直すので、その間は与えられる前の姿で見る */
function turnGrants(state: GameState, reg: CardRegistry, iid: string): Extract<StaticAbility, { type: 'turnGrant' }>[] {
  if (grantDepth || !state.turnStatics.some((t) => t.static.type === 'turnGrant')) return [];
  grantDepth++;
  try {
    return activeStatics(state, reg).flatMap((a) => (a.static.type === 'turnGrant' && (a.static.iids ? a.static.iids.includes(iid) : appliesToCreature(state, reg, a, a.static.appliesTo, iid)) ? [a.static] : []));
  } finally {
    grantDepth--;
  }
}

function baseDef(state: GameState, reg: CardRegistry, iid: string): CardDefinition {
  return cached(state, `base:${iid}`, () => baseDefImpl(state, reg, iid));
}

function baseDefImpl(state: GameState, reg: CardRegistry, iid: string): CardDefinition {
  const inst = state.cards[iid];
  const d = inst && reg[inst.cardId];
  if (!d) throw new Error(`unknown card ${iid}`);
  if (inst.flipped && d.forbidden) return forbiddenDef(d);
  if (inst.king && d.kingForm) return kingDef(d);
  if (inst.zone === 'battle' && d.keywords?.shieldCopy) return shieldCopyDef(d, inst.copyOf ? reg[inst.copyOf] : undefined);
  if (inst.zone === 'battle' && inst.becomes && reg[inst.becomes.cardId]) return reg[inst.becomes.cardId];
  const front = inst.zone === 'battle' && inst.front ? d.psychic?.fronts?.[inst.front - 1] : undefined;
  let base = inst.flipped && d.psychic ? psychicBackDef(d, inst.third) : front ? psychicFaceDef(d, front) : inst.hyper && d.hyperForm ? hyperDef(d) : d;
  // タマシード/クリーチャー：条件を満たさなければ、バトルゾーンではタマシードとして扱う
  if (inst.zone === 'battle' && base.creatureIf && !creatureIfMet(state, reg, inst.owner, base.creatureIf)) base = asTamaseed(base);
  if (inst.zone === 'battle' && base.type === 'tamaseed' && state.players[inst.owner].tamaseedCreatureTurn === state.turn) base = { ...base, type: 'creature', power: 8000, keywords: { ...base.keywords, breaker: 2 } };
  // 借りている能力（《MAX-Gジョラゴン》）
  if (inst.zone === 'battle' && inst.borrowed?.length) base = withSouls(base, inst.borrowed.map((b) => reg[b.cardId]).filter((x): x is CardDefinition => !!x).map(asSoul));
  // 超魂X：下にあるカードの能力も持つ
  if (inst.zone === 'battle' && inst.under.length) {
    const souls = inst.under.map((u) => state.cards[u] && reg[state.cards[u].cardId]).filter((u): u is CardDefinition => !!u?.soul);
    if (souls.length) return withSurvivors(state, reg, iid, withSouls(base, souls));
  }
  if (inst.zone === 'battle' && inst.godLinks?.length) return withSurvivors(state, reg, iid, withGodLinks(base, inst.godLinks.map((x) => state.cards[x] && reg[state.cards[x].cardId]).filter((x): x is CardDefinition => !!x)));
  return inst.zone === 'battle' ? withSurvivors(state, reg, iid, base) : base;
}

/**
 * 「自分の自然のクリーチャーまたは自然のタマシードが合計4つ以上」：バトルゾーンのカードを元のカード定義で数える
 * （def を通すと、数える中にこのカード自身があって循環するため。このカードはクリーチャーでもタマシードでも数に入る）
 */
function creatureIfMet(state: GameState, reg: CardRegistry, owner: PlayerId, c: NonNullable<CardDefinition['creatureIf']>): boolean {
  if ('graveyard' in c) return state.players[owner].zones.graveyard.length >= c.graveyard;
  let count = 0;
  for (const x of state.players[owner].zones.battle) {
    const xd = reg[state.cards[x]?.cardId];
    if (xd && xd.civilizations.includes(c.civilization) && (isCreatureType(xd.type) || xd.type === 'tamaseed')) count++;
  }
  return count >= c.min;
}

const tamaseedCache = new WeakMap<CardDefinition, CardDefinition>();
/** タマシード/クリーチャーを、クリーチャーとして扱わない時の定義 */
function asTamaseed(d: CardDefinition): CardDefinition {
  let t = tamaseedCache.get(d);
  if (!t) tamaseedCache.set(d, (t = { ...d, type: 'tamaseed' }));
  return t;
}

const godCache = new WeakMap<CardDefinition, Map<string, CardDefinition>>();
/** G・リンクしたゴッド：パワーを足し、能力・種族・文明をすべて持つ1体のクリーチャー */
function withGodLinks(d: CardDefinition, gods: CardDefinition[]): CardDefinition {
  const key = gods.map((x) => x.id).join('|');
  let m = godCache.get(d);
  if (!m) godCache.set(d, (m = new Map()));
  let out = m.get(key);
  if (!out) {
    out = { ...d, name: [d, ...gods].map((x) => x.name).join('＋'), power: [d, ...gods].reduce((a, x) => a + (x.power ?? 0), 0) };
    for (const x of gods) {
      out.keywords = mergeKeywords(out.keywords ?? {}, x.keywords);
      out.abilities = [...(out.abilities ?? []), ...(x.abilities ?? [])];
      out.statics = [...(out.statics ?? []), ...(x.statics ?? [])];
      out.replacements = [...(out.replacements ?? []), ...(x.replacements ?? [])];
      out.races = [...new Set([...out.races, ...x.races])];
      out.civilizations = [...new Set([...out.civilizations, ...x.civilizations])];
    }
    m.set(key, out);
  }
  return out;
}

/** G・リンクの種類（このカードと、リンクしているゴッドのもの） */
export function godLinkKinds(state: GameState, reg: CardRegistry, iid: string): Array<NonNullable<Keywords['gLink']>> {
  const inst = state.cards[iid];
  return [iid, ...(inst?.godLinks ?? [])].map((x) => reg[state.cards[x]?.cardId]?.keywords?.gLink).filter((k) => k !== undefined);
}

const kingCache = new WeakMap<CardDefinition, CardDefinition>();
/** セルが合体した後のカード定義。ディメンジョン・セルは合体した姿の画像を持つ */
export function kingDef(d: CardDefinition): CardDefinition {
  let f = kingCache.get(d);
  if (!f) {
    f = { id: d.id, imageUrl: d.imageUrl, ...(d.type === 'cell' && d.imageRef ? { imageRef: `${d.imageRef}:b` } : {}), set: d.set, rarity: d.rarity, support: d.support, ...d.kingForm!, type: 'creature' };
    kingCache.set(d, f);
  }
  return f;
}

const psychicCache = new WeakMap<NonNullable<CardDefinition['psychic']>['back'], CardDefinition>();
/** サイキック・クリーチャーの裏面（覚醒・覚醒リンクした後）のカード定義 */
export function psychicBackDef(d: CardDefinition, third?: boolean): CardDefinition {
  return psychicFaceDef(d, (third && d.psychic!.third) || d.psychic!.back);
}
function psychicFaceDef(d: CardDefinition, c: ForbiddenSide['creature']): CardDefinition {
  let f = psychicCache.get(c);
  if (!f) {
    f = { id: d.id, imageUrl: d.imageUrl, imageRef: d.imageRef ? `${d.imageRef}:${c === d.psychic!.third ? 'c' : 'b'}` : undefined, set: d.set, rarity: d.rarity, ...c, power: c.power ?? 0, type: /クロスギア|フィールド|フォートレス/.test(c.typeLabel ?? '') ? 'field' : 'creature', support: d.support, psychic: d.psychic };
    psychicCache.set(c, f);
  }
  return f;
}

const borrowCache = new WeakMap<CardDefinition, CardDefinition>();
function asSoul(d: CardDefinition): CardDefinition {
  let out = borrowCache.get(d);
  if (!out) borrowCache.set(d, (out = { ...d, id: `borrow:${d.id}`, soul: { keywords: d.keywords ?? {}, abilities: d.abilities ?? [], statics: d.statics ?? [], replacements: d.replacements ?? [] } }));
  return out;
}

const soulCache = new WeakMap<CardDefinition, Map<string, CardDefinition>>();
/** 超魂X の能力を加えたカード定義 */
function withSouls(d: CardDefinition, souls: CardDefinition[]): CardDefinition {
  const key = souls.map((x) => x.id).join('|');
  let m = soulCache.get(d);
  if (!m) soulCache.set(d, (m = new Map()));
  let out = m.get(key);
  if (!out) {
    out = { ...d };
    for (const x of souls) {
      const so = x.soul!;
      out.keywords = mergeKeywords(out.keywords ?? {}, so.keywords);
      out.abilities = [...(out.abilities ?? []), ...(so.abilities ?? [])];
      out.statics = [...(out.statics ?? []), ...(so.statics ?? [])];
      out.replacements = [...(out.replacements ?? []), ...(so.replacements ?? [])];
    }
    m.set(key, out);
  }
  return out;
}

/** サバイバー：自分の他のサバイバーの {S} 能力も持つ */
function withSurvivors(state: GameState, reg: CardRegistry, iid: string, d: CardDefinition): CardDefinition {
  const inst = state.cards[iid];
  // 「種族にサバイバーを追加する」で加わったサバイバーも受け取る
  const added = () => inst.zone === 'battle' && state.players[inst.owner].zones.battle.some((b) => (reg[state.cards[b].cardId]?.statics ?? []).some((st) => st.type === 'addRace' && st.race === 'サバイバー' && (!st.civilization || d.civilizations.includes(st.civilization))));
  if (!d.races.some((r) => r.includes('サバイバー')) && !added()) return d;
  const givers: CardDefinition[] = [];
  for (const o of state.players[inst.owner].zones.battle) {
    if (o === iid || state.cards[o].seals?.length) continue;
    const od = reg[state.cards[o].cardId];
    if (od?.survivor && od.races.some((r) => r.includes('サバイバー'))) givers.push({ ...od, id: `S:${od.id}`, soul: od.survivor });
  }
  return givers.length ? withSouls(d, givers) : d;
}

const forbiddenCache = new WeakMap<CardDefinition, CardDefinition>();
/** 禁断解放した後のカード定義（禁断クリーチャー側） */
export function forbiddenDef(d: CardDefinition): CardDefinition {
  let f = forbiddenCache.get(d);
  if (!f) {
    const c = d.forbidden!.creature;
    f = {
      id: d.id,
      imageUrl: d.imageUrl,
      // 裏側の画像（公式から保存したものは「…:b」に入っている。なければ文字で表示する）
      imageRef: d.imageRef ? `${d.imageRef}:b` : undefined,
      set: d.set,
      rarity: d.rarity,
      ...c,
      type: 'creature',
      support: d.support,
    };
    forbiddenCache.set(d, f);
  }
  return f;
}

/** 裏面のあるカード（禁断の鼓動・最終禁断フィールド・サイキック・ドラグハート）の裏面と、ディメンジョン・セルが合体した姿。なければ undefined */
export function backFace(card: CardDefinition): CardDefinition | undefined {
  if (card.forbidden) return forbiddenDef(card);
  if (card.psychic) return psychicBackDef(card);
  if (card.type === 'cell' && card.kingForm) return kingDef(card);
  return undefined;
}

/** その名前の面（表・裏）を、カードの一覧から集める。裏面は表のカードの中にあるので、一覧の名前だけでは見つからない */
export function facesNamed(name: string, cards: CardDefinition[]): CardDefinition[] {
  return cards.flatMap(facesOf).filter((f) => f.name === name);
}

/** 表から順に並べたカードのすべての面 */
export function facesOf(card: CardDefinition): CardDefinition[] {
  return [card, backFace(card), card.psychic?.third ? psychicBackDef(card, true) : undefined].filter((f): f is CardDefinition => !!f);
}

/**
 * 両プレイヤーが無視するバトルゾーンのカード：封印されているクリーチャーと、裏返る前の禁断の鼓動。
 * クリーチャーとして数えず、攻撃・ブロック・選択・能力の対象にならない。
 */
export function isIgnored(state: GameState, reg: CardRegistry, iid: string): boolean {
  const inst = state.cards[iid];
  if (!inst || inst.zone !== 'battle') return false;
  // 無視されるのは封印された「クリーチャー」だけ（禁断フィールドは封印があっても働く）
  // 自分の封印を見る能力を持つカード（覇王の頭蓋）は、封印があっても働く（無視すると封印が減らない）
  if (inst.seals?.length && reg[inst.cardId]?.type !== 'field' && !reg[inst.cardId]?.statics?.some((x) => x.condition?.type === 'selfSealed')) return true;
  return !!reg[inst.cardId]?.forbidden && !inst.flipped;
}

/** バトルゾーンのカードのうち、無視されないもの（ふつうのクリーチャー） */
export function battleCards(state: GameState, reg: CardRegistry, player: PlayerId): string[] {
  // フィールド（D2フィールドなど）・タマシードはバトルゾーンにあってもクリーチャーではない
  return state.players[player].zones.battle.filter((iid) => !isIgnored(state, reg, iid) && !isNonCreaturePermanent(def(state, reg, iid).type));
}

/** バトルゾーンの、無視されないクリーチャーとフィールド（常在効果・置換効果の発生源） */
export function battleAndFields(state: GameState, reg: CardRegistry, player: PlayerId): string[] {
  return state.players[player].zones.battle.filter((iid) => !isIgnored(state, reg, iid));
}

/** 自分のシールドゾーンに表向きである城（G城）：常在・置換・誘発の発生源になる */
export function castleShields(state: GameState, reg: CardRegistry, player: PlayerId): string[] {
  // 表向きで置かれた裁きの紋章の能力もシールドゾーンで働く
  // 要塞化した城は、シールドの束に重ねて表向きで置かれている
  return state.players[player].zones.shield.flatMap((sh) => [sh, ...state.cards[sh].under]).filter((iid) => state.cards[iid].faceUp && (isCastleDef(reg[state.cards[iid].cardId]) || reg[state.cards[iid].cardId]?.abilities?.some((a) => a.inShield) || reg[state.cards[iid].cardId]?.races.includes('裁きの紋章')));
}

/** 城が付いた（要塞化された）シールドか */
export function isFortified(state: GameState, reg: CardRegistry, shield: string): boolean {
  return state.cards[shield].under.some((u) => state.cards[u].faceUp && isCastleDef(reg[state.cards[u].cardId]));
}

export function isCastleDef(d: CardDefinition | undefined): boolean {
  return !!d?.typeLabel?.includes('城');
}

/** 手札以外から召喚できるか（「このクリーチャーを自分の墓地から召喚してもよい」） */
export function canSummonFromZone(state: GameState, reg: CardRegistry, player: PlayerId, iid: string): boolean {
  const inst = state.cards[iid];
  if (!inst || inst.owner !== player || inst.zone === 'hand') return false;
  const sf = def(state, reg, iid).summonFrom;
  if (sf && (sf.zones as string[]).includes(inst.zone) && (!sf.condition || evalCondition(state, reg, player, sf.condition, true, iid))) return true;
  return zoneSummonSource(state, reg, player, iid) !== null;
}

/** 「自分のターンに一度、魔導具クリーチャーを1体、自分の墓地から召喚してもよい」：召喚を許している常在効果の発生源 */
/** マナチャージできるカードか（手札。「マナチャージを墓地から行ってもよい」があれば墓地も） */
export function canChargeCard(state: GameState, reg: CardRegistry, player: PlayerId, iid: string): boolean {
  const inst = state.cards[iid];
  if (!inst || inst.owner !== player) return false;
  if (inst.zone === 'hand') return !activeStatics(state, reg).some((a) => a.static.type === 'noHandToMana' && (a.controller === player) === (a.static.who === 'self'));
  return inst.zone === 'graveyard' && !graveManaLocked(state, reg, iid) && activeStatics(state, reg).some((a) => a.static.type === 'chargeFromGrave' && a.controller === player);
}

/** 「カードは相手の墓地またはマナゾーンを離れない」が、このカードに効いているか */
export function graveManaLocked(state: GameState, reg: CardRegistry, iid: string): boolean {
  const inst = state.cards[iid];
  if (!inst || (inst.zone !== 'graveyard' && inst.zone !== 'mana')) return false;
  return activeStatics(state, reg).some((a) => (a.static.type === 'graveManaLocked' || (a.static.type === 'manaLocked' && inst.zone === 'mana')) && a.controller !== inst.owner);
}

export function zoneSummonSource(state: GameState, reg: CardRegistry, player: PlayerId, iid: string): string | null {
  const inst = state.cards[iid];
  if (!inst || inst.owner !== player || graveManaLocked(state, reg, iid)) return null;
  // 《大罪十二宮》：クリーチャーでないオーラも、選ばれたものは墓地から使える
  const usable = isCreatureType(def(state, reg, iid).type) || isAura(def(state, reg, iid));
  for (const a of activeStatics(state, reg)) {
    const st = a.static;
    if (st.type !== 'summonFromZone' || a.controller !== player || st.zone !== inst.zone) continue;
    // 山札からは、上から1枚目だけ
    if (st.zone === 'deck' && state.players[player].zones.deck.at(-1) !== iid) continue;
    // 選んだカードだけ（《冒険妖精ポレキチ》）
    if (st.chosenOnly && !st.iids?.includes(iid)) continue;
    if (!st.anyCard && (!usable || (!isCreatureType(def(state, reg, iid).type) && !st.chosenOnly))) continue;
    if (st.oncePerTurn && (state.activePlayer !== player || state.usedThisTurn?.includes(`sfz:${a.source}`))) continue;
    if (matchFilter(state, reg, iid, st.filter)) return a.source;
  }
  return null;
}

/** コピー先があればそのクリーチャーに自分の3つの能力を足し、なければ能力を持たない */
function shieldCopyDef(own: CardDefinition, copy: CardDefinition | undefined): CardDefinition {
  const { shieldCopy, ...extra } = own.keywords ?? {};
  if (!copy) return { ...own, keywords: {}, abilities: [], statics: [], replacements: [] };
  return { ...copy, keywords: { ...(copy.keywords ?? {}), ...extra }, abilities: [...(copy.abilities ?? []), ...(own.abilities ?? [])] };
}

const hyperCache = new WeakMap<CardDefinition, CardDefinition>();
/** ハイパーモードのカード定義（元の能力＋ハイパーモードで加わる能力） */
function hyperDef(d: CardDefinition): CardDefinition {
  let h = hyperCache.get(d);
  if (!h) {
    const f = d.hyperForm!;
    h = {
      ...d,
      keywords: { ...(d.keywords ?? {}), ...(f.keywords ?? {}) },
      abilities: [...(d.abilities ?? []), ...(f.abilities ?? [])],
      statics: [...(d.statics ?? []), ...(f.statics ?? [])],
      replacements: [...(d.replacements ?? []), ...(f.replacements ?? [])],
    };
    hyperCache.set(d, h);
  }
  return h;
}

/** ハイパー化のためにタップできるクリーチャー。ハイパー化できなければ null */
export function hyperizeCandidates(state: GameState, reg: CardRegistry, player: PlayerId, iid: string): string[] | null {
  const inst = state.cards[iid];
  if (!inst || inst.owner !== player || inst.zone !== 'battle' || inst.hyper) return null;
  if (state.activePlayer !== player || (state.phase !== 'main' && state.phase !== 'charge') || state.pending) return null;
  const h = reg[inst.cardId]?.hyper;
  if (!h) return null;
  const cands = battleCards(state, reg, player).filter((b) => !state.cards[b].tapped && !(h.excludeSelf && b === iid) && matchFilter(state, reg, b, h.filter, iid));
  return cands.length >= h.count ? cands : null;
}

// ───────────────────────── 絞り込み ─────────────────────────

/** カード（バトルゾーン以外も可）が条件に合うか。noPower なら現在パワーではなく元のパワーで判定（常在効果の循環防止） */
/** 光・水・闇・火・自然（無色は含まない） */
const ALL_CIVS: Civilization[] = ['light', 'water', 'darkness', 'fire', 'nature'];

/** 「自分のマナゾーンにあるカードは、すべての文明を持つ」がそのプレイヤーに効いているか（循環を避けるため、バトルゾーンのカードの元の能力を直接見る） */
/** manaIid：そのマナのカードだけに効くもの（which つき）も見る */
export function manaHasAllCivs(state: GameState, reg: CardRegistry, player: PlayerId, forIid?: string, manaIid?: string): boolean {
  // filter つき：そのカードを支払う時だけ（「自分の生徒会組カードを実行する時」）
  // 「マナゾーンにあるこのカードをすべての文明を持つかのようにタップしてもよい」：そのカード自身の能力
  if (manaIid && forIid && def(state, reg, manaIid).statics?.some((x) => x.type === 'manaAllCivs' && !x.only && x.inMana && (!x.filter || matchFilter(state, reg, forIid, x.filter, manaIid, true)))) return true;
  return state.players[player].zones.battle.some(
    (b) =>
      !!reg[state.cards[b].cardId]?.statics?.some(
        (x) => x.type === 'manaAllCivs' && !x.only && !x.inMana && (!x.zone || (!!forIid && state.cards[forIid]?.zone === x.zone)) && (!x.filter || (!!forIid && matchFilter(state, reg, forIid, x.filter, b, true))) && (!x.which || (!!manaIid && matchFilter(state, reg, manaIid, x.which, b, true))) && (!x.condition || evalCondition(state, reg, player, x.condition, true, b)),
      ),
  );
}

/** コストの支払いに使えるカード（マナゾーンのカードと、「マナゾーンにあるかのようにタップしてもよい」クリーチャー）の文明 */
function payCivs(state: GameState, reg: CardRegistry, m: string, allCivs: boolean): Civilization[] {
  if (allCivs || (state.cards[m].zone === 'battle' && keywords(state, reg, m).tapAsMana) || manaHasAllCivs(state, reg, state.cards[m].owner, undefined, m)) return ALL_CIVS;
  // 裏向きのマナ（水晶チャージャー）は文明を持たない
  if (state.cards[m].faceUp === false) return [];
  // 「マナゾーンにある自然のカードは、光または火のカードでもある」
  const added = state.players[state.cards[m].owner].zones.battle.flatMap((b) => (reg[state.cards[b].cardId]?.statics ?? []).flatMap((x) => (x.type === 'manaAllCivs' && x.only && (!x.which || matchFilter(state, reg, m, x.which, b)) ? x.only : [])));
  const own = manaCivilizations(def(state, reg, m));
  return added.length ? [...new Set([...own, ...added])] : own;
}

/** 種族の条件。「マジック＋アビス・メクレイド」の「+」はどれか1つを含めばよい（保存済みカードの解析結果もこの形） */
function hasRace(d: CardDefinition, race: string): boolean {
  return race.split('+').some((x) => (x === 'GR' ? /GR/.test(d.typeLabel ?? '') : d.races.some((r) => r.includes(x))));
}

export function matchFilter(state: GameState, reg: CardRegistry, iid: string, f: CardFilter | undefined, source?: string, noPower: boolean | 'static' = false): boolean {
  if (!f) return true;
  const d = def(state, reg, iid);
  if (matchFilterImpl(state, reg, iid, f, source, noPower, d)) return true;
  // ツインパクト：バトルゾーン以外では、クリーチャー側と呪文側のどちらかが合えば合う
  if (!d.twin || state.cards[iid].zone === 'battle' || (f as { twinMainOnly?: boolean }).twinMainOnly) return false;
  return matchTwinSpellSide(state, reg, iid, f, source, noPower);
}

/** ツインパクトの呪文側が条件に合うか（条件なしなら合う） */
export function matchTwinSpellSide(state: GameState, reg: CardRegistry, iid: string, f: CardFilter | undefined, source?: string, noPower: boolean | 'static' = false): boolean {
  const d = def(state, reg, iid);
  const t = d.twin;
  if (!t) return false;
  if (!f) return true;
  const spellSide: CardDefinition = { ...d, name: t.name, cost: t.cost, civilizations: t.civilizations, type: 'spell', races: [], power: undefined, keywords: t.keywords, abilities: t.abilities, typeLabel: undefined };
  return matchFilterImpl(state, reg, iid, f, source, noPower, spellSide);
}

function matchFilterImpl(state: GameState, reg: CardRegistry, iid: string, f: CardFilter, source: string | undefined, noPower: boolean | 'static', d: CardDefinition): boolean {
  if (f.altPlayName && !d.altPlays?.some((a) => a.name.includes(f.altPlayName!))) return false;
  if (f.nameInBattle && !state.players.some((p) => p.zones.battle.some((b) => b !== iid && reg[state.cards[b].cardId]?.name === d.name))) return false;
  if (f.untappedAtStart && !state.untappedAtStart?.includes(iid)) return false;
  if (f.soul && !/・ソウル】|同じソウルを(?:ひとつ|1つ)でも持つ/.test(d.text ?? '')) return false;
  if (f.enteredByAlt && state.cards[iid]?.enteredByAlt !== f.enteredByAlt) return false;
  if (f.untappedThisTurn && !state.untappedThisTurn?.includes(iid)) return false;
  const inst = state.cards[iid];
  if (f.excludeSelf && iid === source) return false;
  if (f.crossedOnSource && !(source && state.cards[iid].equippedTo === source)) return false;
  if (f.godLinked && !state.cards[iid].godLinks?.length) return false;
  if (f.civOfChosen && !d.civilizations.some((c) => state.lastChosen?.some((x) => def(state, reg, x).civilizations.includes(c)))) return false;
  if (f.sharesCivSource && !(source && def(state, reg, source).civilizations.some((c) => c !== 'zero' && d.civilizations.includes(c)))) return false;
  if (f.sharesCivSourceSide && !(source && state.players[state.cards[source].owner].zones.battle.some((b) => b !== source && def(state, reg, b).civilizations.some((c) => c !== 'zero' && d.civilizations.includes(c))))) return false;
  if (f.raceOfSource && !(source && d.races.some((r) => def(state, reg, source).races.includes(r)))) return false;
  if (f.exShieldOnly && !inst.exShield) return false;
  if (f.highestCostInZone && d.cost < Math.max(...state.players[inst.owner].zones[inst.zone].map((x) => def(state, reg, x).cost))) return false;
  if (f.lowestCost && d.cost > Math.min(...(inst.zone === 'battle' ? battleCards(state, reg, inst.owner) : state.players[inst.owner].zones[inst.zone].filter((x) => isCreatureType(def(state, reg, x).type))).map((x) => def(state, reg, x).cost))) return false;
  if (f.highestCost && d.cost < Math.max(...state.players[inst.owner].zones[inst.zone as 'hand'].map((x) => def(state, reg, x).cost))) return false;
  if (f.costInChosen && !(state.lastChosen ?? []).some((x) => def(state, reg, x).cost === d.cost)) return false;
  if (f.openCard && !(inst.zone === 'battle' || (inst.zone === 'shield' && inst.faceUp) || (inst.zone === 'mana' && inst.faceUp !== false))) return false;
  if (f.costParity !== undefined && d.cost % 2 !== f.costParity) return false;
  if (f.uniqueCostInBattle && state.players[inst.owner].zones.battle.some((x) => x !== iid && isCreatureType(def(state, reg, x).type) && def(state, reg, x).cost === d.cost)) return false;
  if (f.not && matchFilter(state, reg, iid, f.not, source, noPower)) return false;
  if (f.anyOf && !f.anyOf.some((x) => matchFilter(state, reg, iid, x, source, noPower))) return false;
  if (f.selfOnly && iid !== source) return false;
  if (f.noFaceUpShield && [iid, ...inst.under].some((x) => state.cards[x]?.faceUp)) return false;
  if (f.faceDown && inst.faceUp !== false) return false;
  if (f.raceEquals && !d.races.includes(f.raceEquals)) return false;
  if (f.raceIsChosen && !d.races.includes((source && state.cards[source]?.chosenRace) || '')) return false;
  if (f.nameIsChosen && d.name !== (source ? state.cards[source]?.chosenName : undefined)) return false;
  if (f.copyShield && (!source || state.cards[source]?.copyShield !== iid)) return false;
  // 表向きのカード：バトルゾーンのカードと、表向きにしたシールドなど
  if (f.faceUp && !(inst.zone === 'battle' || inst.faceUp === true)) return false;
  if (f.enteredThisTurn && !(inst.zone === 'battle' && inst.enteredTurn === state.turn)) return false;
  if (f.attackedThisTurn && inst.attackedTurn !== state.turn) return false;
  if (f.blocking && state.combat?.blocker !== iid) return false;
  if (f.hasOnSummonAbility && !(d.abilities ?? []).some((a) => a.when === 'onSummon')) return false;
  if (f.typeLabelIncludes && !(d.typeLabel ?? '').includes(f.typeLabelIncludes)) return false;
  if (f.ltHostAuraCost) {
    const host = source ? state.cards[source]?.equippedTo : undefined;
    const total = Object.values(state.cards).filter((x) => x.zone === 'battle' && x.equippedTo === host && isAura(reg[x.cardId])).reduce((a, x) => a + def(state, reg, x.iid).cost, 0);
    if (!host || d.cost >= total) return false;
  }
  if (f.atMostHostPower) {
    const host = source ? state.cards[source]?.equippedTo : undefined;
    if (!host || power(state, reg, iid) > power(state, reg, host)) return false;
  }
  if (f.attachedToSource && (!source || state.cards[iid]?.equippedTo !== source || !isAura(reg[state.cards[iid].cardId]))) return false;
  if (f.minAuras !== undefined && Object.values(state.cards).filter((x) => x.zone === 'battle' && x.equippedTo === iid && isAura(reg[x.cardId])).length < f.minAuras) return false;
  if (f.typeLabelExcludes && (d.typeLabel ?? '').includes(f.typeLabelExcludes)) return false;
  if (f.crossed && !gearsOn(state, reg, iid).length) return false;
  // 「これをクロスしたクリーチャーと同じ種族の」：発生源のクロスギアをクロスしたクリーチャーと比べる
  if (f.sameRaceAsEquipped) {
    const host = source ? state.cards[source]?.equippedTo : undefined;
    if (!host || !state.cards[host] || state.cards[host].zone !== 'battle') return false;
    const races = def(state, reg, host).races;
    if (!d.races.some((r) => races.includes(r))) return false;
  }
  // 「自分のマナゾーンにあるカードの枚数以下のコストを持つ」：発生源の持ち主から数える
  if (f.maxCostCount) {
    const owner = source && state.cards[source] ? state.cards[source].owner : inst.owner;
    if (d.cost > countQuantity(state, reg, owner, f.maxCostCount, true, source) - (f.maxCostStrict ? 1 : 0)) return false;
  }
  if (f.costBelowCount) {
    const owner = source && state.cards[source] ? state.cards[source].owner : inst.owner;
    if (d.cost >= countQuantity(state, reg, owner, f.costBelowCount, true, source)) return false;
  }
  if (f.wasUnderSource && !(source && state.cards[source]?.formerUnder?.includes(iid))) return false;
  if (f.hasAbilityWhen && !(d.abilities ?? []).some((a) => a.when === f.hasAbilityWhen)) return false;
  // 誘発の原因と比べる条件が、誘発の時に置き換えられていない：何にも合わない
  if (f.subjectRel || f.sameRaceAsSubject) return false;
  if (f.destroyedThisTurn && inst.destroyedTurn !== state.turn) return false;
  if (f.notIids?.includes(iid)) return false;
  if (f.putToGraveThisTurn && (inst.zone !== 'graveyard' || inst.graveTurn !== state.turn)) return false;
  if (f.willUntap && inst.skipUntap) return false;
  if (f.notLastChosen && state.lastChosen?.includes(iid)) return false;
  if (f.lowestPower) {
    const all = [...battleCards(state, reg, 0), ...battleCards(state, reg, 1)];
    if (power(state, reg, iid) > Math.min(...all.map((x) => power(state, reg, x)))) return false;
  }
  if (f.rarities && !f.rarities.includes(d.rarity ?? '')) return false;
  if (f.sharesCivOwnerGraveSpell && !sharesGraveSpellCiv(state, reg, inst.owner, d.civilizations)) return false;
  if (f.sharesCivOwnerMana && !state.players[inst.owner].zones.mana.some((m) => state.cards[m].faceUp !== false && def(state, reg, m).civilizations.some((c) => c !== 'zero' && def(state, reg, iid).civilizations.includes(c)))) return false;
  // 「自分の山札からクリーチャーが出た時」：そのゾーンからバトルゾーンに出たカード
  if (f.enteredFrom && (inst.zone !== 'battle' || inst.enteredFrom !== f.enteredFrom)) return false;
  if (f.textIncludes && !`${d.text ?? ''}${d.twin?.text ?? ''}`.includes(f.textIncludes)) return false;
  if (f.vanilla && (d.text ?? '').trim()) return false;
  if (f.maxCostPaidMana && d.cost > ((source && state.cards[source]?.paidMana) || 0)) return false;
  if (f.neo && !d.neoEvolution && !d.typeLabel?.includes('NEO')) return false;
  if (f.evolvesOntoSource && !(source && state.cards[source]?.zone === 'battle' && canBeEvolutionSource(state, reg, source, iid))) return false;
  // 「こうして山札の下に置かれたカードの枚数以下のコストを持つ」
  if (f.maxCostChosenCount && d.cost > (state.lastChosen ?? []).length) return false;
  if (f.firstDestroyedOfTurn && state.cards[iid]?.destroyOrder !== 1) return false;
  if (f.maxCostSumOfChosen) {
    const sum = (state.lastChosen ?? []).filter((x) => state.cards[x]).reduce((a, x) => a + def(state, reg, x).cost, 0);
    if (d.cost > sum - (f.maxCostStrict ? 1 : 0)) return false;
  }
  if (f.geMaxCostOfChosen) {
    const c = (state.lastChosen ?? []).filter((x) => state.cards[x]).map((x) => def(state, reg, x).cost);
    if (!c.length || d.cost < Math.max(...c)) return false;
  }
  if (f.costOfAttacker && !(state.combat && d.cost === def(state, reg, state.combat.attacker).cost)) return false;
  if (f.geCostOfChosen) {
    const c = (state.lastChosen ?? []).filter((x) => state.cards[x]).map((x) => def(state, reg, x).cost);
    if (!c.length || d.cost < Math.min(...c)) return false;
  }
  if (f.minUnder !== undefined && (inst.under?.length ?? 0) < f.minUnder) return false;
  if (f.ltPowerOfChosen) {
    const p = (state.lastChosen ?? []).filter((x) => state.cards[x]).map((x) => power(state, reg, x));
    if (!p.length || power(state, reg, iid) >= Math.max(...p)) return false;
  }
  if (f.ltCostOfChosen) {
    const c = (state.lastChosen ?? []).filter((x) => state.cards[x]).map((x) => def(state, reg, x).cost);
    if (!c.length || d.cost >= Math.min(...c)) return false;
  }
  if (f.sameNameAsEquipped) {
    const host = source ? state.cards[source]?.equippedTo : undefined;
    if (!host || !state.cards[host] || def(state, reg, host).name !== d.name) return false;
  }
  if (f.costIsChosenNumber && d.cost !== state.chosenNumber) return false;
  // 城（G城）は呪文ではない
  if (f.cardType && (f.cardType === 'creature' ? !isCreatureType(d.type) : d.type !== f.cardType || (f.cardType === 'spell' && isCastleDef(d)))) return false;
  // 「自分のマナゾーンにあるカードは、すべての文明を持つ」
  const civs = (f.civilization || f.civilizations || f.multicolor) && inst.zone === 'mana' && manaHasAllCivs(state, reg, inst.owner, undefined, iid) ? ALL_CIVS : d.civilizations;
  if (f.civilization && !civs.includes(f.civilization)) return false;
  if (f.civilizationsAll && !f.civilizationsAll.every((c) => d.civilizations.includes(c))) return false;
  if (f.civilizations && !f.civilizations.some((c) => civs.includes(c))) return false;
  if (f.powerLast3 !== undefined && (d.power === undefined || d.power % 1000 !== f.powerLast3)) return false;
  if (f.race && !hasRace(d, f.race)) return false;
  if (f.alsoRace && !hasRace(d, f.alsoRace)) return false;
  if (f.ltSourcePower && !(source && state.cards[source] && power(state, reg, iid) < power(state, reg, source))) return false;
  if (f.ltChosenPower && !(state.lastChosen?.[0] && state.cards[state.lastChosen[0]] && (d.power ?? 0) < (def(state, reg, state.lastChosen[0]).power ?? 0))) return false;
  if (f.ltChosenCost && !(state.lastChosen?.[0] && state.cards[state.lastChosen[0]] && d.cost < def(state, reg, state.lastChosen[0]).cost)) return false;
  if (f.races && !f.races.some((x) => d.races.some((r) => r.includes(x)))) return false;
  if (f.evolvesFromRace && !(d.type === 'evolution' && d.evolvesFrom?.race?.includes(f.evolvesFromRace))) return false;
  if (f.crossedToSource && !(source && inst.equippedTo === source)) return false;
  if (f.nonEvolution && (d.type === 'evolution' || !!d.evolveSpec?.gear || (inst.zone === 'battle' && inst.under.length > 0))) return false;
  if (f.hyperForm && !d.hyperForm) return false;
  if (f.hyperMode && !inst.hyper) return false;
  if (f.twinpact && !d.twin) return false;
  if (f.isAttacker && state.combat?.attacker !== iid) return false;
  if (f.ltAttackerCost) {
    const a = state.combat?.attacker;
    if (!a || !state.cards[a] || d.cost >= def(state, reg, a).cost) return false;
  }
  // 常在効果の中からは元の能力で判定する（循環防止）
  if (f.hasKeyword) {
    const kw = inst.zone === 'battle' && !noPower ? keywords(state, reg, iid) : (d.keywords ?? {});
    // 「火・自然ブロッカー」も「ブロッカー」、「光スレイヤー」も「スレイヤー」
    if (!kw[f.hasKeyword] && !(f.hasKeyword === 'blocker' && kw.blockerVs) && !(f.hasKeyword === 'slayer' && kw.slayerVs)) return false;
  }
  if (f.victoryIcon && d.rarity !== 'VIC' && d.rarity !== 'WVC') return false;
  if (f.multicolor && civs.length < 2) return false;
  if (f.multicolor === false && civs.length > 1) return false;
  // NEO進化・G-NEO進化で重ねたクリーチャーも進化クリーチャー
  if (f.evolution && d.type !== 'evolution' && !(inst.zone === 'battle' && inst.under.length > 0)) return false;
  if (f.nameIncludes && ![d.name, ...(d.extraNames ?? [])].some((x) => x.replace(/\s/g, '').includes(f.nameIncludes!.replace(/\s/g, '')))) return false;
  if (f.nameEquals !== undefined && ![d.name, ...(d.extraNames ?? [])].some((x) => x.replace(/\s/g, '') === f.nameEquals!.replace(/\s/g, ''))) return false;
  if (f.creatureCostGeSpell && !(d.twin && d.cost >= d.twin.cost)) return false;
  if (f.civsInOwnerMana && !d.civilizations.every((c) => c === 'zero' || state.players[inst.owner].zones.mana.some((m) => payCivs(state, reg, m, false).includes(c)))) return false;
  // 「このクリーチャーよりパワーが小さい」：効果の発生源と比べる
  if (f.relativeToSource && source && state.cards[source]) {
    const val = (x: string) => (f.relativeToSource!.stat === 'cost' ? def(state, reg, x).cost : state.cards[x].zone === 'battle' && !noPower ? power(state, reg, x) : (def(state, reg, x).power ?? 0));
    const mine = val(iid);
    const theirs = val(source);
    if (f.relativeToSource.cmp === 'eq' ? mine !== theirs : f.relativeToSource.cmp === 'less' ? !(mine < theirs) : f.relativeToSource.cmp === 'le' ? !(mine <= theirs) : !(mine > theirs)) return false;
  }
  // 一番パワーが大きい／小さい：持ち主のクリーチャーの中で比べる（同じパワーならすべて）
  if (f.extremePower && inst.zone === 'battle') {
    const pw = (x: string) => (noPower ? (def(state, reg, x).power ?? 0) : power(state, reg, x));
    if (f.extremeAmongUntapped && inst.tapped) return false;
    if (f.extremeAmongTapped && !inst.tapped) return false;
    const all = (f.extremeAmongBoth ? [0, 1] as PlayerId[] : [inst.owner]).flatMap((p) => battleCards(state, reg, p)).filter((x) => (!f.extremeAmongUntapped || !state.cards[x].tapped) && (!f.extremeAmongTapped || state.cards[x].tapped)).map(pw);
    const target = f.extremePower === 'highest' ? Math.max(...all) : Math.min(...all);
    if (pw(iid) !== target) return false;
  }
  if (f.maxCost !== undefined && d.cost > f.maxCost) return false;
  if (f.minCost !== undefined && d.cost < f.minCost) return false;
  if (f.nameInOwnerFaceUpShield && !faceUpShieldCards(state, inst.owner).some((x) => isCreatureType(def(state, reg, x).type) && def(state, reg, x).name === d.name)) return false;
  if (f.nameInOwnerGrave && !state.players[inst.owner].zones.graveyard.some((x) => isCreatureType(def(state, reg, x).type) && def(state, reg, x).name === d.name)) return false;
  if (f.nameInOwnMana && !state.players[inst.owner].zones.mana.some((x) => isCreatureType(def(state, reg, x).type) && def(state, reg, x).name === d.name)) return false;
  if (f.sameCostAsSourceSide && !(source && state.players[state.cards[source].owner].zones.battle.some((x) => isCreatureType(def(state, reg, x).type) && def(state, reg, x).cost === d.cost))) return false;
  if (f.costNotInOwnBattle && state.players[inst.owner].zones.battle.some((x) => x !== iid && def(state, reg, x).cost === d.cost)) return false;
  if (f.crossedBesideSource && !(source && inst.equippedTo && inst.equippedTo === state.cards[source]?.equippedTo)) return false;
  if (f.hostOfSource && !(source && state.cards[source]?.equippedTo === inst.iid)) return false;
  if (f.illustratorIs && d.illustrator !== f.illustratorIs) return false;
  if (f.costIsOwnManaPlus !== undefined && d.cost !== state.players[inst.owner].zones.mana.length + f.costIsOwnManaPlus) return false;
  if (f.costAboveOwnerMana && !(d.cost > state.players[inst.owner].zones.mana.length)) return false;
  // 「その捨てたカードと同じコストの」：直前に選んだ（動かした）カードと比べる。なければ合うものはない
  if (f.refCost || f.refCivs || f.refCostPlus !== undefined) {
    const refs = (state.lastChosen ?? []).filter((x) => state.cards[x]);
    if (!refs.length) return false;
    const rd = def(state, reg, refs[0]);
    if (f.refCost === 'eq' && d.cost !== rd.cost) return false;
    if (f.refCost === 'le' && d.cost > rd.cost) return false;
    if (f.refCost === 'lt' && d.cost >= Math.max(...refs.map((x) => def(state, reg, x).cost))) return false;
    if (f.refCostPlus !== undefined && d.cost !== rd.cost + f.refCostPlus) return false;
    if (f.refCivs && !refs.some((x) => def(state, reg, x).civilizations.some((c) => c !== 'zero' && d.civilizations.includes(c)))) return false;
  }
  if (f.sameNameAsChosen && !(state.lastChosen ?? []).some((x) => state.cards[x] && def(state, reg, x).name === d.name)) return false;
  if (f.tapped && !inst.tapped) return false;
  if (f.untapped && inst.tapped) return false;
  if (f.maxPower !== undefined || f.minPower !== undefined) {
    const p = inst.zone !== 'battle' ? (d.power ?? 0) : !noPower ? power(state, reg, iid) : noPower === 'static' ? staticPower(state, reg, iid) : (d.power ?? 0);
    if (f.maxPower !== undefined && p > f.maxPower) return false;
    if (f.minPower !== undefined && p < f.minPower) return false;
  }
  return true;
}

/** 「攻撃するかわりに、タップして次の能力を使ってもよい」を、いま使えるか（攻撃できる状態で、能力を持つかクロスしたギアが持つ） */
export function canTapAbility(state: GameState, reg: CardRegistry, player: PlayerId, iid: string): boolean {
  const inst = state.cards[iid];
  // マナゾーンにあるカードの「攻撃の前に、このカードをタップしてもよい」（土地）
  if (inst?.zone === 'mana')
    return inst.owner === player && state.activePlayer === player && isIdle(state) && !inst.tapped && inst.faceUp !== false && (state.phase === 'charge' || state.phase === 'main') && (def(state, reg, iid).abilities ?? []).some((a) => a.when === 'onTapAbility' && a.fromMana && (!a.condition || evalCondition(state, reg, player, a.condition, false, iid)));
  if (activeStatics(state, reg).some((a) => a.static.type === 'noTapAbilities')) return false;
  const usable = canAttackWith(state, reg, player, iid) || ((def(state, reg, iid).abilities ?? []).some((a) => a.anyAttacker) && battleCards(state, reg, player).some((x) => canAttackWith(state, reg, player, x)));
  return usable && tapAbilitySources(state, reg, player, iid).length > 0;
}

/** このクリーチャーがタップして使える能力の出どころ：自分自身（クロスしたギアの能力を含む）と、能力を使わせてくれる自分のクリーチャー */
export function tapAbilitySources(state: GameState, reg: CardRegistry, player: PlayerId, iid: string): string[] {
  const has = (b: string, viaEquip: boolean) => (def(state, reg, b).abilities ?? []).some((a, i) => a.when === 'onTapAbility' && !!a.viaEquip === viaEquip && (!a.condition || evalCondition(state, reg, player, a.condition, false, iid)) && !(a.oncePerTurn && state.usedThisTurn?.includes(`${b}:${a.onceKey ?? i}`)));
  const own = has(iid, false) || state.players[player].zones.battle.some((b) => state.cards[b].equippedTo === iid && has(b, true));
  const lent = battleCards(state, reg, player).filter((b) => (def(state, reg, b).abilities ?? []).some((a) => a.when === 'onTapLent' && matchFilter(state, reg, iid, a.filter)));
  const borrowed = def(state, reg, iid).keywords?.borrowAnyTap
    ? [...battleCards(state, reg, 0), ...battleCards(state, reg, 1)].filter((b) => b !== iid && (def(state, reg, b).abilities ?? []).some((a) => a.when === 'onTapAbility' && !a.viaEquip && !a.fromMana))
    : [];
  return [...(own ? [iid, ...lent.filter((b) => b !== iid)] : lent), ...borrowed];
}

/** このクリーチャーにクロスされているクロスギア */
export function gearsOn(state: GameState, reg: CardRegistry, iid: string): string[] {
  return [...state.players[0].zones.battle, ...state.players[1].zones.battle].filter((b) => state.cards[b].equippedTo === iid && isCrossGear(reg[state.cards[b].cardId]));
}

/** 使う面（ツインパクトの呪文側を含む）が条件に合うか */
export function matchFace(face: PlayFace, d: CardDefinition, f: CardFilter | undefined): boolean {
  if (!f) return true;
  if (f.not && matchFace(face, d, f.not)) return false;
  if (f.anyOf && !f.anyOf.some((x) => matchFace(face, d, x))) return false;
  if (f.cardType && (f.cardType === 'creature' ? !isCreatureType(face.type) : face.type !== f.cardType || (f.cardType === 'spell' && isCastleDef(d)))) return false;
  if (f.civilization && !face.civilizations.includes(f.civilization)) return false;
  if (f.civilizationsAll && !f.civilizationsAll.every((c) => face.civilizations.includes(c))) return false;
  if (f.civilizations && !f.civilizations.some((c) => face.civilizations.includes(c))) return false;
  if (f.race && (face.side === 'twin' || !hasRace(d, f.race))) return false;
  if (f.races && (face.side === 'twin' || !f.races.some((x) => d.races.some((r) => r.includes(x))))) return false;
  if (f.nonEvolution && (face.type === 'evolution' || d.evolveSpec?.gear)) return false;
  if (f.textIncludes && !((face.side === 'twin' ? d.twin?.text : d.text) ?? '').includes(f.textIncludes)) return false;
  if (f.vanilla && (d.text ?? '').trim()) return false;
  if (f.hyperForm && !d.hyperForm) return false;
  if (f.twinpact && !d.twin) return false;
  if (f.multicolor && face.civilizations.length < 2) return false;
  if (f.multicolor === false && face.civilizations.length > 1) return false;
  if (f.nameIncludes && !face.name.replace(/\s/g, '').includes(f.nameIncludes.replace(/\s/g, ''))) return false;
  if (f.nameEquals !== undefined && face.name.replace(/\s/g, '') !== f.nameEquals.replace(/\s/g, '')) return false;
  if (f.typeLabelIncludes && (face.side === 'twin' || !(d.typeLabel ?? '').includes(f.typeLabelIncludes))) return false;
  if (f.maxCost !== undefined && face.cost > f.maxCost) return false;
  if (f.minCost !== undefined && face.cost < f.minCost) return false;
  return true;
}

// ───────────────────────── 常在効果 ─────────────────────────

export interface ActiveStatic {
  controller: PlayerId;
  source: string;
  static: StaticAbility;
}

/** いま有効な常在効果（バトルゾーンのカード＋ターン終了まで有効なもの） */
export function activeStatics(state: GameState, reg: CardRegistry): ActiveStatic[] {
  return cached(state, 'statics', () => activeStaticsImpl(state, reg));
}

function activeStaticsImpl(state: GameState, reg: CardRegistry): ActiveStatic[] {
  const out: ActiveStatic[] = [];
  for (const p of state.players) {
    const shields = faceUpShieldsIgnored(state, reg, p.id) ? [] : p.zones.shield.filter((x) => state.cards[x].faceUp && !isCastleDef(reg[state.cards[x].cardId]) && reg[state.cards[x].cardId]?.statics?.some((s) => s.inShield));
    for (const iid of new Set([...battleAndFields(state, reg, p.id), ...castleShields(state, reg, p.id), ...shields])) {
      if (abilitiesIgnored(state, reg, iid)) continue;
      for (const s of def(state, reg, iid).statics ?? []) {
        if (state.cards[iid].zone === 'shield' ? shields.includes(iid) && !s.inShield : s.shieldOnly) continue;
        if (s.duringTurn && (s.duringTurn === 'self') !== (state.activePlayer === p.id)) continue;
        // 条件つきの常在効果（循環を避けるため、条件はパワーを見ずに数える）
        if (s.condition && !evalCondition(state, reg, p.id, s.condition, true, iid)) continue;
        out.push({ controller: p.id, source: iid, static: s });
      }
    }
  }
  for (const t of state.turnStatics ?? []) if (t.onlyDuringTurnOf === undefined || t.onlyDuringTurnOf === state.activePlayer) out.push(t);
  return out;
}

/**
 * 「このターン、相手のクリーチャーの能力すべてを無視する」：このクリーチャーが元から持つ能力（キーワード・誘発・常在・置換）を無視するか。
 * 他のカードから与えられた能力・効果（「攻撃できない」など）は無視しない
 */
export function abilitiesIgnored(state: GameState, reg: CardRegistry, iid: string): boolean {
  const inst = state.cards[iid];
  if (inst?.zone === 'shield' && inst.faceUp && faceUpShieldsIgnored(state, reg, inst.owner)) return true;
  if (!inst || inst.zone !== 'battle') return false;
  if (namedIgnored(state, reg, iid)) return true;
  if (isCreatureType(def(state, reg, iid).type) && permanentIgnores(state, reg).some((g) => g.source !== iid && (!g.static.filter || matchFilter(state, reg, iid, g.static.filter, g.source, true)))) return true;
  return turnIgnored(state, reg, iid);
}

/** 「相手のシールドゾーンにある表向きのカードの能力を無視する」が owner のシールドに効いているか（activeStatics を使わない：循環する） */
function faceUpShieldsIgnored(state: GameState, reg: CardRegistry, owner: PlayerId): boolean {
  return battleCards(state, reg, other(owner)).some((b) => def(state, reg, b).statics?.some((s) => s.type === 'ignoreFoeFaceUpShields') && !abilitiesIgnored(state, reg, b));
}

function turnIgnored(state: GameState, reg: CardRegistry, iid: string): boolean {
  const inst = state.cards[iid];
  if (!state.turnStatics?.length) return false;
  const creature = isCreatureType(def(state, reg, iid).type);
  return state.turnStatics.some((t) => {
    const st = t.static;
    if (st.type !== 'ignoreAbilities') return false;
    if (st.iids) return st.iids.includes(iid);
    if ((st.who !== 'both' && (st.who === 'self') !== (t.controller === inst.owner)) || (!creature && !st.elements)) return false;
    return !st.filter || matchFilter(state, reg, iid, st.filter, t.source, true);
  });
}

/** バトルゾーンのクリーチャーが常に持つ「〜の能力を無視する」（《∞龍 ゲンムエンペラー》）。発生源は一時的な無視だけ見る（循環を避ける） */
function permanentIgnores(state: GameState, reg: CardRegistry): { source: string; static: Extract<StaticAbility, { type: 'ignoreAbilities' }> }[] {
  const out: { source: string; static: Extract<StaticAbility, { type: 'ignoreAbilities' }> }[] = [];
  for (const p of state.players)
    for (const b of p.zones.battle) {
      const sts = (reg[state.cards[b].cardId]?.statics ?? []).filter((x): x is Extract<StaticAbility, { type: 'ignoreAbilities' }> => x.type === 'ignoreAbilities' && x.who === 'both');
      if (sts.length && !turnIgnored(state, reg, b)) for (const st of sts) out.push({ source: b, static: st });
    }
  return out;
}

/** 唱えた呪文（その面）の効果が無視されるなら、その発生源を返す（「コスト5以下の呪文の効果を無視する」） */
export function spellEffectsIgnored(state: GameState, reg: CardRegistry, iid: string, side?: 'main' | 'twin'): string | null {
  const cost = playFace(def(state, reg, iid), side ?? 'main').cost;
  for (const g of permanentIgnores(state, reg)) if (g.static.spells && (g.static.filter?.maxCost === undefined || cost <= g.static.filter.maxCost)) return g.source;
  return null;
}

/** 「選んだ名前を持つクリーチャーの能力をすべて無視する」（《神聖龍 エモーショナル・ハードコア》） */
function namedIgnored(state: GameState, reg: CardRegistry, iid: string): boolean {
  const d = reg[state.cards[iid].cardId];
  if (!d || !isCreatureType(d.type)) return false;
  return state.players.some((p) =>
    p.zones.battle.some((b) => b !== iid && state.cards[b].chosenName === d.name && !!reg[state.cards[b].cardId]?.statics?.some((x) => x.type === 'ignoreNamed')),
  );
}

/** 見分けるためのカード名：同じ名前のカードがほかにも表に出ていれば、持ち主・ゾーン・左からの位置を添える（例「ボルシャック（相手のバトルゾーン・2枚目）」） */
export function cardLabel(state: GameState, reg: CardRegistry, iid: string, viewer?: PlayerId): string {
  const inst = state.cards[iid];
  if (!inst) return iid;
  const name = def(state, reg, iid).name;
  const visible = (c: CardInstance) => c.zone !== 'deck' && !(c.zone === 'shield' && !c.faceUp);
  const same = Object.values(state.cards).filter((c) => c.iid !== iid && visible(c) && state.cards[c.iid] && def(state, reg, c.iid).name === name);
  if (!same.length) return name;
  const list = state.players[inst.owner].zones[inst.zone] ?? [];
  const idx = list.indexOf(iid);
  const owner = viewer === undefined ? state.players[inst.owner].name : inst.owner === viewer ? '自分' : '相手';
  return `${name}（${owner}の${ZONE_LABEL[inst.zone]}${idx >= 0 ? `・${idx + 1}枚目` : ''}）`;
}

/**
 * 「相手のエレメントの能力を無視する」が、シールドゾーンから手札に加えたこのカードの面（ツインパクトは面ごと）の「S・トリガー」に効くか。
 * コストの条件（「その数字と同じコストの」）は使う面のコストで比べる
 */
export function shieldTriggerIgnored(state: GameState, reg: CardRegistry, iid: string, side: 'main' | 'twin'): string | null {
  const inst = state.cards[iid];
  if (!inst) return null;
  const face = playFace(def(state, reg, iid), side);
  for (const t of state.turnStatics ?? []) {
    const st = t.static;
    if (st.type !== 'ignoreAbilities' || !st.elements || (st.who === 'self') !== (t.controller === inst.owner)) continue;
    if (st.filter && !matchFilter(state, reg, iid, st.filter, t.source, true)) continue;
    if (st.filter?.costIsChosenNumber && face.cost !== state.chosenNumber) continue;
    if (st.filter?.maxCost !== undefined && face.cost > st.filter.maxCost) continue;
    if (st.filter?.minCost !== undefined && face.cost < st.filter.minCost) continue;
    return t.source;
  }
  return null;
}

/** そのプレイヤーが「S・トリガー」を使えないなら、その効果の発生源を返す */
export function shieldTriggerLocked(state: GameState, reg: CardRegistry, player: PlayerId, face?: PlayFace, d?: CardDefinition): string | null {
  for (const a of activeStatics(state, reg)) {
    const s = a.static;
    if (s.type === 'noShieldTrigger' && (!s.filter || (face && d && matchFace(face, d, s.filter))) && (s.who === 'both' || (s.who === 'self') === (a.controller === player))) return a.source;
  }
  return null;
}

function ownerMatches(owner: Applies['owner'], controller: PlayerId, target: PlayerId): boolean {
  return owner === 'any' || (owner === 'self') === (controller === target);
}

function appliesToCreature(state: GameState, reg: CardRegistry, a: ActiveStatic, applies: Applies, iid: string): boolean {
  const inst = state.cards[iid];
  // 「これを装備したクリーチャー」：発生源のウエポンを装備しているクリーチャーだけ
  if (applies.equipped) return state.cards[a.source]?.equippedTo === iid && (!applies.attacking || state.combat?.attacker === iid) && (!applies.filter || matchFilter(state, reg, iid, applies.filter, a.source, true));
  if (!ownerMatches(applies.owner, a.controller, inst.owner)) return false;
  if (applies.excludeSelf && iid === a.source) return false;
  if (applies.onlySelf && iid !== a.source) return false;
  return matchFilter(state, reg, iid, applies.filter, a.source, a.static.type === 'grantKeyword' ? 'static' : true);
}

function mergeKeywords(base: Keywords, add: Keywords | undefined): Keywords {
  if (!add) return base;
  const out: Keywords = { ...base };
  for (const [k, v] of Object.entries(add) as [keyof Keywords, Keywords[keyof Keywords]][]) {
    if (k === 'breaker') out.breaker = Math.max(out.breaker ?? 1, v as number);
    else if (k === 'extraBreak') out.extraBreak = (out.extraBreak ?? 0) + (v as number);
    else if (k === 'lessBreak') out.lessBreak = (out.lessBreak ?? 0) + (v as number);
    else if (k === 'powerAttacker') out.powerAttacker = (out.powerAttacker ?? 0) + (v as number);
    // 「シールドをさらに1つブレイクする」は重なる
    // 「シールドをブレイクできない」（0）や「1枚しかブレイクできない」は値0でも有効。きびしい方を使う
    else if (k === 'maxBreakPerAttack' && typeof v === 'number') out.maxBreakPerAttack = Math.min(out.maxBreakPerAttack ?? Infinity, v);
    else if (k === 'attackUntappedMatch' && out.attackUntappedMatch) out.attackUntappedMatch = { anyOf: [out.attackUntappedMatch, v as CardFilter] };
    // 「〜に攻撃・ブロックされない」などの条件は、2つあればどちらかに合えばよい
    else if (k === 'unblockableBy' || k === 'notAttackedBy' || k === 'slayerVs' || k === 'blockerVs') out[k] = out[k] ? { anyOf: [out[k], v as CardFilter] } : (v as CardFilter);
    else if (v) (out as Record<string, unknown>)[k] = v;
  }
  return out;
}

/** 現在のキーワード能力（元の能力＋ターン中の付与＋常在効果） */
export function keywords(state: GameState, reg: CardRegistry, iid: string): Keywords {
  return cached(state, `kw:${iid}`, () => keywordsImpl(state, reg, iid));
}

function keywordsImpl(state: GameState, reg: CardRegistry, iid: string): Keywords {
  const inst = state.cards[iid];
  // 「相手のカードによる攻撃できない効果を無視して攻撃できる」：相手が与えた攻撃の制限を外す
  const free = inst.zone === 'battle' && ignoresAttackLocks(state, reg, iid);
  const until = inst.keywordsUntil;
  const held = inst.zone === 'battle' && !!inst.heldBy && state.cards[inst.heldBy]?.zone === 'battle' && (!inst.heldWhileTapped || state.cards[inst.heldBy].tapped);
  const paired = inst.zone === 'battle' && !!inst.lockPartners?.some((x) => state.cards[x]?.zone === 'battle');
  const printed = { ...(abilitiesIgnored(state, reg, iid) ? {} : def(state, reg, iid).keywords), ...(held ? { noUntap: true } : {}), ...(paired ? { cannotAttack: true, cannotBlock: true } : {}) };
  let kw = mergeKeywords(mergeKeywords(mergeKeywords({ ...printed }, inst.keywordsLasting), inst.keywordsTurn), until && free && until.player !== inst.owner ? withoutAttackLocks(until.keywords) : until?.keywords);
  if (inst.zone !== 'battle') return kw;
  for (const a of activeStatics(state, reg)) {
    if (a.static.type === 'grantKeyword' && appliesToCreature(state, reg, a, a.static.appliesTo, iid))
      kw = mergeKeywords(kw, free && a.controller !== inst.owner ? withoutAttackLocks(a.static.keywords) : a.static.keywords);
  }
  // 「攻撃できない能力を無効にする」：自分の能力の制限も外す（召喚酔いは別）
  if (ATTACK_LOCKS.some((k) => kw[k])) {
    for (const a of activeStatics(state, reg)) {
      const st = a.static;
      if (st.type !== 'ignoreAttackLocks' || !st.strip || (st.needsBlocker && !kw.blocker) || !appliesToCreature(state, reg, a, st.appliesTo, iid)) continue;
      kw = { ...kw, ...(st.playersOnly && kw.cannotAttack ? { cannotAttackCreatures: true } : {}) };
      for (const k of st.strip) delete kw[k];
    }
  }
  return kw;
}

const ATTACK_LOCKS: (keyof Keywords)[] = ['cannotAttack', 'cannotAttackPlayers', 'cannotAttackCreatures', 'noAttackOnEnterTurn'];
/** 「攻撃できない」系の制限を除いたキーワード */
export function withoutAttackLocks(kw: Keywords): Keywords {
  const out = { ...kw };
  for (const k of ATTACK_LOCKS) delete out[k];
  return out;
}
/** 相手のカードによる「攻撃できない」効果を無視できるクリーチャーか */
export function ignoresAttackLocks(state: GameState, reg: CardRegistry, iid: string): boolean {
  return activeStatics(state, reg).some((a) => a.static.type === 'ignoreAttackLocks' && !a.static.strip && appliesToCreature(state, reg, a, a.static.appliesTo, iid));
}

export function power(state: GameState, reg: CardRegistry, iid: string): number {
  return cached(state, `pw:${iid}`, () => powerImpl(state, reg, iid));
}

let inStaticPower = false;
/** 能力を与える効果の「パワーN以上」用：攻撃中のパワーアタッカーを除いたパワー（能力→パワー→能力の循環を1段で止める） */
function staticPower(state: GameState, reg: CardRegistry, iid: string): number {
  if (inStaticPower) return def(state, reg, iid).power ?? 0;
  inStaticPower = true;
  try {
    return powerImpl(state, reg, iid, true);
  } finally {
    inStaticPower = false;
  }
}

function powerImpl(state: GameState, reg: CardRegistry, iid: string, noAttacker = false): number {
  const inst = state.cards[iid];
  const d = def(state, reg, iid);
  const zeroed = inst.zone === 'battle' && state.players[inst.owner].powerZeroTurn === state.turn;
  let times = 1;
  let p = (zeroed ? 0 : (d.power ?? 0)) + inst.powerModTurn + (inst.powerModUntil?.[0] ?? 0) + (inst.powerModUntil?.[1] ?? 0) + (inst.powerModLasting ?? 0);
  if (inst.zone !== 'battle') return Math.max(0, p);
  const attacking = state.combat?.attacker === iid;
  // バトル中：攻撃しているか、ブロックしたか、攻撃されているクリーチャー
  const cb = state.combat;
  const battling = !!cb && (cb.attacker === iid || cb.blocker === iid || (cb.target.kind === 'creature' && cb.target.iid === iid));
  for (const a of activeStatics(state, reg)) {
    const s = a.static;
    if (s.type === 'powerMod' && s.vsNotChosenRace) {
      const foe = cb && (cb.attacker === iid ? (cb.blocker ?? (cb.target.kind === 'creature' ? cb.target.iid : undefined)) : cb.attacker);
      const race = state.cards[a.source]?.chosenRace;
      if (!foe || !race || !battling || def(state, reg, foe).races.includes(race)) continue;
    }
    if (s.type === 'powerMod' && s.addOtherTapped && a.source === iid && (!s.attackingOnly || attacking)) p += battleCards(state, reg, inst.owner).filter((x) => x !== iid && state.cards[x].tapped).reduce((sum, x) => sum + staticPower(state, reg, x), 0);
    if (s.type === 'powerMod' && s.addUnderPower && a.source === iid) p += inst.under.reduce((sum, x) => sum + (def(state, reg, x).power ?? 0), 0);
    if (s.type === 'powerMod' && s.addFoeMaxPrinted && a.source === iid) p += Math.max(0, ...battleCards(state, reg, inst.owner === 0 ? 1 : 0).map((x) => def(state, reg, x).power ?? 0));
    if (s.type === 'powerMod' && (!s.attackingOnly || attacking) && (!s.battleOnly || battling) && appliesToCreature(state, reg, a, s.appliesTo, iid)) {
      if (s.double) times *= 2;
      p += s.perCount ? s.amount * countQuantity(state, reg, a.controller, s.perCount, true, a.source) : s.perOwnCiv ? s.amount * d.civilizations.filter((cv) => cv !== 'zero').length : s.amount;
    }
  }
  if (attacking && !noAttacker) p += keywords(state, reg, iid).powerAttacker ?? 0;
  // 付いているオーラのパワー
  for (const pl of state.players) for (const b of pl.zones.battle) if (state.cards[b].equippedTo === iid && isAura(reg[state.cards[b].cardId])) p += reg[state.cards[b].cardId]?.power ?? 0;
  return Math.max(0, p * times);
}

/** foeCostCut の呪文で選べる相手のクリーチャー */
export function foeCutCandidates(state: GameState, reg: CardRegistry, player: PlayerId): string[] {
  return battleCards(state, reg, other(player)).filter((x) => !keywords(state, reg, x).untargetable);
}

export function breakerCount(state: GameState, reg: CardRegistry, iid: string): number {
  const kw = keywords(state, reg, iid);
  const ignored = activeStatics(state, reg).some((a) => a.static.type === 'ignoreBreakers' && (a.static.all || a.controller !== state.cards[iid].owner));
  let base = ignored ? 1 : (kw.breaker ?? 1);
  // クルー・ブレイカー：数えた数だけ多くブレイクする
  for (const a of activeStatics(state, reg)) {
    if (!ignored && a.static.type === 'breakerBonus' && (a.static.appliesTo ? appliesToCreature(state, reg, a, a.static.appliesTo, iid) : a.source === iid)) base += a.static.amount * Math.floor(countQuantity(state, reg, a.controller, a.static.perCount, true, a.source) / a.static.unit);
  }
  // 「シールドをさらに1枚ブレイクする」
  base += kw.extraBreak ?? 0;
  if (activeStatics(state, reg).some((a) => a.static.type === 'breakDouble' && a.controller === state.cards[iid].owner)) base *= 2;
  // 「パワーが6000以上の時、「W・ブレイカー」を得る」
  if (!ignored && kw.breakerAtPower && power(state, reg, iid) >= kw.breakerAtPower.min) base = Math.max(base, kw.breakerAtPower.breaker);
  // パワード・ブレイカー：パワー6000ごとに1つ多くブレイクする
  const boosted = !ignored && kw.poweredBreaker ? Math.max(base, 1 + Math.floor(power(state, reg, iid) / 6000)) : base;
  const n = Math.max(0, boosted - (kw.lessBreak ?? 0));
  // 「クリーチャーは攻撃1回につきシールドを1枚しかブレイクできない」
  return kw.maxBreakPerAttack !== undefined ? Math.min(n, kw.maxBreakPerAttack) : n;
}

/** ジャストダイバーが有効か（出てから次の自分のターンのはじめまで） */
function justDiving(state: GameState, inst: CardInstance): boolean {
  if (state.turn === inst.enteredTurn) return true;
  // 出たターンの次のターンが相手のターンなら、そのターン中も有効
  return state.turn === inst.enteredTurn + 1 && state.activePlayer !== inst.owner;
}

/** 相手に選ばれないか */
export function isUntargetable(state: GameState, reg: CardRegistry, iid: string, spellCost?: number, creatureCost?: number, bySource?: string): boolean {
  const inst = state.cards[iid];
  if (!inst || inst.zone !== 'battle') return false;
  const kw = keywords(state, reg, iid);
  if (kw.untargetableByLowerCost && (spellCost ?? creatureCost) !== undefined && (spellCost ?? creatureCost)! < def(state, reg, iid).cost) return true;
  if (kw.untargetableByLeCost && (spellCost ?? creatureCost) !== undefined && (spellCost ?? creatureCost)! <= def(state, reg, iid).cost) return true;
  if (spellCost !== undefined && bySource && kw.untargetableBySpellCiv && def(state, reg, bySource).civilizations.includes(kw.untargetableBySpellCiv)) return true;
  if (spellCost !== undefined && kw.untargetableBySpellCost !== undefined && spellCost <= kw.untargetableBySpellCost) return true;
  if (creatureCost !== undefined && kw.untargetableByCreatureAbility) return true;
  if (creatureCost !== undefined && kw.untargetableByCreatureCost !== undefined && creatureCost <= kw.untargetableByCreatureCost) return true;
  // 「各ターン、はじめて相手が使ったカードの効果で選べない」。shortcut: 同じカードが離れて使わずに出直しても同じカード扱い
  if (kw.untargetableByFirstUsed && bySource && state.usedThisTurn?.includes(`first:${other(inst.owner)}:${bySource}`)) return true;
  if (kw.untargetableBySource && bySource && matchFilter(state, reg, bySource, kw.untargetableBySource, iid)) return true;
  if (inst.equippedTo && keywords(state, reg, inst.equippedTo).gearsUntargetable) return true;
  return !!kw.untargetable || (!!kw.justDiver && justDiving(state, inst));
}

/** 攻撃されないか */
export function cannotBeAttacked(state: GameState, reg: CardRegistry, iid: string): boolean {
  const kw = keywords(state, reg, iid);
  return !!kw.cannotBeAttacked || (!!kw.justDiver && justDiving(state, state.cards[iid]));
}

/** このカードを使う時に使う「各ターンに一度」のコスト軽減（その能力のカード）。軽減しても変わらない（すでに下限の）カードには使わない */
export function oncePerTurnCostMods(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, side: 'main' | 'twin' = 'main'): string[] {
  const d = def(state, reg, iid);
  const face = playFace(d, side);
  return activeStatics(state, reg)
    .filter((a) => {
      const s = a.static;
      return (
        s.type === 'costMod' &&
        !!s.oncePerTurn &&
        s.amount < 0 &&
        ownerMatches(s.appliesTo.owner, a.controller, player) &&
        matchFace(face, d, s.appliesTo.filter) &&
        face.cost > (s.minCost ?? 1) &&
        !(state.usedThisTurn ?? []).includes(`cmod:${a.source}${s.onceKey ?? ''}`)
      );
    })
    .map((a) => a.source);
}

/** 常在効果込みのコスト */
/** neo: NEO進化クリーチャーとして（重ねて）召喚する */
export function effectiveCost(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, side: 'main' | 'twin' = 'main', sacrifice: string[] = [], neo = false): number {
  return cached(state, `ec:${player}:${iid}:${side}:${sacrifice.join(",")}:${neo}:${state.evolveCountHint ?? ''}:${state.evolveCostHint ?? ''}:${state.evolveBaseHint?.join(',') ?? '-'}`, () => {
    const cost = effectiveCostImpl(state, reg, player, iid, side, sacrifice, neo);
    const locked = activeStatics(state, reg).some((a) => a.static.type === 'noOpponentCostReduction' && a.controller !== player);
    return locked ? Math.max(cost, playFace(def(state, reg, iid), side).cost) : cost;
  });
}

function effectiveCostImpl(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, side: 'main' | 'twin' = 'main', sacrifice: string[] = [], neo = false): number {
  const d = def(state, reg, iid);
  const face = playFace(d, side);
  // 「自分の山札の上からコストを支払わずに召喚してもよい」
  if (state.cards[iid]?.zone !== 'hand') {
    const src = zoneSummonSource(state, reg, player, iid);
    if (src && activeStatics(state, reg).some((a) => a.source === src && a.static.type === 'summonFromZone' && (a.static.free || (!!a.static.freeFilter && matchFilter(state, reg, iid, a.static.freeFilter))) && a.static.zone === state.cards[iid].zone)) return 0;
  }
  let cost = face.cost;
  let floor = Math.min(face.cost, 1);
  let free = false;
  for (const a of activeStatics(state, reg)) if (a.static.type === 'costSet' && ownerMatches(a.static.appliesTo.owner, a.controller, player) && matchFace(face, d, a.static.appliesTo.filter)) cost = a.static.cost;
  for (const a of activeStatics(state, reg)) {
    const s = a.static;
    if (s.type !== 'costMod' || !ownerMatches(s.appliesTo.owner, a.controller, player)) continue;
    if (!matchFace(face, d, s.appliesTo.filter)) continue;
    // 「各ターン、1体目の」：このターン、条件に合うカードをまだ使っていない時だけ
    if (s.firstPerTurn && (state.players[player].playedThisTurn ?? []).some((x) => state.cards[x] && matchFace(playFace(def(state, reg, x)), def(state, reg, x), s.appliesTo.filter))) continue;
    // 「各ターンに一度」：この能力をこのターンにまだ使っていない時だけ
    if (s.oncePerTurn && (state.usedThisTurn ?? []).includes(`cmod:${a.source}${s.onceKey ?? ''}`)) continue;
    if (s.handOnly && state.cards[iid]?.zone !== 'hand') continue;
    if (s.nthPerTurn && (state.players[player].playedThisTurn ?? []).filter((x) => state.cards[x] && matchFace(playFace(def(state, reg, x)), def(state, reg, x), s.appliesTo.filter)).length !== s.nthPerTurn - 1) continue;
    if (s.afterFirstPerTurn && !(state.players[player].playedThisTurn ?? []).some((x) => state.cards[x] && matchFace(playFace(def(state, reg, x)), def(state, reg, x), s.appliesTo.filter))) continue;
    if (s.fromZone && state.cards[iid]?.zone !== s.fromZone) continue;
    if (s.condition && !evalCondition(state, reg, a.controller, s.condition, true, a.source)) continue;
    // 「〜1体につき2少なくなる」（与えた W・シンパシー）
    if (s.perCiv) cost += s.amount * civFloor(face.civilizations);
    else cost += s.perCount ? s.amount * countQuantity(state, reg, a.controller, s.perCount, true, a.source) : s.amount;
    if (s.minCost !== undefined) floor = Math.min(face.cost, Math.max(floor, s.minCost));
    if (s.free) free = true;
  }
  if (free) return 0;
  // 「このターン、次に召喚する自分のクリーチャーのコストをN少なくする」
  const nsd = state.players[player].nextSummonDiscount;
  if (nsd && nsd.turn === state.turn && side === 'main' && face.type === 'creature' && state.cards[iid]?.zone === 'hand' && matchFilter(state, reg, iid, nsd.filter)) {
    cost -= nsd.amount;
    floor = Math.min(face.cost, Math.max(floor, nsd.min));
  }
  for (const u of state.players[player].useDiscounts ?? []) {
    if (u.turn !== state.turn || u.altName || (u.spellOnly && face.type !== 'spell') || (u.civ && !face.civilizations.includes(u.civ))) continue;
    cost -= u.amount;
    floor = Math.min(face.cost, Math.max(floor, u.min));
  }
  if (side === 'main' && d.foeCostCut) {
    const chosen = state.cards[iid]?.costFoe;
    const cuts = (chosen ? [chosen] : foeCutCandidates(state, reg, player)).map((x) => def(state, reg, x).cost);
    cost -= Math.max(0, ...cuts);
    floor = Math.min(face.cost, Math.max(floor, 1));
  }
  // G・ゼロ：条件を満たしていればコストを支払わずに使える
  if (side === 'main' && d.gZero && evalCondition(state, reg, player, d.gZero, true, iid)) return 0;
  // このカード自身のコスト軽減（「〜1枚につき1少なくする」）
  // 条件つきの自分のコスト軽減
  if (side === 'main' && d.condCost && evalCondition(state, reg, player, d.condCost.condition, true, iid)) {
    cost -= d.condCost.amount;
    floor = Math.min(face.cost, Math.max(floor, 1));
  }
  // 「NEO進化クリーチャーとして召喚するなら、召喚コストを2少なくする」
  if (neo && side === 'main' && d.neoCostReduce) {
    cost -= d.neoCostReduce;
    floor = Math.min(face.cost, Math.max(floor, 1));
  }
  // 「このクリーチャーから進化する水のクリーチャーの召喚コストを2少なくする」：進化元が決まる前は、進化元にできるもので考える
  if (side === 'main' && (neo || face.type === 'evolution')) {
    const off = (b: string) => {
      const k = state.cards[b]?.zone === 'battle' ? keywords(state, reg, b).evolveFromDiscount : undefined;
      const tama = state.cards[b]?.zone === 'battle' && def(state, reg, b).typeLabel?.includes('タマシード') ? (d.keywords?.tamaseedEvoDiscount ?? 0) : 0;
      return tama + (k && (!k.civ || face.civilizations.includes(k.civ)) ? k.amount : 0);
    };
    const less = state.evolveBaseHint ? state.evolveBaseHint.reduce((n, b) => n + off(b), 0) : Math.max(0, ...evolutionBases(state, reg, player, iid).map(off));
    if (less) {
      cost -= less;
      floor = Math.min(face.cost, Math.max(floor, 1));
    }
  }
  const selfCost = side === 'main' ? d.selfCost : d.twin?.selfCost;
  if (selfCost) {
    const sc = selfCost;
    const cnt = sc.perEvolveCost
      ? // 進化元が決まる前は、いちばん大きいコストの進化元を使う前提で数える
        (state.evolveCostHint ?? bestEvolveTotal(state, reg, player, iid, (x) => def(state, reg, x).cost))
      : sc.perEvolve
        ? (state.evolveCountHint ?? bestEvolveTotal(state, reg, player, iid, (x) => evolveCount(state, x, sc.perEvolveCards)))
        : countQuantity(state, reg, player, sc.per, true, iid);
    cost -= sc.amount * Math.floor(cnt / sc.unit);
    for (const x of sc.extra ?? []) cost -= x.amount * Math.floor(countQuantity(state, reg, player, x.per, true, iid) / x.unit);
    floor = Math.min(face.cost, Math.max(floor, sc.min));
  }
  // ハイパーエナジー：コストが異なるクリーチャーを1体タップするごとに2少なくする（コストは0以下にならない）
  if (sacrifice.length && usesHyperEnergy(state, reg, iid, side)) {
    const per = tapDiscount(state, reg, iid);
    cost -= per ? per * sacrifice.length : 2 * new Set(sacrifice.map((b) => def(state, reg, b).cost)).size;
    floor = Math.min(face.cost, Math.max(floor, 1));
  } else if (sacrifice.length) {
    // ササゲール：破壊するクリーチャーのササゲールの数だけ少なくする（コストは0以下にならない）
    cost -= sacrifice.reduce((a, b) => a + (keywords(state, reg, b).sasageru ?? 0), 0);
    floor = Math.min(face.cost, Math.max(floor, 1));
  }
  return Math.max(floor, Math.min(face.cost, civFloor(face.civilizations)), cost);
}

/** コストを少なくしても、必要な文明の数より下にはならない（1枚のマナで出せる文明は1つ） */
function civFloor(civs: Civilization[]): number {
  return new Set(civs.filter((c) => c !== 'zero')).size;
}

/** 進化元1体を何枚と数えるか（cards なら下にあるカードも） */
export function evolveCount(state: GameState, iid: string, cards?: boolean): number {
  return cards ? 1 + state.cards[iid].under.length : 1;
}

/** 進化元を選ぶ前の見込み：選べる中でいちばん軽減が大きくなる進化元の合計 */
function bestEvolveTotal(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, value: (x: string) => number): number {
  const spec = multiEvolveSpec(def(state, reg, iid));
  const values = (spec ? evolveSourceCandidates(state, reg, player, iid) : evolutionBases(state, reg, player, iid)).map(value).sort((a, b) => b - a);
  return values.slice(0, spec ? (spec.atLeast ? values.length : spec.count) : 1).reduce((a, b) => a + b, 0);
}

/** 「好きな数タップし、1体につきN少なくする」呪文の軽減（なければ undefined＝通常のハイパーエナジー） */
export function tapDiscount(state: GameState, reg: CardRegistry, iid: string): number | undefined {
  if (def(state, reg, iid).type !== 'spell') return undefined;
  for (const a of activeStatics(state, reg)) if (a.static.type === 'spellHyperEnergy' && a.static.perTap && a.controller === state.cards[iid].owner) return a.static.perTap;
  return undefined;
}
/** ハイパーエナジーを持つカードか（このカードを使う時、コストが異なる自分のクリーチャーをタップしてコストを少なくできる） */
export function usesHyperEnergy(state: GameState, reg: CardRegistry, iid: string, side: 'main' | 'twin' = 'main'): boolean {
  if (side !== 'main') return false;
  const d = def(state, reg, iid);
  if (d.keywords?.hyperEnergy) return true;
  const owner = state.cards[iid].owner;
  return d.type === 'spell' && activeStatics(state, reg).some((a) => a.static.type === 'spellHyperEnergy' && a.controller === owner && !state.usedThisTurn?.includes(`she:${a.source}`));
}

/**
 * カードを使う時にコストを少なくするために使える自分のクリーチャー。
 * ササゲール：ディスペクターを召喚する時に破壊できるクリーチャー／ハイパーエナジー：タップできるアンタップのクリーチャー
 */
export function sasageruCandidates(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, side: 'main' | 'twin' = 'main'): string[] {
  if (side !== 'main') return [];
  if (usesHyperEnergy(state, reg, iid, side)) return battleCards(state, reg, player).filter((b) => b !== iid && !state.cards[b].tapped);
  const d = def(state, reg, iid);
  if (!isCreatureType(d.type) || !d.races.some((r) => r.includes('ディスペクター'))) return [];
  // 「このエレメントを破壊する」：タマシードのササゲールも使える
  return battleAndFields(state, reg, player).filter((b) => b !== iid && (keywords(state, reg, b).sasageru ?? 0) > 0);
}

/**
 * ササゲールを使わないと払えない時に、破壊するクリーチャーを少なく選ぶ（ササゲールの数が大きいものから）。
 * 使わずに払えるなら []、使っても払えなければ null
 */
export function minimalSacrifice(state: GameState, reg: CardRegistry, player: PlayerId, iid: string): string[] | null {
  if (choosePayment(state, reg, player, iid) !== null) return [];
  const hyper = usesHyperEnergy(state, reg, iid);
  const cands = [...sasageruCandidates(state, reg, player, iid)].sort((a, b) => (keywords(state, reg, b).sasageru ?? 0) - (keywords(state, reg, a).sasageru ?? 0));
  const chosen: string[] = [];
  for (const c of cands) {
    // ハイパーエナジーはコストが異なるクリーチャーだけ数える
    if (hyper && chosen.some((x) => def(state, reg, x).cost === def(state, reg, c).cost)) continue;
    chosen.push(c);
    if (choosePayment(state, reg, player, iid, undefined, 'main', chosen) !== null) return chosen;
  }
  return null;
}

/** このプレイヤーが、このターンにこれ以上クリーチャーを出せない／呪文を唱えられないなら理由を返す（「各ターン1体までしか」） */
export function playLimitReached(state: GameState, reg: CardRegistry, player: PlayerId, what: 'spell' | 'creature' | 'attack' | 'block' | 'play'): string | null {
  const P = state.players[player];
  const used = (what === 'play' ? (P.playedThisTurn ?? []).filter((x) => state.cards[x] && ['creature', 'evolution', 'spell'].includes(def(state, reg, x).type)).length : what === 'spell' ? P.spellsThisTurn : what === 'creature' ? P.creaturesThisTurn : what === 'attack' ? P.attacksThisTurn : P.blocksThisTurn) ?? 0;
  for (const a of activeStatics(state, reg)) {
    const s = a.static;
    if (s.type !== 'playLimit' || s.what !== what || (s.ownTurnOnly && state.activePlayer !== player)) continue;
    const hit = s.who === 'both' || (s.who === 'self') === (a.controller === player);
    if (hit && used >= s.max) return `${def(state, reg, a.source).name} の効果で、このターンはこれ以上${{ spell: '呪文を唱えられません', creature: 'クリーチャーを出せません', play: 'カードを使えません', attack: '攻撃できません', block: 'ブロックできません' }[what]}`;
  }
  return null;
}

/** 召喚・呪文の禁止を受けているなら理由を返す */
/** クロスギアか */
/** オーラか（自分のクリーチャーに付けて、書かれたパワーを加える） */
export function isAura(d: CardDefinition | undefined): boolean {
  return !!d && d.type === 'field' && /オーラ/.test(d.typeLabel ?? '');
}

/** 進化クロスギアを上に置ける自分のクロスギア */
export function gearEvolutionBases(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, filter: CardFilter): string[] {
  return state.players[player].zones.battle.filter((b) => isCrossGear(reg[state.cards[b].cardId]) && matchFilter(state, reg, b, filter, iid));
}

export function isCrossGear(d: CardDefinition | undefined): boolean {
  return !!d && /クロスギア/.test(d.typeLabel ?? '');
}

/** GRクリーチャーか（超GRゾーンで始まり、バトルゾーンを離れたら超GRゾーンの下に戻る） */
export function isGrCard(d: CardDefinition | undefined): boolean {
  return !!d && /GR/.test(d.typeLabel ?? '');
}

/** クロスギア gear を、自分のクリーチャー target にクロスできるか（コストを支払える・自分のメインステップ） */
export function canCross(state: GameState, reg: CardRegistry, player: PlayerId, gear: string, target: string): boolean {
  if (!isIdle(state) || state.activePlayer !== player) return false;
  if (state.phase !== 'charge' && state.phase !== 'main') return false;
  const g = state.cards[gear];
  if (!g || g.owner !== player || g.zone !== 'battle' || !isCrossGear(reg[g.cardId])) return false;
  if (g.equippedTo === target || !battleCards(state, reg, player).includes(target)) return false;
  return crossPayment(state, reg, player, gear, target) !== null;
}

/** 山札の上から1枚目が表向きなら、そのカード（《ラグーン・マーメイド》） */
export function openDeckTop(state: GameState, reg: CardRegistry, player: PlayerId): string | undefined {
  return activeStatics(state, reg).some((a) => a.static.type === 'openDeckTops') ? state.players[player].zones.deck.at(-1) : undefined;
}

/** 「このクリーチャーは離れない」「破壊以外の方法で離れない」：いまバトルゾーンを離れられないか */
export function cannotLeaveNow(state: GameState, reg: CardRegistry, iid: string, destroy: boolean, to?: GameState['cards'][string]['zone']): boolean {
  const inst = state.cards[iid];
  if (!inst || inst.zone !== 'battle') return false;
  const kw = keywords(state, reg, iid);
  // 「パワーが0以下の間離れない」「パワーが0以下の間破壊されず」
  if ((kw.stayAtZeroPower || (kw.immortalAtZeroPower && destroy)) && power(state, reg, iid) <= 0) return true;
  if (kw.stayUnlessGrave && to !== undefined && to !== 'graveyard') return true;
  return !!kw.cannotLeave || (!!kw.indestructible && destroy) || (!!kw.cannotLeaveExceptDestroy && !destroy);
}

/** カワイさ */
export function cuteness(state: GameState, reg: CardRegistry, iid: string): number {
  const kw = keywords(state, reg, iid);
  return (kw.cute ?? 0) + (kw.cutePerUnder ? state.cards[iid].under.length : 0);
}

/** 「自分はゲームに負けない」：そのプレイヤーがいま負けないか（deckOut: 山札切れで負ける時） */
export function cannotLose(state: GameState, reg: CardRegistry, player: PlayerId, deckOut: boolean, byAttack = false): string | null {
  for (const a of activeStatics(state, reg)) {
    const s = a.static;
    if (s.type !== 'cannotLose' || (s.deckOutOnly && !deckOut) || (s.exceptAttack && byAttack)) continue;
    if (s.who === 'both' || (s.who === 'self') === (a.controller === player)) return a.source;
  }
  return null;
}

/** 「相手の呪文の効果やクリーチャーの能力によって、自分の手札は捨てられない」 */
export function handProtected(state: GameState, reg: CardRegistry, player: PlayerId): string | null {
  return activeStatics(state, reg).find((a) => a.static.type === 'handProtected' && a.controller === player)?.source ?? null;
}

/** 「可能なら毎ターン攻撃する」：まだ攻撃できるのに攻撃していないクリーチャー */
export function forcedAttackers(state: GameState, reg: CardRegistry, player: PlayerId): string[] {
  const once = !state.players[player].attacksThisTurn && battleCards(state, reg, player === 0 ? 1 : 0).some((x) => keywords(state, reg, x).foeMustAttackOnce);
  return battleCards(state, reg, player).filter((iid) => (once || keywords(state, reg, iid).mustAttack) && attackTargets(state, reg, player, iid).length > 0);
}

/** 持ち主の墓地にある呪文のどれかと、同じ文明を持つか */
export const sharesGraveSpellCiv = (state: GameState, reg: CardRegistry, owner: PlayerId, civs: CardDefinition['civilizations']): boolean =>
  state.players[owner].zones.graveyard.some((x) => {
    const d = baseDef(state, reg, x);
    const face = d.type === 'spell' ? d : d.twin;
    return !!face && face.civilizations.some((c) => c !== 'zero' && civs.includes(c));
  });

/** 「〜を出せない」：このクリーチャーをバトルゾーンに出せない理由（出せるなら null） */
export function entryBlocked(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, summoned = false, free = false): string | null {
  for (const a of activeStatics(state, reg)) {
    const s = a.static;
    if (s.type === 'noHyperspatialEntry') {
      const x = state.cards[iid];
      if (x && a.controller !== player && (x.zone === 'hyperspatial' || state.players[player].zones.hyperspatial.some((h) => def(state, reg, h).name === def(state, reg, iid).name))) return `${def(state, reg, a.source).name} の効果で出せません`;
      continue;
    }
    if (s.type !== 'cannotEnter') continue;
    if ((s.ownTurnOnly && state.activePlayer !== player) || (s.exceptSummon && summoned) || (s.freeOnly && !free)) continue;
    if (s.fromZones && !s.fromZones.includes(state.cards[iid].zone)) continue;
    const hit = s.who === 'both' || (s.who === 'self') === (a.controller === player);
    // 「自分のエグザイル・クリーチャーの持つ、エグザイル・クリーチャーを出せないようにする能力を無視する」
    const exile = s.filter?.typeLabelIncludes === 'エグザイル' && a.controller === player && [...state.players[player].zones.hand, ...state.players[player].zones.battle].some((x) => baseDef(state, reg, x).keywords?.ignoreExileLock);
    if (hit && !exile && a.source !== iid && matchFilter(state, reg, iid, s.filter, a.source, true)) return `${def(state, reg, a.source).name} の効果で出せません`;
  }
  return null;
}

/** 「相手はコスト5以下の、クリーチャーではないカードを使えない」：このカード（の、その面）を使えないなら理由を返す。コストを支払わずに使う時も見る */
export function useBlocked(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, side: 'main' | 'twin' = 'main'): string | null {
  const d = def(state, reg, iid);
  const face = playFace(d, side);
  for (const a of activeStatics(state, reg)) {
    const s = a.static;
    if (s.type === 'castOnlyFromHand' && face.type === 'spell' && a.controller !== player && state.cards[iid].zone !== 'hand') return `${def(state, reg, a.source).name} の効果で、手札以外から呪文を唱えられません`;
    if (s.type === 'cannotCastFromGrave' && face.type === 'spell' && (s.who === 'both' || a.controller !== player) && state.cards[iid].zone === 'graveyard') return `${def(state, reg, a.source).name} の効果で、墓地から呪文を唱えられません`;
    if (s.type !== 'cannotUse') continue;
    if (s.nonCreature && isCreatureType(face.type)) continue;
    // 呪文を唱えられなくする効果を無視するカード（卍 新世壊 卍など）
    if (face.type === 'spell' && (d.keywords?.ignoreCastLocksSelf || activeStatics(state, reg).some((x) => x.static.type === 'ignoreCastLocks' && x.controller === player && matchFace(face, d, x.static.filter)))) continue;
    const hit = s.who === 'both' || (s.who === 'self') === (a.controller === player);
    // 「自分の手札の枚数以下のコストを持つ〜を実行できない」：matchFace は枚数を見ない
    if (s.filter?.maxCostCount && face.cost > countQuantity(state, reg, a.controller, s.filter.maxCostCount, true, a.source)) continue;
    if (hit && matchFace(face, d, s.filter)) return `${def(state, reg, a.source).name} の効果で、${face.name} は使えません`;
  }
  return null;
}

/** クロスギア gear を target にコストを支払わずにクロスできるか（「このクロスギアをコストを支払わずにサムライ・クリーチャーにクロスしてもよい」） */
export function freeCross(state: GameState, reg: CardRegistry, gear: string, target: string): boolean {
  return activeStatics(state, reg).some((a) => a.static.type === 'freeCross' && (a.static.allOwn ? a.controller === state.cards[gear].owner : a.static.onHost ? state.cards[a.source]?.equippedTo === target && a.source !== gear : a.static.onlySelf ? a.source === target : a.source === gear && matchFilter(state, reg, target, a.static.filter, gear)));
}

/** クロスするのに支払うコスト */
export function crossCost(state: GameState, reg: CardRegistry, player: PlayerId, gear: string, target: string): number {
  if (freeCross(state, reg, gear, target)) return 0;
  // 使うコストの増減（costMod）はジェネレートだけ。クロスは crossDiscount で下げる
  const cost = def(state, reg, gear).cost;
  let less = 0;
  for (const a of activeStatics(state, reg)) {
    const s = a.static;
    if (s.type === 'crossDiscount' && (s.allOwn ? a.controller === player : a.source === (s.on === 'gear' ? gear : target)) && matchFilter(state, reg, target, s.filter, a.source)) less += s.amount;
  }
  return less ? Math.max(Math.min(cost, 1), cost - less) : cost;
}

/** クロスの支払いに使うマナ（払えなければ null） */
export function crossPayment(state: GameState, reg: CardRegistry, player: PlayerId, gear: string, target: string, preferred?: string[]): string[] | null {
  if (freeCross(state, reg, gear, target)) return [];
  const alt = def(state, reg, gear).keywords?.crossAltCost;
  if (alt && crossCost(state, reg, player, gear, target) > alt.cost) {
    const paid = payMana(state, reg, player, alt.cost, [alt.civ], preferred, gear);
    if (paid) return paid;
  }
  return payMana(state, reg, player, crossCost(state, reg, player, gear, target), def(state, reg, gear).civilizations, preferred, gear);
}

export function playRestriction(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, side: 'main' | 'twin' = 'main', /** キング・セルを合体して使う */ combined = false): string | null {
  if (state.usedThisTurn?.includes(`silence:${player}`) && playFace(def(state, reg, iid), side).type === 'spell') return '攻撃中の能力で、呪文を唱えられません';
  const d = def(state, reg, iid);
  // 合体して召喚する時は、合体した面だけを見る
  const face = combined && d.kingForm ? { ...playFace(d, side), ...d.kingForm, type: 'creature' as const, abilities: d.kingForm.abilities ?? [] } : playFace(d, side);
  if (side === 'main' && (d.keywords?.cannotBeSummoned || (d.keywords?.noSummonFromHand && state.cards[iid].zone === 'hand'))) return 'このクリーチャーは召喚できません';
  if (d.typeLabel === '土地') return '土地は使えません（マナゾーンに置いて使います）';
  if (!combined && d.typeLabel === 'キング・セル') return 'キング・セルは単独では使えません';
  if (!combined && side === 'main' && d.type === 'cell') return 'ディメンジョン・セルは単独では使えません';
  if (d.typeLabel?.startsWith('零龍')) return '零龍カードは使えません（ゲーム開始時にバトルゾーンに置きます）';
  if (side === 'twin' && d.twin?.missing) return '呪文側のデータが公式サイトにありません';
  // オーラは付ける自分のクリーチャーがいないと使えない
  if (side === 'main' && isAura(d) && !battleCards(state, reg, player).length && !state.players[player].zones.grZone.length) return 'オーラを付ける自分のクリーチャーがいません';
  if (d.keywords?.gearEvolve && !gearEvolutionBases(state, reg, player, iid, d.keywords.gearEvolve).length) return '上に置く自分のクロスギアがありません';
  // 城（G城）は呪文として数えない（呪文の回数制限・「呪文を唱えられない」に当たらない）
  const spell = face.type === 'spell' && !isCastleDef(d);
  const only = side === 'main' ? d.keywords?.castCondition : undefined;
  if (only && !evalCondition(state, reg, player, only, false, iid)) return 'この呪文を唱える条件を満たしていません';
  const need = side === 'main' ? d.keywords?.castRequires : undefined;
  if (need && !battleCards(state, reg, player).some((x) => matchFilter(state, reg, x, need))) return 'この呪文を唱えるために破壊するクリーチャーがいません';
  if (spell || isCreatureType(face.type)) {
    const limit = playLimitReached(state, reg, player, spell ? 'spell' : 'creature') ?? playLimitReached(state, reg, player, 'play');
    if (limit) return limit;
  }
  if (isCreatureType(face.type) && d.keywords?.summonNeedsSpellCast && !state.players[player].spellsThisTurn) return 'このターン、呪文を唱えていないので召喚できません';
  if (isCreatureType(face.type) && d.keywords?.summonNeedsNonCreaturePlayed && !(state.players[player].playedThisTurn ?? []).some((x) => state.cards[x] && !isCreatureType(def(state, reg, x).type)))
    return 'このターン、クリーチャーではないカードを実行していないので召喚できません';
  if (isCreatureType(face.type)) {
    const blocked = entryBlocked(state, reg, player, iid);
    if (blocked) return blocked;
  }
  const used = useBlocked(state, reg, player, iid, side);
  if (used) return used;
  for (const a of activeStatics(state, reg)) {
    const s = a.static;
    if (s.type !== 'cannotSummon' && s.type !== 'cannotCast') continue;
    // 支払わない場合だけの禁止は freeCastLocked で調べる
    if (s.freeOnly) continue;
    // 「呪文を唱えられない」は呪文だけ、「召喚できない」はクリーチャーだけ（タマシード・フィールドなどには効かない）
    if (s.type === 'cannotSummon' ? !isCreatureType(face.type) : !spell) continue;
    // 卍 新世壊 卍：「自分の魔導具呪文を唱えられなくする能力を無視する」
    if (s.type === 'cannotCast' && (d.keywords?.ignoreCastLocksSelf || activeStatics(state, reg).some((x) => x.static.type === 'ignoreCastLocks' && x.controller === player && matchFace(face, d, x.static.filter)))) continue;
    const hit = s.who === 'both' || (s.who === 'self') === (a.controller === player);
    if (s.filter?.maxCostCount && face.cost > countQuantity(state, reg, a.controller, s.filter.maxCostCount, true, a.source)) continue;
    if (s.filter?.costBelowCount && face.cost >= countQuantity(state, reg, a.controller, s.filter.costBelowCount, true, a.source)) continue;
    if (s.filter?.sharesCivOwnerGraveSpell && !sharesGraveSpellCiv(state, reg, player, face.civilizations)) continue;
    if (s.type === 'cannotCast' && s.namedInGrave && !state.players[player].zones.graveyard.some((g) => def(state, reg, g).name === face.name && matchFilter(state, reg, g, s.namedInGrave))) continue;
    if (hit && matchFace(face, d, s.filter)) return `${def(state, reg, a.source).name} の効果で${s.type === 'cannotSummon' ? '召喚' : '呪文を唱えることが'}できません`;
  }
  return null;
}

/** 「コストを支払わずに呪文を唱えられない」 */
export function freeCastLocked(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, side: 'main' | 'twin'): string | null {
  const d = def(state, reg, iid);
  const face = playFace(d, side);
  const creature = isCreatureType(face.type);
  if (!creature && (face.type !== 'spell' || isCastleDef(d))) return null;
  const type = creature ? 'cannotSummon' : 'cannotCast';
  const a = activeStatics(state, reg).find((x) => x.static.type === type && x.static.freeOnly && (x.static.who === 'both' || (x.static.who === 'self') === (x.controller === player)));
  return a ? `${def(state, reg, a.source).name} の効果で、コストを支払わずに${creature ? '召喚でき' : '唱えられ'}ません` : null;
}

// ───────────────────────── 攻撃・ブロック ─────────────────────────

export function isSummoningSick(state: GameState, reg: CardRegistry, iid: string): boolean {
  const inst = state.cards[iid];
  const d = def(state, reg, iid);
  // 進化クリーチャー（NEO進化で重ねたものを含む）は召喚酔いしない
  if (keywords(state, reg, iid).speedAttacker || d.type === 'evolution' || inst.under.length > 0) return false;
  return inst.enteredTurn >= state.turn;
}

/** 攻撃可能なクリーチャーか（状態・召喚酔い・攻撃制限） */
export function canAttackWith(state: GameState, reg: CardRegistry, player: PlayerId, iid: string): boolean {
  return cached(state, `ca:${player}:${iid}`, () => canAttackWithImpl(state, reg, player, iid));
}

function canAttackWithImpl(state: GameState, reg: CardRegistry, player: PlayerId, iid: string): boolean {
  const inst = state.cards[iid];
  if (!inst || inst.owner !== player || inst.zone !== 'battle' || inst.tapped) return false;
  if (!battleCards(state, reg, player).includes(iid)) return false;
  const kw = keywords(state, reg, iid);
  if (kw.cannotAttack && !kw.attackPlayersAnyway && !kw.ignoreCannotAttack) return false;
  if (kw.discardToAttack && state.players[player].zones.hand.length < kw.discardToAttack) return false;
  if (kw.destroyOthersToAttack && battleCards(state, reg, player).filter((b) => b !== iid && isCreatureType(def(state, reg, b).type)).length < kw.destroyOthersToAttack) return false;
  if (kw.tapOthersToAttack && battleCards(state, reg, player).filter((b) => b !== iid && !state.cards[b].tapped).length < kw.tapOthersToAttack) return false;
  // 裏返る前の最終禁断フィールド：自分はコマンド・イニシャルズ・名前に《禁断》とあるクリーチャーでしか攻撃できない
  if (state.players[player].zones.battle.some((b) => !state.cards[b].flipped && !!reg[state.cards[b].cardId]?.forbidden?.final)) {
    const d = def(state, reg, iid);
    if (!d.races.some((r) => r.includes('コマンド') || r.includes('イニシャルズ')) && !d.name.includes('禁断')) return false;
  }
  // 「相手は各ターン1度しか、クリーチャーで攻撃できない」
  if (playLimitReached(state, reg, player, 'attack')) return false;
  // 「出たターンに攻撃できない」：スピードアタッカー・マッハファイターがあっても
  if (kw.noAttackOnEnterTurn && inst.enteredTurn >= state.turn && !kw.attackPlayersAnyway) return false;
  if (kw.speedAttacker && inst.enteredTurn >= state.turn && activeStatics(state, reg).some((a) => a.static.type === 'speedAttackersWait')) return false;
  // マッハファイターは出たターンでもクリーチャーを攻撃できる（「出したターン、アンタップしているクリーチャーを攻撃できる」「出たターン、相手プレイヤーを攻撃できる」も）
  return !isSummoningSick(state, reg, iid) || !!kw.attackPlayersAnyway || ((!!kw.machFighter || !!kw.untappedTargetsOnEnterTurn || !!kw.attackPlayersOnEnterTurn || !!kw.attackEvenOnEnterTurn) && inst.enteredTurn === state.turn);
}

export function attackTargets(state: GameState, reg: CardRegistry, player: PlayerId, iid: string): AttackTarget[] {
  return cached(state, `at:${player}:${iid}`, () => {
    const only = keywords(state, reg, iid).attackOnly;
    const creatureOnly = keywords(state, reg, iid).creatureTargetOnly;
    const out = attackTargetsImpl(state, reg, player, iid).filter((t) => !creatureOnly || t.kind === 'player' || matchFilter(state, reg, t.iid, creatureOnly)).filter((t) => !only || (t.kind === 'player' ? !!keywords(state, reg, iid).attackPlayersAnyway : matchFilter(state, reg, t.iid, only)));
    const face = out.filter((t) => t.kind === 'player');
    // 《焔の下の力持ち ワーゲン》：表向きのシールドがある間は、相手プレイヤーを攻撃する
    const lured = state.players[other(player)].zones.shield.some((x) => state.cards[x].faceUp && def(state, reg, x).keywords?.shieldLure);
    return face.length && (lured || keywords(state, reg, iid).mustTargetPlayer) ? face : out;
  });
}

function attackTargetsImpl(state: GameState, reg: CardRegistry, player: PlayerId, iid: string): AttackTarget[] {
  if (!canAttackWith(state, reg, player, iid)) return [];
  const base = keywords(state, reg, iid);
  const kw = base.ignoreCannotAttackPlayers ? { ...base, cannotAttackPlayers: false } : base;
  const machOnly = isSummoningSick(state, reg, iid);
  if (machOnly && kw.attackEvenOnEnterTurn && !kw.machFighter && !kw.untappedTargetsOnEnterTurn && !kw.attackPlayersOnEnterTurn) {
    const even: AttackTarget[] = !kw.cannotAttackPlayers && state.players[other(player)].zones.shield.length % 2 === 0 ? [{ kind: 'player' }] : [];
    return [...even, ...battleCards(state, reg, other(player)).filter((t) => state.cards[t].tapped && def(state, reg, t).cost % 2 === 0 && !cannotBeAttacked(state, reg, t)).map((t): AttackTarget => ({ kind: 'creature', iid: t }))];
  }
  const out: AttackTarget[] = [];
  // 「自分は、このクリーチャーよりパワーが小さいクリーチャーに攻撃されない」
  const shielded = activeStatics(state, reg).some((a) => a.static.type === 'protectFromWeaker' && a.controller === other(player) && (a.static.below !== undefined ? power(state, reg, iid) < a.static.below : state.cards[a.source]?.zone === 'battle' && power(state, reg, iid) < power(state, reg, a.source)));
  if ((kw.attackPlayersAnyway || (!kw.cannotAttackPlayers && (!machOnly || kw.attackPlayersOnEnterTurn))) && !shielded) out.push({ kind: 'player' });
  if (kw.cannotAttackCreatures) return out;
  // attackPlayersAnyway だけで攻撃できるなら、クリーチャーは攻撃できない
  if (kw.attackPlayersAnyway && (kw.cannotAttack || (kw.noAttackOnEnterTurn && state.cards[iid].enteredTurn >= state.turn))) return out;
  // 「出たターン、相手プレイヤーを攻撃できる」だけなら、出たターンはクリーチャーを攻撃できない
  if (machOnly && !kw.machFighter && !kw.untappedTargetsOnEnterTurn) return out;
  for (const t of battleCards(state, reg, other(player))) {
    if (cannotBeAttacked(state, reg, t)) continue;
    // 「ドラゴンだけが、このクリーチャーを攻撃できる」
    const only = keywords(state, reg, t).attackedOnlyByRace;
    if (only && !hasRace(def(state, reg, iid), only)) continue;
    if (kw.attackUntappedRace && !state.cards[t].tapped && !machOnly && hasRace(def(state, reg, t), kw.attackUntappedRace)) {
      out.push({ kind: 'creature', iid: t });
      continue;
    }
    // 「これよりコストが小さいクリーチャーに攻撃されない」
    if (keywords(state, reg, t).notAttackedByStronger && power(state, reg, iid) > power(state, reg, t)) continue;
    if (keywords(state, reg, t).cannotBeAttackedBySmallerCost && def(state, reg, iid).cost < def(state, reg, t).cost) continue;
    // 「パワー2000以下のクリーチャーに攻撃またはブロックされない」
    const immune = keywords(state, reg, t).immuneToPowerAtMost;
    if (immune !== undefined && power(state, reg, iid) <= immune) continue;
    const notBy = keywords(state, reg, t).notAttackedBy;
    if (notBy && matchFilter(state, reg, iid, notBy, t)) continue;
    // 飛行：「飛行」を持たないクリーチャーから攻撃されない
    if (keywords(state, reg, t).flying && !kw.flying) continue;
    // 「出したターン、アンタップしているクリーチャーを攻撃できる」：出たターンはアンタップのクリーチャーだけ
    if (machOnly && !kw.machFighter) {
      if (!state.cards[t].tapped) out.push({ kind: 'creature', iid: t });
      continue;
    }
    // マッハファイター：出たターンはアンタップのクリーチャーも攻撃できる（スピードアタッカーを持っていても）
    if (state.cards[t].tapped || (state.cards[t].attackOpen?.turn === state.turn && state.cards[t].attackOpen?.except !== iid) || kw.attackUntapped || (kw.attackUntappedFilter && matchFilter(state, reg, t, kw.attackUntappedFilter, iid)) || keywords(state, reg, t).attackableUntapped || (kw.attackUntappedMatch && matchFilter(state, reg, t, kw.attackUntappedMatch, iid)) || (kw.attackUntappedMinPower !== undefined && power(state, reg, t) >= kw.attackUntappedMinPower) || kw.attackUntappedCivs?.some((civ) => def(state, reg, t).civilizations.includes(civ)) || machOnly || (kw.machFighter && state.cards[iid].enteredTurn === state.turn) || (kw.attackUntappedCrossed && gearsOn(state, reg, t).length)) out.push({ kind: 'creature', iid: t });
  }
  const preferred = kw.attackPreferred ? out.filter((t) => t.kind === 'creature' && matchFilter(state, reg, t.iid, kw.attackPreferred!)) : [];
  if (preferred.length) return preferred;
  // 「相手のクリーチャーが攻撃するなら、可能ならこのクリーチャーを攻撃する」：攻撃できるなら攻撃先はそれに限られる
  const firstAttack = (state.players[player].attacksThisTurn ?? 0) === 0;
  const lures = out.filter((t) => t.kind === 'creature' && (keywords(state, reg, t.iid).attackLure || (firstAttack && keywords(state, reg, t.iid).attackLureFirst)));
  if (lures.length) return lures;
  const creatureLures = out.filter((t) => t.kind === 'creature' && keywords(state, reg, t.iid).attackLureCreature);
  if (creatureLures.length) return out.filter((t) => t.kind !== 'creature' || creatureLures.includes(t));
  // 「各ターン、相手のクリーチャーがはじめて攻撃する時、可能ならクリーチャーを攻撃する」
  if (firstAttack && out.some((t) => t.kind === 'creature') && activeStatics(state, reg).some((a) => a.static.type === 'firstAttackCreature' && a.controller === other(player))) return out.filter((t) => t.kind === 'creature');
  if (out.some((t) => t.kind === 'creature' && keywords(state, reg, t.iid).attackShelter)) return out.filter((t) => t.kind !== 'player');
  if (kw.attackPowerAtMostIfAble !== undefined) {
    const small = out.filter((t) => t.kind === 'creature' && power(state, reg, t.iid) <= kw.attackPowerAtMostIfAble!);
    if (small.length) return small;
  }
  if (kw.attackPlayersIfAble && out.some((t) => t.kind === 'player')) return out.filter((t) => t.kind === 'player');
  // 「可能ならクリーチャーを攻撃する」：攻撃できるクリーチャーがいれば、プレイヤーは攻撃できない
  if (kw.attackCreaturesIfAble && out.some((t) => t.kind === 'creature')) return out.filter((t) => t.kind === 'creature');
  return out;
}

export function blockersFor(state: GameState, reg: CardRegistry, defender: PlayerId, attacker: string, forced?: string): string[] {
  const akw = keywords(state, reg, attacker);
  // 「攻撃先は変更されない」
  if (akw.fixedTarget) return [];
  const unblockable = !!akw.unblockable || (!!akw.unblockableVsCreature && state.combat?.target.kind === 'creature');
  const target = state.combat?.target;
  // 「各ターン1度しか、クリーチャーでブロックできない」：ガードマンはブロックではないので使える
  const blockLimited = !!playLimitReached(state, reg, defender, 'block');
  return battleCards(state, reg, defender).filter((b) => {
    const kw = keywords(state, reg, b);
    if (kw.untapGuard && state.cards[b].tapped) return true;
    if (kw.untapGuardOthers && state.cards[b].tapped && battleCards(state, reg, defender).some((x) => x !== b && state.cards[x].tapped)) return true;
    if (state.cards[b].tapped) return false;
    if (kw.cannotBlock) return false;
    if (kw.cannotBlockFilter && matchFilter(state, reg, attacker, kw.cannotBlockFilter)) return false;
    if (akw.immuneToPowerAtMost !== undefined && power(state, reg, b) <= akw.immuneToPowerAtMost) return false;
    // 飛行：「飛行」を持たないクリーチャーからブロックされない
    if (akw.flying && !kw.flying) return false;
    if (akw.unblockableByPowerAtMost !== undefined && !kw.superGuardman && !kw.guardman && power(state, reg, b) <= akw.unblockableByPowerAtMost) return false;
    if (akw.unblockableByLowerPower && !kw.superGuardman && !kw.guardman && power(state, reg, b) < power(state, reg, attacker)) return false;
    // 「このクリーチャーよりパワーが小さいクリーチャーにブロックされない」
    if (akw.unblockableBySmaller && !kw.superGuardman && !kw.guardman && power(state, reg, b) < power(state, reg, attacker)) return false;
    if (akw.unblockableBy && !kw.superGuardman && !kw.guardman && matchFilter(state, reg, b, akw.unblockableBy, attacker)) return false;
    // ガードマンは「ブロック」ではなく攻撃先の変更なので、ブロックされないクリーチャーにも使える
    if (kw.superGuardman) return true;
    if (kw.guardman && target?.kind === 'creature' && target.iid !== b) return true;
    return (!!kw.blocker || b === forced || (!!kw.blockerVs && matchFilter(state, reg, attacker, kw.blockerVs))) && !unblockable && !blockLimited;
  });
}

// ───────────────────────── 効果の対象・条件 ─────────────────────────

/** 効果の対象候補 */
/** クリーチャー以外（タマシード・フィールド）を指す条件か（「クリーチャーまたはタマシード」も） */
function wantsPermanent(f?: CardFilter): boolean {
  return !!f && ((!!f.cardType && isNonCreaturePermanent(f.cardType)) || !!f.anyOf?.some(wantsPermanent));
}

export function targetCandidates(state: GameState, reg: CardRegistry, controller: PlayerId, spec: TargetSpec, source?: string): string[] {
  const owners: PlayerId[] = spec.owner === 'self' ? [controller] : spec.owner === 'opponent' ? [other(controller)] : [controller, other(controller)];
  const zones = [spec.zone, ...(spec.extraZones ?? [])];
  // 「（両者の）一番パワーが小さいクリーチャー」：持ち主を問わず選ぶ時は、バトルゾーン全体で比べる
  if (spec.owner === 'any' && spec.filter?.extremePower) spec = { ...spec, filter: { ...spec.filter, extremeAmongBoth: true } };
  // 決まった相手（誘発の原因・直前に選んだカード）：まだそのゾーンにあるものだけ
  const fixed = spec.iids ?? (spec.ref === 'chosen' ? (state.lastChosen ?? []) : spec.ref === 'event' ? [] : null);
  if (fixed) {
    return fixed.filter((iid) => {
      const inst = state.cards[iid];
      if (!inst || (!spec.anyZone && !zones.includes(inst.zone as TargetSpec['zone'])) || !owners.includes(inst.owner)) return false;
      if (inst.zone === 'battle' && isIgnored(state, reg, iid)) return false;
      return !graveManaLocked(state, reg, iid) && matchFilter(state, reg, iid, spec.filter, source);
    });
  }
  const out: string[] = [];
  for (const o of owners) {
    for (const zone of zones) {
      // 「エレメント」「バトルゾーンにあるカード」・クリーチャー以外の種類の指定：フィールドなども選べる
      const inBattle = spec.element || wantsPermanent(spec.filter) || spec.filter?.typeLabelIncludes ? battleAndFields(state, reg, o) : battleCards(state, reg, o);
      // 「自身のカードをすべて」：バトルゾーンのカードを例外なく。ただし裏返る前の禁断の鼓動・最終禁断フィールドは「バトルゾーンを離れない」
      const all = () => state.players[o].zones.battle.filter((b) => !(reg[state.cards[b].cardId]?.forbidden && !state.cards[b].flipped));
      for (const iid of zone === 'battle' ? (spec.allCards ? all() : inBattle) : zoneList(state, o, zone)) {
        if (matchFilter(state, reg, iid, spec.filter, source) && !graveManaLocked(state, reg, iid)) out.push(iid);
      }
    }
  }
  return out;
}

/** 数を数える。noPower なら元のパワーで判定（常在効果の中から呼ぶ時の循環防止）。source は「他の」の判定用 */
/** シールドゾーンの表向きのカード（束の下にあるものも） */
export function faceUpShieldCards(state: GameState, player: PlayerId): string[] {
  return state.players[player].zones.shield.flatMap((x) => [x, ...state.cards[x].under]).filter((x) => state.cards[x].faceUp);
}

export function countQuantity(state: GameState, reg: CardRegistry, controller: PlayerId, q: Quantity, noPower = false, source?: string): number {
  if (q.shortOf !== undefined) return Math.max(0, q.shortOf - countQuantity(state, reg, controller, { ...q, shortOf: undefined }, noPower, source));
  const players: PlayerId[] = q.who === 'self' ? [controller] : q.who === 'opponent' ? [other(controller)] : [controller, other(controller)];
  if (q.castles) return players.reduce<number>((a, p) => a + castleShields(state, reg, p).filter((x) => isCastleDef(reg[state.cards[x].cardId])).length, 0);
  // フィールド・タマシードを数える時はクリーチャー以外も見る
  const inBattle = (p: PlayerId) => (q.withPermanents || wantsPermanent(q.filter) ? battleAndFields(state, reg, p) : battleCards(state, reg, p));
  // 裏返る前の最終禁断フィールドは、封印があってもフィールドとして数える（選ぶ対象にはならない）
  const finalFields = (p: PlayerId) =>
    q.filter?.cardType === 'field' ? state.players[p].zones.battle.filter((iid) => !state.cards[iid].flipped && !!reg[state.cards[iid].cardId]?.forbidden?.final) : [];
  // 「このクリーチャーの下にあるカード」
  // includeSource：「このクリーチャーに含まれるカード」＝下のカードとこのクリーチャー自身（バトルゾーンにある時）
  if (q.thisTurnLog) {
    const key = q.thisTurnLog === 'summoned' ? 'smn' : 'in';
    return players.reduce<number>((a, p) => a + (state.usedThisTurn ?? []).filter((k) => k.startsWith(`${key}:${p}:`)).map((k) => k.slice(key.length + 3)).filter((x) => state.cards[x] && !(q.exceptSource && x === source) && matchFilter(state, reg, x, q.filter, source, noPower)).length, 0);
  }
  if (q.linkedCards) return (source && state.cards[source]?.godLinks?.length) || 0;
  if (q.attackedCreatures) return new Set((state.usedThisTurn ?? []).filter((k) => k.startsWith('atk:'))).size;
  if (q.inChosen && q.distinctCivs) return new Set((state.lastChosen ?? []).filter((x) => state.cards[x]).flatMap((x) => def(state, reg, x).civilizations).filter((c) => c !== 'zero')).size;
  if (q.inChosen) return (state.lastChosen ?? []).reduce((a, x) => a + (state.cards[x]?.zone === 'battle' ? state.cards[x].under.length + 1 : 0), 0);
  if (q.attacksThisTurn) return players.reduce<number>((a, p) => a + (state.players[p].attacksThisTurn ?? 0), 0);
  if (q.discardedThisTurn) return players.reduce<number>((a, p) => a + (state.players[p].discardedThisTurn ?? 0), 0);
  // 「このターンに使った自分の呪文またはタマシード1枚につき」
  if (q.playedThisTurn) return players.reduce<number>((a, p) => a + (state.players[p].playedThisTurn ?? []).filter((x) => state.cards[x] && matchFilter(state, reg, x, q.filter)).length, 0);
  if (q.shieldsBrokenThisTurn) return players.reduce<number>((a, p) => a + (state.players[p].shieldsBrokenThisTurn ?? 0), 0);
  if (q.otherSpellsThisTurn) return Math.max(0, players.reduce<number>((a, p) => a + (state.players[p].spellsThisTurn ?? 0), 0) - 1);
  if (q.drawnThisTurn) return players.reduce<number>((a, p) => a + (state.players[p].drawnThisTurn ?? 0), 0);
  if (q.zone === 'under') {
    const inst = source ? state.cards[source] : undefined;
    if (!inst) return 0;
    return inst.under.filter((iid) => matchFilter(state, reg, iid, q.filter, source, noPower)).length + (q.includeSource && inst.zone === 'battle' ? 1 : 0);
  }
  const zones = [q.zone, ...(q.extraZones ?? [])].filter((z, i, a) => a.indexOf(z) === i) as Exclude<Quantity['zone'], 'under'>[];
  const hits = players.flatMap((p) => zones.flatMap((zone) => (zone === 'battle' ? [...inBattle(p), ...finalFields(p)] : zone === 'shield' && q.filter?.faceUp ? faceUpShieldCards(state, p) : zoneList(state, p, zone)).filter((iid) => matchFilter(state, reg, iid, q.filter, source, noPower))));
  // 「コストが異なる〜1体につき」：コストの種類の数
  if (q.distinctRaces) return new Set(hits.flatMap((iid) => def(state, reg, iid).races).filter((r) => r !== q.distinctRaces!.exceptRace)).size;
  if (q.distinctCivs) return new Set(hits.flatMap((iid) => def(state, reg, iid).civilizations).filter((c) => c !== 'zero')).size;
  if (q.sumCost) return players.flatMap((p) => (q.zone === 'battle' ? inBattle(p) : state.players[p].zones[q.zone as 'mana'])).filter((x) => matchFilter(state, reg, x, q.filter, source)).reduce((a, x) => a + def(state, reg, x).cost, 0);
  if (q.distinctTypes)
    return new Set(hits.map((iid) => { const d = def(state, reg, iid); return isCastleDef(d) ? 'castle' : d.type === 'evolution' ? 'creature' : d.type === 'field' ? (d.typeLabel?.match(/クロスギア|オーラ|Artifact|ドラグハート|デュエリスト/)?.[0] ?? 'field') : d.type; })).size;
  if (q.distinctCost) return new Set(hits.map((iid) => def(state, reg, iid).cost)).size;
  return hits.length;
}

export function evalCondition(state: GameState, reg: CardRegistry, controller: PlayerId, c: Condition, noPower = false, source?: string): boolean {
  switch (c.type) {
    case 'not':
      return !evalCondition(state, reg, controller, c.condition, noPower, source);
    case 'and':
      return c.conditions.every((x) => evalCondition(state, reg, controller, x, noPower, source));
    case 'or':
      return c.conditions.some((x) => evalCondition(state, reg, controller, x, noPower, source));
    case 'compare': {
      // shortcut: 「合計6つ以下」を見る条件はすべて鬼タイムとみなす。別の能力が同じ条件を使うようになったら印を付けて分ける
      if (c.op === '<=' && c.right === 6 && c.left.who === 'any' && c.left.zone === 'shield' && state.turnStatics.some((t) => t.static.type === 'oniTimeNow' && t.controller === controller)) return true;
      if (c.holy && state.turnStatics.some((t) => t.static.type === 'holyNow' && t.controller === controller)) return true;
      const l = countQuantity(state, reg, controller, c.left, noPower, source);
      const r = (typeof c.right === 'number' ? c.right : countQuantity(state, reg, controller, c.right, noPower, source)) + (c.rightPlus ?? 0);
      return c.op === '>' ? l > r : c.op === '>=' ? l >= r : c.op === '<' ? l < r : c.op === '<=' ? l <= r : l === r;
    }
    case 'enteredRaceThisTurn':
      return (state.players[controller].enteredNamesThisTurn ?? []).some((nm) => Object.values(reg).some((d) => d.name === nm && d.races?.some((r) => c.races.some((x) => r.includes(x)))));
    case 'enteredRaceCountThisTurn':
      return state.players.flatMap((p) => p.enteredNamesThisTurn ?? []).filter((nm) => Object.values(reg).some((d) => d.name === nm && d.races?.some((r) => c.races.some((x) => r.includes(x))))).length >= c.min;
    case 'deckTopAll': {
      const top = state.players[controller].zones.deck.slice(-c.count);
      return top.length === c.count && top.every((x) => matchFilter(state, reg, x, c.filter, source));
    }
    case 'attackedThisTurn':
      return !!source && state.cards[source]?.attackedTurn === state.turn;
    case 'linkedWith': {
      const inst = source ? state.cards[source] : undefined;
      if (!inst) return false;
      const names = [source!, ...(inst.godLinks ?? [])].map((x) => reg[state.cards[x]?.cardId]?.name);
      return c.names.every((n) => names.some((x) => x?.includes(n)));
    }
    case 'extraTurnNow':
      return !!state.inExtraTurn;
    case 'selfIsEvolution': {
      const inst = source ? state.cards[source] : undefined;
      if (!inst) return false;
      // NEO進化・G-NEO進化で重ねたクリーチャーも進化クリーチャー
      return def(state, reg, source!).type === 'evolution' || (inst.zone === 'battle' && inst.under.length > 0);
    }
    case 'summonedThisTurn':
      return (state.players[c.who === 'self' ? controller : other(controller)].summonsThisTurn ?? 0) > 0;
    case 'otherBrokeThisTurn':
      return (state.usedThisTurn ?? []).some((k) => k.startsWith(`broke:${controller}:`) && k !== `broke:${controller}:${source}`);
    case 'castThisTurn':
      return (state.players[c.who === 'self' ? controller : other(controller)].spellsThisTurn ?? 0) > 0;
    case 'turnTally': {
      const p = state.players[c.who === 'self' ? controller : other(controller)];
      const n =
        c.what === 'spells'
          ? (p.spellsThisTurn ?? 0)
          : c.what === 'summons'
          ? (p.summonsThisTurn ?? 0)
          : c.what === 'attacks'
          ? c.filter
            ? (state.usedThisTurn ?? []).filter((k) => k.startsWith(`atkn:${c.who === 'self' ? controller : other(controller)}:`)).map((k) => k.slice(7)).filter((x) => state.cards[x] && matchFilter(state, reg, x, c.filter, source, true)).length
            : (p.attacksThisTurn ?? 0)
          : c.what === 'fromHyper'
            ? (p.fromHyperThisTurn ?? 0)
            : c.what === 'draws'
            ? (p.drawnThisTurn ?? 0)
            : (p.playedThisTurn ?? []).filter((x) => state.cards[x] && matchFace(playFace(def(state, reg, x)), def(state, reg, x), c.filter)).length;
      return n >= c.min;
    }
    case 'chosenDistinctNames': {
      const names = (state.lastChosen ?? []).filter((x) => state.cards[x]).map((x) => def(state, reg, x).name);
      return names.length > 0 && new Set(names).size === names.length;
    }
    case 'didNot':
      return !state.lastDid;
    case 'leftBattleThisTurn':
      return (state.players[c.who === 'self' ? controller : other(controller)].leftBattleThisTurn ?? 0) >= c.min;
    case 'shieldLeftThisTurn':
      return (c.who ? [state.players[c.who === 'self' ? controller : other(controller)]] : state.players).some((p) => (p.shieldsLeftThisTurn ?? 0) >= (c.min ?? 1));
    case 'shieldBuriedThisTurn':
      return (state.players[controller].shieldBuriedThisTurn ?? []).some((x) => state.cards[x] && (!c.filter || matchFilter(state, reg, x, c.filter)));
    case 'gravePutThisTurn':
      return (c.who === 'any' ? state.players : [state.players[c.who === 'self' ? controller : other(controller)]]).some((p) => (p.gravePutThisTurn ?? 0) >= (c.min ?? 1));
    case 'enteredFreeThisTurn':
      return (state.players[c.who === 'self' ? controller : other(controller)].freeEntriesThisTurn ?? 0) > 0;
    case 'nthAttackThisTurn':
      return (state.players[state.activePlayer].attacksThisTurn ?? 0) === c.n;
    case 'enteredNamedThisTurn':
      return (state.players[c.who === 'self' ? controller : other(controller)].enteredNamesThisTurn ?? []).some((nm) => nm.replace(/\s/g, '').includes(c.name.replace(/\s/g, '')));
    case 'firstAttackThisTurn':
      return (state.players[state.activePlayer].attacksThisTurn ?? 0) === 1;
    case 'crossed': {
      const gears = [...state.players[0].zones.battle, ...state.players[1].zones.battle].filter((b) => state.cards[b].equippedTo && isCrossGear(reg[state.cards[b].cardId]));
      return c.any ? gears.some((b) => state.cards[state.cards[b].equippedTo!]?.owner === controller) : !!source && (state.cards[source]?.zone === 'battle' ? gears.filter((b) => state.cards[b].equippedTo === source) : (state.cards[source]?.formerGears ?? [])).length >= (c.min ?? 1);
    }
    case 'entry': {
      const who = c.self ? source : c.iid;
      const inst = who ? state.cards[who] : undefined;
      if (!inst || inst.zone !== 'battle') return false;
      if (c.summoned !== undefined && !!inst.enteredBySummon !== c.summoned) return false;
      if (c.from && !(inst.enteredFrom && c.from.includes(inst.enteredFrom))) return false;
      if (c.notFrom && inst.enteredFrom && c.notFrom.includes(inst.enteredFrom)) return false;
      return true;
    }
    case 'castByName':
      return !!source && !!state.usedThisTurn?.some((k) => k.startsWith(`castby:${source}:`) && reg[state.cards[k.split(':')[2]]?.cardId]?.name.includes(c.name));
    case 'godLinked':
      return !!source && !!state.cards[source]?.godLinks?.length;
    case 'shieldForce': {
      const sf = source ? state.cards[source]?.shieldForce : undefined;
      return !!sf && state.cards[sf]?.zone === 'shield';
    }
    case 'selfPower': {
      if (noPower || !source || state.cards[source]?.zone !== 'battle') return false;
      const p = power(state, reg, source);
      return c.op === '>' ? p > c.value : c.op === '>=' ? p >= c.value : p <= c.value;
    }
    case 'paidWithRace':
      return !!source && !!state.cards[source]?.paidRaces?.some((r) => r.includes(c.race));
    case 'hadUnderCost':
      return !!source && !!state.cards[source]?.underCosts?.includes(c.cost);
    case 'selfNotBrokeThisTurn':
      return !state.usedThisTurn?.includes(`broke:${controller}:${source}`);
    case 'leftAsEvolution':
      return !!source && !!state.cards[source]?.leftEvolved;
    case 'deckTopFaceUp': {
      const top = state.players[controller].zones.deck.at(-1);
      return !!top && state.cards[top].faceUp === true && state.activePlayer === controller;
    }
    case 'summonedCivThisTurn':
      return !!state.usedThisTurn?.includes(`summonedciv:${controller}:${c.civ}`);
    case 'suzakuZones': {
      const z = state.players[controller].zones;
      const kinds = [z.hand.some((x) => x !== source), z.shield.length > 0, z.battle.some((x) => isCreatureType(reg[state.cards[x].cardId].type)), z.battle.some((x) => reg[state.cards[x].cardId].type === 'tamaseed')];
      return kinds.filter(Boolean).length >= c.min;
    }
    case 'godLinkCount':
      return (c.self ? (source && state.cards[source]?.zone === 'battle' ? [source] : []) : battleCards(state, reg, controller)).some((b) => (state.cards[b].godLinks?.length ?? 0) + 1 >= c.min);
    case 'selfMatches':
      return !!source && matchFilter(state, reg, source, c.filter, source, noPower);
    case 'attackingPlayer':
      return state.combat?.target.kind === 'player' || (!!c.beforeBlock && !!state.combat?.playerBlocked);
    case 'shieldAddedThisTurn':
      return (state.players[c.who === 'self' ? controller : other(controller)][c.lastTurn ? 'shieldsAddedLastOwnTurn' : 'shieldsAddedThisTurn'] ?? 0) >= (c.min ?? 1);
    case 'discardedThisTurn':
      return (state.players[c.who === 'self' ? controller : other(controller)].discardedThisTurn ?? 0) >= c.min;
    case 'attackCount': {
      const host = c.host && source ? state.cards[source]?.equippedTo : undefined;
      if (c.host && !host) return false;
      // usedThisTurn には攻撃のたびに「atkn:プレイヤー:攻撃クリーチャー」が積まれる
      const n = (state.usedThisTurn ?? []).filter((k) => {
        if (!k.startsWith(`atkn:${controller}:`)) return false;
        const id = k.slice(`atkn:${controller}:`.length);
        return (!host || id === host) && (!c.civ || def(state, reg, id).civilizations.includes(c.civ));
      }).length;
      return c.exact ? n === c.min : n >= c.min;
    }
    case 'battleWinCount':
      return (state.players[controller].battleWinsThisTurn ?? 0) === c.count;
    case 'destroyedThisTurn':
      if (c.who) return Object.values(state.cards).filter((x) => x.destroyedTurn === state.turn && x.owner === (c.who === 'self' ? controller : other(controller)) && (!c.filter || matchFilter(state, reg, x.iid, c.filter, source, noPower))).length >= c.min;
      return (state.destroyedCount ?? 0) >= c.min;
    case 'attackingCreature':
      return (c.anyAttacker || state.combat?.attacker === source) && state.combat?.target.kind === 'creature' && matchFilter(state, reg, (state.combat.target as { iid: string }).iid, c.filter, source, noPower);
    case 'abareAttack': {
      const k = state.players[state.activePlayer].attacksThisTurn ?? 0;
      return k === 1 || (k === 2 && activeStatics(state, reg).some((a) => a.static.type === 'abareSecondAttack' && a.controller === controller));
    }
    case 'firstOwnDestroyed':
      return state.players[controller].ownDestroyedThisTurn === 1;
    case 'selfAttacking':
      return !!source && state.combat?.attacker === source;
    case 'moreCivsThanFoe': {
      const kinds = (p: PlayerId) => new Set(state.players[p].zones.battle.flatMap((b) => def(state, reg, b).civilizations).filter((cv) => cv !== 'zero')).size;
      return kinds(controller) > kinds(other(controller));
    }
    case 'civsInBattle': {
      const civs = new Set<string>();
      if (c.graveOf) {
        for (const g of state.players[c.graveOf === 'self' ? controller : other(controller)].zones.graveyard) for (const cv of def(state, reg, g).civilizations) if (cv !== 'zero') civs.add(cv);
        return civs.size >= c.min;
      }
      // 「自分のマナゾーンにすべての文明が揃っていれば」：そのプレイヤーのマナゾーン（裏向きのカードは文明を持たない）
      if (c.manaOf) {
        const p = c.manaOf === 'self' ? controller : other(controller);
        if (state.players[p].zones.mana.length && manaHasAllCivs(state, reg, p)) return ALL_CIVS.length >= c.min;
        for (const m of state.players[p].zones.mana) if (state.cards[m].faceUp !== false) for (const cv of def(state, reg, m).civilizations) if (cv !== 'zero') civs.add(cv);
        return civs.size >= c.min;
      }
      for (const p of [0, 1] as PlayerId[]) for (const b of battleAndFields(state, reg, p)) for (const cv of def(state, reg, b).civilizations) if (cv !== 'zero') civs.add(cv);
      return civs.size >= c.min;
    }
    case 'hostAlsoGear': {
      const host = source ? state.cards[source]?.equippedTo : undefined;
      return !!host && Object.values(state.cards).some((x) => x.iid !== source && x.zone === 'battle' && x.equippedTo === host && def(state, reg, x.iid).name.includes(c.nameIncludes));
    }
    case 'otherEquipped':
      return Object.values(state.cards).some((x) => x.zone === 'battle' && x.equippedTo && x.equippedTo !== source && state.cards[x.equippedTo]?.owner === controller && !isAura(reg[x.cardId]));
    case 'firstOfName':
      return !!(source && state.cards[source]?.firstOfName);
    case 'gearAttached': {
      const host = source ? state.cards[source]?.equippedTo : undefined;
      return !!host && state.cards[host]?.zone === 'battle' && (!c.hostFilter || matchFilter(state, reg, host, c.hostFilter, source, true));
    }
    case 'ownPowerLargest': {
      const max = (p: PlayerId) => Math.max(-1, ...state.players[p].zones.battle.filter((x) => isCreatureType(def(state, reg, x).type)).map((x) => power(state, reg, x)));
      return max(controller) >= 0 && max(controller) >= max(other(controller)) + (c.strict ? 1 : 0);
    }
    case 'underHas':
      return !!source && !!state.cards[source]?.under.some((u) => matchFilter(state, reg, u, c.filter, source));
    case 'chosenLostBattle':
      return (state.lastChosen ?? []).some((x) => state.lastBattleLosers?.includes(x));
    case 'leftTapped':
      return !!source && !!state.cards[source]?.leftTapped;
    case 'manaMoreThanFoe':
      return state.players[controller].zones.mana.length > state.players[other(controller)].zones.mana.length;
    case 'soulKinds':
      return new Set((state.cards[source ?? '']?.under ?? []).flatMap((u) => def(state, reg, u).text?.match(/[^【】\s]+・ソウル/g) ?? [])).size >= c.min;
    case 'chosenTotalCost':
      return (state.lastChosen ?? []).reduce((a, x) => a + (state.cards[x] ? def(state, reg, x).cost : 0), 0) >= c.min;
    case 'otherAwokeThisTurn':
      return (state.usedThisTurn ?? []).some((k) => k.startsWith('awake:') && k.slice(6) !== source && state.cards[k.slice(6)]?.owner === controller);
    case 'goingSecond':
      return state.firstPlayer !== controller;
    case 'enteredLastOwnTurn':
      return !!source && state.cards[source]?.zone === 'battle' && state.cards[source].enteredTurn === state.players[controller].prevOwnTurn;
    case 'leftByFoeEffect':
      return !!source && !!state.cards[source]?.leftByFoe;
    case 'ownFirstTurn':
      return state.activePlayer === controller && state.turn <= 2;
    case 'sameNameCount': {
      const names = battleCards(state, reg, c.who ? other(controller) : controller).map((x) => def(state, reg, x).name);
      return names.some((x) => names.filter((y) => y === x).length >= c.min);
    }
    case 'battleWinsThisTurn':
      return (state.usedThisTurn ?? []).filter((x) => x.startsWith(`bwin:${controller}:`)).length === c.count;
    case 'brokeThisAttack':
      return (state.cards[source ?? '']?.brokeThisAttack ?? 0) > 0;
    case 'brokeShieldThisTurn':
      return state.cards[source ?? '']?.brokeShieldTurn === state.turn;
    case 'manaLeftThisTurn':
      return !!state.usedThisTurn?.includes(`manaleft:${controller}`);
    case 'selfTapped':
      // 「破壊された時、タップしていたら」：離れた後は、離れる直前の状態を見る
      return !!source && !!(state.cards[source]?.zone === 'battle' ? state.cards[source].tapped : state.cards[source]?.leftTapped);
    case 'wonBattleThisTurn':
      return (state.players[c.who === 'self' ? controller : other(controller)].battleWinsThisTurn ?? 0) > 0;
    case 'selfEnteredThisTurn':
      return !!source && state.cards[source]?.zone === 'battle' && state.cards[source].enteredTurn === state.turn;
    case 'attackedWithPower': {
      const p = c.who === 'self' ? controller : other(controller);
      return (state.usedThisTurn ?? []).some((k) => k.startsWith(`atkpow:${p}:`) && Number(k.split(':')[2]) >= c.min);
    }
    case 'subjectEnteredFree':
      {
      const x = c.iid ?? source;
      return !!x && state.cards[x]?.zone === 'battle' && !!state.cards[x].enteredFree;
    }
    case 'enteredThisTurn': {
      const ps: PlayerId[] = c.who === 'self' ? [controller] : c.who === 'opponent' ? [other(controller)] : [controller, other(controller)];
      return ps.reduce<number>((a, p) => a + (state.players[p].creaturesThisTurn ?? 0), 0) >= c.min;
    }
    case 'hasAura': {
      const on = c.host && source ? state.cards[source]?.equippedTo : source;
      return !!on && Object.values(state.cards).filter((x) => x.equippedTo === on && x.zone === 'battle' && isAura(reg[x.cardId])).length >= (c.min ?? 1);
    }
    case 'olCrossed': {
      const u = source ? state.cards[source]?.olUses : undefined;
      return !!u && u.turn === state.turn && u.before < c.n && c.n <= u.after;
    }
    case 'underCount':
      return !!source && (state.cards[source]?.under.length ?? 0) >= c.min;
    case 'opponentTurn':
      return state.activePlayer !== controller;
    case 'inExtraTurn':
      return !!state.inExtraTurn;
    case 'selfUnattackedThisTurn':
      return !(state.usedThisTurn ?? []).includes(`attacked:${source}`);
    case 'firstAttackOnMe':
      return (state.usedThisTurn ?? []).filter((k) => k.startsWith(`atme:${controller}:`)).length === 1;
    case 'shieldsBrokenThisTurn':
      return (c.who === 'any' ? state.players : [state.players[c.who === 'self' ? controller : other(controller)]]).reduce((a, p) => a + (p.shieldsBrokenThisTurn ?? 0), 0) >= c.min;
    case 'playedFreeThisTurn': {
      const P = state.players[c.who === 'self' ? controller : other(controller)];
      return (P.freeEntriesThisTurn ?? 0) + (P.freeSpellsThisTurn ?? 0) > 0;
    }
    case 'enteredByRevolution':
      return !!source && state.cards[source]?.zone === 'battle' && !!state.cards[source].enteredByRevolution;
    case 'usedThisTurn':
      return !!state.usedThisTurn?.includes(`${controller}:${c.key}`);
    case 'chosenMatches': {
      const chosen = (state.lastChosen ?? []).filter((x) => state.cards[x]);
      if (c.count !== undefined && chosen.length !== c.count) return false;
      return chosen.length > 0 && chosen[c.any ? 'some' : 'every']((x) => (!c.owner || state.cards[x].owner === controller) && matchFilter(state, reg, x, c.filter, source, noPower));
    }
    case 'selfEnteredByAlt':
      // 唱えている呪文は、まだ手札にある
      return !!source && ['battle', 'hand'].includes(state.cards[source]?.zone) && state.cards[source].enteredByAlt === c.name;
    case 'selfHyper':
      return !!source && !!state.cards[source]?.hyper;
    case 'selfHasWeapon':
      return !!source && Object.values(state.cards).some((x) => x.zone === 'battle' && x.equippedTo === source && /ウエポン/.test(def(state, reg, x.iid).typeLabel ?? ''));
    case 'selfFirstTap':
    case 'selfAttackCount': {
      const who = c.host ? state.cards[source ?? '']?.equippedTo : source;
      const times = (state.usedThisTurn ?? []).filter((k) => k === `${c.type === 'selfFirstTap' ? 'tap' : 'atk'}:${who}`).length;
      return !!who && (c.type === 'selfFirstTap' ? times >= 1 && times <= (c.max ?? 1) : times >= c.min);
    }
    case 'selfSealed':
      return !!source && !!state.cards[source]?.seals?.length;
    case 'manaPutThisTurn':
      return (state.players[c.who ? other(controller) : controller].manaPutThisTurn ?? 0) >= c.min;
    case 'selfUntappedAtStart':
      return !!source && !!state.untappedAtStart?.includes(source);
    case 'firstTapThisTurn': {
      // タップした記録（tap:iid）のうち、自分の条件に合うクリーチャーが、いまタップした1回だけ
      const taps = (state.usedThisTurn ?? []).filter((k) => k.startsWith('tap:')).map((k) => k.slice(4));
      return taps.filter((x) => state.cards[x]?.owner === controller && matchFilter(state, reg, x, c.filter, source, true)).length === 1;
    }
  }
}

// ───────────────────────── 召喚・支払い ─────────────────────────

/** 進化元として選べるクリーチャー */
/** バトルゾーンのクリーチャー1体だけを進化元にする指定か（ふつうの進化と同じ流れで処理できる） */
function simpleSpec(spec: EvolveSpec | undefined): boolean {
  return !!spec && !spec.gear && !spec.deckTop && !spec.eachZone && !spec.atLeast && !spec.filter?.soul && spec.count === 1 && spec.zones.length === 1 && spec.zones[0] === 'battle';
}

/** 進化元を何枚も・バトルゾーン以外から選ぶ進化の指定（なければ undefined） */
export function multiEvolveSpec(d: CardDefinition): EvolveSpec | undefined {
  return d.evolveSpec && !simpleSpec(d.evolveSpec) ? d.evolveSpec : undefined;
}

/** 進化元にできるカード（multiEvolveSpec のあるカード用） */
export function evolveSourceCandidates(state: GameState, reg: CardRegistry, player: PlayerId, iid: string): string[] {
  const spec = multiEvolveSpec(def(state, reg, iid));
  if (!spec || spec.deckTop) return [];
  const out: string[] = [];
  for (const z of spec.zones) {
    const list = spec.gear ? state.players[player].zones.battle.filter((b) => isCrossGear(reg[state.cards[b].cardId])) : z === 'battle' ? [...battleCards(state, reg, player), ...state.players[player].zones.battle.filter((b) => !isCreatureType(def(state, reg, b).type) && def(state, reg, b).keywords?.shinkarize)] : zoneList(state, player, z);
    // 裏向きのシールドは中身を見ずに選ぶので、条件なしの時だけ進化元にできる
    // 「すべての文明を持つかのように」：自分のクリーチャーは文明の条件を見ない
    const anyCiv = z === 'battle' && spec.filter && activeStatics(state, reg).some((a) => a.static.type === 'evolveAnyCiv' && a.controller === player);
    for (const c of list) {
      const f = anyCiv && isCreatureType(def(state, reg, c).type) ? { ...spec.filter, civilization: undefined } : spec.filter;
      if (c !== iid && !(z === 'battle' && keywords(state, reg, c).cannotBeEvolvedOnto) && (z === 'shield' && !spec.filter ? true : matchFilter(state, reg, c, f, iid, true))) out.push(c);
    }
  }
  return out;
}

/** sources の並べ方のどれかで、slots の条件に1枚ずつ合うか */
function slotsMatch(state: GameState, reg: CardRegistry, sources: string[], slots: CardFilter[], self: string): boolean {
  if (!slots.length) return true;
  return sources.some((x) => matchFilter(state, reg, x, slots[0], self, true) && slotsMatch(state, reg, sources.filter((y) => y !== x), slots.slice(1), self));
}

const coversCivs = (state: GameState, reg: CardRegistry, sources: string[], civs: CardDefinition['civilizations']) => civs.every((c) => sources.some((x) => def(state, reg, x).civilizations.includes(c)));

/** 選んだ進化元が、進化の指定に合っているか */
export function validEvolveSources(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, sources: string[]): boolean {
  const spec = multiEvolveSpec(def(state, reg, iid));
  if (!spec || spec.deckTop) return false;
  const cands = evolveSourceCandidates(state, reg, player, iid);
  if (new Set(sources).size !== sources.length || sources.some((x) => !cands.includes(x))) return false;
  if (spec.slots) return sources.length === spec.slots.length && slotsMatch(state, reg, sources, spec.slots, iid);
  if (spec.eachZone) return sources.length === spec.zones.length && spec.zones.every((z) => sources.filter((x) => state.cards[x].zone === z).length === 1);
  if (spec.minCostTotal && sources.reduce((a, x) => a + def(state, reg, x).cost, 0) < spec.minCostTotal) return false;
  if (spec.allCivs && !coversCivs(state, reg, sources, spec.allCivs)) return false;
  if (spec.upTo) return sources.length >= 1 && sources.length <= spec.count;
  return spec.atLeast ? sources.length >= spec.count : sources.length === spec.count;
}

/** 進化元の選び方の1つ（CPU 用・選ぶ余地がない時用）。そろわなければ null */
export function defaultEvolveSources(state: GameState, reg: CardRegistry, player: PlayerId, iid: string): string[] | null {
  const spec = multiEvolveSpec(def(state, reg, iid));
  if (!spec || spec.deckTop) return null;
  const cands = evolveSourceCandidates(state, reg, player, iid);
  if (spec.eachZone) {
    const pick = spec.zones.map((z) => cands.find((x) => state.cards[x].zone === z));
    return pick.every((x): x is string => !!x) ? (pick as string[]) : null;
  }
  // バトルゾーン以外のカードを先に使う
  const sorted = [...cands].sort((a, b) => Number(state.cards[a].zone === 'battle') - Number(state.cards[b].zone === 'battle'));
  // コストの合計の条件：コストの大きいものから、合計が足りるまで選ぶ
  if (spec.minCostTotal) {
    const pick: string[] = [];
    let total = 0;
    for (const x of [...cands].sort((a, b) => def(state, reg, b).cost - def(state, reg, a).cost)) {
      if (total >= spec.minCostTotal && pick.length >= spec.count) break;
      pick.push(x);
      total += def(state, reg, x).cost;
    }
    return total >= spec.minCostTotal && pick.length >= spec.count ? pick : null;
  }
  // shortcut: 揃うなら候補をすべて重ねる（選ぶ時は自由に減らせる）。CPU を賢くする時は最小の組を探す
  if (spec.allCivs) return coversCivs(state, reg, cands, spec.allCivs) ? cands : null;
  if (spec.slots) {
    for (const a of sorted) for (const b of sorted) if (a !== b && slotsMatch(state, reg, [a, b], spec.slots, iid)) return [a, b];
    return null;
  }
  return sorted.length >= spec.count ? sorted.slice(0, spec.count) : null;
}

export function evolutionBases(state: GameState, reg: CardRegistry, player: PlayerId, iid: string): string[] {
  const d = def(state, reg, iid);
  if (multiEvolveSpec(d)) return [];
  // 究極進化・スター進化など：バトルゾーンの条件に合う1体
  if (d.evolveSpec) {
    const all = [...battleCards(state, reg, player), ...state.players[player].zones.battle.filter((b) => !isCreatureType(def(state, reg, b).type) && def(state, reg, b).keywords?.shinkarize)];
    return all.filter((b) => b !== iid && !keywords(state, reg, b).cannotBeEvolvedOnto && (matchFilter(state, reg, b, d.evolveSpec!.filter, iid, true) || wildBase(state, reg, b, d)));
  }
  // NEO進化：条件に合うクリーチャーの上に重ねてもよい
  // シンカライズ：クリーチャーであるかのように進化元にできるタマシード
  const bases = [...battleCards(state, reg, player), ...state.players[player].zones.battle.filter((b) => !isCreatureType(def(state, reg, b).type) && def(state, reg, b).keywords?.shinkarize)].filter((b) => !keywords(state, reg, b).cannotBeEvolvedOnto);
  if (d.neoEvolution) return bases.filter((b) => matchFilter(state, reg, b, d.neoEvolution, undefined, true));
  if (d.type !== 'evolution') return [];
  return bases.filter((b) => matchesEvolvesFrom(def(state, reg, b), d) || wildBase(state, reg, b, d) || anyRaceBase(state, reg, b, d));
}

const wildBase = (state: GameState, reg: CardRegistry, b: string, d: CardDefinition) => !!def(state, reg, b).keywords?.anyEvolutionBase && d.races.some((r) => r.includes('フェニックス'));

/** 「好きな種族であるかのように」：種族の条件だけを満たしたことにする */
const anyRaceBase = (state: GameState, reg: CardRegistry, b: string, d: CardDefinition) =>
  !!keywords(state, reg, b).anyRaceEvolutionBase && matchesEvolvesFrom(def(state, reg, b), { ...d, evolvesFrom: { ...d.evolvesFrom, race: undefined } });

function matchesEvolvesFrom(bd: CardDefinition, d: CardDefinition): boolean {
  const cond = d.evolvesFrom ?? {};
  if (cond.race && !hasRace(bd, cond.race)) return false;
  if (cond.civilization && !bd.civilizations.includes(cond.civilization)) return false;
  if (cond.civilizations && !cond.civilizations.some((c) => bd.civilizations.includes(c))) return false;
  return true;
}

/** カード iid が、クリーチャー top の進化元になれるか（超魂レイド：山札のカードを下に置く時の判定） */
export function canBeEvolutionSource(state: GameState, reg: CardRegistry, iid: string, top: string): boolean {
  const d = def(state, reg, top);
  const cd = def(state, reg, iid);
  if (!isCreatureType(cd.type)) return false;
  if (d.neoEvolution) return matchFilter(state, reg, iid, d.neoEvolution, undefined, true);
  if (d.evolveSpec?.count === 1 && d.evolveSpec.zones.includes('battle')) return matchFilter(state, reg, iid, d.evolveSpec.filter, top, true);
  if (d.type === 'evolution') return matchesEvolvesFrom(cd, d);
  return false;
}

/**
 * コストの支払いに使うマナを決める。払えなければ null。
 * 各文明について1枚ずつ別々のマナを割り当てる（小さな二部マッチング）。
 */
export function choosePayment(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, preferred?: string[], side: 'main' | 'twin' = 'main', sacrifice: string[] = [], neo = false): string[] | null {
  if (spellUnpayable(state, reg, player, iid, side) && effectiveCost(state, reg, player, iid, side, sacrifice, neo) > 0) return null;
  const face = playFace(def(state, reg, iid), side);
  const cost = effectiveCost(state, reg, player, iid, side, sacrifice, neo);
  return payMana(state, reg, player, cost, face.civilizations, preferred, iid);
}

/** 支払いに使えるアンタップのカード（マナゾーンと《極楽鳥》のようなクリーチャー）と、それぞれの文明。表示用 */
export function untappedPaySources(state: GameState, reg: CardRegistry, player: PlayerId): { iid: string; civs: Civilization[] }[] {
  const birds = battleCards(state, reg, player).filter((b) => !state.cards[b].tapped && (keywords(state, reg, b).tapAsMana || keywords(state, reg, b).tapAsOwnMana));
  const untapped = [...state.players[player].zones.mana.filter((m) => !state.cards[m].tapped), ...birds];
  const allCivs = manaHasAllCivs(state, reg, player);
  return untapped.map((iid) => ({ iid, civs: payCivs(state, reg, iid, allCivs) }));
}

/** 「自分のマナゾーンにあるカードのマナの数字を2にする」：マナゾーンのカード1枚が出すマナ */
function crystalSoulOf(state: GameState, reg: CardRegistry, player: PlayerId, iid: string): number | undefined {
  const d = def(state, reg, iid);
  let n = d.keywords?.crystalSoul;
  if (state.cards[iid].zone === 'hand') for (const a of activeStatics(state, reg))
    if (a.static.type === 'grantCrystalSoul' && a.controller === player && d.races.some((r) => r.includes((a.static as { race: string }).race))) n = Math.max(n ?? 0, a.static.amount);
  return n;
}

export function manaNumber(state: GameState, reg: CardRegistry, player: PlayerId, forIid?: string): number {
  if (state.manaZero?.some((z) => z.player === player)) return 0;
  return activeStatics(state, reg).reduce((n, a) => (a.static.type === 'manaNumber' && a.controller === player && !(a.static.firstSpellOnly && state.usedThisTurn?.includes(`paidspell:${player}`)) && (!a.static.spellOnly || (forIid && def(state, reg, forIid).type === 'spell')) ? Math.max(n, a.static.amount) : n), 1);
}

/** コストと必要な文明から、支払うマナを決める（払えなければ null） */
export function payMana(state: GameState, reg: CardRegistry, player: PlayerId, cost: number, needCivs: Civilization[], preferred?: string[], forIid?: string): string[] | null {
  // コスト0（G・ゼロなど）はマナを支払わない
  if (cost === 0) return preferred && preferred.length ? null : [];
  const civs: Civilization[] = needCivs.filter((cv) => cv !== 'zero');
  // 《極楽鳥》：マナゾーンにあり、すべての文明を持つかのようにタップしてもよいクリーチャーも使える
  const birds = battleCards(state, reg, player).filter((b) => !state.cards[b].tapped && (keywords(state, reg, b).tapAsMana || keywords(state, reg, b).tapAsOwnMana));
  // マナゾーンから使うカード自身は、支払いに使えない
  const zeroOnly = !!(forIid && def(state, reg, forIid).keywords?.zeroManaOnly);
  const isZero = (m: string) => def(state, reg, m).civilizations.every((cv) => cv === 'zero');
  const untapped = [...state.players[player].zones.mana.filter((m) => !state.cards[m].tapped && m !== forIid && (!zeroOnly || isZero(m))), ...(zeroOnly ? [] : birds)];
  const doubles = activeStatics(state, reg).filter((a) => a.static.type === 'zeroManaDouble' && a.controller === player);
  const zeroDouble = doubles.length > 0;
  const doubled = (m: string) => doubles.some((a) => (a.static.type === 'zeroManaDouble' && a.static.multicolor ? def(state, reg, m).civilizations.length > 1 : isZero(m)));
  const doubleRace = forIid ? (def(state, reg, forIid).keywords?.raceManaDouble ?? (def(state, reg, forIid).keywords?.godManaDouble ? 'ゴッド' : undefined)) : undefined;
  const godDouble = !!doubleRace;
  const godSelf = forIid ? def(state, reg, forIid).keywords?.godManaSelf : undefined;
  const isGod = (m: string) => !!godSelf && state.cards[m].zone === 'mana' && def(state, reg, m).races.some((r) => r.includes('ゴッド'));
  const manaValue = (m: string) => (isGod(m) ? godSelf! : state.cards[m].zone === 'mana' && (doubled(m) || (godDouble && def(state, reg, m).races.some((r) => r.includes(doubleRace!)))) ? 2 : 1);
  const allCivs = manaHasAllCivs(state, reg, player, forIid);
  const mciv = (m: string) => payCivs(state, reg, m, allCivs || manaHasAllCivs(state, reg, player, forIid, m));
  if (preferred) {
    // 水晶ソウル：裏向きのマナがあると、枚数はコストより少なくてよい
    const n = forIid ? crystalSoulOf(state, reg, player, forIid) : undefined;
    const num = manaNumber(state, reg, player, forIid);
    const total = preferred.reduce((a, m) => a + Math.max(n && state.cards[m]?.faceUp === false ? n : 1, state.cards[m]?.zone === 'mana' ? num : 1, manaValue(m)), 0);
    if ((n || num > 1 || zeroDouble || godDouble || godSelf ? total < cost : preferred.length !== cost) || preferred.some((m) => !untapped.includes(m)) || new Set(preferred).size !== preferred.length) return null;
    return assignCivs(civs, preferred, mciv) ? preferred : null;
  }
  // 水晶ソウル：裏向きのマナは N として数える。「マナの数字を2にする」なら、マナゾーンのカードはすべて2
  const soul = forIid ? crystalSoulOf(state, reg, player, forIid) : undefined;
  const num = manaNumber(state, reg, player, forIid);
  if (soul || num > 1 || zeroDouble || godDouble || godSelf) {
    const weight = (m: string) => (state.cards[m].zone !== 'mana' ? 1 : Math.max(num, manaValue(m), soul && state.cards[m].faceUp === false ? soul : 1));
    const heavy = [...untapped].sort((a, b) => weight(b) - weight(a));
    const picked = assignCivs(civs, [...untapped].sort((a, b) => weight(a) - weight(b)), mciv);
    if (!picked) return null;
    let sum = picked.reduce((n, m) => n + weight(m), 0);
    for (const m of heavy) {
      if (sum >= cost) break;
      if (picked.includes(m)) continue;
      picked.push(m);
      sum += weight(m);
    }
    return sum >= cost ? picked : null;
  }
  if (untapped.length < cost) return null;
  // 残しておく価値の低いカードからタップする：少ない文明（その文明を持つ最後の1枚など）・多色は残し、
  // 《極楽鳥》のようなクリーチャーは最後（攻撃・ブロックに使えなくなるため）
  const civCount = new Map<Civilization, number>();
  for (const m of untapped) for (const cv of mciv(m)) civCount.set(cv, (civCount.get(cv) ?? 0) + 1);
  const keep = (m: string) => (state.cards[m].zone === 'battle' ? 1000 : 0) + mciv(m).reduce((n, cv) => n + 1 / civCount.get(cv)!, 0);
  const sorted = [...untapped].sort((a, b) => keep(a) - keep(b));
  const assigned = assignCivs(civs, sorted, mciv);
  if (!assigned || assigned.length > cost) return null;
  const rest = sorted.filter((m) => !assigned.includes(m));
  return [...assigned, ...rest.slice(0, cost - assigned.length)];
}

function assignCivs(civs: Civilization[], mana: string[], mciv: (m: string) => Civilization[]): string[] | null {
  const used: string[] = [];
  const dfs = (i: number): boolean => {
    if (i === civs.length) return true;
    for (const m of mana) {
      if (used.includes(m) || !mciv(m).includes(civs[i])) continue;
      used.push(m);
      if (dfs(i + 1)) return true;
      used.pop();
    }
    return false;
  };
  return dfs(0) ? used : null;
}

// ───────────────────────── 別のコストでの使い方 ─────────────────────────

/** 別のコストで使う時に支払うコスト。sacrifice[0] はフシギバースでマナゾーンに置くクリーチャー */
export function altCost(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, alt: AltPlay, sacrifice: string[] = []): number {
  let cost = altCostBase(state, reg, player, iid, alt, sacrifice);
  const civs = def(state, reg, iid).civilizations;
  for (const u of state.players[player].useDiscounts ?? []) {
    // 文明指定の軽減は、元のコストから作る値（cost 省略）には effectiveCost で入っている
    if (u.turn !== state.turn || (u.altName ? u.altName !== alt.name : alt.cost === undefined || !civs.includes(u.civ!))) continue;
    cost = Math.max(Math.min(cost, u.min), civFloor(alt.civilizations ?? civs), cost - u.amount);
  }
  return cost;
}

function altCostBase(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, alt: AltPlay, sacrifice: string[]): number {
  if (alt.both) return effectiveCost(state, reg, player, iid, 'main') + effectiveCost(state, reg, player, iid, 'twin');
  if (alt.reducePerBroken && alt.cost !== undefined) {
    const broken = state.players.reduce((a, p) => a + (p.shieldsBrokenThisTurn ?? 0), 0);
    return Math.max(alt.min ?? 1, alt.cost - alt.reducePerBroken * broken);
  }
  if (alt.cost === undefined) {
    const k = alt.perDiscarded
      ? (state.players[player].discardedThisTurn ?? 0) + 1
      : alt.reducePer
        ? Math.floor(countQuantity(state, reg, player, alt.reducePer.per, true, iid) / alt.reducePer.unit) + (alt.reducePer.plus ?? 0)
        : 1;
    const d = def(state, reg, iid);
    const civs = alt.civilizations ?? (alt.twin ? d.twin?.civilizations : undefined) ?? d.civilizations;
    return Math.max(alt.min ?? 1, civFloor(civs), effectiveCost(state, reg, player, iid, alt.twin ? 'twin' : 'main') - (alt.reduce ?? 0) * k - (alt.reduceIf && evalCondition(state, reg, player, alt.reduceIf.condition, true, iid) ? alt.reduceIf.amount : 0));
  }
  if (alt.fushigi) {
    const sac = sacrifice[0];
    return Math.max(alt.fushigi.min, civFloor(alt.civilizations ?? def(state, reg, iid).civilizations), alt.cost - (sac && state.cards[sac] ? def(state, reg, sac).cost : 0));
  }
  // 「そのコストを攻撃中のクリーチャーのコストの数少なくする」
  const attacker = alt.reduceByAttacker ? state.combat?.attacker : undefined;
  if (attacker && state.cards[attacker]) return Math.max(alt.min ?? 1, civFloor(alt.civilizations ?? def(state, reg, iid).civilizations), alt.cost - def(state, reg, attacker).cost);
  const less = activeStatics(state, reg).reduce((a, x) => a + (x.static.type === 'altCostMod' && x.controller === player && x.static.name === alt.name ? x.static.amount : 0), 0);
  return less ? Math.max(alt.min ?? 1, civFloor(alt.civilizations ?? def(state, reg, iid).civilizations), alt.cost - less) : alt.cost;
}

export function altPayment(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, alt: AltPlay, preferred?: string[], sacrifice: string[] = []): string[] | null {
  if (spellUnpayable(state, reg, player, iid, alt.twin ? 'twin' : 'main') && altCost(state, reg, player, iid, alt, sacrifice) > 0) return null;
  return payMana(state, reg, player, altCost(state, reg, player, iid, alt, sacrifice), (alt.both ? [...new Set([...def(state, reg, iid).civilizations, ...(def(state, reg, iid).twin?.civilizations ?? [])])] : alt.civilizations) ?? (alt.twin ? def(state, reg, iid).twin?.civilizations : undefined) ?? def(state, reg, iid).civilizations, preferred, iid);
}

/** その使い方の条件（ゾーン・条件・使用制限・支払い）を満たしているか。タイミングは見ない */
/** 「相手の呪文を唱えるコストは無限のマナを必要とする」 */
function spellUnpayable(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, side: 'main' | 'twin'): boolean {
  return playFace(def(state, reg, iid), side).type === 'spell' && activeStatics(state, reg).some((a) => a.static.type === 'spellsUnpayable' && a.controller !== player);
}

export function altPlaysOf(state: GameState, reg: CardRegistry, iid: string): AltPlay[] {
  const own = def(state, reg, iid).altPlays ?? [];
  const inst = state.cards[iid];
  // 山札の上のカードにも与えられる（「手札または山札の上にある〜に J・O・E」）。出してよいかは summonFromZone が決める
  const deckTop = inst?.zone === 'deck' && state.players[inst.owner].zones.deck.at(-1) === iid && canSummonFromZone(state, reg, inst.owner, iid);
  if (inst?.zone !== 'graveyard' && inst?.zone !== 'hand' && inst?.zone !== 'hyperspatial' && !deckTop) return own;
  const granted = activeStatics(state, reg).flatMap((a): AltPlay[] => {
    const st = a.static;
    if (st.type !== 'grantAltPlay' || a.controller !== inst.owner || (st.alt.from ?? 'hand') !== inst.zone || !matchFilter(state, reg, iid, st.filter)) return [];
    const self: EffectDef = { type: 'destroy', target: { owner: 'self', zone: 'battle', count: 'all', iids: [a.source] } };
    // 超次元ゾーンから出したウエポンは、自分のクリーチャーに装備する
    const equip: EffectDef[] = /ウエポン/.test(def(state, reg, iid).typeLabel ?? '') ? [{ type: 'attachGear', target: { owner: 'self', zone: 'battle', count: 'all' }, to: 'choose', iids: [iid] }] : [];
    return [{ ...st.alt, ...(equip.length ? { then: [...(st.alt.then ?? []), ...equip] } : {}), ...(st.oncePerTurn ? { onceKey: `alt:${a.source}` } : {}), ...(st.destroySelf ? { payFirst: [...(st.alt.payFirst ?? []), self] } : {}) }];
  });
  return granted.length ? [...own, ...granted] : own;
}

export function altUsable(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, idx: number, sacrifice: string[] = []): boolean {
  const inst = state.cards[iid];
  if (!inst || inst.owner !== player || graveManaLocked(state, reg, iid)) return false;
  const d = def(state, reg, iid);
  const alt = altPlaysOf(state, reg, iid)[idx];
  if (!alt || inst.zone !== (alt.from ?? 'hand') || (d.type === 'evolution' && !alt.twin && !(alt.evolve && evolutionBases(state, reg, player, iid).length)) || ((alt.twin || alt.kingSpell) && !d.twin)) return false;
  if (alt.condition && !evalCondition(state, reg, player, alt.condition, true, iid)) return false;
  if (alt.onceKey && state.usedThisTurn?.includes(alt.onceKey)) return false;
  if (alt.vivid && inst.vividTurn !== state.turn) return false;
  // ギャラクシールドは出す（唱える）わけではないので、召喚・呪文の制限を受けない
  if (!alt.toShield && !alt.toHyperspatial && playRestriction(state, reg, player, iid, alt.twin || alt.kingSpell ? 'twin' : 'main', !!(alt.king || alt.kingSpell))) return false;
  if (alt.fushigi && !(sacrifice[0] && battleCards(state, reg, player).includes(sacrifice[0]))) return false;
  return altPayment(state, reg, player, iid, alt, undefined, sacrifice) !== null;
}

/** 自分のメインステップに、その使い方でカードを使えるか */
export function canPlayAlt(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, idx: number, sacrifice: string[] = []): boolean {
  if (!isIdle(state) || state.activePlayer !== player) return false;
  if (state.phase !== 'charge' && state.phase !== 'main') return false;
  const alt = state.cards[iid] && altPlaysOf(state, reg, iid)[idx];
  return !!alt && !alt.timing && altUsable(state, reg, player, iid, idx, sacrifice);
}

/** フシギバースでマナゾーンに置けるクリーチャー（そのクリーチャーを選べば支払えるもの） */
export function fushigiCandidates(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, idx: number): string[] {
  return battleCards(state, reg, player).filter((b) => canPlayAlt(state, reg, player, iid, idx, [b]));
}

export function canPlay(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, side: 'main' | 'twin' = 'main'): boolean {
  return cached(state, `cp:${player}:${iid}:${side}`, () => canPlayImpl(state, reg, player, iid, side));
}

function canPlayImpl(state: GameState, reg: CardRegistry, player: PlayerId, iid: string, side: 'main' | 'twin' = 'main'): boolean {
  if (!isIdle(state) || state.activePlayer !== player) return false;
  if (state.phase !== 'charge' && state.phase !== 'main') return false;
  const inst = state.cards[iid];
  if (!inst || inst.owner !== player) return false;
  if (state.inExtraTurn && def(state, reg, iid).keywords?.noCastInExtraTurn) return false;
  if (inst.zone !== 'hand' && !(side === 'main' && canSummonFromZone(state, reg, player, iid))) return false;
  const d = def(state, reg, iid);
  if (side === 'twin' && !d.twin) return false;
  const mspec = side === 'main' ? multiEvolveSpec(d) : undefined;
  if (mspec && !mspec.optional) {
    if (mspec.deckTop ? state.players[player].zones[mspec.deckTop.gr ? 'grZone' : 'deck'].length < mspec.deckTop.count : defaultEvolveSources(state, reg, player, iid) === null) return false;
  } else if (side === 'main' && d.type === 'evolution' && !mspec && evolutionBases(state, reg, player, iid).length === 0) return false;
  if (playRestriction(state, reg, player, iid, side)) return false;
  if (choosePayment(state, reg, player, iid, undefined, side) !== null) return true;
  // NEO進化クリーチャーとして召喚すれば払える
  if (side === 'main' && d.neoCostReduce && evolutionBases(state, reg, player, iid).length && choosePayment(state, reg, player, iid, undefined, side, [], true) !== null) return true;
  // ササゲールを使えば払える
  return side === 'main' && minimalSacrifice(state, reg, player, iid) !== null;
}

export function untappedManaCount(state: GameState, player: PlayerId): number {
  return state.players[player].zones.mana.filter((m) => !state.cards[m].tapped).length;
}

/** 唱えている途中の呪文。唱え終わるまで手札を経由しているが、手札のカードとしては扱わない（数えない・選べない・画面の手札にも出さない） */
export function resolvingSpells(state: GameState): Set<string> {
  const out = new Set<string>();
  for (const t of state.queue) if ((t.kind === 'castSpell' || t.kind === 'spellToGrave') && state.cards[t.iid]?.zone === 'hand') out.add(t.iid);
  return out;
}

/** 手札のカード（唱えている途中の呪文を除く） */
export function handCards(state: GameState, player: PlayerId): string[] {
  const r = resolvingSpells(state);
  const hand = state.players[player].zones.hand;
  return r.size ? hand.filter((iid) => !r.has(iid)) : hand;
}

/** ゾーンのカード。手札は唱えている途中の呪文を除く */
export function zoneList(state: GameState, player: PlayerId, zone: keyof GameState['players'][0]['zones']): string[] {
  return zone === 'hand' ? handCards(state, player) : state.players[player].zones[zone];
}

export function isIdle(state: GameState): boolean {
  return state.gameOverReason === null && !state.pending && state.queue.length === 0 && !state.combat;
}

export function instancesIn(state: GameState, player: PlayerId, zone: keyof GameState['players'][0]['zones']): CardInstance[] {
  return state.players[player].zones[zone].map((iid) => state.cards[iid]);
}

/** 侵略・革命チェンジの条件。超次元ゾーンの両面カードは、裏面の能力（P革命チェンジ）も使える */
export function swapOf(state: GameState, reg: CardRegistry, iid: string, attacker?: string): AttackSwap | undefined {
  const d = def(state, reg, iid);
  const back = state.cards[iid].zone === 'hyperspatial' ? d.psychic?.back.attackSwap : undefined;
  if (!back) return d.attackSwap;
  // shortcut: 両方の面の条件に合う時は表面を使う（選ばせる必要が出たら選択を足す）
  return d.attackSwap && attacker && matchFilter(state, reg, attacker, d.attackSwap.filter, undefined, true) ? d.attackSwap : back;
}

/** 攻撃中のクリーチャー attacker に対して、手札から侵略・革命チェンジできるカード（S級侵略は墓地・マナゾーン・バトルゾーンからも） */
export function attackSwapCandidates(state: GameState, reg: CardRegistry, player: PlayerId, attacker: string): string[] {
  if (state.cards[attacker]?.zone !== 'battle' || state.cards[attacker].owner !== player) return [];
  const z = state.players[player].zones;
  const ok = (iid: string) => {
    const sw = swapOf(state, reg, iid, attacker);
    if (!sw || (sw.kind === 'revolution' && state.combat?.revolutionUsed)) return false;
    return matchFilter(state, reg, attacker, sw.filter, undefined, true);
  };
  const out = z.hand.filter(ok);
  // S革命チェンジ：表向きのシールドからも入れ替えられる
  out.push(...z.shield.filter((iid) => state.cards[iid].faceUp && def(state, reg, iid).attackSwap?.kind === 'revolution' && def(state, reg, iid).attackSwap?.zones?.includes('shield') && ok(iid)));
  // S級侵略：攻撃する時にそのゾーンにあったカードだけ（攻撃時の能力で置かれたカードは使えない）
  const eligible = state.combat ? (state.combat.sClassEligible ?? []) : undefined;
  for (const zone of ['graveyard', 'mana', 'battle', 'hyperspatial'] as const) {
    for (const iid of z[zone]) {
      const sw = swapOf(state, reg, iid, attacker);
      if (!sw || (sw.kind !== 'invasion' && zone !== 'hyperspatial') || !sw.zones?.includes(zone) || iid === attacker) continue;
      if (eligible && !eligible.includes(iid)) continue;
      // 封印されているクリーチャーは使えない
      if (zone === 'battle' && state.cards[iid].seals?.length) continue;
      if (ok(iid)) out.push(iid);
    }
  }
  // 「山札の上から1枚目の〜を革命チェンジしてもよい」
  const top = z.deck.at(-1);
  if (top && activeStatics(state, reg).some((a) => a.controller === player && a.static.type === 'summonFromZone' && a.static.zone === 'deck' && a.static.revolution && matchFilter(state, reg, top, a.static.filter))) {
    if (swapOf(state, reg, top, attacker)?.kind === 'revolution' && ok(top)) out.push(top);
  }
  return out.filter((iid) => !state.combat?.swapTried?.includes(iid));
}

/** S級侵略で手札以外から使える可能性のあるカード（攻撃する時点で記録する） */
export function sClassCards(state: GameState, reg: CardRegistry, player: PlayerId): string[] {
  const z = state.players[player].zones;
  return (['graveyard', 'mana', 'battle', 'hyperspatial'] as const).flatMap((zone) => z[zone].filter((iid) => def(state, reg, iid).attackSwap?.zones?.includes(zone)));
}
