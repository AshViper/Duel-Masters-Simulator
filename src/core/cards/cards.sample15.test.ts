import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { cannotLose, choosePayment, defaultEvolveSources, effectiveCost, isUntargetable, keywords, matchFilter, power, validEvolveSources } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import { parseAbilityText } from './textParser';
import type { ZoneName } from './types';

// 例文15：G城（表向きでシールド化される城）・シールド・フォース・名前を選んで能力を無視するなど、手動だった16文を自動処理にした分

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type O = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
const mk = (id: string, name: string, abilities: string[], o: O = {}) =>
  convertOfficialCard({ id, detailUrl: '', faces: [{ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities }] } as never);
const REM = '（G城は実行したら、表向きでシールド化される。このカードが表向きで自分のシールドゾーンを離れる時、かわりに墓地に置く）';
const castle = (id: string, name: string, abilities: string[], civ = '自然') => mk(id, name, [REM, ...abilities], { type: 'G城', power: '', race: '', civ, cost: '1' });
const spell = (id: string, text: string) => mk(id, id, [text], { type: '呪文', power: '', race: '' });

const C = {
  hustle: castle('s15-1', 'はっする', ['このG城が表向きで自分のシールドゾーンに置かれた時、自分の山札の上から１枚をタップしてマナゾーンに置く。', '相手のクリーチャーが召喚以外の方法で出る時、かわりにマナゾーンに置く。']),
  saint: castle('s15-2', 'せいんと', ['相手のクリーチャーがシールドを１つ以上ブレイクする時、かわりにこのシールドをブレイクさせてもよい。'], '光'),
  garden: castle('s15-3', 'ていえん', ['各ターンに１度、自分のクリーチャーの召喚コストを１少なくしてもよい。ただしコストは０以下にならない。', '自分のターンの終わりに、自分のクリーチャーの数が相手のより多ければ、自分はカードを１枚引いてもよい。']),
  putIn: spell('s15-4', 'クリーチャーを１体、自分の手札から出す。'),
  wb: mk('s15-5', 'だぶる', ['W・ブレイカー'], { power: '6000' }),
  emo: mk('s15-6', '神聖龍 エモーショナル・ハードコア', ['このクリーチャーがバトルゾーンに出た時、《神聖龍 エモーショナル・ハードコア》以外のクリーチャーの名前を１つ選ぶ。', '選んだ名前を持つクリーチャーの能力をすべて無視する。', '相手がクリーチャーを選ぶ時、バトルゾーンに自分の他のオラクルがあれば、このクリーチャーは選ばれない。（ただし、このクリーチャーを攻撃またはブロックしてもよい）'], { race: 'オラクル・ドラゴン' }),
  blk: mk('s15-7', 'ぶろっかー', ['ブロッカー']),
  oracle: mk('s15-8', 'おらくる', [], { race: 'オラクル' }),
  gyaku: mk('s15-9', 'ぎゃく', ['極限ファイナル革命：このクリーチャーが出た時、このゲーム中に自分が他の「ファイナル革命」を使っていなければ、次の自分のターンのはじめまで、自分はゲームに負けず、相手のカードの効果によって、自分のクリーチャーは離れない。']),
  kill: spell('s15-10', '相手のクリーチャーを１体選び、破壊する。'),
  gyai: mk('s15-11', 'ぎゃい', ['自分の生徒会組カードを実行する時、自分のマナゾーンにあるカードをすべての文明を持つかのようにタップしてもよい。']),
  council: mk('s15-12', 'せいとかい', [], { civ: '光', race: '生徒会組', cost: '2' }),
  zaze: mk('s15-13', 'ざぜ', [
    'このクリーチャーはタップして出て、自分のターンのはじめにアンタップしない。',
    '自分のシールドゾーンにカードが置かれた時、このクリーチャーをアンタップし、その後、次のうちいずれか１つを選ぶ。\n▶カードを１枚引く。\n▶相手のクリーチャーを１体選び、タップする。次の相手のターンのはじめに、そのクリーチャーはアンタップしない。\n▶次の自分のターンのはじめまで、このクリーチャーは離れない。',
  ]),
  galaxy: mk('s15-14', 'ぎゃらくしー', [
    'シールド・フォース（このクリーチャーを出す時、自分のシールドを１つ選んでもよい。そのシールドがシールドゾーンにある間、このクリーチャーに次のl能力を与える）',
    'l 自分のクリーチャーは離れない。',
    'このクリーチャーが攻撃またはブロックした時、カードを１枚引いてもよい。その後、自分のシールドを１つ手札に加えてもよい。その「S・トリガー」は使えない。その後、自分の手札を１枚、表向きまたは裏向きでシールド化してもよい。',
  ]),
  shieldAdd: spell('s15-15', '自分の山札の上から１枚目をシールド化する。'),
  gemmu: mk('s15-19', 'ゲンム', ['コスト５以下の、クリーチャーの能力と呪文の効果を無視する。'], { cost: '11' }),
  gemmu2: mk('s15-20', 'ゲンム２', ['コスト５以下のクリーチャーの能力とコスト５以下の呪文の効果を無視する。'], { cost: '11' }),
  // 2026-12-01 の依頼（ボルシャック・ボルバルザーク、決闘の物語、コッピ、ボルシャック・ドラゴン、インフィニティ・ドラゴン、バロXGXディアス）
  bolbal: mk('s15-21', 'ぼるばる', ['このクリーチャーが出た時、自分の手札を好きな数捨ててもよい。こうして捨てた、名前に《ボルシャック》とあるカード1枚につき、相手のパワー6000以下のクリーチャーを1体選び、破壊してもよい。', 'このクリーチャーが破壊される時、かわりに名前に《ボルシャック》とあるカードを３枚、自分のマナゾーンから墓地に置いてもよい。'], { cost: '1' }),
  bolsha: mk('s15-22', 'ボルシャック・テスト', [], { civ: '火', race: 'アーマード・ドラゴン' }),
  duel: mk('s15-23', 'けっとう', ['このクリーチャーの召喚コストを、バトルゾーンにある自分のドラゴン・クリーチャー１体につき３、マナゾーンにある自分のドラゴン・クリーチャー１体につき１、少なくする。ただし、コストは１以下にはならない。', '自分のシールドゾーンから手札に加えるドラゴンすべてに「S・トリガー」を与える。'], { cost: '11' }),
  bdragon: mk('s15-24', 'ぼるどら', ['攻撃中、このクリーチャーのパワーを、自分の墓地にある火のカード１枚につき+1000する。'], { civ: '火', power: '6000' }),
  infinity: mk('s15-25', 'いんふぃにてぃ', ['自分のドラゴンがバトルゾーンを離れる時、自分の山札の１枚目を墓地に置く。そのカードがドラゴンまたはファイアー・バードであれば、自分のドラゴンはバトルゾーンを離れずにとどまる。']),
  barox: mk('s15-26', 'ばろ', ['超無限進化：コストの合計が20以上になるように、進化ではない、コマンドまたはドラゴンいずれかのクリーチャー１体以上の上に置く。'], { type: '進化クリーチャー', cost: '1' }),
  baroxFull: mk('s15-30', 'ばろ全文', ['自分のコマンドまたはドラゴンが出た時、このクリーチャーを自分の手札から出してもよい。', '超無限進化：コストの合計が20以上になるように、進化ではない、コマンドまたはドラゴンいずれかのクリーチャー１体以上の上に置く。'], { type: '進化クリーチャー', cost: '1' }),
  big: mk('s15-27', 'おおがた', [], { race: 'ドラゴン', cost: '12' }),
  killOwn: spell('s15-29', '自分のクリーチャーを１体選び、破壊する。'),
  koppi: mk('s15-28', 'こっぴ', ['各ターンに１度、自分のアーマード・カードを実行するコストを１少なくしてもよい。ただしコストは０以下にならない。']),
  lock: mk('s15-18', 'ろっく', ['相手は呪文を唱えられない。']),
  light: mk('s15-17', 'ひかり', [], { civ: '光', cost: '2' }),
  dark: mk('s15-16', 'やみ', [], { civ: '闇' }),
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
type Pick = (c: string[]) => string[] | undefined;
function settle(s: GameState, accept = true, pick?: Pick): GameState {
  for (let i = 0; i < 30 && s.pending; i++) {
    const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; min?: number };
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: pick?.(p.candidates ?? []) ?? (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, 1)) });
    else if (p.kind === 'block') s = act(s, { type: 'RESPOND', player: p.player, selected: [] });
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
/** 闇のマナを n 枚置いて（コストが合うように光・自然も置く）、手札のカードを使う */
function play(s: GameState, cardId: string, mana = 1, pick?: Pick, accept = true, player: PlayerId = 0): GameState {
  for (let i = 0; i < mana; i++) put(s, player, C.dark.id, 'mana');
  const iid = put(s, player, cardId, 'hand');
  return settle(act(s, { type: 'PLAY_CARD', player, iid }), accept, pick);
}
const find = (s: GameState, p: PlayerId, zone: ZoneName, cardId: string) => s.players[p].zones[zone].find((x) => s.cards[x].cardId === cardId)!;

