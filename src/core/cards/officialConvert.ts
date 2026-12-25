// 公式カード検索の詳細（OfficialCardDetail）を、デッキ構築・対戦で使うカード定義に変換する。
// 能力テキストは textParser で読み取り、定型文の能力は自動処理にする。
// 読み取れない能力は「手動処理」として残す（誤って自動処理しないため）。
import type { OfficialCardDetail, OfficialCardFace } from '../../server/dmOfficial';
import { isCreatureType, type CardDefinition, type CardType, type Civilization, type Condition, type EffectDef, type ForbiddenSide, type PsychicSide, type SupportLevel, type TwinSide, isRealWorldText } from './types';
import { classicFix, classicText } from './officialClassic';
import { parseAbilityText, type ParsedAbilities } from './textParser';

export const OFFICIAL_PREFIX = 'dm:';
export const OFFICIAL_SET_PREFIX = '公式 ';

const CIV_MAP: Record<string, Civilization> = { 光: 'light', 水: 'water', 闇: 'darkness', 火: 'fire', 自然: 'nature', ゼロ: 'zero', 無色: 'zero' };

/** 「墓地に置く」が「破壊する」の意味で書かれている商品（DM-01〜09） */
const CLASSIC_ID = new RegExp(`^${OFFICIAL_PREFIX}dm0[1-9]-`, 'i');

export function officialCardId(id: string): string {
  return OFFICIAL_PREFIX + id;
}

export function officialImageRef(id: string): string {
  return `${OFFICIAL_PREFIX}img:${id}`;
}

function parseNumber(s: string): number | undefined {
  const m = s.normalize('NFKC').match(/-?\d+/);
  if (m) return Number(m[0]);
  return s.includes('∞') ? 99 : undefined;
}

function parseCivs(s: string): Civilization[] {
  const civs = s
    .split(/[/／・]/)
    .map((x) => CIV_MAP[x.trim()])
    .filter((x): x is Civilization => !!x);
  return civs.length ? [...new Set(civs)] : ['zero'];
}

const DUELISTS = ['シュタイン', 'バンキッシュ', 'キサラギ', 'ミロク', 'フィオナ'];

function mapType(label: string, hasPower: boolean, twoFaced = false): CardType {
  // D2フィールド・最終禁断フィールドなどのフィールド（禁断の鼓動は別に扱う）
  if (label.includes('フィールド')) return 'field';
  if (label === 'ディメンジョン・セル') return 'cell';
  // 片面だけの禁断の鼓動（《禁断 ～解放せしX～》）：手札から出す置き物
  if (label.includes('鼓動') && !twoFaced) return 'field';
  // デュエリスト：バトルゾーンに出る、クリーチャーではない置き物
  if (label === 'デュエリスト') return 'field';
  // ドラグハート（ウエポン・フォートレス）：クリーチャーではない置き物。裏面のクリーチャー側は龍解した後に使う
  if (label.includes('ドラグハート') && !label.includes('クリーチャー')) return 'field';
  // クロスギア：バトルゾーンに置く、クリーチャーではない置き物（クリーチャーにクロスして使う）
  if (label.includes('クロスギア')) return 'field';
  // Artifact：クリーチャーではない置き物。土地：マナゾーンに置いて使うカード（バトルゾーンには出ない）
  if (label.includes('Artifact') || label === '土地') return 'field';
  // オーラ：自分のクリーチャーに付ける置き物。書かれたパワーは付けたクリーチャーに加える（「オーラ/クリーチャー」はクリーチャー）
  if (label.includes('オーラ') && !label.includes('クリーチャー')) return 'field';
  // タマシード（「タマシード/クリーチャー」はクリーチャーとして扱う）
  if (label.includes('タマシード') && !label.includes('クリーチャー') && !hasPower) return 'tamaseed';
  if (label.includes('進化')) return hasPower ? 'evolution' : 'spell';
  if (label.includes('呪文')) return 'spell';
  if (label.includes('クリーチャー') || hasPower) return 'creature';
  return 'spell';
}

/** マナドライブの「このクリーチャーの[d]能力を使う」は、次の行の「[d]本文」を埋め込む */
function joinDriveLines(abilities: string[]): string {
  const lines = abilities.join('\n').split(/\n+/);
  const i = lines.findIndex((a) => /^\[[dｄ]\]/i.test(a));
  if (i < 0 || !lines.some((a) => /の\[[dｄ]\]能力を使う/i.test(a))) return abilities.join('\n');
  const body = lines[i].replace(/^\[[dｄ]\]/i, '').replace(/。$/, '');
  return lines.filter((_, k) => k !== i).join('\n').replace(/このクリーチャーの\[[dｄ]\]能力を使う/i, body);
}

