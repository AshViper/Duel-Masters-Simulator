import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { getLegalActions } from '../engine/legal';
import { isUntargetable, validEvolveSources } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_MX } from './officialRestMX';
import { REST_MY } from './officialRestMY';
import { buildRegistry } from './registry';
import type { CardDefinition, ZoneName } from './types';

// エンジンに仕組みを足して自動化した文（officialRestMY.ts）
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const face = (name: string, ability: string[], o: F = {}) => ({ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: ability });
const card = (...faces: ReturnType<typeof face>[]) => convertOfficialCard({ id: `myt-${no++}`, detailUrl: '', faces } as never);
const c = (name: string, ability: string | string[] = [], o: F = {}) => card(face(name, [ability].flat(), o));
const spell = (name: string, ability: string, o: F = {}) => c(name, ability, { type: '呪文', power: '', ...o });
const line = (re: RegExp) => Object.keys(REST_MY).find((k) => re.test(k))!;

const T = {
  enterOnDiscard: c('すてでる', Object.keys(REST_MX).find((k) => /かわりに出す。$/.test(k))!),
  wipe: spell('すてさせる', '相手は自身の手札をすべて捨てる。'),
  body: c('からだ', [], { power: '3000' }),
  big: c('でかい', [], { power: '9000', cost: '7' }),
  mana: c('まな', [], { civ: '光/水/闇/火/自然' }),
  orchestra: c('オケ', line(/^超無限進化/), { type: '進化クリーチャー', power: '12000' }),
  lw: c('ひかりみず', [], { civ: '光/水' }),
  dfn: c('やみひぜ', [], { civ: '闇/火/自然' }),
  star: c('すたあ', line(/進化レクスターズ１体/), { type: '進化クリーチャー', race: 'レクスターズ' }),
  star2: c('すたあ2', line(/火の進化クリーチャー/), { type: '進化クリーチャー', race: 'レクスターズ' }),
  rex: c('れくす', 'このクリーチャーが攻撃する時、カードを1枚引く。', { type: '進化クリーチャー', race: 'レクスターズ' }),
  magnum: c('まぐなむ', line(/^自分のターン中に/)),
  oni: c('おに', line(/３体目以降/)),
  lockS: c('ろっく', line(/置けない。$/)),
  toManaS: c('しまな', line(/かわりにマナゾーンに置く。$/)),
  shieldAdd: spell('たて', '自分の山札の上から1枚目をシールド化する。'),
  noReturn: c('せいめい', line(/手札に戻すことができない/)),
  control: c('こんと', line(/新しい１つのシールド/)),
  kill: spell('ころす', '相手のクリーチャーを1体選び、破壊する。'),
  tapper: c('こーでぃ', line(/破壊するかわりにタップする/), { power: '8000' }),
  returner: c('ぱらでぃ', line(/持ち主の手札に戻してもよい/), { power: '8000' }),
  cascade: c('かすけ', line(/相手クリーチャーは破壊されない/), { power: '8000' }),
  giza: c('ぎざ', line(/^このクリーチャーがバトルに勝った時/), { power: '8000' }),
  gizaSpell: spell('ぎざす', line(/^このターン、自分のクリーチャー/)),
  chain: spell('ちぇーん', line(/一番パワー/)),
  nemesis: c('ねめ', line(/コスト５以下/)),
  iroha: c('いろは', line(/^火の呪文/)),
  baro: c('ばろ', line(/^多色ではない/)),
  fireKill: spell('ひ', '相手のクリーチャーを1体選び、破壊する。', { civ: '火' }),
  multiKill: spell('たしょく', '相手のクリーチャーを1体選び、破壊する。', { civ: '火/闇' }),
};
const all: CardDefinition[] = [...SAMPLE_CARDS, ...Object.values(T)];
const reg = buildRegistry(all);
const filler = Array.from({ length: 40 }, () => T.body.id);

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
function settle(s: GameState, block = false): GameState {
  for (let i = 0; i < 80 && s.pending; i++) {
    const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number };
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: ['0'] });
    else if (p.kind === 'block') s = act(s, { type: 'RESPOND', player: p.player, selected: block ? (p.candidates ?? []).slice(0, 1) : [] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept: true });
  }
  return s;
}
function game(): GameState {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  s.turn = 3;
  for (const p of [0, 1] as PlayerId[]) {
    for (let i = 0; i < 8; i++) put(s, p, T.mana.id, 'mana');
    for (const x of s.players[p].zones.mana) s.cards[x].tapped = false;
  }
  return s;
}
const play = (s: GameState, iid: string) => settle(act(s, getLegalActions(s, reg, 0).find((a) => a.type === 'PLAY_CARD' && a.iid === iid)!));

