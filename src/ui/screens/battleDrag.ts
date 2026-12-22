import { isCreatureType, isNonCreaturePermanent, ZONE_LABEL, type ZoneName } from '../../core/cards/types';
import type { CardRegistry } from '../../core/cards/registry';
import { attackTargets, canPlay, altPlaysOf, canPlayAlt, def, evolutionBases, isIdle, untappedPaySources } from '../../core/engine/queries';
import { applyAction } from '../../core/engine/engine';
import { other, type Action, type GameState, type PlayerId } from '../../core/engine/types';

/** ドラッグの落とし先。盤面の要素に data-drop="zone:0:mana" / "card:<iid>" / "plate:1" で付ける */
export type DropTarget = { kind: 'zone'; player: PlayerId; zone: ZoneName } | { kind: 'card'; iid: string } | { kind: 'plate'; player: PlayerId };

/** charge＝マナ（緑） play＝召喚・進化（シアン） attack＝クリーチャーへ攻撃（赤） break＝プレイヤーへ攻撃（金） manual＝手動移動 */
export type DropTone = 'charge' | 'play' | 'attack' | 'break' | 'manual';

export interface DropResult {
  label: string;
  tone: DropTone;
  /** play は進化元・NEO進化の選択が要るので画面側で処理する */
  run: { type: 'action'; action: Action } | { type: 'play'; iid: string } | { type: 'chooseSide'; iid: string };
}

/** 手札から今使える別のコスト（B・A・D・J・O・E など）の番号。フシギバースや決まった時に聞かれるものは除く */
export function handAltPlays(g: GameState, reg: CardRegistry, iid: string): number[] {
  const inst = g.cards[iid];
  if (!inst || inst.zone !== 'hand') return [];
  return altPlaysOf(g, reg, iid).flatMap((alt, idx) => (!alt.timing && !alt.fushigi && (alt.from ?? 'hand') === 'hand' && canPlayAlt(g, reg, inst.owner, iid, idx) ? [idx] : []));
}

/** 支払うマナを自分で選ぶ：選べるカードと、自動で選ばれるマナ（そのまま実行した時にタップされるもの）。選ぶ余地がなければ null */
export function manaPickOf(g: GameState, reg: CardRegistry, a: Action): { cands: string[]; chosen: string[] } | null {
  if ((a.type !== 'PLAY_CARD' && a.type !== 'CROSS') || a.manaIids) return null;
  const cands = untappedPaySources(g, reg, a.player).map((x) => x.iid).filter((m) => m !== a.iid);
  const r = applyAction(g, a, reg);
  if (r.error) return null;
  const chosen = cands.filter((m) => r.state.cards[m]?.tapped);
  return chosen.length && cands.length > chosen.length ? { cands, chosen } : null;
}

/** 選んだマナで支払えるか */
export const manaPickValid = (g: GameState, reg: CardRegistry, a: Action, chosen: string[]): boolean =>
  (a.type === 'PLAY_CARD' || a.type === 'CROSS') && !applyAction(g, { ...a, manaIids: chosen }, reg).error;

export const dropKey = (t: DropTarget): string => (t.kind === 'zone' ? `zone:${t.player}:${t.zone}` : t.kind === 'card' ? `card:${t.iid}` : `plate:${t.player}`);

export function parseDropKey(s: string | undefined | null): DropTarget | null {
  if (!s) return null;
  const [kind, a, b] = s.split(':');
  if (kind === 'zone') return { kind, player: Number(a) as PlayerId, zone: b as ZoneName };
  if (kind === 'card') return { kind, iid: a };
  if (kind === 'plate') return { kind, player: Number(a) as PlayerId };
  return null;
}

/**
 * カード iid を落とし先 t に落とした時に何が起きるか。何も起きないなら null。
 * 攻撃 → 召喚・マナチャージ（ルール上の操作） → 手動移動 の順に判定する。
 */
