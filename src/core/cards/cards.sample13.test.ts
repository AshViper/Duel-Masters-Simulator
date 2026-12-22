// 例文13：手動だった11文を自動処理にした分の読み取りと動作
// アタック・チャンス-種族（邪龍秘伝ドラゴン・ボーン）・「このクリーチャーにカードがN枚以上含まれていたら」とメテオバーン（邪眼王B・ロマノフ）・
// 含まれるカード1枚につきタップして次の自分のターンのはじめまでアンタップしない（吟弾の妖精）・含まれるカードの枚数まで山札の上からマナへ（ゴルギーオージャー）・
// オーラか進化ではないクリーチャーを墓地から出す（シュレー・ディンガー）・下にあったカードを他のクリーチャーの下か表向きの1つのシールドへ（カンツォーネ）・
// 攻撃された時に山札の上を見て手札の枚数以下のコストなら使う（西方より来る激流の竜騎公）・各文明があれば[cc02]で召喚（アカネ&アサギ&コハク）・
// 相手のクリーチャーは出たターン攻撃できない（アオフェシー）・墓地進化V（ダーク・オブ・ザ・ルナー）
import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { canAttackWith, canPlay, canPlayAlt, keywords } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type O = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
const mk = (id: string, name: string, abilities: string[], o: O = {}) =>
  convertOfficialCard({ id, detailUrl: '', faces: [{ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities }] } as never);

const NEO_LWN = 'NEO進化：光、水、または自然のクリーチャー１体の上に置いてもよい。（カードが下にあれば、これをNEO進化クリーチャーとして扱う）';
const BONE_AC = 'アタック・チャンス-ドラゴン・ゾンビ(自分のドラゴン・ゾンビが攻撃する時、この呪文をコストを支払わずに唱えてもよい)';
const ROMA_ETB = 'このクリーチャーが出た時、このクリーチャーにカードが４枚以上含まれていたら、相手のクリーチャーを１体破壊する。';
const ROMA_MB = 'メテオバーン：このクリーチャーが攻撃する時、このクリーチャーの下にあるカードを好きな数、墓地に置いてもよい。こうして墓地に置いたカード１枚につき、相手の手札から１枚見ないで選ぶ。相手はそれを見せて、山札の下に置く。';
const GINDAN = 'このクリーチャーが出た時、このクリーチャーに含まれるカード１枚につき、相手のクリーチャーを１体選び、タップする。次の自分のターンのはじめまで、それらはアンタップしない。';
const GORGI = 'このクリーチャーが出た時、このクリーチャーに含まれるカードの枚数まで、自分の山札の上からマナゾーンに置く。その後、カードを３枚まで自分のマナゾーンから手札に戻す。';
const SCHRO = 'このクリーチャーが破壊された時、コスト５以下のオーラを１枚またはコスト５以下の進化ではないクリーチャーを１体、自分の墓地からバトルゾーンに出してもよい。';
const CANZO = 'このクリーチャーが破壊された時、下にあったカードをすべて墓地から、自分のNEOクリーチャーまたは進化クリーチャー１体の下に置くか、表向きの１つのシールドとしてシールド化する。';
const SEIHO = '各ターンに一度、クリーチャーが自分を攻撃する時、自分の山札の上から１枚を見てもよい。それが自分の手札の枚数以下のコストを持つカードなら、コストを支払わずに実行してもよい。実行しないなら、自分の手札に加える。';
const AKANE = '自分のマナゾーンに光、水、自然の各文明があれば、このクリーチャーを[cc02]支払って召喚してもよい。';
const AOFE = '相手のクリーチャーは、出たターン、攻撃できない。';
const LUNAR = '墓地進化V：闇のクリーチャーを２体墓地から選び、このクリーチャーをその上に重ねつつ出す。';

