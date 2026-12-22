// 能力の文の「形」ごとの効果定義。lineDefs が1文ずつの定義なのに対し、こちらは枚数・コスト・文明・種族を文から取る。
// 照合するのは lineDefKey（空白・カッコの補足・文末の。を除いた形）。
import { applyKeywordLine, parseAbilityText, parseMark } from './textParser';
import { civilCount, type LineDef } from './lineDefs';
import type { Condition, CardFilter, Civilization, EffectDef, Keywords, StaticAbility, TargetSpec, TriggeredAbility } from './types';

type Kind = 'creature' | 'spell' | 'other';
type M = RegExpMatchArray;

const CIV: Record<string, Civilization> = { 光: 'light', 水: 'water', 闇: 'darkness', 火: 'fire', 自然: 'nature' };
const ZONE = { マナゾーン: 'mana', 墓地: 'graveyard' } as const;
const faceDownMana = { who: 'self', zone: 'mana', filter: { faceDown: true } } as const;

/** 部分の文を読む（手動が残るなら null） */
function sub(text: string, kind: Kind) {
  const r = parseAbilityText(text, kind);
  return r.manualLines.length || JSON.stringify(r.abilities).includes('"type":"manual"') ? null : r;
}
/** 本文だけを読む（呪文なら唱えた時、クリーチャーなら仮の誘発を付けて読む） */
const body = (text: string, kind: Kind = 'creature'): { effects: EffectDef[]; optional?: boolean } | null => {
  const r = sub(kind === 'spell' ? text : `このクリーチャーが攻撃する時、${text}`, kind);
  return r && r.abilities.length === 1 ? { effects: r.abilities[0].effects, ...(r.abilities[0].optional ? { optional: true } : {}) } : null;
};
const whens = (abs: Omit<TriggeredAbility, 'effects'>[], read: { effects: EffectDef[]; optional?: boolean } | null): LineDef | undefined =>
  read ? { abilities: abs.map((a) => ({ ...a, ...read })) } : undefined;
const onCast = (effects: EffectDef[]): LineDef => ({ abilities: [{ when: 'onCast', effects }] });
const faceUpShield = { type: 'compare', left: { who: 'self', zone: 'shield', filter: { faceUp: true } }, op: '>=', right: 1 } as const;

/** 前半を読んで、最後の能力の後ろに効果を足す */
function tail(head: string, kind: Kind, extra: (abs: TriggeredAbility[]) => EffectDef[] | null): LineDef | undefined {
  const r = sub(`${head}。`, kind);
  if (!r?.abilities.length) return undefined;
  const more = extra(r.abilities);
  return more ? { abilities: r.abilities.map((a) => ({ ...a, effects: [...a.effects, ...more] })) } : undefined;
}

/** 文の中の名詞句（「アビス・クリーチャー」「水のカード」）を、コストを少なくする文として読んで条件を取る */
function filterOf(np: string): CardFilter | undefined {
  const r = sub(`自分の${np}の召喚コストを1少なくする。`, 'creature');
  const st = r?.statics[0];
  return st?.type === 'costMod' ? (st.appliesTo.filter ?? {}) : undefined;
}
const anyBattle = (filter: CardFilter): TargetSpec => ({ owner: 'any', zone: 'battle', count: 'all', filter });

/** 「このクリーチャーが出た時／攻撃する時、」の後ろの本文（読めない形だけ） */
const BODIES: [RegExp, (m: M) => EffectDef[]][] = [
  [
    /^このターン、自分のクリーチャー1体に「(.+?)」を与え、そのクリーチャーの最初の攻撃の終わりにアンタップする$/,
    (m) => {
      const kw: Keywords = { untapAtFirstAttackEnd: true };
      if (!applyKeywordLine(m[1], kw)) return [];
      return [{ type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 1 }, keywords: kw }];
    },
  ],
  [
    /^自分のマナゾーンにある裏向きのカードの枚数以下のコストを持つ相手のクリーチャーをすべて、持ち主のマナゾーンに裏向きで置く$/,
    () => [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature', maxCostCount: faceDownMana } }, to: 'mana', faceDown: true }],
  ],
  [
    /^自分のマナゾーンにあるカードを(\d+)枚まで裏向きにする$/,
    (m) => [{ type: 'flipShieldFace', target: { owner: 'self', zone: 'mana', count: Number(m[1]), upTo: true, filter: { faceUp: true } } }],
  ],
  [
    /^相手の(エレメント|クリーチャー)を1(?:つ|体)選ぶ。相手はそれを山札の上か下に置く$/,
    (m) => [{ type: 'choose', target: { owner: 'opponent', zone: 'battle', count: 1, ...(m[1] === 'エレメント' ? { element: true } : {}) } }, { type: 'ownerTopOrBottom' }],
  ],
  [
    // 「自分」は能力の持ち主のシールド（相手のものは「自身」と書かれる）
    /^相手は自分のシールドを(\d+)つ選ぶ。それらを墓地に置き、こうして墓地に置いたクリーチャーをすべて出す$/,
    (m) => [
      { type: 'move', target: { owner: 'self', zone: 'shield', count: Number(m[1]), chooser: 'opponent' }, to: 'graveyard' },
      { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'chosen', filter: { cardType: 'creature' } }, to: 'battle' },
    ],
  ],
  [
    /^カードの名前を1つ選び、自分の山札の上から(\d+)枚を表向きにしてもよい。その中から選んだ名前を持つカードをすべて手札に加え、残りを墓地に置く$/,
    (m) => [
      { type: 'chooseName', anyCard: true },
      { type: 'optional', effects: [{ type: 'lookAtTop', count: Number(m[1]), pickCount: Number(m[1]), pickAll: true, pickFilter: { nameIsChosen: true }, pickTo: 'hand', restTo: 'graveyard' }] },
    ],
  ],
  [
    /^自分の山札の上から(\d+)枚を見てもよい。その中から1枚をシールド化し、もう1枚を手札に加える$/,
    (m) => [{ type: 'optional', effects: [{ type: 'lookAtTop', count: Number(m[1]), pickCount: 1, pickTo: 'shield', mustPick: true, more: [{ pickCount: 1, pickTo: 'hand', mustPick: true }], restTo: 'top' }] }],
  ],
  [
    /^自分の山札の上から(\d+)枚を見る。その中から1枚をマナゾーンに、残りを墓地に置く$/,
    (m) => [{ type: 'lookAtTop', count: Number(m[1]), pickCount: 1, pickTo: 'mana', mustPick: true, restTo: 'graveyard' }],
  ],
];

const nightRush = (letters: string, digits: string) => ({ name: 'ナイトラッシュ', ...parseMark(letters, digits), from: 'graveyard' as const, speedPlayers: true, endOfTurn: 'deckBottom' as const });

