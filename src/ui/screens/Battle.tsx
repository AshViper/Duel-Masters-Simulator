import { createPortal } from 'react-dom';
import { useEffect, useMemo, useRef, useState, type MouseEvent, type PointerEvent as ReactPointerEvent, type ReactElement, type CSSProperties } from 'react';
import { CARD_TYPE_LABEL, CIV_LABEL, CIVILIZATIONS, isCreatureType, isNonCreaturePermanent, ZONE_LABEL, type CardDefinition, type ZoneName } from '../../core/cards/types';
import { getLegalActions } from '../../core/engine/legal';
import { cancelableSource, pendingEffectList } from '../../core/engine/engine';
import { activeStatics, openDeckTop, altCost, altPlaysOf, cardLabel, battleCards, canCross, crossCost, canTapAbility, tapAbilitySources, isCrossGear, isGrCard, evolveSourceCandidates, multiEvolveSpec, validEvolveSources, attackTargets, canAttackWith, canPlay, canSummonFromZone, canChargeCard, canPlayAlt, choosePayment, fushigiCandidates, effectiveCost, evolutionBases, hyperizeCandidates, handCards, isIdle, resolvingSpells, isIgnored, keywords as cardKeywords, minimalSacrifice, sasageruCandidates, usesHyperEnergy, tapDiscount, sealForQueries, def as cardDef, power, untappedManaCount, untappedPaySources } from '../../core/engine/queries';
import { other, PHASE_LABEL, type Action, type GameState, type PlayerId } from '../../core/engine/types';
import { useApp } from '../../store/appStore';
import { isCpuTurnPlayer, useBattle } from '../../store/battleStore';
import { useOnline } from '../../store/onlineStore';
import { LoopBar } from '../components/LoopBar';
import { CardDetail, Modal } from '../components/CardDetail';
import { OnlineDeckChange } from '../components/OnlineDeckChange';
import { CardView, CIV_COLOR, type CardSize } from '../components/CardView';
import { useDeckSleeve } from '../sleeves';
import { LookOwnerContext } from '../cardLooks';
import { create } from 'zustand';
import '../battle.css';
import { useBattleBackground } from '../battleBackground';
import { dropKey, handAltPlays, manaPickOf, manaPickValid, parseDropKey, resolveDrop, type DropResult, type DropTarget } from './battleDrag';
import { ActionFx, ForbiddenSeals } from './battleFx';
import { CardFlights } from './battleFlights';

const CIV_ORDER = CIVILIZATIONS;

/** ドラッグ中の状態。active になるまで（少し動かすまで）はクリック扱い */
interface DragState {
  iid: string;
  /** 掴んだ時のカードの中心（攻撃の矢印の始点） */
  ox: number;
  oy: number;
  over: DropTarget | null;
}

// 軽量化：マウスの動きに合わせて頻繁に変わる値は、盤面全体ではなくそれを使う部品だけが読む小さなストアに置く
/** カーソルを合わせているカード（右のプレビューだけが読む） */
const useHoverCard = create<{ iid: string | null }>(() => ({ iid: null }));
const setHover = (iid: string | null) => {
  if (useHoverCard.getState().iid !== iid) useHoverCard.setState({ iid });
};
/** ドラッグ中の指先の位置と傾き（ドラッグの影と矢印だけが読む） */
const useDragPos = create<{ x: number; y: number; tilt: number }>(() => ({ x: 0, y: 0, tilt: 0 }));
const DRAG_THRESHOLD = 6;
const LONG_PRESS = 450;
/** 直前の指し方がタッチか（タップで出る擬似 mouseenter で拡大表示が残らないようにする） */
let touching = false;
const playLabel = (t: CardDefinition['type'], short = false) =>
  t === 'spell' ? '唱える' : t === 'field' ? (short ? '出す' : 'バトルゾーンに出す') : t === 'tamaseed' ? '使う' : short ? '召喚' : '召喚する';
const canCharge = (g: GameState, p: PlayerId) => g.activePlayer === p && g.phase === 'charge' && !g.players[p].chargedThisTurn && isIdle(g);

const MOVE_TARGETS: ZoneName[] = ['hand', 'battle', 'mana', 'shield', 'graveyard', 'deck'];

