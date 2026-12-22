// 能力の文の「形」ごとの効果定義。lineDefs が1文ずつの定義なのに対し、こちらは枚数・コスト・文明・種族を文から取る。
// 照合するのは lineDefKey（空白・カッコの補足・文末の。を除いた形）。
import { applyKeywordLine, parseAbilityText, parseMark } from './textParser';
import { civilCount, type LineDef } from './lineDefs';
import type { CardFilter, Civilization, EffectDef, Keywords, TriggeredAbility } from './types';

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
  [/^相手の、?クリーチャーの能力または呪文によって、自分の手札は捨てられない$/, () => ({ statics: [{ type: 'handProtected' }] })],
  [/^相手のクリーチャーの「ブレイカー」能力を無視する$/, () => ({ statics: [{ type: 'ignoreBreakers' }] })],
];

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
