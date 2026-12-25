// エンジンに仕組みを足して自動化した文。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される）
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, HandTrigger, ReplacementAbility, StaticAbility, TriggeredAbility } from './types';

const creature: CardFilter = { cardType: 'creature' };
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const discarded = (r: Partial<ReplacementAbility> & Pick<ReplacementAbility, 'instead'>): LineDef => ({ replacements: [{ event: 'toGrave', subject: 'self', onlyFrom: 'hand', ...r }] });
const foeTurn: Condition = { type: 'opponentTurn' };
const flip = (when: TriggeredAbility['when'], condition: Condition, rest: Partial<TriggeredAbility> = {}, to: 'back' | 'toggle' = 'back'): LineDef => on({ when, who: 'self', condition, effects: [{ type: 'flipSelf', to, ...(to === 'back' ? { untap: true } : {}) }], ...rest });
const demonDied: Condition = { type: 'destroyedThisTurn', who: 'self', min: 1, filter: { ...creature, race: 'デーモン・コマンド' } };
const wakeOnDemonDeath: LineDef = on(
  { when: 'onTurnEnd', condition: demonDied, effects: [{ type: 'flipSelf', to: 'toggle' }] },
);
/** バイオ：手札のこのカードを捨てて、攻撃している自分のクリーチャーに効果を与える */
const bio = (when: HandTrigger['when'], race: string, ...effects: EffectDef[]): LineDef => ({ handTriggers: [{ when, filter: { ...creature, race }, cutIn: 'バイオ', effects: [{ type: 'selfAction', action: 'graveyard' }, ...effects] }] });
const attacker = { owner: 'self', zone: 'battle', count: 1, ref: 'event' } as const;
const shieldsDoubled = (firstOnly: boolean, filter: CardFilter): LineDef => statics({ type: 'doubleEnterTriggers', filter, ...(firstOnly ? { firstOnly } : {}) });

