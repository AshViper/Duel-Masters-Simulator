// 初期の商品（DM-01〜）の古い言い回し。ほかの読み方で読めない行だけに使う（textParser の parseAbilityText・findLineDef）。
// classicRewrite：今の言い回しに直す。照合先は normalizeText と officialRewrite の後の文
// classicLineDef：言い換えでは書けない文の定義。照合先は classicRewrite の後の文（文末の。なし）
import type { LineDef } from './lineDefs';
import type { CardFilter, Civilization, Condition, EffectDef, Keywords, StaticAbility, TargetSpec, TriggeredAbility } from './types';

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
const event: TargetSpec = { owner: 'any', zone: 'graveyard', count: 'all', ref: 'event', anyZone: true };

const LINES: [RegExp, (m: RegExpMatchArray) => LineDef][] = [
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
  [/^このクリーチャー(?:がブロックした時、バトルの後で|をブロックのためにタップした時は、バトルの(?:あと|後)で)アンタップする$/, () => on({ when: 'onBlock', effects: [{ type: 'afterAttack', effects: [{ type: 'selfAction', action: 'untap' }] }] })],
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
  [/^自分の山札を見る。その中からカードを好きな数選び、相手に見せてから(?:自分の)?手札に加えてもよい。その後、山札をシャッフルする$/, () => cast({ type: 'lookAtTop', count: 99, pickCount: 99, pickTo: 'hand', restTo: 'shuffle' })],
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
];

export function classicLineDef(key: string): LineDef | undefined {
  const text = classicRewrite(key);
  for (const [re, build] of LINES) {
    const m = text.match(re);
    if (m) return build(m);
  }
  return undefined;
}