function faceText(f: OfficialCardFace): string {
  const text = joinDriveLines(f.abilities.flatMap(splitJoined));
  const boost = text.match(/\n?爆進ダブル（([^（）]+?)[。]?）/);
  return boost ? text.replace(boost[0], '').replace(/(選ぶ。)/, `$1${boost[1]}。`) : text;
}

/** 自動処理できない効果（manual）の数。入れ子の効果も数える */
function manualEffectCount(abilities: ParsedAbilities['abilities'], only: (text: string) => boolean = () => true): number {
  const count = (effects: EffectDef[]): number => {
    let n = 0;
    for (const e of effects) {
      if (e.type === 'manual') n += only(e.text) ? 1 : 0;
      else if (e.type === 'chooseOne') n += e.options.reduce((m, o) => m + count(o.effects), 0);
      else if (e.type === 'conditional') n += count(e.then) + count(e.else ?? []);
      else if (e.type === 'gachinko') n += count(e.then) + count(e.lose ?? []);
      else if ('effects' in e && Array.isArray(e.effects)) n += count(e.effects);
    }
    return n;
  };
  return abilities.reduce((n, a) => n + count(a.effects), 0);
}

/** 公式サイトに呪文側のデータ（コスト・文明・本文）がないツインパクトを、カードの印刷どおりに補う（呪文名で引く） */
export const MISSING_TWIN_SPELLS: Record<string, Omit<TwinSide, 'name'>> = {
  // 《ハヤブサノ裁徒Z》の DMBD07 版は呪文面が空。別の版（DMEX02・DMEX08）の文で補う
  'ヒーリン・マスカラス': {
    cost: 5,
    civilizations: ['light'],
    text: 'カードを1枚引き、その後、自分の手札を1枚裏向きのまま、新しいシールドとして自分のシールドゾーンに置く。',
  },
  'ツインパクト・マップ': {
    cost: 1,
    civilizations: ['nature'],
    text: '自分の山札の上から3枚を表向きにする。その中からツインパクトカードを1枚、自分の手札に加える。残りを好きな順序で自分の山札の一番下に置く。',
  },
};

/** 公式ページが呪文側を1面目の能力欄に「---／名前／コスト／呪文／本文」と並べているツインパクトを、2面に分け直す */
function splitInlineTwin(d: OfficialCardDetail): OfficialCardDetail {
  const first = d.faces[0];
  const main = first && { ...first, abilities: first.abilities.flatMap((a) => (/(^|\n)---(\n|$)/.test(a) ? a.split('\n').map((l) => l.trim()).filter(Boolean) : a.split(/(?<=。)\s*(?=oB)/))) };
  const at = main?.abilities.indexOf('---') ?? -1;
  if (at < 0 || main.abilities[at + 3] !== '呪文') return main ? { ...d, faces: [main, ...d.faces.slice(1)] } : d;
  const [, name, cost, type, ...abilities] = main.abilities.slice(at);
  return { ...d, faces: [{ ...main, name: main.name.split('/')[0], abilities: main.abilities.slice(0, at) }, { ...main, name, cost, type, abilities, power: '', race: '' }] };
}

/** 進化条件と同じ行に続けて書かれた能力を、別の行にする */
const splitJoined = (a: string) => a.split(/(?<=の上に置く。)\s*(?=クルー・ブレイカー)|(?<=出す。)\s+(?=相手のクリーチャーが攻撃する時、バトルゾーンに)/);