const PATTERNS: [RegExp, (m: M, kind: Kind) => LineDef | undefined][] = [
  [
    /^このクリーチャーが(出た時または攻撃する時|出た時|攻撃する時)、(.+)$/,
    (m) => {
      for (const [re, build] of BODIES) {
        const b = m[2].match(re);
        if (!b) continue;
        const effects = build(b);
        if (!effects.length) return undefined;
        return whens([...(m[1].startsWith('出た時') ? [{ when: 'onSummon' as const }] : []), ...(m[1].endsWith('攻撃する時') ? [{ when: 'onAttack' as const }] : [])], { effects });
      }
      return undefined;
    },
  ],
  // 呪文・▶の選択肢の本文だけの形
  [
    /^自分の山札の上から(\d+)枚を見る。その中から1枚をマナゾーンに、残りを墓地に置く$/,
    (m) => onCast(BODIES[BODIES.length - 1][1](m)),
  ],
  [
    /^このターン、相手のクリーチャーすべてのパワーを、自分の墓地にあるカード1枚につき-(\d+)する$/,
    (m) => onCast([{ type: 'turnStatic', static: { type: 'powerMod', amount: -Number(m[1]), appliesTo: { owner: 'opponent' }, perCount: { who: 'self', zone: 'graveyard' } } }]),
  ],
  [/^自分のシールドが離れた時、(.+)$/, (m) => whens([{ when: 'onShieldLeft' }], body(m[1]))],
  [/^このクリーチャーが自分の山札から墓地に置かれた時、(.+)$/, (m) => whens([{ when: 'onSelfMoved', movedFrom: 'deck', movedTo: 'graveyard' }], body(m[1]))],
  [
    /^このクリーチャーが出た時、または自分の手札から捨てられた時、(.+)$/,
    (m) => whens([{ when: 'onSummon' }, { when: 'onSelfMoved', movedFrom: 'hand', movedTo: 'graveyard' }], body(m[1])),
  ],
  [
    /^相手のエレメントが破壊された時または相手が自身の手札を1枚捨てた時、(.+)$/,
    (m) => whens([{ when: 'onOtherDestroyed', who: 'opponent', elements: true }, { when: 'onDiscard', who: 'opponent' }], body(m[1])),
  ],
  [/^自分のターンに他のエレメントが離れた時、(.+)$/, (m) => whens([{ when: 'onOtherLeave', who: 'any', elements: true, duringTurn: 'self' }], body(m[1]))],
  [
    /^自分のターンの終わりに、このターン、シールドが離れていれば、このクリーチャーをアンタップし、次の自分のターンのはじめまで、このクリーチャーは破壊されない$/,
    () => ({
      abilities: [
        {
          when: 'onTurnEnd',
          effects: [{ type: 'conditional', condition: { type: 'shieldLeftThisTurn' }, then: [{ type: 'selfAction', action: 'untap' }, { type: 'grantKeyword', target: 'self', keywords: { indestructible: true }, untilNextTurn: true }] }],
        },
      ],
    }),
  ],
  [
    /^自分のターンに1度、名前に《(.+?)》とあるカードを自分の手札から捨てた時、コスト(\d+)以下の(.+?)を1つ、自分の墓地から出してもよい。このターン、それは相手プレイヤーを攻撃でき、このターンの終わりに山札の下に置かれる$/,
    (m) => ({
      abilities: [
        {
          when: 'onDiscard',
          filter: { nameIncludes: m[1] },
          duringTurn: 'self',
          oncePerTurn: true,
          optional: true,
          effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { race: m[3], maxCost: Number(m[2]) } }, to: 'battle', grant: { keywords: { attackPlayersOnEnterTurn: true } }, endOfTurn: 'deckBottom' }],
        },
      ],
    }),
  ],
  [
    /^シビルカウント(\d+):(.*?)自分の(光|水|闇|火|自然)の、?クリーチャーまたは(?:[光水闇火自然]+の)?タマシードが合計\1つ以上あれば、(.+)$/,
    (m, kind) => {
      const condition = civilCount(CIV[m[3]] as 'darkness', Number(m[1]));
      const debuff = m[4].match(/^相手のタップしているクリーチャーすべてのパワーを-(\d+)し、それらはシールドを(\d+)つ少なくブレイクする$/);
      if (debuff && !m[2]) {
        const appliesTo = { owner: 'opponent' as const, filter: { tapped: true } };
        return {
          statics: [
            { type: 'powerMod', amount: -Number(debuff[1]), appliesTo, condition },
            { type: 'grantKeyword', keywords: { lessBreak: Number(debuff[2]) }, appliesTo, condition },
          ],
        };
      }
      const r = sub(m[2] + m[4], kind);
      if (!r || (!r.abilities.length && !r.statics.length)) return undefined;
      return { abilities: r.abilities.map((a) => ({ ...a, condition })), statics: r.statics.map((s) => ({ ...s, condition })) };
    },
  ],
  [
    /^D・D・D:自分のマナゾーンにある裏向きのカードを(\d+)枚タップする$/,
    (m) => ({ handTriggers: [{ when: 'ownAttack', tapFaceDown: Number(m[1]) }] }),
  ],
  [/^カードは相手の墓地またはマナゾーンを離れず、呪文は相手の墓地またはマナゾーンから唱えられない$/, () => ({ statics: [{ type: 'graveManaLocked' }] })],
  [
    /^カードを1枚以上自分の山札から墓地に置いた時、その中から1枚を墓地から手札に戻してもよい$/,
    () => ({ abilities: [{ when: 'onMilled', optional: true, effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, ref: 'event' }, to: 'hand' }] }] }),
  ],
  [
    /^このクリーチャーが離れる時、かわりに自分の他の(.+?)を1(?:つ|体)破壊してもよい$/,
    (m) => ({
      replacements: [{ event: 'leaveBattle', subject: 'self', instead: 'destroyOther', optional: true, anyCard: true, ...(m[1] === 'クリーチャー' ? { anyCard: false } : { otherFilter: { race: m[1] } as CardFilter }) }],
    }),
  ],
  [
    /^このクリーチャーが離れる時または自分がゲームに負ける時、かわりに自分のマナゾーンにあるカードを(\d+)枚、墓地に置いてもよい$/,
    (m) => {
      const pay = { from: 'mana' as const, count: Number(m[1]), to: 'graveyard' as const };
      return {
        replacements: [
          { event: 'leaveBattle', subject: 'self', instead: 'payCards', pay, optional: true },
          { event: 'lose', subject: 'self', instead: 'payCards', pay, optional: true },
        ],
      };
    },
  ],
  [
    /^このクリーチャーの召喚コストを、自分の墓地にあるコストが異なるクリーチャー1体につき(\d+)少なくする。ただしコストは0以下にならない$/,
    (m) => ({ selfCost: { amount: Number(m[1]), unit: 1, min: 1, per: { who: 'self', zone: 'graveyard', filter: { cardType: 'creature' }, distinctCost: true } } }),
  ],
  [
    /^シンパシー:自分の(墓地|マナゾーン)または(墓地|マナゾーン)にあるカード$/,
    (m) => ({ selfCost: { amount: 1, unit: 1, min: 1, per: { who: 'self', zone: ZONE[m[1] as keyof typeof ZONE], extraZones: [ZONE[m[2] as keyof typeof ZONE]] } } }),
  ],
  [/^このクリーチャーは、出たターンに相手プレイヤーを攻撃できる$/, () => ({ keywords: { attackPlayersOnEnterTurn: true } })],
  [
    /^このクリーチャーを\[([a-z]+)(\d+)\]支払って召喚してもよい。そうしたら、このクリーチャーが出た時、自分のシールドを(\d+)つ手札に加える。その「S・トリガー」は使えない$/,
    (m) => ({ altPlays: [{ name: '召喚コストを支払い、シールドを手札に', ...parseMark(m[1], m[2]), then: [{ type: 'shieldToHand', target: { owner: 'self', zone: 'shield', count: Number(m[3]) } }] }] }),
  ],
  [
    /^このクリーチャーを出す時、自分の山札の上から1枚を表向きでシールド化する。こうして進化ではないクリーチャーをシールド化したら、このクリーチャーはそのクリーチャーになり、さらに下の3つの能力を持った状態で出る$/,
    () => ({ keywords: { shieldCopy: true } }),
  ],
  [
    /^これを出す時にシールド化したシールドが離れた時、このクリーチャーを手札に戻す$/,
    () => ({ abilities: [{ when: 'onShieldLeft', filter: { copyShield: true }, effects: [{ type: 'selfAction', action: 'toHand' }] }] }),
  ],
  [
    /^このターン、相手のクリーチャーが相手のマナゾーンのカードをタップせずに出ていたら、自分のシールドゾーンにあるこの呪文に「S・トリガー」を与える$/,
    () => ({ shieldTriggerIf: { type: 'enteredFreeThisTurn', who: 'opponent' } }),
  ],
  [
    /^各ターンに1度、クリーチャーを自分の(マナゾーン|墓地)から召喚してもよい$/,
    (m) => ({ statics: [{ type: 'summonFromZone', zone: ZONE[m[1] as keyof typeof ZONE], oncePerTurn: true }] }),
  ],
  [
    /^次の自分のターンのはじめまで、自分のシールドゾーンにあるカードすべてに「S・トリガー」を与える$/,
    () => onCast([{ type: 'turnStatic', static: { type: 'shieldTriggerGrant', filter: {}, allSides: true }, untilNextTurn: true }]),
  ],
  [
    /^次の中から(\d+)回選ぶ。同じものを選んでもよい▶(.+)$/,
    (m) => {
      const options = m[2].split('▶').map((label) => ({ label, effects: body(label, 'spell')?.effects }));
      if (options.some((o) => !o.effects)) return undefined;
      return onCast([{ type: 'chooseOne', times: Number(m[1]), options: options as { label: string; effects: EffectDef[] }[] }]);
    },
  ],
  [
    /^自分のマナゾーンにある裏向きのカードの枚数以下のコストを持つ相手のクリーチャーは、自分または自分のクリーチャーを攻撃できない$/,
    () => ({ statics: [{ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'opponent', filter: { maxCostCount: faceDownMana } } }] }),
  ],
  [
    /^自分の墓地にある(.+?)・クリーチャーすべてに「ナイトラッシュ\[([a-z]+)(\d+)\]」を与える$/,
    (m) => ({ statics: [{ type: 'grantAltPlay', filter: { race: m[1], cardType: 'creature' }, alt: nightRush(m[2], m[3]) }] }),
  ],
  [
    /^自分の墓地にカードが(\d+)枚以上あれば、このクリーチャーを\[([a-z]+)(\d+)\]支払って自分のマナゾーンから召喚してもよい$/,
    (m) => ({
      altPlays: [{ name: 'マナゾーンから召喚', ...parseMark(m[2], m[3]), from: 'mana', condition: { type: 'compare', left: { who: 'self', zone: 'graveyard' }, op: '>=', right: Number(m[1]) } }],
    }),
  ],
  [
    /^手札がないプレイヤー1人につき、このクリーチャーのパワーを\+(\d+)する$/,
    (m) => ({
      statics: (['self', 'opponent'] as const).map((who) => ({
        type: 'powerMod' as const,
        amount: Number(m[1]),
        appliesTo: { owner: 'self' as const, onlySelf: true },
        condition: { type: 'compare' as const, left: { who, zone: 'hand' as const }, op: '==' as const, right: 0 },
      })),
    }),
  ],
  // こうして出さなければ、手札に加える（山札を見る／シールドを見る）
  [
    /^(自分のターンのはじめに、.+?それがコスト\d+以下のクリーチャーなら、?(?:バトルゾーンに)?出してもよい)。こうして出さなければ、(?:それを)?手札に加える$/,
    (m, kind) => {
      const r = sub(`${m[1]}。`, kind);
      if (!r) return undefined;
      const json = JSON.stringify(r.abilities).replace('"pickTo":"battle","restTo":"top"', '"pickTo":"battle","restTo":"hand"');
      return json.includes('"restTo":"hand"') ? { abilities: JSON.parse(json) } : undefined;
    },
  ],
  [
    /^(このクリーチャーが出た時、自分のシールドゾーンにあるカードを1枚見る。それがコスト\d+以下のクリーチャーなら、?(?:バトルゾーンに)?出してもよい)。こうして出さなければ、手札に加える。その「S・トリガー」は使えない$/,
    (m, kind) => tail(m[1], kind, () => [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 1, ref: 'chosen' }, to: 'hand' }]),
  ],
  [
    /^コストを支払うかわりに、呪文を(\d+)枚、自分の墓地から好きな順序で山札の下に置いて、このクリーチャーを召喚してもよい$/,
    (m) => ({
      altPlays: [{ name: '墓地の呪文を山札の下に置いて召喚', cost: 0, civilizations: [], condition: { type: 'compare', left: { who: 'self', zone: 'graveyard', filter: { cardType: 'spell' } }, op: '>=', right: Number(m[1]) }, payFirst: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: Number(m[1]), filter: { cardType: 'spell' } }, to: 'deckBottom' }] }],
    }),
  ],
  [
    /^このクリーチャーが自分の墓地から出た時、(.+)$/,
    (m) => {
      const b = body(m[1]);
      return b ? { abilities: [{ when: 'onSummon', condition: { type: 'entry', self: true, from: ['graveyard'] }, ...b }] } : undefined;
    },
  ],
  [
    /^このクリーチャーが出た時、自分のマナゾーンにあるカードを(\d+)枚裏向きにし、その後、自分の山札の上から1枚を表向きにする。それがゼニス・カードまたは無色カードなら手札に加える。それ以外なら山札の下に置く$/,
    (m) => ({
      abilities: [
        {
          when: 'onSummon',
          effects: [
            { type: 'move', target: { owner: 'self', zone: 'mana', count: Number(m[1]), filter: { not: { faceDown: true } } }, to: 'mana', faceDown: true },
            { type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickFilter: { anyOf: [{ race: 'ゼニス' }, { civilization: 'zero' }] }, pickTo: 'hand', restTo: 'deckBottom' },
          ],
        },
      ],
    }),
  ],
  [
    // shortcut: 墓地にある「このターン破壊されたカード」で見る。墓地を離れた分は数えないので、問題になれば破壊の記録を別に持つ
    /^このターンにエレメントが破壊されていなければ、このクリーチャーは攻撃できない$/,
    () => ({ statics: [{ type: 'grantKeyword', keywords: { cannotAttack: true }, appliesTo: { owner: 'self', onlySelf: true }, condition: { type: 'compare', left: { who: 'any', zone: 'graveyard', filter: { destroyedThisTurn: true } }, op: '==', right: 0 } }] }),
  ],
  [
    /^このタマシードが出た時または離れた時、相手のクリーチャーを2体選ぶ。相手はその中から1体を破壊し、もう1体を手札に戻す$/,
    () => ({ abilities: (['onSummon', 'onLeave'] as const).map((when) => ({ when, effects: [{ type: 'splitFate' as const, target: { owner: 'opponent' as const, zone: 'battle' as const, count: 2 } }] })) }),
  ],
  // 召喚する時、代わりの支払いをして少なくしてもよい（使い方を1つ増やす）
  [
    /^各ターンに1度、自分のクリーチャーを召喚する時、自分のシールドを1つ墓地に置いてもよい。そうしたら、そのクリーチャーの召喚コストを(\d+)少なくする。ただしコストは0以下にならない$/,
    (m) => ({ statics: [{ type: 'grantAltPlay', filter: { cardType: 'creature' }, oncePerTurn: true, alt: { name: `シールドを墓地に置いて${m[1]}少なく召喚`, reduce: Number(m[1]), payFirst: [{ type: 'move', target: { owner: 'self', zone: 'shield', count: 1 }, to: 'graveyard' }] , condition: { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '>=', right: 1 } } }] }),
  ],
  [
    /^自分の(.+?)を召喚する時、コストを(\d+)少なくしてもよい。そうしたら、このクリーチャーを破壊する。その.+?のコストは0以下にならない$/,
    (m) => {
      const filter = filterOf(m[1]);
      return filter ? { statics: [{ type: 'grantAltPlay', filter: { ...filter, cardType: 'creature' }, destroySelf: true, alt: { name: `破壊して${m[2]}少なく召喚`, reduce: Number(m[2]) } }] } : undefined;
    },
  ],
  [/^自分のマナゾーンにあるツインパクトカードは、すべての文明を持つ$/, () => ({ statics: [{ type: 'manaAllCivs', which: { twinpact: true } }] })],
  [
    /^自分の墓地またはマナゾーンにあるクリーチャーを1体選ぶ。このターン、そのクリーチャーをそのゾーンから召喚してもよい$/,
    () =>
      onCast([
        { type: 'choose', target: { owner: 'self', zone: 'graveyard', extraZones: ['mana'], count: 1, filter: { cardType: 'creature' } } },
        ...(['graveyard', 'mana'] as const).map((zone) => ({ type: 'turnStatic' as const, static: { type: 'summonFromZone' as const, zone, chosenOnly: true } })),
      ]),
  ],
  [/^自分は、マナチャージステップのマナチャージを墓地から行ってもよい$/, () => ({ statics: [{ type: 'chargeFromGrave' }] })],
  [
    /^(このクリーチャーが攻撃する時、カードを1枚引き、自分の手札を1枚捨てる。その後、.+?破壊する)。こうして(.+?)・クリーチャーまたは(.+?)・クリーチャーを捨てたら、そのカードの「このクリーチャーが出た時」で始まる能力を1つ使ってもよい$/,
    (m, kind) => {
      const r = sub(`${m[1]}。`, kind);
      if (!r || r.abilities.length !== 1) return undefined;
      const [ab] = r.abilities;
      const effects = ab.effects.map((e): EffectDef => (e.type === 'destroy' ? { ...e, keepChosen: true } : e));
      return {
        abilities: [
          {
            ...ab,
            effects: [
              ...effects,
              {
                type: 'conditional',
                condition: { type: 'chosenMatches', filter: { cardType: 'creature', races: [m[2], m[3]] } },
                then: [{ type: 'optional', effects: [{ type: 'useAbilityOf', target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'chosen', anyZone: true }, when: 'onSummon' }] }],
              },
            ],
          },
        ],
      };
    },
  ],
  [
    /^(このクリーチャーが出た時、カードを1枚引く)。その後、このクリーチャーから進化できる、(光|水|闇|火|自然)のコスト(\d+)以下のクリーチャーを1体、自分の手札からこの上に置いてもよい$/,
    (m, kind) => tail(m[1], kind, () => [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { evolvesOntoSource: true, civilization: CIV[m[2]], maxCost: Number(m[3]), cardType: 'evolution' } }, to: 'battle', ontoSource: true }]),
  ],
  [
    /^このクリーチャーが攻撃する時、プレイヤー1人の墓地からカードを(\d+)枚選んでもよい。その持ち主は、それを好きな順序で山札の下に置く。そうしたら、相手は、バトルゾーンまたは手札にある自身のカードを1枚選び、山札の下に置く$/,
    (m) => ({
      abilities: [
        {
          when: 'onAttack',
          effects: [
            {
              type: 'chooseOne',
              options: (['自分', '相手', '選ばない'] as const).map((label, i) => ({
                label: i === 2 ? label : `${label}の墓地`,
                effects:
                  i === 2
                    ? []
                    : ([
                        { type: 'move', target: { owner: i === 0 ? 'self' : 'opponent', zone: 'graveyard', count: Number(m[1]) }, to: 'deckBottom' },
                        { type: 'ifChosen', then: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', extraZones: ['hand'], count: 1, chooser: 'owner', allCards: true }, to: 'deckBottom' }] }] as EffectDef[]),
              })),
            },
          ],
        },
      ],
    }),
  ],
  [
    /^このクリーチャーが出た時またはこのクリーチャー(?:の「EXライフ」シールドが離れた|がEXライフシールドを失った)時、次の中から(?:1回)?選ぶ。?▶相手は自身の手札を表向きに(?:し、|する。)その中から闇ではないカードをすべて捨てる▶闇ではないクリーチャーをすべて破壊する▶相手のマナゾーンにある闇ではないカードはすべて、次の自分のターンのはじめまでアンタップしない$/,
    () => {
      const notDark: CardFilter = { not: { civilization: 'darkness' } };
      const effects: EffectDef[] = [
        {
          type: 'chooseOne',
          options: [
            { label: '相手は闇ではない手札をすべて捨てる', effects: [{ type: 'lookAtHand' }, { type: 'move', target: { owner: 'opponent', zone: 'hand', count: 'all', filter: notDark }, to: 'graveyard' }] },
            { label: '闇ではないクリーチャーをすべて破壊する', effects: [{ type: 'destroy', target: anyBattle({ ...notDark, cardType: 'creature' }) }] },
            { label: '相手の闇ではないマナはアンタップしない', effects: [{ type: 'grantKeyword', target: { owner: 'opponent', zone: 'mana', count: 'all', filter: notDark }, keywords: { noUntap: true }, untilNextTurn: true }] },
          ],
        },
      ];
      return { abilities: (['onSummon', 'onExLifeLeft'] as const).map((when) => ({ when, effects })) };
    },
  ],
  [
    /^このクリーチャーが召喚によって出た時、または自分のターンのはじめにアンタップした時、自分の山札の上から(\d+)枚までマナゾーンに置く。その後、自分のマナゾーンにカードが(\d+)枚以上あれば、相手は自身のクリーチャーを(\d+)体選んでマナゾーンに置き、自分はクリーチャーを(\d+)体まで自分のマナゾーンから出す$/,
    (m) => {
      const effects: EffectDef[] = [
        { type: 'deckTopTo', count: Number(m[1]), to: 'mana', upTo: true },
        {
          type: 'conditional',
          condition: { type: 'compare', left: { who: 'self', zone: 'mana' }, op: '>=', right: Number(m[2]) },
          then: [
            { type: 'move', target: { owner: 'opponent', zone: 'battle', count: Number(m[3]), chooser: 'owner', filter: { cardType: 'creature' } }, to: 'mana' },
            { type: 'move', target: { owner: 'self', zone: 'mana', count: Number(m[4]), upTo: true, filter: { cardType: 'creature' } }, to: 'battle' },
          ],
        },
      ];
      return { abilities: [{ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects }, { when: 'onTurnStart', condition: { type: 'selfUntappedAtStart' }, effects }] };
    },
  ],
  [
    /^このクリーチャーの召喚コストを、相手のエレメントの文明1つにつき(\d+)少なくする$/,
    (m) => ({ selfCost: { amount: Number(m[1]), per: { who: 'opponent', zone: 'battle', withPermanents: true, distinctCivs: true }, unit: 1, min: 1 } }),
  ],
  [
    /^(コスト\d+以下のエレメントを1つ、自分の超次元ゾーンから出す)。それがウエポンなら、自分のクリーチャーに装備する。その後、自分と相手のクリーチャーを1体ずつ選んでもよい。その2体をバトルさせる$/,
    (m, kind) =>
      tail(m[1], kind, () => [
        { type: 'conditional', condition: { type: 'chosenMatches', filter: { typeLabelIncludes: 'ウエポン' } }, then: [{ type: 'attachGear', target: { owner: 'self', zone: 'battle', count: 1, ref: 'chosen' }, to: 'choose' }] },
        { type: 'optional', effects: [{ type: 'fightPair', target: { owner: 'any', zone: 'battle', count: 2, filter: { cardType: 'creature' } }, eachSide: true }] },
      ]),
  ],
  [
    /^このクリーチャーが召喚によって出た時または自分のターンのはじめに、カードを2枚引き、自分の手札を1枚相手に見ないで選ばせ、捨てる。それが(光|水|闇|火|自然)のクリーチャーなら、自分の墓地から出す。このターン、そのクリーチャーに「スピードアタッカー」を与え、このターンの終わりに破壊する$/,
    (m) => {
      const effects: EffectDef[] = [
        { type: 'draw', count: 2 },
        { type: 'discardRandom', count: 1, self: true },
        {
          type: 'conditional',
          condition: { type: 'chosenMatches', filter: { cardType: 'creature', civilization: CIV[m[1]] } },
          then: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', ref: 'chosen' }, to: 'battle', grant: { keywords: { speedAttacker: true } }, endOfTurn: 'destroy' }],
        },
      ];
      return { abilities: [{ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects }, { when: 'onTurnStart', effects }] };
    },
  ],
  [
    /^メテオバーン[:：]相手のクリーチャーが出て、その能力がトリガーする時、かわりにこのクリーチャーの下にあるカードを1枚墓地に置く$/,
    () => ({ statics: [{ type: 'suppressEnterTriggers', underCost: true }] }),
  ],
  [
    /^各ターンに1度、自分の墓地から呪文を唱えてもよい。そうしたら、それを唱えた後、墓地(?:に置く|の)かわりに山札の下に置く$/,
    () => ({ statics: [{ type: 'grantAltPlay', filter: { cardType: 'spell' }, oncePerTurn: true, alt: { name: '墓地から唱える', from: 'graveyard', spellAfter: 'deckBottom' } }] }),
  ],
  [
    /^自分の(.+?)の召喚コストを(\d+)少なくする。そのコストが(\d+)以上なら、追加で(\d+)少なくする。ただしコストは0以下にならない$/,
    (m) => {
      const filter = filterOf(m[1]);
      if (!filter) return undefined;
      const mod = (amount: string, f: CardFilter): StaticAbility => ({ type: 'costMod', amount: -Number(amount), appliesTo: { owner: 'self', filter: f }, minCost: 1 });
      // 「そのコストが6以上」は1少なくした後のコストで見る（元のコストが7以上）
      return { statics: [mod(m[2], filter), mod(m[4], { ...filter, minCost: Number(m[3]) + Number(m[2]) })] };
    },
  ],
  [
    /^自分の手札が(\d+)枚以上あれば、自分のターンに1度、(光|水|闇|火|自然)のカードを自分の手札からコストを支払わずに実行してもよい$/,
    (m) => ({ statics: [{ type: 'grantAltPlay', filter: { civilization: CIV[m[2]] }, oncePerTurn: true, alt: { name: 'コストを支払わずに実行', cost: 0, civilizations: [], condition: { type: 'compare', left: { who: 'self', zone: 'hand' }, op: '>=', right: Number(m[1]) } } }] }),
  ],
  [
    /^自分の墓地にあるカードの実行コストを(\d+)少なくする。ただしコストは0以下にならない$/,
    (m) => ({ statics: [{ type: 'costMod', amount: -Number(m[1]), appliesTo: { owner: 'self' }, minCost: 1, fromZone: 'graveyard' }] }),
  ],
  [
    /^(このクリーチャーが召喚によって出た時、無色ではないクリーチャーをすべてシールド化する)。その後、自分の無色クリーチャー1体につき、相手は自身の手札を1枚選び、シールド化する$/,
    (m, kind) =>
      tail(m[1], kind, () => [{ type: 'repeat', per: { who: 'self', zone: 'battle', filter: { civilization: 'zero' } }, unit: 1, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, chooser: 'owner' }, to: 'shield' }] }]),
  ],
  [
    /^このクリーチャーが出た時、クリーチャーを好きな数、自分の墓地から出す。その後、相手はクリーチャーを好きな数、自身の墓地から出す。これらのクリーチャーが出ることによって起こる効果やルールはすべて無視する$/,
    () => ({
      abilities: [
        {
          when: 'onSummon',
          effects: (['self', 'opponent'] as const).map((owner) => ({ type: 'move' as const, target: { owner, zone: 'graveyard' as const, count: 99, upTo: true, chooser: 'owner' as const, filter: { cardType: 'creature' as const } }, to: 'battle' as const, silent: true })),
        },
      ],
    }),
  ],
  [
    /^(自分の山札の上から\d+枚を見る。.+?)。こうして(光|水|闇|火|自然)または(光|水|闇|火|自然)のカードを表向きにしたら、クリーチャーを1体選び、持ち主の手札に戻してもよい$/,
    (m, kind) =>
      tail(m[1], kind, () => [{ type: 'conditional', condition: { type: 'chosenMatches', filter: { civilizations: [CIV[m[2]], CIV[m[3]]] } }, then: [{ type: 'optional', effects: [{ type: 'move', target: { owner: 'any', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, to: 'hand' }] }] }]),
  ],
  [
    /^このクリーチャーが出た時、自分のマナゾーンにあるカードと同じ文明を持つ、コスト(\d+)以下のドラグハート・ウエポンを1つ、自分の超次元ゾーンから出し、このクリーチャーに装備する$/,
    (m) => ({ abilities: [{ when: 'onSummon', effects: [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, element: true, filter: { typeLabelIncludes: 'ウエポン', maxCost: Number(m[1]), sharesCivOwnerMana: true } }, to: 'battle' }] }] }),
  ],
  [
    /^各ターンに1度、自分の超次元ゾーンからカードを実行してもよい。それがウエポンなら、自分のクリーチャーに装備する$/,
    () => ({ statics: [{ type: 'grantAltPlay', oncePerTurn: true, alt: { name: '超次元ゾーンから実行', from: 'hyperspatial' } }] }),
  ],
  [/^自分の超次元ゾーンからカードを実行する時、自分のマナゾーンにあるカードをすべての文明を持つかのようにタップしてもよい$/, () => ({ statics: [{ type: 'manaAllCivs', zone: 'hyperspatial' }] })],
  [
    /^自分のクリーチャーを\[([a-z]+)(\d+)\]支払って召喚してもよい。そうしたら、このターンの終わりに、そのクリーチャーをバトルゾーンから自分の超次元ゾーンに置く$/,
    (m) => ({ statics: [{ type: 'grantAltPlay', filter: { cardType: 'creature' }, alt: { name: `${m[2]}コストで召喚（終わりに超次元へ）`, ...parseMark(m[1], m[2]), endOfTurn: 'hyperspatial' } }] }),
  ],
  [
    /^自分のクリーチャーを1体選ぶ。次の自分のターンのはじめまで、そのクリーチャーに「ブロッカー」と「スピードアタッカー」を与え、それは破壊されない。このターン、そのクリーチャーの最初の攻撃の終わりに、そのクリーチャーをアンタップする$/,
    () => {
      const it = { owner: 'self', zone: 'battle', count: 1, ref: 'chosen' } as const;
      return onCast([
        { type: 'choose', target: { owner: 'self', zone: 'battle', count: 1, filter: { cardType: 'creature' } } },
        { type: 'grantKeyword', target: it, keywords: { blocker: true, speedAttacker: true, indestructible: true }, untilNextTurn: true },
        { type: 'grantKeyword', target: it, keywords: { untapAtFirstAttackEnd: true } },
      ]);
    },
  ],
  [
    /^自分のコスト(\d+)以上の進化クリーチャーが攻撃する時、このクリーチャーを\[([a-z]+)(\d+)\]支払って召喚してもよい$/,
    (m) => {
      const mark = parseMark(m[2], m[3]);
      return { handTriggers: [{ when: 'ownAttack', filter: { minCost: Number(m[1]), cardType: 'evolution' }, payMana: { amount: mark.cost, civs: mark.civilizations } }] };
    },
  ],
  [/^多色ではない、クリーチャーの能力と呪文の効果を無視する$/, () => ({ statics: [{ type: 'ignoreAbilities', who: 'both', filter: { not: { multicolor: true } }, spells: true }] })],
  [/^相手の、?クリーチャーの能力または呪文によって、自分の手札は捨てられない$/, () => ({ statics: [{ type: 'handProtected' }] })],
  [/^相手のクリーチャーの「ブレイカー」能力を無視する$/, () => ({ statics: [{ type: 'ignoreBreakers' }] })],
];