const C = {
  bone: mk('s13-1', 'どらごんぼーん', [BONE_AC, '進化ではないドラゴン・ゾンビを１体、自分の墓地からバトルゾーンに出す。'], { type: '呪文', power: '', race: '', cost: '7' }),
  roma: mk('s13-2', 'ろまのふ', ['超無限墓地進化：闇のクリーチャーを１体以上自分の墓地から選び、このクリーチャーをその上に重ねつつ出す。', 'W・ブレイカー', ROMA_ETB, ROMA_MB], {
    type: '進化クリーチャー',
    cost: '5',
    power: '8000',
    race: 'ダークロード/ドラゴン・ゾンビ/ナイト',
  }),
  gindan: mk('s13-3', 'ぎんだん', ['S・トリガー（このカードをシールドゾーンから手札に加える時、コストを支払わずにすぐ実行してもよい）', NEO_LWN, GINDAN], { type: 'NEOクリーチャー', civ: '光', cost: '3', power: '3500' }),
  gorgi: mk('s13-4', 'ごるぎー', [
    'このクリーチャーの召喚コストを、進化元に含まれるカード１枚につき２少なくする。ただしコストは２以下にはならない。',
    'G-NEO進化：光、水、または自然のクリーチャー１体の上に置いてもよい。',
    'ブロッカー',
    'マッハファイター',
    'T・ブレイカー',
    GORGI,
    'このクリーチャーが攻撃する時、このクリーチャーに含まれるカードが10枚以上あれば、自分はゲームに勝つ。',
  ], { type: 'G-NEOクリーチャー', civ: '光/水/自然', cost: '9', power: '14500' }),
  schro: mk('s13-5', 'しゅれー', ['W・ブレイカー（このクリーチャーはシールドを２つブレイクする）', SCHRO], { cost: '6', power: '6000', race: 'マフィ・ギャング' }),
  canzo: mk('s13-6', 'かんつぉーね', [
    'NEO進化：光、水、または自然のクリーチャー１体の上に置いてもよい。',
    '超魂レイド（このクリーチャーが出た時、山札の上から３枚を表向きにする。その中からこのクリーチャーの進化元になれるカードを１枚、この下に置いてもよい。残りを好きな順序で山札の下に置く）',
    'ブロッカー',
    'このクリーチャーが出た時、相手のエレメントを1つ選び、シールド化してもよい。',
    CANZO,
  ], { type: 'NEOクリーチャー', civ: '光', cost: '4', power: '5500' }),
  seiho: mk('s13-7', 'せいほう', [
    'NEO進化：光、水、または闇のクリーチャー１体の上に置いてもよい。',
    'NEO進化クリーチャーとして召喚するなら、このクリーチャーの召喚コストを３少なくする。',
    'W・ブレイカー',
    'このクリーチャーが出た時、カードを３枚引き、自分の手札を１枚、山札の上に置く。',
    SEIHO,
  ], { type: 'NEOクリーチャー', civ: '水', cost: '6', power: '6000' }),
  akane: mk('s13-8', 'あかね', [AKANE, NEO_LWN, 'このクリーチャーが出た時、自分の山札の上から２枚を見る。その中から１枚を手札に加えるかマナゾーンに置き、残りの１枚を山札の下に置く。'], {
    type: 'NEOクリーチャー',
    civ: '光/水/自然',
    cost: '3',
    power: '3000',
  }),
  aofe: mk('s13-9', 'あおふぇしー', [
    '革命チェンジ：コスト３以上のジャイアントまたはコスト３以上のマジック（自分のコスト３以上のジャイアントまたはコスト３以上のマジックが攻撃する時、そのクリーチャーと手札にあるこのクリーチャーを入れ替えてもよい）',
    'W・ブレイカー',
    'このクリーチャーが「革命チェンジ」によって出た時、カードを２枚引く。',
    AOFE,
  ], { civ: '水', cost: '4', power: '6000' }),
  lunar: mk('s13-10', 'るなー', [LUNAR, 'W・ブレイカー', 'このクリーチャーが出た時、自分の山札の上から６枚を墓地に置く。'], { type: '進化クリーチャー', cost: '6', power: '11000', race: 'ドラゴン・ゾンビ' }),
  // 試験用のカード
  zombie: mk('s13-11', 'ぞんび', [], { cost: '3', power: '3000', race: 'ドラゴン・ゾンビ' }),
  zombie2: mk('s13-12', 'ぞんび2', [], { cost: '4', power: '4000', race: 'ドラゴン・ゾンビ' }),
  small: mk('s13-13', 'こもの', [], { civ: '火', cost: '2', power: '2000' }),
  big: mk('s13-14', 'おおもの', [], { civ: '火', cost: '6', power: '6000' }),
  aura: mk('s13-15', 'おーら', [], { type: 'オーラ', cost: '3', power: '+2000' }),
  evo: mk('s13-16', 'しんか', ['進化：自分の闇のクリーチャー１体の上に置く。'], { type: '進化クリーチャー', cost: '3', power: '5000' }),
  neo: mk('s13-17', 'ねお', [NEO_LWN], { type: 'NEOクリーチャー', civ: '光', cost: '3', power: '3000' }),
  light: mk('s13-18', 'ひかり', [], { civ: '光', cost: '2' }),
  water: mk('s13-19', 'みず', [], { civ: '水', cost: '2' }),
  nature: mk('s13-20', 'しぜん', [], { civ: '自然', cost: '2' }),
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
/** host の下にカードを置く（進化元と同じ持ち方） */
function under(s: GameState, host: string, cardId: string): string {
  const iid = `t${s.nextIid++}`;
  s.cards[iid] = { iid, cardId, owner: s.cards[host].owner, zone: 'battle', tapped: false, enteredTurn: 0, powerModTurn: 0, under: [], faceUp: true };
  s.cards[host].under.push(iid);
  return iid;
}
/** 山札の上に積む（最後に渡したカードが一番上） */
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
type Pick = (c: string[], prompt: string) => string[] | undefined;
/** 確認はすべて accept、選択は先頭から（pick で変えられる）、モードは mode 番。stop を満たしたらそこで止める */
function settle(s: GameState, accept = true, pick?: Pick, stop?: (s: GameState) => boolean, mode = '0'): GameState {
  for (let i = 0; i < 30 && s.pending && !stop?.(s); i++) {
    const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; options?: string[]; max?: number; min?: number; prompt?: string };
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: pick?.(p.candidates ?? [], p.prompt ?? '') ?? (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: [mode] });
    else if (p.kind === 'block') s = act(s, { type: 'RESPOND', player: p.player, selected: [] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept });
  }
  return s;
}
function runTask(s: GameState, task: GameState['queue'][number]): GameState {
  s.queue.push(task);
  new Ctx(s, reg).run();
  return s;
}
const newGame = () => createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
const zone = (s: GameState, iid: string) => s.cards[iid].zone;

