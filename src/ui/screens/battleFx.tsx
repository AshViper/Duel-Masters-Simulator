import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ZONE_LABEL, type CardDefinition, type ZoneName } from '../../core/cards/types';
import { def as cardDef, forbiddenDef } from '../../core/engine/queries';
import type { GameEvent, GameState, PlayerId } from '../../core/engine/types';
import { useApp } from '../../store/appStore';
import { CardView } from '../components/CardView';
import { LookOwnerContext } from '../cardLooks';

/**
 * 行動の演出。盤面が変わるたびに、直前の行動で起きたイベント（GameState.lastEvents）を読んで
 * ・何が起きたかのテロップ（右側に積む。自分は青、相手は赤）
 * ・カードそのものの光り方（召喚・攻撃・ブロック・タップなど。DOM に一時的なクラスを付ける）
 * ・攻撃の矢印、破壊・バウンスで消えたカードの残像、唱えた呪文の大写し
 * を出す。CPU・オンラインの相手の行動も同じ仕組みで見える。盤面全体は描き直さない。
 */

type FxTone = 'summon' | 'spell' | 'charge' | 'attack' | 'block' | 'battle' | 'break' | 'destroy' | 'leave' | 'draw' | 'trigger' | 'gachinko' | 'seal' | 'unseal' | 'forbidden';

/** 禁断解放・禁断爆発：画面全体の演出（鼓動が震えてひび割れ、閃光とともに禁断クリーチャーへ裏返る） */
interface Unleash {
  id: number;
  /** 裏返った盤面のカード（演出が終わるまで隠す） */
  iid: string;
  player: PlayerId;
  front: CardDefinition;
  back: CardDefinition;
  /** 最終禁断（FORBIDDEN STAR）の禁断爆発 */
  final: boolean;
}
const UNLEASH_MS = 4200;
/** 動きを減らす設定の時：止まった絵（裏返った後のカードと題字）だけを短く見せる */
const UNLEASH_REDUCED_MS = 1800;

/** 最終禁断フィールドの四隅の位置（封印の並び順＝公式テキストの順：β左下・α左上・δ右上・γ右下） */
const CORNER_POS = ['bl', 'tl', 'tr', 'br'] as const;

/**
 * 裏返る前の禁断の鼓動・最終禁断フィールドの封印の表示。鼓動は残りの封印を錠の列で、
 * 最終禁断フィールドは四隅の封印を宝石で（外れた隅は割れた跡）見せる
 */
export function ForbiddenSeals({ iid, seals, corners, labels }: { iid: string; seals: number; corners?: (string | null)[]; labels?: string[] }) {
  if (corners) {
    return (
      <>
        {corners.map((c, k) => (
          <span key={k} className={`corner-seal ${CORNER_POS[k] ?? 'br'} ${c ? 'on' : 'off'}`} data-fx-corner={`${iid}:${k}`} title={c ? `封印：外れた時「${labels?.[k] || '禁断爆発'}」` : '封印は外れた'} />
        ))}
        <span className="under-badge seal-badge forbidden-seal-badge" title="封印がすべて外れると禁断爆発する">封印 {seals}/4</span>
      </>
    );
  }
  return (
    <span className="seal-locks" title={`封印 ${seals}つ（すべて外れると禁断解放）`}>
      {Array.from({ length: seals }, (_, k) => (
        <i key={k} className="seal-lock" style={{ ['--k' as string]: k }} />
      ))}
      <b>{seals}</b>
    </span>
  );
}

/** カットイン：S・トリガー・G・ストライク・革命チェンジ・侵略など見せ場で、画面を横切る帯にカードと文字を出す */
interface CutIn {
  id: number;
  player: PlayerId;
  card: CardDefinition;
  label: string;
}
const CUTIN_MS = 1700;
/** 動きを減らす設定の時は止まった帯を短く見せる */
const CUTIN_REDUCED_MS = 1100;

/** ガチンコ・ジャッジ：めくった2枚を並べて、数値と勝ち負けを見せる */
interface Judge {
  id: number;
  label: string;
  win: boolean;
  sides: { player: PlayerId; card?: CardDefinition; value: string; won: boolean }[];
}
const JUDGE_MS = 2400;

