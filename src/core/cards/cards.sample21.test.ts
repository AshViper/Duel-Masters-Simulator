import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { isUntargetable, keywords, matchFilter } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 例文21：下のカードの枚数（禁断英雄 モモキングダムX・DARK MATERIAL COMPLEX）・禁断スター進化・コストで選ばれない・超次元ゾーンから出る・侵略ZERO

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type O = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
const face = (name: string, abilities: string[], o: O = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities });
const mk = (id: string, name: string, abilities: string[], o: O = {}) => convertOfficialCard({ id, detailUrl: '', faces: [face(name, abilities, o)] } as never);

const STAR = '禁断スター進化：このクリーチャーが出た時、自分の山札の上から進化ではないレクスターズが出るまで表向きにし、それをこのクリーチャーの下に置く。その後、山札をシャッフルする。';

const C = {
  momo: mk('s21-1', 'モモキングダム', [
    STAR + '（このクリーチャーが離れる時、かわりに一番上のカードが離れる）',
    '自分の他のレクスターズが出た時、自分の山札の上から１枚目を表向きにしてこのクリーチャーの下に置いてもよい。',
    'このクリーチャーは、カードが６枚以上含まれていなければ、攻撃できず、相手に選ばれない。',
    'このクリーチャーに含まれるカードが６枚になった時、このターン、相手のクリーチャーすべてのパワーを－99999する。',
    'T・ブレイカー',
  ], { type: 'スター進化クリーチャー', power: '99999', cost: '2', race: 'レクスターズ' }),
  momo2: mk('s21-2', 'モモ別版', [STAR], { type: 'スター進化クリーチャー', race: 'レクスターズ' }),
  dmcAttack: mk('s21-16', 'DMC攻撃', ['このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを１枚、墓地に置いてもよい。そのカードがクリーチャーなら、自分の墓地から出す。']),
  dmc: mk('s21-3', 'DMC', [
    'このクリーチャーはタップして出る。',
    '他のクリーチャーが離れた時または自分のターンのはじめに、自分の山札の上から１枚を表向きにし、このクリーチャーの下に置いてもよい。',
    'このクリーチャーの下のカードが７枚以下なら、このクリーチャーは離れず、アンタップしない。',
    'このクリーチャーの下に８枚目のカードが置かれた時、このクリーチャーをアンタップする。',
  ], { power: '25000' }),
  blackX: mk('s21-4', 'ブラックX', ['このクリーチャーは、コスト５以下の、クリーチャーの能力または呪文によって相手に選ばれない。'], { cost: '9' }),
  storm: mk('s21-5', 'ストーム', [
    '超無限進化：コストの合計が20以上になるように、サイキック・クリーチャー１体以上の上に置く。',
    '自分のサイキック・クリーチャーが出た時、または覚醒した時、このクリーチャーを自分の超次元ゾーンから出してもよい。',
  ], { type: '進化サイキック・クリーチャー', cost: '20', power: '24000' }),
  psy: mk('s21-6', 'さいきっく', [], { type: 'サイキック・クリーチャー', cost: '10' }),
  zero: mk('s21-7', 'ブラックアウト', ['侵略ZERO：相手のターンの終わりに、そのターン相手のクリーチャーがコストを支払わずに出ていたら、このクリーチャーを自分の手札から出してもよい。'], { cost: '6' }),
  call: mk('s21-12', 'よぶ', ['コスト10以下のサイキック・クリーチャーを1体、自分の超次元ゾーンから出す。'], { type: '呪文', power: '', race: '' }),
  awaker: convertOfficialCard({ id: 's21-13', detailUrl: '', faces: [face('めざめる', ['自分のターンのはじめに、このクリーチャーをコストが大きいほうに裏返す。'], { type: 'サイキック・クリーチャー', cost: '5' }), face('めざめた', [], { type: 'サイキック・クリーチャー', cost: '20' })] } as never),
  rex: mk('s21-8', 'れくすたーず', [], { race: 'レクスターズ' }),
  plain: mk('s21-9', 'ふつう', []),
  kill5: mk('s21-10', 'はかい5', ['相手のクリーチャーを1体破壊する。'], { type: '呪文', power: '', race: '', cost: '5' }),
  kill6: mk('s21-11', 'はかい6', ['相手のクリーチャーを1体破壊する。'], { type: '呪文', power: '', race: '', cost: '6' }),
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
function settle(s: GameState, mode = 0): GameState {
  for (let i = 0; i < 30 && s.pending; i++) {
    const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number };
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: [String(mode)] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept: true });
  }
  return s;
}
const newGame = () => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  return s;
};