export const REST_MX: LineDefs = {
  // 手札から捨てられる時の置換
  '相手の呪文の効果または相手のクリーチャーの能力によって、このクリーチャーが自分の手札から捨てられる時、墓地に置くかわりに自分のマナゾーンに置いてもよい。': discarded({ instead: 'toMana', byOpponentEffect: true, optional: true }),
  '相手のターン中に、このクリーチャーが手札から捨てられる時、墓地に置くかわりに出す。': discarded({ instead: 'toBattle', condition: foeTurn }),
  '相手のターン中に、このクリーチャーが自分の手札から捨てられる時、墓地に置くかわりに出しても良い。': discarded({ instead: 'toBattle', condition: foeTurn, optional: true }),
  '相手のターンに、このクリーチャーが自分の手札から自分の墓地に置かれるとき、墓地に置くかわりにバトルゾーンに置く。': discarded({ instead: 'toBattle', condition: foeTurn }),

  // 能力を2度トリガーする
  '各ターンに一度、自分のクリーチャーがバトルゾーンに出てその能力がトリガーする時、その能力を１度のかわりに２度トリガーしてもよい。': shieldsDoubled(false, creature),
  '各ターンはじめて、自分の水のタマシードが出て、その能力がトリガーする時、その能力を１度のかわりに２度トリガーしてもよい。': shieldsDoubled(true, { cardType: 'tamaseed', civilization: 'water' }),
  '自分のクリーチャーを１体選ぶ。このターン、そのクリーチャーが攻撃することによって、そのクリーチャーの能力がトリガーする時、その能力は１度のかわりに２度トリガーする。': on({ when: 'onCast', effects: [{ type: 'doubleAttackTriggers', target: { owner: 'self', zone: 'battle', count: 1, filter: creature } }] }),

  // このターンの回数で龍解・覚醒する
  '龍解：自分のクリーチャーがバトルに勝った時、それがそのターン中、自分のクリーチャーがバトルに勝った２度目なら、このドラグハートをクリーチャー側に裏返し、アンタップする。': flip('onOtherBattleWin', { type: 'battleWinCount', count: 2 }),
  '龍解：自分のターンの終わりに、そのターン、これを装備したクリーチャーが２度攻撃していた場合、このドラグハートをクリーチャー側に裏返し、アンタップする。': flip('onTurnEnd', { type: 'attackCount', host: true, min: 2 }),
  '龍解-自分の火のクリーチャーが攻撃する時、それがそのターン２度目の火のクリーチャーによる攻撃であれば、このドラグハートをクリーチャー側に裏返し、アンタップする。': flip('onOtherAttack', { type: 'attackCount', civ: 'fire', min: 2, exact: true }, { filter: { ...creature, civilization: 'fire' } }),
  '覚醒-ターン中、自分のデーモン・コマンドが破壊されていれば、そのターンの終わりにこのクリーチャーをコストの大きいほうに裏返す。': wakeOnDemonDeath,

  '龍解：相手のクリーチャーの能力または相手の呪文によって、これを装備したクリーチャーが離れる時、かわりにこのドラグハートをクリーチャー側に裏返し、アンタップする。': { replacements: [{ event: 'leaveBattle', subject: 'equipped', instead: 'awakenSelf', untap: true, byOpponentEffect: true }] },
  '龍解：自分のターンの終わりに、そのターン、自分の他のドラグハートをバトルゾーンに出していれば、このドラグハートをクリーチャー側に裏返し、アンタップする。': flip('onTurnEnd', { type: 'compare', left: { who: 'self', zone: 'battle', thisTurnLog: 'entered', exceptSource: true, filter: { typeLabelIncludes: 'ドラグハート' } }, op: '>=', right: 1 }),
  '龍解：自分のターンの終わりに、そのターン、ドラゴンが出ていれば、このドラグハートをフォートレス側に裏返してもよい。': on({ when: 'onTurnEnd', who: 'self', optional: true, condition: { type: 'compare', left: { who: 'any', zone: 'battle', thisTurnLog: 'entered', filter: { ...creature, race: 'ドラゴン' } }, op: '>=', right: 1 }, effects: [{ type: 'flipSelf', to: 'back' }] }),
  '龍解：自分のガイアール・コマンド・ドラゴンまたは名前にガイアールを持つクリーチャーが攻撃する時、このドラグハートをクリーチャー側に裏返し、アンタップする。': flip('onOtherAttack', { type: 'and', conditions: [] }, { filter: { ...creature, anyOf: [{ race: 'ガイアール・コマンド・ドラゴン' }, { nameIncludes: 'ガイアール' }] } }),

  // ガチンコ・ジャッジ
  'ガチンコ・ジャッジ中、自分の見せるドラゴンすべてのコストを８多くする。': statics({ type: 'gachinkoCostUp', amount: 8, filter: { race: 'ドラゴン' } }),
  'ガチンコ・ジャッジ中、自分が見せるカードのコストを３多くする。': statics({ type: 'gachinkoCostUp', amount: 3 }),
  'ガチンコ・ジャッジで見せたカードを自分の山札の一番下に置くかわりに、マナゾーンに置いてもよい。': statics({ type: 'gachinkoToMana' }),

  // ブロック中は破壊されない
  '自分のクリーチャーは、ブロック中破壊されない。': statics({ type: 'grantKeyword', keywords: { stayOnDestroy: true }, appliesTo: { owner: 'self', filter: { ...creature, blocking: true } } }),
  'ブロック中、このクリーチャーは破壊されない。': statics({ type: 'grantKeyword', keywords: { stayOnDestroy: true }, appliesTo: { owner: 'self', onlySelf: true, filter: { blocking: true } } }),

  // バイオ
  'バイオ・T：自分のグレートメカオーが攻撃して、バトルが始まった時、このカードを自分の手札から捨ててもよい。そうした場合、そのターンの終わりまで、攻撃している自分のクリーチャーのパワーは+1500され、ターンの終わりにアンタップされる。': bio('ownBattle', 'グレートメカオー', { type: 'powerMod', target: attacker, amount: 1500 }, { type: 'atTurnEnd', effects: [{ type: 'untap', target: attacker }] }),
  'バイオ・K：自分のグレートメカオーが相手プレイヤーを攻撃してブロックされなかった時、このカードを手札から捨ててもよい。そうした場合、カードを２枚まで引いてもよい。': bio('ownUnblocked', 'グレートメカオー', { type: 'draw', count: 2, upTo: true }),
  'バイオ・T：自分のリキッド・ピープルが攻撃して、バトルが始まった時、このカードを自分の手札から捨ててもよい。そうした場合、そのターンの終わりまで、攻撃している自分のクリーチャーのパワーは自分の手札１枚につき+1000される。': bio('ownBattle', 'リキッド・ピープル', { type: 'powerMod', target: attacker, amount: 1000, perCount: { who: 'self', zone: 'hand' } }),
};