// ───── 2026-12-22 追加分 ─────
PATTERNS.push(
  // 「こうしてXを捨てた／手札に戻した／表向きにした／シールド化したら、〜」：直前の効果で動かしたカードが条件に合えば
  [
    /^(.+?)。こうして(.+?)(?:を|に)(?:捨てた|手札に戻した|表向きにした|シールド化した)ら、(.+)$/,
    (m, kind) => {
      const filter = filterOf(m[2]);
      const then = body(m[3].replace('もう1枚引く', '1枚引く'), kind);
      if (!filter || !then) return undefined;
      return tail(m[1], kind, () => [{ type: 'conditional', condition: { type: 'chosenMatches', filter }, then: then.optional ? [{ type: 'optional', effects: then.effects }] : then.effects }]);
    },
  ],
  // ファイナル革命（通常の読み取りが読める文はそちらに任せる）
  [
    /^ファイナル革命:このクリーチャーが「革命チェンジ」によって出た時、そのターンに他の「ファイナル革命」を使っていなければ、(.+)$/,
    (m, kind) => fallback(m[0], kind, () => {
      const num = m[1].match(/^数字を1つ選ぶ。(?:相手の、その数字と同じコストのエレメントをすべて破壊する|その数字と同じコストの相手のエレメントをすべて破壊する)。次の自分のターンのはじめまで、相手はその数字と同じコストのカードを実行できない$/);
      const then: EffectDef[] | undefined = num
        ? [
            { type: 'chooseNumber' },
            { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', element: true, filter: { costIsChosenNumber: true } } },
            { type: 'turnStatic', static: { type: 'cannotUse', who: 'opponent', filter: { costIsChosenNumber: true } }, untilNextTurn: true },
          ]
        : body(m[1], kind)?.effects;
      if (!then) return undefined;
      return {
        abilities: [{ when: 'onSummon', condition: { type: 'enteredByRevolution' }, effects: [{ type: 'conditional', condition: { type: 'not', condition: { type: 'usedThisTurn', key: 'ファイナル革命' } }, then: [{ type: 'markUsed', key: 'ファイナル革命' }, ...then] }] }],
      };
    }),
  ],
  // 「〜表向きにしてもよい。それがXなら出してもよい。こうして出さなければ、それを手札に加える」
  [
    /^(.+表向きにしてもよい。それが.+?なら(?:バトルゾーンに)?出してもよい)。こうして出さなければ、それを手札に加える$/,
    (m, kind) => {
      const r = sub(m[1] + '。', kind);
      if (!r) return undefined;
      let hit = false;
      const abilities = r.abilities.map((a) => ({ ...a, effects: a.effects.map((e) => (e.type === 'lookAtTop' ? ((hit = true), { ...e, restTo: 'hand' as const }) : e)) }));
      return hit ? { abilities } : undefined;
    },
  ],
);

const self1 = (filter: CardFilter): TargetSpec => ({ owner: 'self', zone: 'battle', count: 1, filter });
const statics = (...s: StaticAbility[]): LineDef => ({ statics: s });
const onSummonDo = (effects: EffectDef[]): LineDef => ({ abilities: [{ when: 'onSummon', effects }] });

PATTERNS.push(
  [/^自分の、クリーチャーではないカードの実行コストを(\d+)少なくする。ただしコストは0以下にならない$/, (m) => statics({ type: 'costMod', amount: -Number(m[1]), appliesTo: { owner: 'self', filter: { not: { cardType: 'creature' } } }, minCost: 1 })],
  [/^自分の(.+?)カードを実行する時、自分のマナゾーンにあるカードをすべての文明を持つかのようにタップしてもよい$/, (m) => {
    const filter = filterOf(m[1] + 'カード');
    return filter ? statics({ type: 'manaAllCivs', filter }) : undefined;
  }],
  [/^(.+?クリーチャー)を召喚する時、マナゾーンにあるこのカードをすべての文明を持つかのようにタップしてもよい$/, (m) => {
    const filter = filterOf(m[1]);
    return filter ? statics({ type: 'manaAllCivs', filter, inMana: true }) : undefined;
  }],
  [/^このクリーチャーは、呪文によって相手に選ばれない$/, () => statics({ type: 'grantKeyword', keywords: { untargetableBySpellCost: 999 }, appliesTo: { owner: 'self', onlySelf: true } })],
  [/^この(?:クリーチャー|タマシード)が破壊された時、次の自分のターンのはじめまで、自分のクリーチャー1体は呪文によって相手に選ばれない$/, () => ({
    abilities: [{ when: 'onDestroyed', effects: [{ type: 'grantKeyword', target: self1({ cardType: 'creature' }), keywords: { untargetableBySpellCost: 999 }, untilNextTurn: true }] }],
  })],
  [/^この(?:クリーチャー|タマシード)が出た時、各プレイヤーは自分の手札を(\d+)枚捨てる$/, (m) =>
    onSummonDo((['self', 'opponent'] as const).map((owner) => ({ type: 'move' as const, target: { owner, zone: 'hand' as const, count: Number(m[1]), chooser: 'owner' as const }, to: 'graveyard' as const })))],
  [/^自分のターンに1度、(.+?クリーチャー)を自分の(墓地|マナゾーン)から召喚してもよい$/, (m) => {
    const filter = filterOf(m[1]);
    return filter ? statics({ type: 'summonFromZone', zone: m[2] === '墓地' ? 'graveyard' : 'mana', filter, oncePerTurn: true }) : undefined;
  }],
  [/^(このカードが表向きで自分のシールドゾーンに置かれた時)またはこのクリーチャーが出た時、(.+)$/, (m, kind) => {
    const read = body(m[2], kind);
    return read ? { abilities: [{ when: 'onSummon', ...read }, { when: 'onSelfMoved', movedTo: 'shield', ...read }] } : undefined;
  }],
  // 選択肢ではない単独の文
  [/^相手のマナゾーンのカードの枚数よりコストが大きい相手のクリーチャーが出た時、そのクリーチャーを破壊する$/, () => ({
    abilities: [{ when: 'onOtherSummon', who: 'opponent', filter: { costAboveOwnerMana: true }, effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'event' } }] }],
  })],
  [/^ドラゴンではないクリーチャーは、出たターンに攻撃できない$/, () => statics({ type: 'grantKeyword', keywords: { noAttackOnEnterTurn: true }, appliesTo: { owner: 'any', filter: { not: { race: 'ドラゴン' } } } })],
  [/^自分の「ガードマン」を持つクリーチャーすべてに「スピードアタッカー」と「パワード・ブレイカー」を与え、それらが持つ攻撃できない能力を無視する$/, () => {
    const appliesTo = { owner: 'self' as const, filter: { hasKeyword: 'guardman' as const } };
    return statics({ type: 'grantKeyword', keywords: { speedAttacker: true, poweredBreaker: true }, appliesTo }, { type: 'ignoreAttackLocks', appliesTo });
  }],
  [/^相手のクリーチャーが出た時またはアンタップした時、次の自分のターンのはじめまで、そのクリーチャーは攻撃できない$/, (_m, kind) => {
    const r = sub('相手のクリーチャーが出た時、次の自分のターンのはじめまで、そのクリーチャーは攻撃できない。', kind);
    return r ? { abilities: [...r.abilities, ...r.abilities.map((a) => ({ ...a, when: 'onOtherUntap' as const }))] } : undefined;
  }],
  [/^各ターンに1度、自分の他のクリーチャーが出た時、そのクリーチャーのパワーを\+(\d+)し、「スピードアタッカー」と「パワード・ブレイカー」を与えてもよい$/, (m) => ({
    abilities: [{
      when: 'onOtherSummon', who: 'self', oncePerTurn: true, optional: true,
      effects: [
        { type: 'powerMod', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'event' }, amount: Number(m[1]), untilLeave: true },
        { type: 'grantKeyword', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'event' }, keywords: { speedAttacker: true, poweredBreaker: true } },
      ],
    }],
  })],
  // コスト軽減（シールドに表向きのカードがあれば）
  [/^自分のシールドゾーンに表向きのカードがあれば、このクリーチャーの召喚コストを(\d+)少なくする$/, (m) => ({ condCost: { amount: Number(m[1]), condition: faceUpShield } })],
  [/^自分の(.+?)カードを実行するコストを(\d+)少なくする。自分のシールドゾーンに表向きのカードがあれば、追加で(\d+)少なくする。ただしコストは0以下にならない$/, (m) => {
    const filter = filterOf(m[1] + 'カード');
    if (!filter) return undefined;
    const base = { type: 'costMod' as const, appliesTo: { owner: 'self' as const, filter }, minCost: 1 };
    return statics({ ...base, amount: -Number(m[2]) }, { ...base, amount: -Number(m[3]), condition: faceUpShield });
  }],
);