/** 山札の一番上（配列の末尾）に置く */
function onTop(s: GameState, player: PlayerId, cardId: string): string {
  const iid = put(s, player, cardId, 'hand');
  new Ctx(s, reg).moveCard(iid, 'deck', { toTop: true });
  return iid;
}
function play(s: GameState, cardId: string, mana: number): { s: GameState; iid: string } {
  const iid = put(s, 0, cardId, 'hand');
  for (let i = 0; i < mana; i++) put(s, 0, C.plain.id, 'mana');
  return { s: settle(act(s, { type: 'PLAY_CARD', player: 0, iid })), iid };
}
/** ターンを終えて、相手のターンまで進める */
const endTurn = (s: GameState) => settle(act(s, { type: 'END_TURN', player: s.activePlayer }));
const under = (s: GameState, host: string, n: number) => {
  for (let i = 0; i < n; i++) {
    const x = put(s, 0, C.plain.id, 'hand');
    s.players[0].zones.hand = s.players[0].zones.hand.filter((y) => y !== x);
    s.cards[x].zone = 'battle';
    s.cards[host].under.push(x);
  }
};

describe('例文21', () => {
  it('すべて全自動で読める', () => {
    for (const c of [C.momo, C.momo2, C.dmc, C.blackX, C.storm, C.zero]) expect(c.support, c.name).toBe('full');
  });

  it('禁断スター進化：進化元なしで出て、進化ではないレクスターズが下に置かれる。離れる時は一番上だけ離れる', () => {
    for (const card of [C.momo, C.momo2]) {
      let s = newGame();
      const rex = onTop(s, 0, C.rex.id);
      onTop(s, 0, C.plain.id);
      const r = play(s, card.id, 2);
      s = r.s;
      expect(s.cards[r.iid].zone).toBe('battle');
      expect(s.cards[r.iid].under).toEqual([rex]);
      under(s, r.iid, 5);
      const top = s.cards[r.iid];
      expect(top.under.length).toBe(6);
      // 相手のターンに相手の呪文で破壊する
      s = endTurn(s);
      for (let i = 0; i < 6; i++) put(s, 1, C.plain.id, 'mana');
      s = settle(act(s, { type: 'PLAY_CARD', player: 1, iid: put(s, 1, C.kill6.id, 'hand') }));
      expect(s.cards[r.iid].zone).toBe('graveyard');
      expect(s.players[0].zones.battle.length).toBe(1);
    }
  });

  it('含まれるカードが6枚未満なら攻撃できず選ばれない。6枚になった時、相手のクリーチャーのパワーを下げる', () => {
    let s = newGame();
    const m = put(s, 0, C.momo.id, 'battle');
    const foe = put(s, 1, C.plain.id, 'battle');
    under(s, m, 4);
    expect(keywords(s, reg, m).cannotAttack).toBe(true);
    expect(isUntargetable(s, reg, m)).toBe(true);
    // 他のレクスターズが出て、5枚目が下に置かれる（自身と合わせて6枚）
    s = play(s, C.rex.id, 1).s;
    expect(s.cards[m].under.length).toBe(5);
    expect(keywords(s, reg, m).cannotAttack).toBeFalsy();
    expect(isUntargetable(s, reg, m)).toBe(false);
    expect(s.cards[foe].zone).toBe('graveyard');
  });

  it('DMC：タップして出る。下が7枚以下なら離れずアンタップしない。8枚目でアンタップする', () => {
    let s = newGame();
    const r = play(s, C.dmc.id, 1);
    s = r.s;
    const d = r.iid;
    expect(s.cards[d].tapped).toBe(true);
    expect(keywords(s, reg, d)).toMatchObject({ cannotLeave: true, noUntap: true });
    under(s, d, 7);
    // 他のクリーチャーが離れた時に8枚目を置く
    for (let i = 0; i < 6; i++) put(s, 0, C.plain.id, 'mana');
    const foe = put(s, 1, C.plain.id, 'battle');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: (put(s, 0, C.kill6.id, 'hand')) }));
    expect(s.cards[foe].zone).toBe('graveyard');
    expect(s.cards[d].under.length).toBe(8);
    expect(s.cards[d].tapped).toBe(false);
    expect(keywords(s, reg, d).cannotLeave).toBeFalsy();
  });

  it('DMC：自分のターンのはじめに下へ置く', () => {
    let s = newGame();
    const d = put(s, 0, C.dmc.id, 'battle');
    s = endTurn(endTurn(s));
    expect(s.cards[d].under.length).toBe(1);
  });

  it('攻撃する時、下のクリーチャーを墓地に置いて出す（置かなければ何も出ない）', () => {
    for (const accept of [true, false]) {
      let s = newGame();
      const d = put(s, 0, C.dmcAttack.id, 'battle');
      under(s, d, 1);
      const [u] = s.cards[d].under;
      // 前の効果で選んだカードが残っていても、断れば出ない
      const old = put(s, 0, C.plain.id, 'graveyard');
      s.lastChosen = [old];
      s = act(s, { type: 'ATTACK', player: 0, attacker: d, target: { kind: 'player' } });
      for (let i = 0; i < 20 && s.pending; i++) {
        const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; min?: number };
        s = act(s, p.kind === 'selectCards' ? { type: 'RESPOND', player: p.player, selected: p.candidates!.slice(0, p.min ?? 1) } : { type: 'RESPOND', player: p.player, accept });
      }
      expect(s.cards[u].zone).toBe('battle');
      expect(s.cards[d].under.includes(u)).toBe(!accept);
      expect(s.players[0].zones.battle.includes(u)).toBe(accept);
      expect(s.cards[old].zone).toBe('graveyard');
    }
  });

  it('「サイキックを出すことができない」「自分のサイキックはすべてパワーを+1000」も読める', () => {
    const c = mk('s21-17', 'きんし', ['すべてのプレイヤーは、パワー5000以下のクリーチャーを召喚できず、サイキック・クリーチャーを出すことができない。', '自分のサイキック・クリーチャーはすべてパワーを+1000する。']);
    expect(c.support).toBe('full');
    expect(c.statics).toMatchObject([{ type: 'cannotSummon' }, { type: 'cannotEnter', filter: { typeLabelIncludes: 'サイキック' } }, { type: 'powerMod', amount: 1000 }]);
  });

  it('コスト5以下の呪文では相手に選ばれず、コスト6なら選ばれる', () => {
    for (const [card, zone] of [[C.kill5, 'battle'], [C.kill6, 'graveyard']] as const) {
      let s = newGame();
      const x = put(s, 1, C.blackX.id, 'battle');
      s = play(s, card.id, 6).s;
      expect(s.cards[x].zone).toBe(zone);
    }
  });

  it('サイキックが出た時、超次元ゾーンから重ねて出す（サイキック以外では出ない）', () => {
    let s = newGame();
    const st = put(s, 0, C.storm.id, 'hyperspatial');
    s = play(s, C.plain.id, 1).s;
    expect(s.cards[st].zone).toBe('hyperspatial');
    const first = put(s, 0, C.psy.id, 'battle');
    const p = put(s, 0, C.psy.id, 'hyperspatial');
    s = play(s, C.call.id, 1).s;
    expect(s.cards[st].zone).toBe('battle');
    expect([...s.cards[st].under].sort()).toEqual([first, p].sort());
  });

  it('サイキックが覚醒した時にも、超次元ゾーンから出せる', () => {
    let s = newGame();
    const st = put(s, 0, C.storm.id, 'hyperspatial');
    const a = put(s, 0, C.awaker.id, 'battle');
    s = endTurn(endTurn(s));
    expect(s.cards[st].zone).toBe('battle');
    expect(s.cards[st].under).toEqual([a]);
  });

  it('侵略ZERO：相手がコストを支払わずに出したターンの終わりに、手札から出せる', () => {
    for (const free of [true, false]) {
      let s = newGame();
      const z = put(s, 1, C.zero.id, 'hand');
      if (free) s.players[0].freeEntriesThisTurn = 1;
      s = endTurn(s);
      expect(s.cards[z].zone).toBe(free ? 'battle' : 'hand');
    }
  });
});