export function BattleScreen() {
  const { game, mode, dispatch, error, clearError, saveGame, quit, start, deckNames, seat, rematch, sleeves } = useBattle();
  // 各プレイヤーのスリーブ（裏面）。.side に CSS 変数で付ける
  const sleeveCss = [useDeckSleeve(sleeves[0]), useDeckSleeve(sleeves[1])];
  const net = useOnline();
  /** 画面の下側に置く（自分の）プレイヤー。1人回しはプレイヤー1が下 */
  const me: PlayerId = mode === 'solo' ? 0 : seat;
  const opp = other(me);
  const { registry, decks } = useApp();
  const [attacker, setAttacker] = useState<string | null>(null);
  const [selection, setSelection] = useState<string[]>([]);
  const [inspect, setInspect] = useState<string | null>(null);
  /** 手札をクリックした時に、カードのすぐ上に出す操作ボタン */
  const [menu, setMenu] = useState<{ iid: string; x: number; y: number } | null>(null);
  useEffect(() => {
    if (!menu) return;
    const close = (e: Event) => { if (!(e.target instanceof Element && e.target.closest('.card-menu'))) setMenu(null); };
    window.addEventListener('pointerdown', close, true);
    window.addEventListener('resize', close);
    return () => { window.removeEventListener('pointerdown', close, true); window.removeEventListener('resize', close); };
  }, [menu]);
  useEffect(() => setMenu(null), [game]);
  const [drag, setDrag] = useState<DragState | null>(null);
  /** ドラッグの直後に発生するクリックを無視する */
  const suppressClick = useRef(false);
  const [detail, setDetail] = useState<CardDefinition | null>(null);
  const [zoneView, setZoneView] = useState<{ player: PlayerId; zone: ZoneName } | null>(null);
  const [pickSlot, setPickSlot] = useState<HTMLElement | null>(null);
  const [evolve, setEvolve] = useState<{ iid: string; bases: string[]; neo?: boolean; sacrifice?: string[]; multi?: boolean; picked?: string[]; optional?: boolean } | null>(null);
  /** ササゲール：ディスペクターを召喚する時に破壊するクリーチャーを選ぶ */
  const [sidePick, setSidePick] = useState<string | null>(null);
  const [sasa, setSasa] = useState<{ iid: string; cands: string[]; chosen: string[] } | null>(null);
  /** 支払うマナを自分で選ぶ（オンの時、使う前に選ばせる）。chosen は自動で選ばれたものから始める */
  const [pickManaOn, setPickManaOn] = useState(() => localStorage.getItem('battle.pickMana') === '1');
  const [manaPick, setManaPick] = useState<{ action: Action; cands: string[]; chosen: string[] } | null>(null);
  const [toast, setToast] = useState('');
  const [deckChangeOpen, setDeckChangeOpen] = useState(false);
  // 相手からのお知らせ（デッキ変更など）をトーストで出す
  useEffect(() => {
    if (!net.notice) return;
    setToast(net.notice);
    net.clearNotice();
  }, [net.notice, net]);
  // 対戦中に編集から戻ったら、編集後のデッキを相手に送り直す
  useEffect(() => {
    if (mode !== 'online' || !net.deck) return;
    const cur = decks.find((d) => d.id === net.deck!.id);
    if (cur && cur !== net.deck) net.changeDeck(cur);
  }, [mode, decks, net]);
  const [banner, setBanner] = useState<{ text: string; key: number } | null>(null);
  const [flash, setFlash] = useState<PlayerId | null>(null);
  /** 右のパネル（拡大表示・ログ・操作ボタン）。盤面を広く使うため、既定では閉じておく */
  const bg = useBattleBackground();
  useEffect(() => { void bg.load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const bgInput = useRef<HTMLInputElement>(null);
  const [panelOpen, setPanelOpen] = useState(() => localStorage.getItem('battle.panelOpen') === '1');
  const togglePanel = () =>
    setPanelOpen((v) => {
      localStorage.setItem('battle.panelOpen', v ? '0' : '1');
      return !v;
    });
  const logRef = useRef<HTMLOListElement>(null);
  /** ドラッグ中のリスナーから最新の盤面で判定・実行するための入口（毎回の描画で差し替える） */
  const live = useRef<{ resolve: (iid: string, t: DropTarget) => DropResult | null; run: (r: DropResult) => void } | null>(null);

  useEffect(() => {
    setSelection([]);
  }, [game?.pending]);
  // 盤面が変わったら（相手の操作など）マナ選びは取り消す
  useEffect(() => setManaPick(null), [game]);
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [game?.log.length, panelOpen]);
  // ターンが変わったら中央にバナーを出す
  const turnKey = game ? `${game.turn}:${game.activePlayer}` : '';
  useEffect(() => {
    if (!game || game.gameOverReason) return;
    const p = game.players[game.activePlayer];
    const text = mode === 'solo' ? `${p.name} のターン` : game.activePlayer === me ? 'あなたのターン' : `${p.name} のターン`;
    setBanner({ text, key: Date.now() });
    const t = setTimeout(() => setBanner(null), 1300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turnKey]);
  // シールドがブレイクされたら揺らす
  useEffect(() => {
    const ev = game?.lastEvents.find((e) => e.type === 'SHIELD_BROKEN');
    if (!ev || ev.type !== 'SHIELD_BROKEN') return;
    setFlash(ev.player);
    const t = setTimeout(() => setFlash(null), 650);
    return () => clearTimeout(t);
  }, [game?.lastEvents]);
  // 対戦画面を離れたらプレビューを消す
  useEffect(() => () => setHover(null), []);
  useEffect(() => {
    if (!error) return;
    setToast(error);
    const t = setTimeout(() => {
      setToast('');
      clearError();
    }, 2500);
    return () => clearTimeout(t);
  }, [error, clearError]);

  // Esc：攻撃先選び・詳細・ゾーン表示を閉じる
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || (e.target as HTMLElement)?.closest?.('input, textarea')) return;
      setAttacker(null);
      setManaPick(null);
      setInspect(null);
      setMenu(null);
      setZoneView(null);
      setDetail(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // 表示中の盤面はもう書き換えないので、パワー・コストなどの問い合わせ結果を覚えて描画を軽くする
  if (game) sealForQueries(game);
  const legal = useMemo(() => (game ? getLegalActions(game, registry, game.activePlayer) : []), [game, registry]);
  if (!game) return null;

  const g: GameState = game;
  const canControl = (p: PlayerId) => mode === 'solo' || p === me;
  const cpuThinking = isCpuTurnPlayer(g, mode) !== null;
  const pending = g.pending && canControl(g.pending.player) ? g.pending : null;
  // 相手のターン中は、自分への判断（RESPOND など）・投了・メモ以外は操作させない
  const opponentTurn = mode !== 'solo' && g.activePlayer !== me;
  const act = (a: Action) => {
    if (opponentTurn && !['RESPOND', 'CANCEL_EFFECT', 'CONCEDE', 'MANUAL_LOG', 'LOOP_ANSWER', 'LOOP_CANCEL'].includes(a.type)) {
      setToast('相手のターン中は操作できません');
      return false;
    }
    const mp = pickManaOn ? manaPickOf(g, registry, a) : null;
    if (mp) {
      setInspect(null);
      setManaPick({ action: a, ...mp });
      return true;
    }
    return dispatch(a);
  };
  const payPicked = () => {
    if (!manaPick || !manaPickValid(g, registry, manaPick.action, manaPick.chosen)) return;
    setManaPick(null);
    dispatch({ ...manaPick.action, manaIids: manaPick.chosen } as Action);
  };
  const def = (iid: string) => cardDef(g, registry, iid);
  const keywordsOf = (iid: string) => cardKeywords(g, registry, iid);
  const active = g.activePlayer;
  const myTurnControl = canControl(active) && isIdle(g);

  const attackTargetsOf = (iid: string) => attackTargets(g, registry, g.cards[iid].owner, iid);
  const isAttackTarget = (iid: string) => !!attacker && attackTargetsOf(attacker).some((t) => t.kind === 'creature' && t.iid === iid);
  const canAttackPlayer = !!attacker && attackTargetsOf(attacker).some((t) => t.kind === 'player');

  function play(iid: string, sacrifice?: string[]) {
    const owner = g.cards[iid].owner;
    const d = def(iid);
    // ササゲール・ハイパーエナジー：使えるクリーチャーがいれば、先に選ぶ（使わないことも選べる）
    if (!sacrifice) {
      const cands = sasageruCandidates(g, registry, owner, iid);
      if (cands.length) return setSasa({ iid, cands, chosen: minimalSacrifice(g, registry, owner, iid) ?? [] });
    }
    const sac = sacrifice ?? [];
    const extra = sac.length ? { sacrifice: sac } : {};
    // マナ進化・墓地進化・進化V/GV など：進化元を何枚も、バトルゾーン以外からも選ぶ
    const mspec = multiEvolveSpec(d);
    if (mspec) {
      if (mspec.deckTop || !mspec.zones.length) return void act({ type: 'PLAY_CARD', player: owner, iid, ...extra });
      const bases = evolveSourceCandidates(g, registry, owner, iid).filter((b) => !sac.includes(b));
      return setEvolve({ iid, bases, multi: true, picked: [], optional: mspec.optional, sacrifice: sac });
    }
    if (d.type === 'evolution') {
      const bases = evolutionBases(g, registry, owner, iid).filter((b) => !sac.includes(b));
      if (bases.length > 1) return setEvolve({ iid, bases, sacrifice: sac });
    }
    // NEO進化：重ねるか、そのまま召喚するかを選ぶ
    if (d.neoEvolution) {
      const bases = evolutionBases(g, registry, owner, iid).filter((b) => !sac.includes(b));
      if (bases.length > 0) return setEvolve({ iid, bases, neo: true, sacrifice: sac });
    }
    act({ type: 'PLAY_CARD', player: owner, iid, ...extra });
  }

  function onCardClick(iid: string, e: MouseEvent) {
    e.stopPropagation();
    if (suppressClick.current) return;
    const inst = g.cards[iid];
    if (manaPick) {
      if (manaPick.cands.includes(iid)) setManaPick({ ...manaPick, chosen: manaPick.chosen.includes(iid) ? manaPick.chosen.filter((x) => x !== iid) : [...manaPick.chosen, iid] });
      return;
    }
    if (pending?.kind === 'selectCards' && pending.candidates.includes(iid)) {
      setSelection((s) => (s.includes(iid) ? s.filter((x) => x !== iid) : s.length < pending.max ? [...s, iid] : s));
      return;
    }
    if (pending?.kind === 'block' && pending.blockers.includes(iid)) {
      act({ type: 'RESPOND', player: pending.player, selected: [iid] });
      return;
    }
    if (attacker && isAttackTarget(iid)) {
      act({ type: 'ATTACK', player: g.cards[attacker].owner, attacker, target: { kind: 'creature', iid } });
      setAttacker(null);
      return;
    }
    // 光っている相手のシールドは、どの1枚をクリックしてもプレイヤー攻撃
    if (attacker && inst.zone === 'shield' && inst.owner !== g.cards[attacker].owner) {
      attackPlayer();
      return;
    }
    if (myTurnControl && inst.owner === active && inst.zone === 'battle' && canAttackWith(g, registry, active, iid)) {
      setAttacker(attacker === iid ? null : iid);
      return;
    }
    if (inst.zone === 'shield' || (inst.zone === 'hand' && !canControl(inst.owner))) return;
    if (inst.zone === 'hand') {
      const r = e.currentTarget.getBoundingClientRect();
      setHover(null);
      // 端のカードでもボタンが画面からはみ出さないように寄せる（100 はボタン列の幅の半分＋余白）
      setMenu({ iid, x: Math.min(Math.max(r.left + r.width / 2, 100), window.innerWidth - 100), y: r.top });
      return;
    }
    setInspect(iid);
  }

  /** 指で長押し：離すまで拡大表示する */
  function peek(iid: string, e: ReactPointerEvent) {
    const { clientX: sx, clientY: sy } = e;
    let shown = false;
    const timer = setTimeout(() => { shown = true; suppressClick.current = true; setHover(iid); }, LONG_PRESS);
    const end = (ev: PointerEvent) => {
      if (ev.type === 'pointermove' && Math.hypot(ev.clientX - sx, ev.clientY - sy) < DRAG_THRESHOLD) return;
      clearTimeout(timer);
      window.removeEventListener('pointermove', end);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      if (shown) {
        setHover(null);
        setTimeout(() => { suppressClick.current = false; });
      }
    };
    window.addEventListener('pointermove', end);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  }

  /** 右クリック：カードの詳細（手動操作もここから） */
  function onContext(iid: string, e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    // タッチの長押しは拡大表示にする（Android は長押しで右クリック扱いになる）
    if (touching) return;
    setMenu(null);
    setInspect(iid);
  }

  /** ダブルクリック：手札は使う（使えなければチャージ）、バトルゾーンのクリーチャーは相手プレイヤーを攻撃 */
  function onCardDoubleClick(iid: string, e: MouseEvent) {
    e.stopPropagation();
    if (pending || manaPick) return;
    const inst = g.cards[iid];
    if (!canControl(inst.owner)) return;
    const targets: DropTarget[] =
      inst.zone === 'hand'
        ? [{ kind: 'zone', player: inst.owner, zone: 'battle' }, { kind: 'zone', player: inst.owner, zone: 'mana' }]
        : inst.zone === 'battle'
          ? [{ kind: 'plate', player: other(inst.owner) }]
          : [];
    for (const t of targets) {
      const r = resolveDrop(g, registry, iid, t, canControl);
      if (r) {
        setInspect(null);
        live.current?.run(r);
        return;
      }
    }
  }

  function attackPlayer() {
    if (!attacker || !canAttackPlayer) return;
    act({ type: 'ATTACK', player: g.cards[attacker].owner, attacker, target: { kind: 'player' } });
    setAttacker(null);
  }

  // ─── ドラッグ操作（ポインターで掴んで、盤面の落とし先に離す） ───
  live.current = {
    resolve: (iid, t) => resolveDrop(g, registry, iid, t, canControl),
    run: (r) => {
      setAttacker(null);
      if (r.run.type === 'play') play(r.run.iid);
      else if (r.run.type === 'chooseSide') setSidePick(r.run.iid);
      else act(r.run.action);
    },
  };
  const dropResultOf = (t: DropTarget) => (drag ? resolveDrop(g, registry, drag.iid, t, canControl) : null);

  function onCardPointerDown(iid: string, e: ReactPointerEvent) {
    if (e.button !== 0 || manaPick || opponentTurn || !canControl(g.cards[iid].owner)) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const sx = e.clientX;
    const sy = e.clientY;
    let active = false;
    let lastX = sx;
    let tilt = 0;
    let over: DropTarget | null = null;
    let started = false;
    const dropKeyOf = (t: DropTarget | null) => (t ? dropKey(t) : '');
    const move = (ev: PointerEvent) => {
      if (!active) {
        if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < DRAG_THRESHOLD) return;
        active = true;
        setHover(null);
      }
      // 横に動かした勢いで少し傾ける
      tilt = Math.max(-14, Math.min(14, tilt * 0.6 + (ev.clientX - lastX) * 0.9));
      lastX = ev.clientX;
      const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-drop]') as HTMLElement | null;
      const next = parseDropKey(el?.dataset.drop);
      useDragPos.setState({ x: ev.clientX, y: ev.clientY, tilt });
      // 盤面（落とし先の光り方）を描き直すのは、ドラッグを始めた時と落とし先が変わった時だけ
      if (!started || dropKeyOf(next) !== dropKeyOf(over)) {
        started = true;
        over = next;
        setDrag({ iid, ox: rect.left + rect.width / 2, oy: rect.top + rect.height / 2, over });
      }
    };
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      if (!active) return;
      suppressClick.current = true;
      setTimeout(() => (suppressClick.current = false), 0);
      setDrag(null);
      const r = over && live.current?.resolve(iid, over);
      if (r) live.current?.run(r);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  /** ドラッグ中の落とし先の見た目（置ける／今乗っている） */
  const dropState = (t: DropTarget): string => {
    if (!drag) return '';
    const r = dropResultOf(t);
    if (!r) return ' drop-no';
    const on = drag.over && dropKey(drag.over) === dropKey(t);
    return ` drop-ok drop-${r.tone}` + (on ? ' drop-over' : '');
  };
  const dropProps = (p: PlayerId, zone: ZoneName) => {
    const t: DropTarget = { kind: 'zone', player: p, zone };
    const st = dropState(t).trim();
    return { 'data-drop': dropKey(t), 'data-dropstate': st || undefined, 'data-droplabel': st.includes('drop-over') ? dropResultOf(t)?.label : undefined };
  };

  // ─── ゾーン描画 ───
  const highlightOf = (iid: string): 'target' | 'attacker' | 'playable' | 'ready' | 'source' | null => {
    if (manaPick) return manaPick.cands.includes(iid) ? 'target' : manaPick.action.type === 'PLAY_CARD' && manaPick.action.iid === iid ? 'source' : null;
    if (pending?.kind === 'selectCards' && pending.candidates.includes(iid)) return 'target';
    if (pending && pending.kind !== 'block' && pending.source === iid) return 'source';
    if (pending?.kind === 'block' && pending.blockers.includes(iid)) return 'target';
    // 相手が選んでいる効果の発生源も見せる
    if (!pending && g.pending && g.pending.kind !== 'block' && g.pending.source === iid) return 'source';
    if (attacker === iid) return 'attacker';
    if (attacker && isAttackTarget(iid)) return 'target';
    const inst = g.cards[iid];
    if (myTurnControl && inst.owner === active) {
      if (inst.zone === 'hand' && (canPlay(g, registry, active, iid) || canPlay(g, registry, active, iid, 'twin'))) return 'playable';
      if (inst.zone === 'battle' && !attacker && canAttackWith(g, registry, active, iid)) return 'ready';
    }
    return null;
  };

  /** 効果で変わったところ（バトルゾーンのクリーチャー）：パワーの上下と、得た・失った能力 */
  const effectStateOf = (iid: string, d: CardDefinition): { cls?: string; chips?: { label: string; bad?: boolean }[] } => {
    const inst = g.cards[iid];
    if (inst.zone !== 'battle' || isNonCreaturePermanent(d.type) || isIgnored(g, registry, iid)) return {};
    const base = d.keywords ?? {};
    const kw = cardKeywords(g, registry, iid);
    const chips: { label: string; bad?: boolean }[] = [];
    const add = (on: boolean | undefined, was: boolean | undefined, label: string, bad?: boolean) => {
      if (on && !was) chips.push({ label, bad });
    };
    const br = kw.breaker ?? 1;
    if (br > (base.breaker ?? 1)) chips.push({ label: br === 2 ? 'W・ブレイカー' : br === 3 ? 'T・ブレイカー' : `${br}枚ブレイク` });
    add(kw.speedAttacker, base.speedAttacker, 'SA');
    add(kw.blocker, base.blocker, 'ブロッカー');
    add(kw.machFighter, base.machFighter, 'マッハファイター');
    add(kw.slayer, base.slayer, 'スレイヤー');
    add(kw.unblockable, base.unblockable, 'ブロックされない');
    add(kw.winsAllBattles, base.winsAllBattles, 'バトルに勝つ');
    add(kw.cannotAttack, base.cannotAttack, '攻撃できない', true);
    add(kw.cannotAttackPlayers && !kw.cannotAttack, base.cannotAttackPlayers, 'P攻撃不可', true);
    add(kw.cannotBlock, base.cannotBlock, 'ブロック不可', true);
    add(kw.noUntap, base.noUntap, 'アンタップしない', true);
    const p = power(g, registry, iid);
    const diff = d.power !== undefined ? p - d.power : 0;
    const good = diff > 0 || chips.some((c) => !c.bad);
    const bad = diff < 0 || chips.some((c) => c.bad);
    const cls = good && bad ? 'fx-mixed' : good ? 'fx-buffed' : bad ? 'fx-debuffed' : undefined;
    return { cls, chips: chips.length ? chips : undefined };
  };

  const renderCard = (iid: string, size: CardSize, opts: { hidden?: boolean } = {}) => {
    const inst = g.cards[iid];
    const d = def(iid);
    const fx = opts.hidden ? {} : effectStateOf(iid, d);
    const sideways = isSideways(iid);
    // 裏返る前の禁断の鼓動・最終禁断フィールド：封印の残りを鎖と錠で見せる（無視されるが、灰色にはしない）
    const fb = registry[inst.cardId]?.forbidden;
    const forbiddenFront = inst.zone === 'battle' && !!fb && !inst.flipped;
    return (
      <CardView
        key={iid}
        card={d}
        faceDown={opts.hidden}
        size={size}
        tapped={inst.tapped}
        power={inst.zone === 'battle' && !isNonCreaturePermanent(d.type) && !isIgnored(g, registry, iid) ? power(g, registry, iid) : undefined}
        cost={inst.zone === 'hand' ? effectiveCost(g, registry, inst.owner, iid) : undefined}
        selected={selection.includes(iid) || !!manaPick?.chosen.includes(iid)}
        highlight={highlightOf(iid)}
        onClick={(e) => onCardClick(iid, e)}
        onDoubleClick={(e) => onCardDoubleClick(iid, e)}
        onContextMenu={(e) => onContext(iid, e)}
        onHover={opts.hidden ? undefined : (on) => { if (!touching) setHover(on ? iid : null); }}
        onPointerDown={(e) => {
          touching = e.pointerType === 'touch';
          if (touching && !opts.hidden) peek(iid, e);
          if (canControl(inst.owner)) onCardPointerDown(iid, e);
        }}
        dropId={dropKey({ kind: 'card', iid })}
        chips={fx.chips}
        className={[fx.cls, sideways && 'sideways', sideways && inst.dSwitched && 'flipped', forbiddenFront && 'forbidden-sealed', forbiddenFront && !!fb?.final && 'forbidden-star', inst.zone === 'battle' && inst.flipped && fb && 'forbidden-unleashed', drag?.iid === iid && 'drag-source', drag && drag.iid !== iid && dropState({ kind: 'card', iid }).trim()].filter(Boolean).join(' ') || undefined}
        badge={
          pending?.kind === 'selectCards' && pending.ordered && selection.includes(iid) ? (
            <span className="under-badge" title="選んだ順（この順に置く）">{selection.indexOf(iid) + 1}番目</span>
          ) : forbiddenFront ? (
            <ForbiddenSeals iid={iid} seals={inst.seals?.length ?? 0} corners={inst.cornerSeals} labels={fb?.final?.labels} />
          ) : inst.zone === 'battle' && inst.forbiddenCores !== undefined ? (
            <span className="under-badge core-badge" title="離れる時、かわりに禁断コアを2枚下に置き、シールドを1つ墓地に置いてとどまれる">禁断コア ×{inst.forbiddenCores}</span>
          ) : inst.seals?.length ? (
            <span className="under-badge seal-badge" title="封印されている間、両プレイヤーはこのカードを無視する">封印 ×{inst.seals.length}</span>
          ) : inst.godLinks?.length ? (
            <span className="under-badge" title={`G・リンク：${[iid, ...inst.godLinks].map((x) => registry[g.cards[x].cardId]?.name).join('・')}`}>
              リンク +{inst.godLinks.length}
            </span>
          ) : inst.under.length > 0 ? (
            <span className="under-badge">{inst.zone === 'shield' ? `束 +${inst.under.length}` : `進化 +${inst.under.length}`}</span>
          ) : inst.equippedTo && g.cards[inst.equippedTo] ? (
            <span className="under-badge" title="これを装備（クロス）しているクリーチャー">{isCrossGear(d) ? 'クロス' : '装備'}：{def(inst.equippedTo).name}</span>
          ) : undefined
        }
        dimmed={inst.zone === 'battle' && !!inst.seals?.length && !forbiddenFront}
        testId={`card-${iid}`}
      />
    );
  };

  /** バトルゾーンで横向きに置くカード：D2フィールドなどのフィールド（禁断の鼓動は縦のまま） */
  function isSideways(iid: string): boolean {
    // クロスギアとドラグハート・ウエポンは縦向きのカード（クリーチャーに付けて使う）
    // 禁断フィールド・最終禁断フィールドは公式画像がはじめから横長なので回さない（D2フィールドの画像は縦長で、回して横向きにする）
    return g.cards[iid].zone === 'battle' && def(iid).type === 'field' && !/クロスギア|ウエポン|禁断/.test(def(iid).typeLabel ?? '');
  }

  const side = (p: PlayerId) => {
    const P = g.players[p];
    const top = p !== me;
    const handHidden = !canControl(p) && !g.players[p === 0 ? 1 : 0].zones.battle.some((x) => cardKeywords(g, registry, x).foeHandOpen);
    const targetable = canAttackPlayer && !!attacker && g.cards[attacker].owner !== p;
    const untapped = untappedManaCount(g, p);
    // 《カサブランカ》（マナはすべての文明）や《極楽鳥》（マナとしてタップできる）も含めて、支払いに使える文明を数える
    const paySources = untappedPaySources(g, registry, p);
    const extraPay = paySources.length - untapped;
    const manaCivs = CIV_ORDER.map((c) => ({ c, n: paySources.filter((x) => x.civs.includes(c)).length })).filter((x) => x.n > 0);
    const graveTop = P.zones.graveyard[P.zones.graveyard.length - 1];
    const hyperTop = P.zones.hyperspatial[P.zones.hyperspatial.length - 1];
    // 超次元ゾーンを使うプレイヤー（サイキック・クリーチャーを持っている）だけ置き場を出す。空になっても消さない
    const usesHyper = !!hyperTop || Object.values(g.cards).some((c) => c.owner === p && !!registry[c.cardId]?.psychic);
    // 超GRゾーンを使うプレイヤーだけ、残り枚数を出す（裏向きの山なので中身は見せない）
    const usesGr = P.zones.grZone.length > 0 || Object.values(g.cards).some((c) => c.owner === p && isGrCard(registry[c.cardId]));

    const plate = (
      <div
        className={'plate' + (g.activePlayer === p ? ' active' : '') + (targetable ? ' targetable' : '') + dropState({ kind: 'plate', player: p })}
        onClick={() => targetable && attackPlayer()}
        data-drop={dropKey({ kind: 'plate', player: p })}
        data-testid={`plate-${p}`}
      >
        <div className="plate-avatar">{P.name.slice(0, 1)}</div>
        <div className="plate-body">
          <div className="plate-name">
            {P.name}
            {g.activePlayer === p && <span className="plate-turn">TURN</span>}
          </div>
          <div className="plate-stats">
            <span>盾<b>{P.zones.shield.length}</b></span>
            <span>手札<b>{handCards(g, p).length}</b></span>
            <span>マナ<b>{untapped}/{P.zones.mana.length}</b></span>
            {usesGr && <span title="超GRゾーンの残り枚数" data-testid={`gr-${p}`}>超GR<b>{P.zones.grZone.length}</b></span>}
          </div>
        </div>
        {targetable && <div className="plate-target">プレイヤーを攻撃</div>}
      </div>
    );
    const shields = (
      <div
        className={'zone shields' + (targetable ? ' hl-zone' : '') + (flash === p ? ' hit' : '')}
        onClick={() => targetable && attackPlayer()}
        {...dropProps(p, 'shield')}
        data-testid={`shields-${p}`}
      >
        <span className="zone-label">シールド</span>
        <div className="shield-row" style={{ ['--n' as string]: Math.max(2, P.zones.shield.length) }}>
          {P.zones.shield.map((iid) => renderCard(iid, 'xs', { hidden: !g.cards[iid].faceUp }))}
          {P.zones.shield.length === 0 && <span className="zone-empty">なし</span>}
        </div>
      </div>
    );
    const mana = (
      <div className="zone mana" {...dropProps(p, 'mana')} data-testid={`mana-${p}`}>
        <span className="zone-label">
          マナ <b>{untapped}</b>/{P.zones.mana.length}{extraPay > 0 && <span title="マナとしてタップできるクリーチャー">＋{extraPay}</span>}
          <span className="mana-civs">
            {manaCivs.map(({ c, n }) => (
              <i key={c} style={{ background: CIV_COLOR[c] }} title={`${CIV_LABEL[c]} ${n}`}>{n}</i>
            ))}
          </span>
        </span>
        <div className="mana-row" style={{ ['--n' as string]: Math.max(2, P.zones.mana.length), ['--nt' as string]: P.zones.mana.length - untapped }}>{P.zones.mana.map((iid) => renderCard(iid, 'xs', { hidden: g.cards[iid].faceUp === false }))}</div>
      </div>
    );
    const openTop = openDeckTop(g, registry, p);
    const piles = (
      <div className={'piles' + (usesHyper ? ' has-hyper' : '')}>
        <button className="pile deck-pile" onClick={() => setZoneView({ player: p, zone: 'deck' })} onContextMenu={(e) => { e.preventDefault(); setZoneView({ player: p, zone: 'deck' }); }} {...dropProps(p, 'deck')} data-testid={`pile-${p}-deck`} title="山札">
          <span className="pile-stack" />
          <span className="pile-count">{P.zones.deck.length}</span>
          <span className="pile-label">山札{openTop && `（上：${cardDef(g, registry, openTop).name}）`}</span>
        </button>
        <button className="pile grave-pile" onClick={() => setZoneView({ player: p, zone: 'graveyard' })} onContextMenu={(e) => { e.preventDefault(); setZoneView({ player: p, zone: 'graveyard' }); }} {...dropProps(p, 'graveyard')} data-testid={`pile-${p}-graveyard`} title="墓地">
          {graveTop ? <span className="pile-top">{renderCard(graveTop, 'xs')}</span> : <span className="pile-stack empty" />}
          <span className="pile-count">{P.zones.graveyard.length}</span>
          <span className="pile-label">墓地</span>
        </button>
        {/* 超次元ゾーン：サイキック・クリーチャーなどを入れている時だけ出す（公開ゾーン） */}
        {usesHyper && (
          <button className="pile hyper-pile" onClick={() => setZoneView({ player: p, zone: 'hyperspatial' })} onContextMenu={(e) => { e.preventDefault(); setZoneView({ player: p, zone: 'hyperspatial' }); }} data-testid={`pile-${p}-hyperspatial`} title="超次元ゾーン">
            {hyperTop ? <span className="pile-top">{renderCard(hyperTop, 'xs')}</span> : <span className="pile-stack empty" />}
            <span className="pile-count">{P.zones.hyperspatial.length}</span>
            <span className="pile-label">超次元</span>
          </button>
        )}
      </div>
    );
    // 唱えている途中の呪文は手札に出さず、バトルゾーンの横に「処理中」として出す（処理が終わると墓地などへ移る）
    const resolvingAll = resolvingSpells(g);
    const resolving = P.zones.hand.filter((iid) => resolvingAll.has(iid));
    const handList = resolving.length ? P.zones.hand.filter((iid) => !resolvingAll.has(iid)) : P.zones.hand;
    const field = (
      <div className={'zone field' + (top ? ' opp' : ' mine')} {...dropProps(p, 'battle')} data-testid={`battle-${p}`}>
        <div className="field-cards" style={{ ['--n' as string]: Math.max(1, P.zones.battle.length), ['--nt' as string]: P.zones.battle.filter((iid) => g.cards[iid].tapped || isSideways(iid)).length }}>
          {P.zones.battle.map((iid) => renderCard(iid, 'fd'))}
          {P.zones.battle.length === 0 && resolving.length === 0 && <span className="zone-empty">バトルゾーン</span>}
          {resolving.map((iid) => (
            <div key={`resolving-${iid}`} className="resolving-spell" title="唱えている呪文（処理が終わると墓地などに置かれる）" data-testid={`resolving-${iid}`}>
              <CardView card={def(iid)} size="fd" onHover={(on) => setHover(on ? iid : null)} />
              <span className="resolving-label">処理中</span>
            </div>
          ))}
        </div>
      </div>
    );
    const hand = (
      <div className={'zone hand' + (handHidden ? ' hidden-hand' : '') + (top ? ' opp' : '')} {...dropProps(p, 'hand')} data-testid={`hand-${p}`}>
        <div className="hand-fan" style={{ ['--n' as string]: Math.max(2, handList.length) }}>{handList.map((iid) => renderCard(iid, handHidden ? 'xs' : 'hd', { hidden: handHidden }))}</div>
      </div>
    );
    const row = (
      <div className="side-row">
        {plate}
        {shields}
        {mana}
        {piles}
      </div>
    );
    return (
      <LookOwnerContext.Provider value={p}>
        <div className={'side ' + (top ? 'top' : 'bottom')} style={{ ['--sleeve' as string]: sleeveCss[p] }}>
          {top ? (
            <>
              {hand}
              {row}
              {field}
            </>
          ) : (
            <>
              {field}
              {row}
              {hand}
            </>
          )}
        </div>
      </LookOwnerContext.Provider>
    );
  };

  const canNext = legal.some((a) => a.type === 'NEXT_PHASE') && canControl(active);
  const canEnd = legal.some((a) => a.type === 'END_TURN') && canControl(active);
  // 「可能なら毎ターン攻撃する」クリーチャーが攻撃できる間は、ターンを終われない
  const forcedTitle = legal.length > 0 && !legal.some((a) => a.type === 'END_TURN') ? '「可能なら攻撃する」クリーチャーが攻撃できるため、まだ終われません' : undefined;
  const over = g.gameOverReason !== null;
  const lastLog = [...g.log].reverse().find((l) => !l.text.startsWith('──'))?.text;
  const hint = pending
    ? null
    : manaPick
      ? `支払うマナを選んでください（${manaPick.chosen.length}枚選択中）。クリックで入れ替え`
    : attacker
      ? '赤く光っている相手（クリーチャー・シールド）をクリックして攻撃。もう一度クリックで取り消し'
      : cpuThinking
        ? `${g.players[isCpuTurnPlayer(g, mode)!].name} 思考中…`
        : g.pending
          ? g.pending.kind === 'block'
            ? `相手がブロックするか選んでいます…（攻撃：${def(g.pending.attacker).name}）`
            : g.pending.source && g.cards[g.pending.source]
              ? `相手が《${def(g.pending.source).name}》の効果を処理中…`
              : '相手が選択中…'
          : mode === 'online' && active !== me
            ? '相手のターンです'
            : myTurnControl
            ? g.phase === 'charge' && !g.players[active].chargedThisTurn
              ? '手札をクリックして「マナ」でチャージできます'
              : g.phase === 'attack'
                ? '光っているクリーチャーをクリックすると、攻撃できる相手が光ります'
                : '光っている手札をクリックで使用、クリーチャーをクリックで攻撃'
            : '';

  return (
    <div
      className={'battle-screen' + (drag ? ' is-dragging' : '') + (manaPick || pending?.kind === 'selectCards' || pending?.kind === 'block' ? ' choosing' : '') + (!pending && g.pending ? ' opp-choosing' : '') + (panelOpen ? '' : ' panel-closed') + (bg.url ? ' custom-bg' : '')}
      style={bg.url ? ({ '--user-bg': `url("${bg.url}")`, '--user-bg-dim': bg.dim } as CSSProperties) : undefined}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="board">
        {side(opp)}
        <div className="center-bar">
          <div className="turn-badge">
            <small>TURN</small>
            {g.turn}
          </div>
          <div className="phase-track">
            {g.config.phaseOrder.map((ph) => (
              <span key={ph} className={'phase' + (g.phase === ph ? ' on' : '') + (g.config.phaseOrder.indexOf(ph) < g.config.phaseOrder.indexOf(g.phase) ? ' done' : '')}>{PHASE_LABEL[ph]}</span>
            ))}
          </div>
          <div className="center-hint">
            {hint}
            {manaPick && (
              <>
                <button className="primary" disabled={!manaPickValid(g, registry, manaPick.action, manaPick.chosen)} onClick={payPicked} data-testid="mana-pay">支払う</button>
                <button onClick={() => setManaPick(null)} data-testid="mana-cancel">やめる</button>
              </>
            )}
            {!panelOpen && lastLog && (
              <button className="center-lastlog" onClick={togglePanel} title="クリックでログを開く" data-testid="last-log">
                {lastLog}
              </button>
            )}
          </div>
          {/* 大きいボタンは1つ：まだマナを置いていないチャージの時だけ「進む」、それ以外は「ターン終了」 */}
          {canNext && g.phase === 'charge' && !g.players[active].chargedThisTurn && handCards(g, active).length > 0 ? (
            <button className="end-turn-btn" onClick={() => act({ type: 'NEXT_PHASE', player: active })} data-testid="next-phase">マナを置かずに進む</button>
          ) : (
            <button className="end-turn-btn" disabled={!canEnd} title={canEnd ? undefined : forcedTitle} onClick={() => { setAttacker(null); act({ type: 'END_TURN', player: active }); }} data-testid="end-turn">ターン終了</button>
          )}
          <button
            className={'ghost-btn' + (pickManaOn ? ' on' : '')}
            onClick={() => setPickManaOn((v) => { localStorage.setItem('battle.pickMana', v ? '0' : '1'); return !v; })}
            title="オン：カードを使う時に、タップするマナを自分で選ぶ（はじめは自動の選び方で選ばれている）"
            data-testid="pick-mana-toggle"
          >
            マナ：{pickManaOn ? '自分で選ぶ' : '自動'}
          </button>
          <button className={'ghost-btn panel-toggle' + (panelOpen ? ' on' : '')} onClick={togglePanel} title="カードの拡大表示・ログ・操作ボタンを出し入れする" data-testid="panel-toggle">
            {panelOpen ? 'パネルを閉じる ›' : '‹ ログ・メニュー'}
          </button>
        </div>
        {side(me)}
      </div>

      {panelOpen && (
      <aside className="side-panel">
        <HoverPreview g={g} canControl={canControl} />
        <ol className="log" ref={logRef} data-testid="log">
          {g.log.map((l, i) =>
            l.text.startsWith('──') ? (
              <li key={i} className="log-turn">{l.text.replace(/─/g, '').trim()}</li>
            ) : (
              <li key={i} className={(l.manual ? 'manual ' : '') + (l.player === 1 ? 'p1' : l.player === 0 ? 'p0' : 'sys')}>{l.text}</li>
            ),
          )}
        </ol>
        <div className="panel-tools">
          <button onClick={() => act({ type: 'MANUAL_DRAW', player: canControl(active) ? active : me, target: canControl(active) ? active : me })} title="手動でカードを1枚引く">ドロー</button>
          <button onClick={() => act({ type: 'MANUAL_SHUFFLE', player: me, target: me })} title="自分の山札をシャッフル">シャッフル</button>
          <button
            onClick={() => {
              const t = prompt('ログにメモを残す');
              if (t) act({ type: 'MANUAL_LOG', player: me, text: `［メモ］${t}` });
            }}
          >
            メモ
          </button>
          <button onClick={() => act({ type: 'LOOP_START', player: canControl(active) ? active : me })} disabled={!!g.loop || !canControl(active)} title="ループの1周分を記録して、指定回数くり返す">ループ証明</button>
          <button onClick={() => bgInput.current?.click()} title="対戦画面の背景を好きな画像に変える（設定画面でも変えられます）">背景を変更</button>
          {bg.url && <button onClick={() => void bg.clear().then(() => setToast('背景を元に戻しました'))}>背景を戻す</button>}
          <input
            ref={bgInput}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) void bg.setImage(f).then(() => setToast('背景を変更しました'), (err: Error) => setToast(err.message));
            }}
          />
          {mode === 'online' && <button onClick={() => setDeckChangeOpen(true)} title="次の対戦で使うデッキを変える・編集する（相手に知らせます）" data-testid="online-deck-change-open">デッキ変更</button>}
          {mode !== 'online' && <button onClick={() => void saveGame().then(() => setToast('保存しました'))}>中断保存</button>}
          <button className="danger" onClick={() => confirm('投了しますか？') && act({ type: 'CONCEDE', player: mode === 'solo' ? active : me })}>投了</button>
          <button onClick={() => confirm(mode === 'online' ? '対戦を終了してホームに戻りますか？（相手との接続も切れます）' : 'ホームに戻りますか？（保存していない進行は失われます）') && quit()}>ホーム</button>
        </div>
        <p className="muted tiny-help">ドラッグ：チャージ・召喚・攻撃・移動　ダブルクリック：手札を使う／チャージ、クリーチャーでプレイヤー攻撃　右クリック：詳細と手動操作　Enter/Esc/数字：判断　Esc：取り消し</p>
      </aside>
      )}
      {!panelOpen && !drag && !inspect && !detail && (
        <div className="peek">
          <HoverPreview g={g} canControl={canControl} floating />
        </div>
      )}
      {menu && g.cards[menu.iid]?.zone === 'hand' && (() => {
        const { iid } = menu;
        const owner = g.cards[iid].owner;
        const run = (fn: () => void) => () => { setMenu(null); fn(); };
        return (
          <div className="card-menu" style={{ left: menu.x, top: menu.y }} data-testid="card-menu">
            <button className="primary" disabled={!canPlay(g, registry, owner, iid)} onClick={run(() => play(iid))}>{playLabel(def(iid).type, true)}</button>
            <button disabled={!canCharge(g, owner)} onClick={run(() => act({ type: 'CHARGE_MANA', player: owner, iid }))}>マナ</button>
            <button onClick={run(() => setInspect(iid))}>詳細</button>
          </div>
        );
      })()}
      <LoopBar g={g} canControl={canControl} act={act} />
      <ActionFx g={g} me={me} solo={mode === 'solo'} />
      <CardFlights g={g} canSee={canControl} />
      {pending && (
        <DecisionPanel
          g={g}
          selection={selection}
          setSelection={setSelection}
          act={act}
          renderCard={renderCard}
          canControl={canControl}
          openZone={(player, zone) => setZoneView({ player, zone })}
          closeZone={() => setZoneView(null)}
          pickSlot={pickSlot}
        />
      )}
      {banner && (
        <div className={'turn-banner' + (mode !== 'solo' && g.activePlayer !== me ? ' enemy' : '')} key={banner.key}>
          <div className="turn-banner-frame">
            <small>TURN {g.turn}</small>
            <span>{banner.text}</span>
          </div>
        </div>
      )}
      {mode === 'online' && (net.status === 'disconnected' || net.status === 'connecting') && (
        <div className="net-banner" data-testid="net-banner">
          <span>{net.status === 'connecting' ? '再接続しています…' : net.message}</span>
          {net.role === 'guest' && net.status === 'disconnected' && <button onClick={() => void net.reconnect()}>再接続</button>}
        </div>
      )}

      {drag &&<DragLayer g={g} drag={drag} result={drag.over ? dropResultOf(drag.over) : null} attackMode={g.cards[drag.iid]?.zone === 'battle' && attackTargetsOf(drag.iid).length > 0} />}
      {detail && <CardDetail card={detail} onClose={() => setDetail(null)} />}
      {zoneView && (
        <ZoneViewer
          g={g}
          {...zoneView}
          onClose={() => setZoneView(null)}
          renderCard={renderCard}
          canControl={canControl}
          act={act}
          setPickSlot={setPickSlot}
        />
      )}
      {/* 右クリックの詳細は、山札・墓地・超次元ゾーンの一覧から開くこともあるので、一覧より手前に出す */}
      {inspect && g.cards[inspect] && (
        <Inspector
          g={g}
          iid={inspect}
          onClose={() => setInspect(null)}
          act={(a) => { setInspect(null); return act(a); }}
          play={(iid) => { setInspect(null); play(iid); }}
          canControl={canControl}
        />
      )}
      {evolve?.multi && (
        <Modal onClose={() => setEvolve(null)}>
          <h3>進化元を選んでください（選んだ順に下に重なります）</h3>
          <p className="muted">{evolve.picked?.length ?? 0}枚選択中</p>
          <div className="zone-cards wrap">
            {evolve.bases.length === 0 && <p className="muted">進化元にできるカードがありません</p>}
            {evolve.bases.map((b) => {
              const on = !!evolve.picked?.includes(b);
              const hidden = g.cards[b].zone === 'shield' && !g.cards[b].faceUp;
              return (
                <div
                  key={b}
                  className={'evolve-pick' + (on ? ' on' : '')}
                  onClick={() => setEvolve({ ...evolve, picked: on ? (evolve.picked ?? []).filter((x) => x !== b) : [...(evolve.picked ?? []), b] })}
                >
                  {hidden ? <div className="evolve-hidden">シールド</div> : <CardView card={def(b)} size="sm" />}
                  <small>{ZONE_LABEL[g.cards[b].zone]}</small>
                </div>
              );
            })}
          </div>
          <div className="row">
            <button
              className="gold"
              disabled={!validEvolveSources(g, registry, g.cards[evolve.iid].owner, evolve.iid, evolve.picked ?? [])}
              onClick={() => { act({ type: 'PLAY_CARD', player: g.cards[evolve.iid].owner, iid: evolve.iid, evolveFrom: evolve.picked, ...(evolve.sacrifice?.length ? { sacrifice: evolve.sacrifice } : {}) }); setEvolve(null); }}
            >
              この進化元に重ねて出す
            </button>
            {evolve.optional && (
              <button onClick={() => { act({ type: 'PLAY_CARD', player: g.cards[evolve.iid].owner, iid: evolve.iid, ...(evolve.sacrifice?.length ? { sacrifice: evolve.sacrifice } : {}) }); setEvolve(null); }}>重ねずに出す</button>
            )}
          </div>
        </Modal>
      )}
      {evolve && !evolve.multi && (
        <Modal onClose={() => setEvolve(null)}>
          <h3>{evolve.neo ? 'NEO進化：重ねるクリーチャーを選んでください' : '進化元を選んでください'}</h3>
          <div className="zone-cards wrap">
            {evolve.bases.map((b) => (
              <CardView key={b} card={def(b)} size="sm" onClick={() => { act({ type: 'PLAY_CARD', player: g.cards[evolve.iid].owner, iid: evolve.iid, evolveOn: b, ...(evolve.sacrifice?.length ? { sacrifice: evolve.sacrifice } : {}) }); setEvolve(null); }} />
            ))}
          </div>
          {evolve.neo && (
            <button onClick={() => { act({ type: 'PLAY_CARD', player: g.cards[evolve.iid].owner, iid: evolve.iid, ...(evolve.sacrifice?.length ? { sacrifice: evolve.sacrifice } : {}) }); setEvolve(null); }}>
              進化せずに召喚する
            </button>
          )}
        </Modal>
      )}
      {sidePick && g.cards[sidePick]?.zone === 'hand' && (() => {
        const sd = def(sidePick);
        const owner = g.cards[sidePick].owner;
        return (
          <Modal onClose={() => setSidePick(null)}>
            <h3>{sd.twin ? 'どちらの面を使いますか？' : 'どの方法で使いますか？'}</h3>
            <div className="row center">
              <button className="primary" onClick={() => { setSidePick(null); play(sidePick); }} disabled={!canPlay(g, registry, owner, sidePick)} data-testid="side-main">
                {sd.name}（{sd.type === 'spell' ? '唱える' : '召喚する'}・コスト{effectiveCost(g, registry, owner, sidePick, 'main')}）
              </button>
              {handAltPlays(g, registry, sidePick).map((idx) => {
                const alt = altPlaysOf(g, registry, sidePick)[idx];
                return (
                  <button key={idx} className="primary" onClick={() => { setSidePick(null); act({ type: 'PLAY_CARD', player: owner, iid: sidePick, alt: idx }); }} data-testid={`side-alt-${idx}`}>
                    {alt.twin && sd.twin ? sd.twin.name : sd.name}（{alt.name}・コスト{altCost(g, registry, owner, sidePick, alt)}）
                  </button>
                );
              })}
              {sd.twin && <button className="primary" onClick={() => { setSidePick(null); act({ type: 'PLAY_CARD', player: owner, iid: sidePick, side: 'twin' }); }} disabled={!canPlay(g, registry, owner, sidePick, 'twin')} data-testid="side-twin">
                {sd.twin?.name}（唱える・コスト{effectiveCost(g, registry, owner, sidePick, 'twin')}）
              </button>}
            </div>
          </Modal>
        );
      })()}
      {sasa && g.cards[sasa.iid] && canPlay(g, registry, g.cards[sasa.iid].owner, sasa.iid) && (() => {
        const owner = g.cards[sasa.iid].owner;
        const cost = effectiveCost(g, registry, owner, sasa.iid, 'main', sasa.chosen);
        const payable = choosePayment(g, registry, owner, sasa.iid, undefined, 'main', sasa.chosen) !== null;
        const toggle = (b: string) => setSasa({ ...sasa, chosen: sasa.chosen.includes(b) ? sasa.chosen.filter((x) => x !== b) : [...sasa.chosen, b] });
        const hyper = usesHyperEnergy(g, registry, sasa.iid);
        const perTap = tapDiscount(g, registry, sasa.iid);
        const dupCost = hyper && !perTap && new Set(sasa.chosen.map((b) => def(b).cost)).size !== sasa.chosen.length;
        return (
          <Modal onClose={() => setSasa(null)}>
            {hyper ? (
              <>
                <h3>ハイパーエナジー：{def(sasa.iid).name} を使う時にタップするクリーチャー</h3>
                <p className="muted small">{perTap ? `クリーチャーを1体タップするごとにコストが${perTap}少なくなります` : 'コストが異なるクリーチャーを1体タップするごとにコストが2少なくなります'}（0以下にはなりません）。選ばずに使うこともできます。</p>
              </>
            ) : (
              <>
                <h3>ササゲール：{def(sasa.iid).name} を召喚する時に破壊するクリーチャー</h3>
                <p className="muted small">選んだクリーチャーのササゲールの数だけコストが少なくなります（0以下にはなりません）。選ばずに召喚することもできます。</p>
              </>
            )}
            <div className="zone-cards wrap">
              {sasa.cands.map((b) => (
                <div key={b} className={'sasa-pick' + (sasa.chosen.includes(b) ? ' on' : '')}>
                  <CardView card={def(b)} size="sm" onClick={() => toggle(b)} />
                  <span>{hyper ? `コスト${def(b).cost}` : `ササゲール${keywordsOf(b).sasageru}`}</span>
                </div>
              ))}
            </div>
            <button className="primary" disabled={!payable || dupCost} onClick={() => { const chosen = sasa.chosen; setSasa(null); play(sasa.iid, chosen); }} data-testid="sasageru-play">
              {dupCost
                ? '同じコストのクリーチャーは1体だけ選べます'
                : sasa.chosen.length
                  ? `${sasa.chosen.length}体を${hyper ? 'タップして使う' : '破壊して召喚'}（コスト${cost}）`
                  : `${hyper ? 'ハイパーエナジーを使わずに使う' : 'ササゲールを使わずに召喚'}（コスト${cost}）`}
              {payable || dupCost ? '' : '：マナが足りません'}
            </button>
          </Modal>
        );
      })()}
      {deckChangeOpen && <OnlineDeckChange onClose={() => setDeckChangeOpen(false)} />}
      {toast && <div className="toast">{toast}</div>}
      {over && (
        <div className="modal-backdrop">
          <div className={'modal result' + (mode !== 'solo' && g.winner !== null ? (g.winner === me ? ' win' : ' lose') : ' win')} data-testid="result">
            <div className="result-kicker">{mode !== 'solo' && g.winner !== null ? (g.winner === me ? 'VICTORY' : 'DEFEAT') : 'GAME SET'}</div>
            <h2>{g.winner === null ? '引き分け' : mode !== 'solo' ? (g.winner === me ? '勝利！' : '敗北…') : `${g.players[g.winner].name} の勝利`}</h2>
            <p>{g.gameOverReason}（{g.turn}ターン）</p>
            <div className="row center">
              {mode === 'online' ? (
                <>
                  <button className={net.ready ? '' : 'primary'} disabled={net.status !== 'playing'} onClick={rematch} data-testid="rematch">
                    {net.ready ? '準備OKを取り消す' : '再戦の準備OK'}
                  </button>
                  <span className="small" data-testid="rematch-status">
                    あなた：{net.ready ? '✓ 準備OK' : '準備中'}／相手：{net.opponentReady ? '✓ 準備OK' : '準備中'}
                  </span>
                </>
              ) : (
              <button
                className="primary"
                onClick={() => {
                  const ds = deckNames.map((n) => decks.find((d) => d.name === n));
                  if (ds[0] && ds[1]) start({ mode, decks: [ds[0], ds[1]], difficulty: useBattle.getState().difficulty });
                }}
              >
                もう一度
              </button>
              )}
              {mode === 'online' && <button onClick={() => setDeckChangeOpen(true)}>デッキ変更</button>}
              <button onClick={quit}>ホームへ</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** 右クリックで開くカードの詳細。ルール上の操作と手動操作のボタンもここにまとめる */
function Inspector({ g, iid, onClose, act, play, canControl }: {
  g: GameState;
  iid: string;
  onClose: () => void;
  act: (a: Action) => boolean;
  play: (iid: string) => void;
  canControl: (p: PlayerId) => boolean;
}) {
  const registry = useApp((s) => s.registry);
  const inst = g.cards[iid];
  const owner = inst.owner;
  const controllable = canControl(owner) || canControl(other(owner));
  const actor: PlayerId = canControl(owner) ? owner : canControl(other(owner)) ? other(owner) : 0;
  const d = cardDef(g, registry, iid);
  const hidden = (inst.zone === 'shield' && !inst.faceUp) || (inst.zone === 'mana' && inst.faceUp === false) || (inst.zone === 'hand' && !canControl(owner)) || inst.zone === 'deck';
  type Item = { label: string; run: () => void; disabled?: boolean; primary?: boolean; title?: string };
  const rule: Item[] = [];
  const manual: Item[] = [];
  /** 能力を誘発させずに置き直す（間違いの修正用） */
  const raw: Item[] = [];
  if (inst.zone === 'hand' && canControl(owner)) {
    rule.push({ label: playLabel(d.type), run: () => play(iid), disabled: !canPlay(g, registry, owner, iid), primary: true });
    if (d.twin) {
      rule.push({ label: `「${d.twin.name}」を唱える`, run: () => act({ type: 'PLAY_CARD', player: owner, iid, side: 'twin' }), disabled: !canPlay(g, registry, owner, iid, 'twin') });
    }
    rule.push({ label: 'マナチャージ', run: () => act({ type: 'CHARGE_MANA', player: owner, iid }), disabled: !canCharge(g, owner) });
  }
  if (inst.zone === 'graveyard' && canControl(owner) && canChargeCard(g, registry, owner, iid)) {
    rule.push({ label: 'マナチャージ', run: () => act({ type: 'CHARGE_MANA', player: owner, iid }), disabled: !canCharge(g, owner) });
  }
  // 墓地・マナゾーンから召喚できるクリーチャー（「このクリーチャーを自分の墓地から召喚してもよい」）
  if (inst.zone !== 'hand' && canSummonFromZone(g, registry, owner, iid) && canControl(owner)) {
    rule.push({ label: `${inst.zone === 'graveyard' ? '墓地' : inst.zone === 'deck' ? '山札の上' : inst.zone === 'hyperspatial' ? '超次元ゾーン' : 'マナゾーン'}から${inst.zone === 'hyperspatial' ? '使う' : '召喚する'}`, run: () => play(iid), disabled: !canPlay(g, registry, owner, iid), primary: true });
  }
  // 別のコストでの使い方（リサイクル・ギャラクシールド・フシギバース・B・A・D など）。キリフダッシュのように決まった時に聞かれるものは出さない
  if ((inst.zone === 'hand' || inst.zone === 'graveyard' || inst.zone === 'battle' || inst.zone === 'hyperspatial' || inst.zone === 'deck' || inst.zone === 'mana') && canControl(owner)) {
    altPlaysOf(g, registry, iid).forEach((alt, idx) => {
      if (alt.timing || inst.zone !== (alt.from ?? 'hand')) return;
      if (alt.fushigi) {
        const cands = fushigiCandidates(g, registry, owner, iid, idx);
        if (!cands.length) rule.push({ label: `${alt.name}で召喚する`, run: () => undefined, disabled: true });
        for (const c of cands) {
          rule.push({
            label: `${alt.name}：${cardDef(g, registry, c).name} をマナゾーンに置いて召喚（コスト${altCost(g, registry, owner, iid, alt, [c])}）`,
            run: () => act({ type: 'PLAY_CARD', player: owner, iid, alt: idx, sacrifice: [c] }),
          });
        }
        return;
      }
      if (alt.evolve) {
        for (const b of evolutionBases(g, registry, owner, iid)) {
          rule.push({ label: `${alt.name}：${cardDef(g, registry, b).name} の上に進化（コスト${altCost(g, registry, owner, iid, alt)}）`, run: () => act({ type: 'PLAY_CARD', player: owner, iid, alt: idx, evolveOn: b }), disabled: !canPlayAlt(g, registry, owner, iid, idx) });
        }
        return;
      }
      const label = alt.name.startsWith('コスト') ? alt.name : `${alt.name}で${alt.toShield ? 'シールドゾーンに置く' : alt.toHyperspatial ? '超次元ゾーンに置く' : '使う'}（コスト${altCost(g, registry, owner, iid, alt)}）`;
      rule.push({ label, run: () => act({ type: 'PLAY_CARD', player: owner, iid, alt: idx }), disabled: !canPlayAlt(g, registry, owner, iid, idx) });
    });
  }
  // クロスギア：コストを支払って、自分のクリーチャーにクロスする（付け替えもできる）
  if (inst.zone === 'battle' && isCrossGear(d) && canControl(owner)) {
    const targets = battleCards(g, registry, owner).filter((c) => c !== inst.equippedTo);
    if (!targets.length) rule.push({ label: 'クロスする（クリーチャーがいません）', run: () => undefined, disabled: true });
    for (const c of targets) {
      rule.push({ label: `${cardDef(g, registry, c).name} にクロスする（コスト${crossCost(g, registry, owner, iid, c)}）`, run: () => act({ type: 'CROSS', player: owner, iid, target: c }), disabled: !canCross(g, registry, owner, iid, c) });
    }
  }
  // 「攻撃するかわりに、タップして次の能力を使ってもよい」（このクリーチャーの能力か、クロスしたクロスギアの能力）
  if (inst.zone === 'mana' && (d.abilities ?? []).some((a) => a.when === 'onTapAbility')) rule.push({ label: 'タップして能力を使う', run: () => act({ type: 'TAP_ABILITY', player: owner, iid }), disabled: !canControl(owner) || !canTapAbility(g, registry, owner, iid) });
  for (const via of inst.zone === 'battle' ? tapAbilitySources(g, registry, owner, iid) : []) {
    const usable = canControl(owner) && isIdle(g) && g.activePlayer === owner && ['charge', 'main', 'attack'].includes(g.phase) && canTapAbility(g, registry, owner, iid);
    const lent = via === iid ? {} : { via };
    rule.push({ label: (cardDef(g, registry, via).abilities ?? []).some((a) => a.when === 'onTapAbility' && a.noTap) ? '能力を使う' : `攻撃するかわりにタップして${via === iid ? '' : `${cardDef(g, registry, via).name} の`}能力を使う`, run: () => act({ type: 'TAP_ABILITY', player: owner, iid, ...lent }), disabled: !usable });
  }
  if (inst.zone === 'battle' && d.hyper && !inst.hyper) {
    rule.push({ label: 'ハイパー化する', run: () => act({ type: 'HYPERIZE', player: owner, iid }), disabled: !canControl(owner) || !hyperizeCandidates(g, registry, owner, iid) });
  }
  if (controllable) {
    manual.push({ label: inst.tapped ? 'アンタップ' : 'タップ', run: () => act({ type: 'MANUAL_TAP', player: actor, iid, tapped: !inst.tapped }) });
    if (inst.zone === 'battle' && !isNonCreaturePermanent(d.type)) {
      manual.push({ label: 'パワー +1000', run: () => act({ type: 'MANUAL_POWER', player: actor, iid, amount: 1000 }) });
      manual.push({ label: 'パワー −1000', run: () => act({ type: 'MANUAL_POWER', player: actor, iid, amount: -1000 }) });
    }
    // バトルゾーンに出す・破壊する・捨てるなどは、ルールどおりに処理して「出た時」「破壊された時」などを誘発させる
    const byRule = (z: ZoneName): string | null => {
      if (inst.zone === 'battle' && z === 'graveyard') return '破壊する';
      if (inst.zone === 'battle' && z === 'hand') return '手札に戻す';
      if (inst.zone === 'battle') return `${ZONE_LABEL[z]}に置く${z === 'deck' ? '（上）' : ''}`;
      if (z === 'battle' && d.type !== 'evolution' && (isCreatureType(d.type) || isNonCreaturePermanent(d.type))) return 'バトルゾーンに出す';
      if (inst.zone === 'hand' && z === 'graveyard') return '捨てる';
      return null;
    };
    const moveLabel = (z: ZoneName, top = true) => `${ZONE_LABEL[z]}へ${z === 'deck' ? (top ? '（上）' : '（下）') : ''}`;
    for (const z of MOVE_TARGETS) {
      if (z === inst.zone) continue;
      const label = byRule(z);
      if (label) {
        manual.push({ label, title: '能力が誘発します（出た時・破壊された時など）', run: () => act({ type: 'MANUAL_MOVE', player: actor, iid, to: z }) });
        raw.push({ label: moveLabel(z), run: () => act({ type: 'MANUAL_MOVE', player: actor, iid, to: z, raw: true }) });
      } else manual.push({ label: moveLabel(z), run: () => act({ type: 'MANUAL_MOVE', player: actor, iid, to: z }) });
    }
    if (inst.zone === 'battle') {
      manual.push({ label: '山札の下に置く', title: '能力が誘発します（離れた時など）', run: () => act({ type: 'MANUAL_MOVE', player: actor, iid, to: 'deck', toTop: false }) });
      raw.push({ label: moveLabel('deck', false), run: () => act({ type: 'MANUAL_MOVE', player: actor, iid, to: 'deck', toTop: false, raw: true }) });
    } else manual.push({ label: moveLabel('deck', false), run: () => act({ type: 'MANUAL_MOVE', player: actor, iid, to: 'deck', toTop: false }) });
  }
  const where = `${g.players[owner].name} の${ZONE_LABEL[inst.zone]}`;
  const stateLine = [
    inst.zone === 'battle' && !isNonCreaturePermanent(d.type) && !isIgnored(g, registry, iid) ? `現在のパワー ${power(g, registry, iid)}` : null,
    inst.tapped ? 'タップ中' : null,
    inst.under.length ? `進化元 ${inst.under.length}枚` : null,
    inst.seals?.length ? `封印 ${inst.seals.length}枚` : null,
    inst.forbiddenCores !== undefined ? `禁断コア ${inst.forbiddenCores}枚` : null,
    inst.equippedTo && g.cards[inst.equippedTo] ? `${cardDef(g, registry, inst.equippedTo).name} に装備中` : null,
  ].filter(Boolean).join('・');
  const buttons = (
    <div className="inspect-ops" data-testid="inspector">
      <div className="inspect-where">{where}{stateLine && <span>　{stateLine}</span>}</div>
      {rule.length > 0 && (
        <div className="inspect-group">
          <h4>操作</h4>
          <div className="inspect-buttons">
            {rule.map((it) => <button key={it.label} className={it.primary ? 'primary' : ''} disabled={it.disabled} onClick={it.run}>{it.label}</button>)}
          </div>
        </div>
      )}
      {manual.length > 0 && (
        <div className="inspect-group">
          <h4>手動操作</h4>
          <div className="inspect-buttons manual">
            {manual.map((it) => <button key={it.label} disabled={it.disabled} title={it.title} onClick={it.run}>{it.label}</button>)}
          </div>
        </div>
      )}
      {raw.length > 0 && (
        <details className="inspect-group inspect-raw">
          <summary>置き直す（能力は誘発しない・間違いの修正用）</summary>
          <div className="inspect-buttons manual">
            {raw.map((it) => <button key={it.label} onClick={it.run}>{it.label}</button>)}
          </div>
        </details>
      )}
    </div>
  );
  if (hidden) {
    return (
      <Modal onClose={onClose}>
        <div className="detail">
          <CardView faceDown size="lg" />
          <div className="detail-info">
            <h2>{inst.zone === 'shield' ? 'シールド' : '非公開のカード'}</h2>
            {buttons}
          </div>
        </div>
      </Modal>
    );
  }
  return <CardDetail card={d} onClose={onClose} actions={buttons} />;
}

/** ドラッグ中に指についてくるカード・攻撃の矢印・何が起きるかのラベル */
/** 右のプレビュー：カーソルを合わせたカードを大きく見せる（ホバーで盤面全体を描き直さないよう、ここだけがホバーを読む） */
function HoverPreview({ g, canControl, floating }: { g: GameState; canControl: (p: PlayerId) => boolean; floating?: boolean }) {
  const registry = useApp((s) => s.registry);
  const hover = useHoverCard((s) => s.iid);
  const inst = hover ? g.cards[hover] : undefined;
  // 隠れたカード（相手の手札・裏向きのシールド・山札）は見せない
  const visible = !!inst && !(inst.zone === 'shield' && !inst.faceUp) && !(inst.zone === 'mana' && inst.faceUp === false) && !(inst.zone === 'hand' && !canControl(inst.owner)) && inst.zone !== 'deck';
  if (!visible) {
    if (floating) return null;
    return (
      <div className="preview" data-testid="preview">
        <p className="muted small preview-empty">カードにカーソルを合わせると拡大表示します</p>
      </div>
    );
  }
  const d = cardDef(g, registry, hover!);
  const p = inst!.zone === 'battle' && !isIgnored(g, registry, hover!) ? power(g, registry, hover!) : undefined;
  // 浮かせる時は、指しているカードと反対側に出す
  const at = floating ? document.querySelector(`[data-drop="${dropKey({ kind: 'card', iid: hover! })}"]`)?.getBoundingClientRect() : undefined;
  return (
    <div className={'preview' + (at && at.left + at.width / 2 > window.innerWidth / 2 ? ' left' : '')} data-testid="preview">
      <LookOwnerContext.Provider value={inst!.owner}>
        <CardView card={d} size="md" power={p} />
      </LookOwnerContext.Provider>
      <div className="preview-info">
        <div className="preview-head">
          <div className="preview-name">{d.name}</div>
          <div className="muted small">
            {d.typeLabel ?? CARD_TYPE_LABEL[d.type]}・コスト{d.cost}
            {p !== undefined && `・パワー${p}`}
          </div>
        </div>
        <div className="preview-text">{d.text}</div>
      </div>
    </div>
  );
}

function DragLayer({ g, drag, result, attackMode }: { g: GameState; drag: DragState; result: DropResult | null; attackMode: boolean }) {
  const registry = useApp((s) => s.registry);
  const { x, y, tilt } = useDragPos();
  const inst = g.cards[drag.iid];
  if (!inst) return null;
  const d = cardDef(g, registry, drag.iid);
  const tone = result?.tone ?? 'none';
  return (
    <div className={'drag-layer tone-' + tone}>
      {attackMode && (() => {
        // 始点から指先へ、少し持ち上げたベジェ曲線の矢印
        const mx = (drag.ox + x) / 2;
        const my = (drag.oy + y) / 2 - Math.min(160, Math.hypot(x - drag.ox, y - drag.oy) * 0.35);
        const d = `M ${drag.ox} ${drag.oy} Q ${mx} ${my} ${x} ${y}`;
        return (
          <svg className="attack-arrow" width="100%" height="100%">
            <defs>
              <marker id="arrow-head" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" />
              </marker>
            </defs>
            <path className="arrow-glow" d={d} />
            <path className="arrow-line" d={d} markerEnd="url(#arrow-head)" />
            <circle className="arrow-origin" cx={drag.ox} cy={drag.oy} r="7" />
          </svg>
        );
      })()}
      {!attackMode && (
        <div className="drag-ghost" style={{ left: x, top: y, transform: `translate(-50%, -60%) rotate(${tilt}deg)` }}>
          <LookOwnerContext.Provider value={inst.owner}>
            <CardView card={d} size="hd" faceDown={inst.zone === 'shield' && !inst.faceUp} />
          </LookOwnerContext.Provider>
        </div>
      )}
      <div className="drag-chip" style={{ left: x, top: y }}>
        {result ? result.label : attackMode ? '攻撃先へドラッグ' : '置き場所へドラッグ'}
      </div>
    </div>
  );
}

/**
 * 判断パネル：プレイヤーの判断が必要な場面（はい／いいえ・モード選択・カードの選択・ブロック・自動処理できない能力）を
 * 盤面の上の専用パネルでまとめて扱う。発生源のカードと能力の文を一緒に見せる。
 */
function DecisionPanel({ g, selection, setSelection, act, renderCard, canControl, openZone, closeZone, pickSlot }: {
  g: GameState;
  selection: string[];
  setSelection: (s: string[]) => void;
  act: (a: Action) => boolean;
  renderCard: (iid: string, size: CardSize, opts?: { hidden?: boolean }) => ReactElement;
  canControl: (p: PlayerId) => boolean;
  openZone: (player: PlayerId, zone: ZoneName) => void;
  closeZone: () => void;
  pickSlot: HTMLElement | null;
}) {
  const registry = useApp((s) => s.registry);
  const [collapsed, setCollapsed] = useState(false);
  const p = g.pending!;
  const who = g.players[p.player].name;
  const sourceId = p.kind === 'block' ? p.attacker : p.source;
  const source = sourceId && g.cards[sourceId] ? cardDef(g, registry, sourceId) : undefined;
  // 発生源が相手の伏せたシールドなどなら見せない
  const sourceHidden = !!sourceId && ((g.cards[sourceId].zone === 'shield' && !g.cards[sourceId].faceUp) || (g.cards[sourceId].zone === 'hand' && !canControl(g.cards[sourceId].owner)));
  const respond = (r: { accept?: boolean; selected?: string[] }) => act({ type: 'RESPOND', player: p.player, ...r });
  // 伏せたシールド・相手の手札から誘発したものは名前を出さない
  const effects = pendingEffectList(g, registry, p.player).filter((e) => {
    const c = g.cards[e.source];
    return !((c.zone === 'shield' && !c.faceUp) || (c.zone === 'hand' && !canControl(c.owner) && e.status !== 'trigger'));
  });

  // キーボード：Enter＝はい/決定/処理完了、Esc＝いいえ/ブロックしない、数字＝選択肢
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyRef.current = (e) => {
    if ((e.target as HTMLElement)?.closest?.('input, textarea, button')) return;
    if (e.key === 'Enter') {
      if (p.kind === 'confirm' || p.kind === 'manualStep') respond({ accept: true });
      else if (p.kind === 'selectCards' && selection.length >= p.min && selection.length <= p.max) respond({ selected: selection });
      else return;
    } else if (e.key === 'Escape') {
      if (p.kind === 'confirm') respond({ accept: false });
      else if (p.kind === 'block') respond({ selected: [] });
      else if (p.kind === 'selectCards') setSelection([]);
      else return;
    } else if (p.kind === 'chooseMode' && /^[1-9]$/.test(e.key) && Number(e.key) <= p.options.length) {
      respond({ selected: [String(Number(e.key) - 1)] });
    } else return;
    e.preventDefault();
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keyRef.current(e);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // 候補が全部盤面に見えているなら、一覧を出さず盤面のカードをクリックして選ぶ
  const targets = p.kind === 'selectCards' ? p.candidates : p.kind === 'block' ? p.blockers : [];
  // 山札・墓地の候補は、そのゾーンを開いた一覧でクリックして選ぶ
  const pileOf = (iid: string) => {
    const c = g.cards[iid];
    return (c.zone === 'deck' && canControl(p.player)) || c.zone === 'graveyard' || c.zone === 'hyperspatial' || c.zone === 'grZone' || (c.zone === 'hand' && !canControl(c.owner)) ? { player: c.owner, zone: c.zone } : null;
  };
  const onField =
    targets.length > 0 &&
    targets.every((iid) => {
      const c = g.cards[iid];
      return c.zone === 'battle' || c.zone === 'mana' || c.zone === 'shield' || (c.zone === 'hand' && canControl(c.owner)) || !!pileOf(iid);
    });
  const piles = onField ? [...new Map(targets.map(pileOf).filter((x) => !!x).map((x) => [`${x.player}:${x.zone}`, x])).values()] : [];
  // 開いて選ぶゾーンが1つだけなら最初から開いておく
  useEffect(() => {
    if (piles.length === 0) return;
    if (piles.length === 1) openZone(piles[0].player, piles[0].zone);
    return closeZone;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p]);

  const title =
    p.kind === 'manualStep' ? '手動で処理する能力' : p.kind === 'block' ? 'ブロックの判断' : p.kind === 'selectCards' ? 'カードを選ぶ' : p.kind === 'chooseMode' ? '選択' : '確認';

  const cancelButton = cancelableSource(g) && (
    <button onClick={() => act({ type: 'CANCEL_EFFECT', player: p.player })} data-testid="cancel-effect" title="この能力の残りの効果を処理せずに終える">
      効果の使用をやめる
    </button>
  );
  const pickButtons = p.kind === 'selectCards' && (
    <>
      <button className="primary" disabled={selection.length < p.min || selection.length > p.max} onClick={() => respond({ selected: selection })} data-testid="pending-ok">
        決定 <kbd>Enter</kbd>
      </button>
      <button onClick={() => setSelection([])}>選び直す</button>
      {p.max > 1 && p.candidates.length <= p.max && selection.length < p.candidates.length && <button onClick={() => setSelection([...p.candidates])}>すべて選ぶ</button>}
    </>
  );
  // ゾーンの一覧を開いて選んでいる間は、パネルを出さず一覧の右下にボタンだけ置く
  if (pickSlot && p.kind === 'selectCards') return createPortal(<>{pickButtons}{cancelButton}</>, pickSlot);

  let body: ReactElement;
  if (p.kind === 'confirm') {
    body = (
      <>
        <p className="decision-prompt">{p.prompt}</p>
        <div className="row">
          <button className="primary" onClick={() => respond({ accept: true })} data-testid="pending-yes">はい <kbd>Enter</kbd></button>
          <button onClick={() => respond({ accept: false })} data-testid="pending-no">いいえ <kbd>Esc</kbd></button>
        </div>
      </>
    );
  } else if (p.kind === 'block') {
    body = (
      <>
        <p className="decision-prompt">
          {cardDef(g, registry, p.attacker).name}（パワー{power(g, registry, p.attacker)}）の攻撃。ブロックするクリーチャーを選ぶ
        </p>
        {onField ? <p className="muted small">光っているクリーチャーを盤面でクリックしてください。</p> : <div className="zone-cards wrap decision-cards">{p.blockers.map((b) => renderCard(b, 'sm'))}</div>}
        <button onClick={() => respond({ selected: [] })} data-testid="no-block">ブロックしない <kbd>Esc</kbd></button>
      </>
    );
  } else if (p.kind === 'chooseMode') {
    body = (
      <>
        <p className="decision-prompt">{p.prompt}</p>
        <div className="col-buttons">
          {p.options.map((o, i) => (
            <button key={i} className={i === 0 ? 'primary' : ''} onClick={() => respond({ selected: [String(i)] })} data-testid={`mode-${i}`}>
              {i < 9 && <kbd>{i + 1}</kbd>} {o}
            </button>
          ))}
        </div>
      </>
    );
  } else if (p.kind === 'manualStep') {
    const me = p.player;
    body = (
      <>
        <p className="decision-prompt">{p.prompt}</p>
        <blockquote className="decision-text">{p.text}</blockquote>
        <p className="muted small">
          この能力は自動で処理できません。下の道具や、盤面のカードの右クリック（手動操作）で処理し、終わったら「処理完了」を押してください。「バトルゾーンに出す」「破壊する」などは能力が誘発し、この能力の処理が終わってから解決します。
        </p>
        <div className="decision-tools">
          <button onClick={() => act({ type: 'MANUAL_DRAW', player: me, target: me })}>1枚引く</button>
          <button onClick={() => act({ type: 'MANUAL_SHUFFLE', player: me, target: me })}>山札をシャッフル</button>
          <button onClick={() => openZone(me, 'deck')}>山札を見る</button>
          <button onClick={() => openZone(me, 'graveyard')}>墓地を見る</button>
          <button onClick={() => openZone(me, 'mana')}>マナを見る</button>
          <button onClick={() => openZone(other(me), 'graveyard')}>相手の墓地</button>
        </div>
        <div className="row">
          <button className="primary" onClick={() => respond({ accept: true })} data-testid="manual-done">処理完了 <kbd>Enter</kbd></button>
        </div>
      </>
    );
  } else {
    // 山札・相手に選ばせる自分のカードの中身は、選ぶ本人（効果で見ている人）に見せる
    const hidden = (iid: string) => {
      const c = g.cards[iid];
      // reveal: 効果で中身を見て選ぶ（「相手の手札を見て」など）
      if (p.reveal && canControl(p.player)) return false;
      if (c.zone === 'deck') return !canControl(p.player);
      return (c.zone === 'shield' && !c.faceUp) || (c.zone === 'hand' && !canControl(c.owner));
    };
    body = (
      <>
        <p className="decision-prompt">{p.prompt}</p>
        <p className="muted small">
          {selection.length} / {p.max}枚選択中{p.min < p.max ? `（${p.min}枚以上）` : ''}。{onField ? '光っているカードを盤面でクリックしてください。' : '下の一覧か盤面のカードをクリックしてください。'}
        </p>
        {!onField && <div className="zone-cards wrap decision-cards">{p.candidates.map((c) => renderCard(c, 'sm', { hidden: hidden(c) }))}</div>}
        {piles.length > 0 && (
          <div className="row">
            {piles.map((x) => (
              <button key={`${x.player}:${x.zone}`} onClick={() => openZone(x.player, x.zone)}>
                {g.players[x.player].name}の{ZONE_LABEL[x.zone]}を開いて選ぶ
              </button>
            ))}
          </div>
        )}
        <div className="row">
          {pickButtons}
          {p.min === 0 && selection.length === 0 && <span className="muted small">選ばずに決定もできます</span>}
        </div>
      </>
    );
  }

  return (
    <div className={'decision-panel' + (collapsed ? ' collapsed' : '') + (p.kind === 'manualStep' ? ' manual' : '') + (onField ? ' on-field' : '')} data-testid="pending" onClick={(e) => e.stopPropagation()}>
      <div className="decision-head">
        <span className="decision-badge">{title}</span>
        <span className="decision-who">{who} の判断</span>
        <button className="ghost-btn" onClick={() => setCollapsed(!collapsed)} title="盤面を見るために小さくする">
          {collapsed ? '開く' : '小さくする'}
        </button>
      </div>
      {!collapsed && (
        <div className="decision-main">
          {source && !sourceHidden && !onField && (
            <div className="decision-source">
              <CardView card={source} size="sm" />
              {p.kind === 'confirm' && p.side === 'twin' && source.twin ? (
                <>
                  <div className="decision-source-name">{source.twin.name}（呪文側）</div>
                  <div className="decision-source-text">{source.twin.text}</div>
                </>
              ) : (
                <>
                  <div className="decision-source-name">{cardLabel(g, registry, sourceId!, p.player)}</div>
                  <div className="decision-source-text">{source.text}</div>
                </>
              )}
            </div>
          )}
          <div className="decision-body">
            {body}
            {cancelButton && <div className="row">{cancelButton}</div>}
            {effects.length > 0 && !onField && (
              <div className="effect-queue" data-testid="effect-queue">
                <div className="effect-queue-head">処理を待っている効果（上から順に処理）</div>
                <ol>
                  {effects.map((e, i) => (
                    <li key={i} className={'effect-queue-item ' + e.status + (e.source === sourceId ? ' current' : '')}>
                      <span className="effect-queue-status">{e.status === 'resolving' ? '処理中' : e.status === 'trigger' ? 'S・トリガー' : '待機'}</span>
                      <span className="effect-queue-who">{g.players[e.controller].name}</span>
                      <span className="effect-queue-name">{e.label}</span>
                      <span className="effect-queue-what">{e.what}</span>
                      {e.count > 1 && <span className="effect-queue-count">×{e.count}</span>}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ZoneViewer({ g, player, zone, onClose, renderCard, canControl, act, setPickSlot }: {
  g: GameState;
  player: PlayerId;
  zone: ZoneName;
  onClose: () => void;
  renderCard: (iid: string, size: CardSize, opts?: { hidden?: boolean }) => ReactElement;
  canControl: (p: PlayerId) => boolean;
  act: (a: Action) => boolean;
  setPickSlot: (el: HTMLElement | null) => void;
}) {
  const [reveal, setReveal] = useState(false);
  const registry = useApp((s) => s.registry);
  const all = g.players[player].zones[zone];
  // 効果で山札・墓地から選んでいる時は、ここで候補をクリックして選ぶ（山札は候補だけを選ぶ本人に見せる）
  const p = g.pending?.kind === 'selectCards' && canControl(g.pending.player) ? g.pending : null;
  const picking = !!p && all.some((iid) => p.candidates.includes(iid));
  const list = picking && (zone === 'deck' || zone === 'grZone') ? all.filter((iid) => p!.candidates.includes(iid)) : all;
  const hidden = zone === 'deck' && !reveal && !picking;
  // 「自分のターン中、自分の山札の上から1枚目をいつでも見てもよい。それがクリーチャーなら、召喚してもよい」
  const top = list.at(-1);
  const peek = zone === 'deck' && !reveal && canControl(player) && top !== undefined && activeStatics(g, registry).some((a) => a.controller === player && (a.static.type === 'peekTop' || (a.static.type === 'summonFromZone' && a.static.zone === 'deck')));
  return (
    <Modal onClose={onClose} wide>
      <h3>
        {g.players[player].name} の{ZONE_LABEL[zone]}（{all.length}枚）
      </h3>
      {zone === 'deck' && canControl(player) && !reveal && (
        <button
          onClick={() => {
            setReveal(true);
            act({ type: 'MANUAL_LOG', player, text: `［手動］${g.players[player].name} が山札を確認` });
          }}
        >
          山札の中身を見る（手動処理・ログに残ります）
        </button>
      )}
      {peek && top && (
        <div>
          <p className="muted small">山札の上から1枚目（能力で見ています）</p>
          <div className="zone-cards wrap">{renderCard(top, 'sm')}</div>
          <button disabled={!canPlay(g, registry, player, top)} onClick={() => act({ type: 'PLAY_CARD', player, iid: top })}>
            山札の上から召喚する
          </button>
        </div>
      )}
      {picking && <p className="decision-prompt">{p!.prompt}：光っているカードをクリックして選び、「決定」を押してください。</p>}
      {!hidden && !picking && <p className="muted small">右クリックで手動移動できます。{zone === 'deck' ? '右端が山札の上です。' : ''}</p>}
      <div className="zone-cards wrap">{hidden ? <p className="muted">非公開</p> : list.map((iid) => renderCard(iid, 'sm', { hidden: zone === 'hand' && !canControl(player) && !(picking && p!.reveal) }))}</div>
      {picking && <div className="zone-actions" ref={setPickSlot} />}
    </Modal>
  );
}
