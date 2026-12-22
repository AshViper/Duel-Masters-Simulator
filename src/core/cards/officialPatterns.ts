// 公式カード検索で見つかった「まだ読めない言い回し」を足す場所。
// FIXES・FIRST_LINES 以外は、ふつうの読み方で読めない行だけに使う（parseAbilityText）。
// REWRITES：読める言い回しに言い換える（いちばん多くのカードに効く） / SENTENCES：効果の1文 / LINES：1つの能力の文
// 照合する文は normalizeText の後の形（空白・カッコの補足なし、半角）。
import { parseAbilityText, parseMark, parseSubject } from './textParser';
import type { LineDef } from './lineDefs';
import type { CardFilter, Condition, EffectDef, Quantity, StaticAbility, TriggeredAbility } from './types';

type Kind = 'creature' | 'spell' | 'other';
type M = RegExpMatchArray;
type ZoneWord = keyof typeof ZONE;
const ZONE = { 墓地: 'graveyard', マナゾーン: 'mana', 手札: 'hand' } as const;
const n = Number;

/** 種族などに読み違えやすい言い回しの言い換え。いつもかける */
const FIXES: [RegExp, string][] = [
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
  [/自分の手札にあるこのクリーチャーを表向きにしてもよい。そうしたら、/g, 'このクリーチャーを手札から見せてもよい。そうしたら、'],
  [/なら出し、このクリーチャーをその上に置く/g, 'なら、バトルゾーンに出し、このクリーチャーをその上に置く'],
  [/し、このターン、?それらに(?=「)/g, 'する。このターン、それらに'],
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
  // 「自分の闇の、クリーチャーまたはタマシードが合計4つ以上」
  [/(自分の(光|水|闇|火|自然)の)、?クリーチャーまたはタマシードが合計/g, '$1クリーチャーまたは$2のタマシードが合計'],
  [/カードと同じ枚数、自分の山札の上からマナゾーンに置いてもよい/g, 'カードと同じ枚数のカードを、自分の山札の上からマナゾーンに置いてもよい'],
  [/^相手のコストがマナ枚数より大きいクリーチャーが出る時、相手はかわりにそのクリーチャーをマナゾーンに置く/, '相手のコストがマナ枚数より大きいクリーチャーが出る時、かわりにマナゾーンに置く'],
];

const replaceAll = (table: [RegExp, string][]) => (t: string) => table.reduce((x, [re, to]) => x.replace(re, to), t);
/** normalizeText の最後にかける言い換え */
export const fixWording = replaceAll(FIXES);
export const officialRewrite = replaceAll(REWRITES);

/** 名詞句（「コスト5以下の進化ではないアビス・クリーチャー」）を条件にする。読めなければ null */
function np(text: string): CardFilter | null {
  const t = text.replace(/の、/g, 'の').replace(/・?カード$/, '');
  const f: CardFilter = {};
  if (!t) return f;
  if (!parseSubject(t, f)) return null;
  return /クリーチャー$/.test(t) && !f.anyOf ? { ...f, cardType: 'creature' } : f;
}
const count = (who: Quantity['who'], zone: Quantity['zone'], min: number, filter?: CardFilter): Condition => ({ type: 'compare', left: { who, zone, ...(filter ? { filter } : {}) }, op: '>=', right: min });

/** 「自分のNEOクリーチャーまたは進化クリーチャー」 */
const NEO_OR_EVO: CardFilter = { anyOf: [{ cardType: 'evolution' }, { typeLabelIncludes: 'NEO' }] };

/** 効果の1文 */
const SENTENCES: [RegExp, (m: M) => EffectDef[] | null][] = [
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
  const r = sub(`このクリーチャーが攻撃する時、${text}。`, 'creature');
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

const LINES: LineRule[] = [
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
