// 手動が残っていた公式カードの文（残り組A）。BUILT_IN_LINE_DEFS に混ぜる
import type { LineDef, LineDefs } from './lineDefs';
import type { EffectDef, TriggeredAbility } from './types';

const on = (...abilities: TriggeredAbility[]): LineDef => ({ abilities });
const enter = (effects: EffectDef[], o: Partial<TriggeredAbility> = {}) => on({ when: 'onSummon', effects, ...o });
const cast = (...effects: EffectDef[]) => on({ when: 'onCast', effects });
/** 「相手の◯が自分のより多ければ」 */
const foeHasMore = (zone: 'hand' | 'mana', then: EffectDef[]): EffectDef => ({ type: 'conditional', condition: { type: 'compare', left: { who: 'opponent', zone }, op: '>', right: { who: 'self', zone } }, then });
const zaratustra: EffectDef[] = [
  foeHasMore('hand', [{ type: 'draw', count: 1 }]),
  foeHasMore('mana', [{ type: 'move', target: { owner: 'self', zone: 'deck', count: 1 }, to: 'mana', faceDown: true }]),
];
const magnet = (who: 'self' | 'opponent'): TriggeredAbility => ({
  when: 'onManaPut',
  who,
  notFromHand: true,
  effects: [{ type: 'move', target: { owner: who, zone: 'mana', count: 1, ...(who === 'opponent' ? { chooser: 'opponent' as const } : {}) }, to: 'graveyard' }],
});