PATTERNS.push(
  [/^カードがどこからでも相手の墓地に置かれた時、カードを(\d+)枚引いてもよい$/, (m) => ({ abilities: [{ when: 'onGravePut', who: 'opponent', optional: true, effects: [{ type: 'draw', count: Number(m[1]) }] }] })],
  [/^各ターン、自分の各(.+?)の最初の攻撃の終わりに、そのクリーチャーをアンタップする$/, (m) => statics({ type: 'grantKeyword', keywords: { untapAtFirstAttackEnd: true }, appliesTo: { owner: 'self', filter: { race: m[1] } } })],
  [/^このクリーチャーを\[([a-z]+)(\d+)\]支払って召喚してもよい。そうしたら、このクリーチャーが出た時、自分のクリーチャーを(\d+)体手札に戻す$/, (m) => ({
    altPlays: [{ name: `${m[2]}コストで召喚（出た時に手札に戻す）`, ...parseMark(m[1], m[2]), then: [{ type: 'move', target: self1({ cardType: 'creature' }), to: 'hand' }] }],
  })],
  [/^このクリーチャーが出た時または攻撃する時、相手のパワー(\d+)のクリーチャーを1体選び、破壊する$|^このクリーチャーが出た時、相手のパワー(\d+)のクリーチャーを1体選び、破壊する$/, (m) => {
    const power = Number(m[1] ?? m[2]);
    return onSummonDo([{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature', minPower: power, maxPower: power } } }]);
  }],
  [/^自分の手札の枚数以下のコストを持つ相手のクリーチャーをすべて、持ち主の手札に戻す$/, () => onCast([bounceByHand])],
  [/^(カードを\d+枚引く)。その後、自分の手札の枚数以下のコストを持つ相手のクリーチャーをすべて、持ち主の手札に戻す$/, (m, kind) => tail(m[1], kind, () => [bounceByHand])],
  [/^このG城が表向きで自分のシールドゾーンを離れた時、自分の山札の上から(\d+)枚を表向きでシールド化する$/, (m) => ({
    abilities: [{ when: 'onSelfMoved', movedFrom: 'shield', effects: [{ type: 'addShieldFromDeck', count: Number(m[1]), faceUp: true }] }],
  })],
  [/^このクリーチャーが出た時、自分のシールドゾーンにあるカードを(\d+)枚表向きにしてもよい$/, (m) =>
    onSummonDo([{ type: 'flipShieldFace', target: { owner: 'self', zone: 'shield', count: Number(m[1]), upTo: true, filter: { faceUp: false } } }])],
  [/^好きな枚数の(.+?)カードを、自分の墓地からマナゾーンに置く$/, (m) => {
    const filter = filterOf(m[1] + 'カード');
    return filter ? onCast([{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 99, upTo: true, filter }, to: 'mana' }]) : undefined;
  }],
  [/^自分のクリーチャー1体の、攻撃する時にトリガーする能力を1つ使う$/, () => onCast([{ type: 'useAbilityOf', target: self1({ cardType: 'creature' }), when: 'onAttack' }])],
  [/^このクリーチャーが攻撃する時、相手はバトルゾーンまたはマナゾーンにある自身の表向きのカードを合計(\d+)枚選び、墓地に置く$/, (m) => ({
    abilities: [{ when: 'onAttack', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', extraZones: ['mana'], allCards: true, count: Number(m[1]), chooser: 'owner', filter: { faceDown: false } }, to: 'graveyard' }] }],
  })],
  [/^コスト(\d+)以下の、タマシードと(.+?)を最大1つずつ、自分のマナゾーンまたは墓地から出す$/, (m) =>
    onCast([{ cardType: 'tamaseed' as const }, { race: m[2] }].map((f) => ({ type: 'move' as const, target: { owner: 'self' as const, zone: 'mana' as const, extraZones: ['graveyard' as const], count: 1, upTo: true, element: true, filter: { ...f, maxCost: Number(m[1]) } }, to: 'battle' as const })))],
  [/^このクリーチャーが出た時、自分の山札の上から(\d+)枚を表向きにする。その中から、呪文と(.+?)カードをすべて手札に加え、残りを好きな順序で山札の下に置く$/, (m) =>
    onSummonDo([{ type: 'lookAtTop', count: Number(m[1]), pickCount: Number(m[1]), pickAll: true, pickFilter: { anyOf: [{ cardType: 'spell' }, { race: m[2] }] }, pickTo: 'hand', restTo: 'deckBottom' }])],
  [/^このクリーチャーが攻撃する時、自分の山札をシャッフルし、その後、上から1枚を表向きにする。それが(.+?)なら(?:バトルゾーンに)?出してもよい。それ以外ならマナゾーンに置く$/, (m) => ({
    abilities: [{ when: 'onAttack', effects: [{ type: 'shuffleDeck' }, { type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: { race: m[1] }, pickTo: 'battle', restTo: 'mana' }] }],
  })],
  [/^相手のターンのはじめに、相手の手札を見てクリーチャーを1体選ぶ。相手はそれを(?:バトルゾーンに)?出してもよい$/, () => ({
    abilities: [{ when: 'onTurnStart', who: 'opponent', effects: [
      { type: 'choose', target: { owner: 'opponent', zone: 'hand', count: 1, filter: { cardType: 'creature' } } },
      { type: 'opponentMay', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: 1, ref: 'chosen' }, to: 'battle' }] },
    ] }],
  })],
  [/^このクリーチャーが召喚によって出た時、各プレイヤーはバトルゾーンと墓地にある自身のカードをすべて超次元ゾーンに置く。その後、自分はカードを(\d+)枚まで引く$/, (m) => ({
    abilities: [{ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [
      { type: 'move', target: { owner: 'any', zone: 'battle', extraZones: ['graveyard'], allCards: true, count: 'all' }, to: 'hyperspatial' },
      { type: 'draw', count: Number(m[1]), upTo: true },
    ] }],
  })],
);
const bounceByHand: EffectDef = { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature', maxCostCount: { who: 'self', zone: 'hand' } } }, to: 'hand' };

export function patternLineDef(line: string, kind: Kind): LineDef | undefined {
  // 「龍マナ武装5：」は名前だけで、条件は後ろの文に書いてある
  const key = line.replace(/^龍?マナ武装\d+[:：]/, '');
  for (const [re, build] of PATTERNS) {
    const m = key.match(re);
    if (m) {
      const def = build(m, kind);
      if (def) return def;
    }
  }
  return undefined;
}

// ───── 2026-12-22 依頼の115文（誘発の言い方 × 本文）─────

type Eff = { effects: EffectDef[]; optional?: boolean };
type Trig = Omit<TriggeredAbility, 'effects'>[];
const NUM = (s: string) => Number(s);
const own = (count: number | 'all', filter?: CardFilter, more: Partial<TargetSpec> = {}): TargetSpec => ({ owner: 'self', zone: 'battle', count, ...(filter ? { filter } : {}), ...more });
const opp = (count: number | 'all', filter?: CardFilter, more: Partial<TargetSpec> = {}): TargetSpec => ({ ...own(count, filter, more), owner: 'opponent' });
const chosen = (owner: 'self' | 'opponent' | 'any' = 'any'): TargetSpec => ({ owner, zone: 'battle', count: 'all', ref: 'chosen' });
const creature: CardFilter = { cardType: 'creature' };
const EV = (zone: TargetSpec['zone'], extraZones?: TargetSpec['zone'][]): TargetSpec => ({ owner: 'self', zone, count: 'all', ref: 'event', ...(extraZones ? { extraZones } : {}) });
const eff = (...effects: EffectDef[]): Eff => ({ effects });
const may = (...effects: EffectDef[]): Eff => ({ effects, optional: true });
const sealSelf: EffectDef = { type: 'seal', target: { owner: 'self', zone: 'battle', count: 'all', element: true, filter: { selfOnly: true } } };

/** 誘発の後ろの本文（textParser では読めない形だけ。読めなければ body に任せる） */
const BODIES30: [RegExp, (m: M, kind: Kind) => Eff | null][] = [
  [/^自分の山札の上から(\d+)枚を裏向きでこのシールドの下に置く$/, (m) => eff({ type: 'deckTopTo', count: NUM(m[1]), to: 'under' })],
  [/^そのターン、このクリーチャーのパワーを2倍にする$/, () => eff({ type: 'powerMod', target: 'self', amount: 0, double: true })],
  [/^相手のクリーチャーを1体選ぶ。相手はそのクリーチャーを、破壊するか山札の上に置く$/, () => eff(
    { type: 'choose', target: opp(1, creature) },
    { type: 'ownerChoose', options: [{ label: '破壊する', effects: [{ type: 'destroy', target: chosen() }] }, { label: '山札の上に置く', effects: [{ type: 'move', target: chosen(), to: 'deckTop' }] }] },
  )],
  [/^エレメントが(\d+)つ以上あれば、(.+)$/, (m, kind) => {
    const b = readBody(m[2], kind);
    return b && eff({ type: 'conditional', condition: { type: 'compare', left: { who: 'any', zone: 'battle', withPermanents: true }, op: '>=', right: NUM(m[1]) }, then: b.effects });
  }],
  [/^すべてのエレメントを破壊する$/, () => eff({ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', element: true } })],
  [/^(?:自分は)?カードを(\d+)枚引いてもよい$/, (m) => may({ type: 'draw', count: NUM(m[1]) })],
  [/^そのカードを自分の墓地から手札に戻してもよい$/, () => may({ type: 'move', target: EV('graveyard'), to: 'hand' })],
  [/^そのカードをマナゾーンに置いてもよい$/, () => may({ type: 'move', target: EV('hand', ['graveyard']), to: 'mana' })],
  [/^そのクリーチャーを破壊する$/, () => eff({ type: 'destroy', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'event' } })],
  [/^その(?:クリーチャー|カード)を自分の墓地から裏向きでこのシールドの下に置いてもよい$/, () => may({ type: 'move', target: EV('graveyard'), to: 'under' })],
  [/^このG城を墓地に置いてもよい。そうしたら、コスト(\d+)以下のメカ・クリーチャーを1体、自分の手札から出してもよい。このターン、こうして出したクリーチャーに「ブロッカー」と「スレイヤー」を与える$/, (m) => may(
    { type: 'move', target: { owner: 'self', zone: 'shield', count: 'all', filter: { selfOnly: true } }, to: 'graveyard' },
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { cardType: 'creature', race: 'メカ', maxCost: NUM(m[1]) } }, to: 'battle', grant: { keywords: { blocker: true, slayer: true } } },
  )],
  [/^相手のクリーチャーを1体選んでもよい。その2体をバトルさせる$/, () => eff({ type: 'fight', target: opp(1, creature, { upTo: true }), fighter: 'event' })],
  [/^このターン、自分のクリーチャー1体に「スレイヤー」を与える。このターン、そのクリーチャーが破壊された時、自分はカードを(\d+)枚引く$/, (m) => eff(
    { type: 'grantKeyword', target: own(1, creature), keywords: { slayer: true } },
    { type: 'drawWhenDestroyed', target: chosen('self'), draw: NUM(m[1]) },
  )],
  [/^自分の山札の上から1枚を(?:表向きにする|見る)。(?:それが)?コスト(\d+)以下のクリーチャーなら、?(?:バトルゾーンに)?出してもよい。こうして出さなければ、(?:それを)?(山札の下に置く|手札に加える)$/, (m) => eff(
    { type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: { cardType: 'creature', maxCost: NUM(m[1]) }, pickTo: 'battle', restTo: m[2] === '手札に加える' ? 'hand' : 'deckBottom' },
  )],
  [/^自分の山札の上から1枚を表向きにする。それが(.+?)・カードなら手札に加え、それ以外なら墓地に置く$/, (m) => eff(
    { type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: { race: m[1] }, pickTo: 'hand', mustPick: true, restTo: 'graveyard' },
  )],
  [/^自分の山札の上から(\d+)枚を表向きにする。その中から「ブロッカー」を持つクリーチャーと呪文をすべて手札に加え、残りを好きな順序で山札の下に置く$/, (m) => eff(
    { type: 'lookAtTop', count: NUM(m[1]), pickCount: NUM(m[1]), pickAll: true, pickFilter: { anyOf: [{ cardType: 'creature', hasKeyword: 'blocker' }, { cardType: 'spell' }] }, pickTo: 'hand', restTo: 'deckBottom' },
  )],
  [/^自分の墓地にあるカードと同じ枚数のカードを、自分の山札の上から墓地に置いてもよい$/, () => may({ type: 'repeat', per: { who: 'self', zone: 'graveyard' }, unit: 1, effects: [{ type: 'deckTopTo', count: 1, to: 'graveyard' }] })],
  [/^相手のコスト(\d+)以下のエレメントを1つ選び、それをシールド化または破壊する$/, (m) => eff(
    { type: 'choose', target: opp(1, { maxCost: NUM(m[1]) }, { element: true }) },
    { type: 'chooseOne', options: [{ label: 'シールド化する', effects: [{ type: 'move', target: chosen('opponent'), to: 'shield' }] }, { label: '破壊する', effects: [{ type: 'destroy', target: chosen('opponent') }] }] },
  )],
  [/^自分の山札の上から(\d+)枚をマナゾーンに置き、その後、カードを(\d+)枚、自分のマナゾーンから超次元ゾーンに置く$/, (m) => eff(
    { type: 'deckTopTo', count: NUM(m[1]), to: 'mana' },
    { type: 'move', target: { owner: 'self', zone: 'mana', count: NUM(m[2]) }, to: 'hyperspatial' },
  )],
  [/^カードを(\d+)枚引き、自分の手札を(\d+)枚捨てる。こうして捨てたカードよりコストが小さい相手のクリーチャーを1体選び、破壊してもよい$/, (m) => eff(
    { type: 'draw', count: NUM(m[1]) },
    { type: 'move', target: { owner: 'self', zone: 'hand', count: NUM(m[2]) }, to: 'graveyard' },
    { type: 'destroy', target: opp(1, { cardType: 'creature', ltCostOfChosen: true }, { upTo: true }) },
  )],
  [/^プレイヤーを1人選び、そのプレイヤーの墓地を持ち主の超次元ゾーンに置いてもよい$/, () => may({
    type: 'chooseOne',
    options: (['self', 'opponent'] as const).map((owner) => ({ label: owner === 'self' ? '自分の墓地' : '相手の墓地', effects: [{ type: 'move' as const, target: { owner, zone: 'graveyard' as const, count: 'all' as const }, to: 'hyperspatial' as const }] })),
  })],
  [/^自分の山札の上から1枚を見る。その後、コスト(\d+)以下のドラゴン・クリーチャーを1体、自分の山札の上または超次元ゾーンから出してもよい$/, (m) => {
    const filter: CardFilter = { cardType: 'creature', race: 'ドラゴン', maxCost: NUM(m[1]) };
    return eff({
      type: 'chooseOne',
      options: [
        { label: '山札の上を見て出す', effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickFilter: filter, pickTo: 'battle', restTo: 'top' }] },
        { label: '超次元ゾーンから出す', effects: [{ type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 1, upTo: true, filter }, to: 'battle' }] },
      ],
    });
  }],
  [/^自分の山札の上から(\d+)枚を超次元ゾーンに置いてもよい$/, (m) => may({ type: 'deckTopTo', count: NUM(m[1]), to: 'hyperspatial' })],
  [/^自分のクリーチャーを1体選ぶ。次の自分のターンのはじめまで、自分はそれよりパワーが小さいクリーチャーに攻撃されない$/, () => eff({ type: 'choose', target: own(1, creature) }, { type: 'protectBelowChosen' })],
  [/^これに封印を(\d+)つ付ける$/, (m) => eff(...Array.from({ length: NUM(m[1]) }, () => sealSelf))],
  [/^このタマシードの封印を(\d+)つ墓地に置く$/, (m) => eff({ type: 'removeOwnSeals', count: NUM(m[1]), self: true })],
  [/^このタマシードを破壊し、その後、(光|水|闇|火|自然)のクリーチャーを1体自分の墓地から出す$/, (m) => eff(
    { type: 'selfAction', action: 'destroy' },
    { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { cardType: 'creature', civilization: CIV[m[1]] } }, to: 'battle' },
  )],
  [/^跳次元召喚(\d+)する$/, (m) => eff({ type: 'warpSummon', maxCost: NUM(m[1]) })],
  [/^そのクリーチャーのコスト以下の、(光|水|闇|火|自然)または(光|水|闇|火|自然)のクリーチャーを1体、自分の手札または超次元ゾーンから出してもよい$/, (m) => eff(
    { type: 'move', target: { owner: 'self', zone: 'hand', extraZones: ['hyperspatial'], count: 1, upTo: true, filter: { cardType: 'creature', civilizations: [CIV[m[1]], CIV[m[2]]], subjectRel: { stat: 'cost', cmp: 'le' } } }, to: 'battle' },
  )],
  [/^次の中から1回選んでもよい。?▶カードを(\d+)枚引く。?▶相手は自身の手札を(\d+)枚選び、捨てる$/, (m) => may({
    type: 'chooseOne',
    options: [
      { label: `カードを${m[1]}枚引く`, effects: [{ type: 'draw', count: NUM(m[1]) }] },
      { label: `相手は手札を${m[2]}枚捨てる`, effects: [{ type: 'move', target: { owner: 'opponent', zone: 'hand', count: NUM(m[2]), chooser: 'owner' }, to: 'graveyard' }] },
    ],
  })],
  [/^次の自分のターンのはじめまで、自分のクリーチャーすべてのハイパーモードを解放する$/, () => eff({ type: 'unlockHyper', target: own('all', creature) })],
  [/^数字を1つ選ぶ。次の自分のターンのはじめまで、相手はその数字と同じコストの呪文を唱えられず、同じコストの相手のクリーチャーは攻撃もブロックもできない$/, () => eff(
    { type: 'chooseNumber' },
    { type: 'turnStatic', untilNextTurn: true, static: { type: 'cannotCast', who: 'opponent', filter: { costIsChosenNumber: true } } },
    { type: 'turnStatic', untilNextTurn: true, static: { type: 'grantKeyword', keywords: { cannotAttack: true, cannotBlock: true }, appliesTo: { owner: 'opponent', filter: { costIsChosenNumber: true } } } },
  )],
  [/^カードを(\d+)枚引く。その後、自分の手札の枚数以下のコストを持つエレメントを1つ、自分の手札からコストを支払わずに実行してもよい$/, (m) => eff(
    { type: 'draw', count: NUM(m[1]) },
    { type: 'optional', effects: [{ type: 'playFromHandFree', maxCostHandSize: true }] },
  )],
  [/^自分の、表向きのカードを含まないシールドを(\d+)つ手札に加える。その「S・トリガー」は使えない。その後、自分の手札を(\d+)枚、表向きでシールド化する$/, (m) => eff(
    { type: 'move', target: { owner: 'self', zone: 'shield', count: NUM(m[1]), filter: { noFaceUpShield: true } }, to: 'hand' },
    { type: 'move', target: { owner: 'self', zone: 'hand', count: NUM(m[2]) }, to: 'shield', faceUp: true },
  )],
  [/^自分の墓地から山札の下に置いてもよい。そうしたら、コスト(\d+)以下の(.+?)クリーチャーを1体、自分の墓地から出す$/, (m) => may(
    { type: 'selfAction', action: 'deckBottom' },
    { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { cardType: 'creature', race: m[2], maxCost: NUM(m[1]) } }, to: 'battle' },
  )],
  [/^自分の手札を(\d+)枚、表向きまたは裏向きでシールド化してもよい$/, (m) => may({
    type: 'chooseOne',
    options: [true, false].map((faceUp) => ({ label: faceUp ? '表向きでシールド化' : '裏向きでシールド化', effects: [{ type: 'move' as const, target: { owner: 'self' as const, zone: 'hand' as const, count: NUM(m[1]) }, to: 'shield' as const, faceUp }] })),
  })],
  [/^そのクリーチャーは自分の他のシールドを(\d+)つブレイクしてもよい。そうしたら、このターン、自分のクリーチャー1体に「スピードアタッカー」を与える$/, (m) => may(
    { type: 'breakShields', count: NUM(m[1]), self: true, excludeSource: true, ownerPicks: true },
    { type: 'grantKeyword', target: own(1, creature), keywords: { speedAttacker: true } },
  )],
];

