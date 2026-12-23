import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { canAttackWith, effectiveCost, keywords, playRestriction, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_DMC } from './officialRestDmc';
import { buildRegistry } from './registry';
import type { ZoneName } from './types';

// 手動が残っていた公式カードの文（officialRestDmc.ts）
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string | string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) });
const c = (name: string, ability: string | string[], o: F = {}) => convertOfficialCard({ id: `rd-${no++}`, detailUrl: '', faces: [face(name, ability, o)] } as never);
const spell = (name: string, ability: string | string[], o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });

/** 定義の文を、含まれる語で探す */
const L = (part: string): string => {
  const hit = Object.keys(REST_DMC).filter((k) => k.includes(part));
  if (hit.length !== 1) throw new Error(`${part}: ${hit.length}件`);
  return hit[0];
};
const CROSS = { type: 'クロスギア', power: '' };
const EVO = { type: '進化クリーチャー' };
const T = {
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000', cost: '7' }),
  angel: c('てんし', [], { race: 'エンジェル・コマンド', power: '2000' }),
  dragon: c('りゅう', [], { race: 'アーマード・ドラゴン', power: '5000' }),
  bird: c('とり', [], { race: 'ファイアー・バード' }),
  rupia: c('ルピアのとり', [], { race: 'ファイアー・バード', power: '1000' }),
  shiden: c('紫電', [], { race: 'アーマード・ドラゴン', power: '6000' }),
  nex: c('NEXりゅう', [], { race: 'アーマード・ドラゴン', power: '2000' }),
  block: c('ぶろっく', 'ブロッカー', { power: '1000' }),
  wall: c('うごけない', 'このクリーチャーは攻撃することができない。'),
  sp: spell('ひくじゅもん', 'カードを１枚引く。'),
  trig: spell('とりがー', ['S・トリガー', 'カードを１枚引く。']),
  kill: spell('はかい', '自分のクリーチャーを１体選び、破壊する。'),
  gear: c('ひのぎあ', 'これをクロスしたクリーチャーのパワーは+1000される。', { ...CROSS, civ: '火' }),
  dias: c('ディアス', ['殲滅返霊４(このクリーチャーが攻撃する時、自分または相手の墓地からカードを４枚選んでもよい。あるいは両方の墓地からカードを４枚ずつ選んでもよい。選んだカードを好きな順序で持ち主の山札の一番下に置く。こうした選んだカード４枚につき、このクリーチャーの能力を使う)', '相手は、バトルゾーンまたは手札から自身のカードを１枚選び、山札の一番下に置く。']),
  aldra: c('アルドラ', L('出した後でしか')),
  fern: c('フェルナンド', [L('自分の墓地にある呪文１枚につき１少なく'), L('自分の墓地にある呪文１枚につき-1000')], { cost: '7' }),
  bal: c('バルホルス', ['ブロッカー', L('このクリーチャーがブロックした時')], { power: '9000' }),
  sword: spell('ソード', L('このターン、自分のクリーチャーが相手プレイヤーを')),
  haven: c('ヘヴン', L('進化ではないクリーチャーを１体選び、裏向き'), { race: 'エンジェル・コマンド' }),
  kid: c('キッド', [L('シールド・プラス-'), 'シールド・フォース(このクリーチャーをバトルゾーンに出す時、自分のシールドを１枚選んでもよい。そのシールドがシールドゾーンにある間、このクリーチャーは次の能力を得る)', 'このクリーチャーのパワーは+5500され、「W・ブレイカー」を得る。'], { power: '5500' }),
  shiny: spell('シャイニー', ['次のうちいずれかひとつを選ぶ。', 'カードを１枚引く。', '自分の山札の上から１枚目を自分のマナゾーンに置く。']),
  bega: c('ベガ', L('その後、相手の手札を１枚見ないで選び')),
  mebius: c('メビウス', L('はじめてタップされた時')),
  bolnex: c('ボルシャック・NEX', L('「パワーアタッカー+1000」')),
  gshiden: c('G紫電', [L('このクリーチャーの下に置いてもよい'), L('名前に《紫電》とあるドラゴンを自分の墓地に置いた場合')], { ...EVO, race: 'アーマード・ドラゴン', power: '9000' }),
  star: c('スターダスト', L('このクリーチャーまたは、自分の、名前に《ルピア》')),
  soul: c('ソウルバーン', L('《超竜サンバースト・NEX》'), { race: 'アーマード・ドラゴン', power: '9000' }),
  sunburst: c('超竜サンバースト・NEX', '進化-自分のファイアー・バード１体の上に置く。', { ...EVO, race: 'アーマード・ドラゴン', power: '12000' }),
  topper: c('トッパ・ルピア', L('バトルに勝たせる')),
  rapia: c('ルピア・ラピア', L('ドラゴンを１体、自分のマナゾーンから手札に')),
  venus: c('ヴィーナス', L('メテオバーン-このクリーチャーがバトルゾーンを離れる時'), { power: '5000' }),
  skull: c('スカル・ムーン', L('かわりに相手のクリーチャーを１体破壊')),
  galaxy: c('ギャラクシー', ['シールド・フォース（このクリーチャーをバトルゾーンに出す時、自分のシールドを１枚選んでもよい。そのシールドがシールドゾーンにある間、このクリーチャーは次の能力を得る）', 'このクリーチャーは「ブロッカー」を得る。', L('バトルゾーンから離れずにとどまる'), 'W・ブレイカー']),
  castle: spell('無敵城', [L('城-自分のシールド'), L('すべてのバトルに勝つ'), L('他の城によって')], { type: '城' }),
  melkis: c('メルキス', [L('「S・トリガー」を持つ呪文をすべて'), 'W・ブレイカー']),
  siden: c('シデン', L('このターンはじめて攻撃する時'), { ...EVO, power: '15000' }),
  birth: spell('誕生の神殿', L('墓地に置かれた相手のクリーチャーと')),
  vio: c('バイオレンス', L('カードを３枚引き')),
  prom: c('プロミネンス', [L('クロスギア１枚の上に置く'), L('同じ名前のクリーチャーを１体、バトルゾーンにタップ')], { type: '進化クロスギア', power: '', civ: '火' }),
  emeral: c('エメラル', L('その「S・トリガー」は使えない')),
  kongo: c('金剛', L('攻撃のたびに')),
  zark: c('ザークピッチ', [L('自分の手札から捨てられる時'), L('見せたカードがすべてドラゴン')]),
  romanoff: c('ロマノフ', L('好きな数、自分の墓地に置いてもよい')),
};
const reg = buildRegistry([...SAMPLE_CARDS, ...Object.values(T)]);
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

