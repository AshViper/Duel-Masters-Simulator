// 能力の文の「形」ごとの効果定義。lineDefs が1文ずつの定義なのに対し、こちらは枚数・コスト・文明・種族を文から取る。
// 照合するのは lineDefKey（空白・カッコの補足・文末の。を除いた形）。
import { applyKeywordLine, parseAbilityText, parseMark } from './textParser';
import { civilCount, type LineDef } from './lineDefs';
import type { CardFilter, Civilization, EffectDef, Keywords, StaticAbility, TargetSpec, TriggeredAbility } from './types';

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
    /^シビルカウント(\d+):(.*?)自分の(光|水|闇|火|自然)の、?クリーチャーまたはタマシードが合計\1つ以上あれば、(.+)$/,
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
  // ファイナル革命
  [
    /^ファイナル革命:このクリーチャーが「革命チェンジ」によって出た時、そのターンに他の「ファイナル革命」を使っていなければ、((?:数字を1つ選ぶ|相手のクリーチャーをすべてタップする)。.+)$/,
    (m, kind) => {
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
    },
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
  [/^自分の、?クリーチャーではないカードの実行コストを(\d+)少なくする。ただしコストは0以下にならない$/, (m) => statics({ type: 'costMod', amount: -Number(m[1]), appliesTo: { owner: 'self', filter: { not: { cardType: 'creature' } } }, minCost: 1 })],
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

PATTERNS.push(
  [/^バトル中、またはこれを山札で表向きにしている間、これのパワーを∞にする$/, () => statics({ type: 'powerMod', amount: INFINITE_POWER, battleOnly: true, appliesTo: { owner: 'self', onlySelf: true } })],
  // shortcut: 2倍はバトル中だけ（文は「このターン」）。バトル後もパワーを見る効果が出たら、バトル開始の誘発にする
  [/^自分の(.+?)がバトルする時、このターン、そのクリーチャーのパワーを2倍にする$/, (m) => statics({ type: 'powerMod', amount: 0, double: true, battleOnly: true, appliesTo: { owner: 'self', filter: { race: m[1] } } })],
  [/^相手のターン中、(自分の手札1枚につき、このクリーチャーのパワーを\+\d+する)$/, (m) => turnPower(m[1], false)],
  [/^自分のターン中、自分の他の(.+?)1つにつき、このクリーチャーのパワーを\+(\d+)する$/, (m) => statics({ type: 'powerMod', amount: Number(m[2]), appliesTo: { owner: 'self', onlySelf: true }, perCount: { who: 'self', zone: 'battle', filter: { race: m[1], excludeSelf: true } }, condition: { type: 'not', condition: { type: 'opponentTurn' } } })],
  [/^このクリーチャーが攻撃する時、自分の山札の下から(\d+)枚を表向きにする。その中からコスト(\d+)以下の(.+?クリーチャー)を1体、(?:バトルゾーンに)?出してもよい。残りを好きな順序で山札の上に置く$/, (m) => {
    const filter = filterOf(m[3]);
    return filter ? { abilities: [{ when: 'onAttack', effects: [{ type: 'lookAtTop', fromBottom: true, count: Number(m[1]), pickCount: 1, pickFilter: { ...filter, maxCost: Number(m[2]) }, pickTo: 'battle', restTo: 'top' }] }] } : undefined;
  }],
  [/^このクリーチャーが出た時、自分の山札の上から(\d+)枚を表向きにする。その中から、異なるカードタイプを持つカードを好きな数選び、手札に加える。残りを好きな順序で山札の下に置く$/, (m) =>
    onSummonDo([{ type: 'lookAtTop', count: Number(m[1]), pickCount: Number(m[1]), pickAll: true, distinctType: true, pickTo: 'hand', restTo: 'deckBottom' }])],
  [/^相手のクリーチャーを1体選び、持ち主の手札に戻す。その後、相手の手札を1枚見ないで選び、捨てさせる。その捨てたカードが手札に戻したクリーチャーと同じ名前なら、相手のシールドを1つ選び、持ち主の墓地に置く$/, () => onCast([
    { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, to: 'hand' },
    { type: 'rememberChosen' },
    { type: 'discardRandom', count: 1 },
    { type: 'conditional', condition: { type: 'chosenSameNameAsRemembered' }, then: [{ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 1 }, to: 'graveyard' }] },
  ])],
  [/^(このクリーチャーが出た時、.+?)。その後、このクリーチャーが《(.+?)》と《(.+?)》とリンクしていれば、相手のクリーチャーをすべて破壊する$/, (m, kind) =>
    tail(m[1], kind, () => [{ type: 'conditional', condition: { type: 'linkedWithNames', names: [m[2], m[3]] }, then: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', filter: { cardType: 'creature' } } }] }])],
  [/^このクリーチャーが攻撃する時、(.+?)カードまたはコスト(\d+)以下の呪文を1枚、自分の手札からコストを支払わずに実行してもよい$|^龍マナ武装(\d+):このクリーチャーが攻撃する時、自分のマナゾーンにドラゴン・クリーチャーが\d+体以上あれば、(.+?)カードまたはコスト(\d+)以下の呪文を1枚、自分の手札からコストを支払わずに実行してもよい$/, (m) => {
    const dragons = m[3] ? Number(m[3]) : 0;
    const effect: EffectDef = { type: 'playFromHandFree', filter: { anyOf: [{ race: m[1] ?? m[4] }, { cardType: 'spell', maxCost: Number(m[2] ?? m[5]) }] } };
    return { abilities: [{ when: 'onAttack', effects: dragons ? [{ type: 'conditional', condition: manaDragons(dragons), then: [effect] }] : [effect] }] };
  }],
  [/^(このクリーチャーが出た時、自分の山札の上から1枚をタップしてマナゾーンに置く)。その後、自分のマナゾーンに(.+?)カードが(\d+)枚以上あれば、自分の山札の上からもう1枚、タップしてマナゾーンに置く$/, (m, kind) =>
    tail(m[1], kind, (abs) => [{ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'mana', filter: { race: m[2] } }, op: '>=', right: Number(m[3]) }, then: abs[0].effects }])],
  [/^自分の山札の上から(\d+)枚を表向きでシールド化する$/, (m) => onCast([{ type: 'addShieldFromDeck', count: Number(m[1]), faceUp: true }])],
  [/^カードを(\d+)枚引く。その後、コスト(\d+)以下の、クリーチャーまたはタマシードを1つ、自分の手札から出してもよい$/, (m) => onCast([
    { type: 'draw', count: Number(m[1]) },
    { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, element: true, filter: { maxCost: Number(m[2]), anyOf: [{ cardType: 'creature' }, { cardType: 'tamaseed' }] } }, to: 'battle' },
  ])],
  [/^このクリーチャーが出た時、自分の山札の上から(\d+)枚を表向きでシールド化してもよい。その後、自分の表向きのシールド1つにつき、カードを1枚引いてもよい$/, (m) =>
    onSummonDo([
      { type: 'optional', effects: [{ type: 'addShieldFromDeck', count: Number(m[1]), faceUp: true }] },
      { type: 'repeat', per: { who: 'self', zone: 'shield', filter: { faceUp: true } }, unit: 1, effects: [{ type: 'optional', effects: [{ type: 'draw', count: 1 }] }] },
    ])],
);
const INFINITE_POWER = 999999999;
const manaDragons = (n: number) => ({ type: 'compare' as const, left: { who: 'self' as const, zone: 'mana' as const, filter: { race: 'ドラゴン', cardType: 'creature' as const } }, op: '>=' as const, right: n });
function turnPower(rest: string, mine: boolean): LineDef | undefined {
  const r = sub(rest + '。', 'creature');
  if (!r?.statics.length) return undefined;
  return { statics: r.statics.map((st) => (st.type === 'powerMod' ? { ...st, condition: mine ? { type: 'not', condition: { type: 'opponentTurn' } } : { type: 'opponentTurn' } } : st)) };
}

PATTERNS.push(
  // 革命0トリガー（表向きにした1枚が指定の文明の進化ではないクリーチャーなら、その上にこのカードを置く）
  [/^革命0トリガー:クリーチャーが自分を攻撃する時、自分のシールドが0つ以下なら、このクリーチャーを手札から表向きにしてもよい。そうしたら、自分の山札の上から1枚を表向きにする。それが(光|水|闇|火|自然)の、進化ではないクリーチャーなら出し、このクリーチャーをその上に置く$/, (m) => ({
    handTriggers: [{ when: 'attackedPlayer', condition: { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '<=', right: 0 }, effects: [{ type: 'lookAtTop', count: 1, pickCount: 1, pickAll: true, pickFilter: { civilization: CIV[m[1]], cardType: 'creature', nonEvolution: true }, pickTo: 'battle', restTo: 'top', evolveSelfOnto: true }] }],
  })],
  [/^相手のクリーチャーを1体選び、このターン、そのパワーをー(\d+)する$/, (m) => onCast([{ type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 1, filter: { cardType: 'creature' } }, amount: -Number(m[1]) }])],
  [/^このクリーチャーがブロックした時、このクリーチャーと攻撃しているクリーチャーを持ち主の手札に戻す$/, () => ({
    abilities: [{ when: 'onBlock', effects: [
      { type: 'move', target: { owner: 'opponent', zone: 'battle', count: 'all', ref: 'event' }, to: 'hand' },
      { type: 'selfAction', action: 'toHand' },
    ] }],
  })],
);