/** 山札の上から表向きにしたカード：並べて見せ、取ったカードを光らせる（条件に合うものをすべて取る効果） */
interface Reveal {
  id: number;
  player: PlayerId;
  source?: CardDefinition;
  cards: { card?: CardDefinition; picked: boolean }[];
  toLabel: string;
}
const REVEAL_MS = 3000;

interface FeedItem {
  id: number;
  tone: FxTone;
  player: PlayerId | null;
  title: string;
  text?: string;
  card?: CardDefinition;
}

interface Ghost {
  id: number;
  card?: CardDefinition;
  faceDown?: boolean;
  x: number;
  y: number;
  w: number;
  kind: 'destroy' | 'leave' | 'unseal';
  label: string;
}

interface Arrow {
  id: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
  kind: 'attack' | 'block';
}

interface Spotlight {
  id: number;
  card: CardDefinition;
  player: PlayerId;
  label: string;
}

let seq = 0;
const FEED_MS = 2600;
const FEED_MS_THEIRS = 4200;
const FEED_MAX = 5;

const cardEl = (iid: string) => document.querySelector<HTMLElement>(`.board [data-testid="card-${iid}"]`);
const center = (el: Element | null) => {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

/** 要素に演出用のクラスを一時的に付ける（アニメーションが終わったら外す） */
function pulse(el: Element | null, cls: string, ms = 1100) {
  if (!el) return;
  el.classList.remove(cls);
  // 同じクラスを付け直してもアニメーションが最初から動くように、一度レイアウトを確定させる
  void (el as HTMLElement).offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms);
}

const LEAVE_LABEL: Partial<Record<ZoneName, string>> = {
  hand: '手札へ',
  mana: 'マナへ',
  deck: '山札へ',
  shield: 'シールドへ',
  graveyard: '墓地へ',
  hyperspatial: '超次元へ',
};