const mana = (s: GameState, n: number) =>
  Array.from({ length: n }, () => {
    const x = put(s, 0, T.mana.id, 'mana');
    s.cards[x].tapped = false; // 多色はタップして置かれる
    return x;
  });



const cast = (s: GameState, id: string, pick?: Pick) => settle(act(s, { type: 'PLAY_CARD', player: 0, iid: put(s, 0, id, 'hand') }), pick);
const attack = (s: GameState, iid: string, target?: string, pick?: Pick, player: PlayerId = 0) =>
  settle(act(s, { type: 'ATTACK', player, attacker: iid, target: target ? { kind: 'creature', iid: target } : { kind: 'player' } }), pick);
const setup = (n = 8) => {
  const s = newGame();
  mana(s, n);
  return s;
};
const some = (s: GameState, player: PlayerId, id: string, zone: ZoneName, n: number) => Array.from({ length: n }, () => put(s, player, id, zone));
const zone = (s: GameState, ...x: string[]) => x.map((i) => s.cards[i].zone);
/** host の下にカードを入れる */
const under = (s: GameState, host: string, ...ids: string[]) =>
  ids.map((id) => {
    const x = put(s, s.cards[host].owner, id, 'hand');
    const h = s.players[s.cards[host].owner].zones.hand;
    h.splice(h.indexOf(x), 1);
    s.cards[x].zone = 'battle';
    s.cards[host].under.push(x);
    return x;
  });
