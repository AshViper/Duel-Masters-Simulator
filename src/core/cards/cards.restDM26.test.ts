import { describe, expect, it } from 'vitest';
import { applyAction, Ctx } from '../engine/engine';
import { getLegalActions } from '../engine/legal';
import { breakerCount, keywords, matchFilter, power } from '../engine/queries';
import { createGame } from '../engine/setup';
import type { Action, GameState, PlayerId } from '../engine/types';
import { SAMPLE_CARDS } from '../testing/fixtureCards';
import { convertOfficialCard } from './officialConvert';
import { REST_DM26 } from './officialRestDM26';
import { buildRegistry } from './registry';
import { parseAbilityText } from './textParser';
import type { CardDefinition, ZoneName } from './types';

// DM-26〜32 で手動が残っていた公式カードの文（officialRestDM26.ts）
const base = { packName: '(T 1/1)', imageUrl: '', rarity: 'C', mana: '1', illustrator: '', flavor: '' };
type F = { civ?: string; type?: string; power?: string; cost?: string; race?: string };
let no = 0;
const c = (name: string, ability: string | string[], o: F = {}) =>
  convertOfficialCard({ id: `dm26t-${no++}`, detailUrl: '', faces: [{ ...base, name, race: o.race ?? 'テスト', civilization: o.civ ?? '闇', type: o.type ?? 'クリーチャー', power: o.power ?? '1000', cost: o.cost ?? '1', abilities: [ability].flat().filter(Boolean) }] } as never);

/** 1文ごとのカード（呪文の文は呪文にする） */
const lines = Object.entries(REST_DM26)
  .filter(([, d]) => Object.keys(d).length)
  .map(([line, d], i) => c(`文${i}`, line, d.abilities?.some((a) => a.when === 'onCast') ? { type: '呪文', power: '' } : {}));
const vanilla = c('からだ', [], { power: '3000', race: 'サムライ' });
const mana = c('まな', [], { civ: '光/水/闇/火/自然' });
const big = c('でかい', [], { power: '9000', cost: '7' });
const OGRE = 'これをクロスしたクリーチャーのパワーは、そのクリーチャーのコストの数だけ+1000され、それよりパワーの小さいクリーチャーにブロックされない。';
const NICHI = 'これをクロスしたクリーチャーのパワーは、そのクリーチャーにクロスされているクロスギア１枚につき、+1000される。';
const ogre = c('オーガ', OGRE, { type: 'クロスギア', power: '' });
const nichi = c('ニョライ', NICHI, { type: 'クロスギア', power: '' });
const all: CardDefinition[] = [...SAMPLE_CARDS, ...lines, vanilla, mana, big, ogre, nichi];
const reg = buildRegistry(all);
const filler = Array.from({ length: 40 }, () => vanilla.id);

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
function settle(s: GameState): GameState {
  for (let i = 0; i < 80 && s.pending; i++) {
    const p = s.pending as { kind: string; player: PlayerId; candidates?: string[]; min?: number; max?: number };
    if (p.kind === 'selectCards') s = act(s, { type: 'RESPOND', player: p.player, selected: (p.candidates ?? []).slice(0, Math.max(p.min ?? 1, p.max ?? 1)) });
    else if (p.kind === 'chooseMode') s = act(s, { type: 'RESPOND', player: p.player, selected: ['0'] });
    else if (p.kind === 'block') s = act(s, { type: 'RESPOND', player: p.player, selected: [] });
    else s = act(s, { type: 'RESPOND', player: p.player, accept: true });
  }
  return s;
}
function game(): GameState {
  const s = createGame({ players: [{ name: 'A', deck: filler }, { name: 'B', deck: filler }], seed: 7, firstPlayer: 0 }, reg);
  s.phase = 'main';
  s.turn = 3;
  for (const p of [0, 1] as PlayerId[]) {
    put(s, p, vanilla.id, 'battle');
    put(s, p, big.id, 'battle');
    put(s, p, vanilla.id, 'graveyard');
    for (let i = 0; i < 6; i++) put(s, p, mana.id, 'mana');
    for (const x of s.players[p].zones.mana) s.cards[x].tapped = false;
  }
  return s;
}

