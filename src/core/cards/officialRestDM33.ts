import { statics, on, enter, cast, count, creature, foe, mine, mv, may, when, own, SELF, others, topToShield } from './officialRestX';
import type { LineDef, LineDefs } from './lineDefs';
import type { CardFilter, Condition, EffectDef, Keywords, StaticAbility } from './types';

/** DM-33〜39 の1文ごとの定義 */
const grant = (keywords: Keywords, appliesTo: Extract<StaticAbility, { type: 'grantKeyword' }>['appliesTo'], condition?: Condition): StaticAbility => ({ type: 'grantKeyword', keywords, appliesTo, ...(condition ? { condition } : {}) });
const repl = (...r: NonNullable<LineDef['replacements']>): LineDef => ({ replacements: r });
/** ボルザード：メテオバーンで3つから1つ（4つ目の▶はキーワードのW・ブレイカー） */
const bolzard: LineDef = { keywords: { breaker: 2 }, abilities: [{ when: 'onAttack', optional: true, condition: { type: 'underCount', min: 1 }, effects: [{ type: 'discardUnder', count: 1 }, { type: 'ifChosen', then: [{ type: 'chooseOne', options: [
  { label: '相手のマナを墓地に置かせる', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'mana', count: 1, chooser: 'opponent' }, to: 'graveyard' }] },
  { label: '相手のクロスギアを墓地に置く', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, allCards: true, filter: { typeLabelIncludes: 'クロスギア' } }, to: 'graveyard' }] },
  { label: '相手の城を墓地に置く', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 1, filter: { typeLabelIncludes: '城', faceUp: true } }, to: 'graveyard' }] },
] }] }] }] };
/** 進化クリーチャーまたはリンクしているゴッドが自分にある */
const evoOrGod: Condition = { type: 'or', conditions: [count({ zone: 'battle', filter: { evolution: true } }, '>=', 1), count({ zone: 'battle', filter: { godLinked: true } }, '>=', 1)] };
const whenSelfEvoGod = (keywords: Keywords): LineDef => statics(grant(keywords, SELF, evoOrGod));
/** 自分のクリーチャー1体を選び、その中のカード1枚につき行う */
const perCardOfChosen = (effect: EffectDef): EffectDef[] => [{ type: 'choose', target: own(1) }, { type: 'repeat', per: 'chosenStack', unit: 1, effects: [effect] }];
/** 自分の他のクリーチャーが破壊された時、または自分の進化クリーチャーの下のカードが墓地に置かれた時 */
const onDestroyOrUnder = (effect: EffectDef): LineDef => on({ when: 'onOtherDestroyed', who: 'self', effects: [effect] }, { when: 'onOwnUnderLeft', movedTo: 'graveyard', filter: { evolution: true }, effects: [effect] });
/** 山札の上1枚：filter に合えば出してもよく、合わなければ rest へ（出さなかった合うカードは上のまま） */
const putTopIf = (filter: CardFilter, rest: 'deckBottom' | 'graveyard'): EffectDef[] => [
  { type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickFilter: { not: filter }, pickTo: rest, restTo: 'top' },
  { type: 'ifChosen', then: [], else: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: filter, pickTo: 'battle', restTo: 'top' }] },
];
const godTop: EffectDef[] = putTopIf({ ...creature, race: 'ゴッド' }, 'deckBottom');
const gLink = (kind: Keywords['gLink'], ...gLinkNames: string[]): LineDef => ({ keywords: { gLink: kind, gLinkNames } });
export const REST_DM33: LineDefs = {
  // ── DM-33 ──
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある光以外のクリーチャーをすべて、新しいシールドとして、持ち主のシールドゾーンに裏向きにして置く。': enter(mv({ owner: 'any', zone: 'battle', count: 'all', filter: { ...creature, not: { civilization: 'light' } } }, 'shield')),
  '究極進化-自分の進化アーマード・ドラゴンまたは進化ファイアー・バードの１体の上に置く。': { evolveSpec: { zones: ['battle'], count: 1, filter: { ...creature, evolution: true, races: ['アーマード・ドラゴン', 'ファイアー・バード'] } } },
  '自分のクリーチャーがブロックした時、そのクリーチャーは相手のシールドを１枚ブレイクする。': on({ when: 'onBlock', effects: [{ type: 'breakShields', count: 1 }] }, { when: 'onOtherBlock', who: 'self', effects: [{ type: 'breakShields', count: 1, eventBreaker: true }] }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札の上から３枚を見る。そのうちの１枚を裏向きのまま、新しいシールドとしてシールドゾーンに加え、１枚をマナゾーンに置き、残りの１枚を手札に加える。': enter({ type: 'lookAtTop', count: 3, pickCount: 1, mustPick: true, pickTo: 'shield', more: [{ pickCount: 1, pickTo: 'mana', mustPick: true }], restTo: 'hand' }),
  '自分の「ブロッカー」を持つクリーチャーの、攻撃できない効果は無効になる。': statics({ type: 'ignoreAttackLocks', appliesTo: { owner: 'self', filter: { ...creature, hasKeyword: 'blocker' } } }),
  '自分の手札に加えられる、名前に《白騎士》とあるシールドカードはすべて「S・トリガー」を得る。': statics({ type: 'shieldTriggerGrant', filter: { nameIncludes: '白騎士' }, allSides: true }),
  '相手がバトルゾーンにある自分のクリーチャーを選ぶ時、パワー6000以上のクリーチャーを選ぶことはできない。(ただし、そのクリーチャーを攻撃またはブロックしてもよい)': statics(grant({ untargetable: true }, { owner: 'self', filter: { ...creature, minPower: 6000 } })),
  '進化-自分の「サイバー」と種族にあるクリーチャーまたはオリジン１体の上に置く。': { evolveSpec: { zones: ['battle'], count: 1, filter: { ...creature, races: ['サイバー', 'オリジン'] } } },
  '自分の他のクリーチャーを１体破壊する。そうした場合、自分の山札の上から、クリーチャーが出るまでカードを表向きにする。そのクリーチャーをバトルゾーンに出してもよい。その後、表向きにしたそれ以外のカードをすべて山札に戻し、シャッフルする。': on({ when: 'onCast', effects: [{ type: 'destroy', target: own(1, others) }, { type: 'ifChosen', then: [{ type: 'revealUntil', filter: creature, count: 1, to: 'battle', restTo: 'shuffle', mayPut: true }] }] }),
  '相手の手札を見て、その中から１枚選ぶ。相手はそのカードを捨ててもよい。もしそのカードを捨てない場合、残りの手札をすべて捨てさせる。': cast({ type: 'choose', target: { owner: 'opponent', zone: 'hand', count: 1 }, reveal: true }, { type: 'opponentMay', effects: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 'all', ref: 'chosen' }, to: 'graveyard' }], otherwise: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 'all', exceptChosen: true }, to: 'graveyard' }] }),
  'G・リンク《神王マクベス》の右横、《神王リア》の上側(バトルゾーンに自分の指定ゴッドがあれば、このカードをリンクしてもよい。リンクしたゴッドは、各ゴッドの特性〔パワーや能力〕を持つ１体のクリーチャーとなる。バトルゾーンを離れる時は、どちらか１枚を選ぶ)': gLink('topRight', '神王マクベス', '神王リア'),
  'このクリーチャーは、光のクリーチャーから攻撃またはブロックされない。': { keywords: { notAttackedBy: { civilization: 'light' }, unblockableBy: { civilization: 'light' } } },
  '自分のドラゴンまたはファイアー・バードが破壊される時、かわりにそのクリーチャーを山札に戻してシャッフルしてもよい。': repl({ event: 'destroyed', subject: 'anyOwn', filter: { races: ['ドラゴン', 'ファイアー・バード'] }, instead: 'toDeckShuffle', optional: true }),
  '自分のターンの終わりに、相手のマナゾーンのカードが自分より多ければ、自分の山札の上から２枚をマナゾーンに置く。': on({ when: 'onTurnEnd', who: 'self', condition: { type: 'compare', left: { who: 'opponent', zone: 'mana' }, op: '>', right: { who: 'self', zone: 'mana' } }, effects: [{ type: 'deckTopTo', count: 2, to: 'mana' }] }),
  'バトルゾーンにある自分の、進化ではないクリーチャーを１体、マナゾーンに置く。そうした場合、自分のマナゾーンにあるカードの枚数と同じかそれ以下のコストを持つ進化クリーチャーを１体選び、バトルゾーンに出す。': cast(mv(own(1, { ...creature, nonEvolution: true }), 'mana'), { type: 'ifChosen', then: [mv(mine('mana', 1, { ...creature, evolution: true, maxCostCount: { who: 'self', zone: 'mana' } }), 'battle')] }),
  'このクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにする。そのカードの名前に《白騎士》とあれば、そのカードを裏向きにし、新しいシールドとして自分のシールドゾーンに加えてもよい。': on({ when: 'onAttack', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: { nameIncludes: '白騎士' }, pickTo: 'shield', restTo: 'top' }] }),
  'このクリーチャーが破壊された時、自分の山札の上から４枚を表向きにする。その中から、「墓地進化」を持つクリーチャーを１体、自分の手札に加える。その後、残りのカードを好きな順序で自分の山札の一番下に戻す。': on({ when: 'onDestroyed', effects: [{ type: 'lookAtTop', count: 4, pickCount: 1, mustPick: true, pickFilter: { ...creature, textIncludes: '墓地進化' }, pickTo: 'hand', restTo: 'deckBottom', ordered: true }] }),
  '自分の山札の上から１枚目を表向きにする。そのカードがファイアー・バードでなければ、墓地に置く。そのカードがファイアー・バードであれば、バトルゾーンに出してもよい。': cast(...putTopIf({ ...creature, race: 'ファイアー・バード' }, 'graveyard')),
  'G・リンク《神王オセロー》の右横、《神王タイタス》の下側(バトルゾーンに自分の指定ゴッドがあれば、このカードをリンクしてもよい。リンクしたゴッドは、各ゴッドの特性〔パワーや能力〕を持つ１体のクリーチャーとなる。バトルゾーンを離れる時は、どちらか１枚を選ぶ)': gLink('bottomRight', '神王オセロー', '神王タイタス'),
  'このクリーチャーは、闇のクリーチャーから攻撃またはブロックされない。': { keywords: { notAttackedBy: { civilization: 'darkness' }, unblockableBy: { civilization: 'darkness' } } },
  '自分の手札を１枚裏向きにし、新しいシールドとしてシールドゾーンに加える。': cast(mv(mine('hand', 1), 'shield')),
  '自分の進化クリーチャーが破壊される時、かわりにこのクリーチャーを自分のマナゾーンに置く。': repl({ event: 'destroyed', subject: 'otherOwn', filter: { ...creature, evolution: true }, instead: 'selfToMana' }),
  '自分の手札を１枚、裏向きにして、新しいシールドとしてシールドゾーンに加えてもよい。そうした場合、自分のシールドを１枚、手札に加える。ただし、そのシールドの「S・トリガー」能力は使えない。': cast(mv(mine('hand', 1, undefined, { upTo: true }), 'shield'), { type: 'ifChosen', then: [mv(mine('shield', 1), 'hand')] }),
  '相手の手札を見て、その中から１枚選ぶ。そのカードを裏向きにし、新しいシールドとして持ち主のシールドゾーンに加えてもよい。そうした場合、相手のシールドを１枚選び、相手はそれを自身の手札に加える。ただし、そのシールドの「S・トリガー」能力は使えない。': cast({ type: 'lookAtHand' }, mv({ owner: 'opponent', zone: 'hand', count: 1, upTo: true }, 'shield'), { type: 'ifChosen', then: [mv({ owner: 'opponent', zone: 'shield', count: 1 }, 'hand')] }),
  // ── DM-34 ──
  '進化 - 自分の「サイバー」と種族にあるクリーチャー１体の上に置く。': { evolveSpec: { zones: ['battle'], count: 1, filter: { ...creature, race: 'サイバー' } } },
  '進化 - 自分の「サイバー」と種族にあるクリーチャーまたはオリジン１体の上に置く。': { evolveSpec: { zones: ['battle'], count: 1, filter: { ...creature, races: ['サイバー', 'オリジン'] } } },
  '超無限進化 - 「ブロッカー」を持つ自分のクリーチャー１体以上の上に置く。': { evolveSpec: { zones: ['battle'], count: 1, atLeast: true, filter: { ...creature, hasKeyword: 'blocker' } } },
  '超無限進化-自分のオリジンまたはドラゴンのいずれか１体以上を重ねた上に置く。': { evolveSpec: { zones: ['battle'], count: 1, atLeast: true, filter: { ...creature, races: ['オリジン', 'ドラゴン'] } } },
  'このクリーチャーをバトルゾーンに出した時、自分の「サイバー」と種族にある進化ではないクリーチャーを好きな数、バトルゾーンから手札に戻してもよい。その後、このようにして戻したクリーチャー１体につき、自分の「サイバー」と種族にある進化ではないクリーチャーを１体、手札からバトルゾーンに出してもよい。': enter(mv(own('all', { ...creature, race: 'サイバー', nonEvolution: true }), 'hand'), { type: 'repeat', per: 'chosen', unit: 1, effects: [mv(mine('hand', 1, { ...creature, race: 'サイバー', nonEvolution: true }, { upTo: true }), 'battle')] }),
  'メテオバーン - このクリーチャーがバトルゾーンを離れる時、かわりに、このクリーチャーの下にあるカードを１枚選び墓地に置いてもよい。そうした場合、このクリーチャーはバトルゾーンにとどまる。': repl({ event: 'leaveBattle', subject: 'self', instead: 'stay', optional: true, condition: { type: 'underCount', min: 1 }, then: [{ type: 'discardUnder', count: 1 }] }),
  '自分の他のクリーチャーが破壊される時、そのクリーチャーを墓地に置くかわりにこのクリーチャーの下に置いてもよい。': repl({ event: 'destroyed', subject: 'otherOwn', instead: 'underSource', optional: true }),
  '自分の他のクリーチャーが破壊された時、または自分の進化クリーチャーの下にあるカードが墓地に置かれた時、バトルゾーンにある相手のクリーチャーを１体選ぶ。そのターン、そのクリーチャーのパワーは - 1000される。(パワー０以下のクリーチャーは破壊される)': onDestroyOrUnder({ type: 'powerMod', target: foe(1), amount: -1000 }),
  '自分の他のクリーチャーが破壊された時、または自分の進化クリーチャーの下にあるカードが墓地に置かれた時、自分の山札の上から１枚目を見る。そのカードが呪文であれば、相手に見せてから自分の手札に加えてもよい。': onDestroyOrUnder({ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: { cardType: 'spell' }, pickTo: 'hand', restTo: 'top' }),
  '自分の他のクリーチャーが破壊された時、または自分の進化クリーチャーの下にあるカードが墓地に置かれた時、好きな数字をひとつ選んでもよい。そうした場合、自分の山札の上から１枚目を表向きにする。そのカードのコストが選んだ数字と同じであれば、相手のパワー5000以下のクリーチャーを１体破壊する。': onDestroyOrUnder(may({ type: 'chooseNumber' }, { type: 'lookAtTop', count: 1, pickCount: 1, mustPick: true, pickFilter: { costIsChosenNumber: true }, pickTo: 'none', restTo: 'top' }, { type: 'ifChosen', then: [{ type: 'destroy', target: foe(1, { maxPower: 5000 }) }] })),
  'G・リンク《神王リア》の左横、《神王マクベス》の下側(バトルゾーンに自分の指定ゴッドがあれば、このカードをリンクしてもよい。リンクしたゴッドは、各ゴッドの特性〔パワーや能力〕を持つ１体のクリーチャーとなる。バトルゾーンを離れる時は、どちらか１枚を選ぶ)': gLink('bottomLeft', '神王リア', '神王マクベス'),
  'G・リンク《神王タイタス》の左横、《神王オセロー》の上側(バトルゾーンに自分の指定ゴッドがあれば、このカードをリンクしてもよい。リンクしたゴッドは、各ゴッドの特性〔パワーや能力〕を持つ１体のクリーチャーとなる。バトルゾーンを離れる時は、どちらか１枚を選ぶ)': gLink('topLeft', '神王タイタス', '神王オセロー'),
  'このクリーチャーがゴッドとリンクした時、そのターン中、このクリーチャーのパワーは+2000され、シールドをさらにもう１枚ブレイクする。': on({ when: 'onGodLinked', effects: [{ type: 'powerMod', target: 'self', amount: 2000 }, { type: 'grantKeyword', target: 'self', keywords: { extraBreak: 1 } }] }),
  'このクリーチャーが４体神になった時、ゴッドを１体、自分のマナゾーンからバトルゾーンに置いてもよい。': on({ when: 'onGodLinked', condition: { type: 'godLinkCount', min: 4, self: true }, effects: [mv(mine('mana', 1, { ...creature, race: 'ゴッド' }, { upTo: true }), 'battle')] }),
  '進化ではないクリーチャーをブロックしている時、このクリーチャーのパワーは+2000される。': on({ when: 'onBlock', condition: { type: 'attackingCreature', filter: { nonEvolution: true } }, effects: [{ type: 'powerMod', target: 'self', amount: 2000, thisBattle: true }] }),
  'このクリーチャーが破壊される時、墓地に置くかわりに、バトルゾーンにある自分の進化クリーチャーの下に置いてもよい。': on({ when: 'onDestroyed', effects: [{ type: 'choose', target: own(1, { ...creature, evolution: true, excludeSelf: true }) }, { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true }, upTo: true }, to: 'under', keepChosen: true }] }] }),
  'このカードが墓地に置かれた時、それが墓地に置かれる直前に進化クリーチャーの下にあった場合、カードを１枚引いてもよい。': on({ when: 'onSelfMoved', movedTo: 'graveyard', optional: true, condition: { type: 'selfMatches', filter: { wasUnderSource: true } }, effects: [{ type: 'draw', count: 1 }] }),
  'この城を自分のシールドゾーンに置いて、シールドを１枚要塞化した時、相手の手札を１枚見ないで選び、捨てさせる。': enter({ type: 'discardRandom', count: 1 }),
  'コスト３以下で「ブロッカー」を持つクリーチャーを１体、自分の墓地からバトルゾーンに出す。': cast(mv(mine('graveyard', 1, { ...creature, maxCost: 3, hasKeyword: 'blocker' }), 'battle')),
  '名前に《NEX》とある自分のクリーチャーが破壊される時、そのクリーチャーを墓地に置くかわりに手札に戻す。': repl({ event: 'destroyed', subject: 'anyOwn', filter: { nameIncludes: 'NEX' }, instead: 'toHand' }),
  'このクリーチャーがゴッドとリンクした時、相手のパワー2000以下のクリーチャーを１体破壊する。': on({ when: 'onGodLinked', effects: [{ type: 'destroy', target: foe(1, { maxPower: 2000 }) }] }),
  'このクリーチャーがゴッドとリンクした時、自分の山札の上から１枚目をマナゾーンに置く。': on({ when: 'onGodLinked', effects: [{ type: 'deckTopTo', count: 1, to: 'mana' }] }),
  '相手の呪文によって、名前に《死神》とある自分のクリーチャーがバトルゾーンを離れる時、そのクリーチャーはバトルゾーンを離れるかわりにとどまる。': repl({ event: 'leaveBattle', subject: 'anyOwn', filter: { nameIncludes: '死神' }, byFilter: { cardType: 'spell' }, condition: { type: 'leftByFoeEffect' }, instead: 'stay' }),
  'メテオバーン - 相手のクリーチャーが自分を攻撃した時、このクリーチャーの下にあるカードを１枚選び墓地に置いてもよい。そうした場合、その攻撃は中止される。': on({ when: 'onOtherAttackPlayer', who: 'opponent', optional: true, condition: { type: 'underCount', min: 1 }, effects: [{ type: 'discardUnder', count: 1 }, { type: 'ifChosen', then: [{ type: 'cancelAttack' }] }] }),
  'メテオバーン - このクリーチャーがリンクしていて攻撃する時、このクリーチャーの下にあるカードを５枚墓地に置いてもよい。そうした場合、相手のマナゾーンにあるカードをすべて裏向きにして、新しいシールドとして、持ち主のシールドゾーンに加える。': on({ when: 'onAttack', optional: true, condition: { type: 'and', conditions: [{ type: 'godLinked' }, { type: 'underCount', min: 5 }] }, effects: [{ type: 'discardUnder', count: 5 }, { type: 'ifChosen', then: [mv({ owner: 'opponent', zone: 'mana', count: 'all' }, 'shield')] }] }),
  'このクリーチャーが攻撃する時、自分のクリーチャーを１体破壊してもよい。そうした場合、自分の山札を見る。その中から進化であるデーモン・コマンドを１体選び、相手に見せてから、手札に加えてもよい。その後、山札をシャッフルする。': on({ when: 'onAttack', effects: [{ type: 'destroy', target: { ...own(1), upTo: true } }, { type: 'ifChosen', then: [{ type: 'move', target: mine('deck', 1, { ...creature, evolution: true, race: 'デーモン・コマンド' }, { upTo: true }), to: 'hand' }, { type: 'shuffleDeck' }] }] }),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある自分の進化クリーチャーを１体選んでもよい。そうした場合、自分の山札を見る。その中からクリーチャーを２体まで選び、相手に見せてから、選んだ進化クリーチャーの下に置く。その後、山札をシャッフルする。': enter({ type: 'choose', target: { ...own(1, { ...creature, evolution: true }), upTo: true } }, { type: 'deckUnderChosen', count: 2 }),
  'このクリーチャーを召喚する時、自分のマナゾーンにあるオリジンのマナの数字は、１のかわりに２になる。': { keywords: { raceManaDouble: 'オリジン' } },
  'この呪文を唱える時、自分のマナゾーンにあるオリジンのマナの数字は、１のかわりに２になる。': { keywords: { raceManaDouble: 'オリジン' } },
  'メテオバーン - このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを１枚選び墓地に置いてもよい。そうした場合、次のうちいずれかひとつを選ぶ。\n▶相手はカードを１枚、自身のマナゾーンから選び、墓地に置く。\n▶バトルゾーンにある相手のクロスギアを１枚選び、持ち主の墓地に置く。\n▶相手のシールドを要塞化している城を１枚選び、持ち主の墓地に置く。\n▶W・ブレイカー(このクリーチャーはシールドを２枚ブレイクする)': bolzard,
  'このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを1枚墓地に置いてもよい。そうした場合、次のうちいずれか1つを選ぶ。 ▶相手はカードを１枚、自身のマナゾーンから選び、墓地に置く。 ▶バトルゾーンにある相手のクロスギアを１枚選び、持ち主の墓地に置く。 ▶相手のシールドを要塞化している城を１枚選び、持ち主の墓地に置く。 ▶W・ブレイカー(このクリーチャーはシールドを２枚ブレイクする)': bolzard,
  // ── DM-35 ──
  'バトルゾーンにある相手のクリーチャーを１体選び、タップする。バトルゾーンに自分の進化クリーチャーまたはリンクしているゴッドがあれば、バトルゾーンにある相手のクリーチャーをもう１体選び、タップする。': cast({ type: 'tap', target: foe(1) }, when(evoOrGod, [{ type: 'tap', target: { ...foe(1, { untapped: true }) } }])),
  'このターン、バトルゾーンにある自分のクリーチャーはすべて「パワーアタッカー+3000」を得る。バトルゾーンに自分の進化クリーチャーまたはリンクしているゴッドがあれば、バトルゾーンにある自分のクリーチャーはすべて、「パワーアタッカー+3000」のかわりに「パワーアタッカー+6000」を得る。': cast(when(evoOrGod, [{ type: 'grantKeyword', target: own('all'), keywords: { powerAttacker: 6000 } }], [{ type: 'grantKeyword', target: own('all'), keywords: { powerAttacker: 3000 } }])),
  'このクリーチャーをバトルゾーンに出した時、次の自分のターンのはじめまで、相手の攻撃クリーチャーは可能であればこのクリーチャーを攻撃する。': enter({ type: 'grantKeyword', target: 'self', keywords: { attackLure: true }, untilNextTurn: true }),
  'バトルゾーンにある自分の、名前に《白騎士》とあるクリーチャーが、各ターンはじめてタップした時、アンタップする。': statics({ type: 'turnGrant', appliesTo: { owner: 'self', filter: { ...creature, nameIncludes: '白騎士' } }, abilities: [{ when: 'onTap', condition: { type: 'selfFirstTap' }, effects: [{ type: 'untap', target: { owner: 'self', zone: 'battle', count: 'all', filter: { selfOnly: true } } }] }] }),
  '自分のデーモン・コマンドまたは名前に《死神》とあるクリーチャーがバトルに勝った時、クリーチャーを１体、自分の墓地からバトルゾーンに出してもよい。': on(
    { when: 'onBattleWin', condition: { type: 'selfMatches', filter: { anyOf: [{ race: 'デーモン・コマンド' }, { nameIncludes: '死神' }] } }, effects: [mv(mine('graveyard', 1, creature, { upTo: true }), 'battle')] },
    { when: 'onOtherBattleWin', who: 'self', filter: { anyOf: [{ race: 'デーモン・コマンド' }, { nameIncludes: '死神' }] }, effects: [mv(mine('graveyard', 1, creature, { upTo: true }), 'battle')] },
  ),
  'このクリーチャーが破壊される時、このクリーチャーを墓地に置くかわりに山札の一番上に置いてもよい。': repl({ event: 'destroyed', subject: 'self', instead: 'toDeckTop', optional: true }),
  'このクリーチャーが攻撃する時、自分の山札を見る。その中から呪文を１枚選び、山札をシャッフルした後、コストを支払わずにその呪文を唱えてもよい。': on({ when: 'onAttack', effects: [{ type: 'choose', target: mine('deck', 1, { cardType: 'spell' }, { upTo: true }) }, { type: 'shuffleDeck' }, { type: 'playFree', as: 'spell', target: { owner: 'self', zone: 'deck', count: 1, ref: 'chosen' } }] }),
  'バトルゾーンにある自分のクリーチャーを１体選ぶ。そのクリーチャーに含まれるカード１枚につき、自分の山札の上から１枚を裏向きのまま、新しいシールドとしてシールドゾーンに加える。': cast(...perCardOfChosen(topToShield)),
  'バトルゾーンにある自分のクリーチャーを１体選ぶ。そのクリーチャーに含まれるカード１枚につき、相手は自身のクリーチャーを１体選んで破壊する。': cast(...perCardOfChosen({ type: 'destroy', target: { ...foe(1), chooser: 'opponent' } })),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある自分のクリーチャーを１体選ぶ。そのクリーチャーに含まれるカード１枚につき、カードを１枚引いてもよい。': enter(...perCardOfChosen({ type: 'draw', count: 1, upTo: true })),
  'このクリーチャーをバトルゾーンに出した時、バトルゾーンにある自分のクリーチャーを１体選ぶ。そのクリーチャーに含まれるカード１枚につき、自分の山札の上から１枚、マナゾーンに置く。': enter(...perCardOfChosen({ type: 'deckTopTo', count: 1, to: 'mana' })),
  'このクリーチャーがバトルする時、自分の山札の上から２枚を裏向きのまま、新しいシールドとしてシールドゾーンに加えてもよい。そうした場合、自分の他のシールドカードをすべてシャッフルし、山札の一番下に置く。': on({ when: 'onBattle', effects: [may({ type: 'move', target: mine('shield', 'all'), to: 'deckBottom' }, { type: 'deckTopTo', count: 2, to: 'shield' })] }),
  '自分のクリーチャーは、クリーチャーを攻撃することができない。': statics(grant({ cannotAttackCreatures: true }, { owner: 'self', filter: creature })),
  'このターン、自分のクリーチャーが攻撃する時、そのパワーが6000以上であれば「W・ブレイカー」を得る。': cast({ type: 'turnStatic', static: grant({ breakerAtPower: { min: 6000, breaker: 2 } }, { owner: 'self', filter: creature }) }),
  'このターン、自分のクリーチャーが攻撃する時、そのパワーが12000以上であれば「T・ブレイカー」を得る。': cast({ type: 'turnStatic', static: grant({ breakerAtPower: { min: 12000, breaker: 3 } }, { owner: 'self', filter: creature }) }),
  'このクリーチャーをバトルゾーンに出した時、自分の山札を見る。その中から究極進化クリーチャーまたは究極進化MAXクリーチャーを好きな組み合わせで２体まで選び、相手に見せてから手札に加えてもよい。その後、山札をシャッフルする。': enter({ type: 'move', target: mine('deck', 2, { ...creature, textIncludes: '究極進化' }, { upTo: true }), to: 'hand' }, { type: 'shuffleDeck' }),
  'これをクロスしたクリーチャーが破壊される時、かわりにこのカードを自分のマナゾーンに置く。その後、クリーチャーを１体、自分のマナゾーンから手札に戻してもよい。': repl({ event: 'destroyed', subject: 'equipped', instead: 'selfToMana', then: [mv(mine('mana', 1, creature, { upTo: true }), 'hand')] }),
  'G・リンク《神核アトム》の右横、または《起源神レプトン》の上側(バトルゾーンに自分の指定ゴッドがあれば、このカードをリンクしてもよい。リンクしたゴッドは、各ゴッドの特性〔パワーや能力〕を持つ１体のクリーチャーとなる。バトルゾーンを離れる時は、どちらか１枚を選ぶ)': gLink('topRight', '神核アトム', '起源神レプトン'),
  'G・リンク《神核アトム》の左横、または《起源神クォーク》の上側(バトルゾーンに自分の指定ゴッドがあれば、このカードをリンクしてもよい。リンクしたゴッドは、各ゴッドの特性〔パワーや能力〕を持つ１体のクリーチャーとなる。バトルゾーンを離れる時は、どちらか１枚を選ぶ)': gLink('topLeft', '神核アトム', '起源神クォーク'),
  'G・リンク《起源神ニュートロン》の右横、または《起源神プロトン》の下側。': gLink('bottomRight', '起源神ニュートロン', '起源神プロトン'),
  'G・リンク《 起源神ニュートロン》の左横、または《起源神エレクトロン》の下側。': gLink('bottomLeft', '起源神ニュートロン', '起源神エレクトロン'),
  'G・リンク《起源神レプトン》の左横、《起源神クォーク》の右横、または《神核アトム》の下側(バトルゾーンに自分の指定ゴッドがあれば、このカードをリンクしてもよい。リンクしたゴッドは、各ゴッドの特性〔パワーや能力〕を持つ１体のクリーチャーとなる。バトルゾーンを離れる時は、どちらか１枚を選ぶ)': gLink('bottom', '起源神レプトン', '起源神クォーク', '神核アトム'),
  '自分がカードを引く時、１枚のかわりに２枚引いてもよい。そうした場合、自分の手札を１枚捨てる。': statics({ type: 'drawTwoDiscard' }),
  'このクリーチャーが破壊された時、バトルゾーンにある進化ではないクリーチャー１体またはリンクしていないゴッドを１体選び、持ち主の手札に戻してもよい。': on({ when: 'onDestroyed', effects: [{ type: 'bounce', target: { owner: 'any', zone: 'battle', count: 1, upTo: true, filter: { ...creature, anyOf: [{ nonEvolution: true }, { race: 'ゴッド', not: { godLinked: true } }] } } }] }),
  '自分のクリーチャーが攻撃する時、自分の山札の上から１枚目を表向きにする。そのカードがゴッドでなければ、山札の一番下に置く。そのカードがゴッドであれば、バトルゾーンに出してもよい。': on({ when: 'onAttack', effects: godTop }, { when: 'onOtherAttack', who: 'self', effects: godTop }),
  'このクリーチャーがバトルゾーンを離れる時、かわりにクリーチャーではないカードを１枚、手札から捨ててもよい。': repl({ event: 'leaveBattle', subject: 'self', instead: 'stay', optional: true, pay: { from: 'hand', count: 1, filter: { not: creature }, to: 'graveyard' } }),
  '自分の、名前に《紫電・ドラゴン》とあるクリーチャーが破壊される時、そのクリーチャーを墓地に置くかわりに山札に戻してシャッフルしてもよい。': repl({ event: 'destroyed', subject: 'anyOwn', filter: { nameIncludes: '紫電・ドラゴン' }, instead: 'toDeckShuffle', optional: true }),
  'バトルゾーンに置く時、このクリーチャーはタップして置く。': { keywords: { entersTapped: true } },
  'このクリーチャーがリンクしている時、自分の手札に加えた、名前に《起源神》とあるシールドカードはすべて「S・トリガー」を得る。': statics({ type: 'shieldTriggerGrant', filter: { nameIncludes: '起源神' }, allSides: true, condition: { type: 'godLinked' } }),
  'クリーチャーを２体まで、自分の墓地から山札の一番上に好きな順序で置く。': cast(mv(mine('graveyard', 2, creature, { upTo: true }), 'deckTop')),
  'バトルゾーンに自分の進化クリーチャーまたはリンクしているゴッドがある時、このクリーチャーは「パワーアタッカー+4000」と「W・ブレイカー」を得る。': whenSelfEvoGod({ powerAttacker: 4000, breaker: 2 }),
  'バトルゾーンに自分の進化クリーチャーまたはリンクしているゴッドがある時、このクリーチャーは「スレイヤー」を得る。(「スレイヤー」を得たクリーチャーがバトルする時、バトルの後、相手クリーチャーを破壊する)': whenSelfEvoGod({ slayer: true }),
  'バトルゾーンに自分の進化クリーチャーまたはリンクしているゴッドがある時、このクリーチャーは「スピードアタッカー」を得る。(「スピードアタッカー」を得たクリーチャーは召喚酔いしない)': whenSelfEvoGod({ speedAttacker: true }),
};
