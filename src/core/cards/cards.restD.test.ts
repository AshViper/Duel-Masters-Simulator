import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { breakerCount, keywords, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_D } from './officialRestD';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestD.ts）

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `rd-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });
const aura = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: 'オレガ・オーラ', civ: '自然', ...o });

const C = {
  viewpre: aura('びゅーぷれ', 'オーラが２枚以上付いた自分のGRクリーチャーが攻撃する時、これを自分の手札からそのクリーチャーに付けてもよい。'),
  jari: c('じゃり', 'このクリーチャーがバトルする時、このターン、バトルしている相手クリーチャーのパワーを－4000する。（パワー０以下のクリーチャーは破壊される）'),
  johnny: c('じょにー', 'このクリーチャーが攻撃する時、バトルゾーンまたはマナゾーンに自分のジョーカーズが合計５枚以上あれば、バトルゾーンにある相手のカードを各文明１枚ずつ選ぶ。相手はそれらのカードを好きな順序で山札の下に置く。', { race: 'ジョーカーズ' }),
  tiger: c('たいがー', 'このクリーチャーが自分の手札以外のどこからでもマナゾーンに置かれる時、かわりにバトルゾーンに出す。', { civ: '自然' }),
  gauntlet: convertOfficialCard({ id: 'rd-gauntlet', detailUrl: '', faces: [
    face('ぎがんと', 'このクリーチャーが破壊される時、かわりに《次元のハングリー・ガントレット》（ルビ：じげん）側に裏返す。その後、自分のクリーチャー１体にクロスする。', { type: 'サイキック・クリーチャー', cost: '2', power: '2000' }),
    face('がんとれっと', ['クロスギア：このカードをバトルゾーンに置く。クリーチャーにクロスするには、このカードのコストをもう一度支払う。そのクリーチャーが離れても、このカードは残る。', 'これをクロスしたクリーチャーで攻撃するかわりに、タップして次の t能力を使ってもよい。', 'tこれをクロスしたクリーチャー以下のパワーを持つクリーチャーをすべて破壊する。'], { type: 'サイキック・クロスギア', cost: '4', power: '' }),
  ] } as never),
  staba: c('すたば', ['ササゲール２（ディスペクターを召喚する時、コストを２少なくしてもよい。そうしたら、このクリーチャーを破壊する。そのディスペクターのコストは０以下にはならない）', 'このクリーチャーの「ササゲール」能力を使った時、そのコストを少なくしたディスペクターに、このターン「スピードアタッカー」と「マッハファイター」を与える。']),
  gagaga: c('ががが', 'このクリーチャーを、コストを３少なくし、さらに、このターン自分の他の火のクリーチャーを召喚していれば、追加で３少なくして召喚してもよい。そうしたら、このターンこのクリーチャーは可能なら攻撃し、その攻撃の後でこのクリーチャーを破壊する。', { civ: '火', cost: '8' }),
  taizai: spell('たいざい', 'このターン、オーラを自分の墓地から使ってもよい。（コストは支払う）'),
  momo: spell('ももも', 'このターン、次に自分のチーム切札を召喚する時、その召喚コストを最大５少なくする。ただし、コストは０以下にはならない。'),
  arcadia: spell('あるかでぃあ', 'この呪文を唱える時、相手のクリーチャーを１体選ぶ。この呪文を唱えるコストを、そのクリーチャーのコストの数少なくする。ただし、コストは０以下にならない。', { civ: '光', cost: '10' }),
  dango: aura('だんご', 'これをクリーチャーに付けた時、自分の山札の上から２枚を見る。その中からオーラを１枚選び、オーラが１枚も付いていない自分のGRクリーチャー１体に付けてもよい。残りを好きな順序で自分の山札の一番下に置く。'),
  yurian: aura('ゆりあん', 'これを付けたクリーチャーの攻撃の終わりに、それに付いている他のオーラ１枚につき、GR召喚を１回する。その後、こうして召喚したGRクリーチャーにそのオーラを付ける。'),
  fuyu: spell('ふゆ', ['カードを１枚引く。', 'シビルカウント２：自分の水のクリーチャーまたは水のタマシードが合計２つ以上あれば、この呪文を自分の手札から唱えた後、もう一度、自分の墓地からコストを支払わずに唱える。'], { civ: '水' }),
  seigi: spell('せいぎ', 'バトルゾーンにある相手のクリーチャーの数が自分のより多ければ、何体多いか数え、その回数GR召喚する。', { civ: '光' }),
  jiai: c('じあい', '各ターン、はじめてカードが自分のシールドゾーンに置かれた時、自分の山札の上から１枚目を裏向きのまま、そのシールドの下に置いてもよい。'),
  spray: c('すぷれー', ['マジボンバー ３（このクリーチャーが攻撃する時、自分の山札の上から１枚目を見る。その後、コスト３以下のクリーチャーを１体、自分の手札または山札の上から、バトルゾーンに出してもよい）', '自分が「マジボンバー」能力を使ってクリーチャーをバトルゾーンに出した時、相手のクリーチャーを１体選んでもよい。その２体をバトルさせる。'], { civ: '火', power: '4000' }),
  kuraku: c('くらいく', '自分のGRクリーチャーが出た時、このターン、次に使う自分の火のカードのコストを１少なくする。ただし、コストは０以下にはならない。', { civ: '火' }),
  chest: c('ちぇすと', '自分のクリーチャーがバトル中に破壊された時、そのターンの終わりに、そのクリーチャーを墓地から出す。', { type: 'タマシード', power: '' }),
  jojo: spell('じょじょ', '自分のクリーチャーを数える。このターン、自分のクリーチャー１体はその数のシールドを追加でブレイクし、そのクリーチャーの攻撃中、相手は呪文を唱えられない。'),
  kiriko: c('きりこ', 'このクリーチャーが出た時、自分の手札をすべて、好きな順序で山札の下に置く。その後、自分の山札の上から、呪文が３枚出るまで、カードを表向きにする。こうして表向きにした、呪文以外のカードをすべて山札に加えてシャッフルし、その後、その３枚の呪文をコストを支払わずに唱える。'),
  genmu: c('げんむ', '自分の墓地にあるクリーチャーすべてに「ムゲンクライム  [dd03]」を与える。'),
  keeper: c('しゅごしゃ', '相手が自分のシールドを選ぶ時、かわりに自分が選んでもよい。'),
  kill: c('きる', '相手のターン中、相手のクリーチャーの能力または相手の呪文によって、自分のサイキック・クリーチャーが手札に戻される時、そのクリーチャーは手札に戻されるかわりにとどまる。', { type: 'サイキック・クリーチャー' }),
  doragu: c('どらぐ', '相手の呪文の効果またはクリーチャーの能力によって、カードが自分の山札から離れる時、離れるかわりにとどまる。'),
  mugen: spell('むげん', '相手は次の自身のターンをとばしてもよい。そうしなければ、自分は、相手の手札を見ないで１枚選び、相手のクリーチャーを１体選ぶ。相手はそれらを好きな順序で山札の下に置く。その後、水または闇のクリーチャーを１体、自分の手札または墓地からバトルゾーンに出してもよい。'),
};
const T = {
  two: c('に', [], { cost: '2', power: '3000' }),
  big: c('おおきい', [], { cost: '7', power: '9000' }),
  fire: c('ひ', [], { civ: '火', cost: '3' }),
  water: c('みず', [], { civ: '水', cost: '1' }),
  gr: c('じーあーる', [], { type: 'GRクリーチャー', power: '3000' }),
  plain: aura('ふつうおーら', []),
  team: c('ちーむ', [], { civ: '火', cost: '6', race: 'チーム切札' }),
  disp: c('でぃすぺ', [], { cost: '5', race: 'ディスペクター' }),
  draw: spell('どろー', 'カードを１枚引く。'),
  bounce: spell('ばうんす', 'バトルゾーンにある相手のクリーチャーを１体選び、手札に戻す。'),
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), ...Object.values(T)]);
const filler = Array.from({ length: 40 }, () => 'S01-043');
function put(s: GameState, player: PlayerId, cardId: string, zone: ZoneName): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: player, zone: 'deck', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: false };
  s.players[player].zones.deck.unshift(iid);
  if (zone === 'deck') {
    s.players[player].zones.deck.shift();
    s.players[player].zones.deck.push(iid);
    return iid;
  }
  new Ctx(s, reg).moveCard(iid, zone);
  s.cards[iid].enteredTurn = 0;
  return iid;
}
function act(s: GameState, a: Action): GameState {
  const r = applyAction(s, a, reg);
  if (r.error) throw new Error(r.error);
  return r.state;
}
type P = { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number; prompt?: string };
type Pick = (p: P, s: GameState) => string[] | boolean | undefined;
function settle(s: GameState, pick?: Pick): GameState {
  for (let i = 0; i < 60 && s.pending; i++) {
    const p = s.pending as P;
    const got = pick?.(p, s);
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: Array.isArray(got) ? got : (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: Array.isArray(got) ? got : ['0'] });
    else if (p.kind === 'block') s = act(s, { type: 'RESPOND', player: p.player, selected: Array.isArray(got) ? got : [] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept: got !== false });
  }
  return s;
}
const newGame = () => {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  s.turn = 3;
  for (const p of [0, 1] as PlayerId[]) {
    for (const x of [...s.players[p].zones.hand]) new Ctx(s, reg).moveCard(x, 'deck');
    for (const x of [...s.players[p].zones.shield]) new Ctx(s, reg).moveCard(x, 'deck');
  }
  return s;
};
const mana = (s: GameState, n: number) => {
  for (let i = 0; i < n; i++) s.cards[put(s, 0, T.mana.id, 'mana')].tapped = false;
};
const play = (s: GameState, cardId: string, pick?: Pick) => {
  mana(s, 15);
  const iid = put(s, 0, cardId, 'hand');
  return { s: settle(act(s, { type: 'PLAY_CARD', player: 0, iid } as Action), pick), iid };
};
const attack = (s: GameState, attacker: string, pick?: Pick, target?: string) =>
  settle(act(s, { type: 'ATTACK', player: 0, attacker, target: target ? { kind: 'creature', iid: target } : { kind: 'player' } } as Action), pick);
const zone = (s: GameState, iid: string) => s.cards[iid].zone;
const wear = (s: GameState, host: string, cardId: string) => {
  const a = put(s, s.cards[host].owner, cardId, 'battle');
  s.cards[a].equippedTo = host;
  return a;
};
const onTop = (s: GameState, cardId: string) => put(s, 0, cardId, 'deck');

describe('残りの公式の文（D）', () => {
  it('テスト用のカードはすべて全自動', () => {
    expect(Object.values(C).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
    expect(Object.keys(REST_D).length).toBeGreaterThan(20);
  });

  it('オーラ2枚のGRが攻撃する時、手札から付ける', () => {
    const s = newGame();
    const g = put(s, 0, T.gr.id, 'battle');
    wear(s, g, T.plain.id);
    wear(s, g, T.plain.id);
    const h = put(s, 0, C.viewpre.id, 'hand');
    const r = attack(s, g);
    expect([zone(r, h), r.cards[h].equippedTo]).toEqual(['battle', g]);
  });

  it('バトルする時、相手のパワーを下げる', () => {
    const s = newGame();
    const j = put(s, 0, C.jari.id, 'battle');
    const foe = put(s, 1, T.two.id, 'battle');
    s.cards[foe].tapped = true;
    const r = attack(s, j, undefined, foe);
    expect([zone(r, foe), zone(r, j)]).toEqual(['graveyard', 'battle']);
  });

  it('各文明1枚ずつ山札の下に置く', () => {
    const s = newGame();
    const j = put(s, 0, C.johnny.id, 'battle');
    for (let i = 0; i < 4; i++) put(s, 0, C.johnny.id, 'mana');
    const f = put(s, 1, T.fire.id, 'battle');
    const w = put(s, 1, T.water.id, 'battle');
    const r = attack(s, j);
    expect([zone(r, f), zone(r, w)]).toEqual(['deck', 'deck']);
  });

  it('マナに置かれるかわりに出る。バトルゾーンからならとどまる', () => {
    const s = newGame();
    const t = onTop(s, C.tiger.id);
    const ctx = new Ctx(s, reg);
    ctx.moveCard(t, 'mana');
    ctx.run();
    expect(zone(s, t)).toBe('battle');
    ctx.moveCard(t, 'mana');
    expect(zone(s, t)).toBe('battle');
  });

  it('破壊されるかわりにクロスギアになってクロスする', () => {
    const s = newGame();
    const g = put(s, 0, C.gauntlet.id, 'battle');
    const host = put(s, 0, T.big.id, 'battle');
    const foe = put(s, 1, T.big.id, 'battle');
    s.cards[foe].tapped = true;
    const r = attack(s, g, undefined, foe);
    expect([zone(r, g), r.cards[g].flipped, r.cards[g].equippedTo]).toEqual(['battle', true, host]);
  });

  it('ササゲールしたディスペクターはこのターン攻撃できる', () => {
    const s = newGame();
    const st = put(s, 0, C.staba.id, 'battle');
    mana(s, 6);
    const d = put(s, 0, T.disp.id, 'hand');
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: d, sacrifice: [st] }));
    expect([zone(r, st), keywords(r, reg, d).speedAttacker, keywords(r, reg, d).machFighter]).toEqual(['graveyard', true, true]);
  });

  it('軽減して召喚したら、攻撃の後で破壊する', () => {
    const s = newGame();
    put(s, 0, T.fire.id, 'battle');
    mana(s, 5);
    const g = put(s, 0, C.gagaga.id, 'hand');
    let r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: g, alt: 0 }));
    expect(zone(r, g)).toBe('battle');
    put(r, 1, T.two.id, 'shield');
    r.cards[g].enteredTurn = 0;
    r = attack(r, g);
    expect(zone(r, g)).toBe('graveyard');
  });

  it('墓地のオーラを使える', () => {
    const s = newGame();
    const host = put(s, 0, T.two.id, 'battle');
    const a = put(s, 0, T.plain.id, 'graveyard');
    const r = play(s, C.taizai.id).s;
    const r2 = settle(act(r, { type: 'PLAY_CARD', player: 0, iid: a }));
    expect([zone(r2, a), r2.cards[a].equippedTo]).toEqual(['battle', host]);
  });

  it('次のチーム切札の召喚コストを下げる', () => {
    let s = play(newGame(), C.momo.id).s;
    for (const m of s.players[0].zones.mana) s.cards[m].tapped = true;
    s.cards[s.players[0].zones.mana[0]].tapped = false;
    const t = put(s, 0, T.team.id, 'hand');
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: t }));
    expect(zone(s, t)).toBe('battle');
  });

  it('選んだ相手のクリーチャーのコストだけ軽くなる', () => {
    const s = newGame();
    const big = put(s, 1, T.big.id, 'battle');
    put(s, 1, T.two.id, 'battle');
    mana(s, 3);
    const a = put(s, 0, C.arcadia.id, 'hand');
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: a }), (p) => (p.prompt?.includes('コストを少なく') ? [big] : undefined));
    expect(zone(r, a)).toBe('graveyard');
  });

  it('山札の上のオーラを、オーラのないGRに付ける', () => {
    const s = newGame();
    const g = put(s, 0, T.gr.id, 'battle');
    const host = put(s, 0, T.two.id, 'battle');
    const a = onTop(s, T.plain.id);
    const h = put(s, 0, C.dango.id, 'hand');
    mana(s, 3);
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: h }), (p) => (p.candidates?.includes(host) ? [host] : undefined));
    expect(r.cards[a].equippedTo).toBe(g);
  });

  it('攻撃の終わりに、他のオーラの数だけGR召喚して付ける', () => {
    const s = newGame();
    const host = put(s, 0, T.two.id, 'battle');
    wear(s, host, C.yurian.id);
    const a = wear(s, host, T.plain.id);
    const g = put(s, 0, T.gr.id, 'grZone');
    put(s, 1, T.two.id, 'shield');
    put(s, 1, T.two.id, 'shield');
    const r = attack(s, host);
    expect([zone(r, g), r.cards[a].equippedTo]).toEqual(['battle', g]);
  });

  it('シビルカウントで墓地からもう一度唱える', () => {
    const s = newGame();
    put(s, 0, T.water.id, 'battle');
    put(s, 0, T.water.id, 'battle');
    const r = play(s, C.fuyu.id).s;
    expect(r.players[0].zones.hand.length).toBe(2);
  });

  it('クリーチャーの差だけGR召喚する', () => {
    const s = newGame();
    put(s, 1, T.two.id, 'battle');
    put(s, 1, T.two.id, 'battle');
    put(s, 0, T.gr.id, 'grZone');
    put(s, 0, T.gr.id, 'grZone');
    put(s, 0, T.gr.id, 'grZone');
    const r = play(s, C.seigi.id).s;
    expect(r.players[0].zones.grZone.length).toBe(1);
  });

  it('そのターンはじめてのシールドの下にだけ置ける', () => {
    let s = newGame();
    put(s, 0, C.jiai.id, 'battle');
    const add = () => {
      const x = put(s, 0, T.two.id, 'hand');
      const ctx = new Ctx(s, reg);
      ctx.moveCard(x, 'shield');
      ctx.emit({ type: 'SHIELD_ADDED', player: 0, iid: x });
      (ctx as unknown as { run(): void }).run();
      s = settle(s);
      return x;
    };
    const a = add();
    const b = add();
    expect([s.cards[a].under.length, s.cards[b].under.length]).toEqual([1, 0]);
  });

  it('マジボンバーで出したクリーチャーがバトルする', () => {
    const s = newGame();
    const sp = put(s, 0, C.spray.id, 'battle');
    const h = put(s, 0, T.fire.id, 'hand');
    const foe = put(s, 1, T.two.id, 'battle');
    const r = attack(s, sp, (p) => (p.candidates?.includes(h) ? [h] : undefined));
    expect(zone(r, h)).toBe('graveyard');
    expect(zone(r, foe)).toBe('battle');
  });

  it('GRが出ると次の火のカードが軽くなる', () => {
    const s = newGame();
    put(s, 0, C.kuraku.id, 'battle');
    put(s, 1, T.two.id, 'battle');
    put(s, 1, T.two.id, 'battle');
    put(s, 0, T.gr.id, 'grZone');
    const r = play(s, C.seigi.id).s;
    expect(r.players[0].nextUse).toMatchObject({ amount: 1, civ: 'fire' });
  });

  it('バトル中に破壊されたクリーチャーはターンの終わりに戻る', () => {
    const s = newGame();
    put(s, 0, C.chest.id, 'battle');
    const a = put(s, 0, T.two.id, 'battle');
    const foe = put(s, 1, T.big.id, 'battle');
    s.cards[foe].tapped = true;
    let r = attack(s, a, undefined, foe);
    expect(zone(r, a)).toBe('graveyard');
    r = settle(act(r, { type: 'END_TURN', player: 0 }));
    expect(zone(r, a)).toBe('battle');
  });

  it('クリーチャーの数だけ追加ブレイクする', () => {
    const s = newGame();
    const a = put(s, 0, T.two.id, 'battle');
    put(s, 0, T.two.id, 'battle');
    const r = play(s, C.jojo.id, (p) => (p.candidates?.includes(a) ? [a] : undefined)).s;
    expect([breakerCount(r, reg, a), keywords(r, reg, a).attackSilence]).toEqual([3, true]);
  });

  it('呪文が3枚出るまで表向きにして唱える', () => {
    const s = newGame();
    for (let i = 0; i < 3; i++) onTop(s, T.draw.id);
    const r = play(s, C.kiriko.id).s;
    expect(r.players[0].zones.graveyard.filter((x) => r.cards[x].cardId === T.draw.id).length).toBe(3);
    expect(r.players[0].zones.hand.length).toBe(3);
  });

  it('墓地のクリーチャーをムゲンクライムで召喚できる', () => {
    const s = newGame();
    put(s, 0, C.genmu.id, 'battle');
    put(s, 0, T.two.id, 'battle');
    put(s, 0, T.two.id, 'battle');
    mana(s, 7);
    const g = put(s, 0, T.big.id, 'graveyard');
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: g, alt: 0 }));
    expect(zone(r, g)).toBe('battle');
  });

  it('ブレイクするシールドは守る側が選ぶ', () => {
    const s = newGame();
    const a = put(s, 0, T.two.id, 'battle');
    put(s, 1, C.keeper.id, 'battle');
    put(s, 1, T.two.id, 'shield');
    put(s, 1, T.two.id, 'shield');
    let r = act(s, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'player' } });
    for (let i = 0; i < 5 && r.pending?.kind !== 'selectCards'; i++) r = act(r, { type: 'RESPOND', player: (r.pending as P).player, selected: [], accept: false });
    expect((r.pending as P).player).toBe(1);
  });

  it('相手の呪文で手札に戻るかわりにとどまる（相手のターン中）', () => {
    const s = newGame();
    const k = put(s, 1, C.kill.id, 'battle');
    const r = play(s, T.bounce.id).s;
    expect(zone(r, k)).toBe('battle');
  });

  it('相手の効果では山札からカードが離れない', () => {
    const s = newGame();
    put(s, 1, C.doragu.id, 'battle');
    const ctx = new Ctx(s, reg);
    const top = ctx.topOfDeck(1)!;
    (ctx as unknown as { acting: PlayerId }).acting = 0;
    ctx.moveCard(top, 'graveyard');
    ctx.draw(1, 1);
    expect(zone(s, top)).toBe('deck');
    (ctx as unknown as { acting: PlayerId }).acting = 1;
    ctx.draw(1, 1);
    expect(zone(s, top)).toBe('hand');
  });

  it('夢幻の無：ターンをとばすと、何も置かれない', () => {
    const s = newGame();
    const foe = put(s, 1, T.two.id, 'battle');
    let r = play(s, C.mugen.id).s;
    expect([zone(r, foe), r.players[1].skipTurns]).toEqual(['battle', 1]);
    r = settle(act(r, { type: 'END_TURN', player: 0 }));
    expect(r.activePlayer).toBe(0);
  });

  it('夢幻の無：とばさなければ、手札とクリーチャーを置く', () => {
    const s = newGame();
    const foe = put(s, 1, T.two.id, 'battle');
    const h = put(s, 1, T.big.id, 'hand');
    const mine = put(s, 0, T.water.id, 'graveyard');
    const r = play(s, C.mugen.id, (p) => (p.kind === 'confirm' ? false : undefined)).s;
    expect([zone(r, foe), zone(r, h), zone(r, mine)]).toEqual(['deck', 'deck', 'battle']);
    expect(power(r, reg, mine)).toBe(1000);
  });
});