export function convertOfficialCard(input: OfficialCardDetail): CardDefinition {
  const d = splitInlineTwin(input);
  const main = d.faces[0];
  if (!main) throw new Error('カード情報を読み取れませんでした');
  const power = parseNumber(main.power);
  const typeLabel = main.type || '不明';
  // 手札に持って始める禁断の鼓動（《禁断 ～目醒めの刻～》）は、手札から使ってバトルゾーンに残るカード
  const type = typeLabel === '禁断の鼓動' && main.abilities.join('').includes('手札に含める') ? 'field' : mapType(typeLabel, power !== undefined, !!d.faces[1]);
  const set = main.packName.match(/\(?\s*([A-Za-z0-9-]+)/)?.[1];

  // ハイパー化のカードは、2面目が同じ名前のクリーチャー（ハイパーモード）
  const hyperFace = d.faces[1] && d.faces[1].name === main.name && /クリーチャー/.test(d.faces[1].type) ? d.faces[1] : undefined;
  const hyperText = hyperFace ? hyperFace.abilities.filter((a) => !main.abilities.includes(a)).join('\n') : undefined;
  // 禁断の鼓動：2面目は禁断解放した後の禁断クリーチャー
  const forbiddenFace = isForbiddenLabel(typeLabel) && d.faces[1] ? d.faces[1] : undefined;
  const forbidden: ForbiddenSide | undefined = forbiddenFace
    ? {
        seals: forbiddenSealCount(faceText(main)) ?? 0,
        ...(/ゲーム開始時の[5５]枚の手札に含める/.test(faceText(main)) ? { inHand: true } : {}),
        creature: {
          name: forbiddenFace.name,
          cost: parseNumber(forbiddenFace.cost) ?? 0,
          civilizations: parseCivs(forbiddenFace.civilization || main.civilization),
          races: forbiddenFace.race ? forbiddenFace.race.split(/[/／]/).map((r) => r.trim()).filter(Boolean) : [],
          power: parseNumber(forbiddenFace.power) ?? 0,
          text: faceText(forbiddenFace),
          typeLabel: forbiddenFace.type || '禁断クリーチャー',
        },
      }
    : undefined;
  // ディメンジョン・セル：3面目は、セルが合体した時のクリーチャー
  const cellFace = typeLabel === 'ディメンジョン・セル' ? d.faces[2] : undefined;
  // サイキック・クリーチャー：2面目は覚醒・覚醒リンクした後のクリーチャー
  const psychicFace = !hyperFace && !forbiddenFace && /サイキック|ドラグハート|デュエルメイト/.test(typeLabel) && d.faces[1] && (d.faces[2] || /クリーチャー|ウエポン|クロスギア|サイキック・フィールド/.test(d.faces[1].type)) ? d.faces[1] : undefined;
  // パラレル解除（《真羅万龍 リュウセイ・ザ・ファイナル》）：公式は3種の小さい面を並べて返すので、覚醒先は解除を持つ面
  const backFace = psychicFace && (d.faces.find((f) => f.abilities.some((a) => a.startsWith('パラレル解除'))) ?? psychicFace);
  const sideOf = (f: NonNullable<typeof psychicFace>) => ({
    name: f.name,
    cost: parseNumber(f.cost) ?? 0,
    civilizations: parseCivs(f.civilization || main.civilization),
    races: f.race ? f.race.split(/[/／]/).map((r) => r.trim()).filter(Boolean) : [],
    power: parseNumber(f.power) ?? 0,
    text: faceText(f),
    typeLabel: f.type || 'サイキック・スーパー・クリーチャー',
  });
  const thirdFace = psychicFace && /ドラグハート/.test(typeLabel) ? d.faces[2] : undefined;
  const fronts = backFace?.abilities.some((a) => a.startsWith('パラレル解除')) ? d.faces.slice(1).filter((f) => f !== backFace).map(sideOf) : [];
  const psychic: PsychicSide | undefined = backFace ? { back: sideOf(backFace), ...(thirdFace ? { third: sideOf(thirdFace) } : {}), ...(fronts.length ? { fronts } : {}) } : undefined;
  const spellFace = hyperFace || forbiddenFace || psychicFace ? undefined : d.faces[1];
  const twinName = spellFace ? (splitTwinName(spellFace.name)?.[1] ?? spellFace.name) : '';
  const twinMissing = !!spellFace && !spellFace.cost && !spellFace.abilities.length;
  const twinPatch = twinMissing ? MISSING_TWIN_SPELLS[twinName] : undefined;
  const twin: TwinSide | undefined = spellFace
    ? twinPatch
      ? { name: twinName, ...twinPatch }
      : {
          // 公式はツインパクトの両面に「クリーチャー名 / 呪文名」をまとめた名前を返すので分ける
          name: twinName,
          cost: parseNumber(spellFace.cost) ?? 0,
          civilizations: parseCivs(spellFace.civilization || main.civilization),
          text: faceText(spellFace),
          ...(twinMissing ? { missing: true } : {}),
        }
    : undefined;

  return applyParsedEffects({
    id: officialCardId(d.id),
    name: spellFace ? (splitTwinName(main.name)?.[0] ?? main.name) : main.name,
    imageRef: officialImageRef(d.id),
    cost: parseNumber(main.cost) ?? 0,
    civilizations: parseCivs(main.civilization),
    type,
    typeLabel,
    races: main.race ? main.race.split(/[/／]/).map((r) => r.trim()).filter(Boolean) : [],
    // クロスギア・フィールドなど、パワーのないカードには 0 を入れない
    power: type === 'spell' || type === 'tamaseed' || (type === 'field' && power === undefined) ? undefined : (power ?? 0),
    text: faceText(main),
    set: set ? OFFICIAL_SET_PREFIX + set : `${OFFICIAL_SET_PREFIX}その他`,
    rarity: main.rarity || undefined,
    ...(main.illustrator ? { illustrator: main.illustrator } : {}),
    twin,
    ...(cellFace ? { kingForm: { name: cellFace.name, cost: parseNumber(cellFace.cost) ?? 0, civilizations: parseCivs(cellFace.civilization), races: cellFace.race ? [cellFace.race] : [], power: parseNumber(cellFace.power) ?? 0, text: faceText(cellFace), typeLabel: cellFace.type } } : {}),
    ...(hyperText !== undefined ? { hyperText } : {}),
    ...(forbidden ? { forbidden } : {}),
    ...(forbidden?.inHand ? { type: 'field' as const } : {}),
    ...(psychic ? { psychic } : {}),
    support: 'manual',
  });
}

/** 「クリーチャー名 / 呪文名」を2つに分ける。区切りがなければ null */
/** ツインパクトの「クリーチャー名 / 呪文名」を分ける。公式は空白なしの「A/B」で返すこともある */
export function splitTwinName(name: string): [string, string] | null {
  const parts = name.split(/\s*[/／]\s*/);
  return parts.length === 2 && parts[0] && parts[1] ? [parts[0], parts[1]] : null;
}

function isForbiddenLabel(label: string | undefined): boolean {
  return !!label && /禁断の鼓動|禁断フィールド/.test(label);
}

/** 「この鼓動は、ゲーム開始時、封印を6つ付けてバトルゾーンに置く」の封印の数 */
function forbiddenSealCount(text: string): number | undefined {
  const t = text.normalize('NFKC');
  const m = t.match(/ゲーム開始時、?封印を(\d+)つ付けてバトルゾーンに(?:置く|出す)/) ?? t.match(/この鼓動は、?封印を(\d+)つ付けてバトルゾーンに出す/);
  if (m) return Number(m[1]);
  // 手札から使う鼓動（《禁断 ～目醒めの刻～》）
  const played = t.match(/この鼓動は、?封印を(\d+)つ付けてバトルゾーンに出す/);
  if (played) return Number(played[1]);
  // 最終禁断フィールド：「ゲーム開始時、四隅に封印を1つずつ付けて…」
  return /ゲーム開始時、?四隅に封印を1つずつ付けて/.test(t) ? 4 : undefined;
}

/** 禁断の鼓動・最終禁断フィールドの面で、エンジンが処理する決まった文（開始時の封印・離れない・禁断解放・禁断爆発など） */
const FORBIDDEN_RULE_LINES = [
  /^この(?:鼓動|フィールド)は、?ゲーム開始時、?封印を\d+つ付けてバトルゾーンに置く。?$/,
  /^この(?:鼓動|(?:最終禁断)?フィールド)は(?:バトルゾーンを)?離れない。?$/,
  /^このカードは、?ゲーム開始時の5枚の手札に含める。?$/,
  /^この鼓動は、?封印を\d+つ付けてバトルゾーンに出す。?$/,
  /^禁断解放/,
  /^このカードは、?ゲーム開始時の5枚の手札に含める。?$/,
  /^この鼓動は、?封印を\d+つ付けてバトルゾーンに出す。?$/,
  /^この最終禁断フィールドは、?ゲーム開始時、?四隅に封印を1つずつ付けて/,
  /^バトルゾーンにある自分の封印は、?各ターン1つだけ、/,
  /^自分は、?コマンド、イニシャルズ、あるいは名前に《禁断》とあるクリーチャーでしか攻撃できない。?$/,
  /^このカードから封印が外された時、/,
  /^禁断爆発[:：]/,
];

const CIV_WORD: Record<string, Civilization> = { 光: 'light', 水: 'water', 闇: 'darkness', 火: 'fire', 自然: 'nature' };

/** 最終禁断フィールド：四隅の「封印が外された時」の効果と、封印を外せるコマンドの条件。読めない隅は手動 */
function finalForbidden(text: string): NonNullable<ForbiddenSide['final']> | undefined {
  const lines = text.split('\n').map((l) => l.normalize('NFKC').trim());
  const un = lines.map((l) => l.match(/^バトルゾーンにある自分の封印は、?各ターン1つだけ、(.+?)のコスト(\d+)以上のコマンドを召喚/)).find(Boolean);
  if (!un) return undefined;
  const corners: EffectDef[][] = [];
  const labels: string[] = [];
  for (const l of lines) {
    const m = l.match(/^このカードから封印が外された時、(.+)$/);
    if (!m) continue;
    labels.push(m[1]);
    const p = parseAbilityText(`このクリーチャーが出た時、${m[1]}`, 'creature');
    corners.push(p.abilities.length === 1 && !p.manualLines.length ? p.abilities[0].effects : [{ type: 'manual', text: l }]);
  }
  // 残りの隅（禁断爆発）は効果なし
  while (corners.length < 4) {
    corners.push([]);
    labels.push('');
  }
  const civilizations = un[1].split(/または|、|・/).map((w) => CIV_WORD[w.trim()]).filter((c): c is Civilization => !!c);
  return { corners, labels, unseal: { civilizations, minCost: Number(un[2]) } };
}

/** 表面の能力テキストのうち、文の読み取りに回す行（禁断の鼓動の決まった文はエンジンが処理するので除く） */
export function mainFaceText(card: Pick<CardDefinition, 'text' | 'forbidden'>): string {
  if (!card.forbidden) return card.text;
  return card.text
    .split('\n')
    .filter((l) => !FORBIDDEN_RULE_LINES.some((re) => re.test(l.normalize('NFKC').trim())))
    .join('\n');
}

/** 城（G城）：実行したら表向きでシールド化され、表向きでシールドゾーンにある間だけ能力が働く */
export function isCastle(card: Pick<CardDefinition, 'typeLabel'>): boolean {
  return !!card.typeLabel?.includes('城');
}

export function faceKind(card: CardDefinition): 'creature' | 'spell' | 'other' {
  if (isCreatureType(card.type) && card.power !== undefined) return 'creature';
  // フィールドの能力（常在・置換・ターンのはじめ）はクリーチャーと同じ書き方
  if (card.type === 'field' || card.type === 'tamaseed') return 'creature';
  // 城（G城）：表向きでシールドゾーンにある間に働く能力も、クリーチャーと同じ書き方
  if (isCastle(card)) return 'creature';
  if (card.type === 'spell' && (!card.typeLabel || card.typeLabel.includes('呪文'))) return 'spell';
  return 'other';
}

/**
 * 公式カードの能力テキストを読み直して、キーワード・誘発能力・常在効果・対応状況を付け直す。
 * 保存済みのカードも読み込み時にこれを通すので、読み取りが改良されると自動で反映される。
 */
export function applyParsedEffects(card: CardDefinition): CardDefinition {
  // 以前の版で、ハイパーモードの面をツインパクトの呪文側として保存したカードを直す
  // ツインパクトで、両面とも「A / B」の名前のまま保存したカードは、名前を分ける（ハイパー化と取り違えない）
  // ディメンジョン・セルは名前を持たないので、呪文側の名前で扱う（4種が同名扱いになり、合わせて4枚しか入らなくなるのを防ぐ）
  const isCell = card.typeLabel === 'ディメンジョン・セル' && !!card.twin;
  if (isCell) card = { ...card, name: card.twin!.name, type: 'cell', power: undefined };
  const both = !isCell && card.twin && card.twin.name === card.name ? splitTwinName(card.name) : null;
  if (both && card.twin) card = { ...card, name: both[0], twin: { ...card.twin, name: both[1] } };
  if (!isCell && card.twin && card.twin.name === card.name) {
    const mainLines = new Set(card.text.split('\n'));
    card = { ...card, hyperText: card.twin.text.split('\n').filter((l) => !mainLines.has(l)).join('\n'), twin: undefined };
  }
  // 以前の版で、禁断の鼓動の裏側（禁断クリーチャー）をツインパクトの呪文側として保存したカードを直す
  // （パワー・種族は残っていないので、公式から保存し直すと正しくなる）
  if (card.twin && !card.forbidden && isForbiddenLabel(card.typeLabel)) {
    const t = card.twin;
    card = {
      ...card,
      twin: undefined,
      forbidden: { seals: forbiddenSealCount(card.text) ?? 0, creature: { name: t.name, cost: t.cost, civilizations: t.civilizations, races: [], power: undefined, text: t.text, typeLabel: '禁断クリーチャー' } },
    };
  }
  // 以前の版でフィールドを呪文として保存したカードを直す
  if (card.type === 'spell' && card.typeLabel?.includes('フィールド')) card = { ...card, type: 'field' };
  // 零龍の儀・零龍星雲：裏側（零龍クリーチャー）は卍誕した時の姿。表側はクリーチャーではないカード
  if (card.typeLabel?.startsWith('零龍') && !card.kingForm && card.twin) {
    const t = card.twin;
    const back = parseAbilityText(t.text, 'creature');
    card = { ...card, type: 'field', power: undefined, twin: undefined, kingForm: { name: t.name, cost: 0, civilizations: t.civilizations, races: ['マスター・ドラゴンZ'], power: 0, text: t.text, typeLabel: '零龍クリーチャー', keywords: back.keywords, abilities: back.abilities, statics: back.statics, replacements: back.replacements } };
  }
  // 以前の版でタマシードを呪文として保存したカードを直す
  if (card.type === 'spell' && card.typeLabel?.includes('タマシード') && !card.typeLabel.includes('クリーチャー')) card = { ...card, type: 'tamaseed', power: undefined };
  // 禁断の鼓動：決まった文はエンジンが処理し、裏側（禁断クリーチャー）の能力も読む
  const isForbidden = !!card.forbidden;
  const classic = CLASSIC_ID.test(card.id);
  const parsed = parseAbilityText(classic ? classicText(mainFaceText(card)) : mainFaceText(card), faceKind(card));
  // 1面だけのデータから作った禁断の鼓動（上の twin の経路）にも、開始手札の印を付ける
  if (card.forbidden && !card.forbidden.inHand && /ゲーム開始時の[5５]枚の手札に含める/.test(card.text)) card = { ...card, type: 'field', forbidden: { ...card.forbidden, inHand: true } };
  const main = classic ? classicFix(parsed, card.name) : parsed;
  const fParsed = card.forbidden ? parseAbilityText(card.forbidden.creature.text, 'creature') : undefined;
  const finalSide = card.forbidden ? finalForbidden(card.text) : undefined;
  const forbidden: ForbiddenSide | undefined = card.forbidden
    ? {
        seals: card.forbidden.seals || (forbiddenSealCount(card.text) ?? 0),
        ...(card.forbidden.inHand ? { inHand: true } : {}),
        ...(finalSide ? { final: finalSide } : {}),
        creature: {
          ...card.forbidden.creature,
          keywords: Object.keys(fParsed!.keywords).length ? fParsed!.keywords : undefined,
          abilities: fParsed!.abilities.length ? fParsed!.abilities : undefined,
          statics: fParsed!.statics.length ? fParsed!.statics : undefined,
          replacements: fParsed!.replacements.length ? fParsed!.replacements : undefined,
        },
      }
    : undefined;
  const hyperParsed = card.hyperText !== undefined ? parseAbilityText(card.hyperText, 'creature') : undefined;
  // 以前の版で、サイキック・クリーチャーの裏面をツインパクトの呪文側として保存したカードを直す（パワーは公式から保存し直すと入る）
  if (card.twin && !card.psychic && /サイキック|ドラグハート|デュエルメイト/.test(card.typeLabel ?? '')) {
    const t = card.twin;
    card = { ...card, twin: undefined, psychic: { back: { name: t.name, cost: t.cost, civilizations: t.civilizations, races: [], power: undefined, text: t.text, typeLabel: 'サイキック・スーパー・クリーチャー' } } };
  }
  const parseSide = (side: PsychicSide['back']) => {
    const p = parseAbilityText(side.text, 'creature');
    return {
      parsed: p,
      side: {
        ...side,
        keywords: Object.keys(p.keywords).length ? p.keywords : undefined,
        abilities: p.abilities.length ? p.abilities : undefined,
        statics: p.statics.length ? p.statics : undefined,
        replacements: p.replacements.length ? p.replacements : undefined,
        attackSwap: p.attackSwap,
      },
    };
  };
  const back = card.psychic ? parseSide(card.psychic.back) : undefined;
  const third = card.psychic?.third ? parseSide(card.psychic.third) : undefined;
  const fronts = card.psychic?.fronts?.map(parseSide) ?? [];
  const sides = [third, ...fronts].flatMap((x) => (x ? [x.parsed] : []));
  const pParsed = back && sides.length ? { ...back.parsed, abilities: [...back.parsed.abilities, ...sides.flatMap((x) => x.abilities)], manualLines: [...back.parsed.manualLines, ...sides.flatMap((x) => x.manualLines)] } : back?.parsed;
  const psychic: PsychicSide | undefined = back
    ? { back: back.side, ...(third ? { third: third.side } : {}), ...(fronts.length ? { fronts: fronts.map((x) => x.side) } : {}), ...(main.awakenLink ? { link: main.awakenLink } : {}) }
    : undefined;
  // キング・セル：2面目は3枚が合体して出るキング・クリーチャー
  let kingParsed: ParsedAbilities | undefined;
  // 合体呪文のキング・セル（《新世界秩序》）は、呪文側をそのまま残して唱え方を足す
  const spellCells = card.typeLabel === 'キング・セル' ? [...(card.twin?.text.matchAll(/手札またはマナゾーンに[2２]種のキング・セル《([^》]+)》《([^》]+)》が揃っていれば、コストを支払ってこの呪文/g) ?? [])][0] : undefined;
  if (card.typeLabel === 'キング・セル' && !spellCells && (card.twin || card.kingForm)) {
    const t = card.kingForm ?? card.twin!;
    kingParsed = parseAbilityText(t.text, 'creature');
    card = {
      ...card,
      twin: undefined,
      type: 'creature',
      kingForm: { name: t.name, cost: t.cost, civilizations: t.civilizations, races: [], power: 555555, text: t.text, typeLabel: 'キング・クリーチャー', keywords: kingParsed.keywords, abilities: kingParsed.abilities, statics: kingParsed.statics, replacements: kingParsed.replacements },
    };
  }
  if (isCell && card.kingForm) {
    kingParsed = parseAbilityText(card.kingForm.text ?? '', 'creature');
    card = { ...card, kingForm: { ...card.kingForm, keywords: kingParsed.keywords, abilities: kingParsed.abilities, statics: kingParsed.statics, replacements: kingParsed.replacements } };
  }
  // デュエルメイト：同じ名前を種族に持つデュエリストがいれば、各ターンに1度、超次元ゾーンから実行できる
  if (card.typeLabel?.includes('デュエルメイト'))
    for (const race of card.races.filter((r) => DUELISTS.includes(r)))
      main.altPlays = [...(main.altPlays ?? []), {
        name: `デュエリスト（${race}）`, from: 'hyperspatial', cost: 0, onceKey: `duelist:${race}`,
        condition: { type: 'and', conditions: [
          { type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true, filter: { nameIncludes: race, typeLabelIncludes: 'デュエリスト' } }, op: '>=', right: 1 },
          { type: 'compare', left: { who: 'self', zone: 'mana' }, op: '>=', right: card.cost },
        ] },
      }];
  if (spellCells) {
    const names = [spellCells[1], spellCells[2]];
    const condition: Condition = { type: 'and', conditions: names.map((name): Condition => ({ type: 'or', conditions: (['hand', 'mana'] as const).map((zone): Condition => ({ type: 'compare', left: { who: 'self', zone, filter: { nameIncludes: name } }, op: '>=', right: 1 })) })) };
    for (const from of [undefined, 'mana' as const]) main.altPlays = [...(main.altPlays ?? []), { name: 'キング・セル合体呪文', kingSpell: names, cost: card.twin!.cost, condition, ...(from ? { from } : {}) }];
  }
  if (kingParsed) main.altPlays = [...(main.altPlays ?? []), ...(kingParsed.altPlays ?? [])];
  let twin = card.twin;
  let twinParsed: ParsedAbilities | undefined;
  if (twin) {
    twinParsed = parseAbilityText(twin.text, 'spell');
    twin = {
      ...twin,
      keywords: twinKeywords(twinParsed.keywords),
      abilities: twinParsed.abilities.length ? twinParsed.abilities : undefined,
      ...(twinParsed.selfCost ? { selfCost: twinParsed.selfCost } : {}),
    };
  }
  const manual =
    (twin?.missing ? 1 : 0) +
    // 以前の版で保存したセルは合体後の面が残っていない（公式から保存し直すと直る）
    (isCell && !card.kingForm ? 1 : 0) +
    main.manualLines.length +
    manualEffectCount(main.abilities) +
    (twinParsed ? twinParsed.manualLines.length + manualEffectCount(twinParsed.abilities) : 0) +
    (hyperParsed ? hyperParsed.manualLines.length + manualEffectCount(hyperParsed.abilities) : 0) +
    (fParsed ? fParsed.manualLines.length + manualEffectCount(fParsed.abilities) : 0) +
    (finalSide ? manualEffectCount(finalSide.corners.map((effects) => ({ when: 'onSummon' as const, effects }))) : 0) +
    (kingParsed ? kingParsed.manualLines.length + manualEffectCount(kingParsed.abilities) : 0) +
    (pParsed ? pParsed.manualLines.length + manualEffectCount(pParsed.abilities) : 0);
  const auto =
    (isForbidden ? 1 : 0) +
    (fParsed ? Object.keys(fParsed.keywords).length + fParsed.parsedLines.length : 0) +
    Object.keys(main.keywords).length +
    main.parsedLines.length +
    (twinParsed ? Object.keys(twinParsed.keywords).length + twinParsed.parsedLines.length : 0) +
    (hyperParsed ? Object.keys(hyperParsed.keywords).length + hyperParsed.parsedLines.length : 0) +
    (pParsed ? Object.keys(pParsed.keywords).length + pParsed.parsedLines.length : 0);
  const parsedAll = [main, twinParsed, hyperParsed, fParsed, kingParsed, pParsed].flatMap((p) => (p ? [p] : []));
  const real = parsedAll.reduce((n, p) => n + p.manualLines.filter(isRealWorldText).length + manualEffectCount(p.abilities, isRealWorldText), 0);
  const support: SupportLevel = manual === 0 ? 'full' : manual === real ? 'real' : auto > 0 ? 'partial' : 'manual';
  return {
    ...card,
    keywords: Object.keys(main.keywords).length ? main.keywords : undefined,
    abilities: main.abilities.length ? main.abilities : undefined,
    statics: main.statics.length ? main.statics : undefined,
    evolvesFrom: card.type === 'evolution' ? main.evolvesFrom : card.evolvesFrom,
    replacements: main.replacements.length ? main.replacements : undefined,
    attackSwap: main.attackSwap,
    neoEvolution: main.neoEvolution,
    hyper: main.hyper,
    selfCost: main.selfCost,
    foeCostCut: main.foeCostCut,
    condCost: main.condCost,
    gZero: main.gZero,
    shieldTriggerIf: main.shieldTriggerIf,
    hyperForm: hyperParsed
      ? {
          keywords: Object.keys(hyperParsed.keywords).length ? hyperParsed.keywords : undefined,
          abilities: hyperParsed.abilities.length ? hyperParsed.abilities : undefined,
          statics: hyperParsed.statics.length ? hyperParsed.statics : undefined,
          replacements: hyperParsed.replacements.length ? hyperParsed.replacements : undefined,
        }
      : undefined,
    twin,
    forbidden,
    psychic,
    summonFrom: main.summonFrom,
    soul: main.soul && hasAny(main.soul) ? compact(main.soul) : undefined,
    survivor: main.survivor && hasAny(main.survivor) ? { ...compact(main.survivor), ...(main.survivor.altPlays ? { altPlays: main.survivor.altPlays } : {}), ...(main.survivor.galaxyReturn ? { galaxyReturn: true } : {}) } : undefined,
    altPlays: main.altPlays?.length ? main.altPlays : undefined,
    galaxyReturn: main.galaxyReturn,
    neoCostReduce: main.neoCostReduce,
    creatureIf: main.creatureIf,
    evolveSpec: main.evolveSpec,
    handTriggers: main.handTriggers?.length ? main.handTriggers : undefined,
    zoneGates: main.zoneGates?.length ? main.zoneGates : undefined,
    support,
    ...(real > 0 ? { realWorld: true } : {}),
  };
}