export const REST_ZA: LineDefs = {
  '自分の山札の上から３枚を見る。そのうちの１枚をマナゾーンに置き、１枚を手札に加え、残りの１枚を墓地に置く。こうして墓地に置いたカード以下のコストを持つ相手のクリーチャーを１体選び、破壊する。': cast(
    { type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickTo: 'mana', more: [{ pickCount: 1, pickTo: 'graveyard', mustPick: true }], restTo: 'hand' },
    { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' }, maxCostOfChosen: true } },
  ),
  'このターン、自分のエレメントは、呪文によって選ばれない。': cast({ type: 'turnStatic', static: { type: 'grantKeyword', appliesTo: { owner: 'self', filter: {} }, keywords: { untargetableBySpellCost: 999 } } }),
  'このカードを山札に加え、シャッフルする。': { keywords: { spellToDeck: 'shuffle' } },
  'このクリーチャーが出た時、このターン、誰もゲームに負けない。': enter([{ type: 'turnStatic', static: { type: 'cannotLose', who: 'both' } }]),
  '次の自分のターンのはじめまで、相手のクリーチャーが攻撃する時、そのクリーチャーは可能なら自分の、名前に《モモキング》とあるクリーチャーを攻撃する。': cast({
    type: 'turnStatic',
    untilNextTurn: true,
    static: { type: 'grantKeyword', appliesTo: { owner: 'self', filter: { cardType: 'creature', nameIncludes: 'モモキング' } }, keywords: { attackLure: true } },
  }),
  'このクリーチャーが出た時、または自分のターンのはじめに、相手の手札が自分のより多ければ、カードを１枚引く。その相手のマナゾーンにあるカードが自分のより多ければ、自分の山札の上から１枚目を、裏向きのままマナゾーンに置く。': on(
    { when: 'onSummon', effects: zaratustra },
    { when: 'onTurnStart', effects: zaratustra },
  ),
  'スーパー・シールド・プラス-このクリーチャーをバトルゾーンに出した時、自分の山札を上から１枚ずつ裏向きのまま、自分のすべてのシールドの下に置いてもよい。(こうして重ねたカードの束を１枚のシールドとみなす)': enter([{ type: 'shieldPlus', count: 1, each: true }], { optional: true }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から、同じ名前のカードが２枚出るまで表向きにする。その２枚を自分の手札に加え、その後山札をシャッフルする。': enter([{ type: 'revealUntilPair' }]),
  '相手のターンのはじめに、相手のクリーチャーを１体選んでもよい。このターン、そのクリーチャーは、可能であれば自分の進化クリーチャーを攻撃する。': on({
    when: 'onTurnStart',
    who: 'opponent',
    effects: [
      { type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true, filter: { cardType: 'creature' } } },
      { type: 'grantKeyword', target: { ref: 'chosen', owner: 'opponent', zone: 'battle', count: 'all' }, keywords: { mustAttack: true, attackPreferred: { evolution: true } } },
    ],
  }),
  'このカードは、コストを支払わずに進化クリーチャーまたはリンクしているゴッドにクロスしてもよい。': { statics: [{ type: 'freeCross', filter: { anyOf: [{ evolution: true }, { godLinked: true }] } }] },
  'このクリーチャーをバトルゾーンに出した時、自分の手札を１枚、自分の山札の上から２枚目に置く。': enter([{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'deckTop', deckPos: 2 }]),
  'クリーチャーを１体、自分の墓地から手札に戻す。このようにして戻したカードが光または自然のクリーチャーであれば、カードを１枚引いてもよい。': cast(
    { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { cardType: 'creature' } }, to: 'hand' },
    { type: 'conditional', condition: { type: 'chosenMatches', filter: { civilizations: ['light', 'nature'] } }, then: [{ type: 'draw', count: 1, upTo: true }] },
  ),
  'アタック・チャンス-エグザイル・クリーチャー（自分のエグザイル・クリーチャーが攻撃する時、この呪文をコストを支払わずに唱えてもよい）': { handTriggers: [{ when: 'ownAttack', filter: { typeLabelIncludes: 'エグザイル', cardType: 'creature' } }] },
  'マナ武装 ５：自分のマナゾーンに光のカードが５枚以上あれば、選んだクリーチャーはすべて、次の相手のターンのはじめにアンタップしない。': cast({
    type: 'conditional',
    condition: { type: 'compare', left: { who: 'self', zone: 'mana', filter: { civilization: 'light' } }, op: '>=', right: 5 },
    then: [{ type: 'skipNextUntap', target: { ref: 'chosen', owner: 'opponent', zone: 'battle', count: 'all' } }],
  }),
  'このクリーチャーをバトルゾーンに出した時、各プレイヤーはバトルゾーンにあるアンノウン以外のクリーチャーをすべて自身の山札に加えてシャッフルし、こうして山札に加えたクリーチャー１体につき１枚カードを引く。': enter([{ type: 'shuffleInAndDraw', exceptRace: 'アンノウン' }]),
  '自分のターンの終わりに、そのターン、シールドが２つ以上手札に加えられていたら、このクリーチャーを自分の手札からバトルゾーンに出してもよい。': {
    handTriggers: [{ when: 'ownTurnEnd', condition: { type: 'shieldLeftThisTurn', who: 'self', min: 2 } }],
  },
  'カードが、その持ち主の手札以外のゾーンからマナゾーンに置かれた時、そのプレイヤーはカードを１枚、自身のマナゾーンから墓地に置く。': on(magnet('self'), magnet('opponent')),
  '自分の他のクリーチャーが破壊された時、このクリーチャーの下に置く。その後、このクリーチャーの下にあるカード１枚につき、カードを１枚引いてもよい。': on({
    when: 'onOtherDestroyed',
    effects: [
      { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, ref: 'event', anyZone: true }, to: 'under' },
      { type: 'repeat', per: { who: 'self', zone: 'under' }, unit: 1, effects: [{ type: 'draw', count: 1, upTo: true }] },
    ],
  }),
  'このクリーチャーが攻撃する時、カードを１枚引き、その後、カードを１枚、自分のマナゾーンまたは墓地から手札に戻す。その後、自分の手札を１枚、相手に見ないで選ばせる。自分はそれをコストを支払わずに使ってもよい。': on({
    when: 'onAttack',
    effects: [
      { type: 'draw', count: 1 },
      { type: 'chooseOne', options: [
        { label: 'マナゾーンから戻す', effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', count: 1 }, to: 'hand' }] },
        { label: '墓地から戻す', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1 }, to: 'hand' }] },
      ] },
      { type: 'foePicksMyHand', count: 1 },
      { type: 'optional', effects: [{ type: 'playFree', target: { ref: 'chosen', owner: 'self', zone: 'hand', count: 'all' } }] },
    ],
  }),
};
