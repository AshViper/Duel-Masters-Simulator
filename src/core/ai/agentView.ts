// 外部のAI（Muse・Claude など）に渡す盤面。見えてよい情報だけを文にし、取れる行動は番号つきの選択肢にする。
import type { CardRegistry } from '../cards/registry';
import type { ZoneName } from '../cards/types';
import { getLegalActions } from '../engine/legal';
import { def, openDeckTop, power } from '../engine/queries';
import { other, type Action, type GameState, type PlayerId } from '../engine/types';
import { pickError } from './agentPick';

export interface AgentView {
  /** choices から選ぶ番なら true */
  yourTurn: boolean;
  turn: number;
  phase: string;
  activePlayer: 'you' | 'opponent';
  you: Record<string, unknown>;
  opponent: Record<string, unknown>;
  /** いまの攻撃 */
  attack?: string;
  question: string;
  choices: string[];
  /** 選ぶ数（番号の個数） */
  min: number;
  max: number;
  /** 見えているカードの能力（カード名 → 文） */
  cards: Record<string, string>;
  log: string[];
  /** 決着した時だけ */
  result?: string;
  /** 直前の手が受け付けられなかった理由 */
  error?: string;
}

const PUBLIC_ZONES: ZoneName[] = ['battle', 'mana', 'graveyard', 'hyperspatial', 'abyss'];

/** 選択肢の文と、選んだ番号をアクションにする関数 */
interface Ask {
  question: string;
  choices: string[];
  min: number;
  max: number;
  toAction: (picks: number[]) => Action;
}

function canSee(state: GameState, me: PlayerId, iid: string): boolean {
  const c = state.cards[iid];
  const p = state.pending;
  if (p?.kind === 'selectCards' && p.player === me && p.reveal && p.candidates.includes(iid)) return true;
  if (c.zone === 'hand') return c.owner === me;
  if (c.zone === 'shield') return c.faceUp;
  if (c.zone === 'mana') return c.faceUp !== false;
  return PUBLIC_ZONES.includes(c.zone);
}

function label(state: GameState, reg: CardRegistry, me: PlayerId, iid: string): string {
  const c = state.cards[iid];
  if (!canSee(state, me, iid)) return `裏向きのカード[${iid}]`;
  const d = def(state, reg, iid);
  const info = [c.zone === 'battle' && d.power !== undefined ? `パワー${power(state, reg, iid)}` : `コスト${d.cost}`];
  if (c.tapped) info.push('タップ');
  if (c.zone === 'battle' && c.enteredTurn === state.turn) info.push('このターンに出た');
  if (c.under.length) info.push(`下に${c.under.length}枚`);
  if (c.seals?.length) info.push(`封印${c.seals.length}`);
  return `《${d.name}》[${iid}]（${info.join('・')}）`;
}

function describeAction(state: GameState, reg: CardRegistry, me: PlayerId, a: Action): string {
  const l = (iid: string) => label(state, reg, me, iid);
  switch (a.type) {
    case 'CHARGE_MANA':
      return `マナチャージ：${l(a.iid)}`;
    case 'PLAY_CARD': {
      const d = def(state, reg, a.iid);
      const how = [
        a.side === 'twin' && d.twin ? `呪文側《${d.twin.name}》コスト${d.twin.cost}` : '',
        a.alt !== undefined ? (d.altPlays?.[a.alt]?.name ?? '') : '',
        a.evolveOn ? `進化元 ${l(a.evolveOn)}` : '',
        a.evolveFrom ? `進化元 ${a.evolveFrom.map(l).join('、')}` : '',
        a.sacrifice?.length ? `代わりに使う ${a.sacrifice.map(l).join('、')}` : '',
      ].filter(Boolean);
      return `使う：${l(a.iid)}${how.length ? `／${how.join('／')}` : ''}`;
    }
    case 'ATTACK':
      return `攻撃：${l(a.attacker)} → ${a.target.kind === 'player' ? '相手プレイヤー' : l(a.target.iid)}`;
    case 'TAP_ABILITY':
      return `タップして能力を使う：${l(a.iid)}${a.via ? `（${l(a.via)} の能力）` : ''}`;
    case 'NEXT_PHASE':
      return '次のフェイズへ進む';
    case 'END_TURN':
      return 'ターンを終える';
    default:
      return a.type;
  }
}