describe('足した仕組みがエンジンで動く', () => {
  it('定義を使うカードはすべて手動にならない', () => {
    expect(Object.values(T).filter((d) => d.support !== 'full').map((d) => d.name)).toEqual([]);
  });

  it('超無限進化：5文明が揃う組だけ重ねられる', () => {
    const s = game();
    const x = put(s, 0, T.orchestra.id, 'hand');
    const a = put(s, 0, T.lw.id, 'battle');
    expect(validEvolveSources(s, reg, 0, x, [a])).toBe(false);
    const b = put(s, 0, T.dfn.id, 'battle');
    expect(validEvolveSources(s, reg, 0, x, [a])).toBe(false);
    expect(validEvolveSources(s, reg, 0, x, [a, b])).toBe(true);
    expect(getLegalActions(s, reg, 0).some((l) => l.type === 'PLAY_CARD' && l.iid === x)).toBe(true);
  });

  it('究極スター進化：レクスターズの進化クリーチャーにだけ重ね、離れる時は一番上が離れる', () => {
    let s = game();
    const x = put(s, 0, T.star.id, 'hand');
    put(s, 0, T.body.id, 'battle');
    expect(getLegalActions(s, reg, 0).some((l) => l.type === 'PLAY_CARD' && l.iid === x)).toBe(false);
    const base = put(s, 0, T.rex.id, 'battle');
    s = play(s, x);
    expect(s.cards[x].under).toContain(base);
  });

  it('相手が出すクリーチャーを墓地に置く（自分のターン中／3体目以降）', () => {
    // 相手のターンに自分が出すのは止められない
    let s = game();
    put(s, 1, T.magnum.id, 'battle');
    const a = put(s, 0, T.body.id, 'hand');
    s = play(s, a);
    expect(s.cards[a].zone).toBe('battle');
    // 持ち主のターン中に、相手の手札から捨てられて出るクリーチャーは墓地へ
    s = game();
    put(s, 0, T.magnum.id, 'battle');
    const d = put(s, 1, T.enterOnDiscard.id, 'hand');
    s = play(s, put(s, 0, T.wipe.id, 'hand'));
    expect(s.cards[d].zone).toBe('graveyard');

    let t = game();
    put(t, 1, T.oni.id, 'battle');
    const ids = [0, 1, 2].map(() => put(t, 0, T.body.id, 'hand'));
    for (const id of ids) t = play(t, id);
    expect(ids.map((id) => t.cards[id].zone)).toEqual(['battle', 'battle', 'graveyard']);
  });

  it('シールドゾーンに置けない／かわりにマナゾーンに置く（相手のターン中の相手だけ）', () => {
    for (const [d, mana] of [[T.lockS, 8], [T.toManaS, 9]] as const) {
      let s = game();
      put(s, 1, d.id, 'battle');
      const shields = s.players[0].zones.shield.length;
      s = play(s, put(s, 0, T.shieldAdd.id, 'hand'));
      expect(s.players[0].zones.shield.length).toBe(shields);
      expect(s.players[0].zones.mana.length).toBe(mana);
    }
  });

  it('相手は墓地の呪文を手札に戻せない', () => {
    const s = game();
    put(s, 1, T.noReturn.id, 'battle');
    const sp = put(s, 0, T.kill.id, 'graveyard');
    const cr = put(s, 0, T.body.id, 'graveyard');
    for (const id of [sp, cr]) new Ctx(s, reg).moveCard(id, 'hand');
    expect([s.cards[sp].zone, s.cards[cr].zone]).toEqual(['graveyard', 'hand']);
  });

  it('破壊されるかわりに、下のカードごと1つの裏向きのシールドになる', () => {
    let s = game();
    const x = put(s, 1, T.control.id, 'battle');
    const u = put(s, 1, T.body.id, 'graveyard');
    s.players[1].zones.graveyard = [];
    s.cards[u].zone = 'battle';
    s.cards[x].under = [u];
    const shields = s.players[1].zones.shield.length;
    s = play(s, put(s, 0, T.kill.id, 'hand'));
    expect(s.players[1].zones.shield.length).toBe(shields + 1);
    expect(s.cards[x]).toMatchObject({ zone: 'shield', faceUp: false, under: [u] });
  });

  it('バトルで負けた相手をタップする／手札に戻す／破壊しない', () => {
    for (const [d, expected] of [[T.tapper, 'battle'], [T.returner, 'hand'], [T.cascade, 'battle']] as const) {
      let s = game();
      const a = put(s, 0, d.id, 'battle');
      const b = put(s, 1, T.body.id, 'battle');
      s.cards[b].tapped = true;
      s = settle(act(s, getLegalActions(s, reg, 0).find((l) => l.type === 'ATTACK' && l.attacker === a && l.target.kind === 'creature')!));
      expect(s.cards[b].zone).toBe(expected);
    }
  });

  it('パワー差4000以上で勝つとシールドを1つブレイクする（能力・呪文）', () => {
    for (const viaSpell of [false, true]) {
      let s = game();
      const a = put(s, 0, (viaSpell ? T.big : T.giza).id, 'battle');
      const b = put(s, 1, T.body.id, 'battle');
      s.cards[b].tapped = true;
      if (viaSpell) s = play(s, put(s, 0, T.gizaSpell.id, 'hand'));
      const shields = s.players[1].zones.shield.length;
      s = settle(act(s, getLegalActions(s, reg, 0).find((l) => l.type === 'ATTACK' && l.attacker === a && l.target.kind === 'creature')!));
      expect(s.players[1].zones.shield.length).toBe(shields - 1);
    }
  });

  it('一番パワーの大きい2体をバトルさせる', () => {
    let s = game();
    const a = put(s, 0, T.big.id, 'battle');
    const b = put(s, 1, T.tapper.id, 'battle');
    const small = put(s, 1, T.body.id, 'battle');
    s = play(s, put(s, 0, T.chain.id, 'hand'));
    expect([s.cards[a].zone, s.cards[small].zone]).toEqual(['battle', 'battle']);
    // a(9000) が勝ち、b はタップ能力の持ち主なので自分が負けて破壊される
    expect(s.cards[b].zone).toBe('graveyard');
  });

  it('条件に合うカードの効果では選べない', () => {
    const s = game();
    const [n, i, m] = [T.nemesis, T.iroha, T.baro].map((d) => put(s, 1, d.id, 'battle'));
    const [f, mu, own] = [T.fireKill, T.multiKill, T.kill].map((d) => put(s, 0, d.id, 'hand'));
    expect(isUntargetable(s, reg, n, 1, undefined, own)).toBe(true);
    expect([f, mu].map((x) => isUntargetable(s, reg, i, 1, undefined, x))).toEqual([true, true]);
    expect([f, mu].map((x) => isUntargetable(s, reg, m, 1, undefined, x))).toEqual([true, false]);
    expect(isUntargetable(s, reg, i, 1, undefined, own)).toBe(false);
  });
});