describe('例文13の読み取り', () => {
  it('10枚とも自動の効果になる', () => {
    for (const c of [C.bone, C.roma, C.gindan, C.gorgi, C.schro, C.canzo, C.seiho, C.akane, C.aofe, C.lunar]) expect([c.id, c.support]).toEqual([c.id, 'full']);
  });
  it('アタック・チャンス-種族：その種族のクリーチャーが攻撃する時、手札から唱える', () => {
    expect(C.bone.handTriggers).toEqual([{ when: 'ownAttack', filter: { race: 'ドラゴン・ゾンビ', cardType: 'creature' } }]);
  });
  it('「このクリーチャーにカードが4枚以上含まれていたら」は、下のカード3枚以上', () => {
    expect(C.roma.abilities?.find((a) => a.when === 'onSummon')).toEqual({ when: 'onSummon', effects: [{ type: 'destroy', target: { owner: 'opponent', zone: 'battle', count: 1 } }], condition: { type: 'underCount', min: 3 } });
  });
  it('メテオバーン：下のカードを好きな数墓地に置き、その数だけ相手の手札を見ないで選んで山札の下へ', () => {
    expect(C.roma.abilities?.find((a) => a.when === 'onAttack')?.effects).toEqual([
      { type: 'optional', effects: [{ type: 'discardUnder', count: 1, upTo: true }] },
      { type: 'discardRandom', count: 1, perChosen: true, to: 'deckBottom' },
    ]);
  });
  it('含まれるカード1枚につきタップし、それらは次の自分のターンのはじめまでアンタップしない', () => {
    expect(C.gindan.abilities?.[0].effects).toEqual([
      { type: 'repeat', per: { who: 'self', zone: 'under', includeSource: true }, unit: 1, effects: [{ type: 'tap', target: { owner: 'opponent', zone: 'battle', count: 1 } }] },
      { type: 'grantKeyword', target: { owner: 'any', zone: 'battle', count: 'all', ref: 'chosen' }, keywords: { noUntap: true }, untilNextTurn: true },
    ]);
  });
  it('含まれるカードの枚数まで山札の上からマナへ、その後マナから3枚まで手札へ', () => {
    expect(C.gorgi.abilities?.find((a) => a.when === 'onSummon')?.effects).toEqual([
      { type: 'deckTopTo', count: 0, to: 'mana', countUnder: true, upTo: true },
      { type: 'move', target: { owner: 'self', zone: 'mana', count: 3, upTo: true }, to: 'hand' },
    ]);
  });
  it('コスト5以下のオーラか、コスト5以下の進化ではないクリーチャーを墓地から出す', () => {
    expect(C.schro.abilities?.[0]).toEqual({
      when: 'onDestroyed',
      optional: true,
      effects: [{ type: 'move', target: { owner: 'self', zone: 'graveyard', count: 1, filter: { anyOf: [{ typeLabelIncludes: 'オーラ', maxCost: 5 }, { cardType: 'creature', nonEvolution: true, maxCost: 5 }] } }, to: 'battle' }],
    });
  });
  it('下にあったカードを、NEOクリーチャーか進化クリーチャーの下か、表向きの1つのシールドへ', () => {
    expect(C.canzo.abilities?.find((a) => a.when === 'onDestroyed')?.effects).toEqual([
      { type: 'underOrShieldPile', target: { owner: 'self', zone: 'graveyard', count: 'all', filter: { wasUnderSource: true } }, host: { anyOf: [{ typeLabelIncludes: 'NEO' }, { cardType: 'evolution' }] } },
    ]);
  });
  it('攻撃された時、1ターンに1度、山札の上を見て使うか手札に加える', () => {
    expect(C.seiho.abilities?.find((a) => a.when === 'onOtherAttackPlayer')).toEqual({ when: 'onOtherAttackPlayer', who: 'any', oncePerTurn: true, effects: [{ type: 'peekTopUse' }] });
  });
  it('マナゾーンに各文明があれば[cc02]で召喚できる', () => {
    expect(C.akane.altPlays).toEqual([
      {
        name: 'コスト2で召喚',
        cost: 2,
        civilizations: [],
        condition: {
          type: 'and',
          conditions: (['light', 'water', 'nature'] as const).map((civilization) => ({ type: 'compare', left: { who: 'self', zone: 'mana', filter: { civilization } }, op: '>=', right: 1 })),
        },
      },
    ]);
  });
  it('「相手のクリーチャーは、出たターン、攻撃できない」（読点あり）', () => {
    expect(C.aofe.statics).toContainEqual({ type: 'grantKeyword', keywords: { noAttackOnEnterTurn: true }, appliesTo: { owner: 'opponent' } });
  });
  it('墓地進化V：「自分の」のない書き方でも、墓地の闇のクリーチャー2体から進化する', () => {
    expect(C.lunar.evolveSpec).toEqual({ zones: ['graveyard'], filter: { civilization: 'darkness', cardType: 'creature' }, count: 2 });
  });
});

