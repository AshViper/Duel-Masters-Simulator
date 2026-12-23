import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { attackTargets, keywords, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_B } from './officialRestB';
import { buildRegistry } from './registry';
import { parseAbilityText } from './textParser';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestB.ts）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const c = (name: string, ability: string | string[], o: F = {}) =>
  convertOfficialCard({ id: `rb-${no++}`, detailUrl: '', faces: [{ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat() }] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

const C = {
  number: spell('すうじ', '１から５までの数字を１つ選ぶ。相手の、その数字と同じコストを持つクリーチャーをすべて破壊する。'),
  skeleton: spell('すけるとん', 'クリーチャーを１体、自分の手札から捨ててもよい。そうしたら、相手のクリーチャーを１体選ぶ。このターン、その捨てたクリーチャーのパワーと同じだけ、選んだクリーチャーのパワーを少なくする。'),
  swap: c('しゃんで', 'このクリーチャーがバトルゾーンに出た時、自分のシールドカードを１枚見る。そのカードと、自分の山札の上から１枚目を入れ替えてもよい。'),
  piles: spell('どんどん', '自分の山札の上から５枚を表向きにする。相手はその５枚を２つの束に分ける。自分は一方の束を手札に加え、もう一方を墓地に置く。'),
  breakDiscard: c('らいこう', '自分のシールドがブレイクされる時、このクリーチャーがバトルゾーンまたは表向きで自分のシールドゾーンにあれば、シールドブレイクのかわりに自分の手札を１枚捨ててもよい。'),
  idol: c('ぐうぞう', 'このクリーチャーがバトルゾーンまたは表向きで自分のシールドゾーンにあれば、自分の他のクリーチャーすべてに「ブロッカー」を与える。'),
  keep: spell('しょうりゅう', '自分のクリーチャー１体とタマシードを１枚選ぶ。その後、相手は自身のクリーチャー１体とタマシードを１枚選ぶ。こうして選ばれなかったクリーチャーとタマシードをすべて破壊する。'),
  untapTap: spell('にとうりゅう', '自分のクリーチャーを１体選ぶ。このターン、そのクリーチャーがはじめてタップした時、アンタップする。'),
  lure: c('あろー', '相手のクリーチャーが攻撃する時、可能なら自分を攻撃する。'),
  onlyHand: c('ぜつじゅう', '相手は手札以外から呪文を唱えられない。'),
  races: spell('がっこう', '種族を１つ選ぶ。その種族のクリーチャーを３体まで、自分の墓地から手札に戻す。'),
  rush: c('そーぞー', 'このクリーチャーを召喚する時、自分の手札を１枚捨ててもよい。そうしたら、このクリーチャーの召喚コストを３少なくする。', { cost: '4' }),
  kill: c('べごま', 'このクリーチャーが攻撃する時、相手のクリーチャーを１体破壊する。それができなければ、相手は自身の山札の上から５枚を墓地に置く。'),
  bolshack: c('くりすど', 'このクリーチャーが攻撃する時、カードを１枚引く。その後、コスト５以下のクリーチャーを１体、自分の手札から出してもよい。このターン、そのクリーチャーは「スピードアタッカー」を得、可能なら攻撃し、その攻撃の後、そのクリーチャーを破壊する。'),
  hayabusa: c('はやぶさ', 'アバレチェーン：自分のクリーチャーが攻撃する時、それがこのターン最初の攻撃なら、コストの合計がそのクリーチャーのコストより少なくなるようクリーチャーを２体まで自分のマナゾーンから選び、バトルゾーンに出してもよい。', { cost: '6' }),
  minogami: c('みのがみ', '無敵虹帝：自分がゲームに負ける時、かわりに自分のマナゾーンにあるカードを８枚、シャッフルしてから山札の下に置く。'),
  zanbo: c('ざんぼろん', ['ムゲンクライム １（自分のクリーチャーを１体タップし、 [dd01]支払って、このクリーチャーを自分の手札または墓地から召喚してもよい）', '「ムゲンクライム」能力を使ってこのクリーチャーをタップした時、カードを１枚引く。']),
};
const T = {
  two: c('に', [], { cost: '2', power: '3000' }),
  big: c('おおきい', [], { cost: '7', power: '9000' }),
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T)]);
const filler = Array.from({ length: 40 }, () => 'S01-043');
function put(s: GameState, player: PlayerId, cardId: string, zone: ZoneName): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  new Ctx(s, reg).moveCard(iid, zone);
  s.cards[iid].enteredTurn = 0;
  return iid;
}
function act(s: GameState, a: Action): GameState {
  const r = applyAction(s, a, reg);
  if (r.error) throw new Error(r.error);
  return r.state;
}
type P = { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number };
function settle(s: GameState, pick?: (p: P) => string[] | undefined): GameState {
  for (let i = 0; i < 40 && s.pending; i++) {
    const p = s.pending as P;
    const chosen = pick?.(p);
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: chosen ?? (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: chosen ?? ['0'] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept: true });
  }
  return s;
}
const newGame = () => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  for (const p of [0, 1] as PlayerId[]) {
    for (const x of [...s.players[p].zones.hand]) new Ctx(s, reg).moveCard(x, 'deck');
    for (const x of [...s.players[p].zones.shield]) new Ctx(s, reg).moveCard(x, 'deck');
  }
  return s;
};
const play = (s: GameState, cardId: string, pick?: (p: P) => string[] | undefined) => {
  for (let i = 0; i < 15; i++) s.cards[put(s, 0, T.mana.id, 'mana')].tapped = false;
  const iid = put(s, 0, cardId, 'hand');
  return { s: settle(act(s, { type: 'PLAY_CARD', player: 0, iid } as Action), pick), iid };
};
const attack = (s: GameState, attacker: string) => settle(act(s, { type: 'ATTACK', player: 0, attacker, target: { kind: 'player' } } as Action));
const zone = (s: GameState, iid: string) => s.cards[iid].zone;