/** 「A。その後、B」を前後に分けて読む（任意の方は optional にまとめる） */
const wrap = (e: Eff): EffectDef[] => (e.optional ? [{ type: 'optional', effects: e.effects }] : e.effects);
BODIES30.push(
  [/^相手の、「ブロッカー」を持つクリーチャーまたはパワー(\d+)以下のクリーチャーを1体選び、破壊する$/, (m) => eff(
    { type: 'destroy', target: opp(1, { cardType: 'creature', anyOf: [{ hasKeyword: 'blocker' }, { maxPower: NUM(m[1]) }] }) },
  )],
  [/^相手の、自分のクリーチャーの数以下のコストを持つクリーチャーを1体選び、持ち主のマナゾーンに置いてもよい$/, () => may(
    { type: 'move', target: opp(1, { cardType: 'creature', maxCostCount: { who: 'self', zone: 'battle', filter: creature } }), to: 'mana' },
  )],
  [/^次の自分のターンのはじめまで、そのクリーチャーは離れない。その後、カードを(\d+)枚引く$/, (m) => eff(
    { type: 'grantKeyword', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'event' }, keywords: { cannotLeave: true }, untilNextTurn: true },
    { type: 'draw', count: NUM(m[1]) },
  )],
  [/^(.+?)。その後、((?:自分の手札を|相手の、自分の).+)$/, (m, kind) => {
    const a = readBody(m[1], kind);
    const b = a && readBody(m[2], kind);
    return a && b ? eff(...wrap(a), ...wrap(b)) : null;
  }],
);

function readBody(text: string, kind: Kind): Eff | null {
  for (const [re, f] of BODIES30) {
    const m = text.match(re);
    if (m) return f(m, kind);
  }
  return body(text, kind === 'spell' ? 'spell' : 'creature');
}

const castlePlaced: Trig = [{ when: 'onSelfMoved', movedTo: 'shield', faceUp: true }];
const castleLeft: Trig = [{ when: 'onSelfMoved', movedFrom: 'shield', faceUp: true }];
const ownEnter: Trig = [{ when: 'onSummon', who: 'self' }, { when: 'onOtherSummon', who: 'self' }];
const ownAttack: Trig = [{ when: 'onAttack' }, { when: 'onOtherAttack', who: 'self' }];
/** 誘発の言い方（「、」の前まで）→ 誘発 */
const TRIGGERS30: [RegExp, (m: M) => Trig][] = [
  [/^カードが自分のシールドゾーンに表向きで置かれた時/, () => [{ when: 'onShieldAdded', who: 'self', filter: { faceUp: true } }]],
  [/^このG城が表向きで、?自分のシールドゾーンに置かれた時または離れた時/, () => [...castlePlaced, ...castleLeft]],
  [/^このG城が表向きで自分のシールドゾーンに置かれた時、または各ターンはじめて自分のクリーチャーが攻撃する時/, () => [...castlePlaced, { when: 'onOtherAttack', who: 'self', oncePerTurn: true }]],
  [/^このG城が表向きで自分のシールドゾーンに置かれた時、または自分のターンのはじめに/, () => [...castlePlaced, { when: 'onTurnStart' }]],
  [/^このG城が表向きで自分のシールドゾーンに置かれた時/, () => castlePlaced],
  [/^このシールドが表向きで離れた時/, () => castleLeft],
  [/^このクリーチャーがアンタップした時/, () => [{ when: 'onUntap' }]],
  [/^このクリーチャーがブロックされた時/, () => [{ when: 'onBlocked' }]],
  [/^このクリーチャーが破壊された時/, () => [{ when: 'onDestroyed' }]],
  [/^このクリーチャーが離れた時/, () => [{ when: 'onLeave' }]],
  [/^このクリーチャーが攻撃の終わりに|^このクリーチャーの攻撃の終わりに/, () => [{ when: 'onAttackEnd' }]],
  [/^このクリーチャーが出た時または攻撃する時/, () => [{ when: 'onSummon' }, { when: 'onAttack' }]],
  [/^このクリーチャーが出た時、または自分のターンのはじめに/, () => [{ when: 'onSummon' }, { when: 'onTurnStart' }]],
  [/^このクリーチャーが攻撃する時または離れた時/, () => [{ when: 'onAttack' }, { when: 'onLeave' }]],
  [/^このクリーチャーが攻撃する時/, () => [{ when: 'onAttack' }]],
  [/^このクリーチャーが「D・D・D」によって出た時/, () => [{ when: 'onSummon', condition: { type: 'selfEnteredByAlt', name: 'D・D・D' } }]],
  [/^このクリーチャーが出た時/, () => [{ when: 'onSummon' }]],
  [/^このタマシードが出た時/, () => [{ when: 'onSummon' }]],
  [/^このタマシードの封印がすべて外れた時/, () => [{ when: 'onSealsCleared' }]],
  [/^自分のクリーチャーがマナゾーンから出た時/, () => ownEnter.map((t) => ({ ...t, condition: { type: 'entry' as const, from: ['mana' as const] } }))],
  [/^自分のクリーチャーが破壊された時/, () => [{ when: 'onOtherDestroyed', who: 'self' }]],
  [/^自分のターンに自分がカードを引いた時/, () => [{ when: 'onDraw', who: 'self', duringTurn: 'self' }]],
  [/^相手のクリーチャーが攻撃する時/, () => [{ when: 'onOtherAttack', who: 'opponent' }]],
  [/^自分のターンに相手のクリーチャーがタップした時/, () => [{ when: 'onOtherTap', who: 'opponent', duringTurn: 'self' }]],
  [/^各ターンはじめて、カードがどこからでも相手の墓地に置かれた時/, () => [{ when: 'onGravePut', who: 'opponent', oncePerTurn: true }]],
  [/^自分の封印が墓地に置かれた時/, () => [{ when: 'onGravePut', who: 'self', movedFrom: 'seal' }]],
  [/^カードが自分のシールドゾーンから手札または墓地に置かれた時/, () => [{ when: 'onShieldLeft', who: 'self' }]],
  [/^相手のターンはじめに/, () => [{ when: 'onTurnStart', who: 'opponent' }]],
  [/^相手のターン中に、自分のクリーチャーが出た時/, () => ownEnter.map((t) => ({ ...t, duringTurn: 'opponent' as const }))],
  [/^自分のターン中、はじめて相手が自身の手札を捨てた時/, () => [{ when: 'onDiscard', who: 'opponent', duringTurn: 'self', oncePerTurn: true }]],
  [/^各ターンに1度、自分のコマンドが出た時/, () => ownEnter.map((t) => ({ ...t, filter: { race: 'コマンド' }, oncePerTurn: true, onceKey: 'cmd' }))],
  [/^各ターンに1度、自分のクリーチャーが出た時/, () => ownEnter.map((t) => ({ ...t, oncePerTurn: true, onceKey: 'enter' }))],
  [/^自分のクリーチャーが出た時/, () => ownEnter],
  [/^自分のターンのはじめに/, () => [{ when: 'onTurnStart' }]],
  [/^自分のターンの終わりに/, () => [{ when: 'onTurnEnd' }]],
  [/^相手のターンの終わりに/, () => [{ when: 'onTurnEnd', who: 'opponent' }]],
  [/^各ターンに1度、自分のクリーチャーが攻撃する時/, () => ownAttack.map((t) => ({ ...t, oncePerTurn: true, onceKey: 'attack' }))],
  [/^各ターンに1度、自分の手札を捨てた時/, () => [{ when: 'onDiscard', who: 'self', oncePerTurn: true }]],
  [/^各ターンに1度、クリーチャーが出た時/, () => [{ when: 'onSummon' }, { when: 'onOtherSummon' }].map((t) => ({ ...(t as Trig[number]), oncePerTurn: true, onceKey: 'enter' }))],
  [/^相手のターンに、相手が自身のマナゾーンのカードをタップせずにカードを実行した時/, () => [
    { when: 'onOtherSummon', who: 'opponent', freeEntryOnly: true, elements: true, duringTurn: 'opponent' },
    { when: 'onSpellCast', who: 'opponent', freeEntryOnly: true, duringTurn: 'opponent' },
  ]],
];

