// 能力語の行と、その本文の行（または同じ行の続き）を組にして読む。
import type { Condition, EffectDef } from './types';
import type { ParsedAbilities } from './textParser';

export type Line = { line: string; options: string[] };
export interface FrameHelpers {
  /** 本文を効果の列にする（読めなければ null） */
  body: (text: string) => EffectDef[] | null;
  /** 「〜があれば、このクリーチャーは次の能力を得る」の条件 */
  grant: (line: string) => { condition: Condition; label?: string } | null;
}

const norm = (s: string | undefined): string => (s ?? '').normalize('NFKC').trim();
const unmark = (s: string): string => s.replace(/^(?:\{[a-zA-Z]+\}|[a-zA-Z](?![a-zA-Z]))\s*/, '');
const CIV = { 光: 'light', 水: 'water', 闇: 'darkness', 火: 'fire', 自然: 'nature' } as const;

/** 古い書き方の本文（textParser で読めない形）を、ここで先に読む */
function specialBody(text: string): EffectDef[] | null {
  const t = norm(text).replace(/バトルゾーンにある/g, '').replace(/\([^()]*\)\s*$/, '');
  const own = (count: number) => ({ owner: 'self' as const, zone: 'battle' as const, count });
  const brk = t.match(/^このターン、自分のクリーチャー(\d)体は(?:「パワーアタッカー\+(\d+)」を得、)?シールドをさらに(\d)[枚つ]ブレイクする。?$/);
  if (brk) return [{ type: 'grantKeyword', target: own(Number(brk[1])), keywords: { extraBreak: Number(brk[3]), ...(brk[2] ? { powerAttacker: Number(brk[2]) } : {}) } }];
  const lasting = t.match(/^自分のクリーチャー(\d)体のパワーは、バトルゾーンを離れるまで、\+(\d+)される。?$/);
  if (lasting) return [{ type: 'powerMod', target: own(Number(lasting[1])), amount: Number(lasting[2]), untilLeave: true }];
  const grave = t.match(/^いずれかの墓地から、コスト(\d+)以下の呪文を1枚、コストを支払わずに唱えてもよい。唱えた後、その呪文を墓地に置くかわりに、持ち主の山札の一番下に置く。?$/);
  if (grave)
    return [{ type: 'playFree', target: { owner: 'any', zone: 'graveyard', count: 1, upTo: true, filter: { cardType: 'spell', maxCost: Number(grave[1]) } }, as: 'spell', after: 'deckBottom' }];
  return null;
}