describe('残りの公式の文（B）', () => {
  it('テスト用のカードはすべて全自動', () => {
    expect(Object.values(C).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });

  it('登録した文はどれも手動にならない', () => {
    const bad = Object.keys(REST_B).filter((line) => {
      const results = (['creature', 'spell', 'other'] as const).map((k) => parseAbilityText(line, k));
      return !results.some((p) => !p.manualLines.length && !JSON.stringify(p).includes('"manual"') && p.parsedLines.length);
    });
    expect(bad).toEqual([]);
  });

  it('数字を選んで同じコストを破壊する', () => {
    const s = newGame();
    const two = put(s, 1, T.two.id, 'battle');
    const big = put(s, 1, T.big.id, 'battle');
    const r = play(s, C.number.id, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined));
    expect([zone(r.s, two), zone(r.s, big)]).toEqual(['graveyard', 'battle']);
  });

  it('捨てたクリーチャーのパワーだけ下げる', () => {
    const s = newGame();
    put(s, 0, T.two.id, 'hand');
    const big = put(s, 1, T.big.id, 'battle');
    const r = play(s, C.skeleton.id);
    expect(power(r.s, reg, big)).toBe(6000);
  });

  it('シールドと山札の上を入れ替える', () => {
    const s = newGame();
    const sh = put(s, 0, T.two.id, 'shield');
    const r = play(s, C.swap.id);
    expect(zone(r.s, sh)).toBe('deck');
    expect(r.s.players[0].zones.shield.length).toBe(1);
  });

  it('相手が2つの束に分け、一方を手札にする', () => {
    const r = play(newGame(), C.piles.id, (p) => (p.kind === 'selectCards' ? p.candidates!.slice(0, 2) : undefined));
    expect(r.s.players[0].zones.hand.length).toBe(2);
    expect(r.s.players[0].zones.graveyard.length).toBe(4); // 残り3枚と呪文
  });

  it('ブレイクのかわりに手札を捨てる（表向きシールドからでも）', () => {
    for (const where of ['battle', 'shield'] as const) {
      const s = newGame();
      const guard = put(s, 1, C.breakDiscard.id, where);
      if (where === 'shield') s.cards[guard].faceUp = true;
      else put(s, 1, T.two.id, 'shield');
      const card = put(s, 1, T.big.id, 'hand');
      const a = put(s, 0, T.two.id, 'battle');
      const n = s.players[1].zones.shield.length;
      const r = attack(s, a);
      expect(zone(r, card)).toBe('graveyard');
      expect(r.players[1].zones.shield.length).toBe(n);
    }
  });

  it('表向きシールドでブロッカーを与える', () => {
    const s = newGame();
    const idol = put(s, 0, C.idol.id, 'shield');
    s.cards[idol].faceUp = true;
    const x = put(s, 0, T.two.id, 'battle');
    expect(keywords(s, reg, x).blocker).toBe(true);
  });

  it('1体ずつ残して破壊する', () => {
    const s = newGame();
    const mine = [put(s, 0, T.two.id, 'battle'), put(s, 0, T.big.id, 'battle')];
    const foe = [put(s, 1, T.two.id, 'battle'), put(s, 1, T.big.id, 'battle')];
    const r = play(s, C.keep.id, (p) => [p.candidates![0]]);
    expect(mine.map((x) => zone(r.s, x))).toEqual(['battle', 'graveyard']);
    expect(foe.map((x) => zone(r.s, x))).toEqual(['battle', 'graveyard']);
  });

  it('はじめてタップした時にアンタップする', () => {
    const s = newGame();
    const x = put(s, 0, T.two.id, 'battle');
    const r = attack(play(s, C.untapTap.id).s, x);
    expect(r.cards[x].tapped).toBe(false);
  });

  it('攻撃先がプレイヤーに限られる', () => {
    const s = newGame();
    put(s, 1, C.lure.id, 'battle');
    const tapped = put(s, 1, T.two.id, 'battle');
    s.cards[tapped].tapped = true;
    const x = put(s, 0, T.two.id, 'battle');
    expect(attackTargets(s, reg, 0, x)).toEqual([{ kind: 'player' }]);
  });

  it('墓地から同じ種族を戻す', () => {
    const s = newGame();
    const g = put(s, 0, T.two.id, 'graveyard');
    expect(zone(play(s, C.races.id).s, g)).toBe('hand');
  });

  it('手札を捨てて軽いコストで召喚する', () => {
    const s = newGame();
    const x = put(s, 0, C.rush.id, 'hand');
    const other = put(s, 0, T.two.id, 'hand');
    s.cards[put(s, 0, T.mana.id, 'mana')].tapped = false;
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: x, alt: 0 } as Action));
    expect([zone(r, x), zone(r, other)]).toEqual(['battle', 'graveyard']);
  });

  it('手札から出したクリーチャーは攻撃の後に破壊される', () => {
    const s = newGame();
    const x = put(s, 0, C.bolshack.id, 'battle');
    const got = put(s, 0, T.two.id, 'hand');
    for (let i = 0; i < 3; i++) put(s, 1, T.big.id, 'shield');
    let r = attack(s, x);
    expect(zone(r, got)).toBe('battle');
    r = attack(r, got);
    expect(zone(r, got)).toBe('graveyard');
  });

  it('攻撃クリーチャーよりコストの合計が小さくなるようにマナから出す', () => {
    const s = newGame();
    const x = put(s, 0, C.hayabusa.id, 'battle');
    const a = put(s, 0, T.two.id, 'mana');
    const big = put(s, 0, T.big.id, 'mana');
    const r = attack(s, x);
    expect([zone(r, a), zone(r, big)]).toEqual(['battle', 'mana']);
  });

  it('負けるかわりにマナを8枚山札の下へ置く', () => {
    const s = newGame();
    put(s, 1, C.minogami.id, 'battle');
    for (let i = 0; i < 8; i++) put(s, 1, T.mana.id, 'mana');
    const x = put(s, 0, T.two.id, 'battle');
    const r = attack(s, x);
    expect(r.winner ?? null).toBeNull();
    expect(r.players[1].zones.mana.length).toBe(0);
  });

  it('ムゲンクライムでタップしたら引く', () => {
    const s = newGame();
    const x = put(s, 0, C.zanbo.id, 'battle');
    const y = put(s, 0, C.zanbo.id, 'hand');
    s.cards[put(s, 0, T.mana.id, 'mana')].tapped = false;
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: y, alt: 0 } as Action));
    expect(r.cards[x].tapped).toBe(true);
    expect(r.players[0].zones.hand.length).toBe(1);
  });

  it('破壊できなければ山札を墓地に置く', () => {
    const s = newGame();
    const x = put(s, 0, C.kill.id, 'battle');
    expect(attack(s, x).players[1].zones.graveyard.length).toBe(5);
  });
});
