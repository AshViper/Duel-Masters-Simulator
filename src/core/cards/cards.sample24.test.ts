import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 例文24：次の自分のターンのはじめまで、手札に加えるシールドカードすべてに「S・トリガー」を与え、自分のターンならクリーチャー側を出す（暴発秘宝ベンゾ）・
// 山札の上から5枚を表向きにし、コスト9以下の各文明のカードを1枚ずつ、コストを支払わずに実行する（天地命動 バラギアラ）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type O = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (name: string, abilities: string[], o: O = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '水', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities });
const mk = (id: string, name: string, abilities: string[], o: O = {}) => convertOfficialCard({ id, detailUrl: '', faces: [face(name, abilities, o)] } as never);
const twin = (id: string, name: string, abilities: string[], spell: string[], o: O = {}, so: O = {}) =>
  convertOfficialCard({ id, detailUrl: '', faces: [face(name, abilities, o), face(`${name}の呪文`, spell, { type: '呪文', power: '', race: '', ...so })] } as never);

const SPELL = { type: '呪文', power: '', race: '' };
const C = {
  benzo: twin(
    's24-1',
    'べんぞ',
    ['このクリーチャーが出た時、自分のシールドを１つブレイクする。'],
    ['S・トリガー', '次の自分のターンのはじめまで、自分の手札に加えるシールドカードすべてに「S・トリガー」を与える。このターンが自分のターンなら、クリーチャー側を出す。'],
    { civ: '闇', race: 'パンドラボックス', power: '2000', cost: '4' },
    { civ: '光', cost: '7' },
  ),
  baragiara: twin(
    's24-2',
    '天地命動 バラギアラ',
    [
      'このクリーチャーが召喚によって出た時、自分のマナゾーンにあるカードをすべてアンタップする。',
      '輪廻∞：このカードの呪文側を、バトルゾーンに置いたまま唱えてもよい（コストは支払う） 。そうした時、自分の《天地命動 バラギアラ》１体につき、自分の山札の上から１枚をマナゾーンに置く。',
      'T・ブレイカー',
    ],
    ['自分の山札の上から５枚を表向きにする。その中からコスト９以下の各文明のカードを１枚ずつ、コストを支払わずに実行してもよい。残りを好きな順序で山札の下に置く。'],
    { civ: '自然', race: 'マスター・ハザード/グランセクト', power: '17000', cost: '9' },
    { civ: '光/水/闇/火/自然', cost: '10' },
  ),
  plain: mk('s24-3', 'ふつう', []),
  fireA: mk('s24-4', 'ひA', [], { civ: '火', cost: '3' }),
  fireB: mk('s24-5', 'ひB', [], { civ: '火', cost: '2' }),
  waterSpell: mk('s24-6', 'みずじゅもん', ['相手のクリーチャーを１体選び、持ち主の手札に戻す。'], { ...SPELL, cost: '9' }),
  lightWater: mk('s24-7', 'ひかりみず', [], { civ: '光/水', cost: '5' }),
  bigNature: mk('s24-8', 'おおきい', [], { civ: '自然', cost: '10' }),
  colorless: mk('s24-9', 'むしょく', [], { civ: 'ゼロ', cost: '1' }),
  rainbow: mk('s24-10', 'まな', [], { civ: '光/水/闇/火/自然' }),
  attacker: mk('s24-11', 'こうげき', [], { power: '5000', cost: '5' }),
  // 山札の上を表向きにして「クリーチャーなら出してもよい。呪文なら唱えてもよい」：ツインパクトはどちらの面でも使える
  revealer: mk('s24-12', 'めくる', ['自分の山札をシャッフルし、上から1枚目を表向きにする。そのカードがクリーチャーであれば、出してもよい。呪文であれば、コストを支払わずに唱えてもよい。'], { ...SPELL, cost: '1' }),
  drawTwin: twin('s24-13', 'ひくついん', [], ['カードを２枚引く。'], { cost: '6' }, { cost: '3' }),
  // 「自分のシールドをひとつ選び、自分の手札に加える。（その「S・トリガー」を使ってもよい）」
  shieldPick: mk('s24-14', 'しーるどとる', ['このクリーチャーをバトルゾーンに出した時、自分のシールドをひとつ選び、自分の手札に加える。（その「S・トリガー」を使ってもよい）'], { cost: '1' }),
  stCreature: mk('s24-15', 'とりがー', ['S・トリガー']),
  evoTwin: twin('s24-17', 'しんかついん', ['進化：水のクリーチャー１体の上に置く。'], ['カードを２枚引く。'], { type: '進化クリーチャー', power: '6000', cost: '5' }, { cost: '3' }),
  wfTwin: twin('s24-16', 'みずひついん', [], ['カードを２枚引く。'], { civ: '水', cost: '6' }, { civ: '火', cost: '3' }),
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
function act(s: GameState, a: Action): GameState {
  const r = applyAction(s, a, reg);
  if (r.error) throw new Error(r.error);
  return r.state;
}
function settle(s: GameState, pick?: (c: string[]) => string[], accept = true, mode = 0): GameState {
  for (let i = 0; i < 40 && s.pending; i++) {
    const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number };
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: pick ? pick(p.candidates ?? []) : (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: [String(mode)] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept });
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
/** 山札の上を、指定した順（先頭が一番上）にする */
function top(s: GameState, player: PlayerId, ids: string[]): string[] {
  return [...ids].reverse().map((id) => put(s, player, id, 'deck')).reverse();
}
function castTwin(s: GameState, player: PlayerId, cardId: string, mana: number, pick?: (c: string[]) => string[], mode = 0): GameState {
  const iid = put(s, player, cardId, 'hand');
  for (let i = 0; i < mana; i++) s.cards[put(s, player, C.rainbow.id, 'mana')].tapped = false;
  return settle(act(s, { type: 'PLAY_CARD', player, iid, side: 'twin' }), pick, true, mode);
}
const inBattle = (s: GameState, p: PlayerId, id: string) => s.players[p].zones.battle.filter((x) => s.cards[x].cardId === id).length;

describe('例文24', () => {
  it('すべて全自動で読める', () => {
    for (const c of [C.benzo, C.baragiara, C.shieldPick]) expect(c.support, c.name).toBe('full');
  });

  it('シールドを手札に加える効果の「（その「S・トリガー」を使ってもよい）」：加えたシールドのS・トリガーを使える', () => {
    let s = newGame();
    const sh = put(s, 0, C.stCreature.id, 'shield');
    const iid = put(s, 0, C.shieldPick.id, 'hand');
    s.cards[put(s, 0, C.rainbow.id, 'mana')].tapped = false;
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid }));
    expect(s.cards[sh].zone).toBe('battle');
  });

  it('星龍の暴発：自分のターンに唱えるとクリーチャー側が出て、そのブレイクで手札に加えたシールドに「S・トリガー」がある', () => {
    let s = newGame();
    const sh = put(s, 0, C.plain.id, 'shield');
    s = castTwin(s, 0, C.benzo.id, 7);
    // クリーチャー側が出る（墓地に置かれない）→ 出た時に自分のシールドをブレイク → S・トリガーを得た「ふつう」をそのまま出す
    expect(inBattle(s, 0, C.benzo.id)).toBe(1);
    expect(s.players[0].zones.graveyard.some((x) => s.cards[x].cardId === C.benzo.id)).toBe(false);
    expect(s.cards[sh].zone).toBe('battle');
  });

  it('星龍の暴発：相手のターンにS・トリガーで唱えるとクリーチャー側は出ない。次の自分のターンのはじめまで、ほかのシールドにも「S・トリガー」がある', () => {
    let s = newGame();
    s.activePlayer = 1;
    const plainSh = put(s, 0, C.plain.id, 'shield');
    const benzoSh = put(s, 0, C.benzo.id, 'shield');
    const a1 = put(s, 1, C.attacker.id, 'battle');
    const a2 = put(s, 1, C.attacker.id, 'battle');
    // 1回目の攻撃でべんぞのシールド、2回目でふつうのシールドをブレイクさせる
    s = settle(act(s, { type: 'ATTACK', player: 1, attacker: a1, target: { kind: 'player' } }), (c) => (c.includes(benzoSh) ? [benzoSh] : c.slice(0, 1)));
    expect(s.cards[benzoSh].zone).toBe('graveyard');
    expect(inBattle(s, 0, C.benzo.id)).toBe(0);
    expect(s.turnStatics.some((t) => t.static.type === 'shieldTriggerGrant')).toBe(true);
    s = settle(act(s, { type: 'ATTACK', player: 1, attacker: a2, target: { kind: 'player' } }));
    expect(s.cards[plainSh].zone).toBe('battle');
    // 自分のターンのはじめに効果が終わる
    s = settle(act(s, { type: 'END_TURN', player: 1 }));
    expect(s.activePlayer).toBe(0);
    expect(s.turnStatics.some((t) => t.static.type === 'shieldTriggerGrant')).toBe(false);
  });

  it('星龍の暴発：与えた「S・トリガー」はツインパクトの呪文側でも使える', () => {
    let s = newGame();
    const sh = put(s, 0, C.baragiara.id, 'shield');
    top(s, 0, [C.fireA.id, C.plain.id, C.plain.id, C.plain.id, C.plain.id]);
    // S・トリガーで使う面を選ぶ：1＝呪文側
    s = castTwin(s, 0, C.benzo.id, 7, undefined, 1);
    // 「ばらぎあら」の呪文側（S・トリガーを持たない）を唱え、火のカードを出す
    expect(s.players[0].zones.graveyard).toContain(sh);
    expect(inBattle(s, 0, C.fireA.id)).toBe(1);
  });

  it('輪廻虹災：コスト9以下の各文明のカードを1枚ずつ使う。同じ文明の2枚目・コスト10以上は使えず、残りは山札の下', () => {
    let s = newGame();
    const [fA, fB, ws, lw, big] = top(s, 0, [C.fireA.id, C.fireB.id, C.waterSpell.id, C.lightWater.id, C.bigNature.id]);
    s = castTwin(s, 0, C.baragiara.id, 10);
    expect(s.cards[fA].zone).toBe('battle');
    expect(s.cards[lw].zone).toBe('battle'); // 光/水：水は呪文に使ったので光として数える
    expect(s.cards[ws].zone).toBe('graveyard');
    expect(s.cards[fB].zone).toBe('deck');
    expect(s.cards[big].zone).toBe('deck');
    const deck = s.players[0].zones.deck;
    expect(new Set(deck.slice(0, 2))).toEqual(new Set([fB, big]));
  });

  it('輪廻虹災：文明のないカードは選べない。使わないことも選べる', () => {
    let s = newGame();
    const shown = top(s, 0, [C.colorless.id, C.fireA.id, C.plain.id, C.plain.id, C.plain.id]);
    let cands: string[] = [];
    s = castTwin(s, 0, C.baragiara.id, 10, (c) => {
      if (cands.length) return c; // 残りの並べ替え
      cands = c;
      return [];
    });
    expect(cands).not.toContain(shown[0]);
    expect(cands).toContain(shown[1]);
    for (const x of shown) expect(s.cards[x].zone).toBe('deck');
    expect(s.players[0].zones.deck.slice(0, 5).sort()).toEqual([...shown].sort());
  });

  it('カード効果で山札の上のツインパクトを使う時、呪文側も選べる（「クリーチャーなら出し、呪文なら唱える」）', () => {
    for (const mode of [0, 1]) {
      let s = newGame();
      // 山札をすべてツインパクトにする（シャッフルしても一番上がツインパクト）
      for (const x of [...s.players[0].zones.deck]) delete s.cards[x];
      s.players[0].zones.deck = [];
      top(s, 0, Array(10).fill(C.drawTwin.id));
      const iid = put(s, 0, C.revealer.id, 'hand');
      s.cards[put(s, 0, C.rainbow.id, 'mana')].tapped = false;
      s = act(s, { type: 'PLAY_CARD', player: 0, iid });
      const p = s.pending as { kind: string; options?: string[] };
      expect(p.kind).toBe('chooseMode');
      expect(p.options).toHaveLength(3);
      s = settle(s, undefined, true, mode);
      if (mode === 0) expect(inBattle(s, 0, C.drawTwin.id)).toBe(1);
      else {
        // 呪文側を唱えて2枚引き、カードは墓地へ
        expect(inBattle(s, 0, C.drawTwin.id)).toBe(0);
        expect(s.players[0].zones.hand).toHaveLength(2);
        expect(s.players[0].zones.graveyard.filter((x) => s.cards[x].cardId === C.drawTwin.id)).toHaveLength(1);
      }
    }
  });
  it('山札の上のツインパクトの進化クリーチャー側も、進化元がいれば出すか唱えるかを選べる', () => {
    for (const withBase of [true, false]) {
      let s = newGame();
      for (const x of [...s.players[0].zones.deck]) delete s.cards[x];
      s.players[0].zones.deck = [];
      top(s, 0, Array(10).fill(C.evoTwin.id));
      const base = withBase ? put(s, 0, C.plain.id, 'battle') : undefined;
      const iid = put(s, 0, C.revealer.id, 'hand');
      s.cards[put(s, 0, C.rainbow.id, 'mana')].tapped = false;
      s = act(s, { type: 'PLAY_CARD', player: 0, iid });
      const p = s.pending as { kind: string; options?: string[] };
      if (!withBase) {
        // 進化元がいなければ、呪文側を唱えるかだけを聞く
        expect(p.kind).toBe('confirm');
        continue;
      }
      expect(p.kind).toBe('chooseMode');
      expect(p.options).toHaveLength(3);
      s = settle(s, undefined, true, 0);
      expect(inBattle(s, 0, C.evoTwin.id)).toBe(1);
      const evo = s.players[0].zones.battle.find((x) => s.cards[x].cardId === C.evoTwin.id)!;
      expect(s.cards[evo].under).toContain(base);
    }
  });
  it('輪廻虹災：選んだツインパクトはどちらの面で使うかを聞き、その面の文明で数える', () => {
    for (const mode of [0, 1]) {
      let s = newGame();
      const [tw, fA] = top(s, 0, [C.wfTwin.id, C.fireA.id, C.plain.id, C.plain.id, C.plain.id]);
      const iid = put(s, 0, C.baragiara.id, 'hand');
      for (let i = 0; i < 10; i++) s.cards[put(s, 0, C.rainbow.id, 'mana')].tapped = false;
      s = act(s, { type: 'PLAY_CARD', player: 0, iid, side: 'twin' });
      s = act(s, { type: 'RESPOND', player: 0, selected: [tw, fA] });
      const p = s.pending as { kind: string; prompt: string; options: string[] };
      expect(p.kind).toBe('chooseMode');
      expect(p.prompt).toContain('どちらの面で使いますか');
      expect(p.options[0]).toContain('クリーチャー側・水');
      expect(p.options[1]).toContain('呪文側・火');
      s = settle(s, undefined, true, mode);
      if (mode === 0) {
        // クリーチャー側（水）なら、火の ひA も使える
        expect(s.cards[tw].zone).toBe('battle');
        expect(s.cards[fA].zone).toBe('battle');
      } else {
        // 呪文側（火）を唱えたので、同じ火の ひA は使えない
        expect(s.cards[tw].zone).toBe('graveyard');
        expect(s.cards[fA].zone).not.toBe('battle');
        expect(s.log.some((l) => l.text.includes('文明が重なるので使えない：ひA'))).toBe(true);
      }
    }
  });
});