describe('例文13の動作', () => {
  it('アタック・チャンス：自分のドラゴン・ゾンビが攻撃する時、手札からコストを支払わずに唱え、墓地のドラゴン・ゾンビを出す', () => {
    let s = newGame();
    const a = put(s, 0, C.zombie.id, 'battle');
    const bone = put(s, 0, C.bone.id, 'hand');
    const z = put(s, 0, C.zombie2.id, 'graveyard');
    s.phase = 'attack';
    s = settle(act(s, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'player' } }), true, (c) => (c.includes(bone) ? [bone] : undefined), (x) => x.pending?.kind === 'block');
    expect([zone(s, bone), zone(s, z)]).toEqual(['graveyard', 'battle']);
  });

  it('アタック・チャンス：ドラゴン・ゾンビでないクリーチャーの攻撃では使えない', () => {
    let s = newGame();
    const a = put(s, 0, C.small.id, 'battle');
    const bone = put(s, 0, C.bone.id, 'hand');
    s.phase = 'attack';
    s = settle(act(s, { type: 'ATTACK', player: 0, attacker: a, target: { kind: 'player' } }), true, undefined, (x) => x.pending?.kind === 'block');
    expect(zone(s, bone)).toBe('hand');
  });

  it('ロマノフ：出た時、下のカードと合わせて4枚以上なら相手のクリーチャーを破壊する。3枚なら破壊しない', () => {
    let s = newGame();
    const r = put(s, 0, C.roma.id, 'hand');
    for (let i = 0; i < 3; i++) under(s, r, C.zombie.id);
    const o = put(s, 1, C.small.id, 'battle');
    s = settle(runTask(s, { kind: 'enterBattle', player: 0, iid: r }));
    expect(zone(s, o)).toBe('graveyard');

    s = newGame();
    const r2 = put(s, 0, C.roma.id, 'hand');
    for (let i = 0; i < 2; i++) under(s, r2, C.zombie.id);
    const o2 = put(s, 1, C.small.id, 'battle');
    s = settle(runTask(s, { kind: 'enterBattle', player: 0, iid: r2 }));
    expect(zone(s, o2)).toBe('battle');
  });

  it('メテオバーン：下のカードを2枚墓地に置くと、相手の手札を2枚見ないで選んで山札の下に置く（捨てない）', () => {
    let s = newGame();
    const r = put(s, 0, C.roma.id, 'battle');
    const u1 = under(s, r, C.zombie.id);
    const u2 = under(s, r, C.zombie.id);
    const u3 = under(s, r, C.zombie.id);
    put(s, 1, C.small.id, 'hand');
    put(s, 1, C.big.id, 'hand');
    const handBefore = [...s.players[1].zones.hand];
    const hand = handBefore.length;
    const grave = s.players[1].zones.graveyard.length;
    // シールドをブレイクすると手札が増えるので、タップしたクリーチャーを攻撃する
    const t = put(s, 1, C.small.id, 'battle');
    s.cards[t].tapped = true;
    s.phase = 'attack';
    s = settle(act(s, { type: 'ATTACK', player: 0, attacker: r, target: { kind: 'creature', iid: t } }), true, (_, p) => (p.includes('下のカード') ? [u1, u2] : undefined), (x) => x.pending?.kind === 'block');
    expect([zone(s, u1), zone(s, u2), s.cards[r].under]).toEqual(['graveyard', 'graveyard', [u3]]);
    expect(s.players[1].zones.hand).toHaveLength(hand - 2);
    // 墓地に増えたのはバトルで負けたクリーチャーだけ（手札は捨てていない）
    expect(s.players[1].zones.graveyard).toEqual([...s.players[1].zones.graveyard.slice(0, grave), t]);
    // 山札の一番下の2枚が、元の手札のカード
    expect(s.players[1].zones.deck.slice(0, 2).every((x) => handBefore.includes(x))).toBe(true);
  });

  it('メテオバーン：0枚を選べば、相手の手札はそのまま', () => {
    let s = newGame();
    const r = put(s, 0, C.roma.id, 'battle');
    const u1 = under(s, r, C.zombie.id);
    const hand = s.players[1].zones.hand.length;
    const t = put(s, 1, C.small.id, 'battle');
    s.cards[t].tapped = true;
    s.phase = 'attack';
    s = settle(act(s, { type: 'ATTACK', player: 0, attacker: r, target: { kind: 'creature', iid: t } }), true, (_, p) => (p.includes('下のカード') ? [] : undefined), (x) => x.pending?.kind === 'block');
    expect([zone(s, u1), s.players[1].zones.hand.length]).toEqual(['battle', hand]);
  });

  it('吟弾の妖精：含まれるカード（自身と下の1枚で2枚）の数だけ相手のクリーチャーをタップし、相手のターンのはじめにアンタップしない', () => {
    let s = newGame();
    s.phase = 'main';
    const g = put(s, 0, C.gindan.id, 'hand');
    under(s, g, C.light.id);
    const o1 = put(s, 1, C.small.id, 'battle');
    const o2 = put(s, 1, C.small.id, 'battle');
    const o3 = put(s, 1, C.small.id, 'battle');
    s = settle(runTask(s, { kind: 'enterBattle', player: 0, iid: g }), true, (c) => c.filter((x) => x === o1 || x === o2));
    expect([s.cards[o1].tapped, s.cards[o2].tapped, s.cards[o3].tapped]).toEqual([true, true, false]);
    // 相手のターンのはじめ：アンタップしない
    s = settle(act(s, { type: 'END_TURN', player: 0 }), false);
    expect(s.activePlayer).toBe(1);
    expect([s.cards[o1].tapped, s.cards[o2].tapped]).toEqual([true, true]);
    // 次の自分のターンのはじめに効果が終わり、その次の相手のターンにアンタップする
    s = settle(act(s, { type: 'END_TURN', player: 1 }), false);
    s = settle(act(s, { type: 'END_TURN', player: 0 }), false);
    expect([s.cards[o1].tapped, s.cards[o2].tapped]).toEqual([false, false]);
  });

  it('ゴルギーオージャー：含まれるカード（自身と下の2枚で3枚）まで山札の上からマナへ置き、その後マナから3枚まで手札へ', () => {
    let s = newGame();
    const g = put(s, 0, C.gorgi.id, 'hand');
    under(s, g, C.light.id);
    under(s, g, C.water.id);
    const mana = s.players[0].zones.mana.length;
    s = runTask(s, { kind: 'enterBattle', player: 0, iid: g });
    // 選択肢は多い順（返すのは番号。0番＝3枚）
    expect(s.pending?.kind === 'chooseMode' && s.pending.options).toEqual(['3', '2', '1', '0']);
    s = act(s, { type: 'RESPOND', player: 0, selected: ['0'] });
    expect(s.players[0].zones.mana).toHaveLength(mana + 3);
    const back = s.players[0].zones.mana.slice(0, 2);
    s = settle(s, true, (c) => (c.includes(back[0]) ? back : undefined));
    expect(s.players[0].zones.mana).toHaveLength(mana + 1);
    expect(back.map((x) => zone(s, x))).toEqual(['hand', 'hand']);
  });

  it('シュレー・ディンガー：破壊された時、コスト5以下のオーラか進化ではないクリーチャーを1つ墓地から出せる（コスト6・進化は選べない）', () => {
    let s = newGame();
    const sc = put(s, 0, C.schro.id, 'battle');
    const au = put(s, 0, C.aura.id, 'graveyard');
    const sm = put(s, 0, C.zombie.id, 'graveyard');
    const bg = put(s, 0, C.big.id, 'graveyard');
    const ev = put(s, 0, C.evo.id, 'graveyard');
    let cands: string[] = [];
    s = settle(runTask(s, { kind: 'leave', iid: sc, to: 'graveyard', cause: 'destroy' }), true, (c) => {
      cands = c;
      return [sm];
    });
    expect(cands.sort()).toEqual([au, sm].sort());
    expect([zone(s, sm), zone(s, au), zone(s, bg), zone(s, ev)]).toEqual(['battle', 'graveyard', 'graveyard', 'graveyard']);
    void bg;
  });

  it('カンツォーネ：破壊された時、下にあったカードをすべて自分のNEOクリーチャーの下に置く', () => {
    let s = newGame();
    const k = put(s, 0, C.canzo.id, 'battle');
    const u1 = under(s, k, C.light.id);
    const u2 = under(s, k, C.water.id);
    const n = put(s, 0, C.neo.id, 'battle');
    s = settle(runTask(s, { kind: 'leave', iid: k, to: 'graveyard', cause: 'destroy' }), true, undefined, undefined, '0');
    expect(zone(s, k)).toBe('graveyard');
    expect(s.cards[n].under.sort()).toEqual([u1, u2].sort());
  });

  it('カンツォーネ：シールド化を選ぶと、下にあったカードが表向きの1つのシールドになる。置ける先がなければシールド化だけ', () => {
    let s = newGame();
    const k = put(s, 0, C.canzo.id, 'battle');
    const u1 = under(s, k, C.light.id);
    const u2 = under(s, k, C.water.id);
    put(s, 0, C.neo.id, 'battle');
    const shields = s.players[0].zones.shield.length;
    s = settle(runTask(s, { kind: 'leave', iid: k, to: 'graveyard', cause: 'destroy' }), true, undefined, undefined, '1');
    expect(s.players[0].zones.shield).toHaveLength(shields + 1);
    const pile = [u1, u2].find((x) => s.players[0].zones.shield.includes(x))!;
    const other = pile === u1 ? u2 : u1;
    expect([s.cards[pile].faceUp, s.cards[pile].under, zone(s, other)]).toEqual([true, [other], 'shield']);

    s = newGame();
    const k2 = put(s, 0, C.canzo.id, 'battle');
    const v1 = under(s, k2, C.light.id);
    s = settle(runTask(s, { kind: 'leave', iid: k2, to: 'graveyard', cause: 'destroy' }));
    expect([zone(s, v1), s.cards[v1].faceUp]).toEqual(['shield', true]);
  });

  /** 相手（1）のターンにして、攻撃ステップに進める */
  function toOppAttack(s: GameState): GameState {
    s = settle(act(s, { type: 'END_TURN', player: 0 }), false);
    s.phase = 'attack';
    return s;
  }

  it('西方より来る激流の竜騎公：攻撃された時、山札の上が手札の枚数以下のコストなら、コストを支払わずに使える（1ターンに1度）', () => {
    let s = newGame();
    s.phase = 'main';
    put(s, 0, C.seiho.id, 'battle');
    s = toOppAttack(s);
    const a1 = put(s, 1, C.small.id, 'battle');
    const a2 = put(s, 1, C.small.id, 'battle');
    const [z] = stack(s, 0, [C.zombie.id]);
    s = settle(act(s, { type: 'ATTACK', player: 1, attacker: a1, target: { kind: 'player' } }), true, undefined, (x) => x.pending?.kind === 'block');
    expect(zone(s, z)).toBe('battle');
    // 2回目の攻撃では誘発しない
    s = settle(s, false);
    const [z2] = stack(s, 0, [C.zombie.id]);
    s = settle(act(s, { type: 'ATTACK', player: 1, attacker: a2, target: { kind: 'player' } }), true, undefined, (x) => x.pending?.kind === 'block');
    expect(zone(s, z2)).toBe('deck');
  });

  it('西方より来る激流の竜騎公：使わない時・コストが手札の枚数より大きい時は手札に加える。見なければ山札に残る', () => {
    let s = newGame();
    s.phase = 'main';
    put(s, 0, C.seiho.id, 'battle');
    s = toOppAttack(s);
    const a1 = put(s, 1, C.small.id, 'battle');
    // 手札を2枚にし、コスト6のカードを上に置く
    for (const h of [...s.players[0].zones.hand].slice(2)) new Ctx(s, reg).moveCard(h, 'graveyard');
    const [b] = stack(s, 0, [C.big.id]);
    s = settle(act(s, { type: 'ATTACK', player: 1, attacker: a1, target: { kind: 'player' } }), true, undefined, (x) => x.pending?.kind === 'block');
    expect(zone(s, b)).toBe('hand');

    s = newGame();
    s.phase = 'main';
    put(s, 0, C.seiho.id, 'battle');
    s = toOppAttack(s);
    const a2 = put(s, 1, C.small.id, 'battle');
    const [z] = stack(s, 0, [C.zombie.id]);
    s = act(s, { type: 'ATTACK', player: 1, attacker: a2, target: { kind: 'player' } });
    // 見る → 使わない
    s = act(s, { type: 'RESPOND', player: 0, accept: true });
    s = settle(s, false, undefined, (x) => x.pending?.kind === 'block');
    expect(zone(s, z)).toBe('hand');

    s = newGame();
    s.phase = 'main';
    put(s, 0, C.seiho.id, 'battle');
    s = toOppAttack(s);
    const a3 = put(s, 1, C.small.id, 'battle');
    const [z3] = stack(s, 0, [C.zombie.id]);
    s = settle(act(s, { type: 'ATTACK', player: 1, attacker: a3, target: { kind: 'player' } }), false, undefined, (x) => x.pending?.kind === 'block');
    expect(zone(s, z3)).toBe('deck');
  });

  it('アカネ&アサギ&コハク：マナゾーンに光・水・自然があれば2マナで召喚できる。どれかがなければできない', () => {
    let s = newGame();
    s.phase = 'main';
    const a = put(s, 0, C.akane.id, 'hand');
    put(s, 0, C.light.id, 'mana');
    put(s, 0, C.water.id, 'mana');
    expect(canPlayAlt(s, reg, 0, a, 0)).toBe(false);
    put(s, 0, C.nature.id, 'mana');
    expect(canPlayAlt(s, reg, 0, a, 0)).toBe(true);
    s = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: a, alt: 0 }));
    expect(zone(s, a)).toBe('battle');
    expect(s.players[0].zones.mana.filter((m) => s.cards[m].tapped)).toHaveLength(2);
  });

  it('アオフェシー：相手のクリーチャーは出たターンに攻撃できない（次のターンは攻撃できる）。自分のクリーチャーは影響しない', () => {
    let s = newGame();
    s.phase = 'main';
    put(s, 0, C.aofe.id, 'battle');
    s = settle(act(s, { type: 'END_TURN', player: 0 }), false);
    s.phase = 'main';
    const o = put(s, 1, C.small.id, 'battle');
    s.cards[o].enteredTurn = s.turn;
    expect(keywords(s, reg, o).noAttackOnEnterTurn).toBe(true);
    s.phase = 'attack';
    expect(canAttackWith(s, reg, 1, o)).toBe(false);
    s.cards[o].enteredTurn = s.turn - 1;
    expect(canAttackWith(s, reg, 1, o)).toBe(true);
  });

  it('ダーク・オブ・ザ・ルナー：墓地の闇のクリーチャー2体から進化して出せる。1体では出せない', () => {
    let s = newGame();
    s.phase = 'main';
    const l = put(s, 0, C.lunar.id, 'hand');
    for (let i = 0; i < 6; i++) put(s, 0, C.zombie.id, 'mana');
    put(s, 0, C.zombie.id, 'graveyard');
    expect(canPlay(s, reg, 0, l)).toBe(false);
    put(s, 0, C.zombie2.id, 'graveyard');
    expect(canPlay(s, reg, 0, l)).toBe(true);
  });
});