/** 通常の読み取りが読めるが、指している物を取り違える本文 */
const MISREAD = /そのカードをマナゾーンに置いてもよい$/;
// 通常の読み取りを先に試し、読めない文だけをここで読む（読み直しで同じ文に戻った時は飛ばす）
const reading = new Set<string>();
function fallback(key: string, kind: Kind, read: () => LineDef | undefined): LineDef | undefined {
  if (reading.size >= 3 || reading.has(key)) return undefined; // 読み直しで文が少しずつ変わっても止める
  reading.add(key);
  try {
    return !MISREAD.test(key) && sub(key, kind) ? undefined : read();
  } finally {
    reading.delete(key);
  }
}
function triggeredInner(key: string): LineDef | undefined {
  for (const [re, f] of TRIGGERS30) {
    const m = key.match(re);
    if (!m || key[m[0].length] !== '、') continue;
    const read = readBody(key.slice(m[0].length + 1), 'creature');
    if (!read) continue;
    return { abilities: f(m).map((t) => ({ ...t, ...read })) };
  }
  return undefined;
}

const st = (...statics: StaticAbility[]): LineDef => ({ statics });
const self: StaticAbility & { type: 'grantKeyword' } = { type: 'grantKeyword', keywords: {}, appliesTo: { owner: 'self', onlySelf: true } };
const awaken: EffectDef = { type: 'flipSelf', to: 'back' };
const awakenIf = (when: Omit<TriggeredAbility, 'effects'>[], condition?: import('./types').Condition): LineDef => ({
  abilities: when.map((w) => ({ ...w, effects: condition ? [{ type: 'conditional' as const, condition, then: [awaken] }] : [awaken] })),
});