describe('DM-26〜32 の文', () => {
  it('どの文も手動にならずに読める', () => {
    expect(lines.filter((d) => d.support !== 'full').map((d) => d.name)).toEqual([]);
  });

  it('出す・唱える・攻撃してもエラーにならない', () => {
    for (const d of lines) {
      let s = game();
      const iid = put(s, 0, d.id, 'hand');
      try {
        const play = getLegalActions(s, reg, 0).find((a) => a.type === 'PLAY_CARD' && a.iid === iid);
        if (play) s = settle(act(s, play));
        if (s.cards[iid].zone !== 'battle') continue;
        s.cards[iid].enteredTurn = 0;
        const attack = getLegalActions(s, reg, 0).find((a) => a.type === 'ATTACK' && a.attacker === iid);
        if (attack) s = settle(act(s, attack));
        if (!s.pending && s.winner === undefined) settle(act(s, { type: 'END_TURN', player: 0 }));
      } catch (e) {
        throw new Error(`${Object.keys(REST_DM26)[lines.indexOf(d)] ?? d.name}: ${(e as Error).message}`);
      }
    }
  }, 120000);

  const card = (part: string) => lines[Object.keys(REST_DM26).filter((k) => Object.keys(REST_DM26[k]).length).findIndex((k) => k.includes(part))];
  const summon = (s: GameState, id: string) => settle(act(s, { type: 'PLAY_CARD', player: 0, iid: put(s, 0, id, 'hand') }));

  it('出たクリーチャーと同じパワーの相手を破壊する（自分自身でも）', () => {
    const s = summon(game(), card('パワーが同じ相手').id);
    // 出たのはパワー1000。相手にはいないので何も起きない
    expect(s.players[1].zones.battle.length).toBe(2);
    let t = game();
    const same = put(t, 1, card('パワーが同じ相手').id, 'battle');
    t = summon(t, card('パワーが同じ相手').id);
    expect(t.cards[same].zone).toBe('graveyard');
    // 他の自分のクリーチャーを出した時
    let u = game();
    put(u, 0, card('パワーが同じ相手').id, 'battle');
    const bigger = u.players[1].zones.battle.find((x) => u.cards[x].cardId === big.id)!;
    u.cards[put(u, 0, mana.id, 'mana')].tapped = false;
    u = summon(u, big.id);
    expect(u.cards[bigger].zone).toBe('graveyard');
  });

  it('文明ブレイカー・自然のカードの文明の数', () => {
    const s = game();
    const x = put(s, 0, card('文明ブレイカー').id, 'battle');
    expect(breakerCount(s, reg, x)).toBe(5);
  });

  it('捨てた手札と同じ文明が自分のマナにあれば、相手はマナを墓地に置く', () => {
    const s = game();
    put(s, 1, vanilla.id, 'hand');
    const before = s.players[1].zones.mana.length;
    const t = summon(s, card('そのカードの文明と同じ文明のカードが自分のマナゾーンに１枚でもあれば、相手').id);
    expect(t.players[1].zones.mana.length).toBe(before - 1);
  });

  it('マナが離れたターンはパワーが上がる', () => {
    const s = game();
    const x = put(s, 0, card('１枚でもカードが離れていれば、このクリーチャーのパワーは+7000').id, 'battle');
    expect(power(s, reg, x)).toBe(1000);
    new Ctx(s, reg).moveCard(s.players[0].zones.mana[0], 'graveyard');
    expect(power(s, reg, x)).toBe(8000);
  });

  it('クロスギア：クロス先のコストとクロスされた枚数でパワーが上がる', () => {
    const s = game();
    const host = put(s, 0, big.id, 'battle');
    const a = put(s, 0, ogre.id, 'battle');
    const b = put(s, 0, nichi.id, 'battle');
    s.cards[a].equippedTo = host;
    s.cards[b].equippedTo = host;
    expect(power(s, reg, host)).toBe(9000 + 7000 + 2000);
    expect(keywords(s, reg, host).unblockableByLowerPower).toBe(true);
    expect(breakerCount(s, reg, host)).toBe(1);
  });

  it('パワーが一番小さいタップしているクリーチャー／墓地と同じ名前', () => {
    const s = game();
    const tapped = s.players[1].zones.battle.find((x) => s.cards[x].cardId === big.id)!;
    s.cards[tapped].tapped = true;
    expect(matchFilter(s, reg, tapped, { extremePower: 'lowest', extremeAmongTapped: true })).toBe(true);
    const same = s.players[1].zones.battle.find((x) => s.cards[x].cardId === vanilla.id)!;
    expect(matchFilter(s, reg, same, { nameInOwnerGrave: true })).toBe(true);
    expect(matchFilter(s, reg, tapped, { nameInOwnerGrave: true })).toBe(false);
  });

  it('アクセルは次の能力だけに条件が付き、G・リンクの先には付かない', () => {
    const p = parseAbilityText('アクセル(このクリーチャーにクロスギアがクロスされている時、このクリーチャーは次の能力を得る)\n\nこのクリーチャーは、シールドをさらに１枚ブレイクする。\n\nG・リンク 《朱雀神ガリョウ》の右横。\n\nこのクリーチャーがリンクしている時、このクリーチャーにクロスギアをコストを支払わずにクロスしてもよい。\n\nW・ブレイカー', 'creature');
    expect(p.manualLines).toEqual([]);
    expect(p.keywords.breaker).toBe(2);
    expect(p.statics.map((x) => x.condition?.type)).toEqual(['crossed', 'godLinked']);
  });

  it('爆進ダブル・「サイバー」と種族にある進化元', () => {
    const p = parseAbilityText('次のうちいずれかひとつを選ぶ。\n▶カードを２枚引く。\n▶バトルゾーンにあるクリーチャーを１体選び、持ち主の手札に戻す。\n▶爆進ダブル(バトルゾーンに自分の進化クリーチャーがあれば、この効果を両方とも選んでもよい)', 'spell');
    expect(p.manualLines).toEqual([]);
    expect(p.abilities[0].effects[0]).toMatchObject({ type: 'chooseOne', bothIf: { type: 'compare' } });
    expect(parseAbilityText('進化-自分の「サイバー」と種族にあるクリーチャーまたはオリジン１体の上に置く。', 'creature').evolveSpec?.filter).toEqual({ races: ['サイバー', 'オリジン'] });
  });
});