describe('効果の文の「サイキック」の絞り込み', () => {
  const kill = mk('s21-14', 'サイキックはかい', ['相手のサイキック・クリーチャーを1体破壊する。'], { type: '呪文', power: '', race: '' });
  const non = mk('s21-15', 'ひサイキック', ['サイキックではないクリーチャーを1体破壊する。'], { type: '呪文', power: '', race: '' });
  const r2 = buildRegistry([...Object.values(reg), kill, non, C.awaker]);

  it('超次元ゾーンから出すのはサイキックだけ・覚醒した面もサイキック', () => {
    expect(JSON.stringify(C.call.abilities)).toContain('"typeLabelIncludes":"サイキック"');
    expect(JSON.stringify(non.abilities)).toContain('"not":{"typeLabelIncludes":"サイキック"}');
    const s = newGame();
    const a = put(s, 1, C.awaker.id, 'battle');
    const p = put(s, 1, C.plain.id, 'battle');
    s.cards[a].flipped = true;
    const filter = { cardType: 'creature' as const, typeLabelIncludes: 'サイキック' };
    expect(matchFilter(s, r2, a, filter)).toBe(true);
    expect(matchFilter(s, r2, p, filter)).toBe(false);
  });
});

describe('レッドゾーン系の手動だった能力', () => {
  const R = {
    sss: mk('rz-1', 'カリスマ', [
      'SSS級侵略[覇道]：水、火、または自然の進化コマンド（自分の指定のクリーチャーが攻撃する時、バトルゾーン、自分の手札、マナゾーンにあるこのカードをその上に置いてもよい）',
      'このクリーチャーが出た時、相手はこのクリーチャーよりパワーが小さい自身のクリーチャーをすべて、シャッフルして山札の下に置く。',
    ], { type: '進化クリーチャー', civ: '水/火/自然', power: '14000', race: 'ソニック・コマンド' }),
    tele: mk('rz-2', 'テレポート', [
      'このクリーチャーが出た時、相手は自身のパワーが一番大きいクリーチャーをすべて、超次元ゾーンに置く。',
      '各ターンに１度、相手の超次元ゾーンにカードが置かれた時、跳次元召喚４する。（コスト４以下で、その文明がすべて自分のマナゾーンにあるクリーチャーを１体、自分の超次元ゾーンからコストを支払ったものとして召喚してもよい）',
    ], { civ: '火', power: '11000' }),
    neo: mk('rz-3', 'レッドネオ', ['このクリーチャーの、各ターン最初の攻撃の終わりに、このクリーチャーをアンタップする。'], { civ: '火' }),
    scar: mk('rz-4', 'スカー', ['各ターンに１度、コスト５以下のクリーチャーがどこからでも自分の墓地に置かれた時、それを出してもよい。'], { cost: '8' }),
    mill: mk('rz-5', 'ほる', ['自分の山札の上から３枚を墓地に置く。'], { type: '呪文', power: '', race: '' }),
    evo: mk('rz-6', 'しんかこまんど', [], { type: '進化クリーチャー', civ: '火', race: 'ソニック・コマンド' }),
    big: mk('rz-7', 'でかい', [], { power: '20000' }),
    warpFire: mk('rz-8', 'わーぷ火', [], { type: 'サイキック・クリーチャー', civ: '火', cost: '4' }),
    warpWater: mk('rz-9', 'わーぷ水', [], { type: 'サイキック・クリーチャー', civ: '水', cost: '4' }),
    fire: mk('rz-10', 'ひ', [], { civ: '火' }),
    smallEvo: mk('rz-11', 'ちいさいしんか', ['進化：自分の火のクリーチャー1体の上に置く。'], { type: '進化クリーチャー', cost: '3' }),
    warpEvo: mk('rz-12', 'わーぷしんか', [], { type: '進化サイキック・クリーチャー', civ: '火', cost: '4' }),
  };
  const reg2 = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(R)]);
  const game = () => {
    const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg2);
    s.phase = 'main';
    s.turn = 3;
    return s;
  };
  const add = (s: GameState, p: PlayerId, id: string, zone: ZoneName) => {
    const iid = `r${s.nextIid++}`;
    s.cards[iid] = { iid, cardId: id, owner: p, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
    s.players[p].zones.deck.unshift(iid);
    new Ctx(s, reg2).moveCard(iid, zone);
    s.cards[iid].enteredTurn = 0;
    return iid;
  };
  const run = (s: GameState, a: Action) => {
    const r = applyAction(s, a, reg2);
    if (r.error) throw new Error(r.error);
    let n = r.state;
    for (let i = 0; i < 30 && n.pending; i++) {
      const p = n.pending as { kind: string; player: PlayerId; candidates?: string[]; max?: number };
      const res = p.kind === 'selectCards' ? { selected: (p.candidates ?? []).slice(0, p.max ?? 1) } : p.kind === 'chooseMode' ? { selected: ['0'] } : { accept: true };
      const next = applyAction(n, { type: 'RESPOND', player: p.player, ...res }, reg2);
      if (next.error) throw new Error(next.error);
      n = next.state;
    }
    return n;
  };
  const summon = (s: GameState, id: string, mana: number, manaCard = R.fire.id) => {
    const iid = add(s, 0, id, 'hand');
    for (let i = 0; i < mana; i++) add(s, 0, manaCard, 'mana');
    return { s: run(s, { type: 'PLAY_CARD', player: 0, iid }), iid };
  };
  const attack = (s: GameState, attacker: string) => run(s, { type: 'ATTACK', player: 0, attacker, target: { kind: 'player' } });

  it('すべて全自動で読める', () => {
    for (const c of [R.sss, R.tele, R.neo, R.scar]) expect(c.support, c.name).toBe('full');
  });

  it('SSS級侵略[覇道]：マナゾーンから進化コマンドの上に置き、出た時にパワーが小さい相手を山札の下に置く', () => {
    const s = game();
    const atk = add(s, 0, R.evo.id, 'battle');
    const sss = add(s, 0, R.sss.id, 'mana');
    const small = [add(s, 1, C.plain.id, 'battle'), add(s, 1, C.plain.id, 'battle')];
    const big = add(s, 1, R.big.id, 'battle');
    const n = attack(s, atk);
    expect(n.cards[sss].zone).toBe('battle');
    expect(n.cards[sss].under).toContain(atk);
    // 重ねる前の攻撃も、このターンの攻撃に数える
    expect(n.usedThisTurn).toContain(`atk:${sss}`);
    expect(n.players[1].zones.deck.slice(0, 2).concat(n.players[1].zones.deck.slice(-2))).toEqual(expect.arrayContaining(small));
    expect(small.map((x) => n.cards[x].zone)).toEqual(['deck', 'deck']);
    expect(n.cards[big].zone).toBe('battle');
  });

  it('一番大きいクリーチャーをすべて超次元ゾーンに置き、跳次元召喚する（マナにある文明だけ）', () => {
    const s = game();
    const bigs = [add(s, 1, R.big.id, 'battle'), add(s, 1, R.big.id, 'battle')];
    const small = add(s, 1, C.plain.id, 'battle');
    const water = add(s, 0, R.warpWater.id, 'hyperspatial');
    const fire = add(s, 0, R.warpFire.id, 'hyperspatial');
    const n = summon(s, R.tele.id, 1).s;
    expect(bigs.map((x) => n.cards[x].zone)).toEqual(['hyperspatial', 'hyperspatial']);
    expect(n.cards[small].zone).toBe('battle');
    expect(n.cards[fire].zone).toBe('battle');
    expect(n.cards[water].zone).toBe('hyperspatial');
  });

  it('各ターン最初の攻撃の終わりだけアンタップする', () => {
    const s = game();
    const neo = add(s, 0, R.neo.id, 'battle');
    let n = attack(s, neo);
    expect(n.cards[neo].tapped).toBe(false);
    n = attack(n, neo);
    expect(n.cards[neo].tapped).toBe(true);
  });

  it('墓地に置かれたコスト5以下を出す：同時に置かれた中から選べて、各ターンに1度', () => {
    const s = game();
    add(s, 0, R.scar.id, 'battle');
    const milled = [0, 1, 2].map(() => {
      const x = add(s, 0, C.plain.id, 'hand');
      new Ctx(s, reg2).moveCard(x, 'deck', { toTop: true });
      return x;
    });
    let n = summon(s, R.mill.id, 1, C.plain.id).s;
    expect(milled.filter((x) => n.cards[x].zone === 'battle').length).toBe(1);
    n = summon(n, R.mill.id, 1, C.plain.id).s;
    expect(n.players[0].zones.battle.length).toBe(2);
  });

  it('墓地に置かれた進化クリーチャーは、進化元に重ねて出す。進化元がいなければ出ない', () => {
    for (const hasBase of [true, false]) {
      const s = game();
      add(s, 0, R.scar.id, 'battle');
      const base = hasBase ? add(s, 0, R.fire.id, 'battle') : undefined;
      const evo = add(s, 0, R.smallEvo.id, 'hand');
      new Ctx(s, reg2).moveCard(evo, 'deck', { toTop: true });
      const n = summon(s, R.mill.id, 1, C.plain.id).s;
      expect(n.cards[evo].zone).toBe(hasBase ? 'battle' : 'graveyard');
      if (base) expect(n.cards[evo].under).toContain(base);
    }
  });

  it('跳次元召喚は進化サイキックも進化元に重ねて召喚する', () => {
    const s = game();
    const evo = add(s, 0, R.warpEvo.id, 'hyperspatial');
    add(s, 1, R.big.id, 'battle');
    const n = summon(s, R.tele.id, 1).s;
    expect(n.cards[evo].zone).toBe('battle');
    expect(n.cards[evo].under.length).toBe(1);
  });
});