/** 1文まるごとの形 */
const LINES30: [RegExp, (m: M, kind: Kind) => LineDef | undefined][] = [
  [/^このクリーチャーの攻撃先は変更されない$/, () => ({ keywords: { fixedTarget: true } })],
  [/^ドラゴン・ワールド・ブレイカー$/, () => ({
    keywords: { breaker: 99 },
    abilities: [{ when: 'onBeforeBreak', effects: [{ type: 'chooseOne', options: [
      { label: '山札の上から1枚をシールド化する', effects: [{ type: 'deckTopTo', count: 1, to: 'shield' }] },
      { label: '表向きにしてシールド1つの上に置く', effects: [{ type: 'deckTopTo', count: 1, to: 'shieldTop' }] },
    ] }] }],
  })],
  [/^(\d+)以上の数字を1つ選ぶ。自分の山札の上から(\d+)枚を表向きにする。その中から、その選んだ数字と同じコストのカードを(\d+)枚手札に加える。残りを好きな順序で山札の下に置く$/, (m) => onCast([
    { type: 'chooseNumber', min: NUM(m[1]) },
    { type: 'lookAtTop', count: NUM(m[2]), pickCount: NUM(m[3]), pickFilter: { costIsChosenNumber: true }, pickTo: 'hand', mustPick: true, restTo: 'deckBottom' },
  ])],
  [/^自分のクリーチャーを1体タップしてもよい。次の自分のターンのはじめまで、そのクリーチャーのパワーを\+(\d+)し、相手のクリーチャーが攻撃するなら、可能ならそのクリーチャーを攻撃する$/, (m) => onCast([
    { type: 'optional', effects: [
      { type: 'choose', target: own(1, { cardType: 'creature', untapped: true }) },
      { type: 'tap', target: chosen('self') },
      { type: 'powerMod', target: chosen('self'), amount: NUM(m[1]), untilNextTurn: true },
      { type: 'grantKeyword', target: chosen('self'), keywords: { attackLure: true }, untilNextTurn: true },
    ] },
  ])],
  [/^クリーチャーを1体選び、このターン、そのパワーを\+(\d+)し、そのクリーチャーは相手プレイヤーを攻撃できない$/, (m) => onCast([
    { type: 'choose', target: { owner: 'any', zone: 'battle', count: 1, filter: creature } },
    { type: 'powerMod', target: chosen(), amount: NUM(m[1]) },
    { type: 'grantKeyword', target: chosen(), keywords: { cannotAttackPlayers: true } },
  ])],
  // 出た時／墓地に置いた魔導具・墓地の枚数でパワーを下げる
  [/^このクリーチャーが出た時、自分の山札の上から(\d+)枚を墓地に置く。その後、相手のクリーチャーを1体選んでもよい。このターン、そのクリーチャーのパワーを、(こうして墓地に置いた(.+?)カード|自分の墓地にあるカード)1枚につき[-−](\d+)する$/, (m) => ({
    abilities: [{ when: 'onSummon', effects: [
      { type: 'deckTopTo', count: NUM(m[1]), to: 'graveyard' },
      { type: 'powerMod', target: opp(1, creature, { upTo: true }), amount: -NUM(m[4]), ...(m[3] ? { perChosen: { race: m[3] } } : { perCount: { who: 'self', zone: 'graveyard' } }) },
    ] }],
  })],
  [/^(.+)。その後、【選んだカードの枚数以下】の相手のクリーチャーを1体選び、破壊してもよい$/, (m, kind) =>
    tail(m[1], kind, () => [{ type: 'destroy', target: opp(1, { cardType: 'creature', maxCostChosenCount: true }, { upTo: true }) }])],
  [/^自分の山札の上から(\d+)枚を見る。それらを1枚ずつ、手札、マナゾーン、墓地、山札の下に置く$/, (m) => onCast([
    { type: 'lookAtTop', count: NUM(m[1]), pickCount: 1, pickTo: 'hand', mustPick: true, more: [{ pickCount: 1, pickTo: 'mana', mustPick: true }, { pickCount: 1, pickTo: 'graveyard', mustPick: true }], restTo: 'deckBottom' },
  ])],
  [/^相手のパワー(\d+)以下のクリーチャーを1体選び、破壊する。自分のマナゾーンに(ツインパクト)カードがあれば、かわりに相手のパワー(\d+)以下のクリーチャーを1体選び、破壊する$/, (m) => onCast([
    { type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'mana', filter: { twinpact: true } }, op: '>=', right: 1 },
      then: [{ type: 'destroy', target: opp(1, { cardType: 'creature', maxPower: NUM(m[3]) }) }],
      else: [{ type: 'destroy', target: opp(1, { cardType: 'creature', maxPower: NUM(m[1]) }) }] },
  ])],
  [/^相手は自身のシールドを(\d+)つ選ぶ。そのシールドをブレイクする$/, (m) => onCast([{ type: 'breakShields', count: NUM(m[1]), ownerPicks: true }])],
  [/^名前が異なる、コスト(\d+)以下のサイキック・クリーチャーを好きな数、自分の超次元ゾーンから出す$/, (m) => onCast([
    { type: 'move', target: { owner: 'self', zone: 'hyperspatial', count: 99, upTo: true, filter: { cardType: 'creature', typeLabelIncludes: 'サイキック', maxCost: NUM(m[1]), distinctNames: true } }, to: 'battle' },
  ])],
  [/^次の中から2回選ぶ。同じものを選んでもよい。?▶相手のエレメントを1つ選び、持ち主の超次元ゾーンに置く。?▶跳次元召喚(\d+)。?▶このターン、自分のクリーチャー1体に「スピードアタッカー」を与え、そのクリーチャーはブロックされない。このターンの終わりに、そのクリーチャーをアンタップする$/, (m) => onCast([
    { type: 'chooseOne', times: 2, options: [
      { label: '相手のエレメントを超次元ゾーンに置く', effects: [{ type: 'move', target: opp(1, undefined, { element: true }), to: 'hyperspatial' }] },
      { label: `跳次元召喚${m[1]}`, effects: [{ type: 'warpSummon', maxCost: NUM(m[1]) }] },
      { label: 'スピードアタッカーとブロックされない', effects: [
        { type: 'grantKeyword', target: own(1, creature), keywords: { speedAttacker: true, unblockable: true } },
        { type: 'atTurnEnd', effects: [{ type: 'untap', target: chosen('self') }] },
      ] },
    ] },
  ])],
  // ── 常在 ──
  [/^自分のクリーチャーすべてに「シールド・セイバー」を与える$/, () => st({ type: 'grantKeyword', keywords: { shieldSaver: true }, appliesTo: { owner: 'self', filter: creature } })],
  [/^相手がクリーチャーを選ぶ時、かわりに自分が選ぶ$/, () => st({ type: 'chooseForOpponent' })],
  [/^相手のエレメントは、実行以外の方法で出ない$/, () => st({ type: 'entryOnlyPlayed', who: 'opponent' })],
  [/^ハイパーモード状態でなければ、このクリーチャーは相手プレイヤーを攻撃できない$/, () => st({ ...self, keywords: { cannotAttackPlayers: true }, condition: { type: 'not', condition: { type: 'selfHyper' } } })],
  [/^封印が付いていれば、このタマシードは離れない$/, () => st({ ...self, keywords: { cannotLeave: true }, condition: { type: 'selfSealed' } })],
  [/^自分の、(.+?)クリーチャーと(.+?)クリーチャーの召喚コストを(\d+)少なくする。ただしコストは0以下にならない$/, (m) =>
    st({ type: 'costMod', amount: -NUM(m[3]), appliesTo: { owner: 'self', filter: { cardType: 'creature', anyOf: [m[1], m[2]].map((r) => ({ race: r.replace(/・$/, '') })) } }, minCost: 1 })],
  [/^自分のクリーチャーがバトルする時、そのバトルの終わりまで、バトルしている相手クリーチャーのパワーを[-−](\d+)する$/, (m) =>
    st({ type: 'powerMod', amount: -NUM(m[1]), appliesTo: { owner: 'opponent' }, battleOnly: true })],
  [/^相手のクリーチャーは、1度につき最大(\d+)つしかシールドをブレイクできない$/, (m) =>
    st({ type: 'grantKeyword', keywords: { maxBreakPerAttack: NUM(m[1]) }, appliesTo: { owner: 'opponent' } })],
  [/^各ターン、相手のクリーチャーがはじめて攻撃する時、可能ならクリーチャーを攻撃する$/, () => st({ type: 'firstAttackCreature' })],
  [/^各ターンに1度、自分のファイアー・バードまたはドラゴンのクリーチャー、あるいは呪文を実行するコストを(\d+)少なくしてもよい。ただしコストは0以下にならない$/, (m) =>
    st({ type: 'costMod', amount: -NUM(m[1]), appliesTo: { owner: 'self', filter: { anyOf: [{ cardType: 'creature', race: 'ファイアー・バード' }, { cardType: 'creature', race: 'ドラゴン' }, { cardType: 'spell' }] } }, minCost: 1, oncePerTurn: true })],
  [/^自分の、名前に《(.+?)》とあるクリーチャー、(.+?)・クリーチャー、(.+?)・クリーチャーは、コスト(\d+)以下の呪文によって相手に選ばれない$/, (m) =>
    st({ type: 'grantKeyword', keywords: { untargetableBySpellCost: NUM(m[4]) }, appliesTo: { owner: 'self', filter: { cardType: 'creature', anyOf: [{ nameIncludes: m[1] }, { race: m[2] }, { race: m[3] }] } } })],
  [/^自分の他のクリーチャー(\d+)体につき、相手の呪文を唱えるコストを(\d+)多くする$/, (m) =>
    st({ type: 'costMod', amount: NUM(m[2]), appliesTo: { owner: 'opponent', filter: { cardType: 'spell' } }, perCount: { who: 'self', zone: 'battle', filter: { cardType: 'creature', excludeSelf: true } } })],
  [/^自分の山札にカードがなくても、自分はゲームに負けない$/, () => st({ type: 'cannotLose', who: 'self', deckOutOnly: true })],
  [/^自分の墓地から呪文を唱えてもよい$/, () => st({ type: 'grantAltPlay', filter: { cardType: 'spell' }, alt: { name: '墓地から唱える', from: 'graveyard' } })],
  [/^自分の墓地にどこからでもカードが置かれる時、かわりに超次元ゾーンに置く$/, () => st({ type: 'graveToHyperspatial' })],
  [/^自分のターンのはじめに、自分の超次元ゾーンにカードが(\d+)枚以上あれば、自分はゲームに勝つ$/, (m) => ({
    abilities: [{ when: 'onTurnStart', effects: [{ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'hyperspatial' }, op: '>=', right: NUM(m[1]) }, then: [{ type: 'winGame' }] }] }],
  })],
  [/^自分のターン中、呪文を1枚、自分の超次元ゾーンから唱えてもよい$/, () => st({ type: 'grantAltPlay', filter: { cardType: 'spell' }, oncePerTurn: true, alt: { name: '超次元ゾーンから唱える', from: 'hyperspatial' }, duringTurn: 'self' })],
  [/^自分のターン中、コスト(\d+)以下の(.+?)クリーチャーを1体、自分の山札の上からコストを支払わずに召喚してもよい$/, (m) =>
    st({ type: 'summonFromZone', zone: 'deck', free: true, oncePerTurn: true, filter: { cardType: 'creature', race: m[2], maxCost: NUM(m[1]) }, duringTurn: 'self' })],
  [/^自分のターン中、自分の山札の上から1枚をいつでも見てもよい$/, () => st({ type: 'peekTop', duringTurn: 'self' })],
  [/^このクリーチャーが出たターンの間、クリーチャーを1体、自分のマナゾーンから召喚してもよい$/, () =>
    st({ type: 'summonFromZone', zone: 'mana', oncePerTurn: true, filter: creature, condition: { type: 'selfEnteredThisTurn' } })],
  [/^各ターン、クリーチャーを1体、自分のマナゾーンから召喚してもよい。そうしたら、自分の山札の上から1枚をタップしてマナゾーンに置いてもよい$/, () =>
    st({ type: 'summonFromZone', zone: 'mana', oncePerTurn: true, filter: creature, then: [{ type: 'optional', effects: [{ type: 'deckTopTo', count: 1, to: 'mana', tapped: true }] }] })],
  [/^自分のマナゾーンにカードタイプが(\d+)つ以上あれば、自分のマナゾーンにあるカードのマナの数字を(\d+)にする$/, (m) =>
    st({ type: 'manaNumber', amount: NUM(m[2]), condition: { type: 'compare', left: { who: 'self', zone: 'mana', distinctTypes: true }, op: '>=', right: NUM(m[1]) } })],
  [/^相手のターン中、相手がマナゾーンにカードを置く時、それがそのターンはじめてマナゾーンに置くカードでなければ、かわりにそれを山札の下に置く$/, () => st({ type: 'secondManaToDeckBottom' })],
  [/^相手のマナゾーンにあるカードをタップせずに出る相手のクリーチャーは、タップして出る$/, () => st({ type: 'opponentEntersTapped', freeOnly: true })],
  [/^相手の、エレメントの能力または呪文によって、自分の手札にあるこのクリーチャーが捨てられる時、墓地に置くかわりに出す$/, () => ({ keywords: { discardToBattle: 'always', discardToBattleCause: 'opponentEffect' } })],
  // ── 置換 ──
  [/^自分のクリーチャーが破壊される時、かわりに手札に戻すかマナゾーンに置く$/, () => ({
    replacements: (['toHand', 'toMana'] as const).map((instead) => ({ event: 'destroyed', subject: 'anyOwn', instead })),
  })],
  [/^自分のクリーチャーが離れる時、かわりに自分のマナゾーンにあるカードを(\d+)枚、墓地に置いてもよい$/, (m) => ({
    replacements: [{ event: 'leaveBattle', subject: 'anyOwn', instead: 'payCards', pay: { from: 'mana', count: NUM(m[1]), to: 'graveyard' }, optional: true }],
  })],
  [/^自分の他の、パワー(\d+)以上のクリーチャーが破壊される時、かわりにこのクリーチャーをマナゾーンに置いてもよい$/, (m) => ({
    replacements: [{ event: 'destroyed', subject: 'otherOwn', filter: { minPower: NUM(m[1]) }, instead: 'selfToMana', optional: true }],
  })],
  // ── コスト・別の使い方 ──
  [/^自分のシールドが(\d+)つ以上なら、自分のクリーチャーを1体破壊し、\[([a-z]+)(\d+)\]支払って、このクリーチャーを自分の墓地から召喚してもよい$/, (m) => ({
    altPlays: [{ name: '墓地から召喚', ...parseMark(m[2], m[3]), from: 'graveyard', condition: { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '>=', right: NUM(m[1]) }, payFirst: [{ type: 'destroy', target: own(1, creature) }] }],
  })],
  [/^このクリーチャーを\[([a-z]+)(\d+)\]支払って召喚してもよい。そうしたら、このクリーチャーをバトルゾーンから超次元ゾーンに置く$/, (m) => ({
    altPlays: [{ name: `${NUM(m[2])}コストで召喚（超次元へ）`, ...parseMark(m[1], m[2]), then: [{ type: 'selfAction', action: 'hyperspatial' }] }],
  })],
  [/^この呪文を唱える時、自分の手札を(\d+)枚、超次元ゾーンに置いてもよい。そうしたら、この呪文を唱えるコストを(\d+)少なくする$/, (m) => ({
    altPlays: [{ name: `手札を超次元へ置いて${m[2]}少なく唱える`, reduce: NUM(m[2]), payFirst: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: NUM(m[1]) }, to: 'hyperspatial' }] }],
  })],
  [/^このクリーチャーの召喚コストを、このターン自分が引いたカード1枚につき(\d+)少なくする。ただしコストは1以下にならない$/, (m) => ({
    selfCost: { amount: NUM(m[1]), per: { who: 'self', zone: 'hand', drawnThisTurn: true }, unit: 1, min: 1 },
  })],
  [/^この呪文を唱えるコストを、自分のコスト(\d+)以下のエレメント1つにつき(\d+)少なくする。ただしコストは0以下にならない$/, (m) => ({
    selfCost: { amount: NUM(m[2]), per: { who: 'self', zone: 'battle', withPermanents: true, filter: { maxCost: NUM(m[1]) } }, unit: 1, min: 1 },
  })],
  [/^自分のシールドゾーンに表向きのカードがあれば、この呪文を唱えるコストを(\d+)少なくする$/, (m) => ({
    condCost: { amount: NUM(m[1]), condition: { type: 'compare', left: { who: 'self', zone: 'shield', filter: { faceUp: true } }, op: '>=', right: 1 } },
  })],
  [/^手札から召喚するなら、このクリーチャーの召喚コストを(\d+)多くする$/, (m) => ({
    condCost: { amount: -NUM(m[1]), condition: { type: 'compare', left: { who: 'self', zone: 'hand', filter: { selfOnly: true } }, op: '>=', right: 1 } },
  })],
  [/^カードタイプにサイキックまたは禁断とあるエレメントがあれば、このクリーチャーの召喚コストを(\d+)少なくする$/, (m) => ({
    condCost: { amount: NUM(m[1]), condition: { type: 'compare', left: { who: 'any', zone: 'battle', withPermanents: true, filter: { anyOf: [{ typeLabelIncludes: 'サイキック' }, { typeLabelIncludes: '禁断' }] } }, op: '>=', right: 1 } },
  })],
  [/^ニンジャ・K(\d+)$/, (m) => ({
    handTriggers: [{ when: 'opponentAttackOrBlock', oncePerAttack: true, cutIn: 'ニンジャ・K', effects: [
      { type: 'move', target: own(1, { cardType: 'creature', minCost: NUM(m[1]), anyOf: [{ race: 'メカ' }, { race: 'シノビ' }] }, { upTo: true }), to: 'hand' },
      { type: 'ifChosen', then: [{ type: 'playFree', target: { owner: 'self', zone: 'hand', count: 'all', filter: { selfOnly: true } } }] },
    ] }],
  })],
  // ── 覚醒 ──
  [/^覚醒[:：-]?カードを自分のマナゾーンに置いた時、それがこのターン(\d+)枚目以降に置いたカードなら、このクリーチャーをコストが大きいほうに裏返す$/, (m) =>
    awakenIf([{ when: 'onManaPut' }], { type: 'manaPutThisTurn', min: NUM(m[1]) })],
  [/^覚醒[:：-]?コスト(\d+)以上のクリーチャーを自分の手札から召喚した時、このクリーチャーをコストが大きいほうに裏返す$/, (m) =>
    awakenIf([{ when: 'onOtherSummon', who: 'self', filter: { cardType: 'creature', minCost: NUM(m[1]) }, condition: { type: 'entry', summoned: true, from: ['hand'] } }])],
  [/^覚醒[:：-]?このクリーチャーが攻撃を終えた時、自分の墓地にカードが(\d+)枚以上あれば、このクリーチャーをコストが大きいほうに裏返す$/, (m) =>
    awakenIf([{ when: 'onAttackEnd' }], { type: 'compare', left: { who: 'self', zone: 'graveyard' }, op: '>=', right: NUM(m[1]) })],
  [/^覚醒[:：-]?カードが自分のシールドゾーンを離れた時、このクリーチャーをコストが大きいほうに裏返す$/, () => awakenIf([{ when: 'onShieldLeft', who: 'self' }])],
  [/^覚醒[:：-]?自分のクリーチャーがシールドをブレイクした時、このターン相手のシールドを(\d+)つ以上ブレイクしていれば、このクリーチャーをコストが大きいほうに裏返す$/, (m) =>
    awakenIf([{ when: 'onBreak' }, { when: 'onOtherBreak', who: 'self' }], { type: 'shieldsBrokenThisTurn', who: 'opponent', min: NUM(m[1]) })],
  [/^覚醒[:：-]?自分のマナゾーンにカードが置かれた時、自分のマナゾーンにカードが(\d+)枚以上あれば、このクリーチャーをコストが大きいほうに裏返す$/, (m) =>
    awakenIf([{ when: 'onManaPut' }], { type: 'compare', left: { who: 'self', zone: 'mana' }, op: '>=', right: NUM(m[1]) })],
  [/^覚醒[:：-]?自分の他のクリーチャーが出た時、自分の(.+?)または(.+?)のクリーチャーが合計(\d+)体以上あれば、このクリーチャーをコストが大きいほうに裏返す$/, (m) =>
    awakenIf([{ when: 'onOtherSummon', who: 'self' }], { type: 'compare', left: { who: 'self', zone: 'battle', filter: { cardType: 'creature', anyOf: [{ race: m[1] }, { race: m[2] }] } }, op: '>=', right: NUM(m[3]) })],
];

PATTERNS.push(...LINES30, [/^.+$/, (m, kind) => fallback(m[0], kind, () => {
  if (kind !== 'spell') return triggeredInner(m[0]);
  // 呪文は本文だけの形
  for (const [re, f] of BODIES30) {
    const b = m[0].match(re);
    const eff = b && f(b, kind);
    if (eff) return onCast(eff.effects);
  }
  return undefined;
})]);

// ───── 2026-12-23 依頼の文（手動だった形）─────

const CIV_LETTER: Record<string, Civilization> = { l: 'light', w: 'water', d: 'darkness', f: 'fire', n: 'nature' };

BODIES30.push(
  [/^各プレイヤーのマナゾーンから、そのプレイヤーのマナゾーンの枚数以下のコストを持つツインパクト呪文をそれぞれ1枚まで選ぶ。自分は選んだ呪文を、好きな順序でコストを支払わずに唱える。すべて唱えた後、その持ち主は自身の墓地からそのエレメント側を出す$/, () =>
    eff({ type: 'castManaTwins' })],
  [/^(?:自分の墓地にあるカードの枚数以下のコストを持つ|【自分墓地枚数以下】の、?)(光|水|闇|火|自然)のカードを1枚、自分の墓地からコストを支払わずに実行してもよい。それが「スーパー・S・トリガー」を持つなら、自分のシールドがないものとしてその.{0,4}能力を使ってもよい。こうして呪文を唱えたなら、それを唱えた後、墓地(?:に置く)?かわりに山札の下に置く$/, (m) =>
    eff({ type: 'playFromHandFree', zones: ['graveyard'], filter: { civilization: CIV[m[1]], maxCostCount: { who: 'self', zone: 'graveyard' } }, spellAfter: 'deckBottom', superBack: true })],
  [/^自分の山札をシャッフルし、上から自分のエレメントの数だけ見る。その中からカードを1枚、コストを支払わずに実行してもよい。残りを好きな順序で山札の下に置く$/, () => eff(
    { type: 'shuffleDeck' },
    { type: 'lookAtTop', count: 0, countOf: { who: 'self', zone: 'battle', withPermanents: true }, pickCount: 1, pickTo: 'none', restTo: 'deckBottom' },
    { type: 'playFree', target: { owner: 'self', zone: 'deck', count: 'all', ref: 'chosen' } },
  )],
  [/^自分の山札の上から(\d+)枚を表向きにする。その中のツインパクトカード1枚につき、それを手札に加えるかマナゾーンに置く。残りを好きな順序で山札の下に置く$/, (m) => eff(
    { type: 'lookAtTop', count: NUM(m[1]), pickCount: NUM(m[1]), pickAll: true, pickFilter: { twinpact: true }, pickTo: 'hand', pickToAlt: 'mana', restTo: 'deckBottom' },
  )],
);