describe('例文15', () => {
  it('G城：実行すると表向きでシールド化され、置かれた時の能力が誘発する（ハッスル・キャッスル）', () => {
    let s = newGame();
    const mana = s.players[0].zones.mana.length;
    put(s, 0, C.hustle.id, 'mana'); // 自然のマナ
    s = play(s, C.hustle.id, 0);
    const iid = find(s, 0, 'shield', C.hustle.id);
    expect(s.cards[iid].faceUp).toBe(true);
    expect(s.players[0].zones.mana.length).toBe(mana + 2);
    expect(s.cards[s.players[0].zones.mana.at(-1)!].tapped).toBe(true);
  });
  it('G城は呪文として数えない：「呪文を唱えられない」でも使え、唱えた呪文の数に入らない', () => {
    let s = newGame();
    put(s, 1, C.lock.id, 'battle');
    put(s, 0, C.hustle.id, 'mana');
    s = play(s, C.hustle.id, 0);
    expect(s.cards[find(s, 0, 'shield', C.hustle.id)].faceUp).toBe(true);
    expect(s.players[0].spellsThisTurn ?? 0).toBe(0);
  });
  it('G城：相手のクリーチャーが召喚以外の方法で出る時、かわりにマナゾーンに置く。城がシールドゾーンを離れる時は墓地へ', () => {
    let s = newGame();
    const c = put(s, 1, C.hustle.id, 'shield');
    s.cards[c].faceUp = true;
    const w = put(s, 0, C.wb.id, 'hand');
    s = play(s, C.putIn.id, 1, () => [w]);
    expect(s.cards[w].zone).toBe('mana');
    new Ctx(s, reg).moveCard(c, 'hand');
    expect(s.cards[c].zone).toBe('graveyard');
  });
  it('G城：相手のクリーチャーがシールドをブレイクする時、かわりにこの城だけをブレイクさせる（セイント・キャッスル）', () => {
    let s = newGame();
    const c = put(s, 1, C.saint.id, 'shield');
    s.cards[c].faceUp = true;
    const a = put(s, 0, C.wb.id, 'battle');
    const hand = s.players[1].zones.hand.length;
    const shields = s.players[1].zones.shield.length;
    s = settle(act(s, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'player' } }));
    expect(s.cards[c].zone).toBe('graveyard');
    expect(s.players[1].zones.shield.length).toBe(shields - 1);
    expect(s.players[1].zones.hand.length).toBe(hand);
  });
  it('G城：召喚コストを1少なくする・ターンの終わりにクリーチャーが多ければ引く（グリーン・グランドクロス）', () => {
    let s = newGame();
    const c = put(s, 0, C.garden.id, 'shield');
    s.cards[c].faceUp = true;
    put(s, 0, C.wb.id, 'battle');
    put(s, 0, C.light.id, 'mana');
    // コスト2のクリーチャーをマナ1枚で召喚できる
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: put(s, 0, C.light.id, 'hand') }));
    expect(s.players[0].zones.battle.length).toBe(2);
    const hand = s.players[0].zones.hand.length;
    s = settle(act(s, { type: 'END_TURN', player: 0 }));
    expect(s.players[0].zones.hand.length).toBe(hand + 1);
  });
  it('名前を選び、その名前のクリーチャーの能力を無視する。他のオラクルがいれば選ばれない（エモーショナル・ハードコア）', () => {
    let s = newGame();
    const b = put(s, 1, C.blk.id, 'battle');
    put(s, 0, C.oracle.id, 'battle');
    s = play(s, C.emo.id);
    const emo = find(s, 0, 'battle', C.emo.id);
    expect(s.cards[emo].chosenName).toBe('ぶろっかー');
    expect(keywords(s, reg, b).blocker).toBeFalsy();
    expect(isUntargetable(s, reg, emo)).toBe(true);
  });
  it('コスト5以下のクリーチャーの能力と呪文の効果を無視する（ゲンムエンペラー）', () => {
    for (const g of [C.gemmu, C.gemmu2]) {
      let s = newGame();
      const b = put(s, 1, C.blk.id, 'battle');
      expect(keywords(s, reg, b).blocker).toBe(true);
      put(s, 1, g.id, 'battle');
      expect(keywords(s, reg, b).blocker).toBeFalsy();
      const sh = s.players[0].zones.shield.length;
      s = play(s, C.shieldAdd.id);
      expect(s.players[0].zones.shield.length).toBe(sh);
    }
  });
  it('2026-12-01 の依頼の文がすべて自動で読める', () => {
    for (const c of [C.bolbal, C.duel, C.bdragon, C.infinity, C.barox, C.koppi]) expect(JSON.stringify(c)).not.toContain('"manual"');
    expect(C.barox.evolveSpec).toMatchObject({ atLeast: true, minCostTotal: 20, filter: { nonEvolution: true } });
    expect(C.koppi.statics).toEqual([{ type: 'costMod', amount: -1, appliesTo: { owner: 'self', filter: { race: 'アーマード' } }, oncePerTurn: true }]);
  });
  it('召喚コストを、バトルゾーンのドラゴン1体につき3、マナゾーンのドラゴン1体につき1少なくする（決闘の物語）', () => {
    const s = newGame();
    const iid = put(s, 0, C.duel.id, 'hand');
    expect(effectiveCost(s, reg, 0, iid)).toBe(11);
    put(s, 0, C.bolsha.id, 'battle');
    put(s, 0, C.bolsha.id, 'mana');
    put(s, 0, C.bolsha.id, 'mana');
    expect(effectiveCost(s, reg, 0, iid)).toBe(6);
    for (let i = 0; i < 3; i++) put(s, 0, C.bolsha.id, 'battle');
    expect(effectiveCost(s, reg, 0, iid)).toBe(2);
  });
  it('攻撃中、墓地の火のカード1枚につき+1000（ボルシャック・ドラゴン）', () => {
    const s = newGame();
    const b = put(s, 0, C.bdragon.id, 'battle');
    put(s, 0, C.bolsha.id, 'graveyard');
    put(s, 0, C.bolsha.id, 'graveyard');
    expect(power(s, reg, b)).toBe(6000);
    s.combat = { attacker: b, target: { kind: 'player' } } as unknown as GameState['combat'];
    expect(power(s, reg, b)).toBe(8000);
  });
  it('シールドから手札に加えるドラゴンに「S・トリガー」を与える', () => {
    let s = newGame();
    put(s, 1, C.duel.id, 'battle');
    const sh = put(s, 1, C.bolsha.id, 'shield');
    const atk = put(s, 0, C.dark.id, 'battle');
    s = act(s, { type: 'ATTACK', player: 0, attacker: atk, target: { kind: 'player' } });
    const prompts: string[] = [];
    for (let i = 0; i < 10 && s.pending; i++) {
      const p = s.pending as { kind: string; player: PlayerId; prompt?: string; source?: string };
      if (p.prompt?.includes('S・トリガー')) prompts.push(`${p.source}`);
      s = p.kind === 'selectCards' ? act(s, { type: 'RESPOND', player: p.player, selected: [sh] }) : p.kind === 'block' ? act(s, { type: 'RESPOND', player: p.player, selected: [] }) : act(s, { type: 'RESPOND', player: p.player, accept: false });
    }
    expect(prompts).toContain(sh);
  });
  it('こうして捨てた《ボルシャック》1枚につき破壊・破壊のかわりにマナの《ボルシャック》3枚を墓地へ（ボルバルザーク）', () => {
    let s = newGame();
    const e1 = put(s, 1, C.wb.id, 'battle');
    const e2 = put(s, 1, C.wb.id, 'battle');
    const e3 = put(s, 1, C.wb.id, 'battle');
    put(s, 0, C.bolsha.id, 'hand');
    put(s, 0, C.bolsha.id, 'hand');
    put(s, 0, C.dark.id, 'hand');
    s = play(s, C.bolbal.id, 1, (c) => {
      const hand = c.filter((x) => s.cards[x].zone === 'hand' && s.cards[x].cardId === C.bolsha.id);
      return hand.length ? hand : c.filter((x) => s.cards[x].owner === 1).slice(0, 2);
    });
    const alive = [e1, e2, e3].filter((x) => s.cards[x].zone === 'battle').length;
    expect(alive).toBe(1);
    // 破壊される時のかわり
    const me = find(s, 0, 'battle', C.bolbal.id);
    for (let i = 0; i < 3; i++) put(s, 0, C.bolsha.id, 'mana');
    s = play(s, C.killOwn.id, 1, (c) => c.filter((x) => x === me));
    expect(s.cards[me]?.zone).toBe('battle');
    expect(s.players[0].zones.mana.filter((x) => s.cards[x].cardId === C.bolsha.id).length).toBe(0);
  });
  it('自分のドラゴンが離れる時、山札の1枚目がドラゴンならとどまる（インフィニティ・ドラゴン）', () => {
    let s = newGame();
    put(s, 0, C.infinity.id, 'battle');
    const d = put(s, 0, C.bolsha.id, 'battle');
    const top = put(s, 0, C.bolsha.id, 'deck');
    s.players[0].zones.deck = [...s.players[0].zones.deck.filter((x) => x !== top), top];
    s = play(s, C.killOwn.id, 1, (c) => c.filter((x) => x === d));
    expect(s.cards[top].zone).toBe('graveyard');
    expect(s.cards[d].zone).toBe('battle');
  });
  it('種族名はどんな表記でも読めて、エンジンで種族として合う（漢字・英字・「・」入り・複合種族）', () => {
    const races = ['ドラゴン', 'アーマード・ドラゴン', 'ファイアー・バード', 'マフィ・ギャング', '鬼レクスターズ', '侵略者', 'ゲーム・コマンド', 'マスター・ドラゴンZ', 'Wonder', 'ハムカツ団', 'アウトレイジMAX'];
    const texts = (r: string) => [`自分の${r}すべてに「スピードアタッカー」を与える。`, `自分の${r}1体につき、このクリーチャーのパワーを+1000する。`, `このクリーチャーが出た時、相手の${r}を1体選び、破壊する。`, `自分の${r}または${r}が攻撃する時、カードを1枚引く。`, `このクリーチャーが出た時、自分の墓地から${r}を1枚手札に戻す。`];
    for (const r of races) for (const t of texts(r)) {
      const p = parseAbilityText(t, 'creature');
      expect(p.manualLines, t).toEqual([]);
      expect(JSON.stringify(p), t).toContain(r);
    }
    // 「ドラゴン」は「アーマード・ドラゴン」にも合う（種族名を含む種族）
    const s = newGame();
    const b = put(s, 0, C.bolsha.id, 'battle');
    expect(matchFilter(s, reg, b, { race: 'ドラゴン' })).toBe(true);
    expect(matchFilter(s, reg, b, { races: ['ジョーカーズ', 'アーマード'] })).toBe(true);
    expect(matchFilter(s, reg, b, { race: 'ジョーカーズ' })).toBe(false);
  });
  it('超無限進化：進化元のコストの合計が20以上でなければならない', () => {
    const s = newGame();
    const a = put(s, 0, C.big.id, 'battle');
    const b = put(s, 0, C.big.id, 'battle');
    const iid = put(s, 0, C.barox.id, 'hand');
    expect(validEvolveSources(s, reg, 0, iid, [a])).toBe(false);
    expect(validEvolveSources(s, reg, 0, iid, [a, b])).toBe(true);
    expect(defaultEvolveSources(s, reg, 0, iid)?.length).toBe(2);
  });
  it('超無限進化：ドラゴンが出た時に手札から、コスト合計20以上の進化元に重ねて出せる（バロXGXディアス）', () => {
    let s = newGame();
    const a = put(s, 0, C.big.id, 'battle');
    const x = put(s, 0, C.baroxFull.id, 'hand');
    s = play(s, C.big.id, 12, (c) => c);
    expect(s.cards[x].zone).toBe('battle');
    expect(s.cards[x].under).toContain(a);
    expect(s.cards[x].under.length).toBe(2);
    // 進化元が足りなければ出せず、手札に残る
    let s2 = newGame();
    const y = put(s2, 0, C.baroxFull.id, 'hand');
    s2 = play(s2, C.big.id, 12, (c) => c);
    expect(s2.cards[y].zone).toBe('hand');
    // コストの合計が足りない選び方（1体だけ）をしても止まらず、自動で足りるように選ぶ
    let s3 = newGame();
    const a3 = put(s3, 0, C.big.id, 'battle');
    const z = put(s3, 0, C.baroxFull.id, 'hand');
    s3 = play(s3, C.big.id, 12, (c) => c.slice(0, 1));
    expect(s3.cards[z].zone).toBe('battle');
    expect(s3.cards[z].under).toContain(a3);
    expect(s3.cards[z].under.length).toBe(2);
  });
  it('極限ファイナル革命：次の自分のターンのはじめまで、相手のカードの効果で自分のクリーチャーは離れず、負けない（ドギラゴン逆）', () => {
    let s = newGame();
    s = play(s, C.gyaku.id);
    const g = find(s, 0, 'battle', C.gyaku.id);
    s.activePlayer = 1;
    s = play(s, C.kill.id, 1, undefined, true, 1);
    expect(s.cards[g].zone).toBe('battle');
    expect(cannotLose(s, reg, 0, false)).toBeTruthy();
  });
  it('生徒会組カードを支払う時だけ、マナはすべての文明を持つ（地封院ギャイ）', () => {
    const s = newGame();
    put(s, 0, C.gyai.id, 'battle');
    for (let i = 0; i < 2; i++) put(s, 0, C.dark.id, 'mana');
    const c = put(s, 0, C.council.id, 'hand');
    const w = put(s, 0, C.light.id, 'hand');
    expect(choosePayment(s, reg, 0, c)).not.toBeNull();
    expect(choosePayment(s, reg, 0, w)).toBeNull();
  });
  it('タップして出て、シールドが置かれた時にアンタップして1つ選ぶ（ザゼ・ゼーン）', () => {
    let s = newGame();
    s = play(s, C.zaze.id);
    const z = find(s, 0, 'battle', C.zaze.id);
    expect(s.cards[z].tapped).toBe(true);
    const hand = s.players[0].zones.hand.length;
    s = play(s, C.shieldAdd.id);
    expect(s.cards[z].tapped).toBe(false);
    expect(s.players[0].zones.hand.length).toBe(hand + 1);
  });
  it('シールド・フォース：選んだシールドがある間、自分のクリーチャーは離れない（インビンシブル・ギャラクシー）', () => {
    let s = newGame();
    s = play(s, C.galaxy.id);
    const g = find(s, 0, 'battle', C.galaxy.id);
    expect(s.cards[g].shieldForce).toBeTruthy();
    const other = put(s, 0, C.wb.id, 'battle');
    expect(keywords(s, reg, other).cannotLeave).toBe(true);
  });
});
