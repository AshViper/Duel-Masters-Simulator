// 手動が残っていた公式カードの文（新しい仕組みが要ったもの）。キーは lineDefKey(文)
import type { LineDef } from './lineDefs';
import { parseAbilityText } from './textParser';
import type { CardFilter, EffectDef, ReplacementAbility, StaticAbility, TargetSpec } from './types';

const SPELL = (...effects: EffectDef[]): LineDef => ({ abilities: [{ when: 'onCast', effects }] });
const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const creatureOrTama: CardFilter = { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }, { cardType: 'tamaseed' }] };
/** 「自分のサイキック・クリーチャーが手札に戻される時、とどまる」（相手の呪文・能力で） */
const psychicStay = (opponentTurnOnly: boolean): ReplacementAbility => ({
  event: 'leaveBattle',
  subject: 'anyOwn',
  filter: { typeLabelIncludes: 'サイキック' },
  instead: 'stay',
  onlyTo: 'hand',
  byOpponentEffect: true,
  ...(opponentTurnOnly ? { condition: { type: 'opponentTurn' } } : {}),
});
const EVENT_SHIELD: TargetSpec = { owner: 'self', zone: 'shield', count: 'all', ref: 'event' };

export const REST_D: Record<string, LineDef | (() => LineDef)> = {
  'このクリーチャーが出た時、自分の手札をすべて、好きな順序で山札の下に置く。その後、自分の山札の上から、呪文が3枚出るまで、カードを表向きにする。こうして表向きにした、呪文以外のカードをすべて山札に加えてシャッフルし、その後、その3枚の呪文をコストを支払わずに唱える': {
    abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 'all' }, to: 'deckBottom' }, { type: 'kirikoSpells', count: 3 }] }],
  },
  'オーラが2枚以上付いた自分のGRクリーチャーが攻撃する時、これを自分の手札からそのクリーチャーに付けてもよい': {
    handTriggers: [{ when: 'ownAttack', filter: { typeLabelIncludes: 'GR', minAuras: 2 }, effects: [{ type: 'attachSelfToAttacker' }], cutIn: '' }],
  },
  'このクリーチャーがバトルする時、このターン、バトルしている相手クリーチャーのパワーを-4000する': { keywords: { battleFoeTurnDown: 4000 } },
  'このクリーチャーが攻撃する時、バトルゾーンまたはマナゾーンに自分のジョーカーズが合計5枚以上あれば、相手のカードを各文明1枚ずつ選ぶ。相手はそれらのカードを好きな順序で山札の下に置く': {
    abilities: [{ when: 'onAttack', effects: [{ type: 'civBury' }] }],
  },
  'このクリーチャーが自分の手札以外のどこからでもマナゾーンに置かれる時、かわりにバトルゾーンに出す': statics({ type: 'manaToBattle' }),
  'このクリーチャーが破壊される時、かわりに《次元のハングリー・ガントレット》側に裏返す。その後、自分のクリーチャー1体にクロスする': {
    replacements: [{ event: 'destroyed', subject: 'self', instead: 'gearBack' }],
  },
  'このクリーチャーの「ササゲール」能力を使った時、そのコストを少なくしたディスペクターに、このターン「スピードアタッカー」と「マッハファイター」を与える': { keywords: { sasageruGrant: true } },
  'このクリーチャーを、コストを3少なくし、さらに、このターン自分の他の火のクリーチャーを召喚していれば、追加で3少なくして召喚してもよい。そうしたら、このターンこのクリーチャーは可能なら攻撃し、その攻撃の後でこのクリーチャーを破壊する': {
    altPlays: [{ name: 'コスト軽減召喚', reduce: 3, extraReduce: { amount: 3, condition: { type: 'turnTally', what: 'summons', who: 'self', min: 1, filter: { civilization: 'fire' } } }, then: [{ type: 'mustAttackDestroy' }] }],
  },
  'このターン、オーラを自分の墓地から使ってもよい': SPELL({ type: 'auraFromGrave' }),
  'このターン、次に自分のチーム切札を召喚する時、その召喚コストを最大5少なくする。ただし、コストは0以下にはならない': SPELL({ type: 'nextSummonDiscount', amount: 5, min: 1, filter: { race: 'チーム切札' } }),
  'この呪文を唱える時、相手のクリーチャーを1体選ぶ。この呪文を唱えるコストを、そのクリーチャーのコストの数少なくする。ただし、コストは0以下にならない': { foeCostCut: true },
  'このクリーチャーがクリーチャーに付けられた時、自分の山札の上から2枚を見る。その中からオーラを1枚選び、オーラが1枚も付いていない自分のGRクリーチャー1体に付けてもよい。残りを好きな順序で自分の山札の一番下に置く': {
    abilities: [{ when: 'onAttached', effects: [{ type: 'lookAttachAura', count: 2 }] }],
  },
  'これを付けたクリーチャーが攻撃を終えた時、それに付いている他のオーラ1枚につき、GR召喚を1回する。その後、こうして召喚したGRクリーチャーにそのオーラを付ける': {
    abilities: [{ when: 'onAttackEnd', viaEquip: true, effects: [{ type: 'grPerOtherAura' }] }],
  },
  'シビルカウント2:自分の水のクリーチャーまたは水のタマシードが合計2つ以上あれば、この呪文を自分の手札から唱えた後、もう一度、自分の墓地からコストを支払わずに唱える': {
    abilities: [{ when: 'onCast', condition: { type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true, filter: { civilization: 'water', ...creatureOrTama } }, op: '>=', right: 2 }, effects: [{ type: 'recastSelf' }] }],
  },
  '相手のクリーチャーの数が自分のより多ければ、何体多いか数え、その回数GR召喚する': SPELL({ type: 'grPerExcess' }),
  '各ターン、はじめてカードが自分のシールドゾーンに置かれた時、自分の山札の上から1枚目を裏向きのまま、そのシールドの下に置いてもよい': {
    abilities: [{ when: 'onShieldAdded', who: 'self', firstShieldOfTurn: true, optional: true, effects: [{ type: 'underShield', target: EVENT_SHIELD }] }],
  },
  '自分が「マジボンバー」能力を使ってクリーチャーをバトルゾーンに出した時、相手のクリーチャーを1体選んでもよい。その2体をバトルさせる': statics({ type: 'magibomberFight' }),
  '自分のGRクリーチャーが出た時、このターン、次に使う自分の火のカードのコストを1少なくする。ただし、コストは0以下にはならない': () => {
    const r = parseAbilityText('自分のGRクリーチャーが出た時、カードを1枚引く。', 'creature');
    return { abilities: r.abilities.map((a) => ({ ...a, effects: [{ type: 'nextUseDiscount', amount: 1, civ: 'fire' }] })) };
  },
  '自分のクリーチャーがバトル中に破壊された時、そのターンの終わりに、そのクリーチャーを墓地から出す': {
    abilities: [{ when: 'onBattleDestroyed', effects: [{ type: 'atTurnEnd', effects: [{ type: 'move', target: { owner: 'any', zone: 'graveyard', count: 'all', ref: 'event' }, to: 'battle' }] }] }],
  },
  '自分のクリーチャーを数える。このターン、自分のクリーチャー1体はその数のシールドを追加でブレイクし、そのクリーチャーの攻撃中、相手は呪文を唱えられない': SPELL({ type: 'jojoMax' }),
  '自分の墓地にあるクリーチャーすべてに「ムゲンクライム[dd03]」を与える': () => {
    const alt = parseAbilityText('ムゲンクライム３（自分のクリーチャーを３体タップし、 [dd03]支払って、このクリーチャーを自分の手札または墓地から召喚してもよい）', 'creature').altPlays!.find((a) => a.from === 'graveyard')!;
    return statics({ type: 'grantAltPlay', filter: { anyOf: [{ cardType: 'creature' }, { cardType: 'evolution' }] }, alt });
  },
  '相手が自分のシールドを選ぶ時、かわりに自分が選んでもよい': statics({ type: 'chooseOwnShields' }),
  '相手のターン中、相手のクリーチャーの能力または相手の呪文によって、自分のサイキック・クリーチャーが手札に戻される時、そのクリーチャーは手札に戻されるかわりにとどまる': { replacements: [psychicStay(true)] },
  '相手のクリーチャーの能力または相手の呪文によって、自分のサイキック・クリーチャーが手札に戻される時、手札に戻されるかわりにとどまる': { replacements: [psychicStay(false)] },
  '相手の呪文の効果またはクリーチャーの能力によって、カードが自分の山札から離れる時、離れるかわりにとどまる': statics({ type: 'deckHeld' }),
  '相手は次の自身のターンをとばしてもよい。そうしなければ、自分は、相手の手札を見ないで1枚選び、相手のクリーチャーを1体選ぶ。相手はそれらを好きな順序で山札の下に置く。その後、水または闇のクリーチャーを1体、自分の手札または墓地からバトルゾーンに出してもよい': SPELL({ type: 'voidChoice' }),
};