describe('山札の上を表向きにし、そのコスト分までマナへ', () => {
  const abyss = mk('s13-21', 'ぐりもわーる', ['山札の上から一枚表向きにする。そのカードのコスト分まで、山札の上からマナゾーンにおいてもよい。'], { type: '呪文', power: '', race: '', cost: '5' });
  const reg2 = buildRegistry([...SAMPLE_CARDS, ...Object.values(C), abyss]);
  const cast = () => {
    const s = newGame();
    const [, , top] = stack(s, 0, [C.light.id, C.water.id, C.gindan.id]);
    s.queue.push({ kind: 'effect', controller: 0, source: top, effect: abyss.abilities![0].effects[0] });
    new Ctx(s, reg2).run();
    return { s, top, mana: s.players[0].zones.mana.length };
  };
  const respond = (s: GameState, n: string) => applyAction(s, { type: 'RESPOND', player: 0, selected: [n] }, reg2).state;
  it('読み取り', () => {
    expect([abyss.support, abyss.abilities?.[0]]).toEqual(['full', { when: 'onCast', effects: [{ type: 'deckTopTo', count: 0, to: 'mana', upTo: true, topCost: true }] }]);
  });
  it('表向きにしたカードのコスト（3）まで置け、そのカードも含まれる', () => {
    const { s, top, mana } = cast();
    expect([s.cards[top].faceUp, s.pending?.kind === 'chooseMode' && s.pending.options]).toEqual([true, ['3', '2', '1', '0']]);
    const r = respond(s, '1');
    expect([r.players[0].zones.mana.length, r.cards[top].zone]).toEqual([mana + 2, 'mana']);
  });
  it('0枚を選べば、表向きのカードは裏に戻る', () => {
    const { s, top, mana } = cast();
    const r = respond(s, '3');
    expect([r.players[0].zones.mana.length, r.cards[top].zone, r.cards[top].faceUp]).toEqual([mana, 'deck', false]);
  });
});
