// 能力テキストの構文解析：字句解析（lexer.ts）で分けた語の並びを、誘発・条件・目的語・動詞の部品として読み、効果定義を組み立てる。
// textParser.ts（正規表現で文の形ごとに読む方式）を置き換えるための2段目。いまは textParser で読めなかった行だけをここで読む。
// 部品：
//   誘発（〜した時、）parseTrigger ／ 条件（〜あれば、〜なら、）parseConditions ／ 名詞句（相手のコスト5以下のクリーチャー）parseNP ／
//   目的語（〜を1体まで、自分の手札から）parseObject ／ 動詞句（墓地に置く・コストを支払わずに召喚する）resolveVerb
// 読めない語の並びがあれば null を返す（誤って自動処理しないため。呼んだ側で手動処理にする）。
import type { Applies, AttackSwap, CardFilter, Civilization, Condition, EffectDef, EvolveSpec, HandTrigger, Keywords, MoveDest, Quantity, ReplacementAbility, StaticAbility, TargetSpec, TriggeredAbility, TriggerEvent } from './types';
import { isRaceWord, tokenize, type Token } from './lexer';

/** 語の組み立てで読めない効果文を、表の読み取り（textParser）で1文ずつ読む（循環 import を避けるため後から差し込む） */
/** ref：その文の「その」「それ」が、誘発の原因（event）・前の文で選んだカード（chosen）を指せるか */
type SentenceFallback = (s: string, ref: { event: boolean; chosen: boolean }) => EffectDef[] | null;
let sentenceFallback: SentenceFallback | null = null;
export function setSentenceFallback(fn: SentenceFallback | null): void {
  sentenceFallback = fn;
}
/**
 * 効果の1文（「。」なし）を語の組み立てで読む。textParser の parseSentence で正規表現に当たらなかった文に使う。
 * ref：前の文で選んだカード・誘発の原因を「それ」で指せるか。「〜してもよい」は optional で包む
 */
export function parseSentenceByGrammar(text: string, ref: { chosen: boolean; event: boolean }): EffectDef[] | null {
  const ts = tokenize(text).filter((t) => t.kind !== 'icon' && !(t.kind === 'punct' && t.text === '。'));
  if (!ts.length) return null;
  const vp = parseEffectSentence(ts, { kind: 'spell', event: ref.event, chosen: ref.chosen });
  if (!vp) return null;
  return vp.optional ? [{ type: 'optional', effects: vp.effects }] : vp.effects;
}

/** テスト用：今の受け渡し先（一時的に止めて戻す時に使う） */
export function getSentenceFallback(): SentenceFallback | null {
  return sentenceFallback;
}

/** 構文解析の結果（textParser の ParsedAbilities の一部と同じ形） */
export interface GrammarResult {
  condCost?: { amount: number; condition: import('./types').Condition };
  keywords: Keywords;
  abilities: TriggeredAbility[];
  statics: StaticAbility[];
  replacements: ReplacementAbility[];
  handTriggers: HandTrigger[];
  /** このカード自身の召喚コストを「〜1体につき」少なくする */
  selfCost?: { amount: number; per: Quantity; unit: number; min: number };
  /** 能力ではなくカード自体に付くもの：進化元（evolvesFrom）・NEO進化の進化元（neoEvolution）・侵略／革命チェンジ（attackSwap） */
  card?: {
    evolvesFrom?: { race?: string; civilization?: Civilization; civilizations?: Civilization[] };
    neoEvolution?: CardFilter;
    attackSwap?: AttackSwap;
    evolveSpec?: EvolveSpec;
  };
}

type Kind = 'creature' | 'spell';
type Zone = TargetSpec['zone'];

// ───────────────────────── 語を読む道具 ─────────────────────────

/** 読み取りの診断：どの語まで読み進めたか（probeGrammar の間だけ記録する） */
let probe: { map: Map<Token, number>; hi: number } | null = null;

class Cur {
  private _i: number;
  constructor(
    public ts: Token[],
    i = 0,
  ) {
    this._i = i;
  }
  get i(): number {
    return this._i;
  }
  set i(v: number) {
    if (probe) for (let k = this._i; k < v; k++) {
      const at = probe.map.get(this.ts[k]);
      if (at !== undefined && at + 1 > probe.hi) probe.hi = at + 1;
    }
    this._i = v;
  }
  get done(): boolean {
    return this.i >= this.ts.length;
  }
  peek(o = 0): Token | undefined {
    return this.ts[this.i + o];
  }
  text(o = 0): string | undefined {
    return this.ts[this.i + o]?.text;
  }
  /** 表記の並びが続いていれば読み進めて true */
  lit(...xs: string[]): boolean {
    for (let k = 0; k < xs.length; k++) if (this.ts[this.i + k]?.text !== xs[k]) return false;
    this.i += xs.length;
    return true;
  }
  /** いずれかの並びが続いていれば読み進めて true */
  any(...seqs: string[][]): boolean {
    return seqs.some((q) => this.lit(...q));
  }
  /** その種類の語なら読み進めて返す */
  kind<K extends Token['kind']>(k: K, pred?: (t: Extract<Token, { kind: K }>) => boolean): Extract<Token, { kind: K }> | null {
    const t = this.ts[this.i];
    if (!t || t.kind !== k || (pred && !pred(t as Extract<Token, { kind: K }>))) return null;
    this.i++;
    return t as Extract<Token, { kind: K }>;
  }
  verb(lemma: string | string[], forms?: string[]): Extract<Token, { kind: 'verb' }> | null {
    const ls = Array.isArray(lemma) ? lemma : [lemma];
    return this.kind('verb', (t) => ls.includes(t.lemma) && (!forms || forms.includes(t.form)));
  }
  /** 試しに読む：失敗したら位置を戻す */
  try<T>(fn: () => T | null | undefined | false): T | null {
    const at = this.i;
    const r = fn();
    if (r === null || r === undefined || r === false) {
      this.i = at;
      return null;
    }
    return r;
  }
  rest(): Token[] {
    return this.ts.slice(this.i);
  }
}

/** 語の並びを、区切りの語（。）で分ける */
function splitBy(ts: Token[], p: string): Token[][] {
  const out: Token[][] = [[]];
  for (const t of ts) {
    if (t.kind === 'punct' && t.p === p) out.push([]);
    else out[out.length - 1].push(t);
  }
  return out.filter((x) => x.length);
}

const textOf = (ts: Token[]) => ts.map((t) => t.text).join('');
const PLAYER: Record<string, 'self' | 'opponent'> = { 自分: 'self', 相手: 'opponent' };

// ───────────────────────── 名詞句 ─────────────────────────

interface NP {
  owner?: 'self' | 'opponent' | 'any';
  zone?: Zone;
  /** 名詞：creature / card / shield / spell / player */
  noun: string;
  filter: CardFilter;
  /** この（自分自身）・それ／その（直前に選んだ）・誘発の原因 */
  ref?: 'this' | 'chosen';
}

const ZONE_OF: Record<string, Zone | undefined> = { battle: 'battle', mana: 'mana', shield: 'shield', graveyard: 'graveyard', hand: 'hand', deck: 'deck', hyperspatial: 'hyperspatial' };

/** 「自分の墓地にある」「バトルゾーンにある」「いずれかのシールドゾーンにある」 */
function parseZoneAt(c: Cur): { owner?: 'self' | 'opponent' | 'any'; zone: Zone } | null {
  return c.try(() => {
    let owner: 'self' | 'opponent' | 'any' | undefined;
    const p = c.kind('player', (t) => t.player === 'self' || t.player === 'opponent');
    if (p) {
      if (!c.lit('の')) return null;
      owner = PLAYER[p.text];
    } else if (c.lit('いずれか', 'の')) owner = 'any';
    const z = c.kind('zone');
    if (!z || !ZONE_OF[z.zone]) return null;
    if (!c.lit('に', 'ある')) return null;
    c.lit('、');
    return { owner, zone: ZONE_OF[z.zone]! };
  });
}

function addCost(f: CardFilter, n: number, op: string): boolean {
  if (op === '<=') f.maxCost = n;
  else if (op === '>=') f.minCost = n;
  else return false;
  return true;
}

/** 名詞句を読む */
/** 「このクリーチャーよりパワーが小さい」「それよりパワーの小さい」：このクリーチャー（誘発の原因）とパワーを比べる。読めたら np.filter に入れて true */
function parsePowerRel(c: Cur, np: NP): boolean {
  return !!c.try(() => {
    const self = c.lit('この', 'クリーチャー');
    if (!self && !c.lit('それ')) return null;
    if (!c.lit('より', 'パワー') || !(c.lit('が') || c.lit('の'))) return null;
    const cmp = c.kind('compare', (t) => t.op === 'small' || t.op === 'big');
    if (!cmp) return null;
    if (self) np.filter.relativeToSource = { stat: 'power', cmp: cmp.op === 'small' ? 'less' : 'greater' };
    else if (cmp.op === 'small') np.filter.subjectRel = { stat: 'power', cmp: 'lt' };
    else return null;
    return true;
  });
}

/** 種族ではなくカードの種類の表示に出る語（「サイキック以外の」） */
const TYPE_LABEL_WORDS = ['サイキック', 'ドラグハート', 'クロスギア', 'オーラ', 'フィールド', 'タマシード'];

function parseNP(c: Cur): NP | null {
  return c.try(() => {
    const np: NP = { noun: '', filter: {} };
    // 「そのドラゴン以下のコストを持つ」「その捨てたカードと同じコストの」：直前に選んだ（動かした）カードとコストを比べる
    // 「その数字と同じコストを持つ」「その数字と同じコストの」：選んだ数字と同じコスト
    if (c.try(() => c.lit('その', '数字', 'と') && !!c.kind('compare', (t) => t.op === 'same') && c.lit('コスト') && (c.try(() => c.lit('を') && !!c.verb('持つ', ['plain'])) || c.lit('の')))) {
      np.filter.costIsChosenNumber = true;
    }
    const refCost = c.try(() => {
      if (!c.lit('その')) return null;
      if (!c.kind('word') && !c.kind('noun')) return null;
      let cmp: 'le' | 'eq';
      if (c.kind('compare', (t) => t.op === '<=') && c.lit('の')) cmp = 'le';
      else if (c.lit('と') && c.kind('compare', (t) => t.op === 'same')) cmp = 'eq';
      else return null;
      if (!c.lit('コスト')) return null;
      if (!(c.try(() => c.lit('を') && c.verb('持つ', ['plain'])) || c.lit('の'))) return null;
      return cmp;
    });
    if (refCost) np.filter.refCost = refCost;
    // 「それよりコストが1大きい〜」「そのクリーチャーよりコストが1小さい〜」：直前に選んだ（動かした）カードのコスト±N
    const costRel = !refCost && c.try(() => {
      if (!c.lit('それ') && !c.try(() => c.lit('その') && !!c.kind('noun'))) return null;
      if (!c.lit('より', 'コスト', 'が')) return null;
      const k = c.kind('number');
      const cmp = c.kind('compare', (t) => t.op === 'big' || t.op === 'small');
      return k && cmp ? { d: cmp.op === 'big' ? k.n : -k.n } : null;
    });
    if (costRel) np.filter.refCostPlus = costRel.d;
    // 「このクリーチャーよりパワーが小さい〜」「それよりパワーの小さい〜」：「この」「それ」で始まるが、自分自身・選んだカードではない
    parsePowerRel(c, np);
    // 「このターンに破壊された〜」
    if (c.try(() => c.lit('この', 'ターン', 'に') && !!c.verb('破壊する', ['passiveTa']))) np.filter.destroyedThisTurn = true;
    // この〜（自分自身）
    if (!refCost && c.lit('この')) {
      const n = c.kind('noun');
      if (!n) return null;
      np.ref = 'this';
      np.noun = n.noun;
      return np;
    }
    // それ・その〜・その2体
    if (!refCost && (c.lit('それ') || c.lit('それら'))) {
      np.ref = 'chosen';
      np.noun = 'card';
      return np;
    }
    if (!refCost && c.lit('その')) {
      const cnt = c.kind('count');
      const n = c.kind('noun');
      if (!cnt && !n) return null;
      np.ref = 'chosen';
      np.noun = n?.noun ?? 'creature';
      return np;
    }
    if (c.lit('いずれか', 'の', 'プレイヤー', 'の')) np.owner = 'any';
    // 修飾語（持ち主の「自分の」「相手の」も修飾語の間に来る：「バトルゾーンにある相手のカード」）
    for (let guard = 0; guard < 12; guard++) {
      if (c.lit('、')) continue;
      // 「相手のマナゾーンにあるカードの枚数よりコストが大きい」：持ち主のマナの枚数と比べる
      if (c.try(() => c.kind('player') && c.lit('の', 'マナゾーン', 'に', 'ある', 'カード', 'の', '枚数', 'より', 'コスト', 'が') && c.kind('compare', (t) => t.op === 'big'))) {
        np.filter.costAboveOwnerMana = true;
        continue;
      }
      const at = parseZoneAt(c);
      if (at) {
        np.zone = at.zone;
        if (at.owner) np.owner = at.owner;
        continue;
      }
      const p = c.try(() => {
        const t = c.kind('player', (x) => x.player === 'self' || x.player === 'opponent');
        return t && c.lit('の') ? t : null;
      });
      if (p) {
        np.owner = PLAYER[p.text];
        continue;
      }
      if (c.lit('他', 'の')) {
        np.filter.excludeSelf = true;
        continue;
      }
      // 文明：「闇または火の」「光の」「多色」
      const civs: Civilization[] = [];
      const civ = c.try(() => {
        const first = c.kind('civ');
        if (!first) return null;
        if (first.civ === 'multi') {
          np.filter.multicolor = true;
          return true;
        }
        if (first.civ === 'mono' || first.civ === 'colorless') return null;
        // 「光ではない」
        if (c.lit('で', 'は', 'ない')) {
          np.filter.not = { civilization: first.civ };
          return true;
        }
        civs.push(first.civ);
        // 「闇または火」「光、水、または自然」「水、闇、または自然いずれか」
        while (c.try(() => (c.lit('、') ? (c.lit('または'), true) : c.lit('または') || c.lit('か')) && c.peek()?.kind === 'civ')) {
          const nx = c.kind('civ');
          if (!nx || nx.civ === 'multi' || nx.civ === 'mono' || nx.civ === 'colorless') return null;
          civs.push(nx.civ);
        }
        c.lit('いずれか');
        c.lit('の');
        return true;
      });
      if (civ) {
        if (civs.length === 1) np.filter.civilization = civs[0];
        else if (civs.length > 1) np.filter.civilizations = civs;
        continue;
      }
      // コスト・パワー：「コスト6以下の」「パワー3000以上の」
      const stat = c.try(() => {
        const st = c.kind('stat', (t) => t.stat === 'cost' || t.stat === 'power');
        const n = c.kind('number');
        const op = c.kind('compare', (t) => t.op === '<=' || t.op === '>=');
        if (!st || !n || !op) return null;
        c.lit('の');
        if (st.stat === 'cost') return addCost(np.filter, n.n, op.op);
        if (op.op === '<=') np.filter.maxPower = n.n;
        else np.filter.minPower = n.n;
        return true;
      });
      if (stat) continue;
      // 「進化ではない」「ドラゴンではない」
      if (c.try(() => c.verb('進化する', ['stem']) && c.lit('で', 'は', 'ない'))) {
        np.filter.nonEvolution = true;
        continue;
      }
      const notName = c.try(() => {
        const w = c.kind('cardName');
        return w && c.lit('で', 'は', 'ない') ? w : null;
      });
      if (notName) {
        np.filter.not = { nameIncludes: notName.name };
        continue;
      }
      const notRace = c.try(() => {
        const w = c.kind('word', (t) => t.script === 'katakana' || t.script === 'kanji');
        return w && c.lit('で', 'は', 'ない') ? w : null;
      });
      if (notRace) {
        np.filter.not = TYPE_LABEL_WORDS.includes(notRace.text) ? { typeLabelIncludes: notRace.text } : { race: notRace.text };
        continue;
      }
      if (c.lit('表向き', 'の')) {
        np.filter.faceUp = true;
        continue;
      }
      // 「「このクリーチャーがバトルゾーンに出た時」で始まる能力を持つ」
      const q = c.try(() => {
        const qt = c.kind('quote');
        if (!qt || !c.lit('で', '始まる', '能力', 'を', '持つ')) return null;
        return /出た時$/.test(textOf(qt.children)) ? qt : null;
      });
      if (q) {
        np.filter.hasOnSummonAbility = true;
        continue;
      }
      if (parsePowerRel(c, np)) continue;
      // 「進化クリーチャーでない」
      if (c.try(() => !!c.kind('noun', (t) => t.noun === 'evolution') && c.lit('で', 'ない'))) {
        np.filter.nonEvolution = true;
        continue;
      }
      // 「クロスギアをクロスしている」
      if (c.try(() => !!c.kind('noun', (t) => t.noun === 'crossgear') && c.lit('を') && !!c.verb('クロスする', ['teiru']))) {
        np.filter.crossed = true;
        continue;
      }
      // 「下にあった（カード）」：このクリーチャーの下にあったカード（離れた時の能力）
      if (c.try(() => !!c.kind('rel', (t) => t.rel === 'bottom') && c.lit('に') && !!c.verb('ある', ['ta']))) {
        np.filter.wasUnderSource = true;
        continue;
      }
      // 「一番パワーが大きい」「パワーが一番小さい」
      const ext = c.try(() => {
        const first = !!c.kind('compare', (t) => t.op === 'most');
        if (!c.lit('パワー', 'が')) return null;
        if (!first && !c.kind('compare', (t) => t.op === 'most')) return null;
        const cmp = c.kind('compare', (t) => t.op === 'small' || t.op === 'big');
        return cmp ? (cmp.op === 'big' ? 'highest' : 'lowest') : null;
      });
      if (ext) {
        np.filter.extremePower = ext;
        continue;
      }
      // 「「ブロッカー」を持つ」：そのキーワードを持つ
      const hasKw = c.try(() => {
        const qt = c.kind('quote');
        if (!qt || !c.lit('を') || !c.verb('持つ', ['plain']) || !keywordLineFn) return null;
        const kw: Keywords = {};
        if (!keywordLineFn(textOf(qt.children), kw)) return null;
        const keys = Object.keys(kw);
        return keys.length === 1 && kw[keys[0] as keyof Keywords] === true ? keys[0] : null;
      });
      if (hasKw) {
        np.filter.hasKeyword = hasKw as CardFilter['hasKeyword'];
        continue;
      }
      // 「ドラゴン以外の」「光以外の」
      const except = c.try(() => {
        const w = c.kind('word', (t) => t.script === 'katakana' || t.script === 'kanji') ?? c.kind('civ');
        if (!w || !c.kind('compare', (t) => t.op === 'except') || !c.lit('の')) return null;
        return w;
      });
      if (except) {
        // 「サイキック以外の」：サイキックは種族ではなくカードの種類（textParser と同じ typeLabelIncludes）
        np.filter.not = except.kind === 'civ' ? { civilization: except.civ as Civilization } : TYPE_LABEL_WORDS.includes(except.text) ? { typeLabelIncludes: except.text } : { race: except.text };
        continue;
      }
      break;
    }
    // 「自分の手札を1枚捨てる」：手札そのもの（カードの名詞がない）
    const bareHand = c.try(() => {
      const z = c.kind('zone', (t) => t.zone === 'hand');
      return z && c.peek()?.text === 'を' ? z : null;
    });
    if (bareHand) {
      np.zone = 'hand';
      np.noun = 'card';
      return np;
    }
    // 「ツインパクト・クリーチャー」「ツインパクトカード」：ツインパクト
    if (c.kind('noun', (t) => t.noun === 'twin')) {
      np.filter.twinpact = true;
      c.lit('・');
      const after = c.kind('noun', (t) => ['creature', 'card'].includes(t.noun));
      np.noun = after?.noun ?? 'card';
      return np;
    }
    // 「ドラグハート」：カードの種類の表示に「ドラグハート」とあるカード
    if (c.kind('noun', (t) => t.noun === 'dragheart')) {
      np.noun = 'card';
      np.filter.typeLabelIncludes = 'ドラグハート';
      return np;
    }
    // 「サイキック・クリーチャー」：バトルゾーンのサイキック・クリーチャー（textParser と同じ typeLabelIncludes）
    if (c.kind('noun', (t) => t.noun === 'psychic')) {
      np.filter.typeLabelIncludes = 'サイキック';
      np.noun = 'creature';
      return np;
    }
    // 名詞
    const n = c.kind('noun', (t) => ['creature', 'card', 'element', 'shield', 'spell', 'player', 'evolution'].includes(t.noun));
    if (n) {
      np.noun = n.noun === 'evolution' ? 'creature' : n.noun;
      if (n.noun === 'evolution') np.filter.evolution = true;
    } else {
      // 名詞のない「ドルスザク」「ドラゴン」、「ドラゴン・クリーチャー」「魔導具クリーチャー」：種族のクリーチャー
      // 「ジョーカーズまたはビートジョッキー」：どちらかの種族
      const races: string[] = [];
      for (;;) {
        const w = c.kind('word', (t) => t.script === 'katakana' || t.script === 'kanji');
        if (!w) return races.length ? null : null;
        races.push(w.text);
        if (!c.try(() => !!c.kind('conj', (t) => t.conj === 'or') && c.peek()?.kind === 'word')) break;
      }
      // 「サムライ・カード」：その種族のカード（クリーチャーとは限らない）
      if (c.try(() => c.lit('・') && !!c.kind('noun', (t) => t.noun === 'card'))) {
        np.noun = 'card';
        if (races.length === 1) np.filter.race = races[0];
        else np.filter.races = races;
        return np;
      }
      c.try(() => (c.lit('・'), !!c.kind('noun', (t) => t.noun === 'creature')));
      np.noun = 'creature';
      if (races.length === 1) np.filter.race = races[0];
      else np.filter.races = races;
    }
    return np;
  });
}