export function resolveDrop(g: GameState, reg: CardRegistry, iid: string, t: DropTarget, canControl: (p: PlayerId) => boolean): DropResult | null {
  const inst = g.cards[iid];
  if (!inst || !canControl(inst.owner)) return null;
  const owner = inst.owner;
  const opp = other(owner);

  // 攻撃
  if (inst.zone === 'battle' && isIdle(g) && g.activePlayer === owner) {
    const targets = attackTargets(g, reg, owner, iid);
    if (t.kind === 'card' && targets.some((x) => x.kind === 'creature' && x.iid === t.iid)) {
      return { label: `${def(g, reg, t.iid).name} を攻撃`, tone: 'attack', run: { type: 'action', action: { type: 'ATTACK', player: owner, attacker: iid, target: { kind: 'creature', iid: t.iid } } } };
    }
    // カードの上に落とした時は、そのカードのゾーンに落としたものとして見る（シールドのカードの上など）
    const tc = t.kind === 'card' ? g.cards[t.iid] : undefined;
    const tz = t.kind === 'zone' ? t : tc ? { player: tc.owner, zone: tc.zone } : null;
    const atPlayer = (t.kind === 'plate' && t.player === opp) || (!!tz && tz.player === opp && (tz.zone === 'shield' || (tz.zone === 'battle' && t.kind === 'zone')));
    if (atPlayer && targets.some((x) => x.kind === 'player')) {
      const label = g.players[opp].zones.shield.length > 0 ? 'シールドブレイク' : 'ダイレクトアタック';
      return { label, tone: 'break', run: { type: 'action', action: { type: 'ATTACK', player: owner, attacker: iid, target: { kind: 'player' } } } };
    }
  }
  if (t.kind === 'plate') return null;

  // カードの上に落とした時：進化元なら進化、それ以外はそのカードのゾーンに落としたことにする
  let zoneT: { player: PlayerId; zone: ZoneName };
  if (t.kind === 'card') {
    const tc = g.cards[t.iid];
    if (!tc || t.iid === iid) return null;
    if (inst.zone === 'hand' && tc.zone === 'battle' && canPlay(g, reg, owner, iid) && evolutionBases(g, reg, owner, iid).includes(t.iid)) {
      const d = def(g, reg, iid);
      if (d.type === 'evolution' || d.neoEvolution) {
        return { label: `${def(g, reg, t.iid).name} に進化`, tone: 'play', run: { type: 'action', action: { type: 'PLAY_CARD', player: owner, iid, evolveOn: t.iid } } };
      }
    }
    zoneT = { player: tc.owner, zone: tc.zone };
  } else zoneT = t;

  // 自分のゾーンにだけ動かせる
  if (zoneT.player !== owner || zoneT.zone === inst.zone) return null;

  if (inst.zone === 'hand') {
    if (zoneT.zone === 'mana' && g.activePlayer === owner && g.phase === 'charge' && !g.players[owner].chargedThisTurn && isIdle(g)) {
      return { label: 'マナチャージ', tone: 'charge', run: { type: 'action', action: { type: 'CHARGE_MANA', player: owner, iid } } };
    }
    if (zoneT.zone === 'battle') {
      const d = def(g, reg, iid);
      // ツインパクトは、コストが払えるかに関係なく必ず使う面を選ばせる（払えない面のボタンは押せない）
      if (d.twin) return { label: '使う面を選ぶ', tone: 'play', run: { type: 'chooseSide', iid } };
      // B・A・D など別のコストで使えるなら、どの方法で使うかを選ばせる
      if (handAltPlays(g, reg, iid).length) return { label: '使い方を選ぶ', tone: 'play', run: { type: 'chooseSide', iid } };
      if (canPlay(g, reg, owner, iid)) return { label: d.type === 'spell' ? '唱える' : d.type === 'tamaseed' ? '使う' : '召喚する', tone: 'play', run: { type: 'play', iid } };
    }
  }
  // 手動移動はルールどおりに処理する（破壊された時・出た時などが誘発する）。ラベルで分かるようにする
  const d = def(g, reg, iid);
  const to = zoneT.zone;
  const ruleLabel =
    inst.zone === 'battle' && to === 'graveyard' ? '破壊する'
    : inst.zone === 'battle' && to === 'hand' ? '手札に戻す'
    : to === 'battle' && d.type !== 'evolution' && (isCreatureType(d.type) || isNonCreaturePermanent(d.type)) ? 'バトルゾーンに出す'
    : inst.zone === 'hand' && to === 'graveyard' ? '捨てる'
    : null;
  return {
    label: ruleLabel ? `${ruleLabel}（手動）` : `${ZONE_LABEL[zoneT.zone]}へ移動（手動）`,
    tone: 'manual',
    run: { type: 'action', action: { type: 'MANUAL_MOVE', player: owner, iid, to: zoneT.zone } },
  };
}
