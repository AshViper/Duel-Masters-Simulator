// エンジンに仕組みを足して自動化した文。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される）
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, ReplacementAbility, StaticAbility } from './types';

const creature: CardFilter = { cardType: 'creature' };
const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const replace = (r: ReplacementAbility): LineDef => ({ replacements: [r] });
const cast = (...effects: EffectDef[]): LineDef => ({ abilities: [{ when: 'onCast', effects }] });
const foeTurn: Condition = { type: 'opponentTurn' };
const myTurn: Condition = { type: 'not', condition: foeTurn };
const evolvedRexters: CardFilter = { ...creature, evolution: true, race: 'レクスターズ' };
/** 究極スター進化：離れる時はかわりに一番上のカードが離れる */
const ultimateStar = (filter: CardFilter): LineDef => ({ evolveSpec: { zones: ['battle'], count: 1, filter }, replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'shedTop' }] });
const toGraveInstead = (condition: Condition): LineDef => statics({ type: 'enterInstead', who: 'opponent', filter: creature, to: 'graveyard', condition });

export const REST_MY: LineDefs = {
  // 進化の形
  '超無限進化：光・水・闇・火・自然がすべて揃うように自分のクリーチャーを１体以上選び、その上に置く。': { evolveSpec: { zones: ['battle'], count: 1, atLeast: true, allCivs: ['light', 'water', 'darkness', 'fire', 'nature'], filter: creature } },
  '究極スター進化：進化レクスターズ１体の上に置く。（このクリーチャーが離れる時、かわりに一番上のカードが離れる）': ultimateStar(evolvedRexters),
  '究極スター進化：進化レクスターズまたは火の進化クリーチャー１体の上に置く。（このクリーチャーが離れる時、かわりに一番上のカードが離れる）': ultimateStar({ anyOf: [evolvedRexters, { ...creature, evolution: true, civilization: 'fire' }] }),

  // 出る時の置換
  '自分のターン中に、相手のクリーチャーが出る時、そのクリーチャーはかわりに持ち主の墓地に置かれる。': toGraveInstead(myTurn),
  // 出す側（発生源から見た相手）がこのターンすでに2体出していれば、次は3体目以降
  '相手の、このターン３体目以降のクリーチャーが出る時、そのクリーチャーはかわりに持ち主の墓地に置かれる。': toGraveInstead({ type: 'compare', left: { who: 'opponent', zone: 'battle', thisTurnLog: 'entered', filter: creature }, op: '>=', right: 2 }),

  // シールドゾーン・墓地の制限
  '相手のターン中、相手はシールドゾーンにカードを置けない。': statics({ type: 'noShieldEntry', who: 'opponent', condition: foeTurn }),
  '相手のターン中に、相手がカードを自身のシールドゾーンに置く時、かわりにマナゾーンに置く。': statics({ type: 'noShieldEntry', who: 'opponent', toMana: true, condition: foeTurn }),
  '相手は、呪文を自分自身の墓地から手札に戻すことができない。': statics({ type: 'noGraveSpellReturn' }),
  'このクリーチャーが破壊される時、墓地に置くかわりに、このクリーチャーとその下にあるカードをすべて裏向きにして、新しい１つのシールドにまとめて自分のシールドゾーンに置く。': replace({ event: 'destroyed', subject: 'self', instead: 'toShield', withUnder: true }),

  // バトル
  '相手のクリーチャーがこのクリーチャーとのバトルで破壊される時、破壊するかわりにタップする。そのクリーチャーは、次の相手のターンのはじめにアンタップしない。': { keywords: { battleLoserTaps: true } },
  'クリーチャーが、このクリーチャーとのバトルに負けて破壊される時、そのクリーチャーを墓地に置くかわりに持ち主の手札に戻してもよい。': { keywords: { battleLoserMayReturn: true } },
  'このクリーチャーのバトル中、バトルしている相手クリーチャーは破壊されない。': { keywords: { loserStays: true } },
  'このクリーチャーがバトルに勝った時、負けたクリーチャーよりパワーが4000以上大きければ、このクリーチャーは相手のシールドを１枚ブレイクする。': { keywords: { winMarginBreak: 4000 } },
  'このターン、自分のクリーチャーがバトルに勝った時、負けたクリーチャーよりパワーが4000以上大きければ、そのクリーチャーは相手のシールドを１枚ブレイクする。': cast({ type: 'turnStatic', static: { type: 'grantKeyword', keywords: { winMarginBreak: 4000 }, appliesTo: { owner: 'self', filter: creature } } }),
  'バトルゾーンにある一番パワーの大きいクリーチャーを１体選ぶ。その後、バトルゾーンに残っているクリーチャーの中から一番パワーの大きいクリーチャーを１体選ぶ。同じパワーのクリーチャーが２体以上ある場合、そのうちのどちらかを選ぶ。そのクリーチャー同士をバトルさせる。': cast({ type: 'battleStrongest' }),

  // 選ばれない
  'すべてのプレイヤーは、コスト５以下のカードの効果によって、このクリーチャーを選べない。': { keywords: { untargetableBySource: { maxCost: 5 }, untargetableBySourceAll: true } },
  '火の呪文の効果によって、相手がバトルゾーンにあるクリーチャーを選ぶ時、このクリーチャーを選ぶことはできない。': { keywords: { untargetableBySource: { cardType: 'spell', civilization: 'fire' } } },
  '多色ではない呪文の効果によって、相手がクリーチャーを選ぶ時、このクリーチャーは選ばれない。': { keywords: { untargetableBySource: { cardType: 'spell', multicolor: false } } },
};
