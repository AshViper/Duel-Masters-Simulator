import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 例文14：手動だった4文を自動処理にした分（マナの枚数で引く・見せたカードの文明で戻す・シールドの向きを変える・墓地に置いた4枚から出してバトル）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type O = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
const mk = (id: string, name: string, abilities: string[], o: O = {}) =>
  convertOfficialCard({ id, detailUrl: '', faces: [{ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities }] } as never);
const spell = (id: string, text: string) => mk(id, id, [text], { type: '呪文', power: '', race: '', civ: '闇' });

const C = {
  manaDraw: spell('s14-1', '自分の山札の上から１枚目をマナゾーンに置く。その後、自分のマナゾーンのカードが５枚以下であれば、カードを１枚引く。'),
  reveal: mk('s14-2', 'みせる', ['このクリーチャーが出た時、自分の山札の上から５枚を見る。そのうちの１枚を相手に見せてから手札に加え、残りを好きな順序で山札の下に置く。こうして見せたカードが火または自然なら、クリーチャーを１体選び、持ち主の手札に戻してもよい。']),
  flip: spell('s14-3', 'シールドを１つ見る。そのシールドに含まれるカードを１枚、表向きまたは裏向きにしてもよい。'),
  revive: spell('s14-4', '自分の山札の上から４枚を墓地に置く。その中から、闇または火のコスト６以下の進化ではないクリーチャーを１体選び、バトルゾーンに出す。その後、相手のクリーチャーを１体選んでもよい。その２体をバトルさせる。'),
  fire: mk('s14-5', 'ほのお', [], { civ: '火', cost: '6', power: '6000' }),
  water: mk('s14-6', 'みず', [], { civ: '水', cost: '2', power: '2000' }),
  dark: mk('s14-8', 'やみ', [], { civ: '闇' }),
  big7: mk('s14-7', 'おおきい', [], { civ: '火', cost: '7', power: '9000' }),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(C)]);
const filler = Array.from({ length: 40 }, () => 'S01-043');
function put(s: GameState, player: PlayerId, cardId: string, zone: ZoneName): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  new Ctx(s, reg).moveCard(iid, zone);
  s.cards[iid].enteredTurn = 0;
  return iid;
}
function stack(s: GameState, player: PlayerId, cardIds: string[]): string[] {
  return cardIds.map((cardId) => {
    const iid = `t${s.nextIid++}`;
    s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
    s.players[player].zones.deck.push(iid);
    return iid;
  });
}
function act(s: GameState, a: Action): GameState {
  const r = applyAction(s, a, reg);
  if (r.error) throw new Error(r.error);
  return r.state;
}
type Pick = (c: string[]) => string[] | undefined;
function settle(s: GameState, accept = true, pick?: Pick): GameState {
  for (let i = 0; i < 30 && s.pending; i++) {
    const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; min?: number };
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: pick?.(p.candidates ?? []) ?? (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: ['0'] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept });
  }
  return s;
}
const newGame = () => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  return s;
};
/** 闇のマナを n 枚置いて、手札のカードを使う */
function play(s: GameState, cardId: string, mana = 1, pick?: Pick, accept = true): GameState {
  for (let i = 0; i < mana; i++) put(s, 0, C.dark.id, 'mana');
  const iid = put(s, 0, cardId, 'hand');
  return settle(act(s, { type: 'PLAY_CARD', player: 0, iid }), accept, pick);
}

describe('例文14', () => {
  it('4枚とも自動の効果になる', () => {
    for (const c of [C.manaDraw, C.reveal, C.flip, C.revive]) expect([c.id, c.support]).toEqual([c.id, 'full']);
  });
  it('山札の上をマナへ置き、マナが5枚以下なら1枚引く。6枚以上なら引かない', () => {
    let s = newGame();
    const h = s.players[0].zones.hand.length;
    s = play(s, C.manaDraw.id, 1);
    expect(s.players[0].zones.mana.length).toBe(2);
    expect(s.players[0].zones.hand.length).toBe(h + 1);
    let t = newGame();
    const h2 = t.players[0].zones.hand.length;
    t = play(t, C.manaDraw.id, 5);
    expect(t.players[0].zones.mana.length).toBe(6);
    expect(t.players[0].zones.hand.length).toBe(h2);
  });
  it('見せたカードが火なら、クリーチャーを1体手札に戻せる。水なら戻せない', () => {
    for (const [top, back] of [[C.fire.id, true], [C.water.id, false]] as const) {
      let s = newGame();
      const opp = put(s, 1, C.water.id, 'battle');
      const [t] = stack(s, 0, [top]);
      s = play(s, C.reveal.id, 1, (c) => (c.includes(t) ? [t] : c.includes(opp) ? [opp] : undefined));
      expect(s.cards[t].zone).toBe('hand');
      expect(s.cards[opp].zone).toBe(back ? 'hand' : 'battle');
    }
  });
  it('シールドを1つ見て、表向き・裏向きを入れ替えられる。使わなければそのまま', () => {
    let s = newGame();
    const sh = s.players[1].zones.shield[0];
    s = play(s, C.flip.id, 1, (c) => (c.includes(sh) ? [sh] : undefined));
    expect(s.cards[sh].faceUp).toBe(true);
    let t = newGame();
    const sh2 = t.players[1].zones.shield[0];
    t = play(t, C.flip.id, 1, (c) => (c.includes(sh2) ? [sh2] : undefined), false);
    expect(t.cards[sh2].faceUp).toBe(false);
  });
  it('墓地に置いた4枚から闇か火のコスト6以下を出し、相手のクリーチャーとバトルさせる。前からの墓地やコスト7は選べない', () => {
    let s = newGame();
    const old = put(s, 0, C.fire.id, 'graveyard');
    const opp = put(s, 1, C.water.id, 'battle');
    const [big, f] = stack(s, 0, [C.big7.id, C.fire.id]);
    let cands: string[] = [];
    s = play(s, C.revive.id, 1, (c) => {
      if (c.includes(f)) cands = c;
      return undefined;
    });
    expect(cands).not.toContain(old);
    expect(cands).not.toContain(big);
    expect(s.cards[f].zone).toBe('battle');
    expect(s.cards[opp].zone).toBe('graveyard');
  });
});