const top = (s: GameState, player: PlayerId, id: string) => {
  const x = put(s, player, id, 'hand');
  new Ctx(s, reg).moveCard(x, 'deck');
  return x;
};
const cards = (p: P, s: GameState, id: string) => (p.candidates ?? []).filter((x) => s.cards[x].cardId === id);

describe('DMC の旧カード', () => {
  it('すべて自動処理', () => {
    expect(Object.values(T).filter((x) => x.support !== 'full').map((x) => x.name)).toEqual([]);
  });
  it('返霊：墓地4枚につき、相手はカードを1枚山札の下に置く', () => {
    const s = setup(0);
    const a = put(s, 0, T.dias.id, 'battle');
    some(s, 0, T.body.id, 'graveyard', 4);
    const foe = put(s, 1, T.body.id, 'battle');
    const r = attack(s, a);
    expect(zone(r, foe)).toEqual(['deck']);
    expect(r.players[0].zones.graveyard).toHaveLength(0);
  });
  it('ブロッカーを出すまで相手プレイヤーを攻撃できない', () => {
    const s = setup();
    const a = put(s, 0, T.aldra.id, 'battle');
    expect(keywords(s, reg, a).cannotAttackPlayers).toBe(true);
    expect(keywords(cast(s, T.block.id), reg, a).cannotAttackPlayers).toBeFalsy();
  });
  it('墓地の呪文の数だけコストとパワーが下がる', () => {
    const s = setup();
    const a = put(s, 0, T.fern.id, 'battle');
    some(s, 0, T.sp.id, 'graveyard', 3);
    expect(effectiveCost(s, reg, 0, put(s, 0, T.fern.id, 'hand'))).toBe(4);
    const foe = put(s, 1, T.body.id, 'battle');
    expect(zone(attack(s, a), foe)).toEqual(['graveyard']);
  });
  it('ブロックした後でアンタップする', () => {
    const s = setup();
    const a = put(s, 0, T.body.id, 'battle');
    const b = put(s, 1, T.bal.id, 'battle');
    put(s, 1, T.body.id, 'shield');
    const r = attack(s, a, undefined, (p) => (p.kind === 'block' ? [b] : undefined));
    expect(zone(r, a, b)).toEqual(['graveyard', 'battle']);
    expect(r.cards[b].tapped).toBe(false);
  });
  it('相手プレイヤーを攻撃できない効果だけ無効になる', () => {
    const s = cast(setup(), T.sword.id);
    const w = put(s, 0, T.wall.id, 'battle');
    const fresh = put(s, 0, T.body.id, 'battle');
    s.cards[fresh].enteredTurn = s.turn;
    const foe = put(s, 1, T.body.id, 'battle');
    s.cards[foe].tapped = true;
    for (const x of [w, fresh]) {
      expect(canAttackWith(s, reg, 0, x)).toBe(true);
      expect(applyAction(s, { type: 'ATTACK', player: 0, attacker: x, target: { kind: 'creature', iid: foe } }, reg).error).toBeTruthy();
      expect(applyAction(s, { type: 'ATTACK', player: 0, attacker: x, target: { kind: 'player' } }, reg).error).toBeFalsy();
    }
  });
  it('他のエンジェル・コマンドがいれば相手のクリーチャーをシールドにする', () => {
    const s = setup();
    const foe = put(s, 1, T.body.id, 'battle');
    expect(zone(cast(s, T.haven.id), foe)).toEqual(['battle']);
    put(s, 0, T.angel.id, 'battle');
    expect(zone(cast(s, T.haven.id), foe)).toEqual(['shield']);
  });
  it('古い書式のシールド・フォース：選んだシールドがある間だけ強くなる', () => {
    const s = setup();
    const sh = put(s, 0, T.body.id, 'shield');
    const r = cast(s, T.kid.id);
    const k = r.players[0].zones.battle[0];
    expect(r.cards[sh].under).toHaveLength(1);
    expect([power(r, reg, k), keywords(r, reg, k).breaker]).toEqual([11000, 2]);
    new Ctx(r, reg).moveCard(sh, 'hand');
    expect(power(r, reg, k)).toBe(5500);
  });
  it('記号のない選択肢から1つ選ぶ', () => {
    const s = setup();
    expect(cast(s, T.shiny.id, (p) => (p.kind === 'chooseMode' ? ['0'] : undefined)).players[0].zones.hand).toHaveLength(1);
    expect(cast(setup(), T.shiny.id, (p) => (p.kind === 'chooseMode' ? ['1'] : undefined)).players[0].zones.mana).toHaveLength(9);
  });
  it('各ターン、最初の攻撃の後だけアンタップする', () => {
    const s = setup();
    some(s, 1, T.body.id, 'shield', 3);
    const a = put(s, 0, T.mebius.id, 'battle');
    const r = attack(s, a);
    expect(r.cards[a].tapped).toBe(false);
    expect(attack(r, a).cards[a].tapped).toBe(true);
  });
  it('G・紫電：山札の上を下に置き、3枚墓地に置いて破壊・アンタップ', () => {
    const s = setup();
    const a = put(s, 0, T.gshiden.id, 'battle');
    under(s, a, T.bird.id, T.bird.id);
    top(s, 0, T.shiden.id);
    under(s, a, T.shiden.id);
    const foe = some(s, 1, T.body.id, 'battle', 4);
    const r = attack(s, a, undefined, (p, st) => (p.candidates?.includes(foe[0]) ? foe.slice(0, 3) : p.candidates?.length === 4 && p.min === 3 ? cards(p, st, T.shiden.id).concat(cards(p, st, T.bird.id)).slice(0, 3) : undefined));
    expect(zone(r, ...foe).filter((z) => z === 'battle')).toHaveLength(1);
    expect(r.cards[a].tapped).toBe(false);
  });
  it('ルピアが出た時も相手をタップする', () => {
    const s = setup();
    put(s, 0, T.star.id, 'battle');
    const foe = put(s, 1, T.body.id, 'battle');
    expect(cast(s, T.rupia.id).cards[foe].tapped).toBe(true);
  });
  it('ソウルバーン：山札の上がサンバースト・NEXなら上に重ねる', () => {
    const s = setup();
    const a = put(s, 0, T.soul.id, 'battle');
    const foe = put(s, 1, T.body.id, 'battle');
    const sun = top(s, 0, T.sunburst.id);
    const r = attack(s, a);
    expect(zone(r, sun, foe)).toEqual(['battle', 'graveyard']);
    expect(r.cards[sun].under).toEqual([a]);
    const s2 = setup();
    const a2 = put(s2, 0, T.soul.id, 'battle');
    const f2 = put(s2, 1, T.body.id, 'battle');
    const b = top(s2, 0, T.bird.id);
    expect(zone(attack(s2, a2), b, f2)).toEqual(['battle', 'battle']);
  });
  it('トッパ・ルピア：破壊してNEXをバトルに勝たせる', () => {
    const s = setup();
    const t = put(s, 0, T.topper.id, 'battle');
    const a = put(s, 0, T.nex.id, 'battle');
    const foe = put(s, 1, T.big.id, 'battle');
    s.cards[foe].tapped = true;
    const r = attack(s, a, foe);
    expect(zone(r, t, a, foe)).toEqual(['graveyard', 'battle', 'graveyard']);
    expect(r.cards[a].tapped).toBe(false);
    expect(zone(attack(s, a, foe, () => false), t, a, foe)).toEqual(['battle', 'graveyard', 'battle']);
  });
  it('破壊される時の置き換えと、その後の効果', () => {
    const s = setup();
    const x = put(s, 0, T.rapia.id, 'battle');
    const d = put(s, 0, T.dragon.id, 'mana');
    expect(zone(cast(s, T.kill.id), x, d)).toEqual(['mana', 'hand']);
    const s2 = setup();
    const k = put(s2, 0, T.skull.id, 'battle');
    const foe = put(s2, 1, T.body.id, 'battle');
    const r = cast(s2, T.kill.id);
    expect(zone(r, k, foe)).toEqual(['battle', 'graveyard']);
    expect(zone(cast(r, T.kill.id), k)).toEqual(['graveyard']);
    const s3 = setup();
    const v = put(s3, 0, T.venus.id, 'battle');
    const [u1, u2] = under(s3, v, T.body.id, T.body.id);
    const r3 = cast(s3, T.kill.id);
    expect(zone(r3, v)).toEqual(['battle']);
    expect(zone(r3, u1, u2).filter((z) => z === 'graveyard')).toHaveLength(1);
  });
  it('シールド・フォースで離れない', () => {
    const s = setup();
    const sh = put(s, 0, T.body.id, 'shield');
    const r = cast(s, T.galaxy.id);
    const g = r.players[0].zones.battle[0];
    expect([keywords(r, reg, g).blocker, keywords(r, reg, g).breaker]).toEqual([true, 2]);
    const r2 = cast(r, T.kill.id);
    expect(zone(r2, g)).toEqual(['battle']);
    new Ctx(r2, reg).moveCard(sh, 'hand');
    expect(zone(cast(r2, T.kill.id), g)).toEqual(['graveyard']);
  });
  it('城：シールドに付き、離れたら墓地に置かれる', () => {
    const s = setup();
    const [a] = some(s, 0, T.body.id, 'shield', 2);
    const r = cast(s, T.castle.id, (p) => (p.candidates?.includes(a) ? [a] : undefined));
    const cs = r.cards[a].under[0];
    expect(r.cards[cs].cardId).toBe(T.castle.id);
    expect(r.players[0].zones.shield).toHaveLength(2);
    const me = put(r, 0, T.body.id, 'battle');
    expect(keywords(r, reg, me).winsAllBattles).toBe(true);
    // 相手のブレイク：かわりにシールドを1枚手札に加えられる
    r.activePlayer = 1;
    const foe = put(r, 1, T.body.id, 'battle');
    const kept = attack(r, foe, undefined, (p) => (p.candidates?.includes(a) ? (p.player === 1 ? [a] : [p.candidates.find((x) => x !== a)!]) : undefined), 1);
    expect(zone(kept, a, cs)).toEqual(['shield', 'shield']);
    expect(kept.players[0].zones.hand).toHaveLength(1);
    const broken = attack(r, foe, undefined, (p) => (p.kind === 'confirm' ? false : p.candidates?.includes(a) ? [a] : undefined), 1);
    expect(zone(broken, a, cs)).toEqual(['hand', 'graveyard']);
    // シールドがなければ墓地へ
    const s2 = setup();
    expect(cast(s2, T.castle.id).players[0].zones.graveyard).toHaveLength(1);
  });
  it('ブレイクしたシールドのS・トリガー呪文を自分が唱える', () => {
    const s = setup();
    const a = put(s, 0, T.melkis.id, 'battle');
    const t = put(s, 1, T.trig.id, 'shield');
    const b = put(s, 1, T.body.id, 'shield');
    const r = attack(s, a);
    expect(zone(r, t, b)).toEqual(['graveyard', 'hand']);
    expect(r.players[0].zones.hand).toHaveLength(1);
    expect(r.cards[t].owner).toBe(1);
  });
  it('シデン：墓地に置いた種族で効果が変わる（2枚まで）', () => {
    const s = setup();
    const a = put(s, 0, T.siden.id, 'battle');
    under(s, a, T.dragon.id, T.angel.id, T.body.id);
    put(s, 1, T.body.id, 'shield');
    let max = 0;
    const r = attack(s, a, undefined, (p) => ((max = p.kind === 'selectCards' && p.candidates?.length === 3 ? p.max! : max), undefined));
    expect(max).toBe(2);
    expect(r.cards[a].tapped).toBe(false);
    r.phase = 'main';
    expect(zone(cast(r, T.kill.id), a)).toEqual(['battle']);
  });
  it('破壊したクリーチャーと同じコストを山札から出す', () => {
    const s = setup();
    const foe = put(s, 1, T.mebius.id, 'battle');
    const d = put(s, 0, T.dragon.id, 'deck');
    const r = cast(s, T.birth.id, (p) => (p.candidates?.includes(d) ? [d] : undefined));
    expect(zone(r, foe, d)).toEqual(['graveyard', 'battle']);
  });
  it('進化クロスギア：クロスギアの上に置き、クロス先を引き継ぐ', () => {
    const s = setup();
    const p0 = put(s, 0, T.prom.id, 'hand');
    expect(playRestriction(s, reg, 0, p0)).toBeTruthy();
    const g = put(s, 0, T.gear.id, 'battle');
    const d = put(s, 0, T.dragon.id, 'battle');
    s.cards[g].equippedTo = d;
    const r = settle(act(s, { type: 'PLAY_CARD', player: 0, iid: p0 }));
    expect([r.cards[p0].equippedTo, r.cards[p0].under]).toEqual([d, [g]]);
    const d2 = put(r, 0, T.dragon.id, 'deck');
    const r2 = attack(r, d, undefined, (p) => (p.candidates?.includes(d2) ? [d2] : undefined));
    expect([r2.cards[d2].zone, r2.cards[d2].tapped]).toEqual(['battle', true]);
  });
  it('手札とシールドの入れ替えではS・トリガーを使えない', () => {
    const s = setup();
    const t = put(s, 0, T.trig.id, 'shield');
    const h = put(s, 0, T.body.id, 'hand');
    const r = cast(s, T.emeral.id, (p) => (p.candidates?.includes(t) ? [t] : undefined));
    expect(zone(r, t, h)).toEqual(['hand', 'shield']);
  });
  it('手札がなければ攻撃できず、攻撃のたびに1枚捨てる', () => {
    const s = setup();
    const a = put(s, 0, T.kongo.id, 'battle');
    expect(canAttackWith(s, reg, 0, a)).toBe(false);
    const h = put(s, 0, T.body.id, 'hand');
    expect(zone(attack(s, a), h)).toEqual(['graveyard']);
  });
  it('ザークピッチ：3枚ともドラゴンならスピードアタッカー', () => {
    const s = setup();
    for (let i = 0; i < 3; i++) top(s, 0, T.dragon.id);
    const r = cast(s, T.zark.id);
    expect(r.players[0].zones.hand).toHaveLength(3);
    expect(keywords(r, reg, r.players[0].zones.battle[0]).speedAttacker).toBe(true);
    const s2 = setup();
    top(s2, 0, T.dragon.id);
    top(s2, 0, T.bird.id);
    top(s2, 0, T.body.id);
    const r2 = cast(s2, T.zark.id);
    expect(r2.players[0].zones.hand).toHaveLength(2);
    expect(keywords(r2, reg, r2.players[0].zones.battle[0]).speedAttacker).toBeFalsy();
  });
  it('ロマノフ：墓地に置いた枚数だけ相手の手札を山札の下へ', () => {
    const s = setup();
    const a = put(s, 0, T.romanoff.id, 'battle');
    under(s, a, T.body.id, T.body.id);
    some(s, 1, T.body.id, 'hand', 3);
    const r = attack(s, a);
    expect([r.players[1].zones.hand.length, r.players[1].zones.graveyard.length]).toEqual([1, 0]);
  });
});