/** 組として読めたら使った行数を返す。読めなければ 0（ふつうの読み取りに回す） */
export function readLabelFrame(lines: Line[], i: number, kind: 'creature' | 'spell' | 'other', out: ParsedAbilities, helpers: FrameHelpers): number {
  const h: FrameHelpers = { ...helpers, body: (t) => specialBody(t) ?? helpers.body(t) ?? helpers.body(t.replace(/バトルゾーンにある/g, '')) };
  const cur = norm(lines[i].line);
  const next = norm(lines[i + 1]?.line);
  const done = (n: number): number => {
    out.parsedLines.push(...lines.slice(i, i + n).map((l) => l.line));
    return n;
  };
  const self = { owner: 'self' as const, zone: 'battle' as const, count: 1, filter: { hasAbilityWhen: 'onLabelP' as const } };

  // 「相手のクリーチャーが攻撃する時、このクリーチャーを墓地から出してもよい。そうしたら、〜」：墓地にある間の誘発
  const graveGuard = kind === 'creature' ? cur.match(/^相手のクリーチャーが攻撃する時、このクリーチャーを(?:自分の)?墓地から出してもよい。そうしたら、(.+?)。?$/) : null;
  if (graveGuard) {
    const rest = h.body(graveGuard[1]);
    if (!rest) return 0;
    (out.handTriggers ??= []).push({
      when: 'opponentAttack',
      zones: ['graveyard'],
      cutIn: '',
      effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { selfOnly: true } }, to: 'battle' }, { type: 'ifChosen', then: rest }],
    });
    return done(1);
  }

  // キズナプラス／キズナコンプ：補足説明の後ろの P が、そのカードの [P] 能力
  const kizuna = kind === 'creature' ? cur.match(/^キズナ(プラス|コンプ)\s*\(.*\)\s*P(?![a-zA-Z])\s*(.+)$/) : null;
  if (kizuna) {
    const p = h.body(kizuna[2]);
    if (!p) return 0;
    out.abilities.push({ when: 'onLabelP', effects: p });
    const useOthers = (count: number | 'all'): EffectDef => ({
      type: 'useAbilityOf',
      target: { ...self, count, ...(count === 'all' ? { upTo: true } : {}), filter: { ...self.filter, ...(kizuna[1] === 'プラス' ? { excludeSelf: true } : {}) } },
      when: 'onLabelP',
    });
    out.abilities.push(
      kizuna[1] === 'コンプ'
        ? { when: 'onAttack', effects: [useOthers('all')] }
        : {
            when: 'onAttack',
            condition: { type: 'compare', left: { who: 'self', zone: 'under' }, op: '>=', right: 1 },
            effects: [{ type: 'optional', effects: [{ type: 'discardUnder', count: 1 }, ...p, useOthers(1)] }],
          },
    );
    return done(1);
  }

  const platinum = cur.match(/^プラチナ・ドライブ\s*-\s*(.+)$/);
  if (platinum) {
    const effects = h.body(platinum[1]);
    if (!effects) return 0;
    out.abilities.push({ when: kind === 'spell' ? 'onCast' : 'onSummon', effects });
    return done(1);
  }

  const thrill = cur.match(/^スリリング・スリー:([^()]+?)(?:と([^()]+?))?\s*(?:\(.*)?$/);
  if (thrill) {
    const then = h.body(next);
    if (!then) return 0;
    out.abilities.push({ when: 'onSummon', effects: [{ type: 'thrillingThree', races: [thrill[1], ...(thrill[2] ? [thrill[2]] : [])], then }] });
    return done(2);
  }
  const sym = cur.match(/^シンパシー:([ァ-ヶー・]+?)と([ァ-ヶー・]+?)\s*(?:\(.*\))?$/);
  if (sym) {
    out.selfCost = { amount: 1, per: { who: 'self', zone: 'battle', filter: { anyOf: [{ race: sym[1] }, { race: sym[2] }] } }, unit: 1, min: 1 };
    return done(1);
  }
  // コストの特殊な形
  const sympathy = kind === 'creature' ? cur.match(/^W・シンパシー:自分のシールドゾーンにある表向きのカード\s*(?:\(.*\))?$/) : null;
  if (sympathy) {
    out.selfCost = { amount: 2, per: { who: 'self', zone: 'shield', filter: { faceUp: true } }, unit: 1, min: 1 };
    return done(1);
  }
  if (/^自分の手札にあるクリーチャーすべてに「W・シンパシー:自分のシールドゾーンにある表向きのカード」を与える。?$/.test(cur)) {
    out.statics.push({
      type: 'costMod',
      amount: -2,
      perCount: { who: 'self', zone: 'shield', filter: { faceUp: true } },
      minCost: 1,
      handOnly: true,
      appliesTo: { owner: 'self', filter: { cardType: 'creature' } },
    });
    return done(1);
  }
  const shieldUp = cur.match(/^カードが表向きで自分のシールドゾーンに置かれた時、(.+)$/);
  if (shieldUp) {
    const effects = h.body(shieldUp[1]) ?? (/^カードを1枚引いてもよい。?$/.test(shieldUp[1]) ? [{ type: 'draw' as const, count: 1, upTo: true }] : null);
    if (!effects) return 0;
    out.abilities.push({ when: 'onShieldAdded', who: 'self', filter: { faceUp: true }, effects });
    return done(1);
  }
  if (kind === 'creature' && /^(?:∞\s*)?ソウルシフト\s*\(このクリーチャー/.test(cur)) {
    out.selfCost = { amount: 1, per: { who: 'self', zone: 'under' }, unit: 1, min: 1, perEvolveCost: true };
    return done(1);
  }
  const bakutan = kind === 'creature' ? cur.match(/^マナ爆誕\s*(\d+)\s*\(このクリーチャーを自分のマナゾーンから/) : null;
  if (bakutan) {
    (out.altPlays ??= []).push({ name: 'マナ爆誕', cost: Number(bakutan[1]), from: 'mana' });
    return done(1);
  }
  if (kind === 'creature' && /^マスターB・A・D\s*\(このクリーチャーを、コストを2少なくし.*火のクリーチャー1体につき追加で2少なく/.test(cur)) {
    (out.altPlays ??= []).push({
      name: 'マスターB・A・D',
      reduce: 2,
      reducePer: { per: { who: 'self', zone: 'battle', filter: { civilization: 'fire', enteredThisTurn: true } }, unit: 1, plus: 1 },
      then: [{ type: 'atTurnEnd', effects: [{ type: 'destroy', target: { owner: 'self', zone: 'battle', count: 1 } }] }],
    });
    return done(1);
  }
  if (kind === 'spell' && /^マスターG・O・D・S.*自分の手札を1枚捨てて、唱えてもよい/.test(cur)) {
    (out.altPlays ??= []).push({
      name: 'マスターG・O・D・S',
      reduce: 2,
      perDiscarded: true,
      min: 1,
      condition: { type: 'compare', left: { who: 'self', zone: 'hand' }, op: '>=', right: 2 },
      payFirst: [{ type: 'move', target: { owner: 'self', zone: 'hand', count: 1, filter: { excludeSelf: true } }, to: 'graveyard' }],
    });
    return done(1);
  }

  // Jチェンジ／Jクライム：攻撃する時、これをマナゾーン（墓地）のジョーカーズと入れ替える
  const jswap = kind === 'creature' ? cur.match(/^J(チェンジ|クライム)\s*(\d+)\s*\(このクリーチャーが攻撃する時/) : null;
  if (jswap) {
    const zone = jswap[1] === 'チェンジ' ? ('mana' as const) : ('graveyard' as const);
    out.abilities.push({
      when: 'onAttack',
      effects: [
        { type: 'choose', target: { owner: 'self', zone, count: 1, upTo: true, filter: { race: 'ジョーカーズ', cardType: 'creature', maxCost: Number(jswap[2]) } } },
        {
          type: 'ifChosen',
          then: [
            { type: 'selfAction', action: zone === 'mana' ? 'toMana' : 'graveyard' },
            { type: 'move', target: { owner: 'self', zone, count: 'all', ref: 'chosen', anyZone: true }, to: 'battle' },
          ],
        },
      ],
    });
    return done(1);
  }

  // バイオ・K／バイオ・T：手札から捨てて使う
  const bio = cur.match(/^バイオ・([KT])\s*-\s*自分の(.+?)が(?:相手プレイヤーを攻撃してブロックされなかった時|攻撃して、バトルが始まった時)、このカードを(?:自分の)?手札から捨ててもよい。そうした場合、(.+)$/);
  if (bio) {
    const effects: EffectDef[] | null =
      bio[1] === 'K'
        ? (() => {
            const max = bio[3].match(/^相手クリーチャーをパワーの合計が(\d+)以下になるように好きな数選び、破壊する。?$/);
            return max ? [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', upTo: true, maxTotalPower: Number(max[1]) } }] : null;
          })() ?? classicBioK(bio[3])
        : (() => {
            const per = bio[3].match(/^そのターンの終わりまで、攻撃している自分のクリーチャーのパワーは自分の手札1枚につき\+(\d+)される。?$/);
            return per
              ? [{ type: 'powerMod', target: { owner: 'self', zone: 'battle', count: 1, filter: { race: bio[2] } }, amount: Number(per[1]), perCount: { who: 'self', zone: 'hand' } }]
              : classicBioT(bio[3]);
          })();
    if (!effects) return 0;
    (out.handTriggers ??= []).push({
      when: bio[1] === 'K' ? 'ownUnblocked' : 'ownBattle',
      filter: { race: bio[2] },
      effects: [{ type: 'selfAction', action: 'graveyard' }, ...effects],
      cutIn: `バイオ・${bio[1]}`,
    });
    return done(1);
  }

  // L・ゲート：破壊される時、かわりに指定のカードを墓地から戻し、このクリーチャーは山札の下へ
  const gate = kind === 'creature' ? cur.match(/^(?:G・)?L・ゲート:([^()]+?)\s*(?:\(.*)?$/) : null;
  if (gate) {
    out.replacements.push({
      event: 'destroyed',
      subject: 'self',
      instead: 'payCards',
      pay: { from: 'graveyard', ...gatePay(gate[1]), to: 'hand' },
      thenSelf: 'deckBottom',
      optional: true,
    });
    return done(1);
  }

  // エターナル・Κ／クリスターナル・Κ：裏向きのマナ3枚を表向きにしてとどまる
  const kappa = kind === 'creature' ? cur.match(/^(エターナル|クリスターナル)・[ΚK]\s*\(このクリーチャーが離れる時/) : null;
  if (kappa) {
    for (const event of kappa[1] === 'クリスターナル' ? (['leaveBattle', 'lose'] as const) : (['leaveBattle'] as const))
      out.replacements.push({ event, subject: 'self', instead: 'payCards', pay: { from: 'mana', count: 3, filter: { faceDown: true }, to: 'faceUp' }, optional: true });
    return done(1);
  }

  // S革命チェンジ：手札か表向きのシールドから入れ替える
  const sswap = kind === 'creature' ? cur.match(/^S革命チェンジ:(.+?)\s*\(自分の指定のクリーチャーが攻撃する時/) : null;
  if (sswap) {
    out.attackSwap = { kind: 'revolution', filter: { race: sswap[1] }, zones: ['shield'] };
    return done(1);
  }

  if (/^このクリーチャーが出た時、自分の山札の上から1枚を表向きでシールド化する。?$/.test(cur)) {
    out.abilities.push({ when: 'onSummon', effects: [{ type: 'addShieldFromDeck', count: 1, faceUp: true }] });
    return done(1);
  }
  const shieldGuard = cur.match(/^自分の(.+?)が離れる時、かわりに自分のシールドゾーンにある表向きのカードを1枚、裏向きにしてもよい。?$/);
  if (shieldGuard) {
    out.replacements.push({ event: 'leaveBattle', subject: 'anyOwn', filter: { race: shieldGuard[1].replace(/・ドラゴン$/, '・ドラゴン') }, instead: 'faceUpShieldDown', optional: true });
    return done(1);
  }
  if (kind === 'creature' && /^ゴッドスレイヤー\s*\(/.test(cur)) {
    out.keywords.godSlayer = true;
    return done(1);
  }
  if (kind === 'creature' && /^マスター・マッハファイター\s*\(/.test(cur)) {
    out.keywords.machFighter = true;
    out.abilities.push({ when: 'onBattleWin', condition: { type: 'selfEnteredThisTurn' }, effects: [{ type: 'selfAction', action: 'untap' }, { type: 'breakShields', count: 1 }] });
    return done(1);
  }
  if (/^自分のクリーチャーは、それよりパワーが小さいクリーチャーにブロックされない。?$/.test(cur)) {
    out.statics.push({ type: 'grantKeyword', keywords: { unblockableBySmaller: true }, appliesTo: { owner: 'self' } });
    return done(1);
  }
  // パワーが一番小さいクリーチャーを選んで破壊する
  const weakest = cur.match(/^このクリーチャー(?:をバトルゾーンに出した|が出た|が破壊された)時、相手は自身のパワーが一番小さいクリーチャーを選んで破壊する。(?:その後、自分のパワーが一番小さいクリーチャーを破壊する。その後、進化ではないドラゴンを1体、自分の墓地からバトルゾーンに出してもよい。)?$/);
  if (weakest) {
    const low = (owner: 'self' | 'opponent'): EffectDef => ({ type: 'destroy', target: { owner, zone: 'battle', count: 1, filter: { extremePower: 'lowest' }, ...(owner === 'opponent' ? { chooser: 'owner' as const } : {}) } });
    const effects: EffectDef[] = [low('opponent')];
    if (/その後/.test(cur))
      effects.push(low('self'), { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, upTo: true, filter: { race: 'ドラゴン', nonEvolution: true, cardType: 'creature' } }, to: 'battle' });
    out.abilities.push({ when: /破壊された時/.test(cur.slice(0, 20)) ? 'onDestroyed' : 'onSummon', effects });
    return done(1);
  }
  const lowest = cur.match(/^このクリーチャーが攻撃する時、各相手は自身のシールドを1つ選び、墓地に置く。?$/);
  if (lowest) {
    out.abilities.push({ when: 'onAttack', effects: [{ type: 'toGraveyard', target: { owner: 'opponent', zone: 'shield', count: 1, chooser: 'owner' } }] });
    return done(1);
  }
  if (/^このクリーチャーが召喚によって出た時、各相手は自身のクリーチャーを2体と自身の手札を2枚選び、シールド化する。?$/.test(cur)) {
    out.abilities.push({
      when: 'onSummon',
      condition: { type: 'entry', summoned: true },
      effects: [
        { type: 'toShield', target: { owner: 'opponent', zone: 'battle', count: 2, chooser: 'owner' } },
        { type: 'toShield', target: { owner: 'opponent', zone: 'hand', count: 2, chooser: 'owner' } },
      ],
    });
    return done(1);
  }

  const wmagi = kind === 'creature' ? cur.match(/^W・マジボンバー\s*(\d+)\s*\(このクリーチャーが攻撃する時/) : null;
  if (wmagi) {
    out.abilities.push({ when: 'onAttack', effects: [{ type: 'magibomber', maxCost: Number(wmagi[1]), count: 2 }] });
    return done(1);
  }
  if (kind === 'creature' && /^激流連鎖\s*\(このクリーチャーをバトルゾーンに出した時、自分の山札の上から2枚を見る/.test(cur)) {
    out.abilities.push({
      when: 'onSummon',
      effects: [{ type: 'lookAtTop', count: 2, pickCount: 2, pickFilter: { cardType: 'creature', relativeToSource: { stat: 'cost', cmp: 'less' } }, pickTo: 'battle', restTo: 'top' }],
    });
    return done(1);
  }
  const tapSummon = kind === 'creature' ? cur.match(/^コストを支払うかわりに、自分の(.+?)(?:・クリーチャー)?を(\d+)体タップして、このクリーチャーを召喚してもよい。?$/) : null;
  if (tapSummon) {
    const filter = { race: tapSummon[1], untapped: true };
    const count = Number(tapSummon[2]);
    (out.altPlays ??= []).push({
      name: `${tapSummon[1]}を${count}体タップ`,
      cost: 0,
      civilizations: [],
      condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter }, op: '>=', right: count },
      payFirst: [{ type: 'tap', target: { owner: 'self', zone: 'battle', count, filter } }],
    });
    return done(1);
  }
  const guard = cur.match(/^自分のコスト(\d+)以下の(.+?)は攻撃もブロックもされず、呪文によって相手に選ばれない。?$/);
  if (guard) {
    out.statics.push({
      type: 'grantKeyword',
      keywords: { cannotBeAttacked: true, unblockable: true, untargetableBySpellCost: 999 },
      appliesTo: { owner: 'self', filter: { race: guard[2], maxCost: Number(guard[1]) } },
    });
    return done(1);
  }
  const gearPower = cur.match(/^これをクロスしたクリーチャーのパワーは\+(\d+)され、シールドをさらに(\d+)枚ブレイクする。?$/);
  if (gearPower) {
    const appliesTo = { owner: 'self' as const, equipped: true };
    out.statics.push({ type: 'powerMod', amount: Number(gearPower[1]), appliesTo }, { type: 'grantKeyword', keywords: { extraBreak: Number(gearPower[2]) }, appliesTo });
    return done(1);
  }
  if (/^これをクロスしたクリーチャーが離れる時、かわりにこのクロスギアを外してもよい。?$/.test(cur)) {
    out.replacements.push({ event: 'leaveBattle', subject: 'equipped', instead: 'detachGear', optional: true });
    return done(1);
  }

  if (kind === 'creature' && /^アビスラッシュ$/.test(cur)) {
    (out.altPlays ??= []).push({ name: 'アビスラッシュ', from: 'graveyard', speed: true, endOfTurn: 'deckBottom' });
    return done(1);
  }
  const abyssMana = cur.match(/^自分の山札の上から1枚をタップしてマナゾーンに置く。その後、自分のマナゾーンにあるカードがすべてアビス・カードなら、相手のクリーチャーを1体選び、このターン、そのクリーチャーのパワーを[-−‒–]?(\d+)する。?$/);
  if (abyssMana) {
    out.abilities.push({
      when: 'onCast',
      effects: [
        { type: 'deckTopTo', count: 1, to: 'mana', tapped: true },
        {
          type: 'conditional',
          condition: { type: 'compare', left: { who: 'self', zone: 'mana', filter: { not: { race: 'アビス' } } }, op: '<=', right: 0 },
          then: [{ type: 'powerMod', target: { owner: 'opponent', zone: 'battle', count: 1 }, amount: -Number(abyssMana[1]) }],
        },
      ],
    });
    return done(1);
  }
  if (/^このクリーチャー(?:をバトルゾーンに出した|が出た)時、自分のシールドを見る。その中から1枚、自分の墓地に置いてもよい。そうした場合、自分の山札の上から1枚目を、裏向きにして自分のシールドに置く。?$/.test(cur)) {
    out.abilities.push({
      when: 'onSummon',
      effects: [
        { type: 'toGraveyard', target: { owner: 'self', zone: 'shield', count: 1, upTo: true } },
        { type: 'ifChosen', then: [{ type: 'addShieldFromDeck', count: 1 }] },
      ],
    });
    return done(1);
  }
  // クロスギア
  if (/^自分のクリーチャーが出た時、このクロスギアをコストを支払わずにそのクリーチャーにクロスしてもよい。その後、相手は自身のアンタップしているクリーチャーを1体選び、タップする。?$/.test(cur)) {
    out.abilities.push({
      when: 'onOtherSummon',
      who: 'self',
      effects: [
        { type: 'optional', effects: [{ type: 'crossToEvent', target: { owner: 'self', zone: 'battle', count: 1, ref: 'event' } }] },
        { type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 1, chooser: 'owner', filter: { untapped: true } } },
      ],
    });
    return done(1);
  }
  if (/^これをクロスしたクリーチャーに「スピードアタッカー」を与え、そのクリーチャーが攻撃する時、このクロスギアをコストを支払わずに自分の他のクリーチャーにクロスしてもよい。?$/.test(cur)) {
    out.statics.push({ type: 'grantKeyword', keywords: { speedAttacker: true }, appliesTo: { owner: 'self', equipped: true } });
    out.abilities.push({ when: 'onAttack', viaEquip: true, optional: true, effects: [{ type: 'recross' }] });
    return done(1);
  }
  if (/^侍マジック\s*\(このカードをジェネレートした時、/.test(cur)) {
    const m = cur.match(/その中から《(.+?)》を1枚選び/);
    if (!m) return 0;
    out.abilities.push({
      when: 'onSummon',
      condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { race: 'サムライ' } }, op: '>=', right: 1 },
      effects: [
        { type: 'move', target: { owner: 'self', zone: 'deck', count: 1, upTo: true, filter: { nameEquals: m[1] } }, to: 'battle' },
        { type: 'shuffleDeck' },
      ],
    });
    return done(1);
  }
  if (/^これをクロスしたクリーチャーが破壊される時、墓地に置くかわりに自分の手札に戻す。?$/.test(cur)) {
    out.replacements.push({ event: 'destroyed', subject: 'equipped', instead: 'toHand' });
    return done(1);
  }
  // 深淵送り
  if (/^このクリーチャーが攻撃する時、相手のクリーチャーを1体まで選び、深淵送りにする。?/.test(cur)) {
    out.abilities.push({ when: 'onAttack', effects: [{ type: 'move', target: { owner: 'opponent', zone: 'battle', count: 1, upTo: true }, to: 'abyss' }] });
    return done(1);
  }
  const crystal = kind === 'creature' ? cur.match(/^水晶ソウル\s*(\d+)\s*\(/) : null;
  if (crystal) {
    out.keywords.crystalSoul = Number(crystal[1]);
    return done(1);
  }
  if (/^このクリーチャーが召喚によって出た時、バトルゾーンと墓地にある相手のクリーチャーを好きな数選ぶ。その選んだクリーチャーの「このクリーチャーが出た時」で始まる能力をすべて、自分が使う。?$/.test(cur)) {
    out.abilities.push({
      when: 'onSummon',
      condition: { type: 'entry', summoned: true },
      effects: [{ type: 'useAbilityOf', target: { owner: 'opponent', zone: 'battle', extraZones: ['graveyard'], count: 'all', upTo: true, filter: { hasOnSummonAbility: true } }, when: 'onSummon' }],
    });
    return done(1);
  }
  if (kind === 'creature' && /^ネクスト・ブレイカー\s*\(/.test(cur)) {
    out.keywords.nextBreaker = true;
    return done(1);
  }
  const yobi = cur.match(/^自分の手札から召喚によって出た他の(.+?)・クリーチャーすべてに、そのターン「ドラゴン・ヨビニオン」を与える。?$/);
  if (yobi) {
    out.abilities.push({
      when: 'onOtherSummon',
      who: 'self',
      filter: { race: yobi[1] },
      condition: { type: 'entry', summoned: true, from: ['hand'] },
      effects: [{ type: 'yobinionFor', race: yobi[1] }],
    });
    return done(1);
  }
  // ∞ソウルシフト側の攻撃時：山札の上から見つけたカードを、このクリーチャーの上に置く
  const onSelf = cur.match(/^このクリーチャーが攻撃する時、自分の山札の上から(\d+)枚を見る。その中から名前に《(.+?)》とあるクリーチャーを1体選び、このクリーチャーの上に置いてもよい。その後、山札をシャッフルする。?$/);
  if (onSelf) {
    out.abilities.push({ when: 'onAttack', effects: [{ type: 'evolveOntoSelf', count: Number(onSelf[1]), nameIncludes: onSelf[2] }] });
    return done(1);
  }
  const fort = kind === 'creature' ? cur.match(/^フォートE:(.+?)\s*\(このクリーチャー(?:をバトルゾーンに出した|が出た)時、/) : null;
  if (fort && /^各プレイヤーは、?自身の手札をすべて捨てる。?$/.test(next)) {
    out.abilities.push({ when: 'onSummon', condition: { type: 'paidWithRace', race: fort[1] }, effects: (['self', 'opponent'] as const).map((owner) => ({ type: 'move' as const, target: { owner, zone: 'hand' as const, count: 'all' as const }, to: 'graveyard' as const })) });
    return done(2);
  }
  if (fort && /^山札を見る。その中からカードを1枚選び、相手に見せてから手札に加えてもよい。その後、山札をシャッフルする。?$/.test(next)) {
    out.abilities.push({
      when: 'onSummon',
      condition: { type: 'paidWithRace', race: fort[1] },
      effects: [{ type: 'move', target: { owner: 'self', zone: 'deck', count: 1, upTo: true }, to: 'hand' }, { type: 'shuffleDeck' }],
    });
    return done(2);
  }
  const launcher = kind === 'spell' ? cur.match(/^ランチャーE:([^()]+?)\s*(?:\(この呪文を唱える時、.*)?$/) : null;
  const then = launcher ? launcherThen(next, launcher[1]) : null;
  if (launcher && then) {
    out.abilities.push({ when: 'onCast', effects: [{ type: 'launcherE', race: launcher[1], then }] });
    return done(2);
  }
  if (launcher && /^自分の山札を見る。その中から、この呪文(?:を唱えた時に|を唱える時に|の効果で)タップした/.test(next)) {
    out.abilities.push({ when: 'onCast', effects: [{ type: 'launcherE', race: launcher[1] }] });
    return done(2);
  }
  const lock = /^バトルゾーンにある自分のクリーチャーを1体選ぶ。その後、相手プレイヤーはバトルゾーンにある自身のクリーチャーを1体選ぶ。選ばれたクリーチャー以外のクリーチャーはこのターンと次のターン、攻撃できない。?$/.test(cur);
  if (lock) {
    out.abilities.push({ when: 'onCast', effects: [{ type: 'lockAllBut' }] });
    return done(1);
  }
  if (/^Evoチャージャー\s*\(この呪文を唱えた後、/.test(cur)) {
    out.keywords.charger = true;
    out.abilities.push({ when: 'onCast', effects: [{ type: 'underOrShieldPile', target: { owner: 'self', zone: 'mana', count: 1, upTo: true, filter: { cardType: 'creature' } }, host: { evolution: true }, mode: 'under' }] });
    return done(1);
  }

  if (/^S・トリガーX\s*\(このクロスギアをシールドゾーンから手札に加える時/.test(cur)) {
    out.keywords.shieldTrigger = true;
    out.keywords.crossOnTrigger = true;
    return done(1);
  }
  const sabaki = kind === 'spell' ? cur.match(/^サバキZ\s*\((裁きの紋章)が自分のシールドゾーンから手札に加えられた時/) : null;
  if (sabaki) {
    (out.handTriggers ??= []).push({
      when: 'ownShieldToHand',
      filter: { nameIncludes: sabaki[1] },
      cutIn: 'サバキZ',
      effects: [
        { type: 'move', target: { owner: 'self', zone: 'hand', count: 1, upTo: true, filter: { nameIncludes: sabaki[1] } }, to: 'graveyard' },
        { type: 'ifChosen', then: [{ type: 'playFree', target: { owner: 'self', zone: 'hand', count: 1, filter: { selfOnly: true } }, as: 'spell' }] },
      ],
    });
    return done(1);
  }
  if (kind === 'spell' && /^この呪文を自分の手札から唱えた後、墓地に置くかわりに自分のシールド1つの上に表向きにして置く。?$/.test(cur)) {
    out.keywords.spellToShield = true;
    return done(1);
  }
  if (/^このクリーチャーが離れた時、その下にコスト9のクリーチャーがあれば、自分の山札の上から9枚を見る。その中から光のコスト9のクリーチャーを1体出してもよい。残りをシャッフルして山札の下に置く。?$/.test(cur)) {
    out.abilities.push({
      when: 'onLeave',
      condition: { type: 'hadUnderCost', cost: 9 },
      effects: [{ type: 'lookAtTop', count: 9, pickCount: 1, pickFilter: { civilization: 'light', cardType: 'creature', minCost: 9, maxCost: 9 }, pickTo: 'battle', restTo: 'deckBottom' }],
    });
    return done(1);
  }
  if (/^自分のターンのはじめに、相手とパワー・ガチンコ・ジャッジしてもよい。自分が勝ったら、こうして自分が表向きにしたクリーチャーを山札の下に置くかわりにコストを支払わずに召喚してもよい。こうして召喚したら、このクリーチャーを手札に戻す。/.test(cur)) {
    out.abilities.push({ when: 'onTurnStart', optional: true, effects: [{ type: 'gachinko', power: true, then: [], winPlay: true }] });
    return done(1);
  }
  if (/^相手が呪文を唱えた時、その呪文とコストが同じジョーカーズ・カードを1枚、自分の手札から捨ててもよい。そうしたら、その呪文は効果を失う。?$/.test(cur)) {
    out.keywords.spellCounter = 'ジョーカーズ';
    return done(1);
  }
  if (kind === 'spell' && /^ワンダブル\s*\(このカードのコストを両方支払って/.test(cur)) {
    (out.altPlays ??= []).push({ name: 'ワンダブル', both: true });
    return done(1);
  }
  const gzero = cur.match(/^G・ゼロ\s*[-−‐－–:]\s*バトルゾーンにこのクリーチャーがリンクできる、カードが(\d+)枚リンクしている自分のゴッドがあれば/);
  if (gzero) {
    out.gZero = { type: 'godLinkCount', min: Number(gzero[1]) };
    return done(1);
  }
  const gnames = cur.match(/^G・リンク《(.+?)》の左横、《(.+?)》の右横、または《(.+?)》の上側。?$/);
  if (gnames) {
    out.keywords.gLink = 'center';
    out.keywords.gLinkNames = gnames.slice(1, 4);
    return done(1);
  }
  if (/^このクリーチャーが攻撃する時、このクリーチャーに含まれるカードの枚数よりコストが小さい相手のクリーチャーをすべて破壊する。その後、このクリーチャーに含まれるカードの枚数よりコストが小さいクリーチャーをすべて、自分の墓地からバトルゾーンに出す。?$/.test(cur)) {
    const filter = { cardType: 'creature' as const, costBelowCount: { who: 'self' as const, zone: 'under' as const, includeSource: true } };
    out.abilities.push({
      when: 'onAttack',
      effects: [
        { type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 'all', filter } },
        { type: 'move', target: { owner: 'self', zone: 'graveyard', count: 'all', filter }, to: 'battle' },
      ],
    });
    return done(1);
  }

  // 仁義：他の自分のクリーチャーが離れた時（マナゾーンを離れた時の誘発はない）
  const jingi = kind === 'creature' ? cur.match(/^仁義\s*\(自分の他のクリーチャーがバトルゾーン.*?離れた時、このクリーチャーの能力を使ってもよい\)\s*(.+)$/) : null;
  if (jingi) {
    const effects = h.body(jingi[1]);
    if (!effects) return 0;
    out.abilities.push({ when: 'onOtherLeave', who: 'self', optional: true, effects });
    return done(1);
  }

  // 返霊N／地獄返霊N：墓地のN枚を山札の下に置いたら、次の行の能力を使う
  const henrei = kind === 'creature' ? cur.match(/^(?:地獄)?返霊(\d+)\s*\(このクリーチャーが攻撃する時/) : null;
  if (henrei && next) {
    const effects = h.body(unmark(next));
    if (!effects) return 0;
    const n = Number(henrei[1]);
    out.abilities.push({
      when: 'onAttack',
      condition: { type: 'compare', left: { who: 'self', zone: 'graveyard' }, op: '>=', right: n },
      effects: [{ type: 'optional', effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: n }, to: 'deckBottom' }, ...effects] }],
    });
    return done(2);
  }

  // ブレイク・ボーナス：攻撃の終わりに、その攻撃でブレイクしたシールド1枚につき b 能力を使う
  if (kind === 'creature' && /^ブレイク・ボーナス\s*\(/.test(cur) && next) {
    const effects = h.body(unmark(next));
    if (!effects) return 0;
    out.abilities.push({ when: 'onAttackEnd', optional: true, effects: [{ type: 'repeat', per: 'brokeThisAttack', unit: 1, effects }] });
    return done(2);
  }

  // ナイト・マジックの追加分：{k} の能力を、自分のナイトの数だけ追加で使ってもよい
  const knight = kind === 'spell' ? cur.match(/^\{?k\}?\s+(.+)$/) : null;
  if (knight && /^キング・ナイト・マジック\s*\(/.test(next)) {
    const effects = h.body(knight[1]);
    if (!effects) return 0;
    out.abilities.push({ when: 'onCast', effects });
    out.abilities.push({
      when: 'onCast',
      condition: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { race: 'ナイト' } }, op: '>=', right: 1 },
      effects: [{ type: 'optional', effects: [{ type: 'repeat', per: { who: 'self', zone: 'battle', filter: { race: 'ナイト' } }, unit: 1, effects }] }],
    });
    return done(2);
  }

  // 爆進ダブル：2つの選択肢の後ろの行が「条件を満たせば両方選べる」
  if (/^次のうちいずれかひとつを選ぶ。?$/.test(cur) && /^爆進ダブル\s*\(/.test(norm(lines[i + 3]?.line))) {
    const texts = [norm(lines[i + 1].line), norm(lines[i + 2].line)];
    const parsed = texts.map((t) => h.body(t));
    if (parsed.some((p) => !p)) return 0;
    out.abilities.push({
      when: 'onCast',
      effects: [
        {
          type: 'chooseOne',
          options: texts.map((label, j) => ({ label, effects: parsed[j]! })),
          bothIf: { type: 'compare', left: { who: 'self', zone: 'battle', filter: { cardType: 'evolution' } }, op: '>=', right: 1 },
        },
      ],
    });
    return done(4);
  }

  // ホーリー・フィールド：条件を満たせば、前の行の「1体」が「2体まで」になる
  if (/^ホーリー・フィールド\s*\(自分のシールドの数が相手以上/.test(next) && /かわりに/.test(norm(lines[i + 2]?.line))) {
    const base = h.body(cur);
    const strong = h.body(norm(lines[i + 2].line).replace(/[1一]体のかわりに/, ''));
    if (!base || !strong) return 0;
    out.abilities.push({
      when: kind === 'spell' ? 'onCast' : 'onSummon',
      effects: [{ type: 'conditional', condition: { type: 'compare', left: { who: 'self', zone: 'shield' }, op: '>=', right: { who: 'opponent', zone: 'shield' } }, then: strong, else: base }],
    });
    return done(3);
  }

  // ターボラッシュ：自分の他のクリーチャーがシールドをブレイクした時、r 能力
  if (kind === 'creature' && /^ターボラッシュ\s*\(自分の他のクリーチャーがシールドをブレイクした時/.test(cur) && next) {
    const effects = h.body(unmark(next).replace(/\([^()]*\)\s*$/, ''));
    if (!effects) return 0;
    out.abilities.push({ when: 'onOtherBreak', who: 'self', effects });
    return done(2);
  }

  // サイレントスキル：タップしていたら、アンタップするかわりに i 能力を使ってもよい
  if (kind === 'creature' && /^サイレントスキル\s*\(/.test(cur) && next) {
    const effects = h.body(unmark(next));
    if (!effects) return 0;
    out.keywords.silentSkill = true;
    out.abilities.push({
      when: 'onTurnStart',
      condition: { type: 'selfTapped' },
      effects: [{ type: 'optional', effects, otherwise: [{ type: 'selfAction', action: 'untap' }] }],
    });
    return done(2);
  }

  // ウェーブストライカー：パワー増加と「〇ステルス」（相手のマナにその文明があればブロックされない）
  const stealth = next.match(/^このクリーチャーのパワーは\+(\d+)され、「(光|水|闇|火|自然)ステルス」を得る。?/);
  const frame = stealth ? h.grant(lines[i].line) : null;
  if (stealth && frame) {
    if (frame.label === 'ウェーブストライカー') out.keywords.waveStriker = true;
    const appliesTo = { owner: 'self' as const, onlySelf: true };
    out.statics.push({ type: 'powerMod', amount: Number(stealth[1]), appliesTo, condition: frame.condition });
    out.statics.push({
      type: 'grantKeyword',
      keywords: { unblockable: true },
      appliesTo,
      condition: { type: 'and', conditions: [frame.condition, { type: 'compare', left: { who: 'opponent', zone: 'mana', filter: { civilization: CIV[stealth[2] as keyof typeof CIV] } }, op: '>=', right: 1 }] },
    });
    return done(2);
  }
  return 0;
}

/** ランチャーEでタップした数（パワー）に応じた効果。読めない文は null */
function launcherThen(text: string, race: string): EffectDef[] | null {
  const each = (...effects: EffectDef[]): EffectDef[] => [{ type: 'repeat', per: 'chosen', unit: 1, effects }];
  if (text.startsWith('この呪文を唱えた時にタップした' + race + 'の2倍の枚数のカードを山札の上から表向きにする'))
    return each({ type: 'lookAtTop', count: 2, pickCount: 2, pickFilter: { race }, pickTo: 'hand', restTo: 'deckBottom', ordered: true });
  if (/^この呪文を唱えた時にタップした.+?1体につき1枚、相手のシールドを選び、相手はそれを手札に加える/.test(text))
    return each({ type: 'move', target: { owner: 'opponent', zone: 'shield', count: 1 }, to: 'hand' });
  if (/^この呪文を唱えた時にタップした.+?のパワーの合計と、同じかそれ以下のパワーを持つ相手のクリーチャーを1体破壊する/.test(text))
    return [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1, maxPowerSumOfChosen: true } }];
  if (/^この呪文を唱えた時タップした.+?1体につき1枚、自分の山札の上から1枚をマナゾーンに加える/.test(text))
    return each({ type: 'addManaFromDeck', count: 1 });
  return null;
}

const gatePay = (text: string): { count: number; filter: { anyOf?: { race: string }[]; race?: string } } => {
  const races = text.split(/と|、/);
  return races.length === 1 ? { count: 1, filter: { race: races[0] } } : { count: races.length > 2 ? races.length : 1, filter: { anyOf: races.map((race) => ({ race })) } };
};

const attacker = { owner: 'self' as const, zone: 'battle' as const, count: 'all' as const, ref: 'event' as const };

function classicBioK(t: string): EffectDef[] | null {
  if (/^自分の山札を見る。その中から、攻撃している自分のクリーチャーと同じ名前のクリーチャーを1体選び、相手に見せてから手札に加える/.test(t))
    return [
      { type: 'choose', target: attacker },
      { type: 'move', target: { owner: 'self', zone: 'deck', count: 1, upTo: true, sameNameAsChosen: true, filter: { cardType: 'creature' } }, to: 'hand' },
      { type: 'shuffleDeck' },
    ];
  if (/^カードを2枚まで引いてもよい/.test(t)) return [{ type: 'draw', count: 2, upTo: true }];
  if (/^(?:このターン|そのターンの終わりまで)、攻撃している自分のクリーチャーは「W・ブレイカー」を得る/.test(t)) return [{ type: 'grantKeyword', target: attacker, keywords: { breaker: 2 } }];
  if (/^光の呪文を2枚まで、自分の墓地から手札に戻す/.test(t))
    return [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 2, upTo: true, filter: { cardType: 'spell', civilization: 'light' } }, to: 'hand' }];
  return null;
}

function classicBioT(t: string): EffectDef[] | null {
  const body = t.replace(/^(?:このターン|そのターンの終わりまで)、/, '');
  const up = body.match(/^攻撃している自分のクリーチャーのパワー(?:は|を)\+(\d+)(?:され|し)(る|、ターンの終わりにアンタップされる|.*アンタップする)/);
  if (up)
    return [
      { type: 'powerMod', target: attacker, amount: Number(up[1]) },
      ...(body.includes('アンタップ') ? [{ type: 'atTurnEnd' as const, effects: [{ type: 'untap' as const, target: attacker }] }] : []),
    ];
  if (/^攻撃している自分のクリーチャーは「スレイヤー」を得る/.test(body)) return [{ type: 'grantKeyword', target: attacker, keywords: { slayer: true } }];
  const pa = body.match(/^攻撃している自分のクリーチャーは「パワーアタッカー\+(\d+)」を得る/);
  if (pa) return [{ type: 'grantKeyword', target: attacker, keywords: { powerAttacker: Number(pa[1]) } }];
  if (/それぞれ持ち主の手札に戻す/.test(body)) return [{ type: 'returnBattlers' }];
  return null;
}