/** 名詞句を対象指定にする */
function toTarget(np: NP, count: TargetSpec['count'], upTo: boolean, from?: { owner?: 'self' | 'opponent' | 'any'; zones: Zone[] }): TargetSpec {
  const zone: Zone = from?.zones[0] ?? np.zone ?? (np.noun === 'shield' ? 'shield' : 'battle');
  const owner = from?.owner ?? np.owner ?? (zone === 'battle' ? 'any' : 'self');
  const filter: CardFilter = { ...np.filter };
  if ((np.noun === 'creature' && (zone !== 'battle' || filter.race)) || (np.noun === 'creature' && Object.keys(filter).length === 0 && zone !== 'battle')) filter.cardType = 'creature';
  if (np.noun === 'spell') filter.cardType = 'spell';
  // 手札・墓地などの「エレメント」：呪文以外のカード
  if (np.noun === 'element' && zone !== 'battle') filter.not = { cardType: 'spell' };
  return {
    owner,
    zone,
    count,
    ...(upTo ? { upTo: true } : {}),
    ...(Object.keys(filter).length ? { filter } : {}),
    ...(from && from.zones.length > 1 ? { extraZones: from.zones.slice(1) } : {}),
    // エレメント・バトルゾーンのカード：クリーチャー以外（フィールド・タマシードなど）も選べる
    ...((zone === 'battle' && np.noun === 'card') || (np.noun === 'element' && zone !== 'graveyard') ? { element: true } : {}),
  };
}

// ───────────────────────── 目的語 ─────────────────────────

interface Obj {
  np: NP;
  count: TargetSpec['count'];
  upTo: boolean;
  from?: { owner?: 'self' | 'opponent' | 'any'; zones: Zone[] };
}

/** 移動元：「自分の手札または墓地から」「バトルゾーンから」 */
function parseFrom(c: Cur): Obj['from'] | null {
  return c.try(() => {
    let owner: 'self' | 'opponent' | 'any' | undefined;
    // 「両プレイヤーの墓地から」：どちらのプレイヤーのものでも
    if (c.lit('両', 'プレイヤー', 'の')) owner = 'any';
    const p = owner ? null : c.try(() => {
      const t = c.kind('player', (x) => x.player === 'self' || x.player === 'opponent');
      return t && c.lit('の') ? t : null;
    });
    if (p) owner = PLAYER[p.text];
    const zones: Zone[] = [];
    const z = c.kind('zone');
    if (!z || !ZONE_OF[z.zone]) return null;
    zones.push(ZONE_OF[z.zone]!);
    while (c.lit('または') || c.lit('と')) {
      const z2 = c.kind('zone');
      if (!z2 || !ZONE_OF[z2.zone]) return null;
      zones.push(ZONE_OF[z2.zone]!);
    }
    if (!c.lit('から')) return null;
    c.lit('、');
    return { owner, zones };
  });
}

/** 数：「1体」「2枚まで」「すべて」「好きな数」 */
function parseCount(c: Cur): { count: TargetSpec['count']; upTo: boolean } | null {
  const n = c.kind('count', (t) => !t.ordinal && ['体', '枚', 'つ'].includes(t.unit));
  if (n) return { count: n.n, upTo: c.lit('まで') };
  if (c.kind('quant', (t) => t.quant === 'all')) return { count: 'all', upTo: false };
  if (c.kind('quant', (t) => t.quant === 'any')) return { count: 99, upTo: true };
  return null;
}

/** 「コスト（パワー）の合計が9以下になるように」「パワーの合計がこのクリーチャーのパワー以下になるように」：選ぶカードの合計の上限 */
function parseTotalLimit(c: Cur): Pick<TargetSpec, 'maxTotalCost' | 'maxTotalPower' | 'maxTotalPowerOfSource'> | null {
  return c.try(() => {
    const st = c.kind('stat', (t) => t.stat === 'cost' || t.stat === 'power');
    if (!st || !c.lit('の', '合計', 'が')) return null;
    let limit: number | 'source';
    const n = c.kind('number', (t) => !t.sign);
    if (n) limit = n.n;
    else if (st.stat === 'power' && c.lit('この', 'クリーチャー', 'の', 'パワー')) limit = 'source';
    else return null;
    if (!c.kind('compare', (t) => t.op === '<=') || !c.lit('に') || !c.verb('なる', ['plain']) || !c.kind('aux', (t) => t.aux === 'manner')) return null;
    return limit === 'source' ? { maxTotalPowerOfSource: true } : st.stat === 'cost' ? { maxTotalCost: limit } : { maxTotalPower: limit };
  });
}

/** 目的語：「相手のクリーチャーを1体」「ドルスザクを４体まで、自分の手札または墓地から」 */
function parseObject(c: Cur): Obj | null {
  return c.try(() => {
    const np = parseNP(c);
    if (!np || !c.lit('を')) return null;
    if (np.ref) return { np, count: 1, upTo: false };
    c.lit('、');
    const cnt = parseCount(c) ?? { count: 1 as TargetSpec['count'], upTo: false };
    c.lit('、');
    const from = parseFrom(c) ?? undefined;
    return { np, count: cnt.count, upTo: cnt.upTo, from };
  });
}

// ───────────────────────── 動詞句 ─────────────────────────

interface VerbPhrase {
  effects: EffectDef[];
  optional: boolean;
}

/** 文の終わりの「〜てもよい」 */
function endMay(c: Cur): boolean {
  return c.kind('aux', (t) => t.aux === 'may') !== null;
}

/** 移動先：「持ち主の墓地に」「自分のシールドゾーンに」「山札の下に」「持ち主のシールド1つの上に」 */
function parseDest(c: Cur): { to: MoveDest; faceDown?: boolean } | null {
  return c.try(() => {
    c.kind('player');
    c.lit('の');
    if (c.try(() => c.lit('シールド') && c.kind('count', (t) => t.n === 1) && c.lit('の', '上', 'に'))) return { to: 'shieldTop' as MoveDest };
    const z = c.kind('zone');
    if (z) {
      if (z.zone === 'deck') {
        if (c.lit('の', '下', 'に') || c.lit('の', '一番下', 'に')) return { to: 'deckBottom' as MoveDest };
        if (c.lit('の', '上', 'に') || c.lit('の', '一番上', 'に')) return { to: 'deckTop' as MoveDest };
        return null;
      }
      if (!c.lit('に')) return null;
      // 「シールドゾーンに新しいシールドとして置く」
      if (z.zone === 'shield') c.try(() => !!c.kind('adj', (t) => t.adj === 'new') && c.lit('シールド', 'として'));
      const map: Record<string, MoveDest> = { hand: 'hand', mana: 'mana', graveyard: 'graveyard', shield: 'shield', battle: 'battle', hyperspatial: 'hyperspatial' };
      return map[z.zone] ? { to: map[z.zone] } : null;
    }
    // 「シールドに加える」
    if (c.lit('シールド', 'に')) return { to: 'shield' as MoveDest };
    return null;
  });
}

/**
 * 目的語に続く動詞句を読み、効果にする。target は目的語の対象（「それ」は ref: 'chosen'、誘発の原因は ref: 'event'）
 */
function parseVerbPhrase(c: Cur, target: TargetSpec | 'self', ctx: Ctx): VerbPhrase | null {
  return c.try(() => {
    let free = false;
    let faceUp = false;
    let faceDown = false;
    let tapped = false;
    // 修飾：「コストを支払わずに」「表向きにして」「裏向きにして」「タップして」
    for (let g = 0; g < 4; g++) {
      if (c.try(() => c.lit('コスト', 'を') && c.verb('支払う', ['nu']) && c.lit('に'))) {
        free = true;
        continue;
      }
      if (c.try(() => c.lit('表向き', 'に') && c.verb('する', ['te', 'renyo']))) {
        faceUp = true;
        c.lit('、');
        continue;
      }
      if (c.try(() => c.lit('裏向き', 'に') && c.verb('する', ['te', 'renyo']))) {
        faceDown = true;
        continue;
      }
      if (c.kind('adv', (t) => t.adv === 'immediately')) continue;
      // 「タップして（マナゾーンに置く）」
      if (c.verb('タップする', ['te'])) {
        tapped = true;
        continue;
      }
      break;
    }
    // 「タップまたはアンタップする」
    if (target !== 'self' && c.try(() => c.verb('タップする', ['stem']) && c.kind('conj', (t) => t.conj === 'or') && c.verb('アンタップする', ['plain']))) {
      return { effects: [{ type: 'tapOrUntap', target }], optional: endMay(c) };
    }
    // 「シールド化する」
    if (c.try(() => c.lit('シールド') && c.verb('化する', ['plain', 'te']))) {
      const optional = endMay(c);
      if (target === 'self') return { effects: [{ type: 'selfAction', action: 'shield' }], optional };
      return { effects: [{ type: 'move', target, to: 'shield' }], optional };
    }
    const dest = parseDest(c);
    if (dest) {
      // 「持ち主のマナゾーンにタップして置く」
      if (c.verb('タップする', ['te'])) tapped = true;
      if (!c.verb(['置く', '加える', '戻す', '出す'])) return null;
      const optional = endMay(c);
      // 超次元ゾーンへ置く：このクリーチャー自身か、バトルゾーンのクリーチャー（《NIGHTMAREの逆転撃》）。ほかは読まずに textParser の専用の読み取りに任せる
      if (dest.to === 'hyperspatial' && target !== 'self' && target.zone !== 'battle') return null;
      const to: MoveDest = dest.to === 'shield' && faceUp ? 'shieldTop' : dest.to;
      const tap = tapped ? { tapped: true } : {};
      if (target === 'self') {
        if (to === 'shield' && faceDown) return { effects: [{ type: 'selfAction', action: 'shield' }], optional };
        // 「このカードをバトルゾーンに出す」
        if (to === 'battle' && !free && !tapped) return { effects: [{ type: 'putSelfIntoBattle' }], optional };
        if (to === 'battle' || to === 'under' || to === 'shieldTop') return null;
        return { effects: [{ type: 'selfAction', action: to, ...tap } as EffectDef], optional };
      }
      if (to === 'battle' && free) return { effects: [{ type: 'playFree', target }], optional };
      return { effects: [{ type: 'move', target, to, ...tap }], optional };
    }
    // 「このカードを出す」
    if (target === 'self' && !free && c.verb('出す', ['plain'])) return { effects: [{ type: 'putSelfIntoBattle' }], optional: endMay(c) };
    // 「コストを支払わずに召喚する／唱える」
    const playV = free ? c.verb(['召喚する', '唱える', '使う', '実行する', '出す']) : null;
    if (playV) {
      const optional = endMay(c);
      if (target === 'self') return null;
      // 「〜を1枚、自分の手札からコストを支払わずに使う」：手札から使う専用の効果（クリーチャーも呪文も。textParser と同じ）
      if ((playV.lemma === '使う' || playV.lemma === '実行する') && target.zone === 'hand' && target.owner === 'self' && target.count === 1 && !target.extraZones && !target.upTo) {
        return { effects: [{ type: 'playFromHandFree', ...(target.filter ? { filter: target.filter } : {}) }], optional };
      }
      return { effects: [{ type: 'playFree', target, ...(playV.lemma === '唱える' ? { as: 'spell' as const } : {}) }], optional };
    }
    // 「〜を1体、自分の超次元ゾーン（手札・墓地）から出す」：移動先を言わずに「出す」
    if (target !== 'self' && c.try(() => c.verb('出す', ['plain', 'te']))) {
      const optional = endMay(c);
      return { effects: [free ? { type: 'playFree', target } : { type: 'move', target, to: 'battle' }], optional };
    }
    // 「自分の手札を1枚捨てる」
    if (c.verb('捨てる')) {
      const optional = endMay(c);
      if (target === 'self') return { effects: [{ type: 'selfAction', action: 'graveyard' }], optional };
      return { effects: [{ type: 'move', target, to: 'graveyard' }], optional };
    }
    if (c.verb('破壊する')) {
      const optional = endMay(c);
      return { effects: [target === 'self' ? { type: 'selfAction', action: 'destroy' } : { type: 'destroy', target }], optional };
    }
    for (const [lemma, type] of [
      ['タップする', 'tap'],
      ['アンタップする', 'untap'],
    ] as const) {
      if (c.verb(lemma)) {
        const optional = endMay(c);
        return { effects: [target === 'self' ? { type: 'selfAction', action: type } : { type, target }], optional };
      }
    }
    if (c.verb('選ぶ')) {
      const optional = endMay(c);
      if (target === 'self') return null;
      return { effects: [{ type: 'choose', target }], optional };
    }
    if (c.verb('見る')) {
      const optional = endMay(c);
      if (target === 'self') return null;
      return { effects: [{ type: 'choose', target, reveal: true }], optional };
    }
    // 「その2体をバトルさせる」：直前に選んだクリーチャーと、相手のクリーチャーをバトルさせる
    if (c.verb('バトルする', ['causative'])) {
      const optional = endMay(c);
      if (!ctx.pendingFight) return null;
      const fighterTarget = ctx.pendingFight;
      ctx.pendingFight = undefined;
      return { effects: [{ type: 'fight', target: fighterTarget, fighter: 'chosen' }], optional };
    }
    void ctx;
    return null;
  });
}

// ───────────────────────── 効果の文 ─────────────────────────

/** 文をまたいで覚えておくこと */
interface Ctx {
  kind: Kind;
  /** 誘発の原因のカードを「それ」で指せる */
  event: boolean;
  /** 「AとBを選ぶ。その2体をバトルさせる」：2体目の対象（1体目は choose で選ぶ） */
  pendingFight?: TargetSpec;
  /** 直前にカードを選んだ（「それ」で指せる） */
  chosen: boolean;
}

interface Group {
  optional: boolean;
  effects: EffectDef[];
}

/** 「それ」の対象：誘発の原因か、直前に選んだカード */
function refTarget(np: NP, ctx: Ctx): TargetSpec {
  if (ctx.event && !ctx.chosen) return { owner: 'any', zone: 'battle', count: 'all', ref: 'event' };
  return { owner: np.owner ?? 'any', zone: np.zone ?? 'battle', count: 'all', ref: 'chosen', anyZone: true };
}

