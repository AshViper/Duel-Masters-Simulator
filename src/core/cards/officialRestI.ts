// 手動が残っていた公式カードの文（残り分I）。BUILT_IN_LINE_DEFS に混ぜる（キーは lineDefKey で正規化される）
import type { LineDef, LineDefs } from './lineDefs';
import type { EffectDef, StaticAbility, TriggeredAbility } from './types';

const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (...effects: EffectDef[]): LineDef => on({ when: 'onSummon', effects });

export const REST_I: LineDefs = {
  // 超越男。U・ソウルはソウル（特性）で、それだけでは何もしない
  '[U Souls]': {},
  'ロスト・プリズム': enter({ type: 'optional', effects: [{ type: 'revealTopMulticolor' }] }),
  // 鬼姫ローリエ
  'このクリーチャーが出た時、自分のシールドが１つもなければ、自分の山札を見る。その中から {Victory Icon}（ビクトリー）を持つクリーチャーを１体選び、相手に見せてもよい。それがこのクリーチャーから進化できるクリーチャーであれば、このクリーチャーの上に置く。そうでなければ、自分の手札に加える。その後、山札をシャッフルする。':
    enter({ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '<=', right: 0 }, then: [{ type: 'searchEvolveOntoSource', filter: { victoryIcon: true } }] }),
  // 偽りの名 リベルラ
  '各ターン、はじめて相手が使ったカードの効果で、相手はこのクリーチャーを選べない。': { keywords: { untargetableByFirstUsed: true } },
  // グラディアン・バレット・ドラゴン
  '各ターンに一度、コスト３以下のクリーチャーを１体以上自分の手札から捨てる時、それらを墓地に置くかわりにすべて出してもよい。このターン、それらに「スピードアタッカー」を与える。': statics({ type: 'discardToBattle', maxCost: 3 }),
  // 勝熱夢双 モモキング
  '各ターンに一度、自分のクリーチャーの攻撃の終わりに、そのクリーチャーがその攻撃中にシールドをブレイクしていれば、クリーチャーを１体、自分の手札から召喚してもよい。（コストは支払う）': on({ when: 'onAllyAttackBrokeEnd', effects: [{ type: 'paidSummon', oncePerTurn: true }] }),
  // ボルシャック・大和・ドラゴン「開眼」
  '自分の、名前に《武者》とあるカードの効果によって相手のクリーチャーが破壊された時、相手のパワー12000以下のクリーチャーを１体選び、破壊する。': on({ when: 'onFoeDestroyedByMyCard', filter: { nameIncludes: '武者' }, effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { maxPower: 12000 } } }] }),
  // 四番鯨 リビングハザード ParSum.
  '自分のターン中、自分の山札の上から１枚目のジャイアント・クリーチャーを召喚または革命チェンジしてもよい。（このようにして革命チェンジでバトルゾーンから入れ替えられたクリーチャーは山札の上に置く）': statics({ type: 'summonFromZone', zone: 'deck', revolution: true, filter: { race: 'ジャイアント' } }),
  // 新世界王の創造／破壊：唱え方は officialConvert が足す
  '自分の手札またはマナゾーンに２種のキング・セル《新世界王の創造》《新世界王の破壊》が揃っていれば、コストを支払ってこの呪文《新世界秩序》を唱えてもよい。': {},
  // 戦闘の天才 ムロク
  '自分の超次元ゾーンから、カードを使ってもよい。（コストは支払う。こうしてウエポンを出したら、このクリーチャーに装備する）': statics({ type: 'summonFromZone', zone: 'hyperspatial', anyCard: true, equipSource: true }),
  '自分の超次元ゾーンから、カードを実行してもよい。こうしてウエポンを出したら、このクリーチャーに装備する。（コストは支払う）': statics({ type: 'summonFromZone', zone: 'hyperspatial', anyCard: true, equipSource: true }),
  // 26RP4 境界主クゥオーン・ゲルド／久遠の本質の月面
  'このクリーチャーが攻撃する時、相手は、自身のエレメントを１つと、手札とマナゾーンにある自身のカードを１枚ずつ選び、それらを好きな順序で山札の下に置く。': {
    abilities: [{
      when: 'onAttack',
      // shortcut: 山札の下に置く順はエレメント→手札→マナで固定。順番を選ばせる必要が出たら選択を足す
      effects: [
        { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, element: true, chooser: 'owner' }, to: 'deckBottom' },
        { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'deckBottom' },
        { type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1, chooser: 'owner' }, to: 'deckBottom' },
      ],
    }],
  },
  'このフィールドが出た時、自分の手札を２枚まで捨て、その後、こうして捨てたセル１つにつき、カードを１枚引く。': {
    abilities: [{
      when: 'onSummon',
      effects: [
        { type: 'move', target: { owner: 'self', zone: 'hand', count: 2, upTo: true }, to: 'graveyard' },
        { type: 'repeat', per: 'chosen', chosenFilter: { typeLabelIncludes: 'セル' }, unit: 1, effects: [{ type: 'draw', count: 1 }] },
      ],
    }],
  },
  // 伝説の龍魂群 英皇帝ワールド
  '龍解：これを装備したクリーチャーがバトルする時、このドラグハートをクリーチャー側に裏返す。裏返したクリーチャーは、装備していたクリーチャーから進化する。': { keywords: { battleAwaken: true } },
};