export function ActionFx({ g, me, solo }: { g: GameState; me: PlayerId; solo: boolean }) {
  const registry = useApp((s) => s.registry);
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [ghosts, setGhosts] = useState<Ghost[]>([]);
  const [arrows, setArrows] = useState<Arrow[]>([]);
  const [spot, setSpot] = useState<Spotlight | null>(null);
  /** ガチンコ・ジャッジは続けて何回もすることがあるので、順番に1つずつ見せる */
  const [judges, setJudges] = useState<Judge[]>([]);
  const [reveals, setReveals] = useState<Reveal[]>([]);
  /** 禁断解放・禁断爆発の演出（続けて起きたら順番に見せる） */
  const [unleashes, setUnleashes] = useState<Unleash[]>([]);
  /** カットイン（続けて起きたら順番に見せる） */
  const [cutIns, setCutIns] = useState<CutIn[]>([]);
  const prev = useRef<GameState | null>(null);
  /** 直前の盤面でのバトルゾーンのカードの位置（離れたカードの残像を出す場所） */
  const rects = useRef(new Map<string, { x: number; y: number; w: number }>());
  /** 1つ前の盤面での位置。レイアウト効果（位置の記録）は通常の効果より先に動くので、こちらを読む */
  const prevRects = useRef(new Map<string, { x: number; y: number; w: number }>());

  useEffect(() => {
    const before = prev.current;
    prev.current = g;
    if (!before || before === g) return;
    // 封印・禁断の変化はイベントがなくても盤面の差から見せる（隅を選んで答えた時など）
    const events: GameEvent[] = g.lastEvents === before.lastEvents ? [] : g.lastEvents;
    const name = (iid: string) => (g.cards[iid] ? cardDef(g, registry, iid).name : '');
    const defOf = (iid: string) => (g.cards[iid] ? cardDef(g, registry, iid) : undefined);
    const who = (p: PlayerId | null) => (p === null ? '' : solo ? g.players[p].name : p === me ? 'あなた' : g.players[p].name);
    const items: Omit<FeedItem, 'id'>[] = [];
    const newGhosts: Ghost[] = [];
    const later: (() => void)[] = [];
    const draws: Record<number, number> = {};
    const breaks: Record<number, number> = {};
    let spotted = false;
    const newCutIns: CutIn[] = [];

    for (const e of events) {
      switch (e.type) {
        case 'CREATURE_SUMMONED': {
          const d = defOf(e.iid);
          const label = d?.type === 'field' ? '設置' : e.summoned ? '召喚' : 'バトルゾーンへ';
          items.push({ tone: 'summon', player: e.player, title: label, text: `${who(e.player)}：${name(e.iid)}`, card: d });
          later.push(() => pulse(cardEl(e.iid), 'fx-enter', 1300));
          // 相手が出したカードは大写しで見せる（見落とさないように）。続けて何体も出た時は最後の1体
          // 手札から飛んでいく演出（battleFlights、620ms）と重ならないよう、着いてから出す
          if (d && !solo && e.player !== me && !spotted) {
            const sp = { id: ++seq, card: d, player: e.player, label };
            setTimeout(() => setSpot(sp), 650);
          }
          break;
        }
        case 'CUT_IN': {
          const d = defOf(e.iid);
          items.push({ tone: 'trigger', player: e.player, title: `${e.label}！`, text: `${who(e.player)}：${name(e.iid)}`, card: d });
          if (d) {
            // カットインで見せたカードは、続く呪文の大写しを出さない
            spotted = true;
            newCutIns.push({ id: ++seq, player: e.player, card: d, label: e.label });
          }
          break;
        }
        case 'CARDS_REVEALED': {
          const got = e.picked.length;
          items.push({ tone: 'draw', player: e.player, title: '表向き', text: `${e.iids.length}枚中${got}枚を${e.toLabel}`, card: defOf(e.source) });
          setReveals((xs) => [...xs, { id: ++seq, player: e.player, source: defOf(e.source), cards: e.iids.map((iid) => ({ card: defOf(iid), picked: e.picked.includes(iid) })), toLabel: e.toLabel }]);
          break;
        }
        case 'SPELL_CAST': {
          const d = defOf(e.iid);
          items.push({ tone: 'spell', player: e.player, title: '呪文', text: `${who(e.player)}：${name(e.iid)}`, card: d });
          if (d && !spotted) setSpot({ id: ++seq, card: d, player: e.player, label: '呪文' });
          break;
        }
        case 'MANA_CHARGED':
          items.push({ tone: 'charge', player: e.player, title: 'マナチャージ', text: `${who(e.player)}：${name(e.iid)}`, card: defOf(e.iid) });
          later.push(() => pulse(cardEl(e.iid), 'fx-charge', 1100));
          break;
        case 'ATTACK_DECLARED': {
          const target = e.target.kind === 'player' ? `${who(e.player === 0 ? 1 : 0)}（プレイヤー）` : name(e.target.iid);
          items.push({ tone: 'attack', player: e.player, title: '攻撃', text: `${name(e.attacker)} → ${target}`, card: defOf(e.attacker) });
          const tgt = e.target;
          later.push(() => {
            const a = cardEl(e.attacker);
            pulse(a, 'fx-attack', 1200);
            const def = e.player === 0 ? 1 : 0;
            const t = tgt.kind === 'player' ? document.querySelector(`.board [data-testid="shields-${def}"] .shield-row`) ?? document.querySelector(`.board [data-testid="plate-${def}"]`) : cardEl(tgt.iid);
            if (tgt.kind === 'creature') pulse(t, 'fx-targeted', 1200);
            else pulse(document.querySelector(`.board [data-testid="plate-${def}"]`), 'fx-targeted', 1200);
            const from = center(a);
            const to = center(t);
            if (from && to) setArrows((xs) => [...xs, { id: ++seq, from, to, kind: 'attack' }]);
          });
          break;
        }
        case 'BLOCKED': {
          const p = g.cards[e.blocker]?.owner ?? null;
          items.push({ tone: 'block', player: p, title: 'ブロック', text: `${name(e.blocker)} が ${name(e.attacker)} をブロック`, card: defOf(e.blocker) });
          later.push(() => {
            const b = cardEl(e.blocker);
            pulse(b, 'fx-block', 1200);
            const from = center(b);
            const to = center(cardEl(e.attacker));
            if (from && to) setArrows((xs) => [...xs, { id: ++seq, from, to, kind: 'block' }]);
          });
          break;
        }
        case 'BATTLE_WON': {
          // 破壊より先に「バトル」を見せる
          const at = items.findIndex((x) => x.tone === 'destroy');
          items.splice(at < 0 ? items.length : at, 0, { tone: 'battle', player: g.cards[e.winner]?.owner ?? null, title: 'バトル', text: `${name(e.winner)} の勝ち（${name(e.loser)}）`, card: defOf(e.winner) });
          later.push(() => pulse(cardEl(e.winner), 'fx-win', 1100));
          break;
        }
        case 'GACHINKO_JUDGE': {
          const opp: PlayerId = e.player === 0 ? 1 : 0;
          const label = `${e.power ? 'パワー・' : ''}ガチンコ・ジャッジ`;
          const unit = e.power ? 'パワー' : 'コスト';
          const val = (v: number) => (v < 0 ? '山札なし' : `${unit}${v}`);
          items.push({ tone: 'gachinko', player: e.player, title: label, text: `${who(e.player)}の${e.win ? '勝ち' : '負け'}（${val(e.myValue)} 対 ${val(e.theirValue)}）` });
          setJudges((xs) => [
            ...xs,
            {
              id: ++seq,
              label,
              win: e.win,
              sides: [
                { player: e.player, card: e.mine ? defOf(e.mine) : undefined, value: val(e.myValue), won: e.win },
                { player: opp, card: e.theirs ? defOf(e.theirs) : undefined, value: val(e.theirValue), won: !e.win },
              ],
            },
          ]);
          break;
        }
        case 'SHIELD_BROKEN':
          breaks[e.player] = (breaks[e.player] ?? 0) + 1;
          break;
        case 'CREATURE_DESTROYED':
          items.push({ tone: 'destroy', player: e.player, title: '破壊', text: `${who(e.player)}の ${name(e.iid)}`, card: defOf(e.iid) });
          break;
        case 'CREATURE_LEFT': {
          const r = prevRects.current.get(e.iid);
          const destroyed = g.lastEvents.some((x) => x.type === 'CREATURE_DESTROYED' && x.iid === e.iid);
          // 破壊は砕ける残像で見せる。ほかの移動は battleFlights がカードを行き先まで飛ばして見せる
          if (r && destroyed) newGhosts.push({ id: ++seq, card: defOf(e.iid), x: r.x, y: r.y, w: r.w, kind: 'destroy', label: '破壊' });
          if (!destroyed && e.to !== 'graveyard') {
            items.push({ tone: 'leave', player: e.player, title: LEAVE_LABEL[e.to] ?? ZONE_LABEL[e.to], text: `${who(e.player)}の ${name(e.iid)}`, card: defOf(e.iid) });
          } else if (!destroyed) {
            items.push({ tone: 'destroy', player: e.player, title: '墓地へ', text: `${who(e.player)}の ${name(e.iid)}`, card: defOf(e.iid) });
          }
          break;
        }
        case 'CARD_TARGETED':
          later.push(() => pulse(cardEl(e.iid), 'fx-targeted', 1200));
          break;
        case 'CARD_DRAWN':
          draws[e.player] = (draws[e.player] ?? 0) + 1;
          break;
        default:
          break;
      }
    }
    // 封印・禁断解放・禁断爆発・禁断コア
    const newUnleash: Unleash[] = [];
    for (const p of [0, 1] as PlayerId[]) {
      for (const iid of g.players[p].zones.battle) {
        const was = before.cards[iid];
        const now = g.cards[iid];
        if (!was || was.zone !== 'battle') continue;
        const fd = registry[now.cardId];
        const n0 = was.seals?.length ?? 0;
        const n1 = now.seals?.length ?? 0;
        if (fd?.forbidden && !was.flipped && now.flipped) {
          const final = !!fd.forbidden.final;
          newUnleash.push({ id: ++seq, iid, player: now.owner, front: fd, back: forbiddenDef(fd), final });
          // 自分の演出が終わるまで盤面のカードは隠す（順番待ちの間も）。戻すのは演出を終える時
          // （クラスは盤面の描き直しで消えるので、React が触らない style で隠す）
          later.push(() => {
            const el = cardEl(iid);
            if (el) el.style.visibility = 'hidden';
          });
          items.push({ tone: 'forbidden', player: now.owner, title: final ? '禁断爆発！' : '禁断解放！', text: `${who(now.owner)}：${fd.forbidden.creature.name}`, card: forbiddenDef(fd) });
          continue;
        }
        if (n1 < n0) {
          // 外れた隅（最終禁断フィールド）
          const broke = (was.cornerSeals ?? []).map((c, k) => (c && !now.cornerSeals?.[k] ? k : -1)).filter((k) => k >= 0);
          const label = broke.map((k) => fd?.forbidden?.final?.labels[k]).filter(Boolean).join('／');
          items.push({ tone: 'unseal', player: now.owner, title: `封印解除（残り${n1}）`, text: label || name(iid), card: defOf(iid) });
          const r = rects.current.get(iid) ?? prevRects.current.get(iid);
          for (let k = 0; k < n0 - n1; k++) if (r) newGhosts.push({ id: ++seq, faceDown: true, x: r.x + (k - (n0 - n1 - 1) / 2) * 14, y: r.y, w: r.w * 0.62, kind: 'unseal', label: '' });
          later.push(() => {
            pulse(cardEl(iid), 'fx-unseal', 1300);
            for (const k of broke) pulse(document.querySelector(`.board [data-fx-corner="${iid}:${k}"]`), 'fx-corner-break', 1300);
          });
        } else if (n1 > n0) {
          items.push({ tone: 'seal', player: now.owner, title: '封印', text: `${who(now.owner)}の ${name(iid)}${n1 > 1 ? `（封印${n1}）` : ''}`, card: registry[now.cardId] });
          later.push(() => pulse(cardEl(iid), 'fx-sealed', 1300));
        }
        if (was.forbiddenCores !== undefined && now.forbiddenCores !== undefined && now.forbiddenCores < was.forbiddenCores) {
          items.push({ tone: 'forbidden', player: now.owner, title: '禁断コア', text: `${name(iid)} がとどまった（禁断コア 残り${now.forbiddenCores}）`, card: defOf(iid) });
          later.push(() => pulse(cardEl(iid), 'fx-core', 1300));
        }
      }
    }
    if (newUnleash.length) setUnleashes((xs) => [...xs, ...newUnleash]);
    if (newCutIns.length) setCutIns((xs) => [...xs, ...newCutIns]);

    // 効果でタップ・アンタップされたクリーチャー（攻撃・ブロック・ターンはじめのアンタップは除く）
    if (!g.lastEvents.some((x) => x.type === 'TURN_STARTED' || x.type === 'ATTACK_DECLARED')) {
      const blockers = new Set(g.lastEvents.flatMap((x) => (x.type === 'BLOCKED' ? [x.blocker] : [])));
      const changed: Record<string, string[]> = {};
      for (const p of [0, 1] as PlayerId[]) {
        for (const iid of g.players[p].zones.battle) {
          const was = before.cards[iid];
          if (!was || was.zone !== 'battle' || was.tapped === g.cards[iid].tapped || blockers.has(iid)) continue;
          const k = `${p}:${g.cards[iid].tapped ? 'tap' : 'untap'}`;
          (changed[k] ??= []).push(iid);
          later.push(() => pulse(cardEl(iid), 'fx-tapped', 1000));
        }
      }
      for (const [k, list] of Object.entries(changed)) {
        const [p, kind] = k.split(':');
        const pid = Number(p) as PlayerId;
        items.push({ tone: 'leave', player: pid, title: kind === 'tap' ? 'タップ' : 'アンタップ', text: `${who(pid)}の ${list.map(name).join('、')}`, card: list.length === 1 ? defOf(list[0]) : undefined });
      }
    }
    // ドロー（ターンはじめの1枚は流れで分かるので出さない）・シールドブレイクはまとめて1行に
    for (const k of Object.keys(draws)) {
      const p = Number(k) as PlayerId;
      const n = draws[p];
      const turnDraw = n === 1 && g.lastEvents.some((x) => x.type === 'TURN_STARTED' || (x.type === 'PHASE_CHANGED' && x.phase === 'draw'));
      if (!turnDraw) items.push({ tone: 'draw', player: p, title: 'ドロー', text: `${who(p)}が ${n}枚引いた` });
      later.push(() => pulse(document.querySelector(`.board [data-testid="pile-${p}-deck"]`), 'fx-pile', 900));
    }
    for (const k of Object.keys(breaks)) {
      const p = Number(k) as PlayerId;
      items.splice(Math.max(0, items.findIndex((x) => x.tone === 'attack') + 1), 0, { tone: 'break', player: p === 0 ? 1 : 0, title: `シールドブレイク ×${breaks[p]}`, text: `${who(p)}のシールド 残り${g.players[p].zones.shield.length}枚` });
      later.push(() => pulse(document.querySelector(`.board [data-testid="hand-${p}"]`), 'fx-pile', 900));
    }

    if (items.length) {
      const stamped = items.map((it) => ({ ...it, id: ++seq }));
      setFeed((f) => [...f, ...stamped].slice(-FEED_MAX));
      const ids = new Set(stamped.map((x) => x.id));
      // 相手の行動は読み切れるように長めに残す
      const theirs = !solo && stamped.some((x) => x.player !== null && x.player !== me);
      setTimeout(() => setFeed((f) => f.filter((x) => !ids.has(x.id))), (theirs ? FEED_MS_THEIRS : FEED_MS) + stamped.length * 250);
    }
    if (newGhosts.length) {
      setGhosts((xs) => [...xs, ...newGhosts]);
      const ids = new Set(newGhosts.map((x) => x.id));
      setTimeout(() => setGhosts((xs) => xs.filter((x) => !ids.has(x.id))), 1300);
    }
    // 新しい盤面が描かれてから、カードの位置を測って光らせる
    if (later.length) requestAnimationFrame(() => later.forEach((f) => f()));
  }, [g, registry, me, solo]);

  // バトルゾーンのカードの位置を覚えておく（次の行動で離れた時に残像を出すため）
  useLayoutEffect(() => {
    const m = new Map<string, { x: number; y: number; w: number }>();
    for (const p of [0, 1] as PlayerId[]) {
      for (const iid of g.players[p].zones.battle) {
        const el = cardEl(iid);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        // タップ中は90度回っているので、短い辺を幅にする
        m.set(iid, { x: r.left + r.width / 2, y: r.top + r.height / 2, w: Math.min(r.width, r.height) });
      }
    }
    prevRects.current = rects.current;
    rects.current = m;
  }, [g]);

  // 矢印・大写しは一定時間で消す
  useEffect(() => {
    if (!arrows.length) return;
    const t = setTimeout(() => setArrows((xs) => xs.slice(1)), 1100);
    return () => clearTimeout(t);
  }, [arrows]);
  useEffect(() => {
    if (!spot) return;
    const t = setTimeout(() => setSpot(null), 1500);
    return () => clearTimeout(t);
  }, [spot]);

  // 表示中の演出の ID だけを見る（順番待ちが増えても、表示中の演出の残り時間はのびない）
  const activeUnleash = unleashes[0];
  useEffect(() => {
    if (!activeUnleash) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    // 裏返る瞬間に盤面を揺らす（動きを減らす設定では揺らさない）
    const quake = reduced ? undefined : setTimeout(() => pulse(document.querySelector('.battle-screen .board'), 'fx-quake', 900), 1500);
    const t = setTimeout(() => {
      setUnleashes((xs) => xs.filter((x) => x.id !== activeUnleash.id));
      // 演出が終わったら、隠していた盤面のカードを出す
      const el = cardEl(activeUnleash.iid);
      if (el) el.style.visibility = '';
      pulse(el, 'fx-enter', 1300);
    }, reduced ? UNLEASH_REDUCED_MS : UNLEASH_MS);
    return () => {
      clearTimeout(t);
      if (quake) clearTimeout(quake);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeUnleash?.id]);

  const activeCutIn = cutIns[0]?.id;
  useEffect(() => {
    if (activeCutIn === undefined) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const t = setTimeout(() => setCutIns((xs) => xs.filter((x) => x.id !== activeCutIn)), reduced ? CUTIN_REDUCED_MS : CUTIN_MS);
    return () => clearTimeout(t);
  }, [activeCutIn]);

  const activeJudge = judges[0]?.id;
  useEffect(() => {
    if (activeJudge === undefined) return;
    const t = setTimeout(() => setJudges((xs) => xs.filter((x) => x.id !== activeJudge)), JUDGE_MS);
    return () => clearTimeout(t);
  }, [activeJudge]);

  // カットイン・ガチンコ・ジャッジ・禁断の演出が終わってから見せ始める
  const activeReveal = judges.length || cutIns.length || unleashes.length ? undefined : reveals[0]?.id;
  useEffect(() => {
    if (activeReveal === undefined) return;
    const t = setTimeout(() => setReveals((xs) => xs.filter((x) => x.id !== activeReveal)), REVEAL_MS);
    return () => clearTimeout(t);
  }, [activeReveal]);

  const side = (p: PlayerId | null) => (p === null ? 'sys' : solo ? (p === 0 ? 'p0' : 'p1') : p === me ? 'mine' : 'theirs');
  const judge = judges[0];
  const reveal = judge ? undefined : reveals[0];
  const unleash = unleashes[0];
  const cutIn = cutIns[0];
  const whoLabel = (p: PlayerId) => (solo ? g.players[p].name : p === me ? 'あなた' : g.players[p].name);

  return (
    <div className="fx-layer">
      {arrows.length > 0 && (
        <svg className="fx-arrows" width="100%" height="100%">
          <defs>
            <marker id="fx-head-attack" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="#ff5a4e" />
            </marker>
            <marker id="fx-head-block" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="#5dd9f5" />
            </marker>
          </defs>
          {arrows.map((a) => {
            const mx = (a.from.x + a.to.x) / 2;
            const my = (a.from.y + a.to.y) / 2 - Math.min(140, Math.hypot(a.to.x - a.from.x, a.to.y - a.from.y) * 0.3);
            const d = `M ${a.from.x} ${a.from.y} Q ${mx} ${my} ${a.to.x} ${a.to.y}`;
            return (
              <g key={a.id} className={'fx-arrow ' + a.kind}>
                <path className="fx-arrow-glow" d={d} pathLength={1} />
                <path className="fx-arrow-line" d={d} pathLength={1} markerEnd={`url(#fx-head-${a.kind})`} />
                <circle className="fx-arrow-hit" cx={a.to.x} cy={a.to.y} r="10" />
              </g>
            );
          })}
        </svg>
      )}
      {ghosts.map((gh) => (
        <div key={gh.id} className={'fx-ghost ' + gh.kind} style={{ left: gh.x, top: gh.y, ['--gw' as string]: `${gh.w}px` }}>
          <CardView card={gh.card} faceDown={!gh.card} size="fd" />
          <span className="fx-ghost-label">{gh.label}</span>
        </div>
      ))}
      {unleash && (
        <div key={unleash.id} className={`fx-unleash ${unleash.final ? 'final' : ''} ${side(unleash.player)}`} data-testid="unleash-fx" aria-hidden="true">
          <div className="fx-unleash-veil" />
          <div className="fx-unleash-rays" />
          {unleash.final && (
            <div className="fx-unleash-cores">
              {CORNER_POS.map((c) => (
                <i key={c} className={`fx-unleash-core ${c}`} />
              ))}
            </div>
          )}
          <div className="fx-unleash-stage">
            <div className="fx-unleash-flip">
              <div className="fx-unleash-face front">
                <LookOwnerContext.Provider value={unleash.player}>
                  <CardView card={unleash.front} size="md" />
                </LookOwnerContext.Provider>
                <i className="fx-unleash-crack" />
              </div>
              <div className="fx-unleash-face back">
                <LookOwnerContext.Provider value={unleash.player}>
                  <CardView card={unleash.back} size="md" />
                </LookOwnerContext.Provider>
              </div>
            </div>
          </div>
          <div className="fx-unleash-flash" />
          <div className="fx-unleash-ring" />
          <div className="fx-unleash-ring r2" />
          <div className="fx-unleash-title">
            <span className="fx-unleash-kanji" data-text={unleash.final ? '禁断爆発' : '禁断解放'}>
              {unleash.final ? '禁断爆発' : '禁断解放'}
            </span>
            <span className="fx-unleash-name">{unleash.back.name}</span>
          </div>
        </div>
      )}
      {cutIn && !unleash && (
        <div key={cutIn.id} className={`fx-cutin ${side(cutIn.player)}`} data-testid="cutin-fx" aria-hidden="true">
          <div className="fx-cutin-band">
            <div className="fx-cutin-lines" />
            <div className="fx-cutin-card">
              <LookOwnerContext.Provider value={cutIn.player}>
                <CardView card={cutIn.card} size="md" />
              </LookOwnerContext.Provider>
            </div>
            <div className="fx-cutin-text">
              <span className="fx-cutin-label" data-text={cutIn.label}>
                {cutIn.label}
              </span>
              <span className="fx-cutin-name">{cutIn.card.name}</span>
            </div>
          </div>
          <div className="fx-cutin-flash" />
        </div>
      )}
      {spot && !judge && !reveal && !unleash && !cutIn && (
        <div key={spot.id} className={'fx-spot ' + side(spot.player)}>
          <LookOwnerContext.Provider value={spot.player}>
            <CardView card={spot.card} size="md" />
          </LookOwnerContext.Provider>
          <span className="fx-spot-label">{spot.label}</span>
        </div>
      )}
      {judge && (
        <div key={judge.id} className="fx-judge" data-testid="gachinko-fx">
          <span className="fx-judge-title">{judge.label}</span>
          <div className="fx-judge-row">
            {judge.sides.map((sd, i) => (
              <div key={i} className={`fx-judge-side ${side(sd.player)} ${sd.won ? 'won' : 'lost'}`} style={{ ['--i' as string]: i }}>
                <span className="fx-judge-who">{whoLabel(sd.player)}</span>
                <LookOwnerContext.Provider value={sd.player}>
                  <CardView card={sd.card} faceDown={!sd.card} size="md" />
                </LookOwnerContext.Provider>
                <span className="fx-judge-value">{sd.value}</span>
                <span className="fx-judge-mark">{sd.won ? 'WIN' : 'LOSE'}</span>
              </div>
            ))}
            <span className="fx-judge-vs">VS</span>
          </div>
        </div>
      )}
      {reveal && !unleash && !cutIn && (
        <div key={reveal.id} className={'fx-reveal ' + side(reveal.player)} data-testid="reveal-fx" aria-hidden="true">
          <span className="fx-reveal-title">
            {whoLabel(reveal.player)}：{reveal.source?.name ?? ''}　表向き
          </span>
          <div className="fx-reveal-row">
            {reveal.cards.map((c, i) => (
              <div key={i} className={'fx-reveal-card ' + (c.picked ? 'picked' : 'rest')} style={{ ['--i' as string]: i }}>
                <LookOwnerContext.Provider value={reveal.player}>
                  <CardView card={c.card} faceDown={!c.card} size="md" />
                </LookOwnerContext.Provider>
                <span className="fx-reveal-mark">{c.picked ? reveal.toLabel : '残り'}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* 読み上げるのはテロップだけ（演出のカードの文は読み上げない） */}
      <ol className="fx-feed" data-testid="action-feed" aria-live="polite" aria-relevant="additions">
        {feed.map((it) => (
          <li key={it.id} className={`fx-item tone-${it.tone} ${side(it.player)}`}>
            {it.card ? (
              <LookOwnerContext.Provider value={it.player}>
                <CardView card={it.card} size="xs" />
              </LookOwnerContext.Provider>
            ) : (
              <span className="fx-item-icon" />
            )}
            <div className="fx-item-body">
              <b>{it.title}</b>
              {it.text && <span>{it.text}</span>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