/**
 * 同名の公式カード（再録・別イラスト版）は能力の書き方が違うことがあり、版によって読み取り結果が変わる。
 * いちばん読めた版（同じなら本文の長い版）の本文と効果にそろえる。ID・絵・収録パック・レアリティはその版のまま。
 * 名前が同じでもコストなどが違うものは別のカードとして扱う。
 */
export function unifySameName(cards: CardDefinition[]): CardDefinition[] {
  const key = (c: CardDefinition) => JSON.stringify([c.name, c.cost, c.type, c.power, [...c.civilizations].sort(), c.twin?.name, c.psychic?.back.name, c.forbidden?.creature.name]);
  const rank: Record<SupportLevel, number> = { full: 3, real: 2, partial: 1, manual: 0 };
  // 裏面のパワーがない版（古い保存）や呪文側がない版は、お手本にしない
  const complete = (c: CardDefinition) => (c.twin?.missing || (c.psychic && c.psychic.back.power === undefined) || (c.forbidden && c.forbidden.creature.power === undefined) ? 0 : 1);
  const better = (a: CardDefinition, b: CardDefinition) => complete(a) - complete(b) || rank[a.support] - rank[b.support] || a.text.length - b.text.length || a.id.localeCompare(b.id);
  const best = new Map<string, CardDefinition>();
  const keys = cards.map((c) => (c.id.startsWith(OFFICIAL_PREFIX) ? key(c) : null));
  cards.forEach((c, i) => {
    const k = keys[i];
    if (k === null) return;
    const cur = best.get(k);
    if (!cur || better(c, cur) > 0) best.set(k, c);
  });
  return cards.map((c, i) => {
    const k = keys[i];
    const b = k === null ? c : best.get(k)!;
    if (b === c) return c;
    return { ...b, id: c.id, imageRef: c.imageRef, imageUrl: c.imageUrl, set: c.set, rarity: c.rarity, reading: c.reading };
  });
}

