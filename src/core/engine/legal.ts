import { applyAction } from './engine';
import type { CardRegistry } from '../cards/registry';
import { attackTargets, canPlay, canTapAbility, tapAbilitySources, forcedAttackers, canPlayAlt, altPlaysOf, choosePayment, def, defaultEvolveSources, evolveSourceCandidates, multiEvolveSpec, evolutionBases, fushigiCandidates, isIdle, minimalSacrifice, canChargeCard } from './queries';
import type { Action, GameState, PlayerId } from './types';

/**
 * 入力待ちでない時にターンプレイヤーが取れる合法アクションの一覧。
 * （pending への応答は AI / UI がそれぞれ候補から組み立てる）
 */
export function getLegalActions(state: GameState, reg: CardRegistry, player: PlayerId): Action[] {
  if (!isIdle(state) || state.activePlayer !== player) return [];
  const out: Action[] = [];
  const P = state.players[player];
  if (state.phase === 'charge' && !P.chargedThisTurn) {
    for (const iid of [...P.zones.hand, ...P.zones.graveyard.filter((x) => canChargeCard(state, reg, player, x))]) out.push({ type: 'CHARGE_MANA', player, iid });
  }
  if (state.phase === 'charge' || state.phase === 'main') {
    // 手札と、墓地などから召喚できるカード（「このクリーチャーを自分の墓地から召喚してもよい」）
    for (const iid of [...P.zones.hand, ...P.zones.graveyard, ...P.zones.mana, ...P.zones.hyperspatial, ...P.zones.deck.slice(-1)]) {
      if (!canPlay(state, reg, player, iid, 'main')) continue;
      // ササゲール：使わないと払えない時だけ、少ない数で破壊する
      const sac = minimalSacrifice(state, reg, player, iid) ?? [];
      const extra = sac.length ? { sacrifice: sac } : {};
      const mspec = multiEvolveSpec(def(state, reg, iid));
      const sc = def(state, reg, iid).selfCost;
      if (sc?.perEvolve || sc?.perEvolveCost) {
        // 進化元で軽くなるカードは、選んだ進化元によって払えないことがある：実際に通る出し方だけを出す
        const base: Action = { type: 'PLAY_CARD', player, iid, ...extra };
        const all = evolveSourceCandidates(state, reg, player, iid);
        const src = mspec && !mspec.deckTop ? defaultEvolveSources(state, reg, player, iid) : null;
        const tries: Action[] = mspec
          ? [src ? { ...base, evolveFrom: src } : base, { ...base, evolveFrom: all }]
          : [base, ...evolutionBases(state, reg, player, iid).filter((b) => !sac.includes(b)).map((b) => ({ ...base, evolveOn: b }))];
        const ok = tries.filter((x) => !applyAction(state, x, reg).error);
        out.push(...(mspec ? ok.slice(0, 1) : ok));
      } else if (mspec) {
        // マナ進化・墓地進化・進化V/GV など：進化元をそろえて出す
        const src = mspec.deckTop ? null : defaultEvolveSources(state, reg, player, iid);
        out.push({ type: 'PLAY_CARD', player, iid, ...(src ? { evolveFrom: src } : {}), ...extra });
      } else if (def(state, reg, iid).type === 'evolution') {
        for (const b of evolutionBases(state, reg, player, iid)) if (!sac.includes(b)) out.push({ type: 'PLAY_CARD', player, iid, evolveOn: b, ...extra });
      } else if (def(state, reg, iid).neoCostReduce && !sac.length && choosePayment(state, reg, player, iid) === null) {
        // NEO進化クリーチャーとして召喚しないと払えない：進化元に重ねる
        const b = evolutionBases(state, reg, player, iid)[0];
        if (b) out.push({ type: 'PLAY_CARD', player, iid, evolveOn: b });
      } else out.push({ type: 'PLAY_CARD', player, iid, ...extra });
    }
    // 別のコストでの使い方（リサイクル・ギャラクシールド・フシギバースなど）
    for (const iid of [...P.zones.hand, ...P.zones.graveyard, ...P.zones.mana, ...P.zones.hyperspatial, ...P.zones.deck.slice(-1)]) {
      altPlaysOf(state, reg, iid).forEach((alt, idx) => {
        if (alt.fushigi) {
          const c = fushigiCandidates(state, reg, player, iid, idx);
          if (c.length) out.push({ type: 'PLAY_CARD', player, iid, alt: idx, sacrifice: [c[0]] });
        } else if (canPlayAlt(state, reg, player, iid, idx)) out.push({ type: 'PLAY_CARD', player, iid, alt: idx });
      });
    }
    // ツインパクトの呪文側
    for (const iid of P.zones.hand) {
      if (def(state, reg, iid).twin && canPlay(state, reg, player, iid, 'twin')) out.push({ type: 'PLAY_CARD', player, iid, side: 'twin' });
    }
  }
  if (state.phase === 'charge' || state.phase === 'main' || state.phase === 'attack') {
    for (const iid of P.zones.battle) {
      for (const target of attackTargets(state, reg, player, iid)) out.push({ type: 'ATTACK', player, attacker: iid, target });
      if (canTapAbility(state, reg, player, iid))
        for (const via of tapAbilitySources(state, reg, player, iid)) out.push({ type: 'TAP_ABILITY', player, iid, ...(via === iid ? {} : { via }) });
    }
  }
  for (const iid of P.zones.mana) if (canTapAbility(state, reg, player, iid)) out.push({ type: 'TAP_ABILITY', player, iid });
  // 「可能なら毎ターン攻撃する」クリーチャーが攻撃できるうちは、攻撃フェイズを終われない
  const forced = forcedAttackers(state, reg, player).length > 0;
  if (!(forced && state.phase === 'attack')) out.push({ type: 'NEXT_PHASE', player });
  if (!forced) out.push({ type: 'END_TURN', player });
  return out;
}