function currentAsk(state: GameState, reg: CardRegistry, me: PlayerId): Ask | null {
  if (state.gameOverReason !== null) return null;
  const l = (iid: string) => label(state, reg, me, iid);
  const p = state.pending;
  if (!p) {
    const legal = getLegalActions(state, reg, me);
    if (!legal.length) return null;
    return { question: 'あなたのターンです。行動を1つ選んでください', choices: legal.map((a) => describeAction(state, reg, me, a)), min: 1, max: 1, toAction: ([i]) => legal[i] };
  }
  if (p.player !== me) return null;
  const from = 'source' in p && p.source && state.cards[p.source] && canSee(state, me, p.source) ? `《${def(state, reg, p.source).name}》：` : '';
  switch (p.kind) {
    case 'confirm':
      return { question: from + p.prompt, choices: ['はい', 'いいえ'], min: 1, max: 1, toAction: ([i]) => ({ type: 'RESPOND', player: me, accept: i === 0 }) };
    case 'chooseMode':
      return { question: from + p.prompt, choices: p.options, min: 1, max: 1, toAction: ([i]) => ({ type: 'RESPOND', player: me, selected: [String(i)] }) };
    case 'block':
      return { question: `${l(p.attacker)} の攻撃をブロックしますか（しないなら何も選ばない）`, choices: p.blockers.map(l), min: 0, max: 1, toAction: (is) => ({ type: 'RESPOND', player: me, selected: is.map((i) => p.blockers[i]) }) };
    case 'manualStep':
      // CPU と同じく、自動処理できない能力は何もせずに進める
      return { question: `${from}自動処理できない能力です（効果は起きません）：${p.text}`, choices: ['進める'], min: 1, max: 1, toAction: () => ({ type: 'RESPOND', player: me, accept: true }) };
    case 'selectCards':
      return {
        question: from + p.prompt + (p.ordered ? '（選んだ順に意味があります）' : ''),
        choices: p.candidates.map((iid) => `${state.cards[iid].owner === me ? '自分' : '相手'}の${l(iid)}`),
        min: p.min,
        max: Math.min(p.max, p.candidates.length),
        toAction: (is) => ({ type: 'RESPOND', player: me, selected: is.map((i) => p.candidates[i]) }),
      };
  }
}

export function agentView(state: GameState, reg: CardRegistry, me: PlayerId): AgentView {
  const ask = currentAsk(state, reg, me);
  const l = (iid: string) => label(state, reg, me, iid);
  const side = (id: PlayerId) => {
    const z = state.players[id].zones;
    const openTop = openDeckTop(state, reg, id);
    return {
      battle: z.battle.map(l),
      mana: z.mana.map(l),
      untappedMana: z.mana.filter((x) => !state.cards[x].tapped).length,
      shields: z.shield.map(l),
      graveyard: z.graveyard.map(l),
      hyperspatial: z.hyperspatial.map(l),
      hand: id === me ? z.hand.map(l) : z.hand.length,
      deckCount: z.deck.length,
      ...(openTop ? { deckTop: def(state, reg, openTop).name } : {}),
    };
  };
  const cards: Record<string, string> = {};
  for (const iid of Object.keys(state.cards)) {
    if (!canSee(state, me, iid)) continue;
    const d = def(state, reg, iid);
    cards[d.name] ??= [`${d.typeLabel ?? d.type}／${d.civilizations.join('・')}／コスト${d.cost}${d.power !== undefined ? `／パワー${d.power}` : ''}${d.races.length ? `／${d.races.join('・')}` : ''}`, d.text, d.twin ? `【呪文側《${d.twin.name}》コスト${d.twin.cost}】${d.twin.text}` : ''].filter(Boolean).join('\n');
  }
  const c = state.combat;
  return {
    yourTurn: !!ask,
    turn: state.turn,
    phase: state.phase,
    activePlayer: state.activePlayer === me ? 'you' : 'opponent',
    you: side(me),
    opponent: side(other(me)),
    ...(c ? { attack: `${l(c.attacker)} → ${c.target.kind === 'player' ? (c.attackingPlayer === me ? '相手プレイヤー' : 'あなた') : l(c.target.iid)}` } : {}),
    question: ask?.question ?? '',
    choices: ask?.choices ?? [],
    min: ask?.min ?? 0,
    max: ask?.max ?? 0,
    cards,
    // 相手だけが見たカードの名前は渡さない
    log: state.log.slice(-30).map((e) => (e.player === other(me) && e.text.includes('見た') ? '相手が非公開のカードを見た' : e.text)),
    ...(state.gameOverReason !== null ? { result: `${state.winner === null ? '引き分け' : state.winner === me ? 'あなたの勝ち' : 'あなたの負け'}（${state.gameOverReason}）` } : {}),
  };
}

export function agentAction(state: GameState, reg: CardRegistry, me: PlayerId, pick: number[]): Action | null {
  const ask = currentAsk(state, reg, me);
  return ask && !pickError(ask, pick) ? ask.toAction(pick) : null;
}