/** 効果の文1つ（「。」まで）を読む。読めなければ null */
function parseEffectSentence(ts: Token[], ctx: Ctx): VerbPhrase | null {
  // 「それがドラゴンなら、〜」：直前に選んだ（動かした）カードが条件に合う時だけ
  const head = new Cur(ts);
  const ifChosen = ctx.chosen
    ? head.try(() => {
        if (!head.lit('それ', 'が')) return null;
        const np = parseNP(head);
        if (!np || np.ref || !head.kind('aux', (t) => t.aux === 'if') || !head.lit('、')) return null;
        // 山札・墓地のカードを指すので、「〜のクリーチャーなら」はクリーチャーであることも条件にする（呪文などは合わない）
        return np.noun === 'creature' && !np.filter.cardType && !np.filter.race && !np.filter.races ? { ...np.filter, cardType: 'creature' as const } : np.filter;
      })
    : null;
  if (ifChosen) {
    const inner = parseEffectSentence(head.rest(), ctx);
    return inner && { effects: [{ type: 'conditional', condition: { type: 'chosenMatches', filter: ifChosen }, then: inner.optional ? [{ type: 'optional', effects: inner.effects }] : inner.effects }], optional: false };
  }
  const c = new Cur(ts);
  // 「その選んだクリーチャーとこのクリーチャーをバトルさせる」「このクリーチャーとその選んだクリーチャーを〜」
  const fight = c.try(() => {
    const chosen = () => c.try(() => c.lit('その') && (c.verb('選ぶ', ['ta']) || true) && c.lit('クリーチャー'));
    const me = () => c.lit('この', 'クリーチャー');
    if (!((chosen() && c.lit('と') && me()) || (me() && c.lit('と') && chosen()))) return null;
    if (!c.lit('を') || !c.verb('バトルする', ['causative'])) return null;
    const optional = endMay(c);
    return c.done ? { effects: [{ type: 'fight', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' } } as EffectDef], optional } : null;
  });
  if (fight) return fight;
  // 「そのターン、そのクリーチャーは攻撃できない」「次の自分のターンのはじめまで、それらはアンタップしない」「次の相手のターンのはじめに、〜アンタップしない」
  const refGrant = c.try(() => {
    let until = false;
    let atNextOppStart = false;
    if (!c.lit('この', 'ターン', '、') && !c.lit('その', 'ターン', '、')) {
      const d = parseDuration(c);
      if (d === 'untilNextTurn') until = true;
      else if (c.try(() => c.kind('time', (t) => t.time === 'next') && c.lit('の', '相手', 'の', 'ターン', 'の') && c.kind('time', (t) => t.time === 'start') && c.lit('に', '、'))) atNextOppStart = true;
      else return null;
    }
    if (!(c.lit('それら', 'の', 'クリーチャー') || c.lit('それら') || c.lit('それ') || c.lit('その', 'クリーチャー'))) return null;
    let kw: Keywords | null = null;
    // 「〜、そのクリーチャーに「A」と「B」を与える」
    if (c.lit('に')) {
      if (atNextOppStart) return null;
      const g: Keywords = {};
      for (;;) {
        const q = c.kind('quote');
        if (!q || !keywordLineFn || !keywordLineFn(textOf(q.children), g)) return null;
        if (!c.lit('と')) break;
      }
      if (!c.lit('を') || !c.verb('与える', ['plain'])) return null;
      kw = g;
    } else {
      if (!c.lit('は')) return null;
      c.lit('、');
      if (c.verb('アンタップする', ['nai', 'passiveNai'])) kw = { noUntap: true };
      else if (!atNextOppStart) kw = parseRestriction(c);
    }
    if (!kw || !c.done || (kw.noUntap && !until && !atNextOppStart)) return null;
    const ref = ctx.event && !ctx.chosen ? 'event' : 'chosen';
    const target: TargetSpec = { owner: 'any', zone: 'battle', count: 'all', ref, ...(atNextOppStart && ref === 'chosen' ? { anyZone: true } : {}) };
    return { effects: [{ type: 'grantKeyword', target, keywords: kw, ...(until || atNextOppStart ? { untilNextTurn: true } : {}) } as EffectDef], optional: false };
  });
  if (refGrant) return refGrant;
  // 「このクリーチャーの下にあるカードを1枚（選び、）（自分の）墓地に置く」「〜をすべて」「〜を好きな数」
  const under = c.try(() => {
    if (!c.lit('この', 'クリーチャー', 'の') || !c.kind('rel', (t) => t.rel === 'bottom') || !c.lit('に', 'ある', 'カード', 'を')) return null;
    let e: EffectDef | null = null;
    const n = c.kind('count');
    if (n) e = { type: 'discardUnder', count: n.n };
    else if (c.kind('quant', (t) => t.quant === 'all')) e = { type: 'discardUnder', count: 0 };
    else if (c.lit('好きな', '数')) e = { type: 'discardUnder', count: 1, upTo: true };
    if (!e) return null;
    c.lit('、');
    c.try(() => c.verb('選ぶ', ['renyo']) && c.lit('、'));
    c.lit('自分', 'の');
    if (!c.lit('墓地', 'に') || !c.verb('置く', ['plain', 'te'])) return null;
    const optional = endMay(c);
    return c.done ? { effects: [e], optional } : null;
  });
  if (under) return under;
  const fixed = parseFixedSentence(c, ctx);
  if (fixed) return fixed;
  const special = parseSpecialSentence(c, ctx);
  if (special) return c.done ? special : null;
  const effects: EffectDef[] = [];
  let optional = false;
  // 節を「〜し、」「〜選び、」でつなぐ
  let tailDone = false;
  for (let guard = 0; guard < 6 && !c.done; guard++) {
    // 2つ目からの節が、文の終わりまで決まった形の文（「〜し、相手の手札を1枚見ないで選び、捨てさせる」）
    if (guard > 0) {
      const tail = parseFixedSentence(new Cur(c.rest()), ctx);
      if (tail) {
        // 「〜を1体選び、相手はそれに封印を1つ付ける」：選ぶ効果をその対象にまとめる
        const prev = effects[effects.length - 1];
        const t0 = tail.effects.length === 1 ? tail.effects[0] : null;
        if (prev?.type === 'choose' && !prev.reveal && t0 && 'target' in t0 && typeof t0.target === 'object' && t0.target.ref === 'chosen') {
          effects[effects.length - 1] = { ...t0, target: prev.target } as EffectDef;
          optional ||= tail.optional;
          tailDone = true;
          break;
        }
        effects.push(...tail.effects);
        optional ||= tail.optional;
        tailDone = true;
        break;
      }
    }
    const phrase = parseClause(c, ctx);
    if (!phrase) return null;
    // 「〜を1体選び、破壊する」：選ぶだけの節の後に目的語のない節が続けば、選んだカードにまとめる
    const last = effects[effects.length - 1];
    if (last?.type === 'choose' && !last.reveal && phrase.implicit && phrase.effects.length === 1 && 'target' in phrase.effects[0]) {
      const e = phrase.effects[0] as EffectDef & { target: TargetSpec };
      if (e.target.ref === 'chosen') {
        effects[effects.length - 1] = { ...e, target: last.target } as EffectDef;
        optional ||= phrase.optional;
        if (c.lit('、')) continue;
        break;
      }
    }
    effects.push(...phrase.effects);
    optional ||= phrase.optional;
    // 「1体選んで破壊し、」：「選んで」の後は読点なしで次の動詞が続く
    const chooseTe = phrase.effects.length === 1 && phrase.effects[0].type === 'choose' && c.peek()?.kind === 'verb';
    if (!c.lit('、') && !chooseTe) break;
    // 「〜置き、その後、〜」：文の途中のつなぎ
    if (c.kind('conj', (t) => t.conj === 'then')) c.lit('、');
  }
  if (!c.done && !tailDone) return null;
  return effects.length ? { effects, optional } : null;
}

/**
 * 1文で決まった形の効果（文全体を読めた時だけ返す）：
 * 手札を捨てる（見ないで・見て・相手が自分で）、シールドをブレイクする、ゲームに勝つ、山札から引く、相手が自分で選んで破壊する、
 * 「〜1体につき、〜」のくり返し、「このターン、相手は〜を出せない／唱えられない」
 */
function parseFixedSentence(c: Cur, ctx: Ctx): VerbPhrase | null {
  const one = (e: EffectDef, optional = false): VerbPhrase | null => (c.done ? { effects: [e], optional } : null);
  return (
    // 「アビス・メクレイド5する」「ハンター・W・メクレイド10する」：山札の上から3枚（W は6枚）見て、コストN以下の（種族の）カードを1枚（W は2枚）使う
    c.try(() => {
      // 「テスト・メクレイド」：辞書にない種族名は別の語に分かれる
      const raceWord = c.try(() => {
        const w = c.kind('word', (t) => t.script === 'katakana' || t.script === 'kanji') ?? c.kind('civ', () => true);
        return w && c.lit('・') ? w.text : null;
      });
      const k = c.kind('keyword', (t) => /メクレイド$/.test(t.keyword));
      const n = k && c.kind('number', (t) => !t.sign);
      if (!k || !n || !c.verb('する', ['plain'])) return null;
      const w = /W・メクレイド$/.test(k.keyword);
      const race = raceWord ?? k.keyword.replace(/・?(?:W・)?メクレイド$/, '');
      // 「火・メクレイド」「クリーチャー・メクレイド」「火のクリーチャー・メクレイド」は種族ではなく文明・カードの種類
      const kind = race.match(/^(?:(光|水|闇|火|自然)の?)?(クリーチャー)?$/);
      const civ = kind?.[1] && ({ 光: 'light', 水: 'water', 闇: 'darkness', 火: 'fire', 自然: 'nature' } as Record<string, Civilization>)[kind[1]];
      const what: CardFilter = !race ? {} : kind && (kind[1] || kind[2]) ? { ...(civ ? { civilization: civ } : {}), ...(kind[2] ? { cardType: 'creature' as const } : {}) } : { race };
      return c.done
        ? {
            effects: [
              { type: 'lookAtTop', count: w ? 6 : 3, pickCount: w ? 2 : 1, pickFilter: { ...what, maxCost: n.n }, pickTo: 'none', restTo: 'deckBottom', mekuraid: true },
              { type: 'playFree', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen', anyZone: true } },
              { type: 'mekuraidDone' },
            ] as EffectDef[],
            optional: false,
          }
        : null;
    }) ??
    // 「GR召喚を2回する」
    c.try(() => {
      if (!c.kind('keyword', (t) => t.keyword === 'GR召喚') || !c.lit('を')) return null;
      const n = c.kind('count', (t) => t.unit === '回');
      return n && c.verb('する', ['plain']) ? one({ type: 'grSummon', count: n.n }) : null;
    }) ??
    // 「（自分の・自身の）山札の上から1枚目（4枚まで）をマナゾーンに置く」「〜をシールド化する」「自分の山札の一番下のカードを墓地に置く」
    c.try(() => {
      c.try(() => !!c.kind('player', (t) => t.player === 'self' || t.player === 'own') && c.lit('の'));
      if (!c.lit('山札', 'の')) return null;
      const r = c.kind('rel', (t) => t.rel === 'top' || t.rel === 'bottommost');
      if (!r) return null;
      let count = 1;
      // 「4枚まで」：0枚からその枚数までを選ぶ（「3枚まで、シールド化する」のように読点でもよい）
      let upTo = false;
      if (r.rel === 'top') {
        if (!c.lit('から')) return null;
        const n = c.kind('count', (t) => t.unit === '枚');
        if (!n) return null;
        count = n.n;
        upTo = !!c.kind('aux', (t) => t.aux === 'until');
        if (!c.lit('を') && upTo) c.lit('、');
      } else if (!c.lit('の', 'カード', 'を')) return null;
      let to: 'mana' | 'graveyard' | 'shield' | null = null;
      if (c.try(() => c.lit('シールド') && !!c.verb('化する', ['plain', 'te']))) to = 'shield';
      else {
        const z = c.kind('zone', (t) => t.zone === 'mana' || t.zone === 'graveyard');
        if (z && c.lit('に') && c.verb('置く', ['plain', 'te'])) to = z.zone as 'mana' | 'graveyard';
      }
      if (!to) return null;
      return one({ type: 'deckTopTo', count, to, ...(r.rel === 'bottommost' ? { fromBottom: true } : {}), ...(upTo ? { upTo: true } : {}) }, endMay(c));
    }) ??
    // 「自分の墓地にあるカードをすべて山札に加え、シャッフルする」
    c.try(() =>
      c.lit('自分', 'の', '墓地', 'に', 'ある', 'カード', 'を') && c.kind('quant', (t) => t.quant === 'all') && c.lit('山札', 'に') && c.verb('加える', ['renyo']) && c.lit('、') && c.verb('シャッフルする', ['plain'])
        ? one({ type: 'graveyardToDeck' })
        : null,
    ) ??
    // 移動元が先に来る：「自分の墓地からカードを1枚、手札に戻す」
    c.try(() => {
      const from = parseFrom(c);
      if (!from) return null;
      const np = parseNP(c);
      if (!np || np.ref || !c.lit('を')) return null;
      const cnt = parseCount(c);
      if (!cnt) return null;
      c.try(() => !!c.verb('選ぶ', ['renyo']));
      c.lit('、');
      const vp = parseVerbPhrase(c, toTarget(np, cnt.count, cnt.upTo, from), ctx);
      return vp && c.done ? vp : null;
    }) ??
    // 「コスト（パワー）の合計が9以下になるように、〜を選び、破壊する」「パワーの合計がこのクリーチャーのパワー以下になるように〜」
    c.try(() => {
      const lim = parseTotalLimit(c);
      if (!lim) return null;
      c.lit('、');
      const inner = parseEffectSentence(c.rest(), ctx);
      if (!inner || inner.effects.length !== 1) return null;
      const e = inner.effects[0];
      if (!('target' in e) || typeof e.target !== 'object' || e.target.ref) return null;
      return { effects: [{ ...e, target: { ...e.target, ...lim } } as EffectDef], optional: inner.optional };
    }) ??
    // 目的語が先に来る：「相手のクリーチャーを、パワーの合計が3000以下になるように好きな数選び、破壊する」
    c.try(() => {
      const np = parseNP(c);
      if (!np || np.ref || !c.lit('を')) return null;
      c.lit('、');
      const lim = parseTotalLimit(c);
      if (!lim) return null;
      c.lit('、');
      const cnt = parseCount(c);
      if (!cnt || cnt.count === 'all' || !c.verb('選ぶ', ['renyo'])) return null;
      c.lit('、');
      const vp = parseVerbPhrase(c, { ...toTarget(np, cnt.count, cnt.upTo), ...lim }, ctx);
      return vp && c.done ? vp : null;
    }) ??
    // 「このクリーチャーに含まれるカードの枚数まで、自分の山札の上からマナゾーンに置く」
    c.try(() => {
      if (!c.lit('この', 'クリーチャー', 'に') || !c.verb('含む', ['passive']) || !c.lit('カード', 'の', '枚数', 'まで', '、')) return null;
      c.lit('自分', 'の');
      return c.lit('山札', 'の', '上', 'から', 'マナゾーン', 'に') && c.verb('置く', ['plain']) ? one({ type: 'deckTopTo', count: 0, to: 'mana', countUnder: true, upTo: true }) : null;
    }) ??
    // 「各プレイヤーは自身のシールドゾーンにあるカードを3枚ずつ選び、残りを墓地に置く」：選んだ数だけ残す
    c.try(() => {
      if (!c.lit('各プレイヤー', 'は', '自身', 'の', 'シールドゾーン', 'に', 'ある', 'カード', 'を')) return null;
      const n = c.kind('count');
      if (!n || !c.lit('ずつ') || !c.verb('選ぶ', ['renyo']) || !c.lit('、', '残り', 'を', '墓地', 'に') || !c.verb('置く', ['plain'])) return null;
      return c.done
        ? {
            effects: [
              { type: 'move', target: { owner: 'self', zone: 'shield', count: 'all', keep: n.n }, to: 'graveyard' },
              { type: 'move', target: { owner: 'opponent', zone: 'shield', count: 'all', keep: n.n, chooser: 'owner' }, to: 'graveyard' },
            ] as EffectDef[],
            optional: false,
          }
        : null;
    }) ??
    // 「相手のゴッドのリンクを無限の数、外す」
    c.try(() => (c.lit('相手', 'の', 'ゴッド', 'の', 'リンク', 'を', '無限', 'の', '数', '、') && c.verb('外す', ['plain']) ? one({ type: 'godUnlink', who: 'opponent' }) : null)) ??
    // 「自分の墓地にあるカードすべてと、自分のマナゾーンにあるカードすべてを入れ替える」
    c.try(() => {
      if (!c.lit('自分', 'の', '墓地', 'に', 'ある', 'カード', 'すべて', 'と')) return null;
      c.lit('、');
      if (!c.lit('自分', 'の', 'マナゾーン', 'に', 'ある', 'カード', 'すべて', 'を') || !c.verb('入れ替える', ['plain', 'te'])) return null;
      // 「〜入れ替えてもよい」：textParser と同じく optional で包む
      if (endMay(c)) return one({ type: 'optional', effects: [{ type: 'swapGraveMana' }] });
      return one({ type: 'swapGraveMana' });
    }) ??
    // 「自分のクロスギアを好きな数、コストを支払わずに自分のクリーチャーにクロスしてもよい」
    c.try(() => {
      if (!c.lit('自分', 'の', 'クロスギア', 'を') || !c.kind('quant', (t) => t.quant === 'any')) return null;
      c.lit('、');
      if (!c.lit('コスト', 'を') || !c.verb('支払う', ['nu']) || !c.lit('に', '自分', 'の', 'クリーチャー', 'に') || !c.verb('クロスする', ['plain', 'te'])) return null;
      return one({ type: 'attachGear', target: { owner: 'self', zone: 'battle', count: 99, upTo: true, element: true, filter: { typeLabelIncludes: 'クロスギア' } }, to: 'choose' }, endMay(c));
    }) ??
    // 「自分のマナゾーンと墓地からカードを最大1枚ずつ、このクリーチャーの下に置いてもよい」
    c.try(() => {
      if (!c.lit('自分', 'の')) return null;
      const zs: ('mana' | 'graveyard' | 'hand')[] = [];
      for (;;) {
        const z = c.kind('zone', (t) => t.zone === 'mana' || t.zone === 'graveyard' || t.zone === 'hand');
        if (!z) return null;
        zs.push(z.zone as 'mana' | 'graveyard' | 'hand');
        if (!c.lit('と')) break;
      }
      if (zs.length < 2 || !c.lit('から', 'カード', 'を')) return null;
      const upTo = c.lit('最大');
      const n = c.kind('count');
      if (!n || !c.lit('ずつ')) return null;
      c.lit('、');
      if (!c.lit('この', 'クリーチャー', 'の') || !c.kind('rel', (t) => t.rel === 'bottom') || !c.lit('に') || !c.verb('置く', ['plain', 'te'])) return null;
      const optional = endMay(c);
      return c.done ? { effects: zs.map((zone) => ({ type: 'move', target: { owner: 'self', zone, count: n.n, ...(upTo ? { upTo: true } : {}) }, to: 'under' }) as EffectDef), optional } : null;
    }) ??
    // 「相手はそれに封印を1つ付ける」
    c.try(() => {
      c.try(() => !!c.kind('player') && c.lit('は'));
      if (!c.lit('それ', 'に', '封印', 'を') || !c.kind('count', (t) => t.n === 1) || !c.verb('付ける', ['plain'])) return null;
      return one({ type: 'seal', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' } });
    }) ??
    // 「次の自分のターンのはじめまで、自分はゲームに負けず、相手はゲームに勝てない」
    c.try(() => {
      if (parseDuration(c) !== 'untilNextTurn') return null;
      if (!c.lit('自分', 'は', 'ゲーム', 'に') || !c.verb('負ける', ['nu']) || !c.lit('、', '相手', 'は', 'ゲーム', 'に') || !c.verb('勝つ', ['cannot'])) return null;
      return one({ type: 'turnStatic', static: { type: 'cannotLose', who: 'self' }, untilNextTurn: true } as EffectDef);
    }) ??
    // 「数字を1つ選ぶ」
    c.try(() => (c.lit('数字', 'を') && c.kind('count', (t) => t.n === 1) && c.verb('選ぶ', ['plain']) ? one({ type: 'chooseNumber' }) : null)) ??
    // 「その攻撃の後、〜」：攻撃が終わった後に行う
    c.try(() => {
      if (!c.lit('その') || !c.verb('攻撃する', ['stem']) || !c.lit('の') || !c.kind('rel', (t) => t.rel === 'after') || !c.lit('、')) return null;
      const inner = parseEffectSentence(c.rest(), ctx);
      return inner && !inner.optional ? { effects: [{ type: 'afterAttack', effects: inner.effects }], optional: false } : null;
    }) ??
    // 「このターン、自分のクリーチャー1体に「スピードアタッカー」を与える」
    c.try(() => {
      if (parseDuration(c) !== 'turn') return null;
      const np = parseNP(c);
      if (!np || np.ref || np.noun !== 'creature') return null;
      const cnt = parseCount(c);
      if (!cnt || !c.lit('に')) return null;
      const kw: Keywords = {};
      for (;;) {
        const q = c.kind('quote');
        if (!q || !keywordLineFn || !keywordLineFn(textOf(q.children), kw)) return null;
        if (!c.lit('と')) break;
      }
      if (!c.lit('を') || !c.verb('与える', ['plain'])) return null;
      return one({ type: 'grantKeyword', target: toTarget(np, cnt.count, cnt.upTo), keywords: kw });
    }) ??
    // 「次の自分のターンのはじめまで、このクリーチャーは離れない」
    c.try(() => {
      const d = parseDuration(c);
      if (d !== 'untilNextTurn' || !c.lit('この', 'クリーチャー', 'は') || !c.verb('離れる', ['nai'])) return null;
      return one({ type: 'grantKeyword', target: 'self', keywords: { cannotLeave: true }, untilNextTurn: true });
    }) ??
    // 「相手の手札を1枚見ないで選び、捨てさせる」
    c.try(() => {
      if (!c.lit('相手', 'の', '手札', 'を')) return null;
      const n = c.kind('count');
      if (!n || !c.verb('見る', ['nai']) || !c.lit('で') || !c.verb('選ぶ', ['renyo']) || !c.lit('、') || !c.verb('捨てる', ['causative'])) return null;
      return one({ type: 'discardRandom', count: n.n });
    }) ??
    // 「相手の手札を見て（その中から）（クリーチャーを）1体（まで）選び、捨てさせる」
    c.try(() => {
      if (!c.lit('相手', 'の', '手札', 'を') || !c.verb('見る', ['te'])) return null;
      c.lit('、');
      c.lit('その', '中', 'から');
      const np = c.try(() => {
        const x = parseNP(c);
        return x && c.lit('を') ? x : null;
      });
      const cnt = parseCount(c);
      if (!cnt || !c.verb('選ぶ', ['renyo']) || !c.lit('、')) return null;
      // 「〜選び、捨てさせる」「〜選び、持ち主の山札の一番下に置く」
      const to = c.verb('捨てる', ['causative']) ? 'graveyard' : c.lit('持ち主', 'の', '山札', 'の', '一番下', 'に') && c.verb('置く', ['plain']) ? 'deckBottom' : null;
      if (!to) return null;
      const filter: CardFilter = np ? { ...np.filter, ...(np.noun === 'creature' ? { cardType: 'creature' as const } : np.noun === 'spell' ? { cardType: 'spell' as const } : {}) } : {};
      return one({ type: 'move', target: { owner: 'opponent', zone: 'hand', count: cnt.count, ...(cnt.upTo ? { upTo: true } : {}), ...(Object.keys(filter).length ? { filter } : {}) }, to });
    }) ??
    // 「相手は自身の手札を1枚選んで捨てる」「相手は自身の手札をすべて捨てる」
    c.try(() => {
      if (!c.lit('相手', 'は', '自身', 'の', '手札', 'を')) return null;
      if (c.kind('quant', (t) => t.quant === 'all')) return c.verb('捨てる', ['plain']) ? one({ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all' }, to: 'graveyard' }) : null;
      const n = c.kind('count');
      if (!n || !c.verb('選ぶ', ['te', 'renyo'])) return null;
      c.lit('、');
      if (!c.verb('捨てる', ['plain'])) return null;
      return one({ type: 'move', target: { owner: 'opponent', zone: 'hand', count: n.n, chooser: 'owner' }, to: 'graveyard' });
    }) ??
    // 「相手は自身のエレメントを1つ選び、破壊する」
    c.try(() => {
      if (!c.lit('相手', 'は', '自身', 'の')) return null;
      const np = parseNP(c);
      if (!np || np.ref || !['creature', 'element'].includes(np.noun) || !c.lit('を')) return null;
      const n = c.kind('count');
      if (!n || !c.verb('選ぶ', ['renyo']) || !c.lit('、') || !c.verb('破壊する', ['plain'])) return null;
      return one({ type: 'destroy', target: { ...toTarget({ ...np, owner: 'opponent' }, n.n, false), chooser: 'owner' } });
    }) ??
    // 「相手のシールドを2つブレイクする」
    c.try(() => {
      if (!c.lit('相手', 'の', 'シールド', 'を')) return null;
      const n = c.kind('count');
      return n && c.verb('ブレイクする', ['plain']) ? one({ type: 'breakShields', count: n.n }) : null;
    }) ??
    // 「自分はゲームに勝つ」
    c.try(() => (c.lit('自分', 'は', 'ゲーム', 'に') && c.verb('勝つ', ['plain']) ? one({ type: 'winGame' }) : null)) ??
    // 「その持ち主は（、）カードを1枚引く」：直前に選んだカードの持ち主が引く
    c.try(() => {
      if (!c.lit('その', '持ち主', 'は')) return null;
      c.lit('、');
      if (!c.lit('カード', 'を')) return null;
      const n = c.kind('count');
      return n && c.verb('引く', ['plain']) && c.done ? one({ type: 'draw', count: n.n, who: 'chosenOwner' }) : null;
    }) ??
    // 「自分の山札からカードを3枚（まで）引く」
    c.try(() => {
      if (!c.lit('自分', 'の', '山札', 'から', 'カード', 'を')) return null;
      const n = c.kind('count');
      if (!n) return null;
      const upTo = !!c.kind('aux', (t) => t.aux === 'until');
      if (!c.verb('引く', ['plain', 'te'])) return null;
      return one({ type: 'draw', count: n.n, ...(upTo ? { upTo: true } : {}) }, endMay(c));
    }) ??
    // 「自分のクリーチャー1体につき、カードを1枚引く」
    c.try(() => {
      const per = parsePer(c);
      if (!per || !c.lit('、')) return null;
      const inner = parseEffectSentence(c.rest(), ctx);
      if (!inner) return null;
      return { effects: [{ type: 'repeat', per: per.per, unit: per.unit, effects: inner.effects }], optional: inner.optional };
    }) ??
    // 「このターン、相手はコスト7以下のクリーチャーを出せない」「次の自分のターンのはじめまで、相手はコスト5以下の呪文を唱えられない」
    c.try(() => {
      // 「次の相手のターン中、」：次の相手のターンの間だけ。「次の、相手のターンの終わりまで、」：次の自分のターンのはじめまでと同じ扱い（textParser と同じ）
      let onlyOpp = false;
      let d: ReturnType<typeof parseDuration> = null;
      if (c.try(() => !!c.kind('time', (t) => t.time === 'next') && c.lit('の', '相手', 'の', 'ターン', '中', '、'))) {
        d = 'untilNextTurn';
        onlyOpp = true;
      } else if (c.try(() => !!c.kind('time', (t) => t.time === 'next') && c.lit('の', '、', '相手', 'の', 'ターン', 'の') && !!c.kind('time', (t) => t.time === 'end') && c.lit('まで', '、'))) d = 'untilNextTurn';
      else d = parseDuration(c);
      if (d !== 'turn' && d !== 'untilNextTurn') return null;
      const p = c.kind('player', (t) => t.player === 'self' || t.player === 'opponent');
      if (!p || !c.lit('は')) return null;
      const until = { ...(d === 'untilNextTurn' ? { untilNextTurn: true } : {}), ...(onlyOpp ? { onlyOpponentTurn: true } : {}) };
      // 「相手は各ターン1度しか、クリーチャーで攻撃もブロックもできない」：攻撃・ブロックそれぞれ各ターン1回まで
      const limit = c.try(() => {
        if (!c.kind('quant', (t) => t.quant === 'each') || !c.lit('ターン')) return null;
        const n = c.kind('count', (t) => t.unit === '度' || t.unit === '回');
        if (!n || !c.lit('しか')) return null;
        c.lit('、');
        if (!c.lit('クリーチャー', 'で') || !c.verb('攻撃する', ['stem']) || !c.lit('も') || !c.verb('ブロックする', ['stem']) || !c.lit('も') || !c.verb('できる', ['nai'])) return null;
        return n.n;
      });
      if (limit !== null) {
        const who0 = PLAYER[p.text] as 'self' | 'opponent';
        return c.done
          ? {
              effects: (['attack', 'block'] as const).map((what) => ({ type: 'turnStatic', static: { type: 'playLimit', who: who0, what, max: limit }, ...until }) as EffectDef),
              optional: false,
            }
          : null;
      }
      const np = parseNP(c);
      if (!np || np.ref || np.owner || np.zone || !c.lit('を')) return null;
      const who = PLAYER[p.text] as 'self' | 'opponent';
      const filter = Object.keys(np.filter).length ? { filter: np.filter } : {};
      let st: StaticAbility | null = null;
      if (np.noun === 'creature' && c.verb('出す', ['cannot'])) st = { type: 'cannotEnter', who, ...filter } as StaticAbility;
      else if (np.noun === 'spell' && c.verb('唱える', ['passiveNai'])) st = { type: 'cannotCast', who, ...filter } as StaticAbility;
      if (!st) return null;
      return one({ type: 'turnStatic', static: st, ...(d === 'untilNextTurn' ? { untilNextTurn: true } : {}), ...(onlyOpp ? { onlyOpponentTurn: true } : {}) } as EffectDef);
    })
  );
}

/**
 * 山札の上から置く節：「自分の山札の上から1枚目をタップして自分のマナゾーンに置く」「自分の山札の上からさらにもう1枚、タップしてマナゾーンに置く」
 * 「自分の山札の上から3枚を墓地に置く」
 */
function parseDeckTopClause(c: Cur): VerbPhrase | null {
  return c.try(() => {
    const who = c.kind('player', (t) => t.player === 'self' || t.player === 'opponent');
    if (!who || !c.lit('の', '山札', 'の', '上', 'から')) return null;
    c.kind('conj', (t) => t.conj === 'also');
    c.kind('adv', (t) => t.adv === 'more');
    const n = c.kind('count', (t) => t.unit === '枚');
    if (!n) return null;
    // 「1枚目を」「3枚を」「もう1枚、」
    if (!c.lit('を')) c.lit('、');
    c.lit('、');
    const tapped = !!c.try(() => c.verb('タップする', ['te']));
    c.try(() => c.kind('player') && c.lit('の'));
    const z = c.kind('zone', (t) => ['mana', 'graveyard', 'hand', 'shield'].includes(t.zone));
    if (!z || !c.lit('に') || !c.verb(['置く', '加える'], ['plain', 'renyo', 'te'])) return null;
    const optional = endMay(c);
    const effect: EffectDef = {
      type: 'deckTopTo',
      count: n.ordinal ? 1 : n.n,
      to: z.zone as 'mana' | 'graveyard' | 'hand' | 'shield',
      ...(who.player === 'opponent' ? { who: 'opponent' as const } : {}),
      ...(tapped ? { tapped: true } : {}),
    };
    return { effects: [effect], optional };
  });
}

/** 節：目的語＋動詞句、または目的語のない動詞句（「持ち主の手札に戻す」「表向きにして〜置く」） */
function parseClause(c: Cur, ctx: Ctx): (VerbPhrase & { implicit: boolean }) | null {
  return c.try(() => {
    // 「もう一度自分の手札を1枚捨てる」：「もう一度」は読み飛ばす（同じ動作をもう一度行うだけ）
    c.try(() => (c.kind('adv', (t) => t.adv === 'more') && c.kind('count', (t) => t.unit === '度') ? true : null));
    // 「カードを3枚まで引き、」：つながった節の中のドロー
    const drawClause = c.try(() => {
      if (!c.lit('カード', 'を')) return null;
      const n = c.kind('count', (t) => t.unit === '枚');
      const upTo = c.lit('まで');
      if (!n || !c.verb('引く', ['plain', 'te', 'renyo'])) return null;
      return { effects: [{ type: 'draw', count: n.n, ...(upTo ? { upTo: true } : {}) }] as EffectDef[], optional: endMay(c), implicit: false };
    });
    if (drawClause) return drawClause;
    const deckTop = parseDeckTopClause(c);
    if (deckTop) {
      ctx.chosen = true;
      return { ...deckTop, implicit: false };
    }
    // 「自分のクリーチャーを1体と、相手のクリーチャーを1体、バトルゾーンから選ぶ」
    const pair = c.try(() => {
      const a = parseNP(c);
      if (!a || !c.lit('を')) return null;
      const ca = parseCount(c);
      if (!ca || !c.lit('と')) return null;
      c.lit('、');
      const b = parseNP(c);
      if (!b || !c.lit('を')) return null;
      const cb = parseCount(c);
      if (!cb) return null;
      c.lit('、');
      const from = parseFrom(c) ?? undefined;
      if (!c.verb('選ぶ')) return null;
      const optional = endMay(c);
      ctx.pendingFight = toTarget(b, cb.count, false, from);
      ctx.chosen = true;
      return { effects: [{ type: 'choose', target: toTarget(a, ca.count, false, from) }] as EffectDef[], optional, implicit: false };
    });
    if (pair) return pair;
    const obj = parseObject(c);
    if (obj) {
      const target: TargetSpec | 'self' = obj.np.ref === 'this' ? 'self' : obj.np.ref === 'chosen' ? refTarget(obj.np, ctx) : toTarget(obj.np, obj.count, obj.upTo, obj.from);
      const vp = parseVerbPhrase(c, target, ctx);
      if (!vp) return null;
      if (vp.effects.some((e) => e.type === 'choose')) ctx.chosen = true;
      return { ...vp, implicit: false };
    }
    // 目的語のない節：直前に選んだカード、または誘発の原因
    const implicit: TargetSpec = ctx.event && !ctx.chosen ? { owner: 'any', zone: 'battle', count: 'all', ref: 'event' } : { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen', anyZone: true };
    const vp = parseVerbPhrase(c, implicit, ctx);
    return vp ? { ...vp, implicit: true } : null;
  });
}

/** 決まった言い方の文：カードを引く・追加ターン・ガチンコ・ジャッジ・山札の上から置く */
function parseSpecialSentence(c: Cur, ctx: Ctx): VerbPhrase | null {
  return c.try((): VerbPhrase | null => {
    // 「カードをN枚引く」
    const draw = c.try(() => {
      if (!c.lit('カード', 'を')) return null;
      const n = c.kind('count', (t) => t.unit === '枚');
      const upTo = c.lit('まで');
      if (!n || !c.verb('引く', ['plain', 'te'])) return null;
      return { effects: [{ type: 'draw', count: n.n, ...(upTo ? { upTo: true } : {}) }] as EffectDef[], optional: endMay(c) };
    });
    if (draw) return draw;
    // 追加ターン：「このターンの後で（に、）自分のターンをもう一度行う」「このターンの後、自分はもう1度ターンを行う」
    const extra = c.try(() => {
      if (!c.lit('この', 'ターン', 'の', '後')) return null;
      c.lit('で') || c.lit('に');
      c.lit('、');
      const head = c.any(['自分', 'の', 'ターン', 'を'], ['自分', 'は']);
      if (!c.kind('adv', (t) => t.adv === 'more') || !c.kind('count', (t) => t.n === 1 && t.unit === '度')) return null;
      if (!head && !c.lit('自分', 'の', 'ターン', 'を')) return null;
      c.lit('ターン', 'を');
      return c.verb(['行う', '追加する'], ['plain']) ? { effects: [{ type: 'extraTurn' }] as EffectDef[], optional: false } : null;
    });
    if (extra) return extra;
    // 「ターンの残りをとばす」
    if (c.try(() => c.lit('ターン', 'の', '残り', 'を') && c.verb('とばす', ['plain']))) return { effects: [{ type: 'skipRestOfTurn' }], optional: false };
    // 「相手とガチンコ・ジャッジする」（勝った時の文は後で then に入れる）
    if (c.try(() => c.lit('相手', 'と', 'ガチンコ・ジャッジ') && c.verb('する', ['plain']))) return { effects: [{ type: 'gachinko', then: [] }], optional: false };
    // 「そのプレイヤーは自身の山札の上から1枚目を裏向きのまま、新しいシールドとしてシールドゾーンに置く」
    const newShield = c.try(() => {
      const who = c.lit('その', 'プレイヤー', 'は') ? 'chosenOwner' : null;
      if (who) {
        if (!c.lit('自身', 'の')) return null;
      } else if (!c.lit('自分', 'の')) return null;
      const opts = parseDeckTopShield(c);
      if (!opts) return null;
      const base = { type: 'deckTopTo' as const, count: 1, ...(who ? { who: 'chosenOwner' as const } : {}) };
      if (opts.length === 1) return { effects: [{ ...base, to: opts[0] }] as EffectDef[], optional: false };
      return {
        effects: [
          {
            type: 'chooseOne',
            options: opts.map((to) => ({ label: to === 'shield' ? '裏向きのまま新しいシールドにする' : '表向きにしてシールド1つの上に置く', effects: [{ ...base, to }] as EffectDef[] })),
          },
        ] as EffectDef[],
        optional: false,
      };
    });
    if (newShield) return newShield;
    void ctx;
    return null;
  });
}

/**
 * 「山札の上から1枚目を（、）裏向きのまま（、）新しいシールドとして（自分の）シールドゾーンに置く（か、表向きにして自分のシールド1つの上に置く）」
 * の「山札の」から後を読み、置き方の一覧を返す
 */
function parseDeckTopShield(c: Cur): ('shield' | 'shieldTop')[] | null {
  return c.try(() => {
    if (!c.lit('山札', 'の', '上', 'から') || !c.kind('count', (t) => t.n === 1 && t.unit === '枚') || !c.lit('を')) return null;
    c.lit('、');
    const out: ('shield' | 'shieldTop')[] = [];
    if (!(c.lit('裏向き', 'の', 'まま') || true)) return null;
    c.lit('、');
    if (!c.try(() => c.kind('adj', (t) => t.adj === 'new') && c.lit('シールド', 'として'))) return null;
    c.try(() => c.kind('player') && c.lit('の'));
    if (!c.lit('シールドゾーン', 'に') || !c.verb('置く', ['plain'])) return null;
    out.push('shield');
    if (c.lit('か')) {
      c.lit('、');
      if (!c.try(() => c.lit('表向き', 'に') && c.verb('する', ['te']))) return null;
      c.try(() => c.kind('player') && c.lit('の'));
      if (!c.lit('シールド') || !c.kind('count', (t) => t.n === 1) || !c.lit('の', '上', 'に') || !c.verb('置く', ['plain'])) return null;
      out.push('shieldTop');
    }
    return out;
  });
}

/** 山札を見る効果の3文：「山札の上からN枚を表向きにする（見る）」「その中から〜を〜選び、〜に出す」「残りを〜山札の下に置く」 */
function parseLookSentences(sentences: Token[][], i: number): { effect: EffectDef; used: number } | null {
  const c1 = new Cur(sentences[i]);
  const count = c1.try(() => {
    if (!c1.lit('自分', 'の', '山札', 'の', '上', 'から')) return null;
    const n = c1.kind('count', (t) => t.unit === '枚' && !t.ordinal);
    if (!n || !c1.lit('を')) return null;
    if (c1.try(() => c1.lit('表向き', 'に') && c1.verb('する', ['plain'])) || c1.verb('見る', ['plain'])) return n.n;
    return null;
  });
  if (count === null || !c1.done || !sentences[i + 1]) return null;
  const c2 = new Cur(sentences[i + 1]);
  // 「残りを好きな順序で（自分の）山札の下（一番下）に置く（戻す）」「残りを墓地に置く」
  const parseRest = (c: Cur): 'deckBottom' | 'graveyard' | null =>
    c.try(() => {
      if (!c.lit('残り', 'を')) return null;
      c.lit('好きな', '順序', 'で');
      c.lit('自分', 'の');
      if (c.lit('山札', 'の', '下', 'に') || c.lit('山札', 'の', '一番下', 'に')) return c.verb(['置く', '戻す'], ['plain']) ? 'deckBottom' : null;
      if (c.lit('墓地', 'に')) return c.verb('置く', ['plain']) ? 'graveyard' : null;
      return null;
    });
  let restInPick: 'deckBottom' | 'graveyard' | null = null;
  const pick = c2.try(() => {
    // 「その中から（、）〜を」「そのうちの1枚を」
    if (!c2.lit('その', '中', 'から') && !c2.lit('そのうち', 'の')) return null;
    c2.lit('、');
    // 「そのうちの1枚を手札に加え、残りを〜」：名詞のない数だけの形（どのカードでもよい）
    const bareCnt = c2.try(() => {
      const n = c2.kind('count', (t) => !t.ordinal && ['枚', '体', 'つ'].includes(t.unit));
      return n && c2.lit('を') ? n : null;
    });
    if (bareCnt) {
      c2.lit('、');
      const dest = parseDest(c2);
      const v = dest && c2.verb(['出す', '加える', '置く'], ['plain', 'renyo', 'te']);
      if (!dest || !v) return null;
      const may = v.form === 'te' ? endMay(c2) : false;
      if (v.form === 'te' && !may) return null;
      if (v.form === 'renyo') {
        if (!c2.lit('、')) return null;
        restInPick = parseRest(c2);
        if (!restInPick) return null;
      }
      const pickTo = dest.to === 'battle' || dest.to === 'hand' || dest.to === 'mana' || dest.to === 'graveyard' ? dest.to : null;
      if (!pickTo || !c2.done) return null;
      return { pickTo, pickCount: bareCnt.n, mustPick: !may, filter: {}, maxTotal: undefined };
    }
    const np = parseNP(c2);
    if (!np || !c2.lit('を')) return null;
    c2.lit('、');
    let maxTotal: number | undefined;
    const tot = c2.try(() => {
      if (!c2.lit('コスト', 'の', '合計', 'が')) return null;
      const n = c2.kind('number');
      if (!n || !c2.kind('compare', (t) => t.op === '<=') || !c2.lit('に') || !c2.verb('なる', ['plain']) || !c2.kind('aux', (t) => t.aux === 'manner')) return null;
      return n.n;
    });
    if (tot !== null) maxTotal = tot;
    const cnt = parseCount(c2);
    if (!cnt) return null;
    // 「〜を1体選び、出す」：選ぶは書かないこともある（「〜を1体、自分の手札に加えてもよい」）
    c2.lit('、');
    if (c2.verb('選ぶ', ['renyo', 'te'])) c2.lit('、');
    const dest = parseDest(c2);
    const v = dest && c2.verb(['出す', '加える', '置く'], ['plain', 'te']);
    if (!dest || !v) return null;
    const may = v.form === 'te' ? endMay(c2) : false;
    if (v.form === 'te' && !may) return null;
    const pickTo = dest.to === 'battle' || dest.to === 'hand' || dest.to === 'mana' || dest.to === 'graveyard' ? dest.to : null;
    if (!pickTo || !c2.done) return null;
    const filter = { ...np.filter, ...(np.noun === 'creature' ? { cardType: 'creature' as const } : np.noun === 'spell' ? { cardType: 'spell' as const } : {}) };
    return { pickTo, pickCount: cnt.count === 'all' ? 99 : cnt.count, mustPick: !cnt.upTo && !may, filter, maxTotal };
  });
  if (!pick) return null;
  let restTo: 'deckBottom' | 'graveyard' | 'shuffle' = restInPick ?? 'deckBottom';
  let used = 2;
  if (!restInPick && sentences[i + 2]) {
    const c3 = new Cur(sentences[i + 2]);
    const rest = c3.try(() => {
      const r = parseRest(c3);
      return r && c3.done ? r : null;
    });
    if (rest) {
      restTo = rest;
      used = 3;
    }
  }
  return {
    effect: {
      type: 'lookAtTop',
      count,
      pickCount: pick.pickCount,
      ...(Object.keys(pick.filter).length ? { pickFilter: pick.filter } : {}),
      pickTo: pick.pickTo,
      restTo,
      ...(pick.mustPick ? { mustPick: true } : {}),
      ...(pick.maxTotal !== undefined ? { pickMaxTotalCost: pick.maxTotal } : {}),
    },
    used,
  };
}

/** 効果の文を順に読み、まとまり（任意かどうか）に分ける */
function parseEffectSentences(sentences: Token[][], ctx: Ctx): Group[] | null {
  const groups: Group[] = [];
  for (let i = 0; i < sentences.length; i++) {
    let ts = sentences[i];
    const look = parseLookSentences(sentences, i);
    if (look) {
      groups.push({ optional: false, effects: [look.effect] });
      i += look.used - 1;
      continue;
    }
    // 文頭のつなぎ：「その後、」「そうしたら、」「自分が勝ったら、」
    const c = new Cur(ts);
    let link: 'then' | 'ifDone' | 'win' | null = null;
    if (c.kind('conj', (t) => t.conj === 'then')) link = 'then';
    else if (c.kind('conj', (t) => t.conj === 'ifDone')) link = 'ifDone';
    else if (c.try(() => c.lit('自分', 'が') && c.verb('勝つ', ['tara']))) link = 'win';
    if (link) {
      c.lit('、');
      ts = c.rest();
    }
    const vp = parseEffectSentence(ts, ctx);
    if (!vp) return null;
    const last = groups[groups.length - 1];
    // 「自分が勝ったら、〜」：直前のガチンコ・ジャッジの then
    if (link === 'win') {
      const g = last?.effects[last.effects.length - 1];
      if (!g || g.type !== 'gachinko' || vp.optional) return null;
      g.then.push(...vp.effects);
      continue;
    }
    // 「そうしたら、〜」・「それ」「その2体」を指す文：直前の任意のまとまりに続ける
    // 「〜を1体選んでもよい。（そうしたら、）その選んだクリーチャーとこのクリーチャーをバトルさせる」：選ぶ効果をバトルの対象にまとめる
    const prev = last?.effects[last.effects.length - 1];
    const only = vp.effects.length === 1 ? vp.effects[0] : null;
    // 「〜を1体選ぶ。次の自分のターンのはじめまで、そのクリーチャーは攻撃できない」も同じ
    const onChosen = only && 'target' in only && typeof only.target === 'object' && only.target.ref === 'chosen' && !only.target.anyZone && !(only.type === 'fight' && only.fighter);
    if (prev?.type === 'choose' && !prev.reveal && onChosen && (only.type === 'fight' || only.type === 'grantKeyword' || only.type === 'seal') && !vp.optional && link !== 'then') {
      last!.effects[last!.effects.length - 1] = { ...only, target: prev.target } as EffectDef;
      continue;
    }
    // 「〜をバトルゾーンに出す。（期間、）そのクリーチャーに「X」を与える」：出す効果の grant にまとめる（textParser と同じ）
    if (prev?.type === 'move' && prev.to === 'battle' && !prev.grant && only?.type === 'grantKeyword' && onChosen && !vp.optional && link !== 'then') {
      last!.effects[last!.effects.length - 1] = { ...prev, grant: { keywords: only.keywords, ...(only.untilNextTurn ? { untilNextTurn: true } : {}) } };
      continue;
    }
    const refersChosen = vp.effects.some((e) => (e.type === 'fight' && e.fighter === 'chosen') || ('target' in e && typeof e.target === 'object' && e.target.ref === 'chosen'));
    if (last && (link === 'ifDone' || (refersChosen && last.optional && link !== 'then'))) {
      const fx: EffectDef[] = vp.optional ? [{ type: 'optional', effects: vp.effects }] : vp.effects;
      // 「〜してもよい。そうしたら、〜」：前の効果を実際に行った時だけ（textParser と同じ ifChosen）
      // 前の効果が自分自身を動かす（selfAction）時は選んだカードを記録しないので包まない（まとまり全体が任意なので、行った時だけ続く）
      const prevFx = last.effects[last.effects.length - 1];
      if (link === 'ifDone' && last.optional && prevFx?.type !== 'selfAction') last.effects.push({ type: 'ifChosen', then: fx });
      else last.effects.push(...fx);
      continue;
    }
    groups.push({ optional: vp.optional, effects: vp.effects });
  }
  return groups.length ? groups : null;
}

/** まとまりを1つの効果の並びにする（任意のまとまりは optional で包む） */
function flatten(groups: Group[]): { effects: EffectDef[]; optional: boolean } {
  if (groups.length === 1) return groups[0];
  return { effects: groups.flatMap((g) => (g.optional ? [{ type: 'optional', effects: g.effects } as EffectDef] : g.effects)), optional: false };
}

// ───────────────────────── 誘発 ─────────────────────────

interface Trig {
  when: TriggerEvent;
  who?: 'self' | 'opponent' | 'any';
  filter?: CardFilter;
  condition?: Condition;
  /** 誘発の原因のカードを「それ」で指せる */
  event?: boolean;
  /** 手札にある間の誘発にもなる時の種類 */
  hand?: HandTrigger['when'];
  byEffect?: boolean;
  duringTurn?: 'self' | 'opponent';
  movedFrom?: Zone;
  movedTo?: Zone;
  /** 「〜出た時または〜超次元ゾーンに置かれた時」：同じ効果の2つ目の誘発 */
  alsoMovedTo?: Zone;
  /** 「自分のクリーチャーが出た時」：このクリーチャー自身の誘発（onSummon など）も同じ効果で作る */
  alsoWhen?: TriggerEvent;
  /** 「このクリーチャーまたは〜」：自分自身の誘発には filter を付けない（filter は他のクリーチャーの条件） */
  alsoWhenNoFilter?: boolean;
}

/** 文頭の誘発（「〜時、」「〜に、」まで）を読む */
function parseTrigger(c: Cur): Trig | null {
  return c.try((): Trig | null => {
    // 「このクリーチャーの攻撃の終わりに」
    if (c.lit('この', 'クリーチャー', 'の') && c.verb('攻撃する', ['stem']) && c.lit('の', '終わり', 'に', '、')) return { when: 'onAttackEnd' };
    return null;
  }) ??
    c.try((): Trig | null => {
      // 「各ブレイクの前に」（このクリーチャーの）
      c.lit('この', 'クリーチャー', 'の');
      if (c.kind('quant', (t) => t.quant === 'each') && c.verb('ブレイクする', ['stem']) && c.lit('の', '前', 'に', '、')) return { when: 'onBeforeBreak' };
      return null;
    }) ??
    c.try((): Trig | null => {
      // 「自分のターンの終わりに」「相手のターンの終わりに」
      const p = c.kind('player', (t) => t.player === 'self' || t.player === 'opponent');
      if (!p || !c.lit('の', 'ターン', 'の')) return null;
      const tm = c.kind('time', (t) => t.time === 'start' || t.time === 'end');
      if (!tm || !c.lit('に', '、')) return null;
      const when: TriggerEvent = tm.time === 'start' ? 'onTurnStart' : 'onTurnEnd';
      const who = PLAYER[p.text];
      return { when, ...(who === 'opponent' ? { who } : {}), ...(when === 'onTurnEnd' ? { hand: who === 'opponent' ? 'opponentTurnEnd' : 'ownTurnEnd' } : {}) } as Trig;
    }) ??
    c.try((): Trig | null => {
      // 「このクリーチャー（タマシード）が（バトルゾーンに）出た時」「〜をバトルゾーンに出した時」「〜が「革命チェンジ」によって出た時」
      // 「このタマシードを自分の手札からマナゾーンに置いた時」「〜出た時または自分の超次元ゾーンに置かれた時」
      if (!c.lit('この')) return null;
      const subj = c.kind('noun', (t) => t.noun === 'creature' || t.noun === 'tamaseed' || t.noun === 'card');
      if (!subj) return null;
      // 「このカードを自分の手札からマナゾーンに置いた時」（呪文にも書ける）：「このカード」はゾーンを移る形だけ
      if (subj.noun === 'card' && c.text() !== 'を') return null;
      if (c.lit('を')) {
        const moved = c.try(() => {
          if (!c.lit('自分', 'の')) return null;
          const from = c.kind('zone');
          if (!from || !c.lit('から')) return null;
          const to = c.kind('zone');
          if (!to || !c.lit('に') || !c.verb('置く', ['ta']) || !c.lit('時', '、')) return null;
          return { from: ZONE_OF[from.zone], to: ZONE_OF[to.zone] };
        });
        if (moved?.from && moved.to) return { when: 'onSelfMoved', movedFrom: moved.from, movedTo: moved.to };
        c.lit('バトルゾーン', 'に');
        return c.verb('出す', ['ta']) && c.lit('時', '、') ? { when: 'onSummon' } : null;
      }
      if (!c.lit('が')) return null;
      // 「このクリーチャーがどこからでも自分の墓地に置かれた時」：どのゾーンからでも
      const anyToGrave = c.try(() => {
        if (!c.lit('どこ', 'から', 'で', 'も')) return null;
        c.lit('、');
        c.lit('自分', 'の');
        return c.kind('zone', (t) => t.zone === 'graveyard') && c.lit('に') && c.verb('置く', ['passiveTa']) && c.lit('時', '、') ? true : null;
      });
      if (anyToGrave) return { when: 'onSelfMoved', movedTo: 'graveyard' };
      if (c.verb('攻撃する', ['plain']) && c.lit('時', '、')) return { when: 'onAttack' };
      // 自分自身の出来事：「破壊された時」「離れた時」「ブロックした時」「タップした時」「攻撃された時」「バトルに勝った時」
      const selfEvent = c.try((): TriggerEvent | null => {
        const ev: TriggerEvent | null = c.verb('破壊する', ['passiveTa'])
          ? 'onDestroyed'
          : c.verb('攻撃する', ['passiveTa'])
            ? 'onAttacked'
            : c.verb('離れる', ['ta'])
              ? 'onLeave'
              : c.verb('ブロックする', ['ta', 'plain'])
                ? 'onBlock'
                : c.verb('タップする', ['ta'])
                  ? 'onTap'
                  : c.try(() => c.lit('バトル', 'に') && c.verb('勝つ', ['ta']))
                    ? 'onBattleWin'
                    : c.try(() => c.lit('相手', 'に') && c.verb('選ぶ', ['passiveTa']))
                      ? 'onTargeted'
                      : null;
        return ev && c.lit('時', '、') ? ev : null;
      });
      if (selfEvent) return { when: selfEvent };
      let condition: Condition | undefined;
      const q = c.kind('quote');
      if (q) {
        if (textOf(q.children) !== '革命チェンジ' || !c.lit('によって')) return null;
        condition = { type: 'enteredByRevolution' };
      }
      // 「召喚によって出た時」：召喚で出た時だけ（textParser はこの条件を落としていた）
      if (!q && c.try(() => c.verb('召喚する', ['stem']) && c.lit('によって'))) condition = { type: 'entry', self: true, summoned: true };
      c.lit('バトルゾーン', 'に');
      if (!c.verb('出る', ['ta']) || !c.lit('時')) return null;
      const also = c.try(() => {
        if (!c.kind('conj', (t) => t.conj === 'or')) return null;
        c.lit('自分', 'の');
        const z = c.kind('zone');
        if (!z || !c.lit('に') || !c.verb('置く', ['passiveTa']) || !c.lit('時')) return null;
        return ZONE_OF[z.zone] ?? null;
      });
      if (!c.lit('、')) return null;
      return { when: 'onSummon', ...(condition ? { condition } : {}), ...(also ? { alsoMovedTo: also } : {}) };
    }) ??
    c.try((): Trig | null => {
      // 「（相手のターン中に、）相手が召喚以外の方法でクリーチャーをバトルゾーンに出した時」
      const turn = c.try(() => {
        const p = c.kind('player', (x) => x.player === 'self' || x.player === 'opponent');
        return p && c.lit('の', 'ターン', '中', 'に', '、') ? PLAYER[p.text] : null;
      });
      const p = c.kind('player', (x) => x.player === 'self' || x.player === 'opponent');
      if (!p || !c.lit('が')) return null;
      if (!c.verb('召喚する', ['stem']) || !c.kind('compare', (t) => t.op === 'except') || !c.lit('の', '方法', 'で')) return null;
      if (!c.lit('クリーチャー', 'を') || !c.lit('バトルゾーン', 'に') || !c.verb('出す', ['ta']) || !c.lit('時', '、')) return null;
      return { when: 'onOtherSummon', who: PLAYER[p.text], event: true, byEffect: true, ...(turn ? { duringTurn: turn } : {}) } as Trig;
    }) ??
    c.try((): Trig | null => {
      // 他のクリーチャーが主語：「相手のクリーチャーが出た時」「クリーチャーが攻撃する時」「自分の他のドラゴンが破壊された時」
      // 「自分のパワー5000以上のクリーチャーが出た時」「このクリーチャーまたは自分のコスト6以上のクリーチャーが出た時」
      const orSelf = c.try(() => c.lit('この', 'クリーチャー') && !!c.kind('conj', (t) => t.conj === 'or'));
      const np = parseNP(c);
      if (!np || np.ref || np.noun !== 'creature' || !c.lit('が')) return null;
      const who = np.owner ?? 'any';
      const filter: CardFilter = { ...np.filter };
      const ev = c.try((): [TriggerEvent, TriggerEvent | null, boolean] | null => {
        // [他の誘発, 自分自身の誘発, 「自分の〜」の時に自分自身も含むか]
        const e: [TriggerEvent, TriggerEvent | null, boolean] | null = c.verb('攻撃する', ['plain'])
          ? ['onOtherAttack', 'onAttack', true]
          : c.try(() => (c.lit('バトルゾーン', 'に'), !!c.verb('出る', ['ta'])))
            ? ['onOtherSummon', 'onSummon', true]
            : c.verb('破壊する', ['passiveTa'])
              ? ['onOtherDestroyed', 'onDestroyed', false]
              : c.try(() => (c.lit('バトルゾーン', 'を'), !!c.verb('離れる', ['ta'])))
                ? ['onOtherLeave', 'onLeave', false]
                : c.try(() => c.lit('バトル', 'に') && !!c.verb('勝つ', ['ta']))
                  ? ['onOtherBattleWin', 'onBattleWin', false]
                  : c.verb('タップする', ['ta'])
                    ? ['onOtherTap', 'onTap', false]
                    : c.try(() => (c.lit('相手', 'の'), c.lit('シールド', 'を') && !!c.verb('ブレイクする', ['ta'])))
                      ? ['onOtherBreak', 'onBreak', false]
                      : null;
        return e && c.lit('時', '、') ? e : null;
      });
      if (!ev) return null;
      const [when, selfWhen, ownIncludesSelf] = ev;
      // 自分自身も含む：「このクリーチャーまたは〜」、または他の・条件のつかない「自分のクリーチャーが出た時」（textParser と同じ）
      const alsoSelf = selfWhen && (orSelf || (ownIncludesSelf && who === 'self' && !filter.excludeSelf)) ? selfWhen : undefined;
      if (orSelf && !selfWhen) return null;
      return {
        when,
        who,
        event: true,
        ...(Object.keys(filter).length ? { filter } : {}),
        ...(alsoSelf ? { alsoWhen: alsoSelf, ...(orSelf ? { alsoWhenNoFilter: true } : {}) } : {}),
        ...(when === 'onOtherAttack' && who === 'any' && !Object.keys(filter).length ? { hand: 'anyAttack' } : {}),
      } as Trig;
    });
}

const COMMA = tokenize('、')[0];
const SELF_SUBJECT = tokenize('このクリーチャーが');

/**
 * 「このクリーチャーが出た時または攻撃する時、」「〜出た時または自分のターンの終わりに、」：「または」でつないだ誘発を1つずつ読む。
 * 2つ目からは主語（このクリーチャーが）が省かれるので、読めなければ補って読む。すべて読めた時だけ返す
 */
function parseTriggerList(ts: Token[]): { triggers: Token[][]; parsed: Trig[]; rest: Token[] } | null {
  const comma = ts.findIndex((t) => t.kind === 'punct' && (t.text === '、' || t.text === '。'));
  if (comma < 0 || ts[comma].text !== '、') return null;
  const parts: Token[][] = [[]];
  for (const t of ts.slice(0, comma)) {
    if (t.kind === 'conj' && t.conj === 'or') parts.push([]);
    else parts[parts.length - 1].push(t);
  }
  if (parts.length < 2) return null;
  const triggers: Token[][] = [];
  const parsed: Trig[] = [];
  for (const [i, raw] of parts.entries()) {
    const p = raw[0]?.kind === 'punct' && raw[0].text === '、' ? raw.slice(1) : raw;
    const tries = i === 0 ? [p] : [p, [...SELF_SUBJECT, ...p]];
    let ok = false;
    for (const cand of tries) {
      const c = new Cur([...cand, COMMA]);
      const t = parseTrigger(c);
      if (t && c.done && !t.alsoMovedTo) {
        triggers.push([...cand, COMMA]);
        // 手札にある間の誘発（hand）は、つないだ形では使わない
        parsed.push({ ...t, hand: undefined });
        ok = true;
        break;
      }
    }
    if (!ok) return null;
  }
  return { triggers, parsed, rest: ts.slice(comma + 1) };
}

// ───────────────────────── 条件 ─────────────────────────

const noShieldPlayer: Condition = {
  type: 'or',
  conditions: [
    { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '<=', right: 0 },
    { type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '<=', right: 0 },
  ],
};

interface Cond {
  condition?: Condition;
  /** 「それが〜クリーチャーなら」：誘発の原因のカードの条件 */
  eventFilter?: CardFilter;
  /** 「そのターン中に他の「X」をまだ使っていなければ」：使った記録を付ける */
  markUsed?: string;
}

/** 条件の節を1つ読む。cont: 「〜いて、」のように次の条件に続く */
function parseOneCondition(c: Cur): { cond: Cond; cont: boolean } | null {
  return c.try(() => {
    // 「シールドが１つもないプレイヤーがいれば（いて）」
    if (c.lit('シールド', 'が') && c.kind('count', (t) => t.n === 1) && c.lit('も', 'ない', 'プレイヤー', 'が')) {
      const v = c.verb('いる', ['ba', 'te']);
      if (!v || !c.lit('、')) return null;
      return { cond: { condition: noShieldPlayer }, cont: v.form === 'te' };
    }
    return null;
  }) ??
    c.try(() => {
      // 「自分のシールドが１つもなければ」
      const p = c.kind('player', (t) => t.player === 'self' || t.player === 'opponent');
      if (!p || !c.lit('の', 'シールド', 'が') || !c.kind('count', (t) => t.n === 1) || !c.lit('も', 'なければ', '、')) return null;
      return { cond: { condition: { type: 'compare', left: { who: PLAYER[p.text], zone: 'shield' }, op: '<=', right: 0 } as Condition }, cont: false };
    }) ??
    c.try(() => {
      // 「自分のマナゾーンに闇と火文明があれば」
      const p = c.kind('player', (t) => t.player === 'self' || t.player === 'opponent');
      if (!p || !c.lit('の', 'マナゾーン', 'に')) return null;
      const civs: Civilization[] = [];
      for (;;) {
        const cv = c.kind('civ');
        if (!cv || cv.civ === 'multi' || cv.civ === 'mono' || cv.civ === 'colorless') return null;
        civs.push(cv.civ);
        if (!c.lit('と')) break;
      }
      c.lit('文明');
      c.lit('の', 'カード');
      if (!c.lit('が') || !c.verb('ある', ['ba']) || !c.lit('、')) return null;
      const who = PLAYER[p.text];
      const conds: Condition[] = civs.map((civilization) => ({ type: 'compare', left: { who, zone: 'mana', filter: { civilization } }, op: '>=', right: 1 }));
      return { cond: { condition: conds.length === 1 ? conds[0] : { type: 'and', conditions: conds } }, cont: false };
    }) ??
    c.try(() => {
      // 「バトルゾーンに自分の《X》がなければ」
      if (!c.lit('バトルゾーン', 'に')) return null;
      const p = c.kind('player', (t) => t.player === 'self' || t.player === 'opponent');
      if (!p || !c.lit('の')) return null;
      const name = c.kind('cardName');
      if (!name || !c.lit('が', 'なければ', '、')) return null;
      return {
        cond: { condition: { type: 'not', condition: { type: 'compare', left: { who: PLAYER[p.text], zone: 'battle', filter: { nameIncludes: name.name } }, op: '>=', right: 1 } } as Condition },
        cont: false,
      };
    }) ??
    c.try(() => {
      // 「相手がそのターン中、マナゾーンのカードをタップせずに、クリーチャーを出すか呪文を唱えていて」
      const p = c.kind('player', (t) => t.player === 'self' || t.player === 'opponent');
      if (!p || !c.lit('が', 'その', 'ターン', '中')) return null;
      c.lit('に');
      c.lit('、');
      if (!c.lit('マナゾーン', 'の', 'カード', 'を') || !c.verb('タップする', ['nu']) || !c.lit('に')) return null;
      c.lit('、');
      if (!c.lit('クリーチャー', 'を') || !c.verb('出す', ['plain']) || !c.lit('か', '呪文', 'を') || !c.verb('唱える', ['te'])) return null;
      const v = c.verb('いる', ['te', 'ba']);
      if (!v || !c.lit('、')) return null;
      return { cond: { condition: { type: 'playedFreeThisTurn', who: PLAYER[p.text] } as Condition }, cont: v.form === 'te' };
    }) ??
    c.try(() => {
      // 「そのターン中に他の「X」をまだ使っていなければ」「そのターンに他の「X」を使っていなければ」
      if (!c.lit('その', 'ターン')) return null;
      c.lit('中');
      c.lit('に');
      if (!c.lit('他', 'の')) return null;
      const q = c.kind('quote');
      if (!q || !c.lit('を')) return null;
      c.kind('adv', (t) => t.adv === 'yet');
      if (!c.verb('使う', ['te']) || !c.verb('いる', ['nakereba']) || !c.lit('、')) return null;
      const key = textOf(q.children);
      return { cond: { condition: { type: 'not', condition: { type: 'usedThisTurn', key } } as Condition, markUsed: key }, cont: false };
    }) ??
    c.try(() => {
      // 「それが〜クリーチャーなら」：誘発の原因のカードの条件
      if (!c.lit('それ', 'が')) return null;
      const np = parseNP(c);
      if (!np || np.ref || !c.kind('aux', (t) => t.aux === 'if') || !c.lit('、')) return null;
      const filter: CardFilter = { ...np.filter, ...(np.noun === 'creature' ? { cardType: 'creature' as const } : {}) };
      return { cond: { eventFilter: filter }, cont: false };
    }) ??
    c.try(() => {
      // 「このクリーチャーの下に4枚以上カードがあれば」「このクリーチャーにカードが4枚以上含まれていれば」（このクリーチャー自身を含む）
      if (!c.lit('この', 'クリーチャー')) return null;
      if (c.lit('の') && c.kind('rel', (t) => t.rel === 'bottom') && c.lit('に')) {
        const n = c.kind('count');
        if (!n || !c.kind('compare', (t) => t.op === '>=') || !c.lit('カード', 'が') || !c.verb('ある', ['ba']) || !c.lit('、')) return null;
        return { cond: { condition: { type: 'underCount', min: n.n } as Condition }, cont: false };
      }
      return null;
    }) ??
    c.try(() => {
      // 数の条件：「自分のマナゾーンに火のカードが3枚以上あれば」「相手のシールドが5つ以上あれば」「自分の手札が1枚以下なら」
      // 「バトルゾーンに自分のクリーチャーが2体以上なければ」「自分のクリーチャーが4体以上あり、」
      const at = zoneHere(c);
      let who: 'self' | 'opponent' | undefined = at?.owner === 'any' ? undefined : at?.owner;
      let zone: Zone | undefined = at?.zone;
      let filter: CardFilter = {};
      // 「自分の手札が」「相手のマナゾーンのカードが」：ゾーンそのもの
      const bare = c.try(() => {
        const p = c.kind('player', (t) => t.player === 'self' || t.player === 'opponent');
        if (!p || !c.lit('の')) return null;
        const z = c.kind('zone', (t) => ['hand', 'mana', 'graveyard', 'deck', 'shield'].includes(t.zone));
        if (!z) return null;
        c.lit('の', 'カード');
        return c.peek()?.text === 'が' ? { who: PLAYER[p.text] as 'self' | 'opponent', zone: ZONE_OF[z.zone]! } : null;
      });
      if (bare) {
        if (at) return null;
        who = bare.who;
        zone = bare.zone;
      } else {
        const np = parseNP(c);
        if (!np || np.ref || np.noun === 'player') return null;
        if (np.owner === 'self' || np.owner === 'opponent') who ??= np.owner;
        zone ??= np.zone ?? (np.noun === 'shield' ? 'shield' : 'battle');
        filter = { ...np.filter, ...(np.noun === 'creature' && zone !== 'battle' ? { cardType: 'creature' as const } : np.noun === 'spell' ? { cardType: 'spell' as const } : {}) };
      }
      if (!who || zone === 'hyperspatial' || !c.lit('が')) return null;
      const n = c.kind('count');
      if (!n) return null;
      // 「13枚より少なければ」＝12枚以下、「3枚より多ければ」＝4枚以上
      const than = c.try(() => (c.lit('より') ? c.kind('compare', (t) => (t.op === 'less' || t.op === 'more') && t.form === 'ba') : null));
      if (than) {
        if (!c.lit('、')) return null;
        const less = than.op === 'less';
        const cond: Condition = { type: 'compare', left: { who, zone, ...(Object.keys(filter).length ? { filter } : {}) }, op: less ? '<=' : '>=', right: less ? n.n - 1 : n.n + 1 };
        return { cond: { condition: cond }, cont: false };
      }
      const cmp = c.kind('compare', (t) => t.op === '>=' || t.op === '<=');
      const op = cmp ? (cmp.op as '>=' | '<=') : '==';
      let not = false;
      let cont = false;
      const v = c.verb('ある', ['ba', 'renyo', 'te', 'nakereba']);
      if (v) {
        not = v.form === 'nakereba';
        cont = v.form === 'renyo' || v.form === 'te';
      } else if (c.kind('aux', (t) => t.aux === 'not')) not = true;
      else if (!c.kind('aux', (t) => t.aux === 'if')) return null;
      if (!c.lit('、')) return null;
      const cmpCond: Condition = { type: 'compare', left: { who, zone, ...(Object.keys(filter).length ? { filter } : {}) }, op, right: n.n };
      return { cond: { condition: not ? { type: 'not', condition: cmpCond } : cmpCond }, cont };
    }) ??
    c.try(() => {
      // 「（バトルゾーンに）自分の水のクリーチャーがあれば」「自分の墓地にドラゴンがなければ」「自分の他のジャイアントがあれば」
      const at = zoneHere(c);
      const np = parseNP(c);
      if (!np || np.ref || np.noun === 'player' || !c.lit('が')) return null;
      const not = c.lit('なければ') || !!c.verb('ある', ['nakereba']);
      if (!not && !c.verb('ある', ['ba'])) return null;
      if (!c.lit('、')) return null;
      const filter: CardFilter = { ...np.filter, ...(np.noun === 'creature' ? { cardType: 'creature' as const } : np.noun === 'spell' ? { cardType: 'spell' as const } : {}) };
      const who = at?.owner ?? np.owner ?? 'self';
      const zone = at?.zone ?? np.zone ?? 'battle';
      if (who === 'any' || zone === 'hyperspatial') return null;
      const has: Condition = { type: 'compare', left: { who, zone, ...(Object.keys(filter).length ? { filter } : {}) }, op: '>=', right: 1 };
      return { cond: { condition: not ? { type: 'not', condition: has } : has }, cont: false };
    });
}

/** 条件の場所：「自分の墓地にある」「バトルゾーンに」「自分のマナゾーンに」 */
function zoneHere(c: Cur): { owner?: 'self' | 'opponent' | 'any'; zone: Zone } | null {
  return (
    parseZoneAt(c) ??
    c.try(() => {
      const p = c.try(() => {
        const t = c.kind('player', (x) => x.player === 'self' || x.player === 'opponent');
        return t && c.lit('の') ? t : null;
      });
      const z = c.kind('zone');
      return z && ZONE_OF[z.zone] && c.lit('に') ? { owner: p ? PLAYER[p.text] : undefined, zone: ZONE_OF[z.zone]! } : null;
    })
  );
}

/** 条件の節を続けて読む（「〜いて、〜あれば、」） */
function parseConditions(c: Cur): Cond | null {
  const conds: Condition[] = [];
  const out: Cond = {};
  for (let g = 0; g < 4; g++) {
    const one = parseOneCondition(c);
    if (!one) return g === 0 ? null : null;
    if (one.cond.condition) conds.push(one.cond.condition);
    if (one.cond.eventFilter) out.eventFilter = one.cond.eventFilter;
    if (one.cond.markUsed) out.markUsed = one.cond.markUsed;
    if (!one.cont) break;
  }
  if (conds.length) out.condition = conds.length === 1 ? conds[0] : { type: 'and', conditions: conds };
  return out;
}

const andCond = (...cs: (Condition | undefined)[]): Condition | undefined => {
  const xs = cs.filter((x): x is Condition => !!x);
  return xs.length === 0 ? undefined : xs.length === 1 ? xs[0] : { type: 'and', conditions: xs };
};

// ───────────────────────── 常在効果・置換効果 ─────────────────────────

/** 攻撃・ブロックの制限：「攻撃できない」「攻撃もブロックもできない」「攻撃することができない」「自分を攻撃できない」 */
function parseRestriction(c: Cur): Keywords | null {
  return c.try(() => {
    const me = c.lit('自分', 'を');
    if (c.verb('攻撃する', ['cannot'])) return me ? { cannotAttackPlayers: true } : { cannotAttack: true };
    if (c.try(() => c.verb('攻撃する', ['plain']) && c.lit('こと', 'が') && c.verb('できる', ['nai']))) return me ? { cannotAttackPlayers: true } : { cannotAttack: true };
    if (!me && c.try(() => c.verb('攻撃する', ['stem']) && c.lit('も') && c.verb('ブロックする', ['stem']) && c.lit('も') && c.verb('できる', ['nai']))) return { cannotAttack: true, cannotBlock: true };
    if (!me && c.verb('ブロックする', ['cannot'])) return { cannotBlock: true };
    return null;
  });
}

/** 期間：「このターン、」「次の自分のターンの終わりまで、」「次の自分のターンのはじめまで、」 */
function parseDuration(c: Cur): 'turn' | 'untilNextTurn' | 'untilNextTurnEnd' | null {
  if (c.lit('この', 'ターン', '、')) return 'turn';
  return c.try(() => {
    if (!c.kind('time', (t) => t.time === 'next') || !c.lit('の', '自分', 'の', 'ターン', 'の')) return null;
    const tm = c.kind('time', (t) => t.time === 'start' || t.time === 'end');
    if (!tm || !c.lit('まで', '、')) return null;
    return tm.time === 'start' ? 'untilNextTurn' : 'untilNextTurnEnd';
  });
}

/** parseByGrammar に渡されたキーワード1行を読む関数（「「スピードアタッカー」を与える」の中身を読む） */
let keywordLineFn: ((text: string, kw: Keywords) => boolean) | null = null;

/**
 * 常在効果の1文：「（条件、）自分の〜すべてに「A」と「B」を与える」「これを装備したクリーチャーのパワーを+2000する」
 * 「自分のリキッド・ピープルはブロックされない」「（自分のターン中、）このクリーチャーに「スピードアタッカー」を与える」
 */
function parseStaticSentence(ts: Token[]): { statics: StaticAbility[]; selfKeywords?: Keywords } | null {
  const c = new Cur(ts);
  return c.try(() => {
    // 「自分のターン中、」「相手のターン中、」
    const turn = c.try(() => {
      const p = c.kind('player', (x) => x.player === 'self' || x.player === 'opponent');
      return p && c.lit('の', 'ターン', '中', '、') ? (PLAYER[p.text] as 'self' | 'opponent') : null;
    });
    const cond = parseConditions(c);
    if (cond?.eventFilter || cond?.markUsed) return null;
    const wrap = (sts: StaticAbility[]) => ({ statics: sts.map((s) => ({ ...s, ...(turn ? { duringTurn: turn } : {}), ...(cond?.condition ? { condition: cond.condition } : {}) }) as StaticAbility) });
    // 「相手は（光ではない）呪文を唱えられない」
    const noCast = c.try(() => {
      const p = c.kind('player', (x) => x.player === 'self' || x.player === 'opponent');
      if (!p || !c.lit('は')) return null;
      const np = parseNP(c);
      if (!np || np.ref || np.noun !== 'spell' || np.owner || np.zone || !c.lit('を') || !c.verb('唱える', ['passiveNai']) || !c.done) return null;
      return { type: 'cannotCast', who: PLAYER[p.text], ...(Object.keys(np.filter).length ? { filter: np.filter } : {}) } as StaticAbility;
    });
    if (noCast) return wrap([noCast]);
    // 「自分のジャイアントを使うコストを1少なくする」「自分の〜を召喚するコストを」「自分のクリーチャーの召喚コストを2少なくする」
    const cost = c.try(() => {
      const np = parseNP(c);
      if (!np || np.ref || (np.owner && np.owner !== 'self' && np.owner !== 'opponent') || np.zone) return null;
      let cardType: 'creature' | 'spell' | undefined;
      if (c.lit('を')) {
        const v = c.verb(['使う', '召喚する', '実行する', '唱える'], ['plain']);
        if (!v) return null;
        if (v.lemma === '召喚する') cardType = 'creature';
        if (v.lemma === '唱える') cardType = 'spell';
      } else if (c.lit('の') && c.verb('召喚する', ['stem'])) cardType = 'creature';
      else return null;
      if (!c.lit('コスト', 'を')) return null;
      const n = c.kind('number', (t) => !t.sign);
      const dir = c.kind('compare', (t) => t.op === 'less' || t.op === 'more');
      if (!n || !dir || !c.verb('する', ['plain']) || !c.done) return null;
      if (np.noun === 'creature' && !np.filter.race && !np.filter.races) cardType ??= 'creature';
      if (np.noun === 'spell') cardType = 'spell';
      const filter: CardFilter = { ...np.filter, ...(cardType ? { cardType } : {}) };
      return { type: 'costMod', amount: dir.op === 'less' ? -n.n : n.n, appliesTo: { owner: np.owner ?? 'self', ...(Object.keys(filter).length ? { filter } : {}) } } as StaticAbility;
    });
    if (cost) return wrap([cost]);
    // 主語
    let applies: Applies | null = null;
    if (c.try(() => c.lit('これ', 'を') && !!c.verb(['装備する', 'クロスする', '付ける'], ['ta']) && c.lit('クリーチャー'))) applies = { owner: 'self', equipped: true };
    else if (c.lit('この', 'クリーチャー')) applies = { owner: 'self', onlySelf: true };
    else {
      const np = parseNP(c);
      if (!np || np.ref || np.noun !== 'creature') return null;
      c.kind('quant', (t) => t.quant === 'all');
      const { excludeSelf, ...filter } = np.filter;
      applies = { owner: np.owner ?? 'any', ...(excludeSelf ? { excludeSelf } : {}), ...(Object.keys(filter).length ? { filter } : {}) };
    }
    // 述語
    let st: StaticAbility | null = null;
    let extra: StaticAbility | null = null;
    // 「「A」と「B」を与える」
    const grants = (): Keywords | null => {
      const kw: Keywords = {};
      for (;;) {
        const q = c.kind('quote');
        if (!q || !keywordLineFn || !keywordLineFn(textOf(q.children), kw)) return null;
        if (!c.lit('と')) break;
      }
      return c.lit('を') && c.verb('与える', ['plain']) ? kw : null;
    };
    if (c.lit('に')) {
      const kw = grants();
      if (!kw) return null;
      st = { type: 'grantKeyword', keywords: kw, appliesTo: applies };
    } else if (c.lit('の', 'パワー', 'を')) {
      const n = c.kind('number', (t) => !!t.sign);
      if (!n) return null;
      st = { type: 'powerMod', amount: n.sign === '-' ? -n.n : n.n, appliesTo: applies };
      // 「パワーを+5000し、「A」と「B」を与える」
      if (c.verb('する', ['renyo']) && c.lit('、')) {
        const kw = grants();
        if (!kw) return null;
        extra = { type: 'grantKeyword', keywords: kw, appliesTo: applies };
      } else if (!c.verb('する', ['plain'])) return null;
    } else if (c.lit('は')) {
      c.lit('、');
      const kw: Keywords | null = c.verb('ブロックする', ['passiveNai']) ? { unblockable: true } : c.verb('攻撃する', ['passiveNai']) ? { cannotBeAttacked: true } : parseRestriction(c);
      if (!kw) return null;
      st = { type: 'grantKeyword', keywords: kw, appliesTo: applies };
    }
    if (!st || !c.done) return null;
    // 条件も期間もない「このクリーチャーに「X」を与える」「このクリーチャーは攻撃できない」は、このクリーチャーのキーワード
    if (st.type === 'grantKeyword' && applies.onlySelf && !turn && !cond?.condition) return { statics: [], selfKeywords: st.keywords };
    return wrap(extra ? [st, extra] : [st]);
  });
}

/** 「〜クリーチャーは（出たターン、）攻撃できない」：主語の名詞句と制限 */
function parseRestrictionSentence(c: Cur): { applies: StaticAbility & { type: 'grantKeyword' } } | null {
  return c.try(() => {
    const np = parseNP(c);
    if (!np || np.ref || np.noun !== 'creature' || !c.lit('は')) return null;
    // 「相手のクリーチャーはすべて、攻撃もブロックもできない」
    if (c.kind('quant', (t) => t.quant === 'all')) c.lit('、');
    const filter: CardFilter = { ...np.filter };
    if (c.try(() => c.verb('出る', ['ta']) && c.lit('ターン', '、'))) filter.enteredThisTurn = true;
    const kw = parseRestriction(c);
    if (!kw || !c.done) return null;
    return { applies: { type: 'grantKeyword', keywords: kw, appliesTo: { owner: np.owner ?? 'any', ...(Object.keys(filter).length ? { filter } : {}) } } };
  });
}

/** 「〜クリーチャーがバトルゾーンに出る時、（バトルゾーンに出る）かわりに持ち主の墓地に置かれる」「相手はかわりにそのクリーチャーをマナゾーンに置く」 */
function parseEnterInstead(c: Cur): StaticAbility | null {
  return c.try(() => {
    // 「自分のターン中に、」：その間だけ
    const turn = c.try(() => {
      const p = c.kind('player', (x) => x.player === 'self' || x.player === 'opponent');
      return p && c.lit('の', 'ターン', '中') && (c.lit('に', '、') || c.lit('、')) ? PLAYER[p.text] : null;
    });
    const np = parseNP(c);
    if (!np || np.ref || np.noun !== 'creature' || !c.lit('が', 'バトルゾーン', 'に') || !c.verb('出る', ['plain']) || !c.lit('時', '、')) return null;
    let to: 'graveyard' | 'mana' | null = null;
    const passive = c.try(() => {
      // 「そのクリーチャーはバトルゾーンのかわりに持ち主の墓地に置かれる」（《単騎連射 マグナム》）
      c.try(() => c.lit('その', 'クリーチャー', 'は'));
      if (!c.try(() => c.lit('バトルゾーン', 'に') && c.verb('出る', ['plain']))) c.lit('バトルゾーン', 'の');
      if (!c.kind('conj', (t) => t.conj === 'instead')) return null;
      c.lit('、');
      c.lit('持ち主', 'の');
      const z = c.kind('zone', (t) => t.zone === 'graveyard' || t.zone === 'mana');
      if (!z || !c.lit('に') || !c.verb('置く', ['passive', 'plain'])) return null;
      return z.zone as 'graveyard' | 'mana';
    });
    if (passive) to = passive;
    else {
      const active = c.try(() => {
        c.try(() => c.kind('player') && c.lit('は'));
        if (!c.kind('conj', (t) => t.conj === 'instead')) return null;
        c.lit('、');
        if (!c.lit('その', 'クリーチャー', 'を')) return null;
        c.lit('持ち主', 'の');
        const z = c.kind('zone', (t) => t.zone === 'graveyard' || t.zone === 'mana');
        if (!z || !c.lit('に') || !c.verb('置く', ['plain'])) return null;
        return z.zone as 'graveyard' | 'mana';
      });
      if (active) to = active;
    }
    if (!to || !c.done) return null;
    const filter: CardFilter = { ...np.filter, cardType: 'creature' };
    const who = np.owner === 'self' ? 'self' : np.owner === 'opponent' ? 'opponent' : 'both';
    return { type: 'enterInstead', who, filter, to, ...(turn ? { duringTurn: turn } : {}) } as StaticAbility;
  });
}

/** 置換効果の「かわりに」の後：決まった形だけ */
function parseInsteadBody(c: Cur): Pick<ReplacementAbility, 'instead' | 'count' | 'shieldAlt' | 'optional'> | null {
  return (
    c.try(() => {
      // 「いずれかのシールドゾーンにある表向きのカードを1枚選び、持ち主の墓地に置いてもよい」
      if (!c.lit('いずれか', 'の', 'シールドゾーン', 'に', 'ある', '表向き', 'の', 'カード', 'を') || !c.kind('count', (t) => t.n === 1)) return null;
      if (!c.verb('選ぶ', ['renyo']) || !c.lit('、', '持ち主', 'の', '墓地', 'に') || !c.verb('置く', ['te', 'plain'])) return null;
      const optional = endMay(c);
      return c.done ? { instead: 'faceUpShieldToGrave' as const, ...(optional ? { optional } : {}) } : null;
    }) ??
    c.try(() => {
      // 「自分の表向きのカードを3枚破壊するか、自分のシールドを1つ墓地に置いてもよい」
      if (!c.lit('自分', 'の', '表向き', 'の', 'カード', 'を')) return null;
      const n = c.kind('count', (t) => t.unit === '枚');
      if (!n || !c.verb('破壊する', ['plain'])) return null;
      let shieldAlt: number | undefined;
      if (c.lit('か')) {
        c.lit('、');
        if (!c.lit('自分', 'の', 'シールド', 'を')) return null;
        const m = c.kind('count');
        if (!m || !c.lit('墓地', 'に') || !c.verb('置く', ['te', 'plain'])) return null;
        shieldAlt = m.n;
      } else return null;
      const optional = endMay(c);
      return c.done ? { instead: 'avertCost' as const, count: n.n, shieldAlt, ...(optional ? { optional } : {}) } : null;
    })
  );
}

/** 置換効果の文：「自分のクリーチャーがバトルゾーンを離れる時、かわりに〜」「自分がゲームに負ける時またはこのクリーチャーが離れる時、かわりに〜」 */
function parseReplacementSentence(c: Cur, out: GrammarResult): boolean {
  return !!c.try(() => {
    let loss = false;
    if (c.lit('自分', 'が', 'ゲーム', 'に') && c.verb('負ける', ['plain']) && c.lit('時')) {
      loss = true;
      if (!c.lit('または')) return null;
      c.lit('、');
    }
    let subject: ReplacementAbility['subject'];
    if (c.lit('この', 'クリーチャー', 'が')) subject = 'self';
    else if (c.lit('自分', 'の', 'クリーチャー', 'が')) subject = 'anyOwn';
    else if (c.lit('自分', 'の', '他', 'の', 'クリーチャー', 'が')) subject = 'otherOwn';
    else return null;
    // 「このクリーチャーが破壊される時、（墓地に置く）かわりにマナゾーンに置く／自分の山札の一番下に置く／山札の上に置く」
    if (!loss && subject === 'self' && c.verb('破壊する', ['passive'])) {
      if (!c.lit('時', '、')) return null;
      c.try(() => c.lit('墓地', 'に') && !!c.verb('置く', ['plain']));
      if (!c.kind('conj', (t) => t.conj === 'instead')) return null;
      c.lit('、');
      c.lit('自分', 'の');
      let instead: ReplacementAbility['instead'] | null = null;
      if (c.lit('マナゾーン', 'に')) instead = 'toMana';
      else if (c.lit('山札', 'の')) {
        const r = c.kind('rel', (t) => t.rel === 'top' || t.rel === 'bottom' || t.rel === 'bottommost');
        if (!r || !c.lit('に')) return null;
        instead = r.rel === 'top' ? 'toDeckTop' : 'toDeckBottom';
      }
      if (!instead || !c.verb('置く', ['plain']) || !c.done) return null;
      out.replacements.push({ event: 'destroyed', subject, instead });
      return true;
    }
    c.lit('バトルゾーン', 'を');
    if (!c.verb('離れる', ['plain']) || !c.lit('時', '、') || !c.kind('conj', (t) => t.conj === 'instead')) return null;
    c.lit('、');
    const body = parseInsteadBody(c);
    if (!body) return null;
    out.replacements.push({ event: 'leaveBattle', subject, ...body });
    if (loss) {
      if (body.instead !== 'avertCost') return null;
      out.keywords.avertLoss = body.count;
      if (body.shieldAlt) out.keywords.avertLossShield = body.shieldAlt;
    }
    return true;
  });
}

/** 「〜1体につき」：数える名詞句と単位 */
function parsePer(c: Cur): { per: Quantity; unit: number } | null {
  // 「このクリーチャーに含まれるカード1枚につき」：このクリーチャー自身と下のカード
  const incl = c.try(() => {
    if (!c.lit('この', 'クリーチャー', 'に') || !c.verb('含む', ['passive']) || !c.lit('カード')) return null;
    const n = c.kind('count', (t) => t.unit === '枚');
    return n && c.kind('aux', (t) => t.aux === 'per') ? n.n : null;
  });
  if (incl !== null) return { per: { who: 'self', zone: 'under', includeSource: true }, unit: incl };
  return c.try(() => {
    const np = parseNP(c);
    const n = c.kind('count', (t) => !t.ordinal && ['体', '枚', 'つ'].includes(t.unit));
    if (!np || np.ref || !n || !c.kind('aux', (t) => t.aux === 'per')) return null;
    const zone = (np.zone ?? (np.noun === 'shield' ? 'shield' : 'battle')) as Quantity['zone'];
    const filter: CardFilter = { ...np.filter, ...(np.noun === 'spell' ? { cardType: 'spell' as const } : np.noun === 'creature' && zone !== 'battle' ? { cardType: 'creature' as const } : {}) };
    // エレメント・バトルゾーンのカード：クリーチャー以外（タマシードなど）も数える
    const perm = zone === 'battle' && (np.noun === 'element' || np.noun === 'card') ? { withPermanents: true } : {};
    return { per: { who: np.owner ?? 'any', zone, ...(Object.keys(filter).length ? { filter } : {}), ...perm }, unit: n.n };
  });
}

/**
 * 「相手のクリーチャー1体につき、このクリーチャーの召喚コストを1少なくする。ただし、コストは0以下にならない。」
 * 「このクリーチャーの召喚コストを、クリーチャー1体につき1少なくする」
 */
function parseSelfCost(sentences: Token[][]): GrammarResult['selfCost'] | null {
  if (sentences.length > 2) return null;
  const c = new Cur(sentences[0]);
  const r = c.try(() => {
    let per = parsePer(c);
    if (per) c.lit('、');
    if (!c.lit('この') || !c.kind('noun', (t) => t.noun === 'creature' || t.noun === 'card') || !c.lit('の')) return null;
    c.verb(['召喚する', '実行する'], ['stem']);
    if (!c.lit('コスト', 'を')) return null;
    c.lit('、');
    if (!per) per = parsePer(c);
    if (!per) return null;
    const n = c.kind('number');
    if (!n || !c.kind('compare', (t) => t.op === 'less' && t.form === 'adv') || !c.verb('する', ['plain']) || !c.done) return null;
    return { amount: n.n, per };
  });
  if (!r) return null;
  let min = 1;
  if (sentences[1]) {
    const d = new Cur(sentences[1]);
    const m = d.try(() => {
      if (!d.kind('conj', (t) => t.conj === 'however')) return null;
      d.lit('、');
      if (!d.lit('コスト', 'は')) return null;
      const n = d.kind('number');
      const op = d.kind('compare', (t) => t.op === '<=' || t.op === 'less');
      if (!n || !op) return null;
      d.lit('に');
      d.lit('は');
      if (!d.verb('なる', ['nai']) || !d.done) return null;
      // 「0以下にならない」なら1まで、「2より少なくならない」なら2まで
      return op.op === '<=' ? n.n + 1 : n.n;
    });
    if (m === null) return null;
    min = m;
  }
  return { amount: r.amount, per: r.per.per, unit: r.per.unit, min };
}

// ───────────────────────── 1行を読む ─────────────────────────

/** 「この呪文を（自分の手札から）コストを支払わずに唱えてもよい」「このクリーチャーをコストを支払わずに召喚してもよい」 */
function parsePlaySelf(c: Cur): boolean {
  return !!c.try(() => {
    if (!c.lit('この') || !c.kind('noun', (t) => t.noun === 'spell' || t.noun === 'creature') || !c.lit('を')) return null;
    c.lit('自分', 'の', '手札', 'から');
    if (!c.lit('コスト', 'を') || !c.verb('支払う', ['nu']) || !c.lit('に') || !c.verb(['唱える', '召喚する', '出す', '使う'], ['te'])) return null;
    return endMay(c) && c.done;
  });
}

/** キーワードの名前と同じ意味のアイコン（{2W} W・ブレイカーなど。textParser の stripIcons と同じもの） */
const PLAIN_ICON = /^(?:\d?[WTQ]|PP|GS|ST|SST|SG|STP)$/;

/**
 * 能力1行を読む。kind はカードの種類（呪文の効果は「唱えた時」、クリーチャーは誘発・常在・置換）。
 * keywordLine: キーワード能力の1行を読む関数（textParser の applyKeywordLine）
 */
export function parseByGrammar(line: string, kind: Kind, keywordLine: (text: string, kw: Keywords) => boolean): GrammarResult | null {
  const out: GrammarResult = { keywords: {}, abilities: [], statics: [], replacements: [], handTriggers: [] };
  keywordLineFn = keywordLine;
  const all = tokenize(line);
  if (probe) all.forEach((t, k) => probe!.map.set(t, k));
  // 意味の分からないアイコン（{l} など。条件つきの能力を表すことがある）や、行の頭のラベルが残っている行は読まない
  if (all.some((t) => (t.kind === 'icon' && !PLAIN_ICON.test(t.icon)) || t.kind === 'label')) return null;
  let ts = all.filter((t) => t.kind !== 'icon');
  // 最後の補足説明（カッコ）は、キーワードの説明でなければ読まない
  const tail = ts[ts.length - 1];
  const reminder = tail?.kind === 'reminder' ? tail : null;
  if (reminder) ts = ts.slice(0, -1);
  // 区切りなしで並んだキーワード（「スピードアタッカーパワーアタッカー+5000」）を先に読む
  let label: string | null = null;
  for (;;) {
    const t = ts[0];
    if (!t || t.kind !== 'keyword') break;
    // 「ファイナル革命：」：能力語の見出し
    if ((ts[1]?.kind === 'punct' && ts[1].p === ':') || (['侵略', '革命チェンジ', 'NEO進化'].includes(t.keyword) && ts[1] && /^[―\-－—]$/.test(ts[1].text))) {
      label = t.keyword;
      ts = ts.slice(2);
      break;
    }
    const num = ts[1]?.kind === 'number' ? ts[1] : null;
    const kw: Keywords = {};
    if (num && keywordLine(t.text + num.text, kw)) {
      Object.assign(out.keywords, kw);
      ts = ts.slice(2);
      continue;
    }
    if (keywordLine(t.text, kw)) {
      Object.assign(out.keywords, kw);
      ts = ts.slice(1);
      continue;
    }
    // 「アビス・メクレイド5する」「GR召喚を2回する」：キーワードの名前で始まる効果の文
    if (/メクレイド$/.test(t.keyword) || t.keyword === 'GR召喚') break;
    // 知らないキーワードに補足説明が付いている：補足説明を能力として読む（「ドラゴン・W・ブレイカー（〜）」）
    if (ts.length === 1 && reminder) {
      const inner = parseReminderAsAbility(reminder.children, kind, keywordLine);
      if (!inner) return null;
      merge(out, inner);
      return out;
    }
    return null;
  }
  if (!ts.length) return Object.keys(out.keywords).length ? out : null;
  // 「NEO進化：〜1体の上に置いてもよい」「革命チェンジ：〜」「侵略：〜」：カード自体に付く情報
  if (label && kind === 'creature' && ['NEO進化', '革命チェンジ', '侵略'].includes(label)) {
    const card = parseEvolveHead(label, ts);
    if (!card) return null;
    out.card = card;
    return out;
  }
  // 「進化：自分の火のクリーチャー1体の上に置く」「進化―ドラゴン」（進化は動詞として分かれる）
  if (!label && kind === 'creature' && ts[0]?.kind === 'verb' && ts[0].lemma === '進化する' && ts[0].form === 'stem' && ts[1] && /^[:：―\-－—ー]$/.test(ts[1].text)) {
    const card = parseEvolveHead('進化', ts.slice(2));
    if (!card) return null;
    out.card = card;
    return out;
  }
  // CRY-S-MAX進化などの「S-MAX進化」：進化元を必要としない（補足説明の内容）
  if (label && /S-MAX進化$/.test(label)) {
    out.keywords.sMax = true;
    out.card = { ...out.card, evolveSpec: { zones: [], count: 0, optional: true } };
  }
  const body = readAbility(ts, kind, label);
  if (!body) return null;
  merge(out, body);
  return out;
}

/** 読めない1文目が、誘発で止まったか（クリーチャーの常在効果を含む）、誘発・条件の後の本文で止まったか（npm run grammar:audit 用） */
export function diagnoseFirstSentence(sentence: string, kind: Kind): { stage: 'trigger' | 'body'; rest: string } {
  const ts = tokenize(sentence).filter((t) => t.kind !== 'icon');
  // 行の頭の「能力語：」は外す
  const colon = ts.findIndex((t) => t.kind === 'punct' && t.p === ':');
  const body = colon > 0 && colon <= 3 ? ts.slice(colon + 1) : ts;
  const c = new Cur(body);
  const trig = parseTrigger(c);
  parseConditions(c);
  const rest = c.rest();
  // 呪文は誘発がなくても本文から読む
  return { stage: trig || kind === 'spell' || rest.length < body.length ? 'body' : 'trigger', rest: textOf(rest) };
}

/**
 * 進化元・重ねる先の名詞句：「自分の火のクリーチャー1体の上に置く」「闇または火のクリーチャー」「ドラゴン」「コスト3以上のジャイアント」
 * NEO進化は「〜の上に置いてもよい」、侵略・革命チェンジは名詞句だけ（後ろの補足説明は外してある）
 */
function parseEvolveHead(label: string, ts: Token[]): GrammarResult['card'] | null {
  const body = ts[ts.length - 1]?.text === '。' ? ts.slice(0, -1) : ts;
  const c = new Cur(body);
  const np = parseNP(c);
  if (!np || np.ref || np.noun !== 'creature' || (np.owner && np.owner !== 'self') || np.zone) return null;
  const placed = c.try(() => c.kind('count', (t) => t.n === 1) && c.lit('の') && c.kind('rel', (t) => t.rel === 'top') && c.lit('に') && c.verb('置く', ['plain', 'te']));
  const may = placed ? endMay(c) : false;
  if (!c.done) return null;
  const f = np.filter;
  if (label === '進化') {
    if (may) return null;
    // 進化元は文明・種族だけ（ほかの条件は表せない）。「進化ではない」は進化クリーチャーの上に置けないルールどおりなので読み飛ばす
    const { civilization, civilizations, race, nonEvolution: _ne, ...rest } = f;
    void _ne;
    if (Object.keys(rest).length) return null;
    return { evolvesFrom: { ...(civilization ? { civilization } : {}), ...(civilizations ? { civilizations } : {}), ...(race ? { race } : {}) } };
  }
  if (label === 'NEO進化') return placed && may ? { neoEvolution: f } : null;
  if (placed) return null;
  return { attackSwap: { kind: label === '侵略' ? 'invasion' : 'revolution', filter: f } };
}

function merge(out: GrammarResult, r: GrammarResult): void {
  if (r.selfCost) out.selfCost = r.selfCost;
  if (r.card) out.card = { ...out.card, ...r.card };
  Object.assign(out.keywords, r.keywords);
  out.abilities.push(...r.abilities);
  out.statics.push(...r.statics);
  out.replacements.push(...r.replacements);
  out.handTriggers.push(...r.handTriggers);
}

/** 補足説明の文を、キーワード能力か能力として1文ずつ読む */
function parseReminderAsAbility(children: Token[], kind: Kind, keywordLine: (text: string, kw: Keywords) => boolean): GrammarResult | null {
  const out: GrammarResult = { keywords: {}, abilities: [], statics: [], replacements: [], handTriggers: [] };
  for (const s of splitBy(children, '。')) {
    const kw: Keywords = {};
    if (keywordLine(textOf(s), kw)) {
      Object.assign(out.keywords, kw);
      continue;
    }
    const r = readAbility(s, kind, null);
    if (!r) return null;
    merge(out, r);
  }
  return out;
}

/** 能力の本文（キーワード・見出しを除いた語の並び）を読む */
function readAbility(ts: Token[], kind: Kind, label: string | null): GrammarResult | null {
  const out: GrammarResult = { keywords: {}, abilities: [], statics: [], replacements: [], handTriggers: [] };
  const sentences = splitBy(ts, '。');
  if (!sentences.length) return null;
  const first = new Cur(sentences[0]);
  // 置換効果（クリーチャー）
  if (kind === 'creature' && sentences.length === 1 && parseReplacementSentence(new Cur(sentences[0]), out)) return out;
  // このクリーチャーの召喚コストを「〜1体につき」少なくする
  if (kind === 'creature') {
    const sc = parseSelfCost(sentences);
    if (sc) {
      out.selfCost = sc;
      return out;
    }
  }
  // 常在効果（クリーチャー）：「〜は攻撃できない」「〜が出る時、かわりに〜」「自分のターン中、クリーチャーを1体、自分のマナゾーンから召喚してもよい」
  if (kind === 'creature' && sentences.length === 1) {
    const r = parseRestrictionSentence(new Cur(sentences[0]));
    if (r) {
      out.statics.push(r.applies);
      return out;
    }
    const ss = parseStaticSentence(sentences[0]);
    if (ss) {
      if (ss.selfKeywords) Object.assign(out.keywords, ss.selfKeywords);
      out.statics.push(...ss.statics);
      return out;
    }
    const ei = parseEnterInstead(new Cur(sentences[0]));
    if (ei) {
      out.statics.push(ei);
      return out;
    }
    const sz = new Cur(sentences[0]);
    const summonZone = sz.try(() => {
      if (!sz.lit('自分', 'の', 'ターン', '中', '、', 'クリーチャー', 'を') || !sz.kind('count', (t) => t.n === 1)) return null;
      sz.lit('、');
      if (!sz.lit('自分', 'の')) return null;
      const z = sz.kind('zone', (t) => t.zone === 'mana' || t.zone === 'graveyard');
      if (!z || !sz.lit('から') || !sz.verb('召喚する', ['te']) || !endMay(sz) || !sz.done) return null;
      return z.zone as 'mana' | 'graveyard';
    });
    if (summonZone) {
      out.statics.push({ type: 'summonFromZone', zone: summonZone, filter: { cardType: 'creature' }, oncePerTurn: true, duringTurn: 'self' });
      return out;
    }
  }
  // 「各ターンに一度、〜時、」「各ターン、〜がはじめて〜時、」：各ターン1回だけ（textParser と同じ oncePerTurn）
  const once = new Cur(ts);
  const onceRest = once.try(() => {
    if (!once.kind('quant', (t) => t.quant === 'each') || !once.lit('ターン')) return null;
    if (once.try(() => once.lit('に') && !!once.kind('count', (t) => t.n === 1 && t.text.endsWith('度')) && once.lit('、'))) return once.rest();
    if (!once.lit('、')) return null;
    // 「はじめて」は1文目の中の1つだけ外す
    const r = once.rest();
    const end = r.findIndex((t) => t.kind === 'punct' && t.text === '。');
    const i = r.findIndex((t, k) => t.kind === 'adv' && t.adv === 'firstTime' && (end < 0 || k < end));
    return i < 0 ? null : [...r.slice(0, i), ...r.slice(i + 1)];
  });
  if (onceRest) {
    const r = readAbility(onceRest, kind, label);
    if (!r || !r.abilities.length || r.statics.length || r.replacements.length || r.handTriggers.length || Object.keys(r.keywords).length) return null;
    // 誘発が2つ以上なら、1回を合わせて数える（onceKey）
    const onceKey = r.abilities.length > 1 ? r.abilities.map((a) => a.when).join('+') : undefined;
    out.abilities.push(...r.abilities.map((a) => ({ ...a, oncePerTurn: true, ...(onceKey ? { onceKey } : {}) })));
    return out;
  }
  // 「〜時または〜時、」：誘発をいくつかつないだ形。同じ効果の能力を誘発ごとに作る
  const multi = parseTriggerList(ts);
  if (multi) {
    // 誘発ごとに「その誘発、本文」として読む（条件・誘発の原因は誘発ごとに付く）
    for (const trigTs of multi.triggers) {
      const r = readAbility([...trigTs, ...multi.rest], kind, label);
      if (!r || r.abilities.length !== 1 || r.statics.length || r.replacements.length || Object.keys(r.keywords).length) return null;
      out.abilities.push(...r.abilities);
    }
    return out;
  }
  // 誘発
  const trig = parseTrigger(first);
  if (!trig && kind === 'creature') return null;
  // 条件
  const cond = parseConditions(first);
  const rest = [first.rest(), ...sentences.slice(1)];
  // 手札にある間の誘発：「この呪文を（自分の手札から）コストを支払わずに唱えてもよい」
  if (trig?.hand && rest.length === 1 && parsePlaySelf(new Cur(rest[0]))) {
    out.handTriggers.push({ when: trig.hand, ...(cond?.condition ? { condition: cond.condition } : {}) });
    return out;
  }
  // 期間つきの制限（呪文・誘発の効果）：「このターン、クリーチャーは攻撃することができない」「次の自分のターンの終わりまで、相手のクリーチャーは攻撃もブロックもできない」
  const ctx: Ctx = { kind, event: !!trig?.event, chosen: false };
  let effects: EffectDef[] | null = null;
  let optional = false;
  if (rest.length === 1) {
    const dc = new Cur(rest[0]);
    const timed = dc.try(() => {
      const d = parseDuration(dc);
      if (!d) return null;
      const r = parseRestrictionSentence(new Cur(dc.rest()));
      if (!r) return null;
      return [{ type: 'turnStatic', static: r.applies, ...(d === 'untilNextTurn' ? { untilNextTurn: true } : d === 'untilNextTurnEnd' ? { untilNextTurnEnd: true } : {}) } as EffectDef];
    });
    if (timed) effects = timed;
  }
  if (!effects) {
    const groups = parseEffectSentences(rest, ctx);
    if (groups) {
      const flat = flatten(groups);
      effects = flat.effects;
      optional = flat.optional;
    } else if (sentenceFallback) {
      const fx: EffectDef[] = [];
      // 前の文で対象を選んだか（「その」「それ」が選んだカードを指すようになる）
      let chosen = false;
      let prevTargets = 0;
      for (const r of rest.map((x) => textOf(x).replace(/。$/, '')).filter(Boolean)) {
        const e = sentenceFallback(r, { event: !!trig?.event, chosen });
        if (!e) return null;
        const json = JSON.stringify(e);
        // 前の文が対象を2つ以上持ち（「AすべてとBをすべてタップする」）、この文が「それら」で指す：どちらを指すか表せないので読まない（textParser の行の読み取りに任せる）
        if (prevTargets > 1 && json.includes('"ref":"chosen"')) return null;
        prevTargets = (json.match(/"target":\{/g) ?? []).length;
        if (prevTargets) chosen = true;
        // GRAMMAR_FALLBACK_LOG：textParser に任せた効果の文をファイルに書く（grammar の部品にする文を探す。vault/howto/text-parser-rewrite.md）
        const fbLog = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.GRAMMAR_FALLBACK_LOG;
        if (fbLog) (globalThis as unknown as { process: { getBuiltinModule(m: 'fs'): { appendFileSync(f: string, s: string): void } } }).process.getBuiltinModule('fs').appendFileSync(fbLog, r + '\n');
        fx.push(...e);
      }
      effects = fx;
      // 1文の「〜してもよい。」：表の読み取りは任意を落とすことがあるので、能力ごと任意にする
      if (rest.length === 1 && /もよい。?$/.test(textOf(rest[0])) && !(fx.length === 1 && fx[0].type === 'optional')) optional = true;
    } else return null;
  }
  // 効果が「〜してもよい」1つだけなら、能力ごと任意にする（textParser と同じ形）
  if (!optional && effects.length === 1 && effects[0].type === 'optional') {
    effects = effects[0].effects;
    optional = true;
  }
  if (cond?.markUsed) effects = [{ type: 'markUsed', key: cond.markUsed }, ...effects];
  const when: TriggerEvent = trig?.when ?? 'onCast';
  const filter = trig?.filter || cond?.eventFilter ? { ...(trig?.filter ?? {}), ...(cond?.eventFilter ?? {}) } : undefined;
  const condition = andCond(trig?.condition, cond?.condition);
  const base = {
    effects,
    ...(optional ? { optional: true } : {}),
    ...(trig?.who ? { who: trig.who } : {}),
    ...(trig?.byEffect ? { byEffect: true } : {}),
    ...(trig?.duringTurn ? { duringTurn: trig.duringTurn } : {}),
    ...(filter ? { filter } : {}),
    ...(condition ? { condition } : {}),
  };
  out.abilities.push({ when, ...base, ...(trig?.movedFrom ? { movedFrom: trig.movedFrom } : {}), ...(trig?.movedTo ? { movedTo: trig.movedTo } : {}) });
  if (trig?.alsoWhen) {
    const { filter: _f, ...noFilter } = base;
    void _f;
    out.abilities.unshift({ when: trig.alsoWhen, ...(trig.alsoWhenNoFilter ? noFilter : base) });
  }
  if (trig?.alsoMovedTo) out.abilities.push({ when: 'onSelfMoved', ...base, movedTo: trig.alsoMovedTo });
  void label;
  return out;
}

/** 診断用：parseByGrammar で読み、いちばん先まで読み進めた語の終わり（行の中の文字位置）を返す。読めない語（未知語）も返す */
export function probeGrammar(line: string, kind: Kind, keywordLine: (text: string, kw: Keywords) => boolean): { ok: boolean; reachedEnd: number; unknown: string[] } {
  const pr = (probe = { map: new Map(), hi: 0 });
  let ok: boolean;
  try {
    ok = !!parseByGrammar(line, kind, keywordLine);
  } finally {
    probe = null;
  }
  const tokens = [...pr.map.keys()];
  return { ok, reachedEnd: pr.hi > 0 ? tokens[pr.hi - 1].end : 0, unknown: tokens.filter((t) => t.kind === 'word' && !isRaceWord(t.text)).map((t) => t.text) };
}
