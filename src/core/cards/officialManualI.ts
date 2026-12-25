// 再録で言い回しが違うだけで手動だった文（I担当）。定義は、自動で読めている元の文の読み取り結果と同じ
import type { LineDef } from './lineDefs';
import { lineDefKey } from './textParser';
import type { CardFilter, Condition, EffectDef, TargetSpec, TriggeredAbility } from './types';

const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });
const cast = (...effects: EffectDef[]): LineDef => on({ when: 'onCast', effects });
const creature: CardFilter = { cardType: 'creature' };
const chosen = (zone: TargetSpec['zone']): TargetSpec => ({ owner: 'self', zone, count: 'all', ref: 'chosen' });
const jokers: Condition = { type: 'compare', left: { who: 'self', zone: 'battle', extraZones: ['mana'], filter: { race: 'ジョーカーズ' } }, op: '>=', right: 5 };
/** MERGED: 前の行の定義に含まれている文 */
const MERGED: LineDef = {};
const zanadu: EffectDef = { type: 'playFree', as: 'spell', after: 'shield', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { cardType: 'spell', hasKeyword: 'shieldTrigger' } } };

const RAW: Record<string, LineDef> = {
  // キング・ザ・スロットン７
  'このクリーチャーが出た時、自分の山札の上から３枚を表向きにする。それがすべてジョーカーズなら、その中からクリーチャーを１体出す。そのターン、そのクリーチャーは、相手プレイヤーを攻撃できる。残りを好きな順序で山札の下に置く。':
    enter({ type: 'revealAllRacePutOne', count: 3, race: 'ジョーカーズ' }),
  // グレート・流星弾
  '水晶武装４：自分のマナゾーンに裏向きのカードが４枚以上あれば、このターン自分の墓地に置かれた火のクリーチャーを好きな数墓地から出す。':
    cast({ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'mana', filter: { faceDown: true } }, op: '>=', right: 4 }, then: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 99, upTo: true, filter: { cardType: 'creature', civilization: 'fire', putToGraveThisTurn: true } }, to: 'battle' }] }),
  // 超聖竜シデン・ギャラクシー
  'メテオバーン - このクリーチャーがこのターンはじめて攻撃する時、このクリーチャーの下にあるカードを２枚まで選び墓地に置いてもよい。このようにしてドラゴンを墓地に置いた場合、このクリーチャーをアンタップする。このようにしてエンジェル・コマンドを墓地に置いた場合は、このクリーチャーがこのターン中破壊される時、バトルゾーンにとどまる。':
    on({ when: 'onAttack', oncePerTurn: true, effects: [
      { type: 'discardUnder', count: 2, upTo: true },
      { type: 'conditional', condition: { type: 'chosenMatches', filter: { race: 'ドラゴン' } }, then: [{ type: 'selfAction', action: 'untap' }] },
      { type: 'conditional', condition: { type: 'chosenMatches', filter: { race: 'エンジェル・コマンド' } }, then: [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1, filter: { selfOnly: true } }, keywords: { stayOnDestroy: true } }] },
    ] }),
  // 電磁魔天イエス・ザナドゥ
  'このクリーチャーが出た時または攻撃する時、「S・トリガー」を持つ呪文を１枚、自分の墓地からコストを支払わずに唱えてもよい。そうしたら、唱えた後、墓地に置くかわりに表向きのままシールド化する。':
    on({ when: 'onSummon', effects: [zanadu] }, { when: 'onAttack', effects: [zanadu] }),
  // ボルシャック・大和・ドラゴン
  '《ボルメテウス・武者・ドラゴン》の能力によって、相手のパワー6000以下のクリーチャーを破壊する時、かわりに相手のパワー12000以下のクリーチャーを１体破壊する。':
    { statics: [{ type: 'raiseDestroyPower', name: 'ボルメテウス・武者・ドラゴン', from: 6000, to: 12000 }] },
  // 魔弾ロマノフ・ストライク
  '自分の《邪眼皇ロマノフI世》の能力を使って、この呪文を墓地から唱えたら、このターン、相手の他のクリーチャーすべてのパワーを－5000する。':
    cast({ type: 'conditional', condition: { type: 'castByName', name: '邪眼皇ロマノフ' }, then: [{ type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 'all', exceptChosen: true }, amount: -5000 }] }),
  // 魔光蟲ヴィルジニア卿
  'このクリーチャーが出た時、クリーチャーを１体、自分の墓地から手札に戻す。そのクリーチャーが進化クリーチャーで、このクリーチャーと同じ種族を１つでも持っていれば、出してもよい。':
    enter(
      { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: creature }, to: 'hand' },
      { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, ref: 'chosen', refPick: true, filter: { evolution: true, raceOfSource: true } }, to: 'battle' },
    ),
  // ガイアール・ゼロ
  'このクリーチャーが相手のシールドをブレイクする時、相手はかわりにそのシールドを見せる。そのシールドの中のカード１枚よりコストが小さいサイキック・クリーチャーを１体、自分の超次元ゾーンからバトルゾーンに出してもよい。その後、このクリーチャーはそのシールドをブレイクする。  （ゲーム開始時、サイキック・クリーチャーは山札には含めず、自身の超次元ゾーンに置き、バトルゾーン以外のゾーンに行った場合、そこに戻す）':
    { keywords: { peekShieldSummon: true } },
  // 超奇天烈 ギャブル
  'このクリーチャーがバトルゾーンに出た時、相手は自身の山札の上から５枚を表向きにする。その中から呪文を１枚選び、その後相手は残りを好きな順序で自身の山札の一番下に置く。選んだ呪文を自分がコストを支払わずに唱え、相手の墓地に置く。':
    enter(
      { type: 'lookAtTop', deckOf: 'opponent', count: 5, pickCount: 1, mustPick: true, pickFilter: { cardType: 'spell' }, pickTo: 'graveyard', restTo: 'deckBottom' },
      { type: 'ifChosen', then: [{ type: 'playFree', target: { owner: 'opponent', zone: 'graveyard', count: 'all', ref: 'chosen' }, as: 'spell' }] },
    ),
  // 「必勝」の頂 カイザー「刃鬼」
  'このクリーチャーが召喚されてバトルゾーンに出た時、相手のシールドを数え、その回数相手とガチンコ・ジャッジする。その後、こうして自分がガチンコ・ジャッジに勝った数、ハンターを自分の墓地、マナゾーン、または手札からバトルゾーンに出す。':
    on({ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [{ type: 'gachinkoRepeat', per: 'huntersOut', foeShieldTimes: true }] }),
  // ジョラゴン・ビッグ100
  'このクリーチャーがバトルゾーンに出た時、そのターン、自分のクリーチャー１体のパワーを２倍する。その後、相手のクリーチャーを１体選んでもよい。その２体をバトルさせる。相手のクリーチャーがそのバトルに負けたら、それと同じコストを持つ相手のクリーチャーをすべて、持ち主の山札の一番下に置く。':
    enter(
      { type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, filter: creature } },
      { type: 'powerMod', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' }, amount: 0, double: true },
      { type: 'fight', target: { owner: 'opponent', zone: 'battle', count: 1, filter: creature, upTo: true }, fighter: 'chosen' },
      { type: 'conditional', condition: { type: 'chosenLostBattle' }, then: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature', costInChosen: true } }, to: 'deckBottom' }] },
    ),
  // 地震（2行目は元の文と同じで、officialRestE の定義に含まれる）
  '自分のマナゾーンにあるカードを好きな枚数タップする。': cast({ type: 'tapManaQuake' }),
  'こうしてタップした枚数４枚につき、各プレイヤーは自身のシールドを１つブレイクする。': MERGED,
  // ジョリー・ザ・ジョニー
  '自分の、ジョーカーズとマナゾーンにあるジョーカーズ・カードが合計５つ以上なら、このクリーチャーはブロックされず、攻撃の後、相手のシールドとクリーチャーがなければ、自分はゲームに勝つ。': {
    abilities: [{ when: 'onAttackEnd', condition: { type: 'and', conditions: [jokers, { type: 'compare', left: { who: 'opponent', zone: 'shield' }, op: '<=', right: 0 }, { type: 'compare', left: { who: 'opponent', zone: 'battle', filter: creature }, op: '<=', right: 0 }] }, effects: [{ type: 'winGame' }] }],
    statics: [{ type: 'grantKeyword', keywords: { unblockable: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: jokers }],
  },
  // ジョー！ジョー！友ジョー！
  '自分の山札の上から５枚を見る。その中から、コスト９以下のクリーチャーを各文明１体ずつ出してもよい。残りを手札に加える。次の自分のターンのはじめまで、こうして出したクリーチャーに「スピードアタッカー」「スレイヤー」「ブロッカー」を与える。':
    cast(
      { type: 'revealTopUse', count: 5, perCiv: true, filter: { cardType: 'creature', maxCost: 9 }, restTo: 'hand' },
      { type: 'grantKeyword', target: chosen('battle'), keywords: { speedAttacker: true, slayer: true, blocker: true }, untilNextTurn: true },
    ),
};

let table: Map<string, LineDef> | undefined;
export function manualI(key: string): LineDef | undefined {
  table ??= new Map(Object.entries(RAW).map(([k, v]) => [lineDefKey(k), v]));
  return table.get(key);
}