PATTERNS.push(
  [/^Dスイッチ:クリーチャーが自分を攻撃する時、このD2フィールドをゲーム中で1度上下逆さまにしてもよい。そうしたら、コスト(\d+)以下でその文明がすべて自分のマナゾーンにある、クリーチャーではないカードを1枚、自分の手札からコストを支払わずに実行してもよい$/, (m) => ({
    abilities: [{ when: 'onOtherAttackPlayer', who: 'opponent', optional: true, dSwitch: true, effects: [{ type: 'dSwitchFlip' }, { type: 'playFromHandFree', filter: { maxCost: Number(m[1]), civsInOwnerMana: true, not: { cardType: 'creature' } } }] }],
  })],
  [/^自分の、?(ジョーカーズとマナゾーンにあるジョーカーズ・カードが合計\d+つ以上なければ、このクリーチャーは攻撃できない)$/, (m, kind) => {
    const r = sub(m[1] + '。', kind);
    return r ? { keywords: r.keywords, statics: r.statics, abilities: r.abilities, replacements: r.replacements } : undefined;
  }],
  [/^このクリーチャーが破壊された時、相手とパワー・ガチンコ・ジャッジしてもよい。自分が勝ったら、このクリーチャーを自分の墓地からタップして出す$/, () => ({
    abilities: [{ when: 'onDestroyed', optional: true, effects: [{ type: 'gachinko', power: true, then: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } }, to: 'battle', tapped: true }] }] }],
  })],
  [/^このクリーチャーが召喚によって出た時、自分の山札の上から(\d+)枚を墓地に置く。その後、コストの合計が(\d+)以下になるように、進化ではないクリーチャーを(\d+)体まで、封印を1つずつ付けて自分の墓地から出す$/, (m) => ({
    abilities: [{ when: 'onSummon', condition: { type: 'entry', self: true, summoned: true }, effects: [
      { type: 'deckTopTo', count: Number(m[1]), to: 'graveyard' },
      { type: 'move', target: { owner: 'self', zone: 'graveyard', count: Number(m[3]), upTo: true, maxTotalCost: Number(m[2]), filter: { cardType: 'creature', nonEvolution: true } }, to: 'battle' },
      { type: 'seal', target: { owner: 'self', zone: 'battle', count: 'all', ref: 'chosen' } },
    ] }],
  })],
);

export function patternLineDef(key: string, kind: Kind): LineDef | undefined {
  for (const [re, build] of PATTERNS) {
    const m = key.match(re);
    if (m) {
      const def = build(m, kind);
      if (def) return def;
    }
  }
  return undefined;
}