type AbilitySet = NonNullable<ParsedAbilities['soul']>;
function hasAny(a: AbilitySet): boolean {
  return !!(a as { altPlays?: unknown }).altPlays || !!(a as { galaxyReturn?: boolean }).galaxyReturn || Object.keys(a.keywords).length > 0 || a.abilities.length > 0 || a.statics.length > 0 || a.replacements.length > 0;
}
/** 空の項目を省いた能力のまとまり */
function compact(a: AbilitySet): NonNullable<CardDefinition['soul']> {
  return {
    keywords: Object.keys(a.keywords).length ? a.keywords : undefined,
    abilities: a.abilities.length ? a.abilities : undefined,
    statics: a.statics.length ? a.statics : undefined,
    replacements: a.replacements.length ? a.replacements : undefined,
  };
}

/** ツインパクトの呪文側で使うキーワード */
function twinKeywords(kw: ParsedAbilities['keywords']): TwinSide['keywords'] {
  const out: NonNullable<TwinSide['keywords']> = {};
  if (kw.shieldTrigger) out.shieldTrigger = true;
  if (kw.charger) out.charger = true;
  if (kw.crystalCharger) out.crystalCharger = true;
  if (kw.manaTapped) out.manaTapped = true;
  if (kw.spellToHand) out.spellToHand = kw.spellToHand;
  if (kw.spellToHyperspatial) out.spellToHyperspatial = true;
  return Object.keys(out).length ? out : undefined;
}