PATTERNS.unshift(
  [/^自分の「EXライフ」シールドすべてに「S・トリガー」を与える$/, () => st({ type: 'shieldTriggerGrant', filter: {}, exOnly: true })],
  [/^自分のエレメントを(\d+)つ破壊し、\[([lwdfn]+)(\d+)\]支払ってこの呪文を唱えてもよい$/, (m) => ({
    altPlays: [{
      name: `エレメントを${m[1]}つ破壊して唱える`, cost: NUM(m[3]), civilizations: [...new Set(m[2])].map((c) => CIV_LETTER[c]),
      condition: { type: 'compare', left: { who: 'self', zone: 'battle', withPermanents: true }, op: '>=', right: NUM(m[1]) },
      payFirst: [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: NUM(m[1]), element: true } }],
    }],
  })],
  [/^自分のターンの終わりに、この(?:クリーチャー|カード)が自分の手札にあれば、自分の(.+?)をコストの合計が(\d+)以上になるように好きな数手札に戻してもよい。そうしたら、この(?:クリーチャー|カード)を出す$/, (m) => {
    const filter = filterOf(m[1]);
    return filter && { handTriggers: [{ when: 'ownTurnEnd', cutIn: '', effects: [
      { type: 'move', target: own(99, filter, { upTo: true, minTotalCost: NUM(m[2]) }), to: 'hand' },
      { type: 'ifChosen', then: [{ type: 'putSelfIntoBattle' }] },
    ] }] };
  }],
  [/^自分の手札または山札の上にある(.+?)すべてに「J・O・E(\d+)」を与える$/, (m) => {
    const filter = filterOf(m[1]);
    const alt = { name: 'J・O・E', reduce: NUM(m[2]), endOfTurn: 'deckBottomDraw' as const };
    return filter && st({ type: 'grantAltPlay', filter, alt }, { type: 'grantAltPlay', filter, alt: { ...alt, from: 'deck' } });
  }],
  // 「〜した時、次の中から、このターンにこの効果で選んでいないものを選ぶ」
  [/^(.+?次の中から)、このターンにこの(?:フィールド|クリーチャー|カード|タマシード)の(?:効果|能力)で選んでいないものを(1回)?選ぶ。?(▶.+)$/, (m, kind) => {
    const r = sub(`${m[1]}${m[2] ?? '1回'}選ぶ。\n${m[3].split('▶').filter(Boolean).map((x) => `▶${x.trim()}`).join('\n')}`, kind);
    const mark = (effects: EffectDef[]): EffectDef[] => effects.map((e) => (e.type === 'chooseOne' ? { ...e, unchosenThisTurn: true } : e.type === 'optional' ? { ...e, effects: mark(e.effects) } : e));
    return r?.abilities.length ? { abilities: r.abilities.map((a) => ({ ...a, effects: mark(a.effects) })) } : undefined;
  }],
  // 「（手札に戻し、捨てさせる）。その捨てたカードが手札に戻したクリーチャーと同じ名前なら、〜」
  [/^(.+手札に戻す。.*捨てさせる)。その捨てたカードが手札に戻したクリーチャーと同じ名前なら、(.+)$/, (m, kind) => {
    const r = sub(`${m[1]}。`, kind);
    const then = body(m[2], kind);
    const last = r?.abilities.at(-1)?.effects.at(-1);
    if (!r || !then || last?.type !== 'discardRandom') return undefined;
    last.sameNameThen = then.effects;
    return { abilities: r.abilities };
  }],
);

BODIES30.push(
  [/^自分の山札の上から1枚を見る。そのカードを手札に加えるか、タップしてマナゾーンに置く$/, () => eff(
    { type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickTo: 'hand', pickToAlt: 'mana', pickTapped: true, restTo: 'deckBottom' },
  )],
  [/^コスト(\d+)以下の呪文を1枚、いずれかのプレイヤーの墓地からコストを支払わずに唱える。それを唱えた後、墓地(?:に置く)?かわりに持ち主の山札の下に置く$/, (m) => eff(
    { type: 'playFromHandFree', zones: ['graveyard'], anyOwner: true, filter: { cardType: 'spell', maxCost: NUM(m[1]) }, spellAfter: 'deckBottom' },
  )],
  [/^このターン、(自分|相手)のクリーチャーが破壊された時、シールドを1つ選び、持ち主の墓地に置いてもよい$/, (m) => eff(
    { type: 'turnStatic', static: { type: 'onDestroyedThisTurn', who: m[1] === '自分' ? 'self' : 'opponent', effects: [{ type: 'move', target: { owner: 'any', zone: 'shield', count: 1, upTo: true }, to: 'graveyard' }] } },
  )],
  [/^自分の山札の下から(\d+)枚を表向きにする。その中からコスト(\d+)以下の(.+?)を1体、(?:バトルゾーンに)?出してもよい。残りを好きな順序で山札の上に置く$/, (m) => {
    const filter = filterOf(m[3]);
    return filter ? eff({ type: 'lookAtTop', count: NUM(m[1]), fromBottom: true, pickCount: 1, pickFilter: { ...filter, maxCost: NUM(m[2]) }, pickTo: 'battle', restTo: 'top' }) : null;
  }],
  [/^次の自分のターンのはじめまで、自分のクリーチャー1体に「(.+?)」を与える$/, (m) => {
    const kw: Keywords = {};
    return applyKeywordLine(m[1], kw) ? eff({ type: 'grantKeyword', target: own(1, creature), keywords: kw, untilNextTurn: true }) : null;
  }],
);

PATTERNS.unshift(
  [/^このクリーチャーをアンタップして、相手クリーチャーの攻撃先をこのクリーチャーまたは自分のタップしているクリーチャーに変更してもよい$/, () =>
    st({ ...self, keywords: { untapGuard: true } })],
  [/^(.+?)・カードまたは(.+?)・カードを自分のマナゾーンに置いた時、そのカードをアンタップする$/, (m) => ({
    abilities: [{ when: 'onManaPut', filter: { anyOf: [{ race: m[1] }, { race: m[2] }] }, effects: [{ type: 'untap', target: EV('mana') }] }],
  })],
  [/^ビビッドロー\[([lwdfn]+)(\d+)\]$/, (m) => ({
    altPlays: [{ name: 'ビビッドロー', cost: NUM(m[2]), civilizations: [...new Set(m[1])].map((c) => CIV_LETTER[c]), vivid: true }],
  })],
  [/^自分のクリーチャーがこのクリーチャーだけなら、このクリーチャーは離れない$/, () =>
    st({ ...self, keywords: { cannotLeave: true }, condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { cardType: 'creature' } }, op: '<=', right: 1 } })],
);

const manaDragons = (min: number): Condition => ({ type: 'compare', left: { who: 'self', zone: 'mana', filter: { cardType: 'creature', race: 'ドラゴン' } }, op: '>=', right: min });

BODIES30.push(
  [/^このクリーチャーが《(.+?)》と《(.+?)》とリンクしていれば、相手のクリーチャーをすべて破壊する$/, (m) => eff(
    { type: 'conditional', condition: { type: 'linkedWith', names: [m[1], m[2]] }, then: [{ type: 'destroy', target: opp('all', creature) }] },
  )],
  [/^自分のマナゾーンにドラゴン・クリーチャーが(\d+)体以上あれば、Jack-Potカードまたはコスト(\d+)以下の呪文を1枚、自分の手札からコストを支払わずに実行してもよい$/, (m) => eff(
    { type: 'conditional', condition: manaDragons(NUM(m[1])), then: [{ type: 'playFromHandFree', filter: { anyOf: [{ race: 'Jack-Pot' }, { cardType: 'spell', maxCost: NUM(m[2]) }] } }] },
  )],
  [/^相手の墓地にある呪文を1枚、自分がコストを支払わずに唱えてもよい。そうしたら、唱えた後、相手はそれを墓地(?:に置く)?かわりに山札の下に置く$/, () => eff(
    { type: 'playFromHandFree', zones: ['graveyard'], opponentOwner: true, filter: { cardType: 'spell' }, spellAfter: 'deckBottom' },
  )],
  [/^相手の、?シールド1つとクリーチャー1体を選ぶ。その後、相手の手札を1枚見ないで選ぶ。相手はそれらをすべて墓地に置く$/, () => eff(
    { type: 'move', target: opp(1, creature), to: 'graveyard' },
    { type: 'move', target: { owner: 'opponent', zone: 'shield', count: 1 }, to: 'graveyard' },
    { type: 'discardRandom', count: 1 },
  )],
  [/^相手は(?:自身の)?山札の上から(\d+)枚を表向きにする。自分はその中から呪文を1枚選んでもよい。相手は残りを好きな順序で山札の下に置き、自分は選んだ呪文をコストを支払わずに唱える$/, (m) => eff(
    { type: 'lookAtTop', count: NUM(m[1]), deckOf: 'opponent', pickCount: 1, pickFilter: { cardType: 'spell' }, pickTo: 'none', restTo: 'deckBottom' },
    { type: 'playFree', target: { owner: 'opponent', zone: 'deck', count: 'all', ref: 'chosen' }, as: 'spell' },
  )],
  [/^自分のマナゾーンにドラゴン・クリーチャーが(\d+)体以上あり、これが追加ターンでなければ、(.+?)カードを合計(\d+)枚、自分のマナゾーンまたは墓地から好きな順序で山札の下に置いてもよい。そうしたら、このターンの後に自分のターンを追加する$/, (m) => {
    const filter: CardFilter = { race: m[2] };
    const need = NUM(m[3]);
    return eff({ type: 'conditional', condition: { type: 'and', conditions: [manaDragons(NUM(m[1])), { type: 'not', condition: { type: 'extraTurnNow' } }, { type: 'compare', left: { who: 'self', zone: 'mana', extraZones: ['graveyard'], filter }, op: '>=', right: need }] }, then: [
      { type: 'optional', effects: [{ type: 'move', target: { owner: 'self', zone: 'mana', extraZones: ['graveyard'], count: need, filter }, to: 'deckBottom' }, { type: 'extraTurn' }] },
    ] });
  }],
  [/^このカードを手札に戻してもよい。そうしたら、それを自分の手札から、進化元になれる(.+?)1つの上に置いてもよい$/, (m) => may(
    { type: 'selfAction', action: 'hand' },
    { type: 'putSelfOnto', filter: { race: m[1] } },
  )],
  [/^カードを1枚引いてもよい。そうしたら、自分の手札を1枚、超次元ゾーンに置く。こうして置いたカードが(.+?)・クリーチャーなら、次の自分のターンのはじめまで、このクリーチャーはそのクリーチャーになる$/, (m) => may(
    { type: 'draw', count: 1 },
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1 }, to: 'hyperspatial' },
    { type: 'becomeChosen', filter: { cardType: 'creature', race: m[1] } },
  )],
  [/^自分の山札の上から1枚をタップしてマナゾーンに置く。その後、自分のマナゾーンに(.+?)カードが(\d+)枚以上あれば、自分の山札の上からもう1枚、タップしてマナゾーンに置く$/, (m) => eff(
    { type: 'deckTopTo', count: 1, to: 'mana', tapped: true },
    { type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'mana', filter: { race: m[1] } }, op: '>=', right: NUM(m[2]) }, then: [{ type: 'deckTopTo', count: 1, to: 'mana', tapped: true }] },
  )],
  [/^自分のマナゾーンにドラゴン・クリーチャーが(\d+)体以上あれば、異なる名前の(.+?)を好きな数、自分の手札またはマナゾーンから出してもよい$/, (m) => eff(
    { type: 'conditional', condition: manaDragons(NUM(m[1])), then: [{ type: 'move', target: { owner: 'self', zone: 'hand', extraZones: ['mana'], count: 99, upTo: true, filter: { cardType: 'creature', race: m[2], distinctNames: true } }, to: 'battle' }] },
  )],
  [/^カードを(\d+)枚まで引く。その後、自分の手札から(.+?)カードを1枚表向きにしてもよい。そうしたら、次の自分のターンのはじめまで、こうして表向きにしたカード以下のコストの相手のクリーチャーは攻撃できない$/, (m) => eff(
    { type: 'draw', count: NUM(m[1]), upTo: true },
    { type: 'choose', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { race: m[2] } }, reveal: true },
    { type: 'lockAttackUpToChosenCost' },
  )],
);

PATTERNS.unshift(
  [/^自分の、?(.+?)とマナゾーンにある(.+?)・カードが合計(\d+)つ以上なければ、このクリーチャーは攻撃できない$/, (m) => (m[1] !== m[2] ? undefined : st({ ...self, keywords: { cannotAttack: true }, condition: { type: 'compare', left: { who: 'self', zone: 'battle', extraZones: ['mana'], filter: { race: m[1] }, withPermanents: true }, op: '<', right: NUM(m[3]) } }))],
  [/^自分のターン中、自分の他の(.+?)1つにつき、このクリーチャーのパワーを\+(\d+)する$/, (m) => st({
    type: 'powerMod', amount: NUM(m[2]), appliesTo: { owner: 'self', onlySelf: true },
    perCount: { who: 'self', zone: 'battle', filter: { race: m[1], excludeSelf: true }, withPermanents: true }, condition: { type: 'not', condition: { type: 'opponentTurn' } },
  })],
  [/^自分の(.+?)がバトルする時、このターン、そのクリーチャーのパワーを2倍にする$/, (m) => st({ type: 'doubleOnBattle', filter: { race: m[1] } })],
  [/^自分の手札にある(.+?)カードすべてに「シンパシー[:：]自分の(.+?)」を与える$/, (m) => st({
    type: 'costMod', amount: -1, appliesTo: { owner: 'self', filter: { race: m[1] } }, handOnly: true, perCount: { who: 'self', zone: 'battle', filter: { race: m[2] }, withPermanents: true },
  })],
  [/^相手のターンに1度、相手がカードを実行した時、自分の手札の枚数以下のコストを持つ(光|水|闇|火|自然)の(.+?)を1つ、自分の手札から出してもよい$/, (m) => ({
    abilities: [{ when: 'onPlay', who: 'opponent', duringTurn: 'opponent', oncePerTurn: true, optional: true, effects: [
      { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { civilization: CIV[m[1]], race: m[2], maxCostCount: { who: 'self', zone: 'hand' } } }, to: 'battle' },
    ] }],
  })],
  [/^(?:龍マナ武装\d+[:：])?自分のマナゾーンにドラゴン・クリーチャーが(\d+)体以上あれば、自分のシールドゾーンにあるこのクリーチャーに「S・トリガー」を与える$/, (m) => ({ shieldTriggerIf: manaDragons(NUM(m[1])) })],
  // 「〜。その後、残りを好きな順序で山札の下に置く」：前の文の「残り」の行き先
  [/^(.+?)。その後、残りを好きな順序で山札の下に置く$/, (m, kind) => {
    const r = sub(`${m[1]}。`, kind);
    let found = false;
    for (const e of r?.abilities.flatMap((a) => a.effects) ?? []) if (e.type === 'lookAtTop' && e.restTo === 'top') {
      e.restTo = 'deckBottom';
      found = true;
    }
    return found ? { abilities: r!.abilities } : undefined;
  }],
);
