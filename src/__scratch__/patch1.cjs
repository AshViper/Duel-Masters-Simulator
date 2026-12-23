const fs = require('fs');
function patch(file, pairs) {
  let s = fs.readFileSync(file, 'utf8');
  const crlf = s.includes('\r\n');
  s = s.replace(/\r\n/g, '\n');
  for (const [a, b] of pairs) {
    const n = s.split(a).length - 1;
    if (n !== 1) throw new Error(`${file}: ${n} matches for ${a.slice(0, 80)}`);
    s = s.replace(a, () => b);
  }
  fs.writeFileSync(file, crlf ? s.replace(/\n/g, '\r\n') : s);
}
const T = 'src/core/cards/types.ts';
patch(T, [
  ['  copyShield?: boolean;\n}', '  copyShield?: boolean;\n  /** シールド：下に重ねたカードも含めて、表向きのカードがない */\n  noFaceUpShield?: boolean;\n  /** 名前が互いに異なるように選ぶ */\n  distinctNames?: boolean;\n}'],
  ["zone: 'battle' | 'mana' | 'shield' | 'graveyard' | 'hand' | 'deck' | 'under' | 'seal';", "zone: 'battle' | 'mana' | 'shield' | 'graveyard' | 'hand' | 'deck' | 'under' | 'seal' | 'hyperspatial' | 'drawn';"],
  ["  | { type: 'selfUntappedAtStart' }\n", "  | { type: 'selfUntappedAtStart' }\n  /** このクリーチャーがハイパーモード */\n  | { type: 'selfHyper' }\n  /** このタマシード・クリーチャーに封印が付いている */\n  | { type: 'selfSealed' }\n  /** このターン、そのプレイヤーがマナゾーンにカードを min 枚以上置いた */\n  | { type: 'manaPutThisTurn'; min: number }\n"],
  ["  'onMilled',\n] as const;", "  'onMilled',\n  /** このクリーチャーがアンタップした時 */\n  'onUntap',\n  /** このクリーチャーがブロックされた時 */\n  'onBlocked',\n  /** このカードの封印がすべて外れた時 */\n  'onSealsCleared',\n] as const;"],
  ['  movedTo?: ZoneName;\n  /** onOtherSummon：召喚以外', '  movedTo?: ZoneName;\n  /** onSelfMoved：表向きのシールドとして置かれた（movedTo）／表向きのまま離れた（movedFrom）時だけ */\n  faceUp?: boolean;\n  /** onOtherSummon / onOtherSummon の自分自身：「D・D・D」などの別の使い方で出た時だけ */\n  viaAlt?: string;\n  /** onOtherSummon：出る前にいたゾーン */\n  enteredFromZone?: ZoneName;\n  /** onOtherSummon：召喚した時だけ */\n  summonedOnly?: boolean;\n  /** onOtherSummon / onSummon */\n  movedFromSeal?: boolean;\n  /** onOtherSummon：「その能力を持つ」 */\n  firstEachTurn?: boolean;\n  /** onOtherSummon：召喚以外', ],
  ['  | { type: \'freeCross\'; filter?: CardFilter }\n) & {', `  | { type: 'freeCross'; filter?: CardFilter }
  /** 相手がクリーチャーを選ぶ時、かわりに自分が選ぶ（《ジ・オリジナル》） */
  | { type: 'chooseForOpponent' }
  /** そのプレイヤーのエレメントは、実行（召喚・唱える）以外の方法で出ない */
  | { type: 'entryOnlyPlayed'; who: 'self' | 'opponent' | 'both' }
  /** 自分のマナゾーンにあるカードのマナの数字を amount にする */
  | { type: 'manaNumber'; amount: number }
  /** 相手のターン中、相手がそのターン2枚目以降にマナゾーンに置くカードは、かわりに山札の下に置く */
  | { type: 'secondManaToDeckBottom' }
  /** 自分の墓地にカードが置かれる時、かわりに超次元ゾーンに置く */
  | { type: 'graveToHyperspatial' }
  /** 各ターン、相手のクリーチャーがはじめて攻撃する時、可能ならクリーチャーを攻撃する */
  | { type: 'firstAttackCreature' }
  /** 自分の山札の上から1枚目をいつでも見てもよい */
  | { type: 'peekTop' }
) & {`],
  ["  | { type: 'summonFromZone'; zone: 'graveyard' | 'mana' | 'deck'; filter?: CardFilter; oncePerTurn?: boolean;", "  | { type: 'summonFromZone'; zone: 'graveyard' | 'mana' | 'deck'; free?: boolean; filter?: CardFilter; oncePerTurn?: boolean;"],
  ["  | { type: 'protectFromWeaker' }", "  /** below: このパワー未満（省略時は発生源のパワー） */\n  | { type: 'protectFromWeaker'; below?: number }"],
  ["event: 'destroyed' | 'leaveBattle'", "event: 'destroyed' | 'leaveBattle'"],
  ["'shieldToGrave' | 'millCheck';", "'shieldToGrave' | 'millCheck' | 'selfToMana';"],
  ['  discardToBattle?: \'always\' | \'may\';', "  /** このクリーチャーの攻撃先は変更されない */\n  fixedTarget?: boolean;\n  discardToBattle?: 'always' | 'may';"],
  ["  | { type: 'deckTopTo'; count: number; to: 'graveyard' | 'mana' | 'shield' | 'hand' | 'under' | 'shieldTop';", "  | { type: 'deckTopTo'; count: number; to: 'graveyard' | 'mana' | 'shield' | 'hand' | 'under' | 'shieldTop' | 'hyperspatial';"],
  ["  | { type: 'breakShields'; count: number; self?: boolean }", "  | { type: 'breakShields'; count: number; self?: boolean; /** 発生源のシールド以外 */ excludeSource?: boolean; /** どのシールドかは持ち主が選ぶ */ ownerPicks?: boolean }"],
  ["  | { type: 'fight'; target: TargetSpec; fighter?: 'chosen' }", "  | { type: 'fight'; target: TargetSpec; fighter?: 'chosen' | 'event'; iid?: string }"],
  ["  | { type: 'chooseNumber' }", "  | { type: 'chooseNumber'; min?: number }"],
  ["  | { type: 'powerMod'; target: TargetSpec | 'self'; amount: number; untilNextTurn?: boolean; untilLeave?: boolean; perCount?: Quantity }", "  /** perChosen: 直前に選んだ（動かした）カードのうち、これに合う枚数を amount に掛ける。double: 今のパワーの分だけ足す（2倍） */\n  | { type: 'powerMod'; target: TargetSpec | 'self'; amount: number; untilNextTurn?: boolean; untilLeave?: boolean; perCount?: Quantity; perChosen?: CardFilter; double?: boolean }"],
  ["  | { type: 'manual'; text: string };", "  /** 自分（または対象）のクリーチャーのハイパーモードを解放する */\n  | { type: 'unlockHyper'; target: TargetSpec }\n  /** このターン、選んだクリーチャーが破壊された時、自分はカードを draw 枚引く */\n  | { type: 'drawWhenDestroyed'; target: TargetSpec; draw: number }\n  /** 次の自分のターンのはじめまで、直前に選んだクリーチャーよりパワーが小さいクリーチャーに攻撃されない */\n  | { type: 'protectBelowChosen' }\n  /** 選んだカードの持ち主が、options の1つを選んで行う */\n  | { type: 'ownerChoose'; options: { label: string; effects: EffectDef[] }[]; iid?: string }\n  | { type: 'manual'; text: string };"],
]);
